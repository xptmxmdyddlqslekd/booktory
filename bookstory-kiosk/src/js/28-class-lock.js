/* ===== 수업 시간 잠금: 수업 중에는 '책 찾기'만 ===== */
const LOCK_KEY='bookstory_lock_v1';
const LOCK_DEFAULT={on:true,days:[1,2,3,4,5],periods:[['1교시','09:00','09:40',1],['2교시','09:50','10:30',1],['3교시','10:40','11:20',1],['4교시','11:30','12:10',1],['5교시','13:00','13:40',0],['6교시','13:50','14:30',0]],skipUntil:0,vacOpen:true,vacFrom:'2027-01-01',vacTo:'2027-02-28'};
/* 방학 기간(교사 화면에서 날짜를 정함)에는 수업이 없으니 잠그지 않음 */
const lockVac=c=>{const t=localDate();return !!(c.vacOpen&&c.vacFrom&&c.vacTo&&t>=c.vacFrom&&t<=c.vacTo)};
function lockCfg(){try{return Object.assign({},LOCK_DEFAULT,JSON.parse(localStorage.getItem(LOCK_KEY)||'{}'))}catch(e){return Object.assign({},LOCK_DEFAULT)}}
function lockSave(c){try{localStorage.setItem(LOCK_KEY,JSON.stringify(c))}catch(e){}lockTick()}
const hm=t=>{const m=String(t||'').match(/(\d{1,2}):(\d{2})/);return m?+m[1]*60+ +m[2]:null};
function lockNow(){const c=lockCfg();if(!c.on||lockVac(c))return null;const d=new Date();if(!c.days.includes(d.getDay()))return null;if(c.skipUntil&&Date.now()<c.skipUntil)return null;const m=d.getHours()*60+d.getMinutes();for(const p of c.periods){const s=hm(p[1]),e=hm(p[2]);if(p[3]&&s!=null&&e!=null&&m>=s&&m<e)return {name:p[0],end:p[2]}}return null}
const LOCK_IDS=['enter','lucky-home','lucky-side','mine-home','mine-side','news-home','news-side'];
function lockToast(L){const t=$('lock-toast');t.textContent='🔒 지금은 '+L.name+' 수업 시간이에요. '+L.end+'에 다시 열려요. (책 찾기는 쓸 수 있어요)';t.hidden=false;clearTimeout(t._t);t._t=setTimeout(()=>t.hidden=true,3500)}
document.addEventListener('click',ev=>{const t=ev.target.closest&&ev.target.closest(LOCK_IDS.map(i=>'#'+i).join(','));if(!t)return;const L=lockNow();if(L){ev.preventDefault();ev.stopImmediatePropagation();lockToast(L)}},true);
let lockWas=null;
function lockTick(){const L=lockNow(),key=L?L.name:'';document.body.classList.toggle('class-lock',!!L);const bn=$('lock-banner');if(L){bn.hidden=false;bn.textContent='🔒 지금은 '+L.name+' 수업 시간이에요 · 책 찾기만 할 수 있어요 · '+L.end+'에 열려요'}else bn.hidden=true;
 if(L&&lockWas!==key){[news,lucky,mine,bookDlg].forEach(d=>{if(d&&d.open)d.close()});if(!$('app').hidden)show(true)}lockWas=key;if(admin.open&&$('lock-state'))lockState()}
