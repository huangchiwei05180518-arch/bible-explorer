// Authorized isolated public-branch synthetic QA only. Node stdlib + installed Chrome; no dependency downloads, no loopback port, no deployment.
import assert from 'node:assert/strict';
import fs from 'node:fs';
import path from 'node:path';
import crypto from 'node:crypto';
import os from 'node:os';
import {spawn} from 'node:child_process';
const root=path.resolve(process.argv[2]||'.'),base=path.join(root,'qa-reader-m13');
const sha=b=>crypto.createHash('sha256').update(b).digest('hex');
const manifest=JSON.parse(fs.readFileSync(path.join(root,'qa-manifest.json')));
assert.equal(manifest.scope,'QA synthetic only, not formal candidate');
const allowed=new Map(manifest.files.map(r=>{const b=fs.readFileSync(path.join(base,r.path));assert.equal(sha(b),r.sha256);assert.equal(b.length,r.bytes);return[r.path,b]}));assert.equal(allowed.size,12);
const ORIGIN='https://reader.test',PREFIX='/qa-reader-m13/',URL=ORIGIN+PREFIX+'index.html',KEY='bible-explorer.reader.qa.synthetic.m13.v1',LEGACY='fixture.legacy-reader-key';
const MIME=n=>n.endsWith('.html')?'text/html; charset=utf-8':n.endsWith('.css')?'text/css':n.endsWith('.js')?'text/javascript':n.endsWith('.gz')?'application/gzip':'application/octet-stream';
const chrome=process.env.CHROME_BIN;assert.ok(chrome&&fs.statSync(chrome).isFile(),'installed Chrome required; do not download');
assert.ok(process.env.GITHUB_ACTIONS==='true'&&process.env.GITHUB_REF==='refs/heads/qa/m13-synthetic-browser','only approved isolated CI branch');
const profile=fs.mkdtempSync(path.join(os.tmpdir(),'synthetic-reader-ci-'));
const child=spawn(chrome,['--headless=new','--remote-debugging-pipe','--no-first-run','--no-default-browser-check','--disable-background-networking','--disable-component-update','--disable-sync','--disable-dev-shm-usage','--disable-default-apps','--disable-extensions','--host-resolver-rules=MAP * ~NOTFOUND','--no-proxy-server','--metrics-recording-only','--no-service-autorun','--user-data-dir='+profile,'about:blank'],{stdio:['ignore','ignore','ignore','pipe','pipe']});
let id=0,buf=Buffer.alloc(0),pending=new Map(),faults=[],unexpected=[],errors=[],closed=false;const results=[];
function send(method,params={},sessionId){return new Promise((resolve,reject)=>{if(closed)return reject(Error('Chrome pipe closed'));const i=++id;const timer=setTimeout(()=>{pending.delete(i);reject(Error('CDP timeout '+method))},15000);pending.set(i,{resolve,reject,timer});child.stdio[3].write(JSON.stringify({id:i,method,params,...(sessionId?{sessionId}:{})})+'\0');});}
child.on('exit',()=>{closed=true;for(const x of pending.values()){clearTimeout(x.timer);x.reject(Error('Chrome exited'));}pending.clear();});
child.on('error',()=>{closed=true;});
function event(m){const s=m.sessionId,p=m.params||{};
 if(m.method==='Fetch.requestPaused'){
  let u;try{u=new globalThis.URL(p.request.url)}catch{}
  const rel=u?.origin===ORIGIN&&u.pathname.startsWith(PREFIX)?u.pathname.slice(PREFIX.length):null;
  if(p.request.method==='GET'&&u?.origin===ORIGIN&&u.pathname==='/favicon.ico'){void send('Fetch.fulfillRequest',{requestId:p.requestId,responseCode:204},s).catch(e=>faults.push(e.message));return;}
  if(p.request.method!=='GET'||!allowed.has(rel)){unexpected.push({method:p.request.method,origin:u?.origin||'invalid',path:u?.pathname||'invalid'});void send('Fetch.failRequest',{requestId:p.requestId,errorReason:'BlockedByClient'},s).catch(e=>faults.push(e.message));return;}
  void send('Fetch.fulfillRequest',{requestId:p.requestId,responseCode:200,responseHeaders:[{name:'Content-Type',value:MIME(rel)},{name:'Cache-Control',value:'no-store'}],body:allowed.get(rel).toString('base64')},s).catch(e=>faults.push(e.message));
 }
 if(m.method==='Runtime.exceptionThrown')errors.push(p.exceptionDetails?.text||'uncaught exception');
 if(m.method==='Target.attachedToTarget'&&m.sessionId)void (async()=>{const w=p.sessionId;await send('Fetch.enable',{patterns:[{urlPattern:'*'}]},w);await send('Runtime.enable',{},w);await send('Runtime.runIfWaitingForDebugger',{},w);})().catch(e=>faults.push('worker setup '+e.message));
}
child.stdio[4].on('data',chunk=>{buf=Buffer.concat([buf,chunk]);let i;while((i=buf.indexOf(0))>=0){const raw=buf.subarray(0,i).toString();buf=buf.subarray(i+1);if(!raw)continue;const m=JSON.parse(raw);if(m.id){const p=pending.get(m.id);if(!p)continue;pending.delete(m.id);clearTimeout(p.timer);m.error?p.reject(Error(m.error.message)):p.resolve(m.result);}else event(m);}});
const sleep=ms=>new Promise(r=>setTimeout(r,ms));
async function evalp(s,expr){const r=await send('Runtime.evaluate',{expression:expr,returnByValue:true,awaitPromise:true},s);if(r.exceptionDetails)throw Error(r.exceptionDetails.text);return r.result.value;}
async function wait(s,expr,label){for(let i=0;i<160;i++){if(await evalp(s,expr))return;await sleep(100);}throw Error('Timeout '+label);}
const E=q=>'document.querySelector('+JSON.stringify(q)+')';
async function focus(s,q){assert.equal(await evalp(s,E(q)+'.focus();document.activeElement==='+E(q)),true);}
async function key(s,key,code,vk){await send('Input.dispatchKeyEvent',{type:'rawKeyDown',key,code,windowsVirtualKeyCode:vk},s);await send('Input.dispatchKeyEvent',{type:'keyUp',key,code,windowsVirtualKeyCode:vk},s);}
const enter=s=>key(s,'Enter','Enter',13),tab=s=>key(s,'Tab','Tab',9);
async function tabEnter(s,q){await focus(s,'#local-panel-summary');for(let i=0;i<60;i++){if(await evalp(s,'document.activeElement==='+E(q))){await enter(s);return;}await tab(s);}throw Error('Keyboard target unavailable');}
async function click(s,q){assert.equal(await evalp(s,'(()=>{const e='+E(q)+';if(!e||e.disabled||e.hidden)return false;e.click();return true})()'),true);}
async function value(s,q,v){await evalp(s,'(()=>{const e='+E(q)+';e.value='+JSON.stringify(v)+';e.dispatchEvent(new Event("change",{bubbles:true}))})()');}
async function page(ctx,width,js){const {targetId}=await send('Target.createTarget',{url:'about:blank',browserContextId:ctx});const {sessionId:s}=await send('Target.attachToTarget',{targetId,flatten:true});await send('Page.enable',{},s);await send('Runtime.enable',{},s);await send('Fetch.enable',{patterns:[{urlPattern:'*'}]},s);await send('Network.enable',{},s);await send('Network.setBypassServiceWorker',{bypass:true},s);await send('Target.setAutoAttach',{autoAttach:true,waitForDebuggerOnStart:true,flatten:true},s);await send('Emulation.setDeviceMetricsOverride',{width,height:900,deviceScaleFactor:1,mobile:false},s);if(!js)await send('Emulation.setScriptExecutionDisabled',{value:true},s);return s;}
async function go(s,hash){await send('Page.navigate',{url:URL+hash},s);}
async function ready(s,hash=null){const target=hash?hash.slice(1).split('.').slice(0,2).join('.')+'.':null;await wait(s,'document.querySelector("#chapters article")&&document.querySelector("#status").textContent!=="載入經文…"'+(target?'&&document.querySelector("[data-local-bookmark]")?.dataset.localBookmark.startsWith('+JSON.stringify(target)+')':''),'reader ready');}
async function panel(s){if(!await evalp(s,E('#local-panel')+'.open'))await click(s,'#local-panel-summary');}
async function only(s,ids){await evalp(s,'(()=>{const keep='+JSON.stringify(ids)+';const all=[...document.querySelectorAll("#editions input")];for(const c of all.filter(x=>keep.includes(x.value)))if(!c.checked)c.click();for(const c of all.filter(x=>!keep.includes(x.value)))if(c.checked)c.click()})()');await ready(s);}
const snapshot=s=>evalp(s,'JSON.parse(localStorage.getItem('+JSON.stringify(KEY)+'))');
const allIDs=['recovery-zh','recovery-en','elb1905','recovery-ko'];
try{
 await send('Browser.getVersion');
 for(const width of [1363,390,320])for(const js of [true,false]){
  const {browserContextId:ctx}=await send('Target.createBrowserContext'); const s=await page(ctx,width,js);const cells=[];const faultStart=faults.length,errorStart=errors.length,unStart=unexpected.length;
  try{
   await go(s,'#Matt.1');await wait(s,'document.readyState==="complete"&&location.origin==='+JSON.stringify(ORIGIN)+'&&location.pathname==='+JSON.stringify(PREFIX+'index.html'),'document ready');
   assert.equal(await evalp(s,'document.querySelectorAll("audio,video,iframe,#source-panel").length'),0);
   if(!js){assert.equal(await evalp(s,'document.querySelector("#chapters article")===null&&document.querySelector("#mark-chapter").disabled&&document.querySelector("noscript .notice")?.getClientRects().length>0'),true);cells.push('JS-off fallback only');}
   else{
    await ready(s);assert.equal(await evalp(s,'document.querySelectorAll("#chapters article").length'),25);assert.equal(await evalp(s,'document.querySelectorAll("#book option").length'),66);
    assert.equal(await evalp(s,'typeof navigator.locks?.request==="function"'),true);
    assert.equal(await evalp(s,'localStorage.getItem('+JSON.stringify(KEY)+')'),null);
    await evalp(s,'localStorage.setItem('+JSON.stringify(LEGACY)+',"SYNTHETIC_KEEP")');
    await panel(s);await value(s,'#progress-edition','recovery-zh');await tabEnter(s,'#mark-chapter');
    await wait(s,'document.activeElement?.id==="mark-chapter"&&!document.activeElement.disabled&&document.querySelector("#progress-count").textContent.includes("1／1189")','mark focus');
    const a=await snapshot(s);assert.deepEqual(allIDs.map(x=>a.read[x].length),[1,0,0,0]);
    await send('Page.reload',{},s);await ready(s);await panel(s);await value(s,'#progress-edition','recovery-zh');
    assert.equal(await evalp(s,E('#progress-count')+'.textContent.includes("1／1189")'),true);
    await tabEnter(s,'#mark-chapter');await wait(s,'document.activeElement?.id==="mark-chapter"&&!document.activeElement.disabled&&document.querySelector("#progress-count").textContent.includes("0／1189")','cancel focus');cells.push('manual mark/cancel, four-language separation, refresh, focus');
    await go(s,'#Rev.12');await ready(s,'#Rev.12');await only(s,['recovery-en']);await panel(s);await focus(s,'[data-local-bookmark="Rev.12.18"]');await enter(s);
    await wait(s,'document.activeElement?.dataset.localBookmark==="Rev.12.18"&&!document.activeElement.disabled','star focus');assert.deepEqual((await snapshot(s)).bookmarks,['Rev.12.18']);
    await go(s,'#Gen.1');await ready(s,'#Gen.1');await only(s,['elb1905']);await panel(s);await tabEnter(s,'#local-bookmarks li button');
    await wait(s,'document.querySelector("#local-status").textContent.includes("暫不開啟")','DE-only empty');assert.equal(await evalp(s,'document.activeElement==='+E('#local-bookmarks li button')),true);assert.equal(await evalp(s,'location.hash'),'#Gen.1');assert.deepEqual((await snapshot(s)).bookmarks,['Rev.12.18']);
    await only(s,['recovery-en']);await tabEnter(s,'#local-bookmarks li button');await wait(s,'document.activeElement?.id==="v-18"','EN open named verse');assert.equal(await evalp(s,E('#v-18')+'.classList.contains("highlight")&&'+E('#v-18')+'.getAttribute("aria-label").includes("12:18")'),true);
    cells.push('star keyboard focus, DE-only empty preserved, EN named highlighted verse');
    const s2=await page(ctx,width,true);await go(s2,'#Matt.1');await ready(s2,'#Matt.1');await panel(s2);await focus(s,'#query');await value(s2,'#progress-edition','recovery-en');await click(s2,'#mark-chapter');
    await wait(s,'document.querySelector("#local-status").textContent.includes("另一頁")','cross-page conflict');assert.equal(await evalp(s,'document.activeElement==='+E('#query')),true);assert.equal((await snapshot(s)).read['recovery-en'].length,1);
    await click(s,'#reload-local');await wait(s,'document.querySelector("#reload-local").hidden','reload');
    await tabEnter(s,'#local-bookmarks li button:last-child');await wait(s,'document.activeElement?.id==="local-panel-summary"','cancel fallback');assert.deepEqual((await snapshot(s)).bookmarks,[]);cells.push('second page conflict, external focus, reload/cancel fallback');
    await only(s,['recovery-zh']);await value(s,'#query','QA_SYNTHETIC_TOKEN');await click(s,'#search button[type=submit]');await wait(s,'document.querySelector("#hits button")!==null','worker search');await click(s,'#hits button');await wait(s,'document.querySelector(".verse.highlight")!==null','search jump');await click(s,'#clear-search');await only(s,allIDs);
    assert.equal(await evalp(s,'localStorage.getItem('+JSON.stringify(LEGACY)+')'),'SYNTHETIC_KEEP');cells.push('search and sentinel unchanged');
   }
   const layout=await evalp(s,'({client:document.documentElement.clientWidth,scroll:document.documentElement.scrollWidth})');assert.equal(layout.client,width);assert.ok(layout.scroll<=layout.client+1);
   assert.deepEqual(faults.slice(faultStart),[]);assert.deepEqual(unexpected.slice(unStart),[]);assert.deepEqual(errors.slice(errorStart),[]);
   results.push({width,js,result:'PASS',cells,layout});
  }catch(e){results.push({width,js,result:'FAIL',cells,error:String(e),unexpected:unexpected.slice(unStart),faults:faults.slice(faultStart),errors:errors.slice(errorStart)});}
  finally{await send('Target.disposeBrowserContext',{browserContextId:ctx});}
 }
}finally{try{await send('Browser.close')}catch{};child.kill();fs.rmSync(profile,{recursive:true,force:true});}
const report={scope:'real browser, synthetic fixture, not formal origin or corpus',total:6,passed:results.filter(x=>x.result==='PASS').length,results};
console.log(JSON.stringify(report,null,2));
if(process.env.GITHUB_STEP_SUMMARY)fs.appendFileSync(process.env.GITHUB_STEP_SUMMARY,'# Anonymous reader synthetic QA\n\n'+results.map(x=>'- '+x.width+'px JS '+(x.js?'on':'off')+': '+x.result).join('\n')+'\n\nNot formal reader, no deploy.\n');
if(results.length!==6||report.passed!==6)process.exitCode=1;
