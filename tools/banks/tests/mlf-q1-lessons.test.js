'use strict';
// MLF Quiz 1, topics 1 to 8: every number in the lessons, cards and solutions recomputed apart from the text that states it,
// the shape each lesson keeps, and a guard that nothing from the newest paper is repeated.
const test = require('node:test');
const assert = require('node:assert/strict');
const fs = require('node:fs');
const path = require('node:path');
const vm = require('node:vm');
const { BANKS } = require('../banks');
const { checkVisual } = require('../lib/solutions.js');
const { loadPacks, siteOf, solutionsTextOf } = require('../lib/check-emit');

const bank = BANKS['mlf-q1'];
const target = siteOf(bank);
const solutions = JSON.parse(solutionsTextOf(bank)).solutions;
const clone = (v) => JSON.parse(JSON.stringify(v));
const packs = loadPacks(Object.keys(target.emitted.files).filter((f) => f.startsWith('pyqs/')).map((f) => [f, fs.readFileSync(path.join(target.outDir, f), 'utf8')]));
const records = clone(packs.flatMap((p) => p.pack.pyqs.map((r) => ({ ...r, topic: p.topic }))));
const latest = records.map((q) => q.date).sort().pop();
const IDS = ['q1-learning', 'q1-supervised', 'q1-dimensionality', 'q1-spaces', 'q1-projections', 'q1-eigen', 'q1-calculus', 'q1-optimization'];
const topicOf = (id) => target.site.topics.find((t) => t.id === id);
const items = (t) => t.sections.flatMap((s) => [s.diagnostic, ...s.quiz]);
const itemOf = (id) => IDS.flatMap((t) => items(topicOf(t))).find((q) => q.id === id);
const cheat = (() => { const APP = {}; vm.runInNewContext(fs.readFileSync(path.join(target.outDir, 'cheat-data.js'), 'utf8'), { window: { APP }, String }); return clone(APP.cheat); })();

const sum = (a) => a.reduce((s, x) => s + x, 0);
const dot = (a, b) => sum(a.map((x, i) => x * b[i]));
const near = (a, b, eps = 1e-9) => assert.ok(Math.abs(a - b) < eps, `${a} vs ${b}`);
const line = (xs, ys) => {
  const mx = sum(xs) / xs.length, my = sum(ys) / ys.length;
  const m = dot(xs.map((x) => x - mx), ys.map((y) => y - my)) / dot(xs.map((x) => x - mx), xs.map((x) => x - mx));
  return [m, my - m * mx];
};
const rank = (rows) => {
  const M = rows.map((r) => r.slice()); let r = 0;
  for (let c = 0; c < M[0].length && r < M.length; c++) {
    const p = M.findIndex((row, i) => i >= r && Math.abs(row[c]) > 1e-9);
    if (p < 0) continue;
    [M[r], M[p]] = [M[p], M[r]];
    for (let i = r + 1; i < M.length; i++) { const k = M[i][c] / M[r][c]; M[i] = M[i].map((v, j) => v - k * M[r][j]); }
    r++;
  }
  return r;
};
const recon = (pts, f, g) => sum(pts.map((x) => sum(g(f(x)).map((v, i) => (v - x[i]) ** 2)))) / pts.length;
const avg = (x) => sum(x) / x.length;
const answers = (expected) => { for (const [id, v] of Object.entries(expected)) near(Number(itemOf(id).key[0]), v, 0.006); };

test('every section of topics 1-8 keeps the whole learning ladder', () => {
  const ids = new Set();
  for (const id of IDS) {
    const t = topicOf(id);
    for (const s of t.sections) {
      assert.ok(s.goal && s.terms.length && s.remember.length && s.quiz.length >= 2, s.id);
      for (const type of ['predict', 'handTrace', 'yourMove', 'whatIf', 'trace']) assert.ok(s.core.some((b) => b.t === type), `${s.id}: ${type}`);
      assert.ok(s.core.some((b) => b.t === 'co' && b.kind === 'analogy'), s.id);
      for (const b of s.core) {
        if (b.t === 'predict') assert.equal(b.answer, b.choices[b.key]);
        if (b.t === 'trace') assert.deepEqual(checkVisual(b), [], b.title);
        if (b.t === 'handTrace') { assert.equal(b.blanks.length, b.key.length, b.title); assert.ok(b.blanks.every(([r, c]) => b.given[r][c] === ''), b.title); }
      }
      for (const q of [s.diagnostic, ...s.quiz]) {
        assert.ok(!ids.has(q.id), q.id); ids.add(q.id);
        if (q.type === 'MCQ') assert.equal(Object.keys(q.sol.optionNotes).length, q.options.length - 1, q.id);
      }
    }
    assert.ok(t.teacher.board.length === t.sections.length, id);
  }
});

