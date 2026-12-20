#!/usr/bin/env python3
"""Checks the shipped js/viz-data.js. It reads what the browser reads and recomputes every frame by a second route
(brute force, closed forms, plain Python arithmetic) instead of reusing viz_frames.py's formulas.

    python3 tests/viz_verify.py
"""
import json
import math
import pathlib
import re
import sys
from collections import Counter
from fractions import Fraction

import numpy as np

ROOT = pathlib.Path(__file__).resolve().parent.parent
sys.dont_write_bytecode = True
sys.path.insert(0, str(ROOT / "tests"))
import viz_frames  # noqa: E402  (only used to prove the shipped file is up to date)

SRC = (ROOT / "js" / "viz-data.js").read_text(encoding="utf-8")
DATA = json.loads(SRC[SRC.index("=[") + 1:SRC.rindex(";")])
V = {s["id"]: s for s in DATA}
passed, failed = Counter(), []
current = "general"


def ok(cond, what):
    if cond:
        passed[current] += 1
    else:
        failed.append(f"{current}: {what}")


def close(a, b, what, tol=2e-5):
    a, b = np.asarray(a, float), np.asarray(b, float)
    ok(a.shape == b.shape and np.allclose(a, b, atol=tol, rtol=0), f"{what}: shipped {a.tolist()} recomputed {b.tolist()}")


def els(fr, id):
    return [e for e in fr["el"] if e.get("id") == id]


def el(fr, id):
    found = els(fr, id)
    ok(len(found) == 1, f"element {id} present once")
    return found[0]["p"]


def nums(s):
    return [float(x) for x in re.findall(r"-?\d+(?:\.\d+)?", str(s).replace("−", "-"))]


def shown(s, value, what):
    """The printed text must be the value rounded to the number of decimals printed."""
    txt = str(s).replace("−", "-")
    m = re.search(r"-?\d+(?:\.(\d+))?", txt)
    if not m:
        ok(False, f"{what}: no number in {s!r}")
        return
    dec = len(m.group(1) or "")
    # trailing zeros are stripped when printing, so compare at the shown precision or finer
    ok(abs(float(m.group(0)) - value) <= 0.5 * 10 ** -max(dec, 1 if dec else 0) + 1e-9 if dec else abs(float(m.group(0)) - value) <= 0.005 + 1e-9,
       f"{what}: shows {s!r}, value {value}")


def tel(fr, i):
    return fr["tel"][i][1]


def cell(fr, key):
    hit = [m for m in fr["math"] if m[0] == key]
    ok(len(hit) == 1, f"cell {key!r} present once")
    return hit[0] if hit else [key, "", None]


def seg_on_curve(fr, id, fn, what):
    p = el(fr, id)
    close([b for _, b in p], [fn(a) for a, _ in p], what, tol=3e-5)


# ---------------------------------------------------------------- generic checks
topics_src = {}
for s in DATA:
    current = s["id"]
    t = s["topic"]
    if t not in topics_src:
        raw = (ROOT / "topics" / f"{t}.js").read_text(encoding="utf-8")
        body = raw[raw.index("=", raw.index("window.TOPICS['")) + 1:].strip()
        topics_src[t] = json.JSONDecoder().raw_decode(body)[0]
    sec = [x for x in topics_src[t]["sections"] if x["id"] == s["sec"]]
    ok(len(sec) == 1, "target section exists")
    if "h" in s["at"]:
        heads = [re.sub("<[^>]+>", "", h) for h in re.findall(r"<h3[^>]*>(.*?)</h3>", sec[0]["html"], re.S)]
        ok(any(s["at"]["h"] in h for h in heads), "anchor heading exists")
    else:
        ok(sec[0]["html"].count('<div class="box formula"') > s["at"]["f"], "anchor formula box exists")
    ok(len(s["frames"]) >= 3, "at least three frames")
    for n, fr in enumerate(s["frames"]):
        ax = fr.get("ax", s["ax"])
        ok(len(fr["tel"]) == 3, f"frame {n + 1} has three readings")
        ok(bool(fr["math"]), f"frame {n + 1} has a number strip")
        ok(0 < len(fr["say"]) <= 175, f"frame {n + 1} narration is one or two lines ({len(fr['say'])} characters)")
        ok("$" not in json.dumps(fr), f"frame {n + 1} has no raw TeX")
        for e in fr["el"]:
            flat = np.ravel(np.array(e["p"], float))
            ok(bool(np.all(np.isfinite(flat))), f"frame {n + 1} finite coordinates")
            if e["t"] in ("pt", "text"):
                x, y = e["p"]
                ok(ax["x"][0] - 1e-9 <= x <= ax["x"][1] + 1e-9 and ax["y"][0] - 1e-9 <= y <= ax["y"][1] + 1e-9,
                   f"frame {n + 1} {e['t']} {e.get('id') or e.get('s')} at {e['p']} is on the canvas")

