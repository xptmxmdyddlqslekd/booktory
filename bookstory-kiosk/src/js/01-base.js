/* 책 목록(D.books)과 책 정보(D.bi) 길이가 다르면(인터넷이 안 될 때 변환해서 옛 D.bi가 남은 경우) 남는 칸을 잘라 오류 방지 */
if(Array.isArray(D.bi)&&Array.isArray(D.books)&&D.bi.length>D.books.length)D.bi.length=D.books.length;
const $=id=>document.getElementById(id);
const DAY=86400000;
const fmt=n=>Number(n).toLocaleString('ko-KR'),iso=n=>new Date(n*DAY).toISOString().slice(0,10),day=s=>Math.floor(Date.parse(s+'T00:00:00Z')/DAY),origin=day(D.start),rawLast=day(D.end),last=rawLast;/* 대출 기록은 매주 금요일에 넣어요 → 넣은 날까지 그대로 보여 줘요(예전엔 지난달 말까지로 잘랐음) */
/* 마지막 달이 다 채워지지 않았으면(예: 10.2까지) 그 달은 빼고 지난달 말일까지만 사용 */
const RAW_EVENTS=D.events;/* 이 사이트에 직접 넣은 소식·포스터(관리자 화면에서 고치고 저장하는 것) — 교무수첩 공개 행사는 아래에서 D.notices·D.posters에 더해서 보여 주기만 함 */const OWN={notices:(D.notices||[]).slice(),posters:(D.posters||[]).slice()};D.events=D.events.filter(r=>origin+r[0]<=last);
const state={tab:'overview',from:origin,to:last,grade:null,cls:null};let current,idle;
const names={overview:'우리 도서관, 한눈에',class:'우리 반의 대출 이야기',books:'어떤 책을 대출했을까요?'};
function el(tag,cls,text){const e=document.createElement(tag);if(cls)e.className=cls;if(text!=null)e.textContent=text;return e}
function clear(id){const e=$(id);e.replaceChildren();return e}
function short(n){const d=new Date(n*DAY);return (d.getUTCMonth()+1)+'월 '+d.getUTCDate()+'일'}
function range(a,b){return short(a)+' ~ '+short(b)}
function className(i){return D.classes[i][0]+'학년 '+D.classes[i][1]+'반'}
function countNode(n,unit,tag='strong'){const e=el(tag,null,fmt(n));e.append(el('small',null,unit));return e}
function empty(parent,text){const e=el(parent.matches('ol,ul')?'li':'div','empty');e.append(el('p',null,text));parent.append(e)}
function monthStart(n){const d=new Date(n*DAY);return Math.floor(Date.UTC(d.getUTCFullYear(),d.getUTCMonth(),1)/DAY)}
function monthEnd(n){const d=new Date(n*DAY);return Math.floor(Date.UTC(d.getUTCFullYear(),d.getUTCMonth()+1,0)/DAY)}

