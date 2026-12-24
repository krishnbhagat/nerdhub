#!/usr/bin/env node
/* The Share button on each past question, in headless Chrome, served from the repo root as in production: all five subjects.
 * Checks: every card in every topic's list has one Share that names its own question; the copied or shared link follows the
 * page Share's rules (your code when signed in, utm_source=share otherwise, never the sender's ?inv= or ?sub=); opening
 * that link as a new visitor shows that question; no console errors; no sideways scroll on a phone.
 * Usage: node tests/question_share_test.js [--only mlt] [--shots DIR]   (needs Google Chrome or CHROME=; no npm)
 * Run it on its own: it drives one Chrome. */
"use strict";
const http = require("http"), fs = require("fs"), path = require("path"), os = require("os"), { spawn } = require("child_process");
const ROOT = path.resolve(__dirname, "..");
const arg = n => process.argv.includes(n) ? process.argv[process.argv.indexOf(n) + 1] : null;
const ONLY = arg("--only"), SHOTS = arg("--shots");
const CHROME = process.env.CHROME || ["/Applications/Google Chrome.app/Contents/MacOS/Google Chrome", "/usr/bin/google-chrome", "/usr/bin/chromium", "/usr/bin/chromium-browser"].find(p => fs.existsSync(p));
const TYPES = { ".html": "text/html", ".js": "text/javascript", ".css": "text/css", ".svg": "image/svg+xml", ".png": "image/png", ".ico": "image/x-icon", ".woff2": "font/woff2", ".woff": "font/woff", ".ttf": "font/ttf", ".json": "application/json", ".webmanifest": "application/manifest+json" };
const OWN = "KMNPQRST", OTHER = "ABCDEFGH";
const { pacer } = require("./pace.js");
const sleep = ms => new Promise(r => setTimeout(r, ms));
const problems = [];
let checks = 0, where = "start";
const fail = m => problems.push(where + ": " + m);
const ok = (c, m) => { checks++; if (!c) fail(m); };

/* what differs between the sites, as code that runs in the page. link(t, id) is the address of one question. */
const packSite = {
  ready: "!!window.APP&&!!APP.load&&!!document.querySelector('#main h1,#main h2')",
  topics: "APP.manifest.topics.filter(function(m){return APP.pyqsOf(m.id).length||((m.packs||{}).q2||[]).length}).map(function(m){return m.id})",
  list: t => "#topic/" + t + "/pyqs",
  items: t => `APP.pyqsOf(${JSON.stringify(t)}).map(function(q){return {id:String(q.id),ref:APP.uidOf(q),set:!!q.parent}})`,
  card: ".qcard", cardRef: "c.dataset.uid",
  link: (t, q) => "#pyq/" + q.ref,
  /* every exam's questions, not only the current one: each address must lead back to its own question */
  everyRef: "Promise.all(Object.keys(APP.manifest.exams).map(function(e){return APP.ensureExam(e)})).then(function(){var n=0,bad=[];Object.keys(APP.packs).forEach(function(x){Object.keys(APP.packs[x]).forEach(function(t){APP.packs[x][t].pyqs.forEach(function(q){n++;var u=APP.uidOf(q);if(!/^[\\w:.-]+$/.test(u)||APP.findPyq(u)!==q||(APP.pyqHome&&!APP.pyqHome(u)))bad.push(u)})})});return {n:n,bad:bad.slice(0,8)}})"
};
const SITES = {
  pdsa: {
    ready: "!!window.PDSA&&!!PDSA.load&&!!document.querySelector('#main h1,#main h2')",
    topics: "PDSA.manifest.topics.filter(function(m){return PDSA.topics[m.id]}).map(function(m){return m.id})",
    list: t => "#topic-" + t + "/pyqs",
    items: t => `PDSA.topics[${JSON.stringify(t)}].pyqs.map(function(q){return {id:String(q.id),ref:String(q.id),set:false}})`,
    card: ".qcard", cardRef: "c.id.replace('q-','')",
    link: (t, q) => "#topic-" + t + "/pyqs/" + q.id
  },
  mlt: {
    ready: "!!window.MLTQ&&!!window.NHPyq&&!!document.querySelector('#main h1,#main h2')",
    topics: "MANIFEST.topics.filter(function(m){return m.status==='ready'}).map(function(m){return m.id})",
    list: t => "#t-" + t,
    open: "TopicTabs.show('pyqs')",
    items: t => `(TOPICS[${JSON.stringify(t)}].pyqs||[]).map(function(q){return {id:String(q.id),ref:String(q.id),set:!!q.context}})`,
    card: ".pyq", cardRef: "c.id.replace('pyq-','')",
    link: (t, q) => "?pyq=" + q.id + "#t-" + t
  },
  mad1: packSite, mlf: packSite, java: packSite
};

