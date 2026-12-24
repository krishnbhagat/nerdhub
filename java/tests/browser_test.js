#!/usr/bin/env node
/* Gates 8 and 9 (headless Chrome, no npm: Node's built-in WebSocket speaks the DevTools protocol).
 * Opens every route under every ready exam, builds every lesson section (patches included, "Go deeper" opened),
 * answers every PYQ with its stored key, and exercises the quiz rules, the new blocks, lazy loading and storage.
 * The whole run is OFFLINE: the page is told it is offline, and every request to a host other than the local server is
 * blocked and reported. One last check then lets the page believe it is online, so the optional sync tries to load and
 * must fail silently.
 * Usage: node tests/browser_test.js [--fixture] [--only "home,topic/fixture"]      (CHROME=/path to override) */
"use strict";
const http = require("http"), fs = require("fs"), path = require("path"), os = require("os"), { spawn } = require("child_process");
const ROOT = path.resolve(__dirname, "..");
const FIXTURE = process.argv.includes("--fixture");
const ONLY = (process.argv.includes("--only") ? process.argv[process.argv.indexOf("--only") + 1] || "" : "").split(",").filter(Boolean);
const pick = r => !ONLY.length || r === "#home" || ONLY.some(o => r.indexOf(o) >= 0);
const CHROME = process.env.CHROME || ["/Applications/Google Chrome.app/Contents/MacOS/Google Chrome", "/usr/bin/google-chrome", "/usr/bin/chromium", "/usr/bin/chromium-browser"].find(p => fs.existsSync(p));
const TYPES = { ".html": "text/html", ".js": "text/javascript", ".css": "text/css", ".svg": "image/svg+xml", ".woff2": "font/woff2", ".woff": "font/woff", ".ttf": "font/ttf", ".json": "application/json", ".png": "image/png" };
const problems = [], notFound = [], requests = [], external = [], failing = {};
let expecting = false, checks = 0;
/* optional sync would be the only network user; it is blocked here like everything else and must fail silently */
const SYNC_HOSTS = /^https:\/\/(www\.gstatic\.com\/firebasejs\/|[\w-]+\.googleapis\.com\/|[\w-]+\.firebaseapp\.com\/)/;
function fail(where, msg) { problems.push(where + ": " + msg); }

