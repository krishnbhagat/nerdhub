'use strict';
// These run on the committed outputs only, so CI needs no private files. The last test re-parses the real sources
// when they are present (NERDHUB_BANKS or ~/dev/nerdhub-sources/banks) and is skipped otherwise.
if (!require('./helpers').needsPacks(__filename)) return;
const test = require('node:test');
const assert = require('node:assert/strict');
const { BANKS } = require('../banks');
const { checkCommitted } = require('../lib/check');
const { buildBank, compareManifests } = require('../lib/build');
const { sourcesDir, loadSources, loadCommitted } = require('../lib/io');

const bank = BANKS['mlt-et'];
const fresh = () => JSON.parse(JSON.stringify(loadCommitted(bank)));
const codes = (r) => [...new Set(r.issues.map((i) => i.code))].sort();

test('the committed MLT End term outputs pass the check with no issues', () => {
  const r = checkCommitted(loadCommitted(bank));
  assert.deepEqual(r.issues, []);
});

test('counts match the verified facts of ENGINE_V1_SPEC section 2', () => {
  const { counts, shippedPapers } = loadCommitted(bank).manifest;
  assert.deepEqual(counts, {
    headerBlocks: 241, questionBlocks: 151, parentBlocks: 45, childBlocks: 45,
    uniqueParents: 16, foldedParentCopies: 29, droppedZeroMark: 7,
    graded: 189, mcq: 65, msq: 52, sa: 72, topics: 10, subtopics: 22,
  });
  assert.equal(shippedPapers.length, 10);
  assert.equal(shippedPapers[0], '03 Sep 2023');
  assert.equal(shippedPapers[9], '13 Sep 2026');
});

test('all 189 graded questions carry an official key; 117 are choice questions with a valid answer', () => {
  const { questions } = loadCommitted(bank).manifest;
  assert.ok(questions.every((q) => q.key.tag === 'SRC' && q.key.status === 'given'));
  assert.equal(questions.filter((q) => q.optionsCount > 0).length, 117);
});

test('the 7 zero-mark hall-ticket items are listed in dropped.json with reasons', () => {
  const { dropped, manifest } = loadCommitted(bank);
  const zero = dropped.items.filter((i) => i.kind === 'zero-mark');
  assert.equal(zero.length, 7);
  assert.ok(zero.every((i) => i.reason.length > 10));
  assert.deepEqual(zero.map((i) => i.id).sort(), [...manifest.dropped.zeroMark].sort());
});

test('parent 640653701281 is pinned to the clean 832-character copy', () => {
  const { decisions, manifest } = loadCommitted(bank);
  const d = decisions.parentConflicts['640653701281'];
  assert.equal(d.chosenChars, 832);
  assert.deepEqual(d.rejectedChars, [849]);
  const p = manifest.parents.find((x) => x.id === '640653701281');
  assert.equal(p.chars, 832);
  assert.equal(p.copies, 2);
  assert.equal(p.fp, d.chosenFp);
});

test('the bank fingerprint is pinned: regenerating the manifest must be a deliberate change here too', () => {
  assert.equal(loadCommitted(bank).manifest.bankFp, '2fe750ad07faaf39f0876a390a8a2869715b8d53986e37f50b8e54e4547d6e8c');
});

// ---- tampering with committed files is caught -------------------------------------------------------------------

test('check: a changed fingerprint, count, or duplicated record fails', () => {
  let c = fresh();
  c.manifest.questions[0].fp = '0000000000000000';
  assert.deepEqual(codes(checkCommitted(c)), ['FP_DRIFT']);

  c = fresh();
  c.manifest.counts.graded = 190;
  assert.ok(codes(checkCommitted(c)).includes('COUNT_MISMATCH'));

  c = fresh();
  c.manifest.questions.push({ ...c.manifest.questions[0] });
  assert.ok(codes(checkCommitted(c)).includes('DUPLICATE_ID'));
});

test('check: removing a dropped.json entry, or its reason, fails', () => {
  let c = fresh();
  c.dropped.items = c.dropped.items.filter((i) => i.id !== c.manifest.dropped.zeroMark[0]);
  assert.deepEqual(codes(checkCommitted(c)), ['DROP_UNLISTED']);

  c = fresh();
  c.dropped.items[0].reason = '';
  assert.deepEqual(codes(checkCommitted(c)), ['DROP_NO_REASON']);
});

test('check: a changed parent decision, shipped list, or option count fails', () => {
  let c = fresh();
  c.decisions.parentConflicts['640653701281'].chosenFp = '0000000000000000';
  assert.deepEqual(codes(checkCommitted(c)), ['FP_DRIFT']);

  c = fresh();
  c.decisions.shippedPapers = c.decisions.shippedPapers.slice(1);
  assert.ok(codes(checkCommitted(c)).includes('DECISION_STALE'));

  c = fresh();
  const mcq = c.manifest.questions.find((q) => q.type === 'MCQ');
  mcq.optionsCount = 1;
  assert.ok(codes(checkCommitted(c)).includes('OPTIONS_LT2'));
});

test('check: an answer index outside the options fails', () => {
  const c = fresh();
  const q = c.manifest.questions.find((x) => x.type === 'MCQ');
  q.key.indices = [q.optionsCount];
  assert.ok(codes(checkCommitted(c)).includes('BAD_KEY'));
});

// ---- the real sources, when present -----------------------------------------------------------------------------

const src = loadSources(bank, sourcesDir());
test('the private sources re-parse to exactly the committed manifest', { skip: src ? false : 'private bank files not found (set NERDHUB_BANKS)' }, () => {
  const c = loadCommitted(bank);
  const built = buildBank({ bank, ...src, decisions: c.decisions, dropped: c.dropped });
  assert.deepEqual(built.issues, []);
  assert.deepEqual(compareManifests(c.manifest, built.manifest).issues, []);
});
