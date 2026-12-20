#!/usr/bin/env python3
"""Checks the shipped js/data/viz.js. It reads what the browser reads and recomputes every plotted coordinate by a
second route (characteristic polynomials, least squares, closed forms, brute force) instead of reusing the formulas
of viz_frames.py. It also checks that no lesson dataset is a past-question dataset. Needs numpy and node.

    python3 -B tests/viz_verify.py
"""
import itertools
import json
import math
import pathlib
import re
import subprocess
import sys
from collections import Counter

import numpy as np

ROOT = pathlib.Path(__file__).resolve().parent.parent
sys.dont_write_bytecode = True
sys.path.insert(0, str(ROOT / "tests"))
import viz_frames  # noqa: E402  (only used to prove the shipped file is up to date)

SRC = (ROOT / "js" / "data" / "viz.js").read_text(encoding="utf-8")
DATA = json.loads(SRC[SRC.index("=[") + 1:SRC.rindex(";")])
V = {s["id"]: s for s in DATA}
SITE = json.loads(subprocess.run(["node", str(ROOT / "tests" / "dump_data.js")], capture_output=True, text=True, check=True).stdout)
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


def found(fr, id):
    hit = [e for e in fr["el"] if e.get("id") == id]
    ok(len(hit) == 1, f"element {id} present once")
    return hit[0]


def el(fr, id):
    return np.array(found(fr, id)["p"], float)


def seg(fr, id, a, b, what):
    close(el(fr, id), [*a, *b], what)


NUM = re.compile(r"-?\d+(?:\.\d+)?")


def nums(s):
    return [float(x) for x in NUM.findall(str(s).replace("−", "-"))]


def shown(s, values, what):
    """The numbers printed in s must be these values, each rounded to the decimals printed."""
    txt = re.sub(r"(?<=\d) - (?=\d)", " -", str(s).replace("−", "-"))
    hit = NUM.findall(txt)
    want = np.ravel(np.asarray(values, float))
    if len(hit) != len(want):
        ok(False, f"{what}: shows {s!r}, expected {want.tolist()}")
        return
    tol = [0.5 * 10 ** -len(h.split(".")[1]) if "." in h else 0.05 for h in hit]
    ok(all(abs(float(h) - w) <= t + 1e-9 for h, w, t in zip(hit, want, tol)), f"{what}: shows {s!r}, expected {want.tolist()}")


def tel(fr, i, values, what="reading"):
    shown(fr["tel"][i][1], values, f"{what} {fr['tel'][i][0]!r}")


def cell(fr, key, values=None):
    hit = [m for m in fr["math"] if m[0] == key]
    ok(len(hit) == 1, f"cell {key!r} present once")
    if values is not None and hit:
        shown(hit[0][1], values, f"cell {key!r}")
    return hit[0] if hit else [key, "", None]


def u_(deg):
    return np.array([math.cos(math.radians(deg)), math.sin(math.radians(deg))])


def eig2(M):
    """Eigenvalues of a 2 x 2 matrix from its characteristic polynomial, smallest first."""
    return np.sort(np.roots([1, -(M[0][0] + M[1][1]), M[0][0] * M[1][1] - M[0][1] * M[1][0]]).real)


def null_vec(M):
    """A unit null vector of a singular 2 x 2 matrix, from its larger row."""
    row = max(M, key=lambda r: abs(r[0]) + abs(r[1]))
    v = np.array([-row[1], row[0]], float)
    return v / np.linalg.norm(v)


# ---------------------------------------------------------------- generic checks
ok(viz_frames.build() == SRC, "js/data/viz.js matches a fresh run of viz_frames.py")
topics = [t["id"] for t in SITE["manifest"]["topics"] if t["status"] == "ready"]
ok(len(topics) == 6, "six ready topics")
per_topic = Counter(s["topic"] for s in DATA)
for t in topics:
    ok(1 <= per_topic[t] <= 2, f"topic {t} has 1 or 2 visualizers (has {per_topic[t]})")
