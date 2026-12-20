'use strict';
// The hand-written cheat sheet (js/data/cheat-data.js) against the emitted data it sits beside. Needs no private files.
const test = require('node:test');
const assert = require('node:assert/strict');
const fs = require('node:fs');
const path = require('node:path');
const vm = require('node:vm');
const { BANKS } = require('../banks');
const { siteOf } = require('../lib/check-emit');

const load = (bank) => {
  const target = siteOf(BANKS[bank]), window = { APP: {} };
  for (const f of ['manifest.js', 'counts.js', 'toc.js', 'cheat-data.js']) {
    vm.runInNewContext(fs.readFileSync(path.join(target.outDir, f), 'utf8'), { window, APP: window.APP });
  }
  const APP = JSON.parse(JSON.stringify(window.APP));
  return { bank, exam: BANKS[bank].exam, target, APP, topics: Object.entries(APP.cheat) };
};
const exams = ['mlt-et', 'mlt-q1'].map(load);
const everyTopic = exams.flatMap((e) => e.topics.map(([id, d]) => [id, d, e]));
const strings = (v) => (typeof v === 'string' ? [v] : v && typeof v === 'object' ? Object.values(v).flatMap(strings) : []);

test('every topic of both exams has formula cards, and neither page says the sheet is coming', () => {
  for (const { APP, target } of exams) {
    assert.deepEqual(Object.keys(APP.cheat).sort(), target.site.topics.map((t) => t.id).sort());
    assert.ok(!(APP.manifest.coming || []).includes('cheat'));
  }
});

test('every exam topic supplies formulas and plain flashcard prompts', () => {
  for (const t of exams[0].target.site.topics) {
    assert.ok(t.remember?.formulas?.length, t.id);
    for (const f of t.remember.formulas) {
      assert.ok(f.means.trim(), t.id);
      assert.doesNotMatch(f.means, /[$\\]/, t.id);
    }
  }
});

test('every concept of a topic is on exactly one of its cards', () => {
  for (const [id, d, { APP }] of everyTopic) {
    assert.deepEqual(d.cards.flatMap((c) => c.concept).sort(), Object.keys(APP.toc[id].concepts).sort(), id);
  }
});

test('every lookup row opens a card of its own topic, and no two rows share a pin', () => {
  // the same key surfaces/cheat.js saves a pinned row under
  const slug = (x) => x.toLowerCase().replace(/[^a-z0-9]+/g, '-').replace(/^-|-$/g, '').slice(0, 48);
  for (const [id, d] of everyTopic) {
    const cards = new Set(d.cards.map((c) => c.id));
    assert.equal(cards.size, d.cards.length, `${id}: two cards share an id`);
    for (const row of d.lookup) {
      assert.equal(row.length, 4, `${id}: ${row[0]}`);
      assert.ok(cards.has(row[3]), `${id}: no card "${row[3]}"`);
    }
    assert.equal(new Set(d.lookup.map((r) => slug(r[0]))).size, d.lookup.length, `${id}: two rows would share a pin`);
  }
});

test('no text has an unbalanced $', () => {
  for (const s of exams.flatMap((e) => strings(e.APP.cheat))) assert.equal(s.split('$').length % 2, 1, s);
});

test('every card links its symbols to meanings, shows a tiny example, a trick or a trap, and can be drilled', () => {
  for (const [id, d] of everyTopic) for (const c of d.cards) {
    const at = `${id}/${c.id}`;
    assert.ok(c.spot?.length && c.formula && c.parts?.length, at);
    assert.ok(c.tiny?.ask && c.tiny?.answer, at);
    assert.ok(c.trick || c.trap, at);
    assert.ok(c.drill?.length, at);
    for (const [, meaning, tone] of c.parts) assert.ok(meaning && tone >= 1 && tone <= 5, at);
    for (const [, n] of c.formula.matchAll(/nh-i(\d)/g)) assert.ok(c.parts.some((p) => p[2] === +n), `${at}: colour ${n} has no meaning beside it`);
  }
});

test('a formula card drills real past questions of its topic, and none from the paper kept unseen', () => {
  let checked = 0;
  for (const [id, d, { exam, APP, target }] of everyTopic) {
    const papers = APP.counts.exams[exam].papers, latest = papers[papers.length - 1];
    let pack;
    vm.runInNewContext(fs.readFileSync(path.join(target.outDir, 'pyqs', exam, `${id}.js`), 'utf8'), { APP: { registerPack: (_e, _t, p) => (pack = p) } });
    const list = Array.isArray(pack) ? pack : pack.pyqs;
    const paperOf = new Map(list.map((q) => [String(q.id), q.paper]));
    for (const c of d.cards) for (const qid of c.drill || []) {
      assert.ok(paperOf.has(qid), `${id}/${c.id}: no past question ${qid}`);
      assert.notEqual(paperOf.get(qid), latest, `${id}/${c.id}: ${qid} is on the unseen paper`);
      checked++;
    }
  }
  assert.ok(checked > 0);
});
