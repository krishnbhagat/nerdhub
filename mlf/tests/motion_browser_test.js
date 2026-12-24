#!/usr/bin/env node
/* Visualizer stage and step-transition gate for MLF, in light and dark at 1280 px and 360 px, plus reduced motion.
 * Every stage is first read at each step with the slider (instant, so this is the true final picture): all six parts
 * present, no overlapping or clipped SVG label, text contrast at least 4.5:1, nothing wider than the stage, narration
 * at most two lines on a desktop. Then Next, Prev, Reset and the arrow keys, slow and rapid, must glide and settle on
 * exactly those pictures with no leftover style, trace or half-way coordinate. Slider moves and reduced motion must not
 * animate. No console, page or KaTeX errors, no 404s, and no request leaves the local server (the optional cloud sync
 * is blocked, as when offline). Needs Node 22+ and Google Chrome (or CHROME=/path). No npm packages.
 * Usage: node tests/motion_browser_test.js [--shots <dir>] */
"use strict";
const http = require("http"), fs = require("fs"), path = require("path"), os = require("os"), { spawn } = require("child_process");
const ROOT = path.resolve(__dirname, "..");
const SHOTS = process.argv.includes("--shots") ? process.argv[process.argv.indexOf("--shots") + 1] : "";
const CHROME = process.env.CHROME || ["/Applications/Google Chrome.app/Contents/MacOS/Google Chrome", "/usr/bin/google-chrome", "/usr/bin/chromium"].find(p => fs.existsSync(p));
const TYPES = { ".html": "text/html", ".js": "text/javascript", ".css": "text/css", ".svg": "image/svg+xml", ".woff2": "font/woff2", ".woff": "font/woff", ".ttf": "font/ttf" };
const SYNC = /^https:\/\/(www\.gstatic\.com\/firebasejs\/|[\w-]+\.googleapis\.com\/|[\w-]+\.firebaseapp\.com\/)/;
const TOPICS = ["eigen-diagonalization", "complex-matrices", "quadratic-forms", "svd", "pca", "optimization"];
/* a lesson is one screen, so each visualizer is opened on its own lesson page */
const VIZ = (() => { const w = {}; new Function("window", fs.readFileSync(path.join(__dirname, "..", "js", "data", "viz.js"), "utf8"))(w); return w.VIZ_DATA; })();
const PAGES = [...new Set(VIZ.map(v => v.topic + "/lesson/" + v.sec))].map(r => ({ route: r, n: VIZ.filter(v => v.topic + "/lesson/" + v.sec === r).length }));
const problems = []; let checks = 0, where = "start", external = 0, blockedSync = 0;
const fail = m => problems.push(where + ": " + m);
const ok = (c, m) => { checks++; if (!c) fail(m); };
const { turn } = require("../../tests/pace");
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
  const dir = fs.mkdtempSync(path.join(os.tmpdir(), "motion-chrome-"));
  const p = spawn(CHROME, ["--headless=new", "--remote-debugging-port=0", "--user-data-dir=" + dir, "--no-first-run", "--no-default-browser-check", "--disable-extensions", "--disable-background-networking", "--disable-component-update", "--disable-sync", "--hide-scrollbars", "--disable-background-timer-throttling", "--disable-renderer-backgrounding", "about:blank"], { stdio: ["ignore", "ignore", "pipe"] });
  let buf = "";
  p.stderr.on("data", d => { buf += d; const m = buf.match(/DevTools listening on (ws:\/\/\S+)/); if (m) res({ proc: p, ws: m[1], dir }); });
  setTimeout(() => rej(new Error("chrome did not start\n" + buf)), 20000).unref();
});

