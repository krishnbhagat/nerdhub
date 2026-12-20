from asserthelp import *
K={}; s2=sp.sqrt(2); s3=sp.sqrt(3); s5=sp.sqrt(5); s6=sp.sqrt(6)
sv=lambda A: np.linalg.svd(np.array(sp.Matrix(A).evalf(),dtype=float))[1]
def orth(Q): Q=sp.Matrix(Q); return Q.rows==Q.cols and zero(Q.T*Q-sp.eye(Q.cols))
def samespan(vs, ws):
    V=M(vs).T; W=M(ws).T; return V.rank()==W.rank()==V.row_join(W).rank()
def Sig(m,n,d): return sp.Matrix(m,n,lambda i,j: d[i] if i==j and i<len(d) else 0)
A=M([[2,1],[1,0],[0,1]]); G=A.T*A
o1=M([[2*s5/5,-s5/5],[s5/5,2*s5/5]]); o2=M([[2*s5/5,s5/5],[-s5/5,2*s5/5]])
def evecs(Q): return all(zero((G*Q[:,j]).cross(Q[:,j]) if False else sp.Matrix([sp.Matrix.hstack(G*Q[:,j],Q[:,j]).det()])) for j in range(Q.cols))
K['640653771150']=letters(M([[5,2],[3,2]])==G, G.eigenvals()=={6:1,2:1}, zero(G*M([2,1])-6*M([2,1])), orth(o1) and evecs(o1))
K['640653771151']=letters(close(sv(A),[6**.5,2**.5]), close(sv(A),[6**.5,1]), orth(o1) and zero(o1.T*G*o1-sp.diag(6,1)), orth(o2) and zero(o2.T*G*o2-sp.diag(6,1)))
A=M([[1,0,1],[-1,1,0]])
K['6406531025495']=letters(*[close(sv(A),sorted(d,reverse=True)) for d in ([3**.5,1],[3,1],[1,1],[3**.5,3**.5])])
S=Sig(2,3,[s3,1])
q1=[M([[1,1],[-1,1]]), M([[1,1],[-1,1]])/s2, M([[1,1],[-1,-1]])/s2, M([[-1,1],[1,1]])*s2]
K['6406531025493']=letters(*[orth(q) and zero(q.T*A*A.T*q-sp.diag(3,1)) for q in q1])
third=[[-s2,1,s2],[-s2,-s2,-s2],[s2,-s2,s2],[-s2,-s2,s2]]
vt=[M([[2,-1,1],[0,s3,s3],t])/s6 for t in third]
K['6406531025494']=letters(*[orth(v) and zero(q1[1]*S*v-A) for v in vt])
A=M([[1,0,1],[1,0,-1]]); U=M([[1,1],[1,-1]])/s2; S=Sig(2,3,[s2,s2])
base=M([[1,1],[1,-1]])
K['640653846054']=letters(*[orth(base*c) for c in (1,1/s2,1/s3,s2)])
q2=[M([[1,0,0],[0,0,1],[0,1,0]]),M([[1,0,0],[0,1,1],[0,1,0]]),M([[1,1,0],[0,0,1],[0,1,0]]),M([[-1,0,0],[0,0,1],[0,1,0]])]
K['640653846055']=letters(*[orth(q) and zero(U*S*q.T-A) for q in q2])
sg=[Sig(2,3,d) for d in ([s2,-s2],[2,2],[-s2,-s2],[s2,s2])]
K['640653846056']=letters(*[all(x[i,i]>=0 for i in range(2)) and close(sv(A),[x[0,0],x[1,1]]) for x in sg])
Mm=M([[2,1,0],[1,-2,0]])
q1=[M([[1,1],[1,1]]), M([[1,1],[0,1]])/s2, M([[1,1],[-1,-1]])/s2, sp.eye(2)]
K['6406531173031']=letters(*[orth(q) for q in q1])
Vt=sp.diag(1,1,1); Vt=M([[2/s5,1/s5,0],[1/s5,-2/s5,0],[0,0,1]]); S=Sig(2,3,[s5,s5])
assert orth(Vt) and zero(sp.eye(2)*S*Vt-Mm)
U2=M([[2,1],[1,-2]])/s5; assert orth(U2) and zero(U2*S*sp.eye(3)-Mm) and not zero(sp.eye(2)*S-Mm)
vo=[M([[3,-1,1],[0,s3,s3],[-s2,1,s2]])/s6, M([[3,-1,1],[0,s3,s3],[-s2,-s2,-s2]]), M([[3,-1,1],[0,s3,s3],[s2,-s2,s2]])/s6, sp.eye(3)]
K['6406531173032']=letters(*[orth(v) and zero(v*(Mm.T*Mm)*v.T-sp.diag(5,5,0)) for v in vo])
A=M([[3,2,-2],[2,3,2]])
q1=[M([[1,-1],[1,1]]), M([[1,1],[-1,1]])/s2, M([[1,-1],[1,1]])/s2, M([[-1,1],[1,1]])*s2]
K['6406531337704']=letters(*[orth(q) and zero(q.T*A*A.T*q-sp.diag(25,9)) for q in q1])
a,b=s2/2,s2/6; t=sp.Rational(2,3); h=sp.Rational(1,3); c=2*s2/3
opts=[[[a,-b,t],[a,b,-t],[0,c,-t]],[[a,-b,-t],[a,-b,-t],[0,c,h]],[[a,b,t],[a,-b,-t],[0,c,h]],[[a,b,t],[a,b,b],[0,a,b]]]
K['6406531337705']=letters(*[orth(M(o)) for o in opts])
Q2=sp.Matrix.hstack(M([1,1,0])/s2, M([1,-1,-4])/(3*s2), M([2,-2,1])/3)
assert orth(Q2) and zero((M([[1,1],[1,-1]])/s2)*Sig(2,3,[5,3])*Q2.T-A)
K['6406531337706']=letters(False, False, close(sv(A),[5,3]), False)
assert close(sv(A),[5,3])
A=M([[3,2,1],[2,3,1],[0,0,1]]); s=sv(A); r=s[0]/s[2]; K['640653690125']='%.4f'%r; assert close(s,[(14+171**.5)**.5,1,(14-171**.5)**.5])
U=sp.Matrix.hstack(M([4,5,-2])/(3*s5), M([-1,0,-2])/s5, M([2,-2,-1])/3); V=M([[2/s5,-1/s5,0],[1/s5,2/s5,0],[0,0,1]]); assert orth(U) and orth(V)
A=U*sp.diag(3,2,0)*V.T; cs=[A[:,i] for i in range(3)]; col=[list(sp.simplify(v)) for v in cs]; ns=[list(sp.simplify(v)) for v in A.nullspace()]
K['640653690129']=letters(samespan([[4,5,-2],[-1,0,-2]],col), samespan([[2,1,0],[-1,2,0]],col), samespan([[2,1,0],[-1,2,0]],ns), samespan([[0,0,1]],ns))
K['640653690128']=str(A.rank(simplify=True))
K['6406532035137']=str(sum(1 for v in [5,3,1,0,0,0,0] if v))
K['6406532035138']=str(int(round(sum(sv([[0,1,0],[1,0,0]])))))
K['6406532180420']=str(int(round(sum(sv([[1,1],[1,1]])))))
Ax=np.array([24,-10,8,0,0]); S=np.zeros((5,4)); np.fill_diagonal(S,[8,5,2,0]); y=S@np.array([3,-2,4,4])
K['6406532180415']=letters(close(y,[24,-10,8,0,0]), close(y,[24,-10,0,8,0]), close(y@y,740), close(y@y,676))
printed=M([[1,-1,3],[3,3,1]]); fixed=M([[3,-1,1],[1,1,3]]); U=M([[1,1],[1,-1]])/s2
Vt=M([[s3/s6,0,s3/s6],[s2/s6,-s2/s6,-s2/s6],[-1/s6,-2/s6,1/s6]])
fx=[orth(Vt) and zero(U*Sig(2,3,d)*Vt-fixed) for d in ([4,s6],[4,s5],[5,s6],[4,sp.sqrt(8)])]
assert not any(zero(U*Sig(2,3,d)*Vt-printed) for d in ([4,s6],[4,s5],[5,s6],[4,sp.sqrt(8)]))
K['640653352006']=letters(*fx)
Q=M([[1,1],[1,-1]])/s2; I1=M([4,-8,0,4])/s2; I2=M([-2,0,4,2])/s2
opts=[[[1,3],[0,0],[2,-2],[1,-1]],[[2,2],[-4,-4],[0,0],[2,2]],[[-1,1],[0,0],[2,-2],[1,-1]],[[1,3],[-4,-4],[2,-2],[3,1]]]
K['640653586817']=letters(*[zero(M(o)*Q[:,0]-I1) and zero(M(o)*Q[:,1]-I2) for o in opts])
run('svd',K,reasoned=[])
