/* ===== 자동 백업: 고른 폴더(예: C:\bookstory\backup)에 저장. 인터넷에는 올리지 않음 =====
   - 북토리_출석백업_날짜.json : 출석·배지·추천·통계 (출석이 생길 때마다 그날 파일을 새로 씀) · 30일치 + 달마다 마지막 파일 보관
   - 북토리_자료_날짜.json : 대출 기록 자료 (자료를 바꿀 때) · 최근 3개 보관 */
const BK_STATE='bookstory_autobk_v1',BK_RE=/^북토리_출석백업_(\d{4}-\d{2}-\d{2})\.json$/,BKD_RE=/^북토리_자료_(\d{4}-\d{2}-\d{2})\.json$/;
function bkState(){try{return JSON.parse(localStorage.getItem(BK_STATE)||'{}')}catch(e){return {}}}
function bkSet(o){try{localStorage.setItem(BK_STATE,JSON.stringify(Object.assign(bkState(),o)))}catch(e){}}
async function bkDir(ask){let h=null;try{h=await bsKV.get('bkdir')}catch(e){}if(!h){bkSet({name:''});return null}let p='denied';try{p=await h.queryPermission({mode:'readwrite'});if(p!=='granted'&&ask)p=await h.requestPermission({mode:'readwrite'})}catch(e){}bkSet({name:h.name,perm:p==='granted'});return p==='granted'?h:null}
function actBackupObj(){const g=k=>{try{return JSON.parse(localStorage.getItem(k)||'null')}catch(e){return null}};return {type:'bookstory-backup',saved:localDate(),attendance:g(ATT_KEY),badges:g(BADGE_KEY),likes:g(LIKE_KEY),usage:g(USE_KEY),likeHide:g(LIKE_HIDE_KEY),likeCfg:g(LIKE_CFG_KEY),lock:g(LOCK_KEY),vac:g(VAC_KEY),vacCfg:g(VAC_CFG_KEY),badgeHist:g(BADGE_HIST_KEY),badgeSy:(()=>{try{return localStorage.getItem(BADGE_SY_KEY)}catch(e){return null}})(),queries:g(Q_KEY),goal:g('bookstory_goal_v1'),dokseoro:g('bookstory_dokseoro_v1'),points:g('bookstory_points_v1'),homeWide:g('bookstory_homewide_v1')}}
async function bkWrite(dir,name,text){const fh=await dir.getFileHandle(name,{create:true});const w=await fh.createWritable();await w.write(new Blob([text],{type:'application/json'}));await w.close()}
async function bkPrune(dir){const act=[],dat=[];for await(const [n,h] of dir.entries()){if(h.kind!=='file')continue;let m=n.match(BK_RE);if(m)act.push(m[1]);m=n.match(BKD_RE);if(m)dat.push(m[1])}
 const lim=localDate(new Date(Date.now()-30*DAY)),lastOf=new Map();act.forEach(d=>{const k=d.slice(0,7);if(!lastOf.has(k)||d>lastOf.get(k))lastOf.set(k,d)});const keepM=new Set(lastOf.values());
 for(const d of act)if(d<lim&&!keepM.has(d)){try{await dir.removeEntry('북토리_출석백업_'+d+'.json')}catch(e){}}
 for(const d of dat.sort().reverse().slice(3)){try{await dir.removeEntry('북토리_자료_'+d+'.json')}catch(e){}}}
let bkBusy=false,bkTimer=null;
async function autoBackup(ask){if(window.__bsTest)return false;if(bkBusy)return false;bkBusy=true;try{const dir=await bkDir(ask);if(!dir)return false;
  await bkWrite(dir,'북토리_출석백업_'+localDate()+'.json',JSON.stringify(actBackupObj()));bkSet({at:new Date().toISOString(),err:''});try{localStorage.setItem('bookstory_att_backup',localDate())}catch(e){}
  if(bkState().pruned!==localDate()){await bkPrune(dir);bkSet({pruned:localDate()})}return true}
 catch(e){bkSet({err:String(e&&e.message||e)});return false}finally{bkBusy=false;if(admin.open)bkRender()}}
