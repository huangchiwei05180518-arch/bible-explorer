"""Read-only official reader cold/warm actual-browser perf QA (not yet run).
For GitHub ubuntu-latest with preinstalled ChromeDriver. No credentials, no
external site, no upload, no verse text output. 3 pairs + one controlled failure.
"""
from pathlib import Path
from urllib.request import Request, urlopen
from urllib.error import HTTPError
import json, os, shutil, socket, statistics, subprocess, time
URL="https://huangchiwei05180518-arch.github.io/bible-explorer/reader/"
CORPUS_FILES=["data/recovery/search/recovery-zh.json.gz",
              "data/recovery/search/recovery-en.json.gz",
              "data/recovery/search/recovery-ko.json.gz",
              "data/open-editions/search/elb1905.json.gz"]
KNOWN_COMPRESSED_BYTES=5357028
def require(ok,label):
    if not ok:raise RuntimeError(label)
def free_port():
    with socket.socket() as s:
        s.bind(("127.0.0.1",0));return s.getsockname()[1]
def api(m,p,b=None):
    req=Request(BASE+p,data=None if b is None else json.dumps(b).encode(),
                headers={"Content-Type":"application/json"},method=m)
    try:
        with urlopen(req,timeout=45) as r:return json.load(r)["value"]
    except HTTPError as e:
        raise RuntimeError("WebDriver HTTP "+str(e.code)) from None
def cmd(m,p,b=None):return api(m,"/session/"+SESSION+p,b)
def js(s,*args):return cmd("POST","/execute/sync",{"script":s,"args":list(args)})
def cdp(c,**p):return cmd("POST","/goog/cdp/execute",{"cmd":c,"params":p})
def getel(s):
    return "/element/"+cmd("POST","/element",{"using":"css selector","value":s})["element-6066-11e4-a52e-4f735466cecf"]
def wait_ready():
    end=time.monotonic()+20
    while time.monotonic()<end:
        try:
            if api("GET","/status").get("ready"):return
        except Exception:pass
        time.sleep(.15)
    raise RuntimeError("ChromeDriver not ready")
def new_session():
    opt={"args":["--headless=new","--no-sandbox","--disable-dev-shm-usage",
                  "--disable-background-networking","--no-first-run","--window-size=1363,900"]}
    chrome=shutil.which("google-chrome") or shutil.which("google-chrome-stable") or shutil.which("chromium")
    if chrome:opt["binary"]=chrome
    caps=api("POST","/session",{"capabilities":{"alwaysMatch":{"browserName":"chrome",
                "pageLoadStrategy":"eager","goog:chromeOptions":opt}}})
    # Browser version/platform only; suppress paths, debug endpoints and IDs.
    return caps["sessionId"],{k:caps.get("capabilities",{}).get(k) for k in ("browserName","browserVersion","platformName")}
def setup():
    cdp("Emulation.setDeviceMetricsOverride",width=390,height=900,deviceScaleFactor=1,mobile=True)
    cdp("Network.enable")
    cdp("Network.setCacheDisabled",cacheDisabled=False)
    cdp("Network.clearBrowserCache")
def state():
    return js("""const s=document.querySelector('#status'),q=document.querySelector('#search-status');
      const visible=e=>!!e&&e.getClientRects().length>0&&getComputedStyle(e).visibility!=='hidden';
      return {now:performance.now(),width:innerWidth,client:document.documentElement.clientWidth,
        scroll:document.documentElement.scrollWidth,book:document.querySelector('#book')?.value,
        chapter:document.querySelector('#chapter')?.value,
        cards:document.querySelectorAll('#v-1 .translation').length,
        rows:document.querySelectorAll('#chapters article').length,
        loading:visible(s)&&s.textContent.includes('載入經文'),
        error:visible(s)&&(s.textContent.includes('讀取失敗')||s.classList.contains('error')),
        searchLoading:visible(q)&&q.textContent.includes('搜尋中'),
        searchError:!!q&&/搜尋失敗|搜尋無法載入|無法啟動搜尋/.test(q.textContent),
        hits:document.querySelectorAll('#hits li').length,
        chapterStatus:!!s&&s.textContent==='4 個譯本｜25 個經節號'};
    """)
def poll(predicate, timeout, label):
    started=time.monotonic()
    seen_loading=False
    while time.monotonic()-started<timeout:
        s=state()
        seen_loading|=s["loading"] or s["searchLoading"]
        if predicate(s):return s,seen_loading
        time.sleep(.05)
    raise RuntimeError("Timeout: "+label)
def timing():
    return js("""const n=performance.getEntriesByType('navigation')[0];const paths=arguments[0];
      const entries=performance.getEntriesByType('resource').filter(e=>paths.some(p=>e.name.endsWith('/reader/'+p)));
      return {navigation:n?{responseEnd:n.responseEnd,domContentLoaded:n.domContentLoadedEventEnd,loadEnd:n.loadEventEnd}:null,
          resources:entries.map(e=>({path:paths.find(p=>e.name.endsWith('/reader/'+p)),
             transfer:e.transferSize,encoded:e.encodedBodySize,decoded:e.decodedBodySize,durationMs:e.duration,
             responseEndMs:e.responseEnd,initiator:e.initiatorType}))};""",CORPUS_FILES)
