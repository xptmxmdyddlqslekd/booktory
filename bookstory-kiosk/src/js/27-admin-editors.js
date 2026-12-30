/* 교사용 입력 편집기: 칸별로 입력 → 숨은 텍스트 칸(저장용)에 자동 반영 */
function edList(boxId,taId,fields,addLabel,extra){const box=clear(boxId),ta=$(taId);let rows=parseLines(ta.value,fields.length);if(!rows.length)rows=[fields.map(()=> '')];
 const sync=()=>{ta.value=rows.filter(r=>r[0].trim()).map(r=>r.map(x=>String(x).replace(/\|/g,'/').replace(/\n/g,' ').trim()).join(' | ')).join('\n')};
 const draw=()=>{box.replaceChildren();rows.forEach((r,ri)=>{const card=el('div','ed-row');fields.forEach((f,fi)=>{const lab=el('label','ed-field'+(f.wide?' wide':''));lab.append(el('span',null,f.label));const inp=document.createElement(f.multi?'textarea':'input');if(f.multi)inp.rows=2;inp.placeholder=f.ph?'예) '+f.ph:'';inp.value=r[fi]||'';inp.addEventListener('input',()=>{r[fi]=inp.value;sync();if(extra)extra(card,r)});lab.append(inp);card.append(lab)});
  const del=el('button','ed-del','삭제');del.type='button';del.addEventListener('click',()=>{rows.splice(ri,1);if(!rows.length)rows.push(fields.map(()=> ''));sync();draw()});card.append(del);if(extra)extra(card,r);box.append(card)});
  const add=el('button','ed-add','+ '+addLabel);add.type='button';add.addEventListener('click',()=>{rows.push(fields.map(()=> ''));draw();box.querySelector('.ed-row:last-of-type input')?.focus()});box.append(add)};draw()}
function noticeHint(card,r){let h=card.querySelector('.ed-hint');if(!h){h=el('p','ed-hint');card.append(h)}if(!r[0]){h.textContent='';return}const rg=noticeRange(r);if(!rg){h.className='ed-hint warn';h.textContent='⚠ 날짜를 찾지 못했어요. 계속 \'다가오는 행사\'에 남아요. (예: 2026. 11. 13.(금) 또는 ~ 2026. 11. 20.)';return}const t=todayN(),md=n=>{const d=new Date(n*DAY);return (d.getUTCMonth()+1)+'.'+d.getUTCDate()+'('+WD[d.getUTCDay()]+')'};h.className='ed-hint'+(rg.e<t?' past':'');h.textContent=rg.e<t?'📁 '+md(rg.e)+'에 끝난 행사 → 지금 \'지난 행사\'에 있어요':(rg.s<=t?'🔴 진행 중':'🗓 '+md(rg.s)+' 시작 (D-'+(rg.s-t)+')')+' · '+md(rg.e)+'까지 보이고 그 다음 날 지난 행사로 옮겨져요'}
function edSizes(){const box=clear('ed-sizes'),ta=$('admin-sizes'),man={};ta.value.split(/[\n,]+/).forEach(l=>{const m=l.trim().match(/^(\d+)\s*-\s*(\d+)\D+(\d+)/);if(m)man[+m[1]+'-'+ +m[2]]=+m[3]});
 const cls=(reportInfo&&reportInfo.clsList)?reportInfo.clsList.map(c=>[c.g,c.c,c.autoSize!=null?c.autoSize:c.size]):D.classes.map(c=>[c[0],c[1],c[2]]);
 const sync=()=>{ta.value=Object.entries(man).filter(([,v])=>v>0).map(([k,v])=>k+' '+v).join('\n')};
 let g=null;cls.forEach(([gr,cl,auto])=>{if(!g||g.dataset.g!=gr){g=el('div','ed-grade');g.dataset.g=gr;g.append(el('b',null,gr+'학년'));box.append(g)}const k=gr+'-'+cl,lab=el('label','ed-size');lab.append(el('span',null,cl+'반'));const inp=document.createElement('input');inp.type='number';inp.min=1;inp.max=60;inp.placeholder=auto||'';inp.value=man[k]||'';inp.addEventListener('input',()=>{const v=parseInt(inp.value,10);if(v>0)man[k]=v;else delete man[k];lab.classList.toggle('manual',v>0);sync();if(built)$('ed-sizes-note').hidden=false});lab.classList.toggle('manual',!!man[k]);lab.append(inp,el('small',null,'명'));g.append(lab)});
 const n=el('p','ed-hint warn');n.id='ed-sizes-note';n.hidden=true;n.textContent='바꾼 인원은 \'변환하기\'를 한 번 더 누르면 반영돼요.';box.append(n)}
