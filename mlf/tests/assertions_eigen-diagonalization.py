from asserthelp import *
I=sp.I; K={}; l=sp.symbols('l')
def isev(A,v):
    v=M(v); w=(A*v).expand()
    if v.norm()==0: return False
    k=next(i for i in range(v.rows) if v[i]!=0); lam=w[k]/v[k]
    return zero(w-lam*v)
def roots(A): return sorted(eig(A), key=lambda z:(round(z.real,6),round(z.imag,6)))
A=M([[2,-I,I],[I,2,-I],[-I,I,2]]); assert herm(A)
r3=3**.5; cands=[[3,3+2**.5,3-2**.5],[2,2+r3,2-r3],[3,2+r3,2-r3]]
ev=sorted(eig(A).real)
K['6406531025491']=letters(*[close(ev,sorted(c)) for c in cands], False)
A=M([[1+I,2],[0,3+I]])
opts=[([1,0],[1,1]),([0,-I],[I,I]),([-1,-1],[-I,-I])]
def both(p):
    a,b=p
    return isev(A,a) and isev(A,b) and M.__call__([[a[0],b[0]],[a[1],b[1]]]) if False else (isev(A,a) and isev(A,b) and M([[a[0],b[0]],[a[1],b[1]]]).det()!=0)
K['6406531025496']=letters(*[both(p) for p in opts])
A=sp.diag(2,3,5); d=(2*A).det(); K['6406532035130']=letters(*[d==v for v in (240,60,90,80)])
J=M([[1,1],[1,1]]); ev=sorted(eig(J).real)
K['6406532180419']=letters(*[close(ev,sorted(c)) for c in ([2,0],[1,1],[4,0],[2,2])])
printed=M([[5,1+I],[-1+I,6]]); fixed=M([[5,1+I],[1-I,6]]); common=[1,1-I]
vs=[[1,(-1+I)/2],[1,(-1+2*I)/2],[1+I,-1],[1,(-1-2*I)/2]]
assert not any(isev(printed,v) and isev(printed,common) for v in vs)
assert not isev(printed,common)
K['640653352003']=letters(*[isev(fixed,v) and isev(fixed,common) for v in vs])
A=M([[1,-I],[I,1]]); s2=sp.sqrt(2)/2
U=M([[-I*s2,I*s2],[s2,s2]]); Rp=M([[-I*s2,s2],[I*s2,s2]]); assert zero(Rp-U.T) and unitary(U)
assert not zero(U*sp.diag(2,0)*Rp-A) and not zero(U*sp.diag(4,0)*Rp-A*A)
K['640653771148']=letters(zero(U*sp.diag(2,0)*H(U)-A), zero(U*sp.diag(4,0)*H(U)-A*A), isev(A,[-I,1]), not A.is_diagonalizable())
m=M([[2,4],[1,2]]); K['6406531025505']=letters(m.det()!=0, m.det()==0, m.det()==4, m.is_diagonalizable())
K['6406532180421']=letters(J.rank()==1, len(J.nullspace())==0, J.det()==0, J.det()!=0)
G=J.T*J; K['6406532180422']=letters(close(sorted(eig(G).real),[0,4]), G.trace()==4, G.det()==4, G.det()!=0)
a=M([-1,2,2]); K['640653352005']=str((a*a.T).trace())
run('eigen-diagonalization',K,reasoned=[])