/* runs in the page */
async function drive(reduced, wide) {
  const sleep = ms => new Promise(r => setTimeout(r, ms)), bad = [], st = { stages: 0, steps: 0, moved: 0, labels: 0, contrast: 0 };
  const norm = h => h.replace(/(vzm|vzc)\d+/g, "$1");
  /* wait for the end of a transition rather than a fixed time, and fail if it takes far too long */
  const frame = () => new Promise(r => requestAnimationFrame(() => r()));
  const hosts = [...document.querySelectorAll("#main .vz")];
  /* contrast of an element's text colour against the first solid background behind it */
  const canvas = document.createElement("canvas").getContext("2d", { willReadFrequently: true });
  const rgba = c => { canvas.clearRect(0, 0, 1, 1); canvas.fillStyle = c; canvas.fillRect(0, 0, 1, 1); const d = canvas.getImageData(0, 0, 1, 1).data; return [d[0], d[1], d[2], d[3] / 255]; };
  const lum = c => { const f = v => { v /= 255; return v <= .03928 ? v / 12.92 : Math.pow((v + .055) / 1.055, 2.4); }; return .2126 * f(c[0]) + .7152 * f(c[1]) + .0722 * f(c[2]); };
  const ratio = (a, b) => { const x = lum(a), y = lum(b); return (Math.max(x, y) + .05) / (Math.min(x, y) + .05); };
  const behind = e => { for (; e; e = e.parentElement) { const c = rgba(getComputedStyle(e).backgroundColor); if (c[3] > .99) return c; } return rgba(getComputedStyle(document.body).backgroundColor); };
  const inspect = (v, at) => {
    for (const part of [".vz-badge", ".vz-canvas svg", ".vz-tel", ".vz-say", ".vz-cells .vz-cell", "input[type=range]", ".vz-prev", ".vz-next", ".vz-reset"]) if (!v.querySelector(part)) bad.push(at + ": missing " + part);
    if (v.querySelectorAll(".vz-tel>div").length !== 3) bad.push(at + ": telemetry is not 3 columns");
    const cols = getComputedStyle(v.querySelector(".vz-tel")).gridTemplateColumns.split(" ").length; if (cols !== 3) bad.push(at + ": telemetry shows " + cols + " columns");
    if (!/^Step \d+ of \d+$/.test(v.querySelector(".vz-badge").textContent)) bad.push(at + ": badge " + v.querySelector(".vz-badge").textContent);
    const pill = v.querySelector(".vz-badge").getBoundingClientRect(), box = v.getBoundingClientRect(); if (pill.left - box.left > 24 || pill.top - box.top > 24) bad.push(at + ": step pill is not top left");
    const svg = v.querySelector("svg"), vb = svg.viewBox.baseVal;
    const labs = [...svg.querySelectorAll("text")].map(t => ({ s: t.textContent, b: t.getBBox() }));
    st.labels += labs.length;
    labs.forEach((a, i) => {
      const A = a.b; if (A.x < -.5 || A.y < -.5 || A.x + A.width > vb.width + .5 || A.y + A.height > vb.height + .5) bad.push(at + ": label clipped \"" + a.s + "\"");
      labs.slice(i + 1).forEach(c => { const B = c.b, w = Math.min(A.x + A.width, B.x + B.width) - Math.max(A.x, B.x), h = Math.min(A.y + A.height, B.y + B.height) - Math.max(A.y, B.y);
        /* text boxes include line spacing, so a hair of vertical overlap is not a collision */
        if (w > .5 && h > 2) bad.push(at + ": labels overlap \"" + a.s + "\" / \"" + c.s + "\" (" + w.toFixed(1) + " x " + h.toFixed(1) + ")"); });
    });
    /* point markers must not sit under a label */
    const dots = [...svg.querySelectorAll("circle.vz-f, rect.vz-f")].map(e => { const b = e.getBBox(); return [b.x + b.width / 2, b.y + b.height / 2]; });
    labs.forEach(a => dots.forEach(d => { const A = a.b; if (d[0] > A.x + 1 && d[0] < A.x + A.width - 1 && d[1] > A.y + 2.5 && d[1] < A.y + A.height - 2.5) bad.push(at + ": label \"" + a.s + "\" covers a point"); }));
    v.querySelectorAll("*").forEach(e => {
      const own = [...e.childNodes].some(n => n.nodeType === 3 && n.textContent.trim()); if (!own) return;
      const cs = getComputedStyle(e), svgText = e.namespaceURI.endsWith("svg"), fg = rgba(svgText ? cs.fill : cs.color), bg = behind(svgText ? v : e), c = ratio(fg, bg);
      st.contrast++; if (c < 4.5) bad.push(at + ": contrast " + c.toFixed(2) + " on \"" + e.textContent.slice(0, 30) + "\"");
    });
    if (v.scrollWidth > v.clientWidth + 1) bad.push(at + ": stage overflows");
    const edge = v.getBoundingClientRect(); v.querySelectorAll("*").forEach(e => { if (e.closest("svg")) return; const r = e.getBoundingClientRect(); if (r.width && (r.right > edge.right + 1 || r.left < edge.left - 1)) bad.push(at + ": " + e.className + " sticks out of the stage"); });
    if (wide) { const p = v.querySelector(".vz-say"), n = Math.round(p.scrollHeight / parseFloat(getComputedStyle(p).lineHeight)); if (n > 2) bad.push(at + ": narration takes " + n + " lines"); }
    if (document.querySelector("#main .katex-error")) bad.push(at + ": KaTeX error");
  };
  for (const v of hosts) {
    const q = c => v.querySelector(c), cv = q(".vz-canvas"), r = q("input[type=range]"), N = +r.max, name = q(".vz-title").textContent;
    const scrub = k => { r.value = k; r.dispatchEvent(new Event("input", { bubbles: true })); };
    const leftovers = () => [...v.querySelectorAll("svg [style], .vz-cells>*[style], .vz-trail")].map(e => e.getAttribute("class") + " style=" + JSON.stringify(e.getAttribute("style")));
    const want = [];
    v.scrollIntoView({ block: "center", behavior: "instant" });
    for (let k = 1; k <= N; k++) { scrub(k); want.push(norm(cv.innerHTML)); const l = leftovers(); if (l.length) bad.push(name + ": slider step " + k + " left " + l[0]); inspect(v, name + " step " + k); }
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
    }
    scrub(N); q(".vz-prev").click(); await settle(N - 1, "Prev");
    scrub(1); for (let k = 2; k <= N; k++) { q(".vz-next").click(); if (k % 3 === 0) await sleep(35); } await settle(N, "rapid Next");
    for (let k = N - 1; k >= 1; k--) q(".vz-prev").click(); await settle(1, "rapid Prev");
    for (let k = 2; k <= N; k++) v.dispatchEvent(new KeyboardEvent("keydown", { key: "ArrowRight", bubbles: true })); await settle(N, "rapid arrow keys");
    q(".vz-reset").click(); await settle(1, "Reset");
    /* the slider cuts a running transition short, at once */
    q(".vz-next").click(); scrub(N); if (!settled(N)) bad.push(name + ": scrub during a transition did not snap: " + (leftovers()[0] || "picture differs"));
    for (let k = 1; k <= N; k++) { scrub(k); if (moving(k)) { bad.push(name + ": slider animated at step " + k); break; } }
    /* real key presses reach the stage from a focused button, and do nothing past either end */
    scrub(1); q(".vz-next").focus(); q(".vz-next").dispatchEvent(new KeyboardEvent("keydown", { key: "ArrowLeft", bubbles: true })); await settle(1, "ArrowLeft at the start");
    scrub(N); v.dispatchEvent(new KeyboardEvent("keydown", { key: "ArrowRight", bubbles: true })); await settle(N, "ArrowRight at the end");
    if (reduced) { scrub(1); q(".vz-next").click(); if (!settled(2)) bad.push(name + ": moved with reduced motion"); }
  }
  if (document.documentElement.scrollWidth > innerWidth + 1) bad.push("page scrolls sideways");
  return { bad, st };
}

