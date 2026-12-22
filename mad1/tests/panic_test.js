#!/usr/bin/env node
/* 24h Panic Mode, pinboard, bug reports and the trust line, in headless Chrome, offline (same rules as browser_test.js).
 * Usage: node tests/panic_test.js [--shots DIR]     (needs Google Chrome or CHROME=/path; no npm packages) */
"use strict";
const http = require("http"), fs = require("fs"), path = require("path"), os = require("os"), { spawn } = require("child_process");
const ROOT = path.resolve(__dirname, "..");
const SHOTS = process.argv.includes("--shots") ? process.argv[process.argv.indexOf("--shots") + 1] : null;
const CHROME = process.env.CHROME || ["/Applications/Google Chrome.app/Contents/MacOS/Google Chrome", "/usr/bin/google-chrome", "/usr/bin/chromium", "/usr/bin/chromium-browser"].find(p => fs.existsSync(p));
const TYPES = { ".html": "text/html", ".js": "text/javascript", ".css": "text/css", ".svg": "image/svg+xml", ".woff2": "font/woff2", ".woff": "font/woff", ".ttf": "font/ttf" };
const SYNC_HOSTS = /^https:\/\/(www\.gstatic\.com\/firebasejs\/|[\w-]+\.googleapis\.com\/|[\w-]+\.firebaseapp\.com\/)/;
const LAZY = ["/js/panic.js", "/js/data/backtest.js"];
const sleep = ms => new Promise(r => setTimeout(r, ms));
const problems = [], requests = [], external = [], failing = {};
let checks = 0, where = "start", expecting = false;
const fail = m => problems.push(where + ": " + m);

