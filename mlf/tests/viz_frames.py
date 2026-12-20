#!/usr/bin/env python3
"""Computes every visualizer frame with numpy and writes js/data/viz.js. No plotted number is typed by hand.

    python3 -B tests/viz_frames.py     # rewrite js/data/viz.js
    python3 -B tests/viz_verify.py     # check the shipped file independently

All matrices, vectors, points and functions are small ones made for these lessons; none comes from a past question.
"""
import json
import pathlib

import numpy as np

OUT = pathlib.Path(__file__).resolve().parent.parent / "js" / "data" / "viz.js"


def r(v):
    v = round(float(v), 6)
    return 0.0 if v == 0 else v


def f(v, d=2):
    """A number as the reader sees it: at most d decimals, real minus sign."""
    s = f"{float(v):.{d}f}"
    if "." in s:
        s = s.rstrip("0").rstrip(".")
    if s in ("-0", ""):
        s = "0"
    return s.replace("-", "−")


def vec(v, d=2):
    return "(" + ", ".join(f(a, d) for a in v) + ")"


def mat(M, d=2):
    return "[" + " ; ".join("  ".join(f(a, d) for a in row) for row in M) + "]"


def cz(z, d=2):
    """A complex number as text."""
    z = complex(z)
    re, im = round(z.real, d), round(z.imag, d)
    if im == 0:
        return f(re, d)
    mag = "" if abs(im) == 1 else f(abs(im), d)
    if re == 0:
        return ("−" if im < 0 else "") + mag + "i"
    return f(re, d) + (" − " if im < 0 else " + ") + mag + "i"


# ---------- drawing primitives ----------
def _e(t, p, **kw):
    e = {"t": t, "p": p}
    e.update({k: v for k, v in kw.items() if v is not None})
    return e


def line(a, b, c="ink", dash=None, w=None, id=None):
    return _e("line", [r(a[0]), r(a[1]), r(b[0]), r(b[1])], c=c, dash=dash, w=w, id=id)


def arrow(a, b, c="ink", dash=None, w=None, id=None):
    return _e("arrow", [r(a[0]), r(a[1]), r(b[0]), r(b[1])], c=c, dash=dash, w=w, id=id)


def pt(p, c="ink", m=None, rad=None, ring=None, id=None):
    e = _e("pt", [r(p[0]), r(p[1])], c=c, m=m, ring=ring, id=id)
    if rad:
        e["r"] = rad
    return e


def path(ps, c="ink", dash=None, w=None, id=None):
    return _e("path", [[r(a), r(b)] for a, b in ps], c=c, dash=dash, w=w, id=id)


def poly(ps, c="in", id=None):
    return _e("poly", [[r(a), r(b)] for a, b in ps], c=c, id=id)


def text(p, s, c="ink", a=None, dx=None, dy=None, id=None):
    return _e("text", [r(p[0]), r(p[1])], s=s, c=c, a=a, dx=dx, dy=dy, id=id)


def right_angle(foot, d1, d2, size, c="mut", id="corner"):
    """The little square that marks a right angle at foot, between directions d1 and d2."""
    a = np.asarray(d1, float) / np.linalg.norm(d1) * size
    b = np.asarray(d2, float) / np.linalg.norm(d2) * size
    foot = np.asarray(foot, float)
    return path([foot + a, foot + a + b, foot + b], c, w=1.3, id=id)


def frame(el, tel, say, math, ax=None, mt=None):
    assert len(tel) == 3
    out = {"el": el, "tel": [list(t) for t in tel], "say": say, "math": [list(m) for m in math]}
    if ax:
        out["ax"] = ax
    if mt:
        out["mt"] = mt
    return out


def axes(x, y, xt=None, yt=None, xl=None, yl=None, eq=False, h=None):
    a = {"x": list(x), "y": list(y), "xt": list(xt or []), "yt": list(yt or [])}
    if xl:
        a["xl"] = xl
    if yl:
        a["yl"] = yl
    if eq:
        a["eq"] = True
    if h:
        a["h"] = h
    return a


def unit(deg):
    t = np.radians(deg)
    return np.array([np.cos(t), np.sin(t)])


def circle(n=73, rad=1.0):
    t = np.linspace(0, 2 * np.pi, n)
    return np.stack([rad * np.cos(t), rad * np.sin(t)], axis=1)


def rot(t):
    return np.array([[np.cos(t), -np.sin(t)], [np.sin(t), np.cos(t)]])


SPECS = []


def spec(**kw):
    SPECS.append(kw)


