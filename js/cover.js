/* The cover: the readable opening view over the cork board (2026-12-04).

   It says who the studio is for and offers one button, then gets out of the
   way: the first scroll, a click anywhere outside it, Escape, or any of its
   own buttons puts it away for the rest of the visit. It is not a dialog and
   traps nothing; the board behind it stays live the whole time.

   Its own file for the same reason js/menu.js and js/welcome.js are: small
   and separate, so a failure elsewhere cannot leave it stuck on screen. The
   two buttons that travel carry data-stop and js/board.js drives them like
   any other [data-stop]; this file only hides the cover.

   The cookie question rides on the cover on a first visit. js/consent.js
   already binds every [data-consent] button and stores the answer; this
   file only shows that row while no answer is stored. */
(function () {
  "use strict";

  var cover = document.getElementById("board-cover");
  if (!cover) return;
  var corkboard = document.getElementById("corkboard");
  var cookies = cover.querySelector("[data-cover-cookies]");

  function stored() {
    try {
      var v = localStorage.getItem("ww-analytics");
      return v === "granted" || v === "denied";
    } catch (e) { return false; }
  }
  if (cookies) cookies.hidden = stored();
  window.addEventListener("ww-consent", function () {
    if (cookies) cookies.hidden = true;
  });

  var away = false;
  function putAway() {
    if (away) return;
    away = true;
    cover.classList.add("is-away");
    /* Out of the tab order and the accessibility tree once it has faded. */
    cover.setAttribute("inert", "");
    window.removeEventListener("scroll", onScroll);
    document.removeEventListener("keydown", onKey);
    document.removeEventListener("pointerdown", onPointer, true);
  }

  /* A reload part-way down the board restores the scroll position: the
     visitor is already travelling, so the cover never shows. */
  function onScroll() { if (window.scrollY > 24) putAway(); }
  function onKey(e) { if (e.key === "Escape") putAway(); }
  function onPointer(e) {
    if (cover.contains(e.target)) return;
    /* The Help sheet and its backdrop are not "the board". */
    if (e.target.closest && e.target.closest(".welcome-panel, .welcome-backdrop")) return;
    if (corkboard && corkboard.contains(e.target)) putAway();
  }

  if (window.scrollY > 24) { putAway(); return; }
  window.addEventListener("scroll", onScroll, { passive: true });
  document.addEventListener("keydown", onKey);
  document.addEventListener("pointerdown", onPointer, true);

  cover.addEventListener("click", function (e) {
    var el = e.target.closest ? e.target.closest("[data-cover-close], [data-stop]") : null;
    if (el) putAway();
  });
})();
