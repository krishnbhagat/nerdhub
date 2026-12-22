/* A look at the finished build, in both themes and at two widths, in headless Chrome (under 20 seconds). Every screen is saved as a
 * picture to be looked at, and fails on a console error, an uncaught page error, a missing file, a blank picture, or a sideways scroll.
 * Usage: npm run gate (leaves dist/), then node tests/design_look.js [folder for the pictures] [name, name ...]
 * The first eight are the preview set; --all also saves the other states and the older subjects. */
"use strict";
const fs = require("node:fs"), path = require("node:path"), { open, sleep } = require("./chrome.js");
const args = process.argv.slice(2), all = args.includes("--all"), [out = "/tmp/nerdhub-preview", ...only] = args.filter(a => a !== "--all");
const WIDE = [1280, 860], PHONE = [360, 740], OPTION = "document.querySelector('.nh-opt')", PYQS = "/mlf/et/#topic/et-eigen/pyqs";
/* answer the first one-choice question, starting from this choice, until its solution is out, and bring the verdict into view */
const answer = first => `(async()=>{const nap=n=>new Promise(r=>setTimeout(r,n)),find=()=>[...document.querySelectorAll('.nh-q')].find(q=>q.querySelector('.nh-opt input[type=radio]')),n=[...document.querySelectorAll('.nh-q')].indexOf(find()),card=()=>document.querySelectorAll('.nh-q')[n];
  for(let k=${first};k<${first}+4&&!card().querySelector('.nh-sol');k++){const o=card().querySelectorAll('.nh-opt');o[k%o.length].click();await nap(60);
    const go=[...card().querySelectorAll('button')].find(b=>/^(Check|Submit)/.test(b.textContent.trim()));if(go)go.click();await nap(250)}
  await nap(500);window.scrollTo(0,card().getBoundingClientRect().top+scrollY-(innerWidth<700?56:110));await nap(150)})()`;
const progress = `localStorage.setItem('pdsa-q2-v1',JSON.stringify({ans:Object.fromEntries([...Array(96)].map((_,i)=>[String(640653000000+i),{ok:i%4!==0,t:Date.now()-7e6}])),pins:{},prefs:{last:'#topic-graphs'},savedAt:Date.now()-7e6}));
  localStorage.setItem('nerdhub:mlf:v1',JSON.stringify({ans:Object.fromEntries([...Array(41)].map((_,i)=>['q2:x'+i,{ok:i%3!==0,t:Date.now()-9e7,pyq:true}])),pins:{},prefs:{}}));
  localStorage.setItem('nerdhub:hub:v1',JSON.stringify({term:['pdsa','mlf','java'],show:'all'}))`;
/* name, page, theme, size, what to wait for, what to do there */
const LOOKS = [
  ["home-dark", "/", "dark", WIDE, null, progress + ";location.reload()"],
  ["home-light", "/", "light", WIDE],
  ["home-mobile", "/", "dark", PHONE],
  ["exam-dark", PYQS, "dark", WIDE, OPTION, "document.querySelectorAll('.nh-opt')[1].click()"],
  ["exam-reveal", PYQS, "dark", WIDE, OPTION, answer(0)],
  ["cheat-dark", "/mlf/et/#cheat", "dark", WIDE, null, "(e=>e&&window.scrollTo(0,e.getBoundingClientRect().top+scrollY-150))(document.querySelector('.nh-bc'))"],
  ["exam-mobile", PYQS, "dark", PHONE, OPTION],
  ["study-dark", "/mlf/et/study/", "dark", WIDE, null, "window.scrollTo(0,0)"]
];
const MORE = [
  ["x-home-mid", "/", "dark", WIDE, null, "window.scrollTo(0,760)"],
  ["x-exam-light", PYQS, "light", WIDE, OPTION, answer(0)],
  ["x-exam-home", "/mlf/et/", "dark", WIDE],
  ["x-exam-home-light", "/mlf/et/", "light", WIDE],
  ["x-cheat-light", "/mlf/et/#cheat", "light", WIDE],
  ["x-reveal-mobile", PYQS, "light", PHONE, OPTION, answer(1)],
  ["x-exam-home-mobile", "/mlf/et/", "dark", PHONE],
  ["x-home-light-mobile", "/", "light", PHONE],
  ["x-cheat-top", "/mlf/et/#cheat", "dark", WIDE],
  ["x-study-topic", "/pdsa/study/graphs-pyq/", "light", WIDE, null, "window.scrollTo(0,300)"],
  ["x-pdsa", "/pdsa/", "dark", WIDE],
  ["x-java", "/java/", "dark", WIDE],
  ["x-java-light", "/java/", "light", WIDE],
  ["x-mlt", "/mlt/", "dark", WIDE],
  ["x-mad1", "/mad1/", "dark", WIDE],
  ["x-study-light", "/mlf/et/study/", "light", WIDE],
  ["x-404", "/404.html", "dark", WIDE],
  ["x-404-light", "/404.html", "light", PHONE],
  ["x-guide", "/guide/", "dark", WIDE]
];
(async () => {
  const started = Date.now(), problems = [];
  fs.mkdirSync(out, { recursive: true });
  const c = await open(path.join(__dirname, "../dist"));
  let shown = 0;
  try {
    for (const [name, page, theme, size, ready, act] of LOOKS.concat(all || only.length ? MORE : []).filter(l => !only.length || only.includes(l[0]))) {
      c.errors.length = 0;
      await c.size(...size);
      await c.dark(theme === "dark");
      await c.goto(page, ready || undefined);
      if (act) { await c.run(act).catch(e => { if (!/navigat|context/i.test(e.message)) throw e; }); await sleep(250); await c.until("document.readyState==='complete'"); }
      await c.run("document.fonts.ready.then(()=>1)");
      await sleep(120);   /* then let an entrance settle */
      await c.run("Promise.race([new Promise(r=>setTimeout(r,1500)),Promise.all(document.getAnimations().filter(a=>a.effect&&a.effect.getComputedTiming().iterations!==Infinity).map(a=>a.finished.catch(()=>0)))]).then(()=>1)");
      await sleep(120);
      const file = path.join(out, name + ".png");
      await c.shot(file);
      const wide = await c.run("document.documentElement.scrollWidth-innerWidth"), kb = Math.round(fs.statSync(file).size / 1024);
      problems.push(...c.errors.map(e => name + ": " + e));
      if (wide > 0) problems.push(name + ": scrolls sideways by " + wide);
      if (kb < 12) problems.push(name + ": looks blank (" + kb + " KB)");
      shown++;
    }
  } finally { await c.close(); }
  for (const p of problems) console.log("FAIL " + p);
  console.log("design_look: " + shown + " screens in " + out + ", " + problems.length + " problems, " + ((Date.now() - started) / 1000).toFixed(1) + "s");
  process.exit(problems.length ? 1 : 0);   /* Chrome and the server are closed; a kept-alive socket must not hold the script open */
})().catch(e => { console.error(e); process.exit(1); });