test('no lesson or card repeats eight words of the newest paper, and no drill or goal uses it', () => {
  const grams = (s) => { const w = String(s).toLowerCase().replace(/\$[^$]*\$/g, ' ').replace(/[^a-z0-9]+/g, ' ').trim().split(' '); return w.slice(7).map((_, i) => w.slice(i, i + 8).join(' ')); };
  const reserved = records.filter((q) => q.date === latest);
  const seen = new Set(reserved.flatMap((q) => grams([q.stem, ...(q.options || []), (q.parent || {}).text || ''].join(' '))));
  for (const id of IDS) assert.deepEqual(grams(JSON.stringify([topicOf(id), cheat[id]])).filter((g) => seen.has(g)), [], id);
  const newest = new Set(reserved.map((q) => String(q.id)));
  for (const id of IDS) {
    const t = topicOf(id);
    for (const x of [...Object.keys(t.primaryLesson), ...t.sections.map((s) => s.goal), ...cheat[id].cards.flatMap((c) => c.drill)]) {
      assert.ok(records.some((q) => String(q.id) === x && q.topic === id), `${id}: ${x} is not a question of this topic`);
      assert.ok(!newest.has(x), `${id}: ${x} is reserved`);
    }
  }
});

test('every public question of topics 1-8 has a worked solution', () => {
  const missing = records.filter((q) => IDS.includes(q.topic) && q.date !== latest && !solutions[q.id]).map((q) => q.id);
  assert.deepEqual(missing, []);
});

test('topic 1 practice', () => {
  const remainder = (a, b) => a % b;
  const all = (...parts) => Number(parts.every(Boolean));
  answers({ 'ln-d': (24 / 3) * 5, 'ln-q2': 40, 'tt-d': all(remainder(17, 2) === 0), 'tt-q2': all(remainder(10, 5) === 0, remainder(7, 3) === 7) });
});