ok(len(V) == len(DATA) == 12, "twelve visualizers with distinct ids")
for s in DATA:
    current = s["id"]
    sec = [x for x in SITE["topics"][s["topic"]]["sections"] if x["id"] == s["sec"]]
    ok(len(sec) == 1, "target section exists")
    block = sec[0]["core"][s["before"]]
    ok(block["t"] == "table" or (block["t"] == "co" and block["kind"] in ("def", "formula")), f"placed before a formal box, not {block['t']}")
    ok(len(s["frames"]) >= 3, "at least three frames")
    for n, fr in enumerate(s["frames"]):
        ax = fr.get("ax", s["ax"])
        ok(len(fr["tel"]) == 3, f"frame {n + 1} has three readings")
        ok(bool(fr["math"]), f"frame {n + 1} has a matrix and vector strip")
        ok(0 < len(fr["say"]) <= 135, f"frame {n + 1} narration is short ({len(fr['say'])} characters)")
        ok("$" not in json.dumps(fr) and "\\" not in json.dumps(fr, ensure_ascii=False), f"frame {n + 1} has no raw TeX")
        words = [s_ for pair in fr["tel"] for s_ in pair] + [s_ for m_ in fr["math"] for s_ in m_[:2]]
        ok(not any(re.fullmatch(r"\s*\|.*\|\s*", w_) for w_ in words), f"frame {n + 1} no reading looks like a raw table row")
        ids = [e["id"] for e in fr["el"] if "id" in e]
        ok(len(ids) == len(set(ids)) == len(fr["el"]), f"frame {n + 1} every element has its own id")
        for e in fr["el"]:
            flat = np.ravel(np.array(e["p"], float))
            ok(bool(np.all(np.isfinite(flat))), f"frame {n + 1} finite coordinates")
            if e["t"] in ("pt", "text", "arrow"):
                for x, y in flat.reshape(-1, 2):
                    ok(ax["x"][0] - 1e-6 <= x <= ax["x"][1] + 1e-6 and ax["y"][0] - 1e-6 <= y <= ax["y"][1] + 1e-6,
                       f"frame {n + 1} {e['t']} {e['id']} at {[x, y]} is on the canvas")

# ---------------------------------------------------------------- no past-question data
current = "pyq-reuse"


def entry(s):
    """A matrix entry of a past question as a complex number; raises ValueError for a symbolic one."""
    s = s.strip().replace("−", "-").replace(" ", "")
    s = re.sub(r"\\sqrt\{(\d+)\}", r"sqrt(\1)", s)
    while re.search(r"\\[dt]?frac\{([^{}]*)\}\{([^{}]*)\}", s):
        s = re.sub(r"\\[dt]?frac\{([^{}]*)\}\{([^{}]*)\}", r"((\1)/(\2))", s)
    s = re.sub(r"(?<=[\d)i])(?=sqrt)|(?<=\))(?=[\d(i])|(?<=\di)(?=\()", "*", s)
    s = re.sub(r"(?<![a-hj-z])i(?![a-z])", "j", s)
    s = re.sub(r"(?<![\d.])j", "1j", s)
    s = s.replace(")1j", ")*1j")
    if not re.fullmatch(r"([-+*/().\dj]|sqrt)+", s):
        raise ValueError(s)
    return complex(eval(s, {"__builtins__": {}, "sqrt": math.sqrt}))


questions, matrices, unparsed = [], [], 0
for exam in SITE["packs"].values():
    for pack in exam.values():
        for q in pack["pyqs"]:
            body = "\n".join(json.dumps(q.get(k), ensure_ascii=False) for k in ("parent", "stem", "options"))
            body = body.replace("\\\\", "\\")
            questions.append((q["id"], body))
            for m in re.finditer(r"\\begin\{([pbvV]?matrix)\}(.*?)\\end\{\1\}", body, re.S):
                rows = [r for r in re.split(r"\\\\|\\cr", m.group(2)) if r.strip().strip("n")]
                try:
                    M = np.array([[entry(c) for c in r.replace("\\n", "").split("&")] for r in rows])
                    if M.ndim == 2:
                        matrices.append((q["id"], M))
                except (ValueError, SyntaxError, NameError, TypeError, ZeroDivisionError):
                    unparsed += 1
                    if "--skipped" in sys.argv:
                        print(q["id"], m.group(2)[:90])
ok(len(questions) == 140, f"read all 140 past questions ({len(questions)})")
ok(len(matrices) > 100, f"parsed the past-question matrices ({len(matrices)} numeric, {unparsed} symbolic)")

