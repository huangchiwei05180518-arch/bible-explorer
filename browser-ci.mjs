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
const enter=s=>key(s,'Enter','Enter',13);
const tab=s=>key(s,'Tab','Tab',9);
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

const snapshots=[];let stage='start',outcome='FAIL',error=null,ctx=null,s=null;
async function markSnapshot(label){
 const x=await evalp(s,`(()=>{const m=document.querySelector('#mark-chapter'),raw=localStorage.getItem(${JSON.stringify(KEY)}),state=raw===null?null:JSON.parse(raw);return {active:document.activeElement?.id||document.activeElement?.tagName,disabled:m.disabled,count:document.querySelector('#progress-count').textContent,status:document.querySelector('#local-status').textContent,zhRead:state?.read?.['recovery-zh']?.length??0,hasSyntheticKey:raw!==null,trace:(window.__qaMarkTrace||[]).slice(-24)}})()`);
 snapshots.push({label,...x});
}
try{
 await send('Browser.getVersion');
 ({browserContextId:ctx}=await send('Target.createBrowserContext'));
 s=await page(ctx,1363,true);
 await go(s,'#Matt.1');await wait(s,'document.readyState==="complete"&&location.origin==='+JSON.stringify(ORIGIN)+'&&location.pathname==='+JSON.stringify(PREFIX+'index.html'),'document ready');await ready(s,'#Matt.1');
 assert.equal(await evalp(s,'document.querySelectorAll("#chapters article").length'),25);
 assert.equal(await evalp(s,'document.querySelectorAll("#book option").length'),66);
 assert.equal(await evalp(s,'typeof navigator.locks?.request==="function"'),true);
 assert.equal(await evalp(s,'localStorage.getItem('+JSON.stringify(KEY)+')'),null);
 await panel(s);await value(s,'#progress-edition','recovery-zh');
 // Passive instrumentation, bounded trace; no extra write to storage and no button activation except tested native key.
 await evalp(s,`(()=>{window.__qaMarkTrace=[];for(const type of ['keydown','keypress','keyup','click','focusin','focusout'])document.addEventListener(type,e=>{if(e.target?.id==='mark-chapter'||e.target?.id==='local-panel-summary'){const trace=window.__qaMarkTrace;if(trace.length>=24)trace.shift();trace.push({type,id:e.target.id,key:['Enter','Tab'].includes(e.key)?e.key:null,trusted:e.isTrusted,disabled:!!e.target.disabled});}},true);})()`);
 await markSnapshot('before keyboard');stage='trusted native activation';
 await tabEnter(s,'#mark-chapter');await markSnapshot('after native dispatch');
 await wait(s,'window.__qaMarkTrace.some(e=>e.type==="click"&&e.id==="mark-chapter"&&e.trusted)','trusted mark activation');await markSnapshot('trusted click observed');
 stage='persistent synthetic storage and display';
 await wait(s,`(()=>{const state=JSON.parse(localStorage.getItem(${JSON.stringify(KEY)})||'null');return state?.read?.['recovery-zh']?.length===1&&state.read['recovery-zh'][0]==='Matt.1'&&document.querySelector('#progress-count').textContent.includes('1／1189')})()`,'mark persistent key and count');await markSnapshot('persistent state and count');
 stage='focus restored';
 await wait(s,'document.activeElement?.id==="mark-chapter"&&!document.activeElement.disabled','mark focus restored');await markSnapshot('focus restored');
 stage='combined original gate';
 await wait(s,'document.activeElement?.id==="mark-chapter"&&!document.activeElement.disabled&&document.querySelector("#progress-count").textContent.includes("1／1189")','mark focus');
 await markSnapshot('combined gate');
 assert.deepEqual(unexpected,[]);assert.deepEqual(faults,[]);assert.deepEqual(errors,[]);
 outcome='PASS_SINGLE_DIAGNOSTIC_NOT_RELEASE';
}catch(e){error=String(e);if(s)try{await markSnapshot('failure at '+stage)}catch{}}
finally{if(ctx)try{await send('Target.disposeBrowserContext',{browserContextId:ctx})}catch{};try{await send('Browser.close')}catch{};child.kill();fs.rmSync(profile,{recursive:true,force:true});}
console.log(JSON.stringify({scope:'one 1363px JS-on synthetic context, mark only, not 6-grid acceptance',mode:'original rawKeyDown',outcome,stage,error,snapshots,unexpected,faults,errors,formalBrowser:0},null,2));
if(process.env.GITHUB_STEP_SUMMARY)fs.appendFileSync(process.env.GITHUB_STEP_SUMMARY,'# M1.3 single synthetic mark diagnostic\n\n1363px JS-on / original rawKeyDown / '+outcome+'\nStop stage: '+stage+'\n\nNot six-grid acceptance or release.\n');
if(outcome==='FAIL')process.exitCode=1;
