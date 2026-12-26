'use strict';
// The shape of a lesson section, as the pages read it. A wrong shape does not fail a build: it fails in the student's browser
// ("This page did not load"), so it has to fail here. What a lesson says is checked elsewhere (content.js).
const { issue } = require('./errors');

const text = (x) => typeof x === 'string' && !!x.trim();
const object = (x) => !!x && typeof x === 'object' && !Array.isArray(x);
const list = (of) => (x) => Array.isArray(x) && x.every(of);
const texts = list(text);
const any = () => true;
/* a table row or a trace row: a list of cells, printed as they are */
const rows = list(Array.isArray);

const SECTION = {
  required: { id: [text, 'text'], title: [text, 'text'], concepts: [texts, 'a list of text'] },
  optional: {
    plain: [text, 'text'], goal: [text, 'text'], studying: [text, 'text'], why: [text, 'text'], invariant: [text, 'text'],
    remember: [texts, 'a list of text, also when there is only one thing to remember'], levers: [texts, 'a list of text'],
    terms: [list((r) => Array.isArray(r) && texts(r)), 'a list of [word, meaning] rows'],
    core: [list(object), 'a list of blocks'], deep: [list(object), 'a list of blocks'], quiz: [list(object), 'a list of questions'],
    diagnostic: [object, 'one question'], flow: [list(object), 'a list of steps'],
  },
};
/* every block a page can draw (engine/v1/surfaces/_blocks.js), with the fields it cannot draw without */
const BLOCKS = {
  p: { text: [text, 'text'] },
  co: { text: [text, 'text'] },
  table: { head: [Array.isArray, 'a list'], rows: [rows, 'a list of rows'] },
  trace: { cols: [Array.isArray, 'a list'], rows: [rows, 'a list of rows'] },
  handTrace: { cols: [Array.isArray, 'a list'], given: [rows, 'a list of rows'], blanks: [rows, 'a list of [row, column]'], key: [Array.isArray, 'a list'] },
  predict: { prompt: [text, 'text'], choices: [Array.isArray, 'a list'] },
  yourMove: { prompt: [text, 'text'], choices: [Array.isArray, 'a list'] },
  whatIf: { base: [(x) => typeof x === 'string', 'text, which may be empty'], twists: [list(object), 'a list'] },
  ex: { problem: [text, 'text'], steps: [texts, 'a list of text'] },
  player: { frames: [list(object), 'a list of frames'] },
  contrast: { left: [object, 'one side'], right: [object, 'one side'] },
  code: { src: [any, 'code'] },
  fig: {}, flow: {}, order: {}, compare: {},
};
const STEP = { title: [text, 'text'], core: [list(Number.isInteger), 'a list of positions in core'], check: [text, 'a quiz id'], plain: [(x) => typeof x === 'boolean', 'true or false'], remember: [(x) => typeof x === 'boolean', 'true or false'], goal: [(x) => typeof x === 'boolean', 'true or false'] };

/** what is wrong with one section, as sentences; [] when a page can draw it */
function sectionProblems(s) {
  if (!object(s)) return ['a section must be an object'];
  const bad = [];
  const fields = (value, spec, at, needed) => {
    for (const [key, [fits, what]] of Object.entries(spec)) {
      if (value[key] === undefined ? needed : !fits(value[key])) bad.push(`${at}${key} must be ${what}`);
    }
  };
  fields(s, SECTION.required, '', true);
  fields(s, SECTION.optional, '', false);
  for (const part of ['core', 'deep']) {
    (Array.isArray(s[part]) ? s[part] : []).forEach((b, i) => {
      if (!object(b)) return;
      const spec = Object.hasOwn(BLOCKS, b.t) ? BLOCKS[b.t] : null;
      if (!spec) bad.push(`${part}[${i}] has no known block type: ${b.t}`);
      else fields(b, spec, `${part}[${i}] (${b.t}) `, true);
    });
  }
  const asked = new Set((Array.isArray(s.quiz) ? s.quiz : []).map((q) => q && q.id));
  (Array.isArray(s.flow) ? s.flow : []).forEach((f, i) => {
    if (!object(f)) return;
    const at = `flow[${i}] `;
    fields(f, { title: STEP.title }, at, true);
    fields(f, STEP, at, false);
    for (const k of Array.isArray(f.core) ? f.core : []) if (Number.isInteger(k) && !(Array.isArray(s.core) && s.core[k])) bad.push(`${at}core names block ${k}, which is not there`);
    if (text(f.check) && !asked.has(f.check)) bad.push(`${at}check names ${f.check}, which is not in quiz`);
  });
  return bad;
}

/** @param {{topics: object[]}} site @returns {object[]} issues */
function lessonIssues(site) {
  const issues = [];
  for (const t of site.topics) {
    if (t.sections === undefined) continue;
    if (!Array.isArray(t.sections)) { issues.push(issue('LESSON_SHAPE', `topic ${t.id}: sections must be a list`, { id: t.id })); continue; }
    t.sections.forEach((s, i) => {
      for (const why of sectionProblems(s)) issues.push(issue('LESSON_SHAPE', `topic ${t.id}, section ${(s && s.id) || i + 1}: ${why}`, { id: t.id }));
    });
  }
  return issues;
}

module.exports = { lessonIssues, sectionProblems, BLOCKS };