current = "general"
ok(viz_frames.build() == SRC, "js/viz-data.js matches a fresh run of viz_frames.py")
per_topic = Counter(s["topic"] for s in DATA)
manifest = re.findall(r'id: "([\w-]+)", n: \d', (ROOT / "js" / "manifest.js").read_text(encoding="utf-8"))
for t in manifest:
    ok(1 <= per_topic[t] <= 2, f"topic {t} has 1 or 2 visualizers (has {per_topic[t]})")

# no lesson dataset may be a past-question dataset: compare the sets of coordinate pairs
pairs = lambda s: Counter(tuple(float(v) for v in m) for m in re.findall(r"\(\s*(-?\d+(?:\.\d+)?)\s*,\s*(-?\d+(?:\.\d+)?)\s*\)", s.replace("−", "-")))
questions = []
for t in manifest:
    raw = (ROOT / "topics" / f"{t}.js").read_text(encoding="utf-8")
    body = raw[raw.index("=", raw.index("window.TOPICS['")) + 1:].strip()
    for q in json.JSONDecoder().raw_decode(body)[0].get("pyqs", []):
        questions.append((q["id"], pairs(json.dumps([q.get("context"), q.get("wording"), q.get("options")], ensure_ascii=False))))
for s in DATA:
    mine = pairs(s["data"])
    if len(mine) >= 2:
        for qid, theirs in questions:
            # data made only of 0s and 1s shares its pairs with many questions, so there the whole multiset must differ
            binary = all(v in (0.0, 1.0) for p in mine for v in p)
            same = mine == theirs if binary else all(p in theirs for p in mine)
            ok(not same, f"{s['id']} data is not the data of past question {qid}")

# ---------------------------------------------------------------- 1 projection
current = "lr-projection"
F = V[current]["frames"]
fv, y = np.array([2.0, 1.0]), np.array([1.0, 3.0])
best = float(np.linalg.lstsq(fv[:, None], y, rcond=None)[0][0])
for fr, w in zip(F[1:4], [0.2, 1.8, best]):
    yh = w * fv
    close(el(fr, "yhat"), [0, 0, *yh], "prediction arrow")
    close(el(fr, "e"), [*yh, *y], "error segment")
    close(el(fr, "foot"), yh, "foot")
    shown(tel(fr, 0), w, "w")
    shown(tel(fr, 1), math.dist(yh, y) ** 2, "squared error")
    shown(tel(fr, 2), sum((y - yh) * fv), "e.f")
    for k, val in zip(["ŷ₁", "ŷ₂", "e₁", "e₂"], [*yh, *(y - yh)]):
        shown(cell(fr, k)[1], val, k)
grid_w = np.linspace(-1, 3, 400001)
close(grid_w[np.argmin((grid_w * 2 - 1) ** 2 + (grid_w - 3) ** 2)], best, "brute force best w", 2e-5)
close(np.dot(y - best * fv, fv), 0, "residual orthogonal to f")
corner = el(F[3], "corner")
close(np.dot(np.subtract(corner[1], corner[0]), np.subtract(corner[2], corner[1])), 0, "right-angle marker")
for k, val in zip(range(3), [10, 5, 5]):
    shown(tel(F[4], k), val, "Pythagoras")

