/* ===== 교사 화면 정리 (2026-12-18): 📥 매주 할 일 · 🧒 학생 · 📢 소식·포스터 · 📊 통계·리포트 · ⚙️ 설정(운영·화면·관리), 칸은 접고 제목 옆에 지금 상태 한 줄 ===== */
const admSum=new Map();
/* 교사 화면 🪙 포인트 탭: 학생별 현황(점수 고치기) · 사용 내역(처리·되돌리기). 교사만 봄, 이 PC에만 저장
   점수 고치기는 bookstory_points_v1의 그 학년도 adj [{id,code,n,why,at}]에 남기고 출석·대출 기록은 그대로 둠 */
const paS={view:'stu',cls:'',q:'',key:'bal',dir:-1,open:null,period:'year',kind:''};
const paUsers=()=>bsKV.get('usersRows').catch(()=>null);
/* 이용자 목록(이 PC에 기억한 것)에서 이름과 대출증을 찾음. 이름 열이 없으면 번호만 보임 */
async function paNames(){const sv=await paUsers(),out=new Map();if(!sv||!sv.rows||!sv.rows.length)return out;const H=sv.rows[0].map(normH),f=t=>H.findIndex(t),k=f(h=>h.includes('학년반')),g=f(h=>h==='학년'),c=f(h=>h==='반'),n=f(h=>h==='번호'||h==='번'),nm=f(h=>['이름','성명','학생명','이용자명'].includes(h)),cd=f(h=>/대출증|바코드|이용자번호|이용자ID/i.test(h));
 sv.rows.slice(1).forEach(r=>{const s=stuKey(k>=0?r[k]:r[g]+'-'+r[c]+'-'+r[n]);if(s)out.set(s.key,{name:nm>=0?String(r[nm]).trim():'',card:cd>=0?String(r[cd]).trim().toUpperCase():''})});return out}