A_eig = [[2, 1], [0.5, 1.5]]
U_s, S_s, Vt_s = np.array([[0.8, -0.6], [0.6, 0.8]]), np.diag([2, 0.5]), np.array([[0.6, 0.8], [-0.8, 0.6]])
PTS = np.array([[-2.5, -1.5], [-1.5, -0.5], [-0.5, -1.0], [0.5, 1.0], [1.5, 0.5], [2.5, 1.5]])
LESSON = {
    "eig-directions": [A_eig],
    "eig-basis": [A_eig, [[2, 1], [1, -1]], [[2.5, 0], [0, 1]]],
    "cm-hermitian": [[[1.5, 1 - 0.5j], [1 + 0.5j, 0.5]], [[1.5, 1 - 0.5j], [1 - 0.5j, 0.5]]],
    "cm-unitary": [[[0.6, 0.8j], [0.8j, 0.6]], [[1, 0.8j], [0.8j, 1]]],
    "qf-level": [[[2, b], [b, 4.5]] for b in (0, 2, 3, 4)],
    "qf-circle": [[[4.2, 1.6], [1.6, 1.8]]],
    "svd-circle": [U_s @ S_s @ Vt_s],
    "svd-rank": [U_s @ np.diag([2, v]) @ Vt_s for v in (0.5, 0.25, 0.05, 0)],
    "pca-variance": [PTS, PTS.T @ PTS / 6],
    "opt-hessian": [[[2.5, 0.5], [0.5, 1.5]], [[1, 2], [2, -0.5]]],
}
for sid, mats in LESSON.items():
    for M in map(lambda m: np.asarray(m, complex), mats):
        clash = []
        for qid, Q in matrices:
            for T in (Q, Q.T):
                if T.shape == M.shape and any(np.allclose(T[list(p)], M, atol=1e-6) for p in itertools.permutations(range(len(T)))):
                    clash.append(qid)
        ok(not clash, f"{sid} matrix {M.tolist()} is the matrix of past question {clash[:3]}")
# data that is not written as a matrix: points, vectors and functions
plain = [(qid, re.sub(r"\s|\{|\}|\\left|\\right", "", body.replace("−", "-"))) for qid, body in questions]
for sid, needles in {"pca-projection": ["(0.8,0.6)", "[0.8,0.6]"], "pca-variance": ["(-2.5,-1.5)", "[-2.5,-1.5]"],
                     "opt-gradient": ["0.5x^2+1.5y^2", "x^2/2+3y^2/2", "\\frac12x^2+\\frac32y^2", "x_1^2+3x_2^2"],
                     "qf-level": ["4.5y^2", "4.5x_2^2"], "qf-circle": ["4.2x", "1.8y^2", "1.8x_2^2"]}.items():
    for needle in needles:
        clash = [qid for qid, body in plain if needle in body]
        ok(not clash, f"{sid} data {needle!r} appears in past question {clash[:3]}")

# ---------------------------------------------------------------- eigen directions
current = "eig-directions"
F = V[current]["frames"]
A = np.array(A_eig, float)
lam = eig2(A)
close(lam, [1, 2.5], "eigenvalues from the characteristic polynomial")
d_big, d_small = null_vec(A - lam[1] * np.eye(2)), null_vec(A - lam[0] * np.eye(2))
d_big *= np.sign(d_big[0])
d_small *= np.sign(d_small[1])
for fr, deg in zip(F[:5], [0, 90, math.degrees(math.atan2(1, 2)), 80, 135]):
    v = u_(deg)
    w = np.array([2 * v[0] + v[1], 0.5 * v[0] + 1.5 * v[1]])
    seg(fr, "v", (0, 0), v, "v")
    seg(fr, "Av", (0, 0), w, "Av")
    seg(fr, "span", -3 * v, 3 * v, "span line")
    close(el(fr, "circle"), [u_(t) for t in np.linspace(0, 360, 73)], "unit circle")
    close(el(fr, "lv"), v, "label v")
    close(el(fr, "lw"), w, "label Av")
    turn = math.degrees(math.atan2(w[1], w[0]) - math.atan2(v[1], v[0]))
    turn = (turn + 180) % 360 - 180
    tel(fr, 0, deg)
    tel(fr, 1, turn)
    tel(fr, 2, math.hypot(*w))
    cell(fr, "v", v)
    cell(fr, "Av", w)
