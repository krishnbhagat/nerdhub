"use strict";
/* Teacher mode (surfaces/_teacher.js): the slide shapes it reads, what it holds back, and which past questions a slide ends on. */
const test = require("node:test");
const assert = require("node:assert/strict");
const { makeApp, surface, NOW, EVIL } = require("./surface_app.js");
const T = surface("_teacher");

const slide = o => Object.assign({ sec: "s1", title: "Title " + EVIL, ask: "Ask " + EVIL, plain: "Plain " + EVIL, chain: ["one " + EVIL, "two"],
  contrast: { head: ["Left " + EVIL, "Right"], rows: [["Row " + EVIL, "l " + EVIL, "r"]], tone: ["ok", "bad\" onclick=\"x"] }, syntax: "if (a < b) " + EVIL,
  cue: ["shows " + EVIL, "check " + EVIL], trap: "TRAP " + EVIL }, o);
const hostile = h => ["<img", "<script", " onerror=", " onclick="].filter(x => new RegExp(x.replace(/[=<]/g, "\\$&") + "(?![^<>]*&)", "i").test(h.replace(/&[a-z#0-9]+;[^<>"]*/gi, "")));
const draw = (app, raw, o) => T.slideHtml(Object.assign({ raw, i: 0, n: 1, topic: app.data.topics.t1, entry: null, tries: { exact: true, list: [] }, lang: "x", hue: "nh-hue-1" }, o));

const teaching = () => {
  const app = makeApp();
  app.manifest.teacher = { file: "js/data/teacher.js", lang: "x" };
  app.data.teacher = { t1: { opening: "Open " + EVIL, board: [slide(), slide({ sec: "", title: "Second" })] } };
  return app;
};
const render = (app, hash) => {
  const s = surface("topic"), r = app.router.parse(hash);
  return s.render({ app, route: r, exam: "e1", state: app.store.get(), now: NOW }).html;
};

test("the tab and the page appear only when the manifest names a Teacher mode file", () => {
  assert.ok(!/Teacher mode/.test(render(makeApp(), "#topic/t1")));
  const app = teaching(), html = render(app, "#topic/t1/teacher");
  assert.match(render(app, "#topic/t1"), /href="#topic\/t1\/teacher"/);
  assert.equal((html.match(/data-go="/g) || []).length, 2, "one numbered button a slide");
  assert.deepEqual(hostile(html), []);
  app.data.teacher = {};
  assert.match(render(app, "#topic/t1/teacher"), /no Teacher mode for this topic yet/);
});

test("the file is fetched only for Teacher mode, and a file that does not load is an error the page can retry", async () => {
  const app = teaching(), s = surface("topic"), asked = [];
  app.loadData = async f => { asked.push(f); return false; };
  await s.need({ app, route: app.router.parse("#topic/t1"), exam: "e1" });
  assert.deepEqual(asked, []);
  await assert.rejects(s.need({ app, route: app.router.parse("#topic/t1/teacher"), exam: "e1" }), /teacher\.js/);
  assert.deepEqual(asked, ["js/data/teacher.js"]);
});

test("a slide escapes everything, takes no tone from the data, and keeps the trap covered until asked", () => {
  const app = teaching(), html = draw(app, slide());
  assert.deepEqual(hostile(html), []);
  assert.ok(!/data-tone="bad&quot;|data-tone="bad"/.test(html), "an unknown tone falls back");
  assert.match(html, /data-r="trap" tabindex="-1" hidden/);
  assert.match(draw(app, slide(), { seen: { trap: true } }), /data-r="guess" hidden/);
  assert.ok(!/undefined|NaN|\[object/.test(draw(app, { title: "Bare" }).replace(/<[^>]+>/g, " ")), "a slide with only a title");
  assert.ok(!/nh-trapcard|nh-vs|nh-chain/.test(draw(app, { title: "Bare" })));
});

test("the other ways a file may write a slide read the same", () => {
  const a = T.normalise({ t: "T", vs: { head: ["x", "y"], rows: [["r", "1", "2"]] }, rule: "$a=b$", cue: "one line" });
  assert.equal(a.title, "T");
  assert.deepEqual(a.versus.head, ["x", "y"]);
  assert.equal(a.rule, "$a=b$");
  assert.equal(a.cue, "one line");
  const topic = { sections: [] };
  assert.deepEqual(T.detailOf(topic, null, { detail: [{ t: "p", md: "m" }, { t: "player" }] }, 0).blocks, [{ t: "p", md: "m", text: "m" }]);
  const part = T.detailOf(topic, { parts: [["name", "the question", [{ t: "p", text: "b" }], "the trick"]] }, {}, 0);
  assert.equal(part.intro, "the question");
  assert.equal(part.blocks.length, 2);
});

test("a slide ends on its lesson's past questions, wrong ones first; with no match it says they are from the topic", () => {
  const q = (uid, o) => Object.assign({ uid }, o);
  const pyqs = [q("a", { sec: "s1" }), q("b", { sec: "s2", concept: "c2" }), q("c", { sec: "s1" }), q("d", { sec: "s1" }), q("e", { sec: "s1" })];
  const topic = { sections: [{ id: "s1", concepts: ["c1"] }, { id: "s9", concepts: ["c2"] }] };
  const ans = { a: { ok: true, n: 1, t: 1 }, d: { ok: false, n: 1, t: 1 } };
  const byLesson = T.tryFor(topic, { sec: "s1" }, 0, pyqs, ans);
  assert.equal(byLesson.exact, true);
  assert.deepEqual(byLesson.list.map(x => x.uid), ["d", "c", "e"], "wrong, then new, then solved; three at most");
  assert.deepEqual(T.tryFor(topic, { sec: "s9" }, 0, pyqs, {}).list.map(x => x.uid), ["b"], "by the lesson's concept when no question names the lesson");
  const loose = T.tryFor(topic, {}, 1, pyqs, {});
  assert.equal(loose.exact, false);
  assert.deepEqual(loose.list.map(x => x.uid), ["d", "e", "a"], "three further along for the second slide");
  assert.deepEqual(T.tryFor(topic, {}, 0, [], {}).list, []);
});
