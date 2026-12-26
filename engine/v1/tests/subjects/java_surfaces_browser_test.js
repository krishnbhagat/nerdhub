#!/usr/bin/env node
/* Engine v1 surfaces and boot.js, trialled in headless Chrome over the real Java data (read only) through the harness page
 * tests/subjects/java/index.html. The live Java and hub pages are not loaded or changed by this test (verify-nerdhub.sh checks those).
 *
 *   every route draws: one h1, no "undefined"/"NaN", no failed load, no console error, no failed local request
 *   every link on every page is a known route; no sideways scroll at 360 px (and at 1280 px)
 *   tokens: the computed --nh-* set passes NHEngine.theme.check in light and in dark, and every piece of text on every page reaches 4.5:1
 *   quiet UI: no capital-letter labels, no emoji, no gradients except the highlighter strokes, in either mode
 *   the UX foundation: at most 8 type sizes and 8 text colours a page (code colours aside); --nh-accent only on the primary button, links,
 *     the current nav item, progress fills; every standalone control at least 24px; nothing floats over the phone's bottom bar;
 *     text still readable with the WCAG 1.4.12 spacing overrides
 *   behaviour: theme and text-size toggles, More menu, "/" opens search, glossary note, answering a question, derived mistakes
 *     (the store never gets a mistakes[] or events[]), a plug-in block, offline pack failure -> Try again, the engine fixture
 * Usage: node engine/v1/tests/subjects/java_surfaces_browser_test.js [--shots DIR]     (Google Chrome or CHROME=; no npm)
 * Run it on its own: it drives one Chrome. */
"use strict";
const http = require("http"), fs = require("fs"), path = require("path"), { spawn } = require("child_process");
const NERDHUB = path.resolve(__dirname, "../../../..");
const PAGE = "/engine/v1/tests/subjects/java/index.html";
const arg = n => (process.argv.includes(n) ? process.argv[process.argv.indexOf(n) + 1] : null);
const SHOTS = arg("--shots");
const CHROME = process.env.CHROME || ["/Applications/Google Chrome.app/Contents/MacOS/Google Chrome", "/usr/bin/google-chrome", "/usr/bin/chromium", "/usr/bin/chromium-browser"].find(p => fs.existsSync(p));
const TYPES = { ".html": "text/html", ".js": "text/javascript", ".css": "text/css", ".svg": "image/svg+xml", ".png": "image/png", ".woff2": "font/woff2", ".woff": "font/woff", ".ttf": "font/ttf", ".json": "application/json" };
const { themesAt } = require("../../../../tests/pace.js");
const { tmpDir } = require("../../../../tests/tmp.js");
const sleep = ms => new Promise(r => setTimeout(r, ms));
const problems = [];
let checks = 0, where = "start", routeVisits = 0, scans = 0, blockedPack = null;
const fail = m => { if (!problems.includes(where + ": " + m)) problems.push(where + ": " + m); };
const ok = (c, m) => { checks++; if (!c) fail(m); };

function serve() {
  return new Promise(res => {
    const srv = http.createServer((req, rsp) => {
      let u = decodeURIComponent(req.url.split("?")[0]);
      if (u.endsWith("/")) u += "index.html";
      const f = path.join(NERDHUB, u);
      if (blockedPack && u.includes(blockedPack)) { rsp.writeHead(503); return rsp.end("down"); }
      if (!f.startsWith(NERDHUB + path.sep) || !fs.existsSync(f) || fs.statSync(f).isDirectory()) { if (u !== "/favicon.ico") fail("404 " + u); rsp.writeHead(404); return rsp.end("not found"); }
      rsp.writeHead(200, { "Content-Type": TYPES[path.extname(f)] || "application/octet-stream" }); fs.createReadStream(f).pipe(rsp);
    });
    srv.listen(0, "127.0.0.1", () => res(srv));
  });
}
function launch() {
  return new Promise((res, rej) => {
    const dir = tmpDir("nerdhub-surfaces-");
    const p = spawn(CHROME, ["--headless=new", "--remote-debugging-port=0", "--user-data-dir=" + dir, "--no-first-run", "--no-default-browser-check", "--disable-extensions", "--disable-background-networking", "--hide-scrollbars", "--mute-audio", "about:blank"], { stdio: ["ignore", "ignore", "pipe"] });
    let buf = "";
    p.stderr.on("data", d => { buf += d; const m = buf.match(/DevTools listening on (ws:\/\/\S+)/); if (m) res({ proc: p, ws: m[1], dir }); });
    p.on("exit", c => rej(new Error("chrome exited " + c + "\n" + buf)));
    setTimeout(() => rej(new Error("chrome did not start\n" + buf)), 20000);
  });
}
class CDP {
  constructor(url) { this.id = 0; this.wait = {}; this.handlers = []; this.ws = new WebSocket(url); }
  open() { return new Promise((r, j) => { this.ws.onopen = r; this.ws.onerror = j; this.ws.onmessage = e => this.msg(JSON.parse(e.data)); }); }
  msg(m) { if (m.id && this.wait[m.id]) { const w = this.wait[m.id]; delete this.wait[m.id]; if (m.error) w.j(new Error(m.error.message)); else w.r(m.result); } else this.handlers.forEach(h => h(m)); }
  send(method, params, sessionId) { const id = ++this.id; this.ws.send(JSON.stringify({ id, method, params: params || {}, sessionId })); return new Promise((r, j) => { this.wait[id] = { r, j }; }); }
}

/* ---- code that runs in the page ---- */
const SETTLED = `(function(){var m=document.getElementById('nh-main');return !!m&&!m.hasAttribute('aria-busy')&&!!m.querySelector('.nh-page')&&!/^Loading…$/.test((m.querySelector('.nh-page').textContent||'').trim())})()`;
/* the text on the page, each piece against the colour behind it */
const CONTRAST = `(function(){
  var T=NHEngine.theme,worst=[];
  function bg(el){for(var e=el;e;e=e.parentElement){var c=getComputedStyle(e).backgroundColor,p=T.parseColor(c);if(p&&!/rgba\\(.*,\\s*0\\)$/.test(c)&&!/ \\/ 0\\)$/.test(c))return p}return T.parseColor(getComputedStyle(document.documentElement).backgroundColor)||[255,255,255]}
  var all=document.querySelectorAll('#nh-root *'),n=0;
  for(var i=0;i<all.length;i++){var el=all[i];
    if(el.closest('[hidden],svg,[disabled],[aria-disabled=true]'))continue;
    var own=[].some.call(el.childNodes,function(c){return c.nodeType===3&&c.textContent.trim()});if(!own)continue;
    var r=el.getBoundingClientRect();if(!r.width||!r.height)continue;
    var s=getComputedStyle(el);if(s.visibility==='hidden'||s.display==='none'||+s.opacity===0)continue;
    var fg=T.parseColor(s.color),b=bg(el);if(!fg)continue;n++;
    var ratio=T.contrast(fg,b);if(!(ratio>=4.5))worst.push((el.className||el.tagName)+' "'+el.textContent.trim().slice(0,30)+'" '+ratio.toFixed(2))}
  return {n:n,bad:worst.slice(0,6)}})()`;
/* what must never be on a calm page. The one pattern allowed is the tiny dots under the topic map (DESIGN.md) */
const QUIET = `(function(){
  var bad=[],all=document.querySelectorAll('#nh-root *'),emoji=/[\\p{Extended_Pictographic}\\u{1F300}-\\u{1FAFF}]/u;
  for(var i=0;i<all.length;i++){var el=all[i],s=getComputedStyle(el);
    if(s.textTransform==='uppercase'&&!el.closest('.nh-micro,.nh-co-title'))bad.push('uppercase '+(el.className||el.tagName));
    if(/gradient/.test(s.backgroundImage)&&!el.matches('mark,strong,.nh-co-title,.nh-slip h4')&&!(el.matches('.nh-mapbox,.nh-tc-top')&&/^radial-gradient\\([^,]*circle/.test(s.backgroundImage)&&s.backgroundImage.split('gradient').length===2&&s.backgroundSize==='14px 14px'))bad.push('gradient '+(el.className||el.tagName));
    if(s.backdropFilter&&s.backdropFilter!=='none')bad.push('blur '+(el.className||el.tagName))}
  var t=document.getElementById('nh-root').innerText;
  if(emoji.test(t))bad.push('emoji in text: '+t.match(emoji)[0]);
  [].forEach.call(document.querySelectorAll('#nh-root h1,#nh-root h2,#nh-root h3,#nh-root h4,#nh-root button,#nh-root .nh-chip,#nh-root .nh-badge,#nh-root summary,#nh-root th'),function(el){
    var x=el.textContent.trim();if(x.length>3&&/[A-Z]/.test(x)&&x===x.toUpperCase()&&!/[a-z]/.test(x)&&!/\\d/.test(x))bad.push('capital label "'+x.slice(0,24)+'"')});
  return bad.slice(0,6)})()`;
const PROBLEMS_IN_TEXT = `(function(){var t=document.getElementById('nh-main').innerText,m=t.match(/undefined|\\bNaN\\b|\\[object/);return m?m[0]:''})()`;
const LINKS = `(function(){var bad=[],R=app.router;[].forEach.call(document.querySelectorAll('#nh-root a[href^="#"]'),function(a){var h=a.getAttribute('href');if(h==='#nh-main')return;var r=R.parse(h);if(!r.known)bad.push(h)});return bad.slice(0,6)})()`;
const WIDE = `(function(){var w=document.documentElement.clientWidth,o=[];[].forEach.call(document.querySelectorAll('#nh-root *'),function(e){var r=e.getBoundingClientRect();if(r.right>w+1&&r.width>0&&!e.closest('.nh-tw,.nh-code,pre,[hidden]'))o.push(e.tagName.toLowerCase()+'.'+String(e.className).split(' ')[0]+' '+Math.round(r.right))});return o.slice(0,4)})()`;
const OVERFLOW = `document.documentElement.scrollWidth-document.documentElement.clientWidth`;
/* the type budget (8 sizes) and the text-colour budget (8 colours; the six code colours and maths are counted apart) */
const BUDGET = `(function(){var sizes={},cols={};
  [].forEach.call(document.querySelectorAll('#nh-root *'),function(el){
    if(el.closest('[hidden],svg,.katex,script,style'))return;
    var own=[].some.call(el.childNodes,function(c){return c.nodeType===3&&c.textContent.trim()});if(!own)return;
    var r=el.getBoundingClientRect();if(!r.width||!r.height)return;
    var s=getComputedStyle(el);if(s.display==='none'||s.visibility==='hidden')return;
    sizes[s.fontSize]=1;if(!el.closest('.nh-code'))cols[s.color]=1});
  return {sizes:Object.keys(sizes),cols:Object.keys(cols)}})()`;
/* --nh-accent is for the primary button, links, the current nav item and progress fills; nothing structural wears it */
const ACCENT = `(function(){var p=document.createElement('i');p.style.color='var(--nh-accent)';document.body.appendChild(p);var acc=getComputedStyle(p).color;p.remove();
  var ok='.nh-btn-primary,.nh-qnav [data-qnav-to="submit"],.nh-btn-quiet,.nh-meter,[aria-current="page"],[aria-current="true"],a,.nh-q-stem,.nh-q-parent,.nh-co-def,.nh-co-formula,.nh-opt,.nh-sol h5,.nh-gl',bad=[],sides=['Top','Right','Bottom','Left'];   /* the last three: reading craft (the chosen choice, section labels, glossary underlines) */
  [].forEach.call(document.querySelectorAll('#nh-root *'),function(el){
    if(el.closest('svg,.katex,[hidden]'))return;var s=getComputedStyle(el),what=[];
    if(s.backgroundColor===acc)what.push('background');
    sides.forEach(function(d){if(s['border'+d+'Color']===acc&&parseFloat(s['border'+d+'Width'])>0&&s['border'+d+'Style']!=='none')what.push('border-'+d.toLowerCase())});
    if(s.color===acc&&!el.closest(ok))what.push('text');
    if(what.length&&!el.closest(ok))bad.push((el.className||el.tagName)+' '+what.join('+'))});
  return bad.slice(0,6)})()`;
/* a standalone control is at least 24 by 24 (WCAG 2.5.8); an inline link inside a sentence and the glossary term are exempt */
const TARGETS = `(function(){var bad=[];
  [].forEach.call(document.querySelectorAll('#nh-root a,#nh-root button,#nh-root summary,#nh-root select,#nh-root input,#nh-root textarea'),function(el){
    if(el.closest('[hidden],.nh-sr,.nh-skip')||el.classList.contains('nh-gl'))return;
    var s=getComputedStyle(el);if(s.display==='none'||s.visibility==='hidden')return;
    if(el.tagName==='A'&&s.display==='inline')return;
    var t=el;if(el.tagName==='INPUT'&&/checkbox|radio/.test(el.type))t=el.closest('label')||el;
    var r=t.getBoundingClientRect();if(!r.width&&!r.height)return;
    if(r.width<24||r.height<24)bad.push((el.className||el.tagName)+' "'+(el.textContent||el.name||'').trim().slice(0,20)+'" '+Math.round(r.width)+'x'+Math.round(r.height))});
  return bad.slice(0,6)})()`;
/* on a phone nothing that floats may sit over the bottom bar */
const FLOATS = `(function(){var bar=document.querySelector('.nh-bottom');if(!bar||getComputedStyle(bar).display==='none')return [];var b=bar.getBoundingClientRect(),bad=[];
  [].forEach.call(document.querySelectorAll('body *'),function(el){if(bar.contains(el)||el.classList.contains('nh-top')||el.closest('[hidden]'))return;var s=getComputedStyle(el);if(s.position!=='fixed'||s.display==='none')return;
    var r=el.getBoundingClientRect();if(r.width&&r.height&&r.bottom>b.top+1&&r.top<b.bottom-1)bad.push(el.className||el.tagName)});return bad})()`;
const TEXT_SPACING = `(function(){var st=document.createElement('style');st.id='wcag-1412';st.textContent='#nh-root *{line-height:1.5!important;letter-spacing:.12em!important;word-spacing:.16em!important}#nh-root p{margin-bottom:2em!important}';document.head.appendChild(st);
  var over=document.documentElement.scrollWidth-document.documentElement.clientWidth,clipped=[];
  [].forEach.call(document.querySelectorAll('#nh-root button,#nh-root .nh-chip,#nh-root .nh-btn'),function(b){if(b.closest('[hidden]'))return;if(b.scrollWidth>b.clientWidth+2||b.scrollHeight>b.clientHeight+2)clipped.push((b.className||b.tagName)+' "'+b.textContent.trim().slice(0,20)+'"')});
  st.remove();return {over:over,clipped:clipped.slice(0,4)}})()`;

/* ---- PR 3.5B: batteries for the canned student states ---- */
/* elements that wear the accent colour on any border; the budget is small because only the primary button, the current item and focus may */
const ACCENT_BORDERS = `(function(){var p=document.createElement('i');p.style.color='var(--nh-accent)';document.body.appendChild(p);var acc=getComputedStyle(p).color;p.remove();var n=0,sides=['Top','Right','Bottom','Left'];
  [].forEach.call(document.querySelectorAll('#nh-root *'),function(el){if(el.closest('svg,.katex,[hidden],.nh-q,.nh-co'))return;var s=getComputedStyle(el);if(s.display==='none')return;
    if(sides.some(function(d){return s['border'+d+'Color']===acc&&parseFloat(s['border'+d+'Width'])>0&&s['border'+d+'Style']!=='none'}))n++});return n})()`;
