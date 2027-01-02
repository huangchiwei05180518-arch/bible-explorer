"""Read-only post-deployment QA, exact public Bible Explorer reader URL only.
Usage (GitHub ubuntu-latest): python3 verify-four-language-reader-public.py
Uses the runner's installed ChromeDriver, same local control protocol as
scripts/verify-ot-index-browser.py. No local HTTP site, downloads, credentials,
third-party visits, verse text output, or mutation of hosted content.
"""
from pathlib import Path
from urllib.request import Request, urlopen
from urllib.error import HTTPError
import json, os, shutil, socket, subprocess, time

URL = "https://huangchiwei05180518-arch.github.io/bible-explorer/reader/"
BACKUP = "https://bible-studio.nchuee.chatgpt.site/reader/"
WIDTHS = (1363, 390, 320)
# Native reading-core order differs from the publicly rendered Studio order.
# This is the observed DOM/UI contract of Studio, not a set comparison.
IDS = ("recovery-zh", "elb1905", "recovery-en", "recovery-ko")
EDITION_VIEW = {"recovery-zh":("zh","zh-Hant"),"elb1905":("de","de"),
                "recovery-en":("en","en"),"recovery-ko":("ko","ko")}

def expected_view(editions):
    return [{"book":EDITION_VIEW[id][0],"lang":EDITION_VIEW[id][1]} for id in IDS if id in editions]

def compare_view(observed, editions):
    return observed == expected_view(editions)

def expected_empty(editions, flags):
    return [{**v,"flag":flags[id]} for id,v in zip([id for id in IDS if id in editions],expected_view(editions))]

def require(ok, label):
    if not ok:
        raise RuntimeError(label)

def free_port():
    with socket.socket() as s:
        s.bind(("127.0.0.1", 0))
        return s.getsockname()[1]

def api(method, path, body=None):
    req = Request(BASE + path, data=None if body is None else json.dumps(body).encode(),
                  headers={"Content-Type": "application/json"}, method=method)
    try:
        with urlopen(req, timeout=35) as r:
            return json.load(r)["value"]
    except HTTPError as e:
        # Do not print remote response bodies or rendered verse texts.
        raise RuntimeError("WebDriver HTTP " + str(e.code) + " " + path.split("/")[-1]) from None

def wait(check, label, duration=30):
    stop = time.monotonic() + duration
    while time.monotonic() < stop:
        if check():
            return
        time.sleep(.15)
    raise RuntimeError("Timeout: " + label)

def ready():
    try:
        return api("GET", "/status").get("ready", False)
    except Exception:
        return False

def cmd(m, p, b=None):
    return api(m, "/session/" + SESSION + p, b)

def js(code, *args):
    return cmd("POST", "/execute/sync", {"script": code, "args": list(args)})

def cdp(command, **params):
    return cmd("POST", "/goog/cdp/execute", {"cmd": command, "params": params})

def element(selector):
    obj = cmd("POST", "/element", {"using": "css selector", "value": selector})
    return "/element/" + obj["element-6066-11e4-a52e-4f735466cecf"]

def click(selector):
    cmd("POST", element(selector) + "/click", {})

def keys(selector, text):
    cmd("POST", element(selector) + "/value", {"text": text})

def new_session(js_on):
    options = {"args": ["--headless=new", "--no-sandbox", "--disable-dev-shm-usage",
                        "--disable-background-networking", "--no-first-run",
                        "--window-size=1363,900"],
               "prefs": {"profile.managed_default_content_settings.javascript": 1 if js_on else 2}}
    chrome = shutil.which("google-chrome") or shutil.which("google-chrome-stable") or shutil.which("chromium")
    if chrome:
        options["binary"] = chrome
    return api("POST", "/session", {"capabilities": {"alwaysMatch": {
        "browserName": "chrome", "goog:chromeOptions": options}}})["sessionId"]

def set_width(width):
    cdp("Emulation.setDeviceMetricsOverride", width=width, height=900,
        deviceScaleFactor=1, mobile=width < 600)

def goto():
    cmd("POST", "/url", {"url": URL})
    require(cmd("GET", "/url") == URL, "Unexpected navigation target")

QA_GEOMETRY = []
QA_GEOMETRY_FAILURES = []
CORE_CONTROLS = ("#book","#chapter","#prev","#next","#studio-display-toggle","button.reader-search")
DISPLAY_CONTROLS = ("#editions label","#studio-display-done")
SEARCH_CONTROLS = ("#query",'#search button[type="submit"]')

def rect_ok(item, client):
    return (item["w"]>0 and item["h"]>=44 and item["left"]>=-1
            and item["right"]<=client+1 and item["visible"])

def control_report(stage, selectors, minimum_counts):
    data=js("""const selectors=arguments[0],client=document.documentElement.clientWidth;
        return {client,groups:selectors.map(selector=>({selector,items:[...document.querySelectorAll(selector)].map(e=>{
          const r=e.getBoundingClientRect(),style=getComputedStyle(e);
          return {w:r.width,h:r.height,left:r.left,right:r.right,
             visible:e.getClientRects().length>0&&style.visibility==='visible'&&!e.closest('[hidden]')};
        })}))};""",list(selectors))
    bad=[]
    for group,expected in zip(data["groups"],minimum_counts):
        items=group["items"]
        if len(items)!=expected or not all(rect_ok(item,data["client"]) for item in items):
            bad.append(group["selector"])
    QA_GEOMETRY.append({"stage":stage,"client":data["client"],"groups":data["groups"],"failedSelectors":bad})
    if bad:QA_GEOMETRY_FAILURES.extend(stage+":"+selector for selector in bad)

def open_display(stage):
    if not js("return document.querySelector('#studio-display-menu').open"):
        click("#studio-display-toggle")
    wait(lambda:js("return document.querySelector('#studio-display-menu').open"),"open language display")
    control_report(stage,DISPLAY_CONTROLS,(4,1))

def close_display():
    click("#studio-display-done")
    wait(lambda:js("return !document.querySelector('#studio-display-menu').open && document.activeElement.id==='studio-display-toggle'"),"close language display and return focus")

def open_search():
    click("button.reader-search")
    wait(lambda:js("return !document.querySelector('#studio-search').hidden && document.activeElement.id==='query'"),"open search and focus")
    control_report("search-open",SEARCH_CONTROLS,(1,1))

def read_state():
    return js("""return {width:innerWidth,client:document.documentElement.clientWidth,
      scroll:document.documentElement.scrollWidth,book:document.querySelector('#book').value,
      chapter:document.querySelector('#chapter').value,
      rows:document.querySelectorAll('#chapters article').length,
      bookCount:document.querySelectorAll('#book option').length,
      langs:[...document.querySelectorAll('#editions input:checked')].map(e=>e.value),
      first:document.querySelectorAll('#v-1 .translation').length,
      view:[...document.querySelectorAll('#v-1 .translation')].map(e=>({book:e.dataset.translation||null,lang:e.lang})),
      failed:document.querySelector('#status').classList.contains('error')||
         document.querySelector('#status').textContent.includes('讀取失敗'),
      hash:location.hash,highlight:document.querySelector('.verse.highlight')?.id||null,
      bounds:[...document.querySelectorAll('#v-1 .translation')].every(e=>{
         const r=e.getBoundingClientRect();return r.width>0&&r.height>0&&r.left>=-1&&
         r.right<=document.documentElement.clientWidth+1}),
      displayOpen:document.querySelector('#studio-display-menu').open,
      searchHidden:document.querySelector('#studio-search').hidden
    }""")

def expect_read(width, book, chapter, rows, editions):
    want = [e for e in IDS if e in editions]
    wait(lambda: js("""return document.querySelector('#book').value===arguments[0] &&
        document.querySelector('#chapter').value===arguments[1] &&
        document.querySelectorAll('#chapters article').length===arguments[2] &&
        document.querySelectorAll('#v-1 .translation').length===arguments[3]""",
        book, str(chapter), rows, len(want)), "reading " + book + "." + str(chapter))
    # Wait for the Studio decoration, not for the preferred language order.
    # A wrong order must fail with actual ordered identities, not time out silently.
    try:
        wait(lambda:js("""const appearance=[...document.querySelectorAll('#v-1 .translation')];
                           return appearance.length===arguments[0] &&
                                  appearance.every(e=>!!e.dataset.translation);""",len(want)),
             "Studio translation identity decoration")
    except RuntimeError:
        unready=read_state()
        QA_GEOMETRY.append({"stage":"decoration-not-ready","checkedOrder":unready["langs"],"firstCellOrder":unready["view"],"bookCount":unready["bookCount"],"failed":unready["failed"]})
        raise
    s = read_state()
    geom_ok=s["width"] == width and s["scroll"] <= s["client"]+1 and s["bounds"]
    stage="reading:"+book+"."+str(chapter)+":"+str(len(want))
    QA_GEOMETRY.append({"stage":stage,"requested":width,"innerWidth":s["width"],
                        "clientWidth":s["client"],"scrollWidth":s["scroll"],"translationBounds":s["bounds"],
                        "displayOpen":s["displayOpen"],"searchHidden":s["searchHidden"]})
    if not geom_ok:QA_GEOMETRY_FAILURES.append(stage+":viewport-or-translation-bounds")
    control_report(stage+":core",CORE_CONTROLS,(1,1,1,1,1,1))
    actual_state={"book":s["book"],"chapter":s["chapter"],"rows":s["rows"],"bookCount":s["bookCount"],
                  "checkedOrder":s["langs"],"firstCellCount":s["first"],"firstCellOrder":s["view"],"loadError":s["failed"]}
    state_expect={"book":book,"chapter":str(chapter),"rows":rows,"bookCount":66,
                  "checkedOrder":want,"firstCellCount":len(want),"firstCellOrder":expected_view(want),"loadError":False}
    fields=[k for k in state_expect if actual_state[k]!=state_expect[k]]
    QA_GEOMETRY.append({"stage":stage+":state","actual":actual_state,"expected":state_expect,"mismatchFields":fields})
    require(not fields, "language/state count or failed read: "+",".join(fields))
    return s

