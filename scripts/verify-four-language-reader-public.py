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
IDS = ("recovery-zh", "recovery-en", "elb1905", "recovery-ko")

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

def read_state():
    return js("""return {width:innerWidth,client:document.documentElement.clientWidth,
      scroll:document.documentElement.scrollWidth,book:document.querySelector('#book').value,
      chapter:document.querySelector('#chapter').value,
      rows:document.querySelectorAll('#chapters article').length,
      bookCount:document.querySelectorAll('#book option').length,
      langs:[...document.querySelectorAll('#editions input:checked')].map(e=>e.value),
      first:document.querySelectorAll('#v-1 .translation').length,
      failed:document.querySelector('#status').classList.contains('error')||
         document.querySelector('#status').textContent.includes('讀取失敗'),
      hash:location.hash,highlight:document.querySelector('.verse.highlight')?.id||null,
      bounds:[...document.querySelectorAll('#v-1 .translation')].every(e=>{
         const r=e.getBoundingClientRect();return r.width>0&&r.height>0&&r.left>=-1&&
         r.right<=document.documentElement.clientWidth+1}),
      controls:[...document.querySelectorAll('#editions label,.nav button,.nav select,.search-row input,.search-row button:not([hidden])')].every(e=>{
         const r=e.getBoundingClientRect();return r.width>0&&r.height>=44&&r.left>=-1&&r.right<=document.documentElement.clientWidth+1})
    }""")

def expect_read(width, book, chapter, rows, editions):
    want = [e for e in IDS if e in editions]
    wait(lambda: js("""return document.querySelector('#book').value===arguments[0] &&
        document.querySelector('#chapter').value===arguments[1] &&
        document.querySelectorAll('#chapters article').length===arguments[2] &&
        document.querySelectorAll('#v-1 .translation').length===arguments[3]""",
        book, str(chapter), rows, len(want)), "reading " + book + "." + str(chapter))
    s = read_state()
    require(s["width"] == width and s["scroll"] <= s["client"]+1 and s["bounds"] and s["controls"], "viewport, clipped controls/cards, or horizontal overflow")
    require(s["bookCount"]==66 and s["langs"]==want and s["first"]==len(want) and not s["failed"], "language/state count or failed read")
    return s

def check_empty(selector, expect):
    flags = js("""return [...document.querySelectorAll(arguments[0]+' .translation')].map(e=>{
       const t=e.querySelector('.empty')?.textContent;return t==='此譯本無此節號'?'absent':
         t==='此譯本原始資料為空節'?'empty':t?'other':'text'
    })""", selector)
    require(flags == expect, "empty/missing verse marker mismatch")

def online_width(width):
    set_width(width)
    goto()
    initial = expect_read(width, "Matt", 1, 25, IDS)
    click('#book option[value="3John"]')
    expect_read(width, "3John", 1, 15, IDS)
    check_empty("#v-15", ["absent","absent","empty","absent"])
    click('#book option[value="Rev"]')
    wait(lambda: js("return document.querySelector('#book').value==='Rev'&&document.querySelectorAll('#chapter option').length===22"), "Rev chapter options")
    click('#chapter option[value="12"]')
    expect_read(width, "Rev", 12, 18, IDS)
    check_empty("#v-18", ["text","text","empty","text"])
    for i in IDS[1:]:
        click('#editions input[value="'+i+'"]')
    expect_read(width, "Rev", 12, 18, [IDS[0]])
    keys("#query", "愛")
    click('#search button[type="submit"]')
    wait(lambda: js("return document.querySelectorAll('#hits li').length===80"), "Chinese search 80 rows")
    search_count = js("return document.querySelector('#search-status').textContent==='共 799 筆，顯示前 80 筆'")
    require(search_count, "search total")
    click("#hits button")
    jumped = expect_read(width, "Gen", 3, 24, [IDS[0]])
    require(jumped["hash"]=="#Gen.3.6" and jumped["highlight"]=="v-6", "search hit navigation/highlight")
    for i in IDS[1:]:
        click('#editions input[value="'+i+'"]')
    restored=expect_read(width, "Gen",3,24,IDS)
    require(restored["highlight"]=="v-6" and js("return document.querySelectorAll('#hits li').length") == 0,
            "restored four languages and search cleared")
    return {"width":width,"client":initial["client"],"scroll":initial["scroll"],
            "afterClient":restored["client"],"afterScroll":restored["scroll"],
            "bookCount":66,"initialRows":25,"3JohnRows":15,"RevRows":18,
            "DEempty":2,"searchTotal":799,"searchShown":80,"targetHash":"#Gen.3.6",
            "restored4":True,"JS":"on","status":"PASS"}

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
    require(actual == width, "JS-off effective viewport not matched")
    # A blocked script leaves zero book options; verify using native WebDriver element list.
    options=cmd("POST","/elements",{"using":"css selector","value":"#book option"})
    require(len(options)==0, "JS-off script appears executed")
    return {"width":width,"effectiveWidth":actual,"JS":"off","status":"PASS",
            "fallbackVisible":True,"fallbackHrefExact":True,"scriptNotExecuted":True,
            "horizontalOverflow":"NOT_RUN (no script measurement in JS-off); fallback target not opened"}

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

def postdeploy_preflight():
    manifest=json.loads((ROOT/"reader-release/manifest.json").read_bytes())
    files={r["path"]:r for r in manifest["files"]}
    require(len(files)==len(manifest["files"]),"Duplicate Reader manifest paths")
    require(all(files.get(k,{}).get("sha256")==v for k,v in CORPUS_PINS.items()),"Corpus manifest scope differs")
    home=(ROOT/"pages-overlay/index.html").read_bytes()
    live=pinned_bytes("index.html",len(home),digest(home))
    paths=["index.html","inline-translation-gen1.js",*EXPECTED_ORIGINAL]
    values={}
    for name in paths:
        r=files[name];values[name]=pinned_bytes("reader/"+name,r["bytes"],r["sha256"])
    result=check_reports(live,values.pop("index.html"),values.pop("inline-translation-gen1.js"),values)
    result.update({"expectedGitSHA":os.environ.get("QA_EXPECTED_SHA","unspecified"),
                   "sourceManifestSHA256":digest((ROOT/"reader-release/manifest.json").read_bytes()),
                   "liveFilePinsVerified":6,"corpusManifestPinsVerified":4,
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
    print(json.dumps({"selfTest":"PASS","actualBrowser":False,"network":False,"cases":8}))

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
