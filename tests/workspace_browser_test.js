#!/usr/bin/env node
/* Fast classroom journeys. Isolated Chrome profile, real course data and graders.
 * node tests/workspace_browser_test.js [--shots DIR] */
"use strict";
const http = require("http"), fs = require("fs"), path = require("path"), os = require("os"), { spawn } = require("child_process");
const ROOT = path.resolve(process.env.NH_PREVIEW_ROOT || path.join(__dirname, ".."));
const arg = n => process.argv.includes(n) ? process.argv[process.argv.indexOf(n) + 1] : null;
const SHOTS = arg("--shots");
const CHROME = process.env.CHROME || ["/Applications/Google Chrome.app/Contents/MacOS/Google Chrome", "/usr/bin/google-chrome", "/usr/bin/chromium", "/usr/bin/chromium-browser"].find(p => fs.existsSync(p));
const TYPES = { ".html": "text/html", ".js": "text/javascript", ".css": "text/css", ".svg": "image/svg+xml", ".png": "image/png", ".ico": "image/x-icon", ".woff2": "font/woff2", ".woff": "font/woff", ".ttf": "font/ttf", ".json": "application/json", ".webmanifest": "application/manifest+json" };
const sleep = ms => new Promise(r => setTimeout(r, ms));
const problems = [];
let checks = 0, where = "start";
const fail = m => problems.push(where + ": " + m);
const ok = (c, m) => { checks++; if (!c) fail(m); };

function serve() {
  return new Promise(res => {
    const sockets = new Set();
    const srv = http.createServer((req, rsp) => {
      let u = decodeURIComponent(req.url.split("?")[0]);
      if (u.endsWith("/")) u += "index.html";
      const f = path.join(ROOT, u);
      if (!f.startsWith(ROOT + path.sep) || !fs.existsSync(f) || fs.statSync(f).isDirectory()) { rsp.writeHead(404); return rsp.end("not found"); }
      rsp.writeHead(200, { "Content-Type": TYPES[path.extname(f)] || "application/octet-stream", "Cache-Control": "no-cache" });
      fs.createReadStream(f).pipe(rsp);
    });
    srv.on("connection", s => { sockets.add(s); s.on("close", () => sockets.delete(s)); });
    srv.stop = () => new Promise(r => { srv.close(r); sockets.forEach(s => s.destroy()); });
    srv.listen(Number(arg("--port")) || 0, "127.0.0.1", () => res(srv));
  });
}
function launch() {
  return new Promise((res, rej) => {
    const dir = fs.mkdtempSync(path.join(os.tmpdir(), "nerdhub-workspace-"));
    const p = spawn(CHROME, ["--headless=new", "--remote-debugging-port=0", "--user-data-dir=" + dir, "--no-first-run", "--no-default-browser-check", "--disable-extensions", "--disable-background-networking", "about:blank"]);
    let buf = "";
    p.stderr.on("data", d => { buf += d; const m = buf.match(/DevTools listening on (ws:\/\/\S+)/); if (m) res({ proc: p, ws: m[1], dir }); });
    p.on("exit", c => rej(new Error("chrome exited " + c + "\n" + buf)));
    setTimeout(() => rej(new Error("chrome did not start\n" + buf)), 20000).unref();
  });
}
class CDP {
  constructor(url) { this.id = 0; this.wait = {}; this.handlers = []; this.ws = new WebSocket(url); }
  open() { return new Promise((r, j) => { this.ws.onopen = r; this.ws.onerror = j; this.ws.onmessage = e => this.msg(JSON.parse(e.data)); }); }
  msg(m) { if (m.id && this.wait[m.id]) { const w = this.wait[m.id]; delete this.wait[m.id]; if (m.error) w.j(new Error(m.error.message)); else w.r(m.result); } else this.handlers.forEach(h => h(m)); }
  send(method, params, sessionId) { const id = ++this.id; this.ws.send(JSON.stringify({ id, method, params: params || {}, sessionId })); return new Promise((r, j) => { this.wait[id] = { r, j }; }); }
}

