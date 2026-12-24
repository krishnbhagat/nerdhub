#!/usr/bin/env node
/* Past-question visualizer gate: every MLT topic in light and dark, at 1280 px and 360 px. Nothing may show before a
 * solution is opened; after Submit, "I give up" or Expand all exactly the audited questions get a stage inside their
 * solution. Every stage is walked with Next, Prev, Reset, the slider and the arrow keys, with checks on text contrast,
 * SVG label clipping and overlap, sideways scroll, console / page / KaTeX errors and 404s. Offline: only the local server.
 * Needs Node 22+ (built-in WebSocket) and Google Chrome (or CHROME=/path). No npm packages.
 * Usage: node tests/pyq_viz_browser_test.js [--shots <dir>] */
"use strict";
const http = require("http"), fs = require("fs"), path = require("path"), os = require("os"), vm = require("vm"), { spawn } = require("child_process");
const ROOT = path.resolve(__dirname, "..");
const SHOTS = process.argv.includes("--shots") ? process.argv[process.argv.indexOf("--shots") + 1] : "";
const CHROME = process.env.CHROME || ["/Applications/Google Chrome.app/Contents/MacOS/Google Chrome", "/usr/bin/google-chrome", "/usr/bin/chromium"].find(p => fs.existsSync(p));
const TYPES = { ".html": "text/html", ".js": "text/javascript", ".css": "text/css", ".svg": "image/svg+xml", ".woff2": "font/woff2", ".woff": "font/woff", ".ttf": "font/ttf" };
const SYNC = /^https:\/\/(www\.gstatic\.com\/firebasejs\/|[\w-]+\.googleapis\.com\/|[\w-]+\.firebaseapp\.com\/)/;
const box = { window: {} }; vm.createContext(box);
["js/pyq-viz-data.js", "js/manifest.js"].forEach(f => vm.runInContext(fs.readFileSync(path.join(ROOT, f), "utf8"), box));
const DATA = box.window.PYQ_VIZ, TOPICS = box.window.MANIFEST.topics;
const problems = []; let checks = 0, where = "start";
const fail = m => problems.push(where + ": " + m);
const ok = (c, m) => { checks++; if (!c) fail(m); };
const { FAST, turn } = require("../../tests/pace");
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
  const dir = fs.mkdtempSync(path.join(os.tmpdir(), "mlt-pyq-chrome-"));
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
  let lg14Seen = 0;
  const MODES = [{ name: "light-1280", w: 1280, dark: false }, { name: "dark-1280", w: 1280, dark: true }, { name: "light-360", w: 360, dark: false }, { name: "dark-360", w: 360, dark: true }];
  for (const [round, mode] of MODES.entries()) {
    await send("Emulation.setDeviceMetricsOverride", { width: mode.w, height: 900, deviceScaleFactor: 1, mobile: mode.w < 700 });
    let stages = 0, steps = 0, hidden = 0, bySubmit = 0, byGiveUp = 0; const before = problems.length;
    for (const t of turn(TOPICS, round, MODES.length)) {
      where = mode.name + " " + t.id;
      const load = async tag => {
        await send("Page.navigate", { url: ORIGIN + "/index.html?" + tag + "-" + mode.name + "-" + t.id + "#home" });
        await until("!!(window.VIZ && document.querySelector('#main h1'))", "site boot");
        await ev(`(localStorage.clear(),true)`);
        await send("Page.reload");
        await sleep(150);
        await until("!!(window.VIZ && document.readyState==='complete' && document.querySelector('#main h1'))", "site reboot");
        await ev(`(function(){var b=document.getElementById("btn-theme");if((document.documentElement.getAttribute("data-theme")==="dark")!==${mode.dark})b.click();location.hash="#t-${t.id}";return true})()`);
        return until(`!!window.TOPICS&&!!TOPICS["${t.id}"]&&document.querySelectorAll("#main .pyq").length===TOPICS["${t.id}"].pyqs.length`, "question cards");
      };
      if (!await load("a")) continue;
      await ev("document.fonts.ready.then(()=>true)");
      ok(await ev(`document.documentElement.getAttribute("data-theme")`) === (mode.dark ? "dark" : "light"), "theme set");
      const ids = await ev(`TOPICS["${t.id}"].pyqs.map(p=>p.id)`);
      await ev(`(TopicTabs.show("pyqs"),true)`);
      /* the questions sit in collapsed sub-topic groups: open them so pointer and key events can reach the stages */
      await ev(`(document.querySelectorAll("#main .pgroup").forEach(d=>d.open=true),true)`);
      const none = () => ev(`document.querySelectorAll('[data-viz^="pyq-"], .pyq .vz').length`);
      ok(await none() === 0, "a stage exists before any solution is opened");
      /* choosing an answer, a confidence level and a hint must not show anything either */
      for (const [n, pid] of ids.entries()) {
        where = mode.name + " " + pid;
        const card = `document.getElementById("pyq-${pid}")`, spec = DATA[pid], submit = n % 2 === 0;
        /* one card on screen at a time: with all of them open, every step below lays out a page of fifty screens again */
        await ev(`(function(){var me=${card};document.querySelectorAll("#main .pyq").forEach(function(c){c.style.display=c===me?"":"none"});return true})()`);
        ok(await ev(`!${card}.querySelector('.vz, [data-viz], .sol')`), "visible before reveal");
        if (pid === "lg14") {
          /* picture options: lettered A to D in paper order, and nothing on the unopened card names the answer */
          const shown = await ev(`[...${card}.querySelectorAll(".opts label.opt")].map(l=>l.querySelector(".ol").textContent+"="+l.querySelector(".optbody").textContent).join("|")`);
          ok(shown === "A=Option A|B=Option B|C=Option C|D=Option D", "picture options out of order: " + shown);
          ok(await ev(`[...${card}.querySelectorAll("figure svg text")].map(t=>t.textContent).join("|")`) === "Option A|Option B|Option C|Option D", "figure labels differ from the options");
          ok(!/max(imum)?[ -]margin|widest|equidistant|centrally/i.test(await ev(`[${card}.querySelector(".opts").textContent,${card}.querySelector("figure").textContent,${card}.querySelector("figure svg").getAttribute("aria-label")].join(" ")`)), "the card names the answer before it is opened");
          lg14Seen++;
        }
        if (submit) {
          await ev(`(function(){var c=${card};c.querySelector(".pb").hidden=false;var n=c.querySelector("input.num");if(n){n.value="1";n.dispatchEvent(new Event("input",{bubbles:true}))}else c.querySelector(".opts input").click();c.querySelector(".conf button").click();var h=[...c.querySelectorAll("button")].find(b=>/hint/i.test(b.textContent));if(h){h.click();if(!h.disabled)h.click()}return true})()`);
          await sleep(30);
          ok(await ev(`!${card}.querySelector('.vz, [data-viz], .sol')`), "visible before Submit (after answering and hints)");
        }
        hidden++;
        const clicked = await ev(`(function(){var c=${card};c.querySelector(".pb").hidden=false;var b=[...c.querySelectorAll("button")].find(b=>b.textContent===${JSON.stringify(submit ? "Submit" : "I give up, show me")});if(!b||b.disabled)return false;b.click();return !!c.querySelector(".sol")})()`);
        ok(clicked, "could not open the solution with " + (submit ? "Submit" : "I give up"));
        submit ? bySubmit++ : byGiveUp++;
        await sleep(20);
        const count = await ev(`${card}.querySelectorAll(".vz").length`);
        ok(count === (spec ? 1 : 0), "stages in solution: " + count);
        ok(!await ev(`!!${card}.querySelector(".katex-error")`), "KaTeX error");
        if (!spec || count !== 1) continue;
        const dv = "pyq-" + pid, sel = `document.querySelector('[data-viz="${dv}"]')`, N = spec.frames.length;
        ok(await ev(`!!${sel}.closest(".sol")&&${sel}.closest(".pyq").id==="pyq-${pid}"`), "stage is not inside its solution");
        ok(await ev(`${sel}.querySelectorAll(".vz-top .vz-badge,.vz-canvas svg,.vz-tel,.vz-say,.vz-math,.vz-time input").length`) === 6, "six parts");
        const state = () => ev(`(function(){var v=${sel};return {badge:v.querySelector(".vz-badge").textContent,count:v.querySelector(".vz-count").textContent,slider:+v.querySelector("input").value,svg:v.querySelector("svg").innerHTML.replace(/vzc\\d+/g,""),say:v.querySelector(".vz-say").textContent,tel:[...v.querySelectorAll(".vz-tel dd")].map(d=>d.textContent),cells:[...v.querySelectorAll(".vz-cell b")].map(d=>d.textContent)}})()`);
        const at = async (k, how) => { const s = await state(); ok(s.badge === `Step ${k} of ${N}` && s.count === `${k} / ${N}` && s.slider === k, `${how}: expected step ${k}, got ${s.badge} / ${s.count} / ${s.slider}`); return s; };
        const click = c => ev(`(${sel}.querySelector("${c}").click(),true)`);
        stages++;
        const first = await at(1, "load");
        for (let k = 1; k <= N; k++) {
          const s = await at(k, "Next"); const fr = spec.frames[k - 1];
          ok(s.say === fr.say && s.tel.join("|") === fr.tel.map(x => x[1]).join("|") && s.cells.join("|") === fr.math.map(x => x[1]).join("|"), `step ${k}: screen differs from data`);
          const found = await ev(`(${inspect})("${dv}")`);
          checks += 12; found.forEach(x => fail(`step ${k}: ${x}`)); steps++;
          if (SHOTS && k === N && (mode.name === "light-360" || mode.name === "dark-1280")) {
            /* the whole stage, once, on its last step: scrolled into view so Chrome need not repaint the long page */
            const r = await ev(`(function(){var v=${sel};v.scrollIntoView({block:"start",behavior:"instant"});var r=v.getBoundingClientRect();return {x:r.left+scrollX,y:r.top+scrollY,width:r.width,height:r.height}})()`);
            const png = await send("Page.captureScreenshot", { format: "png", clip: Object.assign(r, { scale: 1 }), captureBeyondViewport: true });
            fs.writeFileSync(path.join(SHOTS, `${mode.name}--${pid}.png`), Buffer.from(png.data, "base64"));
          }
          if (k < N) await click(".vz-next");
        }
        await click(".vz-next"); await at(N, "Next at the end");
        await click(".vz-prev"); await at(N - 1, "Prev");
        await click(".vz-reset"); const back = await at(1, "Reset"); ok(back.svg === first.svg, "Reset restores the first picture");
        await click(".vz-prev"); await at(1, "Prev at the start");
        await ev(`(function(){var i=${sel}.querySelector("input");i.value=${N};i.dispatchEvent(new Event("input",{bubbles:true}));return true})()`); await at(N, "slider to end");
        for (let i = 0, last = null; i < 40; i++) { const y = await ev(`(function(){var i=${sel}.querySelector("input"),r=i.getBoundingClientRect();if(r.top<120||r.bottom>innerHeight-120)i.scrollIntoView({block:"center",behavior:"instant"});return Math.round(i.getBoundingClientRect().top)})()`); if (y === last && y > 60 && y < 800) break; last = y; await sleep(80); }
        const tr = await ev(`(function(){var i=${sel}.querySelector("input"),r=i.getBoundingClientRect(),x=r.left+3,y=r.top+r.height/2,h=document.elementFromPoint(x,y);return {x:x,y:y,hit:h===i,got:h?h.tagName+"."+h.className:"nothing"}})()`);
        ok(tr.hit, "slider is covered by " + tr.got);
        for (const type of ["mousePressed", "mouseReleased"]) await send("Input.dispatchMouseEvent", { type, x: tr.x, y: tr.y, button: "left", clickCount: 1 });
        await at(1, "pointer on slider");
        const url = await ev("location.href");
        await ev(`(${sel}.focus({preventScroll:true}),true)`);
        await key("ArrowRight"); await at(2, "ArrowRight on stage"); await key("ArrowLeft"); await at(1, "ArrowLeft on stage");
        await ev(`(${sel}.querySelector("input").focus({preventScroll:true}),true)`);
        await key("ArrowRight"); await at(2, "ArrowRight on slider moves one step"); await key("ArrowLeft"); await at(1, "ArrowLeft on slider");
        await ev(`(${sel}.querySelector(".vz-next").focus({preventScroll:true}),true)`);
        await key("ArrowRight"); await at(2, "ArrowRight on a button"); await key("ArrowLeft"); await at(1, "ArrowLeft on a button");
        ok(await ev("location.href") === url, "arrow keys moved the page elsewhere");
        ok(await ev(`[...${sel}.querySelectorAll(".vz-ctl button")].every(b=>b.getBoundingClientRect().height>=40)`), "buttons at least 40 px tall");
      }
      where = mode.name + " " + t.id + " (whole page)";
      await ev(`(document.querySelectorAll("#main .pyq").forEach(function(c){c.style.display=""}),true)`);
      ok(await ev("document.documentElement.scrollWidth<=innerWidth+1"), "page scrolls sideways: " + await ev("document.documentElement.scrollWidth"));
      ok(!await ev(`!!document.querySelector("#main .katex-error")`), "KaTeX error on page");
      const mine = ids.filter(i => DATA[i]).length;
      ok(await ev(`document.querySelectorAll('[data-viz^="pyq-"]').length`) === mine, "stage count after opening all");
      /* coming back to a topic with recorded attempts: nothing is shown until a solution is opened again */
      await ev(`(location.hash="#home",true)`); await sleep(150); await ev(`(location.hash="#t-${t.id}",true)`);
      await until(`document.querySelectorAll("#main .pyq").length===${ids.length}`, "cards after revisit"); await sleep(100);
      ok(await ev(`[...document.querySelectorAll('[data-viz^="pyq-"]')].every(v=>!!v.closest(".sol"))`), "stray stage after revisit");
      /* Expand all shows the stages, and switching it off takes them away again */
      if (await load("b")) {
        ok(await none() === 0, "stage before Expand all");
        await ev(`(document.getElementById("btn-xp").click(),true)`);
        await until(`document.querySelectorAll('.pyq [data-viz^="pyq-"] svg').length===${mine}`, "stages under Expand all");
        ok(await ev(`document.querySelectorAll('[data-viz^="pyq-"]').length`) === mine, "Expand all stage count");
        await ev(`(document.getElementById("btn-xp").click(),true)`); await sleep(250);
        ok(await none() === 0, "stage left behind after Expand all is switched off");
        await ev(`(localStorage.clear(),true)`);
      }
      console.error(mode.name, t.id, "done;", problems.length, "problems so far");
    }
    tally.push(`${mode.name}: ${hidden} questions hidden before reveal (${bySubmit} opened by Submit, ${byGiveUp} by "I give up"), ${stages} stages, ${steps} steps, ${problems.length - before} problems`);
  }
  ch.proc.kill(); srv.close(); try { fs.rmSync(ch.dir, { recursive: true, force: true }); } catch (e) { /* Chrome may still be closing */ }
  console.log(tally.join("\n"));
  console.log(`pyq_viz_browser_test: ${checks} checks`);
  where = "lg14"; ok(lg14Seen === (FAST ? 1 : 4), "picture-option card checked " + lg14Seen + " times");
  if (problems.length) { const u = [...new Set(problems)]; console.log(u.length + " problem(s):"); u.slice(0, 400).forEach(p => console.log("  - " + p)); process.exit(1); }
  console.log("PASS"); process.exit(0);
})().catch(e => { console.error(e); process.exit(2); });
