#!/usr/bin/env node
/* Browser checks for the cheat sheet: #cheatsheet and a topic's cheat tab, at 1280 and 360 px, light and dark, plus print.
 * Needs Chrome and a Node with a built-in WebSocket (Node 22 or later).
 * Usage: node tests/cheat_browser_test.js [--shots DIR] */
"use strict";
const http = require("http"), fs = require("fs"), path = require("path"), os = require("os"), { spawn } = require("child_process");
const ROOT = path.resolve(__dirname, "..", "..");   /* nerdhub/, so ../shared resolves */
const SHOTS = process.argv.includes("--shots") ? path.resolve(process.argv[process.argv.indexOf("--shots") + 1]) : "";
const CHROME = process.env.CHROME || ["/Applications/Google Chrome.app/Contents/MacOS/Google Chrome", "/usr/bin/google-chrome", "/usr/bin/chromium"].find(p => fs.existsSync(p));
const TYPES = { ".html": "text/html", ".js": "text/javascript", ".css": "text/css", ".svg": "image/svg+xml", ".woff2": "font/woff2", ".woff": "font/woff", ".ttf": "font/ttf", ".json": "application/json" };
const { sweep } = require("../../tests/pace");
const sleep = ms => new Promise(r => setTimeout(r, ms));
let checks = 0; const problems = [], errors = [];
const ok = (name, cond, extra) => { checks++; if (!cond) problems.push(name + (extra !== undefined ? " " + JSON.stringify(extra) : "")); };
setTimeout(() => { console.error("cheat_browser_test: timed out"); process.exit(2); }, 290000).unref();

