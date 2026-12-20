#!/usr/bin/env python3
"""Recompute every number in the cheat sheet's tiny examples and shortcut tables with NumPy, and check that the card
still prints that result. Run: python3 -B tests/cheat_verify.py"""
import math
import pathlib
import sys

import numpy as np

DATA = pathlib.Path(__file__).resolve().parent.parent / "js/data/cheat"
checks, bad = 0, []


def ok(name, cond):
    global checks
    checks += 1
    if not cond:
        bad.append(name)


def near(name, got, want):
    ok(name, np.shape(got) == np.shape(want) and np.allclose(got, want))


def cov(points):
    x = np.array(points, float)
    d = x - x.mean(0)
    return d.T @ d / len(x)


def eig(m):
    """eigenvalues, largest first, with unit eigenvectors in the same order"""
    vals, vecs = np.linalg.eigh(np.array(m, float))
    return vals[::-1], vecs[:, ::-1]


def line_of(name, v, w):
    """v and w span the same line"""
    v, w = np.array(v, float), np.array(w, float)
    ok(name, np.isclose(abs(v @ w), np.linalg.norm(v) * np.linalg.norm(w)))


def pca():
    src = (DATA / "pca.js").read_text()

    def printed(*parts):
        for p in parts:
            ok("pca.js prints " + p, p in src)

    # covariance card
    pts = [(1, 2), (3, 4), (5, 6)]
    near("cov mean", np.mean(pts, 0), [3, 4])
    near("cov matrix", cov(pts), np.full((2, 2), 8 / 3))
    near("cov centred rows add to zero", (np.array(pts) - np.mean(pts, 0)).sum(0), [0, 0])
    printed(r"\frac13\begin{bmatrix}8&8\\8&8\end{bmatrix}")

    # eigenvalue card and its shortcut table
    near("eig example", eig([[5, 3], [3, 5]])[0], [8, 2])
    printed(r"$\lambda=8,\ 2$")
    near("a plus/minus b", eig([[7, -2], [-2, 7]])[0], [9, 5])
    near("rank one", eig([[4, 2], [2, 1]])[0], [5, 0])
    near("all entries c", eig(np.full((4, 4), 3.0))[0], [12, 0, 0, 0])
    m = np.array([[6, 2], [2, 3]], float)
    near("trace and det polynomial", np.sort(np.roots([1, -np.trace(m), np.linalg.det(m)])), np.sort(eig(m)[0]))

    # variance card
    c = np.array([[5, 4], [4, 5]], float)
    vals, vecs = eig(c)
    near("var eigenvalues", vals, [9, 1])
    near("var along first axis", np.array([1, 0]) @ c @ np.array([1, 0]), 5)
    near("var share", vals[0] / np.trace(c), 0.9)
    printed(r"$9/10=90\%$")

    # direction card
    pts = [(-2, -1), (0, 0), (2, 1)]
    near("direction data centred", np.mean(pts, 0), [0, 0])
    line_of("direction", eig(cov(pts))[1][:, 0], (2, 1))
    near("direction on one line", eig(cov(pts))[0][1], 0)
    printed(r"$w_1=\frac1{\sqrt5}(2,1)$")
    line_of("table b>0", eig([[5, 3], [3, 5]])[1][:, 0], (1, 1))
    line_of("table b<0", eig([[5, -3], [-3, 5]])[1][:, 0], (1, -1))
    line_of("table diagonal", eig([[5, 0], [0, 2]])[1][:, 0], (1, 0))
    vals, vecs = eig(m)
    line_of("general 2x2 formula", vecs[:, 0], (m[0, 1], vals[0] - m[0, 0]))

    # projection card (and its picture)
    mu, w, x = np.array([1, 1.0]), np.array([1, 1.0]) / np.sqrt(2), np.array([4, 2.0])
    z = w @ (x - mu)
    proj = mu + z * w
    near("score", z, 2 * np.sqrt(2))
    near("projection", proj, [3, 3])
    near("squared error", np.sum((x - proj) ** 2), 2)
    near("error is at a right angle", (x - proj) @ w, 0)
    printed(r"$\tilde x=(3,3)$", "squared error $2$")

    # reconstruction error card
    pts = np.array([(-1, 1), (0, 0), (1, 1)], float)
    mu, c = pts.mean(0), cov(pts)
    near("err mean", mu, [0, 2 / 3])
    near("err covariance", c, [[2 / 3, 0], [0, 2 / 9]])
    w = np.array([1, 0.0])
    rec = mu + np.outer((pts - mu) @ w, w)
    near("err equals dropped eigenvalue", np.mean(np.sum((pts - rec) ** 2, 1)), 2 / 9)
    near("kept plus lost", eig(c)[0].sum(), np.trace(c))
    printed(r"$J=\lambda_2=2/9\approx0.22$")

    # properties card: scores after rotating are uncorrelated
    rng = np.random.default_rng(0)
    raw = rng.standard_normal((50, 2))
    raw -= raw.mean(0)
    white = raw @ np.linalg.inv(np.linalg.cholesky(cov(raw))).T
    data = white @ np.linalg.cholesky(np.array([[5, 4], [4, 5.0]])).T
    near("props data covariance", cov(data), [[5, 4], [4, 5]])
    scores = data @ eig(cov(data))[1]
    near("score covariance", cov(scores), np.diag([9, 1]))
    printed(r"\begin{bmatrix}9&0\\0&1\end{bmatrix}$, total still $10$")

    # dual card
    a = np.array([[1, 1, 1], [-1, -1, -1]], float)
    g = a @ a.T
    near("dual gram", g, [[3, -3], [-3, 3]])
    lam, u = eig(g)
    near("dual eigenvalue", lam[0], 6)
    u0 = np.array([1, -1]) / np.sqrt(2)
    near("dual A^T u", a.T @ u0, np.sqrt(2) * np.ones(3))
    v = a.T @ u0 / np.sqrt(6)
    near("dual direction", v, np.ones(3) / np.sqrt(3))
    near("dual variance", v @ (a.T @ a / len(a)) @ v, 3)
    near("dual sigma squared over n", np.linalg.svd(a, compute_uv=False)[0] ** 2 / len(a), 3)
    printed(r"$v=\frac1{\sqrt3}(1,1,1)$, variance $6/2=3$")


