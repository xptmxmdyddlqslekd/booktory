/* 도전 과제 배지: 보이는 배지 10개 + 히든 배지 10개 (받으면 나타남) */
const BADGE_KEY='bookstory_badges_v1',badgeDlg=$('badge-dlg');
const BADGES=[
 {id:'att',icon:'🔥',name:'연속 출석',u:'일',goals:[3,5,10],how:'도서관 문을 연 날, 빠지지 않고 연속으로 출석하기',v:c=>c.attBest},
 {id:'month',icon:'📅',name:'이달의 단골',u:'번',goals:[5,10,15],how:'한 달 동안 출석 체크하기',v:c=>c.attMonthBest},
 {id:'weekly',icon:'📚',name:'꾸준한 독서가',u:'주',goals:[2,4,8],how:'매주 1권 이상, 몇 주 연속으로 빌리기',v:c=>c.weekBest},
 {id:'tower',icon:'🏔️',name:'책 탑 쌓기',u:'권',goals:[10,30,50,100],how:'지금까지 빌린 책 모두 세기',v:c=>c.total},
 {id:'explore',icon:'🧭',name:'책장 탐험가',u:'개 주제',goals:[5,7,10],how:'000~900 중 서로 다른 주제의 책 빌리기',v:c=>c.subjects},
 {id:'nonfic',icon:'🌈',name:'이야기 밖으로',u:'권',goals:[10,20,30],how:'문학(800)이 아닌 책 빌리기',v:c=>c.nonfic},
 {id:'series',icon:'📖',name:'시리즈 정주행',u:'권',goals:[3,5,10],how:'한 시리즈의 책을 여러 권 빌리기',v:c=>c.seriesMax},
 {id:'first',icon:'🥇',name:'첫 번째 독자',u:'번',goals:[1,3,5],how:'올해 그 책을 우리 학교에서 가장 먼저 빌리기',v:c=>c.first},
 {id:'rare',icon:'💎',name:'숨은 책 발견',u:'권',goals:[3,5,10],how:'올해 3번 이하로 대출된 책 빌리기',v:c=>c.rare},
 {id:'promise',icon:'🤝',name:'약속 지킴이',u:'번',goals:[5,10,20],how:'연체 없이 연속으로 제때 반납하기',v:c=>c.ontimeBest},
 {id:'morning',hidden:1,icon:'🌅',name:'아침 독서가',u:'번',goals:[5,10,20],how:'아침 8시대에 출석 체크하기',v:c=>c.morning},
 {id:'firststep',hidden:1,icon:'👣',name:'첫 발걸음',u:'번',goals:[1],how:'처음으로 출석 체크하기',v:c=>c.attDays},
 {id:'binge',hidden:1,icon:'⚡',name:'이달의 열독',u:'권',goals:[5,10,15],how:'한 달 동안 책 빌리기',v:c=>c.monthMax},
 {id:'s4',hidden:1,icon:'🔬',name:'꼬마 과학자',u:'권',goals:[3,5,10],how:'400 자연과학 책 빌리기',v:c=>c.subj[4]},
 {id:'s9',hidden:1,icon:'🏛️',name:'역사 탐험가',u:'권',goals:[3,5,10],how:'900 역사 책 빌리기',v:c=>c.subj[9]},
 {id:'s1',hidden:1,icon:'🤔',name:'생각하는 철학자',u:'권',goals:[1,3,5],how:'100 철학 책 빌리기',v:c=>c.subj[1]},
 {id:'s6',hidden:1,icon:'🎨',name:'꼬마 예술가',u:'권',goals:[3,5,10],how:'600 예술 책 빌리기',v:c=>c.subj[6]},
 {id:'s7',hidden:1,icon:'🗣️',name:'말글 박사',u:'권',goals:[3,5,10],how:'700 언어 책 빌리기',v:c=>c.subj[7]},
 {id:'s5',hidden:1,icon:'🔧',name:'꼬마 발명가',u:'권',goals:[3,5,10],how:'500 기술과학 책 빌리기',v:c=>c.subj[5]},
 {id:'clean',hidden:1,icon:'✨',name:'깔끔한 학기',u:'학기',goals:[1,2],how:'한 학기 동안 15권 이상 빌리고 연체 0번 (빌린 날 바로 반납한 책은 세지 않아요 · 3월에 새로 시작)',v:c=>c.cleanTerms},
 {id:'vacdone',special:1,icon:'🎖️',name:'겨울방학 완주',u:'번',goals:[1],how:'겨울방학 도전 과제를 4개 이상 해낸 친구가 3월에 받는 스페셜 배지예요.',v:c=>c.vacDone},
 {id:'beta',special:1,icon:'🧪',name:'12월 시범 탐험대',u:'번',goals:[1,5,10],how:'2026년 12월 시범 운영 기간에 출석 체크하기 (12월에만 받을 수 있어요)',v:c=>c.betaDays}];
