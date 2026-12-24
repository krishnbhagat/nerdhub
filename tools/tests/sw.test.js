"use strict";
/* sw.js run in a stand-in worker scope: the page answered from the saved copy when the network is slow (3.5 s in the real
 * file, shortened here), and the "save" message that the Save for offline button sends, with its progress on a port. */
const test = require("node:test");
const assert = require("node:assert/strict");
const fs = require("node:fs");
const path = require("node:path");
const vm = require("node:vm");

const SOURCE = fs.readFileSync(path.resolve(__dirname, "../../sw.js"), "utf8");
const ORIGIN = "https://nerdhub.tech";
const later = (ms, fn) => new Promise((res, rej) => setTimeout(() => { try { res(fn()); } catch (e) { rej(e); } }, ms));
const reply = (body, o) => Object.assign({ body, status: 200, type: "basic", redirected: false, headers: { get: () => "text/javascript" }, clone() { return Object.assign({}, this); } }, o);

/** the worker, its saved files (a Map), and a fetch that answers per URL: a function (returning a reply, or a promise) or a reply */
function worker(net) {
  const handlers = {}, store = new Map(), fetched = [];
  const cache = { put: (k, r) => { store.set(String(k), r); return Promise.resolve(); }, match: k => Promise.resolve(store.get(String(k))), addAll: () => Promise.resolve(), keys: () => Promise.resolve([]) };
  const box = {
    self: { addEventListener: (t, f) => { handlers[t] = f; }, location: { origin: ORIGIN }, skipWaiting() {}, clients: { claim() {} } },
    caches: { open: () => Promise.resolve(cache), keys: () => Promise.resolve([]), delete: () => Promise.resolve(true) },
    fetch: req => { const url = typeof req === "string" ? req : req.url; fetched.push(url); const h = net[url]; return h === undefined ? Promise.reject(new Error("offline")) : Promise.resolve(typeof h === "function" ? h() : h); },
    Request: class { constructor(u) { this.url = u; } }, Response: class { constructor(b, o) { this.body = b; this.status = (o && o.status) || 200; } },
    URL, setTimeout, clearTimeout, console
  };
  vm.runInNewContext(SOURCE, box);
  box.NAV_WAIT = 40;   /* the real wait is 3500 */
  /** a navigation to `url`: what the page gets, and what is still being kept after the answer */
  async function navigate(url) {
    const pending = [];
    let answer;
    handlers.fetch({ request: { method: "GET", url, mode: "navigate", headers: { has: () => false } }, respondWith: p => { answer = Promise.resolve(p); }, waitUntil: p => pending.push(p) });
    const got = await answer;
    return { got, settle: () => Promise.all(pending) };
  }
  /** a "save" message; resolves with what came back on the port */
  async function save(urls) {
    const heard = [];
    let finish;
    const done = new Promise(r => { finish = r; });
    const port = { postMessage: m => { heard.push(m); if (m.type === "done") finish(); } };
    const pending = [];
    handlers.message({ data: { type: "save", urls }, ports: [port], waitUntil: p => pending.push(p) });
    await Promise.all(pending); await done;
    return heard;
  }
  /** the message pwa.js sends on a first visit: no port, so nothing to hear; resolves when the worker has finished */
  async function saveQuietly(urls) {
    const pending = [];
    handlers.message({ data: { type: "save", urls }, waitUntil: p => pending.push(p) });
    await Promise.all(pending);
  }
  return { navigate, save, saveQuietly, store, fetched, VERSION: box.VERSION };
}
const PAGE = ORIGIN + "/mlt/endterm/";

