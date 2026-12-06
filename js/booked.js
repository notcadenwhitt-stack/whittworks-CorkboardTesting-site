(function () {
  "use strict";
  var ORIGINS = { "https://cal.com": 1, "https://app.cal.com": 1 };
  var done = false;
  window.addEventListener("message", function (e) {
    if (done || !ORIGINS[e.origin]) return;
    var d = e.data;
    if (!d || d.originator !== "CAL" || typeof d.type !== "string") return;
    if (d.type.indexOf("bookingSuccessful") !== 0) return;
    done = true;
    window.location.assign("thanks.html");
  });
})();