setInterval(lockTick,20000);
/* 교사용: 잠금 관리 */
function lockState(){const L=lockNow(),c=lockCfg(),e=$('lock-state');e.className='lock-state'+(L?' on':'');e.textContent=!c.on?'잠금 꺼짐 — 언제나 모든 기능을 쓸 수 있어요.':lockVac(c)?'🔓 방학 기간이라 잠그지 않아요. ('+c.vacTo.replaceAll('-','.')+'까지)':L?'🔒 지금 잠금 중: '+L.name+' ('+L.end+'까지)':(c.skipUntil&&Date.now()<c.skipUntil?'🔓 잠깐 풀어 둠: '+new Date(c.skipUntil).toTimeString().slice(0,5)+'까지':'🔓 지금은 잠금 시간이 아니에요.');$('lock-skip').hidden=!L;$('lock-unskip').hidden=!(c.skipUntil&&Date.now()<c.skipUntil)}
function renderLockAdmin(){const c=lockCfg();$('lock-on').checked=c.on;$('lock-vac').checked=!!c.vacOpen;$('lock-vac-from').value=c.vacFrom||'';$('lock-vac-to').value=c.vacTo||'';const days=clear('lock-days');['일','월','화','수','목','금','토'].forEach((n,i)=>{const l=el('label','lock-day'),cb=document.createElement('input');cb.type='checkbox';cb.checked=c.days.includes(i);cb.addEventListener('change',()=>{const c2=lockCfg();c2.days=cb.checked?[...new Set([...c2.days,i])]:c2.days.filter(x=>x!==i);lockSave(c2);lockState()});l.append(cb,el('span',null,n));days.append(l)});
 const box=clear('lock-periods'),t=el('table','stat-table lock-table');t.innerHTML='<thead><tr><th>교시</th><th>시작</th><th>끝</th><th>잠그기</th><th></th></tr></thead>';const tb=el('tbody');
 c.periods.forEach((p,i)=>{const tr=el('tr');const inp=(v,type,cb)=>{const x=document.createElement('input');x.type=type;x.value=v;x.addEventListener('change',()=>{const c2=lockCfg();cb(c2.periods[i],x);lockSave(c2);lockState()});const td=el('td');td.append(x);return td};
  const lk=document.createElement('input');lk.type='checkbox';lk.checked=!!p[3];lk.addEventListener('change',()=>{const c2=lockCfg();c2.periods[i][3]=lk.checked?1:0;lockSave(c2);lockState();tr.classList.toggle('off',!lk.checked)});const tdl=el('td');tdl.append(lk);
  const del=el('button','ed-del','삭제');del.type='button';del.style.position='static';del.addEventListener('click',()=>{const c2=lockCfg();c2.periods.splice(i,1);lockSave(c2);renderLockAdmin()});const tdd=el('td');tdd.append(del);
  tr.append(inp(p[0],'text',(q,x)=>q[0]=x.value),inp(p[1],'time',(q,x)=>q[1]=x.value),inp(p[2],'time',(q,x)=>q[2]=x.value),tdl,tdd);if(!p[3])tr.classList.add('off');tb.append(tr)});t.append(tb);box.append(t);
 const add=el('button','ed-add','+ 시간 추가');add.type='button';add.addEventListener('click',()=>{const c2=lockCfg();c2.periods.push([(c2.periods.length+1)+'교시','','',1]);lockSave(c2);renderLockAdmin()});box.append(add);lockState()}
[['lock-vac','vacOpen'],['lock-vac-from','vacFrom'],['lock-vac-to','vacTo']].forEach(([id,k])=>$(id).addEventListener('change',()=>{const c=lockCfg(),x=$(id);c[k]=x.type==='checkbox'?x.checked:x.value;lockSave(c);lockState()}));
$('lock-on').addEventListener('change',()=>{const c=lockCfg();c.on=$('lock-on').checked;lockSave(c);lockState()});
$('lock-skip').addEventListener('click',()=>{const L=lockNow();if(!L)return;const [h,m]=L.end.split(':').map(Number),d=new Date();d.setHours(h,m,0,0);const c=lockCfg();c.skipUntil=d.getTime();lockSave(c);lockState()});
$('lock-unskip').addEventListener('click',()=>{const c=lockCfg();c.skipUntil=0;lockSave(c);lockState()});
$('lock-reset').addEventListener('click',()=>{if(!confirm('수업 시간을 처음 설정(1~6교시)으로 되돌릴까요?'))return;const c=lockCfg();c.periods=JSON.parse(JSON.stringify(LOCK_DEFAULT.periods));lockSave(c);renderLockAdmin()});

lockTick();