/* 저장된 것을 새로 읽어서 고치고 저장 */
function paEdit(fn){const P=ptsLoad(),sy=ptsSyOf(localDate()),Y=P[sy]=P[sy]||{seq:0,list:[]};fn(Y);if(!ptsSave(P))alert('저장하지 못했어요. 저장 공간을 확인해 주세요.');sysStatus();paRender()}
const paKey=p=>{const c=D.classes[D.pupils[p]];return c[0]+'-'+c[1]+'-'+stuNo(p)};
async function paRender(){const box=$('pa-box');if(!box||!ptsOn())return;const names=await paNames(),cm=stuCodeMap(),ev=new Map();RAW_EVENTS.forEach(r=>{let a=ev.get(r[2]);if(!a)ev.set(r[2],a=[]);a.push(r)});
 const P=ptsLoad(),sy=ptsSyOf(localDate()),list=(P[sy]||{list:[]}).list,X={att:attLoad()||{},ev,P},byCode=new Map();
 const S=D.pupils.map((c,p)=>{const u=names.get(paKey(p))||{},own=[...(cm.get(p)||[])],days=c=>Object.values(X.att).reduce((n,o)=>n+(o&&o[c]?1:0),0),code=u.card&&cardMap[cyrb53((D.cardSalt||'')+u.card)]===p?u.card:own.length>1?own.sort((a,b)=>days(b)-days(a))[0]:own[0]||'',t=ptsCalc(p,code,X);const s={p,c,no:stuNo(p)||0,name:u.name||'',code,t,earn:t.earn,spent:t.spent,bal:t.bal};if(code)byCode.set(code,s);return s});
 const wait=list.filter(c=>c.st==='wait').length,scr=box.closest('.admin-body'),top=scr?scr.scrollTop:0;box.replaceChildren();
 const bar=el('div','pa-bar'),seg=el('div','pa-seg');[['stu','학생별 현황'],['log','사용 내역']].forEach(([k,l])=>{const b=el('button',null,l);b.type='button';if(k==='log'&&wait)b.append(el('span','pa-n',String(wait)));b.setAttribute('aria-pressed',String(paS.view===k));b.addEventListener('click',()=>{paS.view=k;if(scr)scr.scrollTop=0;paRender()});seg.append(b)});bar.append(seg);box.append(bar);
 const pick=(k,label,opts)=>{const s=el('select');s.setAttribute('aria-label',label);opts.forEach(([v,t])=>{const o=el('option',null,t);o.value=v;s.append(o)});s.value=paS[k];s.addEventListener('change',()=>{paS[k]=s.value;body()});bar.append(s)};
 const wrap=el('div');box.append(wrap);const who=s=>className(s.c)+' '+s.no+'번';
 if(paS.view==='stu'){pick('cls','학년·반',[['','전체 학년'],...[...new Set(D.classes.map(c=>c[0]))].map(g=>['g'+g,g+'학년 전체']),...D.classes.map((c,i)=>[String(i),className(i)])]);const q=el('input');q.type='search';q.placeholder='이름 찾기';q.setAttribute('aria-label','이름 찾기');q.value=paS.q;q.addEventListener('input',()=>{paS.q=q.value;body()});bar.append(q)}
 else{pick('period','기간',[['year','이번 학년도'],['month','이번 달'],['week','이번 주']]);pick('kind','쓴 곳',[['','쓴 곳 전체'],['manga','만화책'],['late','연체 풀기']])}
 const body=()=>{wrap.replaceChildren();const t=el('table','pa-tbl'),h=el('tr'),tb=el('tbody'),th=el('thead');th.append(h);t.append(th,tb);wrap.append(t);paS.view==='stu'?stuBody(h,tb):logBody(h,tb)};
 const stuBody=(h,tb)=>{[['no','학년·반·번호'],['name','이름'],['earn','모은 점수'],['spent','쓴 점수'],['bal','남은 점수'],['','']].forEach(([k,l],i)=>{const e=el('th',(i>1&&k?'r':'')+(paS.key===k?' on':''));if(k){const b=el('button',null,l+(paS.key===k?(paS.dir<0?' ▼':' ▲'):''));b.type='button';b.addEventListener('click',()=>{if(paS.key===k)paS.dir*=-1;else{paS.key=k;paS.dir=i>1?-1:1}body()});e.append(b)}h.append(e)});
  const ord=(a,b)=>a.c-b.c||a.no-b.no,R=S.filter(s=>(!paS.cls||(paS.cls[0]==='g'?D.classes[s.c][0]===+paS.cls.slice(1):s.c===+paS.cls))&&(!paS.q.trim()||s.name.includes(paS.q.trim()))).sort((a,b)=>paS.key==='no'?paS.dir*ord(a,b):paS.key==='name'?paS.dir*a.name.localeCompare(b.name,'ko'):paS.dir*(a[paS.key]-b[paS.key])||ord(a,b));
  R.forEach(s=>{const on=paS.open===s.p,r=el('tr','pa-stu'+(on?' on':''));r.append(el('td',null,who(s)),el('td','pa-nm',s.name||'—'),el('td','r',fmt(s.earn)),el('td','r'+(s.spent?'':' z'),fmt(s.spent)),el('td','r bal',fmt(s.bal)),el('td',null,on?'▾':'▸'));r.addEventListener('click',()=>{paS.open=on?null:s.p;body()});tb.append(r);if(on)tb.append(detail(s))});
  if(!R.length){const r=el('tr'),d=el('td',null,'찾는 학생이 없어요.');d.colSpan=6;r.append(d);tb.append(r)}};
 /* 학생 한 명: 주마다 모은 점수와 쓴 점수를 최근부터 */
 const detail=s=>{const r=el('tr','pa-det'),d=el('td'),L=el('div','pa-log'),A=[];d.colSpan=6;d.append(fixForm(s));const md=n=>iso(n).slice(5).replace('-','/');
  s.t.weeks.forEach((v,m)=>{const n=v.a+v.l+v.c;if(n)A.push([m,md(Math.max(m,s.t.yS))+' ~ '+md(m+6),[v.a&&'출석 '+v.a+'점',v.l&&'대출 '+v.l+'점',v.c&&'연체 없음 '+v.c+'점'].filter(Boolean).join(' · '),n])});
  s.t.coupons.filter(c=>c.st!=='cancel').forEach(c=>A.push([day(c.at)+.5,md(day(c.at)),c.label+(c.st==='wait'?' (처리 전)':''),-c.cost]));
  s.t.adj.forEach(j=>A.push([day(j.at)+.6,md(day(j.at)),'점수 고침 · '+j.why,j.n,j]));
  A.sort((a,b)=>b[0]-a[0]).forEach(([,w,x,n,j])=>{const e=el('div',n<0?'use':''),m=el('span',null,x);if(j){const u=el('button','pa-undo','고침 취소');u.type='button';u.addEventListener('click',()=>{if(confirm('이 점수 고침을 취소할까요?'))paEdit(Y=>{Y.adj=(Y.adj||[]).filter(q=>q.id!==j.id)})});m.append(u)}e.append(el('em',null,w),m,el('b',null,(n<0?'−':'+')+Math.abs(n)+'점'));L.append(e)});if(!A.length)L.append(el('div',null,'아직 모은 점수가 없어요.'));d.append(L);r.append(d);return r};
 /* 점수 고치기: 더하기·빼기 + 점수 + 이유 */
 const fixForm=s=>{const w=el('div','pa-fix');if(!s.code){w.append(el('span',null,'대출증 번호를 찾지 못해 점수를 고칠 수 없어요. 이용자 목록을 다시 넣어 주세요.'));return w}
  const op=el('button','pa-open','점수 고치기');op.type='button';w.append(op);op.addEventListener('click',()=>{w.replaceChildren();const sg=el('select'),n=el('input'),y=el('input'),ok=el('button','ok','저장'),no=el('button',null,'닫기'),m=el('span','pa-err');[['1','더하기'],['-1','빼기']].forEach(([v,t])=>{const o=el('option',null,t);o.value=v;sg.append(o)});sg.setAttribute('aria-label','더하기 또는 빼기');n.type='number';n.min='1';n.max='200';n.value='1';n.setAttribute('aria-label','점수');y.type='text';y.maxLength=40;y.placeholder='이유 (예: 출석 빠짐)';y.setAttribute('aria-label','이유');ok.type=no.type='button';
   const save=()=>{const v=Math.round(+n.value);if(!(v>=1&&v<=200)){m.textContent='점수는 1~200으로 적어 주세요.';n.focus();return}if(!y.value.trim()){m.textContent='이유를 적어 주세요.';y.focus();return}paEdit(Y=>{Y.adj=Y.adj||[];Y.adj.push({id:1+Y.adj.reduce((a,j)=>Math.max(a,j.id),0),code:s.code,n:v*+sg.value,why:y.value.trim(),at:localDate()})})};
   ok.addEventListener('click',save);y.addEventListener('keydown',ev=>{if(ev.key==='Enter'&&!ev.isComposing){ev.preventDefault();save()}});no.addEventListener('click',()=>w.replaceWith(fixForm(s)));w.append(sg,n,el('span',null,'점'),y,ok,no,m);y.focus()});return w};
 const logBody=(h,tb)=>{['날짜','구매 번호','학생','쓴 곳','점수','상태'].forEach((l,i)=>{const e=el('th',i>3?'r':'');e.append(el('span',null,l));h.append(e)});
  const td=day(localDate()),from=paS.period==='month'?localDate().slice(0,8)+'01':paS.period==='week'?iso(td-((td+3)%7)):'';
  const R=list.filter(c=>c.at>=from&&(!paS.kind||c.kind===paS.kind)).sort((a,b)=>(b.st==='wait')-(a.st==='wait')||b.n-a.n);
  R.forEach(c=>{const s=byCode.get(c.code),r=el('tr',c.st),w=el('td');w.append(document.createTextNode(s?who(s)+' ':c.cls+' '),el('span','pa-nm',s?s.name:''));r.append(el('td',null,c.at.slice(5).replace('-','/')),el('td',null,c.n+'번'),w,el('td',null,c.label),el('td','r',c.cost+'점'));const e=el('td','r');
   if(c.st==='wait'){const a=el('div','pa-act'),ok=el('button','ok','사용함'),no=el('button',null,'취소');ok.type=no.type='button';const set=f=>paEdit(Y=>{const q=Y.list.find(q=>q.n===c.n);if(q)f(q)});ok.addEventListener('click',()=>set(q=>{q.st='used';q.usedAt=localDate()}));no.addEventListener('click',()=>{if(!confirm('구매 번호 '+c.n+'번을 취소하고 포인트를 돌려줄까요?'))return;set(q=>{q.st='cancel'})});a.append(ok,no);e.append(a)}else{e.append(el('span','pa-st '+c.st,c.st==='used'?'사용함':'취소'));if(c.st==='used'){const u=el('button','pa-undo','되돌리기');u.type='button';u.addEventListener('click',()=>paEdit(Y=>{const q=Y.list.find(q=>q.n===c.n);if(q){q.st='wait';delete q.usedAt}}));e.append(u)}}r.append(e);tb.append(r)});
  if(!R.length){const r=el('tr'),d=el('td',null,'이 기간에 쓴 내역이 없어요.');d.colSpan=6;r.append(d);tb.append(r)}
  wrap.append(el('p','pa-foot','연체 풀기는 DLS에서 연체 날수를 확인한 뒤 사용함을 눌러 주세요. 취소하면 포인트가 학생에게 돌아가요. 사용함을 잘못 눌렀으면 되돌리기를 누르고 다시 처리해 주세요.'))};
 body();if(scr)scr.scrollTop=top}
