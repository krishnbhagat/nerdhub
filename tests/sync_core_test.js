/* shared/sync-core.js with each subject's real merge: identical progress is never written, and bursts of saves become
 * one write. Node only. Usage: node tests/sync_core_test.js */
"use strict";
const fs = require("fs"), path = require("path"), vm = require("vm");
const ROOT = path.join(__dirname, "..");
const problems = [];
let checks = 0;
const ok = (c, m) => { checks++; if (!c) problems.push(m); };

/* a fresh copy of the module on a fake clock */
function load() {
  let now = 0, id = 0;
  const timers = new Map();
  const box = { module: { exports: {} }, setTimeout: (f, ms) => { timers.set(++id, { f, at: now + ms }); return id; }, clearTimeout: i => timers.delete(i) };
  vm.runInNewContext(fs.readFileSync(path.join(ROOT, "shared/sync-core.js"), "utf8"), box);
  const tick = async ms => {
    const end = now + ms;
    for (;;) {
      const next = [...timers].filter(([, t]) => t.at <= end).sort((a, b) => a[1].at - b[1].at)[0];
      if (!next) break;
      timers.delete(next[0]); now = next[1].at; next[1].f();
      await new Promise(r => setImmediate(r));
    }
    now = end;
  };
  return { N: box.module.exports, tick };
}

/* ---------- identical progress on both sides is not written, whatever the key order ---------- */
const { N } = load();
const rec = { n: 1, ok: true, t: 5 };
const differs = (merge, local, cloud) => N.study(merge(local, JSON.parse(JSON.stringify(cloud)))) !== N.study(cloud);

const mergeOf = site => require(path.join(ROOT, site, "js/merge.js")).merge;
const pdsaSrc = fs.readFileSync(path.join(ROOT, "pdsa/js/sync.js"), "utf8");
const pdsaMerge = new Function("PDSA", pdsaSrc.slice(pdsaSrc.indexOf("function pick("), pdsaSrc.indexOf("function paint(")) + "return merge;")({ marks: { merge: (a, b) => Object.assign({}, b, a) } });
const merges = { java: mergeOf("java"), mad1: mergeOf("mad1"), mlf: mergeOf("mlf"), pdsa: pdsaMerge };

for (const [site, merge] of Object.entries(merges)) {
  const cloud = { v: 1, ans: { a: rec, b: rec }, read: { x: 1 }, flash: {}, steps: {}, prefs: { last: "#home", dark: true }, shaky: {}, solved: {}, pins: {}, savedAt: 9 };
  ok(!differs(merge, cloud, cloud), site + ": identical progress would be written");
  ok(!differs(merge, Object.assign({}, cloud, { ans: { b: rec, a: rec } }), cloud), site + ": another key order would be written");
  ok(!differs(merge, Object.assign({}, cloud, { prefs: { last: "#topic/x", dark: false }, savedAt: 99 }), cloud), site + ": another device's settings would be written");
  ok(differs(merge, Object.assign({}, cloud, { read: { x: 1, y: 1 } }), cloud), site + ": a new lesson read would be lost");
}
const { mergeStates } = require(path.join(ROOT, "mlt/js/merge.js"));
const topic = { read: { s1: 1 }, q: {}, pyq: {}, check: {}, concept: {} };
const mlt = { theme: "light", large: false, topics: { t: topic }, mistakes: [], meta: { t: { sections: 3, pyqs: 4 } }, events: [] };
ok(!differs(mergeStates, mlt, mlt), "mlt: identical progress would be written");
ok(!differs(mergeStates, Object.assign({}, mlt, { theme: "dark" }), mlt), "mlt: another theme would be written");
ok(differs(mergeStates, Object.assign({}, mlt, { topics: { t: Object.assign({}, topic, { read: { s1: 1, s2: 1 } }) } }), mlt), "mlt: a new section read would be lost");
ok(N.study(Object.assign({}, mlt, { epoch: 5 })) !== N.study(mlt), "mlt: a reset would not be sent");
/* opening a topic for the first time saves only its counts (meta) and an empty record */
const opened = Object.assign({}, mlt, { topics: { t: topic, u: { read: {}, q: {}, pyq: {}, check: {}, concept: {} } }, meta: Object.assign({ u: { sections: 5, pyqs: 9 } }, mlt.meta) });
ok(N.fingerprint(opened) === N.fingerprint(mlt), "mlt: opening a new topic would be written");
ok(!differs(mergeStates, opened, mlt), "mlt: a tab return after opening a new topic would write");
const answered = Object.assign({}, opened, { topics: Object.assign({}, opened.topics, { u: { q: { a: { tries: 1, right: 1 } } } }) });
ok(N.fingerprint(answered) !== N.fingerprint(opened), "mlt: an answer would not be sent");
ok(differs(mergeStates, answered, mlt), "mlt: an answer would be lost on tab return");

