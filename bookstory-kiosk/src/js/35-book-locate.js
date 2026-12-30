/* ===== 책 위치 찾기: 등록번호 → 청구기호 → 서가 → 칸 =====
   따로 둔 책 → 칸별 첫 책(위치 자료 shared/shelfmap, 계산은 35-a) → 아래 규칙 순서로 찾아요.
   규칙은 locate.json: prefix(별치기호) → kdc(주제) 순서, ranges(연·단 범위표)가 있으면 가장 먼저 */
const LOC_KEY='bookstory_loc_v1',LOC_ON=(()=>{try{return localStorage.getItem(LOC_KEY)==='on'}catch(e){return false}})();
const LOC=LOC_ON?(window.__bsLoc||null):null,LOC_IDLE=60000;
function callParts(call){const s=String(call||'').trim(),m=s.match(/^([A-Za-z가-힣]+)\s+(?=\d)/),pre=m?m[1]:'',rest=s.slice(m?m[0].length:0),n=rest.match(/^(\d{1,3}(?:\.\d+)?)/);return {pre,num:n?n[1]:'',cls:n?+n[1][0]:-1,rest}}
function numIn(num,from,to){if(!num)return false;const v=parseFloat(num);if(from!==''&&from!=null&&v<parseFloat(from))return false;if(to!==''&&to!=null&&!(v<=parseFloat(to)||num.startsWith(String(to))))return false;return true}
/* 위치 자료: Firebase에서 30분마다 받고, 인터넷이 끊기면 이 PC에 보관한 것(IndexedDB)을 씀 */
const LM_KEY='shelfmap_v1',LC_FACES=lcFaces((window.__bsLoc||{}).cells);let LMAP=null,locRegs=null,locCat=null;
function lmState(){const s=$('loc-state');if(!s)return;if(!LMAP){s.textContent='칸 위치: 아직 입력한 것이 없어요. 서가까지만 알려 줘요.';return}const c=lcCount(LC_FACES,LMAP),k=Object.values(LMAP.corners||{}).filter(lcLive).length;s.textContent='칸 위치: '+c.n+'칸 중 '+c.d+'칸 입력 · 따로 둔 책 '+k+'곳'}
async function lmFetch(){const C=window.BS_CLOUD||{},ctl=new AbortController(),t=setTimeout(()=>ctl.abort(),20000);try{const r=await fetch('https://firestore.googleapis.com/v1/projects/'+encodeURIComponent(C.projectId||'library-103be')+'/databases/(default)/documents/shared/shelfmap'+(C.apiKey?'?key='+encodeURIComponent(C.apiKey):''),{cache:'no-store',signal:ctl.signal});if(!r.ok)return;const f=(await r.json()).fields||{},m=JSON.parse(f.json&&f.json.stringValue||'null');if(!m||!m.cells)return;LMAP=m;lmState();await window.bsKV.set(LM_KEY,m)}finally{clearTimeout(t)}}
lmState();window.bsKV.get(LM_KEY).then(m=>{if(m&&!LMAP){LMAP=m;lmState()}}).catch(()=>{});
setTimeout(()=>lmFetch().catch(()=>{}),2500);setInterval(()=>lmFetch().catch(()=>{}),30*60000);
/* 제목이 같아도 다른 책일 수 있어서, 등록번호를 알면 장서 목록에서 그 책의 청구기호를 씀 */
if(LOC)setTimeout(()=>catLoad().then(c=>{if(!c)return;const i=c[0].indexOf('등록번호'),j=c[0].indexOf('청구기호'),k=c[0].indexOf('소장처');locCat=new Map(c.slice(1).map(r=>[lcReg(r[i]),[String(r[j]||''),String(r[k]||'')]]))}).catch(()=>{}),4000);
function locRegKey(code){if(!code||!D.reg)return '';const c=String(code).trim().toUpperCase();for(const t of [c,c.replace(/^[A-Z]+/,''),c.replace(/\D/g,'')]){const k=lcReg(t);if(k&&D.reg[k]!==undefined)return k}return ''}
function locRegsOf(bi){if(!locRegs){locRegs=new Map();Object.keys(D.reg||{}).forEach(r=>{const b=D.reg[r];if(!locRegs.has(b))locRegs.set(b,[]);locRegs.get(b).push(r)})}return locRegs.get(bi)||[]}
function locateBook(bi,code){if(!LOC||bi==null)return null;let x=D.bi&&D.bi[bi];if(!x||!x[3])return null;let reg=locRegKey(code);if(reg&&D.reg[reg]!==bi)reg='';const own=reg&&locCat&&locCat.get(reg);if(own&&own[0]){x=x.slice();x[3]=own[0];x[4]=own[1]}
 const K=lcCorner(LMAP,reg,locRegsOf(bi),x[3]);if(K.main)return {call:x[3],corner:K.main.name,zone:K.main.zone||'',nos:(K.main.nos||[]).map(String),place:lcPlace(K.main),exact:null};
 const res=locShelf(x);if(K.also&&!res.staff)res.also="'"+K.also.name+"'에도 있어요"+(lcPlace(K.also)?' ('+lcPlace(K.also)+')':'')+'.';return res}
