"use strict";
/* Q11 sync gate (docs/ENGINE_V1_SPEC.md section 7, ADR 0002). Runs the REAL legacy MLT code (see legacy_harness.js) on a
 * full-size, real-shaped Quiz 2 store plus End term answers, and checks the three invariants:
 *   1. an End term entry survives a legacy merge round trip, untouched;
 *   2. it does not inflate or break any legacy Quiz 2 counter;
 *   3. the synced state stays under the 900,000-character rule.
 * Result as of the first run is in the test names and in the diagnostics (node --test prints them). */
const test = require("node:test");
const assert = require("node:assert/strict");
const fs = require("node:fs");
const path = require("node:path");
const vm = require("node:vm");
const { loadLegacyMlt, extractFunction, MLT, NERDHUB } = require("./legacy_harness.js");
const { buildQuiz2Store, withEtEntries } = require("./realistic_store.js");

const MERGE = require(path.join(MLT, "js/merge.js"));   /* the real legacy merge, loaded as a Node module */
const REPO = path.resolve(NERDHUB, "..");
const src = (...p) => fs.readFileSync(path.join(...p), "utf8");

const L0 = loadLegacyMlt({});
const Q2 = buildQuiz2Store(L0);
const json = JSON.stringify;
const bytes = s => Buffer.byteLength(s, "utf8");
const BUCKETS = ["pyq", "q"];
const PLACEMENTS = ["newTopics", "existingTopics"];
const etKeys = bucketObj => Object.keys(bucketObj).filter(k => k.startsWith("et:"));
/* every End term entry of a state, as {topic, uid, text} */
function etEntries(state, bucket) {
  const out = [];
  Object.keys(state.topics).forEach(t => etKeys(state.topics[t][bucket] || {}).forEach(uid => out.push({ topic: t, uid, text: json(state.topics[t][bucket][uid]) })));
  return out.sort((a, b) => (a.uid < b.uid ? -1 : 1));
}

/* ---------- audit: every place that counts what is inside topics[t].pyq or topics[t].q ---------- */
function sources() {
  const files = fs.readdirSync(path.join(MLT, "js")).filter(f => f.endsWith(".js")).map(f => path.join("mlt/js", f));
  return files.concat(["dashboard.js", "admin/admin.js", "pwa.js", "shared/writing.js", "shared/solve.js", "shared/present.js", "shared/pyq-filters.js", "shared/subject-guide.js"]);
}
/* lines that loop over, or count the keys of, a bucket: Object.keys(x.pyq), or Object.keys(y) where y was set from `.pyq` in the same file */
function aggregateSites(bucket) {
  const sites = [];
  sources().forEach(rel => {
    const text = src(NERDHUB, rel).split("\n");
    const alias = new Set();
    const assign = new RegExp("(?:const|let|var)?\\s*([A-Za-z_$][\\w$]*)\\s*=\\s*[^;=]*\\." + bucket + "\\b(?!\\s*\\[)", "g");
    text.forEach(line => { let m; assign.lastIndex = 0; while ((m = assign.exec(line))) alias.add(m[1]); });
    text.forEach((line, i) => {
      const direct = new RegExp("Object\\.(?:keys|values|entries)\\([^)]*\\." + bucket + "\\b").test(line);
      const viaAlias = Array.from(alias).some(a => new RegExp("Object\\.(?:keys|values|entries)\\(\\s*" + a.replace(/\$/g, "\\$") + "\\s*[),|]").test(line));
      const loop = new RegExp("\\bfor\\s*\\(\\s*(?:const|let|var)\\s+\\w+\\s+in\\s+[^)]*\\." + bucket + "\\b").test(line);
      if (direct || viaAlias || loop) sites.push(rel + ":" + (i + 1));
    });
  });
  return sites;
}

test("audit: the places that count topics[t].pyq are exactly the ones this gate runs; none count topics[t].q", () => {
  /* If this list changes, a counter was added or moved: audit it, add it to counters() below, then update the list. */
  assert.deepEqual(aggregateSites("pyq"), [
    "mlt/js/courses.js:17", "mlt/js/engine.js:505", "mlt/js/home.js:46", "mlt/js/study.js:50", "dashboard.js:59", "admin/admin.js:33"
  ], "pyq aggregate sites changed");
  assert.deepEqual(aggregateSites("q"), [], "something now counts the keys of topics[t].q");
});

