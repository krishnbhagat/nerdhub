/* Glossary: terms in plain words, each with a short example. [ADDED] link:false keeps a word out of lesson linking; after limits a link to that wording. */
APP.registerGlossary([
 {
  "term": "matrix",
  "alias": [
   "matrices"
  ],
  "def": "A rectangular table of numbers. As an action, it turns an input vector into an output vector.",
  "ex": "$\\begin{bmatrix}2&0\\\\0&3\\end{bmatrix}$ sends $(1,1)$ to $(2,3)$.",
  "link": false
 },
 {
  "term": "vector",
  "alias": [
   "vectors"
  ],
  "def": "An ordered list of numbers, written as a column.",
  "ex": "$(3,4)$ is a vector in $\\mathbb R^2$ with length $5$.",
  "link": false
 },
 {
  "term": "transpose",
  "def": "The matrix with rows and columns swapped, written Aᵀ.",
  "ex": "$\\begin{bmatrix}1&2\\\\3&4\\end{bmatrix}^T=\\begin{bmatrix}1&3\\\\2&4\\end{bmatrix}$.",
  "alias": [
   "transposes"
  ]
 },
 {
  "term": "conjugate transpose",
  "def": "Transpose the matrix, then take the complex conjugate of every entry. Written A*.",
  "ex": "$\\begin{bmatrix}1&i\\\\0&2\\end{bmatrix}^*=\\begin{bmatrix}1&0\\\\-i&2\\end{bmatrix}$."
 },
 {
  "term": "Hermitian",
  "def": "A square matrix with A* = A.",
  "ex": "$\\begin{bmatrix}2&i\\\\-i&3\\end{bmatrix}$ equals its own conjugate transpose."
 },
 {
  "term": "unitary",
  "def": "A square matrix with U*U = I. It keeps lengths and inner products.",
  "ex": "$\\begin{bmatrix}i&0\\\\0&1\\end{bmatrix}$ keeps every length."
 },
 {
  "term": "orthogonal matrix",
  "def": "A real square matrix with QᵀQ = I.",
  "ex": "A rotation by $90^\\circ$, $\\begin{bmatrix}0&-1\\\\1&0\\end{bmatrix}$.",
  "alias": [
   "orthogonal matrices"
  ]
 },
 {
  "term": "orthonormal",
  "def": "Vectors of length 1 that are orthogonal to each other.",
  "ex": "$(1,0)$ and $(0,1)$."
 },
 {
  "term": "inner product",
  "def": "A way to multiply two vectors into one number. For complex vectors it is x*y.",
  "ex": "$(1,2)\\cdot(3,4)=1\\cdot3+2\\cdot4=11$."
 },
 {
  "term": "eigenvalue",
  "alias": [
   "eigenvalues"
  ],
  "def": "A number λ with Av = λv for some non-zero v.",
  "ex": "$\\begin{bmatrix}2&0\\\\0&5\\end{bmatrix}$ has eigenvalues $2$ and $5$."
 },
 {
  "term": "eigenvector",
  "alias": [
   "eigenvectors"
  ],
  "def": "A non-zero vector that A only rescales.",
  "ex": "For $\\begin{bmatrix}2&0\\\\0&5\\end{bmatrix}$, $(0,1)$ is only stretched by $5$."
 },
 {
  "term": "characteristic polynomial",
  "def": "det(A − λI). Its roots are the eigenvalues.",
  "ex": "For $\\begin{bmatrix}2&0\\\\0&5\\end{bmatrix}$ it is $(2-\\lambda)(5-\\lambda)$."
 },
 {
  "term": "trace",
  "def": "The sum of the diagonal entries. It equals the sum of the eigenvalues.",
  "ex": "The trace of $\\begin{bmatrix}1&2\\\\3&4\\end{bmatrix}$ is $1+4=5$."
 },
 {
  "term": "determinant",
  "def": "A single number attached to a square matrix. It equals the product of the eigenvalues.",
  "ex": "$\\det\\begin{bmatrix}1&2\\\\3&4\\end{bmatrix}=4-6=-2$.",
  "alias": [
   "determinants"
  ]
 },
 {
  "term": "rank",
  "def": "The number of independent columns, which equals the number of independent rows.",
  "ex": "$\\begin{bmatrix}1&2\\\\2&4\\end{bmatrix}$ has rank $1$: column 2 is twice column 1."
 },
 {
  "term": "diagonalisable",
  "alias": [
   "diagonalizable"
  ],
  "def": "Able to be written as S D S⁻¹ with D diagonal.",
  "ex": "$\\begin{bmatrix}1&1\\\\0&2\\end{bmatrix}$ is, because its two eigenvalues differ."
 },
 {
  "term": "triangular",
  "alias": [
   "upper triangular"
  ],
  "def": "All entries on one side of the diagonal are zero.",
  "ex": "$\\begin{bmatrix}1&7\\\\0&2\\end{bmatrix}$ is upper triangular."
 },
 {
  "term": "Schur form",
  "alias": [
   "Schur decomposition"
  ],
  "def": "Every square matrix can be written as U T U* with U unitary and T upper triangular.",
  "ex": "For a triangular matrix, take $U=I$ and $T$ equal to the matrix."
 },
 {
  "term": "quadratic form",
  "alias": [
   "quadratic forms"
  ],
  "def": "An expression xᵀAx: every term has total degree two.",
  "ex": "$x^2+4xy+y^2$ comes from $A=\\begin{bmatrix}1&2\\\\2&1\\end{bmatrix}$."
 },
 {
  "term": "positive definite",
  "def": "xᵀAx > 0 for every non-zero x.",
  "ex": "$x^2+y^2$."
 },
 {
  "term": "positive semidefinite",
  "def": "xᵀAx ≥ 0 for every x.",
  "ex": "$(x+y)^2$ is zero at $(1,-1)$ but never negative."
 },
 {
  "term": "indefinite",
  "def": "xᵀAx takes both positive and negative values.",
  "ex": "$x^2-y^2$."
 },
 {
  "term": "principal minor",
  "alias": [
   "principal minors"
  ],
  "def": "The determinant of a submatrix that keeps the same rows and columns.",
  "ex": "Keeping only row 2 and column 2 of $\\begin{bmatrix}1&2\\\\3&4\\end{bmatrix}$ gives $4$."
 },
 {
  "term": "singular value",
  "alias": [
   "singular values"
  ],
  "def": "The square root of an eigenvalue of AᵀA (or A*A).",
  "ex": "$\\begin{bmatrix}3&0\\\\0&-2\\end{bmatrix}$ has singular values $3$ and $2$."
 },
 {
  "term": "singular vector",
  "alias": [
   "singular vectors"
  ],
  "def": "A right singular vector is a unit eigenvector of AᵀA; the matching left one is Av divided by the singular value.",
  "ex": "For $\\begin{bmatrix}3&0\\\\0&-2\\end{bmatrix}$, $(1,0)$ is the first right singular vector."
 },
 {
  "term": "condition number",
  "def": "The largest singular value divided by the smallest, for an invertible matrix.",
  "ex": "Singular values $3$ and $2$ give $3/2$."
 },
 {
  "term": "column space",
  "def": "All vectors of the form Ax.",
  "ex": "For $\\begin{bmatrix}1&2\\\\2&4\\end{bmatrix}$ it is the line through $(1,2)$."
 },
 {
  "term": "null space",
  "def": "All x with Ax = 0.",
  "ex": "For $\\begin{bmatrix}1&2\\\\2&4\\end{bmatrix}$ it is the line through $(-2,1)$.",
  "alias": [
   "nullspace"
  ]
 },
 {
  "term": "mean",
  "def": "The average of the data points, taken coordinate by coordinate.",
  "ex": "The mean of $(1,2)$ and $(3,6)$ is $(2,4)$.",
  "after": "(?:\\bthe|\\bdata|\\bsample)\\s+$"
 },
 {
  "term": "covariance matrix",
  "def": "The average of (x − mean)(x − mean)ᵀ over the data. This site divides by n.",
  "ex": "For the points $(-1,-1)$ and $(1,1)$ it is $\\begin{bmatrix}1&1\\\\1&1\\end{bmatrix}$."
 },
 {
  "term": "principal component",
  "alias": [
   "principal components"
  ],
  "def": "A unit direction along which the centred data varies most, taken in order.",
  "ex": "For points on the line $y=x$, the first one is $(1,1)/\\sqrt2$."
 },
 {
  "term": "reconstruction error",
  "def": "The mean squared distance between the data points and their rebuilt versions.",
  "ex": "Points on one line, projected onto that line, have error $0$."
 },
 {
  "term": "gradient",
  "def": "The vector of first partial derivatives. It points in the direction of fastest increase.",
  "ex": "For $f=x^2+3y^2$, $\\nabla f=(2x,6y)$.",
  "alias": [
   "gradients"
  ]
 },
 {
  "term": "Hessian",
  "def": "The matrix of second partial derivatives.",
  "ex": "For $f=x^2+3y^2$ it is $\\begin{bmatrix}2&0\\\\0&6\\end{bmatrix}$.",
  "alias": [
   "Hessians"
  ]
 },
 {
  "term": "stationary point",
  "def": "A point where the gradient is zero.",
  "ex": "$(0,0)$ for $f=x^2+3y^2$.",
  "alias": [
   "stationary points"
  ]
 },
 {
  "term": "saddle point",
  "def": "A stationary point that is higher in some directions and lower in others.",
  "ex": "$(0,0)$ for $f=x^2-y^2$.",
  "alias": [
   "saddle points"
  ]
 },
 {
  "term": "learning rate",
  "alias": [
   "step size"
  ],
  "def": "The number that multiplies the gradient in one step of gradient descent.",
  "ex": "In $x_{t+1}=x_t-\\eta f'(x_t)$ it is $\\eta$."
 },
 {
  "term": "convex",
  "def": "A function is convex when its graph lies on or below the straight line joining any two of its points.",
  "ex": "$x^2$ is convex; $-x^2$ is not.",
  "alias": [
   "convexity",
   "convex function",
   "convex functions"
  ]
 },
 {
  "term": "basis",
  "alias": [
   "bases"
  ],
  "def": "A set of independent vectors that builds every vector of the space in exactly one way.",
  "ex": "$(1,0)$ and $(1,1)$ form a basis of $\\mathbb R^2$."
 },
 {
  "term": "linearly independent",
  "alias": [
   "linear independence"
  ],
  "def": "No vector in the set can be built from the others.",
  "ex": "$(1,0)$ and $(1,1)$ are; $(1,2)$ and $(2,4)$ are not."
 },
 {
  "term": "orthogonal projection",
  "alias": [
   "orthogonal projections",
   "projection",
   "projections"
  ],
  "def": "The closest point in a line or subspace. The leftover part is at a right angle to it.",
  "ex": "Projecting $(3,4)$ onto the $x$-axis gives $(3,0)$."
 },
 {
  "term": "gradient descent",
  "def": "Repeated small steps against the gradient to lower a function.",
  "ex": "For $f=x^2$, $x=1$ and rate $0.1$, the next point is $0.8$."
 },
 {
  "term": "convex set",
  "alias": [
   "convex sets"
  ],
  "def": "A set that contains the whole line segment between any two of its points.",
  "ex": "A filled disc is convex; a ring is not."
 },
 {
  "term": "convex combination",
  "alias": [
   "convex combinations"
  ],
  "def": "A weighted average: the weights are non-negative and add to 1.",
  "ex": "$0.25\\,a+0.75\\,b$."
 },
 {
  "term": "Lagrange multiplier",
  "alias": [
   "Lagrange multipliers"
  ],
  "def": "The extra number λ that links the gradient of the goal to the gradient of an equality constraint at an optimum.",
  "ex": "To minimise $x^2+y^2$ with $x+y=2$: at $(1,1)$, $\\nabla f=(2,2)=\\lambda(1,1)$ with $\\lambda=2$."
 },
 {
  "term": "Taylor polynomial",
  "alias": [
   "Taylor polynomials",
   "Taylor series"
  ],
  "def": "A polynomial that matches the value and first few derivatives of a function at one point.",
  "ex": "For $e^x$ at $0$, degree 2: $1+x+x^2/2$."
 }
]);
