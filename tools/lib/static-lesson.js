"use strict";
/* A lesson as plain HTML: every block type of engine/v1/surfaces/_blocks.js in a form that reads without JavaScript. The words go through the
 * engine's own text functions, so a page and the app say the same thing. What the student moves or answers in the app becomes the
 * question, with its answer in a <details>. Maths is left for KaTeX, as on every study page. */
const R = require("../../engine/v1/core/render.js"), Q = require("../../engine/v1/core/quiz.js");
const B = require("../../engine/v1/surfaces/_blocks.js"), I = require("../../engine/v1/surfaces/_interactive.js");
const { esc } = R;

/* the engine's class names mean nothing to study.css; a picture file lives in the app's own folder, so its words stand in for it */
const tidy = html => html.replaceAll('class="nh-dollar"', 'class="dollar"').replaceAll('class="nh-tw"', 'class="tw"').replace(/ class="nh-(?:table|icode|dm)[^"]*"/g, "")
  .replace(/<span class="nh-badge[^>]*>[^<]*<\/span>\s*/g, "").replace(/<img class="nh-qimg"[^>]* alt="([^"]*)"[^>]*>/g, "<em>(Picture: $1)</em>");
const inline = s => tidy(R.inline(s)), rich = s => tidy(R.rich(String(s == null ? "" : s)));
const table = (head, rows) => tidy(R.table(head, rows));
const pre = s => "<pre><code>" + esc(s) + "</code></pre>";
const head = t => (t ? "<h4>" + inline(t) + "</h4>" : "");
/* one line runs on after its name; a list, a table or a program starts under it */
const part = (name, text) => (!text ? "" : /\n/.test(text) ? "<p><b>" + name + ".</b></p>" + rich(text) : "<p><b>" + name + ".</b> " + inline(text) + "</p>");
const list = (tag, items) => (items.length ? "<" + tag + ">" + items.map(x => "<li>" + x + "</li>").join("") + "</" + tag + ">" : "");
const note = (kind, title, html) => '<div class="co ' + esc(kind) + '"><b class="bt">' + inline(title) + "</b>" + html + "</div>";
const fold = (label, html) => '<details class="fold"><summary>' + label + "</summary><div>" + html + "</div></details>";
/* something to answer: its own sheet, as a past question has */
const ask = (label, title, html) => '<div class="q"><p class="qline">' + label + (title ? " · " + inline(title) : "") + "</p>" + html + "</div>";
const choices = list_ => (list_ && list_.length ? '<ol type="A">' + list_.map(c => "<li>" + inline(c) + "</li>").join("") + "</ol>" : "");
/* values worked out cell by cell are printed as typed, never read as markup */
const cells = (cols, rows) => '<div class="tw"><table>' + (cols && cols.length ? "<tr>" + cols.map(c => "<th>" + inline(c) + "</th>").join("") + "</tr>" : "")
  + rows.map(r => "<tr>" + r.map(c => "<td>" + c + "</td>").join("") + "</tr>").join("") + "</table></div>";
const figure = (picture, caption) => '<figure class="fig">' + picture + (caption ? "<figcaption>" + inline(caption) + "</figcaption>" : "") + "</figure>";

function picture(b) {
  if (b.interactive && !I.validate(b.interactive).length) {
    const still = I.html(b.interactive).replace(/<div class="nh-ia-controls">[\s\S]*?(?=<div class="nh-ia-read")/, "").replace(' aria-live="polite"', "");
    return figure(still, "This picture moves in the app." + (b.caption ? " " + b.caption : ""));
  }
  const flow = b.flow || (b.nodes ? b : null), caption = b.caption || (b.flow && b.flow.caption);
  /* the engine's still pictures (an SVG, a plane, a flowchart) come out of its own renderer */
  const m = b.svg ? [B.svgSafe(b.svg)] : /<svg[\s\S]*<\/svg>/.exec(B.html(flow ? Object.assign({}, flow, { t: "flow", caption: "" }) : { t: "fig", plane: b.plane }, {}));
  return m ? figure(m[0], caption) : caption ? "<p>" + inline(caption) + "</p>" : "";
}
/* a stepper: its words step by step, under the picture of the last step, where everything is drawn */
function player(b) {
  const frames = b.frames || [], last = frames[frames.length - 1] || {}, svg = last.canvas && last.canvas.kind === "svg" && last.canvas;
  const pic = Array.isArray(last.el) ? B.plotSvg(last.ax || b.ax, last.el, R.plain(b.title || "graph") + ". Last step.")
    : svg ? '<svg viewBox="' + esc(svg.viewBox || "0 0 360 200") + '" role="img" aria-label="' + esc(R.plain(last.caption || b.title || "diagram")) + '">' + B.svgSafe(svg.svg) + "</svg>" : "";
  const program = s => (!s ? "" : typeof s === "string" ? rich(s) : (s.code != null ? pre(s.code) : "") + (s.table ? table(s.table.head, s.table.rows) : "")
    + (s.vars ? "<p>" + Object.keys(s.vars).map(k => esc(k) + " = <code>" + esc(s.vars[k]) + "</code>").join(", ") + "</p>" : "") + (s.out != null ? "<p><b>Output.</b></p>" + pre(s.out) : ""));
  const values = f => (f.metrics || (f.tel || []).map(t => ({ label: t[0], value: t[1] }))).map(m => inline(String(m.label)) + ": " + inline(String(m.value)))
    .concat((f.math || []).map(m => esc(m[0]) + ": " + esc(m[1]))).join(" · ");
  return head(b.title || "Step by step") + (b.data ? "<p>" + esc(b.data) + "</p>" : "") + (pic ? figure(pic, "The last step.") : "")
    + list("ol", frames.map(f => rich(f.caption || f.say || "") + (values(f) ? '<p class="meta">' + values(f) + "</p>" : "") + program(f.state)));
}

const FORMS = {
  p: b => rich(b.text),
  co: b => note(b.kind || "def", b.title || B.CO[b.kind] || B.CO.def, rich(b.text)),
  table: b => head(b.title) + table(b.head || b.cols, b.rows),
  compare: b => head(b.title) + table(b.cols || b.head, b.rows),
  code: b => head(b.title) + pre(b.src || b.code || "") + list("ul", (b.lines || []).map(x => "<b>Line " + esc(x[0]) + ".</b> " + inline(x[1]))),
  trace(b) {
    const each = Array.isArray(b.notes);
    return head(b.title) + cells((b.cols || b.head || []).concat(each ? ["What happens"] : []), (b.rows || []).map((r, i) => r.map(c => "<code>" + esc(c) + "</code>").concat(each ? [inline(b.notes[i] || "")] : [])))
      + (typeof b.notes === "string" ? rich(b.notes) : "");
  },
  ex: b => '<div class="ex"><h4>Worked example' + (b.title ? ": " + inline(b.title) : "") + "</h4>" + part("Problem", b.problem) + (b.code ? pre(b.code) : "") + part("What is asked", b.asked) + part("Idea", b.idea)
    + list("ol", (b.steps || []).map(inline)) + part("Answer", b.answer || b.ans) + part("Common mistake", b.mistake) + "</div>",
  fig: picture,
  figure: picture,
  flow: picture,
  player,
  whatIf: b => head(b.title || "What if") + rich(b.base) + list("ol", (b.twists || []).map(t => rich(t.change) + (t.predict ? "<p>" + inline(t.predict) + "</p>" : "") + fold("Answer", "<p><b>" + inline(t.answer) + "</b></p>" + rich(t.why)))),
  contrast: b => head(b.title) + [b.left || {}, b.right || {}].map(s => "<p><b>" + inline(s.label) + "</b></p>" + rich(s.body) + (s.code ? pre(s.code) : "")).join("")
    + (b.diff ? "<p><b>The difference.</b> " + inline(b.diff) + "</p>" : "") + (b.rule ? "<p><b>Rule.</b> " + inline(b.rule) + "</p>" : ""),
  predict: b => ask("Predict first", b.title, (b.code ? pre(b.code) : "") + rich(b.prompt) + choices(b.choices)
    + fold("Answer", (b.answer != null ? "<p><b>" + inline(String(b.answer)) + "</b></p>" : "") + rich(b.why))),
  yourMove(b) {
    const n = (b.choices || []).length, key = Q.keyIndices(b.key, n) || [], why = i => (Array.isArray(b.why) ? b.why[i] : key.includes(i) ? b.why : (b.whyNot || [])[i]);
    return ask("Your move", b.title, (typeof b.state === "string" ? rich(b.state) : "") + rich(b.prompt) + choices(b.choices)
      + fold("Answer", "<p><b>" + key.map(i => Q.LETTERS[i]).join(", ") + "</b></p>" + list("ul", (b.choices || []).map((_, i) => [i, why(i)]).filter(x => x[1]).map(([i, w]) => "<b>" + Q.LETTERS[i] + ".</b> " + inline(w)))));
  },
  handTrace(b) {
    const at = new Map((b.blanks || []).map((rc, k) => [rc.join(), (b.key || [])[k]]));
    const rows = filled => (b.given || []).map((r, ri) => r.map((c, ci) => (at.has(ri + "," + ci) ? (filled ? "<b>" + esc(at.get(ri + "," + ci)) + "</b>" : "?") : esc(c))));
    return ask("Fill in the table", b.title, rich(b.prompt) + cells(b.cols || b.head, rows(false)) + fold("The filled table", cells(b.cols || b.head, rows(true)) + rich(b.hint)));
  },
  order(b) {
    const tiers = Array.isArray(b.tiers) ? b.tiers : (b.items || []).map(x => ({ label: x.link, items: [x] }));
    return head(b.title) + list("ol", tiers.map(t => (t.label ? inline(t.label) + ": " : "") + (t.items || []).map(x => "<b>" + inline(x.title) + "</b>" + (x.note ? " (" + inline(x.note) + ")" : "")).join(", ")));
  }
};
/** one block; a type nobody has written a still form for points at the app instead of leaving a hole */
const block = b => (!b || typeof b !== "object" ? "" : FORMS[b.t] ? FORMS[b.t](b) : '<p class="meta">This part is interactive: open the lesson in the app to use it.</p>');

/* ---------- a question with its worked solution ---------- */
/** the answer in words: the letters with what they say, or the number */
function answer(q) {
  const key = q.options && Q.keyIndices(q.key, q.options.length);
  return key ? key.map(i => "<b>" + Q.LETTERS[i] + ".</b> " + inline(q.options[i])).join("<br>") : "<b>" + inline([].concat(q.key)[0]) + "</b>" + (+q.tolerance ? " (within " + esc(q.tolerance) + ")" : "");
}
const TYPE = { MCQ: "One answer is right.", MSQ: "One or more answers are right.", NUM: "The answer is a number.", NAT: "The answer is a number.", SA: "Type the answer." };
const stem = q => rich(q.stem) + (q.options && q.options.length ? choices(q.options) : "") + (TYPE[q.type] ? '<p class="meta">' + TYPE[q.type] + "</p>" : "");
function solution(q) {
  const s = q.sol || {};
  return "<p>" + answer(q) + "</p>" + part("Idea", s.idea) + list("ol", (s.steps || []).map(inline)) + (q.shortcut ? note("formula", "Shortcut", rich(q.shortcut)) : "") + (s.trap ? note("warn", "The usual mistake", rich(s.trap)) : "");
}
/** why each wrong answer is wrong: by letter, or by the number somebody typed */
function wrong(q) {
  const s = q.sol || {}, notes = s.optionNotes || {}, why = v => (typeof v === "string" ? v : v && v.why);
  return list("ul", Object.keys(notes).filter(k => why(notes[k])).sort().map(k => "<b>" + esc(k) + ".</b> " + inline(why(notes[k])))
    .concat((s.slips || []).map(x => "<b>" + inline(String(x.answer)) + ".</b> " + inline(x.why))));
}
const check = q => ask("Check yourself", "", stem(q) + list("ul", (q.hints || []).slice(0, 1).map(h => "<b>Hint.</b> " + inline(h))) + fold("Worked answer", solution(q) + (wrong(q) ? "<p><b>If you got something else.</b></p>" + wrong(q) : "")));

/* ---------- a lesson ---------- */
const remember = s => (s.remember && s.remember.length ? note("def", "Remember", list("ul", [].concat(s.remember).map(inline))) : "");
const words = s => { const rows = (s.terms || []).filter(r => r[0] && r[1]); return rows.length ? "<h3>New words</h3>" + table(["Word", "What it means"], rows) : ""; };
/** a section's body: in the order of its flow, when it has one, with what the flow leaves out after it; else its blocks as they stand. goal: html of the way to a past question */
function lesson(s, goal = "") {
  const lead = s.plain ? "<p><em>" + inline(s.plain) + "</em></p>" : "", core = s.core || [], deep = (s.deep || []).map(block).join("\n");
  const flow = Array.isArray(s.flow) ? s.flow : [];
  if (!flow.length) return [lead, words(s), core.map(block).join("\n"), deep, remember(s), goal].join("\n");
  const used = new Set(flow.flatMap(f => f.core || [])), has = k => flow.some(f => f[k]);
  const steps = flow.map(f => {
    const q = f.check && (s.quiz || []).find(x => x.id === f.check);
    return "<h3>" + inline(f.title) + "</h3>" + (f.plain ? lead : "") + (f.core || []).map(i => block(core[i])).join("\n") + (q ? check(q) : "") + (f.remember ? remember(s) : "") + (f.goal ? goal : "");
  });
  const rest = core.filter((_, i) => !used.has(i)).map(block).join("\n") + deep;
  return [has("plain") ? "" : lead, ...steps, has("remember") ? "" : remember(s), rest ? "<h3>More on this</h3>" + rest : "", words(s), has("goal") ? "" : goal].join("\n");
}

module.exports = { inline, rich, table, list, note, fold, block, FORMS, stem, solution, wrong, lesson };