/* ---------- counters: each one is the real legacy code, run on a saved store ---------- */
const textOf = h => h.replace(/<svg[\s\S]*?<\/svg>/g, "").replace(/<[^>]+>/g, " ").replace(/\s+/g, " ");
function counters(state) {
  const L = loadLegacyMlt({ state });
  const c = {};
  L.q2ids.forEach(id => { c["topicStats " + id] = json(L.topicStats(id)); c["readiness " + id] = json(L.readiness(id)); });
  const hub = textOf(L.hubHtml());
  c["hub: Quiz 2 PYQs solved"] = (/(\d+) \/ (\d+) PYQs solved(?! across)/.exec(hub) || [])[0];
  c["hub: End-term card PYQs solved"] = (/(\d+) \/ (\d+) PYQs solved across the course/.exec(hub) || [])[0];
  c["hub: sections read"] = (/(\d+) of (\d+) sections read/.exec(hub) || [])[0];
  const homeRaw = L.homeHtml("analysis"), home = textOf(homeRaw);
  c["home: progress block"] = (/Your progress (\d+)\/(\d+) sections read (\d+)\/(\d+) PYQs solved (\d+) PYQs attempted (\d+) in mistake review/.exec(home) || [])[0];
  c["home: per-topic bars"] = (homeRaw.match(/<span class="hbt"><i style="width:\d+%"><\/i><\/span><span class="hbv">[^<]*</g) || []).join("|");
  c["hub card (dashboard.js)"] = json((({ attempted, solved, total }) => ({ attempted, solved, total }))(L.dashboardMlt()));
  const a = L.adminRow(state);
  /* the owner-only table lists a row per topic key it finds: a new key adds an empty row, which is not a count (checked below) */
  const mine = {}; L.q2ids.forEach(id => { mine[id] = a.mtopic[id]; });
  c["admin row"] = json({ done: a.rows[0].done, ok: a.rows[0].ok, byTopic: mine });
  c["admin: extra topic rows are empty"] = json(Object.keys(a.mtopic).filter(k => !L.q2ids.includes(k)).every(k => !a.mtopic[k].tried && !a.mtopic[k].solved && !a.mtopic[k].mis));
  return c;
}
function differences(base, now) {
  return Object.keys(base).filter(k => base[k] !== now[k]).map(k => ({ counter: k, before: base[k], after: now[k] }));
}
const BASE = counters(Q2);

test("baseline: the full Quiz 2 store reads back through the real legacy code (so a difference below is the End term entries)", () => {
  assert.equal(BASE["hub: sections read"], "99 of 113 sections read");
  assert.match(BASE["hub: Quiz 2 PYQs solved"], /^\d+ \/ 161 PYQs solved$/);
  assert.match(BASE["home: progress block"], /^Your progress 99\/99 sections read \d+\/161 PYQs solved \d+ PYQs attempted 300 in mistake review$/);
  Object.keys(BASE).forEach(k => assert.ok(BASE[k] !== undefined, "counter did not run: " + k));
});

/* ---------- invariant 1: survival ---------- */
for (const bucket of BUCKETS) for (const placement of PLACEMENTS) {
  test(`invariant 1 [${bucket} / ${placement}]: End term entries survive the legacy merge, both ways, untouched`, () => {
    const { state: full, entries } = withEtEntries(Q2, { bucket, placement });
    const before = etEntries(full, bucket);
    assert.equal(before.length, entries);
    /* this device has them, the cloud copy does not (an older sync), and the other way round (a cached old page pulling them) */
    const oldCloud = JSON.parse(json(Q2));
    const asLocal = MERGE.mergeStates(JSON.parse(json(full)), oldCloud);
    const asRemote = MERGE.mergeStates(JSON.parse(json(Q2)), JSON.parse(json(full)));
    assert.deepEqual(etEntries(asLocal, bucket), before, "lost or changed when this device holds them");
    assert.deepEqual(etEntries(asRemote, bucket), before, "lost or changed when only the cloud copy holds them");
    /* a second merge changes nothing, and a Quiz 2 answer from the other device is still merged in */
    assert.deepEqual(etEntries(MERGE.mergeStates(asLocal, JSON.parse(json(full))), bucket), before, "not idempotent");
    assert.equal(json(MERGE.mergeStates(asLocal, asLocal).topics), json(asLocal.topics));
  });
}

