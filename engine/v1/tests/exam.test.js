"use strict";
/* core/exam.js: the T-n clock, the T-7..T-0 plan, the hours triage, marks covered and the honest readiness band. */
const test = require("node:test");
const assert = require("node:assert/strict");
const E = require("../core/exam.js");

const IST = 330;
const at = (iso, tz) => Date.parse(iso) - (tz || 0) * 60000;   /* the instant a local clock reads `iso` (given as if UTC) */

test("clock: T-n counts calendar days in the student's own zone, the exam day is T-0, a past one is not counted", () => {
  const exam = "2027-01-10";
  assert.deepEqual(E.clock(exam, at("2027-01-03T10:00:00Z", IST), IST).days, 7);
  assert.equal(E.clock(exam, at("2027-01-09T23:59:00Z", IST), IST).t, "T-1");
  assert.equal(E.clock(exam, at("2027-01-10T00:01:00Z", IST), IST).t, "T-0");
  assert.equal(E.clock(exam, at("2027-01-10T00:01:00Z", IST), IST).state, "today");
  const past = E.clock(exam, at("2027-01-11T09:00:00Z", IST), IST);
  assert.equal(past.state, "past"); assert.equal(past.t, ""); assert.equal(past.panic, false);
  /* the same instant is a different calendar day in two zones */
  const instant = Date.parse("2027-01-09T20:00:00Z");
  assert.equal(E.clock(exam, instant, 0).days, 1);
  assert.equal(E.clock(exam, instant, IST).days, 0, "20:00 UTC is already the 10th in India");
});
test("clock: Panic Mode belongs on screen from 48 hours out, through the exam day, and not before", () => {
  const exam = "2027-01-10";
  assert.equal(E.clock(exam, at("2027-01-07T00:00:00Z", IST), IST).panic, false, "72 hours");
  assert.equal(E.clock(exam, at("2027-01-07T23:00:00Z", IST), IST).panic, false, "49 hours");
  assert.equal(E.clock(exam, at("2027-01-08T00:00:00Z", IST), IST).panic, true, "exactly 48 hours");
  assert.equal(E.clock(exam, at("2027-01-09T12:00:00Z", IST), IST).panic, true);
  assert.equal(E.clock(exam, at("2027-01-10T08:00:00Z", IST), IST).panic, true, "on the exam day itself");
  assert.equal(E.clock(exam, at("2027-01-11T08:00:00Z", IST), IST).panic, false, "after it");
  assert.equal(E.clock(exam, at("2027-01-09T00:00:00Z", IST), IST).hoursLeft, 24);
});
test("clock: an undated exam degrades, it never throws", () => {
  ["", null, undefined, "2027-01", "soon", "2027-02-30", "2027-13-01", "10/01/2027"].forEach(d => {
    const c = E.clock(d, 1e12, 0);
    assert.equal(c.state, "undated", String(d)); assert.equal(c.days, null); assert.equal(c.panic, false); assert.equal(c.t, "");
  });
  assert.equal(E.clock("2027-01-10", NaN, 0).state, "undated");
  assert.deepEqual(E.parseDay("2028-02-29"), { y: 2028, m: 2, d: 29 });
  assert.equal(E.parseDay("2027-02-29"), null, "2027 is not a leap year");
});

const ROWS = [
  { id: "big-slow", name: "Big and slow", marks: 40, minutes: 160 },
  { id: "small-quick", name: "Small and quick", marks: 10, minutes: 20 },
  { id: "mid", name: "Mid", marks: 30, minutes: 60 },
  { id: "known", name: "Known well", marks: 30, minutes: 30, ready: 0.95 }
];
test("rate: marks still to win per minute; a topic is never counted as more than 90% had", () => {
  const known = E.rate(ROWS[3]);
  assert.equal(known.ready, 0.9); assert.equal(known.gain, 3); assert.equal(known.perMinute, 0.1);
  assert.equal(E.rate({ id: "x", marks: 20, minutes: 0 }).minutes, 1, "no division by zero");
  assert.deepEqual(E.ranked(ROWS).map(r => r.id), ["mid", "small-quick", "big-slow", "known"], "equal rates: the bigger gain first");
});
test("triage packs the topics in marks-per-minute order and skips only what no longer fits", () => {
  const t = E.triage({ minutes: 90, rows: ROWS });
  assert.deepEqual(t.picked.map(r => r.id), ["mid", "small-quick"], "0.5 and 0.5 per minute first (ties by gain), then nothing else fits 90");
  assert.equal(t.usedMinutes, 80); assert.equal(t.leftMinutes, 10);
  assert.equal(t.picked[1].startMin, 60); assert.equal(t.picked[1].endMin, 80);
  assert.equal(t.totalMarks, 110); assert.equal(t.coveredMarks, 40); assert.equal(t.coveredPct, 36);
  assert.deepEqual(t.skipped.map(r => r.id).sort(), ["big-slow", "known"].sort(), "a small topic is still tried after a big one is skipped");
  const wide = E.triage({ minutes: 60 * 6, rows: ROWS });
  assert.equal(wide.picked.length, 4); assert.equal(wide.coveredPct, 100); assert.equal(wide.skipped.length, 0);
  assert.equal(E.triage({ minutes: 0, rows: ROWS }).picked.length, 0);
  assert.equal(E.triage({ minutes: NaN, rows: ROWS }).picked.length, 0);
  assert.equal(E.triage({ minutes: 60, rows: [] }).coveredPct, 0);
});
test("triage is deterministic: same input, same plan; input order does not matter", () => {
  const a = E.triage({ minutes: 120, rows: ROWS }), b = E.triage({ minutes: 120, rows: ROWS.slice().reverse() });
  assert.deepEqual(a, b);
});
test("topicMinutes: skim the lessons, redo the marks, never under 15", () => {
  assert.equal(E.topicMinutes(60, 20), 66);
  assert.equal(E.topicMinutes(0, 2), 15);
  assert.equal(E.topicMinutes(undefined, undefined), 15);
});
test("marksCovered: a topic counts once it is ticked Revised or 70% ready", () => {
  const c = E.marksCovered([{ marks: 40, ready: 0.7 }, { marks: 30, ready: 0.2, revised: true }, { marks: 30, ready: 0.69 }]);
  assert.deepEqual(c, { covered: 70, total: 100, pct: 70, topics: 3, coveredTopics: 2 });
  assert.deepEqual(E.marksCovered([]), { covered: 0, total: 0, pct: 0, topics: 0, coveredTopics: 0 });
});

