"use strict";
/* core/share.js: links that carry their own data (a route, a mistake list) and the offline exam-pack file. Everything in a link or a file is distrusted. */
const test = require("node:test");
const assert = require("node:assert/strict");
const H = require("../core/share.js");

test("base64url round-trips any text, including accents, CJK and emoji, without padding or unsafe characters", () => {
  ["", "a", "ab", "abc", "abcd", "Café ± ✓", "中文", "😀 mixed"].forEach(t => {
    const e = H.encodeText(t);
    assert.match(e, /^[A-Za-z0-9_-]*$/, JSON.stringify(t)); assert.equal(H.decodeText(e), t);
  });
  assert.equal(H.decodeText("***"), null); assert.equal(H.decodeText("_w"), null, "a lone invalid UTF-8 byte is refused");
});
test("a study route link round-trips, keeps the order, and refuses to point at a share or a pack", () => {
  const steps = ["#topic/knn", "#topic/knn/lesson/intro", "#practice"];
  const tok = H.routeToken("Week 3 <b>plan</b>", steps.concat(["#share/v1.x", "#pack", "javascript:alert(1)", "http://evil.test", 7]));
  assert.ok(tok.startsWith("v1.") && tok.length <= H.MAX_TOKEN);
  const d = H.decode(tok);
  assert.equal(d.kind, "route"); assert.deepEqual(d.steps, steps); assert.equal(d.title, "Week 3 b plan /b", "markup characters are stripped from the title");
  assert.equal(H.routeToken("x", []), null); assert.equal(H.routeToken("x", ["javascript:1"]), null);
  assert.equal(H.decode(H.routeToken("many", Array.from({ length: 30 }, (_, i) => "#topic/t" + i))).steps.length, H.MAX_STEPS);
});
test("a mistake-list link carries topic and id pairs only, in order, and never an answer", () => {
  const list = [{ uid: "et:101", topic: "knn", resp: [2], ok: false, conf: "Sure" }, { uid: "et:102", topic: "svm" }, { uid: "bad id", topic: "svm" }, { uid: "et:103", topic: null }];
  const tok = H.mistakesToken(list, { exam: "et", title: "My misses" });
  const raw = H.decodeText(tok.slice(3));
  assert.ok(!/resp|conf|"ok"/.test(raw), "no answers in the link: " + raw);
  const d = H.decode(tok);
  assert.equal(d.kind, "mistakes"); assert.equal(d.exam, "et"); assert.equal(d.title, "My misses");
  assert.deepEqual(d.questions, [{ topic: "knn", uid: "et:101" }, { topic: "svm", uid: "et:102" }]);
  assert.equal(H.mistakesToken([], {}), null);
});
test("a long mistake list is cut to fit an address, never over the limit", () => {
  const list = Array.from({ length: 200 }, (_, i) => ({ uid: "et:" + (640000000000 + i * 977), topic: "topic-number-" + (i % 7) }));
  const tok = H.mistakesToken(list, { exam: "et", title: "x".repeat(200) });
  assert.ok(tok.length <= H.MAX_TOKEN, tok.length);
  const n = H.decode(tok).questions.length; assert.ok(n >= 1 && n <= H.MAX_QS, "kept " + n);
});
test("decode distrusts a token: unknown topics are dropped, junk and wrong shapes are null, nothing throws", () => {
  const tok = H.mistakesToken([{ uid: "et:1", topic: "knn" }, { uid: "et:2", topic: "intruder" }], { exam: "et" });
  assert.deepEqual(H.decode(tok, { topics: ["knn", "svm"] }).questions, [{ topic: "knn", uid: "et:1" }]);
  assert.equal(H.decode(H.mistakesToken([{ uid: "et:2", topic: "intruder" }], {}), { topics: ["knn"] }), null, "nothing left means no list");
  [null, undefined, "", "v2.abc", "v1.", "v1.***", "v1." + H.encodeText("not json"), "v1." + H.encodeText('{"k":"x"}'), "v1." + H.encodeText('{"k":"m","q":"no"}'),
    "v1." + H.encodeText(JSON.stringify({ k: "m", q: [[1, 2], ["a b", "c"], ["<s>", "x"]] })), "v1." + H.encodeText(JSON.stringify({ k: "r", s: ["#share/v1.a", "x"] })), "v1." + "A".repeat(5000), 42, {}].forEach(bad => assert.equal(H.decode(bad), null, String(bad).slice(0, 30)));
});

const q = (n, extra) => Object.assign({ uid: "et:" + n, id: String(n), type: "MCQ", stem: "Stem " + n, options: ["a", "b"], key: "A", marks: 2, topic: "knn" }, extra);
test("a pack is a file of full questions for one course, with no answers and no extra fields", () => {
  const text = H.buildPack({ slug: "demo", exam: "et", title: "Night before", now: 5, questions: [q(1, { resp: [0], secret: "x", sol: { why: "because" } }), q(2)] });
  const v = H.validatePack(text, { slug: "demo" });
  assert.equal(v.ok, true, v.errors.join("; ")); assert.equal(v.pack.questions.length, 2); assert.equal(v.pack.title, "Night before"); assert.equal(v.pack.exam, "et");
  assert.ok(!("resp" in v.pack.questions[0]) && !("secret" in v.pack.questions[0]), "only a question's own fields survive");
  assert.equal(v.pack.questions[0].sol.why, "because");
});
test("validatePack refuses what it should, each with a plain reason", () => {
  const ok = H.buildPack({ slug: "demo", exam: "et", now: 1, questions: [q(1)] }), has = (t, re) => { const v = H.validatePack(t, { slug: "demo" }); assert.equal(v.ok, false); assert.match(v.errors[0], re); };
  has("not json", /could not be read/);
  has("{}", /not an exam pack/);
  has(JSON.stringify({ kind: "nerdhub-exam-pack", v: 2, slug: "demo", questions: [] }), /not an exam pack/);
  has(ok.replace('"slug":"demo"', '"slug":"other"'), /different course/);
  has("x".repeat(H.MAX_PACK_CHARS + 1), /too large/);
  has(JSON.stringify({ kind: "nerdhub-exam-pack", v: 1, slug: "demo", questions: Array.from({ length: 200 }, (_, i) => q(i)) }), /too many/);
  has(JSON.stringify({ kind: "nerdhub-exam-pack", v: 1, slug: "demo", questions: [{ uid: "bad id", stem: "s" }, { uid: "et:2" }, { uid: "et:3", stem: "s", type: "WAT" }] }), /Question 1: a missing or odd id/);
  assert.equal(H.validatePack(undefined, { slug: "demo" }).ok, false);
  const mixed = JSON.parse(ok); mixed.questions.push({ uid: "et:9" });
  const v = H.validatePack(JSON.stringify(mixed), { slug: "demo" });
  assert.equal(v.ok, true); assert.equal(v.pack.questions.length, 1); assert.match(v.errors[0], /Question 2: no text/, "a bad question is skipped and named, the rest load");
});
