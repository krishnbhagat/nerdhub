"use strict";
/* core/report.js: a report from a question card is sent while a student is signed in and kept on this device otherwise. */
const test = require("node:test");
const assert = require("node:assert/strict");
const { createReporter, REASONS } = require("../core/report.js");
const { memoryStorage } = require("../core/store.js");
const Q = require("../surfaces/_qcard.js");

/** a reporter over a stand-in clock, storage, sender and timer; `after` runs its function only when the test says so */
function make(o) {
  const calls = [], timers = [], sent = [];
  const env = Object.assign({ sender: r => { sent.push(r); return Promise.resolve(); }, online: true }, o);
  let t = 1_800_000_000_000, n = 0;
  const r = createReporter({
    slug: "demo", engineVersion: "1.14.0", storage: env.storage === undefined ? memoryStorage() : env.storage,
    send: () => env.sender, online: () => env.online, now: () => ++t, rand: () => 0.123456 + ++n / 1000,
    after: (ms, fn) => { const h = { ms, fn, off: false }; timers.push(h); return () => { h.off = true; }; }, route: () => "#pyq/et:1"
  });
  return { r, env, sent, timers, calls };
}

test("a report holds the question, the page, the time, a reason and a note, and nothing about the student", () => {
  const { r } = make(), rep = r.compose("et:123", "Wrong Answer", "  key says B  ");
  assert.deepEqual(Object.keys(rep).sort(), ["engineVersion", "id", "itemId", "note", "reason", "route", "subject", "timestamp"]);
  assert.equal(rep.itemId, "et:123"); assert.equal(rep.subject, "demo"); assert.equal(rep.route, "#pyq/et:1"); assert.equal(rep.note, "key says B");
  assert.match(rep.id, /^[A-Za-z0-9_-]{8,40}$/, "an id Firestore's rules accept");
  assert.equal(typeof rep.timestamp, "number");
});
test("a reason the database would refuse becomes Other; long text is cut to what the rules allow", () => {
  const { r } = make(), rep = r.compose("x".repeat(300), "Rude", "n".repeat(2000));
  assert.equal(rep.reason, "Other"); assert.equal(rep.itemId.length, 200); assert.equal(rep.note.length, 1000);
  REASONS.forEach(x => assert.equal(r.compose("a", x, "").reason, x));
});
test("signed in and online: it is sent, and nothing is kept", async () => {
  const { r, sent, timers } = make(), rep = r.compose("et:1", "Wrong Answer", "");
  assert.equal(r.live(), true);
  assert.deepEqual(await r.submit(rep), { sent: true, saved: false });
  assert.equal(sent.length, 1); assert.equal(r.pending(), 0);
  assert.ok(timers.every(t => t.off), "the 6 second timer is cancelled");
});
test("signed out: it is kept on this device and says so", async () => {
  const { r, sent } = make({ sender: undefined });
  assert.equal(r.live(), false); assert.equal(r.signedIn(), false);
  assert.deepEqual(await r.submit(r.compose("et:1", "Other", "")), { sent: false, saved: true });
  assert.equal(sent.length, 0); assert.equal(r.pending(), 1);
});
test("offline, a refusal and a send that never answers all keep the report instead of losing it", async () => {
  let m = make({ online: false });
  assert.deepEqual(await m.r.submit(m.r.compose("et:1", "Other", "")), { sent: false, saved: true });
  m = make({ sender: () => Promise.reject(new Error("daily report limit")) });
  assert.deepEqual(await m.r.submit(m.r.compose("et:1", "Other", "")), { sent: false, saved: true });
  m = make({ sender: () => new Promise(() => {}) });
  const p = m.r.submit(m.r.compose("et:1", "Other", ""));
  m.timers[0].fn();
  assert.equal(m.timers[0].ms, 6000);
  assert.deepEqual(await p, { sent: false, saved: true });
});
test("storage blocked: neither sent nor saved, and the card is told so it can offer the text to copy", async () => {
  const { r } = make({ sender: undefined, storage: null });
  assert.deepEqual(await r.submit(r.compose("et:1", "Other", "")), { sent: false, saved: false });
  const { r: r2 } = make({ sender: undefined, storage: { getItem() { throw new Error("blocked"); }, setItem() { throw new Error("full"); } } });
  assert.deepEqual(await r2.submit(r2.compose("et:1", "Other", "")), { sent: false, saved: false });
});
test("kept reports go out after the next one that gets through; one refused does not hold back the rest; the queue is capped at 50", async () => {
  const storage = memoryStorage(), refuse = new Set();
  const m = make({ sender: r => (refuse.has(r.itemId) ? Promise.reject(new Error("no")) : Promise.resolve()), storage });
  m.env.online = false;
  for (const id of ["a", "b", "c"]) await m.r.submit(m.r.compose(id, "Other", ""));
  assert.equal(m.r.pending(), 3);
  m.env.online = true; refuse.add("b");
  await m.r.flush();
  assert.deepEqual(JSON.parse(storage.getItem(m.r.key)).map(x => x.itemId), ["b"]);
  m.env.online = false;
  for (let i = 0; i < 60; i++) await m.r.submit(m.r.compose("q" + i, "Other", ""));
  assert.equal(m.r.pending(), 50);
  assert.equal(m.r.key, "nerdhub:demo:reports", "the key the older pages use too");
});
test("a report copied by hand is plain text with every field", () => {
  const { r } = make(), rep = r.compose("et:1", "Math / Typo", "x");
  const back = JSON.parse(r.text(rep));
  assert.deepEqual(back, rep);
});

