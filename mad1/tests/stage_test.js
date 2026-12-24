#!/usr/bin/env node
/* Visualizer stages in headless Chrome, offline. Every stage, every frame, at 1280 and 360 px, light and dark:
 * synchronized parts match the data, SVG text stays inside its box and the picture, text contrast >= 4.5:1, nothing
 * overflows, the controls do not move; then motion (280 ms, instant on slider and reset, rapid clicks, clean styles,
 * reduced motion, arrow keys), and the two frontend traces proven against the browser's own cascade and event order.
 * Usage: node tests/stage_test.js [--shots DIR]     (needs Google Chrome or CHROME=/path; no npm packages) */
"use strict";
const http = require("http"), fs = require("fs"), path = require("path"), os = require("os"), { spawn } = require("child_process");
const { loadData, ROOT } = require("./load_data");
const SHOTS = process.argv.includes("--shots") ? process.argv[process.argv.indexOf("--shots") + 1] : null;
const CHROME = process.env.CHROME || ["/Applications/Google Chrome.app/Contents/MacOS/Google Chrome", "/usr/bin/google-chrome", "/usr/bin/chromium", "/usr/bin/chromium-browser"].find(p => fs.existsSync(p));
const TYPES = { ".html": "text/html", ".js": "text/javascript", ".css": "text/css", ".svg": "image/svg+xml", ".woff2": "font/woff2", ".woff": "font/woff", ".ttf": "font/ttf" };
const { sweep, turn } = require("../../tests/pace");
const sleep = ms => new Promise(r => setTimeout(r, ms));
/* the site's optional sign-in sync (js/sync.js) asks for Firebase at boot; it is blocked here and counted apart */
const SYNC_HOSTS = /^https:\/\/(www\.gstatic\.com\/firebasejs\/|[\w-]+\.googleapis\.com\/|[\w-]+\.firebaseapp\.com\/)/;
const sync = [];
const problems = [], external = [], counts = { frames: 0, motion: 0, traces: 0 };
let where = "start";
const fail = (m) => problems.push(where + ": " + m);

const { APP } = loadData();
const STAGES = [];
Object.keys(APP.topics).forEach(t => APP.topics[t].sections.forEach(s => s.core.forEach(b => { if (b.t === "stage") STAGES.push({ topic: t, sec: s.id, b }) })));
/* pictures for single past questions: the same checks, opened inside the revealed solution */
Object.keys(APP.pyqViz || {}).forEach(id => { const h = APP.pyqHome(id) || Object.keys(APP.packs).map(e => Object.values(APP.packs[e]).some(p => p.pyqs.some(q => q.id === id)) && { exam: e }).find(Boolean); STAGES.push({ pyq: h.exam + ":" + id, b: APP.pyqViz[id] }) });

class CDP {
  constructor(url) { this.id = 0; this.wait = {}; this.handlers = []; this.ws = new WebSocket(url) }
  open() { return new Promise((r, j) => { this.ws.onopen = r; this.ws.onerror = j; this.ws.onmessage = e => this.msg(JSON.parse(e.data)) }) }
  msg(m) { if (m.id && this.wait[m.id]) { const w = this.wait[m.id]; delete this.wait[m.id]; m.error ? w.j(new Error(m.error.message)) : w.r(m.result) } else this.handlers.forEach(h => h(m)) }
  send(method, params, sessionId) { const id = ++this.id; this.ws.send(JSON.stringify({ id, method, params: params || {}, sessionId })); return new Promise((r, j) => { this.wait[id] = { r, j } }) }
}