def printed_in(file):
    src = (DATA / file).read_text()

    def printed(*parts):
        for p in parts:
            ok(file + " prints " + p, p in src)
    return printed


def optimization():
    printed = printed_in("optimization.js")
    # series card: coefficients to derivatives, and the series table checked numerically
    near("coeff times factorial", [c * math.factorial(k) for k, c in enumerate([1, 2, 3, 4])], [1, 2, 6, 24])
    printed(r"f'(0)=2,\ f''(0)=6,\ f'''(0)=24")
    s = 0.01
    for name, true, approx, order in [
            ("1/(1-x)", 1 / (1 - s), 1 + s + s**2 + s**3, 4), ("1/(1+x)", 1 / (1 + s), 1 - s + s**2 - s**3, 4),
            ("1/x at 1", 1 / (1 + s), 1 - s + s**2, 3), ("exp", math.exp(s), 1 + s + s**2 / 2 + s**3 / 6, 4),
            ("log1p", math.log1p(s), s - s**2 / 2 + s**3 / 3, 4), ("sin", math.sin(s), s - s**3 / 6, 4),
            ("cos", math.cos(s), 1 - s**2 / 2, 4)]:
        ok("series " + name, abs(true - approx) < 2 * s**order)
    near("approx", 10 + 5 * 0.1 + 0.5 * 2 * 0.1**2, 10.51)
    printed(r"f(5.1)\approx 10.51")
    near("gradient step", 10 + np.dot([1, 5, 7], np.subtract([2, 2, 2], [1, 2, 3])), 4)
    printed(r"f(2,2,2)\approx 4")
    near("saddle eigenvalues", eig([[2, 4], [4, 2]])[0], [6, -2])
    # closest point on y = 2x + 1 to (4, 0)
    x = np.linspace(-5, 5, 200001)
    best = x[np.argmin((x - 4)**2 + (2 * x + 1)**2)]
    near("closest point", [best, 2 * best + 1], [0.4, 1.8])
    printed(r"(0.4,\ 1.8)")
    x = np.linspace(0, 60, 600001)
    near("split", x[np.argmax(x**2 * (60 - x))], 40)
    printed(r"x=40,\ y=20")
    r = 1.7
    x = np.linspace(0, r, 200001)
    near("rectangle in semicircle", np.max(2 * x * np.sqrt(r * r - x * x)), r * r)
    x = np.linspace(0, 10, 100001)
    near("power split rule", x[np.argmax(x**3 * (10 - x)**2)], 3 * 10 / 5)

    def descend(grad, start, rates):
        p = np.array(start, float)
        for eta in rates:
            p = p - eta * np.array(grad(p), float)
        return p
    near("one step", descend(lambda p: (2 * p[0] - 4, 2 * p[1] - 2), (3, 2), [0.1]), [2.8, 1.8])
    printed(r"(2.8,\ 1.8)")
    g = lambda p: (2 * (p[0] - 1), 2 * (p[1] + 2))
    near("schedule step one", descend(g, (3, -1), [1]), [-1, -3])
    near("schedule step two", descend(g, (3, -1), [1, 0.5]), [1, -2])
    printed(r"(1,\,-2)")
    run = lambda eta, n: [4 * (1 - 2 * eta)**i for i in range(n)]
    near("rate halves", run(0.25, 3), [4, 2, 1])
    near("rate flips", run(1.0, 3), [4, -4, 4])
    near("rate one step", run(0.5, 2), [4, 0])
    ok("above 1/a diverges", abs(run(1.05, 20)[-1]) > 4)
    ok("between converges", abs(run(0.8, 40)[-1]) < 1e-3)


