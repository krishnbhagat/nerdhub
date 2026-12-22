import { progressKey, progressStore } from "./progress.js";
import { study } from "./learn.js";
import { example } from "./examples.js";
import { starter, variations } from "./extensions.js";
import { execute, stop } from "./runtime.js";

const $ = (s) => document.querySelector(s);
const app = $("#app");
const esc = (s) =>
  String(s)
    .replaceAll("&", "&amp;")
    .replaceAll("<", "&lt;")
    .replaceAll(">", "&gt;")
    .replaceAll('"', "&quot;");
const svg = (d, fill) =>
  `<svg class="ico" viewBox="0 0 24 24" aria-hidden="true" fill="${fill || "none"}" stroke="currentColor" stroke-width="1.8" stroke-linejoin="round" stroke-linecap="round"><path d="${d}"/></svg>`;
const icon = {
  star: svg("M12 3.6l2.6 5.3 5.8.8-4.2 4.1 1 5.8-5.2-2.7-5.2 2.7 1-5.8-4.2-4.1 5.8-.8z"),
  expand: svg("M4 9V4h5m6 0h5v5m0 6v5h-5m-6 0H4v-5"),
  play: svg("M8 5.5v13l10.5-6.5z", "currentColor"),
};
const pad = (n) => String(n).padStart(2, "0");

let db = {},
  bank,
  plus,
  all,
  editor,
  clock,
  play,
  revision = 0;