def elapsed(start):return round((time.monotonic()-start)*1000,1)
def load_measure(round_no,kind):
    start=time.monotonic()
    cmd("POST","/url",{"url":URL})
    require(cmd("GET","/url")==URL,"Unexpected navigation")
    def usable(s):
        if s["error"]:raise RuntimeError("Default four-edition page error")
        return s["cards"]==4 and s["rows"]==25 and s["chapterStatus"]
    s,load_seen=poll(usable,45,"first usable chapter")
    chapter_wall=elapsed(start)
    require(s["width"]==390 and s["scroll"]<=s["client"]+1 and s["book"]=="Matt" and s["chapter"]=="1",
            "390 viewport/first chapter mismatch")
    t=timing()
    require(len(t["resources"])==4 and len({r["path"] for r in t["resources"]})==4,
            "four resource timing rows not available")
    cmd("POST",getel("#query")+"/value",{"text":"愛"})
    qstart=time.monotonic()
    cmd("POST",getel('#search button[type="submit"]')+"/click",{})
    def hits_ready(x):
        if x["searchError"]:raise RuntimeError("Search UI error")
        return x["hits"]==80
    h,qseen=poll(hits_ready,45,"search usable 80 rows")
    return {"round":round_no,"kind":kind,"width":s["width"],"client":s["client"],"scroll":s["scroll"],
           "firstChapterWallMs":chapter_wall,"firstChapterBrowserMs":round(s["now"],1),
           "searchWallMs":elapsed(qstart),"searchingVisibleObserved":qseen,"loadingVisibleObserved":load_seen,
           "searchHitsShown":80,"navigation":t["navigation"],"fourCorpora":t["resources"],
           "resourceTransferBytesSum":sum(r["transfer"] for r in t["resources"]),
           "resourceEncodedBytesSum":sum(r["encoded"] for r in t["resources"]),
           "status":"PASS"}
def run_error():
    setup()
    # Controlled browser-only failure, exact same-origin German payload. No remote mutation.
    cdp("Network.setCacheDisabled",cacheDisabled=True)
    cdp("Network.setBlockedURLs",urls=[URL+CORPUS_FILES[-1]])
    cmd("POST","/url",{"url":URL})
    s,loading=poll(lambda s:s["error"] and s["rows"]==25,30,"controlled DE failure visible")
    flags=js("""return [...document.querySelectorAll('#v-1 .translation')].map(e=>{
      const q=e.querySelector('.empty');return {lang:e.lang,missing:q?.textContent==='此譯本未能載入'}
    })""")
    require(s["width"]==390 and s["scroll"]<=s["client"]+1 and flags==[
        {"lang":"zh-Hant","missing":False},{"lang":"en","missing":False},
        {"lang":"de","missing":True},{"lang":"ko","missing":False}],
        "controlled error did not preserve remaining three languages")
    require(js("return document.querySelector('#status').textContent.includes('讀取失敗：Deutsch')&&document.querySelector('#status').textContent.includes('未用其他譯本補上')"),
            "explicit no-fallback warning absent")
    return {"controlledDEBlocked":True,"width":390,"failureVisible":True,"remainingThreeVisible":True,
            "DEMissingNotFilled":True,"loadingVisibleObserved":loading,"status":"PASS"}
def cleanup():
    if SESSION:
        try:cmd("DELETE","")
        except Exception:pass
driver=shutil.which("chromedriver")
if not driver and os.environ.get("CHROMEWEBDRIVER"):
    driver=str(Path(os.environ["CHROMEWEBDRIVER"])/"chromedriver")
require(driver and Path(driver).is_file(),"Installed ChromeDriver not found")
dp=free_port();BASE=f"http://127.0.0.1:{dp}"
proc=subprocess.Popen([driver,f"--port={dp}","--allowed-ips=127.0.0.1"],
                      stdout=subprocess.DEVNULL,stderr=subprocess.DEVNULL)
SESSION=None;results=[];error=None;environment=None
try:
    wait_ready()
    for i in range(1,4):
        try:
            SESSION,environment=new_session();setup()
            cold=load_measure(i,"cold-fresh-session-cleared-cache");results.append(cold);print(json.dumps(cold),flush=True)
            # Real navigation away to a browser-internal blank document, then re-enter same official URL.
            # No extra website; retain HTTP cache in the same profile.
            cmd("POST","/url",{"url":"about:blank"})
            warm=load_measure(i,"warm-reentry-same-session");results.append(warm);print(json.dumps(warm),flush=True)
        except Exception as e:
            row={"round":i,"status":"FAIL","reason":str(e) if isinstance(e,RuntimeError) else type(e).__name__}
            results.append(row);print(json.dumps(row),flush=True)
        finally:
            cleanup();SESSION=None
    try:
        SESSION,_=new_session();error=run_error()
    except Exception as e:
        error={"status":"FAIL","controlledDEBlocked":True,"reason":str(e) if isinstance(e,RuntimeError) else type(e).__name__}
    finally:
        cleanup();SESSION=None
    print(json.dumps(error),flush=True)
finally:
    proc.terminate()
    try:proc.wait(timeout=5)
    except subprocess.TimeoutExpired:proc.kill()
good=[r for r in results if r["status"]=="PASS"]
summary={}
for mode in ("cold","warm"):
    rows=[x for x in good if x["kind"].startswith(mode)]
    if rows:
        summary[mode]={k:{"median":statistics.median(x[k] for x in rows),"min":min(x[k] for x in rows),
                           "max":max(x[k] for x in rows)} for k in
                       ("firstChapterWallMs","firstChapterBrowserMs","searchWallMs","resourceTransferBytesSum")}
print(json.dumps({"officialURL":URL,"runnerEnvironment":environment,"width":390,"JS":"on",
                  "expectedCompressedCorpusBytes":KNOWN_COMPRESSED_BYTES,"timingSummary":summary,
                  "successfulMeasurements":len(good),"controlledError":error,
                  "limitations":"headless GH runner network, not handset; poll may miss brief loading; resource timing transferSize includes protocol/cache effects; worker fetch timing not measured separately"},ensure_ascii=False))
require(len(good)==6 and error and error["status"]=="PASS","performance/error QA incomplete")
