/* ===== ❄️ 겨울방학 도전 과제 (1~2월) · 3월 1일 새 학년 배지 새로 시작 =====
   - 출석 과제는 출석 기록으로 바로, 대출 과제는 매달 넣는 대출 기록으로 계산
   - 4개 이상 해내면 3월부터 '겨울방학 완주' 스페셜 배지 (기록은 이 PC에 보관: bookstory_vac_v1)
   - 3월 1일(2027년부터)에 배지를 새로 시작하고, 지난 학년도 배지는 bookstory_badges_hist_v1에 보관 */
const VAC_KEY='bookstory_vac_v1',VAC_CFG_KEY='bookstory_vaccfg_v1',BADGE_HIST_KEY='bookstory_badges_hist_v1',BADGE_SY_KEY='bookstory_badges_sy',Q_KEY='bookstory_queries_v1',VAC_FIRST=2027,RESET_FROM=2027,VAC_NEED=4,VAC_CLOSE={2027:'2월 18일'};
const syOf=ds=>{const y=+ds.slice(0,4);return +ds.slice(5,7)<3?y-1:y};
const SY_NOW=syOf(localDate()),BADGE_FROM=SY_NOW>=RESET_FROM?SY_NOW+'-03-01':'';
const VAC=[
 {id:'v1',icon:'❄️',name:'첫눈 도장',u:'번',goal:1,how:'겨울방학 동안 처음으로 출석 체크하기'},
 {id:'v2',icon:'⛄',name:'눈사람 3단',u:'번',goal:3,how:'겨울방학 동안 출석 체크 3번 하기'},
 {id:'v3',icon:'🧭',name:'겨울 탐험가',u:'주',goal:5,how:'겨울방학 동안 서로 다른 5주에 출석 체크하기'},
 {id:'v4',icon:'🐻',name:'겨울잠 독서곰',u:'권',goal:5,how:'겨울방학 동안 책 5권 빌리기'},
 {id:'v5',icon:'🗺️',name:'새 길 찾기',u:'권',goal:1,how:'이번 학년에 한 번도 안 빌린 주제(000~900)의 책 1권 빌리기 (만화·영어 원서는 세지 않아요)'},
 {id:'v6',icon:'🆕',name:'새 책 먼저',u:'권',goal:1,how:'도서관에 들어온 지 60일이 안 된 새 책 1권 빌리기'},
 {id:'v7',icon:'📚',name:'시리즈 정주행',u:'권',goal:3,how:'겨울방학 동안 같은 시리즈 책 3권 빌리기'}];
