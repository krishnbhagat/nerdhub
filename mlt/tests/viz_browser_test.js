#!/usr/bin/env node
/* Visualizer gate: every MLT topic in light and dark, at 1280 px and 360 px. For each stage it checks the six parts,
 * walks every step with Next, the slider, the arrow keys, Prev and Reset, and checks text contrast, SVG label
 * clipping and overlap, sideways scroll, console / page / KaTeX errors and 404s. Offline: only the local server.
 * Needs Google Chrome (or CHROME=/path). No npm packages.
 * Usage: node tests/viz_browser_test.js [--shots <dir>] */
"use strict";
const http = require("http"), fs = require("fs"), path = require("path"), os = require("os"), vm = require("vm"), { spawn } = require("child_process");
const ROOT = path.resolve(__dirname, "..");
const SHOTS = process.argv.includes("--shots") ? process.argv[process.argv.indexOf("--shots") + 1] : "";
const CHROME = process.env.CHROME || ["/Applications/Google Chrome.app/Contents/MacOS/Google Chrome", "/usr/bin/google-chrome", "/usr/bin/chromium"].find(p => fs.existsSync(p));
const TYPES = { ".html": "text/html", ".js": "text/javascript", ".css": "text/css", ".svg": "image/svg+xml", ".woff2": "font/woff2", ".woff": "font/woff", ".ttf": "font/ttf" };
const SYNC = /^https:\/\/(www\.gstatic\.com\/firebasejs\/|[\w-]+\.googleapis\.com\/|[\w-]+\.firebaseapp\.com\/)/;
const box = { window: {} }; vm.createContext(box);
["js/viz-data.js", "js/manifest.js"].forEach(f => vm.runInContext(fs.readFileSync(path.join(ROOT, f), "utf8"), box));
const DATA = box.window.VIZ_DATA, TOPICS = box.window.MANIFEST.topics;
const problems = []; let checks = 0, where = "start";
const fail = m => problems.push(where + ": " + m);
const ok = (c, m) => { checks++; if (!c) fail(m); };
const { turn } = require("../../tests/pace");
const sleep = ms => new Promise(r => setTimeout(r, ms));

const serve = () => new Promise(res => {
  const srv = http.createServer((req, rsp) => {
    const u = decodeURIComponent(req.url.split("?")[0]), f = (u.startsWith("/shared/") || !fs.existsSync(path.join(ROOT, u)) ? path.join(ROOT, "..", u) : path.join(ROOT, u === "/" ? "index.html" : u));
    if ((!f.startsWith(ROOT) && !f.startsWith(path.join(ROOT, "..") + path.sep)) || !fs.existsSync(f) || fs.statSync(f).isDirectory()) { problems.push(where + ": 404 " + u); rsp.writeHead(404); return rsp.end(); }
    rsp.writeHead(200, { "Content-Type": TYPES[path.extname(f)] || "application/octet-stream" }); fs.createReadStream(f).pipe(rsp);
  });
  srv.listen(0, "127.0.0.1", () => res(srv));
});
const launch = () => new Promise((res, rej) => {
  const dir = fs.mkdtempSync(path.join(os.tmpdir(), "mlt-chrome-"));
  const p = spawn(CHROME, ["--headless=new", "--remote-debugging-port=0", "--user-data-dir=" + dir, "--no-first-run", "--no-default-browser-check", "--disable-extensions", "--disable-background-networking", "--disable-component-update", "--disable-sync", "--hide-scrollbars", "about:blank"], { stdio: ["ignore", "ignore", "pipe"] });
  let buf = "";
  p.stderr.on("data", d => { buf += d; const m = buf.match(/DevTools listening on (ws:\/\/\S+)/); if (m) res({ proc: p, ws: m[1], dir }); });
  setTimeout(() => rej(new Error("chrome did not start\n" + buf)), 20000).unref();
});