# ---------------------------------------------------------------- 2 gradient descent
current = "lr-gd"
F = V[current]["frames"]
L = lambda w: (w - 3) ** 2 + (2 * w - 6) ** 2
dL = lambda w: (L(w + 1e-6) - L(w - 1e-6)) / 2e-6
n = 0
for eta, steps in [(0.05, 3), (0.17, 2), (0.25, 2)]:
    w, prev = 0.0, None
    for k in range(steps + 1):
        fr = F[n]
        shown(tel(fr, 0), eta, "eta")
        shown(tel(fr, 1), w, "w")
        shown(tel(fr, 2), L(w), "loss")
        close(el(fr, "now"), [w, L(w)], "current dot", 1e-4)
        x1, y1, x2, y2 = el(fr, "tangent")
        close((y2 - y1) / (x2 - x1), dL(w), "tangent slope", 1e-3)
        close((y1 + y2) / 2, L(w), "tangent touches curve", 1e-4)
        seg_on_curve(fr, "curve", L, "loss curve")
        if prev is not None:
            close(el(fr, "step"), [prev, 0, w, 0], "step arrow", 1e-4)
            shown(cell(fr, "new w")[1], w, "new w")
            shown(cell(fr, "step −η∇L")[1], -eta * dL(prev), "step")
        prev, w = w, w - eta * round(dL(w), 6)
        n += 1
ok(n == len(F), "every gradient frame checked")
ok(L(7.5) > L(0) and L(-3.75) > L(7.5), "last run diverges")
ok(L(5.1) < L(0) and 5.1 > 3, "middle run overshoots but improves")

# ---------------------------------------------------------------- 3 ridge
current = "ridge-poly"
x = np.array([-1.0, -0.5, 0.0, 0.5, 1.0])
y = np.array([-1.0, 0.6, -0.1, -0.4, 1.2])
A = np.vander(x, 5, increasing=True)
norms, sses = [], []
for fr, lam in zip(V[current]["frames"], [0, 0.01, 0.1, 1, 10]):
    w = np.linalg.lstsq(np.vstack([A, math.sqrt(lam) * np.eye(5)]), np.concatenate([y, np.zeros(5)]), rcond=None)[0]
    pred = np.polyval(w[::-1], x)
    shown(tel(fr, 0), lam, "lambda")
    shown(tel(fr, 1), float(((pred - y) ** 2).sum()), "SSE")
    shown(tel(fr, 2), float((w ** 2).sum()), "norm")
    for k in range(5):
        shown(fr["math"][k][1], w[k], f"w{k}")
    seg_on_curve(fr, "fit", lambda t: float(np.polyval(w[::-1], t)), "fitted curve")
    for i in range(5):
        close(el(fr, f"d{i}"), [x[i], y[i]], "data point")
        if els(fr, f"res{i}"):
            close(el(fr, f"res{i}"), [x[i], y[i], x[i], pred[i]], "residual")
        else:
            ok(abs(pred[i] - y[i]) <= 0.005, "residual only hidden when negligible")
    norms.append((w ** 2).sum())
    sses.append(((pred - y) ** 2).sum())
ok(all(a > b for a, b in zip(norms, norms[1:])), "norm falls as lambda grows")
ok(all(a <= b + 1e-12 for a, b in zip(sses, sses[1:])), "training error rises as lambda grows")

# ---------------------------------------------------------------- 4 lasso
current = "lasso-contact"
F = V[current]["frames"]
ols = np.array([2.0, 0.6])
for k, rad in enumerate([0.35, 0.7, 1.05]):
    e = [e for e in F[0]["el"] if e.get("id") == f"c{k}"][0]
    close([*e["p"], e["r"]], [*ols, rad], "error ring")
