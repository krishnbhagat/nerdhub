#!/usr/bin/env python3
"""Recompute every number on the cheat sheet cards from first principles, then check the card text says the same.
Needs numpy. Usage: python3 tests/cheat_verify.py"""
import itertools, json, math, pathlib, re, sys

import numpy as np

SRC_DIR = pathlib.Path(__file__).resolve().parent.parent
SRC = (SRC_DIR / "js" / "cheat-data.js").read_text(encoding="utf-8")
bad, n = [], 0

def card(i):
    a = SRC.index("id: '%s'" % i)
    ends = [e for e in (SRC.find("{ id: '", a + 10), SRC.find("\n/* ----", a)) if e > 0]
    return SRC[a:min(ends)] if ends else SRC[a:]

def check(i, computed, expected, *shown):
    global n
    n += 1
    if not math.isclose(computed, expected, abs_tol=5e-4):
        bad.append("%s: computed %r, expected %r" % (i, computed, expected))
    for s in shown:
        if s not in card(i):
            bad.append("%s: card does not show %r" % (i, s))

def gauss(x, mu, var):
    return math.exp(-(x - mu) ** 2 / (2 * var)) / math.sqrt(2 * math.pi * var)

def product(ps, x):
    return math.prod(p if v else 1 - p for p, v in zip(ps, x))

# --- naive Bayes ---
X, y = [[1, 0, 1, 1], [0, 0, 1, 0]], [1, 0, 1, 1]
cols = [i for i, v in enumerate(y) if v == 1]
check("nb-mle", sum(y) / len(y), 0.75, "3/4")
check("nb-mle", sum(X[1][i] for i in cols) / len(cols), 1 / 3, "1/3")

# free parameters, counted cell by cell: a table of K * 2^d probabilities with one constraint
K, d = 3, 5
check("nb-count", K * len(list(itertools.product([0, 1], repeat=d))) - 1, 95, "$=95$")
check("nb-count", (K - 1) + K * d, 17, "$=17$")

s1 = 0.6 * product([0.5, 0.2], [1, 0]); s0 = 0.4 * product([0.1, 0.7], [1, 0])
check("nb-pred", s1, 0.24, "=0.24")
check("nb-pred", s0, 0.012, "=0.012")
check("nb-pred", s1 / (s1 + s0), 0.952, "0.952")

# weighted uniform densities: class 1 on [0,4], class 0 on [3,5]; error by fine numerical integration
u = lambda x, a, b: 1 / (b - a) if a <= x <= b else 0.0
h = 1e-4
err = sum(min(0.5 * u((i + .5) * h, 0, 4), 0.5 * u((i + .5) * h, 3, 5)) * h for i in range(int(5 / h)))
check("nb-dens", err, 0.125, "=0.125")
check("nb-dens", 0.5 * u(3.5, 0, 4), 0.125, "$0.125$")
check("nb-dens", 0.5 * u(3.5, 3, 5), 0.25, "$0.25$", "predict $0$")
p = 2 / 3
check("nb-dens", p * u(3.5, 0, 4), (1 - p) * u(3.5, 3, 5), "p=2/3")

check("nb-assume", product([0.8, 0.3], [1, 0]), 0.56, "=0.56")

check("nb-gauss", gauss(1.5, 0, 1), 0.130, r"\approx0.130")
check("nb-gauss", gauss(1.5, 3, 4), 0.151, r"\approx0.151")
v = [2, 4, 6]; mu = sum(v) / 3
check("nb-gauss", mu, 4, "mu=4")
check("nb-gauss", sum((x - mu) ** 2 for x in v) / 3, 8 / 3, "8/3", "2.67")

check("nb-smooth", (0 + 1) / (3 + 2), 0.2, "$0.2$")
check("nb-post", 0.02 / (0.02 + 0.06), 0.25, "=0.25$", "=0.08$")
check("nb-gen", 0.2 / (0.2 + 0.3), 0.4, "=0.4$")

