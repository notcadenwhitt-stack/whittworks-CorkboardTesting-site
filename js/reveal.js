(function () {
  try {
    var root = document.documentElement;

    if (!(window.matchMedia && window.matchMedia('(prefers-reduced-motion: reduce)').matches)) root.classList.add('m-on');

    sessionStorage.removeItem('ww-reveal-kind');
    var at = sessionStorage.getItem('ww-reveal-at');
    sessionStorage.removeItem('ww-reveal-at');
    if (!at) return;
    var p = at.split(',');
    root.style.setProperty('--rx', p[0] + 'px');
    root.style.setProperty('--ry', p[1] + 'px');
    root.setAttribute('data-reveal-in', '');
    var clear = function () { root.removeAttribute('data-reveal-in'); };
    if ('onpagereveal' in window) {
      window.addEventListener('pagereveal', function (e) {
        if (e.viewTransition) e.viewTransition.finished.then(clear, clear); else clear();
      });
    } else {
      clear();
    }
  } catch (err) {}
})();