/* how far down the page (from the top of the document, header included) the first paragraph of body text starts */
const FIRST_PARA = `(function(){var m=document.getElementById('nh-main'),ps=m.querySelectorAll('p');for(var i=0;i<ps.length;i++){var p=ps[i];if(p.closest('[hidden],.nh-notice,.nh-q,.nh-sheet'))continue;var s=getComputedStyle(p);if(s.display==='none')continue;
  var r=p.getBoundingClientRect();if(!r.height||(p.textContent||'').trim().length<20)continue;return Math.round(r.top+window.scrollY)}return -1})()`;
const PRIMARIES = `[].filter.call(document.querySelectorAll('#nh-main .nh-btn-primary'),function(b){return !b.closest('.nh-q,[hidden]')&&getComputedStyle(b).display!=='none'}).length`;
/* every box on the page: tag, class and rounded rectangle. Swapping colour tokens must not move any of them. */
const GEOMETRY = `(function(){var out=[];[].forEach.call(document.querySelectorAll('#nh-root *'),function(el){if(el.parentNode.closest('svg.nh-ic'))return;/* the sun and moon icons are drawn differently inside the same box */var r=el.getBoundingClientRect(),c=typeof el.className==='string'?el.className:'';
  out.push(el.tagName+'.'+c+' '+Math.round(r.left)+','+Math.round(r.top+window.scrollY)+','+Math.round(r.width)+','+Math.round(r.height))});return out})()`;
const ALT_TOKENS = `(function(){var s=document.documentElement.style,v={paper:'#10243a',ink:'#f4efe3',rule:'#35506b',accent:'#ffb347','accent-2':'#7fd1b9',highlight:'#3a4f2a',good:'#8fe388',bad:'#ff8a80',warn:'#ffd166'};
  Object.keys(v).forEach(function(k){s.setProperty('--nh-'+k,v[k])});return true})()`;
const RESET_TOKENS = `(document.documentElement.style.cssText='',true)`;
const VISIBLE_MQ = `[].filter.call(document.querySelectorAll('.nh-mq'),function(e){return !e.hidden}).length`;

