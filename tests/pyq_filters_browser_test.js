#!/usr/bin/env node
/* The unified past-question list in headless Chrome: every topic of all five subjects.
 * Checks: the five filters and the solved readout; one group per sub-topic with counts and marks; every question listed
 * once; sets of questions kept together with their shared text; filters open the matching groups and hide the others;
 * the empty state and its reset; hide solved and pinned only; "Watch clip"; links to one question; Expand all;
 * no console errors, no failed local request, no sideways scroll on a phone.
 * Usage: node tests/pyq_filters_browser_test.js [--shots DIR] [--only mlt]   (needs Google Chrome or CHROME=; no npm)
 * Run it on its own: it drives one Chrome. */
"use strict";
const solveJourney = require("./solve-journey.js");
const http = require("http"), fs = require("fs"), path = require("path"), os = require("os"), { spawn } = require("child_process");
const HUB = path.resolve(__dirname, "..");
const arg = n => process.argv.includes(n) ? process.argv[process.argv.indexOf(n) + 1] : null;
const SHOTS = arg("--shots"), ONLY = arg("--only");
const CHROME = process.env.CHROME || ["/Applications/Google Chrome.app/Contents/MacOS/Google Chrome", "/usr/bin/google-chrome", "/usr/bin/chromium", "/usr/bin/chromium-browser"].find(p => fs.existsSync(p));
const TYPES = { ".html": "text/html", ".js": "text/javascript", ".css": "text/css", ".svg": "image/svg+xml", ".png": "image/png", ".woff2": "font/woff2", ".woff": "font/woff", ".ttf": "font/ttf", ".json": "application/json" };
const { pacer, themesAt } = require("./pace.js");
const sleep = ms => new Promise(r => setTimeout(r, ms));
const problems = [];
let checks = 0, where = "start";
const fail = m => problems.push(where + ": " + m);
const ok = (c, m) => { checks++; if (!c) fail(m); };

