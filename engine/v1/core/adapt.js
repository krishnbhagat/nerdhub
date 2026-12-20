/* Adaptive model: Bayesian knowledge tracing plus a forgetting half-life per concept, and weak-twist tracking.
 * Pure functions, no DOM, no clock (every function takes `now`). Ported from the reference engine (spec Q3);
 * the numbers are the same, so a student's saved records mean the same thing in both. Tested by tests/adapt.test.js. */
(function (root, factory) {
  "use strict";
  if (typeof module === "object" && module.exports) module.exports = factory();
  else { root.NHEngine = root.NHEngine || {}; root.NHEngine.adapt = factory(); }
})(typeof self !== "undefined" ? self : this, function () {
  "use strict";
  const P = { init: 0.2, learn: 0.15, slip: 0.1, guess: 0.25, halfDays: 4, minHalf: 1, maxHalf: 45 };
  const DAY = 864e5;
  const STAGES = ["single", "double", "pyq", "variation", "timed"];
  const TWISTS = ["FLIP", "REVERSE", "BOUNDARY", "REP-SHIFT"];
  const LABELS = { single: "Beginner", double: "Intermediate", pyq: "Advanced", variation: "Advanced", timed: "Exam level" };

  const clock = now => (typeof now === "number" && isFinite(now) ? now : 0);

  /** knowledge now, after forgetting since the last update. It decays toward the prior and never below it. */
  function recall(rec, now) {
    if (!rec) return P.init;
    now = clock(now);
    const dt = Math.max(0, (now - (rec.t || now)) / DAY), h = rec.h || P.halfDays;
    return P.init + (rec.p - P.init) * Math.pow(0.5, dt / h);
  }

  /** One observation. conf: "Sure" | "Unsure" | "Guess" | "none". Returns a new record; the input is not changed. */
  function update(rec, ok, conf, now) {
    now = clock(now);
    const p = recall(rec, now);
    let slip = P.slip, guess = P.guess;
    if (ok && conf === "Guess") guess = 0.6;            /* a guessed right answer says little */
    else if (ok && conf === "Unsure") guess = 0.4;
    if (!ok && conf === "Sure") slip = 0.03;            /* wrong and sure: strong evidence of a misconception */
    const post = ok ? p * (1 - slip) / (p * (1 - slip) + (1 - p) * guess) : p * slip / (p * slip + (1 - p) * (1 - guess));
    const next = post + (1 - post) * P.learn;
    let h = (rec && rec.h) || P.halfDays;
    h = ok && conf === "Sure" ? Math.min(P.maxHalf, h * 1.8) : ok ? Math.min(P.maxHalf, h * 1.2) : Math.max(P.minHalf, h * 0.5);
    let streak = rec ? rec.streak || 0 : 0, miss = rec ? rec.miss || 0 : 0;
    if (ok && conf === "Sure") { streak++; miss = 0; } else if (!ok) { miss++; streak = 0; } else streak = 0;
    return { p: next, h, t: now, n: ((rec && rec.n) || 0) + 1, streak, miss };
  }

  /** expected marks at risk for one concept = the marks the active exam puts on it x the chance of not knowing it now */
  const atRisk = (rec, marks, now) => marks * (1 - recall(rec, now));

  /** rule of 3: three misses in a row -> "repair" first; three secure wins in a row -> "combine" into a harder question */
  function ruleOf3(rec) {
    if (!rec) return null;
    if ((rec.miss || 0) >= 3) return "repair";
    if ((rec.streak || 0) >= 3) return "combine";
    return null;
  }

  /** The concept with the most expected marks at risk. concepts: [{key, marks}], state: {key: rec}. A tie keeps the earlier one. */
  function pickConcept(concepts, state, now, exclude) {
    let best = null, bv = -1;
    (concepts || []).forEach(c => {
      if (exclude && exclude.indexOf(c.key) >= 0) return;
      const v = atRisk((state || {})[c.key], c.marks, now);
      if (v > bv + 1e-12) { bv = v; best = c; }
    });
    return best ? { key: best.key, risk: bv } : null;
  }

  /** the practice stage inside a concept: single skill -> two skills -> full PYQ -> unfamiliar variation -> timed mixed */
  function stageFor(rec) {
    const n = rec ? rec.n || 0 : 0, p = rec ? rec.p : 0;
    if (n === 0 || p < 0.35) return "single";
    if (p < 0.5) return "double";
    if (p < 0.75) return "pyq";
    if (p < 0.9) return "variation";
    return "timed";
  }

  /* weak twists: one record per "<topic>:<concept>:<TWIST>". A right answer recovers one miss; old misses fade like recall does. */
  function twistUpdate(rec, ok, now) {
    const miss = (rec && rec.miss) || 0;
    return { n: ((rec && rec.n) || 0) + 1, miss: ok ? Math.max(0, miss - 1) : miss + 1, t: clock(now) };
  }
  function twistWeight(rec, now) {
    if (!rec || !rec.miss) return 0;
    return rec.miss * Math.pow(0.5, Math.max(0, (clock(now) - (rec.t || clock(now))) / DAY) / P.halfDays);
  }
  function weakTwist(tw, topic, concept, now) {
    let best = null, bv = 0.05;
    TWISTS.forEach(k => { const v = twistWeight((tw || {})[topic + ":" + concept + ":" + k], now); if (v > bv) { bv = v; best = k; } });
    return best;
  }
  /** from the PYQ stage on, an unseen question with the weak twist comes first; null when there is none to prefer */
  function preferTwist(pool, twist, stage, seen) {
    if (!twist || STAGES.indexOf(stage) < STAGES.indexOf("pyq")) return null;
    const hit = pool.filter(q => q.twist === twist && !(seen || {})[q.uid]);
    return hit.length ? hit : null;
  }

  return { params: P, STAGES, TWISTS, LABELS, recall, update, atRisk, ruleOf3, pickConcept, stageFor, twistUpdate, twistWeight, weakTwist, preferTwist };
});
