"use strict";
/* "Reset everything" on the MLT Quiz 2 site, run on the real mlt/js/sync.js and merge.js with a stand-in database: the cloud record is
 * deleted as privacy.html says, the End term answers saved in the same record are not lost, and nothing writes the old progress back. */
const test = require("node:test");
const assert = require("node:assert/strict");
const fs = require("node:fs");
const path = require("node:path");
const vm = require("node:vm");
const ROOT = path.resolve(__dirname, "..");
const MERGE = require(path.join(ROOT, "mlt/js/merge.js"));
/* shared/ is marked as ES modules for its AI client, so this plain script is run rather than required */
const box0 = { module: { exports: {} }, setTimeout, clearTimeout };
vm.runInNewContext(fs.readFileSync(path.join(ROOT, "shared/sync-core.js"), "utf8"), box0);
const N = box0.module.exports;
const SOURCE = fs.readFileSync(path.join(ROOT, "mlt/js/sync.js"), "utf8");
const pause = () => new Promise(r => setTimeout(r, 15));

const fresh = () => ({ theme: "light", large: false, topics: {}, mistakes: [], meta: {}, events: [] });
const studied = () => Object.assign(fresh(), { topics: { knn: { read: { s1: 1 }, q: { a: { tries: 1, right: 1 } }, pyq: {}, check: {}, concept: {} } } });
const withEt = () => { const s = studied(); s.topics["et-svm"] = { read: {}, q: { "et:101": { tries: 2, right: 1, when: 5 } }, pyq: {}, check: {}, concept: {} }; return s; };

/** a page signed in as u1, with `cloud` as its record; o.offline: the browser has no signal */
async function page(cloud, o = {}) {
  const log = [], keep = new Map(Object.entries(o.keep || {})), db = { doc: cloud ? { state: JSON.stringify(cloud), epoch: cloud.epoch || 0 } : null };
  let state = o.local || studied(), signIn;
  const el = () => ({ hidden: true, textContent: "", title: "", classList: { add() {}, remove() {} }, addEventListener() {} });
  const chip = el(), nav = { onLine: !o.offline };
  const Store = { get s() { return state; }, save() {}, resetAll() { state = fresh(); state.epoch = Date.now(); } };
  const win = {
    MLTQ_FIREBASE: { enabled: true }, NHSync: N, MERGE, MLTQ: { Store, route() {}, paintTheme() {} }, confirm: () => true, addEventListener() {}, dispatchEvent() {},
    MLTQ_SYNC_ADAPTER: {
      init: async () => {}, onAuth: cb => { signIn = cb; }, signIn: async () => {}, signOut: async () => {},
      load: async () => { log.push("load"); return db.doc; }, save: async (uid, d) => { log.push("save"); db.doc = d; }, remove: async () => { log.push("remove"); db.doc = null; }
    }
  };
  const box = { window: win, navigator: nav, location: { hash: "#home" }, CustomEvent: class {}, setTimeout, clearTimeout, console, Date, JSON,
    document: { getElementById: id => (id === "btn-sync" ? chip : null), addEventListener() {}, hidden: false },
    localStorage: { getItem: k => (keep.has(k) ? keep.get(k) : null), setItem: (k, v) => keep.set(k, String(v)), removeItem: k => keep.delete(k) } };
  vm.runInNewContext(SOURCE, box);
  await pause();
  const enter = async () => { signIn({ uid: "u1", email: "a@example.test", verified: true }); await pause(); };
  if (!o.signedOut) await enter();
  return { log, db, keep, nav, Store, enter, wipe: () => win.MLTQ_SYNC.wipe(), cloud: () => (db.doc ? JSON.parse(db.doc.state) : null) };
}
const OWNED = { "nerdhub:mlt:sync-uid": "u1" };

test("the record is deleted, and opening the site again does not make it anew", async () => {
  const p = await page(studied(), { keep: OWNED });
  p.Store.resetAll();
  assert.equal(await p.wipe(), "gone");
  assert.equal(p.db.doc, null);
  assert.ok(p.log.includes("remove"));
  const again = await page(null, { keep: OWNED, local: p.Store.s });
  assert.equal(again.db.doc, null, "an empty record was written back");
  const back = await page(null, { keep: OWNED, local: Object.assign(studied(), { epoch: 9 }) });
  assert.ok(back.cloud().topics.knn, "progress made after a reset is saved again");
});
test("End term answers in the same record stay, and nothing else does", async () => {
  const p = await page(withEt(), { keep: OWNED });
  p.Store.resetAll();
  assert.equal(await p.wipe(), "gone");
  const left = p.cloud();
  assert.deepEqual(Object.keys(left.topics), ["et-svm"]);
  assert.deepEqual(left.topics["et-svm"].q, { "et:101": { tries: 2, right: 1, when: 5 } });
  assert.ok(left.epoch > 0, "another device sees that this copy was reset");
  assert.deepEqual(Object.keys(p.Store.s.topics), ["et-svm"], "this device matches the cloud");
});
test("with no signal the delete waits, and happens before the old copy is next read", async () => {
  const p = await page(studied(), { keep: OWNED });
  p.nav.onLine = false; p.Store.resetAll();
  assert.equal(await p.wipe(), "waiting");
  assert.ok(p.db.doc, "nothing could be deleted yet");
  assert.equal(p.keep.get("nerdhub:mlt:sync-wipe"), "u1");
  const later = await page(p.cloud(), { keep: Object.fromEntries(p.keep), local: p.Store.s });
  assert.equal(later.db.doc, null);
  assert.deepEqual(later.Store.s.topics, {}, "the old progress did not come back");
  assert.equal(later.keep.has("nerdhub:mlt:sync-wipe"), false);
});
test("signed out and never synced from here: there is nothing to delete, and nothing is remembered", async () => {
  const p = await page(studied(), { signedOut: true });
  p.Store.resetAll();
  assert.equal(await p.wipe(), "none");
  assert.deepEqual(p.log, []);
  assert.equal(p.keep.size, 0);
});
test("afterReset leaves nothing when there are no End term answers", () => {
  assert.equal(MERGE.afterReset(studied(), 1), null);
  assert.equal(MERGE.afterReset(null, 1), null);
});
