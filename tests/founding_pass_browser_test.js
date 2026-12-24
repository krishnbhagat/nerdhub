#!/usr/bin/env node
/* Founding Pass in headless Chrome, served from the repo root as in production: the hub and all five subjects, at 1280px and 360px, light and dark.
 * Checks: no console errors, no overflow, anonymous browsing makes no outside request, ?inv= and ?sub= survive reload and #hash links,
 * the in-app browser (WebView) fallback, the signed-in pill from the display cache, Share links, and the copy rules.
 * Usage: node tests/founding_pass_browser_test.js [--shots DIR]     (needs Google Chrome or CHROME=/path; no npm packages)
 * Run it on its own: it drives one Chrome and does not mix with the other browser suites. */
"use strict";
const http = require("http"), fs = require("fs"), path = require("path"), os = require("os"), { spawn } = require("child_process");
const HUB = path.resolve(__dirname, ".."), ROOT = HUB;
/* shared/ holds browser scripts under "type": "module", so require() gives an empty object: run the file and take what it exports */
const P = (m => { require("vm").runInThisContext("(function(module){" + require("fs").readFileSync(require("path").join(__dirname, "../shared/founding-pass.js"), "utf8") + "\n})")(m); return m.exports; })({ exports: {} });
const SHOTS = process.argv.includes("--shots") ? process.argv[process.argv.indexOf("--shots") + 1] : null;
const CHROME = process.env.CHROME || ["/Applications/Google Chrome.app/Contents/MacOS/Google Chrome", "/usr/bin/google-chrome", "/usr/bin/chromium", "/usr/bin/chromium-browser"].find(p => fs.existsSync(p));
const TYPES = { ".html": "text/html", ".js": "text/javascript", ".css": "text/css", ".svg": "image/svg+xml", ".png": "image/png", ".ico": "image/x-icon", ".woff2": "font/woff2", ".woff": "font/woff", ".ttf": "font/ttf", ".json": "application/json", ".webmanifest": "application/manifest+json" };
const SYNC = /^https:\/\/(www\.gstatic\.com\/firebasejs\/|[\w-]+\.googleapis\.com\/|[\w-]+\.firebaseapp\.com\/)/;
const { pacer, sweep } = require("./pace.js");
const sleep = ms => new Promise(r => setTimeout(r, ms));
const problems = [], external = [];
let checks = 0, where = "start", strict = true, strictBase = true;   /* the hub must make no outside request; the study sites try their own optional sign-in */
const fail = m => problems.push(where + ": " + m);
const ok = (c, m) => { checks++; if (!c) fail(m); };
const PAGES = [["hub", "/", "#main", ""], ["mlt", "/mlt/", "#panic", "mlt"], ["mad1", "/mad1/", "#proof", "mad1"], ["mlf", "/mlf/", "#proof", "mlf"], ["pdsa", "/pdsa/", "#proof", "pdsa"], ["java", "/java/", "#proof", "java"]];
const ONLY = process.argv.includes("--page") ? process.argv[process.argv.indexOf("--page") + 1] : null;   /* e.g. --page hub */
const CODE = "ABCDEFGH", OWN = "KMNPQRST";
const BANNED = /\b(pro|premium|subscription|monthly|plan|paywall)\b|₹/i;
const WEBVIEWS = [
  "Mozilla/5.0 (Linux; Android 13; Pixel 7 Build/TQ3A.230901.001; wv) AppleWebKit/537.36 (KHTML, like Gecko) Version/4.0 Chrome/120.0.0.0 Mobile Safari/537.36 Instagram 300.0.0.0",
  "Mozilla/5.0 (iPhone; CPU iPhone OS 17_0 like Mac OS X) AppleWebKit/605.1.15 (KHTML, like Gecko) Mobile/15E148 [FBAN/FBIOS;FBAV/430.0]"];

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
    const dir = fs.mkdtempSync(path.join(os.tmpdir(), "nerdhub-fp-"));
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

