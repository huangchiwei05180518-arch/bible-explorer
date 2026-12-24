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
finally:
    if session:
        try: cmd("DELETE","")
        except Exception: pass
    http.shutdown()
    process.terminate()
    try: process.wait(timeout=5)
    except subprocess.TimeoutExpired: process.kill()