test("the network answers in time: the page is the network's, and it is kept for next time", async () => {
  const w = worker({ [PAGE]: reply("fresh") });
  const r = await w.navigate(PAGE);
  assert.equal(r.got.body, "fresh");
  await r.settle();
  assert.equal(w.store.get(PAGE).body, "fresh");
});
test("the network is slow and there is a saved copy: the copy is shown at once, and the late answer refreshes it", async () => {
  const w = worker({ [PAGE]: () => later(300, () => reply("late")) });
  w.store.set(PAGE, reply("saved"));
  const t0 = Date.now(), r = await w.navigate(PAGE);
  assert.equal(r.got.body, "saved");
  assert.ok(Date.now() - t0 < 200, "answered after about the wait, not after the network: " + (Date.now() - t0) + "ms");
  await r.settle();
  assert.equal(w.store.get(PAGE).body, "late", "the next visit gets the new page");
});
test("the network is slow and nothing is saved: it waits for the network (there is nothing better to show)", async () => {
  const w = worker({ [PAGE]: () => later(150, () => reply("only copy")) });
  const r = await w.navigate(PAGE);
  assert.equal(r.got.body, "only copy");
});
test("slow and then failing, with a saved copy, still shows the copy; with none, the offline page", async () => {
  const w = worker({ [PAGE]: () => later(150, () => { throw new Error("reset"); }) });
  w.store.set(PAGE, reply("saved"));
  const r = await w.navigate(PAGE);
  assert.equal(r.got.body, "saved");
  await r.settle();
  const none = worker({ [PAGE]: () => later(150, () => { throw new Error("reset"); }) });
  const o = await none.navigate(PAGE);
  assert.equal(o.got.status, 503);
  assert.match(o.got.body, /Not saved for offline yet/);
});
test("offline at once: the copy, or the offline page", async () => {
  const w = worker({});
  w.store.set(PAGE, reply("saved"));
  assert.equal((await w.navigate(PAGE)).got.body, "saved");
  assert.equal((await worker({}).navigate(PAGE)).got.status, 503);
});
test("a redirect or an error page is never kept in place of the real page", async () => {
  const w = worker({ [PAGE]: reply("moved", { redirected: true }) });
  w.store.set(PAGE, reply("saved"));
  const r = await w.navigate(PAGE);
  await r.settle();
  assert.equal(w.store.get(PAGE).body, "saved");
});

test("save: each file is fetched and kept, progress is reported on the port, and the last message says how it went", async () => {
  const A = ORIGIN + "/mlf/a.js", B = ORIGIN + "/mlf/b.js", C = ORIGIN + "/mlf/c.js", D = ORIGIN + "/mlf/d.js";
  const w = worker({ [A]: reply("a"), [B]: reply("b"), [C]: reply("nope", { status: 404 }) });   /* d: offline */
  w.store.set(B, reply("already"));
  const heard = await w.save([A, B, C, D, A + "#again", ORIGIN + "/elsewhere/x.js", ORIGIN + "/cdn-cgi/rum", ORIGIN + "/e/static/array.js", ORIGIN + "/__/auth/iframe", "https://other.test/x.js", B]);
  assert.deepEqual(heard.map(m => m.type), ["progress", "progress", "progress", "progress", "done"]);
  assert.deepEqual(heard.map(m => m.done), [1, 2, 2, 2, 2]);
  assert.deepEqual(JSON.parse(JSON.stringify(heard[4])), { type: "done", done: 2, total: 4, failed: 2 }, "the same file twice and excluded/other paths are not counted");
  assert.equal(w.store.get(A).body, "a");
  assert.equal(w.store.get(B).body, "already", "a file already saved is not fetched again");
  assert.ok(!w.fetched.includes(B));
  assert.ok(!w.store.has(C), "a 404 is not kept");
});
test("save without a port (the first-visit message from pwa.js) still saves, and says nothing to anyone", async () => {
  const A = ORIGIN + "/mlf/a.js", w = worker({ [A]: reply("a") });
  await w.saveQuietly([A, "not a list entry"]);
  assert.equal(w.store.get(A).body, "a");
  await w.saveQuietly("nonsense");   /* a message that is not a list of files is ignored */
  assert.equal(w.store.size, 1);
});
test("the worker still names its version and keeps the 300 file limit per message", async () => {
  const w = worker({});
  assert.match(w.VERSION, /^nerdhub-v\d+$/);
  const urls = Array.from({ length: 350 }, (_, i) => ORIGIN + "/mlf/f" + i + ".js");
  const heard = await w.save(urls);
  assert.equal(heard[heard.length - 1].total, 300);
});