for fr, (p, t) in zip(F[1:], [(2, 1.4), (1, 1.4), (2, 1.0), (1, 1.0), (1, 2.8)]):
    # brute force over the boundary of the ball, plus the unconstrained point if it is allowed
    th = np.linspace(0, 2 * np.pi, 800001)
    d = np.column_stack([np.cos(th), np.sin(th)])
    B = t * d / (np.linalg.norm(d, ord=p, axis=1)[:, None])
    if np.linalg.norm(ols, ord=p) <= t:
        B = np.vstack([B, ols])
    err = ((B - ols) ** 2).sum(axis=1)
    w = B[np.argmin(err)]
    close(el(fr, "sol"), w, "constrained minimiser", 3e-5)
    shown(tel(fr, 0), t, "t")
    shown(tel(fr, 1), w[0], "w1")
    shown(tel(fr, 2), w[1], "w2")
    shown(cell(fr, "error")[1], err.min(), "error")
    if els(fr, "contact"):
        r_ = els(fr, "contact")[0]["r"]
        close(r_, math.sqrt(err.min()), "touching ring radius", 3e-5)
        ok(bool(np.all(np.sqrt(err) >= r_ - 3e-5)), "ring touches and never crosses the region")
    else:
        ok(np.allclose(w, ols), "no ring only when least squares is allowed")
    ok((abs(w[1]) < 1e-4) == (p == 1 and t < 2), "only the tight diamond zeroes w2")

# ---------------------------------------------------------------- 5 kernel alpha
current = "kernel-alpha"
F = V[current]["frames"]
k = lambda a, b: a * b + (a * b) ** 2
a, b, c = k(1, 1), k(1, 2), k(2, 2)
det = a * c - b * b
al = ((3 * c - b * 8) / det, (a * 8 - b * 3) / det)
w = (al[0] * 1 + al[1] * 2, al[0] * 1 + al[1] * 4)
for kk, val in zip(["K11", "K12", "K21", "K22"], [a, b, b, c]):
    shown(cell(F[1], kk)[1], val, kk)
shown(tel(F[2], 0), al[0], "alpha1")
shown(tel(F[2], 1), al[1], "alpha2")
close(nums(tel(F[2], 2)), [3, 8], "K alpha = y")
close(el(F[0], "phi1"), [0, 0, 1, 1], "phi 1")
close(el(F[0], "phi2"), [0, 0, 2, 4], "phi 2")
close(el(F[3], "a1"), [0, 0, al[0], al[0]], "first piece")
close(el(F[4], "a2"), [al[0], al[0], *w], "second piece ends at w")
close(el(F[4], "w"), [0, 0, *w], "w arrow")
close(el(F[5], "phin"), [0, 0, 1.5, 2.25], "new point")
primal = w[0] * 1.5 + w[1] * 2.25
dual = al[0] * k(1, 1.5) + al[1] * k(2, 1.5)
close(primal, dual, "primal equals dual")
shown(tel(F[5], 0), primal, "primal")
shown(tel(F[5], 1), dual, "dual")
close([w[0] + w[1], 2 * w[0] + 4 * w[1]], [3, 8], "w reproduces labels")

# ---------------------------------------------------------------- 6 kernel lift
current = "kernel-lift"
F = V[current]["frames"]
xs = [-3, -1, 0, 1, 3]
lab = [abs(a) > 2 for a in xs]
for n, fr in enumerate(F):
    for i, a in enumerate(xs):
        close(el(fr, f"d{i}"), [a, a * a if n in (2, 3) else 0], "point position")
best_1d = min(sum((s * (a - c) > 0) != l for a, l in zip(xs, lab)) for c in np.linspace(-5, 5, 1001) for s in (1, -1))
ok(best_1d >= 1, "no single cut separates on the line")
shown(tel(F[1], 2), sum((a > 2) != l for a, l in zip(xs, lab)), "mistakes")
ok(all((a * a > 5) == l for a, l in zip(xs, lab)), "flat line separates")
close(el(F[3], "flat"), [-4, 5, 4, 5], "flat line")
close([el(F[4], "root0")[0], el(F[4], "root1")[0]], [-math.sqrt(5), math.sqrt(5)], "projected cuts")
for i, a in enumerate(xs):
    if a:
        close(el(F[2], f"up{i}"), [a, 0, a, a * a], "lift arrow")
