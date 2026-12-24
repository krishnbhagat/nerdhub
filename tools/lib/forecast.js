"use strict";
/* <exam>/study/forecast/: a sealed forecast of the next paper, made from the past ones before the exam and scored after it.
 * The forecast is private data (packs/<exam>/forecast.json). Its seal, the file's SHA-256, is public (<exam>/forecast.sha256) and committed before
 * the exam, so anyone can see it was not changed later: the build stops when the two do not match. Without the packs there is no page. */
const crypto = require("node:crypto");
const { esc } = require("./study-html");
const L = require("./static-lesson");

const pct = x => Math.round(100 * x) + "%", day = (iso, add = 0) => new Date(Date.parse(iso) + add * 864e5).toLocaleDateString("en-GB", { day: "numeric", month: "long", year: "numeric", timeZone: "UTC" });
/* a pattern name may hold maths, so "<" and "&" stay the business of the table */
const table = (head, rows) => L.table(head, rows.map(r => r.map(String)));

function readForecast(e, tree) {
  const file = e.dir + "/forecast.json", seal = e.dir + "/forecast.sha256";
  if (!tree.exists(file)) return null;
  const text = tree.read(file), sha = crypto.createHash("sha256").update(text).digest("hex");
  if (!tree.exists(seal) || tree.read(seal) !== sha + "  forecast.json\n") throw Error(file + " does not match its seal " + seal + ": a sealed forecast is not changed after the seal is public");
  return { f: JSON.parse(text), sha };
}

/** @returns {?{h1: string, title: string, description: string, body: string}} what the page says, or null */
function forecastPage(e, tree) {
  const got = readForecast(e, tree);
  if (!got) return null;
  const { f, sha } = got, b = f.backtest, papers = f.inputs.papers.length, tested = b.papers.length, topics = f.forecast.topics, name = new Map(topics.map(t => [t.id, t.name]));
  const exam = e.short + " " + e.label, on = day(f.examDate), total = Math.round(topics.reduce((n, t) => n + t.marks, 0));
  const patterns = list => table(["Pattern", "Chance", "Past papers"], list.map(p => ["**" + p.pattern + "**\n" + name.get(p.topic), pct(p.chance), p.papers + "\u00a0of\u00a0" + papers]));
  const scores = (part, method, digits) => table(["Method", part === "topics" ? "Marks off per topic" : "Brier score"],
    [["This forecast", b[part].methods.find(m => m.method === method).average.toFixed(digits)], ...b[part].baselines.map(x => ["Simple guess: " + x.method, x.average.toFixed(digits)])]);
  const kept = (rows, digits) => {
    const [mine, ...rest] = rows, better = rest.filter(r => r.score <= mine.score);
    return mine.score.toFixed(digits) + " for this forecast, " + rest.map(r => r.score.toFixed(digits) + " for “" + r.method + "”").join(", ") + ". "
      + (better.length ? "On that paper " + better.map(r => "“" + r.method + "”").join(" and ") + " did better." : "It beat both simple guesses there.");
  };
  return {
    h1: "Sealed forecast: " + exam, title: "Sealed forecast of the " + exam + " paper, " + on + " (IITM BS)",
    description: "Expected marks per topic and the chance of each question pattern in the " + exam + " of " + on + ", written before the exam and scored after it.",
    body: `<p>This is a study aid. It is not a leak and not a promise: nobody here has seen the paper of ${esc(on)}. It counts what ${papers} past papers asked and says what that makes likely.</p>
<h2>Marks per topic</h2>
<p>Out of ${total}. On past papers, ${b.range.inside} of ${b.range.of} topics landed inside a range like this. So expect about ${Math.round(topics.length * (1 - b.range.share))} of the ${topics.length} to land outside.</p>
${table(["Topic", "Expected", "Range"], topics.map(t => [t.name, t.marks.toFixed(1), t.low.toFixed(1) + "\u00a0to\u00a0" + t.high.toFixed(1)]))}
<p>No topic is safe to skip: every range reaches at least ${Math.floor(Math.min(...topics.map(t => t.high)))} marks.</p>
<h2>The likeliest patterns</h2>
<p>A pattern is a kind of question, not a question. The chance is that at least one question of this kind appears.</p>
${patterns(f.forecast.patterns.slice(0, 12))}
${L.fold("All " + f.forecast.patterns.length + " patterns", patterns(f.forecast.patterns))}
<p>Chance of at least one pattern that no past paper has: ${pct(f.forecast.newPattern.chance)}. It happened in ${f.forecast.newPattern.seenIn} of the ${f.forecast.newPattern.of} papers after the first.</p>
<h2>How it did on past papers</h2>
<p>Each of ${tested} papers (${esc(b.papers[0])} to ${esc(b.papers[tested - 1])}) was forecast the same way from the papers before it.</p>
<h3>Marks per topic: average miss</h3>
${scores("topics", f.method.topics, 2)}
<h3>Patterns: Brier score</h3>
<p>0 is perfect. Saying 50% every time scores 0.25.</p>
${scores("patterns", f.method.patterns, 3)}
<ul><li>The marks forecast beats both simple guesses on average, by less than one mark per topic.</li>
<li>The pattern forecast is only a little better than giving every pattern the same chance. Use it as a rough order for revision.</li>
<li>The method is the best of ${b.topics.methods.length} simple ones tried for marks and ${b.patterns.methods.length} for patterns, so its past scores are a little flattering.</li></ul>
<h3>The paper kept for the mock test</h3>
<p>${esc(f.method.kept)}</p>
<ul><li>Marks off per topic: ${esc(kept(b.kept.topics, 2))}</li><li>Brier score: ${esc(kept(b.kept.patterns, 3))}</li></ul>
<h2>How it will be scored on ${esc(day(f.examDate, 1))}</h2>
<ol><li>Each question of the paper gets a topic and a pattern by hand, as the past papers did. That is a judgement, and the list will be shown.</li>
<li>Marks are scaled to ${total}. The score is the average miss per topic, next to the two simple guesses.</li>
<li>Patterns get a Brier score, next to their two guesses.</li>
<li>The page will also say how many topics landed inside their range. The result is posted whether it is good or bad.</li></ol>
<h2>The seal</h2>
<p>The <a href="../../forecast.json">forecast file</a> was made on ${esc(day(f.made))}. This is its SHA-256. If one character of the file changes, the seal no longer fits.</p>
<p><code>${sha}</code></p>
<p>The seal was put in the site's public code before the exam. To check it, download the file and run <code>shasum -a 256 forecast.json</code>.</p>`
  };
}

module.exports = { forecastPage, readForecast };