# --- linear regression ---
x, y = np.array([1., 2, 3]), np.array([2., 3, 5])
fit = lambda A, b: np.linalg.lstsq(A, b, rcond=None)[0]
sse = lambda A, b: float(((A @ fit(A, b) - b) ** 2).sum())
A0, A1 = x[:, None], np.c_[np.ones(3), x]
check("lr-model", sse(A0, y), 0.214, r"\approx0.214")
check("lr-model", sse(A1, y), 0.167, r"\approx0.167")
check("lr-solve", fit(A0, y)[0], 23 / 14, "23/14", r"\sum xy=23", r"\sum x^2=14")
check("lr-solve", fit(A1, y)[1], 1.5, "w_1=1.5")
check("lr-solve", fit(A1, y)[0], 1 / 3, "w_0=1/3")
check("lr-change", fit(A0, 2 * y)[0], 3.286, r"\approx3.29")
check("lr-change", fit(2 * A0, y)[0], 0.821, r"\approx0.82")
check("lr-change", fit(np.vstack([A0, A0]), np.r_[y, y])[0], 23 / 14, "duplicate every point")
check("lr-mle", 4 / 2 * math.log(2 * math.pi), 3.68 - 0.004, r"\approx3.68")
check("lr-mle", 4 / 2 * math.log10(2 * math.pi), 1.596, r"\approx1.60")
# the log-link estimate, against a brute-force search
lx, ly = np.array([1., 2., 5.]), np.array([0.3, 1.9, 2.2])
grid = np.linspace(0.05, 10, 200001)
best = grid[np.argmin([((ly - np.log(g * lx)) ** 2).sum() for g in grid[::20]]) * 20]
check("lr-mle", math.exp(np.mean(ly - np.log(lx))) - best, 0.0, "log x_i")
gx, gy = np.array([1., 2]), np.array([2., 4]); w = 0.0; path = [w]
for _ in range(2):
    w -= 0.05 * float(2 * gx @ gx * w - 2 * gx @ gy); path.append(w)
check("lr-gd", path[1], 1, r"0\to1\to1.5")
check("lr-gd", path[2], 1.5, "10w-20")
check("lr-gd", 5 * path[2], 7.5, "is $7.5$")
F = np.array([[1., 0], [0, 1], [1, 1]])
check("lr-geom", sse(F, np.array([1., 2, 3])), 0, "f_1+2f_2")
check("lr-geom", sse(F, np.array([1., 1, -1])), 3, r"\|y\|^2=3")
check("lr-geom", float(np.abs(fit(F, np.array([1., 1, -1]))).sum()), 0, "w^*=0")
slope = (25 - 35) / (30 - 10)
check("lr-line", slope, -0.5, r"\hat\beta_1=-0.5")
check("lr-line", 35 - slope * 10, 40, r"\hat\beta_0=40")

# --- ridge, lasso, MAP ---
X, t, lam = np.array([[1., 2], [0, 1]]), np.array([1., 3]), 1.0
w = np.linalg.solve(X @ X.T + lam * np.eye(2), X @ t)
check("rl-solve", w[0], 1, r"(1,\,0.5)")
check("rl-solve", w[1], 0.5, "(7,3)", r"6&2\\2&2")
x, t = np.array([1., 2, 3]), np.array([2., 4, 6])
wr = x @ t / (x @ x + 14)
check("rl-shrink", wr, 1, r"\hat w_R=1")
check("rl-shrink", wr / (x @ t / (x @ x)), 0.5, "ratio $0.5$", r"\sum x^2=14")
cand = [((1, 1), 4), ((2, 0), 1), ((1, .5), 3)]
pick = min((e, c) for c, e in cand if np.dot(c, c) <= 2)[1]
check("rl-constr", pick[1], 0.5, "Choose $(1,0.5)$", "$1.25$")
lx, ly = np.array([1., 2]), np.array([2., 4]); grid = np.linspace(-1, 3, 400001)
for lam, want, show in [(10, 1, r"\hat w=1"), (20, 0, r"\hat w=0")]:
    loss = ((np.outer(grid, lx) - ly) ** 2).sum(1) + lam * np.abs(grid)
    check("rl-lasso", float(grid[loss.argmin()]), want, show)
check("rl-lasso", float(2 * lx @ ly), 20, "s=20", r"\sum x^2=5")
check("rl-map", 4 / 2, 2, r"\lambda=2$")
check("rl-facts", 100 / 101, 0.9901, r"99\%")
check("rl-facts", 10 / 11, 0.9091, r"91\%")

# the diagram: the large oval must first touch the diamond at its top corner, and the circle away from the axis
th = math.radians(-20); rot = np.array([[math.cos(th), -math.sin(th)], [math.sin(th), math.cos(th)]])
def first_touch(pts, c, rx, ry):
    q = (pts - c) @ rot
    level = np.hypot(q[:, 0] / rx, q[:, 1] / ry)
    return float(level.min()), pts[level.argmin()]
steps = np.linspace(0, 1, 4001)[:, None]
V = np.array([[70, 62], [108, 100], [70, 138], [32, 100]], float)
level, pt = first_touch(np.vstack([V[i] + (V[(i + 1) % 4] - V[i]) * steps for i in range(4)]), np.array([104, 40]), 42.6, 24.1)
n += 2
if abs(level - 1) > 0.01 or np.abs(pt - V[0]).sum() > 0.5:
    bad.append("lasso oval: level %.3f at %s, wanted a first touch at the corner" % (level, pt))
