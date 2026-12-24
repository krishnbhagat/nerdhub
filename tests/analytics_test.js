#!/usr/bin/env node
/* Product analytics: the /e/ proxy, the wrapper, the service worker bypass and the public build in Node, then every
 * wired event in headless Chrome with the pages served AS https://nerdhub.tech from this folder. Nothing leaves the
 * machine: Chrome cannot resolve any name, the PostHog SDK and Firebase are small stand-ins written below.
 * Usage: node tests/analytics_test.js     (needs Google Chrome or CHROME=/path; no npm packages) */
"use strict";
const fs = require("fs"), path = require("path"), os = require("os"), vm = require("vm"), { spawn, execFileSync } = require("child_process");
const HUB = path.resolve(__dirname, ".."), ROOT = HUB;
const CHROME = process.env.CHROME || ["/Applications/Google Chrome.app/Contents/MacOS/Google Chrome", "/usr/bin/google-chrome", "/usr/bin/chromium", "/usr/bin/chromium-browser"].find(p => fs.existsSync(p));
const SITE = "https://nerdhub.tech", KEY = "phc_testkey123";
const { pacer } = require("./pace.js");
const sleep = ms => new Promise(r => setTimeout(r, ms));
const problems = [], FOUND = {};
let checks = 0, where = "start";
const ok = (c, m) => { checks++; if (!c) problems.push(where + ": " + m); };
const read = p => fs.readFileSync(path.join(ROOT, p), "utf8");

async function proxy() {
  where = "proxy";
  const src = read("functions/e/[[path]].js");
  const m = await import("data:text/javascript;base64," + Buffer.from(src).toString("base64"));
  const r = m.REGION;
  ok(read("shared/analytics.js").includes(`var REGION = "${r}";`), "REGION differs between the proxy and the wrapper");
  const cases = [["/e/static/array.js", `${r}-assets.i.posthog.com`, "/static/array.js"], ["/e/array/phc_x/config.js", `${r}-assets.i.posthog.com`, "/array/phc_x/config.js"],
    ["/e/e/?ip=1&_=2", `${r}.i.posthog.com`, "/e/?ip=1&_=2"], ["/e/i/v0/e/", `${r}.i.posthog.com`, "/i/v0/e/"], ["/e/s/", `${r}.i.posthog.com`, "/s/"], ["/e/flags/?v=2", `${r}.i.posthog.com`, "/flags/?v=2"], ["/e", `${r}.i.posthog.com`, "/"]];
  for (const [from, host, to] of cases) {
    const x = m.route(SITE + from);
    ok(x.host === host && x.target.host === host && x.target.pathname + x.target.search === to, `route ${from} -> ${x.target}`);
  }
  for (const bad of ["/e//evil.example/x", "/e/https://evil.example/", "/e/\\\\evil.example/x", "/e/@evil.example/", "/e/%2F%2Fevil.example", "/e/static/..%2F..%2Fx", "/e/?url=https://evil.example"]) {
    const t = m.route(SITE + bad).target;
    ok(t.protocol === "https:" && /^(eu|us)(-assets)?\.i\.posthog\.com$/.test(t.host) && !t.username, "proxy must stay on PostHog: " + bad + " -> " + t);
  }
  const sent = [], real = global.fetch;
  global.fetch = async (url, init) => { sent.push({ url, init }); return new Response("ok", { headers: { "set-cookie": "a=1", "content-type": "text/plain" } }); };
  try {
    const req = new Request(SITE + "/e/e/?compression=gzip-js", { method: "POST", body: "payload", headers: { "content-type": "text/plain", cookie: "secret=1", authorization: "Basic abc", referer: SITE + "/?inv=ABCDEFGH", "cf-connecting-ip": "203.0.113.7", "cf-ray": "x", "x-forwarded-for": "10.0.0.1" } });
    const res = await m.onRequest({ request: req, waitUntil() {} });
    const h = sent[0].init.headers;
    ok(sent[0].url === `https://${r}.i.posthog.com/e/?compression=gzip-js` && sent[0].init.method === "POST", "POST target " + sent[0].url);
    ok(h.get("host") === `${r}.i.posthog.com` && h.get("content-type") === "text/plain" && Buffer.from(sent[0].init.body).toString() === "payload", "Host, Content-Type and body kept");
    ok(!h.get("cookie") && !h.get("authorization") && !h.get("referer") && !h.get("cf-ray") && !h.get("cf-connecting-ip") && h.get("x-forwarded-for") === "203.0.113.7", "sensitive headers stripped, visitor address passed on");
    ok(!res.headers.get("set-cookie") && res.status === 200, "no upstream cookie on our domain");
    const store = new Map();
    global.caches = { default: { match: async k => store.has(k) ? store.get(k).clone() : undefined, put: async (k, v) => { store.set(k, v); } } };
    const get = () => m.onRequest({ request: new Request(SITE + "/e/static/array.js"), waitUntil() {} });
    sent.length = 0; await get(); await sleep(10); await get();
    ok(sent.length === 1 && sent[0].init.headers.get("host") === `${r}-assets.i.posthog.com`, "static file fetched once, then from the edge cache: " + sent.length);
    ok((await m.onRequest({ request: new Request(SITE + "/e/e/", { method: "DELETE" }), waitUntil() {} })).status === 405, "other methods refused");
    global.fetch = async () => { throw new Error("down"); };
    ok((await m.onRequest({ request: new Request(SITE + "/e/decide"), waitUntil() {} })).status === 502, "upstream down is a quiet 502");
  } finally { global.fetch = real; delete global.caches; }
}

