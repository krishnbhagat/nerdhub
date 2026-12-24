#!/usr/bin/env node
/* Browser gate for the visual cheat sheet (#cheatsheet): 1280x800 and 360x800, light and dark, then print.
 * No console errors or 404s, no sideways page scroll, code blocks scroll inside their box, no word split inside a table,
 * no raw "$", markdown or editorial tags, diagram labels readable, text contrast, every lookup jump lands on a real card,
 * every concept with PYQ marks has a card, sticky pills, filter, hide answers, print layout.
 * Needs Node 22+ and Google Chrome (or CHROME=/path). No npm packages. The server takes a free port.
 * Usage: node tests/cheatsheet_browser_test.js [--shots <dir>] */
"use strict";
const http = require("http"), fs = require("fs"), path = require("path"), os = require("os"), { spawn } = require("child_process");
const ROOT = path.resolve(__dirname, "..");
const SHOTS = process.argv.includes("--shots") ? process.argv[process.argv.indexOf("--shots") + 1] : "";
const CHROME = process.env.CHROME || ["/Applications/Google Chrome.app/Contents/MacOS/Google Chrome", "/usr/bin/google-chrome", "/usr/bin/chromium"].find(p => fs.existsSync(p));
const TYPES = { ".html": "text/html", ".js": "text/javascript", ".css": "text/css", ".svg": "image/svg+xml", ".woff2": "font/woff2", ".woff": "font/woff", ".ttf": "font/ttf" };
const problems = [];
let checks = 0, where = "start";
const ok = (c, m) => { checks++; if (!c) problems.push(where + ": " + m); };
const { sweep } = require("../../tests/pace");
const sleep = ms => new Promise(r => setTimeout(r, ms));