function ptsTab(){const b=document.querySelector('[data-at="pts"]');if(b)b.hidden=!ptsOn()}
function admReorg(){const q=(s,r=document)=>r.querySelector(s),qa=(s,r=document)=>[...r.querySelectorAll(s)],sec=t=>q('[data-atp="'+t+'"]');
 const data=sec('data'),stats=sec('stats'),stu=sec('stu'),att=sec('att'),set=sec('set'),tabs=q('.admin-tabs');if(!data||!set||!tabs||q('[data-atp="kids"]'))return;
 const fold=(title,key,nodes,open)=>{const d=document.createElement('details');d.className='fold';if(open)d.open=true;const s=document.createElement('summary');s.append(el('span','fold-t',title));const sm=el('small','fold-s','');s.append(sm);if(key)admSum.set(key,sm);const b=el('div','fold-body');nodes.forEach(n=>n&&b.append(n));d.append(s,b);return d};
 const wrap=(box,key,open)=>{if(!box)return null;const h=q(':scope > b',box);const t=h?h.textContent.trim():'';if(h)h.remove();return fold(t,key,[box],open)};
 const byTitle=(list,t)=>list.find(b=>{const h=q(':scope > b',b);return h&&h.textContent.includes(t)});
 const grp=t=>el('div','grp-h',t);
 /* 📥 매주 할 일 (data 칸을 그대로 씀) */
 const rows=qa(':scope > .admin-row',data),move=q(':scope > .move-row',data),r1=rows.find(r=>r.contains($('admin-loans'))),others=rows.filter(r=>r!==move&&r!==r1);
 const checks=qa(':scope > label.admin-check',data),acts=q(':scope > .lucky-actions',data),report=q(':scope > .report-box',data);
 const hero=el('div','week-hero');hero.append(el('h4',null,'📥 금요일: 대출 기록 넣기'),el('p',null,'DLS에서 내려받은 대출·반납 파일을 고르면 자동으로 변환하고 저장해요. (이용자 목록은 한 번 넣으면 기억해요)'));if(r1)hero.append(r1);
 data.replaceChildren(hero);if(acts)data.append(acts);data.append(fold('가끔 하는 것','week-more',[...others,move].filter(Boolean)));admSum.get('week-more').textContent='이용자 목록 · 장서 목록 · 학기 · 학급 인원 · 뽑기 제외 · 예전 PC 자료';
 /* 🧒 학생 (새 칸) */
 const kids=document.createElement('section');kids.className='admin-tab';kids.dataset.atp='kids';kids.hidden=true;q('.admin-body').append(kids);
 const stuBox=el('div','stu-wrap');if(stu)[...stu.childNodes].forEach(n=>stuBox.append(n));
 {const pt=document.createElement('section');pt.className='admin-tab';pt.dataset.atp='pts';pt.hidden=true;const pb=el('div');pb.id='pa-box';pt.append(pb);q('.admin-body').append(pt);}
 kids.append(wrap(q('.crown-admin',att),'crown'),fold('🔎 학생 기록 찾기','stu',[stuBox]),wrap(q('.like-box',stats),'like'));
 admSum.get('stu').textContent='반·번호로 출석·배지·대출 보기';
 /* 📊 통계·리포트 */
 if(report)stats.append(fold('📄 담임용 학급 리포트 (A4 인쇄)','',[report]));
 /* ⚙️ 설정: 운영 · 화면 · 관리 */
 const boxes=qa(':scope > .report-box',set),attBoxes=qa(':scope > .report-box',att);
 const inBox=el('div','report-box');inBox.append(el('b',null,'🖐 대출증 입력 · 책 위치'));checks.forEach(c=>inBox.append(c));
 set.replaceChildren(grp('운영'),wrap(byTitle(boxes,'수업 시간 잠금'),'lock'),wrap(byTitle(boxes,'방학 도전 과제'),'vac'),wrap(byTitle(boxes,'함께 읽기 목표'),'goal'),wrap(byTitle(boxes,'포인트 제도'),'ptsOn'),wrap(byTitle(boxes,'처음 화면 아래 긴 칸'),'hw'),
  grp('화면'),wrap(byTitle(boxes,'화면 선명하게'),'hc'),wrap(byTitle(boxes,'검색 PC 화면'),''),wrap(inBox,'input'),
  grp('관리'),wrap(byTitle(boxes,'교사용 화면 비밀번호'),'pin'),wrap(byTitle(boxes,'테스트 대출증'),'test'),wrap(q('.bk-box',att),'bk'),wrap(byTitle(attBoxes,'출석 기록'),'att'));
 if(att)att.remove();if(stu)stu.remove();
 /* 탭 버튼 */
 const L=[['data','📥 매주 할 일'],['kids','🧒 학생'],['pts','🪙 포인트'],['news','📢 소식·포스터'],['stats','📊 통계·리포트'],['set','⚙️ 설정']];tabs.replaceChildren();
 L.forEach(([t,l])=>{const b=el('button',null,l);b.type='button';b.dataset.at=t;b.setAttribute('aria-selected','false');b.addEventListener('click',()=>adminTab(t));tabs.append(b)})}