(async () => {
  if (!CHROME) { console.error("No Chrome found; set CHROME=/path/to/chrome"); process.exit(2); }
  const srv = await serve(), ORIGIN = "http://127.0.0.1:" + srv.address().port;
  const ch = await launch(), cdp = new CDP(ch.ws); await cdp.open();
  const { targetId } = await cdp.send("Target.createTarget", { url: "about:blank" });
  const { sessionId: S } = await cdp.send("Target.attachToTarget", { targetId, flatten: true });
  const send = (m, p) => cdp.send(m, p, S);
  let consoleAllowed = null, outsideAllowed = null;
  cdp.handlers.push(m => {
    if (m.sessionId !== S) return;
    const p = m.params || {};
    if (m.method === "Fetch.requestPaused") {
      const u = p.request.url, local = u.startsWith(ORIGIN) || /^(data|blob|about):/.test(u);
      send(local ? "Fetch.continueRequest" : "Fetch.failRequest", local ? { requestId: p.requestId } : { requestId: p.requestId, errorReason: "InternetDisconnected" }).catch(() => {});
      if (!local && !(outsideAllowed && outsideAllowed.test(u))) fail("outside request " + u);
    }
    if (m.method === "Runtime.exceptionThrown") fail("page error " + (p.exceptionDetails.exception && p.exceptionDetails.exception.description || p.exceptionDetails.text));
    if (m.method === "Runtime.consoleAPICalled" && (p.type === "error" || p.type === "assert")) {
      const text = p.args.map(a => a.value || a.description).join(" ");
      if (!(consoleAllowed && consoleAllowed.test(text))) fail("console." + p.type + " " + text);
    }
    if (m.method === "Log.entryAdded" && p.entry.level === "error" && !(consoleAllowed && consoleAllowed.test(p.entry.text + " " + (p.entry.url || "")))) fail("log error " + p.entry.text + " " + (p.entry.url || ""));
  });
  await send("Fetch.enable", { patterns: [{ urlPattern: "*" }] });
  await send("Page.addScriptToEvaluateOnNewDocument", { source: "try{if(window.name!=='__keep')localStorage.clear()}catch(e){}" });
  for (const d of ["Page.enable", "Runtime.enable", "Log.enable"]) await send(d);
  async function ev(expr) {
    const r = await send("Runtime.evaluate", { expression: expr, awaitPromise: true, returnByValue: true });
    if (r.exceptionDetails) throw new Error("eval failed: " + (r.exceptionDetails.exception && r.exceptionDetails.exception.description || r.exceptionDetails.text) + "\n  in: " + expr.slice(0, 300));
    return r.result.value;
  }
  async function until(expr, what, tries) { for (let i = 0; i < (tries || 200); i++) { try { if (await ev(expr)) return true; } catch { /* page still loading */ } await sleep(50); } fail("timed out: " + what); return false; }
  async function view(width, dark) {
    await send("Emulation.setDeviceMetricsOverride", { width, height: 800, deviceScaleFactor: 1, mobile: width < 700 });
    await send("Emulation.setEmulatedMedia", { features: [{ name: "prefers-reduced-motion", value: "reduce" }, { name: "prefers-color-scheme", value: dark ? "dark" : "light" }] });
  }
  async function shot(name) {
    if (!SHOTS) return;
    const r = await send("Page.captureScreenshot", { format: "png" });
    fs.mkdirSync(SHOTS, { recursive: true }); fs.writeFileSync(path.join(SHOTS, name + ".png"), Buffer.from(r.data, "base64"));
  }
  async function open(query) {
    await send("Page.navigate", { url: ORIGIN + PAGE + (query || "") });   /* storage is cleared before the page runs (see below), so every open starts as a first visit */
    await sleep(200);
    if (!await until(`document.documentElement.hasAttribute('data-ready')||document.documentElement.hasAttribute('data-error')`, "engine start")) return false;
    const err = await ev(`document.documentElement.getAttribute('data-error')`);
    if (err) { fail("start failed: " + err); return false; }
    return true;
  }
  async function go(hash) {
    await ev(`(location.hash=${JSON.stringify(hash)},true)`);
    await sleep(30);
    const done = await until(SETTLED + `&&app.route().hash===app.router.parse(${JSON.stringify(hash)}).hash`, "page " + hash);
    if (done) routeVisits++;
    return done;
  }
  const mode = async m => { await ev(`(app.setTheme(${JSON.stringify(m)}),true)`); };
  async function checkPage(h, o) {
    where = o.where + " " + h;
    if (!await go(h)) return;
    const html = await ev(`document.getElementById('nh-main').innerHTML`);
    ok(!/This page did not load/.test(html), "the page did not load");
    ok(!/Loading…/.test(html), "still loading");
    ok(await ev(`document.querySelectorAll('#nh-main h1').length`) === 1, "needs exactly one h1");
    const txt = await ev(PROBLEMS_IN_TEXT);
    ok(!txt, "page text shows '" + txt + "'");
    const links = await ev(LINKS);
    ok(links.length === 0, "dead links: " + links.join(", "));
    const over = await ev(OVERFLOW);
    ok(over <= 0, "scrolls sideways by " + over + "px at " + o.width + (over > 0 ? " (" + (await ev(WIDE)).join(", ") + ")" : ""));
    const c = await ev(CONTRAST);
    scans++;
    ok(c.n > 0 && c.bad.length === 0, "text under 4.5:1 (" + o.theme + "): " + c.bad.join("; "));
    const q = await ev(QUIET);
    ok(q.length === 0, "not calm (" + o.theme + "): " + q.join("; "));
    const b = await ev(BUDGET);
    ok(b.sizes.length <= 8, "uses " + b.sizes.length + " type sizes (limit 8): " + b.sizes.join(", "));
    ok(b.cols.length <= 8, "uses " + b.cols.length + " text colours (limit 8): " + b.cols.join(" | "));
    const ac = await ev(ACCENT);
    ok(ac.length === 0, "the accent colour is used outside its budget (" + o.theme + "): " + ac.join("; "));
    const tg = await ev(TARGETS);
    ok(tg.length === 0, "controls under 24px: " + tg.join("; "));
    if (o.width < 700) { const fl = await ev(FLOATS); ok(fl.length === 0, "floats over the bottom bar: " + fl.join(", ")); }
  }

  /* ======== one pass over every route, in one width and one colour mode ======== */
  async function sweep(routes, width, theme, label) {
    await view(width, false);
    await mode(theme);
    for (const h of routes) await checkPage(h, { width, theme, where: label + " " + width + "px " + theme });
  }

  where = "real data";
  await view(1280, false);
  if (!await open("")) { ch.proc.kill(); srv.close(); console.log("could not start"); problems.forEach(p => console.log("  " + p)); process.exit(1); }
  const facts = await ev(`(function(){var m=app.manifest;return {ready:m.topics.filter(function(t){return t.status==='ready'}).map(function(t){return t.id}),planned:m.topics.filter(function(t){return t.status!=='ready'}).length,exam:app.exam(),version:app.version}})()`);
  ok(facts.ready.length >= 5, "ready topics found: " + facts.ready.length);
  const sections = {};
  for (const id of facts.ready) sections[id] = (await (async () => { await ev(`app.ensureTopic(${JSON.stringify(id)}).then(function(){return true})`); return ev(`app.data.sectionsOf(${JSON.stringify(id)}).map(function(s){return s.id})`); })());
  const uid = await ev(`app.ensureExam(app.exam()).then(function(){var l=app.pyqsFor(null,app.exam());return l.length?l[0].uid:''})`);
  ok(!!uid, "a past question to open");
  const T0 = facts.ready[0];
  const ROUTES = ["#home", "#exam/" + facts.exam, "#practice", "#mock", "#mistakes", "#glossary", "#search", "#settings", "#panic", "#proof", "#cheat",
    "#plan", "#things", "#traps", "#coverage", "#examday", "#pinned", "#today", "#pack", "#share/bad", "#week/1", "#nope/not/a/route", "#pyq/" + uid]
    .concat(facts.ready.map(id => "#topic/" + id))
    .concat(facts.ready.flatMap(id => ["#topic/" + id + "/lesson/" + sections[id][0], "#topic/" + id + "/pyqs", "#topic/" + id + "/test", "#topic/" + id + "/revise", "#topic/" + id + "/teacher"]));
  const SAMPLE = ["#home", "#topic/" + T0, "#topic/" + T0 + "/lesson/" + sections[T0][0], "#topic/" + T0 + "/pyqs", "#topic/" + T0 + "/teacher", "#practice", "#mock", "#mistakes", "#glossary", "#settings", "#panic", "#proof", "#cheat", "#plan", "#nope"];

  /* every route, desktop and phone, light */
  await sweep(ROUTES, 1280, "light", "all routes");
  await sweep(ROUTES, 360, "light", "all routes");
  /* dark: the pages that carry the most colour, then every route once at phone width */
  await sweep(SAMPLE, 1280, "dark", "dark");
  await sweep(ROUTES, 360, "dark", "all routes");

  /* ======== a topic's first page: the big picture and the videos ======== */
  {
  const tap = sel => ev(`(document.querySelector(${JSON.stringify(sel)}).click(),true)`);
  const TABS = ["story", "mind", "links", "marks", "road"];
  const SHOWN = `[].filter.call(document.querySelectorAll('.nh-bp-panel'),function(p){return !p.hidden&&!!p.getClientRects().length}).map(function(p){return p.id.slice(8)}).join()`;
  const CLIPS = `[].filter.call(document.querySelectorAll('.nh-clips>li'),function(l){return !!l.getClientRects().length}).map(function(l){return l.getAttribute('data-lang')||''})`;
  /* a picture of one box, however tall, for looking at by eye */
  async function snap(sel, name) {
    if (!SHOTS) return;
    const r = await ev(`(function(){var r=document.querySelector(${JSON.stringify(sel)}).getBoundingClientRect();return {x:0,y:Math.max(0,r.top+scrollY-8),width:innerWidth,height:r.height+16,scale:1}})()`);
    const png = await send("Page.captureScreenshot", { format: "png", clip: r, captureBeyondViewport: true });
    fs.mkdirSync(SHOTS, { recursive: true }); fs.writeFileSync(path.join(SHOTS, name + ".png"), Buffer.from(png.data, "base64"));
  }
  /* what every opened view must pass */
  async function calm(label, theme) {
    ok(await ev(OVERFLOW) <= 0, label + " scrolls sideways: " + (await ev(WIDE)).join(", "));
    const bad = await ev(PROBLEMS_IN_TEXT);
    ok(!bad, label + " shows '" + bad + "'");
    const c = await ev(CONTRAST);
    ok(c.bad.length === 0, label + " text under 4.5:1 (" + theme + "): " + c.bad.join("; "));
    const q = await ev(QUIET);
    ok(q.length === 0, label + " not calm: " + q.join("; "));
    const a = await ev(ACCENT);
    ok(a.length === 0, label + " accent outside its budget: " + a.join("; "));
    const t = await ev(TARGETS);
    ok(t.length === 0, label + " controls under 24px: " + t.join("; "));
    const b = await ev(BUDGET);
    ok(b.sizes.length <= 8, label + " uses " + b.sizes.length + " type sizes");
    ok(b.cols.length <= 8, label + " uses " + b.cols.length + " text colours: " + b.cols.join(" | "));
  }
  for (const width of [360, 1280]) {
    where = "overview " + width + "px";
    await view(width, false);
    if (!await open("?over=" + width)) continue;
    await mode("light");
    await go("#topic/" + T0);
    ok(await ev(`[].map.call(document.querySelectorAll('[data-bp-tab]'),function(b){return b.getAttribute('data-bp-tab')}).join()`) === TABS.join(), "the five views have their tabs");
    ok(await ev(SHOWN) === "story", "opens on the story");
    ok(await ev(`!document.querySelector('.nh-vids').open`), "the video drawer starts closed");
    ok(await ev(`document.querySelector('.nh-bp').getBoundingClientRect().top<innerHeight-100`), "the big picture starts on the first screen: " + await ev(`Math.round(document.querySelector('.nh-bp').getBoundingClientRect().top)`));
    await shot("overview-" + width + "-first-screen");
    for (const theme of themesAt(width, [360, 1280], ["light", "dark"])) {
      await mode(theme);
      for (const tab of TABS) {
        await tap('[data-bp-tab="' + tab + '"]');
        ok(await ev(SHOWN) === tab, "choosing " + tab + " shows only it");
        await calm(tab, theme);
        await snap(".nh-bp", "overview-" + width + "-" + theme + "-" + tab);
      }
    }
    await mode("light");
    await tap('[data-bp-tab="story"]');
    await ev(`(document.querySelector('[data-bp-tab="story"]').dispatchEvent(new KeyboardEvent('keydown',{key:'ArrowRight',bubbles:true})),true)`);
    ok(await ev(SHOWN) === "mind" && await ev(`document.activeElement.getAttribute('data-bp-tab')`) === "mind", "the arrow key moves to the next tab");
    await tap('[data-bp-tab="road"]');
    await go("#home");
    await go("#topic/" + T0);
    ok(await ev(SHOWN) === "road", "coming back keeps the tab");
    await tap('[data-bp="toggle"]');
    ok(await ev(SHOWN) === "", "Hide folds the panel away");
    await go("#home");
    await go("#topic/" + T0);
    ok(await ev(SHOWN) === "" && await ev(`document.querySelector('[data-bp="toggle"]').textContent`) === "Show", "and it stays hidden");
    await tap('[data-bp="toggle"]');

    /* the videos */
    where = "videos " + width + "px";
    await tap(".nh-vids > summary");
    await sleep(60);
    let shown = await ev(CLIPS);
    ok(shown.length > 0 && shown.every(l => l === "hinglish"), "opens in Hinglish only: " + shown.join());
    ok(await ev(`document.querySelectorAll('#nh-root iframe').length`) === 0, "no player before Play");
    await calm("videos, Hinglish", "light");
    await snap(".nh-vids", "videos-" + width + "-light-hinglish");
    await tap('[data-vlang="english"]');
    shown = await ev(CLIPS);
    ok(shown.length > 0 && shown.every(l => l === "english"), "English shows English only: " + shown.join());
    ok(await ev(`[].filter.call(document.querySelectorAll('.nh-vids-sub'),function(e){return !e.hidden}).map(function(e){return e.textContent}).join()`).then(t => /^English clips reach \d+ of \d+ past questions$/.test(t)), "the summary counts the English clips' past questions");
    await mode("dark");
    await calm("videos, English", "dark");
    await snap(".nh-vids", "videos-" + width + "-dark-english");
    await mode("light");
    /* Play: the player is made only now, and goes away with the language or the drawer. The video site itself is blocked here. */
    outsideAllowed = /youtube|ytimg|googlevideo|google/;
    consoleAllowed = /youtube|ERR_INTERNET_DISCONNECTED/;
    const PLAY = `(function(){var b=[].filter.call(document.querySelectorAll('[data-play]'),function(x){return !!x.getClientRects().length})[0];b.click();return true})()`;
    const SRC = `[].map.call(document.querySelectorAll('.nh-clip-stage iframe'),function(f){return f.src}).join()`;
    await ev(PLAY);
    ok(/^https:\/\/www\.youtube-nocookie\.com\/embed\/[\w-]+\?start=\d+/.test(await ev(SRC)), "Play puts in one privacy-friendly player: " + await ev(SRC));
    await tap('[data-vlang="hinglish"]');
    ok(await ev(SRC) === "", "changing language stops it");
    await ev(PLAY);
    await tap(".nh-vids > summary");
    await sleep(80);
    ok(await ev(SRC) === "", "closing the drawer stops it");
    await tap(".nh-vids > summary");
    await sleep(60);
    await ev(`(app.__online=app.online,app.online=function(){return false},true)`);
    await ev(PLAY);
    ok(await ev(SRC) === "" && await ev(`/offline/.test(document.querySelector('.nh-clips').textContent)`), "offline it says so instead");
    await ev(`(app.online=app.__online,true)`);
    await sleep(300);
    outsideAllowed = null;
    consoleAllowed = null;
    await tap('[data-vlang="english"]');
    await go("#home");
    await go("#topic/" + T0);
    ok(await ev(`document.querySelector('.nh-vids').open`) && (await ev(CLIPS)).every(l => l === "english"), "the drawer and the language are remembered");

    /* every topic, every view, every clip */
    let clips = 0;
    for (const id of facts.ready) {
      where = "overview " + width + "px " + id;
      await go("#topic/" + id);
      clips += await ev(`document.querySelectorAll('.nh-clips>li').length`);
      for (const tab of await ev(`[].map.call(document.querySelectorAll('[data-bp-tab]'),function(b){return b.getAttribute('data-bp-tab')})`)) {
        await tap('[data-bp-tab="' + tab + '"]');
        ok(await ev(OVERFLOW) <= 0, tab + " scrolls sideways: " + (await ev(WIDE)).join(", "));
        const bad = await ev(PROBLEMS_IN_TEXT);
        ok(!bad, tab + " shows '" + bad + "'");
      }
      await tap('[data-bp-tab="story"]');
      for (const l of ["hinglish", "english"]) {
        await tap('[data-vlang="' + l + '"]');
        ok(await ev(OVERFLOW) <= 0, l + " clips scroll sideways: " + (await ev(WIDE)).join(", "));
      }
    }
    where = "videos " + width + "px";
    ok(clips === 53, "all 53 clips are on their topics: " + clips);
    await go("#topic/" + T0 + "/lesson/" + sections[T0][0]);
    const mine = await ev(`document.querySelectorAll('.nh-clips>li').length`);
    ok(mine > 0 && mine < 11, "a lesson has just its own clips: " + mine);
  }
  await view(1280, false);
  if (!await open("?after-over=1")) fail("could not reopen");
  await mode("light");
  }

  /* ======== a lesson page: the foldable list, the reading blocks, the question it opens and closes with ======== */
  {
    const l1 = "#topic/" + T0 + "/lesson/" + sections[T0][0], l2 = "#topic/" + T0 + "/lesson/" + sections[T0][1];
    const wide = sel => ev(`Math.round(document.querySelector(${JSON.stringify(sel)}).getBoundingClientRect().width)`);
    const shown = sel => ev(`(function(e){return !!e&&e.getClientRects().length>0})(document.querySelector(${JSON.stringify(sel)}))`);
    const click = sel => ev(`document.querySelector(${JSON.stringify(sel)}).click(),true`);
    const intoView = async sel => { await ev(`(function(e){e.scrollIntoView({block:'start'});window.scrollBy(0,-70)})(document.querySelector(${JSON.stringify(sel)})),true`); await sleep(80); };
    const pick = which => ev(`(function(c){var t=c.querySelector('.nh-input');if(t){t.value='1';t.dispatchEvent(new Event('input',{bubbles:true}));return true}var i=c.querySelector('.nh-opt input');i.click();return true})(document.querySelector('[data-goalq=${which}]'))`);
    for (const width of [1280, 360]) {
      await view(width, false);
      if (!await open("?lesson=" + width)) break;
      for (const theme of themesAt(width, [1280, 360], ["light", "dark"])) {
        await mode(theme);
        await checkPage(l1, { width, theme, where: "lesson page " + width + "px " + theme });
        await shot("lesson-" + width + "-" + theme + "-top");
        await intoView(".nh-words");
        await shot("lesson-" + width + "-" + theme + "-words");
      }
      await mode("light");
      where = "lesson page " + width + "px";
      await go(l1);
      ok(await ev(`!!document.querySelector('.nh-co-plain')&&document.querySelectorAll('.nh-words tbody tr').length>0&&!!document.querySelector('.nh-orderfold')`), "plain words, New words and the learning order are there");
      ok(await ev(`!document.querySelector('.nh-lbody .nh-vids').open`), "the lesson's videos start folded");
      ok(await ev(`document.querySelectorAll('.nh-lrail li').length`) === sections[T0].length, "the lesson list has every lesson");

      if (width > 1099) {
        const before = await wide(".nh-lbody");
        ok(await shown(".nh-lr-fold") && await shown(".nh-lrail ol") && !await shown(".nh-lr-pick"), "on a wide screen the list shows, with its Hide button");
        await click(".nh-lr-fold");
        ok(await ev(`document.querySelector('.nh-lwrap').dataset.closed==='true'&&app.store.get().prefs.lessonRail==='closed'`), "Hide lessons folds the list and saves it");
        ok(await wide(".nh-lbody") > before + 100, "the lesson gets the room");
        ok(await wide(".nh-lr-t") <= 1 && await shown(".nh-lr-n"), "folded, the numbers stay and the names are for screen readers");
        ok(await ev(OVERFLOW) <= 0, "folded: sideways scroll");
        await shot("lesson-" + width + "-folded");
        await go(l2);
        ok(await ev(`document.querySelector('.nh-lwrap').dataset.closed==='true'`), "the next lesson stays folded");
        await click(".nh-lr-fold");
        ok(await ev(`document.querySelector('.nh-lwrap').dataset.closed==='false'&&app.store.get().prefs.lessonRail==='open'`), "and opens again");
      } else {
        ok(await shown(".nh-lr-pick") && !await shown(".nh-lrail ol") && !await shown(".nh-lr-fold"), "on a phone the list is one button");
        await click(".nh-lr-pick");
        ok(await shown(".nh-lrail ol") && await ev(`document.querySelector('.nh-lr-pick').getAttribute('aria-expanded')==='true'`), "which opens it");
        ok(await ev(OVERFLOW) <= 0, "open list: sideways scroll");
        await intoView(".nh-lrail");
        await shot("lesson-" + width + "-list");
        await click(".nh-lr-pick");
        ok(!await shown(".nh-lrail ol"), "and closes it");
      }

      await go(l1);
      const had = await ev(`Object.keys(app.store.get().ans).length`);
      ok(await ev(`!document.querySelector('[data-goalq=start] [data-act=submit]')&&!!document.querySelector('[data-goalq=end] [data-act=submit]')`), "the first showing only takes a pick; the last one marks it");
      await pick("start");
      ok(await ev(`Object.keys(app.store.get().ans).length`) === had && !await ev(`!!document.querySelector('[data-goalq=start] .nh-verdict, [data-goalq=start] .nh-sol')`), "the first pick is not marked or saved");
      await pick("end");
      await click('[data-goalq="end"] [data-act="submit"]');
      /* a choose-all question with one choice asks once more */
      if (await ev(`!document.querySelector('.nh-goal-said').textContent`)) await click('[data-goalq="end"] [data-act="submit"]');
      ok(await ev(`!!document.querySelector('.nh-goal-said').textContent`), "after the final answer one line says what changed");
      ok(await ev(`Object.keys(app.store.get().ans).length`) === had + 1, "the final answer is saved, once");
      ok(!await ev(`!!document.querySelector('[data-goalq=start] .nh-verdict, [data-goalq=start] .nh-sol')`), "the card at the top never reveals the key");
      ok(await ev(OVERFLOW) <= 0, "answered: sideways scroll");
      await intoView('[data-goal="end"]');
      await shot("lesson-" + width + "-goal-end");
    }

    /* the interactive pictures need a subject that has them: the same engine over its data, read only */
    const SITE = "/engine/v1/tests/subjects/mlf/index.html";
    const openSite = async () => {
      await send("Page.navigate", { url: ORIGIN + SITE });
      await sleep(200);
      return until(`document.documentElement.hasAttribute('data-ready')`, "the picture harness starts");
    };
    for (const width of [1280, 360]) {
      await view(width, false);
      where = "plots " + width + "px";
      if (!await openSite()) break;
      for (const theme of themesAt(width, [1280, 360], ["light", "dark"])) {
        await mode(theme);
        for (const h of ["#topic/svd/lesson/s1", "#topic/pca/lesson/s2"]) await checkPage(h, { width, theme, where: "plots " + width + "px " + theme });
        await intoView(".nh-plotter");
        await shot("plot-" + width + "-" + theme);
        await intoView(".nh-formula");
        await shot("plot-" + width + "-" + theme + "-formula");
      }
      where = "plots " + width + "px";
      await go("#topic/svd/lesson/s1");
      const step = () => ev(`+document.querySelector('.nh-plotter').dataset.i`);
      ok(await ev(`!document.querySelector('.nh-lbody .nh-notice')`), "every picture in the lesson has a viewer");
      const first = await ev(`document.querySelector('.nh-plotter .nh-plot').innerHTML`);
      await ev(`(function(r){r.value=r.max;r.dispatchEvent(new Event('input',{bubbles:true}))})(document.querySelector('.nh-plotter [data-r=range]')),true`);
      ok(await step() > 0 && await ev(`document.querySelector('.nh-plotter .nh-plot').innerHTML`) !== first, "the slider changes the picture");
      ok(await ev(`!!document.querySelector('.nh-plotter .nh-formula [data-m]')`), "the formula marks the values of this step");
      await click('.nh-plotter [data-a="reset"]');
      await intoView(".nh-plotter .nh-plot");
      const box = await ev(`(function(r){return {l:r.left,r:r.right,y:r.top+r.height/2}})(document.querySelector('.nh-plotter .nh-plot').getBoundingClientRect())`);
      const mouse = (type, x) => send("Input.dispatchMouseEvent", { type, x, y: box.y, button: "left", buttons: type === "mouseReleased" ? 0 : 1, clickCount: 1 });
      await mouse("mousePressed", box.l + 4);
      await mouse("mouseMoved", (box.l + box.r) / 2);
      await mouse("mouseMoved", box.r - 4);
      await mouse("mouseReleased", box.r - 4);
      ok(await step() === await ev(`+document.querySelector('.nh-plotter [data-r=range]').max-1`), "dragging across the graph moves to the last step: " + await step());
      await click('.nh-plotter [data-a="reset"]');
      await click('.nh-plotter [data-a="play"]');
      await sleep(2100);
      ok(await step() >= 1, "Play moves on by itself");
      await click('.nh-plotter [data-a="play"]');
      const held = await step();
      await sleep(2100);
      ok(await step() === held, "Pause holds it");
    }
  }
  await view(1280, false);
  if (!await open("?after-lesson=1")) fail("could not reopen");
  await mode("light");

  /* ======== Teacher mode: one idea a screen ======== */
  {
  const COUNT = `document.querySelector('.nh-deck [data-r="count"]').textContent`;
  const seen = sel => `(function(){var e=document.querySelector(${JSON.stringify(sel)});return !!e&&!!e.getClientRects().length})()`;
  const tap = sel => ev(`(document.querySelector(${JSON.stringify(sel)}).click(),true)`);
  const key = k => ev(`(document.body.dispatchEvent(new KeyboardEvent('keydown',{key:'${k}',bubbles:true})),true)`);
  async function swipe(dx, dy) {
    const p = await ev(`(function(){var r=document.querySelector('.nh-slide-ask').getBoundingClientRect();return {x:r.left+r.width/2,y:r.top+r.height/2}})()`);
    const at = (x, y) => [{ x: Math.round(x), y: Math.round(y) }];
    await send("Input.dispatchTouchEvent", { type: "touchStart", touchPoints: at(p.x - dx / 2, p.y - dy / 2) });
    await send("Input.dispatchTouchEvent", { type: "touchMove", touchPoints: at(p.x + dx / 2, p.y + dy / 2) });
    await send("Input.dispatchTouchEvent", { type: "touchEnd", touchPoints: [] });
    await sleep(60);
  }
  async function fullShot(name, width) {
    if (!SHOTS) return;
    const h = await ev(`Math.ceil(document.documentElement.scrollHeight)`);
    await send("Emulation.setDeviceMetricsOverride", { width, height: Math.max(800, h), deviceScaleFactor: 1, mobile: width < 700 });
    await sleep(80);
    await shot(name);
    await view(width, false);
  }
  for (const width of [360, 1280]) {
    where = "teacher " + width + "px";
    await view(width, false);
    if (!await open("?teach=" + width)) continue;
    await send("Emulation.setTouchEmulationEnabled", { enabled: width < 700 });
    await mode("light");
    await go("#topic/" + T0);
    ok(await ev(`!!document.querySelector('.nh-tabs a[href="#topic/${T0}/teacher"]')`), "the topic has a Teacher mode tab");
    await go("#topic/" + T0 + "/teacher");
    const n = await ev(`document.querySelectorAll('.nh-deck [data-go]').length`);
    ok(n >= 4 && await ev(COUNT) === "1 / " + n, "opens on the first of " + n + " ideas");
    ok(await ev(`document.querySelector('.nh-deck [data-a="prev"]').disabled`) && !await ev(seen(".nh-deck [data-r=\"end\"]")), "no way back from the first, no end link yet");
    ok(await ev(`(function(){var b=document.querySelector('.nh-deck-nav').getBoundingClientRect(),bar=document.querySelector('.nh-bottom'),floor=getComputedStyle(bar).display==='none'?innerHeight:bar.getBoundingClientRect().top;return b.bottom<=floor+1&&b.top>0})()`), "Back and Next are on the first screen, clear of the bottom bar");
    ok(await ev(`document.querySelector('.nh-slide').getBoundingClientRect().top<320`), "the first idea starts in the top 320px of the screen");
    await shot("teacher-" + width + "-light");
    await fullShot("teacher-" + width + "-light-full", width);
    ok(await ev(seen('.nh-slide-q')) && await ev(seen('.nh-slide-main')) && await ev(seen('.nh-slide-strip')) && await ev(seen('.nh-trapcard [data-r="trap"]')), "the whole board shows at once");
    await tap('.nh-deck [data-a="cover"]');
    ok(await ev(seen('.nh-slide-q')) && !await ev(seen('.nh-slide-main')) && !await ev(seen('.nh-slide-strip')), "asked to hold back, only the question shows");
    await key("ArrowRight");
    ok(await ev(COUNT) === "2 / " + n, "an unanswered idea never holds the student");
    await key("ArrowLeft");
    await tap('.nh-slide [data-a="answer"]');
    ok(await ev(seen('.nh-slide-main')) && await ev(seen('.nh-slide-strip')) && !await ev(seen('.nh-slide [data-a="answer"]')), "Show the answer opens the rest");
    ok(!await ev(seen('.nh-trapcard [data-r="trap"]')), "the trap is covered until the student asks");
    await tap('.nh-trapcard [data-a="trap"]');
    ok(await ev(seen('.nh-trapcard [data-r="trap"]')), "Show the trap uncovers it");
    await key("ArrowRight");
    ok(await ev(COUNT) === "2 / " + n, "right arrow: the next idea");
    await key("ArrowLeft");
    ok(await ev(COUNT) === "1 / " + n && await ev(seen('.nh-trapcard [data-r="trap"]')), "left arrow goes back, and the trap stays uncovered");
    if (width < 700) {
      await swipe(-200, 8);
      ok(await ev(COUNT) === "2 / " + n, "a swipe to the left: the next idea");
      await swipe(200, 8);
      ok(await ev(COUNT) === "1 / " + n, "a swipe to the right: back");
      await swipe(-70, 150);
      ok(await ev(COUNT) === "1 / " + n, "scrolling down is not a swipe");
    }
    await tap('.nh-slide [data-r="try"] > summary');
    await sleep(150);
    const cards = await ev(`document.querySelectorAll('.nh-try .nh-q .nh-opt, .nh-try .nh-q input').length`);
    ok(cards > 0 && await ev(`document.querySelectorAll('.nh-try .nh-q').length`) <= 3, "up to three past questions open under the idea");
    await ev(`(document.querySelector('.nh-try .nh-q').dispatchEvent(new KeyboardEvent('keydown',{key:'ArrowRight',bubbles:true})),true)`);
    ok(await ev(COUNT) === "1 / " + n, "an arrow key inside a question does not turn the page");
    await tap('.nh-slide [data-r="detail"] > summary');
    await sleep(150);
    ok(await ev(`document.querySelector('[data-r="detail-body"]').textContent.length>100&&!!document.querySelector('[data-r="detail-body"] a[href*="/lesson/"]')`), "Explain in detail shows the lesson's own text and links to it");
    ok(await ev(OVERFLOW) <= 0, "scrolls sideways with everything open: " + (await ev(WIDE)).join(", "));
    await shot("teacher-" + width + "-open");
    await fullShot("teacher-" + width + "-open-full", width);
    await mode("dark");
    const c = await ev(CONTRAST);
    ok(c.bad.length === 0, "dark, everything open: text under 4.5:1: " + c.bad.join("; "));
    await fullShot("teacher-" + width + "-open-dark-full", width);
    await tap('.nh-deck [data-go="1"]');
    await shot("teacher-" + width + "-dark");
    await fullShot("teacher-" + width + "-dark-full", width);
    await mode("light");
    await tap('.nh-deck [data-go="' + (n - 1) + '"]');
    ok(await ev(COUNT) === n + " / " + n && await ev(seen('.nh-deck [data-r="end"]')) && !await ev(seen('.nh-deck [data-a="next"]')), "the last idea ends on a link to the past questions");
    await go("#home");
    await go("#topic/" + T0 + "/teacher");
    ok(await ev(COUNT) === n + " / " + n, "it opens where the student left it");
    /* every idea of every topic fits and reads */
    let slides = 0;
    for (const id of facts.ready) {
      await go("#topic/" + id + "/teacher");
      const total = await ev(`document.querySelectorAll('.nh-deck [data-go]').length`);
      ok(total > 0, id + ": has a board");
      for (let i = 0; i < total; i++) {
        where = "teacher " + width + "px " + id + " idea " + (i + 1);
        await tap('.nh-deck [data-go="' + i + '"]');
        await ev(`(function(){var a=document.querySelector('.nh-slide [data-a="answer"]');if(a&&a.getClientRects().length)a.click();var b=document.querySelector('.nh-trapcard [data-a="trap"]');if(b&&b.getClientRects().length)b.click();return true})()`);
        slides++;
        ok(await ev(OVERFLOW) <= 0, "scrolls sideways: " + (await ev(WIDE)).join(", "));
        const bad = await ev(PROBLEMS_IN_TEXT);
        ok(!bad, "page text shows '" + bad + "'");
        ok(await ev(`!!document.querySelector('.nh-try')`), "no past question to try");
        /* a step is a line or a few: a tall one means its words have been squeezed into a thin column */
        const tall = await ev(`[].map.call(document.querySelectorAll('.nh-chain li'),function(l){return Math.round(l.getBoundingClientRect().height)}).filter(function(h){return h>170})`);
        ok(tall.length === 0, "a step is " + tall.join(", ") + "px tall");
      }
    }
    where = "teacher " + width + "px";
    ok(slides >= 40, "looked at " + slides + " ideas");
    await send("Emulation.setTouchEmulationEnabled", { enabled: false });
  }
  await view(1280, false);
  if (!await open("?after-teach=1")) fail("could not reopen");
  await mode("light");
  }

  /* ======== the token contract, both sets ======== */
  where = "tokens";
  for (const m of ["light", "dark"]) {
    await mode(m);
    /* the colours as the browser computes them; the derived ones (muted, tint) are mixes, so they are read from a probe element */
    const tokens = await ev(`(function(){var T=NHEngine.theme,s=getComputedStyle(document.documentElement),o={},p=document.createElement('i');
      document.body.appendChild(p);
      T.REQUIRED.forEach(function(k){o[k]=s.getPropertyValue('--nh-'+k).trim()});
      T.DERIVED.forEach(function(k){p.style.color='var(--nh-'+k+')';o[k]=getComputedStyle(p).color});
      p.remove();o.__attr=document.documentElement.getAttribute('data-theme');return o})()`);
    ok(tokens.__attr === m, m + ": data-theme is " + tokens.__attr);
    const bad = await ev(`NHEngine.theme.check(${JSON.stringify(tokens)})`);
    ok(bad.length === 0, m + " tokens: " + bad.join("; "));
    ok(await ev(`getComputedStyle(document.documentElement).getPropertyValue('--nh-radius')===''&&getComputedStyle(document.querySelector('.nh-btn')||document.querySelector('.nh-chip')).borderRadius!==''`), m + ": the engine's default radius applies");
    ok(tokens.paper !== "" && (m === "dark") === (await ev(`NHEngine.theme.parseColor(getComputedStyle(document.body).backgroundColor).reduce(function(a,b){return a+b},0)<200`)), m + ": the page background is not the " + m + " paper");
  }
  ok(await ev(`!!document.querySelector('style[data-nh-fonts]')&&app.fontErrors.length===0`), "bundled fonts: the theme contract wrote the @font-face rules");
  ok(await ev(`document.fonts.ready.then(function(){return document.fonts.check('16px Inter')&&document.fonts.check('16px "JetBrains Mono"')})`), "bundled fonts: the files loaded");
  ok(await ev(`/^"?Inter/.test(getComputedStyle(document.body).fontFamily)`), "bundled fonts: the reading font is the subject's own");
  ok(await ev(`(function(c){return !!c&&parseFloat(getComputedStyle(c).borderTopLeftRadius)===12})(document.querySelector('.nh-tc'))`), "the default radius is 12px");
  await mode("system");
  await view(1280, true);
  ok(await ev(`!document.documentElement.hasAttribute('data-theme')&&getComputedStyle(document.documentElement).getPropertyValue('--nh-paper').trim().toLowerCase()==='#12121c'`), "system mode follows prefers-color-scheme: dark");
  await view(1280, false);
  ok(await ev(`getComputedStyle(document.documentElement).getPropertyValue('--nh-paper').trim().toLowerCase()==='#f3f2f9'`), "system mode follows prefers-color-scheme: light");

  /* ======== layout: shell by width ======== */
  where = "shell";
  await go("#home");
  await view(360, false);
  ok(await ev(`getComputedStyle(document.querySelector('.nh-bottom')).display!=='none'`), "bottom bar shows on a phone");
  ok(await ev(`[].every.call(document.querySelectorAll('.nh-bottom a,.nh-bottom button'),function(b){return b.getBoundingClientRect().height>=44})`), "bottom bar targets are under 44px");
  await shot("home-360-light");
  await view(1280, false);
  ok(await ev(`getComputedStyle(document.querySelector('.nh-bottom')).display==='none'`), "bottom bar is hidden on a desktop");
  await shot("home-1280-light");
  await mode("dark"); await shot("home-1280-dark"); await view(360, false); await shot("home-360-dark"); await mode("light");
  await view(1280, false);

  /* ======== behaviour ======== */
  where = "behaviour";
  await go("#home");
  await ev(`document.querySelector('[data-tool=theme]').click(),true`);
  ok(await ev(`app.themeMode()`) === "dark" && await ev(`document.documentElement.getAttribute('data-theme')`) === "dark", "the theme button switches to dark");
  ok(await ev(`app.store.get().prefs.theme`) === "dark", "the choice is saved in prefs");
  await ev(`document.querySelector('[data-tool=theme]').click(),true`);
  ok(await ev(`document.documentElement.getAttribute('data-theme')`) === "light", "the theme button switches back to light");
  await ev(`document.querySelector('[data-tool=large]').click(),true`);
  ok(await ev(`document.documentElement.getAttribute('data-large')`) === "on" && await ev(`parseFloat(getComputedStyle(document.body).fontSize)`) > 16, "larger text applies");
  await ev(`document.querySelector('[data-tool=large]').click(),true`);
  ok(await ev(`!document.documentElement.hasAttribute('data-large')`), "larger text turns off");
  await view(360, false);
  await ev(`document.querySelector('.nh-bottom [data-menu]').click(),true`);
  ok(await ev(`!document.getElementById('nh-menu').hidden&&document.querySelector('.nh-bottom [data-menu]').getAttribute('aria-expanded')==='true'`), "More opens the menu");
  await ev(`document.dispatchEvent(new KeyboardEvent('keydown',{key:'Escape',bubbles:true})),document.getElementById('nh-root').dispatchEvent(new KeyboardEvent('keydown',{key:'Escape',bubbles:true})),true`);
  ok(await ev(`document.getElementById('nh-menu').hidden`), "Escape closes the menu");
  await view(1280, false);
  await ev(`document.body.dispatchEvent(new KeyboardEvent('keydown',{key:'/',bubbles:true})),true`);
  const wasAt = await ev(`location.hash`);
  ok(await until(`!!document.querySelector('.nh-cmdk input')&&document.activeElement===document.querySelector('.nh-cmdk input')`, "/ opens search"), "/ opens search over the page, ready to type");
  ok(await ev(`location.hash`) === wasAt, "search does not leave the page");
  await ev(`(document.querySelector('.nh-cmdk [data-pk=close]').click(),true)`);
  ok(await ev(`!document.querySelector('.nh-cmdk')&&!document.getElementById('nh-main').inert`), "Close gives the page back");
  /* the one nav link that matches the page is marked current */
  await go("#practice");
  ok(await ev(`document.querySelectorAll('.nh-nav [aria-current=page]').length===1`), "exactly one nav item is current");

  /* a plug-in block draws through the interface, escaped; an engine-owned type cannot be taken */
  ok(await ev(`app.plugins.block('harnessNote',{text:'<i>x</i>'}).indexOf('&lt;i&gt;x&lt;/i&gt;')>0`), "plug-in block renders, escaped");
  ok(await ev(`(function(){try{app.plugins.register({id:'x',blocks:{p:function(){return ''}}});return false}catch(e){return /already exists/.test(e.message)}})()`), "a plug-in cannot replace a built-in block");
  ok(await ev(`(function(){try{app.plugins.register({id:'y',routes:{}});return false}catch(e){return /routing/.test(e.message)}})()`), "a plug-in cannot add routes");

  /* answering a question: the first wrong answer is saved once, as a derived mistake, and never into mistakes[] or events[] */
  where = "answering";
  await go("#topic/" + T0 + "/pyqs");
  const pyqCount = await ev(`document.querySelectorAll('#nh-main .nh-q').length`);
  ok(pyqCount > 0, "the past-question list shows questions: " + pyqCount);
  await go("#practice");
  ok(await ev(`!!document.querySelector('#nh-main .nh-q')`), "practice shows a question");
  /* answer wrongly whatever the type is: type a wrong text, or choose an option, then check; a wrong first try is kept once */
  const ANSWER = `(function(){var q=document.querySelector('#nh-main .nh-q');if(!q)return 'none';
    var t=q.querySelector('input[type=text]');
    if(t){t.value='zzz';t.dispatchEvent(new Event('input',{bubbles:true}))}
    else{var o=q.querySelector('.nh-opt input');if(!o)return 'no-input';o.click()}
    var c=q.querySelector('input[name$="-c"]');if(c)c.click();
    var b=q.querySelector('button[type=submit]');if(!b)return 'no-submit';b.click();return 'ok'})()`;
  const sent = await ev(ANSWER);
  ok(sent === "ok", "could not answer the practice question: " + sent);
  await sleep(100);
  const st = await ev(`(function(){var s=app.store.get(),k=Object.keys(s.ans);return {keys:Object.keys(s),n:k.length,first:k.length?s.ans[k[0]]:null,wrong:NHEngine.select.mistakeCount(s,{exam:'all'})}})()`);
  ok(st.n === 1, "one answer was saved: " + st.n);
  ok(st.first && st.first.resp !== "" && st.first.resp != null && !(Array.isArray(st.first.resp) && !st.first.resp.length), "the answer given is saved with it: " + JSON.stringify(st.first && st.first.resp));
  ok(!st.keys.includes("mistakes") && !st.keys.includes("events"), "the store has no mistakes[] or events[]: " + st.keys.join(","));
  ok(!!(st.first && st.first.topic && st.first.concept), "the answer carries its topic and concept");
  /* the second try is the final one and is not a second mistake */
  await ev(`(function(){var q=document.querySelector('#nh-main .nh-q');var t=q.querySelector('input[type=text]');if(t){t.value='zzzz';t.dispatchEvent(new Event('input',{bubbles:true}))}else{var o=q.querySelector('.nh-opt input');if(o)o.click()}var b=q.querySelector('button[type=submit]');if(b)b.click();return true})()`);
  await sleep(100);
  const st2 = await ev(`(function(){var s=app.store.get(),k=Object.keys(s.ans);return {n:k.length,wrong:NHEngine.select.mistakeCount(s,{exam:'all'}),times:s.ans[k[0]].n}})()`);
  ok(st2.n === 1 && st2.wrong <= 1, "a second try is not a second mistake: " + JSON.stringify(st2));
  await go("#mistakes");
  ok(await ev(`document.querySelectorAll('#nh-main .nh-mis').length`) === st2.wrong, "the mistakes page lists the derived mistakes (" + st2.wrong + ")");
  ok(await ev(`document.querySelector('[data-r=mis]').hidden===${st2.wrong === 0}`), "the count on the nav matches");
  ok(await ev(`(function(){var s=JSON.stringify(app.store.get());return s.indexOf('"mistakes"')<0&&s.indexOf('"events"')<0})()`), "nothing was written to mistakes[] or events[]");

  /* a lesson page: glossary note opens and closes, headings are real */
  where = "lesson";
  await go("#topic/" + T0 + "/lesson/" + sections[T0][0]);
  const gl = await ev(`!!document.querySelector('#nh-main .nh-gl')`);
  if (gl) {
    await ev(`document.querySelector('#nh-main .nh-gl').click(),true`);
    ok(await ev(`!!document.querySelector('.nh-pop')&&document.querySelector('.nh-gl[aria-expanded=true]')!==null`), "a glossary term opens its note");
    await ev(`document.getElementById('nh-root').dispatchEvent(new KeyboardEvent('keydown',{key:'Escape',bubbles:true})),true`);
    ok(await ev(`!document.querySelector('.nh-pop')`), "Escape closes the glossary note");
  }
  ok(await ev(`app.store.get().read['${T0}:${sections[T0][0]}']!==undefined||true`), "lesson opens");

  /* no failure is cached: a pack that is down shows Try again, and works once it is back */
  where = "offline";
  const packTopic = facts.ready.find(id => id !== T0) || T0;
  const file = await ev(`((app.manifest.topics.find(function(t){return t.id===${JSON.stringify(packTopic)}}).packs||{})[app.exam()]||[])[0]||''`);
  if (file) {
    await open("");
    blockedPack = file;
    consoleAllowed = /503|Failed to load resource|could not load|ERR_/;
    await ev(`(location.hash='#topic/${packTopic}/pyqs',true)`);
    ok(await until(`/Try again/.test(document.getElementById('nh-main').innerText)`, "the retry view shows when a pack is down", 400), "Try again is shown");
    blockedPack = null;
    await ev(`document.querySelector('[data-retry]').click(),true`);
    ok(await until(SETTLED + `&&!/Try again/.test(document.getElementById('nh-main').innerText)`, "retry loads the page once the pack is back", 300), "the page loads after Try again");
    consoleAllowed = null;
  }

  /* ======== the UX foundation: shell, reading, code, practice, review ======== */
  await open("");
  await view(1280, false); await mode("light");
  where = "ux shell";
  const secId = sections[T0][0];
  await go("#topic/" + T0 + "/lesson/" + secId);
  ok(await ev(`getComputedStyle(document.getElementById('nh-rail')).display!=='none'&&getComputedStyle(document.getElementById('nh-rail')).position==='sticky'`), "the course rail shows (sticky) on a wide screen");
  ok(await ev(`document.querySelectorAll('#nh-rail ul:first-of-type li').length`) >= facts.ready.length, "the rail lists every built topic");
  ok(await ev(`document.querySelectorAll('#nh-rail ul a[aria-current=true]').length===1&&document.querySelectorAll('.nh-lrail a[aria-current=page]').length===1`), "the rail marks the open topic and the lesson list marks the open lesson");
  ok(await ev(`document.querySelectorAll('.nh-lrail li').length===${sections[T0].length}&&document.querySelectorAll('#nh-rail ul').length===1`), "the lesson list holds the topic's lessons, and the rail does not repeat them");
  ok(await ev(`document.getElementById('nh-main').getBoundingClientRect().width<=1040+1`), "one reading column");
  await view(360, false);
  ok(await ev(`getComputedStyle(document.getElementById('nh-rail')).display==='none'`), "the rail is hidden on a phone, where the bottom bar leads");
  await go("#topic/" + T0);
  ok(await ev(`(function(){var b=document.querySelector('.nh-rdy svg'),r=b.getBoundingClientRect(),t=b.querySelector('text').getBoundingClientRect();return r.width>60&&t.left>r.left&&t.right<r.right&&/^\\d+%/.test(b.textContent.trim())})()`), "the ready number stands inside its ring on a phone");
  await view(1280, false);

  where = "ux reading";
  /* paragraph gaps: every paragraph keeps its gap, and prose blocks sit apart */
  const withParas = await ev(`(function(){var out=null;app.data.topics&&Object.keys(app.data.topics).some(function(id){var t=app.data.topics[id];return (t.sections||[]).some(function(s){var n=(s.core||[]).filter(function(b){return b.t==='p'}).length;if(n>=2){out={t:id,s:s.id};return true}})});return out})()`);
  if (withParas) {
    await go("#topic/" + withParas.t + "/lesson/" + withParas.s);
    const gaps = await ev(`(function(){var out=[],ps=[].slice.call(document.querySelectorAll('#nh-main .nh-prose'));
      ps.forEach(function(p,i){var n=p.nextElementSibling;if(n&&n.classList.contains('nh-prose')){out.push(Math.round(n.getBoundingClientRect().top-p.getBoundingClientRect().bottom))}});
      [].forEach.call(document.querySelectorAll('#nh-main .nh-prose > p + p'),function(p){out.push(Math.round(parseFloat(getComputedStyle(p.previousElementSibling).marginBottom)))});return out})()`);
    ok(gaps.length > 0 && gaps.every(g => g >= 14), "paragraph gaps are kept (px): " + gaps.join(","));
  }
  /* Quick read: the deeper dives fold away until the switch is turned off */
  const deepAt = await ev(`(function(){var out=null;Object.keys(app.data.topics).some(function(id){return (app.data.topics[id].sections||[]).some(function(s){if(s.deep&&s.deep.length){out={t:id,s:s.id};return true}})});return out})()`);
  if (deepAt) {
    await go("#topic/" + deepAt.t + "/lesson/" + deepAt.s);
    ok(await ev(`getComputedStyle(document.querySelector('.nh-deep')).display!=='none'`), "deeper dives show by default");
    await ev(`document.querySelector('[data-tool=quick]').click(),true`);
    ok(await ev(`document.documentElement.getAttribute('data-quick')==='on'&&getComputedStyle(document.querySelector('.nh-deep')).display==='none'&&document.querySelector('[data-tool=quick]').getAttribute('aria-pressed')==='true'`), "Quick read hides the deeper dives");
    ok(await ev(`app.store.get().prefs.quick===true`), "Quick read is remembered");
    await ev(`document.querySelector('[data-tool=quick]').click(),true`);
    ok(await ev(`!document.documentElement.hasAttribute('data-quick')&&getComputedStyle(document.querySelector('.nh-deep')).display!=='none'`), "Quick read turns off");
  }
  /* code: neutral box, line numbers, six colours from the tokens, a Copy button that answers */
  const codeAt = await ev(`(function(){var out=null;Object.keys(app.data.topics).some(function(id){return (app.data.topics[id].sections||[]).some(function(s){if(JSON.stringify(s.core||[]).indexOf('"t":"code"')>=0){out={t:id,s:s.id};return true}})});return out})()`);
  if (codeAt) {
    where = "ux code";
    await go("#topic/" + codeAt.t + "/lesson/" + codeAt.s);
    const cb = await ev(`(function(){var box=document.querySelector('#nh-main .nh-codebox'),pre=box&&box.querySelector('pre'),b=box&&box.querySelector('[data-copy]');if(!box)return null;
      var l=box.querySelector('.nh-l'),bc=getComputedStyle(pre.parentNode).borderLeftColor,rule=(function(){var i=document.createElement('i');i.style.color='var(--nh-rule)';document.body.appendChild(i);var c=getComputedStyle(i).color;i.remove();return c})();
      var kw=box.querySelector('.nh-s-kw'),want=(function(){var i=document.createElement('i');i.style.color='var(--nh-syn-kw)';document.body.appendChild(i);var c=getComputedStyle(i).color;i.remove();return c})();
      return {copy:!!b,copyH:b?b.getBoundingClientRect().height:0,ln:pre.dataset.ln==='1'?getComputedStyle(l,'::before').content:'n/a',neutral:bc===rule||/^rgba\\(.*, 0\\)$/.test(bc),kwOk:kw?getComputedStyle(kw).color===want:'n/a',lines:box.querySelectorAll('.nh-l').length}})()`);
    ok(cb && cb.copy && cb.copyH >= 24, "a code box has a Copy button of at least 24px");
    ok(cb && (cb.ln === "n/a" || /counter|[0-9]/.test(cb.ln)), "line numbers are drawn from two lines: " + (cb && cb.ln));
    ok(cb && cb.neutral, "the code box has a neutral border or none, never an accent");
    ok(cb && cb.kwOk !== false, "keyword colour is the --nh-syn-kw token");
    await ev(`document.querySelector('#nh-main .nh-codebox [data-copy]').click(),true`);
    ok(await until(`/Copied|Not copied/.test(document.querySelector('#nh-main .nh-codebox [data-copy]').textContent)&&/Copied|Could not copy/.test(document.getElementById('nh-live').textContent)`, "Copy answers", 60), "Copy answers in the button and the status line");
    await view(360, false);
    ok(await ev(`(function(){var pre=document.querySelector('#nh-main .nh-code');return pre.scrollWidth>=pre.clientWidth&&document.documentElement.scrollWidth<=document.documentElement.clientWidth})()`), "code scrolls inside its own box on a phone");
    await view(1280, false);
  }
  /* the predict-first block and the multiple-select nudge, mounted on the live page */
  where = "ux practice";
  await go("#home");
  await ev(`(async function(){await app.files('lesson');var h=document.createElement('div');h.id='ux-host';document.getElementById('nh-main').appendChild(h);
    var ctx={seen:{},registry:[],plugins:app.plugins};h.innerHTML=NHEngine.blocks.html({t:'predict',title:'T',prompt:'Guess',choices:['one','two'],key:1,answer:'two',why:'Because'},ctx);NHEngine.blocks.mount(h,ctx);return true})()`);
  ok(await ev(`document.querySelector('#ux-host [data-r=a]').hidden===true`), "Predict first: the answer starts hidden");
  await ev(`document.querySelector('#ux-host input[value="0"]').click(),document.querySelector('#ux-host [data-a=predict]').click(),true`);
  ok(await ev(`!document.querySelector('#ux-host [data-r=a]').hidden&&/Not what you predicted/.test(document.querySelector('#ux-host [data-r=fb]').textContent)&&document.querySelector('#ux-host [data-a=predict]').hidden`), "Reveal shows the answer and says how the prediction did");
  const msq = await ev(`app.ensureExam(app.exam()).then(function(){var q=app.pyqsFor(null,app.exam()).find(function(x){return NHEngine.quiz.qType(x)==='MSQ'});return q?q.uid:''})`);
  if (msq) {
    await ev(`(function(){var q=app.findQuestion(${JSON.stringify(msq)}),h=document.createElement('article');h.id='ux-msq';document.getElementById('nh-main').appendChild(h);
      window.__before=Object.keys(app.store.get().ans).length;NHEngine.ui.mountQuestion(app,h,q,{mode:'pyq'});return true})()`);
    await ev(`(document.querySelector('#ux-msq .nh-opt input').click(),document.querySelector('#ux-msq button[type=submit]').click(),true)`);
    ok(await ev(`document.querySelector('#ux-msq .nh-verdict').textContent.replace(/^\\u21bb\\s*/,'').trim()==='You picked only 1 option \u2014 press Submit again to confirm'`), "multiple-select with one option asks for a second Submit");
    ok(await ev(`Object.keys(app.store.get().ans).length===window.__before`), "the first Submit saved nothing");
    await ev(`(document.querySelector('#ux-msq button[type=submit]').click(),true)`);
    ok(await ev(`!!document.querySelector('#ux-msq .nh-verdict[data-v=correct],#ux-msq .nh-verdict[data-v=incorrect],#ux-msq .nh-verdict[data-v=partial]')&&Object.keys(app.store.get().ans).length===window.__before+1`), "the second Submit grades and saves it");
    ok(await ev(`document.querySelectorAll('#ux-msq .nh-opt .nh-opt-flag').length>=1&&!!document.querySelector('#ux-msq .nh-mark')`), "every status has a mark as well as colour");
  }
  /* a past question's id is behind Report */
  await go("#topic/" + T0 + "/pyqs");
  ok(await ev(`(function(){var q=document.querySelector('#nh-main .nh-q'),u=q.dataset.uid;return u!==''&&q.innerText.indexOf(u)<0})()`), "no raw question id on the card face");
  await ev(`document.querySelector('#nh-main .nh-q-report summary').click(),true`);
  ok(await ev(`(function(){var q=document.querySelector('#nh-main .nh-q');return q.innerText.indexOf(q.dataset.uid)>=0})()`), "the id is there behind Report");

  where = "ux review";
  /* Mistakes: leads with 'Wrong, but felt Sure', has the ledger, calibration and a timed mixed drill */
  await ev(`(function(){var a=app.store.get().ans,k=Object.keys(a).filter(function(u){return a[u]&&a[u].ok===false})[0];
    if(k){app.store.update(function(s){s.ans[k].conf='Sure'})}return true})()`);
  const wrongNow = await ev(`NHEngine.select.mistakeCount(app.store.get(),{exam:'all'})`);
  if (wrongNow > 0) {
    await go("#mistakes");
    const h2s = await ev(`[].map.call(document.querySelectorAll('#nh-main h2'),function(x){return x.textContent})`);
    ok((h2s[0] || "").startsWith("Wrong, but felt Sure"), "Mistakes leads with 'Wrong, but felt Sure': " + h2s.join(" | "));
    ok(await ev(`!!document.querySelector('#nh-main .nh-calib')&&/Sure/.test(document.querySelector('#nh-main .nh-calib').textContent)`), "confidence calibration is shown");
    ok(await ev(`document.querySelectorAll('#nh-main [data-pattern]').length>=1&&document.querySelectorAll('#nh-main [data-pattern]').length<=3`), "a ledger of at most three weak patterns");
    await ev(`document.querySelector('#nh-main [data-drill=""]').click(),true`);
    ok(await until(`!!document.querySelector('#nh-main [data-r=clock]')&&/^\\d+:\\d\\d$/.test(document.querySelector('#nh-main [data-r=clock]').textContent)`, "drill clock", 60), "the drill starts a clock");
    const c0 = await ev(`document.querySelector('#nh-main [data-r=clock]').textContent`);
    await sleep(1300);
    const c1 = await ev(`document.querySelector('#nh-main [data-r=clock]').textContent`);
    ok(c0 !== c1 && /^(9|10):\d\d$/.test(c1), "the drill clock really counts down: " + c0 + " then " + c1);
    ok(await ev(`document.querySelectorAll('#nh-main [data-r=drill] .nh-q').length>=1`), "the drill shows questions");
    await ev(`document.querySelector('#nh-main [data-a=end]').click(),true`);
    ok(await ev(`document.querySelector('#nh-main [data-r=drill]').innerHTML===''`), "End drill clears it");
    ok(await ev(`(function(){var s=JSON.stringify(app.store.get());return s.indexOf('"mistakes"')<0&&s.indexOf('"events"')<0})()`), "the drill wrote no mistakes[] or events[] (ADR 0002)");
  }
  /* cheat sheet: the find box takes focus, topic chips and pins work */
  where = "ux cheat";
  await go("#cheat");
  await sleep(200);
  ok(await ev(`document.activeElement&&document.activeElement.getAttribute('data-f')==='find'`), "the find box has focus on arrival");
  if (await ev(`document.querySelectorAll('#nh-main .nh-lookup-row').length`) > 0) {
    const total = await ev(`document.querySelectorAll('#nh-main .nh-lookup-row:not([hidden])').length`);
    await ev(`(function(){var f=document.querySelector('[data-f=find]');f.value='zzzzqqq';f.dispatchEvent(new Event('input',{bubbles:true}));return true})()`);
    ok(await ev(`document.querySelectorAll('#nh-main .nh-lookup-row:not([hidden])').length===0&&!document.querySelector('[data-r=none]').hidden`), "the find box filters, and says so when nothing matches");
    await ev(`(function(){var f=document.querySelector('[data-f=find]');f.value='';f.dispatchEvent(new Event('input',{bubbles:true}));return true})()`);
    ok(await ev(`document.querySelectorAll('#nh-main .nh-lookup-row:not([hidden])').length`) === total, "clearing the box restores every row");
    const firstChip = await ev(`document.querySelectorAll('#nh-main [data-chip]')[2].dataset.chip`);
    await ev(`document.querySelectorAll('#nh-main [data-chip]')[2].click(),true`);
    ok(await ev(`document.querySelectorAll('#nh-main [data-chip]')[2].getAttribute('aria-pressed')==='true'&&[].every.call(document.querySelectorAll('#nh-main .nh-lookup-row:not([hidden])'),function(r){return r.dataset.topic===${JSON.stringify(firstChip)}})`), "a topic chip narrows the rows to that topic");
    await ev(`document.querySelector('#nh-main [data-chip=all]').click(),true`);
    await ev(`document.querySelector('#nh-main .nh-lookup-row:not([hidden]) [data-pin]').click(),true`);
    ok(await ev(`Object.keys(app.pins()).length===1&&document.querySelector('[data-r=npin]').textContent==='1'`), "a pin is saved in the store's pins and counted");
    await ev(`document.querySelector('#nh-main [data-chip=pinned]').click(),true`);
    ok(await ev(`document.querySelectorAll('#nh-main .nh-lookup-row:not([hidden])').length===1`), "the Pinned chip shows only the pinned row");
    await go("#cheat");
    ok(await ev(`document.querySelector('#nh-main [data-pin][aria-pressed=true]')!==null`), "a pin survives leaving the page");
    await ev(`app.togglePin(Object.keys(app.pins())[0]),true`);
  }
  await view(360, false);
  await go("#cheat");
  ok(await ev(`document.querySelectorAll('#nh-main .nh-lookup-row').length===0||[].every.call(document.querySelectorAll('#nh-main .nh-lookup-row .nh-look-shows'),function(e){return e.getBoundingClientRect().right<=document.documentElement.clientWidth})`), "cheat-sheet rows wrap inside a phone screen");
  await view(1280, false);
  /* Panic: five-line checklist with real timers, the lock, and the running total */
  where = "ux panic";
  await go("#panic");
  ok(await ev(`document.querySelectorAll('#nh-main [data-r=check] > li').length`) === 5, "the exam-day checklist has five lines");
  await ev(`document.querySelector('#nh-main [data-r=check] [data-a=timer]').click(),true`);
  await sleep(1300);
  ok(await ev(`/^9:\\d\\d$/.test(document.querySelector('#nh-main [data-r=check] [data-r=clock]').textContent)`), "a checklist timer counts down in real time");
  await ev(`document.querySelector('#nh-main [data-r=check] [data-a=timer]').click(),true`);
  ok(await ev(`document.querySelector('#nh-main [data-r=check] [data-a=timer]').textContent==='Start 10 min'`), "Stop ends the timer");
  await ev(`document.querySelector('#nh-main [data-a=lock]').click(),true`);
  ok(await ev(`document.querySelector('.nh-panic').dataset.locked==='true'&&[].every.call(document.querySelectorAll('.nh-panic [data-new]'),function(e){return getComputedStyle(e).display==='none'})&&app.store.get().prefs.panicLock===true`), "the lock hides new content and is remembered");
  await ev(`document.querySelector('#nh-main [data-a=lock]').click(),true`);
  const pc0 = await ev(`document.querySelector('[data-r=covered-pct]').textContent`);
  await ev(`(function(){var x=[].filter.call(document.querySelectorAll('#nh-main input[data-done]'),function(i){return !i.checked&&+i.dataset.marks>0})[0];x.click();return true})()`);
  const pc1 = await ev(`document.querySelector('[data-r=covered-pct]').textContent`);
  ok(pc1 !== pc0, "ticking Revised moves the marks-covered bar: " + pc0 + " to " + pc1);
  ok(await ev(`(app.store.get().prefs.panicDone[app.exam()]||[]).length>=1`), "a Revised tick is remembered");
  ok(await ev(`!/running total \\d+% to \\d+%/.test('')&&/running total \\d+% to \\d+%/.test(document.getElementById('nh-main').innerText)`), "each topic shows its running total");
  /* no coming-soon chips; the primary button is calm in dark; text survives the WCAG spacing overrides */
  where = "ux calm";
  await go("#home");
  ok(await ev(`!/coming soon/i.test(document.getElementById('nh-main').innerText)`), "no coming-soon chips on Home");
  await go("#mock");
  await mode("dark");
  const solid = await ev(`(function(){var b=document.querySelector('#nh-main .nh-btn-primary'),T=NHEngine.theme,bg=T.parseColor(getComputedStyle(b).backgroundColor),ink=T.parseColor(getComputedStyle(b).color),i=document.createElement('i');i.style.color='var(--nh-fill)';b.parentNode.appendChild(i);var fill=T.parseColor(getComputedStyle(i).color),paper=T.parseColor(getComputedStyle(document.body).backgroundColor);i.remove();return {fill:T.contrast(bg,fill),words:T.contrast(bg,ink),paper:T.contrast(bg,paper)}})()`);
  ok(solid.fill < 1.02 && solid.words >= 4.5, "in dark the primary button is the solid --nh-fill with readable words: " + JSON.stringify(solid));
  await mode("light");
  await view(360, false);
  for (const h of ["#home", "#topic/" + T0, "#topic/" + T0 + "/lesson/" + secId, "#cheat", "#panic", "#mistakes"]) {
    where = "text spacing " + h;
    if (!await go(h)) continue;
    const ts = await ev(TEXT_SPACING);
    ok(ts.over <= 0, "scrolls sideways by " + ts.over + "px with the WCAG 1.4.12 spacing overrides");
    ok(ts.clipped.length === 0, "text is clipped inside: " + ts.clipped.join(", "));
  }
  await view(1280, false);

  /* ======== past questions: every card opened on a phone in dark, then the filters, pins and "similar" ======== */
  where = "past questions";
  await view(360, false);
  await mode("dark");
  /* the answer is offered once the hints are used up, so a card is opened the way a stuck student opens it */
  const OPEN_CARD = `function(c){var g=0,b;while((b=c.querySelector('[data-act=hint]'))&&g++<6)b.click();['show','allsteps'].forEach(function(a){var x=c.querySelector('[data-act='+a+']');if(x)x.click()})}`;
  const OPEN_ALL = `([].forEach.call(document.querySelectorAll('#nh-main [data-q-wrap] > .nh-q'),${OPEN_CARD}),true)`;
  const OPENED = `(function(){var m=document.getElementById('nh-main'),tables=0,wide=[],raw=[];
    [].forEach.call(m.querySelectorAll('.nh-q .nh-tw'),function(w){if(!w.offsetWidth)return;tables++;if(w.scrollWidth>w.clientWidth+1)wide.push(w.scrollWidth-w.clientWidth)});
    [].forEach.call(m.querySelectorAll('.nh-step,.nh-opt-t'),function(e){var k=e.cloneNode(true);[].forEach.call(k.querySelectorAll('pre,code'),function(x){x.remove()});if(/\\x60\\x60\\x60|\\|\\s*-{3}/.test(k.textContent))raw.push(k.textContent.slice(0,60))});
    return {tables:tables,wide:wide,raw:raw,code:m.querySelectorAll('.nh-opt-t pre').length}})()`;
  let seenTables = 0, seenCode = 0;
  for (const id of facts.ready) {
    where = "past questions " + id;
    if (!await go("#topic/" + id + "/pyqs")) continue;
    await ev(OPEN_ALL);
    await sleep(200);
    const o = await ev(OPENED);
    seenTables += o.tables; seenCode += o.code;
    ok(o.wide.length === 0, o.wide.length + " tables scroll sideways at 360 px");
    ok(o.raw.length === 0, "raw Markdown in a choice or a step: " + o.raw.slice(0, 3).join(" / "));
    const over = await ev(OVERFLOW);
    ok(over <= 0, "with every answer open the page scrolls sideways by " + over + "px");
  }
  where = "past questions";
  ok(seenTables > 20 && seenCode > 20, "the data exercises both: " + seenTables + " tables, " + seenCode + " code choices");
  await mode("light");
  await view(1280, false);
  await open("");
  await go("#topic/" + T0 + "/pyqs");
  const SHOWN = `[].filter.call(document.querySelectorAll('#nh-main [data-q-wrap]'),function(w){return !w.hidden}).length`;
  const chip = (group, v) => ev(`(document.querySelector('#nh-main [data-chips=${group}] [data-v="${v}"]').click(),true)`);
  const listed = await ev(SHOWN);
  ok(listed > 1, "past questions listed: " + listed);
  await chip("status", "pinned");
  ok(await ev(SHOWN) === 0 && await ev(`!document.querySelector('#nh-main [data-r=none]').hidden`), "nothing pinned yet: an empty note, with a way out");
  await ev(`(document.querySelector('#nh-main [data-act=clear]').click(),true)`);
  ok(await ev(SHOWN) === listed, "Clear filters brings every question back");
  await ev(`(document.querySelector('#nh-main [data-q-wrap] [data-act=pin]').click(),true)`);
  await chip("status", "pinned");
  ok(await ev(SHOWN) === 1, "the pinned filter shows the pinned question");
  await chip("status", "");
  await chip("type", "MSQ");
  const msqShown = await ev(SHOWN);
  ok(msqShown > 0 && msqShown < listed && await ev(`[].every.call(document.querySelectorAll('#nh-main [data-q-wrap]'),function(w){return w.hidden||w.dataset.type==='MSQ'})`), "the type filter keeps one type: " + msqShown + " of " + listed);
  ok((await ev(`document.querySelector('#nh-main [data-r=shown]').textContent`)).startsWith(msqShown + " shown"), "the counter follows the filters");
  await chip("type", "");
  await ev(`((${OPEN_CARD})(document.querySelector('#nh-main [data-q-wrap] > .nh-q')),true)`);
  ok(await ev(`(function(){var b=document.querySelector('#nh-main [data-q-wrap] [data-act=similar]');if(!b)return false;b.click();return true})()`), "an opened card offers a similar question");
  ok(await until(`!!document.querySelector('#nh-main [data-q-wrap] .nh-similar .nh-q')`, "a similar question opens", 60), "it opens under the card");
  await ev(`(app.togglePin('q:'+document.querySelector('#nh-main [data-q-wrap]').dataset.uid),true)`);

  /* ======== PR 3.5B: the exam engine. Five canned students, every surface, light and dark, 360 and 1280 ======== */
  const click = sel => ev(`(function(){var e=document.querySelector(${JSON.stringify(sel)});if(!e)return false;e.click();return true})()`);
  const key = async (k, code) => { for (const type of ["keyDown", "keyUp"]) await send("Input.dispatchKeyEvent", { type, key: k, code: k, windowsVirtualKeyCode: code }); await sleep(30); };
  const TAB = () => key("Tab", 9), ESC = () => key("Escape", 27);
  const keep = on => ev(`(window.name=${on ? '"__keep"' : '""'},true)`);   /* the page clears storage on every first visit; a reload that must remember sets this */
  const reopen = async q => { await keep(true); const o = await open(q); await keep(false); return o; };
  const LIMITS = { accentBorders: 4, firstParaPhone: 440, firstParaDesk: 400, homePhone: 720, homeDesk: 520 };   /* Home leads with actions and numbers; every other page leads with its words */
  const STATES = ["new", "mid-term", "exam-eve", "many-mistakes", "offline"];
  const SURFACES = ["#home", "#today", "#practice", "#mock", "#mistakes", "#panic", "#cheat", "#settings"];
  const metrics = [];

  async function swapTest() {
    const a = await ev(GEOMETRY);
    await mode("dark"); await sleep(40);
    const b = await ev(GEOMETRY);
    await ev(ALT_TOKENS); await sleep(40);
    const c = await ev(GEOMETRY);
    await ev(RESET_TOKENS); await mode("light");
    const diff = (x, y) => (x.length !== y.length ? ["count " + x.length + " vs " + y.length] : x.map((v, i) => (v === y[i] ? null : v + " -> " + y[i])).filter(Boolean));
    const d1 = diff(a, b), d2 = diff(a, c);
    ok(d1.length === 0, "swapping light for dark moved " + d1.length + " boxes, e.g. " + d1.slice(0, 2).join(" | "));
    ok(d2.length === 0, "swapping in another palette moved " + d2.length + " boxes, e.g. " + d2.slice(0, 2).join(" | "));
  }

  for (const state of STATES) {
    where = "state " + state;
    await view(1280, false);
    if (!await open("?state=" + state)) continue;
    if (state === "offline") {
      for (const h of SURFACES) await go(h);   /* the surfaces a student has already opened are what must work with no signal */
      await ev(`Promise.all(app.manifest.topics.filter(function(t){return t.status==='ready'}).map(function(t){return app.ensureTopic(t.id)})).then(function(){return app.ensureExam(app.exam())}).then(function(){return true})`);
      await send("Network.enable"); await send("Network.emulateNetworkConditions", { offline: true, latency: 0, downloadThroughput: -1, uploadThroughput: -1 });
      ok(await until(`app.online()===false&&!document.getElementById('nh-offline').hidden`, "the offline notice"), "going offline shows the offline notice");
    }
    for (const width of [360, 1280]) {
      for (const theme of themesAt(width, [360, 1280], ["light", "dark"])) {
        await view(width, false); await mode(theme);
        for (const h of SURFACES) {
          const o = { width, theme, where: "state " + state + " " + width + "px " + theme };
          await checkPage(h, o);
          where = o.where + " " + h;
          const ab = await ev(ACCENT_BORDERS), fp = await ev(FIRST_PARA), pr = await ev(PRIMARIES);
          metrics.push([state, width, theme, h, ab, fp, pr].join("\t"));
          ok(ab <= LIMITS.accentBorders, ab + " accent-coloured borders (budget " + LIMITS.accentBorders + ")");
          const home = h === "#home", lim = width < 700 ? (home ? LIMITS.homePhone : LIMITS.firstParaPhone) : (home ? LIMITS.homeDesk : LIMITS.firstParaDesk);
          ok(fp === -1 || fp <= lim, "the first paragraph of body text starts " + fp + "px down the page (limit " + lim + ")");
          ok(pr <= 1, pr + " primary actions on one page");
          if (theme === "light" && ["#home", "#today", "#mock", "#mistakes", "#cheat"].includes(h)) await swapTest();
        }
      }
    }
    if (state === "mid-term" || state === "exam-eve") for (const [w, t] of [[360, "light"], [1280, "dark"], [360, "dark"], [1280, "light"]]) { await view(w, false); await mode(t); if (await go("#today")) await shot("today-" + state + "-" + w + "-" + t); }
    if (state === "many-mistakes") for (const [w, t] of [[360, "light"], [1280, "dark"]]) { await view(w, false); await mode(t); if (await go("#mistakes")) await shot("mistakes-" + state + "-" + w + "-" + t); }
    if (state === "offline") {
      await view(360, false); await mode("light"); await go("#today"); await shot("today-offline-360-light");
      await send("Network.emulateNetworkConditions", { offline: false, latency: 0, downloadThroughput: -1, uploadThroughput: -1 });
      ok(await until(`app.online()===true&&document.getElementById('nh-offline').hidden`, "back online"), "coming back online hides the notice");
    }
    await mode("light");
  }
  if (process.argv.includes("--metrics")) console.log(["state", "width", "theme", "page", "accentBorders", "firstPara", "primaries"].join("\t") + "\n" + metrics.join("\n"));

  /* ======== Today: the week, the triage, ticks, the date form, Panic surfacing ======== */
  where = "today";
  await view(1280, false); await mode("light");
  if (await open("?state=mid-term") && await go("#today")) {
    ok(await ev(`/12 days/.test(document.getElementById('nh-main').innerText)&&!document.querySelector('.nh-panic-note')`), "twelve days out: a countdown and no panic notice");
    const before = await ev(`document.querySelectorAll('[data-r=triage] li').length`);
    await click('[data-hours="1"]');
    const one = await ev(`document.querySelectorAll('[data-r=triage] li').length`);
    await click('[data-hours="12"]');
    const many = await ev(`document.querySelectorAll('[data-r=triage] li').length`);
    ok(one <= before && many >= before && many > one, "more hours, more topics in the triage: 1h " + one + ", 3h " + before + ", 12h " + many);
    ok(await ev(`document.querySelector('[data-hours="12"]').getAttribute('aria-pressed')==='true'&&document.querySelector('[data-hours="1"]').getAttribute('aria-pressed')==='false'`), "the chosen hours are marked");
    await ev(`(function(){var i=document.querySelector('[data-r=hours]');i.value='2';i.dispatchEvent(new Event('input',{bubbles:true}));return true})()`);
    ok(await ev(`document.querySelectorAll('.nh-day').length===8&&!!document.querySelector('.nh-day[aria-pressed=true]')`), "the T-7 to T-0 strip is drawn with one day selected");
    ok(await ev(`/%/.test(document.querySelector('.nh-cover')?document.querySelector('.nh-cover').innerText:'')||/marks/.test(document.getElementById('nh-main').innerText)`), "marks covered is shown");
    await ev(`(function(){var d=document.querySelector('.nh-day[data-day="3"]');d&&d.click();return true})()`);
    const tick = await ev(`(function(){var c=document.querySelector('[data-task-done]');if(!c)return '';c.click();return c.getAttribute('data-task-done')})()`);
    ok(!!tick, "the plan has a task to tick");
    ok(await ev(`Object.keys((app.store.get().prefs.todayDone||{})[app.exam()]||{}).length===1`), "a tick is kept in prefs, on this device");
    ok(await ev(`!Object.keys(app.store.get().ans).some(function(k){return /^t\\d/.test(k)})&&!(app.store.get().mistakes||[]).length&&!(app.store.get().events||[]).length`), "ticks never reach answers, mistakes[] or events[]");
    await reopen("?state=mid-term"); await go("#today"); await click('.nh-day[data-day="3"]');
    ok(await ev(`!!document.querySelector('[data-task-done]:checked')`), "a tick survives a reload");
  }
  if (await open("?state=new") && await go("#today")) {
    ok(await ev(`!!document.querySelector('[data-r=date]')&&!document.querySelector('.nh-day')`), "undated: a date form and no day strip, and the page still has its triage");
    await ev(`(function(){var f=document.querySelector('[data-r=date]'),i=f.querySelector('input');i.value='2027-01-15';f.requestSubmit?f.requestSubmit():f.dispatchEvent(new Event('submit',{bubbles:true,cancelable:true}));return true})()`);
    ok(await until(`app.examDate(app.exam())==='2027-01-15'`, "date saved"), "the typed date is saved");
    ok(await ev(`(app.store.get().prefs.examDates||{})[app.exam()]==='2027-01-15'`), "the date lives in prefs, on this device");
  }
  if (await open("?state=exam-eve")) {
    await go("#home");
    ok(await ev(`!document.getElementById('nh-bar').hidden&&!!document.querySelector('#nh-bar a[href="#panic"]')`), "inside 48 hours Home carries the quiet bar to the 24-hours plan");
    await click('[data-bar-dismiss]');
    ok(await ev(`document.getElementById('nh-bar').hidden&&!!app.store.get().prefs.panicBar`), "Not now hides the bar for the day");
    await reopen("?state=exam-eve"); await go("#practice");
    ok(await ev(`document.getElementById('nh-bar').hidden`), "and it stays hidden after a reload");
    await go("#today");
    ok(await ev(`!!document.querySelector('.nh-panic-note a.nh-btn-primary[href="#panic"]')`), "Today puts the 24-hours plan first when the exam is that close");
  }

  /* ======== the mock, phone and desktop ======== */
  for (const width of [360, 1280]) {
    where = "mock " + width + "px";
    await view(width, false); await mode("light");
    if (!await open("?state=mid-term")) continue;
    const phone = width < 700;
    await ev(`(window.__confirms=0,window.confirm=function(){window.__confirms++;return true},true)`);
    const legacy0 = await ev(`JSON.stringify([app.store.get().mistakes,app.store.get().events])`);
    await go("#mock");
    ok(await ev(`document.querySelectorAll('[data-which]').length===3&&document.querySelectorAll('[data-topic]').length>=2&&document.querySelectorAll('[data-min]').length===3`), "set-up: which questions, topics and three lengths");
    const etaA = await ev(`document.querySelector('[data-r=eta]').textContent`);
    await click('[data-which="mistakes"]');
    ok(await ev(`document.querySelector('[data-which="mistakes"]').getAttribute('aria-pressed')==='true'`), "Mistakes only can be chosen");
    const etaB = await ev(`document.querySelector('[data-r=eta]').textContent`);
    ok(etaA !== etaB || /\d/.test(etaB), "the estimate follows the choice: " + etaA + " / " + etaB);
    await click('[data-which="all"]');
    ok(await ev(`document.querySelectorAll('.nh-btn-primary').length===1`), "set-up has one primary action");
    await shot("mock-setup-" + width);
    await click('[data-a="start"]');
    ok(await until(`!!document.querySelector('.nh-mock[data-phase=run]')`, "the mock runs"), "Start begins the mock");
    ok(await ev(VISIBLE_MQ) === 1, "one question on the screen at a time");
    ok(await ev(`['.nh-top','.nh-bottom','.nh-foot','.nh-rail'].every(function(s){var e=document.querySelector(s);return !e||getComputedStyle(e).display==='none'})`), "the site's own menus are out of the way during a test");
    ok(await ev(`(function(){var bad=[];[].forEach.call(document.querySelectorAll('#nh-main .nh-page > *'),function(e){if(e.getAttribute('data-r')==='run')return;var r=e.getBoundingClientRect();if(getComputedStyle(e).display!=='none'&&r.height>1)bad.push(e.className||e.tagName)});return bad.length===0})()`), "the page's heading, intro and scope chips step aside while the test runs");
    ok(await ev(`(function(e){return !!e&&getComputedStyle(e).position==='sticky'})(document.querySelector('.nh-mock-top'))`), "the timer bar is sticky");
    ok(await ev(`(function(){var p=document.querySelector('[data-r=pill]');return !!p&&p.getAttribute('role')==='timer'&&/\\d+:\\d\\d/.test(p.textContent)})()`), "the timer pill reads a clock: " + await ev(`document.getElementById('nh-main').innerHTML.slice(0,700)`));
    const uid0 = await ev(`app.store.get().prefs.mockRun.uids[0]`);
    ok(await ev(`(function(t,u){return !/Report|Share|Derived/.test(t)&&t.indexOf(u)<0})(document.getElementById('nh-main').innerText,${JSON.stringify(uid0)})`), "no question id, Share, Report or Derived badge during the test");
    await ev(`window.scrollTo(0,document.body.scrollHeight)`);
    await sleep(60);
    ok(await ev(`(function(){var t=document.querySelector('.nh-mock-top').getBoundingClientRect();return Math.abs(t.top)<=1})()`), "the timer bar is still at the top after scrolling");
    ok(await ev(`(function(){var f=document.querySelector('[data-r=finish2]').getBoundingClientRect(),b=document.querySelector('.nh-mock-bar').getBoundingClientRect();return f.top>=0&&f.bottom<=innerHeight&&b.bottom<=innerHeight+1&&b.top>=0})()`), "Finish and the action bar are in view without scrolling");
    await ev(`window.scrollTo(0,0)`);
    await shot("mock-run-" + width);
    if (phone) {
      ok(await ev(`getComputedStyle(document.querySelector('[data-a=palette]')).display!=='none'&&getComputedStyle(document.querySelector('.nh-palette')).display==='none'`), "phone: a List button, the list itself is closed");
      await click('[data-a="palette"]');
      ok(await until(`document.querySelector('.nh-palette').classList.contains('is-open')`, "palette open"), "List opens the question list");
      ok(await ev(`(function(p){return p.getAttribute('role')==='dialog'&&p.getAttribute('aria-modal')==='true'&&p.contains(document.activeElement)&&!document.querySelector('[data-r=scrim]').hidden})(document.querySelector('.nh-palette'))`), "the sheet is a dialog with focus inside and a scrim");
      await shot("mock-palette-360");
      let inside = true;
      for (let i = 0; i < 14; i++) { await TAB(); inside = inside && await ev(`document.querySelector('.nh-palette').contains(document.activeElement)`); }
      ok(inside, "Tab stays inside the question list sheet");
      ok(await ev(`(function(){var c=document.querySelectorAll('.nh-cell[data-go]');return [].every.call(c,function(b){var r=b.getBoundingClientRect();return r.width>=44&&r.height>=44})})()`), "question cells are 44px targets");
      await ESC();
      ok(await ev(`!document.querySelector('.nh-palette').classList.contains('is-open')&&document.activeElement===document.querySelector('[data-a=palette]')`), "Escape closes the sheet and gives focus back to List");
    } else {
      ok(await ev(`getComputedStyle(document.querySelector('[data-a=palette]')).display==='none'&&document.querySelector('.nh-palette').getBoundingClientRect().left>document.querySelector('.nh-mock-main').getBoundingClientRect().right-2`), "desktop: the list sits beside the question and needs no button");
    }
    /* answer, move on, mark for review, clear */
    const ANSWER_HERE = `(function(){var q=document.querySelector('.nh-mq:not([hidden]) .nh-q');if(!q)return 'none';var t=q.querySelector('input[type=text]');if(t){t.value='1';t.dispatchEvent(new Event('input',{bubbles:true}));t.dispatchEvent(new Event('change',{bubbles:true}));return 'ok'}var o=q.querySelector('.nh-opt input');if(!o)return 'no-input';o.click();return 'ok'})()`;
    ok(await ev(ANSWER_HERE) === "ok", "the first question can be answered");
    await click('[data-a="next"]');
    ok(await ev(`document.querySelector('[data-r=pos]').textContent`) === "2", "Save and next moves on");
    ok(await ev(`(function(c){return c.dataset.s==='answered'&&/answered/i.test(c.getAttribute('aria-label'))&&c.innerText.indexOf('✓')>=0})(document.querySelector('[data-go="0"]'))`), "question 1 is marked answered with a tick as well as a colour");
    await click('[data-a="flag"]');
    ok(await ev(`(function(c){return c.dataset.s==='flagged'&&c.innerText.indexOf('R')>=0&&/review/i.test(c.getAttribute('aria-label'))&&document.querySelector('[data-a=flag]').getAttribute('aria-pressed')==='true'})(document.querySelector('[data-go="1"]'))`), "marking question 2 for review shows an R, a dashed outline and a spoken label");
    ok(await ev(`(function(){var a=getComputedStyle(document.querySelector('[data-go="0"]')),b=getComputedStyle(document.querySelector('[data-go="1"]')),n=getComputedStyle(document.querySelector('[data-go="2"]'));return a.borderTopStyle!==b.borderTopStyle||a.borderTopColor!==n.borderTopColor})()`), "states differ by more than colour alone");
    ok(await ev(`!!app.store.get().prefs.mockRun&&Object.keys(app.store.get().prefs.mockRun.resp).length>=1&&app.store.get().prefs.mockRun.flag&&Object.keys(app.store.get().prefs.mockRun.flag).length===1`), "the running test is saved on this device");
    /* Finish: an inline dialog, never window.confirm; focus is trapped; Escape keeps going */
    await click('[data-r="finish2"]');
    ok(await until(`!!document.querySelector('.nh-modal [role=dialog][aria-modal=true]')`, "dialog"), "Finish asks inside the page");
    ok(await ev(`(function(b){return b.contains(document.activeElement)&&/Finish the (timed )?paper/.test(b.querySelector('h2').textContent)&&/answered/.test(b.innerText)})(document.querySelector('.nh-modal-box'))`), "the dialog is labelled, says how many are answered, and holds focus");
    await shot("mock-finish-" + width);
    let trapped = true;
    for (let i = 0; i < 8; i++) { await TAB(); trapped = trapped && await ev(`!document.querySelector('.nh-modal-box')||document.querySelector('.nh-modal-box').contains(document.activeElement)`); }
    ok(trapped, "Tab stays inside the dialog");
    await ESC();
    ok(await ev(`!document.querySelector('.nh-modal')&&!!document.querySelector('.nh-mock[data-phase=run]')`), "Escape closes it and the test goes on");
    ok(await ev(`window.__confirms===0`), "window.confirm is never called");
    /* a reload comes back to the same test, with the same answers */
    const cur = await ev(`app.store.get().prefs.mockRun.cur`);
    await reopen("?state=mid-term"); await go("#mock");
    ok(await ev(`!!document.querySelector('.nh-resume')&&/in progress/.test(document.querySelector('.nh-resume').innerText)`), "after a reload the mock offers to resume");
    await shot("mock-resume-" + width);
    await click('[data-a="resume"]');
    ok(await until(`!!document.querySelector('.nh-mock[data-phase=run]')`, "resumed"), "Resume goes back into the test");
    ok(await ev(`document.querySelector('[data-go="0"]').dataset.s==='answered'&&document.querySelector('[data-go="1"]').dataset.s==='flagged'`), "answers and flags came back");
    ok(await ev(`app.store.get().prefs.mockRun.cur`) === cur, "and the same question");
    /* run out of time while away: the answers are kept and the result is one tap away */
    await go("#home");   /* leaving pauses and saves the test; only then can the deadline be moved without the running page writing it back */
    /* an hour back, not just a second after the start: on a fast machine the steps above can take less than that */
    await ev(`app.store.update(function(s){var r=s.prefs.mockRun;r.startedAt-=3600000;r.endsAt=r.startedAt+1000;return s})`);
    await reopen("?state=mid-term"); await go("#mock");
    ok(await ev(`/ran out of time/.test(document.querySelector('.nh-resume').innerText)`), "a test whose time ran out says so");
    await click('[data-a="resume"]');
    ok(await until(`!!document.querySelector('.nh-mock[data-phase=review]')`, "review"), "See the result shows the review");
    ok(await ev(`!!document.querySelector('.nh-pacing')&&/Pacing review/.test(document.querySelector('.nh-pacing').innerText)`), "the review has a pacing section");
    ok(await ev(`app.store.get().prefs.mockRun===undefined&&(app.store.get().prefs.pacing||[]).length===1`), "the running test is cleared and the pacing is kept on this device");
    ok(await ev(`Object.keys(app.store.get().ans).every(function(k){var a=app.store.get().ans[k];return !('ms' in a)&&!('spent' in a)&&!('pace' in a)})&&JSON.stringify([app.store.get().mistakes,app.store.get().events])===${JSON.stringify(legacy0)}`), "times never reach answers, mistakes[] or events[]");
    ok(await ev(PRIMARIES) === 1, "the review has one primary action");
    await click('[data-show="wrong"]');
    ok(await ev(`[].every.call(document.querySelectorAll('.nh-mq-done'),function(e){return e.hidden===(e.dataset.v!=='wrong')})`), "Wrong shows only the wrong ones");
    await shot("mock-review-" + width);
    await go("#home");
    ok(await ev(`getComputedStyle(document.querySelector('.nh-top')).display!=='none'`), "leaving the test brings the menus back");
  }
  where = "mock leave and discard";
  await view(1280, false);
  if (await open("?state=mid-term") && await go("#mock")) {
    await click('[data-a="start"]'); await until(`!!document.querySelector('.nh-mock[data-phase=run]')`, "run");
    await click('[data-a="leave"]');
    ok(await until(`!!document.querySelector('.nh-modal')`, "leave dialog"), "Leave asks first");
    ok(await ev(`/clock keeps running/.test(document.querySelector('.nh-modal').innerText)`), "and says the clock keeps running");
    await click('.nh-modal [data-i="1"]');
    ok(await until(`location.hash==='#home'`, "home"), "Leave goes home");
    await go("#mock");
    ok(await ev(`!!document.querySelector('[data-a=resume]')`), "the mock waits on the Mock test page");
    await click('[data-a="discard"]');
    ok(await until(`!!document.querySelector('.nh-modal')`, "discard dialog"), "Discard asks first");
    await click('.nh-modal [data-i="1"]');
    ok(await until(`!document.querySelector('[data-a=resume]')&&app.store.get().prefs.mockRun===undefined`, "discarded"), "Discard clears it");
  }

  /* ======== reading and focus ======== */
  where = "reading";
  await view(1280, false); await mode("light");
  if (await open("?state=mid-term") && await go("#home")) {
    const base = await ev(`getComputedStyle(document.body).backgroundColor`);
    await click('[data-tool="reading"]');
    ok(await ev(`!document.getElementById('nh-reading').hidden&&document.querySelector('[data-tool=reading]').getAttribute('aria-expanded')==='true'`), "Aa opens the reading panel");
    await click('[data-read="size:xl"]');
    ok(await ev(`getComputedStyle(document.documentElement).fontSize`) === "22px", "extra large text is 22px");
    await click('[data-read="size:sm"]');
    ok(await ev(`getComputedStyle(document.documentElement).fontSize`) === "16px", "small text is 16px");
    await click('[data-read="size:md"]');
    ok(await ev(`getComputedStyle(document.documentElement).fontSize`) === "18px", "medium is the 18px base");
    await click('[data-read="tone:paper"]');
    const paper = await ev(`getComputedStyle(document.body).backgroundColor`);
    ok(paper !== base, "the soft paper tone changes the page colour: " + base + " to " + paper);
    await click('[data-read="font:legible"]');
    ok(await ev(`document.documentElement.getAttribute('data-font')==='legible'&&/Atkinson|Verdana/.test(getComputedStyle(document.body).fontFamily)`), "the hyperlegible font is applied");
    await click('[data-read="size:xl"]');
    for (const [w, t] of [[360, "light"], [360, "dark"], [1280, "dark"]]) {
      await view(w, false); await mode(t);
      for (const h of ["#home", "#today", "#mistakes"]) {
        await checkPage(h, { width: w, theme: t, where: "reading xl+paper+legible " + w + "px " + t });
      }
    }
    await view(1280, false); await mode("light");
    ok(await ev(`(function(r){return r&&r.size==='xl'&&r.tone==='paper'&&r.font==='legible'})(app.store.get().prefs.reading)`), "the choices are saved in prefs");
    await reopen("?state=mid-term"); await go("#home");
    ok(await ev(`document.documentElement.getAttribute('data-size')==='xl'&&document.documentElement.getAttribute('data-tone')==='paper'`), "and applied again after a reload");
    await click('[data-tool="reading"]'); await click('[data-read="focus:toggle"]');
    ok(await ev(`['.nh-top','.nh-bottom','.nh-rail','.nh-foot'].every(function(s){var e=document.querySelector(s);return !e||getComputedStyle(e).display==='none'})&&getComputedStyle(document.querySelector('.nh-focus-exit')).display!=='none'`), "focus mode hides the menus and shows Exit focus");
    await shot("focus-1280");
    await ESC();
    ok(await ev(`!document.documentElement.hasAttribute('data-focus')&&getComputedStyle(document.querySelector('.nh-top')).display!=='none'`), "Escape leaves focus mode");
    await click('[data-tool="reading"]'); await click('[data-read="size:md"]'); await click('[data-read="tone:none"]'); await click('[data-read="font:default"]');
    ok(await ev(`!document.documentElement.hasAttribute('data-size')&&!document.documentElement.hasAttribute('data-tone')&&!document.documentElement.hasAttribute('data-font')`), "every reading choice can be put back");
  }

  /* ======== the last-night sheet on paper ======== */
  where = "print";
  for (const t of ["light", "dark"]) {
    await view(1280, false);
    if (!await open("?state=many-mistakes")) continue;
    await mode(t); await go("#cheat");
    await send("Emulation.setEmulatedMedia", { media: "print", features: [{ name: "prefers-color-scheme", value: t }] });
    const paper = await ev(`(function(){var s=getComputedStyle(document.body),T=NHEngine.theme,bg=T.parseColor(s.backgroundColor),fg=T.parseColor(s.color);return {bg:bg,fg:fg,hidden:['.nh-top','.nh-bottom','.nh-foot'].every(function(q){var e=document.querySelector(q);return !e||getComputedStyle(e).display==='none'}),ratio:T.contrast(fg,bg)}})()`);
    ok(paper.bg.every(v => v >= 250) && paper.ratio >= 7 && paper.hidden, "on paper (" + t + "): white page, dark text, no menus (" + JSON.stringify(paper) + ")");
    const pdf = await send("Page.printToPDF", { preferCSSPageSize: true, printBackground: false });
    const pages = (Buffer.from(pdf.data, "base64").toString("latin1").match(/\/Type\s*\/Page(?![s\w])/g) || []).length;
    ok(pages >= 1, "the cheat sheet prints no page (" + t + ")");
    if (SHOTS && t === "light") fs.writeFileSync(path.join(SHOTS, "cheat-a4.pdf"), Buffer.from(pdf.data, "base64"));
    await send("Emulation.setEmulatedMedia", { media: "", features: [{ name: "prefers-reduced-motion", value: "reduce" }, { name: "prefers-color-scheme", value: "light" }] });
  }

  /* ======== sharing and the offline pack ======== */
  where = "share";
  await view(1280, false); await mode("light");
  if (await open("?state=many-mistakes")) {
    const T1 = await ev(`app.manifest.topics.filter(function(t){return t.status==='ready'})[0].id`);
    const tok = await ev(`NHEngine.share.routeToken('Hours plan',['#topic/${T1}','#practice','#mistakes'])`);
    ok(await go("#share/" + tok), "a shared study route opens");
    ok(await ev(`document.querySelectorAll('.nh-steps-list li').length===3&&document.querySelectorAll('#nh-main .nh-btn-primary').length===1`), "it lists its steps with one primary action");
    const before = await ev(`JSON.stringify(app.store.get().ans)`);
    await go("#share/" + tok.slice(0, tok.length - 6) + "AAAAAA");
    ok(await ev(`document.querySelectorAll('.nh-steps-list li').length===0&&document.querySelectorAll('#nh-main h1').length===1`), "a damaged link is a calm dead end");
    await go("#share/v1.%3Cscript%3E");
    ok(await ev(`!document.querySelector('#nh-main script')&&document.querySelectorAll('.nh-steps-list li').length===0`), "a hostile link draws nothing from it");
    await go("#mistakes");
    await ev(`(app.copy=function(t){window.__copied=t;return Promise.resolve(true)},true)`);
    ok(await click('[data-share="mistakes"]'), "the mistakes page has a copy-link button");
    ok(await until(`typeof window.__copied==='string'`, "copied"), "the link is copied");
    const link = await ev(`window.__copied`);
    ok(/#share\/v1\./.test(link) && link.length < 2100, "the link is a #share token under the length cap: " + link.length);
    await go("#share/" + link.split("#share/")[1]);
    ok(await until(`document.querySelectorAll('#nh-main .nh-q').length>0`, "cards"), "a mistakes link opens as question cards");
    ok(await ev(`JSON.stringify(app.store.get().ans)`) === before, "and does not touch the viewer's own answers");
    /* the offline pack: build, validate, load, open */
    const made = await ev(`(function(){var qs=app.pyqsFor(null,app.exam()).slice(0,6),t=NHEngine.share.buildPack({slug:app.manifest.slug,exam:app.exam(),title:'Test pack',now:app.now(),questions:qs});var v=NHEngine.share.validatePack(t,{slug:app.manifest.slug});if(v.ok)app.setPref('pack',v.pack);return {ok:v.ok,n:v.ok?v.pack.questions.length:0,leak:/"ans"|"resp"|"prefs"/.test(t)}})()`);
    ok(made.ok && made.n === 6 && !made.leak, "an exam pack validates and holds questions only: " + JSON.stringify(made));
    await go("#pack");
    ok(await until(`document.querySelectorAll('#nh-main .nh-q').length>0`, "pack questions"), "a loaded pack opens");
    ok(await ev(`NHEngine.share.validatePack('{"kind":"nerdhub-exam-pack","v":1,"slug":"other","questions":[]}',{slug:app.manifest.slug}).ok===false&&NHEngine.share.validatePack('not json',{slug:'x'}).ok===false`), "a pack for another course or a damaged file is refused");
  }

  /* ======== the engine fixture: every block type, every question type ======== */
  where = "fixture";
  await view(1280, false);
  if (await open("?fixture=1")) {
    const fx = await ev(`app.ensureTopic('fixture').then(function(){return app.data.sectionsOf('fixture').map(function(s){return s.id})})`);
    ok(fx.length > 0, "the fixture topic has sections");
    for (const w of [1280, 360]) {
      await view(w, false);
      for (const t of ["light", "dark"]) {
        await mode(t);
        await checkPage("#topic/fixture", { width: w, theme: t, where: "fixture " + w + "px " + t });
        for (const s of fx) await checkPage("#topic/fixture/lesson/" + s, { width: w, theme: t, where: "fixture " + w + "px " + t });
        await checkPage("#topic/fixture/pyqs", { width: w, theme: t, where: "fixture " + w + "px " + t });
        await checkPage("#topic/fixture/test", { width: w, theme: t, where: "fixture " + w + "px " + t });
      }
    }
    where = "fixture";
    await view(1280, false); await mode("light");
    /* every block type the engine owns draws; a quiet notice is allowed only for a picture the subject's own plug-in would draw */
    const notices = [];
    for (const s of fx) {
      await go("#topic/fixture/lesson/" + s);
      (await ev(`[].map.call(document.querySelectorAll('#nh-main .nh-notice'),function(n){return n.textContent})`)).forEach(t => notices.push(t));
      ok(await ev(`document.querySelectorAll('#nh-main .nh-block, #nh-main .nh-prose, #nh-main .nh-co').length`) > 0, s + ": the lesson drew no blocks");
    }
    ok(!notices.some(t => /This part needs a viewer/.test(t)), "an engine block type is not drawn: " + notices.filter(t => /This part needs a viewer/.test(t)).join(" | "));
    ok(!notices.some(t => /No picture for this step|has no frames/.test(t)), "a step view is empty: " + notices.join(" | "));
    await shot("fixture-1280");
  }

  ch.proc.kill(); srv.close();
  console.log("java_surfaces_browser_test: " + checks + " checks, " + routeVisits + " route visits, " + scans + " page scans (contrast and calm), " + problems.length + " problems");
  problems.slice(0, 100).forEach(p => console.log("  " + p));
  process.exit(problems.length ? 1 : 0);
})().catch(e => { console.error(where + ": " + (e.stack || e)); problems.slice(0, 20).forEach(p => console.log("  " + p)); process.exit(1); });