const BETA_LIVE=localDate()<'2027-01-01';if(!BETA_LIVE){const b=BADGES.find(x=>x.id==='beta');b.name='베타 테스터';b.how='2026년 12월 시범 운영 때 출석 체크에 참여한 친구만 받은 스페셜 배지예요.'}
const CLEAN_MIN=15;
/* 독서교실처럼 신청한 친구만 오는 날: 못 온 친구의 연속 출석이 끊기지 않게 함 */
const ATT_SKIP=new Set(['2027-01-04','2027-01-05']);
let firstBy=null;const sameDayLoan=r=>typeof r[6]==='number'&&r[6]===origin+r[0];const wk=d=>Math.floor((d+3)/7);
function badgeStats(p,code,rows){const sameN=rows.filter(sameDayLoan).length,rowsIn=rows;rows=rows.filter(r=>!sameDayLoan(r));const allRows=rows;if(BADGE_FROM){const f=day(BADGE_FROM);rows=rows.filter(r=>origin+r[0]>=f)}const o=attLoad()||{},open=Object.keys(o).filter(d=>Object.keys(o[d]).length&&(!BADGE_FROM||d>=BADGE_FROM)&&(!ATT_SKIP.has(d)||o[d][code])).sort(),mine=open.filter(d=>o[d][code]);
 let best=0,cur=0;open.forEach(d=>{if(o[d][code]){cur++;best=Math.max(best,cur)}else cur=0});
 const perMonth={};mine.forEach(d=>{perMonth[d.slice(0,7)]=(perMonth[d.slice(0,7)]||0)+1});
 const subj=Array(10).fill(0);rows.forEach(r=>{if(r[4]>=0)subj[r[4]]++});
 const ser=new Map();rows.forEach(r=>{const s=D.books[r[3]][2];if(s){if(!ser.has(s))ser.set(s,new Set());ser.get(s).add(r[3])}});
 const cy=rows.filter(r=>r[0]>=0),active=[...new Set(D.events.map(r=>wk(origin+r[0])))].sort((a,b)=>a-b),myW=new Set(cy.map(r=>wk(origin+r[0])));let wb=0,wc=0;active.forEach(w=>{if(myW.has(w)){wc++;wb=Math.max(wb,wc)}else wc=0});
 if(!firstBy){firstBy=new Map();D.events.forEach(r=>{if(r.length>6&&r[6]===r[0])return;const f=firstBy.get(r[3]);if(!f||r[0]<f[0]||(r[0]===f[0]&&r[1]<f[1]))firstBy.set(r[3],r)})}
 const first=new Set(cy.filter(r=>firstBy.get(r[3])&&firstBy.get(r[3])[2]===p).map(r=>r[3])).size,rare=new Set(cy.filter(r=>loans[r[3]]<=3).map(r=>r[3])).size;
 let ob=0,oc=0;[...rows].sort((a,b)=>a[0]-b[0]).forEach(r=>{if(r[5]>0)oc=0;else if(typeof r[6]==='number'){oc++;ob=Math.max(ob,oc)}});
 const pm={};rows.forEach(r=>{const k=iso(origin+r[0]).slice(0,7);pm[k]=(pm[k]||0)+1});
 let clean=0;terms.forEach(t=>{if(t.to>last)return;const tr=cy.filter(r=>origin+r[0]>=t.from&&origin+r[0]<=t.to);if(tr.length>=CLEAN_MIN&&!tr.some(r=>r[5]>0))clean++});const termRec=cleanTermRecords(allRows);
 let attCur=0;for(let i=open.length-1;i>=0;i--){if(o[open[i]][code])attCur++;else break}
 return {attBest:best,attCur,attMonthBest:Math.max(0,...Object.values(perMonth)),attDays:mine.length,morning:mine.filter(d=>String(o[d][code]).startsWith('08')).length,total:rows.length,subj,subjects:subj.filter(n=>n>0).length,nonfic:rows.filter(r=>r[4]>=0&&r[4]!==8).length,seriesMax:Math.max(0,...[...ser.values()].map(s=>s.size)),weekBest:wb,first,rare,ontimeBest:ob,monthMax:Math.max(0,...Object.values(pm)),cleanTerms:clean,termRec,betaDays:Object.keys(o).filter(d=>d.startsWith('2026-12')&&o[d][code]).length,vacDone:vacDoneFor(code,rowsIn),sameN}}
