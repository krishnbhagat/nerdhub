"use strict";
/* The past-questions page in plain Node: code and tables inside choices and steps (both once showed as raw Markdown), the answered view
 * (the slip first, then the method), the figure slot, "try a similar one", the filters, and pinned questions. What needs a real browser
 * (clicking the filters, widths at 360 px) is proved by the browser tests in tests/subjects/. */
const test = require("node:test");
const assert = require("node:assert/strict");
const path = require("node:path");
const { makeApp, surface, S, NOW } = require("./surface_app.js");
const R = require(path.resolve(__dirname, "../core/render.js"));

const Q = surface("_qcard");
const CODE = "```js\nclass A {\n    int x;\n}\n```";
const TABLE = "The state now:\n\n| name | value |\n|---|---|\n| d1 | 3 |";
/* what a student reads: tags and the inside of code blocks removed, so a literal fence or table rule left in the prose shows up */
const prose = h => h.replace(/<pre[\s\S]*?<\/pre>/g, " ").replace(/<[^>]+>/g, " ");
const card = (extra, st, o) => Q.html(Object.assign({ uid: "chk:t1:q9", id: "q9", type: "MCQ", stem: "S", options: ["a", "b", "c", "d"], key: "B", topic: "t1" }, extra), st || Q.newState(), Object.assign({ mode: "pyq", seed: 7 }, o));
const done = (picked, ok) => { const st = Q.newState(); st.phase = "done"; st.tried = true; st.res = { verdict: ok ? "correct" : "incorrect", ok: !!ok }; st.picked = picked; return st; };
/* where a bank choice lands on screen under this seed */
const posOf = (q, index) => require(path.resolve(__dirname, "../core/quiz.js")).present(q, 7).options.findIndex(o => o.index === index);

