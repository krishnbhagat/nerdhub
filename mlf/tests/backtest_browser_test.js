#!/usr/bin/env node
/* PYQ Proof browser gate (the same file serves MLT and MLF): nothing loaded at #home; lazy load and 3x retry;
 * light and dark at 1280 px and 360 px, locked and revealed; no latest-paper question in the page while locked;
 * score follows stored progress; links open the questions; no console / page / KaTeX errors, 404s, external
 * requests, sideways scroll or low-contrast text. Offline: every non-local request is blocked and counted.
 * Needs Google Chrome (or CHROME=/path). No npm packages. Usage: node tests/backtest_browser_test.js [--shots <dir>] */
"use strict";
const http = require("http"), fs = require("fs"), path = require("path"), os = require("os"), { spawn } = require("child_process");
const ROOT = path.resolve(__dirname, ".."), SUB = path.basename(ROOT), MLF = SUB === "mlf";
const SHOTS = process.argv.includes("--shots") ? process.argv[process.argv.indexOf("--shots") + 1] : "";
const CHROME = process.env.CHROME || ["/Applications/Google Chrome.app/Contents/MacOS/Google Chrome", "/usr/bin/google-chrome", "/usr/bin/chromium"].find(p => fs.existsSync(p));
const TYPES = { ".html": "text/html", ".js": "text/javascript", ".css": "text/css", ".svg": "image/svg+xml", ".woff2": "font/woff2", ".woff": "font/woff", ".ttf": "font/ttf" };
const problems = [], requests = [], external = [], failing = {};
/* the site's optional sign-in (js/sync.js, older than PYQ Proof) asks for the Firebase SDK at boot. It is blocked and
 * counted apart; anything else external fails, and so does any external request made after boot by PYQ Proof. */
const SYNC = /^https:\/\/www\.gstatic\.com\/firebasejs\//;
let sync = 0;
let checks = 0, where = "start", expecting = false;
const ok = (c, m) => { checks++; if (!c) problems.push(where + ": " + m); };
const sleep = ms => new Promise(r => setTimeout(r, ms));

const serve = () => new Promise(res => {
  const srv = http.createServer((req, rsp) => {
    const u = decodeURIComponent(req.url.split("?")[0]), f = (u.startsWith("/shared/") || !fs.existsSync(path.join(ROOT, u)) ? path.join(ROOT, "..", u) : path.join(ROOT, u === "/" ? "index.html" : u));
    requests.push(u);
    const k = Object.keys(failing).find(x => u.endsWith(x) && failing[x] > 0);
    if (k) { failing[k]--; rsp.writeHead(503, { "Cache-Control": "no-store" }); return rsp.end(); }
    if ((!f.startsWith(ROOT) && !f.startsWith(path.join(ROOT, "..") + path.sep)) || !fs.existsSync(f) || fs.statSync(f).isDirectory()) { problems.push(where + ": 404 " + u); rsp.writeHead(404); return rsp.end(); }
    rsp.writeHead(200, { "Content-Type": TYPES[path.extname(f)] || "application/octet-stream" }); fs.createReadStream(f).pipe(rsp);
  });
  srv.listen(0, "127.0.0.1", () => res(srv));
});
const launch = () => new Promise((res, rej) => {
  const dir = fs.mkdtempSync(path.join(os.tmpdir(), SUB + "-proof-"));
  const p = spawn(CHROME, ["--headless=new", "--remote-debugging-port=0", "--user-data-dir=" + dir, "--no-first-run", "--no-default-browser-check", "--disable-extensions", "--disable-background-networking", "--disable-component-update", "--disable-sync", "--hide-scrollbars", "about:blank"], { stdio: ["ignore", "ignore", "pipe"] });
  let buf = "";
  p.stderr.on("data", d => { buf += d; const m = buf.match(/DevTools listening on (ws:\/\/\S+)/); if (m) res({ proc: p, ws: m[1], dir }); });
  setTimeout(() => rej(new Error("chrome did not start\n" + buf)), 20000).unref();
});

