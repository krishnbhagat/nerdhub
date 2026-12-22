"use strict";
/* The End term page's account flows (nerdhub/mlt/endterm/js/sync.js) with a made-up Firebase and scripted dialogs:
 *   - sign-in, sign-out and "whose progress is this" are the engine's dialogs, never window.confirm (which throws here)
 *   - an in-app browser (Telegram, Instagram) is told to open Chrome or Safari before Google refuses it
 *   - this device's progress is never erased unless the student chose that and was offered a backup file first
 *   - reports have a sender only while signed in */
const test = require("node:test");
const assert = require("node:assert/strict");
const path = require("node:path");
const { MLT } = require("./legacy_harness.js");
const { etUids } = require("./realistic_store.js");
const { createStore, memoryStorage } = require("../../core/store.js");

globalThis.NH_SYNC_TIMING = { quiet: 1, max: 1, gap: 0 };
require("../../../../shared/sync-core.js");   /* shared/ is an ES module folder, so the script sets the global, as on a page */
const NHSync = globalThis.NHSync;
require("../../../../shared/exam-sync.js");
const NHExamSync = globalThis.NHExamSync;
const SYNC = require(path.join(MLT, "endterm/js/sync.js"));

const settle = async () => { for (let i = 0; i < 12; i++) await new Promise(r => setImmediate(r)); };
const clone = x => JSON.parse(JSON.stringify(x));

/** a page with a student on it. `ask(opts)` answers each dialog (return a value from opts.actions, or undefined for Escape). */
function page(o) {
  o = o || {};
  const asked = [], local = memoryStorage(o.local), users = { u1: { uid: "u1", email: "one@example.com", verified: true }, u2: { uid: "u2", email: "two@example.com", verified: true } };
  let t = Date.UTC(2026, 11, 10), tell = null, cloud = o.cloud || null, signedInWith = null;
  const store = createStore({ slug: "mlt", dataVersion: 1, storage: memoryStorage(), now: () => (t += 1000) });
  const uids = etUids().slice(0, 4);
  uids.forEach((uid, i) => store.answer(uid, { ok: i % 2 === 0, conf: "Sure", topic: "et-topic-" + i, concept: "c", marks: 2, exam: "et", pyq: true }));
  store.update(s => { s.read["et-topic-0:s1"] = 1; s.flash.f1 = { box: 2, t: 1 }; s.pins["q:1"] = { on: 1, t: 1 }; s.prefs.theme = "dark"; });
  const log = { signIn: 0, signOut: 0, exports: 0, flushed: 0, copied: [], refreshed: 0, said: [], went: [] };
  const adapter = {
    init: () => Promise.resolve(),
    onAuth: cb => { tell = cb; cb(o.in ? users[o.in] : null); },
    signIn: () => { log.signIn++; if (o.signInError) return Promise.reject(o.signInError); signedInWith = o.as || "u1"; tell(users[signedInWith]); return Promise.resolve(); },
    signOut: () => { log.signOut++; tell(null); return Promise.resolve(); },
    load: () => Promise.resolve(cloud),
    transact: (uid, fn) => { const next = fn(cloud); if (next) cloud = next; return Promise.resolve(); },
    report: r => Promise.resolve(r)
  };
  let account = null;
  const app = {
    store, files: () => Promise.resolve(), accountChanged() {}, setAccount(a) { account = a; }, route: () => null, refresh() { log.refreshed++; },
    go: h => log.went.push(h), href: n => "#" + n, downloadExport: () => { if (o.exportFails) throw new Error("blocked"); log.exports++; },
    copy: text => { log.copied.push(text); return Promise.resolve(true); }, report: { flush: () => { log.flushed++; return Promise.resolve(); } }
  };
  const win = {
    MLTQ_FIREBASE: {}, NHSync, NHExamSync, MLT_ET_SYNC_ADAPTER: adapter, localStorage: local, location: { href: "https://example.test/mlt/endterm/#settings" }, navigator: { onLine: true },
    document: { addEventListener() {}, hidden: false }, addEventListener() {}, NH_FP: o.inApp ? { inApp: () => true } : undefined,
    confirm() { throw new Error("window.confirm must not be used"); },
    NHEngine: { adapt: null, ui: { dialog: (a, d) => { asked.push(d); const v = o.ask ? o.ask(d, asked.length) : d.cancel; return Promise.resolve(v === undefined ? d.cancel : v); } } }
  };
  SYNC.start(app, win);
  return { account: () => account, store, win, log, asked, local, cloud: () => cloud, uids, adapter, titles: () => asked.map(d => d.title), labels: d => d.actions.map(a => a.label) };
}
const pick = (d, value) => (d.actions.some(a => a.value === value) ? value : undefined);

