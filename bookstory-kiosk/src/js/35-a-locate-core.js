/* ===== 책 위치 찾기 계산 (검색 PC와 입력 화면 shelf/가 함께 씀) =====
   위치 자료(Firebase shared/shelfmap, 책 정보만): cells = 칸마다 첫 번째 책, corners = 따로 둔 책, flow = 칸이 이어지는 방향
   칸 하나: {r:등록번호,c:청구기호,t:제목,at} / {e:1,at} 빈 칸 / {x:1,at} 지운 칸. 두 기기에서 넣어도 칸마다 나중 것이 남아요. */
const lcInit=s=>{let o='';for(const ch of String(s||'')){const c=ch.charCodeAt(0);if(c>=0xAC00&&c<=0xD7A3)o+='ㄱㄲㄴㄷㄸㄹㅁㅂㅃㅅㅆㅇㅈㅉㅊㅋㅌㅍㅎ'[Math.floor((c-0xAC00)/588)];o+=ch}return o};
/* 청구기호 → 비교할 조각. 저자 번호는 소수처럼 비교(294 < 3) */
function lcParse(call){let s=String(call||'').trim();const p=s.match(/^([A-Za-z가-힣]+)\s+(?=\d)/),pre=p?p[1]:'';if(p)s=s.slice(p[0].length);
 const m=s.match(/^(\d{1,3}(?:\.\d+)?)\.?\s*([가-힣A-Za-z]*)(\d*)([^\s\d]*)/);if(!m)return null;const v=s.match(/\sv\.\[?(\d+)/),c=s.match(/\sc\.(\d+)/);
 return {pre,num:parseFloat(m[1]),cls:Math.floor(parseFloat(m[1])/100),au:m[2],an:m[3],wk:lcInit(m[4]),v:v?+v[1]:0,c:c?+c[1]:0}}
function lcCmp(a,b,loose){const f=(x,y)=>x<y?-1:x>y?1:0;return f(a.pre,b.pre)||f(a.num,b.num)||f(a.au,b.au)||f(a.an,b.an)||f(a.wk,b.wk)||(loose?0:f(a.v,b.v)||f(a.c,b.c))}
const lcReg=v=>String(v==null?'':v).trim().toUpperCase().replace(/^0+/,'');
function lcFaces(cells){const out=[];(cells||[]).forEach(s=>s.faces.forEach(f=>out.push({key:[s.zone,s.no,f.side].join('|'),zone:s.zone,no:String(s.no),name:s.name||'',side:f.side,label:f.label||'',hint:f.hint||'',yeon:f.yeon,dan:f.dan})));return out}
const lcFaceName=f=>f.zone+' '+f.no+'번 서가'+(f.label?' '+f.label:'');
/* 한 면의 칸 순서: 보통 1연을 위에서 아래로 다 본 뒤 2연. flow가 'row'면 맨 윗단을 옆으로 다 본 뒤 다음 단 */
function lcWalk(f,map){const row=((map&&map.flow||{})[f.key]||{}).d==='row',out=[];
 if(row)for(let j=1;j<=f.dan;j++)for(let i=1;i<=f.yeon;i++)out.push({f,i,j,k:f.key+'|'+i+'|'+j});
 else for(let i=1;i<=f.yeon;i++)for(let j=1;j<=f.dan;j++)out.push({f,i,j,k:f.key+'|'+i+'|'+j});return out}
const lcRec=(map,k)=>{const r=map&&map.cells&&map.cells[k];return r&&!r.x?r:null};
function lcCount(faces,map){let n=0,d=0;faces.forEach(f=>lcWalk(f,map).forEach(c=>{n++;if(lcRec(map,c.k))d++}));return {n,d}}
/* 청구기호 → 칸. 다음 칸까지 입력돼서 끝을 아는 칸만 답하고, 모르면 null(서가까지만 안내) */
function lcFind(faces,map,call){const p=lcParse(call);if(!p||!map||!map.cells)return null;const cnt=lcCount(faces,map),full=cnt.n>0&&cnt.n===cnt.d;let best=null;
 faces.forEach(f=>{const W=lcWalk(f,map);W.forEach((c,x)=>{const r=lcRec(map,c.k);if(!r||r.e)return;const a=lcParse(r.c);if(!a||a.pre!==p.pre||lcCmp(a,p)>0)return;
  let nx=null;for(let y=x+1;y<W.length;y++){const q=lcRec(map,W[y].k);if(!q)return;if(q.e)continue;nx=lcParse(q.c);break}
  if(nx&&nx.pre===a.pre&&lcCmp(nx,a)>=0){if(lcCmp(p,nx)>=0||(p.cls!==a.cls&&p.cls!==nx.cls))return}
  else if(!full||p.cls!==a.cls)return; /* 면이 끝나는 칸: 모든 칸이 들어와야 다른 면에 더 가까운 칸이 없는지 알 수 있음 */
  if(!best||lcCmp(a,best.a)>0)best={a,f:c.f,i:c.i,j:c.j}})});
 return best&&{f:best.f,i:best.i,j:best.j}}
const lcToday=()=>{const d=new Date();return d.getFullYear()+'-'+String(d.getMonth()+1).padStart(2,'0')+'-'+String(d.getDate()).padStart(2,'0')};
const lcLive=c=>!!c&&!c.del&&(!c.until||c.until>=lcToday());
function lcRule(rule,call){const n=s=>String(s||'').trim().replace(/\s+/g,' '),r=n(rule),c=n(call);if(!r)return false;return /^[A-Za-z가-힣]+$/.test(r)?c.startsWith(r+' '):c.startsWith(r)}
/* 따로 둔 책인지. reg를 알면 그 책만, 모르면 같은 제목의 등록번호 전부(regs)로 봄 → main: 여기로 안내, also: 원래 자리 안내에 덧붙임 */
function lcCorner(map,reg,regs,call){const res={main:null,also:null};Object.values(map&&map.corners||{}).filter(lcLive).sort((a,b)=>(b.at||0)-(a.at||0)).forEach(c=>{
 const S=new Set(c.regs||[]),byRule=(c.rules||[]).some(r=>lcRule(r,call)),list=reg?[lcReg(reg)]:(regs||[]),n=list.filter(r=>S.has(r)).length;if(!byRule&&!n)return;
 if(!c.both&&(byRule||n===list.length)){if(!res.main)res.main=c}else if(!res.also)res.also=c});return res}
const lcPlace=c=>[c.zone?c.zone+((c.nos||[]).length?' '+c.nos.join('·')+'번 서가':''):'',c.text||''].filter(Boolean).join(' · ');
function lcMerge(a,b){const out={v:1,cells:{},flow:{},corners:{}};['cells','flow','corners'].forEach(k=>{[a,b].forEach(m=>{const s=m&&m[k]||{};Object.keys(s).forEach(id=>{const o=out[k][id];if(!o||(s[id].at||0)>(o.at||0))out[k][id]=s[id]})})});return out}