/* ---- the card ---- */
const q = { uid: "et:1", id: "1", type: "MCQ", stem: "Pick", options: ["a", "b", "c", "d"], key: "A", marks: 2, topic: "t", concept: "c" };
const rp = o => Object.assign({ reasons: REASONS, live: () => true, signedIn: () => true, draft: () => ({}), submit: () => Promise.resolve({ sent: true }), text: () => "{}" }, o);
test("the Report panel is a form when the page can report, and still only the id to copy when it cannot", () => {
  const plain = Q.html(q, Q.newState(), { mode: "pyq", seed: 1 });
  assert.ok(plain.includes("Copy id") && !plain.includes('data-act="report-send"'));
  const form = Q.html(q, Q.newState(), { mode: "pyq", seed: 1, report: rp() });
  REASONS.forEach(x => assert.ok(form.includes('data-reason="' + x + '"'), x));
  assert.ok(form.includes('data-act="report-send" disabled>Send report'), "nothing to send until a reason is picked");
  assert.ok(form.includes("<textarea") && form.includes("No name or email is added"));
  assert.ok(form.includes("Copy id"), "the id can still be copied");
});
test("signed out, the panel says the report is kept on this device and sent after sign-in; offline, it says that instead", () => {
  const out = Q.html(q, Q.newState(), { mode: "pyq", seed: 1, report: rp({ live: () => false, signedIn: () => false }) });
  assert.ok(/You are not signed in, so the report is kept on this device and sent after you sign in/.test(out) && out.includes(">Save report<"));
  const off = Q.html(q, Q.newState(), { mode: "pyq", seed: 1, report: rp({ live: () => false, signedIn: () => true }) });
  assert.ok(/You look to be offline/.test(off));
});
test("what was picked and typed survives a redraw, and the result says what happened", () => {
  const st = Q.newState();
  st.report = { reason: "Wrong Answer", note: "key says B <b>" };
  let h = Q.html(q, st, { mode: "pyq", seed: 1, report: rp() });
  assert.ok(h.includes('data-reason="Wrong Answer" aria-pressed="true"') && h.includes("key says B &lt;b&gt;") && !h.includes('report-send" disabled'));
  const say = res => Q.html(q, Object.assign(Q.newState(), { report: { reason: "Other", result: Object.assign({ signedIn: true, text: "{}" }, res) } }), { mode: "pyq", seed: 1, report: rp() });
  h = say({ sent: true });
  assert.ok(/Report sent\. Thank you/.test(h) && !h.includes("Copy report") && !h.includes("<textarea"));
  h = say({ sent: false, saved: true, signedIn: false });
  assert.ok(/not signed in, so it is saved on this device and sent once you sign in/.test(h) && h.includes("Copy report"));
  h = say({ sent: false, saved: false });
  assert.ok(/will not save it/.test(h) && h.includes("Copy report"));
});
test("no Report panel in a mock or on a bare card", () => {
  assert.ok(!Q.html(q, Q.newState(), { mode: "mock", seed: 1, report: rp() }).includes("nh-q-report"));
  assert.ok(!Q.html(q, Q.newState(), { mode: "pyq", seed: 1, bare: true, report: rp() }).includes("nh-q-report"));
});