test('topic 2 lessons, practice, cards and solutions', () => {
  const sq = (g, y) => g.map((v, i) => (v - y[i]) ** 2);
  near(avg(sq([5, 6, 8], [4, 6, 11])), 10 / 3);
  assert.deepEqual(sq([2, 4, 6], [3, 4, 9]), [1, 0, 9]);
  assert.deepEqual(line([1, 2, 3], [2, 3, 7]), [2.5, -1]);
  assert.deepEqual(line([0, 2, 4], [1, 3, 8]), [1.75, 0.5]);
  near(line([1, 3, 5], [1, 5, 6])[0], 1.25);
  answers({ 'ls-d': 9, 'ls-q1': Math.max(Math.abs(3 - 1), Math.abs(0 - 3)), 'lq-d': avg([1, 2, 9]), 'lq-q1': 1.25, 'lc-d': 2, 'lc-q1': 1 / 3 });
  assert.deepEqual([(x) => 1 + x + 2 * x * x].flatMap((f) => [f(0), f(1), f(-1)]), [1, 4, 2]);
  const tiny = line([0, 1, 2], [0, 1, 5]); assert.deepEqual(tiny, [2.5, -0.5]);
  near(avg(sq([2, 5], [3, 3])), 2.5);
  // solutions
  assert.deepEqual([[1, 5, 5], [2, 3, 5], [0, 7, 1]].map((r) => dot(r, [2, 0.5, 0.5])), [7, 8, 4]);
  near(Math.max(...[[2, 3, 5], [-1, 1, 2], [4, 2, 7], [0, -2, 1], [-3, 5, 4]].map(([a, b, y]) => Math.abs(a + 2 * b - y))), 5);
  near(avg([[1, 2, 2], [2, 3, 3], [3, 4, 4], [4, 5, 5]].map(([a, b, y]) => ((a + b) / 2 - y) ** 2)), 0.25);
  const l1 = line([1, 3, 4, 5, 7], [-3, 7, 1, 0, 4]); near(l1[0], 0.7); near(l1[1], -1);
  const l2 = line([0, 2, 3, 6, 8], [2, 5, 3, 1, -3]); near(l2[0], -0.72, 0.005); near(l2[1], 4.34, 0.01);
  const cost = (m, c) => sum([[0, 2], [2, 5], [3, 3], [6, 1], [8, -3]].map(([x, y]) => (m * x + c - y) ** 2));
  for (const [m, c] of [[0.6, -3.2], [-1, 2.8], [-0.4, 2.8]]) assert.ok(cost(-0.6, 3.2) < cost(m, c));
  const l3 = line([0, 2, 3, 5], [1, 2, 4, 3]); near(l3[0], 6 / 13); near(l3[1], 1.35, 0.005);
  const l4 = line([0, 2, 3], [-2, 5, 4]); near(l4[0], 31 / 14); near(l4[1], -19 / 14);
  const z = [[1, 5, 0.8, 1], [0, 3, 0.9, 0], [1, 2, 0.7, 0], [1, 8, 0.6, 1], [0, 7, 0.5, 0]];
  near(z.filter(([a, b, c, y]) => Number(0.6 * a + 0.3 * b + 0.1 * c >= 3) !== y).length / 5, 0.2);
  const bank5 = [[0.9, 5, 1, 0], [0.4, 3, 5, 1], [0.8, 4, 2, 0], [0.2, 2, 7, 1], [0.7, 6, 0, 0]];
  const wrong = (t) => bank5.filter(([a, b, c, y]) => Number(0.5 * a + 0.3 * b - 0.2 * c >= t) !== y).length;
  assert.deepEqual([wrong(1.5), wrong(1)], [4, 5]);
  // the official-key disputes
  const losses = (a, b) => [avg(a.map((v, i) => (v - b[i]) ** 2)), a.filter((v, i) => v !== b[i]).length / a.length];
  assert.deepEqual(losses([-1, 0, 1, 2, 3, 1, 0, 3], [1, 1, 1, 2, 1, 0, 0, 3]), [1.25, 0.5]);
  const quad = (x) => 1 - x - x * x; assert.deepEqual([quad(1), quad(0), quad(-1)], [-1, 1, 1]);
  const pts = [[2, 0], [3, 3], [5, 5], [6, 8]];
  assert.deepEqual([(x) => 2 * x - 4, () => 4, () => 8, (x) => 4 - 2 * x].map((f) => sum(pts.map(([x, y]) => (f(x) - y) ** 2))).slice(0, 3), [2, 34, 98]);
});

test('topic 3 lessons, practice, figure and solutions', () => {
  const mean2 = (x) => [avg(x), avg(x)];
  near(recon([[2, 6], [7, 7], [10, 4]], avg, (u) => [u, u]), 26 / 3);
  near(recon([[1, 2], [3, 1], [5, 3]], (x) => x[0], (u) => [u, 0]), 14 / 3);
  assert.deepEqual(mean2([1, 5]), [3, 3]);
  answers({ 'rc-d': 13, 'rc-q1': recon([[1, 3], [4, 4]], (x) => x[0] + x[1], (u) => [u / 2, u / 2]) });
  const fig = topicOf('q1-dimensionality').sections[0].core.find((b) => b.t === 'fig').interactive;
  const P = fig.points, a = sum(P.map((p) => p[0] ** 2)), b = sum(P.map((p) => p[0] * p[1])), c = sum(P.map((p) => p[1] ** 2));
  near(Math.atan2(2 * b, a - c) / 2 * 180 / Math.PI, fig.theta.mark.value, 0.6);
  near(recon([1, 2, 3, 4].map((k) => [k, 2 * k, 3 * k]), (x) => sum(x) / 2, (u) => [u, u, u]), 37.5);
  near(recon([[1, 2, 3], [0, 2, 2], [1, 0, -1]], ([x, y, z]) => [x + y - z, x + z], ([u, v]) => [u, v, u + v]), 16 / 3);
  near(recon([[2, 4, 3], [5, 5, 6], [2, 2, 1], [4, 4, 6]], ([x, y, z]) => 0.5 * x + 0.5 * y - z, (u) => [u, u, u]), 72);
  near(recon([[2, 4], [6, 8]], avg, (u) => [u, u]), 2);
  near(recon([[2, 4], [6, 8]], ([x, y]) => x - y, (u) => [u, u]), 108);
});