/* what differs between the sites, as code that runs in the page */
const packSite = {
  ready: "!!window.APP&&!!APP.load&&!!document.querySelector('#main h1,#main h2')",
  topics: "APP.manifest.topics.filter(function(m){return APP.pyqsOf(m.id).length||((m.packs||{}).q2||[]).length}).map(function(m){return m.id})",
  hash: (t, q) => "#topic/" + t + "/pyqs" + (q ? "/" + q : ""),
  items: t => `APP.pyqsOf(${JSON.stringify(t)}).map(function(q){return {id:String(q.id),parent:q.parent?q.parent.id:null,sub:q.sub}})`,
  solve: (t, id) => `(function(){var q=APP.pyqsOf(${JSON.stringify(t)}).find(function(q){return String(q.id)===${JSON.stringify(id)}});APP.load().ans[q.uid]={ok:true,n:1,t:Date.now()};APP.save();return true})()`,
  passage: ".qparent",
  expandAll: true
};
const SITES = {
  pdsa: {
    ready: "!!window.PDSA&&!!PDSA.load&&!!document.querySelector('#main h1,#main h2')",
    topics: "PDSA.manifest.topics.filter(function(m){return PDSA.topics[m.id]}).map(function(m){return m.id})",
    hash: (t, q) => "#topic-" + t + "/pyqs" + (q ? "/" + q : ""),
    items: t => `PDSA.topics[${JSON.stringify(t)}].pyqs.map(function(q){return {id:String(q.id),parent:null,sub:q.idea}})`,
    solve: (t, id) => `(function(){PDSA.load().ans[${JSON.stringify(id)}]={ok:true,n:1,t:Date.now()};PDSA.save();return true})()`,
    pin: "[data-pin-btn]", expandAll: false
  },
  mlt: {
    ready: "!!window.MLTQ&&!!window.NHPyq&&!!document.querySelector('#main h1,#main h2')",
    topics: "MANIFEST.topics.filter(function(m){return m.status==='ready'}).map(function(m){return m.id})",
    hash: t => "#t-" + t,
    open: "TopicTabs.show('pyqs')",
    items: t => `TOPICS[${JSON.stringify(t)}].pyqs.map(function(q){return {id:String(q.id),parent:q.context?q.exam+'|'+q.context:null,sub:q.sub}})`,
    solve: (t, id) => `(function(){var T=MLTQ.Store.s.topics[${JSON.stringify(t)}];T.pyq[${JSON.stringify(id)}]={status:'correct',conf:'Sure',when:Date.now()};MLTQ.Store.save();return true})()`,
    card: ".pyq", idOf: "c.id.replace('pyq-','')", passage: ".ctx", pin: "[data-pin]", expandAll: false
  },
  mad1: Object.assign({ pin: ".pinbtn" }, packSite),
  mlf: Object.assign({ pin: "[data-pin]" }, packSite),
  java: Object.assign({ pin: "[data-pin-btn]" }, packSite)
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
    const dir = fs.mkdtempSync(path.join(os.tmpdir(), "nerdhub-pyq-"));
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
      /* optional sign-in is the only outside code; it is refused here and has to fail quietly */
      const u = p.request.url, local = u.startsWith(ORIGIN) || /^(data|blob|about):/.test(u);
      send(local ? "Fetch.continueRequest" : "Fetch.failRequest", local ? { requestId: p.requestId } : { requestId: p.requestId, errorReason: "InternetDisconnected" }).catch(() => {});
    }
    if (m.method === "Runtime.exceptionThrown") fail("page error " + (p.exceptionDetails.exception && p.exceptionDetails.exception.description || p.exceptionDetails.text));
    if (m.method === "Runtime.consoleAPICalled" && (p.type === "error" || p.type === "assert")) fail("console." + p.type + " " + p.args.map(a => a.value || a.description).join(" "));
  });
  await send("Fetch.enable", { patterns: [{ urlPattern: "*" }] });
  for (const d of ["Page.enable", "Runtime.enable"]) await send(d);
  async function ev(expr) {
    const r = await send("Runtime.evaluate", { expression: expr, awaitPromise: true, returnByValue: true });
    if (r.exceptionDetails) throw new Error("eval failed: " + (r.exceptionDetails.exception && r.exceptionDetails.exception.description || r.exceptionDetails.text) + "\n  in: " + expr.slice(0, 300));
    return r.result.value;
  }
  async function until(expr, what) { for (let i = 0; i < 120; i++) { try { if (await ev(expr)) return true; } catch (e) {} await sleep(50); } fail("timed out: " + what); return false; }
  const settle = pacer(ev);
  async function view(width) {
    await send("Emulation.setDeviceMetricsOverride", { width, height: 800, deviceScaleFactor: 1, mobile: width < 700 });
    await send("Emulation.setEmulatedMedia", { features: [{ name: "prefers-reduced-motion", value: "reduce" }] });
  }
  async function shot(name) {
    if (!SHOTS) return;
    const r = await send("Page.captureScreenshot", { format: "png" });
    fs.mkdirSync(SHOTS, { recursive: true }); fs.writeFileSync(path.join(SHOTS, name + ".png"), Buffer.from(r.data, "base64"));
  }

  /* the list as it is on the page now */
  const STATE = site => `(function(){
    var bar=document.querySelector('#main .pyqbar'),g=[].slice.call(document.querySelectorAll('#main .pyq-groups>.pgroup'));
    return {status:document.querySelector('#f-count').textContent,empty:!document.querySelector('#main .pyq-empty').hidden,
      groups:g.map(function(d){var cards=[].slice.call(d.querySelectorAll(':scope>.gb>${site.card || ".qcard"}')).filter(function(c){return !c.classList.contains('hidden')});
        return {title:d.querySelector(':scope>summary>span').textContent,small:d.querySelector(':scope>summary>small').textContent,open:d.open,hidden:d.hidden,
          clip:!!d.querySelector(':scope>summary>button'),
          ids:cards.map(function(c){return String(${site.idOf || "c.id.replace('q-','')"})}),
          passages:cards.map(function(c){return !!c.querySelector('${site.passage || ".qparent"}')}),
          meta:cards.map(function(c){return c.querySelector('${site.card ? ".ph" : ".qh"}').textContent})}})}})()`;
  const set = (id, value) => `(function(){var c=document.getElementById('${id}');if(c.type==='checkbox')c.checked=${JSON.stringify(value)};else c.value=${JSON.stringify(value)};c.dispatchEvent(new Event('change',{bubbles:true}));return true})()`;
  const options = id => `[].map.call(document.getElementById('${id}').options,function(o){return o.textContent})`;
  const openAll = "([].forEach.call(document.querySelectorAll('#main .pyq-groups>.pgroup'),function(d){d.open=true}),true)";
  const count = g => +((g.small.match(/^(\d+) PYQs?, [\d.]+ marks?$/) || [])[1] || NaN);

  for (const name of Object.keys(SITES)) {
    if (ONLY && ONLY !== name) continue;
    const site = SITES[name];
    where = name;
    await view(1280);
    await send("Page.navigate", { url: ORIGIN + "/" + name + "/index.html" });
    await settle(300);
    if (!await until(site.ready, "site ready")) continue;
    await ev("localStorage.clear(),true");
    const topics = await ev(site.topics);
    ok(topics.length >= 5, "topics found: " + topics.length);
    let clips = 0, sets = 0;

    async function go(t, q) {
      await ev(`(location.hash='#home',true)`); await settle(60);
      await ev(`(location.hash=${JSON.stringify(site.hash(t, q))},true)`);
      if (!await until("!!document.querySelector('#main .pyqbar')", "filter bar of " + t)) return false;
      if (site.open) await ev(site.open + ",true");
      await settle(250);
      return true;
    }

    for (const t of topics) {
      where = name + " " + t;
      if (!await go(t)) continue;
      const items = await ev(site.items(t)), total = items.length;
      const ids = await ev("['f-sub','f-year','f-type','f-hide','f-pin','f-count'].filter(function(i){return !!document.querySelector('#main .pyqbar #'+i)}).length");
      ok(ids === 6, "five filters and the readout: " + ids);
      let s = await ev(STATE(site));
      ok(s.groups.length >= 1 && s.groups.every(g => count(g) > 0), "groups carry a count and marks: " + s.groups.map(g => g.small).join(" | "));
      ok(s.groups.reduce((n, g) => n + count(g), 0) === total, "group counts add up to " + total);
      ok(s.status === `${total} shown · 0 of ${total} solved`, "readout: " + s.status);
      ok(s.groups[0].open && s.groups.slice(1).every(g => !g.open) && !s.empty, "only the first group open at the start");
      const subOptions = await ev(options("f-sub"));
      ok(JSON.stringify(subOptions.slice(1)) === JSON.stringify(s.groups.map(g => g.title)), "Subtopic options follow the groups: " + subOptions.join(" / "));
      const years = (await ev(options("f-year"))).slice(1);
      ok(years.length > 0 && years.every(y => /^20\d\d$/.test(y)) && String(years) === String(years.slice().sort().reverse()), "years newest first, none missing: " + years);
      const types = (await ev(options("f-type"))).slice(1);
      ok(types.length > 0 && types.every(x => /^(MCQ|MSQ|NAT|NUM|SA)$/.test(x)), "types: " + types);

      await ev(openAll); await settle(200);
      s = await ev(STATE(site));
      const listed = [].concat(...s.groups.map(g => g.ids));
      ok(listed.length === total && new Set(listed).size === total && items.every(q => listed.includes(q.id)), "every question listed once: " + listed.length + "/" + total);
      const byId = new Map(items.map(q => [q.id, q]));
      for (const g of s.groups) {
        ok(g.ids.length === count(g), g.title + ": header says " + g.small + ", holds " + g.ids.length);
        ok(new Set(g.ids.map(i => byId.get(i).sub)).size === 1, g.title + ": one sub-topic only");
        const parents = g.ids.map(i => byId.get(i).parent), seen = new Set();
        parents.forEach((p, k) => {
          if (!p) return;
          ok(g.passages[k], g.title + ": question " + g.ids[k] + " lost its shared text");
          if (parents[k - 1] === p) return;
          ok(!seen.has(p), g.title + ": a set of questions is split at " + g.ids[k]);
          if (parents[k + 1] === p) sets++;
          seen.add(p);
        });
      }
      clips += s.groups.filter(g => g.clip).length;
      if (t === topics[0]) await shot(name + "-all");

      /* one sub-topic */
      const last = s.groups.length - 1, wanted = await ev(`document.getElementById('f-sub').options[${last + 1}].value`);
      await go(t);
      await ev(set("f-sub", wanted)); await settle(150);
      s = await ev(STATE(site));
      ok(s.groups.every((g, k) => k === last ? !g.hidden && g.open && g.ids.length === count(g) : g.hidden), "a chosen sub-topic shows alone and open");
      ok(s.status.startsWith(count(s.groups[last]) + " shown · "), "readout after Subtopic: " + s.status);
      await ev(set("f-sub", "")); await settle(100);
      s = await ev(STATE(site));
      ok(s.groups.every((g, k) => !g.hidden && g.open === (k === 0)), "clearing the filter restores what was open");

      /* year and type: matching groups open, counts follow, others hide */
      for (const [id, value, test] of [["f-year", years[0], m => m.includes(years[0].slice(2))], ["f-type", types[types.length - 1], m => m.includes(types[types.length - 1])]]) {
        await ev(set(id, value)); await settle(200);
        s = await ev(STATE(site));
        const live = s.groups.filter(g => !g.hidden);
        ok(live.length > 0 && live.every(g => g.open && g.ids.length === count(g) && g.ids.length > 0), id + " " + value + ": matching groups open with their counts");
        ok(live.every(g => g.meta.every(test)), id + " " + value + ": a card that does not match is listed");
        ok(s.groups.filter(g => g.hidden).every(g => !g.ids.length), id + ": a hidden group still holds questions");
        ok(s.status.startsWith(live.reduce((n, g) => n + count(g), 0) + " shown · "), id + " readout: " + s.status);
        await ev(set(id, "")); await settle(100);
      }

      /* nothing pinned: the empty state, and its reset */
      await ev(set("f-pin", true)); await settle(150);
      s = await ev(STATE(site));
      ok(s.empty && s.groups.every(g => g.hidden) && s.status.startsWith("0 shown"), "empty state when nothing matches: " + s.status);
      ok(await ev("document.querySelector('#main .pyq-empty p').textContent==='No PYQs match these filters'"), "empty state wording");
      await ev("(document.querySelector('#main .pyq-reset').click(),true)"); await settle(150);
      s = await ev(STATE(site));
      ok(!s.empty && s.groups.every(g => !g.hidden) && s.status.startsWith(total + " shown") && await ev("!document.getElementById('f-pin').checked"), "Reset filters brings everything back");
    }
    where = name;
    ok(name === "pdsa" || name === "java" || sets > 0,   /* these two banks have no linked sets */
       "no set of questions met, so the set checks did not run");

    /* pins, solved, a linked question */
    const t = topics[0];
    where = name + " pins " + t;
    await go(t);
    const items = await ev(site.items(t));
    await until("!!document.querySelector('#main .pgroup[open] " + (site.pin || "[data-pin]") + "')", "a star on a question");
    await ev(`(document.querySelector('#main .pgroup[open] ${site.pin}').click(),true)`); await settle(150);
    await ev(set("f-pin", true)); await settle(200);
    let s = await ev(STATE(site));
    ok([].concat(...s.groups.map(g => g.ids)).length === 1 && s.status.startsWith("1 shown"), "Pinned only lists the pinned question: " + s.status);
    await ev(`(document.querySelector('#main .pgroup:not([hidden]) ${site.pin}').click(),true)`); await settle(200);
    s = await ev(STATE(site));
    ok(s.empty, "unpinning under Pinned only takes the question away");
    await ev(set("f-pin", false)); await settle(100);

    where = name + " solved " + t;
    s = await ev(STATE(site));
    const solved = s.groups[0].ids[0];
    await ev(site.solve(t, solved));
    await go(t);
    await ev(set("f-hide", true)); await settle(200);
    s = await ev(STATE(site));
    ok(![].concat(...s.groups.map(g => g.ids)).includes(solved), "Hide solved still shows the solved question");
    ok(s.status === `${items.length - 1} shown · 1 of ${items.length} solved`, "readout with one solved: " + s.status);
    await ev(set("f-hide", false));

    /* a link to one question in the last group opens that group */
    if (site.hash(t, "x") !== site.hash(t)) {
      where = name + " link " + t;
      await go(t);
      await ev(openAll); await settle(200);
      s = await ev(STATE(site));
      const target = s.groups[s.groups.length - 1].ids[0];
      await go(t, target); await settle(500);
      ok(await ev(`(function(){var c=document.getElementById('q-${target}');return !!c&&c.closest('.pgroup').open&&c.getClientRects().length>0})()`), "linked question is not visible");
    } else {
      where = name + " jump " + t;
      await go(t);
      await ev(set("f-type", "MCQ"));
      s = await ev(STATE(site));
      const target = await ev(`TOPICS[${JSON.stringify(t)}].pyqs.filter(function(q){return q.type!=='MCQ'})[0].id`);
      await ev(`(MLTQ.api.scrollToId('pyq-${target}'),true)`); await settle(500);
      ok(await ev(`(function(){var c=document.getElementById('pyq-${target}');return !!c&&c.closest('.pgroup').open&&c.getClientRects().length>0})()`), "a jump to a filtered-out question does not show it");
    }

    /* the video strip puts "Watch clip" on groups; it opens the strip at the clips */
    where = name + " clips";
    ok(clips > 0, "no Watch clip button on any group");
    await go(t);
    if (await until("!!document.querySelector('#main .pgroup>summary>button')", "a Watch clip button")) {
      await ev("(document.querySelector('#main .pgroup>summary>button').click(),true)"); await settle(300);
      ok(await ev("[].some.call(document.querySelectorAll('#main .hit'),function(c){return c.getClientRects().length>0})"), "Watch clip shows no clip");
    }

    if (site.expandAll) {
      where = name + " expand all";
      await go(t);
      await ev("(APP.setExpand(true),true)"); await settle(600);
      ok(await ev("[].every.call(document.querySelectorAll('#main .pyq-groups>.pgroup'),function(d){return d.open})"), "Expand all leaves a group shut");
      await ev(set("f-type", "MCQ")); await settle(300);
      await ev(set("f-type", "")); await settle(300);
      ok(await ev("[].every.call(document.querySelectorAll('#main .pyq-groups>.pgroup'),function(d){return d.open})"), "filtering under Expand all shuts a group");
      await ev("(APP.setExpand(false),true)"); await settle(600);
      ok(await ev("[].filter.call(document.querySelectorAll('#main .pyq-groups>.pgroup'),function(d){return d.open}).length<=1"), "Collapse all leaves groups open");
    }
    if (name === "mlt") {
      where = name + " addressable lessons and board";
      await ev(`(location.hash='#teach-${t}/2',true)`);
      if (await until("document.querySelector('.bd-count')?.textContent.startsWith('2 /')", "direct board slide")) {
        await ev("document.querySelector('.bd-prev').click(),true");
        ok(await ev("location.hash") === "#teach-" + t + "/1", "slide address tracks navigation");
      }
      const section = await ev(`TopicTabs.lessonsOf(TOPICS['${t}'])[1].id`);
      await ev(`(location.hash='#t-${t}/lessons/${section}',true)`);
      await until(`!!document.querySelector('#sec-${section}.on')?.getClientRects().length`, "exact lesson appears");
      where = name + " expand all";
      await go(t);
      await ev("([].find.call(document.querySelectorAll('button'),function(b){return /^Expand all/.test(b.textContent.trim())}).click(),true)"); await settle(600);
      ok(await ev("[].every.call(document.querySelectorAll('#main .pyq-groups>.pgroup'),function(d){return d.open})"), "Expand all leaves a group shut");
      await ev("([].find.call(document.querySelectorAll('button'),function(b){return /^Collapse all/.test(b.textContent.trim())}).click(),true)"); await settle(600);
      ok(await ev("[].filter.call(document.querySelectorAll('#main .pyq-groups>.pgroup'),function(d){return d.open}).length<=1"), "Collapse all leaves groups open");
    }

    for (const width of [360, 1280]) {
      where = name + " at " + width;
      await view(width);
      for (const id of topics) {
        if (!await go(id)) continue;
        const over = await ev("document.documentElement.scrollWidth-document.documentElement.clientWidth");
        if (width === 360) ok(over <= 0, id + ": page scrolls sideways by " + over);
        if (id === topics[0]) {
          await ev("(document.querySelector('#main .pyqbar').scrollIntoView({block:'start',behavior:'instant'}),window.scrollBy(0,-110),true)"); await settle(200);
          await shot(name + "-" + width);
          for (const theme of themesAt(width, [360, 1280], ["light", "dark"])) {
            await ev(`(document.documentElement.dataset.theme='${theme}',true)`);
            await solveJourney(ev, ok, shot, name + "-" + width + "-" + theme);
          }
        }
        if (width !== 360) break;
      }
    }
  }

  ch.proc.kill(); srv.close();
  console.log("pyq_filters_browser_test: " + checks + " checks, " + problems.length + " problems");
  problems.slice(0, 60).forEach(p => console.log("  " + p));
  process.exit(problems.length ? 1 : 0);
})().catch(e => { console.error(where + ": " + (e.stack || e)); problems.slice(0, 20).forEach(p => console.log("  " + p)); process.exit(1); });