/* ---------- the pure logic, in Node ---------- */
(function pure() {
  where = "logic";
  ok(P.utcMonth(new Date("2026-12-01T00:30:00+05:30")) === "2026-11", "IST 00:30 on the 1st is still the previous UTC month");
  ok(P.utcMonth(new Date("2026-12-01T05:29:00+05:30")) === "2026-11", "IST 05:29 on the 1st is the previous UTC month");
  ok(P.utcMonth(new Date("2026-12-01T05:30:00+05:30")) === "2026-12", "IST 05:30 on the 1st is the new UTC month");
  const bytes = require("crypto").randomBytes;
  for (let i = 0; i < 200; i++) ok(P.CODE_RE.test(P.genCode(bytes)), "code format");
  ok(!/[ILO01]/.test(Array.from({ length: 300 }, () => P.genCode(bytes)).join("")), "no look-alike characters in codes");
  ok(["a@study.iitm.ac.in", "a@ds.study.iitm.ac.in", "a@es.study.iitm.ac.in", "A@DS.Study.IITM.ac.in"].every(P.isIitm), "IITM addresses accepted");
  ok(!["a@gmail.com", "a@iitm.ac.in", "a@xds.study.iitm.ac.in", "a@ds.study.iitm.ac.in.evil.com", "a@b@ds.study.iitm.ac.in", "", null, undefined, 5].some(P.isIitm), "others refused");
  const base = { passesEarned: 5, passesAllocated: 0, subjectPasses: {}, monthSubjects: {}, allAccessPasses: 0 };
  let d = base;
  for (const [sub, aa] of [["mlt", 0], ["mlt", 0], ["pdsa", 0], ["mad1", 1], ["java", 1]]) { const p = P.allocatePlan(d, sub, "2026-12"); d = Object.assign({}, d, p); ok(d.allAccessPasses === aa, "All-Access after " + sub + ": " + d.allAccessPasses + " wanted " + aa); }
  ok(d.subjectPasses.mlt === 2 && d.passesAllocated === 5, "stacked passes");
  ok(P.allocatePlan(d, "mlf", "2026-12") === null, "no plan without a pass");
  ok(P.allocatePlan(base, "zzz", "2026-12") === null, "no plan for an unknown subject");
  const next = P.allocatePlan(Object.assign({}, d, { passesEarned: 9 }), "mlf", "2027-01");
  ok(next.allAccessPasses === 1 && Object.keys(next.monthSubjects["2027-01"]).length === 1, "a new month counts from zero");
  ok(P.cappedUp(24) === 25 && P.cappedUp(25) === 25, "cap");
  ok(P.SUBJECTS.every(s => { const c = P.allocatePlan(base, s.key, "2026-12"); return c && c.subjectPasses[s.key] === 1 && c.lastAllocated === s.key; }), "a pass can go on any subject");
  const src = fs.readFileSync(path.join(HUB, "shared/founding-pass.js"), "utf8") + fs.readFileSync(path.join(HUB, "shared/founding-pass.css"), "utf8");
  ok(!BANNED.test(src.replace(/\/\*[\s\S]*?\*\//g, "")), "banned words in the shared files: " + (src.match(BANNED) || [])[0]);
  const priv = fs.readFileSync(path.join(HUB, "privacy.html"), "utf8");
  ok(/Founding Pass/.test(priv) && /utm_source=share/.test(priv), "privacy page covers Founding Pass");
})();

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
        external.push(u);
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
  const settle = pacer(ev);
  async function nav(url) {
    await send("Page.navigate", { url: ORIGIN + url });
    await settle(300);
    await until("document.readyState==='complete'&&!!document.querySelector('.fp-pill')", "pill on " + url);
    await settle(250);
  }
  async function view(width, scheme, height) {
    await send("Emulation.setDeviceMetricsOverride", { width, height: height || (width < 700 ? 760 : 800), deviceScaleFactor: 1, mobile: width < 700 });
    await send("Emulation.setEmulatedMedia", { features: [{ name: "prefers-color-scheme", value: scheme }, { name: "prefers-reduced-motion", value: "reduce" }] });
  }
  async function shot(name) {
    if (!SHOTS) return;
    fs.mkdirSync(SHOTS, { recursive: true });
    const r = await send("Page.captureScreenshot", { format: "png" });
    fs.writeFileSync(path.join(SHOTS, name + ".png"), Buffer.from(r.data, "base64"));
  }
  const defaultUA = await ev("navigator.userAgent");
  /* geometry and contrast of the pill pair and (when open) the dialog */
  const GEO = `(function(){var W=document.documentElement.clientWidth,H=innerHeight,out={sw:document.documentElement.scrollWidth,W:W,items:[]};
    ['.fp-pill','.fp-share','.fp-card'].forEach(function(s){var e=document.querySelector(s);if(!e)return;var r=e.getBoundingClientRect();out.items.push({s:s,l:r.left,r:r.right,t:r.top,b:r.bottom,h:r.height,sw:e.scrollWidth,cw:e.clientWidth})});
    var c=document.querySelector('.fp-card');
    if(c){var cv=document.createElement("canvas").getContext("2d");var lum=function(css){cv.fillStyle=css;cv.fillRect(0,0,1,1);var a=[].slice.call(cv.getImageData(0,0,1,1).data,0,3).map(function(v){v/=255;return v<=.03928?v/12.92:Math.pow((v+.055)/1.055,2.4)});return .2126*a[0]+.7152*a[1]+.0722*a[2]},
      bg=lum(getComputedStyle(c).backgroundColor),fg=lum(getComputedStyle(c.querySelector('.fp-p')||c).color),hi=Math.max(bg,fg),lo=Math.min(bg,fg);out.contrast=(hi+.05)/(lo+.05)}
    out.W=W;out.H=H;return out})()`;
  function geometry(g, what) {
    ok(g.sw <= g.W, what + " horizontal overflow " + g.sw + " > " + g.W);
    g.items.forEach(i => {
      ok(i.l >= -0.5 && i.r <= g.W + 0.5, what + " " + i.s + " outside the width (" + Math.round(i.l) + ".." + Math.round(i.r) + " of " + g.W + ")");
      if (i.s === ".fp-card") ok(i.t >= -0.5 && i.b <= g.H + 0.5, what + " " + i.s + " outside the height");   /* the pair scrolls with the page */
      if (i.s !== ".fp-card") ok(i.h >= 35.5, what + " " + i.s + " touch target " + i.h);
      else ok(i.sw <= i.cw + 1, what + " dialog scrolls sideways");
    });
    if (g.contrast != null) ok(g.contrast >= 4.5, what + " dialog contrast " + g.contrast.toFixed(2));
  }
  async function modalOpen() {
    strict = false;   /* opening it may try the optional sign-in libraries; the harness blocks them */
    await ev("document.querySelector('.fp-pill').click()");
    await until("!!document.querySelector('.fp-card')", "dialog opens");
    await settle(500);
  }
  async function modalClose(keepLoose) {   /* a page with a saved pass count reconnects to Firebase about 800ms after load: that is allowed, so stay loose until it has settled */
    await ev("document.querySelector('.fp-ov').dispatchEvent(new KeyboardEvent('keydown',{key:'Escape',bubbles:true}))");
    ok(await ev("!document.querySelector('.fp-ov')"), "Escape closes the dialog");
    if (!keepLoose) strict = strictBase;
  }

  for (const [width, scheme] of sweep([1280, 360], ["light", "dark"])) {
    await view(width, scheme);
    for (const [name, base, hash, sub] of PAGES.filter(x => !ONLY || x[0] === ONLY)) {
      where = `${name} ${width} ${scheme}`;
      strictBase = name === "hub"; strict = strictBase;
      await nav("/");   /* same origin: start each page from empty storage */
      await ev("localStorage.clear(),true");

      /* --- anonymous visitor with an invite link and a #hash deep link --- */
      await nav(base + "?inv=" + CODE + "&sub=mlt" + hash);
      ok(await ev("document.querySelector('.fp-pill').textContent") === "Founding Pass", "pill says Founding Pass when signed out");
      ok(await ev("!!document.querySelector('.fp-share')"), "Share button present");
      ok(await ev("location.search") === "?inv=" + CODE + "&sub=mlt" && await ev("location.hash") === hash, "address bar left alone");
      let inv = JSON.parse(await ev("localStorage.getItem('nh:fp:inv')") || "null");
      ok(inv && inv.code === CODE && inv.sub === "mlt", "invite saved " + JSON.stringify(inv));
      geometry(await ev(GEO), "pill");
      const su = await ev("NH_FP.shareUrl()");
      ok(/[?&]utm_source=share/.test(su) && !/inv=/.test(su) && !/sub=/.test(su) && su.endsWith(hash), "signed-out share link " + su);
      ok(await ev("!document.querySelector('.fp-ov')&&!localStorage.getItem('nh:fp:v1')"), "nothing cached for an anonymous visitor");
      await shot(`${name}-${width}-${scheme}-pill`);

      /* --- survives a reload, and a visit without the query --- */
      await send("Page.reload"); await settle(400); await until("document.readyState==='complete'&&!!document.querySelector('.fp-pill')", "pill after reload");
      ok(await ev("location.hash") === hash && await ev("location.search") === "?inv=" + CODE + "&sub=mlt", "reload keeps the address");
      await nav(base + hash);
      inv = JSON.parse(await ev("localStorage.getItem('nh:fp:inv')") || "null");
      ok(inv && inv.code === CODE, "invite kept when the page is opened without the query");
      ok(/[?&]inv=ABCDEFGH/.test(await ev("NH_FP.shareUrl()")) === false, "someone else's code is never passed on");

      /* --- the dialog, signed out --- */
      await modalOpen();
      const text = await ev("document.querySelector('.fp-card').innerText");
      ok(/You.re early to NerdHub/.test(text) && /Everything here stays open/.test(text) && /syncs your progress/.test(text), "dialog copy");
      ok(/Sign in with Google/.test(text) && /classmate.s invite is saved/.test(text), "sign-in button and saved-invite line");
      ok(!BANNED.test(text), "banned word in dialog: " + (text.match(BANNED) || [])[0]);
      geometry(await ev(GEO), "dialog");
      await shot(`${name}-${width}-${scheme}-dialog`);
      await modalClose();

      /* --- in-app browser: no sign-in button, a copyable link with the full address --- */
      await send("Emulation.setUserAgentOverride", { userAgent: WEBVIEWS[width < 700 ? 0 : 1] });
      await nav(base + "?inv=" + CODE + "&sub=mlt" + hash);
      await modalOpen();
      const wv = await ev("(function(){var c=document.querySelector('.fp-card');return {t:c.innerText,url:(c.querySelector('.fp-url')||{}).value,btn:!!c.querySelector('[data-act=signin]'),copy:!!c.querySelector('[data-act=copylink]')}})()");
      ok(!wv.btn && wv.copy && /Open this page in Chrome or Safari/.test(wv.t), "in-app browser shows the fallback only");
      ok(wv.url && wv.url.includes("inv=" + CODE) && wv.url.includes("sub=mlt") && wv.url.endsWith(hash), "copied link keeps ?inv, ?sub and #hash: " + wv.url);
      ok(await ev("location.search") === "?inv=" + CODE + "&sub=mlt", "address bar kept in the in-app browser");
      geometry(await ev(GEO), "in-app dialog");
      if (name === "hub" || name === "java") await shot(`${name}-${width}-${scheme}-webview`);
      await modalClose();
      await send("Emulation.setUserAgentOverride", { userAgent: defaultUA });

      /* --- signed in earlier: the pill and dialog come from the display cache --- */
      const month = P.utcMonth();
      const cache = { inviteCode: OWN, passesEarned: 3, passesAllocated: 2, subjectPasses: { mlt: 1, pdsa: 1 }, allAccessPasses: 1, monthKey: month, monthCount: 2, monthSubs: ["mlt", "pdsa"] };
      await ev(`localStorage.setItem('nh:fp:v1', ${JSON.stringify(JSON.stringify(cache))}),true`);
      strict = false;
      await nav(base + hash);
      ok(await ev("document.querySelector('.fp-pill').textContent") === "Passes · 3/25", "pill shows the passes: " + await ev("document.querySelector('.fp-pill').textContent"));
      geometry(await ev(GEO), "signed-in pill");
      const mine = await ev("NH_FP.shareUrl()");
      ok(mine.includes("inv=" + OWN) && !/utm_source/.test(mine) && mine.endsWith(hash) && !/sub=/.test(mine) && mine.includes(base), "signed-in share link is this page + #hash + ?inv, never ?sub: " + mine);
      await modalOpen();
      const ready = await ev("(function(){var c=document.querySelector('.fp-card');return {t:c.innerText,chips:c.querySelectorAll('.fp-chip').length,wa:(c.querySelector('[data-act=wa]')||{}).href||''}})()");
      ok(ready.t.includes(OWN) && /Passes:\s*1\s*unused of 3 earned/.test(ready.t), "balance and code: " + ready.t.slice(0, 160));
      ok(/This month:\s*2 \/ 3\s*subjects/.test(ready.t) && /All-Access Passes:\s*1/.test(ready.t), "month progress and All-Access count");
      ok(ready.chips === P.SUBJECTS.length, "one chip per subject: " + ready.chips);
      ok(ready.wa.startsWith("https://wa.me/?text=") && decodeURIComponent(ready.wa).includes("https://nerdhub.tech/?inv=" + OWN) && !/sub=|#/.test(decodeURIComponent(ready.wa).split("bank a Pass: ")[1] || "x#"), "WhatsApp link is the clean hub link: " + decodeURIComponent(ready.wa));
      await ev("window.__copied=null;Object.defineProperty(navigator,'clipboard',{value:{writeText:function(t){window.__copied=t;return Promise.resolve()}},configurable:true});document.querySelector('[data-act=copy]').click();true");
      await settle(150);
      ok(await ev("window.__copied") === "https://nerdhub.tech/?inv=" + OWN, "dialog Copy link is the clean hub link: " + await ev("window.__copied"));
      ok(await ev("document.querySelectorAll('.fp-chip').length") === P.SUBJECTS.length && await ev("document.querySelectorAll('.fp-chip.is-cur').length") <= 1, "every subject listed; at most one outlined");
      ok(!BANNED.test(ready.t), "banned word in signed-in dialog");
      geometry(await ev(GEO), "signed-in dialog");
      if (name === "hub" || name === "mlt") await shot(`${name}-${width}-${scheme}-ready`);
      await modalClose(true);
      /* a month that has passed counts for nothing */
      await ev(`localStorage.setItem('nh:fp:v1', ${JSON.stringify(JSON.stringify(Object.assign({}, cache, { monthKey: "2001-01" })))}),true`);
      await send("Page.reload"); await settle(400); await until("document.readyState==='complete'&&!!document.querySelector('.fp-pill')", "pill after reload"); await modalOpen();
      const om = await ev("document.querySelector('.fp-card').innerText");
      ok(/This month:\s*0 \/ 3/.test(om), "old month shows 0 / 3: " + om.replace(/\s+/g, " ").slice(0, 220));
      await modalClose(true);
      await ev("localStorage.clear(),true");
      await send("Page.navigate", { url: "about:blank" });   /* its delayed reconnect goes with the page, before strict mode comes back */
      strict = strictBase;
    }
  }

  /* on the hub, anonymous browsing (pill, Share, dialog closed) made no outside request at all: strict mode failed any */
  where = "anonymous";
  ok(external.filter(u => !SYNC.test(u)).length === 0, "only the optional sign-in libraries were ever requested");
  ch.proc.kill(); await srv.stop();
  console.log("founding_pass_browser_test: " + checks + " checks, " + problems.length + " problems, " + external.filter(u => !SYNC.test(u)).length + " external requests outside optional sign-in");
  if (problems.length) { console.log(problems.slice(0, 60).join("\n")); process.exit(1); }
  process.exit(0);
})().catch(e => { console.error(where, e); process.exit(2); });
