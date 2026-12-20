'use strict';
const test = require('node:test');
const assert = require('node:assert/strict');
const { fingerprint } = require('../lib/hash');
const { compareManifests } = require('../lib/build');
const { fixture, build, codes } = require('./helpers');

// ---- happy path -------------------------------------------------------------------------------------------------

test('fixture builds with no issues and no warnings', () => {
  const r = build(fixture());
  assert.deepEqual(r.issues, []);
  assert.deepEqual(r.warnings, []);
});

test('counts add up: 7 header blocks = 4 graded + 1 dropped + 1 parent + 1 folded copy', () => {
  const { counts } = build(fixture()).manifest;
  assert.deepEqual(counts, {
    headerBlocks: 7, questionBlocks: 3, parentBlocks: 2, childBlocks: 2, uniqueParents: 1, foldedParentCopies: 1,
    droppedZeroMark: 1, graded: 4, mcq: 1, msq: 1, sa: 2, topics: 2, subtopics: 2,
  });
});

test('fingerprints are pinned (id + stem + options + marks + type)', () => {
  const { questions, parents, bankFp } = build(fixture()).manifest;
  assert.deepEqual(Object.fromEntries(questions.map((q) => [q.uid, q.fp])), {
    'et:1001': '6ab707c5cb1edd19',
    'et:1002': '9977333d83ccc3b3',
    'et:2001': '020d66bd090f6695',
    'et:2002': '7ee51a56c5bf6de9',
  });
  assert.equal(parents[0].fp, '7b63d48533c91f42');
  assert.equal(bankFp, '12d8a2460be90bc09daf26cd52010b503491f23bc15caf717d142006497e3ea6');
});

test('sidecar merge: uid, paper identity, key and parent link come through', () => {
  const byId = Object.fromEntries(build(fixture()).manifest.questions.map((q) => [q.id, q]));
  assert.equal(byId['1002'].uid, 'et:1002');
  assert.deepEqual([byId['1002'].paper, byId['1002'].paperDate, byId['1002'].paperDateStatus], ['06 May 2026', '2026-05-06', 'given']);
  assert.deepEqual(byId['1002'].key, { status: 'given', tag: 'SRC', source: 'option_band', indices: [1], accepted: null });
  assert.deepEqual(byId['2001'].key.indices, [0, 2]);
  assert.deepEqual(byId['2002'].key, { status: 'given', tag: 'SRC', source: 'accepted_answer', indices: null, accepted: 2 });
  assert.equal(byId['2001'].parentId, '2000');
  assert.equal(byId['2002'].parentId, '2000');
  assert.equal(byId['1001'].parentId, null);
});

test('identical parent copies fold into one parent; the older paper is ignored', () => {
  const m = build(fixture()).manifest;
  assert.equal(m.parents.length, 1);
  assert.equal(m.parents[0].copies, 2);
  assert.deepEqual(m.dropped, { zeroMark: ['9001'], foldedParentCopies: { 2000: 1 } });
  assert.ok(!m.questions.some((q) => q.id === '3001'));
});

test('the build is deterministic', () => {
  assert.equal(JSON.stringify(build(fixture()).manifest), JSON.stringify(build(fixture()).manifest));
});

// ---- conflicting parents (Q9) -----------------------------------------------------------------------------------

function withConflictingParent() {
  const f = fixture();
  const second = f.bankText.lastIndexOf('\\[Image Description: A plot with two points.\\]');
  f.bankText = f.bankText.slice(0, second) + '\\[Image Description: A plot with three points? Wait: unsure.\\]' + f.bankText.slice(second + '\\[Image Description: A plot with two points.\\]'.length);
  return f;
}

test('two different copies of one parent with no decision fail loudly and name both sizes', () => {
  const r = build(withConflictingParent());
  assert.deepEqual(codes(r), ['PARENT_CONFLICT_UNDECIDED']);
  assert.match(r.issues[0].message, /copy 1: \d+ chars at line \d+ \| copy 2: \d+ chars at line \d+/);
  assert.match(r.issues[0].message, /decisions\.json/);
});

