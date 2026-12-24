#!/usr/bin/env node
/* The Subject Guide on all five subjects, in headless Chrome, served from the repo root as in production.
 * Layout (desktop and phone, light and dark), when it opens by itself, how it closes, that every control it
 * describes is really on that subject's screen, and that both quick-start buttons land on a real page.
 * Usage: node tests/subject_guide_test.js [--shots DIR] [--only mlt]   (Chrome or CHROME=/path; no npm packages) */
"use strict";
const http = require("http"), fs = require("fs"), path = require("path"), os = require("os"), { spawn } = require("child_process");
const ROOT = path.resolve(__dirname, "..");
const arg = name => process.argv.includes(name) ? process.argv[process.argv.indexOf(name) + 1] : null;
const SHOTS = arg("--shots"), ONLY = arg("--only");
const CHROME = process.env.CHROME || ["/Applications/Google Chrome.app/Contents/MacOS/Google Chrome", "/usr/bin/google-chrome", "/usr/bin/chromium", "/usr/bin/chromium-browser"].find(p => fs.existsSync(p));
const TYPES = { ".html": "text/html", ".js": "text/javascript", ".css": "text/css", ".svg": "image/svg+xml", ".png": "image/png", ".ico": "image/x-icon", ".woff2": "font/woff2", ".woff": "font/woff", ".ttf": "font/ttf", ".webmanifest": "application/manifest+json" };
const SUBJECTS = {
  pdsa: { topic: "#topic-divide-conquer", pyqs: "#topic-divide-conquer/pyqs", title: "Divide and Conquer" },
  mad1: { topic: "#topic/web-arch", pyqs: "#topic/web-arch/pyqs", title: "Web Architecture" },
  mlt: { topic: "#t-linear-regression", pyqs: "#t-linear-regression", title: "Linear regression" },
  mlf: { topic: "#topic/eigen-diagonalization", pyqs: "#topic/eigen-diagonalization/pyqs", title: "Eigenvalues" },
  java: { topic: "#topic/oop-dispatch", pyqs: "#topic/oop-dispatch/pyqs", title: "OOP" }
};
const SEEN = "nh_subject_guide_seen_v1";
const { pacer, themesAt } = require("./pace.js");
const sleep = ms => new Promise(r => setTimeout(r, ms));
const problems = [];
let checks = 0, where = "start";
const ok = (c, m) => { checks++; if (!c) { problems.push(where + ": " + m); console.log("FAIL " + where + ": " + m); } };

