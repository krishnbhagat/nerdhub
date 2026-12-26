/* The Foundation End terms (Maths 2, Stats 1, Maths 1, Stats 2, CT) on the finished build, in headless Chrome, at 360x740 (dark) and 1280x800 (light).
 *  - the home page, the guide, the search index, the sitemap and each course's way back lead to and from each
 *  - course home, topic pages, a past question with its solution, cheat sheet, PYQ Proof, Timed paper, study page: no console error,
 *    no KaTeX error or raw TeX, nothing sideways or cut off, SVG drawings with a size and on the screen, no <img> and no picture file
 *  - PYQ Proof shows nothing of the reserved papers until the student reveals them, then both sittings
 *  - the Timed paper never holds a reserved question, also after the reveal
 *  - /key-ledger/ lists the disputed questions, and in the app each says "Not counted"
 *  - the pencil sits in its bar and opens the canvas with its tools docked
 *  - at 360: every past question, answered, with every step of its solution open
 * Which questions are reserved is read from the build; no id or text of theirs is written here, and none is printed.
 * Usage: npm run gate (leaves dist/), then node tests/foundation_et_browser_test.js [folder] [--shots DIR] */
"use strict";
const fs = require("node:fs"), path = require("node:path"), vm = require("node:vm"), { open, sleep } = require("./chrome.js");
const args = process.argv.slice(2), at = args.indexOf("--shots"), SHOTS = at < 0 ? null : args.splice(at, 2)[1];
const ROOT = path.resolve(args[0] || path.join(__dirname, "../dist"));
const COURSES = ["math2", "stats1", "math1", "stats2", "ct"], DISPUTED = ["math2", "math1", "ct"], SITE = "https://nerdhub.tech";
const SIZES = [[360, 740, true], [1280, 800, false]];
const OWN = /\/(favicon\.ico|icons\/icon-[a-z0-9-]+\.png)$/;   /* the browser's own fetches: the manifest's icons, and favicon.ico for a page that names none */
const RASTER = /\.(png|jpe?g|gif|webp|avif|bmp|ico)(\?|#|$)/i;
const problems = new Map();   /* what is wrong -> where, so one fault on many pages is one line */
const notes = new Set();
let checks = 0, where = "start";
const ok = (good, what) => { checks++; if (!good) { const l = problems.get(what) || []; l.push(where); problems.set(what, l); } return !!good; };

/* ---- what the build holds ---- */
const day = paper => Date.parse(paper.replace(/ (FN|AN)$/, ""));
const flat = s => String(s).toLowerCase().replace(/[^a-z0-9]+/g, "");
const words = q => [q.parent && q.parent.text, q.stem, ...(q.options || []).map(o => (typeof o === "string" ? o : o.text))].filter(Boolean).join("\n");
function course(slug) {
  const dir = path.join(ROOT, slug, "et/js/data"), packs = [], APP = { registerPack: (exam, topic, pack) => packs.push(...pack.pyqs.map(q => Object.assign({ topic }, q))) };
  const box = vm.createContext({ APP });
  for (const f of ["manifest.js", "counts.js", "backtest.js", ...fs.readdirSync(path.join(dir, "pyqs/et")).map(f => "pyqs/et/" + f)]) vm.runInContext(fs.readFileSync(path.join(dir, f), "utf8"), box);
  const counts = APP.counts.exams.et, latest = Math.max(...counts.papers.map(day)), reserved = counts.papers.filter(p => day(p) === latest).sort();
  const held = packs.filter(q => reserved.includes(q.paper)), shown = packs.filter(q => !reserved.includes(q.paper));
  /* runs of words that only a reserved question has: finding one on a page is a leak */
  const elsewhere = flat(shown.map(words).join(" ")), prints = [];
  for (const q of held) for (const run of words(q).replace(/<svg[\s\S]*?<\/svg>/g, "\n").split(/\$\$?[^$]*\$\$?|<[^>]*>|[|\n`]/)) {
    const f = flat(run);
    if (f.length >= 30 && !elsewhere.includes(f)) prints.push({ id: q.id, f });
  }
  const disputed = packs.filter(q => q.sol && q.sol.keyNote && q.sol.keyNote.answer);
  return { slug, url: "/" + slug + "/et/", short: APP.manifest.short, topics: APP.manifest.topics.map(t => t.id), all: packs, held, shown, reserved, counts, prints, disputed, backtest: APP.backtest };
}

/* ---- code that runs in the page ---- */
const HELPERS = `window.T = {
  seen: e => { const b = e.getBoundingClientRect(), s = getComputedStyle(e); return b.width > 0 && b.height > 0 && s.visibility !== "hidden" && +s.opacity > 0; },
  name: e => e.tagName.toLowerCase() + (e.getAttribute("class") ? "." + e.getAttribute("class").trim().split(/\\s+/)[0] : ""),
  scrolls(e) { for (e = e.parentElement; e && e !== document.body; e = e.parentElement) { const o = getComputedStyle(e).overflowX; if ((o === "auto" || o === "scroll") && e.getBoundingClientRect().right <= innerWidth + 1) return true; } return false; },
  look(sel) {
    const root = document.querySelector(sel), bad = [], small = [], w = document.documentElement.clientWidth;
    if (!root) return { bad: ["nothing at " + sel], small, figures: 0 };
    for (const e of root.querySelectorAll(".katex-error")) bad.push("KaTeX error: " + (e.title || e.textContent).slice(0, 80));
    const walk = document.createTreeWalker(root, NodeFilter.SHOW_TEXT);
    for (let n; (n = walk.nextNode());) if (!n.parentElement.closest(".katex,code,pre,script,style,svg") && (/\\$[^$]+\\$|\\\\(?:frac|begin|sqrt|lVert)|\\bNaN\\b|\\[object /.test(n.data) || n.parentElement.textContent.trim() === "undefined")) bad.push("raw text: " + n.data.trim().slice(0, 60));
    const wide = document.documentElement.scrollWidth - w;
    if (wide > 0) bad.push("the page scrolls sideways by " + wide + "px");
    for (const e of root.querySelectorAll(".katex")) { const b = e.getBoundingClientRect(); if (b.width && (b.right > w + 1 || b.left < -1) && !T.scrolls(e)) bad.push("a formula is cut off at the side: " + e.textContent.slice(0, 50)); }
    let figures = 0;
    for (const s of root.querySelectorAll("svg")) {
      if (s.closest(".katex,button,summary,.nh-mark,[hidden]") || s.parentElement.closest("svg") || !s.getClientRects().length) continue;
      const b = s.getBoundingClientRect(), view = s.viewBox.baseVal;
      if (b.width < 40 && b.height < 40 && s.getAttribute("aria-hidden") === "true") continue;   /* an icon */
      figures++;
      if (!(b.width > 0 && b.height > 0)) bad.push("a figure with no size (" + T.name(s.parentElement) + ")");
      else if (b.right > w + 1 || b.left < -1) bad.push("a figure leaves the screen" + (T.scrolls(s) ? " inside a scrolling box" : "") + ": " + Math.round(b.width) + "px wide on " + w);
      if (view && view.width) {
        const scale = Math.min(b.width / view.width, b.height / view.height);
        const least = Math.min(99, ...[...s.querySelectorAll("text")].filter(t => t.textContent.trim()).map(t => parseFloat(getComputedStyle(t).fontSize) * scale));
        if (least < 8 && !s.closest("[aria-hidden=true]")) small.push("words in a figure drawn at " + least.toFixed(1) + "px");
      }
    }
    for (const e of root.querySelectorAll(".katex-display")) if (e.clientWidth && e.scrollWidth > e.clientWidth + 8 && /auto|scroll/.test(getComputedStyle(e).overflowX)) small.push("a formula has to be scrolled sideways to be read");
    return { bad: [...new Set(bad)].slice(0, 4), small: [...new Set(small)], figures };
  },
  pictures: () => [...document.querySelectorAll("img, picture, input[type=image], svg image")].map(e => "<" + e.tagName.toLowerCase() + "> " + (e.getAttribute("src") || e.getAttribute("href") || "")).concat(
    [...document.querySelectorAll("body *")].map(e => getComputedStyle(e).backgroundImage).filter(v => ${RASTER}.test(v.replace(/"?\\)/g, "?")) || /data:image\\/(png|jpe?g|gif|webp)/.test(v)),
    performance.getEntriesByType("resource").map(r => r.name).filter(n => ${RASTER}.test(n) && !${OWN}.test(n))).slice(0, 3),
  pencil(b) {
    if (!b || !T.seen(b)) return "no pencil";
    b.scrollIntoView({ block: "center", behavior: "instant" });
    const r = b.getBoundingClientRect();
    if (r.width < 24 || r.height < 24) return "only " + r.width + "x" + r.height;
    if (r.left < 0 || r.right > document.documentElement.clientWidth) return "off the side of the screen";
    for (let e = b; e && e !== document.body; e = e.parentElement) if (getComputedStyle(e).position === "fixed" && !e.matches(".nh-mock-top")) return "it floats: " + T.name(e);
    const top = document.elementFromPoint(r.left + r.width / 2, r.top + r.height / 2);
    return b.contains(top) ? "" : "covered by " + (top ? T.name(top) : "nothing");
  },
  tools: () => [...document.querySelectorAll("#nw > div, #nw > canvas")].filter(T.seen)
}; true`;

(async () => {
  const data = Object.fromEntries(COURSES.map(s => [s, course(s)]));
  const c = await open(ROOT);
  const go = async (to, ready) => { c.errors.length = 0; await c.goto(to, ready); await c.run(HELPERS); };
  const APP_READY = "window.nhApp && document.querySelector('#nh-main .nh-page')";
  /* a move inside the app: waits for a new page, then for what it should hold */
  const move = async (hash, holds = "true") => {
    await c.run(`(window.__last=document.querySelector('#nh-main .nh-page'),location.hash=${JSON.stringify(hash)},true)`);
    await c.until(`(p=>p&&p!==window.__last&&(${holds}))(document.querySelector('#nh-main .nh-page'))`);
  };
  const click = sel => c.run(`(e=>(e&&e.click(),!!e))(document.querySelector(${JSON.stringify(sel)}))`);
  /* the checks every page gets */
  const clean = async (root = "#nh-main") => {
    let seen = await c.run(`T.look(${JSON.stringify(root)})`);
    if (seen.bad.length) { await sleep(400); seen = await c.run(`T.look(${JSON.stringify(root)})`); }   /* maths is drawn a moment after the words */
    checks++;
    for (const bad of seen.bad) ok(false, bad);
    for (const s of seen.small) notes.add(where + ": " + s);
    const pictures = await c.run("T.pictures()");
    const fetched = c.network().urls.filter(u => RASTER.test(u) && !OWN.test(u)).slice(0, 3);
    for (const u of c.network().urls.filter(u => OWN.test(u))) notes.add("the browser itself fetched " + u);
    ok(!pictures.length, "a picture element or file on the page: " + pictures.join(", "));
    ok(!fetched.length, "a raster file was requested: " + fetched.join(", "));
    ok(!c.errors.length, "console: " + c.errors.splice(0).slice(0, 3).join(" | ").slice(0, 300));
    return seen;
  };
  const leaks = async (k, root = "#nh-main") => {
    const text = flat(await c.run(`document.querySelector(${JSON.stringify(root)}).textContent`));
    return [...new Set(k.prints.filter(p => text.includes(p.f)).map(p => p.id))];
  };
  const noLeak = async (k, root) => { const found = await leaks(k, root); ok(!found.length, "words of " + found.length + " reserved question(s) are on the page before the reveal"); };
  const shot = async name => {
    if (!SHOTS) return;
    fs.mkdirSync(SHOTS, { recursive: true });
    await c.run("(window.scrollTo(0,0),true)"); await sleep(250);
    const [w, h] = await c.run("[document.documentElement.clientWidth, Math.max(innerHeight, document.documentElement.scrollHeight)]");
    const png = await c.send("Page.captureScreenshot", { format: "png", captureBeyondViewport: true, clip: { x: 0, y: 0, width: w, height: Math.min(h, w < 700 ? 2400 : 1800), scale: 1 } });
    fs.writeFileSync(path.join(SHOTS, name + ".png"), Buffer.from(png.data, "base64"));
  };
  const fresh = async () => { await go("/404.html"); await c.run("(localStorage.clear(), sessionStorage.clear(), true)"); };
  /* answer the question on screen and open every step of its solution */
  async function answer(q) {
    await click(".nh-q [data-act=uncover]");
    if (q.type === "MCQ" || q.type === "MSQ") await click(".nh-q .nh-opt input");
    else await c.run(`(i=>{i.value="1";i.dispatchEvent(new Event("input",{bubbles:true}));return true})(document.querySelector('.nh-q .nh-input'))`);
    await click(".nh-q [data-act=submit]");
    if (!(await c.run("!!document.querySelector('.nh-q .nh-sol')"))) await click(".nh-q [data-act=submit]");
    await c.until("document.querySelector('.nh-q .nh-sol, .nh-q .nh-calm')");
    await click(".nh-q [data-act=allsteps]");
  }
  const card = id => `p.querySelector('.nh-q [data-act=submit]') && location.hash.endsWith(${JSON.stringify(":" + id)})`;
  async function pencil(sel, name) {
    ok((await c.run("T.tools().length")) === 0, name + ": drawing tools float before the pencil is pressed");
    const wrong = await c.run(`T.pencil([...document.querySelectorAll(${JSON.stringify(sel)})].find(T.seen))`);
    if (!ok(!wrong, name + ": the pencil is not in its bar: " + wrong)) return;
    await c.run(`([...document.querySelectorAll(${JSON.stringify(sel)})].find(T.seen).click(),true)`); await sleep(200);
    const d = await c.run(`(()=>{const l=T.tools(),bar=l.filter(e=>e.tagName==="DIV").pop(),b=bar&&bar.getBoundingClientRect();return {canvas:l.some(e=>e.tagName==="CANVAS"),inside:l.every(e=>{const r=e.getBoundingClientRect();return r.left>=0&&r.right<=innerWidth+1&&r.top>=0&&r.bottom<=innerHeight+1}),
      left:b&&Math.round(b.left),right:b&&Math.round(innerWidth-b.right),bottom:b&&Math.round(innerHeight-b.bottom),height:b&&Math.round(b.height),phone:innerWidth<700,under:(e=>e?Math.round(innerHeight-e.getBoundingClientRect().top):0)(document.querySelector('.nh-mock[data-phase=run] .nh-mock-bar'))}})()`);
    ok(d.canvas && d.inside, name + ": the pencil does not open the canvas and its tools on the screen");
    ok(d.phone ? d.left <= 1 && d.right <= 1 && d.bottom >= 0 && d.bottom <= (d.under ? 140 : 1) : d.right >= 0 && d.right < 140 && d.bottom >= 0 && d.bottom < 180 && d.height < 80, name + ": the tools are not docked at the edge " + JSON.stringify(d));
    await shot(name + "-draw");
    await click("#nw [data-nw=draw]");
    ok((await c.run("T.tools().length")) === 0, name + ": the drawing tools stay after they are closed");
  }

  try {
    const sitemap = fs.readFileSync(path.join(ROOT, "sitemap.xml"), "utf8"), search = fs.readFileSync(path.join(ROOT, "search-index.json"), "utf8");
    const entries = JSON.parse(fs.readFileSync(path.join(ROOT, "key-ledger/entries.json"), "utf8"));
    for (const s of COURSES) {
      const k = data[s]; where = s + " data";
      ok(k.reserved.length === 2 && /FN$/.test(k.reserved.find(p => / FN$/.test(p)) || "") && !!k.reserved.find(p => / AN$/.test(p)), "the reserved papers are not the FN and AN sittings of one day: " + k.reserved);
      ok(k.held.length > 0 && k.prints.length > 0, "no reserved question to guard");
      ok(sitemap.includes("<loc>" + SITE + k.url + "study/</loc>"), "sitemap.xml does not list the study page");
      ok(sitemap.includes("<loc>" + SITE + k.url + "</loc>"), "sitemap.xml does not list the course page");
      ok(search.includes('"' + k.url.slice(1) + '"'), "search-index.json does not list the course");
    }

    for (const [width, height, dark] of SIZES) {
      const size = width + (dark ? "-dark" : "-light"), phone = width < 700;
      await c.dark(dark); await c.size(width, height);
      await fresh();

      for (const page of ["/", "/guide/"]) {
        where = page + " " + size;
        await go(page);
        await clean("body");
        for (const s of COURSES) {
          const link = `[...document.querySelectorAll('a[href="${data[s].url}"]')]`;
          ok(await c.run(`${link}.some(a=>a.getClientRects().length)`), "no visible link to " + data[s].url);
        }
        if (page === "/") for (const s of COURSES) {   /* the counts on a home card are typed into index.html: hold them to the build */
          const k = data[s], want = `${k.topics.length} topics · ${k.counts.pyqs} past questions · ${k.counts.papers.length} papers · ${k.counts.marks} marks`;
          ok(await c.run(`document.querySelector('.card[data-subject="${s}"] .card__facts')?.textContent === ${JSON.stringify(want)}`), s + ": the home card's counts are not " + want);
        }
      }
      for (const s of COURSES) {   /* the link on the home page really leads there */
        where = "home to " + s + " " + size;
        await go("/");
        await click(`a[href="${data[s].url}"]`);
        await c.until(`location.pathname === ${JSON.stringify(data[s].url)} && window.nhApp && document.querySelector('#nh-main .nh-page')`).then(() => ok(true), () => ok(false, "the link does not open the course"));
      }

      for (const s of COURSES) {
        const k = data[s];
        const tag = n => s + "-" + n + "-" + size;
        where = k.url + " " + size;
        await go(k.url, APP_READY);
        await clean(); await noLeak(k);
        ok(await c.run("[...document.querySelectorAll('#nh-root a[href]')].some(a=>a.pathname==='/')"), "no way back to the home page");
        ok(await c.run("!!document.querySelector('#nh-main .nh-cover .nh-scene svg')"), "the course home has no cover drawing");
        await shot(tag("home"));

        /* topic pages and their past questions, before any reveal */
        let lessons = 0;
        const uids = new Set(), heldUids = new Set(k.held.map(q => "et:" + q.id));
        for (const topic of k.topics) {
          where = k.url + "#topic/" + topic + " " + size;
          await move("#topic/" + topic, "p.querySelector('h1,h2')");
          await clean(); await noLeak(k);
          where = k.url + "#topic/" + topic + "/pyqs " + size;
          await move("#topic/" + topic + "/pyqs", "p.querySelector('[data-q-wrap] .nh-q *')");
          await clean(); await noLeak(k);
          for (const u of await c.run("[...document.querySelectorAll('[data-q-wrap]')].map(e=>e.dataset.uid)")) uids.add(u);
          /* its lessons, where it has any: all steps open */
          for (const section of await c.run(`nhApp.data.sectionsOf(${JSON.stringify(topic)}).map(x=>x.id)`)) {
            where = k.url + "#topic/" + topic + "/lesson/" + section + " " + size;
            await move("#topic/" + topic + "/lesson/" + section, "p.querySelector('h1,h2,.nh-flow')");
            await click(".nh-flow [data-flow=all]");
            await clean(); await noLeak(k);
            lessons++;
          }
        }
        where = k.url + " topic lists " + size;
        ok(![...uids].some(u => heldUids.has(u)), "a reserved question is listed on a topic page");
        ok(uids.size === k.shown.length, "the topic pages list " + uids.size + " of " + k.shown.length + " past questions");

        where = k.url + "#cheat " + size;
        await go(k.url + "#cheat", APP_READY);
        await c.run("(document.querySelectorAll('#nh-main details').forEach(d=>d.open=true),true)");
        await c.idle(); await clean(); await noLeak(k);
        await shot(tag("cheat"));

        /* one question and its solution, with the pencil */
        const q = k.shown.find(x => /<svg/.test(JSON.stringify(x))) || k.shown[0];
        where = k.url + "#pyq/et:" + q.id + " " + size;
        await go(k.url + "#pyq/et:" + q.id, "document.querySelector('.nh-q [data-act=submit]')");
        await clean();
        await pencil(".nh-q .nh-drawb", tag("question"));
        await answer(q);
        ok(await c.run("!!document.querySelector('.nh-q .nh-sol .nh-step, .nh-q .nh-calm')"), "no solution after answering");
        const seen = await clean();
        if (/<svg/.test(JSON.stringify(q))) ok(seen.figures > 0, "the question's figure is not drawn");
        await shot(tag("question"));

        /* PYQ Proof */
        where = k.url + "#proof before the reveal " + size;
        await fresh();
        await go(k.url + "#proof", APP_READY + " && document.querySelector('[data-a=reveal]')");
        await clean(); await noLeak(k);
        ok(!c.network().urls.some(u => u.includes("/pyqs/")), "a question pack is fetched before the reveal");
        ok((await c.run("document.querySelectorAll('#nh-main .nh-q, #nh-main section.nh-card').length")) === 0, "question cards are on the page before the reveal");
        await shot(tag("proof"));

        where = k.url + "#mock before the reveal " + size;
        const scored = k.shown.filter(x => !(x.sol && x.sol.keyNote && x.sol.keyNote.answer));
        const chip = () => c.run("(e=>e&&+/\\((\\d+)\\)/.exec(e.textContent)[1])(document.querySelector('[data-which=all]'))");
        const paper = async (topic, label) => {
          await move("#home", "true");
          await c.run("(nhApp.store.update(s=>{delete s.prefs.mockRun}),true)");
          await move("#mock", "p.querySelector('[data-a=start]')");
          if (topic) await click(`[data-topic="${topic}"]`);
          await click('[data-min="120"]');
          await click("[data-a=start]");
          await c.until("document.querySelector('.nh-mock[data-phase=run]')");
          const ids = await c.run("nhApp.pref('mockRun').uids");
          ok(ids.length > 0, label + ": the paper is empty");
          ok(!ids.some(u => heldUids.has(u)), label + ": a reserved question is in the paper");
          return ids;
        };
        await go(k.url + "#mock", APP_READY + " && document.querySelector('[data-a=start]')");
        await clean(); await noLeak(k);
        ok((await chip()) === scored.length, "the set-up offers " + (await chip()) + " questions, the pool without the reserved and disputed ones is " + scored.length);
        await paper(null, "before the reveal");
        where = k.url + "#mock running " + size;
        await clean(); await noLeak(k);
        await pencil(".nh-mock-top .nh-drawb", tag("mock"));
        await shot(tag("mock"));

        where = k.url + "#proof after the reveal " + size;
        await fresh();
        await go(k.url + "#proof", APP_READY + " && document.querySelector('[data-a=reveal]')");
        await click("[data-a=reveal]");
        await c.until("document.querySelector('#nh-main section.nh-card')");
        await c.idle(); await clean();
        const cards = await c.run(`[...document.querySelectorAll('#nh-main section.nh-card')].map(e=>({head:e.querySelector('h3').textContent,id:((a=>a&&decodeURIComponent(a.hash).split(':').pop())(e.querySelector('a[href*="pyq/"]'))),stem:!!e.querySelector('.nh-prose')}))`);
        for (const sitting of k.reserved) ok(cards.some(x => x.head.startsWith(sitting)), "the revealed list has no " + sitting.slice(-2) + " sitting");
        const listed = new Set(cards.map(x => x.id));
        ok(cards.length === k.held.length && k.held.every(x => listed.has(String(x.id))), "it lists " + cards.length + " questions, the reserved papers hold " + k.held.length);
        ok(cards.every(x => x.stem), "a revealed question has no words");
        ok((await leaks(k)).length > 0, "the leak matcher finds nothing even after the reveal");
        await shot(tag("proof-revealed"));

        /* after the reveal the papers still stay out of the Timed paper */
        where = k.url + "#mock after the reveal " + size;
        await move("#mock", "p.querySelector('[data-a=start]')");
        ok((await chip()) === scored.length, "after the reveal the set-up offers " + (await chip()) + " questions, not " + scored.length);
        let drawn = 0;
        if (!phone) for (const topic of [null, null, null, ...k.topics]) {
          if (topic && !scored.some(x => x.topic === topic)) continue;
          drawn += (await paper(topic, "after the reveal, " + (topic || "all topics"))).length;
        } else drawn += (await paper(null, "after the reveal")).length;
        notes.add(s + " " + size + ": " + drawn + " Timed paper questions drawn after the reveal, none reserved unless listed below");

        where = k.url + "study/ " + size;
        await go(k.url + "study/", "document.querySelector('h1')");
        await c.run("(document.querySelectorAll('details').forEach(d=>d.open=true),true)");
        await clean("body"); await noLeak(k, "body");

        /* at 360 every question with its whole solution; on the wide screen those with a figure */
        await fresh();
        const list = k.all.filter(x => phone || /<svg/.test(JSON.stringify(x)));
        await go(k.url, APP_READY);
        let figures = 0, last = 0;
        for (const x of list) {
          where = k.url + "#pyq/et:" + x.id + " " + size;
          await sleep(60);   /* Chrome ignores changes of address past 200 in 10 seconds */
          await move("#pyq/et:" + x.id, card(x.id));
          await answer(x);
          const n = (await clean()).figures;
          figures += n;
          if (/<svg/.test(JSON.stringify(x))) { ok(n > 0, "the figure is not drawn"); if (last++ < 4) await shot(tag("figure-" + last)); }
        }
        console.log(s + " " + size + ": " + k.topics.length + " topics, " + list.length + " solutions opened, " + figures + " figures, " + lessons + " lessons, " + k.held.length + " reserved guarded");
      }

      /* the ledger and the disputed questions */
      await fresh();
      where = "/key-ledger/ " + size;
      await go("/key-ledger/", "document.querySelector('main article.q')");
      await clean("main");
      for (const s of DISPUTED) {
        const k = data[s], mine = entries.filter(e => e.exam === s + "-et");
        where = "/key-ledger/ " + s + " " + size;
        ok(mine.length > 0 && (await c.run(`document.querySelectorAll('section[id="${s}-et"] article.q').length`)) === mine.length, "it does not list the " + mine.length + " disputed questions of " + s);
        ok(mine.map(e => String(e.id)).sort().join() === k.disputed.map(x => String(x.id)).sort().join(), "the ledger and the key notes of " + s + " name different questions");
        for (const e of mine) ok(await c.run(`!!document.querySelector('a[href="${k.url}#pyq/et:${e.id}"]')`), "no link to " + e.id);
      }
      await shot("ledger-" + size);
      for (const s of DISPUTED) for (const x of data[s].disputed) {
        const k = data[s], href = k.url + "#pyq/et:" + x.id;
        where = href + " from the ledger " + size;
        await go("/key-ledger/", "document.querySelector('main article.q')");
        await click(`a[href="${href}"]`);
        await c.until("window.nhApp && document.querySelector('.nh-q [data-act=submit]')");
        await c.run(HELPERS);
        ok(await c.run("!!document.querySelector('.nh-badge[data-key=disputed]')"), "no Key disputed badge before the answer");
        await answer(x);
        const v = await c.run("(q=>({text:(q.querySelector('.nh-verdict')||{}).textContent||'',note:!!q.querySelector('.nh-keynote')}))(document.querySelector('.nh-q'))");
        ok(/Not counted/.test(v.text), "the verdict does not say Not counted: " + v.text.slice(0, 80));
        ok(v.note, "no disputed-key note");
        await clean();
        await shot(s + "-disputed-" + x.id + "-" + size);
      }
    }
  } catch (e) { ok(false, "stopped: " + String(e.message || e).slice(0, 200)); }
  finally { await c.close(); }
  for (const n of [...notes].slice(0, 60)) console.log("NOTE " + n);
  for (const [what, places] of problems) console.log("FAIL " + what + "\n     " + places.length + "x, first at " + places.slice(0, 4).join("; "));
  console.log("foundation_et_browser_test: " + checks + " checks, " + problems.size + " problems");
  process.exitCode = problems.size ? 1 : 0;
})().catch(e => { console.error(where, e.message || e); process.exit(1); });
