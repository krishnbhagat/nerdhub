/* The one-page last-night sheet (PR 3.5B). Pure: the content of an A4 page, chosen to fit it. The page is drawn by surfaces/sheet.js and
 * printed with @media print; this module decides WHAT goes on it so that it always fits, by spending a line budget in priority order:
 *
 *   1. your mistake patterns (wrong-but-Sure first, then the most frequent), each with the one thing to remember
 *   2. the topics that carry the first 80% of past marks (Panic Mode's list, in rank order), each with its top ideas and traps
 *
 * A line is about 46 characters (two columns at 9 point, a conservative count); an item costs a heading line plus its wrapped bullets.
 * Mistakes are the left column and topics the right one, so each list is also held to one column: unused room does not move across.
 * What does not fit is counted in `dropped`, never squeezed in: the browser test prints the page to PDF and counts pages. */
(function (root, factory) {
  "use strict";
  if (typeof module === "object" && module.exports) module.exports = factory();
  else { root.NHEngine = root.NHEngine || {}; root.NHEngine.sheet = factory(); }
})(typeof self !== "undefined" ? self : this, function () {
  "use strict";
  const CHARS = 46, BUDGET = 92, HEADER = 4, BULLET_MAX = 130;
  const lines = t => Math.max(1, Math.ceil(String(t).length / CHARS));
  const trim = t => { t = String(t == null ? "" : t).replace(/\s+/g, " ").trim(); return t.length > BULLET_MAX ? t.slice(0, BULLET_MAX - 1).replace(/\s\S*$/, "") + "…" : t; };

  /**
   * @param {{budget?: number, patterns: {name: string, count: number, sure: number, fix?: string, cause?: string}[],
   *   topics: {name: string, pct: number, ideas?: string[], traps?: string[], rules?: string[]}[]}} o  text already plain (no markup)
   * @returns {{used: number, budget: number, mistakes: {head: string, bullets: string[]}[], topics: {head: string, bullets: string[]}[], dropped: {patterns: number, topics: number}}}
   */
  function build(o) {
    const budget = Math.max(20, Math.floor((o && o.budget) || BUDGET)) - HEADER, patterns = (o && o.patterns) || [], topics = (o && o.topics) || [];
    const mistakes = [], covered = [];
    let used = 0, dropP = 0, dropT = 0;
    const mistakeCap = Math.floor(budget * 0.55), topicCap = Math.floor(budget / 2);
    let inTopics = 0;
    const itemCost = it => lines(it.head) + it.bullets.reduce((a, b) => a + lines(b), 0);
    patterns.slice().sort((a, b) => b.sure - a.sure || b.count - a.count).forEach(p => {
      const bullets = [p.fix ? "Remember: " + trim(p.fix) : "", p.cause ? "Why it tempts: " + trim(p.cause) : ""].filter(Boolean), it = { head: trim(p.name) + " · " + p.count + " wrong" + (p.sure ? ", " + p.sure + " felt Sure" : ""), bullets };
      let c = itemCost(it);
      if (used + c > mistakeCap && bullets.length > 1) { it.bullets = bullets.slice(0, 1); c = itemCost(it); }
      if (used + c <= mistakeCap) { mistakes.push(it); used += c; } else dropP++;
    });
    topics.forEach((t, i) => {
      const bullets = [].concat((t.ideas || []).slice(0, 2).map(x => "Ask: " + trim(x)), (t.traps || []).slice(0, 2).map(x => "Trap: " + trim(x)), (t.rules || []).slice(0, 1).map(x => "Rule: " + trim(x)));
      const it = { head: (i + 1) + ". " + trim(t.name) + " · " + t.pct + "% of marks", bullets };
      const room = Math.min(budget - used, topicCap - inTopics);
      while (it.bullets.length && itemCost(it) > room) it.bullets.pop();
      if (itemCost(it) <= room) { covered.push(it); used += itemCost(it); inTopics += itemCost(it); } else dropT++;
    });
    return { used: used + HEADER, budget: budget + HEADER, mistakes, topics: covered, dropped: { patterns: dropP, topics: dropT } };
  }
  return { build, CHARS, BUDGET, HEADER };
});
