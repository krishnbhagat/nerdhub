#!/usr/bin/env node
/* Step-transition gate for both visualizer players (pdsa and mlt), in light and dark at 1280 px and 360 px.
 * Every stage is first read at each step with the slider (instant, so this is the true final picture). Then Next,
 * Prev, Reset and the arrow keys, slow and rapid, must glide and settle on exactly those pictures with no leftover
 * style, trace or half-way coordinate. Slider moves and reduced motion must not animate at all. No console or page
 * errors, no 404s, and no request leaves the local server (the optional cloud sync is blocked, as when offline).
 * Needs Node 22+ and Google Chrome (or CHROME=/path). No npm packages.
 * Each pass (a site, a theme, a width, motion on or off) mostly waits for transitions, so several run at once, each in a Chrome of its
 * own: twelve take about a quarter of an hour on eight cores, and most of an hour one after another.
 * Usage: node tests/motion_browser_test.js [pdsa|mlt] [--pass <0-5>] [--shots <dir>]      --pass runs one of a site's six passes in this process */
"use strict";
const http = require("http"), fs = require("fs"), path = require("path"), os = require("os"), { spawn } = require("child_process");
const HUB = path.resolve(__dirname, "..", "..");
const SHOTS = process.argv.includes("--shots") ? process.argv[process.argv.indexOf("--shots") + 1] : "";
const SITES = ["pdsa", "mlt"].filter(s => !["pdsa", "mlt"].includes(process.argv[2]) || process.argv[2] === s);
const PASS = process.argv.includes("--pass") ? +process.argv[process.argv.indexOf("--pass") + 1] : null, PASSES = 6;
/* half the cores, so that a picture still settles in time */
const AT_ONCE = Math.max(1, Math.min(6, Math.floor(os.cpus().length / 2)));
const CHROME = process.env.CHROME || ["/Applications/Google Chrome.app/Contents/MacOS/Google Chrome", "/usr/bin/google-chrome", "/usr/bin/chromium"].find(p => fs.existsSync(p));
const TYPES = { ".html": "text/html", ".js": "text/javascript", ".css": "text/css", ".svg": "image/svg+xml", ".woff2": "font/woff2", ".woff": "font/woff", ".ttf": "font/ttf" };
const SYNC = /^https:\/\/(www\.gstatic\.com\/firebasejs\/|[\w-]+\.googleapis\.com\/|[\w-]+\.firebaseapp\.com\/)/;
const MLT_TOPICS = ["linear-regression", "ridge-lasso-map", "kernel-regression", "knn", "decision-trees", "naive-bayes", "cross-validation", "legacy"];
let chrome = null;
const problems = []; let checks = 0, where = "start", external = 0, blockedSync = 0;
const fail = m => problems.push(where + ": " + m);
const ok = (c, m) => { checks++; if (!c) fail(m); };
const { FAST, turn } = require("../../tests/pace");
const { tmpDir } = require("../../tests/tmp.js");
const sleep = ms => new Promise(r => setTimeout(r, ms));

const serve = root => new Promise(res => {
  const srv = http.createServer((req, rsp) => {
    const u = decodeURIComponent(req.url.split("?")[0]), f = (u.startsWith("/shared/") || !fs.existsSync(path.join(root, u)) ? path.join(root, "..", u) : path.join(root, u === "/" ? "index.html" : u));
    if ((!f.startsWith(root) && !f.startsWith(path.join(root, "..") + path.sep)) || !fs.existsSync(f) || fs.statSync(f).isDirectory()) { problems.push(where + ": 404 " + u); rsp.writeHead(404); return rsp.end(); }
    rsp.writeHead(200, { "Content-Type": TYPES[path.extname(f)] || "application/octet-stream" }); fs.createReadStream(f).pipe(rsp);
  });
  srv.listen(0, "127.0.0.1", () => res(srv));
});
const launch = () => new Promise((res, rej) => {
  const dir = tmpDir("motion-chrome-");
  const p = spawn(CHROME, ["--headless=new", "--remote-debugging-port=0", "--user-data-dir=" + dir, "--no-first-run", "--no-default-browser-check", "--disable-extensions", "--disable-background-networking", "--disable-component-update", "--disable-sync", "--hide-scrollbars", "--disable-background-timer-throttling", "--disable-renderer-backgrounding", "about:blank"], { stdio: ["ignore", "ignore", "pipe"] });
  let buf = "";
  p.stderr.on("data", d => { buf += d; const m = buf.match(/DevTools listening on (ws:\/\/\S+)/); if (m) res({ proc: p, ws: m[1], dir }); });
  setTimeout(() => rej(new Error("chrome did not start\n" + buf)), 20000).unref();
});