test('topic 4 lessons, practice, figure and solutions', () => {
  const copies = (a, v) => dot(a, v) / dot(v, v);
  near(copies([1, 3], [3, 1]), 0.6); near(copies([4, 2], [1, 1]), 3);
  const fig = topicOf('q1-spaces').sections[0].core.find((b) => b.t === 'fig').interactive;
  near(copies(fig.target, fig.column), 0.6); near((0.6 - fig.w.min) / fig.w.step % 1, 0, 1e-6);
  assert.equal(rank([[1, 2, 1], [2, 4, 3], [1, 2, 2]]), 2);
  assert.equal(rank([[1, 2], [2, 4], [0, 1]]), 2);
  answers({ 'vl-d': 11, 'vl-q1': 20, 'rk-d': 3, 'rk-q1': rank([[1, 0, 1], [0, 1, 1], [1, 1, 2]]), 'ns-d': 0, 'ns-q1': 9 - 4 });
  assert.deepEqual([[1, 0, 1], [0, 1, 1], [1, 1, 2]].map((r) => dot(r, [-1, -1, 1])), [0, 0, 0]);
  assert.deepEqual([[1, 1, 1], [0, 1, 2]].map((r) => dot(r, [1, -2, 1])), [0, 0]);
  // solutions
  const A = [[-8, -2, -9], [6, 4, 8], [4, 0, 4]];
  assert.deepEqual(A.map((r) => dot(r, [0, 1.25, -0.5])), [2, 1, -2]);
  assert.equal(rank([[1, 2, 3], [2, 4, 5], [3, 5, 6]]), 3);
  assert.equal(rank([[1, 0, 2], [3, 1, 5], [2, -1, 1]]), 3);
  assert.equal(rank([[1, 0, 2], [0, -1, 1], [0, -1, -4]]), 3);
  assert.equal(rank([[1, 2, 3], [0, 1, 0]]), 2);
  assert.equal(rank([[1, 2, 3], [0, 1, 0], [1, 0, 3]]), 2);
  near(dot([1, 2, -2.5], [0, 1, -1]), 4.5);
  assert.equal(dot([1, 2, 2], [2, -1, 0]), 0);
});

test('numbers added after the beginner review', () => {
  assert.deepEqual([0, 1, 2].map((x) => 2 - x + 2 * x * x), [2, 3, 8]);
  const w = 1 / Math.SQRT2, code = dot([w, w], [2, 4]);
  near(code, 4.24, 0.01); near(code * w, 3);
  assert.equal(dot([1, -2], [1, 4]), -7);
  near(2 + -0.5, 1.5); assert.notEqual(2 * 1.5, 1 + -0.5);
  near(1 + 1.5, 2 - -0.5);
  assert.equal(20 % 4, 0);
});

/* ---------- topics 5 to 8 ---------- */
const mul = (A, B) => A.map((r) => B[0].map((_, j) => dot(r, B.map((b) => b[j]))));
const ap = (A, v) => A.map((r) => dot(r, v));
const tr = (A) => A[0].map((_, j) => A.map((r) => r[j]));
const det = (M) => (M.length === 1 ? M[0][0] : sum(M[0].map((v, j) => (-1) ** j * v * det(M.slice(1).map((r) => r.filter((_, k) => k !== j))))));
const inv2 = ([[a, b], [c, d]]) => { const k = a * d - b * c; return [[d / k, -b / k], [-c / k, a / k]]; };
const eig2 = (M) => { const t = M[0][0] + M[1][1], r = Math.sqrt(t * t - 4 * det(M)); return [(t - r) / 2, (t + r) / 2]; };
const isEig = (A, v, l) => ap(A, v).forEach((x, i) => near(x, l * v[i], 1e-7));
const proj = (a, b) => a.map((x) => (dot(a, b) / dot(a, a)) * x);
const lsq = (cols, b) => ap(inv2(cols.map((c) => cols.map((d) => dot(c, d)))), cols.map((c) => dot(c, b)));
const mix = (cols, x) => cols[0].map((_, i) => dot(x, cols.map((c) => c[i])));
const minus = (a, b) => a.map((v, i) => v - b[i]);
const norm = (v) => Math.sqrt(dot(v, v));
const same = (a, b) => a.forEach((v, i) => near(v, b[i], 1e-7));
const slope = (f, x, h = 1e-5) => (f(x + h) - f(x - h)) / (2 * h);
const grad = (f, p) => p.map((_, i) => slope((t) => f(p.map((v, k) => (k === i ? t : v))), p[i]));
const hand = (topicId, sec) => topicOf(topicId).sections[sec].core.find((b) => b.t === 'handTrace').key.map(Number);
const sol = (id) => records.find((q) => String(q.id) === id);
const value = (id) => Number(String(sol(id).key[0]).split(' ')[0]);
const about = (id, v) => { const [lo, hi = lo] = String(sol(id).key[0]).split(' to ').map(Number); assert.ok(v >= lo - 0.005 && v <= hi + 0.005, `${id}: ${v} vs ${sol(id).key[0]}`); };

