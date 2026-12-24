#!/usr/bin/env node
/* Browser gate for #cheatsheet only (headless Chrome over the DevTools protocol, no npm; Node 22+ for WebSocket).
 * 1280x800 and 360x800, light and dark, then paper: console errors, page overflow, code boxes, table words, raw markup,
 * lookup links, filter, pills, Hide answers and the print layout.
 *     node tests/cheatsheet_browser_test.js            (SHOTS=/dir also writes screenshots and print.pdf; CHROME=/path) */
"use strict";
const http = require("http"), fs = require("fs"), path = require("path"), os = require("os"), vm = require("vm"), { spawn } = require("child_process");
const ROOT = path.resolve(__dirname, "..");
const SHOTS = process.env.SHOTS || "";
const CHROME = process.env.CHROME || ["/Applications/Google Chrome.app/Contents/MacOS/Google Chrome", "/usr/bin/google-chrome", "/usr/bin/chromium", "/usr/bin/chromium-browser"].find(p => fs.existsSync(p));
const TYPES = { ".html": "text/html", ".js": "text/javascript", ".css": "text/css", ".svg": "image/svg+xml", ".woff2": "font/woff2", ".woff": "font/woff", ".ttf": "font/ttf", ".json": "application/json" };
const DATA = {};
vm.runInNewContext(fs.readFileSync(path.join(ROOT, "js/data/cheat-data.js"), "utf8"), { window: { APP: DATA } });
const BUILT = Object.keys(DATA.cheat);
const CARDS = BUILT.reduce((n, t) => n + DATA.cheat[t].cards.length, 0), ROWS = BUILT.reduce((n, t) => n + DATA.cheat[t].lookup.length, 0);
const problems = [];
let checks = 0, where = "start";
const ok = (cond, what) => { checks++; if (!cond) problems.push(where + ": " + what); };
const { themesAt } = require("../../tests/pace");
const sleep = ms => new Promise(r => setTimeout(r, ms));

function serve() {
  return new Promise(res => {
    const srv = http.createServer((req, rsp) => {
      const u = decodeURIComponent(req.url.split("?")[0]);
      const f = u.startsWith("/shared/") || !fs.existsSync(path.join(ROOT, u)) ? path.join(ROOT, "..", u) : path.join(ROOT, u === "/" ? "index.html" : u);
      if (!f.startsWith(path.join(ROOT, "..")) || !fs.existsSync(f) || fs.statSync(f).isDirectory()) { rsp.writeHead(404); return rsp.end("not found"); }
      rsp.writeHead(200, { "Content-Type": TYPES[path.extname(f)] || "application/octet-stream" }); fs.createReadStream(f).pipe(rsp);
    });
    srv.listen(0, "127.0.0.1", () => res(srv));
  });
}
function launch() {
  return new Promise((res, rej) => {
    const dir = fs.mkdtempSync(path.join(os.tmpdir(), "cheat-chrome-"));
    const p = spawn(CHROME, ["--headless=new", "--remote-debugging-port=0", "--user-data-dir=" + dir, "--no-first-run", "--no-default-browser-check", "--disable-extensions", "--disable-background-networking", "--disable-component-update", "--disable-sync", "about:blank"], { stdio: ["ignore", "ignore", "pipe"] });
    let buf = "";
    p.stderr.on("data", d => { buf += d; const m = buf.match(/DevTools listening on (ws:\/\/\S+)/); if (m) res({ proc: p, ws: m[1], dir }); });
    setTimeout(() => rej(new Error("chrome did not start\n" + buf)), 20000);
  });
}

