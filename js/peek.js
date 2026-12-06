(function () {
  "use strict";

  var root = document.documentElement;
  var peek = document.querySelector(".board-peek");
  var exit = document.querySelector(".board-exit");
  if (!peek && !exit) return;

  var KEY = "ww-board-open";
  function remember(open) {
    try { open ? sessionStorage.setItem(KEY, "1") : sessionStorage.removeItem(KEY); }
    catch (e) {}
  }
  function remembered() {
    try { return sessionStorage.getItem(KEY) === "1"; } catch (e) { return false; }
  }

  function set(open, focusBack) {
    root.classList.toggle("board-open", open);
    root.classList.toggle("board-shut", !open);
    remember(open);

    window.scrollTo(0, 0);

    var target = focusBack ? peek : exit;
    if (target && target.getClientRects().length) target.focus();

    window.dispatchEvent(new Event("resize"));
  }

  function swap(open, focusBack, e) {
    var still = window.matchMedia && window.matchMedia("(prefers-reduced-motion: reduce)").matches;
    if (!document.startViewTransition || still || !e) { set(open, focusBack); return; }
    var x = e.clientX, y = e.clientY;
    if (!x && !y && e.target && e.target.getBoundingClientRect) {
      var r = e.target.getBoundingClientRect();
      x = r.left + r.width / 2; y = r.top + r.height / 2;
    }
    root.style.setProperty("--rx", Math.round(x) + "px");
    root.style.setProperty("--ry", Math.round(y) + "px");
    var clear = function () { root.removeAttribute("data-reveal-board"); };
    try {
      var t = document.startViewTransition(function () {
        root.setAttribute("data-reveal-board", "");
        set(open, focusBack);
      });
      t.finished.then(clear, clear);
    } catch (err) { clear(); set(open, focusBack); }
  }

  if (peek) peek.addEventListener("click", function (e) { swap(true, false, e); });
  if (exit) exit.addEventListener("click", function (e) { swap(false, true, e); });

  document.addEventListener("keydown", function (e) {
    if (e.key !== "Escape" && e.keyCode !== 27) return;
    if (!root.classList.contains("board-open")) return;
    if (window.matchMedia && !window.matchMedia("(max-width: 900px)").matches) return;
    set(false, true);
  });

  var wide = window.matchMedia ? window.matchMedia("(min-width: 901px)") : null;
  document.addEventListener("click", function (e) {
    if (!wide || !wide.matches || !root.classList.contains("board-live")) return;
    if (e.defaultPrevented || e.button || e.metaKey || e.ctrlKey || e.shiftKey) return;
    var a = e.target.closest ? e.target.closest('.editorial a[href="work.html"]') : null;
    if (!a) return;
    e.preventDefault();
    try { history.pushState({ board: 1 }, "", "#board"); } catch (err) {}
    swap(true, false, e);
  });
  window.addEventListener("popstate", function () {
    var open = location.hash === "#board";
    if (open !== root.classList.contains("board-open")) set(open, !open);
  });
  if (exit) exit.addEventListener("click", function () {
    if (location.hash === "#board") { try { history.replaceState(null, "", location.pathname + location.search); } catch (err) {} }
  });

  if (remembered() || location.hash === "#board") set(true, false);

  function auditCamera() {
    if (root.classList.contains("board-live")) return;
    root.classList.add("no-board");

    root.classList.remove("board-first");
    root.classList.remove("board-open");
    root.classList.add("board-shut");
    remember(false);
  }
  if (document.readyState === "loading") {
    document.addEventListener("DOMContentLoaded", auditCamera);
  } else {
    auditCamera();
  }
})();
