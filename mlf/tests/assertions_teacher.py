"""Checks the computed values in js/data/teacher.js (class parts and One-Shot Board slides) and in the maths
tool boxes of the lessons. The slide checks need node on PATH to read the data."""
import sympy as sp
M, I, s = sp.Matrix, sp.I, sp.sqrt
n = 0
def ok(*c):
    global n
    for x in c:
        n += 1; assert bool(x), n
def eig(A): return sorted([sp.nsimplify(sp.simplify(k)) for k, m in M(A).eigenvals().items() for _ in range(m)], key=lambda v: float(sp.re(v)))
x, y, z, l = sp.symbols('x y z l')

# eigenvalues
A = M([[5, 2], [1, 4]])
ok(A*M([2, 1]) == 6*M([2, 1]), A*M([1, 0]) == M([5, 1]), A*M([1, -1]) == 3*M([1, -1]), A.trace() == 9, A.det() == 18, eig(A) == [3, 6])
ok(sp.diag(1, 2, 4).det() == 8, (3*sp.diag(1, 2, 4)).det() == 216, eig([[1, 2, 2], [2, 4, 4], [2, 4, 4]]) == [0, 0, 9])
ok(M([[3, 6], [1, 2]]).rank() == 1, eig([[3, 6], [1, 2]]) == [0, 5])
ok(not M([[4, 1], [0, 4]]).is_diagonalizable(), M([[2, 5], [0, 3]]).is_diagonalizable())
B = M([[2, 1, 0], [1, 2, 0], [0, 0, 5]])
ok(sp.expand(B.charpoly(l).as_expr() - (l**3 - 9*l**2 + 23*l - 15)) == 0, eig(B) == [1, 3, 5])

# complex
u, v = M([1, I]), M([I, 1])
ok((u.H*u)[0] == 2, sp.simplify((u.H*v)[0]) == 0)
ok(M([[0, I], [I, 0]]).H != M([[0, I], [I, 0]]), eig([[2, 1 - I], [1 + I, 3]]) == [1, 4])
Mm = M([[1, 1 + I], [1 - I, -1]])
ok(sp.simplify(Mm.H*Mm - 3*sp.eye(2)) == sp.zeros(2), 3**2 + sp.Abs(4*I)**2 == 25)
T = M([[2, 3], [0, 2]]); ok(T*T.H != T.H*T)

# quadratic forms
Q = M([[2, 3], [3, -1]]); ok((M([1, 1]).T*Q*M([1, 1]))[0] == 7, 2 + 6 - 1 == 7)
ok(M([[3, 6], [6, 12]]).det() == 0, M([[3, 6], [6, 12]]).trace() == 15)
D = M([[3, 1, 0], [1, 2, 1], [0, 1, 2]]); ok(D[:1, :1].det() == 3, D[:2, :2].det() == 5, D.det() == 7)
ok(eig([[2, 1], [1, 2]]) == [1, 3], M([[1, 2], [2, 4], [3, 6]]).rank() == 1)

# svd
S = M([[2, 2, 0], [1, -1, 0]])
ok(S*S.T == sp.diag(8, 2), sum(e*e for e in S) == 10, S.T*M([1, 0])/(2*s(2)) == M([1, 1, 0])/s(2), S.T*M([0, 1])/s(2) == M([1, -1, 0])/s(2), S*M([0, 0, 1]) == sp.zeros(2, 1))
ok(8**2 + 3**2 == 73, 5**2 + 6**2 == 61, sorted(M([[-4, 0], [0, 1]]).singular_values(), reverse=True) == [4, 1])

# pca
P = [M([1, 2]), M([3, 3]), M([5, 7])]; mu = sum(P, sp.zeros(2, 1))/3
C = sum(((p - mu)*(p - mu).T for p in P), sp.zeros(2))/3
ok(mu == M([3, 4]), C == M([[8, 10], [10, 14]])/3, C.trace() == sp.Rational(22, 3))
ok((M([0, 4]) + M([2, 0]) + M([4, 2]))/3 == M([2, 2]), eig([[5, -2], [-2, 5]]) == [3, 7], M([[5, -2], [-2, 5]])*M([1, -1]) == 7*M([1, -1]), eig([[4, 4], [4, 4]]) == [0, 8])
ok(M([2, 3]) - M([1, 1]) == M([1, 2]), M([3, 5]) - M([1, 1]) == 2*M([1, 2]))
w = M([1, 1])/s(2); q = M([4, 2]) - M([2, 2]); zz = w.dot(q); t = M([2, 2]) + zz*w
ok(zz == s(2), t == M([3, 3]), (M([4, 2]) - t).dot(M([4, 2]) - t) == 2)

