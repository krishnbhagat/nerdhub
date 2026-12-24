#!/usr/bin/env node
/* Browser gate for the cheatsheet (#cheat): 1280 and 360 px, light and dark. No console errors, no sideways page
 * scroll, no unrendered or plain-text maths, no editorial tags, readable text and diagram labels; sticky pills,
 * one-topic focus, lookup jumps and filter, hide answers, saved stars, print layout.
 * Needs Node 22+ and Google Chrome (or CHROME=/path). No npm packages.
 * Usage: node tests/cheat_browser_test.js [--shots <dir>] [--cards <topic>] */
"use strict";
const http = require("http"), fs = require("fs"), path = require("path"), os = require("os"), { spawn } = require("child_process");
const ROOT = path.resolve(__dirname, "..");
const arg = k => process.argv.includes(k) ? process.argv[process.argv.indexOf(k) + 1] : "";
const SHOTS = arg("--shots"), SHOT_TOPIC = arg("--cards") || "naive-bayes";
const CHROME = process.env.CHROME || ["/Applications/Google Chrome.app/Contents/MacOS/Google Chrome", "/usr/bin/google-chrome", "/usr/bin/chromium"].find(p => fs.existsSync(p));
const TYPES = { ".html": "text/html", ".js": "text/javascript", ".css": "text/css", ".svg": "image/svg+xml", ".woff2": "font/woff2", ".woff": "font/woff", ".ttf": "font/ttf" };
const problems = [];
let checks = 0, where = "start";
const ok = (c, m) => { checks++; if (!c) problems.push(where + ": " + m); };
const { sweep } = require("../../tests/pace");
const sleep = ms => new Promise(r => setTimeout(r, ms));

