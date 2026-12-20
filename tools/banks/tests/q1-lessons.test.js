'use strict';
// MLT Quiz 1 lessons written for first-timers: every number in them recomputed here, apart from the text that states it,
// plus the roadmap of public questions and a guard that nothing from the newest paper is repeated in a lesson.
const test = require('node:test');
const assert = require('node:assert/strict');
const fs = require('node:fs');
const path = require('node:path');
const vm = require('node:vm');
const { BANKS } = require('../banks');
const { checkVisual } = require('../lib/solutions.js');
const { loadPacks, siteOf, solutionsTextOf } = require('../lib/check-emit');
const O = require('../../../engine/v1/surfaces/_overview.js');

const bank = BANKS['mlt-q1'];
const target = siteOf(bank);
const solutions = JSON.parse(solutionsTextOf(bank)).solutions;
const clone = (v) => JSON.parse(JSON.stringify(v));
const packs = loadPacks(Object.keys(target.emitted.files).filter((f) => f.startsWith('pyqs/')).map((f) => [f, fs.readFileSync(path.join(target.outDir, f), 'utf8')]));
const records = clone(packs.flatMap((p) => p.pack.pyqs.map((r) => ({ ...r, topic: p.topic }))));
const latest = records.map((q) => q.date).sort().pop();
const topicPack = (id) => { let got = null; vm.runInNewContext(fs.readFileSync(path.join(target.outDir, `topic-${id}.js`), 'utf8'), { APP: { registerTopic: (i, t) => { got = { id: i, ...t }; } } }); return clone(got); };

const dot = (a, b) => a.reduce((s, x, i) => s + x * b[i], 0);
const near = (a, b, eps = 1e-9) => assert.ok(Math.abs(a - b) < eps, `${a} vs ${b}`);
const nearAll = (a, b, eps) => { assert.equal(a.length, b.length); a.forEach((x, i) => near(x, b[i], eps)); };
const topicOf = (id) => target.site.topics.find((t) => t.id === id);
const secOf = (t, id) => t.sections.find((s) => s.id === id);
const blocksOf = (t, id, type) => secOf(t, id).core.filter((b) => b.t === type);
const itemOf = (t, id) => t.sections.flatMap((s) => [s.diagnostic, ...(s.quiz || [])]).filter(Boolean).find((q) => q.id === id);
const keyOf = (t, id) => itemOf(t, id).key;
const mean = (pts) => pts[0].map((_, j) => pts.reduce((s, p) => s + p[j], 0) / pts.length);
const centred = (pts) => { const m = mean(pts); return pts.map((p) => p.map((v, j) => v - m[j])); };
const cov = (pts) => { const c = centred(pts), d = c[0].length; return Array.from({ length: d }, (_, i) => Array.from({ length: d }, (_, j) => c.reduce((s, p) => s + p[i] * p[j], 0) / c.length)); };
const mul = (M, v) => M.map((row) => dot(row, v));
const unit = (v) => v.map((x) => x / Math.hypot(...v));
const spread = (C, w) => dot(unit(w), mul(C, unit(w)));
// eigenvalues of a symmetric 2 by 2 matrix from its trace and determinant
const eigDropped = (eigs, k) => eigs.slice(k).reduce((a, b) => a + b, 0);
const eig2 = (C) => { const t = C[0][0] + C[1][1], d = C[0][0] * C[1][1] - C[0][1] * C[1][0], s = Math.sqrt(t * t / 4 - d); return [t / 2 + s, t / 2 - s]; };

/** structure every gold lesson must keep */
function shape(t) {
  const ids = new Set();
  for (const s of t.sections) {
    assert.ok(s.goal && s.terms.length && s.remember.length && s.quiz.length >= 2, s.id);
    assert.ok(s.core.some((b) => b.t === 'predict') && s.core.some((b) => b.t === 'co' && b.kind === 'analogy'), s.id + ': predict and a counted story');
    assert.ok(s.core.some((b) => b.t === 'handTrace') && s.core.some((b) => b.t === 'yourMove') && s.core.some((b) => b.t === 'whatIf'), s.id + ': the practice ladder');
    for (const b of s.core.concat(s.deep || [])) {
      if (b.t === 'co' && b.kind === 'extra') assert.ok(b.title, s.id + ': an extra callout needs its own title');
      if (b.t === 'yourMove') { assert.ok(b.id && b.why.length === b.choices.length && b.key < b.choices.length, b.id); assert.ok(!ids.has(b.id)); ids.add(b.id); }
      if (b.t === 'handTrace') { assert.equal(b.blanks.length, b.key.length); assert.ok(b.blanks.every(([r, c]) => b.given[r][c] === ''), b.title); assert.ok(/\bgive\b|\buse\b|\bwrite\b/i.test(b.prompt), s.id + ': say the answer format'); }
      if (b.t === 'player' || b.t === 'trace') assert.deepEqual(checkVisual(b), [], b.title);
      if (b.t === 'predict') assert.equal(b.answer, b.choices[b.key]);
      if (b.t === 'whatIf') assert.ok(b.twists.length >= 3);
    }
    if (s.core.some((b) => b.t === 'player')) assert.ok(s.core.some((b) => b.t === 'trace'), s.id + ': pair the player with a trace');
    for (const q of [s.diagnostic, ...s.quiz].filter(Boolean)) {
      assert.ok(!ids.has(q.id), q.id); ids.add(q.id);
      assert.ok(q.hints.length && q.sol.idea && q.sol.steps.length, q.id);
      if (q.type === 'MCQ') {
        const keyAt = 'ABCDEFG'.indexOf(q.key);
        assert.deepEqual(Object.keys(q.sol.optionNotes).sort(), 'ABCDEFG'.slice(0, q.options.length).split('').filter((_, i) => i !== keyAt).sort(), q.id + ': a note for every wrong choice');
      }
    }
  }
}

/** a lesson must not repeat a sentence of any question from the newest, reserved paper (eight words in a row) */
function leaks(t, id) {
  const words = (s) => String(s).toLowerCase().replace(/\$[^$]*\$/g, ' ').replace(/[^a-z0-9]+/g, ' ').trim().split(' ').filter(Boolean);
  const grams = (s, n = 8) => { const w = words(s), out = new Set(); for (let i = 0; i + n <= w.length; i++) out.add(w.slice(i, i + n).join(' ')); return out; };
  const mine = grams(JSON.stringify(t));
  const bad = [];
  for (const q of records.filter((r) => r.date === latest && r.topic === id)) {
    for (const g of grams([q.stem, ...(q.options || []), (q.parent || {}).text || ''].join(' '))) if (mine.has(g)) bad.push(q.id + ': ' + g);
  }
  return bad;
}

function roadmap(id, expected) {
  const pack = topicPack(id), study = records.filter((q) => q.topic === id && q.date !== latest);
  const u = O.unlocked(pack, study);
  assert.deepEqual(u.rows.map((r) => [r.sec.id, r.n, r.marks]), expected);
  assert.equal(u.covered, u.total);
  assert.deepEqual(u.rows.flatMap((r) => r.qs.map((q) => q.uid)).sort(), study.map((q) => q.uid).sort());
  for (const r of u.rows) assert.ok(r.qs.some((q) => q.id === r.sec.goal), r.sec.id);
  assert.ok(!u.rows.some((r) => r.qs.some((q) => q.date === latest)), 'the newest paper stays out of every lesson');
  return u;
}

// ===================================================== PCA =====================================================
const pca = () => topicOf('q1-t1');

test('PCA: every lesson has the full ladder, paired pictures and a note for each wrong choice', () => {
  const t = pca();
  assert.deepEqual(t.sections.map((s) => s.id), ['centre', 'directions', 'variance', 'coords', 'error', 'keep', 'rank']);
  shape(t);
  assert.ok(t.story.steps.length === 7 && t.mindmap.branches.length === 7 && t.connect.length >= 7 && t.teacher.board.length === 7);
  assert.deepEqual(t.teacher.board.map((s) => s.sec), t.sections.map((s) => s.id));
  assert.deepEqual(t.prereqs.filter((id) => !target.site.refreshers.some((r) => r.id === id)), []);
});

test('PCA: centring, the covariance table and its hand-built practice', () => {
  const t = pca(), pts = [[1, 5], [3, 1], [5, 3]];
  nearAll(mean(pts), [3, 3]);
  const C = cov(pts);
  nearAll(C.flat(), [8 / 3, -4 / 3, -4 / 3, 8 / 3]);
  nearAll(eig2(C), [4, 4 / 3]);
  const c = centred(pts);
  assert.deepEqual([c.reduce((s, p) => s + p[0] ** 2, 0), c.reduce((s, p) => s + p[1] ** 2, 0), c.reduce((s, p) => s + p[0] * p[1], 0)], [8, 8, -4]);
  const h = centred([[2, 1], [4, 7], [6, 4]]), hc = cov([[2, 1], [4, 7], [6, 4]]);
  assert.deepEqual(blocksOf(t, 'centre', 'handTrace')[0].key.map(Number), [mean([[2, 1], [4, 7], [6, 4]])[1], h.reduce((s, p) => s + p[0] ** 2, 0), h.reduce((s, p) => s + p[0] * p[1], 0), h.reduce((s, p) => s + p[1] ** 2, 0), hc[0][1]]);
  // the three what-ifs
  nearAll(cov([...pts, [3, 3]]).flat(), [2, -1, -1, 2]);
  nearAll(cov(pts.map(([x, y]) => [x, 2 * y])).flat(), [8 / 3, -8 / 3, -8 / 3, 32 / 3]);
  nearAll(cov([[3, 3], [3, 3], [3, 3]]).flat(), [0, 0, 0, 0]);
  // the mean is the best middle: 1, 2, 6
  const total = (v) => [1, 2, 6].reduce((s, x) => s + (x - v) ** 2, 0);
  assert.deepEqual([2, 3, 3.5, 4].map(total), [17, 14, 14.75, 17]);
  // laps: spread against the raw average of squares
  near([101, 103, 105].reduce((s, x) => s + (x - 103) ** 2, 0) / 3, 8 / 3);
  near([101, 103, 105].reduce((s, x) => s + x * x, 0) / 3, 31835 / 3);
  // practice keys
  assert.equal(cov([[1, 4], [3, 0]]).flat().reduce((a, b) => a + b, 0), Number(keyOf(t, 'pca-cen-g1')[0]));
  assert.deepEqual(cov([[7, -2], [7, -2], [7, -2], [7, -2], [7, -2]]).flat(), [0, 0, 0, 0]);
  assert.equal(itemOf(t, 'pca-cen-g2').key, 'A');
  assert.equal([3, 5, 10].map((x) => (x - 6) ** 2).reduce((a, b) => a + b), Number(keyOf(t, 'pca-cen-d')[0]));
});

