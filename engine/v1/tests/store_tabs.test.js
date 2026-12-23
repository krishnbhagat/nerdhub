"use strict";
/* Two tabs of one site share one saved key. These hold the store to: a tab that has gone stale never overwrites what another tab saved
 * (it merges first), a "storage" event brings the other tab's save in at once, and boot.js passes the subject's migrations on. */
const test = require("node:test");
const assert = require("node:assert/strict");
const fs = require("node:fs");
const path = require("node:path");
const vm = require("node:vm");
const { createStore, memoryStorage } = require("../core/store.js");

let clock = 1000;
/** one "tab": its own store over the shared storage, and its own fake window to hear storage events on */
function tab(storage, o) {
  const listeners = [], win = { addEventListener: (t, f) => { if (t === "storage") listeners.push(f); }, removeEventListener: (t, f) => { const i = listeners.indexOf(f); if (i >= 0) listeners.splice(i, 1); }, fire: e => listeners.slice().forEach(f => f(e)), count: () => listeners.length };
  const store = createStore(Object.assign({ slug: "demo", dataVersion: 1, storage, now: () => ++clock }, o));
  return { store, win };
}
const answer = (store, uid, ok) => store.answer(uid, { ok, conf: "Sure", topic: "t", concept: "c", marks: 2, exam: "e", pyq: true });
const saved = storage => JSON.parse(storage.getItem("nerdhub:demo:v1"));

test("a stale tab saving does not overwrite what another tab saved: both tabs' answers are on disk", () => {
  const disk = memoryStorage(), a = tab(disk), b = tab(disk);   /* both opened on an empty store */
  answer(a.store, "e:1", true);
  answer(b.store, "e:2", false);   /* b has never seen e:1 */
  assert.deepEqual(Object.keys(saved(disk).ans).sort(), ["e:1", "e:2"]);
  assert.deepEqual(Object.keys(b.store.get().ans).sort(), ["e:1", "e:2"], "and the tab that saved last now holds both");
  answer(a.store, "e:3", true);
  assert.deepEqual(Object.keys(saved(disk).ans).sort(), ["e:1", "e:2", "e:3"], "the first tab, now stale itself, keeps e:2 too");
});

test("for one question the record with more attempts survives, whichever tab saves last", () => {
  const disk = memoryStorage(), a = tab(disk), b = tab(disk);
  answer(a.store, "e:1", false); answer(a.store, "e:1", false); answer(a.store, "e:1", true);   /* 3 attempts in tab a */
  answer(b.store, "e:1", true);                                                                  /* b still thinks it is the first */
  assert.equal(saved(disk).ans["e:1"].n, 3, "3 attempts beat 1");
  assert.equal(b.store.get().ans["e:1"].n, 3);
});

test("lessons read, flashcard boxes and pins from two tabs are all kept", () => {
  const disk = memoryStorage(), a = tab(disk), b = tab(disk);
  a.store.update(s => { s.read["t:s1"] = 5; s.flash["f1"] = { box: 3, t: 5 }; });
  b.store.update(s => { s.read["t:s2"] = 6; s.pins["q:1"] = { on: 1, t: 6 }; });
  const s = saved(disk);
  assert.deepEqual(Object.keys(s.read).sort(), ["t:s1", "t:s2"]);
  assert.equal(s.flash.f1.box, 3);
  assert.equal(s.pins["q:1"].on, 1);
});

test("a tab that is not stale writes exactly what it did before (no merge, nothing added)", () => {
  const disk = memoryStorage(), a = tab(disk);
  answer(a.store, "e:1", true);
  const first = disk.getItem("nerdhub:demo:v1");
  a.store.update(s => { s.prefs.theme = "dark"; });
  const next = saved(disk);
  assert.equal(next.prefs.theme, "dark");
  assert.deepEqual(next.ans, JSON.parse(first).ans);
});

test("a saved copy that cannot be read does not stop this tab saving", () => {
  const disk = memoryStorage(), a = tab(disk);
  answer(a.store, "e:1", true);
  disk.setItem("nerdhub:demo:v1", "{not json");
  answer(a.store, "e:2", true);
  assert.deepEqual(Object.keys(saved(disk).ans).sort(), ["e:1", "e:2"]);
});

test("Replace on import is the student's choice and wins over another tab; Combine keeps both", () => {
  const disk = memoryStorage(), a = tab(disk), b = tab(disk);
  answer(a.store, "e:1", true);
  const file = a.store.export();
  answer(a.store, "e:9", true);          /* saved by a after the file was made */
  b.store.import(file, { mode: "replace" });
  assert.deepEqual(Object.keys(saved(disk).ans), ["e:1"], "replaced, even though another tab had saved e:9");
  const c = tab(disk);
  answer(c.store, "e:7", true);
  c.store.import(file, { mode: "merge" });
  assert.deepEqual(Object.keys(saved(disk).ans).sort(), ["e:1", "e:7"]);
});

