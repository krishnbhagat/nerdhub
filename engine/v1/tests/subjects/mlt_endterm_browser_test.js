#!/usr/bin/env node
/* The MLT End term page (mlt/endterm/) in headless Chrome, over its real generated data.
 *
 *   every route at 360 px and 1280 px, light and dark: one h1, no "undefined"/"NaN", no dead link, no sideways scroll,
 *     text at least 4.5:1, controls at least 24px, no console error, no failed or outside request (so signed out loads no Firebase)
 *   the three interactive figures in light and dark at both widths: slider, buttons, drag, print; the Verified Math Note
 *   all 189 past questions at 360 px: maths drawn by KaTeX with no error and no raw TeX left, tables and figure notes drawn
 *   answering a number and a choice question, derived mistakes, a mock from start to review
 *   Today before the exam and on 10 January 2027, and the last-night sheet printing on one A4 page
 *   sync (ADR 0002) against a fake backend: only topics[t].q["et:<id>"] changes in users/{uid}; a second device gets the answers;
 *     the Quiz 2 browser store is never touched
 *   the AI doubt panel at both widths, light and dark, against a made-up provider reply: nothing loads before the button is pressed,
 *     what is sent, how the reply is drawn, the six-question cap, errors, focus
 *   exam night (1.14.0): the Report form (kept on the device signed out, sent signed in, a typed letter never picks an option), the questions
 *     asked at sign-in, sign-out and account switch (inside the page, with a backup before anything is erased), two tabs of one site
 *     keeping each other's answers, and Save for offline (against a stand-in worker)
 *   the old Quiz 2 page: #endterm still works and links here
 * Usage: node engine/v1/tests/subjects/mlt_endterm_browser_test.js [--shots DIR] [--unseen-solve] [--reserved]     (Google Chrome or CHROME=; no npm)
 * Run it on its own: it drives one Chrome. */
"use strict";
const solveJourney = require("../../../../tests/solve-journey.js");
const http = require("http"), fs = require("fs"), path = require("path"), zlib = require("zlib"), { spawn } = require("child_process");
const NERDHUB = path.resolve(__dirname, "../../../..");   /* served as the site root, so the install/offline script stays out */
const AI_FILES = path.resolve(NERDHUB, "shared/ai");   /* the one folder the page needs from outside nerdhub/ */
const AI_HOST = "https://generativelanguage.googleapis.com/";
const PAGE = "/mlt/endterm/index.html";
const arg = n => (process.argv.includes(n) ? process.argv[process.argv.indexOf(n) + 1] : null);
const SHOTS = arg("--shots");
const CHROME = process.env.CHROME || ["/Applications/Google Chrome.app/Contents/MacOS/Google Chrome", "/usr/bin/google-chrome", "/usr/bin/chromium", "/usr/bin/chromium-browser"].find(p => fs.existsSync(p));
const TYPES = { ".html": "text/html", ".js": "text/javascript", ".css": "text/css", ".svg": "image/svg+xml", ".png": "image/png", ".woff2": "font/woff2", ".woff": "font/woff", ".ttf": "font/ttf", ".json": "application/json" };
const { frames, sweep } = require("../../../../tests/pace.js");
const { tmpDir } = require("../../../../tests/tmp.js");
const sleep = ms => new Promise(r => setTimeout(r, ms));
const problems = [];
let checks = 0, where = "start";
const fail = m => { if (!problems.includes(where + ": " + m)) problems.push(where + ": " + m); };
const ok = (c, m) => { checks++; if (!c) fail(m); };

/* a stand-in service worker for the Save for offline button: it answers the "save" message the way sw.js does (progress, then done) */
const STUB_SW = "self.addEventListener('install',function(){self.skipWaiting()});self.addEventListener('activate',function(e){e.waitUntil(self.clients.claim())});"
  + "self.addEventListener('message',function(e){var d=e.data,p=e.ports&&e.ports[0];if(!d||d.type!=='save'||!p)return;var n=d.urls.length;d.urls.forEach(function(u,i){p.postMessage({type:'progress',done:i+1,total:n,failed:0})});p.postMessage({type:'done',done:n,total:n,failed:0})})";
/* what the server has sent, file by file, as a host that compresses would send it: text gzipped, fonts and pictures as they are */
const SENT = new Map();
function serve() {
  return new Promise(res => {
    const srv = http.createServer((req, rsp) => {
      let u = decodeURIComponent(req.url.split("?")[0]);
      if (u === "/__sw.js") { rsp.writeHead(200, { "Content-Type": "text/javascript" }); return rsp.end(STUB_SW); }
      // Standalone exam shells also request absolute worker and icon paths.
      if (u.startsWith("/")) u = u.slice("/".length);
      if (!u || u.endsWith("/")) u += "index.html";
      const assets = path.join(NERDHUB, "../assets");
      const root = u.startsWith("/shared/ai/") ? AI_FILES : u.startsWith("/assets/") ? assets : NERDHUB;
      const f = path.join(root, root === AI_FILES ? u.slice("/shared/ai/".length) : root === assets ? u.slice("/assets/".length) : u);
      if (!f.startsWith(root + path.sep) || !fs.existsSync(f) || fs.statSync(f).isDirectory()) { if (u !== "/favicon.ico") fail("404 " + u); rsp.writeHead(404); return rsp.end("not found"); }
      SENT.set(f, /\.(html|js|css|json|svg)$/.test(f) ? zlib.gzipSync(fs.readFileSync(f)).length : fs.statSync(f).size);
      rsp.writeHead(200, { "Content-Type": TYPES[path.extname(f)] || "application/octet-stream" }); fs.createReadStream(f).pipe(rsp);
    });
    srv.listen(0, "127.0.0.1", () => res(srv));
  });
}
/* --disable-ipc-flooding-protection: Chrome otherwise ignores hash changes after about 200 in ten seconds, which this test makes */
function launch() {
  return new Promise((res, rej) => {
    const dir = tmpDir("nerdhub-endterm-");
    const p = spawn(CHROME, ["--headless=new", "--remote-debugging-port=0", "--user-data-dir=" + dir, "--no-first-run", "--no-default-browser-check", "--disable-extensions", "--disable-background-networking", "--hide-scrollbars", "--mute-audio", "--disable-ipc-flooding-protection", "about:blank"], { stdio: ["ignore", "ignore", "pipe"] });
    let buf = "";
    p.stderr.on("data", d => { buf += d; const m = buf.match(/DevTools listening on (ws:\/\/\S+)/); if (m) res({ proc: p, ws: m[1], dir }); });
    p.on("exit", c => rej(new Error("chrome exited " + c + "\n" + buf)));
    setTimeout(() => rej(new Error("chrome did not start\n" + buf)), 20000);
  });
}
class CDP {
  constructor(url) { this.id = 0; this.wait = {}; this.handlers = []; this.ws = new WebSocket(url); }
  open() { return new Promise((r, j) => { this.ws.onopen = r; this.ws.onerror = j; this.ws.onmessage = e => this.msg(JSON.parse(e.data)); }); }
  msg(m) { if (m.id && this.wait[m.id]) { const w = this.wait[m.id]; delete this.wait[m.id]; if (m.error) w.j(new Error(m.error.message)); else w.r(m.result); } else this.handlers.forEach(h => h(m)); }
  send(method, params, sessionId) { const id = ++this.id; this.ws.send(JSON.stringify({ id, method, params: params || {}, sessionId })); return new Promise((r, j) => { this.wait[id] = { r, j }; }); }
}

/* Runs before the page. ?at=<ISO time> sets the clock; ?cloud=in|out swaps Firebase for a backend kept in sessionStorage.
 * Local storage is emptied on every load unless window.name is "__keep". */
const PRELUDE = `(function(){
  try{if(window.name!=='__keep')localStorage.clear()}catch(e){}
  var q=new URLSearchParams(location.search),at=q.get('at'),cloud=q.get('cloud');
  if(at){var R=Date,off=R.parse(at)-R.now();window.Date=class extends R{constructor(...a){if(a.length)super(...a);else super(R.now()+off)}static now(){return R.now()+off}}}
  if(!cloud)return;
  window.NH_SYNC_TIMING={quiet:60,max:200,gap:0};
  window.__asked=[];window.__writes=0;window.confirm=function(m){window.__asked.push(m);return true};
  var user={uid:'u1',email:'student@example.com',verified:true},tell=null;
  var read=function(){var s=sessionStorage.getItem('__cloud');return s?JSON.parse(s):null};
  window.MLT_ET_SYNC_ADAPTER={
    init:function(){return Promise.resolve()},
    onAuth:function(cb){tell=cb;cb(cloud==='in'?user:null)},
    signIn:function(){tell(user);return Promise.resolve()},
    signOut:function(){tell(null);return Promise.resolve()},
    load:function(){return Promise.resolve(read())},
    report:function(r){var l=JSON.parse(sessionStorage.getItem('__reports')||'[]');l.push(r);sessionStorage.setItem('__reports',JSON.stringify(l));return Promise.resolve()},
    transact:function(uid,fn){try{var next=fn(read());if(next){sessionStorage.setItem('__cloud',JSON.stringify(next));window.__writes++}return Promise.resolve()}catch(e){return Promise.reject(e)}}
  };
})()`;

/* ---- code that runs in the page ---- */
const SETTLED = `(function(){var m=document.getElementById('nh-main');return !!m&&!m.hasAttribute('aria-busy')&&!!m.querySelector('.nh-page')&&!/^Loading…$/.test((m.querySelector('.nh-page').textContent||'').trim())})()`;
const CONTRAST = `(function(){
  var T=NHEngine.theme,worst=[];
  function bg(el){for(var e=el;e;e=e.parentElement){var c=getComputedStyle(e).backgroundColor,p=T.parseColor(c);if(p&&!/rgba\\(.*,\\s*0\\)$/.test(c)&&!/ \\/ 0\\)$/.test(c))return p}return T.parseColor(getComputedStyle(document.documentElement).backgroundColor)||[255,255,255]}
  var all=document.querySelectorAll('#nh-root *'),n=0;
  for(var i=0;i<all.length;i++){var el=all[i];
    if(el.closest('[hidden],svg,[disabled],[aria-disabled=true],.katex-mathml'))continue;
    var own=[].some.call(el.childNodes,function(c){return c.nodeType===3&&c.textContent.trim()});if(!own)continue;
    var r=el.getBoundingClientRect();if(!r.width||!r.height)continue;
    var s=getComputedStyle(el);if(s.visibility==='hidden'||s.display==='none'||+s.opacity===0)continue;
    var fg=T.parseColor(s.color),b=bg(el);if(!fg)continue;n++;
    var ratio=T.contrast(fg,b);if(!(ratio>=4.5))worst.push((el.className||el.tagName)+' "'+el.textContent.trim().slice(0,30)+'" '+ratio.toFixed(2))}
  return {n:n,bad:worst.slice(0,6)}})()`;
const PROBLEMS_IN_TEXT = `(function(){var c=document.getElementById('nh-main').cloneNode(true);[].forEach.call(c.querySelectorAll('.katex,code,.nh-q'),function(e){e.remove()});var m=c.textContent.match(/undefined|\\bNaN\\b|\\[object/);return m?m[0]:''})()`;
const LINKS = `(function(){var bad=[],R=nhApp.router;[].forEach.call(document.querySelectorAll('#nh-root a[href^="#"]'),function(a){var h=a.getAttribute('href');if(h==='#nh-main')return;if(!R.parse(h).known)bad.push(h)});return bad.slice(0,6)})()`;
const OVERFLOW = `document.documentElement.scrollWidth-document.documentElement.clientWidth`;
const WIDE = `(function(){var w=document.documentElement.clientWidth,o=[];[].forEach.call(document.querySelectorAll('#nh-root *'),function(e){var r=e.getBoundingClientRect();if(r.right>w+.01&&r.width>0&&!e.closest('.nh-tw,.nh-code,pre,[hidden]'))o.push(e.tagName.toLowerCase()+'.'+String(e.getAttribute('class')||'').split(' ')[0]+' '+r.right.toFixed(2))});return o.slice(0,4)})()`;
const TARGETS = `(function(){var bad=[];
  [].forEach.call(document.querySelectorAll('#nh-root a,#nh-root button,#nh-root summary,#nh-root select,#nh-root input,#nh-root textarea'),function(el){
    if(el.closest('[hidden],.nh-sr,.nh-skip')||el.classList.contains('nh-gl'))return;
    var s=getComputedStyle(el);if(s.display==='none'||s.visibility==='hidden')return;
    if(el.tagName==='A'&&s.display==='inline')return;
    var t=el;if(el.tagName==='INPUT'&&/checkbox|radio/.test(el.type))t=el.closest('label')||el;
    var r=t.getBoundingClientRect();if(!r.width&&!r.height)return;
    if(r.width<24||r.height<24)bad.push((el.className||el.tagName)+' "'+(el.textContent||el.name||'').trim().slice(0,20)+'" '+Math.round(r.width)+'x'+Math.round(r.height))});
  return bad.slice(0,6)})()`;
/* the maths and tables of the questions on screen */
const MATHS = `(function(){var m=document.getElementById('nh-main'),raw='',n;
  var w=document.createTreeWalker(m,NodeFilter.SHOW_TEXT);
  while((n=w.nextNode())){if(n.parentElement.closest('.katex,code,pre,script,[data-copy-text]'))continue;var t=n.textContent;if(/\\$[^$]*[\\\\^_{}][^$]*\\$|\\\\begin\\{|\\\\frac|\\\\mathbb|\\\\\\(/.test(t)){raw=t.trim().slice(0,70);break}}
  return {errors:[].map.call(m.querySelectorAll('.katex-error'),function(e){return e.textContent.slice(0,60)}).slice(0,3),raw:raw,drawn:m.querySelectorAll('.katex').length,tables:m.querySelectorAll('.nh-q table').length,figures:m.querySelectorAll('.nh-q .nh-figtext').length}})()`;

