#!/usr/bin/env node
/* Founding Pass rules (the "Founding Pass" part of /firestore.rules) against the Firestore emulator: every allowed path and every denial.
 * The payloads come from nerdhub/shared/founding-pass.js (newUserDoc, allocatePlan, genCode), so the page and the rules are tested together.
 *
 * Needs Java 21+. The npm packages are pinned in tools/rules-test/. Both rules suites run with:
 *   cd tools/rules-test && npm ci && npm test
 * Stage 1:  NH_RULES=../../docs/firestore.rules.stage1 npm test   fails one check here by design (98 of 99), so npm test
 *           stops before the progress and reports suite.                                                                        */
"use strict";
const fs = require("fs"), path = require("path"), crypto = require("crypto"), { createRequire } = require("module");
const DEPS = process.env.NH_RULES_DEPS || path.resolve(__dirname, "../tools/rules-test");
const req = createRequire(path.join(DEPS, "x.js"));
const { initializeTestEnvironment, assertSucceeds, assertFails } = req("@firebase/rules-unit-testing");
const F = req("firebase/firestore");
const { doc, getDoc, getDocs, collection, setDoc, updateDoc, deleteDoc, writeBatch, runTransaction, serverTimestamp, Timestamp, increment } = F;
/* shared/ holds browser scripts under "type": "module", so require() gives an empty object: run the file and take what it exports */
const P = (m => { require("vm").runInThisContext("(function(module){" + require("fs").readFileSync(require("path").join(__dirname, "../shared/founding-pass.js"), "utf8") + "\n})")(m); return m.exports; })({ exports: {} });
const RULES = path.resolve(process.env.NH_RULES || path.join(__dirname, "../firestore.rules"));   /* NH_RULES=docs/firestore.rules.stage1 tests stage 1 */
const rand = n => crypto.randomBytes(n);
const OWNER = "krishnbhagat01@gmail.com";

let pass = 0; const bad = [];
async function check(name, p, want) {
  try { await (want === "deny" ? assertFails(p) : assertSucceeds(p)); pass++; }
  catch (e) { bad.push(name + " (" + (e.message || e).toString().split("\n")[0] + ")"); }
}
const mail = (n, d) => n + "@" + (d || "ds.study.iitm.ac.in");

