/* 교사용: 기록 데이터 새로 만들기 (Ctrl+Shift+Y)
   DLS 대출 기록 엑셀 + 이용자 목록 엑셀 → 이 화면과 같은 HTML을 새 데이터로 저장 */
const admin=$('admin');let built=null;
const normH=v=>String(v==null?'':v).replace(/\s|\(.*?\)|[-·_\/]/g,'');
function loadXLSX(){if(window.XLSX)return Promise.resolve();const urls=['https://cdnjs.cloudflare.com/ajax/libs/xlsx/0.18.5/xlsx.full.min.js','https://cdn.jsdelivr.net/npm/xlsx@0.18.5/dist/xlsx.full.min.js'];return urls.reduce((p,u)=>p.catch(()=>new Promise((res,rej)=>{const s=document.createElement('script');s.src=u;s.onload=()=>window.XLSX?res():rej();s.onerror=rej;document.head.append(s)})),Promise.reject()).catch(()=>{throw new Error('엑셀 읽기 도구를 불러오지 못했습니다. 인터넷이 연결된 PC에서 실행해 주세요.')})}
async function readRows(file){await loadXLSX();const wb=XLSX.read(await file.arrayBuffer(),{type:'array',cellDates:true});return XLSX.utils.sheet_to_json(wb.Sheets[wb.SheetNames[0]],{header:1,raw:true,defval:''})}
function headerRow(rows,test){for(let i=0;i<Math.min(rows.length,30);i++){if(test(rows[i].map(normH)))return i}return -1}
function parseDate(v){if(v instanceof Date&&!isNaN(v))return {y:v.getFullYear(),m:v.getMonth()+1,d:v.getDate(),h:v.getHours()};if(typeof v==='number'&&v>20000&&window.XLSX){const c=XLSX.SSF.parse_date_code(v);return {y:c.y,m:c.m,d:c.d,h:c.H}}const s=String(v).trim();let m=s.match(/(\d{4})\s*[-./년]\s*(\d{1,2})\s*[-./월]\s*(\d{1,2})(?:\D+?(\d{1,2}):(\d{2}))?/);if(m)return {y:+m[1],m:+m[2],d:+m[3],h:m[4]!=null?+m[4]:9};return null}
const dnum=x=>Math.floor(Date.UTC(x.y,x.m-1,x.d)/DAY);
function kdc(call){const s=String(call).trim(),pre=(s.match(/^([A-Za-z가-힣]+)\s+(?=\d)/)||[])[1]||'',num=s.replace(/^[A-Za-z가-힣]+\s+/,'').match(/^(\d)\d{0,2}(\.\d+)?/);return {shelf:pre.toUpperCase(),subj:num?+num[1]:-1}}
function seriesOf(t){const m=String(t).match(/^(.+?)\.\s*\[?\d+\]?(?:\s*[:：].*)?$/);return m?m[1].trim():''}
function stuKey(v){const m=String(v).trim().match(/^(\d{1,2})\s*-\s*(\d{1,2})\s*-\s*(\d{1,3})$/);return m?{g:+m[1],c:+m[2],n:+m[3],key:+m[1]+'-'+ +m[2]+'-'+ +m[3]}:null}
function adminLog(lines){$('admin-log').textContent=lines.join('\n')}
const CAT_COLS=['등록번호','자료명','저자','출판사','출판년','청구기호','등록일','자료상태','소장처','자료유형'];let catOut=null;
async function catLoad(){try{const r=await fetch('catalog.json',{cache:'no-cache'});if(!r.ok)return null;const j=await r.json();if(!j||!Array.isArray(j.cols)||!Array.isArray(j.rows))return null;window.__bsCatUpd=j.updated||'';const ix=CAT_COLS.map(c=>j.cols.indexOf(c));return [CAT_COLS].concat(j.rows.map(r=>ix.map(i=>i>=0&&r[i]!=null?r[i]:'')))}catch(e){return null}}
async function saveCatalog(rows){try{const k=await siteDir();if(!k)return false;const o={about:'함박꽃북토리 자료 목록(장서). 책 정보만 있고 학생·대출 정보는 없어요. 교사 화면에서 새 장서 목록 파일로 변환·저장하면 바뀌어요.',updated:localDate(),cols:CAT_COLS,rows:rows.slice(1).map(r=>r.map(v=>String(v==null?'':v).slice(0,300)))};await writeBlob(k,'catalog.json',new Blob([JSON.stringify(o)],{type:'application/json'}));return true}catch(e){if(e&&e.name==='AbortError'){adminLog(['저장을 취소했습니다.']);return false}adminLog(['✖ 자료 목록을 사이트 폴더에 저장하지 못했어요: '+(e&&e.message||e)]);return false}}
let usersToSave=null;
async function buildData(){usersToSave=null;
 const lf=$('admin-loans').files[0],uf=$('admin-users').files[0];if(!lf&&!(D.arch&&!$('arch-reset').checked))throw new Error('① 대출 기록 파일을 선택해 주세요. (누적 기록이 아직 없어서 처음 한 번은 전체 기록이 필요해요)');let archOut=null,archInfo='';
 const shelfSkip=new Set($('admin-shelf').value.split(/[,\s]+/).map(s=>s.trim().toUpperCase()).filter(Boolean));
 const rows=lf?await readRows(lf):null,hi=rows?headerRow(rows,h=>h.some(x=>x.includes('서명')||x.includes('자료명'))&&h.some(x=>x==='대출일'||x==='대출일시')):0;if(rows&&hi<0)throw new Error('대출 기록 파일에서 제목 줄(서명·대출일)을 찾지 못했습니다.');
 const H=rows?rows[hi].map(normH):[],col=f=>H.findIndex(f);const C={key:col(h=>h.includes('학년반')),title:col(h=>h.includes('서명')||h.includes('자료명')),call:col(h=>h.includes('청구기호')),loan:col(h=>h==='대출일'||h==='대출일시'),due:col(h=>h.includes('반납예정')),ret:col(h=>h==='반납일'||h==='반납일시'),state:col(h=>h.includes('상태')),card:col(h=>/대출증|바코드|이용자번호/.test(h)),reg:col(h=>h.includes('등록번호'))};const nReg=v=>String(v==null?'':v).trim().toUpperCase().replace(/^0+/,'');
 const need={key:'학년반번호',title:'서명',call:'청구기호',loan:'대출일'};const miss=rows?Object.keys(need).filter(k=>C[k]<0).map(k=>need[k]):[];if(miss.length)throw new Error('대출 기록 파일에 없는 열: '+miss.join(', '));
 /* 이용자 목록 */
 const asofD=$('admin-asof').value?new Date($('admin-asof').value+'T00:00:00Z'):new Date(),sy=asofD.getUTCMonth()<2?asofD.getUTCFullYear()-1:asofD.getUTCFullYear();
 const students=new Map(),cardOf=new Map(),names=new Map();let dupKeys=[];let userInfo='이용자 목록 없음 → 학급 인원은 대출 기록의 가장 큰 번호로 추정';
 let ur=null,usedSaved='';if(uf)ur=await readRows(uf);else{const sv=await bsKV.get('usersRows').catch(()=>null);if(sv&&sv.rows&&sv.rows.length){ur=sv.rows;usedSaved=sv.at||''}}const hasU=!!ur;
 if(usedSaved&&syOfDay(usedSaved)<sy)throw new Error('새 학년('+sy+'학년도)이 되어서 학년·반·번호가 바뀌었어요. DLS에서 새 이용자 목록을 내려받아 ② 칸에 먼저 넣고, 그다음 ① 대출 기록을 골라 주세요.\n지난번 목록('+usedSaved+')을 그대로 쓰면 다른 학생의 기록이 섞여서 멈췄어요.');
 if(hasU){const uh=headerRow(ur,h=>h.some(x=>/대출증|바코드|이용자번호|이용자ID/i.test(x)));if(uh<0)throw new Error('이용자 목록에서 대출증번호 열(대출증·바코드·이용자번호)을 찾지 못했습니다.');
  const U=ur[uh].map(normH),ucol=f=>U.findIndex(f),cCard=ucol(h=>/대출증|바코드|이용자번호|이용자ID/i.test(h)),cKey=ucol(h=>h.includes('학년반')),cG=ucol(h=>h==='학년'),cC=ucol(h=>h==='반'),cN=ucol(h=>h==='번호'||h==='번'),cName=ucol(h=>h==='이름'||h==='성명'||h==='학생명'||h==='이용자명');
  if(cKey<0&&(cG<0||cC<0||cN<0))throw new Error('이용자 목록에서 학년반번호(또는 학년·반·번호) 열을 찾지 못했습니다.');
  const cStat=ucol(h=>/상태|학적|재적|재학|이용자구분|회원구분/.test(h)&&!/대출/.test(h)),LEFT=/전출|전학|졸업|제적|퇴학|자퇴|유예|면제|삭제|탈퇴|비재학/;let n=0,left=0;const seenKey=new Map();
  for(const r of ur.slice(uh+1)){const k=stuKey(cKey>=0?r[cKey]:r[cG]+'-'+r[cC]+'-'+r[cN]);if(!k)continue;if(cStat>=0&&LEFT.test(String(r[cStat]))){left++;continue}seenKey.set(k.key,(seenKey.get(k.key)||0)+1);students.set(k.key,k);if(cName>=0&&r[cName])names.set(k.key,String(r[cName]).trim());const card=String(r[cCard]).trim().toUpperCase();if(card){if(cardOf.has(k.key))n--;cardOf.set(k.key,card);n++}}
  dupKeys=[...seenKey].filter(([,c])=>c>1).map(([k])=>k);
  userInfo='이용자 목록: 학생 '+students.size+'명, 대출증번호 '+n+'명'+(cStat>=0?' · 전출 등 제외 '+left+'명 ('+ur[uh][cStat]+' 열 기준)':'\n⚠ 이용자 목록에 상태(재학/전출) 열이 없어 전학 간 학생도 학급 인원에 들어갔을 수 있음 → ‘학급 인원 직접 입력’ 칸 사용')+(dupKeys.length?'\n⚠ 학년반번호가 겹치는 학생: '+dupKeys.join(', ')+' — 뒤쪽 줄 학생만 연결됨. DLS에서 확인 필요':'')+(usedSaved?'\n(지난번에 넣은 이용자 목록 사용: '+usedSaved+' 저장분 — 새 학년·전학생이 생기면 ② 파일을 다시 넣어 주세요)':'');if(uf){const keep=[cCard,cKey,cG,cC,cN,cName,cStat].filter(i=>i>=0);usersToSave={at:localDate(),name:uf.name,rows:ur.slice(uh).map(r=>keep.map(i=>r[i]==null?'':r[i]))}}}
 /* 대출 기록 */
 const raw=[],oldRaw=[];let staff=0,bad=0,old=0,notInList=new Set();const termNote=rollTerms(sy),yearStart=$('t1a').value&&+$('t1a').value.slice(0,4)===sy?Math.min(day($('t1a').value),day(sy+'-03-01')):day(sy+'-03-01');
 /* ① 파일 읽기 → ② 누적 기록과 합치기 → ③ 올해/이전 학년도로 나누기 */
 const archSalt=(D.arch&&D.arch.salt&&!$('arch-reset').checked)?D.arch.salt:Array.from(crypto.getRandomValues(new Uint8Array(6)),b=>b.toString(16).padStart(2,'0')).join('');
 const khOf=key=>cyrb53(archSalt+key);const fileRows=[];let fileMin=null,fileMax=null;
 if(rows)for(const r of rows.slice(hi+1)){const title=String(r[C.title]).trim();if(!title)continue;const k=stuKey(r[C.key]);if(!k){staff++;continue}const ld=parseDate(r[C.loan]);if(!ld){bad++;continue}
  const st=String(C.state>=0?r[C.state]:''),due=C.due>=0?parseDate(r[C.due]):null,ret=C.ret>=0?parseDate(r[C.ret]):null;let od=0;if(st.includes('연체')&&!st.includes('대출')&&due&&ret)od=Math.max(1,dnum(ret)-dnum(due));const dd=dnum(ld);if(fileMin===null||dd<fileMin)fileMin=dd;if(fileMax===null||dd>fileMax)fileMax=dd;
  fileRows.push({key:k.key,kh:khOf(k.key),g:k.g,c:k.c,n:k.n,card:C.card>=0?String(r[C.card]).trim().toUpperCase():'',reg:C.reg>=0?nReg(r[C.reg]):'',day:dd,h:ld.h,title,call:String(r[C.call]||''),od,ret:ret?dnum(ret):null})}
 const useArch=!!(D.arch&&!$('arch-reset').checked),MV=useArch&&hasU?rosterMoves(students,cardOf,khOf):null;let sizeNote='';if(MV&&MV.shifted&&$('admin-sizes').value.trim()&&$('admin-sizes').value.trim()===(D.sizesText||'').trim()){$('admin-sizes').value='';sizeNote='⚠ 직접 넣었던 학급 인원은 지난 학년 것이라 지웠어요. 필요하면 다시 넣어 주세요.'}
 const merged=new Map(),dk=x=>x.kh+'|'+x.day+'|'+x.h+'|'+x.title;/* 폐기한 책은 DLS에서 등록번호·청구기호가 빈칸으로 나와서, 같은 대출을 제목으로 맞춰요 */let archN=0,replaced=0;
 if(useArch){const A=D.arch;A.r.forEach(q=>{const s=A.s[q[0]],t=A.t[q[3]];const x={key:null,kh:MV?MV.to(s[0]):s[0],g:s[1],c:s[2],n:0,card:'',reg:q[6]||'',day:q[1],h:q[2],title:t[0],call:t[1],od:q[4],ret:q[5]};merged.set(dk(x),x);archN++})}
 const other=fileVsArch(fileRows,merged,dk);
 fileRows.forEach(x=>{const k=dk(x);let o=merged.get(k);if(!o&&(o=other(x)))merged.delete(dk(o));if(o){replaced++;if(!x.call.trim()&&o.call)x.call=o.call;if(!x.reg&&o.reg)x.reg=o.reg;if(x.ret==null&&o.ret!=null){x.ret=o.ret;x.od=o.od}}merged.set(k,x)});
 /* 청구기호가 빈칸인 대출(폐기한 책 등)은 같은 제목의 다른 대출 → 장서 목록에서 청구기호를 찾아 채워요 */
 let callFilled=0;{const byT=new Map(),add=(t,c)=>{c=String(c||'').trim();if(!c)return;let m=byT.get(t);if(!m)byT.set(t,m=new Map());m.set(c,(m.get(c)||0)+1)};merged.forEach(x=>add(x.title,x.call));(D.books||[]).forEach((b,i)=>{const bi=(D.bi||[])[i];if(bi&&!byT.has(b[0]))add(b[0],bi[3])});
  merged.forEach(x=>{if(String(x.call||'').trim())return;const m=byT.get(x.title);if(!m)return;let best='',bn=0;m.forEach((n,c)=>{if(n>bn){bn=n;best=c}});if(best){x.call=best;callFilled++}})}
 // 누적 기록의 학생 → 지금 학생 연결
 const khKey=new Map();students.forEach((v,key)=>khKey.set(khOf(key),key));fileRows.forEach(x=>khKey.set(x.kh,x.key));
 const all=[...merged.values()];all.forEach(x=>{if(!x.key){const key=khKey.get(x.kh);if(key){x.key=key;const sk=students.get(key)||stuKey(key);if(sk){x.n=sk.n;x.g=sk.g;x.c=sk.c}}else x.key='H:'+x.kh}});
 for(const x of all){const kd=kdc(x.call);if(x.day<yearStart){old++;oldRaw.push({card:x.card,key:x.key,reg:x.reg,day:x.day,title:x.title,...kd,od:x.od,ret:x.ret});continue}
  if(!students.has(x.key)){if(hasU)notInList.add(x.key);students.set(x.key,{g:x.g,c:x.c,n:x.n||0,key:x.key})}
  raw.push({k:x.key,reg:x.reg,day:x.day,h:x.h,title:x.title,...kd,od:x.od,ret:x.ret})}
 // 다음 달을 위한 누적 기록 저장
 {const sIdx=new Map(),tIdx=new Map(),S=[],T=[],R=[];all.sort((a,b)=>a.day-b.day||a.h-b.h).forEach(x=>{const sk=x.kh+'|'+x.g+'|'+x.c;let si=sIdx.get(sk);if(si===undefined){si=S.length;sIdx.set(sk,si);S.push([x.kh,x.g,x.c])}const tk=x.title+'|'+x.call;let ti=tIdx.get(tk);if(ti===undefined){ti=T.length;tIdx.set(tk,ti);T.push([x.title,x.call])}R.push([si,x.day,x.h,ti,x.od,x.ret,x.reg])});
  archOut={salt:archSalt,s:S,t:T,r:R,from:all.length?iso(all[0].day):'',to:all.length?iso(all[all.length-1].day):''};archInfo='누적 대출 기록: '+fmt(R.length)+'건 ('+archOut.from.replaceAll('-','.')+' ~ '+archOut.to.replaceAll('-','.')+')'+(fileRows.length?' · 이번 파일 '+fmt(fileRows.length)+'건'+(fileMin!==null?' ('+iso(fileMin).replaceAll('-','.')+' ~ '+iso(fileMax).replaceAll('-','.')+')':'')+(archN?' · 이전 누적 '+fmt(archN)+'건과 합침, 겹친 '+fmt(replaced)+'건은 새 기록으로 바꿈':''):' · 새 파일 없이 누적 기록으로 다시 만듦')+(callFilled?' · 청구기호 빈칸 '+fmt(callFilled)+'건은 예전 기록·장서 목록으로 채움':'')}
 if(!raw.length&&!hasU)throw new Error('읽을 수 있는 학생 대출 기록이 없습니다.');
 /* 학급·학생 */
 const sk=[...students.values()].sort((a,b)=>a.g-b.g||a.c-b.c||a.n-b.n),clsMap=new Map();sk.forEach(s=>{const ck=s.g+'-'+s.c;if(!clsMap.has(ck))clsMap.set(ck,{g:s.g,c:s.c,size:0,max:0});const c=clsMap.get(ck);if(!hasU||!notInList.has(s.key))c.size++;c.max=Math.max(c.max,s.n)});
 const clsList=[...clsMap.values()];clsList.forEach(c=>{if(!hasU)c.size=c.max;c.autoSize=c.size});const manual=[];$('admin-sizes').value.split(/[\n,]+/).forEach(l=>{const m=l.trim().match(/^(\d+)\s*-\s*(\d+)\D+(\d+)/);if(!m)return;const c=clsList.find(c=>c.g===+m[1]&&c.c===+m[2]);if(c){c.size=+m[3];manual.push(c.g+'-'+c.c)}});if(manual.length)userInfo+='\n학급 인원 직접 입력 적용: '+manual.join(', ');const clsIdx=new Map(clsList.map((c,i)=>[c.g+'-'+c.c,i])),pIdx=new Map(sk.map((s,i)=>[s.key,i]));
 /* 책 */
 const bIdx=new Map(),books=[],normal=[];raw.forEach(x=>{let i=bIdx.get(x.title);if(i===undefined){i=books.length;bIdx.set(x.title,i);books.push([x.title,x.subj,seriesOf(x.title)]);normal.push(false)}if(books[i][1]<0&&x.subj>=0)books[i][1]=x.subj;if(!shelfSkip.has(x.shelf))normal[i]=true;else if(!books[i][3])books[i][3]=x.shelf});books.forEach((b,i)=>{if(normal[i])b.length=3});
 /* 기록 */
 raw.sort((a,b)=>a.day-b.day||a.h-b.h);const start=yearStart,lastRaw=raw.length?raw[raw.length-1].day:yearStart,asof=$('admin-asof').value?day($('admin-asof').value):NaN,end=Number.isFinite(asof)?Math.max(lastRaw,asof):lastRaw;
 const events=raw.map(x=>[x.day-start,x.h,pIdx.get(x.k),bIdx.get(x.title),x.subj,x.od,x.ret!=null?x.ret-start:-1]);
 /* 이전 학년도: 대출증번호로 지금 학생과 연결 → 내 대출 기록에만 사용 */
 const cardToP=new Map();cardOf.forEach((card,key)=>{if(pIdx.has(key))cardToP.set(card,pIdx.get(key))});const hist=[];let unlinked=0;oldRaw.forEach(x=>{const pp=x.card&&cardToP.has(x.card)?cardToP.get(x.card):pIdx.get(x.key);if(pp===undefined){unlinked++;return}let i=bIdx.get(x.title);if(i===undefined){i=books.length;bIdx.set(x.title,i);books.push([x.title,x.subj,seriesOf(x.title)])}hist.push([x.day-start,pp,i,x.subj,x.od,x.ret!=null?x.ret-start:null])});
 const reg={};raw.forEach(x=>{if(x.reg)reg[x.reg]=bIdx.get(x.title)});oldRaw.forEach(x=>{if(!x.reg||reg[x.reg]!==undefined)return;let i=bIdx.get(x.title);if(i===undefined){i=books.length;bIdx.set(x.title,i);books.push([x.title,x.subj,seriesOf(x.title)])}reg[x.reg]=i});
 /* 장서 목록(선택): 서지정보·전체 등록번호·제외 자료·등록일 */
 const bi=[];let bibInfo='';const bfFile=$('admin-bib').files[0];let bf=bfFile,catIn=null;catOut=null;if(!bfFile){catIn=await catLoad();if(catIn)bf=true}const catNew=bfFile?[CAT_COLS]:null;
 if(bf){const br=bfFile?await readRows(bfFile):catIn,bh=headerRow(br,h=>h.includes('등록번호')&&h.some(x=>x.includes('자료명')||x.includes('서명')));if(bh<0)throw new Error('장서 목록 파일에서 제목 줄(등록번호·자료명)을 찾지 못했습니다.');
  const B=br[bh].map(normH),bc=f=>B.findIndex(f),K={reg:bc(h=>h.includes('등록번호')),title:bc(h=>h.includes('자료명')||h.includes('서명')),au:bc(h=>h.includes('저자')),pub:bc(h=>h.includes('출판사')||h.includes('발행처')),yr:bc(h=>h.includes('출판년')||h.includes('발행년')),call:bc(h=>h.includes('청구기호')),rd:bc(h=>h.includes('등록일')),st:bc(h=>h.includes('자료상태')||h==='상태'),loc:bc(h=>h.includes('소장처')||h.includes('배가')),type:bc(h=>h.includes('자료유형'))};
  const g=(r,k)=>K[k]>=0&&r[K[k]]!=null?String(r[K[k]]).trim():'',seenB=new Map();let n=0,skipN=0;
  for(const r of br.slice(bh+1)){const t=g(r,'title'),rg=nReg(g(r,'reg'));if(!t||!rg)continue;n++;const call=g(r,'call'),kd=kdc(call),loc=g(r,'loc'),st=g(r,'st'),ty=g(r,'type');
   const bad=loc.includes('교직원')?'교직원':ty.includes('비도서')?'비도서':/가치상실|소재불명|파손|폐기|제적/.test(st)?st:shelfSkip.has(kd.shelf)?kd.shelf:'';if(bad)skipN++;
   let i=bIdx.get(t);if(i===undefined){i=books.length;bIdx.set(t,i);books.push([t,kd.subj,seriesOf(t)])}if(books[i][1]<0&&kd.subj>=0)books[i][1]=kd.subj;reg[rg]=i;
   const sb=seenB.get(i)||{ok:false,bad:''};if(!bad)sb.ok=true;else if(!sb.bad)sb.bad=bad;seenB.set(i,sb);
   const rdv=parseDate(r[K.rd]),rds=rdv?iso(dnum(rdv)):'';if(catNew)catNew.push([rg,t,g(r,'au'),g(r,'pub'),g(r,'yr'),call,rds,st,loc,ty]);const cur=bi[i];if(!cur||(!bad&&(cur[6]||rds>cur[5])))bi[i]=[g(r,'au'),g(r,'pub'),g(r,'yr'),call,loc,rds,bad?1:0]}
  seenB.forEach((v,i)=>{if(v.ok)books[i].length=3;else books[i][3]=v.bad});
  for(let i=0;i<books.length;i++){if(bi[i])bi[i].length=6;else bi[i]=0}
  const recent=bi.filter((x,i)=>x&&x[5]&&!books[i][3]&&x[5]>=iso(Math.max(0,(Number.isFinite(asof)?asof:end)-60))).length;
  if(catNew)catOut=catNew;bibInfo=(bfFile?'장서 목록 파일':'사이트 자료 목록(catalog.json'+(window.__bsCatUpd?', '+window.__bsCatUpd+' 기준':'')+')')+': '+fmt(n)+'권 ('+fmt(seenB.size)+'종) 연결 · 교직원·비도서·폐기 등 '+fmt(skipN)+'권은 추천에서 제외 · 최근 60일 새 책 '+fmt(recent)+'종'}
 const salt=Array.from(crypto.getRandomValues(new Uint8Array(8)),b=>b.toString(16).padStart(2,'0')).join(''),cards={};let dup=0;cardOf.forEach((card,key)=>{const h=cyrb53(salt+card);if(cards[h]!==undefined)dup++;cards[h]=pIdx.get(key)});
 const tv=id=>$(id).value,terms=[['1학기',tv('t1a'),tv('t1b')],['2학기',tv('t2a'),tv('t2b')]].filter(t=>t[1]&&t[2]);
 const data={school:D.school,library:D.library,searchUrl:D.searchUrl,start:iso(start),end:iso(end),terms,exclude:D.exclude||[],excludePattern:D.excludePattern||'',excludeShelf:[...shelfSkip],hist,reg,bi:bf?bi:(D.bi?(()=>{const old=new Map((D.books||[]).map((b,i)=>[b[0],i]));return books.map(b=>{const j=old.get(b[0]);return j!=null&&D.bi[j]?D.bi[j]:0})})():undefined),arch:archOut,cardSalt:salt,scanOnly:$('admin-scan').checked,sizesText:$('admin-sizes').value.trim(),cards,classes:clsList.map(c=>[c.g,c.c,c.size]),pupils:sk.map(s=>clsIdx.get(s.g+'-'+s.c)),nums:sk.map(s=>s.n||null),books,events,subjects:D.subjects};
 const useEnd=iso(end)===iso(monthEnd(end))?end:monthStart(end)-1,odCount=events.filter(e=>e[5]>0).length;
 adminLog(['✔ 변환 완료','기록 기간: '+iso(start)+' ~ '+iso(end)+' (화면에도 이 날까지 보여요)','학생 대출 '+fmt(events.length)+'건 · 책 '+fmt(books.length)+'종 · 연체반납 '+fmt(odCount)+'건','학급 '+clsList.length+'개: '+clsList.map(c=>c.g+'-'+c.c+'('+c.size+'명)').join(' '),userInfo,MV?MV.info():'',termNote,sizeNote,'뽑기 제외 책(별치기호 '+[...shelfSkip].join('·')+'): '+books.filter(b=>b[3]).length+'종',old?'이전 학년도 기록 '+fmt(old)+'건 ('+iso(yearStart)+' 이전): 통계에서는 제외'+' · 지금 학생과 연결해 내 대출 기록에 포함 '+fmt(hist.length)+'건'+(unlinked?' (지금 명단에 없는 학생 '+fmt(unlinked)+'건 제외)':''):'',bibInfo,(C.reg>=0||!rows)?'책 등록번호 '+fmt(Object.keys(reg).length)+'개 연결 (책 바코드 찍기용)':'⚠ 대출 기록 파일에 등록번호 열이 없어 책 바코드 찍기는 쓸 수 없음',archInfo,staff?'학년반번호가 없는 기록 '+staff+'건 제외 (교직원 등)':'',bad?'날짜를 읽지 못한 기록 '+bad+'건 제외':'',notInList.size?'이용자 목록에 없는 학생 '+notInList.size+'명 (전학 등) — 기록은 포함, 학급 인원에서는 제외':'',dup?'⚠ 대출증번호가 겹치는 학생 '+dup+'명':''].filter(Boolean).concat(['','‘💾 저장하고 바로 적용’을 누르면 적용됩니다.']));
 reportInfo={sk,raw,clsList,names,notInList,useEnd,cardKey:new Map([...cardOf].map(([k,c])=>[c,k]))};
 return data}
