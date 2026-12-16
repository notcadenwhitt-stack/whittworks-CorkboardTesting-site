(function () {
  "use strict";

  var SEASON = [0.4, 0.7, 0.9, 1.0, 0.4, 0.2, 0.2, 0.6, 0.9, 1.0, 1.0, 0.6];
  var MONTHS = ["Jan", "Feb", "Mar", "Apr", "May", "Jun", "Jul", "Aug", "Sep", "Oct", "Nov", "Dec"];
  var SUMMER = 0.2;
  var SCHOOL_MONTHS = 4;
  var PLAN_COST = 200;
  var EMAILS_PER_STUDENT = 15;
  var SEARCH_LIMIT = 100000;

  var RANGES = ["students", "paying", "price", "credit", "aipaid", "aifree", "ads", "tts", "commission", "fromcreators", "feepct", "feefix", "fixed", "team", "marketing", "gpus", "gpucost", "payouts"];
  var defaults = {};
  var els = {};

  function $(id) { return document.getElementById(id); }

  function money(v, decimals) {
    var d = decimals || 0;
    var neg = v < 0 && Math.abs(v) >= 0.5 * Math.pow(10, -d);
    var s = Math.abs(v).toLocaleString("en-US", { minimumFractionDigits: d, maximumFractionDigits: d });
    return (neg ? "-$" : "$") + s;
  }

  function cents(v) {
    var s = v.toFixed(4).replace(/0+$/, "").replace(/\.$/, "");
    var parts = s.split(".");
    if (!parts[1] || parts[1].length < 2) s = v.toFixed(2);
    return "$" + s;
  }

  function count(v) { return Math.round(v).toLocaleString("en-US"); }

  function short(v) {
    var a = Math.abs(v);
    var sign = v < 0 ? "-$" : "$";
    if (a >= 1000) return sign + (a / 1000).toFixed(a >= 10000 ? 0 : 1).replace(/\.0$/, "") + "k";
    return sign + Math.round(a);
  }

  var formats = {
    students: function (v) { return count(v); },
    paying: function (v) { return v + "%"; },
    price: function (v) { return "$" + v + " a semester"; },
    credit: function (v) { return "$" + v; },
    aipaid: cents,
    aifree: cents,
    ads: cents,
    tts: cents,
    commission: function (v) { return v + "%"; },
    fromcreators: function (v) { return v + "%"; },
    feepct: function (v) { return v.toFixed(1) + "%"; },
    feefix: function (v) { return "$" + v.toFixed(2); },
    fixed: function (v) { return money(v, 2); },
    team: function (v) { return money(v); },
    marketing: function (v) { return money(v); },
    gpus: function (v) { return v === 1 ? "1 server" : v + " servers"; },
    gpucost: function (v) { return money(v); },
    payouts: function (v) { return money(v); }
  };

  function read() {
    var s = {};
    RANGES.forEach(function (k) { s[k] = parseFloat(els[k].value); });
    s.plan = els.plan.checked;
    return s;
  }

  function emailCost(n) {
    var e = n * EMAILS_PER_STUDENT;
    if (e <= 3000) return 0;
    if (e <= 50000) return 20;
    if (e <= 100000) return 35;
    return 35 + (e - 100000) / 1000 * 0.9;
  }

  function stepTools(n) {
    if (n >= 10000) return 200;
    if (n >= 5000) return 100;
    if (n >= 1000) return 25;
    if (n >= 500) return 10;
    return 0;
  }

  function month(s, n) {
    var pay = Math.round(n * s.paying / 100);
    var free = n - pay;
    var perMonth = s.price / SCHOOL_MONTHS;
    var r = {};
    r.pay = pay;
    r.subs = pay * perMonth;
    r.ads = free * s.ads;
    r.aiGross = pay * s.aipaid + free * s.aifree;
    r.creditUsed = Math.min(r.aiGross, s.credit);
    r.aiNet = r.aiGross - r.creditUsed;
    r.tts = pay * s.tts;
    r.fees = pay * (s.feepct / 100 * s.price + s.feefix) / SCHOOL_MONTHS;
    r.creator = r.subs * s.fromcreators / 100 * s.commission / 100;
    r.email = emailCost(n);
    r.step = stepTools(n);
    r.plan = s.plan ? PLAN_COST : 0;
    r.fixed = s.fixed;
    r.team = s.team;
    r.marketing = s.marketing;
    r.gpu = s.gpus * s.gpucost;
    r.payouts = s.payouts;
    r.revenue = r.subs + r.ads;
    r.costs = r.aiNet + r.tts + r.fees + r.creator + r.email + r.step + r.plan + r.fixed + r.team + r.marketing + r.gpu;
    r.profit = r.revenue - r.costs;
    return r;
  }

  function breakeven(s) {
    for (var n = 1; n <= SEARCH_LIMIT; n++) {
      if (month(s, n).profit >= 0) return n;
    }
    return -1;
  }

  function creditPass(s) {
    var perPaid = s.aipaid, perFree = s.aifree;
    if (perPaid <= 0 && perFree <= 0) return -1;
    for (var n = 1; n <= SEARCH_LIMIT; n++) {
      var pay = Math.round(n * s.paying / 100);
      if (pay * perPaid + (n - pay) * perFree > s.credit) return n;
    }
    return -1;
  }

  function setValue(id, text, sign) {
    var el = $(id);
    el.textContent = text;
    el.classList.toggle("long", text.length > 8);
    el.classList.toggle("longer", text.length > 10);
    if (sign !== undefined) {
      el.classList.toggle("pos", sign > 0);
      el.classList.toggle("neg", sign < 0);
    }
  }

  function svgEl(name, attrs) {
    var el = document.createElementNS("http://www.w3.org/2000/svg", name);
    Object.keys(attrs).forEach(function (k) { el.setAttribute(k, attrs[k]); });
    return el;
  }

  function drawChart(values) {
    var svg = els.chart;
    var W = Math.max(280, Math.round(svg.getBoundingClientRect().width) || 600);
    var H = 230;
    var left = 48, right = 6, top = 14, bottom = 26;
    svg.setAttribute("viewBox", "0 0 " + W + " " + H);
    while (svg.lastChild && svg.lastChild.nodeName !== "desc") svg.removeChild(svg.lastChild);

    var max = Math.max(0, Math.max.apply(null, values));
    var min = Math.min(0, Math.min.apply(null, values));
    if (max === min) max = 1;
    var plotH = H - top - bottom;
    var y = function (v) { return top + (max - v) / (max - min) * plotH; };

    var ticks = [max, 0];
    if (min < 0) ticks.push(min);
    ticks.forEach(function (t) {
      svg.appendChild(svgEl("line", { x1: left, x2: W - right, y1: y(t), y2: y(t), stroke: t === 0 ? "#15141A" : "rgba(21,20,26,0.1)", "stroke-width": 1 }));
      var label = svgEl("text", { x: left - 6, y: y(t) + 4, "text-anchor": "end" });
      label.textContent = short(t);
      svg.appendChild(label);
    });

    var slot = (W - left - right) / 12;
    var bw = Math.max(6, slot * 0.62);
    values.forEach(function (v, i) {
      var x = left + slot * i + (slot - bw) / 2;
      var y0 = y(0), y1 = y(v);
      var h = Math.max(1, Math.abs(y1 - y0));
      var bar = svgEl("rect", {
        x: x, y: Math.min(y0, y1), width: bw, height: h, rx: 4,
        fill: v >= 0 ? "#2E2257" : "#FFCFBB",
        stroke: v >= 0 ? "none" : "#4F2A1B", "stroke-width": v >= 0 ? 0 : 1
      });
      var t = svgEl("title", {});
      t.textContent = MONTHS[i] + ": " + money(v);
      bar.appendChild(t);
      svg.appendChild(bar);
      var lab = svgEl("text", { x: x + bw / 2, y: H - 8, "text-anchor": "middle" });
      lab.textContent = slot < 34 ? MONTHS[i].charAt(0) : MONTHS[i];
      svg.appendChild(lab);
    });
  }

  var TERMS = [["Fall", [8, 9, 10, 11]], ["Spring", [0, 1, 2, 3]], ["Summer", [4, 5, 6, 7]]];

  function semesters(s) {
    var body = $("semesters");
    while (body.firstChild) body.removeChild(body.firstChild);
    var total = { revenue: 0, costs: 0, profit: 0 };
    var rows = TERMS.map(function (term) {
      var sum = { revenue: 0, costs: 0, profit: 0 };
      term[1].forEach(function (i) {
        var r = month(s, Math.round(s.students * SEASON[i]));
        sum.revenue += r.revenue; sum.costs += r.costs; sum.profit += r.profit;
      });
      total.revenue += sum.revenue; total.costs += sum.costs; total.profit += sum.profit;
      return [term[0], sum];
    });
    rows.push(["Whole year", total]);
    rows.forEach(function (row, i) {
      var tr = document.createElement("tr");
      if (i === rows.length - 1) tr.className = "total";
      var cells = [row[0], money(row[1].revenue), money(row[1].costs), money(row[1].profit)];
      cells.forEach(function (c, k) {
        var td = document.createElement(k === 0 ? "th" : "td");
        if (k === 0) td.setAttribute("scope", "row");
        td.textContent = c;
        if (k === 3) td.className = row[1].profit < 0 ? "neg" : "pos";
        tr.appendChild(td);
      });
      body.appendChild(tr);
    });
  }

  function breakdown(r) {
    var rows = [
      ["Subscriptions", r.subs],
      ["Ads", r.ads],
      ["AI use", -r.aiGross],
      ["Covered by the API credit", r.creditUsed],
      ["Voice reading", -r.tts],
      ["Card fees", -r.fees],
      ["Creator commissions", -r.creator],
      ["Email", -r.email],
      ["Tools that grow with students", -r.step],
      ["Claude plan", -r.plan],
      ["Other fixed costs", -r.fixed],
      ["Team pay", -r.team],
      ["Marketing and ads", -r.marketing],
      ["GPU servers", -r.gpu]
    ];
    var body = els.breakdown;
    body.textContent = "";
    rows.forEach(function (row) {
      var tr = document.createElement("tr");
      var a = document.createElement("td");
      var b = document.createElement("td");
      a.textContent = row[0];
      b.textContent = money(row[1], 2);
      tr.appendChild(a); tr.appendChild(b);
      body.appendChild(tr);
    });
    var tr = document.createElement("tr");
    tr.className = "total";
    var a = document.createElement("td");
    var b = document.createElement("td");
    a.textContent = "Profit";
    b.textContent = money(r.profit, 2);
    tr.appendChild(a); tr.appendChild(b);
    body.appendChild(tr);
    [["Member payouts", -r.payouts], ["Left in the bank", r.profit - r.payouts]].forEach(function (row, i) {
      var t = document.createElement("tr");
      if (i === 1) t.className = "total";
      var c1 = document.createElement("td");
      var c2 = document.createElement("td");
      c1.textContent = row[0];
      c2.textContent = money(row[1], 2);
      t.appendChild(c1); t.appendChild(c2);
      body.appendChild(t);
    });
  }

  function syncUrl(s) {
    var q = new URLSearchParams();
    RANGES.forEach(function (k) {
      if (String(s[k]) !== String(defaults[k])) q.set(k, String(s[k]));
    });
    if (s.plan !== defaults.plan) q.set("plan", s.plan ? "1" : "0");
    var qs = q.toString();
    try { history.replaceState(null, "", location.pathname + (qs ? "?" + qs : "")); } catch (e) { return; }
  }

  function update() {
    var s = read();
    RANGES.forEach(function (k) {
      var el = els[k];
      var min = parseFloat(el.min), max = parseFloat(el.max);
      var pct = max > min ? (s[k] - min) / (max - min) * 100 : 0;
      el.style.setProperty("--fill", pct + "%");
      $(k + "-out").textContent = formats[k](s[k]);
    });

    var busy = month(s, s.students);
    var summer = month(s, Math.round(s.students * SUMMER));
    var byMonth = SEASON.map(function (f) { return month(s, Math.round(s.students * f)).profit; });
    var year = byMonth.reduce(function (a, b) { return a + b; }, 0);

    setValue("out-month", money(busy.profit), busy.profit);
    setValue("out-summer", money(summer.profit), summer.profit);
    setValue("out-year", money(year), year);
    $("bar-month").textContent = money(busy.profit);
    $("bar-year").textContent = money(year);

    var be = breakeven(s);
    if (be < 0) {
      setValue("out-be", "Not with these numbers");
    } else {
      setValue("out-be", count(be) + " active (" + count(Math.round(be * s.paying / 100)) + " paying)");
    }

    var cp = creditPass(s);
    if (cp < 0) setValue("out-credit", "Never");
    else if (cp <= 1) setValue("out-credit", "Right away");
    else setValue("out-credit", count(cp) + " active students");

    setValue("out-paying", count(busy.pay));
    var unit = s.price / SCHOOL_MONTHS - (s.feepct / 100 * s.price + s.feefix) / SCHOOL_MONTHS
      - s.price / SCHOOL_MONTHS * s.fromcreators / 100 * s.commission / 100 - s.aipaid - s.tts;
    setValue("out-unit", money(unit, 2) + " a month");
    var cash = year - s.payouts * 12;
    setValue("out-cash", money(cash), cash);

    drawChart(byMonth);
    semesters(s);
    breakdown(busy);
    syncUrl(s);
  }

  function clamp(el, v) {
    var min = parseFloat(el.min), max = parseFloat(el.max);
    if (isNaN(v)) return null;
    return Math.min(max, Math.max(min, v));
  }

  function loadFromUrl() {
    var q = new URLSearchParams(location.search);
    RANGES.forEach(function (k) {
      if (!q.has(k)) return;
      var v = clamp(els[k], parseFloat(q.get(k)));
      if (v !== null) els[k].value = String(v);
    });
    if (q.has("plan")) els.plan.checked = q.get("plan") !== "0";
  }

  function reset() {
    RANGES.forEach(function (k) { els[k].value = String(defaults[k]); });
    els.plan.checked = defaults.plan;
    $("copied").textContent = "";
    update();
  }

  function copyLink() {
    var url = location.href;
    var done = function () { $("copied").textContent = "Link copied"; };
    var fail = function () { $("copied").textContent = "Copy the address bar to share these numbers"; };
    if (navigator.clipboard && navigator.clipboard.writeText) {
      navigator.clipboard.writeText(url).then(done, fail);
    } else {
      fail();
    }
  }

  function init() {
    RANGES.forEach(function (k) {
      els[k] = $(k);
      defaults[k] = parseFloat(els[k].defaultValue);
    });
    els.plan = $("plan");
    defaults.plan = els.plan.defaultChecked;
    els.chart = $("chart");
    els.breakdown = $("breakdown");

    loadFromUrl();
    $("controls").addEventListener("input", function () { $("copied").textContent = ""; update(); });
    $("controls").addEventListener("change", update);
    $("reset").addEventListener("click", reset);
    $("copy").addEventListener("click", copyLink);
    var timer = null;
    window.addEventListener("resize", function () {
      clearTimeout(timer);
      timer = setTimeout(update, 120);
    });
    update();
  }

  if (document.readyState === "loading") document.addEventListener("DOMContentLoaded", init);
  else init();
})();
