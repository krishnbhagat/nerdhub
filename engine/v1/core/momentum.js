/* What brings a student back to the right question (1.9.0): today's pace, marks per paper, a missed idea returning the next day, a
 * short sprint, the last questions of the night, what a "Next" button is worth, and where a mock's marks went.
 *
 * Pure: no DOM, no storage, no clock (callers pass `now`, and `tz`, minutes ahead of UTC). Everything is DERIVED from the answer records
 * and the question bank (ADR 0002): nothing here adds a field to an answer, so nothing new is ever synced.
 *
 * A "study day" starts at 4 in the morning, so a question missed or parked at 1 am belongs to the evening before and comes back after
 * the student has slept. */
(function (root, factory) {
  "use strict";
  if (typeof module === "object" && module.exports) module.exports = factory(n => require("./" + n + ".js"));
  else { root.NHEngine = root.NHEngine || {}; root.NHEngine.momentum = factory(n => root.NHEngine[n]); }
})(typeof self !== "undefined" ? self : this, function (dep) {
  "use strict";
  const S = dep("select"), Q = dep("quiz");
  const DAY = 864e5, HOUR = 36e5, ROLL = 4 * HOUR, NIGHT_FROM = 23, COMEBACK_DAYS = 7;
  const num = x => (typeof x === "number" && isFinite(x) ? x : 0);
  const obj = x => (x && typeof x === "object" && !Array.isArray(x) ? x : {});
  const marksOf = q => Math.max(0, +q.marks || 0);
  const sum = (list, f) => Math.round(list.reduce((a, x) => a + f(x), 0) * 100) / 100;

  /* ---------- the student's day ---------- */
  const dayOf = (t, tz) => Math.floor((num(t) + num(tz) * 60000 - ROLL) / DAY);
  const hourOf = (t, tz) => Math.floor(((((num(t) + num(tz) * 60000) % DAY) + DAY) % DAY) / HOUR);
  /** from 11 at night until the study day turns over */
  const isNight = (now, tz) => { const h = hourOf(now, tz); return h >= NIGHT_FROM || h < ROLL / HOUR; };

  /* ---------- marks covered and today's share ---------- */
  /**
   * Past-paper marks answered right, and how many past questions today asks for: what was left when the day began, shared over the days left.
   * @param {object} state @param {{exam: string, marks: number, pyqs: number, days: number|null, now: number, tz?: number}} o
   * @returns {{covered: number, total: number, pct: number, done: number, target: number, hit: boolean}} target 0: no date, or nothing left
   */
  function pace(state, o) {
    const right = S.answers(state, { exam: o.exam, pyq: true }).filter(a => S.isRight(a.rec));
    const today = dayOf(o.now, o.tz), done = right.filter(a => dayOf(a.rec.t, o.tz) === today).length;
    const total = num(o.marks), covered = Math.min(total, sum(right, a => num(a.rec.marks)));
    const left = Math.max(0, num(o.pyqs) - (right.length - done));
    const target = num(o.days) > 0 && left > 0 ? Math.ceil(left / o.days) : 0;
    return { covered, total, pct: S.pct(covered, total), done, target, hit: target > 0 && done >= target };
  }

  /* ---------- the paper scoreboard ---------- */
  /**
   * For each past paper: demonstrated marks (the questions of it they last answered right), and the few questions
   * that raise that most: the biggest first, then ones on an idea they have already got right elsewhere (the quicker wins).
   * @param {object[]} pyqs @param {object} state @param {number} [take] how many questions make the next jump (3)
   * @returns {{paper: string, time: number, total: number, got: number, started: boolean, next: object[], reach: number, qs: object[]}[]} newest first
   */
  function paperScores(pyqs, state, take) {
    const ans = obj(state && state.ans), known = new Set();
    (pyqs || []).forEach(q => { if (q.concept && S.isRight(ans[q.uid])) known.add(q.topic + ":" + q.concept); });
    const qno = q => parseFloat(String(q.qno).replace(/[^\d.]/g, "")) || 0;
    return S.papersOf(pyqs).map(p => {
      const qs = pyqs.filter(q => (q.paper || "unknown") === p.paper && !Q.isUnscored(q)).sort((a, b) => qno(a) - qno(b));
      const right = qs.filter(q => S.isRight(ans[q.uid])), got = sum(right, marksOf);
      const next = qs.filter(q => !S.isRight(ans[q.uid]))
        .sort((a, b) => marksOf(b) - marksOf(a) || (known.has(b.topic + ":" + b.concept) ? 1 : 0) - (known.has(a.topic + ":" + a.concept) ? 1 : 0) || qno(a) - qno(b))
        .slice(0, take || 3);
      return { paper: p.paper, time: p.time, total: sum(qs, marksOf), got, attempted: qs.filter(q => !!ans[q.uid]).length, wrong: qs.filter(q => S.isWrong(ans[q.uid])).length, started: qs.some(q => !!ans[q.uid]), next, reach: Math.round((got + sum(next, marksOf)) * 100) / 100, qs };
    }).filter(p => p.qs.length);
  }
  /** the paper to talk about first: the newest one already started and not finished, else the newest unfinished one. `keep` names a paper
   * the student is saving for a mock, which is only featured when there is nothing else. */
  function featuredPaper(scores, keep) {
    const kept = [].concat(keep || []), open = scores.filter(p => p.next.length), free = open.filter(p => !kept.includes(p.paper));
    return free.find(p => p.started) || free[0] || open[0] || null;
  }

  /* ---------- it comes back tomorrow ---------- */
  /**
   * An idea missed on an earlier day, as a question from a different paper: the same concept if there is one, else the same sub-topic.
   * The most recent day first; on one day, what felt Sure first, then the bigger question. Only the last week counts.
   * @returns {{miss: object, from: object, q: object, daysAgo: number, same: "idea"|"subtopic"}|null}
   */
  function comeback(state, pyqs, o) {
    const ans = obj(state && state.ans), today = dayOf(o.now, o.tz), by = new Map((pyqs || []).map(q => [q.uid, q]));
    const misses = S.mistakes(state, { exam: o.exam }).filter(m => m.pyq && m.t && by.has(m.uid))
      .map(m => ({ m, ago: today - dayOf(m.t, o.tz) })).filter(x => x.ago >= 1 && x.ago <= COMEBACK_DAYS)
      .sort((a, b) => a.ago - b.ago || (b.m.dangerous ? 1 : 0) - (a.m.dangerous ? 1 : 0) || b.m.marks - a.m.marks || (a.m.uid < b.m.uid ? -1 : 1));
    const fresh = q => (!ans[q.uid] ? 2 : S.isWrong(ans[q.uid]) ? 1 : 0);
    const when = q => { const t = S.paperTime(q.date || q.paper); return isNaN(t) ? 0 : t; };
    for (const x of misses) {
      const from = by.get(x.m.uid);
      const other = (pyqs || []).filter(q => q.uid !== from.uid && q.paper !== from.paper && q.topic === from.topic && !Q.isUnscored(q) && !(ans[q.uid] && dayOf(ans[q.uid].t, o.tz) === today));
      for (const [same, test] of [["idea", q => from.concept && q.concept === from.concept], ["subtopic", q => from.sub && q.sub === from.sub]]) {
        const pick = other.filter(test).sort((a, b) => fresh(b) - fresh(a) || when(b) - when(a) || (a.uid < b.uid ? -1 : 1))[0];
        if (pick) return { miss: x.m, from, q: pick, daysAgo: x.ago, same };
      }
    }
    return null;
  }

  /* ---------- the 15-minute sprint ---------- */
  /**
   * About six questions from the topics where the most marks are still to win (marks times what is not yet ready), taken in turn from
   * the three weakest: wrong ones first, then never tried, bigger first. More topics join only if those three run out.
   * @param {{id: string, marks: number, ready?: number}[]} rows @param {object[]} pyqs @param {object} state @param {number} [n]
   * @returns {{qs: object[], topics: string[]}}
   */
  function sprint(rows, pyqs, state, n) {
    const ans = obj(state && state.ans), want = n || 6;
    const ranked = (rows || []).filter(r => r.marks > 0).slice().sort((a, b) => b.marks * (1 - num(b.ready)) - a.marks * (1 - num(a.ready)) || (a.id < b.id ? -1 : 1));
    const rank = q => (S.isWrong(ans[q.uid]) ? 0 : !ans[q.uid] ? 1 : 2);
    const queue = id => (pyqs || []).filter(q => q.topic === id && !Q.isUnscored(q)).sort((a, b) => rank(a) - rank(b) || marksOf(b) - marksOf(a) || (a.uid < b.uid ? -1 : 1));
    const qs = [];
    for (let from = 0; from < ranked.length && qs.length < want; from += 3) {
      const lists = ranked.slice(from, from + 3).map(r => queue(r.id));
      for (let i = 0; qs.length < want && lists.some(l => i < l.length); i++) lists.forEach(l => { if (i < l.length && qs.length < want) qs.push(l[i]); });
    }
    return { qs, topics: Array.from(new Set(qs.map(q => q.topic))) };
  }

  /* ---------- the end of the day ---------- */
  /** the past questions answered wrong while feeling Sure, biggest first */
  const sureButWrong = (state, exam, n) => S.mistakes(state, { exam }).filter(m => m.pyq && m.dangerous).sort((a, b) => b.marks - a.marks || b.t - a.t || (a.uid < b.uid ? -1 : 1)).slice(0, n || 5);
  /** answered right, but the student said Unsure or Guess: not yet secure. Newest first. */
  const rightButUnsure = (state, o) => S.answers(state, o).filter(a => S.isRight(a.rec) && (a.rec.conf === "Unsure" || a.rec.conf === "Guess"));

  /* ---------- what "Next" is worth ---------- */
  /** the marks of a question, and how many different papers have asked its idea */
  function price(q, pyqs) {
    const papers = q.concept ? new Set((pyqs || []).filter(x => x.topic === q.topic && x.concept === q.concept && x.paper).map(x => x.paper)).size : 0;
    return { marks: marksOf(q), papers };
  }
  function priceText(p) {
    const parts = [];
    if (p && p.marks) parts.push(p.marks + (p.marks === 1 ? " mark" : " marks"));
    if (p && p.papers) parts.push("asked in " + p.papers + (p.papers === 1 ? " paper" : " papers"));
    return parts.length ? "Next: " + parts.join(", ") : "Next question";
  }
  /** how close the student is to finishing a question's sub-topic: said only when 1 to 3 are left, or the last one just fell */
  function closure(q, pyqs, state) {
    if (!q.sub) return "";
    const ans = obj(state && state.ans), list = (pyqs || []).filter(x => x.topic === q.topic && x.sub === q.sub && !Q.isUnscored(x));
    const left = list.filter(x => !S.isRight(ans[x.uid])).length;
    if (list.length < 2) return "";
    if (!left) return "Sub-topic finished.";
    return left <= 3 && left < list.length ? left + " left to finish this sub-topic." : "";
  }

  /* ---------- the marks receipt ---------- */
  /**
   * Where a mock's lost marks went. A blank counts as "ran out of time" only when the clock beat the student; a blank left with time to
   * spare, and a wrong answer not marked Sure, count as "didn't know".
   * @param {{no: number, marks: number, got: number, ok: boolean|null, conf?: string}[]} items ok null: not answered
   * @param {{timedOut: boolean}} o
   * @returns {{total: number, got: number, lost: number, lines: {key: "sure"|"unknown"|"time", marks: number, nos: number[]}[]}}
   */
  function receipt(items, o) {
    const lines = ["sure", "unknown", "time"].map(key => ({ key, marks: 0, nos: [] }));
    let total = 0, got = 0;
    (items || []).forEach(it => {
      const marks = Math.max(0, num(it.marks)), had = Math.max(0, Math.min(marks, num(it.got))), lost = marks - had;
      total += marks; got += had;
      if (lost <= 0) return;
      const line = lines[it.ok === null ? (o && o.timedOut ? 2 : 1) : it.conf === "Sure" ? 0 : 1];
      line.marks = Math.round((line.marks + lost) * 100) / 100; line.nos.push(it.no);
    });
    return { total: Math.round(total * 100) / 100, got: Math.round(got * 100) / 100, lost: Math.round((total - got) * 100) / 100, lines };
  }

  /* ---------- what to learn first ---------- */
  /** the topics a topic builds on, the earliest first: the arrows of manifest.conceptMap, and each topic's own `uses` */
  function learnOrder(manifest, id) {
    const topics = (manifest && manifest.topics) || [], has = new Set(topics.map(t => t.id)), before = {};
    const link = (a, b) => { if (has.has(a) && has.has(b) && a !== b) (before[b] = before[b] || new Set()).add(a); };
    ((manifest && manifest.conceptMap && manifest.conceptMap.edges) || []).forEach(e => { if (Array.isArray(e)) link(e[0], e[1]); });
    topics.forEach(t => (t.uses || []).forEach(u => link(u, t.id)));
    const out = [], seen = new Set([id]);
    const walk = x => Array.from(before[x] || []).forEach(p => { if (!seen.has(p)) { seen.add(p); walk(p); out.push(p); } });
    walk(id);
    return out;
  }

  /* the three reasons a student may give a wrong answer, one tap, never guessed */
  const TAGS = [["misread", "Misread"], ["formula", "Forgot formula"], ["rushed", "Rushed"]];

  return { dayOf, hourOf, isNight, pace, paperScores, featuredPaper, comeback, sprint, sureButWrong, rightButUnsure, price, priceText, closure, receipt, learnOrder, TAGS };
});