test('PCA: directions, unit and perpendicular checks, and the shadow table', () => {
  const t = pca(), C = cov([[1, 5], [3, 1], [5, 3]]);
  // the four walls of the story, the player, the trace
  const dirs = [[1, 0], [0, 1], [1, 1], [1, -1]], shadows = (w) => centred([[1, 5], [3, 1], [5, 3]]).map((p) => dot(p, unit(w)));
  const want = dirs.map((w) => shadows(w).reduce((s, x) => s + x * x, 0) / 3);
  nearAll(want, [8 / 3, 8 / 3, 4 / 3, 4]);
  nearAll(dirs.map((w) => spread(C, w)), want);
  const var_ = blocksOf(t, 'variance', 'player')[0], tr = blocksOf(t, 'variance', 'trace')[0];
  assert.deepEqual(var_.frames.map((f) => f.math[0][1]), ['8/3 ≈ 2.67', '8/3 ≈ 2.67', '4/3 ≈ 1.33', '4']);
  assert.deepEqual(tr.rows.map((r) => r[3]), var_.frames.map((f) => f.math[0][1]));
  // eigenvectors of the story matrix
  nearAll(mul(C, [1, -1]), [4, -4]); nearAll(mul(C, [1, 1]), [4 / 3, 4 / 3]);
  // the right-angle test and the hand trace in R^3
  const w1 = [2, 1, 2], w2 = [2, -2, -1], w3 = [1, 2, -2];
  assert.deepEqual([dot(w1, w2), dot(w1, w3), dot(w2, w3), dot(w1, w1), dot(w2, w2), dot(w3, w3)], [0, 0, 0, 9, 9, 9]);
  const rows = [[-1, -2, 2], [2, 2, 1]];
  assert.deepEqual(blocksOf(t, 'directions', 'handTrace')[0].key.map(Number), rows.flatMap((r) => [dot(r, w1), dot(r, w2), dot(r, r)]));
  // practice and what-ifs
  near(Number(keyOf(t, 'pca-dir-g2')[0]), Math.sqrt(1 - 0.28 ** 2));
  assert.equal(itemOf(t, 'pca-dir-g1').key, 'A');
  assert.deepEqual([dot([0, 1, 0], [0, 0, 1]), dot([0, 1, 0], [1, 0, 0]), dot([1, 1, 0], [1, 0, 0])], [0, 0, 1]);
  nearAll(eig2(cov([[1, 5], [3, 1], [5, 3]]).map((r) => r.map((v) => 9 * v))), [36, 12]);
  nearAll(eig2([[8 / 3, 4 / 3], [4 / 3, 8 / 3]]), [4, 4 / 3]);
});

test('PCA: variance along a direction', () => {
  const t = pca(), C = [[5, 2], [2, 2]];
  nearAll(eig2(C), [6, 1]);
  nearAll(mul(C, [2, 1]), [12, 6]);
  near(spread(C, [1, 0]), 5); near(spread(C, [0, 1]), 2); near(spread(C, [1, 1]), 5.5);
  nearAll(mul(C, [0.6, 0.8]), [4.6, 2.8]);
  assert.deepEqual(blocksOf(t, 'variance', 'handTrace')[0].key.map(Number), [...mul(C, [0, 1]), spread(C, [0, 1]), spread(C, [0.6, 0.8])]);
  near(spread(C, [0.6, 0.8]), 5);
  // the shortcut table and what-ifs
  const ab = (a, b) => eig2([[a, b], [b, a]]);
  nearAll(ab(6, 2), [8, 4]); nearAll(ab(3, -1), [4, 2]); nearAll(ab(5, 0), [5, 5]);
  assert.equal(keyOf(t, 'pca-var-g1')[0], String(ab(3, -2)[0]));
  nearAll(eig2(C.map((r) => r.map((v) => 4 * v))), [24, 4]);
  near(dot([2, 0], mul(C, [2, 0])), 20);
  // points on one line: (-3,-6), (0,0), (3,6) and (1,2), (2,4), (6,12)
  near(eig2(cov([[-1, -3], [1, 3], [-2, -6], [2, 6]]))[0], Number(keyOf(t, 'pca-var-g2')[0]));
  near(eig2(cov([[-3, -6], [0, 0], [3, 6]]))[0], 30);
  near(eig2(cov([[1, 2], [2, 4], [6, 12]]))[0], 70 / 3, 1e-9);
  // centre before you square
  near([1, 3, 5].reduce((s, x) => s + x * x, 0) / 3, 35 / 3); near([-2, 0, 2].reduce((s, x) => s + x * x, 0) / 3, 8 / 3);
  // a student's 6.5 needs a vector about 1.04 long
  near(6 * 1.04 ** 2, 6.4896);
});

test('PCA: coordinates on a component', () => {
  const t = pca(), w1 = [2, 1, 2], w2 = [2, -2, -1], w3 = [1, 2, -2], x = [3, 6, 0], y = [0, 6, 3];
  nearAll([w1, w2, w3].map((w) => dot(w, x) / 3), [4, -2, 5]);
  assert.equal([4, -2, 5].reduce((s, c) => s + c * c, 0), dot(x, x));
  near([4, -2].map((c, i) => c * [w1, w2][i][0] / 3).reduce((a, b) => a + b), 4 / 3);
  const hand = blocksOf(t, 'coords', 'handTrace')[0].key.map(Number);
  assert.deepEqual(hand, [dot(w2, y), dot(w2, y) / 3, dot(w3, y), dot(w3, y) / 3]);
  assert.equal([w1, w2, w3].reduce((s, w) => s + (dot(w, y) / 3) ** 2, 0), dot(y, y));
  // the road story
  const w = [0.6, 0.8], p = [6, 2], c = dot(w, p);
  near(c, 5.2); nearAll(w.map((v) => v * c), [3.12, 4.16]);
  near(dot([2.88, -2.16], w), 0); near(c * c + 2.88 ** 2 + 2.16 ** 2, 40);
  near(dot([3, 4], p) / 5, 5.2); near(dot([6, 8], p) / 10, 5.2); near(dot([-3, -4], p) / 5, -5.2); near(dot([3, 4], p), 26);
  near(dot([0.8, -0.6], p), 3.6); near(c * c + 3.6 * 3.6, 40); near(dot(w, [12, 4]), 10.4);
  // practice
  near(dot([-3, 4], [10, 5]) / 5, Number(keyOf(t, 'pca-crd-g1')[0]));
  assert.equal(Math.sqrt(13 ** 2 - 5 ** 2 - 12 ** 2), 0); assert.equal(itemOf(t, 'pca-crd-g2').key, 'A');
  assert.equal(dot([3, 1], [2, 5]), Number(keyOf(t, 'pca-crd-d')[0]));
  near(Math.hypot(6, 2), Math.sqrt(40));
});

test('PCA: what the projection loses, the player and its trace', () => {
  const t = pca(), pts = centred([[1, 5], [3, 1], [5, 3]]), w = unit([1, -1]);
  const loss = pts.map((p) => dot(p, p) - dot(p, w) ** 2);
  nearAll(loss, [0, 2, 2]);
  near(loss.reduce((a, b) => a + b, 0) / 3, eig2(cov([[1, 5], [3, 1], [5, 3]]))[1]);
  const pl = blocksOf(t, 'error', 'player')[0], tr = blocksOf(t, 'error', 'trace')[0];
  assert.deepEqual(pl.frames.slice(1, 4).map((f) => f.math[2][1]), ['0', '2', '2']);
  assert.deepEqual(pl.frames[4].math.map((m) => m[1]), ['4/3', '4/3']);
  assert.deepEqual(tr.rows.slice(0, 3).map((r) => r[4]), ['0', '2', '2']);
  nearAll(tr.rows.slice(0, 3).map((r) => Number(r[1].replace('−', '-'))), pts.map((p) => dot(p, w)), 0.01);
  // the shadows drawn in the frames are the projected points
  const drawn = pl.frames[2].el.filter((e) => e.t === 'pt' && e.c === 'hi').map((e) => e.p);
  assert.ok(drawn.some(([a, b]) => Math.abs(a - 1) < 1e-9 && Math.abs(b + 1) < 1e-9));
  // the road and the three spots
  const d2 = (s) => (6 - 0.6 * s) ** 2 + (2 - 0.8 * s) ** 2;
  nearAll([5, 5.2, 5.5].map(d2), [13, 12.96, 13.05]);
  // hand trace, with the line (0.6, 0.8)
  const W = [0.6, 0.8], pts3 = [[0, 5], [5, 10]];
  const k = blocksOf(t, 'error', 'handTrace')[0].key.map(Number);
  nearAll(k, pts3.flatMap((p) => [dot(W, p), dot(p, p), dot(W, p) ** 2, dot(p, p) - dot(W, p) ** 2]));
  assert.deepEqual([[10, 0], ...pts3].map((p) => Math.round(dot(p, p) - dot(W, p) ** 2)), [64, 9, 4]);
  // practice
  near(Math.sqrt(100 - dot(W, [8, 6]) ** 2), Number(keyOf(t, 'pca-err-g1')[0]));
  assert.equal(itemOf(t, 'pca-err-g2').key, 'A'); assert.equal(eigDropped([9, 4, 2, 1], 2), 3);
  // PCA error against regression error for (4,0) and the line y = x
  near(dot([4, 0], [4, 0]) - dot([4, 0], unit([1, 1])) ** 2, 8); near((4 - 0) ** 2, 16);
  // keep none, keep PC2 only
  near(eig2(cov([[1, 5], [3, 1], [5, 3]])).reduce((a, b) => a + b), 16 / 3);
});

