/* Selectors: what a page shows, worked out from the saved state and the subject's data. Pure: no DOM, no storage, no clock
 * (every function that needs the time takes `now`). Surfaces read the store only through these, so a rule such as "what counts as a
 * mistake" lives in one place and is tested once.
 *
 * Progress isolation (glossary): a past question's answer belongs to one exam through its uid prefix, so exam filters apply to those only;
 * checks, practice questions and so the mistakes made on them are shared by every exam.
 *
 * Mistakes are DERIVED, never stored (ADR 0002, decision 3): a mistake is an answer record whose latest attempt was wrong. Nothing here
 * reads or writes a legacy `mistakes[]` or `events[]` list, and the v1 store has none. A question answered right on a later
 * attempt stops being a mistake; a wrong first try inside the second-try rule is logged once (core/quiz.js) and stays one until then.
 *
 * Shapes read here:
 *   state    core/store.js: ans[uid] = {n, ok, conf, t, exam, topic, concept, pyq, marks, unscored, ...}, read, flash, steps, bkt, prefs
 *   counts   {exams: {<exam>: {pyqs, marks, papers[], topics: {<id>: {pyqs, marks, subs, papers}}}}}   (generated, M-2.3)
 *   toc      {<topicId>: {sections: [{id, title, checks, concepts[]}], concepts: {<cid>: {name, sub, marks: {<exam>: n}}}, flash, test, practice}}
 *   manifest M-2.3: exams {<key>: {label, status, weeks[], examDate}}, topics [{id, weeks[], status, ...}] */
