'use strict';
const test = require('node:test');
const assert = require('node:assert/strict');
const { readUpsolve } = require('../lib/upsolve');

const from = () => ({ exam: 'Exam', term: '2025', q: 'Q1', file: 'x.pdf', page: 3 });
const mcq = () => ({ source: from(), id: 'up-kernel-rank', topic: 'svm', twist: 'rank', title: 'T', type: 'MCQ', stem: 'S', options: ['a', 'b', 'c', 'd'], key: 'B', hints: ['h'], shortcut: 'K',
  sol: { idea: 'i', steps: ['one', 'two'], trap: 't', optionNotes: { A: { why: 'w', step: 1 }, C: { why: 'w', step: 2 }, D: { why: 'w', step: 2 } } } });
const typed = () => ({ source: from(), id: 'up-margin', topic: 'pca', twist: 'sign', title: 'T', type: 'NAT', stem: 'S', key: ['2.5'], shortcut: 'K',
  sol: { idea: 'i', steps: ['one', 'two'], trap: 't', slips: [{ answer: '5', why: 'w', step: 2 }] } });
const read = (p) => readUpsolve([p], ['svm', 'pca']);
const refused = (make, change, why) => { const p = make(); change(p); assert.throws(() => read(p), why); };

test('a bank without the file has no Upsolve', () => {
  assert.equal(readUpsolve(undefined, []), null);
  assert.equal(readUpsolve(null, []), null);
  assert.throws(() => readUpsolve([], []), /must be a list/);
});

test('good problems are counted by topic', () => {
  const second = Object.assign(typed(), { id: 'up-other' });
  assert.deepEqual(readUpsolve([mcq(), typed(), second], ['svm', 'pca']).topics, { svm: 1, pca: 2 });
  const msq = Object.assign(mcq(), { type: 'MSQ', key: ['B', 'D'] });
  delete msq.sol.optionNotes.D;
  assert.equal(read(msq).problems.length, 1);
});

test('every wrong answer a student can give is explained', () => {
  refused(mcq, (p) => delete p.sol.optionNotes.C, /wrong choice C needs/);
  refused(mcq, (p) => { p.sol.optionNotes.B = { why: 'w', step: 1 }; }, /choice B is right/);
  refused(mcq, (p) => { p.sol.optionNotes.A.step = 3; }, /wrong choice A needs/);
  refused(typed, (p) => { p.sol.slips = []; }, /usual wrong numbers/);
  refused(typed, (p) => { p.sol.slips[0].answer = '2.50'; }, /is the answer/);
  refused(typed, (p) => { p.sol.slips.push({ answer: '5.0', why: 'w', step: 1 }); }, /listed twice/);
  refused(typed, (p) => { p.tolerance = 3; }, /within the tolerance/);
  refused(typed, (p) => { p.tolerance = '1'; }, /how far/);
  refused(mcq, (p) => { p.tolerance = 1; }, /only a typed number/);
});

test('a problem that cannot be shown or marked is refused', () => {
  refused(mcq, (p) => { p.id = 'Up 1'; }, /"id" is/);
  refused(mcq, (p) => { p.topic = 'nope'; }, /no topic/);
  refused(mcq, (p) => { p.twist = 'spin'; }, /"twist" is one of/);
  refused(mcq, (p) => { delete p.shortcut; }, /shortcut/);
  refused(mcq, (p) => { p.marks = 2; }, /unknown field "marks"/);
  refused(mcq, (p) => { p.sol.steps = ['one']; }, /two "steps"/);
  refused(mcq, (p) => { p.key = 'E'; }, /"key" is/);
  refused(mcq, (p) => { p.key = ['B']; }, /"key" is/);
  refused(typed, (p) => { p.key = ['two']; }, /"key" is/);
  refused(typed, (p) => { p.options = ['a', 'b', 'c']; }, /no choices/);
  refused(mcq, (p) => { p.sol.trap = 'Picking option C.'; }, /shuffled/);
  assert.throws(() => readUpsolve([mcq(), mcq()], ['svm']), /used twice/);
});

test('a problem says where it came from, and the page is told a typed number is NUM, without our file and page', () => {
  refused(mcq, (p) => delete p.source, /"source" says/);
  refused(mcq, (p) => { p.source.q = ''; }, /"source" says/);
  refused(mcq, (p) => { delete p.source.term; }, /"source" says/);
  refused(mcq, (p) => { p.source.url = 'x'; }, /unknown field "url"/);
  refused(typed, (p) => { p.type = 'SA'; }, /MCQ, MSQ or NAT/);
  const given = typed(), [shown] = read(given).problems;
  assert.deepEqual([shown.type, shown.source], ['NUM', { exam: 'Exam', term: '2025', q: 'Q1' }]);
  assert.equal(given.type, 'NAT', 'the bank is left as written');
});
