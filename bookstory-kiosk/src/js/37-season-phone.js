/* ===== 계절 꾸미기: 12~2월 눈 덮인 마을 + 눈 내림, 12/1~12/25 크리스마스 전구 ===== */
(function(){const t=localDate(),m=+t.slice(5,7),md=t.slice(5);let test='';try{test=localStorage.getItem('bookstory_season_test')||''}catch(e){}
 const winter=test?test!=='off':(m===12||m<=2),xmas=test?test==='xmas':(md>='12-01'&&md<='12-25');if(!winter)return;
 document.documentElement.style.setProperty('--scene','url(assets/scene-winter.jpg)');document.body.classList.add('season-winter');
 const still=matchMedia('(prefers-reduced-motion: reduce)').matches;
 function snow(host,before){const c=document.createElement('canvas');c.className='snow';host.insertBefore(c,before||null);const g=c.getContext('2d');let W=0,H=0,F=[];
  function size(){W=c.width=host.clientWidth;H=c.height=host.clientHeight;const n=Math.round(W*H/16000);F=Array.from({length:Math.min(n,140)},()=>({x:Math.random()*W,y:Math.random()*H,r:1+Math.random()*2.6,s:.3+Math.random()*.9,d:Math.random()*6}))}
  function draw(){g.clearRect(0,0,W,H);g.fillStyle='rgba(255,255,255,.85)';for(const f of F){g.beginPath();g.arc(f.x,f.y,f.r,0,7);g.fill()}}
  function step(){if(!host.isConnected)return;if(document.querySelector('dialog[open]')){requestAnimationFrame(step);return}if(host.offsetParent!==null||host.classList.contains('attract')&&!host.hidden){for(const f of F){f.y+=f.s;f.d+=.01;f.x+=Math.sin(f.d)*.35;if(f.y>H+4){f.y=-4;f.x=Math.random()*W}}draw()}requestAnimationFrame(step)}
  new ResizeObserver(()=>{size();draw()}).observe(host);size();draw();if(!still)requestAnimationFrame(step)}
 /* 찾기 칸 눈 덮개(몽글): 칸 너비에 맞춰 그때그때 그림, 늘어나지 않음 */
 {const q=$('q-box');if(q){let lastW=0;const mkCap=()=>{const W=q.offsetWidth+16;if(!q.offsetWidth||W===lastW)return;lastW=W;const old=q.querySelector('.snowcap2');if(old)old.remove();const H=64,T=24;let seed=7;const R=()=>{seed=(seed*16807)%2147483647;return seed/2147483647};
  let top='M0 '+(T+8)+' C0 '+(T-6)+' 10 '+(T-12)+' 22 '+(T-10),x=22;while(x<W-40){const w=34+R()*56,h=8+R()*8,nx=Math.min(W-22,x+w);top+=' Q'+((x+nx)/2).toFixed(1)+' '+(T-10-h).toFixed(1)+' '+nx.toFixed(1)+' '+(T-10+R()*3).toFixed(1);x=nx}
  top+=' C'+(W-10)+' '+(T-12)+' '+W+' '+(T-6)+' '+W+' '+(T+8);
  let bot='',bx=W;const drips=[0.09,0.27,0.52,0.71,0.9].map(f=>f*W),base=T+9;
  while(bx>0){const w=26+R()*40,nx=Math.max(0,bx-w),d=drips.find(p=>p<bx&&p>=nx);if(d){const dl=8+R()*12;bot+=' L'+(d+7).toFixed(1)+' '+base+' C'+(d+7)+' '+(base+dl)+' '+(d-7)+' '+(base+dl)+' '+(d-7)+' '+base}bot+=' Q'+((bx+nx)/2).toFixed(1)+' '+(base+3+R()*4).toFixed(1)+' '+nx.toFixed(1)+' '+base;bx=nx}
  const c=document.createElement('div');c.className='snowcap2';c.setAttribute('aria-hidden','true');
  c.innerHTML='<svg width="'+W+'" height="'+H+'" viewBox="0 0 '+W+' '+H+'" style="display:block;overflow:visible"><defs><linearGradient id="capsn" x1="0" y1="0" x2="0" y2="1"><stop offset="0" stop-color="#ffffff"/><stop offset=".6" stop-color="#f6f9ff"/><stop offset="1" stop-color="#d9e6f8"/></linearGradient></defs><path d="'+top+bot+' Z" fill="url(#capsn)"/><path d="'+top+'" fill="none" stroke="#fff" stroke-width="2" opacity=".9"/></svg>';
  q.prepend(c)};
  mkCap();if(window.ResizeObserver)new ResizeObserver(mkCap).observe(q)}}
 const art=document.querySelector('.welcome-art');if(art)snow(art,art.querySelector('.art-panel'));
 const at=$('attract');if(at)snow(at,at.firstChild);
 if(xmas&&art){const L=document.createElement('div');L.className='xmas-lights';L.setAttribute('aria-hidden','true');const cols=['#ff4d4d','#ffd84d','#4dd2ff','#5cff8a','#ff8af0'];let h='';for(let i=0;i<26;i++)h+='<i style="--c:'+cols[i%5]+';--d:'+(i%3)*.5+'s"></i>';L.innerHTML=h;art.append(L);
  const lab=art.querySelector('.art-label');if(lab)lab.insertAdjacentHTML('beforeend',' · 🎄 메리 크리스마스')}
})();

/* 휴대폰: 검색칸 안내는 짧게, 기록 화면 아래 링크는 '메뉴' 버튼 하나로 */
{const sm=matchMedia('(max-width:560px)'),qh=$('q-home'),ph=qh?qh.placeholder:'';const fit=()=>{if(qh)qh.placeholder=sm.matches?'제목이나 작가':ph};if(sm.addEventListener)sm.addEventListener('change',fit);fit();
 const sb=document.querySelector('.sidebar-bottom');if(sb){const mb=el('button','nav-menu-btn','☰');mb.id='nav-menu-btn';mb.type='button';mb.setAttribute('aria-label','메뉴');mb.title='메뉴';mb.setAttribute('aria-expanded','false');const shut=()=>{sb.classList.remove('open');mb.setAttribute('aria-expanded','false');mb.textContent='☰';mb.setAttribute('aria-label','메뉴')};
  mb.addEventListener('click',()=>{if(sb.classList.contains('open'))shut();else{sb.classList.add('open');mb.setAttribute('aria-expanded','true');mb.textContent='✕';mb.setAttribute('aria-label','메뉴 닫기')}});sb.prepend(mb);sb.addEventListener('click',ev=>{const t=ev.target.closest('button,a');if(t&&t!==mb)shut()})}}


