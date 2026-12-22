/* Optional cloud sync for the pages that run on the engine. An exam page (exam-start.js) syncs its whole progress to a document of its
 * own, progress/{uid}/exams/{subject-exam}, whatever the subject: a new exam in catalog.json needs nothing here or in firestore.rules.
 * The MLT End term page keeps its answers inside the older Quiz 2 document (mlt/endterm/js/sync.js) and hands its own merge to start().
 *
 * Each sync is one transaction (read, merge, write), so it cannot bury something another device saved in between. Saves are collected into
 * about one write in five minutes, and the rest goes when the tab is hidden or closed (sync-core.js).
 *
 * Firebase loads only for a student who is signed in or signing in. The backend sits behind a small adapter (init, onAuth, signIn, signOut,
 * load, transact, report?) so tests can stand in for it.
 *
 * Questions the student is asked here (sign in, sign out, what to do with progress that belongs to another account) are the engine's own
 * dialogs (NHEngine.ui.dialog), never window.confirm. Progress on this device is never erased unless the student chose that and was offered
 * a backup file first. While a student is signed in, window.NH_REPORT_SEND sends the Report form's reports (the engine keeps them on the
 * device otherwise). */
(function (root) {
  "use strict";
  var LIMIT = 890000;   /* firestore.rules refuses a state of 900,000 characters or more */
  var STUDY = ["ans", "bkt", "tw", "shaky", "teach", "moves", "read", "flash", "steps", "pins"];
  var obj = function (x) { return !!x && typeof x === "object" && !Array.isArray(x) ? x : {}; };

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
  /** @param {object} cfg the Firebase web config @param {function(string): string[]} path where one account's document is */
  function firebaseAdapter(cfg, path) {
    var base = "https://www.gstatic.com/firebasejs/10.14.1/", au, auth, fs, db;
    var at = function (uid) { return fs.doc.apply(null, [db].concat(path(uid))); };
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
      load: function (uid) { return fs.getDoc(at(uid)).then(function (s) { return s.exists() ? s.data() : null; }); },
      report: function (r) {
        var u = auth.currentUser;
        if (!u) return Promise.reject(new Error("signed out"));
        var body = Object.assign({}, r); delete body.id;
        return countedReport(fs, db, u.uid, fs.doc(db, "reports", r.id), body);
      },
      /* fn(document or null) returns the document to save, or null to save nothing. It may be run more than once. */
      transact: function (uid, fn) {
        var ref = at(uid);
        return fs.runTransaction(db, function (tx) { return tx.get(ref).then(function (s) { var next = fn(s.exists() ? s.data() : null); if (next) tx.set(ref, next); }); });
      }
    };
  }

  /**
   * @param {object} app the started engine
   * @param {Window} win
   * @param {object} kind what is synced and where
   * @param {string} kind.what the exam's name in a sentence ("End term")
   * @param {string} kind.owner the localStorage key that says which account this device's progress belongs to
   * @param {function(string): string[]} kind.path the account's document
   * @param {function(object): object} kind.mine the part of this device's state that is synced; a change to it is worth a write
   * @param {function(object, object): {state: object, changed: boolean, pull: *}} kind.merge (synced state, device state): what to save,
   *   whether that differs from what is there, and what this device is missing
   * @param {function(object, *, Window): boolean} kind.take puts pull into the store; true when it changed anything
   * @param {function(object, object): object} [kind.extra] (document, its state): more fields to save with it
   * @param {string} kind.left what an erased device does not get back
   * @param {object} [kind.adapter] stands in for Firebase in tests
   */
  function start(app, win, kind) {
    var cfg = win.MLTQ_FIREBASE || {}, N = win.NHSync, injected = kind.adapter, OWNER_KEY = kind.owner;
    if ((!cfg.enabled && !injected) || !N) return null;
    var adapter = injected || firebaseAdapter(cfg, kind.path), store = app.store;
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

    /* one transaction: read the document, merge this device's progress in, write only if that changed it */
    function exchange() {
      if (!user) return Promise.resolve();
      var uid = user.uid, email = user.email, mine = JSON.parse(JSON.stringify(store.get())), at = version, pull = null;
      syncing = true; lastTry = Date.now(); change();
      return adapter.transact(uid, function (doc) {
        var state = doc ? JSON.parse(doc.state) : {};   /* a copy that cannot be read throws here, so it is never overwritten */
        var m = kind.merge(state, mine);
        pull = m.pull;
        if (!m.changed) return null;
        var body = JSON.stringify(m.state);
        if (body.length > LIMIT) throw new Error("full");
        return Object.assign({ state: body, updatedAt: Date.now(), email: email }, kind.extra && kind.extra(doc, state));
      }).then(function () {
        syncing = false;
        if (!user || user.uid !== uid) return;
        take(pull);
        lastOk = Date.now(); problem = ""; change();
        return at === version;
      }, function (e) {
        syncing = false;
        problem = e && e.message === "full" ? "Your synced copy is full, so " + kind.what + " progress is staying on this device only." : "Sync did not work just now. Your progress is safe on this device and will be sent later.";
        change();
        throw e;
      });
    }
    /* put progress from other devices into this one */
    function take(pull) {
      var got = false;
      applying = true;
      try { got = kind.take(store, pull, win); } finally { applying = false; }
      if (!got) return;
      /* redraw only pages where nothing is half-done */
      var r = app.route();
      if (r && ["home", "exam", "mistakes", "today", "panic", "sheet"].indexOf(r.name) >= 0) app.refresh();
    }
    var out = N.writer({
      read: function () { return kind.mine(store.get()); },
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
    /* what erasing takes with it, in words */
    function lossText() {
      var s = store.get(), n = function (k) { return Object.keys(obj(s[k])).length; };
      var parts = [n("ans") + " answered question" + (n("ans") === 1 ? "" : "s")];
      if (n("read")) parts.push(n("read") + " lesson" + (n("read") === 1 ? "" : "s") + " marked read");
      if (n("flash")) parts.push(n("flash") + " flashcard" + (n("flash") === 1 ? "" : "s"));
      if (n("pins")) parts.push(n("pins") + " pin" + (n("pins") === 1 ? "" : "s"));
      return parts.join(", ");
    }
    /* Erasing is asked about twice, and the second question offers the backup file, the only copy of whatever has not synced.
     * Resolves "erase" or "back". */
    function confirmErase(saved, note) {
      return ask({
        title: "Erase this device\u2019s progress?",
        body: "<p>This removes <b>" + esc(lossText()) + "</b> from this device. " + kind.left + "</p>" + (note ? "<p role=\"status\"><b>" + esc(note) + "</b></p>" : ""),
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
          ? "<p>The " + esc(kind.what) + " progress on this device was saved by a different Google account. You have just signed in as " + who + ".</p><p><b>Own device:</b> add it to " + who + ".<br><b>Shared computer:</b> erase it here, so the next account does not get it.</p>"
          : "<p>This device has " + esc(kind.what) + " progress that is not linked to any account yet. You have just signed in as " + who + ".</p><p><b>Add it</b> to keep it with your account, or <b>erase it here</b> to start from the account\u2019s own progress.</p>",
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
      var has = N.study(kind.mine(store.get())) !== "{}";
      return (has && prev !== uid ? adapter.load(uid) : Promise.resolve(null)).then(function (doc) {
        if (!user || user.uid !== uid) return;
        var adds = has && prev !== uid && kind.merge(doc ? JSON.parse(doc.state) : {}, store.get()).changed;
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
        if (!user) return "Sign in with Google to keep your " + kind.what + " progress on every device. Your study progress is stored in a database run by the site owner (Krishn Bhagat) and is visible to him.";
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

  /**
   * The whole progress of one exam: answers, lessons read, flashcards, pins and what practice has learnt. Settings stay on the device.
   * @param {{id: string, what: string, adapter?: object}} o id: "<subject>-<exam>"
   */
  function wholeExam(o) {
    var N = root.NHSync, join = function (a, b) { return root.NHEngine.merge.merge(a, b); };
    var mine = function (s) { var out = {}; STUDY.forEach(function (k) { out[k] = obj(obj(s)[k]); }); return out; };
    var same = function (a, b) { return N.study(mine(a)) === N.study(mine(b)); };
    return {
      what: o.what, adapter: o.adapter, mine: mine, owner: "nerdhub:" + o.id + ":sync-uid",
      left: "What has already synced to an account stays there. Everything else comes back only from a backup file.",
      path: function (uid) { return ["progress", uid, "exams", o.id]; },
      /* fields this version does not know are kept in the synced copy */
      merge: function (there, here) {
        var both = join(mine(here), obj(there));
        return { state: Object.assign({}, both, { savedAt: Date.now() }), changed: !same(both, there), pull: same(both, here) ? null : mine(both) };
      },
      take: function (store, pull) {
        if (!pull) return false;
        store.update(function (s) { Object.assign(s, mine(join(mine(s), pull))); });   /* again with what was answered while the sync ran */
        return true;
      }
    };
  }

  root.NHExamSync = { start: start, wholeExam: wholeExam, LIMIT: LIMIT };
}(typeof self !== "undefined" ? self : globalThis));
