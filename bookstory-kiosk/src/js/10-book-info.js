/* 책 바코드(등록번호) → 이 책 정보 + 다음 권 + 함께 빌린 책 */
const bookDlg=$('bookinfo');let lastScan='';
const normReg=v=>String(v).trim().toUpperCase().replace(/^0+/,'');
function regFind(code){const r=D.reg;if(!r)return undefined;const c=String(code).trim().toUpperCase(),d=c.replace(/\D/g,'');const hit=t=>{const k=normReg(t);return k&&r[k]!==undefined?r[k]:undefined};
 /* 1) 그대로 일치 → 2) 앞 영문 빼고 일치 → 3) 숫자만 일치 */
 for(const t of [c,c.replace(/^[A-Z]+/,''),d]){const v=hit(t);if(v!==undefined)return v}
 /* 4) 검사 숫자·앞자리 붙은 경우: 후보가 딱 한 권일 때만 인정 */
 if(d.length<8)return undefined;const cand=new Set();[d.slice(0,-1),d.slice(-10),d.slice(-9)].forEach(t=>{const v=hit(t);if(v!==undefined)cand.add(v)});return cand.size===1?[...cand][0]:undefined}
function openBook(bi){hideAttract();useLog('book');if(news.open)news.close();if(lucky.open)lucky.close();if(mine.open)mine.close();hideTip();const body=clear('bi-body');
 if(bi==null){const u=el('div','bi-card');u.append(el('div','bi-unknown','?'));const info=el('div','lucky-info');info.append(el('h3',null,'이 책의 정보를 찾지 못했어요'),el('p','bi-fact',D.reg?'바코드를 다시 한 번 찍어 보고, 그래도 안 되면 사서 선생님께 물어보세요.':'아직 책 정보가 들어 있지 않아요. 사서 선생님께 물어보세요.'),el('p','bi-code','찍힌 번호: '+(lastScan||'-')+(D.reg?'':' · 책 정보 데이터 없음(장서 목록 엑셀 변환 필요)')));u.append(info);body.append(u)}
 else{const b=D.books[bi],rowsB=D.events.filter(r=>r[3]===bi),g=Array(6).fill(0);rowsB.forEach(r=>g[D.classes[D.pupils[r[2]]][0]-1]++);const topG=rowsB.length?g.indexOf(Math.max(...g))+1:0;
  const card=el('div','bi-card'),art=el('div','book-art lucky-art');art.setAttribute('aria-hidden','true');art.append(el('span',null,'이 책'));const info=el('div','lucky-info');if(b[1]>=0)info.append(el('p','lucky-kdc',b[1]+'00 '+D.subjects[b[1]][0]+' 책장'));info.append(el('h3',null,b[0]));
  {const x=D.bi&&D.bi[bi];if(x){const meta=el('p','bi-meta',[x[0],x[1],x[2]].filter(Boolean).join(' · '));const where=el('p','bi-where');where.append(el('b',null,x[3]||''),document.createTextNode(x[4]?'  ·  '+x[4]+' 서가':''));info.append(meta,where)}{const L=locateBook(bi,lastScan);if(L)info.append(locBox(L,bi,lastScan))}}
  {const lc=likeCount(D.books[bi][0]);if(lc>=LIKE_MIN&&!likeHidden(D.books[bi][0]))info.append(el('p','bi-like','👍 친구 '+lc+'명이 재밌다고 추천했어요'))}
  info.append(el('p','bi-fact',rowsB.length?YEAR_WORD+' 친구들이 '+fmt(rowsB.length)+'번 빌렸어요'+(topG?' · 주로 '+topG+'학년 친구들이 읽어요':''):'올해는 아직 아무도 빌리지 않았어요. 첫 번째 독자가 되어 보세요!'));card.append(art,info);body.append(card);
  function section(title,ids){if(!ids.length)return;const sec=el('section','mine-section');sec.append(el('h3','mine-h3',title));const ul=el('ul','mine-next');ids.forEach(i=>{const x=D.books[i],li=el('li');li.append(el('span','mine-title',x[0]));if(x[1]>=0)li.append(el('span','mine-kdc',x[1]+'00 '+D.subjects[x[1]][0]+' 책장'));ul.append(li)});sec.append(ul);body.append(sec)}
  if(b[2]){const v=volOf(b[0],b[2]);if(v!=null){const nx=D.books.findIndex((x,i)=>x[2]===b[2]&&volOf(x[0],b[2])===v+1&&okBook(i));section('다음 권',nx>=0?[nx]:[])}}
  const readers=new Set(rowsB.map(r=>r[2])),co=new Map();if(readers.size){for(const r of D.events){if(!readers.has(r[2])||r[3]===bi||!okBook(r[3]))continue;if(b[2]&&D.books[r[3]][2]===b[2])continue;if(!co.has(r[3]))co.set(r[3],new Set());co.get(r[3]).add(r[2])}}
  section('이 책을 빌린 친구들이 함께 빌린 책',[...co].sort((a,c)=>c[1].size-a[1].size||loans[c[0]]-loans[a[0]]).slice(0,3).map(x=>x[0]))}
 $('bi-search').href=bi!=null?bookSearchUrl(D.books[bi][0]):D.searchUrl;if(!bookDlg.open)bookDlg.showModal();$('bi-done').focus();wake()}
$('bi-close').addEventListener('click',()=>bookDlg.close());$('bi-done').addEventListener('click',()=>bookDlg.close());bookDlg.addEventListener('click',ev=>{if(ev.target===bookDlg)bookDlg.close()});$('bi-search').href=D.searchUrl;
function routeScan(code){code=String(code).trim().toUpperCase();if(isTestCard(code)){if(bookDlg.open)bookDlg.close();openMine();lookup(code,true);return}{const L=lockNow();if(L){lockToast(L);return}}if(cardMap[cyrb53((D.cardSalt||'')+code)]===undefined){const bi=regFind(code);if(bi!==undefined||/^[A-Z]{0,3}\d{6,}$/.test(code)){lastScan=code;openBook(bi);return}}if(bookDlg.open)bookDlg.close();openMine();lookup(code,true)}

