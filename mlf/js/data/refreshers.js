/* Short prerequisites. upgradesTo turns a card into a link to the full lesson once that topic is ready. [ADDED]
 * Computed values are checked by tests/assertions_refreshers.py. */
APP.registerRefreshers([
 {id:"ref-complex",title:"Complex numbers in five minutes",summary:"Conjugate, modulus, multiplying and dividing",
  blocks:[
   {t:"p",text:"A complex number is $z=a+bi$ with real $a,b$ and $i^2=-1$. Its **conjugate** is $\\bar z=a-bi$: only the sign of the imaginary part changes."},
   {t:"p",text:"The **modulus** is $\\lvert z\\rvert=\\sqrt{a^2+b^2}$, and $z\\bar z=\\lvert z\\rvert^2$, which is real and never negative. To divide, multiply top and bottom by the conjugate of the bottom."},
   {t:"co",kind:"remember",text:"The conjugate of a product is the product of the conjugates. A number is real exactly when it equals its conjugate."}
  ],
  quiz:[{id:"rf-c1",concept:"complex",type:"NUM",stem:"Find $\\lvert 3-4i\\rvert$.",key:"5",tolerance:0,explain:"$\\sqrt{9+16}=5$.",diff:"easy",tag:"[ADDED]"},
        {id:"rf-c2",concept:"complex",type:"MCQ",stem:"$(1+i)(1-i)$ equals",options:["$2$","$0$","$2i$"],key:"A",explain:"$1-i^2=2$.",diff:"easy",tag:"[ADDED]"}]},
 {id:"ref-matrix",title:"Matrix multiplication, determinant and rank",summary:"Shapes, the 2 by 2 determinant, counting independent rows",
  blocks:[
   {t:"p",text:"An $m\\times n$ matrix times an $n\\times p$ matrix gives an $m\\times p$ matrix. Entry $(i,j)$ is row $i$ of the first dotted with column $j$ of the second. In general $AB\\neq BA$."},
   {t:"p",text:"For a $2\\times2$ matrix, $\\det\\begin{bmatrix}a&b\\\\c&d\\end{bmatrix}=ad-bc$. A square matrix is invertible exactly when its determinant is not zero."},
   {t:"p",text:"The **rank** is the number of linearly independent rows, which equals the number of independent columns."}
  ],
  quiz:[{id:"rf-m1",concept:"matrix",type:"NUM",stem:"Find $\\det\\begin{bmatrix}2&3\\\\1&4\\end{bmatrix}$.",key:"5",tolerance:0,explain:"$8-3=5$.",diff:"easy",tag:"[ADDED]"},
        {id:"rf-m2",concept:"matrix",type:"NUM",stem:"What is the rank of $\\begin{bmatrix}1&2\\\\2&4\\end{bmatrix}$?",key:"1",tolerance:0,explain:"The second row is twice the first.",diff:"easy",tag:"[ADDED]"}]},
 {id:"ref-eigen",title:"Eigenvalue basics",summary:"What an eigen-pair is and how to find one",upgradesTo:"eigen-diagonalization",
  blocks:[
   {t:"p",text:"A non-zero vector $v$ is an **eigenvector** of a square matrix $A$ if $Av=\\lambda v$. The number $\\lambda$ is the **eigenvalue**."},
   {t:"p",text:"Eigenvalues solve $\\det(A-\\lambda I)=0$. For each one, solve $(A-\\lambda I)v=0$. The eigenvalues add to the trace and multiply to the determinant."}
  ],
  quiz:[{id:"rf-e1",concept:"eigen",type:"NUM",stem:"The larger eigenvalue of $\\begin{bmatrix}2&1\\\\1&2\\end{bmatrix}$ is",key:"3",tolerance:0,explain:"The eigenvalues are 3 and 1.",diff:"easy",tag:"[ADDED]"}]},
 {id:"ref-dot",title:"Dot product, length and projection",summary:"Angles, unit vectors and the shadow of a vector",
  blocks:[
   {t:"p",text:"For real vectors, $x^Ty=\\sum x_iy_i$ and the length is $\\lVert x\\rVert=\\sqrt{x^Tx}$. Two vectors are **orthogonal** when their dot product is 0."},
   {t:"p",text:"The **projection** of $x$ onto the line through a unit vector $w$ is $(x^Tw)\\,w$. If $w$ is not a unit vector, divide it by its length first."}
  ],
  quiz:[{id:"rf-d1",concept:"dot",type:"NUM",stem:"Find the length of $(2,-1,2)$.",key:"3",tolerance:0,explain:"$\\sqrt{4+1+4}=3$.",diff:"easy",tag:"[ADDED]"},
        {id:"rf-d2",concept:"dot",type:"NUM",stem:"$w=(1,0)$ and $x=(4,7)$. What is the first coordinate of the projection of $x$ onto $w$?",key:"4",tolerance:0,explain:"$(x^Tw)w=(4,0)$.",diff:"easy",tag:"[ADDED]"}]},
 {id:"ref-w1",title:"Week 1: tasks, losses and data splits",summary:"The four tasks, their losses, and what each data split is for",
  blocks:[
   {t:"p",text:"Use machine learning when the task is too large to do by hand **and** explicit rules cannot be written. A learning algorithm uses data to choose a model that keeps the loss small."},
   {t:"table",head:["Task","Goal","Loss, averaged over the points"],rows:[
     ["Regression","predict a real number","$(f(x_i)-y_i)^2$"],
     ["Classification","predict $-1$ or $+1$","1 if $f(x_i)\\ne y_i$, else 0"],
     ["Dimensionality reduction","encode with $f$, rebuild with $g$","$\\lVert g(f(x_i))-x_i\\rVert^2$"],
     ["Density estimation","estimate a density $p$","$-\\log p(x_i)$"]]},
   {t:"co",kind:"warn",text:"For a uniform density on $[a,b]$, a single point outside the interval has density 0 and makes the loss infinite."},
   {t:"co",kind:"remember",text:"Training data fits the parameters. Validation data chooses the model and its settings. Test data is used once, at the end."}
  ],
  quiz:[{id:"rf-w1a",concept:"ml-setup",type:"MCQ",stem:"Which data is used to choose between two trained models?",options:["training data","validation data","test data"],key:"B",explain:"Model selection uses validation data.",diff:"easy",tag:"[ADDED]"}]},
 {id:"ref-w2",title:"Week 2: gradients, Taylor and directions",summary:"Linear approximation, gradient and directional derivative",
  blocks:[
   {t:"p",text:"Near a point $v$, $f(x)\\approx f(v)+\\nabla f(v)^T(x-v)$. Adding $\\tfrac12(x-v)^TH(v)(x-v)$, with $H$ the Hessian, gives the second-order approximation."},
   {t:"p",text:"For a **unit** vector $u$, the directional derivative is $\\nabla f(v)^Tu$. When the gradient is not zero, it increases $f$ fastest along the gradient and decreases it fastest against it."},
   {t:"co",kind:"remember",text:"A continuous function has no jumps. A differentiable one also has no sharp corners, so $\\lvert x\\rvert$ is not differentiable at 0."}
  ],
  quiz:[{id:"rf-w2a",concept:"calculus",type:"NUM",stem:"$\\nabla f(v)=(3,4)$. Find the directional derivative along $u=(1,0)$.",key:"3",tolerance:0,explain:"$(3,4)\\cdot(1,0)=3$.",diff:"easy",tag:"[ADDED]"}]},
 {id:"ref-w3",title:"Week 3: projections and least squares",summary:"Solvability, the normal equation and ridge regression",
  blocks:[
   {t:"p",text:"$Ax=b$ has an exact solution exactly when $b$ lies in the column space of $A$. For $n$ columns, rank + nullity = $n$."},
   {t:"p",text:"The projection of $b$ onto the line through $a\\ne0$ is $Pb$ with $P=\\dfrac{aa^T}{a^Ta}$. Here $P^T=P$ and $P^2=P$, and the error $b-Pb$ is orthogonal to $a$."},
   {t:"p",text:"Least squares solves the normal equation $A^TAx=A^Tb$. With independent columns, $x=(A^TA)^{-1}A^Tb$. Polynomial regression uses the same equation, because the model is still linear in its parameters."},
   {t:"co",kind:"formula",text:"Ridge regression: $\\theta=(A^TA+\\lambda I)^{-1}A^Ty$. The inverse exists for every $\\lambda>0$."}
  ],
  quiz:[{id:"rf-w3a",concept:"least-squares",type:"NUM",stem:"Fit the constant model $y=\\theta$ to the values $2,4,9$ by least squares. Find $\\theta$.",key:"5",tolerance:0,explain:"The least squares constant is the mean, $15/3=5$.",diff:"easy",tag:"[ADDED]"}]}
]);