# optimisation
ok(sp.diff(x*y**2, x).subs({x: 2, y: 3}) == 9, sp.diff(x*y**2, y).subs({x: 2, y: 3}) == 12)
ok(sp.Rational(3) + sp.Rational(4, 10) - sp.Rational(1, 100) == sp.Rational(339, 100), 4 + 2*sp.Rational(1, 10) + (-1)*sp.Rational(-2, 10) == sp.Rational(44, 10))
ok(M([[2, 4], [4, 2]]).det() == -12, sp.solve(sp.diff((x - 2)**2 + (x + 2)**2, x), x) == [0], sp.solve(sp.diff(x**2*(12 - x), x), x) == [0, 8])
f = x**2 + y**2 - 2*x; p = [sp.Integer(3), sp.Integer(2)]
for want in ([2, 1], [sp.Rational(3, 2), sp.Rational(1, 2)]):
    g = [sp.diff(f, a).subs({x: p[0], y: p[1]}) for a in (x, y)]; p = [p[i] - g[i]/4 for i in (0, 1)]; ok(p == want)
ok(0 - sp.Rational(1, 10)*sp.diff((x - 4)**2, x).subs(x, 0) == sp.Rational(4, 5), 1 - 2*5*sp.Rational(1, 10) == 0)

# lesson tool boxes
ok(M([[2, 1, 0], [1, 3, 1], [0, 1, 2]]).det() == 8, set(sp.solve(l**2 - 6*l + 7, l)) == {3 - s(2), 3 + s(2)})
N = M([[1, 2, 1], [2, 4, 0], [3, 6, 1]]); ok(N.rank() == 2, N*M([-2, 1, 0]) == sp.zeros(3, 1))
ok(M([1, 1, 1]).cross(M([1, -1, 0])) == M([1, 1, -2]), sp.maximum(x*s(4 - x**2), x, sp.Interval(0, 2)) == 2)
g = x**2*y + sp.log(x*y); G = [sp.diff(g, a).subs({x: 1, y: 2}) for a in (x, y)]
ok(G == [5, sp.Rational(3, 2)], 1 - G[0]/10 == sp.Rational(1, 2), 2 - G[1]/10 == sp.Rational(37, 20))
# ---------- One-Shot Board slides: every formula and matrix rule, slide by slide ----------
import json, os, re, subprocess

HERE = os.path.dirname(os.path.abspath(__file__))
DUMP = 'global.APP={};eval(require("fs").readFileSync(process.argv[1],"utf8"));process.stdout.write(JSON.stringify(APP.teacher))'
T = json.loads(subprocess.check_output(['node', '-e', DUMP, os.path.join(HERE, '..', 'js', 'data', 'teacher.js')]))
CHECKS = {}


def slide(topic, i, *printed):
    """Registers the check of one slide. `printed` are pieces that must appear on it, so a changed number is noticed."""
    def add(fn):
        CHECKS[(topic, i)] = (fn, printed)
        return fn
    return add


def Z(A):
    return all(sp.simplify(sp.expand_complex(e)) == 0 for e in A)


E, SV, CP, QF, OP = 'eigen-diagonalization', 'svd', 'complex-matrices', 'quadratic-forms', 'optimization'
a, b, c, d, t = sp.symbols('a b c d t')
M2 = M([[a, b], [c, d]])


@slide(E, 0, r'$(12,6)$', r'$(5,1)$', r'$Av=\lambda v')
def e0():
    ok(A*M([2, 1]) == M([12, 6]) == 6*M([2, 1]), A*M([1, 0]) == M([5, 1]), M([[5, 1], [1, 0]]).det() != 0)


@slide(E, 1, r'$(-1,\;2)$', r'$(1,-1)$')
def e1():
    ok(sp.expand((M2 - l*sp.eye(2)).det() - (l**2 - M2.trace()*l + M2.det())) == 0)
    ok((A - 6*sp.eye(2)).row(0) == M([[-1, 2]]), (A - 3*sp.eye(2)).row(0) == M([[2, 2]]), Z((A - 3*sp.eye(2))*M([1, -1])), Z((A - 6*sp.eye(2))*M([2, 1])))


