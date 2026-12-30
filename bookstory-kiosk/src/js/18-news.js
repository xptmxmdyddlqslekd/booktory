/* 도서관 소식 화면: 행사·소식, 포스터(크게 보기), 추천 책, 이용 안내 */
const news=$('news');let newsIdle,nvIdx=0;
/* 행사 날짜 읽기: '2026. 10. 20.(화) ~ 10. 23.(금)', '11월 13일', '11.18' 등 → 시작·끝 날짜 */
function evRange(txt){const ty=new Date().getFullYear(),re=/(?:(\d{4})\s*[.년\/-]\s*)?(\d{1,2})\s*[.월\/-]\s*(\d{1,2})(?!\d)/g;let m,ds=[],y0=null;txt=String(txt||'');while((m=re.exec(txt))){const mo=+m[2],d=+m[3];if(mo<1||mo>12||d<1||d>31)continue;const y=m[1]?(y0=+m[1]):(y0||ty);ds.push(Math.floor(Date.UTC(y,mo-1,d)/DAY))}return ds.length?{s:Math.min(...ds),e:Math.max(...ds)}:null}
const todayN=()=>{const n=new Date();return Math.floor(Date.UTC(n.getFullYear(),n.getMonth(),n.getDate())/DAY)};
const noticeRange=n=>{const r=evRange(n[1])||evRange(n[2]);if(r&&/^\s*[~∼～]/.test(n[1]||''))r.s=-1e9;return r};
const isPastNotice=n=>{const r=noticeRange(n);return !!r&&r.e<todayN()};
const isPastPoster=p=>!!(p&&p.until)&&day(p.until)<todayN();
function newsItems(){const ns=(D.notices||[]).filter(n=>n[0]),ps=(D.posters||[]).map((p,i)=>({p,i}));return {notices:ns.filter(n=>!isPastNotice(n)).sort((a,b)=>((noticeRange(a)||{s:9e9}).s)-((noticeRange(b)||{s:9e9}).s)),past:ns.filter(isPastNotice).sort((a,b)=>noticeRange(b).e-noticeRange(a).e),posters:ps.filter(x=>!linkedPosterIds().has(x.p.id)&&!isPastPoster(x.p)),pastPosters:ps.filter(x=>!linkedPosterIds().has(x.p.id)&&isPastPoster(x.p)),picks:(D.picks||[]).filter(p=>p[0]),info:(D.info||[]).filter(x=>x[0])}}
function newsBadge(){const it=newsItems(),n=it.notices.length+it.posters.length,b=$('news-count');b.hidden=!n;b.textContent=n}
function dday(n){const r=noticeRange(n);if(!r)return null;const t=todayN();if(t<r.s){const k=r.s-t;return k===1?'내일':'D-'+k}if(t<=r.e)return r.s===r.e?'오늘':'진행 중';return null}
function openNews(posterIdx){hideAttract();useLog('news');if(lucky.open)lucky.close();if(mine.open)mine.close();if(bookDlg.open)bookDlg.close();hideTip();const it=newsItems(),body=clear('news-body');$('news-view').hidden=true;body.hidden=false;
 const sec=(t,cls,parent)=>{const s=el('section','news-sec'+(cls?' '+cls:''));s.append(el('h3','mine-h3',t));(parent||body).append(s);return s};
 const cards=(list,past)=>{const g=el('div','news-cards');list.forEach(n=>{const c=el('article','news-card'+(past?' past':''));const dd=past?null:dday(n);if(dd)c.append(el('span','news-dday'+(dd==='오늘'||dd==='진행 중'?' now':''),dd));c.append(el('h4',null,n[0]));if(n[1])c.append(el('p','news-date',n[1]));if(n[2])c.append(el('p','news-text',n[2]));{const pi=noticePosters(n);if(pi.length){const w=el('div','news-card-posters');pi.forEach(i=>{const b=el('button','news-mini');b.type='button';const im=document.createElement('img');im.src=D.posters[i].src;im.alt='포스터 크게 보기';b.append(im);b.addEventListener('click',()=>newsView(i));w.append(b)});c.append(w)}}g.append(c)});return g};
 const thumbs=list=>{const g=el('div','news-posters');list.forEach(({p,i})=>{const b=el('button','news-thumb');b.type='button';const im=document.createElement('img');im.src=p.src;im.alt=(p.name||'포스터')+' 크게 보기';b.append(im);b.addEventListener('click',()=>newsView(i));g.append(b)});return g};
 if(it.notices.length)sec('🎉 다가오는 행사·소식').append(cards(it.notices));
 if(it.posters.length)sec('🖼️ 포스터 ('+it.posters.length+'장) — 누르면 크게 볼 수 있어요').append(thumbs(it.posters));
 {const lt=likeTop(10);if(lt.length){const s=sec('👍 친구들이 추천한 책'),ul=el('ul','mine-next');lt.forEach(([t,k])=>{const li=el('li');li.append(el('span','mine-title',t),el('span','news-pick',k+'명 추천'));ul.append(li)});s.append(ul)}}
 if(it.picks.length){const s=sec('⭐ 사서교사 추천 도서'),ul=el('ul','mine-next');it.picks.forEach(p=>{const li=el('li','pick-li');const t=el('div');t.append(el('span','mine-title',p[0]));const meta=[p[2],p[3]].filter(Boolean).join(' · ');if(meta)t.append(el('small','pick-meta',meta));li.append(t);if(p[1])li.append(el('span','news-pick',p[1]));ul.append(li)});s.append(ul)}
 if(it.info.length){const s=sec('ℹ️ 도서관 이용 안내'),dl=el('div','news-info');it.info.forEach(x=>{const r=el('div','news-row');r.append(el('b',null,x[0]),el('span',null,x[1]||''));dl.append(r)});s.append(dl)}
 if(!body.children.length)body.append(el('div','empty','지금은 진행 중인 소식이 없어요. 곧 재미있는 소식이 올라올 거예요!'));
 if(it.past.length||it.pastPosters.length){const d=el('details','news-past');d.append(el('summary',null,'📁 지난 행사 보기 ('+(it.past.length+it.pastPosters.length)+')'));if(it.past.length)d.append(cards(it.past,true));if(it.pastPosters.length)d.append(thumbs(it.pastPosters));body.append(d)}
 if(!news.open)news.showModal();$('news-close').focus();wake();if(posterIdx!=null&&posterIdx>=0)newsView(posterIdx)}
function newsView(i){const ps=D.posters||[];if(!ps.length)return;nvIdx=(i+ps.length)%ps.length;$('news-img').src=ps[nvIdx].src;$('news-pos').textContent=(nvIdx+1)+' / '+ps.length;$('news-body').hidden=true;$('news-view').hidden=false;$('news-back').focus()}
document.querySelectorAll('[data-nv]').forEach(b=>b.addEventListener('click',()=>newsView(nvIdx+ +b.dataset.nv)));
$('news-back').addEventListener('click',()=>{$('news-view').hidden=true;$('news-body').hidden=false});
news.addEventListener('keydown',ev=>{if($('news-view').hidden)return;if(ev.key==='ArrowRight'){ev.preventDefault();newsView(nvIdx+1)}if(ev.key==='ArrowLeft'){ev.preventDefault();newsView(nvIdx-1)}});
['news-home','news-side'].forEach(id=>$(id).addEventListener('click',()=>openNews()));$('news-close').addEventListener('click',()=>news.close());news.addEventListener('click',ev=>{if(ev.target===news)news.close()});news.addEventListener('close',()=>clearTimeout(newsIdle));newsBadge();