def complex_matrices():
    printed = printed_in("complex-matrices.js")
    star = lambda a: np.conj(np.array(a, complex)).T
    herm = lambda a: np.allclose(star(a), a)
    unit = lambda a: np.allclose(star(a) @ np.array(a, complex), np.eye(len(a)))
    x, y = np.array([1, 1j]), np.array([1j, 1])
    near("inner product", np.vdot(x, y), 0)
    near("norm", np.vdot(x, x), 2)
    ok("hermitian example", herm(np.array([[2, 1 + 1j], [1 - 1j, 3]])))
    a = np.array([[3, 1j], [-1j, 5]])
    near("hermitian det", a[0, 0] * a[1, 1] - a[0, 1] * a[1, 0], 14)
    near("hermitian eigenvalues", np.linalg.eigvalsh(a), [4 - 2**0.5, 4 + 2**0.5])
    printed(r"\lambda=4\pm\sqrt2")
    ok("k=3 unitary", unit(np.array([[2, -2 + 1j], [2 + 1j, 2]]) / 3))
    printed(r"$k=3$")
    near("length kept", np.sum(np.abs([2 + 1j, 1 - 2j, 3])**2), 19)
    printed(r"\lVert x\rVert^2=19")
    u = np.array([1, 1]) / 2**0.5
    h = np.eye(2) - 2 * np.outer(u, u)
    near("reflector", h, [[0, -1], [-1, 0]])
    ok("reflector both", herm(h) and unit(h))
    near("reflector eigenvalues", np.linalg.eigvalsh(h), [-1, 1])
    a, b = np.diag([1, -1]), np.array([[0, 1], [1, 0]])
    near("product", a @ b, [[0, 1], [-1, 0]])
    ok("product not hermitian", herm(a) and herm(b) and not herm(a @ b))
    ok("unitary sum fails", not unit(np.eye(2) * 2))
    ok("swap is both, not diagonal", herm(b) and unit(b))
    a = np.array([[0, 1], [-1, 0]])
    ok("normal not hermitian", np.allclose(a.T @ a, a @ a.T) and not herm(a))
    near("normal eigenvalues", np.sort_complex(np.linalg.eigvals(a)), [-1j, 1j])
    a = np.array([[1, 0, 1], [1, -1, 0], [0, 0, 1]])
    p = np.array([[0, 1, 0], [1, 0, 0], [0, 0, 1]])
    near("schur eigenvector", a @ [0, 1, 0], [0, -1, 0])
    near("schur form", p.T @ a @ p, [[-1, 1, 0], [0, 1, 1], [0, 0, 1]])
    printed(r"\begin{bmatrix}-1&1&0\\0&1&1\\0&0&1\end{bmatrix}")