(async () => {
  if (!CHROME) { console.error("No Chrome found; set CHROME=/path/to/chrome"); process.exit(2); }
  const srv = await serve(), ORIGIN = "http://127.0.0.1:" + srv.address().port;
  const ch = await launch(), cdp = new CDP(ch.ws); await cdp.open();
  const { targetId } = await cdp.send("Target.createTarget", { url: "about:blank" });
  const { sessionId: S } = await cdp.send("Target.attachToTarget", { targetId, flatten: true });
  const send = (m, p) => cdp.send(m, p, S);
  /* outside requests (the optional sign-in libraries, videos) are refused; only this site's own errors count */
  const OUTSIDE = /^https?:\/\/(?!127\.0\.0\.1)|gstatic|googleapis|firebase|ERR_INTERNET_DISCONNECTED/i;
  cdp.handlers.push(m => {
    if (m.sessionId !== S) return;
    const p = m.params || {};
    if (m.method === "Fetch.requestPaused") {
      const u = p.request.url;
      if (u.startsWith(ORIGIN) || /^(data|blob|about):/.test(u)) send("Fetch.continueRequest", { requestId: p.requestId }).catch(() => {});
      else { if (/firestore|googleapis.com\/.*documents/.test(u)) fail("sync request " + u); send("Fetch.failRequest", { requestId: p.requestId, errorReason: "InternetDisconnected" }).catch(() => {}); }
    }
    if (m.method === "Runtime.exceptionThrown") fail("page error " + (p.exceptionDetails.exception && p.exceptionDetails.exception.description || p.exceptionDetails.text));
    if (m.method === "Runtime.consoleAPICalled" && p.type === "error") { const t = p.args.map(a => a.value || a.description).join(" "); if (!OUTSIDE.test(t)) fail("console.error " + t); }
    if (m.method === "Log.entryAdded" && p.entry.level === "error" && !OUTSIDE.test((p.entry.url || "") + " " + p.entry.text)) fail("log error " + p.entry.text + " " + (p.entry.url || ""));
  });
  await send("Fetch.enable", { patterns: [{ urlPattern: "*" }] });
  for (const d of ["Page.enable", "Runtime.enable", "Network.enable", "Log.enable"]) await send(d);
  /* the first-visit guide stays shut for automated browsers; share sheet and clipboard are recorded, not used */
  async function ev(expr) {
    const r = await send("Runtime.evaluate", { expression: expr, awaitPromise: true, returnByValue: true });
    if (r.exceptionDetails) throw new Error("eval failed: " + (r.exceptionDetails.exception && r.exceptionDetails.exception.description || r.exceptionDetails.text) + "\n  in: " + expr.slice(0, 200));
    return r.result.value;
  }
  async function until(expr, what) { for (let i = 0; i < 100; i++) { try { if (await ev(expr)) return true; } catch {} await sleep(100); } fail("timed out: " + what); return false; }
  async function shot(name) {
    if (!SHOTS) return;
    fs.mkdirSync(SHOTS, { recursive: true });
    const r = await send("Page.captureScreenshot", { format: "png" });
    fs.writeFileSync(path.join(SHOTS, name + ".png"), Buffer.from(r.data, "base64"));
  }
  const CLIP = "window.__out=null;Object.defineProperty(navigator,'share',{value:undefined,configurable:true});Object.defineProperty(navigator,'clipboard',{value:{writeText:function(t){window.__out=t;return Promise.resolve()}},configurable:true})";
  async function visit(route, selector) {
    where = route;
    await send("Page.navigate", { url: "about:blank" });
    await send("Page.navigate", { url: ORIGIN + "/" + route });
    if (!await until(`document.readyState==="complete" && document.querySelector('${selector}')`, selector)) {
      throw new Error("Missing " + selector + " " + await ev("document.body.innerText.slice(0,300)"));
    }
    await sleep(240);
    await ev(`${CLIP};
      window.$ws = s => document.querySelector(s);
      window.clickWS = s => $ws(s).click();
      window.solve = k => clickWS('[data-solve='+k+']');
      window.stateWS = () => JSON.stringify([localStorage, window.nhApp?.store.get(), window.MLTQ?.Store.s, (window.PDSA||window.APP)?.load?.()]);
      window.watchWS = () => {
        window.writes = [];
        const record = (obj,key) => {
          const orig=obj[key];
          if (typeof orig==="function") obj[key]=function(...args){writes.push(key);return orig.apply(this,args)};
        };
        for(const k of ["setItem","removeItem","clear"])record(Storage.prototype,k);
        for(const k of ["answer","update"])if(window.nhApp)record(nhApp.store,k);
        window.beforeWS = stateWS();
      };
      window.cleanWS = () => !writes.length && beforeWS===stateWS();
      window.fitsWS = () => document.documentElement.scrollWidth<=innerWidth && [...document.querySelectorAll('dialog[open], .ns-page')].every(e=>e.scrollWidth<=e.clientWidth+1);
      true`);
  }
  async function stroke(selector, pointerType = "pen") {
    const { x, y } = await ev(`(() => {
      const r=$ws("${selector}").getBoundingClientRect();
      return {x:r.left+r.width*.25,y:r.top+46};
    })()`);
    const mouse = (type, dx, dy) => send("Input.dispatchMouseEvent", { type, x:x+dx, y:y+dy, pointerType, button:"left", buttons:type==="mouseReleased"?0:1, clickCount:1 });
    await mouse("mousePressed",0,0);
    await mouse("mouseMoved",30,28);
    await mouse("mouseMoved",90,-10);
    await mouse("mouseReleased",90,-10);
    await sleep(55);
  }

  async function overlay(name) {
    await ev(`window.ink=$ws("#nw canvas");
      window.tool=k=>clickWS("[data-nw="+k+"]");
      window.posWS=()=>{   /* where the page's content stands on the page itself: focus may scroll to a question, never move it */
        const e=$ws(".ns-page")||$ws("main")||$ws("#main"),r=e.getBoundingClientRect(),y=e.closest("dialog")?0:scrollY;
        return JSON.stringify([r.x,r.width,r.height,Math.round(r.top+y)]);
      };
      window.keyWS=(key,target=document.activeElement)=>target.dispatchEvent(new KeyboardEvent("keydown",{key,bubbles:true,cancelable:true}));
      window.hasInk=()=>ink.getContext("2d").getImageData(0,0,ink.width,ink.height).data.some(x=>x);
      window.boundsWS=posWS();watchWS();true`);
    ok(await ev(`ink.hidden && getComputedStyle(ink).pointerEvents==="none" && !ink.getClientRects().length &&
      ["input","textarea"].every(tag=>{
        const t=document.createElement(tag);ink.parentNode.parentNode.append(t);t.focus({preventScroll:true});
        const pass=keyWS("d",t)&&keyWS("f",t);t.remove();return pass;
      }) && ink.hidden && !document.documentElement.classList.contains("nw-focus")`),"typing leaves shortcuts alone");
    /* D and F with no question in focus. An older subject's page gives a letter to the question in view, so there D may be an answer; it is
     * never an answer and the canvas at once */
    await ev('window.picksWS=()=>document.querySelectorAll("input:checked,.opt.sel").length; window.pickedWS=picksWS(); document.activeElement?.blur(); true');
    await send("Input.dispatchKeyEvent",{type:"keyDown",key:"d"}); await send("Input.dispatchKeyEvent",{type:"keyUp",key:"d"});
    const took = await ev("({ink:!ink.hidden,answer:picksWS()!==pickedWS})");
    ok(took.ink !== took.answer, "D did one thing: " + JSON.stringify(took));
    if (!took.ink) await ev('window.boundsWS=posWS();watchWS();tool("draw");true');   /* an answer may add a line to its card: measure from here */
    await send("Input.dispatchKeyEvent",{type:"keyDown",key:"f"}); await send("Input.dispatchKeyEvent",{type:"keyUp",key:"f"});
    /* the canvas is open: D belongs to it even with a question in focus, so it closes and answers nothing */
    ok(await ev(`(()=>{ const n=picksWS(), card=$ws(".ns-page :is(.nh-q,.qcard,article)")||$ws(".nh-q"); if(card){card.setAttribute("tabindex","-1"); card.focus({preventScroll:true})}
      keyWS("d"); const shut=ink.hidden; document.activeElement?.blur(); tool("draw"); return shut && !ink.hidden && n===picksWS(); })()`),"D closes the canvas before a question sees it");
    ok(await ev(`fitsWS() && !ink.hidden && ink.width===Math.round(document.documentElement.clientWidth*devicePixelRatio) &&
      ink.height===Math.round(innerHeight*devicePixelRatio) && getComputedStyle(ink).pointerEvents==="auto" &&
      document.documentElement.classList.contains("nw-focus") && (!$ws(".nh-rail")||getComputedStyle($ws(".nh-rail")).visibility==="hidden") &&
      posWS()===boundsWS && $ws("[data-nw=erase]").parentElement.children.length===4`),"focus and draw, no shift, four tools");
    await stroke("#nw canvas", name.includes("360") ? "pen" : "mouse");
    ok(await ev("hasInk()"),"visible stroke");
    await ev('tool("erase")');
    await stroke("#nw canvas");
    ok(await ev("!hasInk()"),"eraser");
    ok(await ev(`tool("pen"); new Set(Array.from({length:3},()=>{tool("pen");return $ws("[data-nw=pen]").style.color})).size===3`),"three pen colors");
    if (name==="lesson-360") {
      await send("Emulation.setTouchEmulationEnabled",{enabled:true});
      for (const [type,x] of [["touchStart",70],["touchMove",130],["touchEnd",0]]) {
        await send("Input.dispatchTouchEvent",{type,touchPoints:x?[{x,y:180}]:[]});
      }
      await send("Emulation.setTouchEmulationEnabled",{enabled:false});
      ok(await ev("hasInk()"),"touch ink");
    } else await stroke("#nw canvas");
    await ev('tool("scroll");window.scroller=$ws(".ns-page")||document.scrollingElement;window.oldY=scroller.scrollTop;scroller.scrollBy({top:oldY>0?-120:120,behavior:"instant"});true');
    await sleep(100);
    ok(await ev('getComputedStyle(ink).pointerEvents==="none" && hasInk() && (scroller.scrollHeight<=scroller.clientHeight || scroller.scrollTop!==oldY)'),"scroll keeps ink");
    await shot(name);
    await ev('scroller.scrollTo({top:oldY,behavior:"instant"});tool("scroll");tool("draw");tool("draw");true');
    ok(await ev('hasInk() && getComputedStyle(ink).pointerEvents==="auto"'),"restore and lock");
    await ev('tool("clear");tool("draw");tool("focus");true');
    ok(await ev('!hasInk() && ink.hidden && !document.documentElement.classList.contains("nw-focus") && fitsWS() && boundsWS===posWS() && cleanWS()'),"clear and restore without writes or shifts");
    console.log("checked",name);
  }
  if (process.argv.includes("--entries")) {
    for (const [exam, width] of [["et", 1280], ["q1", 360]]) {
      await send("Emulation.setDeviceMetricsOverride", { width, height: width === 360 ? 800 : 900, deviceScaleFactor: 1, mobile: width === 360 });
      const base = "samplecourse/" + exam + "/";
      await visit("", ".hub-find");
      ok(await ev(`!!$ws('a[href="/${base}"]') && fitsWS()`), "hub discovery");
      await ev('clickWS(".hub-find")');
      await until('$ws(".hub-search li a")', "index loaded");
      await ev(`(() => { const field=$ws(".hub-search input");field.value="sample 1002";field.dispatchEvent(new Event("input"));return true; })()`);
      await until(`!!$ws('.hub-search a[href="/${base}#pyq/${exam}:1002"]')`, "search exact link");
      await visit(base + "study/", "main section");
      ok(await ev("fitsWS()"), "study layout");
      await visit(base, "html[data-ready]");
      ok(await ev(`fitsWS() && nhApp.exam()==="${exam}" && nhApp.offlineUrls().some(u=>u.includes("pyqs/${exam}/${exam}-t1.js"))`), "home and offline pack");
      ok(await ev(`[...document.querySelectorAll("a[href]")].some(a=>a.pathname==="/samplecourse/${exam === "et" ? "q1" : "et"}/")`), "sibling exam link");
      await visit(base + "#pyq/" + exam + ":1002", ".nh-opt");
      ok(await ev('fitsWS() && document.body.innerText.includes("Pick one")'), "question link");
      await visit(base + "#class/" + exam + "-t1", "[data-choices] input");
      const solveUrl = await ev(`clickWS('[data-choices] input[value="${exam}:1002"]');
        clickWS('[data-choices] input[value="${exam}:1001"]');clickWS("[data-class=qr]");
        $ws(".nh-class input[readonly]").value`);
      await until('$ws(".nh-class canvas:not([hidden])")', "class QR");
      await ev('window.print=()=>{window.sheet=$ws(".nh-print-pack").innerText};true');
      for (const kind of ["student", "teacher", "revision"]) {
        await ev(`$ws("[data-pack]").value="${kind}";$ws("[data-class=print]").onclick()`);
        ok(await ev(`sheet.length>0 && sheet.includes("Official answer")===${kind==="teacher"} && !sheet.includes("13 Sep 2026")`), kind + " print");
      }
      await visit(solveUrl.replace(/^https?:\/\/[^\/]+\//, ""), ".nh-solve[open]");
      await overlay("sample-"+width);
      await visit(base + "#class/" + exam + "-t2", ".nh-class");
      ok(await ev('!$ws("[data-choices] input")'), "reserved topic unavailable");
      await visit("#oppe", 'a[href="/oppe/samplecode/"]');
      await visit("oppe/samplecode/", "main");
      ok(await ev('fitsWS() && $ws("main").innerText==="Practice"'), "OPPE destination");
      console.log("checked", base, width);
    }
    return finish();
  }
  if (process.argv.includes("--session3")) {
    for (const width of [1280, 360]) {
      await send("Emulation.setDeviceMetricsOverride", { width, height: width === 360 ? 800 : 900, deviceScaleFactor: 1, mobile: width === 360 });
      for (const theme of ["light", "dark"]) {
        const name = width + "-" + theme;
        const setTheme = () => ev(`document.documentElement.dataset.theme="${theme}"`);
        for (const [topic, ids] of [["linear-classifiers", ["score","update","odds","loss"]], ["svm", ["width","slack","dual"]]]) {
          await visit("mlt/endterm/#topic/et-" + topic + "/pyqs", "[data-solve=start]");
          await setTheme();
          await ev('solve("start");clickWS(".ns-page .nh-learn a")');
          await until('$ws(".nh-lbody")', "Solve to lesson");
          for (const id of ids) {
            const hash = "#topic/et-" + topic + "/lesson/" + id;
            await ev(`location.hash="${hash}"`);
            await sleep(220);
            where = name + " " + hash;
            ok(await ev('fitsWS() && !!$ws(".nh-lbody table") && !$ws(".katex-error") && !!$ws(".nh-lbody .katex")'), "lesson layout and maths");
            await ev('clickWS("[data-goal=end] [data-solve=start]")');
            ok(await ev('!!$ws(".ns-page [data-goalq=end]") && fitsWS() && !$ws(".ns-page").innerText.includes("13 Sep 2026")'), "public goal in Solve");
            await ev('solve("exit")');
            ok(await ev(`location.hash==="${hash}" && !!$ws("[data-goal=end] [data-goalq]")`), "same goal restored");
            if (await ev('!!$ws(".nh-lbody figure")')) {
              await ev('$ws(".nh-lbody figure").scrollIntoView({block:"center"})');
              await sleep(150);
              await shot(id + "-" + name);
            }
          }
        }
        console.log("checked lessons", name);
        await visit("mlt/endterm/#class/et-svm", ".nh-class [data-choices] input");
        await setTheme();
        where += " " + name;
        await ev(`window.pickWS=id=>clickWS('[data-choices] input[value="'+id+'"]');
          pickWS("et-svm/width");
          pickWS("et:6406531862049");
          pickWS("et:640653902558");
          pickWS("et:640653902565");
          clickWS("[data-class=copy]");clickWS("[data-class=qr]")`);
        await until('$ws(".nh-class canvas:not([hidden])")', "local QR");
        ok(await ev('fitsWS() && $ws(".nh-class canvas").width>120 && __out===$ws(".nh-class input[readonly]").value'), "QR and class link");
        await ev('$ws(".nh-class canvas").scrollIntoView({block:"center"})');
        if (SHOTS) {
          const png = await ev('$ws(".nh-class canvas").toDataURL().split(",")[1]');
          fs.writeFileSync(path.join(SHOTS, "qr-" + name + ".png"), Buffer.from(png, "base64"));
        }
        await shot("class-" + name);
        const url = await ev("__out");
        const present = await ev(`location.pathname+"#class/v1."+NHEngine.share.encodeText(JSON.stringify(["present","et-svm/width","et:6406531862049"]))`);
        await ev(`window.print=()=>document.body.append($ws(".nh-print-pack").cloneNode(true))`);
        for (const kind of ["student", "teacher", "revision"]) {
          await ev(`$ws("[data-pack]").value="${kind}";$ws("[data-class=print]").onclick()`);
          await send("Emulation.setEmulatedMedia", { media: "print" });
          ok(await ev(`[...document.body.children].filter(x=>x.getClientRects().length).every(x=>x.matches(".nh-print-pack")) &&
            $ws(".nh-print-pack").innerText.includes("Official answer")===${kind==="teacher"} &&
            !!$ws(".nh-writing-space")===${kind==="student"} &&
            !!$ws(".nh-print-pack .katex") && $ws(".nh-print-pack").querySelectorAll("article").length===${kind==="revision"?1:3}`), kind + " print content");
          const pdf = await send("Page.printToPDF", { paperWidth: 8.27, paperHeight: 11.69, displayHeaderFooter: false });
          if (SHOTS) fs.writeFileSync(path.join(SHOTS, kind + "-" + name + ".pdf"), Buffer.from(pdf.data, "base64"));
          await send("Emulation.setEmulatedMedia", { media: "" });
          await ev('$ws(".nh-print-pack").remove()');
        }
        await visit(url.replace(/^https?:\/\/[^\/]+\//, ""), ".nh-solve[open]");
        await setTheme();
        ok(await ev('$ws(".ns-page h2").innerText.includes("street") && fitsWS()'), "shared lesson in Solve");
        await ev('solve("next")');
        ok(await ev('$ws(".ns-page").innerText.includes("18 Dec 2025") && fitsWS()'), "shared question order");
        await visit(present.replace(/^https?:\/\/[^\/]+\//, ""), ".nh-solve[open]");
        await setTheme();
        ok(await ev('watchWS();solve("next");$ws(".ns-page").innerText.includes("18 Dec 2025") && cleanWS() && fitsWS()'), "old class link opens in Solve");
        const forged = await ev('NHEngine.share.encodeText(JSON.stringify(["solve","et:6406532297857"]))');
        await visit("mlt/endterm/#class/v1." + forged, ".nh-page h1");
        ok(await ev('$ws(".nh-page").innerText.includes("Class unavailable") && !$ws("dialog[open]")'), "reject protected class");
        console.log("checked class links, QR and print", name);
        await send("Emulation.setEmulatedMedia", { features: [{ name: "prefers-color-scheme", value: theme }] });
        await visit("", ".hub-find");
        where = "hub " + name;
        const key = async (value, modifiers = 0) => {
          await send("Input.dispatchKeyEvent", { type: "keyDown", key: value, modifiers });
          await send("Input.dispatchKeyEvent", { type: "keyUp", key: value, modifiers });
        };
        await key("/");
        await until('$ws(".hub-search[open] li a")', "search ready");
        await ev(`window.queryWS=text=>{
          const f=$ws(".hub-search input");
          f.value=text;f.dispatchEvent(new Event("input"));
          return [...document.querySelectorAll(".hub-search li a")].map(a=>a.getAttribute("href"));
        }`);
        ok(await ev('document.activeElement===$ws(".hub-search input") && fitsWS()'), "search focus and width");
        ok(await ev('performance.getEntriesByType("resource").every(e=>!e.name.includes("/assets/search/"))'), "opening search loads no course file");
        ok(await ev('queryWS("mlt").includes("/mlt/")'), "a course is found before its file arrives");
        await until('!/Searching/.test($ws(".hub-search p").textContent) && performance.getEntriesByType("resource").some(e=>e.name.endsWith("/assets/search/mlt-endterm.json"))', "course files loaded");
        for (const [term, target] of [["java board constructors","java/#topic/oop-dispatch/teacher/1"],["mlt lesson street","mlt/endterm/#topic/et-svm/lesson/width"],["mlf","mlf/"],["pdsa","pdsa/"],["mad 1","mad1/"],["mlt quiz 2","mlt/"],["6406531862049","mlt/endterm/#pyq/et:6406531862049"]]) {
          ok(await ev(`queryWS("${term}").includes("/${target}")`), "search " + term);
        }
        const { reserved } = require("../tools/build-search.js").load("mlt/endterm");
        ok(await ev(`${JSON.stringify([...reserved])}.every(id=>queryWS(id).length===0) && queryWS("13 Sep 2026").length===0`), "all unseen IDs and paper return zero results");
        await ev('queryWS("svm")');
        await key("ArrowDown");
        ok(await ev('document.activeElement===$ws(".hub-search li a") && fitsWS()'), "first result and layout");
        await shot("search-" + name);
        await key("Escape");
        await until('!$ws(".hub-search[open]") && document.activeElement===$ws(".hub-find")', "escape returns focus");
        await key("k", width === 360 ? 2 : 4);
        ok(await ev('!!$ws(".hub-search[open]")'), "command/control K");
        await ev('queryWS("mlt lesson street")');
        await key("Enter");
        await until('location.hash.endsWith("/lesson/width") && document.querySelector(".nh-lbody")', "search opens exact lesson");
        console.log("checked global search", name);


      }
    }
    await finish();
    return;
  }
  const engine = "mlt/endterm/#topic/et-pca/pyqs";
  const start = "[data-solve=start]";

  for (const width of [1280,360]) {
    await send("Emulation.setDeviceMetricsOverride", { width, height:width===360?800:900, deviceScaleFactor:width===360?2:1, mobile:width===360 });
    if (process.env.NH_PREVIEW_ROOT) {
      for (const route of ["oppe/"]) {
        await visit(route,"#nw");
        await overlay((route.split("/")[0]||"hub")+"-public-"+width);
      }
    }
    await visit("pdsa/#topic-divide-conquer/idea", ".vids .vid");
    ok(await ev(`$ws("details.vids").open===${width >= 600}`), "lesson video strip defaults by width");
    if (width === 360) ok(await ev('clickWS(".vids summary");$ws(".vids").open'), "mobile clips can be opened");
    await visit("mlt/endterm/#topic/et-svm/lesson/width",".nh-lbody");
    await overlay("lesson-"+width);
    if (width === 360) ok(await ev(`(l=>l.length===1 && Math.round(l[0].getBoundingClientRect().bottom)===innerHeight)([...document.querySelectorAll(".nh-bottom,.nh-qnav")].filter(b=>b.getClientRects().length)) && ![...document.querySelectorAll("#nw div")].some(d=>d.getClientRects().length) &&
      ["draw","focus"].every(w=>!!$ws('.nh-menu [data-write='+w+']'))`), "one bar on a phone: drawing and focus are in its menu");
    await visit(engine,start);
    const year = await ev(`(() => {
      const field = $ws("[data-f=year]");
      field.selectedIndex = 1;
      field.dispatchEvent(new Event("change", { bubbles:true }));
      clickWS("[data-v=unsolved]");
      return field.value;
    })()`);
    await visit("mlt/endterm/#topic/et-svm/pyqs",start);
    ok(await ev(`!$ws("[data-f=year]").value && $ws("[data-v=unsolved]").ariaPressed==="false"`),"filters are topic-local");
    await visit(engine,start);
    ok(year && await ev(`$ws("[data-f=year]").value===${JSON.stringify(year)} && $ws("[data-v=unsolved]").ariaPressed==="true" &&
      [...document.querySelectorAll("[data-q-wrap]:not([hidden])")].every(w=>w.dataset.year===$ws("[data-f=year]").value)`),"filters restored on return");
    await ev('clickWS("[data-act=clear]");true');
    await overlay("pyq-"+width);
    /* a question in focus is waiting: D is its fourth choice, not the drawing tool */
    ok(await ev(`(()=>{ const card=[...document.querySelectorAll(".nh-q")].find(c=>c.checkVisibility() && c.querySelector('.nh-opt[data-pos="3"] input:not(:disabled):not(:checked)')); if(!card)return false;
      card.setAttribute("tabindex","-1"); card.focus({preventScroll:true}); keyWS("d"); const right=card.querySelector('.nh-opt[data-pos="3"] input').checked && $ws("#nw canvas").hidden;
      card.querySelector('.nh-opt[data-pos="3"] input').checked=false; return right; })()`),"D answers the question in focus and opens no canvas");
    for (const theme of ["light","dark"]) {
      const name=width+"-"+theme;
      await visit(engine, start);
      where += " "+name;
      await ev(`document.documentElement.dataset.theme="${theme}";
        const cardsWS=[...document.querySelectorAll('[data-q-wrap]')];
        solve("start");
        const qsWS=nhApp.discover("et-pca","et");
        const qWS=qsWS.find(q=>q.type==="MCQ" && q.sol?.steps?.length>=2);
        const indexWS=cardsWS.findIndex(c=>c.dataset.uid===qWS.uid);
        $ws('#ns-grid').children[indexWS].click();
        window.uidWS=$ws('.ns-page [data-uid]').dataset.uid;
        window.cardWS=$ws('.ns-page').firstElementChild;
        $ws(".ns-page").scrollTop=64;window.topWS=$ws(".ns-page").scrollTop;
        watchWS();true`);
      if (width === 360) ok(await ev(`(()=>{const b=$ws("[data-nw=draw]").getBoundingClientRect(),p=$ws(".ns-page").getBoundingClientRect();return b.width>=40&&b.bottom<=p.bottom+1&&!$ws("[data-nw=focus]").getClientRects().length})()`), "one pen button in Solve, clear of its Prev and Next");
      await overlay("solve-"+name);
      ok(await ev('cleanWS() && cardWS===$ws(".ns-page").firstElementChild && topWS===$ws(".ns-page").scrollTop'),"same Solve card and scroll");
      await ev('solve("exit");true');
      // Exercise the real teacher mount even when this pack has no teacher manifest.
      ok(await ev(`(async()=>{
        await nhApp.files("lesson");
        const T=NHEngine.teacher, m=nhApp.manifest.topics.find(t=>t.id==="et-pca");
        const entry={board:[{title:"Class",ask:"Try it"}]};
        const app={...nhApp,data:{...nhApp.data,teacher:{[m.id]:entry}}};
        const root=document.createElement("div");
        root.innerHTML=T.page(app,m,entry,entry.board);
        document.body.append(root);
        const cleanup=T.mount(root,app,m,nhApp.data.topics[m.id],[qWS]);
        const box=root.querySelector(".nh-try");
        box.open=true;box.dispatchEvent(new Event("toggle"));
        const p=NHEngine.quiz.present(qWS,0);
        box.querySelectorAll(".nh-opt input")[p.options.findIndex(o=>!p.keyLetters().includes(o.letter))].click();
        box.querySelector("[data-act=submit]").click();
        await new Promise(r=>setTimeout(r,80));
        const wrong=!!box.querySelector('.nh-opt[data-verdict="wrong"]');
        cleanup();root.remove();return wrong && cleanWS();
      })()`),"teacher board wrong attempt writes absolutely nothing");
      console.log("checked",where);
    }
    await visit("mlt/endterm/#mock","[data-a=start]");
    await ev('($ws("[data-a=resume]")||$ws("[data-a=start]")).click()');
    await until('$ws(".nh-mq-h")',"active mock");
    await overlay("mock-"+width);
    for (const site of ["java/#topic/oop-dispatch/pyqs","mlf/#topic/eigen-diagonalization/pyqs","mad1/#topic/flask-core/pyqs","pdsa/#topic-trees/pyqs","mlt/#t-linear-regression"]) {
      await visit(site,start);
      await ev('if(window.TopicTabs)TopicTabs.show("pyqs");solve("start");true');
      await overlay(site.split("/")[0]+"-"+width);
      ok(await ev('solve("exit"); !!$ws("body>#nw") && !document.querySelector("dialog.nh-solve")'),"return to browse");
    }
  }
  await finish();
  async function finish() {
  ch.proc.kill(); await srv.stop();
  console.log("workspace_browser_test: " + checks + " checks, " + problems.length + " problems");
  if (problems.length) { console.log(problems.slice(0, 60).join("\n")); process.exit(1); }
  process.exit(0);
  }
})().catch(e => { console.error(where, e); process.exit(2); });
