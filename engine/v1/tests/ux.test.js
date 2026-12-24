"use strict";
/* The UX foundation (PR 3.5A) in plain Node: the question card's teaching anatomy, Mistakes (Sure first, pattern ledger, calibration,
 * drill), the cheat sheet's lookup and pins, Panic Mode's checklist, lock and running total, "Patterns and your first move", the quick
 * read switch, the quiet exam chips, and the pure selectors behind them. Behaviour that needs a DOM (the multiple-select nudge, timers,
 * the rail, Copy) is proved by the browser test in tests/subjects/. */
const test = require("node:test");
const assert = require("node:assert/strict");
const { makeApp, surface, S, NOW, EVIL } = require("./surface_app.js");

const Q = surface("_qcard");
const strip = h => h.replace(/<[^>]+>/g, " ").replace(/\s+/g, " ");
const sure = (extra) => Object.assign({ ok: false, n: 1, t: NOW - 1000, exam: "e1", topic: "t1", concept: "c1", conf: "Sure", pyq: true, marks: 2 }, extra);
const ctxFor = (app, hash) => ({ app, route: app.router.parse(hash), exam: "e1", state: app.store.get(), now: NOW });

/* ---------- the question card ---------- */
const NOTES = { A: { why: "Wrong because " + EVIL, cause: "Looking at the object", outcome: "COMPILE_ERROR" }, B: { why: "Right: it runs", outcome: "RUN_OK" }, C: { why: "Wrong too", cause: "Treating it as static", outcome: "RUN_THROWS" }, D: { why: "Wrong as well", cause: "Guessing", outcome: "SOMETHING_NEW" } };
const mcq = (notes) => ({ uid: "chk:t1:q1", id: "q1", type: "MCQ", stem: "S", options: ["a", "b", "c", "d"], key: "B", topic: "t1", sol: notes ? { optionNotes: notes, steps: ["one", "two", "three"] } : { steps: ["one", "two", "three"] } });
const answered = (picked) => { const st = Q.newState(); st.phase = "done"; st.tried = true; st.res = { verdict: "incorrect", ok: false }; st.picked = picked; return st; };

