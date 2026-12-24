#!/usr/bin/env node
/* Motion gate (headless Chrome over DevTools, no npm). The visualizer stage must glide between steps and always settle on
 * exactly the markup that an instant render draws.
 *   fixture players (on its lesson pages), 1280 px and 360 px, light and dark: each canvas preset moves; connectors sweep; the synced strip
 *     pulses; rapid presses, the scrubber and reduced motion leave nothing half way
 *   every player of every ready topic: every step settles on the instant picture
 * The page is offline and any request that leaves the local server is a failure.
 * Usage: node tests/motion_test.js      (CHROME=/path to override) */
"use strict";
const http = require("http"), fs = require("fs"), path = require("path"), os = require("os"), { spawn } = require("child_process");
const ROOT = path.resolve(__dirname, "..");
const CHROME = process.env.CHROME || ["/Applications/Google Chrome.app/Contents/MacOS/Google Chrome", "/usr/bin/google-chrome", "/usr/bin/chromium", "/usr/bin/chromium-browser"].find(p => fs.existsSync(p));
const TYPES = { ".html": "text/html", ".js": "text/javascript", ".css": "text/css", ".svg": "image/svg+xml", ".woff2": "font/woff2", ".woff": "font/woff", ".ttf": "font/ttf" };
const problems = [], external = [], requests = [];
let checks = 0;
const fail = (where, msg) => problems.push(where + ": " + msg);
const { sweep } = require("../../tests/pace");
const sleep = ms => new Promise(r => setTimeout(r, ms));

function serve() {
  return new Promise(res => {
    const srv = http.createServer((req, rsp) => {
      const u = decodeURIComponent(req.url.split("?")[0]); requests.push(u);
      const f = (u.startsWith("/shared/") || !fs.existsSync(path.join(ROOT, u)) ? path.join(ROOT, "..", u) : path.join(ROOT, u === "/" ? "index.html" : u));
      if ((!f.startsWith(ROOT) && !f.startsWith(path.join(ROOT, "..") + path.sep)) || !fs.existsSync(f) || fs.statSync(f).isDirectory()) { rsp.writeHead(404); return rsp.end("not found"); }
      rsp.writeHead(200, { "Content-Type": TYPES[path.extname(f)] || "application/octet-stream" }); fs.createReadStream(f).pipe(rsp);
    });
    srv.listen(0, "127.0.0.1", () => res(srv));
  });
}
function launch() {
  return new Promise((res, rej) => {
    const dir = fs.mkdtempSync(path.join(os.tmpdir(), "motion-chrome-"));
    const p = spawn(CHROME, ["--headless=new", "--remote-debugging-port=0", "--user-data-dir=" + dir, "--no-first-run", "--no-default-browser-check", "--disable-extensions", "--disable-background-networking", "--disable-component-update", "--disable-sync", "--window-size=1280,900", "about:blank"], { stdio: ["ignore", "ignore", "pipe"] });
    let buf = "";
    p.stderr.on("data", d => { buf += d; const m = buf.match(/DevTools listening on (ws:\/\/\S+)/); if (m) { clearTimeout(slow); res({ proc: p, ws: m[1] }); } });
    p.on("exit", c => rej(new Error("chrome exited " + c + "\n" + buf)));
    const slow = setTimeout(() => { p.kill(); rej(new Error("chrome did not start\n" + buf)); }, 20000);
  });
}
class CDP {
  constructor(url) { this.id = 0; this.wait = {}; this.handlers = []; this.ws = new WebSocket(url); }
  open() { return new Promise((r, j) => { this.ws.onopen = r; this.ws.onerror = j; this.ws.onmessage = e => this.msg(JSON.parse(e.data)); this.ws.onclose = () => Object.values(this.wait).forEach(w => w.j(new Error("lost the connection to Chrome"))); }); }
  msg(m) { if (m.id && this.wait[m.id]) { const w = this.wait[m.id]; delete this.wait[m.id]; m.error ? w.j(new Error(m.error.message)) : w.r(m.result); } else this.handlers.forEach(h => h(m)); }
  send(method, params, sessionId) { if (this.ws.readyState !== WebSocket.OPEN) return Promise.reject(new Error("lost the connection to Chrome")); const id = ++this.id; this.ws.send(JSON.stringify({ id, method, params: params || {}, sessionId })); return new Promise((r, j) => { this.wait[id] = { r, j }; }); }
}

