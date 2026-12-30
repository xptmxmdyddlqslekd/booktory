/* 독서교실 방탈출 '로즈를 깨워라' 그림 모음. 모두 직접 그린 그림(SVG)이고, 화면과 인쇄물이 같이 써요. */
const ART=(()=>{
const C={ink:'#16263a',night:'#22384f',pine:'#1f4b43',pine2:'#2f6a58',sea:'#2f6f86',sea2:'#4b93a5',sand:'#e6d0a0',sand2:'#cfb27c',rust:'#d9603a',sun:'#f2b544',snow:'#f4f1e6',sky:'#8fb6c2',wood:'#8a5a3c',wood2:'#6d442d',grey:'#a9b4b4'};
const TEAM={wave:{name:'파도',color:'#2f6f86'},wood:{name:'숲',color:'#2c6a4c'},sky:{name:'하늘',color:'#c2532f'},snow:{name:'눈',color:'#5b5a94'}};
/* 모둠 표시: 손으로도 따라 그리기 쉬운 모양 (100x100) */
const symPath={
 wave:'<path d="M8 40q14-18 28 0t28 0t28 0M8 64q14-18 28 0t28 0t28 0"/>',
 wood:'<path d="M50 10L24 46H38L18 76H82L62 46H76ZM50 76V93"/>',
 sky:'<path d="M8 42Q30 22 50 54Q70 22 92 42M34 74Q43 65 50 78Q57 65 66 74"/>',
 snow:'<path d="M50 8V92M14 29L86 71M14 71L86 29M38 16L50 28L62 16M38 84L50 72L62 84M16 45L30 38L28 22M84 55L70 62L72 78M16 55L30 62L28 78M84 45L70 38L72 22"/>'};
const sym=(k,color='currentColor',w=8)=>`<svg viewBox="0 0 100 100" class="sym" aria-hidden="true"><g fill="none" stroke="${color}" stroke-width="${w}" stroke-linecap="round" stroke-linejoin="round">${symPath[k]}</g></svg>`;
const symG=(k,x,y,s,color,w=8)=>`<g transform="translate(${x} ${y}) scale(${s/100})" fill="none" stroke="${color}" stroke-width="${w}" stroke-linecap="round" stroke-linejoin="round">${symPath[k]}</g>`;

/* 로즈: 둥근 머리와 둥근 몸, 입 없는 얼굴, 렌즈 눈, 가는 금속 팔다리, 푸른 빛. 영화 그림을 옮기지 않고 특징만 살려 직접 그렸어요. */
function robot(awake=false,lamps=[]){
 const ks=['wave','wood','sky','snow'],W='#eceee6',W2='#c9d0cb',M='#7d8a8f',D='#3d4a52',B='#7fd4ea';
 const tube=(d,w)=>`<path d="${d}" fill="none" stroke="${D}" stroke-width="${w+5}" stroke-linecap="round"/><path d="${d}" fill="none" stroke="${M}" stroke-width="${w}" stroke-linecap="round"/><path d="${d}" fill="none" stroke="${D}" stroke-width="${w}" stroke-dasharray="2.500 11" opacity=".55"/>`;
 const leg=x=>`${tube(`M${x*32} 172L${x*36} 236`,13)}<path d="M${x*36-15} 208q15-10 30 0l4 36h-38z" fill="${W}" stroke="${M}" stroke-width="2.500"/><path d="M${x*36+4} 204q8 1 11 4l4 36h-12z" fill="${W2}"/><path d="M${x*36-32} 268q0-28 32-28t32 28z" fill="${W}" stroke="${M}" stroke-width="2.500"/><path d="M${x*36+8} 241q24 4 24 27h-18q2-18-6-27z" fill="${W2}"/><path d="M${x*36-32} 264h64v4h-64z" fill="${D}"/>`;
 const arm=x=>`${tube(`M${x*82} 62Q${x*116} 88 ${x*112} 142`,12)}<circle cx="${x*82}" cy="60" r="17" fill="${W}" stroke="${M}" stroke-width="2.500"/><circle cx="${x*82}" cy="60" r="7" fill="${M}"/><g transform="translate(${x*112} 146)"><path d="M-10 26l-4 20M0 30v22M10 26l4 20" stroke="${D}" stroke-width="8" stroke-linecap="round"/><path d="M-16 0q16-12 32 0v18q0 14-16 14t-16-14z" fill="${W}" stroke="${M}" stroke-width="2.500"/><path d="M5-6q8 2 11 6v18q0 11-9 13q4-16-2-37z" fill="${W2}"/><path d="M-13 8h26" stroke="${awake?B:M}" stroke-width="3.500"/></g>`;
 return `<g class="robot ${awake?'awake':''}">
 <g class="r-leg">${leg(-1)}${leg(1)}</g><g class="r-arm l">${arm(-1)}</g><g class="r-arm r">${arm(1)}</g>
 <circle cx="0" cy="98" r="88" fill="${W}" stroke="${M}" stroke-width="2.500"/><path d="M34 17a88 88 0 0 1 0 162q34-32 34-81T34 17z" fill="${W2}"/><path d="M-84 72Q0 40 84 72" fill="none" stroke="${M}" stroke-width="2.500"/><path d="M-72 149Q0 178 72 149" fill="none" stroke="${M}" stroke-width="2.500"/>
 <path class="glow" d="M-42 35Q0 21 42 35" fill="none" stroke="${B}" stroke-width="6" stroke-linecap="round"/>
 <path d="M58 128l12-9M61 137l9-6" stroke="${M}" stroke-width="2.500" stroke-linecap="round"/>
 ${ks.map((k,i)=>{const x=-50+(i%2)*52,y=57+Math.floor(i/2)*46,on=lamps.includes(k);return `<rect x="${x}" y="${y}" width="48" height="42" rx="12" fill="${on?C.sun:'#56646c'}" class="lamp ${on?'on':''}" data-k="${k}"/>${symG(k,x+10,y+7,28,on?C.ink:'#a3afb3',9)}`}).join('')}
 <g class="r-head"><path d="M-17-4h34v18q-17 7-34 0z" fill="${D}"/><path d="M-17 2h34M-17 8h34" stroke="${M}" stroke-width="2.500"/>
 <rect x="-76" y="-78" width="16" height="36" rx="7" fill="${M}"/><rect x="60" y="-78" width="16" height="36" rx="7" fill="${M}"/>
 <circle cx="0" cy="-62" r="67" fill="${W}" stroke="${M}" stroke-width="2.500"/><path d="M28-123a67 67 0 0 1 0 122q27-24 27-61t-27-61z" fill="${W2}"/><path d="M-60-92Q0-114 60-92" fill="none" stroke="${M}" stroke-width="2.500"/>
 <path class="glow" d="M-20-113Q0-118 20-113" fill="none" stroke="${B}" stroke-width="5" stroke-linecap="round"/>
 ${[-27,27].map(x=>`<circle cx="${x}" cy="-60" r="23" fill="${M}"/><circle cx="${x}" cy="-60" r="19.500" fill="${C.ink}"/>`).join('')}
 <g class="eye-on">${[-27,27].map(x=>`<circle cx="${x}" cy="-60" r="19.500" fill="#1d3550"/><circle cx="${x}" cy="-60" r="15" fill="#2c5878"/><circle cx="${x}" cy="-60" r="10.500" fill="#1d3550"/><circle cx="${x+6}" cy="-67" r="7" fill="#fff"/><circle cx="${x-7}" cy="-55" r="3.500" fill="#fff"/><path d="M${x-25} -36q0-11 25-11t25 11z" fill="${W}"/><path d="M${x-18} -43q18-8 36 0" fill="none" stroke="${M}" stroke-width="3" stroke-linecap="round"/>`).join('')}<ellipse cx="-44" cy="-31" rx="9" ry="5" fill="#f0a58c" opacity=".7"/><ellipse cx="44" cy="-31" rx="9" ry="5" fill="#f0a58c" opacity=".7"/></g>
 <g class="eye-off" fill="none" stroke="#51636e" stroke-width="4" stroke-linecap="round"><path d="M-38-57q11 7 22 0M16-57q11 7 22 0"/></g></g></g>`}

const pine=(x,y,s,c=C.pine)=>`<path transform="translate(${x} ${y}) scale(${s})" d="M0-150L-34-98H-18L-50-52H-26L-62 0H-9V24H9V0H62L26-52H50L18-98H34Z" fill="${c}"/>`;
/* 기러기 옆모습, 약 80x50 */
const goose=(x,y,s,scarf,up=true)=>`<g transform="translate(${x} ${y}) scale(${s})"><path d="M-34 6Q-14-10 10-4Q24-2 30-14Q34-24 44-22Q52-20 50-12L58-9L48-6Q42-2 38 4Q28 16 4 16Q-16 16-34 6Z" fill="#6b5140"/><path d="M30-14Q34-24 44-22Q52-20 50-12Q42-12 38-4Q32-4 30-14Z" fill="${C.ink}"/><path d="M50-15L60-9.500L48-7Z" fill="${C.sun}"/><path d="${up?'M-10 0Q-14-28-34-40Q-6-38 12-4Z':'M-10 6Q-20 28-40 34Q-8 36 12 8Z'}" fill="#8c6e55"/>${scarf?`<path d="M27-10L39-1L35 6L22-3Z" fill="${C.rust}"/><path d="M27-1L14-16L5-12L22 4Z" fill="${C.rust}"/>`:''}</g>`;
const flake=(x,y,s,c='#fff')=>symG('snow',x,y,s,c,9);

/* 제어실 배경: 네 구역이 따로 켜져요 (1600x900) */
function island(){
 let stars='',fl='',p='';
 const R=n=>{const v=Math.sin(n*127.1+31.7)*43758.5;return v-Math.floor(v)};
 for(let i=0;i<34;i++)stars+=`<circle cx="${R(i)*1600}" cy="${R(i+50)*300}" r="${1.2+R(i+90)*2}" fill="#fff" opacity=".55"/>`;
 for(let i=0;i<26;i++)fl+=`<g class="fall" style="animation-delay:-${(R(i+7)*9).toFixed(1)}s">${flake(1010+R(i+200)*570,40+R(i+300)*380,14+R(i+400)*18)}</g>`;
 [[60,600,1.35],[165,630,1.7],[285,600,1.25],[380,628,1.5],[20,640,1.6],[235,660,1.35],[470,640,1.05]].forEach((t,i)=>p+=pine(t[0],t[1],t[2],i%2?C.pine:C.pine2));
 return `<svg class="island" viewBox="0 0 1600 900" preserveAspectRatio="xMidYMax slice" role="img" aria-label="섬에서 잠든 로봇 로즈">
 <g class="zone z-sky" data-k="sky"><rect width="1600" height="900" fill="#e39a66"/><rect width="1600" height="330" fill="#d9825a"/><rect width="1600" height="190" fill="#b9655a"/><circle cx="560" cy="330" r="92" fill="${C.sun}"/><g class="flock">${[[0,0],[-64,-30],[-128,-60],[-64,36],[-128,72],[-192,-92],[-192,108]].map((g,i)=>goose(800+g[0],190+g[1],.85,i==0,i%2==0)).join('')}</g></g>
 <g class="zone z-snow" data-k="snow"><path d="M840 640L1120 250L1240 400L1390 180L1700 640Z" fill="#6d7ea3"/><path d="M1120 250L1240 400L1160 640H840Z" fill="#8293b5"/><path d="M1390 180L1470 300L1430 290L1400 340L1360 286L1316 292ZM1120 250L1184 330L1150 326L1122 366L1090 330L1062 332Z" fill="${C.snow}"/>
 <path d="M900 640Q1160 520 1600 566V700H900Z" fill="#dfe5ea"/><g transform="translate(1330 566)"><path d="M-74 0V-62L0-112L74-62V0Z" fill="${C.wood}"/><path d="M-94-52L0-126L94-52L80-38L0-98L-80-38Z" fill="${C.snow}"/><rect x="-48" y="-50" width="36" height="32" fill="${C.sun}"/><path d="M12 0V-46H44V0Z" fill="${C.wood2}"/></g>${pine(1500,610,1.1,'#5b7d86')}${pine(1180,600,.8,'#5b7d86')}${fl}</g>
 <g class="zone z-wood" data-k="wood"><path d="M0 560Q260 520 640 640V760H0Z" fill="#3f7a5d"/>${p}<path d="M0 640Q300 600 700 690V780H0Z" fill="#2c5d4a"/></g>
 <path class="beach" d="M0 730Q420 620 800 640T1600 670V900H0Z" fill="${C.sand}"/><path d="M0 790Q500 720 900 742T1600 760V900H0Z" fill="${C.sand2}" opacity=".5"/>
 <g class="zone z-wave" data-k="wave"><path class="w1" d="M-80 800q50-34 100 0t100 0t100 0t100 0t100 0t100 0t100 0t100 0t100 0t100 0t100 0t100 0t100 0t100 0t100 0t100 0t100 0t100 0t100 0t100 0t100 0t100 0V920H-80Z" fill="${C.sea2}"/><path class="w2" d="M-60 836q50-30 100 0t100 0t100 0t100 0t100 0t100 0t100 0t100 0t100 0t100 0t100 0t100 0t100 0t100 0t100 0t100 0t100 0t100 0t100 0t100 0t100 0t100 0V920H-60Z" fill="${C.sea}"/></g>
 <g class="night"><rect width="1600" height="900" fill="${C.ink}"/>${stars}</g>
 <g class="wreck" transform="translate(1050 712) rotate(-7)"><rect x="-70" y="-64" width="140" height="84" fill="${C.wood}"/><path d="M-70-64L70 20M-70-64H70V20H-70Z" fill="none" stroke="${C.wood2}" stroke-width="9"/></g>
 <g class="hero" transform="translate(800 480) scale(.98)">${robot(false,[])}</g></svg>`}

/* 기억 스캐너 그림 4장 (400x400) */
const frame=(bg,inner)=>`<svg viewBox="0 0 400 400" class="memory"><defs><clipPath id="mc"><path d="M200 6C318 2 396 80 394 200S318 396 200 394S4 320 6 200S82 10 200 6Z"/></clipPath></defs><g clip-path="url(#mc)"><rect width="400" height="400" fill="${bg}"/>${inner}</g><path d="M200 6C318 2 396 80 394 200S318 396 200 394S4 320 6 200S82 10 200 6Z" fill="none" stroke="${C.snow}" stroke-width="9"/></svg>`;
const bob=(i,s)=>`<g class="bob" style="animation-delay:-${(i*.7%4).toFixed(1)}s">${s}</g>`;
function memWave(){const P=[[112,78,1],[212,62,0],[300,98,1],[62,140,1],[176,130,1],[256,166,0],[336,168,1],[92,214,0],[190,206,1],[290,232,1],[84,272,1],[164,280,0],[256,300,0]];
 // 줄무늬 8마리
 const fish=(x,y,st,i)=>{const d=i%2?-1:1,c=i%3==0?C.sun:i%3==1?'#e98c5a':'#dfe5d8';return `<g transform="translate(${x} ${y}) scale(${d*.92} .92)"><path d="M-30 0Q-6-26 26 0Q-6 26-30 0Z" fill="${c}"/><path d="M-26 0L-46-16V16Z" fill="${c}"/>${st?`<path d="M-12-11V11M0-13V13M10-9V9" stroke="${C.ink}" stroke-width="5"/>`:''}<circle cx="17" cy="-3" r="3" fill="${C.ink}"/></g>`};
 return frame(C.sea,`<path d="M0 0H400V44q-25 14-50 0t-50 0t-50 0t-50 0t-50 0t-50 0t-50 0t-50 0Z" fill="${C.sea2}"/><path d="M0 344Q200 312 400 350V400H0Z" fill="${C.sand}"/><path d="M96 346q-16-24 0-44t0-36M318 350q16-24 0-40t0-30" stroke="${C.pine2}" stroke-width="9" fill="none" stroke-linecap="round"/>${P.map((p,i)=>bob(i,fish(p[0],p[1]+8,p[2],i))).join('')}`)}
function memWood(){const P=[[92,104,1],[200,84,0],[308,104,1],[62,186,0],[154,176,1],[250,178,1],[344,186,0],[110,266,1],[204,262,0],[300,268,1]];
 // 눈 뜬 부엉이 6마리
 const owl=(x,y,o)=>`<g transform="translate(${x} ${y})"><path d="M-25-24L-16-32L0-27L16-32L25-24V8Q24 30 0 30T-25 8Z" fill="#a97c55"/><path d="M-13 6Q0-2 13 6Q12 24 0 25T-13 6Z" fill="#d9b98c"/>${o?`<circle cx="-10" cy="-9" r="9.500" fill="${C.sun}"/><circle cx="10" cy="-9" r="9.500" fill="${C.sun}"/><circle cx="-10" cy="-9" r="4" fill="${C.ink}"/><circle cx="10" cy="-9" r="4" fill="${C.ink}"/>`:`<path d="M-18-9q8 8 16 0M2-9q8 8 16 0" fill="none" stroke="${C.ink}" stroke-width="3.500" stroke-linecap="round"/>`}<path d="M-4-2L0 6L4-2Z" fill="${C.rust}"/></g>`;
 return frame('#1c3a44',`<circle cx="322" cy="46" r="24" fill="${C.snow}"/>${[60,150,250,345].map((x,i)=>pine(x,392,2.1,i%2?'#214f46':'#1a423c')).join('')}<path d="M20 136H380M10 220H390M30 300H370" stroke="${C.wood2}" stroke-width="11" stroke-linecap="round"/>${P.map(p=>owl(...p)).join('')}`)}
function memSky(){const P=[[318,196,1],[262,152,0],[206,112,1],[148,78,1],[258,232,1],[200,264,0],[142,298,1],[104,326,0],[176,186,1],[108,146,0],[104,226,1],[68,186,0]];
 // 목도리 두른 기러기 7마리
 return frame('#e0935f',`<rect width="400" height="120" fill="#cf7a56"/><circle cx="330" cy="318" r="50" fill="${C.sun}"/><path d="M0 372Q130 330 260 366T400 356V400H0Z" fill="#8d4f46"/>${P.map((p,i)=>bob(i,goose(p[0]-8,p[1],.78,p[2],i%2==0))).join('')}`)}
function memSnow(){const H=[[108,190,[1,0,1,1]],[284,170,[0,1,1,0]],[118,330,[1,1,0,0]],[296,322,[0,1,0,1]]];
 // 불 켜진 창문 9개
 const hut=(x,y,w)=>`<g transform="translate(${x} ${y})"><rect x="-52" y="-66" width="104" height="82" fill="${C.wood}"/><path d="M-70-62L0-112L70-62L58-48L0-88L-58-48Z" fill="${C.snow}"/>${w.map((o,i)=>{const X=-38+(i%2)*44,Y=-52+Math.floor(i/2)*34;return `<rect x="${X}" y="${Y}" width="32" height="26" fill="${o?C.sun:'#2b2a3a'}"/><path d="M${X+16} ${Y}v26M${X} ${Y+13}h32" stroke="${C.wood2}" stroke-width="3"/>`}).join('')}</g>`;
 return frame('#3b4a74',`${[[60,60],[150,40],[230,70],[330,50],[196,130],[30,130],[372,120],[200,230],[30,250],[372,230]].map((f,i)=>bob(i,flake(f[0]-10,f[1]-10,20))).join('')}<path d="M0 200Q200 170 400 190V400H0Z" fill="#8fa0c0"/><path d="M0 338Q200 310 400 330V400H0Z" fill="${C.snow}"/>${H.map(h=>hut(...h)).join('')}`)}
/* 큰 지도의 한 칸(A4 가로 퍼즐 한 장). 넷을 이으면 발자국과 바닷가 선이 이어져요. 파도 | 하늘 / 눈 | 숲 */
const BOARD={
 wave:{p:'M420 840C420 640 300 600 330 420S700 330 1188 330',c:'M90 840C60 500 60 120 420 90S900 60 1188 90',at:[330,420],uv:'로즈의'},
 sky:{p:'M0 330C300 330 480 240 600 400S760 640 760 840',c:'M0 90C300 120 700 60 940 110S1130 500 1100 840',at:[600,400],uv:'번호는?'},
 snow:{p:'M300 650C430 720 640 690 640 480S420 250 420 0',c:'M90 0C120 300 40 500 130 690S700 780 1188 740',at:[640,480],uv:'로줌'},
 wood:{p:'M760 0C760 220 560 260 560 430S700 650 930 640',c:'M1100 0C1070 300 1160 500 1060 680S400 700 0 740',at:[560,430],uv:'□□□□'}};
const bez=d=>{const n=d.match(/-?\d+/g).map(Number),o=[];let[x,y]=n;let c1=[n[2],n[3]],c2=[n[4],n[5]],e=[n[6],n[7]];const seg=(a,b,c,f)=>{for(let i=0;i<=40;i++){const t=i/40,u=1-t;o.push([0,1].map(j=>u*u*u*a[j]+3*u*u*t*b[j]+3*u*t*t*c[j]+t*t*t*f[j]))}};seg([x,y],c1,c2,e);seg(e,[2*e[0]-c2[0],2*e[1]-c2[1]],[n[8],n[9]],[n[10],n[11]]);return o};
const motif={wave:['M-44 0q22-26 44 0t44 0','M-34 0q26-30 58 0q-32 30-58 0zM-34 0l-18-16v32z'],sky:['M-40 8q20-26 40 0q20-26 40 0','M-42 16q-14-32 20-30q16-28 40-4q34-2 24 34z'],snow:['M-44 28L0-40L44 28zM-17-14L0-2L17-14','M0-30V30M-26-15L26 15M-26 15L26-15'],wood:['M0-44L-34 22H34zM0 22V42','M-40 20q0-36 26-30q14-24 30 0q26-4 24 30z']};
function board(k,o={}){const b=BOARD[k],P=[...bez(b.p),...bez(b.c)],I='#16263a';let m='';
 for(let r=0;r<5;r++)for(let c=0;c<7;c++){const x=(c+.5)*169.7+((r*7+c*5)%3-1)*14,y=(r+.5)*168+((r*3+c*2)%3-1)*12;
  if(P.some(q=>Math.hypot(q[0]-x,q[1]-y)<66)||Math.hypot(b.at[0]-x,b.at[1]-y)<130||k=='snow'&&Math.hypot(230-x,620-y)<100||k=='wood'&&Math.hypot(970-x,600-y)<100)continue;
  m+=`<path transform="translate(${x.toFixed(0)} ${y.toFixed(0)}) scale(${(.85+((r+c)%3)*.15).toFixed(2)})" d="${motif[k][(r+c*2)%3?0:1]}"/>`}
 const [X,Y]=b.at;
 return `<svg viewBox="0 0 1188 840" class="board"><rect width="1188" height="840" fill="#fff"/><g fill="none" stroke="${I}" stroke-width="6" stroke-linecap="round" stroke-linejoin="round">${m}</g><path d="${b.c}" fill="none" stroke="${I}" stroke-width="9"/><path d="${b.p}" fill="none" stroke="${I}" stroke-width="14" stroke-dasharray="2 32" stroke-linecap="round"/>`+
 `<circle cx="${X}" cy="${Y}" r="84" fill="#fff" stroke="${I}" stroke-width="8"/>`+(o.hide?`<text x="${X}" y="${Y+36}" font-size="104" font-weight="800" text-anchor="middle" fill="${I}">?</text>`:symG(k,X-55,Y-55,110,I,9))+
 (k=='snow'?`<g fill="#fff" stroke="${I}" stroke-width="8"><path d="M212 690v26M244 690v26M188 636q-24 14-22 44M268 636q24 14 22 44"/><circle cx="228" cy="654" r="42"/><path d="M186 566h12v28h-12zM258 566h12v28h-12z"/><circle cx="228" cy="580" r="36"/><path d="M200 640q28-10 56 0"/></g><g fill="${I}"><circle cx="214" cy="580" r="11"/><circle cx="242" cy="580" r="11"/></g>`:'')+
 (k=='wood'?`<path d="M950 646V536l78 28-78 30" fill="none" stroke="${I}" stroke-width="9" stroke-linejoin="round"/>`:'')+
 (o.uv?`<text x="640" y="690" font-size="150" font-weight="800" text-anchor="middle" fill="none" stroke="#7a5bd0" stroke-width="2.500" stroke-dasharray="7 6">${b.uv}</text>`:'')+'</svg>'}
const screw=()=>`<svg viewBox="0 0 100 130" class="screw"><path d="M50 4L88 25V60L50 80L12 60V25Z" fill="${C.sun}" stroke="#a36f12" stroke-width="4" stroke-linejoin="round"/><path d="M29 42h42" stroke="#7d5208" stroke-width="10" stroke-linecap="round"/><path d="M36 74V116L50 127L64 116V74" fill="#dc9c2c" stroke="#a36f12" stroke-width="4" stroke-linejoin="round"/><path d="M36 88l28-8M36 101l28-8M36 114l28-8" stroke="#a36f12" stroke-width="4"/></svg>`;
return{board,screw,C,TEAM,sym,symG,symPath,robot,island,pine,goose,mem:{wave:memWave,wood:memWood,sky:memSky,snow:memSnow}};
})();
if(typeof module!=='undefined')module.exports=ART;