const TOPICS = [1, 2, 3, 4, 5, 6].map(i => ({ id: "t" + i, name: "Topic " + i, marks: 60 - i * 5, minutes: 60 }));
test("dailyPlan: eight days with a theme and tasks each; learning days share the ranking without repeating a topic", () => {
  const seen = [];
  for (let d = 7; d >= 0; d--) {
    const p = E.dailyPlan({ day: d, topics: TOPICS, mistakes: 3, dayMinutes: 120 });
    assert.equal(p.t, "T-" + d); assert.ok(p.title && p.why); assert.ok(p.tasks.length >= 1, "T-" + d + " has something to do");
    p.tasks.forEach(t => { assert.ok(t.id.startsWith("t" + d + "-") && t.label && t.minutes > 0 && t.route.name, "task shape " + t.id); });
    assert.equal(p.minutes, p.tasks.reduce((a, t) => a + t.minutes, 0));
    p.tasks.filter(t => t.kind === "learn").forEach(t => seen.push(t.route.params.id));
  }
  assert.equal(new Set(seen).size, seen.length, "a topic is learned on one day only: " + seen.join(","));
  assert.ok(seen.length >= 5, "most topics get a day: " + seen.length);
  assert.equal(E.dailyPlan({ day: 3, topics: [] }).tasks[0].kind, "mock", "T-3 is the full mock");
  assert.ok(E.dailyPlan({ day: 1, topics: [] }).tasks.some(t => t.route.name === "sheet"), "T-1 prints the last-night sheet");
  assert.ok(E.dailyPlan({ day: 0, topics: [] }).tasks.every(t => t.kind === "checklist"), "T-0 adds nothing new");
  assert.equal(E.dailyPlan({ day: 99, topics: [] }).day, 7, "days are clamped to T-7");
  assert.equal(E.dailyPlan({ day: 4, topics: TOPICS, mistakes: 0 }).tasks.some(t => t.route.name === "mistakes"), false, "no mistakes, no mistake drill");
});
test("dailyPlan respects the day's minutes: a topic too big for any day is not placed", () => {
  const p = E.dailyPlan({ day: 6, topics: [{ id: "huge", marks: 90, minutes: 400 }, { id: "ok", marks: 20, minutes: 40 }], dayMinutes: 120 });
  assert.deepEqual(p.tasks.filter(t => t.kind === "learn").map(t => t.route.params.id), ["ok"]);
});

const topicStats = (n, r, marks) => ({ marks: marks || 10, answered: n, right: r });
test("readiness: nothing until there are 20 answers over at least half the marks, and it says what is missing", () => {
  const few = E.readiness({ topics: [topicStats(5, 5), topicStats(0, 0, 30)] });
  assert.equal(few.enough, false); assert.match(few.need, /15 more answered questions/); assert.match(few.need, /at least half the past marks/); assert.equal(few.text, "");
  const narrow = E.readiness({ topics: [topicStats(40, 30, 10), topicStats(0, 0, 90)] });
  assert.equal(narrow.enough, false); assert.ok(!/more answered/.test(narrow.need)); assert.match(narrow.need, /now 10%/);
  assert.equal(E.readiness({ topics: [] }).enough, false);
  assert.equal(E.readiness(undefined).enough, false);
});
test("readiness: 'about X ± Y' with a band that narrows as evidence grows and widens for unseen topics", () => {
  const small = E.readiness({ topics: [topicStats(10, 7), topicStats(10, 7), topicStats(0, 0)] });
  const big = E.readiness({ topics: [topicStats(100, 70), topicStats(100, 70), topicStats(0, 0)] });
  assert.equal(small.enough, true); assert.equal(big.enough, true);
  assert.ok(big.plusMinus < small.plusMinus, "more answers, a tighter band: " + big.plusMinus + " vs " + small.plusMinus);
  assert.match(big.text, /^about \d+% ± \d+$/);
  const all = E.readiness({ topics: [topicStats(100, 70), topicStats(100, 70), topicStats(100, 70)] });
  assert.ok(all.plusMinus < big.plusMinus, "an unseen topic costs certainty");
  assert.ok(Math.abs(all.pct - 70) <= 1, "the centre is the right-rate: " + all.pct);
  assert.ok(all.low <= all.pct && all.pct <= all.high && all.low >= 0 && all.high <= 100);
  const perfect = E.readiness({ topics: [topicStats(30, 30), topicStats(30, 30)] });
  assert.equal(perfect.high, 100); assert.ok(perfect.pct < 100, "never claims 100%: " + perfect.pct);
  assert.ok(perfect.plusMinus >= 1);
});
test("readiness ignores nonsense counts (right above answered, negatives)", () => {
  const r = E.readiness({ topics: [{ marks: 10, answered: 30, right: 99 }, { marks: -5, answered: -3, right: -1 }] });
  assert.equal(r.enough, true); assert.ok(r.pct >= 0 && r.pct <= 100);
});
