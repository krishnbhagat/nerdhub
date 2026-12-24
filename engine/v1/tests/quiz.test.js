"use strict";
const test = require("node:test");
const assert = require("node:assert/strict");
const quiz = require("../core/quiz.js");
const { present, grade, toNumber } = quiz;

const mcq = (o) => Object.assign({ id: "1", uid: "et:1", type: "MCQ", options: ["a", "b", "c", "d"], key: [2], marks: 2 }, o);
const msq = (o) => Object.assign({ id: "2", uid: "et:2", type: "MSQ", options: ["a", "b", "c", "d"], key: [0, 2], marks: 4 }, o);
const num = (o) => Object.assign({ id: "3", uid: "et:3", type: "SA", key: ["0.6"], marks: 3 }, o);

/* ---------- present ---------- */
test("present: same question and seed give the same order; another seed or question gives (usually) another", () => {
  const q = mcq({ options: ["a", "b", "c", "d", "e", "f"] });
  assert.deepEqual(present(q, 7).order, present(q, 7).order);
  const orders = new Set([1, 2, 3, 4, 5, 6, 7, 8].map(s => present(q, s).order.join()));
  assert.ok(orders.size > 3, "seeds should differ");
  assert.notDeepEqual(present(q, 7).order, present(Object.assign({}, q, { uid: "et:other" }), 7).order);
});
test("present: over many seeds every option lands in every position about equally often (no position is predictable)", () => {
  const n = 4, counts = Array.from({ length: n }, () => Array(n).fill(0)), runs = 1200;
  for (let s = 0; s < runs; s++) present(mcq(), s).order.forEach((orig, pos) => { counts[orig][pos]++; });
  counts.forEach(row => row.forEach(c => assert.ok(c > runs / n * 0.8 && c < runs / n * 1.2, "position counts " + JSON.stringify(counts))));
});
test("present: the order is a permutation, letters follow display position, and the key letters are read off the screen", () => {
  for (let seed = 0; seed < 40; seed++) {
    const p = present(mcq(), seed);
    assert.deepEqual(p.order.slice().sort(), [0, 1, 2, 3]);
    assert.deepEqual(p.options.map(o => o.letter), ["A", "B", "C", "D"]);
    p.options.forEach((o, pos) => { assert.equal(o.text, ["a", "b", "c", "d"][o.index]); assert.equal(p.letterOf(o.index), "ABCD"[pos]); });
    assert.deepEqual(p.keyLetters(), ["ABCD"[p.order.indexOf(2)]], "the letter of option c, wherever it is shown");
  }
});
test("present: toOriginal turns what was ticked on screen into bank option indices, sorted, ignoring junk and repeats", () => {
  const p = present(msq(), 3);
  const shown = [p.displayOf(2), p.displayOf(0), p.displayOf(2), 99, -1, 1.5];
  assert.deepEqual(p.toOriginal(shown), [0, 2]);
});
test("present: nothing is shuffled for shuffle:false, true/false, or options that point at each other or at a picture", () => {
  const same = q => assert.deepEqual(present(q, 5).order, q.options ? q.options.map((_, i) => i) : [0, 1]);
  same(mcq({ shuffle: false }));
  same({ id: "t", type: "TF", key: true });
  same(mcq({ options: ["x", "y", "both A and B", "z"] }));
  same(mcq({ options: ["x", "y", "z", "None of the above"] }));
  same(mcq({ options: ["Option A", "Option B", "Option C", "Option D"] }));
  assert.equal(present(mcq({ options: ["A", "B", "C", "D"] }), 1).shuffled, true, "plain one-letter answers are ordinary options");
  assert.equal(present(mcq({ options: ["x", "y", "z", "w"] }), 1).shuffled, true);
  assert.equal(present(mcq({ shuffle: false }), 1).shuffled, false);
});
test("present: typed questions have no options; a comprehension child takes its child type; a one-option question is left alone", () => {
  const p = present(num(), 1); assert.deepEqual(p.options, []); assert.equal(p.isText, true);
  assert.equal(present({ id: "c", type: "COMP", childType: "MSQ", options: ["a", "b"], key: [0] }, 1).multi, true);
  assert.equal(present(mcq({ options: ["only"] }), 1).shuffled, false);
});

/* ---------- numbers ---------- */
test("toNumber: .6 == 0.6 == 0.60, signs, exponents, grouping, U+2212; rejects trailing text and empties", () => {
  assert.equal(toNumber(".6"), 0.6); assert.equal(toNumber("0.60"), 0.6); assert.equal(toNumber(" 4.80 "), 4.8);
  assert.equal(toNumber("-0"), 0); assert.equal(toNumber("+5"), 5); assert.equal(toNumber("1e3"), 1000);
  assert.equal(toNumber("1,234.5"), 1234.5); assert.equal(toNumber("−3"), -3); assert.equal(toNumber("5."), 5);
  ["2abc", "", "  ", "1,23", "--1", "1 2", "abc", null, undefined, "0x10", "NaN", "Infinity"].forEach(x => assert.ok(Number.isNaN(toNumber(x)), JSON.stringify(x)));
});