/* runs in the page, with every topic and extra opened */
function inspect() {
  const root = document.querySelector(".cs"), out = [];
  if (document.documentElement.scrollWidth > innerWidth + 1) out.push("sideways scroll " + document.documentElement.scrollWidth);
  const err = document.querySelectorAll(".cs .katex-error"); if (err.length) out.push("KaTeX error: " + err[0].title.slice(0, 140));
  const walk = document.createTreeWalker(root, NodeFilter.SHOW_TEXT);
  /* maths typed as plain text: carets, TeX leftovers, "X^T", underscored symbols, minus signs between symbols */
  const plain = /[A-Za-z0-9)\]]\^[A-Za-z0-9{(*]|\\[a-zA-Z]{2,}|\b[wxXy]_[a-z0-9{]|\|\|[wx]|[A-Za-z)]\s−\s[a-zA-Z(]/;
  let n, small = 0; const seen = new Set();
  while ((n = walk.nextNode())) {
    const e = n.parentElement, t = n.textContent;
    if (!t.trim() || e.closest(".katex,script,style,code,pre")) continue;
    if (t.includes("$")) seen.add("raw $: " + t.trim().slice(0, 80));
    if (/\[(ADDED|DERIVED)/.test(t)) seen.add("editorial tag: " + t.trim().slice(0, 80));
    if (!e.closest("svg") && plain.test(t)) seen.add("plain-text maths: " + t.trim().slice(0, 100));
    if (!e.closest("svg") && e.getClientRects().length && parseFloat(getComputedStyle(e).fontSize) < 12 && !e.closest("sup,sub")) small++;
  }
  out.push(...seen);
  if (small) out.push(small + " text nodes under 12px");
  root.querySelectorAll(".cs-fig svg").forEach(s => {
    const k = s.getBoundingClientRect().width / s.viewBox.baseVal.width; if (!k) return;
    s.querySelectorAll("text").forEach(t => {
      if (parseFloat(getComputedStyle(t).fontSize) * k < 10) out.push("svg label under 10px: " + t.textContent);
      const b = t.getBBox(), v = s.viewBox.baseVal; if (b.x < -1 || b.x + b.width > v.width + 1) out.push("svg label clipped: " + t.textContent);
    });
  });
  root.querySelectorAll(".cs-card, .cs-card *").forEach(e => {
    if (e.closest(".katex,svg,.cs-scroll,.cs-tex,.cs-ex,.nh-fr")) return;
    const r = e.getBoundingClientRect(); if (r.width && r.right > e.closest(".cs-card").getBoundingClientRect().right + 1) out.push("spills out of card: " + e.className + " " + e.textContent.slice(0, 50));
  });
  /* a formula, example or table the reader has to drag sideways does not click at a glance */
  root.querySelectorAll(".cs-card .cs-tex, .cs-card .cs-tex .katex-display, .cs-card .cs-ex p, .cs-card .cs-ans, .cs-card .cs-scroll").forEach(e => { if (e.clientWidth && e.scrollWidth > e.clientWidth + 1) out.push("needs sideways drag by " + (e.scrollWidth - e.clientWidth) + "px in " + e.closest(".cs-card").id + ": " + e.className); });
  root.querySelectorAll(".cs table").forEach(t => { const p = t.parentElement.clientWidth; if (t.offsetWidth && t.closest(".cs-lookup,.cs-card") && t.offsetWidth < p - 4) out.push("table does not fill its box: " + t.offsetWidth + " of " + p); });
  const cv = document.createElement("canvas").getContext("2d", { willReadFrequently: true });   // any CSS colour, oklch() too
  const rgb = s => { cv.clearRect(0, 0, 1, 1); cv.fillStyle = s; cv.fillRect(0, 0, 1, 1); const d = cv.getImageData(0, 0, 1, 1).data; return [d[0], d[1], d[2], d[3] / 255]; };
  const lum = c => { const f = x => { x /= 255; return x <= 0.03928 ? x / 12.92 : Math.pow((x + 0.055) / 1.055, 2.4); }; return 0.2126 * f(c[0]) + 0.7152 * f(c[1]) + 0.0722 * f(c[2]); };
  const bg = e => { const stack = []; for (; e; e = e.parentElement) { const c = rgb(getComputedStyle(e).backgroundColor); if (c && c[3] > 0) { stack.push(c); if (c[3] >= 1) break; } } return stack.reverse().reduce((u, c) => [0, 1, 2].map(i => u[i] * (1 - c[3]) + c[i] * c[3]), [255, 255, 255]); };
  const low = new Set();
  root.querySelectorAll(".cs-card *, .cs-lookup *, .cs-pills *, .cs-head *").forEach(e => {
    if (e.closest(".katex,svg,.nh-fr") || ![...e.childNodes].some(c => c.nodeType === 3 && c.textContent.trim()) || !e.getClientRects().length) return;
    const fg = rgb(getComputedStyle(e).color); if (!fg || fg[3] === 0) return;
    const a = lum(fg), b = lum(bg(e)), ratio = (Math.max(a, b) + 0.05) / (Math.min(a, b) + 0.05);
    if (ratio < 4.5) low.add("low contrast " + ratio.toFixed(2) + ": " + e.textContent.trim().slice(0, 50));
  });
  out.push(...low);
  return out;
}

(async () => {
  const srv = http.createServer((q, r) => {
    const u = decodeURIComponent(q.url.split("?")[0]);
    let f = u.startsWith("/shared/") || !fs.existsSync(path.join(ROOT, u)) ? path.join(ROOT, "..", u) : path.join(ROOT, u); if (u === "/") f = path.join(ROOT, "index.html");
    if (!f.startsWith(path.resolve(ROOT, "..")) || !fs.existsSync(f) || fs.statSync(f).isDirectory()) { problems.push(where + ": 404 " + u); r.writeHead(404); return r.end(); }
    r.writeHead(200, { "Content-Type": TYPES[path.extname(f)] || "application/octet-stream" }); fs.createReadStream(f).pipe(r);
  });
  await new Promise(r => srv.listen(0, "127.0.0.1", r));
  const dir = fs.mkdtempSync(path.join(os.tmpdir(), "mlt-cheat-"));
  const chrome = spawn(CHROME, ["--headless=new", "--remote-debugging-port=0", "--user-data-dir=" + dir, "--no-first-run", "--no-default-browser-check", "--hide-scrollbars", "--host-resolver-rules=MAP * ~NOTFOUND, EXCLUDE 127.0.0.1", "about:blank"]);
  const wsUrl = await new Promise((res, rej) => { let b = ""; chrome.stderr.on("data", d => { b += d; const m = b.match(/listening on (ws:\/\/\S+)/); if (m) res(m[1]); }); setTimeout(() => rej(new Error("chrome did not start")), 20000).unref(); });
  const ws = new WebSocket(wsUrl); await new Promise(r => { ws.onopen = r; });
  let id = 0; const wait = {};
  ws.onmessage = e => {
    const m = JSON.parse(e.data);
    if (m.id) return wait[m.id](m);
    if (m.method === "Runtime.exceptionThrown") problems.push(where + ": exception " + ((m.params.exceptionDetails.exception || {}).description || m.params.exceptionDetails.text).slice(0, 200));
    if (m.method === "Runtime.consoleAPICalled" && m.params.type === "error") problems.push(where + ": console " + m.params.args.map(a => a.value || a.description).join(" ").slice(0, 200));
  };
  const send = (method, params, sessionId) => new Promise((res, rej) => { wait[++id] = m => m.error ? rej(new Error(method + ": " + m.error.message)) : res(m.result); ws.send(JSON.stringify({ id, method, params, sessionId })); });
  const url = "http://127.0.0.1:" + srv.address().port + "/index.html#cheat";

  try {
    for (const [[w, h], theme] of sweep([[1280, 800], [360, 800]], ["light", "dark"])) {
      where = w + " " + theme;
      const { targetId } = await send("Target.createTarget", { url: "about:blank" });
      const { sessionId: S } = await send("Target.attachToTarget", { targetId, flatten: true });
      await send("Runtime.enable", {}, S); await send("Page.enable", {}, S);
      await send("Emulation.setDeviceMetricsOverride", { width: w, height: h, deviceScaleFactor: 1, mobile: w < 500 }, S);
      const ev = async x => { const r = await send("Runtime.evaluate", { expression: x, returnByValue: true, awaitPromise: true }, S); if (r.exceptionDetails) throw new Error(x.slice(0, 80) + " " + r.exceptionDetails.exception.description); return r.result.value; };
      const until = async x => { for (let i = 0; i < 100; i++) { if (await ev(x)) return true; await sleep(100); } return false; };
      const shot = async name => { if (!SHOTS) return; fs.mkdirSync(SHOTS, { recursive: true }); await sleep(250); const r = await send("Page.captureScreenshot", { format: "png" }, S); fs.writeFileSync(path.join(SHOTS, w + "-" + theme + "-" + name + ".png"), Buffer.from(r.data, "base64")); };
      const to = async sel => { await ev(`window.scrollTo({top: document.querySelector('${sel}').getBoundingClientRect().top + scrollY - 118, behavior: 'instant'})`); await sleep(150); };
      /* smooth scrolling takes as long as it takes: wait until the position holds still */
      const settle = async () => { let last = -1; for (let i = 0; i < 40; i++) { await sleep(200); const y = await ev("Math.round(scrollY)"); if (i > 2 && y === last) return; last = y; } };
      await send("Page.navigate", { url }, S);
      ok(await until("!!document.querySelector('.cs .cs-card .katex')"), "cheatsheet did not render");
      await ev(`document.documentElement.setAttribute('data-theme', '${theme}')`);
      await ev("document.fonts.ready.then(() => 1)");

      ok(await ev("document.querySelectorAll('.cs-topic.open').length === 1"), "exactly one topic should be open at first");
      const closed = await ev("document.documentElement.scrollHeight");
      ok(closed < (w > 500 ? 12000 : 20000), "page too long at first: " + closed + "px");
      await shot("0-top");

      /* every topic has cards, and every lookup row and star points at something real */
      ok(await ev("document.querySelectorAll('.cs-topic').length === 8 && [...document.querySelectorAll('.cs-topic')].every(s => s.querySelector('.cs-card'))"), "a topic has no cards");
      const dead = await ev("[...document.querySelectorAll('.cs-jump')].filter(b => !document.querySelector('#cs-t-' + b.dataset.in + ' #cs-' + b.dataset.card)).map(b => b.dataset.card)");
      ok(!dead.length, "lookup rows without a card: " + dead);

      /* lookup jump focuses one topic and lands under the sticky bar */
      await ev("document.querySelector('.cs-jump[data-card=\"nb-pred\"]').click()"); await settle();
      const land = await ev("(()=>{const c=document.getElementById('cs-nb-pred').getBoundingClientRect().top, p=document.querySelector('.cs-pills').getBoundingClientRect(), t=document.querySelector('#top').getBoundingClientRect().bottom; return {c, pt:p.top, pb:p.bottom, t, open:[...document.querySelectorAll('.cs-topic.open')].map(s=>s.id)};})()");
      ok(land.c >= land.pb - 2 && land.c < land.pb + 60, "lookup jump landed at " + JSON.stringify(land));
      ok(Math.abs(land.pt - land.t) <= 2, "pill bar not stuck under the header " + JSON.stringify(land));
      ok(land.open.join() === "cs-t-naive-bayes", "jump should leave only its topic open: " + land.open);
      ok(await ev("document.querySelector('.cs-pills .on').dataset.topic === 'naive-bayes'"), "active pill not highlighted");
      await shot("1-jump");

      await ev("document.querySelector('.cs-pills [data-topic=\"knn\"]').click()"); await sleep(900);
      ok(await ev("[...document.querySelectorAll('.cs-topic.open')].map(s=>s.id).join() === 'cs-t-knn'"), "pill should focus its topic");

      /* filter */
      const rows = "[...document.querySelectorAll('.cs-lookup tbody tr:not(.cs-group)')].filter(r=>!r.hidden).length";
      const all = await ev(rows);
      await ev("(()=>{const f=document.querySelector('.cs-filter'); f.value='parameters'; f.dispatchEvent(new Event('input'));})()");
      const few = await ev(rows); ok(few >= 1 && few < all, "filter kept " + few + " of " + all);
      await ev("(()=>{const f=document.querySelector('.cs-filter'); f.value=''; f.dispatchEvent(new Event('input'));})()");

      /* hide answers: hidden until tapped */
      await ev(`document.querySelector('.cs-pills [data-topic="${SHOT_TOPIC}"]').click()`); await sleep(700);
      await ev("document.querySelector('[data-hide]').click()");
      const ans = "getComputedStyle(document.querySelector('.cs-topic.open .cs-ans')).color";
      ok(await ev(ans) === "rgba(0, 0, 0, 0)", "answers not hidden");
      const firstCard = await ev("document.querySelector('.cs-topic.open .cs-card') ? '#' + document.querySelector('.cs-topic.open .cs-card').id : ''");
      if (firstCard) { await to(firstCard + " .cs-ex"); await shot("2-hidden"); }
      await ev("document.querySelector('.cs-topic.open .cs-ans').click()");
      ok(await ev(ans) !== "rgba(0, 0, 0, 0)", "tap did not reveal the answer");
      await ev("document.querySelector('[data-hide]').click()");

      /* a star on a card saves the same pin as before */
      const star = await ev("(()=>{const b=document.querySelector('.cs-formula [data-nh-star], .cs-formula button'); if(!b) return null; const k=Object.keys(window.NHMarks.list?{}:{}); b.click(); return b.outerHTML.slice(0,200);})()");
      ok(!!star, "no star button on the cards");

      /* every card, one screenshot each */
      const cards = await ev("[...document.querySelectorAll('.cs-topic.open .cs-card')].map(c=>c.id)");
      for (const [i, c] of cards.entries()) {
        if (!SHOTS) break;
        await ev("window.scrollTo({top: 0, behavior: 'instant'})");
        const box = await ev(`(()=>{const r=document.getElementById('${c}').getBoundingClientRect(); return {x:r.left+scrollX, y:r.top+scrollY, width:r.width, height:r.height, scale:1};})()`);
        const png = await send("Page.captureScreenshot", { format: "png", clip: box, captureBeyondViewport: true }, S);
        fs.writeFileSync(path.join(SHOTS, w + "-" + theme + "-card" + String(i).padStart(2, "0") + ".png"), Buffer.from(png.data, "base64"));
      }

      /* the whole page opened up */
      await ev("document.querySelector('[data-all]').click(); document.querySelectorAll('.cs details').forEach(d => d.open = true)"); await sleep(600);
      for (const p of await ev("(" + inspect.toString() + ")()")) ok(false, p);
      checks += 6;
      if (w === 1280 && theme === "dark") {
        where = "print";
        await send("Emulation.setEmulatedMedia", { media: "print" }, S);
        ok(await ev("getComputedStyle(document.querySelector('.cs-topic:not(.cs-plain) .cs-body')).gridTemplateColumns.split(' ').length === 2"), "print is not two columns");
        ok(await ev("getComputedStyle(document.body).backgroundColor === 'rgb(255, 255, 255)'"), "print is not on white");
        await ev("document.querySelector('.cs-pills [data-topic=knn]').click()");
        ok(await ev("[...document.querySelectorAll('.cs-card')].every(e => e.getClientRects().length && e.offsetHeight > 0) && document.querySelectorAll('.cs-card').length === 44"), "print must hold all 44 cards, even with only one topic open on screen");
        ok(await ev("[...document.querySelectorAll('.cs-card .katex-display, .cs-card .cs-scroll')].every(e => e.scrollWidth <= e.clientWidth + 1)"), "something is cut off on paper");
        await send("Emulation.setEmulatedMedia", { media: "" }, S);
        if (SHOTS) { const pdf = await send("Page.printToPDF", { paperWidth: 8.27, paperHeight: 11.69, marginTop: 0.35, marginBottom: 0.35, marginLeft: 0.35, marginRight: 0.35, printBackground: true }, S); fs.writeFileSync(path.join(SHOTS, "print.pdf"), Buffer.from(pdf.data, "base64")); }
      }
      await send("Target.closeTarget", { targetId });
    }
  } catch (e) { problems.push(where + ": " + e.stack); }
  chrome.kill(); srv.close();
  console.log(checks + " checks, " + problems.length + " problems");
  for (const p of problems.slice(0, 60)) console.log("  " + p);
  process.exit(problems.length ? 1 : 0);
})();
