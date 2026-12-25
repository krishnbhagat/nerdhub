#!/usr/bin/env node
/* Leaving the browser tab and coming back must not cost the reader anything (all five subjects).
 * Headless Chrome with a stand-in Firebase: a signed-in student whose cloud copy lives in the page, so the real
 * js/sync.js runs. Checks: a return with nothing new redraws nothing (PYQ filters and open groups, a playing clip, a
 * typed topic-test answer, a running mock exam); progress from "another device" is merged without redrawing any page
 * but home; what the open page saves afterwards is not lost; and PYQ filters and open groups survive a trip to another
 * tab of the topic until Reset filters. MLT, which only ever redrew home, is checked for the other half: answers,
 * mistake fixes and this device's settings survive a sync, and a reset made on another device still takes over.
 * Usage: node tests/tab_switch_state_test.js [--only mad1]   (needs Google Chrome or CHROME=; no npm) */
"use strict";
const http = require("http"), fs = require("fs"), path = require("path"), os = require("os"), { spawn } = require("child_process");
const HUB = path.resolve(__dirname, "..");
const ONLY = process.argv.includes("--only") ? process.argv[process.argv.indexOf("--only") + 1] : null;
const CHROME = process.env.CHROME || ["/Applications/Google Chrome.app/Contents/MacOS/Google Chrome", "/usr/bin/google-chrome", "/usr/bin/chromium", "/usr/bin/chromium-browser"].find(p => fs.existsSync(p));
const TYPES = { ".html": "text/html", ".js": "text/javascript", ".css": "text/css", ".svg": "image/svg+xml", ".png": "image/png", ".woff2": "font/woff2", ".woff": "font/woff", ".ttf": "font/ttf", ".json": "application/json" };
const sleep = ms => new Promise(r => setTimeout(r, ms));
const problems = [];
let checks = 0, where = "start";
const fail = m => problems.push(where + ": " + m);
const ok = (c, m) => { checks++; if (!c) fail(m); };

const FIREBASE = {
  "firebase-app.js": "export const initializeApp=()=>({});",
  "firebase-auth.js": "export const getAuth=()=>({});export class GoogleAuthProvider{setCustomParameters(){}}"
    + "export const onAuthStateChanged=(a,cb)=>setTimeout(()=>cb({uid:'test-uid',email:'test@ds.study.iitm.ac.in',emailVerified:true}),50);"
    + "export const signOut=async()=>{};export const signInWithPopup=async()=>{};",
  "firebase-firestore.js": "const M=window.__cloud=new Map();window.__reads=0;export const getFirestore=()=>({});"
    + "export const doc=(d,...p)=>p.join('/');export const collection=(d,p)=>p;"
    + "export const getDoc=async k=>{window.__reads++;return{exists:()=>M.has(k),data:()=>M.get(k)}};"
    + "export const setDoc=async(k,v)=>{M.set(k,v)};export const deleteDoc=async k=>{M.delete(k)};export const runTransaction=async()=>{};"
};

const pack = {
  api: "APP", ready: "!!window.APP&&!!APP.load&&!!document.querySelector('#main h1,#main h2')",
  topics: "APP.manifest.topics.filter(function(m){return APP.pyqsOf(m.id).length&&APP.topics[m.id]||((m.packs||{}).q2||[]).length}).map(function(m){return m.id})",
  hash: (t, view) => "#topic/" + t + "/" + view, submit: /^Submit the test$/
};
const SITES = {
  pdsa: { api: "PDSA", ready: "!!window.PDSA&&!!PDSA.load&&!!document.querySelector('#main h1,#main h2')",
    topics: "PDSA.manifest.topics.filter(function(m){return PDSA.topics[m.id]}).map(function(m){return m.id})",
    hash: (t, view) => "#topic-" + t + "/" + view, submit: /^Submit test$/ },
  mad1: pack, mlf: pack, java: pack,
  mlt: { ready: "!!window.MLTQ&&!!window.NHPyq&&!!document.querySelector('#main h1,#main h2')" }
};