$('admin-build').addEventListener('click',async()=>{const b=$('admin-build');b.disabled=true;adminLog(['변환 중…']);try{built=await buildData();fillReport();edSizes()}catch(e){built=null;reportInfo=null;fillReport();adminLog(['✖ '+e.message])}finally{b.disabled=false}});
$('admin-save').addEventListener('click',adminSave);
/* 파일 하나로 끝: ① 대출 기록을 고르면(이용자 목록은 고른 것 또는 기억한 것) 바로 변환하고 저장 */
async function autoBuildSave(){if(!$('admin-loans').files[0]){if($('admin-users').files[0]&&D.arch)adminLog(['② 이용자 목록을 골랐어요. ① 대출 기록 파일까지 고르면 바로 변환·저장돼요.','대출 기록 없이 명단만 바꾸려면 ‘변환하기’를 누른 뒤 ‘💾 저장하고 바로 적용’을 눌러 주세요.']);return}const saved=$('admin-users').files[0]?null:await bsKV.get('usersRows').catch(()=>null);if(!$('admin-users').files[0]&&!(saved&&saved.rows))return;const b=$('admin-build');if(b.disabled)return;b.disabled=true;adminLog(['파일을 받았어요. 변환하고 저장하는 중… (창을 닫지 말고 기다려 주세요)']);let log='';try{built=await buildData();fillReport();edSizes();log=$('admin-log').textContent}catch(e){built=null;reportInfo=null;fillReport();adminLog(['✖ '+e.message,'저장하지 않았어요. 파일을 확인하고 다시 골라 주세요.']);b.disabled=false;return}b.disabled=false;await adminSave();const t=$('admin-log').textContent;if(log&&!t.startsWith(log))$('admin-log').textContent=log+'\n\n'+t}
$('admin-loans').addEventListener('change',autoBuildSave);$('admin-users').addEventListener('change',autoBuildSave);
/* ===== 새 학년: 학년·반·번호가 바뀐 학생에게 지난 기록을 이어 주기 =====
   누적 기록은 '그때의 학년-반-번호'로 저장돼 있어서, 대출증 번호로 지난 명단(D)과 새 명단을 맞춰 옮김.
   졸업·전학 간 학생의 기록은 '-'를 붙여 따로 두어, 같은 번호를 받은 새 학생에게 이어지지 않게 함 */