function serve() {
  return new Promise(res => {
    const srv = http.createServer((req, rsp) => {
      const u = decodeURIComponent(req.url.split("?")[0]);
      requests.push(u);
      const k = Object.keys(failing).find(x => u.endsWith(x) && failing[x] > 0);
      if (k) { failing[k]--; rsp.writeHead(503, { "Cache-Control": "no-store" }); return rsp.end("unavailable"); }
      const f = (u.startsWith("/shared/") || !fs.existsSync(path.join(ROOT, u)) ? path.join(ROOT, "..", u) : path.join(ROOT, u === "/" ? "index.html" : u));
      if ((!f.startsWith(ROOT) && !f.startsWith(path.join(ROOT, "..") + path.sep)) || !fs.existsSync(f) || fs.statSync(f).isDirectory()) { rsp.writeHead(404); return rsp.end("not found"); }
      rsp.writeHead(200, { "Content-Type": TYPES[path.extname(f)] || "application/octet-stream" }); fs.createReadStream(f).pipe(rsp);
    });
    srv.listen(0, "127.0.0.1", () => res(srv));
  });
}
function launch() {
  return new Promise((res, rej) => {
    const dir = fs.mkdtempSync(path.join(os.tmpdir(), "mad1-panic-"));
    const p = spawn(CHROME, ["--headless=new", "--remote-debugging-port=0", "--user-data-dir=" + dir, "--no-first-run", "--no-default-browser-check", "--disable-extensions", "--disable-background-networking", "--disable-component-update", "--disable-sync", "--window-size=1280,900", "about:blank"], { stdio: ["ignore", "ignore", "pipe"] });
    let buf = "";
    p.stderr.on("data", d => { buf += d; const m = buf.match(/DevTools listening on (ws:\/\/\S+)/); if (m) res({ proc: p, ws: m[1] }); });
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
      if (u.startsWith(ORIGIN) || u.startsWith("data:") || u.startsWith("blob:") || u.startsWith("about:")) send("Fetch.continueRequest", { requestId: p.requestId }).catch(() => {});
      else { external.push(u); if (!SYNC_HOSTS.test(u)) fail("blocked external request " + u); send("Fetch.failRequest", { requestId: p.requestId, errorReason: "InternetDisconnected" }).catch(() => {}); }
    }
    if (m.method === "Runtime.exceptionThrown") fail("page error " + (p.exceptionDetails.exception && p.exceptionDetails.exception.description || p.exceptionDetails.text));
    if (m.method === "Runtime.consoleAPICalled" && (p.type === "error" || p.type === "assert")) fail("console." + p.type + " " + p.args.map(a => a.value || a.description).join(" "));
    if (m.method === "Log.entryAdded" && p.entry.level === "error" && !(expecting && /503/.test(p.entry.text)) && !(SYNC_HOSTS.test(p.entry.url || "") && /ERR_INTERNET_DISCONNECTED/.test(p.entry.text))) fail("log error " + p.entry.text + " " + (p.entry.url || ""));
  });
  await send("Fetch.enable", { patterns: [{ urlPattern: "*" }] });
  await Promise.all(["Page.enable", "Runtime.enable", "Network.enable", "Log.enable"].map(m => send(m)));
  await send("Network.setCacheDisabled", { cacheDisabled: true });
  /* no service worker: the files it saves for later are not files the page asked for */
  await send("Page.addScriptToEvaluateOnNewDocument", { source: "delete Navigator.prototype.serviceWorker" });
  async function ev(expr) {
    const r = await send("Runtime.evaluate", { expression: expr, awaitPromise: true, returnByValue: true });
    if (r.exceptionDetails) throw new Error("eval failed: " + (r.exceptionDetails.exception && r.exceptionDetails.exception.description || r.exceptionDetails.text) + "\n  in: " + expr.slice(0, 200));
    return r.result.value;
  }
  let n = 0;
  async function load(hash) {
    where = "load " + (hash || "");
    await send("Page.navigate", { url: ORIGIN + "/index.html?p=" + (++n) + (hash || "") });
    for (let i = 0; i < 100; i++) { await sleep(100); try { if (await ev("document.documentElement.dataset.ready==='1'&&!document.documentElement.dataset.loading&&location.search==='?p=" + n + "'")) return; } catch (e) {} }
    throw new Error("site did not boot " + hash);
  }
  async function idle() { for (let i = 0; i < 200; i++) { if (!(await ev("!!document.documentElement.dataset.loading"))) return; await sleep(50); } fail("page stayed loading"); }
  async function visit(hash) { where = hash; await ev(`location.hash=${JSON.stringify(hash)}`); await sleep(80); await idle(); await sleep(60); }
  async function expect(name, body) { checks++; where = name; const r = await ev(`(function(){${body}})()`); if (r !== "ok") fail(r); }
  const ok = (cond, msg) => { checks++; if (!cond) fail(msg); };
  const asked = f => requests.filter(u => u === f).length;
  const click = sel => ev(`(document.querySelector(${JSON.stringify(sel)}).click(),true)`);

  /* ---------- boot: nothing of Panic Mode, no new network ---------- */
  await load(); await ev(`(APP.resetState(),localStorage.clear(),APP.setTheme(false),location.hash="#home",true)`);
  requests.length = 0; external.length = 0; await load("#home"); await sleep(700);
  where = "boot";
  const html = fs.readFileSync(path.join(ROOT, "index.html"), "utf8");
  const bootScripts = [...html.matchAll(/<script src="([^"]+)"/g)].map(m => path.posix.normalize("/" + m[1])).sort();
  const got = requests.filter(u => u.endsWith(".js") && !/^\/(pwa|shared\/(analytics|founding-pass))\.js$/.test(u)).sort();   /* pwa.js and the two it adds are on every page */
  ok(got.join() === bootScripts.join(), "scripts at #home differ from index.html: " + got.join(" "));
  ok(!LAZY.some(asked), "Panic Mode files fetched at #home");
  ok(!requests.some(u => /\/js\/data\/(topic-|stages-|pyqs\/|teacher)/.test(u)), "data files fetched at #home");
  ok(external.every(u => SYNC_HOSTS.test(u) && !/firestore\.googleapis/.test(u)), "unexpected external request at boot " + external.join(" "));
  const bootCount = got.length;
  await expect("home entries", `var m=document.getElementById("main"),t=m.querySelector(".trust");
    if(!t||t.textContent.trim()!=="Routes, Jinja2 & SQL Verified in Python & SQLite")return "trust line: "+(t&&t.textContent);
    if(!m.querySelector(".panic-cta a[href='#panic']"))return "no home entry";
    if(!document.querySelector(".tb-nav a.tb-panic[href='#panic']"))return "no top bar entry";
    if(!document.querySelector("#app-top .nav a[href='#panic']"))return "no menu entry";
    if(!document.querySelector("#app-top .nav a[href='#pinned']"))return "no pinned entry";
    return document.querySelector(".tb-nav .tb-panic").getClientRects().length?"ok":"top bar entry hidden at 1280"`);

  /* ---------- Panic Mode ---------- */
  requests.length = 0; await click(".panic-cta a[href='#panic']"); await sleep(100); await idle();
  where = "panic load"; ok(LAZY.every(f => asked(f) === 1), "expected one request per Panic Mode file, saw " + LAZY.map(asked));
  await visit("#home"); await visit("#panic"); ok(LAZY.every(f => asked(f) === 1), "a Panic Mode file was fetched twice");
  await expect("top topics", `var A=APP,sum={},total=0;A.allPyqs("q2","exam").forEach(function(q){sum[q.topicId]=(sum[q.topicId]||0)+ +q.marks;total+=+q.marks});
    var order=Object.keys(sum).sort(function(a,b){return sum[b]-sum[a]}),want=[],run=0;order.some(function(id){want.push(id);run+=sum[id];return run>=0.8*total});
    var li=[].slice.call(document.querySelectorAll(".pn-top>li"));if(li.map(function(l){return l.dataset.topic}).join()!==want.join())return "topics "+li.map(function(l){return l.dataset.topic})+" want "+want;
    if(li.some(function(l){return +l.dataset.marks!==sum[l.dataset.topic]}))return "marks differ";
    if(document.querySelector("[data-pn=share]").textContent.indexOf(want.length+" topics hold "+A.fmt(run)+" of "+A.fmt(total))<0)return "share line";
    return li.every(function(l){return l.querySelectorAll(".pn-links a").length===4})?"ok":"jump links missing"`);
  await expect("cheat and trap sheet", `var R=APP.panicRef;if(document.querySelectorAll(".pn-card[data-card]").length!==8)return "cards "+document.querySelectorAll(".pn-card[data-card]").length;
    if(document.querySelectorAll(".pn-status tbody tr").length!==R.status.length)return "status rows";
    if(document.querySelectorAll(".pn-break").length!==R.breaks.length)return "break cards";
    if(document.querySelectorAll(".pn-more").length!==8)return "topic trap lists";
    if(!document.querySelector('[data-card="sys-perf"] dd'))return "no formulas from the topic data";
    if(document.querySelector("#main .katex-error"))return "katex error";
    return document.getElementById("pn-pins").hidden?"ok":"pins section shown with no stars"`);
  await expect("css traps follow the browser cascade", `var bad=[];APP.panicRef.breaks.filter(function(b){return b.css}).forEach(function(b){var f=document.createElement("iframe");document.body.appendChild(f);var d=f.contentDocument;
    d.body.innerHTML=b.css.html;var s=d.createElement("style");s.textContent=b.css.rules;d.head.appendChild(s);var got=f.contentWindow.getComputedStyle(d.querySelector("p")).color;f.remove();if(got!==b.css.want)bad.push(b.id+" "+got)});return bad.length?bad.join():"ok"`);
  /* every jump link opens a real page */
  const links = await ev(`[].slice.call(document.querySelectorAll(".pn-top a,.pn-rest a,.pn-card h3 a")).map(function(a){return a.getAttribute("href")})`);
  for (const h of [...new Set(links)]) { await visit(h); await expect("jump " + h, `return location.hash.indexOf("#topic/")===0&&!/Something went wrong|No topic/.test(document.getElementById("main").innerText)&&document.querySelector("#main h1")?"ok":"dead link"`); }

  /* ---------- latest three papers, with the latest one locked ---------- */
  const LOCKED = `var A=APP,m=document.getElementById("main"),h=m.innerHTML,ids=A.backtest.items.map(function(x){return x.latestId});
    var hit=ids.filter(function(i){return h.indexOf(i)>=0});if(hit.length)return "latest ids in the page: "+hit.slice(0,3);if(m.querySelector(".qcard")&&location.hash.indexOf("paper")>0)return "cards while locked";return "ok"`;
  await visit("#panic"); await expect("locked sprint list", LOCKED);
  const papers = await ev(`[].slice.call(document.querySelectorAll(".pn-papers li")).map(function(l){return l.dataset.paper})`);
  await expect("three newest papers", `var A=APP,p={};A.allPyqs("q2","exam").forEach(function(q){p[q.paper]=1});var want=Object.keys(p).sort(function(a,b){return A.paperTime(b)-A.paperTime(a)}).slice(0,3);
    var li=[].slice.call(document.querySelectorAll(".pn-papers li"));if(li.map(function(l){return l.dataset.paper}).join()!==want.join())return "papers "+li.map(function(l){return l.dataset.paper});
    if(want[0]!==A.backtest.paper)return "latest differs from the backtest";return li[0].querySelector("[data-unlock]")&&!li[0].querySelector("a")&&li[1].querySelector("a")&&li[2].querySelector("a")?"ok":"wrong controls"`);
  for (const p of papers.slice(1)) { await visit("#panic/paper/" + encodeURIComponent(p)); await expect("sprint " + p, `var A=APP,w=A.allPyqs("q2","exam").filter(function(q){return q.paper===${JSON.stringify(p)}}),c=document.querySelectorAll("#main .qcard");return c.length===w.length&&c.length>0?"ok":c.length+" cards for "+w.length`); }
  await visit("#panic/paper/" + encodeURIComponent(papers[0])); await expect("latest sprint locked by address", LOCKED);
  await ev(`(APP.setExpand(true),true)`); await sleep(300); await expect("expand all keeps the lock", LOCKED); await ev(`(APP.setExpand(false),true)`); await sleep(200); await idle();
  await click("#main [data-unlock]"); await sleep(150);
  await expect("unlocked", `var A=APP,c=document.querySelectorAll("#main .qcard");return c.length===A.backtest.items.length?"ok":c.length+" cards"`);
  await load("#panic/paper/" + encodeURIComponent(papers[0])); await expect("locked again after reload", LOCKED);

  /* ---------- the three tries ---------- */
  expecting = true;
  await load("#home"); requests.length = 0; failing[LAZY[0]] = 2; await visit("#panic"); await sleep(1800); await idle();
  await expect("retry", `return document.querySelector(".pn-top")?"ok":"did not load on the third try"`); ok(asked(LAZY[0]) === 3, "expected 3 attempts, saw " + asked(LAZY[0]));
  await load("#home"); failing[LAZY[0]] = 3; await visit("#panic"); await sleep(1800); await idle();
  await expect("failure", `return document.getElementById("b-retry")?"ok":"no retry box"`);
  await click("#b-retry"); await sleep(200); await idle(); await expect("recovery", `return document.querySelector(".pn-top")?"ok":"retry did not recover"`);
  expecting = false;

  /* ---------- pinboard ---------- */
  await ev(`(APP.resetState(),APP.setTheme(false),true)`);
  const uid = await ev(`APP.toc["flask-core"].pyqs[0].uid`);
  await load("#pyq/" + uid);
  await expect("star on a question", `var b=document.querySelector("#main .qcard .qh .pinbtn");if(!b||b.getAttribute("aria-pressed")!=="false")return "no empty star";b.click();
    var p=APP.load().pins["pyq:${uid}"];return b.getAttribute("aria-pressed")==="true"&&p&&p.on&&p.href==="#pyq/${uid}"&&document.querySelector("#app-top .pin-n").textContent==="1"?"ok":"star not saved or counted"`);
  await load("#pyq/" + uid); await expect("star survives reload", `return document.querySelector("#main .qcard .pinbtn").getAttribute("aria-pressed")==="true"&&document.querySelector("#app-top .pin-n").textContent==="1"?"ok":"lost on reload"`);
  const warn = await ev(`APP.ensureExam("q2").then(function(){var o=null;APP.manifest.topics.forEach(function(m){APP.topics[m.id].sections.forEach(function(s){if(!o&&s.core.some(function(b){return b.t==="co"&&b.kind==="warn"}))o={t:m.id,s:s.id}})});return o})`);
  await visit("#topic/" + warn.t + "/lesson/" + warn.s);
  await expect("stars on lesson traps", `var sec=document.getElementById("s-${warn.s}"),a=sec.querySelector(".co.warn .pinbtn"),b=sec.querySelector(".mistakes .pinbtn");if(!a||!b)return "trap "+!!a+" mistakes "+!!b;a.click();b.click();return APP.pinList().length===3?"ok":"pins "+APP.pinList().length`);
  await visit("#panic");
  await expect("pins on top of Panic Mode", `var s=document.getElementById("pn-pins");if(s.hidden||s.querySelectorAll(".pinrow").length!==3)return "rows "+s.querySelectorAll(".pinrow").length;
    if(s.compareDocumentPosition(document.getElementById("pn-top"))!==Node.DOCUMENT_POSITION_FOLLOWING)return "not above the topics";
    var b=document.querySelector(".pn-break .pinbtn");b.click();return s.querySelectorAll(".pinrow").length===4&&s.querySelector(".pin-n").textContent==="4"?"ok":"new star did not appear at once"`);
  const brk = await ev(`APP.pinList()[0].href`);
  await visit("#pinned");
  await expect("pinned view and filters", `var rows=function(){return document.querySelectorAll("#main .pinrow").length},f=function(k){document.querySelector('.pin-filters [data-f="'+k+'"]').click()};
    if(rows()!==4)return "all "+rows();f("pyq");if(rows()!==1)return "questions "+rows();f("trap");if(rows()!==3)return "traps "+rows();f("");
    var bad=[].slice.call(document.querySelectorAll("#main .pinrow a")).filter(function(a){return !/^#(pyq|topic|panic)\\//.test(a.getAttribute("href"))});if(bad.length)return "odd link "+bad[0].getAttribute("href");
    document.querySelector('#main .pinrow[data-key="pyq:${uid}"] .pinbtn').click();
    var p=APP.load().pins["pyq:${uid}"];return rows()===3&&p&&p.on===false&&document.querySelector("#app-top .pin-n").textContent==="3"?"ok":"unpin not instant"`);
  await load("#pinned"); await expect("unpin survives reload", `return document.querySelectorAll("#main .pinrow").length===3&&!APP.isPinned("pyq:${uid}")?"ok":"came back"`);
  await visit(brk); await sleep(150); await expect("pinned trap link", `var c=document.getElementById("pn-b-"+${JSON.stringify(brk)}.split("/").pop());if(!c)return "no card";var r=c.getBoundingClientRect();return r.top<innerHeight&&r.bottom>0?"ok":"not scrolled to "+r.top`);
  await expect("merge keeps the later choice", `var A=APP,local=JSON.parse(JSON.stringify(A.load())),old={pins:{"pyq:${uid}":{on:true,t:1,kind:"pyq",title:"x",href:"#pinned"},"trap:other":{on:true,t:2,kind:"trap",title:"o",href:"#pinned"}}};
    var m=A.mergeState(local,old),m2=A.mergeState(old,local);return !m.pins["pyq:${uid}"].on&&!m2.pins["pyq:${uid}"].on&&m.pins["trap:other"].on&&m2.pins["trap:other"].on?"ok":"merge brought an unpinned star back or lost one"`);
  await expect("export, import and hostile data", `var A=APP,s=A.exportState();A.resetState();A.importState(s);if(A.pinList().length!==3)return "export lost pins";
    var o=JSON.parse(s);o.state.pins={"x":{on:true,t:9,kind:"trap",title:"<img src=x onerror=window.__xss=1>",sub:"<img src=x>",href:"javascript:window.__xss=2"}};A.importState(JSON.stringify(o));location.hash="#pinned";A.route();
    var a=document.querySelector("#main .pinrow a");return a&&a.getAttribute("href")==="#pinned"&&!document.querySelector("#main img")&&!window.__xss?"ok":"unsafe pin rendering"`);
  await ev(`(APP.resetState(),APP.route(),true)`); await sleep(60);
  await expect("empty pinboard", `return document.querySelector("#main .pin-empty")&&document.querySelector("#app-top .pin-n").textContent===""?"ok":"no empty state"`);

  /* ---------- reports ---------- */
  await ev(`(localStorage.removeItem(APP.reportKey()),true)`);
  await load("#pyq/" + uid); await sleep(500);
  requests.length = 0;
  await expect("report dialog", `var b=document.querySelector("#main .qcard .qh .rptbtn");if(!b)return "no button";b.focus();b.click();var d=document.querySelector("dialog.rpt");if(!d||!d.open)return "no dialog";
    var r=[].slice.call(d.querySelectorAll("input[name=why]")).map(function(i){return i.value}).join("|");if(r!=="Wrong Answer|Typo / Wording|Visualizer Glitch|Other")return r;
    d.querySelector("[type=submit]").click();if(!/Pick a reason/.test(d.textContent))return "submitted without a reason";return APP.reportQueue().length?"queued without a reason":"ok"`);
  await ev(`(document.querySelector("dialog.rpt textarea").focus(),true)`);
  await send("Input.dispatchKeyEvent", { type: "keyDown", key: "a", code: "KeyA", text: "a", windowsVirtualKeyCode: 65 }); await send("Input.dispatchKeyEvent", { type: "keyUp", key: "a", code: "KeyA", windowsVirtualKeyCode: 65 });
  await ev(`(document.querySelector("dialog.rpt input[type=radio]").focus(),true)`);
  await send("Input.dispatchKeyEvent", { type: "keyDown", key: "b", code: "KeyB", text: "b", windowsVirtualKeyCode: 66 }); await send("Input.dispatchKeyEvent", { type: "keyUp", key: "b", code: "KeyB", windowsVirtualKeyCode: 66 });
  await expect("typing does not answer the card", `return document.querySelector("#main .opt.sel")?"an option got picked":"ok"`);
  await ev(`(function(){var d=document.querySelector("dialog.rpt");d.querySelector('input[value="Typo / Wording"]').click();d.querySelector("textarea").value="  second line is wrong  ";d.querySelector("[type=submit]").click();return true})()`); await sleep(400);
  await expect("offline fallback", `var d=document.querySelector("dialog.rpt"),s=d.querySelector(".rpt-done");if(!s||s.dataset.state!=="saved")return "state "+(s&&s.textContent);
    var q=APP.reportQueue();if(q.length!==1)return "queue "+q.length;var x=q[0].doc;
    if(Object.keys(x).sort().join()!=="itemId,note,reason,route,subject,timestamp")return "fields "+Object.keys(x);
    if(x.subject!=="mad1"||x.itemId!=="${uid}"||x.route!=="#pyq/${uid}"||x.reason!=="Typo / Wording"||x.note!=="second line is wrong"||Math.abs(Date.now()-x.timestamp)>60000)return JSON.stringify(x);
    return d.querySelector("[data-copy]")?"ok":"no copy button"`);
  await ev(`(Object.defineProperty(navigator,"clipboard",{configurable:true,value:{writeText:function(t){window.__copied=t;return Promise.resolve()}}}),document.querySelector("dialog.rpt [data-copy]").click(),true)`); await sleep(80);
  await expect("copy report", `var t=window.__copied||"";return /itemId: ${uid}/.test(t)&&/reason: Typo \\/ Wording/.test(t)&&/subject: mad1/.test(t)&&/timestamp: \\d{4}-/.test(t)?"ok":"copied "+t`);
  await ev(`(Object.defineProperty(navigator,"clipboard",{configurable:true,value:{writeText:function(){return Promise.reject(new Error("blocked"))}}}),document.querySelector("dialog.rpt [data-copy]").click(),true)`); await sleep(80);
  await expect("copy blocked", `var t=document.querySelector("dialog.rpt .rpt-text");return t&&/itemId/.test(t.value)?"ok":"no text to select"`);
  await send("Input.dispatchKeyEvent", { type: "keyDown", key: "Escape", code: "Escape", windowsVirtualKeyCode: 27 }); await send("Input.dispatchKeyEvent", { type: "keyUp", key: "Escape", code: "Escape", windowsVirtualKeyCode: 27 }); await sleep(120);
  await expect("escape closes", `return document.querySelector("dialog.rpt")?"still open":"ok"`);
  ok(!requests.length, "reporting while sync is unavailable made requests: " + requests.join(" "));
  await load("#pyq/" + uid); await expect("queue survives reload", `return APP.reportQueue().length===1?"ok":"lost"`);
  const file = reason => `(function(){document.querySelector("#main .rptbtn").click();var d=document.querySelector("dialog.rpt");d.querySelector('input[value="${reason}"]').click();d.querySelector("[type=submit]").click();return true})()`;
  const state = want => `var s=document.querySelector("dialog.rpt .rpt-done");return s&&s.dataset.state==="${want}"?"ok":"state "+(s&&s.textContent)`;
  const shut = () => ev(`(document.querySelector("dialog.rpt [data-close]").click(),true)`);
  await ev(`(window.APP_SYNC.report=function(){return Promise.reject(new Error("permission-denied"))},true)`);
  await ev(file("Other")); await sleep(200); await expect("rejected send is kept", state("saved")); await expect("rejected queue", `return APP.reportQueue().length===2?"ok":"queue "+APP.reportQueue().length`); await shut();
  await ev(`(window.APP_SYNC.report=function(){return new Promise(function(){})},true)`);
  await ev(file("Other")); await sleep(6600); await expect("a hanging send times out", state("saved")); await shut();
  await ev(`(window.__sent=[],window.APP_SYNC.report=function(d,id){window.__sent.push(id);return Promise.resolve()},true)`);
  await send("Network.emulateNetworkConditions", { offline: true, latency: 0, downloadThroughput: -1, uploadThroughput: -1 });
  await ev(file("Wrong Answer")); await sleep(200); await expect("offline browser", state("saved")); await expect("offline does not try", `return window.__sent.length?"tried while offline":"ok"`); await shut();
  await send("Network.emulateNetworkConditions", { offline: false, latency: 0, downloadThroughput: -1, uploadThroughput: -1 });
  await ev(file("Visualizer Glitch")); await sleep(400); await expect("sent", state("sent"));
  await expect("waiting reports follow", `var s=window.__sent;return APP.reportQueue().length===0&&s.length===5&&new Set(s).size===5?"ok":"queue "+APP.reportQueue().length+" sent "+s.length`); await shut();
  await visit("#topic/" + warn.t + "/lesson/" + warn.s);
  await expect("report on a lesson", `var secs=document.querySelectorAll("#main .chap-sec[data-sec]:not([data-sec=''])"),all=[].slice.call(secs).every(function(s){return s.querySelector(".lacts .rptbtn")});if(!all)return "a lesson has no Report";
    document.querySelector("#s-${warn.s} .lacts .rptbtn").click();var d=document.querySelector("dialog.rpt");return d&&d.querySelector(".rpt-item").textContent==="lesson:${warn.t}/${warn.s}"?"ok":"wrong item"`);
  await ev(`(location.hash="#home",true)`); await sleep(150); await expect("leaving closes the dialog", `return document.querySelector("dialog.rpt")?"still open":"ok"`);
  await visit("#mock");

  /* ---------- widths and themes ---------- */
  const LAYOUT = `var out=[],v=document.documentElement.clientWidth,w=document.documentElement.scrollWidth;if(w>v+1)out.push("page "+w+" > "+v);
    [].slice.call(document.querySelectorAll("#main *,dialog.rpt,dialog.rpt *,.topbar *")).forEach(function(e){var r=e.getBoundingClientRect();if(!r.width||e.closest(".tw,.cb,.katex,svg,.mapwrap,.tabs,.ttabs,.tm-p"))return;if(r.right>v+1||r.left<-1)out.push("sticks out "+e.tagName+"."+e.getAttribute("class")+" in "+e.parentNode.tagName+"."+e.parentNode.className+" > "+e.parentNode.parentNode.className+" ["+Math.round(r.left)+","+Math.round(r.right)+"] "+e.textContent.slice(0,40))});
    var bar=[].slice.call(document.querySelectorAll(".topbar>*,.tb-nav>*")).filter(function(e){return e.getClientRects().length&&!e.classList.contains("tb-nav")});
    for(var i=0;i<bar.length;i++)for(var j=i+1;j<bar.length;j++){var a=bar[i].getBoundingClientRect(),b=bar[j].getBoundingClientRect();if(a.left<b.right-1&&b.left<a.right-1&&a.top<b.bottom-1&&b.top<a.bottom-1)out.push("top bar overlap "+bar[i].className+" / "+bar[j].className)}
    return out.length?out.slice(0,4).join("; "):"ok"`;
  const shot = async name => { if (!SHOTS) return; const r = await send("Page.captureScreenshot", { format: "png" }); fs.writeFileSync(path.join(SHOTS, name + ".png"), Buffer.from(r.data, "base64")); };
  for (const [w, h, mobile] of [[1280, 900, false], [1001, 800, false], [360, 760, true]]) {
    await send("Emulation.setDeviceMetricsOverride", { width: w, height: h, deviceScaleFactor: 1, mobile });
    for (const dark of [false, true]) {
      const tag = w + (dark ? "-dark" : "-light");
      await load("#home"); await ev(`(APP.resetState(),APP.setTheme(${dark}),APP.route(),true)`); await sleep(80);
      await expect(tag + " home", LAYOUT); await shot(tag + "-home");
      await ev(`(document.querySelector(".trust").scrollIntoView({block:"end",behavior:"instant"}),true)`); await shot(tag + "-trust");
      await visit("#pinned"); await expect(tag + " empty pinboard", LAYOUT);
      await visit("#pyq/" + uid); await click("#main .qcard .pinbtn"); await expect(tag + " question", LAYOUT); await shot(tag + "-question");
      await click("#main .qcard .rptbtn"); await sleep(80); await expect(tag + " dialog", LAYOUT);
      await expect(tag + " dialog fits", `var r=document.querySelector("dialog.rpt").getBoundingClientRect();return r.top>=0&&r.left>=0&&r.right<=innerWidth&&r.bottom<=innerHeight?"ok":"dialog outside the screen"`); await shot(tag + "-dialog");
      await ev(`(function(){var d=document.querySelector("dialog.rpt");d.querySelector("input[name=why]").click();d.querySelector("[type=submit]").click();return true})()`); await sleep(500);
      await expect(tag + " saved dialog", LAYOUT); await shot(tag + "-dialog-saved"); await shut();
      await visit("#topic/" + warn.t + "/lesson/" + warn.s); await ev(`(function(){var s=document.querySelector("#s-${warn.s} .co.warn .pinbtn");s.click();s.scrollIntoView({block:"center",behavior:"instant"});return true})()`); await expect(tag + " lesson", LAYOUT); await shot(tag + "-lesson");
      await visit("#panic"); await ev(`(document.querySelectorAll("#main details").forEach(function(d){d.open=true}),true)`); await sleep(100); await expect(tag + " panic", LAYOUT); await shot(tag + "-panic");
      for (const sec of ["pn-papers", "pn-strip", "pn-traps"]) { await click(`[data-jump="${sec}"]`); await sleep(80); await shot(tag + "-" + sec); }
      await visit("#panic/paper/" + encodeURIComponent(papers[0])); await expect(tag + " locked sprint", LAYOUT);
      await visit("#panic/paper/" + encodeURIComponent(papers[1])); await expect(tag + " sprint", LAYOUT);
      await visit("#pinned"); await expect(tag + " pinboard", LAYOUT); await shot(tag + "-pinned");
      await expect(tag + " theme", `return document.documentElement.getAttribute("data-theme")==="${dark ? "dark" : "light"}"?"ok":"theme not applied"`);
    }
  }
  /* phone: the entry is on the first screen and in the More menu */
  await load("#home");
  await expect("phone entry", `var a=document.querySelector(".panic-cta a[href='#panic']");if(!a.getClientRects().length)return "home button hidden";document.getElementById("b-more").click();return document.querySelector("#app-top .nav a[href='#panic']").getClientRects().length?"ok":"not in More"`);
  await ev(`(APP.resetState(),localStorage.clear(),true)`);
  ch.proc.kill(); srv.close();
  const uniq = [...new Set(problems)];
  console.log("panic_test: " + checks + " checks; " + bootCount + " scripts at #home, 0 Panic Mode files; " + external.filter(u => !SYNC_HOSTS.test(u)).length + " requests outside the optional sync hosts");
  if (uniq.length) { console.log(uniq.length + " problem(s):"); uniq.slice(0, 60).forEach(p => console.log("  - " + p)); process.exit(1); }
  console.log("PASS"); process.exit(0);
})().catch(e => { console.log(problems.join("\n")); console.error(where, e); process.exit(2); });
