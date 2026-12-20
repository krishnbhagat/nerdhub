/* The post-mock pacing coach (PR 3.5B). Pure: it reads the time a student spent on each question and says, in plain words, where the time
 * did not follow the marks. The times are LOCAL ONLY: this module returns text and small numbers, never anything that is written to an
 * answer record, and core/session.js keeps the raw times under prefs (which sync ignores, M-2.8).
 *
 * The yardstick is the paper itself: the time allowed divided by the marks on offer is the share of time a mark deserves, so a question
 * is "over" when it took more than twice its share (and at least a minute), "rushed" when it was wrong on a good number of marks and got
 * a quarter of its share or less. Nothing here judges speed in general. */
(function (root, factory) {
  "use strict";
  if (typeof module === "object" && module.exports) module.exports = factory();
  else { root.NHEngine = root.NHEngine || {}; root.NHEngine.pacing = factory(); }
})(typeof self !== "undefined" ? self : this, function () {
  "use strict";
  const num = x => (typeof x === "number" && isFinite(x) ? x : 0);
  const MAX_CALLOUTS = 5, OVER = 2, RUSHED = 0.25, MIN_OVER_MS = 60000, SHARE_GAP = 0.15;

  /** 190000 -> "3m 10s", 45000 -> "45s" */
  function fmtMs(ms) {
    const s = Math.round(Math.max(0, num(ms)) / 1000), m = Math.floor(s / 60);
    return m ? m + "m" + (s % 60 ? " " + (s % 60) + "s" : "") : s + "s";
  }
  const marksWord = n => n + " mark" + (n === 1 ? "" : "s");
  const median = a => { const s = a.slice().sort((x, y) => x - y), h = Math.floor(s.length / 2); return s.length ? (s.length % 2 ? s[h] : (s[h - 1] + s[h]) / 2) : 0; };

  /**
   * @param {{totalSec: number, items: {uid: string, no: number, marks: number, ms: number, ok: boolean|null}[]}} o
   *   items in paper order; ok is true (right), false (wrong) or null (not answered); ms is the time spent on the question
   * @returns {{enough: boolean, usedMs: number, allowedMs: number, secPerMark: number, callouts: {kind: string, uid: string|null, no: number|null, text: string}[], perItem: {uid: string, no: number, ms: number, budgetMs: number, ratio: number, tag: string}[]}}
   */
  function analyze(o) {
    const items = ((o && o.items) || []).map(i => ({ uid: String(i.uid), no: i.no, marks: Math.max(0, num(i.marks)) || 1, ms: Math.max(0, num(i.ms)), ok: i.ok === true ? true : i.ok === false ? false : null }));
    const allowedMs = Math.max(0, num(o && o.totalSec)) * 1000, totalMarks = items.reduce((a, i) => a + i.marks, 0), usedMs = items.reduce((a, i) => a + i.ms, 0);
    const perMarkMs = totalMarks && allowedMs ? allowedMs / totalMarks : 0;
    const out = { enough: false, usedMs, allowedMs, secPerMark: Math.round(perMarkMs / 1000), callouts: [], perItem: [] };
    if (!perMarkMs || usedMs < 30000) return out;   /* no clock or nothing timed: say nothing rather than guess */
    out.enough = true;
    out.perItem = items.map(i => {
      const budgetMs = i.marks * perMarkMs, ratio = i.ms / budgetMs;
      return { uid: i.uid, no: i.no, ms: i.ms, budgetMs: Math.round(budgetMs), ratio: Math.round(ratio * 100) / 100, tag: ratio >= OVER && i.ms >= MIN_OVER_MS ? "over" : ratio <= RUSHED && i.ok === false ? "rushed" : "on" };
    });
    const med = median(items.map(i => i.marks)), calls = [];
    items.forEach((i, k) => {
      const p = out.perItem[k], q = "Q" + i.no;
      if (p.tag === "over" && i.marks <= med) {
        calls.push({ w: p.ms, kind: "over", uid: i.uid, no: i.no, text: q + " (" + marksWord(i.marks) + ") took " + fmtMs(i.ms) + ", about " + (Math.round(p.ratio * 10) / 10) + " times its share of " + fmtMs(p.budgetMs) + (i.ok === false ? ", and it was wrong" : i.ok === null ? ", and was left blank" : "") + ". On a low-mark question, move on sooner." });
      } else if (p.tag === "over" && i.ok === null) {
        calls.push({ w: p.ms / 2, kind: "blank", uid: i.uid, no: i.no, text: q + " (" + marksWord(i.marks) + ") held you for " + fmtMs(i.ms) + " and was left blank. Mark it for review and come back." });
      } else if (p.tag === "rushed" && i.marks >= Math.max(2, med)) {
        calls.push({ w: i.marks * 1000, kind: "rushed", uid: i.uid, no: i.no, text: q + " (" + marksWord(i.marks) + ") got " + fmtMs(i.ms) + " and was wrong. A question worth this much deserves its share of " + fmtMs(p.budgetMs) + "." });
      }
    });
    calls.sort((a, b) => b.w - a.w);
    /* the low-mark half of the paper against its time: the clearest sign that time did not follow marks */
    const order = items.map((i, k) => k).sort((a, b) => items[a].marks - items[b].marks || a - b), low = order.slice(0, Math.floor(items.length / 2));
    const lowMarks = low.reduce((a, k) => a + items[k].marks, 0), lowMs = low.reduce((a, k) => a + items[k].ms, 0);
    if (low.length >= 2 && lowMarks < totalMarks) {
      const markShare = lowMarks / totalMarks, timeShare = usedMs ? lowMs / usedMs : 0;
      if (timeShare - markShare >= SHARE_GAP) calls.unshift({ w: Infinity, kind: "share", uid: null, no: null, text: "The " + low.length + " lowest-mark questions carry " + Math.round(markShare * 100) + "% of the marks but took " + Math.round(timeShare * 100) + "% of your time." });
    }
    out.callouts = calls.slice(0, MAX_CALLOUTS).map(c => ({ kind: c.kind, uid: c.uid, no: c.no, text: c.text }));
    if (!out.callouts.length) out.callouts.push({ kind: "ok", uid: null, no: null, text: "Your time followed the marks: no question took far more than its share. Keep this pace." });
    return out;
  }

  return { analyze, fmtMs, OVER, RUSHED, MIN_OVER_MS, SHARE_GAP, MAX_CALLOUTS };
});