@slide(E, 2, r'$c^n\det A$', r'$\lambda_i+c$')
def e2():
    K = M([[4, 1, 0], [2, 3, 1], [0, 1, 5]])
    ev = [complex(k) for k in sp.Poly(K.charpoly(l).as_expr(), l).nroots(40)]
    import math
    ok(abs(sum(ev) - K.trace()) < 1e-9, abs(math.prod(ev) - K.det()) < 1e-7, (c*K).det().expand() == c**3*K.det())
    ok(abs(math.prod(k + 2 for k in ev) - (K + 2*sp.eye(3)).det()) < 1e-7)
    ok((A + 2*sp.eye(2)).eigenvals() == {5: 1, 8: 1}, (A**3).eigenvals() == {27: 1, 216: 1})


@slide(E, 3, r'$n-1$', r'\begin{bmatrix}0&1\\0&0\end{bmatrix}')
def e3():
    v = M([1, 2, 2]); R = v*v.T; N = M([[3, 6], [1, 2]]); J = M([[0, 1], [0, 0]])
    ok(R.rank() == 1, len(R.nullspace()) == 2, R.eigenvals() == {9: 1, 0: 2}, N.rank() == 1, len(N.nullspace()) == 1, N.det() == 0)
    ok(J.rank() == 1, J.eigenvals() == {0: 2})


@slide(E, 4, r'$A=PDP^{-1}$')
def e4():
    P, D = A.diagonalize()
    ok(P*D*P.inv() == A, M([[4, 0], [0, 4]]).is_diagonalizable(), not M([[4, 1], [0, 4]]).is_diagonalizable())
    ok(len((M([[4, 1], [0, 4]]) - 4*sp.eye(2)).nullspace()) == 1, M([[0, 0], [0, 1]]).det() == 0, M([[0, 0], [0, 1]]).is_diagonal())


@slide(E, 5, r'$S_2=23$', r'-\det A=0')
def e5():
    G = M(3, 3, sp.symbols('g0:9'))
    S2 = sum(G.extract([i, j], [i, j]).det() for i, j in ((0, 1), (0, 2), (1, 2)))
    ok(sp.expand((l*sp.eye(3) - G).det() - (l**3 - G.trace()*l**2 + S2*l - G.det())) == 0)
    ok(B.trace() == 9 == 1 + 3 + 5, 3 + 5 + 15 == 23, B.det() == 15, sum(B.extract([i, j], [i, j]).det() for i, j in ((0, 1), (0, 2), (1, 2))) == 23)


@slide(CP, 0, r'$(1+i)^2=2i$')
def c0():
    x_ = M([1, I]); P = M([[1, I], [2, 1 - I]]); Q_ = M([[I, 0], [1, 3]])
    ok((x_.T*x_)[0] == 0, (x_.H*x_)[0] == 2, Z((P*Q_).H - Q_.H*P.H), sp.Abs(1 + I)**2 == 2, sp.expand((1 + I)**2) == 2*I)


@slide(CP, 1, r'$A^*=A$')
def c1():
    H1 = M([[2, I], [-I, 2]]); S1 = M([[0, I], [I, 0]])
    ok(H1.H == H1, H1.T != H1, S1.T == S1, S1.H != S1, all(sp.im(k) == 0 for k in H1.eigenvals()), set(S1.eigenvals()) == {I, -I})
    v1, v3 = [m[2][0] for m in H1.eigenvects()]
    ok(sp.simplify((v1.H*v3)[0]) == 0)


@slide(CP, 2, r'$\lVert Ux\rVert=\lVert x\rVert$')
def c2():
    U = M([[1, I], [I, 1]])/s(2); x_ = M([2 + I, 3])
    ok(Z(U.H*U - sp.eye(2)), sp.simplify((U*x_).norm() - x_.norm()) == 0, all(sp.simplify(sp.Abs(k) - 1) == 0 for k in U.eigenvals()))
    K = M([[1, 1 + I], [1 - I, -1]])/s(3); ok(Z(K.H*K - sp.eye(2)))


@slide(CP, 3, r'A^2=I')
def c3():
    X = M([[0, 1], [1, 0]]); Zm = M([[1, 0], [0, -1]]); Id = sp.eye(2)
    ok(X.H == X, X.H*X == Id, X**2 == Id, set(X.eigenvals()) == {1, -1}, (2*Id).H*(2*Id) != Id)
    ok((X + Zm).H == X + Zm, X*Zm != Zm*X, (X*Zm).H != X*Zm, Z((X*Zm).H*(X*Zm) - Id), (X*X).H == X*X)


