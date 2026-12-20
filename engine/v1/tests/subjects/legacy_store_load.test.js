"use strict";
/* Spec section 9, PR 2: "loading a saved real-shaped MLT store without loss". The v1 store may be pointed at a legacy key (a subject
 * lists it in legacyStorageKeys): it must carry every byte of a full-size Quiz 2 store into v1 and leave the legacy key as it was. */
const test = require("node:test");
const assert = require("node:assert/strict");
const { createStore, memoryStorage } = require("../../core/store.js");
const { merge } = require("../../core/merge.js");
const { loadLegacyMlt, LEGACY_KEY } = require("./legacy_harness.js");
const { buildQuiz2Store, withEtEntries } = require("./realistic_store.js");

const Q2 = buildQuiz2Store(loadLegacyMlt({}));
const text = JSON.stringify(Q2);

function legacyStorage() {
  const m = memoryStorage({ [LEGACY_KEY]: text }), writes = [];
  const set = m.setItem, rm = m.removeItem;
  m.setItem = (k, v) => { writes.push(k); set(k, v); };
  m.removeItem = k => { writes.push(k); rm(k); };
  return Object.assign(m, { writes });
}

test("a full-size Quiz 2 store loads into v1 with nothing lost, and the legacy key is not written, changed or removed", () => {
  const s = legacyStorage();
  const v1 = createStore({ slug: "demo", dataVersion: 1, storage: s, legacyStorageKeys: [LEGACY_KEY] });
  assert.equal(v1.migratedFrom, LEGACY_KEY);
  const got = v1.get();
  ["topics", "mistakes", "meta", "events", "mocks", "pins", "fixedMistakes", "theme", "large", "epoch"].forEach(k => {
    if (Q2[k] === undefined) return;
    assert.deepEqual(got[k] === undefined ? undefined : got[k], k === "pins" ? Q2.pins : Q2[k], "lost or changed: " + k);
  });
  assert.equal(s.getItem(LEGACY_KEY), text, "the legacy key is byte for byte as it was");
  assert.deepEqual(Array.from(new Set(s.writes)), ["nerdhub:demo:v1"], "only the v1 key was written");
});
test("what v1 adds on top (answers, exports, reloads, replace-imports) keeps the legacy fields, and the legacy key stays untouched", () => {
  const s = legacyStorage();
  const v1 = createStore({ slug: "demo", dataVersion: 1, storage: s, legacyStorageKeys: [LEGACY_KEY] });
  v1.answer("et:640653608747", { ok: true, conf: "Sure", topic: "t", concept: "c", pyq: true, exam: "et" });
  v1.import(v1.export());
  const again = createStore({ slug: "demo", dataVersion: 1, storage: s, legacyStorageKeys: [LEGACY_KEY] });
  assert.deepEqual(again.get().topics, Q2.topics);
  assert.deepEqual(again.get().events, Q2.events);
  assert.equal(again.get().ans["et:640653608747"].n, 1);
  assert.equal(s.getItem(LEGACY_KEY), text);
});
test("merge keeps a legacy-shaped field whole (this device's copy wins): it is for the v1 shape, and a legacy store is never merged by v1", () => {
  const { state } = withEtEntries(Q2, { bucket: "q", placement: "newTopics" });
  const m = merge(state, Q2);
  assert.deepEqual(m.topics, state.topics, "this device's topics are kept as they are");
  assert.deepEqual(m.mistakes, state.mistakes);
});
