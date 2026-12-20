"use strict";
const test = require("node:test");
const assert = require("node:assert/strict");
const { createStore, memoryStorage, pickStorage } = require("../core/store.js");

/* a storage that records every key it is asked to read, write or remove */
function spy(seed) {
  const inner = memoryStorage(seed), log = [];
  return {
    log, dump: () => { const o = {}; for (let i = 0; i < inner.length; i++) o[inner.key(i)] = inner.getItem(inner.key(i)); return o; },
    getItem: k => { log.push(["get", k]); return inner.getItem(k); },
    setItem: (k, v) => { log.push(["set", k]); inner.setItem(k, v); },
    removeItem: k => { log.push(["remove", k]); inner.removeItem(k); },
    key: i => inner.key(i), get length() { return inner.length; }
  };
}
const make = (o) => createStore(Object.assign({ slug: "demo", dataVersion: 1, now: () => 1000 }, o));

test("the key is nerdhub:<slug>:v<dataVersion>; bad slugs and versions are refused", () => {
  assert.equal(make().key, "nerdhub:demo:v1");
  assert.equal(make({ slug: "my-site2", dataVersion: 3 }).key, "nerdhub:my-site2:v3");
  ["", "Demo", "a b", "a:b", "-x", undefined].forEach(s => assert.throws(() => make({ slug: s }), /slug/));
  [0, 1.5, "1", undefined, -1].forEach(v => assert.throws(() => make({ dataVersion: v }), /dataVersion/));
});
test("a fresh store has every field, is saved on change, and loads back", () => {
  const s = spy(), a = make({ storage: s });
  ["ans", "read", "flash", "steps", "prefs", "shaky", "bkt", "teach", "moves", "tw", "pins"].forEach(f => assert.deepEqual(a.get()[f], {}));
  a.update(st => { st.read["x:1"] = 1; });
  const b = make({ storage: s });
  assert.deepEqual(b.get().read, { "x:1": 1 });
  assert.equal(b.get().savedAt, 1000);
  assert.equal(a.sizeChars(), s.dump()["nerdhub:demo:v1"].length);
});
test("update(): atomic. A throw leaves the state, the saved copy and the listeners untouched", () => {
  const s = spy(), a = make({ storage: s });
  a.update(st => { st.read.keep = 1; });
  let called = 0; a.onChange(() => { called++; });
  const saved = s.dump()["nerdhub:demo:v1"];
  assert.throws(() => a.update(st => { st.read.half = 1; throw new Error("boom"); }), /boom/);
  assert.deepEqual(a.get().read, { keep: 1 });
  assert.equal(s.dump()["nerdhub:demo:v1"], saved);
  assert.equal(called, 0);
});
test("update(): a returned object replaces the state (and is normalised); onChange fires per change and can be stopped", () => {
  const a = make(), seen = [];
  const off = a.onChange(st => seen.push(Object.keys(st.read)));
  a.update(() => ({ read: { z: 1 } }));
  assert.deepEqual(a.get().ans, {}); assert.deepEqual(seen, [["z"]]);
  off(); a.update(st => { st.read.y = 1; }); assert.equal(seen.length, 1);
  a.onChange(() => { throw new Error("bad listener"); });
  assert.doesNotThrow(() => a.update(st => { st.read.w = 1; }), "a listener cannot break saving");
});
test("answer(): counts attempts, stores the exam in the uid, updates concept mastery and twist records", () => {
  const a = make();
  a.answer("et:1", { ok: false, conf: "Sure", resp: [1], topic: "t1", concept: "c1", marks: 3, twist: "FLIP", pyq: true, exam: "et" });
  a.answer("et:1", { ok: true, conf: "Sure", resp: [2], topic: "t1", concept: "c1", marks: 3, pyq: true, exam: "et" });
  a.answer("q2:1", { ok: true, conf: "Unsure", topic: "t1", concept: "c1", pyq: true, exam: "q2" });
  const s = a.get();
  assert.deepEqual([s.ans["et:1"].n, s.ans["et:1"].ok, s.ans["et:1"].exam, s.ans["et:1"].marks], [2, true, "et", 3]);
  assert.equal(s.ans["q2:1"].n, 1, "another exam's uid is its own record");
  assert.equal(s.bkt["t1:c1"].n, 3, "concept mastery is shared across exams");
  assert.equal(s.tw["t1:c1:FLIP"].miss, 1);
  assert.throws(() => a.answer("", { ok: true }), /uid/);
  a.answer("et:9", { ok: true, unscored: true, topic: "t1", pyq: true });
  assert.equal(s.ans["et:9"].unscored, true); assert.equal(s.bkt["t1:c1"].n, 3);
});
test("never touches a key it does not own: every read and write is of its own key (or a listed legacy key, read only)", () => {
  const legacy = JSON.stringify({ topics: { a: { pyq: { 1: { status: "correct" } } } } });
  const s = spy({ "old.v1": legacy, "nerdhub:other:v1": "{}" });
  const a = make({ storage: s, legacyStorageKeys: ["old.v1"] });
  a.answer("q:1", { ok: true }); a.export(); a.reload(); a.reset();
  a.import(JSON.stringify({ app: "nerdhub", slug: "demo", v: 1, state: {} }));
  const touched = new Set(s.log.map(l => l[0] + " " + l[1]));
  const writes = s.log.filter(l => l[0] !== "get").map(l => l[1]);
  assert.ok(writes.every(k => k === "nerdhub:demo:v1"), "wrote " + writes);
  assert.deepEqual(Array.from(touched).filter(x => x.startsWith("get ")).sort(), ["get nerdhub:demo:v1", "get old.v1"]);
  assert.equal(s.dump()["old.v1"], legacy, "the legacy key is byte for byte as it was");
  assert.equal(s.dump()["nerdhub:other:v1"], "{}");
});
test("first run copies the newest older store up through the migrations; the old key stays", () => {
  const old = { v: 1, ans: { "q:1": { n: 1, ok: true, t: 5 } }, read: { a: 1 }, custom: { keep: true } };
  const s = spy({ "nerdhub:demo:v1": JSON.stringify(old), "nerdhub:demo:v2": JSON.stringify({ v: 2, ans: { "q:2": { n: 1, ok: true, t: 6 } } }) });
  const steps = [];
  const a = make({ storage: s, dataVersion: 3, migrations: { 3: st => { steps.push(3); st.prefs.migrated = true; return st; }, 2: st => { steps.push(2); return st; } } });
  assert.deepEqual(Object.keys(a.get().ans), ["q:2"], "the newest older version is the one copied");
  assert.deepEqual(steps, [3], "only the steps above the copied version run");
  assert.equal(a.get().v, 3); assert.equal(a.migratedFrom, "nerdhub:demo:v2"); assert.equal(a.get().prefs.migrated, true);
  assert.ok(s.dump()["nerdhub:demo:v2"] && s.dump()["nerdhub:demo:v1"], "older keys are never removed");
  assert.equal(JSON.parse(s.dump()["nerdhub:demo:v3"]).v, 3);
});
test("a chain of migrations runs in order; unknown fields survive; a stored v older than the key is migrated on load", () => {
  const s = spy({ "nerdhub:demo:v2": JSON.stringify({ v: 1, read: { a: 1 }, extra: { z: 1 } }) });
  const order = [];
  const a = make({ storage: s, dataVersion: 2, migrations: { 2: st => { order.push(2); st.read.b = 1; return st; } } });
  assert.deepEqual(order, [2]); assert.deepEqual(a.get().read, { a: 1, b: 1 }); assert.deepEqual(a.get().extra, { z: 1 });
  const c = spy({ "nerdhub:demo:v1": JSON.stringify({ v: 1, read: {} }) });
  assert.equal(c.dump()["nerdhub:demo:v1"].includes('"v":1'), true);
});
test("a listed legacy key is copied once, read only, when nothing newer exists", () => {
  const legacy = JSON.stringify({ ans: { "x:1": { n: 1, ok: true, t: 1 } } });
  const s = spy({ "old.v1": legacy });
  const a = make({ storage: s, legacyStorageKeys: ["old.v1"] });
  assert.equal(a.migratedFrom, "old.v1"); assert.deepEqual(Object.keys(a.get().ans), ["x:1"]);
  assert.equal(s.dump()["old.v1"], legacy);
  assert.equal(make({ storage: s }).migratedFrom, null, "without the listing, no legacy key is even read");
});
test("a damaged saved copy is kept beside the key, once, and the store starts clean", () => {
  const s = spy({ "nerdhub:demo:v1": "{not json" });
  const a = make({ storage: s });
  assert.equal(a.recovered, true); assert.deepEqual(a.get().ans, {});
  assert.equal(s.dump()["nerdhub:demo:v1:damaged"], "{not json");
  s.setItem("nerdhub:demo:v1", "[1,2]"); make({ storage: s });
  assert.equal(s.dump()["nerdhub:demo:v1:damaged"], "{not json", "the first copy is not overwritten");
});
test("storage that throws (blocked, full): the store keeps working in memory and says it is not persistent", () => {
  const broken = { getItem() { throw new Error("blocked"); }, setItem() { throw new Error("full"); }, removeItem() { throw new Error("blocked"); } };
  const a = make({ storage: broken });
  assert.doesNotThrow(() => a.update(st => { st.read.a = 1; }));
  assert.equal(a.get().read.a, 1); assert.equal(a.persistent, false);
  assert.equal(pickStorage({ setItem() { throw new Error("x"); }, removeItem() {} }).persistent, false);
  assert.equal(pickStorage(undefined).persistent, false);
  assert.equal(pickStorage(memoryStorage()).persistent, true);
});
test("export / import: round trip; another subject's file, a newer version, and junk are refused; merge mode keeps both sides", () => {
  const a = make(); a.answer("et:1", { ok: true });
  const file = a.export();
  assert.equal(JSON.parse(file).slug, "demo");
  const b = make({ storage: memoryStorage() }); b.answer("q2:5", { ok: true });
  b.import(file, { mode: "merge" });
  assert.deepEqual(Object.keys(b.get().ans).sort(), ["et:1", "q2:5"]);
  const c = make({ storage: memoryStorage() }); c.answer("q2:5", { ok: true }); c.import(file);
  assert.deepEqual(Object.keys(c.get().ans), ["et:1"], "replace swaps the state");
  assert.throws(() => c.import(JSON.stringify({ app: "nerdhub", slug: "other", v: 1, state: {} })), /not a demo export/);
  assert.throws(() => c.import(JSON.stringify({ app: "nerdhub", slug: "demo", v: 9, state: {} })), /newer version/);
  ["junk", "{}", "[]", JSON.stringify({ app: "nerdhub", slug: "demo", state: 5 })].forEach(t => assert.throws(() => c.import(t), /not a demo export/));
  assert.deepEqual(Object.keys(c.get().ans), ["et:1"], "a refused import changes nothing");
});
test("reset() erases only this store's key; reload() picks up another tab's save", () => {
  const s = spy({ "keep.me": "1" });
  const a = make({ storage: s }), b = make({ storage: s });
  a.update(st => { st.read.a = 1; });
  b.reload(); assert.deepEqual(b.get().read, { a: 1 });
  a.reset();
  assert.equal(s.dump()["nerdhub:demo:v1"], undefined); assert.equal(s.dump()["keep.me"], "1"); assert.deepEqual(a.get().read, {});
});
