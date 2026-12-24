#!/usr/bin/env node
/* Headless Chrome gate for the PDSA cheat sheet (no npm: needs a global WebSocket, Node 22+).
 * 1280x800 and 360x800, light and dark, then print: no console errors, no sideways page scroll, no raw "$" or editorial
 * tags, no mid-word table breaks, readable SVG labels, every lookup button lands on a card, every past question of a
 * written topic sits on one card, hide-answers and the filter work, and print is two light columns without UI chrome.
 * Usage: node tests/cheatsheet_browser_test.js   (SHOTS=/dir saves screenshots and the print PDF; CHROME= to override) */
"use strict";
const http = require("http"), fs = require("fs"), path = require("path"), os = require("os"), { spawn } = require("child_process");
const HUB = path.resolve(__dirname, "..", "..");
const SHOTS = process.env.SHOTS || "";
const CHROME = process.env.CHROME || ["/Applications/Google Chrome.app/Contents/MacOS/Google Chrome", "/usr/bin/google-chrome", "/usr/bin/chromium", "/usr/bin/chromium-browser"].find(p => fs.existsSync(p));
const TYPES = { ".html": "text/html", ".js": "text/javascript", ".css": "text/css", ".svg": "image/svg+xml", ".woff2": "font/woff2", ".woff": "font/woff", ".ttf": "font/ttf", ".json": "application/json", ".png": "image/png" };
const { sweep } = require("../../tests/pace");
const sleep = ms => new Promise(r => setTimeout(r, ms));
const problems = [];
let checks = 0, where = "start";
const ok = (cond, msg) => { checks++; if (!cond) problems.push(where + ": " + msg); };

