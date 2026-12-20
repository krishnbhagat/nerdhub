'use strict';
const test = require('node:test');
const assert = require('node:assert/strict');
const { parse } = require('../grammars/endterm-md');
const { read } = require('./helpers');

const codesOf = (r) => r.issues.map((i) => i.code);

test('parses every header block of the fixture with its section context', () => {
  const r = parse(read('bank.md'));
  assert.deepEqual(r.issues, []);
  assert.equal(r.headerLines, 7);
  assert.deepEqual(r.blocks.map((b) => [b.kind, b.id, b.marks, b.type]), [
    ['question', '1001', 2, 'SA'],
    ['question', '1002', 3, 'MCQ'],
    ['parent', '2000', 0, 'COMPREHENSION'],
    ['child', '2001', 4, 'MSQ'],
    ['parent', '2000', 0, 'COMPREHENSION'],
    ['child', '2002', 1, 'SA'],
    ['question', '9001', 0, 'MCQ'],
  ]);
  const q2 = r.blocks[1];
  assert.deepEqual(q2.ctx, { topic: 'Alpha Topic', subtopic: 'Alpha One', pattern: 'Basics', format: 'Multiple Choice - Single Correct' });
});

test('bullets in the stem stay in the stem; only lettered lines after OPTIONS are options', () => {
  const q2 = parse(read('bank.md')).blocks[1];
  assert.match(q2.stem, /\* first fact\n\* second fact$/);
  assert.deepEqual(q2.options.map((o) => o.letter + o.text), ['AOne', 'BTwo with $x^{2}$', 'CThree']);
});

test('trailing spaces and CRLF line endings do not change the parse', () => {
  const plain = parse(read('bank.md'));
  const messy = parse(read('bank.md').replace(/\n/g, '  \r\n'));
  assert.deepEqual(messy.blocks.map((b) => [b.id, b.stem, b.options]), plain.blocks.map((b) => [b.id, b.stem, b.options]));
});

test('a header-looking line that fails the strict grammar is counted and reported', () => {
  const r = parse(read('bank.md') + '\n### Question 9 (ID: 777 | Marks: 1.00 | Type SA)\n\nBroken header.\n');
  assert.equal(r.headerLines, 8);
  assert.equal(r.blocks.length, 7);
  assert.ok(codesOf(r).includes('UNKNOWN_HEADING'));
});

test('text between a section heading and the first block is a leftover line', () => {
  const r = parse(read('bank.md').replace('#### Type: Numerical/Integer Type\n', '#### Type: Numerical/Integer Type\n\nstray words\n'));
  assert.deepEqual(codesOf(r), ['LEFTOVER_LINE']);
});

test('a non-option line after OPTIONS is a leftover line, not silently dropped', () => {
  const r = parse(read('bank.md').replace('* C. Three', '* C. Three\n\nPlease note this line'));
  assert.ok(codesOf(r).includes('LEFTOVER_LINE'));
});

test('out-of-order option letters and an empty stem are reported', () => {
  assert.ok(codesOf(parse(read('bank.md').replace('* B. Two with', '* C. Two with'))).includes('OPTION_LETTERS'));
  assert.ok(codesOf(parse(read('bank.md').replace('Select all that apply.\n', ''))).includes('EMPTY_STEM'));
});

test('a block outside any section is reported', () => {
  const r = parse('### Question 1 (ID: 5 | Marks: 1.00 | Type: SA)\n\nNo section above me.\n');
  assert.deepEqual(codesOf(r), ['NO_SECTION']);
});
