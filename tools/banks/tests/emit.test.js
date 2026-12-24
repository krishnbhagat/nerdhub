'use strict';
// The pack emitter and its committed output. Everything but the last two tests runs without the private files.
if (!require('./helpers').needsPacks(__filename)) return;
const test = require('node:test');
const assert = require('node:assert/strict');
const vm = require('node:vm');
const { BANKS } = require('../banks');
const { buildBank } = require('../lib/build');
const { emitSite, emitRecord, slugify, splitFigure, typePictures } = require('../lib/emit');
const { checkEmitted, loadPacks, siteOf, solutionsTextOf } = require('../lib/check-emit');
const { sourcesDir, loadSources, loadCommitted } = require('../lib/io');
const { BANK, fixture, build: buildMini } = require('./helpers');
const { unescapeMinus } = require('../lib/text');
const quiz = require('../../../engine/v1/core/quiz.js');

const bank = BANKS['mlt-et'];
const { manifest } = loadCommitted(bank);
const target = siteOf(bank);
const solutionsText = solutionsTextOf(bank);
const check = (over = {}) => checkEmitted({ manifest, emitted: target.emitted, target, solutionsText, ...over });
const codes = (r) => [...new Set(r.issues.map((i) => i.code))].sort();
const clone = (v) => JSON.parse(JSON.stringify(v));
const packs = loadPacks(Object.keys(target.emitted.files).filter((f) => f.startsWith('pyqs/')).map((f) => [f, target.read(f)]));
// the records come out of a vm context; a JSON round trip makes them ordinary objects for deepEqual
const records = clone(packs.flatMap((p) => p.pack.pyqs.map((r) => ({ ...r, topic: p.topic }))));

test('the committed packs pass the check', () => {
  assert.deepEqual(check().issues, []);
});

test('zero silent drops: 189 questions, 600 marks, 10 topics, 22 subtopics, 10 papers', () => {
  assert.equal(records.length, 189);
  assert.equal(new Set(records.map((r) => r.uid)).size, 189);
  assert.equal(records.reduce((a, r) => a + r.marks, 0), 600);
  assert.equal(new Set(records.map((r) => r.topic)).size, 10);
  assert.equal(new Set(records.map((r) => `${r.topic}/${r.sub}`)).size, 22);
  assert.equal(new Set(records.map((r) => r.paper)).size, 10);
  assert.deepEqual(records.map((r) => r.uid).sort(), manifest.questions.map((q) => q.uid).sort());
});

test('every record carries what the engine shows: uid, paper, pattern, tag, and a parent where the bank has one', () => {
  for (const r of records) {
    assert.equal(r.uid, `et:${r.id}`);
    assert.ok(r.stem && r.paper && r.pattern && r.concept && r.sub, r.uid);
    assert.match(r.date, /^\d{4}-\d{2}(-\d{2})?$/);
    assert.equal(r.tag, '[SRC]');
    assert.ok(Number.isInteger(r.qno) && r.qno > 0, r.uid);
  }
  assert.equal(new Set(records.filter((r) => r.parent).map((r) => r.parent.id)).size, 16);
  assert.equal(records.filter((r) => r.parent).length, manifest.questions.filter((q) => q.parentId).length);
  assert.ok(records.every((r) => !r.parent || r.parent.text.length > 20));
  // a paper never has two questions with one number
  assert.equal(new Set(records.map((r) => `${r.paper}#${r.qno}`)).size, 189);
});

test('picture descriptions become figureNote; no raw marker is left in any text', () => {
  const texts = records.flatMap((r) => [r.stem, r.parent ? r.parent.text : '', ...(r.options || [])]);
  assert.ok(texts.every((t) => !/Image Description/.test(t)));
  assert.equal(records.filter((r) => r.figureNote).length, 11);
  assert.equal(records.filter((r) => r.parent && r.parent.figureNote).length, 24);
});