const typed = (body, type) => reply(body, { headers: { get: () => type } });
test("an HTML reply is never saved or served as a script, style, data file, font or image", async () => {
  for (const [file, type] of [["a.js", "text/javascript"], ["a.css", "text/css"], ["a.json", "application/json"], ["a.woff2", "font/woff2"], ["a.png", "image/png"]]) {
    const url = ORIGIN + "/mlf/" + file, html = typed("<html>", "text/html; charset=utf-8");
    const w = worker({ [url]: typed("good", type) });
    w.store.set(url, html);
    const heard = await w.save([url]);
    assert.equal(w.store.get(url).body, "good", file + ": the poisoned copy is replaced");
    assert.equal(heard[heard.length - 1].failed, 0);
    const bad = worker({ [url]: html });
    const failed = await bad.save([url]);
    assert.ok(!bad.store.has(url), file + ": HTML is not saved");
    assert.equal(failed[failed.length - 1].failed, 1);
  }
});

test("an update fetches the new engine bundles that the saved pages now name, and the later chunks a student already had", async () => {
  const APP = ORIGIN + "/assets/app/", old = "0".repeat(12), now = "a".repeat(12), handlers = {}, stores = new Map();
  const name = (n, h, x) => APP + n + "." + h + "." + (x || "js");
  const html = h => ["engine", "mlt-endterm"].map(n => '<script src="../../assets/app/' + n + "." + h + '.js"></script>').join("") + '<link rel="stylesheet" href="../../assets/app/engine.' + h + '.css">';
  const file = (body, type) => reply(body, { headers: { get: () => type }, text: () => Promise.resolve(body) });
  const js = b => file(b, "text/javascript");
  const live = {
    [PAGE]: file(html(now), "text/html"), [name("engine", now)]: js('f={"a":"topic.' + now + '.js","b":"more.' + now + '.js"}'), [name("engine", now, "css")]: file("css", "text/css"),
    [name("mlt-endterm", now)]: js("entry"), [name("topic", now)]: js("topic"), [name("more", now)]: js("more")
  };
  const open = n => {
    if (!stores.has(n)) stores.set(n, new Map());
    const m = stores.get(n);
    return Promise.resolve({ put: (k, r) => { m.set(new URL(String(k), ORIGIN).href, r); return Promise.resolve(); }, match: k => Promise.resolve(m.get(new URL(typeof k === "string" ? k : k.url, ORIGIN).href)), keys: () => Promise.resolve([...m.keys()].map(url => ({ url }))) });
  };
  const before = await open("nerdhub-v1");
  for (const [k, r] of [[PAGE, file(html(old), "text/html")], [name("engine", old), js("old")], [name("engine", old, "css"), file("old", "text/css")], [name("mlt-endterm", old), js("old")], [name("topic", old), js("old")]]) await before.put(k, r);
  const box = {
    self: { addEventListener: (t, f) => { handlers[t] = f; }, location: { origin: ORIGIN }, skipWaiting() {}, clients: { claim() {} } },
    caches: { open, keys: () => Promise.resolve([...stores.keys()]), delete: n => Promise.resolve(stores.delete(n)) },
    fetch: async req => { const url = new URL(typeof req === "string" ? req : req.url, ORIGIN).href; return live[url] || (url.startsWith(APP) ? file("no", "text/html") && reply("no", { status: 404, ok: false }) : Object.assign(file("x", ""), { ok: true })); },
    Request: class { constructor(u) { this.url = u; } }, Response: class {}, URL, Promise, setTimeout, clearTimeout, console
  };
  vm.runInNewContext(SOURCE + "\nPRECACHE = [];", box);
  const pending = [];
  handlers.install({ waitUntil: p => pending.push(p) });
  await Promise.all(pending);
  const kept = [...stores.get(box.VERSION).keys()].filter(k => k.startsWith(APP)).map(k => k.slice(APP.length)).sort();
  assert.deepEqual(kept, ["engine." + now + ".css", "engine." + now + ".js", "mlt-endterm." + now + ".js", "topic." + now + ".js"], "more.js was never opened here, so it is not fetched");
});
