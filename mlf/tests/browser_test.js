#!/usr/bin/env node
/* Gates 7 and 8: open every route under every ready exam, build every lesson section (patches included, "Go deeper" opened),
 * answer every PYQ with its stored key, check altKey review colouring, keyboard, export/import, reload; fail on any console,
 * page or KaTeX error, any 404, any raw markdown table row or code fence, sideways scroll at 360 px; repeat in dark mode;
 * the whole run is OFFLINE: every request to a host other than the local server is blocked and reported.
 * Needs Google Chrome (or CHROME=/path). No npm packages: Node's built-in WebSocket speaks the DevTools protocol.
 * Usage: node tests/browser_test.js [--fixture] [--quick] */
"use strict";
const http = require("http"), fs = require("fs"), path = require("path"), os = require("os"), { spawn } = require("child_process");
const ROOT = path.resolve(__dirname, "..");
const FIXTURE = process.argv.includes("--fixture"), QUICK = process.argv.includes("--quick");
const ONLY = (process.argv[process.argv.indexOf("--only") + 1] || "").split(",").filter(x => process.argv.includes("--only") && x);
const pick = r => !ONLY.length || r === "#home" || ONLY.some(o => r.indexOf(o) >= 0);
const CHROME = process.env.CHROME || ["/Applications/Google Chrome.app/Contents/MacOS/Google Chrome", "/usr/bin/google-chrome", "/usr/bin/chromium", "/usr/bin/chromium-browser"].find(p => fs.existsSync(p));
const TYPES = { ".html": "text/html", ".js": "text/javascript", ".css": "text/css", ".svg": "image/svg+xml", ".woff2": "font/woff2", ".woff": "font/woff", ".ttf": "font/ttf", ".json": "application/json", ".png": "image/png" };
const problems = [], notFound = [], requests = [], failing = {};
let expecting = false, checks = 0, boot = null, letters = null, followups = null;
/* Firebase sync is the only allowed network user: its requests are still blocked here, and the site must keep working. */
const SYNC_HOSTS = /^https:\/\/(www\.gstatic\.com\/firebasejs\/|[\w-]+\.googleapis\.com\/|[\w-]+\.firebaseapp\.com\/)/;
function fail(where, msg) { problems.push(where + ": " + msg); }

