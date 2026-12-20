from asserthelp import *
K={}; R=sp.Rational
def stats(P):
    X=sp.Matrix(P); n=X.rows; mu=sum((X.row(i) for i in range(n)),sp.zeros(1,X.cols))/n
    Z=sp.Matrix.vstack(*[X.row(i)-mu for i in range(n)]); C=(Z.T*Z)/n
    return X,mu.T,Z,C
def top(C):
    w,V=np.linalg.eigh(np.array(C,dtype=float)); return w[::-1], V[:,::-1][:,0]
def isdir(v,w): v=np.array(v,dtype=float); return abs(abs(v@w)-1)<1e-9 and abs(np.linalg.norm(v)-1)<1e-9
def sameline(v,w): v=np.array(v,dtype=float); return abs(abs(v@w)-np.linalg.norm(v))<1e-9
def proj(P,w=None):
    X,mu,Z,C=stats(P); lam,t=top(C); w=t if w is None else w
    X=np.array(X,dtype=float); m=np.array(mu,dtype=float).ravel(); return m+np.outer((X-m)@w,w)
def matchpts(P,opt): return np.allclose(proj(P),np.array(opt,dtype=float))
def covopts(P,opts): C=stats(P)[3]; return letters(*[M(o)==C for o in opts])
s2,s3,s5=2**.5,3**.5,5**.5
r=lambda a,b,k: [[R(a,k),R(b,k)],[R(b,k),R(a,k)]]
K['640653846059']='A'
A=np.array([[1,-1,0,0,2,-2],[2,0,-2,1,-1,0.]]); A=A-A.mean(1,keepdims=True)*0
w1=np.linalg.eigvalsh(A@A.T); w2=np.linalg.eigvalsh(A.T@A); assert close(sorted(w2)[-2:],sorted(w1)) and close(sorted(w2)[:4],[0]*4)
K['6406531337697']='B'
lam,U=np.linalg.eigh(A@A.T); u=U[:,-1]; l=lam[-1]
def ev(v): return v.shape==(6,) and abs(np.linalg.norm(v)-1)<1e-9 and np.allclose(A.T@A@v,l*v)
K['6406531337698']=letters(False, False, ev(A.T@u/l**.5), ev(A.T@u/l))
C=np.array([[3,1],[1,3.]]); w,V=np.linalg.eigh(C); D=V.T@C@V; assert np.allclose(D,np.diag(w)) and abs(np.trace(D)-6)<1e-9
assert np.allclose(V.T@V,np.eye(2))  # statement II; I, III and IV are the diagonal, eigenvalue and trace checks above
K['6406532180411']='D'
K['640653690130']='B,D'
k=sp.symbols('k'); sol=[s for s in sp.solve(2*k-10)]; C=M([[5,4],[4,5]]); assert C.eigenvals()=={9:1,1:1}; lam,t=top(C)
K['6406532180413']=letters(sol==[5], sol==[10], isdir([1/s2,1/s2],t), isdir([1/s2,-1/s2],t), R(9,10)==R(90,100))
K['640653586819']=str(max(M([[1,1,1],[1,1,1],[1,1,1]]).eigenvals()))
D1=[[4,1],[2,3],[5,4],[1,0]]; K['640653690132']=covopts(D1,[r(46,30,4)[:1]+[[R(30,4),R(36,4)]],r(10,6,4),r(46,30,4),r(36,30,4)])
D2=[[-1,-1],[1,1],[3,3]]; K['640653771156']=covopts(D2,[r(8,8,3),r(0,0,1),r(10,10,3),r(11,11,3)])
D3=[[1,1,1],[0,2,0],[2,0,2]]; E=M([[1,-1,1],[-1,1,-1],[1,-1,1]])
K['640653846061']=covopts(D3,[M([[2]*3]*3)/3, 2*E/3, -2*E/3, -2*E])
D4=[[2,1],[4,3],[6,5]]; opts=[r(8,8,3),r(4,4,3),r(0,0,1),r(2,2,3)]; K['6406531025502']=covopts(D4,opts)
ev4=sorted(top(stats(D4)[3])[0],reverse=True)
K['6406531025503']=letters(*[close(ev4,o) for o in ([16,0],[4,0],[1,0],[16/3,0])])
D5=[[2,4],[3,6],[5,10]]
K['6406531173027']=covopts(D5,[M([[6,12],[12,24]])/3, sp.zeros(2,2), M([[14,28],[28,56]])/9, M([[10,20],[20,40]])/9])
D6=[[1,2],[3,4],[5,6]]; K['6406531337708']=covopts(D6,opts)
K['6406531337709']=letters(*[close(top(stats(D6)[3])[0],o) for o in ([4,0],[8/3,0],[16/3,0],[8,0])])
D7=[[0,1,2],[1,1,1],[2,1,0]]; X,mu,Z,C=stats(D7)
K['640653352010']=str(sum(mu)); K['640653352011']='%.4f'%float(C.trace())
D8=[[2,2],[-2,-2],[1,-1],[-1,1]]; C=stats(D8)[3]; K['6406532035141']=str(sum(C)); K['6406532035142']=str(min(C.eigenvals()))
vec=[[1,0],[0,1],[1,1],[-1,0]]
for qid,P in (('640653586821',[[-1,1],[0,1],[1,1]]),('640653586822',[[-1,1],[0,0],[1,1]])):
    t=top(stats(P)[3])[1]
    both=[isdir(v,t) for v in vec]; assert both==[True,False,False,True]
    K[qid]='A'