function rosterMoves(students,cardOf,khOf){const mv=new Map(),now=new Map(),left=[],P=(D.pupils||[]).length;let same=0,moved=0,reused=0,fresh=0;
 cardOf.forEach((card,key)=>{const p=(D.cards||{})[cyrb53((D.cardSalt||'')+card)];if(p!=null)now.set(p,key);else fresh++});
 for(let p=0;p<P;p++){const n=D.nums&&D.nums[p],c=D.classes[D.pupils[p]];if(n==null)continue;const old=c[0]+'-'+c[1]+'-'+n,key=now.get(p);
  if(!key){left.push(old);continue}
  /* 대출증은 같은데 학년이 내려갔으면 졸업생 번호를 새 학생이 다시 쓴 것 */
  if(+key.split('-')[0]<c[0]){reused++;mv.set(khOf(old),null);continue}
  if(key===old)same++;else moved++;mv.set(khOf(old),khOf(key))}
 const had=Object.keys(D.cards||{}).length,lost=had>0&&now.size<had*.5,shifted=lost||moved>same;
 left.forEach(k=>{if(shifted||students.has(k))mv.set(khOf(k),null)});
 return {shifted,to:kh=>{if(kh[0]==='-')return kh;if(mv.has(kh)){const t=mv.get(kh);return t===null?'-'+kh:t}return shifted?'-'+kh:kh},
  info:()=>!shifted&&!moved&&!reused?'':(shifted?'🎒 새 학년 명단: ':'🔁 반·번호가 바뀐 학생: ')+'대출증 번호로 지난 기록을 이어 준 학생 '+(same+moved)+'명 · 명단에서 빠진 학생(졸업·전학) '+left.length+'명 · 새로 들어온 학생 '+fresh+'명'+(reused?'\n⚠ 졸업생의 대출증 번호를 다시 쓰는 학생 '+reused+'명: 지난 대출 기록은 잇지 않았어요. 출석·배지는 대출증 번호로 저장돼서 예전 것이 보일 수 있어요.':'')+(lost?'\n⚠ 대출증 번호가 지난 명단과 절반도 맞지 않아요. 파일이 맞는지 확인해 주세요. 맞다면 전체 기간 대출 기록을 넣어야 지난 기록이 이어져요.':'')}}