def check_empty(selector, expect):
    flags = js("""return [...document.querySelectorAll(arguments[0]+' .translation')].map(e=>{
       const t=e.querySelector('.empty')?.textContent;
       return {book:e.dataset.translation||null,lang:e.lang,
               flag:t==='此譯本無此節號'?'absent':
                    t==='此譯本原始資料為空節'?'empty':t?'other':'text'}
    })""", selector)
    expected=expected_empty(IDS,expect)
    QA_GEOMETRY.append({"stage":"empty-marker:"+selector,"actual":flags,"expected":expected})
    require(flags == expected, "empty/missing verse marker edition or order mismatch")

def online_width(width):
    set_width(width)
    goto()
    initial = expect_read(width, "Matt", 1, 25, IDS)
    require(not initial["displayOpen"] and initial["searchHidden"],"Initial folded controls unexpectedly open")
    click('#book option[value="3John"]')
    expect_read(width, "3John", 1, 15, IDS)
    check_empty("#v-15", {"recovery-zh":"absent","elb1905":"empty","recovery-en":"absent","recovery-ko":"absent"})
    click('#book option[value="Rev"]')
    wait(lambda: js("return document.querySelector('#book').value==='Rev'&&document.querySelectorAll('#chapter option').length===22"), "Rev chapter options")
    click('#chapter option[value="12"]')
    expect_read(width, "Rev", 12, 18, IDS)
    check_empty("#v-18", {"recovery-zh":"text","elb1905":"empty","recovery-en":"text","recovery-ko":"text"})
    open_display("display-open-four")
    for i in IDS[1:]:
        click('#editions input[value="'+i+'"]')
    expect_read(width, "Rev", 12, 18, [IDS[0]])
    require(js("return document.querySelector('#studio-display-menu').open"),"Display closed unexpectedly during language changes")
    control_report("display-open-one",DISPLAY_CONTROLS,(4,1))
    close_display()
    open_search()
    keys("#query", "愛")
    click('#search button[type="submit"]')
    wait(lambda: js("return document.querySelectorAll('#hits li').length===80"), "Chinese search 80 rows")
    control_report("search-results",(*SEARCH_CONTROLS,"#clear-search"),(1,1,1))
    search_count = js("return document.querySelector('#search-status').textContent==='共 799 筆，顯示前 80 筆'")
    require(search_count, "search total")
    click("#hits button")
    jumped = expect_read(width, "Gen", 3, 24, [IDS[0]])
    require(jumped["hash"]=="#Gen.3.6" and jumped["highlight"]=="v-6", "search hit navigation/highlight")
    open_display("display-reopen-one")
    for i in IDS[1:]:
        click('#editions input[value="'+i+'"]')
    restored=expect_read(width, "Gen",3,24,IDS)
    control_report("display-restored-four",DISPLAY_CONTROLS,(4,1))
    close_display()
    require(restored["highlight"]=="v-6" and js("return document.querySelectorAll('#hits li').length") == 0,
            "restored four languages and search cleared")
    return {"width":width,"client":initial["client"],"scroll":initial["scroll"],
            "afterClient":restored["client"],"afterScroll":restored["scroll"],
            "bookCount":66,"initialRows":25,"3JohnRows":15,"RevRows":18,
            "DEempty":2,"searchTotal":799,"searchShown":80,"targetHash":"#Gen.3.6",
            "restored4":True,"JS":"on","status":"FAIL" if QA_GEOMETRY_FAILURES else "PASS",
            "reason":"visible geometry below required 44px or outside viewport" if QA_GEOMETRY_FAILURES else None}

def viewport_evidence(width, requested_height, surface, metrics, native):
    # No desktop-width tolerance. Separate compositor outer viewport, CSS effective
    # width, and the gutter measured directly from browser DOM geometry.
    from math import isfinite
    def finite_number(v):
        return type(v) is int or (type(v) is float and isfinite(v))
    def positive(v):
        return finite_number(v) and v>0
    if not isinstance(metrics,dict) or not isinstance(surface,(list,tuple)) or len(surface)!=2:
        return {"pass":False,"reason":"invalid surface or metric container"}
    if not all(type(v) is int and v>0 for v in (width,requested_height,*surface)):
        return {"pass":False,"reason":"invalid requested/compositor dimensions"}
    layout=metrics.get("cssLayoutViewport",{});visual=metrics.get("cssVisualViewport",{});content=metrics.get("cssContentSize",{})
    required={"innerWidth","innerHeight","rootClientWidth","rootClientHeight","rootScrollWidth","rootScrollHeight","overflowY","scrollbarWidth","devicePixelRatio"}
    if not isinstance(native,dict) or not required.issubset(native):return {"pass":False,"reason":"native geometry unavailable"}
    n=native
    checks=((n,required-{"overflowY","scrollbarWidth"}),(layout,("clientWidth","clientHeight")),
            (visual,("clientWidth","clientHeight","scale","zoom")),(content,("width","height")))
    if any(not isinstance(obj,dict) or any(not positive(obj.get(k)) for k in keys) for obj,keys in checks):
        return {"pass":False,"reason":"geometry unavailable or nonfinite/nonpositive numeric fields"}
    if any(not finite_number(visual.get(k)) for k in ("offsetX","offsetY")):
        return {"pass":False,"reason":"visual offset unavailable or nonfinite"}
    if any(type(n[k]) is not int for k in ("innerWidth","innerHeight","rootClientWidth","rootClientHeight","rootScrollWidth","rootScrollHeight")):
        return {"pass":False,"reason":"native dimension not an integer CSS pixel measurement"}
    gutter=n["innerWidth"]-n["rootClientWidth"]
    evidence={"measuredGutterCSS":gutter,"native":n}
    # Horizontal overflow is forbidden; therefore an unaccounted horizontal
    # scrollbar reducing clientHeight cannot qualify for a PASS either.
    geometry=(list(surface)==[width,requested_height] and n["innerWidth"]==width
      and n["innerHeight"]==requested_height and n["devicePixelRatio"]==1
      and 0<n["rootClientWidth"]<=n["innerWidth"]
      and n["rootClientHeight"]==n["innerHeight"]
      and n["rootScrollWidth"]==n["rootClientWidth"]
      and n["rootScrollHeight"]>=n["rootClientHeight"]
      and layout["clientWidth"]==visual["clientWidth"]==n["rootClientWidth"]
      and layout["clientHeight"]==visual["clientHeight"]==n["rootClientHeight"]
      and visual["scale"]==1 and visual["zoom"]==1
      and visual["offsetX"]==0 and visual["offsetY"]==0
      and content["width"]<=n["rootClientWidth"]
      and content["height"]<=n["rootScrollHeight"] and gutter>=0)
    if not geometry:return {"pass":False,"reason":"surface, scale, CSS layout or horizontal content mismatch",**evidence}
    # If layout is narrower, require independent vertical-overflow/scrollbar
    # conditions, not a guess of 15 pixels or a hard-coded mobile tolerance.
    if gutter>0:
        vertical=(n["rootScrollHeight"]>n["rootClientHeight"]
                  and content.get("height",0)>layout["clientHeight"]
                  and n["overflowY"] in ("visible","auto","scroll")
                  and n["scrollbarWidth"] in ("auto","thin"))
        if not vertical:return {"pass":False,"reason":"narrower CSS width without measured vertical-gutter evidence",**evidence}
    return {"pass":True,"reason":"exact surface/layout plus measured vertical gutter" if gutter else "exact surface/layout; zero gutter",**evidence}

def native_off_geometry():
    # Inspector evaluates only browser geometry, without enabling application JS,
    # changing content, or executing the Reader's own scripts.
    try:
        r=cdp("Runtime.evaluate",expression="""(()=>{const d=document.documentElement,s=getComputedStyle(d);
             return {innerWidth:innerWidth,innerHeight:innerHeight,rootClientWidth:d.clientWidth,
                rootClientHeight:d.clientHeight,rootScrollWidth:d.scrollWidth,rootScrollHeight:d.scrollHeight,
                overflowY:s.overflowY,scrollbarWidth:s.scrollbarWidth||'unknown',devicePixelRatio:devicePixelRatio}})()""",
              returnByValue=True,silent=True)
        if r.get("exceptionDetails"):return None
        return r.get("result",{}).get("value")
    except Exception:
        return None

def offline_width(width):
    set_width(width)
    goto()
    # Profile blocks page script. W3C element endpoint works without page JS;
    # do not enable JS or click away to the backup site.
    banner = element("noscript .notice")
    anchor = element("noscript .notice a")
    require(cmd("GET", banner+"/displayed"), "JS-off fallback not displayed")
    require(cmd("GET", anchor+"/attribute/href")==BACKUP, "JS-off fallback href")
    metrics=cdp("Page.getLayoutMetrics")
    actual=metrics.get("cssLayoutViewport",{}).get("clientWidth")
    # Record compositor pixels irrespective of CSS scrollbar allocation, without
    # re-enabling page JavaScript or saving a screenshot to the artifact.
    from base64 import b64decode
    from struct import unpack
    shot=b64decode(cdp("Page.captureScreenshot",format="png",fromSurface=True,captureBeyondViewport=False)["data"])
    require(shot[:8]==b"\x89PNG\r\n\x1a\n","JS-off viewport diagnostic was not PNG")
    surface=unpack(">II",shot[16:24])
    QA_GEOMETRY.append({"stage":"JS-off-viewport","requestedCSS":width,
        "requestedHeight":900,"requestedDeviceScaleFactor":1,"requestedMobile":width<600,
        "cssLayoutViewport":metrics.get("cssLayoutViewport"),
        "cssVisualViewport":metrics.get("cssVisualViewport"),
        "cssContentSize":metrics.get("cssContentSize"),
        "compositorSurfacePixels":list(surface)})
    native=native_off_geometry()
    evidence=viewport_evidence(width,900,surface,metrics,native)
    QA_GEOMETRY.append({"stage":"JS-off-gutter-measurement",**evidence})
    # A blocked script leaves zero book options; always collect the evidence even if viewport HOLDs.
    options=cmd("POST","/elements",{"using":"css selector","value":"#book option"})
    QA_GEOMETRY.append({"stage":"JS-off-fallback","bannerVisible":True,"backupHrefExact":True,"bookOptions":len(options)})
    require(len(options)==0, "JS-off script appears executed")
    require(evidence["pass"], "JS-off viewport HOLD: "+evidence["reason"])
    return {"width":width,"effectiveWidth":actual,"JS":"off","status":"PASS",
            "fallbackVisible":True,"fallbackHrefExact":True,"scriptNotExecuted":True,
            "horizontalOverflow":"native CSS content and root scroll widths within effective layout viewport; fallback target not opened",
            "measuredGutterCSS":evidence["measuredGutterCSS"],"surfaceWidth":surface[0]}