function worker() {
  where = "service worker";
  const on = {}, ctx = vm.createContext({ self: { addEventListener: (k, f) => { on[k] = f; }, location: { origin: SITE } }, URL, caches: {}, fetch() {}, Response, Request, Promise });
  vm.runInContext(read("sw.js"), ctx);
  for (const u of ["/e/static/array.js", "/e/array/k/config.js", "/e/flags/"]) {
    let touched = false;
    on.fetch({ request: { method: "GET", url: SITE + u, mode: "cors", headers: new Headers() }, respondWith() { touched = true; }, waitUntil() {} });
    ok(!touched, "worker left alone: " + u);
  }
}

function statics() {
  where = "build";
  const out = fs.mkdtempSync(path.join(os.tmpdir(), "nerdhub-an-build-"));
  execFileSync("node", [path.join(ROOT, "tools/build-public.js")], { cwd: ROOT, env: { ...process.env, BUILD_PUBLIC_OUT: out } });
  for (const d of ["functions", "docs", "tools", "tests"]) ok(!fs.existsSync(path.join(out, d)), "the build holds " + d);
  const wrapper = read("shared/analytics.js");
  ok(/<script[^>]* src="\/?pwa\.js"/.test(read("index.html")) && read("pwa.js").includes('"/shared/analytics.js"'), "homepage loads the wrapper");
  const study = execFileSync("git", ["ls-files", "*/study/*.html"], { cwd: ROOT, encoding: "utf8" }).split("\n").filter(Boolean);
  ok(study.length > 50 && study.every(p => fs.readFileSync(path.join(out, p), "utf8").includes('src="/shared/analytics.js"')), "every study page loads the wrapper");
  for (const s of ["pdsa", "mlt", "mlf", "mad1", "java"]) ok(read(`${s}/js/sync.js`).includes("nhIdentify(u ? u.uid : null"), s + " identifies on sign-in");
  const region = (wrapper.match(/var REGION = "(eu|us)";/) || [])[1];
  ok(read("privacy.html").includes(`its ${String(region).toUpperCase()} region`), "privacy page names the PostHog region in use");
  ok(/var KEY = "(<YOUR_PHC_KEY>|phc_[A-Za-z0-9]+)";/.test(wrapper), "only a public project key may be committed");
}

/* ---------- stand-ins served to the browser ---------- */
const FAKE_SDK = `(function(){var i=window.posthog._i[0],c=i[1],log=function(k,v){var a=JSON.parse(sessionStorage.getItem('__ph')||'[]');a.push([k,v]);sessionStorage.setItem('__ph',JSON.stringify(a))};
  window.__cfg=c;
  function capture(n,p){var e=c.before_send({event:n,properties:Object.assign({$current_url:location.href},p||{})});log('capture',e)}
  var ph={capture:capture,identify:function(id,t){log('identify',{id:id,t:t})},reset:function(){log('reset',{})}};
  window.posthog=ph;c.loaded(ph);if(c.capture_pageview)capture('$pageview')})();`;