# ====================================================================
# Eigen 1: directions that only stretch
# ====================================================================
def eig_directions():
    A = np.array([[2.0, 1.0], [0.5, 1.5]])
    lam, V = np.linalg.eig(A)
    big, small = np.argmax(lam), np.argmin(lam)
    d1 = V[:, big] * np.sign(V[0, big])
    d2 = V[:, small] * np.sign(V[1, small])           # points up and to the left
    ang = lambda v: float(np.degrees(np.arctan2(v[1], v[0])))
    stops = [(0.0, "v", "Try v along the x-axis. A turns it: Av leaves the dashed line through v."),
             (90.0, "v", "Try v along the y-axis. A turns this one too, the other way round."),
             (ang(d1), "eig", f"At this angle Av lies on the same line as v. It is only stretched, {f(lam[big])} times."),
             (80.0, "v", "Move off that special angle and the turning comes straight back."),
             (ang(d2), "eig", f"A second special line. Here Av equals v: the stretch factor is {f(lam[small])}.")]
    frames = []
    for deg, kind, say in stops:
        v = unit(deg)
        w = A @ v
        turn = np.degrees(np.arctan2(v[0] * w[1] - v[1] * w[0], v @ w))
        eig = kind == "eig"
        el = [path(circle(), "mut", dash=1, w=1.2, id="circle"),
              line(-3 * v, 3 * v, "hi" if eig else "mut", dash=1, w=1.2, id="span"),
              arrow((0, 0), w, "out", w=3, id="Av"), arrow((0, 0), v, "in", w=2.6, id="v"),
              text(v, "v", "in", a="middle", dx=-12 if v[0] < 0 else -4, dy=18 if v[0] > .5 else -8, id="lv"),
              text(w, "Av", "out", dx=-30 if w[0] < 0 else 7, dy=8 if abs(np.linalg.norm(w) - 1) < 1e-6 else -8, id="lw")]
        frames.append(frame(el,
                            [("angle of v", f(deg, 1) + "°"), ("turn from v to Av", f(turn, 1) + "°"),
                             ("length |Av| / |v|", f(np.linalg.norm(w)))],
                            say,
                            [("A", mat(A)), ("v", vec(v)), ("Av", vec(w), "ok" if eig else "on")] +
                            ([("λ", f(lam[big if deg < 60 else small]), "ok")] if eig else [])))
    el = [path(circle(), "mut", dash=1, w=1.2, id="circle"),
          line(-3 * d1, 3 * d1, "hi", w=1.6, id="span"), line(-3 * d2, 3 * d2, "hi", w=1.6, id="span2"),
          arrow((0, 0), A @ d1, "out", w=3, id="Av"), arrow((0, 0), d1, "in", w=2.6, id="v"),
          arrow((0, 0), d2, "in", w=2.6, id="v2"),
          text(A @ d1, f"λ = {f(lam[big])}", "out", dx=-8, dy=-12, a="end", id="lw"),
          text(d2, f"λ = {f(lam[small])}", "in", dx=-8, dy=-6, a="end", id="l2")]
    frames.append(frame(el,
                        [("eigenvalues", f(lam[big]) + " and " + f(lam[small])), ("sum = trace", f(np.trace(A))),
                         ("product = det", f(np.linalg.det(A)))],
                        "Two lines are never turned. Those are the eigen-directions; each stretch factor is its eigenvalue.",
                        [("A", mat(A)), ("direction 1", "(2, 1)", "ok"), ("direction 2", "(−1, 1)", "ok")]))
    spec(id="eig-directions", topic="eigen-diagonalization", sec="s1", before=1,
         title="Which directions only stretch?", data="A = [2  1 ; 0.5  1.5], v has length 1",
         key=[["in", "input v"], ["out", "output Av"], ["hi", "line that is not turned"]],
         ax=axes((-3, 3), (-1.6, 2.4), [-2, -1, 0, 1, 2], [-1, 0, 1, 2], eq=True), frames=frames)


# ====================================================================
# Eigen 2: change to the eigenbasis, scale, change back
# ====================================================================
def eig_basis():
    A = np.array([[2.0, 1.0], [0.5, 1.5]])
    P = np.array([[2.0, 1.0], [1.0, -1.0]])
    D = np.linalg.inv(P) @ A @ P
    x = np.array([1.0, 2.0])
    c = np.linalg.solve(P, x)
    dc = D @ c
    y = P @ dc
    p1, p2 = P[:, 0], P[:, 1]
    lines = [line(-3 * p1, 3 * p1, "mut", dash=1, w=1.2, id="e1"), line(-5 * p2, 5 * p2, "mut", dash=1, w=1.2, id="e2")]

    def legs(co, col, tag):
        a = co[0] * p1
        b = a + co[1] * p2
        return [arrow((0, 0), a, col, dash=1, w=1.8, id=tag + "a"), arrow(a, b, col, dash=1, w=1.8, id=tag + "b")]

    xa = [arrow((0, 0), x, "in", w=2.8, id="x"), text(x, "x", "in", dx=-14, dy=-4, id="lx")]
    ya = [arrow((0, 0), y, "out", w=2.8, id="y"), text(y, "Ax", "out", dx=8, dy=-4, id="ly")]
    frames = [
        frame(lines + xa, [("x in x, y axes", vec(x)), ("eigen lines", "2 dashed"), ("goal", "find Ax")],
              "x is written in the usual axes. The dashed lines are the two eigen-directions of A.",
              [("p₁, λ = 2.5", vec(p1)), ("p₂, λ = 1", vec(p2)), ("x", vec(x), "on")]),
        frame(lines + legs(c, "in", "c") + xa,
              [("c₁ along p₁", f(c[0])), ("c₂ along p₂", f(c[1])), ("check c₁p₁ + c₂p₂", vec(P @ c))],
              "Step 1, apply P⁻¹: describe x by how far to walk along each eigen-direction.",
              [("P = [p₁ p₂]", mat(P)), ("c = P⁻¹x", vec(c), "on")]),
        frame(lines + legs(c, "in", "c") + legs(dc, "out", "d") + xa,
              [("new c₁", f"{f(D[0, 0])} × {f(c[0])} = {f(dc[0])}"), ("new c₂", f"{f(D[1, 1])} × {f(c[1])} = {f(dc[1])}"),
               ("turning", "none in this basis")],
              "Step 2, apply D: each coordinate is just multiplied by its own eigenvalue. Nothing mixes.",
              [("D", mat(D)), ("c = P⁻¹x", vec(c)), ("Dc", vec(dc), "on")]),
        frame(lines + legs(dc, "out", "d") + xa + ya,
              [("PDc in x, y", vec(y)), ("direct Ax", vec(A @ x)), ("equal?", "yes" if np.allclose(y, A @ x) else "no")],
              "Step 3, apply P: walk the new distances. You land exactly on Ax.",
              [("A", mat(A)), ("PDP⁻¹x", vec(y), "ok"), ("Ax", vec(A @ x), "ok")]),
    ]
    c2 = np.linalg.matrix_power(D, 2) @ c
    y2 = P @ c2
    frames.append(frame(lines + legs(c2, "out", "d") + ya +
                        [arrow((0, 0), y2, "hi", w=2.8, id="y2"), text(y2, "A²x", "hi", dx=-8, dy=16, a="end", id="l2")],
                        [("c₁ after 2 steps", f"{f(D[0, 0])}² × {f(c[0])} = {f(c2[0])}"),
                         ("c₂ after 2 steps", f(c2[1])), ("A²x", vec(y2))],
                        "Powers are now easy: Aᵏ only raises each eigenvalue to the power k, since Aᵏ = PDᵏP⁻¹.",
                        [("D²", mat(D @ D)), ("PD²c", vec(y2), "ok")]))
    spec(id="eig-basis", topic="eigen-diagonalization", sec="s4", before=2,
         title="Diagonalising is choosing better axes", data="A = [2  1 ; 0.5  1.5], x = (1, 2)",
         key=[["in", "x and its walk"], ["out", "after A"], ["mut", "eigen-directions"]],
         ax=axes((-3, 13), (-3, 8.5), [-2, 0, 2, 4, 6, 8, 10, 12], [-2, 0, 2, 4, 6, 8], eq=True), frames=frames)