test('PCA: how many to keep, and what is stored', () => {
  const t = pca(), eig = [9, 4, 2, 1], tot = eig.reduce((a, b) => a + b);
  const share = (k) => eig.slice(0, k).reduce((a, b) => a + b, 0) / tot;
  nearAll([1, 2, 3, 4].map(share), [0.5625, 0.8125, 0.9375, 1]);
  assert.equal([1, 2, 3, 4].find((k) => share(k) >= 0.9), 3);
  const tr = blocksOf(t, 'keep', 'trace')[0];
  assert.deepEqual(tr.rows.map((r) => r[1]), ['9', '13', '15', '16']);
  assert.deepEqual(tr.rows.map((r) => r[2]), ['56.25%', '81.25%', '93.75%', '100%']);
  const stored = (k, n, d) => k * (n + d), saved = (k, n, d) => 100 * (n * d - stored(k, n, d)) / (n * d);
  const hand = blocksOf(t, 'keep', 'handTrace')[0].key.map(Number);
  nearAll(hand, [1, 5, 10].flatMap((k) => [stored(k, 200, 10), saved(k, 200, 10)]));
  near(saved(3, 200, 10), 68.5); near(saved(3, 2000, 10), 69.85);
  near(200 * 10 / 210, 9.5238, 1e-3); assert.ok(stored(10, 200, 10) > 2000 && stored(9, 200, 10) < 2000);
  const quiz = (k, eigs, goal) => eigs.slice(0, k).reduce((a, b) => a + b) / eigs.reduce((a, b) => a + b) >= goal;
  assert.equal([1, 2, 3, 4].find((k) => quiz(k, [12, 6, 1, 1], 0.9)), Number(keyOf(t, 'pca-keep-g1')[0]));
  assert.equal(stored(4, 500, 40), Number(keyOf(t, 'pca-keep-g2')[0]));
  assert.equal(Number(keyOf(t, 'pca-keep-d')[0]), 100 * 9 / 10);
  assert.equal(7 + 5 + 3 + 1, 16); // the diagonal 7, 5, 3, 1 has the trace of 9, 4, 2, 1
  assert.equal([5, 5, 5, 5].slice(0, 3).reduce((a, b) => a + b) / 20, 0.75);
});

test('PCA: zero eigenvalues and rank', () => {
  const t = pca(), C = [[2, 4, 0, 0], [4, 8, 0, 0], [0, 0, 0, 0], [0, 0, 0, 3]];
  const tr = C[0][0] + C[1][1] + C[2][2] + C[3][3];
  assert.equal(tr, 13);
  nearAll(eig2([[2, 4], [4, 8]]), [10, 0]);
  nearAll(mul(C, [1, 2, 0, 0]).map((v, i) => v / [1, 2, 0, 0][i] || 0).slice(0, 2), [10, 10]);
  assert.deepEqual(mul(C, [2, -1, 0, 0]), [0, 0, 0, 0]);
  near(Math.hypot(2, -1), Math.sqrt(5));
  // a fifth feature x5 = -x1 on top of x2 = 2 x1: one eigenvalue 2 * (1 + 4 + 1)
  assert.equal(2 * dot([1, 2, -1], [1, 2, -1]), 12);
  // the hand trace: free directions are features minus independent rules
  assert.deepEqual(blocksOf(t, 'rank', 'handTrace')[0].key.map(Number), [5 - 1, 1, 5 - 2, 2, 5 - 3, 3]);
  assert.equal(8 - 2, Number(keyOf(t, 'pca-rank-g1')[0]));
  // the last component for x1 - 2 x2 + 2 x3 = 0
  const a = [1, -2, 2];
  near(Math.hypot(...a), 3);
  const opts = [[1, -2, 2].map((v) => v / 3), [2, 1, 0].map((v) => v / Math.sqrt(5)), [1, -2, 2].map((v) => v / Math.sqrt(3))];
  assert.deepEqual(opts.map((o) => Math.abs(Math.hypot(...o) - 1) < 1e-9), [true, true, false]);
  assert.deepEqual(opts.map((o) => Math.abs(dot(o, a)) < 1e-9), [false, true, false]); // option B lies in the sheet; A is the rule's direction
  near(Math.abs(dot(opts[0], unit(a))), 1);
  assert.equal(itemOf(t, 'pca-rank-g2').key, 'A');
  assert.equal(dot([2, 1, 0], a), 0);
});

test('PCA: the solution pictures match the questions and the arithmetic', () => {
  for (const id of ['640653737460', '640653737461', '640653995438']) assert.deepEqual(checkVisual(solutions[id].visual), [], id);
  for (const id of ['6406531527891', '640653995439']) assert.deepEqual(checkVisual(solutions[id].visual), [], id);
  // a and b for x = (2, 1, -1)
  const x = [2, 1, -1];
  near(dot(x, [1, 1, 1]) / Math.sqrt(3), 1.1547, 1e-4); near(dot(x, [1, -1, 0]) / Math.sqrt(2), 0.7071, 1e-4);
  assert.deepEqual(solutions['640653737460'].visual.rows.map((r) => r[3]), ['1.155', '0.707']);
  // four points of the figure
  const P = [[2, 1], [1, 2], [-2, -1], [-1, -2]], C = cov(P);
  nearAll(C.flat(), [2.5, 2, 2, 2.5]); nearAll(eig2(C), [4.5, 0.5]);
  near(spread(C, [1, 1]), 4.5); near(spread(C, [1, -1]), 0.5);
  const f = solutions['6406531527891'].visual.frames;
  assert.deepEqual([f[1].math[0][1], f[2].math[0][1]], ['(4.5+4.5+4.5+4.5)/4 = 4.5', '0.5']);
  // the point (3, 4) on the line along (1, 1)
  const p = [3, 4], k = dot(p, [1, 1]) / 2;
  nearAll([k, k], [3.5, 3.5]); near(Math.hypot(p[0] - k, p[1] - k), Math.sqrt(0.5));
  near(25 - dot(p, unit([1, 1])) ** 2, 0.5); near(dot(p, [1, 1]) / Math.SQRT2, 4.95, 5e-3);
  const keyHas = (id, v) => { const [lo, hi = lo] = String(records.find((r) => r.id === id).key[0]).split(' to ').map(Number); assert.ok(v >= lo && v <= hi, id); };
  keyHas('640653737460', 2 / Math.sqrt(3)); keyHas('640653737461', 1 / Math.sqrt(2)); keyHas('640653995439', Math.sqrt(0.5)); keyHas('640653995438', 7 / Math.SQRT2);
});

test('PCA: every public question has one lesson, the goals are real, and nothing of the newest paper is used', () => {
  roadmap('q1-t1', [['centre', 4, 11], ['directions', 4, 13], ['variance', 9, 21], ['coords', 7, 20], ['error', 6, 17], ['keep', 5, 15], ['rank', 4, 14]]);
  const u = O.unlocked(topicPack('q1-t1'), records.filter((q) => q.topic === 'q1-t1' && q.date !== latest));
  assert.ok(u.rows.find((r) => r.sec.id === 'directions').qs.some((q) => q.id === '640653825112'), 'the axis-components question sits under directions');
  assert.deepEqual(leaks(pca(), 'q1-t1'), []);
});

// ================================================== Kernels ==================================================
const kern = () => topicOf('q1-t2');
const choose = (n, k) => { let r = 1; for (let i = 1; i <= k; i++) r = r * (n - k + i) / i; return Math.round(r); };
const centreK = (K) => { const n = K.length, r = K.map((row) => row.reduce((a, b) => a + b, 0) / n), m = r.reduce((a, b) => a + b, 0) / n; return K.map((row, i) => row.map((v, j) => v - r[i] - r[j] + m)); };
const det2 = (M) => M[0][0] * M[1][1] - M[0][1] * M[1][0];
const traceRows = (t, sec, title) => blocksOf(t, sec, 'trace').find((b) => b.title.includes(title)).rows;
const handOf = (t, sec, title) => blocksOf(t, sec, 'handTrace').find((b) => b.title.includes(title));

test('Kernels: every lesson has the full ladder, paired pictures and a note for each wrong choice', () => {
  const t = kern();
  assert.deepEqual(t.sections.map((s) => s.id), ['maps', 'valid', 'gram-psd', 'dual', 'kpca']);
  shape(t);
  assert.ok(t.story.steps.length === 5 && t.mindmap.branches.length === 5 && t.connect.length === 7 && t.teacher.board.length === 5);
  assert.deepEqual(t.prereqs.filter((p) => !target.site.refreshers.some((r) => r.id === p)), []);
  assert.deepEqual(t.teacher.board.map((s) => s.sec), t.sections.map((s) => s.id));
});

