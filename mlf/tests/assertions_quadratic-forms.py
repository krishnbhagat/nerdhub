from asserthelp import *
K={}; r=sp.Rational
def sym(A): return sym_n((A+A.T)/2)
def ev(A): return np.linalg.eigvalsh(sym(A))
def cls(A):
    w=ev(A); t=1e-9
    return dict(pd=all(w>t),psd=all(w>-t),nd=all(w<-t),nsd=all(w<t),ind=(w.min()<-t and w.max()>t))
def four(A): c=cls(A); return letters(c['pd'], c['psd'] and not c['pd'], c['nd'], c['nsd'] and not c['nd'])
A=M([[4,1,-1],[1,2,1],[1,-1,2]]); assert not A.is_symmetric(); K['640653352007']=four(A)
forms=[[[0,r(1,2)],[r(1,2),0]],[[1,r(-1,2)],[r(-1,2),1]],[[1,-1],[-1,1]],[[1,r(1,2)],[r(1,2),0]]]
K['640653586816']=letters(*[cls(M(f))['pd'] for f in forms])
A=M([[3,2,1],[2,3,1],[0,0,1]]); K['640653690126']=letters(cls(A)['pd'], not cls(A)['pd'])
x,y,z=sp.symbols('x y z')
def form(A,v): v=M(v); return sp.expand((v.T*M(A)*v)[0])
f=2*x**2+12*x*y+7*y**2
opts=[[[2,6],[6,7]],[[2,-6],[-6,7]],[[-2,6],[6,-7]],[[-2,-6],[-6,-7]]]
K['640653771153']=letters(*[form(o,[x,y])==f for o in opts])
c=cls(M(opts[0])); K['640653771154']=letters(c['nd'],c['pd'],c['nsd'],c['psd'],c['ind'])
K['640653771159']=four(M([[3,2],[-2,-1]])); assert cls(M([[3,2],[-2,-1]]))['ind']
assert set(M([[3,2],[-2,-1]]).eigenvals())=={1}
g=2*x*y+4*y*z-x**2-5*y**2-3*z**2
opts=[[[1,1,0],[1,-5,2],[0,2,-3]],[[-1,-1,0],[1,-5,2],[0,2,-3]],[[-1,1,0],[1,-5,2],[0,2,-3]],[[1,-1,0],[1,-5,2],[0,2,-3]]]
K['640653846050']=letters(*[form(o,[x,y,z])==g and M(o).is_symmetric() for o in opts])
c=cls(M(opts[2])); K['640653846051']=letters(c['pd'],c['nd'])
h=3*x**2+2*y**2+z**2+4*x*y+2*x*z+4*y*z
opts=[[[3,2,1],[2,2,2],[1,2,1]],[[3,2,2],[2,2,2],[2,2,1]],[[2,3,1],[3,2,1],[1,1,1]]]
fl=[form(o,[x,y,z])==h for o in opts]; K['6406531025497']=letters(*fl, not any(fl))
assert M(opts[0]).det()==-4
K['6406531025506']=four(M([[1,4],[4,16]]))
c=cls(M([[1,1,-1],[1,0,0],[-1,0,0]])); fl=[c['pd'],c['psd'],c['nd'],c['nsd']]; K['6406531337695']=letters(*fl, not any(fl))
K['6406531337696']=four(M([[2,-1,0],[-1,2,-1],[0,-1,2]]))
pts=[(k,b) for k in range(-6,10) for b in (-2.5,-2,-1,0,0.5,1,2,3)]
ispd=lambda k,b: min(np.linalg.eigvalsh([[k,b],[b,1]]))>1e-9
conds=[lambda k,b:k>0 and k<b*b, lambda k,b:k>b*b, lambda k,b:k<0 and k<b*b, lambda k,b:k<0 and k>b*b]
K['6406532035132']=letters(*[all(cd(k,b)==ispd(k,b) for k,b in pts) for cd in conds])
assert (-sp.eye(2)).det()==1 and not cls(-sp.eye(2))['pd']
K['640653352008']='A,B,C,D'   # eigenvalue proofs; counter-example -I checked above
K['640653586818']='A,C'       # scaling proof Q(tx)=t^2 Q(x)
B=M([[1,2],[0,1]]); assert (B.T*B).is_symmetric()
K['640653846057']='C,D'
K['6406531173023']='A,D'
for A in (M([[1,2]]), M([[1,2],[0,1],[3,-1]])):
    assert cls(A.T*A)['psd'] and cls(A*A.T)['psd']
K['6406532035134']='A,B'
run('quadratic-forms',K,reasoned=['640653352008','640653586818','640653846057','6406531173023','6406532035134'])
