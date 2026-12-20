"use strict";
/* core/reading.js (Reading and Focus prefs) and core/sheet.js (the one-page last-night sheet's content). */
const test = require("node:test");
const assert = require("node:assert/strict");
const Rd = require("../core/reading.js");
const Sh = require("../core/sheet.js");

test("reading: defaults, the older Larger-text flag, and nonsense all normalise to something valid", () => {
  assert.deepEqual(Rd.normalise(undefined), { size: "md", tone: "none", font: "default", focus: false });
  assert.equal(Rd.normalise({ large: true }).size, "lg", "the A+ button's older pref still means large");
  assert.equal(Rd.normalise({ large: true, reading: { size: "sm" } }).size, "sm", "a chosen size wins");
  assert.deepEqual(Rd.normalise({ reading: { size: "huge", tone: 7, font: {}, focus: "yes" } }), { size: "md", tone: "none", font: "default", focus: false });
});
test("reading: attributes for <html>, null where the default applies", () => {
  assert.deepEqual(Rd.attrs({}), { "data-size": null, "data-large": null, "data-tone": null, "data-font": null, "data-focus": null });
  assert.deepEqual(Rd.attrs({ reading: { size: "xl", tone: "paper", font: "legible", focus: true } }), { "data-size": "xl", "data-large": "on", "data-tone": "paper", "data-font": "legible", "data-focus": "on" });
  assert.equal(Rd.attrs({ reading: { size: "sm" } })["data-size"], "sm");
});
test("reading: change keeps the older large flag in step and ignores invalid input", () => {
  assert.deepEqual(Rd.change({}, { size: "xl" }), { reading: { size: "xl", tone: "none", font: "default", focus: false }, large: true });
  assert.equal(Rd.change({ reading: { size: "xl" } }, { size: "md" }).large, false);
  assert.deepEqual(Rd.change({}, { size: "enormous", focus: "maybe" }).reading, Rd.normalise({}));
  assert.equal(Rd.change({}, { focus: true }).reading.focus, true);
});

const patterns = n => Array.from({ length: n }, (_, i) => ({ name: "Pattern number " + i, count: 10 - (i % 5), sure: i % 3 === 0 ? 2 : 0, fix: "Remember this one thing about pattern " + i + " because it recurs in the paper.", cause: "Looking at the wrong object again." }));
const topics = n => Array.from({ length: n }, (_, i) => ({ name: "Topic " + i, pct: 20 - i, ideas: ["First idea of topic " + i, "Second idea"], traps: ["A trap in topic " + i + " that catches people out in exams", "Another"], rules: ["A rule worth writing on the back of your hand " + i] }));
test("sheet: the topics list stays inside its own column, even with no mistakes beside it", () => {
  const long = Array.from({ length: 10 }, (_, i) => ({ name: "Topic " + i, pct: 9, ideas: ["idea ".repeat(20)], traps: ["trap ".repeat(20), "slip ".repeat(20)], rules: ["rule ".repeat(20)] }));
  const s = Sh.build({ patterns: [], topics: long });
  const cost = it => [it.head].concat(it.bullets).reduce((a, t) => a + Math.max(1, Math.ceil(t.length / Sh.CHARS)), 0);
  assert.ok(s.topics.reduce((a, t) => a + cost(t), 0) <= (s.budget - Sh.HEADER) / 2, "one column");
  assert.ok(s.dropped.topics > 0);
});

test("sheet: everything fits the budget, however much there is", () => {
  [[0, 0], [2, 3], [8, 6], [40, 30]].forEach(([p, t]) => {
    const s = Sh.build({ patterns: patterns(p), topics: topics(t) });
    assert.ok(s.used <= s.budget, p + "/" + t + ": " + s.used + " of " + s.budget);
    assert.equal(s.mistakes.length + s.dropped.patterns, p); assert.equal(s.topics.length + s.dropped.topics, t);
  });
  const small = Sh.build({ budget: 30, patterns: patterns(10), topics: topics(10) });
  assert.ok(small.used <= small.budget && small.dropped.patterns + small.dropped.topics > 0);
});
test("sheet: wrong-but-Sure patterns come first, then the most frequent; topics keep their rank", () => {
  const s = Sh.build({ patterns: [{ name: "Frequent", count: 9, sure: 0 }, { name: "Sure one", count: 2, sure: 2 }, { name: "Middle", count: 5, sure: 0 }], topics: topics(3) });
  assert.deepEqual(s.mistakes.map(m => m.head.split(" · ")[0]), ["Sure one", "Frequent", "Middle"]);
  assert.match(s.mistakes[0].head, /2 wrong, 2 felt Sure/);
  assert.deepEqual(s.topics.map(t => t.head.split(". ")[0]), ["1", "2", "3"]);
  assert.match(s.topics[0].head, /^1\. Topic 0 · 20% of marks$/);
});
test("sheet: a long bullet is trimmed to a short one, and the mistakes never crowd the 80% topics out entirely", () => {
  const s = Sh.build({ patterns: patterns(30).map(p => Object.assign(p, { fix: "word ".repeat(100) })), topics: topics(6) });
  s.mistakes.forEach(m => m.bullets.forEach(b => assert.ok(b.length <= 150, b.length)));
  assert.ok(s.topics.length >= 2, "topics still get a share: " + s.topics.length);
  assert.ok(s.mistakes.length >= 1);
});