seg_on_curve(F[2], "parab", lambda t: t * t, "parabola")

# ---------------------------------------------------------------- 7 knn vote
current = "knn-vote"
F = V[current]["frames"]
P = [(3.3, 3.4), (2.4, 2.2), (2.1, 4.2), (4.6, 4.2), (4.5, 1.0)]
C = ["circle", "square", "square", "circle", "circle"]
D = [math.dist(p, (3, 3)) for p in P]
close(D, [0.5, 1, 1.5, 2, 2.5], "clean distances", 1e-9)
order = sorted(range(5), key=D.__getitem__)
for i in range(5):
    close(el(F[0], f"d{i}"), P[i], "point")
    close(el(F[1], f"dist{i}"), [3, 3, *P[i]], "distance segment")
for fr, kk in zip(F[2:], [1, 3, 5]):
    votes = Counter(C[i] for i in order[:kk])
    ok(tel(fr, 2) == votes.most_common(1)[0][0], "majority vote")
    close(nums(tel(fr, 1)), [votes["circle"], votes["square"]], "counts")
    close(els(fr, "ring")[0]["r"], D[order[kk - 1]], "ring radius")
    ok(sum(1 for m in fr["math"] if m[2] == "on") == kk, "k cells lit")
    for i in order[:kk]:
        close(el(fr, f"dist{i}"), [3, 3, *P[i]], "voter segment")
    ok(sum(1 for e in fr["el"] if e.get("ring")) == kk, "k points ringed")

# ---------------------------------------------------------------- 8 knn regression
current = "knn-reg"
F = V[current]["frames"]
pts = [(1, 2), (2, 6), (4, 4), (6, 9)]
near = sorted(pts, key=lambda p: abs(p[0] - 2.8))
ok(len({round(abs(p[0] - 2.8), 9) for p in pts}) == 4, "no distance ties")
for kk, fr in zip(range(1, 5), F[1:]):
    m = sum(p[1] for p in near[:kk]) / kk
    shown(tel(fr, 2), m, "average")
    close(el(fr, "pred"), [2.8, m], "prediction dot")
    close(el(fr, "mean"), [0.3, m, 6.7, m], "average line")
    close(nums(tel(fr, 1)), [p[1] for p in near[:kk]], "labels used")
    for p in near[:kk]:
        close(el(fr, f"gap{pts.index(p)}"), [p[0], p[1], p[0], m], "gap")


# ---------------------------------------------------------------- 9 tree sweep
def entropy(ls):
    return -sum(c / len(ls) * math.log2(c / len(ls)) for c in Counter(ls).values()) if ls else 0.0


current = "dt-sweep"
F = V[current]["frames"]
lab = dict(zip(range(1, 7), "cccscs"))
base = entropy(list(lab.values()))
shown(tel(F[0], 1), base, "parent entropy")
gains = []
for n, th in enumerate([1.5, 2.5, 3.5, 4.5, 5.5]):
    left = [l for a, l in lab.items() if a <= th]
    right = [l for a, l in lab.items() if a > th]
    child = len(left) / 6 * entropy(left) + len(right) / 6 * entropy(right)
    g = base - child
    gains.append(g)
    fr = F[n + 1]
    shown(tel(fr, 0), th, "threshold")
    shown(tel(fr, 1), child, "child entropy")
    shown(tel(fr, 2), g, "gain")
    shown(cell(fr, "H(left)")[1], entropy(left), "H left")
    shown(cell(fr, "H(right)")[1], entropy(right), "H right")
    for j in range(n + 1):
        close(el(fr, f"bar{j}"), [j + 1.5, 0, gains[j]], "gain bar")
    close(el(fr, "cut"), [th, g + 0.14, th, 1.28], "cut line")