@slide(CP, 4, r'$A=UTU^*')
def c4():
    A_ = M([[3, 1], [-1, 1]]); u1 = M([1, -1])/s(2); u2 = M([1, 1])/s(2); U = u1.row_join(u2); Tm = sp.simplify(U.H*A_*U)
    ok(A_*u1 == 2*u1, Z(U.H*U - sp.eye(2)), Tm[1, 0] == 0, Tm[0, 0] == 2, Tm[1, 1] == 2)
    N_ = M([[2, 3], [0, 2]]); ok(N_*N_.H != N_.H*N_)


@slide(QF, 0, r'$a_{12}=a_{21}=3$')
def q0():
    v = M([x, y]); ok(sp.expand((v.T*M([[2, 3], [3, -1]])*v)[0] - (2*x**2 + 6*x*y - y**2)) == 0)
    G = M([[a, b], [c, d]]); ok(sp.expand((v.T*G*v)[0] - (v.T*((G + G.T)/2)*v)[0]) == 0)


@slide(QF, 1, r'\text{all }\lambda_i>0')
def q1():
    import itertools
    for p, q, r_ in itertools.product(range(-3, 4), repeat=3):
        K = M([[p, q], [q, r_]]); ev = [float(sp.re(k.evalf())) for k, m in K.eigenvals().items() for _ in range(m)]
        det, tr = K.det(), K.trace()
        if det < 0:
            assert min(ev) < 0 < max(ev), K
        elif det > 0:
            assert (min(ev) > 0) if p > 0 else (max(ev) < 0), K
        elif tr > 0:
            assert min(ev) > -1e-9, K
        elif tr < 0:
            assert max(ev) < 1e-9, K
    ok(True)


@slide(QF, 2, r'\operatorname{diag}(0,-1)')
def q2():
    P_ = M([[3, 1, 0], [1, 2, 1], [0, 1, 2]]); N_ = -P_
    minors = lambda K: [K[:k, :k].det() for k in (1, 2, 3)]
    ok(all(m > 0 for m in minors(P_)), P_.is_positive_definite, [sp.sign(m) for m in minors(N_)] == [-1, 1, -1], N_.is_negative_definite)
    Dg = sp.diag(0, -1); ok(Dg[:1, :1].det() == 0, Dg.det() == 0, Dg.is_negative_semidefinite)


@slide(QF, 3, r'$(x-2y)^2$')
def q3():
    Q1 = lambda p, q, r_: p**2 - 3*q**2 + r_**2
    ok(Q1(1, 0, 0) == 1, Q1(0, 1, 0) == -3, ((x - 2*y)**2).subs({x: 2, y: 1}) == 0, M([[1, -2], [-2, 4]]).is_positive_semidefinite)
    ok(not M([[0, 1], [1, 5]]).is_positive_semidefinite, not M([[0, 0], [0, 5]]).is_positive_definite)


@slide(QF, 4, r'$12$')
def q4():
    K = M([[2, 1], [1, 2]]); g = sp.simplify((M([sp.cos(t), sp.sin(t)]).T*K*M([sp.cos(t), sp.sin(t)]))[0])
    ok(sp.simplify(g - (2 + sp.sin(2*t))) == 0, K.eigenvals() == {1: 1, 3: 1}, 4*1 == 4, 4*3 == 12)
    G = M([[1, 2], [2, 4], [3, 6]]); Gi = M([[1, 0], [0, 1], [1, 1]])
    ok((G.T*G).is_positive_semidefinite, (G.T*G).det() == 0, (Gi.T*Gi).is_positive_definite)


@slide(SV, 0, r'$-4,\;1$', r'$4,\;1$')
def s0():
    N_ = M([[-4, 0], [0, 1]]); ok(set(N_.eigenvals()) == {-4, 1}, sorted(N_.singular_values(), reverse=True) == [4, 1])
    ok(sum(e*e for e in S) == sum(k**2 for k in S.singular_values()))


U2, V3, Sg = sp.eye(2), M([[1, 1, 0], [1, -1, 0], [0, 0, s(2)]])/s(2), M([[2*s(2), 0, 0], [0, s(2), 0]])


