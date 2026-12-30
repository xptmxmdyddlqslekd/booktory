/* ===== 🪙 포인트 (실험 운영 · 교사 ⚙️ 설정에서 켜기, 기본 꺼짐 · 학년도마다 새로 시작 · 본인만 봄) ===== */
const PTS_KEY='bookstory_points_v1',PTS_ON_KEY='bookstory_points_on';
const ptsOn=()=>{try{return localStorage.getItem(PTS_ON_KEY)==='on'}catch(e){return false}};
const ptsSyOf=t=>(+t.slice(5,7)<3?+t.slice(0,4)-1:+t.slice(0,4));
function ptsLoad(){try{return JSON.parse(localStorage.getItem(PTS_KEY)||'{}')||{}}catch(e){return {}}}
function ptsSave(o){try{localStorage.setItem(PTS_KEY,JSON.stringify(o));bkSoon();return true}catch(e){return false}}
const lateCost=od=>od<=2?5:od<=7?10:15+2*(od-8);let ptsOdSel=1;
/* 대출 기간(일): 연체 기록(반납일-연체일-대출일)에서 가장 많은 값, 없으면 7일 — 아직 반납 안 한 책의 연체 판단용 */
let ptsLoanDaysV=null;
function ptsLoanDays(){if(ptsLoanDaysV)return ptsLoanDaysV;const c=new Map();RAW_EVENTS.forEach(r=>{if(r.length>6&&r[5]>0&&r[6]>=0){const k=r[6]-r[5]-r[0];if(k>0&&k<40)c.set(k,(c.get(k)||0)+1)}});let best=7,n=0;c.forEach((v,k)=>{if(v>n){n=v;best=k}});return ptsLoanDaysV=best}
/* 점수: 주(월~일)마다 출석 최대 5 + 대출 최대 3 + 그 주 연체 없음 2 (그 주에 빌리고 있거나 반납한 책이 있을 때, 대출 기록이 들어온 주만) */
function ptsCalc(p,code,X){const today=localDate(),sy=ptsSyOf(today),yS=day(sy+'-03-01'),tD=day(today),mon=d=>d-((d+3)%7),W=new Map(),wk=m=>{if(!W.has(m))W.set(m,{a:0,l:0,c:0});return W.get(m)};
 const att=X?X.att:attLoad()||{};Object.keys(att).forEach(d=>{if(att[d]&&att[d][code]){const n=day(d);if(n>=yS&&n<=tD)wk(mon(n)).a++}});
 const loans=(X?X.ev.get(p)||[]:RAW_EVENTS.filter(r=>r[2]===p)).map(r=>({L:origin+r[0],ret:r.length>6&&r[6]>=0?origin+r[6]:null,od:r[5]||0,b:r[3]}));
 loans.forEach(x=>{if(x.L>=yS&&x.L<=tD&&x.ret!==x.L)wk(mon(x.L)).l++});
 const end=Math.min(tD,last),LD=ptsLoanDays();for(let m=mon(yS);m+6<=end;m+=7){const a=Math.max(m,yS),b=m+6;const act=loans.filter(x=>x.L<=b&&(x.ret===null||x.ret>=a)&&x.ret!==x.L);if(!act.length)continue;const late=act.some(x=>{const due=x.ret===null?x.L+LD:(x.od>0?x.ret-x.od:null);if(due===null)return false;return due+1<=b&&(x.ret===null||x.ret>=a)});if(!late)wk(m).c=2}
 let earn=0;W.forEach(v=>{v.a=Math.min(v.a,5);v.l=Math.min(v.l,3);earn+=v.a+v.l+v.c});
 const P=X?X.P:ptsLoad(),Y=P[sy]||{seq:0,list:[]},mine=Y.list.filter(c=>c.code===code&&c.st!=='cancel'),spent=mine.reduce((s,c)=>s+c.cost,0),adj=code?(Y.adj||[]).filter(j=>j.code===code):[];adj.forEach(j=>{earn+=j.n});
 return {sy,yS,earn,spent,bal:earn-spent,week:W.get(mon(tD))||{a:0,l:0,c:0},coupons:Y.list.filter(c=>c.code===code),weeks:W,adj}}