# ====================================================================
# Complex 1: why x*Hx is real
# ====================================================================
def cm_hermitian():
    H = np.array([[1.5, 1 - 0.5j], [1 + 0.5j, 0.5]])
    x = np.array([1, 1 + 1j])

    def terms(M):
        return [np.conj(x[i]) * M[i, j] * x[j] for i, j in ((0, 0), (1, 1), (0, 1), (1, 0))]

    names = ["conj(x₁)·h₁₁·x₁", "conj(x₂)·h₂₂·x₂", "conj(x₁)·h₁₂·x₂", "conj(x₂)·h₂₁·x₁"]
    cols = ["in", "blue", "out", "hi"]
    xy = lambda z: (z.real, z.imag)
    axis = [line((-0.5, 0), (6.5, 0), "mut", w=1, id="real")]

    def chain(ts, upto, tag=""):
        el, s = [], 0j
        for k in range(upto):
            el.append(arrow(xy(s), xy(s + ts[k]), cols[k], w=2.6, id=f"t{k}"))
            s += ts[k]
        return el, s

    ts = terms(H)
    says = ["The first diagonal term is |x₁|² times a real entry, so it stays on the real axis.",
            "The second diagonal term is real for the same reason. Two steps, no height gained.",
            "An off-diagonal term can be complex: this step climbs above the real axis.",
            "Its partner is the conjugate, because h₂₁ = conj(h₁₂). It comes down by the same height."]
    frames = []
    for k in range(4):
        el, s = chain(ts, k + 1)
        mid = s - ts[k] / 2
        el += [pt(xy(s), "ink", rad=4, id="sum"),
               text(xy(mid), cz(ts[k]), cols[k], a="middle", dy=22 if ts[k].imag <= 0 else -12, dx=0 if ts[k].imag == 0 else (26 if ts[k].imag < 0 else -26), id="lt"),
               text(xy(s), "sum " + cz(s), "ink", a="middle", dy=-14 if k != 2 else -30, id="ls")]
        frames.append(frame(axis + el,
                            [("entry used", ["h₁₁", "h₂₂", "h₁₂", "h₂₁"][k]), ("this step", cz(ts[k])), ("running sum", cz(s))],
                            says[k],
                            [("H", "[1.5  1−0.5i ; 1+0.5i  0.5]"), ("x", "(1, 1+i)")] +
                            [(names[j], cz(ts[j]), "on" if j == k else None) for j in range(k + 1)]))
    total = np.vdot(x, H @ x)
    el, s = chain(ts, 4)
    frames.append(frame(axis + el + [pt(xy(s), "ok", rad=6, ring=1, id="sum"),
                                     text(xy(s), "x*Hx = " + cz(total), "ok", a="end", dx=8, dy=26, id="ls")],
                        [("x*Hx", cz(total)), ("imaginary part", f(total.imag)), ("x*x", f(np.vdot(x, x).real))],
                        "Up and down cancel, so x*Hx is real for every x. That is why Hermitian eigenvalues are real.",
                        [("H = H*", "yes", "ok"), ("x*Hx", cz(total), "ok"),
                         ("eigenvalues of H", ", ".join(f(v, 3) for v in np.linalg.eigvalsh(H)))]))
    G = H.copy()
    G[1, 0] = G[0, 1]
    ts = terms(G)
    total = np.vdot(x, G @ x)
    el, s = chain(ts, 4)
    frames.append(frame(axis + el + [pt(xy(s), "bad", rad=6, ring=1, id="sum"),
                                     text(xy(s), "x*Gx = " + cz(total), "bad", a="end", dy=22, id="ls")],
                        [("x*Gx", cz(total)), ("imaginary part", f(total.imag)), ("G = G*?", "no")],
                        "Break the mirror: set g₂₁ = g₁₂, not its conjugate. The heights no longer cancel.",
                        [("G", "[1.5  1−0.5i ; 1−0.5i  0.5]", "bad"), (names[2], cz(ts[2])), (names[3], cz(ts[3]), "on"),
                         ("x*Gx", cz(total), "bad")]))
    spec(id="cm-hermitian", topic="complex-matrices", sec="s2", before=2,
         title="Why x*Hx always lands on the real axis", data="x*Hx = four terms, one for each entry of H, drawn tip to tail",
         key=[["in", "h₁₁ term"], ["blue", "h₂₂ term"], ["out", "h₁₂ term"], ["hi", "h₂₁ term"]],
         ax=axes((-0.5, 6.5), (-2.5, 1.5), [0, 1, 2, 3, 4, 5, 6], [-2, -1, 0, 1], xl="real", yl="imaginary", eq=True), frames=frames)


