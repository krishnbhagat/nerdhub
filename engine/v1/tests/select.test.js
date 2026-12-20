"use strict";
const test = require("node:test");
const assert = require("node:assert/strict");
const S = require("../core/select.js");

const DAY = 86400000;
const manifest = {
  exams: { q1: { label: "Quiz 1", status: "ready", weeks: [1, 2] }, et: { label: "End term", status: "in-progress", weeks: [1, 2, 3] }, f: { label: "Later", status: "planned", weeks: [4] } },
  topics: [{ id: "a", weeks: [1], status: "ready" }, { id: "b", weeks: [3], status: "ready" }, { id: "c", weeks: [4], status: "planned" }]
};

test("exams and their topics: planned exams are listed but not open", () => {
  assert.deepEqual(S.examList(manifest).map(e => [e.key, e.open]), [["q1", true], ["et", true], ["f", false]]);
  assert.deepEqual(S.examTopics(manifest, "q1").map(t => t.id), ["a"]);
  assert.deepEqual(S.examTopics(manifest, "et").map(t => t.id), ["a", "b"]);
  assert.equal(S.examTopics(manifest, "all").length, 3);
  assert.deepEqual(S.examTopics(manifest, "nope").length, 3);
});
test("mistakes are derived from the latest attempt, never read from legacy lists (ADR 0002)", () => {
  const state = {
    mistakes: [{ id: "legacy-1" }], events: [{ type: "wrong", id: "legacy-2" }],
    ans: {
      "et:1": { ok: false, n: 1, t: 5, exam: "et", topic: "a", concept: "x", conf: "Sure", pyq: true, marks: 2 },
      "et:2": { ok: true, n: 2, t: 6, exam: "et", topic: "a", pyq: true },
      "q1:3": { ok: false, n: 1, t: 7, exam: "q1", topic: "a", pyq: true },
      "chk:a:4": { ok: false, n: 1, t: 8, topic: "a", concept: "x", pyq: false },
      "old": { last: 0, t: 9, topic: "b" },
      "unsc": { unscored: true, ok: true }
    }
  };
  const all = S.mistakes(state, { exam: "all" });
  assert.deepEqual(all.map(m => m.uid), ["old", "chk:a:4", "q1:3", "et:1"], "newest first; legacy arrays ignored; unscored left out");
  assert.deepEqual(S.mistakes(state, { exam: "et" }).map(m => m.uid), ["old", "chk:a:4", "et:1"], "another exam's past question is isolated; checks are shared");
  assert.deepEqual(S.mistakes(state, { exam: "q1" }).map(m => m.uid), ["old", "chk:a:4", "q1:3"]);
  const m = S.mistakes(state, { exam: "et" }).find(x => x.uid === "et:1");
  assert.equal(m.dangerous, true);
  assert.equal(m.marks, 2);
  assert.equal(S.mistakeCount(state, { exam: "all" }), 4);
  assert.deepEqual(state.mistakes, [{ id: "legacy-1" }], "state is not touched");
  assert.equal(S.mistakes({}, {}).length, 0);
  assert.equal(S.mistakes(null).length, 0);
});
test("a mistake leaves the list once the latest attempt is right", () => {
  assert.equal(S.mistakeCount({ ans: { "et:1": { ok: true, exam: "et" } } }, { exam: "et" }), 0);
});
test("stats count scored answers only", () => {
  const s = S.stats({ ans: { "et:1": { ok: true, exam: "et" }, "et:2": { ok: false, exam: "et" }, "et:3": { unscored: true, exam: "et" } } }, "et");
  assert.deepEqual(s, { answered: 2, correct: 1, accuracy: 50, mistakes: 1 });
});
test("topic progress renormalises over the parts that exist", () => {
  const toc = { a: { sections: [{ id: "s1", checks: 2 }, { id: "s2", checks: 0 }], test: 10 } };
  const counts = { exams: { et: { topics: { a: { pyqs: 4 } } } } };
  const state = { read: { "a:s1": 1 }, ans: { "chk:a:1": { ok: true, topic: "a", pyq: false }, "et:1": { ok: true, topic: "a", exam: "et", pyq: true } }, steps: { "test:a": { best: 60 } } };
  const p = S.topicProgress(state, "a", { exam: "et", toc, counts });
  assert.deepEqual(p.parts.map(x => [x.key, x.done, x.total]), [["lessons", 1, 2], ["checks", 1, 2], ["pyqs", 1, 4], ["test", 60, 100]]);
  /* one right answer of the three that count as enough tried: a third ready on past questions */
  assert.equal(p.pct, Math.round(100 * (0.1 * 0.5 + 0.15 * 0.5 + 0.55 * (1 / 3) + 0.2 * 0.6)));
  const none = S.topicProgress({}, "zzz", { exam: "et", toc: {}, counts: {} });
  assert.deepEqual([none.pct, none.parts.length], [0, 0]);
  const other = S.topicProgress({ ans: { "q1:1": { ok: true, topic: "a", exam: "q1", pyq: true } } }, "a", { exam: "et", toc, counts });
  assert.equal(other.parts.find(x => x.key === "pyqs").done, 0, "an answer in another exam does not count");
});
test("readiness follows accuracy, not attempts", () => {
  const counts = { exams: { et: { topics: { a: { pyqs: 5 } } } } };
  const ans = (ok, conf) => Object.fromEntries([1, 2, 3, 4].map(i => ["et:" + i, { ok: ok(i), conf, topic: "a", exam: "et", pyq: true }]));
  const pct = state => S.topicProgress(state, "a", { exam: "et", counts }).pct;
  assert.equal(pct({ ans: ans(() => true, "Sure") }), 100);
  assert.equal(pct({ ans: ans(() => false) }), 0, "trying is not knowing");
  assert.equal(pct({ ans: ans(i => i <= 2) }), 50);
  assert.equal(pct({ ans: ans(() => true, "Guess") }), 50);
});
test("the forecast is a range, ignores answers to the latest paper and says when it has nothing to go on", () => {
  const bt = { items: [{ latestId: "L1", priorIds: ["p1"], topicId: "a", cat: "direct", marks: 4 }, { latestId: "L2", priorIds: [], topicId: "b", cat: "new", marks: 4 }] };
  const none = S.proofEstimate(bt, { ans: { "et:L1": { ok: true, topic: "a" } } });
  assert.equal(none.evidence, 0, "an answer to the latest paper is not evidence");
  const some = S.proofEstimate(bt, { ans: { "et:p1": { ok: true, conf: "Sure", topic: "a", pyq: true } } });
  assert.equal(some.evidence, 1);
  assert.ok(some.low <= some.marks && some.marks <= some.high && some.high <= some.total && some.low >= 0);
  assert.ok(some.high > none.high);
});
test("papers sort newest first and read several date shapes", () => {
  assert.ok(S.paperTime("2026-09-13") > S.paperTime("2026-09"));
  assert.equal(S.paperTime("2025 Aug 03"), Date.UTC(2025, 7, 3));
  assert.equal(S.paperTime("13 Sep 2026"), Date.UTC(2026, 8, 13));
  assert.ok(Number.isNaN(S.paperTime("whenever")));
  const list = S.papersOf([{ paper: "Zed", date: "x", marks: 1 }, { paper: "Old", date: "2022-08", marks: 2 }, { paper: "New", date: "2025 Aug 03", marks: 2 }, { paper: "New", date: "2025 Aug 03", marks: 3 }, { paper: "Abc" }]);
  assert.deepEqual(list.map(p => [p.paper, p.n, p.marks]), [["New", 2, 5], ["Old", 1, 2], ["Abc", 1, 0], ["Zed", 1, 1]]);
});
test("panic ranking takes the topics that reach 80 percent of the marks", () => {
  const r = S.panicRanking([{ id: "a", marks: 10 }, { id: "b", marks: 50 }, { id: "c", marks: 30 }, { id: "d", marks: 10 }]);
  assert.deepEqual(r.rows.map(x => x.id), ["b", "c", "a", "d"]);
  assert.deepEqual([r.total, r.cut, r.run], [100, 2, 80]);
  assert.deepEqual(S.panicRanking([]).cut, 0);
});
test("the proof estimate uses guess values, carry-over and what is known", () => {
  const bt = { items: [{ latestId: "L1", priorIds: ["et:p1"], topicId: "a", cat: "direct", marks: 4 }, { latestId: "L2", priorIds: [], topicId: "a", cat: "new", marks: 2 }, { latestId: "L3", priorIds: [{ id: "p9" }], topicId: "a", cat: "twist", marks: 2 }] };
  const known = S.proofEstimate(bt, { ans: { "et:p1": { ok: true, conf: "Sure" } } }, { L1: { type: "MCQ" } });
  assert.equal(known.total, 8);
  assert.equal(known.items[0].expected, 4, "known + direct = full marks");
  assert.equal(known.items[2].expected, Math.round(2 * 0.05 * 100) / 100, "unknown prior: only the guess value");
  const guessed = S.proofEstimate({ items: [bt.items[0]] }, { ans: { "et:p1": { ok: true, conf: "Guess" } } }, { L1: { type: "MCQ" } });
  assert.equal(guessed.items[0].expected, Math.round(4 * (0.25 + 0.75 * 0.5) * 100) / 100);
  assert.equal(S.proofEstimate(null, {}).total, 0);
});
test("pickPractice is deterministic, prefers unseen questions and returns null with nothing to ask", () => {
  const pool = [{ uid: "chk:a:1", topic: "a", concept: "x" }, { uid: "chk:a:2", topic: "a", concept: "x" }, { uid: "chk:a:3", topic: "a", concept: "y", tag: "[FLAG]" }];
  const rows = [{ key: "a:x", marks: 4 }, { key: "a:y", marks: 9 }];
  const st = { ans: { "chk:a:1": { ok: true, t: 5, topic: "a" } } };
  const p1 = S.pickPractice(st, pool, rows, 10 * DAY), p2 = S.pickPractice(st, pool, rows, 10 * DAY);
  assert.deepEqual(p1, p2);
  assert.equal(p1.q.uid, "chk:a:2");
  assert.equal(S.pickPractice({}, [], rows, 0), null);
});
test("sampleMock gives the same paper for the same seed, honours n and never repeats", () => {
  const pool = [];
  for (let i = 0; i < 20; i++) pool.push({ uid: "et:" + i, topic: i < 14 ? "a" : "b", marks: 2 });
  pool.push({ uid: "et:flag", topic: "a", tag: "[FLAG]" });
  const one = S.sampleMock(pool, 10, "s1"), two = S.sampleMock(pool, 10, "s1");
  assert.deepEqual(one.map(q => q.uid), two.map(q => q.uid));
  assert.equal(one.length, 10);
  assert.equal(new Set(one.map(q => q.uid)).size, 10);
  assert.ok(!one.some(q => q.uid === "et:flag"));
  assert.equal(one.filter(q => q.topic === "a").length, 7, "shares follow marks");
  assert.notDeepEqual(S.sampleMock(pool, 10, "s2").map(q => q.uid), one.map(q => q.uid));
  assert.equal(S.sampleMock(pool, 99, "s").length, 20, "n is capped at the usable questions");
  assert.deepEqual(S.sampleMock([], 5, "s"), []);
});
test("ids: prep and parseUid", () => {
  const q = S.prep({ id: "7" }, "a", "test");
  assert.deepEqual([q.uid, q.topic], ["test:a:7", "a"]);
  assert.deepEqual(S.parseUid("chk:a:b:c"), { prefix: "chk", topic: "a", id: "b:c" });
  assert.equal(S.parseUid("et:123"), null);
  assert.equal(S.prep({ id: 1, uid: "et:1" }, "a").uid, "et:1");
});
test("flashcard boxes: due when new or when the wait has passed", () => {
  assert.equal(S.isDue(undefined, 0), true);
  assert.equal(S.isDue({ box: 2, t: 0 }, 1 * DAY), false);
  assert.equal(S.isDue({ box: 2, t: 0 }, 2 * DAY), true);
  assert.equal(S.nextBox({ box: 5 }, true), 5);
  assert.equal(S.nextBox({ box: 3 }, false), 1);
  assert.equal(S.nextBox(undefined, true), 1);
});
test("search needs every word and ranks titles first", () => {
  const e = [{ title: "Heap sort", text: "" }, { title: "Sorting", text: "heap based" }, { title: "Graphs", text: "heap" }];
  assert.deepEqual(S.search(e, "heap sort").map(x => x.title), ["Heap sort", "Sorting"]);
  assert.deepEqual(S.search(e, "  "), []);
  assert.equal(S.search(e, "heap", 1).length, 1);
});
test("days left counts whole days and is null once passed", () => {
  const now = Date.UTC(2026, 11, 9, 15);
  assert.equal(S.daysLeft("2026-12-12", now), 3);
  assert.equal(S.daysLeft("2026-12-09", now), 0);
  assert.equal(S.daysLeft("2026-12-01", now), null);
  assert.equal(S.daysLeft("", now), null);
});
test("mistakes and patternLedger resolve stale concept IDs via conceptOf with saved fallback", () => {
  const state = {
    ans: {
      "et:1": { ok: false, topic: "t1", concept: "old-date-id", marks: 2, t: 100, pyq: true, exam: "et" },
      "et:2": { ok: false, topic: "t1", concept: "kept-id", marks: 3, t: 200, pyq: true, exam: "et" }
    }
  };
  const live = { "et:1": "clean-pattern" };
  const conceptOf = uid => live[uid] || null;
  const ms = S.mistakes(state, { conceptOf });
  assert.equal(ms.find(m => m.uid === "et:1").concept, "clean-pattern");
  assert.equal(ms.find(m => m.uid === "et:2").concept, "kept-id");
  const led = S.patternLedger(state, { conceptOf });
  assert.deepEqual(led.map(g => g.concept).sort(), ["clean-pattern", "kept-id"]);
  assert.equal(S.mistakes(state).find(m => m.uid === "et:1").concept, "old-date-id");
});
