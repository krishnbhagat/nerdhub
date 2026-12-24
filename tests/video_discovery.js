#!/usr/bin/env node
/* Can a reader find the "Watch Just Enough" clips on a slow connection? Every script that is not in index.html is served
 * 300 ms late, as on the live site. At 1280 and 360 px: #home asks for no video file but links to #videos; every topic
 * shows the strip with its clip count (above the fold at 1280), one clip at first (all on a wide PDSA topic page); the strip is
 * there on every view of a topic and beside a lesson link; a quick change of page leaves no stale topic behind; #videos
 * lists every topic; no top bar button leaves a 1001 or 1280 px screen, also with counts and a scrollbar. Nothing leaves the machine: any outside request is a failure.
 * Called by each subject's video browser test. Alone: node tests/video_discovery.js <mad1|java|pdsa|mlt|mlf> [--shots DIR] */
"use strict";
const http = require("http"), fs = require("fs"), path = require("path"), os = require("os"), vm = require("vm"), { spawn } = require("child_process");
const CHROME = process.env.CHROME || ["/Applications/Google Chrome.app/Contents/MacOS/Google Chrome", "/usr/bin/google-chrome", "/usr/bin/chromium", "/usr/bin/chromium-browser"].find(p => fs.existsSync(p));
const TYPES = { ".html": "text/html", ".js": "text/javascript", ".css": "text/css", ".svg": "image/svg+xml", ".woff2": "font/woff2", ".woff": "font/woff", ".ttf": "font/ttf", ".json": "application/json", ".png": "image/png" };
const SYNC = /^https:\/\/(www\.gstatic\.com\/firebasejs\/|[\w-]+\.googleapis\.com\/|[\w-]+\.firebaseapp\.com\/)/;
const DELAY = 300;
const A = { strip: ".vstrip", card: ".vcard", more: ".vall" }, B = { strip: ".vids", card: ".vid", more: ".vids-all" }, C = { strip: ".nhv", card: ".nhv-card", more: ".nhv-all" };
const VIEWS = ["teacher", "pyqs", "test", "revise"];
const SITES = {
  mad1: Object.assign({ hash: t => "#topic/" + t, views: VIEWS }, A),
  java: Object.assign({ hash: t => "#topic/" + t, views: VIEWS, grid: true }, B),
  pdsa: Object.assign({ hash: t => "#topic-" + t, views: VIEWS, paged: true, grid: true }, B),
  mlf: Object.assign({ hash: t => "#topic/" + t, views: VIEWS, grid: true }, C),
  mlt: Object.assign({ hash: t => "#t-" + t, views: [], sections: true, grid: true }, C)
};
const { turn } = require("./pace.js");
const sleep = ms => new Promise(r => setTimeout(r, ms));

function clips(root) {
  const window = {}, APP = {};
  vm.runInNewContext(fs.readFileSync(path.join(root, "js/data/videos.js"), "utf8"), { window, APP });
  return APP.videos || window.NERDHUB_VIDEOS || window.NHVideoData;
}