(function (root, factory) {
  "use strict";
  if (typeof module === "object" && module.exports) module.exports = factory(n => require("./" + n + ".js"));
  else { root.NHEngine = root.NHEngine || {}; root.NHEngine.select = factory(n => root.NHEngine[n]); }
})(typeof self !== "undefined" ? self : this, function (dep) {
  "use strict";
  const adapt = dep("adapt"), quiz = dep("quiz");
  const DAY = 864e5;
  const own = (o, k) => !!o && Object.prototype.hasOwnProperty.call(o, k);
  const obj = x => (x && typeof x === "object" && !Array.isArray(x) ? x : {});
  const num = x => (typeof x === "number" && isFinite(x) ? x : 0);
  const pct = (a, b) => (b > 0 ? Math.round((100 * a) / b) : 0);

  /* ---------- exams and topics ---------- */
  /** the exams a student can open: ready or in progress. Planned ones are listed too, but flagged, so a switcher never has a dead link. */
  function examList(manifest) {
    const ex = obj(manifest && manifest.exams);
    /* in the order a term meets them, however the page listed them; any other exam follows */
    const at = k => (["q1", "q2", "et"].indexOf(k) + 4) % 4;
    return Object.keys(ex).sort((a, b) => at(a) - at(b)).map(k => ({ key: k, label: ex[k].label || k, status: ex[k].status || "planned", open: ex[k].status === "ready" || ex[k].status === "in-progress", examDate: ex[k].examDate || "" }));
  }
  /** the topics an exam covers: those with a week inside the exam's weeks ("all" is every topic). An exam with no weeks listed (a
   * course with no week map) covers the topics that have a question pack for it. */
  function examTopics(manifest, exam) {
    const topics = (manifest && manifest.topics) || [], info = obj(manifest && manifest.exams)[exam];
    if (exam === "all" || !info) return topics.slice();
    const W = info.weeks || [];
    if (!W.length) return topics.filter(t => !!(t.packs && t.packs[exam] && t.packs[exam].length));
    return topics.filter(t => (t.weeks || []).some(w => W.indexOf(w) >= 0));
  }
  const isReady = t => !!t && t.status === "ready";
  /** the exam a record belongs to: its own field, else the prefix of its uid ("et:123" -> "et") */
  const examOf = (uid, rec) => (rec && rec.exam) || (String(uid).indexOf(":") > 0 ? String(uid).split(":")[0] : null);
  /* a past question belongs to one exam (progress isolation, Q6); a check or practice question belongs to the topic and is shared by all */
  const isPyqRec = (uid, rec) => !!rec && (rec.pyq === true || (rec.pyq === undefined && examOf(uid, rec) != null));
  const inExam = (uid, rec, exam) => !exam || exam === "all" || !isPyqRec(uid, rec) || examOf(uid, rec) === exam;

  /* ---------- answers and mistakes ---------- */
  /** a wrong latest attempt. An entry written by the legacy shape (last: 0, no ok) counts the same way. */
  const isWrong = r => !!r && !r.unscored && (r.ok === false || (r.ok === undefined && r.last === 0));
  const isRight = r => !!r && !r.unscored && (r.ok === true || (r.ok === undefined && r.last === 1));

  /** a past question like this one, to try straight after it: the same concept (pattern) before the same sub-topic, and among those one
   * never tried before one got wrong before one got right. null when nothing in the list is alike. `seen`: uids already in this chain */
  function similar(list, q, state, seen) {
    const skip = new Set([q.uid].concat(seen || [])), ans = (state && state.ans) || {};
    const alike = x => (q.concept && x.concept === q.concept ? 2 : q.sub && x.sub === q.sub ? 1 : 0);
    const fresh = x => (!ans[x.uid] ? 2 : isWrong(ans[x.uid]) ? 1 : 0);
    return (list || []).filter(x => x && x.uid && !skip.has(x.uid) && alike(x) > 0 && !quiz.isUnscored(x)).sort((a, b) => alike(b) - alike(a) || fresh(b) - fresh(a))[0] || null;
  }

  /** @returns {{uid: string, rec: object}[]} answer records for one exam (or "all"), optionally one topic, newest first */
  function answers(state, o) {
    o = o || {};
    return Object.keys(obj(state && state.ans)).map(uid => ({ uid, rec: state.ans[uid] }))
      .filter(a => inExam(a.uid, a.rec, o.exam) && (!o.topic || a.rec.topic === o.topic) && (o.pyq == null || isPyqRec(a.uid, a.rec) === o.pyq))
      .sort((a, b) => num(b.rec.t) - num(a.rec.t) || (a.uid < b.uid ? -1 : 1));
  }
  /**
   * The mistakes of one exam, derived from the answer records. Wrong and sure is flagged as a misconception (M-2.5).
   * @param {object} state @param {{exam?: string, topic?: string, conceptOf?: function(string, object): string|null}} [o]
   *   conceptOf resolves a question's current concept id when a saved record holds a stale one.
   * @returns {{uid: string, exam: string|null, topic: string|null, concept: string|null, n: number, t: number, conf: string, dangerous: boolean, pyq: boolean, marks: number, resp: *}[]}
   */
  function mistakes(state, o) {
    const resolve = o && typeof o.conceptOf === "function" ? o.conceptOf : null;
    return answers(state, o).filter(a => isWrong(a.rec)).map(a => {
      const r = a.rec;
      const concept = (resolve && resolve(a.uid, r)) || r.concept || null;
      return { uid: a.uid, exam: examOf(a.uid, r), topic: r.topic || null, concept, n: num(r.n), t: num(r.t), conf: r.conf || "none", dangerous: r.conf === "Sure", pyq: isPyqRec(a.uid, r), marks: num(r.marks), resp: r.resp };
    });
  }
  const mistakeCount = (state, o) => mistakes(state, o).length;

  /* ---------- the pattern ledger, calibration and drills (Mistakes) ---------- */
  /**
   * Mistakes grouped by pattern: the concept a question tests (topic + concept). Most mistakes first, wrong-while-sure breaking ties,
   * so the first three rows are the three weakest patterns. Derived from mistakes() only (ADR 0002): nothing is stored.
   * @param {object} state @param {{exam?: string, topic?: string}} [o]
   * @returns {{key: string, topic: string|null, concept: string|null, count: number, sure: number, marks: number, uids: string[]}[]}
   */
  function patternLedger(state, o) {
    const by = {};
    mistakes(state, o).forEach(m => {
      const k = (m.topic || "") + ":" + (m.concept || "");
      const g = by[k] = by[k] || { key: k, topic: m.topic, concept: m.concept, count: 0, sure: 0, marks: 0, uids: [] };
      g.count++; g.marks += m.marks; g.uids.push(m.uid);
      if (m.dangerous) g.sure++;
    });
    return Object.keys(by).map(k => by[k]).sort((a, b) => b.count - a.count || b.sure - a.sure || (a.key < b.key ? -1 : 1));
  }
  /**
   * How right the student is at each confidence: "when you say Sure, you're right X%". Only scored answers that carry a confidence count.
   * @returns {{Sure: {n: number, right: number, pct: number}, Unsure: object, Guess: object, enough: boolean, line: string}} enough: at least 5 Sure answers
   */
  function calibration(state, o) {
    const out = { Sure: { n: 0, right: 0, pct: 0 }, Unsure: { n: 0, right: 0, pct: 0 }, Guess: { n: 0, right: 0, pct: 0 } };
    answers(state, o).forEach(a => {
      const c = out[a.rec.conf];
      if (!c || a.rec.unscored || (!isRight(a.rec) && !isWrong(a.rec))) return;
      c.n++; if (isRight(a.rec)) c.right++;
    });
    Object.keys(out).forEach(k => { out[k].pct = pct(out[k].right, out[k].n); });
    out.enough = out.Sure.n >= 5;
    out.line = out.enough ? "When you say Sure, you're right " + out.Sure.pct + "% of the time (" + out.Sure.right + " of " + out.Sure.n + ")." : "Answer " + (5 - out.Sure.n) + " more question" + (5 - out.Sure.n === 1 ? "" : "s") + " marked Sure to see how far to trust that feeling.";
    return out;
  }
  /** a round-robin over groups, so no two neighbours share a group while another group still has items (interleaved practice). Stable. */
  function interleave(items, groupOf) {
    const groups = [], idx = {};
    (items || []).forEach(x => { const g = String(groupOf(x)); if (idx[g] == null) { idx[g] = groups.length; groups.push([]); } groups[idx[g]].push(x); });
    const out = [];
    for (let i = 0; out.length < (items || []).length; i++) groups.forEach(g => { if (i < g.length) out.push(g[i]); });
    return out;
  }
  /**
   * The questions of a timed drill: interleaved by concept, then cut to the time. A question costs its own `seconds`, else 90 seconds a mark
   * (at least one mark). The first question is always kept so a short budget still gives a drill.
   * @param {object[]} qs @param {number} budgetSeconds @returns {{qs: object[], seconds: number}}
   */
  function drillPlan(qs, budgetSeconds) {
    const cost = q => Math.max(30, +q.seconds || 90 * Math.max(1, +q.marks || 1));
    const out = [];
    let used = 0;
    interleave(qs, q => (q.topic || "") + ":" + (q.concept || "")).forEach(q => { if (!out.length || used + cost(q) <= budgetSeconds) { out.push(q); used += cost(q); } });
    return { qs: out, seconds: used };
  }

  /** the whole-exam numbers on the home strip */
  function stats(state, exam) {
    const a = answers(state, { exam }).filter(x => !x.rec.unscored);
    const right = a.filter(x => isRight(x.rec)).length;
    return { answered: a.length, correct: right, accuracy: pct(right, a.length), mistakes: a.filter(x => isWrong(x.rec)).length };
  }

  /* ---------- progress ---------- */
  const readKey = (topic, section) => topic + ":" + section;
  const testKey = topic => "test:" + topic;

  /** what one right answer is worth as evidence of knowing it: a guess that landed counts half */
  const sureness = r => (CONF[r.conf] != null ? CONF[r.conf] : 1);
  /**
   * How ready a topic is, and what that is made of (M-2.6: the ring says what it is made of). Readiness is what the answers show, not
   * what was clicked: past questions count as accuracy (a guess half) times how much of the topic has been tried (60% of its past
   * questions, at least 3, is enough to trust it), checks and the topic test count what was right, and reading counts a little.
   * A part with nothing to measure (a topic with no past questions, say) is left out and the others share its weight.
   * @returns {{pct: number, parts: {key: string, label: string, done: number, total: number, weight: number, score: number}[], lessons: {done: number, total: number}}}
   */
  function topicProgress(state, topicId, o) {
    o = o || {};
    const toc = obj(obj(o.toc)[topicId]), secs = toc.sections || [], exam = o.exam || "all";
    const byExam = obj(obj(o.counts).exams), countFor = e => num(obj(obj(obj(byExam[e]).topics)[topicId]).pyqs);
    const readN = secs.filter(s => own(obj(state && state.read), readKey(topicId, s.id))).length;
    const checksTotal = secs.reduce((a, s) => a + num(s.checks), 0);
    const mine = answers(state, { exam, topic: topicId });
    const checksRight = mine.filter(a => !isPyqRec(a.uid, a.rec) && isRight(a.rec)).length;
    const pyqTotal = exam === "all" ? Object.keys(byExam).reduce((sum, e) => sum + countFor(e), 0) : countFor(exam);
    const tried = mine.filter(a => isPyqRec(a.uid, a.rec) && (isRight(a.rec) || isWrong(a.rec)));
    const right = tried.filter(a => isRight(a.rec)), enough = Math.min(pyqTotal, Math.max(3, Math.ceil(pyqTotal * 0.6)));
    const mastery = tried.length && enough ? (right.reduce((a, x) => a + sureness(x.rec), 0) / tried.length) * Math.min(1, tried.length / enough) : 0;
    const t = obj(obj(state && state.steps)[testKey(topicId)]);
    const part = (key, label, done, total, weight, score) => ({ key, label, done: Math.min(done, total), total, weight, score: score == null ? Math.min(done, total) / total : score });
    const parts = [
      part("lessons", "lessons read", readN, secs.length, 0.1),
      part("checks", "checks right", checksRight, checksTotal, 0.15),
      part("pyqs", "past questions right", right.length, pyqTotal, 0.55, mastery),
      part("test", "topic test", Math.round(num(t.best)), num(toc.test) > 0 ? 100 : 0, 0.2)
    ].filter(p => p.total > 0);
    const w = parts.reduce((a, p) => a + p.weight, 0);
    const score = w ? parts.reduce((a, p) => a + (p.weight / w) * p.score, 0) : 0;
    return { pct: Math.round(100 * score), parts, lessons: { done: readN, total: secs.length } };
  }

  /* ---------- the adaptive "what next" ---------- */
  /** every concept of the exam's topics with the marks the exam puts on it: [{key: "<topic>:<concept>", topic, concept, name, marks}] */
  function conceptRows(manifest, toc, exam) {
    const out = [];
    examTopics(manifest, exam).forEach(m => {
      const c = obj(obj(toc)[m.id]).concepts;
      Object.keys(obj(c)).forEach(k => {
        const marks = exam === "all" ? Object.keys(obj(c[k].marks)).reduce((s, e) => s + num(c[k].marks[e]), 0) : num(obj(c[k].marks)[exam]);
        out.push({ key: m.id + ":" + k, topic: m.id, concept: k, name: c[k].name || k, sub: c[k].sub || null, marks });
      });
    });
    return out;
  }
  /** the concepts with the most expected marks at risk right now, most first. @returns {{key: string, topic: string, concept: string, name: string, risk: number}[]} */
  function weakConcepts(state, rows, now, limit) {
    return rows.map(r => ({ key: r.key, topic: r.topic, concept: r.concept, name: r.name, risk: adapt.atRisk(obj(state && state.bkt)[r.key], r.marks, now) }))
      .filter(r => r.risk > 0).sort((a, b) => b.risk - a.risk || (a.key < b.key ? -1 : 1)).slice(0, limit || 5);
  }

  /* ---------- papers ---------- */
  const MONTHS = { jan: 1, feb: 2, mar: 3, apr: 4, may: 5, jun: 6, jul: 7, aug: 8, sep: 9, oct: 10, nov: 11, dec: 12 };
  /**
   * A sortable number for a paper: an ISO date ("2026-09-13", or "2022-08" when the day is missing) or a label such as
   * "2025 Aug 03", "13 Sep 2026" or "2023 Aug". NaN when nothing in it can be read as a date.
   */
  function paperTime(p) {
    const s = String(p == null ? "" : p).trim();
    let m = /^(\d{4})-(\d{2})(?:-(\d{2}))?/.exec(s);
    if (m) return Date.UTC(+m[1], +m[2] - 1, +(m[3] || 1));
    m = /^(\d{4})\s+([A-Za-z]{3})[a-z]*\.?(?:\s+(\d{1,2}))?/.exec(s);
    if (m && MONTHS[m[2].toLowerCase()]) return Date.UTC(+m[1], MONTHS[m[2].toLowerCase()] - 1, +(m[3] || 1));
    m = /^(\d{1,2})\s+([A-Za-z]{3})[a-z]*\.?\s+(\d{4})/.exec(s);
    if (m && MONTHS[m[2].toLowerCase()]) return Date.UTC(+m[3], MONTHS[m[2].toLowerCase()] - 1, +m[1]);
    return NaN;
  }
  /** the papers behind a list of questions, newest first: [{paper, time, n, marks}]. A paper with no readable date sorts last, by name. */
  function papersOf(pyqs) {
    const by = {};
    (pyqs || []).forEach(q => {
      const p = q.paper || "unknown";
      if (!by[p]) { const fromDate = paperTime(q.date); by[p] = { paper: p, time: isNaN(fromDate) ? paperTime(p) : fromDate, n: 0, marks: 0 }; }
      const e = by[p];
      e.n++; e.marks += num(q.marks);
    });
    return Object.keys(by).map(k => by[k]).sort((a, b) => {
      const an = isNaN(a.time), bn = isNaN(b.time);
      return an !== bn ? (an ? 1 : -1) : an ? (a.paper < b.paper ? -1 : 1) : b.time - a.time;
    });
  }

  /* ---------- Panic Mode ---------- */
  /**
   * Topics by past-question marks, and the first ones that together reach `share` (80%) of all marks (M-2.8).
   * @param {{id: string, marks: number, pyqs: number}[]} rows @returns {{rows: object[], total: number, cut: number, run: number}}
   */
  function panicRanking(rows, share) {
    const list = rows.slice().sort((a, b) => b.marks - a.marks || (a.id < b.id ? -1 : 1));
    const total = list.reduce((a, r) => a + r.marks, 0), want = (share == null ? 0.8 : share) * total;
    let run = 0, cut = 0;
    while (cut < list.length && run < want) { run += list[cut].marks; cut++; }
    return { rows: list, total, cut, run };
  }

  /* ---------- PYQ Proof ---------- */
  const GUESS = { MCQ: 0.25, MSQ: 0.1 };
  const CARRY = { direct: 1, twist: 0.85, multi: 0.75, new: 0.6 };
  const CONF = { Sure: 1, none: 1, Unsure: 0.8, Guess: 0.5 };
  /**
   * How many marks the student's present knowledge would have earned on the latest paper (M-2.8): per question, a guess value for its
   * type plus the rest of the marks times a carry-over by category times what the student knows of the matched earlier questions
   * (else of the topic). A right answer counts by confidence (Sure 1, Unsure 0.8, Guess 0.5); a check counts half towards a topic.
   * Answers to the latest paper itself never count. `low` and `high` are an 80% range that treats each question as earned or not.
   * @param {{items: {latestId: string, priorIds: ({id: string}|string)[], topicId: string, cat: string, marks: number}[]}} backtest
   * @param {object} state @param {Object<string, {type?: string}>} [latestById] the latest paper's questions, for their type
   * @returns {{marks: number, total: number, low: number, high: number, evidence: number, items: {latestId: string, cat: string, marks: number, expected: number}[]}}
   *   evidence: how many questions had an answered match or answers in their topic
   */
  function proofEstimate(backtest, state, latestById) {
    const items = (backtest && backtest.items) || [], all = obj(state && state.ans);
    const bare = k => k.slice(k.indexOf(":") + 1), latest = new Set(items.map(it => String(it.latestId)));
    const keys = Object.keys(all).filter(k => !latest.has(bare(k))), ans = {};
    keys.forEach(k => { ans[bare(k)] = all[k]; });
    const of = id => ans[bare(String(id))];
    const topicRecs = topic => keys.map(k => all[k]).filter(r => r.topic === topic && !r.unscored);
    let total = 0, got = 0, spread = 0, evidence = 0;
    const out = items.map(it => {
      const priors = (it.priorIds || []).map(p => (typeof p === "object" ? p.id : p));
      const seen = priors.map(of).filter(Boolean), mine = seen.length ? [] : topicRecs(it.topicId);
      const k = seen.length ? Math.max.apply(null, priors.map(id => { const r = of(id); return r && isRight(r) ? sureness(r) : 0; }))
        : priors.length || !mine.length ? 0 : mine.reduce((a, r) => a + (isRight(r) ? sureness(r) * (r.pyq ? 1 : 0.5) : 0), 0) / mine.length;
      if (seen.length || mine.length) evidence++;
      const type = latestById && latestById[it.latestId] && latestById[it.latestId].type;
      const g = GUESS[type] != null ? GUESS[type] : 0.05, marks = num(it.marks);
      const carry = own(CARRY, it.cat) ? CARRY[it.cat] : CARRY.new;
      const p = g + (1 - g) * carry * k, expected = Math.round(marks * p * 100) / 100;
      total += marks; got += expected; spread += marks * marks * p * (1 - p);
      return { latestId: it.latestId, cat: it.cat, marks, expected };
    });
    const half = 1.28 * Math.sqrt(spread);
    return { marks: Math.round(got * 10) / 10, total, low: Math.max(0, Math.floor(got - half)), high: Math.min(total, Math.ceil(got + half)), evidence, items: out };
  }


  /* ---------- practice and mock ---------- */
  /**
   * The next practice question (M-2.5): the concept with the most expected marks at risk for the exam, a question of the stage the
   * student is at (single skill and two skills: the lesson's own practice items; from the PYQ stage on: past questions, the weak twist
   * first), an unseen one before a seen one, then the one answered longest ago. Deterministic: no clock, no random numbers.
   * @param {object} state @param {object[]} pool questions with topic, concept, uid (and exam, for past questions)
   * @param {{key: string, marks: number}[]} rows from conceptRows() @param {number} now @param {{exclude?: string[]}} [o]
   * @returns {{q: object, key: string, stage: string, repair: boolean}|null}
   */
  function pickPractice(state, pool, rows, now, o) {
    const by = {};
    pool.forEach(q => { if (q.topic && q.concept && !quiz.isUnscored(q)) (by[q.topic + ":" + q.concept] = by[q.topic + ":" + q.concept] || []).push(q); });
    const cands = rows.filter(r => by[r.key]).map(r => ({ key: r.key, marks: Math.max(1, r.marks) }));
    const bkt = obj(state && state.bkt), ans = obj(state && state.ans);
    const pickIt = ex => adapt.pickConcept(cands, bkt, now, ex);
    const c = pickIt((o && o.exclude) || []) || pickIt([]);
    if (!c) return null;
    const rec = bkt[c.key], stage = adapt.stageFor(rec), pyqStage = adapt.STAGES.indexOf(stage) >= adapt.STAGES.indexOf("pyq");
    let list = by[c.key];
    const want = list.filter(q => !!q.exam === pyqStage);
    if (want.length) list = want;
    const [topic, concept] = [list[0].topic, list[0].concept], twist = adapt.weakTwist(state && state.tw, topic, concept, now);
    list = adapt.preferTwist(list, twist, stage, ans) || list;
    const seenAt = q => (ans[q.uid] ? num(ans[q.uid].t) || 1 : 0), wrong = q => (ans[q.uid] && isWrong(ans[q.uid]) ? 0 : 1);
    list = list.slice().sort((a, b) => seenAt(a) - seenAt(b) || wrong(a) - wrong(b) || (a.uid < b.uid ? -1 : a.uid > b.uid ? 1 : 0));
    return { q: list[0], key: c.key, stage, repair: adapt.ruleOf3(rec) === "repair" };
  }
  /**
   * n questions for a timed mock: each topic gets a share of n in proportion to its marks in the pool (largest remainder), and the
   * questions inside a topic are picked by a seeded shuffle. A flagged question with no key is left out. Same seed, same paper.
   * @param {object[]} pool @param {number} n @param {string|number} seed @returns {object[]}
   */
  function sampleMock(pool, n, seed) {
    const usable = pool.filter(q => !quiz.isUnscored(q)), by = {};
    usable.forEach(q => { (by[q.topic || ""] = by[q.topic || ""] || []).push(q); });
    const keys = Object.keys(by).sort(), weight = k => by[k].reduce((a, q) => a + (+q.marks || 1), 0), total = keys.reduce((a, k) => a + weight(k), 0);
    n = Math.min(n, usable.length);
    if (!n) return [];
    const quota = {}, rem = [];
    let used = 0;
    keys.forEach(k => { const exact = (n * weight(k)) / total, base = Math.min(by[k].length, Math.floor(exact)); quota[k] = base; used += base; rem.push({ k, frac: exact - Math.floor(exact) }); });
    rem.sort((a, b) => b.frac - a.frac || (a.k < b.k ? -1 : 1));
    for (let guard = 0; used < n && guard < 4 * keys.length + n; guard++) { const r = rem[guard % rem.length]; if (quota[r.k] < by[r.k].length) { quota[r.k]++; used++; } }
    const picked = [];
    keys.forEach(k => { quiz.shuffleOrder(by[k].length, seed + "|" + k).slice(0, quota[k]).forEach(i => picked.push(by[k][i])); });
    return quiz.shuffleOrder(picked.length, seed + "|order").map(i => picked[i]);
  }


  /* ---------- question ids ---------- */
  /**
   * A question ready to be answered and saved: its topic, and a uid to save it under. A past question already has one ("<exam>:<bankId>");
   * a check, practice or test item gets "<prefix>:<topic>:<id>", and that is shared by every exam (isPyqRec).
   * @param {object} q @param {string} topicId @param {string} [prefix] "chk" (default) or "test"
   */
  const prep = (q, topicId, prefix) => Object.assign({}, q, { topic: q.topic || topicId || null, uid: q.uid || (prefix || "chk") + ":" + (topicId || "x") + ":" + q.id });
  /** the parts of a check or test uid: {prefix, topic, id}; null for a past question's uid */
  function parseUid(uid) {
    const m = /^(chk|test):([^:]+):(.+)$/.exec(String(uid));
    return m ? { prefix: m[1], topic: m[2], id: m[3] } : null;
  }

  /* ---------- flashcards ---------- */
  const BOX_DAYS = [0, 1, 2, 4, 8, 16];
  /** a card is due when it has never been seen, or its box's wait has passed. state.flash[id] = {box, t}. */
  function isDue(rec, now) { return !rec || !rec.box || num(now) - num(rec.t) >= BOX_DAYS[Math.min(rec.box, BOX_DAYS.length - 1)] * DAY; }
  /** the box after an answer: right moves up one (to 5), wrong goes back to 1 */
  const nextBox = (rec, ok) => (ok ? Math.min(5, ((rec && rec.box) || 0) + 1) : 1);

  /* ---------- search ---------- */
  /**
   * A small ranked search over entries [{kind, title, text, href}]: every word must appear; a title hit beats a text hit.
   * @returns {object[]} the entries, best first, at most `limit`
   */
  function search(entries, query, limit) {
    const words = String(query == null ? "" : query).toLowerCase().split(/\s+/).filter(Boolean);
    if (!words.length) return [];
    const out = [];
    entries.forEach((e, i) => {
      const title = String(e.title || "").toLowerCase(), text = String(e.text || "").toLowerCase();
      if (!words.every(w => title.indexOf(w) >= 0 || text.indexOf(w) >= 0)) return;
      const score = words.reduce((a, w) => a + (title.indexOf(w) >= 0 ? 3 : 0) + (title === w ? 2 : 0) + (title.indexOf(w) === 0 ? 1 : 0) + 1, 0);
      out.push({ e, score, i });
    });
    return out.sort((a, b) => b.score - a.score || a.i - b.i).slice(0, limit || 30).map(x => x.e);
  }

  /* ---------- exam countdown ---------- */
  /** whole days from `now` to an ISO date, or null (no date, a bad one, or already past) */
  function daysLeft(examDate, now) {
    const t = paperTime(examDate);
    if (isNaN(t) || typeof now !== "number") return null;
    const startOfDay = Math.floor(now / DAY) * DAY, d = Math.ceil((t - startOfDay) / DAY);
    return d >= 0 ? d : null;
  }

  return { examList, examTopics, isReady, examOf, isPyqRec, isWrong, isRight, similar, answers, mistakes, mistakeCount, patternLedger, calibration, interleave, drillPlan, stats, readKey, testKey, topicProgress, conceptRows, weakConcepts, paperTime, prep, parseUid, papersOf, pickPractice, sampleMock, panicRanking, proofEstimate, BOX_DAYS, isDue, nextBox, search, daysLeft, pct };
});
