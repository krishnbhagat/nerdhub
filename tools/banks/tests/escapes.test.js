'use strict';
// No Markdown `\-` reaches a student. The engine does not read that escape, so the backslash would show beside the minus sign.
if (!require('./helpers').needsPacks(__filename)) return;
const test = require('node:test');
const assert = require('node:assert/strict');
const vm = require('node:vm');
const { BANKS } = require('../banks');
const { siteOf } = require('../lib/check-emit');
const { unescapeMinus } = require('../lib/text');

test('a minus escaped for Markdown is unescaped in text and tables, and left alone in code and maths', () => {
  assert.equal(unescapeMinus('| \\-1 | 1 |\n| \\-5 | \\-1 |'), '| -1 | 1 |\n| -5 | -1 |');
  for (const kept of ['$a\\-b$', '$$x \\- y$$', '`\\-`', '```\n\\-v\n```']) assert.equal(unescapeMinus(kept), kept);
  assert.equal(unescapeMinus('costs \\$5, then \\-2 and $z$'), 'costs \\$5, then -2 and $z$');
});

test('no emitted stem, passage, choice or quoted word shows a backslash before a minus', () => {
  let seen = 0;
  for (const bank of Object.values(BANKS)) {
    const target = siteOf(bank);
    for (const file of target.list('pyqs')) {
      let pack;
      vm.runInNewContext(target.read(file), { APP: { registerPack: (_e, _t, p) => (pack = p) } });
      for (const q of Array.isArray(pack) ? pack : pack.pyqs) {
        const shown = [q.stem, q.parent?.text, ...(q.options || []), ...(q.sol?.stepUses || []).flat()].filter(Boolean);
        for (const s of shown) assert.equal(unescapeMinus(s), s, `${bank.id} ${q.id}: ${s.slice(0, 80)}`);
        seen++;
      }
    }
  }
  assert.ok(seen > 0);
});
