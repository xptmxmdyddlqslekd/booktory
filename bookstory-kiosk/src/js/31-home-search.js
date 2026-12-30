/* ===== 첫 화면 검색창: 추천 검색어 · 바코드 구분 · 추천 카드 ===== */
const qIn=$('q-home'),qSug=$('q-sugg'),qReco=$('q-reco'),qBox=$('q-box');
const normQ=s=>String(s||'').toLowerCase().replace(/\s+/g,'');
const shelfOf=i=>{const s=D.books[i][1];return s>=0?s+'00 '+D.subjects[s][0]+' 책장':''};
const ROLE=/\s*(글·그림|글\/그림|글그림|글|그림|지음|지은이|그린이|저|역|옮김|엮음|사진|감수|편저|편|공저|외)\s*$/;
function auNames(i){const x=D.bi&&D.bi[i];if(!x||!x[0])return [];return String(x[0]).split(/[;,]/).map(a=>{a=a.replace(/\(.*?\)|\[.*?\]/g,'').trim();for(let k=0;k<3;k++)a=a.replace(ROLE,'').trim();return a}).filter(a=>a.length>=2&&a.length<=20)}
let qIdx=null;
function qIndex(){if(qIdx)return qIdx;qIdx={books:[],authors:new Map()};D.books.forEach((b,i)=>{if(!okBook(i))return;qIdx.books.push({i,t:normQ(b[0]),s:b[2]||''});auNames(i).forEach(a=>{const e=qIdx.authors.get(a)||{name:a,n:0,k:normQ(a)};e.n++;qIdx.authors.set(a,e)})});return qIdx}
const hiQ=(label,q)=>{const k=label.indexOf(q);return k<0?esc(label):esc(label.slice(0,k))+'<mark>'+esc(q)+'</mark>'+esc(label.slice(k+q.length))};
let qRows=[],qOn=-1;
function qRender(){const raw=qIn.value,q=raw.trim().replace(/[ㄱ-ㅎㅏ-ㅣ]+$/,''),n=normQ(q);if([...n].length<2){qClose();return}
 const X=qIndex(),groups=new Map();
 X.books.forEach(o=>{if(!o.t.includes(n))return;const key=o.s?'S'+o.s:'B'+o.i;let g=groups.get(key);if(!g){g={kind:o.s?'s':'b',label:o.s||D.books[o.i][0],first:o.i,cnt:0,n:0,start:false};groups.set(key,g)}g.cnt++;g.n+=loans[o.i];if(o.t.startsWith(n)||normQ(g.label).startsWith(n))g.start=true});
 const books=[...groups.values()].sort((a,b)=>(b.start-a.start)||(b.n-a.n)||a.label.localeCompare(b.label,'ko')).slice(0,4);
 const aus=[...X.authors.values()].filter(a=>a.k.includes(n)).sort((a,b)=>(b.k.startsWith(n)-a.k.startsWith(n))||(b.n-a.n)).slice(0,2);
 qRows=[];let h='';const row=(ic,bg,label,sub,num,kw,bi)=>{qRows.push(kw);const lb=bi!=null&&locateBook(bi)?'<button type="button" class="sugg-loc" data-bi="'+bi+'">📍 위치</button>':'';return '<div class="sugg-i" data-kw="'+esc(kw)+'">'+lb+'<span class="ic" style="background:'+bg+'">'+ic+'</span><span class="tx"><b>'+hiQ(label,q)+'</b><small>'+esc(sub)+'</small></span>'+(num?'<span class="n">'+num+'</span>':'')+'</div>'};
 if(books.length){h+='<div class="sugg-h">책</div>';books.forEach(g=>{const au=auNames(g.first)[0];h+=g.kind==='s'?row('📚','#eef4ff',g.label,'시리즈 '+g.cnt+'권'+(shelfOf(g.first)?' · '+shelfOf(g.first):''),g.n?YEAR_WORD+' '+g.n+'번':'',g.label,g.first):row('📗','#eaf7ef',g.label,[au,shelfOf(g.first)].filter(Boolean).join(' · '),g.n?YEAR_WORD+' '+g.n+'번':'',searchKeyword(g.label),g.first)})}
 if(aus.length){h+='<div class="sugg-h">작가</div>';aus.forEach(a=>{h+=row('✍️','#fff4e5',a.name,'이 작가의 책 '+a.n+'권','',a.name)})}
 qRows.push(q);h+='<div class="sugg-i sugg-all" data-kw="'+esc(q)+'">🔎 ‘'+esc(q)+'’ 전체 결과 독서로에서 보기 →</div>';
 qSug.innerHTML=h;qOn=-1;qSug.hidden=false;qReco.hidden=true;qBox.classList.add('typing')}
