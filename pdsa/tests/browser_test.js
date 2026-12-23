#!/usr/bin/env node
/* Headless Chrome gate for the PDSA site (no npm: Node 22+): 24h Panic, the pinboard, bug reports, the
 * verification badge, and a walk over every route. Offline unless a step says otherwise; any request off the local
 * server is blocked and fails the run.
 * Usage: node tests/browser_test.js      (CHROME=/path to override, SHOTS=/dir to save screenshots) */
"use strict";
const SITE = {
  name: "pdsa", ns: "PDSA", syncName: "PDSA_SYNC", topics: 5, badge: "Traces Verified in Python",
  ready: "!!window.PDSA && !!document.querySelector('#app-top .rail-in') && !!document.querySelector('.topbar') && !!document.querySelector('#main h1, #main h2')",
  idle: "!!document.querySelector('#main h1, #main h2') && !document.querySelector('#main > .page > [role=status]')",
  pyqHash: "#topic-graphs/pyqs/6406531338308", itemId: "6406531338308", card: '[id="q-6406531338308"]', queueKey: "pdsa-q2-pendingReports",
  lessonHash: "#topic-graphs/dij", pyqListHash: "#topic-graphs/pyqs",
  topicMarks: 'var M={};N.manifest.topics.forEach(function(m){M[m.id]=N.topics[m.id].pyqs.reduce(function(a,q){return a+q.marks},0)});',
  papers: 'var papers=N.manifest.papers.slice().reverse(),all=[];N.manifest.topics.forEach(function(m){all=all.concat(N.topics[m.id].pyqs)});function ids(p){return all.filter(function(q){return q.exam===p}).map(function(q){return String(q.id)})}',
  routes: 'var R=["#home","#practice","#mock","#cards","#mistakes","#proof","#panic","#pinned","#score","#plan","#sheet","#things","#traps","#coverage","#examday","#backup","#glossary","#refresh","#exam","#cheatsheet","#analysis","#videos"];N.manifest.topics.forEach(function(m){var t=N.topics[m.id];R.push("#topic-"+m.id);t.sections.forEach(function(s){R.push("#topic-"+m.id+"/"+s.id)});["teacher","pyqs","remember","traps","compare","test","revise"].forEach(function(v){R.push("#topic-"+m.id+"/"+v)})});'
};
const http = require("http"), fs = require("fs"), path = require("path"), os = require("os"), { spawn } = require("child_process");
const ROOT = path.resolve(__dirname, "..");
const SHOTS = process.env.SHOTS || "";
const CHROME = process.env.CHROME || ["/Applications/Google Chrome.app/Contents/MacOS/Google Chrome", "/usr/bin/google-chrome", "/usr/bin/chromium", "/usr/bin/chromium-browser"].find(p => fs.existsSync(p));
const TYPES = { ".html": "text/html", ".js": "text/javascript", ".css": "text/css", ".svg": "image/svg+xml", ".woff2": "font/woff2", ".woff": "font/woff", ".ttf": "font/ttf", ".json": "application/json", ".png": "image/png" };
/* optional sync is the only code that would use the network; it is blocked here and has to fail silently */
const SYNC_HOSTS = /^https:\/\/(www\.gstatic\.com\/firebasejs\/|[\w-]+\.googleapis\.com\/|[\w-]+\.firebaseapp\.com\/)/;
const problems = [], requests = [], external = [];
let checks = 0, where = "start";
const fail = msg => { problems.push(where + ": " + msg); if (process.env.TRACE) console.log("fail", where, msg.slice(0, 300)) };
const check = (cond, msg) => { checks++; if (!cond) fail(msg) };
const sleep = ms => new Promise(r => setTimeout(r, ms));

