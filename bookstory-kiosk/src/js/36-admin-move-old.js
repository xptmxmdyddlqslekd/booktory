/* ===== 예전 검색 PC 자료 옮기기: 예전 library.html 또는 북토리_자료_날짜.json → 이 PC 저장소 ===== */
$('admin-move').addEventListener('change',async ev=>{const f=ev.target.files[0];ev.target.value='';if(!f)return;adminLog(['자료를 읽는 중…']);
 try{const t=await f.text();let o=null;
  if(/^\s*[\[{]/.test(t)){o=JSON.parse(t);if(o&&o.type==='bookstory-backup')throw new Error('이 파일은 출석·배지 백업이에요. ⚙️ 설정 → 관리 → 출석 기록의 ‘전체 백업 불러오기’에서 넣어 주세요.');if(o&&o.type==='bookstory-data')o=o.data}
  else{const m=t.match(/<script id="data" type="application\/json">([\s\S]*?)<\/script>/);if(!m)throw new Error('이 파일 안에서 검색 PC 자료를 찾지 못했어요. C:\\bookstory\\library.html을 골라 주세요.');o=JSON.parse(m[1])}
  if(!o||!Array.isArray(o.events)||!Array.isArray(o.classes))throw new Error('검색 PC 자료 파일이 아니에요.');
  if(!D.empty&&!confirm('이 PC에 이미 대출 기록 자료가 있어요. 고른 파일의 자료로 바꿀까요? (출석·배지는 그대로 남아요)')){adminLog(['옮기기를 취소했어요.']);return}
  await savePriv(o,['✔ 자료를 옮겼어요: 학생 대출 '+fmt(o.events.length)+'건 · 학급 '+o.classes.length+'개 · '+(o.updated||o.end||'')+' 기준'+(o.act&&o.act.att?' · 파일 안 출석 보관본도 함께 되살려요':''),'다음 순서: ⚙️ 설정 → 관리 → 출석 기록 → ‘전체 백업 불러오기’로 가장 최근 백업 파일을 넣어 주세요.'])}
 catch(e){adminLog(['✖ '+(e.message||e)])}});
if(D.empty){const r=$('move-row');if(r)r.classList.add('need')}