function serve() {
  return new Promise(res => {
    const srv = http.createServer((req, rsp) => {
      let f = path.join(HUB, decodeURIComponent(req.url.split("?")[0]));
      if (f.startsWith(HUB) && fs.existsSync(f) && fs.statSync(f).isDirectory()) f = path.join(f, "index.html");
      if (!f.startsWith(HUB + path.sep) || !fs.existsSync(f)) { rsp.writeHead(404); return rsp.end("not found"); }
      rsp.writeHead(200, { "Content-Type": TYPES[path.extname(f)] || "application/octet-stream" });
      fs.createReadStream(f).pipe(rsp);
    });
    srv.listen(0, "127.0.0.1", () => res(srv));
  });
}
function launch() {
  return new Promise((res, rej) => {
    const dir = fs.mkdtempSync(path.join(os.tmpdir(), "cheat-chrome-"));
    const p = spawn(CHROME, ["--headless=new", "--remote-debugging-port=0", "--user-data-dir=" + dir, "--no-first-run", "--no-default-browser-check", "--disable-extensions", "--disable-background-networking", "--hide-scrollbars", "about:blank"], { stdio: ["ignore", "ignore", "pipe"] });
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

/* run in the page: everything that can be wrong with the sheet as it is laid out now */
function audit() {
  const page = document.querySelector(".page.cs"), out = [];
  const shown = n => n.getClientRects().length > 0;
  const text = page.innerText;
  if (/\$/.test(text)) out.push("raw $ near: " + text.slice(Math.max(0, text.indexOf("$") - 40), text.indexOf("$") + 40));
  const tag = text.match(/\[(ADDED|DERIVED)[^\]]*\]|\\[a-z]{2,}|\*\*|`/);
  if (tag) out.push("leaked markup: " + tag[0]);
  if (page.querySelector(".katex-error")) out.push("KaTeX error: " + page.querySelector(".katex-error").textContent);
  const over = document.documentElement.scrollWidth - document.documentElement.clientWidth;
  if (over > 0) { const w = document.documentElement.clientWidth, culprit = [...page.querySelectorAll("*")].filter(e => e.getBoundingClientRect().right > w + 1 && !e.parentElement.closest(".cs-scroll,.cs-tex,.cs-code,.cs-pills")).slice(0, 3).map(e => (e.closest(".cs-card") || {}).id + " " + e.tagName + "." + e.getAttribute("class")); out.push("page scrolls sideways by " + over + "px " + culprit.join("; ")); }
  [...page.querySelectorAll("th,td,h3,.cs-marks,.cs-head span")].filter(shown).forEach(cell => {
    const walk = document.createTreeWalker(cell, NodeFilter.SHOW_TEXT);
    for (let n; (n = walk.nextNode());) {
      if (n.parentElement.closest(".katex")) continue;
      const re = /[A-Za-z]{2,}/g;
      for (let m; (m = re.exec(n.data));) {
        const r = document.createRange(); r.setStart(n, m.index); r.setEnd(n, m.index + m[0].length);
        if (new Set([...r.getClientRects()].map(c => Math.round(c.top))).size > 1) out.push("word broken: " + m[0]);
      }
    }
  });
  /* only a scroll box may be wider than its card */
  [...page.querySelectorAll(".cs-card")].filter(shown).forEach(card => {
    const c = card.getBoundingClientRect();
    card.querySelectorAll("*").forEach(n => {
      if (!shown(n) || n.closest(".cs-scroll,.cs-tex,.cs-code,.katex,svg")) return;
      const b = n.getBoundingClientRect();
      if (b.right > c.right + 1 || b.left < c.left - 1) out.push(card.id + ": " + n.tagName + "." + n.className + " sticks out");
    });
  });
  /* formulas and pseudocode must be readable without swiping */
  [...page.querySelectorAll(".cs-tex,.cs-code")].filter(shown).forEach(n => { if (n.scrollWidth > n.clientWidth + 1) out.push(n.closest(".cs-card").id + ": clipped " + n.className + " by " + (n.scrollWidth - n.clientWidth) + "px"); });
  /* inline maths must stay on its line: a stray block rule would stack its parts */
  [...page.querySelectorAll(".cs-ans .katex,.cs-ex li .katex")].filter(shown).forEach(n => { if (n.getBoundingClientRect().height > 34) out.push(n.closest(".cs-card").id + ": maths is broken over lines: " + n.textContent.slice(0, 30)); });
  [...page.querySelectorAll(".cs-fig svg")].filter(shown).forEach(svg => {
    const box = svg.getBoundingClientRect(), k = box.width / svg.viewBox.baseVal.width, id = svg.closest(".cs-card").id;
    const labels = [...svg.querySelectorAll("text")];
    labels.forEach(t => {
      if (parseFloat(getComputedStyle(t).fontSize) * k < 10) out.push(id + ": svg label under 10px: " + t.textContent);
      const b = t.getBoundingClientRect();
      if (b.left < box.left - 1 || b.right > box.right + 1 || b.top < box.top - 2 || b.bottom > box.bottom + 2) out.push(id + ": svg label cut off: " + t.textContent);
    });
    labels.forEach((a, i) => labels.slice(i + 1).forEach(b => {
      const x = a.getBoundingClientRect(), y = b.getBoundingClientRect();
      if (Math.min(x.right, y.right) - Math.max(x.left, y.left) > 2 && Math.min(x.bottom, y.bottom) - Math.max(x.top, y.top) > 4) out.push(id + ": labels overlap: " + a.textContent + " / " + b.textContent);
    }));
  });
  return [...new Set(out)];
}

(async () => {
  if (!CHROME) { console.error("No Chrome found; set CHROME=/path/to/chrome"); process.exit(2); }
  const srv = await serve(), chrome = await launch();
  const cdp = new CDP(chrome.ws); await cdp.open();
  const { targetId } = await cdp.send("Target.createTarget", { url: "about:blank" });
  const { sessionId } = await cdp.send("Target.attachToTarget", { targetId, flatten: true });
  const send = (m, p) => cdp.send(m, p, sessionId);
  const errors = [];
  cdp.handlers.push(m => {
    if (m.method === "Runtime.exceptionThrown") errors.push(m.params.exceptionDetails.exception?.description || m.params.exceptionDetails.text);
    if (m.method === "Runtime.consoleAPICalled" && m.params.type === "error") errors.push(m.params.args.map(a => a.value || a.description).join(" "));
    if (m.method === "Log.entryAdded" && m.params.entry.level === "error" && /127\.0\.0\.1/.test(m.params.entry.url || "")) errors.push(m.params.entry.text + " " + m.params.entry.url);
  });
  await send("Runtime.enable"); await send("Page.enable"); await send("Log.enable"); await send("Network.enable");
  await send("Network.setBlockedURLs", { urls: ["*gstatic.com*", "*googleapis.com*", "*firebaseapp.com*"] });
  const run = async code => {
    const r = await send("Runtime.evaluate", { expression: `(async()=>{${code}})()`, awaitPromise: true, returnByValue: true });
    if (r.exceptionDetails) throw new Error(r.exceptionDetails.exception?.description || r.exceptionDetails.text);
    return r.result.value;
  };
  const until = async code => { for (let i = 0; i < 100; i++) { try { if (await run(`return !!(${code})`)) return true; } catch (e) { /* page not there yet */ } await sleep(100); } return false; };
  const shot = async (name, full) => {
    if (!SHOTS) return;
    fs.mkdirSync(SHOTS, { recursive: true });
    const r = await send("Page.captureScreenshot", { format: "png", captureBeyondViewport: !!full });
    fs.writeFileSync(path.join(SHOTS, name + ".png"), Buffer.from(r.data, "base64"));
  };
  const base = `http://127.0.0.1:${srv.address().port}/pdsa/index.html`;

  for (const [[w, h], theme] of sweep([[1280, 800], [360, 800]], ["light", "dark"])) {
    where = `${w}x${h} ${theme}`;
    await send("Emulation.setDeviceMetricsOverride", { width: w, height: h, deviceScaleFactor: 1, mobile: w < 700 });
    await send("Page.navigate", { url: "about:blank" }); await sleep(100);
    await send("Page.navigate", { url: base + "#cheatsheet" });
    ok(await until("document.querySelector('.page.cs .cs-card .katex')"), "cheat sheet did not render");
    await run(`document.documentElement.dataset.theme=${JSON.stringify(theme)};await document.fonts.ready`);
    await sleep(300);
    await shot(`top-${w}-${theme}`);

    /* every topic has cards, and they map all of its past questions */
    const cover = await run(`return Object.keys(CHEATDATA).map(function(id){var used=[].concat(...CHEATDATA[id].cards.map(function(c){return c.pyqs})),all=PDSA.topics[id].pyqs.map(function(q){return String(q.id)});
      return {id:id,missing:all.filter(function(x){return used.indexOf(x)<0}),extra:used.filter(function(x){return all.indexOf(x)<0}),twice:used.length-new Set(used).size,steps:CHEATDATA[id].cards.filter(function(c){return c.ex.steps.length!==4}).map(function(c){return c.id})}})`);
    ok(await run(`return Object.keys(PDSA.topics).every(function(id){return CHEATDATA[id]&&CHEATDATA[id].cards.length>0})`), "a topic has no cards");
    cover.forEach(c => ok(!c.missing.length && !c.extra.length && !c.twice && !c.steps.length, "coverage " + JSON.stringify(c)));
    ok(await run(`return document.querySelectorAll('.cs-topic').length===5&&document.querySelectorAll('.cs-topic.open').length===1`), "expected 5 topics with one open");

    await run(`document.querySelector('[data-all]').click()`);
    await sleep(200);
    (await run(`return (${audit})()`)).forEach(p => ok(false, p));
    checks += 8;

    /* every lookup button lands on its card, under the pill bar */
    const jumps = await run(`return [...document.querySelectorAll('.cs-jump')].map(b=>b.dataset.card)`);
    ok(jumps.length >= 10, "lookup has only " + jumps.length + " rows");
    for (let i = 0; i < jumps.length; i++) {
      const r = await run(`document.querySelectorAll('.cs-jump')[${i}].click();await new Promise(r=>setTimeout(r,60));
        var n=document.getElementById('cs-${jumps[i]}');if(!n||!n.getClientRects().length)return null;
        return {top:n.getBoundingClientRect().top,pills:document.querySelector('.cs-pills').getBoundingClientRect().bottom,open:document.querySelectorAll('.cs-topic.open').length}`);
      ok(r && r.top >= r.pills - 2 && r.top < h / 2 && r.open === 1, `jump to ${jumps[i]} -> ${JSON.stringify(r)}`);
    }
    await shot(`jumped-${w}-${theme}`);

    /* pills: sticky, one topic at a time */
    const pill = await run(`document.querySelectorAll('.cs-pills [data-topic]')[1].click();await new Promise(r=>setTimeout(r,150));
      var o=[...document.querySelectorAll('.cs-topic.open')];window.scrollBy(0,200);await new Promise(r=>setTimeout(r,150));
      var p=document.querySelector('.cs-pills');var head=Math.max(0,...[...document.querySelectorAll('.topbar,.mtop')].filter(n=>n.offsetHeight).map(n=>n.getBoundingClientRect().bottom));
      return {head:head,n:o.length,id:o[0]&&o[0].dataset.topic,want:document.querySelectorAll('.cs-pills [data-topic]')[1].dataset.topic,top:p.getBoundingClientRect().top}`);
    ok(pill.n === 1 && pill.id === pill.want, "pill did not open just its topic " + JSON.stringify(pill));
    ok(pill.top >= pill.head - 1 && pill.top < 100, "pill bar is not just under the header: " + JSON.stringify(pill));
    (await run(`return (${audit})()`)).forEach(p => ok(false, "second topic: " + p));
    await run(`document.querySelector('.cs-pills [data-topic=graphs]').click()`);

    /* hide answers, tap to show one */
    const hide = await run(`document.querySelector('[data-hide]').click();var a=document.querySelector('.cs-ans'),s=a.querySelector('span');
      var before=getComputedStyle(s).filter;a.click();var after=getComputedStyle(s).filter;a.click();document.querySelector('[data-hide]').click();return {before:before,after:after,end:getComputedStyle(s).filter}`);
    ok(/blur/.test(hide.before) && hide.after === "none" && hide.end === "none", "hide answers " + JSON.stringify(hide));

    const filt = await run(`var f=document.querySelector('.cs-filter'),rows=()=>[...document.querySelectorAll('.cs-lookup tbody tr:not(.cs-group)')].filter(r=>!r.hidden).length;
      var all=rows();f.value='prim';f.dispatchEvent(new Event('input'));var some=rows();f.value='zzzz';f.dispatchEvent(new Event('input'));var none=rows(),msg=!document.querySelector('.cs-none').hidden;
      f.value='';f.dispatchEvent(new Event('input'));return {all:all,some:some,none:none,msg:msg,back:rows()}`);
    ok(filt.some > 0 && filt.some < filt.all && filt.none === 0 && filt.msg && filt.back === filt.all, "filter " + JSON.stringify(filt));

    if (SHOTS) await run(`var a=document.querySelector('[data-all]');if(a.getAttribute('aria-pressed')!=='true')a.click()`);
    if (SHOTS) for (const id of await run(`return [...document.querySelectorAll('.cs-card[id]')].map(c=>c.id)`)) {
      const clip = await run(`var b=document.getElementById('${id}').getBoundingClientRect();return {x:b.left+scrollX,y:b.top+scrollY,width:b.width,height:b.height,scale:1}`);
      await run(`document.querySelector('.cs-pills').style.visibility='hidden'`);
      const r = await send("Page.captureScreenshot", { format: "png", clip, captureBeyondViewport: true });
      fs.writeFileSync(path.join(SHOTS, `${id}-${w}-${theme}.png`), Buffer.from(r.data, "base64"));
      await run(`document.querySelector('.cs-pills').style.visibility=''`);
    }

    if (w === 1280) {
      where += " print";
      await run(`document.querySelector('[data-hide]').click()`);
      await send("Emulation.setEmulatedMedia", { media: "print" });
      await send("Emulation.setDeviceMetricsOverride", { width: 760, height: 1000, deviceScaleFactor: 1, mobile: false });
      await sleep(300);
      const pr = await run(`var vis=s=>[...document.querySelectorAll(s)].filter(n=>n.getClientRects().length&&getComputedStyle(n).visibility!=='hidden').length;
        var body=document.querySelector('#cs-b-graphs'),c=[...body.querySelectorAll('.cs-card')];
        return {chrome:vis('#app-top,.topbar,.mtop,.mbar,body>footer,.stabs,.cs-bar,.cs-pills,.cs-filter,.cs-jump'),cols:new Set(c.map(n=>Math.round(n.getBoundingClientRect().left))).size,
          bodies:vis('.cs-body'),inside:c.every(n=>getComputedStyle(n).breakInside==='avoid'),bg:getComputedStyle(document.body).backgroundColor,card:(function(e){var x=document.createElement("canvas").getContext("2d");x.fillStyle=getComputedStyle(e).backgroundColor;x.fillRect(0,0,1,1);return "rgb("+[].slice.call(x.getImageData(0,0,1,1).data,0,3).join(", ")+")"})(c[0]),ink:getComputedStyle(c[0]).color,
          blur:getComputedStyle(document.querySelector('.cs-ans span')).filter}`);
      ok(pr.chrome === 0, "UI chrome visible in print: " + pr.chrome);
      ok(pr.cols === 2, "print columns: " + pr.cols);
      ok(pr.bodies === 5, "print must open all topics: " + pr.bodies);
      ok(pr.inside, "cards may break in print");
      ok(pr.bg === "rgb(255, 255, 255)" && pr.card === "rgb(255, 255, 255)" && pr.ink === "rgb(17, 17, 17)", "print is not light: " + JSON.stringify(pr));
      ok(pr.blur === "none", "answers hidden on paper");
      (await run(`return (${audit})()`)).filter(p => !/svg label under 10px/.test(p)).forEach(p => ok(false, p));
      const pdf = await send("Page.printToPDF", { paperWidth: 8.27, paperHeight: 11.69, marginTop: 0.35, marginBottom: 0.35, marginLeft: 0.35, marginRight: 0.35, printBackground: true });
      const bytes = Buffer.from(pdf.data, "base64");
      ok(bytes.length > 20000, "empty PDF");
      if (SHOTS) fs.writeFileSync(path.join(SHOTS, `cheatsheet-${theme}.pdf`), bytes);
      await send("Emulation.setEmulatedMedia", { media: "" });
    }
  }
  where = "console";
  ok(errors.length === 0, errors.slice(0, 5).join(" | "));

  await cdp.send("Browser.close").catch(() => {});
  srv.close(); chrome.proc.kill();
  try { fs.rmSync(chrome.dir, { recursive: true, force: true }); } catch (e) { /* chrome may still be writing */ }
  console.log(`${checks} checks, ${problems.length} problems`);
  [...new Set(problems)].slice(0, 60).forEach(p => console.log("  " + p));
  process.exit(problems.length ? 1 : 0);
})().catch(e => { console.error(where, e); process.exit(1); });