/* 깔끔한 학기: 학기별 기록 (올해는 교사가 정한 학기, 지난 학년도는 3.1~7.31 / 8.1~2월 말) */
function cleanTermRecords(rows){const cur=terms||[],sy0=cur.length?new Date(cur[0].from*DAY).getUTCFullYear():null,list=[];let minD=null;
 rows.forEach(r=>{const d=origin+r[0];if(minD===null||d<minD)minD=d});
 if(minD!==null){const d=new Date(minD*DAY);let y=d.getUTCMonth()<2?d.getUTCFullYear()-1:d.getUTCFullYear();const stop=sy0!=null?sy0:new Date(last*DAY).getUTCFullYear();
  for(;y<stop;y++){list.push({label:y+'학년도 1학기',from:day(y+'-03-01'),to:day(y+'-07-31')});list.push({label:y+'학년도 2학기',from:day(y+'-08-01'),to:day((y+1)+'-03-01')-1})}}
 cur.forEach(t=>list.push({label:(sy0?sy0+'학년도 ':'')+t.label,from:t.from,to:t.to,now:true}));
 const out=[];list.forEach(t=>{if(t.from>last)return;const tr=rows.filter(r=>{const d=origin+r[0];return d>=t.from&&d<=t.to}),od=tr.filter(r=>r[5]>0).length,ongoing=t.to>last;if(!tr.length&&!t.now)return;out.push({label:t.label,n:tr.length,od,ongoing,done:!ongoing&&tr.length>=CLEAN_MIN&&!od})});return out}
function termTable(rec,teacher){const box=el('div','term-box');box.append(el('h4',null,'✨ 깔끔한 학기 · 학기별 기록'));const t=el('table','term-tbl');t.innerHTML='<thead><tr><th>학기</th><th>빌린 책</th><th>연체</th><th>결과</th></tr></thead>';const tb=el('tbody');
 rec.slice().reverse().forEach(x=>{const tr=el('tr',x.done?'ok':x.ongoing?'now':null),res=x.done?'✔ 달성':x.ongoing?(x.od?'연체가 있어서 이번 학기는 어려워요':(x.n>=CLEAN_MIN?'15권 채웠어요! 학기 끝까지 연체 없이':'앞으로 '+(CLEAN_MIN-x.n)+'권 더')):'달성 못 함';[x.label+(x.ongoing?' (진행 중)':''),x.n+'권',x.od+'번',res].forEach(v=>tr.append(el('td',null,v)));tb.append(tr)});
 t.append(tb);box.append(t);if(!teacher)box.append(el('p','term-note','한 학기에 15권 이상 빌리고 연체가 0번이면 달성이에요. 빌린 날 바로 반납한 책은 세지 않아요. 배지 단계는 올해 학년도 학기만 세고 3월에 새로 시작해요. (대출 기록은 '+monthName(last)+' 말까지)'));return box}