/* ---------- grade: typed answers ---------- */
test("grade: .6 == 0.60 against a key of 0.6, in either direction, and trailing text is wrong", () => {
  ["0.6", ".6", "0.60", " 0.600 ", "+0.6", "6e-1"].forEach(r => assert.equal(grade(num(), r).verdict, "correct", r));
  assert.equal(grade(num({ key: ["0.60"] }), ".6").verdict, "correct");
  ["0.61", "0.6abc", "0.6 0.6", "six"].forEach(r => assert.equal(grade(num(), r).verdict, "incorrect", r));
  assert.equal(grade(num({ key: ["0"] }), "-0").verdict, "correct");
});
test("grade: a key that is a range (\"lo to hi\", as the official keys have), inclusive at both ends", () => {
  const q = num({ key: ["20.5 to 21.5"] });
  ["20.5", "21", "21.5", "21.50", " 20.50"].forEach(r => assert.equal(grade(q, r).verdict, "correct", r));
  ["20.49", "21.51", "abc"].forEach(r => assert.equal(grade(q, r).verdict, "incorrect", r));
  assert.equal(grade(num({ key: ["0.98 to 1"] }), "1.0").verdict, "correct");
  assert.equal(grade(num({ key: ["43.10 to 43.20"] }), "43.2").verdict, "correct");
});
test("grade: tolerance widens a plain number and a range; range/ranges fields and the legacy {lo,hi} form work", () => {
  assert.equal(grade(num({ key: ["10"], tolerance: 0.05 }), "10.04").verdict, "correct");
  assert.equal(grade(num({ key: ["10"], tolerance: 0.05 }), "10.06").verdict, "incorrect");
  assert.equal(grade(num({ key: ["1 to 2"], tolerance: 0.1 }), "2.1").verdict, "correct");
  assert.equal(grade(num({ key: undefined, range: [3, 4] }), "3.5").verdict, "correct");
  assert.equal(grade(num({ key: undefined, ranges: [[1, 2], [8, 9]] }), "8.5").verdict, "correct");
  assert.equal(grade(num({ key: undefined, ranges: [[1, 2], [8, 9]] }), "5").verdict, "incorrect");
  assert.equal(grade(num({ type: "NUM", key: { lo: 2, hi: 3 } }), "2.5").verdict, "correct");
});
test("grade: several accepted answers, altKey (also accepted), lists and text", () => {
  assert.equal(grade(num({ key: ["2", "3"] }), "3").matched, "key");
  assert.equal(grade(num({ key: ["2"], altKey: ["5"] }), "5").matched, "alt");
  assert.equal(grade(num({ key: ["[1, 2]"] }), "[1,2]").verdict, "correct");
  assert.equal(grade(num({ key: ["[1.0, 2]"] }), "[ 1 , 2 ]").verdict, "correct");
  assert.equal(grade(num({ key: ["[1, 2]"] }), "[2, 1]").verdict, "incorrect");
  assert.equal(grade(num({ key: ["Yes"] }), "Yes").verdict, "correct");
  assert.equal(grade(num({ key: ["Yes"] }), "yes").verdict, "incorrect", "text is exact unless caseInsensitive");
  assert.equal(grade(num({ key: ["Yes"], caseInsensitive: true }), " yes ").verdict, "correct");
  assert.equal(grade(num({ key: ["a\nb"] }), "a  \nb\n").verdict, "correct", "line-end spaces and the last newline do not count");
});
test("grade: marks are earned in full; empty answers are unanswered, not wrong", () => {
  assert.equal(grade(num(), "0.6").marks, 3);
  ["", "   ", null, undefined].forEach(r => { const g = grade(num(), r); assert.equal(g.verdict, "unanswered"); assert.equal(g.final, false); assert.equal(g.logMiss, false); });
  assert.equal(grade(mcq(), []).verdict, "unanswered");
});

/* ---------- grade: choices ---------- */
test("grade MCQ: exactly the key; the key may be an index, an array, a letter or a boolean (true/false)", () => {
  assert.equal(grade(mcq(), [2]).verdict, "correct");
  assert.equal(grade(mcq({ key: 2 }), 2).verdict, "correct");
  assert.equal(grade(mcq({ key: "C" }), [2]).verdict, "correct");
  assert.equal(grade(mcq(), [1]).verdict, "incorrect");
  assert.equal(grade(mcq(), [1, 2]).verdict, "incorrect");
  const tf = { id: "t", type: "TF", key: true, marks: 1 };
  assert.equal(grade(tf, [0]).verdict, "correct"); assert.equal(grade(tf, [1]).verdict, "incorrect");
  assert.equal(grade(mcq({ key: [1], altKey: [3] }), [3]).matched, "alt");
});
test("grade MSQ: all correct is full; only correct ones ticked is partial in proportion; any wrong one is zero", () => {
  assert.deepEqual([grade(msq(), [0, 2]).verdict, grade(msq(), [0, 2]).score], ["correct", 1]);
  const p = grade(msq(), [2]);
  assert.deepEqual([p.verdict, p.score, p.marks, p.ok], ["partial", 0.5, 2, false]);
  assert.equal(grade(msq({ key: [0, 1, 2] }), [0, 1]).score.toFixed(4), (2 / 3).toFixed(4));
  assert.deepEqual([grade(msq(), [0, 1]).verdict, grade(msq(), [0, 1]).score, grade(msq(), [0, 1, 2]).marks], ["incorrect", 0, 0]);
  assert.equal(grade(msq({ partial: false }), [2]).verdict, "incorrect", "partial:false is all or nothing");
});
test("grade: a flagged question with no valid key is never scored; so is one with no key at all", () => {
  assert.equal(grade(mcq({ tag: "[FLAG]", key: null }), [1]).verdict, "unscored");
  assert.equal(grade(mcq({ key: undefined }), [1]).verdict, "unscored");
  assert.equal(grade(num({ key: [] }), "1").verdict, "unscored");
  assert.equal(grade(mcq({ tag: "[FLAG]", key: [1] }), [1]).verdict, "correct", "a flag with a key still scores");
});

