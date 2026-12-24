"use strict";
/* core/session.js: a mock in progress as plain data: deadline clock, per-question stopwatch, flags, restore, and the pool filters. */
const test = require("node:test");
const assert = require("node:assert/strict");
const X = require("../core/session.js");
const M = require("../surfaces/mock.js");

const T0 = 1_000_000;
const make = () => X.create({ exam: "e1", seed: "s", uids: ["e1:1", "e1:2", "e1:3", "e1:4"], now: T0, limitSec: 600 });

test("create: a deadline, the first question open and seen, a stopwatch running", () => {
  const s = make();
  assert.equal(s.endsAt, T0 + 600000); assert.equal(s.cur, 0); assert.deepEqual(Object.keys(s.seen), ["e1:1"]); assert.equal(s.tick, T0);
  assert.equal(X.leftMs(s, T0 + 1000), 599000); assert.equal(X.expired(s, T0 + 599999), false); assert.equal(X.expired(s, T0 + 600000), true);
  assert.equal(X.leftMs(s, T0 + 9e9), 0);
  assert.equal(X.create({ exam: "e", uids: ["bad id!", "ok:1"], now: 1, limitSec: 5 }).uids.length, 1, "odd ids are dropped");
  assert.equal(X.create({ exam: "e", uids: ["ok:1"], now: 1, limitSec: 5 }).limitSec, 60, "at least a minute");
});
test("the stopwatch charges the open question; a visit banks it and opens the next", () => {
  const s = make();
  X.visit(s, 1, T0 + 40000);
  assert.equal(s.spent["e1:1"], 40000); assert.equal(s.cur, 1); assert.equal(s.seen["e1:2"], 1);
  X.visit(s, 0, T0 + 55000);
  assert.equal(s.spent["e1:2"], 15000);
  X.visit(s, 0, T0 + 60000);
  assert.equal(s.spent["e1:1"], 45000, "time on a question adds up over visits");
  X.visit(s, 99, T0 + 61000); assert.equal(s.cur, 3, "clamped to the last question");
  X.visit(s, -4, T0 + 62000); assert.equal(s.cur, 0);
});
test("pause stops the clock on the question; time away is not charged, and one stretch is capped", () => {
  const s = make();
  X.pause(s, T0 + 20000); assert.equal(s.spent["e1:1"], 20000); assert.equal(s.tick, 0);
  X.resume(s, T0 + 500000);
  X.pause(s, T0 + 510000); assert.equal(s.spent["e1:1"], 30000, "the 480s away were not billed");
  const t = make(); X.pause(t, T0 + 3 * 3600000);
  assert.equal(t.spent["e1:1"], X.MAX_STRETCH, "a device that slept is not charged hours");
  const done = make(); X.resume(done, done.endsAt + 5); assert.equal(done.tick, T0, "no stopwatch after the deadline");
});
test("responses: answered means something; an emptied answer is removed; unknown questions are ignored", () => {
  const s = make();
  X.setResponse(s, "e1:1", [2]); X.setResponse(s, "e1:2", " 0.6 "); X.setResponse(s, "e1:3", []); X.setResponse(s, "zzz", [1]);
  assert.deepEqual(s.resp, { "e1:1": [2], "e1:2": " 0.6 " });
  X.setResponse(s, "e1:1", []); assert.equal(s.resp["e1:1"], undefined);
  assert.ok(X.isAnswered([0]) && X.isAnswered("x") && X.isAnswered(0) && !X.isAnswered("  ") && !X.isAnswered(null) && !X.isAnswered([]) && !X.isAnswered(undefined));
});
test("status and counts: five states, each with a key the navigator can mark with more than colour", () => {
  const s = make();
  X.setResponse(s, "e1:1", [0]);
  X.toggleFlag(s, "e1:2"); X.visit(s, 2, T0 + 10);
  X.setResponse(s, "e1:3", [1]); X.toggleFlag(s, "e1:3");
  assert.deepEqual(["e1:1", "e1:2", "e1:3", "e1:4"].map(u => X.statusOf(s, u).key), ["answered", "flagged", "answered-flagged", "new"]);
  X.visit(s, 3, T0 + 20); assert.equal(X.statusOf(s, "e1:4").key, "seen");
  const c = X.counts(s);
  assert.deepEqual({ a: c.answered, n: c.notAnswered, f: c.flagged, nv: c.notVisited, t: c.total }, { a: 2, n: 2, f: 2, nv: 0, t: 4 });
  assert.deepEqual(c.unanswered, [2, 4]);
  assert.equal(X.toggleFlag(s, "e1:2"), false, "toggling again clears it"); assert.equal(X.toggleFlag(s, "nope"), false);
});
test("restore: a saved session comes back with the stopwatch stopped, and bad ones come back as null", () => {
  const s = make();
  X.setResponse(s, "e1:2", [3]); X.toggleFlag(s, "e1:2"); X.visit(s, 1, T0 + 30000);
  const back = X.restore(JSON.parse(JSON.stringify(s)));
  assert.equal(back.tick, 0, "a stored tick is from before the reload");
  assert.deepEqual(back.resp, { "e1:2": [3] }); assert.equal(back.cur, 1); assert.equal(back.spent["e1:1"], 30000); assert.equal(back.endsAt, s.endsAt);
  [null, undefined, 5, "x", {}, { v: 2 }, Object.assign({}, s, { uids: [] }), Object.assign({}, s, { endsAt: 0 }), Object.assign({}, s, { uids: Array.from({ length: 300 }, () => "e1:1") })].forEach(bad => assert.equal(X.restore(bad), null));
});
test("restore drops questions the data no longer has, keeps the position, and refuses an empty paper", () => {
  const s = make();
  X.setResponse(s, "e1:1", [0]); X.setResponse(s, "e1:3", [1]); X.visit(s, 2, T0 + 5);
  const back = X.restore(JSON.parse(JSON.stringify(s)), { known: u => u !== "e1:1" });
  assert.deepEqual(back.uids, ["e1:2", "e1:3", "e1:4"]); assert.equal(back.uids[back.cur], "e1:3"); assert.deepEqual(back.resp, { "e1:3": [1] });
  assert.equal(X.restore(JSON.parse(JSON.stringify(s)), { known: () => false }), null);
  const hostile = JSON.parse(JSON.stringify(s)); hostile.spent["e1:2"] = -9; hostile.resp["e1:4"] = []; hostile.cur = 99;
  const h = X.restore(hostile); assert.equal(h.spent["e1:2"], 0); assert.equal(h.resp["e1:4"], undefined); assert.equal(h.cur, 3);
});
test("a session is JSON all the way: it survives a stringify round trip unchanged", () => {
  const s = make(); X.setResponse(s, "e1:1", [1, 2]); X.visit(s, 1, T0 + 7);
  assert.deepEqual(JSON.parse(JSON.stringify(s)), s);
});

