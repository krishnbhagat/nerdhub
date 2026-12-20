/* Optional cloud sync for the PDSA site: Google sign-in (any verified Google account) and one Firestore
 * document per student at pdsa/{uid}. Does nothing unless js/firebase-config.js has enabled: true,
 * and loads Firebase only for a student who is signed in or signing in (../shared/sync-core.js).
 * Access control lives in firestore.rules; the client checks below are only for a friendly message.
 */
(function () {
  "use strict";
  var cfg = window.PDSA_FIREBASE || {}, N = window.NHSync;
  if (!cfg.enabled || !N) return;
  var COLL = "pdsa";
  var wallMsg = null, fb = {}, user = null, busy = false, applying = false, lastOk = null, chip = null;
  var loading = null, authKnown = null, known = false, session = false, blocked = false, wiped = false, lastPull = 0;

  function domainOk(email) {
    var d = cfg.allowedDomains;
    email = (email || "").toLowerCase();
    return !d || !d.length || d.some(function (x) { return email.slice(-(x.length + 1)) === "@" + x.toLowerCase(); });
  }
  function wallShow() { if (window.NH_WALL) NH_WALL.show(wallMsg || "Sign in with your Google account to use this site.", "Sign in with Google", signIn); }
  function toast(m) { if (window.PDSA && PDSA.toast) PDSA.toast(m); }

  function pick(a, b) { // a = local record, b = remote record: keep the one with more attempts, then the newer
    if (!a) return b; if (!b) return a;
    var an = a.n || 0, bn = b.n || 0;
    if (an !== bn) return an > bn ? a : b;
    return (b.t || 0) > (a.t || 0) ? b : a;
  }
  function merge(a, b) { // never loses progress from either side
    var o = {}, k;
    for (k in b) o[k] = b[k];
    for (k in a) o[k] = a[k];
    o.prefs = Object.assign({}, b.prefs || {}, a.prefs || {});
    ["read", "solved"].forEach(function (f) { o[f] = Object.assign({}, b[f] || {}, a[f] || {}); });
    o.ans = {}; var A = a.ans || {}, B = b.ans || {};
    Object.keys(A).concat(Object.keys(B)).forEach(function (id) { o.ans[id] = pick(A[id], B[id]); });
    o.flash = {}; var FA = a.flash || {}, FB = b.flash || {};
    Object.keys(FA).concat(Object.keys(FB)).forEach(function (id) {
      var x = FA[id], y = FB[id]; o.flash[id] = !x ? y : !y ? x : ((y.box || 0) > (x.box || 0) ? y : x);
    });
    o.steps = {}; var SA = a.steps || {}, SB = b.steps || {};
    Object.keys(SA).concat(Object.keys(SB)).forEach(function (id) { o.steps[id] = Object.assign({}, SB[id] || {}, SA[id] || {}); });
    o.pins = PDSA.marks.merge(a.pins, b.pins); // newest change wins, so an unpin is not undone
    return o;
  }

  function paint(msg) {
    if (!chip) return;
    if (!user) { chip.textContent = "☁ " + (msg || "Sign in to sync"); chip.title = "Sign in with your Google account to sync progress across devices"; return; }
    var t = lastOk ? new Date(lastOk).toLocaleTimeString([], { hour: "2-digit", minute: "2-digit" }) : "";
    chip.textContent = "☁ " + user.email.split("@")[0] + (msg ? " · " + msg : t ? " · synced " + t : "");
    chip.title = "Signed in as " + user.email + ". Click to sign out.";
  }

  /* Takes new progress into the object already in use, level by level: an open page may hold any part of it (a test's
   * steps, a checklist, an answer record), and what it writes there afterwards has to be saved. */
  function plain(x) { return !!x && typeof x === "object" && !Array.isArray(x); }
  function adopt(into, from) {
    if (into === from) return;
    Object.keys(into).forEach(function (k) { if (!Object.prototype.hasOwnProperty.call(from, k)) delete into[k]; });
    Object.keys(from).forEach(function (k) { if (plain(into[k]) && plain(from[k])) adopt(into[k], from[k]); else into[k] = from[k]; });
  }
  function replaceLocal(state) {
    applying = true;
    try {
      var S = PDSA.load(); adopt(S, state);
      ["ans", "read", "flash", "steps", "solved", "prefs", "pins"].forEach(function (k) { S[k] = S[k] || {}; });
      PDSA.save();
    } finally { applying = false; }
  }
  async function push() {
    if (!user) return;
    await setDoc(user.uid, { state: JSON.stringify(PDSA.load()), updatedAt: Date.now(), email: user.email });
    lastOk = Date.now(); paint();
  }
  /* The progress on this device belongs to the account that last synced it. When a different account signs in, that
   * progress is merged in only if the student says so: a shared computer must not hand one student's answers to the next. */
  var OWNER_KEY = "nerdhub:" + COLL + ":sync-uid", WIPE_KEY = "nerdhub:" + COLL + ":sync-wipe", tabUid = null;
  function stored(k) { try { return localStorage.getItem(k); } catch (e) { return null; } }
  function keep(k, v) { try { if (v === null) localStorage.removeItem(k); else localStorage.setItem(k, v); } catch (e) {} }
  /* would merging this device's progress into the account's copy add anything (answers, reading, cards, pins; not settings)? */
  function adds(remoteState) {
    function canon(x) { return JSON.stringify(x, function (k, v) { return v && typeof v === "object" && !Array.isArray(v) ? Object.keys(v).sort().reduce(function (o, key) { o[key] = v[key]; return o; }, {}) : v; }); }
    function study(s) { var o = {}; Object.keys(s).forEach(function (k) { var x = s[k]; if (!/^(prefs|savedAt|v|theme|large)$/.test(k) && x && !(typeof x === "object" && !Object.keys(x).length)) o[k] = x; }); return canon(o); }
    return study(merge(PDSA.load(), remoteState)) !== study(merge({}, remoteState));
  }
  function switched(remoteState) {
    var prev = null; try { prev = localStorage.getItem(OWNER_KEY); } catch (e) {}
    var other = (prev && prev !== user.uid) || (tabUid && tabUid !== user.uid), unlinked = !prev && !tabUid;
    tabUid = user.uid;
    try { localStorage.setItem(OWNER_KEY, user.uid); } catch (e) {}
    if (unlinked) {   /* progress from before this device remembered an account, or from studying signed out */
      if (!adds(remoteState) || window.confirm("This device has study progress that is not linked to any account yet (for example from studying before you signed in).\n\nOK: add it to " + user.email + "'s progress.\nCancel: leave it out; this device switches to " + user.email + "'s own progress.")) return false;
    } else if (!other || !window.confirm("This device has study progress from a different Google account.\n\nOK: use only " + user.email + "'s own progress here (best on a shared computer).\nCancel: add this device's progress to " + user.email + ".")) return false;
    applying = true; try { replaceLocal(remoteState); } finally { applying = false; }
    lastOk = Date.now(); paint(); if (window.PDSA && PDSA.route) PDSA.route();
    return true;
  }
  /* the same progress on both sides, whatever the key order, empty maps or save time */
  function canon(x) {
    return JSON.stringify(x, function (k, v) {
      if (!v || typeof v !== "object" || Array.isArray(v)) return v;
      return Object.keys(v).sort().reduce(function (o, key) { var y = v[key]; if (key !== "savedAt" && !(y && typeof y === "object" && !Array.isArray(y) && !Object.keys(y).length)) o[key] = y; return o; }, {});
    });
  }
  /* pull() runs on every return to the tab. Only home is redrawn: anywhere else a redraw would throw away what the reader
   * has open (filters, a clip, typed answers, a running mock), so there only the counts and stars are repainted. */
  function take(merged) {
    if (canon(merged) === canon(PDSA.load())) return;
    replaceLocal(merged);
    if (/^(#home|)$/.test(location.hash)) PDSA.route(); else PDSA.badge();
  }
  async function pull(retry) {   /* a retry behind the reader's back does not repeat the warning */
    if (!user || busy || !navigator.onLine) return; busy = true; paint("syncing");
    try {
      if (stored(WIPE_KEY) === user.uid) { await fb.fs.deleteDoc(fb.fs.doc(fb.db, COLL, user.uid)); keep(WIPE_KEY, null); }
      var doc = await getDoc(user.uid), remote = doc ? JSON.parse(doc.state) : null;
      if (wiped) return;
      if (switched(remote || {})) out.synced();
      else if (!remote) await out.now();
      else {
        var merged = merge(PDSA.load(), remote), added = N.study(merged) !== N.study(remote);
        take(merged);
        if (added) await out.now(); else { out.synced(); lastOk = Date.now(); }
      }
      lastPull = Date.now(); paint();
    } catch (e) { paint("sync failed"); if (!retry) toast("Sync failed. Your progress is safe on this device."); }
    finally { busy = false; }
  }
  /* saves are collected into few writes, and none is sent unless study data changed (shared/sync-core.js) */
  var out = N.writer({
    read: function () { return PDSA.load(); }, write: push, online: function () { return navigator.onLine; },
    resync: function () { if (user) pull(true); }, fail: function () { paint("sync failed"); }
  });

  async function getDoc(uid) { var s = await fb.fs.getDoc(fb.fs.doc(fb.db, COLL, uid)); return s.exists() ? s.data() : null; }
  async function setDoc(uid, data) { await fb.fs.setDoc(fb.fs.doc(fb.db, COLL, uid), data); }
  /* "Reset all progress": drop what is waiting to be written and delete the cloud copy. A delete that cannot happen now
   * (offline, or sign-in still loading) is remembered and done before this account's copy is next read. */
  function wipe() {
    out.stop(); wiped = true;
    var uid = user ? user.uid : session ? stored(OWNER_KEY) : null;
    if (!uid) return Promise.resolve();
    keep(WIPE_KEY, uid);
    if (!user) return Promise.resolve();
    return N.within(8000, fb.fs.deleteDoc(fb.fs.doc(fb.db, COLL, uid)).then(function () { keep(WIPE_KEY, null); }));
  }
  /* a report and this account's daily counter in one transaction (firestore.rules, report_limits): at most 20 a day;
   * a report over the limit (or any failure) stays queued on this device and is sent later */
  function countedReport(fs, db, uid, ref, body) {
    var lim = fs.doc(db, "report_limits", uid), day = new Date().toISOString().slice(0, 10);
    return fs.runTransaction(db, function (tx) {
      return tx.get(lim).then(function (s) {
        var b = s.exists() ? s.data() : null, n = b && b.day === day ? b.n + 1 : 1;
        if (n > 20) throw new Error("daily report limit");
        tx.set(ref, body); tx.set(lim, { day: day, n: n, last: ref.id });
      });
    });
  }
  /* a bug report (js/marks.js). null means it cannot be sent now, so it waits on this device */
  function report(data) { return user && fb.fs && navigator.onLine ? countedReport(fb.fs, fb.db, user.uid, fb.fs.doc(fb.fs.collection(fb.db, "reports")), data) : null; }
  window.PDSA_SYNC = { wipe: wipe, report: report };

  async function init() {
    var base = "https://www.gstatic.com/firebasejs/10.14.1/";
    var mods = await Promise.all([import(base + "firebase-app.js"), import(base + "firebase-auth.js"), import(base + "firebase-firestore.js")]);
    var app = mods[0].initializeApp({ apiKey: cfg.apiKey, authDomain: cfg.authDomain, projectId: cfg.projectId, appId: cfg.appId });
    fb.au = mods[1]; fb.fs = mods[2]; fb.auth = fb.au.getAuth(app); fb.db = fb.fs.getFirestore(app);
  }
  function popup() {
    var p = new fb.au.GoogleAuthProvider();
    if (cfg.allowedDomains && cfg.allowedDomains.length === 1) p.setCustomParameters({ hd: cfg.allowedDomains[0] }); // hint only; rules enforce it
    fb.au.signInWithPopup(fb.auth, p).catch(function (e) {
      blocked = !!e && e.code === "auth/popup-blocked";
      toast(blocked ? "Your browser blocked the Google window. Tap Sign in to sync again." : "Sign-in was cancelled or failed.");
    });
  }
  function signIn() {
    if (!blocked && !window.confirm("Sign in with your Google account to sync your progress.\n\nYour study progress and quiz answers are stored in a database run by the site owner (Krishn Bhagat) and are visible to him. Reports you send with a Report button are stored there too. Usage analytics are described on the Privacy page. Continue?")) return;
    blocked = false;
    if (fb.auth) return popup();   /* straight from the tap, so the browser allows the window */
    paint("Loading sign-in…");
    load().then(function () { return authKnown; }).then(function () { paint(); if (!user) popup(); }, function () { paint(); toast("Sign-in could not load. Check your connection and reload the page."); });
  }
  /* the SDK and the sign-in listener: only for a stored sign-in, or a student who is signing in */
  function load() {
    if (!loading) loading = init().then(listen).catch(function (e) { loading = null; throw e; });
    return loading;
  }
  function whenOnline(fn) { if (navigator.onLine || cfg.required) fn(); else window.addEventListener("online", fn, { once: true }); }

  function mount() {
    chip = document.createElement("button");
    chip.type = "button"; chip.id = "sync-chip"; chip.className = "sync-chip ph-no-capture";
    chip.onclick = function () {
      if (!user) { if (loading && !known) return; return signIn(); }
      if (window.confirm("Sign out? Your progress stays on this device and in your cloud copy.")) N.within(5000, out.flush()).then(function () { fb.au.signOut(fb.auth); });
    };
    var rail = document.querySelector("#app-top .rail-in");
    if (rail) rail.insertBefore(chip, rail.querySelector(".setwrap")); else document.body.appendChild(chip);
    paint();
  }

  function listen() {
    authKnown = new Promise(function (resolve) {
      fb.au.onAuthStateChanged(fb.auth, function (u) {
        known = true; resolve();
        if (u && !(u.emailVerified && domainOk(u.email))) { wallMsg = "That account isn't allowed. Use your " + (cfg.allowedDomains || []).join(", ") + " Google account."; toast("Only " + (cfg.allowedDomains || []).join(", ") + " accounts can sync."); fb.au.signOut(fb.auth); return; }
        if (!u || !user || u.uid !== user.uid) { out.reset(); lastPull = 0; }
        user = u ? { uid: u.uid, email: u.email } : null; paint();
        if (window.nhIdentify) nhIdentify(u ? u.uid : null, u && { email: u.email });
        if (user) { wallMsg = null; if (window.NH_WALL) NH_WALL.hide(); pull(); PDSA.marks.flush(); } else wallShow();
      });
    });
  }
  window.addEventListener("load", function () {
    setTimeout(function () {
      mount();
      var origSave = PDSA.save;
      PDSA.save = function () { origSave.apply(this, arguments); if (user && !applying) out.changed(); };
      document.addEventListener("visibilitychange", function () {
        if (!user) return;
        if (document.hidden) out.flush(); else if (Date.now() - lastPull > N.TIMING.gap) pull();
      });
      window.addEventListener("pagehide", function () { if (user) out.flush(); });
      window.addEventListener("online", function () { if (user) out.flush(); });
      /* offline at load: nothing is requested; sync starts when the connection returns (a required sign-in wall still reports it) */
      N.hasSession().then(function (yes) {
        session = yes;
        if (!yes && !cfg.required) return;
        paint("Connecting…");
        whenOnline(function () { load().catch(function () { paint(); if (window.NH_WALL) NH_WALL.show("Couldn't load sign-in. Check your connection and try again.", "Reload", function () { location.reload(); }); }); });
      });
    }, 0);
  });
})();