test('a pinned decision resolves the conflict, and the pinned copy wins whichever copy it is', () => {
  const f = withConflictingParent();
  const [clean, noisy] = [fixture(), f].map((x) => build({ ...x, decisions: { ...x.decisions, parentConflicts: {} } }));
  assert.equal(clean.issues.length, 0);
  const copies = require('../grammars/endterm-md').parse(f.bankText).blocks.filter((b) => b.id === '2000');
  const [first, second] = copies.map((b) => fingerprint(b));
  for (const [chosen, rejected] of [[first, second], [second, first]]) {
    const r = build({ ...f, decisions: { ...f.decisions, parentConflicts: { 2000: { chosenFp: chosen, rejectedFps: [rejected] } } } });
    assert.deepEqual(r.issues, []);
    assert.equal(r.manifest.parents[0].fp, chosen);
  }
  assert.equal(noisy.issues[0].code, 'PARENT_CONFLICT_UNDECIDED');
});

test('a third variant that is neither pinned nor rejected fails again', () => {
  const f = withConflictingParent();
  const [a, b] = require('../grammars/endterm-md').parse(f.bankText).blocks.filter((x) => x.id === '2000').map((x) => fingerprint(x));
  const r = build({ ...f, decisions: { ...f.decisions, parentConflicts: { 2000: { chosenFp: a, rejectedFps: ['0000000000000000'] } } } });
  assert.ok(b);
  assert.deepEqual(codes(r), ['PARENT_CONFLICT_UNDECIDED']);
});

test('a decision whose pinned text matches no copy is stale', () => {
  const f = withConflictingParent();
  const r = build({ ...f, decisions: { ...f.decisions, parentConflicts: { 2000: { chosenFp: 'ffffffffffffffff', rejectedFps: [] } } } });
  assert.deepEqual(codes(r), ['PARENT_DECISION_STALE']);
});

test('a decision for a parent that no longer conflicts is stale', () => {
  const f = fixture();
  f.decisions.parentConflicts = { 2000: { chosenFp: 'ffffffffffffffff', rejectedFps: [] } };
  assert.deepEqual(codes(build(f)), ['DECISION_STALE']);
});

// ---- option counts ----------------------------------------------------------------------------------------------

test('sidecar.options_count differing from the parsed options fails (letters must never shift)', () => {
  const f = fixture();
  f.sidecarRows.find((r) => r.id === '1002').options_count = 4;
  const r = build(f);
  assert.deepEqual(codes(r), ['OPTIONS_COUNT_MISMATCH']);
  assert.match(r.issues[0].message, /options_count 4 but parsed 3/);
});

test('a parser that loses an option is caught by the same check', () => {
  const f = fixture();
  f.bankText = f.bankText.replace('\n* C. Three\n', '\n');
  assert.ok(codes(build(f)).includes('OPTIONS_COUNT_MISMATCH'));
});

test('a choice question with fewer than two options fails', () => {
  const f = fixture();
  f.bankText = f.bankText.replace('\n* B. Two with $x^{2}$\n\n* C. Three\n', '\n');
  f.sidecarRows.find((r) => r.id === '1002').options_count = 1;
  assert.ok(codes(build(f)).includes('OPTIONS_LT2'));
});

test('answer indices outside the options, wrong letters, or two keys on a single-choice question fail', () => {
  for (const patch of [{ answer_indices: [3], answer_letters: ['D'] }, { answer_indices: [1], answer_letters: ['C'] }, { answer_indices: [0, 1], answer_letters: ['A', 'B'] }]) {
    const f = fixture();
    Object.assign(f.sidecarRows.find((r) => r.id === '1002'), patch);
    assert.deepEqual(codes(build(f)), ['BAD_ANSWER'], JSON.stringify(patch));
  }
});

test('an MSQ with a single correct option is a warning for a human, not an error', () => {
  const f = fixture();
  Object.assign(f.sidecarRows.find((r) => r.id === '2001'), { answer: ['Beta'], answer_indices: [1], answer_letters: ['B'] });
  const r = build(f);
  assert.deepEqual(r.issues, []);
  assert.deepEqual(r.warnings.map((w) => w.code), ['MSQ_SINGLE_KEY']);
});

