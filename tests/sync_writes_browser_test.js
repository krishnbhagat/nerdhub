/* Firebase loading and Firestore writes on all five subjects, in headless Chrome with stand-in Firebase modules (no
 * real account or database; nothing leaves this machine).
 *  - signed out: no request to any sign-in or database host (hub, subjects, a notes page; desktop and 360 px phone),
 *    no auth database left behind, and an empty one from an earlier visit is not mistaken for a sign-in
 *  - signed in: reloads, navigation and tab returns write nothing; a burst of saves is one write; steady work is
 *    bounded; hiding the tab and signing out send what is waiting; "Reset all progress" stays reset
 *  - signing in from signed out, including a blocked Google window
 *  - the exam pages of catalog.json that keep their own progress (shared/exam-sync.js), found by their entry script
 * Needs Google Chrome (or CHROME=/path). No npm packages. Usage: node tests/sync_writes_browser_test.js [site, exam route such as mlf/et, or signed-out] */
"use strict";
const fs = require("fs"), os = require("os"), path = require("path"), http = require("http"), { spawn } = require("child_process");
const REPO = path.resolve(__dirname, "..");
const CHROME = process.env.CHROME || ["/Applications/Google Chrome.app/Contents/MacOS/Google Chrome", "/usr/bin/google-chrome", "/usr/bin/chromium"].find(p => fs.existsSync(p));
const ONLY = process.argv[2];
const SYNC = /^https:\/\/(www\.gstatic\.com\/firebasejs\/|apis\.google\.com\/|accounts\.google\.com\/|[\w-]+\.googleapis\.com\/|[\w-]+\.firebaseapp\.com\/)/;
const TYPES = { ".html": "text/html", ".js": "text/javascript", ".css": "text/css", ".svg": "image/svg+xml", ".png": "image/png", ".woff2": "font/woff2", ".woff": "font/woff", ".ttf": "font/ttf", ".webmanifest": "application/manifest+json" };
const TIMING = { quiet: 700, max: 2500, gap: 60000 };   /* the real ones are 5 min, 5 min and 60 s (sync_core_test.js) */
const AUTH_KEY = "firebase:authUser:test";

/* the cloud, the call log and the signed-in user live in localStorage, so they last across reloads like the real ones */
const FIREBASE = {
  "firebase-app.js": "export const initializeApp=()=>({}),getApps=()=>[],getApp=()=>({});",
  "firebase-auth.js": `const K='${AUTH_KEY}',user=()=>localStorage.getItem(K)?{uid:'test-uid',email:'test@example.com',emailVerified:true}:null;const cbs=[],cb=u=>cbs.forEach(f=>f(u));
    export const getAuth=()=>({get currentUser(){return user()}});export class GoogleAuthProvider{setCustomParameters(){}}
    export const onAuthStateChanged=(a,f)=>{cbs.push(f);setTimeout(()=>f(user()),30)};
    export const signInWithPopup=async()=>{window.__popups=(window.__popups||0)+1;if(localStorage.getItem('__block'))throw Object.assign(new Error('blocked'),{code:'auth/popup-blocked'});localStorage.setItem(K,'{}');cb(user())};
    export const signOut=async()=>{localStorage.removeItem(K);cb(null)};`,
  "firebase-firestore.js": `const get=()=>JSON.parse(localStorage.getItem('__cloud')||'{}'),put=c=>localStorage.setItem('__cloud',JSON.stringify(c));
    const log=(op,k,v)=>{const l=JSON.parse(localStorage.getItem('__log')||'[]');l.push({op,k,v});localStorage.setItem('__log',JSON.stringify(l))};
    export const getFirestore=()=>({}),doc=(d,...p)=>p.join('/'),collection=(d,p)=>p,serverTimestamp=()=>0,increment=()=>0,runTransaction=async(d,f)=>{const s=[];await f({get:async k=>getDoc(k),set:(k,v)=>s.push([k,v])});for(const[k,v]of s)await setDoc(k,v)};
    export const getDoc=async k=>{log('read',k);const c=get();return{exists:()=>k in c,data:()=>c[k]}};
    export const setDoc=async(k,v)=>{log('write',k,v.state);const c=get();c[k]=v;put(c)};
    export const deleteDoc=async k=>{if(localStorage.getItem('__nodelete'))throw new Error('unavailable');log('delete',k);const c=get();delete c[k];put(c)};`
};

