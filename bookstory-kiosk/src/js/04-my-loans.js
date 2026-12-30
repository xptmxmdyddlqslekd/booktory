/* 내 대출 기록
   - D.cards: { 해시값: 학생번호 }  (대출증번호는 파일에 그대로 넣지 않고 cardSalt+번호를 해시해서 저장)
   - D.scanOnly: true면 바코드 리더기로 찍은 입력만 받음(손으로 친 번호는 거절)
   - 연체: events 각 기록의 6번째 값(연체 일수)이 있으면 표시 */
function cyrb53(str,seed=0){let h1=0xdeadbeef^seed,h2=0x41c6ce57^seed;for(let i=0,ch;i<str.length;i++){ch=str.charCodeAt(i);h1=Math.imul(h1^ch,2654435761);h2=Math.imul(h2^ch,1597334677)}h1=Math.imul(h1^(h1>>>16),2246822507);h1^=Math.imul(h2^(h2>>>13),3266489909);h2=Math.imul(h2^(h2>>>16),2246822507);h2^=Math.imul(h1^(h1>>>13),3266489909);return (4294967296*(2097151&h2)+(h1>>>0)).toString(16)}
const mine=$('mine'),cardMap=D.cards||{},hasOverdue=D.events.some(r=>r.length>5);let mineIdle,inputTimes=[];
const isFast=t=>t.length<2||(t[t.length-1]-t[0])/(t.length-1)<=60;
const WD=['일','월','화','수','목','금','토'];
function dateLabel(n){const d=new Date(n*DAY);return d.getUTCFullYear()+'.'+(d.getUTCMonth()+1)+'.'+d.getUTCDate()+'('+WD[d.getUTCDay()]+')'}
function mineMsg(text){$('mine-msg').textContent=text}
function resetMine(){$('mine-scan').hidden=false;$('mine-result').hidden=true;clear('mine-stats');clear('mine-list');$('mine-who').textContent='';$('mine-input').value='';inputTimes=[];if(typeof mineBuf!=='undefined')mineBuf='';mineMsg('')}
function openMine(){if(news.open)news.close();if(lucky.open)lucky.close();hideTip();hideAttract();resetMine();if(locked()){$('mine-input').disabled=true;lockMsg()}if(!mine.open)mine.showModal();$('mine-input').focus();wake()}
let fails=0,lockUntil=0,lockTimer=null;
const locked=()=>Date.now()<lockUntil,lockLeft=()=>Math.ceil((lockUntil-Date.now())/1000);
function lockMsg(){mineMsg('3번 연속 찾지 못했어요. '+lockLeft()+'초 뒤에 다시 찍어 주세요.')}
function startLock(){lockUntil=Date.now()+30000;fails=0;$('mine-input').disabled=true;lockMsg();clearInterval(lockTimer);lockTimer=setInterval(()=>{if(locked()){if(mine.open)lockMsg();return}clearInterval(lockTimer);$('mine-input').disabled=false;mineMsg('');if(mine.open&&!$('mine-scan').hidden)$('mine-input').focus()},500)}
function fail(text){fails++;if(fails>=3){startLock();return}mineMsg(text);$('mine-input').focus()}
function lookup(code,fast){code=String(code).trim().toUpperCase();$('mine-input').value='';inputTimes=[];if(!code)return;if(isTestCard(code)){testOpen(code);return}try{actMigrate(code)}catch(e){}if(cardMap[cyrb53((D.cardSalt||'')+code)]===undefined&&(regFind(code)!==undefined||/^[A-Z]{0,3}\d{6,}$/.test(code))){lastScan=code;mine.close();openBook(regFind(code));return}if(locked()){lockMsg();return}if(D.scanOnly&&!fast){fail('대출증 바코드를 리더기로 찍어 주세요. 번호를 손으로 입력할 수는 없어요.');return}const p=cardMap[cyrb53((D.cardSalt||'')+code)];if(p===undefined&&STALE_SY){mineMsg('새 학년 명단을 준비하고 있어요. 며칠 뒤에 다시 찍어 주세요.');$('mine-input').focus();return}if(p===undefined){fail(Object.keys(cardMap).length?'기록을 찾을 수 없어요. 사서 선생님께 물어보세요.':'이 검색 PC에 아직 학생 명단이 없어요. 사서 선생님께 알려 주세요.');return}fails=0;showMine(p,code)}
function volOf(title,series){const m=String(title).slice(series.length).match(/^\.\s*\[?(\d+)/);return m?+m[1]:null}
let mineDedup=false;
function showMine(p,code){mineDedup=false;mineMsg('');useLog('checkin');const likedSeen=new Set();const rows=D.events.filter(r=>r[2]===p).map(r=>[r[0],r[1],r[2],r[3],r[4],r[5],r.length>6?(r[6]>=0?origin+r[6]:false):undefined]).concat((D.hist||[]).filter(h=>h[1]===p).map(h=>[h[0],0,p,h[2],h[3],h[4],h[5]!=null?origin+h[5]:false])).sort((a,b)=>b[0]-a[0]||b[1]-a[1]);const first=rows.length?origin+rows[rows.length-1][0]:origin;$('mine-scan').hidden=true;$('mine-result').hidden=false;mineTab('badge');showStamp(code);renderBadges(p,code,rows);
 $('mine-who').textContent='대출증 ****'+code.slice(-4)+(STALE_SY?'':' · '+className(D.pupils[p]))+' · '+iso(first).replaceAll('-','.')+' ~ '+iso(last).replaceAll('-','.')+' 기록';
 const stats=clear('mine-stats');function stat(label,node,cls){const e=el('div','mine-stat'+(cls?' '+cls:''));e.append(el('span',null,label),node);stats.append(e)}
 stat('지금까지 빌린 책',countNode(rows.length,'권'),'main');{const yS=day(SY_TODAY+'-03-01')-origin;if(rows.some(r=>r[0]<yS))stat('올해 빌린 책',countNode(rows.filter(r=>r[0]>=yS).length,'권'))};stat(monthName(last)+'에 빌린 책',countNode(rows.filter(r=>origin+r[0]>=monthStart(last)).length,'권'));
 if(hasOverdue){const ontime=rows.filter(r=>typeof r[6]==='number'&&!(r[5]>0)&&r[6]!==origin+r[0]).length,od=rows.filter(r=>r[5]>0).length;stat('제때 반납',countNode(ontime,'번'),'good');if(!od)stat('연체',countNode(0,'번'),'');else{/* 연체 칸: 누르면 횟수 ↔ 총 일수(반납한 책의 연체 일수 합) 전환 */const odDays=rows.reduce((s,r)=>s+(r[5]>0?r[5]:0),0),c=el('button','mine-stat warn od-toggle');let dayMode=false;c.type='button';const paint=()=>c.replaceChildren(el('span',null,dayMode?'총 연체 일수':'연체 횟수'),countNode(dayMode?odDays:od,dayMode?'일':'번'),el('em','od-sw',dayMode?'⇄ 횟수 보기':'⇄ 일수 보기'));c.addEventListener('click',()=>{dayMode=!dayMode;paint()});paint();stats.append(c)}}
 /* 책장 탐험 지도 */
 const subj=Array(10).fill(0);rows.forEach(r=>{if(r[4]>=0)subj[r[4]]++});const visited=subj.filter(n=>n>0).length,map=clear('mine-map');
 $('mine-map-title').textContent='책장 탐험 지도 · '+visited+'/10';
 subj.forEach((n,i)=>{const c=el('button','map-cell k'+i+(n?' on':''));c.type='button';c.append(el('b',null,i+'00'),el('span',null,D.subjects[i][0]),el('small',null,n?n+'권':'책 뽑기'));c.setAttribute('aria-label',i+'00 '+D.subjects[i][0]+' '+(n?n+'권 읽었어요':'아직 안 가 본 책장, 누르면 책을 뽑아 줘요'));c.addEventListener('click',()=>{mine.close();openLucky({subj:i})});map.append(c)});
 $('mine-map-hint').textContent=visited===10?'모든 책장을 탐험했어요! 대단해요.':'색이 없는 책장을 누르면 그 주제의 책을 뽑아 줘요.';
 /* 다음 권 */
 const read=new Set(rows.map(r=>r[3])),seen=new Map();rows.forEach(r=>{const s=D.books[r[3]][2];if(!s)return;const v=volOf(D.books[r[3]][0],s);if(!seen.has(s))seen.set(s,v||0);else if(v>seen.get(s))seen.set(s,v)});
 const next=[];seen.forEach((maxV,s)=>{let best=null;D.books.forEach((b,i)=>{if(b[2]!==s||read.has(i)||!okBook(i))return;const v=volOf(b[0],s);if(v!=null&&v>maxV&&(!best||v<best.v))best={i,v}});if(best&&next.length<3)next.push(best.i)});
 $('mine-next-box').hidden=!next.length;const nx=clear('mine-next');next.forEach(i=>{const b=D.books[i],li=el('li');li.append(el('span','mine-title',b[0]));if(b[1]>=0)li.append(el('span','mine-kdc',b[1]+'00 '+D.subjects[b[1]][0]+' 책장'));nx.append(li)});
 /* 목록 (같은 책 한 번만 보기 가능) */
 const likeOk=new Set(rows.filter(r=>typeof r[6]==='number'&&r[6]!==origin+r[0]&&okBook(r[3])).map(r=>D.books[r[3]][0]));const cnt=new Map();rows.forEach(r=>{const t=D.books[r[3]][0];cnt.set(t,(cnt.get(t)||0)+1)});const uniq=cnt.size,dupN=rows.length-uniq;
 const dbox=clear('mine-dedup');if(dupN>0){const lab=el('label','dedup-toggle'),cb=document.createElement('input');cb.type='checkbox';cb.checked=mineDedup;cb.addEventListener('change',()=>{mineDedup=cb.checked;drawList()});lab.append(cb,el('span',null,'같은 책은 한 번만 보기'));dbox.append(lab,el('span','dedup-info','다시 빌린 기록 '+dupN+'번 · 서로 다른 책 '+uniq+'권'))}
 /* 학년도 탭(3월~이듬해 2월) */
 const syOf=r=>{const d=new Date((origin+r[0])*DAY);return d.getUTCMonth()<2?d.getUTCFullYear()-1:d.getUTCFullYear()};const years=[...new Set(rows.map(syOf))].sort((a,b)=>b-a);let curY=years[0];
 const ybox=clear('mine-years');if(years.length>1)years.forEach(y=>{const bt=el('button');bt.type='button';bt.setAttribute('role','tab');bt.append(document.createTextNode(y+'학년도'),el('small',null,rows.filter(r=>syOf(r)===y).length+'권'));bt.setAttribute('aria-selected',String(y===curY));bt.addEventListener('click',()=>{curY=y;ybox.querySelectorAll('button').forEach(x=>x.setAttribute('aria-selected',String(x===bt)));drawList();$('mine-list').scrollIntoView({block:'nearest'})});ybox.append(bt)});
 const drawList=()=>{const list=clear('mine-list'),seen=new Set(),likedSeen=new Set(),yRows=years.length>1?rows.filter(r=>syOf(r)===curY):rows,show=mineDedup?yRows.filter(r=>{const t=D.books[r[3]][0];if(seen.has(t))return false;seen.add(t);return true}):yRows;
  if(!show.length){empty(list,'아직 대출 기록이 없어요.')}let mkey=null;show.forEach(r=>{const date=origin+r[0],key=iso(date).slice(0,7);if(key!==mkey){mkey=key;const n=show.filter(x=>iso(origin+x[0]).slice(0,7)===key).length;list.append(el('li','mine-month',new Date(date*DAY).getUTCFullYear()+'년 '+monthName(date)+' · '+n+'권'))}const b=D.books[r[3]],li=el('li','mine-book');const ret=typeof r[6]==='number'?el('span','mine-ret',dateLabel(r[6]).replace(/\(.\)/,'')+' 반납'):el('span','mine-ret');const tt=el('span','mine-title',b[0]);if(mineDedup&&cnt.get(b[0])>1)tt.append(el('span','mine-again',cnt.get(b[0])+'번 빌림'));li.append(el('span','mine-date',dateLabel(date)),tt,ret);
   if(likeOk.has(b[0])&&!likedSeen.has(b[0])){likedSeen.add(b[0]);const lb=likeButton(code,b[0]);if(lb)li.append(lb)}else li.append(el('span'));const tag=el('span','mine-tags');if(r[4]>=0){const kc=el('span','mine-kdc k'+r[4],r[4]+'00');kc.title=D.subjects[r[4]][0];tag.append(kc)}if(r[5]>0)tt.append(el('span','mine-late','연체 '+r[5]+'일'));if(typeof r[6]==='number'&&r[6]===origin+r[0])tt.append(el('span','mine-same','당일 반납'));li.append(tag);list.append(li)});
  const main=$('mine-stats').querySelector('.mine-stat.main');if(main){main.querySelector('span').textContent=mineDedup?'지금까지 읽은 책 (중복 빼고)':'지금까지 빌린 책';main.querySelector('strong').replaceChildren(document.createTextNode(fmt(mineDedup?uniq:rows.length)),el('small',null,'권'))}};
 drawList();
 $('mine-done').focus({preventScroll:true});$('mine-result').scrollTop=0;
 try{ptsRender(p,code)}catch(e){console.error(e)}
}
