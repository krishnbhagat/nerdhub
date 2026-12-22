"use strict";
/* The End term page's sync adapter (nerdhub/mlt/endterm/js/sync.js) against ADR 0002, with a full-size Quiz 2 state and
 * the real legacy merge. The browser half (sign-in, transactions) is in mlt_endterm_browser_test.js. */
const test = require("node:test");
const assert = require("node:assert/strict");
const path = require("node:path");
const { loadLegacyMlt, MLT } = require("./legacy_harness.js");
const { buildQuiz2Store, etUids } = require("./realistic_store.js");
const { createStore, memoryStorage } = require("../../core/store.js");
const SYNC = require(path.join(MLT, "endterm/js/sync.js"));
require("../../../../shared/exam-sync.js");
const MERGE = require(path.join(MLT, "js/merge.js"));

const clone = x => JSON.parse(JSON.stringify(x));
const quiz2 = buildQuiz2Store(loadLegacyMlt());
/** a device that answered the first n End term questions, through the engine's own store */
function device(n, o = {}) {
  let t = o.from || Date.UTC(2026, 11, 10);
  const store = createStore({ slug: "mlt", dataVersion: 1, storage: memoryStorage(), now: () => (t += 1000) });
  etUids().slice(0, n).forEach((uid, i) => store.answer(uid, { ok: i % 3 !== 0, conf: i % 2 ? "Sure" : "Guess", resp: [i % 4], topic: "et-topic-" + (i % 10), concept: "c" + (i % 5), marks: 3, exam: "et", pyq: true }));
  return store;
}
/** the state with every End term entry taken out again, and with the topic entries that only held them */
function withoutEt(state) {
  const s = clone(state);
  Object.keys(s.topics || {}).forEach(t => {
    const q = s.topics[t].q;
    if (!q) return;
    Object.keys(q).filter(k => k.startsWith("et:")).forEach(k => delete q[k]);
    if (!Object.keys(q).length && Object.keys(s.topics[t]).length === 1) delete s.topics[t];
  });
  return s;
}

test("the only thing written is topics[t].q[\"et:<id>\"]: all of Quiz 2 comes back exactly as it was", () => {
  const before = clone(quiz2), m = SYNC.merge(quiz2, device(189).get().ans);
  assert.deepEqual(quiz2, before, "the input is not changed");
  assert.equal(m.changed, true);
  assert.deepEqual(withoutEt(m.state), before);
  assert.deepEqual(Object.keys(SYNC.readEntries(m.state)).sort(), etUids().sort());
});

test("a topic Quiz 2 never had gets a q map and nothing else (no pyq, no mistakes, no events)", () => {
  const m = SYNC.merge({}, device(5).get().ans);
  assert.deepEqual(Object.keys(m.state), ["topics"]);
  Object.values(m.state.topics).forEach(t => assert.deepEqual(Object.keys(t), ["q"]));
});

test("the entry has the ADR 0002 shape, and a wrong last attempt is what makes a mistake", () => {
  const store = device(1);
  const uid = etUids()[0];
  const first = SYNC.merge({}, store.get().ans).state.topics["et-topic-0"].q[uid];
  assert.deepEqual(Object.keys(first).sort(), ["concept", "conf", "last", "marks", "resp", "right", "tries", "when"]);
  assert.equal(first.tries, 1);
  assert.equal(first.last, 0);
  assert.equal(first.right, 0);

  store.answer(uid, { ok: true, conf: "Sure", topic: "et-topic-0", concept: "c0", marks: 3, exam: "et", pyq: true });
  const again = SYNC.merge({ topics: { "et-topic-0": { q: { [uid]: first } } } }, store.get().ans).state.topics["et-topic-0"].q[uid];
  assert.equal(again.tries, 2);
  assert.equal(again.right, 1);
  assert.equal(again.last, 1);
});

test("only End term past-question answers are synced", () => {
  const store = device(1);
  store.answer("chk:et-pca:c1", { ok: false, topic: "et-pca", pyq: false });
  store.answer("q2:123", { ok: false, topic: "et-pca", exam: "q2", pyq: true });
  store.answer("et:999", { ok: true, unscored: true, topic: "et-pca" });
  const written = Object.keys(SYNC.readEntries(SYNC.merge({}, store.get().ans).state));
  assert.deepEqual(written, [etUids()[0]]);
});

test("a second device receives the answers, and syncing again writes nothing", () => {
  const a = device(20);
  const cloud = SYNC.merge(quiz2, a.get().ans).state;
  const b = SYNC.merge(cloud, {});
  assert.equal(b.changed, false);
  assert.equal(Object.keys(b.pull).length, 20);
  for (const [uid, got] of Object.entries(b.pull)) {
    const sent = a.get().ans[uid];
    for (const k of ["n", "ok", "conf", "t", "topic", "concept", "marks", "exam", "pyq"]) assert.equal(got[k], sent[k], uid + " " + k);
    assert.deepEqual(got.resp, sent.resp);
  }
  const again = SYNC.merge(cloud, a.get().ans);
  assert.equal(again.changed, false);
  assert.deepEqual(again.pull, {});
});

test("for one question, more attempts win; with the same number, the newer answer", () => {
  const uid = etUids()[0];
  const cloud = rec => ({ topics: { "et-topic-0": { q: { [uid]: rec } } } });
  const mine = { [uid]: { n: 2, ok: true, conf: "Sure", t: 500, topic: "et-topic-0" } };

  let m = SYNC.merge(cloud({ tries: 3, right: 1, last: 0, when: 100 }), mine);
  assert.equal(m.changed, false);
  assert.equal(m.pull[uid].n, 3);

  m = SYNC.merge(cloud({ tries: 2, right: 0, last: 0, when: 900 }), mine);
  assert.equal(m.changed, false);
  assert.equal(m.pull[uid].ok, false);

  m = SYNC.merge(cloud({ tries: 2, right: 0, last: 0, when: 100 }), mine);
  assert.equal(m.changed, true);
  assert.deepEqual(m.pull, {});
  assert.equal(m.state.topics["et-topic-0"].q[uid].last, 1);
});

test("a field a newer version added to an entry is kept", () => {
  const uid = etUids()[0];
  const m = SYNC.merge({ topics: { x: { q: { [uid]: { tries: 1, right: 0, last: 0, when: 1, later: "keep me" } } } } }, { [uid]: { n: 2, ok: true, t: 5, topic: "x" } });
  assert.equal(m.state.topics.x.q[uid].later, "keep me");
});

test("the real legacy merge keeps what the adapter wrote, whichever side it is on", () => {
  const cloud = SYNC.merge(quiz2, device(189).get().ans).state;
  const want = SYNC.readEntries(cloud);
  for (const merged of [MERGE.mergeStates(quiz2, cloud), MERGE.mergeStates(cloud, quiz2)]) assert.deepEqual(SYNC.readEntries(merged), want);
});

test("a full Quiz 2 state with all 189 answers stays under the 900,000 character rule", () => {
  const size = JSON.stringify(SYNC.merge(quiz2, device(189).get().ans).state).length;
  assert.ok(size < globalThis.NHExamSync.LIMIT, String(size));
});