const pack = {
  ready: "!!window.APP&&!!APP.load&&!!document.querySelector('#main h1,#main h2')",
  routes: "APP.manifest.topics.slice(0,3).reduce(function(a,m){return a.concat('#topic/'+m.id,'#topic/'+m.id+'/pyqs')},['#home'])",
  act: k => `(APP.load().read['zz/${k}']=1,APP.save(),true)`, state: "APP.load()", save: "APP.save()", has: (s, k) => !!(s.read || {})["zz/" + k],
  reset: "(location.hash='#settings',true)", button: "#s-reset"
};
const SITES = {
  java: Object.assign({ coll: "java" }, pack), mad1: Object.assign({ coll: "mad1" }, pack), mlf: Object.assign({ coll: "mlf" }, pack),
  mlt: {
    coll: "users", ready: "!!window.MLTQ&&!!window.NHPyq&&!!document.querySelector('#main h1,#main h2')",
    routes: "['#home'].concat(MANIFEST.topics.filter(function(m){return m.status==='ready'}).slice(0,4).map(function(m){return '#t-'+m.id}))",
    act: k => `(function(t){(t.zz=t.zz||{read:{}}).read['${k}']=1;MLTQ.Store.save();return true})(MLTQ.Store.s.topics)`,
    state: "MLTQ.Store.s", save: "MLTQ.Store.save()", has: (s, k) => !!(((s.topics || {}).zz || {}).read || {})[k]
  },
  pdsa: {
    coll: "pdsa", ready: "!!window.PDSA&&!!PDSA.load&&!!document.querySelector('#main h1,#main h2')",
    routes: "PDSA.manifest.topics.filter(function(m){return PDSA.topics[m.id]}).slice(0,3).reduce(function(a,m){return a.concat('#topic-'+m.id,'#topic-'+m.id+'/pyqs')},['#home'])",
    act: k => `(PDSA.load().read['zz/${k}']=1,PDSA.save(),true)`, state: "PDSA.load()", save: "PDSA.save()", has: (s, k) => !!(s.read || {})["zz/" + k],
    reset: "true", button: "#b-reset2"
  }
};

const problems = [];
let checks = 0, where = "start";
const ok = (c, m) => { checks++; if (!c) problems.push(where + ": " + m); if (process.env.TRACE) console.error((c ? "ok   " : "FAIL ") + where + ": " + m); };
const sleep = ms => new Promise(r => setTimeout(r, ms));

const serve = () => new Promise(res => {
  const srv = http.createServer((req, rsp) => {
    let u = decodeURIComponent(req.url.split("?")[0]);
    if (u.endsWith("/")) u += "index.html";
    const f = path.join(REPO, u);
    if (!f.startsWith(REPO + path.sep) || !fs.existsSync(f) || fs.statSync(f).isDirectory()) { if (u !== "/favicon.ico") problems.push(where + ": 404 " + u); rsp.writeHead(404); return rsp.end(); }
    rsp.writeHead(200, { "Content-Type": TYPES[path.extname(f)] || "application/octet-stream" }); fs.createReadStream(f).pipe(rsp);
  });
  srv.listen(0, "127.0.0.1", () => res(srv));
});
const launch = () => new Promise((res, rej) => {
  const dir = fs.mkdtempSync(path.join(os.tmpdir(), "nerdhub-sync-"));
  const p = spawn(CHROME, ["--headless=new", "--remote-debugging-port=0", "--user-data-dir=" + dir, "--no-first-run", "--no-default-browser-check", "--disable-extensions", "--disable-background-networking", "--hide-scrollbars", "about:blank"], { stdio: ["ignore", "ignore", "pipe"] });
  let buf = "";
  p.stderr.on("data", d => { buf += d; const m = buf.match(/DevTools listening on (ws:\/\/\S+)/); if (m) res({ proc: p, ws: m[1], dir }); });
  setTimeout(() => rej(new Error("chrome did not start\n" + buf)), 20000).unref();
});