Dp=[[-1,1],[0,0],[1,1]]; t3=R(2,3)
o=[[[-1,t3],[1,t3],[.5,t3]],[[-1,t3],[0,t3],[1,t3]],[[1,t3],[0,t3],[-1,0]],[[1,t3],[1,t3],[-1,t3]]]
K['640653586823']=letters(*[matchpts(Dp,x) for x in o])
t=top(stats(D1)[3])[1]
K['640653690133']=letters(*[isdir(v,t) for v in ([1/s2,-1/s2],[1/s2,1/s2],[1,0],[0,1])])
o=[[[3,0],[3,0],[5,0],[1,0]],[[2.5,2.5],[2.5,2.5],[4.5,4.5],[.5,.5]],[[3,0],[3,0],[5,4],[1,0]],[[3,2],[3,2],[5,4],[1,0]]]
K['640653690134']=letters(*[matchpts(D1,x) for x in o])
t=top(stats(D2)[3])[1]; K['640653771157']=letters(*[isdir(v,t) for v in ([-1/s2,1/s2],[1/s2,1/s2],[1,0],[0,1])])
o=[[[-1,1],[1,1],[3,1]],[[1,1]]*3,[[-.5,.5],[.5,.5],[1.5,.5]],D2]; K['640653771158']=letters(*[matchpts(D2,x) for x in o])
t=top(stats(D3)[3])[1]; K['640653846062']=letters(*[isdir(v,t) for v in ([1/s3,-1/s3,-1/s3],[1/s2,1/s2,0],[-1/s2,1/s2,0],[1/s3,-1/s3,1/s3])])
a=1/3
o=[[[4,-2,1],[-2,4,-1],[7,-1,4]],[[-4*a,2*a,-a],[2*a,-4*a,a],[-7*a,a,-4*a]],[[4*a,2*a,a],[2*a,4*a,a],[7*a,a,4*a]],[[4*a,-2*a,a],[-2*a,4*a,-a],[7*a,-a,4*a]]]
assert np.allclose(proj(D3),D3)
cen=np.array(D3)-1
assert not any(np.allclose(np.array(x),cen) for x in o)
K['640653846063']=letters(*[matchpts(D3,x) for x in o])
o=[D4,[[-1,1],[1,1],[3,1]],[[.5,.5],[1,1],[1.5,.5]],[[2,0],[4,0],[6,0]]]; K['6406531025504']=letters(*[matchpts(D4,x) for x in o])
t=top(stats(D5)[3])[1]; K['6406531173028']=letters(*[isdir(v,t) for v in ([2/s5,1/s5],[1/s5,2/s5],[1,0],[0,1])])
Xn=np.array(D5,dtype=float)
o=[D5,[[1/s5,2/s5],[2/s5,4/s5],[4/s5,8/s5]],-Xn,Xn/s5]; K['6406531173029']=letters(*[matchpts(D5,x) for x in o])
t=top(stats(D6)[3])[1]; vs=([1,1],[1,-1],[1/s2,1/s2],[1/s2,-1/s2])
assert [sameline(v,t) for v in vs]==[True,False,True,False]
K['6406531337710']=letters(*[isdir(v,t) for v in vs])
X,mu,Z,C=stats(D7); lam,t=top(C); K['640653352012']='%d'%round(float(np.sum((Z.row(1)*sp.Matrix(t))[0]*t)))
assert np.allclose(proj(D7)[1],[1,1,1])
J=np.mean(np.sum((np.array(Dp)-proj(Dp))**2,axis=1)); assert close(J,2/9); K['640653586824']='%.4f'%J
run('pca',K,reasoned=['640653846059','640653690130'])
