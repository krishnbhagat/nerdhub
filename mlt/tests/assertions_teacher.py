#!/usr/bin/env python3
"""Checks for the Teacher mode boards (js/data/boards.js): one slide per part of each topic's class, the slide shape,
and a recomputation (NumPy) of every number and identity the slides state. Each check first asserts that the text it
recomputes is still on the slide, so board and proof stay in step. Needs node (to read the data files) and numpy.
Usage: python3 tests/assertions_teacher.py"""
import itertools, json, os, re, subprocess, sys
import numpy as np

ROOT = os.path.dirname(os.path.dirname(os.path.abspath(__file__)))
JS = r"""
global.window = {}; const fs = require('fs'), root = process.argv[1];
for (const f of fs.readdirSync(root + '/topics')) eval(fs.readFileSync(root + '/topics/' + f, 'utf8'));
eval(fs.readFileSync(root + '/js/data/boards.js', 'utf8'));
const parts = {}; for (const id in window.TOPICS) parts[id] = (window.TOPICS[id].teacher || {parts: []}).parts.map(p => p.t);
console.log(JSON.stringify({boards: window.BOARDS, parts}));
"""
D = json.loads(subprocess.run(["node", "-e", JS, ROOT], check=True, capture_output=True, text=True).stdout)
B, PARTS = D["boards"], D["parts"]
CHECKS = []


def check(fn):
    CHECKS.append(fn)
    return fn


def says(topic, n, *texts):
    """Slide n (from 1) of a topic states each of these exact strings."""
    s = B[topic][n - 1]
    blob = "\n".join([s["plain"], *s["chain"], *s["vs"], *[c for r in s["rows"] for c in r], s["rule"], s["cue"], s["trap"]])
    for t in texts:
        assert t in blob, "%s slide %d no longer says %r" % (topic, n, t)


def close(a, b, tol=1e-9):
    assert np.allclose(a, b, atol=tol, rtol=0), "%r != %r" % (a, b)


@check
def shape():
    assert set(B) == set(PARTS), "topics differ: %s" % (set(B) ^ set(PARTS))
    for t, slides in B.items():
        assert len(slides) == len(PARTS[t]) > 0, "%s: %d slides for %d parts" % (t, len(slides), len(PARTS[t]))
        for i, s in enumerate(slides, 1):
            where = "%s %d" % (t, i)
            assert all(s[k].strip() for k in ("plain", "rule", "cue", "trap")), where
            assert 3 <= len(s["chain"]) <= 4, where + ": chain length"
            for line in s["chain"]:
                words = re.sub(r"\$[^$]*\$", " M ", line).replace("→", " ").replace("⟂", " ").split()
                assert len(words) <= 12, "%s: %d words in %r" % (where, len(words), line)
            assert len(s["vs"]) == 2 and 2 <= len(s["rows"]) <= 3 and all(len(r) == 3 and all(r) for r in s["rows"]), where + ": contrast"
            for text in [s["plain"], s["rule"], s["cue"], s["trap"], *s["chain"], *s["vs"], *[c for r in s["rows"] for c in r]]:
                assert text.count("$") % 2 == 0, "%s: unbalanced maths %r" % (where, text)


@check
def contrasts_named():
    have = {tuple(re.sub(r"\s*\(.*?\)", "", v) for v in s["vs"]) for slides in B.values() for s in slides}
    for pair in [("Ridge", "Lasso"), ("MLE", "MAP"), ("Generative", "Discriminative"), ("Hard margin", "Soft margin")]:
        assert pair in have, "missing contrast %s vs %s" % pair


X = np.array([1.0, 2, 3]); Y = np.array([2.0, 3, 5])
SSE = lambda w: float(((w * X - Y) ** 2).sum())


@check
def lr_through_origin():
    w = (X @ Y) / (X @ X)
    close([X @ Y, X @ X, w], [23, 14, 23 / 14]); says("linear-regression", 1, r"\sum x_iy_i=23", r"\sum x_i^2=14", "w^*=23/14")
    grid = np.linspace(w - 1, w + 1, 2001); assert SSE(w) <= min(map(SSE, grid)) + 1e-12
    cube = lambda v: ((v * X - Y) ** 3).sum(); assert cube(-1e3) < cube(-1e2) < cube(-10)


