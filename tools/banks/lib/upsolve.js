'use strict';
// A bank's Upsolve set: original problems in tools/banks/<bank>/upsolve.json, harder than the past papers. The page file is written
// only when every problem can be shown, marked and explained: a wrong answer with no reason, or a choice with no note, is refused.
const LETTERS = 'ABCDEF';
const FIELDS = new Set(['id', 'topic', 'twist', 'title', 'type', 'stem', 'options', 'key', 'tolerance', 'hints', 'shortcut', 'sol', 'source']);
const SOURCE = new Set(['exam', 'term', 'q', 'file', 'page']); // file and page only trace it here: the page is not told them
const SOL = new Set(['idea', 'steps', 'trap', 'slips', 'optionNotes']);
const isText = (v) => typeof v === 'string' && v.trim() !== '';
const texts = (v) => Array.isArray(v) && v.length > 0 && v.every(isText);

/** @param {?object[]} problems @param {string[]} topicIds @returns {?{problems: object[], topics: Object<string, number>}} null when the bank has none */
function readUpsolve(problems, topicIds) {
  if (problems === undefined || problems === null) return null;
  const { TWISTS } = require('../../../engine/v1/surfaces/upsolve.js'); // the page names the twists; only a bank that has problems needs it
  if (!Array.isArray(problems) || !problems.length) throw new Error('upsolve.json: "problems" must be a list');
  const seen = new Set(), topics = {};
  for (const p of problems) {
    const no = (why) => { throw new Error(`upsolve.json ${p && p.id}: ${why}`); };
    if (!p || !/^up-[a-z0-9-]+$/.test(p.id || '')) no('"id" is "up-" and lower-case words');
    if (seen.has(p.id)) no('the id is used twice');
    seen.add(p.id);
    const extra = Object.keys(p).find((k) => !FIELDS.has(k)) || Object.keys(p.sol || {}).find((k) => !SOL.has(k)) || Object.keys(p.source || {}).find((k) => !SOURCE.has(k));
    if (extra) no(`unknown field "${extra}"`);
    if (!topicIds.includes(p.topic)) no(`no topic "${p.topic}"`);
    if (!Object.prototype.hasOwnProperty.call(TWISTS, p.twist)) no(`"twist" is one of ${Object.keys(TWISTS).join(', ')}`);
    if (![p.title, p.stem, p.shortcut].every(isText)) no('needs "title", "stem" and "shortcut"');
    if (p.hints !== undefined && !texts(p.hints)) no('"hints" is a list of texts');
    const from = p.source;
    if (!from || !isText(from.exam) || !isText(from.q) || typeof from.term !== 'string') no('"source" says where the twist came from: "exam", "term" (may be empty) and "q"');
    const s = p.sol;
    if (!s || !isText(s.idea) || !isText(s.trap) || !texts(s.steps) || s.steps.length < 2) no('"sol" needs "idea", "trap" and two "steps" or more');
    const whole = JSON.stringify(p);
    if (/\b[Oo]ptions?\s+\*{0,2}\(?[A-F]\b(?!['’])/.test(whole)) no('names a choice by its letter, and the choices are shuffled on the page');
    const stepped = (n) => Number.isInteger(n) && n >= 1 && n <= s.steps.length;
    if (p.type === 'NAT') {
      if (p.options || s.optionNotes) no('a typed question has no choices');
      if (!texts(p.key) || !p.key.every((k) => Number.isFinite(Number(k)))) no('"key" is a list of numbers, as text');
      const used = new Set(p.key.map(Number)), slack = p.tolerance === undefined ? 0 : p.tolerance;
      if (typeof slack !== 'number' || !(slack >= 0)) no('"tolerance" is how far a typed number may be from the key');
      if (!Array.isArray(s.slips) || !s.slips.length) no('needs the usual wrong numbers in "slips"');
      for (const x of s.slips) {
        if (!x || !isText(x.answer) || !Number.isFinite(Number(x.answer)) || !isText(x.why) || !stepped(x.step)) no('each slip needs "answer", "why" and the "step" it missed');
        if (used.has(Number(x.answer))) no(`the slip "${x.answer}" is the answer, or is listed twice`);
        used.add(Number(x.answer));
        if (p.key.some((k) => Math.abs(Number(x.answer) - Number(k)) <= slack)) no(`the slip "${x.answer}" is within the tolerance of the answer`);
      }
    } else if (p.type === 'MCQ' || p.type === 'MSQ') {
      if (p.tolerance !== undefined) no('only a typed number has a "tolerance"');
      if (!texts(p.options) || p.options.length < 3 || p.options.length > LETTERS.length || s.slips) no('needs three or more "options" and no "slips"');
      const has = [...LETTERS.slice(0, p.options.length)], key = [].concat(p.key);
      if ((p.type === 'MCQ') !== (typeof p.key === 'string') || !key.length || !key.every((k) => has.includes(k)) || new Set(key).size !== key.length) no('"key" is one letter (MCQ) or a list of letters (MSQ)');
      const notes = s.optionNotes || {};
      for (const letter of has) {
        const n = notes[letter], right = key.includes(letter);
        if (right && n) no(`choice ${letter} is right, so it has no note`);
        if (!right && (!n || !isText(n.why) || !stepped(n.step))) no(`wrong choice ${letter} needs "why" and the "step" it missed`);
      }
    } else no('"type" is MCQ, MSQ or NAT');
    topics[p.topic] = (topics[p.topic] || 0) + 1;
  }
  /* the page marks a typed number as NUM, and shows the exam it grew from but not our copy of it */
  const shown = problems.map((p) => Object.assign({}, p, p.type === 'NAT' ? { type: 'NUM' } : {}, { source: { exam: p.source.exam, term: p.source.term, q: p.source.q } }));
  return { problems: shown, topics };
}

module.exports = { readUpsolve };