test("flow() gives block markup only to text that needs it", () => {
  assert.ok(R.isBlock(CODE) && R.isBlock(TABLE));
  assert.ok(!R.isBlock("plain `code` and |x| in maths"), "a lone pipe is not a table");
  assert.ok(!/<p>|<pre/.test(R.flow("plain `x`")));
  assert.ok(/<pre/.test(R.flow(CODE)) && /<table/.test(R.flow(TABLE)));
});
test("code in a choice is a code block with its lines and indentation, not a run of backticks", () => {
  const h = card({ options: [CODE, "```js\nint y;\n```", "c", "d"] });
  assert.equal((h.match(/<pre/g) || []).length, 2);
  assert.ok(!/```/.test(h), "no fence is left");
  assert.ok(/ {4}<span[^>]*>int<\/span>| {4}int/.test(h), "the indentation survives");
  assert.equal((h.match(/data-block="1"/g) || []).length, 2, "only the two code choices are marked as blocks");
  const choices = h.match(/<fieldset class="nh-opts">[\s\S]*?<\/fieldset>/)[0];
  assert.ok(!/<button|tabindex/.test(choices), "no copy button inside a choice: a click there must pick it");
});
test("a table in a worked step is a table, not rows of pipes", () => {
  const h = card({ sol: { steps: [TABLE, "after"] } }, done([0]));
  assert.ok(/<li class="nh-step">[\s\S]*?<table/.test(h));
  assert.ok(!/\|\s*-{3}|\|\s*d1\s*\|/.test(prose(h)), "no raw table rule or row");
});

const NOTES = { A: { why: "A is too small", cause: "Counting once" }, C: { why: "C is too big", cause: "Counting twice" } };
const noted = { options: ["a", "b", "c", "d"], sol: { steps: ["one"], optionNotes: NOTES } };

test("after a wrong pick the slip comes first, about that pick only, and is not repeated under the choice", () => {
  const q = Object.assign({ uid: "chk:t1:q9", type: "MCQ", key: "B" }, noted);
  const h = card(noted, done([posOf(q, 0)]));
  const slip = h.match(/<aside class="nh-slip">[\s\S]*?<\/aside>/);
  assert.ok(slip && slip[0].includes("Counting once") && !slip[0].includes("Counting twice"));
  assert.ok(h.indexOf("nh-slip") < h.indexOf('class="nh-sol"'), "before the worked method");
  assert.equal(h.split("Counting once").length - 1, 1, "said once");
  assert.ok(h.includes("Counting twice"), "the other wrong choice still explains itself");
  assert.ok(!card(noted, done([posOf(q, 1)], true)).includes("nh-slip"), "no slip box after a right answer");
});
test("with only the official key the card says the solution is not written yet", () => {
  const h = card({}, done([0]));
  assert.ok(h.includes("A worked solution for this question is not written yet."));
  assert.ok(!card({ sol: { steps: ["s"] } }, done([0])).includes("not written yet"));
  assert.ok(!card({}).includes("not written yet"), "nothing before an answer");
});
test("hints wait behind a button before an answer", () => {
  assert.ok(card({ hints: ["look left"] }).includes('data-act="hint"'));
  assert.ok(!card({ hints: ["look left"] }).includes("look left"));
  assert.ok(!card({}).includes('data-act="hint"'), "no button without hint data");
});
test("a solution with a figure gets a column for it; one without does not", () => {
  const svg = '<svg viewBox="0 0 10 10"></svg>';
  assert.equal(Q.visualsOf({ sol: { figure: { svg } } }, "sol").length, 1);
  assert.equal(Q.visualsOf({ figure: svg }, "stem").length, 1);
  assert.equal(Q.visualsOf({ figure: "not a picture" }, "stem").length, 0);
  assert.ok(card({ sol: { steps: ["s"], figure: { svg } } }, done([0])).includes('class="nh-sol-side" data-visual="sol"'));
  assert.ok(!card({ sol: { steps: ["s"] } }, done([0])).includes("nh-sol-side"));
});

test("similar(): same kind before same sub-topic, unseen before wrong before right, never itself", () => {
  const q = (uid, concept, sub) => ({ uid, concept, sub });
  const me = q("e:1", "k", "s"), list = [me, q("e:2", "z", "s"), q("e:3", "k", "s"), q("e:4", "k", "t"), q("e:5", "z", "t")];
  assert.equal(S.similar(list, me, { ans: { "e:3": { ok: true, t: 1, n: 1 } } }).uid, "e:4", "unseen beats solved");
  assert.equal(S.similar(list, me, { ans: {} }, ["e:3", "e:4"]).uid, "e:2", "then the same sub-topic");
  assert.equal(S.similar(list, me, { ans: {} }, ["e:2", "e:3", "e:4"]), null, "nothing alike is nothing");
});

const page = (app, name, hash) => surface(name).render({ app, route: app.router.parse(hash), exam: "e1", state: app.store.get(), now: NOW }).html;

test("the past-questions page has the filters, the counter, one square per question and a pin on each card", () => {
  const app = makeApp({ answers: { "e1:1": { ok: true, n: 1, t: NOW, exam: "e1", topic: "t1" } } });
  const base = app.pyqsFor;
  app.pyqsFor = (t, e) => base(t, e).map(q => (q.type === "NAT" ? Object.assign({}, q, { type: "NUM" }) : q)); /* a typed number: filed as SA */
  const h = page(app, "topic", "#topic/t1/pyqs");
  assert.ok(h.includes("4 shown · 1 of 4 solved"));
  for (const f of ['data-f="sub"', 'data-f="year"', 'data-chips="type"', 'data-chips="status"']) assert.ok(h.includes(f), f);
  for (const v of ["MCQ", "MSQ", "SA", "unsolved", "wrong", "pinned"]) assert.ok(h.includes('data-v="' + v + '"'), v);
  assert.equal((h.match(/data-jump=/g) || []).length, 4);
  assert.equal((h.match(/data-q-wrap="1"/g) || []).length, 4);
});
test("a pinned question is not counted as a pinned line of the cheat sheet", () => {
  const app = makeApp();
  app.togglePin("q:e1:1");
  assert.ok(page(app, "cheat", "#cheat").includes('Pinned (<span data-r="npin">0</span>)'));
});

test("key words are highlighted, and a comparison in prose is not mistaken for a highlight", () => {
  assert.equal(R.inline("the ==intercept== moves"), "the <mark>intercept</mark> moves");
  assert.ok(R.inline("so ==$w = 0.2$== holds").includes("<mark>$w = 0.2$</mark>"), "a formula can be marked, equals sign and all");
  assert.ok(!R.inline("a == b or c == d").includes("<mark>"));
  assert.ok(!R.inline("`x ==y== z`").includes("<mark>"), "code is left alone");
});
test("a worked solution ends in one final-answer box naming the right choice", () => {
  const h = card({ options: ["alpha", "beta", "gamma", "delta"], sol: { steps: ["s"] } }, done([0]));
  const box = h.match(/<div class="nh-final">[\s\S]*?<\/div>/);
  assert.ok(box && box[0].includes("beta") && !box[0].includes("alpha"));
  assert.ok(!card({}, done([0])).includes("nh-final"), "without a solution the marked choice already says it");
});
test("a topic with no notes yet opens on its questions and shows no empty tab", () => {
  const app = makeApp();
  app.data.topics.t1 = Object.assign({}, app.data.topics.t1, { sections: [], story: "", remember: undefined, methodCards: undefined, checklist: undefined, test: [] });
  const h = page(app, "topic", "#topic/t1");
  assert.ok(h.includes('data-pyq="1"'), "the questions are right there");
  assert.ok(!/>Lessons<\/a>|>Revise<\/a>/.test(h), "no tab that leads to nothing");
  assert.ok(h.indexOf("nh-filters") < h.indexOf("data-q-wrap") && !/<details class="nh-fold nh-filters" open/.test(h), "the filters wait in a closed drawer");
});
test("a topic with notes still opens on its lessons", () => {
  const h = page(makeApp(), "topic", "#topic/t1");
  assert.ok(!h.includes('data-pyq="1"') && />Lessons<\/a>/.test(h));
});

test("linked steps: the words a step uses are wrapped in the question, a formula whole, and only once the answer is out", () => {
  const q = { stem: "Take the step size $\\eta=0.5$ on\n\n$$\nX=1\n$$\n", sol: { steps: ["one", "two"], stepUses: [["step size", "\\eta=0.5"], ["X=1", "step size"]] } };
  assert.ok(!card(q).includes("data-use"), "nothing is marked before an answer");
  const h = card(q, done([0]));
  assert.ok(h.includes('<span class="nh-use" data-use="0 1">step size</span>'));
  assert.ok(h.includes('<span class="nh-use" data-use="0">$\\eta=0.5$</span>'), "the whole formula");
  assert.ok(h.includes('<div class="nh-dm nh-use" data-use="1">$$X=1$$</div>'), "a displayed formula");
  assert.equal((h.match(/data-act="uses"/g) || []).length, 2);
  assert.equal((h.match(/<li class="nh-step"( hidden)?>/g) || []).length, 2);
  assert.ok(!card({ stem: "S", sol: { steps: ["one"] } }, done([0])).includes('data-act="uses"'), "no button on a step with no words named");
});
test("linked steps: words from the data are escaped and never break the page's own markup", () => {
  const evil = '<img src=x onerror=alert(1)>', q = { stem: "A " + evil + " and a span class", sol: { steps: ["one"], stepUses: [[evil, "span", "class", 7, null]] } };
  const h = card(q, done([0]));
  assert.ok(!/<img/i.test(h));
  assert.ok(h.includes('<span class="nh-use" data-use="0">&lt;img src=x onerror=alert(1)&gt;</span>'));
  assert.ok(!/<<span|<span [^>]*<span/.test(h), "no mark lands inside a tag");
});
test("the trap and the rule are margin notes beside the method, unless a figure has that side", () => {
  const sol = { steps: ["s"], trap: "t", rule: "r" };
  assert.match(card({ sol }, done([0])), /class="nh-margin"><aside class="nh-co nh-co-warn">[\s\S]*nh-co-formula/);
  assert.ok(!card({ sol: Object.assign({ figure: { svg: "<svg></svg>" } }, sol) }, done([0])).includes("nh-margin"));
  assert.ok(card({ sol }, done([0], true)).includes('<div class="nh-split" data-notes>'));
  assert.ok(card({ sol }).includes('<div class="nh-split">'), "one column while answering");
});

test("learn this first: relative addresses from the manifest, escaped; anything that could leave the site is dropped", () => {
  const U = surface("_ui");
  const h = U.learnFirst({ relatedLessons: [{ title: "Basics <b>", url: "../#t-basics", from: "Quiz 2" }, { title: "Bad", url: "javascript:alert(1)" }, { title: "Away", url: "https://example.com/" }, { title: "Sly", url: "//example.com/" }, null] });
  assert.ok(h.includes('href="../#t-basics"') && h.includes("Basics &lt;b&gt;") && h.includes("<small>Quiz 2</small>"));
  assert.ok(!/javascript:|example\.com/.test(h));
  assert.ok(h.includes("Learn this first") && U.learnFirst({ relatedLessons: [{ title: "Basics", url: "../#t-basics" }] }, false, true).includes("Need the basics?"), "a topic that teaches here does not send the student away first");
  assert.equal(U.learnFirst({}), "");
  assert.equal(U.learnFirst({ relatedLessons: [{ title: "x", url: "/abs" }] }), "");
});

test("cover the options: hidden when switched on, offered only on an unanswered choice question, never in a mock or a test", () => {
  const q = { uid: "chk:t1:q9", id: "q9", type: "MCQ", stem: "S", options: ["a", "b", "c", "d"], key: "B", topic: "t1" };
  const cover = on => ({ get: () => on, set: () => {} }), draw = (o, st, extra) => Q.html(Object.assign({}, q, extra), st || Q.newState(), Object.assign({ mode: "pyq", seed: 7 }, o));
  const off = draw({ cover: cover(false) }), on = draw({ cover: cover(true) });
  assert.ok(off.includes('role="switch" aria-checked="false"') && off.includes('data-covered="false"') && !off.includes("nh-veil-card"));
  assert.ok(on.includes('aria-checked="true"') && on.includes('data-covered="true"') && on.includes('data-act="uncover"'));
  const shown = Q.newState(); shown.uncovered = true;
  assert.ok(draw({ cover: cover(true) }, shown).includes('data-covered="false"'), "uncovered once asked");
  for (const mode of ["mock", "test", "test-open"]) assert.ok(!/nh-veil|nh-switch/.test(draw({ cover: cover(true), mode })), mode);
  assert.ok(!/nh-veil|nh-switch/.test(draw({ cover: cover(true), readonly: true })));
  assert.ok(!/nh-veil|nh-switch/.test(draw({ cover: cover(true) }, done([0]))), "answered");
  assert.ok(!/nh-veil|nh-switch/.test(draw({ cover: cover(true) }, null, { type: "SA", options: undefined, key: ["1"] })), "a typed answer has nothing to cover");
  assert.ok(!/nh-veil|nh-switch/.test(draw({})), "no preference handed in, no switch");
});

test("a stepped picture sits under the worked method, not in the figure's side column", () => {
  const visual = { t: "player", frames: [] };
  const html = card({ sol: { steps: ["s"], visual } }, done([0]));
  assert.ok(html.includes('data-visual="steps"'));
  assert.ok(!html.includes("nh-sol-side"));
  assert.deepEqual(Q.visualsOf({ sol: { visual } }, "steps"), [visual]);
});

test("a solved question with no picture of its own borrows its lesson's stepper, and says it is another example", () => {
  const lent = { blocks: [{ t: "player", frames: [{}, {}] }], title: "Widen <b>it</b>", href: "#topic/t/lesson/s" }, sol = { steps: ["s"], trap: "t", rule: "r" };
  const html = card({ sol }, done([0]), { lent });
  assert.ok(html.includes('data-visual="lent"') && html.includes("nh-solx-lent"));
  assert.match(html, /the same idea on a different example, not this question/);
  assert.ok(html.includes('href="#topic/t/lesson/s"') && !html.includes("<b>it</b>"));
  assert.ok(html.indexOf("Worked method") < html.indexOf('data-visual="lent"'), "the working comes first");
  /* never over a picture the question has, before the answer, or with no working to stand beside */
  for (const own of [{ figure: { svg: "<svg></svg>" } }, { visual: { t: "player", frames: [] } }]) assert.ok(!card({ sol: Object.assign({}, sol, own) }, done([0]), { lent }).includes("nh-solx-lent"));
  assert.ok(!card({ sol }, Q.newState(), { lent }).includes("nh-lent"));
  assert.ok(!card({ sol: null }, done([0]), { lent }).includes("nh-lent"));
});
test("a solution opens in the view the student chose last, and an unknown one falls back to both sides", () => {
  const sol = { steps: ["s"], visual: { t: "player", frames: [] } }, view = v => ({ view: { get: () => v, set() {} } });
  assert.match(card({ sol }, done([0]), view("steps")), /class="nh-solx" data-view="steps"/);
  assert.match(card({ sol }, done([0]), view("nonsense")), /data-view="split"/);
  assert.match(card({ sol }, Object.assign(done([0]), { view: "visual" }), view("steps")), /data-view="visual"/);
});
