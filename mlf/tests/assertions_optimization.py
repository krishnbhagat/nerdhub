from asserthelp import *
K={}; x,y,z,a=sp.symbols('x y z a'); R=sp.Rational
def taylor(f,c,n): return sum(sp.diff(f,x,k).subs(x,c)/sp.factorial(k)*(x-c)**k for k in range(n+1))
same=lambda p,q: sp.expand(p-q)==0
t=taylor(1/x,1,4); u=x-1; v=x+1
o=[1+u-u**2+u**3-u**4, 1-v+v**2-v**3+v**4, 1-u+u**2-u**3+u**4, 1+u+u**2+u**3+u**4]
K['6406531173017']=letters(*[same(t,p) for p in o])
t=taylor(1/(1-x),0,3); o=[1+x+x**2+x**3,1-x+x**2-x**3,1-x-x**2-x**3,x+x**2+x**3+x**4]
K['6406532035133']=letters(*[same(t,p) for p in o])
T=1+2*x+3*x**2+4*x**3; d=lambda k: sp.diff(T,x,k).subs(x,0)
val=d(1)+d(2)/2+d(3); K['6406532180410']=letters(*[val==w for w in (29,20,32,35)])
fp=-sp.cos(x)*sp.exp(sp.sin(x)); fpp=sp.sin(x)*sp.exp(sp.sin(x))+sp.cos(x)**2*sp.exp(sp.sin(x))
assert sp.simplify(sp.diff(fp,x)-fpp)!=0
est=1+fp.subs(x,0)+fpp.subs(x,0)/2; K['640653352014']=str(float(est))
assert float(1+fp.subs(x,0)+sp.diff(fp,x).subs(x,0)/2)==-0.5
K['640653586826']=str(10+M([1,5,7]).dot(M([2,2,2])-M([1,2,3])))
K['640653771162']=str(10+5*0.1+0.5*2*0.01)
K['640653846066']=str(5+0.1*0.1+0.5*(-0.002)*0.01)
h=x**2-8*x+15; K['6406531173025']=str(h.subs(x,sp.solve(sp.diff(h,x))[0])); assert sp.diff(h,x,2)>0
K['6406531337694']='C'
D=(x-4)**2+(2*x+1)**2; xs=sp.solve(sp.diff(D,x))[0]; best=(xs,2*xs+1)
K['6406531025500']=letters(*[all(abs(float(p[i]-best[i]))<1e-9 for i in (0,1)) for p in ((3,7),(R(2,5),R(9,5)),(0,0),(-1,0))])
D=(x-3)**2+4+x**2; xs=sp.solve(sp.diff(D,x))[0]; assert xs==R(3,2) and sp.sqrt(4+xs**2)==R(5,2)
pts=[(-1.5,-2.5),(1.5,2.5),(1.5,-2.5),(-1.5,2.5)]
ok=[abs(q*q-4-p*p)<1e-9 and abs((p-3)**2+q*q-8.5)<1e-9 for p,q in pts]; assert ok==[False,True,True,False]
K['640653771161']='B'
D=y+(y-2)**2; ys=sp.solve(sp.diff(D,y))[0]; K['6406531337702']=str(float(ys+ys**2))
p=M([1,1])*(M([2,0]).dot(M([1,1]))/R(2)); K['6406532180416']=str(sum(p))
P=2*x**2*(60-x); xs=max([s for s in sp.solve(sp.diff(P,x))]+[0,60], key=lambda s: P.subs(x,s))
K['640653690137']=letters(xs==40, xs==20, xs==30, xs==0, xs not in (40,20,30,0))
r=sp.symbols('r',positive=True); C=2000*2*sp.pi*r**2+1000*2*sp.pi*r*(1000/(sp.pi*r**2))
rs=sp.nsolve(sp.diff(C,r),4); K['640653352015']=str(float(rs)); assert abs(float(rs)-float((250/sp.pi)**R(1,3)))<1e-9
assert C.subs(r,rs)<min(C.subs(r,4),C.subs(r,4.6))
D=y+(2-y)**2; us=sp.solve(sp.diff(D,y))[0]; assert D.subs(y,us)<min(D.subs(y,0),D.subs(y,2)); K['640653586825']=str(float(sp.pi*D.subs(y,us)))
A=2*x*sp.sqrt(2-x**2); K['640653690136']=str(int(A.subs(x,1))); assert sp.diff(A,x).subs(x,1)==0
def gd(f,vars,p0,rates):
    p=[sp.nsimplify(v) for v in p0]; path=[p]
    for e in rates:
        g=[sp.diff(f,v).subs(dict(zip(vars,p))) for v in vars]
        p=[sp.simplify(pi-e*gi) for pi,gi in zip(p,g)]; path.append(p)
    return path
