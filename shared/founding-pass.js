/* Founding Pass: invite codes and passes for IITM students. One self-contained file, loaded by pwa.js on the hub and every subject, and directly by the /study/ pages.
 *
 *  - Nothing is gated. Passes are recognition counters; every lesson and past question stays open.
 *  - Anonymous visitors cost one small file: no Firebase, no network. Firebase loads only when someone opens the pill,
 *    or when an account is signed in on this browser (so a code can be minted for someone who signed in via a subject's sync chip).
 *  - Rules: /firestore.rules ("Founding Pass"). SUBJECTS below must match subjects() there.
 *  - The pure helpers near the top are also exported for nerdhub/tests/founding_rules_test.js (Node). */
(function () {
  "use strict";

  /* ---------- config ---------- */
  var SUBJECTS = [/* catalog:subjects */
    { key: "pdsa", label: "PDSA" },
    { key: "mlt", label: "MLT" },
    { key: "mad1", label: "MAD 1" },
    { key: "mlf", label: "MLF" },
    { key: "java", label: "Java" }
  /* end catalog:subjects */];   /* from catalog.json, with the list in firestore.rules: node tools/entries.js write */
  var MAX = 25, GOAL = 3, DAYS = 30;
  var CODE_CHARS = "ABCDEFGHJKMNPQRSTUVWXYZ23456789";   /* 31 symbols, no I L O 0 1 */
  var CODE_RE = /^[A-HJ-KM-NP-Z2-9]{8}$/;
  var IITM_RE = /^[^@]+@(ds\.|es\.)?study\.iitm\.ac\.in$/;
  var KEY = "nh:fp:v1", INV = "nh:fp:inv";
  var FB = "https://www.gstatic.com/firebasejs/10.14.1/";
  var HUB = "https://nerdhub.tech/";

  /* ---------- pure helpers (no DOM, no network) ---------- */
  function validSub(s) { return SUBJECTS.some(function (x) { return x.key === s; }); }
  function labelOf(k) { for (var i = 0; i < SUBJECTS.length; i++) if (SUBJECTS[i].key === k) return SUBJECTS[i].label; return k; }
  function utcMonth(d) { return (d || new Date()).toISOString().slice(0, 7); }   /* "YYYY-MM" in UTC, as request.time is in the rules */
  function isIitm(email) { return typeof email === "string" && IITM_RE.test(email.toLowerCase()); }
  function genCode(rand) {   /* rand(n) -> n random bytes; rejection sampling keeps every symbol equally likely */
    var out = "";
    while (out.length < 8) {
      var b = rand(16);
      for (var i = 0; i < b.length && out.length < 8; i++) if (b[i] < 248) out += CODE_CHARS[b[i] % 31];
    }
    return out;
  }
  function cappedUp(n) { return n < MAX ? n + 1 : n; }
  /* the document a new account starts with */
  function newUserDoc(code, claimed, now) {
    return { inviteCode: code, passesEarned: claimed ? 1 : 0, passesAllocated: 0, subjectPasses: {}, monthSubjects: {}, allAccessPasses: 0, welcomeClaimed: !!claimed, createdAt: now };
  }
  /* what to write when one pass goes on one subject; null when there is no pass left */
  function allocatePlan(d, sub, month) {
    if (!validSub(sub) || (d.passesEarned || 0) - (d.passesAllocated || 0) < 1) return null;
    var sp = JSON.parse(JSON.stringify(d.subjectPasses || {})), ms = JSON.parse(JSON.stringify(d.monthSubjects || {}));
    var seen = ms[month] || {}, fresh = !seen[sub], aa = d.allAccessPasses || 0;
    if (fresh && Object.keys(seen).length === 2) aa++;   /* the 3rd different subject this month */
    sp[sub] = (sp[sub] || 0) + 1; seen[sub] = true; ms[month] = seen;
    return { subjectPasses: sp, passesAllocated: (d.passesAllocated || 0) + 1, monthSubjects: ms, allAccessPasses: aa, lastAllocated: sub };
  }
  function display(d, month) {   /* only non-sensitive display state ever reaches localStorage */
    var seen = Object.keys((d.monthSubjects && d.monthSubjects[month]) || {});
    return { inviteCode: d.inviteCode, passesEarned: d.passesEarned || 0, passesAllocated: d.passesAllocated || 0,
      subjectPasses: d.subjectPasses || {}, allAccessPasses: d.allAccessPasses || 0, monthKey: month, monthCount: seen.length, monthSubs: seen };
  }
  var PURE = { SUBJECTS: SUBJECTS, validSub: validSub, utcMonth: utcMonth, isIitm: isIitm, genCode: genCode, cappedUp: cappedUp, newUserDoc: newUserDoc, allocatePlan: allocatePlan, display: display, CODE_RE: CODE_RE };
  if (typeof window === "undefined" || typeof document === "undefined") { if (typeof module !== "undefined") module.exports = PURE; return; }
  if (window.NH_FP) return;

  /* ---------- page state ---------- */
  var st = null;            /* display state shown on the pill (from the cache, then from Firestore) */
  var user = null, eligible = false, phase = "idle", note = null, busy = false, offline = false;
  var P = null, F = null, watching = false, overlay = null, lastFocus = null, toastTimer = null;
  var pill, shareBtn, wrap;

  function track(e, p) { if (window.nhTrack) window.nhTrack(e, p); }
  function identify(u, extra) { if (window.nhIdentify) window.nhIdentify(u && u.uid, u && Object.assign({ email: u.email }, extra)); }
  function esc(s) { return String(s).replace(/[&<>"']/g, function (c) { return { "&": "&amp;", "<": "&lt;", ">": "&gt;", '"': "&quot;", "'": "&#39;" }[c]; }); }
  function pathSub() {
    var m = location.pathname.match(/^\/([a-z0-9-]+)\//);   /* the folder name is the subject key, so catalog.json is the only list to edit */
    if (m && validSub(m[1])) return m[1];
    return /^\/pdsa-quiz-2\//.test(location.pathname) ? "pdsa" : "";
  }
  function curSub() {
    try { var s = (new URLSearchParams(location.search).get("sub") || "").toLowerCase(); if (validSub(s)) return s; } catch (e) {}
    return pathSub();
  }
  function rand(n) { var a = new Uint8Array(n); (window.crypto || window.msCrypto).getRandomValues(a); return a; }

  /* ---------- attribution: ?inv= and ?sub= are kept for 30 days in this browser ---------- */
  function capture() {
    try {
      var p = new URLSearchParams(location.search), c = (p.get("inv") || "").toUpperCase(), s = (p.get("sub") || "").toLowerCase();
      if (CODE_RE.test(c)) localStorage.setItem(INV, JSON.stringify({ code: c, sub: validSub(s) ? s : "", at: Date.now() }));
    } catch (e) { /* storage blocked: the link in the address bar still carries it */ }
  }
  function pending() {
    try {
      var v = JSON.parse(localStorage.getItem(INV) || "null");
      if (!v || !CODE_RE.test(v.code) || Date.now() - v.at > DAYS * 864e5) return null;
      return v;
    } catch (e) { return null; }
  }
  function clearPending() { try { localStorage.removeItem(INV); } catch (e) {} }
  /* the address bar is never rewritten (so a copied link keeps ?inv=, ?sub= and #hash); this adds them back if they are missing */
  function fullLink() {
    try {
      var u = new URL(location.href), p = pending();
      if (p && !u.searchParams.get("inv")) { u.searchParams.set("inv", p.code); if (p.sub && !u.searchParams.get("sub")) u.searchParams.set("sub", p.sub); }
      return u.toString();
    } catch (e) { return location.href; }
  }
  /* The /study/ pages are plain files: their links into nerdhub keep an incoming invite in the address, so it survives
   * even where storage is blocked. Only the code in this address is passed on, never one remembered from earlier. */
  function carry() {
    if (!/^\/[^/]+\/study\//.test(location.pathname)) return;
    var q = new URLSearchParams(location.search), c = (q.get("inv") || "").toUpperCase(), s = (q.get("sub") || "").toLowerCase();
    if (!CODE_RE.test(c)) return;
    Array.prototype.forEach.call(document.querySelectorAll("a[href]"), function (a) {
      if (a.getAttribute("href").charAt(0) === "#") return;   /* a jump within this page must not reload it */
      var u = new URL(a.href);
      if (u.origin !== location.origin || !/* catalog:pages */ /^\/(?:(?:pdsa|mlt|mad1|mlf|java|oppe|guide)\/.*)?$/ /* end catalog:pages */.test(u.pathname) || u.searchParams.get("inv")) return;
      u.searchParams.set("inv", c);
      if (validSub(s)) u.searchParams.set("sub", s);
      a.setAttribute("href", u.pathname + u.search + u.hash);
    });
  }
  /* the dialog's links go to the hub, so a pass is never tied to the subject the sender happened to be on */
  function hubLink(code) { return HUB + "?inv=" + code; }
  /* no argument: the screen you are on. rel: one question on this site ("#pyq/<id>"), without the current query or hash */
  function shareUrl(rel) {
    var u = new URL(rel ? new URL(rel, location.origin + location.pathname) : location.href), c = st && st.inviteCode;
    if (c) { u.searchParams.set("inv", c); u.searchParams.delete("utm_source"); u.searchParams.delete("sub"); }   /* this page, its #hash and your code; a pass is never tied to a subject */
    else { u.searchParams.delete("inv"); u.searchParams.delete("sub"); u.searchParams.set("utm_source", "share"); }   /* marks the link as shared; no account data */
    return u.toString();
  }

  function share(rel) {
    var u = shareUrl(rel), kind = rel ? "question" : "page";
    track("share_clicked", { method: navigator.share ? (rel ? "native_question" : "native") : "copy_" + kind });
    if (navigator.share) navigator.share({ title: "NerdHub", url: u }).catch(function () {});
    else copy(u, function (ok) { toast(ok ? "Link copied" : rel ? "Copy did not work here" : "Press and hold the address bar to copy"); });
  }
  /* each past-question card has its own Share (NHPyq.shareHTML); capture phase, so a card header never also opens or closes */
  function questionShare(e) {
    var b = e.target.closest && e.target.closest("[data-share]");
    if (!b) return;
    e.preventDefault(); e.stopPropagation();
    share(b.getAttribute("data-share"));
  }

  /* ---------- display cache ---------- */
  function readCache() {
    try {
      var v = JSON.parse(localStorage.getItem(KEY) || "null");
      if (!v || !CODE_RE.test(v.inviteCode)) return null;
      v.subjectPasses = v.subjectPasses || {}; v.monthSubs = Array.isArray(v.monthSubs) ? v.monthSubs : [];
      return v;
    } catch (e) { return null; }
  }
  function writeCache(v) { try { if (v) localStorage.setItem(KEY, JSON.stringify(v)); else localStorage.removeItem(KEY); } catch (e) {} }
  function fresh(v) {   /* a cached month that is over counts for nothing */
    if (!v) return v;
    if (v.monthKey !== utcMonth()) { v = Object.assign({}, v, { monthKey: utcMonth(), monthCount: 0, monthSubs: [] }); }
    return v;
  }

  /* ---------- in-app browsers: Google sign-in is refused there (403 disallowed_useragent) ---------- */
  function inApp() {
    var ua = navigator.userAgent || "";
    if (/FBAN|FBAV|FB_IAB|Instagram|Telegram|LinkedInApp|WhatsApp|Line\/|Snapchat|MicroMessenger|; wv\)/i.test(ua)) return true;
    if (/iPhone|iPad|iPod/.test(ua) && !/Safari\//.test(ua) && !navigator.standalone) return true;   /* a WKWebView has no "Safari/" token */
    return false;
  }

  /* ---------- Firebase (loaded on demand, shares the default app the subjects' sync.js use) ---------- */
  function getCfg() {
    var c = window.MLTQ_FIREBASE || window.APP_FIREBASE;
    if (c) return Promise.resolve(c);
    return new Promise(function (res, rej) {   /* the hub has no config of its own: use the one the MLT site already publishes */
      var s = document.createElement("script"); s.src = "/mlt/js/firebase-config.js";
      s.onload = function () { var v = window.MLTQ_FIREBASE; v ? res(v) : rej(new Error("no config")); };
      s.onerror = function () { rej(new Error("no config")); };
      document.head.appendChild(s);
    });
  }
  function fb() {
    if (P) return P;
    P = getCfg().then(function (cfg) {
      if (!cfg || cfg.enabled === false) throw new Error("sync off");
      return Promise.all([import(FB + "firebase-app.js"), import(FB + "firebase-auth.js"), import(FB + "firebase-firestore.js")]).then(function (m) {
        var app = m[0].getApps().length ? m[0].getApp() : m[0].initializeApp({ apiKey: cfg.apiKey, authDomain: cfg.authDomain, projectId: cfg.projectId, appId: cfg.appId });
        F = { au: m[1], fs: m[2], auth: m[1].getAuth(app), db: m[2].getFirestore(app) };
        return F;
      });
    });
    P.catch(function () { P = null; });
    return P;
  }
  function watch() {
    if (watching) return;
    watching = true;
    fb().then(function (f) {
      f.au.onAuthStateChanged(f.auth, function (u) {
        user = u ? { uid: u.uid, email: u.email || "", verified: !!u.emailVerified } : null;
        eligible = !!(user && user.verified && isIitm(user.email));
        note = null;
        identify(user);
        if (!eligible) { if (!user) { st = null; writeCache(null); } phase = user ? "other" : "out"; paint(); render(); return; }
        phase = "loading"; render();
        ensure(user).then(function (d) { phase = "ready"; offline = false; st = display(d, utcMonth()); writeCache(st); identify(user, { has_founding_pass: true }); paint(); render(); })
          .catch(function (e) { phase = st ? "ready" : "error"; offline = true; note = { kind: "err", text: friendly(e) }; render(); });
      });
    }).catch(function () { watching = false; offline = true; if (overlay) { phase = st ? "ready" : "error"; note = { kind: "err", text: "You look to be offline. Try again when you are connected." }; render(); } });
  }
  function friendly(e) {
    var c = e && e.code;
    if (c === "permission-denied") return "That did not go through. Please try once more.";
    if (c === "unavailable" || c === "failed-precondition") return "You look to be offline. Try again when you are connected.";
    return "Something went wrong. Please try again.";
  }

  /* ---------- Firestore flows ---------- */
  function refs(uid) { var fs = F.fs, db = F.db; return { me: fs.doc(db, "founding_users", uid), fu: function (u) { return fs.doc(db, "founding_users", u); }, inv: function (c) { return fs.doc(db, "invite_codes", c); }, wc: fs.doc(db, "welcome_claims", uid) }; }

  /* sign-in: make sure this account has a document (and a code), and take a pending invite once */
  function ensure(u) {
    var fs = F.fs, r = refs(u.uid), p = pending();
    return fs.getDoc(r.me).then(function (snap) {
      if (!snap.exists()) return create(u.uid, p && p.code);
      var d = snap.data();
      if (d.welcomeClaimed) { if (p) clearPending(); return d; }
      if (p && p.code !== d.inviteCode) return lateClaim(u.uid, p.code).then(function (nd) { return nd || d; });
      return d;
    });
  }
  /* The referrer's +1 is written with increment(1), without reading their record: only its owner may read it, and
   * classmates who join with the same code at the same moment no longer collide. A referrer already at MAX makes the
   * rules refuse the +1, so the claim is sent once more without it (the rules accept that only at MAX). */
  function denied(e) { return !!(e && e.code === "permission-denied"); }
  function create(uid, invCode) {
    var fs = F.fs, r = refs(uid);
    function attempt(withClaim, bump) {
      return fs.runTransaction(F.db, function (tx) {
        var code = null, tries = 0, A = null;
        function pick() {
          code = genCode(rand);
          return tx.get(r.inv(code)).then(function (s) { if (s.exists()) { if (++tries > 5) throw new Error("code collision"); return pick(); } });
        }
        return pick().then(function () {
          if (!withClaim) return null;
          return tx.get(r.inv(invCode)).then(function (is) { if (is.exists() && is.data().ownerUid !== uid) A = is.data().ownerUid; });
        }).then(function () {
          var doc = newUserDoc(code, !!A, fs.serverTimestamp());
          tx.set(r.inv(code), { ownerUid: uid });
          tx.set(r.me, doc);
          if (A) {
            tx.set(r.wc, { code: invCode, referrerUid: A, at: fs.serverTimestamp(), v: 2 });   /* v: 2 = this page version (firestore.rules) */
            if (bump) tx.update(r.fu(A), { passesEarned: fs.increment(1) });
          }
          return { doc: doc, claimed: !!A };
        });
      });
    }
    var first = !invCode ? attempt(false, false)
      : attempt(true, true).catch(function (e) { if (denied(e)) return attempt(true, false); throw e; });
    return first.catch(function (e) {   /* the invite cannot be used (your own, or a classmate who named you): still create the account */
      if (invCode && denied(e)) return attempt(false, false).then(function (x) { x.claimFailed = true; return x; });
      throw e;   /* offline or similar: the saved invite is kept and tried again on the next visit */
    }).then(function (x) {
      if (invCode && (x.claimed || x.claimFailed)) clearPending();
      note = x.claimed ? { kind: "claimed" } : x.claimFailed ? { kind: "claimfail" } : { kind: "fresh" };
      track("founding_pass_claimed", { via_invite: !!x.claimed });
      if (x.claimed) openSoon();   /* show the share step right after the claim */
      return x.doc;
    });
  }
  function lateClaim(uid, invCode) {
    var fs = F.fs, r = refs(uid);
    function attempt(bump) {   /* same +1 as in create() */
      return fs.runTransaction(F.db, function (tx) {
        return tx.get(r.me).then(function (ms) {
          var md = ms.data();
          if (md.welcomeClaimed) return null;
          return tx.get(r.inv(invCode)).then(function (is) {
            if (!is.exists() || is.data().ownerUid === uid) return null;
            var A = is.data().ownerUid, upd = { welcomeClaimed: true };
            if ((md.passesEarned || 0) < MAX) upd.passesEarned = (md.passesEarned || 0) + 1;
            tx.update(r.me, upd);
            tx.set(r.wc, { code: invCode, referrerUid: A, at: fs.serverTimestamp(), v: 2 });   /* v: 2 = this page version (firestore.rules) */
            if (bump) tx.update(r.fu(A), { passesEarned: fs.increment(1) });
            return Object.assign({}, md, upd);
          });
        });
      });
    }
    return attempt(true).catch(function (e) { if (denied(e)) return attempt(false); throw e; }).then(function (nd) {
      clearPending();
      note = nd ? { kind: "claimed" } : { kind: "claimfail" };
      if (nd) { track("founding_pass_claimed", { via_invite: true }); openSoon(); }
      return nd;
    }, function (e) {
      if (e && e.code === "permission-denied") { clearPending(); note = { kind: "claimfail" }; return null; }
      throw e;
    });
  }
  function useOn(sub) {
    if (busy || !user || !F) return;
    busy = true; note = null; render();
    var fs = F.fs, r = refs(user.uid), month = utcMonth(), before = st;
    fs.runTransaction(F.db, function (tx) {
      return tx.get(r.me).then(function (s) {
        var d = s.data(), chg = allocatePlan(d, sub, month);
        if (!chg) throw new Error("no pass");
        tx.update(r.me, chg);
        return Object.assign({}, d, chg);
      });
    }).then(function (nd) {
      var gained = before && nd.allAccessPasses > before.allAccessPasses;
      st = display(nd, month); writeCache(st); busy = false; paint();
      note = gained ? { kind: "allaccess" } : { kind: "used", sub: sub };
      render();
    }).catch(function (e) { busy = false; note = { kind: "err", text: e && e.message === "no pass" ? "You have no unused pass right now." : friendly(e) }; render(); });
  }
  function signIn() {
    if (inApp()) { render(); return; }
    note = null;
    fb().then(function (f) {
      var p = new f.au.GoogleAuthProvider(); p.setCustomParameters({ prompt: "select_account" });
      return f.au.signInWithPopup(f.auth, p);
    }).catch(function (e) {
      var c = e && e.code;
      if (c === "auth/popup-closed-by-user" || c === "auth/cancelled-popup-request" || c === "auth/user-cancelled") return;
      note = { kind: "err", text: c === "auth/popup-blocked"
        ? "Your browser blocked the sign-in window. Allow pop-ups for this site, then tap Sign in again."
        : c === "auth/network-request-failed" || !navigator.onLine ? "You look to be offline. Try again when you are connected."
        : "Sign-in did not complete. Please try again." };
      render();
    });
  }
  function switchAccount() { if (F) F.au.signOut(F.auth).then(signIn, signIn); }

  /* ---------- small UI helpers ---------- */
  function toast(t) {
    var el = document.getElementById("fp-toast");
    if (!el) { el = document.createElement("div"); el.id = "fp-toast"; el.className = "fp-toast"; el.setAttribute("role", "status"); document.body.appendChild(el); }
    el.textContent = t; el.classList.add("on"); clearTimeout(toastTimer);
    toastTimer = setTimeout(function () { el.classList.remove("on"); }, 2600);
  }
  function copy(text, done) {
    function fallback() {
      var ta = document.createElement("textarea"); ta.value = text; ta.setAttribute("readonly", ""); ta.style.cssText = "position:fixed;top:0;left:0;opacity:0";
      document.body.appendChild(ta); ta.select(); var ok = false;
      try { ok = document.execCommand("copy"); } catch (e) {}
      ta.remove(); done(ok);
    }
    if (navigator.clipboard && navigator.clipboard.writeText) navigator.clipboard.writeText(text).then(function () { done(true); }, fallback); else fallback();
  }
  function waLink(code) {
    var msg = "I'm using NerdHub for the IITM BS course material. Join with my code " + code + " and we both bank a Pass: " + hubLink(code);
    return "https://wa.me/?text=" + encodeURIComponent(msg);
  }

  /* ---------- the pill ---------- */
  function paint() {
    if (!pill) return;
    var v = fresh(st);
    pill.textContent = v ? "Passes · " + v.passesEarned + "/" + MAX : "Founding Pass";
    pill.setAttribute("aria-label", v ? "Founding Pass: " + v.passesEarned + " of " + MAX + " passes" : "Founding Pass");
  }
  function mount() {
    if (wrap || !document.body) return;
    var host = document.querySelector(".hub-header .nh-wrap");
    wrap = document.createElement("span"); wrap.className = "fp-wrap " + (host ? "fp-in-header" : "fp-float");
    pill = document.createElement("button"); pill.type = "button"; pill.className = "fp-pill"; pill.setAttribute("aria-haspopup", "dialog");
    shareBtn = document.createElement("button"); shareBtn.type = "button"; shareBtn.className = "fp-share"; shareBtn.textContent = "Share"; shareBtn.setAttribute("aria-label", "Share this page");
    pill.addEventListener("click", function () { open(); });
    shareBtn.addEventListener("click", function () { share(); });
    wrap.appendChild(pill); wrap.appendChild(shareBtn);
    const header = document.querySelector("body > header");
    if (!host && header && !document.getElementById("nh-root")) header.after(wrap);
    else (host || document.body).appendChild(wrap);
    if (!host) {   /* the floating pair steps aside while you read down the page and comes back on the way up */
      var lastY = window.pageYOffset || 0;
      window.addEventListener("scroll", function () {
        var y = window.pageYOffset || 0;
        wrap.classList.toggle("fp-hide", y > lastY && y > 80); lastY = y;
      }, { passive: true });
      wrap.addEventListener("focusin", function () { wrap.classList.remove("fp-hide"); });
    }
    paint();
  }

  /* ---------- the modal ---------- */
  function openSoon() { setTimeout(function () { open(); }, 50); }
  function open() {
    if (overlay) return;
    lastFocus = document.activeElement;
    overlay = document.createElement("div"); overlay.className = "fp-ov ph-no-capture";
    overlay.addEventListener("mousedown", function (e) { if (e.target === overlay) close(); });
    overlay.addEventListener("keydown", function (e) {
      if (e.key === "Escape") { e.stopPropagation(); close(); }
      else if (e.key === "Tab") {
        var f = overlay.querySelectorAll("button:not([disabled]),a[href],input"); if (!f.length) return;
        var a = f[0], z = f[f.length - 1];
        if (e.shiftKey && document.activeElement === a) { e.preventDefault(); z.focus(); } else if (!e.shiftKey && document.activeElement === z) { e.preventDefault(); a.focus(); }
      }
    });
    document.body.appendChild(overlay);
    if (!user && !watching) { phase = st ? "ready" : "out"; }
    render(true);
    watch();
  }
  function close() {
    if (!overlay) return;
    overlay.remove(); overlay = null;
    if (lastFocus && lastFocus.focus) try { lastFocus.focus(); } catch (e) {}
  }
  function chips(v, mine) {
    var cur = curSub(), canUse = mine && !offline && !busy && v.passesEarned - v.passesAllocated > 0;
    return '<ul class="fp-chips" aria-label="Subjects">' + SUBJECTS.map(function (s) {
      var n = v.subjectPasses[s.key] || 0, inMonth = v.monthSubs.indexOf(s.key) >= 0;
      return '<li class="fp-chip' + (s.key === cur ? " is-cur" : "") + (inMonth ? " is-month" : "") + '"><span class="fp-chip__t">' + esc(s.label) + ' · ' + n + (inMonth ? ' <span class="fp-tick" title="Counts toward this month">✓</span>' : "") + "</span>"
        + (canUse ? '<button type="button" class="fp-btn fp-btn--sm" data-use="' + s.key + '">Use a pass</button>' : "") + "</li>";
    }).join("") + "</ul>";
  }
  function body() {
    var p = pending(), intro = "You’re early to NerdHub. Sign in with your IITM email to claim your invite code. Every classmate who joins with your code banks +1 Pass for both of you (up to " + MAX + "). Use a pass to unlock a subject, and unlock " + GOAL + " different subjects in one calendar month for an All-Access Pass. Everything here stays open.";
    var sync = '<p class="fp-small">Signing in also syncs your progress across devices. <a href="/privacy.html">Privacy</a></p>';
    var err = note && note.kind === "err" ? '<p class="fp-note fp-note--err" role="alert">' + esc(note.text) + "</p>" : "";
    var v = fresh(st);
    if (phase === "loading") return '<p class="fp-p">Setting up your pass…</p>';
    if (user && !eligible && phase === "other") {
      return '<p class="fp-p">Founding Passes are for IITM accounts (' + esc("@study.iitm.ac.in") + '). You are signed in as <b>' + esc(user.email) + '</b>. Your normal sync keeps working.</p>'
        + '<p class="fp-p">To join, switch to your IITM Google account.</p>' + err
        + '<div class="fp-row"><button type="button" class="fp-btn" data-act="switch">Use my IITM account</button></div>';
    }
    if ((phase === "ready" || (phase === "error" && v)) && v) {
      var mine = !!(user && eligible), bal = v.passesEarned - v.passesAllocated, head = "";
      if (note && note.kind === "claimed") head = '<p class="fp-note fp-note--ok" role="status">You banked +1 Pass. Your code <b>' + esc(v.inviteCode) + '</b> is ready — share it with 3 classmates this month to unlock an All-Access Pass.</p>';
      else if (note && note.kind === "allaccess") head = '<p class="fp-note fp-note--ok" role="status">That is ' + GOAL + ' different subjects this month. You earned an All-Access Pass.</p>';
      else if (note && note.kind === "used") head = '<p class="fp-note fp-note--ok" role="status">Pass used on ' + esc(labelOf(note.sub)) + ".</p>";
      else if (note && note.kind === "claimfail") head = '<p class="fp-note" role="status">That invite could not be used (it may be your own, or already claimed). Your own code is ready below.</p>';
      else if (note && note.kind === "fresh" || v.passesEarned === 0) head = '<p class="fp-note fp-note--ok" role="status">Your code <b>' + esc(v.inviteCode) + '</b> is ready. When a classmate joins with it, you both bank +1 Pass.</p>';
      var share = '<div class="fp-code"><span class="fp-code__l">Your code</span><b class="fp-code__v">' + esc(v.inviteCode) + '</b></div>'
        + '<div class="fp-row"><button type="button" class="fp-btn" data-act="copy">Copy link</button><a class="fp-btn fp-btn--wa" data-act="wa" href="' + esc(waLink(v.inviteCode)) + '" target="_blank" rel="noopener">Share on WhatsApp</a></div>';
      return head + err + share
        + '<p class="fp-stat">Passes: <b>' + bal + "</b> unused of " + v.passesEarned + " earned (max " + MAX + ")</p>"
        + '<p class="fp-stat">This month: <b>' + v.monthCount + " / " + GOAL + "</b> subjects → All-Access Pass</p>"
        + '<p class="fp-stat">All-Access Passes: <b>' + v.allAccessPasses + "</b></p>"
        + chips(v, mine) + (offline ? '<p class="fp-small">Offline: showing what this device last saw.</p>' : "");
    }
    /* signed out, or the account could not be reached */
    var guard = "";
    if (inApp()) {
      var link = fullLink();
      guard = '<div class="fp-guard"><p class="fp-p"><b>Open this page in Chrome or Safari to sign in.</b> Google does not allow sign-in inside this app.</p>'
        + '<input class="fp-url" readonly value="' + esc(link) + '" aria-label="Page link">'
        + '<div class="fp-row"><button type="button" class="fp-btn" data-act="copylink">Copy link to open in Chrome / Safari</button></div></div>';
    }
    return '<p class="fp-p">' + esc(intro) + "</p>"
      + (p ? '<p class="fp-note fp-note--ok" role="status">A classmate’s invite is saved. Sign in with your IITM email to bank +1 Pass for both of you.</p>' : "")
      + err + guard
      + (inApp() ? "" : '<div class="fp-row"><button type="button" class="fp-btn" data-act="signin">Sign in with Google</button></div>')
      + sync;
  }
  function render(first) {
    if (!overlay) return;
    overlay.innerHTML = '<div class="fp-card" role="dialog" aria-modal="true" aria-labelledby="fp-title" tabindex="-1">'
      + '<button type="button" class="fp-x" data-act="close" aria-label="Close">×</button><h2 class="fp-h" id="fp-title">Founding Pass</h2>' + body() + "</div>";
    var card = overlay.firstChild;
    card.addEventListener("click", function (e) {
      var t = e.target.closest("[data-act],[data-use]"); if (!t) return;
      if (t.getAttribute("data-use")) return useOn(t.getAttribute("data-use"));
      var a = t.getAttribute("data-act");
      if (a === "close") close();
      else if (a === "signin") signIn();
      else if (a === "switch") switchAccount();
      else if (a === "wa") track("share_clicked", { method: "whatsapp" });
      else if (a === "copy") track("share_clicked", { method: "copy_invite" }), copy(hubLink(fresh(st).inviteCode), function (ok) { toast(ok ? "Link copied" : "Copy did not work here"); });
      else if (a === "copylink") copy(fullLink(), function (ok) { var i = card.querySelector(".fp-url"); if (!ok && i) { i.focus(); i.select(); } toast(ok ? "Link copied. Paste it in Chrome or Safari." : "Press and hold the link above to copy it"); });
    });
    if (first) { var f = card.querySelector("button[data-act='signin'],button[data-act='copy'],button"); (f || card).focus(); }
  }

  /* ---------- boot ---------- */
  capture();
  window.NH_FP = { open: open, close: close, shareUrl: shareUrl, inApp: inApp, state: function () { return { st: st, user: user, eligible: eligible, phase: phase }; } };
  st = readCache();
  document.addEventListener("click", questionShare, true);
  function boot() {
    mount();
    carry();
    /* someone who is signed in on this browser: reconnect quietly so a code is minted */
    var hint = !!st;
    function go() { if (hint) watch(); }
    withSession(function (yes) { hint = hint || yes; setTimeout(go, 800); });
  }
  /* the check the subjects' sync.js use; the hub and the /study/ pages have not loaded it yet */
  function withSession(then) {
    function ask() { if (window.NHSync) window.NHSync.hasSession().then(then); else then(false); }
    if (window.NHSync) return ask();
    var s = document.createElement("script"); s.src = "/shared/sync-core.js";
    s.onload = ask; s.onerror = ask;
    document.head.appendChild(s);
  }
  var css = document.createElement("link"); css.rel = "stylesheet"; css.href = "/shared/founding-pass.css"; document.head.appendChild(css);
  if (document.body) boot(); else document.addEventListener("DOMContentLoaded", boot);
})();
