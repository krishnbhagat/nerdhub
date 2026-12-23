/* The Sign in to sync button can be seen and tapped on all five subjects, in headless Chrome at 1280x900 and 360x800
 * (also with larger text on the phone):
 *  - with the drawer or the ⋯ menu open and scrolled to its end with the wheel, document.elementFromPoint at the
 *    centre of the button returns the button, and a real tap there reaches it (nothing is dispatched by script)
 *  - no sideways scroll in the page, drawer or menu, and the button and its text stay inside. PDSA's phone drawer
 *    already scrolls sideways (its subtitle does not wrap, docs/NERDHUB_DEFECT_CHECKLIST.md), so there only the button
 *    is held to account
 *  - Founding Pass and Share stand at the foot of the closed page, never floating over it: scrolled to, both are shown and on top
 *  - PDSA's button holds its other texts too: after a blocked Google window, and signed in with a very long name
 * Stand-in Firebase modules: no real account or database; nothing leaves this machine.
 * Needs Google Chrome (or CHROME=/path). No npm packages. Usage: node tests/signin_visibility_browser_test.js [site]
 * SHOTS=/some/folder also saves a screenshot of every state. */
"use strict";
const fs = require("fs"), os = require("os"), path = require("path"), http = require("http"), { spawn } = require("child_process");
const REPO = path.resolve(__dirname, "..");
const CHROME = process.env.CHROME || ["/Applications/Google Chrome.app/Contents/MacOS/Google Chrome", "/usr/bin/google-chrome", "/usr/bin/chromium"].find(p => fs.existsSync(p));
const SITES = ["java", "mad1", "mlf", "mlt", "pdsa"];
const ONLY = process.argv[2];
const TYPES = { ".html": "text/html", ".js": "text/javascript", ".css": "text/css", ".svg": "image/svg+xml", ".png": "image/png", ".woff2": "font/woff2", ".woff": "font/woff", ".ttf": "font/ttf", ".json": "application/json", ".webmanifest": "application/manifest+json" };
const LONG_NAME = "averylongaccountnamewithoutanyspacesatall012345678901234567890123";   /* 64 characters, the most an address allows */
const FIREBASE = {
  "firebase-app.js": "export const initializeApp=()=>({}),getApps=()=>[],getApp=()=>({});",
  "firebase-auth.js": `let cb=()=>{},u=null;export const getAuth=()=>({get currentUser(){return u}});export class GoogleAuthProvider{setCustomParameters(){}}
    export const onAuthStateChanged=(a,f)=>{cb=f;setTimeout(()=>f(u),30)};
    export const signInWithPopup=async()=>{if(window.__block)throw Object.assign(new Error('blocked'),{code:'auth/popup-blocked'});u={uid:'test-uid',email:'${LONG_NAME}@example.com',emailVerified:true};setTimeout(()=>cb(u),0)};
    export const signOut=async()=>{u=null;cb(null)};`,
  "firebase-firestore.js": "export const getFirestore=()=>({}),doc=(d,...p)=>p.join('/'),collection=(d,p)=>p,serverTimestamp=()=>0,increment=()=>0,runTransaction=async()=>{},getDoc=async()=>({exists:()=>false,data:()=>null}),setDoc=async()=>{},deleteDoc=async()=>{};"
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
    if (!f.startsWith(REPO + path.sep) || !fs.existsSync(f) || fs.statSync(f).isDirectory()) { if (u !== "/favicon.ico") problems.push(where + ": 404 " + u); rsp.writeHead(404); rsp.end(); return; }
    rsp.writeHead(200, { "Content-Type": TYPES[path.extname(f)] || "application/octet-stream" }); fs.createReadStream(f).pipe(rsp);
  });
  srv.listen(0, "127.0.0.1", () => res(srv));
});
const launch = () => new Promise((res, rej) => {
  const dir = fs.mkdtempSync(path.join(os.tmpdir(), "nerdhub-signin-"));
  const p = spawn(CHROME, ["--headless=new", "--remote-debugging-port=0", "--user-data-dir=" + dir, "--no-first-run", "--no-default-browser-check", "--disable-extensions", "--disable-gpu", "--hide-scrollbars", "about:blank"], { stdio: ["ignore", "ignore", "pipe"] });
  let buf = "";
  p.stderr.on("data", d => { buf += d; const m = buf.match(/DevTools listening on (ws:\/\/\S+)/); if (m) res({ proc: p, ws: m[1], dir }); });
  setTimeout(() => rej(new Error("chrome did not start\n" + buf)), 20000).unref();
});