test("signing in asks with the engine's dialog, says where progress goes, and continues only on the student's yes", async () => {
  const p = page({ ask: d => pick(d, "go") });
  await settle();
  p.account().signIn(); await settle();
  assert.equal(p.asked.length >= 1, true);
  assert.equal(p.asked[0].title, "Sign in with Google");
  assert.match(p.asked[0].body, /visible to him/);
  assert.match(p.asked[0].body, /href="\/privacy\.html"/);
  assert.equal(p.log.signIn, 1);
  const no = page({ ask: d => pick(d, "no") });
  await settle(); no.account().signIn(); await settle();
  assert.equal(no.log.signIn, 0, "Not now does nothing");
  const esc = page({}); await settle(); esc.account().signIn(); await settle();
  assert.equal(esc.log.signIn, 0, "Escape does nothing");
});

test("inside Telegram or Instagram the student is told to open Chrome or Safari, and Google is never asked", async () => {
  const p = page({ inApp: true, ask: d => pick(d, "copy") });
  await settle();
  p.account().signIn(); await settle();
  assert.equal(p.asked.length, 1);
  assert.match(p.asked[0].title, /Chrome or Safari/);
  assert.match(p.asked[0].body, /Telegram and Instagram/);
  assert.match(p.asked[0].body, /backup file/);
  assert.equal(p.log.signIn, 0);
  assert.deepEqual(p.log.copied, ["https://example.test/mlt/endterm/"], "the link to paste into the browser, without the #page");
});

test("a sign-in popup that fails says why in words the student can act on", async () => {
  const say = async code => { const p = page({ ask: d => pick(d, "go"), signInError: { code } }); await settle(); p.account().signIn(); await settle(); return p.account().problem(); };
  assert.match(await say("auth/popup-closed-by-user"), /Chrome or Safari/);
  assert.match(await say("auth/popup-closed-by-user"), /closed before sign-in finished/);
  assert.match(await say("auth/popup-blocked"), /Allow pop-ups/);
  assert.match(await say("auth/network-request-failed"), /offline/);
  assert.match(await say("auth/operation-not-supported-in-this-environment"), /Chrome or Safari/);
  assert.match(await say("auth/something-new"), /Sign-in did not work/);
});

