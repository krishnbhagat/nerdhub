#!/usr/bin/env node
/* Numeric past-question grading: runs the real window.natOk line from js/engine.js against the real keys.
   node tests/nat_keys_test.js */
const fs = require('fs'), path = require('path'), assert = require('assert');
const ROOT = path.join(__dirname, '..'), read = f => fs.readFileSync(path.join(ROOT, f), 'utf8');
global.window = global;
const line = read('js/engine.js').match(/^ *window\.natOk = .*$/m);
assert(line, 'window.natOk not found in js/engine.js');
eval(line[0]);
for (const f of fs.readdirSync(path.join(ROOT, 'topics'))) require(path.join(ROOT, 'topics', f));
const keys = {};
(function walk(o) { if (!o || typeof o !== 'object') return; if (o.type === 'SA' && o.key) keys[o.id] = o.key; Object.values(o).forEach(walk); })(window.TOPICS);
let n = 0;
const check = (id, v, want) => { n++; assert.strictEqual(natOk(keys[id], v), want, id + ' answer ' + v + ' should be ' + (want ? 'accepted' : 'rejected')); };
['1.25', '1.250', '1.5', '1.50'].forEach(v => check('nb29', v, true));
['1.37', '1.3', '1.2', '1.6', ''].forEach(v => check('nb29', v, false));
['0.67', '0.673', '0.6728', '0.73'].forEach(v => check('lr07', v, true));
['0.70', '0.68', '0.72', '0.66', '0.74'].forEach(v => check('lr07', v, false));
/* every other numeric key is still the plain range lo..hi */
for (const [id, k] of Object.entries(keys)) {
  if (id === 'nb29' || id === 'lr07') continue;
  assert(!k.ranges, id + ' has unexpected ranges');
  check(id, k.lo, true); check(id, k.hi, true); check(id, (k.lo + k.hi) / 2, true); check(id, k.lo - 0.001, false); check(id, k.hi + 0.001, false);
}
for (const f of ['js/engine.js', 'js/mock.js']) assert(/natOk\((p\.key), /.test(read(f)), f + ' does not grade with natOk');
console.log('nat_keys_test: ' + Object.keys(keys).length + ' numeric keys, ' + n + ' grading checks passed');