shown(tel(F[6], 0), 1.5 + int(np.argmax(gains)), "best threshold")
shown(tel(F[6], 2), max(gains), "best gain")
for i in range(6):
    e = els(F[0], f"d{i}")[0]
    ok((e.get("m") == "s") == (lab[i + 1] == "s"), "marker matches label")

# ---------------------------------------------------------------- 10 tree boxes
current = "dt-boxes"
F = V[current]["frames"]
P = [(1, 3.8), (2, 3.9), (1.5, 4.6), (4.5, 1), (5.5, 0.8), (4, 3.5), (5, 4.4)]
lab = "cccccss"
trees = [[lambda p: True], [lambda p: p[0] <= 3, lambda p: p[0] > 3],
         [lambda p: p[0] <= 3, lambda p: p[0] > 3 and p[1] <= 2.25, lambda p: p[0] > 3 and p[1] > 2.25]]
for depth, (fr, leaves) in enumerate(zip(F, trees)):
    ent, miss = 0.0, []
    for n, rule in enumerate(leaves):
        ids = [i for i, p in enumerate(P) if rule(p)]
        ls = [lab[i] for i in ids]
        ent += len(ids) / len(P) * entropy(ls)
        pred = "s" if ls.count("s") > ls.count("c") else "c"
        miss += [i for i in ids if lab[i] != pred]
        close(nums(fr["math"][n][1])[:2], [ls.count("c"), ls.count("s")], "leaf counts")
        shown(fr["math"][n][1].split("H ")[1], entropy(ls), "leaf entropy")
        box = el(fr, f"box{n}")
        x0, x1 = min(a for a, _ in box), max(a for a, _ in box)
        y0, y1 = min(b for _, b in box), max(b for _, b in box)
        ok(all(x0 <= P[i][0] <= x1 and y0 <= P[i][1] <= y1 for i in ids), "box holds its points")
    shown(tel(fr, 0), depth, "depth")
    shown(tel(fr, 1), ent, "weighted entropy")
    shown(tel(fr, 2), len(miss), "mistakes")
    for i in range(len(P)):
        ok((els(fr, f"d{i}")[0].get("m") == "x") == (i in miss), "crosses mark mistakes")


def info(rule):
    a = [lab[i] for i, p in enumerate(P) if rule(p)]
    b = [lab[i] for i, p in enumerate(P) if not rule(p)]
    return entropy(list(lab)) - len(a) / 7 * entropy(a) - len(b) / 7 * entropy(b)


cands = [(ax, th) for ax in (0, 1) for vals in [sorted({p[ax] for p in P})] for th in [(u + v) / 2 for u, v in zip(vals, vals[1:])]]
ok(info(lambda p: p[0] <= 3) >= max(info(lambda p, a=a, t=t: p[a] <= t) for a, t in cands) - 1e-9, "first cut is a best greedy cut")

# ---------------------------------------------------------------- 11 boundary
current = "nb-boundary"
F = V[current]["frames"]
pdf = lambda x, m, s: math.exp(-0.5 * ((x - m) / s) ** 2) / (s * math.sqrt(2 * math.pi))
for fr, (view, p1, s1) in zip(F, [("d", .5, 1), ("o", .5, 1), ("d", .2, 1), ("o", .2, 1), ("d", .5, 2), ("o", .5, 2)]):
    g = lambda x: math.log(p1 * pdf(x, 4, s1)) - math.log((1 - p1) * pdf(x, 0, 1))
    roots = []
    grid_x = np.linspace(-6, 9, 1501)
    for u, v in zip(grid_x, grid_x[1:]):
        if g(u) == 0 or g(u) * g(v) < 0:
            lo, hi = u, v
            for _ in range(60):
                mid = (lo + hi) / 2
                lo, hi = (lo, mid) if g(lo) * g(mid) <= 0 else (mid, hi)
            r_ = lo
            if not roots or abs(r_ - roots[-1]) > 0.05:
                roots.append(r_)
    ok(len(roots) == (2 if s1 == 2 else 1), f"number of boundaries {roots}")
    close(nums(tel(fr, 2)), [round(v, 2) for v in roots], "boundary reading", 1e-9)
    for n, root in enumerate(roots):
        close(el(fr, f"x{n}"), [root, (1 - p1) * pdf(root, 0, 1) if view == "d" else 0], "crossing dot", 3e-5)
    if view == "d":
        seg_on_curve(fr, "c0", lambda x: (1 - p1) * pdf(x, 0, 1), "class 0 curve")
        seg_on_curve(fr, "c1", lambda x: p1 * pdf(x, 4, s1), "class 1 curve")
    else:
        seg_on_curve(fr, "odds", g, "log-odds curve")
    for xv, m in zip([-6, 0, 2, 4], fr["math"]):
        shown(m[1], g(xv), "log-odds value")

