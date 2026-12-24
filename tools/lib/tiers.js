"use strict";
/* What an exam's tier promises, against what its page has.
 *
 *   A  past questions, keys and pattern statistics
 *   B  A, plus a worked solution for every question students see, and the cheat sheet
 *   C  B, plus lessons in every topic
 *
 * It also counts what can be seen moving: questions whose solution has a picture or a stepper of its own, and topics whose lessons have none.
 * That is a fact to read, not a gap: an idea that does not move needs no picture (PRODUCT.md).
 *
 * The tier in catalog.json is the aim. An unfinished part is a gap, which never blocks: the page says "coming" for it, or hides it.
 * What blocks is an empty shell: a tab the page offers with nothing behind it. `coming` in site.json is how a tab is marked unfinished. */
const vm = require("node:vm");
const NAMES = { A: "past questions, keys, patterns", B: "A + solutions, cheat sheet", C: "B + lessons" };

/** everything an exam's data files register */
function readExam(entry, tree) {
  const topics = {}, packs = {}, dir = entry.dir + "/js/data/";
  const APP = { topics, registerTopic: (id, t) => { topics[id] = t; }, registerPack: (exam, id, p) => { if (exam === entry.exam) (packs[id] ||= []).push(...p.pyqs); } };
  const box = vm.createContext({ APP });
  box.window = box;
  const run = f => vm.runInContext(tree.read(f), box, { filename: f });
  for (const folder of [dir.slice(0, -1), dir + "pyqs/" + entry.exam]) for (const f of tree.list(folder)) if (f.endsWith(".js")) run(folder + "/" + f);
  return { APP, topics, packs };
}

/** something is written in it: init leaves an entry per topic with nothing inside, which is still an empty tab */
const filled = x => (typeof x === "string" ? x.trim() !== "" : typeof x === "number" ? true : !!x && typeof x === "object" && Object.values(x).some(filled));
const some = (n, what, names) => n + " " + what + (n === 1 ? "" : "s") + (names ? " (" + names.join(", ") + ")" : "");

/** a lesson block a student can step through, drag or watch */
const moves = b => !!b && ((b.t === "player" && (b.frames || []).length > 1) || (b.t === "trace" && (b.rows || []).length > 1) || (b.t === "fig" && !!b.interactive));
/** a question whose solution shows something of its own */
const pictured = q => !!q.sol && [q.sol.visual, q.sol.figure].some(filled);

/** @returns {{errors: string[], gaps: string[], facts: string, still: string[], pictures: string}} still: the topics with lessons and nothing that moves */
function checkTier(entry, tree) {
  const { APP, topics, packs } = readExam(entry, tree);
  const m = APP.manifest, coming = new Set(m.coming || []), errors = [], gaps = [];
  const all = Object.values(packs).flat();
  const counts = APP.counts?.exams?.[entry.exam] || {}, reserved = counts.reservedPapers || [counts.reservedPaper], shown = all.filter(q => !reserved.includes(q.paper));

  if (!all.length) errors.push("no past questions");
  const bare = m.topics.filter(t => !(packs[t.id] || []).length).map(t => t.id);
  if (bare.length) errors.push(some(bare.length, "topic", bare) + " with no past questions");
  const keyless = all.filter(q => q.key === undefined || q.key === null).length, loose = all.filter(q => !q.concept || !q.pattern).length;
  if (keyless) errors.push(some(keyless, "question") + " with no key");
  if (loose) errors.push(some(loose, "question") + " with no pattern");
  if (!filled(APP.counts?.exams?.[entry.exam])) errors.push("counts.js has no pattern statistics");

  /* a tab with nothing behind it */
  const cheat = filled(APP.cheat), proof = (APP.backtest?.items || []).length > 0;
  if (!cheat && !coming.has("cheat")) errors.push('the cheat sheet is empty: write one, or list "cheat" under manifest.coming in site.json');
  if (!proof && !coming.has("proof")) errors.push('PYQ Proof is empty: list "proof" under manifest.coming in site.json');
  if (m.teacher) {
    const none = (m.teacher.topics || []).filter(id => !filled(APP.teacher?.[id]));
    if (none.length || !(m.teacher.topics || []).length) errors.push("the Teacher board is offered but empty" + (none.length ? " for " + none.join(", ") : ""));
  }

  const unsolved = shown.filter(q => !q.sol).length, unread = m.topics.filter(t => !(topics[t.id]?.sections || []).length).map(t => t.id);
  if (entry.tier !== "A") {
    if (unsolved) gaps.push(some(unsolved, "question") + " without a solution");
    if (!cheat) gaps.push("no cheat sheet yet");
    else if (coming.has("cheat")) gaps.push("a cheat sheet is written but still marked coming in site.json");
  }
  if (entry.tier === "C" && unread.length) gaps.push(some(unread.length, "topic", unread) + " without lessons");
  const visuals = [].concat(APP.visuals || []);
  const still = [...m.topics].filter(t => (topics[t.id]?.sections || []).length && !visuals.some(v => v.topic === t.id)
    && !topics[t.id].sections.some(s => [].concat(s.core || [], s.deep || []).some(moves))).map(t => t.id);
  const pictures = shown.filter(pictured).length + "/" + shown.length;
  return { errors, gaps, still, pictures, facts: all.length + " questions, " + (shown.length - unsolved) + "/" + shown.length + " solved, " + (m.topics.length - unread.length) + "/" + m.topics.length + " topics with lessons, " + pictures + " solutions with a picture of their own" };
}

module.exports = { checkTier, NAMES };
