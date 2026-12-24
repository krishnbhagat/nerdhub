"use strict";
/* The plain study pages of the exams made by the bank pipeline:
 *   <exam>/study/                  every lesson with its way into the app, and the older papers' questions by topic
 *   <exam>/study/<topic>/          one topic to read: its lessons, formulas, usual mistakes and the papers that asked it ("topicPages" in catalog.json)
 *   <exam>/study/upsolve/<name>/   one original Upsolve problem, with its hint and worked solution under a fold
 *   <exam>/study/forecast/         a sealed forecast of the next paper, where the packs hold one (tools/lib/forecast.js)
 * The public half has no past question. The newest paper is reserved for the timed paper and is on no page. */
const vm = require("node:vm");
const { esc, plain, clip, frame } = require("./study-html");
const L = require("./static-lesson");
const { forecastPage } = require("./forecast");
const { TWISTS } = require("../../engine/v1/surfaces/upsolve.js");

const count = (n, word) => n + " " + word + (n === 1 ? "" : "s");
/* ids are saved in students' progress and keep their prefix; an address does without it */
const topicSlug = id => id.replace(/^(?:et|q\d)-/, ""), problemSlug = id => id.replace(/^up-/, "");
const btn = (href, label) => '<a class="btn" href="' + esc(href) + '">' + label + "</a>";

/** the exam's Upsolve problems, [] when it has none */
function problemsOf(e, manifest, tree) {
  const file = manifest && manifest.upsolve && e.dir + "/" + manifest.upsolve.file;
  if (!file || !tree.exists(file)) return [];
  const box = { APP: {} };
  vm.runInNewContext(tree.read(file), box, { filename: file });
  return JSON.parse(JSON.stringify(box.APP.upsolve.problems));
}

/** older papers' questions, newest paper first: [[paper, questions]] */
function byPaper(qs) {
  const papers = new Map();
  for (const q of qs) papers.set(q.paper, [...(papers.get(q.paper) || []), q]);
  return [...papers].sort((a, b) => Date.parse(b[0]) - Date.parse(a[0]) || 0);
}
const marksOf = qs => Math.round(qs.reduce((n, q) => n + (+q.marks || 0), 0) * 100) / 100;

