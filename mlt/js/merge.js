/* Merge two copies of the study state (this device and the cloud copy) without losing either.
 * Pure function, no DOM, so it is unit-tested in Node (eval/merge.test.js).
 *
 * Rules
 *  - events (the answer log): union, de-duplicated, oldest dropped past the cap
 *  - pyq results: the newer attempt wins
 *  - per-question and per-idea counters: the larger count wins (counters cannot be added without a log)
 *  - sections read and checklist ticks: union
 *  - mistakes: union, newer entry wins, minus those marked fixed after they were logged (fixedMistakes)
 *  - mock history: union by time
 *  - pins: per item, the newer star or unpin wins
 *  - epoch: a reset bumps it; the caller replaces instead of merging when the epochs differ
 */
(function (root, factory) {
  if (typeof module === 'object' && module.exports) module.exports = factory();
  else root.MERGE = factory();
})(typeof self !== 'undefined' ? self : this, function () {
  'use strict';
  const CAP_EVENTS = 4000, CAP_MISTAKES = 300, CAP_MOCKS = 30;
  const obj = x => (x && typeof x === 'object' && !Array.isArray(x)) ? x : {};
  const arr = x => Array.isArray(x) ? x : [];
  const num = x => (typeof x === 'number' && isFinite(x)) ? x : 0;

  function pickBy(a, b, score) { return score(b) > score(a) ? b : a; }

  function mergeTopic(a, b) {
    a = obj(a); b = obj(b);
    const out = { read: {}, q: {}, pyq: {}, check: {}, concept: {} };
    ['read', 'check'].forEach(k => { Object.assign(out[k], obj(a[k]), obj(b[k])); });
    const lastWins = (k, score) => { const ka = obj(a[k]), kb = obj(b[k]); new Set(Object.keys(ka).concat(Object.keys(kb))).forEach(id => { out[k][id] = ka[id] && kb[id] ? pickBy(ka[id], kb[id], score) : (ka[id] || kb[id]); }); };
    lastWins('pyq', v => num(v && v.when));
    lastWins('q', v => num(v && v.tries));
    lastWins('concept', v => num(v && v.tries));
    return out;
  }

  function mergeStates(a, b) {
    a = obj(a); b = obj(b);
    const out = { theme: a.theme || b.theme || 'light', large: !!(a.large || b.large), topics: {}, meta: Object.assign({}, obj(b.meta), obj(a.meta)) };
    const ta = obj(a.topics), tb = obj(b.topics);
    new Set(Object.keys(ta).concat(Object.keys(tb))).forEach(id => { out.topics[id] = mergeTopic(ta[id], tb[id]); });

    const seen = new Set(), ev = [];
    arr(a.events).concat(arr(b.events)).forEach(e => { if (!e || typeof e.t !== 'number') return; const k = e.t + '|' + e.topic + '|' + e.concept + '|' + e.src; if (!seen.has(k)) { seen.add(k); ev.push(e); } });
    ev.sort((x, y) => x.t - y.t); out.events = ev.length > CAP_EVENTS ? ev.slice(ev.length - CAP_EVENTS) : ev;

    out.fixedMistakes = Object.assign({}, obj(b.fixedMistakes)); const fa = obj(a.fixedMistakes);
    Object.keys(fa).forEach(k => { out.fixedMistakes[k] = Math.max(num(out.fixedMistakes[k]), num(fa[k])); });
    const mm = {};
    arr(a.mistakes).concat(arr(b.mistakes)).forEach(m => {
      if (!m || !m.key) return;
      const cur = mm[m.key];
      if (!cur) { mm[m.key] = m; return; }
      const win = num(m.when) > num(cur.when) ? m : cur, lose = win === m ? cur : m;
      mm[m.key] = Object.assign({}, win, { tag: win.tag || lose.tag || '' });
    });
    out.mistakes = Object.keys(mm).map(k => mm[k]).filter(m => num(out.fixedMistakes[m.key]) < num(m.when)).sort((x, y) => num(y.when) - num(x.when)).slice(0, CAP_MISTAKES);

    const mk = {}; arr(a.mocks).concat(arr(b.mocks)).forEach(m => { if (m && typeof m.when === 'number') mk[m.when] = m; });
    out.mocks = Object.keys(mk).map(k => mk[k]).sort((x, y) => y.when - x.when).slice(0, CAP_MOCKS);
    /* pins: the newer star or unpin of each item wins (an unpin is kept as {on:0}) */
    const pa = obj(a.pins), pb = obj(b.pins), pk = new Set(Object.keys(pa).concat(Object.keys(pb)));
    if (pk.size) { out.pins = {}; pk.forEach(k => { out.pins[k] = pa[k] && pb[k] ? pickBy(pa[k], pb[k], v => num(v && v.t)) : (pa[k] || pb[k]); }); }
    out.epoch = Math.max(num(a.epoch), num(b.epoch));
    return out;
  }

  /**
   * What stays in the cloud after "Reset everything" on the Quiz 2 site. Its record also carries the End term page's answers
   * (topics[t].q["et:<id>"], mlt/endterm/js/sync.js), which this reset is not about.
   * @returns {object|null} the state to keep, or null when nothing has to stay and the record can be deleted
   */
  function afterReset(state, epoch) {
    const topics = {};
    Object.entries(obj(obj(state).topics)).forEach(([t, rec]) => {
      const q = Object.fromEntries(Object.entries(obj(obj(rec).q)).filter(([id]) => id.indexOf('et:') === 0));
      if (Object.keys(q).length) topics[t] = { read: {}, q, pyq: {}, check: {}, concept: {} };
    });
    return Object.keys(topics).length ? { theme: 'light', large: false, topics, mistakes: [], meta: {}, events: [], epoch } : null;
  }
  return { mergeStates, afterReset, CAP_EVENTS };
});
