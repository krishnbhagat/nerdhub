#!/usr/bin/env node
/* The /study/ notes pages in headless Chrome, served from the repo root as in production, at 1280x800 and 360x800.
 * Checks: every study page loads founding-pass.js alone (no pwa.js, no service worker), Founding Pass and Share stand at the foot of the
 * page, in reach and uncovered, with no overflow and no console errors, a signed-out visit makes no outside request, ?inv= is kept and passed on to the study
 * apps, and Share sends your own code or utm_source=share, never the inv/sub you arrived with.
 * Usage: node tests/study_share_browser_test.js     (needs Google Chrome or CHROME=/path; no npm packages)
 * Run it on its own: it drives one Chrome and does not mix with the other browser suites. */
"use strict";
const http = require("http"), fs = require("fs"), path = require("path"), os = require("os"), { spawn } = require("child_process");
const HUB = path.resolve(__dirname, ".."), ROOT = HUB;
const CHROME = process.env.CHROME || ["/Applications/Google Chrome.app/Contents/MacOS/Google Chrome", "/usr/bin/google-chrome", "/usr/bin/chromium", "/usr/bin/chromium-browser"].find(p => fs.existsSync(p));
const TYPES = { ".html": "text/html", ".js": "text/javascript", ".css": "text/css", ".svg": "image/svg+xml", ".png": "image/png", ".ico": "image/x-icon", ".woff2": "font/woff2", ".woff": "font/woff", ".ttf": "font/ttf", ".json": "application/json", ".webmanifest": "application/manifest+json" };
const SYNC = /^https:\/\/(www\.gstatic\.com\/firebasejs\/|[\w-]+\.googleapis\.com\/|[\w-]+\.firebaseapp\.com\/)/;
const SITES = ["java", "mlf", "mlt", "mad1", "pdsa"];
const CODE = "TESTCADE", OWN = "KMNPQRST";   /* codes never hold I L O 0 1, so "TESTCODE" is not one */
const sleep = ms => new Promise(r => setTimeout(r, ms));
const problems = [];
let checks = 0, where = "start", strict = true;   /* study pages: no outside request at all; the apps may try their optional sign-in */
const fail = m => problems.push(where + ": " + m);
const ok = (c, m) => { checks++; if (!c) fail(m); };

/* ---------- every generated page, in Node ---------- */
const dirs = s => fs.readdirSync(path.join(HUB, s, "study"), { withFileTypes: true }).filter(d => d.isDirectory()).map(d => d.name).sort();
let pages = 0;
for (const s of SITES) for (const slug of [""].concat(dirs(s))) {
  where = s + "/study/" + slug;
  const html = fs.readFileSync(path.join(HUB, s, "study", slug, "index.html"), "utf8");
  pages++;
  ok(html.split('<script defer src="/shared/founding-pass.js"></script>').length === 2, "loads founding-pass.js once");
  ok(!/pwa\.js|serviceWorker|firebase/i.test(html.replace(/<main>[\s\S]*<\/main>/, "")), "no pwa.js, service worker or Firebase outside the lesson text");
}
const SAMPLES = SITES.flatMap(s => [s + "/study/"].concat(["-notes", "-pyq"].map(k => s + "/study/" + dirs(s).find(d => d.endsWith(k)) + "/")))
  .concat("java/study/cloning-notes/", "java/study/week-1/").map(p => "/" + p);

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
    const dir = fs.mkdtempSync(path.join(os.tmpdir(), "nerdhub-study-"));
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

