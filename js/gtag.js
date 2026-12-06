(function () {
  "use strict";

  var ID = "G-DR3FB03LW2";
  if (typeof window.__WW_PH_TEST_KEY === "string") return;

  var started = false;
  window.dataLayer = window.dataLayer || [];
  function gtag() { window.dataLayer.push(arguments); }

  function granted() {
    if (typeof window.wwAnalyticsGranted === "function") return window.wwAnalyticsGranted();
    try { return localStorage.getItem("ww-analytics") === "granted"; } catch (e) { return false; }
  }

  function start() {
    window["ga-disable-" + ID] = false;
    if (started) return;
    started = true;
    gtag("consent", "default", {
      analytics_storage: "granted",
      ad_storage: "granted",
      ad_user_data: "granted",
      ad_personalization: "denied"
    });
    gtag("js", new Date());
    gtag("config", ID, { allow_google_signals: false, allow_ad_personalization_signals: false });

    if (/\/thanks(\.html)?$/.test(location.pathname)) gtag("event", "generate_lead", { method: "booking" });
    var s = document.createElement("script");
    s.async = true;
    s.src = "https://www.googletagmanager.com/gtag/js?id=" + ID;
    document.head.appendChild(s);
  }

  function stop() {
    window["ga-disable-" + ID] = true;
    if (!started) return;
    gtag("consent", "update", { analytics_storage: "denied", ad_storage: "denied", ad_user_data: "denied" });
    var names = document.cookie.split(";").map(function (c) { return c.split("=")[0].trim(); });
    var host = location.hostname, parts = host.split(".");
    var domains = ["", host, "." + host];
    if (parts.length > 2) domains.push("." + parts.slice(-2).join("."));
    names.forEach(function (n) {
      if (n !== "_ga" && n.indexOf("_ga_") !== 0 && n.indexOf("_gcl_") !== 0) return;
      domains.forEach(function (d) {
        document.cookie = n + "=; Max-Age=0; path=/" + (d ? "; domain=" + d : "");
      });
    });
  }

  window.addEventListener("ww-form", function (e) {
    if (started && granted() && e.detail && e.detail.ok) gtag("event", "generate_lead", { method: "message" });
  });
  window.addEventListener("ww-consent", function () { if (granted()) start(); else stop(); });
  if (granted()) start();
})();