function serve() {
  return new Promise(res => {
    const srv = http.createServer((req, rsp) => {
      const u = decodeURIComponent(req.url.split("?")[0]);
      requests.push(u);
      const f = (u.startsWith("/shared/") || !fs.existsSync(path.join(ROOT, u)) ? path.join(ROOT, "..", u) : path.join(ROOT, u === "/" ? "index.html" : u));
      if ((!f.startsWith(ROOT) && !f.startsWith(path.join(ROOT, "..") + path.sep)) || !fs.existsSync(f) || fs.statSync(f).isDirectory()) { rsp.writeHead(404); return rsp.end("not found"); }
      rsp.writeHead(200, { "Content-Type": TYPES[path.extname(f)] || "application/octet-stream" }); fs.createReadStream(f).pipe(rsp);
    });
    srv.listen(0, "127.0.0.1", () => res(srv));
  });
}
function launch() {
  return new Promise((res, rej) => {
    const dir = fs.mkdtempSync(path.join(os.tmpdir(), "marks-chrome-"));
    const p = spawn(CHROME, ["--headless=new", "--remote-debugging-port=0", "--user-data-dir=" + dir, "--no-first-run", "--no-default-browser-check", "--disable-extensions", "--disable-background-networking", "--disable-component-update", "--disable-sync", "--window-size=1280,900", "about:blank"], { stdio: ["ignore", "ignore", "pipe"] });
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
      if (u.startsWith(ORIGIN) || u.startsWith("data:") || u.startsWith("blob:")) send("Fetch.continueRequest", { requestId: p.requestId }).catch(() => {});
      else { external.push(u); if (!SYNC_HOSTS.test(u)) fail("external request " + u); send("Fetch.failRequest", { requestId: p.requestId, errorReason: "InternetDisconnected" }).catch(() => {}); }
    }
    if (m.method === "Runtime.exceptionThrown") fail("page error " + (p.exceptionDetails.exception && p.exceptionDetails.exception.description || p.exceptionDetails.text));
    if (m.method === "Runtime.consoleAPICalled" && (p.type === "error" || p.type === "assert")) fail("console." + p.type + " " + p.args.map(a => a.value || a.description).join(" "));
    if (m.method === "Log.entryAdded" && p.entry.level === "error" && !(SYNC_HOSTS.test(p.entry.url || "") && /ERR_INTERNET_DISCONNECTED/.test(p.entry.text))) fail("log error " + p.entry.text + " " + (p.entry.url || ""));
  });
  await send("Fetch.enable", { patterns: [{ urlPattern: "*" }] });
  for (const m of ["Page.enable", "Runtime.enable", "Network.enable", "Log.enable"]) await send(m);
  await send("Network.setCacheDisabled", { cacheDisabled: true });
  await send("Emulation.setEmulatedMedia", { features: [{ name: "prefers-reduced-motion", value: "reduce" }] });
  /* offline unless a step says otherwise */
  await send("Page.addScriptToEvaluateOnNewDocument", { source: 'Object.defineProperty(Navigator.prototype,"onLine",{get:function(){return !!window.__online}})' });
  async function ev(expr) {
    const r = await send("Runtime.evaluate", { expression: expr, awaitPromise: true, returnByValue: true });
    if (r.exceptionDetails) throw new Error("eval failed: " + (r.exceptionDetails.exception && r.exceptionDetails.exception.description || r.exceptionDetails.text) + "\n  in: " + expr.slice(0, 300));
    return r.result.value;
  }
  const run = body => ev(`(function(){${body}})()`);
  async function until(expr, what) { for (let i = 0; i < 150; i++) { try { if (await ev(expr)) return true } catch (e) {} await sleep(50) } checks++; fail("timed out waiting for " + (what || expr)); return false }
  async function size(w, h) { await send("Emulation.setDeviceMetricsOverride", { width: w, height: h, deviceScaleFactor: 1, mobile: w < 500 }) }
  async function load(hash) { where = "load " + hash; await send("Page.navigate", { url: "about:blank" }); await send("Page.navigate", { url: ORIGIN + "/index.html" + hash }); await until(SITE.ready, "boot"); await sleep(250) }
  async function reload() { await send("Page.reload"); await sleep(120); await until(SITE.ready, "reload"); await sleep(250) }
  async function go(hash) { where = hash; if (process.env.TRACE) console.log("go", hash, requests.length, problems.length); await ev(`location.hash=${JSON.stringify(hash)}`); await sleep(60); await until(SITE.idle, "page " + hash); await sleep(40) }
  async function shot(name) { if (!SHOTS) return; const r = await send("Page.captureScreenshot", { format: "png" }); fs.writeFileSync(path.join(SHOTS, SITE.name + "-" + name + ".png"), Buffer.from(r.data, "base64")) }
  const asked = f => requests.filter(u => u.endsWith(f)).length;
  const NS = SITE.ns;

  try {
    await size(1280, 900);
    /* ---------- 1. home: nothing extra is fetched ---------- */
    await load("#home"); where = "home boot";
    check(asked("/js/panic.js") === 0, "panic.js was fetched on #home");
    check(await run(`return !performance.getEntriesByType("resource").some(function(r){return /panic/.test(r.name)})&&!${NS}.pages.panic`), "Panic Mode is already loaded on #home");
    check(external.filter(u => !SYNC_HOSTS.test(u)).length === 0 && external.length === 0, "external requests at boot: " + external.join(" "));
    check(await run(`return !!document.querySelector('#main .mk-quick a[href="#panic"]')&&!!document.querySelector('#main .mk-quick a[href="#pinned"]')`), "no Panic Mode / Pinned entry on the home page");
    check(await run(`return !!document.querySelector('#app-top a[href="#panic"]')&&!!document.querySelector('.topbar a[href="#panic"]')`), "no Panic Mode entry in the nav");
    await shot("home");

    /* ---------- 2. Panic Mode ---------- */
    await go("#panic"); await until(`!!document.querySelector("#main .pm")`, "Panic Mode");
    check(asked("/js/panic.js") === 1, "panic.js fetched " + asked("/js/panic.js") + " times");
    const W = await run(`var N=${NS};${SITE.topicMarks}
      var shown=[].map.call(document.querySelectorAll('[data-pm=weight] > ol > li'),function(l){return l.dataset.topic});
      var total=0,k;for(k in M)total+=M[k];var run=shown.reduce(function(a,id){return a+M[id]},0),last=M[shown[shown.length-1]];
      return {total:total,run:run,without:run-last,sorted:shown.every(function(id,i){return !i||M[shown[i-1]]>=M[id]}),
        biggest:Object.keys(M).filter(function(id){return shown.indexOf(id)<0}).every(function(id){return M[id]<=last}),n:shown.length}`);
    check(W.n > 0 && W.run >= 0.8 * W.total && W.without < 0.8 * W.total, "top topics are not the smallest set reaching 80%: " + JSON.stringify(W));
    check(W.sorted && W.biggest, "top topics are not ranked by past marks");
    check(await run(`return document.querySelector('[data-pm=pins]').hidden`), "pinned block shown with nothing pinned");
    check(await run(`return document.querySelectorAll('[data-pm=traps] .pm-traps li').length>3&&document.querySelectorAll('[data-pm=cheat] .pm-dl > div').length>3`), "trap sheet or cheat strip is empty");
    await run(`document.querySelectorAll('#main details').forEach(function(d){d.open=true})`); await sleep(500);
    check(await run(`var g=[].slice.call(document.querySelectorAll('[data-pm=traps] .pm-group, [data-pm=cheat] .pm-group'));return g.length>=2*${SITE.topics}&&g.every(function(d){return d.querySelector('.pm-gb').textContent.trim().length>40})`), "a trap or cheat group stayed empty");
    check(await run(`return !document.querySelector('#main .katex-error')&&!/\\\`\\\`\\\`/.test(document.getElementById('main').innerText)`), "maths or code did not render");
    const links = await run(`return [].map.call(document.querySelectorAll('[data-pm=weight] a, [data-pm=traps] .pm-from'),function(a){return a.getAttribute('href')}).filter(function(h,i,a){return a.indexOf(h)===i})`);
    const SP = await run(`var N=${NS};${SITE.papers}
      return {latest:papers[0],three:papers.slice(0,3),ids:ids(papers[0]),n:papers.slice(0,3).map(function(p){return ids(p).length}),btn:[].map.call(document.querySelectorAll('.pm-paper'),function(b){return b.dataset.paper})}`);
    check(JSON.stringify(SP.btn) === JSON.stringify(SP.three), "sprint papers are " + SP.btn + ", expected " + SP.three);
    const leaked = () => run(`var h=document.getElementById('main').innerHTML;return ${JSON.stringify(SP.ids)}.filter(function(i){return h.indexOf(i)>=0}).length`);
    check(await leaked() === 0, "latest paper questions are on the page while locked");
    await run(`document.querySelector('.pm-paper[data-paper="${SP.latest}"]').click()`);
    check(await run(`return !!document.querySelector('.pm-lock')&&!document.querySelector('[data-pm=sprint] .qcard')`) && await leaked() === 0, "the latest paper opened without unlocking");
    await run(`document.querySelector('.pm-paper[data-paper="${SP.three[1]}"]').click()`);
    check(await run(`return document.querySelectorAll('[data-pm=sprint] .pm-sprintbody > .qcard').length`) === SP.n[1], "second paper does not show its " + SP.n[1] + " questions");
    check(await leaked() === 0, "latest paper leaked through another paper");
    await run(`document.querySelector('.pm-paper[data-paper="${SP.latest}"]').click();document.querySelector('[data-pm=unlock]').click()`);
    check(await run(`return document.querySelectorAll('[data-pm=sprint] .pm-sprintbody > .qcard').length`) === SP.n[0], "unlocking did not show the latest paper");
    check(links.length > 5, "too few jump links");
    for (const h of links) { await go(h); check(await run(`var m=document.getElementById('main');return !!m.querySelector('h1,h2')&&!/Something went wrong|Could not load/.test(m.textContent)`), "jump link does not open: " + h) }
    await go("#panic"); await until(`!!document.querySelector("#main .pm")`);
    check(asked("/js/panic.js") === 1, "panic.js fetched again on a second visit");

    /* ---------- 3. PYQ Proof and Panic Mode share the lock ---------- */
    await load("#home"); await go("#proof"); await until(`!!document.querySelector('[data-bt=toggle]')`, "PYQ Proof");
    await run(`document.querySelector('[data-bt=toggle]').click()`); await go("#panic"); await until(`!!document.querySelector("#main .pm")`);
    await run(`document.querySelector('.pm-paper[data-paper="${SP.latest}"]').click()`);
    check(await run(`return !document.querySelector('.pm-lock')`), "paper revealed in PYQ Proof is still locked in Panic Mode");
    await load("#panic"); await until(`!!document.querySelector("#main .pm")`);
    await run(`document.querySelector('.pm-paper[data-paper="${SP.latest}"]').click()`);
    check(await run(`return !!document.querySelector('.pm-lock')`), "the lock did not return on a new visit");

    /* ---------- 4. pins ---------- */
    await run(`localStorage.clear()`); await load("#home");
    await go(SITE.pyqHash); await until(`!!document.querySelector('#main .qcard .mk-star')`, "a star on a PYQ");
    check(await run(`return [].every.call(document.querySelectorAll('#main .qcard'),function(c){return !!c.querySelector(':scope > .qh .mk-star')&&!!c.querySelector(':scope > .qh .mk-report')})`), "a PYQ card lacks star or Report");
    const qkey = await run(`var b=document.querySelector(SITE_CARD+' .mk-star');b.click();return b.dataset.pinBtn`.replace("SITE_CARD", JSON.stringify(SITE.card)));
    check(await run(`var b=document.querySelector('[data-pin-btn="${qkey}"]');return b.getAttribute("aria-pressed")==="true"`), "star did not fill");
    check(await run(`return [].some.call(document.querySelectorAll('.mk-count'),function(e){return e.textContent==="1"})`), "count badge is not 1");
    await go(SITE.lessonHash); await until(`!!document.querySelector('#main .mk-bar .mk-star')`, "a star on a lesson card");
    const bkey = await run(`var all=document.querySelectorAll('#main .mk-bar .mk-star');var b=all[all.length>1?1:0];b.click();return b.dataset.pinBtn`);
    await reload(); await go(SITE.lessonHash);
    check(await run(`var b=document.querySelector('[data-pin-btn="${bkey}"]');return !!b&&b.getAttribute("aria-pressed")==="true"`), "lesson pin did not survive a reload");
    await go("#pinned");
    check(await run(`return document.querySelectorAll('.mk-list li').length===2`), "pinned page does not list both pins after reload");
    check(await run(`var t=[].map.call(document.querySelectorAll('.mk-tab'),function(b){return b.textContent}).join('|');return t==="All (2)|Past questions (1)|Lesson cards (1)"`), "filter tabs are wrong");
    await run(`document.querySelector('.mk-tab[data-f=q]').click()`);
    check(await run(`var l=document.querySelectorAll('.mk-list li');return l.length===1&&l[0].dataset.key==="${qkey}"`), "question filter is wrong");
    await run(`document.querySelector('.mk-tab[data-f=""]').click()`); await shot("pinned");
    await run(`document.querySelector('.mk-list li[data-key="${bkey}"] a').click()`); await sleep(800);
    check(await run(`var e=document.querySelector('[data-pin-key="${bkey}"]');if(!e)return false;var r=e.getBoundingClientRect();return r.bottom>0&&r.top<innerHeight`), "following a pinned lesson card does not bring it into view");
    await go(SITE.pyqListHash); await until(`!!document.querySelector('#f-pin')`, "Pinned only filter");
    await run(`var f=document.getElementById('f-pin');f.checked=true;f.dispatchEvent(new Event('change'));document.querySelectorAll('#main details.pgroup').forEach(function(d){d.open=true})`); await sleep(300);
    check(await run(`var c=document.querySelectorAll('#main .pgroup .qcard');return c.length===1&&!!c[0].querySelector('[data-pin-btn="${qkey}"]')`), "Pinned only filter does not show just the pinned question");
    await go("#panic"); await until(`!!document.querySelector("#main .pm")`);
    check(await run(`var s=document.querySelector('#main .pm .pm-sec');return s.dataset.pm==="pins"&&!s.hidden&&s.querySelectorAll('.mk-list li').length===2`), "pins are not at the top of Panic Mode");
    await shot("panic-pins");
    await run(`document.querySelector('[data-pm=pins] li[data-key="${bkey}"] .mk-unpin').click()`);
    check(await run(`return document.querySelectorAll('[data-pm=pins] .mk-list li').length===1`), "unpin in Panic Mode did not remove the item");
    await reload(); await go("#pinned");
    check(await run(`return document.querySelectorAll('.mk-list li').length===1`), "unpin did not survive a reload");
    check(await run(`var p=${NS}.load().pins["${bkey}"];return !!p&&p.on===0&&p.t>0`), "unpin left no record for sync");
    await run(`document.querySelector('.mk-unpin').click()`);
    check(await run(`return !!document.querySelector('.mk-empty')&&[].every.call(document.querySelectorAll('.mk-count'),function(e){return !e.textContent})`), "empty state or badge wrong after the last unpin");
    check(await run(`var m=${NS}.marks.merge,a={k:{on:0,t:5}},b={k:{on:1,t:3},j:{on:1,t:1}};var x=m(a,b),y=m(b,a);return x.k.on===0&&y.k.on===0&&x.j.on===1&&y.j.on===1`), "merge does not keep the newest pin change");
    await run(`var N=${NS};N.load().pins.bad={on:1,t:9,kind:"q",label:"<img src=x onerror=window.__xss=1>",sub:"x",href:"javascript:window.__xss=1"};N.save()`);
    await go("#home"); await go("#pinned"); await sleep(100);
    check(await run(`return !window.__xss&&!document.querySelector('#main img')&&document.querySelector('.mk-list a').getAttribute('href')==="#home"`), "a saved pin is not sanitised");
    await run(`localStorage.clear()`); await load("#home");

    /* ---------- 5. reports ---------- */
    const key = async (k, code, vk) => { await send("Input.dispatchKeyEvent", { type: "keyDown", key: k, code, windowsVirtualKeyCode: vk }); await send("Input.dispatchKeyEvent", { type: "keyUp", key: k, code, windowsVirtualKeyCode: vk }); await sleep(80) };
    await go(SITE.pyqHash); await until(`!!document.querySelector('#main .qcard .mk-report')`);
    await run(`document.querySelector(${JSON.stringify(SITE.card)}+' .mk-report').click()`);
    check(await run(`var d=document.querySelector('dialog.mk-dlg');return !!d&&d.open&&d.querySelectorAll('input[type=radio]').length===4`), "report dialog did not open with four reasons");
    check(await run(`return [].map.call(document.querySelectorAll('.mk-dlg input'),function(i){return i.value}).join('|')==="Wrong Answer|Typo / Wording|Visualizer Glitch|Other"`), "reasons differ");
    await key("a", "KeyA", 65);
    check(await run(`return !document.querySelector(${JSON.stringify(SITE.card)}+' .opt.sel')`), "a page shortcut acted behind the dialog");
    await key("Escape", "Escape", 27);
    check(await run(`return !document.querySelector('dialog.mk-dlg')`), "Escape did not close the dialog");
    await run(`document.querySelector(${JSON.stringify(SITE.card)}+' .mk-report').click();document.querySelector('.mk-dlg .mk-primary').click()`);
    check(await run(`return !document.querySelector('.mk-err').hidden&&${NS}.marks.pending().length===0`), "sent without a reason");
    await run(`document.querySelector('.mk-dlg input[value="Wrong Answer"]').click();document.querySelector('.mk-dlg textarea').value="  option B looks right  "`);
    await shot("report");
    await run(`document.querySelector('.mk-dlg .mk-primary').click()`); await sleep(120);
    check(await run(`return /saved on this device/i.test(document.querySelector('.mk-dlg h2').textContent)`), "no offline confirmation");
    const Q = await run(`return JSON.parse(localStorage.getItem(${JSON.stringify(SITE.queueKey)}))`);
    const r = Q && Q[0] || {};
    check(Q && Q.length === 1 && r.subject === SITE.name && r.itemId === SITE.itemId && r.route === SITE.pyqHash && !isNaN(Date.parse(r.timestamp)) && r.engineVersion === await ev(`${NS}.ENGINE_VERSION`) && r.reason === "Wrong Answer" && r.note === "option B looks right", "queued report is wrong: " + JSON.stringify(Q));
    check(Object.keys(r).sort().join() === "engineVersion,itemId,note,reason,rid,route,subject,timestamp", "report carries unexpected fields: " + Object.keys(r));
    await run(`window.__copied="";Object.defineProperty(navigator,"clipboard",{configurable:true,value:{writeText:function(t){window.__copied=t;return Promise.resolve()}}});[].filter.call(document.querySelectorAll('.mk-dlg button'),function(b){return b.textContent==="Copy report"})[0].click()`); await sleep(60);
    check(await run(`return JSON.parse(window.__copied).itemId===${JSON.stringify(SITE.itemId)}`), "Copy report did not copy the report");
    await run(`Object.defineProperty(navigator,"clipboard",{configurable:true,value:{writeText:function(){return Promise.reject(new Error("no"))}}});[].filter.call(document.querySelectorAll('.mk-dlg button'),function(b){return b.textContent==="Copy report"})[0].click()`); await sleep(60);
    check(await run(`var t=document.querySelector('.mk-dlg textarea.mk-copytext');return !t.hidden&&t.value.indexOf("Wrong Answer")>0`), "no manual copy fallback");
    await run(`document.querySelector('.mk-dlg .mk-done').click()`);
    await go(SITE.lessonHash); await until(`!!document.querySelector('#main .kicker .mk-report')`, "Report on a lesson section");
    check(await run(`var s=document.querySelectorAll('#main .kicker');return [].every.call(s,function(k){return !/^Lesson /.test(k.textContent)||!!k.querySelector('.mk-report')})`), "a lesson section lacks Report");
    await reload();
    check(await run(`return ${NS}.marks.pending().length===1`), "queued report lost on reload");
    await go("#pinned"); check(await run(`return /Reports waiting on this device \\(1\\)/.test(document.getElementById('main').textContent)`), "waiting reports are not listed");
    /* signed in and online, but the server refuses: stays queued, silently */
    await run(`window.__online=true;window.__sent=[];window.${SITE.syncName}={wipe:function(){return Promise.resolve()},report:function(){return Promise.reject(Object.assign(new Error("permission-denied"),{code:"permission-denied"}))}}`);
    await go(SITE.lessonHash); await run(`document.querySelector('#main .kicker .mk-report').click();document.querySelector('.mk-dlg input[value="Other"]').click();document.querySelector('.mk-dlg .mk-primary').click()`); await sleep(150);
    check(await run(`return /saved on this device/i.test(document.querySelector('.mk-dlg h2').textContent)&&${NS}.marks.pending().length===2&&/^lesson:/.test(${NS}.marks.pending()[1].itemId)`), "refused report was not queued");
    await run(`document.querySelector('.mk-dlg .mk-done').click()`);
    /* the server accepts: new report is sent, the queue drains */
    await run(`window.${SITE.syncName}.report=function(d){window.__sent.push(d);return Promise.resolve({id:"x"})}`);
    await run(`document.querySelector('#main .kicker .mk-report').click();document.querySelector('.mk-dlg input[value="Visualizer Glitch"]').click();document.querySelector('.mk-dlg .mk-primary').click()`); await sleep(150);
    check(await run(`return document.querySelector('.mk-dlg h2').textContent==="Report sent"&&window.__sent.length===1&&${NS}.marks.pending().length===2`), "accepted report was not sent");
    await run(`document.querySelector('.mk-dlg .mk-done').click();${NS}.marks.flush()`); await sleep(200);
    check(await run(`return window.__sent.length===3&&${NS}.marks.pending().length===0`), "waiting reports were not flushed");

    /* ---------- 6. trust badge and layout, two widths, both themes ---------- */
    const CONTRAST = `var cv=document.createElement("canvas").getContext("2d",{willReadFrequently:true});function rgb(s){cv.clearRect(0,0,1,1);cv.fillStyle=s;cv.fillRect(0,0,1,1);var d=cv.getImageData(0,0,1,1).data;return {c:[d[0],d[1],d[2]],a:d[3]/255}}
      function lum(c){var v=c.map(function(x){x/=255;return x<=0.03928?x/12.92:Math.pow((x+0.055)/1.055,2.4)});return .2126*v[0]+.7152*v[1]+.0722*v[2]}
      function ratio(e){var fg=rgb(getComputedStyle(e).color).c,bg=null,x=e,op=1;while(x){var s=getComputedStyle(x);op*=+s.opacity;var b=rgb(s.backgroundColor);if(!bg&&b.a>0.9)bg=b.c;x=x.parentElement}
        if(!bg)bg=[255,255,255];fg=fg.map(function(v,i){return v*op+bg[i]*(1-op)});var a=lum(fg),b2=lum(bg);return (Math.max(a,b2)+.05)/(Math.min(a,b2)+.05)}`;
    const NOWIDE = `var w=document.documentElement.clientWidth,out=[].filter.call(document.querySelectorAll('#main *, footer *, dialog *'),function(e){if(!e.getClientRects().length)return false;var r=e.getBoundingClientRect();if(r.right<=w+1)return false;var x=e.parentElement;while(x&&x.id!=="main"){if(/auto|scroll|hidden/.test(getComputedStyle(x).overflowX))return false;x=x.parentElement}return true});
      return document.documentElement.scrollWidth>w+1?"page scrolls sideways":out.length?"past the edge: "+out[0].tagName+"."+out[0].className:"ok"`;
    for (const [w, h] of [[1280, 900], [360, 740]]) for (const theme of ["light", "dark"]) {
      await size(w, h); await run(`localStorage.clear()`); await load("#home");
      await run(`document.documentElement.setAttribute("data-theme","${theme}")`);
      const tag = w + " " + theme;
      await run(`window.scrollTo({top:document.documentElement.scrollHeight,behavior:"instant"})`); await sleep(300); await run(`window.scrollTo({top:document.documentElement.scrollHeight,behavior:"instant"})`); await sleep(150); where = "badge " + tag;
      const B = await run(`${CONTRAST}var t=document.querySelector('footer .trust');if(!t)return null;var r=t.getBoundingClientRect(),rg=document.createRange();rg.selectNodeContents(t);var q=rg.getBoundingClientRect(),hit=document.elementFromPoint(q.left+q.width/2,q.top+q.height/2);
        return {text:t.textContent.trim(),ratio:ratio(t),seen:!!hit&&(hit===t||t.contains(hit)),w:r.width,left:q.left,right:q.right,size:parseFloat(getComputedStyle(t).fontSize)}`);
      check(B && B.text === SITE.badge, "badge text: " + (B && B.text));
      check(B && B.ratio >= 4.5, "badge contrast " + (B && B.ratio.toFixed(2)));
      check(B && B.seen && B.left >= 0 && B.right <= w, "badge is hidden or off screen " + JSON.stringify(B));
      check(B && B.size >= 11, "badge text too small");
      await shot("footer-" + w + "-" + theme);
      await run(`window.scrollTo({top:0,behavior:"instant"})`); await sleep(80);
      check(await run(NOWIDE) === "ok", "home " + tag + ": " + await run(NOWIDE));
      if (w > 1024) check(await run(`var b=document.querySelector('.topbar');var k=[].filter.call(b.children,function(e){return e.getClientRects().length});return b.scrollWidth<=b.clientWidth+1&&k.every(function(e){return e.getBoundingClientRect().right<=innerWidth+1})`), "top bar overflows");
      await shot("home-" + w + "-" + theme);
      await go(SITE.pyqHash); await until(`!!document.querySelector('#main .qcard .mk-star')`);
      await run(`document.querySelector(${JSON.stringify(SITE.card)}+' .mk-star').click()`);
      check(await run(NOWIDE) === "ok", "question " + tag + ": " + await run(NOWIDE));
      check(await run(`${CONTRAST}return [].every.call(document.querySelectorAll('#main .mk-star,#main .mk-report'),function(e){return ratio(e)>=4.5})`), "star or Report contrast below 4.5 " + tag);
      await shot("question-" + w + "-" + theme);
      await run(`document.querySelector(${JSON.stringify(SITE.card)}+' .mk-report').click()`); await sleep(80);
      check(await run(`var d=document.querySelector('dialog.mk-dlg').getBoundingClientRect();return d.left>=0&&d.right<=innerWidth&&d.top>=0&&d.bottom<=innerHeight+1`), "dialog does not fit " + tag);
      check(await run(`${CONTRAST}return [].every.call(document.querySelectorAll('.mk-dlg h2,.mk-dlg label,.mk-dlg p:not([hidden]),.mk-dlg button'),function(e){return ratio(e)>=4.5})`), "dialog contrast below 4.5 " + tag);
      await shot("dialog-" + w + "-" + theme);
      await run(`document.querySelector('.mk-dlg .mk-cancel').click()`);
      await go("#panic"); await until(`!!document.querySelector("#main .pm")`); await sleep(150);
      check(await run(NOWIDE) === "ok", "panic " + tag + ": " + await run(NOWIDE));
      check(await run(`${CONTRAST}return [].filter.call(document.querySelectorAll('.pm h1,.pm h2,.pm .pm-small,.pm .pm-links a,.pm .pm-ideas a,.pm .pm-paper small,.pm summary small,.pm .mk-list b,.pm .mk-list small'),function(e){return e.getClientRects().length&&ratio(e)<4.5}).length===0`), "Panic Mode text contrast below 4.5 " + tag);
      await shot("panic-" + w + "-" + theme);
      for (const to of ["traps", "cheat", "sprint"]) { await run(`document.querySelector('.pm-jb[data-to=${to}]').click()`); await sleep(120); await shot("panic-" + to + "-" + w + "-" + theme) }
      await run(`document.querySelectorAll('#main details').forEach(function(d){d.open=true});document.querySelector('.pm-paper[data-paper="${SP.three[1]}"]').click()`); await sleep(500);
      check(await run(NOWIDE) === "ok", "panic opened " + tag + ": " + await run(NOWIDE));
      await go("#pinned"); check(await run(NOWIDE) === "ok", "pinned " + tag + ": " + await run(NOWIDE));
    }
    /* the narrowest desktop widths: the top bar keeps one line and everything stays on screen */
    for (const w of [1001, 1025, 1100, 1280]) {
      await size(w, 800); await load("#home"); where = "top bar " + w;
      const T = await run(`var b=document.querySelector('.topbar'),out=[].filter.call(b.querySelectorAll('a,button'),function(e){if(!e.getClientRects().length||e.closest('.tm-p'))return false;var r=e.getBoundingClientRect();return r.right>innerWidth+1||r.left<-1});
        var tall=[].filter.call(b.querySelectorAll('.tb-nav > a, .tb-nav .tm-b'),function(e){return e.getClientRects().length&&e.getBoundingClientRect().height>46});
        return out.length?"off screen: "+out[0].textContent:tall.length?"wraps: "+tall[0].textContent:"ok"`);
      check(T === "ok", T); await shot("topbar-" + w);
    }
    await size(1280, 900);

    /* ---------- 7. every route still draws, offline ---------- */
    await run(`localStorage.clear()`); await load("#home");
    const routes = await run(`var N=${NS};${SITE.routes}return R`);
    for (const h of routes) {
      await go(h); await sleep(30);
      check(await run(`var m=document.getElementById('main'),t=m.innerText||"";return !!t.trim()&&!/Something went wrong|Could not load, try again|Unknown block type/.test(t)&&!m.querySelector('.katex-error,.bad-block')`), "route broken: " + h);
      await run(`document.querySelectorAll('#main details').forEach(function(d){d.open=true})`); await sleep(40);
    }
    where = "end";
    check(external.length === 0, "external requests while offline: " + external.join(" "));
    /* the page believes it is online: optional sync tries to load, is blocked, and must stay quiet */
    /* sync.js loads Firebase only where a sign-in is stored, so give this online load one */
    await send("Page.addScriptToEvaluateOnNewDocument", { source: "window.__online=true;if(location.protocol!=='about:')localStorage.setItem('firebase:authUser:test','{}')" });
    await load("#home"); await sleep(1200); where = "online boot";
    check(external.every(u => SYNC_HOSTS.test(u)), "unexpected external request: " + external.join(" "));
    check(asked("/js/panic.js") > 0 && await run(`return !${NS}.pages.panic`), "Panic Mode loaded on an online home boot");
    console.log(routes.length + " routes walked");
  } catch (e) { fail("test crashed: " + e.stack) }
  ch.proc.kill(); srv.close();
  await sleep(200); try { fs.rmSync(ch.dir, { recursive: true, force: true }) } catch (e) {}
  [...new Set(problems)].forEach(p => console.log("FAIL " + p));
  console.log(SITE.name + " marks browser test: " + checks + " checks, " + problems.length + " failures");
  console.log(problems.length ? "FAIL" : "PASS");
  process.exit(problems.length ? 1 : 0);
})();