(async () => {
  if (!CHROME) { console.error("No Chrome found; set CHROME=/path/to/chrome"); process.exit(2); }
  const srv = await serve(), ORIGIN = "http://127.0.0.1:" + srv.address().port;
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
        if (strict || !SYNC.test(u)) fail("external request " + u);
        send("Fetch.failRequest", { requestId: p.requestId, errorReason: "InternetDisconnected" }).catch(() => {});
      }
    }
    if (m.method === "Runtime.exceptionThrown") fail("page error " + (p.exceptionDetails.exception && p.exceptionDetails.exception.description || p.exceptionDetails.text));
    if (m.method === "Runtime.consoleAPICalled" && (p.type === "error" || p.type === "assert")) { const t = p.args.map(a => a.value || a.description).join(" "); if (strict || !SYNC.test(t)) fail("console." + p.type + " " + t); }
    if (m.method === "Log.entryAdded" && p.entry.level === "error" && !(!strict && SYNC.test(p.entry.url || ""))) fail("log error " + p.entry.text + " " + (p.entry.url || ""));
  });
  await send("Fetch.enable", { patterns: [{ urlPattern: "*" }] });
  for (const d of ["Page.enable", "Runtime.enable", "Network.enable", "Log.enable"]) await send(d);
  async function ev(expr) {
    const r = await send("Runtime.evaluate", { expression: expr, awaitPromise: true, returnByValue: true });
    if (r.exceptionDetails) throw new Error("eval failed: " + (r.exceptionDetails.exception && r.exceptionDetails.exception.description || r.exceptionDetails.text) + "\n  in: " + expr.slice(0, 200));
    return r.result.value;
  }
  async function until(expr, what) { for (let i = 0; i < 100; i++) { try { if (await ev(expr)) return true; } catch (e) {} await sleep(100); } fail("timed out: " + what); return false; }
  const ready = "document.readyState==='complete' && !!window.NH_FP && !!document.querySelector('.fp-foot') && getComputedStyle(document.querySelector('.fp-foot')).position==='static'";
  async function nav(url) {
    await send("Page.navigate", { url: "about:blank" });
    await send("Page.navigate", { url: ORIGIN + url });
    await until("location.href!=='about:blank' && " + ready, "founding pass on " + url);
  }
  const wipe = () => send("Storage.clearDataForOrigin", { origin: ORIGIN, storageTypes: "all" });
  const shared = () => ev(`(()=>{ let u=null; const t=[]; Object.defineProperty(navigator,'share',{configurable:true,value:d=>{u=d.url;return Promise.resolve()}}); window.nhTrack=(e,p)=>t.push([e,p]); document.querySelector('.fp-share').click(); return {u,t:JSON.stringify(t)} })()`);

  for (const [width, height, mobile] of [[1280, 800, false], [360, 800, true]]) {
    await send("Emulation.setDeviceMetricsOverride", { width, height, deviceScaleFactor: 1, mobile });
    await wipe();
    for (const p of SAMPLES) {
      where = p + " @" + width;
      await nav(p);
      await sleep(950);   /* past the 800 ms delay after which a remembered sign-in would load Firebase */
      /* the pair does not float: a reader who gets to the end of the page finds both buttons there, whole and with nothing on top */
      const r = await ev(`(()=>{ const d=document.documentElement, a=[...document.querySelectorAll('a[href]')]; scrollTo({top:d.scrollHeight,behavior:'instant'});
        const there=['.fp-pill','.fp-share'].filter(s=>{ const e=document.querySelector(s), b=e.getBoundingClientRect(), h=document.elementFromPoint(b.left+b.width/2,b.top+b.height/2);
          return b.width>0 && b.left>=0 && b.right<=${width} && b.top>=0 && b.bottom<=${height} && h===e }); scrollTo({top:0,behavior:'instant'});
        return { over: Math.max(d.scrollWidth, document.body.scrollWidth) - ${width}, there: there.join(), inv: a.filter(x=>/[?&]inv=/.test(x.getAttribute('href'))).length, sw: navigator.serviceWorker.controller ? 1 : 0 } })()`);
      ok(r.over <= 0, "horizontal overflow " + r.over);
      ok(r.there === ".fp-pill,.fp-share", "Founding Pass and Share are in reach at the foot of the page: only " + (r.there || "neither"));
      ok(r.inv === 0, "no code added to links without ?inv=");
      ok(r.sw === 0 && (await ev("navigator.serviceWorker.getRegistrations().then(l=>l.length)")) === 0, "no service worker");
      const clear = await ev(`(()=>{ const top=document.querySelector('.fp-foot').getBoundingClientRect().top;
        return [...document.querySelectorAll('main,footer p')].every(e=>e.getBoundingClientRect().bottom<=top+0.5) })()`);
      ok(clear, "the pair stands below the page and its footer, and covers neither");
    }

    where = "attribution @" + width;
    const page = "/java/study/cloning-notes/";
    await wipe();
    await nav(page + "?inv=" + CODE.toLowerCase() + "&sub=java");
    ok(await ev(`JSON.parse(localStorage.getItem('nh:fp:inv')||'{}').code==='${CODE}'`), "?inv= saved");
    const links = await ev(`[...document.querySelectorAll('a[href]')].map(a=>a.getAttribute('href'))`);
    const internal = links.filter(h => h.startsWith("/") && !h.includes("privacy"));
    ok(internal.length >= 5 && internal.every(h => h.includes("inv=" + CODE) && h.includes("sub=java")), "every nerdhub link carries the invite: " + internal.join(" "));
    ok(internal.some(h => /^\/\?/.test(h)) && internal.some(h => /^\/java\/\?[^#]*#topic\/cloning$/.test(h)), "hub and app links, hash kept");
    ok(links.filter(h => /^(#|mailto:)|privacy/.test(h)).every(h => !h.includes("inv=")), "jumps within the page, mail and privacy untouched");
    /* what analytics.js does to such a link before it leaves the browser */
    const scrubSrc = fs.readFileSync(path.join(HUB, "shared/analytics.js"), "utf8").match(/var EMAIL = .*|function scrubText\(s\) \{[\s\S]*?\n  \}/g).join("\n");
    const scrubText = new Function(scrubSrc + "\nreturn scrubText;")();
    ok(internal.every(h => !scrubText(h).includes(CODE) && !scrubText('a:href="' + h + '"').includes(CODE)), "analytics strips the code from these links");

    const s = await shared(), u = new URL(s.u);
    ok(u.searchParams.get("utm_source") === "share" && !u.searchParams.has("inv") && !u.searchParams.has("sub") && u.pathname === page, "signed-out Share: " + s.u);
    ok(s.t === '[["share_clicked",{"method":"native"}]]', "Share tracks only the method: " + s.t);

    /* storage emptied, so only the address can bring the code across: study page -> study page -> app */
    await ev("localStorage.clear()");
    await ev(`document.querySelector('a[href*="cloning-pyq"]').click()`);
    await until(`location.pathname.endsWith('cloning-pyq/') && ${ready}`, "study page to study page");
    await ev("localStorage.clear()");
    strict = false;
    await ev(`document.querySelector('a[href*="#topic/cloning"]').click()`);
    await until("location.pathname==='/java/' && !!window.NH_FP", "study page to app");
    ok(await ev(`new URLSearchParams(location.search).get('inv')==='${CODE}' && location.hash.startsWith('#topic/cloning')`), "app address keeps ?inv= and the topic");
    ok(await ev(`JSON.parse(localStorage.getItem('nh:fp:inv')||'{}').code==='${CODE}'`), "app captures it");
    await sleep(900);
    strict = true;

    await wipe();
    await nav(page + "?inv=TESTCODE");
    ok(await ev(`localStorage.getItem('nh:fp:inv')===null && !document.querySelector('a[href*="inv="]')`), "a string that is not a code is ignored");

    /* a cached pass: this browser has signed in before, so Firebase may be tried */
    where = "cached code @" + width;
    await ev(`localStorage.setItem('nh:fp:v1', JSON.stringify({inviteCode:'${OWN}',passesEarned:1,passesAllocated:0,subjectPasses:{},monthKey:new Date().toISOString().slice(0,7),monthSubs:[]}))`);
    strict = false;
    await nav(page + "?inv=" + CODE + "&sub=java&utm_source=share#l2");
    const own = new URL((await shared()).u);
    ok(own.searchParams.get("inv") === OWN && !own.searchParams.has("sub") && !own.searchParams.has("utm_source") && own.hash === "#l2", "Share sends your code only: " + own);
    await sleep(900);
    strict = true;
  }

  await send("Page.navigate", { url: "about:blank" });
  const gone = new Promise(r => ch.proc.once("exit", r)); ch.proc.kill(); await gone; await srv.stop();
  try { fs.rmSync(ch.dir, { recursive: true, force: true }); } catch (e) {}
  console.log(`study pages ${pages}, samples ${SAMPLES.length}, checks ${checks}, problems ${problems.length}`);
  if (problems.length) { console.log(problems.slice(0, 40).join("\n")); process.exit(1); }
  process.exit(0);
})().catch(e => { console.error(where + ": " + e.stack); process.exit(1); });