function ptsGive(p,code,item){const t=ptsCalc(p,code);if(t.bal<item.cost)return null;const P=ptsLoad(),Y=P[t.sy]=P[t.sy]||{seq:0,list:[]};if(item.ev&&Y.list.some(c=>c.ev===item.ev&&c.code===code&&c.st!=='cancel'))return null;Y.seq++;const c={n:Y.seq,code,cls:className(D.pupils[p]),kind:item.kind,label:item.label,cost:item.cost,ev:item.ev||'',at:localDate(),st:'wait'};Y.list.push(c);if(!ptsSave(P))return null;useLog('points');return c}
function ptsRender(p,code){const tab=$('mt-pts'),box=$('pts-box');if(!tab||!box)return;const on=ptsOn()||!!window.__bsTest;tab.hidden=!on;if(!on){box.replaceChildren();return}
 const t=ptsCalc(p,code);box.replaceChildren();
 const top=el('div','pts-top');top.append(el('span','coin','🪙'));const mid=el('div');mid.append(el('b',null,'내 포인트'));const st=el('strong',null,fmt(t.bal));st.append(el('small',null,'점'));mid.append(st);top.append(mid);
 const w=t.week,wk=el('div','wk');wk.append(document.createTextNode('이번 주 +'+(w.a+w.l+w.c)+'점'),document.createElement('br'),document.createTextNode('올해 모은 점수 '+fmt(t.earn)+' · 쓴 점수 '+fmt(t.spent)));top.append(wk);box.append(top);
 box.append(el('p','pts-rule','모으는 법: 출석 1점(하루 1번) · 빌린 책 1권 1점(일주일에 3점까지, 당일 반납 제외) · 그 주에 연체가 없으면 2점 — 일주일에 최대 10점. 대출 점수는 대출 기록이 반영되는 월요일에 더해져요. 3월 새 학년이 되면 처음부터 다시 모아요.'));
 const refresh=()=>ptsRender(p,code);
 const buy=(li,item)=>{const r=el('div');const need=item.cost-t.bal;if(need>0){const b=el('button','pts-btn',item.cost+'점');b.type='button';b.disabled=true;r.append(b,el('div','ds',need+'점 더 모으면 돼요'))}else{const b=el('button','pts-btn','구매하기 · '+item.cost+'점');b.type='button';b.addEventListener('click',()=>{r.replaceChildren();const a=el('div','pts-ask');const y=el('button','pts-btn','네, 살래요'),n=el('button','pts-btn sub','아니요');y.type=n.type='button';a.append(document.createTextNode(item.cost+'점으로 살까요?'),y,n);r.append(a);n.addEventListener('click',refresh);y.addEventListener('click',()=>{const c=ptsGive(p,code,item);refresh();if(c)mineMsgTemp('🛒 구매 완료! 구매 번호 '+c.n+'번을 사서 선생님께 보여 주세요.')})});r.append(b)}li.append(r)};
 box.append(el('h3','pts-h','🛒 포인트 상점'));const ul=el('ul','pts-list');
 {const li=el('li','pts-item'),d=el('div');d.append(el('div','nm','📚 만화책 1권 빌리기'),el('div','ds','평소엔 빌릴 수 없는 만화책을 1권 빌릴 수 있어요'));li.append(d);buy(li,{kind:'manga',label:'만화책 1권 대출',cost:20});ul.append(li)}
 {const li=el('li','pts-item'),d=el('div');d.append(el('div','nm','⏰ 연체 풀기'),el('div','ds','연체해서 책을 못 빌릴 때, 연체한 날수를 적으면 필요한 포인트가 나와요 (선생님이 확인해요)'));
  const row=el('div','pts-od'),mi=el('button','pts-btn sub','−'),pl=el('button','pts-btn sub','+'),inp=document.createElement('input');mi.type=pl.type='button';inp.type='number';inp.min='1';inp.max='60';inp.inputMode='numeric';inp.value=String(ptsOdSel);inp.setAttribute('aria-label','연체한 날수');
  row.append(document.createTextNode('연체'),mi,inp,pl,document.createTextNode('일'));d.append(row);li.append(d);
  const paint=()=>{const n=Math.max(1,Math.min(60,Math.round(+inp.value)||0));if(li.children.length>1)li.lastChild.remove();if(!(+inp.value>=1)){li.append(el('div','ds','날수를 적어 주세요'));return}ptsOdSel=n;buy(li,{kind:'late',label:'연체 풀기 · 연체 '+n+'일',cost:lateCost(n)})};
  inp.addEventListener('input',paint);inp.addEventListener('change',()=>{if(+inp.value>=1){inp.value=String(ptsOdSel)}paint()});
  mi.addEventListener('click',()=>{inp.value=String(Math.max(1,(+inp.value||1)-1));paint()});pl.addEventListener('click',()=>{inp.value=String(Math.min(60,(+inp.value||0)+1));paint()});
  paint();ul.append(li)}
 box.append(ul);
 const cps=t.coupons.filter(c=>c.st!=='cancel');if(cps.length){box.append(el('h3','pts-h','내가 산 것'));const cl=el('ul','pts-list');cps.slice().reverse().forEach(c=>{const li=el('li','pts-coupon'+(c.st==='used'?' used':''));li.append(el('span','no',c.n+'번'));const d=el('div');d.append(el('div','nm',c.label),el('div','ds',c.st==='used'?'사용 완료 ('+(c.usedAt||'').slice(5).replace('-','/')+')':'구매 번호 '+c.n+'번 — 사서 선생님께 이 번호를 보여 주세요'));li.append(d);cl.append(li)});box.append(cl)}
 box.append(el('p','pts-more','다음엔 어떤 상품이 들어올까요? 기대해 주세요!'))}
{const c=$('pts-on');if(c){c.checked=ptsOn();c.addEventListener('change',()=>{try{localStorage.setItem(PTS_ON_KEY,c.checked?'on':'off')}catch(e){}ptsTab()})}}