test('every official key grades as correct in the engine, and a wrong answer does not', () => {
  for (const given of records) {
    const answer = given.sol && given.sol.keyNote && given.sol.keyNote.answer;
    if (answer) {   // a disputed key counts for nobody, whichever answer is given
      assert.equal(quiz.grade(given, given.options ? given.key : given.key[0].split(' to ')[0]).verdict, 'unscored', `${given.uid}: the official answer`);
      if (answer.length) {
        const maths = quiz.grade(given, given.options ? (given.type === 'MSQ' ? answer : [answer[0]]) : answer[0].split(' to ')[0]);
        assert.equal(maths.verdict, 'unscored', `${given.uid}: the answer of the maths`);
        assert.match(maths.agrees, /^(maths|both)$/, given.uid);
      } else {   // no choice is right
        for (const i of given.options.keys()) assert.match(quiz.grade(given, [i]).agrees, /^(key|neither)$/, given.uid);
      }
    }
    const r = answer ? { ...given, sol: undefined } : given;
    if (r.options) {
      assert.equal(quiz.grade(r, r.key).ok, true, `${r.uid}: its own key`);
      const wrong = r.options.map((_, i) => i).filter((i) => !r.key.includes(i));
      if (wrong.length) assert.equal(quiz.grade(r, [wrong[0]]).ok, false, `${r.uid}: a wrong option`);
    } else {
      for (const k of r.key) {
        const typed = / to /.test(k) ? k.split(' to ')[0] : k;
        assert.equal(quiz.grade(r, typed).ok, true, `${r.uid}: its own key ${typed}`);
      }
      assert.equal(quiz.grade(r, '123456789').ok, false, `${r.uid}: a wrong number`);
    }
  }
});

test('a rounding tolerance is only where the question asks for rounding', () => {
  const withTol = records.filter((r) => r.tolerance != null);
  assert.deepEqual(withTol.map((r) => r.id).sort(), Object.keys(target.site.tolerances).sort());
  assert.ok(withTol.every((r) => /decimal place/i.test(r.stem + (r.parent ? r.parent.text : ''))));
});

test('check: an edited pack, a missing pack and a stale bank fingerprint all fail', () => {
  const emitted = clone(target.emitted);
  const pack = Object.keys(emitted.files).find((f) => f.startsWith('pyqs/'));
  emitted.files[pack] = '0'.repeat(64);
  assert.deepEqual(codes(check({ emitted })), ['EMIT_EDITED']);

  const without = clone(target.emitted);
  delete without.files[pack];
  assert.deepEqual(codes(check({ emitted: without })), ['EMIT_DROPPED', 'EMIT_EXTRA']);

  assert.ok(codes(check({ emitted: { ...target.emitted, bankFp: 'x' } })).includes('EMIT_STALE'));
  assert.deepEqual(codes(check({ emitted: null })), ['EMIT_MISSING']);
});

test('check: a manifest whose key differs from the pack fails', () => {
  const m = clone(manifest);
  const q = m.questions.find((x) => x.type === 'MCQ');
  q.key.indices = [(q.key.indices[0] + 1) % q.optionsCount];
  assert.deepEqual(codes(check({ manifest: m })), ['EMIT_MISMATCH']);
});

test('slugify drops math and brackets and cuts at a word', () => {
  assert.equal(slugify('Explicit Feature Map $\\phi(x)$ Extraction'), 'explicit-feature-map-extraction');
  assert.equal(slugify('Kernel Matrix Properties (Positive Semi-Definiteness & Non-Negativity)'), 'kernel-matrix-properties');
  assert.equal(slugify('alpha beta gamma', 11), 'alpha-beta');
});

test('splitFigure remembers where the picture sat', () => {
  const line = '\\[Image Description: a plot of $x$ [sic].\\]';
  assert.deepEqual(splitFigure(`Look.\n${line}`, 't'), { text: 'Look.', figureNote: 'a plot of $x$ [sic].' });
  assert.deepEqual(splitFigure(`Look.\n${line}\nWhich is it?`, 't'), { text: 'Look.\n\nWhich is it?', figureNote: 'a plot of $x$ [sic].', figureAfter: 1 });
  assert.deepEqual(splitFigure('No picture.', 't'), { text: 'No picture.' });
  assert.throws(() => splitFigure(`${line}\n${line}`, 't'), /picture descriptions/);
  assert.throws(() => splitFigure('See Image Description here', 't'), /whole line/);
});

// ---- revision notes on the topic files: formulas by hand, traps and method cards from the solutions --------------

