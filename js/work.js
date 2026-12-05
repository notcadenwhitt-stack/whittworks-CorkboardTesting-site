(function () {
  "use strict";
  var clips = document.querySelectorAll("video.clip[data-src]");
  if (!clips.length) return;
  var calm = window.matchMedia && window.matchMedia("(prefers-reduced-motion: reduce)").matches;
  document.documentElement.classList.add("work-js");

  function load(v) {
    if (!v.getAttribute("src")) v.setAttribute("src", v.getAttribute("data-src"));
  }
  function label(v) {
    var b = v.closest(".case-clip").querySelector(".clip-toggle");
    if (b) b.textContent = v.paused ? "Play" : "Pause";
  }
  function play(v) {
    load(v);
    var p = v.play();
    if (p && p.catch) p.catch(function () {});
  }

  Array.prototype.forEach.call(clips, function (v) {
    var fig = v.closest(".case-clip");
    var b = fig.querySelector(".clip-toggle");
    v.userStopped = calm;
    if (b) {
      b.hidden = false;
      b.textContent = "Play";
      b.addEventListener("click", function () {
        if (v.paused) { v.userStopped = false; play(v); } else { v.userStopped = true; v.pause(); }
      });
    }
    v.addEventListener("play", function () { label(v); });
    v.addEventListener("pause", function () { label(v); });
  });

  if (!("IntersectionObserver" in window)) {
    Array.prototype.forEach.call(document.querySelectorAll(".case"), function (c) { c.classList.add("is-in"); });
    return;
  }
  var io = new IntersectionObserver(function (entries) {
    entries.forEach(function (e) {
      var c = e.target, v = c.querySelector("video.clip");
      if (e.isIntersecting && e.intersectionRatio >= 0.35) {
        c.classList.add("is-in");
        if (v && !v.userStopped) play(v);
      } else if (v && !v.paused) {
        v.pause();
      }
    });
  }, { threshold: [0, 0.35, 0.6] });
  Array.prototype.forEach.call(document.querySelectorAll(".case"), function (c) { io.observe(c); });
})();