(async () => {
  if (!CHROME) { console.error("No Chrome found; set CHROME=/path/to/chrome"); process.exit(2); }
  const srv = http.createServer((q, s) => {
    let f = path.join(ROOT, decodeURIComponent(q.url.split("?")[0]));
    if (!f.startsWith(ROOT) || !fs.existsSync(f) || fs.statSync(f).isDirectory()) { s.writeHead(404); return s.end(); }
    s.writeHead(200, { "Content-Type": TYPES[path.extname(f)] || "application/octet-stream" }); fs.createReadStream(f).pipe(s);
  });
  await new Promise(r => srv.listen(0, "127.0.0.1", r));
  const BASE = "http://127.0.0.1:" + srv.address().port + "/mlf/index.html";
  const dir = fs.mkdtempSync(path.join(os.tmpdir(), "mlf-cheat-"));
  const proc = spawn(CHROME, ["--headless=new", "--remote-debugging-port=0", "--user-data-dir=" + dir, "--no-first-run", "--no-default-browser-check", "--disable-extensions", "--hide-scrollbars", "--host-resolver-rules=MAP * ~NOTFOUND, EXCLUDE 127.0.0.1", "about:blank"]);
  const url = await new Promise((r, j) => { let b = ""; proc.stderr.on("data", d => { b += d; const m = b.match(/DevTools listening on (ws:\/\/\S+)/); if (m) r(m[1]); }); proc.on("exit", () => j(new Error(b))); });
  const ws = new WebSocket(url); await new Promise(r => { ws.onopen = r; });
  let id = 0; const wait = {};
  ws.onmessage = e => {
    const m = JSON.parse(e.data);
    if (wait[m.id]) { wait[m.id](m); delete wait[m.id]; }
    const p = m.params || {};
    if (m.method === "Runtime.exceptionThrown") errors.push(p.exceptionDetails.exception && p.exceptionDetails.exception.description || p.exceptionDetails.text);
    if (m.method === "Runtime.consoleAPICalled" && (p.type === "error" || p.type === "assert")) errors.push(p.args.map(a => a.value || a.description).join(" "));
    if (m.method === "Network.responseReceived" && p.response.status >= 400) errors.push(p.response.status + " " + p.response.url);
  };
  const raw = (method, params, sessionId) => new Promise((r, j) => { wait[++id] = m => m.error ? j(new Error(method + ": " + m.error.message)) : r(m.result); ws.send(JSON.stringify({ id, method, params: params || {}, sessionId })); });
  const { targetId } = await raw("Target.createTarget", { url: "about:blank" });
  const { sessionId } = await raw("Target.attachToTarget", { targetId, flatten: true });
  const send = (m, p) => raw(m, p, sessionId);
  for (const m of ["Runtime.enable", "Page.enable", "Network.enable"]) await send(m);
  const ev = async x => { const r = await send("Runtime.evaluate", { expression: x, returnByValue: true, awaitPromise: true }); if (r.exceptionDetails) throw new Error(x + " " + r.exceptionDetails.text); return r.result.value; };
  const until = async x => { for (let i = 0; i < 100; i++) { if (await ev(x)) return true; await sleep(100); } return false; };
  const size = (w, h) => send("Emulation.setDeviceMetricsOverride", { width: w, height: h || 800, deviceScaleFactor: 1, mobile: w < 700 });
  const open = async (hash, theme) => {
    await send("Page.navigate", { url: "about:blank" }); await send("Page.navigate", { url: BASE + hash });
    ok(hash + " draws", await until("!!(window.APP&&!document.documentElement.dataset.loading&&document.querySelector('#main .cs, #main .box, #main .rv'))"));
    await ev("(function(){var d=document.getElementById('login-wall');if(d)d.remove();document.documentElement.setAttribute('data-theme','" + theme + "')})()");
    await ev("document.fonts.ready.then(function(){return 1})"); await sleep(250);
  };
  const shot = async (name, clipH) => {
    if (!SHOTS) return;
    const m = await ev("({w:innerWidth,h:document.documentElement.scrollHeight})");
    const r = await send("Page.captureScreenshot", clipH ? { format: "png", captureBeyondViewport: true, clip: { x: 0, y: 0, width: m.w, height: Math.min(clipH, m.h), scale: 1 } } : { format: "png" });
    fs.writeFileSync(path.join(SHOTS, name + ".png"), Buffer.from(r.data, "base64"));
  };
  const shotOf = async (sel, name) => {
    if (!SHOTS) return;
    const b = await ev("(function(){var r=document.querySelector('" + sel + "').getBoundingClientRect();return {x:r.left,y:r.top+scrollY,w:r.width,h:r.height}})()");
    const r = await send("Page.captureScreenshot", { format: "png", captureBeyondViewport: true, clip: { x: b.x, y: b.y, width: b.w, height: b.h, scale: 1 } });
    fs.writeFileSync(path.join(SHOTS, name + ".png"), Buffer.from(r.data, "base64"));
  };
  /* open everything, then look for overflow, raw LaTeX and small type */
  const layout = () => ev(`(function(){
    var M=document.getElementById('main'),c=M.querySelector('.cs');
    var small=[],svgSmall=[];
    c.querySelectorAll('*').forEach(function(e){ if(e.closest('.katex')||e.closest('svg')||!e.getClientRects().length)return;
      if([].some.call(e.childNodes,function(n){return n.nodeType===3&&n.textContent.trim()})&&parseFloat(getComputedStyle(e).fontSize)<12)small.push(e.className||e.tagName)});
    c.querySelectorAll('svg text').forEach(function(t){var s=t.ownerSVGElement,k=s.getBoundingClientRect().width/s.viewBox.baseVal.width;if(k&&parseFloat(getComputedStyle(t).fontSize)*k<10)svgSmall.push(t.textContent)});
    var clash=[];c.querySelectorAll('.cs-fig svg').forEach(function(s){var t=[].slice.call(s.querySelectorAll('text')).filter(function(x){return x.getClientRects().length}),b=s.getBoundingClientRect();
      t.forEach(function(x,i){var p=x.getBoundingClientRect();if(p.width&&(p.left<b.left-1||p.right>b.right+1))clash.push('outside '+x.textContent);
        t.slice(i+1).forEach(function(y){var q=y.getBoundingClientRect();if(p.width&&q.width&&p.left<q.right-1&&q.left<p.right-1&&p.top<q.bottom-2&&q.top<p.bottom-2)clash.push(x.textContent+' / '+y.textContent)})})});
    /* a shape left with the default black fill means a class has no style */
    c.querySelectorAll('.cs-fig rect,.cs-fig ellipse,.cs-fig circle,.cs-fig path').forEach(function(e){var f=getComputedStyle(e).fill;if(f==='rgb(0, 0, 0)')clash.push('unstyled '+e.tagName+' '+(e.getAttribute('class')||''))});
    var wide=[];c.querySelectorAll('.cs-tex,.cs-tex .katex-display,.cs-tex .katex-display>.katex').forEach(function(e){if(e.getClientRects().length&&e.clientWidth&&e.scrollWidth>e.clientWidth+1){var id=e.closest('.cs-card').id;if(wide.indexOf(id)<0)wide.push(id)}});
    var text=M.cloneNode(true);text.querySelectorAll('.katex').forEach(function(k){k.remove()});
    return {over:document.documentElement.scrollWidth-innerWidth,dollar:(text.textContent.match(/\\$/g)||[]).length,katex:M.querySelectorAll('.katex-error').length,small:small,svgSmall:svgSmall,clash:clash,wide:wide,cards:c.querySelectorAll('.cs-card').length,svgs:c.querySelectorAll('.cs-fig svg').length,tables:c.querySelectorAll('table').length}})()`);

  let counts = null;
  for (const [w, theme] of sweep([1280, 360], ["light", "dark"])) {
    const tag = w + "-" + theme;
    await size(w); await open("#cheatsheet", theme);
    await shot("page-" + tag);
    ok(tag + " one topic open at first", await ev("document.querySelectorAll('.cs-topic.open').length===1&&document.querySelector('.cs-topic.open').id==='cs-t-'+APP.examTopics(APP.exam()).filter(function(m){return CHEATDATA[m.id]})[0].id"));
    /* every jump button resolves to exactly one card, inside the topic it says it is in; card ids are unique */
    const J = await ev("(function(){var ids=[].map.call(document.querySelectorAll('.cs-card'),function(c){return c.id});var broken=[].filter.call(document.querySelectorAll('.cs-jump'),function(b){var n=document.getElementById('cs-'+b.dataset.card);return !n||!n.classList.contains('cs-card')||n.closest('.cs-topic').id!=='cs-t-'+b.dataset.in}).map(function(b){return b.dataset.card});var rows=Object.keys(CHEATDATA).reduce(function(s,k){return s+CHEATDATA[k].lookup.length},0);return {broken:broken,dupes:ids.length-new Set(ids).size,jumps:document.querySelectorAll('.cs-jump').length,rows:rows,orphans:ids.filter(function(i){return !document.querySelector('.cs-jump[data-card=\\''+i.slice(3)+'\\']')})}})()");
    ok(tag + " every lookup jump resolves to a card", !J.broken.length && J.jumps === J.rows && J.jumps > 0, J);
    ok(tag + " card ids unique", J.dupes === 0, J.dupes); ok(tag + " every card is reachable from the lookup", !J.orphans.length, J.orphans);
    await ev("document.querySelector('[data-all]').click()"); await sleep(150);
    const L = await layout(); counts = L;
    ok(tag + " no page overflow", L.over <= 0, L.over); ok(tag + " no raw $", L.dollar === 0, L.dollar); ok(tag + " no KaTeX error", L.katex === 0);
    ok(tag + " text at least 12px", !L.small.length, L.small.slice(0, 5)); ok(tag + " SVG labels at least 10px", !L.svgSmall.length, L.svgSmall.slice(0, 5));
    ok(tag + " SVG labels clear of each other", !L.clash.length, L.clash.slice(0, 5)); ok(tag + " formulas fit their box", !L.wide.length, L.wide);
    await ev("document.querySelector('[data-all]').click()");
    await ev("document.querySelector('[data-topic=pca]').click();scrollTo(0,0)"); await sleep(800);
    await shot("full-" + tag, 12000);
    if (SHOTS) for (const tid of await ev("Object.keys(CHEATDATA)")) {
      await ev("document.querySelector('[data-topic=\"" + tid + "\"]').click();scrollTo(0,0)"); await sleep(900);
      await shotOf("#cs-b-" + tid, "topic-" + tid + "-" + tag);
    }

    ok(tag + " filter narrows", await ev("(function(){var f=document.querySelector('.cs-filter');f.value='reconstruction';f.dispatchEvent(new Event('input'));var n=document.querySelectorAll('.cs-lookup tbody tr:not([hidden]):not(.cs-group)').length;f.value='zzzz';f.dispatchEvent(new Event('input'));var none=!document.querySelector('.cs-none').hidden;f.value='';f.dispatchEvent(new Event('input'));return n>=1&&n<document.querySelectorAll('.cs-jump').length&&none})()"));
    /* pills open one topic and close the rest */
    await ev("document.querySelector('[data-topic=svd]').click()"); await sleep(2500);
    ok(tag + " pill opens only its topic", await ev("[].map.call(document.querySelectorAll('.cs-topic.open'),function(s){return s.id}).join()==='cs-t-svd'"));
    await ev("document.querySelector('.cs-jump[data-card=pca-err]').click()"); await sleep(2500);
    ok(tag + " jump opens the card", await ev("(function(){var r=document.getElementById('cs-pca-err').getBoundingClientRect(),p=document.querySelector('.cs-pills').getBoundingClientRect();return document.querySelector('#cs-t-pca').classList.contains('open')&&r.top>=p.bottom-2&&r.top<p.bottom+90})()"),
      await ev("[Math.round(document.getElementById('cs-pca-err').getBoundingClientRect().top),Math.round(document.querySelector('.cs-pills').getBoundingClientRect().bottom)]"));
    ok(tag + " active pill follows", await ev("(document.querySelector('.cs-pills button.on')||{}).dataset.topic==='pca'"));
    await shot("jump-" + tag);
    /* hide answers blurs until tapped */
    await ev("document.querySelector('[data-hide]').click()");
    ok(tag + " answers hidden", await ev("(function(){var a=document.querySelector('#cs-pca-err .cs-ans');return getComputedStyle(a.querySelector('.katex')).color!==''&&getComputedStyle(a.firstElementChild).filter.indexOf('blur')>=0})()"));
    await shot("hidden-" + tag);
    await ev("document.querySelector('#cs-pca-err .cs-ans').click()");
    ok(tag + " tap reveals one answer", await ev("getComputedStyle(document.querySelector('#cs-pca-err .cs-ans').firstElementChild).filter==='none'&&getComputedStyle(document.querySelector('#cs-pca-cov .cs-ans').firstElementChild).filter!=='none'"));

    /* each topic tab shows that topic's cards and keeps the common mistakes table */
    for (const tid of ["eigen-diagonalization", "complex-matrices", "quadratic-forms", "svd", "pca", "optimization"]) {
      await open("#topic/" + tid + "/cheat", theme);
      const want = await ev("((window.CHEATDATA||{})['" + tid + "']||{cards:[]}).cards.length");
      if (!want) { ok(tag + " " + tid + " uncarded tab unchanged", await until("!!document.querySelector('#main .mcards')&&!document.querySelector('#main .cs')")); continue; }
      await until("!!document.querySelector('#main .cs-card')");
      const T = await layout();
      ok(tag + " " + tid + " tab cards", T.cards === want, T.cards); ok(tag + " " + tid + " tab no overflow", T.over <= 0, T.over); ok(tag + " " + tid + " tab no raw $", T.dollar === 0 && T.katex === 0, T.dollar);
      ok(tag + " " + tid + " tab keeps mistakes table", await ev("/Common mistakes/.test(document.querySelector('#rv-cheat').textContent)&&!document.querySelector('#rv-cheat').open"));
      if (tid === "pca") { await ev("document.querySelector('#main .cs').scrollIntoView({block:'start',behavior:'instant'})"); await sleep(200); await shot("tab-" + tag); }
    }
  }

  /* print: two columns, nothing blurred, both themes */
  await size(794, 1123);
  for (const theme of ["light", "dark"]) {
    await open("#cheatsheet", theme);
    await ev("document.querySelector('[data-hide]').click()");
    await send("Emulation.setEmulatedMedia", { media: "print" }); await sleep(300);
    ok("print " + theme + " two columns in every carded topic", await ev("Object.keys(CHEATDATA).every(function(k){var x={};document.querySelectorAll('#cs-b-'+k+' .cs-card').forEach(function(c){x[Math.round(c.getBoundingClientRect().left)]=1});return Object.keys(x).length===2})"));
    ok("print " + theme + " every topic shows", await ev("[].every.call(document.querySelectorAll('.cs-body'),function(b){return b.getClientRects().length>0})"));
    ok("print " + theme + " answers readable", await ev("getComputedStyle(document.querySelector('.cs-ans').firstElementChild).filter==='none'"));
    ok("print " + theme + " no sideways spill", await ev("document.documentElement.scrollWidth<=innerWidth"), await ev("document.documentElement.scrollWidth"));
    ok("print " + theme + " controls hidden", await ev("[].every.call(document.querySelectorAll('.cs .noprint'),function(e){return !e.getClientRects().length})"));
    ok("print " + theme + " ink on white cards", await ev("(function(){var s=getComputedStyle(document.querySelector('.cs-card'));return (function(e){var x=document.createElement('canvas').getContext('2d');x.fillStyle=getComputedStyle(e).backgroundColor;x.fillRect(0,0,1,1);return 'rgb('+[].slice.call(x.getImageData(0,0,1,1).data,0,3).join(', ')+')'})(document.querySelector('.cs-card'))==='rgb(255, 255, 255)'&&s.color==='rgb(17, 17, 17)'})()"), await ev("getComputedStyle(document.querySelector('.cs-card')).backgroundColor"));
    ok("print " + theme + " white paper", await ev("getComputedStyle(document.body).backgroundColor==='rgb(255, 255, 255)'"));
    if (SHOTS) {
      await shot("print-media-" + theme, 4000);
      const pdf = await send("Page.printToPDF", { paperWidth: 8.27, paperHeight: 11.69, marginTop: 0.35, marginBottom: 0.35, marginLeft: 0.35, marginRight: 0.35, printBackground: true });
      fs.writeFileSync(path.join(SHOTS, "print-" + theme + ".pdf"), Buffer.from(pdf.data, "base64"));
    }
    await send("Emulation.setEmulatedMedia", { media: "" });
  }

  /* Panic mode and the formula drawer still read the topic files */
  await size(1280); await send("Page.navigate", { url: "about:blank" }); await send("Page.navigate", { url: BASE + "#panic" });
  ok("panic page draws", await until("!!document.querySelector('[data-nhp=formulas]')"));

  ok("no console errors", !errors.length, errors.slice(0, 5));
  proc.kill(); srv.close();
  problems.forEach(p => console.log("FAIL " + p));
  console.log("cheat_browser_test: " + checks + " checks, " + problems.length + " failed; open page has " + counts.cards + " cards, " + counts.tables + " tables, " + counts.svgs + " SVGs");
  process.exit(problems.length ? 1 : 0);
})().catch(e => { console.error(e); process.exit(2); });