function qClose(){qSug.hidden=true;qSug.innerHTML='';qReco.hidden=false;qBox.classList.remove('typing');qOn=-1}
function qReset(){qIn.value='';qClose();qTimes=[];qBefore=''}
function qGo(kw,typed){if(typed&&window.__bsQlog)window.__bsQlog(kw);const u=window.__bsUrl?window.__bsUrl(kw):D.searchUrl;qReset();if(window.__bsGo)window.__bsGo(u);else location.href=u}
qSug.addEventListener('click',ev=>{const lb=ev.target.closest('.sugg-loc');if(lb){ev.preventDefault();ev.stopPropagation();const bi=+lb.dataset.bi;qReset();qIn.blur();openLocate(null,bi);return}const r=ev.target.closest('.sugg-i');if(r)qGo(r.dataset.kw,true)});
function qMark(){[...qSug.querySelectorAll('.sugg-i')].forEach((r,k)=>r.classList.toggle('on',k===qOn))}
let qTimes=[],qBefore='',qIdleT=null;
function qArm(){clearTimeout(qIdleT);qIdleT=setTimeout(()=>{if(qIn.value){qReset();qIn.blur()}},AUTO_CLOSE)}
qIn.addEventListener('keydown',ev=>{const now=performance.now();qArm();
 if(ev.key==='Enter'||ev.code==='Enter'||ev.code==='NumpadEnter'){ev.preventDefault();
  if(qTimes.length>=4&&isFast(qTimes)){const code=deHangul(qIn.value.slice(qBefore.length))||deHangul(qIn.value);if(code.length>=4&&(cardMap[cyrb53((D.cardSalt||'')+code)]!==undefined||regFind(code)!==undefined||/\d{4,}/.test(code))){qReset();qIn.blur();routeScan(code);return}}
  qTimes=[];{const v=qIn.value.trim();if(LOC&&/^\d{3,6}$/.test(v)&&regFind(v)!==undefined){qReset();qIn.blur();openLocate(v);return}}if(qOn>=0&&qRows[qOn]!=null){qGo(qRows[qOn],true);return}qGo(qIn.value.trim().replace(/[ㄱ-ㅎㅏ-ㅣ]+$/,'').trim(),true);return}
 if(ev.key==='Escape'){ev.preventDefault();qReset();qIn.blur();return}
 if(ev.key==='ArrowDown'||ev.key==='ArrowUp'){if(qSug.hidden)return;ev.preventDefault();const m=qSug.querySelectorAll('.sugg-i').length;qOn=ev.key==='ArrowDown'?(qOn+1)%m:(qOn<=0?m-1:qOn-1);qMark();return}
 if(isMod(ev))return;
 if(!qTimes.length||now-qTimes[qTimes.length-1]>100){qTimes=[];qBefore=qIn.value}qTimes.push(now)});