/* Weeks 3 and 4 foundations that the SVD, PCA and optimisation lessons use. */
(function(){
var mc=function(id,stem,options,key,hint,notes){return {id:id,concept:"foundations",type:"MCQ",stem:stem,options:options,key:key,diff:"easy",hints:[hint],explain:notes["ABCD".indexOf(key)],optionNotes:{A:notes[0],B:notes[1],C:notes[2]},tag:"[ADDED]"}};
APP.registerRefreshers([
{id:"ref-subspaces",title:"The four subspaces",summary:"Where inputs live, where outputs live, and what gets lost",
 blocks:[
  {t:"p",text:"**The question.** $A=\\begin{bmatrix}1&2\\\\2&4\\\\0&0\\end{bmatrix}$ takes vectors in $\\mathbb R^2$ to $\\mathbb R^3$. Which outputs are possible, and which inputs vanish?"},
  {t:"p",text:"**Work it out.** $Ax=(x_1+2x_2)\\,(1,2,0)^T$. Every output is a multiple of $(1,2,0)$: that line is the **column space**. The output is zero exactly when $x_1+2x_2=0$: the line through $(2,-1)$ is the **null space**."},
  {t:"table",head:["Space","Lives in","Here","Dimension"],rows:[["column space $C(A)$","$\\mathbb R^m$","span of $(1,2,0)$","$r=1$"],["null space $N(A)$","$\\mathbb R^n$","span of $(2,-1)$","$n-r=1$"],["row space $C(A^T)$","$\\mathbb R^n$","span of $(1,2)$","$r=1$"],["left null space $N(A^T)$","$\\mathbb R^m$","span of $(2,-1,0)$, $(0,0,1)$","$m-r=2$"]]},
  {t:"co",kind:"remember",text:"Row space is perpendicular to null space; column space is perpendicular to left null space. Check: $(1,2)\\cdot(2,-1)=0$."}],
 quiz:[mc("ref-sub-q1","A $5\\times3$ matrix has rank 2. The dimension of its left null space is",["$3$","$1$","$2$"],"A","It lives in the output space.",["$m-r=5-2=3$.","That is $n-r$, the null space.","That is the rank."])]},
{id:"ref-projection",title:"Projection and least squares",summary:"The closest point, the normal equations and polynomial features",
 blocks:[
  {t:"p",text:"**Project onto a line.** Which multiple of $a=(1,1)$ is closest to $b=(3,4)$? The error $b-ca$ must be perpendicular to $a$: $a^T(b-ca)=0$, so $c=\\dfrac{a^Tb}{a^Ta}=\\dfrac72$. The projection is $(3.5,3.5)$ and the error $(-0.5,0.5)$."},
  {t:"p",text:"**Least squares is the same picture.** Fit $y=w_0+w_1x$ to $(0,1),(1,2),(2,4)$. No line passes through all three, so choose the prediction $Xw$ closest to $y$: the error must be perpendicular to every column of $X$, which gives $X^TXw=X^Ty$."},
  {t:"p",text:"Here $X^TX=\\begin{bmatrix}3&3\\\\3&5\\end{bmatrix}$ and $X^Ty=(7,10)^T$, so $w=(\\tfrac56,\\;\\tfrac32)$. The errors $y-Xw=(\\tfrac16,-\\tfrac13,\\tfrac16)$ add to zero and are perpendicular to $(0,1,2)$."},
  {t:"p",text:"**Polynomial regression** changes only the columns. Use $1,x,x^2$: for $(-1,2),(0,1),(1,2)$ the weights $(1,0,1)$, that is $y=1+x^2$, fit exactly. The model is curved in $x$ and still linear in $w$."},
  {t:"co",kind:"warn",text:"A projection matrix $P$ satisfies $P^2=P$ and $P^T=P$: projecting twice changes nothing."}],
 quiz:[mc("ref-proj-q1","The projection of $(2,0)$ onto the line along $(1,1)$ is",["$(1,1)$","$(2,2)$","$(2,0)$"],"A","$c=a^Tb/a^Ta$.",["$c=2/2=1$.","That forgets to divide by $a^Ta$.","That point is not on the line."]),
  mc("ref-proj-q2","At the least-squares solution, the error $y-Xw$ is perpendicular to",["every column of $X$","$y$","$w$"],"A","Which equations define $w$?",["$X^T(y-Xw)=0$.","The error is not perpendicular to $y$ in general.","They live in different spaces."])]}
]);
})();
