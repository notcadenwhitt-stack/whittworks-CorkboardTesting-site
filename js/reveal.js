(function () {
  try {
    var root = document.documentElement;
    var kind = sessionStorage.getItem('ww-reveal-kind');
    if (kind) root.setAttribute('data-reveal', kind);
    var at = sessionStorage.getItem('ww-reveal-at');
    sessionStorage.removeItem('ww-reveal-at');
    if (!at || kind) return;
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
