#!/usr/bin/env node
/* Progress sync (users, pdsa, mad1, mlf, java, and progress/{uid}/exams/{exam}) and bug reports in /firestore.rules, against the Firestore emulator:
 * every collection x actor x payload, and the per-account daily report limit (report_limits).
 * Founding Pass rules are covered by founding_rules_test.js. Both run with:  cd tools/rules-test && npm ci && npm test            */
"use strict";
const fs = require("fs"), path = require("path"), { createRequire } = require("module");
const DEPS = process.env.NH_RULES_DEPS || path.resolve(__dirname, "../tools/rules-test");
const req = createRequire(path.join(DEPS, "x.js"));
const { initializeTestEnvironment, assertSucceeds, assertFails } = req("@firebase/rules-unit-testing");
const { doc, getDoc, getDocs, collection, collectionGroup, setDoc, deleteDoc, writeBatch, runTransaction } = req("firebase/firestore");
const RULES = path.resolve(process.env.NH_RULES || path.join(__dirname, "../firestore.rules"));   /* NH_RULES=docs/firestore.rules.stage1 tests stage 1 */
const OWNER = "krishnbhagat01@gmail.com", LIMIT = 20;

let pass = 0; const bad = [];
async function check(name, p, want) {
  try { await (want === "deny" ? assertFails(p) : assertSucceeds(p)); pass++; }
  catch (e) { bad.push(name + " (wanted " + (want || "allow") + ")"); }
}
const truthy = (ok, got) => Promise.resolve(ok ? 1 : Promise.reject(new Error(JSON.stringify(got))));