function serve() {
  return new Promise(res => {
    const srv = http.createServer((req, rsp) => {
      let u = decodeURIComponent(req.url.split("?")[0]);
      if (u.endsWith("/")) u += "index.html";
      const f = path.join(ROOT, u);
      if (!f.startsWith(ROOT + path.sep) || !fs.existsSync(f) || fs.statSync(f).isDirectory()) { rsp.writeHead(404); return rsp.end("not found"); }
      rsp.writeHead(200, { "Content-Type": TYPES[path.extname(f)] || "application/octet-stream", "Cache-Control": "no-cache" });
      fs.createReadStream(f).pipe(rsp);
    });
    srv.listen(0, "127.0.0.1", () => res(srv));
  });
}
function launch() {
  return new Promise((res, rej) => {
    const dir = fs.mkdtempSync(path.join(os.tmpdir(), "nerdhub-guide-"));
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
  const { targetId } = await cdp.send("Target.createTarget", { url: "about:blank" });
  const { sessionId: S } = await cdp.send("Target.attachToTarget", { targetId, flatten: true });
  const send = (m, p) => cdp.send(m, p, S);
  cdp.handlers.push(m => {
    if (m.sessionId !== S) return;
    const p = m.params || {};
    if (m.method === "Fetch.requestPaused") {
      /* nothing leaves the machine; the sites' optional sign-in is the only outside request, and its failure is ignored below */
      if (p.request.url.startsWith(ORIGIN) || /^(data|blob|about):/.test(p.request.url)) send("Fetch.continueRequest", { requestId: p.requestId }).catch(() => {});
      else send("Fetch.fulfillRequest", { requestId: p.requestId, responseCode: 204 }).catch(() => {});
    }
    if (m.method === "Runtime.exceptionThrown") ok(false, "page error " + (p.exceptionDetails.exception && p.exceptionDetails.exception.description || p.exceptionDetails.text));
    const outside = s => /gstatic|googleapis|firebase/i.test(s);
    if (m.method === "Runtime.consoleAPICalled" && (p.type === "error" || p.type === "assert")) { const t = p.args.map(a => a.value || a.description).join(" "); if (!outside(t)) ok(false, "console." + p.type + " " + t); }
    if (m.method === "Log.entryAdded" && p.entry.level === "error" && !outside(p.entry.text + " " + (p.entry.url || ""))) ok(false, "log error " + p.entry.text + " " + (p.entry.url || ""));
  });
  for (const d of ["Page.enable", "Runtime.enable", "Network.enable", "Log.enable"]) await send(d);
  await send("Network.setBypassServiceWorker", { bypass: true });
  await send("Fetch.enable", { patterns: [{ urlPattern: "*" }] });

  async function ev(expr) {
    const r = await send("Runtime.evaluate", { expression: expr, awaitPromise: true, returnByValue: true });
    if (r.exceptionDetails) throw new Error("eval failed: " + (r.exceptionDetails.exception && r.exceptionDetails.exception.description || r.exceptionDetails.text) + "\n  in: " + expr.slice(0, 200));
    return r.result.value;
  }
  async function until(expr, what) { for (let i = 0; i < 100; i++) { try { if (await ev(expr)) return true; } catch (e) {} await sleep(60); } ok(false, "timed out: " + what); return false; }
  const settle = pacer(ev);
  let n = 0;
  async function go(sub, hash = "", query = "") {
    const q = "?n=" + (++n) + query;
    await send("Page.navigate", { url: `${ORIGIN}/${sub}/${q}${hash}` });
    await until(`location.search.indexOf('n=${n}')>0&&document.readyState==='complete'&&!!document.querySelector('.nh-guide-btn')&&!!window.NH_GUIDE`, "load " + sub + " " + hash);
    await settle(250);
  }
  const view = (width, height) => send("Emulation.setDeviceMetricsOverride", { width, height, deviceScaleFactor: 1, mobile: width < 700 });
  async function key(k, code, vk) { for (const type of ["keyDown", "keyUp"]) await send("Input.dispatchKeyEvent", { type, key: k, code, windowsVirtualKeyCode: vk }); await settle(80); }
  async function clickAt(x, y) { for (const type of ["mousePressed", "mouseReleased"]) await send("Input.dispatchMouseEvent", { type, x, y, button: "left", clickCount: 1 }); await settle(120); }
  /* a real click on the first matching element that is on screen, so a covered or hidden button fails */
  async function click(selector) {
    const r = await ev(`(function(){var e=[].find.call(document.querySelectorAll(${JSON.stringify(selector)}),function(x){return x.getClientRects().length});if(!e)return null;e.scrollIntoView({block:'nearest'});var r=e.getBoundingClientRect(),x=r.left+r.width/2,y=r.top+r.height/2,t=document.elementFromPoint(x,y);return {x:x,y:y,hit:!!t&&(t===e||e.contains(t))}})()`);
    ok(r && r.hit, "cannot click " + selector);
    if (r) await clickAt(r.x, r.y);
  }
  const isOpen = () => ev("!!document.querySelector('.nh-guide-ov')");
  async function shot(name) { if (!SHOTS) return; fs.mkdirSync(SHOTS, { recursive: true }); const r = await send("Page.captureScreenshot", { format: "png" }); fs.writeFileSync(path.join(SHOTS, name + ".png"), Buffer.from(r.data, "base64")); }
  const spy = () => ev("(window.__ev=[],window.nhTrack=function(e,p){window.__ev.push([e,p])},true)");
  const events = () => ev("window.__ev.filter(function(x){return x[0]==='feature_used'&&x[1].feature==='subject_guide'}).map(function(x){return [x[1].subject,x[1].action,x[1].detail].join(':')})");

  const list = Object.keys(SUBJECTS).filter(s => !ONLY || s === ONLY);
  for (const sub of list) {
    const cfg = SUBJECTS[sub];
    /* the extra button must fit every top bar, at the awkward widths too */
    for (const width of [320, 360, 390, 820, 1025, 1181]) for (const hash of ["", cfg.topic]) {
      where = `${sub} ${width} bar ${hash}`;
      await view(width, 760); await go(sub, hash);
      ok(await ev("document.documentElement.scrollWidth<=document.documentElement.clientWidth"), "the page scrolls sideways, " + await ev("document.documentElement.scrollWidth"));
      ok(await ev("[].some.call(document.querySelectorAll('.nh-guide-btn'),function(b){var r=b.getBoundingClientRect();return r.width>=24&&r.left>=0&&r.right<=innerWidth})"), "no Guide button on screen");
    }
    for (const [width, height] of [[1280, 800], [375, 812]]) {
      await view(width, height);
      for (const theme of themesAt(width, [1280, 375], ["light", "dark"])) {
        where = `${sub} ${width} ${theme}`;
        await go(sub);
        await ev("(localStorage.clear(),true)");
        await go(sub);
        /* switch with the site's own theme button, as a reader would */
        if (await ev("document.documentElement.getAttribute('data-theme')") !== theme) await ev("(document.querySelector('#b-theme,#tb-theme,#btn-theme').click(),true)");
        ok(await ev("document.documentElement.getAttribute('data-theme')") === theme, "theme not set");
        await shot(`${sub}-${width}-${theme}-bar`);
        ok(await ev("document.documentElement.scrollWidth<=document.documentElement.clientWidth"), "the page scrolls sideways with the Guide button");
        await go(sub, "", "&guide=1");
        ok(await until("!!document.querySelector('.nh-guide-ov')", "?guide=1 opens"), "?guide=1");
        ok(await ev("document.documentElement.getAttribute('data-theme')") === theme, "theme lost on reload");
        for (const tab of ["study", "map", "share"]) {
          if (tab !== "study") await click(`.nh-guide-ov [data-tab=${tab}]`);
          const o = await ev(`(function(){var d=document.documentElement,box=document.querySelector('.nh-guide-box'),body=box.querySelector('.nh-guide-body'),foot=box.querySelector('.nh-guide-foot'),b=box.getBoundingClientRect(),f=foot.getBoundingClientRect();
            var wide=[].filter.call(box.querySelectorAll('*'),function(e){var r=e.getBoundingClientRect();return r.width&&(r.right>b.right+0.5||r.left<b.left-0.5)}).map(function(e){return e.tagName+'.'+e.getAttribute('class')}).slice(0,4);
            var px=document.createElement('canvas').getContext('2d',{willReadFrequently:true});
            function lum(c){px.clearRect(0,0,1,1);px.fillStyle=c;px.fillRect(0,0,1,1);var m=[].slice.call(px.getImageData(0,0,1,1).data,0,3).map(function(v){v/=255;return v<=0.03928?v/12.92:Math.pow((v+0.055)/1.055,2.4)});return 0.2126*m[0]+0.7152*m[1]+0.0722*m[2]}
            function ratio(a,c){var x=lum(a),y=lum(c);return (Math.max(x,y)+0.05)/(Math.min(x,y)+0.05)}
            var low=[].filter.call(box.querySelectorAll('h2,h3,p,span,b,i,dt,dd,button,a,small,em'),function(e){if(!e.getClientRects().length||![].some.call(e.childNodes,function(c){return c.nodeType===3&&c.textContent.trim()}))return false;var s=getComputedStyle(e),p=e;while(p&&/rgba\\(0, 0, 0, 0\\)|transparent/.test(getComputedStyle(p).backgroundColor))p=p.parentElement;return ratio(s.color,getComputedStyle(p).backgroundColor)<4.5}).map(function(e){return e.tagName+' '+e.textContent.slice(0,30)}).slice(0,4);
            return {page:d.scrollWidth<=d.clientWidth,inner:body.scrollWidth<=body.clientWidth,wide:wide,low:low,inside:b.top>=0&&b.left>=0&&b.bottom<=innerHeight+0.5&&b.right<=d.clientWidth+0.5,
              foot:f.height>0&&f.bottom<=b.bottom+0.5&&f.top>=b.top&&document.elementFromPoint(f.left+f.width/2,f.top+f.height/2).closest('.nh-guide-foot')!==null,lines:Math.round((f.height-16)/(parseFloat(getComputedStyle(foot).fontSize)*1.45)),
              room:body.clientHeight,canScroll:body.scrollHeight<=body.clientHeight||getComputedStyle(body).overflowY==='auto',text:foot.textContent}})()`);
          ok(o.page && o.inner && !o.wide.length, tab + ": horizontal overflow " + JSON.stringify(o.wide));
          ok(o.inside, tab + ": window runs outside the screen");
          ok(o.foot && /Early testing preview/.test(o.text) && /Report/.test(o.text), tab + ": early-testing note not visible");
          ok(o.lines <= (width < 600 ? 3 : 3), tab + ": note takes " + o.lines + " lines");
          ok(o.room > 300 && o.canScroll, tab + ": body cannot be read, height " + o.room);
          ok(!o.low.length, tab + ": low contrast " + JSON.stringify(o.low));
          await shot(`${sub}-${width}-${theme}-${tab}`);
        }
        await key("Escape", "Escape", 27);
        ok(!(await isOpen()), "Esc did not close");
        ok(await ev(`localStorage.getItem('${SEEN}')`) === "1", "seen not stored");
        ok(await ev("!/guide=1/.test(location.search)"), "?guide=1 left in the address after closing");
      }

      /* ---- the button, three ways to close, the zones and both quick starts ---- */
      where = `${sub} ${width} button`;
      await go(sub, "#mistakes"); await spy();
      for (const how of ["esc", "x", "backdrop"]) {
        await click(".nh-guide-btn");
        ok(await isOpen(), how + ": button did not open");
        if (how === "esc") await key("Escape", "Escape", 27);
        else if (how === "x") await click(".nh-guide-x");
        else await clickAt(3, 3);
        ok(!(await isOpen()), how + " did not close");
        ok(await ev("document.activeElement.classList.contains('nh-guide-btn')"), how + ": focus not restored");
        ok(await ev("document.documentElement.style.overflow===''"), how + ": page left unscrollable");
      }
      await click(".nh-guide-btn");
      /* the site's search shortcut must not act behind the guide; Tab stays inside */
      await key("/", "Slash", 191);
      for (let i = 0; i < 12; i++) await key("Tab", "Tab", 9);
      ok(await ev("!!document.activeElement.closest('.nh-guide-ov')"), "focus left the guide");
      await click(".nh-guide-ov [data-tab=map]");
      for (const zone of ["tabs", "filters", "tools", "top"]) {
        await click(`.nh-guide-ov [data-zone=${zone}]`);
        ok(await ev(`[].filter.call(document.querySelectorAll('[data-legend]'),function(l){return !l.hidden}).map(function(l){return l.dataset.legend}).join()==='${zone}'&&[].filter.call(document.querySelectorAll('[data-zone][aria-pressed=true]'),function(z){return true}).map(function(z){return z.dataset.zone}).join()==='${zone}'`), "zone " + zone + " did not switch");
      }
      const legend = await ev("(function(){var o={};[].forEach.call(document.querySelectorAll('[data-legend]'),function(l){o[l.dataset.legend]=[].map.call(l.querySelectorAll('[data-item]'),function(i){return i.dataset.item})});o.text=document.querySelector('.nh-guide-box').textContent;return o})()");
      await key("Escape", "Escape", 27);
      const seen = await events();
      ok(seen.includes(`${sub}:opened:button`) && seen.includes(`${sub}:tab_changed:map`), "analytics " + seen);

      if (width < 600) {
        where = `${sub} ${width} rush jump`;
        await click(".nh-guide-btn"); await click(".nh-guide-ov [data-skip]");
        ok(await ev("(function(){var b=document.querySelector('.nh-guide-body').getBoundingClientRect(),r=document.querySelector('[data-rush] h3').getBoundingClientRect();return r.top>=b.top-1&&r.bottom<=b.bottom})()"), "the rush plan is not in view");
        await key("Escape", "Escape", 27);
      }

      for (const [cta, hash, title] of [["first_timer", cfg.topic, cfg.title], ["rush_mode", "#panic", "24h Panic"]]) {
        where = `${sub} ${width} ${cta}`;
        await go(sub, "#mistakes"); await spy();
        await click(".nh-guide-btn"); await click(`.nh-guide-ov [data-cta=${cta}]`);
        ok(!(await isOpen()), "guide stayed open");
        ok(await ev("location.hash") === hash, "went to " + await ev("location.hash"));
        ok(await until(`[].some.call(document.querySelectorAll('main h1'),function(h){return h.getClientRects().length&&h.textContent.indexOf(${JSON.stringify(title)})>=0})`, "heading " + title), "no visible page");
        ok((await events()).includes(`${sub}:cta_clicked:${cta}`), "analytics for the quick start");
      }

      /* ---- every control the guide names is on this subject's screen, and nothing else of that kind ---- */
      if (width === 1280) {
        where = `${sub} controls`;
        await go(sub, "#home");
        const top = await ev(`(function(){var has=function(s){return !!document.querySelector(s)},nav=function(h){return has('header a[href="'+h+'"], .topbar a[href="'+h+'"]')};
          var f={learn:nav('#home'),videos:nav('#videos'),practice:nav('#practice'),revise:['#cheatsheet','#proof','#plan'].every(nav)&&!nav('#analysis'),panic:nav('#panic'),pinned:nav('#pinned'),
            search:has('.tb-search,.hsearch'),continue:has('.cont,.hcont'),expand:has('.xpbtn')};
          var bar=[].map.call(document.querySelectorAll('header, .topbar'),function(e){return e.textContent}).join(' ');
          return {found:Object.keys(f).filter(function(k){return f[k]}),bar:bar}})()`);
        ok(top.found.join() === legend.top.join(), "top bar: guide says " + legend.top + ", site has " + top.found);
        ok(top.bar.includes("Practice") && !/Mock|Flashcards/.test(top.bar), "the bar still has a door the Practice page took over");
        await go(sub, "#proof"); await until("document.querySelectorAll('main .stabs a').length===3", "the three parts of PYQ Proof");
        ok(await ev("[].map.call(document.querySelectorAll('main .stabs a'),function(a){return a.textContent.trim()}).join()") === "Latest paper,What was asked,What you have covered", "PYQ Proof does not have its three parts");
        await go(sub, "#practice"); await until("document.querySelectorAll('main .stabs a').length===3", "the three parts of Practice");
        ok(await ev("[].map.call(document.querySelectorAll('main .stabs a'),function(a){return a.textContent.trim()}).join()") === "Next question,My mistakes,Timed paper", "Practice does not have its three parts");
        ok(["My mistakes", "Timed paper"].every(t => legend.text.includes(t)), "the guide does not name the parts of Practice");
        await go(sub, cfg.topic);
        if (sub === "mlt") await ev("([].find.call(document.querySelectorAll('main button'),function(b){return /^PYQs/.test(b.textContent.trim())}).click(),true)");
        const tabs = await ev(`(function(){var t=[].map.call(document.querySelectorAll('main a,main button'),function(e){return e.textContent.trim().replace(/\\s*\\d+$/,'')});return [['lessons','Lessons'],['teacher','Teacher mode'],['pyqs','PYQs'],['test','Test'],['revise','Revise']].filter(function(x){return t.indexOf(x[1])>=0}).map(function(x){return x[0]})})()`);
        ok(tabs.join() === legend.tabs.join(), "topic tabs: guide says " + legend.tabs + ", site has " + tabs);
        await go(sub, cfg.pyqs);
        if (sub === "mlt") await ev("([].find.call(document.querySelectorAll('main button'),function(b){return /^PYQs/.test(b.textContent.trim())}).click(),true)");
        await until("!!document.querySelector('main .pyqbar')&&!!document.querySelector('main .conf')", "past questions");
        const q = await ev(`(function(){var labels=[].map.call(document.querySelectorAll('main .pyqbar label'),function(l){return l.firstChild.textContent.trim()||l.textContent.trim()});
          var filters=[['subtopic','Subtopic'],['year','Year'],['type','Type'],['hide','Hide solved'],['pinonly','Pinned only']].filter(function(x){return labels.indexOf(x[1])>=0}).map(function(x){return x[0]});
          var has=function(s){return !!document.querySelector(s)};
          var tools=[['pin',has('main .mk-star,main .pinbtn,main .nh-star')],['sure',/How sure are you\\?/.test(document.querySelector('main .conf').textContent)],['report',has('main .mk-report,main .rptbtn,main .nh-report')]].filter(function(x){return x[1]}).map(function(x){return x[0]});
          return {filters:filters,tools:tools}})()`);
        ok(q.filters.join() === legend.filters.join(), "filters: guide says " + legend.filters + ", site has " + q.filters);
        ok(q.tools.join() === legend.tools.join(), "question tools: guide says " + legend.tools + ", site has " + q.tools);
      }
    }
  }

  /* ---------- when it opens by itself ---------- */
  await view(1280, 800);
  const first = list[0];
  where = "automated browser";
  await go(first); await ev("(localStorage.clear(),true)"); await go(first);
  ok(!(await isOpen()) && !(await ev("document.querySelector('.nh-guide-btn').classList.contains('nh-guide-cue')")), "opened or cued under automation");
  /* from here on, look like a person's browser */
  const ua = (await ev("navigator.userAgent")).replace("HeadlessChrome", "Chrome");
  await send("Network.setUserAgentOverride", { userAgent: ua });
  await send("Page.addScriptToEvaluateOnNewDocument", { source: "Object.defineProperty(Navigator.prototype,'webdriver',{get:function(){return false}})" });
  const fresh = async sub => { await send("Page.navigate", { url: ORIGIN + "/privacy.html" }); await until("location.pathname==='/privacy.html'&&document.readyState==='complete'", "blank page"); await ev("(localStorage.clear(),true)"); };
  for (const sub of list) {
    where = sub + " first visit";
    await fresh(); await go(sub);
    ok(await isOpen(), "did not open on a first visit");
    await key("Escape", "Escape", 27);
    ok(await ev(`localStorage.getItem('${SEEN}')`) === "1", "dismissal not remembered");
    await go(sub); ok(!(await isOpen()), "opened a second time");
    where = sub + " deep link";
    await fresh(); await go(sub, SUBJECTS[sub].topic);
    ok(!(await isOpen()), "took over a deep link");
    ok(await ev("document.querySelector('.nh-guide-btn').classList.contains('nh-guide-cue')"), "no cue on the button");
    await shot(`${sub}-cue`);
    await click(".nh-guide-btn");
    ok(await isOpen() && !(await ev("document.querySelector('.nh-guide-btn').classList.contains('nh-guide-cue')")), "cue not cleared on opening");
    await click(".nh-guide-x");
    await go(sub); ok(!(await isOpen()), "opened after being dismissed");
    where = sub + " returning visitor";
    await fresh(); await ev("(localStorage.setItem('nerdhub:visit:mad1','{}'),true)"); await go(sub);
    ok(!(await isOpen()), "opened for someone who has used the site before");
    where = sub + " root hash";
    await fresh(); await go(sub, "#home"); ok(await isOpen(), "#home is not a deep link");
    await ev("(window.NH_GUIDE.close(),true)");
  }
  where = "one first visit only";
  if (list.length > 1) {
    await fresh(); await go(list[0], SUBJECTS[list[0]].topic); await go(list[1]);
    ok(!(await isOpen()), "opened on the second subject visited");
  }

  cdp.ws.close(); ch.proc.kill(); srv.close();
  await settle(300);
  try { fs.rmSync(ch.dir, { recursive: true, force: true }); } catch (e) {}
  console.log(`subject guide: ${checks} checks, ${problems.length} problems`);
  process.exit(problems.length ? 1 : 0);
})().catch(e => { console.error(where + ": " + (e.stack || e)); process.exit(1); });