function serve() {
  return new Promise(res => {
    const srv = http.createServer((req, rsp) => {
      const u = decodeURIComponent(req.url.split("?")[0]);
      requests.push(u);
      const k = Object.keys(failing).find(x => u.endsWith(x) && failing[x] > 0);
      if (k) { failing[k]--; rsp.writeHead(503, { "Cache-Control": "no-store" }); return rsp.end("unavailable"); }
      const f = (u.startsWith("/shared/") || !fs.existsSync(path.join(ROOT, u)) ? path.join(ROOT, "..", u) : path.join(ROOT, u === "/" ? "index.html" : u));
      if ((!f.startsWith(ROOT) && !f.startsWith(path.join(ROOT, "..") + path.sep)) || !fs.existsSync(f) || fs.statSync(f).isDirectory()) { notFound.push(u); rsp.writeHead(404); return rsp.end("not found"); }
      rsp.writeHead(200, { "Content-Type": TYPES[path.extname(f)] || "application/octet-stream" }); fs.createReadStream(f).pipe(rsp);
    });
    srv.listen(0, "127.0.0.1", () => res(srv));
  });
}
function launch() {
  return new Promise((res, rej) => {
    const dir = fs.mkdtempSync(path.join(os.tmpdir(), "site-chrome-"));
    const p = spawn(CHROME, ["--headless=new", "--remote-debugging-port=0", "--user-data-dir=" + dir, "--no-first-run", "--no-default-browser-check", "--disable-extensions", "--disable-background-networking", "--disable-component-update", "--disable-sync", "--window-size=1280,900", "about:blank"], { stdio: ["ignore", "ignore", "pipe"] });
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
  on(h) { this.handlers.push(h); }
}
const { turn } = require("../../tests/pace");
const sleep = ms => new Promise(r => setTimeout(r, ms));

/* helpers that run inside the page; options and verdict are always scoped to one card (transfer cards nest) */
const PAGE = `window.T={
  main:function(){return document.getElementById("main")},
  card:function(){return document.querySelector("#main .qcard")},
  opts:function(c){return [].slice.call(c.querySelectorAll(":scope > .qb > [data-slot=ans] .opt"))},
  verdict:function(c){var v=c.querySelector(":scope > .qb > [data-slot=res] > .verdict, :scope > .qb > [data-slot=res] > .peek > .verdict");return v?v.textContent:""},
  button:function(c,re){return [].slice.call(c.querySelectorAll(":scope > .qb > .qa button")).find(function(b){return re.test(b.textContent)})},
  mount:function(q,o){var m=T.main();m.innerHTML="";var c=APP.qcard(q,o||{});m.appendChild(c);return c},
  answer:function(c,idx){T.opts(c).forEach(function(o){if(idx.indexOf(+o.dataset.oi)>=0)o.click()})},
  type:function(c,v){c.querySelector(".numin input, .numin textarea").value=v},
  submit:function(c){var b=c.querySelector(":scope > .qb > .qa .submit");b.click();if(!c.isDone()&&!c.querySelector(".verdict"))b.click()},
  letters:function(c,sel){return T.opts(c).filter(function(o){return o.matches(sel)}).map(function(o){return o.querySelector(".k2").textContent}).join(", ")},
  /* the synchronized visualizer stage: pill, canvas, three readings, narration, synced strip, timeline */
  player:function(p){
    var bad=[],f=p._frames,n=f&&f.length,q=function(s){return p.querySelector(s)},r=q(".vs-range"),next=q(".vs-next"),reset=q(".vs-reset"),prev=q(".vs-prev");
    if(!n)return ["no frames"];if(!r||!next||!reset||!prev||!q(".vs-count"))return ["timeline controls missing"];
    if(r.type!=="range"||+r.max!==n)bad.push("range does not span "+n+" steps");
    function seek(k){r.value=k;r.dispatchEvent(new Event("input",{bubbles:true}))}
    function look(k){var fr=f[k-1],at="step "+k+": ";
      if(q(".vs-pill").textContent!=="Step "+k+" of "+n)bad.push(at+"pill reads "+q(".vs-pill").textContent);
      if(q(".vs-count").textContent!==k+" / "+n)bad.push(at+"counter reads "+q(".vs-count").textContent);
      var svg=q(".vs-canvas svg");if(!svg||svg.querySelectorAll("rect,circle,path,text").length<2)bad.push(at+"canvas is empty");
      else if(svg.getBoundingClientRect().width<200)bad.push(at+"canvas is "+svg.getBoundingClientRect().width+"px wide");
      var cells=p.querySelectorAll(".vs-metrics > div");if(cells.length!==3||[].some.call(cells,function(c){return !c.querySelector("dt").textContent||!c.querySelector("dd").textContent}))bad.push(at+"telemetry strip incomplete");
      else if(Math.abs(cells[0].getBoundingClientRect().top-cells[2].getBoundingClientRect().top)>1)bad.push(at+"telemetry is not three columns");
      if(!q(".vs-cap").textContent.trim())bad.push(at+"no narration");
      var strip=q(".vs-sync");if(fr.sync){if(strip.hidden||strip.querySelectorAll(".vs-it").length!==fr.sync.items.length)bad.push(at+"synced strip incomplete");
        var want=fr.sync.items.filter(function(it){return (fr.active||[]).indexOf(it.id)>=0}).map(function(it){return it.id}).join(),got=[].map.call(strip.querySelectorAll(".vs-it.on"),function(x){return x.dataset.id}).join();if(want!==got)bad.push(at+"strip highlights "+got+" instead of "+want)}
      else if(!strip.hidden)bad.push(at+"empty strip shown");
      var lab=p.querySelector(".vs-alab");if(lab&&svg){var lb=lab.getBBox();if([].some.call(svg.querySelectorAll("rect"),function(r){var g=r.getBBox();return lb.x<g.x+g.width&&lb.x+lb.width>g.x&&lb.y<g.y+g.height-1&&lb.y+lb.height>g.y+1}))bad.push(at+"connector label covers a box")}
      var edge=p.querySelector("path.vs-action:not(.vs-key)");if(!!edge!==!!fr.actionEdge)bad.push(at+"action connector "+(edge?"unexpected":"missing"));
      else if(edge&&getComputedStyle(edge).strokeDasharray==="none")bad.push(at+"action connector is not dashed");
      [".vs-top",".vs-canvas",".vs-metrics",".vs-cap",".vs-sync",".vs-ctl"].forEach(function(s){var e=q(s);if(!e.hidden&&e.clientWidth&&e.scrollWidth>e.clientWidth+1)bad.push(at+s+" overflows by "+(e.scrollWidth-e.clientWidth)+"px")});
    }
    reset.click();look(1);if(!prev.disabled)bad.push("Prev enabled on the first step");
    next.click();look(2);prev.click();look(1);
    for(var k=1;k<=n;k++){seek(k);look(k)}if(!next.disabled)bad.push("Next enabled on the last step");
    reset.click();look(1);
    return bad.filter(function(x,i){return bad.indexOf(x)===i}).slice(0,4);
  },
  said:function(c){var m=T.verdict(c).match(/(?:answer is|primary key is) ([A-H](?:, [A-H])*)/);return m?m[1]:""}
};true`;

(async () => {
  if (!CHROME) { console.error("No Chrome found; set CHROME=/path/to/chrome"); process.exit(2); }
  const srv = await serve(), port = srv.address().port, ORIGIN = "http://127.0.0.1:" + port;
  const ch = await launch(), cdp = new CDP(ch.ws); await cdp.open();
  const { targetId } = await cdp.send("Target.createTarget", { url: "about:blank" });
  const { sessionId: S } = await cdp.send("Target.attachToTarget", { targetId, flatten: true });
  const send = (m, p) => cdp.send(m, p, S);
  let where = "start";
  cdp.on(m => {
    if (m.sessionId !== S) return;
    const p = m.params || {};
    if (m.method === "Fetch.requestPaused") {
      const u = p.request.url;
      if (u.startsWith(ORIGIN) || u.startsWith("data:") || u.startsWith("blob:")) send("Fetch.continueRequest", { requestId: p.requestId }).catch(() => {});
      else { external.push(u); if (!SYNC_HOSTS.test(u)) fail(where, "external request (offline gate) " + u); send("Fetch.failRequest", { requestId: p.requestId, errorReason: "InternetDisconnected" }).catch(() => {}); }
    }
    if (m.method === "Runtime.exceptionThrown") fail(where, "page error " + (p.exceptionDetails.exception && p.exceptionDetails.exception.description || p.exceptionDetails.text));
    if (m.method === "Runtime.consoleAPICalled" && (p.type === "error" || p.type === "assert")) fail(where, "console." + p.type + " " + p.args.map(a => a.value || a.description).join(" "));
    if (m.method === "Log.entryAdded" && p.entry.level === "error" && !expecting && !(SYNC_HOSTS.test(p.entry.url || "") && /ERR_INTERNET_DISCONNECTED/.test(p.entry.text))) fail(where, "log error " + p.entry.text + " " + (p.entry.url || ""));
    if (m.method === "Network.responseReceived" && p.response.status >= 400 && !expecting) fail(where, p.response.status + " " + p.response.url);
  });
  await send("Fetch.enable", { patterns: [{ urlPattern: "*" }] });
  await Promise.all(["Page.enable", "Runtime.enable", "Network.enable", "Log.enable"].map(m => send(m)));
  await send("Network.setCacheDisabled", { cacheDisabled: true });
  /* these gates read the stage right after each press, so they ask for no transitions; motion_test.js covers those */
  await send("Emulation.setEmulatedMedia", { features: [{ name: "prefers-reduced-motion", value: "reduce" }] });
  const offline = await send("Page.addScriptToEvaluateOnNewDocument", { source: 'Object.defineProperty(Navigator.prototype,"onLine",{get:function(){return false}})' });
  async function ev(expr) {
    const r = await send("Runtime.evaluate", { expression: expr, awaitPromise: true, returnByValue: true });
    if (r.exceptionDetails) throw new Error("eval failed: " + (r.exceptionDetails.exception && r.exceptionDetails.exception.description || r.exceptionDetails.text) + "\n  in: " + expr.slice(0, 200));
    return r.result.value;
  }
  /* run page code that returns "ok" or a description of what is wrong */
  async function expect(name, body) { where = name; checks++; const r = await ev(`(function(){${body}})()`); if (r !== "ok") fail(name, String(r)); }
  async function load(qs) {
    where = "load " + qs;
    await send("Page.navigate", { url: "about:blank" });
    await send("Page.navigate", { url: ORIGIN + "/index.html" + qs });
    for (let i = 0; i < 100; i++) { await sleep(80); try { if (await ev("document.documentElement.dataset.ready==='1' && !document.documentElement.dataset.loading")) { await ev(PAGE); return; } } catch (e) {} }
    throw new Error("site did not boot: " + qs);
  }
  async function idle() { for (let i = 0; i < 100; i++) { if (await ev("!document.documentElement.dataset.loading")) return; await sleep(50); } fail(where, "page stayed on Loading"); }
  async function go(hash) { where = hash; await ev(`location.hash=${JSON.stringify(hash)}`); await sleep(40); await idle(); await sleep(30); }
  /* page-side checks after each route */
  const CHECK = `(function(){var m=document.getElementById("main"),out=[];var t=m.innerText||"";
    t.split("\\n").forEach(function(l){if(/^\\s*\\|.*\\|\\s*$/.test(l))out.push("raw table row: "+l.slice(0,80));if(l.indexOf("\`\`\`")>=0)out.push("raw code fence: "+l.slice(0,80))});
    if(m.querySelector(".katex-error"))out.push("KaTeX error: "+m.querySelector(".katex-error").textContent.slice(0,80));
    if(/Something went wrong/.test(t))out.push("route crashed: "+t.slice(0,300));
    if(/Could not load, try again/.test(t))out.push("route did not load");
    if(!t.trim())out.push("empty page");
    if(m.querySelector(".bad-block"))out.push("unknown block type");
    if(window.__xss||document.querySelector('#main img[src="x"]'))out.push("unsanitised markup ran or reached the page");
    if(APP.errors.length)out.push("loader: "+APP.errors.join("; "));
    var w=document.documentElement.scrollWidth,v=document.documentElement.clientWidth;
    if(w>v+1){var bad=[].slice.call(document.querySelectorAll("#main *")).filter(function(e){return e.getBoundingClientRect().right>v+1}).slice(0,4).map(function(e){return e.tagName.toLowerCase()+"."+String(e.getAttribute("class")||"").split(" ").join(".")});out.push("sideways scroll: page "+w+"px > "+v+"px ("+bad.join(", ")+")")}
    [].slice.call(m.querySelectorAll(".player")).forEach(function(p,k){T.player(p).forEach(function(x){out.push("player "+(k+1)+": "+x)})});
    return out})()`;
  async function visit(hash) {
    await go(hash);
    await ev(`(function(){document.querySelectorAll("#main details").forEach(function(d){d.open=true});return true})()`); await sleep(40);
    (await ev(CHECK)).forEach(x => fail(hash, x));
  }
  async function routes() {
    return ev(`(function(){var A=APP,r=["#home","#cheatsheet","#analysis","#videos","#practice","#mock","#mistakes","#cards","#glossary","#plan","#things","#traps","#coverage","#examday","#cheat","#proof","#search","#search/java","#score","#settings"];
      A.manifest.weeks.forEach(function(w){r.push("#week/"+w.num)});
      A.refreshers.forEach(function(x){r.push("#refresher/"+x.id)});
      A.manifest.topics.forEach(function(m){r.push("#topic/"+m.id);if(!A.isReady(m))return;
        ["pyqs","teacher","remember","cheat","test","revise","test#checklist"].forEach(function(v){r.push("#topic/"+m.id+"/"+v)});
        (m.subs||[]).forEach(function(s){r.push("#topic/"+m.id+"/sub/"+s.id)});
        A.sectionsOf(m.id).forEach(function(s){r.push("#topic/"+m.id+"/lesson/"+s.id)})});
      return r})()`);
  }
  const readyExams = () => ev(`Object.keys(APP.manifest.exams).filter(function(k){return /^(ready|in-progress)$/.test(APP.manifest.exams[k].status)}).concat(["all"])`);
  /* a fast run opens each page once in each round, half of them under each exam */
  async function everyRoute(round = 0) {
    let n = 0;
    const exams = await readyExams();
    for (const [i, ex] of exams.entries()) {
      await visit("#exam/" + ex);
      for (const r of turn(await routes(), i + round, exams.length).filter(pick)) {
        await visit(r); n++;
        const m = r.match(/^#topic\/([^/]+)\/lesson\/(.+)$/);
        if (m) await expect(r + " section", `var s=document.getElementById("s-${m[2]}");if(!s)return "lesson section was not built";if(s.innerText.length<200||!s.querySelector(".qcard"))return "lesson section is half built";return "ok"`);
      }
    }
    return n;
  }

  const qs = FIXTURE ? "?fixture=1" : "";
  /* ---------- lazy loading ---------- */
  requests.length = 0;
  await load(qs);
  await ev(`(APP.resetState(),APP.setTheme(false),location.hash="#home",true)`);
  await load(qs);
  requests.length = 0;
  await load(qs + (qs ? "" : ""));
  const early = requests.filter(u => /\/data\/topic-[\w-]+\.js|\/pyqs\/|\/patch-|backtest/.test(u));
  checks++; if (early.length) fail("lazy loading", "topic files fetched at #home: " + early.join(", "));
  await expect("home", `var m=document.getElementById("main"),order=[].map.call(m.querySelectorAll(".home>*"),function(e){return e.id||e.className});
    if(order.join()!=="home-top,home-map,home-topics,home-weight")return "home order "+order;
    var T0=APP.examTopics(APP.exam()),n=T0.length,real=T0.filter(function(x){return !x.fixture}).length;if(m.querySelectorAll(".nh-map-wide .nh-map-n").length!==real||m.querySelectorAll(".nh-tc").length!==n)return "graph or cards miss a topic";
    if([].some.call(document.querySelectorAll(".xpbtn"),function(b){return b.getClientRects().length}))return "Expand all shown on #home";
    return /Push next|pastQuestions|open\\(\\)/.test(document.body.textContent)?"code-style label left":"ok"`);

  /* ---------- every route ---------- */
  let nRoutes = await everyRoute(), nPyq = 0;

  if (!FIXTURE) {
    await go("#exam/q2");
    for (const r of ["#practice", "#mock", "#cards", "#cheat", "#things", "#traps", "#coverage", "#examday", "#plan", "#score"]) {
      await go(r);
      if (await ev(`APP.manifest.topics.every(function(m){return !APP.isReady(m)})`)) await expect(r + " placeholder", `return /Available after all topics/.test(T.main().innerText)?"ok":"no honest placeholder"`);
    }
    await go("#exam/q1");
    await expect("coming soon", `return /coming soon/i.test(T.main().innerText)?"ok":"an unbuilt exam does not say Coming soon"`);
  }

  /* ---------- every PYQ answered with its stored key ---------- */
  await go("#exam/all"); await ev(`APP.ensureExam("all").then(function(){return true})`);
  const uids = (await ev(`(function(){var o=[];Object.keys(APP.packs).forEach(function(e){Object.keys(APP.packs[e]).forEach(function(t){APP.packs[e][t].pyqs.forEach(function(q){o.push([q.uid,t])})})});return o})()`)).filter(x => pick("#topic/" + x[1])).map(x => x[0]);
  for (const u of uids) {
    await go("#pyq/" + u);
    const r = await ev(`(function(){var A=APP,q=A.findPyq(${JSON.stringify(u)}),c=T.card();if(!c)return "no card";
      var t=A.qType(q),text=t==="NUM"||t==="SA";
      if(A.unscored(q))return "ok";
      if(text)T.type(c,String([].concat(q.key)[0]));else{var K=A.keyIdx(q);if(!K||!K.length)return "no usable key";T.answer(c,K)}
      T.submit(c);
      if(!c.classList.contains("ok"))return "not marked correct";
      if(!text){var K2=A.keyIdx(q),green=T.opts(c).filter(function(o){return o.classList.contains("right")}).map(function(o){return +o.dataset.oi}).sort();if(green.join()!==K2.join())return "review colours "+green+" but key is "+K2;
        if(T.said(c)!==T.letters(c,".right"))return "verdict names "+T.said(c)+" but green is "+T.letters(c,".right")}
      var rec=A.load().ans[q.uid];if(!rec||!rec.ok)return "answer not stored under its uid";
      if(q.sol&&q.sol.transfer){var tc=c.querySelector(".sol .qcard");if(!tc)return "transfer is not a playable card";
        if(!/Twist: (the answer flips|asked backwards|edge case|shown another way)/.test(tc.querySelector(".qh").textContent))return "transfer has no twist badge";
        var tq=tc.q;if(tc.dataset.uid!=="x:"+q.id+"-transfer")return "transfer uid is "+tc.dataset.uid;
        if(A.qType(tq)==="SA"||A.qType(tq)==="NUM")T.type(tc,String([].concat(tq.key)[0]));else T.answer(tc,A.keyIdx(tq));
        T.submit(tc);if(!tc.classList.contains("ok"))return "transfer not scored correct";
        if(!A.load().ans["x:"+q.id+"-transfer"])return "transfer answer not stored";
        var w=A.load().tw[q.topicId+":"+tq.concept+":"+tq.twist];if(!w||!w.n)return "twist store not updated"}
      return "ok"})()`);
    checks++; if (r !== "ok") fail("#pyq/" + u, r); else nPyq++;
    (await ev(CHECK)).forEach(x => fail("#pyq/" + u + " after submit", x));
  }

  if (FIXTURE) await fixtureChecks();

  /* ---------- storage ---------- */
  await go("#settings");
  await expect("export/import", `var A=APP,s=A.exportState(),before=JSON.parse(JSON.stringify(A.load()));A.resetState();if(Object.keys(A.load().ans).length)return "reset did not clear";A.importState(s);var after=JSON.parse(JSON.stringify(A.load()));delete before.savedAt;delete after.savedAt;
    if(JSON.stringify(before)!==JSON.stringify(after))return "round trip changed the state";if(!after.tw)return "twist store missing";try{A.importState('{"slug":"other","state":{}}');return "accepted another site\\'s export"}catch(e){}return "ok"`);
  await ev(`(function(){var S=APP.load();S.read["probe:reload"]=1;APP.save();return true})()`);
  const nAns = await ev(`Object.keys(APP.load().ans).length`);
  await load(qs);
  checks++; if (await ev(`Object.keys(APP.load().ans).length`) !== nAns || !(await ev(`!!APP.load().read["probe:reload"]`))) fail("reload", "progress lost on reload");
  await expect("two-click reset", `location.hash="#settings";APP.route();var b=document.getElementById("s-reset");b.click();return /again/.test(b.textContent)&&Object.keys(APP.load().read).length?"ok":"one click erased progress"`);

  /* ---------- 360 px phone, dark mode, larger text: every route again ---------- */
  await send("Emulation.setDeviceMetricsOverride", { width: 360, height: 760, deviceScaleFactor: 2, mobile: true });
  await load(qs);
  await ev(`(APP.setTheme(true),APP.setLarge(true),true)`);
  nRoutes += await everyRoute(1);
  await expect("dark mode", `return document.documentElement.getAttribute("data-theme")==="dark"&&(function(){var x=document.createElement("canvas").getContext("2d");x.fillStyle=getComputedStyle(document.body).backgroundColor;x.fillRect(0,0,1,1);return Math.max.apply(null,[].slice.call(x.getImageData(0,0,1,1).data,0,3))<60})()?"ok":"dark theme not applied"`);
  await expect("phone chrome", `var b=document.querySelector(".mbar");if(getComputedStyle(b).display==="none")return "no phone bar";if(b.textContent.replace(/\\s/g,"")!=="LearnVideosPracticeReviseMore")return "phone bar reads "+b.textContent;return "ok"`);
  for (const u of uids.slice(0, 40)) { await visit("#pyq/" + u); await ev(`(T.card().reveal(),true)`); (await ev(CHECK)).forEach(x => fail(u + " solution at 360px", x)); }

  /* ---------- bundled fonts only ---------- */
  where = "fonts";
  const fonts = await ev(`Promise.all(["400 16px 'Source Serif 4'","600 16px Inter","400 16px 'JetBrains Mono'"].map(function(f){return document.fonts.load(f).then(function(x){return x.length?null:f})})).then(function(a){var o=a.filter(Boolean);document.fonts.forEach(function(f){if(f.status==="error")o.push(f.family)});return o})`);
  checks++; fonts.forEach(f => fail("fonts", "font failed to load: " + f));
  await ev(`(APP.setTheme(false),APP.setLarge(false),APP.resetState(),true)`);
  /* ---------- sync switched on, its hosts unreachable: the site still works and says nothing ---------- */
  const offlineRequests = external.length;
  await send("Page.removeScriptToEvaluateOnNewDocument", { identifier: offline.identifier });
  /* sync.js loads Firebase only where a sign-in is stored, so give this online load one */
  await ev("localStorage.setItem('firebase:authUser:test','{}'),true");
  await load(qs); await sleep(1500);
  await expect("sync unreachable", `return document.querySelector("#main h1, #main h2")&&!APP.errors.length?"ok":"home did not render with the sync hosts blocked"`);
  const syncTried = external.slice(offlineRequests);
  checks++; if (await ev("!!(window.APP_FIREBASE&&APP_FIREBASE.enabled)") && !syncTried.length) fail("sync unreachable", "sync is enabled but never tried to load");
  notFound.forEach(u => fail("server", "404 " + u));
  ch.proc.kill(); srv.close();
  const uniq = [...new Set(problems)];
  console.log("browser_test" + (FIXTURE ? " (fixture)" : "") + ": " + nRoutes + " route visits, " + nPyq + "/" + uids.length + " PYQs scored correct, " + checks + " checks, " + offlineRequests + " external requests offline; " + syncTried.length + " blocked sync loads in the online check");
  if (uniq.length) { console.log(uniq.length + " problem(s):"); uniq.slice(0, 80).forEach(p => console.log("  - " + p)); process.exit(1); }
  console.log("PASS"); process.exit(0);

  /* A topic shows one lesson at a time. The block checks need every lesson's blocks together, so lesson 1 is opened
   * and the other lessons' blocks are added under it. */
  async function chapter() {
    await go("#settings"); await go("#topic/fixture"); await go("#topic/fixture/lesson/" + await ev(`APP.topics.fixture.sections[0].id`));
    await expect("one lesson per page", `var m=T.main();return m.querySelectorAll(".chap-sec").length===1&&m.querySelector(".autopilot")&&m.querySelectorAll(".route li").length===APP.topics.fixture.sections.length+2?"ok":"lesson page is wrong"`);
    await ev(`(function(){var h=T.main().querySelector(".lesson");APP.topics.fixture.sections.slice(1).forEach(function(s){var d=document.createElement("section");d.appendChild(APP.blocks((s.core||[]).concat(s.deep||[]),{seen:{}}));h.appendChild(d)});return true})()`);
  }

  /* ================= checks that need the fixture's blocks and question types ================= */
  async function fixtureChecks() {
    await send("Emulation.setDeviceMetricsOverride", { width: 1280, height: 900, deviceScaleFactor: 1, mobile: false });
    await go("#home"); await ev(`(APP.resetState(),APP.setTheme(false),true)`);
    const Q = id => `APP.qIndex["x:fixture:${id}"]`;
    await go("#topic/fixture"); await ev(`APP.ensureExam("all").then(function(){return true})`);
    await chapter();
    await expect("every block type", `var m=T.main(),need={p:".prose",table:".tbl",co:".co",breaks:".co-breaks",ex:".ex",fig:".fig",code:".code-wrap",trace:"table.trace",player:".player",yourMove:".ym",handTrace:".ht",compare:".cmp",flow:".fig-svg.flow",whatIf:".wi",contrast:".ct",invariant:".invariant",deep:"details.deep"};
      m.querySelectorAll("details.deep").forEach(function(d){d.open=true;d.dispatchEvent(new Event("toggle"))});
      var miss=Object.keys(need).filter(function(k){return !m.querySelector(need[k])});if(miss.length)return "not rendered: "+miss.join(", ");
      var types={};m.querySelectorAll(".qcard .qh .pill").forEach(function(p){types[p.textContent]=1});return "ok"`);
    await expect("whatIf reveal", `var w=T.main().querySelector(".wi"),t=w.querySelectorAll(".wi-t");var a0=t[0].querySelector(".wi-a"),a1=t[1].querySelector(".wi-a");
      if(getComputedStyle(a0).display!=="none")return "answer visible before reveal";if(/Answer:/.test(w.textContent))return "answer is in the page before reveal";t[0].querySelector(".wi-go").click();
      if(a0.hidden||!/3 3/.test(a0.textContent))return "first twist did not reveal";return a1.hidden?"ok":"twists do not reveal on their own"`);
    await expect("contrast reveal", `var c=T.main().querySelector(".ct"),a=c.querySelector(".ct-a");if(!a.hidden||/The difference/.test(c.textContent))return "difference visible early";
      var l=c.querySelector(".ct-l mark.diff"),r=[].slice.call(c.querySelectorAll(".ct-r mark.diff")).map(function(x){return x.textContent}).join("");if(r.indexOf("Greeter")<0)return "differing token not highlighted: "+r;if(l)return "unchanged side is highlighted: "+l.textContent;
      c.querySelector(".ct-go").click();return !a.hidden&&/The difference:[\\s\\S]*Rule:/.test(a.textContent)?"ok":"reveal failed"`);
    await expect("every canvas preset", `var kinds={};[].forEach.call(T.main().querySelectorAll(".player"),function(p){p._frames.forEach(function(f){kinds[f.canvas.kind]=1})});var miss=["stackHeap","erasure","pipeline","unwind"].filter(function(k){return !kinds[k]});return miss.length?"no fixture player for "+miss:"ok"`);
    await expect("stage highlight", `var p=T.main().querySelector(".player");p.querySelector(".vs-next").click();if(!p.querySelector(".vs-canvas .on"))return "nothing highlighted on the canvas";if(!p.querySelector(".vs-sync .vs-it.on"))return "nothing highlighted in the strip";
      var x=document.createElement("i");x.style.color="var(--nh-trap)";document.body.appendChild(x);var want=getComputedStyle(x).color;x.remove();
      var a=getComputedStyle(p.querySelector("path.vs-action")).stroke;if(!want||a!==want)return "action edge colour "+a+", not the design's "+want;if(!/Object b1 of class Badge/.test(p.querySelector("svg").getAttribute("aria-label")))return "no text equivalent";p.querySelector(".vs-reset").click();return "ok"`);
    for (const dark of [false, true]) await expect("stage contrast " + (dark ? "dark" : "light"), `APP.setTheme(${dark});
      var cv=document.createElement("canvas").getContext("2d",{willReadFrequently:true});function rgb(c){cv.clearRect(0,0,1,1);cv.fillStyle=c;cv.fillRect(0,0,1,1);return [].slice.call(cv.getImageData(0,0,1,1).data,0,3)}function lum(c){var v=rgb(c).map(function(x){x/=255;return x<=0.03928?x/12.92:Math.pow((x+0.055)/1.055,2.4)});return 0.2126*v[0]+0.7152*v[1]+0.0722*v[2]}
      function ratio(a,b){var x=lum(a),y=lum(b);return (Math.max(x,y)+0.05)/(Math.min(x,y)+0.05)}
      function behind(e){while(e){var c=getComputedStyle(e).backgroundColor;if(c&&c!=="transparent"&&!/, 0\\)$/.test(c))return c;e=e.parentElement}return getComputedStyle(document.body).backgroundColor}
      var bad=[];[].forEach.call(T.main().querySelectorAll(".player"),function(p){var r=p.querySelector(".vs-range");for(var k=1;k<=p._frames.length;k++){r.value=k;r.dispatchEvent(new Event("input"));
        [].forEach.call(p.querySelectorAll(".vs-pill,.vs-metrics dt,.vs-metrics dd,.vs-cap,.vs-sync-t b,.vs-sync-t small,.vs-sync li span,.vs-sync li small,.vs-sync td,.vs-count"),function(e){if(!e.offsetParent||!e.textContent.trim())return;var x=ratio(getComputedStyle(e).color,behind(e));if(x<4.5)bad.push((e.className||e.tagName)+" "+x.toFixed(2))});
        /* canvas text: compare with the fill of the box drawn under its starting point */
        var rects=[].slice.call(p.querySelectorAll(".vs-canvas rect"));[].forEach.call(p.querySelectorAll(".vs-canvas text"),function(t){var b=t.getBBox(),cx=b.x+b.width/2,cy=b.y+b.height/2,under=rects.filter(function(q){var g=q.getBBox();return cx>=g.x&&cx<=g.x+g.width&&cy>=g.y&&cy<=g.y+g.height}).pop();var bg=under?getComputedStyle(under).fill:behind(p.querySelector(".vs-canvas"));var x=ratio(getComputedStyle(t).fill,bg);if(x<4.5)bad.push("svg "+t.getAttribute("class")+" ["+t.textContent+"] "+x.toFixed(2))})}r.value=1;r.dispatchEvent(new Event("input"))});
      APP.setTheme(false);return bad.length?bad.slice(0,6).join("; "):"ok"`);
    await expect("hidden guard", `var s=T.main().querySelector(".ex .sr-steps"),c=s.querySelector(".sr-ctl"),a=s.querySelector(".sr-after");if(getComputedStyle(c).display!=="none"||getComputedStyle(a).display!=="none")return "[hidden] controls are visible";
      s.querySelector("[data-a=start]").click();if(getComputedStyle(c).display==="none")return "controls did not appear";s.querySelector("[data-a=all]").click();return getComputedStyle(c.querySelector("[data-a=next]")).display==="none"?"ok":"finished Next button still visible"`);
    await expect("handTrace case", `var h=T.main().querySelector(".ht"),i=h.querySelectorAll(".ht-in");i[2].value="badge";h.querySelector("[data-a=check]").click();if(!i[2].classList.contains("bad"))return "lower-case accepted";i[2].value="\\"Badge\\"";h.querySelector("[data-a=check]").click();if(!i[2].classList.contains("bad"))return "quotes ignored";i[2].value=" Badge ";h.querySelector("[data-a=check]").click();return i[2].classList.contains("ok")?"ok":"exact text rejected"`);
    await expect("generics as text", `var t=T.main().querySelector(".tbl").textContent;if(t.indexOf("List<? extends T>")<0)return "generic type lost from the table";
      var d=document.createElement("div");d.innerHTML=APP.codeHTML("List<? extends T> x; // a<b && c<<2","java");return d.querySelector(".cb-t").textContent==="List<? extends T> x; // a<b && c<<2"?"ok":"highlighter changed the code: "+d.querySelector(".cb-t").textContent`);
    await expect("highlighter", `var d=document.createElement("div");d.innerHTML=APP.codeHTML("@Override public var f(int a) { /* start\\nif */ String s = \\"x\\"; char c = 'y'; long n = 10L; // end\\n","java");
      var of=function(c){return [].slice.call(d.querySelectorAll(".hl-"+c)).map(function(x){return x.textContent}).join("|")};
      if(of("a")!=="@Override")return "annotation: "+of("a");if(of("k")!=="public|var")return "keywords: "+of("k");if(of("t")!=="int|String|char|long")return "types: "+of("t");if(of("s")!=='"x"|\\'y\\'')return "strings: "+of("s");if(of("nu")!=="10L")return "numbers: "+of("nu");if(of("c")!=="/* start|if */|// end")return "comments: "+of("c");
      return APP.guessLang("public class A {}")==="java"&&APP.guessLang("import java.util.*;")==="java"&&APP.guessLang("System.out.println(1);")==="java"?"ok":"language guess"`);

    /* shuffle, and the verdict letter regression: the letter in the verdict is the rendered, shuffled one */
    await expect("shuffled order", `var q=APP.findPyq("q2:640653586828"),seen={};for(var i=0;i<20;i++)seen[T.mount(q).order.join("")]=1;return Object.keys(seen).length>1?"ok":"20 renders kept one order"`);
    await expect("verdict letter regression", `var A=APP,qs=[A.findPyq("q2:640653586828"),A.findPyq("q2:640653586833"),${Q("fx-q2")},${Q("fx-p5")},A.transferQ(A.findPyq("q2:640653586828")),${Q("fx-t4")}],moved=0;
      for(var n=0;n<qs.length;n++){var q=qs[n],K=A.keyIdx(q),wrong=[0,1,2,3].filter(function(i){return K.indexOf(i)<0&&i<A.qOptions(q).length});
        for(var i=0;i<20;i++){var mode=i%4,c=T.mount(q,{noRetry:true});
          if(mode===0)T.answer(c,K);else if(mode===1)T.answer(c,[wrong[0]]);
          if(mode<2){T.submit(c);if(!c.isDone())T.submit(c)}else if(mode===2)c.reveal();else c.peek();
          var green=T.letters(c,mode===3?".xp-key":".right"),said=T.said(c);if(!said||said!==green)return q.uid+" mode "+mode+": verdict says "+said+", green options are "+green;
          if(said!==K.map(function(k){return "ABCDEFGH"[k]}).join(", "))moved++;
          var notes=c.querySelectorAll(".optnote.t > b");if(notes.length&&[].slice.call(notes).map(function(b){return b.textContent}).join(", ")!==green)return q.uid+": option notes use other letters"}}
      return moved?"ok":"shuffled letters never differed from bank letters, the check proves nothing"`);
    await expect("altKey colours", `var q=${Q("fx-t3")};var c=T.mount(q);T.answer(c,[1]);T.submit(c);if(!c.classList.contains("ok"))return "altKey answer not accepted";
      var g=T.opts(c).filter(function(o){return o.classList.contains("right")}).map(function(o){return o.dataset.oi+(o.classList.contains("alsoacc")?"*":"")}).sort().join();if(g!=="0,1*")return "alt chosen: "+g;if(T.said(c)!==T.letters(c,".right:not(.alsoacc)"))return "primary letter wrong";
      c=T.mount(q);T.answer(c,[0]);T.submit(c);g=T.opts(c).filter(function(o){return o.classList.contains("right")}).map(function(o){return o.dataset.oi}).join();if(g!=="0")return "key chosen: "+g;
      c=T.mount(q,{noRetry:true});T.answer(c,[3]);T.submit(c);g=T.opts(c).filter(function(o){return o.classList.contains("right")}).map(function(o){return o.dataset.oi}).join();return g==="0"&&!c.classList.contains("ok")?"ok":"wrong chosen: "+g`);
    await expect("flagged and unscored", `var q=${Q("fx-p8")},c=T.mount(q);if(/no choice is correct/.test(c.textContent))return "flag note shown before the answer";if(!T.button(c,/not scored/))return "button does not say not scored";T.answer(c,[0]);T.submit(c);
      if(!/not scored/i.test(T.verdict(c)))return "verdict: "+T.verdict(c);if(c.querySelector(".opt.wrong"))return "coloured a choice wrong";if(!/no choice is correct/.test(c.textContent))return "flag note missing after the answer";
      var a=${Q("fx-p7")};c=T.mount(a);if(/also accepted/.test(c.querySelector(".flagbox").textContent))return "flag note leaks the key";return "ok"`);

    /* second try */
    await expect("second try", `var q=${Q("fx-q2")},K=APP.keyIdx(q),w=[0,1,2].filter(function(i){return K.indexOf(i)<0});APP.resetState();
      var c=T.mount(q);T.answer(c,[w[0]]);T.submit(c);if(c.isDone())return "no second try";if(!/Try once more/.test(c.textContent))return "no retry message";if(T.said(c))return "retry leaks the key";
      T.answer(c,K);T.submit(c);if(!c.isDone()||!/second try/.test(T.verdict(c)))return "second try verdict: "+T.verdict(c);if(APP.load().ans[q.uid].ok)return "first miss was overwritten";
      c=T.mount(q);T.answer(c,[w[0]]);T.submit(c);c.reveal();return /Shown after one try/.test(T.verdict(c))?"ok":"missing 'Shown after one try': "+T.verdict(c)`);
    await expect("no second try where it would give the answer away", `var c=T.mount(${Q("fx-p3")});T.answer(c,[0]);T.submit(c);if(!c.isDone())return "TF offered a second try";
      c=T.mount(${Q("fx-p11")});T.answer(c,[0]);T.submit(c);if(!c.isDone())return "two-choice question offered a second try";
      var q=APP.findPyq("q2:640653586828");c=T.mount(q);T.answer(c,[0]);T.submit(c);if(!c.isDone())return "a PYQ offered a second try";
      c=T.mount(${Q("fx-t4")},{mock:true});T.answer(c,[0]);c.grade();return c.isDone()?"ok":"a test question offered a second try"`);
    await expect("transfer second try and Mistakes", `var A=APP;A.resetState();var q=A.transferQ(A.findPyq("q2:640653586828")),K=A.keyIdx(q),w=[0,1,2,3].filter(function(i){return K.indexOf(i)<0});
      var c=T.mount(q);if(!c.querySelector(".conf")||!T.button(c,/Hint 1 of 2/))return "transfer lacks confidence or hints";T.answer(c,[w[0]]);T.submit(c);if(c.isDone())return "transfer gave no second try";T.answer(c,[w[1]]);T.submit(c);
      var a=A.load().ans["x:640653586828-transfer"];if(!a||a.ok||a.twist!=="REVERSE")return "transfer not recorded with its twist";var tw=A.load().tw["fixture:downcast-iface:REVERSE"];return tw&&tw.miss===1?"ok":"twist miss not counted: "+JSON.stringify(tw)`);
    await go("#mistakes");
    await expect("mistakes: transfer and twist filter", `var A=APP;if(!document.querySelector('#main .qcard[data-uid="x:640653586828-transfer"]'))return "transfer missing from Mistakes";
      var c=T.mount(${Q("fx-t1")});T.type(c,"99");T.submit(c);if(!c.isDone())T.submit(c);A.route();
      var chips=[].slice.call(document.querySelectorAll(".twistbar .chip")).map(function(b){return b.textContent});if(chips.indexOf("FLIP")<0||chips.indexOf("REVERSE")<0)return "twist chips: "+chips;
      [].slice.call(document.querySelectorAll(".twistbar .chip")).find(function(b){return b.textContent==="FLIP"}).click();var ids=[].slice.call(document.querySelectorAll("#main .qcard")).map(function(x){return x.dataset.uid});return ids.length===1&&ids[0]==="x:fixture:fx-t1"?"ok":"filtered list: "+ids`);
    await expect("error tags", `var t=APP.ERROR_TAGS;return ["FLIP","REVERSE","BOUNDARY","REP-SHIFT","COMPILE-VS-RUN"].every(function(x){return t.indexOf(x)>=0})?"ok":"missing tags"`);

    /* typed answers */
    await expect("number and text matching", `var A=APP,n={type:"NUM",key:0.6},bad=[];
      [".6","0.6","0.60"," .60 "].forEach(function(v){if(A.check(n,v)!=="key")bad.push(v+" rejected")});["2abc","0.6abc","0x1",""," ","6e","0,6"].forEach(function(v){if(A.check(n,v))bad.push(v+" accepted")});
      if(A.check({type:"NUM",key:0},"-0")!=="key")bad.push("-0");if(A.check({type:"NUM",key:-4},"\\u22124")!=="key")bad.push("unicode minus");if(A.check({type:"NUM",key:2},"2abc"))bad.push("2abc");if(A.check({type:"NUM",key:1200},"1,200")!=="key")bad.push("grouped thousands");
      var s={type:"SA",key:"34.0"};if(A.check(s,"34.0  ")!=="key")bad.push("trailing space");if(A.check(s,"34"))bad.push("34 accepted for 34.0");
      var two={type:"SA",key:"Aa\\nbB"};if(A.check(two,"Aa  \\nbB\\n")!=="key")bad.push("two lines");if(A.check(two,"Aa bB"))bad.push("line break ignored");if(A.check(two,"aa\\nbB"))bad.push("case ignored");if(A.check({type:"SA",key:"a  b"},"a b"))bad.push("inner spaces ignored");
      var c=T.mount(${Q("fx-p1")});T.type(c,".6");T.submit(c);if(!c.classList.contains("ok"))bad.push("card .6");c=T.mount(${Q("fx-p9")});if(!c.querySelector("textarea"))bad.push("no textarea");T.type(c,"Aa\\nbB");T.submit(c);if(!c.classList.contains("ok"))bad.push("multi-line card");
      c=T.mount(${Q("fx-q4")});T.type(c,"ab");T.submit(c);c.reveal();return bad.length?bad.join("; "):"ok"`);
    await expect("badges and outcomes", `var q=APP.findPyq("q2:640653586828"),c=T.mount(q);c.reveal();if(!/Compiled and run on JDK 23\\.0\\.1/.test(c.textContent))return "no run badge";
      var chips=[].slice.call(c.querySelectorAll(".outcome")).map(function(x){return x.textContent});if(chips.indexOf("does not compile")<0||chips.indexOf("runs")<0||chips.indexOf("throws")<0)return "chips: "+chips;
      c=T.mount(Object.assign({},q,{sol:Object.assign({},q.sol,{reasoned:true,transfer:null})}));c.reveal();if(!/Decided by rule/.test(c.textContent))return "no rule badge";c=T.mount(${Q("fx-p11")});c.reveal();return /never ends/.test(c.textContent)?"ok":"no 'never ends' chip"`);
    await expect("explain payload uses bank labels", `var q=APP.findPyq("q2:640653586828"),got="",old=APP.copy;APP.copy=function(t){got=t};var c=T.mount(q);T.answer(c,[1]);T.submit(c);
      [].slice.call(c.querySelectorAll(":scope > .qb > [data-slot=res] > .qtools .linkbtn")).find(function(b){return /explain/.test(b.textContent)}).click();c.querySelector(".qnote .btn").click();APP.copy=old;var o=JSON.parse(got);return o.site==="nerdhub/java"&&o.answer.join()==="B"?"ok":got`);

    const key = async (k, code, vk) => { await send("Input.dispatchKeyEvent", { type: "keyDown", key: k, code, windowsVirtualKeyCode: vk, text: k === "Enter" ? "\r" : k }); await send("Input.dispatchKeyEvent", { type: "keyUp", key: k, code, windowsVirtualKeyCode: vk }); await sleep(30); };
    const click = async expr => { const p = await ev(`(function(){var e=${expr};if(!e)return null;e.scrollIntoView({block:"center",behavior:"instant"});var r=e.getBoundingClientRect();return {x:r.left+Math.min(r.width/2,40),y:r.top+Math.min(r.height/2,14)}})()`); if (!p) return fail(where, "nothing to click: " + expr); for (const type of ["mousePressed", "mouseReleased"]) await send("Input.dispatchMouseEvent", { type, x: p.x, y: p.y, button: "left", clickCount: 1 }); await sleep(30); };
    /* timeline: real arrow keys on the stage, then real mouse presses on the scrubber and buttons */
    {
      const arrow = async (name, vk, modifiers) => { await send("Input.dispatchKeyEvent", { type: "rawKeyDown", key: name, code: name, windowsVirtualKeyCode: vk, modifiers }); await send("Input.dispatchKeyEvent", { type: "keyUp", key: name, code: name, windowsVirtualKeyCode: vk, modifiers }); await sleep(30); };
      const mouse = (type, x, y) => send("Input.dispatchMouseEvent", { type, x, y, button: "left", buttons: type === "mouseReleased" ? 0 : 1, clickCount: 1 });
      await chapter(); await sleep(200);
      const at = () => ev(`T.main().querySelector(".player .vs-count").textContent`);
      const want = async (label, value) => { checks++; const got = await at(); if (got !== value) fail("timeline " + label, "expected " + value + ", got " + got); };
      await ev(`(function(){var p=T.main().querySelector(".player");p.scrollIntoView({block:"center",behavior:"instant"});p.focus();return true})()`);
      await want("start", "1 / 4"); await arrow("ArrowRight", 39); await want("ArrowRight", "2 / 4"); await arrow("ArrowRight", 39); await arrow("ArrowRight", 39); await arrow("ArrowRight", 39); await want("ArrowRight stops at the end", "4 / 4");
      await arrow("ArrowLeft", 37); await want("ArrowLeft", "3 / 4");
      await ev(`(T.main().querySelector(".player .vs-range").focus(),true)`); await arrow("ArrowRight", 39); await want("one step per key on the scrubber", "4 / 4"); await arrow("ArrowLeft", 37); await want("scrubber ArrowLeft", "3 / 4");
      await click(`T.main().querySelector(".player .vs-reset")`); await want("Reset", "1 / 4");
      await click(`T.main().querySelector(".player .vs-next")`); await click(`T.main().querySelector(".player .vs-next")`); await click(`T.main().querySelector(".player .vs-next")`); await want("Next by mouse", "4 / 4");
      await arrow("ArrowLeft", 37); await want("keys still work after Next disables", "3 / 4");
      await click(`T.main().querySelector(".player .vs-reset")`);
      const box = await ev(`(function(){var r=T.main().querySelector(".player .vs-range");r.scrollIntoView({block:"center",behavior:"instant"});var b=r.getBoundingClientRect();return {l:b.left,w:b.width,y:b.top+b.height/2}})()`);
      await mouse("mousePressed", box.l + 4, box.y); for (const f of [0.3, 0.6, 0.99]) await mouse("mouseMoved", box.l + box.w * f - 2, box.y); await mouse("mouseReleased", box.l + box.w - 3, box.y); await sleep(60); await want("drag to the end", "4 / 4");
      await mouse("mousePressed", box.l + 3, box.y); await mouse("mouseReleased", box.l + 3, box.y); await sleep(60); await want("press at the start", "1 / 4");
      checks++; if (await ev(`T.main().querySelectorAll(".player .vs-count")[1].textContent`) !== "1 / 3") fail("timeline", "another player moved too");
    }

    /* keyboard and mouse: three PYQs, their transfers and two practice checks */
    const targets = [["PYQ 640653586828", `APP.findPyq("q2:640653586828")`], ["PYQ 640653586833", `APP.findPyq("q2:640653586833")`], ["PYQ 6406531338637", `APP.findPyq("q2:6406531338637")`],
      ["transfer 828", `APP.transferQ(APP.findPyq("q2:640653586828"))`], ["transfer 833", `APP.transferQ(APP.findPyq("q2:640653586833"))`], ["transfer 637", `APP.transferQ(APP.findPyq("q2:6406531338637"))`],
      ["practice check fx-p5", Q("fx-p5")], ["practice check fx-p6", Q("fx-p6")]];
    for (const how of ["keyboard", "mouse"]) for (const [name, expr] of targets) {
      where = how + " " + name; checks++;
      await go("#settings");
      const info = await ev(`(function(){var q=${expr},c=T.mount(q);window.scrollTo(0,0);var text=!c.querySelector(".opt");return {text:text,key:text?String([].concat(q.key)[0]):null,pos:text?[]:APP.keyIdx(q).map(function(i){return c.order.indexOf(i)})}})()`);
      if (info.text) {
        await click(`T.card().querySelector(".numin input, .numin textarea")`);
        const lines = info.key.split("\n");
        for (let i = 0; i < lines.length; i++) { if (i) await key("Enter", "Enter", 13); await send("Input.insertText", { text: lines[i] }); }
        if (how === "keyboard") { if (lines.length > 1) { await send("Input.dispatchKeyEvent", { type: "keyDown", key: "Enter", code: "Enter", windowsVirtualKeyCode: 13, modifiers: 2 }); await send("Input.dispatchKeyEvent", { type: "keyUp", key: "Enter", code: "Enter", windowsVirtualKeyCode: 13, modifiers: 2 }); } else await key("Enter", "Enter", 13); }
        else await click(`T.card().querySelector(".submit")`);
      } else if (how === "keyboard") {
        await click(`T.card().querySelector(".qh")`);
        for (const p of info.pos) { const k = "abcde"[p]; await key(k, "Key" + k.toUpperCase(), 65 + p); }
        await key("Enter", "Enter", 13);
      } else {
        for (const p of info.pos) await click(`T.opts(T.card())[${p}].querySelector(".k2")`);
        await click(`T.card().querySelector(".submit")`);
      }
      await sleep(40);
      if (!(await ev(`(function(){var c=T.card();return c.isDone()&&c.classList.contains("ok")})()`))) fail(how + " " + name, "did not score correct");
    }
    await go("#topic/fixture/test");
    await expect("topic test", `var t=APP.topics.fixture.test,cards=[].slice.call(document.querySelectorAll("#main .qcard"));cards.forEach(function(c){var q=c.q;if(APP.qType(q)==="NUM"||APP.qType(q)==="SA")T.type(c,String(q.key));else T.answer(c,APP.keyIdx(q))});
      [].slice.call(document.querySelectorAll("#main .btn")).find(function(b){return b.textContent==="Submit the test"}).click();return new RegExp("Score: "+t.length+" / "+t.length).test(T.main().textContent)?"ok":"test not scored full"`);
    await go("#practice");
    await expect("practice next", `var w=document.querySelector("#main .why-next, #main .repair-box");if(!w)return "no question offered";return /marks to win here · (Beginner|Intermediate|Advanced|Exam level|you got three right)/.test(w.textContent)||w.classList.contains("repair-box")?"ok":w.textContent`);
    await go("#mock");
    await expect("mock", `document.getElementById("mgo").click();var c=document.querySelectorAll("#main .qcard");if(!c.length)return "mock drew nothing";[].slice.call(document.querySelectorAll("#main .btn")).find(function(b){return b.textContent==="Submit the paper"}).click();return /Score:/.test(T.main().textContent)?"ok":"mock not scored"`);

    /* Expand all keeps the shown order and records nothing */
    await ev(`(APP.resetState(),true)`); await chapter();
    const orderBefore = await ev(`[].slice.call(document.querySelectorAll("#main .opt")).map(function(o){return o.dataset.oi}).join("")`);
    await ev(`(document.getElementById("b-xp").click(),true)`); await sleep(1200);
    await expect("Expand all", `var m=T.main();if(m.querySelector(".wi-a[hidden],.ct-a[hidden]"))return "whatIf or contrast stayed closed";if(Object.keys(APP.load().ans).length)return "Expand all recorded an attempt";
      var now=[].slice.call(m.querySelectorAll(".chap-sec .qcard > .qb > [data-slot=ans] .opt")).filter(function(o){return !o.closest(".sol,.peek")}).map(function(o){return o.dataset.oi}).join("");return now===${JSON.stringify(orderBefore)}?"ok":"option order changed"`);
    await ev(`(APP.setExpand(false),true)`); await sleep(200);

    /* search, drawer, ET pill */
    await go("#search");
    await expect("search", `var i=document.getElementById("sp");i.value="alias";i.oninput();return /Lesson/.test(T.main().textContent)?"ok":"lesson body not searchable"`);
    await go("#exam/et"); await go("#topic/fixture/pyqs");
    await expect("ET pill", `return /ET PYQs only[\\s\\S]*All course PYQs/.test(T.main().textContent)?"ok":"no ET scope pill"`);
    await go("#exam/q2"); await go("#topic/fixture/pyqs");
    await expect("no ET pill in Quiz 2", `return /All course PYQs/.test(T.main().textContent)?"pill shown outside End Term":"ok"`);
    await ev(`(document.getElementById("b-f2").click(),true)`); await sleep(300);
    await expect("rule drawer", `var d=document.querySelector(".drawer");if(!d||!/Breaks when/.test(d.textContent))return "drawer lacks breaksWhen";d.querySelector(".x").click();return "ok"`);

    /* lazy loading: parallel callers share one request; a failed request retries; a failed promise is not cached */
    where = "retry once";
    await load(qs); expecting = true; failing["data/topic-fixture.js"] = 1; requests.length = 0;
    await ev(`(location.hash="#topic/fixture",true)`); await sleep(1200); await idle();
    checks++; if (requests.filter(u => u.endsWith("data/topic-fixture.js")).length !== 2) fail(where, "expected exactly one retry, saw " + requests.filter(u => u.endsWith("data/topic-fixture.js")).length + " requests");
    await expect(where, `return document.querySelector("#main .bigpic")?"ok":"topic did not render after the retry"`);
    where = "three failures, then recovery";
    await load("?fixture=1&x=1#home"); failing["data/patch-fixture-q2.js"] = 3; requests.length = 0;
    await ev(`(location.hash="#topic/fixture",true)`); await sleep(2200); await idle();
    await expect(where, `return /Could not load, try again/.test(T.main().textContent)&&document.getElementById("b-retry")?"ok":"no retry button: "+T.main().textContent.slice(0,80)`);
    checks++; if (requests.filter(u => u.endsWith("patch-fixture-q2.js")).length !== 3) fail(where, "expected 3 attempts, saw " + requests.filter(u => u.endsWith("patch-fixture-q2.js")).length);
    await ev(`(document.getElementById("b-retry").click(),true)`); await sleep(500); await idle();
    await expect(where, `return document.querySelectorAll("#main .lesson-index li").length===APP.topics.fixture.sections.length?"ok":"retry button did not recover"`);
    checks++; if (requests.filter(u => u.endsWith("data/topic-fixture.js")).length !== 1) fail(where, "a loaded file was fetched again");
    expecting = false;
    await load(qs); requests.length = 0;
    await ev(`Promise.all([APP.ensure("fixture"),APP.ensure("fixture"),APP.ensureExam("q2")]).then(function(){return true})`);
    checks++; const per = {}; requests.filter(u => u.includes("/fixture/data/")).forEach(u => {   /* the service worker may be saving the site's own files meanwhile */ per[u] = (per[u] || 0) + 1 }); if (Object.keys(per).length !== 3 || Object.values(per).some(n => n !== 1)) fail("shared promise", "parallel callers fetched " + JSON.stringify(per));
    await expect("no double registration", `return APP.topics.fixture.sections.length===3&&APP.packs.q2.fixture.pyqs.length===3?"ok":"data registered twice"`);
    await ev(`(APP.resetState(),true)`);
    for (const u of uids) { await go("#pyq/" + u); await ev(`(function(){var c=T.card();T.answer(c,APP.keyIdx(c.q));T.submit(c);return true})()`); }
  }
})().catch(e => { console.error(e); process.exit(2); });
