/* book.html: when the Cal.com calendar in the frame reports a finished
   booking, move on to thanks.html. That page is the "confirmation page"
   Google Ads asks for. Cal.com's own "Redirect on booking" setting does the
   same job; this is the backup for when the frame only reports the booking.
   Only messages from Cal.com's own origins are trusted, and nothing in the
   message is read beyond its type. */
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
