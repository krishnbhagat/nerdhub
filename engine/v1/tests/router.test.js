"use strict";
const test = require("node:test");
const assert = require("node:assert/strict");
const { createRouter } = require("../core/router.js");

/* a made-up subject's old hashes, shaped like the ones real sites have */
const ALIASES = [
  { from: "t-:topic", to: "topic/:topic" },
  { from: "hub", to: "home" },
  { from: "endterm", to: "exam/et" },
  { from: "sec/:topic/:sec", to: p => "topic/" + p.topic + "/lesson/" + p.sec },
  { from: "old/*", to: p => "topic/" + p.rest },
  { from: "bad", to: () => 5 },
  { from: "t-:topic", to: "never/reached" }
];
const r = createRouter({ aliases: ALIASES, exams: ["q1", "q2", "et"] });

test("every route of the v1 list parses to its own name and params", () => {
  const cases = [
    ["#home", "home", {}], ["#exam/et", "exam", { exam: "et" }], ["#exam/all", "exam", { exam: "all" }], ["#week/5", "week", { n: "5" }],
    ["#topic/knn", "topic", { id: "knn" }], ["#topic/knn/sub/dist", "topic.sub", { id: "knn", sub: "dist" }],
    ["#topic/knn/lesson/s2", "topic.lesson", { id: "knn", section: "s2" }], ["#topic/knn/pyqs", "topic.pyqs", { id: "knn" }],
    ["#topic/knn/test", "topic.test", { id: "knn" }], ["#topic/knn/revise", "topic.revise", { id: "knn" }], ["#pyq/et:640653608747", "pyq", { id: "et:640653608747" }]
  ].concat("practice mock mistakes cards glossary plan things traps coverage examday cheat board search settings panic proof pinned".split(" ").map(p => ["#" + p, p, {}]));
  cases.forEach(([h, name, params]) => { const x = r.parse(h); assert.deepEqual([x.name, x.params, x.known, x.alias], [name, params, true, false], h); });
});
test("a canonical hash round-trips through format()", () => {
  ["#topic/knn/lesson/s2", "#pyq/et:640653608747", "#exam/q2", "#practice", "#topic/a%20b/pyqs"].forEach(h => {
    const x = r.parse(h); assert.equal(r.format(x.name, x.params), h);
  });
  assert.equal(r.format("topic", { id: "a b/c" }), "#topic/a%20b%2Fc");
  assert.equal(r.format("pyq", { id: "et:6" }), "#pyq/et:6", "a colon is kept");
  assert.throws(() => r.format("topic", {}), /needs id/);
  assert.throws(() => r.format("nope"), /unknown route/);
});
test("empty, bare and decorated hashes", () => {
  ["", "#", "#/", undefined, null].forEach(h => assert.equal(r.parse(h).name, "home", String(h)));
  assert.equal(r.parse("topic/knn").name, "topic");                  /* no # */
  assert.equal(r.parse("#topic/knn/").name, "topic");                /* trailing slash */
  assert.equal(r.parse("#topic/knn#section-3").params.id, "knn");    /* a second # is an in-page anchor */
  assert.equal(r.parse("#topic/k%C3%A9").params.id, "ké");
  assert.equal(r.parse("#topic/%E0%A4%A").params.id, "%E0%A4%A", "a bad %-escape is kept as written, not thrown");
});
test("legacy hashes keep working through the alias table, and say so", () => {
  const t = r.parse("#t-knn");
  assert.deepEqual([t.name, t.params, t.known, t.alias, t.hash, t.from], ["topic", { id: "knn" }, true, true, "#topic/knn", "#t-knn"]);
  assert.equal(r.parse("#hub").name, "home");
  const e = r.parse("#endterm"); assert.deepEqual([e.name, e.params.exam, e.alias], ["exam", "et", true]);
  assert.deepEqual(r.parse("#sec/knn/s4").params, { id: "knn", section: "s4" });
  assert.equal(r.parse("#sec/knn/s4").name, "topic.lesson");
  assert.equal(r.parse("#old/knn/pyqs").name, "topic.pyqs");
  assert.equal(r.parse("#old/knn/pyqs").params.id, "knn");
});
test("canonical routes win over an alias; the first alias wins; an alias to nothing, or a bad target, is unknown", () => {
  const x = createRouter({ aliases: [{ from: "home", to: "exam/et" }] }).parse("#home");
  assert.deepEqual([x.name, x.alias], ["home", false]);
  assert.equal(r.parse("#t-knn").hash, "#topic/knn", "the later t-:topic alias never runs");
  assert.equal(r.parse("#bad").known, false);
  assert.equal(createRouter({ aliases: [{ from: "x", to: "nowhere/at/all" }] }).parse("#x").known, false);
});
test("unknown routes are reported, not guessed; exam and week params are checked", () => {
  const u = r.parse("#nonsense/here");
  assert.deepEqual([u.name, u.known, u.alias, u.hash], ["unknown", false, false, "#nonsense/here"]);
  assert.equal(r.parse("#exam/quiz9").known, false, "an exam this subject does not have");
  assert.equal(r.parse("#week/x").known, false);
  assert.equal(createRouter().parse("#exam/anything").known, true, "no exam list given: any exam key passes");
});
test("a subject can add its own routes", () => {
  const x = createRouter({ routes: [["videos", "videos"], ["video", "videos/:vid"]] });
  assert.equal(x.parse("#videos").name, "videos"); assert.equal(x.parse("#videos/v1").params.vid, "v1");
  assert.equal(x.format("video", { vid: "v1" }), "#videos/v1");
});
test("segments that only partly match an alias do not match", () => {
  assert.equal(r.parse("#t-").known, false, "t- with nothing after it");
  assert.equal(r.parse("#t-knn/extra").known, false, "an extra segment");
});
test("attach: routes now and on every hashchange, and stop() stops it", () => {
  const listeners = [], win = { location: { hash: "#t-knn" }, addEventListener: (e, f) => listeners.push([e, f]), removeEventListener: (e, f) => { const i = listeners.findIndex(l => l[1] === f); if (i >= 0) listeners.splice(i, 1); } };
  const seen = [], h = r.attach(win, x => seen.push(x.hash));
  assert.deepEqual(seen, ["#topic/knn"]);
  win.location.hash = "#panic"; listeners.forEach(l => l[1]());
  assert.deepEqual(seen, ["#topic/knn", "#panic"]);
  h.go("#mock"); assert.equal(win.location.hash, "#mock");
  h.stop(); assert.equal(listeners.length, 0);
});