# ---------------------------------------------------------------- 12 smoothing
current = "nb-smooth"
F = V[current]["frames"]
spam, ham, q = [(1, 1), (1, 1)], [(1, 0), (0, 1), (0, 0)], (1, 0)
want = []
for alpha in (0, 1):
    scores = [Fraction(len(c), 5) for c in (spam, ham)]
    want.append(list(scores))
    for j in range(2):
        for n, c in enumerate((spam, ham)):
            pseudo = [v[j] for v in c] + [0, 1] * alpha
            scores[n] *= Fraction(pseudo.count(q[j]), len(pseudo))
        want.append(list(scores))
for fr, sc in zip(F[:6], want):
    for n in range(2):
        close(el(fr, f"bar{n}"), [n + 1, 0, float(sc[n])], "score bar", 1e-6)
        shown(tel(fr, n), float(sc[n]), "score reading")
post = [float(s / sum(want[-1])) for s in want[-1]]
for n in range(2):
    close(el(F[6], f"bar{n}"), [n + 1, 0, post[n]], "posterior bar", 1e-6)
    shown(tel(F[6], n), post[n], "posterior")
close(sum(post), 1, "posteriors sum to one")
ok(want[2][0] == 0 and want[5][0] > 0, "zero veto, then repaired")

# ---------------------------------------------------------------- 13 LOOCV
current = "cv-loo"
F = V[current]["frames"]
P = [(0, 0.5), (1, 3), (2, 2), (4, 6)]


def ols(ps):
    mx = sum(a for a, _ in ps) / len(ps)
    my = sum(b for _, b in ps) / len(ps)
    s = sum((a - mx) * (b - my) for a, b in ps) / sum((a - mx) ** 2 for a, _ in ps)
    return my - s * mx, s


full = ols(P)
shown(tel(F[0], 1), sum((full[0] + full[1] * a - b) ** 2 for a, b in P) / 4, "training MSE")
errs, cons = [], []
for i, (a, b) in enumerate(P):
    rest = P[:i] + P[i + 1:]
    w0, w1 = ols(rest)
    pred = w0 + w1 * a
    errs.append((pred - b) ** 2)
    cons.append((sum(v for _, v in rest) / 3 - b) ** 2)
    fr = F[i + 1]
    close(el(fr, "fit"), [-0.5, w0 - 0.5 * w1, 4.6, w0 + 4.6 * w1], "fold line")
    close(el(fr, "miss"), [a, b, a, pred], "miss segment")
    shown(tel(fr, 1), pred, "prediction")
    shown(tel(fr, 2), errs[-1], "squared error")
shown(tel(F[5], 0), sum(errs) / 4, "LOOCV line")
shown(tel(F[5], 1), sum(cons) / 4, "LOOCV constant")
ok(sum(errs) < sum(cons) and tel(F[5], 2) == "line", "line chosen")
ok(errs[3] == max(errs) and min(errs) > 0, "far point is the hardest fold, every fold has a visible miss")