test('topic 5 lessons, practice, cards and solutions', () => {
  same(proj([2, 1], [1, 3]), [2, 1]);
  const P = [[4, 2], [2, 1]].map((r) => r.map((v) => v / 5));
  same(mul(P, P).flat(), P.flat()); same(ap(P, [1, 3]), [2, 1]);
  assert.deepEqual([[0, 0], [2, 1], [4, 2]].map((p) => dot(minus(p, [1, 3]), minus(p, [1, 3]))), [10, 5, 10]);
  same(hand('q1-projections', 0), [dot([1, 3], [4, 2]), 10, 1, ...minus([4, 2], proj([1, 3], [4, 2]))]);
  const cols = [[1, 0, 1], [0, 1, 1]];
  same(lsq(cols, [1, 2, 6]), [2, 3]); same(mix(cols, [2, 3]), [2, 3, 5]);
  same(['1', '2'].map((_, i) => [3.5, 4, 7.5][i]), [proj(cols[0], [1, 2, 6]), proj(cols[1], [1, 2, 6])].reduce((a, b) => a.map((v, i) => v + b[i])));
  const two = [[1, 1, 0], [0, 1, 1]], x = lsq(two, [3, 0, 3]);
  same(hand('q1-projections', 1), [...two.map((c) => dot(c, [3, 0, 3])), ...x, mix(two, x)[1]]);
  near(lsq([[1, 0, 0], [1, 1, 0]], [5, 2, 7])[0], 3);
  answers({ 'pl-d': dot([3, 4], [3, 4]), 'pl-q1': ap([[9, 3], [3, 1]].map((r) => r.map((v) => v / 10)), [0, 10])[0], 'ps-d': dot([1, 0, 1], [-1, -1, 1]), 'ps-q1': 9, 'ps-q3': 3 });
  same(proj([3, 1], [2, 4]), [3, 1]); same(mix([[1, 1, 0], [0, 0, 1]], lsq([[1, 1, 0], [0, 0, 1]], [3, 1, 5])), [2, 2, 5]);
  // past questions
  about('640653577690', 1);
  const A = [[1, 1, 1], [-1, 1, 2]], p = mix(A, lsq(A, [1, 1, 3]));
  about('640653577689', norm(p));
  const U = [[1, 1, 2], [1, -1, 1]], q = mix(U, lsq(U, [2, 0, -4]));
  same(q, [-1, -1, -2]); about('640653669192', norm(minus([2, 0, -4], q)));
  same(proj([1, 2], [1, -1]), [-0.2, -0.4]); same(proj([1, -1, 0], [1, 2, -1]), [-0.5, 0.5, 0]); same(proj([1, -1, 0], [1, 2, 1]), [-0.5, 0.5, 0]);
  about('6406531951394', 10 * sum([1, 3].flatMap((a) => [1, 3].map((b) => (a * b) / 10))));
  about('6406531951395', 10 * sum([-3, 1].flatMap((a) => [-3, 1].map((b) => (a * b) / 10))));
});

