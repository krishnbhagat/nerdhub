"use strict";
const test = require("node:test");
const assert = require("node:assert/strict");
const { merge } = require("../core/merge.js");

const A = { ans: { "q2:1": { n: 2, ok: true, t: 5 }, "q2:2": { n: 1, ok: false, t: 9 } }, read: { "x:a": 1 }, flash: { f: { box: 1 } }, steps: { t: { test: 0.5 } }, prefs: { dark: true }, bkt: { "t:c": { p: 0.5, t: 10 } }, pins: { k: { on: 1, t: 5 } }, savedAt: 5 };
const B = { ans: { "q2:1": { n: 1, ok: false, t: 7 }, "q2:3": { n: 1, ok: true, t: 3 } }, read: { "x:b": 1 }, flash: { f: { box: 3 } }, steps: { t: { revise: 1 } }, prefs: { large: true }, bkt: { "t:c": { p: 0.9, t: 20 } }, pins: { k: { on: 0, t: 8 } }, savedAt: 9 };

test("keeps every answer; more attempts wins, then the newer; the whole record is kept", () => {
  const m = merge(A, B);
  assert.equal(m.ans["q2:1"].n, 2); assert.ok(m.ans["q2:2"] && m.ans["q2:3"]);
  const same = merge({ ans: { u: { n: 1, t: 1, extra: "keep" } } }, { ans: { u: { n: 1, t: 2, other: 1 } } });
  assert.deepEqual(same.ans.u, { n: 1, t: 2, other: 1 });
});
test("lessons read union; flashcards the further box; steps combine; concept records and pins the newer", () => {
  const m = merge(A, B);
  assert.deepEqual(Object.keys(m.read).sort(), ["x:a", "x:b"]);
  assert.equal(m.flash.f.box, 3);
  assert.deepEqual(m.steps.t, { test: 0.5, revise: 1 });
  assert.equal(m.bkt["t:c"].p, 0.9);
  assert.equal(m.pins.k.on, 0, "the newer unpin is not undone by the older pin");
  assert.equal(m.savedAt, 9);
});
test("settings: this device wins a clash, both sides' fields are kept; unknown top-level fields survive", () => {
  const m = merge({ prefs: { a: 1, x: "mine" }, future: { z: 1 } }, { prefs: { b: 2, x: "theirs" }, other: 7 });
  assert.deepEqual(m.prefs, { a: 1, x: "mine", b: 2 });
  assert.deepEqual(m.future, { z: 1 }); assert.equal(m.other, 7);
});
test("idempotent; neither input is changed; merging again with either side changes nothing", () => {
  const a = JSON.stringify(A), b = JSON.stringify(B), m = merge(A, B);
  assert.equal(JSON.stringify(A), a); assert.equal(JSON.stringify(B), b);
  assert.deepEqual(merge(m, m), m); assert.deepEqual(merge(m, A), m); assert.deepEqual(merge(m, B), m);
});
test("garbage in is tolerated: null, arrays and strings count as empty", () => {
  assert.deepEqual(merge(null, undefined).ans, {});
  assert.deepEqual(merge({ ans: [1, 2], read: "x" }, { ans: { u: { n: 1 } } }).ans, { u: { n: 1 } });
});
test("exam isolation is by uid prefix: End term and Quiz 2 answers never collide", () => {
  const m = merge({ ans: { "et:9": { n: 1, ok: true, t: 1 } } }, { ans: { "q2:9": { n: 1, ok: false, t: 2 } } });
  assert.deepEqual(Object.keys(m.ans).sort(), ["et:9", "q2:9"]);
});