/* runs in the page: static checks on one stage at its current step */
function inspect(id) {
  const out = [], v = document.querySelector('[data-viz="' + id + '"]'), q = s => v.querySelector(s);
  const svg = q(".vz-canvas svg");
  if (!svg) return ["no SVG"];
  const sr = svg.getBoundingClientRect();
  if (sr.width < 200 || sr.height < 100) out.push("SVG too small " + sr.width + "x" + sr.height);
  if (/NaN|undefined|Infinity/.test(v.innerHTML)) out.push("NaN / undefined in markup");
  if (v.querySelectorAll(".vz-tel > div").length !== 3) out.push("readings: not 3");
  const cols = new Set([...v.querySelectorAll(".vz-tel > div")].map(d => Math.round(d.getBoundingClientRect().top)));
  if (cols.size !== 1) out.push("readings are not in one row");
  if (!v.querySelectorAll(".vz-cell").length) out.push("number strip empty");
  if (!q(".vz-say").textContent) out.push("no narration");
  if (!q('input[type="range"]') || !q(".vz-count").textContent) out.push("no scrubber");
  const doc = document.documentElement;
  if (doc.scrollWidth > innerWidth + 1) out.push("page scrolls sideways: " + doc.scrollWidth);
  if (v.scrollWidth > v.clientWidth + 1) out.push("stage overflows: " + v.scrollWidth + " > " + v.clientWidth);
  const vr = v.getBoundingClientRect();
  v.querySelectorAll("*").forEach(e => { if (e.closest("svg")) return; const r = e.getBoundingClientRect(); if (r.width && (r.right > vr.right + 1 || r.left < vr.left - 1)) out.push("sticks out: " + e.className); });
  /* labels: inside the picture and not printed over each other */
  const texts = [...svg.querySelectorAll("text")].map(t => ({ s: t.textContent, r: t.getBoundingClientRect(), lab: t.classList.contains("vz-lab") }));
  texts.forEach(t => { if (t.r.left < sr.left - 1 || t.r.right > sr.right + 1 || t.r.top < sr.top - 2 || t.r.bottom > sr.bottom + 2) out.push("label clipped: " + t.s); });
  for (let i = 0; i < texts.length; i++) for (let j = i + 1; j < texts.length; j++) {
    const a = texts[i].r, b = texts[j].r, w = Math.min(a.right, b.right) - Math.max(a.left, b.left), h = Math.min(a.bottom, b.bottom) - Math.max(a.top, b.top);
    if ((texts[i].lab || texts[j].lab) && w > 2 && h > 3.5) out.push("labels overlap: '" + texts[i].s + "' / '" + texts[j].s + "'");
  }
  /* labels over data marks */
  const marks = [...svg.querySelectorAll("circle.vz-f, rect.vz-f, circle.vz-hollow")].map(m => m.getBoundingClientRect());
  texts.filter(t => t.lab).forEach(t => marks.forEach(m => { const w = Math.min(t.r.right, m.right) - Math.max(t.r.left, m.left), h = Math.min(t.r.bottom, m.bottom) - Math.max(t.r.top, m.top); if (w > 3 && h > 4) out.push("label over a point: " + t.s); }));
  /* contrast of every text in the stage against what is painted behind it */
  const cv = document.createElement("canvas").getContext("2d", { willReadFrequently: true });   // any CSS colour, oklch() too
  const rgb = s => { cv.clearRect(0, 0, 1, 1); cv.fillStyle = s; cv.fillRect(0, 0, 1, 1); const d = cv.getImageData(0, 0, 1, 1).data; return [d[0], d[1], d[2], d[3] / 255]; };
  const lum = c => { const f = x => { x /= 255; return x <= 0.03928 ? x / 12.92 : Math.pow((x + 0.055) / 1.055, 2.4); }; return 0.2126 * f(c[0]) + 0.7152 * f(c[1]) + 0.0722 * f(c[2]); };
  const bg = e => { for (; e; e = e.parentElement) { const c = rgb(getComputedStyle(e).backgroundColor); if (c && c[3] > 0.9) return c; } return [255, 255, 255, 1]; };
  [...v.querySelectorAll("*")].forEach(e => {
    const own = [...e.childNodes].some(n => n.nodeType === 3 && n.textContent.trim()); if (!own) return;
    const inSvg = !!e.closest("svg"), cs = getComputedStyle(e), fg = rgb(inSvg ? cs.fill : cs.color), back = inSvg ? bg(v) : bg(e);
    const a = lum(fg), b = lum(back), ratio = (Math.max(a, b) + 0.05) / (Math.min(a, b) + 0.05);
    if (ratio < 4.5) out.push("contrast " + ratio.toFixed(2) + " for '" + e.textContent.slice(0, 30) + "'");
  });
  return out;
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
      if (u.startsWith(ORIGIN) || u.startsWith("data:")) send("Fetch.continueRequest", { requestId: p.requestId }).catch(() => {});
      else { if (!SYNC.test(u)) fail("external request " + u); send("Fetch.failRequest", { requestId: p.requestId, errorReason: "InternetDisconnected" }).catch(() => {}); }
    }
    if (m.method === "Runtime.exceptionThrown") fail("page error " + (p.exceptionDetails.exception && p.exceptionDetails.exception.description || p.exceptionDetails.text));
    if (m.method === "Runtime.consoleAPICalled" && ["error", "warning", "assert"].includes(p.type)) fail("console." + p.type + " " + p.args.map(a => a.value || a.description).join(" "));
    if (m.method === "Log.entryAdded" && p.entry.level === "error" && !SYNC.test(p.entry.url || "")) fail("log " + p.entry.text + " " + (p.entry.url || ""));
    if (m.method === "Network.responseReceived" && p.response.status >= 400) fail(p.response.status + " " + p.response.url);
  };
  const { targetId } = await raw("Target.createTarget", { url: "about:blank" });
  S = (await raw("Target.attachToTarget", { targetId, flatten: true })).sessionId;
  await send("Fetch.enable", { patterns: [{ urlPattern: "*" }] });
  for (const m of ["Page.enable", "Runtime.enable", "Network.enable", "Log.enable"]) await send(m);
  await send("Network.setCacheDisabled", { cacheDisabled: true });
  /* this gate reads every step the moment it is shown, so it asks for no motion; tests/motion_browser_test.js covers the transitions */
  await send("Emulation.setEmulatedMedia", { features: [{ name: "prefers-reduced-motion", value: "reduce" }] });
  const ev = async expr => { const r = await send("Runtime.evaluate", { expression: expr, awaitPromise: true, returnByValue: true }); if (r.exceptionDetails) throw new Error((r.exceptionDetails.exception || {}).description + "\n in " + expr.slice(0, 200)); return r.result.value; };
  const until = async (expr, what) => { for (let i = 0; i < 150; i++) { if (await ev(expr)) return true; await sleep(60); } fail("timed out: " + what); return false; };
  const key = async k => { const vk = k === "ArrowLeft" ? 37 : 39; for (const type of ["rawKeyDown", "keyUp"]) await send("Input.dispatchKeyEvent", { type, key: k, code: k, windowsVirtualKeyCode: vk }); };
  if (SHOTS) fs.mkdirSync(SHOTS, { recursive: true });

  const tally = [];
  const MODES = [{ name: "light-1280", w: 1280, dark: false }, { name: "dark-1280", w: 1280, dark: true }, { name: "light-360", w: 360, dark: false }, { name: "dark-360", w: 360, dark: true }];
  for (const [round, mode] of MODES.entries()) {
    await send("Emulation.setDeviceMetricsOverride", { width: mode.w, height: 900, deviceScaleFactor: SHOTS ? 2 : 1, mobile: mode.w < 700 });
    let stages = 0, steps = 0; const before = problems.length;
    const topics = turn(TOPICS, round, MODES.length);
    for (const t of topics) {
      where = mode.name + " " + t.id;
      await send("Page.navigate", { url: ORIGIN + "/index.html#home" });
      await until("!!(window.VIZ && document.querySelector('#main h1'))", "site boot");
      await ev(`(function(){var b=document.getElementById("btn-theme");if((document.documentElement.getAttribute("data-theme")==="dark")!==${mode.dark})b.click();location.hash="#t-${t.id}";return true})()`);
      const mine = DATA.filter(s => s.topic === t.id);
      if (!await until(`document.querySelectorAll("#main .vz svg").length===${mine.length}`, "visualizers mounted")) continue;
      await ev("document.fonts.ready.then(()=>true)");
      ok(await ev(`document.documentElement.getAttribute("data-theme")`) === (mode.dark ? "dark" : "light"), "theme set");
      ok(!await ev(`!!document.querySelector("#main .katex-error")`), "KaTeX error");
      for (const spec of mine) {
        where = mode.name + " " + spec.id;
        const sel = `document.querySelector('[data-viz="${spec.id}"]')`, N = spec.frames.length;
        /* a lesson is one screen of the Lessons tab: show the one that holds this stage */
        await ev(`(TopicTabs.reveal(${sel}),true)`);
        const state = () => ev(`(function(){var v=${sel};return {badge:v.querySelector(".vz-badge").textContent,count:v.querySelector(".vz-count").textContent,slider:+v.querySelector("input").value,svg:v.querySelector("svg").innerHTML.replace(/vzc\\d+/g,""),say:v.querySelector(".vz-say").textContent,tel:[...v.querySelectorAll(".vz-tel dd")].map(d=>d.textContent),cells:[...v.querySelectorAll(".vz-cell b")].map(d=>d.textContent)}})()`);
        const at = async (k, how) => { const s = await state(); ok(s.badge === `Step ${k} of ${N}` && s.count === `${k} / ${N}` && s.slider === k, `${how}: expected step ${k}, got ${s.badge} / ${s.count} / ${s.slider}`); return s; };
        const click = c => ev(`(${sel}.querySelector("${c}").click(),true)`);
        ok(!await ev(`${sel}.hasAttribute("data-anchor")`), "placement anchor not found");
        ok(await ev(`${sel}.closest("section").id`) === "sec-" + spec.sec, "wrong section");
        if (spec.at.f != null) ok(await ev(`(function(){var n=${sel}.nextElementSibling;return !!n&&n.matches(".box.formula")})()`), "not directly before its formula box");
        stages++;
        const first = await at(1, "load"); let prevSvg = null;
        for (let k = 1; k <= N; k++) {
          const s = await at(k, "Next"); const fr = spec.frames[k - 1];
          ok(s.say === fr.say && s.tel.join("|") === fr.tel.map(x => x[1]).join("|") && s.cells.join("|") === fr.math.map(x => x[1]).join("|"), `step ${k}: screen differs from data`);
          if (prevSvg !== null) ok(s.svg !== prevSvg || JSON.stringify(spec.frames[k - 2].el) === JSON.stringify(fr.el), `step ${k}: canvas did not change`);
          prevSvg = s.svg;
          const found = await ev(`(${inspect})("${spec.id}")`);
          checks += 12; found.forEach(x => fail(`step ${k}: ${x}`)); steps++;
          if (SHOTS && (mode.name === "light-360" || mode.name === "dark-1280")) {
            const r = await ev(`(function(){var v=${sel};v.scrollIntoView({block:"start",behavior:"instant"});var r=v.getBoundingClientRect();return {x:r.left+scrollX,y:r.top+scrollY,width:r.width,height:r.height}})()`);
            const png = await send("Page.captureScreenshot", { format: "png", clip: Object.assign(r, { scale: 0.5 }), captureBeyondViewport: true });
            fs.writeFileSync(path.join(SHOTS, `${mode.name}--${spec.id}--${String(k).padStart(2, "0")}.png`), Buffer.from(png.data, "base64"));
          }
          if (k < N) await click(".vz-next");
        }
        await click(".vz-next"); await at(N, "Next at the end");
        await click(".vz-prev"); await at(N - 1, "Prev");
        await click(".vz-reset"); const back = await at(1, "Reset"); ok(back.svg === first.svg, "Reset restores the first picture");
        await click(".vz-prev"); await at(1, "Prev at the start");
        await ev(`(function(){var i=${sel}.querySelector("input");i.value=${N};i.dispatchEvent(new Event("input",{bubbles:true}));return true})()`); await at(N, "slider to end");
        /* a real pointer click on the slider track */
        /* lessons above can still be settling, so scroll until the slider holds still on screen */
        for (let i = 0, last = null; i < 40; i++) { const y = await ev(`(function(){var i=${sel}.querySelector("input"),r=i.getBoundingClientRect();if(r.top<120||r.bottom>innerHeight-120)i.scrollIntoView({block:"center",behavior:"instant"});return Math.round(i.getBoundingClientRect().top)})()`); if (y === last && y > 60 && y < 800) break; last = y; await sleep(120); }
        const tr = await ev(`(function(){var i=${sel}.querySelector("input"),r=i.getBoundingClientRect(),x=r.left+3,y=r.top+r.height/2,h=document.elementFromPoint(x,y);return {x:x,y:y,hit:h===i,got:h?h.tagName+"."+h.className:"nothing",h:innerHeight}})()`);
        ok(tr.hit, "slider is covered by " + tr.got + " at " + Math.round(tr.y) + " of " + tr.h);
        for (const type of ["mousePressed", "mouseReleased"]) await send("Input.dispatchMouseEvent", { type, x: tr.x, y: tr.y, button: "left", clickCount: 1 });
        await at(1, "pointer on slider");
        await ev(`(${sel}.focus({preventScroll:true}),true)`);
        await key("ArrowRight"); await at(2, "ArrowRight on stage"); await key("ArrowRight"); await at(3, "ArrowRight again");
        await key("ArrowLeft"); await at(2, "ArrowLeft on stage");
        await ev(`(${sel}.querySelector("input").focus({preventScroll:true}),true)`);
        await key("ArrowRight"); await at(3, "ArrowRight on slider moves one step"); await key("ArrowLeft"); await at(2, "ArrowLeft on slider");
        await ev(`(${sel}.querySelector(".vz-next").focus({preventScroll:true}),true)`);
        await key("ArrowRight"); await at(3, "ArrowRight on a button");
        await click(".vz-reset");
        ok(await ev(`[...${sel}.querySelectorAll(".vz-ctl button")].every(b=>b.getBoundingClientRect().height>=40)`), "buttons at least 40 px tall");
      }
      where = mode.name + " " + t.id + " (whole page)";
      ok(await ev("document.documentElement.scrollWidth<=innerWidth+1"), "page scrolls sideways: " + await ev("document.documentElement.scrollWidth"));
      /* leaving and coming back must not duplicate a stage */
      await ev(`(location.hash="#home",true)`); await sleep(150); await ev(`(location.hash="#t-${t.id}",true)`);
      await until(`document.querySelectorAll("#main .vz svg").length===${mine.length}`, "visualizers after revisit");
      ok(await ev(`document.querySelectorAll("#main .vz").length`) === mine.length, "stage count after revisit");
    }
    tally.push(`${mode.name}: ${topics.length} topics, ${stages} stages, ${steps} steps, ${problems.length - before} problems`);
  }
  ch.proc.kill(); srv.close(); try { fs.rmSync(ch.dir, { recursive: true, force: true }); } catch (e) { /* Chrome may still be closing */ }
  console.log(tally.join("\n"));
  console.log(`viz_browser_test: ${checks} checks`);
  if (problems.length) { const u = [...new Set(problems)]; console.log(u.length + " problem(s):"); u.slice(0, 150).forEach(p => console.log("  - " + p)); process.exit(1); }
  console.log("PASS"); process.exit(0);
})().catch(e => { console.error(e); process.exit(2); });