# ====================================================================
# Complex 2: a unitary matrix keeps the length
# ====================================================================
def cm_unitary():
    U = np.array([[0.6, 0.8j], [0.8j, 0.6]])
    M = np.array([[1, 0.8j], [0.8j, 1]])
    z = np.array([2, 1], complex)
    w = U @ z
    xy = lambda q: (q.real, q.imag)
    total = float(np.vdot(z, z).real)

    def vecs(v, names, cols, ghost):
        el = []
        if ghost:
            el += [arrow((0, 0), xy(z[i]), "mut", dash=1, w=1.4, id=f"g{i}") for i in range(2)]
        for i in range(2):
            el.append(arrow((0, 0), xy(v[i]), cols[i], w=2.8, id=f"v{i}"))
        return el

    def frm(el, v, say, extra, state="on"):
        sq = np.abs(v) ** 2
        return frame(el, [("|first|²", f(sq[0])), ("|second|²", f(sq[1])), ("total length²", f(sq.sum()))], say, extra)

    f0 = vecs(z, None, ["in", "blue"], False) + [text(xy(z[0]), "z₁ = 2", "in", dy=18, a="middle", id="l0"),
                                                 text(xy(z[1]), "z₂ = 1", "blue", dy=-10, a="middle", id="l1")]
    frames = [frm(f0, z, "A vector with two complex entries is two arrows. Its length² adds both squared arrow lengths.",
                  [("U", "[0.6  0.8i ; 0.8i  0.6]"), ("z", "(2, 1)", "on"), ("z*z", f(total))])]
    a, b = U[0, 0] * z[0], U[0, 1] * z[1]
    el = [arrow(xy(z[0] * 0), xy(a), "mut", w=2, id="p0"), arrow(xy(a), xy(a + b), "hi", w=2, id="p1")]
    el += [arrow((0, 0), xy(w[0]), "in", w=2.8, id="v0"),
           text(xy(a), "0.6 z₁", "mut", dy=18, a="middle", id="la"),
           text(xy(a + b / 2), "0.8i z₂", "hi", dx=9, dy=4, id="lb"),
           text(xy(w[0]), "w₁", "in", dx=-8, dy=-8, a="end", id="l0")]
    frames.append(frame(el, [("0.6 × z₁", cz(a)), ("0.8i × z₂", cz(b)), ("w₁", cz(w[0]))],
                        "Row 1 builds w₁. Multiplying by i turns an arrow by a quarter turn, so the second piece goes up.",
                        [("row 1 of U", "(0.6, 0.8i)"), ("z", "(2, 1)"), ("w₁", cz(w[0]), "on")]))
    c, d = U[1, 0] * z[0], U[1, 1] * z[1]
    el = [arrow((0, 0), xy(c), "hi", w=2, id="p0"), arrow(xy(c), xy(c + d), "mut", w=2, id="p1"),
          arrow((0, 0), xy(w[1]), "blue", w=2.8, id="v1"),
          text(xy(c * 0.5), "0.8i z₁", "hi", dx=-9, dy=4, a="end", id="la"),
          text(xy(c + d / 2), "0.6 z₂", "mut", a="middle", dy=-10, id="lb"),
          text(xy(w[1]), "w₂", "blue", dx=8, dy=0, id="l1")]
    frames.append(frame(el, [("0.8i × z₁", cz(c)), ("0.6 × z₂", cz(d)), ("w₂", cz(w[1]))],
                        "Row 2 builds w₂ the same way: first up by 0.8i z₁, then right by 0.6 z₂.",
                        [("row 2 of U", "(0.8i, 0.6)"), ("z", "(2, 1)"), ("w₂", cz(w[1]), "on")]))
    el = vecs(w, None, ["in", "blue"], True) + [text(xy(w[0]), "w₁", "in", dx=8, dy=4, id="l0"),
                                               text(xy(w[1]), "w₂", "blue", dx=8, dy=-4, id="l1"),
                                               text(xy(z[0]), "old z₁", "mut", dy=18, a="middle", id="la")]
    frames.append(frm(el, w, "Each arrow changed its length, yet the squared lengths still add to 5. That is U*U = I at work.",
                      [("Uz", "(" + cz(w[0]) + ", " + cz(w[1]) + ")", "ok"), ("‖Uz‖²", f(np.vdot(w, w).real), "ok"), ("‖z‖²", f(total), "ok")]))
    q = M @ z
    el = vecs(q, None, ["in", "blue"], True) + [text(xy(q[0]), "(Mz)₁", "in", dx=8, dy=-8, id="l0"),
                                               text(xy(q[1]), "(Mz)₂", "blue", dx=8, dy=-8, id="l1"),
                                               text(xy(z[0]), "old z₁", "mut", dy=18, a="middle", id="la")]
    frames.append(frm(el, q, "Change the 0.6 entries to 1. The columns are no longer unit length, and the total length² grows.",
                      [("M", "[1  0.8i ; 0.8i  1]", "bad"), ("‖Mz‖²", f(np.vdot(q, q).real), "bad"), ("‖z‖²", f(total))]))
    spec(id="cm-unitary", topic="complex-matrices", sec="s4", before=1,
         title="A unitary matrix keeps the length", data="U = [0.6  0.8i ; 0.8i  0.6], z = (2, 1)",
         key=[["in", "first entry"], ["blue", "second entry"], ["hi", "piece turned by i"]],
         ax=axes((-1.5, 3.5), (-1, 2.5), [-1, 0, 1, 2, 3], [-1, 0, 1, 2], xl="real", yl="imaginary", eq=True), frames=frames)


# ====================================================================
# Quadratic forms 1: level curves, bowl to saddle
# ====================================================================
def level(A, c, lo, hi, n=61):
    """Points x = r u(t) with x'Ax = c for t in [lo, hi] degrees."""
    out = []
    for t in np.linspace(lo, hi, n):
        u = unit(t)
        out.append(u * np.sqrt(c / (u @ A @ u)))
    return out


def qf_level():
    frames = []
    stops = [(0.0, "Positive definite", "With no cross term, q = 4 is an ellipse. Walk any way from 0 and q goes up: a bowl."),
             (2.0, "Positive definite", "A cross term tilts and stretches the ellipse. Both eigenvalues are still positive."),
             (3.0, "Positive semidefinite", "One eigenvalue reaches 0. The ellipse opens into two parallel lines: a flat-bottomed trough."),
             (4.0, "Indefinite", "One eigenvalue is negative. Now q = 4 and q = −4 are separate curves: a saddle.")]
    for b, kind, say in stops:
        A = np.array([[2.0, b], [b, 4.5]])
        lam, V = np.linalg.eigh(A)
        el = []
        v_small = V[:, 0] * np.sign(V[1, 0] or 1)
        v_big = V[:, 1] * np.sign(V[0, 1] if abs(V[0, 1]) > 1e-9 else 1)
        if b < 3:
            el.append(path(level(A, 4, 0, 360, 121), "in", w=2.6, id="plus"))
        elif b == 3:
            along = np.array([-3.0, 2.0])
            for k, s in enumerate((1, -1)):
                base = np.array([s * np.sqrt(2), 0.0])
                el.append(path([base - along, base + along], "in", w=2.6, id=["plus", "plus2"][k]))
        else:
            for c, col, tag in ((4, "in", "plus"), (-4, "out", "minus")):
                ts = np.linspace(0, 360, 1441)
                good = np.array([np.sign(c) * (unit(t) @ A @ unit(t)) > 0.05 for t in ts[:-1]])
                start = int(np.argmin(good))
                runs, cur = [], []
                for k in range(len(good)):
                    i = (start + k) % len(good)
                    if good[i]:
                        cur.append(ts[i])
                    elif cur:
                        runs.append(cur)
                        cur = []
                if cur:
                    runs.append(cur)
                assert len(runs) == 2
                for j, run in enumerate(runs):
                    a0, a1 = run[0], run[-1] + (360 if run[-1] < run[0] else 0)
                    ps = [p for p in level(A, c, a0, a1, 241) if abs(p[0]) <= 4 and abs(p[1]) <= 3]
                    el.append(path(ps, col, w=2.6, id=tag + ("" if j == 0 else "2")))
            el.append(text((-3.4, 2.5), "q = −4", "out", id="lm"))
        # eigen-directions
        for k, (v, l) in enumerate(((v_small, lam[0]), (v_big, lam[1]))):
            el.append(arrow((0, 0), 1.3 * v, "hi", w=2, id=f"e{k}"))
        el += [text((2.0, 2.5), "q = 4", "in", id="lp"),
               text((-3.8, -2.7), f"q = 2x² + {f(2 * b)}xy + 4.5y²" if b else "q = 2x² + 4.5y²", "ink", id="lq")]
        det = np.linalg.det(A)
        frames.append(frame(el,
                            [("det A", f(det)), ("smaller λ", f(lam[0], 3)), ("larger λ", f(lam[1], 3))],
                            say,
                            [("A", mat(A)), ("b", f(b), "on"), ("class", kind, "ok" if lam[0] > 1e-9 else "bad" if lam[0] < -1e-9 else "on")]))
    spec(id="qf-level", topic="quadratic-forms", sec="s2", before=1,
         title="From bowl to trough to saddle", data="A = [2  b ; b  4.5], curves where xᵀAx = ±4",
         key=[["in", "q = 4"], ["out", "q = −4"], ["hi", "eigen-directions"]],
         ax=axes((-4, 4), (-3, 3), [-3, -2, -1, 0, 1, 2, 3], [-2, -1, 0, 1, 2], eq=True), frames=frames)


