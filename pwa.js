/* Loaded by the nerdhub page and, under / only, by each study site.
 * 1. Notes which screen of a subject was opened last (this browser only), for the dashboard's Resume button.
 * 2. Registers the offline service worker and offers a refresh when a new version takes over. */
(function () {
  "use strict";

  var subject = (location.pathname.match(/* catalog:subjects */ /^\/(pdsa|mlt|mad1|mlf|java|math2|stats1|math1|stats2|ct|dbms|python)\// /* end catalog:subjects */) || [])[1];
  /* These share their subject's sync document, but their hashes belong to a different entry page. */
  /* catalog:own-pages */ ["mlt/endterm"] /* end catalog:own-pages */.forEach(function (dir) { if (location.pathname.startsWith("/" + dir + "/")) subject = dir; });
  // A standalone exam must never overwrite the legacy Resume destination.
  if (document.querySelector("script[data-exam-entry]")) subject = location.pathname.split("/").slice(1, 3).join("/");
  function note() {
    var key = "nerdhub:visit:" + subject, h = location.hash;
    try {
      var id = subject === "mlt" && new URLSearchParams(location.search).get("pyq");
      if (id && /^[-a-zA-Z0-9_]+$/.test(id) && /^#t-[^/]+$/.test(h)) h += "/pyqs/" + id;
      /* home, settings and search are not a place to resume: keep the last screen that was */
      if (!h || /^#(home|hub|settings|search.*)?$/.test(h)) h = (JSON.parse(localStorage.getItem(key) || "{}") || {}).hash || "";
      localStorage.setItem(key, JSON.stringify({ hash: h.slice(0, 200), at: Date.now() }));
    } catch { /* storage blocked: nothing to resume later */ }
  }
  if (subject) { note(); window.addEventListener("hashchange", note); window.addEventListener("nh-place", note); }

  /* 3. Founding Pass: one shared file for the pill, Share and invite codes. It makes no network request until someone opens it. */
  if (location.pathname.indexOf("/") === 0) {
    var fp = document.createElement("script");
    fp.src = "/shared/founding-pass.js"; fp.defer = true;
    document.head.appendChild(fp);
  }

  /* 4. Product analytics (shared/analytics.js: live site only). Calls made before it arrives wait in a short queue. */
  if (location.pathname.indexOf("/") === 0) {
    if (!window.nhTrack) {
      window.nhq = [];
      window.nhTrack = function () { if (window.nhq && window.nhq.length < 50) window.nhq.push(["track", arguments]); };
      window.nhIdentify = function () { if (window.nhq && window.nhq.length < 50) window.nhq.push(["identify", arguments]); };
    }
    var an = document.createElement("script");
    an.src = "/shared/analytics.js"; an.defer = true;
    document.head.appendChild(an);
  }

  if (!("serviceWorker" in navigator)) return;
  if (!(location.protocol === "https:" || location.hostname === "localhost" || location.hostname === "127.0.0.1")) return;

  function toast() {
    if (document.getElementById("nh-update")) return;
    var box = document.createElement("div");
    box.id = "nh-update"; box.setAttribute("role", "status");
    box.style.cssText = "position:fixed;z-index:2147483000;left:50%;transform:translateX(-50%);bottom:calc(88px + env(safe-area-inset-bottom,0px));display:flex;align-items:center;gap:10px;max-width:calc(100vw - 24px);box-sizing:border-box;padding:8px 10px 8px 16px;border-radius:12px;background:#060608;color:#eceef3;border:1px solid #1d1d21;box-shadow:0 20px 44px -18px rgba(0,0,0,.72);font:14px/1.4 system-ui,-apple-system,sans-serif;white-space:nowrap";
    var text = document.createElement("span"); text.textContent = "Update ready";
    function button(label, css, fn) {
      var b = document.createElement("button"); b.type = "button"; b.textContent = label;
      b.style.cssText = "min-height:32px;border:0;border-radius:8px;cursor:pointer;font:600 14px system-ui,sans-serif;" + css;
      b.addEventListener("click", fn); return b;
    }
    var close = button("×", "min-width:32px;background:transparent;color:#959dae", function () { box.remove(); });
    close.setAttribute("aria-label", "Dismiss");
    box.appendChild(text);
    box.appendChild(button("Refresh", "padding:0 14px;background:#f4f6fa;color:#000000", function () { location.reload(); }));
    box.appendChild(close);
    document.body.appendChild(box);
  }
  /* the first worker taking control is not an update; any later change of controller is */
  var controlled = !!navigator.serviceWorker.controller;
  navigator.serviceWorker.addEventListener("controllerchange", function () {
    if (controlled) toast();
    controlled = true;
  });

  function start() {
    var fresh = !navigator.serviceWorker.controller;
    navigator.serviceWorker.register("/sw.js", { scope: "/" }).then(function () {
      if (!fresh) return;
      /* files used before the worker took control are handed to it to save */
      return navigator.serviceWorker.ready.then(function (reg) {
        var urls = performance.getEntriesByType("resource").map(function (r) { return r.name; });
        urls.push(location.href.split("#")[0]);
        reg.active.postMessage({ type: "save", urls: urls });
      });
    }).catch(function (e) { console.warn("offline copy unavailable: " + e.message); });
  }
  if (document.readyState === "complete") start(); else window.addEventListener("load", start);
})();