function bkSoon(){if(window.__bsTest)return;clearTimeout(bkTimer);bkTimer=setTimeout(()=>autoBackup(false),5000)}
async function bkData(p){const dir=await bkDir(false);if(!dir)return;await bkWrite(dir,'북토리_자료_'+localDate()+'.json',JSON.stringify({type:'bookstory-data',saved:localDate(),data:p}))}
function bkTop(){const e=$('bk-top');if(!e)return;const s=bkState();bsKV.get('bkdir').then(h=>{const at=s.at?new Date(s.at):null,ago=at?Math.round((Date.parse(localDate()+'T00:00:00Z')-Date.parse(localDate(at)+'T00:00:00Z'))/DAY):null,bad=!h||s.perm===false||!!s.err||ago==null||ago>1;e.hidden=false;e.className='data-state'+(bad?' warn':'');
 e.textContent=!h?'🗄 자동 백업: 아직 백업 폴더를 고르지 않았어요 — ⚙️ 설정 → 관리 → 자동 백업에서 ‘백업 폴더 고르기’를 눌러 주세요.':'🗄 마지막 자동 백업: '+(at?localDate(at).replaceAll('-','.')+' '+at.toTimeString().slice(0,5)+(ago===0?' (오늘)':' ('+ago+'일 전)'):'아직 없음')+(s.perm===false?' — ⚠ 폴더 권한이 풀렸어요. ⚙️ 설정 → 자동 백업에서 ‘지금 백업’을 눌러 주세요.':s.err?' — ⚠ 오류가 났어요: '+s.err:(ago==null||ago>1?' — ⚠ 자동 백업이 멈춘 것 같아요. ⚙️ 설정 → 자동 백업에서 ‘지금 백업’을 눌러 주세요.':''))}).catch(()=>{e.hidden=true})}
function bkRender(){bkTop();const e=$('bk-state');if(!e)return;const s=bkState();bsKV.get('bkdir').then(h=>{
  if(!h){e.className='admin-note warn';e.textContent='⚠ 아직 백업 폴더를 고르지 않았어요. ‘백업 폴더 고르기’를 눌러 C:\\bookstory\\backup 폴더를 골라 주세요.';return}
  const at=s.at?new Date(s.at):null,ago=at?Math.floor((Date.now()-at)/DAY):null;
  e.className='admin-note'+(s.perm===false||s.err||ago==null||ago>1?' warn':'');
  e.textContent='폴더: '+h.name+' · '+(at?'마지막 자동 백업 '+localDate(at).replaceAll('-','.')+' '+at.toTimeString().slice(0,5):'아직 백업 전')+(s.perm===false?' · ⚠ 폴더 권한이 풀렸어요. ‘지금 백업’을 누르고 ‘방문할 때마다 허용’을 골라 주세요.':'')+(s.err?' · ⚠ 마지막 오류: '+s.err:'')}).catch(()=>{e.textContent='이 PC에서는 자동 백업을 쓸 수 없어요.'})}
function bkOnAdmin(){bkDir(true).then(h=>{if(h&&localDate(new Date(bkState().at||0))!==localDate())autoBackup(false);bkRender()}).catch(()=>{})}
$('bk-pick').addEventListener('click',async()=>{if(!window.showDirectoryPicker){adminLog(['✖ 이 브라우저에서는 폴더를 고를 수 없어요. 크롬에서 해 주세요.']);return}try{const h=await showDirectoryPicker({id:'bookstory-backup',mode:'readwrite',startIn:'documents'});await bsKV.set('bkdir',h);const ok=await autoBackup(true);if(ok&&!D.empty){try{await bkData(privOf(Object.assign({},D,{events:RAW_EVENTS})))}catch(e){}}adminLog([ok?'✔ 백업 폴더를 정했어요: '+h.name+' — 오늘 백업 파일을 바로 만들었어요.':'⚠ 폴더 권한을 받지 못했어요. 다시 눌러 ‘허용’을 골라 주세요.']);bkRender()}catch(e){if(e&&e.name!=='AbortError')adminLog(['✖ '+(e.message||e)])}});
$('bk-now').addEventListener('click',async()=>{const ok=await autoBackup(true);adminLog([ok?'✔ 백업 폴더에 지금 내용을 저장했어요.':'⚠ 백업하지 못했어요. 먼저 ‘백업 폴더 고르기’를 해 주세요.']);attSummary()});
setTimeout(()=>{if(localDate(new Date(bkState().at||0))!==localDate())autoBackup(false)},8000);
setInterval(()=>{if(localDate(new Date(bkState().at||0))!==localDate())autoBackup(false)},3600000);

$('att-clear').addEventListener('click',()=>{if(!confirm('검색 PC에 저장된 출석 기록을 모두 지울까요? 먼저 내려받아 두세요.'))return;try{localStorage.removeItem(ATT_KEY)}catch(e){}attSummary()});


