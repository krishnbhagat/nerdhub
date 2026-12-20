/* MLF manifest. Totals are not stored here: js/counts.js is generated from the packs. */
APP.manifest={
 "slug": "mlf",
 "subject": "Machine Learning Foundations",
 "short": "MLF",
 "dataVersion": 1,
 "engineVersion": "1.0.0",
 "toolkit": [
  "MATHS"
 ],
 "defaultExam": "q2",
 "hubUrl": "../",
 "legacyStorageKeys": [],
 "conventions": [
  "Vectors are columns. A*, A^H and A† mean conjugate transpose. The complex inner product x*y conjugates the first argument.",
  "Hermitian: A* = A. Unitary: U*U = I. Orthogonal means real and unitary.",
  "An eigenvector is never the zero vector. Any non-zero (also complex) multiple gives the same eigen-direction.",
  "Definiteness is a property of xᵀAx. If A is not symmetric, test its symmetric part (A + Aᵀ)/2, not the eigenvalues of A.",
  "SVD: A = Q1 Σ Q2ᵀ (also written UΣVᵀ), singular values non-negative and in descending order. Signs of paired singular vectors, and the basis inside a repeated singular value, are not unique.",
  "Covariance uses 1/n: C = (1/n) Σ (xᵢ − x̄)(xᵢ − x̄)ᵀ. With 1/(n−1), one bank answer would not match.",
  "For a data matrix, check on every question whether rows or columns are the samples. The dual PCA questions use rows as samples.",
  "A principal component is a unit vector with either sign. The projection of a point is x̄ + ((x − x̄)·w)w; the score (x − x̄)·w is a different thing.",
  "Reconstruction error is the mean of the squared distances.",
  "Gradient descent: x(t+1) = x(t) − η(t) ∇f(x(t)), all coordinates updated from the old point. Take the first value of t from each question.",
  "log means the natural logarithm."
 ],
 "flags": [
  "Exam date not given",
  "Week placement of topics is proposed"
 ],
 "exams": {
  "q1": {
   "label": "Quiz 1",
   "status": "planned",
   "weeks": [
    1,
    2,
    3,
    4
   ],
   "newWeeks": [],
   "examDate": "",
   "papers": [],
   "expected": {
    "pyqs": 0,
    "marks": 0,
    "papers": 0
   }
  },
  "q2": {
   "label": "Quiz 2",
   "status": "ready",
   "weeks": [
    5,
    6,
    7,
    8
   ],
   "newWeeks": [
    5,
    6,
    7,
    8
   ],
   "examDate": "",
   "papers": [
    "2022 July: IIT M DIPLOMA QUIZ2 EXAM 20",
    "2023 Aug: IIT M FOUNDATION AN4 EXAM 20",
    "2023 Dec: IIT M AN4 EXAM QDD4",
    "2024 Mar24: IIT M AN EXAM QDD4",
    "2024 Aug04: IIT M AN EXAM QDF2",
    "2024 Dec01: IIT M AN EXAM QDF2",
    "2025 Mar16: IIT M AN EXAM QDF4",
    "2025 Aug3: IIT M AN EXAM QIV4",
    "Machine Learning Foundations 06 Apr 26",
    "Machine Learning Foundations 14 Aug 26"
   ],
   "expected": {
    "pyqs": 140,
    "marks": 410.0,
    "papers": 10
   }
  },
  "et": {
   "label": "End Term",
   "status": "planned",
   "weeks": [
    1,
    2,
    3,
    4,
    5,
    6,
    7,
    8,
    9,
    10,
    11,
    12
   ],
   "newWeeks": [
    9,
    10,
    11,
    12
   ],
   "examDate": "",
   "papers": [],
   "expected": {
    "pyqs": 0,
    "marks": 0,
    "papers": 0
   }
  }
 },
 "weeks": [
  {
   "num": 1,
   "title": "Introduction to machine learning",
   "goal": "",
   "topicIds": [],
   "outcomes": [],
   "lectures": [],
   "note": "No lessons for this week on this site yet."
  },
  {
   "num": 2,
   "title": "Calculus",
   "goal": "",
   "topicIds": [],
   "outcomes": [],
   "lectures": [],
   "note": "No lessons for this week on this site yet."
  },
  {
   "num": 3,
   "title": "Linear Algebra - Least Squares Regression",
   "goal": "",
   "topicIds": [],
   "outcomes": [],
   "lectures": [],
   "note": "No lessons for this week on this site yet."
  },
  {
   "num": 4,
   "title": "Linear Algebra - Eigenvalues and eigenvectors",
   "goal": "",
   "topicIds": [
    "eigen-diagonalization"
   ],
   "outcomes": [],
   "lectures": []
  },
  {
   "num": 5,
   "title": "Linear Algebra - Symmetric matrices",
   "goal": "",
   "topicIds": [
    "eigen-diagonalization",
    "complex-matrices",
    "quadratic-forms"
   ],
   "outcomes": [],
   "lectures": [],
   "flag": "Which topic sits in which week is a proposed placement; the week titles come from the public course page."
  },
  {
   "num": 6,
   "title": "Linear Algebra - Singular value decomposition, Principal Component Analysis in Image Processing",
   "goal": "",
   "topicIds": [
    "svd",
    "pca"
   ],
   "outcomes": [],
   "lectures": [],
   "flag": "Which topic sits in which week is a proposed placement; the week titles come from the public course page."
  },
  {
   "num": 7,
   "title": "Unconstrained Optimisation",
   "goal": "",
   "topicIds": [
    "optimization"
   ],
   "outcomes": [],
   "lectures": [],
   "flag": "Which topic sits in which week is a proposed placement; the week titles come from the public course page."
  },
  {
   "num": 8,
   "title": "Convex sets, functions, and optimisation problems",
   "goal": "",
   "topicIds": [
    "optimization"
   ],
   "outcomes": [],
   "lectures": [],
   "flag": "Which topic sits in which week is a proposed placement; the week titles come from the public course page.",
   "note": "No past question here is mainly about convexity. It is a short extra section at the end of Optimisation."
  },
  {
   "num": 9,
   "title": "Constrained Optimisation and Lagrange Multipliers (logistic regression as an optimization problem)",
   "goal": "",
   "topicIds": [],
   "outcomes": [],
   "lectures": [],
   "note": "No lessons for this week on this site yet."
  },
  {
   "num": 10,
   "title": "Examples of probabilistic models",
   "goal": "",
   "topicIds": [],
   "outcomes": [],
   "lectures": [],
   "note": "No lessons for this week on this site yet."
  },
  {
   "num": 11,
   "title": "Exponential Family of distributions",
   "goal": "",
   "topicIds": [],
   "outcomes": [],
   "lectures": [],
   "note": "No lessons for this week on this site yet."
  },
  {
   "num": 12,
   "title": "Parameter estimation, Expectation Maximization",
   "goal": "",
   "topicIds": [],
   "outcomes": [],
   "lectures": [],
   "note": "No lessons for this week on this site yet."
  }
 ],
 "topics": [
  {
   "id": "eigen-diagonalization",
   "name": "Eigenvalues & Diagonalisation",
   "short": "Eigenvalues",
   "mark": "Eig",
   "weeks": [
    4,
    5
   ],
   "status": "ready",
   "uses": [],
   "why": "Eigen-pairs, trace, determinant and rank: every later topic computes with them.",
   "subs": [
    {
     "id": "1.2",
     "week": 5,
     "name": "Eigenvalues, Eigenvectors, Rank, Determinant & Diagonalization",
     "aliases": []
    }
   ],
   "expected": {
    "q2": {
     "pyqs": 10,
     "marks": 27.0
    }
   },
   "packs": {
    "q2": [
     "eigen-diagonalization.js"
    ]
   },
   "patches": []
  },
  {
   "id": "complex-matrices",
   "name": "Complex Matrices & Schur",
   "short": "Complex matrices",
   "mark": "C",
   "weeks": [
    5
   ],
   "status": "ready",
   "uses": [
    "eigen-diagonalization"
   ],
   "why": "Conjugate transpose, Hermitian and unitary matrices and the Schur form. SVD later needs unitary bases.",
   "subs": [
    {
     "id": "1.1",
     "week": 5,
     "name": "Orthonormal Vectors, Hermitian Matrices & Unitary Matrices",
     "aliases": []
    },
    {
     "id": "1.3",
     "week": 5,
     "name": "Schur's Decomposition & Schur's Theorem",
     "aliases": []
    }
   ],
   "expected": {
    "q2": {
     "pyqs": 28,
     "marks": 86.0
    }
   },
   "packs": {
    "q2": [
     "complex-matrices.js"
    ]
   },
   "patches": []
  },
  {
   "id": "quadratic-forms",
   "name": "Quadratic Forms & Definiteness",
   "short": "Quadratic forms",
   "mark": "Q",
   "weeks": [
    5
   ],
   "status": "ready",
   "uses": [
    "eigen-diagonalization",
    "complex-matrices"
   ],
   "why": "The matrix of a form and its definiteness. Covariance, AᵀA and the Hessian test depend on it.",
   "subs": [
    {
     "id": "1.4",
     "week": 5,
     "name": "Quadratic Forms & Definiteness of Matrices",
     "aliases": []
    }
   ],
   "expected": {
    "q2": {
     "pyqs": 18,
     "marks": 49.0
    }
   },
   "packs": {
    "q2": [
     "quadratic-forms.js"
    ]
   },
   "patches": []
  },
  {
   "id": "svd",
   "name": "SVD & Four Subspaces",
   "short": "SVD",
   "mark": "SVD",
   "weeks": [
    6
   ],
   "status": "ready",
   "uses": [
    "eigen-diagonalization",
    "complex-matrices",
    "quadratic-forms"
   ],
   "why": "Building and using the singular value decomposition. PCA is closely tied to it.",
   "subs": [
    {
     "id": "1.5",
     "week": 6,
     "name": "Singular Value Decomposition (SVD) & Fundamental Subspaces",
     "aliases": []
    }
   ],
   "expected": {
    "q2": {
     "pyqs": 22,
     "marks": 60.0
    }
   },
   "packs": {
    "q2": [
     "svd.js"
    ]
   },
   "patches": []
  },
  {
   "id": "pca",
   "name": "Principal Component Analysis",
   "short": "PCA",
   "mark": "PCA",
   "weeks": [
    6
   ],
   "status": "ready",
   "uses": [
    "eigen-diagonalization",
    "quadratic-forms",
    "svd"
   ],
   "why": "The chain from covariance to direction to projection.",
   "subs": [
    {
     "id": "2.1",
     "week": 6,
     "name": "PCA Theory, Variance & Dual Space Concepts",
     "aliases": []
    },
    {
     "id": "2.2",
     "week": 6,
     "name": "Sample Mean, Covariance Matrix & Eigenvalues",
     "aliases": []
    },
    {
     "id": "2.3",
     "week": 6,
     "name": "Principal Component Directions, Projections & Reconstruction Error",
     "aliases": []
    }
   ],
   "expected": {
    "q2": {
     "pyqs": 34,
     "marks": 99.0
    }
   },
   "packs": {
    "q2": [
     "pca.js"
    ]
   },
   "patches": []
  },
  {
   "id": "optimization",
   "name": "Taylor, Optimality & Gradient Descent",
   "short": "Optimisation",
   "mark": "Opt",
   "weeks": [
    7,
    8
   ],
   "status": "ready",
   "uses": [
    "quadratic-forms"
   ],
   "why": "Local approximation, optimality tests and gradient descent, which later ML models rely on.",
   "subs": [
    {
     "id": "3.1",
     "week": 7,
     "name": "Taylor Series Expansion & Function Approximation",
     "aliases": []
    },
    {
     "id": "3.2",
     "week": 7,
     "name": "Optimality Conditions, Unconstrained & Constrained Optimization",
     "aliases": []
    },
    {
     "id": "3.3",
     "week": 7,
     "name": "Gradient Descent Algorithm",
     "aliases": []
    }
   ],
   "expected": {
    "q2": {
     "pyqs": 28,
     "marks": 89.0
    }
   },
   "packs": {
    "q2": [
     "optimization.js"
    ]
   },
   "patches": []
  }
 ]
};
