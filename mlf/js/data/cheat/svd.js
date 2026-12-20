/* Authored cheat sheet cards for the SVD and the four subspaces. Read by the cheat sheet only (see pca.js for the card
   shape). Every number in an example is recomputed by tests/cheat_verify.py. */
(function () {
  "use strict";
  var R = String.raw;
  window.CHEATDATA = window.CHEATDATA || {};

  function text(x, y, s, cls, anchor) { return '<text x="' + x + '" y="' + y + '" class="' + (cls || '') + '" text-anchor="' + (anchor || 'middle') + '">' + s + '</text>'; }
  function path(d, cls) { return '<path d="' + d + '" class="' + cls + '"/>'; }
  function box(x, y, w, h) { return '<rect x="' + x + '" y="' + y + '" width="' + w + '" height="' + h + '" rx="6" class="s-box"/>'; }

  /* the domain splits into row space and null space, the codomain into column space and left null space */
  var FOUR = '<svg viewBox="0 0 300 168" role="img" aria-label="The row space maps onto the column space. The null space maps to zero. The left null space is never reached">'
    + text(58, 14, 'inputs ℝⁿ', 's-b') + text(242, 14, 'outputs ℝᵐ', 's-b')
    + box(8, 24, 100, 62) + box(8, 94, 100, 62) + box(192, 24, 100, 62) + box(192, 94, 100, 62)
    + text(58, 48, 'row space', 's-t1') + text(58, 66, 'v₁ … vᵣ') + text(242, 48, 'column space', 's-t1') + text(242, 66, 'u₁ … uᵣ')
    + text(58, 118, 'null space', 's-t0') + text(58, 136, 'the other v') + text(242, 118, 'left null', 's-t0') + text(242, 136, 'the other u')
    + path('M112 55H184M176 50l8 5l-8 5', 's-c1') + text(150, 46, 'A', 's-b')
    + path('M112 125H146M140 120l8 5l-8 5', 's-c0') + text(164, 130, '0', 's-b') + '</svg>';

  /* A = [[3,0],[4,5]] sends the unit circle to an ellipse with half-axes 3√5 and √5 */
  var ELLIPSE = '<svg viewBox="0 0 300 160" role="img" aria-label="The unit circle becomes an ellipse. v1 maps to the long axis sigma1 u1 and v2 to the short axis sigma2 u2">'
    + '<circle cx="52" cy="80" r="26" class="s-line"/>'
    + path('M52 80L70.4 61.6', 's-c1') + path('M52 80L70.4 98.4', 's-c0') + text(80, 58, 'v₁', 's-t1') + text(80, 110, 'v₂', 's-t0')
    + path('M104 80H138M131 75l8 5l-8 5', 's-line') + text(121, 70, 'A', 's-b')
    + '<ellipse cx="214" cy="80" rx="67" ry="22.4" transform="rotate(-71.6 214 80)" class="s-line"/>'
    + path('M214 80L235.2 16.4', 's-c1') + path('M214 80L235.2 87', 's-c0') + text(242, 22, 'σ₁u₁', 's-t1', 'start') + text(240, 96, 'σ₂u₂', 's-t0', 'start')
    + text(52, 150, 'unit circle', 's-mut') + text(214, 156, 'ellipse', 's-mut') + '</svg>';

  window.CHEATDATA.svd = {
    lookup: [
      ['"$A^TA$ is", "eigenvalues / eigenvectors of $A^TA$"', 'symmetric; check trace, then $\\det$', 'svd-gram'],
      ['"which is $\\Sigma$", "sum of singular values"', '$\\sigma=\\sqrt{\\lambda(A^TA)}$, shape of $A$', 'svd-sigma'],
      ['"which is $Q_1$ / $U$"', '$u_i=Av_i/\\sigma_i$', 'svd-left'],
      ['"which is $Q_2$ / $Q_2^T$ / $V$"', '$v_i=A^Tu_i/\\sigma_i$; rest solve $Av=0$', 'svd-right'],
      ['"the SVD of $A$ is", "find $A$ given $Aq_i$"', 'check options against $Av_i=\\sigma_iu_i$', 'svd-build'],
      ['"rank", "column space", "null space"', 'count non-zero $\\sigma$; split $u$ and $v$', 'svd-rank'],
      ['"$x=3v_1-2v_2+\\dots$, find $Ax$, $\\lVert Ax\\rVert^2$"', 'multiply by $\\sigma_i$, swap $v_i\\to u_i$', 'svd-action'],
      ['"condition number"', '$\\sigma_{\\max}/\\sigma_{\\min}$', 'svd-cond']
    ],
    cards: [
      { id: 'svd-gram', concepts: ['gram-eigen'], title: 'The Gram matrix',
        idea: '$A^TA$ is always square and symmetric, and it remembers how much $A$ stretches each direction.',
        spot: ['"$A^TA=$"', '"eigenvalues of $A^TA$"', '"orthonormalized eigenvectors of $A^TA$"'],
        formulas: [R`A^TAv_i=\sigma_i^2v_i`],
        keys: [['$A$', 'any real $m\\times n$ matrix'], ['$v_i$', 'unit eigenvector, in $\\mathbb R^n$'], ['$\\sigma_i^2$', 'its eigenvalue, never negative']],
        ex: { lines: [R`$A=\begin{bmatrix}3&0\\4&5\end{bmatrix}$`, R`$A^TA=\begin{bmatrix}25&20\\20&25\end{bmatrix}$`], ans: R`$\lambda=45,\ 5$ with $(1,1),\ (1,-1)$ over $\sqrt2$` },
        table: { head: ['', '$A^TA$', '$AA^T$'], rows: [['size', '$n\\times n$', '$m\\times m$'], ['eigenvectors', '$v_i$ (right)', '$u_i$ (left)'], ['non-zero eigenvalues', '$\\sigma_i^2$', 'the same']] },
        trick: 'Compute the smaller of the two. Sum of eigenvalues = sum of squares of all entries of $A$.',
        trap: 'Accepting a non-symmetric option for $A^TA$.' },

      { id: 'svd-sigma', concepts: ['singular-values'], title: 'Singular values and the shape of Σ',
        idea: 'The singular values are the stretch factors, listed from largest to smallest.',
        spot: ['"which is $\\Sigma$"', '"find the sum of all singular values"'],
        formulas: [R`\sigma_i=\sqrt{\lambda_i(A^TA)}\ge0`, R`A=U\Sigma V^T`],
        keys: [['$\\Sigma$', '$m\\times n$, values on the diagonal, zeros elsewhere'], ['$U$ (or $Q_1$)', '$m\\times m$ orthogonal'], ['$V$ (or $Q_2$)', '$n\\times n$ orthogonal'], ['$\\lambda_i$', 'eigenvalues, largest first']],
        ex: { lines: [R`$A=\begin{bmatrix}0&1&0\\1&0&0\end{bmatrix}$, $AA^T=I$`, R`Eigenvalues $1,1$, so $\sigma=1,1$`], ans: R`Sum of singular values $=2$` },
        table: { head: ['Special $A$', 'Singular values'], rows: [['symmetric', '$\\lvert\\lambda\\rvert$'], ['orthogonal', 'all $1$'], ['rank one, $ab^T$', '$\\lVert a\\rVert\\,\\lVert b\\rVert$, then zeros'], ['square', 'their product is $\\lvert\\det A\\rvert$']] },
        trick: 'Delete options with a negative entry, entries off the diagonal, or the wrong shape.',
        trap: 'Writing eigenvalues without the square root, or using eigenvalues of $A$ instead of $A^TA$.' },

      { id: 'svd-left', concepts: ['left-vectors'], title: 'Left singular vectors (U)',
        idea: 'Push each input direction through $A$ and see which way it comes out.',
        spot: ['"which is/are true for $Q_1$"', '"left singular vectors"'],
        formulas: [R`u_i=\frac{Av_i}{\sigma_i}\qquad(\sigma_i>0)`],
        keys: [['$u_i$', 'unit vector in $\\mathbb R^m$, column of $U$'], ['$v_i$', 'matching right vector'], ['$\\sigma_i$', 'matching singular value']],
        ex: { lines: [R`Same $A$: $v_1=(1,1)/\sqrt2$, $\sigma_1=3\sqrt5$`, R`$Av_1=(3,9)/\sqrt2$`], ans: R`$u_1=(1,3)/\sqrt{10}$` },
        table: { head: ['A valid $U$ needs', 'Quick test'], rows: [['unit columns', 'sum of squares $=1$'], ['perpendicular columns', 'dot product $=0$'], ['order matches $\\sigma$', 'largest first']] },
        trick: 'Test the options for orthogonality first; often only one survives.',
        trap: 'Missing the $1/\\sqrt2$, or flipping the sign of $u_i$ without flipping $v_i$.' },

      { id: 'svd-right', concepts: ['right-vectors'], title: 'Right singular vectors (V)',
        idea: 'These are the input directions that $A$ stretches without twisting them into each other.',
        spot: ['"which is/are true for $Q_2^T$"', '"right singular vectors"'],
        formulas: [R`v_i=\frac{A^Tu_i}{\sigma_i}`, R`Av_j=0\quad\text{for the remaining }v_j`],
        keys: [['$V^T$ (or $Q_2^T$)', 'the $v_i$ appear as its rows'], ['$r$', 'number of non-zero $\\sigma$']],
        ex: { lines: [R`$u_2=(3,-1)/\sqrt{10}$, $\sigma_2=\sqrt5$`, R`$A^Tu_2=(5,-5)/\sqrt{10}$`], ans: R`$v_2=(1,-1)/\sqrt2$` },
        table: { head: ['Option shows', 'Read'], rows: [['$V$ or $Q_2$', 'columns are $v_i$'], ['$V^T$ or $Q_2^T$', 'rows are $v_i$']] },
        trick: 'For a wide matrix, the last row of $V^T$ is the unit solution of $Av=0$.',
        trap: 'Reading the columns of $Q_2^T$ as the $v_i$, or checking length but not perpendicularity.' },

      { id: 'svd-build', concepts: ['assemble-reconstruct'], title: 'Assemble and rebuild',
        idea: 'A matrix is a stack of simple layers, one per singular value.',
        spot: ['"the singular value decomposition of $A$ is"', '"find $A$ given the eigenvectors of $A^TA$ and $Aq_i$"'],
        formulas: [R`A=\sum_{i=1}^r\sigma_i\,u_iv_i^T`],
        keys: [['$u_iv_i^T$', 'a rank-one matrix'], ['$r$', 'rank of $A$']],
        ex: { lines: [R`Layers $3\sqrt5\,u_1v_1^T$ and $\sqrt5\,u_2v_2^T$`, R`$=\tfrac{3}{2}\begin{bmatrix}1&1\\3&3\end{bmatrix}+\tfrac12\begin{bmatrix}3&-3\\-1&1\end{bmatrix}$`], ans: R`$=\begin{bmatrix}3&0\\4&5\end{bmatrix}=A$` },
        table: { head: ['', 'SVD', 'Eigendecomposition'], rows: [['exists for', 'every matrix', 'only diagonalisable, square'], ['form', '$U\\Sigma V^T$', '$PDP^{-1}$'], ['bases', 'two, orthonormal', 'one, maybe not orthogonal'], ['diagonal values', '$\\ge0$', 'any, even complex']] },
        trick: 'Do not decompose. Multiply an option by each $q_i$ and compare with the given result.',
        trap: 'Multiplying options out in full when one column already disproves them.' },

      { id: 'svd-rank', concepts: ['rank-subspaces'], title: 'Rank and the four subspaces',
        idea: 'The non-zero singular values say which directions survive; the zero ones say which get crushed.',
        spot: ['"what is the rank of $A$"', '"column space(A) $=$", "null space(A) $=$"'],
        formulas: [R`\operatorname{rank}A=\#\{\sigma_i>0\}=r`, R`\dim N(A)=n-r`, R`\dim N(A^T)=m-r`],
        keys: [['$m,n$', 'rows, columns'], ['$N(A)$', 'null space: $Ax=0$'], ['$N(A^T)$', 'left null space']],
        ex: { lines: [R`$A$ is $10\times7$ with $\sigma=5,3,1,0,0,0,0$`], ans: R`rank $=3$, null space dimension $=4$` },
        svg: FOUR,
        table: { head: ['Subspace', 'Basis', 'Dimension'], rows: [['column space', '$u_1\\dots u_r$', '$r$'], ['row space', '$v_1\\dots v_r$', '$r$'], ['null space', '$v_{r+1}\\dots v_n$', '$n-r$'], ['left null space', '$u_{r+1}\\dots u_m$', '$m-r$']] },
        trick: 'Rank is printed in $\\Sigma$. Do not multiply the factors back.',
        trap: 'Using right vectors for the column space, or counting the zero singular values.' },

      { id: 'svd-action', concepts: ['svd-action'], title: 'What A does to a vector',
        idea: 'Split $x$ along the $v_i$; each piece is stretched by $\\sigma_i$ and comes out along $u_i$.',
        spot: ['"$x=3v_1-2v_2+4v_3+\\dots$, which is true"', '"find $\\lVert Ax\\rVert^2$"'],
        formulas: [R`x=\sum c_iv_i\ \Rightarrow\ Ax=\sum c_i\sigma_iu_i`, R`\lVert Ax\rVert^2=\sum(c_i\sigma_i)^2`],
        keys: [['$c_i$', 'coefficient of $x$ along $v_i$'], ['$\\sigma_i$', 'zero for directions that vanish']],
        ex: { lines: [R`$\sigma=8,5,2,0$ and $x=3v_1-2v_2+4v_3+v_4$`, R`$Ax=24u_1-10u_2+8u_3$`], ans: R`$\lVert Ax\rVert^2=576+100+64=740$` },
        svg: ELLIPSE,
        trick: 'For a unit $x$, $\\lVert Ax\\rVert\\le\\sigma_{\\max}$, with equality at $v_1$. The lower bound is $\\sigma_{\\min}$ only for a square or tall $A$ of full column rank; for a wide or rank-deficient $A$ it is $0$ (take $x$ in the null space).',
        trap: 'Keeping the zero-$\\sigma$ term, or adding $c_i\\sigma_i$ before squaring.' },

      { id: 'svd-cond', concepts: ['condition-number'], title: 'Condition number',
        idea: 'How much more $A$ stretches its best direction than its worst; large means touchy.',
        spot: ['"the ratio $\\sigma_1/\\sigma_n$ gives the condition number"'],
        formulas: [R`\kappa=\frac{\sigma_{\max}}{\sigma_{\min}}\ge1`],
        keys: [['$\\kappa$', 'condition number of an invertible $A$']],
        ex: { lines: [R`Same $A$: $\sigma=3\sqrt5,\ \sqrt5$`], ans: R`$\kappa=3$` },
        table: { head: ['Matrix', '$\\kappa$'], rows: [['orthogonal', '$1$ (best)'], ['symmetric', '$\\lvert\\lambda\\rvert_{\\max}/\\lvert\\lambda\\rvert_{\\min}$'], ['singular', 'infinite']] },
        trick: '$\\kappa=\\sqrt{\\lambda_{\\max}/\\lambda_{\\min}}$ of $A^TA$: one square root at the end.',
        trap: 'Using the eigenvalues of a non-symmetric $A$.' }
    ]
  };
})();
