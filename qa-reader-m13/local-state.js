// Independent, explicit local-only data. No migration, identity, network, cookies or device key.
import {BOOKS} from './books.js';
import {EDITIONS,parseReference} from './reading-core.js';
import {hasCoordinate,hasReadableCoordinate} from './local-coordinate.js';
export const LOCAL_KEY='bible-explorer.reader.qa.synthetic.m13.v1';
export const TOTAL=BOOKS.reduce((n,b)=>n+b.chapters,0);
const IDS=Object.keys(EDITIONS),MAX_BOOKMARKS=5000;
const object=x=>x!==null&&typeof x==='object'&&!Array.isArray(x);
const preciseKeys=(x,keys)=>object(x)&&Object.keys(x).length===keys.length&&keys.every(k=>Object.hasOwn(x,k));
const knownEdition=id=>typeof id==='string'&&IDS.includes(id);
const validChapter=k=>typeof k==='string'&&parseReference('#'+k,BOOKS)?.v===null&&/^([A-Za-z0-9]+)\.([1-9]\d*)$/.test(k);
const validVerse=hasCoordinate;
const unique=a=>new Set(a).size===a.length;
const clone=x=>JSON.parse(JSON.stringify(x));
export function emptyState(){return {schema:1,read:Object.fromEntries(IDS.map(x=>[x,[]])),last:Object.fromEntries(IDS.map(x=>[x,null])),bookmarks:[]};}
export function decode(raw){
 if(raw===null)return emptyState();
 const x=JSON.parse(raw);
 if(!preciseKeys(x,['schema','read','last','bookmarks'])||x.schema!==1||!preciseKeys(x.read,IDS)||!preciseKeys(x.last,IDS)||!Array.isArray(x.bookmarks)||x.bookmarks.length>MAX_BOOKMARKS||!unique(x.bookmarks))throw Error('invalid-local-record');
 if(!x.bookmarks.every(validVerse))throw Error('invalid-verse-coordinate');
 for(const id of IDS){
  const records=x.read[id],last=x.last[id];
  if(!Array.isArray(records)||records.length>TOTAL||!unique(records)||!records.every(validChapter)||last!==null&&(!validChapter(last)||!records.includes(last)))throw Error('invalid-local-record');
 }
 return x;
}
export function reduce(state,action){
 const s=decode(JSON.stringify(state));
 if(!object(action))throw Error('invalid-action');
 if(action.type==='toggle-read'){
  if(!knownEdition(action.edition)||!validChapter(action.chapter))throw Error('invalid-chapter');
  const id=action.edition,key=action.chapter,a=s.read[id],i=a.indexOf(key);
  if(i<0){a.push(key);s.last[id]=key;}else{a.splice(i,1);if(s.last[id]===key)s.last[id]=null;}
 }else if(action.type==='toggle-bookmark'){
  if(!validVerse(action.verse))throw Error('invalid-verse');
  const i=s.bookmarks.indexOf(action.verse);if(i<0){if(!hasReadableCoordinate(action.verse))throw Error('empty-source-verse');if(s.bookmarks.length===MAX_BOOKMARKS)throw Error('bookmark-limit');s.bookmarks.push(action.verse);}else s.bookmarks.splice(i,1);
 }else throw Error('unsupported-action');
 return decode(JSON.stringify(s));
}
export function createLocalStore({storage,locks}={}){
 let state=emptyState(),baseline=null,status='ready',pending=false;
 const supported=()=>storage&&typeof storage.getItem==='function'&&typeof storage.setItem==='function'&&typeof locks?.request==='function';
 function reload(){
  if(pending)return false;
  if(!supported()){status='unavailable';return false;}
  try{const raw=storage.getItem(LOCAL_KEY);state=decode(raw);baseline=raw;status='ready';return true;}
  catch(e){status=e.message==='invalid-verse-coordinate'?'invalid-coordinate':e.message==='invalid-local-record'||e instanceof SyntaxError?'invalid':'unavailable';return false;}
 }
 reload();
 return {snapshot:()=>clone(state),get status(){return status;},get pending(){return pending;},reload,
  observe(event){if(event.key===LOCAL_KEY&&event.newValue!==baseline||event.key===null){status='conflict';return true;}return false;},
  async change(action){
   if(status!=='ready'||pending)return {ok:false,reason:pending?'busy':status};
   let next;try{next=reduce(state,action);}catch(e){return {ok:false,reason:e.message};}
   pending=true;
   try{return await locks.request(LOCAL_KEY+'.writer',()=>{if(status!=='ready')return {ok:false,reason:status};const raw=storage.getItem(LOCAL_KEY);if(raw!==baseline){status='conflict';return {ok:false,reason:status};}const encoded=JSON.stringify(next);storage.setItem(LOCAL_KEY,encoded);baseline=encoded;state=next;return {ok:true,reason:'saved'};});}
   catch(e){status='unavailable';return {ok:false,reason:status};}
   finally{pending=false;}
  }
 };
}
