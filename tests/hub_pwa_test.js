#!/usr/bin/env node
/* The / launcher and the installable offline app, in headless Chrome, served from the repo root as in production.
 * Usage: node tests/hub_pwa_test.js [--shots DIR]     (needs Google Chrome or CHROME=/path; no npm packages) */
"use strict";
const http = require("http"), fs = require("fs"), path = require("path"), os = require("os"), vm = require("vm"), { spawn } = require("child_process");
const HUB = path.resolve(__dirname, ".."), ROOT = HUB;
const SHOTS = process.argv.includes("--shots") ? process.argv[process.argv.indexOf("--shots") + 1] : null;
const CHROME = process.env.CHROME || ["/Applications/Google Chrome.app/Contents/MacOS/Google Chrome", "/usr/bin/google-chrome", "/usr/bin/chromium", "/usr/bin/chromium-browser"].find(p => fs.existsSync(p));
const TYPES = { ".html": "text/html", ".js": "text/javascript", ".css": "text/css", ".svg": "image/svg+xml", ".png": "image/png", ".ico": "image/x-icon", ".woff2": "font/woff2", ".woff": "font/woff", ".ttf": "font/ttf", ".webmanifest": "application/manifest+json" };
const catalog = require("../tools/lib/catalog");
/* the page background as painted: tokens.css may state it in any notation */
const BG = "(function(){var x=document.createElement('canvas').getContext('2d');x.fillStyle=getComputedStyle(document.body).backgroundColor;x.fillRect(0,0,1,1);return [].slice.call(x.getImageData(0,0,1,1).data,0,3).join()})()";
/* the design's two pages, ivory by day and true black at night, as tokens.css sets them: its first block is light, the next dark */
const [light, dark] = [...fs.readFileSync(path.join(__dirname, "../assets/css/tokens.css"), "utf8").matchAll(/--nh-canvas:\s*#([0-9a-f]{6})/g)].map(m => m[1].match(/../g).map(x => parseInt(x, 16)).join(","));
const PAPER = { light, dark };
const SUBJECTS = catalog.legacy.map(e => e.dir);
const destinations = new Map(SUBJECTS.map(s => [s, "/" + s + "/"]));
for (const e of catalog.exams) {
  if (!destinations.has(e.subject)) destinations.set(e.subject, "/" + e.dir + "/");
}
const cardsReady = "document.querySelectorAll('.card').length===" + destinations.size;
const SYNC = /^https:\/\/(www\.gstatic\.com\/firebasejs\/|[\w-]+\.googleapis\.com\/|[\w-]+\.firebaseapp\.com\/)/;
const sleep = ms => new Promise(r => setTimeout(r, ms));
const problems = [], external = [];
let checks = 0, where = "start", strict = true, swVersion = null;
/* the worker's version as released, and the one after it, read from sw.js so a version bump needs no edit here */
const VERSION = fs.readFileSync(path.join(__dirname, "..", "sw.js"), "utf8").match(/var VERSION = "(nerdhub-v(\d+))"/);
const CURRENT = VERSION[1], NEXT = "nerdhub-v" + (Number(VERSION[2]) + 1);
const fail = m => problems.push(where + ": " + m);
const ok = (c, m) => { checks++; if (!c) fail(m); };

function serve(port) {
  return new Promise(res => {
    const sockets = new Set();
    const srv = http.createServer((req, rsp) => {
      let u = decodeURIComponent(req.url.split("?")[0]);
      if (u.endsWith("/")) u += "index.html";
      const f = path.join(ROOT, u);
      if (!f.startsWith(ROOT + path.sep) || !fs.existsSync(f) || fs.statSync(f).isDirectory()) { rsp.writeHead(404); return rsp.end("not found"); }
      rsp.writeHead(200, { "Content-Type": TYPES[path.extname(f)] || "application/octet-stream", "Cache-Control": "no-cache" });
      /* a "new release" of the worker, for the update check */
      if (u === "/sw.js" && swVersion) return rsp.end(fs.readFileSync(f, "utf8").replace(`var VERSION = "${CURRENT}"`, `var VERSION = "${swVersion}"`));
      fs.createReadStream(f).pipe(rsp);
    });
    srv.on("connection", s => { sockets.add(s); s.on("close", () => sockets.delete(s)); });
    srv.stop = () => new Promise(r => { srv.close(r); sockets.forEach(s => s.destroy()); });
    srv.listen(port || 0, "127.0.0.1", () => res(srv));
  });
}
function launch() {
  return new Promise((res, rej) => {
    const dir = fs.mkdtempSync(path.join(os.tmpdir(), "nerdhub-pwa-"));
    const p = spawn(CHROME, ["--headless=new", "--remote-debugging-port=0", "--user-data-dir=" + dir, "--no-first-run", "--no-default-browser-check", "--disable-extensions", "--disable-background-networking", "--hide-scrollbars", "about:blank"]);
    let buf = "";
    p.stderr.on("data", d => { buf += d; const m = buf.match(/DevTools listening on (ws:\/\/\S+)/); if (m) res({ proc: p, ws: m[1], dir }); });
    p.on("exit", c => rej(new Error("chrome exited " + c + "\n" + buf)));
    setTimeout(() => rej(new Error("chrome did not start\n" + buf)), 20000);
  });
}
class CDP {
  constructor(url) { this.id = 0; this.wait = {}; this.handlers = []; this.ws = new WebSocket(url); }
  open() { return new Promise((r, j) => { this.ws.onopen = r; this.ws.onerror = j; this.ws.onmessage = e => this.msg(JSON.parse(e.data)); }); }
  msg(m) { if (m.id && this.wait[m.id]) { const w = this.wait[m.id]; delete this.wait[m.id]; m.error ? w.j(new Error(m.error.message)) : w.r(m.result); } else this.handlers.forEach(h => h(m)); }
  send(method, params, sessionId) { const id = ++this.id; this.ws.send(JSON.stringify({ id, method, params: params || {}, sessionId })); return new Promise((r, j) => { this.wait[id] = { r, j }; }); }
}

/* the number of past questions each site really holds, from its data files */
function bankTotals() {
  const out = {};
  const run = (code, ctx) => vm.runInContext(code, ctx);
  for (const s of ["mlf", "mad1", "java"]) {
    const c = vm.createContext({ APP: {} }); run(fs.readFileSync(path.join(HUB, s, "js/counts.js"), "utf8"), c);
    out[s] = c.APP.counts.exams.q2.pyqs;
  }
  const m = vm.createContext({ window: {} }); run(fs.readFileSync(path.join(HUB, "mlt/js/counts.js"), "utf8"), m);
  out.mlt = Object.values(m.window.COUNTS).reduce((a, t) => a + t.pyqs, 0);
  const P = { topics: {} }, p = vm.createContext({ PDSA: P, window: { PDSA: P } });
  fs.readdirSync(path.join(HUB, "pdsa/js/data")).filter(f => /^topic-/.test(f)).forEach(f => run(fs.readFileSync(path.join(HUB, "pdsa/js/data", f), "utf8"), p));
  const ids = [].concat(...Object.values(P.topics).map(t => t.pyqs.map(q => String(q.id))));
  out.pdsa = ids.length;
  out.pdsaIds = ids;
  out.pdsaOtherNumeric = Object.values(P.topics).some(t => (t.sections || []).some(x => (x.quiz || []).concat(t.practice || [], t.test || []).some(q => q && /^\d{9,}$/.test(String(q.id)) && !ids.includes(String(q.id)))));
  return out;
}

/* progress as each site writes it, with a known answer for every number on the hub */
function seed(now, pdsaIds) {
  const T = min => now - min * 60000;
  const engine = (slug, n, right, pins, extra) => {
    const ans = {}; for (let i = 0; i < n; i++) ans["q2:" + (1000 + i)] = { n: 1, ok: i < right, t: T(5000), pyq: true };
    ans["x:topic:c1"] = { n: 1, ok: true, t: T(5000), pyq: false };   /* a lesson check: not a past question */
    const p = {}; for (let i = 0; i < pins; i++) p["q:" + i] = { on: 1, t: 1 }; p["q:gone"] = { on: 0, t: 2 };
    return Object.assign({ v: 1, ans, pins: p, prefs: {}, savedAt: T(5000) }, extra);
  };
  const pdsaAns = {}; pdsaIds.slice(0, 40).forEach((id, i) => { pdsaAns[id] = { n: 1, ok: i < 30, t: T(300) }; }); pdsaAns["dc-q1"] = { n: 1, ok: false, t: T(300) };
  const mltPyq = {}; for (let i = 0; i < 20; i++) mltPyq["p" + i] = { status: i < 5 ? "correct" : "wrong", when: T(600) };
  mltPyq.seen = { status: "revealed", when: T(600) };
  return {
    "pdsa-q2-v1": { ans: pdsaAns, pins: { "q:a": { on: 1, t: 1 }, "q:b": { on: 1, t: 1 } }, prefs: { last: "topic-heaps" } },
    "mltq2.v1": { topics: { knn: { read: {}, pyq: mltPyq } }, pins: { "q:knn:1": { on: 1, t: 1 } }, events: [], mistakes: [] },
    "mltq.last": { topic: "knn", sec: "sec-1", tt: "k-NN", at: T(600) },
    "nerdhub:mad1:v1": engine("mad1", 16, 16, 0),
    "nerdhub:mlf:v1": engine("mlf", 70, 35, 3),
    /* the most recent one: Resume must go here */
    "nerdhub:java:v1": engine("java", 27, 9, 4, { prefs: { last: "#topic/generics/pyqs" }, savedAt: T(3) })
  };
}
/* attempted, solved */
const WANT = { pdsa: [40, 30], mlt: [20, 5], mad1: [16, 16], mlf: [70, 35], java: [27, 9] };

(async () => {
  if (!CHROME) { console.error("No Chrome found; set CHROME=/path/to/chrome"); process.exit(2); }
  const bank = bankTotals();
  let srv = await serve(); const port = srv.address().port, ORIGIN = "http://127.0.0.1:" + port;
  const ch = await launch(), cdp = new CDP(ch.ws); await cdp.open();
  const { targetId } = await cdp.send("Target.createTarget", { url: "about:blank" });
  const { sessionId: S } = await cdp.send("Target.attachToTarget", { targetId, flatten: true });
  const send = (m, p) => cdp.send(m, p, S);
  cdp.handlers.push(m => {
    if (m.sessionId !== S) return;
    const p = m.params || {};
    if (m.method === "Fetch.requestPaused") {
      const u = p.request.url;
      if (u.startsWith(ORIGIN) || /^(data|blob|about):/.test(u)) send("Fetch.continueRequest", { requestId: p.requestId }).catch(() => {});
      else {
        external.push(u);
        if (strict || !SYNC.test(u)) fail("external request " + u);
        send("Fetch.failRequest", { requestId: p.requestId, errorReason: "InternetDisconnected" }).catch(() => {});
      }
    }
    if (m.method === "Runtime.exceptionThrown") fail("page error " + (p.exceptionDetails.exception && p.exceptionDetails.exception.description || p.exceptionDetails.text));
    /* study pages try optional sign-in; that one blocked request is not their failure */
    if (m.method === "Runtime.consoleAPICalled" && (p.type === "error" || p.type === "assert")) fail("console." + p.type + " " + p.args.map(a => a.value || a.description).join(" "));
    if (m.method === "Log.entryAdded" && p.entry.level === "error" && !(!strict && SYNC.test(p.entry.url || ""))) fail("log error " + p.entry.text + " " + (p.entry.url || ""));
  });
  await send("Fetch.enable", { patterns: [{ urlPattern: "*" }] });
  for (const d of ["Page.enable", "Runtime.enable", "Network.enable", "Log.enable"]) await send(d);
  async function ev(expr) {
    const r = await send("Runtime.evaluate", { expression: expr, awaitPromise: true, returnByValue: true });
    if (r.exceptionDetails) throw new Error("eval failed: " + (r.exceptionDetails.exception && r.exceptionDetails.exception.description || r.exceptionDetails.text) + "\n  in: " + expr.slice(0, 200));
    return r.result.value;
  }
  async function until(expr, what) { for (let i = 0; i < 150; i++) { try { if (await ev(expr)) return true; } catch (e) {} await sleep(100); } fail("timed out: " + what); return false; }
  let n = 0;
  async function go(url) {
    const tag = "n=" + (++n), parts = url.split("#");
    await send("Page.navigate", { url: ORIGIN + parts[0] + "?" + tag + (parts[1] != null ? "#" + parts[1] : "") });
    await until(`location.search==='?${tag}'&&document.readyState==='complete'`, "load " + url);
    await sleep(250);
  }
  const hub = async () => { await go("/"); await until(cardsReady, "registered cards"); };
  async function view(width, scheme, height = 900) {
    await send("Emulation.setDeviceMetricsOverride", { width, height, deviceScaleFactor: 1, mobile: width < 700 });
    await send("Emulation.setEmulatedMedia", { features: [{ name: "prefers-color-scheme", value: scheme }, { name: "prefers-reduced-motion", value: "reduce" }] });
  }
  async function shot(name) {
    if (!SHOTS) return;
    fs.mkdirSync(SHOTS, { recursive: true });
    const r = await send("Page.captureScreenshot", { format: "png", captureBeyondViewport: false });
    fs.writeFileSync(path.join(SHOTS, name + ".png"), Buffer.from(r.data, "base64"));
  }
  async function layout(tag) {
    for (const [width, height, cols] of [[1280, 800, 3], [800, 900, 2], [360, 760, 1]]) for (const scheme of ["light", "dark"]) {
      where = `${tag} ${width} ${scheme}`;
      await view(width, scheme, height); await hub(); await ev("document.fonts.ready.then(function(){return true})");
      const o = await ev(`(function(){var W=document.documentElement.clientWidth,box=function(e){return e.getBoundingClientRect()};
        var bad=[].filter.call(document.querySelectorAll('main *:not(svg *)'),function(e){var r=box(e);return r.width&&(r.right>W+0.5||r.left<-0.5)&&!e.closest('.db-resume__text,.hub-levels')}).map(function(e){return e.tagName+'.'+(e.getAttribute('class')||'')});
        var cards=[].filter.call(document.querySelectorAll('.card'),function(e){return e.getClientRects().length}).map(box),bar=document.getElementById('db-resume');
        var small=[].filter.call(document.querySelectorAll('.card__actions a,#db-resume-go,.hub-links a'),function(a){return box(a).height<39.5}).length;
        return {sw:document.documentElement.scrollWidth,W:W,bad:bad.slice(0,5),h:cards.map(function(r){return Math.round(r.height)}),bottom:Math.round(Math.max.apply(null,cards.slice(0,${SUBJECTS.length}).map(function(r){return r.bottom+scrollY}))),
          cols:cards.filter(function(r){return Math.abs(r.top-cards[0].top)<1}).length,bar:bar.hidden?0:Math.round(box(bar).height),drawn:[].filter.call(document.querySelectorAll('.card__plate svg'),function(g){return box(g).height>150&&box(g).width>200}).length,art:Math.round(Math.min(box(document.querySelector('.card h2')).bottom+scrollY,9999)),small:small,bg:${BG}}})()`);
      ok(o.sw <= o.W, "horizontal overflow " + o.sw + " > " + o.W);
      ok(!o.bad.length, "elements outside the screen: " + o.bad);
      ok(o.cols === cols, "columns " + o.cols + " wanted " + cols);
      ok(Math.max(...o.h) <= (width < 640 ? 380 : 520), "cards are compact: " + o.h);
      if (width === 1280) { ok(o.bottom <= 1.75 * height, "all five cards within one short scroll: bottom " + o.bottom); ok(o.art <= height, "first row's drawings and names on the first screen: " + o.art); }
      ok(o.drawn === (width < 640 ? 0 : destinations.size), "one full-size drawing per subject, a small one on a phone: " + o.drawn);
      if (width < 640) ok(o.bottom <= 3.25 * height, "a phone shows every course, each with its drawing, in little over three screens: " + o.bottom);
      if (o.bar) ok(await ev("Array.from(document.querySelectorAll('.db-resume__text')).every(e=>e.scrollWidth<=e.clientWidth && e.scrollHeight<=e.clientHeight)"), "Resume shows the full subject and destination");
      ok(!o.small, o.small + " links under 40px tall");
      ok(o.bg === PAPER[scheme], "theme background " + o.bg);
      if (scheme === "dark") console.log(`layout ${tag} ${width}x${height}: card heights ${o.h.join("/")}, grid ends at ${o.bottom}px, Continue bar ${o.bar}px`);
      await shot(`${tag}-${width}-${scheme}`);
    }
  }

  /* ---------- first visit ---------- */
  where = "first visit"; await view(1280, "dark"); await hub();
  const quiet = () => ev("document.getElementById('db-resume').hidden&&[].every.call(document.querySelectorAll('.card__done,.card__meter'),function(e){return e.hidden&&!e.getBoundingClientRect().height})");
  ok(await quiet(), "no Continue bar or progress on a first visit");
  ok(await ev("[].map.call(document.querySelectorAll('.card__go'),function(a){return a.getAttribute('href')}).join()") === [...destinations.values()].join(), "registered Open buttons");
  /* Chrome itself may offer the install during the run, so the hidden start state is read from the page source */
  ok(/id="db-install" hidden/.test(fs.readFileSync(path.join(HUB, "index.html"), "utf8")), "install button hidden until the browser offers it");
  for (const s of SUBJECTS) {
    const facts = await ev(`document.querySelector('.card[data-subject=${s}] .card__facts').textContent`);
    ok(facts.includes(`${bank[s]} past questions`), s + " question count on the card: " + facts);
  }
  ok(!/being built|not written yet|no sign-in/i.test(fs.readFileSync(path.join(HUB, "index.html"), "utf8")), "no outdated copy");
  await layout("empty");
  where = "levels and My term";
  const shown = () => ev("[].filter.call(document.querySelectorAll('#subjects .card'),function(c){return !c.hidden}).map(function(c){return c.dataset.subject}).join()");
  const press = show => ev(`document.querySelector('.hub-levels [data-show="${show}"]').click()`);
  const every = [...destinations.keys()];
  ok(await ev("[].every.call(document.querySelectorAll('.hub-levels button'),function(b){return b.hidden||b.getBoundingClientRect().height>=44})&&document.querySelector('[data-show=term]').hidden"), "buttons are big enough, and My term waits for a course");
  for (const level of catalog.levels) {
    await press(level);
    const want = catalog.subjects.filter(s => s.level === level && every.includes(s.id)).map(s => s.id);
    ok((await shown()).split(",").filter(Boolean).sort().join() === want.sort().join(), "level " + level + ": " + await shown());
    ok(await ev("document.querySelector('.hub-none').textContent!==''") === !want.length, "an empty level says so");
  }
  await press("all");
  await ev("[].slice.call(document.querySelectorAll('.card__pin')).forEach(function(b){b.click()})");
  ok(every.length <= 4 || await ev("document.querySelectorAll('.card__pin[aria-pressed=true]').length===4&&/holds 4/.test(document.querySelector('.hub-none').textContent)"), "a term holds four courses");
  await press("term"); await hub();
  ok((await shown()).split(",").length === Math.min(4, every.length), "My term is kept after a reload: " + await shown());
  await go("/#w-" + every[every.length - 1]);
  ok((await shown()).split(",").length === every.length, "a link to one course shows them all");
  await ev("localStorage.removeItem('nerdhub:hub:v1')");
  where = "opened, nothing answered"; await view(1280, "dark");
  await ev(`(localStorage.setItem('nerdhub:visit:mad1',JSON.stringify({hash:'#topic/web-arch',at:Date.now()})),window.dispatchEvent(new Event('storage')),true)`);
  ok(await quiet(), "a visit alone shows nothing");

  /* ---------- seeded ---------- */
  where = "seeded"; await view(1280, "dark");
  const data = seed(Date.now(), bank.pdsaIds);
  await ev(`(function(d){localStorage.clear();Object.keys(d).forEach(function(k){localStorage.setItem(k,JSON.stringify(d[k]))});return true})(${JSON.stringify(data)})`);
  await hub();
  ok(!bank.pdsaOtherNumeric, "a PDSA question outside the past papers has an all-digit id");
  for (const s of SUBJECTS) {
    where = "seeded " + s;
    const c = await ev(`(function(){var c=document.querySelector('.card[data-subject=${s}]'),m=c.querySelector('[role=progressbar]');return {done:c.querySelector('.card__done').textContent,shown:m.getBoundingClientRect().height,now:+m.getAttribute('aria-valuenow'),max:+m.getAttribute('aria-valuemax'),tw:m.querySelector('.card__tried').style.width,sw:m.querySelector('.card__solved').style.width,links:[].map.call(c.querySelectorAll('.card__actions a'),function(a){return a.getAttribute('href')})}})()`);
    const [att, right] = WANT[s], total = bank[s];
    ok(c.done === `${s === "mlt" ? "Quiz 2 · " : ""}${right}/${total} solved`, "card " + c.done);
    ok(c.shown === 6 && c.now === right && c.max === total && Math.abs(parseFloat(c.tw) - 100 * att / total) < 0.01 && Math.abs(parseFloat(c.sw) - 100 * right / total) < 0.01, "progress bar " + JSON.stringify(c));
    ok(c.links.join() === `/${s}/,/${s}/study/,/${s}/#panic,/${s}/#proof`, "links " + c.links);
  }
  where = "resume";
  const resume = () => ev("[document.getElementById('db-resume-go').getAttribute('href'),document.getElementById('db-resume').textContent]");
  let r = await resume();
  ok(r[0] === "/java/#topic/generics/pyqs" && /Java: Generics · past questions/.test(r[1]), "resume " + r);
  await ev(`(localStorage.setItem('nerdhub:visit:mlt',JSON.stringify({hash:'#panic',at:Date.now()})),window.dispatchEvent(new Event('storage')),true)`);
  r = await resume(); ok(r[0] === "/mlt/#panic" && /24h Panic/.test(r[1]), "resume follows the newest visit " + r);
  await ev(`(localStorage.setItem('nerdhub:visit:mlt',JSON.stringify({hash:'#"><img src=x onerror=1>',at:Date.now()})),localStorage.setItem('nerdhub:mad1:v1','{broken'),window.dispatchEvent(new Event('storage')),true)`);
  r = await resume(); ok(/^\/mlt\/(#t-knn)?$/.test(r[0]) && !(await ev("!!document.querySelector('main img')")), "an unsafe route is dropped " + r);
  ok(await ev("document.querySelector('.card[data-subject=mad1] .card__done').hidden"), "a broken store reads as empty");
  await ev(`(localStorage.removeItem('nerdhub:visit:mlt'),localStorage.setItem('nerdhub:mad1:v1',${JSON.stringify(JSON.stringify(data["nerdhub:mad1:v1"]))}),true)`);
  await layout("seeded");

  where = "End term resume";
  await go("/mlt/endterm/#topic/et-estimation/pyqs");
  await until("document.documentElement.dataset.ready === '1'", "End term boot");
  ok(await ev("!localStorage.getItem('nerdhub:visit:mlt')"), "End term leaves Quiz 2 visits alone");
  await ev(`localStorage.setItem("nerdhub:mlt:v1", JSON.stringify({
    ans: {"et:1": {ok:true}, "et:2": {ok:false}, "q2:3": {ok:true}},
    prefs: {last: {hash:"#topic/et-estimation/pyqs"}}, savedAt:Date.now()
  }))`);
  await hub();
  r = await resume();
  ok(r[0] === "/mlt/endterm/#topic/et-estimation/pyqs" && r[1].includes("MLT End term: Estimation"), "End term link " + r);
  ok(await ev("document.getElementById('endterm-progress').textContent === 'End term · 1/189 solved' && document.querySelector('[data-subject=mlt] .card__done').textContent === 'Quiz 2 · 5/161 solved'"), "exam totals stay separate");
  await ev("localStorage.removeItem('nerdhub:mlt:v1'); localStorage.removeItem('nerdhub:visit:mlt/endterm')");

  where = "install"; await view(1280, "dark"); await hub();
  await ev(`(function(){var e=new Event('beforeinstallprompt',{cancelable:true});e.prompt=function(){window.__prompted=1};window.dispatchEvent(e);window.__prevented=e.defaultPrevented;return true})()`);
  ok(await ev("__prevented&&!document.getElementById('db-install').hidden&&document.getElementById('db-install').getBoundingClientRect().height>0"), "install button shown");
  await ev("document.getElementById('db-install').click(),true");
  ok(await ev("window.__prompted===1&&document.getElementById('db-install').hidden"), "install prompt used once");
  await ev(`(function(){var e=new Event('beforeinstallprompt',{cancelable:true});e.prompt=function(){};dispatchEvent(e);dispatchEvent(new Event('appinstalled'));return true})()`);
  ok(await ev("document.getElementById('db-install').hidden"), "hidden once installed");

  /* ---------- manifest ---------- */
  where = "manifest";
  const man = JSON.parse(fs.readFileSync(path.join(HUB, "manifest.webmanifest"), "utf8"));
  ok(man.name === "NerdHub — IITM BS Study Hub" && man.short_name === "NerdHub" && man.start_url === "/" && man.scope === "/" && man.display === "standalone", "manifest fields");
  for (const i of man.icons) {
    const got = await ev(`fetch(${JSON.stringify(i.src)}).then(function(r){return r.status!==200?String(r.status):new Promise(function(ok){var m=new Image();m.onload=function(){ok(m.naturalWidth+'x'+m.naturalHeight)};m.onerror=function(){ok('bad image')};m.src=${JSON.stringify(i.src)}})})`);
    ok(got === i.sizes, "icon " + i.src + " " + got);
  }
  const am = await send("Page.getAppManifest");
  ok(am.url === ORIGIN + "/manifest.webmanifest" && !am.errors.length, "Chrome reads the manifest " + JSON.stringify(am.errors));
  for (const s of SUBJECTS) {
    const html = fs.readFileSync(path.join(HUB, s, "index.html"), "utf8");
    ok(html.includes('m.href="/manifest.webmanifest"') && html.includes('<meta name="theme-color"') && html.includes('"/pwa.js"'), s + " head links");
  }

  /* ---------- service worker ---------- */
  where = "worker";
  await until("navigator.serviceWorker.ready.then(function(){return !!navigator.serviceWorker.controller})", "worker takes control");
  ok(await ev("navigator.serviceWorker.getRegistration().then(function(r){return new URL(r.scope).pathname})") === "/", "scope");
  ok(!(await ev("!!document.getElementById('nh-update')")), "no update toast on first install");
  const cached = () => ev("caches.keys().then(function(n){return Promise.all(n.map(function(k){return caches.open(k).then(function(c){return c.keys().then(function(r){return [k,r.map(function(x){return x.url})]})})}))})");
  /* first-time visitor straight on a subject page, before any worker: its files must be saved too */
  where = "first visit on a subject";
  await ev("navigator.serviceWorker.getRegistration().then(function(r){return r.unregister()}).then(function(){return caches.keys()}).then(function(n){return Promise.all(n.map(function(k){return caches.delete(k)}))})");
  await go("/privacy.html");
  strict = false;
  const booted = "(function(){var m=document.getElementById('main');return !!m&&!document.documentElement.dataset.loading&&m.textContent.trim().length>200&&!/Loading…/.test(m.textContent.slice(0,200))})()";
  const used = {};
  for (const s of SUBJECTS) {
    where = "online " + s;
    await go(`/${s}/`); await until(booted, s + " boots");
    await until("navigator.serviceWorker.ready.then(function(){return !!navigator.serviceWorker.controller})", s + " controlled");
    await ev(`(location.hash=${JSON.stringify(s === "mlt" ? "#panic" : "#proof")},true)`); await sleep(1500); await until(booted, s + " tool page");
    await sleep(800);
    ok(await ev(`!!JSON.parse(localStorage.getItem('nerdhub:visit:${s}')||'null').hash`), "visit noted");
    ok(await until("!!document.querySelector('.fp-pill')", s + " Founding Pass pill") && await ev("!!document.querySelector('.fp-share')"), s + " Founding Pass pill and Share");
    const m = await send("Page.getAppManifest");
    ok(m.url === ORIGIN + "/manifest.webmanifest" && !m.errors.length, "manifest linked on the page: " + m.url);
    used[s] = await ev("performance.getEntriesByType('resource').map(function(r){return r.name}).filter(function(u){return u.indexOf(location.origin+'/')===0&&!/sw\\.js/.test(u)})");
  }
  where = "cache";
  strict = true;
  await hub(); await sleep(1500);
  let c = await cached();
  ok(c.length === 1 && c[0][0] === CURRENT, "one cache " + c.map(x => x[0]));
  const urls = c[0] ? c[0][1] : [];
  ok(urls.every(u => u.startsWith(ORIGIN + "/") || u.startsWith(ORIGIN + "/assets/") || u === ORIGIN + "/favicon.ico"), "only our files are saved: " + urls.filter(u => !u.startsWith(ORIGIN)));
  ok(!urls.some(u => /admin|sw\.js|\?/.test(u)), "no admin, worker or query copies");
  ok(urls.includes(ORIGIN + "/shared/founding-pass.js") && urls.includes(ORIGIN + "/shared/founding-pass.css"), "Founding Pass files saved for offline");
  ok(urls.includes(ORIGIN + "/shared/pyq-filters.js"), "the past-question filters saved for offline");
  ok(urls.includes(ORIGIN + "/shared/subject-guide.js") && urls.includes(ORIGIN + "/shared/subject-guide.css"), "the Subject Guide saved for offline");
  ok(urls.includes(ORIGIN + "/shared/analytics.js") && !urls.some(u => u.startsWith(ORIGIN + "/e/")), "analytics file saved, its proxy never");
  for (const s of SUBJECTS) {
    const missing = used[s].map(u => u.split("?")[0]).filter(u => !urls.includes(u));
    ok(!missing.length, s + " files not saved: " + missing.join(" "));
  }

  /* ---------- offline: the server is gone ---------- */
  await srv.stop();
  await send("Network.setCacheDisabled", { cacheDisabled: true });
  await send("Network.emulateNetworkConditions", { offline: true, latency: 0, downloadThroughput: -1, uploadThroughput: -1 });
  where = "offline hub"; await hub();
  ok(await ev(cardsReady + "&&"+BG+"==='"+PAPER.dark+"'&&Array.from(document.fonts).some(function(f){return /Inter/.test(f.family)&&f.status==='loaded'})"), "hub with styles and fonts");
  strict = false;   /* some study pages still try their optional sign-in; it must fail quietly and nothing else may leave */
  for (const s of SUBJECTS) {
    where = "offline " + s;
    await go(`/${s}/`); await until(booted, s + " boots offline");
    await ev(`(location.hash=${JSON.stringify(s === "mlt" ? "#panic" : "#proof")},true)`); await sleep(1000); await until(booted, s + " tool page offline");
    ok(await ev("getComputedStyle(document.body).fontFamily!==''&&[].every.call(document.styleSheets,function(x){try{return x.cssRules.length>0}catch(e){return true}})"), "stylesheets loaded");
  }
  strict = false; where = "offline unseen page";
  /* a page never opened answers with the offline note, which is a 503 on purpose */
  const before = problems.length;
  await go("/guide/");
  ok(/Not saved for offline yet/.test(await ev("document.body.textContent")), "offline note");
  for (let i = problems.length - 1; i >= before; i--) if (/503|guide/.test(problems[i])) problems.splice(i, 1);
  strict = true;

  /* ---------- update ---------- */
  where = "update";
  await send("Network.emulateNetworkConditions", { offline: false, latency: 0, downloadThroughput: -1, uploadThroughput: -1 });
  srv = await serve(port);
  await hub(); c = await cached(); const had = c[0][1].length;
  swVersion = NEXT;
  await ev("navigator.serviceWorker.getRegistration().then(function(r){return r.update()}).then(function(){return true})");
  await until("!!document.getElementById('nh-update')", "update toast");
  await until("caches.keys().then(function(n){return n.join()==='" + NEXT + "'})", "old cache pruned");
  c = await cached();
  ok(c.length === 1 && c[0][1].length >= had, "saved pages carried into the new version: " + had + " -> " + (c[0] && c[0][1].length));
  await view(360, "dark");
  ok(await ev("(function(){var r=document.getElementById('nh-update').getBoundingClientRect();return r.left>=0&&r.right<=document.documentElement.clientWidth})()"), "toast fits a phone");
  await shot("update-360");

  ch.proc.kill(); await srv.stop();
  console.log("hub_pwa_test: " + checks + " checks, " + problems.length + " problems, " + external.filter(u => !SYNC.test(u)).length + " external requests outside optional sign-in on study pages");
  if (problems.length) { console.log(problems.slice(0, 60).join("\n")); process.exit(1); }
  process.exit(0);
})().catch(e => { console.error(where, e); process.exit(2); });