@slide(SV, 1, r'$AA^T$', r'$A^TA$')
def s1():
    ok(Z(U2*Sg*V3.T - S))
    for i in (0, 1):
        sig = Sg[i, i]; u_, v_ = U2[:, i], V3[:, i]
        ok(Z(S*v_ - sig*u_), Z(S.T*u_/sig - v_), Z(S*S.T*u_ - sig**2*u_), Z(S.T*S*v_ - sig**2*v_), Z(S*(-v_) - sig*(-u_)))


@slide(SV, 2, r'$U^TU=I')
def s2():
    ok(Z(U2.T*U2 - sp.eye(2)), Z(V3.T*V3 - sp.eye(3)), M([1, 1]).norm() == s(2))


@slide(SV, 3, r'\text{nullity}=n-r')
def s3():
    G = M([[1, 2, 1], [2, 4, 0], [3, 6, 1]])
    ok(G.rank() == sum(1 for k in G.evalf().singular_values() if abs(k) > 1e-8), len(G.nullspace()) == 3 - G.rank(), len(G.T.nullspace()) == 3 - G.rank())
    for n_ in G.nullspace():
        ok(all(Z(M([(r_.T.dot(n_))])) for r_ in G.rowspace()))


@slide(SV, 4, r'$73$', r'$8u_1$')
def s4():
    c1, c2 = 2, -1; ok(c1*4 == 8, c2*3 == -3, c1**2 + c2**2 == 5, (c1*4)**2 + (c2*3)**2 == 73)


PTS = [M([1, 2]), M([3, 3]), M([5, 7])]
MU = sum(PTS, sp.zeros(2, 1))/3


@slide('pca', 0, r'$(-2,-2)$', r'$(3,4)$')
def p0():
    ok(MU == M([3, 4]), [p_ - MU for p_ in PTS] == [M([-2, -2]), M([0, -1]), M([2, 3])], sum((p_ - MU for p_ in PTS), sp.zeros(2, 1)) == sp.zeros(2, 1))


def cov(pts):
    m_ = sum(pts, sp.zeros(2, 1))/len(pts)
    return sum(((p_ - m_)*(p_ - m_).T for p_ in pts), sp.zeros(2))/len(pts)


@slide('pca', 1, r'\tfrac{14}3', r'\tfrac1n')
def p1():
    K = cov(PTS); ok(K[0, 0] == sp.Rational(8, 3), K[1, 1] == sp.Rational(14, 3), K[0, 1] == sp.Rational(10, 3), cov([p_ + M([10, 10]) for p_ in PTS]) == K)


@slide('pca', 2, r'$70\%$')
def p2():
    K = M([[5, -2], [-2, 5]]); ok(K*M([1, -1]) == 7*M([1, -1]), K*M([1, 1]) == 3*M([1, 1]), sp.Rational(7, K.trace()) == sp.Rational(7, 10))
    ok(M([[a, b], [b, a]]).eigenvals() == {a - b: 1, a + b: 1})


@slide('pca', 3, r'x_2-x_1')
def p3():
    L = [M([1, 1]), M([2, 3]), M([3, 5])]; w_ = (L[1] - L[0])/(L[1] - L[0]).norm(); m_ = sum(L, sp.zeros(2, 1))/3
    ok(cov(L).det() == 0, all(Z(m_ + w_*w_.dot(p_ - m_) - p_) for p_ in L))


@slide('pca', 4, r'$(3,3)$', r'$\sqrt2$')
def p4():
    m_, w_, p_ = M([2, 2]), M([1, 1])/s(2), M([4, 2]); z_ = w_.dot(p_ - m_)
    ok(z_ == s(2), m_ + z_*w_ == M([3, 3]))
    import numpy as np
    K = np.array(cov(PTS).tolist(), dtype=float); ev, vec = np.linalg.eigh(K); top = vec[:, -1]
    D_ = np.array([list(p_ - MU) for p_ in PTS], dtype=float)
    err = np.sum((D_ - np.outer(D_ @ top, top))**2)/3
    ok(abs(err - ev[0]) < 1e-12)