/* runs in the page */
function inspect() {
  const out = [], root = document.querySelector(".pqp");
  if (!root) return ["no PYQ Proof page"];
  const w = document.documentElement.scrollWidth; if (w > innerWidth + 1) out.push("sideways scroll " + w + " > " + innerWidth);
  const rr = root.getBoundingClientRect(); if (rr.right > innerWidth + 1 || rr.left < -1) out.push("page body off screen");
  root.querySelectorAll("*").forEach(e => { const r = e.getBoundingClientRect(); if (r.width && (r.right > rr.right + 1 || r.left < rr.left - 1)) out.push("sticks out: " + e.tagName + "." + e.className); });
  if (document.querySelector(".katex-error")) out.push("KaTeX error");
  if (/NaN|undefined|Infinity|\$|\\frac/.test(root.innerText)) out.push("bad text: " + root.innerText.match(/.{0,30}(NaN|undefined|Infinity|\$|\\frac).{0,30}/)[0]);
  const cv = document.createElement("canvas").getContext("2d", { willReadFrequently: true });   // any CSS colour, oklch() too
  const rgb = s => { cv.clearRect(0, 0, 1, 1); cv.fillStyle = s; cv.fillRect(0, 0, 1, 1); const d = cv.getImageData(0, 0, 1, 1).data; return [d[0], d[1], d[2], d[3] / 255]; };
  const lum = c => { const f = x => { x /= 255; return x <= 0.03928 ? x / 12.92 : Math.pow((x + 0.055) / 1.055, 2.4); }; return 0.2126 * f(c[0]) + 0.7152 * f(c[1]) + 0.0722 * f(c[2]); };
  const bg = e => { for (; e; e = e.parentElement) { const c = rgb(getComputedStyle(e).backgroundColor); if (c && c[3] > 0.9) return c; } return [255, 255, 255, 1]; };
  root.querySelectorAll("*").forEach(e => {
    if (![...e.childNodes].some(n => n.nodeType === 3 && n.textContent.trim()) || !e.getBoundingClientRect().width) return;
    const a = lum(rgb(getComputedStyle(e).color)), b = lum(bg(e)), ratio = (Math.max(a, b) + 0.05) / (Math.min(a, b) + 0.05);
    if (ratio < 4.5) out.push("contrast " + ratio.toFixed(2) + " '" + e.textContent.slice(0, 30) + "'");
  });
  return out;
}