/* runs in the page: everything that must hold for the frame now shown */
function inspect(id, k) {
  const w = document.querySelector('.stg[data-stage="' + id + '"]'), b = w._frames, f = b[k], out = [];
  const T = s => w.querySelector(s).textContent, plain = s => String(s).replace(/`/g, "");
  const n = b.length;
  if (T(".stg-pill") !== "Step " + (k + 1) + " of " + n) out.push("pill " + T(".stg-pill"));
  if (T(".stg-count") !== (k + 1) + " / " + n) out.push("counter");
  if (+w.querySelector(".stg-range").value !== k + 1) out.push("slider value");
  const dd = [...w.querySelectorAll(".stg-metrics>.stg-live dd")].map(e => e.textContent);
  if (dd.length !== 3 || dd.join("|") !== f.metrics.map(m => m[1]).join("|")) out.push("telemetry " + dd);
  if (T(".stg-cap>.stg-live") !== plain(f.caption)) out.push("narration");
  const live = w.querySelector(".stg-sync>.stg-live");
  const rows = f.strip.head ? [...live.querySelectorAll("tbody tr")].map(r => [...r.cells].map(c => c.textContent).join("|")) : [...live.querySelectorAll("li")].map(e => e.textContent);
  if (rows.join("\n") !== f.strip.rows.map(r => Array.isArray(r) ? r.join("|") : r).join("\n")) out.push("strip " + rows.join(" / "));
  const marked = [...live.querySelectorAll("tbody tr, li")].map((e, i) => e.classList.contains("on") ? i : -1).filter(i => i >= 0);
  if (marked.join() !== (f.strip.mark || []).join()) out.push("strip highlight");
  const svg = w.querySelector(".stg-svg"), vb = svg.viewBox.baseVal;
  const inside = (a, r, m) => a.x >= r.x + m && a.y >= r.y + m && a.x + a.width <= r.x + r.width - m && a.y + a.height <= r.y + r.height - m;
  svg.querySelectorAll(".stg-node").forEach(g => {
    const box = g.querySelector("rect").getBBox();
    if (!inside(box, vb, 0)) out.push("box outside picture " + g.dataset.node);
    g.querySelectorAll("text").forEach(t => { if (!inside(t.getBBox(), box, 1)) out.push("clipped label in " + g.dataset.node + ": " + t.textContent + " " + Math.round(t.getBBox().width) + "/" + box.width) });
  });
  const el = svg.querySelector(".stg-el");
  if (!!el !== !!f.edge) out.push("edge presence");
  if (el) {
    if (!inside(el.getBBox(), vb, 0)) out.push("clipped edge label " + el.textContent);
    const p = svg.querySelector(".stg-active");
    if (p.getAttribute("stroke-dasharray") !== "6 4" || p.dataset.from !== f.edge.from || p.dataset.to !== f.edge.to) out.push("active edge not dashed or wrong ends");
    /* the connector must not run through a third box */
    const len = p.getTotalLength();
    for (let s = 0; s <= len; s += 3) { const q = p.getPointAtLength(s); svg.querySelectorAll(".stg-node").forEach(g => { if (g.dataset.node === f.edge.from || g.dataset.node === f.edge.to) return; const r = g.querySelector("rect").getBBox(); if (q.x > r.x && q.x < r.x + r.width && q.y > r.y && q.y < r.y + r.height) out.push("edge crosses " + g.dataset.node) }) }
  }
  /* overflow */
  if (document.documentElement.scrollWidth > innerWidth + 1) out.push("page scrolls sideways " + document.documentElement.scrollWidth);
  const outer = w.getBoundingClientRect();
  [w, ...w.querySelectorAll("*")].forEach(e => {
    if (e.closest(".stg-ghost") || e.closest("svg")) return;
    const r = e.getBoundingClientRect(); if (!r.width) return;
    if (r.right > outer.right + 0.5 || r.left < outer.left - 0.5) out.push("sticks out: " + e.tagName + "." + e.className);
    if (e.clientWidth && e.scrollWidth > e.clientWidth + 1 && e.tagName !== "INPUT") out.push("content overflows: " + e.tagName + "." + e.className + " " + e.scrollWidth + ">" + e.clientWidth);
  });
  /* contrast of every visible piece of text */
  const cv = document.createElement("canvas").getContext("2d", { willReadFrequently: true });
  const rgb = c => { cv.clearRect(0, 0, 1, 1); cv.fillStyle = c; cv.fillRect(0, 0, 1, 1); const d = cv.getImageData(0, 0, 1, 1).data; return [d[0], d[1], d[2], d[3] / 255]; };
  const lum = c => { const v = c.slice(0, 3).map(x => { x /= 255; return x <= 0.03928 ? x / 12.92 : Math.pow((x + 0.055) / 1.055, 2.4) }); return 0.2126 * v[0] + 0.7152 * v[1] + 0.0722 * v[2] };
  const bgOf = e => { for (; e; e = e.parentElement) { const c = rgb(getComputedStyle(e).backgroundColor); if (c.length === 3 || c[3] > 0.99) return c; if (c[3] > 0) throw new Error("translucent background") } return [255, 255, 255] };
  const ratio = (a, c) => { const x = lum(a), y = lum(c); return (Math.max(x, y) + 0.05) / (Math.min(x, y) + 0.05) };
  w.querySelectorAll("*").forEach(e => {
    if (e.closest(".stg-ghost") || e.closest("button:disabled")) return;
    if (![...e.childNodes].some(c => c.nodeType === 3 && c.textContent.trim())) return;
    let fg, bg;
    if (e.closest("svg")) { fg = rgb(getComputedStyle(e).fill); const g = e.closest(".stg-node"); bg = g ? rgb(getComputedStyle(g.querySelector("rect")).fill) : bgOf(w) }
    else { fg = rgb(getComputedStyle(e).color); bg = bgOf(e) }
    const c = ratio(fg, bg); if (c < 4.5) out.push("contrast " + c.toFixed(2) + " on " + e.tagName + "." + (e.className.baseVal ?? e.className) + " '" + e.textContent.slice(0, 30) + "'");
  });
  const ctl = w.querySelector(".stg-ctl").getBoundingClientRect().top - outer.top, pic = svg.getBoundingClientRect().height;
  return { out, ctl: Math.round(ctl), pic: Math.round(pic) };
}
/* runs in the page: nothing is left over from a transition */
function leftovers(id) {
  const w = document.querySelector('.stg[data-stage="' + id + '"]'), out = [];
  w.querySelectorAll(".stg-canvas *, .stg-metrics>.stg-live *").forEach(e => { if (e.hasAttribute("style")) out.push("style left on " + e.tagName + ": " + e.getAttribute("style")) });
  w.querySelectorAll(".stg-active").forEach(p => { if (p.getAttribute("stroke-dasharray") !== "6 4") out.push("dash not restored") });
  if (w.querySelector(".vz-trail")) out.push("temporary line left");
  if (w._motion.busy()) out.push("still animating");
  return out;
}

(async () => {
  if (!CHROME) { console.error("No Chrome found; set CHROME=/path/to/chrome"); process.exit(2) }
  const srv = http.createServer((req, rsp) => {
    const u = decodeURIComponent(req.url.split("?")[0]), f = (u.startsWith("/shared/") || !fs.existsSync(path.join(ROOT, u)) ? path.join(ROOT, "..", u) : path.join(ROOT, u === "/" ? "index.html" : u));
    if ((!f.startsWith(ROOT) && !f.startsWith(path.join(ROOT, "..") + path.sep)) || !fs.existsSync(f) || fs.statSync(f).isDirectory()) { rsp.writeHead(404); return rsp.end() }
    rsp.writeHead(200, { "Content-Type": TYPES[path.extname(f)] || "application/octet-stream" }); fs.createReadStream(f).pipe(rsp);
  });
  await new Promise(r => srv.listen(0, "127.0.0.1", r));
  const ORIGIN = "http://127.0.0.1:" + srv.address().port, dir = fs.mkdtempSync(path.join(os.tmpdir(), "mad1-stage-"));
  const proc = spawn(CHROME, ["--headless=new", "--remote-debugging-port=0", "--user-data-dir=" + dir, "--no-first-run", "--no-default-browser-check", "--disable-extensions", "--disable-background-networking", "--disable-component-update", "--disable-sync", "about:blank"], { stdio: ["ignore", "ignore", "pipe"] });
  const ws = await new Promise((res, rej) => { let buf = ""; proc.stderr.on("data", d => { buf += d; const m = buf.match(/DevTools listening on (ws:\/\/\S+)/); if (m) res(m[1]) }); setTimeout(() => rej(new Error("chrome did not start\n" + buf)), 20000) });
  const cdp = new CDP(ws); await cdp.open();
  const { targetId } = await cdp.send("Target.createTarget", { url: "about:blank" });
  const { sessionId: S } = await cdp.send("Target.attachToTarget", { targetId, flatten: true });
  const send = (m, p) => cdp.send(m, p, S);
  cdp.handlers.push(m => {
    if (m.sessionId !== S) return; const p = m.params || {};
    if (m.method === "Fetch.requestPaused") {
      if (p.request.url.startsWith(ORIGIN) || p.request.url.startsWith("data:")) send("Fetch.continueRequest", { requestId: p.requestId }).catch(() => {});
      else { (SYNC_HOSTS.test(p.request.url) ? sync : external).push(p.request.url); send("Fetch.failRequest", { requestId: p.requestId, errorReason: "InternetDisconnected" }).catch(() => {}) }
    }
    if (m.method === "Runtime.exceptionThrown") fail("page error " + (p.exceptionDetails.exception?.description || p.exceptionDetails.text));
    if (m.method === "Runtime.consoleAPICalled" && ["error", "warning", "assert"].includes(p.type)) fail("console." + p.type + " " + p.args.map(a => a.value || a.description).join(" "));
    if (m.method === "Log.entryAdded" && ["error", "warning"].includes(p.entry.level) && !(SYNC_HOSTS.test(p.entry.url || "") && /ERR_INTERNET_DISCONNECTED/.test(p.entry.text))) fail("log " + p.entry.text + " " + (p.entry.url || ""));
  });
  await send("Fetch.enable", { patterns: [{ urlPattern: "*" }] });
  for (const m of ["Page.enable", "Runtime.enable", "Network.enable", "Log.enable"]) await send(m);
  async function ev(expr) {
    const r = await send("Runtime.evaluate", { expression: expr, awaitPromise: true, returnByValue: true });
    if (r.exceptionDetails) throw new Error(r.exceptionDetails.exception?.description || r.exceptionDetails.text);
    return r.result.value;
  }
  const call = (fn, ...a) => ev(`(${fn.toString()})(...${JSON.stringify(a)})`);
  const q = id => `document.querySelector('.stg[data-stage="${id}"]')`;
  async function open(s) {
    await ev(`location.hash=${JSON.stringify(s.pyq ? "#pyq/" + s.pyq : "#topic/" + s.topic + "/lesson/" + s.sec)}`);
    for (let i = 0; i < 100; i++) { await sleep(60); if (s.pyq) await ev(`(()=>{const c=document.querySelector('#main .qcard[data-uid=${JSON.stringify(s.pyq)}]');if(c&&!document.documentElement.dataset.loading&&c.reveal)c.reveal();return true})()`); if (await ev(`!document.documentElement.dataset.loading&&!!${q(s.b.id)}`)) break }
    if (!(await ev(`!!${q(s.b.id)}`))) throw new Error("stage not on its lesson page: " + s.b.id);
    await ev(`document.fonts.ready.then(()=>{${q(s.b.id)}.scrollIntoView({block:"start",behavior:"instant"});return true})`);
    await sleep(150);
  }
  const slide = (id, k) => ev(`(()=>{const r=${q(id)}.querySelector(".stg-range");r.value=${k + 1};r.dispatchEvent(new Event("input",{bubbles:true}));return true})()`);
  const click = (id, c) => ev(`(${q(id)}.querySelector(".${c}").click(),${q(id)}._motion.busy())`);
  const index = id => ev(`+${q(id)}.querySelector(".stg-range").value-1`);
  /* wait for the transition to end by itself; far past 280 ms means it is stuck */
  async function settled(id) { await sleep(300); for (let i = 0; i < 40 && await ev(`${q(id)}._motion.busy()`); i++) await sleep(50) }
  async function viewport(width) { await send("Emulation.setDeviceMetricsOverride", { width, height: width < 500 ? 760 : 900, deviceScaleFactor: width < 500 ? 2 : 1, mobile: width < 500 }) }

  await viewport(1280);
  await send("Page.navigate", { url: ORIGIN + "/index.html" });
  for (let i = 0; i < 100; i++) { await sleep(100); try { if (await ev("document.documentElement.dataset.ready==='1'")) break } catch (e) {} }
  const lib = await ev(`({anime:typeof anime.animate,dur:VizMotion.duration})`);
  if (lib.anime !== "function" || lib.dur !== 280) fail("motion library " + JSON.stringify(lib));
  if (!/@version v4\.5\.0/.test(fs.readFileSync(path.join(ROOT, "vendor/anime/anime.umd.min.js"), "utf8").slice(0, 200))) fail("Anime.js is not 4.5.0");
  if (SHOTS) fs.mkdirSync(SHOTS, { recursive: true });

  /* every frame of every stage, four ways */
  for (const [width, dark] of sweep([1280, 360], [false, true])) {
    await viewport(width); await ev(`(APP.setTheme(${dark}),location.hash="#home",true)`); await sleep(100);
    for (const s of STAGES) {
      where = s.b.id + " " + width + (dark ? " dark" : " light"); await open(s);
      let first = null;
      for (let k = 0; k < s.b.frames.length; k++) {
        await slide(s.b.id, k);
        if (await ev(`${q(s.b.id)}._motion.busy()`)) fail("slider drag animated");
        const r = await call(inspect, s.b.id, k); counts.frames++;
        r.out.forEach(x => fail("frame " + (k + 1) + " " + x));
        if (!first) first = r; else if (r.ctl !== first.ctl) fail("frame " + (k + 1) + " controls moved " + first.ctl + " -> " + r.ctl);
        if (width === 360 && r.pic < 100) fail("picture too small");
      }
      if (SHOTS) {
        await slide(s.b.id, Math.min(3, s.b.frames.length - 1));
        const c = await ev(`(()=>{const r=${q(s.b.id)}.getBoundingClientRect();return {x:r.left+scrollX,y:r.top+scrollY,width:r.width,height:r.height,scale:1}})()`);
        const shot = await send("Page.captureScreenshot", { format: "png", clip: c, captureBeyondViewport: true });
        fs.writeFileSync(path.join(SHOTS, `${s.b.id}-${width}-${dark ? "dark" : "light"}.png`), Buffer.from(shot.data, "base64"));
      }
    }
  }

  /* motion */
  for (const [i, [width, dark]] of sweep([1280, 360], [false, true]).entries()) {
    await viewport(width); await ev(`(APP.setTheme(${dark}),location.hash="#home",true)`); await sleep(100);
    for (const s of turn(STAGES, i, 2)) {
      const id = s.b.id, n = s.b.frames.length; where = "motion " + id + " " + width + (dark ? " dark" : " light");
      const expect = (ok, m) => { counts.motion++; if (!ok) fail(m) };
      const clean = async m => { const l = await call(leftovers, id); expect(!l.length, m + ": " + l.slice(0, 3).join("; ")) };
      await open(s);
      /* every step animates, settles, and matches the data */
      for (let k = 1; k < n; k++) {
        /* click and read in one go, so a busy machine cannot make the sample late */
        const [busy, dash] = await ev(`(()=>{const w=${q(id)};w.querySelector(".stg-next").click();const p=w.querySelector(".stg-active");return [w._motion.busy(),p&&p.getAttribute("style")||""]})()`), f = s.b.frames[k];
        if (f.edge) { expect(busy, "step " + (k + 1) + " did not animate"); expect(/stroke-dasharray/.test(dash), "edge is not drawn in during step " + (k + 1)) }
        else counts.motion += 2;
        await settled(id); await clean("after step " + (k + 1));
        const r = await call(inspect, id, k); r.out.forEach(x => fail("after motion, frame " + (k + 1) + " " + x));
      }
      expect(await ev(`${q(id)}.querySelector(".stg-next").disabled`), "Next enabled on the last step");
      expect(!(await click(id, "stg-reset")) && (await index(id)) === 0, "Reset does not snap to step 1");
      await clean("after reset");
      /* slider during a running transition */
      await click(id, "stg-next"); await slide(id, n - 1);
      expect(!(await ev(`${q(id)}._motion.busy()`)), "slider did not stop the running transition"); await clean("after slider");
      /* back button */
      await click(id, "stg-prev"); await settled(id); expect((await index(id)) === n - 2, "< did not go back"); await clean("after back");
      /* rapid clicks */
      await click(id, "stg-reset");
      await ev(`(()=>{const b=${q(id)}.querySelector(".stg-next");for(let i=0;i<${n + 5};i++)b.click();return true})()`);
      await settled(id); expect((await index(id)) === n - 1, "rapid clicks ended on the wrong step"); await clean("after rapid clicks");
      await ev(`(()=>{const w=${q(id)};for(let i=0;i<40;i++)w.querySelector(i%3?".stg-prev":".stg-next").click();return true})()`);
      await settled(id); await clean("after back-and-forth clicks"); (await call(inspect, id, await index(id))).out.forEach(x => fail("after rapid clicks " + x));
      /* arrow keys, on the stage and on the slider */
      for (const target of ["", ".stg-range"]) {
        await click(id, "stg-reset");
        await ev(`(${q(id)}${target ? `.querySelector("${target}")` : ""}.focus(),true)`);
        for (const [key, code, want] of [["ArrowRight", 39, 1], ["ArrowRight", 39, 2], ["ArrowLeft", 37, 1]]) {
          await send("Input.dispatchKeyEvent", { type: "keyDown", key, code: key, windowsVirtualKeyCode: code });
          await send("Input.dispatchKeyEvent", { type: "keyUp", key, code: key, windowsVirtualKeyCode: code });
          await sleep(30);
          expect((await index(id)) === Math.min(want, n - 1), key + " on " + (target || "stage") + " gave step " + ((await index(id)) + 1));
        }
        await settled(id); await clean("after keys");
      }
    }
  }

  /* reduced motion */
  await send("Emulation.setEmulatedMedia", { features: [{ name: "prefers-reduced-motion", value: "reduce" }] });
  await ev(`(location.hash="#home",true)`); await sleep(100);
  for (const s of STAGES) {
    where = "reduced motion " + s.b.id; await open(s);
    for (let k = 1; k < s.b.frames.length; k++) {
      counts.motion++; if (await click(s.b.id, "stg-next")) fail("animated at step " + (k + 1));
      (await call(leftovers, s.b.id)).forEach(fail);
    }
  }
  await send("Emulation.setEmulatedMedia", { features: [] });

  /* frontend traces against the browser itself */
  where = "cascade trace";
  const st = id => STAGES.find(s => s.b.id === id).b;
  const cascade = await ev(`(()=>{const f=document.createElement("iframe");document.body.appendChild(f);const d=f.contentDocument;
    const add=[["p","gray"],[".tip","green"],["p","orange"],[".warn","purple"],["#note","blue"],null,[".tip","teal !important"]];
    const out=[];for(let k=0;k<add.length;k++){
      const use=skip=>{d.head.innerHTML="";d.body.innerHTML='<p id="note" class="tip warn">Water daily</p>';let css="";add.slice(0,k+1).forEach((r,i)=>{if(i===skip)return;if(!r){d.querySelector("p").setAttribute("style","color: red");return}css+=r[0]+" { color: "+r[1]+" }\\n"});const s=d.createElement("style");s.textContent=css;d.head.appendChild(s);return f.contentWindow.getComputedStyle(d.querySelector("p")).color};
      const got=use(-1),names={};["gray","green","orange","purple","blue","red","teal"].forEach(c=>{const x=d.createElement("i");x.style.color=c;d.body.appendChild(x);names[f.contentWindow.getComputedStyle(x).color]=c});
      /* the winner is the one declaration whose removal changes the colour */
      const winners=[];for(let i=0;i<=k;i++)if(use(i)!==got)winners.push(add[i]?add[i][0]:"inline");
      out.push({colour:names[got],winners})}
    f.remove();return out})()`);
  const spec = r => r === "style attribute" ? "inline" : [/#/, /\./, /^[a-z]/].map(x => x.test(r.split(" ")[0]) ? 1 : 0).join(",");
  const known = { "p|gray": 1, "p|orange": 1, ".tip|green": 1, ".warn|purple": 1, "#note|blue": 1, "style attribute|red": 1, ".tip !important|teal": 1 };
  st("fe-cascade").frames.forEach((f, k) => {
    const r = cascade[k], m = f.metrics.map(x => x[1]), eq = (a, b, what) => { counts.traces++; if (a !== b) fail("frame " + (k + 1) + " " + what + ": stage says " + a + ", browser says " + b) };
    eq(m[0], r.colour, "colour");
    if (r.winners.length) eq(m[1], r.winners[r.winners.length - 1], "winner"); else fail("frame " + (k + 1) + " no single winner");
    eq(f.set.paint[0], r.colour, "painted box");
    f.strip.rows.forEach(row => { counts.traces++; if (!known[row[0] + "|" + row[2]]) fail("unknown rule row " + row); if (row[0] !== ".tip !important" && row[1] !== spec(row[0])) fail("specificity of " + row[0] + " shown as " + row[1]) });
    eq(f.strip.rows[f.strip.mark[0]][2], r.colour, "highlighted row");
  });
  where = "event trace";
  const events = await ev(`(()=>{const f=document.createElement("iframe");document.body.appendChild(f);const d=f.contentDocument;
    d.body.innerHTML='<div id="shed"><ul id="tools"><li><button id="hose">Water</button></li></ul></div>';
    let log=[],stop=false;const on=(id,cap)=>d.getElementById(id).addEventListener("click",e=>{const phase=["","capture","target","bubble"][e.eventPhase];log.push({row:e.currentTarget.id+" "+phase+", target "+e.target.id,phase,cur:e.currentTarget.id});if(stop&&id==="hose")e.stopPropagation()},cap);
    on("shed",true);on("shed",false);on("tools",false);on("hose",false);d.getElementById("hose").click();const one=log;log=[];stop=true;d.getElementById("hose").click();f.remove();return {one,two:log}})()`);
  st("fe-events").frames.forEach((f, k) => {
    const log = k === 5 ? events.two : events.one.slice(0, k), last = log[log.length - 1];
    const want = [last ? last.phase : "none", last ? last.cur : "none", String(log.length)];
    counts.traces += 2;
    if (f.metrics.map(m => m[1]).join() !== want.join()) fail("frame " + (k + 1) + " telemetry " + f.metrics.map(m => m[1]) + " but browser " + want);
    if (f.strip.rows.join("|") !== log.map(x => x.row).join("|")) fail("frame " + (k + 1) + " log differs: " + log.map(x => x.row).join("|"));
  });

  proc.kill(); srv.close();
  where = "offline"; external.forEach(u => fail("external request " + u));
  const uniq = [...new Set(problems)];
  console.log(`stage_test: ${STAGES.length} stages; ${counts.frames} frame renders checked (1280/360 px, light/dark); ${counts.motion} motion checks; ${counts.traces} browser trace comparisons; ${external.length} external requests (plus ${sync.length} blocked requests of the optional Firebase sync)`);
  if (uniq.length) { console.log(uniq.length + " problem(s):"); uniq.slice(0, 60).forEach(p => console.log("  - " + p)); process.exit(1) }
  console.log("PASS"); process.exit(0);
})().catch(e => { console.error(where, e); process.exit(2) });