function badgeTerms(b){let x=$('bd-extra');if(!x){x=el('div');x.id='bd-extra';$('bd-note').after(x)}x.replaceChildren();if(b.id==='clean'&&badgeCur&&badgeCur.termRec&&badgeCur.termRec.length)x.append(termTable(badgeCur.termRec))}
function badgeLoad(){try{return JSON.parse(localStorage.getItem(BADGE_KEY)||'{}')}catch(e){return null}}
function badgeSave(o){try{localStorage.setItem(BADGE_KEY,JSON.stringify(o))}catch(e){}}
let badgeCur=null;
/* 👑 독서로 인증 배지: 사서가 교사 화면에서 대출증을 찍어 직접 줌. 따로 저장해서 학년이 바뀌어도 사라지지 않음 */
const CROWN_KEY='bookstory_dokseoro_v1';
function crownLoad(){try{return JSON.parse(localStorage.getItem(CROWN_KEY)||'{}')||{}}catch(e){return {}}}
function crownSave(o){try{localStorage.setItem(CROWN_KEY,JSON.stringify(o));return true}catch(e){return false}}
const CROWN_CHIPS=[['🪪','모바일 대출증'],['🗂️','내 책장'],['🗓️','예약·연장'],['🙋','희망도서 신청'],['⭐','추천도서'],['✏️','다양한 독후활동']];
function crownChips(cls){const g=el('span','crown-chips'+(cls?' '+cls:''));CROWN_CHIPS.forEach(([i,t])=>g.append(el('span','cchip',i+' '+t)));return g}
function renderCrown(code){const all=crownLoad(),me=all[code],slot=clear('crown-slot'),cele=$('crown-cele');
 const t=el('button','crown-tile '+(me?'got':'locked'));t.type='button';const ico=el('span','crown-ico',me?'👑':'🔒');const txt=el('span','crown-txt');txt.append(el('span','crown-tag','스페셜 배지'),el('strong',null,'독서로 인증'),el('span','crown-sub',me?(String(me.at||'').replaceAll('-','.')+' 인증 · 이제 독서로에서 할 수 있어요'):'부모님과 함께 독서로에 가입하고, 사서 선생님께 대출증 번호를 확인받으면 받을 수 있어요. 받으면 이런 걸 할 수 있어요'),crownChips('sm'));t.append(ico,txt);t.setAttribute('aria-label','독서로 인증 배지 '+(me?'획득':'아직 얻지 못함'));t.addEventListener('click',()=>openCrown(!!me,me));slot.append(t);
 cele.hidden=true;cele.replaceChildren();if(me&&!me.seen){cele.hidden=false;cele.append(el('span','cc-crown','👑'),el('p','cc-title','독서로 인증 완료!'),el('p','cc-text','이제 집에서도 독서로로 할 수 있어요'),crownChips());me.seen=1;crownSave(all);$('mt-new').hidden=false}}
