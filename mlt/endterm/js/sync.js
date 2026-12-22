/* Optional cloud sync for the MLT End term page (ADR 0002). It shares the one document per student that the Quiz 2 page
 * uses, users/{uid}, and the only thing it ever changes inside it is
 *
 *     topics[<topic>].q["et:<bankId>"] = {tries, right, last, conf, when, concept, marks, resp}
 *
 * Everything else in the document is written back exactly as it was read: Quiz 2's pyq, mistakes, events, mocks, pins and
 * epoch are never touched, and the Quiz 2 browser store (mltq2.v1) is never read or written. Mistakes are not stored at
 * all: they are the entries whose last attempt was wrong (last: 0).
 *
 * For one question the record with more attempts wins; with the same number, the newer one. A reset on either page never
 * deletes End term answers here. Signing in, the transaction and the timing are in shared/exam-sync.js; tests can inject
 * window.MLT_ET_SYNC_ADAPTER. */
(function (root, factory) {
  "use strict";
  var api = factory();
  if (typeof module === "object" && module.exports) module.exports = api;
  else root.MLTEndtermSync = api;
}(typeof self !== "undefined" ? self : this, function () {
  "use strict";
  var PREFIX = "et:";
  var OWNER_KEY = "nerdhub:mlt:et-sync-uid";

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

  /* the page: shared/exam-sync.js does the signing in, asking and timing */
  function start(app, win) {
    if (!win.NHExamSync) return null;
    return win.NHExamSync.start(app, win, {
      what: "End term", owner: OWNER_KEY, adapter: win.MLT_ET_SYNC_ADAPTER,
      left: "Only the answers can be re-synced; everything else comes back only from a backup file.",
      path: function (uid) { return ["users", uid]; },
      mine: function (state) { return { ans: deviceEntries(state.ans) }; },
      merge: function (there, here) { return merge(there, here.ans); },
      extra: function (doc, state) { return { epoch: (doc && doc.epoch) || num(state.epoch) }; },
      take: take
    });
  }
  /* put answers from other devices into this one, and let the adaptive practice learn from them */
  function take(store, pull, win) {
    var uids = Object.keys(obj(pull));
    if (!uids.length) return false;
    store.update(function (s) {
      uids.sort(function (a, b) { return pull[a].t - pull[b].t; }).forEach(function (uid) {
        var a = pull[uid], mine = s.ans[uid];
        if (mine && !(a.n !== mine.n ? a.n > mine.n : a.t > num(mine.t))) return;   /* answered here while the sync ran */
        s.ans[uid] = a;
        if (a.concept && win.NHEngine.adapt) { var k = a.topic + ":" + a.concept; s.bkt[k] = win.NHEngine.adapt.update(s.bkt[k], a.ok, a.conf, a.t); }
      });
    });
    return true;
  }

  return { merge: merge, readEntries: readEntries, toRemote: toRemote, fromRemote: fromRemote, start: start, OWNER_KEY: OWNER_KEY };
}));
