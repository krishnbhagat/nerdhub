import test from "node:test";
import assert from "node:assert/strict";
import fs from "node:fs";
import path from "node:path";
import vm from "node:vm";
import { fileURLToPath } from "node:url";

const __dirname = path.dirname(fileURLToPath(import.meta.url));
const SRC = fs.readFileSync(path.join(__dirname, "../../shared/progress-transfer.js"), "utf8");

function makeStorage(initial = {}) {
  const map = new Map(Object.entries(initial));
  return {
    get length() { return map.size; },
    key(i) { return Array.from(map.keys())[i] ?? null; },
    getItem(k) { return map.has(k) ? map.get(k) : null; },
    setItem(k, v) { map.set(k, String(v)); },
    removeItem(k) { map.delete(k); },
    dump() { return Object.fromEntries(map.entries()); },
  };
}

function loadTransfer(initial = {}) {
  const localStorage = makeStorage(initial);
  const ctx = { localStorage, location: { origin: "https://krishnbhagat.dev", search: "" } };
  ctx.window = ctx;
  vm.runInNewContext(SRC, ctx);
  return { api: ctx.NHProgressTransfer, localStorage };
}

test("round-trips all learner progress keys and excludes secrets/auth-bound keys", () => {
  const source = loadTransfer({
    "nerdhub:mlf:v1": '{"ans":{"et:1":{"ok":true,"t":1}}}',
    "nerdhub:mlt:v1": '{"ans":{"et:2":{"ok":false,"t":2}}}',
    "nerdhub:java:v1": '{"ans":{"q2:3":{"ok":true,"t":3}}}',
    "nerdhub:mad1:v1": '{"ans":{"q2:4":{"ok":true,"t":4}}}',
    "nerdhub:oppe:pdsa:v1": '{"work":{"nh-pdsa-s01-q1":{"code":"print(1)"}}}',
    "nerdhub:oppe:video-language": "en",
    "nerdhub:videoLang": "hinglish",
    "nerdhub:visit:mlt": '{"hash":"#t-knn","at":5}',
    "nerdhub:mlf:reports": "[]",
    "pdsa-q2-v1": '{"ans":{"123456789":{"ok":true,"t":6}}}',
    "pdsa-q2-pendingReports": "[]",
    "mltq2.v1": '{"topics":{"knn":{"pyq":{"q1":{"status":"correct","when":7}}}}}',
    "mltq.last": '{"topic":"knn","sec":"sec-orient","at":8}',
    "mltq.examdate": "2026-12-31",
    "mltq.plan": '{"day:knn":1}',
    "mltq.plan.tab": "day",
    "mltq.fc": '{"c1":{"b":2}}',
    "mltq.tags": "1",
    "mltq.quick": "1",
    "mltq.solview": "split",
    "mltq.bigpic": "false",
    "mltq.lessonrail": "true",
    "mltq.rail": "0",
    "mltq.ref": '{"r1":3}',
    "nh:analytics:off": "1",
    "nh:fp:inv": '{"code":"ABCD2345"}',
    "nh_subject_guide_seen_v1": "1",
    // Must be EXCLUDED:
    "kb_ai_config_v1": '{"apiKey":"sk-secret"}',
    "firebase:authUser:abc": '{"uid":"u1"}',
    "nh:analytics:uid": "u1",
    "nh:fp:v1": '{"inviteCode":"ABCD2345"}',
    "nerdhub:mlf:sync-uid": "u1",
    "nerdhub:mlt:sync-uid": "u1",
    "nerdhub:mlt:et-sync-uid": "u1",
    "nerdhub:mlf:sync-wipe": "u1",
    "unrelated": "ignore",
  });

  const exported = source.api.exportAll();
  assert.equal(exported.format, "nerdhub-progress-export");
  assert.equal(exported.schema, 1);
  assert.equal(exported.keyCount, 27);
  assert.ok("mltq2.v1" in exported.localStorage);
  assert.ok("mltq.last" in exported.localStorage);
  assert.ok("pdsa-q2-pendingReports" in exported.localStorage);
  assert.ok(!("kb_ai_config_v1" in exported.localStorage));
  assert.ok(!("firebase:authUser:abc" in exported.localStorage));
  assert.ok(!("nh:analytics:uid" in exported.localStorage));
  assert.ok(!("nh:fp:v1" in exported.localStorage));
  assert.ok(!("nerdhub:mlf:sync-uid" in exported.localStorage));
  assert.ok(!("nerdhub:mlt:et-sync-uid" in exported.localStorage));
  assert.ok(!("nerdhub:mlf:sync-wipe" in exported.localStorage));

  const target = loadTransfer({});
  const injected = JSON.parse(JSON.stringify(exported));
  injected.localStorage["kb_ai_config_v1"] = '{"apiKey":"evil"}';
  injected.localStorage["nerdhub:mlf:sync-wipe"] = "victim";
  injected.localStorage["__proto__"] = "pollute";
  injected.localStorage["mltq.tags"] = 123;

  const res = target.api.importPayload(injected);
  assert.equal(res.imported, 26); // mltq.tags dropped because non-string
  const dumped = target.localStorage.dump();
  assert.equal(dumped["mltq2.v1"], exported.localStorage["mltq2.v1"]);
  assert.equal(dumped["nerdhub:oppe:pdsa:v1"], exported.localStorage["nerdhub:oppe:pdsa:v1"]);
  assert.ok(!("kb_ai_config_v1" in dumped));
  assert.ok(!("nerdhub:mlf:sync-wipe" in dumped));
});

test("rejects malformed payloads", () => {
  const { api } = loadTransfer();
  assert.throws(() => api.importPayload(null));
  assert.throws(() => api.importPayload({ format: "wrong", schema: 1, localStorage: {} }));
  assert.throws(() => api.importPayload({ format: "nerdhub-progress-export", schema: 2, localStorage: {} }));
  assert.throws(() => api.importPayload({ format: "nerdhub-progress-export", schema: 1, localStorage: [] }));
});