function renderEditors(){if(posters===null)posters=OWN.posters.slice();edPicks();
 edNotices();
 edList('ed-info','admin-info',[{label:'항목',ph:'운영 시간'},{label:'내용',ph:'8:30 ~ 16:30',wide:true}],'안내 추가');edSizes()}

/* ===== 사서교사 추천 도서 편집기: 장서에서 골라 자동 입력 [제목, 소개, 지은이, 청구기호] ===== */
function bookMeta(i){const x=D.bi&&D.bi[i];return {au:x?x[0]:'',call:x?x[3]:''}}
function bookSearch(q){q=String(q).trim().toLowerCase().replace(/\s+/g,'');if(q.length<1)return [];const out=[];for(let i=0;i<D.books.length&&out.length<8;i++){const t=D.books[i][0];if(t.toLowerCase().replace(/\s+/g,'').includes(q)&&okBook(i))out.push(i)}return out}
function edPicks(){const box=clear('ed-picks'),ta=$('admin-picks');let rows=parseLines(ta.value,4);
 const sync=()=>{ta.value=rows.filter(r=>r[0].trim()).map(r=>r.map(x=>String(x).replace(/\|/g,'/').replace(/\n/g,' ').trim()).join(' | ')).join('\n')};
 const draw=()=>{box.replaceChildren();rows.forEach((r,ri)=>{const card=el('div','ed-row pick-row');
  const sw=el('div','pick-search');const si=document.createElement('input');si.placeholder='🔍 우리 학교 책에서 찾기 (제목 일부 입력)';const dd=el('div','pick-drop');dd.hidden=true;
  si.addEventListener('input',()=>{const hits=bookSearch(si.value);dd.replaceChildren();dd.hidden=!hits.length;hits.forEach(i=>{const m=bookMeta(i),o=el('button','pick-opt');o.type='button';o.append(el('b',null,D.books[i][0]),el('small',null,[m.au,m.call].filter(Boolean).join(' · ')));o.addEventListener('click',()=>{r[0]=D.books[i][0];r[2]=m.au;r[3]=m.call;sync();draw();box.querySelectorAll('.pick-row')[ri].querySelector('.f-intro').focus()});dd.append(o)});if(!hits.length&&si.value.trim()){dd.hidden=false;dd.append(el('p','admin-note','우리 학교 책에서 찾지 못했어요. 아래 칸에 직접 입력하세요.'))}});
  si.addEventListener('blur',()=>setTimeout(()=>dd.hidden=true,200));sw.append(si,dd);card.append(sw);
  const f=(lab,idx,cls,ph)=>{const l=el('label','ed-field '+cls);l.append(el('span',null,lab));const inp=document.createElement('input');inp.className=cls;inp.placeholder=ph?'예) '+ph:'';inp.value=r[idx]||'';inp.addEventListener('input',()=>{r[idx]=inp.value;sync()});l.append(inp);card.append(l)};
  f('책 제목',0,'f-title','긴긴밤');f('지은이',2,'f-au','루리');f('청구기호',3,'f-call','813.8 루298ㄱ');f('한 줄 소개 (직접 입력)',1,'f-intro','혼자가 아니라는 걸 알려 주는 이야기');
  const del=el('button','ed-del','삭제');del.type='button';del.addEventListener('click',()=>{rows.splice(ri,1);if(!rows.length)rows.push(['','','','']);sync();draw()});card.append(del);box.append(card)});
  const add=el('button','ed-add','+ 추천 도서 추가');add.type='button';add.addEventListener('click',()=>{rows.push(['','','','']);draw();box.querySelector('.pick-row:last-of-type .pick-search input')?.focus()});box.append(add)};
 if(!rows.length)rows=[['','','','']];draw()}