/* helpers that run inside the page */
const PAGE = `window.M={
  frame:function(){return new Promise(function(r){requestAnimationFrame(function(){r()})})},
  wait:function(ms){return new Promise(function(r){setTimeout(r,ms)})},
  settle:async function(list){for(var i=0;i<300;i++){if(list.every(function(p){return !p._motion.busy()}))return true;await M.wait(10)}return false},
  parts:function(p){return {r:p.querySelector(".vs-range"),next:p.querySelector(".vs-next"),prev:p.querySelector(".vs-prev"),reset:p.querySelector(".vs-reset")}},
  seek:function(p,k){var r=M.parts(p).r;r.value=k;r.dispatchEvent(new Event("input",{bubbles:true}))},
  step:function(p){return +M.parts(p).r.value},
  picture:function(p){return p.querySelector(".vs-canvas").innerHTML+"\\n"+p.querySelector(".vs-sync").innerHTML},
  /* the picture now, against the same step drawn instantly */
  settled:function(p){var k=M.step(p),n=p._frames.length,now=M.picture(p),bad=[];
    if(p.querySelector("[data-viz-ghost]"))bad.push("a leaving copy stayed");
    if(p.querySelector('[style=""]'))bad.push('empty style="" left behind');
    if(n>1){M.seek(p,k===1?2:1);M.seek(p,k);var fresh=M.picture(p);if(now!==fresh){var i=0;while(now[i]===fresh[i])i++;bad.push("step "+k+" differs from the instant picture near "+JSON.stringify(now.slice(Math.max(0,i-60),i+60)))}}
    return bad},
  /* what is visibly between two pictures right now */
  mid:function(p,seen){var svg=p.querySelector(".vs-canvas svg");if(!svg)return;
    [].forEach.call(svg.querySelectorAll("[data-viz-id]"),function(e){var id=e.getAttribute("data-viz-id"),kind=id.split(":")[0],t=e.getAttribute("transform");
      if(t&&!/^translate\\(0 -?0\\)$/.test(t))seen["transform:"+kind]=1;
      var off=parseFloat(e.style.strokeDashoffset);if(off>0.5)seen["sweep:"+kind]=1});
    if([].some.call(p.querySelectorAll(".vs-sync [style]"),function(e){return /scale\\(1\\.[0-9]*[1-9]/.test(e.style.transform)||/[1-9]/.test(e.style.boxShadow)}))seen.pulse=1;
    if(svg.querySelector("[data-viz-ghost]"))seen.ghost=1;
    if(document.documentElement.scrollWidth>document.documentElement.clientWidth+1)seen.overflow=1},
  rects:function(p){var o={};[].forEach.call(p.querySelectorAll(".vs-canvas [data-viz-id] > rect:first-child"),function(r){o[r.parentNode.getAttribute("data-viz-id")]=[+r.getAttribute("x"),+r.getAttribute("y")]});return o},
  /* one animated press: samples every frame until the stage is at rest */
  press:async function(p,button,seen){var from=M.rects(p),t=performance.now(),samples=[];M.parts(p)[button].click();var started=p._motion.busy();
    while(p._motion.busy()&&performance.now()-t<2000){M.mid(p,seen);samples.push(M.rects(p));await M.frame()}
    var ms=performance.now()-t,to=M.rects(p);
    Object.keys(to).forEach(function(id){if(!from[id])return;[0,1].forEach(function(a){var lo=Math.min(from[id][a],to[id][a]),hi=Math.max(from[id][a],to[id][a]);
      if(hi-lo>4&&samples.some(function(s){return s[id]&&s[id][a]>lo+0.5&&s[id][a]<hi-0.5}))seen["glide:"+id.split(":")[0]]=1})});
    return {started:started,ms:ms,frames:samples.length}}
};true`;

