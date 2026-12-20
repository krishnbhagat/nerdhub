/* Authored cheat sheet cards for eigenvalues and diagonalisation. Read by the cheat sheet only (see pca.js for the card
   shape). Every number in an example is recomputed by tests/cheat_verify.py. */
(function () {
  "use strict";
  var R = String.raw;
  window.CHEATDATA = window.CHEATDATA || {};

  window.CHEATDATA['eigen-diagonalization'] = {
    lookup: [
      ['"which are eigenvalues / eigenvectors"', 'multiply $Av$ and compare with $v$', 'eg-find'],
      ['"$\\det(2A)$", "eigenvalues of $AA^T$ add to"', 'trace $=\\sum\\lambda$, $\\det=\\prod\\lambda$', 'eg-trace'],
      ['"eigenvalues of $A^2$, $A^{-1}$, $A+cI$"', 'apply the same operation to $\\lambda$', 'eg-trace'],
      ['"rank", "nullity", "singular", "invertible"', 'rank $+$ nullity $=n$; zero $\\lambda$', 'eg-rank'],
      ['"diagonalise as $Q\\Lambda Q^T$", "is not diagonalisable"', 'enough independent eigenvectors?', 'eg-diag']
    ],
    cards: [
      { id: 'eg-find', concepts: ['eigen-compute'], title: 'Find eigenvalues and eigenvectors',
        idea: 'An eigenvector is a direction the matrix only stretches; the eigenvalue is the stretch factor.',
        spot: ['"which pair represents the eigenvalues"', '"which of the following is/are eigenvectors"'],
        formulas: [R`Av=\lambda v,\quad v\ne0`, R`\det(A-\lambda I)=0`, R`2\times2:\ \lambda^2-\operatorname{tr}A\,\lambda+\det A=0`],
        keys: [['$\\lambda$', 'eigenvalue (may be complex or $0$)'], ['$v$', 'eigenvector, never zero'], ['$I$', 'identity']],
        ex: { lines: [R`$A=\begin{bmatrix}1+i&2\\0&3+i\end{bmatrix}$ is triangular`, R`$\lambda=1+i,\ 3+i$; solve $(A-\lambda I)v=0$`], ans: R`$v=(1,0)$ and $(1,1)$` },
        table: { head: ['Matrix', 'Eigenvalues'], rows: [['triangular or diagonal', 'the diagonal entries'], [R`$\begin{bmatrix}a&b\\b&a\end{bmatrix}$`, '$a\\pm b$'], ['every row sums to $s$', '$s$ is one, with $(1,\\dots,1)$'], ['rank one, $aa^T$', '$\\lVert a\\rVert^2$, then zeros']] },
        trick: 'For eigenvector options do not solve: multiply $Av$ and see if it is a multiple of $v$. Any non-zero multiple counts, complex ones too.',
        trap: 'Reading diagonal entries as eigenvalues when the matrix is not triangular.' },

      { id: 'eg-trace', concepts: ['trace-det'], title: 'Trace, determinant and shortcuts',
        idea: 'The eigenvalues add up to the diagonal sum and multiply to the determinant.',
        spot: ['"eigenvalues $2,3,5$, what is $\\det(2A)$"', '"eigenvalues of $AA^T$ are $a,b,c$, find $a+b+c$"'],
        formulas: [R`\operatorname{tr}A=\sum\lambda_i,\qquad\det A=\prod\lambda_i`, R`\det(cA)=c^n\det A`],
        keys: [['$n$', 'size of the square matrix'], ['$c$', 'a number'], ['$\\prod$', 'product']],
        ex: { lines: [R`$3\times3$ with $\lambda=2,3,5$: $\det A=30$`, R`$\det(2A)=2^3\cdot30$`], ans: R`$\det(2A)=240$` },
        table: { head: ['Matrix', 'Eigenvalues'], rows: [['$cA$', '$c\\lambda$'], ['$A+cI$', '$\\lambda+c$'], ['$A^k$', '$\\lambda^k$'], ['$A^{-1}$', '$1/\\lambda$'], ['$A^T$', 'the same $\\lambda$']] },
        trick: 'For $aa^T$ with $a=(-1,2,2)$ the eigenvalues add to the trace $=\\lVert a\\rVert^2=9$. No characteristic polynomial needed.',
        trap: 'Writing $\\det(cA)=c\\det A$.' },

      { id: 'eg-rank', concepts: ['rank-invert'], title: 'Rank, nullity and invertibility',
        idea: 'Rank counts the directions that survive; nullity counts the ones squashed to zero.',
        spot: ['"$M$ is singular / invertible"', '"the rank is, the nullity is"'],
        formulas: [R`\operatorname{rank}A+\operatorname{nullity}A=n`, R`\det A=0\iff 0\text{ is an eigenvalue}`],
        keys: [['$n$', 'number of columns'], ['nullity', 'dimension of the solutions of $Ax=0$'], ['singular', 'not invertible']],
        ex: { lines: [R`$M=\begin{bmatrix}2&4\\1&2\end{bmatrix}$: rank $1$, nullity $1$`, R`$\lambda=4,0$: two different values`], ans: R`Singular, yet diagonalisable` },
        table: { head: ['', 'diagonalisable', 'not diagonalisable'], rows: [['invertible', R`$\begin{bmatrix}1&0\\0&2\end{bmatrix}$`, R`$\begin{bmatrix}1&1\\0&1\end{bmatrix}$`], ['singular', R`$\begin{bmatrix}1&0\\0&0\end{bmatrix}$`, R`$\begin{bmatrix}0&1\\0&0\end{bmatrix}$`]] },
        trick: 'Two equal rows, or one row a multiple of another: singular at sight.',
        trap: 'Believing singular matrices cannot be diagonalised. The two questions are unrelated.' },

      { id: 'eg-diag', concepts: ['diagonalization'], title: 'Diagonalisation',
        idea: 'Change to eigenvector axes and the matrix becomes pure stretching.',
        spot: ['"diagonalize it as $A=Q\\Lambda Q^T$"', '"$A$ is not diagonalizable"'],
        formulas: [R`A=PDP^{-1}`, R`A^k=PD^kP^{-1}`],
        keys: [['$P$', 'columns are $n$ independent eigenvectors'], ['$D$ (or $\\Lambda$)', 'eigenvalues, in the same order'], ['AM', 'times $\\lambda$ repeats as a root'], ['GM', 'independent eigenvectors for $\\lambda$']],
        ex: { lines: [R`$A=\begin{bmatrix}2&1\\1&2\end{bmatrix}$, $\lambda=3,1$`, R`$P=\begin{bmatrix}1&1\\1&-1\end{bmatrix}$`], ans: R`$A=P\begin{bmatrix}3&0\\0&1\end{bmatrix}P^{-1}$` },
        table: { head: ['Test', 'Diagonalisable?'], rows: [['$n$ distinct eigenvalues', 'yes'], ['real symmetric or Hermitian', 'yes, with orthonormal vectors'], ['GM $=$ AM for every $\\lambda$', 'yes'], ['some GM $<$ AM', 'no'], ['similar matrices $B=S^{-1}AS$', 'same eigenvalues']] },
        trick: 'Check options for $\\Lambda$ by trace first, then determinant.',
        trap: 'Calling a Hermitian matrix non-diagonalisable, or using $U^T$ where a complex matrix needs $U^*$.' }
    ]
  };
})();
