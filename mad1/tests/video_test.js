#!/usr/bin/env node
/* "Watch Just Enough" video strips, in headless Chrome, offline: no request leaves the machine, before or after Play.
 * Usage: node tests/video_test.js [--shots DIR]     (needs Google Chrome or CHROME=/path; no npm packages) */
"use strict";
const http = require("http"), fs = require("fs"), path = require("path"), os = require("os"), { spawn } = require("child_process");
const ROOT = path.resolve(__dirname, "..");
const SHOTS = process.argv.includes("--shots") ? process.argv[process.argv.indexOf("--shots") + 1] : null;
const PLAYER = /^https:\/\/www\.youtube-nocookie\.com\/embed\//;
let playing = false;
const CHROME = process.env.CHROME || ["/Applications/Google Chrome.app/Contents/MacOS/Google Chrome", "/usr/bin/google-chrome", "/usr/bin/chromium", "/usr/bin/chromium-browser"].find(p => fs.existsSync(p));
const TYPES = { ".html": "text/html", ".js": "text/javascript", ".css": "text/css", ".svg": "image/svg+xml", ".woff2": "font/woff2", ".woff": "font/woff", ".ttf": "font/ttf" };
const SYNC_HOSTS = /^https:\/\/(www\.gstatic\.com\/firebasejs\/|[\w-]+\.googleapis\.com\/|[\w-]+\.firebaseapp\.com\/)/;
const FILES = ["/js/videos.js", "/js/data/videos.js"];
const { sweep, turn } = require("../../tests/pace");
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
    const dir = fs.mkdtempSync(path.join(os.tmpdir(), "mad1-video-"));
    const p = spawn(CHROME, ["--headless=new", "--remote-debugging-port=0", "--user-data-dir=" + dir, "--no-first-run", "--no-default-browser-check", "--disable-extensions", "--disable-background-networking", "--disable-component-update", "--disable-sync", "--window-size=1280,900", "--disable-features=IsolateOrigins,site-per-process", "--host-resolver-rules=MAP * ~NOTFOUND, EXCLUDE 127.0.0.1", "about:blank"], { stdio: ["ignore", "ignore", "pipe"] });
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
      else if (playing && PLAYER.test(u)) { external.push(u); send("Fetch.fulfillRequest", { requestId: p.requestId, responseCode: 200, responseHeaders: [{ name: "Content-Type", value: "text/html" }], body: "" }).catch(() => {}); }   /* a stand-in page: the test never reaches YouTube */
      else { if (!SYNC_HOSTS.test(u)) { external.push(u); fail("blocked external request " + u); } send("Fetch.failRequest", { requestId: p.requestId, errorReason: "InternetDisconnected" }).catch(() => {}); }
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

  const boot = (fs.readFileSync(path.join(ROOT, "index.html"), "utf8").match(/<script src="[^"]+"/g) || []).map(x => path.posix.normalize("/" + x.slice(13, -1))).sort();
  const scripts = () => requests.filter(u => u.endsWith(".js") && !/^\/(pwa|shared\/(analytics|founding-pass))\.js$/.test(u)).sort();   /* pwa.js and the two it adds are on every page */
  const card = `document.querySelector("#main .vstrip .vcard")`;
  const cardsIn = async () => { for (let i = 0; i < 100 && !(await ev(`!!${card}`)); i++) await sleep(50); };
  async function strip(topic) { await visit("#topic/" + topic); await cardsIn(); }
  const open = () => ev(`(document.querySelector("#main .vstrip").open=true,true)`);

  /* ---------- #home: the baseline scripts and nothing else ---------- */
  await load(); await ev(`(APP.resetState(),localStorage.clear(),APP.setTheme(false),location.hash="#home",true)`);
  requests.length = 0; await load("#home"); await sleep(300); where = "#home";
  ok(JSON.stringify(scripts()) === JSON.stringify(boot), "#home scripts differ from index.html: " + scripts().filter(u => boot.indexOf(u) < 0));
  ok(FILES.every(f => !asked(f)), "a video file was fetched at #home");
  ok(!external.length, "external request at #home: " + external);

  /* ---------- every topic: loaded on open, facade only, no outside request ---------- */
  requests.length = 0;
  const topics = await ev(`APP.manifest.topics.filter(function(m){return !m.fixture&&APP.isReady(m)}).map(function(m){return m.id})`);
  ok(topics.length === 8, "expected 8 ready topics, found " + topics.length);
  const counts = [];
  for (const t of topics) {
    await strip(t); where = t;
    await expect(t + " preview", `var d=document.querySelector("#main .vstrip"),seen=[].filter.call(d.querySelectorAll(".vcard"),function(c){return c.getBoundingClientRect().height>0});return d.open&&seen.length===1&&document.querySelectorAll("#main .vstrip").length===1?"ok":"strip missing, doubled, closed, or "+seen.length+" clips before asking"`);
    await open(); await sleep(80);
    for (const lang of ["hinglish", "english"]) {
      await click(`.vstrip [data-lang="${lang}"]`); await sleep(40);
      await expect(t + " " + lang, `var d=document.querySelector("#main .vstrip"),list=APP.videos.filter(function(v){return v.topicId==="${t}"&&v.lang==="${lang}"}),c=d.querySelectorAll(".vcard");
        if(!list.length||c.length!==list.length)return c.length+" cards for "+list.length+" clips";
        if(d.querySelector("img,iframe,video,script"))return "the facade holds media";
        if(/ytimg|youtube\\.com\\/(embed|iframe_api)/.test(d.innerHTML))return "YouTube asset referenced";
        var v=list[0],x=c[0].textContent,w=APP.videoClock(v.startSec)+"–"+APP.videoClock(v.endSec);
        var total=APP.pyqMeta("${t}","q2","exam").length;
        if([v.label,v.title,v.channel,w,"Covers "+v.coversPyqs.count+"/"+total+" Quiz 2 PYQs",v.about,"Exam trap: "+v.trap].some(function(s){return x.indexOf(s.replace(/\x60/g,""))<0}))return "card text incomplete";
        if(!c[0].querySelector(".vtrap").textContent.length||!c[0].querySelector(".vface svg"))return "no callout or icon";
        if(c[0].querySelector(".vlesson").getAttribute("href")!=="#topic/${t}/lesson/"+v.lesson)return "lesson link";
        var got=APP.pyqMeta("${t}","q2","exam").filter(function(q){return list.some(function(v){return v.coversPyqs.subs.indexOf(q.sub)>=0&&v.tags.indexOf(q.concept)>=0})}).length;
        var pill=list.length+" "+("${lang}"==="english"?"English":"Hinglish")+" clip"+(list.length===1?"":"s")+" · covers "+got+"/"+total+" PYQs";
        if(d.querySelector(".vcover").textContent!==pill)return "pill reads "+d.querySelector(".vcover").textContent+", want "+pill;
        var a=c[0].querySelector(".vact a");return a.getAttribute("href")==="https://youtu.be/"+v.videoId+"?t="+v.startSec&&/Open on YouTube ↗/.test(a.textContent)?"ok":"bad link "+a.getAttribute("href")`);
    }
    counts.push(t);
  }
  where = "all topics";
  ok(FILES.every(f => asked(f) === 1), "video files requested " + FILES.map(asked) + " times, expected once each");
  ok(!external.length, "topic pages made outside requests: " + external);

  /* ---------- language: default, persistence across reload, fallback ---------- */
  await ev(`(localStorage.removeItem("nerdhub:videoLang"),true)`); await load("#topic/db-sql"); await strip("db-sql");
  await expect("default hinglish", `return document.querySelector('.vstrip [data-lang="hinglish"]').getAttribute("aria-pressed")==="true"?"ok":"default is not Hinglish"`);
  await click('.vstrip [data-lang="english"]');
  await load("#topic/db-sql"); await strip("db-sql");
  await expect("persisted", `return localStorage.getItem("nerdhub:videoLang")==="english"&&document.querySelector('.vstrip [data-lang="english"]').getAttribute("aria-pressed")==="true"&&${card}.dataset.vid===APP.videos.filter(function(v){return v.topicId==="db-sql"&&v.lang==="english"})[0].videoId?"ok":"choice lost on reload"`);
  await strip("templating");
  await expect("persisted across topics", `return document.querySelector('.vstrip [data-lang="english"]').getAttribute("aria-pressed")==="true"?"ok":"other topic ignores the choice"`);
  await ev(`(localStorage.setItem("nerdhub:videoLang","hinglish"),APP.videos=APP.videos.filter(function(v){return !(v.topicId==="web-arch"&&v.lang==="hinglish")}),true)`);
  await strip("web-arch");
  await expect("fallback", `var b=document.querySelectorAll(".vstrip .vlang button");return b.length===1&&b[0].dataset.lang==="english"&&${card}?"ok":"no clean fallback to English"`);

  /* ---------- Play: offline message, then the player with the exact window ---------- */
  await load("#topic/flask-core"); await strip("flask-core"); await open(); external.length = 0; where = "offline";
  await send("Network.emulateNetworkConditions", { offline: true, latency: 0, downloadThroughput: -1, uploadThroughput: -1 });
  await click(".vstrip .vplay"); await sleep(200);
  await expect("offline", `var o=document.querySelector(".vstrip .voff");return !navigator.onLine&&!o.hidden&&/offline/.test(o.textContent)&&!document.querySelector(".vstrip iframe")?"ok":"no calm offline message"`);
  ok(!external.length, "offline Play made a request " + external);
  await send("Network.emulateNetworkConditions", { offline: false, latency: 0, downloadThroughput: -1, uploadThroughput: -1 });
  for (const t of topics) for (const lang of ["hinglish", "english"]) {
    await strip(t); await open(); await click(`.vstrip [data-lang="${lang}"]`); await sleep(40);
    const x = await ev(`APP.videos.filter(function(v){return v.topicId==="${t}"&&v.lang==="${lang}"})[0]`);
    const want = `https://www.youtube-nocookie.com/embed/${x.videoId}?start=${x.startSec}&end=${x.endSec}&rel=0&autoplay=1`;
    external.length = 0; playing = true; where = "play " + t + " " + lang;
    await click(".vstrip .vplay"); for (let i = 0; i < 60 && !external.length; i++) await sleep(50);
    await expect("play " + t + " " + lang, `var f=document.querySelectorAll(".vstrip iframe");return f.length===1&&f[0].getAttribute("src")===${JSON.stringify(want)}&&document.querySelector(".vstrip .voff").hidden?"ok":"iframe is "+(f[0]&&f[0].getAttribute("src"))`);
    ok(external.length === 1 && external[0] === want, "player requests: " + external);
    await ev(`(document.querySelector("#main .vstrip").open=false,true)`); await sleep(80);
    await expect("closing stops " + t + " " + lang, `return document.querySelector(".vstrip iframe")?"player survived closing":"ok"`);
    playing = false;
  }
  external.length = 0;

  /* ---------- the loader's three tries; a lost file never blocks the lessons ---------- */
  expecting = true;
  await load("#home"); requests.length = 0; failing[FILES[1]] = 2; await strip("web-arch"); await sleep(1800); where = "retry";
  ok(asked(FILES[1]) === 3, "expected 3 attempts, saw " + asked(FILES[1]));
  await expect("third try", `return ${card}?"ok":"strip empty after the third try"`);
  await load("#home"); failing[FILES[0]] = 3; await visit("#topic/web-arch"); await sleep(2200);
  await expect("three failures", `return document.querySelector(".vstrip .vretry")&&document.querySelector("#main .chap-sec .inshort,#main .lesson-index")?"ok":"no retry button, or lessons blocked"`);
  await click(".vstrip .vretry"); await sleep(800);
  await expect("recovery", `return ${card}?"ok":"retry did not recover"`);
  expecting = false;

  /* ---------- every past-question group with a clip has a button that opens the strip at that clip, and plays nothing ---------- */
  for (const [i, [w, h, mobile]] of [[1280, 900, false], [1001, 800, false], [360, 760, true]].entries()) {
    await send("Emulation.setDeviceMetricsOverride", { width: w, height: h, deviceScaleFactor: 1, mobile });
    for (const t of turn(topics, i, 3)) {
      await ev(`(localStorage.setItem("nerdhub:videoLang","hinglish"),true)`); await load("#topic/" + t + "/pyqs"); await cardsIn(); await sleep(80); where = `Watch clip ${w} ${t}`;
      const groups = await ev(`[].map.call(document.querySelectorAll("#main .pgroup"),function(g){return {sub:g.dataset.sub,button:!!g.querySelector("summary .vwatch"),open:g.open}})`);
      ok(groups.length > 0, "no past-question groups");
      for (let i = 0; i < groups.length; i++) {
        const g = groups[i];
        const hits = await ev(`["hinglish","english"].map(function(l){return APP.videos.filter(function(v){return v.topicId==="${t}"&&v.lang===l&&v.coversPyqs.subs.indexOf(${JSON.stringify(g.sub)})>=0}).map(function(v){return v.videoId})})`);
        const has = hits[0].length + hits[1].length > 0, want = hits[0].length ? hits[0] : hits[1];
        ok(g.button === has, g.sub + ": button " + g.button + ", clips " + has);
        if (!has) continue;
        await ev(`(document.querySelector('#main .vstrip [data-lang="hinglish"]').click(),[].forEach.call(document.querySelectorAll('#main .vall[aria-expanded="true"]'),function(b){b.click()}),window.scrollTo(0,document.body.scrollHeight),true)`);
        await ev(`(document.querySelectorAll("#main .pgroup")[${i}].querySelector(".vwatch").click(),true)`); await sleep(100);
        const got = await ev(`(function(){var h=[].slice.call(document.querySelectorAll("#main .vcard.hit")),r=h[0]&&h[0].getBoundingClientRect();return {ids:h.map(function(c){return c.dataset.vid}),seen:!!r&&r.height>0&&r.bottom>60&&r.top<innerHeight-60,focus:!!h[0]&&h[0].contains(document.activeElement),open:document.querySelectorAll("#main .pgroup")[${i}].open,frames:document.querySelectorAll("#main iframe").length,over:document.documentElement.scrollWidth-document.documentElement.clientWidth}})()`);
        ok(JSON.stringify(got.ids) === JSON.stringify(want), g.sub + " marks " + got.ids + ", want " + want);
        ok(got.seen && got.focus, g.sub + ": clip not on screen with its Play button focused " + JSON.stringify(got));
        ok(got.open === g.open && got.frames === 0 && got.over <= 0, g.sub + ": the group toggled, a player mounted or the page overflows " + JSON.stringify(got));
      }
    }
  }
  /* on a lesson, the folded list holds that lesson's clips */
  await ev(`(localStorage.setItem("nerdhub:videoLang","hinglish"),true)`); await load("#topic/sys-perf/lesson/hierarchy"); await cardsIn(); await open(); await sleep(80); where = "lesson preview";
  await expect("lesson preview", `var seen=[].filter.call(document.querySelectorAll("#main .vstrip .vcard"),function(c){return c.getBoundingClientRect().height>0}).map(function(c){return c.dataset.vid}),want=APP.videos.filter(function(v){return v.topicId==="sys-perf"&&v.lang==="hinglish"&&v.lesson==="hierarchy"}).map(function(v){return v.videoId});return want.length&&JSON.stringify(seen)===JSON.stringify(want)?"ok":"shows "+seen+", want "+want`);
  ok(!external.length, "outside requests before any further Play: " + external);

  /* ---------- layout: three widths, both themes ---------- */
  for (const [i, [w, h, mobile]] of [[1280, 900, false], [1001, 800, false], [360, 760, true]].entries()) {
    await send("Emulation.setDeviceMetricsOverride", { width: w, height: h, deviceScaleFactor: 1, mobile });
    for (const dark of turn([false, true], i, 2)) {
      for (const t of topics) for (const lang of ["hinglish", "english"]) {
        await ev(`(APP.setTheme(${dark}),true)`); await strip(t); await open(); await click(`.vstrip [data-lang="${lang}"]`); await sleep(40);
        where = `${w} ${dark ? "dark" : "light"} ${t} ${lang}`;
        await ev(`([].forEach.call(document.querySelectorAll('.vstrip .vall[aria-expanded="false"]'),function(b){b.click()}),true)`);
        await expect(where, `var v=innerWidth,s=document.querySelector(".vstrip"),bad=[].slice.call(s.querySelectorAll("*")).filter(function(e){var r=e.getBoundingClientRect();return r.right>v+1||r.left<-1});
          return document.documentElement.scrollWidth<=v+1&&!bad.length&&${card}.getBoundingClientRect().height>100?"ok":"overflow "+document.documentElement.scrollWidth+" > "+v`);
      }
      if (SHOTS) {
        await strip("rest-api"); await open(); await ev(`(document.querySelector(".vstrip").scrollIntoView({block:"start",behavior:"instant"}),true)`); await sleep(300);
        const r = await send("Page.captureScreenshot", { format: "png" });
        fs.writeFileSync(path.join(SHOTS, `video-${w}-${dark ? "dark" : "light"}.png`), Buffer.from(r.data, "base64"));
      }
    }
  }
  where = "end"; ok(!external.length, "unexpected outside requests: " + external);

  ch.proc.kill(); srv.close();
  where = "late scripts"; ok((await require("../../tests/video_discovery")("mad1", SHOTS)) === 0, "the delayed-network check failed (see above)");
  problems.forEach(p => console.log("FAIL " + p));
  console.log(`video: ${checks} checks over ${counts.length} topics, ${problems.length} failures`);
  process.exit(problems.length ? 1 : 0);
})().catch(e => { console.error(where + ": " + e.stack); process.exit(1); });