(async () => {
  if (!CHROME) { console.error("No Chrome found; set CHROME=/path/to/chrome"); process.exit(2); }
  const srv = await serve(), ORIGIN = "http://127.0.0.1:" + srv.address().port;
  const ch = await launch(), ws = new WebSocket(ch.ws); const wait = {}; let id = 0, S;
  await new Promise((r, j) => { ws.onopen = r; ws.onerror = j; });
  const raw = (method, params, sessionId) => new Promise((r, j) => { const i = ++id; wait[i] = { r, j }; ws.send(JSON.stringify({ id: i, method, params: params || {}, sessionId })); });
  const send = (m, p) => raw(m, p, S);
  ws.onmessage = ev_ => {
    const m = JSON.parse(ev_.data);
    if (m.id) { const w = wait[m.id]; delete wait[m.id]; return m.error ? w.j(new Error(m.error.message)) : w.r(m.result); }
    const p = m.params || {};
    if (m.method === "Fetch.requestPaused") {
      const u = p.request.url;
      if (u.startsWith(ORIGIN) || u.startsWith("data:") || u.startsWith("blob:")) send("Fetch.continueRequest", { requestId: p.requestId }).catch(() => {});
      else { if (SYNC.test(u)) sync++; else { external.push(u); problems.push(where + ": external request " + u); } send("Fetch.failRequest", { requestId: p.requestId, errorReason: "InternetDisconnected" }).catch(() => {}); }
    }
    if (m.method === "Runtime.exceptionThrown") problems.push(where + ": page error " + ((p.exceptionDetails.exception || {}).description || p.exceptionDetails.text));
    if (m.method === "Runtime.consoleAPICalled" && (p.type === "error" || p.type === "warning" && !expecting)) problems.push(where + ": console." + p.type + " " + p.args.map(a => a.value || a.description).join(" "));
    if (m.method === "Log.entryAdded" && p.entry.level === "error" && !(expecting && /503/.test(p.entry.text)) && !(SYNC.test(p.entry.url || "") && /ERR_INTERNET_DISCONNECTED/.test(p.entry.text))) problems.push(where + ": log " + p.entry.text + " " + (p.entry.url || ""));
  };
  const { targetId } = await raw("Target.createTarget", { url: "about:blank" });
  S = (await raw("Target.attachToTarget", { targetId, flatten: true })).sessionId;
  await send("Fetch.enable", { patterns: [{ urlPattern: "*" }] });
  for (const m of ["Page.enable", "Runtime.enable", "Network.enable", "Log.enable"]) await send(m);
  await send("Network.setCacheDisabled", { cacheDisabled: true });
  const ev = async expr => {
    const r = await send("Runtime.evaluate", { expression: expr, awaitPromise: true, returnByValue: true });
    if (r.exceptionDetails) throw new Error(((r.exceptionDetails.exception || {}).description || r.exceptionDetails.text) + "\n in " + expr.slice(0, 160));
    return r.result.value;
  };
  const until = async (expr, what) => { for (let i = 0; i < 150; i++) { try { if (await ev(expr)) return true; } catch (e) {} await sleep(60); } ok(false, "timed out: " + what); return false; };
  const READY = MLF ? "document.documentElement.dataset.ready==='1'" : "!!(window.MLTQ&&document.querySelector('#main .col'))";
  let nav = 0;
  const load = async hash => { await send("Page.navigate", { url: ORIGIN + "/index.html?n=" + (++nav) + hash }); await sleep(150); await until("location.search==='?n=" + nav + "'&&" + READY, "boot"); await sleep(250); };
  const go = async hash => { await ev(`(location.hash=${JSON.stringify(hash)},true)`); await sleep(80); };
  const size = w => send("Emulation.setDeviceMetricsOverride", { width: w, height: w < 500 ? 780 : 900, deviceScaleFactor: 1, mobile: w < 500 });
  const theme = dark => ev(MLF ? `(function(){var S=APP.load();S.prefs.dark=${dark};APP.save();return true})()` : `(function(){var s=MLTQ.Store;s.s.theme='${dark ? "dark" : "light"}';s.save();localStorage.setItem('mltq.theme',s.s.theme);return true})()`);
  const reset = () => ev(MLF ? "(APP.resetState(),true)" : "(localStorage.clear(),true)");
  const proofRequests = () => requests.filter(u => /\/js\/(data\/)?backtest\.js$/.test(u));
  const shot = async name => {
    if (!SHOTS) return; fs.mkdirSync(SHOTS, { recursive: true });
    const r = await send("Page.captureScreenshot", { format: "png", captureBeyondViewport: true });
    fs.writeFileSync(path.join(SHOTS, SUB + "-" + name + ".png"), Buffer.from(r.data, "base64"));
  };
  const text = () => ev("document.querySelector('.pqp').innerText");

  /* ---------- boot, entry points, lazy loading ---------- */
  await size(1280); where = "home"; await load("#home"); await reset();
  requests.length = 0; await load("#home"); await sleep(600);
  ok(proofRequests().length === 0, "PYQ Proof files fetched at #home: " + proofRequests());
  ok(await ev("!window.BACKTEST&&!window.PYQProof"), "PYQ Proof globals exist at #home");
  ok(await ev("document.querySelectorAll('#main a[href=\"#proof\"]').length>=1"), "no home entry");
  ok(await ev("[].slice.call(document.querySelectorAll('a[href=\"#proof\"]')).filter(function(a){return !a.closest('#main')}).length>=1"), "no navigation entry");
  await ev("(document.querySelector('#main a[href=\"#proof\"]').click(),true)");
  await until("!!document.querySelector('.pqp')", "open from home");
  ok(proofRequests().length === 2, "expected 2 lazy files, saw " + proofRequests());
  await go("#home"); await sleep(200); await go("#proof"); await until("!!document.querySelector('.pqp')", "reopen");
  ok(proofRequests().length === 2, "files fetched again: " + proofRequests());

  /* ---------- themes, widths, locked and revealed ---------- */
  for (const dark of [false, true]) for (const w of [1280, 360]) {
    where = (dark ? "dark " : "light ") + w; await size(w); await theme(dark); await load("#proof");
    await until("!!document.querySelector('.pqp')", "page");
    ok(await ev(`document.documentElement.getAttribute('data-theme')==='${dark ? "dark" : "light"}'`), "theme not applied");
    const D = await ev("BACKTEST"), sum = await ev("PYQProof.summary(BACKTEST)");
    const locked = await ev(`(function(){var m=document.getElementById('main'),h=m.innerHTML,D=BACKTEST;return {
      state:document.querySelector('.pqp').dataset.state,rows:m.querySelectorAll('[data-latest],[data-pqp-latest]').length,
      ids:D.items.filter(function(i){return h.indexOf(i.latestId)>=0}).map(function(i){return i.latestId}),
      why:D.items.filter(function(i){return m.textContent.indexOf(i.why)>=0}).length,
      priors:m.querySelectorAll('[data-pqp-prior]').length,steps:m.querySelectorAll('.pqp-steps>li').length,
      expanded:document.getElementById('pqp-toggle').getAttribute('aria-expanded'),label:document.getElementById('pqp-toggle').textContent}})()`);
    ok(locked.state === "locked" && locked.expanded === "false", "not locked by default");
    ok(locked.label === "Reveal Latest Paper Breakdown", "toggle label " + locked.label);
    ok(locked.rows === 0 && locked.ids.length === 0 && locked.why === 0, "latest paper leaks while locked: " + JSON.stringify(locked));
    ok(locked.steps >= 3 && locked.steps <= 5 && locked.priors >= 3, "action list " + locked.steps + " steps, " + locked.priors + " links");
    let t = await text();
    ok(t.includes(sum.covered + " of " + sum.total + " marks"), "headline marks");
    ok(await ev("!!document.querySelector('[data-pqp=baseline]')"), "no baseline note at zero attempts");
    ok(Math.abs(await ev("+document.querySelector('[data-pqp-score]').dataset.pqpScore") - 10) < 0.01, "baseline score");
    (await ev(`(${inspect})()`)).forEach(x => ok(false, "locked: " + x)); checks++;
    await shot((dark ? "dark" : "light") + "-" + w + "-locked");
    await ev("(document.getElementById('pqp-toggle').click(),true)"); await sleep(120);
    const open = await ev(`(function(){var m=document.getElementById('main'),D=BACKTEST;return {
      state:document.querySelector('.pqp').dataset.state,rows:m.querySelectorAll('[data-latest]').length,latest:m.querySelectorAll('[data-pqp-latest]').length,
      why:D.items.filter(function(i){return m.textContent.indexOf(i.why)>=0}).length,
      priors:m.querySelectorAll('.pqp-qs [data-pqp-prior]').length,expanded:document.getElementById('pqp-toggle').getAttribute('aria-expanded'),focus:document.activeElement.id}})()`);
    ok(open.state === "open" && open.expanded === "true" && open.focus === "pqp-toggle", "reveal state " + JSON.stringify(open));
    ok(open.rows === D.items.length && open.latest === D.items.length && open.why === D.items.length, "revealed rows " + JSON.stringify(open));
    ok(open.priors === D.items.reduce((a, i) => a + i.priorIds.length, 0), "revealed prior links " + open.priors);
    (await ev(`(${inspect})()`)).forEach(x => ok(false, "revealed: " + x)); checks++;
    await shot((dark ? "dark" : "light") + "-" + w + "-revealed");
    await ev("(document.getElementById('pqp-toggle').click(),true)"); await sleep(120);
    ok(await ev("document.querySelector('.pqp').dataset.state==='locked'&&!document.querySelector('[data-latest]')"), "does not lock again");
  }

  /* ---------- progress drives the score ---------- */
  where = "progress"; await size(1280); await theme(false); await load("#proof"); await until("!!document.querySelector('.pqp')", "page");
  const seed = (which, good) => ev(`(function(){var D=BACKTEST,ids=${which};ids.forEach(function(id){
    var t=D.earlier[id]?D.earlier[id].t:D.items.filter(function(i){return i.latestId===id})[0].topicId;
    ${MLF ? `var u=APP.toc[t].pyqs.filter(function(q){return q.id===id})[0].uid;APP.load().ans[u]={n:1,ok:${good},conf:'Sure',t:1,topic:t,pyq:true};`
      : `var T=MLTQ.Store.s.topics[t]=MLTQ.Store.s.topics[t]||{read:{},q:{},pyq:{},check:{},concept:{}};T.pyq[id]={status:'${good ? "correct" : "wrong"}',conf:'Sure',when:1};`}
    });${MLF ? "APP.save()" : "MLTQ.Store.save()"};return true})()`);
  const score = async () => { await go("#home"); await sleep(200); await go("#proof"); await until("!!document.querySelector('.pqp')", "page"); return ev("+document.querySelector('[data-pqp-score]').dataset.pqpScore"); };
  await seed("D.items.map(function(i){return i.latestId})", true);
  ok(Math.abs(await score() - 10) < 0.01, "latest-paper answers changed the estimate");
  const first = await ev("PYQProof.plan(BACKTEST,{})");
  await seed(JSON.stringify([].concat(...first.steps.map(s => s.ids))), true);
  const up = await score();
  ok(Math.abs(up - 10 - first.gain) < 0.01, "following the plan gave " + up + ", promised " + (10 + first.gain));
  ok(await ev("!document.querySelector('[data-pqp=baseline]')"), "baseline note stays after answers");
  ok(/you have answered, \d+ correct/.test(await text()), "evidence line");
  await seed(JSON.stringify(first.steps[0].ids), false);
  ok(await score() < up, "wrong answers did not lower the estimate");
  ok(await ev("[].some.call(document.querySelectorAll('.pqp-steps a'),function(a){return /redo$/.test(a.textContent)})"), "no redo mark");

  /* ---------- links open the questions ---------- */
  await reset(); await load("#proof"); await until("!!document.querySelector('.pqp')", "page");
  const opened = async (sel, label) => {
    where = "link " + label; await go("#home"); await sleep(250); await go("#proof"); await until("!!document.querySelector('.pqp')", "page");
    if (sel.indexOf("latest") >= 0 || sel.indexOf("pqp-qs") >= 0) { await ev("(function(){if(document.querySelector('.pqp').dataset.state==='locked')document.getElementById('pqp-toggle').click();return true})()"); await sleep(100); }
    const target = await ev(`(function(){var a=document.querySelector('${sel}'),D=BACKTEST;var li=a.closest('li');a.click();return {href:a.getAttribute('href'),text:a.textContent,latest:li&&li.dataset.latest||null}})()`);
    const find = MLF ? "!!document.querySelector('#main .qcard')" : "[].some.call(document.querySelectorAll('#main article.pyq .pb'),function(b){return !b.hidden})";
    if (!await until(find, "question card for " + target.text)) return;
    await sleep(900);
    if (MLF) ok(await ev(`location.hash===${JSON.stringify(target.href)}`), "hash " + target.href);
    else { await sleep(1800); const at = await ev(`[].filter.call(document.querySelectorAll('#main article.pyq'),function(c){return !c.querySelector('.pb').hidden}).map(function(c){var r=c.getBoundingClientRect();return [c.id,Math.round(r.top),Math.round(r.bottom),innerHeight]})`); ok(at.some(c => c[1] < c[3] && c[2] > 0), "question not in view for " + target.text + " " + JSON.stringify(at.slice(0, 5))); }
    if (sel.indexOf("latest") >= 0) ok(await ev(MLF ? `document.querySelector('#main .qcard').textContent.indexOf('${target.latest}')>=0` : `!!document.getElementById('pyq-${target.latest}')`), "wrong latest question");
  };
  await opened(".pqp-steps a[data-pqp-prior]", "action prior");
  await opened(".pqp-qs a[data-pqp-prior]", "match prior");
  await opened(".pqp-qs a[data-pqp-latest]", "latest");
  await go("#proof"); await until("!!document.querySelector('.pqp')", "page");
  await ev("(document.querySelector('.pqp-steps a:not([data-pqp-prior])').click(),true)"); await sleep(900);
  ok(await ev("!document.querySelector('.pqp')&&document.querySelector('#main').innerText.length>200"), "topic lesson link");

  /* ---------- retries ---------- */
  for (const file of ["js/data/backtest.js", "js/backtest.js"]) {
    expecting = true; where = "one drop " + file; await load("#home"); requests.length = 0; failing[file] = 1; await go("#proof");
    await until("!!document.querySelector('.pqp')", "recovery after one drop");
    ok(requests.filter(u => u === "/" + file).length === 2, "requests " + requests.filter(u => u === "/" + file).length);
    where = "three drops " + file; await load("#home"); requests.length = 0; failing[file] = 3; await go("#proof");
    await until("!!document.getElementById('b-retry')", "retry box");
    ok(requests.filter(u => u === "/" + file).length === 3, "attempts " + requests.filter(u => u === "/" + file).length);
    await ev("(document.getElementById('b-retry').click(),true)");
    await until("!!document.querySelector('.pqp')", "Try again");
    expecting = false;
  }

  /* ---------- the whole thing offline once files are in ---------- */
  where = "offline"; await load("#proof"); await until("!!document.querySelector('.pqp')", "page");
  await ev("Promise.all(Array.from(document.fonts).map(function(f){return f.load()})).then(function(){return true})"); await sleep(800); const before = sync + external.length;
  await send("Network.emulateNetworkConditions", { offline: true, latency: 0, downloadThroughput: 0, uploadThroughput: 0 });
  for (const want of ["open", "locked", "open"]) {
    await ev("(document.getElementById('pqp-toggle').click(),true)"); await sleep(150);
    ok(await ev("document.querySelector('.pqp').dataset.state") === want, "offline toggle to " + want);
  }
  ok(await ev("document.querySelectorAll('[data-latest]').length===BACKTEST.items.length"), "reveal offline");
  ok(sync + external.length === before, "using PYQ Proof made an external request");
  console.log(SUB + " backtest browser test: " + checks + " checks, " + problems.length + " problems, " + external.length + " external requests (plus " + sync + " blocked boot requests from the existing sign-in script)");
  problems.slice(0, 60).forEach(p => console.log("  " + p));
  ch.proc.kill(); srv.close(); setTimeout(() => { try { fs.rmSync(ch.dir, { recursive: true, force: true }); } catch (e) {} process.exit(problems.length ? 1 : 0); }, 300);
})().catch(e => { console.error(where + ": " + e.stack); process.exit(1); });
