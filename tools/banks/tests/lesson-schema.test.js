'use strict';
const test = require('node:test');
const assert = require('node:assert/strict');
const { sectionProblems, lessonIssues } = require('../lib/lesson-schema');

const section = (over) => ({
  id: 's', title: 'A lesson', concepts: ['c'], remember: ['One thing.'],
  core: [{ t: 'p', text: 'Words.' }, { t: 'whatIf', base: '', twists: [] }],
  quiz: [{ id: 'q1' }],
  flow: [{ title: 'First', core: [0], check: 'q1', remember: true }],
  ...over,
});
const only = (over) => sectionProblems(section(over));

test('a well-formed section has nothing wrong with it', () => {
  assert.deepEqual(only({}), []);
});

test('remember given as one string is refused: the page maps over it and fails to load', () => {
  const [why, ...rest] = only({ remember: 'One thing.' });
  assert.match(why, /^remember must be a list of text/);
  assert.equal(rest.length, 0);
  assert.equal(only({ remember: ['ok', 3] }).length, 1);
  const issues = lessonIssues({ topics: [{ id: 't', sections: [section({ remember: 'One thing.' })] }] });
  assert.equal(issues[0].code, 'LESSON_SHAPE');
  assert.match(issues[0].message, /^topic t, section s: remember/);
});

test('the other fields a page reads as lists must be lists', () => {
  for (const key of ['concepts', 'core', 'deep', 'quiz', 'flow', 'levers', 'terms']) assert.ok(only({ [key]: 'x' }).some((w) => w.startsWith(key + ' ')), key);
});

test('a block needs a known type and the fields it is drawn from', () => {
  assert.match(only({ core: [{ t: 'para', text: 'x' }], flow: [] })[0], /no known block type: para/);
  assert.match(only({ core: [{ t: 'table', head: ['a'] }], flow: [] })[0], /rows must be a list of rows/);
  assert.match(only({ deep: [{ t: 'ex', problem: 'p', steps: 'one step' }] })[0], /deep\[0\] \(ex\) steps/);
});

test('a flow step names blocks and checks that exist', () => {
  assert.match(only({ flow: [{ title: 'x', core: [9] }] })[0], /block 9, which is not there/);
  assert.match(only({ flow: [{ title: 'x', check: 'gone' }] })[0], /check names gone/);
  assert.match(only({ flow: [{ core: [0] }] })[0], /title must be text/);
});