test('Kernels: the feature map, the feature counts and the Gaussian values', () => {
  const t = kern();
  // (x.y)^2 with x = (1, 3), y = (2, -1) equals phi(x).phi(y), phi = (a^2, sqrt2 ab, b^2)
  const phi = ([a, b]) => [a * a, Math.SQRT2 * a * b, b * b];
  near(dot([1, 3], [2, -1]) ** 2, dot(phi([1, 3]), phi([2, -1])));
  near(dot(phi([1, 3]), phi([2, -1])), 1);
  assert.deepEqual([choose(4, 2), choose(5, 2), choose(7, 2), choose(12, 2)], [6, 10, 21, 66]);
  assert.equal(keyOf(t, 'ker-map-g1')[0], String(choose(7, 2)));
  // the lift on a line: heights 9 and 1, cut at 5
  const rows = traceRows(t, 'maps', 'same lift');
  assert.deepEqual(rows.map((r) => [Number(r[0].replace('−', '-')) ** 2, Number(r[1])]).filter(([a, b]) => a !== b), []);
  assert.deepEqual(rows.map((r) => (Number(r[1]) > 5 ? 'A' : 'B')), rows.map((r) => r[2]));
  // hand table for x = (2, 1), y = (1, 2)
  const h = handOf(t, 'maps', 'kernel values'), d = dot([2, 1], [1, 2]);
  assert.equal(d, 4);
  assert.deepEqual(h.key, [String(d ** 2), String((1 + d) ** 2), String((1 + d) ** 3), '1']);
  // Gaussian, sigma = 2, distance^2 = 8
  const g = Math.exp(-8 / (2 * 4)), [lo, hi] = keyOf(t, 'ker-map-g2')[0].split(' to ').map(Number);
  assert.ok(g >= lo && g <= hi);
  near(Math.exp(-2), 0.135, 5e-4); near(Math.exp(-0.5), 0.607, 5e-4);
});

test('Kernels: which functions are valid kernels', () => {
  const t = kern();
  const f = { 'x·y + 3': (x, y) => x * y + 3, 'x + y': (x, y) => x + y, 'x − y': (x, y) => x - y, 'x²·y²': (x, y) => x * x * y * y };
  const h = handOf(t, 'valid', 'candidate');
  const filled = h.given.map((r) => r.slice());
  h.blanks.forEach(([r, c], i) => { filled[r][c] = h.key[i]; });
  for (const r of filled) {
    const fn = f[r[0]];
    near(fn(1, 2), Number(r[1].replace('−', '-'))); near(fn(2, 1), Number(r[2].replace('−', '-'))); near(fn(-1, -1), Number(r[3].replace('−', '-')));
    assert.equal(r[4], fn(1, 2) === fn(2, 1) && fn(-1, -1) >= 0 ? 'yes' : 'no');
  }
  // PSD checks quoted in the text
  assert.deepEqual([[[2, 3], [3, 5]], [[1, 2], [2, 3]], [[4, 6], [6, 9]]].map(det2), [1, -1, 0]);
  near(4 * 2.25 - 9, 0); assert.equal(keyOf(t, 'ker-val-g2')[0], '2.25');
  assert.equal(det2([[0, 1], [1, 0]]), -1);
  // x1 y2 + x2 y1 fails at x = y = (1, -1); x1 + y1 fails at x1 = -1; the other is phi = (x1^2, sqrt3)
  assert.equal(2 * 1 * -1, -2); assert.equal(itemOf(t, 'ker-val-g1').key, 'B');
  near(dot([1, 3].map((v) => v * v), [2, 1].map((v) => v * v)) + 3, 1 * 4 + 9 * 1 + Math.sqrt(3) * Math.sqrt(3));
  // normalising x = (3, 4), y = (4, 3), then scaling by 9
  near(dot([3, 4], [4, 3]) / Math.sqrt(25 * 25), 0.96); near(9 * 0.96, 8.64);
});

test('Kernels: Gram matrices, the determinant test and centring', () => {
  const t = kern();
  assert.deepEqual([[[5, 2], [2, 1]], [[1, 3], [3, 2]], [[3, 2], [2, 5]], [[3, 1], [1, 2]], [[4, 6], [6, 9]]].map(det2), [1, -7, 11, 5, 0]);
  assert.equal(det2([[2, 3], [3, 4]]), -1);
  const Kv = [[2, 3], [3, 4]].map((row) => dot(row, [3, -2])); assert.deepEqual(Kv, [0, 1]); assert.equal(dot(Kv, [3, -2]), -2);
  // the three people a, b, c
  const X = [[1, 0], [1, 1], [0, 2]];
  assert.deepEqual(X.map((a) => X.map((b) => dot(a, b))), [[1, 1, 0], [1, 2, 2], [0, 2, 4]]);
  // centring the points 0, 2, 4
  const K = [0, 2, 4].map((a) => [0, 2, 4].map((b) => a * b));
  assert.deepEqual(centreK(K), [[4, 0, -4], [0, 0, 0], [-4, 0, 4]]);
  const rows = traceRows(t, 'gram-psd', 'Centre a kernel matrix');
  const cK = centreK(K);
  for (const r of rows) {
    const [i, j] = r[0].match(/\d/g).map((v) => Number(v) - 1);
    const num = (s) => Number(s.replace('−', '-'));
    near(num(r[1]) - num(r[2]) - num(r[3]) + num(r[4]), num(r[5])); near(num(r[1]), K[i][j]); near(num(r[5]), cK[i][j]);
  }
  // the 2 x 2 hand table and the quiz
  const c2 = centreK([[4, 2], [2, 2]]), h = handOf(t, 'gram-psd', 'Centre a 2 by 2');
  assert.deepEqual(h.key.map(Number), [2, 2.5, c2[0][0], c2[0][1], c2[1][1]]);
  assert.equal(keyOf(t, 'ker-gram-g2')[0], String(centreK([[6, 0], [0, 2]])[0][1]));
  assert.equal(itemOf(t, 'ker-gram-g1').key, 'A');
  // the one-dimensional example
  assert.deepEqual([[1, 3], [3, 9]].map((row) => dot(row, [1, 1])), [4, 12]); assert.equal(1 + 3 + 3 + 9, 16);
  assert.deepEqual([[1, 3], [3, 9]].map((row) => dot(row, [3, -1])), [0, 0]);
  assert.deepEqual(centreK([[1, 1], [1, 1]]).flat(), [0, 0, 0, 0]);
});

test('Kernels: the Gram and covariance matrices share their eigenvalues', () => {
  const t = kern();
  const a = [1, 2, 2], X = [a, a.map((v) => -v)];                     // two points as rows, so K is X X^T
  const K = X.map((p) => X.map((q) => dot(p, q)));
  assert.deepEqual(K, [[9, -9], [-9, 9]]); nearAll(eig2(K), [18, 0]);
  const C = Array.from({ length: 3 }, (_, i) => Array.from({ length: 3 }, (_, j) => X.reduce((s, p) => s + p[i] * p[j], 0) / 2));
  nearAll(C.flat(), a.flatMap((u) => a.map((v) => u * v)));           // C = a a^T
  near(spread(C, a), 9);                                               // eigenvalue 9 = 18 / 2
  near(Math.hypot(...X[0].map((v, i) => (X[0][i] - X[1][i]) / Math.SQRT2)), Math.sqrt(2) * 3);   // |X alpha| = sqrt(lambda) ... of length sqrt2 * 3
  // the uncentred 3 x 2 example
  const M = [[1, 0], [1, 1], [0, 1]];
  const gram = [0, 1].map((i) => [0, 1].map((j) => M.reduce((s, r) => s + r[i] * r[j], 0)));
  assert.deepEqual(gram, [[2, 1], [1, 2]]); nearAll(eig2(gram), [3, 1]);
  const big = M.map((r) => M.map((s) => dot(r, s))); assert.equal(big.flat().reduce((s, v, i) => s + (i % 4 === 0 ? v : 0), 0), 4);
  // scaling, doubling, copying
  near(18 * 4, 72); near(72 / 2, 36); near(36 / 4, 9); near(18 / (18 + 6 + 6), 0.6);
  assert.equal(keyOf(t, 'ker-dual-g1')[0], String(12 / (12 + 4 + 4))); assert.equal(keyOf(t, 'ker-dual-g2')[0], String(60 / 40));
  const h = handOf(t, 'dual', 'Move between');
  assert.deepEqual(h.key, [String(40 / 10), String(6 / 3), String(Math.sqrt(25))]);
  near(12 / 40, 0.3); near(12 / 20, 0.6);
});

test('Kernels: kernel PCA numbers and the players and traces', () => {
  const t = kern();
  // k(s, t) = (1 + st)^2 on the points 0 and 2
  const k = (s, u) => (1 + s * u) ** 2, P = [0, 2], K = P.map((s) => P.map((u) => k(s, u)));
  assert.deepEqual(K, [[1, 1], [1, 25]]);
  assert.deepEqual(centreK(K), [[6, -6], [-6, 6]]);
  nearAll(eig2([[6, -6], [-6, 6]]), [12, 0]);
  near(Math.sqrt(12) / Math.SQRT2, Math.sqrt(6)); near(Math.sqrt(k(0, 0) + k(2, 2) - 2 * k(0, 2)) / 2, Math.sqrt(6));
  const rows = traceRows(t, 'kpca', 'Kernel PCA on two points');
  assert.equal(rows[0][2], '[[1, 1], [1, 25]]'); assert.equal(rows[2][2], '[[6, −6], [−6, 6]]');
  near(Number(rows[4][2].replace('±', '')), Math.sqrt(6), 1e-3);
  // hand table: lambda = 36, alpha = (0.5, 0.5, -0.5, -0.5)
  const h = handOf(t, 'kpca', 'Coordinates from an eigenvector');
  assert.deepEqual(h.key.map(Number), [6 * 0.5, 6 * -0.5, 4 * (6 * 0.5) ** 2]);
  assert.equal(keyOf(t, 'ker-kpca-g1')[0], String(Math.sqrt(25) * 0.2)); assert.equal(itemOf(t, 'ker-kpca-g2').key, 'A');
  // what-ifs: plain dot product, centred -1, 1 and -1, 0, 1
  nearAll(eig2(centreK([[0, 0], [0, 4]])), [2, 0]); near(Math.sqrt(2) / Math.SQRT2, 1);
  near(1 / Math.SQRT2, 0.707, 5e-4);
  // the lift player: the cut at 5 splits A (|x| = 3) from B (|x| = 1)
  const lift = blocksOf(t, 'maps', 'player')[0];
  assert.equal(lift.frames.length, 3);
  for (const s of t.sections) if (s.core.some((x) => x.t === 'player')) assert.ok(s.core.some((x) => x.t === 'trace'), s.id);
});

