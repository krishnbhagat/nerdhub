#!/usr/bin/env node
'use strict';
/* A solved staging folder (release/verified.json, topics/, data/) into the private sources and sidecar of a v1 bank. Two steps, with a
 * person or a checker between them, because the staged text was read off pictures and no page may show a picture file:
 *
 *   node tools/banks/staging.js draft <staging> <work>                 one JSON per paper with each question's text as read, to check
 *   node tools/banks/staging.js write <staging> <work> <subject-exam>  the bank, its keys, its worked solutions and the held-back list
 *
 * <work>/plan.json names the course: {"topics": [{"from": "<staged topic>", "id": "...", "title": "Topic 1: ..."}], "move": {"<id>": "<staged topic>"},
 * "hold": {"<id>": "why it is left out"}, "keyNotes": {"<id>": {a solutions.json keyNote, for a key the maths contradicts}}}.
 * <work>/out/<paper>.json answers the draft, one entry for every question: {"<id>": {"pattern": "...", "ok": true}}, or the corrected
 * "stem", "parent" and "options", with "stemFigure" (svg) or "optionFigures" ([{label, svg}]) for what is truly a drawing.
 * Keys come from the official key file, never from the solver: a numeric key is often a range, and the solver's answer is one value in it. */
const fs = require('node:fs');
const path = require('node:path');
const { sourcesDir, readJson } = require('./lib/io');
const { packsDir } = require('../lib/packs');

const LETTERS = 'ABCDEFGH';
/* the rows of an exam paper that are not questions: "have you read the instructions" */
const ADMIN = 'reference.json';
const CHOICE = new Set(['MCQ', 'MSQ']);
const SITTING = /^(\d{4}-\d{2}-\d{2})__[a-z0-9-]+__([A-Z]+)/;
const MONTHS = ['Jan', 'Feb', 'Mar', 'Apr', 'May', 'Jun', 'Jul', 'Aug', 'Sep', 'Oct', 'Nov', 'Dec'];
/** "2023-04-30__math2-et__AN.pdf" -> "30 Apr 2023 AN" */
function paperLabel(source) {
  const m = SITTING.exec(source);
  if (!m) throw Error('cannot read the sitting of ' + source);
  const [y, mo, d] = m[1].split('-').map(Number);
  return d + ' ' + MONTHS[mo - 1] + ' ' + y + ' ' + m[2];
}