(async () => {
  if (!CHROME) { console.error("No Chrome found; set CHROME=/path/to/chrome"); process.exit(2); }
  const srv = await serve(), ORIGIN = "http://127.0.0.1:" + srv.address().port;
  const ch = await launch(), ws = new WebSocket(ch.ws), wait = {}, handlers = {};
  /* however this run ends (a failed step, Ctrl+C, a time limit), its Chrome ends with it */
  process.on("exit", () => ch.proc.kill());
  for (const sig of ["SIGINT", "SIGTERM"]) process.on(sig, () => process.exit(130));
  let id = 0;
  await new Promise((r, j) => { ws.onopen = r; ws.onerror = j; });
  /* a call that never answers (a page that went away mid-evaluation) fails with its step instead of hanging the gate */
  const raw = (method, params, sessionId) => new Promise((r, j) => {
    const i = ++id, timer = setTimeout(() => { delete wait[i]; j(new Error("no answer to " + method + " " + JSON.stringify(params || {}).slice(0, 200))); }, 30000);
    wait[i] = { r: v => { clearTimeout(timer); r(v); }, j: e => { clearTimeout(timer); j(e); } };
    ws.send(JSON.stringify({ id: i, method, params: params || {}, sessionId }));
  });
  ws.onmessage = e => {
    const m = JSON.parse(e.data);
    if (m.id) { const w = wait[m.id]; delete wait[m.id]; if (!w) return; return m.error ? w.j(new Error(m.error.message)) : w.r(m.result); }
    if (handlers[m.sessionId]) handlers[m.sessionId](m);
  };

  /* a fresh browser profile with one tab */
  async function profile(opt) {
    const { browserContextId } = await raw("Target.createBrowserContext");
    const { targetId } = await raw("Target.createTarget", { url: "about:blank", browserContextId });
    const { sessionId: S } = await raw("Target.attachToTarget", { targetId, flatten: true });
    const send = (m, p) => raw(m, p, S);
    const t = { sync: [], dialogs: [] };
    handlers[S] = m => {
      const p = m.params || {};
      if (m.method === "Fetch.requestPaused") {
        const u = p.request.url;
        if (u.startsWith(ORIGIN) || /^(data|blob|about):/.test(u)) return void send("Fetch.continueRequest", { requestId: p.requestId }).catch(() => {});
        if (SYNC.test(u)) t.sync.push(u);
        const fake = u.startsWith("https://www.gstatic.com/firebasejs/") && FIREBASE[u.split("/").pop()];
        if (fake) return void send("Fetch.fulfillRequest", { requestId: p.requestId, responseCode: 200, body: Buffer.from(fake).toString("base64"), responseHeaders: [{ name: "Content-Type", value: "text/javascript" }, { name: "Access-Control-Allow-Origin", value: "*" }] }).catch(() => {});
        send("Fetch.failRequest", { requestId: p.requestId, errorReason: "InternetDisconnected" }).catch(() => {});
      }
      if (m.method === "Page.javascriptDialogOpening") { t.dialogs.push(p.message); send("Page.handleJavaScriptDialog", { accept: true }).catch(() => {}); }
      if (m.method === "Runtime.exceptionThrown") problems.push(where + ": page error " + ((p.exceptionDetails.exception || {}).description || p.exceptionDetails.text));
    };
    await send("Fetch.enable", { patterns: [{ urlPattern: "*" }] });
    for (const d of ["Page.enable", "Runtime.enable"]) await send(d);
    const phone = !!(opt && opt.phone);
    await send("Emulation.setDeviceMetricsOverride", { width: phone ? 360 : 1280, height: phone ? 800 : 900, deviceScaleFactor: 1, mobile: phone });
    if (phone) await send("Emulation.setUserAgentOverride", { userAgent: "Mozilla/5.0 (Linux; Android 10; K) AppleWebKit/537.36 (KHTML, like Gecko) Chrome/130.0.0.0 Mobile Safari/537.36" });
    /* no service worker: its requests would not pass through this harness */
    await send("Page.addScriptToEvaluateOnNewDocument", { source: `delete Navigator.prototype.serviceWorker;window.NH_SYNC_TIMING=${JSON.stringify(TIMING)};` + ((opt && opt.script) || "") });
    t.ev = async x => { const r = await send("Runtime.evaluate", { expression: x, awaitPromise: true, returnByValue: true }); if (r.exceptionDetails) throw new Error(((r.exceptionDetails.exception || {}).description || r.exceptionDetails.text) + "\n  in: " + x.slice(0, 200)); return r.result.value; };
    t.until = async (x, what) => {
      for (const end = Date.now() + 10000; Date.now() < end; await sleep(50)) { try { if (await t.ev(x)) return true; } catch (e) { if (e.message.startsWith("no answer")) throw e; } }
      ok(false, "timed out: " + what); return false;
    };
    let n = 0;
    t.go = async (url, ready) => { const tag = "n=" + (++n); await send("Page.navigate", { url: ORIGIN + url + "?" + tag }); await t.until(`location.search.includes('${tag}')&&document.readyState==='complete'`, "load " + url); if (ready) await t.until(ready, "ready " + url); };
    t.log = async op => JSON.parse(await t.ev("localStorage.getItem('__log')||'[]'")).filter(x => !op || x.op === op);
    t.clear = () => t.ev("localStorage.removeItem('__log'),true");
    t.close = async () => { delete handlers[S]; await raw("Target.disposeBrowserContext", { browserContextId }); };
    return t;
  }
  const hideShow = hidden => `(Object.defineProperty(document,'hidden',{configurable:true,get:function(){return ${hidden}}}),document.dispatchEvent(new Event('visibilitychange')),true)`;
  const comeBack = "(window.__now=window.__now||Date.now,window.__away=(window.__away||0)+120000,Date.now=function(){return window.__now.call(Date)+window.__away},true)";
  const databases = "(window.__dbs||indexedDB.databases.bind(indexedDB))().then(function(l){return l.map(function(d){return d.name})})";
  /* the SDK's own database, with or without a signed-in user, as it writes it */
  const authDb = user => `new Promise(function(done,fail){var r=indexedDB.open('firebaseLocalStorageDb',1);r.onupgradeneeded=function(){r.result.createObjectStore('firebaseLocalStorage',{keyPath:'fbase_key'})};
    r.onsuccess=function(){var tx=r.result.transaction('firebaseLocalStorage','readwrite'),s=tx.objectStore('firebaseLocalStorage');s.clear();${user ? "s.put({fbase_key:'firebase:authUser:key:[DEFAULT]',value:{uid:'test-uid'}});" : ""}tx.oncomplete=function(){r.result.close();done(true)}};r.onerror=fail})`;

  /* ---------- signed out ---------- */
  for (const [label, opt] of [["desktop", {}], ["phone", { phone: true }], ["no databases()", { script: "window.__dbs=indexedDB.databases.bind(indexedDB);delete IDBFactory.prototype.databases;" }]]) {
    if (ONLY && ONLY !== "signed-out") break;
    where = "signed out, " + label;
    const t = await profile(opt);
    await t.go("/", "!!document.querySelector('.fp-pill')"); await sleep(1500);
    for (const [name, site] of Object.entries(SITES)) {
      where = "signed out, " + label + ", " + name;
      await t.go("/" + name + "/", site.ready);
      await t.until("!!document.querySelector('#sync-chip,#btn-sync:not([hidden])')", "the sign-in button");
      ok(/Sign in/.test(await t.ev("document.querySelector('#sync-chip,#btn-sync').textContent")), "no Sign in button");
      for (const h of await t.ev(site.routes)) { await t.ev(`(location.hash=${JSON.stringify(h)},true)`); await sleep(60); }
      await t.ev(site.act("anon"));
      await t.ev(hideShow(true)); await t.ev(hideShow(false));
      await sleep(1500);   /* longer than the writer's quiet time and Founding Pass's delay */
      ok(t.sync.length === 0, "requested " + t.sync.slice(0, 3).join(", "));
    }
    where = "signed out, " + label + ", notes page";
    await t.go("/mlt/study/", "!!document.querySelector('.fp-pill')"); await sleep(1500);
    ok(t.sync.length === 0, "requested " + t.sync.slice(0, 3).join(", "));
    ok(!(await t.ev(databases)).includes("firebaseLocalStorageDb"), "an auth database was created for a signed-out visitor");
    ok((await t.log()).length === 0, "the stand-in database was called");

    /* what a visitor from before this change has: the database, with nobody in it */
    where = "signed out, " + label + ", leftover database";
    await t.ev(authDb(false));
    await t.go("/", "!!document.querySelector('.fp-pill')"); await sleep(1500);
    await t.go("/mlf/", SITES.mlf.ready); await sleep(800);
    ok(t.sync.length === 0, "an empty auth database was taken for a sign-in: " + t.sync[0]);

    /* and the other way round: a stored user is found, so someone already signed in keeps syncing */
    where = "stored sign-in, " + label;
    await t.ev(authDb(true));
    await t.go("/mlf/", SITES.mlf.ready);
    for (let i = 0; i < 60 && !t.sync.length; i++) await sleep(50);
    ok(t.sync.some(u => u.endsWith("/firebase-auth.js")), "a stored sign-in did not load Firebase");
    await t.close();
  }

  /* ---------- signed in ---------- */
  for (const [name, site] of Object.entries(SITES)) {
    if (ONLY && ONLY !== name) continue;
    const url = "/" + name + "/", key = site.coll + "/test-uid";
    const t = await profile();
    const cloud = async () => { const d = JSON.parse(await t.ev("localStorage.getItem('__cloud')||'{}'"))[key]; return d ? JSON.parse(d.state) : null; };
    const open = async () => { await t.go(url, site.ready); await t.until("JSON.parse(localStorage.getItem('__log')||'[]').some(function(x){return x.op==='read'})", "the cloud copy was read"); await sleep(300); };
    const settle = () => sleep(TIMING.max + 400);

    where = name + " first sign-in";
    await t.go(url, site.ready);
    await t.ev(`localStorage.setItem('${AUTH_KEY}','{}'),true`); await t.clear();
    await open(); await settle();
    ok((await t.log("write")).length === 1, "a new account should be written once, got " + (await t.log("write")).length);

    where = name + " reload";
    await t.clear();
    for (let i = 0; i < 3; i++) { await open(); await t.clear(); }
    await open(); await settle();
    ok((await t.log("write")).length === 0, "reloading with identical progress wrote " + (await t.log("write")).length);
    ok((await t.log("read")).length === 1, "one read per page load");

    where = name + " navigation";
    const routes = await t.ev(site.routes);
    ok(routes.length > 2, "no routes to walk: " + routes);
    const walk = async () => { for (const h of routes) { await t.ev(`(location.hash=${JSON.stringify(h)},true)`); await sleep(250); } };
    await walk(); await settle();   /* a first visit may record real progress */
    await t.clear(); await walk(); await walk(); await settle();
    ok((await t.log("write")).length === 0, "going over the same pages wrote " + (await t.log("write")).length + " times");
    for (let i = 0; i < 10; i++) { await t.ev(`(${site.save},true)`); await sleep(100); }
    await settle();
    ok((await t.log("write")).length === 0, "saving unchanged progress wrote");

    where = name + " tab return";
    await t.ev("(location.hash='#home',true)"); await settle(); await t.clear();
    await t.ev(comeBack); await t.ev(hideShow(true)); await t.ev(hideShow(false)); await sleep(500);
    ok((await t.log("read")).length === 1 && (await t.log("write")).length === 0, "a return after a while should read once and write nothing: " + JSON.stringify((await t.log()).map(x => x.op)));
    await t.clear(); await t.ev(hideShow(true)); await t.ev(hideShow(false)); await sleep(300);
    ok((await t.log()).length === 0, "a quick tab switch touched the database: " + JSON.stringify((await t.log()).map(x => x.op)));

    where = name + " burst";
    await t.clear();
    await t.ev(`new Promise(function(done){var i=0;(function next(){if(i===20)return done(true);var k='b'+i++;(0,eval)(${JSON.stringify(site.act("KEY"))}.split('KEY').join(k));setTimeout(next,50)})()})`);
    ok((await t.log("write")).length === 0, "wrote in the middle of a burst");
    await settle();
    let w = await t.log("write");
    ok(w.length === 1, "20 rapid actions should be 1 write, got " + w.length);
    ok(w.length > 0 && Array.from({ length: 20 }, (_, i) => "b" + i).every(k => site.has(JSON.parse(w[w.length - 1].v), k)), "the write does not hold all 20 actions");

    where = name + " steady work";
    await t.clear();
    for (let i = 0; i < 30; i++) { await t.ev(site.act("s" + i)); await sleep(200); }
    await settle();
    w = await t.log("write");
    ok(w.length >= 2 && w.length <= 4, "6 s of unbroken work with a " + TIMING.max + " ms cap should be 2 to 4 writes, got " + w.length);
    ok(w.length > 0 && site.has(JSON.parse(w[w.length - 1].v), "s29"), "the last action was not sent");

    where = name + " hidden";
    await t.clear(); await t.ev(site.act("hidden")); await t.ev(hideShow(true)); await sleep(150);
    ok((await t.log("write")).length === 1, "hiding the tab did not send the waiting change at once");
    await t.ev(hideShow(false)); await settle();
    ok((await t.log("write")).length === 1, "the same change was sent twice");

    where = name + " another device";
    await t.ev(`(function(){var c=JSON.parse(localStorage.getItem('__cloud')),s=JSON.parse(c['${key}'].state);${name === "mlt" ? "s.topics.zz.read.elsewhere=1" : "s.read['zz/elsewhere']=1"};c['${key}'].state=JSON.stringify(s);localStorage.setItem('__cloud',JSON.stringify(c));return true})()`);
    await t.clear(); await t.ev(comeBack); await t.ev(hideShow(false)); await settle();
    ok(site.has(await t.ev(site.state), "elsewhere"), "the other device's progress was not taken");
    ok((await t.log("write")).length === 0, "taking another device's progress wrote it straight back");

    if (site.button) {
      where = name + " reset";
      const reset = async () => {
        await t.ev(site.reset); await t.until(`!!document.querySelector('${site.button}')`, "reset button");
        await t.ev(`(window.__alive=1,document.querySelector('${site.button}').click(),document.querySelector('${site.button}').click(),true)`);
        await t.until("!window.__alive&&" + site.ready, "reload after reset"); await settle();
      };
      await t.ev(site.act("old")); await t.clear(); await reset();
      ok((await t.log("delete")).length === 1, "the cloud copy was not deleted");
      ok(!site.has(await t.ev(site.state), "old") && !site.has(await t.ev(site.state), "b1"), "old progress came back on this device");
      const after = await cloud();
      ok(!after || (!site.has(after, "old") && !site.has(after, "b1")), "old progress came back in the cloud copy");

      /* a delete that fails (offline) is done before the copy is read again, never merged back */
      where = name + " reset, delete refused";
      await t.ev(site.act("old2")); await settle();
      ok(site.has(await cloud(), "old2"), "setup: progress not in the cloud");
      await t.ev("localStorage.setItem('__nodelete','1'),true"); await t.clear(); await reset();
      ok(!site.has(await t.ev(site.state), "old2"), "a refused delete brought the progress back");
      ok((await t.log("write")).length === 0, "wrote while the delete was outstanding");
      await t.ev("localStorage.removeItem('__nodelete'),true"); await t.clear();
      await open(); await settle();
      ok((await t.log("delete")).length === 1, "the outstanding delete was not retried");
      ok(!site.has(await t.ev(site.state), "old2") && !site.has((await cloud()) || {}, "old2"), "old progress came back after the retry");
    }

    where = name + " sign out";
    await t.ev(site.act("last")); await t.clear(); t.dialogs.length = 0;
    await t.ev("(document.querySelector('#sync-chip,#btn-sync').click(),true)"); await sleep(400);
    ok(t.dialogs.length === 1 && /Sign out/.test(t.dialogs[0]), "no sign-out question");
    ok((await t.log("write")).length === 1 && site.has(await cloud(), "last"), "signing out lost the waiting change");
    await t.clear(); t.sync.length = 0;
    await t.go(url, site.ready); await t.ev(site.act("after")); await settle();
    ok(t.sync.length === 0 && (await t.log()).length === 0, "after signing out, Firebase was still used: " + (t.sync[0] || JSON.stringify(await t.log())));

    where = name + " sign in";
    await t.until("!!document.querySelector('#sync-chip,#btn-sync:not([hidden])')", "the sign-in button");
    t.dialogs.length = 0;
    await t.ev("(localStorage.setItem('__block','1'),document.querySelector('#sync-chip,#btn-sync').click(),true)");
    await t.until("window.__popups===1", "the Google window was asked for"); await sleep(200);
    ok(t.dialogs.length === 1 && t.sync.length === 3, "expected one consent question, then the three SDK files: " + t.dialogs.length + ", " + t.sync.length);
    await t.ev("(localStorage.removeItem('__block'),document.querySelector('#sync-chip,#btn-sync').click(),true)");
    ok(await t.ev("window.__popups") === 2, "the second tap did not open the window straight away");
    ok(t.dialogs.filter(d => d.startsWith("Sign in with")).length === 1, "asked for consent again after a blocked window");
    await t.until("/test/.test(document.querySelector('#sync-chip,#btn-sync').textContent)", "signed in");
    await sleep(500);
    await t.close();
  }

  /* ---------- exam pages ---------- */
  for (const subject of require("../catalog.json").subjects) for (const [exam, e] of Object.entries(subject.exams)) {
    const route = e.route || subject.id + "/" + exam, page = path.join(REPO, route, "index.html");
    if ((ONLY && ONLY !== route) || !fs.existsSync(page) || !fs.readFileSync(page, "utf8").includes("exam-start.js")) continue;
    const url = "/" + route + "/", key = "progress/test-uid/exams/" + subject.id + "-" + exam, ready = "!!window.nhApp&&!!window.nhApp.account&&!!document.querySelector('#nh-main .nh-page')";
    const t = await profile(), settle = () => sleep(TIMING.max + 400);
    const act = k => `(nhApp.store.update(function(s){s.read['zz:${k}']=1}),true)`, has = (s, k) => !!(s && s.read && s.read["zz:" + k]);
    const cloud = async () => { const d = JSON.parse(await t.ev("localStorage.getItem('__cloud')||'{}'"))[key]; return d ? JSON.parse(d.state) : null; };
    const writes = async () => (await t.log("write")).length;
    const open = async () => { await t.go(url, ready); await t.until("JSON.parse(localStorage.getItem('__log')||'[]').some(function(x){return x.op==='read'})", "the cloud copy was read"); await sleep(300); };

    where = route + " signed out";
    await t.go(url, ready); await sleep(500);
    ok(t.sync.length === 0, "requested " + t.sync[0]);
    ok(await t.ev("nhApp.account.label()") === "Sign in to sync", "no sign-in button");

    where = route + " signed in";
    await t.ev(`localStorage.setItem('${AUTH_KEY}','{}'),true`); await open(); await settle();
    ok(await writes() === 0, "wrote for a student with no progress");
    for (let i = 0; i < 20; i++) await t.ev(act("b" + i));
    ok(await writes() === 0, "wrote in the middle of a burst");
    await settle();
    ok(await writes() === 1 && has(await cloud(), "b0") && has(await cloud(), "b19"), "20 rapid actions should be 1 write of all of them, got " + await writes());
    await t.clear(); await open(); await settle();
    ok(await writes() === 0 && (await t.log("read")).length === 1, "a reload should read once and write nothing");

    where = route + " hidden";
    await t.ev(act("hidden")); await t.ev(hideShow(true)); await sleep(150);
    ok(await writes() === 1 && has(await cloud(), "hidden"), "hiding the tab did not send the waiting change at once");
    await t.ev(hideShow(false)); await settle();
    ok(await writes() === 1, "the same change was sent twice");

    where = route + " another device";
    await t.ev(`(function(){var c=JSON.parse(localStorage.getItem('__cloud')),s=JSON.parse(c['${key}'].state);s.read['zz:elsewhere']=1;c['${key}'].state=JSON.stringify(s);localStorage.setItem('__cloud',JSON.stringify(c));return true})()`);
    await t.clear(); await t.ev(comeBack); await t.ev(hideShow(false)); await settle();
    ok(has(await t.ev("nhApp.store.get()"), "elsewhere"), "the other device's progress was not taken");
    ok(await writes() === 0, "taking another device's progress wrote it straight back");

    where = route + " sign out";
    await t.ev(act("last")); await t.ev("(nhApp.account.signOut(),true)");
    await t.until("[].some.call(document.querySelectorAll('dialog button,[role=dialog] button'),function(b){if(b.textContent.trim()!=='Sign out')return false;b.click();return true})", "the sign-out question");
    await t.until("!nhApp.account.signedIn()", "signed out");
    ok(has(await cloud(), "last"), "signing out lost the waiting change");
    await t.close();
  }

  ws.close(); ch.proc.kill(); srv.close();
  try { fs.rmSync(ch.dir, { recursive: true, force: true }); } catch (e) { void e; }
  for (const p of problems) console.log("FAIL " + p);
  console.log("sync_writes_browser_test: " + checks + " checks, " + problems.length + " problems");
  process.exit(problems.length ? 1 : 0);
})().catch(e => { console.error(where + ": " + e.stack); process.exit(1); });