test('Kernels: the solution pictures match the questions', () => {
  for (const id of ['640653737463', '640653995444', '640653995443']) assert.deepEqual(checkVisual(solutions[id].visual), [], id);
  const rows = solutions['640653737463'].visual.rows;
  assert.equal(rows.length, 4);
  // (x1 y1 + x2 y2)^2 + 1: the cross term has coefficient 2 = sqrt2 * sqrt2
  near(Math.SQRT2 * Math.SQRT2, 2);
  const x = [1.5, -2], y = [0.5, 3], phi = ([a, b]) => [a * a, Math.SQRT2 * a * b, b * b, 1];
  near(dot(phi(x), phi(y)), dot(x, y) ** 2 + 1);
  const q = records.find((r) => r.id === '640653737463'); assert.equal(q.key[0], 0);
});

test('Kernels: every public question has one lesson, the goals are real, and nothing of the newest paper is used', () => {
  roadmap('q1-t2', [['maps', 6, 21], ['valid', 8, 27], ['gram-psd', 2, 8], ['dual', 5, 16], ['kpca', 4, 13]]);
  const u = O.unlocked(topicPack('q1-t2'), records.filter((q) => q.topic === 'q1-t2' && q.date !== latest));
  assert.ok(u.rows.find((r) => r.sec.id === 'valid').qs.some((q) => q.id === '6406531297965'), 'the normalisation question sits under valid');
  assert.deepEqual(leaks(kern(), 'q1-t2'), []);
  // reserved matrices and statements stay out of the lesson text
  const text = JSON.stringify(kern());
  for (const bad of ['[[1,8],[8,-1]]', '[[1,8],[8,65]]', '[[1,-8],[-8,1]]', 'cannot be done from kernel values', 'can exceed']) assert.ok(!text.includes(bad), bad);
});

// ================================================== Clustering ==================================================
const km = () => topicOf('q1-t3');
const sqd = (a, b) => a.reduce((s, v, i) => s + (v - b[i]) ** 2, 0);
const avg1 = (a) => a.reduce((s, x) => s + x, 0) / a.length;
const num = (s) => Number(String(s).replace('−', '-'));
const costOf = (pts, z, m) => pts.reduce((s, x, i) => s + (x - m[z[i]]) ** 2, 0);
/** Lloyd's algorithm on a number line: the means and the cost at every assign and update step */
function lloydRun(pts, start) {
  let m = [...start], z = null; const rounds = [];
  for (let it = 0; it < 30; it++) {
    const nz = pts.map((x) => (Math.abs(x - m[0]) <= Math.abs(x - m[1]) ? 0 : 1));
    const row = { z: nz, m: [...m], assigned: costOf(pts, nz, m) };
    if (z && nz.every((v, i) => v === z[i])) { rounds.push({ ...row, done: true }); break; }
    z = nz; m = [0, 1].map((k) => avg1(pts.filter((_, i) => z[i] === k)));
    rounds.push({ ...row, newM: [...m], updated: costOf(pts, z, m) });
  }
  return rounds;
}
const shareOf = (scores) => { const t = scores.reduce((a, b) => a + b, 0); return scores.map((s) => s / t); };

test('Clustering: every lesson has the full ladder, paired pictures and a note for each wrong choice', () => {
  const t = km();
  assert.deepEqual(t.sections.map((s) => s.id), ['assign', 'update', 'run', 'properties', 'kpp']);
  shape(t);
  assert.ok(t.story.steps.length === 5 && t.mindmap.branches.length === 5 && t.connect.length === 7 && t.teacher.board.length === 5);
  assert.deepEqual(t.teacher.board.map((s) => s.sec), t.sections.map((s) => s.id));
  assert.deepEqual(t.mindmap.branches.map((b) => b.sec), t.sections.map((s) => s.id));
  assert.deepEqual(t.prereqs.filter((p) => !target.site.refreshers.some((r) => r.id === p)), []);
  // trace cells are plain text: no TeX in a table cell
  for (const s of t.sections) for (const b of s.core) if (b.t === 'trace') assert.ok(b.rows.flat().every((c) => !/[$\\]/.test(c)), s.id + ': plain trace cells');
});

test('Clustering: the nearest mean, the border and the hand-built table', () => {
  const t = km(), M1 = [0, 0], M2 = [4, 0], H = { A: [1, 2], B: [3, 1], C: [2, 3], D: [5, 2] };
  const want = { A: [5, 13], B: [10, 2], C: [13, 13], D: [29, 5] };
  for (const [k, p] of Object.entries(H)) assert.deepEqual([sqd(p, M1), sqd(p, M2)], want[k], k);
  const tr = blocksOf(t, 'assign', 'trace')[0], pl = blocksOf(t, 'assign', 'player')[0];
  tr.rows.forEach((r, i) => { const k = 'ABCD'[i], [a, b] = r.slice(1, 3).map((c) => num(c.split('=')[1])); assert.deepEqual([a, b], want[k], k); });
  assert.deepEqual(tr.rows.map((r) => r[3]), ['cluster 1', 'cluster 2', 'tie: the stated rule decides', 'cluster 2']);
  assert.deepEqual(pl.frames[2].math.map((m) => m[1]), ['5 vs 13 → μ1', '10 vs 2 → μ2', '13 vs 13 → tie', '29 vs 5 → μ2']);
  // the border x = 2 is the midpoint, and C sits on it
  near((0 + 4) / 2, 2); assert.equal(sqd([2, 3], M1), sqd([2, 3], M2));
  // hand table: means (0,0), (6,0)
  const hand = blocksOf(t, 'assign', 'handTrace')[0], m2 = [6, 0], Q = [4, 1], R = [3, 5];
  assert.deepEqual(hand.key, [String(sqd(Q, [0, 0])), String(sqd(Q, m2)), '2', String(sqd(R, [0, 0])), String(sqd(R, m2))]);
  assert.deepEqual([sqd([2, 2], [0, 0]), sqd([2, 2], m2)], [8, 20]); assert.equal(sqd(R, [0, 0]), sqd(R, m2));
  // quick-move: (5,6) between (1,1) and (7,1), and the first-coordinate shortcut
  assert.deepEqual([sqd([5, 6], [1, 1]), sqd([5, 6], [7, 1])], [41, 29]);
  // what-ifs
  near((0 + 8) / 2, 4); assert.equal(sqd([4, 0], [4, 0]), 0);
  // quiz
  assert.equal(sqd([5, 2], [1, 0]), 20); assert.equal(sqd([5, 2], [7, 4]), 8); assert.equal(keyOf(t, 'km-asg-g1')[0], sqd([5, 2], [1, 0]) < sqd([5, 2], [7, 4]) ? '1' : '2');
  assert.equal(itemOf(t, 'km-asg-g2').key, 'A'); assert.deepEqual([(0 + 4) / 2, (0 + 2) / 2], [2, 1]);
  assert.equal(keyOf(t, 'km-asg-g3')[0], String((3 + 11) / 2)); assert.equal(keyOf(t, 'km-asg-d')[0], String(sqd([1, 2], [4, 6])));
  // the story street: shops 2 and 8, houses 1, 3, 4, 6, 9, border 5
  assert.deepEqual([1, 3, 4, 6, 9].map((h) => (Math.abs(h - 2) < Math.abs(h - 8) ? 1 : 2)), [1, 1, 1, 2, 2]); near((2 + 8) / 2, 5);
  assert.deepEqual([sqd([1, 2], [0, 0]), sqd([1, 2], [4, 0])], [5, 13]);
});

test('Clustering: the average, the cost and the one-point updates', () => {
  const t = km(), houses = [1, 4, 10], tot = (m) => houses.reduce((s, x) => s + (x - m) ** 2, 0);
  assert.deepEqual([3, 4, 5, 6, 7].map(tot), [54, 45, 42, 45, 54]);
  for (const m of [3, 4, 5, 6, 7]) assert.equal(tot(m), 42 + 3 * (m - 5) ** 2);
  near(avg1(houses), 5); assert.equal([1, 4, 10].sort((a, b) => a - b)[1], 4);
  const rows = traceRows(t, 'update', 'Cost of two clusters');
  assert.deepEqual(rows.map((r) => num(r[2])), [avg1([1, 3]), costOf([1, 3], [0, 0], [2]), avg1([8, 10, 12]), costOf([8, 10, 12], [0, 0, 0], [10]), 10]);
  // moving 8 to the first cluster raises the cost
  near(costOf([1, 3, 8], [0, 0, 0], [avg1([1, 3, 8])]) + costOf([10, 12], [0, 0], [11]), 28);
  near(avg1([1, 3, 100]), 104 / 3);
  // add and remove one point
  near((2 * 3 + 9) / 3, avg1([2, 4, 9])); near((3 * 5 - 9) / 2, 3);
  // hand trace and quiz
  const hand = blocksOf(t, 'update', 'handTrace')[0], pts = [2, 3, 13], m = avg1(pts);
  assert.deepEqual(hand.key.map(Number), [m, (3 - m) ** 2, (13 - m) ** 2, costOf(pts, [0, 0, 0], [m])]);
  assert.equal((2 - m) ** 2, 16);
  assert.equal(keyOf(t, 'km-upd-g1')[0], String((3 * 8 + 16) / 4));
  assert.equal(keyOf(t, 'km-upd-g2')[0], String(costOf([0, 2, 4], [0, 0, 0], [2]) + costOf([10, 14], [0, 0], [12])));
  assert.equal(itemOf(t, 'km-upd-g3').key, 'A'); assert.equal(keyOf(t, 'km-upd-d')[0], String(avg1([4, 7, 10])));
  assert.equal((4 * 10 + 20) / 5, 12);
  // K = n gives cost 0, K = 1 gives the spread around one mean
  near(costOf([1, 3, 8, 10, 12], [0, 0, 0, 0, 0], [6.8]), 86.8);
});

