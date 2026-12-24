#!/usr/bin/env node
/* Headless Chrome gate for the "Watch just enough" cards (no npm: Node 22+). #home loads no video file; a topic page
 * makes no request to another host until Play clip; the language toggle switches and survives a reload; offline shows a
 * message; online mounts the youtube-nocookie frame with the exact window; no console error or sideways scroll at
 * 1280 and 360 px, light and dark. The frame itself is answered locally with an empty page: nothing leaves the machine.
 * Usage: node tests/video_test.js      (CHROME=/path to override, SHOTS=/dir to save screenshots) */
"use strict";
const http = require("http"), fs = require("fs"), path = require("path"), os = require("os"), vm = require("vm"), { spawn } = require("child_process");
const ROOT = path.resolve(__dirname, "..");
const SITE = { name: "pdsa", ns: "PDSA", hash: id => "#topic-" + id, lesson: (t, l) => "#topic-" + t + "/" + l };
const ctx = { window: {} }; vm.runInNewContext(fs.readFileSync(path.join(ROOT, "js/data/videos.js"), "utf8"), ctx);
const VIDEOS = ctx.window.NERDHUB_VIDEOS, TOPICS = [...new Set(VIDEOS.map(v => v.topicId))];
const SHOTS = process.env.SHOTS || "";
const CHROME = process.env.CHROME || ["/Applications/Google Chrome.app/Contents/MacOS/Google Chrome", "/usr/bin/google-chrome", "/usr/bin/chromium", "/usr/bin/chromium-browser"].find(p => fs.existsSync(p));
const TYPES = { ".html": "text/html", ".js": "text/javascript", ".css": "text/css", ".svg": "image/svg+xml", ".woff2": "font/woff2", ".woff": "font/woff", ".ttf": "font/ttf", ".json": "application/json", ".png": "image/png" };
const problems = [], requests = [], external = [];
let checks = 0, where = "start";
const fail = msg => { problems.push(where + ": " + msg) };
const check = (cond, msg) => { checks++; if (!cond) fail(msg) };
const { sweep, turn } = require("../../tests/pace");
const sleep = ms => new Promise(r => setTimeout(r, ms));
function serve() {
  return new Promise(res => {
    const srv = http.createServer((req, rsp) => {
      const u = decodeURIComponent(req.url.split("?")[0]); requests.push(u);
      const f = (u.startsWith("/shared/") || !fs.existsSync(path.join(ROOT, u)) ? path.join(ROOT, "..", u) : path.join(ROOT, u === "/" ? "index.html" : u));
      if ((!f.startsWith(ROOT) && !f.startsWith(path.join(ROOT, "..") + path.sep)) || !fs.existsSync(f) || fs.statSync(f).isDirectory()) { rsp.writeHead(404); return rsp.end("not found"); }
      rsp.writeHead(200, { "Content-Type": TYPES[path.extname(f)] || "application/octet-stream" }); fs.createReadStream(f).pipe(rsp);
    });
    srv.listen(0, "127.0.0.1", () => res(srv));
  });
}
function launch() {
  return new Promise((res, rej) => {
    const dir = fs.mkdtempSync(path.join(os.tmpdir(), "video-chrome-"));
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
      if (u.startsWith(ORIGIN) || u.startsWith("data:") || u.startsWith("blob:")) return void send("Fetch.continueRequest", { requestId: p.requestId }).catch(() => {});
      external.push(u);
      send("Fetch.fulfillRequest", { requestId: p.requestId, responseCode: 200, responseHeaders: [{ name: "Content-Type", value: "text/html" }], body: Buffer.from("<!doctype html><link rel=icon href=data:,><title>stub</title>").toString("base64") }).catch(() => {});
    }
    if (m.method === "Runtime.exceptionThrown") fail("page error " + (p.exceptionDetails.exception && p.exceptionDetails.exception.description || p.exceptionDetails.text));
    if (m.method === "Runtime.consoleAPICalled" && (p.type === "error" || p.type === "assert" || p.type === "warning")) fail("console." + p.type + " " + p.args.map(a => a.value || a.description).join(" "));
    if (m.method === "Log.entryAdded" && p.entry.level === "error") fail("log error " + p.entry.text + " " + (p.entry.url || ""));
  });
  await send("Fetch.enable", { patterns: [{ urlPattern: "*" }] });
  for (const m of ["Page.enable", "Runtime.enable", "Network.enable", "Log.enable"]) await send(m);
  await send("Network.setCacheDisabled", { cacheDisabled: true });
  await send("Emulation.setEmulatedMedia", { features: [{ name: "prefers-reduced-motion", value: "reduce" }] });
  await send("Page.addScriptToEvaluateOnNewDocument", { source: 'if(location.origin!=="null")Object.defineProperty(Navigator.prototype,"onLine",{get:function(){return sessionStorage.getItem("test-online")==="1"}})' });
  async function ev(expr) {
    const r = await send("Runtime.evaluate", { expression: expr, awaitPromise: true, returnByValue: true });
    if (r.exceptionDetails) throw new Error("eval failed: " + (r.exceptionDetails.exception && r.exceptionDetails.exception.description || r.exceptionDetails.text) + "\n  in: " + expr.slice(0, 300));
    return r.result.value;
  }
  const run = body => ev(`(function(){${body}})()`);
  async function until(expr, what) { for (let i = 0; i < 160; i++) { try { if (await ev(expr)) return true } catch (e) {} await sleep(50) } checks++; fail("timed out waiting for " + what); return false }
  async function size(w) { await send("Emulation.setDeviceMetricsOverride", { width: w, height: w < 500 ? 780 : 900, deviceScaleFactor: 1, mobile: w < 500 }) }
  const BOOT = `!!window.${SITE.ns} && !!document.querySelector('#main h1, #main h2')`;
  async function load(hash) { await send("Page.navigate", { url: "about:blank" }); await send("Page.navigate", { url: ORIGIN + "/index.html" + hash }); await until(BOOT, "boot"); await sleep(250) }
  const strip = id => `!!document.querySelector('#main .vids .vid[data-vid]') && ${JSON.stringify(VIDEOS.filter(v => v.topicId === id).map(v => v.videoId))}.indexOf(document.querySelector('#main .vids .vid').dataset.vid)>=0`;
  async function go(id) { await ev(`location.hash=${JSON.stringify(SITE.hash(id))}`); await sleep(60); await until(strip(id), "video strip of " + id) }
  const shown = () => run(`return [].map.call(document.querySelectorAll('#main .vids .vid'),function(c){return c.dataset.vid})`);
  const want = (id, lang) => VIDEOS.filter(v => v.topicId === id && v.lang === lang).map(v => v.videoId);
  const click = sel => run(`document.querySelector(${JSON.stringify(sel)}).click()`);
  const asked = () => requests.filter(u => /videos\.js$/.test(u)).length;
  const reached = (t, l) => { const secs = new Set(VIDEOS.filter(v => v.topicId === t && v.lang === l).flatMap(v => v.tags)), q = pyqSecs(t); return { n: q.filter(k => secs.has(k)).length, of: q.length }; };
  function pyqSecs(t) { const c = { PDSA: { topics: {} } }; vm.runInNewContext(fs.readFileSync(path.join(ROOT, "js/data/topic-" + t + ".js"), "utf8"), c); return c.PDSA.topics[t].pyqs.map(q => q.sec); }
  async function shot(name) { if (!SHOTS) return; await run("document.querySelector('#main .vids').scrollIntoView({block:'start'})"); await sleep(150); const r = await send("Page.captureScreenshot", { format: "png" }); fs.writeFileSync(path.join(SHOTS, SITE.name + "-video-" + name + ".png"), Buffer.from(r.data, "base64")) }

  try {
    await size(1280);
    where = "home"; await load("#home"); await sleep(500);
    check(asked() === 0, "a video file was requested on #home");
    check(await run(`return !window.NERDHUB_VIDEOS && !${SITE.ns}.videoStrip && !document.querySelector('.vids')`), "video code is present on #home");

    for (const id of TOPICS) {
      where = id; await go(id);
      const first = want(id, "hinglish").length ? "hinglish" : "english";
      check(await run("var d=document.querySelector('#main .vids');return d.open && document.querySelectorAll('#main .vids').length===1 && [].every.call(d.querySelectorAll('.vid'),function(c){return c.getBoundingClientRect().height>0})"), "one open strip showing every clip on a wide topic page");
      check(JSON.stringify(await shown()) === JSON.stringify(want(id, first)), "default cards are the " + first + " clips");
      for (const lang of ["english", "hinglish"]) {
        if (!want(id, lang).length) continue;
        await click(`#main .vids-b[data-lang=${lang}]`);
        check(JSON.stringify(await shown()) === JSON.stringify(want(id, lang)), "toggle shows the " + lang + " clips");
        check(await run(`return localStorage.getItem("nerdhub:videoLang")===${JSON.stringify(lang)} && document.querySelector('#main .vids-b[data-lang=${lang}]').getAttribute("aria-pressed")==="true"`), lang + " is not remembered or marked");
        const v = VIDEOS.filter(x => x.topicId === id && x.lang === lang)[0];
        check(await run(`var c=document.querySelector('#main .vid');return c.querySelector('.vid-title').textContent===${JSON.stringify(v.title)} && c.querySelector('.vid-covers').textContent===${JSON.stringify(v.coversPyqs)} && c.querySelector('.vid-label').textContent===${JSON.stringify(v.label)} && c.querySelector('.vid-about').textContent===${JSON.stringify(v.about)} && c.querySelector('.vid-trap').textContent===${JSON.stringify("Exam trap: " + v.trap)} && c.querySelector('.vid-out').href===${JSON.stringify("https://youtu.be/" + v.videoId + "?t=" + v.startSec)} && c.querySelector('.vid-lesson').getAttribute('href')===${JSON.stringify(SITE.lesson(id, v.lesson))} && !c.querySelector('iframe,img')`), "card content of " + v.videoId);
      }
      check(external.length === 0, "external requests before any click on Play: " + external.join(" "));
    }
    check(asked() === 2, "the two video files should be fetched once each, saw " + asked());

    const id = TOPICS[TOPICS.length - 1];
    where = "reload"; await click("#main .vids-b[data-lang=english]");
    await load(SITE.hash(id)); await until(strip(id), "strip after reload");
    check(JSON.stringify(await shown()) === JSON.stringify(want(id, "english")), "English was not kept across a reload");
    await click("#main .vids-b[data-lang=hinglish]");
    await load(SITE.hash(id)); await until(strip(id), "strip after second reload");
    check(JSON.stringify(await shown()) === JSON.stringify(want(id, "hinglish")), "Hinglish was not kept across a reload");

    where = "offline play"; await click("#main .vid button");
    check(await run("var c=document.querySelector('#main .vid');return !c.querySelector('iframe') && /offline/.test(c.querySelector('[role=status]').textContent)"), "no calm offline message");
    check(external.length === 0, "offline Play made a request: " + external.join(" "));

    for (const [w, theme] of sweep([1280, 360], ["light", "dark"])) {
      where = w + "px " + theme; await size(w); await run(`sessionStorage.removeItem("test-online")`);
      for (const t of TOPICS) {
        where = t + " " + w + "px " + theme; await go(t);
        await run(`document.documentElement.dataset.theme=${JSON.stringify(theme)};var m=document.querySelector('#main .vids-all[aria-expanded=false]');if(m)m.click()`);
        for (const lang of ["english", "hinglish"]) {
          await click(`#main .vids-b[data-lang=${lang}]`);
          const c = reached(t, lang), pill = want(t, lang).length + " " + (lang === "english" ? "English" : "Hinglish") + " clips · covers " + c.n + "/" + c.of + " PYQs";
          check(await ev("document.querySelector('#main .vids-pill').textContent") === pill, "pill should read " + pill);
        }
        for (const lang of ["english", "hinglish"]) {
          if (!want(t, lang).length) continue;
          await click(`#main .vids-b[data-lang=${lang}]`); await sleep(40);
          const over = await run("var W=document.documentElement.clientWidth,d=document.querySelector('#main .vids');var out=[].filter.call(d.querySelectorAll('*'),function(e){var r=e.getBoundingClientRect();return r.width&&(r.right>W+0.5||r.left<-0.5)}).length;return {page:document.documentElement.scrollWidth-W,out:out,box:d.scrollWidth-d.clientWidth}");
          check(over.page <= 0 && over.out === 0 && over.box <= 0, "sideways overflow " + JSON.stringify(over));
        }
      }
      await shot(w + "-" + theme);
    }

    /* every past-question group with a clip has a button that opens the strip at that clip, and plays nothing */
    for (const [i, w] of [1280, 1001, 360].entries()) {
      await size(w);
      for (const t of turn(TOPICS, i, 3)) {
        where = t + " Watch clip " + w; const before = external.length;
        await load("#home"); await run(`localStorage.setItem("nerdhub:videoLang","hinglish")`); await load(SITE.hash(t) + "/pyqs"); await until(strip(t), "strip on the PYQ view");
        const groups = await run("return [].map.call(document.querySelectorAll('#main .pgroup'),function(g){return {secs:g.dataset.secs.split(' '),button:!!g.querySelector('summary .vids-jump'),open:g.open}})");
        for (let i = 0; i < groups.length; i++) {
          const g = groups[i], hits = l => VIDEOS.filter(v => v.topicId === t && v.lang === l && v.tags.some(k => g.secs.includes(k))).map(v => v.videoId);
          const has = hits("hinglish").length + hits("english").length > 0;
          check(g.button === has, "group " + g.secs + ": button " + g.button + ", clips " + has);
          if (!has) continue;
          await run(`localStorage.setItem("nerdhub:videoLang","hinglish");document.querySelector('#main .vids-b[data-lang=hinglish]').click();var m=document.querySelector('#main .vids-all[aria-expanded=true]');if(m)m.click();window.scrollTo(0,document.body.scrollHeight)`);
          await run(`document.querySelectorAll('#main .pgroup')[${i}].querySelector('.vids-jump').click()`); await sleep(80);
          const lang = hits("hinglish").length ? "hinglish" : "english";
          const got = await run(`var h=[].slice.call(document.querySelectorAll('#main .vid.hit')),r=h[0]&&h[0].getBoundingClientRect(),g=document.querySelectorAll('#main .pgroup')[${i}];return {ids:h.map(function(c){return c.dataset.vid}),seen:!!r&&r.height>0&&r.bottom>60&&r.top<innerHeight-60,focus:!!h[0]&&h[0].contains(document.activeElement),group:g.open,frames:document.querySelectorAll('#main iframe').length,over:document.documentElement.scrollWidth-document.documentElement.clientWidth}`);
          check(JSON.stringify(got.ids) === JSON.stringify(hits(lang)), "group " + g.secs + " marks " + got.ids + ", want " + hits(lang));
          check(got.seen && got.focus, "group " + g.secs + ": clip not on screen with its Play button focused " + JSON.stringify(got));
          check(got.group === g.open && got.frames === 0 && got.over <= 0, "group " + g.secs + ": the header toggled, a player mounted or the page overflows " + JSON.stringify(got));
        }
        check(external.length === before, "Watch clip made an outside request");
      }
    }
    await load(SITE.hash(id)); await until(strip(id), "strip before online play");

    where = "online play"; await size(360); await go(id); await run(`sessionStorage.setItem("test-online","1");document.querySelector('#main .vids').open=true`);
    for (const lang of ["hinglish", "english"]) {
      await click(`#main .vids-b[data-lang=${lang}]`);
      const v = VIDEOS.filter(x => x.topicId === id && x.lang === lang)[0], src = `https://www.youtube-nocookie.com/embed/${v.videoId}?start=${v.startSec}&end=${v.endSec}&rel=0&autoplay=1`;
      await click("#main .vid button"); await sleep(300);
      check(await run(`var c=document.querySelector('#main .vid'),f=c.querySelector('iframe');return !!f && f.getAttribute('src')===${JSON.stringify(src)} && document.querySelectorAll('#main iframe').length===1 && f.getBoundingClientRect().right<=document.documentElement.clientWidth && f.getBoundingClientRect().height>100`), "iframe is not " + src);
      check(external.indexOf(src) >= 0, "the frame was not requested");
    }
    check(external.every(u => u.startsWith("https://www.youtube-nocookie.com/embed/") || u === "data:,"), "unexpected external request: " + external.join(" "));
    await shot("playing-360");
    await click("#main .vids>summary"); await sleep(80);
    check(await run("return !document.querySelector('#main .vids iframe')"), "closing the strip leaves the player running");
    await click("#main .vids>summary"); await click("#main .vid-lesson"); await sleep(250);
    check(await run(`return location.hash.indexOf(${JSON.stringify("/")})>=0 && !!document.querySelector('#main h2')`), "the lesson link does not open a lesson");
  } catch (e) { fail(String(e && e.stack || e)) }
  finally { try { await cdp.send("Browser.close") } catch (e) {} ch.proc.kill(); srv.close(); }
  where = "late scripts"; check((await require("../../tests/video_discovery")("pdsa", SHOTS)) === 0, "the delayed-network check failed (see above)");
  problems.forEach(p => console.log("FAIL " + p));
  console.log(`video_test (${SITE.name}): ${checks} checks, ${TOPICS.length} topics, ${problems.length} problems`);
  process.exit(problems.length ? 1 : 0);
})();
