/* 시작: 공개 자료(site-data.json·locate.json, 이 사이트) + 학생 자료(이 PC 브라우저 저장소)를 합쳐서 프로그램 실행 */
(function(){
const PUB_KEYS=['school','library','searchUrl','subjects','picks','notices','info','posters','exclude','excludePattern','likeHide'];
const FALL='https://read365.edunet.net/PureScreen/SchoolSearch?schoolName=%EC%9A%B4%EC%95%94%EC%B4%88%20%ED%95%A8%EB%B0%95%EA%BD%83%EB%8F%84%EC%84%9C%EA%B4%80&provCode=J10&neisCode=J100004329';
const SUBJ=[['총류','백과사전·컴퓨터'],['철학','생각·마음'],['종교','종교·신화'],['사회과학','사회·경제·전래 이야기'],['자연과학','과학·수학·동식물'],['기술과학','몸·요리·기계'],['예술','미술·음악·체육'],['언어','우리말·외국어'],['문학','동화·동시·소설'],['역사','역사·지리·인물']];
let dbp=null;
function db(){return dbp||(dbp=new Promise((res,rej)=>{const r=indexedDB.open('bookstory',1);r.onupgradeneeded=()=>r.result.createObjectStore('kv');r.onsuccess=()=>res(r.result);r.onerror=()=>rej(r.error)}))}
function tx(mode,fn){return db().then(d=>new Promise((res,rej)=>{const t=d.transaction('kv',mode),q=fn(t.objectStore('kv'));t.oncomplete=()=>res(q&&q.result);t.onerror=()=>rej(t.error);t.onabort=()=>rej(t.error||new Error('저장 공간이 모자라요'))}))}
window.bsKV={get:k=>tx('readonly',s=>s.get(k)),set:(k,v)=>tx('readwrite',s=>s.put(v,k)),del:k=>tx('readwrite',s=>s.delete(k))};
const ld=d=>d.getFullYear()+'-'+String(d.getMonth()+1).padStart(2,'0')+'-'+String(d.getDate()).padStart(2,'0');
function skeleton(){const n=new Date(),y=n.getMonth()<2?n.getFullYear()-1:n.getFullYear();return {start:y+'-03-01',end:ld(n),terms:[['1학기',y+'-03-01',y+'-07-31'],['2학기',y+'-08-01',(y+1)+'-02-28']],events:[],hist:[],classes:[],pupils:[],nums:[],books:[],cards:{},cardSalt:'',excludeShelf:['T','D','R'],scanOnly:true,empty:true}}
const getJSON=u=>fetch(u,{cache:'no-cache'}).then(r=>r.ok?r.json():null).catch(()=>null);
(async()=>{let priv=null;try{priv=await bsKV.get('data')}catch(e){}
 const [P,L]=await Promise.all([getJSON('site-data.json'),getJSON('locate.json')]);
 const D=Object.assign(skeleton(),priv||{});if(priv&&!priv.empty)delete D.empty;
 const pub=P||{};PUB_KEYS.forEach(k=>{if(pub[k]!==undefined)D[k]=pub[k]});
 D.subjects=D.subjects||SUBJ;D.school=D.school||'운암초등학교';D.library=D.library||'함박꽃북토리';D.searchUrl=D.searchUrl||FALL;
 window.__bsPub=pub;window.__bsLoc=L;window.__bsD=D;window.__bsMain(D)})();
if('serviceWorker' in navigator&&location.protocol==='https:')navigator.serviceWorker.register('sw.js').catch(()=>{});
})();
