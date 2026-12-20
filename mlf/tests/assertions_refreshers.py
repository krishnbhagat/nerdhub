"""Checks every computed value in js/data/refreshers.js."""
import sympy as sp
assert abs(3-4*sp.I)==5 and sp.expand((1+sp.I)*(1-sp.I))==2
assert sp.Matrix([[2,3],[1,4]]).det()==5 and sp.Matrix([[1,2],[2,4]]).rank()==1
assert max(sp.Matrix([[2,1],[1,2]]).eigenvals())==3
assert sp.Matrix([2,-1,2]).norm()==3
w,x=sp.Matrix([1,0]),sp.Matrix([4,7]); assert (x.dot(w)*w)[0]==4
print("refreshers: 7 computed values, 0 problems")