(async () => {
  if (!CHROME) { console.error("No Chrome found; set CHROME=/path/to/chrome"); process.exit(2); }
  const srv = await serve(), ORIGIN = "http://127.0.0.1:" + srv.address().port;
  const ch = await launch(), cdp = new CDP(ch.ws); await cdp.open();
  const { targetId } = await cdp.send("Target.createTarget", { url: "about:blank" });
  const { sessionId: S } = await cdp.send("Target.attachToTarget", { targetId, flatten: true });
  const send = (m, p) => cdp.send(m, p, S);
  let legacy = false;   /* the old page may ask for outside resources; they are blocked, and that is not this test's business */
  /* the made-up AI provider, only while the doubt panel is being tested: {status, reply, asked: [what the page sent]} */
  let model = null;
  function answerAs(p) {
    const cors = [{ name: "Access-Control-Allow-Origin", value: "*" }, { name: "Access-Control-Allow-Headers", value: "*" }, { name: "Content-Type", value: "application/json" }];
    if (p.request.method === "OPTIONS") return send("Fetch.fulfillRequest", { requestId: p.requestId, responseCode: 204, responseHeaders: cors });
    model.asked.push({ url: p.request.url, headers: p.request.headers, body: JSON.parse(p.request.postData) });
    const data = model.status === 200 ? { candidates: [{ content: { parts: [{ text: model.reply }] }, finishReason: "STOP" }] } : { error: { message: "made up" } };
    return send("Fetch.fulfillRequest", { requestId: p.requestId, responseCode: model.status, responseHeaders: cors, body: Buffer.from(JSON.stringify(data)).toString("base64") });
  }
  cdp.handlers.push(m => {
    if (m.sessionId !== S) return;
    const p = m.params || {};
    if (m.method === "Fetch.requestPaused") {
      if (model && p.request.url.startsWith(AI_HOST)) { answerAs(p).catch(e => fail("mock reply " + e.message)); return; }
      const u = p.request.url, local = u.startsWith(ORIGIN) || /^(data|blob|about):/.test(u);
      send(local ? "Fetch.continueRequest" : "Fetch.failRequest", local ? { requestId: p.requestId } : { requestId: p.requestId, errorReason: "InternetDisconnected" }).catch(() => {});
      if (!local && !legacy) fail("outside request " + u);
    }
    if (m.method === "Runtime.exceptionThrown") fail("page error " + (p.exceptionDetails.exception && p.exceptionDetails.exception.description || p.exceptionDetails.text));
    if (legacy) return;
    if (m.method === "Runtime.consoleAPICalled" && (p.type === "error" || p.type === "assert")) fail("console." + p.type + " " + p.args.map(a => a.value || a.description).join(" "));
    if (m.method === "Log.entryAdded" && p.entry.level === "error" && !(model && String(p.entry.url || "").startsWith(AI_HOST))) fail("log error " + p.entry.text + " " + (p.entry.url || ""));
  });
  await send("Fetch.enable", { patterns: [{ urlPattern: "*" }] });
  await send("Page.addScriptToEvaluateOnNewDocument", { source: PRELUDE });
  for (const d of ["Page.enable", "Runtime.enable", "Log.enable"]) await send(d);
  async function ev(expr) {
    const timeout = process.argv.includes("--reserved") && setTimeout(() => {
      fail("Chrome stopped responding to " + expr.slice(0, 100));
      finish();
    }, 12000);
    const r = await send("Runtime.evaluate", { expression: expr, awaitPromise: true, returnByValue: true });
    if (timeout) clearTimeout(timeout);
    if (r.exceptionDetails) throw new Error("eval failed: " + (r.exceptionDetails.exception && r.exceptionDetails.exception.description || r.exceptionDetails.text) + "\n  in: " + expr.slice(0, 300));
    return r.result.value;
  }
  const drawn = frames(ev);
  async function until(expr, what, tries) { for (let i = 0; i < (tries || 200); i++) { try { if (await ev(expr)) return true; } catch { /* page still loading */ } await sleep(50); } fail("timed out: " + what); return false; }
  async function view(width, dark) {
    await send("Emulation.setDeviceMetricsOverride", { width, height: 800, deviceScaleFactor: 1, mobile: width < 700 });
    await send("Emulation.setEmulatedMedia", { media: "", features: [{ name: "prefers-reduced-motion", value: "reduce" }, { name: "prefers-color-scheme", value: dark ? "dark" : "light" }] });
  }
  async function shot(name) {
    if (!SHOTS) return;
    const r = await send("Page.captureScreenshot", { format: "png" });
    fs.mkdirSync(SHOTS, { recursive: true }); fs.writeFileSync(path.join(SHOTS, name + ".png"), Buffer.from(r.data, "base64"));
  }
  async function open(query, page = PAGE) {
    await send("Page.navigate", { url: "about:blank" });
    await send("Page.navigate", { url: ORIGIN + page + (query || "") });
    if (!await until(`location.pathname===${JSON.stringify(page)}&&(document.documentElement.hasAttribute('data-ready')||document.documentElement.hasAttribute('data-error'))`, "the page starts")) return false;
    const err = await ev(`document.documentElement.getAttribute('data-error')`);
    if (err) { fail("start failed: " + err); return false; }
    return await until(SETTLED, "first page");
  }
  /* landed: where an address that moved ends up; the page is settled only once it is there */
  async function go(hash, landed) {
    await ev(`(location.hash=${JSON.stringify(hash)},true)`);
    await sleep(20);
    return until(SETTLED + `&&nhApp.route().hash===nhApp.router.parse(${JSON.stringify(landed || hash)}).hash`, "page " + hash);
  }
  const text = () => ev(`document.getElementById('nh-main').innerText`);
  const click = sel => ev(`(function(){var e=document.querySelector(${JSON.stringify(sel)});if(!e)return false;e.click();return true})()`);
  const type = (sel, value) => ev(`(function(){var e=document.querySelector(${JSON.stringify(sel)});if(!e)return false;e.value=${JSON.stringify(value)};e.dispatchEvent(new Event('input',{bubbles:true}));return true})()`);

  async function checkPage(h, label, width) {
    where = label + " " + h;
    if (!await go(h)) return;
    const t = await text();
    ok(!/This page did not load/.test(t), "the page did not load");
    ok(await ev(`document.querySelectorAll('#nh-main h1').length`) === 1, "needs exactly one h1");
    const bad = await ev(PROBLEMS_IN_TEXT);
    ok(!bad, "page text shows '" + bad + "'");
    const links = await ev(LINKS);
    ok(links.length === 0, "dead links: " + links.join(", "));
    const over = await ev(OVERFLOW);
    ok(over <= 0, "scrolls sideways by " + over + "px at " + width + (over > 0 ? " (" + (await ev(WIDE)).join(", ") + ")" : ""));
    const c = await ev(CONTRAST);
    ok(c.n > 0 && c.bad.length === 0, "text under 4.5:1: " + c.bad.join("; "));
    const tg = await ev(TARGETS);
    ok(tg.length === 0, "controls under 24px: " + tg.join("; "));
  }

  // Exercise the permanent public pool separately from the personal paper gate.
  if (process.argv.includes("--reserved")) {
    for (const [page, exam] of [[PAGE, "et"], ["/mlt/q1/index.html", "q1"]]) {
      await view(1280, false);
      if (!await open("", page)) return finish();
      const info = await ev(`(async () => {
        const a = nhApp, exam = a.exam();
        await a.ensureExam(exam);
        const all = a.pyqsFor(null, exam), latest = all.map(q => q.date).sort().pop();
        const kept = all.filter(q => q.date === latest).sort((a,b) => a.uid.localeCompare(b.uid)), q = kept[0];
        return { exam, paper:q.paper, topic:q.topic, total:all.length, ids:kept.map(x => x.uid),
          solved:kept.every(x => x.sol?.steps.length && x.key.length),
          lesson:a.manifest.topics.find(m => a.data.topics[m.id].sections.length)?.id };
      })()`);
      ok(info.exam === exam && info.solved && info.ids.length < info.total, exam + " complete mock pool");
      const paper = "#paper/" + encodeURIComponent(info.paper);
      for (const reveal of [false, true]) {
        if (reveal) {
          await go(paper);
          ok(await click("[data-a=show]"), "paper requires consent");
          await until("!nhApp.protectedPapers(nhApp.exam()).length && !!document.querySelector('#nh-main .nh-q')", "paper opens");
        }
        for (const width of [360, 1280]) {
          where = exam + " " + width + "px reveal=" + reveal;
          await view(width, width === 360);
          const expected = info.total - info.ids.length;
          ok(await ev("nhApp.discover(null,nhApp.exam()).length") === (reveal ? info.total : expected), "personal reveal pool");
          await go("#home");
          await ev(`document.querySelector('[data-r="heat"]').scrollIntoView()`);
          await until('!!document.querySelector(".nh-heat td a")', "overview heatmap");
          ok(await ev(`Array.from(document.querySelectorAll(".nh-heat td a"), a => decodeURIComponent(a.hash)).every(h => nhApp.reservedPapers(nhApp.exam()).every(p => !h.includes(p)))`), "heatmap excludes newest");
          await go("#today");
          ok(await ev(`(() => {
            const a = nhApp, exam = a.exam();
            const rows = NHEngine.surfaces.today.rowsFor(a, exam, a.store.get());
            return rows.reduce((n,r) => n+r.marks, 0) === a.searchable(null, exam).reduce((n,q) => n+q.marks, 0);
          })()`), "daily plan uses public marks");
          await go("#practice");
          ok(await ev(`NHEngine.surfaces.practice.pool(nhApp,nhApp.exam()).filter(q => q.paper).length`) === expected, "practice excludes newest");
          await go("#search");
          ok(await ev('NHEngine.surfaces.search.index(nhApp,nhApp.exam()).filter(r => r.kind==="pyq").length') === expected, "search excludes newest");
          await go("#class/" + info.topic);
          const choices = await ev('Array.from(document.querySelectorAll("[data-choices] input"), x => x.value)');
          ok(choices.length && !choices.some(id => info.ids.includes(id)), "public class choices");
          const token = await ev(`"v1." + NHEngine.share.encodeText(JSON.stringify(["solve", ${JSON.stringify(info.ids[0])}]))`);
          await go("#class/" + token);
          ok((await text()).includes("Class unavailable"), "reserved class link rejected");
          await go("#topic/" + info.topic + "/pyqs");
          const shown = await ev('Array.from(document.querySelectorAll("[data-q-wrap]"), x => x.dataset.uid)');
          ok(shown.length && !shown.some(id => info.ids.includes(id)), "topic practice stays public");
          for (const hash of ["#topic/" + info.topic + "/revise", "#cheat", "#panic"]) {
            await go(hash);
            if (hash === "#panic") ok(await ev(`Array.from(document.querySelectorAll("[data-paper]")).every(b => !nhApp.reservedPapers(nhApp.exam()).includes(b.dataset.paper))`), "Panic keeps the mock separate");
            ok(!/This page did not load/.test(await text()) && await ev(OVERFLOW) <= 0, hash + " loads and fits");
          }
          await go("#sheet", "#cheat");
          ok(await ev("location.hash") === "#cheat" && !(await text()).includes(info.paper), "the old sheet address opens the cheat sheet, without the newest paper");
          if (exam === "et") {
            await go("#topic/et-ensembles");
            ok(await click("[data-bp-tab=marks]") && await ev(OVERFLOW) <= 0, "Ensembles marks fit");
            ok(await ev(`Array.from(document.querySelectorAll(".nh-bp .nh-mb-val b")).reduce((a,b)=>a+Number(b.textContent),0) === 47 &&
              !!document.querySelector('.nh-bp .nh-mb-name[href$="/lesson/weights"]')`), "public marks link to the primary lesson");
            ok(await click("[data-bp-tab=road]") && await ev(OVERFLOW) <= 0, "Ensembles roadmap fits");
            ok(await ev(`document.querySelector(".nh-path li:last-child").innerText.includes("+12 marks from 4 past questions")`), "sample weight updates keep their public marks");
          }
          await go("#topic/" + info.lesson);
          const section = await ev(`nhApp.data.topics[${JSON.stringify(info.lesson)}].sections[0].id`);
          await go("#topic/" + info.lesson + "/lesson/" + section);
          ok(await ev('!!document.querySelector("[data-goal]")') && !(await text()).includes(info.paper), "public lesson warm-up");
        }
      }
      console.log(exam, info.ids.length, "reserved questions checked before and after reveal");
    }
    return finish();
  }

  /* ======== every route ======== */
  where = "start";
  await view(1280, false);
  if (!await open("?at=2026-12-10T10:00:00%2B05:30")) { ch.proc.kill(); srv.close(); console.log("could not start"); problems.forEach(p => console.log("  " + p)); process.exit(1); }
  const LOADED = `performance.getEntriesByType('resource').map(function(r){return r.name})`;
  ok(!(await ev(LOADED)).some(n => /upsolve/.test(n)), "the front page asks for Upsolve files");
  const weight = [...SENT.values()].reduce((a, b) => a + b, 0);
  ok(weight > 0 && weight < 1048576, "the front page sends " + weight + " bytes, over 1 MB");
  const all = await ev(`nhApp.ensureExam('et').then(function(){return nhApp.pyqsFor(null,'et').map(function(q){return {uid:q.uid,type:q.type,topic:q.topic,key:q.key,stem:q.stem,parent:q.parent||null,figureNote:!!q.figureNote,options:q.options||null,solved:!!q.sol}})})`);
  ok(all.length === 189, "189 past questions load, got " + all.length);
  const topics = await ev(`nhApp.manifest.topics.map(function(t){return t.id})`);
  ok(topics.length === 10, "10 topics, got " + topics.length);
  const protectedSet = await ev(`nhApp.pyqsFor(null,"et").filter(q=>q.paper==="13 Sep 2026").map(q=>q.uid)`);
  ok(protectedSet.length > 0 && await ev('nhApp.protectedPapers("et").join()') === "13 Sep 2026", "newest paper stays available to mocks");
  await go("#practice");
  ok(await ev(`NHEngine.surfaces.practice.pool(nhApp,"et").every(q=>q.paper!=="13 Sep 2026")`), "practice never draws a reserved question");
  for (const topic of topics) {
    await go("#topic/" + topic + "/pyqs");
    const visible = await ev('Array.from(document.querySelectorAll("[data-q-wrap]"),w=>w.dataset.uid)');
    ok(visible.length === all.filter(q=>q.topic===topic && !protectedSet.includes(q.uid)).length && visible.every(id=>!protectedSet.includes(id)), topic + " mounts only available PYQs");
  }
  function finish() {
    ch.proc.kill(); srv.close();
    try { fs.rmSync(ch.dir, { recursive: true, force: true, maxRetries: 3 }); } catch { /* Chrome may still hold it */ }
    if (problems.length) { console.log(`FAIL: ${problems.length} problems (${checks} checks)`); problems.slice(0, 60).forEach(p => console.log("  " + p)); process.exit(1); }
    console.log(`PASS: MLT End term page, ${checks} checks`);
    process.exit(0);
  }
  if (process.argv.includes("--unseen-solve")) {
    for (const [width, dark] of sweep([360, 1280], [false, true])) {
      await view(width, dark);
      where = width + "px " + (dark ? "dark" : "light");
      await go("#topic/et-regression/pyqs");
      await solveJourney(ev, ok, shot, where);
      ok(await ev(OVERFLOW) <= 0, "Browse fits after returning from Solve");
    }
    where = "reserved paper";
    const id = all.find(q => protectedSet.includes(q.uid)).topic;
    await go("#paper/13%20Sep%202026/" + id);
    ok(await ev("!!document.querySelector('[data-a=show]')&&!document.querySelector('#nh-main .nh-q')"), "heatmap requires consent");
    await click("[data-a=show]");
    ok(await ev("nhApp.discover(null,'et').length") === 189, "explicit reveal restores every question");
    await go("#search");
    await ev('nhApp.files(["_palette"]).then(()=>true)');
    ok(await ev(`NHEngine.surfaces.search.index(nhApp,"et").filter(r=>r.kind==="pyq").length===170 &&
      NHEngine.surfaces.search.index(nhApp,"et").every(r=>!${JSON.stringify(protectedSet)}.some(uid=>r.href.endsWith(uid)))`), "even after reveal, search excludes all 19 reserved questions");
    ok(await ev(`NHEngine.palette.build(nhApp,"et").qs.every(r=>r.q.paper!=="13 Sep 2026")`), "palette keeps the mock out after reveal");
    console.log(protectedSet.length + " reserved questions across " + topics.length + " topics checked");
    return finish();
  }
  const ROUTES = ["#home", "#exam/et", "#endterm", "#practice", "#mock", "#mistakes", "#today", "#panic", "#cheat", "#proof", "#search", "#settings", "#glossary", "#upsolve"]
    .concat(["#topic/" + topics[0], "#topic/" + topics[0] + "/pyqs", "#pyq/" + all[0].uid]);
  for (const [width, dark] of sweep([360, 1280], [false, true])) {
    await view(width, dark);
    const label = width + "px " + (dark ? "dark" : "light");
    for (const h of ROUTES) await checkPage(h, label, width);
    await go("#topic/et-regression/pyqs");
    await solveJourney(ev, ok, shot, label);
    for (const h of ["#home", "#topic/" + topics[0] + "/pyqs", "#mock", "#today"]) { await go(h); await ev("(scrollTo(0,0),true)"); await shot(h.replace(/[#/]+/g, "-").slice(1) + "-" + width + (dark ? "-dark" : "-light")); }
  }
  await view(360, false);
  where = "addresses that moved";
  for (const [old, now, title] of [["#sheet", "#cheat", "Cheat sheet"], ["#board", "#cheat", "Cheat sheet"], ["#cards", "#practice", "Practice"]]) {
    await go("#home");
    ok(await go(old, now) && await ev("location.hash") === now, old + " lands on " + now);
    ok(await ev(`document.querySelector('#nh-main h1').innerText`) === title, old + " shows " + title);
  }
  where = "every topic";
  for (const id of topics) { await checkPage("#topic/" + id, "topic", 360); await checkPage("#topic/" + id + "/pyqs", "topic", 360); }

  where = "home";
  await go("#home");
  let t = await text();
  ok(/31 days/.test(t), "the countdown from 10 December");
  const SEG = "document.querySelector('#nh-rail .nh-seg')";
  ok(await ev(`!!${SEG}.querySelector('a[href="../q1/"]')`), "Quiz 1 opens the sibling exam");
  ok(await ev(`[].some.call(${SEG}.querySelectorAll('a'),function(a){return a.getAttribute('href')==='../'&&/Quiz 2/.test(a.textContent)})`), "Quiz 2 in the switcher goes to the Quiz 2 site");
  ok(!/Full course/.test(t) && await ev(`!/Full course/.test(${SEG}.textContent)`), "no Full course choice");
  ok(await ev(`(function(){var s=${SEG},c=[].slice.call(s.children);return c.length===3&&c.every(function(e){return Math.abs(e.offsetTop-c[0].offsetTop)<2})})()`), "the three exams sit on one line");
  ok(await ev(`document.querySelectorAll('#nh-rail .nh-toprows li .nh-pring').length`) === 10, "every topic in the rail has a progress ring");
  ok(await ev(`document.querySelectorAll('#nh-main .nh-map-wide .nh-map-n').length`) === 10, "the topic map draws all ten topics");
  ok(await ev(`document.querySelectorAll('#nh-main .nh-mb li').length`) === 10, "marks by topic has a bar for every topic");
  await ev(`(document.querySelector('#nh-main [data-r=heat]').scrollIntoView(),true)`);
  ok(await until(`document.querySelectorAll('#nh-main .nh-heat tbody tr').length===10`, "the topics x paper table arrives when scrolled to"), "the topics x paper table has a row for every topic");
  ok(await ev(`document.querySelectorAll('#nh-main .nh-heat thead th').length`) === 11, "nine public papers (the newest is reserved), plus the topic and the count");
  await ev(`(window.scrollTo(0,0),true)`);
  ok(await ev(`nhApp.fontErrors.length===0`), "bundled fonts are accepted");
  ok(await ev(`Promise.all(['Source Serif 4','Inter','JetBrains Mono','Atkinson Hyperlegible'].map(function(f){return document.fonts.load('16px "'+f+'"')})).then(function(l){return l.every(function(x){return x.length>0})})`), "bundled fonts load, Atkinson Hyperlegible included");

  /* ======== formulas, traps and the cheat sheet, at phone width ======== */
  where = "revision notes";
  const OPEN_ALL = `(function(){[].forEach.call(document.querySelectorAll('#nh-main details'),function(d){d.open=true});return true})()`;
  const noted = async (hash, label) => {
    await go(hash);
    await ev(OPEN_ALL);
    await sleep(400);   /* a fold draws its table when it opens */
    const m = await ev(MATHS);
    ok(m.errors.length === 0 && !m.raw, label + ": maths " + m.errors.join("; ") + m.raw);
    ok(await ev(OVERFLOW) <= 0, label + " scrolls sideways");
  };
  await noted("#cheat", "the cheat sheet");
  ok(await ev(`document.querySelectorAll('#nh-main [data-sec=lookup] .nh-lookup-row').length`) >= 30, "the exam lookup has its rows");
  for (const id of ["et-linear-classifiers", "et-svm", "et-regression", "et-pca"]) ok(await ev(`document.querySelectorAll('#nh-main [data-card^="${id}:"]').length`) >= 5, id + " has cheat cards");
  await noted("#panic", "Panic Mode");
  const formulas = await ev(`nhApp.manifest.topics.reduce(function(n,t){return n+(((nhApp.data.topics[t.id]||{}).remember||{}).formulas||[]).length},0)`), strip = await ev(`document.querySelectorAll('#nh-main .nh-fstrip li').length`);
  ok(formulas > 40 && strip === formulas, "the formula strip lists every formula of the lessons: " + strip + " of " + formulas);
  await noted("#topic/et-regression/revise", "Revise");
  /* where a topic has cheat cards they stand in for the separate lists of traps, rules and methods */
  ok(await ev(`document.querySelectorAll('#nh-main [data-card^="et-regression:"]').length`) >= 5 && await ev(`document.querySelectorAll('#nh-main .nh-bc-note[data-kind=trap]').length`) >= 5, "Revise has the topic's cards, and their traps");
  ok(/If the question says/.test(await text()), "Revise has the first moves");

  await go("#paper/13%20Sep%202026");
  await click("[data-a=show]");
  ok(await ev("nhApp.discover(null,'et').length") === 189, "explicit reveal restores every question");
  /* ======== all 189 questions, at phone width ======== */
  let tables = 0, figures = 0, withMath = 0;
  for (const q of all) {
    where = "question " + q.uid;
    if (!await go("#pyq/" + q.uid)) continue;
    const m = await ev(MATHS);
    ok(m.errors.length === 0, "KaTeX error: " + m.errors.join("; "));
    ok(!m.raw, "raw TeX left: " + m.raw);
    const source = [q.stem, q.parent && q.parent.text].concat(q.options || []).filter(Boolean).join(" ");
    if (/\$[^$]+\$/.test(source)) { withMath++; ok(m.drawn > 0, "has maths but none was drawn"); }
    if (/^\s*\|.*\|\s*$/m.test([q.stem, q.parent && q.parent.text].filter(Boolean).join("\n"))) ok(m.tables > 0, "has a table but none was drawn");
    if (q.figureNote || (q.parent && q.parent.figureNote)) ok(m.figures > 0, "has a figure note but none is shown");
    const over = await ev(OVERFLOW);
    ok(over <= 0, "scrolls sideways by " + over + "px" + (over > 0 ? " (" + (await ev(WIDE)).join(", ") + ")" : ""));
    tables += m.tables ? 1 : 0; figures += m.figures ? 1 : 0;
  }
  where = "all questions";
  ok(withMath > 100, "most questions carry maths: " + withMath);
  ok(tables > 0, "some questions carry a table");
  ok(figures >= 11, "figure notes shown on " + figures);
  console.log(`questions: ${all.length} drawn at 360px, ${withMath} with maths, ${tables} with a table, ${figures} with a figure note`);

  /* ======== answering ======== */
  /* one past question on its own page. The page before is cleared first, so nothing is ever typed into a card that is about to go */
  const openQ = async uid => {
    await go("#home");
    await until(`!document.querySelector('#nh-main .nh-q')`, "the last card is gone");
    await go("#pyq/" + uid);
    await until(`!!document.querySelector('#nh-main .nh-q')`, "the card of " + uid);
  };
  where = "answering";
  await view(360, false);
  /* a typed question whose answer is one plain number: a key written as a range ("43.10 to 43.20") cannot be typed back. The packs
   * arrive in no fixed order, so "the first typed question" differs from run to run */
  const num = all.find(q => q.type === "SA" && !q.options && /^-?\d+(\.\d+)?$/.test(String(q.key[0]))), mcq = all.find(q => q.type === "MCQ" && q.options);
  await openQ(num.uid);
  /* this server leaves pwa.js out, so a stand-in for window.nhTrack collects what the page would send */
  const SPY = "(window.__ev=[],window.nhTrack=function(e,p){__ev.push([e,p])},true)";
  const sent = (uid, topic, right) => JSON.stringify([["pyq_answered", { topic, qid: uid.replace("et:", ""), is_correct: right }]]);
  await ev(SPY);
  ok(await type("#nh-main .nh-q input[type=text]", String(num.key[0])), "a number question has a box to type in");
  await click("#nh-main .nh-q [data-act=submit]");
  ok(await until(`(nhApp.store.get().ans[${JSON.stringify(num.uid)}]||{}).ok===true`, "the official answer is marked right"), "right answer saved");
  ok(await ev("JSON.stringify(__ev)") === sent(num.uid, num.topic, true), "one pyq_answered, with only what the privacy page lists: " + await ev("JSON.stringify(__ev)"));
  /* a choice question: whichever option is first on screen */
  await openQ(mcq.uid);
  ok(await click("#nh-main .nh-q .nh-opt input"), "a choice question has options");
  await click("#nh-main .nh-q [data-act=submit]");
  await until(`!!nhApp.store.get().ans[${JSON.stringify(mcq.uid)}]`, "the choice is saved");
  const first = await ev(`nhApp.store.get().ans[${JSON.stringify(mcq.uid)}]`);
  ok(first && first.topic === mcq.topic && first.exam === "et" && first.pyq === true, "the record has its topic and exam: " + JSON.stringify(first));
  /* one answer that is certainly wrong, for the mistake list */
  const num2 = all.find(q => q.type === "SA" && !q.options && q.uid !== num.uid);
  await openQ(num2.uid);
  await ev(SPY);
  await type("#nh-main .nh-q input[type=text]", "987654");
  await click("#nh-main .nh-q [data-act=submit]");
  await until(`(nhApp.store.get().ans[${JSON.stringify(num2.uid)}]||{}).ok===false`, "a wrong answer is saved as wrong");
  ok(await ev("JSON.stringify(__ev)") === sent(num2.uid, num2.topic, false), "a wrong answer is counted as wrong: " + await ev("JSON.stringify(__ev)"));
  await go("#mistakes");
  ok(await ev(`document.getElementById('nh-main').innerHTML.indexOf(${JSON.stringify(num2.uid)})>=0`), "the wrong question is in Mistakes");
  ok(await ev(`(function(){var s=nhApp.store.get();return !s.mistakes&&!s.events})()`), "mistakes are derived, never stored");
  await shot("mistakes-360");

  /* ======== a mock, start to review ======== */
  where = "mock";
  await go("#mock");
  /* Date.now is NOT frozen here: with a frozen clock the mock records none of the taps (every item stays unanswered), so the check below
   * would fail every run. If it flakes, the message prints what was tapped and what the mock marked. */
  await click('#nh-main [data-min="45"]');
  ok(await click("#nh-main [data-a=start]"), "the mock starts");
  ok(await until(`!!document.querySelector('#nh-main .nh-mock[data-phase=run]')`, "the running mock"), "running");
  ok(await ev(`document.querySelectorAll('#nh-main .nh-mq').length`) === 9, "45 minutes fills nine questions: " + await ev(`document.querySelectorAll('#nh-main .nh-mq').length`));
  ok(await ev(OVERFLOW) <= 0, "the running mock scrolls sideways");
  await shot("mock-run-360");
  const tapped = [];   /* the three questions tapped below and their kind, printed if the count check fails */
  for (let i = 0; i < 3; i++) {
    tapped.push(await ev(`(function(){var q=document.querySelector('#nh-main .nh-mq:not([hidden])'),o=q.querySelector('input[type=radio],input[type=checkbox]');if(o){o.click();return (q.id||q.dataset.uid||'q'+${i})+':'+o.type}var x=q.querySelector('input[type=text]');x.value='1';x.dispatchEvent(new Event('input',{bubbles:true}));return (q.id||q.dataset.uid||'q'+${i})+':text'})()`));
    ok((await ev(MATHS)).errors.length === 0, "KaTeX error in the mock");
    ok(await ev(OVERFLOW) <= 0, "mock question scrolls sideways");
    await click("#nh-main [data-a=next]");
  }
  await click("#nh-main [data-r=finish2]");
  ok(await until(`!!document.querySelector('.nh-modal button[data-i="1"]')`, "the finish dialog"), "finish asks first");
  await ev(SPY);
  await click('.nh-modal button[data-i="1"]');   /* "Finish and see results" */
  ok(await until(`!!document.querySelector('#nh-main .nh-mock[data-phase=review]')`, "the review"), "review shows");
  /* the paper is drawn at random and not every tap above makes an answer, so compare with what the mock itself marked */
  ok(await ev("(function(n){return n>0&&__ev.length===n&&__ev.every(function(x){return x[0]==='pyq_answered'})})(nhApp.store.get().prefs.pacing[0].items.filter(function(i){return i[3]!==0}).length)"), "the mock counts its answered questions only: events " + await ev("JSON.stringify(__ev)") + "; tapped " + JSON.stringify(tapped) + "; marked " + await ev("JSON.stringify(nhApp.store.get().prefs.pacing[0].items)"));
  ok(/of \d+(\.\d+)? marks\./.test(await text()), "the review gives marks");
  ok(await ev(OVERFLOW) <= 0, "the review scrolls sideways");
  await shot("mock-review-360");

  /* ======== the cheat sheet on paper ======== */
  where = "print";
  await view(1280, false);
  await ev(`(function(){var l=nhApp.pyqsFor(null,'et');l.slice(10,50).forEach(function(q){nhApp.store.answer(q.uid,{ok:false,conf:'Sure',topic:q.topic,concept:q.concept,marks:q.marks,exam:'et',pyq:true})});return true})()`);
  await go("#home");
  await go("#cheat");
  for (const scheme of ["light", "dark"]) {
    await send("Emulation.setEmulatedMedia", { media: "print", features: [{ name: "prefers-color-scheme", value: scheme }] });
    await sleep(300);
    /* read in pieces: every card on paper is over 6 MB, more than one message holds */
    const { stream } = await send("Page.printToPDF", { preferCSSPageSize: true, printBackground: false, transferMode: "ReturnAsStream" }), parts = [];
    for (let part; !part || !part.eof;) { part = await send("IO.read", { handle: stream, size: 1 << 20 }); parts.push(Buffer.from(part.data, part.base64Encoded ? "base64" : "latin1")); }
    await send("IO.close", { handle: stream });
    const pdf = Buffer.concat(parts);
    const pages = (pdf.toString("latin1").match(/\/Type\s*\/Page(?![s\w])/g) || []).length;
    ok(pages >= 1 && await ev(`['.nh-top','.nh-bottom','.nh-foot','.nh-rail'].every(function(s){var e=document.querySelector(s);return !e||getComputedStyle(e).display==='none'})`), "the cheat sheet prints without the menus (" + scheme + ")");
    if (SHOTS && scheme === "light") { fs.mkdirSync(SHOTS, { recursive: true }); fs.writeFileSync(path.join(SHOTS, "cheat-a4.pdf"), pdf); }
  }

  /* ======== Today ======== */
  where = "today before";
  await view(360, false);
  await open("?at=2026-12-10T10:00:00%2B05:30");
  await go("#today");
  t = await text();
  ok(/31 days/.test(t) && /10 January 2027/.test(t), "counts down to 10 January 2027");
  ok(/past-paper marks covered/.test(t), "marks covered");
  ok(await ev(`document.querySelectorAll('#nh-main .nh-triage li').length`) >= 1, "three hours buys at least one topic");
  where = "today on the day";
  await view(360, true);
  await open("?at=2027-01-10T07:00:00%2B05:30");
  await go("#today");
  t = await text();
  ok(/Today is the exam/.test(t) && /Sunday 10 January 2027/.test(t), "says the exam is today: " + t.slice(0, 160));
  ok(await ev(`!!document.querySelector('#nh-main .nh-panic-note a')`), "Panic Mode is pushed forward");
  await checkPage("#today", "exam day", 360);
  await checkPage("#panic", "exam day", 360);
  await shot("exam-day-panic-360-dark");

  /* ======== sync ======== */
  where = "signed out";
  await view(360, false);
  await open("?cloud=out");
  ok(await ev(`!document.querySelector('[data-tool=account]').hidden`), "the header offers sign-in");
  ok(await ev(OVERFLOW) <= 0, "the header fits at 360px");
  await go("#settings");
  ok(/Sign in with Google/.test(await text()), "Settings offers sign-in");
  await shot("settings-signed-out-360");

  where = "sync";
  /* a student who has used Quiz 2: these must come back byte for byte */
  const quiz2 = { topics: { knn: { read: { "sec-1": 1 }, q: { c1: { tries: 2, right: 1, last: 1, when: 5 } }, pyq: { p1: { status: "wrong", when: 5 } }, check: {}, concept: {} } }, mistakes: [{ id: "p1", t: 5 }], events: [{ e: "x", t: 5 }], pins: { "q:knn:1": { on: 1, t: 1 } }, epoch: 2 };
  const doc = { state: JSON.stringify(quiz2), updatedAt: 1, epoch: 2, email: "student@example.com" };
  await ev(`(sessionStorage.setItem('__cloud',${JSON.stringify(JSON.stringify(doc))}),true)`);
  await open("?cloud=in");
  await ev(`(localStorage.setItem('mltq2.v1',${JSON.stringify(JSON.stringify(quiz2))}),true)`);
  ok(await until(`document.querySelector('[data-tool=account]').textContent.indexOf('Synced')>=0`, "signed in and synced"), "synced");
  const cloudState = () => ev(`(function(){var d=JSON.parse(sessionStorage.getItem('__cloud'));return {keys:Object.keys(d).sort(),epoch:d.epoch,email:d.email,state:JSON.parse(d.state)}})()`);
  await openQ(num2.uid);
  await type("#nh-main .nh-q input[type=text]", "987654");
  await click("#nh-main .nh-q [data-act=submit]");
  await until(`(function(){var d=JSON.parse(sessionStorage.getItem('__cloud'));return d.state.indexOf(${JSON.stringify(num2.uid)})>=0})()`, "the answer reaches the cloud copy");
  const after = await cloudState();
  const entry = ((after.state.topics[num2.topic] || {}).q || {})[num2.uid];
  ok(entry && entry.tries === 1 && entry.last === 0 && entry.right === 0 && entry.when > 0, "saved at topics[t].q[\"et:<id>\"]: " + JSON.stringify(entry));
  ok(after.keys.join() === "email,epoch,state,updatedAt", "the document has exactly the keys the rules allow: " + after.keys);
  ok(after.epoch === 2, "the Quiz 2 reset count is untouched");
  const added = after.state.topics[num2.topic];
  ok(added && Object.keys(added).join() === "q", "a new topic holds only q: " + Object.keys(added || {}));
  const rest = JSON.parse(JSON.stringify(after.state));
  delete rest.topics[num2.topic];
  ok(JSON.stringify(rest) === JSON.stringify(quiz2), "everything Quiz 2 wrote is unchanged");
  ok(await ev(`localStorage.getItem('mltq2.v1')`) === JSON.stringify(quiz2), "the Quiz 2 browser store is untouched");
  await go("#settings");
  ok(/Signed in as student@example\.com/.test(await text()), "Settings names the account");
  ok(await ev(`!!document.querySelector('#nh-main .ph-no-capture')`), "the email is kept out of analytics capture");
  await shot("settings-signed-in-360");

  where = "second device";
  await open("?cloud=in");   /* empty local storage, same cloud copy */
  ok(await until(`!!nhApp.store.get().ans[${JSON.stringify(num2.uid)}]`, "the answer arrives"), "pulled");
  await go("#mistakes");
  ok(await ev(`document.getElementById('nh-main').innerHTML.indexOf(${JSON.stringify(num2.uid)})>=0`), "the mistake is derived from the synced entry");
  await sleep(500);
  ok(await ev(`window.__writes`) === 0, "reading writes nothing");

  /* ======== a written solution: its figure sits beside the steps on a wide screen and under them on a phone ======== */
  where = "worked solution";
  const SOLVED = "et:6406532297853";
  ok(await ev(`nhApp.ensureExam('et').then(function(){return nhApp.pyqsFor(null,'et').filter(function(q){return q.sol}).length})`) >= 3, "the written solutions load with their questions");
  for (const width of [1280, 360]) {
    await view(width, false);
    await openQ(SOLVED);
    await type("#nh-main .nh-q input[type=text]", "0.4");
    await click("#nh-main .nh-q [data-act=submit]");
    await click("#nh-main .nh-q [data-act=submit]"); /* a second try, where the page offers one */
    ok(await until(`!!document.querySelector('#nh-main .nh-sol-side svg')`, "the figure is drawn", 100), "figure at " + width);
    const at = await ev(`(function(){var a=document.querySelector('#nh-main .nh-sol-main').getBoundingClientRect(),b=document.querySelector('#nh-main .nh-sol-side').getBoundingClientRect();return {beside:b.left>=a.right-1,under:b.top>=a.bottom-1||b.bottom<=a.top+1}})()`);
    ok(width > 700 ? at.beside : at.under && !at.beside, "figure placed wrongly at " + width + ": " + JSON.stringify(at));
    const over = await ev(OVERFLOW);
    ok(over <= 0, "scrolls sideways at " + width + (over > 0 ? " by " + over + "px: " + (await ev(WIDE)).join(", ") : ""));
    await shot("solution-" + width);
  }

  /* ======== the three figures a student can move ======== */
  const FIGS = [
    { name: "ridge", uid: "et:6406532297853", kind: "curve-min" },
    { name: "descent", uid: "et:6406531045129", kind: "grad-step" },
    { name: "projection", uid: "et:6406532297852", kind: "proj-ortho" }
  ];
  const FIG = "#nh-main .nh-q .nh-ia";
  const read = () => ev(`document.querySelector('${FIG} .nh-ia-read').innerText`);
  const slide = v => type(FIG + " input[type=range]", String(v));
  const toFigure = () => ev(`(document.querySelector('${FIG}').closest('figure').scrollIntoView({block:'center'}),true)`);
  /* a question as the page shows it once its solution is open: hint first, as a student would */
  async function reveal(uid) {
    await openQ(uid);
    await click("#nh-main .nh-q [data-act=hint]");
    await click("#nh-main .nh-q [data-act=show]");
    return until(`!!document.querySelector('${FIG} svg')`, "the moving figure of " + uid, 100);
  }
  for (const [width, dark] of sweep([360, 1280], [false, true])) {
    const tag = width + (dark ? "-dark" : "-light");
    await view(width, dark);
    await open("");
    for (const f of FIGS) {
      where = "figure " + f.name + " " + tag;
      if (!await reveal(f.uid)) continue;
      ok(await ev(`document.querySelector('${FIG}').dataset.type`) === f.kind, "wrong kind of figure");
      if (f.kind === "curve-min") {
        ok(/Lowest at w = 0\.20/.test(await read()) && /Exam value λ = 10/.test(await read()), "starts at the exam value: " + await read());
        await slide(0);
        ok(/Lowest at w = 0\.40/.test(await read()) && !/Exam value/.test(await read()), "λ = 0 gives 0.40: " + await read());
        await slide(20);
        ok(/Lowest at w = 0\.13/.test(await read()), "λ = 20 gives 0.13: " + await read());
        await click(FIG + " [data-set]");
        ok(/Lowest at w = 0\.20/.test(await read()), "the exam button goes back: " + await read());
      } else if (f.kind === "grad-step") {
        ok(/w₁ = \[−0\.20, 3\.10\]/.test(await read()) && /Overshot: the error rose from 31\.5 to 127\.4/.test(await read()), "the exam step: " + await read());
        await slide(0.02);
        ok(/Downhill/.test(await read()), "a smaller step goes downhill: " + await read());
        await click(FIG + ' [data-walk="-1"]');
        ok(/w₀ = \[1\.00, 0\.50\]/.test(await read()), "back to the start: " + await read());
        for (let i = 0; i < 6; i++) await click(FIG + ' [data-walk="1"]');
        ok(await ev(`document.querySelector('${FIG} [data-walk="1"]').disabled`), "stops at the last step");
        await slide(0.05);
        ok(/off the picture/.test(await read()), "six big steps leave the picture: " + await read());
        await click(FIG + ' [data-walk="-1"]');
        for (let i = 0; i < 6; i++) await click(FIG + ' [data-walk="-1"]');
        await click(FIG + ' [data-walk="1"]');
      } else {
        ok(/not 90° yet/.test(await read()), "starts away from the answer: " + await read());
        await slide(0.9);
        ok(/Right angle at w = 0\.90/.test(await read()), "snaps at the answer: " + await read());
        await slide(0.3);
        /* drag the dot: press on it and pull it right along the line */
        await toFigure();
        const dot = await ev(`(function(){var r=document.querySelector('${FIG} .nh-ia-handle').getBoundingClientRect(),p=document.querySelector('${FIG} svg').getBoundingClientRect();return {x:r.left+r.width/2,y:r.top+r.height/2,w:p.width}})()`);
        const mouse = (type, x, y) => send("Input.dispatchMouseEvent", { type, x, y, button: "left", buttons: type === "mouseReleased" ? 0 : 1, clickCount: 1 });
        await mouse("mousePressed", dot.x, dot.y);
        for (let i = 1; i <= 8; i++) await mouse("mouseMoved", dot.x + dot.w * 0.04 * i, dot.y - dot.w * 0.0133 * i);
        await mouse("mouseReleased", dot.x + dot.w * 0.32, dot.y - dot.w * 0.107);
        const w = +await ev(`document.querySelector('${FIG} input[type=range]').value`);
        ok(w > 0.6, "dragging moves w: " + w);
        await slide(0.55);
      }
      /* the card redraws on "Next step"; the figure stays where the student left it */
      const before = await read();
      if (await click("#nh-main .nh-q [data-act=step]")) {
        await until(`!!document.querySelector('${FIG} svg')`, "figure after a redraw", 100);
        ok(await read() === before, "a redraw of the card moved the figure back");
      }
      await click("#nh-main .nh-q [data-act=allsteps]");
      await until(`!!document.querySelector('${FIG} svg')`, "figure after all steps", 100);
      if (f.kind === "proj-ortho") await slide(0.9);
      ok(await ev(OVERFLOW) <= 0, "scrolls sideways");
      const c = await ev(CONTRAST);
      ok(c.bad.length === 0, "text under 4.5:1: " + c.bad.join("; "));
      const tg = await ev(TARGETS);
      ok(tg.length === 0, "controls under 24px: " + tg.join("; "));
      /* words inside the picture stay inside it and stay readable */
      const words = await ev(`(function(){var p=document.querySelector('${FIG} svg').getBoundingClientRect(),T=NHEngine.theme,bg=T.parseColor(getComputedStyle(document.documentElement).getPropertyValue('--nh-paper').trim()),bad=[];
        [].forEach.call(document.querySelectorAll('${FIG} svg > text'),function(t){var r=t.getBoundingClientRect();
          if(r.left<p.left-1||r.right>p.right+1||r.top<p.top-1||r.bottom>p.bottom+1)bad.push('cut off: '+t.textContent);
          var c=T.parseColor(getComputedStyle(t).fill);if(c&&bg&&T.contrast(c,bg)<4.5)bad.push('faint: '+t.textContent+' '+T.contrast(c,bg).toFixed(2));
          if(r.height<10)bad.push('too small: '+t.textContent+' '+r.height.toFixed(1))});return bad})()`);
      ok(words.length === 0, words.join("; "));
      await toFigure();
      await shot("figure-" + f.name + "-" + tag);
    }
  }
  /* on paper: no controls, the picture stays */
  where = "figure in print";
  await view(1280, true);
  await open("");
  await reveal(FIGS[2].uid);
  await send("Emulation.setEmulatedMedia", { media: "print", features: [{ name: "prefers-color-scheme", value: "dark" }] });
  ok(await ev(`getComputedStyle(document.querySelector('${FIG} .nh-ia-controls')).display==='none'&&getComputedStyle(document.querySelector('${FIG} .nh-ia-print')).display!=='none'&&document.querySelector('${FIG} svg').getBoundingClientRect().height>80`), "print keeps the picture, shows the best position and drops the controls");
  await toFigure();
  await shot("figure-print");
  /* the picture code is fetched when needed on pages that did not start with it */
  where = "figure on a page that loads it late";
  await view(360, false);
  await open("");
  await go("#practice");
  await ev(`nhApp.ensureExam('et').then(function(){var q=nhApp.pyqsFor(null,'et').filter(function(x){return x.uid===${JSON.stringify(FIGS[0].uid)}})[0],h=document.createElement('article');document.getElementById('nh-main').appendChild(h);NHEngine.ui.mountQuestion(nhApp,h,NHEngine.ui.prep(q,q.topic),{record:false,state:Object.assign(NHEngine.qcard.newState(),{phase:'done',shown:true,res:{verdict:'shown'}})});return true})`);
  ok(await until(`!!document.querySelector('#nh-main .nh-ia svg')`, "the figure on Practice", 100), "no figure on Practice");
  /* the Verified Math Note, on a made-up note: no committed solution carries one yet */
  for (const dark of [false, true]) {
    where = "verified math note" + (dark ? " dark" : "");
    await view(360, dark);
    await open("");
    await openQ(FIGS[2].uid);
    await ev(`(function(){var q=nhApp.findQuestion(${JSON.stringify(FIGS[2].uid)});q.sol.keyNote={official:'A sample of what the official key says, $u_1 = u_2$.',verified:'A sample of what the maths gives, $u_1 = -u_2$.',why:'This text is only for the test.'};return true})()`);
    await go("#home");
    await openQ(FIGS[2].uid);
    await click("#nh-main .nh-q [data-act=hint]");
    await click("#nh-main .nh-q [data-act=show]");
    ok(await until(`!!document.querySelector('#nh-main .nh-keynote')`, "the note", 60), "no note");
    ok(await ev(OVERFLOW) <= 0, "scrolls sideways");
    const c = await ev(CONTRAST);
    ok(c.bad.length === 0, "text under 4.5:1: " + c.bad.join("; "));
    await ev(`(document.querySelector('#nh-main .nh-keynote').scrollIntoView({block:'center'}),true)`);
    await shot("keynote-360" + (dark ? "-dark" : "-light"));
  }

  /* ======== the old Quiz 2 page ======== */
  where = "studying";
  await view(360, true);
  await open("?at=2026-12-10T10:00:00%2B05:30");
  /* every topic here teaches now, so the page of a topic that only has questions is made by taking the lessons out */
  const KEPT = `nhApp.ensureTopic('et-regression').then(function(t){window.__kept={};['story','mindmap','connect','prereqs','sections'].forEach(function(k){window.__kept[k]=t[k];delete t[k]});return Object.keys(t).length>0})`;
  ok(await ev(KEPT), "a topic without lessons to look at");
  await go("#topic/et-regression");
  ok(await ev(`!!document.querySelector('#nh-main [data-q-wrap]')&&document.querySelector('#nh-main [data-q-wrap] .nh-q').getBoundingClientRect().top<innerHeight`), "a topic opens on its questions, the first one on the first screen");
  ok(await ev(`nhApp.ensureTopic('et-regression').then(function(t){Object.assign(t,window.__kept);return t.sections.length>0})`), "the lessons are back");
  const SECOND = `document.querySelectorAll('#nh-main [data-q-wrap]')[1]`;
  await go("#topic/et-regression/pyqs");
  await ev(`(function(){var c=${SECOND},b,n=0;while((b=c.querySelector('[data-act=hint]'))&&n++<5)b.click();c.querySelector('[data-act=show]').click();return true})()`);
  ok(await ev(`!!${SECOND}.querySelector('.nh-onward')`), "a finished card offers the next question");
  await ev(`(${SECOND}.scrollIntoView(),scrollBy(0,120),true)`);
  await sleep(400);
  const place = await ev(`Math.round(${SECOND}.getBoundingClientRect().top)`);
  await go("#cheat");
  await go("#topic/et-regression/pyqs");
  await sleep(200);
  ok(await ev(`!!${SECOND}.querySelector('.nh-sol')`), "coming back, the opened answer is still open");
  const now = await ev(`Math.round(${SECOND}.getBoundingClientRect().top)`);
  ok(Math.abs(now - place) < 4, "coming back lands on the same place: " + place + " then " + now);
  await ev(`(${SECOND}.querySelector('.nh-onward').click(),true)`);
  ok(await ev(`(function(){var t=document.querySelectorAll('#nh-main [data-q-wrap]')[2].getBoundingClientRect().top;return t>0&&t<160})()`), "Next question puts the next one at the top of the screen");

  /* ======== what brings a student back (1.9.0): each new piece driven by hand, on a phone and a desktop, light and dark ======== */
  await send("Emulation.setTimezoneOverride", { timezoneId: "Asia/Kolkata" });
  /* a student with a few answers: one idea missed yesterday while Sure, one question parked yesterday */
  const SEED = `nhApp.ensureExam('et').then(function(){
    var a=nhApp,l=a.discover(null,'et'),day=864e5;
    var mcq=l.filter(function(q){return q.type==='MCQ'&&q.concept});
    var miss=mcq.find(function(q){return l.some(function(x){return x!==q&&x.topic===q.topic&&x.concept===q.concept&&x.paper!==q.paper})});
    var put=function(q,ok,conf){a.store.answer(q.uid,{ok:ok,conf:conf,topic:q.topic,concept:q.concept,marks:q.marks,exam:'et',pyq:true})};
    put(miss,false,'Sure');
    l.filter(function(q){return !(q.topic===miss.topic&&q.concept===miss.concept)}).slice(0,14).forEach(function(q,i){put(q,i%3!==0,i%2?'Unsure':'Sure')});
    a.store.update(function(s){s.ans[miss.uid].t-=day;s.ans[miss.uid].when=s.ans[miss.uid].t});
    var fresh=mcq.filter(function(q){return !a.store.get().ans[q.uid]&&q.concept!==miss.concept});
    a.setPref('parked',{uid:fresh[0].uid,topic:fresh[0].topic,exam:'et',t:a.now()-day});
    return {miss:miss.uid,fresh:fresh[1].uid}})`;
  /* choose an answer on one card, right or wrong, without sending it */
  const PICK = (card, right) => `(function(c){var a=nhApp,q=a.findQuestion(c.dataset.uid||''),Q=NHEngine.quiz;
    var t=c.querySelector('input[type=text]');if(t){var k=[].concat(q.key)[0];t.value=${right}?String(k):'-98765';t.dispatchEvent(new Event('input',{bubbles:true}));return true}
    var run=c.closest('.nh-mock')&&a.pref('mockRun',null),seed=run?run.seed+'|'+q.uid:a.seed(q);   /* a mock shuffles the options its own way */
    var inputs=[].slice.call(c.querySelectorAll('.nh-opt input')),p=Q.present(q,seed),keys=[].concat(q.key).map(String);
    var isKey=function(i){return keys.indexOf(String(p.toOriginal([+i.value])[0]))>=0};
    (${right}?inputs.filter(isKey):inputs.filter(function(i){return !isKey(i)}).slice(0,1)).forEach(function(i){i.click()});return true})(${card})`;
  const SEND = card => `(${card}.querySelector('form').requestSubmit(),true)`;
  const CARD = uid => `document.querySelector('#nh-main .nh-q[data-uid="${uid}"]')`;
  async function calm(label) {
    const over = await ev(OVERFLOW);
    ok(over <= 0, label + " scrolls sideways: " + (over > 0 ? (await ev(WIDE)).join(", ") : ""));
    const c = await ev(CONTRAST);
    ok(c.bad.length === 0, label + " text under 4.5:1: " + c.bad.join("; "));
    const tg = await ev(TARGETS);
    ok(tg.length === 0, label + " controls under 24px: " + tg.join("; "));
  }
  const has = (sel, what) => until(`!!document.querySelector(${JSON.stringify(sel)})`, what, 100);
  const into = sel => ev(`(document.querySelector(${JSON.stringify(sel)}).scrollIntoView({block:'start'}),scrollBy(0,-90),true)`);

  for (const [width, dark] of sweep([360, 1280], [false, true])) {
    const tag = width + (dark ? "-dark" : "-light"), here = "momentum " + tag;
    where = here;
    await view(width, dark);
    if (!await open("?at=2026-12-10T10:00:00%2B05:30")) continue;
    ok(await ev(`!document.querySelector('.nh-score')&&!document.querySelector('.nh-ask')`), "a first visit shows no scoreboard and no prompts");
    const who = await ev(SEED);
    await go("#mistakes"); await go("#home");
    ok(await has(".nh-score .nh-score-lead a", "the scoreboard"), "Home shows the paper scoreboard");
    ok(await has(".nh-ask[data-ask=parked] .nh-q", "the parked question"), "the parked question comes back");
    ok(await has(".nh-ask[data-ask=comeback]", "the comeback"), "the missed idea comes back");
    ok(await ev(`!!document.querySelector('.nh-ask[data-ask=parked] .nh-veil')&&!document.querySelector('.nh-ask[data-ask=parked] [data-act=cover]')`), "the parked question hides its options");
    ok(/Covered .* questions · Demonstrated .* marks · Needs revision /.test(await ev(`document.querySelector('.nh-score-lead').textContent`)), "attempts, correct marks and mistakes are separate");
    ok(/of 600 marks.*of \d+ today/.test(await ev(`document.getElementById('nh-pace').textContent`)), "marks covered and today's share under the header: " + await ev(`document.getElementById('nh-pace').textContent`));
    await click(".nh-ask[data-ask=comeback] [data-ask-a=try]");
    ok(await ev(`!!document.querySelector('.nh-ask[data-ask=comeback] .nh-q input')`), "Try it opens the question right there");
    await calm("home");
    await ev("(scrollTo(0,0),true)"); await shot("2b-home-" + tag);
    await into(".nh-score"); await shot("2b-scoreboard-" + tag);

    const map = width < 700 ? ".nh-map-tall" : ".nh-map-wide";
    await ev(`(document.querySelector('${map} [data-map]').dispatchEvent(new MouseEvent('click',{bubbles:true,cancelable:true})),true)`);
    ok(await ev(`(function(m){return !m.hidden&&/Open /.test(m.textContent)})(document.querySelector('[data-r=mapinfo]'))&&nhApp.route().name==='home'`), "a tap on the map says what to learn first, without leaving");
    await calm("the map's answer");
    await ev(`(document.querySelector('[data-r=heat]').scrollIntoView(),true)`);
    ok(await has(".nh-heat td a", "squares that open"), "the squares of the table are links");
    const squares = await ev(`Array.from(document.querySelectorAll('.nh-heat td a'),a=>a.getAttribute('href'))`);
    const reserved = await ev('nhApp.reservedPapers(nhApp.exam())[0]');
    ok(!squares.some(h => decodeURIComponent(h).includes(reserved)), "the heatmap excludes the reserved paper");
    await checkPage("#paper/" + encodeURIComponent(reserved) + "/" + topics[0], here, width);
    ok(await ev("!!document.querySelector('[data-a=show]')&&!document.querySelector('#nh-main .nh-q')"), "a reserved square asks before revealing");
    const square = squares[0];
    await checkPage(square, here, width);
    ok(await ev(`document.querySelectorAll('#nh-main .nh-q').length>0`), "a square opens its questions");

    where = here + " paper";
    await go("#home");
    await has(".nh-score-lead a", "the scoreboard again");
    await checkPage(await ev(`document.querySelector('.nh-score-lead a').getAttribute('href')`), here, width);
    ok(await ev(`document.querySelectorAll('#nh-main [data-r=next] .nh-q').length`) === 3, "three questions make the next jump");
    ok(/Next up · \d+ marks/.test(await text()), "shows available marks without projecting a score");
    await shot("2b-paper-" + tag);

    where = here + " answers";
    await go("#pyq/" + who.miss);
    await ev(PICK(CARD(who.miss), true)); await ev(SEND(CARD(who.miss)));
    ok(await ev(`(function(t){return !t.hidden&&/Trap cleared/.test(t.textContent)})(document.getElementById('nh-toast'))`), "putting a mistake right says Trap cleared");
    ok(await ev(`/\\+\\d+ marks?/.test(document.querySelector('.nh-pace-plus').textContent)&&!document.querySelector('.nh-pace-plus').hidden`), "new marks pulse beside the bar");
    await calm("trap cleared");
    await shot("2b-trap-" + tag);
    await go("#pyq/" + who.fresh);
    await click("#nh-main [data-act=park]");
    ok(await ev(`nhApp.pref('parked').uid`) === who.fresh, "a question can be parked for the morning");
    await ev(PICK(CARD(who.fresh), false)); await ev(SEND(CARD(who.fresh)));
    ok(await ev(`nhApp.pref('parked',null)===null`), "answering it takes it off the parking spot");
    ok(await has("#nh-main .nh-why [data-tag=rushed]", "the optional reason"), "a wrong answer offers one optional tap");
    await click("#nh-main .nh-why [data-tag=rushed]");
    ok(await ev(`nhApp.pref('mistakeTags')[${JSON.stringify(who.fresh)}]==='rushed'&&document.querySelector('[data-tag=rushed]').getAttribute('aria-pressed')==='true'`), "the tap is kept on this device");
    ok(await ev(`!('tag' in nhApp.store.get().ans[${JSON.stringify(who.fresh)}])`), "and never goes into the answer record");
    await calm("the reason chips");
    await checkPage("#mistakes", here, width);
    ok(/You said: rushed/.test(await text()), "Mistakes shows the reason");
    await click("#nh-main [data-r=unsure] summary");
    ok(await has("#nh-main [data-r=unsure] .nh-q", "the unsure list"), "Right, but unsure opens its questions");

    where = here + " search";
    await go("#topic/" + topics[0] + "/pyqs");
    const words = await ev(`(function(){var q=nhApp.pyqsFor(null,'et').find(function(x){return x.sol&&x.sol.rule});return NHEngine.render.plain(q.stem).split(/[^A-Za-z]+/).filter(function(w){return w.length>4}).slice(0,2).join(' ')})()`);
    await ev(`(document.body.dispatchEvent(new KeyboardEvent('keydown',{key:'k',metaKey:true,bubbles:true})),true)`);
    ok(await has(".nh-cmdk input", "the search box"), "Cmd+K opens search over the page");
    await type(".nh-cmdk input", words);
    ok(await has(".nh-cmdk-rule", "a rule"), "words from a question find its rule: " + words);
    ok(await ev(`document.querySelectorAll('.nh-cmdk-out details').length>0`) && await ev(`nhApp.route().name`) === "topic.pyqs", "with the past questions, and the page stays where it was");
    await sleep(200);
    await calm("search");
    await shot("2b-search-" + tag);
    await click(".nh-cmdk [data-pk=close]");
    ok(await ev(`!document.querySelector('.nh-cmdk')&&!document.getElementById('nh-main').inert`), "Close gives the page back");

    where = here + " receipt";
    await go("#mock");
    ok(await ev(`[].map.call(document.querySelectorAll('#nh-main [data-min]'),function(b){return b.dataset.min}).join()`) === "15,45,120", "three lengths, nothing to type");
    await calm("mock set-up");
    await click("#nh-main [data-a=start]");
    await has("#nh-main .nh-mock[data-phase=run]", "the mock");
    const SHOWN = `document.querySelector('#nh-main .nh-mq:not([hidden]) .nh-q')`;
    await ev(PICK(SHOWN, false));
    await ev(`(${SHOWN}.querySelector('.nh-conf input[value=Sure]').click(),true)`);
    await calm("a mock question");
    await click("#nh-main [data-r=finish2]");
    await has('.nh-modal button[data-i="1"]', "the finish dialog");
    await click('.nh-modal button[data-i="1"]');
    ok(await has("#nh-main .nh-receipt", "the receipt"), "the review has a marks receipt");
    ok(await ev(`(function(r){var s=r.querySelector('[data-why=sure]');return s.dataset.zero==='false'&&!!s.querySelector('[data-jump="0"]')&&!!r.querySelector('[data-why=unknown]')&&!!r.querySelector('[data-why=time]')})(document.querySelector('.nh-receipt'))`), "it splits the lost marks and names the question: " + await ev(`document.querySelector('.nh-receipt').textContent`));
    await into(".nh-receipt");
    await calm("the receipt");
    await shot("2b-receipt-" + tag);

    where = here + " sprint";
    await checkPage("#sprint", here, width);
    ok(await ev(`document.querySelectorAll('#nh-main .nh-q').length`) === 6, "a sprint is six questions");
    await click("#nh-main [data-a=end]");
    ok(/\d of 6 right/.test(await ev(`document.querySelector('#nh-main .nh-sprint-score').textContent`)), "and ends with a score");
    await calm("the sprint score");
    await checkPage("#today", here, width);
    ok(await ev(`!!document.querySelector('#nh-main a[href="#sprint"]')`), "Today offers the sprint");
    await shot("2b-today-" + tag);

    where = here + " tonight";
    if (!await open("?at=2026-12-10T23:30:00%2B05:30")) continue;
    await ev(SEED);
    await go("#mistakes"); await go("#home");
    ok(await has(".nh-ask[data-ask=tonight]", "the late card"), "after 11 pm, Home offers the sure-but-wrong ones");
    await calm("the late card");
    await ev("(scrollTo(0,0),true)"); await shot("2b-tonight-" + tag);
    await checkPage("#tonight", here, width);
    ok(await ev(`(function(n){return n>0&&n<=5})(document.querySelectorAll('#nh-main .nh-q').length)`), "at most five");
  }
  await send("Emulation.setTimezoneOverride", { timezoneId: "" });

  /* ======== the AI doubt panel (1.12.0), against a made-up provider ======== */
  const REPLY = "Your pick drops the **factor 2**, so $w_1$ is off.\n\n- Find the errors\n- Step against the gradient\n\n\\[ \\nabla f = 2X(X^Tw - y) \\]\n\n<img src=x onerror=\"window.__pwned=1\">";
  const WITH_SOL = "et:6406531045129";
  /* any choice question stands for an unsolved one: its solution is taken away in the page, so this holds when every question has one */
  const bare = all.find(q => q.type === "MCQ" && q.options && q.uid !== WITH_SOL);
  const BTN = uid => `${CARD(uid)}.querySelector('[data-act=doubt]')`;
  const AI_LOADED = `performance.getEntriesByType('resource').some(function(r){return /\\/shared\\/ai\\/|\\/engine\\/v1\\/ai\\//.test(r.name)})`;
  const shows = sel => ev(`(function(e){return !!e&&!e.closest('[hidden]')})(document.querySelector(${JSON.stringify(sel)}))`);
  const replies = n => until(`document.querySelectorAll('.nh-doubt-ai').length===${n}&&document.querySelector('.nh-doubt-wait').hidden`, "reply " + n, 100);
  const escape = async () => { for (const type of ["keyDown", "keyUp"]) await send("Input.dispatchKeyEvent", { type, key: "Escape", code: "Escape", windowsVirtualKeyCode: 27 }); };
  for (const [width, dark] of sweep([360, 1280], [false, true])) {
    const tag = width + (dark ? "-dark" : "-light");
    where = "ai doubt " + tag;
    await view(width, dark);
    model = { status: 200, reply: REPLY, asked: [] };
    if (!await open("")) continue;
    await ev(`(sessionStorage.removeItem('kb_ai_config_v1'),true)`);
    await openQ(WITH_SOL);
    ok(await ev(`!${BTN(WITH_SOL)}`), "no AI button before an answer");
    await ev(PICK(CARD(WITH_SOL), false));
    await ev(SEND(CARD(WITH_SOL)));
    await until(`!!${BTN(WITH_SOL)}`, "the button under the solution", 60);
    ok(await ev(`${BTN(WITH_SOL)}.textContent`) === "Still have a doubt? Ask AI", "the button's words on a solved question");
    ok(await ev(`!document.querySelector('.nh-doubt')`), "the panel never opens by itself");
    ok(!await ev(AI_LOADED), "no AI code is fetched before the button is pressed");

    await ev(`(${BTN(WITH_SOL)}.focus(),${BTN(WITH_SOL)}.click(),true)`);
    ok(await until(`!!document.querySelector('.nh-doubt-setup:not([hidden])')`, "the calm prompt for a key", 100), "no key: asks for one inside the panel");
    ok(await ev(`!document.querySelector('dialog[open]')&&document.querySelector('.nh-doubt').classList.contains('ph-no-capture')`), "no popup, and left out of analytics");
    ok(/Only this question, its solution, your answer and what you type are sent/.test(await ev(`document.querySelector('.nh-doubt-setup').textContent`)), "says what is sent");
    ok(!await shows(".nh-doubt-chips") && !await shows(".nh-doubt-form"), "nothing to send without a key");
    ok(await ev(`(function(r){return r.left>=0&&Math.abs(r.right-document.documentElement.clientWidth)<1&&r.height>=innerHeight-1&&(innerWidth>700?r.width<innerWidth/2:r.width===innerWidth)})(document.querySelector('.nh-doubt-panel').getBoundingClientRect())`), "slides in from the side: full width on a phone");
    await calm("the panel without a key");
    await shot("doubt-nokey-" + tag);

    await click('.nh-doubt-setup [data-d="settings"]');
    ok(await until(`!!document.querySelector('dialog.kbai[open]')`, "AI settings", 100), "the shared settings window opens");
    await ev(`(function(d){d.querySelector('#kbai-key').value='test-key-not-real';d.querySelector('form').requestSubmit();return true})(document.querySelector('dialog.kbai'))`);
    ok(await until(`!document.querySelector('dialog.kbai')&&!document.querySelector('.nh-doubt-chips').hidden`, "ready to ask", 60), "a saved key opens up the questions");
    ok(await ev(`[].map.call(document.querySelectorAll('.nh-doubt-chips button'),function(b){return b.textContent}).join('|')`) === "Why was my option wrong?|Break down a step simply|Give 1 tiny numeric example|What's the usual exam trap?", "four quick questions after a wrong pick");
    ok(model.asked.length === 0, "nothing is sent until the student asks");

    await click('.nh-doubt-chips [data-chip="why"]');
    if (!await replies(1)) continue;
    const sentNow = model.asked[0], told = sentNow.body.systemInstruction.parts[0].text;
    ok(/VERIFIED WORKED SOLUTION/.test(told) && /Forgetting the factor 2/.test(told) && /\(WRONG/.test(told) && /Perform one round of the gradient descent/.test(told), "sends the question, our solution and the wrong pick");
    ok(sentNow.headers["x-goog-api-key"] === "test-key-not-real" && !sentNow.url.includes("test-key"), "the key goes in a header");
    ok(JSON.stringify(sentNow.body.contents) === JSON.stringify([{ role: "user", parts: [{ text: "Why was my option wrong?" }] }]), "and the question asked");
    ok(await ev(`(function(a){return a.querySelectorAll('.katex').length>=2&&!a.querySelector('.katex-error')&&!!a.querySelector('strong')&&a.querySelectorAll('li').length===2&&!a.querySelector('img')&&!window.__pwned})(document.querySelector('.nh-doubt-ai'))`), "the reply is drawn with maths and a list, and its HTML stays text");
    await calm("the panel with an answer");
    await shot("doubt-answer-" + tag);

    await ev(`(function(s){s.value='Hinglish';s.dispatchEvent(new Event('change',{bubbles:true}));return true})(document.querySelector('.nh-doubt [data-d=lang]'))`);
    ok(await ev(`nhApp.store.get().prefs.aiLanguage`) === "Hinglish", "the language is remembered on this device");
    await type(".nh-doubt-form textarea", "ek example do");
    await click(".nh-doubt-form button[type=submit]");
    await replies(2);
    ok(/Reply in Hinglish/.test(model.asked[1].body.systemInstruction.parts[0].text) && model.asked[1].body.contents.length === 3, "the next call carries the thread and the language");
    for (let n = 3; n <= 6; n++) { await click('.nh-doubt-chips [data-chip="step"]'); await replies(n); }
    ok(await shows(".nh-doubt-full") && !await shows(".nh-doubt-chips") && !await shows(".nh-doubt-form"), "six questions, then a new doubt");
    ok(await ev(`document.querySelector('.nh-doubt-panel').contains(document.activeElement)`), "focus stays in the panel when the buttons go");
    await calm("a full thread");
    await click('.nh-doubt [data-d="new"]');
    ok(await ev(`!document.querySelector('.nh-doubt-log li')`) && await shows(".nh-doubt-chips"), "New doubt starts again");

    model.status = 429;
    await click('.nh-doubt-chips [data-chip="trap"]');
    ok(await until(`!!document.querySelector('.nh-doubt-error:not([hidden])')`, "the error", 60), "an error is shown");
    ok(/rate limit/.test(await ev(`document.querySelector('.nh-doubt-error').textContent`)), "in words a student can act on");
    await calm("an error");
    model.status = 200;
    await click('.nh-doubt [data-d="retry"]');
    await replies(1);
    ok(!await shows(".nh-doubt-error") && await ev(`document.querySelectorAll('.nh-doubt-you').length`) === 1, "Try again asks the same thing once");
    ok(model.asked[model.asked.length - 1].body.contents.length === 1, "the failed try is not part of the thread");

    await escape();
    ok(await ev(`!document.querySelector('.nh-doubt')&&!document.getElementById('nh-main').inert&&document.activeElement===${BTN(WITH_SOL)}`), "Escape closes it and focus goes back to the button");
    await ev(`(${BTN(WITH_SOL)}.click(),true)`);
    ok(await replies(1), "opening it again keeps the thread");
    ok(await ev(`document.querySelector('.nh-doubt [data-d=lang]').value`) === "Hinglish", "and the language");
    await go("#home");
    ok(await ev(`!document.querySelector('.nh-doubt')`), "leaving the page closes it");

    where = "ai doubt, no solution yet " + tag;
    await ev(`(delete nhApp.findQuestion(${JSON.stringify(bare.uid)}).sol,true)`);
    await openQ(bare.uid);
    await ev(PICK(CARD(bare.uid), true));
    await ev(SEND(CARD(bare.uid)));
    await until(`!!${BTN(bare.uid)}`, "the button under the official key", 60);
    ok(await ev(`${BTN(bare.uid)}.textContent`) === "Ask AI about this question", "the button's words on an unsolved question");
    await calm("an unsolved card");
    await ev(`(${BTN(bare.uid)}.scrollIntoView({block:'center'}),true)`);
    await shot("doubt-button-" + tag);
    await ev(`(${BTN(bare.uid)}.click(),true)`);
    await until(`!!document.querySelector('.nh-doubt-chips:not([hidden])')`, "ready", 60);
    ok(await ev(`document.querySelectorAll('.nh-doubt-chips button').length`) === 3, "no 'why was my option wrong' after a right answer");
    const before = model.asked.length;
    await click('.nh-doubt-chips [data-chip="step"]');
    await replies(1);
    ok(/No worked solution has been written/.test(model.asked[before].body.systemInstruction.parts[0].text), "tells the model there is no worked solution");
    await click('.nh-doubt [data-d="close"]');
    await ev(`(sessionStorage.removeItem('kb_ai_config_v1'),true)`);
    model = null;
  }


  /* ======== exam night (1.14.0) ======== */
  const MODAL = ".nh-modal [role=dialog]";
  const dialogTitle = () => ev(`(document.querySelector('${MODAL} h2')||{}).textContent||''`);
  const pressDialog = i => ev(`(function(){var b=document.querySelector('${MODAL} button[data-i="${i}"]');if(!b)return false;b.click();return true})()`);
  const noDialog = () => until(`!document.querySelector('.nh-modal')`, "the dialog closes", 60);
  const mcq2 = all.find(q => q.type === "MCQ" && q.options && q.uid !== mcq.uid), mcq3 = all.find(q => q.type === "MCQ" && q.options && q.uid !== mcq.uid && q.uid !== mcq2.uid);
  const REP = "#nh-main .nh-q > .nh-q-report";
  const queued = () => ev(`JSON.parse(localStorage.getItem('nerdhub:mlt:reports')||'[]')`);
  const sentReports = () => ev(`JSON.parse(sessionStorage.getItem('__reports')||'[]')`);

  where = "report form, signed out";
  await view(360, false);
  await ev(`(sessionStorage.clear(),true)`);
  await open("?cloud=out");
  await openQ(mcq.uid);
  await click("#nh-main .nh-q .nh-opt input");
  await click("#nh-main .nh-q [data-act=submit]");
  await until(`!!nhApp.store.get().ans[${JSON.stringify(mcq.uid)}]`, "an answer to carry into the account");
  await openQ(mcq2.uid);
  ok(await ev(`!!document.querySelector('${REP} summary')&&!document.querySelector('${REP}').open`), "a Report panel, closed until asked for");
  await ev(`(document.querySelector('${REP}').open=true,true)`);
  ok(await ev(`!!document.querySelector('${REP} textarea')&&document.querySelectorAll('${REP} [data-act=report-reason]').length===4`), "four reasons and a note");
  ok(await ev(`document.querySelector('${REP} [data-act=report-send]').disabled`), "nothing to send until a reason is chosen");
  ok(/not signed in, so the report is kept on this device/.test(await ev(`document.querySelector('${REP}').textContent`)), "says where the report goes while signed out");
  /* typing "a" or "b" in the note must be typing: before 1.14.0 the card took it as option A */
  const typed = await ev(`(function(){var t=document.querySelector('${REP} textarea');t.focus();var e=new KeyboardEvent('keydown',{key:'a',bubbles:true,cancelable:true});t.dispatchEvent(e);return {prevented:e.defaultPrevented,picked:document.querySelectorAll('#nh-main .nh-q .nh-opt input:checked').length}})()`);
  ok(!typed.prevented && typed.picked === 0, "a letter typed into the note picks no option: " + JSON.stringify(typed));
  ok(await ev(OVERFLOW) <= 0, "the open panel fits at 360px");
  ok((await ev(TARGETS)).length === 0, "controls under 24px in the panel: " + (await ev(TARGETS)).join("; "));
  const c0 = await ev(CONTRAST);
  ok(c0.bad.length === 0, "panel text under 4.5:1: " + c0.bad.join("; "));
  await shot("report-panel-360");
  await click(`${REP} [data-act=report-reason][data-reason="Wrong Answer"]`);
  ok(await ev(`!document.querySelector('${REP} [data-act=report-send]').disabled&&document.querySelector('${REP} [data-reason="Wrong Answer"]').getAttribute('aria-pressed')==='true'`), "a reason lights the button and shows what is chosen");
  await type(`${REP} textarea`, "the key says B but A is right");
  await click(`${REP} [data-act=report-send]`);
  ok(await until(`/saved on this device and sent once you sign in/.test((document.querySelector('${REP} .nh-report-result')||{}).textContent||'')`, "the result of a signed-out report"), "says it was kept");
  ok(await ev(`document.activeElement===document.querySelector('${REP} .nh-report-result')`), "focus moves to the result");
  ok(await ev(`!!document.querySelector('${REP} [data-copy-text]')&&/"reason": "Wrong Answer"/.test(document.querySelector('${REP} [data-copy-text]').getAttribute('data-copy-text'))`), "the report can be copied");
  const q1 = await queued();
  ok(q1.length === 1 && q1[0].itemId === mcq2.uid && q1[0].reason === "Wrong Answer" && q1[0].note === "the key says B but A is right" && q1[0].subject === "mlt" && q1[0].engineVersion === (await ev(`nhApp.version`)) && !("email" in q1[0]), "kept with the question, reason, note and nothing about the student: " + JSON.stringify(q1));

  where = "sign-in questions";
  await go("#settings");
  await ev(`(window.NH_FP={inApp:function(){return true}},document.querySelector('[data-a=account]').click(),true)`);
  ok(await until(`!!document.querySelector('${MODAL}')`, "the in-app dialog"), "inside another app's browser a dialog opens");
  ok(/Chrome or Safari/.test(await dialogTitle()) && /Telegram and Instagram/.test(await ev(`document.querySelector('${MODAL}').textContent`)), "and says to open Chrome or Safari");
  ok(await ev(`!!document.activeElement.closest('.nh-modal')`), "focus is inside it");
  ok(await ev(`nhApp.account.signedIn()`) === false, "Google was not asked");
  await shot("signin-in-app-360");
  await pressDialog(1); await noDialog();
  await ev(`(delete window.NH_FP,document.querySelector('[data-a=account]').click(),true)`);
  ok(await until(`!!document.querySelector('${MODAL}')`, "the consent dialog"), "the sign-in question is a page dialog, not window.confirm");
  ok(await dialogTitle() === "Sign in with Google" && /visible to him/.test(await ev(`document.querySelector('${MODAL}').textContent`)), "it says who can see the progress");
  await pressDialog(0);
  ok(await until(`/Add this device/.test((document.querySelector('${MODAL} h2')||{}).textContent||'')`, "the question about this device's progress"), "unlinked progress is asked about");
  ok(/student@example\.com/.test(await ev(`document.querySelector('${MODAL}').textContent`)), "it names the account");
  ok(await ev(`[].map.call(document.querySelectorAll('${MODAL} button[data-i]'),function(b){return b.textContent}).join('|')`) === "Add it to my account|Erase it here|Decide later", "three plain choices, none inverted");
  ok(await ev(`nhApp.account.signedIn()&&Object.keys(nhApp.store.get().ans).length>=1`), "nothing is erased while it is open");
  await shot("signin-link-360");
  await pressDialog(0); await noDialog();
  ok(await until(`document.querySelector('[data-tool=account]').textContent.indexOf('Synced')>=0`, "synced"), "synced after adding");
  const got = await sentReports();
  ok(got.length === 1 && got[0].itemId === mcq2.uid, "the report kept while signed out went out on sign-in: " + JSON.stringify(got.map(r => r.itemId)));
  ok((await queued()).length === 0, "and left the queue");
  ok(await ev(`typeof window.NH_REPORT_SEND`) === "function", "reports have a sender while signed in");

  where = "report form, signed in";
  await openQ(mcq3.uid);
  await ev(`(document.querySelector('${REP}').open=true,true)`);
  ok(/Sends the question id/.test(await ev(`document.querySelector('${REP}').textContent`)) && await ev(`document.querySelector('${REP} [data-act=report-send]').textContent`) === "Send report", "says it will be sent");
  await click(`${REP} [data-act=report-reason][data-reason="Typo / Wording"]`);
  await click(`${REP} [data-act=report-send]`);
  ok(await until(`/Report sent\\. Thank you/.test((document.querySelector('${REP} .nh-report-result')||{}).textContent||'')`, "sent"), "says it was sent");
  const got2 = await sentReports();
  ok(got2.length === 2 && got2[1].itemId === mcq3.uid && got2[1].reason === "Typo / Wording" && (await queued()).length === 0, "it reached the database and was not kept: " + JSON.stringify(got2.map(r => r.itemId)));
  await shot("report-sent-360");

  where = "sign-out question";
  await go("#settings");
  await ev(`(document.querySelector('[data-a=account]').click(),true)`);
  ok(await until(`!!document.querySelector('${MODAL}')`, "sign-out dialog"), "signing out asks in a dialog");
  ok(await dialogTitle() === "Sign out?", "titled Sign out?");
  await pressDialog(1); await noDialog();
  ok(await ev(`nhApp.account.signedIn()`), "Stay signed in leaves it as it was");
  await ev(`(document.querySelector('[data-a=account]').click(),true)`);
  await until(`!!document.querySelector('${MODAL}')`, "sign-out dialog again");
  await pressDialog(0); await noDialog();
  ok(await until(`!nhApp.account.signedIn()`, "signed out", 100), "signed out");
  ok(await ev(`typeof window.NH_REPORT_SEND`) === "undefined", "reports are kept on the device again");

  where = "another account's progress";
  await ev(`(localStorage.setItem('nerdhub:mlt:et-sync-uid','somebody-else'),true)`);
  await ev(`(document.querySelector('[data-a=account]').click(),true)`);
  await until(`!!document.querySelector('${MODAL}')`, "consent");
  await pressDialog(0);
  ok(await until(`/another account/.test((document.querySelector('${MODAL} h2')||{}).textContent||'')`, "whose progress"), "progress that belongs to another account is asked about");
  const before = await ev(`Object.keys(nhApp.store.get().ans).length`);
  await pressDialog(1);
  ok(await until(`/Erase this device/.test((document.querySelector('${MODAL} h2')||{}).textContent||'')`, "erase question"), "Erase it here asks a second question");
  ok(await ev(`[].map.call(document.querySelectorAll('${MODAL} button[data-i]'),function(b){return b.textContent}).join('|')`) === "Save a backup file first|Erase without a backup|Go back", "the backup is offered first");
  ok(await ev(`Object.keys(nhApp.store.get().ans).length`) === before, "nothing erased yet");
  await shot("erase-question-360");
  await pressDialog(2);
  ok(await until(`/another account/.test((document.querySelector('${MODAL} h2')||{}).textContent||'')`, "back to the first question"), "Go back returns to the first question");
  await pressDialog(2); await noDialog();   /* Decide later */
  ok(await ev(`Object.keys(nhApp.store.get().ans).length`) === before && /Sync is waiting/.test(await ev(`nhApp.account.problem()`)), "Decide later keeps everything and says sync is waiting");

  where = "two tabs";
  await ev(`(sessionStorage.clear(),true)`);
  await open("?cloud=out");
  const KEYNAME = await ev(`nhApp.store.key`);
  const { targetId: t2 } = await cdp.send("Target.createTarget", { url: "about:blank" });
  const { sessionId: S2 } = await cdp.send("Target.attachToTarget", { targetId: t2, flatten: true });
  const send2 = (m, p) => cdp.send(m, p, S2);
  for (const d of ["Page.enable", "Runtime.enable"]) await send2(d);
  await send2("Page.addScriptToEvaluateOnNewDocument", { source: "window.name='__keep'" });   /* the prelude must not empty the storage the first tab is using */
  await send2("Page.addScriptToEvaluateOnNewDocument", { source: PRELUDE });
  await send2("Emulation.setDeviceMetricsOverride", { width: 360, height: 800, deviceScaleFactor: 1, mobile: true });
  await send2("Page.navigate", { url: ORIGIN + PAGE + "?cloud=out" });
  const ev2 = async expr => {
    const r = await send2("Runtime.evaluate", { expression: expr, awaitPromise: true, returnByValue: true });
    if (r.exceptionDetails) throw new Error("eval failed in tab 2: " + (r.exceptionDetails.exception && r.exceptionDetails.exception.description || r.exceptionDetails.text));
    return r.result.value;
  };
  const until2 = async (expr, what) => { for (let i = 0; i < 200; i++) { try { if (await ev2(expr)) return true; } catch { /* loading */ } await sleep(50); } fail("timed out in tab 2: " + what); return false; };
  ok(await until2(`document.documentElement.hasAttribute('data-ready')`, "the second tab starts"), "a second tab opens the same page");
  const rec = uid => `nhApp.store.answer(${JSON.stringify(uid)},{ok:true,conf:'Sure',topic:'et-x',concept:'c',marks:2,exam:'et',pyq:true})`;
  await ev(`(${rec(all[10].uid)},true)`);
  ok(await until2(`!!nhApp.store.get().ans[${JSON.stringify(all[10].uid)}]`, "tab 2 hears tab 1"), "an answer in one tab appears in the other at once");
  await ev2(`(${rec(all[11].uid)},true)`);
  ok(await until(`!!nhApp.store.get().ans[${JSON.stringify(all[11].uid)}]`, "tab 1 hears tab 2"), "and the other way round");
  const both = () => `Object.keys(JSON.parse(localStorage.getItem(${JSON.stringify(KEYNAME)})).ans).sort().join()`;
  const want = [all[10].uid, all[11].uid].sort().join();
  ok(await ev(both()) === want && await ev2(both()) === want, "the saved copy holds both tabs' answers");
  await ev(`(${rec(all[12].uid)},true)`);
  await ev2(`(${rec(all[13].uid)},true)`);   /* each tab saves right after the other, with no wait between */
  await until(`Object.keys(nhApp.store.get().ans).length===4`, "four answers in tab 1");
  ok(await ev(`Object.keys(JSON.parse(localStorage.getItem(${JSON.stringify(KEYNAME)})).ans).length`) === 4, "nothing was overwritten by the tab that saved last");
  await cdp.send("Target.closeTarget", { targetId: t2 });

  where = "save for offline";
  await view(360, false);
  await open("?cloud=out");
  await go("#settings");
  ok(await ev(`!!document.querySelector('[data-a=offline-save]')&&!document.querySelector('[data-a=offline-save]').disabled`), "Settings has a Save for offline button");
  ok(await ev(`document.querySelector('[data-a=offline-save]').textContent`) === "Save for offline", "worded plainly");
  ok((await ev(`nhApp.offlineUrls().length`)) > 40, "it knows the course's files");
  const urls = await ev(`nhApp.offlineUrls()`);
  ok(urls.every(u => u.startsWith(ORIGIN + "/") && !u.includes("#")), "every file is on this site, with no #page");
  ok((await ev("!!NHEngine.bundle") ? await ev(`["home", "topic", "settings"].map(function(n){return n==="home"?NHEngine.bundle.own:NHEngine.bundle.files[n]}).map(function(u){return u.slice(location.origin.length+1)}).concat([].map.call(document.querySelectorAll("link[rel=stylesheet][href*='assets/app/']"),function(l){return l.href.slice(location.origin.length+1)}))`) : ["engine/v1/boot.js", "engine/v1/core/store.js", "engine/v1/surfaces/settings.js", "engine/v1/theme/surfaces.css"]).concat(["mlt/endterm/js/data/topic-et-pca.js", "mlt/endterm/js/data/pyqs/et/et-pca.js"]).every(f => urls.some(u => u.endsWith("/" + f))), "the engine, a lesson and its past papers are in the list");
  ok(urls.length === new Set(urls).size, "each once");
  await click("[data-a=offline-save]");
  ok(await until(`/not ready on this page yet/.test(document.querySelector('[data-r=offline-msg]').textContent)`, "no worker yet", 150), "with no worker it says so, instead of doing nothing");
  ok(await ev(`!document.querySelector('[data-a=offline-save]').disabled`), "and the button comes back");
  await ev(`navigator.serviceWorker.register('/__sw.js',{scope:'/'}).then(function(){return navigator.serviceWorker.ready}).then(function(){return true})`);
  await ev(`(window.__progress=[],true)`);
  await ev(`(new MutationObserver(function(){__progress.push(document.querySelector('[data-r=offline-msg]').textContent)}).observe(document.querySelector('[data-r=offline-msg]'),{childList:true,characterData:true,subtree:true}),true)`);
  await click("[data-a=offline-save]");
  ok(await ev(`document.querySelector('[data-a=offline-save]').disabled`), "the button waits while it saves");
  ok(await until(`/^Saved \\d+ files on this device/.test(document.querySelector('[data-r=offline-msg]').textContent)`, "saved", 100), "it says how many files were saved");
  ok((await ev(`__progress`)).some(m => /^Saving \d+ of \d+ files/.test(m)), "it counted up while it worked: " + JSON.stringify((await ev(`__progress`)).slice(0, 3)));
  ok(await ev(`parseInt(document.querySelector('[data-r=offline-msg]').textContent.match(/\\d+/)[0],10)`) === urls.length, "all of them");
  ok(await ev(`!document.querySelector('[data-a=offline-save]').disabled`), "the button is back");
  ok(await ev(`(nhApp.pref('offline',null)||{}).n`) === urls.length, "the time is remembered on this device (prefs, never synced)");
  await shot("save-offline-360");
  await ev(`(window.name='__keep',location.reload(),true)`);   /* a reload that keeps this device's storage */
  await sleep(300);
  await until(`document.documentElement.hasAttribute('data-ready')&&${SETTLED}`, "reload");
  await go("#settings");
  ok(/^Last saved \d/.test(await ev(`document.querySelector('[data-r=offline-msg]').textContent`)), "a later visit says when it was last saved: " + await ev(`document.querySelector('[data-r=offline-msg]').textContent`));
  await ev(`navigator.serviceWorker.getRegistrations().then(function(r){return Promise.all(r.map(function(x){return x.unregister()}))}).then(function(){return true})`);

  where = "a lesson in steps";
  {
    const STEP = "document.querySelector('.nh-fs:not([hidden])')", BAR = "document.querySelector('.nh-app').getAttribute('data-qsteps')";
    const to = i => ev(`(document.querySelector('.nh-flow [data-go="${i}"]').click(),true)`).then(drawn);
    const answer = async v => { await ev(`(function(){var s=${STEP},i=s.querySelector('input:not([type=radio])');i.value=${JSON.stringify(v)};i.dispatchEvent(new Event('input',{bubbles:true}));s.querySelector('[data-act=submit]').click();return true})()`); await sleep(200); };
    /* every step of a lesson on a phone; a past question at the end may be longer than the screen */
    const steps = async lesson => {
      const n = await ev(`document.querySelectorAll('.nh-fs').length`);
      for (let i = 0; i < n; i++) {
        await to(i);
        const name = lesson + ", step " + (i + 1);
        /* the longest it gets: a table or a player on its last row */
        await ev(`(function(){var b=${STEP}.querySelector('[data-a=next]');for(var k=0;b&&k<9&&!b.disabled;k++)b.click();return true})()`);
        const b = await ev(`Math.round(${STEP}.getBoundingClientRect().bottom+scrollY)`);
        ok(b <= 720 || lesson !== "width" && i === n - 1, name + " is longer than a phone screen: " + b);
        ok(await ev(OVERFLOW) <= 0, name + " scrolls sideways");
        const cut = await ev(`[].filter.call(${STEP}.querySelectorAll('.nh-tw'),function(t){return t.scrollWidth>t.clientWidth+1&&!t.closest('.nh-q')}).length`);
        ok(!cut, name + ": a table is cut off at the side");
        /* the stop after each piece of maths, by where it is drawn: level with the maths, not on the line below */
        const fell = await ev(`(function(){var out=[];[].forEach.call(${STEP}.querySelectorAll('.katex'),function(k){if(k.closest('.katex-display')||!k.getClientRects().length)return;
          var e=k;while(e&&!e.nextSibling&&e.parentElement&&/^SPAN$/.test(e.parentElement.tagName))e=e.parentElement;var t=e&&e.nextSibling;if(!t||t.nodeType!==3||!/^[.,;:?!]/.test(t.data))return;
          var r=document.createRange();r.setStart(t,0);r.setEnd(t,1);var a=r.getBoundingClientRect(),b=k.getBoundingClientRect();if(a.top>=b.bottom-2)out.push(k.textContent.slice(-12))});return out})()`);
        ok(!fell.length, name + ": a full stop fell to the next line after " + fell.join(", "));
      }
      return n;
    };
    await view(360, true);
    await go("#topic/et-svm/lesson/width");
    ok(await until(`!!document.querySelector('.nh-flow .katex')`, "the lesson in steps draws"), "no steps");
    /* the site's bar keeps its icons on one line: a style of the lesson once reached them by its name */
    ok(await ev(`(function(){var y=[].map.call(document.querySelectorAll('.nh-top .nh-iconbtn, .nh-top > .nh-search'),function(e){var b=e.getBoundingClientRect();return b.width?b.top+b.height/2:null}).filter(function(v){return v!==null});return y.length>2&&Math.max.apply(null,y)-Math.min.apply(null,y)<2})()`), "the top bar's icons are out of line");
    ok(await ev(`document.querySelectorAll('.nh-fs:not([hidden])').length===1&&${STEP}.querySelector('h3').getBoundingClientRect().top<160`), "the teaching starts at the top of a phone");
    const n = await steps("width");
    const ask = await ev(`[].findIndex.call(document.querySelectorAll('.nh-fs'),function(s){return !!s.querySelector('input:not([type=radio])')})`);
    await to(ask);
    ok(await ev(BAR) === "ask", "the bar offers Submit while a question waits");
    await answer("0.143");
    ok(await ev(BAR) === "read", "after an answer the bar goes back to Continue");
    const said = await ev(`${STEP}.innerText`);
    ok(/Where 0\.143 comes from/.test(said) && /The step you missed/.test(said) && /Try one like it/.test(said), "a wrong number is explained by itself");
    ok(await ev(`!${STEP}.querySelector('.nh-full').open`), "the full working waits behind its button");
    ok(await ev(`${STEP}.querySelector('[data-act=similar]').getBoundingClientRect().bottom<=684`), "the whole reveal and its next step fit one screen");
    const before = await ev(`JSON.stringify(nhApp.store.get())`);
    ok(await click(".nh-fs:not([hidden]) [data-act=similar]") && await until(`!!${STEP}.querySelector('.nh-similar input')`, "a question like it opens"), "try one like it");
    ok(await ev(`${STEP}.querySelector('.nh-similar [data-act=submit]').getClientRects().length>0`), "the extra question has its own Submit on a phone");
    await ev(`(function(){var t=${STEP}.querySelector('.nh-similar'),i=t.querySelector('input');i.value='5';i.dispatchEvent(new Event('input',{bubbles:true}));t.querySelector('[data-act=submit]').click();return true})()`);
    ok(await until(`/Not quite/.test(${STEP}.querySelector('.nh-similar').innerText)`, "the extra question is marked") && await ev(`JSON.stringify(nhApp.store.get())`) === before, "the extra question is marked, and never counted");
    ok(await click(".nh-flow [data-flow=more]") && await ev(`document.querySelector('.nh-flow-more').getBoundingClientRect().height>200`), "More opens the extras");
    await click(".nh-flow [data-flow=more]");
    ok(await click(".nh-flow [data-flow=all]") && await ev(`document.querySelectorAll('.nh-fs:not([hidden])').length`) === n, "Read all shows every step");
    ok(await ev(OVERFLOW) <= 0, "Read all scrolls sideways");
    await click(".nh-flow [data-flow=all]");
    await to(0);

    /* every other lesson in steps, of every topic: it fits a phone, and a wrong answer is explained where the student gave it */
    for (const tid of topics) {
      await go("#topic/" + tid);
      const lessons = await ev(`nhApp.data.sectionsOf('${tid}').filter(function(s){return s.flow}).map(function(s){return s.id})`);
      for (const lesson of lessons) {
        if (tid === "et-svm" && lesson === "width") continue;   /* walked above */
        const at = tid + "/" + lesson;
        await go("#topic/" + tid + "/lesson/" + lesson);
        ok(await until(`!!document.querySelector('.nh-flow .katex')`, at + " draws"), "no steps in " + at);
        const count = await steps(at);
        const asks = await ev(`(function(){var s=nhApp.data.sectionsOf('${tid}').find(function(x){return x.id==='${lesson}'});return s.flow.map(function(f,i){var q=f.check&&s.quiz.find(function(x){return x.id===f.check});
          return q&&{i:i,type:q.type,slip:q.type==='SA'?q.sol.slips[0].answer:null}}).filter(Boolean)})()`);
        ok(asks.length >= 1, at + " asks something");
        for (const q of asks) {
          const step = at + ", step " + (q.i + 1);
          await to(q.i);
          if (q.type === "SA") {
            await answer(q.slip);
            const said2 = await ev(`${STEP}.innerText`);
            ok(/Where .+ comes from/.test(said2) && /The step you missed/.test(said2) && /Try one like it/.test(said2), step + ": the usual wrong answer is not explained");
          } else {
            /* the first choice on screen: right, or wrong and explained (the options are shuffled) */
            await ev(`(function(){var s=${STEP};s.querySelector('.nh-q .nh-opt input').click();s.querySelector('[data-act=submit]').click();return true})()`);
            if (q.type === "MSQ") await ev(`(${STEP}.querySelector('[data-act=submit]').click(),true)`);
            ok(await until(`!!${STEP}.querySelector('.nh-q .nh-mark')`, step + " is marked"), step + ": not marked");
            const said2 = await ev(`${STEP}.innerText`);
            ok(!await ev(`!!${STEP}.querySelector('.nh-q [data-v=incorrect],.nh-q [data-v=partial]')`) || /The step you missed|The idea/.test(said2), step + ": a wrong choice is not explained");
          }
          ok(await ev(BAR) === "read", step + ": the bar stays on Submit after an answer");
          ok(await ev(OVERFLOW) <= 0, step + ": scrolls sideways once answered");
        }
        ok(await click(".nh-flow [data-flow=all]") && await ev(`document.querySelectorAll('.nh-fs:not([hidden])').length`) === count, at + ": Read all shows every step");
        ok(await ev(OVERFLOW) <= 0, at + ": Read all scrolls sideways");
        await click(".nh-flow [data-flow=all]");
      }
    }
    /* the slider is over the picture it moves, on a phone and on a laptop */
    for (const width of [360, 1280]) {
      await view(width, false);
      await go("#topic/et-svm/lesson/slack");
      const at = await ev(`[].findIndex.call(document.querySelectorAll('.nh-fs'),function(s){return !!s.querySelector('.nh-ia')})`);
      await to(at);
      ok(await ev(`(function(){var s=${STEP},c=s.querySelector('.nh-ia-controls input').getBoundingClientRect(),p=s.querySelector('.nh-ia-pic').getBoundingClientRect();return c.height>0&&c.bottom<=p.top&&c.bottom<innerHeight-100})()`), "the slider is not over its picture at " + width);
    }
    await view(360, true);
    await go("#topic/et-svm/lesson/kkt");
    /* the small tick on a marked option is a tick: a title's highlighter once reached it by its name */
    const pick = await ev(`[].findIndex.call(document.querySelectorAll('.nh-fs'),function(s){return !!s.querySelector('.nh-q input[type=radio]')})`);
    await to(pick);
    await ev(`(function(){var s=${STEP};s.querySelector('.nh-q input[type=radio]').click();s.querySelector('[data-act=submit]').click();return true})()`);
    ok(await until(`!!${STEP}.querySelector('.nh-q .nh-mark')`, "the options are marked") && await ev(`[].every.call(${STEP}.querySelectorAll('.nh-mark'),function(m){return getComputedStyle(m).textDecorationLine==='none'})`), "a tick is underlined like a title");
    ok(await ev(`/Why your choice is wrong/.test(${STEP}.innerText)`), "a wrong choice is explained");
    await to(0);
  }

  /* ======== Upsolve: every problem on a phone, a miss explained with its shortcut, and nothing counted ======== */
  where = "upsolve";
  {
    const ONE = "document.querySelector('[data-up-q]')", UP = "NHEngine.surfaces.upsolve.pick(nhApp.manifest,nhApp.data.upsolve.problems,'','')";
    const press = sel => ev(`(function(){var e=document.querySelector(${JSON.stringify(sel)});if(e)e.click();return !!e})()`).then(drawn);
    await view(360, true);
    await open("");
    ok((await ev(LOADED)).every(n => !/upsolve/.test(n)), "Upsolve is fetched before it is opened");
    await go("#upsolve");
    ok(await until(`!!document.querySelector('[data-up-q] [data-act=submit]')`, "the first problem draws"), "no problem");
    const list = await ev(`${UP}.map(function(p){return {id:p.id,topic:p.topic,type:p.type,slip:p.type==='NUM'?p.sol.slips[0].answer:null}})`);
    ok(list.length >= 20 && await ev(`document.querySelectorAll('.nh-qmap button').length`) === list.length, "a square for every problem");
    const answers = await ev(`JSON.stringify(nhApp.store.get().ans)`);
    for (let i = 0; i < list.length; i++) {
      const at = "problem " + list[i].id;
      await press('.nh-qmap [data-at="' + i + '"]');
      ok(await ev(`/^UP-\\d\\d · Adapted from .+ · /.test((document.querySelector('.nh-up-src')||{}).textContent||'')`), at + ": no line saying where it came from");
      if (list[i].type === "NUM") await ev(`(function(){var q=${ONE},f=q.querySelector('input[type=text]');f.value=${JSON.stringify(list[i].slip || "")};f.dispatchEvent(new Event('input',{bubbles:true}));return true})()`);
      else await ev(`(${ONE}.querySelector('.nh-opt input').click(),true)`);
      await press("[data-up-q] [data-act=submit]");
      if (list[i].type === "MSQ") await press("[data-up-q] [data-act=submit]");   /* one box ticked: it asks once before it counts */
      ok(await until(`!!document.querySelector('.nh-qmap [aria-current=true][data-status]')`, at + " is marked on the strip"), at + ": not marked");
      const wrong = await ev(`${ONE}.querySelector('[data-v=incorrect],[data-v=partial]')!==null`);
      const said = await ev(`${ONE}.innerText`);
      ok(/Shortcut/.test(said), at + ": no shortcut after the answer");
      /* a multiple-select that only left a right choice out has no wrong pick to explain: it says the idea */
      ok(!wrong || /The step you missed|The idea/.test(said), at + ": a miss without the step");
      if (list[i].type === "NUM") ok(wrong && /Where .+ comes from/.test(said), at + ": the usual wrong number is not explained");
      const m = await ev(MATHS);
      ok(!m.errors.length && !m.raw, at + ": maths not drawn (" + (m.errors[0] || m.raw) + ")");
      ok(await ev(OVERFLOW) <= 0, at + " scrolls sideways at 360: " + (await ev(WIDE)).join(", "));
      if (i === 0) await shot("upsolve-answered-360-dark");
    }
    ok(await ev(`JSON.stringify(nhApp.store.get().ans)`) === answers, "an Upsolve answer is counted with the past questions");
    ok(await ev(`Object.keys(nhApp.pref('upsolve',{})).length`) === list.length, "solved and missed are kept on the device");

    /* one topic is a tab of the topic itself; one twist is picked on the page of the whole set */
    await go("#upsolve/et-svm");
    const svm = list.filter(p => p.topic === "et-svm").length;
    ok(svm > 0 && await until(`document.querySelectorAll('.nh-qmap button').length===${svm}`, "one topic"), "the topic filter");
    ok(await ev(`!!document.querySelector('.nh-tabs [data-tab=upsolve][aria-current=page]')&&!document.querySelector('[data-up=twist]')`), "a topic's problems are its Upsolve tab, with nothing to filter");
    await go("#upsolve");
    await until(`!!document.querySelector('[data-up=twist]')`, "the whole set");
    const twist = await ev(`document.querySelector('[data-up=twist] option:nth-child(2)').value`);
    await ev(`(function(){var s=document.querySelector('[data-up=twist]');s.value=${JSON.stringify(twist)};s.dispatchEvent(new Event('change',{bubbles:true}));return true})()`);
    await sleep(150);
    ok(await ev(`(function(){var n=${UP}.filter(function(p){return p.twist===${JSON.stringify(twist)}}).length;return n?document.querySelectorAll('.nh-qmap button').length===n:/No problem has this twist/.test(document.querySelector('[data-up=body]').textContent)})()`), "the twist filter");
    await ev(`(function(){var s=document.querySelector('[data-up=twist]');s.value='';s.dispatchEvent(new Event('change',{bubbles:true}));return true})()`);

    /* the way in from a topic's past questions */
    await go("#topic/et-pca/pyqs");
    ok(await click('.nh-bridge a') && await until(`location.hash==='#upsolve/et-pca'&&!!document.querySelector('[data-up-q]')`, "the bridge"), "the way in from the past questions");

    for (const [width, dark] of sweep([360, 1280], [false, true])) {
      await view(width, dark);
      await open("");
      await go("#upsolve");
      await until(`!!document.querySelector('[data-up-q] [data-act=submit]')`, "the problem draws");
      await checkPage("#upsolve", width + "px " + (dark ? "dark" : "light"), width);
      await shot("upsolve-" + width + (dark ? "-dark" : "-light"));
    }
  }

  where = "quiz 2 page";
  legacy = true;
  for (const width of [360, 1280]) {
    await view(width, false);
    await send("Page.navigate", { url: "about:blank" });
    await send("Page.navigate", { url: ORIGIN + "/mlt/index.html#endterm" });
    ok(await until(`location.pathname==='/mlt/endterm/'`, "#endterm opens the end term"), "legacy alias");
    await send("Page.navigate", { url: ORIGIN + "/mlt/index.html" });
    ok(await until(`!!document.querySelector('.ctabs a[href="endterm/"]')`, "the course opens on Quiz 2"), "no landing page before Quiz 2");
    ok(await ev(`!!document.querySelector('.ctabs a[href="endterm/"]')&&!!document.querySelector('.ctabs a[href="q1/"]')`), "the exam switcher");
    ok(await ev(OVERFLOW) <= 0, "scrolls sideways at " + width);
    await shot("quiz2-endterm-" + width);
  }

  finish();
})().catch(e => { console.error(e); process.exit(1); });