# ====================================================================
# Quadratic forms 2: values on the unit circle are trapped between eigenvalues
# ====================================================================
def qf_circle():
    A = np.array([[4.2, 1.6], [1.6, 1.8]])
    lam, V = np.linalg.eigh(A)
    q = lambda t: float(unit(t) @ A @ unit(t))
    curve = [(t, q(t)) for t in np.linspace(0, 180, 181)]
    top = float(np.degrees(np.arctan2(V[1, 1], V[0, 1])) % 180)
    low = float(np.degrees(np.arctan2(V[1, 0], V[0, 0])) % 180)
    stops = [(0.0, "Walk round the unit circle and record q = xᵀAx. At 0° it equals the top-left entry."),
             (90.0, "At 90° it equals the bottom-right entry. The diagonal entries are only two samples."),
             (top, "The highest value is the largest eigenvalue, reached when x is its eigenvector."),
             (low, "The lowest value is the smallest eigenvalue, at right angles to the first direction."),
             (150.0, "Every other direction lands in between: λ min ≤ xᵀAx ≤ λ max when x has length 1.")]
    frames = []
    for i, (t, say) in enumerate(stops):
        x = unit(t)
        v = q(t)
        special = i in (2, 3)
        el = [line((0, lam[1]), (180, lam[1]), "out", dash=1, w=1.5, id="max"),
              line((0, lam[0]), (180, lam[0]), "blue", dash=1, w=1.5, id="min"),
              path(curve, "in", w=2.4, id="q"),
              line((t, 0), (t, v), "hi", dash=1, w=1.4, id="drop"),
              pt((t, v), "hi", rad=6, ring=1 if special else None, id="dot"),
              text((90, lam[1]), f"λ max = {f(lam[1])}", "out", a="middle", dy=-7, id="lmax"),
              text((64, lam[0]), f"λ min = {f(lam[0])}", "blue", a="middle", dy=17, id="lmin")]
        frames.append(frame(el,
                            [("angle of x", f(t, 1) + "°"), ("xᵀAx", f(v)), ("gap below λ max", f(max(0, lam[1] - v)))],
                            say,
                            [("A", mat(A)), ("x", vec(x), "on"), ("Ax", vec(A @ x)), ("xᵀAx", f(v), "ok" if special else "on")]))
    spec(id="qf-circle", topic="quadratic-forms", sec="s4", before=4,
         title="How big can xᵀAx get on the unit circle?", data="A = [4.2  1.6 ; 1.6  1.8], x = (cos θ, sin θ)",
         key=[["in", "xᵀAx"], ["out", "λ max"], ["blue", "λ min"]],
         ax=axes((0, 180), (0, 6), [0, 30, 60, 90, 120, 150, 180], [0, 1, 2, 3, 4, 5, 6], xl="angle θ (degrees)", yl="xᵀAx"), frames=frames)


# ====================================================================
# SVD 1: unit circle -> rotate, stretch, rotate
# ====================================================================
def svd_parts():
    U = np.array([[0.8, -0.6], [0.6, 0.8]])
    S = np.diag([2.0, 0.5])
    Vt = np.array([[0.6, 0.8], [-0.8, 0.6]])
    return U, S, Vt


def svd_circle():
    U, S, Vt = svd_parts()
    A = U @ S @ Vt
    V = Vt.T
    C = circle()
    stages = [(np.eye(2), "Start: the unit circle, with two special input arrows v₁ and v₂ at right angles."),
              (Vt, "Vᵀ only rotates. It turns v₁ and v₂ onto the axes. No length changes."),
              (S @ Vt, "Σ only stretches along the axes: 2 times across, half as much up. The circle is now an ellipse."),
              (A, "U only rotates. The finished ellipse is exactly A applied to the circle."),
              (A, "So σ₁ = 2 is the longest radius and σ₂ = 0.5 the shortest, along u₁ and u₂.")]
    frames = []
    for i, (M, say) in enumerate(stages):
        img = C @ M.T
        a1, a2 = M @ V[:, 0], M @ V[:, 1]
        last = i == 4
        el = [path(C, "mut", dash=1, w=1.2, id="ref"), path(img, "out" if i >= 2 else "in", w=2.6, id="shape"),
              arrow((0, 0), a1, "hi", w=2.6, id="a1"), arrow((0, 0), a2, "blue", w=2.6, id="a2")]
        names = [("v₁", "v₂"), ("Vᵀv₁", "Vᵀv₂"), ("σ₁e₁", "σ₂e₂"), ("Av₁", "Av₂"), ("σ₁u₁", "σ₂u₂")][i]
        for k, (a, nm, col) in enumerate(((a1, names[0], "hi"), (a2, names[1], "blue"))):
            out = a / np.linalg.norm(a)
            tip = a + 0.22 * out
            el.append(text(tip, nm, col, a="middle" if abs(out[0]) < .45 else ("start" if out[0] > 0 else "end"), dy=4, id=f"l{k}"))
        lens = np.linalg.norm(img, axis=1)
        cells = [("v₁", "v₂"), ("Vᵀv₁", "Vᵀv₂"), ("ΣVᵀv₁", "ΣVᵀv₂"), ("UΣVᵀv₁", "UΣVᵀv₂"), ("Av₁", "Av₂")][i]
        frames.append(frame(el,
                            [("longest radius", f(lens.max())), ("shortest radius", f(lens.min())),
                             ("area ÷ circle", f(abs(np.linalg.det(M))))],
                            say,
                            [("A", mat(A))] +
                            ([[("Vᵀ", mat(Vt), "on")], [("Σ", mat(S), "on")], [("U", mat(U), "on")],
                              [("σ₁, σ₂", f"{f(S[0, 0])}, {f(S[1, 1])}", "ok")]][i - 1] if i else []) +
                            [(cells[0], vec(a1), None if i else "on"), (cells[1], vec(a2), None if i else "on")]))
    spec(id="svd-circle", topic="svd", sec="s1", before=2,
         title="A circle becomes an ellipse: Vᵀ, then Σ, then U", data="A = [1.2  1.1 ; 0.4  1.2] = U Σ Vᵀ",
         key=[["hi", "first singular direction"], ["blue", "second"], ["out", "stretched shape"]],
         ax=axes((-2.6, 2.6), (-1.7, 1.7), [-2, -1, 0, 1, 2], [-1, 0, 1], eq=True), frames=frames)


