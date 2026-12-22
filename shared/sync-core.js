/* What every sync script (the older subjects' js/sync.js, exam-sync.js) and Founding Pass share, so that signed-out visitors load no Firebase and
 * signed-in students write only when their study data changes.
 *  - hasSession(): is an account signed in on this device? Reads local storage only; creates nothing.
 *  - writer(): collects rapid saves into few writes and drops the ones that change nothing.
 * Tested by nerdhub/tests/sync_core_test.js (Node) and nerdhub/tests/sync_writes_browser_test.js. */
(function (root) {
  "use strict";

  /* where the Firebase Auth SDK (10.14.1) keeps a signed-in user; the record is removed on sign-out */
  var DB = "firebaseLocalStorageDb", STORE = "firebaseLocalStorage", USER = "firebase:authUser:";

  /* quiet: wait this long after the last save. max: never hold a change longer, so unbroken work is about one write in five minutes
   * (the free Firestore plan allows 20,000 a day for everybody together); a hidden or closing tab sends the rest at once.
   * gap: least time between tab-return reads. window.NH_SYNC_TIMING shortens them for the browser test. */
  var TIMING = Object.assign({ quiet: 300000, max: 300000, gap: 60000 }, root.NH_SYNC_TIMING);

  /** @param {Storage|undefined} s */
  function inStorage(s) {
    try { for (var i = 0; i < s.length; i++) if (s.key(i).indexOf(USER) === 0) return true; } catch { /* blocked */ }
    return false;
  }

  /** @returns {Promise<boolean>} true when the SDK's database holds a user. The database is never created here:
   * an empty one would be left behind on every signed-out visit. */
  function inDatabase() {
    return new Promise(function (resolve) {
      var idb = root.indexedDB;
      if (!idb) return resolve(false);
      function open() {
        var req;
        try { req = idb.open(DB); } catch { return resolve(false); }
        req.onupgradeneeded = function () { req.transaction.abort(); };   /* it did not exist: leave it that way */
        req.onerror = function (e) { e.preventDefault(); resolve(false); };
        req.onsuccess = function () {
          var db = req.result;
          function done(v) { db.close(); resolve(v); }
          try {
            if (!db.objectStoreNames.contains(STORE)) return done(false);
            var keys = db.transaction(STORE, "readonly").objectStore(STORE).getAllKeys();
            keys.onsuccess = function () { done(keys.result.some(function (k) { return String(k).indexOf(USER) === 0; })); };
            keys.onerror = function () { done(false); };
          } catch { done(false); }
        };
      }
      if (!idb.databases) return open();
      idb.databases().then(function (list) { if (list.some(function (d) { return d.name === DB; })) open(); else resolve(false); }, open);
    });
  }

  /** @returns {Promise<boolean>} */
  function hasSession() {
    return inStorage(root.localStorage) || inStorage(root.sessionStorage) ? Promise.resolve(true) : inDatabase();
  }

  /* sorted keys; empty maps and lists are left out, so "never used" and "emptied" read the same */
  function tidy(v) {
    if (!v || typeof v !== "object") return v;
    if (Array.isArray(v)) return v.length ? v.map(tidy) : undefined;
    var out = {}, any = false;
    Object.keys(v).sort().forEach(function (k) { var x = tidy(v[k]); if (x !== undefined) { out[k] = x; any = true; } });
    return any ? out : undefined;
  }
  function without(o, names) {
    var out = Object.assign({}, o);
    names.forEach(function (k) { delete out[k]; });
    if (!out.epoch) delete out.epoch;   /* MLT: a reset count that was never started */
    return out;
  }
  /** What a save on this device must change to be worth sending: not the save time, nor where the reader is, nor
   * MLT's meta (each topic's section and question counts, noted when it is opened; it goes along with the next write).
   * @param {Object} state @returns {string} */
  function fingerprint(state) {
    var s = without(state, ["savedAt", "meta"]);
    if (s.prefs) s.prefs = without(s.prefs, ["last", "cardTopic"]);
    return JSON.stringify(tidy(s) || {});
  }
  /** Study progress only, for comparing the merged copy with the cloud copy: two devices with different settings
   * must not rewrite each other on every visit.
   * @param {Object} state @returns {string} */
  function study(state) {
    return JSON.stringify(tidy(without(state, ["savedAt", "meta", "prefs", "theme", "large", "expand", "v"])) || {});
  }

  /**
   * @param {Object} o
   * @param {function(): Object} o.read the state on this device
   * @param {function(): Promise<*>} o.write sends that state, reading it before it returns
   * @param {function()} o.resync called instead of writing while the cloud copy has not been read
   * @param {function(*)} o.fail a background write was refused
   * @param {function(): boolean} [o.online]
   */
  function writer(o) {
    var base = null, sending = null, quiet = null, max = null, stopped = false, account = 0;
    function clear() { clearTimeout(quiet); clearTimeout(max); quiet = max = null; }
    function send(print) {
      var mine = account;
      sending = print;
      return o.write().then(function () {
        if (mine !== account) return;
        base = print;
        if (sending === print) sending = null;
      }, function (e) {
        if (mine === account && sending === print) sending = null;
        throw e;
      });
    }
    function flush() {
      clear();
      if (stopped) return Promise.resolve();
      if (base === null) { o.resync(); return Promise.resolve(); }   /* writing now could bury what another device saved */
      var print = fingerprint(o.read());
      if (print === (sending === null ? base : sending) || (o.online && !o.online())) return Promise.resolve();
      return send(print).catch(o.fail);
    }
    return {
      /** something was saved on this device */
      changed: function () {
        if (stopped) return;
        clearTimeout(quiet); quiet = setTimeout(flush, TIMING.quiet);
        if (!max) max = setTimeout(flush, TIMING.max);
      },
      /** send anything unsent without waiting (tab hidden, back online, signing out) */
      flush: flush,
      /** send the state whatever it was last time (a merge added something); rejects on failure */
      now: function () { clear(); return send(fingerprint(o.read())); },
      /** this device and the cloud copy agree */
      synced: function () { base = fingerprint(o.read()); },
      /** another account, or none */
      reset: function () { clear(); account++; base = sending = null; stopped = false; },
      /** "Reset all progress": nothing more is written from this page */
      stop: function () { clear(); stopped = true; }
    };
  }

  /** resolves when the promise settles, or after ms: an offline Firestore write never settles by itself */
  function within(ms, promise) {
    return new Promise(function (resolve) {
      var t = setTimeout(resolve, ms);
      function done() { clearTimeout(t); resolve(); }
      promise.then(done, done);
    });
  }

  var api = { hasSession: hasSession, fingerprint: fingerprint, study: study, writer: writer, within: within, TIMING: TIMING };
  if (typeof module !== "undefined" && module.exports) module.exports = api;
  else root.NHSync = api;
})(typeof window !== "undefined" ? window : globalThis);
