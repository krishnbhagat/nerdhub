'use strict';
// Grammar adapter for the categorized End term Markdown bank (ENGINE_V1_SPEC section 5).
// Turns the Markdown into blocks and reports anything it cannot place; it never skips a line silently.
const { issue } = require('../lib/errors');

const HEADER = /^### (?:\\\[)?(Question|Parent Question|Child Question) (\d+) \(ID: (\d+) \| Marks: ([\d.]+) \| Type: (\w+)\)(?:\\\])?\s*$/;
// Deliberately looser than HEADER: it counts header-looking lines independently of the strict grammar.
const LOOSE_HEADER = /^###.*\(ID:/;
const KINDS = { Question: 'question', 'Parent Question': 'parent', 'Child Question': 'child' };
const OPTION = /^\* ([A-H])\. (.*)$/;
const OPTIONS_MARK = '**OPTIONS:**';
const nonBlank = (lines) => lines.filter((l) => l !== '');

function finishBlock(block, issues) {
  const body = block.body.slice();
  while (body.length && body[0].text === '') body.shift();
  while (body.length && body[body.length - 1].text === '') body.pop();

  const at = `${block.kind} ${block.id} (line ${block.line})`;
  const markAt = body.findIndex((l) => l.text === OPTIONS_MARK);
  const stemLines = (markAt < 0 ? body : body.slice(0, markAt)).map((l) => l.text);
  const options = [];
  for (const l of markAt < 0 ? [] : body.slice(markAt + 1)) {
    if (l.text === '') continue;
    const m = OPTION.exec(l.text);
    if (m) options.push({ letter: m[1], text: m[2] });
    else issues.push(issue('LEFTOVER_LINE', `${at}: line ${l.n} is not an option: ${l.text.slice(0, 80)}`, { id: block.id }));
  }
  options.forEach((o, i) => {
    if (o.letter !== String.fromCharCode(65 + i)) {
      issues.push(issue('OPTION_LETTERS', `${at}: option ${i + 1} is lettered ${o.letter}`, { id: block.id }));
    }
  });

  block.stem = stemLines.join('\n').trim();
  block.options = options;
  if (!block.stem) issues.push(issue('EMPTY_STEM', `${at}: no question text`, { id: block.id }));

  // Round trip: stem + options must reproduce every non-blank body line, in order.
  const rebuilt = [...nonBlank(block.stem.split('\n')), ...(markAt < 0 ? [] : [OPTIONS_MARK]), ...options.map((o) => `* ${o.letter}. ${o.text}`)];
  const original = nonBlank(body.map((l) => l.text));
  if (rebuilt.length !== original.length || rebuilt.some((l, i) => l !== original[i])) {
    issues.push(issue('ROUNDTRIP', `${at}: parsed text does not reproduce the source lines`, { id: block.id }));
  }
  delete block.body;
}

function parse(text) {
  const lines = text.replace(/\r\n?/g, '\n').split('\n').map((l) => l.replace(/\s+$/, ''));
  const issues = [];
  const blocks = [];
  let ctx = { topic: null, subtopic: null, pattern: null, format: null };
  let cur = null;
  let headerLines = 0;
  let sawTitle = false;
  let sawTopic = false;

  const close = () => {
    if (!cur) return;
    finishBlock(cur, issues);
    blocks.push(cur);
    cur = null;
  };

  lines.forEach((text1, i) => {
    const n = i + 1;
    if (LOOSE_HEADER.test(text1)) headerLines++;

    const m = HEADER.exec(text1);
    if (m) {
      close();
      if (!ctx.topic || !ctx.subtopic || !ctx.pattern || !ctx.format) {
        issues.push(issue('NO_SECTION', `line ${n}: block ${m[3]} sits outside a Topic/Subtopic/Pattern/Type section`, { id: m[3] }));
      }
      cur = { kind: KINDS[m[1]], ordinal: Number(m[2]), id: m[3], marks: parseFloat(m[4]), type: m[5], line: n, ctx: { ...ctx }, body: [] };
      return;
    }

    let h;
    if ((h = /^# Topic: (.+)$/.exec(text1))) {
      close();
      sawTopic = true;
      ctx = { topic: h[1], subtopic: null, pattern: null, format: null };
    } else if ((h = /^## Subtopic: (.+)$/.exec(text1))) {
      close();
      ctx = { ...ctx, subtopic: h[1], pattern: null, format: null };
    } else if ((h = /^### Pattern: (.+)$/.exec(text1))) {
      close();
      ctx = { ...ctx, pattern: h[1], format: null };
    } else if ((h = /^#### Type: (.+)$/.exec(text1))) {
      close();
      ctx = { ...ctx, format: h[1] };
    } else if (text1.startsWith('# ') && !sawTitle && !sawTopic && blocks.length === 0) {
      close();
      sawTitle = true;
    } else if (/^#{1,6} /.test(text1)) {
      close();
      issues.push(issue('UNKNOWN_HEADING', `line ${n}: heading is neither a section heading nor a valid question header: ${text1.slice(0, 100)}`));
    } else if (/^---+$/.test(text1)) {
      close();
    } else if (cur) {
      cur.body.push({ n, text: text1 });
    } else if (text1 !== '') {
      issues.push(issue('LEFTOVER_LINE', `line ${n}: text outside any question block: ${text1.slice(0, 80)}`));
    }
  });
  close();
  return { blocks, headerLines, issues };
}

module.exports = { parse, HEADER };