function jget(k,d){try{return JSON.parse(localStorage.getItem(k)||'null')||d}catch(e){return d}}
function vacOff(){return new Set((jget(VAC_CFG_KEY,{}).off)||[])}
function vacWinOf(y){return {y,from:y+'-01-01',to:iso(day(y+'-03-01')-1)}}
function vacLiveYear(){const t=localDate(),y=+t.slice(0,4);return +t.slice(5,7)<=2&&y>=VAC_FIRST?y:0}
const shelfCode=i=>{const x=D.bi&&D.bi[i];return x&&x[3]?kdc(x[3]).shelf:''};
function vacCalc(code,rows,y){const W=vacWinOf(y),f=day(W.from),t=day(W.to),o=attLoad()||{};
 const att=Object.keys(o).filter(d=>d>=W.from&&d<=W.to&&o[d][code]);
 const inV=rows.filter(r=>{const d=origin+r[0];return d>=f&&d<=t&&!sameDayLoan(r)}),notAE=r=>!/^(A|E)$/.test(shelfCode(r[3]));
 const syF=day((y-1)+'-03-01'),before=new Set(rows.filter(r=>{const d=origin+r[0];return d>=syF&&d<f&&r[4]>=0&&notAE(r)}).map(r=>r[4]));
 const ser=new Map();inV.forEach(r=>{const s=D.books[r[3]]&&D.books[r[3]][2];if(s){if(!ser.has(s))ser.set(s,new Set());ser.get(s).add(r[3])}});
 const fresh={v1:att.length,v2:att.length,v3:new Set(att.map(d=>wk(day(d)))).size,v4:inV.length,
  v5:inV.filter(r=>r[4]>=0&&notAE(r)&&!before.has(r[4])).length,
  v6:inV.filter(r=>{const x=D.bi&&D.bi[r[3]];if(!x||!x[5])return false;const rd=day(x[5]),d=origin+r[0];return d>=rd&&d-rd<=60}).length,
  v7:Math.max(0,...[...ser.values()].map(s=>s.size))};
 /* 한 번 해낸 기록은 줄지 않게 이 PC에 보관 */
 const store=jget(VAC_KEY,{}),ys=store[y]=store[y]||{},mine=ys[code]=ys[code]||{};let ch=false;
 Object.keys(fresh).forEach(k=>{if(fresh[k]>(mine[k]||0)){mine[k]=fresh[k];ch=true}});
 if(ch){try{localStorage.setItem(VAC_KEY,JSON.stringify(store))}catch(e){}bkSoon()}
 const off=vacOff(),list=VAC.filter(v=>!off.has(v.id)).map(v=>Object.assign({},v,{v:mine[v.id]||0}));
 const n=list.filter(x=>x.v>=x.goal).length,need=Math.min(VAC_NEED,list.length);return {y,list,n,need}}
/* 지난 겨울방학을 완주했는지 (3월~다음 해 2월까지 배지로 보임) */
function vacDoneFor(code,rows){const t=localDate(),y=+t.slice(0,4),vy=+t.slice(5,7)<=2?y-1:y;if(vy<VAC_FIRST)return 0;const R=vacCalc(code,rows,vy);return R.need&&R.n>=R.need?1:0}
{const t=localDate(),y=+t.slice(0,4),vy=+t.slice(5,7)<=2?y-1:y,b=BADGES.find(x=>x.id==='vacdone');if(b&&vy>=VAC_FIRST)b.name=vy+' 겨울방학 완주'}
function renderVac(code,rows){const box=$('vac-box');if(!box)return;const y=vacLiveYear();if(!y){box.hidden=true;return}const R=vacCalc(code,rows,y);if(!R.list.length){box.hidden=true;return}
 box.hidden=false;box.replaceChildren();const h=el('div','vac-head');h.append(el('b',null,'❄️ '+y+' 겨울방학 도전 과제'),el('span',null,(VAC_CLOSE[y]?'도서관은 '+VAC_CLOSE[y]+'까지 열어요':'2월 말까지')+' · '+R.n+' / '+R.list.length+'개 해냈어요'));box.append(h);
 const g=el('div','badge-grid vac-grid');R.list.forEach(x=>{const ok=x.v>=x.goal,t=el('button','badge-tile '+(ok?'lv3 max':'locked'));t.type='button';t.append(el('span','badge-ico',x.icon),el('span','badge-name',x.name),el('span','badge-lv',ok?'완료':Math.min(x.v,x.goal)+' / '+x.goal+x.u));if(!ok){const pb=el('span','badge-prog'),f=el('i');f.style.width=Math.min(100,x.v/x.goal*100)+'%';pb.append(f);t.append(pb)}t.setAttribute('aria-label',x.name+(ok?' 완료':' 아직'));t.addEventListener('click',()=>openBadge({b:{id:x.id,icon:x.icon,name:x.name,how:x.how,goals:[x.goal],u:x.u},v:x.v,lv:ok?1:0}));g.append(t)});box.append(g);
 const left=Math.max(0,R.need-R.n);box.append(el('p','vac-goal',left?'🎖️ '+R.need+'개 이상 해내면 3월에 ‘겨울방학 완주’ 스페셜 배지를 받아요! (앞으로 '+left+'개)':'🎖️ 방학 완주 성공! 3월에 ‘겨울방학 완주’ 스페셜 배지가 생겨요.'));
 box.append(el('p','vac-note','출석 과제는 바로바로, 대출 과제는 매주 월요일에 반영돼요. 아래는 올해 배지예요.'))}
