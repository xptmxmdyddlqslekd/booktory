/* 대기 화면: 첫 화면에서 60초 동안 조작이 없으면 인기 책·추천 책·도서관 소식을 돌려 보여 줌 */
const attract=$('attract');let attractT=null,attractI=null,slideNo=0,slides=[];
function buildSlides(){slides=[];const lm=monthStart(last),A=aggregate(Math.max(origin,lm),last),mn=monthName(last),okMap=m=>new Map([...m].filter(([k])=>okBook(k)));
 const top=seriesTop(A.books,5);if(top.length)slides.push({kicker:mn+'에 친구들이 많이 빌린 책',list:top.map(b=>[b.rank+'',b.label,b.n+'번'])});
 const gc=A.gradeBooks.map((m,g)=>{const t=seriesTop(m,1)[0];return t?[(g+1)+'학년',t.label,t.n+'번']:null}).filter(Boolean);if(gc.length)slides.push({kicker:mn+' 학년별 인기 책',cards:gc});
 if(D.bi){const lim=iso(last-60),nb=[];D.bi.forEach((x,i)=>{if(x&&x[5]&&x[5]>=lim&&okBook(i))nb.push(i)});nb.sort((a,b)=>D.bi[b][5].localeCompare(D.bi[a][5])||a-b);{const st=new Set();const u=nb.filter(i=>{const t=D.books[i][0];if(st.has(t))return false;st.add(t);return true});nb.length=0;nb.push(...u)}if(nb.length)slides.push({kicker:'새로 들어온 책',cards:nb.slice(0,6).map(i=>{const sj=D.books[i][1];return ['NEW',D.books[i][0],[String(D.bi[i][0]||'').split(';')[0].trim(),sj>=0&&D.subjects[sj]?sj+'00 '+D.subjects[sj][0]+' 책장':''].filter(Boolean).join(' · ')]})})}
 slides.push({kicker:'오늘의 출석 체크',dyn:'att'});if(luckyPool().length)slides.push({kicker:'지금 이 책 어때요?',dyn:'book'});
 const cls=A.classes.filter(c=>c.n>0).slice(0,5);if(cls.length)slides.push({kicker:mn+' 학급 대출 TOP '+cls.length,list:cls.map((c,i)=>[(i+1)+'',className(c.i),'1인당 '+c.per.toFixed(1)+'권'])});
 {const lt=likeTop(5);if(lt.length)slides.push({kicker:'친구들이 추천한 책 👍',list:lt.map(([t,k],i)=>[(i+1)+'',t,k+'명 추천'])})}
 const picks=(D.picks||[]).filter(p=>p[0]);if(picks.length)slides.push({kicker:'사서교사 추천 도서',list:picks.slice(0,4).map(p=>['★',p[0],p[1]||p[2]||''])});
 (D.notices||[]).filter(n=>n[0]&&!isPastNotice(n)).forEach(n=>{const pi=noticePosters(n);if(pi.length)pi.forEach(i=>slides.push({kicker:'',poster:D.posters[i].src}));else slides.push({kicker:'도서관 소식',title:n[0],date:n[1]||'',text:n[2]||''})});
 {const lk=linkedPosterIds();(D.posters||[]).filter(p=>!lk.has(p.id)&&!isPastPoster(p)).forEach(p=>slides.push({kicker:'',poster:p.src}))}
 const info=(D.info||[]).filter(x=>x[0]);if(info.length)slides.push({kicker:'도서관 이용 안내',list:info.slice(0,6).map(x=>['•',x[0],x[1]||'']),cls:'info'});
 const all=D.events.length,meters=Math.round(all*0.015*10)/10,floors=Math.round(all*0.015/3);if(all)slides.push({kicker:D.library+' 기록',title:fmt(all)+'권',date:'🏢 모두 쌓으면 약 '+fmt(meters)+'m'+(floors>=1?' — 아파트 약 '+fmt(floors)+'층 높이!':'!'),text:short(origin)+'부터 '+short(last)+'까지 우리 학교 친구들이 대출한 책을 한 권씩 쌓아 올리면요.'})}
