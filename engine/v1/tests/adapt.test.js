"use strict";
const test = require("node:test");
const assert = require("node:assert/strict");
const ad = require("../core/adapt.js");
const DAY = 864e5, T0 = Date.UTC(2026, 0, 1);

test("a sure right answer raises knowledge more than a guessed one; wrong and sure counts at least as hard as wrong and guessing", () => {
  const sure = ad.update(null, true, "Sure", T0), guess = ad.update(null, true, "Guess", T0);
  assert.ok(sure.p > ad.params.init && guess.p < sure.p);
  assert.ok(ad.update(null, false, "Sure", T0).p <= ad.update(null, false, "Guess", T0).p + 1e-12);
});
test("knowledge fades with time, but never below the prior", () => {
  const r = ad.update(null, true, "Sure", T0);
  assert.ok(ad.recall(r, T0 + 30 * DAY) < ad.recall(r, T0 + DAY));
  assert.ok(ad.recall(r, T0 + 3650 * DAY) >= ad.params.init - 1e-9);
});
test("update() does not change its input", () => {
  const r = Object.freeze(ad.update(null, true, "Sure", T0));
  assert.doesNotThrow(() => ad.update(r, false, "Unsure", T0 + 1));
});
test("rule of 3: three misses ask for repair, three secure wins for a harder question, an unsure win resets", () => {
  let r = null; for (let i = 0; i < 3; i++) r = ad.update(r, false, "Unsure", T0 + i);
  assert.equal(ad.ruleOf3(r), "repair");
  r = null; for (let i = 0; i < 3; i++) r = ad.update(r, true, "Sure", T0 + i);
  assert.equal(ad.ruleOf3(r), "combine");
  assert.equal(ad.ruleOf3(ad.update(r, true, "Unsure", T0 + 5)), null);
  assert.equal(ad.ruleOf3(null), null);
});
test("stages: new concept starts single-skill, a mastered one reaches timed sets", () => {
  assert.equal(ad.stageFor(null), "single");
  let s = null; for (let i = 0; i < 12; i++) s = ad.update(s, true, "Sure", T0 + i * 60e3);
  assert.equal(ad.stageFor(s), "timed");
});
test("pickConcept: more marks first with no history; a mastered concept gives way; a tie keeps the earlier; exclude works; empty is null", () => {
  const C = [{ key: "a", marks: 10 }, { key: "b", marks: 2 }];
  assert.equal(ad.pickConcept(C, {}, T0).key, "a");
  assert.equal(ad.pickConcept(C, { a: { p: 0.99, h: 40, t: T0 } }, T0).key, "b");
  assert.equal(ad.pickConcept([{ key: "x", marks: 5 }, { key: "y", marks: 5 }], {}, T0).key, "x");
  assert.equal(ad.pickConcept(C, {}, T0, ["a"]).key, "b");
  assert.equal(ad.pickConcept([], {}, T0), null);
});
test("a missing or invalid clock does not produce NaN", () => {
  const r = ad.update(null, true, "Sure", undefined);
  assert.ok(Number.isFinite(r.p) && r.t === 0);
  assert.ok(Number.isFinite(ad.recall(r, NaN)));
});
test("a seeded simulated student: marks at risk at least halve, the weak high-mark concept is practised most, values stay in range", () => {
  let seed = 7; const rnd = () => (seed = (seed * 1103515245 + 12345) % 2147483648) / 2147483648;
  const C = [{ key: "a", marks: 121 }, { key: "b", marks: 101 }, { key: "c", marks: 23 }], skill = { a: 0.35, b: 0.6, c: 0.9 };
  const st = {}; let t = T0; const risk = () => C.reduce((n, c) => n + ad.atRisk(st[c.key], c.marks, t), 0), start = risk(), picks = {};
  for (let i = 0; i < 400; i++) {
    const c = ad.pickConcept(C, st, t); picks[c.key] = (picks[c.key] || 0) + 1;
    const right = rnd() < skill[c.key]; skill[c.key] = Math.min(0.98, skill[c.key] + (right ? 0.002 : 0.006));
    st[c.key] = ad.update(st[c.key], right, right ? "Sure" : "Unsure", t); t += 20 * 60e3;
  }
  assert.ok(risk() < start * 0.5);
  assert.ok(picks.a > picks.c);
  assert.ok(Object.values(st).every(x => x.p >= 0 && x.p <= 1 && x.h >= ad.params.minHalf && x.h <= ad.params.maxHalf));
});
test("weak twists: misses build a weight, a right answer recovers one, old misses fade, preferTwist only from the PYQ stage", () => {
  const tw = {}, k = "t:c:";
  tw[k + "FLIP"] = ad.twistUpdate(null, false, T0); tw[k + "FLIP"] = ad.twistUpdate(tw[k + "FLIP"], false, T0);
  assert.equal(ad.weakTwist(tw, "t", "c", T0), "FLIP");
  tw[k + "FLIP"] = ad.twistUpdate(tw[k + "FLIP"], true, T0); assert.equal(tw[k + "FLIP"].miss, 1);
  assert.equal(ad.weakTwist(tw, "t", "c", T0 + 60 * DAY), null);
  const pool = [{ uid: "x:1", twist: "FLIP" }, { uid: "x:2", twist: "REVERSE" }];
  assert.equal(ad.preferTwist(pool, "FLIP", "single", {}), null);
  assert.deepEqual(ad.preferTwist(pool, "FLIP", "pyq", {}).map(q => q.uid), ["x:1"]);
  assert.equal(ad.preferTwist(pool, "FLIP", "pyq", { "x:1": 1 }), null);
});