for k, l in ((2, 2.5), (4, 1.0)):
    v = u_([math.degrees(math.atan2(1, 2)), 135][k // 4])
    close(A @ v, l * v, f"step {k + 1} really is an eigen-direction")
    cell(F[k], "λ", l)
fr = F[5]
seg(fr, "v", (0, 0), d_big, "first eigenvector")
seg(fr, "v2", (0, 0), d_small, "second eigenvector")
seg(fr, "Av", (0, 0), 2.5 * d_big, "stretched eigenvector")
seg(fr, "span", -3 * d_big, 3 * d_big, "first eigen line")
seg(fr, "span2", -3 * d_small, 3 * d_small, "second eigen line")
close(el(fr, "lw"), 2.5 * d_big, "label")
close(el(fr, "l2"), d_small, "label")
close(el(fr, "circle"), [u_(t) for t in np.linspace(0, 360, 73)], "unit circle")
tel(fr, 0, [2.5, 1])
tel(fr, 1, A[0, 0] + A[1, 1])
tel(fr, 2, lam[0] * lam[1])
close(np.cross(np.append(d_big, 0), [2, 1, 0]), [0, 0, 0], "direction 1 is (2, 1)")
close(np.cross(np.append(d_small, 0), [-1, 1, 0]), [0, 0, 0], "direction 2 is (-1, 1)")

# ---------------------------------------------------------------- change of basis
current = "eig-basis"
F = V[current]["frames"]
p1, p2, x = np.array([2., 1]), np.array([1., -1]), np.array([1., 2])
close(A @ p1, 2.5 * p1, "p1 eigenvector")
close(A @ p2, 1 * p2, "p2 eigenvector")
c = np.linalg.lstsq(np.column_stack([p1, p2]), x, rcond=None)[0]
close(c, [1, -1], "coordinates")
for fr in F:
    seg(fr, "e1", -3 * p1, 3 * p1, "eigen line 1")
    seg(fr, "e2", -5 * p2, 5 * p2, "eigen line 2")
for fr in F[:4]:
    seg(fr, "x", (0, 0), x, "x")
    close(el(fr, "lx"), x, "label x")


def walk(fr, tag, co):
    seg(fr, tag + "a", (0, 0), co[0] * p1, f"{tag} first leg")
    seg(fr, tag + "b", co[0] * p1, co[0] * p1 + co[1] * p2, f"{tag} second leg")


walk(F[1], "c", c)
walk(F[2], "c", c)
dc = np.array([2.5 * c[0], c[1]])
walk(F[2], "d", dc)
walk(F[3], "d", dc)
Ax, A2x = A @ x, A @ (A @ x)
seg(F[3], "y", (0, 0), Ax, "Ax")
seg(F[4], "y", (0, 0), Ax, "Ax kept")
seg(F[4], "y2", (0, 0), A2x, "A squared x")
walk(F[4], "d", [2.5 * dc[0], dc[1]])
close(el(F[3], "ly"), Ax, "label Ax")
close(el(F[4], "ly"), Ax, "label Ax")
close(el(F[4], "l2"), A2x, "label A squared x")
tel(F[1], 0, c[0])
tel(F[1], 1, c[1])
tel(F[1], 2, x)
cell(F[1], "c = P⁻¹x", c)
cell(F[2], "Dc", dc)
tel(F[3], 0, Ax)
tel(F[3], 1, Ax)
cell(F[3], "PDP⁻¹x", Ax)
cell(F[4], "PD²c", A2x)
cell(F[4], "D²", [6.25, 0, 0, 1])
tel(F[4], 2, A2x)

# ---------------------------------------------------------------- Hermitian value
current = "cm-hermitian"
F = V[current]["frames"]
xr = [(1.0, 0.0), (1.0, 1.0)]
H = [[(1.5, 0), (1, -0.5)], [(1, 0.5), (0.5, 0)]]
G = [[(1.5, 0), (1, -0.5)], [(1, -0.5), (0.5, 0)]]


def mul(a, b):
    return (a[0] * b[0] - a[1] * b[1], a[0] * b[1] + a[1] * b[0])


def four(M):
    return np.array([mul(mul((xr[i][0], -xr[i][1]), M[i][j]), xr[j]) for i, j in ((0, 0), (1, 1), (0, 1), (1, 0))])


for n, fr in enumerate(F):
    terms = four(G if n == 5 else H)
    upto = min(n + 1, 4)
    ends = np.vstack([[0, 0], np.cumsum(terms, axis=0)])
    seg(fr, "real", (-0.5, 0), (6.5, 0), "real axis")
    for k in range(upto):
        seg(fr, f"t{k}", ends[k], ends[k + 1], f"step {n + 1} term {k + 1}")
    close(el(fr, "sum"), ends[upto], "running sum point")
    close(el(fr, "ls"), ends[upto], "sum label")
    if n < 4:
        close(el(fr, "lt"), (ends[n] + ends[n + 1]) / 2, "term label at mid point")
        tel(fr, 1, terms[n] if terms[n][1] else terms[n][0], "term")
        tel(fr, 2, ends[upto] if ends[upto][1] else ends[upto][0], "sum")
close(four(H).sum(axis=0), [5.5, 0], "x*Hx is real")
close(four(G).sum(axis=0), [4.5, -1], "x*Gx is not real")
tel(F[4], 0, 5.5)
tel(F[4], 1, 0)
tel(F[4], 2, 3)
half = math.sqrt((1.5 - 0.5) ** 2 / 4 + (1 + 0.25))
cell(F[4], "eigenvalues of H", [1 - half, 1 + half])
ok(F[5]["tel"][0][1] == "4.5 − i", "x*Gx printed")
tel(F[5], 1, -1)

# ---------------------------------------------------------------- unitary
current = "cm-unitary"
F = V[current]["frames"]
z = [(2.0, 0.0), (1.0, 0.0)]
U = [[(0.6, 0), (0, 0.8)], [(0, 0.8), (0.6, 0)]]
M = [[(1, 0), (0, 0.8)], [(0, 0.8), (1, 0)]]
add = lambda a, b: (a[0] + b[0], a[1] + b[1])
w = [add(mul(U[i][0], z[0]), mul(U[i][1], z[1])) for i in range(2)]
q = [add(mul(M[i][0], z[0]), mul(M[i][1], z[1])) for i in range(2)]
sq = lambda v: v[0] ** 2 + v[1] ** 2
for i in range(2):
    seg(F[0], f"v{i}", (0, 0), z[i], "input entry")
    seg(F[3], f"v{i}", (0, 0), w[i], "output entry")
    seg(F[4], f"v{i}", (0, 0), q[i], "non-unitary entry")
    seg(F[3], f"g{i}", (0, 0), z[i], "ghost")
    seg(F[4], f"g{i}", (0, 0), z[i], "ghost")
    close(el(F[0], f"l{i}"), z[i], "label")
    close(el(F[3], f"l{i}"), w[i], "label")
    close(el(F[4], f"l{i}"), q[i], "label")
close(el(F[3], "la"), z[0], "old z1 label")
close(el(F[4], "la"), z[0], "old z1 label")
for fr, i in ((F[1], 0), (F[2], 1)):
    first = mul(U[i][0], z[0])
    seg(fr, "p0", (0, 0), first, "first piece")
    seg(fr, "p1", first, w[i], "second piece ends at w")
    seg(fr, f"v{i}", (0, 0), w[i], "w")
    close(el(fr, f"l{i}"), w[i], "label w")
    close(el(fr, "la"), np.multiply(first, 1 if i == 0 else 0.5), "first piece label")
    close(el(fr, "lb"), (np.array(first) + w[i]) / 2, "second piece label")
for fr, v in ((F[0], z), (F[3], w), (F[4], q)):
    tel(fr, 0, sq(v[0]))
    tel(fr, 1, sq(v[1]))
    tel(fr, 2, sq(v[0]) + sq(v[1]))
close(sq(w[0]) + sq(w[1]), 5, "length kept")
close(sq(q[0]) + sq(q[1]), 8.2, "length changed")
Uc = np.array([[complex(*c) for c in row] for row in U])
close(np.abs(Uc.conj().T @ Uc - np.eye(2)), np.zeros((2, 2)), "U is unitary")
cell(F[3], "‖Uz‖²", 5)
cell(F[4], "‖Mz‖²", 8.2)

# ---------------------------------------------------------------- level curves
current = "qf-level"
F = V[current]["frames"]
for fr, b in zip(F, (0, 2, 3, 4)):
    M = np.array([[2, b], [b, 4.5]], float)
    value = lambda P: 2 * P[:, 0] ** 2 + 2 * b * P[:, 0] * P[:, 1] + 4.5 * P[:, 1] ** 2
    ids = {0: ["plus"], 2: ["plus"], 3: ["plus", "plus2"], 4: ["plus", "plus2", "minus", "minus2"]}[b]
    got = sorted(e["id"] for e in fr["el"] if e["t"] == "path")
    ok(got == sorted(ids), f"b = {b}: curves {got}")
    for pid in ids:
        P = el(fr, pid)
        ok(len(P) >= (2 if b == 3 else 40), f"b = {b}: {pid} has enough points")
        close(value(P), np.full(len(P), -4 if pid.startswith("minus") else 4), f"b = {b}: every point of {pid} is on the level set", tol=4e-5)
    lam = eig2(M)
    for k in range(2):
        e = el(fr, f"e{k}")
        v = e[2:]
        close(e[:2], [0, 0], "eigen arrow starts at 0")
        close(np.linalg.norm(v), 1.3, "eigen arrow length")
        close(M @ v, lam[k] * v, f"arrow {k} is an eigenvector", tol=1e-4)
    tel(fr, 0, 9 - b * b)
    tel(fr, 1, lam[0])
    tel(fr, 2, lam[1])
    cell(fr, "b", b)
    want = "Positive definite" if lam[0] > 1e-9 else "Positive semidefinite" if abs(lam[0]) <= 1e-9 else "Indefinite"
    ok(cell(fr, "class")[1] == want, f"b = {b}: class")

# ---------------------------------------------------------------- quadratic form on the circle
current = "qf-circle"
F = V[current]["frames"]
M = np.array([[4.2, 1.6], [1.6, 1.8]])
lam = eig2(M)
close(lam, [1, 5], "eigenvalues")
qv = lambda t: 3 + 1.2 * math.cos(math.radians(2 * t)) + 1.6 * math.sin(math.radians(2 * t))  # double angle form
top = math.degrees(math.atan2(1.6, 1.2)) / 2
for fr, t in zip(F, (0, 90, top, top + 90, 150)):
    P = el(fr, "q")
    close(P, [[a, qv(a)] for a in range(181)], "curve", tol=3e-5)
    seg(fr, "max", (0, 5), (180, 5), "max line")
    seg(fr, "min", (0, 1), (180, 1), "min line")
    close(el(fr, "dot"), [t, qv(t)], "dot")
    seg(fr, "drop", (t, 0), (t, qv(t)), "drop line")
    close(el(fr, "lmax")[1], 5, "label on max line")
    close(el(fr, "lmin")[1], 1, "label on min line")
    tel(fr, 0, t)
    tel(fr, 1, qv(t))
    tel(fr, 2, 5 - qv(t))
    cell(fr, "x", u_(t))
    cell(fr, "Ax", M @ u_(t))
    cell(fr, "xᵀAx", qv(t))
grid = [qv(t) for t in np.linspace(0, 180, 3601)]
close([min(grid), max(grid)], [1, 5], "brute-force bounds", tol=1e-4)

# ---------------------------------------------------------------- SVD circle
current = "svd-circle"
F = V[current]["frames"]
A = np.array([[1.2, 1.1], [0.4, 1.2]])
Un, sig, Vtn = np.linalg.svd(A)
close(sig, [2, 0.5], "singular values from numpy")
flip = np.diag(np.sign(Un[0] * np.array([1, -1])))
Un, Vtn = Un @ flip, flip @ Vtn
close(Un, U_s, "U")
close(Vtn, Vt_s, "V transpose")
C = np.array([u_(t) for t in np.linspace(0, 360, 73)])
maps = [np.eye(2), Vtn, np.diag(sig) @ Vtn, A, A]
for fr, T in zip(F, maps):
    shape = el(fr, "shape")
    close(el(fr, "ref"), C, "reference circle")
    close(shape, C @ T.T, "image of the circle", tol=3e-5)
    for k, aid in enumerate(("a1", "a2")):
        tip = T @ Vtn[k]
        seg(fr, aid, (0, 0), tip, "singular arrow")
        close(el(fr, f"l{k}"), tip * (1 + 0.22 / np.linalg.norm(tip)), "arrow label")
    fine = np.linalg.norm([T @ u_(t) for t in np.linspace(0, 360, 7201)], axis=1)
    tel(fr, 0, fine.max())
    tel(fr, 1, fine.min())
    tel(fr, 2, abs(T[0, 0] * T[1, 1] - T[0, 1] * T[1, 0]))
cell(F[1], "Vᵀ", Vtn)
cell(F[2], "Σ", np.diag(sig))
cell(F[3], "U", Un)
cell(F[4], "Av₁", A @ Vtn[0])
cell(F[4], "Av₂", A @ Vtn[1])

# ---------------------------------------------------------------- rank collapse
current = "svd-rank"
F = V[current]["frames"]
v1, v2, u1, u2 = Vt_s[0], Vt_s[1], U_s[:, 0], U_s[:, 1]
x1 = np.array([0.14, 0.52])
x2 = np.array([1.1, -0.2])
close(x1, 0.5 * v1 + 0.2 * v2, "p")
close(x2, x1 - 1.2 * v2, "r differs from p only along v2")
for fr, s2 in zip(F[:4], (0.5, 0.25, 0.05, 0)):
    M = 2 * np.outer(u1, v1) + s2 * np.outer(u2, v2)
    y1, y2 = M @ x1, M @ x2
    close(el(fr, "shape"), C @ M.T, "image of the circle", tol=3e-5)
    for pid, p in (("x1", x1), ("x2", x2), ("y1", y1), ("y2", y2), ("l1", x1), ("l2", x2), ("ly", y1)):
        close(el(fr, pid), p, pid)
    if s2:
        close(el(fr, "ly2"), y2, "label Ar")
    seg(fr, "seg", x1, x2, "input difference")
    seg(fr, "gap", y1, y2, "output difference")
    seg(fr, "v2", (0, 0), v2, "v2")
    close(el(fr, "lv2"), v2, "label v2")
    tel(fr, 0, s2)
    rank = int((np.linalg.svd(M, compute_uv=False) > 1e-9).sum())
    tel(fr, 1, [rank, 2 - rank])
    tel(fr, 2, 1.2 * s2)
    cell(fr, "A", M)
    cell(fr, "A v₂", s2 * u2)
fr = F[4]
M = 2 * np.outer(u1, v1)
close(M @ v2, [0, 0], "v2 is the null space")
seg(fr, "shape", -2.2 * u1, 2.2 * u1, "column space")
seg(fr, "seg", -1.9 * v2, 1.9 * v2, "null space")
seg(fr, "row", -1.9 * v1, 1.9 * v1, "row space")
close(el(fr, "corner"), [0.2 * v1, 0.2 * (v1 + v2), 0.2 * v2], "right angle mark")
close(el(fr, "ly"), 2.2 * u1, "label")
close(el(fr, "lv2"), 1.6 * v2, "label")
close(el(fr, "l1"), -1.75 * v1, "label")
tel(fr, 2, v1 @ v2)
cell(fr, "row space", v1)
cell(fr, "null space", v2)
cell(fr, "column space", u1)

# ---------------------------------------------------------------- variance sweep
current = "pca-variance"
F = V[current]["frames"]
Cov = np.cov(PTS.T, bias=True)
close(PTS.mean(axis=0), [0, 0], "data is centred")
lam = eig2(Cov)
best = math.degrees(math.atan2(2 * Cov[0, 1], Cov[0, 0] - Cov[1, 1])) / 2
for fr, deg in zip(F, (0, 90, 135, 60, best, best + 90)):
    u = u_(deg)
    seg(fr, "axis", -3.2 * u, 3.2 * u, "line")
    feet = []
    for k, p in enumerate(PTS):
        t = np.linalg.lstsq(u[:, None], p, rcond=None)[0][0]
        foot = t * u
        feet.append(t)
        close(el(fr, f"x{k}"), p, "data point")
        close(el(fr, f"f{k}"), foot, "shadow")
        seg(fr, f"d{k}", p, foot, "perpendicular")
        close((p - foot) @ u, 0, "right angle")
    var = np.var(feet)
    tel(fr, 0, deg)
    tel(fr, 1, var)
    tel(fr, 2, 100 * var / (Cov[0, 0] + Cov[1, 1]))
    cell(fr, "uᵀCu", var)
    cell(fr, "u", u)
    ok(fr["math"][0][0] == "C = XᵀX / 6", "covariance cell")
    shown(fr["math"][0][1].split("[")[-1], Cov, "covariance")
close(np.var(PTS @ u_(best)), lam[1], "PC1 variance is the largest eigenvalue")
close(np.var(PTS @ u_(best + 90)), lam[0], "PC2 variance is the smallest eigenvalue")
sweep = [np.var(PTS @ u_(t)) for t in np.linspace(0, 180, 3601)]
close(max(sweep), lam[1], "brute force finds no wider direction", tol=1e-6)

# ---------------------------------------------------------------- projection
current = "pca-projection"
F = V[current]["frames"]
mu, x, u = np.array([1., 1]), np.array([2., 4]), np.array([0.8, 0.6])
close(np.linalg.norm(u), 1, "u has length 1")
best = np.linalg.lstsq(u[:, None], x - mu, rcond=None)[0][0]
close(best, 2.6, "least-squares coordinate")
for fr in F:
    seg(fr, "pc", mu - 2.2 * u, mu + 4.6 * u, "component line")
    close(el(fr, "mu"), mu, "mean")
    close(el(fr, "x"), x, "x")
    close(el(fr, "lx"), x, "label x")
    close(el(fr, "lmu"), mu, "label mean")
seg(F[0], "d", mu, x, "centred arrow")
tel(F[0], 0, x - mu)
tel(F[0], 2, 1)
for fr, t in zip(F[1:4], (1, 4, best)):
    p = mu + t * u
    seg(fr, "t", mu, p, "kept part")
    seg(fr, "res", p, x, "error")
    close(el(fr, "p"), p, "foot")
    close(el(fr, "lp"), p, "foot label")
    close(el(fr, "lr"), (p + x) / 2, "error label")
    tel(fr, 0, t)
    tel(fr, 1, (x - p) @ u)
    tel(fr, 2, math.dist(x, p) ** 2)
    cell(fr, "μ + t u", p)
    cell(fr, "leftover", x - p)
p = mu + best * u
nu = np.array([-0.6, 0.8])
for fr in F[3:]:
    close(el(fr, "corner"), [p - 0.3 * u, p - 0.3 * u + 0.3 * nu, p + 0.3 * nu], "right angle mark")
seg(F[4], "t", mu, p, "kept")
seg(F[4], "res", p, x, "lost")
seg(F[4], "d", mu, x, "total")
close(el(F[4], "p"), p, "foot")
close(el(F[4], "lp"), (mu + p) / 2, "label kept")
close(el(F[4], "lr"), (p + x) / 2, "label lost")
tel(F[4], 0, 10)
tel(F[4], 1, 6.76)
tel(F[4], 2, 3.24)
ok(min(math.dist(x, mu + t * u) for t in np.linspace(-2, 5, 7001)) >= math.dist(x, p) - 1e-9, "no point on the line is closer")

# ---------------------------------------------------------------- gradient
current = "opt-gradient"
F = V[current]["frames"]
fn = lambda a: 0.5 * a[0] ** 2 + 1.5 * a[1] ** 2
p = np.array([2., 1])
h = 1e-6
g = np.array([(fn(p + h * e) - fn(p - h * e)) / (2 * h) for e in np.eye(2)])
close(g, [2, 3], "gradient by central differences", tol=1e-6)
g = np.round(g, 6)
gu = g / np.linalg.norm(g)
tan = np.array([-gu[1], gu[0]])
for n, (fr, d) in enumerate(zip(F, ([1, 0], [0, 1], tan, gu, -gu))):
    d = np.array(d, float)
    L = el(fr, "level")
    close([fn(a) for a in L], np.full(len(L), fn(p)), "level curve", tol=3e-5)
    seg(fr, "u", p, p + d, "step direction")
    close(el(fr, "p"), p, "point")
    close(el(fr, "lp"), p, "point label")
    if n != 3:
        close(el(fr, "lu"), p + d, "label u")
    if n >= 2:
        seg(fr, "g", p, p + 0.4 * g, "gradient arrow")
        seg(fr, "tan", p - 1.6 * tan, p + 1.6 * tan, "tangent")
        close(el(fr, "lg"), p + 0.4 * g, "gradient label")
    rate = (fn(p + h * d) - fn(p - h * d)) / (2 * h)
    tel(fr, 1, rate)
    tel(fr, 2, fn(p + 0.1 * d) - fn(p))
    cell(fr, "u, length 1", d)
    cell(fr, "exact change", fn(p + 0.1 * d) - fn(p))
    cell(fr, "0.1 × rate", 0.1 * rate)
rates = [g @ u_(t) for t in np.linspace(0, 360, 3601)]
close([min(rates), max(rates)], [-np.linalg.norm(g), np.linalg.norm(g)], "gradient is steepest", tol=1e-5)

# ---------------------------------------------------------------- Hessian
current = "opt-hessian"
F = V[current]["frames"]
bowl, sad = np.array([[2.5, 0.5], [0.5, 1.5]]), np.array([[1, 2], [2, -0.5]])


def direction(H, i):
    v = null_vec(H - eig2(H)[i] * np.eye(2))
    return v * np.sign(v[0] if abs(v[0]) > 1e-9 else v[1])


ex = np.array([1., 0])
plan = [(bowl, ex, None), (bowl, direction(bowl, 0), None), (bowl, direction(bowl, 1), direction(bowl, 0)),
        (sad, ex, None), (sad, direction(sad, 0), ex), (sad, direction(sad, 1), direction(sad, 0))]
for fr, (H, d, ghost) in zip(F, plan):
    f2 = lambda a: 0.5 * (H[0, 0] * a[0] ** 2 + 2 * H[0, 1] * a[0] * a[1] + H[1, 1] * a[1] ** 2)
    ts = np.linspace(-1.6, 1.6, 81)
    close(el(fr, "slice"), [[t, f2(t * d)] for t in ts], "slice", tol=3e-5)
    if ghost is not None:
        close(el(fr, "ghost"), [[t, f2(t * ghost)] for t in ts], "previous slice", tol=3e-5)
    close(el(fr, "flat"), [0, 0], "flat point")
    k = (f2(1e-3 * d) - 2 * f2(0 * d) + f2(-1e-3 * d)) / 1e-6
    tel(fr, 1, k)
    tel(fr, 2, eig2(H))
    cell(fr, "u", d)
    cell(fr, "det H", H[0, 0] * H[1, 1] - H[0, 1] ** 2)
    ok((found(fr, "slice")["c"] == "in") == (k > 0), "slice colour follows the sign")
ok(eig2(bowl)[0] > 0 and cell(F[2], "verdict")[1] == "minimum", "bowl is a minimum")
ok(eig2(sad)[0] < 0 < eig2(sad)[1] and cell(F[5], "verdict")[1] == "saddle point", "saddle is a saddle")

# ---------------------------------------------------------------- report
for s in DATA:
    print(f"  {s['id']:<16} {len(s['frames'])} frames  {passed[s['id']]:>4} assertions")
print(f"  general {passed['general']}, past-question reuse {passed['pyq-reuse']} ({len(matrices)} past-question matrices compared, {unparsed} symbolic skipped)")
total = sum(passed.values())
if failed:
    print(f"viz_verify: {total} passed, {len(failed)} FAILED")
    for line_ in failed[:60]:
        print("  -", line_)
    sys.exit(1)
print(f"viz_verify: {total} assertions passed, 0 failed")