# ====================================================================
# SVD 2: rank drops when a singular value reaches zero
# ====================================================================
def svd_rank():
    U, _, Vt = svd_parts()
    v1, v2 = Vt[0], Vt[1]
    x1 = 0.5 * v1 + 0.2 * v2
    x2 = x1 - 1.2 * v2
    C = circle()
    frames = []
    stops = [(0.5, "Two non-zero singular values: the ellipse has area, and different inputs give different outputs."),
             (0.25, "Shrink σ₂. The ellipse gets thinner and the two outputs move closer together."),
             (0.05, "σ₂ is nearly 0. The two outputs are almost the same point."),
             (0.0, "σ₂ = 0: the plane is squashed onto one line. Rank 1, and v₂ is sent to 0.")]
    for s2, say in stops:
        A = U @ np.diag([2.0, s2]) @ Vt
        y1, y2 = A @ x1, A @ x2
        rank = int(np.linalg.matrix_rank(A))
        el = [path(C @ A.T, "out", w=2.6, id="shape"),
              line(x1, x2, "mut", dash=1, w=1.4, id="seg"),
              arrow((0, 0), v2, "blue", w=2.4, id="v2"), text(v2, "v₂", "blue", dx=-8, dy=-5, a="end", id="lv2"),
              pt(x1, "in", rad=5, id="x1"), pt(x2, "in", m="s", rad=5, id="x2"),
              text(x1, "p", "in", dx=-9, dy=-5, a="end", id="l1"), text(x2, "r", "in", dx=9, dy=12, id="l2"),
              line(y1, y2, "hi", dash=1, w=1.4, id="gap"),
              pt(y1, "out", rad=5, ring=1 if rank == 1 else None, id="y1"), pt(y2, "out", m="s", rad=4, id="y2")]
        if rank == 1:
            el.append(text(y1, "Ap = Ar", "out", dx=2, dy=-17, id="ly"))
        else:
            el += [text(y1, "Ap", "out", dx=-6, dy=-11, a="end", id="ly"), text(y2, "Ar", "out", dx=9, dy=12, id="ly2")]
        frames.append(frame(el,
                            [("σ₂", f(s2)), ("rank, nullity", f"{rank}, {2 - rank}"), ("gap Ap to Ar", f(np.linalg.norm(y1 - y2)))],
                            say,
                            [("A", mat(A)), ("singular values", f"2, {f(s2)}", "on"), ("A v₂", vec(A @ v2), "ok" if rank == 1 else "on")]))
    A = U @ np.diag([2.0, 0.0]) @ Vt
    el = [line(-2.2 * U[:, 0], 2.2 * U[:, 0], "out", w=2.4, id="shape"),
          line(-1.9 * v2, 1.9 * v2, "blue", w=2.4, id="seg"),
          line(-1.9 * v1, 1.9 * v1, "in", dash=1, w=1.6, id="row"),
          right_angle((0, 0), v1, v2, 0.2),
          text(2.2 * U[:, 0], "column space: u₁", "out", a="end", dy=-9, id="ly"),
          text(1.6 * v2, "null space: v₂", "blue", dx=8, dy=-3, id="lv2"),
          text(-1.75 * v1, "row space: v₁", "in", dx=9, dy=8, id="l1")]
    frames.append(frame(el,
                        [("rank = non-zero σ", "1"), ("nullity = 2 − rank", "1"), ("v₁ · v₂", f(v1 @ v2))],
                        "SVD names the spaces: v₁ spans the row space, v₂ the null space, u₁ the column space.",
                        [("row space", vec(v1), "ok"), ("null space", vec(v2), "ok"), ("column space", vec(U[:, 0]), "ok")]))
    spec(id="svd-rank", topic="svd", sec="s4", before=3,
         title="When σ₂ hits zero, a direction collapses", data="A = U diag(2, σ₂) Vᵀ, applied to the circle and to points p, r",
         key=[["in", "inputs"], ["out", "outputs"], ["blue", "v₂ direction"]],
         ax=axes((-2.6, 2.6), (-1.7, 1.7), [-2, -1, 0, 1, 2], [-1, 0, 1], eq=True), frames=frames)


# ====================================================================
# PCA 1: variance of the shadows
# ====================================================================
PCA_X = np.array([[-2.5, -1.5], [-1.5, -0.5], [-0.5, -1.0], [0.5, 1.0], [1.5, 0.5], [2.5, 1.5]])