/* runs in the page */
async function drive(site, reduced) {
  const sleep = ms => new Promise(r => setTimeout(r, ms)), bad = [], st = { stages: 0, steps: 0, moved: 0 };
  const norm = h => h.replace(/(vzm|vzc)\d+/g, "$1");
  /* wait for the end of a transition rather than a fixed time, and fail if it takes far too long */
  const frame = () => new Promise(r => requestAnimationFrame(() => r()));
  let hosts;
  if (site === "pdsa") {
    const specs = [];
    (function walk(o, d) { if (!o || typeof o !== "object" || d > 9) return; if (Array.isArray(o.frames) && o.frames[0] && o.frames[0].fig) { specs.push(o); return; } for (const k in o) walk(o[k], d + 1); })([PDSA.topics, PDSA.pyqViz], 0);
    const m = document.querySelector("main") || document.body; m.innerHTML = "";
    hosts = specs.map(s => { const e = PDSA.block(Object.assign({ t: "frames" }, s)); m.appendChild(e); return e; });
  } else hosts = [...document.querySelectorAll("#main .vz")];
  for (const v of hosts) {
    const q = c => v.querySelector(c), cv = q(".vz-canvas"), r = q("input[type=range]"), N = +r.max, name = q(".vz-head b, .vz-title").textContent;
    const scrub = k => { r.value = k; r.dispatchEvent(new Event("input", { bubbles: true })); };
    const leftovers = () => [...v.querySelectorAll(".vz-items>span[style], .vz-cells>*[style], .vz-trail")].map(e => e.getAttribute("class") + " style=" + JSON.stringify(e.getAttribute("style")));
    const want = [];
    v.scrollIntoView({ block: "center", behavior: "instant" });
    for (let k = 1; k <= N; k++) { scrub(k); want.push(norm(cv.innerHTML)); const l = leftovers(); if (l.length) bad.push(name + ": slider step " + k + " left " + l[0]); }
    scrub(1); st.stages++;
    const settled = (k, how) => norm(cv.innerHTML) === want[k - 1] && !leftovers().length;
    const settle = async (k, how) => {
      const t0 = performance.now();
      while (!settled(k) && performance.now() - t0 < 1500) await sleep(30);
      st.steps++;
      if (norm(cv.innerHTML) !== want[k - 1]) bad.push(name + " step " + k + ": picture not settled after " + how);
      const l = leftovers(); if (l.length) bad.push(name + " step " + k + ": after " + how + " left " + l[0]);
      const took = performance.now() - t0; if (took > 900) bad.push(name + " step " + k + ": " + how + " took " + Math.round(took) + " ms");
    };
    const moving = k => norm(cv.innerHTML) !== want[k - 1];
    for (let k = 2; k <= N; k++) {
      q(".vz-next").click(); if (moving(k)) st.moved++;
      if (k <= 4) { await frame(); await sleep(90); if (/NaN|Infinity|undefined/.test(cv.innerHTML)) bad.push(name + ": NaN half way to " + k); }
      await settle(k, "Next");
      if (k >= 6) break;
    }
    scrub(N); q(".vz-prev").click(); await settle(N - 1, "Prev");
    scrub(1); for (let k = 2; k <= N; k++) { q(".vz-next").click(); if (k % 3 === 0) await sleep(35); } await settle(N, "rapid Next");
    for (let k = N - 1; k >= 1; k--) q(".vz-prev").click(); await settle(1, "rapid Prev");
    for (let k = 2; k <= N; k++) v.dispatchEvent(new KeyboardEvent("keydown", { key: "ArrowRight", bubbles: true })); await settle(N, "rapid arrow keys");
    q(".vz-reset").click(); await settle(1, "Reset");
    /* the slider cuts a running transition short, at once */
    q(".vz-next").click(); scrub(N); if (!settled(N)) bad.push(name + ": scrub during a transition did not snap: " + (leftovers()[0] || "picture differs"));
    for (let k = 1; k <= N; k++) { scrub(k); if (moving(k)) { bad.push(name + ": slider animated at step " + k); break; } }
    if (v.scrollWidth > v.clientWidth + 1) bad.push(name + ": stage overflows");
    if (reduced) { scrub(1); q(".vz-next").click(); if (!settled(2)) bad.push(name + ": moved with reduced motion"); }
  }
  if (document.documentElement.scrollWidth > innerWidth + 1) bad.push("page scrolls sideways");
  return { bad, st };
}

