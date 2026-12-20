'use strict';
// Authoring mistakes that pass the schema and only show up on the page. Read by `cli.js check`; needs no private files.
const { issue } = require('./errors');
const { keyIndices } = require('../../../engine/v1/core/quiz.js');

// TeX as an author writes it. A lone backslash escape in a code trace ("\n") is not TeX.
const TEX = /\$[^$]+\$|\\[a-zA-Z]{2,}|\\[([]/;

/* every block inside a topic or a solution, however deeply it is nested */
function walk(value, visit) {
  if (!value || typeof value !== 'object') return;
  if (typeof value.t === 'string') visit(value);
  Object.values(value).forEach(v => walk(v, visit));
}

/** the body cells of a trace or handTrace, and a handTrace's answers: the page prints these as written (headings may hold maths) */
const plainCells = b => [b.rows, b.given, b.t === 'handTrace' ? b.key : null].filter(Array.isArray).flat(2).filter(c => typeof c === 'string');

function checkContent({ site, solutions }) {
  const issues = [];
  const cells = (where, id) => b => {
    if (b.t !== 'trace' && b.t !== 'handTrace') return;
    const bad = plainCells(b).find(c => TEX.test(c));
    if (bad) issues.push(issue('TEX_IN_PLAIN_CELL', `${where}: a ${b.t} cell prints as source, so write it in Unicode: ${bad}`, { id }));
  };
  for (const t of site.topics) {
    const keys = [];
    walk(t, b => {
      cells('topic ' + t.id, t.id)(b);
      if ((b.t === 'predict' || b.t === 'yourMove') && Array.isArray(b.choices) && b.choices.length > 1) {
        // a predict may give its answer as the choice's text in place of an index
        const at = b.key === undefined ? b.choices.findIndex(c => String(c) === String(b.answer)) : (keyIndices(b.key, b.choices.length) || [-1])[0];
        if (at >= 0) keys.push(at);
      }
    });
    // one block keyed on the first choice is chance; all of several is the default nobody changed
    if (keys.length > 1 && keys.every(k => k === 0)) {
      issues.push(issue('ALL_KEYS_A', `topic ${t.id}: all ${keys.length} predict and yourMove blocks have the first choice as the answer; move some`, { id: t.id }));
    }
  }
  for (const [id, s] of Object.entries((solutions && solutions.solutions) || {})) walk(s.visual, cells('solution ' + id, id));
  return { issues, warnings: [] };
}

module.exports = { checkContent };