/** what a generated topic file registers */
function topicOf(text) {
  let got = null;
  vm.runInNewContext(text, { APP: { registerTopic: (id, t) => { got = { id, ...t }; } } });
  return clone(got);
}
const formula = { tex: '$a^2 + b^2 = c^2$', means: 'The long side of a right triangle' };
/** emit the mini fixture; `remember` goes on its first topic, `worked` is solutions by question id */
function emitMini({ remember, worked, course, refreshers, raw, reservedPaper } = {}) {
  const input = fixture();
  const built = buildMini(input);
  const site = {
    manifest: { slug: 'mini' },
    exams: { et: { label: 'End term' } },
    topics: built.manifest.topics.map((t, i) => ({ bankTitle: t.title, id: `t${i}`, name: t.title, short: t.title, why: 'w', ...(i === 0 && remember ? { remember } : {}) })),
  };
  if (course) Object.assign(site.topics[0], course);
  if (refreshers) site.refreshers = refreshers;
  const solutions = worked ? { schema: 1, bank: BANK.id, solutions: Object.fromEntries(Object.entries(worked).map(([id, s]) => [id, { steps: ['a step'], checkedBy: 'by hand', ...s }])) } : null;
  const files = emitSite({ bank: { ...BANK, reservedPaper }, built, sidecarRows: input.sidecarRows, site, solutions });
  if (raw) return files;
  return site.topics.map((t) => topicOf(files[`topic-${t.id}.js`]));
}

test('the newest paper is reserved by its date, unless catalog.json names another', () => {
  const reserved = (options) => {
    const APP = {};
    vm.runInNewContext(emitMini({ raw: true, ...options })['counts.js'], { APP });
    return APP.counts.exams.et.reservedPaper;
  };
  assert.equal(reserved(), '13 Sep 2026');
  assert.equal(reserved({ reservedPaper: '06 May 2026' }), '06 May 2026');
  assert.throws(() => reserved({ reservedPaper: '1 Jan 1999' }), /reserves "1 Jan 1999" .* not one of its papers/);
});

test('two sittings on the newest day are both reserved', () => {
  const input = fixture();
  const built = buildMini(input);
  const days = [...new Set(built.manifest.questions.map((q) => q.paperDate))].sort(), newest = days[days.length - 1];
  const second = built.manifest.questions.filter((q) => q.paperDate !== newest)[0];
  Object.assign(second, { paperDate: newest, paper: '13 Sep 2026 FN' });
  const site = { manifest: { slug: 'mini' }, exams: { et: { label: 'End term' } }, topics: built.manifest.topics.map((t, i) => ({ bankTitle: t.title, id: `t${i}`, name: t.title, short: t.title, why: 'w' })) };
  const APP = {};
  vm.runInNewContext(emitSite({ bank: BANK, built, sidecarRows: input.sidecarRows, site, solutions: null })['counts.js'], { APP });
  const counts = APP.counts.exams.et, pair = built.manifest.questions.filter((q) => q.paperDate === newest);
  assert.deepEqual([...counts.reservedPapers].sort(), [...new Set(pair.map((q) => q.paper))].sort());
  assert.equal(counts.reservedPapers.length, 2);
  const shown = Object.values(counts.studyTopics).reduce((a, t) => a + t.pyqs, 0);
  assert.equal(shown, built.manifest.questions.length - pair.length);
});

test('a topic with no formulas and no solved question carries sections only', () => {
  for (const t of emitMini()) assert.deepEqual(Object.keys(t).sort(), ['id', 'sections'], t.id);
});

test('formulas from site.json reach their own topic file, word for word', () => {
  const full = { ...formula, breaksWhen: 'the angle is not $90$ degrees' };
  const [first, second] = emitMini({ remember: { formulas: [full] } });
  assert.deepEqual(first.remember, { formulas: [full] });
  assert.equal(second.remember, undefined);
});

test('public rules survive and repeated traps collapse, even when a topic has no newer paper', () => {
  const [first, second] = emitMini({ worked: { 1001: { trap: 'same trap', rule: 'first rule' }, 1002: { trap: 'same trap', rule: 'second rule' }, 2001: { trap: 'reserved trap', rule: 'a rule elsewhere' } } });
  assert.deepEqual(first.remember, { traps: [{ text: 'same trap' }] });
  assert.deepEqual(first.methodCards, [{ qType: 'Basics', recipe: 'first rule' }, { qType: 'Basics', recipe: 'second rule' }]);
  assert.equal(second.remember, undefined);
  assert.equal(second.methodCards, undefined);
});

test('a solution with no trap and no rule adds nothing', () => {
  assert.deepEqual(Object.keys(emitMini({ worked: { 1001: { idea: 'only an idea' } } })[0]).sort(), ['id', 'sections']);
});

