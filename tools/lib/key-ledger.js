"use strict";
/* /key-ledger/: the past questions whose official key is wrong or leaves out a right answer, each with a short proof. It gives the paper, the
 * question number and the maths, never the question. The entries are private data (packs/key-ledger/entries.json); without them the page says so. */
const { esc, clip, frame } = require("./study-html");
const L = require("./static-lesson");

const ENTRIES = "key-ledger/entries.json", REL = "key-ledger/";
const KINDS = { "key-wrong": "The key is wrong", "also-right": "Another answer is right too" };
const plural = (n, word) => n + " " + word + (n === 1 ? "" : "s");
/** the day of a paper label: a day with two sittings calls them "30 Apr 2023 FN" and "30 Apr 2023 AN" */
const day = paper => String(paper).replace(/ [AF]N$/, "");

/** the page's entries, checked: {id, exam, paper, qno, kind, official, correct, proof}[] */
function readEntries(tree, exams) {
  if (!tree.exists(ENTRIES)) return [];
  const list = JSON.parse(tree.read(ENTRIES)), seen = new Set();
  for (const x of list) {
    const at = ENTRIES + ", " + x.exam + " " + x.paper + " Q" + x.qno, extra = Object.keys(x).filter(k => !["id", "exam", "paper", "qno", "kind", "official", "correct", "proof"].includes(k));
    if (!exams.some(e => e.id === x.exam) || !KINDS[x.kind] || !Number.isInteger(x.qno) || Number.isNaN(Date.parse(day(x.paper))) || !x.official || !x.correct || !x.proof) throw Error(at + ": incomplete");
    if (extra.length) throw Error(at + ": " + extra.join(", ") + " is not shown on the page, so it does not belong in a published file");
    if (seen.has(at)) throw Error(at + ": listed twice");
    seen.add(at);
  }
  return list;
}

/** @returns {[string, string][]} the page, as [file, html] */
function ledgerPages(exams, tree) {
  const entries = readEntries(tree, exams), by = exams.map(e => ({ e, list: entries.filter(x => x.exam === e.id).sort((a, b) => Date.parse(day(b.paper)) - Date.parse(day(a.paper)) || a.qno - b.qno) })).filter(x => x.list.length);
  const name = e => e.short + " " + e.label, slug = x => x.exam + "-" + new Date(Date.parse(day(x.paper) + " UTC")).toISOString().slice(0, 10) + (/ [AF]N$/.test(x.paper) ? "-" + x.paper.slice(-2).toLowerCase() : "") + "-q" + x.qno;
  const item = (e, x) => `<article class="q" id="${slug(x)}"><h3>${esc(x.paper)} · Q${x.qno}</h3><p class="qline">${KINDS[x.kind]}</p>
${L.table(["The official key", "The maths"], [[x.official, x.correct]])}
<p>${L.inline(x.proof)}</p>
<p><a class="check" href="/${e.dir}/#pyq/${e.exam}:${esc(x.id)}">Open the question →</a></p></article>`;
  const body = `<p>Official answer keys are nearly always right. This page lists the past questions where we worked the answer again and got something else, with a short proof you can check by hand.</p>
<p>In the app these questions are marked <b>Key disputed</b>. You see both answers, and the question is <b>not counted</b>, for you or against you. They are also left out of timed papers.</p>
${by.length ? `<p class="meta">${plural(entries.length, "question")} in ${plural(by.length, "exam")}. Newest paper first. The paper kept for the mock test is never listed.</p>
<nav class="toc" aria-label="Exams"><ul>${by.map(({ e, list }) => `<li><a href="#${e.id}">${esc(name(e))}</a> (${list.length})</li>`).join("")}</ul></nav>
${by.map(({ e, list }) => `<section id="${e.id}"><h2>${esc(name(e))}</h2>\n${list.map(x => item(e, x)).join("\n")}</section>`).join("\n")}`
    : `<p>The entries come with the question packs, which this copy of the site does not have.</p>`}
<h2>What is not here</h2><p>A misprint or loose wording under a key that still holds is explained on the question itself, and the question is marked as usual. A question where none of the choices is right is not counted, and says so itself, whether or not it is listed here. This page is our own working. It does not change any official result.</p>
<p>Think a proof is wrong? <a href="mailto:support@nerdhub.tech?subject=${encodeURIComponent("Key Ledger")}">Write to us</a> with the paper and the question number.</p>`;
  return [[REL + "index.html", frame({ rel: REL, site: { level: "data-science", accent: "sapphire" }, about: "IIT Madras BS in Data Science", foot: "Key Ledger", kind: "Errata", katex: "../mlt/vendor/katex/",
    crumbs: [["nerdhub", "/"], ["Key Ledger", "/" + REL]], h1: "Key Ledger", title: "Key Ledger: wrong answers in official keys, with proofs · IITM BS",
    description: clip("Past questions of the IIT Madras BS exams whose official answer key does not match the maths, by paper and question number, each with a short proof.", 155), body })]];
}

module.exports = { ledgerPages, readEntries, ENTRIES, KINDS };