function locShelf(x){const c=callParts(x[3]);
 if(String(x[4]||'').includes('교직원'))return {call:x[3],staff:true};
 const res={call:x[3],zone:'',nos:[],label:'',note:'',exact:null};
 {const h=lcFind(LC_FACES,LMAP,x[3]);if(h)Object.assign(res,{zone:h.f.zone,nos:[h.f.no],face:h.f.label,exact:{side:h.f.side,i:h.i,j:h.j,h:null}})}
 for(const r of res.zone?[]:LOC.ranges||[]){if((r.pre||'')!==c.pre||!numIn(c.num,r.from,r.to))continue;if(r.au){const a=(c.rest.replace(/^[\d.]+\s*/,'').match(/^\S/)||[''])[0];if(a&&(a<r.au[0]||a>r.au[1]))continue}
  Object.assign(res,{zone:r.zone,nos:[String(r.no)],exact:{side:r.side||'front',i:+r.i,j:+r.j,h:r.h==null?null:+r.h},label:r.label||''});break}
 if(!res.zone){const P=(LOC.prefix||{})[c.pre];
  if(P&&P.staff)return {call:x[3],staff:true};
  if(P)Object.assign(res,{zone:P.zone,nos:P.nos.map(String),label:P.label||'',note:P.note||''});
  else if(c.cls>=0){const K=(LOC.kdc||{})[c.cls];if(K)Object.assign(res,{zone:K.zone,nos:K.nos.map(String),note:K.note||'',label:c.cls+'00 '+D.subjects[c.cls][0]})}}
 if(!res.zone)return {call:x[3],unknown:true};
 if(x[5]&&LOC.newDays&&x[5]>=iso(todayN()-LOC.newDays))res.fresh=true;return res}
function locText(L){if(L.staff)return '교직원용 책이에요';if(L.unknown)return '위치 정보가 아직 없어요';if(L.corner)return L.corner+(L.place?' · '+L.place:'');return L.zone+' '+L.nos.join('·')+'번 서가'+(L.face?' '+L.face:'')+(L.exact?' · '+L.exact.i+'연 '+L.exact.j+'단':'')}
function locSub(L){if(L.staff||L.unknown)return [L.also,'사서 선생님께 물어보세요.'].filter(Boolean).join(' ');if(L.corner)return '따로 모아 둔 책이에요. 여기 없으면 선생님께 물어보세요.';return [L.exact?'연은 왼쪽부터, 단은 위에서부터 세요.':'서가 안에서는 청구기호 순서대로 꽂혀 있어요.',L.note,L.fresh?'새로 들어온 책이라 신착도서 코너에 있을 수도 있어요.':'',L.also,'여기 없으면 선생님께 물어보세요.'].filter(Boolean).join(' ')}
function locBox(L,bi,code){const b=el('div','bi-loc'+(L.unknown||L.staff?' none':''));b.append(el('b',null,'📍 '+locText(L)));const s=locSub(L);if(s)b.append(el('small',null,s));
 if(!L.unknown&&!L.staff&&L.zone){const bt=el('button','loc-3d','🗺️ 배치도에서 보기');bt.type='button';bt.addEventListener('click',()=>{if(bookDlg.open)bookDlg.close();openLocate(null,bi,code)});b.append(bt)}return b}
const locDlg=document.createElement('dialog');locDlg.id='locate';locDlg.className='loc-dlg';locDlg.setAttribute('aria-labelledby','loc-title');
locDlg.innerHTML='<div class="lucky-head"><h2 id="loc-title">📍 책 위치 찾기</h2><button id="loc-close" class="lucky-x" type="button" aria-label="닫기">✕</button></div>'
 +'<div class="loc-body"><div class="loc-left"><p class="loc-lead">독서로에서 본 <b>등록번호</b>를 넣어 주세요</p><div class="loc-in"><input id="loc-input" inputmode="numeric" autocomplete="off" maxlength="12" placeholder="예) 12345" aria-label="등록번호"><button id="loc-go" class="primary" type="button">찾기</button></div>'
 +'<div class="loc-pad" role="group" aria-label="숫자판">'+['1','2','3','4','5','6','7','8','9','모두 지우기','0','← 한 칸'].map(k=>'<button type="button" data-k="'+k+'">'+k+'</button>').join('')+'</div><p id="loc-msg" class="mine-msg" role="alert"></p><div id="loc-result" class="loc-result"></div></div>'
 +'<div class="loc-map"><iframe id="loc-frame" title="도서관 배치도" loading="lazy"></iframe><p class="loc-maphint">손가락이나 마우스로 돌려 볼 수 있어요</p></div></div>'
 +'<div class="lucky-actions"><button id="loc-done" class="primary" type="button">다 봤어요</button><span class="mine-timer">메모지에 서가 번호를 적어 가세요 · 1분 동안 조작이 없으면 닫혀요</span></div>';