qIn.addEventListener('input',()=>{qArm();qRender()});
qIn.addEventListener('focus',()=>{if(qIn.value.trim())qRender()});
document.addEventListener('pointerdown',ev=>{if(!qBox.contains(ev.target))qClose()},true);
/* 추천 카드: 지난달 인기 책 + 사서 추천 + 친구 추천 */
function renderReco(){const box=clear('q-reco');const lm=monthStart(last),A=aggregate(Math.max(origin,lm),last),mn=monthName(last);
 const top=seriesTop(A.books,5);
 const card=(cls,title,items)=>{const c=el('div','rcard '+cls);c.append(el('h3',null,title));const ol=el('ol');items.forEach(([ic,t,kw])=>{const li=el('li');li.dataset.kw=kw;const sp=el('span');if(ic==='friend'){sp.append(el('b','fr','친구 추천'),document.createTextNode(t))}else sp.textContent=t;li.append(el('i',null,ic==='friend'?'★':ic),sp);ol.append(li)});c.append(ol);return c};
 if(top.length)box.append(card('top','🔥 '+mn+' 인기 책',top.map(b=>[b.rank+'',b.label,b.kw])));
 const picks=(D.picks||[]).filter(p=>p[0]).map(p=>p[0]);for(let i=picks.length-1;i>0;i--){const j=Math.floor(Math.random()*(i+1));[picks[i],picks[j]]=[picks[j],picks[i]]}
 const pk=picks.slice(0,3).map(t=>['★',t,searchKeyword(t)]),seen=new Set(pk.map(x=>x[1]));let lt=[];try{lt=likeTop(5)}catch(e){}
 lt.forEach(([t])=>{if(pk.length<5&&!seen.has(t)){seen.add(t);pk.push(['friend',t,searchKeyword(t)])}});
 if(pk.length<5){const yr=[...loans.keys()].filter(i=>loans[i]>0&&okBook(i)).sort((a,b)=>loans[b]-loans[a]);const topSet=new Set(top.map(b=>b.series?'s'+D.books[b.key][2]:D.books[b.key][0]));for(const i of yr){if(pk.length>=5)break;const t=D.books[i][0];if(topSet.has(t)||topSet.has('s'+D.books[i][2])||seen.has(t))continue;seen.add(t);pk.push(['📚',(STALE_SY?'지난 학년도':'올해')+' 인기: '+t,searchKeyword(t)])}}
 if(pk.length){const c=card('pick','⭐ 추천 책',pk);c.append(el('p','more','책 이름을 누르면 독서로에서 바로 찾아요'));box.append(c)}
 box.classList.toggle('one',box.children.length===1);
 {const nbs=newBooks();if(nbs.length){const r=el('div','rnews rnew');r.dataset.newbooks='1';{const ic=el('span','ic');ic.innerHTML='<svg viewBox="0 0 24 24" width="26" height="26" fill="none" stroke="#1d8048" stroke-width="2.25" stroke-linecap="round" stroke-linejoin="round" aria-hidden="true"><path d="M5 4h10a3 3 0 0 1 3 3v13H8a3 3 0 0 1-3-3z"/><path d="M5 17a3 3 0 0 1 3-3h10"/><path d="M11 7v4M9 9h4"/></svg>';r.append(ic)};const tx=el('span','tx');tx.append(el('b',null,'새로 온 책 '+nbs.length+'권'),el('small',null,'최근 두 달 동안 도서관에 들어온 책'));r.append(tx,el('span','go','모아 보기 →'));box.append(r)}}
 let nt=null;try{nt=newsItems().notices[0]}catch(e){}if(nt){const r=el('div','rnews');r.dataset.news='1';{const ic=el('span','ic');ic.innerHTML='<svg viewBox="0 0 24 24" width="26" height="26" fill="none" stroke="#d1453b" stroke-width="2.25" stroke-linecap="round" stroke-linejoin="round" aria-hidden="true"><path d="M4 10v4h3l7 4V6L7 10H4z"/><path d="M18 9a4 4 0 0 1 0 6"/></svg>';r.append(ic)}const tx=el('span','tx');tx.append(el('b',null,nt[0]));const sub=nt[1]||[nt[5],nt[6]].filter(Boolean).join(' · ');if(sub)tx.append(el('small',null,sub));r.append(tx,el('span','go','도서관 소식 보기 →'));box.append(r)}}
qReco.addEventListener('click',ev=>{if(ev.target.closest('[data-newbooks]')){openNewBooks();return}if(ev.target.closest('[data-news]')){openNews();return}const li=ev.target.closest('li[data-kw]');if(li)qGo(li.dataset.kw)});