function examPages(e, tree, noPyqs) {
  const { rows, reserved, manifest } = require("../build-search").load(e.dir, tree, noPyqs);
  const name = e.short + " " + e.label, base = "/" + e.dir + "/study/", pages = [], problems = problemsOf(e, manifest, tree);
  const topics = rows.map(({ m, t, qs }) => ({ m, t, sections: t.sections || [], slug: topicSlug(m.id), at: "#topic/" + m.id, qs: qs.filter(q => !reserved.has(String(q.id))) }));
  const pageFor = x => e.topicPages && x.sections.length > 0;
  const readable = topics.filter(pageFor), slugs = new Set(readable.map(x => x.slug));
  if (slugs.size !== readable.length || slugs.has("upsolve") || slugs.has("forecast")) throw Error(e.dir + ": two study pages have one address");
  const add = (slug, crumbs, o) => {
    const rel = e.dir + "/study/" + (slug ? slug + "/" : "");
    pages.push([rel + "index.html", frame({ ...o, rel, site: e, about: e.title, foot: e.label, katex: "../".repeat(rel.split("/").length - 1) + "mlt/vendor/katex/",
      crumbs: [["nerdhub", "/"], [name + " notes", base], ...crumbs.map(([label, s]) => [label, base + s + "/"])] })]);
  };

  const forecast = forecastPage(e, tree);
  if (forecast) add("forecast", [["Forecast", "forecast"]], { kind: "Forecast", ...forecast });

  /* ---------- the list ---------- */
  const lessons = topics.reduce((n, x) => n + x.sections.length, 0);
  add("", [], { kind: "Course guide", h1: name + " study guide", title: name + " notes, topic by topic · " + e.title + " (IITM BS)",
    description: clip("Free " + name + " study guide for IIT Madras BS " + e.title + ": " + (lessons ? count(lessons, "lesson") + " in " : "") + count(topics.length, "topic") + ", from " + topics.slice(0, 3).map(x => x.m.short || x.m.name).join(", ") + " onwards.", 158),
    body: `<p>${esc(e.title)}. The newest paper is kept for the timed paper. Questions whose official key is wrong are in the <a href="/key-ledger/">Key Ledger</a>.</p>
<p>${btn("../", "Open practice")}${problems.length ? btn("upsolve/", count(problems.length, "unseen problem")) : ""}${forecast ? btn("forecast/", "Sealed forecast") : ""}</p>
` + topics.map(x => {
      const items = x.sections.map(s => `<li><a href="../${x.at}/lesson/${esc(s.id)}">${L.inline(s.title)}</a> <span>${L.inline(s.plain || "")}</span></li>`);
      const asked = x.qs.map(q => `<li><span><b>${esc(q.paper)} · Q${esc(q.qno)}</b>${q.marks ? " · " + count(+q.marks, "mark") : ""} · ${L.inline(q.pattern)}</span> <a class="check" href="../#pyq/${esc(q.uid)}">Check answer</a></li>`);
      const ul = (cls, list) => (list.length ? `<ul class="${cls}">${list.join("\n")}</ul>` : "");
      return `<section class="topic"><h2><a href="${pageFor(x) ? x.slug + "/" : "../" + x.at}">${esc(x.m.name)}</a></h2><p>${L.inline(x.m.why || "")}</p>${pageFor(x) ? `<p><a class="check" href="${x.slug}/">Read the whole topic on one page</a></p>` : ""}${ul("lessons", items)}${ul("asked", asked)}</section>`;
    }).join("\n") });

  /* ---------- one topic ---------- */
  for (const x of readable) {
    const { m, t, qs, sections, at } = x, app = "../../" + at, keep = t.remember || {}, papers = byPaper(qs), mine = problems.filter(p => p.topic === m.id);
    const short = m.name.length > 44 && m.short ? m.short : m.name;
    const goal = '<p>Now a real one: <a href="' + app + '/pyqs">solve past questions on this topic</a>.</p>';
    const formulas = (keep.formulas || []).map(f => [f.tex, f.means + (f.breaksWhen ? " It breaks when " + f.breaksWhen + "." : "")]), traps = (keep.traps || []).map(z => L.inline(z.text));
    const part = (id, title, html) => (html ? { id, title, html: '<section id="' + id + '"><h2>' + title + "</h2>" + html + "</section>" } : null);
    const after = [
      part("formulas", "Formulas to keep", formulas.length ? L.table(["Formula", "What it means"], formulas) : ""),
      part("mistakes", "The usual mistakes", L.list("ul", traps)),
      part("papers", "Papers that asked it", papers.length ? "<p>" + count(qs.length, "question") + " worth " + count(marksOf(qs), "mark") + " in " + count(papers.length, "older paper") + ". The newest paper is kept for the timed paper, so it is not counted here.</p>"
        + '<ul class="asked">' + papers.map(([p, list]) => "<li><span><b>" + esc(p) + "</b> · " + count(marksOf(list), "mark") + "</span> <span>" + list.map(q => '<a class="check" href="../../#pyq/' + esc(q.uid) + '" aria-label="' + esc(p + ", question " + q.qno) + '">Q' + esc(q.qno) + "</a>").join(" ") + "</span></li>").join("") + "</ul>" : ""),
      part("unseen", "Unseen problems on this topic", L.list("ul", mine.map(p => '<a href="../upsolve/' + problemSlug(p.id) + '/">' + L.inline(p.title) + "</a>")))
    ].filter(Boolean);
    add(x.slug, [[m.short || m.name, x.slug]], { kind: "Lesson notes", h1: m.name, title: short + " notes · " + name + " (IITM BS)",
      description: clip(short + " for the IIT Madras BS " + e.title + " " + e.label.toLowerCase() + ": " + count(sections.length, "worked lesson") + ", formulas and the usual mistakes. " + plain(m.why), 158),
      body: `<p>${L.inline(m.why || "")}</p>
<p>${btn(app + "/lesson/" + sections[0].id, "Start lesson 1 in the app →")}${btn(app + "/pyqs", "Past questions")}</p>
<p class="meta">${count(sections.length, "lesson")}. In the app each one goes a step at a time, with pictures that move and questions that mark themselves.</p>
<h2>Contents</h2><ol>${sections.map((s, i) => '<li><a href="#l' + (i + 1) + '">' + L.inline(s.title) + "</a></li>").concat(after.map(a => '<li><a href="#' + a.id + '">' + a.title + "</a></li>")).join("")}</ol>
${sections.map((s, i) => '<section id="l' + (i + 1) + '"><h2>' + (i + 1) + ". " + L.inline(s.title) + "</h2>\n" + L.lesson(s, goal) + '\n<p><a class="check" href="' + app + "/lesson/" + esc(s.id) + '">Do this lesson in the app →</a></p></section>').join("\n")}
${after.map(a => a.html).join("\n")}
<h2>Other ${esc(name)} topics</h2><ul>${readable.filter(y => y !== x).map(y => '<li><a href="../' + y.slug + '/">' + esc(y.m.name) + "</a></li>").join("")}</ul>` });
  }

  /* ---------- Upsolve ---------- */
  if (!problems.length) return pages;
  const topicOf = p => topics.find(x => x.m.id === p.topic), short = x => x.m.short || x.m.name, link = p => problemSlug(p.id) + "/";
  if (new Set(problems.map(link)).size !== problems.length) throw Error(e.dir + ": two Upsolve pages have one address");
  add("upsolve", [["Upsolve", "upsolve"]], { kind: "Practice problems", h1: "Upsolve: " + name + " problems with a twist", title: "Upsolve: " + count(problems.length, "original " + name + " problem") + " with solutions (IITM BS)",
    description: clip(count(problems.length, "original problem") + " for the IIT Madras BS " + e.title + " " + e.label.toLowerCase() + ", harder than the past papers. Each has a hint, a worked solution and why the wrong answers fail.", 158),
    body: `<p>Unseen problems, harder than the past papers. Try each one before you open its solution.</p>
<p>${btn("../../#upsolve", "Solve them in the app →")}</p>
${topics.filter(x => problems.some(p => p.topic === x.m.id)).map(x => "<h2>" + esc(x.m.name) + "</h2>" + L.list("ul", problems.filter(p => p.topic === x.m.id).map(p => '<a href="' + link(p) + '">' + L.inline(p.title) + '</a> <span class="meta">' + esc(TWISTS[p.twist] || "") + "</span>"))).join("\n")}` });
  problems.forEach((p, i) => {
    const x = topicOf(p), slug = "upsolve/" + problemSlug(p.id), twist = TWISTS[p.twist] || "Twist", from = p.source && [p.source.exam, p.source.term, p.source.q].filter(Boolean).map(esc).join(" · ");
    const more = [[problems[i + 1], "Next"], [problems[i - 1], "Previous"]].filter(n => n[0]).map(([n, w]) => w + ': <a href="../' + link(n) + '">' + L.inline(n.title) + "</a>").concat('<a href="../">All ' + problems.length + " problems</a>");
    add(slug, [["Upsolve", "upsolve"], [plain(p.title), slug]], { kind: "Practice problem", h1: plain(p.title), title: plain(p.title) + " · " + short(x) + " problem, " + name,
      description: clip(plain(p.title) + ": an original " + short(x) + " problem for the IIT Madras BS " + e.short + " " + e.label.toLowerCase() + ", with a hint, a worked solution and why each wrong answer fails.", 158),
      body: `<p class="meta">${esc(twist)} · ${esc(x.m.name)}${from ? "<br>Adapted from " + from : ""}</p>
<article class="q">${L.stem(p)}
${(p.hints || []).length ? L.fold("Hint", L.list("ul", p.hints.map(L.inline))) : ""}
${L.fold("Worked solution", L.solution(p))}
${L.wrong(p) ? L.fold("Why the other answers are wrong", L.wrong(p)) : ""}</article>
<p>${btn("../../../#upsolve/" + p.topic + "/" + p.id, "Solve it in the app →")}${pageFor(x) ? btn("../../" + x.slug + "/", "Read " + esc(short(x))) : ""}</p>
<h2>More problems</h2>${L.list("ul", more)}` });
  });
  return pages;
}

/** every plain study page of the pipeline's exams, by file: from the public files alone, or with every older paper's questions when the tree has the packs */
const studyPages = (exams, tree, noPyqs) => exams.flatMap(e => examPages(e, tree, noPyqs));

module.exports = { studyPages, topicSlug, problemSlug };