// ---- silent drops -----------------------------------------------------------------------------------------------

test('a zero-mark item missing from dropped.json fails (no silent drop)', () => {
  const f = fixture();
  f.dropped.items = f.dropped.items.filter((i) => i.kind !== 'zero-mark');
  const r = build(f);
  assert.deepEqual(codes(r), ['DROP_UNLISTED']);
  assert.match(r.issues[0].message, /9001/);
});

test('a folded parent copy missing from dropped.json fails', () => {
  const f = fixture();
  f.dropped.items = f.dropped.items.filter((i) => i.kind !== 'duplicate-parent-copy');
  assert.deepEqual(codes(build(f)), ['DROP_UNLISTED']);
});

test('wrong copy count, blank reason, unknown kind and stale entries all fail', () => {
  let f = fixture();
  f.dropped.items[1].copiesDropped = 3;
  assert.deepEqual(codes(build(f)), ['DROP_COUNT_MISMATCH']);

  f = fixture();
  f.dropped.items[0].reason = '  ';
  assert.deepEqual(codes(build(f)), ['DROP_NO_REASON']);

  f = fixture();
  f.dropped.items.push({ id: '1001', kind: 'zero-mark', reason: 'but it has marks' });
  assert.deepEqual(codes(build(f)), ['DROP_STALE']);

  f = fixture();
  f.dropped.items.push({ id: '5', kind: 'misc', reason: 'x' });
  assert.ok(codes(build(f)).includes('DROP_BAD_KIND'));
});

// ---- header count, leftovers, ids, $ ----------------------------------------------------------------------------

test('a header that fails the strict grammar makes the header count disagree with the parsed blocks', () => {
  const f = fixture();
  f.bankText = f.bankText.replace('(ID: 1001 | Marks: 2.00 | Type: SA)', '(ID: 1001 | Marks: 2.00 | Type SA)');
  assert.ok(codes(build(f)).includes('HEADER_COUNT_MISMATCH'));
});

test('leftover body lines fail the build', () => {
  const f = fixture();
  f.bankText = f.bankText.replace('* B. NO', '* B. NO\n\nstray trailing line');
  assert.ok(codes(build(f)).includes('LEFTOVER_LINE'));
});

test('unbalanced $ in a stem or an option fails; an escaped \\$ is fine', () => {
  let f = fixture();
  f.bankText = f.bankText.replace('Compute $x + y$', 'Compute $x + y');
  assert.deepEqual(codes(build(f)), ['DOLLAR_UNBALANCED']);

  f = fixture();
  f.bankText = f.bankText.replace('* B. Two with $x^{2}$', '* B. Two with $x^{2}');
  assert.deepEqual(codes(build(f)), ['DOLLAR_UNBALANCED']);

  assert.deepEqual(build(fixture()).issues, []); // the fixture's \$5 is escaped
});

test('a duplicate question id fails (only parents may repeat)', () => {
  const f = fixture();
  f.bankText = f.bankText.replace('ID: 1002', 'ID: 1001');
  assert.ok(codes(build(f)).includes('DUPLICATE_ID'));
});

test('a duplicate id in the sidecar fails', () => {
  const f = fixture();
  f.sidecarRows.push({ ...f.sidecarRows[0] });
  assert.deepEqual(codes(build(f)), ['DUPLICATE_ID']);
});