const FIREBASE = {
  "firebase-app.js": "export const initializeApp=()=>({}),getApps=()=>[],getApp=()=>({});",
  "firebase-auth.js": "export const setPersistence=async()=>{},browserSessionPersistence={},browserLocalPersistence={},inMemoryPersistence={},getAuth=()=>({currentUser:null}),signOut=async()=>window.__auth(null),onAuthStateChanged=(a,cb)=>{window.__auth=cb;cb(window.__user||null)},signInWithPopup=async()=>{},GoogleAuthProvider=function(){this.setCustomParameters=()=>{}};",
  "firebase-firestore.js": "const no=async()=>{throw Object.assign(new Error('offline'),{code:'unavailable'})};export const getFirestore=()=>({}),doc=()=>({}),collection=()=>({}),getDoc=no,setDoc=no,deleteDoc=no,runTransaction=no,serverTimestamp=()=>0,increment=()=>0;"
};
const TYPES = { ".html": "text/html", ".js": "text/javascript", ".css": "text/css", ".svg": "image/svg+xml", ".png": "image/png", ".woff2": "font/woff2", ".webmanifest": "application/manifest+json" };

async function browser() {
  const dir = fs.mkdtempSync(path.join(os.tmpdir(), "nerdhub-an-"));
  const proc = spawn(CHROME, ["--headless=new", "--remote-debugging-port=0", "--user-data-dir=" + dir, "--no-first-run", "--disable-extensions", "--disable-background-networking", "--host-resolver-rules=MAP * ~NOTFOUND", "about:blank"]);
  const wsUrl = await new Promise((res, rej) => { let b = ""; proc.stderr.on("data", d => { b += d; const m = b.match(/DevTools listening on (ws:\/\/\S+)/); if (m) res(m[1]); }); setTimeout(() => rej(new Error("chrome did not start")), 20000); });
  const ws = new WebSocket(wsUrl), wait = {}; let id = 0, S = null, handler = () => {};
  await new Promise(r => { ws.onopen = r; });
  ws.onmessage = e => { const m = JSON.parse(e.data); if (m.id && wait[m.id]) { const w = wait[m.id]; delete wait[m.id]; m.error ? w.j(new Error(m.error.message)) : w.r(m.result); } else handler(m); };
  const raw = (method, params, sessionId) => new Promise((r, j) => { wait[++id] = { r, j }; ws.send(JSON.stringify({ id, method, params: params || {}, sessionId })); });
  const { targetId } = await raw("Target.createTarget", { url: "about:blank" });
  S = (await raw("Target.attachToTarget", { targetId, flatten: true })).sessionId;
  const send = (m, p) => raw(m, p, S);
  let requests = [], key = KEY;
  handler = m => {
    if (m.sessionId !== S) return;
    const p = m.params || {};
    if (m.method === "Fetch.requestPaused") {
      const u = new URL(p.request.url);
      requests.push(p.request.url);
      const reply = (body, type, code) => send("Fetch.fulfillRequest", { requestId: p.requestId, responseCode: code || 200, responseHeaders: [{ name: "Content-Type", value: type }, { name: "Access-Control-Allow-Origin", value: "*" }], body: Buffer.from(body).toString("base64") }).catch(() => {});
      if (u.host === "www.gstatic.com") return reply(FIREBASE[u.pathname.split("/").pop()] || "", "text/javascript");
      if (u.hostname !== "nerdhub.tech" && u.hostname !== "127.0.0.1") return send("Fetch.failRequest", { requestId: p.requestId, errorReason: "InternetDisconnected" }).catch(() => {});
      if (u.pathname === "/e/static/array.js") return reply(FAKE_SDK, "text/javascript");
      let f = path.join(ROOT, decodeURIComponent(u.pathname));
      if (u.pathname.endsWith("/")) f = path.join(f, "index.html");
      if (!f.startsWith(ROOT + path.sep) || !fs.existsSync(f)) return reply("not found", "text/plain", 404);
      let body = fs.readFileSync(f);
      if (u.pathname === "/shared/analytics.js") body = body.toString().replace(/var KEY = "[^"]*";/, `var KEY = "${key}";`);
      return reply(body, TYPES[path.extname(f)] || "application/octet-stream");
    }
    if (m.method === "Runtime.exceptionThrown") problems.push(where + ": page error " + (p.exceptionDetails.exception && p.exceptionDetails.exception.description || p.exceptionDetails.text));
    if (m.method === "Page.javascriptDialogOpening") send("Page.handleJavaScriptDialog", { accept: true }).catch(() => {});
  };
  await send("Fetch.enable", { patterns: [{ urlPattern: "*" }] });
  for (const d of ["Page.enable", "Runtime.enable"]) await send(d);
  /* no service worker: its own requests would not pass through this harness */
  await send("Page.addScriptToEvaluateOnNewDocument", { source: "delete Navigator.prototype.serviceWorker;" });
  /* sync.js loads Firebase only where a sign-in is stored, so these pages get one for the stand-in SDK */
  await send("Page.addScriptToEvaluateOnNewDocument", { source: "if(/^\\/(java|mad1|mlf|mlt|pdsa)\\/$/.test(location.pathname))localStorage.setItem('firebase:authUser:test','{}')" });
  const ev = async x => { const r = await send("Runtime.evaluate", { expression: x, awaitPromise: true, returnByValue: true }); if (r.exceptionDetails) throw new Error((r.exceptionDetails.exception || {}).description + "\n in " + x.slice(0, 160)); return r.result.value; };
  const until = async (x, what) => { for (let i = 0; i < 100; i++) { try { if (await ev(x)) return true; } catch (e) {} await sleep(100); } ok(false, "timed out: " + what); return false; };
  const settle = pacer(ev);
  let n = 0;
  const go = async (url) => { const [p, h] = url.split("#"); const tag = "n=" + (++n); await send("Page.navigate", { url: p + (p.includes("?") ? "&" : "?") + tag + (h != null ? "#" + h : "") }); await until(`location.search.includes('${tag}')&&document.readyState==='complete'`, "load " + url); await settle(300); };
  const log = async () => JSON.parse(await ev("sessionStorage.getItem('__ph')||'[]'"));
  const clear = () => ev("sessionStorage.removeItem('__ph'),true");
  const events = async name => (await log()).filter(x => x[0] === "capture" && x[1].event === name).map(x => x[1].properties);
  const click = sel => ev(`(function(){var e=document.querySelector(${JSON.stringify(sel)});if(!e)return false;e.click();return true})()`);
  const hash = async h => { await ev(`(location.hash=${JSON.stringify(h)},true)`); await settle(500); };

  /* answers the first question of a running mock and picks a confidence where the site asks */
  const answer = () => ev(`(function(){var c=document.querySelector('#main .qcard, #main article.mq, #main .qc');if(!c)c=document.querySelector('#main [role=radio],#main [role=checkbox],#main .opt').closest('article,div[class]');
    var o=c.querySelector('.opt input')||c.querySelector('[role=radio],[role=checkbox]')||c.querySelector('.opt');var t=c.querySelector('input[type=text],input[inputmode]');
    if(o)o.click();else if(t){t.value='1';t.dispatchEvent(new Event('input',{bubbles:true}))}return !!(o||t)})()`);

  const SUBJECTS = { mlf: ["#mgo", "Submit the paper"], mad1: ["#mgo", "Submit the paper"], java: ["#mgo", "Submit the paper"], pdsa: ["#mgo", "Submit the test"], mlt: ["#mk-go", "Submit test"] };
  for (const [s, [start, submit]] of Object.entries(SUBJECTS)) {
    where = s;
    await go(`${SITE}/${s}/`); await until("!!window.__cfg", "SDK configured");
    ok(await ev('__cfg.session_recording.blockSelector === ".nw-private"'), "private writing tools excluded from replay");
    ok(await ev("__cfg.session_recording.sampleRate <= 0.1"), "replay is sampled");
    const cfg = await ev("({h:__cfg.api_host,u:__cfg.ui_host,p:__cfg.person_profiles,m:__cfg.session_recording.maskAllInputs,s:__cfg.persistence,a:__cfg.autocapture,l:__cfg.capture_pageleave,c:__cfg.enable_recording_console_log,f:__cfg.capture_performance})");
    ok(cfg.h === "/e" && /^https:\/\/(eu|us)\.posthog\.com$/.test(cfg.u) && cfg.p === "identified_only" && cfg.m === true && cfg.s === "localStorage+cookie" && cfg.a && cfg.l && cfg.c === false && cfg.f === false, "config " + JSON.stringify(cfg));
    await until("JSON.parse(sessionStorage.getItem('__ph')||'[]').some(function(x){return x[1].event==='subject_opened'})", "subject_opened");
    ok((await events("subject_opened"))[0]?.subject === s, "subject_opened names the subject");
    await clear(); await hash("#mock");
    await until(`!!document.querySelector('${start}')`, "mock setup");
    ok((await events("$pageview")).some(p => p.$current_url.endsWith("#mock")), "a hash change is a pageview");
    await click(start); await settle(700);
    ok(await answer(), "a mock question to answer");
    await settle(200);
    ok(await ev(`(function(){var b=[].find.call(document.querySelectorAll('button'),function(x){return x.textContent.trim()===${JSON.stringify(submit)}});if(!b)return false;b.click();return true})()`), "submit button");
    await settle(800);
    const st = await events("mock_started"), done = await events("mock_completed"), pyq = await events("pyq_answered");
    ok(st.length === 1 && st[0].question_count > 0 && st[0].subject === s, "mock_started " + JSON.stringify(st));
    ok(done.length === 1 && done[0].question_count === st[0].question_count && done[0].score_pct >= 0 && done[0].score_pct <= 100 && done[0].duration_sec >= 0 && done[0].subject === s, "mock_completed " + JSON.stringify(done));
    ok(pyq.length === 1 && pyq[0].mode === "mock" && pyq[0].subject === s && pyq[0].qid && pyq[0].topic && typeof pyq[0].is_correct === "boolean", "only the answered question counts: " + pyq.length + " " + JSON.stringify(pyq[0]));

    await clear(); await hash("#panic"); await settle(800);
    ok((await events("feature_used")).some(p => p.feature === "panic_mode" && p.subject === s), "panic_mode");
    ok(await click(s === "mlt" ? "#btn-theme" : "#b-theme"), "theme button");
    ok((await events("feature_used")).some(p => p.feature === "theme_toggle"), "theme_toggle");

    const rep = ".nh-report,.mk-report,.rptbtn";
    await hash("#panic"); if (!(await ev(`!!document.querySelector('${rep}')`))) { await hash("#mock"); await click(start); await settle(700); }
    if (await until(`!!document.querySelector('${rep}')`, "a Report button")) {
      await clear(); await click(rep); await settle(200);
      await click('.nh-modal input[type=radio],dialog input[type=radio]'); await settle(100);
      await ev(`(function(){var b=[].find.call(document.querySelectorAll('button'),function(x){return x.textContent.trim()==='Send report'});if(b){b.disabled=false;b.click()}return !!b})()`);
      await settle(300);
      const r = await events("report_submitted");
      ok(r.length === 1 && r[0].subject === s && r[0].qid && !("note" in r[0]) && !("reason" in r[0]), "report_submitted " + JSON.stringify(r));
    }

    /* study tools, on the real pages: walk topic screens until each control has been found and clicked */
    const WANT = { video: ".vid-acts button,button.vplay,.nhv-screen button", visualizer: ".vz button,.stepper button,.stg button,.vs button,.explore button", one_shot: ".bd button", glossary: ".gl" };
    await hash("#home"); await settle(500);
    const queue = ["#videos"].concat(await ev("[].map.call(document.querySelectorAll('a[href^=\"#topic\"],a[href^=\"#t-\"]'),function(a){return a.getAttribute('href')}).filter(function(h,i,a){return a.indexOf(h)===i})"));
    const left = new Set(Object.keys(WANT)), done2 = new Set();
    for (let i = 0; i < queue.length && i < 45 && left.size; i++) {
      await hash(queue[i]); await settle(700);
      /* closed boxes and tabs hold some of them */
      await ev("[].forEach.call(document.querySelectorAll('#main details'),function(d){d.open=true}),true"); await settle(300);
      for (const f of [...left]) {
        await clear();
        /* a disabled "Previous" button never fires a click */
        if (!(await ev(`(function(){var e=[].find.call(document.querySelectorAll(${JSON.stringify(WANT[f])}),function(x){return !x.disabled});if(!e)return false;e.click();return true})()`))) continue;
        await settle(150);
        left.delete(f);
        if ((await events("feature_used")).some(p => p.feature === f && p.subject === s)) done2.add(f); else ok(false, "clicked but not counted: " + f + " on " + queue[i]);
      }
      const more = await ev("[].map.call(document.querySelectorAll('#main a[href^=\"#t\"]'),function(a){return a.getAttribute('href')})");
      more.forEach(h => { if (!queue.includes(h)) queue.push(h); });
    }
    FOUND[s] = [...done2].sort().join(",");

    /* sign-in through the site's own sync.js */
    await clear();
    if (await until("typeof window.__auth==='function'", "sync.js is listening")) {
      await ev("__auth({uid:'uid-1',email:'24f2000001@ds.study.iitm.ac.in',emailVerified:true}),true"); await settle(400);
      let l = await log();
      const idn = l.find(x => x[0] === "identify");
      ok(idn && idn[1].id === "uid-1" && idn[1].t.is_iitm === true && idn[1].t.entry_term === "24f2" && idn[1].t.has_founding_pass === false, "identify " + JSON.stringify(idn));
      ok((await events("auth_signed_in")).length === 1, "auth_signed_in once");
      ok(!/24f2000001|@ds\.study/.test(JSON.stringify(l)), "no email address sent");
      await ev("__auth({uid:'uid-1',email:'24f2000001@ds.study.iitm.ac.in',emailVerified:true}),true"); await settle(200);
      ok((await events("auth_signed_in")).length === 1, "not again for the same account");
      ok(await ev("(function(){var c=document.querySelector('#sync-chip,#btn-sync');return !!c&&c.classList.contains('ph-no-capture')})()"), "the chip that shows the email is not recorded");
      await ev("__auth(null),true"); await settle(200);
      await ev("__auth(null),true"); await settle(200);
      ok((await log()).filter(x => x[0] === "reset").length === 1, "reset on sign-out, once");
    }
    await ev("localStorage.clear(),sessionStorage.clear(),true");
  }

  where = "hub";
  await go(`${SITE}/?inv=ABCDEFGH`); await until("!!window.__cfg&&!!document.querySelector('.fp-share')", "hub ready");
  await ev("navigator.share=undefined,document.querySelector('.fp-share').click(),true"); await settle(300);
  ok((await events("share_clicked"))[0]?.method === "copy_page", "share_clicked");
  ok(!/ABCDEFGH/.test(JSON.stringify(await log())), "no invite code in any event");
  await clear();
  await ev("nhTrack('x',{a:'mail me@example.com',u:'https://nerdhub.tech/?sub=mlt&inv=ABCDEFGH#h',q:'Why?'}),true");
  const x = (await events("x"))[0] || {};
  ok(x.a === "mail [email]" && x.u === "https://nerdhub.tech/?sub=mlt#h" || x.u === "https://nerdhub.tech/?sub=mlt&#h", "scrubbed " + JSON.stringify(x));
  ok(x.q === "Why?" && x.surface === "hub", "ordinary text untouched");
  await ev("nhIdentify('uid-2',{email:'a@gmail.com',name:'A'}),true");
  const g = (await log()).find(v => v[0] === "identify");
  ok(g && JSON.stringify(g[1].t) === JSON.stringify({ is_iitm: false, has_founding_pass: false }), "only the allowed traits " + JSON.stringify(g));

  where = "notes"; await clear(); await go(`${SITE}/mlt/study/`); await until("!!window.__cfg", "study page configured");
  ok((await events("$pageview"))[0]?.surface === "notes", "study pageview");
  where = "home"; await clear(); await go(`${SITE}/`); await until("!!window.__cfg", "homepage configured");

  const quiet = async (url, label, setKey) => {
    where = label; requests = []; key = setKey || KEY;
    await go(url); await sleep(800);
    ok(!requests.some(u => new URL(u).pathname.startsWith("/e/")), "request to the proxy");
    ok(!(await ev("!!window.__cfg||!!window.posthog")), "SDK set up");
    ok(await ev("!window.nhTrack||(nhTrack('y'),nhIdentify('u'),true)"), "calls are harmless");
  };
  await quiet("http://127.0.0.1/mlf/", "local dev");
  await quiet(`${SITE}/admin/`, "admin");
  await quiet(`${SITE}/mlf/`, "no key yet", "<YOUR_PHC_KEY>");
  await quiet(`${SITE}/mlf/?analytics=off`, "opted out");
  await quiet(`${SITE}/mlf/`, "stays opted out");
  where = "opted back in"; await go(`${SITE}/mlf/?analytics=on`); await until("!!window.__cfg", "on again");
  proc.kill();
}

(async () => {
  await proxy();
  worker();
  statics();
  if (!CHROME) { console.error("No Chrome found; set CHROME=/path/to/chrome"); process.exit(2); }
  await browser();
  console.log("study tools counted: " + Object.entries(FOUND).map(([k, v]) => k + " [" + v + "]").join("; "));
  console.log("analytics_test: " + checks + " checks, " + problems.length + " problems");
  if (problems.length) { console.log(problems.slice(0, 60).join("\n")); process.exit(1); }
  process.exit(0);
})().catch(e => { console.error(where, e); process.exit(2); });