function openCrown(got,me){$('bd-ico').textContent=got?'👑':'🔒';$('bd-ico').className='bd-ico crown'+(got?'':' locked');$('bd-name').textContent='👑 독서로 인증';$('bd-how').textContent=got?'이 배지가 있으면 독서로에서':'이 배지를 받으면 독서로에서';clear('bd-levels');{let ch=$('bd-chips');if(!ch){ch=el('div');ch.id='bd-chips';$('bd-how').after(ch)}ch.hidden=false;ch.replaceChildren(crownChips())}$('bd-state').textContent=got?'획득한 배지예요! ('+String(me.at||'').replaceAll('-','.')+' 인증)':'아직 얻지 못한 배지예요.';$('bd-state').className='bd-state'+(got?' got':'');$('bd-note').textContent=got?'새 학년이 되어도 사라지지 않는 배지예요.':'부모님과 함께 독서로에 가입하고, 사서 선생님께 대출증 번호를 확인받으면 받을 수 있어요.';badgeTerms({id:'crown'});badgeDlg.showModal();$('bd-close').focus()}
{const ci=$('crown-code'),msg=(t,w)=>{const m=$('crown-msg');m.textContent=t;m.className='crown-msg'+(w?' warn':' ok')},count=()=>{$('crown-count').textContent='지금까지 독서로 인증: '+fmt(Object.keys(crownLoad()).length)+'명'},who=code=>{const p=cardMap[cyrb53((D.cardSalt||'')+code)];if(p===undefined)return null;const c=D.classes[D.pupils[p]];return (c?c[0]+'학년 '+c[1]+'반 ':'')+'학생 (대출증 ****'+code.slice(-4)+')'},read=()=>String(deHangul(ci.value)).trim().toUpperCase();
 const act=undo=>{const code=read();ci.value='';ci.focus();if(!code){msg('대출증을 먼저 찍어 주세요.',1);return}const w=who(code);if(!w){msg('⚠ 등록되지 않은 대출증이에요. 이용자 목록에 있는 대출증인지 확인해 주세요.',1);return}const o=crownLoad();
  if(undo){if(!o[code]){msg(w+'은(는) 인증된 적이 없어요.',1);return}if(!confirm(w+'의 독서로 인증을 취소할까요?'))return;delete o[code];crownSave(o);bkSoon();msg('↩ '+w+' 인증을 취소했어요.');count();return}
  if(o[code]){msg(w+'은(는) 이미 '+String(o[code].at).replaceAll('-','.')+'에 인증했어요.',1);return}o[code]={at:localDate(),seen:0};if(!crownSave(o)){msg('⚠ 저장하지 못했어요. 크롬 시크릿 모드인지 확인해 주세요.',1);return}bkSoon();msg('👑 '+w+' 독서로 인증 완료! 다음 출석 체크 때 축하 화면이 나와요.');count()};
 if(ci){ci.addEventListener('keydown',ev=>{if(ev.key==='Enter'||ev.code==='NumpadEnter'){ev.preventDefault();act(false)}});$('crown-ok').addEventListener('click',()=>act(false));$('crown-undo').addEventListener('click',()=>act(true));count()}}