/* the first sign-in on a device asks what to do with its progress, but only when there is some: a page that lists the topics saves an empty record of each */
const mltSrc = fs.readFileSync(path.join(ROOT, "mlt/js/sync.js"), "utf8");
const asks = (local, cloud) => new Function("Store", "MERGE", "N", mltSrc.slice(mltSrc.indexOf("function adds("), mltSrc.indexOf("function switched(")) + "return adds;")({ s: local }, { mergeStates }, N)(cloud);
const none = { read: {}, q: {}, pyq: {}, check: {}, concept: {} }, listed = Object.assign({}, mlt, { topics: { t: none, u: none } });
ok(!asks(listed, {}), "mlt: a new device and a new account: asked about progress that is not there");
ok(!asks(listed, mlt), "mlt: a new device and an account with progress: asked about progress that is not there");
ok(!asks(mlt, mlt), "mlt: asked about progress the account already has");
ok(asks(mlt, {}) && asks(answered, mlt), "mlt: progress from before the sign-in was linked without asking");
ok(asks(Object.assign({}, listed, { mistakes: [{ key: "k", topic: "t", when: 5 }] }), mlt), "mlt: a mistake from before the sign-in was linked without asking");

/* ---------- what a local save must change ---------- */
const s = { read: { a: 1 }, shaky: { q: 1 }, prefs: { dark: false, last: "#a" }, savedAt: 1 };
const fp = N.fingerprint(s);
ok(N.fingerprint(Object.assign({}, s, { savedAt: 2, prefs: { dark: false, last: "#b", cardTopic: "t" }, tw: {} })) === fp, "navigation changes the fingerprint");
ok(N.fingerprint(Object.assign({}, s, { prefs: { dark: true } })) !== fp, "a chosen setting is not sent");
ok(N.fingerprint(Object.assign({}, s, { shaky: {} })) !== fp, "removing the last shaky mark is not sent");

/* ---------- the writer ---------- */
(async () => {
  const { N, tick } = load();
  const state = { read: {}, prefs: {} }, sent = [];
  let resyncs = 0, online = true, refuse = false;
  const w = N.writer({
    read: () => state, online: () => online, resync: () => { resyncs++; }, fail: () => {},
    write: () => { if (refuse) return Promise.reject(new Error("no")); sent.push(Object.keys(state.read).length); return Promise.resolve(); }
  });
  const act = k => { state.read[k] = 1; w.changed(); };

  act("before"); await tick(310000);
  ok(sent.length === 0 && resyncs > 0, "wrote before the cloud copy was read");
  w.synced();

  for (let i = 0; i < 20; i++) { act("burst" + i); await tick(100); }
  ok(sent.length === 0, "wrote during a burst");
  await tick(300000);
  ok(sent.length === 1 && sent[0] === 21, "a burst of 20 saves should be one write of all of them, got " + JSON.stringify(sent));

  for (let i = 0; i < 10; i++) { state.savedAt = i; state.prefs.last = "#" + i; w.changed(); await tick(25000); }
  ok(sent.length === 1, "navigation wrote");

  sent.length = 0;
  for (let i = 0; i < 360; i++) { act("steady" + i); await tick(5000); }   /* half an hour of unbroken work */
  ok(sent.length >= 5 && sent.length <= 6, "half an hour of work should be about 6 writes, got " + sent.length);

  await tick(300000); sent.length = 0;
  act("hide"); await w.flush();
  ok(sent.length === 1, "hiding the tab did not send at once");
  await tick(310000); await w.flush();
  ok(sent.length === 1, "the same state was sent twice");

  online = false; act("offline"); await tick(310000);
  ok(sent.length === 1, "wrote while offline");
  online = true; await w.flush();
  ok(sent.length === 2, "the offline change was not sent on reconnect");

  refuse = true; act("refused"); await tick(310000);
  refuse = false; await w.flush();
  ok(sent.length === 3, "a refused write was not tried again");

  act("pending"); w.stop(); await tick(310000); await w.flush(); act("after"); await tick(310000);
  ok(sent.length === 3, "wrote after Reset all progress");
  w.reset(); act("other account"); await tick(310000);
  ok(sent.length === 3, "wrote to a new account before reading it");

  for (const p of problems) console.log("FAIL " + p);
  console.log("sync_core_test: " + checks + " checks, " + problems.length + " problems");
  process.exit(problems.length ? 1 : 0);
})();
