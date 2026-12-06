/* reveal.js: runs in <head>, before the first paint of an arriving page,
   so the page-to-page animation in css/editorial.css knows whether the
   visitor came through the main button and where its disc was. Not
   deferred on purpose. The mark comes off when the animation ends. */
(function () {
  try {
    var root = document.documentElement;
    /* The entrance animations (js/motion.js) may hide things before they
       arrive, so say so before first paint. Never for reduced motion. */
    if (!(window.matchMedia && window.matchMedia('(prefers-reduced-motion: reduce)').matches)) root.classList.add('m-on');
    /* An early test page could leave a choice of transition in this tab's
       storage, which switched the disc off. That choice is gone. */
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
