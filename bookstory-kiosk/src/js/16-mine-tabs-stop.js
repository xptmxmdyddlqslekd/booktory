/* 출석 체크 안의 탭 */
function mineTab(t){document.querySelectorAll('[data-mt]').forEach(b=>{const on=b.dataset.mt===t;b.setAttribute('aria-selected',String(on));$('mtp-'+b.dataset.mt).hidden=!on});$('mine-result').scrollTop=0}
document.querySelectorAll('[data-mt]').forEach(b=>b.addEventListener('click',()=>mineTab(b.dataset.mt)));

/* 키오스크 끄기: 다운로드 폴더에 신호 파일을 만들고 창 닫기 → kiosk.bat이 다시 켜지 않음 */
$('kiosk-stop').addEventListener('click',()=>{if(!confirm('검색 PC 키오스크를 끌까요?'))return;const a=document.createElement('a');a.href=URL.createObjectURL(new Blob(['stop'],{type:'text/plain'}));a.download='bookstory-stop.txt';document.body.append(a);a.click();adminLog(['끄기 신호를 보냈습니다. 잠시 후 화면이 닫힙니다.','닫히지 않으면 Alt+F4를 누르세요. (다시 켜지지 않습니다)']);setTimeout(()=>{try{window.close()}catch(e){}},1500)});