@check
def lr_intercept():
    A = np.c_[np.ones(3), X]; w0, w1 = np.linalg.lstsq(A, Y, rcond=None)[0]; res = Y - A @ [w0, w1]
    close([X.mean(), Y.mean(), ((X - 2) * (Y - Y.mean())).sum(), ((X - 2) ** 2).sum(), w1, w0], [2, 10 / 3, 3, 2, 1.5, 1 / 3])
    close(res, [1 / 6, -1 / 3, 1 / 6]); close(res.sum(), 0); assert abs((Y - 23 / 14 * X).sum()) > 0.1
    says("linear-regression", 2, r"\bar y=10/3", "w_1=1.5", "w_0=\\bar y-w_1\\bar x=1/3", r"\tfrac16,-\tfrac13,\tfrac16")


@check
def lr_normal_equations_and_models():
    rng = np.random.default_rng(0); M = rng.normal(size=(2, 5)); y = rng.normal(size=5)
    w = np.linalg.solve(M @ M.T, M @ y); close(M @ (M.T @ w - y), 0)
    inside = M.T @ [1.0, -2.0]; close(M.T @ np.linalg.solve(M @ M.T, M @ inside), inside)
    across = y - M.T @ w; close(M.T @ np.linalg.solve(M @ M.T, M @ across), 0)
    sse = lambda F: float(((F @ np.linalg.lstsq(F, y, rcond=None)[0] - y) ** 2).sum())
    assert sse(np.c_[M.T, np.ones(5)]) <= sse(M.T) + 1e-12
    ridge = np.linalg.solve(M @ M.T + np.eye(2), M @ y); assert ((M.T @ ridge - y) ** 2).sum() >= sse(M.T)


@check
def lr_gradient_descent():
    g = lambda w: 2 * (X @ X) * w - 2 * (X @ Y)
    w1 = 0 - 0.01 * g(0); w2 = w1 - 0.01 * g(w1)
    close([g(0), w1, g(w1), w2], [-46, 0.46, -33.12, 0.7912]); says("linear-regression", 5, "28w-46", "w=0.46", "-33.12", "w=0.7912", r"0<\eta<1/\sum x_i^2")
    for eta, ok in [(0.99 / 14, True), (1.01 / 14, False)]:
        w = 0.0
        for _ in range(2000):
            w -= eta * g(w)
            if abs(w) > 1e9: break
        assert (abs(w - 23 / 14) < 1e-6) == ok, "learning rate %s" % eta


@check
def lr_likelihood():
    # "our fit" is the line through the origin
    close(round(SSE(23 / 14), 3), 0.214); close(round(1.5 * np.log(2 * np.pi) + SSE(23 / 14) / 2, 2), 2.86)
    says("linear-regression", 6, r"\approx0.214", r"\approx2.86")


@check
def ridge_one_and_matrix():
    w = lambda lam: (X @ Y) / (X @ X + lam)
    close([w(14), w(14) / w(0)], [23 / 28, 0.5]); says("ridge-lasso-map", 1, r"w_R=23/28", "23/14")
    assert SSE(w(0)) < SSE(w(1)) < SSE(w(100)) < SSE(0) + 1e-9 and w(1e12) < 1e-9
    M = np.array([[1.0, 0, 1], [0, 1, 1]]); y = np.array([1.0, 2, 3])
    close(M @ M.T + np.eye(2), [[3, 1], [1, 3]]); close(M @ y, [4, 5]); close(np.linalg.solve(M @ M.T + np.eye(2), M @ y), [0.875, 1.375])
    assert (M.T @ M).shape == (3, 3)
    says("ridge-lasso-map", 2, r"3&1\\1&3", "Xy=(4,5)", r"(0.875,\,1.375)")


@check
def lasso_and_map():
    for lam, want in [(18, 1.0), (46, 0.0)]:
        grid = np.linspace(-1, 3, 400001); loss = ((np.outer(grid, X) - Y) ** 2).sum(1) + lam * np.abs(grid)
        close(grid[loss.argmin()], want, 1e-4)
        close(max(X @ Y - lam / 2, 0) / (X @ X), want)
    says("ridge-lasso-map", 4, r"(23-9)/14=1", r"\lambda=46", "w_L=0")
    close(4 / 2, 2); says("ridge-lasso-map", 5, r"\sigma^2=4", r"\gamma^2=2", r"\lambda=2", r"2\sigma^2/b")
    # the minimiser of the negative log posterior is the ridge weight with lambda = sigma^2 / gamma^2
    s2, g2 = 4.0, 2.0; grid = np.linspace(0, 3, 300001)
    post = ((np.outer(grid, X) - Y) ** 2).sum(1) / (2 * s2) + grid ** 2 / (2 * g2)
    close(grid[post.argmin()], (X @ Y) / (X @ X + s2 / g2), 1e-4)
    b = 0.5; post = ((np.outer(grid, X) - Y) ** 2).sum(1) / (2 * s2) + np.abs(grid) / b
    las = ((np.outer(grid, X) - Y) ** 2).sum(1) + (2 * s2 / b) * np.abs(grid); close(grid[post.argmin()], grid[las.argmin()])


