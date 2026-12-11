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

  document.querySelectorAll('.reveal').forEach(function (el, i) {
    setTimeout(function () { el.classList.add('show'); }, 120 * i);
  });
})();