ang = np.linspace(0, 2 * math.pi, 20001)
level, pt = first_touch(np.c_[230 + 36 * np.cos(ang), 100 + 36 * np.sin(ang)], np.array([278, 46]), 39.7, 26.4)
if abs(level - 1) > 0.01 or np.abs(pt - [249.1, 69.5]).sum() > 0.5 or abs(pt[0] - 230) < 8:
    bad.append("ridge oval: level %.3f at %s, wanted a first touch off the axis" % (level, pt))

# --- decision trees ---
def H(p):
    return 0.0 if p in (0, 1) else float(-(p * np.log2(p) + (1 - p) * np.log2(1 - p)))
check("dt-entropy", H(2 / 8), 0.811, r"\approx0.811")
for p, e in [(0.5, 1), (0.6, 0.971), (0.7, 0.881), (0.8, 0.722), (0.9, 0.469)]:
    check("dt-entropy", H(p), e, "$%g$" % p, "$%g$" % e)
check("dt-ig", H(2 / 6), 0.918, "0.918")
check("dt-ig", H(.5) - (2 / 8 * H(1) + 6 / 8 * H(2 / 6)), 0.311, r"\approx0.311")
def tree(x1, x2):
    return 1 if x1 <= 1.5 else (1 if x2 <= 0 else -1)
check("dt-structure", tree(2, 2), -1, "Prediction: $-$")
check("dt-count", 4 - 1, 3, "$3$ questions")
check("dt-count", 2 * 3, 6, "depth $6$")

# --- legacy: separability, logistic, softmax, SVM ---
for pt, sc, shown in [((1, 2), 3, "3,\\ 0,\\ -1"), ((1, -1), 0, "(1,-1)"), ((-2, 1), -1, "(-2,1)")]:
    check("lg-sep", float(np.dot((1, 1), pt)), sc, shown)
sig = lambda z: float(1 / (1 + np.exp(-z)))
p1 = sig(np.dot((1, -1), (2, 1)))
check("lg-logi", p1, 0.731, r"\approx0.731")
check("lg-logi", -math.log(p1), 0.313, "$0.313$")
check("lg-logi", -math.log(1 - p1), 1.313, "$1.313$")
sm = np.exp([2, 1, 0]) / np.exp([2, 1, 0]).sum()
for got, want in zip(sm, (0.665, 0.245, 0.090)):
    check("lg-soft", float(got), want, "%.3f" % want)
slack = [max(0, 1 - 1 * sc) for sc in (1, 0, -1)]
check("lg-slack", slack[0] * 100 + slack[1] * 10 + slack[2], 12, r"0,\ 1,\ 2")
# every labelling a line can produce on the XOR points: accuracies seen
pts = np.array([[1, 1], [3, 3], [3, 1], [1, 3]], float); lab = np.array([1, 1, -1, -1])
rng = np.random.default_rng(0); acc = set()
for w1, w2, b in rng.uniform(-10, 10, (40000, 3)):
    acc.add(float((np.sign(pts @ (w1, w2) + b) == lab).mean()))
n += 1
if acc != {0.25, 0.5, 0.75}:
    bad.append("XOR accuracies for a line: %s" % sorted(acc))
w_, b_ = np.linalg.solve([[1, 1], [3, 1]], [-1, 1])
check("lg-hard", w_, 1, "w=1")
check("lg-hard", b_, -2, "b=-2")
check("lg-hard", 2 / abs(w_), 2, "margin $2$", "x=2")

# --- cross-validation ---
px, py = np.array([1., 2, 4]), np.array([2., 3, 4])
w1, w0 = np.polyfit(px, py, 1)
check("cv-loo", float(w1), 9 / 14, "w_1=9/14")
check("cv-loo", float(w0), 1.5, "w_0=1.5")
check("cv-loo", float(w0 + 3 * w1), 3.43 - 0.0014, r"\approx3.43")
check("cv-loo", float((w0 + 3 * w1 - 5) ** 2), 2.469, r"\approx2.47")
check("cv-pick", 6 * 5, 30, "$30$ models")
check("cv-pick", 600 * 4 / 5, 480, "$480$ points")
xor, lab = np.array([[0, 0], [1, 1], [0, 1], [1, 0]], float), np.array([1, 1, -1, -1])
best = max(float((np.where(xor @ (a, b) + c > 0, 1, -1) == lab).mean()) for a, b, c in np.random.default_rng(1).uniform(-5, 5, (40000, 3)))
check("cv-zero", best, 0.75, "at most $3/4$")

