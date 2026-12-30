/* 독서로 검색 결과로 바로 가기: SchoolSearch → SchoolSearchResult?searchKeyword=제목 */
function searchKeyword(t){const s=String(t).trim(),cut=x=>x.split(/\.\s*\[?\d|\s:\s|:\s/)[0].replace(/\s*\[.*?\]\s*$/,'').trim();let k=cut(s.replace(/^\s*\(.*?\)\s*/,''));if([...k].length<=3||(!/[가-힣]/.test(k)&&k.length<=6)){const m=s.match(/^\s*\((.*?)\)\s*(.*)$/);let f=m?m[1].replace(/[,\s]+$/,'')+' '+m[2]:s;f=f.split(/\.\s*\[?\d/)[0].replace(/\s*:\s*/g,' ').replace(/\s*\[.*?\]\s*$/,'').replace(/\s+/g,' ').trim();if([...f].length>[...k].length)k=f}if([...k].length<=2){const g=s.split(/\s:\s|:\s/)[0].replace(/\s*\[.*?\]\s*$/,'').trim();if(g.length>k.length)k=g}return k||s}
function bookSearchUrl(t){const u=D.searchUrl||'';return /\/SchoolSearch\?/.test(u)?u.replace('/SchoolSearch?','/SchoolSearchResult?searchKeyword='+encodeURIComponent(searchKeyword(t))+'&'):u}

/* ===== 이용 통계 (세션당 기능별 1회) ===== */
const USE_KEY='bookstory_usage_v1',USE_NAMES={checkin:'출석 체크',records:'도서관 기록 보기',lucky:'책 뽑기',book:'책 바코드 찍기',locate:'책 위치 찾기',news:'도서관 소식',newbooks:'새로 온 책',search:'독서로 검색',like:'👍 추천',points:'🛒 포인트 상점 구매'};
let useSession=new Set();
function useNewSession(){useSession=new Set()}
function useLog(f){if(useSession.has(f))return;useSession.add(f);try{const o=JSON.parse(localStorage.getItem(USE_KEY)||'{}'),d=localDate();o[d]=o[d]||{};o[d][f]=(o[d][f]||0)+1;localStorage.setItem(USE_KEY,JSON.stringify(o))}catch(e){}}
function useLoad(){try{return JSON.parse(localStorage.getItem(USE_KEY)||'{}')}catch(e){return {}}}

['search-home','search-side','lucky-search','bi-search'].forEach(id=>$(id).addEventListener('click',()=>{try{useLog('search')}catch(e){}}));

