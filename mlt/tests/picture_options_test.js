#!/usr/bin/env node
/* Past questions whose options are pictures: the figure is labelled "Option A", "Option B"..., so the options under it
   must be exactly those labels, in the same order, and nothing on the card may describe the right one.
   node tests/picture_options_test.js */
const fs = require('fs'), path = require('path'), assert = require('assert');
const ROOT = path.join(__dirname, '..'), read = f => fs.readFileSync(path.join(ROOT, f), 'utf8');
global.window = global;
for (const f of fs.readdirSync(path.join(ROOT, 'topics'))) require(path.join(ROOT, 'topics', f));
const qs = [];
(function walk(o) { if (!o || typeof o !== 'object') return; if (o.wording && o.options && o.key) qs.push(o); else Object.values(o).forEach(walk); })(window.TOPICS);
const labelled = qs.filter(q => />Option A<\/text>/.test(q.wording));
for (const q of labelled) {
  const inFigure = [...q.wording.matchAll(/>(Option [A-H])<\/text>/g)].map(m => m[1]);
  assert.deepStrictEqual(q.options, inFigure, q.id + ': options must be the figure labels, in the same order');
}
const q = labelled.find(x => x.id === 'lg14');
assert(q, 'lg14 must show its four options as labelled pictures');
assert.deepStrictEqual(q.options, ['Option A', 'Option B', 'Option C', 'Option D'], 'lg14 options');
assert.deepStrictEqual(q.key.opts, [2], 'lg14 key');
const shown = [q.context, q.wording, q.options.join(' ')].join(' ');
assert(!/max(imum)?[ -]margin|widest|equidistant|centrally/i.test(shown), 'lg14 names its own answer before the solution');
/* past questions keep paper order, which the A to D labels depend on */
for (const f of ['js/engine.js', 'js/mock.js']) assert(/p\.options\.forEach\(/.test(read(f)), f + ' no longer shows past-question options in paper order');
console.log('picture_options_test: ' + labelled.length + ' of ' + qs.length + ' past questions with options use pictures, all in figure order');
