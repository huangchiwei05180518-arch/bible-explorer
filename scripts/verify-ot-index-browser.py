"""Fail-closed browser smoke test for the reviewed Old Testament index.
Run against only the exact unpacked Pages candidate (not an external website).
Uses the GitHub-hosted runner's installed ChromeDriver; no package installs.
"""
from functools import partial
from http.server import SimpleHTTPRequestHandler, ThreadingHTTPServer
from pathlib import Path
from urllib.request import Request, urlopen
from urllib.parse import urlsplit, unquote
from contextlib import contextmanager
import json, os, shutil, socket, subprocess, threading, time

ROOT = Path("_site").resolve()
def require(ok, message):
    if not ok:
        raise RuntimeError(message)
def port():
    with socket.socket() as sock:
        sock.bind(("127.0.0.1", 0))
        return sock.getsockname()[1]
class QuietHandler(SimpleHTTPRequestHandler):
    def log_message(self, fmt, *args):
        pass
def api(base, method, path, body=None):
    data = None if body is None else json.dumps(body, ensure_ascii=False).encode()
    req = Request(base + path, data=data, headers={"Content-Type":"application/json"}, method=method)
    with urlopen(req, timeout=20) as response:
        return json.load(response)["value"]
def wait(check, description):
    for _ in range(100):
        if check(): return
        time.sleep(.1)
    raise RuntimeError("Timeout: " + description)
driver = shutil.which("chromedriver")
if not driver and os.environ.get("CHROMEWEBDRIVER"):
    driver = str(Path(os.environ["CHROMEWEBDRIVER"]) / "chromedriver")
require(driver and Path(driver).is_file(), "Installed ChromeDriver not found")
http = ThreadingHTTPServer(("127.0.0.1", 0), partial(QuietHandler, directory=str(ROOT)))
threading.Thread(target=http.serve_forever, daemon=True).start()
origin = f"http://127.0.0.1:{http.server_port}"
dp=port()
base=f"http://127.0.0.1:{dp}"
process = subprocess.Popen([driver, f"--port={dp}", "--allowed-ips=127.0.0.1"], stdout=subprocess.DEVNULL, stderr=subprocess.DEVNULL)
session=None
def ready():
    try: return api(base,"GET","/status").get("ready", False)
    except (OSError, ValueError, KeyError): return False
def cmd(method, path, body=None):
    return api(base, method, "/session/" + session + path, body)
def js(code, *args):
    return cmd("POST","/execute/sync",{"script":code,"args":list(args)})
def element(selector):
    obj=cmd("POST","/element",{"using":"css selector","value":selector})
    return "/element/"+obj["element-6066-11e4-a52e-4f735466cecf"]
def keys(el, value):
    cmd("POST",el+"/value",{"text":value})
def visible_rows():
    return js("return [...document.querySelectorAll('.ot-book-list>li')].filter(e=>e.getClientRects().length).length")