function serve() {
  return new Promise(res => {
    const srv = http.createServer((req, rsp) => {
      const u = decodeURIComponent(req.url.split("?")[0]);
      requests.push(u);
      const k = Object.keys(failing).find(x => u.endsWith(x) && failing[x] > 0);
      if (k) { failing[k]--; rsp.writeHead(503, { "Cache-Control": "no-store" }); return rsp.end("unavailable"); }
      let f = (u.startsWith("/shared/") || !fs.existsSync(path.join(ROOT, u)) ? path.join(ROOT, "..", u) : path.join(ROOT, u === "/" ? "index.html" : u));
      if ((!f.startsWith(ROOT) && !f.startsWith(path.join(ROOT, "..") + path.sep)) || !fs.existsSync(f) || fs.statSync(f).isDirectory()) { notFound.push(u); rsp.writeHead(404); return rsp.end("not found"); }
      rsp.writeHead(200, { "Content-Type": TYPES[path.extname(f)] || "application/octet-stream" }); fs.createReadStream(f).pipe(rsp);
    });
    srv.listen(0, "127.0.0.1", () => res(srv));
  });
}
function launch() {
  return new Promise((res, rej) => {
    const dir = fs.mkdtempSync(path.join(os.tmpdir(), "mlf-chrome-"));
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
const { FAST, frames, turn } = require("../../tests/pace");
const sleep = ms => new Promise(r => setTimeout(r, ms));

(async () => {
  if (!CHROME) { console.error("No Chrome found; set CHROME=/path/to/chrome"); process.exit(2); }
  const srv = await serve(), port = srv.address().port, ORIGIN = "http://127.0.0.1:" + port;
  const ch = await launch(), cdp = new CDP(ch.ws); await cdp.open();
  const { targetId } = await cdp.send("Target.createTarget", { url: "about:blank" });
  const { sessionId: S } = await cdp.send("Target.attachToTarget", { targetId, flatten: true });
  const send = (m, p) => cdp.send(m, p, S);
  let where = "start"; const external = [];
  cdp.on(m => {
    if (m.sessionId !== S) return;
    const p = m.params || {};
    if (m.method === "Fetch.requestPaused") {
      const u = p.request.url;
      if (u.startsWith(ORIGIN) || u.startsWith("data:") || u.startsWith("blob:")) send("Fetch.continueRequest", { requestId: p.requestId }).catch(() => {});
      else { external.push(u); if (!SYNC_HOSTS.test(u)) fail(where, "blocked external request (offline gate) " + u); send("Fetch.failRequest", { requestId: p.requestId, errorReason: "InternetDisconnected" }).catch(() => {}); }
    }
    if (m.method === "Runtime.exceptionThrown") fail(where, "page error " + (p.exceptionDetails.exception && p.exceptionDetails.exception.description || p.exceptionDetails.text));
    if (m.method === "Runtime.consoleAPICalled" && (p.type === "error" || p.type === "assert")) fail(where, "console." + p.type + " " + p.args.map(a => a.value || a.description).join(" "));
    if (m.method === "Log.entryAdded" && p.entry.level === "error" && !(expecting && /503/.test(p.entry.text)) && !(SYNC_HOSTS.test(p.entry.url || "") && /ERR_INTERNET_DISCONNECTED/.test(p.entry.text))) fail(where, "log error " + p.entry.text + " " + (p.entry.url || ""));
    if (m.method === "Network.responseReceived" && p.response.status >= 400 && !(expecting && p.response.status === 503)) fail(where, p.response.status + " " + p.response.url);
  });
  await send("Fetch.enable", { patterns: [{ urlPattern: "*" }] });
  await Promise.all(["Page.enable", "Runtime.enable", "Network.enable", "Log.enable"].map(m => send(m)));
  await send("Network.setCacheDisabled", { cacheDisabled: true });
  async function ev(expr) {
    const r = await send("Runtime.evaluate", { expression: expr, awaitPromise: true, returnByValue: true });
    if (r.exceptionDetails) throw new Error("eval failed: " + (r.exceptionDetails.exception && r.exceptionDetails.exception.description || r.exceptionDetails.text) + "\n  in: " + expr.slice(0, 200));
    return r.result.value;
  }
  async function load(qs) {
    where = "load " + qs;
    await send("Page.navigate", { url: ORIGIN + "/index.html" + qs });
    for (let i = 0; i < 100; i++) { await sleep(100); try { if (await ev("document.documentElement.dataset.ready==='1'")) return; } catch (e) {} }
    throw new Error("site did not boot: " + qs);
  }
  /* page-side checks after each route */
  const CHECK = `(function(){var m=document.getElementById("main"),out=[];var t=m.innerText||"";
    t.split("\\n").forEach(function(l){if(/^\\s*\\|.*\\|\\s*$/.test(l))out.push("raw table row: "+l.slice(0,80));if(l.indexOf("\`\`\`")>=0)out.push("raw code fence: "+l.slice(0,80))});
    if(m.querySelector(".katex-error"))out.push("KaTeX error: "+m.querySelector(".katex-error").textContent.slice(0,80));
    if(/Something went wrong/.test(t))out.push("route crashed: "+t.slice(0,300));
    if(m.querySelector(".bad-block"))out.push("unknown block type");
    if(window.__xss)out.push("XSS executed: "+window.__xss);
    if(document.querySelector('#main img[src="x"]'))out.push("unsanitised <img> in page");
    if(APP.errors.length)out.push("loader: "+APP.errors.join("; "));
    var w=document.documentElement.scrollWidth,v=window.innerWidth;if(w>v+1){var bad=[].slice.call(document.querySelectorAll("body *")).filter(function(e){return e.getBoundingClientRect().right>v+1}).pop();out.push("sideways scroll: page "+w+"px > viewport "+v+"px"+(bad?" (widest: "+bad.tagName.toLowerCase()+"."+String(bad.className&&bad.className.baseVal!=null?bad.className.baseVal:bad.className).split(" ").join(".")+")":"")+" over: "+[].slice.call(document.querySelectorAll("body *")).filter(function(e){var cs=getComputedStyle(e);return e.scrollWidth>e.clientWidth+1&&cs.overflowX==="visible"&&e.clientWidth>0}).slice(-3).map(function(e){return e.parentNode.className+">"+e.parentNode.parentNode.className+">"+e.tagName+" "+e.innerText.slice(0,40)+" "+e.scrollWidth+">"+e.clientWidth}).join(" | "))}
    var TEX=/\\$|\\\\(frac|begin|mathbb|lambda|sigma|nabla|sqrt|lVert|dfrac|tfrac|operatorname)/;
    [].slice.call(document.querySelectorAll("#app-top a,.topbar a,.ttabs a,.rsecs a,.path a,.lnav a,.crumb,#sres .hit,#main .hit,.hbar .hb-l,.nextup h2")).forEach(function(e){var c=e.cloneNode(true);[].slice.call(c.querySelectorAll(".katex,.katex-display")).forEach(function(k){k.remove()});if(TEX.test(c.textContent))out.push("raw TeX in "+(e.className||e.tagName)+": "+c.textContent.slice(0,80))});
    if(TEX.test(document.title))out.push("raw TeX in title: "+document.title);
    [].slice.call(m.querySelectorAll("h1,h2,h3,summary,.opt .ot,.stem,.prose")).forEach(function(e){if(e.querySelector(".katex"))return;if(/\\\\(frac|begin|mathbb|lambda|lVert|dfrac|tfrac)/.test(e.innerText||""))out.push("unrendered TeX: "+(e.innerText||"").slice(0,80))});
    if(/Wrong\.\s*Wrong:/.test(t))out.push("doubled verdict word");
    return out})()`;
  const drawn = frames(ev);
  async function visit(hash) {
    where = hash;
    await ev(`location.hash=${JSON.stringify(hash)}`); await drawn(); await idle();
    await ev(`(function(){document.querySelectorAll("#main details").forEach(function(d){d.open=true});})()`); await drawn();
    (await ev(CHECK)).forEach(x => fail(hash, x));
  }
  async function routes() {
    return ev(`(function(){var A=APP,r=["#home","#practice","#mock","#mistakes","#cards","#glossary","#plan","#things","#traps","#coverage","#examday","#cheat","#search","#search/matrix","#settings","#proof"];
      A.manifest.weeks.forEach(function(w){r.push("#week/"+w.num)});
      A.refreshers.forEach(function(x){r.push("#refresher/"+x.id)});r.push("#score");r.push("#cheatsheet","#analysis","#panic","#pinned","#videos");
      A.manifest.topics.forEach(function(m){r.push("#topic/"+m.id);if(!A.isReady(m))return;
        ["teacher","pyqs","remember","cheat","revise","test"].forEach(function(v){r.push("#topic/"+m.id+"/"+v)});
        (m.subs||[]).forEach(function(s){r.push("#topic/"+m.id+"/sub/"+s.id)});
        A.sectionsOf(m.id).forEach(function(s){r.push("#topic/"+m.id+"/lesson/"+s.id)})});
      return r})()`);
  }
  /* a page that has to fetch its files is busy while <html data-loading> is set */
  async function idle() {
    for (let i = 0; i < 200; i++) { if (!(await ev("!!document.documentElement.dataset.loading"))) return; await sleep(50); }
    fail(where, "page stayed in the loading state");
  }
  async function expect(name, body) { checks++; where = name; const r = await ev(`(function(){${body}})()`); if (r !== "ok") fail(name, r); }
  const DATA = /\/js\/data\/(topic-|patch-|pyqs\/|teacher\.js)/;
  const dataRequests = () => requests.filter(u => DATA.test(u));
  async function shuffledLetters() {
    await load(qs); await ev(`APP.ensureExam("all").then(function(){return true})`);
    await expect("shuffled-letter verdict regression", `var A=APP,L="ABCDEFGH",qs=[],moved=0,n=0,seed=7,random=Math.random;
      Object.keys(A.qIndex).forEach(function(k){var q=A.qIndex[k],t=A.qType(q);if(!q.pyq&&q.shuffle!==false&&(t==="MCQ"||t==="MSQ")&&!(A.unscored&&A.unscored(q)))qs.push(q)});
      if(qs.length<20)return "only "+qs.length+" shuffled questions found";
      Math.random=function(){seed=(seed*16807)%2147483647;return (seed-1)/2147483646};
      try{
        var m=document.getElementById("main");
        for(var x=0;x<qs.length;x++){var q=qs[x],K=A.keyIdx(q),wrong=A.qOptions(q).map(function(_,i){return i}).filter(function(i){return K.indexOf(i)<0});
          for(var mode=0;mode<4;mode++){
            if(mode===1&&!wrong.length)continue;
            m.innerHTML="";var c=A.qcard(q,{shuffle:true,noRetry:true});m.appendChild(c);
            var opts=[].slice.call(c.querySelectorAll(":scope > .qb > [data-slot=ans] .opt"));
            var pick=mode===0?K:mode===1?[wrong[0]]:[];opts.forEach(function(o){if(pick.indexOf(+o.dataset.oi)>=0)o.click()});
            if(mode<2){var s=[].slice.call(c.querySelectorAll(":scope > .qb > .qa button")).find(function(b){return b.textContent==="Submit"});s.click();if(!c.isDone())s.click()}
            else if(mode===2)c.reveal();else c.peek();
            var shown=opts.filter(function(o){return o.matches(mode===3?".xp-key":".right:not(.alsoacc)")}).map(function(o){return o.querySelector(".k2").textContent}).join(", ");
            var v=c.querySelector(":scope > .qb > [data-slot=res] > .verdict, :scope > .qb > [data-slot=res] > .peek > .verdict"),hit=v&&v.textContent.match(/(?:answer is|primary key is) ([A-H](?:, [A-H])*)/),said=hit?hit[1]:"";
            if(!shown||said!==shown)return q.uid+" mode "+mode+": verdict says '"+said+"', green options are '"+shown+"'";
            if(said!==K.map(function(i){return L[i]}).sort().join(", "))moved++;
            var notes=[].slice.call(c.querySelectorAll(".optnote.t > b")).map(function(b){return b.textContent}).join(", ");if(notes&&notes!==shown)return q.uid+": option notes use other letters ("+notes+" vs "+shown+")";
            n++}}
      }finally{Math.random=random}
      window.__letters={questions:qs.length,verdicts:n,moved:moved};
      return moved>50?"ok":"shuffled letters rarely differed from bank letters ("+moved+"), the check proves nothing"`);
    letters = await ev("window.__letters||null");
    await ev(`(APP.resetState(),true)`);
  }
  /* Follow-up (transfer) questions are written with the right option first, so they must be shuffled on screen */
  async function transferShuffle() {
    await load(qs); await ev(`APP.ensureExam("all").then(function(){return true})`);
    await expect("follow-up shuffle", `var A=APP,L="ABCDEFGH",seed=11,random=Math.random,n=0,total=0,at={},m=document.getElementById("main"),pyqs=[];
      Object.keys(A.packs).forEach(function(e){Object.keys(A.packs[e]).forEach(function(t){A.packs[e][t].pyqs.forEach(function(q){var x=q.sol&&q.sol.transfer;if(x&&(x.type==="MCQ"||x.type==="MSQ")){total++;pyqs.push(q)}})})});
      if(!total)return "no multiple-choice follow-ups found";
      Math.random=function(){seed=(seed*16807)%2147483647;return (seed-1)/2147483646};
      try{
        for(var i=0;i<pyqs.length;i++){var q=pyqs[i];m.innerHTML="";var c=A.qcard(q);m.appendChild(c);c.reveal();
          var f=c.querySelector(".sol .qcard");if(!f)return q.uid+": no follow-up card";
          var K=A.keyIdx(f.q),opts=[].slice.call(f.querySelectorAll(":scope > .qb > [data-slot=ans] .opt"));
          opts.forEach(function(o){if(K.indexOf(+o.dataset.oi)>=0)o.click()});f.grade();
          if(!f.classList.contains("ok"))return q.uid+": follow-up key not accepted";
          var green=opts.filter(function(o){return o.matches(".right")}).map(function(o){return o.querySelector(".k2").textContent}).join(", ");
          var v=f.querySelector(":scope > .qb > [data-slot=res] > .verdict"),hit=v&&v.textContent.match(/answer is ([A-H](?:, [A-H])*)/);
          if(!hit||hit[1]!==green)return q.uid+": follow-up verdict letter differs from the green option";
          at[green]=(at[green]||0)+1;n++}
      }finally{Math.random=random}
      window.__followups={n:n,at:at};
      if(n!==total)return "only "+n+" of "+total+" follow-ups checked";
      return Object.keys(at).length>=3&&(at.A||0)<n/2?"ok":"follow-ups are not shuffled: right answers by letter "+JSON.stringify(at)`);
    followups = await ev("window.__followups||null");
    await ev(`(APP.resetState(),true)`);
  }
  async function lazyChecks() {
    /* nothing but the shell at #home, on a first visit and for a returning learner */
    await load(qs); await ev(`(APP.resetState(),APP.setTheme(false),location.hash="#home",true)`);
    requests.length = 0; await load(qs + (qs ? "&" : "?") + "lz=1");
    checks++; if (dataRequests().length) fail("lazy loading", "data files fetched at #home: " + dataRequests().join(", "));
    boot = { js: requests.filter(u => u.endsWith(".js")).length, data: dataRequests().length };
    await ev(`(function(){var A=APP,S=A.load();Object.keys(A.toc).forEach(function(id){var t=A.toc[id];t.pyqs.forEach(function(q,i){if(i%3<2)S.ans[q.uid]={n:1,ok:i%3===0,conf:"Sure",t:1,topic:id,concept:q.concept,pyq:true,exam:q.exam}});
      t.sections.forEach(function(s,i){if(i%2===0)S.read[id+":"+s.id]=1;s.checks.forEach(function(u,j){if(j===0)S.ans[u]={n:1,ok:true,conf:"Sure",t:1,topic:id}})})});A.save();return true})()`);
    for (const [ex, scope] of [["q2", "exam"], ["q1", "exam"], ["q1", "all"], ["all", "exam"]]) {
      requests.length = 0; await load(qs + (qs ? "&" : "?") + "lz=" + ex + scope);
      await ev(`(APP.setExam("${ex}"),APP.load().prefs.scope="${scope}",APP.save(),location.hash="#home",APP.route(),true)`); await sleep(80);
      const before = await ev(`document.getElementById("main").innerHTML+"|"+APP.nextStep().href`);
      checks++; if (dataRequests().length) fail("lazy loading", ex + " home fetched " + dataRequests().join(", "));
      await ev(`APP.ensureExam("all").then(function(){APP.route();return true})`); await sleep(80);
      const after = await ev(`document.getElementById("main").innerHTML+"|"+APP.nextStep().href`);
      checks++; if (before !== after) { let i = 0; while (before[i] === after[i]) i++; fail("home parity " + ex + "/" + scope, "home differs once data is loaded: " + before.slice(i - 60, i + 60) + " ≠ " + after.slice(i - 60, i + 60)); }
    }
    await ev(`(APP.resetState(),true)`);
    /* one topic page fetches that topic only */
    await load(qs + (qs ? "&" : "?") + "lz=2");
    const T = await ev(`APP.manifest.topics.filter(function(m){return !m.fixture&&APP.isReady(m)}).map(function(m){return {id:m.id,files:APP.topicFiles(m,["q2"])}})`);
    const a = T[0], b = T.find(t => t.files.length > 2) || T[1];
    requests.length = 0; await visit("#topic/" + a.id);
    checks++; const want = a.files.concat("js/data/teacher.js").map(f => "/" + f).sort().join(), got = dataRequests().sort().join();
    if (want !== got) fail("lazy loading", "topic " + a.id + " fetched " + got + " instead of " + want);
    requests.length = 0; await visit("#topic/" + a.id + "/pyqs"); await visit("#home"); await visit("#topic/" + a.id);
    checks++; if (dataRequests().length) fail("lazy loading", "a loaded file was fetched again: " + dataRequests().join());
    /* one dropped request: retried silently */
    expecting = true;
    const pack = b.files[b.files.length - 1];
    await load(qs + (qs ? "&" : "?") + "lz=3"); requests.length = 0; failing[pack] = 1;
    await visit("#topic/" + b.id + "/pyqs");
    checks++; if (requests.filter(u => u.endsWith(pack)).length !== 2) fail("retry once", "expected 2 requests for " + pack + ", saw " + requests.filter(u => u.endsWith(pack)).length);
    await expect("retry once", `return document.querySelector("#main .qcard")?"ok":"topic did not render after the retry"`);
    /* three drops: Retry box, then recovery; files that arrived are not fetched again */
    await load(qs + (qs ? "&" : "?") + "lz=4"); requests.length = 0; failing[pack] = 3;
    await visit("#topic/" + b.id + "/pyqs"); where = "three failures";
    await expect("three failures", `return /Could not load, try again/.test(document.getElementById("main").textContent)&&document.getElementById("b-retry")?"ok":"no retry box"`);
    checks++; if (requests.filter(u => u.endsWith(pack)).length !== 3) fail("three failures", "expected 3 attempts, saw " + requests.filter(u => u.endsWith(pack)).length);
    await ev(`(document.getElementById("b-retry").click(),true)`); await sleep(100); await idle();
    await expect("recovery", `return document.querySelector("#main .qcard")&&!document.getElementById("b-retry")?"ok":"retry button did not recover"`);
    checks++; if (requests.filter(u => u.endsWith(b.files[0])).length !== 1) fail("recovery", "an already loaded file was fetched again");
    checks++; if (requests.filter(u => u.endsWith(pack)).length !== 4) fail("recovery", "failed file was not fetched afresh");
    /* a single past question, search and the formula drawer recover too */
    await load(qs + (qs ? "&" : "?") + "lz=5"); requests.length = 0;
    const uid = await ev(`APP.toc["${b.id}"].pyqs[0].uid`);
    await visit("#pyq/" + uid);
    await expect("single question", `return document.querySelector("#main .qcard")?"ok":"no card"`);
    checks++; const other = dataRequests().filter(u => b.files.indexOf(u.slice(1)) < 0); if (other.length) fail("single question", "fetched other topics: " + other.join());
    await load(qs + (qs ? "&" : "?") + "lz=6"); failing[pack] = 3;
    await ev(`(APP.openSearch(),true)`); await sleep(3000);
    await expect("search failure", `return document.getElementById("sr-retry")?"ok":"no retry in search"`);
    await ev(`(document.getElementById("sr-retry").click(),true)`); await sleep(1200);
    await expect("search recovery", `var i=document.getElementById("sq");i.value=APP.toc["${b.id}"].pyqs[0].id;i.oninput();return !document.getElementById("sr-retry")&&document.querySelector("#sres .hit")?"ok":"search did not recover"`);
    await load(qs + (qs ? "&" : "?") + "lz=7"); failing[pack] = 3;
    await ev(`(document.getElementById("b-f").click(),true)`); await sleep(3000);
    await expect("drawer failure", `return document.getElementById("dr-retry")?"ok":"no retry in the formula drawer"`);
    await ev(`(document.getElementById("dr-retry").click(),true)`); await sleep(1200);
    await expect("drawer recovery", `var d=document.querySelector(".drawer");var ok=d&&!document.getElementById("dr-retry")&&!d.querySelector(".loading");if(d)d.querySelector(".x").click();return ok?"ok":"drawer did not recover"`);
    expecting = false;
    /* parallel callers share one request each, and nothing registers twice */
    await load(qs + (qs ? "&" : "?") + "lz=8"); requests.length = 0;
    await ev(`Promise.all([APP.ensure("${b.id}"),APP.ensure("${b.id}"),APP.ensureExam("q2"),APP.ensureExam("all")]).then(function(){return true})`);
    checks++; const per = {}; dataRequests().forEach(u => { per[u] = (per[u] || 0) + 1 }); if (Object.values(per).some(n => n !== 1)) fail("shared promise", "parallel callers fetched " + JSON.stringify(per));
    boot.all = Object.keys(per).length + 1;   /* + teacher.js */
    await expect("no double registration", `var bad=Object.keys(APP.toc).filter(function(id){return APP.pyqsOf(id,"all","all").length!==APP.toc[id].pyqs.length||APP.topics[id].sections.length!==APP.toc[id].sections.length});return bad.length?"counts differ: "+bad:"ok"`);
    await ev(`(APP.resetState(),true)`);
  }
  async function readyExams() { return ev(`Object.keys(APP.manifest.exams).filter(function(k){return /ready|in-progress/.test(APP.manifest.exams[k].status)}).concat(["all"])`); }

  const qs = FIXTURE ? "?fixture=1" : "";
  await lazyChecks();
  await shuffledLetters();
  await transferShuffle();
  await load(qs);
  await ev(`(APP.resetState(),APP.setTheme(false),location.hash="#home",true)`);
  const exams = await readyExams();
  let nRoutes = 0, nPyq = 0, nUn = 0;
  /* a fast run opens each page once at each width, half of them under each exam */
  for (const [i, ex] of exams.entries()) {
    await visit("#exam/" + ex);
    const rs = await routes();
    for (const r of turn(QUICK ? rs.slice(0, 20) : rs, i, exams.length).filter(pick)) { await visit(r); nRoutes++; }
  }
  /* every PYQ answered with its stored key, marked correct, review highlights the primary key only */
  await visit("#exam/all"); await ev(`APP.ensureExam("all").then(function(){return true})`);
  const uids = (await ev(`(function(){var o=[];Object.keys(APP.packs).forEach(function(e){Object.keys(APP.packs[e]).forEach(function(t){APP.packs[e][t].pyqs.forEach(function(q){o.push([q.uid,t])})})});return o})()`)).filter(x => pick("#topic/" + x[1])).map(x => x[0]);
  for (const u of uids) {
    await visit("#pyq/" + u);
    const r = await ev(`(function(){var A=APP,q=A.findPyq(${JSON.stringify(u)}),c=document.querySelector("#main .qcard");if(!c)return "no card";
      var t=A.qType(q);
      function btn(re){return [].slice.call(c.querySelectorAll(".qa button")).find(function(b){return re.test(b.textContent)})}
      if(A.unscored(q)){var b=btn(/not scored/);if(!b)return "unscored question has no 'Check (not scored)' button";b.click();if(A.load().ans[q.uid]&&!A.load().ans[q.uid].unscored)return "unscored question was recorded in progress";return "unscored"}
      if(t==="NUM"||t==="SA"){var i=c.querySelector(".numin input");
        if(q.range){var lo=q.range[0],hi=q.range[1],e=Math.max(1e-4,(hi-lo)/1000);if(!A.check(q,String(lo))||!A.check(q,String(hi)))return "range endpoint rejected";if(A.check(q,String(lo-e))||A.check(q,String(hi+e)))return "value outside range accepted";i.value=String(+((lo+hi)/2).toFixed(6))}
        else i.value=String([].concat(q.key)[0])}
      else{var K=A.keyIdx(q);if(!K||!K.length)return "no usable key";c.querySelectorAll(".opt").forEach(function(o){if(K.indexOf(+o.dataset.oi)>=0)o.click()})}
      var sub=btn(/^Submit$/);if(!sub)return "no Submit button";sub.click();if(!c.isDone())sub.click();
      if(!c.classList.contains("ok"))return "not marked correct (key "+A.keyText(q)+")";
      if(t!=="NUM"&&t!=="SA"){var K2=A.keyIdx(q).slice().sort(),green=[].slice.call(c.querySelectorAll(".opt.right:not(.alsoacc)")).map(function(o){return +o.dataset.oi}).sort();if(green.join()!==K2.join())return "review colours "+green+" but key is "+K2}
      var rec=A.load().ans[q.uid];if(!rec||!rec.ok)return "answer not stored under uid";
      c.querySelectorAll("details").forEach(function(d){d.open=true});if(c.querySelector(".sol")==null)return "no solution shown after submit";
      var all=c.querySelector(".sr-gate button");if(all)all.click();var sa=c.querySelector(".sr-steps");if(sa&&sa.showAll)sa.showAll();A.math(c);
      return "ok"})()`);
    if (r === "unscored") nUn++; else     if (r !== "ok") fail("#pyq/" + u, r); else nPyq++;
    (await ev(CHECK)).forEach(x => fail("#pyq/" + u + " after submit", x));
  }
  /* altKey: primary-only highlighting; alt accepted only when chosen */
  if (FIXTURE) {
    where = "altKey";
    const r = await ev(`(function(){var A=APP,q=A.qIndex["x:fixture:fx-t3"];if(!q)return "fixture altKey question missing";var m=document.getElementById("main");m.innerHTML="";
      var c1=A.qcard(q);m.appendChild(c1);c1.querySelector('.opt[data-oi="1"]').click();c1.grade();
      if(!c1.classList.contains("ok"))return "altKey answer not accepted";
      var g1=[].slice.call(c1.querySelectorAll(".opt.right")).map(function(o){return o.dataset.oi+(o.classList.contains("alsoacc")?"*":"")}).sort().join();
      if(g1!=="0,1*")return "alt chosen: expected key green and alt green with 'also accepted', got "+g1;
      var c2=A.qcard(q);m.appendChild(c2);c2.querySelector('.opt[data-oi="0"]').click();c2.grade();
      var g2=[].slice.call(c2.querySelectorAll(".opt.right")).map(function(o){return o.dataset.oi}).join();
      if(g2!=="0")return "key chosen: only the key may be green, got "+g2;
      var c3=A.qcard(q);m.appendChild(c3);c3.querySelector('.opt[data-oi="3"]').click();c3.grade();
      var g3=[].slice.call(c3.querySelectorAll(".opt.right")).map(function(o){return o.dataset.oi}).join();
      if(g3!=="0"||c3.classList.contains("ok"))return "wrong chosen: expected only the key green, got "+g3;
      return "ok"})()`);
    if (r !== "ok") fail("altKey", r);
    /* keyboard: B then Enter answers a single-choice PYQ */
    where = "keyboard";
    await visit("#pyq/q2:640653771140");
    await ev(`document.querySelector("#main .qcard .stem").click(),true`);
    for (const [key, code] of [["a", "KeyA"], ["Enter", "Enter"]]) {
      await send("Input.dispatchKeyEvent", { type: "keyDown", key, code, text: key === "Enter" ? "\r" : key, windowsVirtualKeyCode: key === "Enter" ? 13 : 65 });
      await send("Input.dispatchKeyEvent", { type: "keyUp", key, code, windowsVirtualKeyCode: key === "Enter" ? 13 : 65 });
      await sleep(80);
    }
    const kb = await ev(`(function(){var c=document.querySelector("#main .qcard");return c.isDone()&&c.classList.contains("ok")?"ok":"keyboard A + Enter did not submit a correct answer"})()`);
    if (kb !== "ok") fail("keyboard", kb);
  }
  /* export / import round trip, then progress survives a reload */
  where = "store";
  const rt = await ev(`(function(){var A=APP,before=JSON.stringify(A.load()),s=A.exportState();A.resetState();if(Object.keys(A.load().ans).length)return "reset did not clear";A.importState(s);var after=JSON.stringify(A.load());
    var b=JSON.parse(before),a=JSON.parse(after);delete b.savedAt;delete a.savedAt;return JSON.stringify(a)===JSON.stringify(b)?"ok":"round trip changed the state"})()`);
  if (rt !== "ok") fail("export/import", rt);
  await ev(`(function(){var S=APP.load();S.read["probe:reload"]=1;APP.save();return true})()`);
  const nAns = await ev(`Object.keys(APP.load().ans).length`);
  await load(qs);
  const nAns2 = await ev(`Object.keys(APP.load().ans).length`), kept = await ev(`!!APP.load().read["probe:reload"]`);
  if (nAns2 !== nAns || !kept) fail("reload", "progress lost on reload (answers " + nAns + " -> " + nAns2 + ", marker kept " + kept + ")");
  /* 360 px phone width and dark mode, every route again */
  await send("Emulation.setDeviceMetricsOverride", { width: 360, height: 760, deviceScaleFactor: 2, mobile: true });
  await load(qs);
  await ev(`(APP.setTheme(true),true)`);
  for (const [i, ex] of exams.entries()) { await visit("#exam/" + ex); const rs = await routes(); for (const r of turn(QUICK ? rs.slice(0, 20) : rs, i + 1, exams.length).filter(pick)) { await visit(r); nRoutes++; } }
  const dark = await ev(`document.documentElement.getAttribute("data-theme")`);
  if (dark !== "dark") fail("dark mode", "theme is " + dark);
  await send("Emulation.setDeviceMetricsOverride", { width: 375, height: 812, deviceScaleFactor: 2, mobile: true });
  await load(qs);
  if (!FAST) for (const r of (await routes())) { await visit(r); nRoutes++; }
  for (const u of uids) { await visit("#pyq/" + u); await ev(`(function(){var c=document.querySelector("#main .qcard");if(c&&c.peek)c.peek();document.querySelectorAll("#main details").forEach(function(d){d.open=true});var s=c&&c.querySelector(".sr-steps");if(s&&s.showAll)s.showAll();return true})()`); await sleep(40); (await ev(CHECK)).forEach(x => fail("#pyq/" + u + " solved view at 375px", x)); }
  await send("Emulation.clearDeviceMetricsOverride");
  await load(qs);
  await ev(`(APP.resetState(),true)`);
  where = "keyboard";
  await visit("#pyq/q2:640653846059");
  await ev(`document.querySelector("#main .qcard .stem").click(),true`);
  for (const [key, code, vk] of [["a", "KeyA", 65], ["Enter", "Enter", 13]]) {
    await send("Input.dispatchKeyEvent", { type: "keyDown", key, code, text: key === "Enter" ? "\r" : key, windowsVirtualKeyCode: vk });
    await send("Input.dispatchKeyEvent", { type: "keyUp", key, code, windowsVirtualKeyCode: vk });
    await sleep(120);
  }
  const kb2 = await ev(`(function(){var c=document.querySelector("#main .qcard");return c.isDone()&&c.classList.contains("ok")?"ok":"keyboard A + Enter did not submit a correct answer"})()`);
  if (kb2 !== "ok") fail("keyboard", kb2);
  /* bundled fonts actually loaded (KaTeX included) */
  const fonts = await ev(`document.fonts.ready.then(function(){var o=[];document.fonts.forEach(function(f){if(f.status==="error")o.push(f.family)});return o})`);
  fonts.forEach(f => fail("fonts", "font failed to load: " + f));
  await ev(`(APP.setTheme(false),APP.resetState(),true)`);
  notFound.forEach(u => fail("server", "404 " + u));
  ch.proc.kill(); srv.close();
  const uniq = [...new Set(problems)];
  if (letters) console.log("shuffled-letter regression: " + letters.questions + " shuffled questions, " + letters.verdicts + " verdicts checked, " + letters.moved + " cited a letter different from the bank letter");
  if (followups) console.log("follow-up shuffle: " + followups.n + " multiple-choice follow-ups, right answers by letter " + JSON.stringify(followups.at));
  if (boot) console.log("lazy loading: " + boot.data + " data files at #home (" + boot.js + " scripts in all); " + boot.all + " data files exist; " + checks + " lazy/letter checks");
  console.log("browser_test" + (FIXTURE ? " (fixture)" : "") + ": " + nRoutes + " route visits, " + nPyq + "/" + uids.length + " PYQs scored correct (+" + nUn + " unscored behaved), " + external.length + " external requests blocked (" + external.filter(u => !SYNC_HOSTS.test(u)).length + " outside the optional sync hosts)");
  if (uniq.length) { console.log(uniq.length + " problem(s):"); uniq.slice(0, 80).forEach(p => console.log("  - " + p)); process.exit(1); }
  console.log("PASS"); process.exit(0);
})().catch(e => { console.error(e); process.exit(2); });
