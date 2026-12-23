"use strict";
/* A lesson page (surfaces/_lesson.js and the new blocks): the lesson list, the plain-words lead, the New words table, the learning
 * order, the step player's text states and plots, and the past question a lesson opens and closes with. */
const test = require("node:test");
const assert = require("node:assert/strict");
const { makeApp, surface, NOW, EVIL } = require("./surface_app.js");
const L = surface("_lesson"), B = surface("_blocks");

const render = (app, hash) => surface("topic").render({ app, route: app.router.parse(hash), exam: "e1", state: app.store.get(), now: NOW }).html;
/* no tag or event handler that came from the data (escaped text inside a quoted attribute is only text) */
const clean = html => assert.ok(!/<img|<script|<[^>]+ on\w+=/i.test(html.replace(/="[^"]*"/g, '=""')), "raw data reached the page");
const words = html => html.replace(/<[^>]+>/g, " ");

const full = () => {
  const app = makeApp(), t = app.data.topics.t1;
  Object.assign(t.sections[0], { plain: "Plainly " + EVIL, terms: [["Word " + EVIL, "Meaning " + EVIL], ["lonely"]], concepts: ["c1"] });
  t.sections[1].concepts = ["c2"];
  return app;
};

test("a lesson leads with plain words, then its goal question, and asks that question again at the end", () => {
  const html = render(full(), "#topic/t1/lesson/s1");
  const order = ["nh-co-plain", 'data-goal="start"', "nh-words", 'data-goal="end"', "nh-lesson-nav"].map(k => html.indexOf(k));
  assert.ok(order.every(i => i >= 0), "every part is there: " + order);
  assert.deepEqual(order.slice().sort((a, b) => a - b), order);
  assert.match(html, /By the end of this lesson, you can solve this/);
  assert.equal((html.match(/data-goalq="/g) || []).length, 2);
  clean(html);
  assert.ok(!/undefined|\[object|NaN/.test(words(html)));
});

test("a lesson with no past question of its own has no goal question, and one without words or plain text shows neither", () => {
  const app = makeApp();
  app.data.topics.t1.sections[1].concepts = ["nobody-asks-this"];
  const html = render(app, "#topic/t1/lesson/s2");
  assert.ok(!html.includes("nh-goal") && !html.includes("nh-words") && !html.includes("nh-co-plain"));
});

test("the goal question is the best one the lesson unlocks: named by the lesson, else solved, then worth the most", () => {
  const t = { sections: [{ id: "s1", title: "a", concepts: ["c1"] }, { id: "s2", title: "b", concepts: ["c2"] }] };
  const q = (id, o) => Object.assign({ id, uid: "e:" + id, type: "MCQ", options: ["a", "b"], key: "A", concept: "c1", marks: 1 }, o);
  const list = [q("1", { marks: 5 }), q("2", { sol: { why: "w" } }), q("3", { sol: { why: "w" }, marks: 3 }), q("4", { concept: "c2" }), q("5", { key: null, marks: 9, sol: {} })];
  assert.equal(L.goalOf(t, t.sections[0], list).id, "3");
  assert.equal(L.goalOf(t, Object.assign({}, t.sections[0], { goal: "e:1" }), list).id, "1");
  assert.equal(L.goalOf(t, t.sections[1], list).id, "4");
  assert.equal(L.goalOf(t, t.sections[0], []), null);
});

test("the closing line compares the first pick with the final answer", () => {
  assert.match(L.said({ ok: false }, { ok: true }), /first pick missed/);
  assert.match(L.said({ ok: true }, { ok: true }), /stuck/);
  assert.match(L.said(null, { ok: true }), /Solved/);
  assert.match(L.said(null, { ok: false }), /Not yet/);
  assert.match(L.said(null, { verdict: "shown", ok: null }), /opened the solution/);
});

test("the lesson list numbers every lesson, marks the open one, and remembers being folded", () => {
  const app = full();
  let html = render(app, "#topic/t1/lesson/s2");
  assert.match(html, /class="nh-lwrap" data-closed="false"/);
  assert.equal((html.match(/class="nh-lr-n"/g) || []).length, 2);
  assert.match(html, /aria-current="page"[^>]*><span class="nh-lr-n" aria-hidden="true">2</);
  assert.match(html, /Hide lessons/);
  assert.match(html, /Lesson 2 of 2: all lessons/);
  app.store.get().prefs.lessonRail = "closed";
  html = render(app, "#topic/t1/lesson/s2");
  assert.match(html, /class="nh-lwrap" data-closed="true"/);
  assert.match(html, /data-lrail="fold" aria-expanded="false"/);
});

test("the learning order comes from what each topic uses, and only the first lesson shows it", () => {
  const app = full(), ts = app.manifest.topics;
  assert.equal(L.orderOf(app, ts[0]), null);
  ts[1].uses = ["t1"];
  const tiers = L.orderOf(app, ts[0]);
  assert.deepEqual(tiers.map(x => x.label), ["You are here", "This opens up"]);
  assert.equal(tiers[1].items[0].href, "", "a topic that is not built is not a link");
  assert.match(render(app, "#topic/t1/lesson/s1"), /nh-orderfold/);
  assert.ok(!render(app, "#topic/t1/lesson/s2").includes("nh-orderfold"));
});

test("an order block draws a chain, escapes it, and links only inside the page", () => {
  const html = B.html({ t: "order", items: [{ title: "First " + EVIL, note: EVIL, href: "javascript:alert(1)" }, { title: "Then", link: "tools " + EVIL, here: true, href: "#topic/x" }] }, {});
  assert.equal((html.match(/nh-order-tier/g) || []).length, 2);
  assert.match(html, /aria-current="step"/);
  assert.match(html, /href="#topic\/x"/);
  assert.ok(!/href="javascript/.test(html));
  clean(html);
});

test("a step can be text: code with its lines lit, a table, variables and output", () => {
  const frames = [{ state: { code: "a\nb\nc", hl: [2], vars: { x: EVIL }, out: EVIL, table: { head: ["h"], rows: [[EVIL]] } }, caption: "one" }, { state: "just words", caption: "two" }];
  const html = B.html({ t: "player", frames }, {});
  assert.equal((html.match(/nh-l-on/g) || []).length, 1);
  assert.match(html, /class="nh-vars"/);
  assert.match(html, /class="nh-out"/);
  assert.ok(!html.includes("No picture for this step"));
  assert.ok(!html.includes('data-a="play"'), "two steps need no Play button");
  clean(html);
});

const plot = { t: "player", title: "P " + EVIL, ax: { x: [-1, 1], y: [-1, 1], xt: [-1, 0, 1], yt: [0] }, key: [["in", "input " + EVIL], ["nonsense\" onx=\"", "other"]],
  frames: [0, 1, 2].map(i => ({ el: [{ t: "arrow", p: [0, 0, 1, i / 2], c: "in" }, { t: "text", p: [0, 0], s: EVIL }, { t: "pt", p: [0, 0], c: "\"><script>" }, { t: "mystery", p: [0] }],
    tel: [["angle " + EVIL, i + "0"]], say: "Step says " + EVIL, math: [["v", "(1, " + i + ")", "on"], ["w", EVIL, "ok"], ["u", "2"]] })) };

test("a plot has a slider above its picture, readings, and a marker on the values the step is about", () => {
  const html = B.html(plot, {});
  assert.ok(html.indexOf('data-r="range"') < html.indexOf('class="nh-plot"'));
  assert.match(html, /<mark>\(1, 0\)<\/mark>/);
  assert.match(html, /aria-label="holds"/);
  assert.match(html, /data-a="play"/);
  clean(html);
  assert.ok(!/NaN|undefined/.test(html));
});

test("a still plane figure is drawn without any plug-in", () => {
  const html = B.html({ t: "fig", plane: { xr: [-4, 4], yr: [-3, 3], ellipses: [{ rx: 3, ry: 1, rot: 45, c: "out", label: EVIL }], vectors: [{ to: [-1, -1], c: "mark", label: "w" }], points: [[1, 1, "P"]], curves: [{ pts: [[0, 0], [1, 1]], close: true }], notes: [[0, 0, "n"]] } }, {});
  assert.match(html, /class="nh-plot"/);
  assert.ok(!/NaN|undefined|needs a viewer/.test(html));
  clean(html);
});

test("a subject's pictures go into the lesson they name, before the block they name", () => {
  const app = makeApp(), s = { id: "s1", core: [{ t: "p", text: "a" }, { t: "p", text: "b" }] };
  assert.equal(L.coreOf(app, "t1", s).length, 2);
  app.manifest.visuals = { file: "v.js" };
  app.data.visuals = [Object.assign({ topic: "t1", sec: "s1", before: 1 }, plot, { t: undefined }), Object.assign({ topic: "t1", sec: "zz", before: 0 }, plot)];
  const out = L.coreOf(app, "t1", s);
  assert.deepEqual(out.map(b => b.t), ["p", "player", "p"]);
  assert.equal(s.core.length, 2, "the lesson data itself is not changed");
  assert.equal(L.file(app.manifest), "v.js");
});

test("a player that asks to be printed carries every step for paper; others carry only the stage", () => {
  const frames = ["one", "two"].map(say => ({ el: [{ t: "pt", p: [0, 0] }], say }));
  const html = B.html({ t: "player", printAll: true, ax: { x: [0, 1], y: [0, 1] }, frames }, {});
  assert.match(html, /nh-player-print/);
  assert.equal((html.match(/<p>two<\/p>/g) || []).length, 1);
  assert.ok(!B.html({ t: "player", ax: { x: [0, 1], y: [0, 1] }, frames }, {}).includes("nh-player-print"));
});

test("Guess first is offered only where the student can step, and off until they turn it on", () => {
  const frames = [{ say: "a" }, { say: "b", ask: "Which one?" }], ctx = (on, stage) => ({ registry: [], stage, guess: { get: () => on, set() {} } });
  const rows = { t: "trace", cols: ["a", "b"], rows: [["1", "2"], ["3", "4"]] };
  for (const b of [{ t: "player", frames }, rows]) for (const stage of [false, true]) {
    const off = B.html(b, ctx(false, stage)), on = B.html(b, ctx(true, stage));
    assert.match(off, /data-a="guess" aria-checked="false"/);
    assert.match(on, /data-a="guess" aria-checked="true"/);
    assert.match(off, /data-r="ask" role="status" hidden/);
    assert.ok(!/Which one\?/.test(off), "the next step's question is not on the page before it is asked");
    assert.ok(!/data-a="guess"/.test(B.html(b, { registry: [], stage })), "no preference handed in, no switch");
  }
  assert.ok(!/data-a="guess"/.test(B.html({ t: "trace", cols: ["a"], rows: [["1"]] }, ctx(true, true))), "one row has no next");
});

/* ---------- a lesson in steps ---------- */
const inSteps = () => {
  const app = full(), s = app.data.topics.t1.sections[0];
  s.core = [{ t: "p", text: "Block zero." }, { t: "p", text: "Block one." }, { t: "p", text: "Block two." }];
  s.quiz = [{ id: "s1-a", type: "SA", stem: "Two plus two?", key: ["4"], sol: { idea: "Add.", steps: ["Start at 2.", "Add 2."], slips: [{ answer: "22", why: "Written side by side.", step: 2 }] }, again: { id: "s1-a2", type: "SA", stem: "Three plus three?", key: ["6"] } }, { id: "s1-b", type: "SA", stem: "Not in a step?", key: ["1"] }];
  s.remember = ["Add " + EVIL];
  s.flow = [{ title: "First " + EVIL, core: [0] }, { title: "Then", core: [2], remember: true }, { title: "Your turn", check: "s1-a" }, { title: "The real one", goal: true }];
  return app;
};
test("a lesson in steps teaches first and keeps everything else, each thing once, under More", () => {
  const html = render(inSteps(), "#topic/t1/lesson/s1"), more = html.slice(html.indexOf('id="nh-flow-more"'), html.indexOf('data-step="0"'));
  assert.equal((html.match(/<section class="nh-fs"/g) || []).length, 4);
  assert.match(html, /id="nh-flow-more" hidden/); assert.match(html, /data-flow="all" aria-pressed="false"/);
  for (const [text, inMore] of [["Block zero.", false], ["Block one.", true], ["Block two.", false], ['data-q="0"', false], ['data-q="1"', true], ["nh-words", true]]) {
    assert.equal(html.split(text).length, 2, text + " stands once"); assert.equal(more.includes(text), inMore, text + " under More");
  }
  assert.ok(html.indexOf("nh-lead") > html.indexOf('data-step="0"') && html.indexOf("nh-lead") < html.indexOf("Block zero."), "the plain words open the first step");
  assert.ok(!html.includes('data-goalq="start"') && html.includes('data-goalq="end"'), "the past question is asked once");
  clean(html); assert.ok(!/undefined|\[object|NaN/.test(words(html)));
});
test("a lesson in steps with no past question drops that step, and Read all is remembered", () => {
  const app = inSteps(); app.data.topics.t1.sections[0].concepts = ["nobody-asks-this"]; app.pref = k => (k === "readAll" ? true : null);
  const html = render(app, "#topic/t1/lesson/s1");
  assert.equal((html.match(/<section class="nh-fs"/g) || []).length, 3);
  assert.match(html, /class="nh-flow" data-view="all"/); assert.match(html, /data-flow="all" aria-pressed="true"/);
});
test("a step is reopened only in the lesson it was left in", () => {
  assert.equal(L.stepAt({ k: "t/a", i: 3 }, "t/a", 5), 3);
  for (const kept of [null, undefined, { k: "t/b", i: 3 }, { k: "t/a", i: 5 }, { k: "t/a", i: -1 }, { k: "t/a", i: "x" }]) assert.equal(L.stepAt(kept, "t/a", 5), 0);
});

const Card = surface("_qcard");
const typed = { id: "x", type: "SA", stem: "How wide?", key: ["0.2"], sol: { idea: "Two over the length.", steps: ["The length is ten.", "Two over ten."], trap: "Adding the parts.", slips: [{ answer: "0.143", why: "The parts were added.", step: 1 }, { answer: "10", why: "That is the length.", step: 2 }] } };
const missedWith = (q, st) => Card.html(q, Object.assign(Card.newState(), { phase: "done", tried: true, res: { verdict: "incorrect", ok: false } }, st), { calm: true, mode: "practice", seed: 1, similar: () => ({ uid: "y", why: "w" }) });
const front = html => html.slice(html.indexOf("nh-calm-r"), html.indexOf('<details class="nh-full"'));
test("a calm miss says where the number comes from, the step that was missed, and offers one like it; the rest is folded", () => {
  const html = missedWith(typed, { text: "0.14" }), top = front(html);
  assert.match(top, /Where 0\.14 comes from/); assert.match(top, /The parts were added\./);
  assert.match(top, /The step you missed <span class="nh-muted">step 1 of 2/); assert.match(top, /The length is ten\./);
  assert.match(top, /data-act="similar">Try one like it/);
  assert.ok(!/nh-co|Two over ten|Adding the parts/.test(top), "nothing else before the fold");
  const fold = html.slice(html.indexOf('<details class="nh-full"'));
  assert.ok(!/^<details class="nh-full" open/.test(fold)); assert.match(fold, /Two over ten\./); assert.match(fold, /Adding the parts\./); assert.match(fold, /Final answer/);
  assert.ok(!/nh-step" hidden/.test(fold), "the working opens whole");
});
test("a calm miss nobody foresaw claims nothing: it names the usual slip and what the question turns on", () => {
  const top = front(missedWith(typed, { text: "7" }));
  assert.ok(!/comes from|step you missed/.test(top)); assert.match(top, /The usual slip here/); assert.match(top, /<h4>The idea<\/h4>/); assert.match(top, /Two over the length/);
  assert.equal(Card.typedSlip(typed, { phase: "done", res: { verdict: "correct" }, text: "0.143" }), null, "a right answer has no slip");
  for (const t of ["-0.143", "0.2", "", "abc", "1.43"]) assert.equal(Card.typedSlip(typed, { phase: "done", res: { verdict: "incorrect" }, text: t }), null, t);
});
test("a calm miss on a choice explains that choice, and keeps the notes on the others in the fold", () => {
  const q = { id: "m", type: "MCQ", stem: "Which?", options: ["stay", "move", "triple"], key: "A", sol: { idea: "I", steps: ["s one", "s two"], optionNotes: { B: { why: "Why b." }, C: { why: "Why c.", cause: "Slip c.", step: 2 } } } };
  const at = [0, 1, 2].find(i => /Why c\./.test(front(missedWith(q, { picked: [i] })))), html = missedWith(q, { picked: [at] }), top = front(html);
  assert.match(top, /Why your choice is wrong/); assert.match(top, /Why c\. Slip c\./); assert.match(top, /s two/); assert.ok(!/Why b\./.test(top));
  assert.ok(!/Why b\./.test(html.slice(0, html.indexOf("nh-calm-r"))), "the choices themselves stay short"); assert.match(html.slice(html.indexOf("nh-full")), /Why b\./);
});
