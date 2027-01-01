// Restricted four-edition reading/search adapter, derived from v519 source pins.
export const EDITIONS=Object.freeze({
 'recovery-zh':{label:'QA synthetic edition',short:'中文',lang:'zh-Hant',book:'zh',path:'data/recovery/search/recovery-zh.json.gz',normalization:'NFKD',ignoreWhitespace:true},
 'recovery-en':{label:'QA synthetic edition',short:'English',lang:'en',book:'en',path:'data/recovery/search/recovery-en.json.gz',normalization:'NFKD'},
 elb1905:{label:'QA synthetic edition',short:'Deutsch',lang:'de',book:'de',path:'data/open-editions/search/elb1905.json.gz',normalization:'NFKD'},
 'recovery-ko':{label:'QA synthetic edition',short:'한국어',lang:'ko',book:'ko',path:'data/recovery/search/recovery-ko.json.gz',normalization:'NFC'}
});
const routeFor=edition=>typeof edition==='string'&&Object.hasOwn(EDITIONS,edition)?EDITIONS[edition]:undefined;
export const canonicalSearchEdition=id=>id;
export const searchCorpusPath=edition=>routeFor(edition)?.path||null;
export function normalizeSearchText(text,edition){const route=routeFor(edition);const value=String(text).normalize(route?.normalization||'NFKD').replace(/\p{M}/gu,'').toLowerCase().replace(/ß/g,'ss').replace(/\s+/g,' ').trim();return route?.ignoreWhitespace?value.replace(/\s/g,''):value;}
export const readCorpusJSON=async(response,url)=>{if(!url.endsWith('.json.gz'))throw Error('Unexpected corpus route');const bytes=await response.arrayBuffer(),head=new Uint8Array(bytes);return head[0]===0x1f&&head[1]===0x8b?new Response(new Response(bytes).body.pipeThrough(new DecompressionStream('gzip'))).json():new Response(bytes).json();};
export function validateCorpus(data,edition){if(!routeFor(edition)||!data?.books||typeof data.books!=='object')throw Error('Invalid corpus');if(edition!=='elb1905'&&data.version!==edition)throw Error('Edition mismatch');if(edition==='elb1905'&&data.version&&data.version!==edition)throw Error('Edition mismatch');return data;}
export function chapterVerses(data,book,ch){const v=data?.books?.[book]?.[String(ch)];if(!v||typeof v!=='object')throw Error('Chapter absent from source');return v;}
export function parseReference(value,books){const m=String(value).match(/^#?([A-Za-z0-9]+)[.](\d+)(?:[.](\d+))?$/);if(!m)return null;const b=books.find(x=>x.id===m[1]);const ch=Number(m[2]),v=m[3]?Number(m[3]):null;if(!b||!Number.isSafeInteger(ch)||ch<1||ch>b.chapters||v!==null&&(!Number.isSafeInteger(v)||v<1))return null;return {book:b.id,ch,v};}