/* the button, as a tap would find it: where its visible box is, and what is on top at the centre of that box */
const BUTTON = `(function(){var c=document.querySelector('#sync-chip,#btn-sync'),r=c.getBoundingClientRect(),
  l=Math.max(r.left,0),t=Math.max(r.top,0),rt=Math.min(r.right,innerWidth),b=Math.min(r.bottom,innerHeight),
  x=(l+rt)/2,y=(t+b)/2,h=rt>l&&b>t?document.elementFromPoint(x,y):null,box=c.closest('#app-top,.hm-p'),o=box&&box.getBoundingClientRect(),d=document.documentElement;
  return {x:x,y:y,hit:!!h&&(h===c||c.contains(h)),top:h?(h.closest('.mbar')?'the bottom bar':h.closest('.fp-wrap')?'Founding Pass / Share':h.tagName.toLowerCase()+(h.id?'#'+h.id:'')+'.'+h.getAttribute('class')):'nothing (off screen)',
    whole:r.width>0&&r.left>=0&&r.top>=0&&r.right<=innerWidth+.5&&r.bottom<=innerHeight+.5,
    inside:!o||(r.left>=o.left-.5&&r.right<=o.right+.5),textFits:c.scrollWidth<=c.clientWidth+1,
    page:d.scrollWidth<=innerWidth,box:!box||box.scrollWidth<=box.clientWidth,text:c.textContent}})()`;
const PILLS = `(function(){scrollTo({top:document.documentElement.scrollHeight,behavior:'instant'});
  var on=['.fp-pill','.fp-share'].map(function(s){var e=document.querySelector(s),r=e.getBoundingClientRect(),h=document.elementFromPoint(r.left+r.width/2,r.top+r.height/2);
    return r.width>0&&getComputedStyle(e).visibility==='visible'&&+getComputedStyle(e.parentNode).opacity===1&&h===e});
  scrollTo({top:0,behavior:'instant'});return on})()`;

