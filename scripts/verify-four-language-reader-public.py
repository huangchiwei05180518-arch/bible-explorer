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