test('topic 6 lessons, practice, cards and solutions', () => {
  const A = [[4, 1], [2, 3]];
  same(eig2(A), [2, 5]); isEig(A, [1, 1], 5); isEig(A, [1, -2], 2); same(ap(A, [3, 0]), [12, 6]);
  same(hand('q1-eigen', 0), [4 + 1 - 0, det([[2, 2], [1, 3]]), ...eig2([[2, 2], [1, 3]])]);
  isEig([[2, 2], [1, 3]], [1, 1], 4);
  const B = mul(mul([[2, 1], [1, 1]], [[3, 0], [0, 1]]), inv2([[2, 1], [1, 1]]));
  same(B.flat(), [5, -4, 2, -1]);
  const P = [[1, 1], [0, 1]], C = [[2, 1], [0, 3]];
  same(hand('q1-eigen', 1), [det(P), inv2(P)[0][1], mul(C, C)[0][1]]);
  [[3, [1, 0, 0]], [1, [0, 1, 0]], [2, [0, 1, 1]]].forEach(([l, v]) => isEig([[3, 0, 0], [0, 1, 1], [0, 0, 2]], v, l));
  isEig([[3, 1], [1, 3]], [1, 1], 4); isEig([[3, 1], [1, 3]], [1, -1], 2);
  const Q = [[0, -1], [1, 0]];
  same(hand('q1-eigen', 2), [dot(...tr(Q)), norm(tr(Q)[0]), det(Q), 0]);
  answers({ 'ev-d': det([[3, 1], [2, 4]]), 'ev-q1': eig2([[1, 2], [2, 4]])[1], 'dg-d': 4, 'dg-q1': 3 - rank([[0, 1, 0], [0, 0, 0], [0, 0, 1]]), 'dg-q3': mul([[3, 1], [0, 1]], [[3, 1], [0, 1]])[0][1], 'sm-d': 0, 'sm-q1': -2 });
  same(eig2([[5, 1], [1, 5]]), [4, 6]);
  // past questions
  const M = [[3, 2, 4], [2, 0, 2], [4, 2, 3]];
  [[8, [2, 1, 2]], [-1, [1, -2, 0]], [-1, [1, 0, -1]]].forEach(([l, v]) => isEig(M, v, l));
  const D = mul(mul([[1, 1], [1, 2]], [[2, 0], [0, 3]]), inv2([[1, 1], [1, 2]]));
  about('640653669195', sum(D.flat().map((v) => v * v)));
  about('640653827351', 1 + 2 * 1); isEig([[2, 1, 1], [2, 3, 2], [3, 3, 4]], [1, 2, 3], 7);
  same([1, 2, 3].map((l) => l ** 4 - 3 * l - 2), [-4, 8, 70]);
  const R = mul(mul([[1, 3], [-1, -2]], [[3, 0], [0, 4]]), [[-2, -3], [1, 1]]);
  same(R.flat(), [6, 3, -2, 1]);
  const B3 = [[4, -3, 0], [2, -1, 0], [1, -1, 1]];
  [[2, [3, 2, 1]], [1, [1, 1, 0]], [1, [0, 0, 1]]].forEach(([l, v]) => isEig(B3, v, l));
  const E = [[1, 2, 1], [1, 0, 1], [0, 0, 1]];
  isEig(E, [-3, -1, 2], 1); [1, 2, -1].forEach((l) => near(det(E.map((r, i) => r.map((v, j) => v - (i === j ? l : 0)))), 0));
  const S = [[1, 1, 0], [1, 1, -1]]; assert.equal(rank(S), 2);
  about('6406531527593', 2 ** 10); about('6406531527594', 0);
  about('6406531951397', eig2([[1, 5], [4, 2]])[0]); about('6406531951398', 5 / 4);
  const F = mul(mul([[3, 2], [1, 1]], [[1, 0], [0, 4]]), inv2([[3, 2], [1, 1]]));
  about('6406532158895', sum(F.flat()));
});

test('topic 7 lessons, practice, cards and solutions', () => {
  near((2.9 ** 2 - 9) / (2.9 - 3), 5.9); near((3.01 ** 2 - 9) / 0.01, 6.01);
  near(slope((x) => x ** 3, 2), 12, 1e-6); assert.equal(12 * 2 - 16, 2 ** 3);
  same([1, 0.1, 0.01].map((h) => ((3 + h) ** 2 - 9) / h), [7, 6.1, 6.01]);
  near(slope((x) => Math.exp(x) - 1, 0), 1, 1e-6); near(Math.exp(-10) / 0.1, 0.00045, 0.00001);
  same(hand('q1-calculus', 0), [5 * 1 - 2, 1, 5 * 1 - 2 - 1]);
  const f = (x) => 2 * Math.exp(3 * x);
  const h = hand('q1-calculus', 1); near(h[0], f(0)); near(h[1], slope(f, 0), 1e-6); same(h.slice(2), [6, 2]);
  answers({ 'ct-d': 7, 'ct-q1': ((4.000001 ** 2 - 6 * 4.000001 + 8) / (4.000001 ** 2 - 4 * 4.000001)), 'dv-d': (8 - 2) / 2, 'dv-q1': slope((x) => (x * x + 1) ** 3, 1) });
  near(slope((x) => Math.log(2 * x - 1), 1), 2, 1e-6); near(2 / (2 * 1 - 1), 2);
  // past questions
  about('640653577683', (4 + 3) / 2);
  about('640653669185', Math.abs(0.25 * -1));
  assert.equal(0.25 * 4 - 2, -1);
  near(slope((x) => Math.abs(x * (x - 2)), 3), 4, 1e-6);
  near((1.000001 ** (1 / 3) - 1) / (Math.sqrt(1.000001) - 1), 2 / 3, 1e-5);
  same([(0 - -2) / (-2 + 1), -2], [-2, -2]);
  near(Math.abs(slope((x) => 1 + Math.exp(-x), -Math.log(0.4))), value('640653995434'), 1e-6);
  assert.ok(slope((x) => 1 + Math.exp(-x), -Math.log(0.4)) < 0, 'the official key carries the wrong sign: the Verified Math Note must stay');
  assert.ok(solutions['640653995434'].keyNote);
});