/* ===== 도서관 소식 편집기 [이름, 날짜글(자동), 내용, 시작, 끝, 시간, 장소, 포스터id] ===== */
const ymd=s=>{if(!s)return '';const d=new Date(s+'T00:00:00Z');return d.getUTCFullYear()+'. '+(d.getUTCMonth()+1)+'. '+d.getUTCDate()+'.('+WD[d.getUTCDay()]+')'};
const md2=s=>{if(!s)return '';const d=new Date(s+'T00:00:00Z');return (d.getUTCMonth()+1)+'. '+d.getUTCDate()+'.('+WD[d.getUTCDay()]+')'};
function composeDate(r){const st=r[3],en=r[4];let dp=st&&en&&en!==st?ymd(st)+' ~ '+(st.slice(0,4)===en.slice(0,4)?md2(en):ymd(en)):st?ymd(st):en?'~ '+ymd(en):'';const tm=(r[5]||'').trim(),pl=(r[6]||'').trim();return [[dp,tm].filter(Boolean).join(' '),pl].filter(Boolean).join(' · ')}
function splitOld(r){if(r[3]||r[4]||!r[1])return;const rg=evRange(r[1]);if(rg){if(/^\s*[~∼～]/.test(r[1]))r[4]=iso(rg.e);else{r[3]=iso(rg.s);if(rg.e!==rg.s)r[4]=iso(rg.e)}}let rest=r[1].replace(/(?:\d{4}\s*[.년]\s*)?\d{1,2}\s*[.월]\s*\d{1,2}\s*[.일]?\s*(\([^)]*\))?/g,'').replace(/^[\s~∼～·]+/,'').replace(/^[\s~∼～]+/,'').trim();const parts=rest.split('·').map(x=>x.trim()).filter(Boolean);if(parts.length>1){r[6]=parts.pop();r[5]=parts.join(' · ')}else if(parts.length){if(/교시|시|:|분|점심|아침|방과/.test(parts[0]))r[5]=parts[0];else r[6]=parts[0]}}
function posterById(id){return (posters||[]).find(p=>p.id===id)}
function ensurePosterIds(){(posters||[]).forEach(p=>{if(!p.id)p.id='p'+Math.random().toString(36).slice(2,9)})}
function edNotices(){ensurePosterIds();const box=clear('ed-notices'),ta=$('admin-notices');let rows=parseLines(ta.value,8);rows.forEach(splitOld);
 const sync=()=>{rows.forEach(r=>{r[1]=composeDate(r);const ids=(r[7]||'').split(',').filter(Boolean);ids.forEach(id=>{const p=posterById(id);if(p){const end=r[4]||r[3];if(end)p.until=end;p.name=r[0]||p.name}})});ta.value=rows.filter(r=>r[0].trim()).map(r=>r.map(x=>String(x||'').replace(/\|/g,'/').replace(/\n/g,' ').trim()).join(' | ')).join('\n');renderPosters()};
 const draw=()=>{box.replaceChildren();rows.forEach((r,ri)=>{const card=el('div','ed-row nt-row');
  const inp=(lab,idx,type,ph,cls)=>{const l=el('label','ed-field '+(cls||''));l.append(el('span',null,lab));const x=document.createElement(type==='area'?'textarea':'input');if(type==='area')x.rows=2;else x.type=type;if(ph)x.placeholder='예) '+ph;x.value=r[idx]||'';x.addEventListener('input',()=>{r[idx]=x.value;sync();hint()});l.append(x);card.append(l)};
  inp('행사 이름',0,'text','작가와의 만남 (3·4학년)','nt-name');inp('시작일',3,'date');inp('끝나는 날 (하루 행사면 비워 두기)',4,'date');inp('시간',5,'text','3~4교시 / 점심시간');inp('장소',6,'text','시청각실');inp('내용',2,'area','학생들에게 보여 줄 안내 문장','nt-body');
  // 포스터
  const pw=el('div','nt-posters');pw.append(el('span','nt-plab','포스터'));const ids=(r[7]||'').split(',').filter(Boolean);ids.forEach(id=>{const p=posterById(id);if(!p)return;const t=el('div','nt-thumb'),im=document.createElement('img');im.src=p.src;const x=el('button','poster-x','✕');x.type='button';x.title='연결 끊기';x.addEventListener('click',()=>{r[7]=ids.filter(y=>y!==id).join(',');sync();draw()});t.append(im,x);pw.append(t)});
  const sel=document.createElement('select');sel.className='nt-sel';sel.append(new Option('기존 포스터 연결…',''));(posters||[]).forEach(p=>{if(!ids.includes(p.id))sel.append(new Option(p.name||'포스터',p.id))});sel.addEventListener('change',()=>{if(!sel.value)return;r[7]=[...ids,sel.value].join(',');sync();draw()});
  const up=el('label','ed-add nt-up','+ 새 포스터 넣기');const fi=document.createElement('input');fi.type='file';fi.accept='image/*,.pdf,application/pdf';fi.multiple=true;fi.hidden=true;up.append(fi);
  fi.addEventListener('change',async()=>{const files=[...fi.files];fi.value='';if(!files.length)return;adminLog(['포스터 불러오는 중…']);try{const add=[];for(const f of files){if(/\.pdf$/i.test(f.name)||f.type==='application/pdf'){const pages=await pdfToJpegs(f);pages.forEach((src,k)=>add.push({src,name:(r[0]||f.name)+(pages.length>1?' ('+(k+1)+'쪽)':'')}))}else add.push({src:await imgToJpeg(f),name:r[0]||f.name})}add.forEach(p=>{p.id='p'+Math.random().toString(36).slice(2,9);posters.push(p)});r[7]=[...ids,...add.map(p=>p.id)].join(',');sync();draw();adminLog(['✔ 포스터 '+add.length+'장을 이 소식에 연결했습니다. ‘새 파일 저장’을 눌러야 적용됩니다.'])}catch(e){adminLog(['✖ '+(e.message||'포스터를 읽지 못했습니다.')])}});
  pw.append(sel,up);card.append(pw);
  const h=el('p','ed-hint');card.append(h);const hint=()=>{noticeHint(card,[r[0],composeDate(r),r[2]]);const pv=card.querySelector('.nt-prev')||el('p','nt-prev');pv.textContent=r[0]?'학생 화면 날짜 표시: '+(composeDate(r)||'(날짜 없음)'):'';card.append(pv)};hint();
  const del=el('button','ed-del','삭제');del.type='button';del.addEventListener('click',()=>{if(!confirm('이 소식을 지울까요? (연결된 포스터는 ⑧ 포스터 목록에 남아요)'))return;rows.splice(ri,1);if(!rows.length)rows.push(['','','','','','','','']);sync();draw()});card.append(del);box.append(card)});
  const add=el('button','ed-add','+ 소식 추가');add.type='button';add.addEventListener('click',()=>{rows.push(['','','','','','','','']);draw();box.querySelector('.nt-row:last-of-type .nt-name input')?.focus()});box.append(add)};
 if(!rows.length)rows=[['','','','','','','','']];sync();draw()}
