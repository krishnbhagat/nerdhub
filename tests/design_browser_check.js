/* What a student meets first, on the finished build, in headless Chrome (about 20 seconds):
 *  - dark mode: no console error and no failed file on the hub, an exam page, two older subjects and a study page
 *  - 360x740: the first question of a topic shows its stem and its first option without scrolling, fixed bars take 64px at most,
 *    and nothing scrolls sideways
 *  - an exam page and a question page stay within their number of requests and decoded size
 * Usage: npm run gate (leaves dist/), then node tests/design_browser_check.js [folder] */
"use strict";
const path = require("node:path"), { open, sleep } = require("./chrome.js");
const ROOT = path.resolve(process.argv[2] || path.join(__dirname, "../dist"));
const PAGES = ["/", "/mlf/et/", "/pdsa/", "/java/", "/mlf/et/study/"], QUESTIONS = "/mlf/et/#topic/et-eigen/pyqs";
const LIMITS = { "/mlf/et/": [20, 1000], [QUESTIONS]: [40, 1300] };   /* requests, KB decoded */
const problems = [];
let checks = 0;
const ok = (good, what) => { checks++; if (!good) problems.push(what); };
/* the height of the screen covered by bars that stay put, each row counted once; a layer that lets taps through covers nothing */
const FIXED = `(()=>{const rows=new Set();for(const e of document.querySelectorAll('body *')){const s=getComputedStyle(e),b=e.getBoundingClientRect();
  if(!/fixed|sticky/.test(s.position)||s.pointerEvents==='none'||s.visibility==='hidden'||s.opacity==='0'||b.width<innerWidth/2||b.height<8||b.bottom<=0||b.top>=innerHeight)continue;
  if(s.position==='sticky'&&b.top>parseFloat(s.top||0)+1&&b.bottom<innerHeight-1)continue;
  for(let y=Math.max(0,Math.round(b.top));y<Math.min(innerHeight,Math.round(b.bottom));y++)rows.add(y)}return rows.size})()`;

(async () => {
  const c = await open(ROOT);
  try {
    await c.dark(true);
    for (const [width, height] of [[1280, 800], [360, 740]]) {
      await c.size(width, height);
      for (const page of PAGES.concat(QUESTIONS)) {
        const at = page + " at " + width;
        c.errors.length = 0;
        await c.goto(page, page.startsWith(QUESTIONS) ? "document.querySelector('.nh-opt')" : undefined);
        await sleep(300);
        const net = c.network(), kb = Math.round(net.decoded / 1024), look = await c.run(`({ wide: document.documentElement.scrollWidth - innerWidth, paper: (() => { const x = document.createElement('canvas').getContext('2d'); x.fillStyle = getComputedStyle(document.body).backgroundColor; x.fillRect(0, 0, 1, 1); return [...x.getImageData(0, 0, 1, 1).data]; })() })`);
        ok(!c.errors.length, at + ": " + c.errors.slice(0, 3).join(" | "));
        ok(look.wide <= 0, at + ": scrolls sideways by " + look.wide);
        ok(look.paper[3] === 255 && Math.max(...look.paper.slice(0, 3)) < 80, at + ": not dark, " + look.paper);
        if (LIMITS[page]) ok(net.requests <= LIMITS[page][0] && kb <= LIMITS[page][1], at + ": " + net.requests + " requests, " + kb + " KB");
        let line = net.requests + " requests, " + kb + " KB";
        if (page === QUESTIONS && width === 360) {
          const m = await c.run(`(()=>{const at=s=>{const b=document.querySelector(s).getBoundingClientRect();return [Math.round(b.top),Math.round(b.bottom)]};return {stem:at('.nh-q-stem'),option:at('.nh-opt')}})()`);
          const fixed = await c.run(FIXED);
          ok(m.stem[0] >= 0 && m.stem[1] < height - fixed, at + ": the first stem ends at " + m.stem[1]);
          ok(m.option[0] >= m.stem[1] && m.option[1] < height - fixed, at + ": the first option ends at " + m.option[1]);
          ok(fixed > 0 && fixed <= 64, at + ": fixed bars take " + fixed + "px");
          line += "; stem " + m.stem.join("-") + ", first option " + m.option.join("-") + ", fixed bars " + fixed + "px";
        }
        console.log(at + ": " + line);
      }
    }
  } finally { await c.close(); }
  for (const p of problems) console.log("FAIL " + p);
  console.log("design_browser_check: " + checks + " checks, " + problems.length + " problems");
  process.exitCode = problems.length ? 1 : 0;
})().catch(e => { console.error(e); process.exit(1); });