(async () => {
  if (!CHROME) { console.error("No Chrome found; set CHROME=/path/to/chrome"); process.exit(2); }
  const ch = await launch(), ws = new WebSocket(ch.ws); const wait = {}; let id = 0, S, ORIGIN = "";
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

  const srv = await serve(ROOT); ORIGIN = "http://127.0.0.1:" + srv.address().port;
  const modes = [["light-1280", 1280, false], ["dark-1280", 1280, true], ["light-360", 360, false], ["dark-360", 360, true]].map(m => [...m, false])
    .concat([["light-1280", 1280, false, true], ["dark-360", 360, true, true]]);
  const seen = new Set();
  for (const [i, [label, w, dark, reduced]] of modes.entries()) {
    await send("Emulation.setDeviceMetricsOverride", { width: w, height: 900, deviceScaleFactor: 1, mobile: w < 700 });
    await send("Emulation.setEmulatedMedia", { features: [{ name: "prefers-reduced-motion", value: reduced ? "reduce" : "no-preference" }] });
    const total = { stages: 0, steps: 0, moved: 0, labels: 0, contrast: 0 }, before = problems.length;
    for (const { route: t, n } of reduced ? turn(PAGES, i, 2) : turn(PAGES, i, 4)) {
      where = [label, reduced ? "reduced" : "motion", t].join(" ");
      await send("Page.navigate", { url: "about:blank" });
      await send("Page.navigate", { url: ORIGIN + "/index.html?" + label + reduced + t + "#topic/" + t });
      if (!await until("!!(window.VizMotion && window.anime && document.documentElement.dataset.ready === '1' && document.querySelector('#main .vz'))", "boot")) continue;
      await ev(`(document.documentElement.setAttribute("data-theme", "${dark ? "dark" : "light"}"), true)`);
      await sleep(250); await send("Page.bringToFront");
      const r = await ev(`(${drive})(${reduced}, ${w > 700})`);
      r.bad.forEach(fail); for (const k in total) total[k] += r.st[k];
      ok(r.st.stages === n, "expected " + n + " stage(s), found " + r.st.stages);
      const info = await ev(`[...document.querySelectorAll("#main .vz")].map(v => ({ id: v.parentNode ? v.getAttribute("data-viz") : "", sec: v.closest("section.chap-sec").id, next: v.nextElementSibling && v.nextElementSibling.className, n: +v.querySelector("input").max }))`);
      info.forEach(x => { seen.add(x.id); ok(/\b(co (def|formula)|tbl)\b/.test(x.next || ""), x.id + " is not directly before the formal box (next: " + x.next + ")"); });
      /* the page-wide shortcuts must not fire from inside a stage, and a route away and back builds fresh stages once */
      ok(await ev(`(function(){var v=document.querySelector("#main .vz"),h=location.hash;v.querySelector(".vz-reset").click();v.focus();v.dispatchEvent(new KeyboardEvent("keydown",{key:"ArrowRight",bubbles:true,cancelable:true}));return location.hash===h&&v.querySelector(".vz-badge").textContent.indexOf("Step 2 of")===0})()`), "arrow key on the focused stage");
      await ev(`(location.hash = "#home", true)`); await sleep(120); await ev(`(location.hash = "#topic/${t}", true)`);
      await until("document.querySelectorAll('#main .vz').length === " + n, "stages after returning");
      if (SHOTS && !reduced) {
        for (const x of info) {
          const sel = `document.querySelector('#main [data-viz="${x.id}"]')`;
          await ev(`(function(){var m=document.getElementById("shots");if(m)m.remove();m=document.createElement("div");m.id="shots";m.style.cssText="position:absolute;left:0;top:0;z-index:9999;background:var(--paper);display:grid;grid-template-columns:repeat(${w > 700 ? 3 : 1},${w > 700 ? 420 : 360}px);align-items:start";document.body.appendChild(m);var v=${sel},r=v.querySelector("input");for(var k=1;k<=+r.max;k++){r.value=k;r.dispatchEvent(new Event("input",{bubbles:true}));var c=v.cloneNode(true);c.removeAttribute("data-viz");c.style.margin="0";m.appendChild(c)}scrollTo(0,0);return true})()`);
          await sleep(200);
          const box = await ev(`(function(){var r=document.getElementById("shots").getBoundingClientRect();return {width:r.width,height:r.height}})()`);
          const png = await send("Page.captureScreenshot", { format: "png", captureBeyondViewport: true, clip: { x: 0, y: 0, width: box.width, height: box.height, scale: 1 } });
          fs.writeFileSync(path.join(SHOTS, `${x.id}-${label}.png`), Buffer.from(png.data, "base64"));
          await ev(`(document.getElementById("shots").remove(), true)`);
        }
      }
    }
    console.log(`${label} ${reduced ? "reduced motion" : "motion"}: ${total.stages} stages, ${total.steps} settle checks, ${total.moved} transitions seen, ${total.labels} labels, ${total.contrast} contrast checks, ${problems.length - before} problems`);
    checks += total.steps + total.contrast;
    ok(reduced ? total.moved === 0 : total.moved > 0, reduced ? "moved in reduced motion " + total.moved + " times" : "nothing animated");
  }
  ok(seen.size === 12, "expected 12 visualizers, saw " + seen.size);
  where = "coverage"; TOPICS.forEach(t => ok(VIZ.filter(v => v.topic === t).length === 2, "expected 2 visualizers for " + t));
  srv.close();
  ch.proc.kill(); try { fs.rmSync(ch.dir, { recursive: true, force: true }); } catch (e) { /* Chrome may still be closing */ }
  console.log(`external requests: ${external} (optional cloud sync requests blocked: ${blockedSync})`);
  console.log(`motion_browser_test: ${checks} checks`);
  if (problems.length) { const u = [...new Set(problems)]; console.log(u.length + " problem(s):"); u.slice(0, 60).forEach(p => console.log("  - " + p)); process.exit(1); }
  console.log("PASS"); process.exit(0);
})().catch(e => { console.error(e); process.exit(2); });