test("the account chooser is asked for every time, so another Google account can be picked", () => {
  const src = require("node:fs").readFileSync(path.join(MLT, "../shared/exam-sync.js"), "utf8");
  assert.match(src, /setCustomParameters\(\{ prompt: "select_account" \}\)/);
  assert.ok(!/win\.confirm|window\.confirm/.test(src.replace(/\/\*[\s\S]*?\*\//g, "")), "no window.confirm left in the code");
});

test("progress from another account: Escape or Decide later changes nothing and does not link; nothing is erased", async () => {
  const p = page({ local: { "nerdhub:mlt:et-sync-uid": "u2" }, ask: d => (/another account/.test(d.title) ? undefined : pick(d, "go")) });
  await settle(); p.account().signIn(); await settle();
  assert.deepEqual(p.titles().slice(1), ["This device holds another account’s progress"]);
  assert.equal(Object.keys(p.store.get().ans).length, 4, "the answers are still here");
  assert.match(p.account().problem(), /Sync is waiting/);
  assert.equal(p.cloud(), null, "nothing was sent to the account");
  assert.equal(p.local.getItem("nerdhub:mlt:et-sync-uid"), "u2", "and the device still belongs to the account it came from");
});

test("Erase it here is not enough: a second question offers a backup file first, and nothing goes until Erase it now", async () => {
  const seen = [];
  const p = page({
    local: { "nerdhub:mlt:et-sync-uid": "u2" },
    ask: (d, n) => {
      if (n === 1) return pick(d, "go");
      seen.push({ title: d.title, labels: d.actions.map(a => a.label), ans: Object.keys(p.store.get().ans).length, exports: p.log.exports });
      if (/another account/.test(d.title)) return "erase";
      if (seen.filter(x => /Erase this device/.test(x.title)).length === 1) return "backup";
      return "erase";
    }
  });
  await settle(); p.account().signIn(); await settle();
  assert.equal(seen[0].ans, 4);
  assert.deepEqual(seen.map(x => x.title), ["This device holds another account’s progress", "Erase this device’s progress?", "Erase this device’s progress?"]);
  assert.deepEqual(seen[1].labels, ["Save a backup file first", "Erase without a backup", "Go back"], "the backup is the first and primary choice");
  assert.equal(seen[1].ans, 4, "still all there while the question is open");
  assert.deepEqual(seen[2].labels, ["Erase it now", "Save the backup again", "Go back"]);
  assert.equal(seen[2].exports, 1, "the backup file was made before the second ask");
  assert.deepEqual(p.store.get().ans, {});
  assert.deepEqual([p.store.get().read, p.store.get().flash, p.store.get().pins], [{}, {}, {}]);
  assert.equal(p.store.get().prefs.theme, "dark", "settings are not study progress and stay");
  assert.equal(p.local.getItem("nerdhub:mlt:et-sync-uid"), "u1");
  assert.equal(p.log.refreshed, 1);
  assert.match(p.asked[2].body, /4 answered questions, 1 lesson marked read, 1 flashcard, 1 pin/);
  assert.match(p.asked[2].body, /only from a backup file/);
});

test("a backup that cannot be saved is said so, and nothing is erased", async () => {
  let second = 0, asks = 0;
  const p = page({ local: { "nerdhub:mlt:et-sync-uid": "u2" }, exportFails: true, ask: (d, n) => { if (n === 1) return pick(d, "go"); if (/another account/.test(d.title)) return second++ ? "wait" : "erase"; return asks++ ? "back" : "backup"; } });
  await settle(); p.account().signIn(); await settle();
  const again = p.asked.filter(d => /Erase this device/.test(d.title));
  assert.equal(again.length, 2, "asked again after the failed backup");
  assert.match(again[1].body, /could not be saved here, so nothing was erased/);
  assert.deepEqual(p.labels(again[1]), ["Save a backup file first", "Erase without a backup", "Go back"], "still no Erase it now");
  assert.equal(Object.keys(p.store.get().ans).length, 4);
});

test("Go back from the erase question returns to the first one, and nothing is erased", async () => {
  let n = 0;
  const p = page({ local: { "nerdhub:mlt:et-sync-uid": "u2" }, ask: (d, i) => { if (i === 1) return pick(d, "go"); n++; return n === 1 ? "erase" : n === 2 ? "back" : "add"; } });
  await settle(); p.account().signIn(); await settle();
  assert.deepEqual(p.titles().slice(1), ["This device holds another account’s progress", "Erase this device’s progress?", "This device holds another account’s progress"]);
  assert.equal(Object.keys(p.store.get().ans).length, 4);
  assert.equal(p.log.exports, 0);
});

test("Add it to my account sends this device's End term answers, links the device, and sends the reports kept while signed out", async () => {
  const p = page({ local: { "nerdhub:mlt:et-sync-uid": "u2" }, ask: d => (/another account/.test(d.title) ? "add" : pick(d, "go")) });
  await settle(); p.account().signIn(); await settle();
  const doc = JSON.parse(p.cloud().state);
  assert.deepEqual(Object.keys(SYNC.readEntries(doc)).sort(), p.uids.slice().sort());
  assert.equal(Object.keys(p.store.get().ans).length, 4);
  assert.equal(p.log.exports, 0);
  assert.equal(p.log.flushed, 1);
  assert.equal(p.local.getItem("nerdhub:mlt:et-sync-uid"), "u1");
  assert.equal(p.account().problem(), "");
});

test("progress that is not linked to any account yet asks plainly, and adding it is the default; no question when the account already has it all", async () => {
  const p = page({ ask: d => pick(d, "go") });
  await settle(); p.account().signIn(); await settle();
  assert.equal(p.asked[1].title, "Add this device’s progress to your account?");
  assert.deepEqual(p.labels(p.asked[1]), ["Add it to my account", "Erase it here", "Decide later"]);
  assert.ok(p.asked[1].actions[0].primary);
  assert.equal(p.asked[1].cancel, "wait");
  /* same device, same account, a second visit: the account's copy has everything, so there is nothing to ask */
  const all = SYNC.merge({}, p.store.get().ans).state, doc = { state: JSON.stringify(all), updatedAt: 1, epoch: 0, email: "one@example.com" };
  const q = page({ cloud: doc, ask: d => pick(d, "go") });
  q.store.reset();
  uidsAnswer(q.store, p.uids, p.store.get().ans);
  await settle(); q.account().signIn(); await settle();
  assert.equal(q.titles().length, 1, "only the sign-in question");
});
function uidsAnswer(store, uids, from) { uids.forEach(u => store.update(s => { s.ans[u] = clone(from[u]); })); }

test("signing out is asked first, and Stay signed in leaves everything as it is", async () => {
  const out = page({ in: "u1", ask: d => (/another account|Add this device/.test(d.title) ? "add" : pick(d, "out")) });
  await settle(); out.account().signOut(); await settle();
  assert.ok(out.titles().includes("Sign out?"));
  assert.equal(out.log.signOut, 1);
  assert.equal(out.win.NH_REPORT_SEND, undefined, "no report sender once signed out");
  const stay = page({ in: "u1", ask: d => (/another account|Add this device/.test(d.title) ? "add" : pick(d, "stay")) });
  await settle(); stay.account().signOut(); await settle();
  assert.equal(stay.log.signOut, 0);
  assert.equal(typeof stay.win.NH_REPORT_SEND, "function");
});

test("reports have a sender only while a verified account is signed in", async () => {
  const p = page({ ask: d => pick(d, "go") });
  await settle();
  assert.equal(p.win.NH_REPORT_SEND, undefined, "signed out: the engine keeps reports on the device");
  p.account().signIn(); await settle();
  assert.equal(typeof p.win.NH_REPORT_SEND, "function");
  const r = { id: "abc12345-xyz", itemId: "et:1" };
  assert.deepEqual(await p.win.NH_REPORT_SEND(r), r);
});