def svd():
    printed = printed_in("svd.js")
    a = np.array([[3, 0], [4, 5]], float)
    r5, r2, r10 = 5**0.5, 2**0.5, 10**0.5
    s = np.array([3 * r5, r5])
    v1, v2 = np.array([1, 1]) / r2, np.array([1, -1]) / r2
    u1, u2 = np.array([1, 3]) / r10, np.array([3, -1]) / r10
    near("gram", a.T @ a, [[25, 20], [20, 25]])
    near("gram eigenvalues", eig(a.T @ a)[0], [45, 5])
    near("sigma", np.linalg.svd(a, compute_uv=False), s)
    near("u1", a @ v1 / s[0], u1)
    near("u2", a @ v2 / s[1], u2)
    near("v2 from u2", a.T @ u2 / s[1], v2)
    near("A^T u2", a.T @ u2, np.array([5, -5]) / r10)
    near("layers", s[0] * np.outer(u1, v1) + s[1] * np.outer(u2, v2), a)
    near("printed layers", 1.5 * np.array([[1, 1], [3, 3]]) + 0.5 * np.array([[3, -3], [-1, 1]]), a)
    near("condition number", s[0] / s[1], 3)
    near("sum of squares", np.sum(a**2), np.sum(s**2))
    near("product is det", s.prod(), abs(np.linalg.det(a)))
    ok("ellipse ratio", abs(67 / 22.4 - 3) < 0.05)
    ok("ellipse tilt", abs(np.degrees(np.arctan2(3, 1)) - 71.6) < 0.1)
    printed(r"u_1=(1,3)/\sqrt{10}", r"v_2=(1,-1)/\sqrt2", r"\kappa=3")
    b = np.array([[0, 1, 0], [1, 0, 0]])
    near("swap singular values", np.linalg.svd(b, compute_uv=False), [1, 1])
    sym = np.array([[1, 2], [2, -2.0]])
    near("symmetric abs eigenvalues", np.linalg.svd(sym, compute_uv=False), np.sort(abs(np.linalg.eigvalsh(sym)))[::-1])
    x, y = np.array([1, 2, 2.0]), np.array([3, 4.0])
    near("rank one", np.linalg.svd(np.outer(x, y), compute_uv=False), [15, 0])
    sig = np.zeros((5, 4))
    np.fill_diagonal(sig, [8, 5, 2, 0])
    out = sig @ [3, -2, 4, 1]
    near("action", out, [24, -10, 8, 0, 0])
    near("action length", out @ out, 740)
    printed("576+100+64=740")
    m = np.zeros((10, 7))
    np.fill_diagonal(m, [5, 3, 1, 0, 0, 0, 0])
    near("rank", np.linalg.matrix_rank(m), 3)
    near("nullity", m.shape[1] - np.linalg.matrix_rank(m), 4)
    printed("rank $=3$, null space dimension $=4$")