function serve() {
  return new Promise(res => {
    const srv = http.createServer((req, rsp) => {
      let u = decodeURIComponent(req.url.split("?")[0]);
      if (u.endsWith("/")) u += "index.html";
      const f = path.join(HUB, u);
      if (!f.startsWith(HUB + path.sep) || !fs.existsSync(f) || fs.statSync(f).isDirectory()) { if (u !== "/favicon.ico") fail("404 " + u); rsp.writeHead(404); return rsp.end("not found"); }
      rsp.writeHead(200, { "Content-Type": TYPES[path.extname(f)] || "application/octet-stream" }); fs.createReadStream(f).pipe(rsp);
    });
    srv.listen(0, "127.0.0.1", () => res(srv));
  });
}
function launch() {
  return new Promise((res, rej) => {
    const dir = fs.mkdtempSync(path.join(os.tmpdir(), "nerdhub-tab-"));
    const p = spawn(CHROME, ["--headless=new", "--remote-debugging-port=0", "--user-data-dir=" + dir, "--no-first-run", "--no-default-browser-check", "--disable-extensions", "--disable-background-networking", "--hide-scrollbars", "about:blank"]);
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

(async () => {
  if (!CHROME) { console.error("No Chrome found; set CHROME=/path/to/chrome"); process.exit(2); }
  const srv = await serve(), ORIGIN = "http://127.0.0.1:" + srv.address().port;
  const ch = await launch(), cdp = new CDP(ch.ws); await cdp.open();

  for (const name of Object.keys(SITES)) {
    if (ONLY && ONLY !== name) continue;
    const site = SITES[name], API = site.api;
    where = name;
    const { browserContextId } = await cdp.send("Target.createBrowserContext");
    const { targetId } = await cdp.send("Target.createTarget", { url: "about:blank", browserContextId });
    const { sessionId: S } = await cdp.send("Target.attachToTarget", { targetId, flatten: true });
    const send = (m, p) => cdp.send(m, p, S);
    cdp.handlers.push(m => {
      if (m.sessionId !== S) return;
      const p = m.params || {};
      if (m.method === "Fetch.requestPaused") {
        const u = p.request.url, fake = Object.keys(FIREBASE).find(k => u.startsWith("https://www.gstatic.com/firebasejs/") && u.endsWith(k));
        if (fake) return void send("Fetch.fulfillRequest", { requestId: p.requestId, responseCode: 200, body: Buffer.from(FIREBASE[fake]).toString("base64"),
          responseHeaders: [{ name: "Content-Type", value: "text/javascript" }, { name: "Access-Control-Allow-Origin", value: "*" }] }).catch(() => {});
        /* nothing else leaves this machine (a clip's frame stays empty, but the element is what is checked) */
        const local = u.startsWith(ORIGIN) || /^(data|blob|about):/.test(u);
        send(local ? "Fetch.continueRequest" : "Fetch.failRequest", local ? { requestId: p.requestId } : { requestId: p.requestId, errorReason: "InternetDisconnected" }).catch(() => {});
      }
      /* a question stops the page until it is answered: none belongs here, and an unanswered one would stop this test too */
      if (m.method === "Page.javascriptDialogOpening") { fail("the page asked: " + p.message.split("\n")[0]); send("Page.handleJavaScriptDialog", { accept: true }).catch(() => {}); }
      if (m.method === "Runtime.exceptionThrown") fail("page error " + (p.exceptionDetails.exception && p.exceptionDetails.exception.description || p.exceptionDetails.text));
      if (m.method === "Runtime.consoleAPICalled" && (p.type === "error" || p.type === "assert")) fail("console." + p.type + " " + p.args.map(a => a.value || a.description).join(" "));
    });
    await send("Fetch.enable", { patterns: [{ urlPattern: "*" }] });
    for (const d of ["Page.enable", "Runtime.enable"]) await send(d);
    await send("Emulation.setDeviceMetricsOverride", { width: 1280, height: 800, deviceScaleFactor: 1, mobile: false });
    await send("Emulation.setEmulatedMedia", { features: [{ name: "prefers-reduced-motion", value: "reduce" }] });
    /* sync.js loads Firebase only where a sign-in is stored, so these pages get one for the stand-in SDK */
    // MLT exercises successive cloud writes. Use the sync core's test clock for its 20s debounce.
    if (name === "mlt") await send("Page.addScriptToEvaluateOnNewDocument", { source: "window.NH_SYNC_TIMING={quiet:500}" });
    await send("Page.addScriptToEvaluateOnNewDocument", { source: "try{localStorage.setItem('firebase:authUser:test','{}')}catch(e){}" });
    const ev = async expr => {
      const r = await send("Runtime.evaluate", { expression: expr, awaitPromise: true, returnByValue: true });
      if (r.exceptionDetails) throw new Error("eval failed: " + (r.exceptionDetails.exception && r.exceptionDetails.exception.description || r.exceptionDetails.text) + "\n  in: " + expr.slice(0, 300));
      return r.result.value;
    };
    const until = async (expr, what) => { for (let i = 0; i < 120; i++) { try { if (await ev(expr)) return true; } catch (e) {} await sleep(50); } fail("timed out: " + what); return false; };
    const go = async (hash, ready) => {
      await ev("(location.hash='#home',true)"); await sleep(80);
      await ev(`(location.hash=${JSON.stringify(hash)},true)`);
      await until(ready, "page " + hash); await sleep(500);
    };
    /* leave the browser tab and come back; waits until the cloud copy has been read again and applied */
    const comeBack = async () => {
      const n = await ev("window.__reads");
      /* away for two minutes: MLT reads the cloud copy at most once a minute */
      await ev("(window.__now=window.__now||Date.now,window.__away=(window.__away||0)+120000,Date.now=function(){return window.__now.call(Date)+window.__away},document.dispatchEvent(new Event('visibilitychange')),window.dispatchEvent(new Event('focus')),true)");
      await until("window.__reads>" + n, "the cloud copy was not read on return");
      await sleep(400);
    };
    /* change the cloud copy, as another device would */
    const elsewhere = code => ev(`(function(){var k=[].concat(Array.from(window.__cloud.keys())).filter(function(k){return /test-uid$/.test(k)})[0],d=window.__cloud.get(k),s=JSON.parse(d.state);${code};d.state=JSON.stringify(s);return true})()`);
    const click = (selector, re) => ev(`(function(){var a=[].filter.call(document.querySelectorAll(${JSON.stringify(selector)}),function(x){return ${re}.test(x.textContent.trim())})[0];if(a)a.click();return !!a})()`);

    await send("Page.navigate", { url: ORIGIN + "/" + name + "/index.html" });
    await sleep(300);
    if (!await until(site.ready, "site ready")) continue;
    if (!await until("window.__reads>0&&window.__cloud.size>0", "signed in and synced")) continue;
    await sleep(500);

    /* ---------- MLT ---------- */
    if (name === "mlt") {
      const t = await ev("MANIFEST.topics.filter(function(m){return m.status==='ready'})[0].id"), T = JSON.stringify(t);
      const stored = "JSON.parse(localStorage.getItem('mltq2.v1'))";
      const openTopic = async () => {
        await go("#t-" + t, "!!document.querySelector('#main .pyqbar')");
        await ev("(TopicTabs.show('pyqs'),window.__bar=document.querySelector('#main .pyqbar'),true)"); await sleep(300);
      };
      /* answers the next unanswered choice question; resolves to its id and what was saved for it */
      const answer = () => ev(`(async function(){var done=(${stored}.topics[${T}]||{}).pyq||{};window.__done=window.__done||{};
        var c=[].filter.call(document.querySelectorAll('#main .pyq'),function(c){var id=c.id.replace('pyq-','');return !done[id]&&!window.__done[id]&&c.querySelector('input[type=radio],input[type=checkbox]')})[0];
        if(!c)return null;var id=c.id.replace('pyq-','');window.__done[id]=1;
        c.querySelector('input[type=radio],input[type=checkbox]').click();
        [].forEach.call(c.querySelectorAll('button'),function(b){if(b.textContent.trim()==='Sure')b.click()});
        var go=[].filter.call(c.querySelectorAll('button'),function(b){return /check|submit/i.test(b.textContent)})[0];if(go)go.click();
        await new Promise(function(r){setTimeout(r,400)});
        return {id:id,saved:((${stored}.topics[${T}]||{}).pyq||{})[id]||null}})()`);

      where = name + " answer after return " + t;
      await openTopic();
      await comeBack();
      ok(await ev("window.__bar.isConnected"), "returning redrew the topic page");
      let a = await answer();
      ok(!!(a && a.saved), "an answer given after returning to the tab was not saved");

      where = name + " answer after sync " + t;
      // Wait for the first answer to reach the simulated second device.
      if (!await until(`Array.from(window.__cloud.entries()).some(([key,d]) => /test-uid$/.test(key) && JSON.parse(d.state).topics[${T}]?.pyq?.[${JSON.stringify(a?.id)}])`, "MLT answer synced")) continue;
      await elsewhere(`s.topics[${T}].read['elsewhere']=1`);
      await comeBack();
      ok(await ev(`window.__bar.isConnected&&MLTQ.Store.s.topics[${T}].read.elsewhere===1`), "new progress was not merged into the open page");
      a = await answer();
      ok(!!(a && a.saved) && await ev(`${stored}.topics[${T}].read.elsewhere===1`), "an answer given after new progress arrived was not saved with it");

      where = name + " device setting";
      await ev("(MLTQ.Store.s.expand=true,MLTQ.Store.save(),true)"); await sleep(3500);
      await elsewhere("delete s.expand;s.meta.seen=1");
      await comeBack();
      ok(await ev("MLTQ.Store.s.expand===true&&MLTQ.Store.s.meta.seen===1"), "a sync dropped this device's Expand all setting");
      await ev("(MLTQ.Store.s.expand=false,MLTQ.Store.save(),true)"); await sleep(3500);

      where = name + " mark fixed after sync";
      for (let i = 0; i < 8 && !await ev("MLTQ.Store.s.mistakes.length"); i++) await answer();
      ok(await ev("MLTQ.Store.s.mistakes.length>0"), "no mistake to review");
      await sleep(3500);   /* the cloud copy now holds the mistake too */
      await go("#mistakes", "!!document.querySelector('#main h1')");
      const key = await ev("MLTQ.Store.s.mistakes[0].key");
      await elsewhere("s.meta.seenTwo=2");
      await comeBack();
      ok(await click("#main button", "/^Mark fixed$/"), "no Mark fixed button"); await sleep(300);
      ok(await ev(`!${stored}.mistakes.some(function(m){return m.key===${JSON.stringify(key)}})`), "Mark fixed after a sync left the mistake in the list");

      where = name + " home";
      await go("#home", "!!document.querySelector('#main h1,#main h2')");
      await comeBack(); await comeBack();
      await ev("(window.__h=document.querySelector('#main>*'),true)");
      await comeBack();
      ok(await ev("window.__h.isConnected"), "home was redrawn with nothing new");
      await elsewhere("s.meta.seenThree=3");
      await comeBack();
      ok(await ev("!window.__h.isConnected"), "home was not redrawn for new progress");

      where = name + " reset elsewhere";
      await openTopic();
      await elsewhere("s.epoch=9e12;s.topics={};s.mistakes=[];s.events=[]");
      await comeBack();
      ok(await ev(`!Object.keys((${stored}.topics[${T}]||{}).pyq||{}).length`), "a reset made on another device did not take over");
      ok(await ev("!window.__bar.isConnected"), "the page kept the progress that had been reset");
      await ev("(TopicTabs.show('pyqs'),true)"); await sleep(300);
      await ev("(window.__done={},true)");
      a = await answer();
      ok(!!(a && a.saved), "an answer given after the reset was not saved");

      await cdp.send("Target.disposeBrowserContext", { browserContextId });
      console.log(name + " done, problems so far: " + problems.length);
      continue;
    }

    /* ---------- PYQ filters, open groups and a clip ---------- */
    const topics = await ev(site.topics);
    let t = null, groups = 0;
    for (const id of topics) {
      await go(site.hash(id, "pyqs"), "!!document.querySelector('#main .pyqbar')");
      groups = await ev("document.querySelectorAll('#main .pyq-groups>.pgroup').length");
      t = id; if (groups > 1) break;
    }
    where = name + " pyqs " + t;
    ok(groups > 1, "no topic with two PYQ groups");
    const OPEN = "[].map.call(document.querySelectorAll('#main .pyq-groups>.pgroup'),function(d){return d.open?1:0}).join('')";
    const FILTERS = "JSON.stringify(['f-sub','f-year','f-type'].map(function(i){return document.getElementById(i).value}).concat(['f-hide','f-pin'].map(function(i){return document.getElementById(i).checked})))";
    await ev("(function(){var h=document.getElementById('f-hide');h.click();return true})()");
    await sleep(200);
    /* the reader's own choice of groups: the first shut, the second open */
    await ev("(function(){var g=document.querySelectorAll('#main .pyq-groups>.pgroup');[0,1].forEach(function(k){if(g[k].open!==(k===1))g[k].querySelector('summary').click()});return true})()");
    await sleep(300);
    const open = await ev(OPEN), filters = await ev(FILTERS);
    ok(open.startsWith("01") && filters === '["","","",true,false]', "set up: " + open + " " + filters);
    await ev("([].forEach.call(document.querySelectorAll('#main details:not(.pgroup)'),function(d){if(/video|watch|lecture|clip/i.test((d.querySelector('summary')||d).textContent))d.open=true}),true)");
    await sleep(500);
    await ev("(function(){var b=[].filter.call(document.querySelectorAll('#main .vcard button,#main .vid button,#main .nhv-card button'),function(x){return x.getClientRects().length})[0];if(b)b.click();return true})()");
    await sleep(500);
    ok(await ev("!!(window.__clip=document.querySelector('#main iframe'))"), "no clip started");
    await ev("(window.__bar=document.querySelector('#main .pyqbar'),window.scrollTo({top:500,behavior:'instant'}),true)"); await sleep(200);
    await ev("(window.__y=Math.round(scrollY),true)");
    ok(await ev("window.__y>100"), "the page did not scroll for the check");
    await comeBack();
    ok(await ev("document.querySelector('#main .pyqbar')===window.__bar"), "returning to the tab redrew the PYQ page");
    ok(await ev(OPEN) === open && await ev(FILTERS) === filters, "returning changed the PYQ view: " + await ev(OPEN) + " " + await ev(FILTERS));
    ok(await ev("!!window.__clip&&window.__clip.isConnected&&document.querySelector('#main iframe')===window.__clip"), "returning destroyed the playing clip");
    ok(await ev("Math.abs(Math.round(scrollY)-window.__y)<5"), "returning moved the page");

    /* another tab of the topic and back */
    where = name + " in-app tabs " + t;
    ok(await click("#main a[href]", "/^Lessons/"), "no Lessons tab"); await sleep(600);
    ok(await click("#main a[href]", "/^PYQs/"), "no PYQs tab");
    await until("!!document.querySelector('#main .pyqbar')", "back on PYQs"); await sleep(400);
    ok(await ev(FILTERS) === filters, "filters after Lessons and back: " + await ev(FILTERS));
    ok(await ev(OPEN) === open, "open groups after Lessons and back: " + await ev(OPEN) + " wanted " + open);
    /* another topic keeps its own */
    const other = topics.find(x => x !== t);
    await go(site.hash(other, "pyqs"), "!!document.querySelector('#main .pyqbar')");
    ok(await ev(FILTERS) === '["","","",false,false]', "another topic took these filters: " + await ev(FILTERS));
    await go(site.hash(t, "pyqs"), "!!document.querySelector('#main .pyqbar')");
    ok(await ev(FILTERS) === filters && await ev(OPEN) === open, "the first topic lost its view");
    /* Reset filters clears what was kept */
    await ev("(document.getElementById('f-pin').click(),true)"); await sleep(200);
    await ev("(document.querySelector('#main .pyq-reset').click(),true)"); await sleep(300);
    ok(await ev(FILTERS) === '["","","",false,false]', "Reset filters left " + await ev(FILTERS));
    await go(site.hash(t, "pyqs"), "!!document.querySelector('#main .pyqbar')");
    ok(await ev(FILTERS) === '["","","",false,false]', "filters came back after Reset: " + await ev(FILTERS));

    /* ---------- a typed topic-test answer ---------- */
    let tt = null;
    for (const id of topics) {
      await go(site.hash(id, "test"), "!!document.querySelector('#main h1')");
      if (await ev("!!document.querySelector('#main .t-body input[type=text],#main .t-body textarea')")) { tt = id; break; }
    }
    where = name + " test " + tt;
    ok(!!tt, "no topic test with a typed question");
    const BOX = "document.querySelector('#main .t-body input[type=text],#main .t-body textarea')";
    await ev(`(window.__box=${BOX},window.__box.value='42',window.__box.dispatchEvent(new Event('input',{bubbles:true})),true)`);
    await comeBack();
    ok(await ev(`${BOX}===window.__box&&window.__box.value==='42'`), "returning erased the typed test answer");
    /* new progress from another device, for this very topic: merged, page untouched, and the test still records */
    where = name + " test after sync " + tt;
    await elsewhere(`s.read['elsewhere/one']=1;s.steps=s.steps||{};s.steps[${JSON.stringify(tt)}]=Object.assign({},s.steps[${JSON.stringify(tt)}],{revise:1})`);
    await comeBack();
    ok(await ev(`${API}.load().read['elsewhere/one']===1`), "progress from the other device was not merged");
    ok(await ev(`${BOX}===window.__box&&window.__box.value==='42'`), "a sync with new progress redrew the topic test");
    /* a checklist tick made after the sync (PDSA holds the object it writes to from before) */
    const ticked = await ev("(function(){var c=document.querySelector('#main .t-body input[data-i]');if(!c)return false;if(!c.checked)c.click();return true})()");
    await click("#main .t-body button", site.submit.toString()); await sleep(200);
    await click("#main .t-body button", "/Click again to submit/"); await sleep(400);
    const saved = `(function(){var st=((JSON.parse(localStorage.getItem(Object.keys(localStorage).filter(function(k){var v=localStorage.getItem(k);return /"steps"/.test(v)})[0]))||{}).steps||{})[${JSON.stringify(tt)}]||{};return st})()`;
    const stp = await ev(saved);
    ok(stp.test > 0 && stp.revise === 1, "the test score and the other device's mark are not both saved: " + JSON.stringify(stp));
    if (ticked) ok(!!(stp.checks && Object.values(stp.checks).some(Boolean)), "a checklist tick after the sync was lost: " + JSON.stringify(stp));

    /* ---------- a running mock exam ---------- */
    where = name + " mock";
    await go("#mock", "!!document.querySelector('#mgo')");
    await ev("(document.querySelector('#mgo').click(),true)");
    await until("!!document.querySelector('#main [role=timer],#main .timer')", "the mock timer"); await sleep(300);
    await ev("(window.__timer=document.querySelector('#main [role=timer],#main .timer'),window.__card=document.querySelector('#main .qcard'),true)");
    await comeBack();
    ok(await ev("window.__timer.isConnected&&window.__card.isConnected"), "returning threw away the running mock");
    await elsewhere("s.read['elsewhere/two']=1");
    await comeBack();
    ok(await ev(`${API}.load().read['elsewhere/two']===1&&window.__timer.isConnected&&window.__card.isConnected`), "a sync with new progress threw away the running mock");

    /* ---------- home does redraw when there is something new, and only then ---------- */
    where = name + " home";
    await go("#home", "!!document.querySelector('#main h1')");
    await comeBack();
    await ev("(window.__h=document.querySelector('#main>*'),true)");
    await comeBack();
    ok(await ev("window.__h.isConnected"), "home was redrawn with nothing new");
    await elsewhere("s.read['elsewhere/three']=1");
    await comeBack();
    ok(await ev("!window.__h.isConnected"), "home was not redrawn for new progress");

    await cdp.send("Target.disposeBrowserContext", { browserContextId });
    console.log(name + " done, problems so far: " + problems.length);
  }

  ch.proc.kill(); srv.close();
  console.log(checks + " checks, " + problems.length + " problems");
  problems.forEach(p => console.log("  FAIL " + p));
  process.exit(problems.length ? 1 : 0);
})().catch(e => { console.error(e); problems.forEach(p => console.log("  FAIL " + p)); process.exit(1); });
