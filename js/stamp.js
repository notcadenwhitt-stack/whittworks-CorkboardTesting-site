/* stamp.js: the main button's click. The disc slides to the right end,
   gives one small press, and then the link does its job: a same-page link
   falls to its section with an eased scroll, any other link opens.
   Without this file the buttons are ordinary links. Nothing here runs for
   people who ask for reduced motion, or on the cork board. */
(function () {
  'use strict';
  var reduce = window.matchMedia && window.matchMedia('(prefers-reduced-motion: reduce)').matches;
  if (reduce) return;

  var SLIDE = 320, CLICK = 480;

  /* Starts slowly, gathers speed, lands softly: water going over a ledge. */
  function fall(t) { return t < 0.5 ? 16 * t * t * t * t * t : 1 - Math.pow(-2 * t + 2, 5) / 2; }

  function scrollToEl(el, done) {
    var from = window.pageYOffset;
    var to = Math.min(el.getBoundingClientRect().top + from,
      document.documentElement.scrollHeight - window.innerHeight);
    var dist = to - from;
    var dur = Math.max(700, Math.min(1500, Math.abs(dist) * 0.35));
    var root = document.documentElement, prev = root.style.scrollBehavior, start = null;
    root.style.scrollBehavior = 'auto';
    function step(now) {
      if (start === null) start = now;
      var t = Math.min(1, (now - start) / dur);
      window.scrollTo(0, from + dist * fall(t));
      if (t < 1) requestAnimationFrame(step);
      else { root.style.scrollBehavior = prev; done(); }
    }
    requestAnimationFrame(step);
  }

  /* Every other link to another page of this site opens with the same disc,
     from where it was clicked. Links another script has already handled
     (the board opening in place) are left alone. */
  document.addEventListener('click', function (e) {
    var l = e.target.closest && e.target.closest('a[href]');
    if (!l || l.classList.contains('stamp') || l.target === '_blank' || l.hasAttribute('download')) return;
    if (e.defaultPrevented || e.button !== 0 || e.metaKey || e.ctrlKey || e.shiftKey || e.altKey) return;
    if (l.origin !== location.origin || (l.pathname === location.pathname && l.search === location.search)) return;
    try { sessionStorage.setItem('ww-reveal-at', Math.round(e.clientX) + ',' + Math.round(e.clientY)); } catch (err) {}
  });

  document.addEventListener('click', function (e) {
    var a = e.target.closest && e.target.closest('.editorial a.stamp');
    if (!a || a.classList.contains('is-go')) return;
    if (e.defaultPrevented || e.button !== 0 || e.metaKey || e.ctrlKey || e.shiftKey || e.altKey) return;
    var href = a.getAttribute('href') || '';
    var target = null;
    if (href.charAt(0) === '#' && href.length > 1) {
      try { target = document.querySelector('.editorial ' + href) || document.querySelector(href); } catch (err) { target = null; }
      if (!target) return;
    }
    e.preventDefault();
    a.classList.add('is-go');
    setTimeout(function () { a.classList.add('is-click'); }, SLIDE);
    setTimeout(function () {
      function reset() { a.classList.remove('is-go', 'is-click'); }
      if (target) {
        scrollToEl(target, function () {
          if (history.replaceState) history.replaceState(null, '', href);
          if (!target.hasAttribute('tabindex')) target.setAttribute('tabindex', '-1');
          target.focus({ preventScroll: true });
          setTimeout(reset, 300);
        });
      } else {
        try {
          var r = a.getBoundingClientRect();
          sessionStorage.setItem('ww-reveal-at', Math.round(r.right - 27) + ',' + Math.round(r.top + r.height / 2));
        } catch (err) {}
        window.location.href = a.href;
        setTimeout(reset, 1200);
      }
    }, SLIDE + CLICK);
  });
})();