const POOL = [{ uid: "e1:1", topic: "a" }, { uid: "e1:2", topic: "a" }, { uid: "e1:3", topic: "b" }, { uid: "e1:4", topic: "c" }];
const STATE = { ans: { "e1:1": { ok: true }, "e1:2": { ok: false }, "e1:3": { ok: false } } };
test("filterPool: topics, unsolved only, mistakes only; a record from the legacy shape counts the same", () => {
  const ids = f => X.filterPool(POOL, STATE, f).map(q => q.uid);
  assert.deepEqual(ids({}), ["e1:1", "e1:2", "e1:3", "e1:4"]);
  assert.deepEqual(ids({ which: "unsolved" }), ["e1:2", "e1:3", "e1:4"], "never tried or latest wrong");
  assert.deepEqual(ids({ which: "mistakes" }), ["e1:2", "e1:3"]);
  assert.deepEqual(ids({ topics: ["a"] }), ["e1:1", "e1:2"]);
  assert.deepEqual(ids({ topics: ["a", "c"], which: "unsolved" }), ["e1:2", "e1:4"]);
  assert.deepEqual(ids({ topics: [] }), ["e1:1", "e1:2", "e1:3", "e1:4"], "no topic chosen means every topic");
  assert.deepEqual(X.filterPool(POOL, { ans: { "e1:1": { last: 0 } } }, { which: "mistakes" }).map(q => q.uid), ["e1:1"]);
  assert.deepEqual(X.filterPool(POOL, undefined, { which: "mistakes" }), []);
});

test("a sitting never asks for more time than its clock gives, and never holds more than a real paper", () => {
  const list = (...marks) => marks.map((m, i) => ({ uid: "e1:" + i, marks: m }));
  /* four marks and three in turn, 90 seconds a mark: 45 minutes are 30 marks, 8.57 questions */
  assert.equal(M.sizeFor(list(...Array(40).fill([4, 3]).flat()), 45, 0), 8, "8.57 is eight questions, not nine");
  assert.equal(M.sizeFor(list(...Array(30).fill(3)), 45, 0), 10, "ten that fit to the second are ten");
  for (const marks of [[1], [2], [3], [1, 2, 6], [3, 3, 4, 6]]) for (const mins of M.MINUTES) {
    const pool = list(...Array(200).fill(marks).flat()), n = M.sizeFor(pool, mins, 0), each = M.minutesFor(pool) / pool.length;
    assert.ok(n * each <= mins + 1e-9 && (n + 1) * each > mins, n + " questions of " + marks + " marks in " + mins + " minutes");
  }
  assert.equal(M.sizeFor(list(...Array(90).fill(2)), 120, 50), 25, "a 50-mark paper has no more than 25 of them");
  assert.equal(M.sizeFor(list(6, 6), 45, 0), 2); assert.equal(M.sizeFor(list(20), 15, 0), 1, "one question at least"); assert.equal(M.sizeFor([], 45, 0), 0);
});