/* 학생 화면: 소식에 연결된 포스터 */
function noticePosters(n){const ids=(n[7]||'').split(',').filter(Boolean);return ids.map(id=>(D.posters||[]).findIndex(p=>p.id===id)).filter(i=>i>=0)}
function linkedPosterIds(){const s=new Set();(D.notices||[]).forEach(n=>(n[7]||'').split(',').filter(Boolean).forEach(id=>s.add(id)));return s}

function linkedNow(){const s=new Set();$('admin-notices').value.split('\n').forEach(l=>{const c=l.split('|');(c[7]||'').trim().split(',').filter(Boolean).forEach(id=>s.add(id))});return s}

function archState(){const e=$('arch-state'),A=D.arch;if(A&&A.r&&A.r.length){e.innerHTML='';e.append(el('b','arch-ok','✔ 누적 저장 중: '+fmt(A.r.length)+'건 ('+(A.from||'').replaceAll('-','.')+' ~ '+(A.to||'').replaceAll('-','.')+')'),document.createTextNode(' — 지난달 1일부터 오늘까지만 내려받아 넣으면 됩니다. 겹치는 기록은 새 것으로 바뀌어요. 대출 파일 없이 ‘변환하기’도 돼요.'))}else e.textContent='DLS 대출·반납 기록 — 처음 한 번은 전체 기록(예: 2021년부터)을 넣어 주세요. 그다음부터는 새 기록만 넣으면 이어서 쌓여요.'}

$('save-dl').addEventListener('click',dataDownload);$('save-repick').addEventListener('click',async()=>{try{await bsKV.del('sitedir')}catch(e){}adminLog(['사이트 폴더를 지웠습니다. 다음에 소식을 저장할 때 다시 고를 수 있어요.'])});
/* 저장 후 새로 고침이면 교사용 화면 다시 열기 */
try{const t=localStorage.getItem('bookstory_admintab_after');if(t){localStorage.removeItem('bookstory_admintab_after');setTimeout(()=>{requestAdmin();if(admin.open){adminTab(t);adminLog(['✔ 새 파일이 적용됐습니다.'])}},300)}}catch(e){}

