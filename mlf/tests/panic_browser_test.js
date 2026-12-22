#!/usr/bin/env node
/* Browser gate for 24h Panic Mode, pins, bug reports and the trust badge (the same file serves MLT and MLF):
 * nothing of Panic Mode is fetched at #home; lazy load with 3x retry; ranking recomputed here; no KaTeX errors;
 * the latest paper stays off the page until unlocked; pins survive a reload, unpin at once and merge by time;
 * reports queue offline, can be copied, and go through the sync module when it is up; light and dark at 1280 px
 * and 360 px without sideways scroll or low-contrast text. Offline: every non-local request is blocked; the only
 * ones allowed to be asked for are the optional sync module's, and the report and pin code must add none.
 * Needs Google Chrome (or CHROME=/path). No npm packages. Usage: node tests/panic_browser_test.js [--shots <dir>] */
"use strict";
const http = require("http"), fs = require("fs"), path = require("path"), os = require("os"), { spawn } = require("child_process");
const ROOT = path.resolve(__dirname, ".."), SUB = path.basename(ROOT), MLF = SUB === "mlf";
const SHOTS = process.argv.includes("--shots") ? process.argv[process.argv.indexOf("--shots") + 1] : "";
const CHROME = process.env.CHROME || ["/Applications/Google Chrome.app/Contents/MacOS/Google Chrome", "/usr/bin/google-chrome", "/usr/bin/chromium"].find(p => fs.existsSync(p));
const TYPES = { ".html": "text/html", ".js": "text/javascript", ".css": "text/css", ".svg": "image/svg+xml", ".woff2": "font/woff2", ".woff": "font/woff", ".ttf": "font/ttf" };
const SYNC = /^https:\/\/(www\.gstatic\.com\/firebasejs\/|[\w-]+\.googleapis\.com\/|[\w-]+\.firebaseapp\.com\/)/;
/* stand-ins for the three Firebase modules, to run the real sync.js against a database that is not there */
const FAKE = {
  "firebase-app.js": "export const initializeApp=()=>({});",
  "firebase-auth.js": "export const getAuth=()=>({currentUser:{uid:'fake-uid'}});export const onAuthStateChanged=(a,cb)=>setTimeout(()=>cb(null),0);export class GoogleAuthProvider{setCustomParameters(){}}export const signInWithPopup=async()=>{};export const signOut=async()=>{};",
  "firebase-firestore.js": "export const getFirestore=()=>({});export const doc=(db,c,id)=>({c,id});export const getDoc=async()=>({exists:()=>false});export const deleteDoc=async()=>{};export const setDoc=async(ref,data)=>{(window.__writes=window.__writes||[]).push({collection:ref.c,id:ref.id,data});if(window.__deny)throw new Error('permission-denied')};export const runTransaction=async(db,fn)=>{const w=[];await fn({get:async()=>({exists:()=>false,data:()=>null}),set:(ref,data)=>{w.push({collection:ref.c,id:ref.id,data})}});(window.__writes=window.__writes||[]).push(...w);if(window.__deny)throw new Error('permission-denied')};"
};
const problems = [], requests = [], external = [], failing = {};
let checks = 0, where = "start", expecting = false, fake = false, syncAsked = 0;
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
  const dir = fs.mkdtempSync(path.join(os.tmpdir(), SUB + "-panic-"));
  const p = spawn(CHROME, ["--headless=new", "--remote-debugging-port=0", "--user-data-dir=" + dir, "--no-first-run", "--no-default-browser-check", "--disable-extensions", "--disable-background-networking", "--disable-component-update", "--disable-sync", "--hide-scrollbars", "about:blank"], { stdio: ["ignore", "ignore", "pipe"] });
  let buf = "";
  p.stderr.on("data", d => { buf += d; const m = buf.match(/DevTools listening on (ws:\/\/\S+)/); if (m) res({ proc: p, ws: m[1], dir }); });
  setTimeout(() => rej(new Error("chrome did not start\n" + buf)), 20000).unref();
});

