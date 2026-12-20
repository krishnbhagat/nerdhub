/* Optional cloud sync for the MLT End term page (ADR 0002). It shares the one document per student that the Quiz 2 page
 * uses, users/{uid}, and the only thing it ever changes inside it is
 *
 *     topics[<topic>].q["et:<bankId>"] = {tries, right, last, conf, when, concept, marks, resp}
 *
 * Everything else in the document is written back exactly as it was read: Quiz 2's pyq, mistakes, events, mocks, pins and
 * epoch are never touched, and the Quiz 2 browser store (mltq2.v1) is never read or written. Mistakes are not stored at
 * all: they are the entries whose last attempt was wrong (last: 0).
 *
 * Each sync is one transaction (read, merge, write), so it cannot bury something the Quiz 2 page saved in between.
 * For one question the record with more attempts wins; with the same number, the newer one. A reset on either page never
 * deletes End term answers here.
 *
 * Firebase loads only for a student who is signed in or signing in (../../shared/sync-core.js). The backend sits behind a
 * small adapter (init, onAuth, signIn, signOut, load, transact, report?) so tests can inject window.MLT_ET_SYNC_ADAPTER.
 *
 * Questions the student is asked here (sign in, sign out, what to do with progress that belongs to another account) are the
 * engine's own dialogs (NHEngine.ui.dialog), never window.confirm. Progress on this device is never erased unless the student
 * chose that and was offered a backup file first. While a student is signed in, window.NH_REPORT_SEND sends the Report form's
 * reports (the engine keeps them on the device otherwise). */
