'use strict';
// The solutions sidecar: worked solutions written by hand, joined to a bank's questions by id when the packs are emitted.
// A bank with no such file, or a question with no entry, is fine: the page then shows the official key only.
// Anything doubtful throws, naming the question: a solution that explains the wrong option is worse than none.
const { validate: checkInteractive } = require('../../../engine/v1/surfaces/_interactive.js');
const { unescapeMinus } = require('./text');
const LETTERS = 'ABCDEFGH';
const TEXT = ['idea', 'method', 'verify', 'trap', 'rule'];
/* the page shuffles the choices, so a letter written in a text would point at the wrong one */
const NAMES_A_LETTER = /\b[Oo]ptions?\s+\*{0,2}\(?[A-H]\b(?!['’])|\([A-H] (?:is )?(?:true|false)\)/;
/* a trap is also printed in the topic's public revision notes, far from its question: a decimal, a number of two digits or a point there is the question's own */
const QUOTES_THE_QUESTION = /\d\.\d|\d{2}|\(\s*[−-]?\d+\s*,\s*[−-]?\d+\s*\)/;
const KNOWN = new Set(['hint', 'steps', 'whyWrong', 'figure', 'visual', 'keyNote', 'slips', 'checkedBy', 'stemFigure', 'optionFigures', ...TEXT]);

const isText = (v) => typeof v === 'string' && v.trim() !== '';
const isDrawing = (svg) => isText(svg) && /^<svg[\s>]/.test(svg) && !/<script|<foreignObject|\son[a-z]+\s*=|href\s*=/i.test(svg);
// a step is its text, or {text, uses}: the words (or a piece of a formula) of the question that the step works from
const isStep = (v) => isText(v) || (!!v && isText(v.text) && Object.keys(v).every((k) => k === 'text' || k === 'uses')
  && (v.uses === undefined || (Array.isArray(v.uses) && v.uses.length > 0 && v.uses.every(isText))));

/* the step a mistake was made at: counted from 1, as the page prints it */
const isStepNo = (n, steps) => Number.isInteger(n) && n >= 1 && n <= steps.length;

/* a stepped picture under the worked method: the engine's plot player or trace table (surfaces/_blocks.js), as data only */
const SHAPES = ['line', 'arrow', 'path', 'poly', 'circ', 'pt', 'bar', 'text'];
const isRange = (v) => Array.isArray(v) && v.length === 2 && v.every(Number.isFinite) && v[0] < v[1];
const isPoints = (p) => Array.isArray(p) && p.length > 0 && p.every((x) => (Array.isArray(x) ? isPoints(x) : Number.isFinite(x)));
const onlyKeys = (o, keys) => Object.keys(o).every((k) => keys.includes(k));
/** @returns {string[]} what is wrong with a player or trace block; empty when it can be drawn */
function checkVisual(v) {
  if (!v || typeof v !== 'object') return ['it must be a block with "t": "player" or "trace"'];
  if (v.t === 'trace') {
    if (!onlyKeys(v, ['t', 'title', 'cols', 'rows', 'notes'])) return ['a trace takes only title, cols, rows and notes'];
    if (!Array.isArray(v.cols) || !v.cols.length || !v.cols.every(isText)) return ['"cols" must be a list of headings'];
    if (!Array.isArray(v.rows) || !v.rows.length || !v.rows.every((r) => Array.isArray(r) && r.length === v.cols.length)) return ['every row needs one cell per column'];
    return v.notes === undefined || isText(v.notes) || (Array.isArray(v.notes) && v.notes.length === v.rows.length) ? [] : ['"notes" must be a text, or one note per row'];
  }
  if (v.t !== 'player') return ['"t" must be "player" or "trace"'];
  const bad = [];
  if (!onlyKeys(v, ['t', 'title', 'data', 'ax', 'key', 'frames', 'printAll'])) bad.push('unknown player field');
  if (!isText(v.title)) bad.push('"title" must be text');
  if (!v.ax || !isRange(v.ax.x) || !isRange(v.ax.y)) bad.push('"ax" needs "x" and "y" ranges');
  if (!Array.isArray(v.frames) || !v.frames.length) return [...bad, '"frames" must be a list of at least one step'];
  v.frames.forEach((f, i) => {
    if (!onlyKeys(f, ['el', 'say', 'math'])) bad.push(`step ${i + 1} has an unknown field`);
    if (!isText(f.say)) bad.push(`step ${i + 1} needs "say": the picture in words`);
    if (!Array.isArray(f.el) || !f.el.length || !f.el.every((e) => e && SHAPES.includes(e.t) && isPoints(e.p))) bad.push(`step ${i + 1} needs "el": shapes (${SHAPES.join(', ')}) with numbers in "p"`);
  });
  return bad;
}

/**
 * @param {?object} data the parsed sidecar, or null @param {string} bankId
 * @param {Map<string, {type: string, stem: string, options?: object[]}>} blocks graded questions by id
 * @param {Map<string, {answer_indices?: number[]}>} keys the official keys by id
 * @returns {Map<string, {hints?: string[], sol: object}>} what to add to each question's record
 */
function readSolutions(data, bankId, blocks, keys) {
  const out = new Map();
  if (!data) return out;
  if (data.schema !== 1 || data.bank !== bankId) throw new Error(`solutions: expected schema 1 for bank ${bankId}`);
  for (const [id, s] of Object.entries(data.solutions || {})) {
    const fail = (msg) => { throw new Error(`solution for ${id}: ${msg}`); };
    const block = blocks.get(id);
    if (!block) fail('there is no graded question with this id');
    for (const k of Object.keys(s)) if (!KNOWN.has(k)) fail(`unknown field "${k}"`);
    if (!Array.isArray(s.steps) || !s.steps.length || !s.steps.every(isStep)) fail('"steps" must be a list of at least one step: a text, or {"text", "uses"}');
    for (const field of ['hint', 'steps', 'whyWrong', 'keyNote', 'slips', ...TEXT]) {
      const named = NAMES_A_LETTER.exec(JSON.stringify(s[field]) || '');
      if (named) fail(`"${field}" says "${named[0]}": the choices are shuffled on the page, so say what the choice states`);
    }
    const quoted = QUOTES_THE_QUESTION.exec(s.trap || '');
    if (quoted) fail(`"trap" says "${quoted[0]}": it is also shown in the public revision notes without its question, so name the mistake, not the question's numbers`);
    if (!isText(s.checkedBy)) fail('"checkedBy" must say how the answer was verified');
    const sol = {};
    for (const k of TEXT) {
      if (s[k] === undefined) continue;
      if (!isText(s[k])) fail(`"${k}" must be text`);
      sol[k] = s[k];
    }
    sol.steps = s.steps.map((x) => (typeof x === 'string' ? x : x.text));
    const uses = s.steps.map((x) => (typeof x === 'string' ? [] : x.uses || []));
    /* a minus sign the bank escapes reads the same either way: a question rebuilt from its pack no longer has the escape */
    for (const words of uses.flat()) if (!unescapeMinus(block.stem).includes(unescapeMinus(words))) fail(`a step uses "${words}", which is not in the question as written`);
    if (uses.some((u) => u.length)) sol.stepUses = uses;
    if (s.whyWrong !== undefined) {
      const choices = (block.options || []).length;
      if (!choices) fail('"whyWrong" is for questions with choices');
      const right = keys.get(id).answer_indices;
      sol.optionNotes = {};
      for (const [letter, note] of Object.entries(s.whyWrong)) {
        const at = letter.length === 1 ? LETTERS.indexOf(letter) : -1;
        if (at < 0 || at >= choices) fail(`"${letter}" is not one of its ${choices} choices (A is the first as the bank lists them)`);
        if (right.includes(at)) fail(`choice ${letter} is in the official key, so it cannot be explained as wrong`);
        const n = typeof note === 'string' ? { why: note } : note;
        if (!n || !isText(n.why) || (n.cause !== undefined && !isText(n.cause))) fail(`choice ${letter} needs "why" (and "cause" if given) as text`);
        if (n.step !== undefined && !isStepNo(n.step, s.steps)) fail(`choice ${letter}: "step" is the number of one of its ${s.steps.length} steps`);
        sol.optionNotes[letter] = { why: n.why, ...(n.cause ? { cause: n.cause } : {}), ...(n.step ? { step: n.step } : {}) };
      }
    }
    if (s.slips !== undefined) {
      if ((block.options || []).length) fail('"slips" is for typed answers; choices are explained in "whyWrong"');
      if (!Array.isArray(s.slips) || !s.slips.length) fail('"slips" must be a list of {"answer", "why", "step"}');
      const right = [].concat(keys.get(id).answers || keys.get(id).answer || []).map(Number).filter(Number.isFinite), seen = new Set();
      sol.slips = s.slips.map((x) => {
        const { answer, why, step, ...rest } = x || {};
        if (!isText(answer) || !Number.isFinite(Number(answer)) || !isText(why) || Object.keys(rest).length) fail('each slip needs "answer" (the wrong number, as text) and "why"');
        if (step !== undefined && !isStepNo(step, s.steps)) fail(`the slip "${answer}": "step" is the number of one of its ${s.steps.length} steps`);
        if (right.includes(Number(answer)) || seen.has(Number(answer))) fail(`the slip "${answer}" is the right answer, or is listed twice`);
        seen.add(Number(answer));
        return { answer, why, ...(step ? { step } : {}) };
      });
    }
    if (s.figure !== undefined) {
      const { svg, interactive, caption, ...rest } = s.figure || {};
      if (Object.keys(rest).length) fail(`"figure" has an unknown field "${Object.keys(rest)[0]}"`);
      if (caption !== undefined && !isText(caption)) fail('"figure.caption" must be text');
      if (interactive !== undefined) {
        if (svg !== undefined) fail('"figure" takes "svg" or "interactive", not both');
        const problems = checkInteractive(interactive);
        if (problems.length) fail(`"figure.interactive": ${problems.join('; ')}`);
      } else {
        if (!isText(svg) || !/^<svg[\s>]/.test(svg)) fail('"figure" needs an "svg" that starts with <svg, or "interactive"');
        if (/<script|<foreignObject|\son[a-z]+\s*=|href\s*=/i.test(svg)) fail('"figure" may only draw: no script, links or event handlers');
      }
      sol.figure = { ...(interactive ? { interactive } : { svg }), ...(caption ? { caption } : {}) };
    }
    if (s.visual !== undefined) {
      const problems = checkVisual(s.visual);
      if (problems.length) fail(`"visual": ${problems.join('; ')}`);
      sol.visual = s.visual;
    }
    if (s.keyNote !== undefined) {
      const { official, verified, why, answer, ...rest } = s.keyNote || {};
      if (!isText(official) || !isText(verified) || (why !== undefined && !isText(why)) || Object.keys(rest).length) {
        fail('"keyNote" needs "official" (what the key says) and "verified" (what the maths gives) as text, and may add "why" and "answer"');
      }
      sol.keyNote = { official, verified, ...(why ? { why } : {}) };
      if (answer !== undefined) {   // the key itself is wrong or incomplete: what the maths gives, and the question is no longer counted
        const n = (block.options || []).length, given = keys.get(id);
        if (!Array.isArray(answer) || (!answer.length && !n) || !answer.every(isText)) fail('"keyNote.answer" is a list: letters in the bank\'s order ([] when no choice is right), or typed answers ("0.5", "6.9 to 7")');
        sol.keyNote.answer = n ? answer.map((l) => LETTERS.indexOf(l)).sort((a, b) => a - b) : answer;
        if (n && !sol.keyNote.answer.every((i) => i >= 0 && i < n)) fail(`"keyNote.answer" names a choice it does not have (${n} choices)`);
        if (n && JSON.stringify(sol.keyNote.answer) === JSON.stringify([].concat(given.answer_indices).sort((a, b) => a - b))) fail('"keyNote.answer" is the official key: leave it out when the key is right');
      }
    }
    const hints = s.hint === undefined ? [] : [].concat(s.hint);
    if (!hints.every(isText)) fail('"hint" must be text, or a list of texts');
    const add = hints.length ? { hints, sol } : { sol };
    // pictures the question itself needs before it is answered: one beside the text, or one per choice
    if (s.stemFigure !== undefined) {
      if (!isDrawing(s.stemFigure.svg)) fail('"stemFigure" needs an "svg" that only draws');
      add.figure = { svg: s.stemFigure.svg };
    }
    if (s.optionFigures !== undefined) {
      const list = s.optionFigures;
      if (!Array.isArray(list) || list.length !== (block.options || []).length || !list.every((f) => f && isText(f.label) && isDrawing(f.svg))) {
        fail('"optionFigures" needs one {"label", "svg"} per choice, in the bank\'s order');
      }
      add.options = list.map((f) => f.label);
      add.optionFigures = list.map((f) => f.svg);
    }
    out.set(id, add);
  }
  return out;
}

module.exports = { readSolutions, checkVisual };