f=x**2+3*y**2-4*x*y+5; q=gd(f,[x,y],[2,3],[R(1,10)])[-1]; K['6406531173024']=str(float(f.subs({x:q[0],y:q[1]})))
f=x**2-6*x+5; q=gd(f,[x],[4],[R(1,10)])[-1]; K['6406532035139']=str(float(abs(q[0]-3)))
f=sp.log(x*y*z)+x*y*z; q=gd(f,[x,y,z],[1,2,3],[1])[-1]; K['640653352013']=str(float(abs(sum(q))))
g=[sp.diff(f,v).subs({x:1,y:2,z:3}) for v in (x,y,z)]; assert abs(float(sum([1,2,3])+sum(g))-18.8333333)<1e-5
def near(p,q,t=1e-9): return all(abs(float(i-j))<=t for i,j in zip(p,q))
f=x**2+y**2-4*x-2*y+5; q=gd(f,[x,y],[3,2],[R(1,10)])[-1]
K['640653690135']=letters(*[near(q,o) for o in ((3.2,2.2),(3,2),(1.8,0.8),(2.8,1.8))])
f=(x-1)**2+(y-2)**2; path=gd(f,[x,y],[0,0],[R(1,10)]*2); vals=[f.subs({x:p[0],y:p[1]}) for p in path]; K['640653846065']=str(float(abs(vals[1]-vals[2])))
f=3*x**2-6*x*y+y**2+4; path=gd(f,[x,y],[1,4],[1,R(1,4)]); assert path[1]==[19,2] and path[2]==[R(-13,2),R(59,2)]
K['6406531025499']=letters(*[near(path[-1],o) for o in ((7,4),(2.5,12.5),(4,6),(3.5,10))])
f=x**2-4*x+2*y+1; q=gd(f,[x,y],[3,2],[R(1,2),R(1,3)])[-1]
K['640653771160']=letters(*[near(q,o,0.004) for o in ((0.5,0),(2.512,1.612),(0,0),(2,0.33))])
f=(x-1)**2+(y+2)**2; q=gd(f,[x,y],[3,-1],[1,R(1,2)])[-1]
K['6406531337699']=letters(*[near(q,o) for o in ((1,-2),(2,-2),(1.5,-2.5),(1.625,-2.375))])
K['640653846064']='D'
def run_gd(eta,a=2.0,x0=3.0,n=60):
    v=x0
    for _ in range(n): v-=eta*2*a*v
    return v
a0=2.0
K['6406532180414']=letters(all(abs(run_gd(e))<1e-3 for e in (0.1,0.4,0.9)), abs(run_gd(1/(2*a0),n=1))<1e-12, abs(run_gd(1/a0,n=1))<1e-12, abs(run_gd(1/a0,n=1)+3)<1e-12 and abs(run_gd(1/a0,n=2)-3)<1e-12)
# two-valley model with minima at 1 and 4, maximum at 2.25, deeper at 4
dp=lambda v:(v-1)*(v-2.25)*(v-4)
def tiny(v,eta=0.01,n=20000):
    for _ in range(n): v-=eta*dp(v)
    return v
r1,r2=tiny(1-0.05),tiny(4+0.05)
K['6406532035136']=letters(abs(r1-1)<1e-6, abs(r2-4)<1e-6, abs(r1-1)<1e-6 and abs(r2-1)<1e-6, abs(r1-4)<1e-6 and abs(r2-4)<1e-6, r1<-10, r2>10)
run('optimization',K,reasoned=['6406531337694','640653846064'])