function renderPast(code){const e=$('badge-past');if(!e)return;const h=jget(BADGE_HIST_KEY,{}),y=Object.keys(h).sort().reverse().find(k=>h[k]&&h[k][code]);if(!y){e.hidden=true;return}
 const s=h[y][code],parts=BADGES.filter(b=>s[b.id]).map(b=>b.icon+(b.goals.length>1?'★'.repeat(Math.min(s[b.id],4)):''));if(!parts.length){e.hidden=true;return}e.hidden=false;e.textContent='📜 '+y+'학년도에 받은 배지: '+parts.join('  ')}
/* 새 학년(3월 1일): 지난 학년도 배지를 보관하고 새로 시작 (스페셜 배지는 그대로) */
(function(){if(!BADGE_FROM)return;let m=null;try{m=localStorage.getItem(BADGE_SY_KEY)}catch(e){}if(m===String(SY_NOW))return;
 const st=badgeLoad();if(st&&Object.keys(st).length){const h=jget(BADGE_HIST_KEY,{}),prev=String(SY_NOW-1);h[prev]=Object.assign(h[prev]||{},st);const keep={};
  Object.entries(st).forEach(([c,v])=>{const k={};BADGES.filter(b=>b.special).forEach(b=>{if(v[b.id])k[b.id]=v[b.id]});if(Object.keys(k).length)keep[c]=k});
  try{localStorage.setItem(BADGE_HIST_KEY,JSON.stringify(h))}catch(e){}badgeSave(keep)}
 try{localStorage.setItem(BADGE_SY_KEY,String(SY_NOW))}catch(e){}})();
/* 화면을 켜 둔 채로 3월 1일을 넘기면, 아무도 안 쓰고 있을 때 새로 고쳐서 새 학년으로 넘어감 */
setInterval(()=>{if(syOf(localDate())!==SY_NOW&&!document.querySelector('dialog[open]')&&!$('home').hidden&&!$('q-home').value)location.reload()},60000);
{const y=vacLiveYear();if(y){const tb=document.querySelector('[data-mt="badge"]');if(tb&&tb.firstChild&&tb.firstChild.nodeType===3)tb.firstChild.textContent='❄️ 방학 도전 과제';const bn=$('beta-note');if(bn){bn.textContent='❄️ 겨울방학 도전 과제';bn.hidden=false}}}
function renderVacCfg(){const box=$('vac-cfg');if(!box)return;const off=vacOff();box.replaceChildren();VAC.forEach(v=>{const l=el('label','admin-check'),cb=document.createElement('input');cb.type='checkbox';cb.checked=!off.has(v.id);
 cb.addEventListener('change',()=>{const o=vacOff();if(cb.checked)o.delete(v.id);else o.add(v.id);try{localStorage.setItem(VAC_CFG_KEY,JSON.stringify({off:[...o]}))}catch(e){}bkSoon()});l.append(cb,document.createTextNode(' '+v.icon+' '+v.name+' — '+v.how));box.append(l)})}
renderVacCfg();
{const keys={'goal-year':'year','goal-sem':'sem','goal-vkids':'vkids','goal-vloans':'vloans'},cfg=goalCfg();Object.entries(keys).forEach(([id,k])=>{const inp=$(id);if(!inp)return;inp.value=cfg[k];inp.addEventListener('change',()=>{const v=Math.round(+inp.value);let o={};try{o=JSON.parse(localStorage.getItem('bookstory_goal_v1')||'null')||{}}catch(e){}if(v>0)o[k]=v;else delete o[k];try{localStorage.setItem('bookstory_goal_v1',JSON.stringify(o))}catch(e){}inp.value=goalCfg()[k];try{hwRender()}catch(e){}bkSoon()})})}