# ---------------------------------------------------------------- 14 sigmoid
current = "logi-sigmoid"
F = V[current]["frames"]
sg = lambda z: 1 / (1 + math.exp(-z))
X, Y = [-2, -0.5, 0.5, 2], [0, 0, 1, 1]
losses = []
for fr, w in zip(F, [0, 0.5, 1, 2, 5]):
    ps = [sg(w * a) for a in X]
    losses.append(-sum(math.log(p if t else 1 - p) for p, t in zip(ps, Y)))
    shown(tel(fr, 0), w, "|w|")
    shown(tel(fr, 1), ps[2], "p at 0.5")
    shown(tel(fr, 2), losses[-1], "loss")
    seg_on_curve(fr, "sig", lambda t: sg(w * t), "sigmoid curve")
    for i in range(4):
        close(el(fr, f"gap{i}"), [X[i], Y[i], X[i], ps[i]], "gap")
        txt = fr["math"][i][1]
        if "<" in txt:
            ok(ps[i] < 0.001, "tiny probability")
        elif ">" in txt:
            ok(ps[i] > 0.999, "near one probability")
        else:
            shown(txt, ps[i], "probability")
ok(all(a > b for a, b in zip(losses, losses[1:])), "loss falls as w grows")

# ---------------------------------------------------------------- 15 SVM
current = "svm-margin"
F = V[current]["frames"]
P = np.array([[3, 2], [2, 3], [4, 4], [1, 0], [0, 1], [-0.5, -0.5]], float)
Y = np.array([1, 1, 1, -1, -1, -1])


def widest(keep):
    th = np.linspace(0, 2 * np.pi, 360001)
    U = np.column_stack([np.cos(th), np.sin(th)])
    S = U @ P[keep].T
    gap = S[:, Y[keep] > 0].min(axis=1) - S[:, Y[keep] < 0].max(axis=1)
    return gap.max(), U[gap.argmax()]


gap, u = widest(np.arange(6))
close(u, [math.sqrt(.5), math.sqrt(.5)], "best direction", 2e-5)
close(widest(np.array([0, 1, 3, 4, 5]))[0], gap, "removing C changes nothing")
widths = []
for fr, direction in zip(F[1:], [(1, 0), (1, .5), (1, 1), (1, 1), (1, 1)]):
    x1, y1, x2, y2 = el(fr, "mid")
    d = np.array([y2 - y1, x1 - x2])
    d /= np.linalg.norm(d)
    d = d if d @ direction > 0 else -d
    close(d, np.array(direction) / np.linalg.norm(direction), "boundary direction")
    s = P @ d
    lo, hi = s[Y < 0].max(), s[Y > 0].min()
    close(d @ [x1, y1], (lo + hi) / 2, "boundary centred")
    for edge, level in (("edgem", lo), ("edgep", hi)):
        e = el(fr, edge)
        close([d @ e[:2], d @ e[2:]], [level, level], "margin edge")
    w = d * 2 / (hi - lo)
    b = -(hi + lo) / (hi - lo)
    margins = Y * (P @ w + b)
    ok(bool(margins.min() >= 1 - 1e-9), "every constraint holds")
    shown(tel(fr, 0), np.linalg.norm(w), "norm")
    shown(tel(fr, 1), hi - lo, "width")
    widths.append(hi - lo)
    for i, m in enumerate(fr["math"]):
        if m[1] != "removed":
            shown(m[1], margins[i], "margin")
    tight = [n for i, n in enumerate("ABCDEF") if abs(margins[i] - 1) < 1e-6]
    ok(tel(fr, 2).split(", ") == tight, f"tight points {tight}")
ok(widths[0] < widths[1] < widths[2], "streets widen")
close(widths[2], gap, "final street is the widest by brute force", 1e-6)

# ----------------------------------------------------------------
for name in ["general"] + [s["id"] for s in DATA]:
    print(f"  {name:16s} {passed[name]:5d} checks")
    if name != "general" and passed[name] == 0:
        failed.append(name + ": no checks ran")
print(f"{len(DATA)} visualizers, {sum(len(s['frames']) for s in DATA)} frames, {sum(passed.values())} checks passed, {len(failed)} failed")
for line_ in failed[:60]:
    print("FAIL", line_)
sys.exit(1 if failed else 0)