function serve() {
  return new Promise(res => {
    const sockets = new Set();
    const srv = http.createServer((req, rsp) => {
      let u = decodeURIComponent(req.url.split("?")[0]);
      if (u.endsWith("/")) u += "index.html";
      const f = path.join(ROOT, u);
      if (!f.startsWith(ROOT + path.sep) || !fs.existsSync(f) || fs.statSync(f).isDirectory()) { rsp.writeHead(404); return rsp.end("not found"); }
      rsp.writeHead(200, { "Content-Type": TYPES[path.extname(f)] || "application/octet-stream", "Cache-Control": "no-cache" });
      fs.createReadStream(f).pipe(rsp);
    });
    srv.on("connection", s => { sockets.add(s); s.on("close", () => sockets.delete(s)); });
    srv.stop = () => new Promise(r => { srv.close(r); sockets.forEach(s => s.destroy()); });
    srv.listen(0, "127.0.0.1", () => res(srv));
  });
}
function launch() {
  return new Promise((res, rej) => {
    const dir = fs.mkdtempSync(path.join(os.tmpdir(), "nerdhub-qs-"));
    const p = spawn(CHROME, ["--headless=new", "--remote-debugging-port=0", "--user-data-dir=" + dir, "--no-first-run", "--no-default-browser-check", "--disable-extensions", "--disable-background-networking", "about:blank"]);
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

(async () => {
  if (!CHROME) { console.error("No Chrome found; set CHROME=/path/to/chrome"); process.exit(2); }
  const srv = await serve(), ORIGIN = "http://127.0.0.1:" + srv.address().port;
  const ch = await launch(), cdp = new CDP(ch.ws); await cdp.open();
  const { targetId } = await cdp.send("Target.createTarget", { url: "about:blank" });
  const { sessionId: S } = await cdp.send("Target.attachToTarget", { targetId, flatten: true });
  const send = (m, p) => cdp.send(m, p, S);
  /* outside requests (the optional sign-in libraries, videos) are refused; only this site's own errors count */
  const OUTSIDE = /^https?:\/\/(?!127\.0\.0\.1)|gstatic|googleapis|firebase|ERR_INTERNET_DISCONNECTED/i;
  cdp.handlers.push(m => {
    if (m.sessionId !== S) return;
    const p = m.params || {};
    if (m.method === "Fetch.requestPaused") {
      const u = p.request.url;
      if (u.startsWith(ORIGIN) || /^(data|blob|about):/.test(u)) send("Fetch.continueRequest", { requestId: p.requestId }).catch(() => {});
      else send("Fetch.failRequest", { requestId: p.requestId, errorReason: "InternetDisconnected" }).catch(() => {});
    }
    if (m.method === "Runtime.exceptionThrown") fail("page error " + (p.exceptionDetails.exception && p.exceptionDetails.exception.description || p.exceptionDetails.text));
    if (m.method === "Runtime.consoleAPICalled" && p.type === "error") { const t = p.args.map(a => a.value || a.description).join(" "); if (!OUTSIDE.test(t)) fail("console.error " + t); }
    if (m.method === "Log.entryAdded" && p.entry.level === "error" && !OUTSIDE.test((p.entry.url || "") + " " + p.entry.text)) fail("log error " + p.entry.text + " " + (p.entry.url || ""));
  });
  await send("Fetch.enable", { patterns: [{ urlPattern: "*" }] });
  for (const d of ["Page.enable", "Runtime.enable", "Network.enable", "Log.enable"]) await send(d);
  /* the first-visit guide stays shut for automated browsers; share sheet and clipboard are recorded, not used */
  async function ev(expr) {
    const r = await send("Runtime.evaluate", { expression: expr, awaitPromise: true, returnByValue: true });
    if (r.exceptionDetails) throw new Error("eval failed: " + (r.exceptionDetails.exception && r.exceptionDetails.exception.description || r.exceptionDetails.text) + "\n  in: " + expr.slice(0, 200));
    return r.result.value;
  }
  async function until(expr, what) { for (let i = 0; i < 400; i++) { try { if (await ev(expr)) return true; } catch (e) {} await sleep(25); } fail("timed out: " + what); return false; }
  const settle = pacer(ev);
  async function view(width) { await send("Emulation.setDeviceMetricsOverride", { width, height: width < 700 ? 760 : 800, deviceScaleFactor: 1, mobile: width < 700 }); }
  async function nav(site, url) {
    await send("Page.navigate", { url: "about:blank" });
    await send("Page.navigate", { url: ORIGIN + url });
    await until("location.href!=='about:blank'&&document.readyState==='complete'&&" + SITES[site].ready + "&&!!window.NH_FP", "load " + url);
    await settle(200);
  }
  async function forget() { await send("Storage.clearDataForOrigin", { origin: ORIGIN, storageTypes: "local_storage,session_storage" }); }
  async function shot(name) {
    if (!SHOTS) return;
    fs.mkdirSync(SHOTS, { recursive: true });
    const r = await send("Page.captureScreenshot", { format: "png" });
    fs.writeFileSync(path.join(SHOTS, name + ".png"), Buffer.from(r.data, "base64"));
  }
  const CLIP = "window.__out=null;Object.defineProperty(navigator,'share',{value:undefined,configurable:true});Object.defineProperty(navigator,'clipboard',{value:{writeText:function(t){window.__out=t;return Promise.resolve()}},configurable:true})";
  const SHEET = "window.__out=null;Object.defineProperty(navigator,'share',{value:function(d){window.__out=d.url;return Promise.resolve()},configurable:true})";
  /* press the Share of one question card and return the address it gave out */
  async function press(S_, q, stub) {
    return ev(`(function(){${stub};var c=Array.from(document.querySelectorAll('${S_.card}')).find(function(c){return ${S_.cardRef}===${JSON.stringify(q.ref)}});if(!c)return 'no card';var b=c.querySelector('[data-share]');if(!b)return 'no button';b.click();return new Promise(function(r){setTimeout(function(){r(window.__out)},60)})})()`);
  }
  /* the question is on screen: its card is shown, in an open group, near the top */
  function shows(S_, q) {
    return `Array.from(document.querySelectorAll('#main ${S_.card}')).some(function(c){if(${S_.cardRef}!==${JSON.stringify(q.ref)})return false;var r=c.getBoundingClientRect();return r.height>40&&r.top<innerHeight*0.75&&r.bottom>60&&!c.closest('details:not([open])')})`;
  }
  /* the address a link should have, for a signed-out or signed-in sharer */
  function wanted(site, rel, code) {
    const u = new URL(rel, ORIGIN + "/" + site + "/");
    u.searchParams.set(code ? "inv" : "utm_source", code || "share");
    return u.toString();
  }

  for (const site of Object.keys(SITES).filter(s => !ONLY || s === ONLY)) {
    const S_ = SITES[site], base = "/" + site + "/";
    const samples = [];
    where = site; await view(1280); await forget(); await nav(site, base);
    const topics = await ev(S_.topics);
    ok(topics.length > 0, "has topics");

    /* --- every card in every list names its own question --- */
    for (const t of topics) {
      where = site + " " + t;
      await ev(`location.hash=${JSON.stringify(S_.list(t))},true`);
      await settle(250);
      await until(`!!document.querySelector('#main .pyq-groups')`, "list");
      if (S_.open) { await ev(S_.open); await settle(150); }
      const items = await ev(S_.items(t));
      if (!items.length) continue;
      await ev("Array.from(document.querySelectorAll('.pyq-groups>.pgroup')).forEach(function(d){d.open=true}),true");
      await until(`document.querySelectorAll('.pyq-groups ${S_.card}').length===${items.length}`, "all " + items.length + " cards");
      const got = await ev(`Array.from(document.querySelectorAll('.pyq-groups ${S_.card}')).map(function(c){var b=c.querySelectorAll('[data-share]');return {ref:${S_.cardRef},n:b.length,link:b[0]&&b[0].getAttribute('data-share')}})`);
      const byRef = new Map(items.map(q => [q.ref, q]));
      const wrong = got.filter(c => !byRef.has(c.ref) || c.n !== 1 || c.link !== S_.link(t, byRef.get(c.ref)));
      ok(!wrong.length, "one Share per card, naming that question: " + JSON.stringify(wrong.slice(0, 3)));
      /* first, last and one from a set of questions with shared text */
      const pick = [items[0], items[items.length - 1], items.find(q => q.set)].filter(Boolean);
      samples.push(...pick.filter((q, i) => pick.indexOf(q) === i).map(q => ({ t, q })));
    }
    if (S_.everyRef) {
      where = site + " every exam";
      const every = await ev(S_.everyRef);
      ok(every.n > 0 && !every.bad.length, "every past question has its own address: " + JSON.stringify(every));
    }

    /* --- the link: signed out, signed in, through the share sheet; then opened by someone new --- */
    const first = samples[0], rel = S_.link(first.t, first.q);
    where = site + " link rules";
    for (const [label, code] of [["signed out", null], ["signed in", OWN]]) {
      await forget();
      await nav(site, base);
      if (code) {
        const cache = { inviteCode: code, passesEarned: 1, passesAllocated: 0, subjectPasses: {}, allAccessPasses: 0, monthKey: new Date().toISOString().slice(0, 7), monthSubs: [] };
        await ev(`localStorage.setItem('nh:fp:v1',${JSON.stringify(JSON.stringify(cache))}),true`);
      }
      /* the sharer arrived on someone else's invite: none of it is passed on */
      await nav(site, base + "?inv=" + OTHER + "&sub=mlt" + S_.list(first.t));
      if (S_.open) { await ev(S_.open); await settle(150); }
      await ev("Array.from(document.querySelectorAll('.pyq-groups>.pgroup')).forEach(function(d){d.open=true}),true");
      await settle(200);
      const before = await ev("location.href");
      const bodyBefore = site === "mlt" ? await ev(`document.getElementById('pyq-${first.q.id}').querySelector('.pb').hidden`) : null;
      const url = await press(S_, first.q, CLIP);
      ok(url === wanted(site, rel, code), label + " copied link: " + url + " wanted " + wanted(site, rel, code));
      ok(await ev("(document.getElementById('fp-toast')||{}).textContent") === "Link copied", label + " says it was copied");
      ok(await ev("location.href") === before, label + " sharing does not move the page");
      if (site === "mlt") ok(await ev(`document.getElementById('pyq-${first.q.id}').querySelector('.pb').hidden`) === bodyBefore, "Share does not open or close the card");
      const sheet = await press(S_, first.q, SHEET);
      ok(sheet === wanted(site, rel, code), label + " share sheet link: " + sheet);

      await forget();
      await nav(site, String(url).slice(ORIGIN.length));
      await until(shows(S_, first.q), label + " link opens " + first.q.ref);
      if (code) ok(await ev("(JSON.parse(localStorage.getItem('nh:fp:inv')||'null')||{}).code") === code, "the code in the link is kept for the new visitor");
    }

    /* --- sampled questions open from their link, as a new visitor, on a laptop and a phone --- */
    for (const width of [1280, 360]) {
      await view(width);
      for (const { t, q } of width === 1280 ? samples : samples.slice(0, 3)) {
        where = `${site} ${width} ${q.ref}`;
        await forget();
        const link = new URL(wanted(site, S_.link(t, q), null));
        await nav(site, link.pathname + link.search + link.hash);
        await until(shows(S_, q), "link opens the question");
        ok(await ev("!document.querySelector('.nh-guide-ov')"), "the first-visit guide does not cover a shared question");
        ok(await ev("document.documentElement.scrollWidth<=document.documentElement.clientWidth"), "no sideways scroll");
        ok(await ev(`!!Array.from(document.querySelectorAll('#main ${S_.card}')).find(function(c){return ${S_.cardRef}===${JSON.stringify(q.ref)}}).querySelector('[data-share]')`), "it can be shared onward");
        ok(await ev(`(() => {
          const pair = document.querySelector(".fp-foot");
          if (!pair || getComputedStyle(pair).position !== "static") return false;
          const rect = pair.getBoundingClientRect();
          return Array.from(document.querySelectorAll("#main ${S_.card}")).every(c => !c.checkVisibility() || c.getBoundingClientRect().bottom <= rect.top + 0.5);
        })()`), "Founding Pass and Share stand below every question and cover none");
        if (t === first.t && q.ref === first.q.ref) await shot(`${site}-${width}-question`);
      }
    }
    await view(1280);

    if (site === "mlt") {
      where = "mlt ?pyq";
      await forget();
      await nav(site, base + rel);
      await until(shows(S_, first.q), "question");
      ok(await ev("new URLSearchParams(location.search).get('pyq')") === first.q.id, "?pyq stays while the question's screen is open");
      await ev("location.hash='home',true");
      await until("!location.search&&location.hash==='#home'", "?pyq goes when the reader moves on: " + await ev("location.href"));
      await forget();
      await nav(site, base + "?pyq=no-such-question#t-" + first.t);
      ok(await ev("!!document.querySelector('#main h1')"), "an unknown question still opens the topic");
    }
  }

  ch.proc.kill(); await srv.stop();
  console.log("question_share_test: " + checks + " checks, " + problems.length + " problems");
  if (problems.length) { console.log(problems.slice(0, 60).join("\n")); process.exit(1); }
  process.exit(0);
})().catch(e => { console.error(where, e); process.exit(2); });