/* every check, in one tab of the running Chrome; returns how much of the real site was walked */
async function run(ws, ORIGIN) {
  const cdp = new CDP(ws); await cdp.open();
  const { targetId } = await cdp.send("Target.createTarget", { url: "about:blank" });
  const { sessionId: S } = await cdp.send("Target.attachToTarget", { targetId, flatten: true });
  const send = (m, p) => cdp.send(m, p, S);
  let where = "start";
  cdp.handlers.push(m => {
    if (m.sessionId !== S) return;
    const p = m.params || {};
    if (m.method === "Fetch.requestPaused") {
      const u = p.request.url;
      if (u.startsWith(ORIGIN) || u.startsWith("data:") || u.startsWith("blob:")) send("Fetch.continueRequest", { requestId: p.requestId }).catch(() => {});
      else { external.push(u); fail(where, "external request " + u); send("Fetch.failRequest", { requestId: p.requestId, errorReason: "InternetDisconnected" }).catch(() => {}); }
    }
    if (m.method === "Runtime.exceptionThrown") fail(where, "page error " + (p.exceptionDetails.exception && p.exceptionDetails.exception.description || p.exceptionDetails.text));
    if (m.method === "Runtime.consoleAPICalled" && (p.type === "error" || p.type === "assert")) fail(where, "console." + p.type + " " + p.args.map(a => a.value || a.description).join(" "));
    if (m.method === "Network.responseReceived" && p.response.status >= 400) fail(where, p.response.status + " " + p.response.url);
  });
  await send("Fetch.enable", { patterns: [{ urlPattern: "*" }] });
  await Promise.all(["Page.enable", "Runtime.enable", "Network.enable"].map(m => send(m)));
  await send("Network.setCacheDisabled", { cacheDisabled: true });
  await send("Page.addScriptToEvaluateOnNewDocument", { source: 'Object.defineProperty(Navigator.prototype,"onLine",{get:function(){return false}})' });
  async function ev(expr) {
    const r = await send("Runtime.evaluate", { expression: expr, awaitPromise: true, returnByValue: true });
    if (r.exceptionDetails) throw new Error("eval failed: " + (r.exceptionDetails.exception && r.exceptionDetails.exception.description || r.exceptionDetails.text) + "\n  in: " + expr.slice(0, 200));
    return r.result.value;
  }
  async function expect(name, body) { where = name; checks++; const r = await ev(`(async function(){${body}})()`); if (r !== "ok") fail(name, String(r)); }
  async function load(qs) {
    await send("Page.navigate", { url: "about:blank" });
    await send("Page.navigate", { url: ORIGIN + "/index.html" + qs });
    for (let i = 0; i < 100; i++) { await sleep(80); try { if (await ev("document.documentElement.dataset.ready==='1' && !document.documentElement.dataset.loading")) { await ev(PAGE); return; } } catch (e) {} }
    throw new Error("site did not boot: " + qs);
  }
  async function go(hash) {
    where = hash; await ev(`location.hash=${JSON.stringify(hash)}`); await sleep(60);
    for (let i = 0; i < 100 && await ev("!!document.documentElement.dataset.loading"); i++) await sleep(50);
    await ev(`(function(){document.querySelectorAll("#main details").forEach(function(d){d.open=true;d.dispatchEvent(new Event("toggle"))});return true})()`); await sleep(80);
  }
  const motion = value => send("Emulation.setEmulatedMedia", { features: [{ name: "prefers-reduced-motion", value }] });
  /* the first player of each preset on the page, as page code */
  const PICK = kind => `[].slice.call(document.querySelectorAll("#main .player")).find(function(p){return p._frames[0].canvas.kind==="${kind}"})`;
  /* what must be seen somewhere in a walk through each preset */
  const MOVES = {
    stackHeap: ["transform:o", "sweep:a", "pulse"],
    erasure: ["transform:e", "sweep:a"],
    pipeline: ["glide:i", "transform:i", "sweep:a"],
    unwind: ["transform:u", "glide:x", "sweep:a"]
  };

  /* ---------- fixture players in four configurations ---------- */
  for (const [[width, height, mobile], dark] of sweep([[1280, 900, false], [360, 760, true]], [false, true])) {
    const tag = width + (dark ? " dark" : " light");
    await motion("no-preference");
    await send("Emulation.setDeviceMetricsOverride", { width, height, deviceScaleFactor: mobile ? 2 : 1, mobile });
    await load("?fixture=1");
    await ev(`(APP.resetState(),APP.setTheme(${dark}),true)`);
    await go("#exam/all"); await go("#topic/fixture");
    /* which lesson page holds the first player of each preset */
    const at = {}, lessonPage = sid => "#topic/fixture/lesson/" + sid;
    for (const sid of await ev(`APP.sectionsOf("fixture").map(function(s){return s.id})`)) {
      await go(lessonPage(sid));
      for (const k of await ev(`[].map.call(document.querySelectorAll("#main .player"),function(p){return p._frames[0].canvas.kind})`)) at[k] = at[k] || sid;
    }
    const kinds = Object.keys(MOVES).filter(k => at[k]);
    Object.keys(MOVES).forEach(k => { checks++; if (!at[k]) fail(tag + " " + k, "no player on any fixture lesson page"); });
    await expect(tag + " bundled library", `var s=[].map.call(document.scripts,function(x){return x.getAttribute("src")});return window.anime&&window.VizMotion&&s.indexOf("vendor/anime/anime.umd.min.js")>=0?"ok":"Anime.js is not loaded from vendor"`);
    for (const kind of kinds) {
      await go(lessonPage(at[kind]));
      await expect(tag + " " + kind + " glides and settles", `var p=${PICK(kind)};if(!p)return "no ${kind} player";p.scrollIntoView({block:"center",behavior:"instant"});
        var seen={},bad=[],n=p._frames.length,times=[];
        M.seek(p,1);if(p._motion.busy())return "scrubber started a transition";
        for(var k=2;k<=n;k++){var r=await M.press(p,"next",seen);if(!r.started)bad.push("step "+k+" snapped");else times.push(r.ms);if(r.started&&r.frames<3)bad.push("step "+k+" drew "+r.frames+" frames");bad=bad.concat(M.settled(p))}
        for(var j=n-1;j>=1;j--){var b=await M.press(p,"prev",seen);if(!b.started)bad.push("back to "+j+" snapped");bad=bad.concat(M.settled(p))}
        var mean=times.reduce(function(a,b){return a+b},0)/times.length;if(!(mean>230&&mean<450))bad.push("mean transition "+Math.round(mean)+" ms");
        var miss=${JSON.stringify(MOVES[kind])}.filter(function(m){return !seen[m]});if(miss.length)bad.push("never seen: "+miss+" (saw "+Object.keys(seen)+")");
        if(seen.overflow)bad.push("sideways scroll during a transition");
        return bad.length?bad.slice(0,5).join("; "):"ok"`);
      await expect(tag + " " + kind + " rapid presses", `var p=${PICK(kind)},b=M.parts(p),n=p._frames.length,bad=[];M.seek(p,1);
        var seq=[];for(var k=1;k<n;k++)seq.push("next");seq.push("prev","next","prev","prev","reset","next");
        for(var i=0;i<seq.length;i++){b[seq[i]].click();if(i%2)await M.wait(40);else await M.frame()}
        if(M.step(p)!==2)bad.push("ended on step "+M.step(p));
        if(!await M.settle([p]))bad.push("never settled");bad=bad.concat(M.settled(p));
        M.seek(p,1);for(var j=0;j<n+2;j++)b.next.click();if(!await M.settle([p]))bad.push("burst never settled");if(M.step(p)!==n)bad.push("burst ended on "+M.step(p));bad=bad.concat(M.settled(p));
        return bad.length?bad.slice(0,5).join("; "):"ok"`);
      await expect(tag + " " + kind + " scrubber snaps", `var p=${PICK(kind)},b=M.parts(p),n=p._frames.length,bad=[];M.seek(p,1);
        b.next.click();if(!p._motion.busy())return "no transition to interrupt";await M.wait(60);M.seek(p,n);
        if(p._motion.busy())bad.push("still moving after the scrubber");bad=bad.concat(M.settled(p));
        M.seek(p,1);b.next.click();await M.wait(60);M.seek(p,2);if(p._motion.busy())bad.push("scrubbing to the same step did not snap");bad=bad.concat(M.settled(p));
        for(var k=1;k<=n;k++){M.seek(p,k);if(p._motion.busy())bad.push("scrubber animated step "+k);if(p.querySelector(".vs-canvas svg [style],.vs-sync [style],.vs-canvas svg [transform]"))bad.push("scrubbed step "+k+" carries motion attributes")}
        return bad.length?bad.slice(0,5).join("; "):"ok"`);
    }
    if (at.stackHeap) await go(lessonPage(at.stackHeap));
    if (at.stackHeap) await expect(tag + " theme and keys", `var p=${PICK("stackHeap")};M.seek(p,1);p.dispatchEvent(new KeyboardEvent("keydown",{key:"ArrowRight",bubbles:true}));if(!p._motion.busy())return "arrow key snapped";await M.settle([p]);
      var t=document.documentElement.getAttribute("data-theme");return (t==="dark")===${dark}?"ok":"theme is "+t`);
    /* the player is drawn first, so the preference changes under it */
    for (const kind of kinds) {
      await motion("no-preference"); await go(lessonPage(at[kind])); await motion("reduce");
      await expect(tag + " " + kind + " reduced motion", `var p=${PICK(kind)},b=M.parts(p),n=p._frames.length,bad=[];M.seek(p,1);
      for(var k=2;k<=n;k++){b.next.click();if(p._motion.busy())bad.push("step "+k+" animated");if(p.querySelector(".vs-canvas svg [style],.vs-sync [style],.vs-canvas svg [transform],[data-viz-ghost]"))bad.push("step "+k+" carries motion attributes");bad=bad.concat(M.settled(p))}
      return bad.length?bad.slice(0,5).join("; "):"ok"`);
    }
  }

  /* ---------- a box that leaves lifts away; a preference change mid-session is honoured ---------- */
  await motion("no-preference");
  await load("?fixture=1");
  await expect("leaving box", `var b={t:"player",title:"leave",frames:[{canvas:{kind:"unwind",frames:[{id:"a",method:"a",status:"waiting"},{id:"b",method:"b",status:"throwing"}]},active:[],metrics:[],caption:"one"},{canvas:{kind:"unwind",frames:[{id:"a",method:"a",status:"catching"}]},active:[],metrics:[],caption:"two"}]};
    var m=document.getElementById("main");m.innerHTML="";var p=APP.block(b);m.appendChild(p);var seen={};await M.press(p,"next",seen);if(!seen.ghost)return "popped frame vanished at once";if(!seen["glide:u"])return "remaining frame did not glide";var bad=M.settled(p);return bad.length?bad.join("; "):"ok"`);

  await expect("pointers: kept and new", `var heap=[{id:"o1",cls:"Cup",fields:{}}],stack=[{frame:"main",vars:{a:"->o1"}}],mem={kind:"stackHeap",stack:stack,heap:heap};
    var b={t:"player",title:"link",frames:[{canvas:mem,active:[],actionEdge:{from:"main.a",to:"o1"},metrics:[],caption:"one"},{canvas:mem,active:[],metrics:[],caption:"two"},{canvas:{kind:"stackHeap",stack:[{frame:"main",vars:{a:"->o1",b:"->o1"}}],heap:heap},active:[],metrics:[],caption:"three"}]};
    var m=document.getElementById("main");m.innerHTML="";var p=APP.block(b);m.appendChild(p);M.parts(p).next.click();await M.frame();
    var ref=p.querySelector('[data-viz-id="r:main.a"]');if(!ref)return "no pointer";if(ref.style.strokeDasharray)return "the pointer was traced again";await M.settle([p]);var bad=M.settled(p);
    M.parts(p).next.click();await M.frame();var fresh=p.querySelector('[data-viz-id="r:main.b"]');if(!fresh||!(parseFloat(fresh.style.strokeDashoffset)>0))return "a new pointer was not traced";await M.settle([p]);bad=bad.concat(M.settled(p));return bad.length?bad.join("; "):"ok"`);

  /* ---------- every real player, every step ---------- */
  let nPlayers = 0, nSteps = 0;
  for (const [width, height, mobile, dark] of [[1280, 900, false, false], [360, 760, true, true]]) {
    await send("Emulation.setDeviceMetricsOverride", { width, height, deviceScaleFactor: mobile ? 2 : 1, mobile });
    await load("");
    await ev(`(APP.resetState(),APP.setTheme(${dark}),true)`);
    await go("#exam/all"); await ev(`APP.ensureExam("all").then(function(){return true})`);
    const topics = await ev(`APP.manifest.topics.filter(function(m){return APP.isReady(m)}).map(function(m){return m.id})`);
    for (const id of topics) {
      await go("#topic/" + id);
      const lessons = await ev(`APP.sectionsOf(${JSON.stringify(id)}).map(function(s){return s.id})`);
      for (const sid of lessons) {
        await go("#topic/" + id + "/lesson/" + sid);
        where = width + " " + id + "/" + sid; checks++;
        const r = await ev(`(async function(){var s=document.getElementById("s-${sid}"),list=[].slice.call((s||document).querySelectorAll(".player")),bad=[],steps=0;
          var max=Math.max.apply(null,[0].concat(list.map(function(p){return p._frames.length})));
          list.forEach(function(p){M.seek(p,1)});
          for(var k=2;k<=max;k++){var live=list.filter(function(p){return p._frames.length>=k});
            live.forEach(function(p){var f=p._frames[k-1];M.parts(p).next.click();if(f.canvas.kind!=="svg"&&f.actionEdge&&!p._motion.busy())bad.push(f.canvas.kind+" step "+k+" snapped")});
            if(!await M.settle(live))bad.push("step "+k+" never settled");
            live.forEach(function(p){steps++;bad=bad.concat(M.settled(p))});
            await M.settle(live)}
          return {n:list.length,steps:steps,bad:bad.slice(0,5)}})()`);
        r.bad.forEach(x => fail(where, x)); nPlayers += r.n; nSteps += r.steps;
      }
    }
  }
  checks++; if (!nPlayers) fail("real players", "none found");
  checks++; if (external.length) fail("offline", external.length + " external requests");
  checks++; if (!requests.includes("/vendor/anime/anime.umd.min.js")) fail("offline", "the library was not served from this site");
  return { nPlayers, nSteps };
}

(async () => {
  if (!CHROME) { console.error("No Chrome found; set CHROME=/path/to/chrome"); process.exit(2); }
  const srv = await serve();
  let ch, walked;
  try {
    ch = await launch();
    walked = await run(ch.ws, "http://127.0.0.1:" + srv.address().port);
  } finally {
    if (ch) ch.proc.kill();
    srv.close();
  }
  const { nPlayers, nSteps } = walked;
  const uniq = [...new Set(problems)];
  console.log("motion_test: 4 fixture configurations, " + nPlayers + " real player visits, " + nSteps + " animated steps, " + checks + " checks, " + external.length + " external requests");
  if (uniq.length) { console.log(uniq.length + " problem(s):"); uniq.slice(0, 80).forEach(p => console.log("  - " + p)); process.exit(1); }
  console.log("PASS"); process.exit(0);
})().catch(e => { console.error(e); process.exit(2); });
