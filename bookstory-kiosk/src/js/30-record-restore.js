/* ===== 학생 기록(출석·배지·추천)을 파일 안에도 보관 → 크롬 기록이 지워지면 자동 복구 =====
   대출증 번호는 그대로 넣지 않고 '#'+암호화 값으로 바꿔서 보관. 학생이 다시 찍으면 원래 번호로 옮겨짐 */
const ACT_SALT_KEY='bookstory_act_salt',ACT_MERGED_KEY='bookstory_act_merged',ACT_NOTE_KEY='bookstory_act_note';
function actSalt(){let s=null;try{s=localStorage.getItem(ACT_SALT_KEY)}catch(e){}if(!s){s=(D.act&&D.act.salt)||Array.from(crypto.getRandomValues(new Uint8Array(8)),b=>b.toString(16).padStart(2,'0')).join('');try{localStorage.setItem(ACT_SALT_KEY,s)}catch(e){}}return s}
const actKey=(S,c)=>c.charAt(0)==='#'?c:'#'+cyrb53(S+c);
function actSnap(){const S=actSalt(),g=k=>{try{return JSON.parse(localStorage.getItem(k)||'null')}catch(e){return null}};
 const A={};Object.entries(g(ATT_KEY)||{}).forEach(([d,m])=>{const o={};Object.entries(m||{}).forEach(([c,t])=>o[actKey(S,c)]=t);if(Object.keys(o).length)A[d]=o});
 const per=src=>{const o={};Object.entries(src||{}).forEach(([c,m])=>{const k=actKey(S,c);o[k]=Object.assign(o[k]||{},m)});return o};
 let bk=null;try{bk=localStorage.getItem('bookstory_att_backup')}catch(e){}
 return {v:1,at:new Date().toISOString(),salt:S,att:A,badges:per(g(BADGE_KEY)),likes:per(g(LIKE_KEY)),usage:g(USE_KEY),likeHide:g(LIKE_HIDE_KEY),likeCfg:g(LIKE_CFG_KEY),lock:g(LOCK_KEY),backup:bk}}
function actRestore(){const X=D.act;if(!X||!X.at||!X.salt)return;let done=null;try{done=localStorage.getItem(ACT_MERGED_KEY)}catch(e){return}if(done===X.at)return;
 try{const g=k=>{try{return JSON.parse(localStorage.getItem(k)||'{}')||{}}catch(e){return {}}};let S0=null;try{S0=localStorage.getItem(ACT_SALT_KEY)}catch(e){}
  const att=g(ATT_KEY),bd=g(BADGE_KEY),lk=g(LIKE_KEY);
  if(!S0||![att,bd,lk].some(o=>JSON.stringify(o).includes('"#'))){localStorage.setItem(ACT_SALT_KEY,X.salt)}
  const S=X.salt,raw=new Map(),addRaw=c=>{if(c.charAt(0)!=='#')raw.set('#'+cyrb53(S+c),c)};
  Object.values(att).forEach(m=>Object.keys(m||{}).forEach(addRaw));Object.keys(bd).forEach(addRaw);Object.keys(lk).forEach(addRaw);
  const to=k=>raw.get(k)||k;let n=0;
  Object.entries(X.att||{}).forEach(([d,m])=>{att[d]=att[d]||{};Object.entries(m).forEach(([k,t])=>{const c=to(k);if(att[d][c]===undefined){att[d][c]=t;n++}})});
  Object.entries(X.badges||{}).forEach(([k,m])=>{const c=to(k);bd[c]=bd[c]||{};Object.entries(m).forEach(([id,v])=>{bd[c][id]=Math.max(bd[c][id]||0,v)})});
  Object.entries(X.likes||{}).forEach(([k,m])=>{const c=to(k);lk[c]=lk[c]||{};Object.entries(m).forEach(([t,d])=>{if(!lk[c][t])lk[c][t]=d})});
  localStorage.setItem(ATT_KEY,JSON.stringify(att));localStorage.setItem(BADGE_KEY,JSON.stringify(bd));localStorage.setItem(LIKE_KEY,JSON.stringify(lk));
  if(X.usage){const u=g(USE_KEY);Object.entries(X.usage).forEach(([d,m])=>{u[d]=u[d]||{};Object.entries(m).forEach(([f,v])=>{u[d][f]=Math.max(u[d][f]||0,v)})});localStorage.setItem(USE_KEY,JSON.stringify(u))}
  if(X.likeHide)localStorage.setItem(LIKE_HIDE_KEY,JSON.stringify([...new Set([...likeHideSet(),...X.likeHide])]));
  if(X.likeCfg&&!localStorage.getItem(LIKE_CFG_KEY))localStorage.setItem(LIKE_CFG_KEY,JSON.stringify(X.likeCfg));
  if(X.lock&&!localStorage.getItem(LOCK_KEY))localStorage.setItem(LOCK_KEY,JSON.stringify(X.lock));
  if(X.backup&&!localStorage.getItem('bookstory_att_backup'))localStorage.setItem('bookstory_att_backup',X.backup);
  if(n)localStorage.setItem(ACT_NOTE_KEY,localDate()+' 파일 안 보관본에서 출석 '+n+'건을 되살렸어요.');
  localStorage.setItem(ACT_MERGED_KEY,X.at)}catch(e){}}
function actMigrate(code){if(!code)return;let S=null;try{S=localStorage.getItem(ACT_SALT_KEY)}catch(e){return}if(!S)return;const h='#'+cyrb53(S+code);
 const mv=(key,fn)=>{try{const o=JSON.parse(localStorage.getItem(key)||'{}');if(fn(o))localStorage.setItem(key,JSON.stringify(o))}catch(e){}};
 mv(ATT_KEY,o=>{let ch=false;Object.values(o).forEach(m=>{if(m&&m[h]!==undefined){if(m[code]===undefined)m[code]=m[h];delete m[h];ch=true}});return ch});
 mv(BADGE_KEY,o=>{if(!o[h])return false;o[code]=o[code]||{};Object.entries(o[h]).forEach(([k,v])=>{o[code][k]=Math.max(o[code][k]||0,v)});delete o[h];return true});
 mv(BADGE_HIST_KEY,o=>{let ch=false;Object.values(o).forEach(m=>{if(m&&m[h]){m[code]=Object.assign({},m[h],m[code]||{});delete m[h];ch=true}});return ch});
 mv(LIKE_KEY,o=>{if(!o[h])return false;o[code]=Object.assign({},o[h],o[code]||{});delete o[h];return true})}
function actInfo(){let e=$('act-info');if(!e){e=el('p','admin-note');e.id='act-info';$('att-summary').after(e)}const X=D.act;let note='';try{note=localStorage.getItem(ACT_NOTE_KEY)||''}catch(x){}
 const days=X&&X.att?Object.keys(X.att).length:0,cnt=X&&X.att?Object.values(X.att).reduce((a,m)=>a+Object.keys(m).length,0):0;
 e.textContent=(X&&X.at?'🗂 파일 안 보관본: '+X.at.slice(0,10).replaceAll('-','.')+' '+new Date(X.at).toTimeString().slice(0,5)+' 저장 (출석 '+fmt(cnt)+'건, '+days+'일) — 예전 library.html에서 옮겨 온 보관본이에요. 지금은 자동 백업 폴더가 이 일을 해요.':'🗂 출석·배지는 위 자동 백업 폴더에 날마다 저장돼요.')+(note?' · '+note:'')}
actRestore();