try:
    wait(ready,"ChromeDriver ready")
    opts={"args":["--headless=new","--no-sandbox","--disable-dev-shm-usage","--disable-background-networking","--no-first-run","--window-size=1363,900"]}
    chrome=shutil.which("google-chrome") or shutil.which("google-chrome-stable") or shutil.which("chromium")
    if chrome: opts["binary"]=chrome
    session=api(base,"POST","/session",{"capabilities":{"alwaysMatch":{"browserName":"chrome","goog:chromeOptions":opts}}})["sessionId"]
    for width in (1363, 390):
        cmd("POST","/goog/cdp/execute",{"cmd":"Emulation.setDeviceMetricsOverride","params":{"width":width,"height":900,"deviceScaleFactor":1,"mobile":width==390}})
        cmd("POST","/url",{"url":origin+"/old-testament-index.html"})
        wait(lambda:js("return document.readyState==='complete' && document.querySelector('[data-local-search]') && !document.querySelector('[data-local-search]').hidden"),"directory and search")
        info=js("""
const groups=[...document.querySelectorAll('.ot-panel')];
const links=[...document.querySelectorAll('.ot-book-list>li>a')];
const shortcuts=[...document.querySelectorAll('.ot-directory-shortcuts a')];
const list=document.querySelector('.ot-book-list');
return {width:innerWidth,client:document.documentElement.clientWidth,
scroll:document.documentElement.scrollWidth,
groups:groups.map(g=>g.querySelectorAll('.ot-book-list>li').length),
links:links.map(a=>a.href),shortcuts:shortcuts.map(a=>a.href),
allVisible:[...links,...shortcuts].every(a=>{const r=a.getBoundingClientRect();return r.width>0&&r.height>=44&&r.left>=-1&&r.right<=document.documentElement.clientWidth+1}),
columns:getComputedStyle(list).gridTemplateColumns,
main:document.querySelector('main').getBoundingClientRect().width,
};
""")
        require(info["width"]==width and info["scroll"]<=info["client"]+1, f"{width}: viewport or horizontal overflow {info}")
        require(info["groups"]==[5,12,5,5,12] and len(info["links"])==len(set(info["links"]))==39 and len(info["shortcuts"])==4, f"{width}: directory inventory differs")
        require(info["allVisible"] and len(info["columns"].split())==(2 if width>=800 else 1), f"{width}: incorrect grid or clipped links")
        if width>=800: require(info["main"]>900, "desktop width capped by original CSS")
        for link in info["links"]+info["shortcuts"]:
            parsed=urlsplit(link)
            require(parsed.scheme+"://"+parsed.netloc==origin, "Unexpected link origin")
            target=ROOT/unquote(parsed.path.lstrip("/"))
            require(target.is_file() and target.is_relative_to(ROOT), "Missing book target: "+parsed.path)
        search=element('[data-local-search] input')
        for term, count in [("摩西五經",5),("雅歌",1),("先知書",17),("不存在測試",0),("",39)]:
            # Real WebDriver keyboard input, including Ctrl+A and Backspace.
            keys(search,"\ue009a\ue000\ue003"+term)
            wait(lambda: visible_rows()==count, "search "+repr(term))
            status=js("return document.querySelector('[data-search-count]').textContent")
            require((f"找到 {count} 筆" in status if count and term else ("找不到" in status if term else status=="")), "Incorrect search status")
        first=element(".ot-book-list>li>a")
        # Native keyboard activation: verify first link navigates, then return.
        keys(first,"\ue007")
        wait(lambda: js("return location.pathname.endsWith('/genealogy.html')"),"keyboard navigation")
        cmd("POST","/back",{})
        wait(lambda:js("return location.pathname.endsWith('/old-testament-index.html') && document.querySelectorAll('.ot-book-list>li').length===39"),"return to directory")
        print(f"PASS {width}px: 39 book links, 5 groups, 4 shortcuts, search 5/1/17/0/39 and keyboard return; no horizontal overflow")
        # New Testament directory: entry points, disclosures, full rows, verse links.
        cmd("POST","/url",{"url":origin+"/index.html"})
        wait(lambda:js("return !!document.querySelector('#nt-genealogy a[href]')"),"new home entry")
        require(js("return document.querySelectorAll('.catalog-card').length===13"),"home catalog inventory")
        keys(element("#nt-genealogy a"),"\ue007")
        wait(lambda:js("return location.pathname.endsWith('/new-testament-index.html') && document.querySelectorAll('.nt-record').length===117"),"home to New Testament")
        info2=js("""
const groups=[...document.querySelectorAll('.nt-group')];
const links=[...document.querySelectorAll('.nt-record a.nt-verse')];
return {width:innerWidth,client:document.documentElement.clientWidth,scroll:document.documentElement.scrollWidth,
groups:groups.map(g=>g.querySelectorAll('.nt-record').length),open:groups.map(g=>g.open),
m:document.querySelectorAll('.nt-record[data-book=Matt]').length,l:document.querySelectorAll('.nt-record[data-book=Luke]').length,
links:links.map(a=>a.href), compare:document.querySelectorAll('#compare .nt-compare-card').length,
old:document.querySelector('.nt-nav a[href="./old-testament-index.html"]')?.href};
""")
        require(info2["width"]==width and info2["scroll"]<=info2["client"]+1, "New Testament initial viewport or overflow")
        require(info2["groups"]==[13,14,14,42,13,21] and info2["open"]==[True,False,False,True,False,False] and info2["m"]==41 and info2["l"]==76 and len(info2["links"])==117 and info2["compare"]==6, "New Testament group/record inventory")
        require(info2["old"]==origin+"/old-testament-index.html","Missing old testament link")
        for href in info2["links"]:
            parsed=urlsplit(href)
            from urllib.parse import parse_qs
            params=parse_qs(parsed.query)
            bv=params.get("book",[""])[0]; ch=params.get("chapter",[""])[0]; vv=params.get("highlight",[""])[0]
            require(parsed.scheme+"://"+parsed.netloc==origin and parsed.path=="/bible.html" and parsed.fragment=="v-"+vv and vv.isdigit() and ((bv=="Matt" and ch=="1" and 2<=int(vv)<=16) or (bv=="Luke" and ch=="3" and 23<=int(vv)<=38)), "Verse link mismatch")
        disclosure=element("#matthew .nt-group:nth-of-type(2) > summary")
        keys(disclosure,"\ue007")
        wait(lambda:js("return document.querySelectorAll('#matthew .nt-group')[1].open"),"Enter opens genealogy")
        keys(disclosure,"\ue00d")
        wait(lambda:js("return !document.querySelectorAll('#matthew .nt-group')[1].open"),"Space closes genealogy")
        js("document.querySelectorAll('.nt-group').forEach(x=>x.open=true)")
        full=js("""
const client=document.documentElement.clientWidth;
const links=[...document.querySelectorAll('.nt-record a.nt-verse')];
const nodes=[...document.querySelectorAll('.nt-node')],edges=[...document.querySelectorAll('.nt-record')];
const inside=e=>{const r=e.getBoundingClientRect();return r.width>0&&r.height>0&&r.left>=-1&&r.right<=client+1};
const norm=s=>s==='大衞王'?'大衞':s;
const center=e=>{const r=e.getBoundingClientRect();return r.left+r.width/2};
const couple=document.querySelector('.nt-couple');
const mary=couple?.querySelector('.nt-node:nth-child(2)');
const stem=document.querySelector('.nt-from-mary .nt-stem');
return {scroll:document.documentElement.scrollWidth,client,visible:links.filter(a=>inside(a)&&a.getBoundingClientRect().height>=44).length,
nodes:nodes.length,visibleNodes:nodes.filter(inside).length,uniqueIds:new Set(nodes.map(a=>a.id)).size,
groupNodes:[...document.querySelectorAll('.nt-group')].map(g=>g.querySelectorAll('.nt-node').length),
edgeOK:edges.every(e=>{const a=document.getElementById(e.dataset.sourceId),b=document.getElementById(e.dataset.targetId);return a&&b&&norm(a.textContent.trim())===norm(e.dataset.from)&&norm(b.textContent.trim())===norm(e.dataset.to)}),
maryAligned:!!mary&&!!stem&&Math.abs(center(mary)-center(stem))<2,
spouseClear:client>480||couple.querySelector('.nt-spouse-meta').getBoundingClientRect().right+8<center(mary),
layout:getComputedStyle(document.querySelector('.nt-records')).display};
""")
        require(full["scroll"]<=full["client"]+1 and full["visible"]==117 and full["visibleNodes"]==full["nodes"]==full["uniqueIds"]==119 and full["groupNodes"]==[14,14,14,43,13,21] and full["edgeOK"] and full["maryAligned"] and full["spouseClear"] and full["layout"]=="block","New Testament expanded genealogy graph or clipping")
        # Keep actual browser evidence outside the published _site directory.
        from base64 import b64decode
        evidence=Path("_qa")
        evidence.mkdir(exist_ok=True)
        for selector,label in [("#matthew .nt-group","matthew"),(".nt-couple","couple"),("#luke .nt-group","luke")]:
            js("document.querySelector(arguments[0]).scrollIntoView({block:'start',behavior:'instant'})",selector)
            time.sleep(.15)
            (evidence/f"nt-{label}-{width}.png").write_bytes(b64decode(cmd("GET","/screenshot")))
        # A real verse-link keyboard navigation in each Gospel, then return to index.
        for book,chapter,versenum in [("Matt",1,2),("Luke",3,23)]:
            keys(element(f'.nt-record[data-book="{book}"][data-verse="{versenum}"] a'),"\ue007")
            wait(lambda:js("return location.pathname.endsWith('/bible.html') && new URLSearchParams(location.search).get('book')===arguments[0] && new URLSearchParams(location.search).get('chapter')===arguments[1] && location.hash===arguments[2] && !!document.querySelector(arguments[2]+'.bible-verse.active')",book,str(chapter),"#v-"+str(versenum)),"verse navigation "+book)
            cmd("POST","/back",{})
            wait(lambda:js("return location.pathname.endsWith('/new-testament-index.html') && document.querySelectorAll('.nt-record').length===117"),"return from "+book)
        keys(element('.nt-nav a[href="./old-testament-index.html"]'),"\ue007")
        wait(lambda:js("return location.pathname.endsWith('/old-testament-index.html') && !!document.querySelector('.ot-testament-switch a[href=\"./new-testament-index.html\"]')"),"new to old genealogy")
        keys(element('.ot-testament-switch a[href="./new-testament-index.html"]'),"\ue007")
        wait(lambda:js("return location.pathname.endsWith('/new-testament-index.html')"),"old to new genealogy")
        print(f"PASS New Testament {width}px: 41 Matthew + 76 Luke records, 6 disclosure groups, all 117 verse links, keyboard and old/home navigation, no horizontal overflow")
finally:
    if session:
        try: cmd("DELETE","")
        except Exception: pass
    http.shutdown()
    process.terminate()
    try: process.wait(timeout=5)
    except subprocess.TimeoutExpired: process.kill()
# Deployment retry: fresh run after duplicate Pages artifacts on run 51727833561.
# Deployment retry: fresh run after missing Pages artifact metadata on run 51733061936.
# Deployment retry: fresh run after missing Pages artifact metadata on run 51736815613.
