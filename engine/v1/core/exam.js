/* The exam-date logic behind the Today page (PR 3.5B). Pure: no DOM, no storage, no clock (every function takes `now`, and the time zone
 * comes in as `tz`, minutes ahead of UTC, so a test in any zone gets the same answer).
 *
 *   clock()      where "now" sits against the exam date: T-n calendar days, hours left, and whether Panic Mode should be shown (inside 48 hours)
 *   dailyPlan()  the T-7 to T-0 plan: what to do on each of the last eight days, from the topics ranked by marks still to win per minute
 *   triage()     "how many hours do you have?": topics ranked by marks per minute, packed into the time given
 *   marksCovered()   the progress framing: how many of the past-paper marks sit in topics that are revised or ready
 *   readiness()  an honest band, "about X ± Y", once there is enough data; nothing before that
 *
 * An undated exam is never an error: clock() says so and every caller degrades (no countdown, no daily plan; triage and readiness work). */
(function (root, factory) {
  "use strict";
  if (typeof module === "object" && module.exports) module.exports = factory();
  else { root.NHEngine = root.NHEngine || {}; root.NHEngine.exam = factory(); }
})(typeof self !== "undefined" ? self : this, function () {
  "use strict";
  const DAY = 864e5, HOUR = 36e5;
  const num = x => (typeof x === "number" && isFinite(x) ? x : 0);
  const round1 = x => Math.round(x * 10) / 10;

  const leap = y => (y % 4 === 0 && y % 100 !== 0) || y % 400 === 0;
  const monthDays = (y, m) => [31, leap(y) ? 29 : 28, 31, 30, 31, 30, 31, 31, 30, 31, 30, 31][m - 1];
  /** a full ISO day "2027-01-10" as {y, m, d}, or null (month-only dates and anything else are not a date to count down to) */
  function parseDay(iso) {
    const m = /^(\d{4})-(\d{2})-(\d{2})$/.exec(String(iso == null ? "" : iso).trim());
    if (!m) return null;
    const y = +m[1], mo = +m[2], d = +m[3];
    return mo >= 1 && mo <= 12 && d >= 1 && d <= monthDays(y, mo) ? { y, m: mo, d } : null;
  }

  /**
   * Where `now` sits against an exam date.
   * @param {string} examDate "YYYY-MM-DD" (or anything else: then the exam is undated) @param {number} now ms @param {number} [tz] minutes ahead of UTC (default 0)
   * @returns {{state: "undated"|"before"|"today"|"past", days: number|null, hoursLeft: number|null, panic: boolean, t: string}}
   *   days: whole calendar days to go (T-n); the exam day itself is 0, a past one is negative. hoursLeft counts to the start of the exam day.
   *   panic: Panic Mode belongs on screen: 48 hours or less to go, through the exam day. t: "T-5", "T-0", "" when undated or past.
   */
  function clock(examDate, now, tz) {
    const p = parseDay(examDate);
    if (!p || typeof now !== "number" || !isFinite(now)) return { state: "undated", days: null, hoursLeft: null, panic: false, t: "" };
    const off = num(tz) * 60000, start = Date.UTC(p.y, p.m - 1, p.d) - off;
    const days = Math.floor(Date.UTC(p.y, p.m - 1, p.d) / DAY) - Math.floor((now + off) / DAY), hoursLeft = (start - now) / HOUR;
    const state = days > 0 ? "before" : days === 0 ? "today" : "past";
    return { state, days, hoursLeft: Math.round(hoursLeft * 10) / 10, panic: days >= 0 && hoursLeft <= 48, t: days >= 0 ? "T-" + days : "" };
  }

  /* ---------- the cost of a topic, and what it is worth ---------- */
  /** minutes to revise a topic: skim the lessons (60% of their reading time) and redo its past marks at 1.5 minutes a mark; never under 15 */
  const topicMinutes = (lessonMins, pastMarks) => Math.max(15, Math.round(0.6 * num(lessonMins) + 1.5 * num(pastMarks)));

  /**
   * One topic's worth: the marks still to win (its past marks times what the student does not yet have, never counting more than 90% as
   * had) and how fast they come: marks per minute.
   * @param {{id: string, name?: string, marks: number, minutes: number, ready?: number}} r ready is 0..1 (default 0)
   */
  function rate(r) {
    const marks = Math.max(0, num(r.marks)), minutes = Math.max(1, num(r.minutes)), ready = Math.min(0.9, Math.max(0, num(r.ready)));
    const gain = marks * (1 - ready);
    return Object.assign({}, r, { marks, minutes, ready, gain: round1(gain), perMinute: Math.round((gain / minutes) * 1000) / 1000 });
  }
  const ranked = rows => rows.map(rate).sort((a, b) => b.perMinute - a.perMinute || b.gain - a.gain || (a.id < b.id ? -1 : a.id > b.id ? 1 : 0));

  /**
   * "How many hours do you have?" Topics ranked by marks per minute (marks still to win, per minute of revision) and packed in that order;
   * a topic that no longer fits is skipped and smaller ones after it still get their chance.
   * @param {{minutes: number, rows: {id: string, name?: string, marks: number, minutes: number, ready?: number}[]}} o
   * @returns {{picked: object[], skipped: object[], usedMinutes: number, leftMinutes: number, totalMarks: number, coveredMarks: number, coveredPct: number, gainMarks: number}}
   */
  function triage(o) {
    const budget = Math.max(0, Math.floor(num(o && o.minutes))), list = ranked((o && o.rows) || []);
    const totalMarks = list.reduce((a, r) => a + r.marks, 0);
    const picked = [], skipped = [];
    let used = 0, covered = 0, gain = 0;
    list.forEach(r => {
      if (used + r.minutes <= budget) {
        picked.push(Object.assign({}, r, { order: picked.length + 1, startMin: used, endMin: used + r.minutes }));
        used += r.minutes; covered += r.marks; gain += r.gain;
      } else skipped.push(r);
    });
    return { picked, skipped, usedMinutes: used, leftMinutes: budget - used, totalMarks, coveredMarks: covered, coveredPct: totalMarks ? Math.round((100 * covered) / totalMarks) : 0, gainMarks: round1(gain) };
  }

  /**
   * Marks-covered framing: a topic counts as covered when the student ticked it Revised or it is at least 70% ready.
   * @param {{marks: number, ready?: number, revised?: boolean}[]} rows @returns {{covered: number, total: number, pct: number, topics: number, coveredTopics: number}}
   */
  function marksCovered(rows) {
    let covered = 0, total = 0, n = 0;
    (rows || []).forEach(r => { const m = Math.max(0, num(r.marks)); total += m; if (r.revised || num(r.ready) >= 0.7) { covered += m; n++; } });
    return { covered, total, pct: total ? Math.round((100 * covered) / total) : 0, topics: (rows || []).length, coveredTopics: n };
  }

  /* ---------- the T-7 to T-0 plan ---------- */
  const THEMES = {
    7: ["Find the gaps", "A first mock shows where you stand. Do not fix anything yet."],
    6: ["Learn the biggest wins", "The topics where each minute earns the most marks."],
    5: ["Learn the biggest wins", "The next topics in the ranking."],
    4: ["Learn, then test yourself", "The last of the big topics, then your mistakes."],
    3: ["A full mock", "Sit it under exam time, then read the pacing review."],
    2: ["Fix and trap-proof", "Redo what the mock got wrong and read the trap sheet. Panic Mode opens today."],
    1: ["Light revision", "Nothing new. Cheat sheet, the one-page sheet, and an early night."],
    0: ["Exam day", "No new content. The checklist, then the paper."]
  };
  /**
   * What to do on day T-`day` (0 to 7). Learning days (T-6, T-5, T-4) share the topics ranked by marks per minute, filled in rank order up
   * to `dayMinutes` each; the other days are fixed shapes. Tasks name a route as {name, params} so the page builds the link.
   * @param {{day: number, topics: {id: string, name?: string, marks: number, minutes: number, ready?: number}[], dayMinutes?: number, mistakes?: number, mocked?: boolean}} o
   * @returns {{day: number, t: string, title: string, why: string, minutes: number, tasks: {id: string, kind: string, label: string, minutes: number, route: {name: string, params?: object}}[]}}
   */
  function dailyPlan(o) {
    const day = Math.max(0, Math.min(7, Math.floor(num(o && o.day)))), th = THEMES[day], per = Math.max(30, num(o && o.dayMinutes) || 150);
    const tasks = [];
    const add = (id, kind, label, minutes, route) => tasks.push({ id: "t" + day + "-" + id, kind, label, minutes, route });
    const mistakes = Math.max(0, num(o && o.mistakes));
    if (day === 7) {
      add("mock", "mock", o && o.mocked ? "Take another mock, a short one, and compare" : "Take a first mock", 40, { name: "mock" });
      add("read", "review", "Read the pacing review and the list of weak topics", 15, { name: "mock" });
    } else if (day >= 4 && day <= 6) {
      /* the whole ranking is placed once, first fit, so a topic lands on one day only; this day shows its own share */
      const slot = ({ 6: 0, 5: 1, 4: 2 })[day], room = [per, per, per], mine = [];
      ranked((o && o.topics) || []).forEach(r => { const i = room.findIndex(x => x >= r.minutes); if (i >= 0) { room[i] -= r.minutes; if (i === slot) mine.push(r); } });
      mine.forEach(r => add("learn-" + r.id, "learn", "Learn " + (r.name || r.id) + " (" + r.marks + " past marks)", r.minutes, { name: "topic", params: { id: r.id } }));
      if (day === 4 && mistakes) add("mistakes", "practice", "Redo your mistakes in a 10-minute drill", 10, { name: "mistakes" });
      if (!tasks.length) add("practice", "practice", "Practice the weakest concept next", 30, { name: "practice" });
    } else if (day === 3) {
      add("mock", "mock", "Sit a full mock under exam time", 90, { name: "mock" });
      add("pacing", "review", "Read the pacing review: where did the time go?", 15, { name: "mock" });
    } else if (day === 2) {
      add("mistakes", "practice", mistakes ? "Redo your " + mistakes + " mistake" + (mistakes === 1 ? "" : "s") : "Practice the weakest concept", 40, { name: mistakes ? "mistakes" : "practice" });
      add("panic", "review", "Go through the trap sheet", 30, { name: "panic" });
    } else if (day === 1) {
      add("cheat", "cheat", "Read the cheat sheet once", 20, { name: "cheat" });
      add("sheet", "print", "Print the one-page last-night sheet", 5, { name: "sheet" });
      add("panic", "review", "Open the 24-hours-to-go plan and stop at the checklist", 30, { name: "panic" });
    } else {
      add("panic", "checklist", "Run the exam-day checklist", 45, { name: "panic" });
    }
    return { day, t: "T-" + day, title: th[0], why: th[1], minutes: tasks.reduce((a, t) => a + t.minutes, 0), tasks };
  }

  /* ---------- an honest readiness band ---------- */
  const MIN_ANSWERS = 20, MIN_SHARE = 0.5;
  /**
   * What the student's past-question answers say about the marks they can expect, with the doubt left in. Each topic's right-rate gets a
   * Beta posterior (a flat prior: a topic with no answers counts as 50% with a wide band); the topics are weighted by their share of the
   * past marks and the variances add. The band is 90% (1.645 standard deviations). Nothing is returned until there are at least 20
   * scored answers that cover at least half of the past marks: before that a number would only be noise.
   * @param {{topics: {id: string, marks: number, answered: number, right: number}[]}} o
   * @returns {{enough: boolean, answered: number, pct: number, plusMinus: number, low: number, high: number, text: string, need: string}}
   */
  function readiness(o) {
    const topics = ((o && o.topics) || []).map(t => ({ marks: Math.max(0, num(t.marks)), n: Math.max(0, Math.floor(num(t.answered))), r: Math.max(0, Math.min(Math.floor(num(t.answered)), Math.floor(num(t.right)))) }));
    const total = topics.reduce((a, t) => a + t.marks, 0), answered = topics.reduce((a, t) => a + t.n, 0);
    const seen = topics.filter(t => t.n > 0).reduce((a, t) => a + t.marks, 0), share = total ? seen / total : 0;
    const out = { enough: false, answered, pct: 0, plusMinus: 0, low: 0, high: 0, text: "", need: "" };
    if (!total || answered < MIN_ANSWERS || share < MIN_SHARE) {
      const parts = [];
      if (answered < MIN_ANSWERS) parts.push((MIN_ANSWERS - answered) + " more answered question" + (MIN_ANSWERS - answered === 1 ? "" : "s"));
      if (total && share < MIN_SHARE) parts.push("answers in topics that carry at least half the past marks (now " + Math.round(share * 100) + "%)");
      out.need = parts.length ? "Needs " + parts.join(", and ") + " before a number means anything." : "Nothing to measure yet.";
      return out;
    }
    let mean = 0, variance = 0;
    topics.forEach(t => {
      const a = t.r + 1, b = t.n - t.r + 1, w = t.marks / total;
      mean += w * (a / (a + b));
      variance += w * w * ((a * b) / ((a + b) * (a + b) * (a + b + 1)));
    });
    const pct = Math.round(mean * 100), pm = Math.max(1, Math.round(1.645 * Math.sqrt(variance) * 100));
    return Object.assign(out, { enough: true, pct, plusMinus: pm, low: Math.max(0, pct - pm), high: Math.min(100, pct + pm), text: "about " + pct + "% ± " + pm });
  }

  return { parseDay, clock, topicMinutes, rate, ranked, triage, marksCovered, dailyPlan, readiness, MIN_ANSWERS, MIN_SHARE, THEMES };
});
