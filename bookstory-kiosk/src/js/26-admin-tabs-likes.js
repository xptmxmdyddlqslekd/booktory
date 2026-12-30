/* 교사용 탭 */
function adminTab(t){t=({att:'kids',stu:'kids'})[t]||t;if(!document.querySelector('[data-atp="'+t+'"]')||(t==='pts'&&!ptsOn()))t='data';document.querySelectorAll('[data-at]').forEach(b=>b.setAttribute('aria-selected',String(b.dataset.at===t)));document.querySelectorAll('[data-atp]').forEach(p=>p.hidden=p.dataset.atp!==t);try{localStorage.setItem('bookstory_admintab',t)}catch(e){}if(t==='kids'){try{renderLikeAdmin()}catch(e){}try{stuRender()}catch(e){}}if(t==='stats'){renderStats()}if(t==='pts')paRender();ptsTab();{admin.classList.toggle('pa-on',t==='pts')}if(t==='set'){try{attSummary()}catch(e){}}try{admSummary()}catch(e){}}
document.querySelectorAll('[data-at]').forEach(b=>b.addEventListener('click',()=>adminTab(b.dataset.at)));
$('attract-now2').addEventListener('click',()=>$('attract-now').click());
/* 학생 추천 관리: 보이기/숨기기, 하루 제한 */
let likeView='shown',likeSort='count',likeQ='';const LIKE_SEEN_KEY='bookstory_likeseen_v1';
function renderLikeAdmin(){const box=clear('like-admin'),o=likeLoad()||{},c=new Map(),last=new Map();Object.values(o).forEach(m=>Object.entries(m).forEach(([t,d])=>{c.set(t,(c.get(t)||0)+1);if(!last.has(t)||d>last.get(t))last.set(t,d)}));const hide=likeHideSet();
 const cf=likeCfg();$('like-limit-on').checked=cf.limit;$('like-limit-n').value=cf.max;$('like-limit-n').disabled=!cf.limit;
 let seen='';try{seen=localStorage.getItem(LIKE_SEEN_KEY)||''}catch(e){}
 const all=[...c].map(([t,k])=>({t,k,d:last.get(t)||'',hidden:hide.has(t),pub:k>=LIKE_MIN&&!hide.has(t)}));
 const shownTop=new Set(all.filter(x=>x.pub).sort((a,b)=>b.k-a.k||a.t.localeCompare(b.t,'ko')).slice(0,10).map(x=>x.t));
 all.forEach(x=>{x.onScreen=shownTop.has(x.t);x.isNew=!!seen&&x.d>seen||!seen});
 const cnt={shown:all.filter(x=>x.onScreen).length,new:all.filter(x=>x.isNew).length,pending:all.filter(x=>!x.hidden&&x.k<LIKE_MIN).length,hidden:all.filter(x=>x.hidden).length,all:all.length};
 // 도구 줄
 const bar=el('div','like-tools');const views=[['shown','📺 학생 화면에 나오는 책'],['new','🆕 새 추천'],['pending','⏳ 1명만 추천'],['hidden','🙈 숨긴 책'],['all','전체']];
 views.forEach(([v,lab])=>{const b=el('button','like-view'+(likeView===v?' on':''),lab+' '+cnt[v]);b.type='button';b.addEventListener('click',()=>{likeView=v;renderLikeAdmin()});bar.append(b)});box.append(bar);
 const bar2=el('div','like-tools');const q=document.createElement('input');q.placeholder='🔍 책 제목 찾기';q.className='admin-text';q.style.width='220px';q.value=likeQ;q.addEventListener('input',()=>{likeQ=q.value;const pos=q.selectionStart;renderLikeAdmin();const nq=box.querySelector('.like-tools input');nq.focus();nq.setSelectionRange(pos,pos)});
 const so=document.createElement('select');so.className='nt-sel';[['count','추천 많은 순'],['recent','최근 추천 순'],['name','제목 순']].forEach(([v,l])=>so.append(new Option(l,v,false,likeSort===v)));so.addEventListener('change',()=>{likeSort=so.value;renderLikeAdmin()});
 const mark=el('button','more-all','✔ 새 추천 모두 확인함');mark.type='button';mark.addEventListener('click',()=>{try{localStorage.setItem(LIKE_SEEN_KEY,localDate())}catch(e){}likeView='shown';renderLikeAdmin()});bar2.append(q,so,mark);box.append(bar2);
 let list=all.filter(x=>likeView==='shown'?x.onScreen:likeView==='new'?x.isNew:likeView==='pending'?(!x.hidden&&x.k<LIKE_MIN):likeView==='hidden'?x.hidden:true);
 if(likeQ.trim()){const k=likeQ.trim().replace(/\s+/g,'').toLowerCase();list=list.filter(x=>x.t.replace(/\s+/g,'').toLowerCase().includes(k))}
 list.sort(likeSort==='recent'?(a,b)=>b.d.localeCompare(a.d)||b.k-a.k:likeSort==='name'?(a,b)=>a.t.localeCompare(b.t,'ko'):(a,b)=>b.k-a.k||a.t.localeCompare(b.t,'ko'));
 if(!all.length){box.append(el('p','admin-note','아직 학생 추천이 없습니다.'));return}
 if(!list.length){box.append(el('p','admin-note','해당하는 책이 없습니다.'));return}
 const LIMIT=30,more=list.length>LIMIT&&!box._all;const t=el('table','stat-table like-table');t.innerHTML='<thead><tr><th>책</th><th>추천</th><th>마지막</th><th>화면에 보이기</th></tr></thead>';const tb=el('tbody');
 list.slice(0,more?LIMIT:list.length).forEach(x=>{const tr=el('tr');if(x.hidden)tr.className='hidden-like';const td=el('td');td.append(document.createTextNode(x.t));if(x.onScreen)td.append(el('span','like-tag on','화면에 나옴'));if(x.isNew&&seen)td.append(el('span','like-tag new','NEW'));
  const sw=document.createElement('input');sw.type='checkbox';sw.checked=!x.hidden;sw.addEventListener('change',()=>{const h=likeHideSet();if(sw.checked)h.delete(x.t);else h.add(x.t);try{localStorage.setItem(LIKE_HIDE_KEY,JSON.stringify([...h]))}catch(e){}slides=[];renderLikeAdmin()});const st=el('td');st.append(sw);
  tr.append(td,el('td',null,x.k+'명'),el('td',null,x.d.slice(5).replace('-','.')),st);tb.append(tr)});t.append(tb);box.append(t);
 if(more){const m=el('button','ed-add','나머지 '+(list.length-LIMIT)+'권 더 보기');m.type='button';m.addEventListener('click',()=>{box._all=true;renderLikeAdmin();box._all=false});box.append(m)}}
function saveLikeCfg(){const on=$('like-limit-on').checked,n=Math.max(1,Math.min(20,+$('like-limit-n').value||2));$('like-limit-n').disabled=!on;try{localStorage.setItem(LIKE_CFG_KEY,JSON.stringify({limit:on,max:n}))}catch(e){}}
$('like-limit-on').addEventListener('change',saveLikeCfg);$('like-limit-n').addEventListener('change',saveLikeCfg);

