/* The MLF End term on the finished build, in headless Chrome, at 1280x800 (light) and 360x740 (dark). About half a minute.
 *  - every lesson in steps: one step on screen, Continue moves on, Read all shows them all
 *  - the pencil in the lesson bar and on a question: in its bar, over nothing, nothing over it; one press opens the canvas, a stroke leaves ink
 *    and the next press closes it; until then no drawing tool floats on the page
 *  - on a laptop a lesson stands in the middle, wide and in larger type; the page never shows through the top bar once a choice is picked
 *  - /key-ledger/ lists every entry of the exam, and its link opens the question
 *  - questions with a disputed key: one of this exam, and one of Quiz 1 where no choice listed is right. Marked for nobody, note shown
 *  - every past question of every topic: words, maths, tables and SVG drawings, and not one <img>
 *  - everywhere: no <img>, no console error, no failed file, no KaTeX error, no raw TeX, nothing scrolls sideways
 * Usage: npm run gate (leaves dist/), then node tests/mlf-et_smoke_browser_check.js [folder] [--shots DIR] */
"use strict";
const fs = require("node:fs"), path = require("node:path"), vm = require("node:vm"), { open, sleep } = require("./chrome.js");
const args = process.argv.slice(2), at = args.indexOf("--shots"), SHOTS = at < 0 ? null : args.splice(at, 2)[1];
const ROOT = path.resolve(args[0] || path.join(__dirname, "../dist"));
const EXAM = "/mlf/et/", QUIZ = "/mlf/q1/", LEDGER = "/key-ledger/";
const problems = [];
let checks = 0, where = "";
const ok = (good, what) => { checks++; if (!good) problems.push(where + ": " + what); };

/* the questions of one exam's packs in the build */
function questions(dir) {
  const out = [], walk = d => fs.readdirSync(d, { withFileTypes: true }).flatMap(f => (f.isDirectory() ? walk(path.join(d, f.name)) : [path.join(d, f.name)]));
  for (const f of walk(path.join(ROOT, dir, "js/data/pyqs"))) vm.runInNewContext(fs.readFileSync(f, "utf8"), { APP: { registerPack: (exam, topic, pack) => out.push(...pack.pyqs) } });
  return out;
}

/* ---- code that runs in the page ---- */
const HELPERS = `window.T = {
  seen: e => { const b = e.getBoundingClientRect(), s = getComputedStyle(e); return b.width > 0 && b.height > 0 && s.visibility !== "hidden" && +s.opacity > 0; },
  /* what is wrong with the words and the maths on the page */
  text(root) {
    const bad = [...root.querySelectorAll(".katex-error")].map(e => "KaTeX: " + e.textContent.slice(0, 60)), w = document.createTreeWalker(root, NodeFilter.SHOW_TEXT);
    for (let n; (n = w.nextNode());) if (!n.parentElement.closest(".katex,code,pre,script,style") && /\\$[^$]+\\$|\\\\(?:frac|begin|sqrt|lVert)|\\bundefined\\b|\\bNaN\\b|\\[object /.test(n.data)) bad.push("raw text: " + n.data.trim().slice(0, 60));
    return bad.slice(0, 3);
  },
  wide: () => document.documentElement.scrollWidth - document.documentElement.clientWidth,
  /* the pencil: "" when it sits in its bar with nothing over or under it */
  pencil(b) {
    if (!b || !T.seen(b)) return "no pencil";
    b.scrollIntoView({ block: "center", behavior: "instant" });
    const r = b.getBoundingClientRect(), say = e => e.tagName.toLowerCase() + "." + e.className + " " + (e.textContent || "").trim().slice(0, 30);
    if (r.width < 24 || r.height < 24) return "only " + r.width + "x" + r.height;
    if (r.left < 0 || r.right > document.documentElement.clientWidth) return "off the side of the screen";
    for (let e = b; e && e !== document.body; e = e.parentElement) if (getComputedStyle(e).position === "fixed") return "it floats: " + say(e);
    for (const [x, y] of [[.5, .5], [.15, .15], [.85, .15], [.15, .85], [.85, .85]]) { const top = document.elementFromPoint(r.left + r.width * x, r.top + r.height * y); if (!b.contains(top)) return "covered by " + (top ? say(top) : "nothing"); }
    for (const e of document.querySelectorAll("#nh-root :is(button, a, input, label, summary, h2, h3, p, li, legend)")) {
      if (e === b || e.contains(b) || b.contains(e) || !T.seen(e)) continue;
      const q = e.getBoundingClientRect();
      if (Math.min(q.right, r.right) - Math.max(q.left, r.left) > 1 && Math.min(q.bottom, r.bottom) - Math.max(q.top, r.top) > 1) return "it lies on " + say(e);
    }
    return "";
  },
  tools: () => [...document.querySelectorAll("#nw > div, #nw > canvas")].filter(T.seen),
  ink: () => { const c = document.querySelector("#nw canvas"); if (!c.width) return 0; const d = c.getContext("2d").getImageData(0, 0, c.width, c.height).data; let n = 0; for (let i = 3; i < d.length; i += 4) if (d[i]) n++; return n; }
}; true`;
const STEP = `document.querySelector('.nh-fs:not([hidden])')`;