/** the staged text without its pictures and the labels of what was read off them; the picture itself is checked against this */
function plain(text) {
  return String(text)
    .replace(/!\[[^\]\n]*\]\([^)\n]*\)[ \t]*/g, '')
    .replace(/^[ \t]*(?:>|-)?[ \t]*\*Vision transcription:\*[ \t]*/gm, '')
    .replace(/^> ?/gm, '')
    .replace(/\n{3,}/g, '\n\n').trim();
}
/** a comprehension's shared passage is quoted above the question itself */
function splitParent(stem) {
  const head = /^> \*\*Parent Comprehension Context \(QID `(\d+)`/.exec(stem);
  if (!head) return { stem };
  const lines = stem.split('\n');
  let end = 1;
  while (end < lines.length && lines[end].startsWith('>')) end++;
  return { parent: { id: head[1], text: plain(lines.slice(1, end).join('\n')) }, stem: lines.slice(end).join('\n').trim() };
}

/** every graded question of the staging folder, the disputed ones too, keyed by the official key */
function readStaging(dir) {
  const keys = readJson(path.join(dir, 'data/official_keys.json'));
  const held = readJson(path.join(dir, 'data/quarantined.json'));
  const topics = fs.readdirSync(path.join(dir, 'topics')).filter((f) => f.endsWith('.json') && f !== ADMIN);
  const disputes = fs.existsSync(path.join(dir, 'data/discrepancies.json')) ? readJson(path.join(dir, 'data/discrepancies.json')) : [];
  const released = new Map(readJson(path.join(dir, 'release/verified.json')).map((q) => [q.id, q]));
  const questions = [];
  for (const f of topics) {
    for (const raw of readJson(path.join(dir, 'topics', f))) {
      if (held[raw.id]) continue;
      const q = released.get(raw.id) || raw, official = keys[q.id];
      if (official === undefined) throw Error(q.id + ': no official key');
      const dispute = disputes.find((d) => d.questionId === q.id) || null;
      if (!dispute && !released.has(q.id)) throw Error(q.id + ': neither released nor a reviewed dispute');
      const { parent, stem } = splitParent(q.stem);
      questions.push({
        id: q.id, qno: q.qNum, marks: q.marks, type: q.type, topic: f.slice(0, -5), source: q.source, pages: String(q.pages || '').replace(/^.*p\./, ''),
        paper: paperLabel(q.source), date: q.date, ...(parent ? { parent } : {}), stem: plain(stem), options: q.options.map(plain),
        images: q.images, official: [].concat(official), sol: q.sol, hints: q.hints || [], dispute,
      });
    }
  }
  return { questions: questions.sort((a, b) => a.date.localeCompare(b.date) || a.paper.localeCompare(b.paper) || a.qno - b.qno), held };
}

function draft(dir, work) {
  const { questions } = readStaging(dir), papers = new Map();
  for (const q of questions) {
    const file = q.source.replace(/\.pdf$/, '');
    if (!papers.has(file)) papers.set(file, []);
    papers.get(file).push({ id: q.id, qno: q.qno, type: q.type, marks: q.marks, topic: q.topic, pages: q.pages, ...(q.parent ? { parent: q.parent } : {}), stem: q.stem, options: q.options, images: q.images });
  }
  fs.mkdirSync(path.join(work, 'q'), { recursive: true });
  for (const [file, list] of papers) fs.writeFileSync(path.join(work, 'q', file + '.json'), JSON.stringify(list, null, 1) + '\n');
  return { papers: papers.size, questions: questions.length };
}

/** the draft with the checker's corrections; every question must have been looked at */
function checked(questions, work) {
  const out = {};
  const dir = path.join(work, 'out');
  for (const f of fs.readdirSync(dir).filter((x) => x.endsWith('.json'))) Object.assign(out, readJson(path.join(dir, f)));
  const missing = questions.filter((q) => !out[q.id]).map((q) => q.id);
  if (missing.length) throw Error(missing.length + ' questions were not checked: ' + missing.slice(0, 8).join(', '));
  return questions.map((q) => {
    const c = out[q.id], next = { ...q, pattern: c.pattern, stemFigure: c.stemFigure, optionFigures: c.optionFigures };
    if (!next.pattern) throw Error(q.id + ': no pattern');
    if (c.stem !== undefined) next.stem = String(c.stem).trim();
    if (c.parent !== undefined && q.parent) next.parent = { id: q.parent.id, text: String(c.parent).trim() };
    if (c.options !== undefined) {
      if (c.options.length !== q.options.length) throw Error(q.id + ': the corrected choices are ' + c.options.length + ', not ' + q.options.length);
      next.options = c.options.map((o) => String(o).trim());
    }
    return next;
  });
}

/* one choice is one line of the bank */
const oneLine = (text) => text.replace(/\s*\n\s*/g, ' ');

function bankText(id, questions, plan) {
  let out = '# ' + id + '\n';
  for (const t of plan.topics) {
    const mine = questions.filter((q) => q.topic === t.from);
    if (!mine.length) throw Error(t.from + ': no question for this topic');
    out += '\n# Topic: ' + t.title + '\n';
    const patterns = [...new Set(mine.map((q) => q.pattern))].sort();
    for (const pattern of patterns) {
      out += '\n## Subtopic: ' + pattern + '\n\n### Pattern: ' + pattern + '\n';
      for (const type of ['MCQ', 'MSQ', 'SA']) {
        const list = mine.filter((q) => q.pattern === pattern && q.type === type);
        if (!list.length) continue;
        out += '\n#### Type: ' + type + '\n';
        for (const q of list) {
          if (q.parent) out += `\n### Parent Question ${q.qno} (ID: ${q.parent.id} | Marks: 0 | Type: COMPREHENSION)\n\n${q.parent.text}\n`;
          out += `\n### ${q.parent ? 'Child ' : ''}Question ${q.qno} (ID: ${q.id} | Marks: ${q.marks} | Type: ${q.type})\n\n${q.stem}\n`;
          if (CHOICE.has(q.type)) out += '\n**OPTIONS:**\n' + q.options.map((o, i) => `* ${LETTERS[i]}. ${oneLine(o)}`).join('\n') + '\n';
        }
      }
    }
  }
  const lost = questions.filter((q) => !plan.topics.some((t) => t.from === q.topic));
  if (lost.length) throw Error('no topic in plan.json for ' + [...new Set(lost.map((q) => q.topic))].join(', '));
  return out;
}

const keyLetters = (q) => String(q.official[0]).match(/[A-H]/g) || [];
function keyRow(q) {
  const choice = CHOICE.has(q.type), letters = choice ? keyLetters(q) : [];
  return {
    id: q.id, paper_date: q.date, paper_label: q.paper, date_status: 'given', source_pdf: q.source,
    answer: choice ? letters.map((l) => q.options[LETTERS.indexOf(l)]) : q.official.map(String),
    answer_indices: letters.map((l) => LETTERS.indexOf(l)), answer_letters: letters,
    options_count: choice ? q.options.length : null, key_source: choice ? 'option_band' : 'accepted_answer', status: 'given',
  };
}

/* The page shuffles the choices, so no text may name one by its letter. A closing verdict ("Choose A,D.") says nothing the page does
 * not show, and a note under a choice can say "it"; anything else that still names a letter is rewritten by hand in solutions.json. */
const SOME = '[A-H](?:\\s*(?:,|and)\\s*[A-H])*';
const unverdict = (text) => String(text)
  .replace(new RegExp('(^|\\.\\s+)(?:Choose|Select)\\s+' + SOME + '\\s*\\.$'), '$1')
  .replace(new RegExp(',\\s*(?:giving |so |which is |that is )?(?:option\\s+)?' + SOME + '\\s*\\.$'), '.')
  .trim();
const itself = (text, letter) => String(text)
  .replace(new RegExp('\\b(gives|yields|produces|selects|admits|includes|adds?)\\s+' + letter + '\\b(?![\'(_^=])', 'g'), '$1 it');
const CHECKED_BY = 'Solved in Python without sight of the key, then compared with the official key.';
/** the staged working as a solutions.json entry: a first step that only repeats the rule is left out */
function solutionOf(q) {
  const s = q.sol || {}, steps = (s.steps || []).slice();
  const shift = steps.length > 1 && steps[0] === s.rule ? 1 : 0;
  steps.splice(0, shift);
  const at = (n) => (Number.isInteger(n) ? Math.min(steps.length, Math.max(1, n - shift)) : undefined);
  const said = CHOICE.has(q.type) ? steps.map(unverdict).filter(Boolean) : steps;
  const out = { steps: said.length ? said : [s.rule], ...(s.rule ? { rule: s.rule } : {}), ...(s.trap ? { trap: s.trap } : {}) };
  const hints = q.hints.filter((h) => !steps.includes(h));
  if (hints.length) out.hint = hints;
  if (CHOICE.has(q.type)) {
    const right = keyLetters(q), wrong = {};
    for (const [letter, note] of Object.entries(s.optionNotes || {})) {
      if (!right.includes(letter) && !(s.steps || []).includes(note.why)) wrong[letter] = { why: itself(note.why, letter) };
    }
    if (Object.keys(wrong).length) out.whyWrong = wrong;
  } else {
    const seen = new Set(q.official.map(Number));
    const slips = (s.slips || []).filter((x) => Number.isFinite(Number(x.answer)) && !seen.has(Number(x.answer)) && seen.add(Number(x.answer)))
      .map((x) => ({ answer: x.answer, why: x.why, ...(at(x.step) ? { step: at(x.step) } : {}) }));
    if (slips.length) out.slips = slips;
  }
  out.checkedBy = CHECKED_BY;
  return out;
}

const readOr = (file, fallback) => (fs.existsSync(file) ? readJson(file) : fallback);
const save = (file, value) => {
  fs.mkdirSync(path.dirname(file), { recursive: true });
  fs.writeFileSync(file, typeof value === 'string' ? value : JSON.stringify(value, null, 2) + '\n');
};

function write(dir, work, id) {
  const packs = packsDir();
  if (!packs) throw Error('the private packs are not here');
  const plan = readJson(path.join(work, 'plan.json'));
  const staged = readStaging(dir);
  for (const [qid, reason] of Object.entries(plan.hold || {})) {
    const at = staged.questions.findIndex((x) => x.id === qid);
    if (at < 0) throw Error('plan.json holds back ' + qid + ', which is not there');
    staged.questions.splice(at, 1);
    staged.held[qid] = reason;
  }
  for (const [qid, topic] of Object.entries(plan.move || {})) {
    const q = staged.questions.find((x) => x.id === qid);
    if (!q) throw Error('plan.json moves ' + qid + ', which is not there');
    q.topic = topic;
  }
  const questions = checked(staged.questions, work), sidecar = path.join(packs, 'bank-sidecars', id);
  const counts = { questions: questions.length, held: Object.keys(staged.held).length };
  save(path.join(sourcesDir(), id + '.md'), bankText(id, questions, plan));
  save(path.join(sourcesDir(), id + '.keys.json'), questions.map(keyRow));
  /* init makes the bank's private folder and will not overwrite it, so a new bank is written in two runs */
  if (!fs.existsSync(sidecar)) return { ...counts, next: 'run cli.js init, then this again for the solutions and the held-back list' };
  /* a solution already written by hand stays; the figures always follow the checked text */
  const file = path.join(sidecar, 'solutions.json'), data = readOr(file, { schema: 1, bank: id, solutions: {} });
  for (const q of questions) {
    const s = data.solutions[q.id] || (data.solutions[q.id] = solutionOf(q));
    delete s.stemFigure;
    delete s.optionFigures;
    if (q.stemFigure) s.stemFigure = { svg: q.stemFigure };
    if (q.optionFigures) s.optionFigures = q.optionFigures;
  }
  /* an official key the maths contradicts: both answers are shown and the question is not counted (plan.json "keyNotes") */
  for (const [qid, note] of Object.entries(plan.keyNotes || {})) {
    if (!data.solutions[qid]) throw Error('plan.json has a key note for ' + qid + ', which is not there');
    data.solutions[qid].keyNote = note;
  }
  const unnoted = questions.filter((q) => q.dispute && !data.solutions[q.id].keyNote).map((q) => q.id);
  if (unnoted.length) throw Error('plan.json needs "keyNotes" for the disputed ' + unnoted.join(', '));
  save(file, data);
  const droppedFile = path.join(sidecar, 'dropped.json'), dropped = readOr(droppedFile, { schema: 1, items: [] });
  dropped.items = dropped.items.filter((x) => x.kind !== 'held-back')
    .concat(Object.entries(staged.held).map(([qid, reason]) => ({ id: qid, kind: 'held-back', reason })));
  save(droppedFile, dropped);
  return counts;
}

function run([cmd, dir, work, id]) {
  if (cmd === 'draft' && dir && work) return draft(dir, work);
  if (cmd === 'write' && dir && work && id) return write(dir, work, id);
  throw Error('usage: node tools/banks/staging.js draft <staging> <work> | write <staging> <work> <subject-exam>');
}

if (require.main === module) {
  try { console.log(JSON.stringify(run(process.argv.slice(2)))); }
  catch (err) { console.error(err.message); process.exitCode = 1; }
}
module.exports = { run, paperLabel, plain, splitParent, solutionOf, keyRow, bankText };
