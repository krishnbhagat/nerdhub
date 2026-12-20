/* core/momentum.js: pace, paper scores, the idea that comes back, the sprint, the night set, what Next is worth, the marks receipt. */
"use strict";
const test = require("node:test");
const assert = require("node:assert/strict");
const M = require("../core/momentum.js");
const X = require("../core/session.js");

const DAY = 864e5, HOUR = 36e5;
const NOON = Date.UTC(2026, 11, 11, 12);
const q = (uid, paper, marks, more) => Object.assign({ uid, id: uid, exam: "e1", paper, date: paper, marks, topic: "t1", concept: "c1", sub: "s1", qno: uid.slice(3), type: "MCQ", options: ["a", "b"], key: [0] }, more);
const PYQS = [q("e1:1", "2026 Jul 01", 4), q("e1:2", "2026 Jul 01", 2, { concept: "c2" }), q("e1:3", "2025 Mar 01", 3), q("e1:4", "2025 Mar 01", 5, { topic: "t2", concept: "c9", sub: "s9" }), q("e1:5", "2025 Mar 01", 1)];
const rec = (ok, t, more) => Object.assign({ tries: 1, n: 1, right: ok ? 1 : 0, ok, last: ok, t, when: t, exam: "e1", topic: "t1", concept: "c1", marks: 4, pyq: true, conf: "Unsure" }, more);
const state = ans => ({ ans });

test("a study day turns over at four in the morning, and night runs from eleven", () => {
  const midnight = Date.UTC(2026, 11, 12, 0);
  assert.equal(M.dayOf(midnight + HOUR, 0), M.dayOf(midnight - HOUR, 0), "1 am belongs to the evening before");
  assert.notEqual(M.dayOf(midnight + 5 * HOUR, 0), M.dayOf(midnight - HOUR, 0));
  assert.equal(M.isNight(midnight - 30 * 60000, 0), true);
  assert.equal(M.isNight(midnight + 2 * HOUR, 0), true);
  assert.equal(M.isNight(NOON, 0), false);
  assert.equal(M.isNight(NOON, 660), true, "the student's own clock decides: noon UTC is 11 pm eleven hours ahead");
});

test("pace: marks covered, and today's share is what was left when the day began over the days left", () => {
  const p = M.pace(state({ "e1:1": rec(true, NOON), "e1:3": rec(true, NOON - 2 * DAY, { marks: 3 }), "e1:2": rec(false, NOON, { marks: 2 }) }), { exam: "e1", marks: 15, pyqs: 5, days: 2, now: NOON, tz: 0 });
  assert.equal(p.covered, 7);
  assert.equal(p.total, 15);
  assert.equal(p.done, 1);
  assert.equal(p.target, 2, "4 were left this morning, over 2 days");
  assert.equal(p.hit, false);
  assert.equal(M.pace(state({}), { exam: "e1", marks: 15, pyqs: 5, days: null, now: NOON }).target, 0, "no date, no target");
});

test("paper scores: newest first, marks you would get today, and the biggest unsolved questions as the next jump", () => {
  const s = M.paperScores(PYQS, state({ "e1:3": rec(true, NOON) }), 3);
  assert.deepEqual(s.map(p => p.paper), ["2026 Jul 01", "2025 Mar 01"]);
  assert.equal(s[1].got, 3);
  assert.equal(s[1].total, 9);
  assert.deepEqual(s[1].next.map(x => x.uid), ["e1:4", "e1:5"]);
  assert.equal(s[1].reach, 9);
  assert.equal(M.featuredPaper(s, "2026 Jul 01").paper, "2025 Mar 01", "a paper kept for a mock is not the one talked about");
});

test("a missed idea comes back the next day as a question from a different paper, and not the same day", () => {
  const yesterday = state({ "e1:1": rec(false, NOON - DAY) });
  const b = M.comeback(yesterday, PYQS, { exam: "e1", now: NOON, tz: 0 });
  assert.equal(b.from.uid, "e1:1");
  assert.notEqual(b.q.paper, "2026 Jul 01");
  assert.equal(b.q.concept, "c1");
  assert.equal(b.daysAgo, 1);
  assert.equal(b.same, "idea");
  assert.equal(M.comeback(state({ "e1:1": rec(false, NOON) }), PYQS, { exam: "e1", now: NOON, tz: 0 }), null);
});

