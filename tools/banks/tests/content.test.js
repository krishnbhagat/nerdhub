'use strict';
const test = require('node:test');
const assert = require('node:assert/strict');
const { checkContent } = require('../lib/content');

const codes = (site, solutions) => checkContent({ site, solutions }).issues.map(i => i.code);
const topic = (...core) => ({ topics: [{ id: 't1', sections: [{ id: 's', core }] }] });
const move = key => ({ t: 'yourMove', key, choices: ['a', 'b', 'c'] });

test('TeX in a trace or handTrace cell is refused; headings and code escapes are not', () => {
  assert.deepEqual(codes(topic({ t: 'trace', cols: ['$x$'], rows: [['$x^2$']] })), ['TEX_IN_PLAIN_CELL']);
  assert.deepEqual(codes(topic({ t: 'handTrace', cols: ['n'], given: [['']], key: ['\\sqrt{2}'] })), ['TEX_IN_PLAIN_CELL']);
  assert.deepEqual(codes(topic(), { solutions: { q: { visual: { t: 'trace', cols: ['a'], rows: [['\\(x\\)']] } } } }), ['TEX_IN_PLAIN_CELL']);
  assert.deepEqual(codes(topic({ t: 'trace', cols: ['$\\|x\\|^2$'], rows: [['‖x‖²'], ['print("a\\n")'], ['costs $5']] })), []);
});

test('a topic whose every choose block is keyed on the first choice is flagged', () => {
  assert.deepEqual(codes(topic(move(0), { t: 'predict', choices: ['x', 'y'], answer: 'x' })), ['ALL_KEYS_A']);
  assert.deepEqual(codes(topic(move(0), move(2))), []);
  assert.deepEqual(codes(topic(move(0))), []);
});