/* every pass of every site, a few at a time: what each one said comes out whole, and one that fails or crashes fails the run */
async function everyPass() {
  const todo = SITES.flatMap(site => Array.from({ length: PASSES }, (_, i) => [site, i])).filter(([site, i]) => !FAST || site === "mlt" || ![1, 2].includes(i)), failed = [], running = new Set();
  const stop = () => { for (const p of running) p.kill("SIGTERM"); };
  process.on("exit", stop);
  for (const sig of ["SIGINT", "SIGTERM"]) process.on(sig, () => process.exit(130));
  await Promise.all(Array.from({ length: AT_ONCE }, async () => {
    for (let next; (next = todo.shift());) {
      const [site, i] = next;
      const { code, out } = await new Promise(res => {
        const p = spawn(process.execPath, [__filename, site, "--pass", String(i), ...(SHOTS ? ["--shots", SHOTS] : [])], { stdio: ["ignore", "pipe", "pipe"] });
        let out = ""; running.add(p);
        p.stdout.on("data", d => { out += d; }); p.stderr.on("data", d => { out += d; });
        p.on("close", code => { running.delete(p); res({ code, out }); });
      });
      console.log(out.trimEnd());
      if (code !== 0) failed.push(site + " pass " + i);
    }
  }));
  console.log(failed.length ? "motion_browser_test: FAILED: " + failed.join(", ") : `motion_browser_test: all ${todo.length} passes PASS`);
  process.exit(failed.length ? 1 : 0);
}