test("invariant 1: when two devices answered the same End term question, the legacy rule picks one whole record", () => {
  const uid = "et:640653608747";
  const mk = (bucket, a, b) => ({ topics: { t1: bucket === "pyq" ? { pyq: { [uid]: a } } : { q: { [uid]: a } } }, _b: { topics: { t1: bucket === "pyq" ? { pyq: { [uid]: b } } : { q: { [uid]: b } } } } });
  /* pyq bucket: the newer `when` wins, as for Quiz 2 */
  let m = mk("pyq", { status: "wrong", conf: "Sure", when: 100 }, { status: "correct", conf: "Sure", when: 200 });
  assert.equal(MERGE.mergeStates(m, m._b).topics.t1.pyq[uid].status, "correct");
  /* q bucket: the larger `tries` wins; on a tie the local device keeps its own record (documented limit, see the report) */
  m = mk("q", { tries: 2, right: 1, last: 0, when: 100 }, { tries: 1, right: 1, last: 1, when: 900 });
  assert.equal(MERGE.mergeStates(m, m._b).topics.t1.q[uid].tries, 2);
  m = mk("q", { tries: 1, right: 0, last: 0, when: 100 }, { tries: 1, right: 1, last: 1, when: 900 });
  assert.equal(MERGE.mergeStates(m, m._b).topics.t1.q[uid].when, 100, "tie: local wins");
});

test("invariant 1: why the entries sit under topics[t]: a new top-level key is dropped by the legacy merge (ADR 0002)", () => {
  const withV1 = Object.assign(JSON.parse(json(Q2)), { v1: { et: { x: 1 } } });
  assert.equal(MERGE.mergeStates(withV1, JSON.parse(json(Q2))).v1, undefined);
  assert.equal(MERGE.mergeStates(JSON.parse(json(Q2)), withV1).v1, undefined);
});

test("invariant 1: the legacy page's own pull path (merge, then adopt into the live store, then save) keeps them", () => {
  for (const bucket of BUCKETS) {
    const { state: full } = withEtEntries(Q2, { bucket, placement: "existingTopics" });
    const before = etEntries(full, bucket);
    /* a stale page: it holds Quiz 2 progress only, the cloud copy holds End term entries */
    const L = loadLegacyMlt({ state: Q2 });
    const syncSrc = src(MLT, "js/sync.js");
    const code = [/const plain = [^;]+;/.exec(syncSrc)[0], extractFunction(syncSrc, "adopt"), extractFunction(syncSrc, "refill"), "adopt;"].join("\n");
    const adopt = vm.runInNewContext(code, { Object, Array, Map });
    const merged = MERGE.mergeStates(L.Store.s, JSON.parse(json(full)));
    adopt(L.Store.s, merged);
    L.Store.save();
    const saved = JSON.parse(L.storage.getItem("mltq2.v1"));
    assert.deepEqual(etEntries(saved, bucket), before, bucket + ": lost on the pull path");
    /* and what the page would push next still carries them */
    assert.deepEqual(etEntries(JSON.parse(json(L.Store.s)), bucket), before, bucket + ": lost in the push body");
    /* the legacy store key itself is never renamed: it is the same key before and after */
    assert.deepEqual(Object.keys(L.storage._dump()), ["mltq2.v1"]);
  }
});

/* ---------- invariant 3: size ---------- */
function pushBody(state) {
  /* the legacy page sends JSON.stringify(Store.s), and past 850000 characters first cuts the answer log to 2000 events (mlt/js/sync.js push) */
  let body = json(state);
  if (body.length > 850000) body = json(Object.assign({}, state, { events: state.events.slice(-2000) }));
  return body;
}
test("invariant 3: the rule and the legacy trim are what this test assumes (read from the real files)", () => {
  assert.match(src(REPO, "firestore.rules"), /d\.state is string && d\.state\.size\(\) < 900000/);
  const sync = src(MLT, "js/sync.js");
  assert.ok(sync.includes("body.length > 850000") && sync.includes("Store.s.events.slice(-2000)"), "the legacy push trim changed");
});