/* runs in the page with every topic opened */
function inspect(print) {
  const root = document.querySelector(".cs"), out = [];
  if (document.documentElement.scrollWidth > innerWidth + 1) out.push("sideways page scroll " + document.documentElement.scrollWidth);
  if (root.querySelector(".katex-error")) out.push("KaTeX error");
  const walk = document.createTreeWalker(root, NodeFilter.SHOW_TEXT);
  let n, small = 0; const seen = new Set();
  while ((n = walk.nextNode())) {
    const e = n.parentElement, t = n.textContent;
    if (!t.trim() || e.closest(".katex,script,style")) continue;
    if (/\[(SRC|DERIVED|ADDED|FLAG)\]|\[assert:/.test(t)) seen.add("editorial tag: " + t.trim().slice(0, 80));
    if (e.closest("code,pre,.cs-ans,.s-code")) continue;
    if (t.includes("$")) seen.add("raw $: " + t.trim().slice(0, 80));
    if (/\*\*|`/.test(t)) seen.add("raw markdown: " + t.trim().slice(0, 80));
    if (!print && !e.closest("svg") && e.getClientRects().length && parseFloat(getComputedStyle(e).fontSize) < 11) small++;
  }
  out.push(...seen);
  if (small) out.push(small + " text nodes under 11px");
  /* no word may be split over two lines inside a table or a key list */
  const split = new Set();
  root.querySelectorAll("td, th, .cs-key dt, .cs-key dd").forEach(cell => {
    const w = document.createTreeWalker(cell, NodeFilter.SHOW_TEXT); let t;
    while ((t = w.nextNode())) {
      const re = /\S+/g; let m;
      while ((m = re.exec(t.textContent))) {
        const r = document.createRange(); r.setStart(t, m.index); r.setEnd(t, m.index + m[0].length);
        const tops = [...r.getClientRects()].filter(q => q.width > 0.5).map(q => Math.round(q.top));
        if (tops.length && Math.max(...tops) - Math.min(...tops) > 5) split.add("word split in a table: " + m[0]);
      }
    }
  });
  out.push(...split);
  root.querySelectorAll(".cs-card").forEach(card => {
    const c = card.getBoundingClientRect(); if (!c.width) return;
    card.querySelectorAll("*").forEach(e => {
      if (e.closest("svg")) return;
      const inner = e.parentElement.closest("pre,.cs-scroll"); if (inner && !print) return;
      const r = e.getBoundingClientRect(); if (r.width && r.right > c.right + 1) out.push("spills out of " + card.id + ": " + (e.className || e.tagName) + " " + e.textContent.slice(0, 40));
    });
    card.querySelectorAll(".cs-tex").forEach(e => { if (e.clientWidth && e.scrollWidth > e.clientWidth + 1) out.push("formula needs sideways drag in " + card.id + " by " + (e.scrollWidth - e.clientWidth)); });
    /* a code block may scroll inside itself; a table or an answer should not have to */
    card.querySelectorAll(print ? "pre,.cs-scroll,.cs-steps" : ".cs-scroll,.cs-steps").forEach(e => { if (e.clientWidth && e.scrollWidth > e.clientWidth + 1) out.push((print ? "cut off on paper in " : "table needs sideways drag in ") + card.id + " by " + (e.scrollWidth - e.clientWidth)); });
    card.querySelectorAll("pre").forEach(p => { if (!print && getComputedStyle(p).overflowX !== "auto") out.push("code block cannot scroll in " + card.id); });
  });
  root.querySelectorAll(".cs-fig svg").forEach(s => {
    const k = s.getBoundingClientRect().width / s.viewBox.baseVal.width; if (!k) return;
    const v = s.viewBox.baseVal, boxes = [];
    s.querySelectorAll("text").forEach(t => {
      if (parseFloat(getComputedStyle(t).fontSize) * k < (print ? 7 : 10)) out.push("svg label under 10px: " + t.textContent);
      const b = t.getBBox();
      if (b.x < -0.5 || b.y < -0.5 || b.x + b.width > v.width + 0.5 || b.y + b.height > v.height + 0.5) out.push("svg label clipped: " + t.textContent);
      for (const o of boxes) if (Math.min(b.x + b.width, o.b.x + o.b.width) - Math.max(b.x, o.b.x) > 1 && Math.min(b.y + b.height, o.b.y + o.b.height) - Math.max(b.y, o.b.y) > 2) out.push("svg labels overlap: " + t.textContent + " / " + o.t);
      boxes.push({ b, t: t.textContent });
      s.querySelectorAll("rect").forEach(q => { const x = +q.getAttribute("x"), y = +q.getAttribute("y"), w = +q.getAttribute("width"), h = +q.getAttribute("height"), cx = b.x + b.width / 2, cy = b.y + b.height / 2;
        if (cx > x && cx < x + w && cy > y && cy < y + h && b.width > w - 4) out.push("svg label wider than its box: " + t.textContent); });
    });
  });
  const cv = document.createElement("canvas").getContext("2d", { willReadFrequently: true });   // any CSS colour, oklch() too
  const rgb = s => { cv.clearRect(0, 0, 1, 1); cv.fillStyle = s; cv.fillRect(0, 0, 1, 1); const d = cv.getImageData(0, 0, 1, 1).data; return [d[0], d[1], d[2], d[3] / 255]; };
  const lum = c => { const f = x => { x /= 255; return x <= 0.03928 ? x / 12.92 : Math.pow((x + 0.055) / 1.055, 2.4); }; return 0.2126 * f(c[0]) + 0.7152 * f(c[1]) + 0.0722 * f(c[2]); };
  const bg = e => { const stack = []; for (; e; e = e.parentElement) { const c = rgb(getComputedStyle(e).backgroundColor); if (c && c[3] > 0) { stack.push(c); if (c[3] >= 1) break; } } return stack.reverse().reduce((u, c) => [0, 1, 2].map(i => u[i] * (1 - c[3]) + c[i] * c[3]), [255, 255, 255]); };
  const low = new Set();
  root.querySelectorAll("*").forEach(e => {
    if (e.closest("svg") || ![...e.childNodes].some(c => c.nodeType === 3 && c.textContent.trim()) || !e.getClientRects().length) return;
    const fg = rgb(getComputedStyle(e).color); if (!fg || fg[3] === 0) return;
    const a = lum(fg), b = lum(bg(e)), ratio = (Math.max(a, b) + 0.05) / (Math.min(a, b) + 0.05);
    if (ratio < 4.5) low.add("low contrast " + ratio.toFixed(2) + ": " + e.textContent.trim().slice(0, 50));
  });
  out.push(...low);
  return [...new Set(out)];
}

(async () => {
  if (!CHROME) { console.error("No Chrome found; set CHROME=/path/to/chrome"); process.exit(2); }
  if (typeof WebSocket === "undefined") { console.error("Needs Node 22+ (global WebSocket)"); process.exit(2); }
  const srv = http.createServer((q, r) => {
    const u = decodeURIComponent(q.url.split("?")[0]);
    let f = u.startsWith("/shared/") || !fs.existsSync(path.join(ROOT, u)) ? path.join(ROOT, "..", u) : path.join(ROOT, u); if (u === "/") f = path.join(ROOT, "index.html");
    if (!f.startsWith(path.resolve(ROOT, "..") + path.sep) || !fs.existsSync(f) || fs.statSync(f).isDirectory()) { problems.push(where + ": 404 " + u); r.writeHead(404); return r.end(); }
    r.writeHead(200, { "Content-Type": TYPES[path.extname(f)] || "application/octet-stream" }); fs.createReadStream(f).pipe(r);
  });
  await new Promise(r => srv.listen(0, "127.0.0.1", r));
  const base = "http://127.0.0.1:" + srv.address().port + "/index.html";
  const dir = fs.mkdtempSync(path.join(os.tmpdir(), "mad1-cheat-"));
  const chrome = spawn(CHROME, ["--headless=new", "--remote-debugging-port=0", "--user-data-dir=" + dir, "--no-first-run", "--no-default-browser-check", "--hide-scrollbars", "--disable-background-networking", "--host-resolver-rules=MAP * ~NOTFOUND, EXCLUDE 127.0.0.1", "about:blank"]);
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
  let counts = null, ran = 0;

  try {
    for (const [[w, h], theme] of sweep([[1280, 800], [360, 800]], ["light", "dark"])) {
      where = w + " " + theme;
      const { targetId } = await send("Target.createTarget", { url: "about:blank" });
      const { sessionId: S } = await send("Target.attachToTarget", { targetId, flatten: true });
      await send("Runtime.enable", {}, S); await send("Page.enable", {}, S);
      await send("Emulation.setDeviceMetricsOverride", { width: w, height: h, deviceScaleFactor: 1, mobile: w < 500 }, S);
      const ev = async x => { const r = await send("Runtime.evaluate", { expression: x, returnByValue: true, awaitPromise: true }, S); if (r.exceptionDetails) throw new Error(x.slice(0, 80) + " " + r.exceptionDetails.exception.description); return r.result.value; };
      const until = async x => { for (let i = 0; i < 100; i++) { try { if (await ev(x)) return true; } catch (e) { } await sleep(100); } return false; };
      const settle = async () => { let last = -1; for (let i = 0; i < 40; i++) { await sleep(150); const y = await ev("Math.round(scrollY)"); if (i > 2 && y === last) return; last = y; } };
      const shot = async (name, clip) => {
        if (!SHOTS) return; fs.mkdirSync(SHOTS, { recursive: true }); await sleep(200);
        const r = await send("Page.captureScreenshot", clip ? { format: "png", clip, captureBeyondViewport: true } : { format: "png" }, S);
        fs.writeFileSync(path.join(SHOTS, w + "-" + theme + "-" + name + ".png"), Buffer.from(r.data, "base64"));
      };
      await send("Page.navigate", { url: base + "#cheatsheet" }, S);
      ok(await until("document.documentElement.dataset.ready==='1' && !!document.querySelector('.cs .cs-card:not(.cs-plain)')"), "cheat sheet did not render");
      await ev(`APP.setTheme(${theme === "dark"}); document.fonts.ready.then(() => 1)`); await sleep(300);

      const done = await ev("APP.CHEAT_TOPICS");
      ok(await ev("document.querySelectorAll('.cs-topic.open').length === 1"), "exactly one topic should be open at first");
      ok(await ev("document.documentElement.scrollWidth <= innerWidth + 1"), "sideways scroll at first view");
      ok(await ev("[...document.querySelectorAll('.cs code, .cs-ans')].every(e => getComputedStyle(e).fontVariantLigatures === 'none')"), "code ligatures would turn >= into one symbol");
      ok(await ev("(()=>{const m=APP.countsFor(APP.exam()).topics, a=[...document.querySelectorAll('.cs-topic')].map(s=>(m[s.id.slice(5)]||{}).marks||0); return a.length===8 && a.every((x,i)=>!i||x<=a[i-1])})()"), "8 topics in marks order");
      for (const t of done) {
        const cov = await ev(`(()=>{const want=Object.keys(APP.conceptMarks('${t}')), have=[...document.querySelectorAll('#cs-t-${t} .cs-card')].flatMap(c=>c.dataset.concepts.split(' ')); return {miss: want.filter(k=>have.indexOf(k)<0), extra: have.filter(k=>want.indexOf(k)<0), n: want.length}})()`);
        ok(cov.n > 0 && !cov.miss.length && !cov.extra.length, t + " concept coverage " + JSON.stringify(cov));
      }
      await shot("0-top");

      /* every lookup jump lands on a real card, under the sticky bar */
      const jumps = await ev("[...document.querySelectorAll('.cs-jump')].map(b=>[b.dataset.in,b.dataset.card])");
      const dead = await ev("[...document.querySelectorAll('.cs-jump')].filter(b=>!document.querySelector('#cs-t-'+b.dataset.in+' #cs-'+b.dataset.card)).map(b=>b.dataset.card)");
      ok(jumps.length > 0 && !dead.length, "lookup rows without a card: " + dead);
      const cardsTotal = await ev("document.querySelectorAll('.cs-card:not(.cs-plain)').length");
      ok(await ev("[...document.querySelectorAll('.cs-card:not(.cs-plain)')].every(c=>document.querySelector('.cs-jump[data-card=\"'+c.id.slice(3)+'\"]'))"), "a card has no lookup row");
      counts = { jumps: jumps.length, dead: dead.length, cards: cardsTotal };
      const [jt, jc] = jumps[Math.floor(jumps.length / 2)];
      await ev(`document.querySelector('.cs-jump[data-card="${jc}"]').click()`); await settle();
      const land = await ev(`(()=>{const c=document.getElementById('cs-${jc}').getBoundingClientRect().top, p=document.querySelector('.cs-pills').getBoundingClientRect(); const bar=[...document.querySelectorAll('.topbar,.mtop')].filter(b=>getComputedStyle(b).display!=='none'&&/fixed|sticky/.test(getComputedStyle(b).position)).map(b=>b.getBoundingClientRect().bottom); return {c, pt:p.top, pb:p.bottom, bar:Math.max(0,...bar)}})()`);
      ok(land.c >= land.pb - 2 && land.c < land.pb + 60, "lookup jump landed at " + JSON.stringify(land));
      ok(Math.abs(land.pt - land.bar) <= 2, "pill bar not stuck under the header " + JSON.stringify(land));
      ok(await ev(`document.querySelector('.cs-pills .on').dataset.topic === '${jt}'`), "active pill not highlighted");
      await shot("1-jump");
      await ev("document.querySelector('.cs-pills [data-topic=\"db-sql\"]').click()"); await settle();
      ok(await ev("[...document.querySelectorAll('.cs-topic.open')].map(s=>s.id).join() === 'cs-t-db-sql'"), "pill should open its topic and close the others");

      const rows = "[...document.querySelectorAll('.cs-lookup tbody tr:not(.cs-group)')].filter(r=>!r.hidden).length";
      const all = await ev(rows);
      const type = v => ev(`(()=>{const f=document.querySelector('.cs-filter'); f.value=${JSON.stringify(v)}; f.dispatchEvent(new Event('input'));})()`);
      await type("url_for"); const few = await ev(rows); ok(few >= 1 && few < all, "filter kept " + few + " of " + all);
      await type("zzzz"); ok(await ev("!document.querySelector('.cs-none').hidden"), "no-match message missing"); await type("");

      await ev(`document.querySelector('.cs-pills [data-topic="${done[0]}"]').click()`); await settle();
      await ev("document.querySelector('[data-hide]').click()");
      const blur = "getComputedStyle(document.querySelector('.cs-topic.open .cs-ans>span')).filter";
      ok(/blur/.test(await ev(blur)), "answers not blurred");
      await ev("window.scrollTo({top: document.querySelector('.cs-topic.open .cs-steps').getBoundingClientRect().top + scrollY - 300, behavior: 'instant'})"); await shot("2-hidden");
      await ev("document.querySelector('.cs-topic.open .cs-ans').click()");
      ok(await ev(blur) === "none", "tap did not reveal the answer");
      await ev("document.querySelector('[data-hide]').click()");

      await ev("document.querySelector('[data-all]').click()"); await sleep(400);
      /* on a laptop every code line should be readable without dragging; only phones may scroll inside the block */
      if (w > 500) ok(await ev("[...document.querySelectorAll('.cs-card pre')].filter(p => p.scrollWidth > p.clientWidth + 1).map(p => p.closest('.cs-card').id + ' by ' + (p.scrollWidth - p.clientWidth)).join()") === "", "code cut off at 1280: " + await ev("[...document.querySelectorAll('.cs-card pre')].filter(p => p.scrollWidth > p.clientWidth + 1).map(p => p.closest('.cs-card').id + ' by ' + (p.scrollWidth - p.clientWidth)).join()"));
      ok(await ev("document.querySelectorAll('.cs-topic.open').length === 8"), "open all failed");
      for (const p of await ev("(" + inspect.toString() + ")(false)")) ok(false, p);
      checks += 6;

      if (SHOTS) {
        await ev("window.scrollTo({top: 0, behavior: 'instant'})");
        const boxOf = sel => ev(`(()=>{const r=document.querySelector('${sel}').getBoundingClientRect(); return {x:r.left+scrollX, y:r.top+scrollY, width:r.width, height:r.height, scale:1};})()`);
        await shot("3-lookup", await boxOf(".cs-lookup"));
        for (const c of await ev("[...document.querySelectorAll('.cs-card:not(.cs-plain)')].map(c=>c.id)")) await shot("card-" + c, await boxOf("#" + c));
      }

      if (theme === "dark" && w === 1280) {
        where = "print";
        await send("Emulation.setDeviceMetricsOverride", { width: 726, height: 1000, deviceScaleFactor: 1, mobile: false }, S);
        await ev("document.querySelector('[data-all]').click(); document.querySelector('[data-hide]').click()");
        await send("Emulation.setEmulatedMedia", { media: "print" }, S); await sleep(400);
        ok(await ev("[...document.querySelectorAll('.cs-body')].every(b => getComputedStyle(b).display === 'grid' && getComputedStyle(b).gridTemplateColumns.split(' ').length === 2)"), "print is not a two-column grid");
        ok(await ev("getComputedStyle(document.body).backgroundColor === 'rgb(255, 255, 255)' && (function(e){var x=document.createElement('canvas').getContext('2d');x.fillStyle=getComputedStyle(e).backgroundColor;x.fillRect(0,0,1,1);return 'rgb('+[].slice.call(x.getImageData(0,0,1,1).data,0,3).join(', ')+')'})(document.querySelector('.cs-card')) === 'rgb(255, 255, 255)'"), "print is not on white");
        ok(await ev("[...document.querySelectorAll('.cs-card')].every(e => e.offsetHeight > 0)"), "print must hold every card, even with topics closed on screen");
        ok(await ev("[...document.querySelectorAll('.cs-card')].every(e => getComputedStyle(e).breakInside === 'avoid')"), "a card may break across pages");
        ok(await ev("getComputedStyle(document.querySelector('.cs-ans>span')).filter === 'none'"), "answers blurred on paper");
        ok(await ev("[...document.querySelectorAll('#app-top,.mtop,.mbar,.stabs,.cs-pills,.cs-bar,.cs-filter,footer')].every(e => !e.getClientRects().length)"), "screen chrome printed");
        for (const p of await ev("(" + inspect.toString() + ")(true)")) ok(false, p);
        if (SHOTS) { const pdf = await send("Page.printToPDF", { preferCSSPageSize: true, printBackground: true }, S); fs.writeFileSync(path.join(SHOTS, "print.pdf"), Buffer.from(pdf.data, "base64")); }
        await send("Emulation.setEmulatedMedia", { media: "" }, S);
      }

      /* the topic's Revise shows its cards, and a deep link opens that topic */
      where = w + " " + theme + " links";
      await ev(`location.hash='#topic/${done[done.length - 1]}/cheat'`);
      ok(await until(`!!document.querySelector('#main .cs-single .cs-card')&&document.querySelector('#main .cs-single .cs-card').getClientRects().length>0`), "no cards in the topic's Revise");
      await ev(`location.hash='#cheatsheet/${done[done.length - 1]}'`);
      ok(await until(`!!document.querySelector('#cs-t-${done[done.length - 1]}.open .cs-card')`), "deep link did not open its topic");
      /* cards about the browser (CSS, DOM, validation) are run here, in a frame holding the card's own HTML */
      if (w === 1280 && theme === "light") {
        where = "browser examples";
        await ev("location.hash='#cheatsheet'"); await until("!!document.querySelector('.cs .cs-card')");
        const list = await ev("[].concat.apply([], APP.CHEAT_TOPICS.map(t => CHEATDATA[t].cards)).filter(c => c.ex.run === 'browser').map(c => ({id: c.id, html: c.ex.code, steps: c.ex.steps.concat(c.claims || [])}))");
        for (const c of list) {
          await ev(`new Promise(res => { const f = document.createElement('iframe'); f.id = 'cs-run'; f.style.cssText = 'position:fixed;left:0;top:0;z-index:99999'; f.onload = () => setTimeout(res, 50); f.srcdoc = ${JSON.stringify(c.html)}; document.body.appendChild(f); })`);
          for (const [call, want] of c.steps) {
            let got;
            const typed = call.match(/^type "(.*)"$/);   /* real key presses: minlength ignores values set by script */
            if (typed) {
              await ev("(() => { const w = document.getElementById('cs-run').contentWindow, i = w.document.querySelector('input'); w.focus(); i.value = ''; i.focus(); })()");
              for (const ch of typed[1]) await send("Input.dispatchKeyEvent", { type: "char", text: ch }, S);
              got = await ev("document.getElementById('cs-run').contentWindow.document.querySelector('input').matches(':valid') ? 'green' : 'red'");
            } else got = await ev(`(() => { try { return String(document.getElementById('cs-run').contentWindow.eval(${JSON.stringify(call)})); } catch (e) { return e.name; } })()`);
            ok(got === want, c.id + ": " + call + " shows " + JSON.stringify(want) + " but the browser gives " + JSON.stringify(got));
          }
          await ev("document.getElementById('cs-run').remove()");
          ran++;
        }
      }
      await send("Target.closeTarget", { targetId });
    }
  } catch (e) { problems.push(where + ": " + e.stack); }
  chrome.kill(); srv.close();
  console.log(ran + " browser-run cards");
  if (counts) console.log(counts.cards + " cards, " + counts.jumps + " lookup jumps, " + (counts.jumps - counts.dead) + " resolve");
  console.log(checks + " checks, " + problems.length + " problems");
  for (const p of problems.slice(0, 60)) console.log("  " + p);
  process.exit(problems.length ? 1 : 0);
})();
