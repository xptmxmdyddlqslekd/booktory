/* 교무수첩 '🌐 공개하기' 행사 → 도서관 소식·처음 화면 D-day·대기 화면에 자동으로 (Firebase shared/events, 누구나 읽기)
   - 이 사이트 파일(site-data.json)에는 저장하지 않고 보여 주기만 해요. 관리자 화면에서 고치는 건 교무수첩에서.
   - 마지막으로 받은 행사·포스터는 이 PC(IndexedDB)에 보관 → 인터넷이 끊겨도 보여요. 30분마다 새로 받아요. */
const PE_KEY='pubEvents_v1';
function pubApply(rec){const list=(rec&&rec.list)||[],imgs=(rec&&rec.imgs)||{},key=n=>String(n[0]||'').replace(/\s+/g,'')+'|'+(n[3]||''),seen=new Set(OWN.notices.map(key)),rows=[],ps=[];
 list.forEach(e=>{if(!e||!e.title)return;const pid=imgs[e.id]?'fs-'+e.id:'';const r=[String(e.title),'',[e.target?'대상: '+e.target:'',e.desc||''].filter(Boolean).join(' · '),e.start||'',e.end||'',e.time||'',e.place||'',pid];if(seen.has(key(r)))return;r[1]=composeDate(r);if(pid)ps.push({id:pid,src:imgs[e.id],name:e.title,until:e.end||e.start||''});rows.push(r)});
 D.notices=[...OWN.notices,...rows];D.posters=[...OWN.posters,...ps];
 const pn=$('pub-note');if(pn){pn.hidden=false;pn.textContent='🌐 교무수첩에서 공개한 행사 '+rows.length+'개도 자동으로 나와요'+(rec&&rec.at?' (마지막으로 받은 때: '+new Date(rec.at).toLocaleString('ko-KR',{month:'numeric',day:'numeric',hour:'2-digit',minute:'2-digit'})+')':'')+'. 고치려면 교무수첩에서 고쳐 주세요. 이 탭에 직접 넣은 소식도 그대로 같이 나와요.'}
 try{newsBadge()}catch(e){}try{hwRender()}catch(e){}}
async function pubFetch(){const C=window.BS_CLOUD||{},base='https://firestore.googleapis.com/v1/projects/'+encodeURIComponent(C.projectId||'library-103be')+'/databases/(default)/documents/shared/',key=C.apiKey?'key='+encodeURIComponent(C.apiKey):'';
 const get=async(id,mask)=>{const ctl=new AbortController(),t=setTimeout(()=>ctl.abort(),20000);try{const q=[key,mask?'mask.fieldPaths='+mask:''].filter(Boolean).join('&');const r=await fetch(base+encodeURIComponent(id)+(q?'?'+q:''),{cache:'no-store',signal:ctl.signal});if(r.status===404)return null;if(!r.ok)throw new Error('http '+r.status);return (await r.json()).fields||{}}finally{clearTimeout(t)}};
 const f=await get('events');let list=[];try{list=JSON.parse((f&&f.json&&f.json.stringValue)||'[]')}catch(e){list=[]}if(!Array.isArray(list))list=[];
 const old=(await window.bsKV.get(PE_KEY).catch(()=>null))||{},imgs={},ats={},t0=todayN();
 for(const e of list){if(!e||!e.id||!/^fs:/.test(e.poster||''))continue;const endS=e.end||e.start;if(endS&&day(endS)<t0-60)continue;const doc=e.poster.slice(3);
  try{const m=await get(doc,'at'),at=m&&m.at?String(m.at.integerValue||m.at.stringValue||''):'';if(old.imgs&&old.imgs[e.id]&&old.ats&&old.ats[e.id]===doc+'@'+at){imgs[e.id]=old.imgs[e.id];ats[e.id]=old.ats[e.id];continue}
   const g=await get(doc);const src=g&&g.data&&g.data.stringValue;if(src&&/^data:image\//.test(src)){imgs[e.id]=src;ats[e.id]=doc+'@'+at}}catch(err){if(old.imgs&&old.imgs[e.id]){imgs[e.id]=old.imgs[e.id];ats[e.id]=old.ats&&old.ats[e.id]}}}
 const rec={at:Date.now(),list,imgs,ats};try{await window.bsKV.set(PE_KEY,rec)}catch(e){}pubApply(rec)}
window.bsKV.get(PE_KEY).then(r=>{if(r)pubApply(r)}).catch(()=>{});
setTimeout(()=>pubFetch().catch(()=>{}),3000);setInterval(()=>pubFetch().catch(()=>{}),30*60000);