@check
def ridge_mse_identity():
    M = np.array([[1.0, 0.2, -0.5, 1.4], [0.1, 0.9, 0.3, -0.2]]); G = M @ M.T
    close(np.trace(np.linalg.inv(G)), (1 / np.linalg.eigvalsh(G)).sum())
    w = np.array([1.0, -1]); s2 = 1.0
    def mse(lam):
        R = np.linalg.inv(G + lam * np.eye(2))
        return float(((R @ G @ w - w) ** 2).sum() + s2 * np.trace(R @ G @ R))
    assert min(mse(l) for l in np.linspace(0.01, 1, 100)) < mse(0) and mse(1e6) > mse(0)


@check
def kernels():
    k = lambda a, b, p=2: (1 + np.dot(a, b)) ** p
    close([np.dot([1, 2], [3, 1]), k([1, 2], [3, 1])], [5, 36]); says("kernel-regression", 1, "x^Tx'=5", "k=(1+5)^2=36", "1+5^2=26")
    P = [[1, 0], [0, 1]]; K = np.array([[k(a, b) for b in P] for a in P], float)
    close(K, [[4, 1], [1, 4]]); assert (np.linalg.eigvalsh(K) >= 0).all()
    al = np.linalg.solve(K, [5, 10]); close(al, [2 / 3, 7 / 3])
    close([k([1, 1], x) for x in P], [4, 4]); close(sum(a * k(x, [1, 1]) for a, x in zip(al, P)), 12)
    close([k([0, 0], x, 3) for x in P], [1, 1])
    says("kernel-regression", 2, r"4&1\\1&4"); says("kernel-regression", 3, r"(2/3,\;7/3)"); says("kernel-regression", 4, r"=12")


@check
def neighbours():
    pts = {"A": (1, 1, "+"), "B": (2, 3, "-"), "C": (4, 2, "-"), "D": (0, 2, "+"), "E": (3, 0, "+")}
    d = {n: (x - 2) ** 2 + (y - 1) ** 2 for n, (x, y, _) in pts.items()}
    assert d == {"A": 1, "B": 4, "C": 5, "D": 5, "E": 2} and sorted(d, key=d.get)[:3] == ["A", "E", "B"]
    says("knn", 1, "A $1$, E $2$, B $4$; C, D $5$", "A, E, B")
    close([np.hypot(3, 4), 3 + 4], [5, 7]); close(np.mean([3, 6, 9]), 6); says("knn", 4, "$3,6,9$ → $6$")
    xs, ys = [1, 2, 4, 7, 8], "AABBB"
    wrong = [xs[i] for i in range(5) if ys[min((j for j in range(5) if j != i), key=lambda j: abs(xs[j] - xs[i]))] != ys[i]]
    assert wrong == [4], wrong
    assert all(ys[min(range(5), key=lambda j: abs(xs[j] - x))] == y for x, y in zip(xs, ys))
    says("knn", 5, "1/5=0.2", "Leave out $4$")


H = lambda p: 0.0 if p in (0, 1) else float(-p * np.log2(p) - (1 - p) * np.log2(1 - p))


@check
def trees():
    close([round(H(.25), 3), round(H(.1), 2), round(H(.25), 2), round(H(1 / 3), 2), H(.5)], [0.811, 0.47, 0.81, 0.92, 1])
    says("decision-trees", 2, "H(0.25)=0.811", r"0.1\to0.47", r"\tfrac13\to0.92")
    close([round(H(1 / 6), 3), round(H(.5) - 0.6 * H(1 / 6), 3)], [0.650, 0.610]); says("decision-trees", 3, "H=0.650", "=0.610")
    close([(1 + 3) / 2, (3 + 8) / 2], [2, 5.5])
    xor = [((a, b), a ^ b) for a in (0, 1) for b in (0, 1)]
    for f in (0, 1):  # one cut on XOR gains nothing
        for side in (0, 1): close(np.mean([y for x, y in xor if x[f] == side]), 0.5)