(async () => {
  if (!CHROME) { console.error("No Chrome found; set CHROME=/path/to/chrome"); process.exit(2); }
  if (ONLY && !SITES.includes(ONLY)) { console.error("unknown site: " + ONLY); process.exit(2); }
  const srv = await serve(), ORIGIN = "http://127.0.0.1:" + srv.address().port;
  const ch = await launch(), ws = new WebSocket(ch.ws), wait = {}, handlers = {};
  /* however this run ends (a failed step, Ctrl+C, a time limit), its Chrome ends with it */
  process.on("exit", () => ch.proc.kill());
  for (const sig of ["SIGINT", "SIGTERM"]) process.on(sig, () => process.exit(130));
  let id = 0;
  await new Promise((r, j) => { ws.onopen = r; ws.onerror = j; });
  const raw = (method, params, sessionId) => new Promise((r, j) => {
    const i = ++id, timer = setTimeout(() => { delete wait[i]; j(new Error("no answer to " + method)); }, 30000);
    wait[i] = { r: v => { clearTimeout(timer); r(v); }, j: e => { clearTimeout(timer); j(e); } };
    ws.send(JSON.stringify({ id: i, method, params: params || {}, sessionId }));
  });
  ws.onmessage = e => {
    const m = JSON.parse(e.data);
    if (m.id) { const w = wait[m.id]; delete wait[m.id]; if (!w) return; return m.error ? w.j(new Error(m.error.message)) : w.r(m.result); }
    if (handlers[m.sessionId]) handlers[m.sessionId](m);
  };

  /* a fresh browser profile with one tab */
  async function profile(phone) {
    const { browserContextId } = await raw("Target.createBrowserContext");
    const { targetId } = await raw("Target.createTarget", { url: "about:blank", browserContextId });
    const { sessionId: S } = await raw("Target.attachToTarget", { targetId, flatten: true });
    const send = (m, p) => raw(m, p, S);
    handlers[S] = m => {
      const p = m.params || {};
      if (m.method === "Fetch.requestPaused") {
        const u = p.request.url;
        if (u.startsWith(ORIGIN) || /^(data|blob|about):/.test(u)) return void send("Fetch.continueRequest", { requestId: p.requestId }).catch(() => {});
        const fake = u.startsWith("https://www.gstatic.com/firebasejs/") && FIREBASE[u.split("/").pop()];
        if (fake) return void send("Fetch.fulfillRequest", { requestId: p.requestId, responseCode: 200, body: Buffer.from(fake).toString("base64"), responseHeaders: [{ name: "Content-Type", value: "text/javascript" }, { name: "Access-Control-Allow-Origin", value: "*" }] }).catch(() => {});
        send("Fetch.failRequest", { requestId: p.requestId, errorReason: "InternetDisconnected" }).catch(() => {});
      }
      if (m.method === "Page.javascriptDialogOpening") send("Page.handleJavaScriptDialog", { accept: true }).catch(() => {});
      if (m.method === "Runtime.exceptionThrown") problems.push(where + ": page error " + ((p.exceptionDetails.exception || {}).description || p.exceptionDetails.text));
    };
    await send("Fetch.enable", { patterns: [{ urlPattern: "*" }] });
    for (const d of ["Page.enable", "Runtime.enable"]) await send(d);
    await send("Emulation.setDeviceMetricsOverride", { width: phone ? 360 : 1280, height: phone ? 800 : 900, deviceScaleFactor: 1, mobile: phone });
    /* no service worker: its requests would not pass through this harness */
    await send("Page.addScriptToEvaluateOnNewDocument", { source: "delete Navigator.prototype.serviceWorker;" });
    const t = {};
    t.ev = async x => { const r = await send("Runtime.evaluate", { expression: x, awaitPromise: true, returnByValue: true }); if (r.exceptionDetails) throw new Error(((r.exceptionDetails.exception || {}).description || r.exceptionDetails.text) + "\n  in: " + x.slice(0, 200)); return r.result.value; };
    t.until = async (x, what) => {
      for (const end = Date.now() + 10000; Date.now() < end; await sleep(50)) { try { if (await t.ev(x)) return true; } catch (e) { if (e.message.startsWith("no answer")) throw e; } }
      ok(false, "timed out: " + what); return false;
    };
    t.go = url => send("Page.navigate", { url: ORIGIN + url });
    /* real input at a point, so whatever is on top there gets it */
    t.tap = async (x, y) => { for (const type of ["mousePressed", "mouseReleased"]) await send("Input.dispatchMouseEvent", { type, x, y, button: "left", clickCount: 1 }); };
    t.wheel = (x, y, deltaY) => send("Input.dispatchMouseEvent", { type: "mouseWheel", x, y, deltaX: 0, deltaY });
    t.shot = async name => { if (process.env.SHOTS) fs.writeFileSync(path.join(process.env.SHOTS, name + ".png"), Buffer.from((await send("Page.captureScreenshot")).data, "base64")); };
    t.close = async () => { delete handlers[S]; await raw("Target.disposeBrowserContext", { browserContextId }); };
    return t;
  }

  /* the button is in view, whole, on top at its centre, and nothing scrolls sideways */
  async function check(t, state) {
    const b = await t.ev(BUTTON);
    ok(b.hit, state + ": at the centre of the button is " + b.top);
    ok(b.whole, state + ": the button is not fully on screen");
    ok(b.inside && b.textFits, state + ": the button or its text sticks out (\"" + b.text + "\")");
    ok(b.page, state + ": sideways scroll in the page");
    if (!where.startsWith("pdsa 360")) ok(b.box, state + ": sideways scroll in the drawer or menu");
    return b;
  }

  for (const [label, phone, large] of [["1280x900", false, false], ["360x800", true, false], ["360x800 larger text", true, true]]) {
    for (const site of ONLY ? [ONLY] : SITES) {
      where = site + " " + label;
      const t = await profile(phone);
      await t.go("/" + site + "/");
      if (!await t.until("!!document.querySelector('#sync-chip,#btn-sync:not([hidden])')&&!!document.querySelector('.fp-pill')&&getComputedStyle(document.querySelector('.fp-wrap')).position==='static'&&!!document.querySelector('#main h1,#main h2')", "the page, the sign-in button and Founding Pass")) { await t.close(); continue; }
      if (large) await t.ev("(document.documentElement.setAttribute('data-large','on'),true)");
      await sleep(500);
      (await t.ev(PILLS)).forEach((shown, i) => ok(shown, ["Founding Pass", "Share"][i] + " is hidden or covered at the foot of the closed page"));

      /* open what the button lives in */
      const opener = !phone ? null : site === "mlt" ? ".mbar a:last-child" : "#b-more";
      if (opener) {
        const p = await t.ev(`(function(){var r=document.querySelector('${opener}').getBoundingClientRect();return {x:r.left+r.width/2,y:r.top+r.height/2}})()`);
        await t.tap(p.x, p.y); await sleep(500);
      }
      /* scroll the drawer to its end as a reader would (a drawer that does not scroll stays put) */
      if (phone && site !== "mlt") { await t.wheel(60, 400, 4000); await sleep(600); }
      const b = await check(t, "signed out");
      await t.shot(site + "-" + label.replace(/ /g, "-"));

      /* and a tap there lands on the button; the listener stops it before the sign-in starts */
      await t.ev("(window.__tapped=0,window.__stop=function(e){if(e.target.closest&&e.target.closest('#sync-chip,#btn-sync'))window.__tapped++;e.stopImmediatePropagation();e.preventDefault()},window.addEventListener('click',window.__stop,true),true)");
      await t.tap(b.x, b.y); await sleep(150);
      ok(await t.ev("window.__tapped===1"), "a tap at the centre of the button did not reach it");

      /* PDSA's button also carries the sync status: drive it through a real sign-in */
      if (site === "pdsa" && !large) {
        await t.ev("(window.removeEventListener('click',window.__stop,true),window.__block=true,true)");
        await t.tap(b.x, b.y);
        if (await t.until("/blocked the Google window/.test((document.querySelector('.toast')||{}).textContent||'')", "the blocked-window message")) {
          await t.until("/Sign in to sync/.test(document.querySelector('#sync-chip').textContent)", "the button after a blocked window");
          const again = await check(t, "after a blocked Google window, message showing");
          await t.shot(site + "-" + label + "-blocked");
          await t.ev("(window.__block=false,true)");
          await t.tap(again.x, again.y);
          if (await t.until("/synced/.test(document.querySelector('#sync-chip').textContent)", "signed in after the second tap")) {
            await sleep(2400);   /* the message goes */
            const signed = await check(t, "signed in");
            ok(signed.text.includes(LONG_NAME), "the signed-in text has no account name: " + signed.text);
            await t.shot(site + "-" + label + "-signed-in");
          }
        }
      }
      await t.close();
    }
  }

  ws.close(); srv.close(); ch.proc.kill();
  try { fs.rmSync(ch.dir, { recursive: true, force: true }); } catch { /* Chrome may still be letting go of it */ }
  if (problems.length) { console.error(problems.join("\n")); console.error(`FAIL: ${problems.length} of ${checks} checks`); process.exit(1); }
  console.log(`ok: ${checks} checks on ${ONLY || SITES.join(", ")}`);
  process.exit(0);
})().catch(e => { console.error(where + ": " + (e && e.stack || e)); process.exit(1); });