/* runs in the page: everything that can be wrong with the layout at this size */
const AUDIT = `(function(){
  var cs=document.querySelector(".page.cs"),W=document.documentElement.clientWidth,r={};
  r.overflow=Math.max(document.documentElement.scrollWidth,document.body.scrollWidth)-W;
  r.wide=[].filter.call(cs.querySelectorAll(".cs-card,.cs-lookup,.cs-fig,.cb,.cs-ans,.cs-strips"),function(e){var b=e.getBoundingClientRect();return b.width&&(b.right>W+1||b.left<-1)}).map(function(e){return e.className});
  r.code=[].filter.call(cs.querySelectorAll(".cb-pre,.cs-out"),function(e){return e.scrollWidth>e.clientWidth+1&&!/(auto|scroll)/.test(getComputedStyle(e).overflowX)}).length;
  r.scrolls=[].filter.call(cs.querySelectorAll(".cs-scroll"),function(e){return e.clientWidth&&e.scrollWidth>e.clientWidth+1}).map(function(e){return e.textContent.slice(0,40)});
  var broken=[],range=document.createRange();
  [].forEach.call(cs.querySelectorAll("th,td"),function(cell){
    var w=document.createTreeWalker(cell,NodeFilter.SHOW_TEXT),n;
    while((n=w.nextNode())){var re=/[^\\s-]+/g,m;while((m=re.exec(n.data))){range.setStart(n,m.index);range.setEnd(n,m.index+m[0].length);
      var tops=[].map.call(range.getClientRects(),function(x){return Math.round(x.top)});if(tops.some(function(t){return Math.abs(t-tops[0])>4}))broken.push(m[0])}}
  });
  r.broken=broken.slice(0,5);
  var text=cs.innerText;
  r.dollar=(text.match(/\\$/g)||[]).length;
  r.tags=text.match(/\\[(ADDED|DERIVED|FLAG|SRC)[^\\]]*\\]/g)||[];
  var prose=cs.cloneNode(true);[].forEach.call(prose.querySelectorAll("pre,code,.cs-out"),function(e){e.remove()});
  r.markup=prose.textContent.match(/\`|\\*\\*|undefined|\\[object|&(lt|gt|amp);/g)||[];
  r.small=[];[].forEach.call(cs.querySelectorAll(".cs-fig svg"),function(s){var k=s.getBoundingClientRect().width/s.viewBox.baseVal.width;if(!k)return;
    [].forEach.call(s.querySelectorAll("text"),function(t){var px=parseFloat(getComputedStyle(t).fontSize)*k;if(px<10)r.small.push(t.textContent+" "+px.toFixed(1));
      var b=t.getBBox(),v=s.viewBox.baseVal;if(b.x<-0.5||b.x+b.width>v.width+0.5)r.small.push("clipped "+t.textContent)})});
  return r;
})()`;