/* 새 파일의 대출과 누적 기록 맞춰 보기: 번호가 서로 다르면 저장하지 않음. 주인을 잃은 기록('-')은 파일 쪽 번호를 따름 */
function fileVsArch(fileRows,merged,dk){const key=x=>x.day+'|'+x.h+'|'+x.title,A=new Map(),F=new Map(),put=(m,x)=>{const k=key(x);if(m.has(k))m.get(k).push(x);else m.set(k,[x])};merged.forEach(x=>put(A,x));fileRows.forEach(x=>put(F,x));
 let ok=0,bad=0;F.forEach((f,k)=>{const a=A.get(k);if(!a||a.length>1||f.length>1||a[0].kh[0]==='-')return;if(a[0].kh===f[0].kh)ok++;else bad++});
 if(bad>=5&&bad>(ok+bad)*.3)throw new Error('대출 기록 파일과 이용자 목록의 학년·반·번호가 서로 달라요 (맞춰 본 대출 '+fmt(ok+bad)+'건 중 '+fmt(bad)+'건). 새 학년으로 바뀌기 전과 후의 파일이 섞인 것 같아요.\nDLS에서 이용자 목록과 대출 기록을 오늘 다시 내려받아 함께 넣어 주세요.');
 return x=>{const L=A.get(key(x));if(!L)return null;const i=L.findIndex(a=>a.kh[0]==='-');return i<0?null:L.splice(i,1)[0]}}