test('Clustering: the street run, its player and its trace', () => {
  const t = km(), pts = [1, 3, 8, 10, 12], rounds = lloydRun(pts, [10, 12]);
  assert.equal(rounds.length, 4);
  assert.deepEqual(rounds.map((r) => r.z.join('')), ['00001', '00011', '00111', '00111']);
  assert.deepEqual(rounds.slice(0, 3).map((r) => r.newM), [[5.5, 12], [4, 11], [2, 10]]);
  assert.deepEqual(rounds.map((r) => r.assigned), [134, 36.75, 21, 10]); assert.deepEqual(rounds.slice(0, 3).map((r) => r.updated), [53, 28, 10]);
  const pl = blocksOf(t, 'run', 'player')[0], tr = blocksOf(t, 'run', 'trace')[0];
  assert.equal(pl.frames.length, 8);
  assert.deepEqual(pl.frames.map((f) => f.math[f.math.length - 1][1].replace(' (unchanged)', '')), ['10 and 12', ...[134, 53, 36.75, 28, 21, 10, 10].map(String)]);
  assert.deepEqual(tr.rows.map((r) => r[4]), ['53', '28', '10', '10']);
  assert.deepEqual(tr.rows.map((r) => r[3]), ['5.5 and 12', '4 and 11', '2 and 10', 'no change']);
  // the plotted points really are coloured by the assignment of each frame
  const colours = (f) => f.el.filter((e) => e.t === 'pt' && e.p[1] === 0).map((e) => e.c).join();
  assert.equal(colours(pl.frames[1]), 'in,in,in,in,out'); assert.equal(colours(pl.frames[3]), 'in,in,in,out,out'); assert.equal(colours(pl.frames[5]), 'in,in,out,out,out');
  // the borders drawn are the midpoints
  const border = (f) => f.el.filter((e) => e.t === 'line' && e.dash).map((e) => e.p[0]);
  assert.deepEqual([1, 3, 5, 7].map((i) => border(pl.frames[i])[0]), [11, 8.75, 7.5, 6]);
  // the hand trace and the starting-labels move
  const h = blocksOf(t, 'run', 'handTrace')[0];
  assert.equal(avg1([0, 2, 4]), 2); assert.deepEqual(h.key, ['10', ...[4, 10].map((x) => (Math.abs(x - 2) < Math.abs(x - 10) ? '1' : '2'))]);
  assert.deepEqual([avg1([0, 2]), avg1([6, 8]), avg1([0, 2]), avg1([6, 6])], [1, 7, 1, 6]);
  // what-ifs: start (1, 3), start (3, 10), a renamed start
  const w = lloydRun(pts, [1, 3]); assert.deepEqual(w.map((r) => r.z.join('')), ['01111', '00111', '00111']); assert.deepEqual(w[0].newM, [1, 8.25]);
  const v = lloydRun(pts, [3, 10]); assert.deepEqual(v.map((r) => r.z.join('')), ['00111', '00111']); assert.deepEqual(v[0].newM, [2, 10]);
  // the quiz run: 0, 2, 6, 10 from the means 0 and 2
  const q = lloydRun([0, 2, 6, 10], [0, 2]);
  assert.deepEqual(q.map((r) => r.z.join('')), ['0111', '0011', '0011']); assert.deepEqual(q[0].newM, [0, 6]); assert.deepEqual(q[1].newM, [1, 8]);
  assert.equal(keyOf(t, 'km-run-g1')[0], String(q[1].newM[1])); assert.equal(itemOf(t, 'km-run-g2').key, 'A'); assert.equal(keyOf(t, 'km-run-d')[0], '6');
  // the story: house 8 is 2 from 10 and 4 from 12, then 4.5 from 5.5 against 2 for house 10, then 4 against 3 for house 8
  assert.deepEqual([Math.abs(8 - 10), Math.abs(8 - 12), Math.abs(10 - 5.5), Math.abs(10 - 12), Math.abs(8 - 4), Math.abs(8 - 11)], [2, 4, 4.5, 2, 4, 3]);
});

test('Clustering: the cost never rises, and two starts can end differently', () => {
  const t = km(), pts = [1, 3, 8, 10, 12], rounds = lloydRun(pts, [10, 12]);
  const chain = rounds.flatMap((r) => [r.assigned, ...(r.updated === undefined ? [] : [r.updated])]);
  assert.deepEqual(chain, [134, 53, 36.75, 28, 21, 10, 10]);
  for (let i = 1; i < chain.length; i++) assert.ok(chain[i] <= chain[i - 1]);
  const tr = blocksOf(t, 'properties', 'trace')[0];
  assert.deepEqual(tr.rows.map((r) => Number(r[3])), chain);
  // the two starts on 0, 6, 9, 10, 11
  const D = [0, 6, 9, 10, 11], a = lloydRun(D, [0, 6]), b = lloydRun(D, [6, 9]);
  assert.deepEqual(a[a.length - 1].m, [0, 9]); assert.deepEqual(b[b.length - 1].m, [3, 10]);
  assert.deepEqual([a, b].map((r) => r[r.length - 2].updated), [14, 20]); assert.deepEqual(a.map((r) => r.z.join('')), ['01111', '01111']);
  // the best costs for K = 1, 2, 3 and 5 on the five houses, by brute force over every way to cut the sorted points
  const best = (K) => { let bestF = Infinity; const go = (i, groups) => { if (groups.length === K) { if (i === pts.length) bestF = Math.min(bestF, groups.reduce((s, g) => s + costOf(g, g.map(() => 0), [avg1(g)]), 0)); return; } for (let j = i + 1; j <= pts.length; j++) go(j, [...groups, pts.slice(i, j)]); }; go(0, []); return bestF; };
  near(best(1), 86.8); assert.deepEqual([best(2), best(3), best(5)], [10, 4, 0]);
  // the hand trace
  const h = blocksOf(t, 'properties', 'handTrace')[0], H = [0, 2, 9, 13];
  assert.deepEqual(h.key.map(Number), [costOf(H, [0, 0, 1, 1], [2, 9]), costOf(H, [0, 0, 1, 1], [1, 11]), costOf(H, [0, 0, 1, 1], [1, 11])]);
  assert.deepEqual([avg1([0, 2]), avg1([9, 13])], [1, 11]);
  // the outlier, the quiz and the two-cluster claims
  near(avg1([10, 12, 14, 100]), 34); assert.equal(keyOf(t, 'km-prp-g2')[0], String(costOf([2, 6, 10], [0, 0, 0], [6]))); assert.equal(keyOf(t, 'km-prp-d')[0], '0');
  assert.equal(itemOf(t, 'km-prp-g1').key, 'B'); assert.equal(itemOf(t, 'km-prp-g3').key, 'A');
  assert.equal(2 ** 5, 32);
});

test('Clustering: K-means++ scores, shares and the raffle', () => {
  const t = km(), first = [0, 0], KP = [[1, 0], [0, 2], [2, 0], [0, 4]];
  const s1 = KP.map((p) => sqd(p, first)); assert.deepEqual(s1, [1, 4, 4, 16]); nearAll(shareOf(s1), [0.04, 0.16, 0.16, 0.64]);
  const tr = blocksOf(t, 'kpp', 'trace')[0], second = [0, 4], s2 = [KP[0], KP[1], KP[2]].map((p) => Math.min(sqd(p, first), sqd(p, second)));
  assert.deepEqual(s2, [1, 4, 4]); nearAll(shareOf(s2), [1 / 9, 4 / 9, 4 / 9]);
  assert.deepEqual(tr.rows.map((r) => r[2]), ['1', '4', '4', '16', 'min(1, 17) = 1', 'min(4, 4) = 4', 'min(4, 20) = 4']);
  assert.deepEqual([sqd(KP[0], second), sqd(KP[1], second), sqd(KP[2], second)], [17, 4, 20]);
  // the line raffle: tickets 4 and 16, probabilities 0.2 and 0.8, plain distance 1/3 and 2/3, then the single survivor
  nearAll(shareOf([2 ** 2, 4 ** 2]), [0.2, 0.8]); nearAll(shareOf([2, 4]), [1 / 3, 2 / 3]); assert.deepEqual([2, 4].map((x) => Math.min(x ** 2, (x - 4) ** 2)).slice(0, 1), [4]);
  assert.equal(16 / 4, 4);
  // hand trace: first mean (0,0)
  const h = blocksOf(t, 'kpp', 'handTrace')[0], HK = [[3, 0], [0, 1], [2, 2], [1, 1]], hs = HK.map((p) => sqd(p, first)), hp = shareOf(hs);
  assert.deepEqual(hs, [9, 1, 8, 2]); assert.deepEqual(h.key.map(Number), [hp[0], hs[2], hp[2], hp[3], 20]);
  near(hp[1], 0.05); assert.equal(h.given[1][2], '0.05');
  // what-ifs: plain distance, doubled coordinates, a copy of the first mean
  nearAll(shareOf([1, 2, 2, 4]), [1 / 9, 2 / 9, 2 / 9, 4 / 9]); nearAll(shareOf(KP.map((p) => sqd(p.map((v) => 2 * v), first))), shareOf(s1));
  nearAll(shareOf([...s1, 0]), [...shareOf(s1), 0]);
  // the move and the quiz
  assert.equal(Math.min(sqd([5, 0], [0, 0]), sqd([5, 0], [6, 0])), 1);
  const g = [[2, 0], [2, 2], [3, 2]].map((p) => sqd(p, first)); assert.deepEqual(g, [4, 8, 13]); near(shareOf(g)[2], Number(keyOf(t, 'km-kpp-g1')[0]));
  assert.equal(Math.min(sqd([4], [0]), sqd([4], [6])), Number(keyOf(t, 'km-kpp-g2')[0])); assert.equal(itemOf(t, 'km-kpp-g3').key, 'A');
  near(shareOf([1, 3, 6])[2], Number(keyOf(t, 'km-kpp-d')[0]));
  // the sample question: squares of 1, 2, √2, √3, √5, 1 add to 16
  assert.equal([1, 2, Math.SQRT2, Math.sqrt(3), Math.sqrt(5), 1].reduce((s, d) => s + d * d, 0).toFixed(9), '16.000000000');
});