# --- k-nearest neighbours ---
tr, val = np.array([[1, 1], [2, 0], [0, 3], [3, 3]], float), np.array([2., 4, 9, 1])
d2 = ((tr - (1, 0)) ** 2).sum(1)
check("kn-predict", float((d2 == [1, 1, 10, 13]).all()), 1, "d^2=1,1,10,13")
check("kn-predict", float(val[np.argsort(d2)[:3]].mean()), 5, r"\hat y=5")
# the picture: exactly three points inside the circle, two of them labelled -1
inside = [(lab, math.dist((160, 80), p) < 60) for p, lab in [((190, 80), 1), ((130, 50), -1), ((160, 125), -1), ((262, 42), 1), ((52, 124), 1)]]
n += 1
if sorted(l for l, i in inside if i) != [-1, -1, 1]:
    bad.append("k-NN picture: wrong points inside the circle %s" % inside)
xs, ys = np.array([1., 2, 3, 6, 7]), np.array([1, 1, -1, -1, -1])
pred = []
for i in range(5):
    rest = np.delete(np.arange(5), i)
    near = rest[np.argsort(np.abs(xs[rest] - xs[i]), kind="stable")[:3]]
    pred.append(int(np.sign(ys[near].sum())))
    gap = np.sort(np.abs(xs[rest] - xs[i]))
    if gap[2] == gap[3]:
        bad.append("k-NN example has a tie at the third neighbour for x=%g" % xs[i])
check("kn-loo", float(pred == [-1, -1, 1, -1, -1]), 1, "$-,-,+,-,-$")
check("kn-loo", float((np.array(pred) != ys).mean()), 0.6, "$=0.6$", "$3$ wrong")

# --- kernel regression ---
k = lambda a, b: float((np.dot(a, b) + 1) ** 2)
check("kr-pred", k((1, 0), (1, 1)), 4, "k_1=(1+1)^2=4")
check("kr-pred", k((0, 2), (1, 1)), 9, "k_2=(2+1)^2=9")
check("kr-pred", 2 * k((1, 0), (1, 1)) + k((0, 2), (1, 1)), 17, "=17$")
K = np.array([[k(a, b) for b in ((1, 0), (0, 1))] for a in ((1, 0), (0, 1))])
check("kr-mat", float((K == [[4, 1], [1, 4]]).all()), 1, r"4&1\\1&4")
alpha = np.linalg.solve(K, [6, 9])
check("kr-mat", float(alpha[0]), 1, r"(1,\,2)")
check("kr-mat", float(alpha[1]), 2, "y=(6,9)")
mono = [e for e in itertools.product(range(3), repeat=2) if sum(e) <= 2]
check("kr-idea", len(mono), 6, "$6$ dimensions")
check("kr-idea", math.comb(4, 2), 6, r"\binom{4}{2}")

# --- every lookup row leads to a card, and each topic's cards add up to its past-question marks ---
MARKS = {"linear-regression": 69, "ridge-lasso-map": 62.5, "kernel-regression": 30.5, "knn": 38,
         "decision-trees": 60.5, "naive-bayes": 94.5, "cross-validation": 42, "legacy": 49}
ids = re.findall(r"\{ id: '([a-z0-9-]+)'", SRC)
targets = re.findall(r"'([a-z]{2}-[a-z]+)'\]", SRC)
n += 3
if len(ids) != 44 or len(set(ids)) != 44:
    bad.append("expected 44 cards with unique ids, found %d" % len(set(ids)))
if set(targets) - set(ids):
    bad.append("lookup rows point at missing cards: %s" % sorted(set(targets) - set(ids)))
if set(ids) - set(targets):
    bad.append("cards no lookup row reaches: %s" % sorted(set(ids) - set(targets)))
for topic, total in MARKS.items():
    src = (SRC_DIR / "topics" / (topic + ".js")).read_text(encoding="utf-8")
    # the public file comes first, with no questions; the pack's list follows it
    questions = re.search(r'\]\.pyqs\s*=\s*', src)
    real = sum(p["marks"] for p in json.JSONDecoder().raw_decode(src[questions.end():])[0])
    check_total = float(real)
    n += 1
    if abs(check_total - total) > 1e-9:
        bad.append("%s: the past questions now total %g marks, the cards were written for %g" % (topic, check_total, total))

print("%d checks, %d failed" % (n, len(bad)))
for b in bad:
    print("  " + b)
sys.exit(1 if bad else 0)
