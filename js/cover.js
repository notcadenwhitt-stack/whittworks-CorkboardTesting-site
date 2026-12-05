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

    cover.setAttribute("inert", "");
    window.removeEventListener("scroll", onScroll);
    document.removeEventListener("keydown", onKey);
    document.removeEventListener("pointerdown", onPointer, true);
  }

  function onScroll() { if (window.scrollY > 24) putAway(); }
  function onKey(e) { if (e.key === "Escape") putAway(); }
  function onPointer(e) {
    if (cover.contains(e.target)) return;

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