function admSummary(){const S=(k,t,on)=>{const e=admSum.get(k);if(!e)return;e.textContent=t;e.classList.toggle('on',!!on)};
 try{const on=$('lock-on')&&$('lock-on').checked;const days=[...document.querySelectorAll('#lock-days input:checked')].map(i=>(i.closest('label')||i.parentNode).textContent.trim()).join('');S('lock',on?'켜짐'+(days?' · '+days:''):'꺼짐',on)}catch(e){}
 S('vac','1~2월 자동');
 try{const g=JSON.parse(localStorage.getItem('bookstory_goal_v1')||'null');S('goal',g&&(g.year||g.sem)?'학기 '+fmt(g.sem||0)+'권 · 학년도 '+fmt(g.year||0)+'권':'기본값')}catch(e){S('goal','')}
 try{S('ptsOn',ptsOn()?'켜짐':'꺼짐',ptsOn())}catch(e){}
 try{const h=$('hw-mode');S('hw',h?h.options[h.selectedIndex].text.replace(/\s*\(.*\)/,''):'')}catch(e){}
 const hc=document.documentElement.classList.contains('hc');S('hc',hc?'켜짐':'꺼짐',hc);
 S('input',[($('admin-scan')&&$('admin-scan').checked)?'바코드만 받기':'',($('admin-loc')&&$('admin-loc').checked)?'책 위치 켜짐':''].filter(Boolean).join(' · ')||'기본');
 S('pin',D.adminHash?'설정됨':'없음');
 try{const c=localStorage.getItem('bookstory_testcard_v1');S('test','TEST0000'+(c?' · '+c:''))}catch(e){}
 try{const s=bkState();S('bk',s&&s.at?'마지막 '+localDate(new Date(s.at)).slice(5).replace('-','/'):'폴더 확인 필요',false)}catch(e){S('bk','')}
 S('att','CSV 내려받기 · 불러오기');
 try{const n=Object.keys(crownLoad()).length;S('crown','인증 '+n+'명')}catch(e){}
 try{const lk=likeTop(999).length;S('like','공개 중 '+lk+'권')}catch(e){}}
admReorg();
function mineMsgTemp(t){const e=$('like-note');if(!e)return;e.textContent=t;e.hidden=false;clearTimeout(e._t);e._t=setTimeout(()=>e.hidden=true,3500)}