(async () => {
  const env = await initializeTestEnvironment({ projectId: "demo-nh", firestore: { rules: fs.readFileSync(RULES, "utf8") } });
  const as = (uid, email, verified) => env.authenticatedContext(uid, { email, email_verified: verified !== false }).firestore();
  const anon = env.unauthenticatedContext().firestore();
  const own = as("own", OWNER);
  const rules = fn => env.withSecurityRulesDisabled(c => fn(c.firestore()));

  /* ===== progress docs: every collection x actor x payload ===== */
  for (const [c, extra] of [["users", { epoch: 1 }], ["pdsa", {}], ["mad1", {}], ["mlf", {}], ["java", {}]]) {
    await env.clearFirestore();
    const body = (email, more) => Object.assign({ state: "{}", updatedAt: 1, email }, extra, more || {});
    await rules(db => setDoc(doc(db, c, "B"), body("b@gmail.com")));
    const A = as("a", "a@gmail.com"), B = as("B", "b@gmail.com");
    await check(c + ": signed-out read denied", getDoc(doc(anon, c, "B")), "deny");
    await check(c + ": signed-out write denied", setDoc(doc(anon, c, "x"), body("x@gmail.com")), "deny");
    await check(c + ": unverified write denied", setDoc(doc(as("u", "u@gmail.com", false), c, "u"), body("u@gmail.com")), "deny");
    await check(c + ": own create (any verified Google account)", setDoc(doc(A, c, "a"), body("a@gmail.com")));
    await check(c + ": own read", getDoc(doc(A, c, "a")));
    await check(c + ": own update", setDoc(doc(A, c, "a"), body("a@gmail.com", { updatedAt: 2 })));
    await check(c + ": read someone else's denied", getDoc(doc(A, c, "B")), "deny");
    await check(c + ": list collection denied", getDocs(collection(A, c)), "deny");
    await check(c + ": overwrite someone else's denied", setDoc(doc(A, c, "B"), body("a@gmail.com")), "deny");
    await check(c + ": delete someone else's denied", deleteDoc(doc(A, c, "B")), "deny");
    await check(c + ": write under someone else's uid denied", setDoc(doc(A, c, "zz"), body("a@gmail.com")), "deny");
    await check(c + ": someone else's email in own doc denied", setDoc(doc(A, c, "a"), body(OWNER)), "deny");
    await check(c + ": extra key denied", setDoc(doc(A, c, "a"), body("a@gmail.com", { admin: true })), "deny");
    await check(c + ": state not a string denied", setDoc(doc(A, c, "a"), body("a@gmail.com", { state: { x: 1 } })), "deny");
    await check(c + ": state of 900000 chars denied", setDoc(doc(A, c, "a"), body("a@gmail.com", { state: "x".repeat(900000) })), "deny");
    await check(c + ": missing state denied", setDoc(doc(A, c, "a"), { updatedAt: 1, email: "a@gmail.com" }), "deny");
    await check(c + ": own delete", deleteDoc(doc(A, c, "a")));
    await check(c + ": owner reads", getDoc(doc(own, c, "B")));
    await check(c + ": owner lists", getDocs(collection(own, c)));
    await check(c + ": owner cannot overwrite a student's doc", setDoc(doc(own, c, "B"), body(OWNER)), "deny");
    await check(c + ": owner cannot delete a student's doc", deleteDoc(doc(own, c, "B")), "deny");
    await check(c + ": updatedAt as a 60 KB string denied", setDoc(doc(B, c, "B"), body("b@gmail.com", { updatedAt: "x".repeat(60000) })), "deny");
    await check(c + ": updatedAt as a map denied", setDoc(doc(B, c, "B"), body("b@gmail.com", { updatedAt: { a: 1 } })), "deny");
    await check(c + ": missing updatedAt denied", setDoc(doc(B, c, "B"), (() => { const x = body("b@gmail.com"); delete x.updatedAt; return x; })()), "deny");
    await check(c + ": updatedAt as Date.now() allowed", setDoc(doc(B, c, "B"), body("b@gmail.com", { updatedAt: Date.now() })));
    if (c === "users") {
      await check("users: epoch allowed", setDoc(doc(B, c, "B"), body("b@gmail.com", { epoch: 3 })));
      await check("users: epoch as Date.now() allowed", setDoc(doc(B, c, "B"), body("b@gmail.com", { epoch: Date.now() })));
      await check("users: epoch as a string denied", setDoc(doc(B, c, "B"), body("b@gmail.com", { epoch: "x".repeat(5000) })), "deny");
      await check("users: no epoch allowed", setDoc(doc(B, c, "B"), (() => { const x = body("b@gmail.com"); delete x.epoch; return x; })()));
    }
    else await check(c + ": epoch key denied", setDoc(doc(B, c, "B"), body("b@gmail.com", { epoch: 3 })), "deny");
  }

  /* ===== one exam page's progress: every catalog exam, and one nobody has made yet ===== */
  await env.clearFirestore();
  {
    const A = as("a", "a@gmail.com"), B = as("b", "b@gmail.com"), at = (db, uid, id) => doc(db, "progress", uid, "exams", id);
    const body = more => Object.assign({ state: "{}", updatedAt: Date.now(), email: "a@gmail.com" }, more || {});
    const ids = require("../catalog.json").subjects.flatMap(s => Object.keys(s.exams).map(e => s.id + "-" + e)).concat("new-subject-2-q2");
    for (const id of ids) await check("exam " + id + ": own create", setDoc(at(A, "a", id), body()));
    const id = ids[0];
    await check("exam: own read", getDoc(at(A, "a", id)));
    await check("exam: own update", setDoc(at(A, "a", id), body({ state: "{\"ans\":{}}" })));
    await check("exam: signed-out read denied", getDoc(at(anon, "a", id)), "deny");
    await check("exam: signed-out write denied", setDoc(at(anon, "a", id), body()), "deny");
    await check("exam: unverified write denied", setDoc(at(as("u", "a@gmail.com", false), "u", id), body()), "deny");
    await check("exam: someone else's read denied", getDoc(at(B, "a", id)), "deny");
    await check("exam: someone else's write denied", setDoc(at(B, "a", id), body({ email: "b@gmail.com" })), "deny");
    await check("exam: someone else's delete denied", deleteDoc(at(B, "a", id)), "deny");
    await check("exam: listing everybody's denied", getDocs(collectionGroup(B, "exams")), "deny");
    for (const bad of ["mlf", "mlf-oppe", "MLF-et", "x".repeat(40) + "-et", "a.b-et"]) await check("exam: id " + bad.slice(0, 12) + " denied", setDoc(at(A, "a", bad), body()), "deny");
    await check("exam: extra key denied", setDoc(at(A, "a", id), body({ epoch: 1 })), "deny");
    await check("exam: someone else's email denied", setDoc(at(A, "a", id), body({ email: OWNER })), "deny");
    await check("exam: state of 900000 chars denied", setDoc(at(A, "a", id), body({ state: "x".repeat(900000) })), "deny");
    await check("exam: a document beside the exams denied", setDoc(doc(A, "progress", "a"), body()), "deny");
    await check("exam: owner reads", getDoc(at(own, "a", id)));
    await check("exam: owner lists everybody's", getDocs(collectionGroup(own, "exams")));
    await check("exam: owner cannot overwrite", setDoc(at(own, "a", id), body({ email: OWNER })), "deny");
    await check("exam: own delete", deleteDoc(at(A, "a", id)));
  }

  /* ===== reports and the daily limit ===== */
  const today = new Date().toISOString().slice(0, 10), yesterday = new Date(Date.now() - 864e5).toISOString().slice(0, 10);
  const R = more => Object.assign({ subject: "mlt", itemId: "q1", route: "#t-x", timestamp: 1, reason: "Other", note: "typo" }, more || {});
  /* what the five sync.js files do (countedReport) */
  const send = (db, uid, id, body) => runTransaction(db, async tx => {
    const lim = doc(db, "report_limits", uid), s = await tx.get(lim), b = s.exists() ? s.data() : null, n = b && b.day === today ? b.n + 1 : 1;
    if (n > LIMIT) throw new Error("daily report limit");
    tx.set(doc(db, "reports", id), body); tx.set(lim, { day: today, n, last: id });
  });
  const setLimit = (uid, v) => rules(db => setDoc(doc(db, "report_limits", uid), v));
  const limitOf = uid => { let v; return rules(async db => { v = (await getDoc(doc(db, "report_limits", uid))).data(); }).then(() => v); };
  const batch = (db, ops) => { const b = writeBatch(db); ops(b); return b.commit(); };

  await env.clearFirestore();
  const S = as("s", "s@ds.study.iitm.ac.in"), G = as("g", "g@gmail.com");
  await check("reports: IITM student sends one", send(S, "s", "rep00001", R()));
  await check("reports: any verified Gmail account can still report", send(G, "g", "rep00002", R()));
  await check("reports: counter is at 1", limitOf("s").then(v => truthy(v.n === 1 && v.day === today && v.last === "rep00001", v)));
  await check("reports: a plain write without the counter denied (older cached pages queue and retry)", setDoc(doc(S, "reports", "rep00003"), R()), "deny");
  await check("reports: signed-out denied", setDoc(doc(anon, "reports", "rep00004"), R()), "deny");
  await check("reports: unverified denied", send(as("u", "u@gmail.com", false), "u", "rep00005", R()), "deny");

  /* one counter step must never cover two reports */
  await check("limit: two reports with one counter step denied", batch(S, b => { b.set(doc(S, "reports", "twoA0001"), R()); b.set(doc(S, "reports", "twoB0001"), R()); b.set(doc(S, "report_limits", "s"), { day: today, n: 2, last: "twoA0001" }); }), "deny");
  await check("limit: two reports, counter naming the second denied", batch(S, b => { b.set(doc(S, "reports", "twoA0002"), R()); b.set(doc(S, "reports", "twoB0002"), R()); b.set(doc(S, "report_limits", "s"), { day: today, n: 2, last: "twoB0002" }); }), "deny");
  await check("limit: two reports, counter written twice in one batch denied", batch(S, b => { b.set(doc(S, "reports", "twoA0003"), R()); b.set(doc(S, "report_limits", "s"), { day: today, n: 2, last: "twoA0003" }); b.set(doc(S, "reports", "twoB0003"), R()); b.set(doc(S, "report_limits", "s"), { day: today, n: 3, last: "twoB0003" }); }), "deny");
  await check("limit: counter written alone denied", setDoc(doc(S, "report_limits", "s"), { day: today, n: 2, last: "rep00001" }), "deny");
  await check("limit: counter reset to 1 on the same day denied", batch(S, b => { b.set(doc(S, "reports", "reset001"), R()); b.set(doc(S, "report_limits", "s"), { day: today, n: 1, last: "reset001" }); }), "deny");
  await check("limit: counter skipping a step denied", batch(S, b => { b.set(doc(S, "reports", "skip0001"), R()); b.set(doc(S, "report_limits", "s"), { day: today, n: 3, last: "skip0001" }); }), "deny");
  await check("limit: counter dated yesterday denied", batch(S, b => { b.set(doc(S, "reports", "back0001"), R()); b.set(doc(S, "report_limits", "s"), { day: yesterday, n: 1, last: "back0001" }); }), "deny");
  await check("limit: someone else's counter denied", batch(S, b => { b.set(doc(S, "reports", "othr0001"), R()); b.set(doc(S, "report_limits", "g"), { day: today, n: 2, last: "othr0001" }); }), "deny");
  await check("limit: extra key on the counter denied", batch(S, b => { b.set(doc(S, "reports", "xtra0001"), R()); b.set(doc(S, "report_limits", "s"), { day: today, n: 2, last: "xtra0001", note: "x" }); }), "deny");
  await check("limit: student reads own counter", getDoc(doc(S, "report_limits", "s")));
  await check("limit: student reads someone else's counter denied", getDoc(doc(S, "report_limits", "g")), "deny");
  await check("limit: owner reads counters", getDocs(collection(own, "report_limits")));

  await setLimit("s", { day: today, n: LIMIT - 1, last: "rep00001" });
  await check("limit: report number 20 of the day allowed", send(S, "s", "full0020", R()));
  await check("limit: report number 21 denied by the rules", batch(S, b => { b.set(doc(S, "reports", "full0021"), R()); b.set(doc(S, "report_limits", "s"), { day: today, n: LIMIT + 1, last: "full0021" }); }), "deny");
  await check("limit: the page stops at 20 too (report stays queued)", send(S, "s", "full0022", R()).then(() => Promise.reject(new Error("sent")), e => truthy(/daily report limit/.test(e.message), e.message)));
  await setLimit("s", { day: yesterday, n: LIMIT, last: "old00001" });
  await check("limit: a new day starts again at 1", send(S, "s", "newday01", R()).then(() => limitOf("s")).then(v => truthy(v.n === 1 && v.day === today, v)));

  await check("ids: auto id (20 mixed-case chars) allowed", send(S, "s", doc(collection(S, "reports")).id, R()));
  await check("ids: base36 time + random allowed", send(S, "s", Date.now().toString(36) + "-" + Math.random().toString(36).slice(2, 8), R()));
  await check("ids: 7 chars denied", send(S, "s", "abcdefg", R()), "deny");
  await check("ids: 41 chars denied", send(S, "s", "a".repeat(41), R()), "deny");
  await check("ids: 1400 chars denied", send(S, "s", "i".repeat(1400), R()), "deny");
  await check("ids: a dot denied", send(S, "s", "abc.defgh", R()), "deny");

  await check("reports: student read denied", getDoc(doc(S, "reports", "rep00001")), "deny");
  await check("reports: student list denied", getDocs(collection(S, "reports")), "deny");
  await check("reports: author cannot overwrite own report", send(S, "s", "rep00001", R({ note: "changed" })), "deny");
  await check("reports: student delete denied", deleteDoc(doc(S, "reports", "rep00001")), "deny");
  await check("reports: missing field denied", send(S, "s", "miss0001", (() => { const x = R(); delete x.note; return x; })()), "deny");
  await check("reports: extra field (email) denied", send(S, "s", "mail0001", R({ email: "s@ds.study.iitm.ac.in" })), "deny");
  await check("reports: a subject added later allowed", send(S, "s", "subj0001", R({ subject: "dbms" })));
  for (const [i, subject] of ["", "MLT", "<img src=x>", "a".repeat(40), 7].entries()) await check("reports: subject " + JSON.stringify(subject).slice(0, 14) + " denied", send(S, "s", "subj001" + i, R({ subject })), "deny");
  await check("reports: unknown reason denied", send(S, "s", "reas0001", R({ reason: "<img src=x>" })), "deny");
  await check("reports: note of 1001 chars denied", send(S, "s", "note0001", R({ note: "x".repeat(1001) })), "deny");
  await check("reports: timestamp as a map denied", send(S, "s", "time0001", R({ timestamp: { a: 1 } })), "deny");
  await check("reports: rid of 41 chars denied", send(S, "s", "ridd0001", R({ rid: "x".repeat(41) })), "deny");
  await check("reports: owner reads", getDoc(doc(own, "reports", "rep00001")));
  await check("reports: owner lists", getDocs(collection(own, "reports")));
  await check("reports: owner deletes", deleteDoc(doc(own, "reports", "rep00002")));
  await check("reports: owner cannot edit a report", setDoc(doc(own, "reports", "rep00001"), R({ note: "edited" })), "deny");

  await env.cleanup();
  console.log(bad.length ? "\nFAILED " + bad.length + " of " + (pass + bad.length) + ":\n - " + bad.join("\n - ") : "progress and reports rules: all " + pass + " checks passed");
  process.exit(bad.length ? 1 : 0);
})().catch(e => { console.error(e); process.exit(1); });