let attractPool=null;
/* 올해 빌린 책, 아직 없으면(3월 초) 지난 학년까지 빌린 책 */
function luckyPool(){if(!attractPool){const of=a=>D.books.map((b,i)=>i).filter(i=>a[i]&&okBook(i));attractPool=of(loans);if(!attractPool.length)attractPool=of(pastLoans)}return attractPool}
function renderSlide(){const s=slides[slideNo%slides.length],box=clear('attract-slide');$('attract-kicker').textContent=s.kicker;$('attract-kicker').hidden=!s.kicker;box.className='attract-slide'+(s.cls?' '+s.cls:'');
 if(s.list){const ol=el('ol','attract-list');s.list.forEach(([a,b,c])=>{const li=el('li');li.append(el('span','attract-no',a),el('span','attract-title',b),el('span','attract-sub',c));ol.append(li)});box.append(ol)}
 else if(s.poster){const im=document.createElement('img');im.className='attract-poster';im.src=s.poster;im.alt='도서관 포스터';box.append(im)}
 else if(s.cards){const g=el('div','attract-cards');s.cards.forEach(([a,b,c])=>{const d=el('div','attract-card');d.append(el('span','attract-grade',a),el('span','attract-ctitle',b),el('span','attract-sub',c));g.append(d)});box.append(g)}
 else if(s.dyn==='att'){const o=attLoad(),n=o&&o[localDate()]?Object.keys(o[localDate()]).length:0;box.append(el('h2','attract-big',n+'명'),el('p','attract-text',n?'오늘 출석 도장을 받은 친구들이에요. 너도 대출증을 찍어 봐!':'아직 아무도 출석하지 않았어요. 오늘 첫 번째 출석의 주인공이 되어 볼까요?'))}
 else if(s.dyn==='book'){luckyPool();if(attractPool.length){const i=attractPool[Math.floor(Math.random()*attractPool.length)],b=D.books[i];if(b[1]>=0)box.append(el('p','attract-kdc',b[1]+'00 '+D.subjects[b[1]][0]+' 책장'));box.append(el('h2','attract-bookttl',b[0]),el('p','attract-text',(loans[i]?'친구들이 '+fmt(loans[i]):'지난 학년까지 친구들이 '+fmt(pastLoans[i]))+'번 빌린 책이에요. ‘오늘의 책 뽑기’에서 더 뽑아 볼 수 있어요!'))}}
 else{box.append(el('h2','attract-big',s.title));if(s.date)box.append(el('p','attract-date',s.date));if(s.text)box.append(el('p','attract-text',s.text))}
 const dots=clear('attract-dots');slides.forEach((_,i)=>dots.append(el('span',i===slideNo%slides.length?'on':null)));box.classList.remove('fade');void box.offsetWidth;box.classList.add('fade')}
function attractBrand(){if($('attract-brand'))return;const b=el('div','attract-brand');b.id='attract-brand';const im=document.querySelector('img.emblem');if(im){const c=im.cloneNode();c.className='attract-emblem';b.append(c)}b.append(el('span',null,D.school+' '+D.library));attract.prepend(b)}
function showAttract(){if($('home').hidden||mine.open||lucky.open||admin.open||bookDlg.open||news.open)return;attractBrand();buildSlides();slideNo=0;renderSlide();attract.hidden=false;nextSlide()}
function nextSlide(){clearTimeout(attractI);attractI=setTimeout(()=>{if(attract.hidden)return;slideNo++;renderSlide();nextSlide()},slides[slideNo%slides.length].poster?12000:8000)}
function hideAttract(){if(attract.hidden)return;attract.hidden=true;clearTimeout(attractI)}
function armAttract(){clearTimeout(attractT);if(matchMedia('(max-width:850px)').matches)return;attractT=setTimeout(showAttract,60000)}
attract.addEventListener('pointerdown',ev=>{ev.preventDefault();const a=ev.target.closest('.attract-arrow');if(a){slideGo(+a.dataset.dir);return}const cur=slides[slideNo%slides.length];hideAttract();armAttract();if(cur&&(cur.poster||cur.kicker==='도서관 소식'||cur.cls==='info'))setTimeout(()=>openNews(cur.poster?(D.posters||[]).findIndex(p=>p.src===cur.poster):null),50)});
function slideGo(d){if(!slides.length)return;slideNo=((slideNo+d)%slides.length+slides.length)%slides.length;renderSlide();nextSlide()}attract.addEventListener('click',ev=>ev.preventDefault());
window.addEventListener('keydown',ev=>{if(!attract.hidden&&(ev.key==='ArrowRight'||ev.key==='ArrowLeft')){ev.preventDefault();ev.stopPropagation();slideGo(ev.key==='ArrowRight'?1:-1);return}hideAttract()},true);
['pointerdown','keydown','wheel','touchstart'].forEach(ev=>window.addEventListener(ev,()=>{if(attract.hidden)armAttract()},{passive:true}));
window.addEventListener('pointermove',()=>{if(attract.hidden)armAttract()},{passive:true});armAttract();