(function (root, factory) {
  "use strict";
  var api = factory();
  if (typeof module === "object" && module.exports) module.exports = api;
  else root.MLTEndtermSync = api;
}(typeof self !== "undefined" ? self : this, function () {
  "use strict";
  var PREFIX = "et:";
  var OWNER_KEY = "nerdhub:mlt:et-sync-uid";
  var LIMIT = 890000;   /* firestore.rules refuses a state of 900,000 characters or more */
  var STUDY = ["ans", "bkt", "tw", "shaky", "teach", "moves", "read", "flash", "steps", "pins"];

  var plain = function (x) { return !!x && typeof x === "object" && !Array.isArray(x); };
  var obj = function (x) { return plain(x) ? x : {}; };
  var num = function (x) { return typeof x === "number" && isFinite(x) ? x : 0; };
  var own = function (o, k) { return Object.prototype.hasOwnProperty.call(o, k); };

  /** the End term entries of a synced state: {uid: {topic, rec}}; if one uid sits under two topics, the better record counts */
  function readEntries(state) {
    var out = {}, topics = obj(obj(state).topics);
    Object.keys(topics).forEach(function (topic) {
      var q = obj(obj(topics[topic]).q);
      Object.keys(q).forEach(function (uid) {
        if (uid.indexOf(PREFIX) !== 0 || !plain(q[uid]) || !(num(q[uid].tries) >= 1)) return;
        if (!out[uid] || newer(q[uid], out[uid].rec)) out[uid] = { topic: topic, rec: q[uid] };
      });
    });
    return out;
  }
  /** is synced record a better than synced record b: more attempts, or the same number and later */
  function newer(a, b) { return num(a.tries) !== num(b.tries) ? num(a.tries) > num(b.tries) : num(a.when) > num(b.when); }

  /** a device answer (the engine store's ans[uid]) as the synced record; `before` is the synced record it replaces, if any */
  function toRemote(a, before) {
    var tries = Math.max(1, num(a.n)), prev = obj(before), gained = a.ok && tries > num(prev.tries) ? 1 : 0;
    var rec = Object.assign({}, prev, { tries: tries, right: Math.min(tries, num(prev.right) + gained), last: a.ok ? 1 : 0, conf: a.conf || "none", when: num(a.t) });
    if (a.concept) rec.concept = a.concept;
    if (num(a.marks)) rec.marks = a.marks;
    if (a.resp !== undefined && a.resp !== null && JSON.stringify(a.resp).length <= 60) rec.resp = a.resp; else delete rec.resp;
    return rec;
  }
  /** a synced record as a device answer */
  function fromRemote(topic, r) {
    var a = { n: num(r.tries), ok: r.last === 1, conf: r.conf || "none", t: num(r.when), exam: "et", topic: topic, concept: r.concept || null, pyq: true, kind: null, marks: num(r.marks) };
    if (r.resp !== undefined) a.resp = r.resp;
    return a;
  }
  /** the answers on this device that belong in the document */
  function deviceEntries(ans) {
    var out = {};
    Object.keys(obj(ans)).forEach(function (uid) {
      var a = ans[uid];
      if (uid.indexOf(PREFIX) === 0 && plain(a) && a.topic && !a.unscored && num(a.n) >= 1) out[uid] = a;
    });
    return out;
  }
  var isAhead = function (a, r) { return num(a.n) !== num(r.tries) ? num(a.n) > num(r.tries) : num(a.t) > num(r.when); };

  /**
   * Merge this device's answers with the synced state. Pure.
   * @param {object} state the parsed synced state (not changed)
   * @param {object} ans the engine store's answers on this device
   * @returns {{state: object, changed: boolean, pull: Object<string, object>}} state: what to save; changed: whether it
   *   differs from the input; pull: answers this device does not have yet, or has an older copy of
   */
  function merge(state, ans) {
    var remote = readEntries(state), mine = deviceEntries(ans), next = JSON.parse(JSON.stringify(obj(state))), changed = false, pull = {};
    Object.keys(mine).forEach(function (uid) {
      var a = mine[uid], there = remote[uid];
      if (there && !isAhead(a, there.rec)) return;
      var topic = there ? there.topic : a.topic;
      if (!plain(next.topics)) next.topics = {};
      if (!plain(next.topics[topic])) next.topics[topic] = {};
      if (!plain(next.topics[topic].q)) next.topics[topic].q = {};
      next.topics[topic].q[uid] = toRemote(a, there && there.rec);
      changed = true;
    });
    Object.keys(remote).forEach(function (uid) {
      var a = mine[uid], there = remote[uid];
      if (!a || (num(there.rec.tries) !== num(a.n) ? num(there.rec.tries) > num(a.n) : num(there.rec.when) > num(a.t))) pull[uid] = fromRemote(there.topic, there.rec);
    });
    return { state: next, changed: changed, pull: pull };
  }

  /* ---------- the page ---------- */
  /* a report and this account's daily counter in one transaction (firestore.rules, report_limits): at most 20 a day */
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
  function firebaseAdapter(cfg) {
    var base = "https://www.gstatic.com/firebasejs/10.14.1/", au, auth, fs, db;
    return {
      init: function () {
        return Promise.all([import(base + "firebase-app.js"), import(base + "firebase-auth.js"), import(base + "firebase-firestore.js")]).then(function (m) {
          var app = m[0].initializeApp({ apiKey: cfg.apiKey, authDomain: cfg.authDomain, projectId: cfg.projectId, appId: cfg.appId });
          au = m[1]; fs = m[2]; auth = au.getAuth(app); db = fs.getFirestore(app);
        });
      },
      onAuth: function (cb) { au.onAuthStateChanged(auth, function (u) { cb(u ? { uid: u.uid, email: u.email || "", verified: !!u.emailVerified } : null); }); },
      /* select_account: Google would otherwise sign in the account it already knows, with no way to pick another */
      signIn: function () { var p = new au.GoogleAuthProvider(); p.setCustomParameters({ prompt: "select_account" }); return au.signInWithPopup(auth, p); },
      signOut: function () { return au.signOut(auth); },
      load: function (uid) { return fs.getDoc(fs.doc(db, "users", uid)).then(function (s) { return s.exists() ? s.data() : null; }); },
      report: function (r) {
        var u = auth.currentUser;
        if (!u) return Promise.reject(new Error("signed out"));
        var body = Object.assign({}, r); delete body.id;
        return countedReport(fs, db, u.uid, fs.doc(db, "reports", r.id), body);
      },
      /* fn(document or null) returns the document to save, or null to save nothing. It may be run more than once. */
      transact: function (uid, fn) {
        var ref = fs.doc(db, "users", uid);
        return fs.runTransaction(db, function (tx) { return tx.get(ref).then(function (s) { var next = fn(s.exists() ? s.data() : null); if (next) tx.set(ref, next); }); });
      }
    };
  }

  function start(app, win) {
    var cfg = win.MLTQ_FIREBASE || {}, N = win.NHSync, injected = win.MLT_ET_SYNC_ADAPTER;
    if ((!cfg.enabled && !injected) || !N) return null;
    var adapter = injected || firebaseAdapter(cfg), store = app.store;
    var user = null, loading = null, ready = false, authKnown = null, known = false, connecting = false;
    var syncing = false, lastOk = 0, lastTry = 0, problem = "", version = 0, applying = false, linked = false;

    var change = function () { app.accountChanged(); };
    var esc = function (t) { return String(t == null ? "" : t).replace(/[&<>"']/g, function (c) { return { "&": "&amp;", "<": "&lt;", ">": "&gt;", '"': "&quot;", "'": "&#39;" }[c]; }); };
    /* the engine's dialog (focus trap, Escape, the page behind it inert); its file is fetched if no page has needed it yet */
    var ask = function (o) { return app.files(["_ui"]).then(function () { return win.NHEngine.ui.dialog(app, o); }); };
    /* Google refuses sign-in inside the in-app browsers of Telegram, Instagram and the like (403 disallowed_useragent). The check is the
     * Founding Pass one (shared/founding-pass.js, window.NH_FP.inApp), so there is one list of such browsers to keep up to date. */
    var inApp = function () { try { return !!(win.NH_FP && win.NH_FP.inApp && win.NH_FP.inApp()); } catch { return false; } };
    var OPEN_ELSEWHERE = "Open this page in Chrome or Safari to sign in. If you are inside Telegram, Instagram or another app, use its menu to open the page in your browser.";
    var storage = function () { try { return win.localStorage; } catch { return null; } };
    var domainOk = function (email) { var d = cfg.allowedDomains; return !d || !d.length || d.some(function (x) { return email.toLowerCase().endsWith("@" + x.toLowerCase()); }); };

    /* one transaction: read the document, merge this device's answers in, write only if that changed it */
    function exchange() {
      if (!user) return Promise.resolve();
      var uid = user.uid, email = user.email, ans = JSON.parse(JSON.stringify(store.get().ans)), at = version, pull = {};
      syncing = true; lastTry = Date.now(); change();
      return adapter.transact(uid, function (doc) {
        var state = doc ? JSON.parse(doc.state) : {};   /* a copy that cannot be read throws here, so it is never overwritten */
        var m = merge(state, ans);
        pull = m.pull;
        if (!m.changed) return null;
        var body = JSON.stringify(m.state);
        if (body.length > LIMIT) throw new Error("full");
        return { state: body, updatedAt: Date.now(), epoch: (doc && doc.epoch) || num(state.epoch), email: email };
      }).then(function () {
        syncing = false;
        if (!user || user.uid !== uid) return;
        take(pull);
        lastOk = Date.now(); problem = ""; change();
        return at === version;
      }, function (e) {
        syncing = false;
        problem = e && e.message === "full" ? "Your synced copy is full, so End term answers are staying on this device only." : "Sync did not work just now. Your progress is safe on this device and will be sent later.";
        change();
        throw e;
      });
    }
    /* put answers from other devices into this one, and let the adaptive practice learn from them */
    function take(pull) {
      var uids = Object.keys(pull);
      if (!uids.length) return;
      applying = true;
      try {
        store.update(function (s) {
          uids.sort(function (a, b) { return pull[a].t - pull[b].t; }).forEach(function (uid) {
            var a = pull[uid], mine = s.ans[uid];
            if (mine && !(a.n !== mine.n ? a.n > mine.n : a.t > num(mine.t))) return;   /* answered here while the sync ran */
            s.ans[uid] = a;
            if (a.concept && win.NHEngine.adapt) { var k = a.topic + ":" + a.concept; s.bkt[k] = win.NHEngine.adapt.update(s.bkt[k], a.ok, a.conf, a.t); }
          });
        });
      } finally { applying = false; }
      /* redraw only pages where nothing is half-done */
      var r = app.route();
      if (r && ["home", "exam", "mistakes", "today", "panic", "sheet"].indexOf(r.name) >= 0) app.refresh();
    }
    var out = N.writer({
      read: function () { return { ans: deviceEntries(store.get().ans) }; },
      write: function () { return exchange(); },
      resync: function () { if (linked) pull(); },
      fail: function () { change(); },
      online: function () { return win.navigator.onLine !== false; }
    });
    function pull() {
      if (!user || syncing) return Promise.resolve();
      var at = version;
      return out.now().then(function () { if (at === version) out.synced(); }, function () { /* shown by exchange() */ });
    }

    /* The progress on this device belongs to the account that last synced it. Another account gets it only if the student
     * says so: a shared computer must not hand one student's answers to the next. */
    var wipe = function () { applying = true; try { store.update(function (s) { STUDY.forEach(function (k) { s[k] = {}; }); }); } finally { applying = false; } app.refresh(); };
    /* what erasing takes with it, in words: only the answers ever reach the cloud copy, the rest lives on this device alone */
    function lossText() {
      var s = store.get(), n = function (k) { return Object.keys(obj(s[k])).length; };
      var parts = [n("ans") + " answered question" + (n("ans") === 1 ? "" : "s")];
      if (n("read")) parts.push(n("read") + " lesson" + (n("read") === 1 ? "" : "s") + " marked read");
      if (n("flash")) parts.push(n("flash") + " flashcard" + (n("flash") === 1 ? "" : "s"));
      if (n("pins")) parts.push(n("pins") + " pin" + (n("pins") === 1 ? "" : "s"));
      return parts.join(", ");
    }
    /* Erasing is asked about twice, and the second question offers the backup file: lessons read, flashcard boxes and pins never sync,
     * so for them the file is the only copy. Resolves "erase" or "back". */
    function confirmErase(saved, note) {
      return ask({
        title: "Erase this device\u2019s progress?",
        body: "<p>This removes <b>" + esc(lossText()) + "</b> from this device. Only the answers can be re-synced; everything else comes back only from a backup file.</p>" + (note ? "<p role=\"status\"><b>" + esc(note) + "</b></p>" : ""),
        actions: saved ? [{ value: "erase", label: "Erase it now", primary: true }, { value: "backup", label: "Save the backup again" }, { value: "back", label: "Go back" }]
          : [{ value: "backup", label: "Save a backup file first", primary: true }, { value: "erase", label: "Erase without a backup" }, { value: "back", label: "Go back" }],
        cancel: "back"
      }).then(function (v) {
        if (v === "backup") {
          var ok = true;
          try { app.downloadExport(); } catch { ok = false; }
          return confirmErase(ok, ok ? "The backup file was saved. Check that it is in your downloads, then erase." : "The backup could not be saved here, so nothing was erased.");
        }
        return v;
      });
    }
    /* which of this device's progress goes to this account: "add", "erase" or "wait" (decide later; nothing changes) */
    function chooseProgress(fromOther, email) {
      var who = "<b class=\"ph-no-capture\">" + esc(email) + "</b>";
      return ask({
        title: fromOther ? "This device holds another account\u2019s progress" : "Add this device\u2019s progress to your account?",
        body: fromOther
          ? "<p>The End term progress on this device was saved by a different Google account. You have just signed in as " + who + ".</p><p><b>Own device:</b> add it to " + who + ".<br><b>Shared computer:</b> erase it here, so the next account does not get it.</p>"
          : "<p>This device has End term progress that is not linked to any account yet. You have just signed in as " + who + ".</p><p><b>Add it</b> to keep it with your account, or <b>erase it here</b> to start from the account\u2019s own progress.</p>",
        actions: [{ value: "add", label: "Add it to my account", primary: true }, { value: "erase", label: "Erase it here" }, { value: "wait", label: "Decide later" }],
        cancel: "wait"
      }).then(function (v) {
        if (v !== "erase") return v;
        return confirmErase(false).then(function (c) { return c === "erase" ? "erase" : chooseProgress(fromOther, email); });
      });
    }
    function link() {
      var ls = storage(), prev = null, uid = user.uid, email = user.email;
      try { prev = ls && ls.getItem(OWNER_KEY); } catch { /* blocked */ }
      var has = Object.keys(deviceEntries(store.get().ans)).length > 0;
      return (has && prev !== uid ? adapter.load(uid) : Promise.resolve(null)).then(function (doc) {
        if (!user || user.uid !== uid) return;
        var adds = has && prev !== uid && merge(doc ? JSON.parse(doc.state) : {}, store.get().ans).changed;
        var fromOther = !!prev && prev !== uid && has;
        return (fromOther || (!prev && adds) ? chooseProgress(fromOther, email) : Promise.resolve("add")).then(function (choice) {
          if (!user || user.uid !== uid) return;   /* signed out while the question was open */
          if (choice === "wait") { problem = "Sync is waiting: choose what to do with this device\u2019s progress. Sign out and sign in again to be asked."; change(); return; }
          if (choice === "erase") wipe();
          try { if (ls) ls.setItem(OWNER_KEY, uid); } catch { /* blocked */ }
          linked = true;
          if (app.report && app.report.flush) app.report.flush().catch(function () { /* stays kept on this device */ });   /* reports written while signed out */
          return pull();
        });
      }).catch(function () { problem = "Sync did not work just now. Your progress is safe on this device."; change(); });
    }

    function listen() {
      ready = true;
      authKnown = new Promise(function (resolve) {
        adapter.onAuth(function (u) {
          known = true; connecting = false; resolve();
          if (u && !(u.verified && domainOk(u.email))) { problem = "That account cannot sync. Use a verified Google account."; delete win.NH_REPORT_SEND; adapter.signOut(); change(); return; }
          /* reports go to the database while someone is signed in; with no sender the engine keeps them on this device */
          if (u && adapter.report) win.NH_REPORT_SEND = function (r) { return adapter.report(r); }; else delete win.NH_REPORT_SEND;
          if (u && user && u.uid === user.uid) return;
          out.reset(); linked = false; lastOk = 0;
          user = u; change();
          if (u) { problem = ""; link(); }
        });
      });
    }
    function load() {
      if (!loading) loading = Promise.resolve(adapter.init()).then(listen).catch(function (e) { loading = null; throw e; });
      return loading;
    }
    /* what a failed sign-in popup means, said so a student can act on it */
    function popupProblem(e) {
      var c = e && e.code;
      if (c === "auth/popup-blocked") return "Your browser blocked the Google window. Allow pop-ups for this site, then press Sign in again.";
      if (c === "auth/network-request-failed" || (!c && win.navigator.onLine === false)) return "You look to be offline. Sign in when you are connected.";
      if (c === "auth/popup-closed-by-user" || c === "auth/cancelled-popup-request" || c === "auth/user-cancelled") return "The Google window closed before sign-in finished. If you did not close it yourself, you may be inside another app\u2019s browser (Telegram, Instagram). " + OPEN_ELSEWHERE;
      if (c === "auth/web-storage-unsupported" || c === "auth/operation-not-supported-in-this-environment" || c === "auth/internal-error") return "This browser cannot sign in here. " + OPEN_ELSEWHERE;
      return "Sign-in did not work. Try again, or " + OPEN_ELSEWHERE.charAt(0).toLowerCase() + OPEN_ELSEWHERE.slice(1);
    }
    function popup() {
      adapter.signIn().catch(function (e) { problem = popupProblem(e); change(); app.go(app.href("settings")); });
    }
    /* sign-in cannot work in these browsers, so say so first, and hand over a link to open elsewhere */
    function openElsewhere() {
      return ask({
        title: "Open this page in Chrome or Safari",
        body: "<p>Google does not allow sign-in inside the built-in browser of apps like Telegram and Instagram.</p><p>Open this page in Chrome or Safari and sign in there. Progress you make in this app\u2019s browser stays in this app: save a backup file from Settings to carry it across.</p>",
        actions: [{ value: "copy", label: "Copy the page link", primary: true }, { value: "close", label: "Close" }],
        cancel: "close"
      }).then(function (v) { if (v === "copy") return app.copy(win.location.href.split("#")[0]); });
    }

    var account = {
      signedIn: function () { return !!user; },
      label: function () { return user ? (problem ? "Sync problem" : syncing ? "Syncing…" : "Synced") : connecting ? "Connecting…" : "Sign in to sync"; },
      short: function () { return user ? (problem ? "Not synced" : "Synced") : "Sign in"; },
      detail: function () {
        if (!user) return "Sign in with Google to keep your End term answers on every device. Your study progress is stored in a database run by the site owner (Krishn Bhagat) and is visible to him.";
        return "Signed in as " + user.email + "." + (lastOk ? " Last synced at " + new Date(lastOk).toLocaleTimeString([], { hour: "2-digit", minute: "2-digit" }) + "." : "");
      },
      problem: function () { return problem; },
      signIn: function () {
        if (user || (loading && !known)) return;
        if (inApp()) { openElsewhere(); return; }
        ask({
          title: "Sign in with Google",
          body: "<p>Your study progress and quiz answers are stored in a database run by the site owner (Krishn Bhagat) and are visible to him. Usage analytics are described on the <a href=\"/privacy.html\" target=\"_blank\" rel=\"noopener\">Privacy page</a>.</p>",
          actions: [{ value: "go", label: "Continue to Google", primary: true }, { value: "no", label: "Not now" }],
          cancel: "no"
        }).then(function (v) {
          if (v !== "go" || user || (loading && !known)) return;
          problem = "";
          if (ready) return popup();
          connecting = true; change();
          load().then(function () { return authKnown; }).then(function () { if (!user) popup(); }, function () { connecting = false; problem = "Sign-in could not load. Check your connection and reload the page."; change(); app.go(app.href("settings")); });
        });
      },
      signOut: function () {
        if (!user) return;
        ask({ title: "Sign out?", body: "<p>Your progress stays on this device and in your synced copy.</p>", actions: [{ value: "out", label: "Sign out", primary: true }, { value: "stay", label: "Stay signed in" }], cancel: "stay" }).then(function (v) {
          if (v === "out" && user) N.within(5000, out.flush()).then(function () { return adapter.signOut(); });
        });
      }
    };
    app.setAccount(account);

    store.onChange(function () { if (applying) return; version++; if (user && linked) out.changed(); });
    win.document.addEventListener("visibilitychange", function () {
      if (!user || !linked) return;
      if (win.document.hidden) out.flush(); else if (Date.now() - lastTry > N.TIMING.gap) pull();
    });
    win.addEventListener("pagehide", function () { if (user && linked) out.flush(); });
    win.addEventListener("online", function () { if (user && linked) out.flush(); });

    Promise.resolve(injected ? true : N.hasSession()).then(function (yes) {
      if (!yes) return;
      connecting = true; change();
      load().catch(function () { connecting = false; change(); });
    });
    return account;
  }

  return { merge: merge, readEntries: readEntries, toRemote: toRemote, fromRemote: fromRemote, start: start, OWNER_KEY: OWNER_KEY, LIMIT: LIMIT };
}));
