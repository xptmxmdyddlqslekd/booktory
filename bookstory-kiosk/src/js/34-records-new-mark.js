/* 기록 갱신 알림: 변환해서 저장한 날부터 7일 동안 '우리 도서관 기록'에 NEW, 기록 화면에 기준일 */
(function(){const ld=new Date(last*DAY),m=ld.getUTCMonth()+1,dd=ld.getUTCDate();
 const sub=$('enter-sub');if(sub)sub.textContent=m+'월 '+dd+'일까지 기록';
 let up=D.updated?Math.floor(Date.parse(D.updated+'T00:00:00Z')/DAY):NaN,td=Math.floor(Date.parse(localDate()+'T00:00:00Z')/DAY);
 $('data-date').textContent=m+'월 '+dd+'일까지의 기록'+(Number.isFinite(up)?' · '+D.updated.slice(5).replace('-','.').replace(/^0/,'').replace('.0','.')+' 업데이트':'');
 const nw=$('enter-new');if(nw&&Number.isFinite(up)&&td-up>=0&&td-up<=7){nw.textContent=m+'월 기록';nw.append(el('b',null,'NEW'));nw.hidden=false;$('enter').setAttribute('aria-label','우리 도서관 기록, '+m+'월 기록이 새로 올라왔어요')}})();

if(localDate().slice(0,7)==='2026-12'&&$('beta-note'))$('beta-note').hidden=false;
