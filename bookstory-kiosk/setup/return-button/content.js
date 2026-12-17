(function () {
  if (window.top !== window) return;
  var KEY = 'bookstory_go_home';
  function goHome() {
    try { sessionStorage.setItem(KEY, String(Date.now())); } catch (e) {}
    if (history.length <= 1) { window.close(); return; }
    history.back();
    // 같은 페이지 안에서만 바뀐 경우(주소만 바뀐 경우) 계속 뒤로 가기
    setTimeout(goHome, 500);
  }
  // 돌아가는 중에 독서로의 이전 페이지가 열리면 이어서 뒤로 가기
  try {
    var t0 = +sessionStorage.getItem(KEY) || 0;
    if (Date.now() - t0 < 2500) { goHome(); return; }
  } catch (e) {}
  var BASE = 'position:fixed;bottom:16px;z-index:2147483647;padding:14px 22px;font:800 18px "Malgun Gothic",sans-serif;color:#fff;border:0;border-radius:14px;box-shadow:0 6px 18px rgba(0,0,0,.3);cursor:pointer';
  var back = document.createElement('button');
  back.textContent = '◀ 뒤로';
  back.setAttribute('style', BASE + ';left:16px;background:#555');
  back.addEventListener('click', function () { history.back(); });
  document.documentElement.appendChild(back);
  var b = document.createElement('button');
  b.textContent = '⌂ 함박꽃북토리로 돌아가기';
  b.setAttribute('style', BASE + ';left:140px;background:#205cd9');
  b.addEventListener('click', goHome);
  document.documentElement.appendChild(b);
  var t;
  function arm() { clearTimeout(t); t = setTimeout(goHome, 30000); } // 30초 동안 조작이 없으면 처음 화면으로
  ['pointerdown', 'pointermove', 'keydown', 'wheel', 'touchstart'].forEach(function (e) { addEventListener(e, arm, { passive: true }); });
  arm();
})();