test('topic 8 lessons, practice, cards and solutions', () => {
  near(Math.sqrt(26), 5.099, 0.001); near(2.1 ** 2 * 2.9, 12.789, 0.001);
  same(grad(([x, y]) => x * x * y, [2, 3]).map((v) => Math.round(v * 1e4) / 1e4), [12, 4]);
  const g = grad(([x, y]) => x * y + y * y, [1, 2]).map((v) => Math.round(v * 1e4) / 1e4);
  same(hand('q1-optimization', 0), [6, ...g, 6 + 0.1 * g[0] + 0.1 * g[1]]);
  same(grad(([x, y]) => x * x + x * y, [2, 1]).map(Math.round), [5, 2]); near(5 * 0.6 + 2 * 0.8, 4.6); near(norm([5, 2]), 5.39, 0.01);
  same(hand('q1-optimization', 1), [3, 4, dot([3, 4], [0, 1]), norm([3, 4])]);
  const step = (p, h, G) => minus(p, G(p).map((v) => h * v));
  let w = [3, 3];
  for (const want of [[1.5, 2.25], [0.75, 1.6875], [0.375, 1.265625]]) { w = step(w, 0.25, ([x, y]) => [2 * x, y]); same(w, want); }
  const walk = (x, h, n) => Array.from({ length: n }, () => (x = x - h * 2 * x));
  same(hand('q1-optimization', 2), walk(8, 0.25, 3)); same(walk(2, 1, 2), [-2, 2]); same(walk(3, 1.5, 3), [-6, 12, -24]);
  const fig = topicOf('q1-optimization').sections[2].core.find((b) => b.t === 'fig').interactive;
  same([2 / Math.max(fig.A[0][0], fig.A[1][1])], [1]);
  answers({ 'la-d': 3 * 2 ** 2, 'la-q1': 1 + 4 * 0.1, 'gr-d': norm([3, 4]), 'gr-q1': norm([8, 6]), 'gd-d': 8, 'gd-q1': 0 - 0.1 * 2 * (0 - 3) });
  near(Math.sqrt(50), 7 + 1 / 14, 0.001); near(5 - 0.1 * 2 * 5, 4);
  // past questions
  same(grad(([x, y]) => y * Math.exp(x * y), [0, 1]).map(Math.round), [1, 1]);
  same(walk(1, 0.25, 3), [0.5, 0.25, 0.125]);
  about('640653577682', dot(grad(([x, y, z]) => x * (x * x - y * y) - z, [1, -1, 0]), [2 / 7, -3 / 7, 6 / 7]));
  about('640653669186', dot([-1, 5], [-1, 2]) / Math.sqrt(5));
  about('640653827361', norm(grad(([x, y]) => x * x * y + 3 * x * y * y, [1, 2])));
  about('640653995431', 1 + 0.5);
  about('6406531104754', norm(grad(([x, y, z]) => Math.sin(x * y) + Math.exp(y * z) + x * z * z, [1, 0, 2])));
  about('6406531298192', Math.log(5) + 0.4 * 0.02 + 0.8 * 0.01);
  about('6406531527600', 1);
  about('6406531951391', 1 - slope((x) => (1 + 2 * x) ** -5, 0));
  about('6406531951392', dot(grad(([x, y, z]) => x * x * y - y * z ** 3 + z, [1, -2, 0]), [-2 / 3, -1 / 3, 2 / 3]));
  near(2 + 0.1 / 32, 2.003125); near(Math.PI / 2 * 0.1, 0.157, 0.001); near(22 / 5, dot([2, 4], [3, 4]) / 5);
});