if (PASS === null) everyPass(); else (async () => {
  if (!CHROME) { console.error("No Chrome found; set CHROME=/path/to/chrome"); process.exit(2); }
  /* stopped by the run that started it: its Chrome goes with it */
  process.on("exit", () => { if (chrome) chrome.proc.kill("SIGKILL"); });
  for (const sig of ["SIGINT", "SIGTERM"]) process.on(sig, () => process.exit(130));
  const ch = chrome = await launch(), ws = new WebSocket(ch.ws); const wait = {}; let id = 0, S, ORIGIN = "";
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
      else { if (SYNC.test(u)) blockedSync++; else { external++; fail("external request " + u); } send("Fetch.failRequest", { requestId: p.requestId, errorReason: "InternetDisconnected" }).catch(() => {}); }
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
  const ev = async expr => { const r = await send("Runtime.evaluate", { expression: expr, awaitPromise: true, returnByValue: true }); if (r.exceptionDetails) throw new Error((r.exceptionDetails.exception || {}).description + "\n in " + expr.slice(0, 200)); return r.result.value; };
  const until = async (expr, what) => { for (let i = 0; i < 150; i++) { if (await ev(expr)) return true; await sleep(60); } fail("timed out: " + what); return false; };
  if (SHOTS) fs.mkdirSync(SHOTS, { recursive: true });

  for (const site of SITES) {
    const srv = await serve(path.join(HUB, site)); ORIGIN = "http://127.0.0.1:" + srv.address().port;
    const topics = site === "mlt" ? MLT_TOPICS : ["all"];
    const modes = [["light-1280", 1280, false], ["dark-1280", 1280, true], ["light-360", 360, false], ["dark-360", 360, true]].map(m => [...m, false])
      .concat([["dark-1280", 1280, true, true], ["light-360", 360, false, true]]);
    if (modes.length !== PASSES || !modes[PASS]) throw new Error("there is no pass " + PASS);
    for (const [label, w, dark, reduced] of [modes[PASS]]) {
      await send("Emulation.setDeviceMetricsOverride", { width: w, height: 900, deviceScaleFactor: 1, mobile: w < 700 });
      await send("Emulation.setEmulatedMedia", { features: [{ name: "prefers-reduced-motion", value: reduced ? "reduce" : "no-preference" }] });
      const total = { stages: 0, steps: 0, moved: 0 }, before = problems.length;
      for (const t of topics.length > 1 ? turn(topics, PASS, reduced ? 2 : 4) : topics) {
        where = [site, label, reduced ? "reduced" : "motion", t].join(" ");
        console.log("  " + where + " ...");   /* progress: a hang shows which topic it stuck on */
        await send("Page.navigate", { url: ORIGIN + "/index.html?" + label + reduced + t + "#home" });
        if (!await until("!!(window.VizMotion && window.anime && document.readyState === 'complete' && document.querySelector('main h1, main h2'))", "boot")) continue;
        await ev(`(document.documentElement.setAttribute("data-theme", "${dark ? "dark" : "light"}"), true)`);
        if (site === "mlt") {
          await ev(`(location.hash = "#t-${t}", true)`); await until("document.querySelectorAll('#main .pyq').length > 0", "topic");
          /* lesson stages plus every past-question solution stage */
          await ev(`([...document.querySelectorAll("#main .pyq")].forEach(c => { c.querySelector(".pb").hidden = false; const b = [...c.querySelectorAll("button")].find(b => b.textContent === "I give up, show me"); b && b.click(); }), true)`);
          await sleep(300);
        }
        await send("Page.bringToFront");
        const r = await ev(`(${drive})("${site}", ${reduced})`);
        r.bad.forEach(fail); for (const k in total) total[k] += r.st[k];
        ok(r.st.stages > 0, "no stage found");
        if (SHOTS && !reduced && (t === "all" || t === "linear-regression")) {
          const pick = site === "pdsa" ? [["heap", /delete_min on/], ["tree", /LR rotation/], ["graph", /Dijkstra on a small graph/]] : [["gd", /./, 1], ["projection", /./, 0]];
          for (const [tag, re, index] of pick) {
            const sel = `[...document.querySelectorAll("#main .vz, main .vz")]` + (index === undefined ? `.find(e => ${re}.test(e.querySelector(".vz-head b, .vz-title").textContent))` : `[${index}]`);
            await ev(`(function(){var v=${sel},r=v.querySelector("input");r.value=2;r.dispatchEvent(new Event("input",{bubbles:true}));v.querySelector(".vz-canvas").scrollIntoView({block:"center",behavior:"instant"});return true})()`);
            await sleep(250);
            await ev(`(${sel}.querySelector(".vz-next").click(), true)`);
            for (const [moment, ms] of [["mid", 40], ["post", 700]]) {
              await sleep(ms);
              const png = await send("Page.captureScreenshot", { format: "png" });
              fs.writeFileSync(path.join(SHOTS, `${site}-${label}-${tag}-${moment}.png`), Buffer.from(png.data, "base64"));
            }
          }
        }
      }
      console.log(`${site} ${label} ${reduced ? "reduced motion" : "motion"}: ${total.stages} stages, ${total.steps} settle checks, ${total.moved} transitions seen, ${problems.length - before} problems`);
      checks += total.steps;
      ok(reduced ? total.moved === 0 : total.moved > 0, reduced ? "moved in reduced motion " + total.moved + " times" : "nothing animated");
    }
    srv.close();
  }
  ch.proc.kill(); try { fs.rmSync(ch.dir, { recursive: true, force: true }); } catch (e) { /* Chrome may still be closing */ }
  console.log(`external requests: ${external} (optional cloud sync requests blocked: ${blockedSync})`);
  console.log(`motion_browser_test: ${checks} checks`);
  if (problems.length) { const u = [...new Set(problems)]; console.log(u.length + " problem(s):"); u.slice(0, 60).forEach(p => console.log("  - " + p)); process.exit(1); }
  console.log("PASS"); process.exit(0);
})().catch(e => {
  console.error("motion_browser_test crashed at: " + where);
  console.error(e);
  /* a throw skips ch.proc.kill() above, which would leave headless Chrome running */
  try { if (chrome) chrome.proc.kill("SIGKILL"); if (chrome) fs.rmSync(chrome.dir, { recursive: true, force: true }); } catch (_) { /* already gone */ }
  process.exit(2);
});