(async () => {
  const entries = JSON.parse(fs.readFileSync(path.join(ROOT, "key-ledger/entries.json"), "utf8")).filter(x => x.exam === "mlf-et");
  const noneRight = questions("mlf/q1").filter(q => q.sol && q.sol.keyNote && q.sol.keyNote.answer && !q.sol.keyNote.answer.length);
  const inExam = new Map(questions("mlf/et").map(q => [q.id, q])), disputed = entries.map(x => inExam.get(x.id)).find(q => q.type === "MCQ" && q.sol.keyNote.answer.length);
  const c = await open(ROOT);
  const go = async (to, ready) => { c.errors.length = 0; await c.goto(to, ready); await c.run(HELPERS); };
  const clean = async (root = "#nh-main") => {
    for (const bad of await c.run(`T.text(document.querySelector(${JSON.stringify(root)}))`)) ok(false, bad);
    const wide = await c.run("T.wide()");
    ok(wide <= 0, "scrolls sideways by " + wide);
    const pictures = await c.run("[...document.images].map(e=>e.getAttribute('src')).slice(0,3)");
    ok(!pictures.length, "a picture file is on the page: " + pictures.join(", "));
    ok(!c.errors.length, c.errors.splice(0).slice(0, 3).join(" | "));
  };
  const mouse = (type, x, y, buttons) => c.send("Input.dispatchMouseEvent", { type, x, y, button: "left", buttons, clickCount: type === "mouseMoved" ? 0 : 1 });
  const press = async selector => {
    const p = await c.run(`(()=>{const b=${selector}.getBoundingClientRect();return [b.left+b.width/2,b.top+b.height/2]})()`);
    await mouse("mousePressed", ...p, 1); await mouse("mouseReleased", ...p, 0); await sleep(80);
  };
  const shot = async name => { if (SHOTS) { fs.mkdirSync(SHOTS, { recursive: true }); await c.shot(path.join(SHOTS, name + ".png")); } };
  async function pencil(selector, name) {
    const one = `[...document.querySelectorAll(${JSON.stringify(selector)})].find(T.seen)`;
    ok(await c.run("T.tools().length") === 0, name + ": drawing tools float on the page before the pencil is pressed");
    const wrong = await c.run(`T.pencil(${one})`);
    ok(!wrong, name + ": " + wrong);
    await shot(name);
    if (wrong === "no pencil") return;
    await press(one);
    const box = await c.run("(()=>{const l=T.tools();return l.length>1&&l.every(e=>{const b=e.getBoundingClientRect();return b.left>=0&&b.right<=innerWidth&&b.top>=0&&b.bottom<=innerHeight})})()");
    ok(box, name + ": the pencil does not open the canvas and its tools on the screen");
    const before = await c.run("T.ink()"), size = await c.run("[innerWidth,innerHeight]");
    await mouse("mousePressed", size[0] * .3, size[1] * .4, 1);
    for (let i = 1; i <= 6; i++) await mouse("mouseMoved", size[0] * (.3 + i * .05), size[1] * (.4 + i * .02), 1);
    await mouse("mouseReleased", size[0] * .6, size[1] * .52, 0);
    ok(await c.run("T.ink()") > before + 50, name + ": a stroke leaves no ink");
    await shot(name + "-drawing");
    await press(`document.querySelector("#nw [data-nw=clear]")`);
    ok(await c.run("T.ink()") === 0, name + ": Clear leaves ink");
    await press(`document.querySelector("#nw [data-nw=draw]")`);
    ok(await c.run("T.tools().length") === 0, name + ": the drawing tools stay after they are closed");
  }
  /* pick a choice, submit: nobody's mark, the note is out, and no trace among the mistakes */
  async function uncounted(dir, exam, q, name, says) {
    const uid = exam + ":" + q.id;
    where = dir + " disputed question at " + (await c.run("innerWidth"));
    await go(dir + "#pyq/" + uid, "document.querySelector('.nh-q .nh-opt')");
    ok(await c.run(`!!document.querySelector('.nh-badge[data-key=disputed]')`), "it is not marked Key disputed before the answer");
    const official = [].concat(q.key).map(Number), shown = await c.run(`document.querySelectorAll('.nh-q .nh-opt').length`);
    ok(shown === q.options.length, "it shows " + shown + " of " + q.options.length + " choices");
    await c.run(`(document.querySelector('.nh-q .nh-opt input').click(),true)`);
    await c.run(`(document.querySelector('.nh-q [data-act=submit]').click(),true)`);
    await c.until(`document.querySelector('.nh-q .nh-verdict')`);
    const m = await c.run(`(()=>{const q=document.querySelector('.nh-q'),v=q.querySelector('.nh-verdict');return {v:v.dataset.v,text:v.innerText,note:!!q.querySelector('.nh-keynote'),right:q.querySelectorAll('.nh-opt[data-verdict=key]').length,named:(q.innerText.match(/In the official key/g)||[]).length,said:q.innerText.includes("not counted, for you or against you")}})()`);
    ok(m.v === "unscored" && /Not counted/.test(m.text), "after an answer it says: " + m.text);
    ok(says.test(m.text), "the reason given is: " + m.text);
    ok(m.note && m.said, "the note with both answers is missing");
    ok(m.right === q.sol.keyNote.answer.length, m.right + " choices are marked right, the maths gives " + q.sol.keyNote.answer.length);
    ok(m.named === official.filter(i => ![].concat(q.sol.keyNote.answer).includes(i)).length, "the official choice is not named");
    await clean();
    await c.run(`document.querySelector('.nh-q .nh-verdict').scrollIntoView({block:'center',behavior:'instant'})`);
    await shot(name);
  }

  try {
    for (const [width, height, dark] of [[1280, 800, false], [360, 740, true]]) {
      const size = width + (dark ? "-dark" : "-light");
      await c.dark(dark); await c.size(width, height);
      where = EXAM + " at " + width;
      await go(EXAM, "window.nhApp && document.querySelector('#nh-main .nh-page')");
      await clean();
      /* the lessons, moving inside the page as a student does */
      const topics = await c.run("nhApp.manifest.topics.map(t=>t.id)");
      let lessons = 0;
      for (const topic of topics) {
        await c.run(`(location.hash="#topic/${topic}",true)`);
        await c.until(`nhApp.data.topics["${topic}"]`);   /* its lessons, not only the outline */
        for (const s of await c.run(`nhApp.data.sectionsOf("${topic}").map(s=>({id:s.id,steps:(s.flow||[]).length}))`)) {
          where = topic + "/" + s.id + " at " + width; lessons++;
          ok(s.steps > 1, "not a lesson in steps");
          if (s.steps < 2) continue;
          await c.run(`(window.__last=document.querySelector('.nh-flow'),location.hash="#topic/${topic}/lesson/${s.id}",true)`);
          await c.until(`(f=>f&&f!==window.__last&&f.querySelectorAll('.nh-fs').length===${s.steps})(document.querySelector('.nh-flow'))`);
          await c.until(`${STEP} && !T.text(document.querySelector('.nh-flow')).length`, 4000).catch(() => {});   /* what stays wrong is reported below */
          /* a step fades in, so each of these may take a moment */
          const shows = (test, what) => c.until(`(l=>${test})([...document.querySelectorAll('.nh-fs')].filter(T.seen).map(e=>+e.dataset.step))`, 2000).then(() => ok(true), () => ok(false, what));
          await shows("l.length===1&&l[0]===0", "it does not open on step 1 alone");
          await c.run(`(document.querySelector('.nh-flow-go [data-flow=on]').click(),true)`);
          await shows("l.length===1&&l[0]===1", "Continue does not go to step 2");
          await c.run(`(document.querySelector('.nh-flow [data-flow=all]').click(),true)`);
          await shows("l.length===" + s.steps, "Read all does not show the " + s.steps + " steps");
          await clean();
          await c.run(`(document.querySelector('.nh-flow [data-flow=all]').click(),true)`);
          if (lessons === 1) await pencil(".nh-flow-bar .nh-drawb", "lesson-" + size);
          if (lessons === 1 && width > 1000) for (const rail of ["with the topics", "without them"]) {
            const m = await c.run(`(()=>{const p=document.querySelector('.nh-page').getBoundingClientRect(),f=document.querySelector('.nh-flow').getBoundingClientRect(),r=document.querySelector('.nh-rail').getBoundingClientRect(),w=document.documentElement.clientWidth;
              return {left:Math.round(p.left-r.right),right:Math.round(w-p.right),lesson:Math.round(f.width),gap:Math.round(p.right-f.right),type:parseFloat(getComputedStyle(document.querySelector('.nh-flow')).fontSize)}})()`);
            ok(Math.abs(m.left - m.right) <= 2 && m.gap <= 16, "the lesson is not in the middle " + rail + ": " + JSON.stringify(m));
            ok(m.lesson >= 700 && m.type >= 20, "the lesson is small " + rail + ": " + JSON.stringify(m));
            await c.run("(document.querySelector('[data-drawer]').click(),true)");
          }
        }
      }
      where = EXAM + " at " + width;
      ok(lessons >= topics.length, "only " + lessons + " lessons");
      let shown = 0;
      for (const topic of topics) {
        where = topic + "/pyqs at " + width;
        await c.run(`(window.__last=document.querySelector('#nh-main .nh-page'),location.hash="#topic/${topic}/pyqs",true)`);
        await c.until("(p=>p&&p!==window.__last&&p.querySelector('[data-q-wrap] .nh-q *'))(document.querySelector('#nh-main .nh-page'))");
        await c.until("!T.text(document.querySelector('#nh-main')).length", 4000).catch(() => {});
        const n = await c.run("document.querySelectorAll('#nh-main .nh-q').length");
        ok(n > 0, "no questions");
        shown += n;
        await clean();
      }
      where = "a question at " + width;
      await go(EXAM + "#topic/" + topics[0] + "/pyqs", "document.querySelector('.nh-q .nh-opt')");
      await pencil(".nh-q .nh-drawb", "question-" + size);
      await clean();

      where = "a picked choice at " + width;
      await go(EXAM + "#pyq/et:" + disputed.id, "document.querySelector('.nh-q .nh-opt')");
      await c.run("(document.querySelector('.nh-q .nh-opt input').click(),true)"); await sleep(500);
      ok(await c.run("getComputedStyle(document.querySelector('.nh-top')).opacity") === "1", "the page shows through the top bar once a choice is picked");

      where = LEDGER + " at " + width;
      await go(LEDGER, "document.querySelector('main article.q')");
      await c.until("!T.text(document.querySelector('main')).length", 4000).catch(() => {});
      ok(entries.length && await c.run(`document.querySelectorAll('section[id="mlf-et"] article.q').length`) === entries.length, "it does not list the " + entries.length + " questions of this exam");
      ok(await c.run(`document.querySelectorAll('main .katex').length`) > 0, "no maths is drawn");
      ok(await c.run(`[...document.querySelectorAll('section[id="mlf-et"] a.check')].some(a=>a.getAttribute('href')===${JSON.stringify(EXAM + "#pyq/et:" + disputed.id)})`), "no link to the question");
      await clean("main");
      await shot("ledger-" + size);

      await uncounted(EXAM, "et", disputed, "disputed-" + size, /maths/);
      ok(noneRight.length > 0, "no question without a right choice in " + QUIZ);
      if (noneRight.length) await uncounted(QUIZ, "q1", noneRight[0], "none-right-" + size, /none of the choices is right/);
      console.log(width + "x" + height + (dark ? " dark" : " light") + ": " + lessons + " lessons, " + shown + " past questions, the pencil twice, " + entries.length + " ledger entries, 2 disputed questions");
    }
  } finally { await c.close(); }
  for (const p of problems) console.log("FAIL " + p);
  console.log("mlf-et_smoke_browser_check: " + checks + " checks, " + problems.length + " problems");
  process.exitCode = problems.length ? 1 : 0;
})().catch(e => { console.error(where, e); process.exit(1); });