test('a formula the page could not show is refused, naming the topic', () => {
  const bad = (f) => () => emitMini({ remember: { formulas: [f] } });
  assert.throws(bad({ tex: '$x$' }), /site\.json t0: formula 1 needs "tex" and "means"/);
  assert.throws(bad({ ...formula, note: 'x' }), /unknown field "note"/);
  assert.throws(bad({ ...formula, breaksWhen: '' }), /"breaksWhen" must be text/);
  assert.throws(bad({ ...formula, tex: '$x' }), /"tex" has an unbalanced \$/);
  assert.throws(bad({ ...formula, means: 'uses $x$' }), /plain words, without TeX/);
  assert.throws(bad({ ...formula, means: 'uses \\lambda' }), /plain words, without TeX/);
  assert.throws(() => emitMini({ remember: { traps: [{ text: 't' }] } }), /come from the solutions sidecar, not "traps"/);
});

for (const id of ['mlt-et', 'mlt-q1']) test(id + ': revision contains exactly the public solutions and authored formulas', () => {
  const target = siteOf(BANKS[id]);
  const packs = loadPacks(Object.keys(target.emitted.files).filter(f => f.startsWith('pyqs/')).map(f => [f, target.read(f)]));
  const records = clone(packs.flatMap(p => p.pack.pyqs.map(q => ({ ...q, topic: p.topic }))));
  const latest = records.map(q => q.date).sort().pop();
  const reserved = records.filter(q => q.date === latest);
  assert.ok(reserved.length && reserved.every(q => q.sol?.steps.length && q.key.length));
  const APP = {};
  for (const name of ['counts.js', 'toc.js', 'cheat-data.js']) {
    if (target.exists(name)) vm.runInNewContext(target.read(name), { APP, window: { APP } });
  }
  const counts = clone(APP.counts.exams[BANKS[id].exam]);
  assert.equal(counts.reservedPaper, reserved[0].paper);
  assert.equal(counts.pyqs, records.length);
  const cheat = JSON.stringify(APP.cheat || {});
  for (const q of reserved) {
    for (const text of [q.stem, q.sol.trap, q.sol.rule].filter(Boolean)) {
      assert.ok(!cheat.includes(JSON.stringify(text).slice(1, -1)), q.uid + ' copied into cheat data');
    }
  }
  for (const t of target.site.topics) {
    const got = topicOf(target.read(`topic-${t.id}.js`));
    const study = records.filter(r => r.topic === t.id && r.date !== latest);
    const marks = qs => qs.reduce((n, q) => n + q.marks, 0);
    assert.deepEqual(counts.studyTopics[t.id], { marks: marks(study), pyqs: study.length });
    for (const [key, concept] of Object.entries(APP.toc[t.id].concepts)) {
      assert.equal(concept.marks[BANKS[id].exam], marks(study.filter(q => q.concept === key)), key);
    }
    const solved = study.filter(r => r.sol);
    const rem = got.remember || {};
    assert.deepEqual(rem.formulas || [], (t.remember || {}).formulas || [], `${t.id}: site.json changed without "emit"`);
    assert.deepEqual((rem.traps || []).map((x) => x.text).sort(), [...new Set(solved.map((r) => r.sol.trap).filter(Boolean))].sort(), t.id);
    assert.deepEqual((got.methodCards || []).map((c) => c.recipe).sort(), [...new Set(solved.map((r) => r.sol.rule).filter(Boolean))].sort(), t.id);
  }
});

// ---- the real sources, when present -----------------------------------------------------------------------------

const src = loadSources(bank, sourcesDir());
const skip = src ? false : 'private bank files not found (set NERDHUB_BANKS)';
const build = () => {
  const c = loadCommitted(bank);
  return buildBank({ bank, ...src, decisions: c.decisions, dropped: c.dropped });
};

test('a picture in a bank becomes its typed text, and one that was not typed out stops the emit', () => {
  const typed = { 'a.png': '$x_1$', 'b.png': 'One.\n\n$$y=1$$', 'c.png': ' ' }, at = (n) => `![words](../papers/demo/images/${n}.png)`;
  assert.equal(typePictures(`Let ${at('a')} , ${at('a')} be`, typed, 't'), 'Let $x_1$, $x_1$ be');
  assert.equal(typePictures(`Find:\n${at('b')}\nNow`, typed, 't'), 'Find:\n\nOne.\n\n$$y=1$$\n\nNow');
  assert.equal(typePictures('No picture \n\n\n here ', null, 't'), 'No picture \n\n\n here ');
  for (const n of ['c', 'd']) assert.throws(() => typePictures(at(n), typed, 't'), /not typed out/);
  assert.throws(() => typePictures(at('a'), null, 't'), /not typed out/);
  assert.throws(() => typePictures('<img src="a">', typed, 't'), /cannot show/);
});