/* ---------- grade: second try ---------- */
test("second try: a first wrong answer logs one miss, is not final and does not reveal the key (why / first hint)", () => {
  const a = grade(mcq(), [0], { secondTry: true });
  assert.deepEqual([a.final, a.reveal, a.logMiss, a.keepInMistakes, a.ok], [false, "why", true, false, false]);
  assert.equal(grade(num(), "9", { secondTry: true }).reveal, "hint");
  assert.equal(grade(msq(), [2], { secondTry: true }).final, false, "a partial first answer is not final either");
});
test("second try: right at the second attempt is correct but stays in Mistakes; wrong again is final, shows the key, logs no second miss", () => {
  const ok = grade(mcq(), [2], { secondTry: true, attempt: 2 });
  assert.deepEqual([ok.ok, ok.final, ok.keepInMistakes, ok.logMiss, ok.reveal], [true, true, true, false, "key"]);
  const bad = grade(mcq(), [1], { secondTry: true, attempt: 2 });
  assert.deepEqual([bad.ok, bad.final, bad.keepInMistakes, bad.logMiss, bad.reveal], [false, true, false, false, "key"]);
  const first = grade(mcq(), [2], { secondTry: true });
  assert.deepEqual([first.ok, first.final, first.keepInMistakes, first.logMiss], [true, true, false, false]);
});
test("one attempt (PYQs, tests, mocks): a wrong answer is final, logs a miss and reveals the key", () => {
  const g = grade(mcq(), [1]);
  assert.deepEqual([g.final, g.logMiss, g.reveal], [true, true, "key"]);
});
test("a disputed key: shown, never counted, and the card is told whose answer it was", () => {
  const note = answer => ({ sol: { keyNote: { official: "o", verified: "v", answer } } });
  const g = (q, r) => { const x = grade(q, r, { secondTry: true }); assert.deepEqual([x.verdict, x.ok, x.marks, x.final, x.logMiss], ["unscored", null, 0, true, false]); return x.agrees; };
  const one = mcq(note([1, 2]));   /* key 2; 1 is right too */
  assert.deepEqual([g(one, [2]), g(one, [1]), g(one, [0])], ["both", "maths", "neither"]);
  const wrong = mcq(note([1]));
  assert.deepEqual([g(wrong, [2]), g(wrong, [1])], ["key", "maths"]);
  const many = msq(note([1]));
  assert.deepEqual([g(many, [1]), g(many, many.key), g(many, many.key.slice(0, 1).concat(many.key.length > 1 ? [] : [1]))].slice(0, 2), ["maths", "key"]);
  const typed = num(Object.assign({ key: ["24"] }, note(["26", "0.5 to 0.6"])));
  assert.deepEqual([g(typed, "24"), g(typed, "26.0"), g(typed, "0.55"), g(typed, "3")], ["key", "maths", "maths", "neither"]);
  assert.equal(grade(typed, "").verdict, "unanswered");
  const none = mcq(note([]));   /* no choice listed is right: whatever is picked, nothing is counted */
  assert.equal(quiz.isUnscored(none), true);
  assert.deepEqual([g(none, [2]), g(none, [0]), g(none, [1])], ["key", "neither", "neither"]);
  assert.equal(grade(none, []).verdict, "unanswered");
  assert.equal(grade(mcq({ sol: { keyNote: { official: "o", verified: "v" } } }), [2]).verdict, "correct", "a note on the wording alone still scores");
});
test("shownLabel: after an attempt vs without one", () => {
  assert.equal(quiz.shownLabel(0), "Shown without an attempt");
  assert.equal(quiz.shownLabel(1), "Shown after one try");
});
test("pure: grading and presenting change nothing and do not depend on call order", () => {
  const q = Object.freeze(mcq({ options: Object.freeze(["a", "b", "c", "d"]), key: Object.freeze([2]) }));
  const a = present(q, 9), b = present(q, 9);
  assert.deepEqual(a.order, b.order);
  assert.deepEqual(grade(q, [2]), grade(q, [2]));
});
