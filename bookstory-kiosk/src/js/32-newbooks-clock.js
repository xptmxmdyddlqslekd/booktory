/* 새로 온 책: 장서 목록의 등록일이 최근 60일 안인 책 (책을 누르면 위치·독서로 검색) */
const newDlg=$('newbooks');
function newBooks(){if(!D.bi)return [];const lim=iso(day(localDate())-60),nb=[];D.bi.forEach((x,i)=>{if(x&&x[5]&&x[5]>=lim&&okBook(i))nb.push(i)});return nb.sort((a,b)=>D.bi[b][5].localeCompare(D.bi[a][5])||D.books[a][0].localeCompare(D.books[b][0],'ko'))}
function openNewBooks(){const nb=newBooks();if(!nb.length)return;hideAttract();hideTip();useLog('newbooks');[news,lucky,mine].forEach(d=>{if(d&&d.open)d.close()});qReset();
 $('nb-sub').textContent='최근 두 달 동안 들어온 책 '+nb.length+'권이에요. 궁금한 책을 눌러 보세요.';const ol=clear('nb-list');
 nb.slice(0,100).forEach(i=>{const x=D.bi[i],li=el('li'),b=el('button');b.type='button';const tx=el('span','nb-tx'),au=auNames(i)[0],d=x[5].slice(5).split('-').map(Number);tx.append(el('b',null,D.books[i][0]),el('small',null,[au,shelfOf(i)].filter(Boolean).join(' · ')));const top=el('span','nb-top');top.append(el('span','nb-new','NEW'),el('span','nb-date',d[0]+'월 '+d[1]+'일 들어옴'));b.append(top,tx,el('span','nb-go','자세히 보기 →'));b.addEventListener('click',()=>openBook(i));li.append(b);ol.append(li)});
 if(!newDlg.open)newDlg.showModal();ol.scrollTop=0;$('nb-done').focus({preventScroll:true})}
['nb-close','nb-done'].forEach(id=>$(id).addEventListener('click',()=>newDlg.close()));newDlg.addEventListener('click',ev=>{if(ev.target===newDlg)newDlg.close()});
/* 시계 */
function clockTick(){const d=new Date(),h=d.getHours(),m=String(d.getMinutes()).padStart(2,'0');$('clk-ap').textContent=h<12?'오전':'오후';$('clk-hm').textContent=(h%12||12)+':'+m;$('clk-d').textContent=(d.getMonth()+1)+'월 '+d.getDate()+'일 '+'일월화수목금토'[d.getDay()]+'요일'}
clockTick();setInterval(clockTick,10000);
renderReco();window.addEventListener('pageshow',ev=>{if(ev.persisted){qReset();renderReco()}});

