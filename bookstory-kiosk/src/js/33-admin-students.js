/* 학생 기록 보기 (교사용 · 관리자 화면 안에서만) — 학년·반·번호로 출석·배지·대출 확인 */
const stuState={c:null,p:null};
function stuNo(p){return D.nums&&D.nums[p]!=null?D.nums[p]:null}
function stuCodeMap(){const m=new Map(),add=c=>{if(!c||c.charAt(0)==='#')return;const p=cardMap[cyrb53((D.cardSalt||'')+c)];if(p===undefined)return;if(!m.has(p))m.set(p,new Set());m.get(p).add(c)};
 const a=attLoad()||{};Object.values(a).forEach(o=>Object.keys(o||{}).forEach(add));Object.keys(badgeLoad()||{}).forEach(add);return m}
function stuLoans(p){return D.events.filter(r=>r[2]===p).map(r=>[r[0],r[1],r[2],r[3],r[4],r[5],r.length>6?(r[6]>=0?origin+r[6]:false):undefined]).concat((D.hist||[]).filter(h=>h[1]===p).map(h=>[h[0],0,p,h[2],h[3],h[4],h[5]!=null?origin+h[5]:false])).sort((a,b)=>b[0]-a[0]||b[1]-a[1])}
function stuInfo(p,codes){const a=attLoad()||{},cs=[...(codes||[])];const now=new Date(),mon=localDate(now).slice(0,7),ys=(now.getMonth()<2?now.getFullYear()-1:now.getFullYear())+'-03-01';
 const days=Object.keys(a).filter(d=>cs.some(c=>a[d]&&a[d][c])).sort();const time=d=>{for(const c of cs)if(a[d][c])return a[d][c];return ''};
 let main=cs[0]||'';cs.forEach(c=>{if(Object.keys(a).filter(d=>a[d][c]).length>Object.keys(a).filter(d=>a[d][main]).length)main=c});
 const rows=stuLoans(p);let c=null;try{c=badgeStats(p,main,rows)}catch(e){}
 const bl=c?BADGES.map(b=>{const v=b.v(c)||0;return {b,v,lv:b.goals.filter(g=>v>=g).length}}):[];
 return {c,days,time,year:days.filter(d=>d>=ys).length,month:days.filter(d=>d.startsWith(mon)).length,best:c?c.attBest||0:0,rows,yearLoans:rows.filter(r=>origin+r[0]>=day(ys)).length,bl,got:bl.filter(x=>x.lv).length,last:days.length?days[days.length-1]:''}}
function stuFill(){const s=$('stu-cls');if(s.options.length)return;D.classes.forEach((c,i)=>{const o=el('option',null,c[0]+'학년 '+c[1]+'반');o.value=i;s.append(o)});s.value=stuState.c!=null?stuState.c:0}
function stuMembers(ci){return D.pupils.map((c,p)=>c===ci?p:-1).filter(p=>p>=0).sort((a,b)=>(stuNo(a)||999)-(stuNo(b)||999)||a-b)}
function stuRender(){stuFill();const ci=+$('stu-cls').value;stuState.c=ci;const cm=stuCodeMap(),box=clear('stu-table');
 $('stu-note').textContent=(D.nums?'':'⚠ 번호 정보가 없어요. 📥 매주 할 일 탭에서 이용자 목록으로 한 번 변환하면 번호가 나와요. ')+'이 PC에 저장된 출석·배지 기록과 대출 기록이에요. 학생 화면에는 나오지 않아요. 줄을 누르면 자세히 볼 수 있어요.';
 const t=el('table','stu-tbl'),h=el('thead'),hr=el('tr');['번호','출석(올해)','이번 달','최고 연속','배지','대출(올해)','마지막 출석','얻은 배지'].forEach(x=>hr.append(el('th',null,x)));h.append(hr);t.append(h);const tb=el('tbody');
 stuMembers(ci).forEach((p,k)=>{const I=stuInfo(p,cm.get(p)),tr=el('tr',stuState.p===p?'on':null);tr.dataset.p=p;const td=(v,cls)=>{const e=el('td',cls||(v===0?'zero':null),v===''?'—':String(v));tr.append(e)};
  td((stuNo(p)!=null?stuNo(p):'('+(k+1)+')')+'번','');td(I.year);td(I.month);td(I.best);td(I.got);td(I.yearLoans);td(I.last?I.last.slice(5).replace('-','.'):'');td(I.bl.filter(x=>x.lv).map(x=>x.b.icon).join(''),'b');tb.append(tr)});
 t.append(tb);box.append(t);if(stuState.p!=null&&D.pupils[stuState.p]===ci)stuShow(stuState.p);else{stuState.p=null;$('stu-detail').hidden=true}}