# Post-deployment gates: small exact public files only; no third-party navigation.
from hashlib import sha256
from html.parser import HTMLParser
from urllib.parse import urljoin, urlsplit
from urllib.request import build_opener, HTTPRedirectHandler
import re, sys

SITE = "https://huangchiwei05180518-arch.github.io/bible-explorer/"
EXTERNAL_LINKS = {
    "https://bible-studio.nchuee.chatgpt.site/reader/",
    "https://huangchiwei05180518-arch.github.io/gospel-story/",
    "https://recoveryversion.twgbr.org/verse/",
    "https://www.bible.com/bible/4230/SNG.2",
    "https://www.bible.com/bible/4230/GEN.12",
    "https://www.crosswire.org/sword/copyright/ModInfoCopyright.jsp?modName=GerElb",
}
EXPECTED_SECTIONS = {"Gen": {"verses":4,"count":195}, "Matt":{"verses":20,"count":1201}}
EXPECTED_ORIGINAL = {"source-word-candidates-gen1.html":588,
                     "source-word-candidates-gen2.html":432,
                     "source-word-trial-gen1.html":2}
CORPUS_PINS = {
    "data/open-editions/search/elb1905.json.gz":"15d4679cc953ed3088d6b85ad51b73f91b611d8d5111ce53609f20047ce36852",
    "data/recovery/search/recovery-en.json.gz":"f2ccf115f9be1f9ec2488099f47fe91ec05412b4243be30c332e0ee2eb072e9d",
    "data/recovery/search/recovery-ko.json.gz":"8cf7ae779385dea4327adf79f5abea51aef855ddc695bc14412c7cd44f491be8",
    "data/recovery/search/recovery-zh.json.gz":"7efad3afdff91c001244fb4727a8b633b8b649d4589d9b950afab9b2520ce615",
}
ROOT = Path(__file__).resolve().parent.parent

def digest(b): return sha256(b).hexdigest()

class NoRedirect(HTTPRedirectHandler):
    def redirect_request(self, req, fp, code, msg, headers, newurl):
        return None

def same_site(url):
    p=urlsplit(url)
    return p.scheme=="https" and p.netloc=="huangchiwei05180518-arch.github.io" and p.path.startswith("/bible-explorer/")

def get_small(path, limit):
    url=urljoin(SITE,path)
    require(same_site(url) and limit<=900_000,"Unapproved QA download")
    req=Request(url,headers={"Accept-Encoding":"identity","User-Agent":"bible-explorer-public-qa"})
    with build_opener(NoRedirect()).open(req,timeout=15) as r:
        require(r.geturl()==url and r.status==200,"Unexpected QA HTTP destination/status")
        b=r.read(limit+1)
        require(len(b)<=limit,"Public file size exceeds QA allowlist")
        return b

class Page(HTMLParser):
    def __init__(self,b):
        super().__init__(convert_charrefs=True)
        self.links=[];self.external_assets=[];self.stack=[];self.words=[]
        self.articles=0;self.feed(b.decode('utf-8'));self.close()
    def handle_starttag(self, tag, attrs):
        a=dict(attrs)
        if tag=="article":self.articles+=1
        if tag=="a" and a.get("href") is not None:
            self.links.append({"href":a["href"],"parents":tuple(i[1].get("id") for i in self.stack),"class":a.get("class","")})
        for k in ("src","href"):
            if tag not in ("a","use") and a.get(k,"").startswith(("http://","https://","//")):
                self.external_assets.append(a[k])
        if tag not in {"area","base","br","col","embed","hr","img","input","link","meta","param","source","track","wbr"}:
            self.stack.append((tag,a))
    def handle_endtag(self,tag):
        for i in range(len(self.stack)-1,-1,-1):
            if self.stack[i][0]==tag:
                del self.stack[i:];break
    def handle_data(self,d):
        if not any(t in ("script","style") for t,_ in self.stack):
            self.words.append(d.strip())

def link_audit(page, origin):
    external=[];bad=[]
    for l in page.links:
        v=l["href"]; absurl=urljoin(origin,v)
        if same_site(absurl): continue
        if absurl in EXTERNAL_LINKS: external.append(absurl)
        else: bad.append(absurl.split("?")[0].split("#")[0])
    # Don't print unexpected external link strings: potential embedded private URLs.
    return {"externalAllowed":len(external),"unexpectedHrefCount":len(bad),
            "externalActiveAssetCount":len(page.external_assets)}

