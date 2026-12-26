/* Product analytics (PostHog), reached only through our own /e/ proxy (functions/e/[[path]].js).
 *
 *  window.nhTrack(event, props)   window.nhIdentify(uid, traits)   (uid null = signed out)
 *
 *  - Runs only on nerdhub.tech, never under /admin/. Anywhere else both calls do nothing, with no request.
 *  - No email address is sent: traits are an allow-list, and anything shaped like an address is scrubbed from events.
 *  - Nothing here may break a study feature: every entry point swallows its own errors.
 *  - ?analytics=off turns it off in this browser (?analytics=on turns it back on).
 *  - Disclosed in /privacy.html: change both together. */
(function () {
  "use strict";

  /* ---------- config: the only two lines to edit (REGION also in functions/e/[[path]].js) ---------- */
  var KEY = "phc_BN4so5twehKdfVxGS7acZmouUnbt99stmdeQZRojtvba";   /* PostHog project token: public and write-only; nothing loads without one */
  var REGION = "eu";            /* "eu" or "us" */

  /* Session replay is by far the heaviest thing sent, and a phone on slow data pays for it: about one visit in twenty is recorded. Every event
   * above and below is still sent from every visit. This wins over the sampling set in the PostHog project. */
  var REPLAY = 0.05;

  var OFF = "nh:analytics:off", UID = "nh:analytics:uid";
  var IITM = /^[^@]+@(ds\.|es\.)?study\.iitm\.ac\.in$/;
  var EMAIL = /[A-Za-z0-9._+-]+(?:@|%40)[A-Za-z0-9-]+(?:\.[A-Za-z0-9-]+)+/gi;
  var early = (window.nhq || []).slice();   /* calls made before this file arrived (see pwa.js) */
  window.nhq = null;

  function noop() {}
  function store(k, v) {
    try { if (v === undefined) return localStorage.getItem(k); if (v === null) localStorage.removeItem(k); else localStorage.setItem(k, v); } catch (e) {}
    return null;
  }
  try {
    var q = (location.search.match(/[?&]analytics=(on|off)\b/) || [])[1];
    if (q) store(OFF, q === "off" ? "1" : null);
  } catch (e) {}

  if (location.hostname !== "nerdhub.tech" || /^\/admin(\/|$)/.test(location.pathname)
      || !/^phc_[A-Za-z0-9]+$/.test(KEY) || store(OFF)) { window.nhTrack = window.nhIdentify = noop; return; }

  var path = location.pathname;
  var subject = (path.match(/* catalog:subjects */ /^\/(pdsa|mlt|mad1|mlf|java|math2|stats1|math1|stats2|ct|dbms|python)\// /* end catalog:subjects */) || [])[1] || null;
  var surface = /^\/[^/]+\/(?:[^/]+\/)?study\//.test(path) ? "notes" : subject ? "app" : (path === "/" || path === "/index.html" || /^\/(guide|oppe)(\/|$)/.test(path)) ? "hub" : "home";
  var ph = null, waiting = [];

  /* addresses lose invite codes; anything that looks like an email address is replaced */
  function scrubText(s) {
    if (/[?&]inv=/i.test(s)) s = s.replace(/([?&])inv=[^&#"'\s]*&?/gi, "$1").replace(/[?&](?=[#"'\s]|$)/g, "");
    return s.replace(EMAIL, "[email]");
  }
  function scrub(v, depth) {
    if (typeof v === "string") return scrubText(v);
    if (!v || typeof v !== "object" || depth > 5) return v;
    if (Array.isArray(v)) return v.map(function (x) { return scrub(x, depth + 1); });
    if (Object.getPrototypeOf(v) !== Object.prototype && Object.getPrototypeOf(v) !== null) return v;
    var out = {};
    Object.keys(v).forEach(function (k) { out[k] = scrub(v[k], depth + 1); });
    return out;
  }
  function beforeSend(e) {
    try {
      if (!e || e.event === "$snapshot") return e;   /* replay data is compressed; it is masked on the page instead */
      var p = e.properties || (e.properties = {});
      p.surface = surface;
      if (subject && !p.subject) p.subject = subject;
      e.properties = scrub(p, 0);
      if (e.$set) e.$set = scrub(e.$set, 0);
      if (e.$set_once) e.$set_once = scrub(e.$set_once, 0);
    } catch (err) {}
    return e;
  }

  function run(fn) { try { if (ph) fn(ph); else if (waiting.length < 100) waiting.push(fn); } catch (e) {} }

  function track(event, props) {
    run(function (p) {
      var o = {}, k, route = location.hash.replace(/^#/, "").split(/[\/\-?]/)[0];
      if (subject) o.subject = subject;
      for (k in props || {}) if (props[k] !== undefined && props[k] !== null) o[k] = props[k];
      if ((event === "pyq_answered" || event === "feature_used") && !o.mode) o.mode = route === "t" ? "topic" : route || "home";
      p.capture(event, o);
    });
  }

  /* only these three leave the browser; an email may be passed in so the first two can be worked out here */
  function traitsOf(t) {
    var out = {}, email = String((t && t.email) || "").toLowerCase(), roll;
    if (email) {
      out.is_iitm = IITM.test(email);
      roll = out.is_iitm && email.match(/^(\d{2}f[123])\d+@/);
      if (roll) out.entry_term = roll[1];
    } else if (t) {
      if (typeof t.is_iitm === "boolean") out.is_iitm = t.is_iitm;
      if (/^\d{2}f[123]$/.test(t.entry_term)) out.entry_term = t.entry_term;
    }
    out.has_founding_pass = !!((t && t.has_founding_pass) || store("nh:fp:v1"));
    return out;
  }
  function identify(uid, traits) {
    run(function (p) {
      var prev = store(UID);
      if (!uid) {   /* reset only after a real sign-out: every signed-out page load also lands here */
        if (prev) { p.reset(); store(UID, null); }
        return;
      }
      uid = String(uid);
      if (uid.indexOf("@") >= 0) return;
      if (prev && prev !== uid) p.reset();
      var t = traitsOf(traits);
      p.identify(uid, t);
      if (prev !== uid) { store(UID, uid); p.capture("auth_signed_in", t); }
    });
  }

  window.nhTrack = track;
  window.nhIdentify = identify;
  early.forEach(function (c) { (c[0] === "identify" ? identify : track).apply(null, c[1]); });

  /* ---------- features, seen from the outside so the study code stays untouched ---------- */
  var FEATURES = [   /* [name, selector, once per screen] */
    ["theme_toggle", "#b-theme,#btn-theme,#s-theme", false],
    ["video", ".vid-acts button,button.vplay,.nhv-screen button", false],
    ["glossary", ".gl", true],
    ["one_shot", ".bd button", true],
    ["visualizer", ".vz button,.vz input,.stepper button,.stg button,.vs button,.explore button,.explore input", true]
  ];
  var seen = {};
  function feature(name, once) {
    var k = name + " " + location.hash;
    if (once && seen[k]) return;
    seen[k] = 1;
    track("feature_used", { feature: name });
  }
  function used(e) {
    try {
      var t = e.target;
      if (!t || !t.closest || t.closest(".nw-private")) return;
      for (var i = 0; i < FEATURES.length; i++) if (t.closest(FEATURES[i][1])) return feature(FEATURES[i][0], FEATURES[i][2]);
    } catch (err) {}
  }
  function screen() {
    var m = location.hash.match(/^#(panic|glossary)\b/);
    if (m) track("feature_used", { feature: m[1] === "panic" ? "panic_mode" : "glossary" });
  }
  document.addEventListener("click", used, true);   /* capture phase: several buttons stop the click from bubbling */
  document.addEventListener("change", function (e) { if (e.target && e.target.type === "range") used(e); }, true);
  if (surface === "app") { track("subject_opened"); screen(); }
  window.addEventListener("hashchange", function () {
    run(function (p) { p.capture("$pageview"); });   /* "#topic-rank" is its own screen in paths and funnels */
    screen();
  });

  /* ---------- load the SDK (the queue format posthog-js's own snippet uses) ---------- */
  try {
    var stub = window.posthog = window.posthog || [];
    stub.__SV = 1;
    stub._i = [[KEY, {
      api_host: "/e",
      ui_host: "https://" + REGION + ".posthog.com",
      person_profiles: "identified_only",
      capture_pageview: true,
      capture_pageleave: true,
      autocapture: true,
      persistence: "localStorage+cookie",
      disable_surveys: true,
      /* the project settings offer these; the privacy page does not cover them, so they stay off here */
      enable_recording_console_log: false,
      capture_performance: false,
      session_recording: { sampleRate: REPLAY, blockSelector: ".nw-private", maskAllInputs: true, maskTextSelector: "#sync-chip,#btn-sync,.fp-card,.ph-no-capture" },
      before_send: beforeSend,
      loaded: function (p) {
        ph = p;
        waiting.splice(0).forEach(run);
      }
    }, "posthog"]];
    var s = document.createElement("script");
    s.src = "/e/static/array.js"; s.async = true;
    s.onerror = function () { window.nhTrack = window.nhIdentify = noop; waiting = []; };   /* blocked or offline */
    document.head.appendChild(s);
  } catch (e) {}
})();