(async () => {
  const env = await initializeTestEnvironment({ projectId: "demo-nh", firestore: { rules: fs.readFileSync(RULES, "utf8") } });
  const as = (uid, email, verified) => env.authenticatedContext(uid, { email: email, email_verified: verified !== false }).firestore();
  const iit = uid => as(uid, mail(uid));
  const reset = () => env.clearFirestore();
  const rules = fn => { let out; return env.withSecurityRulesDisabled(async c => { out = await fn(c.firestore()); }).then(() => out); };   /* it does not return the callback's value itself */
  /* an account written straight into the database, as it would be after earlier use */
  const seed = (uid, over) => rules(async db => {
    const code = P.genCode(rand);
    await setDoc(doc(db, "invite_codes", code), { ownerUid: uid });
    await setDoc(doc(db, "founding_users", uid), Object.assign(P.newUserDoc(code, false, new Date()), over || {}, { inviteCode: code }));
    return code;
  }).then(() => rules(db => getDoc(doc(db, "founding_users", uid))).then(s => s.data().inviteCode));
  const codeOf = (uid) => rules(db => getDoc(doc(db, "founding_users", uid))).then(s => s.data().inviteCode);
  const get = (uid, coll) => rules(db => getDoc(doc(db, coll || "founding_users", uid))).then(s => s.exists() ? s.data() : null);

  /* As on the page (founding-pass.js create / lateClaim): the referrer gets increment(1) without their record being read;
   * when the rules refuse it (referrer at 25) the claim is sent once more without the +1. */
  const retryNoBump = run => run(true).catch(e => { if (e && e.code === "permission-denied") return run(false); throw e; });
  /* the page's own sign-in transaction (new account, with or without an invite) */
  function join(db, uid, invCode) {
    return retryNoBump(bump => runTransaction(db, async tx => {
      let code; for (;;) { code = P.genCode(rand); if (!(await tx.get(doc(db, "invite_codes", code))).exists()) break; }
      let A = null;
      if (invCode) { const is = await tx.get(doc(db, "invite_codes", invCode)); if (is.exists() && is.data().ownerUid !== uid) A = is.data().ownerUid; }
      tx.set(doc(db, "invite_codes", code), { ownerUid: uid });
      tx.set(doc(db, "founding_users", uid), P.newUserDoc(code, !!A, serverTimestamp()));
      if (A) {
        tx.set(doc(db, "welcome_claims", uid), { code: invCode, referrerUid: A, at: serverTimestamp(), v: 2 });
        if (bump) tx.update(doc(db, "founding_users", A), { passesEarned: increment(1) });
      }
    }));
  }
  /* the page's late claim for an account that signed in earlier without an invite */
  function late(db, uid, invCode) {
    return retryNoBump(bump => runTransaction(db, async tx => {
      const md = (await tx.get(doc(db, "founding_users", uid))).data();
      const is = await tx.get(doc(db, "invite_codes", invCode)); const A = is.data().ownerUid, upd = { welcomeClaimed: true };
      if ((md.passesEarned || 0) < 25) upd.passesEarned = md.passesEarned + 1;
      tx.update(doc(db, "founding_users", uid), upd);
      tx.set(doc(db, "welcome_claims", uid), { code: invCode, referrerUid: A, at: serverTimestamp(), v: 2 });
      if (bump) tx.update(doc(db, "founding_users", A), { passesEarned: increment(1) });
    }));
  }
  /* the page's "use a pass" transaction */
  function use(db, uid, sub, month) {
    return runTransaction(db, async tx => {
      const d = (await tx.get(doc(db, "founding_users", uid))).data(), plan = P.allocatePlan(d, sub, month || P.utcMonth());
      if (!plan) throw new Error("no pass");
      tx.update(doc(db, "founding_users", uid), plan);
    });
  }
  const month = P.utcMonth();

  /* ===== organic sign-up ===== */
  await reset();
  await check("organic sign-up", join(iit("a1"), "a1"));
  let d = await get("a1"); await check("organic account has code, 0 passes", Promise.resolve(d && P.CODE_RE.test(d.inviteCode) && d.passesEarned === 0 && d.welcomeClaimed === false ? 1 : Promise.reject(new Error(JSON.stringify(d)))));
  await check("same account cannot create again", join(iit("a1"), "a1"), "deny");
  await check("gmail account cannot sign up", join(as("g1", "g1@gmail.com"), "g1"), "deny");
  await check("unverified IITM email cannot sign up", join(as("u1", mail("u1"), false), "u1"), "deny");
  await check("iitm.ac.in (no study) cannot sign up", join(as("u2", "u2@iitm.ac.in"), "u2"), "deny");
  await check("lookalike domain cannot sign up", join(as("u3", "u3@ds.study.iitm.ac.in.evil.com"), "u3"), "deny");
  await check("second-level lookalike cannot sign up", join(as("u4", "u4@xds.study.iitm.ac.in"), "u4"), "deny");
  await check("study.iitm.ac.in allowed", join(as("u5", "u5@study.iitm.ac.in"), "u5"));
  await check("es.study.iitm.ac.in allowed", join(as("u6", "u6@es.study.iitm.ac.in"), "u6"));
  await check("upper-case email allowed", join(as("u7", "U7@DS.STUDY.IITM.AC.IN"), "u7"));

  /* hand-made bad creates */
  const mk = (uid, over, noInvite) => { const db = iit(uid), b = writeBatch(db), code = P.genCode(rand), x = Object.assign(P.newUserDoc(code, false, serverTimestamp()), over || {}); if (!noInvite) b.set(doc(db, "invite_codes", x.inviteCode), { ownerUid: uid }); b.set(doc(db, "founding_users", uid), x); return b.commit(); };
  await check("free passes at sign-up denied", mk("x1", { passesEarned: 5 }), "deny");
  await check("welcomeClaimed with no claim record denied", mk("x2", { welcomeClaimed: true, passesEarned: 1 }), "deny");
  await check("extra field denied", mk("x3", { isAdmin: true }), "deny");
  await check("allAccessPasses at sign-up denied", mk("x4", { allAccessPasses: 1 }), "deny");
  await check("client-set createdAt denied", mk("x5", { createdAt: Timestamp.fromDate(new Date("2020-01-01")) }), "deny");
  await check("code with look-alike letters denied", mk("x6", { inviteCode: "ABCDEFGO" }), "deny");
  await check("account with no invite_codes record denied", mk("x7", {}, true), "deny");
  await check("code record owned by someone else denied", (async () => { const db = iit("x8"), b = writeBatch(db), c = P.genCode(rand); b.set(doc(db, "invite_codes", c), { ownerUid: "someone" }); b.set(doc(db, "founding_users", "x8"), P.newUserDoc(c, false, serverTimestamp())); return b.commit(); })(), "deny");
  await check("second invite code for an existing account denied", setDoc(doc(iit("a1"), "invite_codes", P.genCode(rand)), { ownerUid: "a1" }), "deny");
  await check("invite code cannot be changed", updateDoc(doc(iit("a1"), "invite_codes", await codeOf("a1")), { ownerUid: "a1" }), "deny");
  await check("invite code cannot be deleted", deleteDoc(doc(iit("a1"), "invite_codes", await codeOf("a1"))), "deny");
  await check("founding record cannot be deleted by the user", deleteDoc(doc(iit("a1"), "founding_users", "a1")), "deny");

  /* ===== invite claim, referrer under the cap ===== */
  await reset();
  await seed("A", { passesEarned: 3 });
  const ca = await codeOf("A");
  await check("claim with A's code", join(iit("B"), "B", ca));
  d = await get("B"); await check("B has 1 pass and a claim", Promise.resolve(d.passesEarned === 1 && d.welcomeClaimed === true && (await get("B", "welcome_claims")) ? 1 : Promise.reject(new Error(JSON.stringify(d)))));
  d = await get("A"); await check("A got +1", Promise.resolve(d.passesEarned === 4 ? 1 : Promise.reject(new Error("A " + d.passesEarned))));
  await check("claim without bumping A denied", (async () => { const db = iit("C"), b = writeBatch(db), c = P.genCode(rand); b.set(doc(db, "invite_codes", c), { ownerUid: "C" }); b.set(doc(db, "founding_users", "C"), P.newUserDoc(c, true, serverTimestamp())); b.set(doc(db, "welcome_claims", "C"), { code: ca, referrerUid: "A", at: serverTimestamp() }); return b.commit(); })(), "deny");
  await check("claim bumping A by 2 denied", (async () => { const db = iit("C"), b = writeBatch(db), c = P.genCode(rand); b.set(doc(db, "invite_codes", c), { ownerUid: "C" }); b.set(doc(db, "founding_users", "C"), P.newUserDoc(c, true, serverTimestamp())); b.set(doc(db, "welcome_claims", "C"), { code: ca, referrerUid: "A", at: serverTimestamp() }); b.update(doc(db, "founding_users", "A"), { passesEarned: 6 }); return b.commit(); })(), "deny");
  await check("claim naming a different referrer than the code's owner denied", (async () => { const db = iit("C"), b = writeBatch(db), c = P.genCode(rand); b.set(doc(db, "invite_codes", c), { ownerUid: "C" }); b.set(doc(db, "founding_users", "C"), P.newUserDoc(c, true, serverTimestamp())); b.set(doc(db, "welcome_claims", "C"), { code: ca, referrerUid: "B", at: serverTimestamp() }); b.update(doc(db, "founding_users", "B"), { passesEarned: 2 }); return b.commit(); })(), "deny");
  await check("claim with a code that does not exist denied", (async () => { const db = iit("C"), b = writeBatch(db), c = P.genCode(rand); b.set(doc(db, "invite_codes", c), { ownerUid: "C" }); b.set(doc(db, "founding_users", "C"), P.newUserDoc(c, true, serverTimestamp())); b.set(doc(db, "welcome_claims", "C"), { code: "ZZZZZZZZ", referrerUid: "A", at: serverTimestamp() }); b.update(doc(db, "founding_users", "A"), { passesEarned: 5 }); return b.commit(); })(), "deny");
  await check("bumping A with no claim denied", updateDoc(doc(iit("C"), "founding_users", "A"), { passesEarned: 5 }), "deny");
  await check("writing your own passes up denied", updateDoc(doc(iit("B"), "founding_users", "B"), { passesEarned: 20 }), "deny");
  await check("B cannot claim twice (second claim record)", setDoc(doc(iit("B"), "welcome_claims", "B"), { code: ca, referrerUid: "A", at: serverTimestamp() }), "deny");
  await check("B cannot late-claim again", late(iit("B"), "B", ca), "deny");
  await check("welcome claim cannot be deleted", deleteDoc(doc(iit("B"), "welcome_claims", "B")), "deny");

  /* ===== referrer already at 25 ===== */
  await reset();
  await seed("A25", { passesEarned: 25 });
  const c25 = await codeOf("A25");
  await check("claim when referrer is at 25", join(iit("B25"), "B25", c25));
  d = await get("A25"); await check("A stays at 25", Promise.resolve(d.passesEarned === 25 ? 1 : Promise.reject(new Error("A " + d.passesEarned))));
  d = await get("B25"); await check("B still gets +1", Promise.resolve(d.passesEarned === 1 ? 1 : Promise.reject(new Error("B " + d.passesEarned))));
  await check("A cannot go to 26", updateDoc(doc(iit("Z"), "founding_users", "A25"), { passesEarned: 26 }), "deny");
  await check("claim that pushes A to 26 denied", (async () => { const db = iit("Q"), b = writeBatch(db), c = P.genCode(rand); b.set(doc(db, "invite_codes", c), { ownerUid: "Q" }); b.set(doc(db, "founding_users", "Q"), P.newUserDoc(c, true, serverTimestamp())); b.set(doc(db, "welcome_claims", "Q"), { code: c25, referrerUid: "A25", at: serverTimestamp() }); b.update(doc(db, "founding_users", "A25"), { passesEarned: 26 }); return b.commit(); })(), "deny");

  /* ===== late claim ===== */
  await reset();
  await seed("L", {}); await seed("R", { passesEarned: 2 });
  const cr = await codeOf("R");
  await check("late claim by an existing account", late(iit("L"), "L", cr));
  d = await get("L"); await check("L +1 and claimed", Promise.resolve(d.passesEarned === 1 && d.welcomeClaimed ? 1 : Promise.reject(new Error(JSON.stringify(d)))));
  d = await get("R"); await check("R +1", Promise.resolve(d.passesEarned === 3 ? 1 : Promise.reject(new Error("R " + d.passesEarned))));
  await seed("L25", { passesEarned: 25 });
  await check("late claim when the claimer is at 25 (stays 25, referrer +1)", late(iit("L25"), "L25", cr));
  d = await get("L25"); await check("L25 stays at 25 and is claimed", Promise.resolve(d.passesEarned === 25 && d.welcomeClaimed ? 1 : Promise.reject(new Error(JSON.stringify(d)))));
  await seed("L2", {});
  await check("late claim of your own code denied", (async () => { const db = iit("L2"), own = await codeOf("L2"), b = writeBatch(db); b.update(doc(db, "founding_users", "L2"), { welcomeClaimed: true, passesEarned: 1 }); b.set(doc(db, "welcome_claims", "L2"), { code: own, referrerUid: "L2", at: serverTimestamp() }); return b.commit(); })(), "deny");
  await check("late claim without welcome record denied", updateDoc(doc(iit("L2"), "founding_users", "L2"), { welcomeClaimed: true, passesEarned: 1 }), "deny");

  /* ===== no A <-> B swaps ===== */
  await reset();
  await seed("SA", {});
  const csa = await codeOf("SA");
  await join(iit("SB"), "SB", csa);                 /* SB claims SA */
  const csb = await codeOf("SB");
  await check("SA claiming SB's code back (swap) denied", late(iit("SA"), "SA", csb), "deny");

  /* ===== using passes ===== */
  await reset();
  await seed("U", { passesEarned: 6 });
  await check("use a pass on mlt", use(iit("U"), "U", "mlt"));
  await check("same subject again (stacked) allowed", use(iit("U"), "U", "mlt"));
  d = await get("U"); await check("stacked count and balance", Promise.resolve(d.subjectPasses.mlt === 2 && d.passesAllocated === 2 && d.allAccessPasses === 0 ? 1 : Promise.reject(new Error(JSON.stringify(d)))));
  await check("2nd different subject, no All-Access yet", use(iit("U"), "U", "pdsa"));
  await check("3rd different subject gives All-Access", use(iit("U"), "U", "mad1"));
  d = await get("U"); await check("allAccessPasses is 1", Promise.resolve(d.allAccessPasses === 1 && d.passesAllocated === 4 ? 1 : Promise.reject(new Error(JSON.stringify(d)))));
  await check("4th different subject adds no All-Access", use(iit("U"), "U", "java"));
  d = await get("U"); await check("still 1 All-Access this month", Promise.resolve(d.allAccessPasses === 1 ? 1 : Promise.reject(new Error(String(d.allAccessPasses)))));
  await check("the 6th pass (last one) can be used", use(iit("U"), "U", "mlf"));
  const raw = (uid, upd) => updateDoc(doc(iit(uid), "founding_users", uid), upd);
  d = await get("U");
  await check("a 7th pass with none left denied", raw("U", P.allocatePlan(Object.assign({}, d, { passesEarned: 7 }), "java", month)), "deny");
  await reset(); await seed("V", { passesEarned: 6 });
  const plan = sub => P.allocatePlan({ passesEarned: 6, passesAllocated: 0, subjectPasses: {}, monthSubjects: {}, allAccessPasses: 0 }, sub, month);
  await check("subject outside the list denied", raw("V", Object.assign(plan("mlt"), { subjectPasses: { zzz: 1 }, lastAllocated: "zzz", monthSubjects: { [month]: { zzz: true } } })), "deny");
  await check("two subjects in one write denied", raw("V", Object.assign(plan("mlt"), { subjectPasses: { mlt: 1, pdsa: 1 }, passesAllocated: 2 })), "deny");
  await check("passesAllocated +2 for one pass denied", raw("V", Object.assign(plan("mlt"), { passesAllocated: 2 })), "deny");
  await check("wrong month key denied", raw("V", Object.assign(plan("mlt"), { monthSubjects: { "2001-01": { mlt: true } } })), "deny");
  await check("claiming All-Access at 1 subject denied", raw("V", Object.assign(plan("mlt"), { allAccessPasses: 1 })), "deny");
  await check("someone else's document denied", updateDoc(doc(iit("W"), "founding_users", "V"), plan("mlt")), "deny");
  await check("honest first pass works", raw("V", plan("mlt")));
  await reset(); await seed("X", { passesEarned: 6, passesAllocated: 2, subjectPasses: { mlt: 1, pdsa: 1 }, monthSubjects: { [month]: { mlt: true, pdsa: true } } });
  const x3 = { passesEarned: 6, passesAllocated: 2, subjectPasses: { mlt: 1, pdsa: 1 }, monthSubjects: { [month]: { mlt: true, pdsa: true } }, allAccessPasses: 0 };
  await check("3rd subject without the All-Access bump denied", raw("X", Object.assign(P.allocatePlan(x3, "mad1", month), { allAccessPasses: 0 })), "deny");
  await check("3rd subject with a double bump denied", raw("X", Object.assign(P.allocatePlan(x3, "mad1", month), { allAccessPasses: 2 })), "deny");
  await check("repeating a subject cannot earn All-Access", raw("X", Object.assign(P.allocatePlan(x3, "mlt", month), { allAccessPasses: 1 })), "deny");
  await check("3rd subject with exactly +1 works", raw("X", P.allocatePlan(x3, "mad1", month)));
  await check("passesAllocated above passesEarned denied", (async () => { await reset(); await seed("Y", { passesEarned: 1, passesAllocated: 1, subjectPasses: { mlt: 1 } }); return raw("Y", P.allocatePlan({ passesEarned: 5, passesAllocated: 1, subjectPasses: { mlt: 1 }, monthSubjects: {}, allAccessPasses: 0 }, "pdsa", month)); })(), "deny");

  /* ===== classmates joining with one code at the same moment ===== */
  async function burst(n, start) {
    await reset(); await seed("H", { passesEarned: start }); const ch = await codeOf("H");
    await Promise.allSettled(Array.from({ length: n }, (_, i) => join(iit("h" + i), "h" + i, ch)));
    let claimed = 0; for (let i = 0; i < n; i++) { const x = await get("h" + i); if (x && x.welcomeClaimed && x.passesEarned === 1) claimed++; }
    return { claimed, earned: (await get("H")).passesEarned };
  }
  const same = (got, want) => Promise.resolve(JSON.stringify(got) === JSON.stringify(want) ? 1 : Promise.reject(new Error(JSON.stringify(got))));
  await check("8 classmates at once: every claim lands, referrer +8", same(await burst(8, 0), { claimed: 8, earned: 8 }));
  await check("3 at once on a referrer at 24: all claimed, referrer stops at 25", same(await burst(3, 24), { claimed: 3, earned: 25 }));
  await check("2 at once on a referrer at 25: both claimed, referrer stays 25", same(await burst(2, 25), { claimed: 2, earned: 25 }));
  await reset(); const cs = await seed("S1", {}); await seed("S2", {}); const cs2 = await codeOf("S2");
  await check("self-referral claim denied", (async () => { const db = iit("S1"), b = writeBatch(db); b.update(doc(db, "founding_users", "S1"), { welcomeClaimed: true, passesEarned: 1 }); b.set(doc(db, "welcome_claims", "S1"), { code: cs, referrerUid: "S1", at: serverTimestamp() }); return b.commit(); })(), "deny");
  await check("increment(2) for the referrer denied", (async () => { const db = iit("S1"), b = writeBatch(db); b.update(doc(db, "founding_users", "S1"), { welcomeClaimed: true, passesEarned: 1 }); b.set(doc(db, "welcome_claims", "S1"), { code: cs2, referrerUid: "S2", at: serverTimestamp() }); b.update(doc(db, "founding_users", "S2"), { passesEarned: increment(2) }); return b.commit(); })(), "deny");
  await check("a late claim works through increment(1)", late(iit("S1"), "S1", cs2));
  await check("the same account cannot claim a second time", late(iit("S1"), "S1", cs2), "deny");
  d = await get("S2"); await check("referrer got exactly +1", same(d.passesEarned, 1));
  /* the version marker on welcome claims: pages from before it send none and must keep working */
  const claimWith = (uid, code, ref, extra) => (async () => { const db = iit(uid), b = writeBatch(db), mine = P.genCode(rand); b.set(doc(db, "invite_codes", mine), { ownerUid: uid }); b.set(doc(db, "founding_users", uid), P.newUserDoc(mine, true, serverTimestamp())); b.set(doc(db, "welcome_claims", uid), Object.assign({ code, referrerUid: ref, at: serverTimestamp() }, extra)); b.update(doc(db, "founding_users", ref), { passesEarned: increment(1) }); return b.commit(); })();
  await check("claim without v (page from before the marker) allowed", claimWith("V0", cs2, "S2", {}));
  await check("claim with v: 2 allowed", claimWith("V2", cs2, "S2", { v: 2 }));
  await check("claim with v: 3 denied", claimWith("V3", cs2, "S2", { v: 3 }), "deny");
  await check("claim with v as a string denied", claimWith("V4", cs2, "S2", { v: "2" }), "deny");

  /* ===== reading ===== */
  await reset();
  await seed("R1", {}); await seed("R2", {});
  const c2 = await codeOf("R2");
  await check("an IITM student cannot get another account's record", getDoc(doc(iit("R1"), "founding_users", "R2")), "deny");
  await check("an IITM student can get their own record", getDoc(doc(iit("R1"), "founding_users", "R1")));
  await check("the owner can get any record", getDoc(doc(as("own", OWNER), "founding_users", "R2")));
  await check("a gmail account cannot", getDoc(doc(as("g", "g@gmail.com"), "founding_users", "R2")), "deny");
  await check("signed-out cannot", getDoc(doc(env.unauthenticatedContext().firestore(), "founding_users", "R2")), "deny");
  await check("listing founding_users denied", getDocs(collection(iit("R1"), "founding_users")), "deny");
  await check("the owner can list founding_users", getDocs(collection(as("own", OWNER), "founding_users")));
  await check("an IITM student can get an invite code", getDoc(doc(iit("R1"), "invite_codes", c2)));
  await check("listing invite_codes denied", getDocs(collection(iit("R1"), "invite_codes")), "deny");
  await check("reading someone else's welcome claim denied", getDoc(doc(iit("R1"), "welcome_claims", "R2")), "deny");
  await check("reading your own welcome claim allowed", getDoc(doc(iit("R1"), "welcome_claims", "R1")));

  /* ===== the rules that were already there still behave ===== */
  await reset();
  const gm = as("gm", "gm@gmail.com");
  await check("existing sync: own users/{uid} write by any verified account", setDoc(doc(gm, "users", "gm"), { state: "{}", updatedAt: 1, email: "gm@gmail.com", epoch: 1 }));
  await check("existing sync: own pdsa doc", setDoc(doc(gm, "pdsa", "gm"), { state: "{}", updatedAt: 1, email: "gm@gmail.com" }));
  await check("existing sync: someone else's doc still denied", getDoc(doc(as("other", "o@gmail.com"), "users", "gm")), "deny");
  await check("existing sync: owner still reads progress", getDoc(doc(as("own", OWNER), "users", "gm")));
  await check("existing reports: signed-in create with the daily counter", (async () => { const b = writeBatch(gm); b.set(doc(gm, "reports", "rep00001"), { subject: "mlt", itemId: "q", route: "#r", timestamp: 1, reason: "Other", note: "x" }); b.set(doc(gm, "report_limits", "gm"), { day: new Date().toISOString().slice(0, 10), n: 1, last: "rep00001" }); return b.commit(); })());
  await check("unknown collection still denied", setDoc(doc(iit("zz"), "stuff", "a"), { a: 1 }), "deny");

  await env.cleanup();
  console.log(bad.length ? "\nFAILED " + bad.length + " of " + (pass + bad.length) + ":\n - " + bad.join("\n - ") : "founding rules: all " + pass + " checks passed");
  process.exit(bad.length ? 1 : 0);
})().catch(e => { console.error(e); process.exit(1); });