document.body.append(locDlg);
let locIdle=null,locCur=null;const locIn=$('loc-input'),locFr=$('loc-frame');
function locWake(){clearTimeout(locIdle);if(locDlg.open)locIdle=setTimeout(()=>locDlg.close(),LOC_IDLE)}
function locMap(L){const msg=L&&!L.unknown&&!L.staff&&L.zone?{zone:L.zone,nos:L.nos,exact:L.exact,label:locText(L)}:null;locCur=msg;const url='map/index.html?kiosk=1'+(msg?'#'+encodeURIComponent(JSON.stringify(msg)):'');
 if(locFr.dataset.ready==='1'&&locFr.contentWindow){locFr.contentWindow.postMessage({type:'bs-locate',loc:msg},location.origin)}else if(locFr.getAttribute('src')!==url){locFr.dataset.ready='';locFr.src=url}}
locFr.addEventListener('load',()=>{if(locFr.src&&locFr.src!=='about:blank')locFr.dataset.ready='1'});
window.addEventListener('message',ev=>{if(ev.origin!==location.origin)return;if(ev.data&&ev.data.type==='bs-activity'){locWake();wake()}});
function locShow(bi,code){const box=clear('loc-result');$('loc-msg').textContent='';const b=D.books[bi],x=D.bi&&D.bi[bi],L=locateBook(bi,code);
 const card=el('div','loc-card');card.append(el('h3',null,b[0]));if(x){const meta=[x[0],x[1]].filter(Boolean).join(' · ');if(meta)card.append(el('p','loc-meta',meta));if(x[3]){const c=el('p','loc-call');c.append(el('span',null,'청구기호'),el('b',null,(L&&L.call)||x[3]));card.append(c)}}
 if(L){const w=el('div','loc-where'+(L.unknown||L.staff?' none':''));w.append(el('b',null,locText(L)));const s=locSub(L);if(s)w.append(el('small',null,s));card.append(w)}else card.append(el('p','loc-meta','이 책은 청구기호 정보가 없어요. 사서 선생님께 물어보세요.'));
 box.append(card);locMap(L)}
function locFind(){const v=locIn.value.trim();if(!v){$('loc-msg').textContent='등록번호를 넣어 주세요.';locIn.focus();return}const bi=regFind(v);locIn.value='';if(bi===undefined){clear('loc-result');$('loc-msg').textContent='‘'+v+'’ 번호의 책을 찾지 못했어요. 숫자를 다시 확인해 주세요.';locMap(null);locIn.focus();return}useLog('locate');locShow(bi,v);locIn.focus()}
function openLocate(reg,bi,code){hideAttract();hideTip();[news,lucky,mine,bookDlg].forEach(d=>{if(d&&d.open)d.close()});clear('loc-result');$('loc-msg').textContent='';locIn.value='';if(!locDlg.open)locDlg.showModal();
 if(bi!=null){useLog('locate');locShow(bi,code)}else if(reg){locIn.value=String(reg);locFind()}else locMap(null);locIn.focus();locWake();wake()}
$('loc-go').addEventListener('click',locFind);locIn.addEventListener('keydown',ev=>{if(ev.key==='Enter'||ev.code==='NumpadEnter'){ev.preventDefault();locFind()}});
locIn.addEventListener('input',()=>{locIn.value=deHangul(locIn.value).replace(/[^0-9A-Z]/g,'')});
locDlg.querySelector('.loc-pad').addEventListener('click',ev=>{const k=ev.target.closest('[data-k]');if(!k)return;const v=k.dataset.k;if(v==='모두 지우기')locIn.value='';else if(v==='← 한 칸')locIn.value=locIn.value.slice(0,-1);else if(locIn.value.length<12)locIn.value+=v;locIn.focus()});
['loc-close','loc-done'].forEach(id=>$(id).addEventListener('click',()=>locDlg.close()));locDlg.addEventListener('click',ev=>{if(ev.target===locDlg)locDlg.close()});
['pointerdown','keydown','input'].forEach(e=>locDlg.addEventListener(e,locWake));
locDlg.addEventListener('close',()=>{clearTimeout(locIdle);locFr.dataset.ready='';locFr.removeAttribute('src')});
$('loc-home').addEventListener('click',()=>openLocate());
$('loc-home').hidden=!LOC; /* 처음엔 숨겨 두고, 켜져 있을 때만 보임 */
{const c=$('admin-loc');if(c){c.checked=LOC_ON;c.addEventListener('change',()=>{try{localStorage.setItem(LOC_KEY,c.checked?'on':'off')}catch(e){}adminLog([c.checked?'✔ 책 위치 찾기를 켰어요. 잠시 뒤 화면을 다시 열어요.':'✔ 책 위치 찾기를 껐어요. 잠시 뒤 화면을 다시 열어요.']);setTimeout(()=>location.reload(),1500)})}const h=$('scan-hint-b');if(h&&!LOC)h.textContent='책 정보'}
