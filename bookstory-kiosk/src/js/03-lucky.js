/* 오늘의 책 뽑기
   - 학생이 대출한 기록이 있는 책만 후보
   - 제외: books[i][3]에 표시가 있는 책(예: "교직원", "비도서"), exclude 목록의 제목, excludePattern에 맞는 제목 */
const lucky=$('lucky'),skipTitles=new Set(D.exclude||[]),skipPattern=D.excludePattern?new RegExp(D.excludePattern,'i'):null;
const gradeMask=new Uint8Array(D.books.length),loans=new Uint32Array(D.books.length);
for(const r of D.events){gradeMask[r[3]]|=1<<(D.classes[D.pupils[r[2]]][0]-1);loans[r[3]]++}
/* 3월에는 올해 대출이 거의 없으므로, 지난 학년도 대출도 학년별 뽑기에 씀 (그때 학년 = 지금 학년 - 1) */
const pastLoans=new Uint32Array(D.books.length);
for(const h of (D.hist||[])){pastLoans[h[2]]++;const g=D.classes[D.pupils[h[1]]][0]-1;if(h[0]>=-366&&g>=1)gradeMask[h[2]]|=1<<(g-1)}
const bands=[['전체',63],['1·2학년',3],['3·4학년',12],['5·6학년',48]],pools={};let band=0,subjF=-1,lastPick=-1,spin=null;
function okBook(i){const b=D.books[i];if(!b)return false;return !b[3]&&!skipTitles.has(b[0])&&!(skipPattern&&skipPattern.test(b[0]))}
function pool(){const key=band+'_'+subjF;if(pools[key])return pools[key];const m=bands[band][1],out=[];D.books.forEach((b,i)=>{if(((gradeMask[i]&m)||(band===0&&D.bi&&D.bi[i]))&&(subjF<0||b[1]===subjF)&&okBook(i))out.push(i)});return pools[key]=out}
function showBook(i,final){const b=D.books[i],x=D.bi&&D.bi[i];$('lucky-book').textContent=b[0];$('lucky-kdc').textContent=b[1]>=0?b[1]+'00 '+D.subjects[b[1]][0]+' 책장':'';$('lucky-kdc').hidden=!(b[1]>=0);const meta=x?[x[0],x[1],x[2]].filter(Boolean).join(' · '):'';$('lucky-meta').textContent=meta;$('lucky-meta').hidden=!meta;const call=x&&x[3]?x[3]:'';$('lucky-call').replaceChildren();if(call){$('lucky-call').append(el('span',null,'청구기호'),el('b',null,call))}$('lucky-call').hidden=!call;if(final)$('lucky-search').href=bookSearchUrl(b[0]);$('lucky-count').textContent=final?(loans[i]?'친구들이 '+fmt(loans[i])+'번 대출했어요':pastLoans[i]?'지난 학년까지 친구들이 '+fmt(pastLoans[i])+'번 대출했어요':'아직 아무도 빌리지 않은 숨은 책이에요!'):''}
function stopSpin(){if(spin){clearInterval(spin);spin=null}const card=$('lucky-card');card.classList.remove('spinning');card.removeAttribute('aria-busy')}
function draw(){stopSpin();const p=pool();if(!p.length){$('lucky-book').textContent='이 책장에서는 아직 뽑을 책이 없어요. 다른 주제를 골라 보세요.';$('lucky-kdc').hidden=true;$('lucky-count').textContent='';return}let pick;do{pick=p[Math.floor(Math.random()*p.length)]}while(p.length>1&&pick===lastPick);lastPick=pick;if(matchMedia('(prefers-reduced-motion: reduce)').matches){showBook(pick,true);return}const card=$('lucky-card');card.classList.add('spinning');card.setAttribute('aria-busy','true');let k=0;spin=setInterval(()=>{if(++k>=12){stopSpin();showBook(pick,true)}else showBook(p[Math.floor(Math.random()*p.length)],false)},70)}
function renderBands(){const box=clear('lucky-bands');bands.forEach(([label],i)=>{const b=el('button',null,label);b.type='button';b.setAttribute('aria-pressed',String(band===i));b.addEventListener('click',()=>{band=i;renderBands();draw();box.children[i].focus()});box.append(b)});
 const sb=clear('lucky-subjects');[-1,0,1,2,3,4,5,6,7,8,9].forEach((s,k)=>{const b=el('button',null,s<0?'모든 주제':s+'00 '+D.subjects[s][0]);b.type='button';b.setAttribute('aria-pressed',String(subjF===s));b.addEventListener('click',()=>{subjF=s;renderBands();draw();sb.children[k].focus()});sb.append(b)})}
function openLucky(opt){useLog('lucky');subjF=opt&&opt.subj!=null?opt.subj:-1;if(typeof hideAttract==='function')hideAttract();hideTip();renderBands();if(!lucky.open)lucky.showModal();$('lucky-again').focus();draw()}
['lucky-home','lucky-side'].forEach(id=>$(id).addEventListener('click',openLucky));$('lucky-again').addEventListener('click',draw);$('lucky-close').addEventListener('click',()=>lucky.close());lucky.addEventListener('click',ev=>{if(ev.target===lucky)lucky.close()});lucky.addEventListener('close',stopSpin);


