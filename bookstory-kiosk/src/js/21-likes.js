/* ===== 학생 👍 추천: 대출증 찍은 학생 · 반납한 책 · 1책 1회 · 하루 5권 · 2명 이상만 공개 ===== */
const LIKE_KEY='bookstory_likes_v1',LIKE_HIDE_KEY='bookstory_likehide_v1',LIKE_CFG_KEY='bookstory_likecfg_v1',LIKE_MIN=2;
function likeCfg(){try{return Object.assign({limit:true,max:2},JSON.parse(localStorage.getItem(LIKE_CFG_KEY)||'{}'))}catch(e){return {limit:true,max:2}}}
function likeHideSet(){try{return new Set(JSON.parse(localStorage.getItem(LIKE_HIDE_KEY)||'[]'))}catch(e){return new Set()}}
function likeLoad(){try{return JSON.parse(localStorage.getItem(LIKE_KEY)||'{}')}catch(e){return null}}
function likeSave(o){try{localStorage.setItem(LIKE_KEY,JSON.stringify(o));bkSoon();return true}catch(e){return false}}
const likeHidden=t=>likeHideSet().has(t)||(D.likeHide||[]).some(h=>h&&String(t).includes(h));
function likeTop(n){const o=likeLoad()||{},c=new Map();Object.values(o).forEach(m=>Object.keys(m).forEach(t=>c.set(t,(c.get(t)||0)+1)));return [...c].filter(([t,k])=>k>=LIKE_MIN&&!likeHidden(t)).sort((a,b)=>b[1]-a[1]||a[0].localeCompare(b[0],'ko')).slice(0,n)}
function likeCount(t){const o=likeLoad()||{};let k=0;Object.values(o).forEach(m=>{if(m[t])k++});return k}
function likeButton(code,title){const o=likeLoad();if(!o)return null;const b=el('button','like-btn');b.type='button';const mine=o[code]||{};const upd=()=>{const on=!!(likeLoad()||{})[code]?.[title];b.classList.toggle('on',on);b.textContent=on?'👍 추천함':'👍 추천해요';b.setAttribute('aria-pressed',String(on));b.title=on?'다시 누르면 추천 취소':'친구들에게 추천하고 싶으면 눌러 주세요'};upd();b.dataset.t=title;b._upd=upd;
 b.addEventListener('click',ev=>{ev.stopPropagation();const o=likeLoad()||{},m=o[code]=o[code]||{};if(m[title]){delete m[title]}else{const today=localDate(),n=Object.values(m).filter(d=>d===today).length,cf=likeCfg();if(cf.limit&&n>=cf.max){mineMsgTemp('오늘은 '+cf.max+'권까지 추천할 수 있어요. 내일 또 추천해 주세요!');return}m[title]=today;useLog('like')}likeSave(o);upd()});return b}
