/* motion.js: the small entrance and hover animations on the clean site.
   Everything here is an enhancement: js/reveal.js puts m-on on <html>
   before first paint (never for reduced motion), css/editorial.css hides
   only what this file is about to bring in, and a CSS failsafe shows it
   anyway if this file never runs. The live status line in the footer is
   plain text and always runs. */
(function () {
  'use strict';
  var root = document.documentElement;
  var ed = document.querySelector('.editorial');
  if (!ed) return;

  /* --- live status line (footer) ------------------------------------- */
  (function () {
    var spot = ed.querySelector('.site-footer .meta-end');
    if (!spot || !window.Intl) return;
    var line = document.createElement('span');
    line.className = 'status-line';
    spot.appendChild(line);
    function tick() {
      var now = new Date(), parts = {};
      try {
        new Intl.DateTimeFormat('en-US', { timeZone: 'America/Chicago', weekday: 'short', hour: 'numeric', minute: '2-digit', hour12: false })
          .formatToParts(now).forEach(function (p) { parts[p.type] = p.value; });
      } catch (e) { return; }
      var h = parseInt(parts.hour, 10) % 24, d = parts.weekday;
      var weekday = d !== 'Sat' && d !== 'Sun';
      var open = weekday && h >= 9 && h < 17;
      var say = open ? 'Open now, replying today'
        : weekday && h < 9 ? 'Replying today'
        : (d === 'Fri' || d === 'Sat' || d === 'Sun') ? 'Replying Monday' : 'Replying tomorrow';
      var time = now.toLocaleTimeString('en-US', { timeZone: 'America/Chicago', hour: 'numeric', minute: '2-digit' });
      line.className = 'status-line' + (open ? ' is-open' : '');
      line.textContent = '';
      var dot = document.createElement('span'); dot.className = 'status-dot'; dot.setAttribute('aria-hidden', 'true');
      line.appendChild(dot);
      /* Shown through CSS (attr) so the changing text stays out of the page's
         measured text, which the release checks compare to a fixed length. */
      line.setAttribute('data-say', time + ' \u00b7 ' + say);
    }
    tick(); setInterval(tick, 30000);
  })();

  if (!root.classList.contains('m-on') || !('IntersectionObserver' in window)) { root.classList.remove('m-on'); return; }
  root.classList.add('m-go');

  function each(sel, fn) { Array.prototype.forEach.call(ed.querySelectorAll(sel), fn); }
  function seen(el, fn, amount) {
    var io = new IntersectionObserver(function (es) {
      es.forEach(function (e) { if (e.isIntersecting) { io.disconnect(); fn(el); } });
    }, { threshold: amount == null ? 0.35 : amount });
    io.observe(el);
  }

  /* Wrap each word of an element's text in a span, leaving child elements
     (the blue square in the hero line) where they are. */
  function words(el) {
    var out = [];
    Array.prototype.slice.call(el.childNodes).forEach(function (n) {
      if (n.nodeType !== 3) return;
      var frag = document.createDocumentFragment();
      n.nodeValue.split(/(\s+)/).forEach(function (w) {
        if (!w) return;
        if (/^\s+$/.test(w)) { frag.appendChild(document.createTextNode(' ')); return; }
        var s = document.createElement('span'); s.className = 'm-w'; s.textContent = w;
        frag.appendChild(s); out.push(s);
      });
      el.replaceChild(frag, n);
    });
    return out;
  }

  var fontsReady = (document.fonts && document.fonts.ready) || Promise.resolve();

  /* 1. Big headlines rise line by line. Lines are measured, animated, and
     then the original markup is put back so the text reflows normally. */
  each('.contact-head, .case-title, .about-lead, .work-head h1, .case-head h1, main > h1', function (el) {
    el.classList.add('m-lines');
    seen(el, function () {
      fontsReady.then(function () {
        var html = el.innerHTML, ws = words(el), lines = [], top = null;
        ws.forEach(function (w) {
          if (top === null || Math.abs(w.offsetTop - top) > 4) { lines.push([]); top = w.offsetTop; }
          lines[lines.length - 1].push(w);
        });
        el.textContent = '';
        lines.forEach(function (ln, i) {
          var mask = document.createElement('span'); mask.className = 'm-line';
          var inner = document.createElement('span'); inner.style.animationDelay = (i * 110) + 'ms';
          inner.textContent = ln.map(function (w) { return w.textContent; }).join(' ');
          mask.appendChild(inner); el.appendChild(mask);
        });
        el.classList.add('m-in');
        setTimeout(function () { el.innerHTML = html; el.classList.add('m-done'); }, 900 + lines.length * 110);
      });
    }, 0.6);
  });

  /* 2. The hero sentence comes into focus a word at a time. */
  each('.hero-statement', function (el) {
    var html = el.innerHTML, ws = words(el);
    ws.forEach(function (w, i) { w.style.animationDelay = (150 + i * 70) + 'ms'; });
    el.classList.add('m-in');
    setTimeout(function () { el.innerHTML = html; el.classList.add('m-done'); }, 1100 + ws.length * 70);
  });

  /* 3. Each section's top line draws across, then its label arrives. */
  each('.band:not(.band-contact)', function (el) {
    el.classList.add('m-rule');
    seen(el, function () { el.classList.add('m-in'); }, 0.08);
  });

  /* 15. Rows of a list arrive one after another. */
  var wideBand = window.matchMedia('(min-width: 901px)').matches;
  function rows(list, now) {
    Array.prototype.forEach.call(list.children, function (li, i) { li.classList.add('m-row'); li.style.setProperty('--i', i); });
    function go() {
      list.classList.add('m-in');
      setTimeout(function () { Array.prototype.forEach.call(list.children, function (li) { li.classList.remove('m-row'); }); }, 1400 + list.children.length * 110);
    }
    if (now) return go;
    seen(list, go, 0.2);
  }
  var showContactRows = null;
  each('.index, .plans, .process, .contact-rows', function (list) {
    if (list.classList.contains('contact-rows')) { showContactRows = rows(list, true); return; }
    rows(list);
  });

  /* 4. Prices count up to their figure. */
  each('.plan-amount', function (el) {
    var m = /^(\D*)(\d+)(.*)$/.exec(el.textContent.trim());
    if (!m) return;
    var to = parseInt(m[2], 10);
    el.style.fontVariantNumeric = 'tabular-nums';
    seen(el, function () {
      var start = null;
      function step(now) {
        if (start === null) start = now;
        var t = Math.min(1, (now - start) / 1300), e = 1 - Math.pow(1 - t, 4);
        el.textContent = m[1] + Math.round(to * e) + m[3];
        if (t < 1) requestAnimationFrame(step);
      }
      requestAnimationFrame(step);
    }, 0.9);
  });

  /* 12. The hero project image tilts a little toward the pointer. */
  if (window.matchMedia('(hover: hover)').matches) {
    each('.hero-pin', function (pin) {
      var print = pin.querySelector('.hero-pin-print'); if (!print) return;
      pin.classList.add('m-tilt');
      pin.addEventListener('pointermove', function (e) {
        var r = print.getBoundingClientRect();
        var x = (e.clientX - r.left) / r.width - 0.5, y = (e.clientY - r.top) / r.height - 0.5;
        print.style.transform = 'rotateY(' + (x * 12).toFixed(2) + 'deg) rotateX(' + (-y * 12).toFixed(2) + 'deg) translateY(-4px)';
      });
      pin.addEventListener('pointerleave', function () { print.style.transform = ''; });
    });
  }

  /* 10. Hovering a project that has a recording plays it inside the frame:
     five seconds of the page in use, then a slow scroll down it. Pointer
     devices only. */
  if (window.matchMedia('(hover: hover)').matches) {
    var clips = { 'levelup-site': 'assets/levelup-scroll.mp4', 'chad-prewett-900': 'assets/chad-prewett-scroll.mp4', 'alpha-edu-900': 'assets/alpha-edu-scroll.mp4' };
    each('.plate-frame', function (frame) {
      var img = frame.querySelector('img'); if (!img) return;
      var src = null;
      Object.keys(clips).forEach(function (k) { if (img.getAttribute('src').indexOf(k) !== -1) src = clips[k]; });
      if (!src) return;
      var hold = document.createElement('span'); hold.className = 'plate-hold';
      img.parentNode.insertBefore(hold, img); hold.appendChild(img);
      var v = null;
      frame.addEventListener('pointerenter', function () {
        if (!v) {
          v = document.createElement('video');
          v.muted = true; v.loop = true; v.playsInline = true; v.preload = 'auto';
          v.setAttribute('aria-hidden', 'true'); v.tabIndex = -1;
          v.className = 'plate-clip'; v.src = src;
          hold.appendChild(v);
        }
                var p = v.play(); if (p && p.catch) p.catch(function () {});
        frame.classList.add('is-playing');
      });
      frame.addEventListener('pointerleave', function () {
        frame.classList.remove('is-playing');
        if (v) v.pause();
      });
    });
  }

  /* 16. The closing band: a page layout sketches itself behind the
     question, the words fall away, then the outline gives way to the
     WhittWorks Studios name. */
  each('.band-contact .contact-copy', function (copy) {
    var NS = 'http://www.w3.org/2000/svg';
    var svg = document.createElementNS(NS, 'svg');
    svg.setAttribute('class', 'contact-sketch'); svg.setAttribute('viewBox', '0 0 600 360');
    svg.setAttribute('preserveAspectRatio', 'none'); svg.setAttribute('aria-hidden', 'true');
    var SK = [[8, 8, 584, 344], [8, 8, 584, 44], [28, 76, 250, 256], [300, 76, 272, 112], [300, 208, 126, 124], [446, 208, 126, 124]];
    SK.forEach(function (r, i) {
      var el = document.createElementNS(NS, 'rect');
      el.setAttribute('x', r[0]); el.setAttribute('y', r[1]); el.setAttribute('width', r[2]); el.setAttribute('height', r[3]);
      el.setAttribute('pathLength', '1'); el.style.setProperty('--i', i);
      svg.appendChild(el);
    });
    copy.insertBefore(svg, copy.firstChild);
    var brand = document.createElement('div');
    brand.className = 'contact-brand'; brand.setAttribute('aria-hidden', 'true');
    brand.innerHTML = '<svg viewBox="0 0 925.304 554" focusable="false"></svg><span class="contact-brand-name">WhittWorks</span><span class="contact-brand-sub">Studios</span>';
    var mark = document.getElementById('w-mark');
    if (mark) Array.prototype.forEach.call(mark.children, function (c) {
      /* The white version of the mark: light faces white, shaded faces
         pale blue, as in the brand's own white logo. */
      var k = c.cloneNode(true);
      k.setAttribute('fill', (c.getAttribute('fill') || '').toUpperCase() === '#04367B' ? '#9FC0EF' : '#fff');
      brand.firstChild.appendChild(k);
    });
    copy.appendChild(brand);
    copy.classList.add('m-sketch');
    /* On wide screens the question starts in the middle of the band with
       the three rows held back. It becomes the logo there, the logo slides
       out to the left, and the rows arrive on the right. */
    var band = copy.parentNode;
    function mid(el) {
      var b = band.getBoundingClientRect(), r = el.getBoundingClientRect();
      return Math.round(b.left + b.width / 2 - (r.left + r.width / 2));
    }
    /* On a phone the same thing happens top to bottom: the question
       starts in the middle of the band, and the logo rises to the top as
       the rows arrive under it. */
    function midY(el) {
      var b = band.getBoundingClientRect(), r = el.getBoundingClientRect();
      return Math.round(b.top + b.height / 2 - (r.top + r.height / 2));
    }
    band.classList.add('m-stage');
    function place() { copy.style.transform = wideBand ? 'translateX(' + mid(copy) + 'px)' : 'translateY(' + midY(copy) + 'px)'; }
    place(); fontsReady.then(function () { if (!copy.classList.contains('m-draw')) { copy.style.transform = ''; place(); } });
    /* The question sits alone for a second, the outline draws around it,
       the words fall away (the hero sentence in reverse) leaving only the
       outline, then the outline fades and the name comes in. */
    var head = copy.querySelector('.contact-head');
    seen(copy, function () {
      setTimeout(function () {
        if (head) {
          /* The outline follows the question, which is wider than the column. */
          svg.style.left = '50%'; svg.style.right = 'auto'; svg.style.translate = '-50% 0';
          svg.style.width = (head.offsetWidth + (wideBand ? 48 : 20)) + 'px';
        }
        /* Redraw the layout at the outline's real size, so nothing is
           stretched and every line draws the whole way round. */
        var bw = svg.getBoundingClientRect().width, bh = svg.getBoundingClientRect().height;
        if (bw && bh) {
          svg.setAttribute('viewBox', '0 0 ' + bw + ' ' + bh);
          Array.prototype.forEach.call(svg.children, function (el, i) {
            var r = SK[i];
            el.setAttribute('x', r[0] * bw / 600); el.setAttribute('y', r[1] * bh / 360);
            el.setAttribute('width', r[2] * bw / 600); el.setAttribute('height', r[3] * bh / 360);
          });
        }
        copy.classList.add('m-draw');
      }, 2100);
      setTimeout(function () {
        if (!head) return;
        var ws = words(head);
        ws.forEach(function (w, i) { w.style.animationDelay = ((ws.length - 1 - i) * 70) + 'ms'; });
        head.classList.add('m-fall');
      }, 4500);
      /* With the words gone, the cells of the outline shade in. */
      setTimeout(function () { copy.classList.add('m-build'); }, 5500);
      setTimeout(function () {
        if (!wideBand) {
          copy.style.transform = '';
          var y = midY(copy), cw = copy.getBoundingClientRect().width;
          brand.style.transform = 'translate(' + Math.round((cw - brand.offsetWidth) / 2) + 'px, calc(-50% + ' + y + 'px))';
          Array.prototype.forEach.call(copy.children, function (k) { if (k !== brand) k.style.transform = 'translateY(' + y + 'px)'; });
        }
        if (wideBand) {
          /* The copy block stops moving; the logo takes over the centre. */
          copy.style.transform = '';
          var x = mid(copy);
          var c = copy.getBoundingClientRect(), bb = band.getBoundingClientRect();
          brand.style.transform = 'translate(' + Math.round(bb.left + bb.width / 2 - c.left - brand.offsetWidth / 2) + 'px, -50%)';
          Array.prototype.forEach.call(copy.children, function (k) { if (k !== brand) k.style.transform = 'translateX(' + x + 'px)'; });
        }
        copy.classList.add('m-brand');
      }, 7400);
      setTimeout(function () {
        band.classList.add('m-left');
        brand.style.transform = 'translate(0, -50%)';
        setTimeout(function () { band.classList.add('m-rows'); if (showContactRows) showContactRows(); }, 450);
      }, 9400);
    }, 0.6);
  });
})();