test('Clustering: the solution pictures match the questions and the arithmetic', () => {
  for (const id of ['640653737467', '640653825115', '6406531113827']) assert.deepEqual(checkVisual(solutions[id].visual), [], id);
  // nine points, means (0,0) and (6,0), then (0,0) and (8.5,0)
  const P = [[-2, 2], [-2, -2], [0, 0], [2, 2], [2, -2], [8, 2], [8, -2], [9, 1], [9, -1]], near1 = (p, m) => sqd(p, m[0]) <= sqd(p, m[1]) ? 0 : 1;
  const z1 = P.map((p) => near1(p, [[0, 0], [6, 0]])); assert.deepEqual(z1, [0, 0, 0, 0, 0, 1, 1, 1, 1]);
  const m2 = [0, 1].map((k) => [0, 1].map((j) => avg1(P.filter((_, i) => z1[i] === k).map((p) => p[j])))); assert.deepEqual(m2, [[0, 0], [8.5, 0]]);
  assert.deepEqual(P.map((p) => near1(p, m2)), z1);
  const f = solutions['640653737467'].visual.frames; assert.equal(f.length, 4);
  assert.deepEqual(f.map((x) => x.el.filter((e) => e.t === 'line').map((e) => e.p[0])), [[], [3], [], [4.25]]);
  near((0 + 6) / 2, 3); near((0 + 8.5) / 2, 4.25); assert.ok(f[3].el.filter((e) => e.t === 'pt' && e.r === 6).length === 9);
  assert.equal(records.find((r) => r.id === '640653737467').key[0], 3);
  // probabilities for x2 = 4/16
  const v = solutions['640653825115'].visual, sq6 = [1, 4, 2, 3, 5, 1]; assert.deepEqual(v.rows.slice(0, 6).map((r) => r[2]), sq6.map(String)); assert.equal(v.rows[6][2], '16');
  near(4 / 16, Number(records.find((r) => r.id === '640653825115').key[0]));
  // the three quantities on the street run
  const R = lloydRun([1, 3, 8, 10, 12], [10, 12]), w = solutions['6406531113827'].visual.rows.map((r) => Number(r[3]));
  assert.deepEqual(w, [R[0].updated, R[1].assigned, R[1].updated]); assert.ok(w[2] < w[1] && w[1] < w[0]);
  assert.equal(records.find((r) => r.id === '6406531113827').key[0], 2);
});

test('Clustering: every public question has one lesson, the goals are real, and nothing of the newest paper is used', () => {
  roadmap('q1-t3', [['assign', 3, 11], ['update', 4, 17], ['run', 7, 17], ['properties', 8, 23], ['kpp', 8, 27]]);
  const u = O.unlocked(topicPack('q1-t3'), records.filter((q) => q.topic === 'q1-t3' && q.date !== latest));
  const under = (sec) => u.rows.find((r) => r.sec.id === sec).qs.map((q) => q.id);
  assert.ok(under('assign').includes('6406531113828') && under('update').includes('640653668609') && under('run').includes('640653737467'), 'the goals are the lessons\' own questions');
  assert.ok(under('properties').includes('6406531113827') && under('kpp').includes('640653825115'));
  assert.deepEqual(leaks(km(), 'q1-t3'), []);
  // the reserved paper's data and statements stay out of the lesson text
  const text = JSON.stringify(km());
  for (const bad of ['2, 6, 9, 15', 'orthogonal', 'guaranteed to be assigned', 'cluster centered at']) assert.ok(!text.includes(bad), bad);
});

// ===================================================== Estimation =====================================================
const est = () => topicOf('q1-t4');
const bernL = (h, t, p) => p ** h * (1 - p) ** t;
const gauss = (x, mu, s2) => Math.exp(-((x - mu) ** 2) / (2 * s2)) / Math.sqrt(2 * Math.PI * s2);
const respOf = (pi, f) => shareOf(pi.map((p, k) => p * f[k]));
const wtd = (xs, lam) => { const S = lam.reduce((a, b) => a + b, 0), mu = xs.reduce((a, x, i) => a + lam[i] * x, 0) / S; return { S, pi: S / xs.length, mu, s2: xs.reduce((a, x, i) => a + lam[i] * (x - mu) ** 2, 0) / S }; };
const descend = (x, eta, n) => { const o = [x]; for (let i = 0; i < n; i++) o.push(o[i] - eta * 2 * o[i]); return o; };

test('Estimation: every lesson has the full ladder, paired pictures and a note for each wrong choice', () => {
  const t = est();
  assert.deepEqual(t.sections.map((s) => s.id), ['likelihood', 'mle', 'bayes', 'estep', 'mstep', 'convex']);
  shape(t);
  assert.ok(t.story.steps.length === 6 && t.mindmap.branches.length === 6 && t.connect.length === 7 && t.teacher.board.length === 6);
  assert.deepEqual(t.teacher.board.map((s) => s.sec), t.sections.map((s) => s.id));
  assert.deepEqual(t.mindmap.branches.map((b) => b.sec), t.sections.map((s) => s.id));
  assert.deepEqual(t.prereqs.filter((p) => !target.site.refreshers.some((r) => r.id === p)), []);
  for (const s of t.sections) for (const b of s.core) if (b.t === 'trace') assert.ok(b.rows.flat().every((c) => !/[$\\]/.test(c)), s.id + ': plain trace cells');
  assert.ok(new Set(t.sections.flatMap((s) => s.quiz).filter((q) => q.type === 'MCQ').map((q) => q.key)).size >= 3, 'answer letters vary');
});

test('Estimation: likelihood, log-likelihood and the exponential data', () => {
  const t = est();
  nearAll([0.5, 0.7, 0.9].map((p) => bernL(2, 1, p)), [0.125, 0.147, 0.081], 1e-9);
  assert.ok(bernL(2, 1, 2 / 3) > bernL(2, 1, 0.7)); near(bernL(2, 1, 2 / 3), 4 / 27);
  nearAll([0.5, 0.7, 0.9].map((p) => 2 * Math.log(p) + Math.log(1 - p)), [-2.0794, -1.9174, -2.5133], 1e-3);
  const ll = (l) => 3 * Math.log(l) - 7 * l;
  nearAll([0.25, 0.5, 3 / 7, 1].map(ll), [-5.9089, -5.5794, -5.5419, -7], 1e-3);
  assert.ok(ll(3 / 7) > ll(0.5) && ll(3 / 7) > ll(0.25)); near(2 + 1 + 4, 7);
  const hand = blocksOf(t, 'likelihood', 'handTrace')[0];
  nearAll(hand.key.map(Number), [bernL(2, 3, 0.2), bernL(2, 3, 0.6), 0.4], 1e-9);
  assert.ok(bernL(2, 3, 0.4) > bernL(2, 3, 0.2) && bernL(2, 3, 0.4) > bernL(2, 3, 0.6)); assert.equal(hand.given[1][2], String(bernL(2, 3, 0.4)));
  near(bernL(1, 2, 0.4), Number(keyOf(t, 'est-lik-g1')[0])); near(0.4 * 0.4, 0.16); assert.equal(keyOf(t, 'est-lik-d')[0], '0.16');
  assert.equal(keyOf(t, 'est-lik-g3')[0], String(ll(1)));
  assert.equal(itemOf(t, 'est-lik-g2').options.findIndex((o) => o.startsWith('$\\ln f(x_1;\\theta)+')), 'ABCD'.indexOf(itemOf(t, 'est-lik-g2').key));
});

test('Estimation: the maximum likelihood estimates', () => {
  const t = est();
  const L7 = [0.1, 0.3, 0.5, 0.7, 0.9].map((p) => bernL(7, 3, p));
  nearAll(L7, [0.000000000 + 0.1 ** 7 * 0.9 ** 3, 0.3 ** 7 * 0.7 ** 3, 0.5 ** 10, 0.7 ** 7 * 0.3 ** 3, 0.9 ** 7 * 0.1 ** 3], 1e-12);
  assert.equal(L7.indexOf(Math.max(...L7)), 3);
  // the slope 7/p - 3/(1-p) is zero at 0.7
  near(7 / 0.7 - 3 / 0.3, 0);
  const ex = (xs) => xs.length / xs.reduce((a, b) => a + b, 0);
  near(ex([2, 1, 4]), 3 / 7); near(ex([0.5, 1.5, 2]), Number(keyOf(t, 'est-mle-g2')[0]));
  assert.equal(0.35 * 40, Number(keyOf(t, 'est-mle-g1')[0])); assert.equal((2 + 4 + 9) / 3, Number(keyOf(t, 'est-mle-g3')[0]));
  const freq = { 0: 2, 1: 3, 2: 3, 3: 2 }, n = 10, sum = Object.entries(freq).reduce((a, [v, c]) => a + v * c, 0);
  assert.equal(Object.values(freq).reduce((a, b) => a + b, 0), n); assert.equal(sum, 15);
  assert.deepEqual(blocksOf(t, 'mle', 'handTrace')[0].key, [String(sum), String(sum / n)]);
  assert.ok(bernL(3, 7, 0.2) > bernL(3, 7, 0.6)); near(bernL(3, 7, 0.2), 0.001678, 1e-6); near(bernL(3, 7, 0.6), 0.000354, 1e-6);
  assert.equal(keyOf(t, 'est-mle-d')[0], '0.7');
});