function renderBadges(p,code,rows){const c=badgeStats(p,code,rows);badgeCur=c;const store=badgeLoad(),mineStore=store?(store[code]||{}):null,fresh=[];
 if(c.attCur>=2&&!$('mine-stamp').hidden)$('mine-stamp-text').textContent+=' · 🔥 '+c.attCur+'일 연속!';
 const list=BADGES.map(b=>{const v=b.v(c)||0,lv=b.goals.filter(g=>v>=g).length;const isNew=mineStore&&lv>(mineStore[b.id]||0);if(isNew)fresh.push({b,lv});return {b,v,lv,isNew}});
 if(store){const s={};list.forEach(x=>{if(x.lv)s[x.b.id]=x.lv});store[code]=s;badgeSave(store)}
 const nb=clear('badge-new');nb.hidden=!fresh.length;$('mt-new').hidden=!fresh.length;if(fresh.length){nb.append(el('p','bn-title','🎉 새 배지 '+fresh.length+'개를 받았어요!'));const wrap=el('div','bn-chips');fresh.slice(0,6).forEach(x=>{const c=el('span','bn-chip lv'+Math.min(x.lv,4));c.append(el('span','bn-ico',x.b.icon),el('span','bn-name',x.b.name),el('span','bn-lv',x.b.goals.length>1?x.lv+'단계':'완료'));wrap.append(c)});if(fresh.length>6)wrap.append(el('span','bn-more','+'+(fresh.length-6)+'개 더'));nb.append(wrap)}
 const grid=clear('badge-grid');list.filter(x=>x.b.special?((x.b.id==='beta'&&BETA_LIVE)||x.lv):(!x.b.hidden||x.lv)).forEach(x=>{const t=el('button','badge-tile '+(x.lv?'lv'+Math.min(x.lv,4)+(x.lv===x.b.goals.length?' max':''):'locked'));t.type='button';const ico=el('span','badge-ico',x.b.icon);t.append(ico,el('span','badge-name',x.b.name));const lvl=el('span','badge-lv');if(x.b.goals.length>1)lvl.textContent=x.lv?'★'.repeat(x.lv)+'☆'.repeat(x.b.goals.length-x.lv):(x.v||0)+' / '+x.b.goals[0]+x.b.u;else lvl.textContent=x.lv?'완료':'';t.append(lvl);{const nx=x.b.goals[x.lv||0];if(nx&&typeof nx==='number'&&x.v!=null&&!isNaN(x.v)){const pb=el('span','badge-prog'),f=el('i');f.style.width=Math.min(100,Math.max(0,(x.v||0)/nx*100))+'%';pb.append(f);pb.title=(x.v||0)+' / '+nx+(x.b.u||'');t.append(pb)}}if(x.b.hidden)t.append(el('span','badge-secret','히든 배지'));if(x.b.special)t.append(el('span','badge-secret beta',(x.b.id==='beta'&&BETA_LIVE)?'12월 한정':'스페셜 배지'));if(x.isNew)t.append(el('span','badge-n','N'));t.setAttribute('aria-label',x.b.name+(x.lv?' '+x.lv+'단계 획득':' 아직 얻지 못함'));t.addEventListener('click',()=>openBadge(x));grid.append(t)});
 const hid=BADGES.filter(b=>b.hidden),found=list.filter(x=>x.b.hidden&&x.lv).length;$('badge-hidden').textContent='🔍 히든 배지 '+found+' / '+hid.length+'개 발견'+(found<hid.length?' — 어떤 배지가 더 숨어 있을까요?':' — 모두 찾았어요!');$('badge-update').textContent='📅 출석 배지는 바로바로, 대출·반납 배지는 매주 월요일에 반영돼요. (지금은 '+short(last)+'까지의 대출 기록)';const sn=$('badge-same');sn.hidden=!c.sameN;sn.textContent='빌린 날 바로 반납한 책 '+c.sameN+'권은 도전 과제에 세지 않았어요. 책을 충분히 읽고 반납해 보세요!';
 const cand=list.filter(x=>!x.b.hidden&&(!x.b.special||(x.b.id==='beta'&&BETA_LIVE))&&x.lv<x.b.goals.length).map(x=>({x,need:x.b.goals[x.lv]-x.v,ratio:(x.b.goals[x.lv]-x.v)/x.b.goals[x.lv]})).sort((a,b)=>a.ratio-b.ratio)[0];
 try{renderCrown(code)}catch(e){}renderVac(code,rows);renderPast(code);
 $('badge-next').textContent=cand?'다음 목표 · '+cand.x.b.icon+' '+cand.x.b.name+(cand.x.b.goals.length>1?' '+(cand.x.lv+1)+'단계':'')+'까지 '+cand.need+cand.x.b.u+' 남았어요!':'모든 도전 과제를 끝까지 달성했어요! 대단해요!'}
function openBadge(x){const b=x.b;{const ch=$('bd-chips');if(ch)ch.hidden=true}$('bd-ico').textContent=b.icon;$('bd-ico').className='bd-ico '+(x.lv?'lv'+Math.min(x.lv,4):'locked');$('bd-name').textContent=b.name+(b.hidden?' (히든 배지)':'');$('bd-how').textContent=b.how;const ol=clear('bd-levels');b.goals.forEach((g,i)=>{const li=el('li',x.v>=g?'done':null,(b.goals.length>1?(i+1)+'단계 · ':'')+g+b.u+(x.v>=g?' ✓':''));ol.append(li)});$('bd-state').textContent=(x.lv?'획득한 배지예요!':'아직 얻지 못한 배지예요.')+' 지금 기록: '+(x.v||0)+b.u;$('bd-state').className='bd-state'+(x.lv?' got':'');$('bd-note').textContent=['att','month','morning','firststep','beta','v1','v2','v3'].includes(b.id)?'출석 체크를 하면 바로 반영돼요.':'대출 기록은 매주 월요일에 반영돼요. ('+short(last)+'까지 반영)';badgeTerms(b);badgeDlg.showModal();$('bd-close').focus()}
$('bd-close').addEventListener('click',()=>badgeDlg.close());badgeDlg.addEventListener('click',ev=>{if(ev.target===badgeDlg)badgeDlg.close()});mine.addEventListener('close',()=>{if(badgeDlg.open)badgeDlg.close()});