def translation_scope(data):
    # Only JSON literal exported study blocks, never execute downloaded JS.
    s=data.decode('utf8')
    rows={};allids=set()
    languages={"zh":"recovery-zh","en":"recovery-en","de":"elb1905","ko":"recovery-ko"}
    for match in re.finditer(r'^export const (STUDY[0-9]*|MATTHEW[0-9]+)=freeze\((\{.*\})\);\s*$',s,re.M):
        name=match.group(1)
        book="Matt" if name.startswith("MATTHEW") else "Gen"
        v=int(re.search(r'\d+$',name).group()) if re.search(r'\d+$',name) else 1
        ref=(book,v); require(ref not in rows,"Duplicate public study verse")
        d=json.loads(match.group(2));require(set(d)==set(languages),"Translation language coverage differs")
        count=0; seen=set()
        for k,obj in d.items():
            require(obj.get("edition")==languages[k],"Study edition mismatch")
            tx=obj.get("expectedText");require(isinstance(tx,str) and digest(tx.encode())==obj.get("textSHA256"),"Source text digest mismatch")
            units=tx.encode('utf-16-le');last=0
            for x in obj.get("spans",[]):
                aa,bb=x.get("start"),x.get("end")
                require(type(aa)==int and type(bb)==int and last<=aa<bb<=len(units)//2,"Invalid public span")
                b=units[2*aa:2*bb].decode('utf-16-le').encode('utf8')
                require(digest(b)==x.get("spanSHA256"),"Public span digest mismatch")
                require(isinstance(x.get("id"),str) and x["id"] not in seen and x["id"] not in allids and isinstance(x.get("meaning"),str) and x["meaning"].strip(),"Invalid public study row")
                require(x.get("noteSource") is None and x.get("noteReviewStatus")=="HOLD_not_consulted_no_verified_annotation_source_or_permissions","Unverified annotation present")
                seen.add(x["id"]);allids.add(x["id"]);count+=1;last=bb
        rows[ref]=count
    observed={}
    for book in sorted({b for b,_ in rows}):
        vs=sorted(v for b,v in rows if b==book)
        observed[book]={"verses":len(vs),"count":sum(rows[(book,v)] for v in vs)}
        require(vs==list(range(1,len(vs)+1)),"Noncontiguous published verse scope")
    return observed

def pinned_bytes(path,expected_bytes,expected_hash,fetch=get_small):
    # Bounded propagation wait only for 200-byte mismatch, no retry for HTTP denial.
    for delay in (0,3,8):
        if delay:time.sleep(delay)
        b=fetch(path,min(900_000,expected_bytes+65_536))
        if len(b)==expected_bytes and digest(b)==expected_hash:return b
    raise RuntimeError("STALE_DEPLOYMENT: "+path)

def check_reports(home,reader,study,orig):
    hp,rp=Page(home),Page(reader)
    status=[]
    primary=[l for l in hp.links if "scripture-studio" in l["parents"] and "catalog-card" in l["class"].split()]
    if len(primary)!=1: status.append("HOME_CARD_MISSING_OR_AMBIGUOUS")
    elif urljoin(SITE,primary[0]["href"])!=URL:
        if primary[0]["href"]==BACKUP:status.append("HOME_LEGACY_PRIMARY_HOLD")
        else:status.append("HOME_PRIMARY_TARGET_HOLD")
    if not any(urljoin(URL,l["href"])==SITE for l in rp.links):status.append("READER_HOME_RETURN_HOLD")
    audit={"home":link_audit(hp,SITE),"reader":link_audit(rp,URL)}
    for k,b in orig.items():audit[k]=link_audit(Page(b),URL+k)
    if any(v["unexpectedHrefCount"] or v["externalActiveAssetCount"] for v in audit.values()):
        status.append("LINK_ALLOWLIST_HOLD")
    obs=translation_scope(study)
    if obs!=EXPECTED_SECTIONS:status.append("TRANSLATION_SCOPE_UNREVIEWED_HOLD")
    text=" ".join(rp.words)
    rights={"readerTextEditions":all(x in text for x in ("恢復本","1905","CrossWire")),
            "translationScopeVisible":all(x in text for x in ("1,396","1,201","195","自撰","其他節尚未提供")),
            "originalScopeSeparate":all(x in text for x in ("588/690","432/522","原文分量")),
            "annotationBoundary":("原註" in text or "恢復本註解" in text) and "未" in text,
            "noAudioClaim":"尚未接入朗讀" in text,
            "noSyncClaim":"不會跨裝置同步" in text,
            "sourcePages":{k:all(t in " ".join(Page(b).words) for t in ("CC BY","OSHB","Strong","自撰","署名")) for k,b in orig.items()}}
    if not all(v for k,v in rights.items() if k!="sourcePages") or not all(rights["sourcePages"].values()):
        status.append("RIGHTS_OR_SCOPE_LABEL_HOLD")
    original={k:Page(b).articles for k,b in orig.items()}
    if original!=EXPECTED_ORIGINAL:status.append("ORIGINAL_SCOPE_HOLD")
    return {"status":"HOLD" if status else "PASS","holds":status,"translationScope":obs,
            "sourceOriginalSeparate":original,"linkAudit":audit,"rightsLabelChecks":rights,
            "rightsMeaning":"label and scope consistency; not a new copyright clearance"}

OWNER_SCOPE_BOOKS={'four-language-reading-search-anonymous-local-genesis-1-2-1020-source-word-trial-studio-layout': (), 'four-language-reading-search-anonymous-local-genesis-1-2-1020-source-word-trial-studio-layout-mark-owner-authored-legacy-draft-46144': ('Mark',), 'four-language-reading-search-anonymous-local-genesis-1-2-1020-source-word-trial-studio-layout-mark-owner-authored-legacy-draft-46144-luke-owner-authored-legacy-draft-87980': ('Mark', 'Luke'), 'four-language-reading-search-anonymous-local-genesis-1-2-1020-source-word-trial-studio-layout-mark-owner-authored-legacy-draft-46144-luke-owner-authored-legacy-draft-87980-john-owner-authored-legacy-draft-68684': ('Mark', 'Luke', 'John'), 'four-language-reading-search-anonymous-local-genesis-1-2-1020-source-word-trial-studio-layout-mark-owner-authored-legacy-draft-46144-luke-owner-authored-legacy-draft-87980-john-owner-authored-legacy-draft-68684-phlm-2john-3john-owner-authored-legacy-draft-3827': ('Mark', 'Luke', 'John', 'Phlm', '2John', '3John'), 'four-language-reading-search-anonymous-local-genesis-1-2-1020-source-word-trial-studio-layout-mark-owner-authored-legacy-draft-46144-luke-owner-authored-legacy-draft-87980-john-owner-authored-legacy-draft-68684-phlm-2john-3john-owner-authored-legacy-draft-3827-acts-1-5-owner-authored-legacy-draft-14561': ('Mark', 'Luke', 'John', 'Phlm', '2John', '3John', 'Acts')}
OWNER_SCOPE_BOOKS['four-language-reading-search-anonymous-local-genesis-1-2-1020-source-word-trial-studio-layout-mark-owner-authored-legacy-draft-46144-luke-owner-authored-legacy-draft-87980-john-owner-authored-legacy-draft-68684-phlm-2john-3john-owner-authored-legacy-draft-3827-acts-1-5-owner-authored-legacy-draft-14561-acts-6-7-9-14-owner-authored-legacy-draft-24375']=OWNER_SCOPE_BOOKS['four-language-reading-search-anonymous-local-genesis-1-2-1020-source-word-trial-studio-layout-mark-owner-authored-legacy-draft-46144-luke-owner-authored-legacy-draft-87980-john-owner-authored-legacy-draft-68684-phlm-2john-3john-owner-authored-legacy-draft-3827-acts-1-5-owner-authored-legacy-draft-14561']
ACTS_EXTENDED_SCOPE='four-language-reading-search-anonymous-local-genesis-1-2-1020-source-word-trial-studio-layout-mark-owner-authored-legacy-draft-46144-luke-owner-authored-legacy-draft-87980-john-owner-authored-legacy-draft-68684-phlm-2john-3john-owner-authored-legacy-draft-3827-acts-1-5-owner-authored-legacy-draft-14561-acts-6-7-9-14-owner-authored-legacy-draft-24375'
ACTS_NEXT_SCOPE='four-language-reading-search-anonymous-local-genesis-1-2-1020-source-word-trial-studio-layout-mark-owner-authored-legacy-draft-46144-luke-owner-authored-legacy-draft-87980-john-owner-authored-legacy-draft-68684-phlm-2john-3john-owner-authored-legacy-draft-3827-acts-1-5-owner-authored-legacy-draft-14561-acts-6-7-9-14-owner-authored-legacy-draft-24375-acts-16-18-owner-authored-legacy-draft-8603'
OWNER_SCOPE_BOOKS[ACTS_NEXT_SCOPE]=OWNER_SCOPE_BOOKS[ACTS_EXTENDED_SCOPE]
ACTS_THIRD_SCOPE='four-language-reading-search-anonymous-local-genesis-1-2-1020-source-word-trial-studio-layout-mark-owner-authored-legacy-draft-46144-luke-owner-authored-legacy-draft-87980-john-owner-authored-legacy-draft-68684-phlm-2john-3john-owner-authored-legacy-draft-3827-acts-1-5-owner-authored-legacy-draft-14561-acts-6-7-9-14-owner-authored-legacy-draft-24375-acts-16-18-owner-authored-legacy-draft-8603-acts-19-21-owner-authored-legacy-draft-10157'
OWNER_SCOPE_BOOKS[ACTS_THIRD_SCOPE]=OWNER_SCOPE_BOOKS[ACTS_NEXT_SCOPE]
ACTS_FOURTH_SCOPE='four-language-reading-search-anonymous-local-genesis-1-2-1020-source-word-trial-studio-layout-mark-owner-authored-legacy-draft-46144-luke-owner-authored-legacy-draft-87980-john-owner-authored-legacy-draft-68684-phlm-2john-3john-owner-authored-legacy-draft-3827-acts-1-5-owner-authored-legacy-draft-14561-acts-6-7-9-14-owner-authored-legacy-draft-24375-acts-16-18-owner-authored-legacy-draft-8603-acts-19-21-owner-authored-legacy-draft-10157-acts-22-24-owner-authored-legacy-draft-8046'
OWNER_SCOPE_BOOKS[ACTS_FOURTH_SCOPE]=OWNER_SCOPE_BOOKS[ACTS_THIRD_SCOPE]
ACTS_FIFTH_SCOPE='four-language-reading-search-anonymous-local-genesis-1-2-1020-source-word-trial-studio-layout-mark-owner-authored-legacy-draft-46144-luke-owner-authored-legacy-draft-87980-john-owner-authored-legacy-draft-68684-phlm-2john-3john-owner-authored-legacy-draft-3827-acts-1-5-owner-authored-legacy-draft-14561-acts-6-7-9-14-owner-authored-legacy-draft-24375-acts-16-18-owner-authored-legacy-draft-8603-acts-19-21-owner-authored-legacy-draft-10157-acts-22-24-owner-authored-legacy-draft-8046-acts-25-27-owner-authored-legacy-draft-8900'
OWNER_SCOPE_BOOKS[ACTS_FIFTH_SCOPE]=OWNER_SCOPE_BOOKS[ACTS_FOURTH_SCOPE]
ACTS_SIXTH_SCOPE='four-language-reading-search-anonymous-local-genesis-1-2-1020-source-word-trial-studio-layout-mark-owner-authored-legacy-draft-46144-luke-owner-authored-legacy-draft-87980-john-owner-authored-legacy-draft-68684-phlm-2john-3john-owner-authored-legacy-draft-3827-acts-1-5-owner-authored-legacy-draft-14561-acts-6-7-9-14-owner-authored-legacy-draft-24375-acts-16-18-owner-authored-legacy-draft-8603-acts-19-21-owner-authored-legacy-draft-10157-acts-22-24-owner-authored-legacy-draft-8046-acts-25-27-owner-authored-legacy-draft-8900-acts-28-owner-authored-legacy-draft-2793'
OWNER_SCOPE_BOOKS[ACTS_SIXTH_SCOPE]=OWNER_SCOPE_BOOKS[ACTS_FIFTH_SCOPE]
ACTS_SIXTH_COUNTS={28: 2793}
ACTS_SIXTH_REFS={28: 31}
ACTS_FIFTH_COUNTS={25: 2571, 26: 2726, 27: 3603}
ACTS_FIFTH_REFS={25: 27, 26: 32, 27: 44}
ACTS_FIFTH_GAPS=[('Acts.26.18', 'zh', 20, 22, 2), ('Acts.26.18', 'zh', 24, 25, 1)]
ACTS_FOURTH_COUNTS={22: 2671, 23: 3118, 24: 2257}
ACTS_FOURTH_REFS={22: 30, 23: 35, 24: 27}
ACTS_THIRD_COUNTS={19: 3394, 20: 3137, 21: 3626}
ACTS_THIRD_REFS={19: 41, 20: 38, 21: 40}
ACTS_NEXT_COUNTS={16: 3305, 17: 3020, 18: 2278}
ACTS_NEXT_REFS={16: 40, 17: 34, 18: 28}
ACTS_NEXT_GAPS=[('Acts.17.26', 'zh', 2, 4, 2)]
ACTS_EXTENDED_COUNTS={6: 1203, 7: 4904, 9: 3544, 10: 3757, 11: 2334, 12: 2227, 13: 4266, 14: 2140}
ACTS_EXTENDED_REFS={6: 15, 7: 60, 9: 43, 10: 48, 11: 30, 12: 25, 13: 52, 14: 28}
ACTS_EXTENDED_GAPS=[('Acts.13.20', 'zh', 24, 28, 4), ('Acts.13.33', 'zh', 45, 46, 1), ('Acts.13.34', 'zh', 31, 34, 2), ('Acts.13.39', 'zh', 13, 15, 2), ('Acts.13.39', 'zh', 29, 31, 2), ('Acts.13.48', 'zh', 20, 22, 2), ('Acts.14.22', 'zh', 5, 7, 1)]
OWNER_CHAPTER_COUNTS={'Mark': [2742, 2012, 2078, 2543, 2801, 3662, 2372, 2517, 3545, 3463, 2326, 3063, 2745, 5579, 3132, 1564], 'Luke': [5255, 3688, 2862, 3449, 3270, 4096, 4258, 4898, 5044, 3461, 4423, 4731, 2958, 2804, 2497, 2693, 2667, 3051, 3491, 3293, 2694, 4919, 3863, 3615], 'John': [3588, 1798, 2690, 3940, 3644, 5213, 3613, 4839, 3153, 2991, 4019, 3803, 3070, 2709, 2228, 2840, 2362, 3332, 3623, 2681, 2548], 'Phlm': [1629], '2John': [1103], '3John': [1095], 'Acts': [2265, 3571, 2192, 2970, 3563]}
OWNER_CHAPTER_REFS={'Mark': [45, 28, 35, 41, 43, 56, 37, 38, 50, 52, 33, 44, 37, 72, 47, 20], 'Luke': [80, 52, 38, 44, 39, 49, 50, 56, 62, 42, 54, 59, 35, 35, 32, 31, 37, 43, 48, 47, 38, 71, 56, 53], 'John': [51, 25, 36, 54, 47, 71, 53, 59, 41, 42, 57, 50, 38, 31, 27, 33, 26, 40, 42, 31, 25], 'Phlm': [25], '2John': [13], '3John': [14], 'Acts': [26, 47, 26, 37, 42]}

ROM_FIRST_SCOPE='four-language-reading-search-anonymous-local-genesis-1-2-1020-source-word-trial-studio-layout-mark-owner-authored-legacy-draft-46144-luke-owner-authored-legacy-draft-87980-john-owner-authored-legacy-draft-68684-phlm-2john-3john-owner-authored-legacy-draft-3827-acts-1-5-owner-authored-legacy-draft-14561-acts-6-7-9-14-owner-authored-legacy-draft-24375-acts-16-18-owner-authored-legacy-draft-8603-acts-19-21-owner-authored-legacy-draft-10157-acts-22-24-owner-authored-legacy-draft-8046-acts-25-27-owner-authored-legacy-draft-8900-acts-28-owner-authored-legacy-draft-2793-rom-1-3-owner-authored-legacy-draft-6733'
OWNER_SCOPE_BOOKS[ROM_FIRST_SCOPE]=OWNER_SCOPE_BOOKS[ACTS_SIXTH_SCOPE]+("Rom",)
OWNER_CHAPTER_COUNTS["Rom"]=[2584, 2106, 2043]
OWNER_CHAPTER_REFS["Rom"]=[32, 29, 31]

ROM_SECOND_SCOPE='four-language-reading-search-anonymous-local-genesis-1-2-1020-source-word-trial-studio-layout-mark-owner-authored-legacy-draft-46144-luke-owner-authored-legacy-draft-87980-john-owner-authored-legacy-draft-68684-phlm-2john-3john-owner-authored-legacy-draft-3827-acts-1-5-owner-authored-legacy-draft-14561-acts-6-7-9-14-owner-authored-legacy-draft-24375-acts-16-18-owner-authored-legacy-draft-8603-acts-19-21-owner-authored-legacy-draft-10157-acts-22-24-owner-authored-legacy-draft-8046-acts-25-27-owner-authored-legacy-draft-8900-acts-28-owner-authored-legacy-draft-2793-rom-1-3-owner-authored-legacy-draft-6733-rom-4-6-owner-authored-legacy-draft-5680'
OWNER_SCOPE_BOOKS[ROM_SECOND_SCOPE]=OWNER_SCOPE_BOOKS[ROM_FIRST_SCOPE]
ROM_SECOND_COUNTS={4: 1967, 5: 1879, 6: 1834}
ROM_SECOND_REFS={4: 25, 5: 21, 6: 23}

ROM_THIRD_SCOPE='four-language-reading-search-anonymous-local-genesis-1-2-1020-source-word-trial-studio-layout-mark-owner-authored-legacy-draft-46144-luke-owner-authored-legacy-draft-87980-john-owner-authored-legacy-draft-68684-phlm-2john-3john-owner-authored-legacy-draft-3827-acts-1-5-owner-authored-legacy-draft-14561-acts-6-7-9-14-owner-authored-legacy-draft-24375-acts-16-18-owner-authored-legacy-draft-8603-acts-19-21-owner-authored-legacy-draft-10157-acts-22-24-owner-authored-legacy-draft-8046-acts-25-27-owner-authored-legacy-draft-8900-acts-28-owner-authored-legacy-draft-2793-rom-1-3-owner-authored-legacy-draft-6733-rom-4-6-owner-authored-legacy-draft-5680-rom-7-9-owner-authored-legacy-draft-7953'
OWNER_SCOPE_BOOKS[ROM_THIRD_SCOPE]=OWNER_SCOPE_BOOKS[ROM_SECOND_SCOPE]
ROM_THIRD_COUNTS={7: 2195, 8: 3184, 9: 2574}
ROM_THIRD_REFS={7: 25, 8: 39, 9: 33}

ROM_FOURTH_SCOPE='four-language-reading-search-anonymous-local-genesis-1-2-1020-source-word-trial-studio-layout-mark-owner-authored-legacy-draft-46144-luke-owner-authored-legacy-draft-87980-john-owner-authored-legacy-draft-68684-phlm-2john-3john-owner-authored-legacy-draft-3827-acts-1-5-owner-authored-legacy-draft-14561-acts-6-7-9-14-owner-authored-legacy-draft-24375-acts-16-18-owner-authored-legacy-draft-8603-acts-19-21-owner-authored-legacy-draft-10157-acts-22-24-owner-authored-legacy-draft-8046-acts-25-27-owner-authored-legacy-draft-8900-acts-28-owner-authored-legacy-draft-2793-rom-1-3-owner-authored-legacy-draft-6733-rom-4-6-owner-authored-legacy-draft-5680-rom-7-9-owner-authored-legacy-draft-7953-rom-10-12-owner-authored-legacy-draft-5925'
OWNER_SCOPE_BOOKS[ROM_FOURTH_SCOPE]=OWNER_SCOPE_BOOKS[ROM_THIRD_SCOPE]
ROM_FOURTH_COUNTS={10: 1640, 11: 2859, 12: 1426}
ROM_FOURTH_REFS={10: 21, 11: 36, 12: 21}
ROM_FIFTH_SCOPE='four-language-reading-search-anonymous-local-genesis-1-2-1020-source-word-trial-studio-layout-mark-owner-authored-legacy-draft-46144-luke-owner-authored-legacy-draft-87980-john-owner-authored-legacy-draft-68684-phlm-2john-3john-owner-authored-legacy-draft-3827-acts-1-5-owner-authored-legacy-draft-14561-acts-6-7-9-14-owner-authored-legacy-draft-24375-acts-16-18-owner-authored-legacy-draft-8603-acts-19-21-owner-authored-legacy-draft-10157-acts-22-24-owner-authored-legacy-draft-8046-acts-25-27-owner-authored-legacy-draft-8900-acts-28-owner-authored-legacy-draft-2793-rom-1-3-owner-authored-legacy-draft-6733-rom-4-6-owner-authored-legacy-draft-5680-rom-7-9-owner-authored-legacy-draft-7953-rom-10-12-owner-authored-legacy-draft-5925-rom-13-15-owner-authored-legacy-draft-5651'
OWNER_SCOPE_BOOKS[ROM_FIFTH_SCOPE]=OWNER_SCOPE_BOOKS[ROM_FOURTH_SCOPE]
ROM_FIFTH_COUNTS={13: 1242, 14: 1820, 15: 2589}
ROM_FIFTH_REFS={13: 14, 14: 23, 15: 33}
COR_FIRST_SCOPE='four-language-reading-search-anonymous-local-genesis-1-2-1020-source-word-trial-studio-layout-mark-owner-authored-legacy-draft-46144-luke-owner-authored-legacy-draft-87980-john-owner-authored-legacy-draft-68684-phlm-2john-3john-owner-authored-legacy-draft-3827-acts-1-5-owner-authored-legacy-draft-14561-acts-6-7-9-14-owner-authored-legacy-draft-24375-acts-16-18-owner-authored-legacy-draft-8603-acts-19-21-owner-authored-legacy-draft-10157-acts-22-24-owner-authored-legacy-draft-8046-acts-25-27-owner-authored-legacy-draft-8900-acts-28-owner-authored-legacy-draft-2793-rom-1-3-owner-authored-legacy-draft-6733-rom-4-6-owner-authored-legacy-draft-5680-rom-7-9-owner-authored-legacy-draft-7953-rom-10-12-owner-authored-legacy-draft-5925-rom-13-15-owner-authored-legacy-draft-5651-1cor-1-3-owner-authored-legacy-draft-5283'
OWNER_SCOPE_BOOKS[COR_FIRST_SCOPE]=OWNER_SCOPE_BOOKS[ROM_FIFTH_SCOPE]+("1Cor",)
OWNER_CHAPTER_COUNTS["1Cor"]=[2228, 1348, 1707]
OWNER_CHAPTER_REFS["1Cor"]=[31, 16, 23]
COR_SECOND_SCOPE=COR_FIRST_SCOPE+"-1cor-4-6-owner-authored-legacy-draft-4528"
OWNER_SCOPE_BOOKS[COR_SECOND_SCOPE]=OWNER_SCOPE_BOOKS[COR_FIRST_SCOPE]
COR_SECOND_COUNTS={4:1761,5:1128,6:1639}
COR_SECOND_REFS={4:21,5:13,6:20}
COR_SECOND_GAPS=[("1Cor.6.9","de",148,161,10),("1Cor.6.9","de",165,182,14)]

def owner_scope_books(scope):
    require(scope in OWNER_SCOPE_BOOKS,"Unknown Reader scope")
    return OWNER_SCOPE_BOOKS[scope]

def owner_scope_check(scope,files,pin):
    books=owner_scope_books(scope)
    cor_second=scope==COR_SECOND_SCOPE
    cor_phase=scope in (COR_FIRST_SCOPE,COR_SECOND_SCOPE)
    rom_fifth=scope in (ROM_FIFTH_SCOPE,COR_FIRST_SCOPE,COR_SECOND_SCOPE)
    rom_fourth=scope in (ROM_FOURTH_SCOPE,ROM_FIFTH_SCOPE,COR_FIRST_SCOPE,COR_SECOND_SCOPE)
    rom_third=scope in (ROM_THIRD_SCOPE,ROM_FOURTH_SCOPE,ROM_FIFTH_SCOPE,COR_FIRST_SCOPE,COR_SECOND_SCOPE)
    rom_second=scope in (ROM_SECOND_SCOPE,ROM_THIRD_SCOPE,ROM_FOURTH_SCOPE,ROM_FIFTH_SCOPE,COR_FIRST_SCOPE,COR_SECOND_SCOPE)
    rom_phase=scope in (ROM_FIRST_SCOPE,ROM_SECOND_SCOPE,ROM_THIRD_SCOPE,ROM_FOURTH_SCOPE,ROM_FIFTH_SCOPE,COR_FIRST_SCOPE,COR_SECOND_SCOPE)
    sixth_phase=scope in (ACTS_SIXTH_SCOPE,ROM_FIRST_SCOPE,ROM_SECOND_SCOPE,ROM_THIRD_SCOPE,ROM_FOURTH_SCOPE,ROM_FIFTH_SCOPE,COR_FIRST_SCOPE,COR_SECOND_SCOPE)
    fifth_phase=scope in (ACTS_FIFTH_SCOPE,ACTS_SIXTH_SCOPE,ROM_FIRST_SCOPE,ROM_SECOND_SCOPE,ROM_THIRD_SCOPE,ROM_FOURTH_SCOPE,ROM_FIFTH_SCOPE,COR_FIRST_SCOPE,COR_SECOND_SCOPE)
    fourth_phase=scope in (ACTS_FOURTH_SCOPE,ACTS_FIFTH_SCOPE,ACTS_SIXTH_SCOPE,ROM_FIRST_SCOPE,ROM_SECOND_SCOPE,ROM_THIRD_SCOPE,ROM_FOURTH_SCOPE,ROM_FIFTH_SCOPE,COR_FIRST_SCOPE,COR_SECOND_SCOPE)
    third_phase=scope in (ACTS_THIRD_SCOPE,ACTS_FOURTH_SCOPE,ACTS_FIFTH_SCOPE,ACTS_SIXTH_SCOPE,ROM_FIRST_SCOPE,ROM_SECOND_SCOPE,ROM_THIRD_SCOPE,ROM_FOURTH_SCOPE,ROM_FIFTH_SCOPE,COR_FIRST_SCOPE,COR_SECOND_SCOPE)
    next_phase=scope in (ACTS_NEXT_SCOPE,ACTS_THIRD_SCOPE,ACTS_FOURTH_SCOPE,ACTS_FIFTH_SCOPE,ACTS_SIXTH_SCOPE,ROM_FIRST_SCOPE,ROM_SECOND_SCOPE,ROM_THIRD_SCOPE,ROM_FOURTH_SCOPE,ROM_FIFTH_SCOPE,COR_FIRST_SCOPE,COR_SECOND_SCOPE)
    extended=scope in (ACTS_EXTENDED_SCOPE,ACTS_NEXT_SCOPE,ACTS_THIRD_SCOPE,ACTS_FOURTH_SCOPE,ACTS_FIFTH_SCOPE,ACTS_SIXTH_SCOPE,ROM_FIRST_SCOPE,ROM_SECOND_SCOPE,ROM_THIRD_SCOPE,ROM_FOURTH_SCOPE,ROM_FIFTH_SCOPE,COR_FIRST_SCOPE,COR_SECOND_SCOPE)
    counts={bk:dict(enumerate(OWNER_CHAPTER_COUNTS[bk],1)) for bk in books}
    chapter_refs={bk:dict(enumerate(OWNER_CHAPTER_REFS[bk],1)) for bk in books}
    if extended:counts["Acts"].update(ACTS_EXTENDED_COUNTS);chapter_refs["Acts"].update(ACTS_EXTENDED_REFS)
    if next_phase:counts["Acts"].update(ACTS_NEXT_COUNTS);chapter_refs["Acts"].update(ACTS_NEXT_REFS)
    if third_phase:counts["Acts"].update(ACTS_THIRD_COUNTS);chapter_refs["Acts"].update(ACTS_THIRD_REFS)
    if fourth_phase:counts["Acts"].update(ACTS_FOURTH_COUNTS);chapter_refs["Acts"].update(ACTS_FOURTH_REFS)
    if fifth_phase:counts["Acts"].update(ACTS_FIFTH_COUNTS);chapter_refs["Acts"].update(ACTS_FIFTH_REFS)
    if sixth_phase:counts["Acts"].update(ACTS_SIXTH_COUNTS);chapter_refs["Acts"].update(ACTS_SIXTH_REFS)
    if rom_second:counts["Rom"].update(ROM_SECOND_COUNTS);chapter_refs["Rom"].update(ROM_SECOND_REFS)
    if rom_third:counts["Rom"].update(ROM_THIRD_COUNTS);chapter_refs["Rom"].update(ROM_THIRD_REFS)
    if rom_fourth:counts["Rom"].update(ROM_FOURTH_COUNTS);chapter_refs["Rom"].update(ROM_FOURTH_REFS)
    if rom_fifth:counts["Rom"].update(ROM_FIFTH_COUNTS);chapter_refs["Rom"].update(ROM_FIFTH_REFS)
    if cor_second:counts["1Cor"].update(COR_SECOND_COUNTS);chapter_refs["1Cor"].update(COR_SECOND_REFS)
    want={f"{bk}.{ch}" for bk in books for ch in counts[bk]}
    expected_paths={f"public-study-data/{r.replace('.','-')}.json" for r in want}
    require({k for k in files if k.startswith("public-study-data/")}==expected_paths,"Owner chapter asset inventory mismatch")
    if not books:
        require(not any(k in files for k in ("public-study-manifest.js","public-study-loader.js")),"Unexpected owner assets")
        return {}
    def get(name):
        require(name in files,"Owner asset missing")
        q=files[name]
        require(type(q.get("bytes")) is int and 0<q["bytes"]<=900000 and isinstance(q.get("sha256"),str) and re.fullmatch(r"[0-9a-f]{64}",q["sha256"]) is not None,"Owner asset pin invalid")
        b=pin("reader/"+name,q["bytes"],q["sha256"])
        require(len(b)==q["bytes"] and digest(b)==q["sha256"],"Owner asset bytes/hash mismatch")
        return b
    pm=get("public-study-manifest.js").decode("utf-8")
    pref="export const PUBLIC_STUDY_MANIFEST=Object.freeze("
    require(pm.strip().startswith(pref) and pm.strip().endswith(");"),"Owner manifest wrapper mismatch")
    m=json.loads(pm.strip()[len(pref):-2])
    require(set(m["chapters"])==want and m["originalPublishedContextualRows"]==1396 and m["originalOSHBComponents"]==1020,"Owner manifest scope mismatch")
    require(m["count"]==sum(sum(counts[bk].values()) for bk in books),"Owner manifest total mismatch")
    require(m["positionHOLD"]==821 and m["uncoveredRanges"]==(3108 if cor_second else 3106 if rom_phase else 3105 if fifth_phase else 3103 if next_phase else 3102 if extended else 3095 if "Acts" in books else 3091 if "3John" in books else 3090 if "Luke" in books else 3089) and m["uncoveredCodepoints"]==(14179 if cor_second else 14155 if rom_phase else 14145 if fifth_phase else 14142 if next_phase else 14140 if extended else 14126 if "Acts" in books else 14108 if "3John" in books else 14104 if "Luke" in books else 14099),"Owner manifest HOLD mismatch")
    if "Luke" in books:
        expected_books={"Mark":{"count":46144,"chapters":16,"positionHOLD":821,"uncoveredRanges":3089,"uncoveredCodepoints":14099},"Luke":{"count":87980,"chapters":24,"positionHOLD":0,"uncoveredRanges":1,"uncoveredCodepoints":5}}
        if "John" in books:expected_books["John"]={"count":68684,"chapters":21,"positionHOLD":0,"uncoveredRanges":0,"uncoveredCodepoints":0}
        if "Phlm" in books:expected_books.update({"Phlm":{"count":1629,"chapters":1,"positionHOLD":0,"uncoveredRanges":0,"uncoveredCodepoints":0},"2John":{"count":1103,"chapters":1,"positionHOLD":0,"uncoveredRanges":0,"uncoveredCodepoints":0},"3John":{"count":1095,"chapters":1,"positionHOLD":0,"uncoveredRanges":1,"uncoveredCodepoints":4}})
        if "Acts" in books:expected_books["Acts"]={"count":77435,"chapters":26,"positionHOLD":0,"uncoveredRanges":14,"uncoveredCodepoints":37} if sixth_phase else {"count":74642,"chapters":25,"positionHOLD":0,"uncoveredRanges":14,"uncoveredCodepoints":37} if fifth_phase else {"count":65742,"chapters":22,"positionHOLD":0,"uncoveredRanges":12,"uncoveredCodepoints":34} if fourth_phase else {"count":57696,"chapters":19,"positionHOLD":0,"uncoveredRanges":12,"uncoveredCodepoints":34} if third_phase else {"count":47539,"chapters":16,"positionHOLD":0,"uncoveredRanges":12,"uncoveredCodepoints":34} if next_phase else {"count":38936,"chapters":13,"positionHOLD":0,"uncoveredRanges":11,"uncoveredCodepoints":32} if extended else {"count":14561,"chapters":5,"positionHOLD":0,"uncoveredRanges":4,"uncoveredCodepoints":18}
        if rom_phase:expected_books["Rom"]={"count":31942 if rom_fifth else 26291 if rom_fourth else 20366 if rom_third else 12413 if rom_second else 6733,"chapters":15 if rom_fifth else 12 if rom_fourth else 9 if rom_third else 6 if rom_second else 3,"positionHOLD":0,"uncoveredRanges":1,"uncoveredCodepoints":10}
        if cor_second:expected_books["1Cor"]={"count":9811,"chapters":6,"positionHOLD":0,"uncoveredRanges":2,"uncoveredCodepoints":24}
        elif cor_phase:expected_books["1Cor"]={"count":5283,"chapters":3,"positionHOLD":0,"uncoveredRanges":0,"uncoveredCodepoints":0}
        require(m.get("books")==expected_books,"Owner book manifest mismatch")
    for name in ("public-study-loader.js","reading.js"):get(name)
    results={};ed={"zh":"recovery-zh","en":"recovery-en","de":"elb1905","ko":"recovery-ko"}
    for bk in books:
        observed=refs=0;gap_seen=False;acts_holds_seen=set();cor_holds_seen=set()
        for ch,expected_count in counts[bk].items():
            ref0=f"{bk}.{ch}";name=f"public-study-data/{bk}-{ch}.json";f=files[name];entry=m["chapters"][ref0]
            kind="conditional-unique-derived-offset" if bk=="Mark" and ch<=12 else "stored-original-offset"
            require(set(entry)=={"path","bytes","sha256","count","sourceKind","positionHOLD","uncoveredRanges","uncoveredCodepoints","refs"} and entry["path"]==name and entry["bytes"]==f["bytes"] and entry["sha256"]==f["sha256"] and entry["count"]==expected_count and entry["sourceKind"]==kind and entry["refs"]==chapter_refs[bk][ch],"Owner manifest asset pin or count mismatch")
            if bk!="Mark":require(entry["positionHOLD"]==0 and entry["uncoveredRanges"]==(2 if cor_second and bk=="1Cor" and ch==6 else 1 if rom_phase and bk=="Rom" and ch==1 else 2 if fifth_phase and bk=="Acts" and ch==26 else 1 if next_phase and bk=="Acts" and ch==17 else 6 if extended and bk=="Acts" and ch==13 else 1 if extended and bk=="Acts" and ch==14 else 4 if bk=="Acts" and ch==3 else 1 if (bk=="Luke" and ch==17) or bk=="3John" else 0) and entry["uncoveredCodepoints"]==(24 if cor_second and bk=="1Cor" and ch==6 else 10 if rom_phase and bk=="Rom" and ch==1 else 3 if fifth_phase and bk=="Acts" and ch==26 else 2 if next_phase and bk=="Acts" and ch==17 else 13 if extended and bk=="Acts" and ch==13 else 1 if extended and bk=="Acts" and ch==14 else 18 if bk=="Acts" and ch==3 else 5 if bk=="Luke" and ch==17 else 4 if bk=="3John" else 0),"Owner chapter HOLD mismatch")
            x=json.loads(get(name));require(set(x)=={"schema","chapter","sourceKind","verses"} and x["schema"]=="owner-authored-public-chapter-v1" and x["chapter"]==ref0 and x["sourceKind"]==kind and len(x["verses"])==entry["refs"],"Owner chapter schema mismatch")
            n=0
            for ref,groups in x["verses"].items():
                require(ref.startswith(ref0+".") and re.fullmatch(r"[1-9][0-9]*",ref[len(ref0)+1:]) and groups and set(groups)<=set(ed),"Owner reference or language mismatch")
                if bk!="Mark":require(set(groups)==set(ed),"Stored-offset chapter language omitted")
                for lang,g in groups.items():
                    require(set(g)=={"edition","textSHA256","lengthUTF16","spans"} and g["edition"]==ed[lang] and re.fullmatch(r"[0-9a-f]{64}",g["textSHA256"]) and type(g["lengthUTF16"]) is int and g["lengthUTF16"]>0 and g["spans"],"Owner group mismatch")
                    if ref=="Rom.1.30" and lang=="en":require(g["spans"][0][0]==12,"Rom1 marker HOLD changed");gap_seen=True
                    if ref=="Luke.17.37" and lang=="de":require(g["spans"][0][0]==9,"Luke17 German uncovered range changed");gap_seen=True
                    if ref=="3John.1.14" and lang=="de":require(any(a[1]==80 and b[0]==90 for a,b in zip(g["spans"],g["spans"][1:])),"3John14 German uncovered range changed");gap_seen=True
                    if bk=="Acts" and ch==3:
                        for vr,ll,st,en in [("Acts.3.7","en",98,106),("Acts.3.16","en",40,46),("Acts.3.16","en",54,63),("Acts.3.25","zh",50,52)]:
                            if ref==vr and lang==ll:
                                require(any(a[1]==st and next_start==en for a,next_start in zip(g["spans"],[b[0] for b in g["spans"][1:]]+[g["lengthUTF16"]])),"Acts marker HOLD changed")
                                acts_holds_seen.add((vr,ll,st,en))

                    if extended and bk=="Acts":
                        for vr,ll,st,en,_ln in ACTS_EXTENDED_GAPS+(ACTS_NEXT_GAPS if next_phase else [])+(ACTS_FIFTH_GAPS if fifth_phase else []):
                            if ref==vr and lang==ll:
                                require(any(a==st and b==en for a,b in zip([0]+[s[1] for s in g["spans"]],[s[0] for s in g["spans"]]+[g["lengthUTF16"]])),"Acts extended marker HOLD changed")
                                acts_holds_seen.add((vr,ll,st,en))
                    if cor_second and bk=="1Cor":
                        for vr,ll,st,en,_ln in COR_SECOND_GAPS:
                            if ref==vr and lang==ll:
                                require(any(a==st and b==en for a,b in zip([0]+[s[1] for s in g["spans"]],[s[0] for s in g["spans"]]+[g["lengthUTF16"]])),"1Cor marker HOLD changed")
                                cor_holds_seen.add((vr,ll,st,en))
                    last=0
                    for row in g["spans"]:
                        require(type(row) is list and len(row)==3 and type(row[0]) is int and type(row[1]) is int and last<=row[0]<row[1]<=g["lengthUTF16"] and isinstance(row[2],str) and row[2].strip() and len(row[2])<=2000,"Owner public span invalid")
                        n+=1;last=row[1]
            require(n==expected_count,"Owner chapter row count mismatch")
            observed+=n;refs+=len(x["verses"])
        require(observed==sum(counts[bk].values()) and refs==sum(chapter_refs[bk].values()),"Owner book totals mismatch")
        if bk in ("Luke","3John","Rom"):require(gap_seen,"Known German HOLD missing")
        if bk=="Acts":require(len(acts_holds_seen)==(14 if fifth_phase else 12 if next_phase else 11 if extended else 4),"Acts marker HOLD missing")
        if bk=="1Cor" and cor_second:require(len(cor_holds_seen)==2,"1Cor marker HOLD missing")
        results["ownerAuthored"+bk+"Scope"]={"chapters":len(counts[bk]),"rows":observed,"refs":refs,"humanSemanticReview":"pending"}
    return results

def postdeploy_preflight():
    manifest=json.loads((ROOT/"reader-release/manifest.json").read_bytes())
    owner_scope_books(manifest.get("scope",""))
    files={r["path"]:r for r in manifest["files"]}
    require(len(files)==len(manifest["files"]),"Duplicate Reader manifest paths")
    require(all(files.get(k,{}).get("sha256")==v for k,v in CORPUS_PINS.items()),"Corpus manifest scope differs")
    # Layout CSS is the deployed geometry contract tested by all six cells.
    # The earlier push QA could read new HTML with old CSS. Require the
    # exact event checkout's stylesheet before starting browser QA.
    css=files.get("studio-layout.css",{})
    require(type(css.get("bytes")) is int and 0<css["bytes"]<=900_000
            and isinstance(css.get("sha256"),str)
            and re.fullmatch(r"[0-9a-f]{64}",css["sha256"]) is not None,
            "Reader geometry CSS manifest pin missing or invalid")
    pinned_bytes("reader/studio-layout.css",css["bytes"],css["sha256"])
    home=(ROOT/"pages-overlay/index.html").read_bytes()
    live=pinned_bytes("index.html",len(home),digest(home))
    paths=["index.html","inline-translation-gen1.js",*EXPECTED_ORIGINAL]
    values={}
    for name in paths:
        r=files[name];values[name]=pinned_bytes("reader/"+name,r["bytes"],r["sha256"])
    result=check_reports(live,values.pop("index.html"),values.pop("inline-translation-gen1.js"),values)
    result.update(owner_scope_check(manifest["scope"],files,pinned_bytes))

    result.update({"expectedGitSHA":os.environ.get("QA_EXPECTED_SHA","unspecified"),
                   "sourceManifestSHA256":digest((ROOT/"reader-release/manifest.json").read_bytes()),
                   "liveFilePinsVerified":7,"corpusManifestPinsVerified":4,
                   "geometryCSSPin":{"path":"reader/studio-layout.css","bytes":css["bytes"],"sha256":css["sha256"],"verified":True},
                   "scope":"public Pages selected exact files only; not a full deployed-body inventory"})
    return result


def run_self_test():
    from unittest.mock import patch
    def data(ref, count=1):
        rows={}
        for lang,ed in zip(("zh","en","de","ko"),("recovery-zh","recovery-en","elb1905","recovery-ko")):
            tx="ab"; rows[lang]={"edition":ed,"textSHA256":digest(tx.encode()),"expectedText":tx,"spans":[{"start":0,"end":1,"id":lang+ref,"meaning":"example","spanSHA256":digest(b"a"),"noteSource":None,"noteReviewStatus":"HOLD_not_consulted_no_verified_annotation_source_or_permissions"}]}
        return rows
    a=("export const STUDY=freeze("+json.dumps(data("1"),separators=(",",":"))+");").encode()
    assert translation_scope(a)=={"Gen":{"verses":1,"count":4}}
    try:translation_scope(a.replace(b'"noteSource":null',b'"noteSource":"x"'))
    except RuntimeError:pass
    else:raise RuntimeError("Fixture annotation negative failed")
    try:translation_scope(a+b"\n"+a)
    except RuntimeError:pass
    else:raise RuntimeError("Fixture duplicate negative failed")
    assert link_audit(Page(b'<a href="https://example.invalid/a">x</a>'),SITE)["unexpectedHrefCount"]==1
    assert link_audit(Page(b'<script src="https://example.invalid/a"></script>'),SITE)["externalActiveAssetCount"]==1
    with patch("time.sleep",lambda _:None):
        seen=[]
        def fetch(p,n):
            seen.append(p);return b"ok"
        assert pinned_bytes("reader/index.html",2,digest(b"ok"),fetch)==b"ok" and len(seen)==1
        try:pinned_bytes("reader/index.html",2,digest(b"no"),fetch)
        except RuntimeError:pass
        else:raise RuntimeError("Fixture stale negative failed")
        assert len(seen)==4
    home=('<li id="scripture-studio"><a class="catalog-card" href="'+BACKUP+'">Old</a></li>').encode()
    report=check_reports(home,b'<a href="../">Return</a>',a,{})
    assert report["status"]=="HOLD" and "HOME_LEGACY_PRIMARY_HOLD" in report["holds"] and "TRANSLATION_SCOPE_UNREVIEWED_HOLD" in report["holds"]
    # Stage-aware geometry oracle: expected state has nonzero visible controls; never lower 44.
    good={"w":100,"h":44,"left":0,"right":100,"visible":True}
    assert rect_ok(good,320)
    for patch in ({"h":43.999},{"w":0},{"visible":False},{"right":322},{"left":-3}):
        assert not rect_ok({**good,**patch},320)
    # A stage with missing controls fails count (not vacuous every()).
    by=globals()["js"]
    try:
        globals()["js"]=lambda *args:{"client":320,"groups":[{"selector":"#required","items":[]}]}
        QA_GEOMETRY.clear();QA_GEOMETRY_FAILURES.clear()
        control_report("synthetic",("#required",),(1,))
        assert QA_GEOMETRY_FAILURES==["synthetic:#required"]
    finally:
        globals()["js"]=by
        QA_GEOMETRY.clear();QA_GEOMETRY_FAILURES.clear()
    # Exact UI order/identity and native geometry fixtures, no actual browser.
    assert compare_view([{"book":"zh","lang":"zh-Hant"},{"book":"de","lang":"de"},{"book":"en","lang":"en"},{"book":"ko","lang":"ko"}],IDS)
    assert not compare_view([{"book":"zh","lang":"zh-Hant"},{"book":"en","lang":"en"},{"book":"de","lang":"de"},{"book":"ko","lang":"ko"}],IDS)
    assert not compare_view([{"book":"zh","lang":"zh-Hant"},{"book":"de","lang":"en"},{"book":"en","lang":"de"},{"book":"ko","lang":"ko"}],IDS)
    e=expected_empty(IDS,{"recovery-zh":"absent","elb1905":"empty","recovery-en":"absent","recovery-ko":"absent"})
    assert e[1]=={"book":"de","lang":"de","flag":"empty"}
    wrong_empty=expected_empty(IDS,{"recovery-zh":"absent","elb1905":"absent","recovery-en":"empty","recovery-ko":"absent"})
    assert e!=wrong_empty
    def geometry_fixture(width,layout,height=1075):
        return ({"cssLayoutViewport":{"clientWidth":layout,"clientHeight":900},"cssVisualViewport":{"clientWidth":layout,"clientHeight":900,"scale":1,"zoom":1,"offsetX":0,"offsetY":0},"cssContentSize":{"width":layout,"height":height}},
                {"innerWidth":width,"innerHeight":900,"rootClientWidth":layout,"rootClientHeight":900,"rootScrollWidth":layout,"rootScrollHeight":height,"overflowY":"visible","scrollbarWidth":"auto","devicePixelRatio":1})
    m,n=geometry_fixture(1363,1348)
    assert viewport_evidence(1363,900,(1363,900),m,n)["measuredGutterCSS"]==15
    assert viewport_evidence(1363,900,(1363,900),m,n)["pass"]
    assert not viewport_evidence(1363,900,(1363,900),m,None)["pass"]
    assert not viewport_evidence(1363,900,(1362,900),m,n)["pass"]
    assert not viewport_evidence(1363,900,(1363,900),m,{**n,"rootScrollHeight":900})["pass"]
    assert not viewport_evidence(1363,900,(1363,900),m,{**n,"rootScrollWidth":1349})["pass"]
    assert not viewport_evidence(1363,900,(1363,900),m,{**n,"rootClientWidth":1347})["pass"]
    assert not viewport_evidence(1363,900,(1363,900),m,{**n,"scrollbarWidth":"none"})["pass"]
    m2,n2=geometry_fixture(390,390)
    assert viewport_evidence(390,900,(390,900),m2,n2)["pass"]
    scaled={**m,"cssVisualViewport":{**m["cssVisualViewport"],"scale":1.1}}
    assert not viewport_evidence(1363,900,(1363,900),scaled,n)["pass"]
    # R1.2.1: adversarial native and CDP geometry. Each impossible or missing
    # measurement must return HOLD rather than accidentally satisfy comparisons.
    def bad(mm=m,nn=n,ss=(1363,900)):
        assert not viewport_evidence(1363,900,ss,mm,nn)["pass"]
    def change(mm,key,**fields):
        return {**mm,key:{**mm[key],**fields}}
    too_tall=change(change(m,"cssLayoutViewport",clientHeight=910),"cssVisualViewport",clientHeight=910)
    bad(too_tall,{**n,"rootClientHeight":910}) # original independently found failure
    bad(nn={**n,"rootScrollWidth":-1}) # original independently found failure
    bad(nn={**n,"rootScrollWidth":1347})
    bad(nn={**n,"rootScrollHeight":899})
    bad(nn={**n,"rootClientWidth":1364})
    bad(nn={**n,"rootClientWidth":float("inf")})
    bad(nn={**n,"rootScrollHeight":float("nan")})
    bad(nn={**n,"rootClientHeight":True})
    bad(nn={**n,"rootClientHeight":899.5})
    bad(change(m,"cssContentSize",height=0))
    bad(change(m,"cssContentSize",height=1076))
    bad(change(m,"cssContentSize",width=0))
    bad(change(m,"cssContentSize",width=float("nan")))
    bad(change(m,"cssVisualViewport",zoom=True))
    bad(change(m,"cssVisualViewport",offsetX=float("inf")))
    bad(change(m,"cssLayoutViewport",clientWidth="1348"))
    bad({**m,"cssContentSize":None})
    bad(ss=(1363.0,900))
    bad(ss=(True,900))
    short=change(change(m,"cssLayoutViewport",clientHeight=899),"cssVisualViewport",clientHeight=899)
    bad(short,{**n,"rootClientHeight":899}) # no horizontal gutter evidence
    no_gutter,nn=geometry_fixture(390,390,900)
    assert viewport_evidence(390,900,(390,900),no_gutter,nn)["pass"]
    # Real preflight call graph using only in-memory fixtures. Old and new CSS
    # differ at the same geometry controls implicated in the recorded race.
    # No browser, HTTP or filesystem publication.
    from unittest.mock import patch as fixture_patch
    stale_css=b"#book{min-height:36px}"
    ready_css=b"#book{min-height:44px}"
    def pin(name,b):return {"path":name,"bytes":len(b),"sha256":digest(b)}
    live_files={"index.html":home,"reader/index.html":b"<p>Reader</p>",
                "reader/inline-translation-gen1.js":a,
                **{"reader/"+k:b"<p>Original</p>" for k in EXPECTED_ORIGINAL}}
    manifest_rows=[pin(k.removeprefix("reader/"),b) for k,b in live_files.items() if k.startswith("reader/")]
    manifest_rows += [{"path":k,"sha256":v} for k,v in CORPUS_PINS.items()]
    css_pin=pin("studio-layout.css",ready_css)
    def preflight_case(rows,css_replies):
        calls=[]
        data={"files":rows,"scope":'four-language-reading-search-anonymous-local-genesis-1-2-1020-source-word-trial-studio-layout'}
        def local_read(path):
            if path.name=="manifest.json":return json.dumps(data).encode()
            if path.name=="index.html":return home
            raise AssertionError("Unexpected local fixture read")
        replies=iter(css_replies)
        def fetch(path,limit):
            calls.append(path)
            if path=="reader/studio-layout.css":
                value=next(replies)
                if isinstance(value,Exception):raise value
                return value
            return live_files[path]
        original_pinned=pinned_bytes
        with fixture_patch.object(Path,"read_bytes",local_read), fixture_patch("time.sleep",lambda _:None), \
             fixture_patch.dict(globals(),{"pinned_bytes":lambda p,n,h:original_pinned(p,n,h,fetch)}):
            try:return postdeploy_preflight(),calls,None
            except (RuntimeError,HTTPError) as e:return None,calls,e
    rows=manifest_rows+[css_pin]
    result,calls,error=preflight_case(rows,[stale_css]*3)
    assert result is None and isinstance(error,RuntimeError) and str(error)=="STALE_DEPLOYMENT: reader/studio-layout.css"
    assert calls==["reader/studio-layout.css"]*3 # no browser or other live reads after stale CSS
    result,calls,error=preflight_case(rows,[stale_css,ready_css])
    assert error is None and result["geometryCSSPin"]=={"path":"reader/studio-layout.css","bytes":len(ready_css),"sha256":digest(ready_css),"verified":True} and result["liveFilePinsVerified"]==7 and calls.count("reader/studio-layout.css")==2
    result,calls,error=preflight_case(rows,[ready_css])
    assert error is None and result["liveFilePinsVerified"]==7 and len(calls)==7
    result,calls,error=preflight_case(manifest_rows,[])
    assert result is None and "manifest pin missing" in str(error) and calls==[]
    result,calls,error=preflight_case(manifest_rows+[{**css_pin,"bytes":True}],[])
    assert result is None and "manifest pin missing" in str(error) and calls==[]
    result,calls,error=preflight_case(manifest_rows+[{**css_pin,"sha256":"x"*64}],[])
    assert result is None and "manifest pin missing" in str(error) and calls==[]
    result,calls,error=preflight_case(rows,[HTTPError(SITE+"reader/studio-layout.css",403,"denied",{},None)])
    assert result is None and isinstance(error,HTTPError) and error.code==403 and calls==["reader/studio-layout.css"]
    print(json.dumps({"selfTest":"PASS","actualBrowser":False,"network":False,"cases":59,"R11Cases":15,"newIdentityViewportCases":15,"R121BoundaryCases":21,"R13CSSRaceCases":8}))

if "--self-test" in sys.argv:
    # The author fixture below is isolated, uses no HTTP or browser.
    run_self_test()
    raise SystemExit(0)

try:
    postdeploy=postdeploy_preflight()
except Exception as e:
    # Never print raw remote response/body; the failure category is enough.
    print(json.dumps({"stage":"postdeploy","status":"FAIL","reason":str(e) if isinstance(e,RuntimeError) else type(e).__name__},ensure_ascii=False),flush=True)
    raise SystemExit(1)
print(json.dumps({"stage":"postdeploy",**postdeploy},ensure_ascii=False),flush=True)

driver=shutil.which("chromedriver")
if not driver and os.environ.get("CHROMEWEBDRIVER"):
    driver=str(Path(os.environ["CHROMEWEBDRIVER"])/"chromedriver")
require(driver and Path(driver).is_file(), "Installed ChromeDriver not found")
dp=free_port()
BASE=f"http://127.0.0.1:{dp}"
proc=subprocess.Popen([driver,f"--port={dp}","--allowed-ips=127.0.0.1"],
                      stdout=subprocess.DEVNULL,stderr=subprocess.DEVNULL)
SESSION=None
results=[]
try:
    wait(ready,"ChromeDriver ready",15)
    for on in (True,False):
        for width in WIDTHS:
            QA_GEOMETRY.clear()
            QA_GEOMETRY_FAILURES.clear()
            try:
                SESSION=new_session(on)
                row=online_width(width) if on else offline_width(width)
            except Exception as e:
                row={"width":width,"JS":"on" if on else "off","status":"FAIL",
                     "reason":str(e) if isinstance(e,RuntimeError) else type(e).__name__}
            finally:
                if SESSION:
                    try:cmd("DELETE","")
                    except Exception:pass
                    SESSION=None
            row["geometry"]=list(QA_GEOMETRY)
            row["geometryFailures"]=list(QA_GEOMETRY_FAILURES)
            results.append(row)
            print(json.dumps(row,ensure_ascii=False),flush=True)
finally:
    proc.terminate()
    try:proc.wait(timeout=5)
    except subprocess.TimeoutExpired:proc.kill()
print(json.dumps({"requested":6,"passed":sum(x["status"]=="PASS" for x in results),
                  "scope":URL,"actualBrowser":True},ensure_ascii=False))
require(len(results)==6 and all(x["status"]=="PASS" for x in results),"one or more QA cells failed")

require(postdeploy["status"]=="PASS","Post-deployment scope or known HOLD remains; see metadata report")
