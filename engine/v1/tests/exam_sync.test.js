"use strict";
/* The sync every exam page shares (shared/exam-sync.js), with made-up subjects and a made-up database that runs transactions one at a
 * time: two devices of one account end up with the same progress, whatever the subject is called, and nothing is written twice. */
const test = require("node:test");
const assert = require("node:assert/strict");
const fs = require("node:fs"), path = require("node:path");
const { createStore, memoryStorage } = require("../core/store.js");

globalThis.NH_SYNC_TIMING = { quiet: 1, max: 1, gap: 0 };
require("../../../shared/sync-core.js");   /* shared/ is an ES module folder, so the script sets the global, as on a page */
require("../../../shared/exam-sync.js");
globalThis.NHEngine = { merge: require("../core/merge.js") };
const { NHSync, NHExamSync } = globalThis;
const settle = () => new Promise(r => setTimeout(r, 25));

function database() {
  const docs = {}, log = [];
  return {
    docs, log,
    adapter: kind => {
      const at = uid => kind.path(uid).join("/");
      return {
        init: () => Promise.resolve(), onAuth: cb => cb({ uid: "u1", email: "one@example.com", verified: true }), signOut: () => Promise.resolve(),
        load: uid => Promise.resolve(docs[at(uid)] || null),
        transact: (uid, fn) => { const next = fn(docs[at(uid)] || null); if (next) { docs[at(uid)] = JSON.parse(JSON.stringify(next)); log.push(at(uid)); } return Promise.resolve(); }
      };
    }
  };
}
let clock = Date.UTC(2026, 11, 10);
function device(db, id, answer) {
  const store = createStore({ slug: id, dataVersion: 1, storage: memoryStorage(), now: () => (clock += 1000) }), asked = [], on = {}, local = memoryStorage();
  const kind = NHExamSync.wholeExam({ id, what: "Sample End term" });
  kind.adapter = db.adapter(kind);
  const app = { store, files: () => Promise.resolve(), accountChanged() {}, setAccount(a) { app.account = a; }, route: () => null, refresh() {}, go() {}, href: n => "#" + n };
  const win = { NHSync, localStorage: local, navigator: { onLine: true }, document: { hidden: false, addEventListener: (n, f) => { on[n] = f; } }, addEventListener: (n, f) => { on[n] = f; },
    NHEngine: { ui: { dialog: (a, d) => { asked.push(d); return Promise.resolve(answer || d.cancel); } } } };
  return { store, asked, on, win, local, app, start: () => { NHExamSync.start(app, win, kind); return settle(); } };
}
const work = (d, uid, more) => { d.store.answer(uid, Object.assign({ ok: true, conf: "Sure", topic: "t1", concept: "c", marks: 2, exam: "et", pyq: true }, more)); };

test("each exam has its own document, named by subject and exam and nothing else", () => {
  for (const id of ["alpha-q1", "alpha-et", "never-heard-of-2-q2"]) assert.deepEqual(NHExamSync.wholeExam({ id, what: "x" }).path("u"), ["progress", "u", "exams", id]);
});

test("the rules take every exam in the catalog by its shape, with no list of subjects", () => {
  const rules = fs.readFileSync(path.join(__dirname, "../../../firestore.rules"), "utf8");
  const shape = new RegExp("^" + /exam\.matches\('([^']+)'\)/.exec(rules)[1] + "$");
  const { subjects } = require("../../../catalog.json");
  for (const s of subjects) for (const exam of Object.keys(s.exams)) assert.match(s.id + "-" + exam, shape);
  assert.doesNotMatch("../users", shape);
});

test("two devices of one account end with the same answers, lessons, flashcards and pins", async () => {
  const db = database(), a = device(db, "alpha-et", "add"), b = device(db, "alpha-et", "add");
  work(a, "et:1"); a.store.update(s => { s.read["t1:s1"] = 1; s.flash.f1 = { box: 3, t: 5 }; s.prefs.theme = "dark"; });
  work(b, "et:2"); b.store.update(s => { s.pins["q:1"] = { on: 1, t: 1 }; s.flash.f1 = { box: 1, t: 9 }; s.prefs.theme = "light"; });
  await a.start(); await b.start();
  a.on.visibilitychange(); await settle();
  for (const d of [a, b]) {
    const s = d.store.get();
    assert.deepEqual(Object.keys(s.ans).sort(), ["et:1", "et:2"]);
    assert.ok(s.read["t1:s1"] && s.pins["q:1"] && s.flash.f1.box === 3);
  }
  assert.equal(a.store.get().prefs.theme, "dark", "settings stay on their device");
  assert.equal(b.store.get().prefs.theme, "light");
  assert.deepEqual(Object.keys(db.docs), ["progress/u1/exams/alpha-et"]);
  assert.deepEqual(JSON.parse(db.docs["progress/u1/exams/alpha-et"].state).prefs, {}, "and are not sent");
  assert.deepEqual(Object.keys(db.docs["progress/u1/exams/alpha-et"]).sort(), ["email", "state", "updatedAt"], "what the rules allow");
});

test("nothing is written when nothing changed: an empty device, a reload, a return to the tab, a moved place", async () => {
  const db = database(), a = device(db, "alpha-q1", "add");
  await a.start();
  assert.equal(db.log.length, 0, "an empty device");
  work(a, "q1:1"); await settle();
  assert.equal(db.log.length, 1);
  a.on.visibilitychange(); await settle();
  a.store.update(s => { s.prefs.last = { hash: "#x" }; }); await settle();
  assert.equal(db.log.length, 1);
});

test("a hidden tab sends at once, and signing out of the network does not lose it", async () => {
  const db = database(), a = device(db, "alpha-q2", "add");
  await a.start();
  a.win.navigator.onLine = false; work(a, "q2:1"); await settle();
  assert.equal(db.log.length, 0);
  a.win.navigator.onLine = true; a.win.document.hidden = true; a.on.visibilitychange();
  await Promise.resolve();
  assert.equal(db.log.length, 1);
});

test("progress of another account is asked about, even when it is only lessons read", async () => {
  const db = database(), a = device(db, "alpha-et");
  a.local.setItem("nerdhub:alpha-et:sync-uid", "u2"); a.store.update(s => { s.read["t1:s1"] = 1; });
  await a.start();
  assert.match(a.asked[0].title, /another account/);
  assert.match(a.asked[0].body, /Sample End term progress/);
  assert.equal(db.log.length, 0); assert.ok(a.store.get().read["t1:s1"], "Decide later changes nothing");
});

test("fields a later version saves are kept in the synced copy", async () => {
  const db = database(), key = "progress/u1/exams/alpha-et";
  db.docs[key] = { state: JSON.stringify({ later: { x: 1 }, ans: {} }), updatedAt: 1, email: "one@example.com" };
  const a = device(db, "alpha-et", "add"); work(a, "et:1");
  await a.start();
  const s = JSON.parse(db.docs[key].state);
  assert.deepEqual(s.later, { x: 1 }); assert.ok(s.ans["et:1"]);
});
