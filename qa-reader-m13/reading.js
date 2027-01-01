import {BOOKS} from './books.js';
import {EDITIONS,readCorpusJSON,validateCorpus,chapterVerses,parseReference} from './reading-core.js';
import {createLocalStore,TOTAL} from './local-state.js';
import {hasCoordinate,hasReadableCoordinate} from './local-coordinate.js';
const ids=Object.keys(EDITIONS),selected=new Set(ids),cache=new Map();
const el=id=>document.getElementById(id),make=(tag,text)=>{const n=document.createElement(tag);if(text!==undefined)n.textContent=text;return n;};
const book=el('book'),chapter=el('chapter'),area=el('chapters'),status=el('status'),hits=el('hits'),searchStatus=el('search-status');
let renderToken=0,searchId=0,worker=null,localLoaded=new Set(),localChapter='',ref=parseReference(location.hash,BOOKS)||{book:'Matt',ch:1,v:null};
// Access only this edition's new key. No legacy access/import and no automatic writes.
let storage,locks;try{storage=window.localStorage;locks=navigator.locks;}catch{}
const local=createLocalStore({storage,locks}), progressEdition=el('progress-edition'),mark=el('mark-chapter'),resume=el('resume-local'),reload=el('reload-local'),localStatus=el('local-status');
let localMessage='',bookmarkOpenToken=0;
// Stable bookmark controls preserve keyboard focus during unrelated refreshes.
let bookmarkRows=[];
for(const id of ids){const o=make('option',EDITIONS[id].short);o.value=id;progressEdition.append(o);}
const chapterKey=()=>ref.book+'.'+ref.ch;
function localReason(r){return r==='conflict'?'另一頁已修改本機記錄，重新讀取後才能繼續。':r==='invalid-coordinate'?'本機記錄含原始四語資料不存在的經節座標。記錄原樣保留，暫停收藏開啟與保存，沒有覆寫或自動刪除。':r==='empty-source-verse'?'此座標有原始節號，但四語均無可收藏的經文內容。':r==='invalid'?'此版既有記錄格式無效，已保留，沒有覆寫。':r==='unavailable'?'此瀏覽器無法安全保存記錄（儲存或跨頁鎖不可用）。閱讀與搜尋不受影響。':r==='busy'?'正在保存，請稍候。':r==='bookmark-limit'?'收藏達暫定5000筆上限，請先取消部分收藏。':'未能保存，有效資料未覆寫。';}
function bookmarkFocusRecord(){
 const active=document.activeElement;
 const index=bookmarkRows.findIndex(row=>row.go===active||row.remove===active);
 if(index<0)return null;
 const row=bookmarkRows[index];return {key:row.key,role:row.go===active?'go':'remove',control:active,index};
}
function bookmarkFocusTarget(record){
 const same=bookmarkRows.find(row=>row.key===record.key);
 if(same){if(!same[record.role].disabled)return same[record.role];const other=record.role==='go'?'remove':'go';if(!same[other].disabled)return same[other];}
 // Prefer the adjacent remaining readable Open, then any enabled control in nearby rows.
 const adjacent=Math.min(record.index,Math.max(0,bookmarkRows.length-1));
 for(let distance=0;distance<bookmarkRows.length;distance++){
  const candidates=[adjacent+distance,adjacent-distance-1];
  for(const i of candidates){const row=bookmarkRows[i];if(!row)continue;if(!row.go.disabled)return row.go;if(!row.remove.disabled)return row.remove;}
 }
 return el('local-panel-summary');
}
function directFocusRecord(){
 const control=document.activeElement;
 if(control===mark)return {control,chapter:chapterKey(),edition:progressEdition.value,render:renderToken};
 if(area.querySelectorAll('[data-local-bookmark]').length&&Array.from(area.querySelectorAll('[data-local-bookmark]')).includes(control))return {control,chapter:chapterKey(),render:renderToken};
 return null;
}
function directFocusAvailable(record){
 return record.render===renderToken&&record.chapter===chapterKey()&&
 (record.control===mark?record.edition===progressEdition.value:Array.from(area.querySelectorAll('[data-local-bookmark]')).includes(record.control))&&!record.control.disabled;
}
function refreshLocal(){
 const priorFocus=bookmarkFocusRecord(),directPrior=directFocusRecord();
 const snap=local.snapshot(),id=progressEdition.value||ids[0],key=chapterKey(),canWrite=local.status==='ready'&&!local.pending;
 el('progress-count').textContent=(EDITIONS[id]?.short||'')+' 已手動標記 '+snap.read[id].length+'／'+TOTAL+' 章';
 const checked=snap.read[id].includes(key);mark.textContent=checked?'取消本章已讀標記':'標記本章讀完';
 mark.disabled=!canWrite||localChapter!==key||!localLoaded.has(id);
 const last=snap.last[id];resume.hidden=!last;resume.textContent=last?'回到最近標記：'+last:'回到最近標記';
 reload.hidden=local.status==='ready'&&!local.pending;
 localStatus.textContent=local.status!=='ready'?localReason(local.status):local.pending?'正在保存…':localMessage||(!localLoaded.has(id)?'請先顯示該譯本，待章節成功載入才可標記。':'');
 el('bookmark-count').textContent='收藏（'+snap.bookmarks.length+'）';
 const list=el('local-bookmarks'),keys=[...snap.bookmarks].reverse().filter(key=>parseReference('#'+key,BOOKS));
 if(keys.length!==bookmarkRows.length||keys.some((key,i)=>key!==bookmarkRows[i].key)){
  const old=new Map(bookmarkRows.map(row=>[row.key,row]));
  bookmarkRows=keys.map(key=>{
   if(old.has(key))return old.get(key);
   const r=parseReference('#'+key,BOOKS),li=make('li'),b=BOOKS.find(x=>x.id===r.book),go=make('button',b.zh+' '+r.ch+':'+r.v),remove=make('button','取消');
   go.type='button';remove.type='button';const addressReadable=hasReadableCoordinate(key);
   if(!addressReadable)go.append(make('span','（原始節號為空節，無可讀內容）'));
   go.addEventListener('click',()=>void openStoredBookmark(key,go));
   remove.setAttribute('aria-label','取消收藏 '+b.zh+' '+r.ch+':'+r.v);
   remove.addEventListener('click',()=>void saveLocal({type:'toggle-bookmark',verse:key},{key,control:remove}));
   li.append(go,remove);return {key,li,go,remove,addressReadable};
  });
  list.replaceChildren(...bookmarkRows.map(row=>row.li));
 }
 for(const row of bookmarkRows){row.go.disabled=local.status!=='ready'||!row.addressReadable;row.remove.disabled=!canWrite;}
 if(priorFocus&&(document.activeElement===priorFocus.control||document.activeElement===document.body)){
  const target=bookmarkFocusTarget(priorFocus);
  if(target&&document.activeElement!==target)target.focus();
 }
 for(const btn of area.querySelectorAll('[data-local-bookmark]')){const yes=snap.bookmarks.includes(btn.dataset.localBookmark);btn.textContent=yes?'★':'☆';btn.setAttribute('aria-pressed',String(yes));btn.setAttribute('aria-label',(yes?'取消收藏 ':'收藏 ')+btn.dataset.localBookmark);btn.disabled=!canWrite||btn.dataset.available!=='true';}
 if(directPrior&&!directFocusAvailable(directPrior)&&(document.activeElement===directPrior.control||document.activeElement===document.body))el('local-panel-summary').focus({preventScroll:true});
}
// Stored coordinates are verified against currently selected loaded source editions before opening.
async function openStoredBookmark(key,control){
 if(local.status!=='ready'||!hasReadableCoordinate(key))return;
 const r=parseReference('#'+key,BOOKS);if(!r)return;
 const token=++bookmarkOpenToken,renderAtStart=renderToken,active=ids.filter(id=>selected.has(id));
 localMessage='正在確認此收藏經節…';refreshLocal();
 const checked=await Promise.allSettled(active.map(id=>load(id).then(d=>{const vs=chapterVerses(d,r.book,r.ch);return Object.hasOwn(vs,String(r.v))&&vs[String(r.v)]!=='';})));
 if(token!==bookmarkOpenToken||renderAtStart!==renderToken||local.status!=='ready')return;
 if(!checked.some(x=>x.status==='fulfilled'&&x.value===true)){
  localMessage=checked.some(x=>x.status==='rejected')?'所選譯本未載入可讀的收藏經節，暫不開啟；原收藏完整保留。':'目前勾選的譯本沒有可讀的這一節，暫不開啟；可切換其他譯本。原收藏完整保留。';
  refreshLocal();return;
 }
 localMessage='';setRef(r.book,r.ch,r.v,document.activeElement===control?control:null);
}
async function saveLocal(action,removeIntent=null){
 const prior=removeIntent&&document.activeElement===removeIntent.control?bookmarkFocusRecord():null;
 const direct=directFocusRecord();
 const directIntent=direct&&((action.type==='toggle-read'&&direct.control===mark)||(action.type==='toggle-bookmark'&&direct.control.dataset.localBookmark===action.verse))?direct:null;
 const pending=local.change(action);refreshLocal();
 const interim=prior||directIntent?document.activeElement:null;
 const result=await pending;
 localMessage=result.ok?'已保存於此瀏覽器。':localReason(result.reason);
 const stillOwnsFocus=prior&&(document.activeElement===interim||document.activeElement===prior.control);
 const restoreDirect=directIntent&&(document.activeElement===interim||document.activeElement===directIntent.control);
 refreshLocal();
 if(restoreDirect&&directFocusAvailable(directIntent))directIntent.control.focus({preventScroll:true});
 if(stillOwnsFocus&&!result.ok){
  const target=bookmarkFocusTarget(prior);if(target&&document.activeElement!==target)target.focus();
 }
}
progressEdition.addEventListener('change',()=>{localMessage='';refreshLocal();});
mark.addEventListener('click',()=>{const id=progressEdition.value;if(localChapter===chapterKey()&&localLoaded.has(id))void saveLocal({type:'toggle-read',chapter:chapterKey(),edition:id});});
resume.addEventListener('click',()=>{const r=parseReference('#'+local.snapshot().last[progressEdition.value],BOOKS);if(r)setRef(r.book,r.ch,null);});
reload.addEventListener('click',()=>{if(local.reload())localMessage='已重新讀取本機記錄。';refreshLocal();});
window.addEventListener('storage',e=>{if(local.observe(e))refreshLocal();});
for(const id of ids){const e=EDITIONS[id],label=make('label'),cb=make('input');cb.type='checkbox';cb.checked=true;cb.value=id;cb.addEventListener('change',()=>{if(cb.checked)selected.add(id);else selected.delete(id);if(!selected.size){selected.add(id);cb.checked=true;}clearSearch();render();});label.append(cb,make('span',e.short));el('editions').append(label);}
for(const b of BOOKS){const option=make('option',b.zh+' · '+b.en);option.value=b.id;book.append(option);}
function chapterOptions(){const b=BOOKS.find(b=>b.id===ref.book);book.value=b.id;chapter.replaceChildren();for(let c=1;c<=b.chapters;c++){const opt=make('option',String(c));opt.value=c;chapter.append(opt);}chapter.value=String(ref.ch);}
function move(delta){const i=BOOKS.findIndex(b=>b.id===ref.book),b=BOOKS[i];if(ref.ch+delta>0&&ref.ch+delta<=b.chapters){setRef(b.id,ref.ch+delta,null);}else{const x=BOOKS[i+delta];if(x)setRef(x.id,delta>0?1:x.chapters,null);}}
function setRef(b,c,v,focusOrigin=null){const newRef=parseReference('#'+b+'.'+c+(v?'.'+v:''),BOOKS);if(!newRef)return;ref=newRef;const h='#'+b+'.'+c+(v?'.'+v:'');if(location.hash!==h){location.hash=h;}chapterOptions();render(focusOrigin);}
window.addEventListener('hashchange',()=>{const x=parseReference(location.hash,BOOKS);if(x&&(x.book!==ref.book||x.ch!==ref.ch||x.v!==ref.v)){ref=x;chapterOptions();render();}});
book.addEventListener('change',()=>setRef(book.value,1,null));chapter.addEventListener('change',()=>setRef(book.value,+chapter.value,null));
for(const id of ['prev','prev-end'])el(id).addEventListener('click',()=>move(-1));for(const id of ['next','next-end'])el(id).addEventListener('click',()=>move(1));
function load(id){if(!selected.has(id)||!ids.includes(id))return Promise.reject(Error('Unsupported edition'));if(!cache.has(id)){const path=EDITIONS[id].path;cache.set(id,fetch(path).then(r=>{if(!r.ok)throw Error('HTTP '+r.status);return readCorpusJSON(r,path);}).then(d=>validateCorpus(d,id)).catch(e=>{cache.delete(id);throw e;}));}return cache.get(id);}
async function render(focusOrigin=null){const token=++renderToken,r={...ref},active=ids.filter(id=>selected.has(id)),b=BOOKS.find(b=>b.id===r.book);status.className='';status.textContent='載入經文…';area.replaceChildren();localLoaded=new Set();localChapter='';localMessage='';refreshLocal();el('current').textContent=b.zh+' '+r.ch;
 const data=await Promise.allSettled(active.map(id=>load(id).then(d=>chapterVerses(d,r.book,r.ch))));if(token!==renderToken)return;
 const numbers=Array.from(new Set(data.flatMap(x=>x.status==='fulfilled'?Object.keys(x.value).map(Number):[]))).sort((a,b)=>a-b);
 if(!numbers.length){status.className='error';status.textContent='目前無法讀取所選譯本。未填補經文，請稍後重新選擇或到原站閱讀。';return;}
 localChapter=r.book+'.'+r.ch;localLoaded=new Set(active.filter((id,i)=>data[i].status==='fulfilled'&&Object.values(data[i].value).some(t=>t!=='')));
 const failed=data.flatMap((x,i)=>x.status==='rejected'?[EDITIONS[active[i]].short]:[]);
 status.textContent=failed.length?'讀取失敗：'+failed.join('、')+'；未用其他譯本補上。':active.length+' 個譯本｜'+numbers.length+' 個經節號';
 const frag=document.createDocumentFragment();
 for(const n of numbers){const row=make('article');row.className='verse'+(r.v===n?' highlight':'');row.id='v-'+n;const vcolumn=make('div');vcolumn.className='vcolumn';const no=make('span',String(n));no.className='vno';const bookmark=make('button','☆');bookmark.type='button';bookmark.className='bookmark-toggle';bookmark.dataset.localBookmark=r.book+'.'+r.ch+'.'+n;bookmark.dataset.available=String(hasCoordinate(bookmark.dataset.localBookmark)&&hasReadableCoordinate(bookmark.dataset.localBookmark)&&data.some(x=>x.status==='fulfilled'&&Object.hasOwn(x.value,String(n))&&x.value[String(n)]!==''));bookmark.setAttribute('aria-pressed','false');bookmark.setAttribute('aria-label','收藏 '+bookmark.dataset.localBookmark);bookmark.disabled=true;bookmark.addEventListener('click',()=>{if(local.status==='ready'&&hasReadableCoordinate(bookmark.dataset.localBookmark)&&bookmark.dataset.available==='true')void saveLocal({type:'toggle-bookmark',verse:bookmark.dataset.localBookmark});});vcolumn.append(no,bookmark);const tr=make('div');tr.className='translations';
  active.forEach((id,i)=>{const node=make('div');node.className='translation';node.lang=EDITIONS[id].lang;node.append(make('small',EDITIONS[id].short));const result=data[i],v=result.status==='fulfilled'?result.value:null;
   if(!v||!Object.hasOwn(v,String(n))||v[String(n)]===''){const none=make('span',!v?'此譯本未能載入':!Object.hasOwn(v,String(n))?'此譯本無此節號':'此譯本原始資料為空節');none.className='empty';node.append(none);}else node.append(document.createTextNode(v[String(n)]));tr.append(node);});row.append(vcolumn,tr);frag.append(row);}
 area.replaceChildren(frag);refreshLocal();
 for(const id of ['prev','prev-end'])el(id).disabled=r.book===BOOKS[0].id&&r.ch===1;for(const id of ['next','next-end'])el(id).disabled=r.book===BOOKS.at(-1).id&&r.ch===BOOKS.at(-1).chapters;
 if(r.v){const target=el('v-'+r.v);if(target){target.scrollIntoView({block:'center'});
   if(focusOrigin&&document.activeElement===focusOrigin){target.setAttribute('tabindex','-1');target.setAttribute('aria-label',b.zh+' '+r.ch+':'+r.v+' 經節');target.focus({preventScroll:true});}
  }else status.textContent+='；所選節號不在資料中。';}
}
function clearSearch(){searchId++;if(worker){worker.terminate();worker=null;}hits.replaceChildren();searchStatus.textContent='';el('clear-search').hidden=true;}
el('clear-search').addEventListener('click',clearSearch);
el('search').addEventListener('submit',e=>{e.preventDefault();const q=el('query').value.trim();if(!q)return;clearSearch();const id=++searchId;el('clear-search').hidden=false;searchStatus.textContent='搜尋中…';
 try{worker=new Worker('search-worker.js',{type:'module'});worker.onerror=()=>{if(id===searchId)searchStatus.textContent='搜尋無法載入。經文閱讀仍可使用。';};
 worker.onmessage=({data})=>{if(id!==searchId||data.id!==id)return;if(data.error){searchStatus.textContent='搜尋失敗。請稍後重試。';return;}searchStatus.textContent='共 '+data.total+' 筆'+(data.total>80?'，顯示前 80 筆':'');const frag=document.createDocumentFragment();for(const h of data.hits){if(!selected.has(h.lang))continue;const b=BOOKS.find(b=>b.id===h.book);if(!b)continue;const item=make('li'),btn=make('button');btn.type='button';btn.lang=EDITIONS[h.lang].lang;btn.append(make('strong',b.zh+' '+h.ch+':'+h.v+' · '+EDITIONS[h.lang].short),make('div',h.text));btn.addEventListener('click',()=>setRef(h.book,h.ch,h.v));item.append(btn);frag.append(item);}hits.replaceChildren(frag);};worker.postMessage({id,q,langs:ids.filter(x=>selected.has(x))});}catch(x){searchStatus.textContent='此環境無法啟動搜尋。';}
});
chapterOptions();render();
