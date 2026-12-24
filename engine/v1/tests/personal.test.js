"use strict";
/* Readiness, Panic Mode's held and at-risk marks, the Pinned page, reports by email and PYQ Proof before the reveal. */
const test = require("node:test");
const assert = require("node:assert/strict");
const { makeApp, surface } = require("./surface_app.js");
const report = require("../core/report.js");

const ctxFor = (app, hash) => ({ app, route: app.router.parse(hash), exam: "e1", state: app.store.get(), now: app.now() });
const wrong = { ok: false, conf: "Sure", topic: "t1", concept: "c1", exam: "e1", pyq: true, marks: 2, n: 1, t: 1 };
const memory = () => { const m = new Map(); return { getItem: k => (m.has(k) ? m.get(k) : null), setItem: (k, v) => m.set(k, String(v)), removeItem: k => m.delete(k) }; };

test("Panic Mode: a new visitor gets past-mark order; answers bring held marks and the missed traps", () => {
  const fresh = makeApp(), s = surface("panic");
  const a = s.render(ctxFor(fresh, "#panic")).html;
  assert.ok(a.includes("80% of past marks") && a.includes("<b>0</b> held · <b>8</b> at risk") && !a.includes("Traps you keep missing"));
  const app = makeApp({ answers: { "e1:1": wrong } });
  app.findQuestion = () => ({ sol: { trap: "Mind the sign <b>" }, uid: "e1:1" });
  const b = s.render(ctxFor(app, "#panic")).html;
  assert.ok(b.includes("Traps you keep missing") && b.includes("Mind the sign &lt;b&gt;") && b.includes("earn most"));
});

test("Pinned: pins are grouped, unknown ones are left out and the unseen paper shows no words", () => {
  const app = makeApp();
  app.togglePin("q:e1:1");
  app.togglePin("cheat:t1:card:c1");
  app.togglePin("cheat:t1:card:gone");
  const got = surface("pinned").collect(app, "e1");
  assert.equal(got.questions.length, 1);
  assert.equal(got.notes.length, 1);
  assert.ok(!got.notes[0].html.includes("<img"));
  app.protectedPapers = () => ["2025 Aug 03"];
  const html = surface("pinned").render(ctxFor(app, "#pinned")).html;
  assert.ok(html.includes("From the paper kept unseen.") && !html.includes("PYQ &lt;img"));
});

test("reports: an email link for a signed-out student, and older queues move into the subject's", () => {
  const storage = memory();
  storage.setItem("nerdhub:x-q1:reports", JSON.stringify([{ id: "old-1", subject: "x-q1", itemId: "q1:1" }]));
  const r = report.createReporter({ slug: "x", adopt: ["x-q1"], email: "owner@example.test", storage, send: () => null, now: () => 1, rand: () => 0.5, after: () => () => {} });
  assert.deepEqual(r.kept(), [{ id: "old-1", subject: "x", itemId: "q1:1" }]);
  assert.equal(storage.getItem("nerdhub:x-q1:reports"), null);
  const link = r.mailto(r.kept());
  assert.ok(link.startsWith("mailto:owner@example.test?subject=") && decodeURIComponent(link).includes('"itemId":"q1:1"'));
  assert.ok(r.mailto(Array(50).fill(r.compose("q1:2", "Other", "n".repeat(1000)))).length < 2200);
});

test("PYQ Proof fetches no question pack before the reveal", async () => {
  const app = makeApp(), s = surface("proof");
  let packs = 0;
  app.ensureExam = async () => { packs++; };
  await s.need(ctxFor(app, "#proof"));
  assert.equal(packs, 0);
  app.store.update(st => { st.prefs.latestOpen = { e1: 1 }; });
  await s.need(ctxFor(app, "#proof"));
  assert.equal(packs, 1);
});

test("Timed paper: no question of a kept paper is ever in its pool, opened or not", () => {
  const app = makeApp(), qs = app.pyqsFor(null, "e1"), only = () => s.render(ctxFor(app, "#mock")).html;
  const s = surface("mock"), empty = "There are no past questions for a timed paper";
  assert.ok(!only().includes(empty));
  app.reservedPapers = () => [qs[0].paper];
  app.isReserved = () => true;
  app.protectedPapers = () => [];   /* opened by the student: the Timed paper still leaves it out */
  assert.ok(only().includes(empty));
});