test('emitting from the private sources gives exactly the committed files', { skip }, () => {
  const files = emitSite({ bank, built: build(), sidecarRows: src.sidecarRows, site: target.site, solutions: solutionsText ? JSON.parse(solutionsText) : null });
  assert.deepEqual(emitRecord(manifest.bankFp, files, solutionsText, target.site, target.typed), target.emitted);
});

test('tables and stems survive word for word: only picture lines move and \\- loses its backslash', { skip }, () => {
  const built = build();
  const squash = (s) => s.split('\n').map((l) => l.trim()).filter(Boolean);
  const FIG = /^\\\[Image Description:/;
  for (const b of built.graded) {
    const r = records.find((x) => x.id === b.id);
    assert.deepEqual(squash(r.stem), squash(unescapeMinus(b.stem)).filter((l) => !FIG.test(l)), b.id);
    assert.deepEqual(r.options || [], b.options.map((o) => unescapeMinus(o.text)), b.id);
    if (r.parent) assert.deepEqual(squash(r.parent.text), squash(unescapeMinus(built.parentBlocks.get(r.parent.id).stem)).filter((l) => !FIG.test(l)), r.parent.id);
  }
});

const sections = ['first', 'next'].map(id => ({ id, title: id, concepts: ['basics'], core: [{ t: 'p', text: 'Example' }] }));
const slide = { sec: 'next', title: 'Compare', ask: 'Which one?', plain: 'Two cases', rule: 'Check both' };
test('course fields reach the engine with a lazy board only for the authored topic', () => {
  const refreshers = [{ id: 'r', title: 'Recall', summary: 'Check the units.' }];
  const course = {
    sections, story: { one: 'Start', steps: [{ h: 'One', t: 'Step' }] },
    mindmap: { center: 'Map', branches: [{ t: 'Branch', kids: ['Leaf'], sec: 'first' }] },
    connect: [['A', 'B', 'Reason']], roadmap: [['Begin', 'first']], prereqs: ['r'],
    videos: ['hinglish', 'english'].map(lang => ({ lang, videoId: 'abcdefghijk', title: 'Clip', tags: ['basics'], lesson: 'next' })),
  };
  const teacher = { opening: 'Predict', board: [slide] };
  const files = emitMini({ course: { ...course, teacher, primaryLesson: { 1001: 'next' } }, refreshers, raw: true });
  const api = require('../../../engine/v1/core/data.js').createData();
  for (const file of ['manifest.js', 'topic-t0.js', 'topic-t1.js']) vm.runInNewContext(files[file], { APP: api });
  assert.deepEqual(clone(api.topics.t0), { id: 't0', ...course });
  assert.deepEqual(clone(api.topics.t1), { id: 't1', sections: [] });
  assert.deepEqual(clone(api.refreshers), refreshers);
  const T = require('../../../engine/v1/surfaces/_teacher.js');
  const { teacherFile } = require('../../../engine/v1/surfaces/_ui.js');
  assert.equal(teacherFile(api.manifest, 't1'), '');
  assert.equal(T.boardOf(api, 't0').length, 0);
  vm.runInNewContext(files[teacherFile(api.manifest, 't0').slice('js/data/'.length)], { APP: api });
  assert.deepEqual(clone(T.boardOf(api, 't0')), [slide]);
  assert.equal(emitMini({ raw: true })['teacher.js'], undefined);
});

test('reject broken course references, malformed slides, clips and non-public assignments', () => {
  for (const bad of [
    { prereqs: ['unknown'] }, { story: {} }, { connect: [['a']] }, { roadmap: [['Title', 'gone']] },
    { mindmap: { center: 'Map', branches: [{ t: 'Branch', sec: 'gone' }] } },
    { videos: [{ videoId: 'abcdefghijk', title: 'Clip', lang: 'english', tags: ['missing'] }] },
    { teacher: { board: [] } }, { teacher: { board: [{ ...slide, sec: 'gone' }] } },
    { primaryLesson: { 1001: 'gone' } }, { primaryLesson: { 2001: 'first' } },
  ]) assert.throws(() => emitMini({ course: { sections, ...bad } }), new RegExp('t0: invalid ' + Object.keys(bad)[0]));
  const { courseFields, refresherIds } = require('../lib/course');
  const t = target.site.topics.find(x => x.id === 'et-ensembles');
  const qs = records.filter(q => q.topic === t.id);
  const latest = records.map(q => q.date).sort().pop();
  for (const id of [qs.find(q => q.date === latest).id, '640653816206']) {
    assert.throws(() => courseFields({ ...t, videos: undefined, primaryLesson: { [id]: 'forest' } }, qs.filter(q => q.date !== latest), {}, refresherIds(target.site.refreshers)), /primaryLesson/);
  }
});

test('Ensembles roadmap assigns every public PYQ once, including all four sample updates', () => {
  const O = require('../../../engine/v1/surfaces/_overview.js');
  const t = topicOf(target.read('topic-et-ensembles.js'));
  const latest = records.map(q => q.date).sort().pop();
  const study = records.filter(q => q.topic === t.id && q.date !== latest);
  const u = O.unlocked(t, study);
  assert.deepEqual(u.rows.map(r => [r.sec.id, r.n, r.marks]), [['average', 5, 16], ['forest', 3, 12], ['boost', 3, 7], ['weights', 4, 12]]);
  assert.equal(u.covered, u.total);
  assert.deepEqual(u.rows.flatMap(r => r.qs.map(q => q.uid)).sort(), study.map(q => q.uid).sort());
  const T = require('../../../engine/v1/surfaces/_teacher.js');
  for (const r of u.rows) {
    assert.ok(r.qs.some(q => q.id === r.sec.goal));
    const tries = T.tryFor(t, { sec: r.sec.id }, 0, study, {});
    assert.ok(tries.exact && tries.list.every(q => r.qs.includes(q)));
  }
});

test('Neural networks roadmap assigns every public PYQ once and keeps the reserved one out', () => {
  const O = require('../../../engine/v1/surfaces/_overview.js');
  const t = topicOf(target.read('topic-et-neural-nets.js'));
  const latest = records.map(q => q.date).sort().pop();
  const study = records.filter(q => q.topic === t.id && q.date !== latest);
  const u = O.unlocked(t, study);
  assert.deepEqual(u.rows.map(r => [r.sec.id, r.n, r.marks]), [['neuron', 2, 10], ['activation', 2, 2], ['forward', 4, 15], ['count', 3, 10]]);
  assert.equal(u.covered, u.total);
  for (const r of u.rows) assert.ok(r.qs.some(q => q.id === r.sec.goal), r.sec.id);
});

test('Linear classifiers roadmap assigns every public PYQ once and keeps the reserved ones out', () => {
  const O = require('../../../engine/v1/surfaces/_overview.js');
  const t = topicOf(target.read('topic-et-linear-classifiers.js'));
  const latest = records.map(q => q.date).sort().pop();
  const study = records.filter(q => q.topic === t.id && q.date !== latest);
  const u = O.unlocked(t, study);
  assert.deepEqual(u.rows.map(r => [r.sec.id, r.n, r.marks]), [['score', 2, 6], ['update', 6, 28], ['bound', 6, 16], ['odds', 7, 26], ['train', 3, 11], ['loss', 7, 15]]);
  assert.equal(u.covered, u.total);
  assert.deepEqual(u.rows.flatMap(r => r.qs.map(q => q.uid)).sort(), study.map(q => q.uid).sort());
  for (const r of u.rows) assert.ok(r.qs.some(q => q.id === r.sec.goal), r.sec.id);
});

test('SVM roadmap assigns every public PYQ once, with the dual-weight picture questions under KKT', () => {
  const O = require('../../../engine/v1/surfaces/_overview.js');
  const t = topicOf(target.read('topic-et-svm.js'));
  const latest = records.map(q => q.date).sort().pop();
  const study = records.filter(q => q.topic === t.id && q.date !== latest);
  const u = O.unlocked(t, study);
  assert.deepEqual(u.rows.map(r => [r.sec.id, r.n]), [['width', 8], ['lagrange', 2], ['dual', 5], ['slack', 9], ['kkt', 12]]);
  assert.equal(u.covered, u.total);
  assert.deepEqual(u.rows.flatMap(r => r.qs.map(q => q.uid)).sort(), study.map(q => q.uid).sort());
  for (const r of u.rows) assert.ok(r.qs.some(q => q.id === r.sec.goal), r.sec.id);
});