test("the sprint draws from the weakest high-mark topics: wrong ones first, ones already right only to fill up", () => {
  const rows = [{ id: "t1", marks: 10, ready: 0.2 }, { id: "t2", marks: 5, ready: 0.9 }], s = state({ "e1:1": rec(true, NOON), "e1:5": rec(false, NOON) });
  const short = M.sprint(rows, PYQS, s, 3);
  assert.equal(short.qs[0].uid, "e1:5", "the wrong one leads");
  assert.ok(!short.qs.some(x => x.uid === "e1:1"));
  assert.equal(short.topics[0], "t1");
  const all = M.sprint(rows, PYQS, s, 6);
  assert.equal(all.qs.length, 5);
  assert.equal(new Set(all.qs.map(x => x.uid)).size, 5);
});

test("tonight lists only what the student was sure about and got wrong; the unsure list only what they got right", () => {
  const s = state({ "e1:1": rec(false, NOON, { conf: "Sure" }), "e1:2": rec(false, NOON), "e1:3": rec(true, NOON), "e1:4": rec(true, NOON, { conf: "Sure" }) });
  assert.deepEqual(M.sureButWrong(s, "e1").map(m => m.uid), ["e1:1"]);
  assert.deepEqual(M.rightButUnsure(s).map(a => a.uid), ["e1:3"]);
});

test("Next says its marks and how many papers asked the idea; a sub-topic nudge only when it is close", () => {
  assert.deepEqual(M.price(PYQS[0], PYQS), { marks: 4, papers: 2 });
  assert.equal(M.priceText({ marks: 4, papers: 6 }), "Next: 4 marks, asked in 6 papers");
  assert.equal(M.priceText({ marks: 1, papers: 1 }), "Next: 1 mark, asked in 1 paper");
  assert.equal(M.priceText({ marks: 0, papers: 0 }), "Next question");
  assert.equal(M.closure(PYQS[0], PYQS, state({ "e1:1": rec(true, NOON), "e1:2": rec(true, NOON) })), "2 left to finish this sub-topic.");
  assert.equal(M.closure(PYQS[0], PYQS, state({})), "", "nothing done yet: no nudge");
});

test("the receipt splits lost marks: sure but wrong, did not know, ran out of time", () => {
  const items = [{ no: 1, marks: 4, got: 0, ok: false, conf: "Sure" }, { no: 2, marks: 3, got: 1, ok: false, conf: "none" }, { no: 3, marks: 2, got: 0, ok: null }, { no: 4, marks: 1, got: 1, ok: true }];
  const late = M.receipt(items, { timedOut: true });
  assert.deepEqual(late.lines.map(l => [l.key, l.marks, l.nos]), [["sure", 4, [1]], ["unknown", 2, [2]], ["time", 2, [3]]]);
  assert.equal(late.got, 2);
  assert.equal(late.lost, 8);
  assert.deepEqual(M.receipt(items, { timedOut: false }).lines.map(l => l.marks), [4, 4, 0], "a blank left with time to spare is not the clock's fault");
});

test("what to learn first follows the map's arrows and each topic's own list, earliest first", () => {
  const manifest = { topics: [{ id: "a" }, { id: "b" }, { id: "c", uses: ["b"] }], conceptMap: { edges: [["a", "b"]] } };
  assert.deepEqual(M.learnOrder(manifest, "c"), ["a", "b"]);
  assert.deepEqual(M.learnOrder(manifest, "a"), []);
});

test("a mock keeps how sure the student was across a reload, and drops anything that is not one of the three words", () => {
  const s = X.create({ exam: "e1", seed: "x", uids: ["e1:1", "e1:2"], now: NOON, limitSec: 900 });
  X.setConfidence(s, "e1:1", "Sure");
  X.setConfidence(s, "e1:2", "none");
  assert.deepEqual(s.conf, { "e1:1": "Sure" });
  const back = X.restore(JSON.parse(JSON.stringify(Object.assign({}, s, { conf: { "e1:1": "Sure", "e1:2": "<b>" } }))));
  assert.deepEqual(back.conf, { "e1:1": "Sure" });
  const old = JSON.parse(JSON.stringify(s));
  delete old.conf;
  assert.deepEqual(X.restore(old).conf, {}, "a mock saved before this has none");
});

test("one wrong attempt on a hundred-mark paper is coverage, never an exam prediction", () => {
  const pool = [q("e1:1", "2026 Jul 01", 4), q("e1:2", "2026 Jul 01", 96)];
  const [p] = M.paperScores(pool, state({ "e1:1": rec(false, NOON) }));
  const line = require("../surfaces/_nudge.js").progressLine(p);
  assert.equal(line, "Covered 1 of 2 questions · Demonstrated 0 marks · Needs revision 1");
});