test('Estimation: the Beta prior and its posterior', () => {
  const t = est(), post = (a, b, h, z) => [a + h, b + z], mean = (a, b) => a / (a + b), mode = (a, b) => (a - 1) / (a + b - 2);
  assert.deepEqual(post(2, 2, 3, 0), [5, 2]); near(mean(5, 2), 5 / 7); near(mode(5, 2), 0.8); near(mean(...post(2, 2, 30, 0)), 32 / 34);
  near(mean(...post(1, 1, 3, 0)), 0.8); near(mean(...post(20, 20, 3, 0)), 23 / 43);
  near((4 / 7) * 0.5 + (3 / 7) * 1, 5 / 7);
  // the density curves in the player: Beta(2,2) = 6x(1-x), Beta(5,2) = 30 x^4 (1-x)
  const pl = blocksOf(t, 'bayes', 'player')[0], curves = pl.frames.flatMap((f) => f.el.filter((e) => e.t === 'path'));
  const f22 = (x) => 6 * x * (1 - x), f52 = (x) => 30 * x ** 4 * (1 - x);
  for (const c of curves) { const g = c.p.length === 41 ? c.p : null; assert.ok(g); const same = g.every(([x, y]) => Math.abs(y - f22(x)) < 1e-3), other = g.every(([x, y]) => Math.abs(y - f52(x)) < 1e-3); assert.ok(same || other); }
  assert.ok(curves.some((c) => c.p.every(([x, y]) => Math.abs(y - f52(x)) < 1e-3)));
  near(f52(0.8), 2.4576, 1e-4); assert.equal(pl.frames.length, 3);
  const tr = blocksOf(t, 'bayes', 'trace')[0]; assert.deepEqual(tr.rows.map((r) => r.slice(1, 3)), [['2', '2'], ['+ 3 heads', '+ 0 tails'], ['5', '2'], ['32', '2']]);
  const h = blocksOf(t, 'bayes', 'handTrace')[0], hp = post(2, 6, 5, 3); assert.deepEqual(h.key, [String(hp[0]), String(hp[1]), String(mean(...hp))]);
  assert.deepEqual(post(2, 3, 7, 3), [9, 6]);
  near(mean(...post(2, 6, 4, 6)), 6 / 18); assert.equal(keyOf(t, 'est-bay-g1')[0], '0.33');
  assert.deepEqual(post(3, 2, 5, 1), [8, 3]); const g2 = itemOf(t, 'est-bay-g2'); assert.equal(g2.options['ABCD'.indexOf(g2.key)], String.raw`$\text{Beta}(8,3)$`);
  near(mode(5, 3), 4 / 6); assert.equal(keyOf(t, 'est-bay-g3')[0], '0.67'); near(5 / 9, 0.5556, 1e-4);
  // the revealed solution picture: Beta(4,3) plus 8 ones and 5 zeros
  const v = solutions['640653825128'].visual; assert.deepEqual(checkVisual(v), []);
  assert.deepEqual(v.rows.map((r) => r[1]), ['4', '+ 8 ones', '12']); assert.deepEqual(v.rows.map((r) => r[2]), ['3', '+ 5 zeros', '8']); near(12 / 20, 0.6);
});

test('Estimation: responsibilities from weights and densities', () => {
  const t = est();
  nearAll([0, 1, 2].map((d) => gauss(d, 0, 1)), [0.399, 0.242, 0.054], 5e-4);
  nearAll(respOf([0.25, 0.75], [4, 1]), [1 / 1.75, 0.75 / 1.75]); near(respOf([0.25, 0.75], [3, 1])[0], 0.5); near(respOf([0.25, 0.75], [1, 1])[0], 0.25); near(respOf([0.25, 0.75], [1, 0])[0], 1);
  const g = (x, mu) => gauss(x, mu, 1), tr = blocksOf(t, 'estep', 'trace')[0];
  near(respOf([0.5, 0.5], [g(2, 1), g(2, 4)])[0], 0.8176, 5e-4); near(respOf([0.5, 0.5], [g(2.5, 1), g(2.5, 4)])[0], 0.5); near(respOf([0.5, 0.5], [g(3, 1), g(3, 4)])[0], 0.1824, 5e-4);
  assert.deepEqual(tr.rows.map((r) => r[0]), ['2', '2.5', '3']);
  nearAll(tr.rows.map((r) => Number(r[1].split(' ')[0])), [g(2, 1), g(2.5, 1), g(3, 1)], 5e-4); nearAll(tr.rows.map((r) => Number(r[2].split(' ')[0])), [g(2, 4), g(2.5, 4), g(3, 4)], 5e-4);
  const h = blocksOf(t, 'estep', 'handTrace')[0], sc = [0.2 * 0.3, 0.8 * 0.025]; near(sc[0], 0.06); near(sc[1], 0.02);
  nearAll(h.key.map(Number), [respOf([0.2, 0.8], [0.3, 0.025])[0], sc[1], respOf([0.2, 0.8], [0.3, 0.025])[1], sc[0] + sc[1]], 1e-9);
  near(respOf([0.4, 0.6], [0.3, 0.1])[0], 2 / 3); assert.equal(keyOf(t, 'est-est-g1')[0], '0.66 to 0.68'); near(0.12 / 0.18, 2 / 3);
  assert.equal([0.9, 0.4, 0.55, 0.2].filter((l) => l > 0.5).length, Number(keyOf(t, 'est-est-g3')[0]));
  // the revealed solution picture: x1 = 1, means 1 and 3, variance 1
  const v = solutions['6406531113836'].visual; assert.deepEqual(checkVisual(v), []);
  const e1 = Math.exp(0), e2 = Math.exp(-2); near(e2, 0.135, 5e-4); near(e1 / (e1 + e2), 0.8808, 5e-4); near(e1 + e2, 1.135, 5e-4);
  assert.deepEqual(v.rows.map((r) => r[1]), ['0', '2', '']);
});

test('Estimation: the weighted refit of weight, mean and variance', () => {
  const t = est(), a = wtd([1, 4, 7], [1, 0.5, 0]);
  near(a.S, 1.5); near(a.pi, 0.5); near(a.mu, 2); near(a.s2, 2);
  const h = blocksOf(t, 'mstep', 'handTrace')[0], b = wtd([2, 4, 6, 8], [0.5, 1, 0.5, 0]);
  assert.deepEqual(h.key.map(Number), [b.mu * b.S, b.mu, b.s2]); near(b.S, 2);
  near(wtd([1, 4, 7], [1, 1, 1]).mu, 4); near(wtd([1, 4, 7], [1, 0, 0]).s2, 0); near(wtd([1, 4, 7], [0.2, 0.2, 0.2]).pi, 0.2); near(wtd([1, 4, 7], [0.2, 0.2, 0.2]).mu, 4);
  near(wtd([0, 0, 0, 0], [0.2, 0.6, 0.4, 0.6]).pi, Number(keyOf(t, 'est-mst-g1')[0])); near(wtd([2, 4, 6], [0.5, 0.5, 1]).mu, Number(keyOf(t, 'est-mst-g2')[0]));
  near(wtd([2, 6], [1, 3]).mu, Number(keyOf(t, 'est-mst-d')[0]));
  const tr = blocksOf(t, 'mstep', 'trace')[0]; assert.deepEqual(tr.rows.map((r) => r[2]), ['1.5', '0.5', '3 / 1.5 = 2', '3 / 1.5 = 2']);
  // the revealed solution picture: five points and their weights
  const x = [1, 1.2, 2, 1.5, 0.5], l = [0.3, 0.1, 2.5, 0.6, 0.8], v = solutions['640653995450'].visual; assert.deepEqual(checkVisual(v), []);
  nearAll(v.rows.slice(0, 5).map((r) => Number(r[2])), x.map((xi, i) => xi * l[i]), 1e-9); near(wtd(x, l).S, 4.3); near(wtd(x, l).mu * 4.3, 6.72); near(wtd(x, l).mu, 1.5628, 1e-3);
});

test('Estimation: convexity and gradient descent', () => {
  const t = est(), tr = blocksOf(t, 'convex', 'trace')[0], sq2 = (x) => x * x;
  nearAll(descend(4, 0.25, 3), [4, 2, 1, 0.5]); nearAll(descend(4, 1, 2), [4, -4, 4]); nearAll(descend(4, 1.5, 2), [4, -8, 16]); near(descend(4, 0.5, 1)[1], 0);
  assert.ok(sq2(2) <= (sq2(0) + sq2(4)) / 2); near((sq2(0) + sq2(4)) / 2, 8); near(sq2(3), 9); near(0.25 * sq2(0) + 0.75 * sq2(4), Number(keyOf(t, 'est-cvx-g2')[0]));
  assert.deepEqual(tr.rows.map((r) => r[1]), ['4', '2', '1']); assert.deepEqual(tr.rows.map((r) => r[2]), tr.rows.map((r) => String(2 * Number(r[1]))));
  nearAll(tr.rows.map((r) => Number(r[3].split('=')[1])), [2, 1, 0.5]);
  const h = blocksOf(t, 'convex', 'handTrace')[0], d = descend(6, 0.25, 3); nearAll(h.key.map(Number), [2 * d[1], d[2], d[2], 2 * d[2], d[3]], 1e-9);
  near(5 - 0.1 * 2 * 5, Number(keyOf(t, 'est-cvx-g1')[0])); assert.equal(keyOf(t, 'est-cvx-d')[0], String(2 * 3));
  for (const eta of [0.25, 0.5]) assert.ok(Math.abs(descend(4, eta, 6)[6]) < 4); assert.ok(Math.abs(descend(4, 1.5, 6)[6]) > 4);
});

test('Estimation: every public question has one lesson, the goals are real, and nothing of the newest paper is used', () => {
  roadmap('q1-t4', [['likelihood', 4, 9.5], ['mle', 8, 27.5], ['bayes', 7, 20], ['estep', 7, 24], ['mstep', 3, 11], ['convex', 2, 7]]);
  const u = O.unlocked(topicPack('q1-t4'), records.filter((q) => q.topic === 'q1-t4' && q.date !== latest));
  const under = (sec) => u.rows.find((r) => r.sec.id === sec).qs.map((q) => q.id);
  assert.ok(under('likelihood').includes('640653737471') && under('mle').includes('640653668614') && under('bayes').includes('640653825128'));
  assert.ok(under('estep').includes('6406531113836') && under('mstep').includes('640653995450') && under('convex').includes('6406531297969'));
  assert.deepEqual(leaks(est(), 'q1-t4'), []);
  const text = JSON.stringify(est()).toLowerCase();
  for (const bad of ['geometric', 'first success', 'free parameters', 'common variance', 'positive value of x']) assert.ok(!text.includes(bad), bad);
});
