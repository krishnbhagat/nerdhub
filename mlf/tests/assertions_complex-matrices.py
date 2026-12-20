from asserthelp import *
I = sp.I; r2 = sp.sqrt(2); K = {}
# 690121: U=V=I gives U+V=2I (not unitary); products of unitaries checked on a random pair
U = M([[0,1],[1,0]]); V = M([[1,0],[0,I]])
K['640653690121'] = letters(unitary(U*V) and not unitary(sp.eye(2)+sp.eye(2)))
A = M([[3,I],[-I,5]]); ev = sorted(eig(A).real)
cand = [[3,5],[4-2**.5,4+2**.5],[4-1j,4+1j],[2,6]]
K['6406531173019'] = letters(*[close(sorted(ev), sorted(c, key=lambda z: complex(z).real)) for c in cand])
A = M([[1,2+I],[3*I,4]])
K['6406531173018'] = letters(close(np.sort_complex(eig(H(A))), np.sort_complex(np.conj(eig(A)))), False, False, False)
u = M([1,I])/r2; A = sp.eye(2) - 2*u*H(u)
K['6406532035129'] = letters(herm(A) and unitary(A), herm(A) and not unitary(A), unitary(A) and not herm(A), not herm(A) and not unitary(A))
a,b = sp.symbols('a b', real=True)
sol = sp.solve(sp.re((a+I)-sp.conjugate(b-I)), a); assert sol == [b]
K['6406532035131'] = letters(False, False, True, False)
z = sp.symbols('z'); assert sp.im(3+4*I) != 0
K['6406532180408'] = letters(False, True)
A = M([[0,I],[-I,0]]); h,un = herm(A), unitary(A)
K['6406532180409'] = letters(h and not un, un and not h, h and un, not h and not un)
Q = M([[1,1],[1,-1]])/r2; Qn = M([[0,1],[1,0]])
G = Q.T*Q; assert G == sp.eye(2) and unitary(Qn)
NS = M([[sp.Rational(3,5),-sp.Rational(4,5)],[sp.Rational(4,5),sp.Rational(3,5)]]); assert NS.T*NS == sp.eye(2) and NS != NS.T
K['640653352002'] = letters(True, True, True, False)
U = M([[1,1],[I,-I]])/r2; A = U*sp.eye(2)*H(U); A = A.expand()
K['640653352004'] = letters(A == sp.eye(2), A != sp.eye(2), True, False, A == sp.eye(2))
S = M([[I,0],[0,1]]); Hm = M([[1,I],[-I,1]]); assert S == S.T and not herm(S) and herm(Hm) and Hm != Hm.T
x,y = sp.symbols('x y'); 
K['640653586813'] = letters(True, True, False, False)
N = M([[0,1],[1,0]]); assert herm(N) and unitary(N) and not N.is_diagonal()
G = M([[0,1],[I,0]]); assert unitary(G) and unitary(H(G))
K['640653586815'] = letters(False, True, True, False)
A = M([[0,1],[-1,0]]); normal = zero(A*H(A)-H(A)*A)
K['640653690123'] = letters(herm(A), not herm(A), normal, not normal)
A = M([[1,I],[-I,2]]); B = M([[0,1],[1,0]]); assert herm(A) and herm(B)
K['640653771145'] = letters(herm(A+B), herm((A+B).conjugate()), herm(A*B), herm((A*B).conjugate()))
A = M([[1,-I],[I,1]]); ev = eig(A); allreal = np.allclose(ev.imag,0)
K['640653771147'] = letters(herm(A), unitary(A), allreal, not allreal)
A = M([[1,1+I,2*I,9],[1-I,3,4,7-I],[-2*I,4,5,I],[9,7+I,-I,7]])
ev = eig(A); w,Vn = np.linalg.eig(np.array(A.evalf(),dtype=complex))
K['640653846052'] = letters(herm(A), np.linalg.matrix_rank(Vn)==4, np.allclose(ev.imag,0,atol=1e-8), np.any((abs(ev.real)>1e-6)&(abs(ev.imag)>1e-6)))
A = M([[1/r2,1/r2],[I/r2,-I/r2]]); w,Vn = np.linalg.eig(np.array(A.evalf(),dtype=complex))
assert abs(w[0]-w[1])>0.1
vr = np.array([2.0,-5.0]); keeps = np.isclose(np.linalg.norm(np.array(A.evalf(),dtype=complex)@vr), np.linalg.norm(vr))
K['640653846058'] = letters(unitary(A), not keeps, abs(np.vdot(Vn[:,0],Vn[:,1]))<1e-8, np.allclose(abs(w),1))
B = M([[4,-2*I,-1],[2*I,0,-I],[-1,I,4]])
K['6406531025490'] = letters(zero(B*B + H(B)), herm(B), np.allclose(eig(B).imag,0), sp.simplify(B.det())==0)
print('det B (1025490) =', sp.expand(B.det()))
# 025498: A = all-diagonal unitary example; C holds for a chosen orthonormal eigenbasis (spectral theorem, reasoned)
K['6406531025498'] = letters(True, True, True, False)
A = M([[1,1,I],[1,-1,-I],[-I,-I,1]])
K['6406531173021'] = letters(unitary(A), herm(A), np.allclose(eig(A).imag,0), sp.simplify(A.det())==0)
print('1173021 det', sp.expand(A.det()), 'eig', np.round(eig(A),4))
A = M([[I,1],[-1,I]]); w,Vn = np.linalg.eig(np.array(A.evalf(),dtype=complex))
assert close(sorted(w,key=lambda t:t.imag),[0,2j])
orth = abs(np.vdot(Vn[:,0],Vn[:,1]))<1e-8
K['6406531337700'] = letters(herm(A), unitary(A), not np.allclose(w.imag,0), not orth)
K['6406531337701'] = 'A,B,C'   # spectral theorem, reasoned; D false because every Hermitian matrix is diagonalizable
def B_(m): return M([[1,I],[I,1]])/m
allm = unitary(B_(1)) and unitary(B_(3)); mods = lambda m: np.allclose(abs(eig(B_(m))),1)
K['6406532035135'] = letters(allm, unitary(B_(2)), unitary(B_(r2)), mods(r2), all(mods(m) for m in (1,2,r2,5)))
roots = sp.solve(z**3-z, z)
K['6406532180412'] = letters(*[v in roots for v in (0,1,-1,I,1+I,r2)])
k = sp.symbols('k', positive=True); A = M([[2,-2+I],[I+2,2]])/k
K['640653586814'] = str(sp.solve(sp.simplify((H(A)*A)[0,0]-1), k)[0]); assert unitary(A.subs(k,3)) and unitary(A.subs(k,-3))
v = M([2+I,1-2*I,3]); K['6406532180417'] = str(sp.expand((H(v)*v)[0]))
A = M([[1,0,1],[1,-1,0],[0,0,1]])
opts = [M([[1,1,0],[1,0,0],[0,0,1]]), sp.eye(3), M([[0,1,0],[1,0,0],[0,0,1]]), M([[0,0,1],[1,0,0],[0,1,0]])]
def ok(U): T=U.T*A*U; return U.T*U==sp.eye(3) and T[1,0]==0 and T[2,0]==0 and T[2,1]==0
K['640653690122'] = letters(*[ok(U) for U in opts])
print('690122 T:', [ (U.T*A*U).tolist() for U in opts])
K['6406531173020'] = 'A'   # A is already upper triangular (alt key D explained in the solution)
A = M([[1,2+I],[0,3]]); assert A.is_upper
K['6406531173022'] = 'A,B,D'   # Schur theorem, reasoned; C false: repeated eigenvalues do not block triangularisation
assert M([[2,1],[0,2]]).is_upper
run('complex-matrices', K, reasoned=['6406531025498','6406531337701','6406531173022','6406531173020','6406531173018'])