for (const bucket of BUCKETS) for (const placement of PLACEMENTS) {
  test(`invariant 3 [${bucket} / ${placement}]: all End term entries on a full-size Quiz 2 store stay under 900,000 characters`, t => {
    const { state, entries } = withEtEntries(Q2, { bucket, placement });
    const q2 = pushBody(Q2), both = pushBody(state);
    t.diagnostic(`Quiz 2 alone ${q2.length} chars / ${bytes(q2)} bytes; with ${entries} End term entries ${both.length} chars / ${bytes(both)} bytes (+${both.length - q2.length}); headroom ${900000 - both.length}`);
    assert.ok(both.length < 900000, "state is " + both.length);
    assert.ok(bytes(both) < 900000, "state is " + bytes(both) + " bytes");
    assert.equal(JSON.parse(both).events.length, Q2.events.length, "the legacy trim would have cut the answer log");
  });
}

test("invariant 3: a heavier store (longest labels, 2000 pins, End term entries answered 3 times) still fits", t => {
  const heavy = buildQuiz2Store(L0, { pins: 2000, seed: 5 });
  heavy.mistakes.forEach(m => { m.label = m.label.padEnd(110, "x"); });
  const { state } = withEtEntries(heavy, { bucket: "pyq", placement: "existingTopics" });
  Object.keys(state.topics).forEach(t2 => Object.keys(state.topics[t2].pyq).filter(k => k.startsWith("et:")).forEach(k => { state.topics[t2].pyq[k].resp = "x".repeat(40); state.topics[t2].pyq[k].n = 3; }));
  const body = pushBody(state);
  t.diagnostic(`heavy store ${body.length} chars / ${bytes(body)} bytes`);
  assert.ok(bytes(body) < 900000);
});

/* ---------- invariant 2: counters ---------- */
for (const placement of PLACEMENTS) {
  test(`invariant 2 [q / ${placement}]: End term answers under topics[t].q change no legacy counter`, () => {
    const { state } = withEtEntries(Q2, { bucket: "q", placement });
    assert.deepEqual(differences(BASE, counters(state)), []);
  });
}

/* The spec's literal shape, topics[t].pyq["et:<id>"] with {status, conf, when}, is measured and pinned here. It FAILS invariant 2:
 * the legacy code counts every key of pyq, not only the keys of that topic's own questions. This is why ADR 0002 (amended) puts End
 * term answers under topics[t].q. These tests stay as the record of the failure and fail if the legacy counters ever change. */
const group = c => c.replace(/^(topicStats|readiness) .*/, "$1");
const PINNED = {
  /* new End term topic keys: the per-topic pages are untouched, but the hub's MLT card and the admin table count every topic */
  "pyq/newTopics": ["admin row", "admin: extra topic rows are empty", "hub card (dashboard.js)"],
  /* End term entries under Quiz 2's own topic keys: every counter moves */
  "pyq/existingTopics": ["admin row", "home: per-topic bars", "home: progress block", "hub card (dashboard.js)", "hub: End-term card PYQs solved", "hub: Quiz 2 PYQs solved", "readiness", "topicStats"],
  /* a status that is not "correct" or "wrong" stops the solved counters, but every counter of "attempted" still counts the key */
  "pyqNeutral/newTopics": ["admin row", "admin: extra topic rows are empty"],
  "pyqNeutral/existingTopics": ["admin row", "home: progress block", "topicStats"]
};
for (const [id, expected] of Object.entries(PINNED)) {
  const [bucket, placement] = id.split("/");
  test(`invariant 2 [${id}] FAILS as measured: End term answers under topics[t].pyq move legacy counters`, t => {
    const { state } = withEtEntries(Q2, { bucket, placement });
    const diff = differences(BASE, counters(state));
    t.diagnostic(diff.map(d => `${d.counter}: ${d.before.slice(0, 160)} -> ${d.after.slice(0, 160)}`).join("\n"));
    assert.deepEqual(Array.from(new Set(diff.map(d => group(d.counter)))).sort(), expected);
  });
}