def pca_variance():
    X = PCA_X
    assert np.allclose(X.mean(axis=0), 0)
    C = X.T @ X / len(X)
    lam, V = np.linalg.eigh(C)
    best = float(np.degrees(np.arctan2(V[1, 1], V[0, 1])) % 180)
    stops = [(0.0, "Drop each point straight onto the x-axis. The spread of these shadows is the variance along it."),
             (90.0, "On the y-axis the shadows bunch up: much less variance is kept."),
             (135.0, "This line runs across the cloud. The shadows nearly collapse: almost nothing is kept."),
             (60.0, "Turn towards the long side of the cloud and the shadows spread out again."),
             (best, "The widest spread. This direction is PC1, and its variance is the largest eigenvalue of C."),
             ((best + 90) % 180, "At right angles to PC1 is PC2, with the smallest eigenvalue. The two add to the total variance.")]
    frames = []
    for i, (deg, say) in enumerate(stops):
        u = unit(deg)
        s = X @ u
        feet = np.outer(s, u)
        var = float(np.mean(s ** 2))
        el = [line(-3.2 * u, 3.2 * u, "hi", w=2, id="axis")]
        for k, (p, q) in enumerate(zip(X, feet)):
            el += [line(p, q, "mut", dash=1, w=1.2, id=f"d{k}"), pt(q, "out", rad=4, id=f"f{k}"), pt(p, "in", rad=5, id=f"x{k}")]
        frames.append(frame(el,
                            [("direction angle", f(deg, 1) + "°"), ("variance on line", f(var, 3)),
                             ("share of total", f(100 * var / np.trace(C), 1) + "%")],
                            say,
                            [("C = XᵀX / 6", mat(C, 3)), ("u", vec(u, 3), "on"),
                             ("uᵀCu", f(u @ C @ u, 3), "ok" if i >= 4 else "on")]))
    spec(id="pca-variance", topic="pca", sec="s2", before=2,
         title="Which line keeps the most variance?", data="6 centred points; variance divides by n = 6",
         key=[["in", "data"], ["out", "shadows"], ["hi", "chosen line"]],
         ax=axes((-3.6, 3.6), (-2.4, 2.4), [-3, -2, -1, 0, 1, 2, 3], [-2, -1, 0, 1, 2], eq=True), frames=frames)


# ====================================================================
# PCA 2: orthogonal projection and reconstruction error
# ====================================================================
def pca_projection():
    mu = np.array([1.0, 1.0])
    x = np.array([2.0, 4.0])
    u = np.array([0.8, 0.6])
    d = x - mu
    best = float(u @ d)
    base = [line(mu - 2.2 * u, mu + 4.6 * u, "mut", dash=1, w=1.4, id="pc"),
            pt(mu, "ink", rad=4, id="mu"), text(mu, "mean", "ink", dy=17, dx=4, id="lmu"),
            pt(x, "in", rad=6, id="x"), text(x, "x = (2, 4)", "in", dx=-10, dy=-8, a="end", id="lx")]
    frames = [frame(base + [arrow(mu, x, "in", w=2.2, id="d")],
                    [("x − mean", vec(d)), ("direction u", vec(u)), ("length of u", f(np.linalg.norm(u)))],
                    "Centre first: work with the arrow from the mean to the point. The dashed line is the component u.",
                    [("mean", vec(mu)), ("x − μ", vec(d), "on"), ("u", vec(u))])]
    for t, say in ((1.0, "Stop 1 unit along u. The leftover arrow still leans along the line, so you can get closer."),
                   (4.0, "Stop 4 units along u. Now you have overshot: the leftover leans backwards."),
                   (best, "At t = uᵀ(x − μ) the leftover meets the line at a right angle. No point on the line is closer.")):
        p = mu + t * u
        res = x - p
        right = abs(res @ u) < 1e-9
        el = base + [arrow(mu, p, "out", w=3, id="t"), line(p, x, "hi", dash=1, w=2, id="res"),
                     pt(p, "out", rad=5, ring=1 if right else None, id="p")]
        if right:
            el.append(right_angle(p, -u, res, 0.3))
        el += [text(p, "x̂" if right else "stop", "out", dx=10, dy=14, id="lp"),
               text((p + x) / 2, f"error {f(np.linalg.norm(res))}", "hi", dx=9, dy=0, id="lr")]
        frames.append(frame(el,
                            [("t along u", f(t)), ("leftover · u", f(res @ u)), ("squared error", f(res @ res))],
                            say,
                            [("μ + t u", vec(p), "ok" if right else "on"), ("leftover", vec(res)),
                             ("leftover · u", f(res @ u), "ok" if right else "bad")]))
    p = mu + best * u
    res = x - p
    el = base + [arrow(mu, p, "out", w=3, id="t"), arrow(p, x, "hi", w=2.6, id="res"), pt(p, "out", rad=5, id="p"),
                 arrow(mu, x, "in", w=2.2, id="d"), right_angle(p, -u, res, 0.3),
                 text((mu + p) / 2, f"kept {f(best)}", "out", dx=9, dy=15, id="lp"),
                 text((p + x) / 2, f"lost {f(np.linalg.norm(res))}", "hi", dx=9, dy=0, id="lr")]
    frames.append(frame(el,
                        [("|x − μ|²", f(d @ d)), ("kept: t²", f(best ** 2)), ("lost: error²", f(res @ res))],
                        "Pythagoras: total = kept + lost. Keeping the most variance is the same as losing the least.",
                        [("t = uᵀ(x−μ)", f(best), "ok"), ("x̂ = μ + t u", vec(p), "ok"),
                         ("t² + error²", f"{f(best ** 2)} + {f(res @ res)} = {f(d @ d)}", "ok")]))
    spec(id="pca-projection", topic="pca", sec="s4", before=2,
         title="Projection: the closest point on the component", data="mean (1, 1), u = (0.8, 0.6), x = (2, 4)",
         key=[["in", "data point"], ["out", "kept part"], ["hi", "error"]],
         ax=axes((-1, 6), (0, 4.8), [0, 1, 2, 3, 4, 5], [1, 2, 3, 4], eq=True), frames=frames)


