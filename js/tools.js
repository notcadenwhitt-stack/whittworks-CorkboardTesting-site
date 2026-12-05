/* tools.js: plays the booking suite walkthrough on tools.html.
   Six steps on a loop while the stage is on screen. Each handoff between
   steps is its own small event, caused by what just happened:
     1 to 2  the confirmed booking folds down into the calendar event
     2 to 3  time passes on the calendar, the portal's notification drops
             in, a tap opens it into the portal
     3 to 4  a calendar leaf turns from the call to launch day
     4 to 5  the phone's messages slide up with the text ready, and it is sent
     5 to 6  the review link is tapped and opens into the listing
   The list beside the stage lights the matching line. With reduced motion
   asked for, nothing moves: step 1 stays up and the list carries the story. */
(function () {
  'use strict';
  var stage = document.querySelector('.tool-stage');
  if (!stage) return;
  if (window.matchMedia && window.matchMedia('(prefers-reduced-motion: reduce)').matches) return;
  function q(sel) { return stage.querySelector(sel); }

  var steps = document.querySelectorAll('.tool-steps li');
  var form = q('.ts-form'), inputs = stage.querySelectorAll('.ts-input');
  var picks = stage.querySelectorAll('.ts-form .ts-pick');
  var next1 = q('.ts-next1'), submit = q('.ts-submit');
  var call = q('.ts-call'), book = q('.ts-book');
  var job = q('.ts-job'), done = q('.ts-done'), status = q('.ts-status');
  var sms = q('.ts-sms'), compose = q('.ts-compose'), send = q('.ts-compose i');
  var count = q('.ts-count'), rating = q('.ts-rating');
  var banner = q('.ts-banner'), leaf = q('.ts-leaf');
  var timers = [], extras = [], running = false;
  stage.classList.add('is-live');

  function at(ms, fn) { timers.push(setTimeout(fn, ms)); }
  function stop() {
    timers.forEach(clearTimeout); timers = []; running = false;
    extras.forEach(function (e) { if (e.parentNode) e.parentNode.removeChild(e); }); extras = [];
  }
  function step(n) {
    stage.setAttribute('data-step', n);
    for (var i = 0; i < steps.length; i++) steps[i].classList.toggle('is-on', i === n - 1);
  }
  function reset() {
    var i;
    for (i = 0; i < inputs.length; i++) { inputs[i].textContent = ''; inputs[i].classList.remove('is-typing'); }
    for (i = 0; i < picks.length; i++) picks[i].classList.remove('is-on');
    form.classList.remove('is-p2', 'is-p3');
    [next1, submit, book, done].forEach(function (b) { b.classList.remove('is-down', 'is-on'); });
    call.classList.remove('is-booked');
    job.classList.remove('is-pop');
    status.classList.remove('is-on');
    sms.classList.remove('is-sent');
    compose.classList.remove('is-draft');
    banner.classList.remove('is-on', 'is-down');
    leaf.classList.remove('is-on');
    count.textContent = count.getAttribute('data-from');
    rating.classList.remove('is-up');
  }
  function type(el, start, per) {
    var text = el.getAttribute('data-type');
    at(start, function () { el.classList.add('is-typing'); });
    for (var i = 1; i <= text.length; i++) {
      (function (n) { at(start + n * per, function () { el.textContent = text.slice(0, n); }); })(i);
    }
    at(start + text.length * per + 120, function () { el.classList.remove('is-typing'); });
    return start + text.length * per + 240;
  }
  function press(btn, start, after) {
    at(start, function () { btn.classList.add('is-down'); });
    at(start + 220, function () { btn.classList.remove('is-down'); btn.classList.add('is-on'); if (after) after(); });
  }
  function box(el) {
    var s = stage.getBoundingClientRect(), r = el.getBoundingClientRect();
    return { x: r.left - s.left, y: r.top - s.top, w: r.width, h: r.height };
  }
  /* Stretch a plain shape from one element's place to another's. `from` is
     measured when it starts; `to` is measured `wait` ms later, once the
     next frame has settled. */
  function ghost(start, from, to, o) {
    var el, a;
    function tf(b) { return 'translate(' + b.x + 'px,' + b.y + 'px) scale(' + (b.w / a.w) + ',' + (b.h / a.h) + ')'; }
    at(start, function () {
      a = box(from);
      el = document.createElement('span');
      el.className = 'ts-ghost';
      el.style.width = a.w + 'px'; el.style.height = a.h + 'px';
      el.style.background = o.color; el.style.borderRadius = o.radius;
      el.style.transform = tf(a);
      stage.appendChild(el); extras.push(el);
      if (el.animate) el.animate([{ opacity: 0 }, { opacity: 1 }], { duration: o.cover, fill: 'both' });
    });
    at(start + o.wait, function () {
      if (!el || !el.animate) return;
      var z = box(to);
      el.animate([
        { transform: tf(a), opacity: 1 },
        { transform: tf(z), opacity: 1, offset: 0.82 },
        { transform: tf(z), opacity: 0 }
      ], { duration: o.dur, easing: 'cubic-bezier(0.5, 0, 0.2, 1)', fill: 'forwards' });
    });
    at(start + o.wait + o.dur + 60, function () { if (el && el.parentNode) el.parentNode.removeChild(el); });
  }
  /* Turn the top page of the calendar leaf: a copy of the old page swings up
     and over the rings while the new date is already printed underneath. */
  var page = leaf.querySelector('.ts-page'), turned = 0;
  function setPage(mon, day, label) {
    page.querySelector('small').textContent = mon;
    page.querySelector('strong').textContent = day;
    page.querySelector('em').textContent = label || '';
  }
  function flip(start, mon, day, label) {
    at(start, function () {
      var old = page.cloneNode(true);
      old.style.zIndex = 30 - (turned++ % 20);
      old.classList.add('is-out');
      leaf.appendChild(old); extras.push(old);
      setPage(mon, day, label);
      setTimeout(function () { if (old.parentNode) old.parentNode.removeChild(old); }, 420);
    });
  }

  function play() {
    stop(); running = true; reset(); step(1);
    var t = 800;

    /* 1. Pick a day and a time, continue, fill in the details, confirm. */
    at(t, function () { picks[0].classList.add('is-on'); });
    at(t + 650, function () { picks[1].classList.add('is-on'); });
    press(next1, t + 1300, function () { form.classList.add('is-p2'); });
    t += 2100;
    t = type(inputs[0], t, 50);
    t = type(inputs[1], t + 100, 34);
    t = type(inputs[2], t + 100, 38);
    press(submit, t + 150, function () {
      at(380, function () { form.classList.remove('is-p2'); form.classList.add('is-p3'); });
    });
    t += 150 + 600 + 1500;

    /* 1 to 2. The whole booking folds down into the event on the calendar. */
    ghost(t, q('.ts-form .ts-card'), q('.ts-cal .ts-chip'), { color: '#039be5', radius: '18px', cover: 260, wait: 520, dur: 620 });
    at(t + 240, function () { step(2); });
    t += 240;

    /* 2. The event is there. Time passes; the call ends; the portal says so. */
    at(t + 3500, function () { banner.classList.add('is-on'); });
    at(t + 4900, function () { banner.classList.add('is-down'); });
    t += 5050;

    /* 2 to 3. A tap opens the notification into the portal. */
    ghost(t, banner, q('.ts-call .ts-card'), { color: '#ffffff', radius: '16px', cover: 80, wait: 120, dur: 520 });
    at(t + 60, function () { banner.classList.remove('is-on', 'is-down'); });
    at(t + 260, function () { step(3); });
    t += 260;

    /* 3. One tap: the call becomes a booked job. */
    press(book, t + 1500, function () { call.classList.add('is-booked'); });
    t += 3300;

    /* 3 to 4. Days go by: the leaf turns from the call to launch day. */
    at(t, function () { turned = 0; setPage('Dec', '10', 'Call'); leaf.classList.add('is-on'); });
    /* One straight run through the working days: slow off the mark, fast
       through the middle, easing onto launch day. */
    var days = ['Dec 11', 'Dec 14', 'Dec 15', 'Dec 16', 'Dec 17', 'Dec 18', 'Dec 21', 'Dec 22', 'Dec 23',
                'Dec 28', 'Dec 29', 'Dec 30', 'Jan 4', 'Jan 5', 'Jan 6', 'Jan 7', 'Jan 8', 'Jan 9'];
    var when = t + 550, n = days.length;
    days.forEach(function (d, i) {
      var p = d.split(' ');
      flip(when, p[0], p[1], i === n - 1 ? 'Launch day' : '');
      var edge = Math.min(i, n - 2 - i);            /* 0 at both ends */
      when += edge <= 0 ? 230 : edge === 1 ? 150 : edge === 2 ? 105 : 75;
    });
    at(t + 1300, function () { step(4); });
    at(when + 1000, function () { leaf.classList.remove('is-on'); });
    t = when + 1200;

    /* 4. Job complete. */
    press(done, t + 700, function () { job.classList.add('is-pop'); status.classList.add('is-on'); });
    t += 2500;

    /* 4 to 5. Their own messages slide up over the portal, text ready. */
    at(t, function () {
      compose.classList.add('is-draft');
      step(5);
      var k = parseFloat(getComputedStyle(stage).getPropertyValue('--k')) || 1;
      if (sms.animate) sms.animate([
        { transform: 'translate(-50%, 60%) scale(' + k + ')', opacity: 1 },
        { transform: 'translate(-50%, -50%) scale(' + k + ')', opacity: 1 }
      ], { duration: 620, easing: 'cubic-bezier(0.2, 0.9, 0.2, 1)' });
    });
    at(t + 1500, function () { send.classList.add('is-down'); });
    at(t + 1700, function () { send.classList.remove('is-down'); compose.classList.remove('is-draft'); sms.classList.add('is-sent'); });
    t += 1700 + 2300;

    /* 5 to 6. Maria taps the link and it opens into the listing. */
    at(t, function () { var l = q('.ts-linkcard'); l.classList.remove('ts-hit'); void l.offsetWidth; l.classList.add('ts-hit'); });
    ghost(t + 300, q('.ts-bubble-link'), q('.ts-rev .ts-card'), { color: '#ffffff', radius: '18px', cover: 120, wait: 200, dur: 560 });
    at(t + 560, function () { step(6); });
    t += 560;

    /* 6. Five stars, and the count goes up by one. */
    at(t + 3000, function () { count.textContent = count.getAttribute('data-to'); rating.classList.add('is-up'); });
    t += 5600;
    at(t, play);
  }

  if ('IntersectionObserver' in window) {
    new IntersectionObserver(function (entries) {
      var on = entries[0].isIntersecting;
      if (on && !running) play();
      else if (!on && running) stop();
    }, { threshold: 0.4 }).observe(stage);
  } else {
    play();
  }
})();
