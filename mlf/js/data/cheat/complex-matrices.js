/* Authored cheat sheet cards for complex matrices and Schur form. Read by the cheat sheet only (see pca.js for the card
   shape). Every number in an example is recomputed by tests/cheat_verify.py. */
(function () {
  "use strict";
  var R = String.raw;
  window.CHEATDATA = window.CHEATDATA || {};

  function text(x, y, s, cls, anchor) { return '<text x="' + x + '" y="' + y + '" class="' + (cls || '') + '" text-anchor="' + (anchor || 'middle') + '">' + s + '</text>'; }
  function dot(x, y, cls) { return '<circle cx="' + x + '" cy="' + y + '" r="5" class="' + cls + '"/>'; }

  /* where the eigenvalues of each family can sit in the complex plane */
  var PLANE = '<svg viewBox="0 0 300 190" role="img" aria-label="The complex plane. Hermitian eigenvalues lie on the real axis, unitary eigenvalues on the circle of radius one, skew-Hermitian eigenvalues on the imaginary axis">'
    + '<path d="M20 95H280" class="s-c1"/><path d="M150 12V178" class="s-c0"/><circle cx="150" cy="95" r="58" class="s-line"/>'
    + dot(236, 95, 's-t1') + dot(62, 95, 's-t1') + dot(150, 28, 's-t0') + dot(191, 54, 's-hot') + dot(109, 136, 's-hot')
    + text(278, 86, 'Re', 's-mut', 'end') + text(158, 16, 'Im', 's-mut', 'start') + text(214, 110, '1', 's-mut', 'start')
    + text(278, 116, 'Hermitian', 's-t1', 'end') + text(158, 34, 'skew-Hermitian', 's-t0', 'start')
    + text(200, 50, 'unitary: |λ| = 1', 's-b', 'start') + '</svg>';

  window.CHEATDATA['complex-matrices'] = {
    lookup: [
      ['"conjugate transpose", "$A^*$", "orthonormal vectors"', 'swap rows and columns, conjugate', 'cm-star'],
      ['"is Hermitian, find $a,b$"', '$a_{ji}=\\overline{a_{ij}}$, real diagonal', 'cm-herm'],
      ['"eigenvalues of this Hermitian matrix", "$A^3=A$"', 'real; match trace and determinant', 'cm-spec'],
      ['"find $k$ such that $A$ is unitary"', 'each column has length $1$', 'cm-utest'],
      ['"$Ux=b$, find $\\lVert x\\rVert^2$", "eigenvalue of a unitary matrix"', 'lengths kept, $\\lvert\\lambda\\rvert=1$', 'cm-uprop'],
      ['"both Hermitian and unitary", "$I-2uu^*$"', '$A^*=A$ and $A^2=I$', 'cm-both'],
      ['"sum / product of two unitary or Hermitian"', 'closure table', 'cm-closure'],
      ['"unitarily diagonalisable", "$A=UDU^*$"', 'check normal: $A^*A=AA^*$', 'cm-diag'],
      ['"Schur decomposition / Schur\'s theorem"', 'upper triangular, eigenvector first', 'cm-schur']
    ],
    cards: [
      { id: 'cm-star', concepts: ['conj-transpose', 'orthonormal'], title: 'Conjugate transpose and inner product',
        idea: 'Over complex numbers, "transpose" must also flip the sign of every $i$, so that a length stays a real number.',
        spot: ['"$A^*$", "$A^H$"', '"relationship between eigenvalues of $A$ and $A^*$"', '"$v_1,\\dots,v_n$ are orthonormal"'],
        formulas: [R`A^*=\overline{A}^{\,T},\qquad x^*y=\sum_k\overline{x_k}\,y_k`, R`(AB)^*=B^*A^*,\qquad\lambda(A^*)=\overline{\lambda(A)}`],
        keys: [['$A^*$ (or $A^H$)', 'conjugate transpose'], ['$\\overline{z}$', 'conjugate: $a+bi\\to a-bi$'], ['$x^*y$', 'complex inner product'], ['$\\lambda(A)$', 'an eigenvalue of $A$']],
        ex: { lines: [R`$x=(1,i)$, $y=(i,1)$`, R`$x^*y=1\cdot i+(-i)\cdot1$, and $x^*x=1+1$`], ans: R`$x^*y=0$ (orthogonal), $\lVert x\rVert^2=2$` },
        table: { head: ['Orthonormal $v_1,\\dots,v_n$', 'True?'], rows: [['$v_i^*v_j=0$ for $i\\ne j$', 'yes'], ['$v_i^*v_i=1$', 'yes'], ['matrix with them as columns is unitary / orthogonal', 'yes (square)'], ['that matrix is symmetric', 'not necessarily']] },
        trick: 'The eigenvalues of $A^T$ equal those of $A$; the star conjugates them.',
        trap: 'Using $x^Tx$: for $x=(1,i)$ it gives $0$, which cannot be a length.' },

      { id: 'cm-herm', concepts: ['hermitian-test'], title: 'Is it Hermitian?',
        idea: 'Mirror the matrix across its diagonal and flip the sign of $i$. Hermitian means nothing changes.',
        spot: ['"be a Hermitian matrix, find $a$ and $b$"', '"can a diagonal element be imaginary"', '"$B=B^H$"'],
        formulas: [R`A^*=A\iff a_{ji}=\overline{a_{ij}}`],
        keys: [['$a_{ij}$', 'entry in row $i$, column $j$'], ['$a_{ii}$', 'diagonal entry: must be real']],
        ex: { lines: [R`$\begin{bmatrix}2&1+i\\1-i&3\end{bmatrix}$`, R`Mirror pair: $\overline{1+i}=1-i$. Diagonal $2,3$ real`], ans: R`Hermitian` },
        table: { head: ['Type', 'Rule', 'Diagonal'], rows: [['symmetric', '$A^T=A$', 'anything'], ['Hermitian', '$A^*=A$', 'real'], ['skew-Hermitian', '$A^*=-A$', 'imaginary or $0$']] },
        trick: 'Check the diagonal first: one non-real entry ends it.',
        trap: 'Demanding equal mirror entries instead of conjugate ones. Symmetric and Hermitian agree only for real matrices.' },

      { id: 'cm-spec', concepts: ['hermitian-spectrum'], title: 'Eigenvalues of Hermitian matrices',
        idea: 'A Hermitian matrix only stretches along perpendicular directions, so its stretch factors are real.',
        spot: ['"eigenvalues of the Hermitian matrix"', '"which is true for a Hermitian matrix"', '"satisfying $A^3=A$"'],
        formulas: [R`A^*=A\ \Rightarrow\ \lambda\in\mathbb R,\quad v_1^*v_2=0\ (\lambda_1\ne\lambda_2)`, R`\lambda_1+\lambda_2=\operatorname{tr}A,\qquad\lambda_1\lambda_2=\det A`],
        keys: [['$v_1,v_2$', 'eigenvectors for $\\lambda_1,\\lambda_2$'], ['$\\operatorname{tr}A$', 'sum of the diagonal']],
        ex: { lines: [R`$A=\begin{bmatrix}3&i\\-i&5\end{bmatrix}$: trace $8$`, R`$\det=15-(i)(-i)=15-1=14$`], ans: R`$\lambda=4\pm\sqrt2$` },
        table: { head: ['Fact', 'Hermitian?'], rows: [['all eigenvalues real', 'yes'], ['diagonal entries real', 'yes'], ['unitarily diagonalisable', 'always'], ['eigenvalues distinct', 'not needed'], ['must be symmetric', 'no']] },
        trick: 'Test options by their sum against the trace, then their product against the determinant. For $p(A)=0$, each $\\lambda$ is a root: $A^3=A$ gives $-1,0,1$.',
        trap: '$(i)(-i)=1$, not $-1$. And never divide $\\lambda^3=\\lambda$ by $\\lambda$: you lose $0$.' },

      { id: 'cm-utest', concepts: ['unitary-test'], title: 'Is it unitary?',
        idea: 'Its columns are perpendicular arrows of length one.',
        spot: ['"find $k$ such that $A$ is a unitary matrix"', '"$B=\\frac1m(\\dots)$ is unitary for"'],
        formulas: [R`U^*U=I\iff\text{columns orthonormal}`],
        keys: [['$U^*$', 'conjugate transpose'], ['$I$', 'identity'], ['$\\lvert a+bi\\rvert^2$', '$a^2+b^2$']],
        ex: { lines: [R`$\frac1k\begin{bmatrix}2&-2+i\\2+i&2\end{bmatrix}$`, R`First column: $k^2=\lvert2\rvert^2+\lvert2+i\rvert^2=4+5$`], ans: R`$k=3$` },
        table: { head: ['Check', 'Must give'], rows: [['each column, $\\sum\\lvert u_k\\rvert^2$', '$1$'], ['two columns, $u^*v$', '$0$'], ['real matrix', 'orthogonal: $Q^TQ=I$']] },
        trick: 'One column gives $k$ up to sign; then confirm two columns are perpendicular.',
        trap: 'Squaring $(2+i)$ instead of its size: $\\lvert2+i\\rvert^2=5$, while $(2+i)^2$ is not even real.' },

      { id: 'cm-uprop', concepts: ['unitary-properties'], title: 'What unitary matrices keep',
        idea: 'A unitary matrix is a rotation or reflection: nothing gets longer or shorter.',
        spot: ['"$Ux=b$, what is $\\lVert x\\rVert^2$"', '"let $\\alpha$ be an eigenvalue of a unitary $A$"'],
        formulas: [R`\lVert Ux\rVert=\lVert x\rVert`, R`\lvert\lambda\rvert=1,\qquad\lvert\det U\rvert=1`],
        keys: [['$\\lVert x\\rVert^2$', '$\\sum\\lvert x_k\\rvert^2$'], ['$\\lambda$', 'any eigenvalue of $U$']],
        ex: { lines: [R`$Ux=(2+i,\ 1-2i,\ 3)$ with $U$ unitary`, R`$\lVert x\rVert^2=\lVert Ux\rVert^2=5+5+9$`], ans: R`$\lVert x\rVert^2=19$` },
        svg: PLANE,
        table: { head: ['Statement', 'Verdict'], rows: [['eigenvalues are $\\pm1$ only', 'false: any size-1 number'], ['eigenvectors can be chosen orthonormal', 'true'], ['$\\overline\\lambda$ is an eigenvalue of $U^*$', 'true'], ['always diagonalisable', 'true']] },
        trick: 'You never need $U$ or $x$: just take the length of the right-hand side.',
        trap: 'Adding squares of complex numbers instead of squared sizes.' },

      { id: 'cm-both', concepts: ['herm-unitary'], title: 'Hermitian and unitary together',
        idea: 'A matrix in both families undoes itself, like a mirror reflection.',
        spot: ['"Hermitian only / unitary only / both"', '"$A=I-2uu^*$ with $u^*u=1$"'],
        formulas: [R`A^*=A,\ A^*A=I\ \Rightarrow\ A^2=I,\ \lambda=\pm1`],
        keys: [['$u$', 'unit column vector'], ['$uu^*$', 'a matrix (column times row)'], ['$u^*u$', 'a number, here $1$']],
        ex: { lines: [R`$u=(1,1)/\sqrt2$`, R`$I-2uu^*=\begin{bmatrix}0&-1\\-1&0\end{bmatrix}$`], ans: R`Hermitian and unitary, $\lambda=1,-1$` },
        table: { head: ['Family', 'Rule', 'Eigenvalues'], rows: [['Hermitian', '$A^*=A$', 'real'], ['skew-Hermitian', '$A^*=-A$', 'imaginary'], ['unitary', '$A^*A=I$', 'size $1$'], ['normal (covers all three)', '$A^*A=AA^*$', 'anything']] },
        trick: 'Hermitian already? Then just check $A^2=I$.',
        trap: 'Thinking such a matrix must be diagonal: $\\begin{bmatrix}0&1\\\\1&0\\end{bmatrix}$ is not.' },

      { id: 'cm-closure', concepts: ['closure'], title: 'Sums and products',
        idea: 'Adding keeps "equal to its star"; multiplying keeps "length preserving". Rarely both.',
        spot: ['"Statement 1: $U+V$ is unitary. Statement 2: $UV$ is unitary"', '"$A,B$ both Hermitian"'],
        formulas: [R`(A+B)^*=A^*+B^*`, R`(AB)^*=B^*A^*`],
        keys: [['commute', '$AB=BA$']],
        ex: { lines: [R`$A=\begin{bmatrix}1&0\\0&-1\end{bmatrix}$, $B=\begin{bmatrix}0&1\\1&0\end{bmatrix}$, both Hermitian`], ans: R`$AB=\begin{bmatrix}0&1\\-1&0\end{bmatrix}$ is not Hermitian` },
        table: { head: ['Given', '$A+B$', '$AB$', '$A^{-1}$'], rows: [['Hermitian', 'Hermitian', 'only if they commute', 'Hermitian'], ['unitary', 'usually not', 'unitary', 'unitary']] },
        trick: 'To kill a claim about unitaries, try $I$ and $I$: $I+I=2I$ is not unitary.',
        trap: 'Testing a commuting pair such as $B=A$, which hides the failure.' },

      { id: 'cm-diag', concepts: ['unitary-diag'], title: 'Unitary diagonalisation',
        idea: 'You can rotate to axes where the matrix just stretches, exactly when it commutes with its own star.',
        spot: ['"$A=UDU^*$"', '"is / is not unitarily diagonalizable"'],
        formulas: [R`A=U\Lambda U^*\iff A^*A=AA^*`],
        keys: [['$U$', 'unitary: columns are eigenvectors'], ['$\\Lambda$ (or $D$)', 'diagonal matrix of eigenvalues'], ['normal', '$A^*A=AA^*$']],
        ex: { lines: [R`$A=\begin{bmatrix}0&1\\-1&0\end{bmatrix}$ is not Hermitian`, R`But $A^*A=AA^*=I$`], ans: R`Unitarily diagonalisable, $\lambda=\pm i$` },
        table: { head: ['Matrix', 'Unitarily diagonalisable?'], rows: [['Hermitian, skew-Hermitian, unitary', 'yes'], ['any normal', 'yes'], ['triangular but not diagonal', 'no']] },
        trick: 'If $D=I$ then $A=UIU^*=I$, and every non-zero vector is an eigenvector.',
        trap: 'Saying "not Hermitian, so not diagonalisable". Normal is the real requirement.' },

      { id: 'cm-schur', concepts: ['schur'], title: "Schur's theorem",
        idea: 'Every square matrix can be rotated into an upper triangle, with its eigenvalues on the diagonal.',
        spot: ['"find the Schur decomposition"', '"one eigenvalue and eigenvector are given"', '"statements about Schur\'s theorem"'],
        formulas: [R`U^*AU=T,\qquad T\ \text{upper triangular}`],
        keys: [['$U$', 'unitary; first column a unit eigenvector'], ['$T$', 'triangular; diagonal $=$ eigenvalues']],
        ex: { lines: [R`$A=\begin{bmatrix}1&0&1\\1&-1&0\\0&0&1\end{bmatrix}$, $\lambda=-1$ with $e_2=(0,1,0)$`, R`$U=\begin{bmatrix}0&1&0\\1&0&0\\0&0&1\end{bmatrix}$ puts $e_2$ first`], ans: R`$U^*AU=\begin{bmatrix}-1&1&0\\0&1&1\\0&0&1\end{bmatrix}$` },
        table: { head: ['', 'Schur', 'Diagonalisation'], rows: [['exists for', 'every square matrix', 'not all'], ['change of basis', 'unitary', 'any invertible'], ['result', 'triangular', 'diagonal'], ['diagonal when', '$A$ is normal', 'always']] },
        trick: 'Already upper triangular? Then $T=A$ with $U=I$.',
        trap: 'Expecting a diagonal $T$ for a non-normal matrix, or choosing a $U$ whose first column is not the eigenvector.' }
    ]
  };
})();