(async () => {
  if (!CHROME) { console.error("No Chrome found; set CHROME=/path/to/chrome"); process.exit(2); }
  const srv = await serve(), ORIGIN = "http://127.0.0.1:" + srv.address().port;
  const ch = await launch(), ws = new WebSocket(ch.ws);
  await new Promise((r, j) => { ws.onopen = r; ws.onerror = j; });
  // A stalled animation frame or font load must fail the step and release Chrome.
  process.once("exit", () => { if (!ch.proc.killed) ch.proc.kill(); });
  let id = 0, S = null; const wait = {};
  ws.onmessage = e => {
    const m = JSON.parse(e.data), p = m.params || {};
    if (m.id && wait[m.id]) { const w = wait[m.id]; clearTimeout(w.timer); delete wait[m.id]; return m.error ? w.j(new Error(m.error.message)) : w.r(m.result); }
    if (m.method === "Runtime.exceptionThrown") ok(false, "page error " + ((p.exceptionDetails.exception || {}).description || p.exceptionDetails.text));
    if (m.method === "Runtime.consoleAPICalled" && (p.type === "error" || p.type === "warning")) ok(false, "console." + p.type + " " + p.args.map(a => a.value || a.description).join(" "));
    if (m.method === "Log.entryAdded" && p.entry.level === "error" && String(p.entry.url).startsWith(ORIGIN)) ok(false, "log " + p.entry.text + " " + p.entry.url);
    if (m.method === "Fetch.requestPaused") {
      const local = p.request.url.startsWith(ORIGIN) || p.request.url.startsWith("data:");
      send(local ? "Fetch.continueRequest" : "Fetch.failRequest", local ? { requestId: p.requestId } : { requestId: p.requestId, errorReason: "InternetDisconnected" }).catch(() => {});
    }
  };
  const raw = (method, params, sessionId) => new Promise((r, j) => {
    const i = ++id;
    const timer = setTimeout(() => {
      delete wait[i];
      j(new Error(where + ": Chrome did not answer " + method + " within 60 seconds"));
    }, 60000);
    wait[i] = { r, j, timer };
    ws.send(JSON.stringify({ id: i, method, params: params || {}, sessionId }));
  });
  const send = (m, p) => raw(m, p, S);
  const { targetId } = await raw("Target.createTarget", { url: "about:blank" });
  S = (await raw("Target.attachToTarget", { targetId, flatten: true })).sessionId;
  await Promise.all(["Page.enable", "Runtime.enable", "Log.enable"].map(m => send(m)));
  await send("Fetch.enable", { patterns: [{ urlPattern: "*" }] });
  await send("Page.addScriptToEvaluateOnNewDocument", { source: 'Object.defineProperty(Navigator.prototype,"onLine",{get:function(){return false}})' });
  const ev = async expr => {
    const r = await send("Runtime.evaluate", { expression: expr, awaitPromise: true, returnByValue: true });
    if (r.exceptionDetails) throw new Error("eval failed: " + ((r.exceptionDetails.exception || {}).description || r.exceptionDetails.text) + "\n  in: " + expr.slice(0, 200));
    return r.result.value;
  };
  async function load(hash) {
    await send("Page.navigate", { url: "about:blank" });
    await send("Page.navigate", { url: ORIGIN + "/index.html" + hash });
    for (let i = 0; i < 150; i++) { await sleep(80); try { if (await ev("!!document.querySelector('.page.cs .cs-card') && !document.documentElement.dataset.loading")) { await ev("document.fonts.ready.then(function(){return true})"); return; } } catch (e) {} }
    throw new Error("cheatsheet did not draw: " + hash);
  }
  async function shot(name, whole) {
    if (!SHOTS) return;
    fs.mkdirSync(SHOTS, { recursive: true });
    const r = await send("Page.captureScreenshot", { format: "png", captureBeyondViewport: !!whole });
    fs.writeFileSync(path.join(SHOTS, name + ".png"), Buffer.from(r.data, "base64"));
  }
  const media = m => send("Emulation.setEmulatedMedia", { media: m, features: [{ name: "prefers-reduced-motion", value: "reduce" }] });

  const scrolling = new Set();
  for (const [w, h] of [[1280, 800], [360, 800]]) {
    console.log("Checking cards at " + w + "px");
    await send("Emulation.setDeviceMetricsOverride", { width: w, height: h, deviceScaleFactor: 1, mobile: w < 500 });
    await media("screen");
    await load("#cheatsheet");
    for (const theme of themesAt(w, [1280, 360], ["light", "dark"])) {
      where = w + " " + theme;
      await ev(`APP.setTheme(${theme === "dark"});document.querySelector("[data-all]").getAttribute("aria-pressed")==="true"||document.querySelector("[data-all]").click();window.scrollTo(0,0);true`);
      await sleep(200);
      const a = await ev(AUDIT);
      ok(a.overflow <= 0, "page overflows sideways by " + a.overflow + "px");
      ok(!a.wide.length, "wider than the page: " + a.wide.join(", "));
      ok(!a.code, a.code + " code boxes overflow without scrolling");
      ok(!a.broken.length, "words broken in a table: " + a.broken.join(", "));
      ok(!a.dollar, a.dollar + " raw $");
      ok(!a.tags.length, "internal tags: " + a.tags.join(" "));
      ok(!a.markup.length, "raw markup: " + a.markup.join(" "));
      ok(!a.small.length, "SVG text: " + a.small.join(", "));
      a.scrolls.forEach(t => scrolling.add(w + ": " + t));
      await shot(w + "-" + theme + "-top");
      for (const card of BUILT.flatMap(t => DATA.cheat[t].cards.map(c => c.id))) {
        await ev(`document.getElementById("${card}").scrollIntoView({behavior:"instant"});true`);
        if (SHOTS) {
          const box = await ev(`(function(){var b=document.getElementById("${card}").getBoundingClientRect();return {x:b.left+scrollX,y:b.top+scrollY,width:b.width,height:b.height,scale:1}})()`);
          const r = await send("Page.captureScreenshot", { format: "png", captureBeyondViewport: true, clip: box });
          fs.mkdirSync(SHOTS, { recursive: true });
          fs.writeFileSync(path.join(SHOTS, w + "-" + theme + "-" + card + ".png"), Buffer.from(r.data, "base64"));
        }
      }
    }

    where = w + " behaviour";
    await load("#cheatsheet");
    ok(await ev(`document.querySelectorAll(".cs-card:not(.cs-plain)").length`) === CARDS, "expected " + CARDS + " cards");
    ok(await ev(`document.querySelectorAll(".cs-jump").length`) === ROWS, "expected " + ROWS + " lookup rows");
    const dead = await ev(`[].filter.call(document.querySelectorAll(".cs-jump"),function(b){return !document.getElementById(b.dataset.card)}).map(function(b){return b.dataset.card})`);
    ok(!dead.length, "lookup links to missing cards: " + dead.join(", "));
    ok(await ev(`document.querySelectorAll(".cs-topic.open").length`) === 1, "one topic open at the start");
    /* every jump lands its card just under the sticky bar */
    for (let i = 0; i < ROWS; i++) {
      /* the page scrolls smoothly, over a second a jump: seen for the first three, then each lands at once */
      if (i === 3) await ev("(function(){var f=Element.prototype.scrollIntoView;Element.prototype.scrollIntoView=function(o){return f.call(this,Object.assign({},o,{behavior:'instant'}))};return true})()");
      if (i % 10 === 0) console.log(w + "px lookup " + (i + 1) + "/" + ROWS);
      await ev(`window.scrollTo(0,0);document.querySelectorAll(".cs-jump")[${i}].click();true`);
      /* the scroll is smooth: wait until it stops */
      await ev("new Promise(function(done){var last=-1,same=0,n=0;(function f(){if(Math.abs(scrollY-last)<0.5)same++;else same=0;last=scrollY;if(same>8||++n>600)done(true);else requestAnimationFrame(f)})()})");
      const j = await ev(`(function(){var b=document.querySelectorAll(".cs-jump")[${i}],c=document.getElementById(b.dataset.card),r=c.getBoundingClientRect(),p=document.querySelector(".cs-pills").getBoundingClientRect();return {id:c.id,top:r.top,under:p.bottom,h:r.height}})()`);
      ok(j.h > 0 && j.top >= j.under - 2 && j.top < j.under + 140, "jump to " + j.id + " lands at " + Math.round(j.top) + " under a bar ending at " + Math.round(j.under));
    }
    /* filter */
    await ev(`window.scrollTo(0,0);var f=document.querySelector(".cs-filter");f.value="zzzz";f.dispatchEvent(new Event("input"));true`);
    ok(await ev(`!document.querySelector(".cs-none").hidden && ![].some.call(document.querySelectorAll(".cs-lookup tbody tr"),function(t){return !t.hidden})`), "filter with no match hides every row and says so");
    await ev(`var f=document.querySelector(".cs-filter");f.value="merge";f.dispatchEvent(new Event("input"));true`);
    ok(await ev(`var v=[].filter.call(document.querySelectorAll(".cs-lookup .cs-jump"),function(b){return !b.closest("tr").hidden});v.length>0&&v.length<${ROWS}`), "filter narrows the rows");
    await ev(`var f=document.querySelector(".cs-filter");f.value="";f.dispatchEvent(new Event("input"));true`);
    /* pills open one topic */
    const topics = await ev(`[].map.call(document.querySelectorAll("[data-topic]"),function(b){return b.dataset.topic})`);
    ok(topics.length === 8, "8 topic pills, got " + topics.length);
    for (const t of topics) {
      await ev(`document.querySelector('[data-topic="${t}"]').click();true`);
      ok(await ev(`var o=document.querySelectorAll(".cs-topic.open");o.length===1&&o[0].id==="cs-t-${t}"&&location.hash==="#cheatsheet"`), "pill " + t + " opens only its topic");
    }
    ok((await ev(AUDIT)).overflow <= 0, "overflow after using the pills");
    /* hide answers */
    await ev(`document.querySelector('[data-topic="${BUILT[0]}"]').click();document.querySelector("[data-hide]").click();true`);
    const blur = `getComputedStyle(document.querySelector(".cs-ans").firstElementChild).filter`;
    ok(/blur/.test(await ev(blur)), "Hide answers blurs the verdict");
    await ev(`document.querySelector(".cs-ans").scrollIntoView({block:"center",behavior:"instant"});true`);
    await shot(w + "-hidden");
    await ev(`document.querySelector(".cs-ans").click();true`);
    ok(await ev(blur) === "none", "a tap reveals one answer");
    ok(/blur/.test(await ev(`getComputedStyle(document.querySelectorAll(".cs-ans")[1].firstElementChild).filter`)), "the other answers stay hidden");

    where = w + " links";
    await load("#cheatsheet/" + BUILT[0]);
    ok(await ev(`document.getElementById("cs-t-${BUILT[0]}").classList.contains("open")`), "#cheatsheet/<topic> opens it");
  }

  where = "print";
  console.log("Checking print layout");
  await send("Emulation.setDeviceMetricsOverride", { width: 794, height: 1123, deviceScaleFactor: 1, mobile: false });
  await load("#cheatsheet");
  await ev(`APP.setTheme(true);document.querySelector("[data-hide]").click();true`);
  await media("print");
  await sleep(300);
  const p = await ev(`(function(){
    function seen(s){return [].some.call(document.querySelectorAll(s),function(e){return e.getClientRects().length>0})}
    var body=getComputedStyle(document.body),card=getComputedStyle(document.querySelector(".cs-card"));
    return {ui:[".topbar",".mtop",".mbar","#app-top","footer",".cs-bar",".cs-pills",".cs-filter",".cs-jump",".stabs",".cb-copy"].filter(seen),
      cols:getComputedStyle(document.querySelector(".cs-grid")).gridTemplateColumns.split(" ").length,bg:body.backgroundColor,card:(function(e){var x=document.createElement("canvas").getContext("2d");x.fillStyle=getComputedStyle(e).backgroundColor;x.fillRect(0,0,1,1);return "rgb("+[].slice.call(x.getImageData(0,0,1,1).data,0,3).join(", ")+")"})(document.querySelector(".cs-card")),ink:card.color,
      closed:[].filter.call(document.querySelectorAll(".cs-body"),function(b){return !b.getClientRects().length}).length,
      blur:getComputedStyle(document.querySelector(".cs-ans").firstElementChild).filter,keep:card.breakInside,
      over:document.documentElement.scrollWidth-document.documentElement.clientWidth}})()`);
  ok(!p.ui.length, "UI shows on paper: " + p.ui.join(" "));
  ok(p.cols === 2, "cards print in two columns, got " + p.cols);
  ok(p.bg === "rgb(255, 255, 255)" && p.card === "rgb(255, 255, 255)", "white paper in dark theme: " + p.bg + " " + p.card);
  ok(p.ink === "rgb(22, 17, 20)", "dark ink on paper: " + p.ink);
  ok(!p.closed, p.closed + " topics closed on paper");
  ok(p.blur === "none", "answers print uncovered");
  ok(p.keep === "avoid", "cards are kept whole");
  ok(p.over <= 0, "print overflows by " + p.over);
  if (SHOTS) {
    const pdf = await send("Page.printToPDF", { printBackground: true, paperWidth: 8.27, paperHeight: 11.69, marginTop: 0.35, marginBottom: 0.35, marginLeft: 0.35, marginRight: 0.35 });
    fs.writeFileSync(path.join(SHOTS, "print.pdf"), Buffer.from(pdf.data, "base64"));
  }

  ws.close(); ch.proc.kill(); srv.close();
  await sleep(300); try { fs.rmSync(ch.dir, { recursive: true, force: true }); } catch (e) {}
  if (scrolling.size) console.log("note: tables that scroll inside their box:\n  " + [...scrolling].join("\n  "));
  problems.forEach(x => console.log("FAIL " + x));
  console.log("cheatsheet browser test: " + checks + " checks, " + problems.length + " failures (" + CARDS + " cards, " + ROWS + " lookup rows)");
  process.exit(problems.length ? 1 : 0);
})().catch(e => { console.error(e); process.exit(1); });