@slide('pca', 5, r'\sqrt\lambda', r'$\lambda/n$')
def p5():
    D_ = M([[1, 0, 2, 0], [-1, 1, 0, 0], [0, -1, -2, 0]])      # 3 centred samples in the rows, 4 features
    ok(all(sum(D_.col(j)) == 0 for j in range(4)), D_.rank() <= 2)
    import numpy as np
    N = np.array(D_.tolist(), dtype=float); vals, vecs = np.linalg.eigh(N @ N.T)
    for lam, u_ in zip(vals, vecs.T):
        if lam < 1e-9:
            continue
        v_ = N.T @ u_ / np.sqrt(lam)
        ok(abs(np.linalg.norm(v_) - 1) < 1e-9, np.linalg.norm(N.T @ N @ v_ - lam*v_) < 1e-9, abs(np.sum((N @ v_)**2)/3 - lam/3) < 1e-9)


@slide(OP, 0, r'$2x+3y$', r'3e^{3x}')
def o0():
    f_ = x**2 + 3*x*y; ok(sp.diff(f_, x) == 2*x + 3*y, sp.diff(f_, y) == 3*x, sp.diff(sp.exp(3*x), x) == 3*sp.exp(3*x))


@slide(OP, 1, r'$3.39$', r'$3.4$')
def o1():
    dd = sp.Rational(1, 10); ok(3 + 4*dd == sp.Rational(34, 10), 3 + 4*dd - dd**2 == sp.Rational(339, 100), sp.diff(2 + x + 5*x**2, x, 2) == 10)


@slide(OP, 2, r'\text{saddle}')
def o2():
    ok(sp.diff(x**3, x).subs(x, 0) == 0, (x**3).subs(x, -1) < 0 < (x**3).subs(x, 1), M([[2, 0], [0, 2]]).is_positive_definite, M([[2, 4], [4, 2]]).is_indefinite)


@slide(OP, 3, r'$2x^2+8$', r'$(0,2)$', r'$2\sqrt2$')
def o3():
    D_ = (x - 2)**2 + (x + 2 - 0)**2
    ok(sp.expand(D_) == 2*x**2 + 8, sp.solve(sp.diff(D_, x), x) == [0], D_.subs(x, 0) == 8, s(8) == 2*s(2))


@slide(OP, 4, r'$(1.5,0.5)$', r'$(4,4)$')
def o4():
    f_ = x**2 + y**2 - 2*x; p_ = [sp.Integer(3), sp.Integer(2)]
    for g_, nxt in (([4, 4], [2, 1]), ([2, 2], [sp.Rational(3, 2), sp.Rational(1, 2)])):
        got = [sp.diff(f_, v_).subs({x: p_[0], y: p_[1]}) for v_ in (x, y)]
        p_ = [p_[k] - got[k]/4 for k in (0, 1)]; ok(got == g_, p_ == nxt)


@slide(OP, 5, r'$r=1-2a\eta', r'0<\eta<1/a')
def o5():
    eta = sp.Symbol('eta')
    ok(sp.expand(x - eta*sp.diff(a*x**2, x) - (1 - 2*a*eta)*x) == 0)
    for av in (sp.Rational(1, 2), 1, 5):
        for k in range(1, 40):
            et = sp.Rational(k, 20)/av; rr = 1 - 2*av*et
            assert (abs(rr) < 1) == (0 < et < sp.Integer(1)/av), (av, et)
    ok(1 - 2*a*(1/(2*a)) == 0, sp.simplify(1 - 2*a*(1/a)) == -1)


def words(line):
    return len(re.sub(r'\$[^$]*\$', ' m ', line).split())


for topic, data in T.items():
    ok(len(data['board']) == len(data['parts']))
    for i, sl in enumerate(data['board']):
        text = json.dumps(sl, ensure_ascii=False).replace('\\\\', '\\')
        assert (topic, i) in CHECKS, 'slide without a check: %s %d' % (topic, i)
        fn, printed = CHECKS[(topic, i)]
        for piece in printed:
            assert piece in text, '%s slide %d no longer prints %s' % (topic, i + 1, piece)
        fn()
        for line in sl['chain']:
            assert words(line) <= 12, '%s slide %d: long bullet %r' % (topic, i + 1, line)
        assert all(len(r_) == 3 for r_ in sl['contrast']['rows']) and len(sl['contrast']['head']) == 2
        assert text.count('$') % 2 == 0 and all(sl[k] for k in ('title', 'ask', 'plain', 'rule', 'trap')) and len(sl['cue']) == 2
ok(sum(len(v['board']) for v in T.values()) == len(CHECKS))
print('board: %d slides checked' % len(CHECKS))
print("teacher: %d computed values, 0 problems" % n)