def quadratic_forms():
    printed = printed_in("quadratic-forms.js")
    a = np.array([[2, 6], [6, 7.0]])
    x = np.array([1.3, -0.7])
    near("form matrix", x @ a @ x, 2 * x[0]**2 + 12 * x[0] * x[1] + 7 * x[1]**2)
    printed(r"\begin{bmatrix}2&6\\6&7\end{bmatrix}")
    a = np.array([[1, -0.5], [-0.5, 1]])
    ok("pd example", np.all(eig(a)[0] > 0) and np.isclose(np.linalg.det(a), 0.75))
    for name, m, signs in [("nd", [[-2, 1], [1, -2]], (-1, -1)), ("indefinite", [[1, 2], [2, 1]], (1, -1)),
                           ("psd", [[1, 1], [1, 1]], (1, 0)), ("nsd", [[-1, 1], [1, -1]], (0, -1))]:
        near("class " + name, np.sign(np.round(eig(m)[0], 9)), list(signs))
    a = np.array([[4, 1, -1], [1, 2, 1], [1, -1, 2.0]])
    s = (a + a.T) / 2
    near("symmetric part", s, [[4, 1, 0], [1, 2, 0], [0, 0, 2]])
    near("leading minors", [np.linalg.det(s[:k, :k]) for k in (1, 2, 3)], [4, 7, 14])
    printed("$D=4,7,14$")
    near("nd minors alternate", np.sign([np.linalg.det(-s[:k, :k]) for k in (1, 2, 3)]), [-1, 1, -1])
    z = np.diag([1, 0, -1.0])
    ok("zero minors mislead", all(np.linalg.det(z[:k, :k]) >= 0 for k in (1, 2, 3)) and eig(z)[0][-1] < 0)
    a = np.array([[2, 1], [1, 2.0]])
    near("polynomial eigenvalues", eig(a @ a @ a + a)[0], [30, 2])
    printed(r"\lambda=30,\ 2")
    ok("minus identity", np.linalg.det(-np.eye(2)) > 0)
    b = np.array([[1, 2], [2, 4.0]])
    near("gram", b.T @ b, [[5, 10], [10, 20]])
    near("gram eigenvalues", eig(b.T @ b)[0], [25, 0])
    t = np.linspace(0, 2 * np.pi, 100001)
    c = np.array([np.cos(t), np.sin(t)])
    q = np.sum(c * (a @ c), 0)
    near("circle bounds", [q.min(), q.max()], [1, 3])
    ok("max direction", np.isclose(abs(c[0, np.argmax(q)]), 2**-0.5, atol=1e-4))
    printed(r"min $1$ at $\frac{(1,-1)}{\sqrt2}$")


def eigen_diagonalization():
    printed = printed_in("eigen-diagonalization.js")
    a = np.array([[1 + 1j, 2], [0, 3 + 1j]])
    near("triangular eigenvector 1", a @ [1, 0], (1 + 1j) * np.array([1, 0]))
    near("triangular eigenvector 2", a @ [1, 1], (3 + 1j) * np.array([1, 1]))
    printed(r"$v=(1,0)$ and $(1,1)$")
    near("a plus minus b", eig([[4, 3], [3, 4]])[0], [7, 1])
    near("row sum", np.array([[1, 2], [4, -1]]) @ [1, 1], [3, 3])
    v = np.array([-1, 2, 2.0])
    near("rank one eigenvalues", eig(np.outer(v, v))[0], [9, 0, 0])
    m = np.diag([2.0, 3, 5])
    near("det of 2A", np.linalg.det(2 * m), 240)
    printed(r"\det(2A)=240")
    m = np.array([[2, 1], [1, 3.0]])
    lam = eig(m)[0]
    near("shift", eig(m + 4 * np.eye(2))[0], lam + 4)
    near("power", eig(m @ m @ m)[0], lam**3)
    near("inverse", eig(np.linalg.inv(m))[0], np.sort(1 / lam)[::-1])
    m = np.array([[2, 4], [1, 2.0]])
    near("rank", np.linalg.matrix_rank(m), 1)
    near("singular eigenvalues", np.sort(np.linalg.eigvals(m).real)[::-1], [4, 0])

    def diagonalisable(x):
        x = np.array(x, float)
        vals = np.linalg.eigvals(x).real
        return all(len(x) - np.linalg.matrix_rank(x - l * np.eye(len(x))) == np.sum(np.isclose(vals, l)) for l in vals)
    grid = [([[1, 0], [0, 2]], True, True), ([[1, 1], [0, 1]], True, False),
            ([[1, 0], [0, 0]], False, True), ([[0, 1], [0, 0]], False, False)]
    for i, (g, inv, diag) in enumerate(grid):
        ok("grid %d" % i, (abs(np.linalg.det(g)) > 0) == inv and diagonalisable(g) == diag)
    a, p = np.array([[2, 1], [1, 2.0]]), np.array([[1, 1], [1, -1.0]])
    near("diagonalisation", p @ np.diag([3, 1]) @ np.linalg.inv(p), a)
    printed(r"A=P\begin{bmatrix}3&0\\0&1\end{bmatrix}P^{-1}")


pca()
optimization()
complex_matrices()
svd()
quadratic_forms()
eigen_diagonalization()
for b in bad:
    print("FAIL", b)
print("cheat_verify: %d checks, %d failed" % (checks, len(bad)))
sys.exit(1 if bad else 0)