test('a child with no parent before it, and a parent with no child, fail', () => {
  let f = fixture();
  f.bankText = f.bankText.replace(/### \\\[Parent Question 3[^\n]*\n\nBased on[^\n]*\n[^\n]*\n\n(### \\\[Child Question 4)/, '$1');
  assert.ok(codes(build(f)).includes('CHILD_WITHOUT_PARENT'));

  f = fixture();
  f.bankText = f.bankText.replace(/\n### \\\[Child Question 5[^]*?(?=\n---)/, '');
  f.sidecarRows = f.sidecarRows.filter((r) => r.id !== '2002');
  assert.ok(codes(build(f)).includes('ORPHAN_PARENT'));
});

// ---- sidecar join -----------------------------------------------------------------------------------------------

test('a missing sidecar key fails', () => {
  const f = fixture();
  delete f.sidecarRows[1].options_count;
  assert.ok(codes(build(f)).includes('MISSING_KEY'));
});

test('a graded question with no sidecar entry fails', () => {
  const f = fixture();
  f.sidecarRows = f.sidecarRows.filter((r) => r.id !== '2002');
  assert.deepEqual(codes(build(f)), ['NO_SIDECAR']);
});

test('a key that is not given needs a DERIVED or FLAG decision with a reason', () => {
  const f = fixture();
  Object.assign(f.sidecarRows.find((r) => r.id === '2002'), { status: 'MISSING', answer: [], key_source: null });
  assert.deepEqual(codes(build(f)), ['KEY_NOT_GIVEN']);

  f.decisions.keyFallbacks = { 2002: { tag: 'DERIVED', reason: 'worked out by hand' } };
  const r = build(f);
  assert.deepEqual(r.issues, []);
  assert.equal(r.manifest.questions.find((q) => q.id === '2002').key.tag, 'DERIVED');

  f.decisions.keyFallbacks = { 2002: { tag: 'GUESS', reason: 'x' } };
  assert.deepEqual(codes(build(f)), ['KEY_NOT_GIVEN']);
});

test('a fallback decision for a question that has an official key is stale', () => {
  const f = fixture();
  f.decisions.keyFallbacks = { 1001: { tag: 'FLAG', reason: 'disputed' } };
  assert.deepEqual(codes(build(f)), ['DECISION_STALE']);
});

test('every sidecar id of a shipped paper must be in the bank', () => {
  const f = fixture();
  f.sidecarRows.push({ ...f.sidecarRows[0], id: '1999' });
  assert.deepEqual(codes(build(f)), ['SIDECAR_ID_NOT_IN_BANK']);
});

test('a shipped paper with no sidecar rows, and a question from an unshipped paper, fail', () => {
  let f = fixture();
  f.decisions.shippedPapers.push('01 Jan 2030');
  assert.deepEqual(codes(build(f)), ['SHIPPED_PAPER_UNKNOWN']);

  f = fixture();
  f.decisions.shippedPapers = ['13 Sep 2026'];
  assert.ok(codes(build(f)).includes('PAPER_NOT_SHIPPED'));
});

test('a date that does not fit its date_status fails', () => {
  const f = fixture();
  f.sidecarRows[0].paper_date = '2026-05';
  assert.deepEqual(codes(build(f)), ['BAD_DATE']);
});

// ---- drift against a committed manifest -------------------------------------------------------------------------

test('an unchanged source shows no drift', () => {
  const { manifest } = build(fixture());
  const drift = compareManifests(JSON.parse(JSON.stringify(manifest)), build(fixture()).manifest);
  assert.deepEqual(drift.issues, []);
});

test('a changed stem shows up as fingerprint drift for exactly that question', () => {
  const committed = build(fixture()).manifest;
  const f = fixture();
  f.bankText = f.bankText.replace('Select all that apply.', 'Select every option that applies.');
  const drift = compareManifests(committed, build(f).manifest);
  assert.deepEqual(drift.issues.map((i) => [i.code, i.id]), [['FP_DRIFT', '2001']]);
});

test('added and removed questions are drift too, and changed source bytes only warn', () => {
  const committed = build(fixture()).manifest;
  const f = fixture();
  f.bankText = f.bankText.replace(/### Question 2[^]*?\n---/, '---');
  f.sidecarRows = f.sidecarRows.filter((r) => r.id !== '1002');
  const drift = compareManifests(committed, build(f).manifest);
  assert.ok(drift.issues.some((i) => i.code === 'MANIFEST_DRIFT' && /et:1002/.test(i.message)));

  const bytes = build({ ...fixture(), sources: { bank: { file: 'a', sha256: '1' } } }).manifest;
  const warn = compareManifests(committed, bytes);
  assert.deepEqual(warn.issues, []);
  assert.deepEqual(warn.warnings.map((w) => w.code), ['SOURCE_BYTES_CHANGED']);
});