@check
def bayes():
    close(0.06 / (0.06 + 0.02), 0.75); says("naive-bayes", 2, "0.75", "0.08")
    naive = lambda K, d: K - 1 + K * d; full = lambda K, d: K - 1 + K * (2 ** d - 1)
    assert (naive(3, 4), full(3, 4)) == (14, 47) and all(naive(2, d) == 2 * d + 1 for d in range(1, 9))
    says("naive-bayes", 3, "$14$; full $47$")
    spam = 0.4 * (3 / 4) * (1 - 1 / 4); ham = 0.6 * (1 / 6) * (1 - 3 / 6)
    close([spam, ham, round(spam / (spam + ham), 3)], [0.225, 0.05, 0.818]); says("naive-bayes", 4, "=0.225", "=0.05", r"\approx0.818")
    close((0 + 1) / (4 + 2), 1 / 6); says("naive-bayes", 5, "1/6")
    f = lambda x, v: np.exp(-x * x / (2 * v)) / np.sqrt(2 * np.pi * v)
    close([round(f(.5, 1), 3), round(f(.5, 9), 3), round(f(3, 9), 3), round(f(3, 1), 3)], [0.352, 0.131, 0.081, 0.004])
    assert f(0, 0.01) > 1
    says("naive-bayes", 6, "$0.352$ beats $0.131$", "$0.081$ beats $0.004$")


@check
def validation():
    assert 600 // 5 == 120 and 600 - 120 == 480 and 4 * 5 == 20
    says("cross-validation", 2, "fold $120$", "$480$", "$20$ models")
    pts = [(0, 1), (1, 3), (2, 4)]; errs, preds = [], []
    for i, (x, y) in enumerate(pts):
        rest = pts[:i] + pts[i + 1:]; m, c = np.polyfit(*zip(*rest), 1); preds.append(m * x + c); errs.append((y - m * x - c) ** 2)
    close(preds, [2, 2.5, 5]); close(errs, [1, 0.25, 1]); close(np.mean(errs), 0.75)
    m, c = np.polyfit(*zip(*pts), 1); close(np.mean([(y - m * x - c) ** 2 for x, y in pts]), 1 / 18)
    says("cross-validation", 3, "$1/18$", "$0.75$")


@check
def legacy():
    sig = lambda z: 1 / (1 + np.exp(-z)); z = np.dot([2, -1], [2, 1]) - 1
    close(z, 2); close([round(sig(z), 3), round(-np.log(sig(z)), 3), round(-np.log(1 - sig(z)), 3)], [0.881, 0.127, 2.127])
    says("legacy", 2, "z=2", r"\approx0.881", "$0.127$", "$2.127$")
    e = np.exp([2.0, 1, 0]); close(round(e.sum(), 3), 11.107); close(np.round(e / e.sum(), 3), [0.665, 0.245, 0.090])
    says("legacy", 3, "11.107", r"0.665,\;0.245,\;0.090")
    close(2 / np.linalg.norm([3, 4]), 0.4); says("legacy", 4, "2/5=0.4")
    xi = lambda m: max(0, 1 - m); close([xi(0.4), xi(0), xi(1)], [0.6, 1, 0]); says("legacy", 5, r"\xi=0.6", r"\xi=1")
    # XOR: no line separates it (a coarse search over weights finds none)
    pts = [((0, 0), 0), ((0, 1), 1), ((1, 0), 1), ((1, 1), 0)]; g = np.linspace(-2, 2, 17)
    assert not any(all((a * x + b * y + c >= 0) == bool(l) for (x, y), l in pts) for a, b, c in itertools.product(g, g, g))


def main():
    bad = 0
    for i, fn in enumerate(CHECKS, 1):
        try:
            fn(); print("ok   Tteacher-%02d %s" % (i, fn.__name__))
        except Exception as e:  # noqa: BLE001
            bad += 1; print("FAIL Tteacher-%02d %s: %s" % (i, fn.__name__, e))
    print("%d slides, %d checks, %d failed" % (sum(map(len, B.values())), len(CHECKS), bad))
    sys.exit(1 if bad else 0)


if __name__ == "__main__":
    main()