# ====================================================================
# Optimization 1: directional derivative and the gradient
# ====================================================================
def opt_gradient():
    F = lambda p: 0.5 * p[0] ** 2 + 1.5 * p[1] ** 2
    p = np.array([2.0, 1.0])
    g = np.array([p[0], 3 * p[1]])
    gu = g / np.linalg.norm(g)
    tan = np.array([-gu[1], gu[0]])
    level_val = F(p)
    ell = [(np.sqrt(2 * level_val) * np.cos(t), np.sqrt(level_val / 1.5) * np.sin(t)) for t in np.linspace(0, 2 * np.pi, 121)]
    base = [path(ell, "mut", w=1.6, id="level"), text((-3.25, 2.6), f"level curve f = {f(level_val)}", "mut", id="llev")]
    stops = [(np.array([1.0, 0.0]), "∂f/∂x", "Step only in x. The rate of change is the partial derivative ∂f/∂x = x."),
             (np.array([0.0, 1.0]), "∂f/∂y", "Step only in y. This rate is ∂f/∂y = 3y. Here it is steeper."),
             (tan, "along curve", "Step along the level curve: to first order f does not change at all."),
             (gu, "∇f direction", "Step along the gradient: no direction climbs faster. The rate equals |∇f|."),
             (-gu, "−∇f direction", "Step against the gradient: the fastest way down. This is the gradient descent direction.")]
    frames = []
    for i, (u, name, say) in enumerate(stops):
        rate = float(g @ u)
        el = list(base)
        if i >= 2:
            el.append(line(p - 1.6 * tan, p + 1.6 * tan, "blue", dash=1, w=1.4, id="tan"))
            el.append(arrow(p, p + 0.4 * g, "out", w=2.2, id="g"))
            el.append(text(p + 0.4 * g, "∇f (drawn × 0.4)", "out", a="end", dx=14, dy=-9, id="lg"))
        if i != 3:
            el.append(arrow(p, p + u, "hi", w=3, id="u"))
        else:
            el.append(arrow(p, p + u, "hi", w=3.4, id="u"))
        el.append(pt(p, "in", rad=5, id="p"))
        el.append(text(p, "(2, 1)", "in", dx=3, dy=27, id="lp"))
        if i != 3:
            el.append(text(p + u, "u", "hi", a="middle", dx=11 if u[0] >= 0 else -15, dy=14 if u[1] <= 0.5 else 4, id="lu"))
        h = 0.1
        change = F(p + h * u) - F(p)
        frames.append(frame(el,
                            [("direction", name), ("rate ∇f · u", f(rate, 3)), ("f change, step 0.1", f(change, 3))],
                            say,
                            [("∇f(2, 1)", vec(g), "ok" if i >= 3 else None), ("u, length 1", vec(u, 3), "on"),
                             ("0.1 × rate", f(h * rate, 3)), ("exact change", f(change, 3))]))
    spec(id="opt-gradient", topic="optimization", sec="s2", before=4,
         title="Which way does f climb fastest?", data="f(x, y) = 0.5x² + 1.5y² at the point (2, 1)",
         key=[["hi", "step direction u"], ["out", "gradient"], ["blue", "tangent to level curve"]],
         ax=axes((-3.4, 4), (-1.8, 3), [-3, -2, -1, 0, 1, 2, 3], [-1, 0, 1, 2], eq=True), frames=frames)


# ====================================================================
# Optimization 2: Hessian curvature along slices
# ====================================================================
def opt_hessian():
    bowl = np.array([[2.5, 0.5], [0.5, 1.5]])
    sad = np.array([[1.0, 2.0], [2.0, -0.5]])
    ts = np.linspace(-1.6, 1.6, 81)

    def slice_(H, u):
        k = float(u @ H @ u)
        return [(t, 0.5 * k * t * t) for t in ts], k

    def eig_dirs(H):
        lam, V = np.linalg.eigh(H)
        out = []
        for i in range(2):
            v = V[:, i]
            out.append(v * np.sign(v[0] if abs(v[0]) > 1e-9 else v[1]))
        return lam, out

    lb, vb = eig_dirs(bowl)
    ls, vs = eig_dirs(sad)
    stops = [(bowl, np.array([1.0, 0.0]), "x-direction", None, "Cut the surface along x through the flat point. The slice curves upward: uᵀHu is positive."),
             (bowl, vb[0], "weakest direction", None, "Even the flattest slice bends upward. Both eigenvalues are positive, so this point is a minimum."),
             (bowl, vb[1], "sharpest direction", vb[0], "The sharpest slice has curvature λ max. Every other slice lies between the two: a bowl."),
             (sad, np.array([1.0, 0.0]), "x-direction", None, "A new Hessian. Along x it still curves upward, which can fool you."),
             (sad, vs[0], "downhill direction", np.array([1.0, 0.0]), "Along this direction it curves downward: uᵀHu is negative."),
             (sad, vs[1], "uphill direction", vs[0], "Up one way and down another: a saddle point, because the eigenvalues have opposite signs.")]
    frames = []
    for i, (H, u, name, ghost, say) in enumerate(stops):
        pts, k = slice_(H, u)
        lam = np.linalg.eigvalsh(H)
        el = []
        if ghost is not None:
            gp, gk = slice_(H, ghost)
            el += [path(gp, "mut", dash=1, w=1.6, id="ghost"),
                   text((-1.38, 3.3), f"dashed: previous, {f(gk, 3)}", "mut", id="lg")]
        el += [path(pts, "in" if k > 0 else "out", w=2.8, id="slice"), pt((0, 0), "ink", rad=5, id="flat"),
               text((0, -3.3), "curvature uᵀHu = " + f(k, 3), "in" if k > 0 else "out", a="middle", id="lk")]
        kind = "minimum" if lam[0] > 0 else "saddle point"
        frames.append(frame(el,
                            [("slice", name), ("uᵀHu", f(k, 3)), ("eigenvalues", f(lam[0], 3) + ", " + f(lam[1], 3))],
                            say,
                            [("H", mat(H)), ("u", vec(u, 3), "on"), ("det H", f(np.linalg.det(H))),
                             ("verdict", kind if i in (2, 5) else "keep cutting", ("ok" if lam[0] > 0 else "bad") if i in (2, 5) else None)]))
    spec(id="opt-hessian", topic="optimization", sec="s3", before=2,
         title="The Hessian is curvature in every direction", data="slice g(t) = f(t·u) ≈ ½ (uᵀHu) t² at a point with ∇f = 0",
         key=[["in", "bends up"], ["out", "bends down"], ["mut", "previous slice"]],
         ax=axes((-1.6, 1.6), (-4, 4), [-1, 0, 1], [-3, -2, -1, 0, 1, 2, 3], xl="distance t along u", yl="f", h=250), frames=frames)


def build():
    SPECS.clear()
    for fn in (eig_directions, eig_basis, cm_hermitian, cm_unitary, qf_level, qf_circle,
               svd_circle, svd_rank, pca_variance, pca_projection, opt_gradient, opt_hessian):
        fn()
    body = ",\n".join(json.dumps(s, ensure_ascii=False, separators=(",", ":")) for s in SPECS)
    return ("/* Generated by tests/viz_frames.py (numpy). Do not edit by hand. */\n"
            "window.VIZ_DATA=[\n" + body + "\n];\n")


if __name__ == "__main__":
    OUT.write_text(build(), encoding="utf-8")
    print(f"viz_frames: {len(SPECS)} visualizers, {sum(len(s['frames']) for s in SPECS)} frames -> {OUT.name} ({OUT.stat().st_size // 1024} KB)")