test("watch(): another tab's save arrives with its storage event, and the listeners hear it", () => {
  const disk = memoryStorage(), a = tab(disk), b = tab(disk);
  const heard = [], told = [];
  b.store.onChange(s => heard.push(Object.keys(s.ans).length));
  b.store.watch(b.win, what => told.push(what));
  answer(a.store, "e:1", true);
  assert.equal(b.store.get().ans["e:1"], undefined, "nothing until the event");
  b.win.fire({ key: b.store.key });
  assert.equal(b.store.get().ans["e:1"].n, 1);
  assert.deepEqual(heard, [1]);
  assert.deepEqual(told, ["saved"]);
  b.win.fire({ key: b.store.key });   /* the same event again changes nothing */
  assert.deepEqual(heard, [1]);
  answer(b.store, "e:2", false);      /* b is now current: its save needs no merge and loses nothing */
  assert.deepEqual(Object.keys(saved(disk).ans).sort(), ["e:1", "e:2"]);
});

test("watch(): other keys and other storage areas are ignored, an erase starts blank, and the returned function stops it", () => {
  const disk = memoryStorage(), a = tab(disk), b = tab(disk);
  const stop = b.store.watch(b.win);
  answer(a.store, "e:1", true);
  b.win.fire({ key: "something-else" });
  b.win.fire({ key: b.store.key, storageArea: { other: true } });
  assert.deepEqual(b.store.get().ans, {});
  b.win.fire({ key: b.store.key, storageArea: disk });
  assert.equal(Object.keys(b.store.get().ans).length, 1);
  a.store.reset();
  b.win.fire({ key: b.store.key });
  assert.deepEqual(b.store.get().ans, {}, "an erase in one tab empties the other");
  assert.equal(b.win.count(), 1);
  stop();
  assert.equal(b.win.count(), 0);
  assert.equal(typeof createStore({ slug: "x", dataVersion: 1, storage: memoryStorage() }).watch(null), "function", "no window: nothing to watch, no error");
});

test("watch(): an older data version saved by another tab is brought up like a load would", () => {
  const disk = memoryStorage({ "nerdhub:demo:v2": JSON.stringify({ v: 1, ans: { "e:1": { n: 1, ok: true, t: 1 } } }) });
  const b = tab(disk, { dataVersion: 2, migrations: { 2: s => { s.prefs.up = 1; return s; } } });
  b.store.watch(b.win);
  disk.setItem("nerdhub:demo:v2", JSON.stringify({ v: 1, ans: { "e:2": { n: 1, ok: true, t: 2 } }, prefs: {} }));
  b.win.fire({ key: b.store.key });
  assert.deepEqual(Object.keys(b.store.get().ans), ["e:2"]);
  assert.equal(b.store.get().prefs.up, 1);
  assert.equal(b.store.get().v, 2);
});

/* ---- boot.js ---- */
function loadEngine() {
  const sandbox = { self: {}, console, setTimeout, clearTimeout };
  sandbox.window = sandbox.self;
  vm.createContext(sandbox);
  const root = path.resolve(__dirname, "..");
  const run = f => vm.runInContext(fs.readFileSync(path.join(root, f), "utf8"), sandbox, { filename: f });
  ["adapt", "merge", "quiz", "router", "store", "bank", "render", "select", "data", "plugins", "theme", "exam", "momentum", "pacing", "session", "share", "reading", "sheet", "report", "topicmap"].forEach(n => run("core/" + n + ".js"));
  run("boot.js");
  return sandbox.self.NHEngine;
}
/* a page with no markup to speak of: start() builds its store first, then falls over on the missing elements, which is all this needs */
const barePage = () => {
  const el = { classList: { add() {} }, setAttribute() {}, removeAttribute() {}, querySelector: () => null, querySelectorAll: () => [], addEventListener() {}, appendChild() {} };
  return { document: { getElementById: () => el, body: el, documentElement: { style: {}, setAttribute() {}, removeAttribute() {} }, addEventListener() {} }, addEventListener() {}, removeEventListener() {}, setTimeout, clearTimeout, location: { hash: "" }, navigator: {} };
};

test("NHEngine.start passes the subject's migrations to the store: a bumped dataVersion keeps the student's progress", async () => {
  const NH = loadEngine(), disk = memoryStorage({ "nerdhub:demo:v1": JSON.stringify({ v: 1, ans: { "e:1": { n: 2, ok: true, t: 1 } }, prefs: {} }) });
  await NH.start({ manifest: { slug: "demo", dataVersion: 2 }, migrations: { 2: s => { s.prefs.migrated = "yes"; return s; } }, storage: disk, window: barePage() }).catch(() => {});
  const made = JSON.parse(disk.getItem("nerdhub:demo:v2") || "null");
  assert.ok(made, "the new version's key was written");
  assert.equal(made.prefs.migrated, "yes", "the migration ran");
  assert.equal(made.ans["e:1"].n, 2, "and the answers came up with it");
  assert.equal(made.v, 2);
});

test("without migrations a bumped dataVersion still adopts the older store (nothing to run, nothing lost)", async () => {
  const NH = loadEngine(), disk = memoryStorage({ "nerdhub:demo:v1": JSON.stringify({ v: 1, ans: { "e:1": { n: 1, ok: false, t: 1 } } }) });
  await NH.start({ manifest: { slug: "demo", dataVersion: 2 }, storage: disk, window: barePage() }).catch(() => {});
  assert.equal(JSON.parse(disk.getItem("nerdhub:demo:v2")).ans["e:1"].n, 1);
});