/* 학기 날짜가 지난 학년도 것이면 같은 날짜로 해만 바꿈 */
function rollTerms(sy){const y0=+String($('t1a').value).slice(0,4);if(!y0||y0>=sy)return '';const d=sy-y0;['t1a','t1b','t2a','t2b'].forEach(id=>{const e=$(id),v=e.value;if(!v)return;const y=+v.slice(0,4)+d,md=v.slice(5);e.value=/^02-2[89]$/.test(md)?iso(day((y)+'-03-01')-1):y+'-'+md});return '📅 학기 날짜를 '+sy+'학년도로 바꿨어요: 1학기 '+$('t1a').value+' ~ '+$('t1b').value+', 2학기 '+$('t2a').value+' ~ '+$('t2b').value+' (③ 학기에서 고칠 수 있어요)'}
async function usersState(){const e=$('users-state');if(!e)return;const sv=await bsKV.get('usersRows').catch(()=>null);if(sv&&sv.rows&&sv.at&&syOfDay(sv.at)<SY_TODAY){e.textContent='🎒 새 학년이 됐어요. DLS에서 새 이용자 목록을 내려받아 여기에 먼저 넣어 주세요. (기억한 목록은 '+sv.at.replaceAll('-','.')+' 것이라 학년·반이 달라요)';return}if(sv&&sv.rows)e.textContent='✔ 기억한 이용자 목록: '+(sv.at||'').replaceAll('-','.')+' 넣은 것 — 새 학년·전학생이 생겼을 때만 다시 넣으면 돼요. 이제 ① 대출 기록 파일만 고르면 바로 변환·저장돼요.'}
usersState();
function dataState(){const e=$('data-state');if(!e)return;const nc=Object.keys(D.cards||{}).length;e.className='data-state'+(D.empty||!nc?' warn':'');e.textContent=D.empty?'💾 이 PC(이 크롬)에 저장된 학생 자료: 없음 — ① 대출 기록 · ② 이용자 목록을 골라 변환하고 저장해 주세요. (꼭 검색 PC 화면에서 해야 해요)':'💾 이 PC에 저장된 자료: 학생 '+fmt((D.pupils||[]).length)+'명 · 대출증 '+fmt(nc)+'개 · 대출 기록 '+fmt(RAW_EVENTS.length)+'건'+(D.updated?' · '+D.updated+' 저장':'')+(nc?'':' — ⚠ 대출증 번호가 없어서 출석 체크가 안 돼요. ② 이용자 목록을 넣어 다시 변환해 주세요.')}
function staleNote(){dataState();try{fileLabels()}catch(err){}try{sysStatus()}catch(err){}const e=$('stale-note');if(!e)return;if(D.empty){e.hidden=true;return}const now=new Date(),age=day(localDate(now))-rawLast,fri=now.getDay()===5&&now.getHours()>=12,upToday=String(D.updated||'').slice(0,10)===localDate(now);
 if(STALE_SY){e.textContent='🎒 새 학년이 됐어요. ② 새 이용자 목록과 ① 대출 기록을 넣어 주세요. 그때까지 학생 화면에는 지난 학년도 기록이 나오고, 1학년·전학생은 출석을 못 해요. (출석·배지·포인트는 이미 새로 시작했어요)';e.className='stale-note warn';e.hidden=false}
 else if(age>7){e.textContent='📅 대출 기록이 '+short(rawLast)+' 기준이에요. 일주일이 지났어요 — 새 대출 기록을 넣어 주세요. (📂 데이터 → ① 대출 기록 파일)';e.className='stale-note warn';e.hidden=false}
 else if(fri&&!upToday){e.textContent='📅 이번 주 대출 기록 넣을 차례예요. 퇴근 전에 DLS 대출 기록을 내려받아 넣어 주세요. (📂 데이터 → ① 대출 기록 파일)';e.className='stale-note';e.hidden=false}
 else e.hidden=true}
/* 파일 고르기: 크롬 기본 'Choose File' 대신 한국어 버튼 */
function fileLabels(){document.querySelectorAll('input[type=file]:not([hidden])').forEach(inp=>{let w=inp.nextElementSibling;if(!w||!w.classList.contains('file-pick')){inp.classList.add('file-native');inp.tabIndex=-1;w=el('span','file-pick');const bt=el('button','file-btn','📂 파일 고르기');bt.type='button';bt.addEventListener('click',()=>inp.click());w.append(bt,el('span','file-name'));inp.after(w);inp.addEventListener('change',()=>fileLabels())}const f=inp.files,nm=w.querySelector('.file-name');nm.textContent=!f||!f.length?'고른 파일 없음':f.length>1?f.length+'개 파일 골랐어요':f[0].name;nm.classList.toggle('has',!!(f&&f.length))})}
fileLabels();