/* runs in the page: layout and text checks inside `sel` */
function inspect(sel) {
  const out = [], root = document.querySelector(sel);
  if (!root) return ["nothing matches " + sel];
  const w = document.documentElement.scrollWidth; if (w > innerWidth + 1) out.push("sideways scroll " + w + " > " + innerWidth);
  const rr = root.getBoundingClientRect(); if (rr.right > innerWidth + 1 || rr.left < -1) out.push(sel + " is off screen " + rr.left + ".." + rr.right);
  const clipped = e => { for (let p = e.parentElement; p && p !== root.parentElement; p = p.parentElement) if (/auto|scroll|hidden/.test(getComputedStyle(p).overflowX)) return true; return false; };
  root.querySelectorAll("*").forEach(e => { if (e.closest(".katex,svg")) return; const r = e.getBoundingClientRect(); if (r.width && (r.right > rr.right + 1 || r.left < rr.left - 1) && !clipped(e)) out.push("sticks out: " + e.tagName + "." + e.getAttribute("class")); });
  if (document.querySelector(".katex-error")) out.push("KaTeX error: " + document.querySelector(".katex-error").title.slice(0, 160));
  const cv = document.createElement("canvas").getContext("2d", { willReadFrequently: true });   // any CSS colour, oklch() too
  const rgb = s => { cv.clearRect(0, 0, 1, 1); cv.fillStyle = s; cv.fillRect(0, 0, 1, 1); const d = cv.getImageData(0, 0, 1, 1).data; return [d[0], d[1], d[2], d[3] / 255]; };
  const lum = c => { const f = x => { x /= 255; return x <= 0.03928 ? x / 12.92 : Math.pow((x + 0.055) / 1.055, 2.4); }; return 0.2126 * f(c[0]) + 0.7152 * f(c[1]) + 0.0722 * f(c[2]); };
  const bg = e => { for (; e; e = e.parentElement) { const c = rgb(getComputedStyle(e).backgroundColor); if (c && c[3] > 0.9) return c; } return [255, 255, 255, 1]; };
  /* only the text this feature draws: question cards and lesson callouts keep the site's own colours, gated elsewhere */
  [root].concat([...root.querySelectorAll("*")]).forEach(e => {
    if (e.closest(".katex,svg,.pyq,.qcard,.nhp-stem,.nhp-wide,.nhp-body b,button:disabled")) return;
    if (![...e.childNodes].some(n => n.nodeType === 3 && n.textContent.trim()) || !e.getBoundingClientRect().width) return;
    const a = lum(rgb(getComputedStyle(e).color)), b = lum(bg(e)), ratio = (Math.max(a, b) + 0.05) / (Math.min(a, b) + 0.05);
    if (ratio < 4.5) out.push("contrast " + ratio.toFixed(2) + " '" + e.textContent.slice(0, 30) + "' " + e.tagName + "." + e.getAttribute("class"));
  });
  return [...new Set(out)].slice(0, 12);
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
      if (u.startsWith(ORIGIN) || u.startsWith("data:") || u.startsWith("blob:")) return void send("Fetch.continueRequest", { requestId: p.requestId }).catch(() => {});
      if (SYNC.test(u)) syncAsked++; else { external.push(u); problems.push(where + ": external request " + u); }
      const mod = Object.keys(FAKE).find(k => u.endsWith("/" + k));
      if (fake && mod) return void send("Fetch.fulfillRequest", { requestId: p.requestId, responseCode: 200, responseHeaders: [{ name: "Content-Type", value: "text/javascript" }, { name: "Access-Control-Allow-Origin", value: "*" }], body: Buffer.from(FAKE[mod]).toString("base64") }).catch(() => {});
      send("Fetch.failRequest", { requestId: p.requestId, errorReason: "InternetDisconnected" }).catch(() => {});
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
    const r = await send("Runtime.evaluate", { expression: expr, awaitPromise: true, returnByValue: true, userGesture: true });
    if (r.exceptionDetails) throw new Error(((r.exceptionDetails.exception || {}).description || r.exceptionDetails.text) + "\n in " + expr.slice(0, 200));
    return r.result.value;
  };
  const until = async (expr, what) => { for (let i = 0; i < 200; i++) { try { if (await ev(expr)) return true; } catch (e) {} await sleep(60); } ok(false, "timed out: " + what); return false; };
  const READY = MLF ? "document.documentElement.dataset.ready==='1'&&!document.documentElement.dataset.loading" : "!!(window.MLTQ&&document.querySelector('#main .col, #main .home'))";
  let nav = 0;
  const load = async hash => { await send("Page.navigate", { url: ORIGIN + "/index.html?n=" + (++nav) + hash }); await sleep(150); await until("location.search==='?n=" + nav + "'&&" + READY, "boot " + hash); await sleep(250); };
  const go = async hash => { await ev(`(location.hash=${JSON.stringify(hash)},true)`); await sleep(100); };
  const size = w => send("Emulation.setDeviceMetricsOverride", { width: w, height: w < 500 ? 780 : 900, deviceScaleFactor: 1, mobile: w < 500 });
  const theme = dark => ev(MLF ? `(function(){var S=APP.load();S.prefs.dark=${dark};APP.save();return true})()` : `(function(){var s=MLTQ.Store;s.s.theme='${dark ? "dark" : "light"}';s.save();localStorage.setItem('mltq.theme',s.s.theme);return true})()`);
  const reset = () => ev(MLF ? "(APP.resetState(),localStorage.clear(),true)" : "(localStorage.clear(),true)");
  const files = () => requests.filter(u => /\/js\/panic\.js$/.test(u));
  const panicUp = () => until("!!document.querySelector('.nhp [data-nhp=papers]')&&!!document.querySelector('.nhp .katex')", "panic page");
  const click = sel => ev(`(function(){var e=document.querySelector(${JSON.stringify(sel)});if(!e)return false;e.click();return true})()`);
  const shot = async name => {
    if (!SHOTS) return; fs.mkdirSync(SHOTS, { recursive: true });
    const r = await send("Page.captureScreenshot", { format: "png" });
    fs.writeFileSync(path.join(SHOTS, SUB + "-" + name + ".png"), Buffer.from(r.data, "base64"));
  };
  const clean = async (sel, label) => { (await ev(`(${inspect})(${JSON.stringify(sel)})`)).forEach(x => ok(false, label + ": " + x)); checks++; };
  const KEY = MLF ? "APP.storeKey()" : "'mltq2.v1'";
  const stored = () => ev(`(JSON.parse(localStorage.getItem(${KEY})||'{}').pins)||{}`);
  const onKeys = async () => Object.entries(await stored()).filter(x => x[1].on).map(x => x[0]).sort();
  const badge = () => ev("[].map.call(document.querySelectorAll('[data-pin-count]'),function(x){return x.textContent})");

  /* ---------- boot: entries, badge, nothing loaded ---------- */
  await size(1280); where = "home"; await load("#home"); await reset();
  requests.length = 0; await load("#home"); await sleep(900);
  ok(files().length === 0, "panic.js fetched at #home");
  ok(!requests.some(u => /backtest\.js$/.test(u)), "backtest files fetched at #home");
  ok(await ev("!window.NHPanic&&!window.BACKTEST"), "Panic Mode globals exist at #home");
  ok(await ev("document.querySelectorAll('#main a[href=\"#panic\"]').length>=1"), "no home entry");
  ok(await ev("[].some.call(document.querySelectorAll('a[href=\"#panic\"]'),function(a){return !a.closest('#main')&&a.getBoundingClientRect().width>0})"), "no visible navigation entry at 1280");
  ok(await ev("document.querySelectorAll('a[href=\"#pinned\"]').length>=2"), "no Pinned entries");
  ok(await ev("(function(){var b=document.querySelector('body>footer .nh-badge');return !!b&&b.textContent==='Math & Plots Verified in NumPy'&&b.getBoundingClientRect().width>0})()"), "trust badge missing");
  ok(await ev("!window.NH_REPORT_SEND"), "report sender exists although the sync module could not load");
  await click("#main a[href=\"#panic\"]"); await panicUp();
  ok(files().length === 1, "expected panic.js once, saw " + files().length);
  await go("#home"); await sleep(250); await go("#panic"); await panicUp();
  ok(files().length === 1, "panic.js fetched again");

  where = "retry"; failing["/js/panic.js"] = 2; requests.length = 0; expecting = true; await load("#panic"); await panicUp();
  ok(files().length === 3, "expected 3 tries, saw " + files().length);
  failing["/js/panic.js"] = 3; requests.length = 0; await load("#panic"); await until("!!document.querySelector('#b-retry')", "retry box");
  await click("#b-retry"); await panicUp(); expecting = false;

  /* ---------- contents ---------- */
  where = "contents"; await load("#panic"); await panicUp(); await sleep(400);
  const data = await ev(MLF
    ? "(function(){var q=APP.allPyqs('q2','exam');return q.map(function(x){return {key:'q:'+x.uid,topic:x.topicId,marks:+x.marks||0,paper:x.paper,t:APP.paperTime(x.paper),date:x.date,id:x.id}})})()"
    : "(function(){var o=[];MANIFEST.topics.forEach(function(m){TOPICS[m.id].pyqs.forEach(function(p){o.push({key:'q:'+m.id+':'+p.id,topic:m.id,marks:+p.marks||0,paper:p.exam,t:NHPanic.dateKey(p.exam),id:p.id})})});return o})()");
  const legacy = MLF ? [] : await ev("MANIFEST.topics.filter(function(m){return m.legacy}).map(function(m){return m.id})");
  const marks = {}; data.forEach(q => { if (!legacy.includes(q.topic)) marks[q.topic] = (marks[q.topic] || 0) + q.marks; });
  const total = Object.values(marks).reduce((s, x) => s + x, 0), sorted = Object.values(marks).sort((a, b) => b - a);
  let cut = 0, run = 0; while (run < 0.8 * total - 1e-9) run += sorted[cut++];
  const shown = await ev("[].map.call(document.querySelectorAll('[data-nhp-top]>li'),function(l){return {id:l.dataset.topic,marks:+l.dataset.marks}})");
  ok(shown.length === cut, "top list has " + shown.length + " topics, expected " + cut);
  ok(shown.every((r, i) => r.marks === marks[r.id] && r.marks === sorted[i]), "top list marks or order wrong " + JSON.stringify(shown));
  ok(shown.reduce((s, r) => s + r.marks, 0) >= 0.8 * total, "top list holds under 80%");
  ok(await ev("document.querySelectorAll('[data-nhp-legacy]').length") === legacy.length, "legacy note");
  const tally = await ev("({katex:document.querySelectorAll('.nhp .katex').length,errors:document.querySelectorAll('.katex-error').length,formulas:document.querySelectorAll('[data-nhp=formulas] .nhp-item').length,rules:document.querySelectorAll('[data-nhp=formulas] [data-rule]').length,traps:document.querySelectorAll('[data-nhp=traps] .nhp-item').length,topics:document.querySelectorAll('[data-ftopic]').length,pinned:!document.querySelector('[data-nhp=pinned]').hidden})");
  ok(tally.errors === 0, tally.errors + " KaTeX errors");
  ok(tally.katex > 100 && tally.formulas >= 20 && tally.rules >= 6 && tally.traps >= 20 && tally.topics === Object.keys(marks).length + legacy.length, "thin sheet " + JSON.stringify(tally));
  ok(!tally.pinned, "pinned block shown with no stars");
  const rawTex = await ev("(function(){var out=[],w=document.createTreeWalker(document.querySelector('.nhp'),NodeFilter.SHOW_TEXT),n;while((n=w.nextNode())){if(n.parentElement.closest('.katex,code,pre'))continue;if(/\\$|\\\\(frac|sum|lambda|begin|text)|NaN|undefined|\\[object/.test(n.textContent))out.push(n.textContent.slice(0,80))}return out.slice(0,5)})()");
  ok(rawTex.length === 0, "unrendered maths or bad text: " + JSON.stringify(rawTex));
  ok(await ev("(function(){var ids=[].map.call(document.querySelectorAll('.nhp [data-pin]'),function(b){return b.dataset.pin});return ids.length===new Set(ids).size})()"), "two cards share a pin key");

  /* ---------- latest three papers and the spoiler lock ---------- */
  where = "sprint";
  const papers = [...new Set(data.map(q => q.paper))].sort((a, b) => data.find(q => q.paper === b).t - data.find(q => q.paper === a).t);
  const latest = data.filter(q => q.paper === papers[0]);
  const leaks = () => ev(`(function(){var m=document.getElementById('main'),h=m.innerHTML,keys=${JSON.stringify(latest.map(q => q.key))};
    return {keys:keys.filter(function(k){return h.indexOf(k)>=0}).length,why:BACKTEST.items.filter(function(i){return m.textContent.indexOf(i.why)>=0}).length}})()`);
  ok(await ev("document.querySelectorAll('[data-paper]').length===3"), "not three papers");
  ok(await ev(`NHPanic.dateKey(BACKTEST.latestDate)===NHPanic.dateKey(${JSON.stringify(latest[0].date || latest[0].paper)})`), "latest paper differs from PYQ Proof: " + latest[0].paper);
  let l = await leaks(); ok(l.keys === 0 && l.why === 0, "latest paper leaks while locked: " + JSON.stringify(l));
  ok(await ev("!document.querySelector('[data-latest-paper] [data-sprint]')&&!!document.querySelector('[data-unlock]')"), "latest paper is not locked");
  await click("[data-paper]:not([data-latest-paper]) [data-sprint]"); await until("document.querySelectorAll('[data-sprint-q]').length>0", "sprint opens");
  const second = data.filter(q => q.paper === papers[1]);
  const got = await ev("[].map.call(document.querySelectorAll('[data-sprint-q]'),function(x){return x.dataset.sprintQ}).sort()");
  ok(JSON.stringify(got) === JSON.stringify(second.map(q => q.key).sort()), "sprint shows the wrong questions: " + got.length + " vs " + second.length);
  ok(await ev(`document.querySelectorAll('[data-sprint-q] ${MLF ? ".qcard" : ".pyq"} [data-pin]').length>=${second.length}&&document.querySelectorAll('[data-sprint-q] [data-report]').length>=${second.length}`), "sprint cards lack star or Report");
  l = await leaks(); ok(l.keys === 0 && l.why === 0, "latest paper leaks from an older sprint");
  await click("[data-unlock]"); await until("!!document.querySelector('[data-latest-paper] [data-sprint]')", "unlock");
  await click("[data-latest-paper] [data-sprint]"); await until(`document.querySelectorAll('[data-sprint-q]').length===${latest.length}`, "latest sprint");
  ok((await leaks()).why > 0, "no twist warnings after unlock");
  ok(await ev("document.querySelectorAll('.katex-error').length===0"), "KaTeX errors in a sprint");
  await load("#panic"); await panicUp(); l = await leaks(); ok(l.keys === 0 && l.why === 0, "reload did not lock the latest paper");

  /* ---------- pins ---------- */
  where = "pins"; await reset(); await load("#panic"); await panicUp();
  const fKey = await ev("document.querySelector('[data-nhp=formulas] [data-pin]').dataset.pin"), tKey = await ev("document.querySelector('[data-nhp=traps] [data-pin]').dataset.pin");
  await click(`[data-nhp=formulas] [data-pin="${fKey}"]`); await click(`[data-nhp=traps] [data-pin="${tKey}"]`);
  await click("[data-paper]:not([data-latest-paper]) [data-sprint]"); await until("document.querySelectorAll('[data-sprint-q] [data-pin]').length>0", "cards");
  const qKey = await ev("document.querySelector('[data-sprint-q] [data-pin]').dataset.pin");
  const open0 = await ev(`(function(){var c=document.querySelector('[data-sprint-q] [data-pin]').closest('${MLF ? ".qcard" : ".pyq"}'),b=c.querySelector('.pb,.qb');b.__h=b.hidden;return b.hidden})()`);
  await click(`[data-sprint-q] [data-pin="${qKey}"]`);
  ok(await ev(`document.querySelector('[data-sprint-q] .pb, [data-sprint-q] .qb').hidden===${open0}`), "starring a card also opened or closed it");
  const three = [fKey, qKey, tKey].sort();
  ok(JSON.stringify(await onKeys()) === JSON.stringify(three), "stored pins " + JSON.stringify(await stored()));
  ok(await ev("document.querySelectorAll('[data-nhp=pinned]:not([hidden]) [data-pinned]').length===3"), "pinned block does not mirror 3 stars");
  ok((await badge()).every(x => x === "3"), "count badge " + JSON.stringify(await badge()));
  ok(await ev(`[].every.call(document.querySelectorAll('[data-pin="${qKey}"]'),function(b){return b.textContent==='★'&&b.getAttribute('aria-pressed')==='true'})`), "star not filled everywhere");
  await load("#panic"); await panicUp();
  ok(JSON.stringify(await onKeys()) === JSON.stringify(three), "pins lost on reload");
  ok(await ev("(function(){var p=document.querySelector('[data-nhp=pinned]');return !p.hidden&&p===document.querySelector('.nhp>section')&&p.querySelectorAll('[data-pinned]').length===3})()"), "pins not at the top after reload");
  ok(await ev("document.querySelector('[data-nhp=pinned]').innerHTML.indexOf('class=\"nhp-stem\"></div>')>=0"), "pinned question text is written before it is asked for");
  await ev("(document.querySelector('[data-nhp=pinned] details[data-stem]').open=true,true)");
  await until("document.querySelector('[data-nhp=pinned] details[data-stem] .nhp-stem').textContent.length>10", "pinned question text");
  await go("#home"); await sleep(250); ok((await badge()).length >= 2 && (await badge()).every(x => x === "3"), "home count badge " + JSON.stringify(await badge()));
  await load("#pinned"); await until("document.querySelectorAll('[data-nhp=pinboard] [data-pinned]').length===3", "pinned page");
  await click("[data-filter=f]"); ok(await ev("[].map.call(document.querySelectorAll('[data-pinned]'),function(x){return x.dataset.pinned}).join()") === fKey, "formula filter");
  await click("[data-filter='']");
  await click(`[data-pinned="${tKey}"] [data-pin]`); await sleep(80);
  ok(await ev("document.querySelectorAll('[data-pinned]').length===2"), "unpin is not instant");
  ok((await badge()).every(x => x === "2"), "badge after unpin " + JSON.stringify(await badge()));
  ok((await stored())[tKey].on === 0, "unpin not recorded");
  await load("#pinned"); await until("document.querySelectorAll('[data-pinned]').length===2", "unpin survives reload");
  /* pinned-only filter on the topic's past-question list */
  const qTopic = data.find(q => q.key === qKey).topic;
  await load(MLF ? "#topic/" + qTopic + "/pyqs" : "#t-" + qTopic);
  await until("!!document.querySelector('#f-pin')", "pinned-only filter");
  await click("#f-pin"); await sleep(300);
  const visible = () => ev(`[].filter.call(document.querySelectorAll('${MLF ? ".qcard" : ".pyqlist .pyq"} .nh-act [data-pin]'),function(b){return b.getBoundingClientRect().width>0||${MLF}}).map(function(b){return b.dataset.pin})`);
  if (MLF) await ev("([].forEach.call(document.querySelectorAll('details.pgroup'),function(d){d.open=true}),true)"), await sleep(300);
  let vis = (await visible()).filter(k => data.some(q => q.key === k));
  ok(vis.length === 1 && vis[0] === qKey, "pinned only shows " + JSON.stringify(vis));
  await click(`${MLF ? ".pgroup" : ".pyqlist"} [data-pin="${qKey}"]`); await sleep(300);
  vis = (await visible()).filter(k => data.some(q => q.key === k)); ok(vis.length === 0, "unpinned card stays under Pinned only: " + vis);
  /* merging two devices: the newer star or unpin wins */
  const merged = await ev(MLF
    ? "APP.mergeState({pins:{a:{on:0,t:5},b:{on:1,t:2}}},{pins:{a:{on:1,t:3},b:{on:0,t:9},c:{on:1,t:1}}}).pins"
    : "MERGE.mergeStates({pins:{a:{on:0,t:5},b:{on:1,t:2}}},{pins:{a:{on:1,t:3},b:{on:0,t:9},c:{on:1,t:1}}}).pins");
  ok(merged.a.on === 0 && merged.b.on === 0 && merged.c.on === 1, "merge " + JSON.stringify(merged));

  /* ---------- reports, offline ---------- */
  where = "report"; await reset();
  const modal = "document.querySelector('.nh-modal')";
  const file = async (reason, note) => {
    ok(await ev(`!!${modal}&&document.querySelector('.nh-modal [type=submit]').disabled`), "Send is enabled with no reason");
    await ev(`(function(){var r=[].filter.call(document.querySelectorAll('.nh-modal input'),function(i){return i.value===${JSON.stringify(reason)}})[0];r.click();document.querySelector('.nh-modal textarea').value=${JSON.stringify(note)};return true})()`);
    await click(".nh-modal [type=submit]"); await until("!!document.querySelector('[data-nh-result]')", "report result");
    return ev("document.querySelector('[data-nh-result]').dataset.nhResult");
  };
  const queue = () => ev("NHMarks.queue()");
  await load(MLF ? "#topic/" + qTopic + "/pyqs" : "#t-" + qTopic); await until("!!document.querySelector('details.pgroup')", "question groups");
  /* drop any filter kept from an earlier step; question cards are built when their group is opened */
  await ev("(function(){var r=document.querySelector('.pyq-reset');if(r)r.click();[].forEach.call(document.querySelectorAll('details.pgroup'),function(d){d.open=true})})(),true");
  await until("!!document.querySelector('.nh-act [data-report]')", "report buttons");
  ok(await ev(MLF ? "[].every.call(document.querySelectorAll('.qcard'),function(c){return !c.querySelector('.qid')||!!c.querySelector('.qh [data-report]')&&!!c.querySelector('.qh [data-pin]')})"
    : "[].every.call(document.querySelectorAll('.pyq'),function(c){return !!c.querySelector('.ph [data-report]')&&!!c.querySelector('.ph [data-pin]')})"), "a past question lacks star or Report");
  ok(await ev("!!document.querySelector('[data-report^=\"sec:\"]')"), "no section Report");
  if (!MLF) ok(await ev("[].every.call(document.querySelectorAll('section.sec'),function(s){return !!s.querySelector(':scope>.nh-secact [data-report]')})"), "a topic section lacks Report");
  const item = await ev("document.querySelector('.nh-act [data-report]').dataset.report");
  await click(".nh-act [data-report]");
  ok(JSON.stringify(await ev("[].map.call(document.querySelectorAll('.nh-modal input'),function(i){return i.value})")) === JSON.stringify(["Wrong Answer", "Math / Typo", "Visualizer Glitch", "Other"]), "reasons");
  await send("Input.dispatchKeyEvent", { type: "keyDown", key: "/", text: "/" }); await send("Input.dispatchKeyEvent", { type: "keyUp", key: "/" });
  ok(await ev("!document.querySelector('.sr, .pal.open')"), "site shortcut fired inside the dialog");
  const before = Date.now(), hash = await ev("location.hash");
  ok(await file("Wrong Answer", "  check B  ") === "queued", "offline report not queued");
  let q = await queue();
  ok(q.length === 1 && q[0].subject === SUB && q[0].itemId === item && q[0].route === hash && q[0].timestamp >= before && q[0].timestamp <= Date.now() && q[0].reason === "Wrong Answer" && q[0].note === "check B", "queued report " + JSON.stringify(q));
  ok(await ev(`JSON.parse(localStorage.getItem('nerdhub:${SUB}:reports')).length===1`), "not in localStorage");
  await send("Browser.grantPermissions", {}).catch(() => {});
  await ev("(Object.defineProperty(navigator,'clipboard',{configurable:true,value:{writeText:function(t){window.__copied=t;return Promise.resolve()}}}),true)");
  await click(".nh-modal [data-copy]"); await sleep(120);
  ok(await ev(`JSON.parse(window.__copied||'{}').itemId===${JSON.stringify(item)}`), "copy report");
  await ev("(Object.defineProperty(navigator,'clipboard',{configurable:true,value:{writeText:function(){return Promise.reject(new Error('no'))}}}),true)");
  await click(".nh-modal [data-copy]"); await sleep(120);
  ok(await ev("(function(){var b=document.querySelector('.nh-copybox');return !b.hidden&&JSON.parse(b.value).subject.length===3})()"), "no copy fallback when the clipboard is blocked");
  await send("Input.dispatchKeyEvent", { type: "keyDown", key: "Escape" }); await sleep(80);
  ok(await ev(`!${modal}`), "Escape does not close");
  await click("[data-report^=\"sec:\"]"); await file("Math / Typo", ""); await click(".nh-modal [data-x]");
  ok((await queue()).length === 2 && (await queue())[1].itemId.startsWith("sec:" + qTopic), "section report");
  await load("#home"); await sleep(500); ok((await queue()).length === 2, "queue lost on reload");

  /* ---------- reports through the sync module (stand-in database) ---------- */
  where = "report sync"; fake = true;
  /* sync.js loads Firebase only where a sign-in is stored, so these pages get one for the stand-in SDK */
  await ev("localStorage.setItem('firebase:authUser:test','{}'),true");
  await load(MLF ? "#topic/" + qTopic + "/pyqs" : "#t-" + qTopic); await until("!!window.NH_REPORT_SEND&&!!document.querySelector('.nh-act [data-report]')", "sync module offers a sender");
  ok(await ev("!window.__writes"), "something was written at start-up");
  await ev("(window.__deny=true,true)"); await click(".nh-act [data-report]");
  ok(await file("Other", "refused") === "queued", "a refused write must queue"); await click(".nh-modal [data-x]");
  ok((await queue()).length === 3, "queue after refusal");
  await ev("(window.__deny=false,window.__writes=[],true)"); await click(".nh-act [data-report]");
  ok(await file("Visualizer Glitch", "ok") === "sent", "accepted write"); await until("NHMarks.queue().length===0", "queued reports follow");
  const w = await ev("window.__writes");
  const wr = w.filter(x => x.collection === "reports"), wl = w.filter(x => x.collection === "report_limits");   /* each report goes with its daily counter */
  ok(wr.length === 4 && wr.every(x => x.data.subject === SUB && x.data.itemId && x.data.route && x.data.timestamp && x.data.reason && !("id" in x.data) && !("email" in x.data)), "writes " + JSON.stringify(w).slice(0, 300));
  ok(wl.length === 4 && wl.every((x, i) => x.id === "fake-uid" && x.data.n === 1 && x.data.last === wr[i].id), "one counter write per report, naming it " + JSON.stringify(wl).slice(0, 200));
  await click(".nh-modal [data-x]"); fake = false;

  /* ---------- themes and widths ---------- */
  for (const dark of [false, true]) for (const wd of [1280, 360]) {
    const tag = (dark ? "dark" : "light") + "-" + wd; where = tag; await size(wd); await reset(); await load("#home"); await theme(dark);
    await load("#panic"); await panicUp();
    await click("[data-nhp=formulas] [data-pin]"); await click("[data-nhp=traps] [data-pin]");
    await load("#panic"); await panicUp(); await sleep(500);
    ok(await ev(`document.documentElement.getAttribute('data-theme')==='${dark ? "dark" : "light"}'`), "theme not applied");
    await ev("([].forEach.call(document.querySelectorAll('.nhp details'),function(d){d.open=true}),true)"); await sleep(500);
    await clean(".nhp", "panic");
    await ev("(window.scrollTo(0,0),true)"); await sleep(150); await shot(tag + "-panic");
    await ev("(document.querySelector('[data-nhp=formulas]').scrollIntoView(),true)"); await sleep(150); await shot(tag + "-formulas");
    await click("[data-paper]:not([data-latest-paper]) [data-sprint]"); await sleep(500);
    await clean(".nhp", "sprint");
    await click("[data-sprint-q] .nh-act [data-report]"); await until(`!!${modal}`, "dialog");
    await clean(".nh-dlg", "dialog"); await shot(tag + "-report");
    ok(await ev("(function(){var r=document.querySelector('.nh-dlg').getBoundingClientRect();return r.top>=0&&r.bottom<=innerHeight+1})()"), "dialog taller than the screen");
    await click(".nh-modal [data-x]");
    await load("#pinned"); await until("document.querySelectorAll('[data-pinned]').length===2", "pinned"); await clean(".nhp", "pinned"); await shot(tag + "-pinned");
    await load(MLF ? "#topic/" + data[0].topic + "/pyqs" : "#t-" + data[0].topic); await until("!!document.querySelector('.nh-act [data-report]')", "topic cards");
    await ev("(document.querySelector('.nh-act').closest('.pyq,.qcard').scrollIntoView({block:'start',behavior:'instant'}),window.scrollBy({top:-170,behavior:'instant'}),true)"); await sleep(400); await shot(tag + "-cards");
    ok(await ev("document.documentElement.scrollWidth<=innerWidth+1"), "topic page scrolls sideways");
    ok(await ev("[].every.call(document.querySelectorAll('.nh-act'),function(a){var c=a.closest('.pyq,.qcard').getBoundingClientRect(),r=a.getBoundingClientRect();return !r.width||r.left>=c.left-1&&r.right<=c.right+1})"), "star and Report stick out of a card");
    await clean(".nh-act", "card buttons");
    await load("#home"); await sleep(400);
    ok(await ev("document.documentElement.scrollWidth<=innerWidth+1"), "home scrolls sideways");
    await clean(MLF ? ".qstrip" : ".panic-entry", "home entry"); await clean("body>footer .nh-badge", "badge");
    ok(await ev("[].some.call(document.querySelectorAll('#main a[href=\"#panic\"]'),function(a){return a.getBoundingClientRect().width>0})"), "home entry hidden");
    await ev(`(document.querySelector('${MLF ? ".qstrip" : ".panic-entry"}').scrollIntoView(),true)`); await sleep(150); await shot(tag + "-home");
    await ev("(window.scrollTo(0,0),true)"); await sleep(150); await shot(tag + "-top");
  }
  where = "widths"; await theme(false);
  for (const wd of [1000, 1024, 1100, 1180, 1280, 1440]) {
    await size(wd); await load("#home"); await sleep(200);
    const bar = await ev(`(function(){var h=document.querySelector('${MLF ? ".topbar" : "#top"}');if(!h||!h.getBoundingClientRect().width)return null;return [].filter.call(h.querySelectorAll('a,button'),function(e){var r=e.getBoundingClientRect();return r.width&&!e.closest('.tm-p,.hm-p')&&(r.right>innerWidth+1||r.height>56)}).map(function(e){return e.textContent.slice(0,20)+' '+Math.round(e.getBoundingClientRect().right)})})()`);
    ok(!bar || bar.length === 0, wd + " px: top bar overflows " + JSON.stringify(bar));
    ok(await ev("document.documentElement.scrollWidth<=innerWidth+1"), wd + " px: sideways scroll");
  }

  where = "network"; ok(external.length === 0, "unexpected external requests " + external);
  ch.proc.kill(); srv.close(); try { fs.rmSync(ch.dir, { recursive: true, force: true }); } catch (e) {}
  console.log("panic_browser_test " + SUB + ": top " + cut + " topics, " + tally.formulas + " formula cards, " + tally.rules + " rule blocks, " + tally.traps + " trap cards, " + tally.katex + " KaTeX nodes, latest paper " + papers[0] + "; sync-module requests blocked or stubbed " + syncAsked);
  if (problems.length) { console.log(problems.join("\n")); console.log("FAIL " + problems.length + " of " + checks + " checks"); process.exit(1); }
  console.log("PASS " + checks + " checks");
  process.exit(0);
})().catch(e => { console.log(problems.join("\n")); console.error("crash at " + where + ": " + e.stack); process.exit(1); });
