/* 처음 화면 아래 긴 칸: 오늘 출석 현황 / 다가오는 행사 D-day / 전교생 함께 읽기 목표 (모두 합계만, 학생 개인 정보 없음) */
const HW_KEY='bookstory_homewide_v1';
function hwMode(){try{const o=JSON.parse(localStorage.getItem(HW_KEY)||'null');return o&&o.mode||'auto'}catch(e){return 'auto'}}
function goalObj(){try{return JSON.parse(localStorage.getItem('bookstory_goal_v1')||'null')||{}}catch(e){return {}}}
function hwAtt(){const o=attLoad();if(!o||!Object.keys(o).length)return null;const now=new Date(),today=localDate(now),days=[];
 for(let d=new Date(now);days.length<7;d.setDate(d.getDate()-1)){const w=d.getDay();if(w===0||w===6)continue;const k=localDate(d);days.unshift(Object.keys(o[k]||{}).length)}
 const mon=today.slice(0,7);let total=0;Object.keys(o).forEach(k=>{if(k.startsWith(mon))total+=Object.keys(o[k]||{}).length});return {today:Object.keys(o[today]||{}).length,days,total,m:now.getMonth()+1}}
function hwEvt(){const it=newsItems();for(const n of it.notices){const d=dday(n);if(d)return {n,d}}return null}
function hwGoal(){if(D.empty||!RAW_EVENTS.length)return null;const P=goalPeriods(),C=goalCfg(),cut=cutLabel();
 if(P.vac){const o=attLoad()||{},kids=new Set();Object.keys(o).forEach(k=>{const d=day(k);if(d>=P.vac.from&&d<=P.vac.to)Object.keys(o[k]||{}).forEach(c=>kids.add(c))});return {vac:1,rows:[['방학에 온 친구',kids.size,C.vkids,'명'],['방학 대출',countLoans(P.vac.from,P.vac.to),C.vloans,'권']],cut}}
 const on=P.sy>=GOAL_FROM;return {rows:[['이번 학기',countLoans(P.sem.from,P.sem.to),on?C.sem:0,'권'],['올해',countLoans(P.year.from,P.year.to),on?C.year:0,'권']],cut,on}}
let hwTimer=null,hwIdx=0;
function hwRender(){const b=$('home-wide');if(!b)return;clearInterval(hwTimer);hwTimer=null;const mode=hwMode();if(mode==='off'){b.hidden=true;return}
 const A=hwAtt(),E=hwEvt(),G=hwGoal();let list=[];
 if(mode==='auto'&&G&&G.vac)list=[E?'evt':null,A?'att':null,'goal'];
 else if(mode==='auto')list=[A?'att':(G?'goal':(E?'evt':null))];
 else if(mode==='rotate')list=[E?'evt':null,A?'att':null,G?'goal':null];
 else list=[mode==='att'&&A?'att':mode==='evt'&&E?'evt':mode==='goal'&&G?'goal':(E?'evt':A?'att':G?'goal':null)];
 list=list.filter(Boolean);if(!list.length){b.hidden=true;return}
 const draw=()=>{const k=list[hwIdx%list.length];b.replaceChildren();b.dataset.k=k;
  const ic=(t,bg)=>{const e=el('span','hw-ic',t);e.style.background=bg;e.setAttribute('aria-hidden','true');return e},tx=(t,s)=>{const e=el('span','hw-tx');e.append(el('b',null,t),el('small',null,s));return e};
  if(k==='att'){const mx=Math.max(1,...A.days),bars=el('span','hw-bars'),row=el('span');A.days.forEach(v=>{const i=el('i');i.style.height=Math.max(6,Math.round(v/mx*100))+'%';row.append(i)});bars.append(row,document.createTextNode('최근 7일'));bars.setAttribute('aria-hidden','true');
   b.append(ic('🙋','#e9f7ef'),tx(A.today?'오늘 출석한 친구 '+fmt(A.today)+'명':'오늘 첫 번째로 출석해 볼까요?',A.m+'월에 '+fmt(A.total)+'번 출석했어요 · 대출증을 찍으면 도장을 받아요'),bars)}
  else if(k==='evt'){const n=E.n,ids=String(n[7]||'').split(',').filter(Boolean),pp=(D.posters||[]).find(p=>ids.includes(p.id));
   if(pp&&pp.src){const im=document.createElement('img');im.className='hw-poster';im.src=pp.src;im.alt='';b.append(im)}else b.append(ic('📅','#e8f0ff'));
   b.append(tx(n[0],[n[1]].filter(Boolean).join(' · ')),el('span','hw-dday',E.d))}
  else{const w=el('span','hw-tx hw-goal'),rows=el('span','grows');G.rows.forEach(r=>rows.append(goalRow(...r)));w.append(el('b',null,G.vac?'겨울방학 함께 목표':'우리 학교 함께 읽기'),rows,el('small',null,(G.vac?'방학에 출석 체크한 친구(한 번만 셈)와 1~2월 대출 · ':'')+G.cut));
   b.append(ic(G.vac?'❄️':'📚',G.vac?'#e8f4ff':'#fff4d3'),w)}
  if(list.length>1){const d=el('span','hw-dots');list.forEach((_,i)=>d.append(el('i',i===hwIdx%list.length?'on':null)));d.setAttribute('aria-hidden','true');b.append(d)}
  b.setAttribute('aria-label',b.textContent)};
 draw();b.hidden=false;if(list.length>1&&!matchMedia('(prefers-reduced-motion: reduce)').matches)hwTimer=setInterval(()=>{if($('home').hidden||!attract.hidden)return;hwIdx++;draw()},8000)}
$('home-wide').addEventListener('click',()=>{const k=$('home-wide').dataset.k;if(k==='att')openMine();else if(k==='evt')openNews();else if(k==='goal')$('enter').click()});
{const sm=$('hw-mode');if(sm){sm.value=hwMode();sm.addEventListener('change',()=>{try{localStorage.setItem(HW_KEY,JSON.stringify({mode:sm.value}))}catch(e){}hwIdx=0;hwRender();bkSoon()})}
}
setTimeout(hwRender,0);setInterval(hwRender,10*60000);mine.addEventListener('close',()=>setTimeout(hwRender,0));

