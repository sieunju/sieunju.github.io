(function () {
  var root = document.documentElement;

  document.querySelector('.theme-toggle').addEventListener('click', function () {
    var current = root.dataset.theme ||
      (matchMedia('(prefers-color-scheme: dark)').matches ? 'dark' : 'light');
    var next = current === 'dark' ? 'light' : 'dark';
    root.dataset.theme = next;
    localStorage.setItem('theme', next);
  });

  document.getElementById('year').textContent = new Date().getFullYear();

  var clock = document.getElementById('clock');
  // 방문자의 시간대와 무관하게 항상 한국 시간을 보여준다
  var kst = new Intl.DateTimeFormat('en-GB', {
    timeZone: 'Asia/Seoul', hourCycle: 'h23', hour: '2-digit', minute: '2-digit', second: '2-digit'
  });

  function createCell(char) {
    var cell = document.createElement('span');
    if (char !== ':') {
      cell.className = 'slot';
      cell.innerHTML = '<span class="reel"><span></span></span>';
    }
    (cell.querySelector('.reel span') || cell).textContent = char;
    clock.appendChild(cell);
  }

  function roll(cell, char) {
    var reel = cell.firstChild;
    // 백그라운드 탭에서는 transitionend가 오지 않을 수 있어, 이전 회전을 먼저 정리한다
    cell.classList.remove('roll');
    while (reel.children.length > 1) reel.removeChild(reel.firstChild);
    if (reel.textContent === char) return;

    var next = document.createElement('span');
    next.textContent = char;
    reel.appendChild(next);
    void reel.offsetHeight;
    cell.classList.add('roll');
  }

  function tick() {
    var time = kst.format(new Date());
    clock.setAttribute('aria-label', time);
    time.split('').forEach(function (char, i) {
      var cell = clock.children[i];
      if (!cell) createCell(char);
      else if (char !== ':') roll(cell, char);
    });
    // 다음 초의 시작에 맞춰 예약해 오차가 쌓이지 않게 한다
    setTimeout(tick, 1000 - (Date.now() % 1000));
  }
  tick();

  document.querySelectorAll('.reveal').forEach(function (el, i) {
    setTimeout(function () { el.classList.add('show'); }, 120 * i);
  });
})();
