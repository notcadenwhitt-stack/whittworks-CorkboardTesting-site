// "What would my site cost?" (estimate.html)
//
// Six questions, a ballpark build range from the WhittWorks pricing formula
// (Business Contracts/Client Pipeline/SALES-PLAYBOOK.md, "Pricing formula"),
// then an optional "get my exact price" form. The range is deliberately wide:
// the playbook's rule is that an exact price only comes after scope is agreed.
//
// A quote request is written straight to Firestore (collection siteLeads in
// the whittworks-portal project). firestore.rules lets anyone CREATE a lead
// with exactly these fields and nobody read one; the portal's onSiteLead
// trigger emails Caden, thanks the visitor, and nudges Caden after 30 minutes.
// The web API key below is the portal's public web key: it only names the
// project, the rules do the guarding.
(function () {
  'use strict';

  var LEADS_URL = 'https://firestore.googleapis.com/v1/projects/whittworks-portal/databases/(default)/documents/siteLeads?key=AIzaSyBRZUxL9pvMQ8qLc3UfjXJQnZrTPrIMZtQ';

  // Pricing formula, mirrored from SALES-PLAYBOOK.md. Change both together.
  var TIERS = {
    one: { price: 600, pages: 1 },
    small: { price: 1200, pages: 3 },
    medium: { price: 2000, pages: 8 },
    large: { price: 2300, pages: 12 } // $2,000 + $150 per page over 10, at 12 pages
  };
  var FEATURES = { booking: 200, ordering: 400, feed: 150, updates: 150 };
  var CONTENT_PER_PAGE = { mine: 0, edit: 50, write: 100 };
  var MOVE_PER_PAGE = 50;
  var RUSH = 1.25;

  var STEPS = [
    {
      key: 'type', title: 'What kind of business is it?', short: 'Business',
      hint: 'So the estimate fits how sites like yours usually work.',
      opts: [
        { v: 'restaurant', label: 'Restaurant or cafe', icon: 'utensils' },
        { v: 'shop', label: 'Shop or salon', icon: 'store' },
        { v: 'contractor', label: 'Contractor or trades', icon: 'tool' },
        { v: 'speaker', label: 'Speaker or events', icon: 'mic' },
        { v: 'nonprofit', label: 'Nonprofit or church', icon: 'heart' },
        { v: 'other', label: 'Something else', icon: 'dots' }
      ]
    },
    {
      key: 'size', title: 'How big is the site?', short: 'Size',
      hint: 'A rough count is fine. Home, About, Services and Contact would be four pages.',
      opts: [
        { v: 'one', label: 'One page', sub: 'Everything on one scrolling page', icon: 'page' },
        { v: 'small', label: '2 to 5 pages', sub: 'Most small businesses', icon: 'pages' },
        { v: 'medium', label: '6 to 10 pages', sub: 'Several services or locations', icon: 'grid' },
        { v: 'large', label: 'More than 10', sub: 'Large or content-heavy', icon: 'layers' }
      ]
    },
    {
      key: 'features', title: 'Does it need to do anything?', short: 'Features', multi: true,
      hint: 'Pick any that apply, or none. Every site already comes with a contact form.',
      opts: [
        { v: 'booking', label: 'Online booking', sub: 'Customers pick a time', icon: 'cal' },
        { v: 'ordering', label: 'Online ordering', sub: 'Square, Toast or Clover', icon: 'bag' },
        { v: 'feed', label: 'Social media feed', sub: 'Your latest posts on the site', icon: 'feed' },
        { v: 'updates', label: 'Menu, events or staff', sub: 'Lists that change often', icon: 'list' }
      ]
    },
    {
      key: 'content', title: 'Who handles the words and photos?', short: 'Words and photos',
      hint: 'Writing is often the slowest part of a website. There is no wrong answer.',
      oneCol: true,
      opts: [
        { v: 'mine', label: 'I have them ready', sub: 'You send the text and photos', icon: 'image' },
        { v: 'edit', label: 'I have rough notes', sub: 'Caden polishes what you write', icon: 'pen' },
        { v: 'write', label: 'Please write them for me', sub: 'Caden writes the copy from scratch', icon: 'type' }
      ]
    },
    {
      key: 'old', title: 'Are you moving from an old site?', short: 'Old site',
      hint: 'Pages that need to come over add a little time.',
      opts: [
        { v: 'yes', label: 'Yes, bring pages over', icon: 'move' },
        { v: 'no', label: 'No, starting fresh', icon: 'plus' }
      ]
    },
    {
      key: 'when', title: 'When does it need to be live?', short: 'Timing',
      hint: 'Most sites take three to six weeks.',
      opts: [
        { v: 'normal', label: 'No rush', sub: 'Three weeks or more', icon: 'clock' },
        { v: 'rush', label: 'As soon as possible', sub: 'Under three weeks', icon: 'bolt' }
      ]
    }
  ];

  var answers = { features: [] };
  var step = 0;
  var sent = false;
  var quiz, rangeEl, rangeNote, answersEl;

  function icon(name) {
    return '<svg class="ico" aria-hidden="true" focusable="false"><use href="#i-' + name + '"/></svg>';
  }
  function esc(s) {
    return String(s).replace(/[&<>"']/g, function (c) {
      return { '&': '&amp;', '<': '&lt;', '>': '&gt;', '"': '&quot;', "'": '&#39;' }[c];
    });
  }
  function money(n) { return '$' + n.toLocaleString('en-US'); }
  function optLabel(s, v) {
    for (var i = 0; i < s.opts.length; i++) if (s.opts[i].v === v) return s.opts[i].label;
    return '';
  }

  function price() {
    if (!answers.size) return null;
    var t = TIERS[answers.size];
    var p = t.price;
    answers.features.forEach(function (f) { p += FEATURES[f] || 0; });
    if (answers.content) p += CONTENT_PER_PAGE[answers.content] * t.pages;
    if (answers.old === 'yes') p += MOVE_PER_PAGE * t.pages;
    if (answers.when === 'rush') p = p * RUSH;
    return { low: Math.floor(p * 0.85 / 100) * 100, high: Math.ceil(p * 1.2 / 100) * 100 };
  }

  function summary() {
    var html = '';
    STEPS.forEach(function (s) {
      var val;
      if (s.multi) {
        val = answers.features.length
          ? answers.features.map(function (v) { return optLabel(s, v); }).join(', ')
          : (step > STEPS.indexOf(s) ? 'Just the basics' : '');
      } else {
        val = answers[s.key] ? optLabel(s, answers[s.key]) : '';
      }
      html += '<li' + (val ? '' : ' class="empty"') + '><span>' + esc(s.short) + '</span><span>' + esc(val || 'Not yet') + '</span></li>';
    });
    answersEl.innerHTML = html;

    var r = price();
    if (r) {
      rangeEl.textContent = money(r.low) + ' to ' + money(r.high);
      rangeEl.classList.remove('pending');
      rangeNote.textContent = step >= STEPS.length
        ? 'Your ballpark build price. The exact number comes after a short call, so you only pay for what you need.'
        : 'Updates as you answer. The exact number comes after a short call.';
    } else {
      rangeEl.textContent = 'Answer a few questions';
      rangeEl.classList.add('pending');
    }
  }

  // Phones stack the summary under the questions, so they get a one-line
  // ballpark at the top of the question box instead.
  function mini() {
    var r = price();
    return r ? '<p class="mini-range"><span>Ballpark so far</span><strong>' + money(r.low) + ' to ' + money(r.high) + '</strong></p>' : '';
  }

  function progress() {
    var bars = '';
    for (var i = 0; i < STEPS.length + 1; i++) bars += '<span' + (i <= step ? ' class="on"' : '') + '></span>';
    return '<div class="progress" aria-hidden="true">' + bars + '</div>';
  }

  function renderStep() {
    var s = STEPS[step];
    var html = progress() + mini() +
      '<p class="meta step-count">Question ' + (step + 1) + ' of ' + STEPS.length + '</p>' +
      '<h2 id="q-title" tabindex="-1">' + esc(s.title) + '</h2>' +
      '<p class="hint">' + esc(s.hint) + '</p>' +
      '<div class="opts' + (s.oneCol ? ' one-col' : '') + '" role="group" aria-labelledby="q-title">';
    s.opts.forEach(function (o) {
      var on = s.multi ? answers.features.indexOf(o.v) !== -1 : answers[s.key] === o.v;
      html += '<button type="button" class="opt" data-v="' + o.v + '" aria-pressed="' + on + '">' +
        '<span class="ico-wrap">' + icon(o.icon) + '</span>' +
        '<span><strong>' + esc(o.label) + '</strong>' + (o.sub ? '<small>' + esc(o.sub) + '</small>' : '') + '</span></button>';
    });
    html += '</div><div class="panel-foot btn-row">';
    if (step > 0) html += '<button type="button" class="btn btn-ghost" data-nav="back">' + icon('back') + 'Back</button>';
    if (s.multi) html += '<button type="button" class="btn" data-nav="next">' + (answers.features.length ? 'Next' : 'None of these, next') + icon('arrow') + '</button>';
    html += '</div>';
    quiz.innerHTML = html;
    summary();
  }

  function renderForm() {
    var r = price();
    quiz.innerHTML = progress() +
      '<p class="meta step-count">Last step</p>' +
      '<h2 id="q-title" tabindex="-1">Want your exact price?</h2>' +
      '<p class="hint">Your ballpark is ' + money(r.low) + ' to ' + money(r.high) + '. Leave your details and Caden will email you within one business day to set up a short call. No spam, and nothing is sold on.</p>' +
      '<form id="lead-form" novalidate>' +
      '<div class="fields">' +
      field('name', 'Your name', 'text', 'name', true) +
      field('business', 'Business name', 'text', 'organization', false) +
      field('email', 'Email', 'email', 'email', true) +
      field('phone', 'Phone', 'tel', 'tel', false) +
      '<div class="field full"><label for="f-note">Anything else? <span class="opt-tag">(optional)</span></label><textarea id="f-note" name="note" maxlength="1500"></textarea></div>' +
      '</div>' +
      '<div class="hp" aria-hidden="true"><label for="f-web">Leave this empty</label><input id="f-web" name="website" tabindex="-1" autocomplete="off"></div>' +
      '<div class="panel-foot btn-row">' +
      '<button type="button" class="btn btn-ghost" data-nav="back">' + icon('back') + 'Back</button>' +
      '<button type="submit" class="btn">' + icon('mail') + 'Send me my exact price</button>' +
      '</div><p class="form-status" id="form-status" role="status"></p></form>';
    summary();
  }

  function field(name, label, type, ac, req) {
    return '<div class="field" data-f="' + name + '"><label for="f-' + name + '">' + label + (req ? '' : ' <span class="opt-tag">(optional)</span>') + '</label>' +
      '<input id="f-' + name + '" name="' + name + '" type="' + type + '" autocomplete="' + ac + '" maxlength="' + (name === 'email' ? 200 : 120) + '"' + (req ? ' required aria-required="true"' : '') + '>' +
      '<p class="err" id="e-' + name + '"></p></div>';
  }

  function renderDone() {
    quiz.innerHTML = progress() +
      '<div class="done-box">' +
      '<span class="ico-big">' + icon('check') + '</span>' +
      '<h2 id="q-title" tabindex="-1">Got it. Talk soon.</h2>' +
      '<p class="hint">Caden will email you within one business day. Check your inbox for a copy of your answers. Want to skip the back and forth? Pick a time for the call now.</p>' +
      '<a class="btn" href="book.html">' + icon('cal') + 'Book a free intro call</a>' +
      '</div>';
    summary();
  }

  function render(focus) {
    if (sent) renderDone();
    else if (step < STEPS.length) renderStep();
    else renderForm();
    if (focus) {
      var h = document.getElementById('q-title');
      if (h) h.focus({ preventScroll: true });
      if (window.matchMedia('(max-width: 900px)').matches) quiz.scrollIntoView({ block: 'start', behavior: 'smooth' });
    }
  }

  function onClick(e) {
    var opt = e.target.closest('.opt');
    var nav = e.target.closest('[data-nav]');
    if (opt && step < STEPS.length) {
      var s = STEPS[step];
      var v = opt.getAttribute('data-v');
      if (s.multi) {
        var i = answers.features.indexOf(v);
        if (i === -1) answers.features.push(v); else answers.features.splice(i, 1);
        render(false);
        var again = quiz.querySelector('.opt[data-v="' + v + '"]');
        if (again) again.focus();
      } else {
        answers[s.key] = v;
        step++;
        render(true);
      }
    } else if (nav) {
      step += nav.getAttribute('data-nav') === 'back' ? -1 : 1;
      if (step < 0) step = 0;
      render(true);
    }
  }

  function setErr(name, msg) {
    var f = quiz.querySelector('[data-f="' + name + '"]');
    if (!f) return;
    f.classList.toggle('bad', !!msg);
    var input = f.querySelector('input');
    input.setAttribute('aria-invalid', msg ? 'true' : 'false');
    if (msg) input.setAttribute('aria-describedby', 'e-' + name); else input.removeAttribute('aria-describedby');
    f.querySelector('.err').textContent = msg || '';
  }

  function onSubmit(e) {
    if (e.target.id !== 'lead-form') return;
    e.preventDefault();
    var form = e.target;
    var status = document.getElementById('form-status');
    var val = function (n) { return (form.elements[n].value || '').trim(); };
    var ok = true;
    setErr('name', '');
    setErr('email', '');
    if (!val('name')) { setErr('name', 'Please add your name.'); ok = false; }
    if (!/^[^\s@]+@[^\s@]+\.[^\s@]{2,}$/.test(val('email'))) { setErr('email', 'Please check your email address.'); ok = false; }
    if (!ok) { var bad = form.querySelector('[aria-invalid="true"]'); if (bad) bad.focus(); return; }
    if (val('website')) { sent = true; render(true); return; } // a bot filled the hidden field

    var r = price();
    var feats = answers.features.map(function (v) { return optLabel(STEPS[2], v); }).join(', ') || 'Just the basics';
    var lines = STEPS.map(function (s) {
      return s.short + ': ' + (s.multi ? feats : optLabel(s, answers[s.key]));
    });
    var data = {
      source: 'estimate',
      name: val('name').slice(0, 120),
      email: val('email').slice(0, 200),
      phone: val('phone').slice(0, 40),
      business: val('business').slice(0, 120),
      note: val('note').slice(0, 1500),
      answers: lines.join('\n').slice(0, 1000),
      rangeLow: r.low,
      rangeHigh: r.high,
      page: 'estimate.html'
    };
    var fields = {};
    Object.keys(data).forEach(function (k) {
      fields[k] = typeof data[k] === 'number' ? { integerValue: String(data[k]) } : { stringValue: data[k] };
    });

    var btn = form.querySelector('button[type="submit"]');
    btn.disabled = true;
    status.className = 'form-status';
    status.textContent = 'Sending...';
    fetch(LEADS_URL, {
      method: 'POST',
      headers: { 'Content-Type': 'application/json' },
      body: JSON.stringify({ fields: fields })
    }).then(function (res) {
      if (!res.ok) throw new Error('status ' + res.status);
      sent = true;
      render(true);
    }).catch(function () {
      btn.disabled = false;
      status.className = 'form-status bad';
      var body = encodeURIComponent('Hi Caden,\n\n' + lines.join('\n') + '\n\nBallpark: ' + money(r.low) + ' to ' + money(r.high) + '\n\n' + val('note'));
      status.innerHTML = 'That did not send. Try again, or <a href="mailto:caden@whittworkstudios.com?subject=' +
        encodeURIComponent('Website estimate') + '&amp;body=' + body + '">email your answers to Caden</a>.';
    });
  }

  document.addEventListener('DOMContentLoaded', function () {
    quiz = document.getElementById('quiz');
    rangeEl = document.getElementById('range');
    rangeNote = document.getElementById('range-note');
    answersEl = document.getElementById('answers');
    if (!quiz) return;
    quiz.addEventListener('click', onClick);
    quiz.addEventListener('submit', onSubmit);
    render(false);
  });
})();