test("after an answer every option carries a status with a mark and words, and the data's notes explain it", () => {
  const h = Q.html(mcq(NOTES), answered([0]), { mode: "pyq", seed: 7 });
  assert.equal((h.match(/Correct<\/span>/g) || []).length, 1, "exactly one option is the key");
  assert.equal((h.match(/Not correct/g) || []).length, 3, "the other three options say so");
  assert.ok(/Not correct, your answer/.test(h) || h.includes("your answer"), "the pick is named");
  assert.equal((h.match(/Why did I fall for this\?/g) || []).length, 3, "a misconception line on each wrong option (the key has none)");
  assert.ok(h.includes("does not compile") && h.includes("runs") && h.includes("throws") && h.includes("something new"), "the outcome chip, known or not");
  assert.ok((h.match(/nh-mark/g) || []).length >= 4, "a mark beside each status: colour is never the only signal");
  assert.ok(!/<img|onerror=\w/.test(h.replace(/&lt;img[^&]*&gt;/g, "")) , "note text stays escaped");
});
test("without per-option notes the card degrades to the official key and the student's pick", () => {
  const h = Q.html(mcq(null), answered([0]), { mode: "pyq", seed: 7 });
  assert.equal((h.match(/Correct<\/span>/g) || []).length, 1);
  assert.equal((h.match(/Not correct/g) || []).length, 1, "only the wrong pick is tagged");
  assert.ok(!/Why did I fall for this/.test(h) && !/nh-opt-outcome/.test(h));
});
test("before an answer the key, the notes and the tags are not in the page", () => {
  const st = Q.newState(), h = Q.html(mcq(NOTES), st, { mode: "pyq", seed: 7 });
  assert.ok(!/Correct<|Not correct|Why did I fall|does not compile/.test(h));
});
test("the worked method opens one step at a time with a count, and Show all steps", () => {
  const st = answered([0]), h1 = Q.html(mcq(NOTES), st, { mode: "pyq", seed: 7 });
  assert.equal((h1.match(/<li class="nh-step"( hidden)?>/g) || []).length, 3);
  assert.equal((h1.match(/<li class="nh-step" hidden>/g) || []).length, 2, "only the first step is visible at first");
  assert.ok(h1.includes("Step 1 of 3") && h1.includes('data-act="step"') && h1.includes('data-act="allsteps"') && h1.includes("one step at a time"));
  st.steps = 3;
  const h3 = Q.html(mcq(NOTES), st, { mode: "pyq", seed: 7 });
  assert.ok(!/nh-step" hidden/.test(h3) && h3.includes("Step 3 of 3") && !h3.includes('data-act="allsteps"'));
});
test("the question id is behind Report, never on the card face; the mock shows none of it", () => {
  const h = Q.html(mcq(NOTES), Q.newState(), { mode: "pyq", seed: 7 }), face = h.split('<details class="nh-q-report">')[0];
  assert.ok(h.includes('<details class="nh-q-report"><summary>Report</summary>') && h.includes("chk:t1:q1"));
  assert.ok(!face.includes("chk:t1:q1"), "no id above the Report fold");
  assert.ok(!Q.html(mcq(NOTES), Q.newState(), { mode: "mock", seed: 7 }).includes("nh-q-report"));
});
test("the multiple-select nudge text and the card's causes helper", () => {
  assert.equal(Q.NUDGE_ONE, "You picked only 1 option — press Submit again to confirm");
  assert.deepEqual(Q.causesOf(mcq(NOTES), [0, 2]), ["Looking at the object", "Treating it as static"]);
  assert.deepEqual(Q.causesOf(mcq(null), [0]), []);
  assert.deepEqual(Q.causesOf(mcq(NOTES), "typed text"), []);
  assert.equal(Q.outcomeText("RUN_THROWS"), "throws");
  assert.equal(Q.outcomeText("SOME_NEW_THING"), "some new thing");
});

/* ---------- selectors ---------- */
test("calibration says how right the student is when Sure, and asks for more answers until there are five", () => {
  const ans = {};
  for (let i = 0; i < 5; i++) ans["e1:s" + i] = { ok: i < 4, conf: "Sure", t: NOW - i, exam: "e1", pyq: true };
  ans["e1:g1"] = { ok: false, conf: "Guess", t: NOW, exam: "e1", pyq: true };
  const c = S.calibration({ ans }, { exam: "all" });
  assert.equal(c.Sure.n, 5); assert.equal(c.Sure.right, 4); assert.equal(c.Sure.pct, 80); assert.equal(c.Guess.n, 1);
  assert.ok(c.enough && /right 80% of the time \(4 of 5\)/.test(c.line));
  const few = S.calibration({ ans: { "e1:a": { ok: true, conf: "Sure", t: 1, exam: "e1", pyq: true } } }, { exam: "all" });
  assert.ok(!few.enough && /Answer 4 more questions marked Sure/.test(few.line));
});
test("the pattern ledger groups mistakes by concept, most first, wrong-while-sure breaking ties", () => {
  const ans = { "e1:1": sure({ concept: "a" }), "e1:2": sure({ concept: "a", conf: "Guess" }), "e1:3": sure({ concept: "b" }), "e1:4": sure({ concept: "c", ok: true }), "e1:5": sure({ concept: "c", conf: "Guess" }), "e1:6": sure({ concept: "c", conf: "Unsure" }) };
  const led = S.patternLedger({ ans });
  assert.deepEqual(led.map(g => g.key + ":" + g.count + ":" + g.sure), ["t1:a:2:1", "t1:c:2:0", "t1:b:1:1"]);
  assert.equal(led[0].uids.length, 2);
});
test("interleave never puts neighbours from one group side by side while other groups remain; drillPlan fits the time", () => {
  const items = [{ g: "a", n: 1 }, { g: "a", n: 2 }, { g: "a", n: 3 }, { g: "b", n: 4 }, { g: "b", n: 5 }, { g: "c", n: 6 }];
  const out = S.interleave(items, x => x.g);
  assert.equal(out.length, 6);
  assert.deepEqual(out.map(x => x.g).slice(0, 5), ["a", "b", "c", "a", "b"]);
  const plan = S.drillPlan(items.map(x => ({ id: x.n, topic: "t", concept: x.g, marks: 1 })), 200);
  assert.ok(plan.qs.length >= 1 && plan.seconds <= 200 + 90, "a drill fits its budget");
  assert.equal(S.drillPlan([{ id: 1, marks: 9 }], 10).qs.length, 1, "a short budget still gives one question");
  assert.deepEqual(S.drillPlan([], 600), { qs: [], seconds: 0 });
});

/* ---------- Mistakes ---------- */
test("Mistakes leads with 'Wrong, but felt Sure', then the pattern ledger, calibration and a 10-minute drill; it reads derived data only", async () => {
  const app = makeApp({ answers: { "e1:1": sure({ concept: "c1" }), "e1:2": sure({ concept: "c1", conf: "Guess" }), "e1:3": sure({ concept: "c2", conf: "Unsure" }) } });
  app.store.update(s => { s.mistakes = [{ id: "legacy" }]; s.events = [{ id: "legacy-e" }]; });
  const s = surface("mistakes"), ctx = ctxFor(app, "#mistakes");
  await s.need(ctx);
  const h = s.render(ctx).html;
  const at = x => h.indexOf(x);
  assert.ok(at("Wrong, but felt Sure (1)") > 0, "the Sure section is there");
  assert.ok(at("Wrong, but felt Sure (1)") < at("Patterns behind your mistakes") && at("Patterns behind your mistakes") < at("Other mistakes (2)"), "Sure first, then the ledger, then the rest");
  assert.ok(at("wrong, but felt Sure") > 0 && at('data-r="calibration"') > 0 && at("Start a 10-minute mixed drill") > 0);
  assert.equal((h.match(/data-drill="t1:c/g) || []).length, 2, "a drill button per pattern, plus the mixed one is empty-keyed");
  assert.ok(h.includes('data-drill=""'));
  assert.equal((h.match(/class="nh-mis"/g) || []).length, 3);
  assert.ok(!/legacy/.test(h), "the legacy lists are never read (ADR 0002)");
  const after = JSON.stringify(app.store.get().ans);
  s.render(ctx);
  assert.equal(JSON.stringify(app.store.get().ans), after, "rendering writes nothing");
});
test("Mistakes shows at most the three weakest patterns, and an empty store gives a quiet page without a ledger", async () => {
  const ans = {};
  ["a", "b", "c", "d"].forEach((c, i) => { ans["e1:" + (i + 1)] = sure({ concept: c, topic: "t1" }); });
  const app = makeApp({ answers: ans }), s = surface("mistakes"), ctx = ctxFor(app, "#mistakes");
  ["a", "b", "c", "d"].forEach(c => { app.data.toc.t1.concepts[c] = { name: c, marks: { e1: 1 } }; });
  assert.equal((s.render(ctx).html.match(/data-pattern="/g) || []).length, 3);
  const empty = makeApp(), html = s.render(ctxFor(empty, "#mistakes")).html;
  assert.ok(!/data-pattern|nh-mis|Start a 10-minute/.test(html));
});

test("pending revision tools skip absent data files and still render", async () => {
  const app = makeApp(), loads = [];
  app.loadData = path => loads.push(path);
  app.manifest.coming = ["cheat", "proof"];
  for (const name of app.manifest.coming) {
    const ctx = ctxFor(app, "#" + name), tool = surface(name);
    await tool.need(ctx);
    assert.ok(tool.render(ctx).html);
  }
  assert.deepEqual(loads, []);
  app.manifest.coming = [];
  for (const name of ["cheat", "proof"]) await surface(name).need(ctxFor(app, "#" + name));
  assert.deepEqual(loads, ["js/data/cheat-data.js", "js/data/backtest.js"]);
});

/* ---------- cheat sheet ---------- */
test("the cheat sheet has a find box, topic chips, a Pinned chip, pin buttons and stacked lookup rows", async () => {
  const app = makeApp(), s = surface("cheat"), ctx = ctxFor(app, "#cheat");
  await s.need(ctx);
  const h = s.render(ctx).html;
  assert.ok(h.includes('data-f="find"') && h.includes('type="search"'));
  assert.ok(h.includes('data-chip="all"') && h.includes('data-chip="pinned"') && h.includes('data-chip="t1"'));
  assert.ok(h.includes('class="nh-lookup"') && h.includes("nh-look-shows") && !h.includes("<table"), "rows, not a three-column table");
  assert.ok(/data-pin="cheat:t1:[^"]+"/.test(h) && /aria-pressed="false" aria-label="Pin: /.test(h));
  assert.ok(h.includes('data-jump="t1:c1"'), "a row opens its card");
  assert.ok(!/data-text=/.test(h), "search text is read at runtime, not copied into attributes");
});
test("a pinned row or card shows as pinned, and the Pinned chip counts it", async () => {
  const app = makeApp(), s = surface("cheat"), ctx = ctxFor(app, "#cheat");
  await s.need(ctx);
  const first = /data-pin="(cheat:t1:[^"]+)"/.exec(s.render(ctx).html)[1];
  assert.equal(app.togglePin(first), true);
  const h = s.render(ctxFor(app, "#cheat")).html;
  assert.ok(h.includes('data-pin="' + first + '" aria-pressed="true"') && />Pinned<\/button>/.test(h) && h.includes('data-r="npin">1<'));
  assert.equal(app.togglePin(first), false);
  assert.ok(s.render(ctxFor(app, "#cheat")).html.includes('data-r="npin">0<'));
});

/* ---------- Panic ---------- */
test("Panic Mode: a calm five-line checklist with real timers, a running total, a Revised tick and the no-new-content lock", async () => {
  const app = makeApp({ answers: {} }), s = surface("panic"), ctx = ctxFor(app, "#panic");
  await s.need(ctx);
  const h = s.render(ctx).html;
  assert.equal((h.match(/<li data-i="\d" data-min="/g) || []).length, 5, "five lines");
  assert.deepEqual((h.match(/data-min="(\d+)"/g) || []).map(x => +x.replace(/\D/g, "")), [10, 15, 20, 5, 0]);
  assert.equal((h.match(/data-a="timer"/g) || []).length, 4, "four timed lines; the last line is the instruction to stop");
  assert.ok(h.includes("Stop. Drink water and do not start anything new.") && h.includes('role="timer"'));
  assert.ok(/running total \d+% to \d+%/.test(strip(h)) && h.includes('data-r="covered-pct"') && h.includes("data-done=\"t1\""));
  assert.ok(h.includes('data-a="lock"') && h.includes('data-locked="false"'), "unlocked by default before exam day");
  assert.ok(/data-new="1"/.test(h) || !/The latest/.test(h), "papers are marked as new content");
});
test("Panic Mode: the lock hides new content by attribute, is on by default on exam day, and a saved choice wins", async () => {
  const app = makeApp(), s = surface("panic");
  app.manifest.exams.e1.examDate = "2026-12-09";   /* the test clock is 2026-12-09 */
  const ctx = ctxFor(app, "#panic");
  await s.need(ctx);
  assert.ok(s.render(ctx).html.includes('data-locked="true"'), "locked on exam day");
  app.setPref("panicLock", false);
  assert.ok(s.render(ctxFor(app, "#panic")).html.includes('data-locked="false"'), "the student's choice wins");
  app.setPref("panicDone", { e1: ["t1"] });
  app.setPref("panicChecks", { e1: [0, 2] });
  const h = s.render(ctxFor(app, "#panic")).html;
  assert.ok(/data-done="t1"[^>]* checked/.test(h) && /data-i="0"[^>]*data-ticked="true"/.test(h) && /data-i="1"[^>]*data-ticked="false"/.test(h));
});

/* ---------- quiet chips, quick read, patterns, videos ---------- */
test("planned exams and 'coming soon' chips are gone from the exam switcher and the home page", async () => {
  const app = makeApp(), h = surface("home").render(ctxFor(app, "#home")).html;
  assert.ok(!/coming soon/i.test(h), "no coming-soon chip");
  assert.ok(!/Later/.test(strip(surface("_ui").examChips(app, "e1"))), "a planned exam is not listed");
  assert.ok(/Full course/.test(surface("_ui").examChips(app, "e1")));
  assert.ok(!/Planned/.test(h.split("<h2>Topics</h2>")[1] || ""), "an unbuilt topic has no card");
});
test("a lesson has a Quick read switch, folds its deep dives under a class the switch hides, and shows no video strip without data", async () => {
  const app = makeApp(), s = surface("topic"), r = app.router.parse("#topic/t1/lesson/s1");
  const out = s.render({ app, route: r, exam: "e1", state: app.store.get(), now: NOW });
  assert.ok(out.html.includes('data-tool="quick"') && out.html.includes('aria-pressed="false">Quick read'));
  assert.ok(out.html.includes('class="nh-fold nh-deep"'));
  assert.ok(!out.html.includes("nh-vids"));
});
test("a video strip is closed by default, links only to valid ids and escapes titles", () => {
  const app = makeApp();
  app.data.topics.t1.sections[0].videos = [{ id: "abcdefghijk", title: "Clip " + EVIL }, { id: "bad id!", title: "no" }, { id: "short", title: "no" }];
  const out = surface("topic").render({ app, route: app.router.parse("#topic/t1/lesson/s1"), exam: "e1", state: app.store.get(), now: NOW });
  const strip_ = out.html.slice(out.html.indexOf('<details class="nh-fold nh-vids"'));
  assert.ok(strip_.startsWith('<details class="nh-fold nh-vids"><summary>Watch just enough (1 video)'), "one valid video, and the details has no open attribute");
  assert.ok(!/nh-vids"[^>]* open/.test(out.html) && !/<img|onerror=\w/.test(strip_.replace(/&lt;img[^&]*&gt;/g, "")));
});
test("Patterns and your first move: the pack's patterns first, then the topic's cues, then its method cards, and nothing when there are none", () => {
  const app = makeApp(), T = surface("topic"), m = app.data.topicMeta("t1"), t = app.data.topics.t1;
  assert.deepEqual(T.patternItems(app, m, t, "e1"), [], "nothing to show for this topic's data");
  t.methodCards = [{ qType: "Method " + EVIL, recipe: "Do the thing" }];
  assert.equal(T.patternItems(app, m, t, "e1")[0].move, "Do the thing");
  t.remember = { cues: [["If it says X", "Start with Y"]] };
  assert.equal(T.patternItems(app, m, t, "e1")[0].move, "Start with Y", "cues beat method cards");
  app.bank.registerPack("e1", "t1", { pyqs: [], patterns: [{ name: "Pack pattern", cue: "cue", firstMove: "Pack move", count: 3 }, { name: "No move" }] });
  const items = T.patternItems(app, m, t, "e1");
  assert.deepEqual(items.map(x => x.move), ["Pack move"], "the pack wins");
  const h = T.render({ app, route: app.router.parse("#topic/t1/pyqs"), exam: "e1", state: app.store.get(), now: NOW }).html;
  assert.ok(h.includes("Patterns and your first move") && h.includes("First move:") && h.includes("3 past questions"));
  assert.ok(h.indexOf("Patterns and your first move") < h.indexOf('data-q="0"'), "patterns come before the questions");
});

/* ---------- the predict-first block ---------- */
test("the predict block asks first and holds the answer back: no answer text before Reveal", () => {
  const B = surface("_blocks"), ctx = { seen: {}, registry: [] };
  const h = B.html({ t: "predict", title: "What prints?", prompt: "Guess the output", choices: ["one", "two"], key: 1, answer: "two", why: "Because **reasons**" }, ctx);
  assert.ok(h.includes("Predict first") && h.includes('data-a="predict"') && h.includes('type="radio"') && h.includes("hidden"));
  assert.ok(h.indexOf("Reveal the answer") < h.indexOf("Because"), "the reveal button comes before the answer");
  assert.ok(/data-r="a"[^>]*hidden/.test(h), "the answer box starts hidden");
  assert.equal(ctx.registry.length, 1);
  assert.ok(B.TYPES.includes("predict"));
  assert.ok(!/<img|onerror=\w/.test(B.html({ t: "predict", prompt: EVIL, choices: [EVIL], answer: EVIL, why: EVIL }, { seen: {}, registry: [] }).replace(/&lt;img[^&]*&gt;/g, "")));
});

/* ---------- formula flashcards and the question's own link ---------- */
const FORMULAS = [{ tex: "$a = b$", means: "What a is", breaksWhen: "$b$ is missing" }, { tex: "$c$", name: "The name of c", means: "What c is" }, { means: "no maths" }, { tex: "$d$" }, "a bare line " + EVIL];
const noDeck = () => { const app = makeApp(); delete app.data.topics.t1.flash; app.data.topics.t1.remember = { formulas: FORMULAS }; return app; };

test("a course with no flashcards gets one card a formula: asked by name or meaning, answered by the maths and when it breaks", () => {
  const C = surface("_recall"), cards = C.cardsOf(noDeck(), "t1");
  assert.deepEqual(cards.map(c => [c.front, c.back, c.kind]), [["What a is", "$a = b$\n\n**Breaks when:** $b$ is missing", "formula"], ["The name of c", "$c$", "formula"]]);
  const reworded = noDeck();
  reworded.data.topics.t1.remember = { formulas: [{ tex: "$a = b$", means: "Said another way" }] };
  assert.equal(C.cardsOf(reworded, "t1")[0].id, cards[0].id, "the id follows the maths, so a student's box survives new wording");
  const page = surface("topic").render(ctxFor(noDeck(), "#topic/t1/revise"));
  assert.ok(page.html.includes("Quick recall") && page.html.includes("2 cards") && page.html.includes("Show the answer"));
  assert.equal(C.html(noDeck(), "t2"), "", "a topic with nothing to recall shows no empty panel");
});
test("a deck the course wrote is used as it is, and no formula card is added to it", () => {
  const cards = surface("_recall").cardsOf(makeApp(), "t1");
  assert.equal(cards.length, 1);
  assert.ok(cards[0].front.startsWith("Front "));
});
test("a card with a link offers Copy link; a mock and a read-only card do not", () => {
  const link = { url: "https://example.test/#pyq/e1:1", copy: async () => true }, q = mcq(NOTES);
  const h = Q.html(q, Q.newState(), { mode: "pyq", seed: 7, link });
  assert.ok(h.includes('data-act="link">Copy link</button>'));
  assert.ok(!h.includes(link.url), "the address is not printed on the card");
  for (const o of [{ mode: "mock" }, { mode: "pyq", readonly: true }, { mode: "pyq", link: null }]) assert.ok(!Q.html(q, Q.newState(), Object.assign({ seed: 7, link }, o)).includes('data-act="link"'));
});
test("the pencil sits in a question's own row of buttons, only where the page can draw, and never in a lesson step's card", () => {
  const card = (o) => Q.html(mcq(null), Q.newState(), Object.assign({ mode: "pyq", seed: 7 }, o));
  assert.ok(!card().includes("nh-drawb"), "a page without shared/writing.js has no dead button");
  global.window = { NHWriting: {} };
  try {
    const row = card().split('class="nh-q-actions"')[1] || "";
    assert.equal((row.match(/nh-drawb/g) || []).length, 1);
    assert.ok(/<button type="button" class="nh-drawb[^>]*aria-label="Draw on the page"/.test(row), "it cannot submit the answer, and it says what it does");
    assert.ok(!card({ calm: true }).includes("nh-drawb"), "a lesson step has its own, in its bar");
  } finally { delete global.window; }
});
test("only a past question is given a link, in any mode it is shown in", () => {
  const U = surface("_ui"), app = makeApp(), real = Q.mount, got = [];
  app.win = { location: { origin: "https://example.test", pathname: "/course/" } };
  Q.mount = (host, q, o) => { got.push(o.link && o.link.url); return {}; };
  try {
    const past = app.pyqsFor("t1", "e1")[0];
    U.mountQuestion(app, {}, past, { mode: "pyq" });
    U.mountQuestion(app, {}, past, { mode: "practice" });
    U.mountQuestion(app, {}, mcq(NOTES), { mode: "practice" });
  } finally { Q.mount = real; }
  assert.deepEqual(got, ["https://example.test/course/#pyq/e1:1", "https://example.test/course/#pyq/e1:1", null]);
});