// Accessing window.localStorage itself can throw when storage is disabled.
const progress = progressStore({
  getItem: (key) => localStorage.getItem(key),
  setItem: (key, text) => localStorage.setItem(key, text),
}, (message) => {
  $("#warning").textContent = message;
  if ($("#saved")) $("#saved").textContent = "Not saved";
});
db = progress.load();
window.addEventListener("storage", (e) => {
  if ((e.key !== progressKey && e.key !== null) || progress.blocked) return;
  if ($("#editor")) {
    progress.current();
    return;
  }
  db = progress.load();
  theme();
  if (bank) route();
});
function save() {
  return progress.save(db);
}
function theme() {
  const dark = db.dark ?? matchMedia("(prefers-color-scheme: dark)").matches;
  document.documentElement.classList.toggle("dark", dark);
  $("#theme").textContent = dark ? "☀" : "☾";
  $("#theme").onclick = () => {
    db.dark = !dark;
    theme();
    save();
  };
}
theme();
const work = (q) => (db.work[q.id] ??= {});
function status(q) {
  const w = work(q);
  if (w.result === "fail") return "Retry";
  if (w.result === "pass" && w.code === w.submitted) return "Passed";
  return w.code ? "Draft" : "";
}
const solved = (list) => list.filter((q) => status(q) === "Passed").length;
const paper = (n) => bank.filter((q) => q.set === n);
const link = (q) => "#solve/" + q.id;
const meta = (q) => (q.base ? "Twist " + pad(q.set) : "Set " + pad(q.set)) + " · Q" + q.number;
function listen(selector, fn) {
  app.querySelectorAll(selector).forEach((el) => (el.onclick = () => fn(el)));
}
const filters = { topic: "", pattern: "", query: "", state: "" };
const setNumbers = Array.from({ length: 15 }, (_, i) => i + 1);
function rows(items) {
  return (
    items
      .map(
        (q) => `<a class="question row" href="${link(q)}">
    <span class="mono">${meta(q)}</span><strong>${esc(q.title)}</strong><span class="muted">${esc(q.pattern)}</span>
    <span class="tag ${status(q) === "Passed" ? "pass" : status(q) === "Retry" ? "fail" : ""}">${status(q)}</span><span>→</span></a>`,
      )
      .join("") || '<p class="empty">No questions here yet. Try a different filter or open Practice.</p>'
  );
}
function diagram() {
  return `<svg class="diagram" viewBox="0 0 340 164" aria-hidden="true">
  <defs><pattern id="dots" width="14" height="14" patternUnits="userSpaceOnUse"><circle cx="2" cy="2" r="1" fill="#94c9ad" opacity=".27"/></pattern></defs>
  <rect width="340" height="164" fill="url(#dots)"/>
  <path d="M46 83 124 33 218 49 293 99 178 135 46 83M124 33 178 135 218 49" stroke="#77a996" stroke-width="1.6" fill="none"/>
  <path d="M46 83 124 33 218 49 293 99" stroke="#c5f693" stroke-width="3" fill="none"/>
  ${[
    [46, 83],
    [124, 33],
    [218, 49],
    [293, 99],
    [178, 135],
  ]
    .map(
      ([x, y], i) =>
        `<circle cx="${x}" cy="${y}" r="18" stroke="${i === 4 ? "#78a990" : "#c5f693"}" fill="${i === 3 ? "#c5f693" : "#163e34"}" stroke-width="2"/><text x="${x}" y="${y + 5}" text-anchor="middle" fill="${i === 3 ? "#102e26" : "white"}">${i}</text>`,
    )
    .join("")}
  </svg>`;
}
function home(mode, arg) {
  const last = all.find((q) => q.id === db.last);
  const next = last && status(last) !== "Passed" ? last : bank.find((q) => status(q) !== "Passed") || bank[0];
  const tabs = {
    learn: "Learn",
    home: "Practice",
    sets: "Papers",
    analysis: "PYQ analysis",
    plus: "One level up",
    retry: "Mistakes",
    saved: "Saved",
    mocks: "Mocks",
  };
  const items =
    mode === "plus"
      ? plus
      : mode === "retry"
        ? all.filter((q) => status(q) === "Retry")
        : mode === "saved"
          ? all.filter((q) => work(q).pin)
          : bank;
  const progress = solved(bank);
  const mock = db.mock;
  app.innerHTML = `<section class="hero row"><div><div class="label">BSCS2002 &nbsp; / &nbsp; PYTHON</div>
  <h1>PDSA OPPE</h1><p>${new Set(bank.map((q) => q.set)).size} starter set(s) · ${bank.length} original practice problems</p>
  <a class="primary" href="${link(next)}">${last ? "Continue" : "Start practising"} <span>→</span></a></div>${diagram()}
  <div class="progress"><div class="label">Checks passed</div><div class="score">${progress}<small> / ${bank.length}</small></div><progress max="${bank.length}" value="${progress}"></progress><p>${all.filter((q) => status(q) === "Retry").length} to retry · ${solved(plus)} twists passed</p></div></section>
  ${mock && !mock.end ? `<a class="notice" href="#mock/${mock.current}">Resume timed mock · Set ${pad(mock.set)} →</a>` : ""}
  <nav>${Object.entries(tabs)
    .map(([id, name]) => `<a href="#${id}" ${id === mode ? 'aria-current="page"' : ""}>${name}</a>`)
    .join("")}</nav>
  <section id="body"></section>`;
  const body = $("#body");
  if (mode === "learn" || mode === "analysis") {
    return study(body, mode, arg, { bank, plus, solved, status, esc, rows, meta });
  }
  if (mode === "sets" || mode === "mocks") {
    const timed = mode === "mocks";
    body.innerHTML = `<h2>${timed ? "Timed mocks" : "Expected papers"}</h2><p class="muted">${timed ? "120 minutes · Separate drafts · Hints and traces off. Practise four mandatory questions and choose one of two optional questions. This is a local practice rule." : "Undated practice material. These sets are excluded from historical PYQ counts."}</p>
    ${timed && mock?.end ? '<a class="notice" href="#report">View last mock results →</a>' : ""}
    <div class="grid">${setNumbers
      .map(
        (
          n,
        ) => `<article><div class="row"><b>Set ${pad(n)}</b><span class="muted">${timed ? "120 min" : solved(paper(n)) + " / 6 passed"}</span></div>
    <p>${paper(n)
      .slice(0, 3)
      .map((q) => esc(q.title))
      .join(" · ")} + 3 more</p>
    <a class="action" href="#${timed ? "brief" : "paper"}/${n}">${timed ? "Mock details" : "Open set"} →</a></article>`,
      )
      .join("")}</div>`;
    return;
  }
  const pick = (field, title) =>
    `<select id="${field}" aria-label="${title}"><option value="">${title}</option>${[
      ...new Set(items.map((q) => q[field])),
    ]
      .sort()
      .map((x) => `<option>${esc(x)}</option>`)
      .join("")}</select>`;
  body.innerHTML = `<h2>${{ home: "Question bank", plus: "One level up", retry: "Try again", saved: "Saved questions" }[mode]}</h2>
  <p class="muted">${{ home: "Choose any question. These are expected sets, not verified previous papers.", plus: "Original challenges with one rule changed. Each links back to its base question.", retry: "Failed checks appear here until all three cases pass.", saved: "Use the star in the editor to keep a question here." }[mode]}</p>
  <div class="filters"><input type="search" id="query" aria-label="Search questions" placeholder="Search questions or techniques…">${pick("topic", "All topics")}${pick("pattern", "All patterns")}
  <select id="state" aria-label="Progress"><option value="">All progress</option><option>Unstarted</option><option>Draft</option><option>Retry</option><option>Passed</option></select><button id="clear">Reset</button></div>
  <div id="results"></div>`;
  const f = mode === "home" ? filters : { topic: "", pattern: "", query: "", state: "" };
  function update() {
    const list = items.filter(
      (q) =>
        (!f.topic || q.topic === f.topic) &&
        (!f.pattern || q.pattern === f.pattern) &&
        (!f.state || (status(q) || "Unstarted") === f.state) &&
        [q.title, q.statement, q.topic, q.pattern, meta(q)]
          .join(" ")
          .toLowerCase()
          .includes(f.query.trim().toLowerCase()),
    );
    $("#results").innerHTML =
      `<div class="label">${list.length} ${list.length === 1 ? "question" : "questions"}</div>${rows(list)}`;
  }
  for (const id in f) {
    const el = $("#" + id);
    el.value = f[id];
    el.oninput = () => {
      f[id] = el.value;
      update();
    };
  }
  $("#clear").onclick = () => {
    for (const id in f) $("#" + id).value = f[id] = "";
    update();
  };
  update();
}
function brief(n, timed) {
  const m = db.mock;
  app.innerHTML = `<a class="back" href="#${timed ? "mocks" : "sets"}">← All ${timed ? "mocks" : "sets"}</a>
    <h1>Expected set ${pad(n)}</h1>${
      timed
        ? `<article class="brief"><h2>120-minute mock</h2>
    <p>Complete Q1–4 and choose either Q5 or Q6. Each question earns 20 practice marks when all three checks pass. This scoring rule is for NerdHub practice only.</p>
    <p>Use Run for the sample and Submit for all three cases. Only submitted results count. Time keeps running if you leave. Drafts stay separate from practice.</p>
    ${m && !m.end ? `<a class="primary" href="#mock/${m.current}">Resume active set ${pad(m.set)} →</a>` : `<button id="start" class="primary">Start timer →</button>${m ? "<p>Starting replaces the previous mock report and mock drafts.</p>" : ""}`}</article>`
        : `<p class="muted">Four mandatory questions · Two optional questions</p>${rows(paper(n))}<a class="action" href="#brief/${n}">Try this set as a timed mock →</a>`
    }`;
  if ($("#start"))
    $("#start").onclick = () => {
      db.mock = { set: n, current: 1, deadline: Date.now() + 7200000, choice: 5, answers: {} };
      save();
      location.hash = "mock/1";
    };
}
function mockStatus(q) {
  const a = db.mock.answers[q.id];
  return a?.result === "pass" ? "Passed" : a?.result === "fail" ? "Failed" : a?.code ? "Draft" : "";
}
function finish() {
  db.mock.end = Date.now();
  save();
  location.hash = "report";
}
function report() {
  const m = db.mock,
    attempted = paper(m.set);
  const marks =
    attempted.filter((q) => (q.number < 5 || q.number === m.choice) && mockStatus(q) === "Passed").length *
    20;
  app.innerHTML = `<a class="back" href="#mocks">← Mocks</a><h1>Set ${pad(m.set)} · ${marks}/100</h1>
  <p>Practice score · Q1–4 and Q${m.choice} counted. Review your submitted checks and latest drafts below.</p>
  ${attempted.map((q) => `<details><summary>Q${q.number} · ${esc(q.title)} · ${mockStatus(q) || "Unattempted"}${q.number > 4 && q.number !== m.choice ? " · Excluded" : ""}</summary><pre>${esc(m.answers[q.id]?.submitted ?? m.answers[q.id]?.code ?? "No draft")}</pre>${m.answers[q.id]?.submitted && m.answers[q.id].submitted !== m.answers[q.id].code ? "<p>Later unsubmitted draft</p><pre>" + esc(m.answers[q.id].code) + "</pre>" : ""}<a class="action" href="${link(q)}">Open in practice →</a></details>`).join("")}`;
}
function runClock() {
  const left = Math.ceil((db.mock.deadline - Date.now()) / 1000);
  if (left <= 0) {
    clearInterval(clock);
    finish();
    return;
  }
  if ($("#time")) $("#time").textContent = pad(Math.floor(left / 60)) + ":" + pad(left % 60);
}
function route() {
  revision++;
  stop();
  editor?.destroy();
  editor = null;
  clearInterval(clock);
  clearInterval(play);
  const [mode, arg, panel] = location.hash.slice(1).split("/");
  const m = db.mock;
  if (m && !m.end) {
    if (Date.now() >= m.deadline) {
      finish();
      if (mode !== "report") return;
    } else clock = setInterval(runClock, 500);
  }
  const q =
    mode === "mock" && m && !m.end
      ? paper(m.set)[+arg - 1]
      : mode === "solve"
        ? all.find((x) => x.id === arg)
        : null;
  if (q) workspace(q, mode === "mock", panel);
  else if (["paper", "brief"].includes(mode) && setNumbers.includes(+arg)) brief(+arg, mode === "brief");
  else if (mode === "report" && m?.end) report();
  else home(["learn", "analysis", "sets", "plus", "mocks", "retry", "saved"].includes(mode) ? mode : "home", arg);
  app.focus({ preventScroll: true });
  if (arg && (mode === "learn" || mode === "analysis")) $("#app > nav").scrollIntoView();
  else window.scrollTo(0, 0);
}
function workspace(q, timed, panelName) {
  const m = timed ? db.mock : null;
  const w = timed ? (m.answers[q.id] ??= {}) : work(q);
  const version = revision;
  let running = false;
  const reference = timed ? null : example(q);
  const variant = plus.find((v) => v.base === q.id);
  const pool = q.base ? plus : bank;
  const idx = pool.indexOf(q);
  const inputs = [q.sample_input, q.extra[0], q.check[0]];
  const answers = [q.sample_output, q.extra[1], q.check[1]];
  if (timed) m.current = q.number;
  else db.last = q.id;
  save();
  app.innerHTML = `<div class="toolbar row"><a href="#${timed ? "mocks" : q.base ? "plus" : "home"}">← ${timed ? "Mocks" : q.base ? "One level up" : "Practice"}</a>
    ${
      timed
        ? `<strong id="time"></strong><button id="finish">Finish mock</button>`
        : `<span class="mono">${meta(q)}</span><div class="row">${idx ? '<a aria-label="Previous question" href="' + link(pool[idx - 1]) + '">←</a>' : ""}
    <button id="pin" aria-label="Save question" aria-pressed="${!!w.pin}">${icon.star}</button>
    ${pool[idx + 1] ? '<a aria-label="Next question" href="' + link(pool[idx + 1]) + '">Next →</a>' : ""}</div>`
    }
    </div>
    ${
      timed
        ? `<div class="palette row"><b>Set ${pad(q.set)}</b>${paper(q.set)
            .map(
              (x) =>
                `<a href="#mock/${x.number}" class="${x.number === q.number ? "active" : ""}">Q${x.number} ${mockStatus(x) === "Passed" ? "✓" : ""}</a>`,
            )
            .join("")}
    <label>Count <select id="choice"><option value="5">Q5</option><option value="6">Q6</option></select></label></div>
    <div id="confirm" hidden>Finish and lock these drafts? <button id="yes">Finish now</button> <button id="no">Cancel</button></div>`
        : ""
    }
    <div class="workspace">
    <article class="prompt">
    <button id="jump">Code ↓</button>
    <div class="label">${timed ? meta(q) + " · " + (q.number < 5 ? "Mandatory" : "Optional") : esc(q.topic) + " / " + (q.base ? "Original twist" : "Expected set " + pad(q.set))}</div>
    <h1>${esc(q.title)}</h1>
    <nav id="tabs">${(timed ? ["Problem"] : ["Problem", "Learn", "Drills", "+1 Level"]).map((x) => `<button>${x}</button>`).join("")}</nav>
    <div id="panel"></div></article>
    <article class="ide">
    <div class="row idehead"><strong>Python 3</strong><span id="saved">${progress.blocked ? "Not saved" : "Local draft"}</span><button id="expand" aria-label="Toggle full editor">${icon.expand}</button></div>
    <div id="editor"></div><div class="keybar" aria-label="Code shortcuts"></div>
    <div class="controls row"><button id="run">${icon.play} Run</button>${timed ? "" : '<button id="trace">Dry run</button>'}<button id="stop" hidden>Stop</button><button class="primary" id="submit">Submit →</button></div>
    <div class="console"><label for="stdin">Standard input</label><button id="sample">Restore sample</button>
    <textarea id="stdin" spellcheck="false" rows="3">${esc(w.input ?? q.sample_input)}</textarea>
    <div id="output" role="status">Run uses your input. Submit checks the sample and two extra cases.</div></div>
    </article></div><footer>Python runs locally · No packages beyond the bundled library · Press Esc, then Tab to leave the editor. Checks cover examples only.</footer>`;
  if (timed) {
    runClock();
    $("#choice").value = m.choice;
    $("#choice").onchange = (e) => {
      m.choice = +e.target.value;
      save();
    };
    $("#finish").onclick = () => ($("#confirm").hidden = false);
    $("#no").onclick = () => ($("#confirm").hidden = true);
    $("#yes").onclick = finish;
  } else
    $("#pin").onclick = () => {
      w.pin = !w.pin;
      save();
      $("#pin").setAttribute("aria-pressed", w.pin);
    };
  $("#jump").onclick = () => {
    $(".ide").scrollIntoView({ block: "start" });
    $("#editor .cm-content, #editor textarea")?.focus({ preventScroll: true });
  };
  const panel = $("#panel");
  // Keep drill edits independent of the full solution draft.
  let missingLine,
    replacement = "",
    prediction = "";
  if (reference) {
    const lines = reference.split("\n");
    const candidates = lines
      .map((text, i) => ({ text, i }))
      .filter(
        ({ text }) =>
          text.startsWith(" ") &&
          /(?:if |while |return |\+=|-=|append\(| = )/.test(text) &&
          !text.includes("input("),
      );
    missingLine = candidates[Math.floor(candidates.length / 2)]?.i ?? lines.length - 1;
  }
  function tab(name) {
    app
      .querySelectorAll("#tabs button")
      .forEach((b) => b.setAttribute("aria-pressed", b.textContent === name));
    if (name === "Problem") {
      panel.innerHTML = `<p class="statement">${esc(q.statement)}</p><h3>Input</h3><p>${esc(q.input_format)}</p><h3>Output</h3><p>${esc(q.output_format)}</p>
      <div class="samples"><div>Sample input<pre>${esc(inputs[0])}</pre></div><div>Sample output<pre>${esc(answers[0])}</pre></div></div>
      ${timed ? "" : `<button class="action" id="hint">Show approach →</button>`}`;
      if (!timed) $("#hint").onclick = () => tab("Learn");
    } else if (name === "Learn") {
      panel.innerHTML = `<h2>${esc(q.pattern)}</h2><a class="action" href="#learn/${q.base || q.id}">Open pattern lesson →</a><p class="statement">${esc(q.hint)}</p>
      ${reference ? `<details><summary>Worked Python solution</summary><pre>${esc(reference)}</pre><button id="demo">Trace solution on sample</button></details>` : ""}
      <h3>Trace it yourself</h3><p>Follow the sample by hand, then choose Dry run to step through your program. Each line shows variables just before it runs.</p>
      <details><summary>Another case to work through</summary><pre>${esc(inputs[1])}</pre>Expected output<pre>${esc(answers[1])}</pre></details>`;
      if (reference) $("#demo").onclick = () => run("demo");
    } else if (name === "Drills") {
      const alternatives = [...new Set(bank.map((x) => x.pattern))].filter((x) => x !== q.pattern);
      const choices = [
        q.pattern,
        alternatives[idx % alternatives.length],
        alternatives[(idx + 1) % alternatives.length],
      ].sort();
      panel.innerHTML = `<h3>1 · Recognize the pattern</h3><p>${esc(q.statement)}</p><div class="choices">${choices.map((c) => `<button>${esc(c)}</button>`).join("")}</div><div id="why" role="status"></div>
      <h3>2 · Predict the output</h3><pre>${esc(inputs[1])}</pre><textarea id="guess" aria-label="Predicted output" rows="2"></textarea><button id="check">Check prediction</button><div id="feedback" role="status"></div>
      <h3>3 · Restore the missing line</h3><p>Complete line ${missingLine + 1}. Indentation is supplied. Any code that passes the checks works here.</p>
      <pre>${esc(
        reference
          .split("\n")
          .map((line, i) => (i === missingLine ? line.match(/^ */)[0] + "▸ ______" : line))
          .join("\n"),
      )}</pre>
      <textarea id="line" rows="2" aria-label="Missing Python line" spellcheck="false"></textarea>
      <button id="tryline">Test my line</button>
      <details><summary>Reveal the line</summary><pre>${esc(reference.split("\n")[missingLine])}</pre></details>`;
      $("#guess").value = prediction;
      $("#guess").oninput = (e) => (prediction = e.target.value);
      $("#line").value = replacement;
      $("#line").oninput = (e) => (replacement = e.target.value);
      $("#tryline").onclick = () => run("drill");
      listen(
        ".choices button",
        (b) =>
          ($("#why").textContent =
            b.textContent === q.pattern
              ? "Correct. " + q.hint
              : "Try another technique. Think about " + q.topic.toLowerCase() + "."),
      );
      $("#check").onclick = () =>
        ($("#feedback").textContent =
          $("#guess").value.trim() === answers[1]
            ? "Correct!"
            : "Review the case. Expected output was " + answers[1]);
    } else {
      const related = q.base
        ? [bank.find((b) => b.id === q.base)]
        : variant
          ? [variant]
          : plus.filter((v) => v.topic === q.topic || v.pattern === q.pattern);
      panel.innerHTML = `<p>${q.base ? "Return to the base problem." : variant ? "Same idea, one rule changed. Try it in a fresh editor." : related.length ? "Try a related challenge in this topic." : "Explore twists from other topics."}</p>${rows(related.length ? related : plus.slice(0, 3))}<a class="action" href="#plus">All variations →</a>`;
    }
  }
  tab(timed ? "Problem" : panelName === "learn" ? "Learn" : panelName === "drills" ? "Drills" : "Problem");
  if (!timed && panelName === "learn" && reference) panel.querySelector("details").open = true;
  listen("#tabs button", (b) => tab(b.textContent));
  const stdin = $("#stdin"),
    output = $("#output");
  const value = w.code ?? starter(q);
  if (w.result)
    output.textContent =
      "Last submission · " +
      (w.result === "pass" ? "3/3 checks passed" : "Needs another try") +
      (w.code !== w.submitted ? " · Code edited since submission" : "");
  function changed(code) {
    if (w.code === code) return;
    w.code = code;
    $("#saved").textContent = save() ? "Local draft" : "Not saved";
  }
  import("./vendor/editor.js")
    .then(({ mount }) => {
      if (revision !== version) return;
      editor = mount($("#editor"), value, changed);
      for (const char of ["    ", ":", "(", ")", "[", "]", "=", "_"]) {
        const keyButton = document.createElement("button");
        keyButton.textContent = char.trim() || "Tab";
        keyButton.onclick = () => {
          editor.dispatch(editor.state.replaceSelection(char));
          editor.focus();
        };
        $(".keybar").append(keyButton);
      }
    })
    .catch(() => {
      if (revision !== version) return;
      $("#editor").innerHTML = '<textarea aria-label="Python code" rows="14"></textarea>';
      const plain = $("#editor textarea");
      plain.value = value;
      plain.oninput = () => changed(plain.value);
    });
  stdin.oninput = () => {
    w.input = stdin.value;
    save();
  };
  $("#sample").onclick = () => {
    stdin.value = inputs[0];
    stdin.oninput();
  };
  $("#expand").onclick = () => $(".ide").classList.toggle("expanded");
  $("#stop").onclick = stop;
  function busy(on) {
    running = on;
    app.querySelectorAll(".controls button:not(#stop)").forEach((b) => (b.disabled = on));
    $("#stop").hidden = !on;
  }
  async function run(action) {
    if (running) return;
    const demo = action === "demo";
    const drill = action === "drill";
    let code = demo ? reference : (w.code ?? value);
    if (drill) {
      if (!replacement.trim()) {
        $("#line").focus();
        return;
      }
      const lines = reference.split("\n");
      lines[missingLine] = lines[missingLine].match(/^ */)[0] + replacement.trim();
      code = lines.join("\n");
    }
    if (!code.trim()) {
      output.textContent = "Write some Python first.";
      $("#editor .cm-content, #editor textarea")?.focus();
      return;
    }
    const submit = action === "submit" || drill,
      trace = demo || action === "trace";
    const selected = submit ? inputs : [demo ? inputs[0] : stdin.value];
    clearInterval(play);
    busy(true);
    try {
      const results = await execute(code, selected, trace, (msg) => (output.textContent = msg));
      if (version !== revision || (timed && Date.now() >= m.deadline)) return;
      let passed = 0;
      const cards = results
        .map((result, i) => {
          const actual = result.output.replace(/\r?\n$/, "");
          const compare = submit || selected[i] === inputs[0];
          const ok = !result.errorText && actual === answers[i];
          const spacing =
            compare && !ok && actual.trim().replace(/\s+/g, " ") === answers[i].trim().replace(/\s+/g, " ");
          if (ok) passed++;
          return `<div class="case"><b class="${result.errorText || (compare && !ok) ? "fail" : "pass"}">${submit ? (i ? "Extra case " + i : "Sample") : "Output"} · ${result.errorText ? "Error" : compare ? (ok ? "Passed" : "Mismatch") : "Custom input"}</b>
        ${result.errorText ? `<pre>${esc(result.errorText)}</pre>` : `<pre>${esc(actual || "(empty)")}</pre>`}
        ${compare && !ok ? `<p>Input</p><pre>${esc(selected[i])}</pre><p>Expected</p><pre>${esc(answers[i])}</pre>${spacing ? "<p>Check spaces and line breaks. Compare " + esc(JSON.stringify(actual)) + " with " + esc(JSON.stringify(answers[i])) + ".</p>" : ""}` : ""}</div>`;
        })
        .join("");
      if (submit && !drill) {
        w.result = passed === inputs.length ? "pass" : "fail";
        w.submitted = code;
        save();
        if (timed)
          $(".palette a.active").textContent = "Q" + q.number + (passed === inputs.length ? " ✓" : "");
      }
      output.innerHTML =
        (drill ? "<p>Missing line drill · Your draft is unchanged</p>" : "") +
        (submit ? `<strong>${passed}/${inputs.length} checks passed</strong>` : "") +
        cards;
      if (trace && results[0].frames.length) {
        traceView(output, results[0].frames, code);
        if (demo) output.insertAdjacentHTML("afterbegin", "<strong>Worked example · Sample input</strong>");
      }
      if (submit && !drill && !timed && passed < inputs.length) {
        output.insertAdjacentHTML("beforeend", '<button id="retry">Practise this pattern →</button>');
        $("#retry").onclick = () => {
          tab("Drills");
          panel.scrollIntoView({ block: "nearest" });
        };
      }
    } catch (e) {
      if (version === revision) {
        output.textContent = e.message;
        if (submit && !drill && e.message.startsWith("Time limit")) {
          w.result = "fail";
          w.submitted = code;
          save();
        }
      }
    } finally {
      if (version === revision) {
        busy(false);
        const rect = output.getBoundingClientRect();
        if (rect.bottom > innerHeight || rect.top < 0) output.scrollIntoView({ block: "start" });
      }
    }
  }
  listen(".controls button:not(#stop)", (b) => run(b.id));
}
function traceView(output, frames, code) {
  function visual(value) {
    const numbers = /^\[-?\d+(, -?\d+)*\]$/.test(value) ? value.slice(1, -1).split(", ") : null;
    return numbers
      ? '<div class="cells">' +
          numbers.map((x, j) => `<span><small>${j}</small>${esc(x)}</span>`).join("") +
          "</div>"
      : esc(value);
  }
  const lines = code.split("\n");
  let i = 0;
  output.insertAdjacentHTML(
    "afterbegin",
    `<div class="trace"><div class="row"><button id="prev">←</button><button id="play">Play</button><button id="next">→</button><span id="step"></span></div>
  <input type="range" min="0" max="${frames.length - 1}" aria-label="Execution step"><div id="frame"></div>${frames.length === 200 ? "Showing the first 200 steps." : ""}</div>`,
  );
  const slider = $(".trace input");
  function pause() {
    clearInterval(play);
    $("#play").textContent = "Play";
  }
  function draw(n) {
    i = n;
    slider.value = n;
    $("#step").textContent = i + 1 + " / " + frames.length;
    $("#prev").disabled = i === 0;
    $("#next").disabled = i === frames.length - 1;
    if ($("#next").disabled) pause();
    const [line, scope, event, locals, stdout] = frames[i];
    $("#frame").innerHTML =
      `<p>${esc(scope)} · ${event === "return" ? "Return" : "Before line " + line}</p><pre>${esc(lines[line - 1])}</pre>
    ${
      Object.entries(locals)
        .map(([k, v]) => `<div class="variable"><b>${esc(k)}</b> ${visual(v)}</div>`)
        .join("") || "No variables yet."
    }
    ${stdout ? "<pre>" + esc(stdout) + "</pre>" : ""}`;
  }
  $("#prev").onclick = () => {
    pause();
    draw(i - 1);
  };
  $("#next").onclick = () => {
    pause();
    draw(i + 1);
  };
  slider.oninput = () => {
    pause();
    draw(+slider.value);
  };
  $("#play").onclick = () => {
    if ($("#play").textContent === "Pause") return pause();
    if (i === frames.length - 1) draw(0);
    if (frames.length < 2) return;
    $("#play").textContent = "Pause";
    play = setInterval(() => draw(i + 1), 750);
  };
  draw(0);
}
async function init() {
  const res = await fetch("bank.json");
  if (!res.ok) throw Error("Bank unavailable");
  bank = await res.json();
  plus = variations(bank);
  all = bank.concat(plus);
  window.addEventListener("hashchange", route);
  route();
}
init().catch((e) => {
  app.textContent = "Could not open the practice bank. Reload to retry.";
  console.error(e);
});