function stuShow(p){stuState.p=p;const cm=stuCodeMap(),I=stuInfo(p,cm.get(p)),box=clear('stu-detail');box.hidden=false;box.className='stu-det';
 document.querySelectorAll('#stu-table tr[data-p]').forEach(r=>r.classList.toggle('on',+r.dataset.p===p));
 const h=el('h3',null,className(D.pupils[p])+' '+(stuNo(p)!=null?stuNo(p)+'번':''));const x=el('button',null,'닫기');x.type='button';x.addEventListener('click',()=>{stuState.p=null;box.hidden=true;document.querySelectorAll('#stu-table tr.on').forEach(r=>r.classList.remove('on'))});h.append(x);box.append(h);
 if(!cm.get(p))box.append(el('p','admin-note','이 PC에서 아직 대출증을 찍은 적이 없어요. (출석·배지 기록 없음)'));
 const ch=el('div','stu-chips');[['출석 올해',I.year+'일'],['이번 달',I.month+'일'],['최고 연속',I.best+'일'],['배지',I.got+'개'],['대출 올해',I.yearLoans+'권'],['대출 전체',I.rows.length+'권']].forEach(([a,b])=>{const s=el('span',null,a);s.append(el('b',null,b));ch.append(s)});box.append(ch);
 const bg=el('div','stu-badges');I.bl.filter(x=>!x.b.special||(x.b.id==='beta'&&BETA_LIVE)||x.lv).forEach(x=>{const d=el('div','stu-badge'+(x.lv?'':' off'));d.append(el('i',null,x.b.icon));const t=el('div',null,x.b.name+(x.b.goals.length>1&&x.lv?' '+x.lv+'단계':''));const nx=x.b.goals.find(g=>x.v<g);t.append(el('small',null,'지금 '+x.v+x.b.u+(nx!=null?' · 다음 '+nx+x.b.u:' · 다 모음')+(x.b.hidden?' · 히든 배지':'')));d.append(t);bg.append(d)});box.append(bg);if(I.c&&I.c.termRec&&I.c.termRec.length)box.append(termTable(I.c.termRec,true));
 const cols=el('div','stu-cols'),c1=el('div'),c2=el('div');c1.append(el('h4',null,'출석한 날 ('+I.days.length+'일)'));const l1=el('div','stu-list');I.days.slice().reverse().forEach(d=>{const r=el('div');r.append(el('em',null,d.replaceAll('-','.')),document.createTextNode(I.time(d)));l1.append(r)});if(!I.days.length)l1.append(el('div',null,'기록 없음'));c1.append(l1);
 c2.append(el('h4',null,'빌린 책 (최근부터)'));const l2=el('div','stu-list');I.rows.forEach(r=>{const e=el('div');e.append(el('em',null,iso(origin+r[0]).replaceAll('-','.')),document.createTextNode((D.books[r[3]]||['?'])[0]));l2.append(e)});if(!I.rows.length)l2.append(el('div',null,'기록 없음'));c2.append(l2);cols.append(c1,c2);box.append(cols);box.scrollIntoView({block:'nearest'})}
$('stu-cls').addEventListener('change',()=>{stuState.p=null;stuRender()});
$('stu-table').addEventListener('click',ev=>{const r=ev.target.closest('tr[data-p]');if(r)stuShow(+r.dataset.p)});
$('stu-q').addEventListener('keydown',ev=>{if(ev.key!=='Enter')return;ev.preventDefault();const m=ev.target.value.trim().match(/^(\d)\D+(\d{1,2})(?:\D+(\d{1,3}))?$/);if(!m){ev.target.select();return}const ci=D.classes.findIndex(c=>c[0]===+m[1]&&c[1]===+m[2]);if(ci<0){ev.target.select();return}$('stu-cls').value=ci;stuState.p=null;stuRender();if(m[3]){const p=stuMembers(ci).find(p=>stuNo(p)===+m[3]);if(p!=null)stuShow(p)}ev.target.select()});
$('stu-csv').addEventListener('click',()=>{const ci=+$('stu-cls').value,cm=stuCodeMap(),c=D.classes[ci],rows=[['학년','반','번호','출석(올해)','이번 달','최고 연속','배지 수','대출(올해)','대출(전체)','마지막 출석','얻은 배지']];stuMembers(ci).forEach(p=>{const I=stuInfo(p,cm.get(p));rows.push([c[0],c[1],stuNo(p)!=null?stuNo(p):'',I.year,I.month,I.best,I.got,I.yearLoans,I.rows.length,I.last,I.bl.filter(x=>x.lv).map(x=>x.b.name+(x.lv>1?' '+x.lv+'단계':'')).join(' / ')])});csvDown(rows,c[0]+'-'+c[1]+'_학생기록_'+localDate()+'.csv')});