module.exports = async function discovery(name, shots) {
  const site = SITES[name], root = path.resolve(__dirname, "..", name), data = clips(root), topics = [...new Set(data.map(c => c.topicId))];
  const boot = new Set((fs.readFileSync(path.join(root, "index.html"), "utf8").match(/<script src="[^"]+"/g) || []).map(x => path.posix.normalize("/" + x.slice(13, -1))));
  const problems = [], requests = [], external = [];
  let checks = 0, where = "start";
  const ok = (c, m) => { checks++; if (!c) problems.push(where + ": " + m); };
  if (!CHROME) throw new Error("No Chrome found; set CHROME=/path/to/chrome");

  const srv = await new Promise(res => {
    const s = http.createServer((req, rsp) => {
      const u = decodeURIComponent(req.url.split("?")[0]), f = (u.startsWith("/shared/") || !fs.existsSync(path.join(root, u)) ? path.join(root, "..", u) : path.join(root, u === "/" ? "index.html" : u));
      requests.push(u);
      setTimeout(() => {
        if ((!f.startsWith(root) && !f.startsWith(path.join(root, "..") + path.sep)) || !fs.existsSync(f) || fs.statSync(f).isDirectory()) { rsp.writeHead(404); return rsp.end(); }
        rsp.writeHead(200, { "Content-Type": TYPES[path.extname(f)] || "application/octet-stream", "Cache-Control": "no-store" }); fs.createReadStream(f).pipe(rsp);
      }, u.endsWith(".js") && !boot.has(u) ? DELAY : 0);
    });
    s.listen(0, "127.0.0.1", () => res(s));
  });
  const ORIGIN = "http://127.0.0.1:" + srv.address().port;
  const dir = fs.mkdtempSync(path.join(os.tmpdir(), name + "-discovery-"));
  const proc = spawn(CHROME, ["--headless=new", "--remote-debugging-port=0", "--user-data-dir=" + dir, "--no-first-run", "--no-default-browser-check", "--disable-extensions", "--disable-background-networking", "--disable-component-update", "--disable-sync", "--hide-scrollbars", "about:blank"], { stdio: ["ignore", "ignore", "pipe"] });
  const url = await new Promise((res, rej) => {
    let buf = ""; const t = setTimeout(() => rej(new Error("chrome did not start\n" + buf)), 20000);
    proc.stderr.on("data", d => { buf += d; const m = buf.match(/DevTools listening on (ws:\/\/\S+)/); if (m) { clearTimeout(t); res(m[1]); } });
  });
  const ws = new WebSocket(url), wait = {}; let id = 0, S;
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
      if (!SYNC.test(u)) external.push(u);
      send("Fetch.failRequest", { requestId: p.requestId, errorReason: "InternetDisconnected" }).catch(() => {});
    }
    if (m.method === "Runtime.exceptionThrown") problems.push(where + ": page error " + ((p.exceptionDetails.exception || {}).description || p.exceptionDetails.text));
    if (m.method === "Runtime.consoleAPICalled" && (p.type === "error" || p.type === "assert")) problems.push(where + ": console." + p.type + " " + p.args.map(a => a.value || a.description).join(" "));
    if (m.method === "Log.entryAdded" && p.entry.level === "error" && !SYNC.test(p.entry.url || "")) problems.push(where + ": log " + p.entry.text + " " + (p.entry.url || ""));
  };
  const { targetId } = await raw("Target.createTarget", { url: "about:blank" });
  S = (await raw("Target.attachToTarget", { targetId, flatten: true })).sessionId;
  await send("Fetch.enable", { patterns: [{ urlPattern: "*" }] });
  for (const m of ["Page.enable", "Runtime.enable", "Network.enable", "Log.enable"]) await send(m);
  await send("Network.setCacheDisabled", { cacheDisabled: true });
  const ev = async expr => {
    const r = await send("Runtime.evaluate", { expression: expr, awaitPromise: true, returnByValue: true });
    if (r.exceptionDetails) throw new Error(((r.exceptionDetails.exception || {}).description || r.exceptionDetails.text) + "\n in " + expr.slice(0, 200));
    return r.result.value;
  };
  const until = async (expr, what) => { for (let i = 0; i < 400; i++) { try { if (await ev(expr)) return true; } catch (e) {} await sleep(25); } ok(false, "timed out: " + what); return false; };
  let nav = 0;
  const load = async hash => { await send("Page.navigate", { url: ORIGIN + "/index.html?d=" + (++nav) + hash }); await until("location.search==='?d=" + nav + "'&&document.readyState==='complete'", "document " + hash); };
  const go = hash => ev(`(location.hash=${JSON.stringify(hash)},true)`);
  const shot = async file => { if (!shots) return; fs.mkdirSync(shots, { recursive: true }); const r = await send("Page.captureScreenshot", { format: "png" }); fs.writeFileSync(path.join(shots, name + "-" + file + ".png"), Buffer.from(r.data, "base64")); };

  const S_ = JSON.stringify(site.strip), CARD = JSON.stringify(site.strip + " " + site.card), MORE = JSON.stringify(site.strip + " " + site.more);
  /* what the page shows now */
  const state = () => ev(`(function(){
    function seen(e){var r=e.getBoundingClientRect();return r.width>0&&r.height>0}
    var d=document.querySelector("#main "+${S_}),r=d&&d.getBoundingClientRect(),cards=[].slice.call(document.querySelectorAll("#main "+${CARD}));
    return {strips:document.querySelectorAll("#main "+${S_}).length,height:r?r.height:0,top:r?r.top:null,head:d?d.querySelector("summary").textContent.replace(/\\s+/g," "):"",
      open:!!(d&&d.open),cards:cards.length,seen:cards.filter(seen).length,titles:cards.map(function(c){return c.textContent}).join("|"),
      over:document.documentElement.scrollWidth-document.documentElement.clientWidth,view:innerHeight}})()`);
  const mine = t => data.filter(c => c.topicId === t);
  const head = t => "(" + mine(t).length + " clip" + (mine(t).length === 1 ? "" : "s") + " · ";
  const ready = t => until(`(function(){var d=document.querySelector("#main "+${S_});return !!(d&&document.querySelector("#main "+${CARD})&&d.querySelector("summary").textContent.indexOf(${JSON.stringify(head(t))})>=0&&d.textContent.indexOf(${JSON.stringify(mine(t)[0].title)})>=0)})()`, "strip of " + t);
  const videoAsked = () => requests.filter(u => /videos\.js$/.test(u)).length;
  const linkSeen = () => ev(`[].some.call(document.querySelectorAll('a[href="#videos"]'),function(a){var r=a.getBoundingClientRect(),s=getComputedStyle(a);return r.width>0&&r.height>0&&r.right>0&&r.left>=0&&r.right<=innerWidth+1&&r.top>=0&&r.top<innerHeight&&s.visibility!=="hidden"})`);

  try {
    /* the Videos link must not push any top bar button off a desktop screen */
    for (const w of [1001, 1280]) {
      where = w + " top bar";
      await send("Emulation.setDeviceMetricsOverride", { width: w, height: 800, deviceScaleFactor: 1, mobile: false });
      await load("#home"); await until("!!document.querySelector('#main a[href=\"#videos\"]')", "home"); await sleep(600);
      const off = await ev(`[].filter.call(document.querySelectorAll('.topbar>*,.topbar .tb-nav>*,#top>*,#top .hnav>*,#top .hright>*'),function(e){var r=e.getBoundingClientRect();return r.width&&!e.matches('#modal')&&(r.right>innerWidth+1||r.left<-1)}).map(function(e){return e.id||e.className})`);
      ok(!off.length, "off screen: " + off.join(", "));
      /* the fullest it gets: a topic's page, with Expand all, two-digit counts, and a scrollbar that takes 15px */
      where = w + " full top bar";
      await go(site.hash(topics[0])); await ready(topics[0]);   /* its videos are here before the next page counts what it asks for */
      await until("document.body.classList.contains('nw-docked')&&[].some.call(document.querySelectorAll('.xpbtn'),function(e){return e.getClientRects().length})", "a topic's top bar");
      const lost = await ev(`(function(){var s=document.createElement('style');s.textContent='.topbar,#top{box-sizing:border-box!important;width:'+(innerWidth-15)+'px!important;right:auto!important}';document.head.append(s);
        document.querySelectorAll('.topbar .tb-nav em,#top .hnav em').forEach(function(e){e.hidden=false;e.textContent='88'});
        var out=[].filter.call(document.querySelectorAll('.topbar>*,.topbar .tb-nav>*,#top>*,#top .hnav>*,#top .hright>*'),function(e){var r=e.getBoundingClientRect();return r.width&&!e.matches('#modal')&&(r.right>innerWidth-14||r.left<-1)}).map(function(e){return e.id||e.className});
        s.remove();return out})()`);
      ok(!lost.length, "off screen: " + lost.join(", "));
    }
    for (const [round, [w, h]] of [[1280, 800], [360, 740]].entries()) {
      await send("Emulation.setDeviceMetricsOverride", { width: w, height: h, deviceScaleFactor: 1, mobile: w < 500 });
      where = w + " home";
      requests.length = 0; await load("#home"); await until("!!document.querySelector('#main a[href=\"#videos\"]')", "home link to #videos"); await sleep(1200);
      ok(videoAsked() === 0, "#home asked for a video file");
      ok(await linkSeen(), "no Videos link visible without scrolling");
      await shot(w + "-home");

      for (const t of turn(topics, round, 2)) {
        where = w + " " + t;
        await load(site.hash(t));
        /* the frame is on screen before the late files are */
        await until(`!!document.querySelector("#main "+${S_}+",#main .nhv-wait")`, "the frame of " + t);
        ok(await ev(`(function(){var e=document.querySelector("#main "+${S_}+",#main .nhv-wait");return e.getBoundingClientRect().height>0&&/Watch Just Enough/.test(e.textContent)})()`), "no visible frame while loading");
        await ready(t); await sleep(120);
        let s = await state();
        ok(s.strips === 1 && s.open && s.height > 0, "want one open, visible strip " + JSON.stringify([s.strips, s.open, s.height]));
        ok(/Watch Just Enough/.test(s.head) && /Hinglish|English/.test(s.head), "header reads " + s.head);
        if (w > 1000) ok(s.top >= 0 && s.top + 60 < s.view, "strip is not above the fold: top " + Math.round(s.top));
        const perLang = mine(t).filter(c => c.lang === (mine(t).some(x => x.lang === "hinglish") ? "hinglish" : "english")).length;
        /* a grid site opens every card on a wide topic page; elsewhere the list starts folded to one clip */
        const first = site.grid && w >= 600 ? perLang : 1;
        ok(s.cards === perLang && s.seen === first, "preview: " + s.seen + " of " + s.cards + " clips showing, " + perLang + " expected in all");
        ok(s.over <= 0, "sideways scroll " + s.over);
        if (t === topics[0]) await shot(w + "-topic");
        if (perLang > 1) {
          await ev(`(document.querySelector("#main "+${MORE}).click(),true)`); s = await state();
          const other = first === 1 ? perLang : 1;
          ok(s.seen === other && s.over <= 0, "list button: " + s.seen + " of " + other + ", overflow " + s.over);
          await ev(`(document.querySelector("#main "+${MORE}).click(),true)`); ok((await state()).seen === first, "the list does not fold back");
        }
      }

      const [T, U] = topics;
      for (const v of site.views) {
        where = w + " " + T + "/" + v;
        await load(site.hash(T) + "/" + v); await ready(T); const s = await state();
        ok(s.strips === 1 && s.height > 0, "no strip on this view");
        if (w > 1000) ok(s.top >= 0 && s.top + 60 < s.view, "strip is not above the fold: top " + Math.round(s.top));
      }

      /* a lesson: its own page on pdsa, a place in the long page elsewhere */
      where = w + " lesson";
      await load(site.hash(T)); await ready(T);
      if (site.paged) {
        const href = await ev(`document.querySelector('#main .lesson-index a').getAttribute('href')`);
        await load(href); await ready(T); ok((await state()).height > 0, "no strip on the lesson page " + href);
      } else if (site.sections) {
        await ev(`(document.querySelectorAll('#main .vjump')[1].scrollIntoView({block:'center',behavior:'instant'}),true)`);
        await ev(`(document.querySelectorAll('#main .vjump')[1].click(),true)`); await sleep(150);
        const s = await state(); ok(s.top >= 0 && s.top < s.view && s.seen === s.cards, "Watch clips lands at " + s.top + " with " + s.seen + " of " + s.cards);
      } else {
        const sid = await ev(`APP.topics[${JSON.stringify(T)}].sections[1].id`);
        await load(site.hash(T) + "/lesson/" + sid); await ready(T); await sleep(700);
        const y = await ev(`document.getElementById('s-${sid}').getBoundingClientRect().top`);
        ok(y > -60 && y < 220, "the lesson link lands at " + Math.round(y) + " once the clips arrive");
        await ev(`(document.querySelector('#s-${sid} .vjump').click(),true)`); await sleep(150);
        const s = await state(); ok(s.top >= 0 && s.top < s.view && s.seen === s.cards, "Watch clips lands at " + s.top + " with " + s.seen + " of " + s.cards);
      }

      /* a jump asked for while the files are still on the way must still arrive */
      if (site.sections || site.paged) {
        where = w + " jump while loading";
        await load("#home"); await sleep(600);
        let target = "sec-pyqs";
        if (site.sections) await ev(`(MLTQ.api.go(${JSON.stringify(T)},'sec-pyqs'),true)`);
        else {
          await load(site.hash(T) + "/pyqs"); await until("!!document.querySelector('#main .qcard,#main [id^=\"q-\"]')", "a question");
          target = await ev("document.querySelector('#main [id^=\"q-\"]').id");
          await load(site.hash(T) + "/pyqs/" + target.slice(2));
        }
        await ready(T); await sleep(2500);
        const y = await ev(`document.getElementById(${JSON.stringify(target)}).getBoundingClientRect().top`);
        ok(y > -20 && y < 200, target + " ends at " + Math.round(y));
      }

      /* quick changes of page while files are still on the way */
      where = w + " quick switch";
      await load("#home"); await sleep(500);
      await go(site.hash(T)); await sleep(60); await go(site.hash(U)); await ready(U); await sleep(DELAY * 3);
      let s = await state(); ok(s.strips === 1 && s.titles.indexOf(mine(U)[0].title) >= 0 && s.titles.indexOf(mine(T)[0].title) < 0, "the strip is not the second topic's");
      await load("#home"); await sleep(500); await go(site.hash(T)); await sleep(60); await go("#home"); await sleep(DELAY * 5);
      ok((await state()).strips === 0 && await ev("location.hash==='#home'&&!document.querySelector('#main .topic,#main section.sec')"), "a late topic painted over #home");

      /* #videos, opened from the link */
      where = w + " #videos";
      requests.length = 0; await load("#home"); await until("!!document.querySelector('#main a[href=\"#videos\"]')", "home"); await sleep(300);
      await ev(`(document.querySelector('#main a[href="#videos"]').click(),true)`);
      await until(`document.querySelectorAll("#main .vgroup "+${S_}).length===${topics.length}`, "one strip per topic");
      s = await state();
      const want = topics.reduce((n, t) => n + mine(t).filter(c => c.lang === (mine(t).some(x => x.lang === "hinglish") ? "hinglish" : "english")).length, 0);
      ok(s.height > 0 && s.seen === want && s.over <= 0, "#videos shows " + s.seen + " of " + want + ", overflow " + s.over);
      ok(videoAsked() === 2, "#videos should fetch the two video files once, saw " + videoAsked());
      await shot(w + "-videos");
      await ev(`(document.querySelector('#main .vgroup button[data-lang="english"]').click(),true)`);
      ok(await ev(`[].every.call(document.querySelectorAll('#main .vgroup button[data-lang="english"]'),function(b){return b.getAttribute('aria-pressed')==='true'})`), "one language choice should cover every topic");
      await ev(`(document.querySelector('#main .vgroup button[data-lang="hinglish"]').click(),localStorage.removeItem('nerdhub:videoLang'),true)`);
      const to = await ev(`document.querySelector('#main .vgo a').getAttribute('href')`);
      await ev(`(document.querySelector('#main .vgo a').click(),true)`); await ready(topics.find(t => site.hash(t) === to));
      ok(!external.length, "outside requests: " + external.slice(0, 5).join(" "));
    }
  } catch (e) { problems.push(where + ": " + (e.stack || e)); }
  finally { try { ws.close(); } catch (e) {} proc.kill(); srv.close(); srv.closeAllConnections(); await sleep(300); try { fs.rmSync(dir, { recursive: true, force: true }); } catch (e) {} }
  problems.slice(0, 60).forEach(p => console.log("FAIL " + p));
  console.log(`video_discovery ${name}: ${topics.length} topics, ${checks} checks, ${problems.length} problems (late scripts: ${DELAY} ms)`);
  return problems.length;
};

if (require.main === module) {
  const i = process.argv.indexOf("--shots");
  module.exports(process.argv[2], i > 0 ? process.argv[i + 1] : "").then(n => process.exit(n ? 1 : 0), e => { console.error(e); process.exit(1); });
}
