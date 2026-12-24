#!/usr/bin/env node
/* Browser gate for "Watch Just Enough" (the same file serves MLT and MLF): no video file at #home; lazy load with 3x
 * retry; no request to YouTube until Play clip is pressed; default and saved language; offline message; the exact
 * youtube-nocookie address; light and dark at 1280 px and 360 px with no overflow, low contrast, KaTeX or console errors.
 * Every non-local request is blocked here, so no clip is really played. Needs Google Chrome (or CHROME=/path).
 * Usage: node tests/video_browser_test.js [--shots <dir>] */
"use strict";
const http = require("http"), fs = require("fs"), path = require("path"), os = require("os"), { spawn } = require("child_process");
const ROOT = path.resolve(__dirname, ".."), SUB = path.basename(ROOT), MLF = SUB === "mlf";
const SHOTS = process.argv.includes("--shots") ? process.argv[process.argv.indexOf("--shots") + 1] : "";
const CHROME = process.env.CHROME || ["/Applications/Google Chrome.app/Contents/MacOS/Google Chrome", "/usr/bin/google-chrome", "/usr/bin/chromium"].find(p => fs.existsSync(p));
const TYPES = { ".html": "text/html", ".js": "text/javascript", ".css": "text/css", ".svg": "image/svg+xml", ".woff2": "font/woff2", ".woff": "font/woff", ".ttf": "font/ttf" };
const SYNC = /^https:\/\/(www\.gstatic\.com\/firebasejs\/|[\w-]+\.googleapis\.com\/|[\w-]+\.firebaseapp\.com\/)/;
const VIDEO = /youtube|youtu\.be|ytimg|googlevideo|ggpht/;
const DATA = JSON.parse(fs.readFileSync(path.join(ROOT, "js/data/videos.js"), "utf8").match(/window\.NHVideoData=(\[[\s\S]*\]);/)[1]);
const TOPICS = [...new Set(DATA.map(c => c.topicId))];
const problems = [], requests = [], external = [], failing = {};
let checks = 0, where = "start", expecting = false, syncAsked = 0;
const ok = (c, m) => { checks++; if (!c) problems.push(where + ": " + m); };
const { sweep } = require("../../tests/pace");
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
  /* only the text the video strip draws */
  [root].concat([...root.querySelectorAll("*")]).forEach(e => {
    if (e.closest("svg,iframe,button:disabled")) return;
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
  ws.onmessage = msg => {
    const m = JSON.parse(msg.data);
    if (m.id) { const w = wait[m.id]; delete wait[m.id]; return m.error ? w.j(new Error(m.error.message)) : w.r(m.result); }
    const p = m.params || {};
    if (m.method === "Fetch.requestPaused") {
      const u = p.request.url;
      if (u.startsWith(ORIGIN) || u.startsWith("data:") || u.startsWith("blob:") || u.startsWith("about:")) return void send("Fetch.continueRequest", { requestId: p.requestId }).catch(() => {});
      if (SYNC.test(u) && !VIDEO.test(u)) syncAsked++; else external.push(u);
      /* the player page is answered with an empty stand-in; nothing leaves this machine */
      if (u.startsWith("https://www.youtube-nocookie.com/embed/")) return void send("Fetch.fulfillRequest", { requestId: p.requestId, responseCode: 200, responseHeaders: [{ name: "Content-Type", value: "text/html" }], body: Buffer.from("<!doctype html><title>stub</title>").toString("base64") }).catch(() => {});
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
  const click = sel => ev(`(function(){var e=document.querySelector(${JSON.stringify(sel)});if(!e)return false;e.click();return true})()`);
  const shot = async name => {
    if (!SHOTS) return; fs.mkdirSync(SHOTS, { recursive: true });
    const r = await send("Page.captureScreenshot", { format: "png" });
    fs.writeFileSync(path.join(SHOTS, SUB + "-video-" + name + ".png"), Buffer.from(r.data, "base64"));
  };
  const clean = async (sel, label) => { (await ev(`(${inspect})(${JSON.stringify(sel)})`)).forEach(x => ok(false, label + ": " + x)); checks++; };
  const topicHash = t => MLF ? "#topic/" + t : "#t-" + t;
  const videoFiles = () => requests.filter(u => /videos\.js$/.test(u));
  const stripUp = t => until(`(function(){var d=document.querySelector('#main .nhv');return !!d&&[].every.call(d.querySelectorAll('.nhv-title'),function(x){return ${JSON.stringify(DATA.filter(c => c.topicId === t).map(c => c.title))}.indexOf(x.textContent)>=0})&&!!d.querySelector('.nhv-card')})()`, "strip of " + t);
  const cards = () => ev("[].map.call(document.querySelectorAll('#main .nhv-card'),function(c){return {title:c.querySelector('.nhv-title').textContent,meta:c.querySelector('.nhv-meta').textContent,covers:c.querySelector('.nhv-covers').textContent,miss:c.querySelector('.nhv-miss').textContent,href:c.querySelector('a').href}})");
  const pressed = () => ev("[].map.call(document.querySelectorAll('#main .nhv-langs [aria-pressed=true]'),function(b){return b.dataset.lang}).join()");
  const clock = s => { const h = Math.floor(s / 3600), two = n => String(n).padStart(2, "0"); return (h ? h + ":" : "") + two(Math.floor(s / 60) % 60) + ":" + two(s % 60); };
  const checkCards = async (t, lang) => {
    const want = DATA.filter(c => c.topicId === t && c.lang === lang), got = await cards();
    ok(await pressed() === lang, t + ": pressed language " + await pressed() + ", expected " + lang);
    ok(got.length === want.length, t + " " + lang + ": " + got.length + " cards, expected " + want.length);
    want.forEach((c, i) => { const g = got[i] || {};
      ok(g.title === c.title && g.meta.startsWith(c.channel + " · clip " + clock(c.startSec) + "–" + clock(c.endSec)) && g.covers === c.coversPyqs && g.miss.endsWith(c.misses), t + ": card text " + JSON.stringify(g));
      ok(g.href === "https://youtu.be/" + c.videoId + "?t=" + c.startSec, t + ": link " + g.href); });
  };

  /* ---------- home: nothing of the videos ---------- */
  await size(1280); where = "home";
  for (const h of MLF ? ["#home"] : ["#hub", "#home"]) {
    requests.length = 0; await load(h); await ev("(localStorage.clear(),true)"); requests.length = 0; await load(h); await sleep(1200);
    ok(videoFiles().length === 0, h + " fetched " + videoFiles());
    ok(await ev("!window.NHVideoData&&!window.NHVideos&&!document.querySelector('.nhv')"), h + " has video code");
  }

  /* ---------- every topic, in both languages, without one outside request ---------- */
  where = "topics"; requests.length = 0; await load("#home");
  for (const t of TOPICS) {
    await go(topicHash(t)); await stripUp(t); await sleep(150);
    ok(await ev("document.querySelectorAll('#main .nhv').length===1&&document.querySelector('#main .nhv').open&&[].every.call(document.querySelectorAll('#main .nhv-card'),function(c){return c.getBoundingClientRect().height>0})"), t + ": want one open strip showing every clip on a wide topic page");
    for (const lang of ["hinglish", "english"]) {
      if (!DATA.some(c => c.topicId === t && c.lang === lang)) continue;
      await click(`#main .nhv-langs [data-lang=${lang}]`); await checkCards(t, lang);
    }
    await ev("(localStorage.removeItem('nerdhub:videoLang'),true)");
    ok(await ev("!document.querySelector('iframe')&&![].some.call(document.images,function(i){return /ytimg|youtube/.test(i.src)})"), t + ": frame or thumbnail before Play");
  }
  ok(videoFiles().length === 2, "expected the two video files once each, saw " + videoFiles().join());
  ok(external.length === 0, "outside requests before Play: " + external.slice(0, 5).join(" "));

  /* ---------- default and saved language ---------- */
  where = "language"; const T = TOPICS[0];
  await load("#home"); await ev("(localStorage.removeItem('nerdhub:videoLang'),true)"); await load(topicHash(T)); await stripUp(T);
  await checkCards(T, "hinglish");
  await click("#main .nhv-langs [data-lang=english]");
  ok(await ev("localStorage.getItem('nerdhub:videoLang')") === "english", "choice not saved");
  await load(topicHash(T)); await stripUp(T); await checkCards(T, "english");
  await go(topicHash(TOPICS[1])); await stripUp(TOPICS[1]); await checkCards(TOPICS[1], "english");
  /* a topic without the saved language falls back and keeps the choice */
  await ev(`(window.NHVideoData=window.NHVideoData.filter(function(c){return !(c.topicId===${JSON.stringify(T)}&&c.lang==='english')}),true)`);
  await go(topicHash(T)); await stripUp(T);
  ok(await pressed() === "hinglish" && await ev("document.querySelector('#main .nhv-langs [data-lang=english]').disabled&&localStorage.getItem('nerdhub:videoLang')==='english'"), "no clean fallback");
  await ev("(localStorage.removeItem('nerdhub:videoLang'),true)");

  /* ---------- Play: offline first, then online ---------- */
  where = "play"; await load(topicHash(T)); await stripUp(T); external.length = 0;
  const net = offline => send("Network.emulateNetworkConditions", { offline, latency: 0, downloadThroughput: -1, uploadThroughput: -1 });
  await net(true); ok(await ev("navigator.onLine===false"), "offline emulation did not take");
  await click("#main .nhv-play"); await click("#main .nhv-play"); await sleep(300);
  ok(await ev("!document.querySelector('iframe')&&document.querySelectorAll('#main .nhv-note').length===1&&/offline/.test(document.querySelector('#main .nhv-note').textContent)"), "offline message missing or doubled");
  ok(external.length === 0, "request while offline: " + external);
  await net(false);
  for (const lang of ["hinglish", "english"]) {
    await click(`#main .nhv-langs [data-lang=${lang}]`);
    const c = DATA.find(x => x.topicId === T && x.lang === lang), want = `https://www.youtube-nocookie.com/embed/${c.videoId}?start=${c.startSec}&end=${c.endSec}&rel=0&autoplay=1`;
    external.length = 0; await click("#main .nhv-play"); await sleep(600);
    ok(await ev("document.querySelectorAll('iframe').length===1"), "want exactly one frame");
    ok(await ev("document.querySelector('#main .nhv iframe').getAttribute('src')") === want, "frame address " + await ev("(document.querySelector('iframe')||{}).src"));
    ok(external.every(u => u === want), "other outside requests after Play: " + external);
  }
  await click("#main .nhv-langs [data-lang=hinglish]"); ok(await ev("!document.querySelector('iframe')"), "frame stays after a language change");
  await ev("(localStorage.removeItem('nerdhub:videoLang'),true)");

  /* ---------- retry ---------- */
  where = "retry"; expecting = true; failing["/js/data/videos.js"] = 2; requests.length = 0; await load(topicHash(T)); await until("!!document.querySelector('#main .nhv')", "strip after two failures");
  ok(videoFiles().filter(u => /data/.test(u)).length === 3, "expected 3 tries, saw " + videoFiles().join());
  failing["/js/videos.js"] = 3; await load(topicHash(T)); await until("!!document.querySelector('#main .nhv-host button')", "try-again button");
  ok(await ev(MLF ? "!!document.querySelector('#main .lesson-index')" : "document.querySelectorAll('#main section.sec').length>0"), "the lesson is missing when videos fail");
  await click("#main .nhv-host button"); await until("!!document.querySelector('#main .nhv')", "strip after Try again"); expecting = false;

  /* ---------- a jump to a lesson is not pushed away when the strip arrives ---------- */
  where = "jump";
  if (MLF) {
    await load("#home"); const sid = await ev(`APP.ensure(${JSON.stringify(T)}).then(function(t){return t.sections[1].id})`);
    await load(`#topic/${T}/lesson/${sid}`); await stripUp(T); await sleep(900);
    const y = await ev(`document.getElementById('s-${sid}').getBoundingClientRect().top`);
    ok(y > -60 && y < 260, "lesson link lands at " + y);   /* under the title and the tabs */
  }

  /* ---------- layout ---------- */
  for (const [w, dark] of sweep([1280, 360], [false, true])) {
    where = (dark ? "dark " : "light ") + w; await size(w); await load("#home"); await theme(dark);
    for (const t of TOPICS) {
      await load(topicHash(t)); await stripUp(t); await click("#main .nhv-all[aria-expanded=false]:not([hidden])");
      ok(await ev("document.documentElement.dataset.theme") === (dark ? "dark" : "light"), "theme not applied");
      for (const lang of ["hinglish", "english"]) {
        await click(`#main .nhv-langs [data-lang=${lang}]`); await sleep(120); await clean("#main .nhv", t + " " + lang);
      }
      await ev("(localStorage.removeItem('nerdhub:videoLang'),document.querySelector('#main .nhv').scrollIntoView({block:'start',behavior:'instant'}),true)"); await sleep(120);
      if (t === TOPICS[0]) await shot(w + (dark ? "-dark" : "-light"));
    }
    await net(true); await click("#main .nhv-play"); await clean("#main .nhv", "offline note"); await net(false);
    await click("#main .nhv-play"); await sleep(300); await clean("#main .nhv", "playing");
  }

  ws.close(); ch.proc.kill(); srv.close();
  where = "late scripts"; ok((await require("../../tests/video_discovery")(SUB, SHOTS)) === 0, "the delayed-network check failed (see above)");
  await sleep(300); try { fs.rmSync(ch.dir, { recursive: true, force: true }); } catch (e) {}
  problems.slice(0, 60).forEach(p => console.log("FAIL " + p));
  console.log(`video_browser_test ${SUB}: ${TOPICS.length} topics, ${DATA.length} clips, ${checks} checks, ${problems.length} problems (sign-in script requests blocked: ${syncAsked})`);
  process.exit(problems.length ? 1 : 0);
})().catch(e => { console.error(e); process.exit(1); });
