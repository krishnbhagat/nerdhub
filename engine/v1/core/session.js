/* A mock test in progress, as plain data (PR 3.5B). Pure: no DOM, no storage, no clock (callers pass `now`). The mock surface keeps one of
 * these in the v1 store under prefs.mockRun, so a refresh, a crash or a phone that put the tab to sleep never wipes an active test.
 *
 * Two rules that matter:
 *  - The clock is a DEADLINE (endsAt), not a counter. A tab that sleeps for ten minutes comes back with ten minutes gone, like a real exam.
 *  - Time spent per question (spent) is LOCAL ONLY. It lives under prefs with the rest of the session, which the sync ignores (M-2.8),
 *    and never goes into an answer record (ans[...]). Nothing here can reach Firestore.
 *
 * Shape (JSON-safe): {v, id, exam, seed, uids[], limitSec, startedAt, endsAt, cur, resp{uid: response}, flag{uid: 1}, seen{uid: 1},
 *   conf{uid: "Sure"|"Unsure"|"Guess"} (optional, for the marks receipt), spent{uid: ms},
 *   tick (ms when the open question's stopwatch started; 0 when it is stopped), filters{...}}
 * A response is what core/quiz.js grades: the option indices in the bank's own order, or the typed text. */
(function (root, factory) {
  "use strict";
  if (typeof module === "object" && module.exports) module.exports = factory(n => require("./" + n + ".js"));
  else { root.NHEngine = root.NHEngine || {}; root.NHEngine.session = factory(n => root.NHEngine[n]); }
})(typeof self !== "undefined" ? self : this, function (dep) {
  "use strict";
  const S = dep("select");
  const VERSION = 1, MAX_Q = 200, MAX_STRETCH = 15 * 60000, UID = /^[A-Za-z0-9:_.-]{1,64}$/, CONF = ["Sure", "Unsure", "Guess"];
  const num = x => (typeof x === "number" && isFinite(x) ? x : 0);
  const obj = x => (x && typeof x === "object" && !Array.isArray(x) ? x : {});

  const isAnswered = r => (Array.isArray(r) ? r.length > 0 : typeof r === "string" ? r.trim() !== "" : typeof r === "number" && isFinite(r));

  /** @param {{exam: string, seed: string, uids: string[], now: number, limitSec: number, filters?: object}} o */
  function create(o) {
    const uids = (o.uids || []).filter(u => typeof u === "string" && UID.test(u)).slice(0, MAX_Q);
    return { v: VERSION, id: "m" + Math.floor(num(o.now)).toString(36), exam: String(o.exam || ""), seed: String(o.seed || ""), uids, limitSec: Math.max(60, Math.floor(num(o.limitSec))),
      startedAt: num(o.now), endsAt: num(o.now) + Math.max(60, Math.floor(num(o.limitSec))) * 1000, cur: 0, resp: {}, flag: {}, seen: uids.length ? { [uids[0]]: 1 } : {}, conf: {}, spent: {}, tick: num(o.now), filters: obj(o.filters) };
  }
  /* bank the open question's stopwatch into spent[], at most 15 minutes for one stretch (a device that slept does not charge the question) */
  function bank(s, now) {
    const u = s.uids[s.cur];
    if (s.tick && u && now >= s.tick) s.spent[u] = num(s.spent[u]) + Math.min(MAX_STRETCH, now - s.tick);
    s.tick = 0;
    return s;
  }
  /** open question i: the old question's time is banked and the new one's stopwatch starts */
  function visit(s, i, now) {
    const n = s.uids.length;
    if (!n) return s;
    bank(s, now);
    s.cur = Math.max(0, Math.min(n - 1, Math.floor(i)));
    s.seen[s.uids[s.cur]] = 1; s.tick = now;
    return s;
  }
  /** the tab was hidden or the page is going away: stop the stopwatch so time away is not charged to a question */
  const pause = (s, now) => bank(s, now);
  /** the tab is back: start the stopwatch again (not once the deadline has passed) */
  function resume(s, now) { if (now < s.endsAt) s.tick = now; return s; }

  function setResponse(s, uid, response) {
    if (s.uids.indexOf(uid) < 0) return s;
    if (isAnswered(response)) s.resp[uid] = response; else delete s.resp[uid];
    return s;
  }
  /** how sure the student said they were; anything else takes it off */
  function setConfidence(s, uid, conf) {
    if (s.uids.indexOf(uid) < 0) return s;
    if (CONF.indexOf(conf) >= 0) s.conf[uid] = conf; else delete s.conf[uid];
    return s;
  }
  function toggleFlag(s, uid) {
    if (s.uids.indexOf(uid) < 0) return false;
    if (s.flag[uid]) delete s.flag[uid]; else s.flag[uid] = 1;
    return !!s.flag[uid];
  }
  const leftMs = (s, now) => Math.max(0, s.endsAt - now);
  const expired = (s, now) => now >= s.endsAt;

  /** one question's state in the navigator: key is one of answered, answered-flagged, flagged, seen, new (a second channel beside colour) */
  function statusOf(s, uid) {
    const answered = isAnswered(s.resp[uid]), flagged = !!s.flag[uid], seen = !!s.seen[uid] || answered || flagged;
    return { answered, flagged, seen, key: answered && flagged ? "answered-flagged" : answered ? "answered" : flagged ? "flagged" : seen ? "seen" : "new" };
  }
  /** @returns {{total: number, answered: number, notAnswered: number, flagged: number, notVisited: number, unanswered: number[]}} unanswered: 1-based numbers */
  function counts(s) {
    const c = { total: s.uids.length, answered: 0, notAnswered: 0, flagged: 0, notVisited: 0, unanswered: [] };
    s.uids.forEach((u, i) => {
      const st = statusOf(s, u);
      if (st.answered) c.answered++; else { c.notAnswered++; c.unanswered.push(i + 1); }
      if (st.flagged) c.flagged++;
      if (!st.seen) c.notVisited++;
    });
    return c;
  }
  const timesOf = s => Object.assign({}, s.spent);

  /**
   * A saved session read back from storage, or null when it cannot be trusted. The stopwatch is stopped (a stored tick is from before the
   * reload: charging it would bill the question for the time the page was gone); the caller resumes it when the page is on screen.
   * @param {*} raw @param {{known?: function(string): boolean}} [o] known: drops uids the data no longer has
   */
  function restore(raw, o) {
    const r = obj(raw);
    if (r.v !== VERSION || !Array.isArray(r.uids) || !r.uids.length || r.uids.length > MAX_Q || typeof r.exam !== "string" || !(num(r.endsAt) > num(r.startedAt))) return null;
    const known = (o && o.known) || (() => true), uids = r.uids.filter(u => typeof u === "string" && UID.test(u) && known(u));
    if (!uids.length) return null;
    const keep = m => { const out = {}; Object.keys(obj(m)).forEach(k => { if (uids.indexOf(k) >= 0) out[k] = m[k]; }); return out; };
    const was = r.uids[Math.max(0, Math.min(r.uids.length - 1, Math.floor(num(r.cur))))], cur = Math.max(0, uids.indexOf(was));
    const spent = keep(r.spent);
    Object.keys(spent).forEach(k => { spent[k] = Math.max(0, num(spent[k])); });
    const resp = keep(r.resp);
    Object.keys(resp).forEach(k => { if (!isAnswered(resp[k])) delete resp[k]; });
    const conf = keep(r.conf);
    Object.keys(conf).forEach(k => { if (CONF.indexOf(conf[k]) < 0) delete conf[k]; });
    return { v: VERSION, id: String(r.id || ""), exam: r.exam, seed: String(r.seed || ""), uids, limitSec: Math.max(60, Math.floor(num(r.limitSec))), startedAt: num(r.startedAt), endsAt: num(r.endsAt), cur,
      resp, flag: keep(r.flag), seen: keep(r.seen), conf, spent, tick: 0, filters: obj(r.filters) };
  }

  /* ---------- who is in the mock: topic, unsolved, mistakes ---------- */
  /**
   * Narrow the pool a mock draws from.
   * @param {object[]} pool @param {object} state the saved state @param {{topics?: string[], which?: "all"|"unsolved"|"mistakes"}} [f]
   *   unsolved: never answered right (never tried, or the latest attempt was wrong); mistakes: the latest attempt was wrong
   */
  function filterPool(pool, state, f) {
    f = f || {};
    const ans = obj(state && state.ans), topics = Array.isArray(f.topics) && f.topics.length ? new Set(f.topics) : null;
    return (pool || []).filter(q => {
      if (topics && !topics.has(q.topic)) return false;
      const rec = ans[q.uid];
      if (f.which === "unsolved") return !S.isRight(rec);
      if (f.which === "mistakes") return S.isWrong(rec);
      return true;
    });
  }

  return { VERSION, MAX_STRETCH, isAnswered, create, visit, pause, resume, setResponse, setConfidence, toggleFlag, leftMs, expired, statusOf, counts, timesOf, restore, filterPool };
});
