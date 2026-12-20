/* Authored cheat sheet cards for quadratic forms and definiteness. Read by the cheat sheet only (see pca.js for the card
   shape). Every number in an example is recomputed by tests/cheat_verify.py. */
(function () {
  "use strict";
  var R = String.raw;
  window.CHEATDATA = window.CHEATDATA || {};

  function text(x, y, s, cls) { return '<text x="' + x + '" y="' + y + '" class="' + (cls || '') + '" text-anchor="middle">' + s + '</text>'; }
  function path(d, cls) { return '<path d="' + d + '" class="' + cls + '"/>'; }
  function dot(x, y) { return '<circle cx="' + x + '" cy="' + y + '" r="3.6" class="s-hot"/>'; }

  /* contour lines seen from above */
  var CONTOURS = '<svg viewBox="0 0 300 150" role="img" aria-label="Contour lines. A positive definite form has closed rings, an indefinite form has curves around a saddle, a semidefinite form has parallel lines along a flat valley">'
    + [16, 28, 40].map(function (r) { return '<ellipse cx="50" cy="60" rx="' + r + '" ry="' + (r * 0.7) + '" transform="rotate(-35 50 60)" class="s-c1"/>'; }).join('') + dot(50, 60)
    + path('M118 28L182 92M182 28L118 92', 's-axis')
    + path('M118 40Q146 60 118 80', 's-line') + path('M182 40Q154 60 182 80', 's-line') + path('M130 28Q150 56 170 28', 's-c0') + path('M130 92Q150 64 170 92', 's-c0') + dot(150, 60)
    + path('M218 78L262 26M232 90L276 38M246 102L290 50', 's-line') + path('M225 84L283 32', 's-c1') + dot(254, 58)
    + text(50, 122, 'bowl', 's-t1') + text(150, 122, 'saddle', 's-t0') + text(250, 122, 'valley', 's-b')
    + text(50, 140, 'definite', 's-mut') + text(150, 140, 'indefinite', 's-mut') + text(250, 140, 'semidefinite', 's-mut') + '</svg>';

  window.CHEATDATA['quadratic-forms'] = {
    lookup: [
      ['"which matrix represents $Q$", "$x^TMx$"', 'squares on the diagonal, half of each cross term', 'qf-matrix'],
      ['"is positive definite / negative / indefinite"', 'symmetrise, then signs of eigenvalues', 'qf-class'],
      ['"3 × 3 matrix is", "leading minors"', '$D_1,D_2,D_3$ sign pattern', 'qf-minors'],
      ['"if $S$ is positive definite then"', 'every $\\lambda>0$: apply the function to $\\lambda$', 'qf-props'],
      ['"$A^TA$", "$AA^T$", "shape $m\\times n$"', 'always PSD: $\\lVert Ax\\rVert^2$', 'qf-gram'],
      ['"global minimum / maximum", "on the unit circle"', 'definiteness class; $\\lambda_{\\min},\\lambda_{\\max}$', 'qf-extrema']
    ],
    cards: [
      { id: 'qf-matrix', concepts: ['form-matrix'], title: 'From polynomial to matrix',
        idea: 'A quadratic polynomial is a symmetric table of numbers: squares on the diagonal, cross terms split in two.',
        spot: ['"which of the following options represents matrix $A$"', '"expressed in matrix form as"'],
        formulas: [R`Q(x)=x^TAx,\qquad A=A^T`],
        keys: [['$a_{ii}$', 'coefficient of $x_i^2$'], ['$a_{ij}=a_{ji}$', 'half the coefficient of $x_ix_j$']],
        ex: { lines: [R`$Q=2x_1^2+12x_1x_2+7x_2^2$`, R`Diagonal $2,7$; cross term $12\to6+6$`], ans: R`$A=\begin{bmatrix}2&6\\6&7\end{bmatrix}$` },
        table: { head: ['Term in $Q$', 'Goes into'], rows: [['$5x_1^2$', '$a_{11}=5$'], ['$8x_1x_2$', '$a_{12}=a_{21}=4$'], ['$-6x_2x_3$', '$a_{23}=a_{32}=-3$'], ['missing term', '$0$']] },
        trick: 'Put $x=(1,1,\\dots)$: the sum of all matrix entries must equal the sum of all coefficients.',
        trap: 'Writing the full cross coefficient in both places, which doubles it.' },

      { id: 'qf-class', concepts: ['definiteness-test'], title: 'The five classes',
        idea: 'Ask where the surface goes from the origin: only up, only down, both, or flat in some direction.',
        spot: ['"is positive definite?"', '"which functions are positive definite"', '"$k$ and $b$ for which $A$ is positive definite"'],
        formulas: [R`A_{\text{sym}}=\tfrac12(A+A^T)`, R`x^TAx=x^TA_{\text{sym}}x`],
        keys: [['$A_{\\text{sym}}$', 'symmetric part: the only part that matters'], ['$\\lambda$', 'eigenvalues of $A_{\\text{sym}}$']],
        ex: { lines: [R`$Q=x^2-xy+y^2$, so $A=\begin{bmatrix}1&-\frac12\\-\frac12&1\end{bmatrix}$`, R`$a=1>0$, $\det=1-\tfrac14=\tfrac34>0$`], ans: R`Positive definite` },
        svg: CONTOURS,
        table: { head: ['Class', '$\\lambda$', '$2\\times2$ test'], rows: [['positive definite', 'all $>0$', '$\\det>0,\\ a>0$'], ['negative definite', 'all $<0$', '$\\det>0,\\ a<0$'], ['indefinite', 'both signs', '$\\det<0$'], ['positive semidefinite', '$\\ge0$, some $0$', '$\\det=0$, $a,c\\ge0$'], ['negative semidefinite', '$\\le0$, some $0$', '$\\det=0$, $a,c\\le0$']] },
        trick: 'For $\\begin{bmatrix}a&b\\\\b&c\\end{bmatrix}$ look at the determinant first: negative means indefinite, done.',
        trap: 'Judging by the signs of the entries, or using eigenvalues of a non-symmetric $A$.' },

      { id: 'qf-minors', concepts: [], title: 'Leading minors (3 × 3 and larger)',
        idea: 'Check the determinants of the growing top-left corners.',
        spot: ['"the matrix $A$ is" with a $3\\times3$ matrix'],
        formulas: [R`\text{PD}\iff D_k>0\ \text{ for all }k`, R`\text{ND}\iff(-1)^kD_k>0`],
        keys: [['$D_k$', 'determinant of the top-left $k\\times k$ block']],
        ex: { lines: [R`$A=\begin{bmatrix}4&1&-1\\1&2&1\\1&-1&2\end{bmatrix}$ is not symmetric`, R`$A_{\text{sym}}=\begin{bmatrix}4&1&0\\1&2&0\\0&0&2\end{bmatrix}$: $D=4,7,14$`], ans: R`Positive definite` },
        table: { head: ['$D_1,D_2,D_3$', 'Class'], rows: [['$+,+,+$', 'positive definite'], ['$-,+,-$', 'negative definite'], ['some $0$', 'check all principal minors or eigenvalues'], ['other, none zero', 'indefinite']] },
        trick: 'A zero or negative diagonal entry already rules out positive definite.',
        trap: '$D_k\\ge0$ does not prove semidefinite. Expecting all minors negative for negative definite.' },

      { id: 'qf-props', concepts: ['pd-properties'], title: 'Properties of positive definite matrices',
        idea: 'Positive definite means every stretch factor is positive, so most nice operations keep it.',
        spot: ['"which statements are correct"', '"if $S$ is positive definite then $S^{-1}$"', '"then $A^3+A$ is"'],
        formulas: [R`Av=\lambda v\ \Rightarrow\ p(A)\,v=p(\lambda)\,v`],
        keys: [['$p$', 'a polynomial such as $x^3+x$'], ['PD', 'symmetric with all $\\lambda>0$']],
        ex: { lines: [R`$A=\begin{bmatrix}2&1\\1&2\end{bmatrix}$, $\lambda=3,1$`, R`$A^3+A$ has $27+3$ and $1+1$`], ans: R`$\lambda=30,\ 2$: still positive definite` },
        table: { head: ['Statement about PD $A$', 'Verdict'], rows: [['invertible', 'true'], ['$A^{-1}$ is PD', 'true'], ['$A+B$ is PD when $B$ is PD', 'true'], ['diagonal with positive entries is PD', 'true'], ['$\\det A>0$ alone proves PD', 'false'], ['singular values equal the eigenvalues', 'true'], ['has a zero singular value', 'false']] },
        trick: 'To disprove "positive determinant means PD", use $-I$ of size $2$.',
        trap: 'Proving definiteness from the determinant alone.' },

      { id: 'qf-gram', concepts: ['gram-psd'], title: 'AᵀA and AAᵀ',
        idea: 'Its quadratic form is a squared length, so it can never go below zero.',
        spot: ['"$A$ is a real matrix of shape $m\\times n$"', '"$A^TA$ is positive semi-definite if"'],
        formulas: [R`x^TA^TAx=\lVert Ax\rVert^2\ge0`],
        keys: [['$A$', 'any real matrix'], ['$\\lVert Ax\\rVert$', 'length of $Ax$']],
        ex: { lines: [R`$A=\begin{bmatrix}1&2\\2&4\end{bmatrix}$`, R`$A^TA=\begin{bmatrix}5&10\\10&20\end{bmatrix}$, determinant $0$`], ans: R`Semidefinite, not definite` },
        table: { head: ['$A^TA$ is', 'When'], rows: [['symmetric', 'always'], ['PSD', 'always'], ['PD', 'columns of $A$ independent'], ['equal to $AA^T$', 'only if $A$ is normal']] },
        trick: 'Any "if and only if $A$ is symmetric / square" attached to PSD is false.',
        trap: 'Thinking a non-symmetric $A$ gives a non-symmetric $A^TA$.' },

      { id: 'qf-extrema', concepts: ['semidefinite-extrema'], title: 'Minimum, maximum and bounds',
        idea: 'The class says whether the form has a floor, a ceiling, both or neither.',
        spot: ['"positive semidefinite: only a global minimum?"', '"maximum value subject to $\\lVert x\\rVert=1$"'],
        formulas: [R`\lambda_{\min}\le x^TAx\le\lambda_{\max}\quad(\lVert x\rVert=1)`, R`\nabla^2(x^TAx)=2A`],
        keys: [['$\\lambda_{\\min},\\lambda_{\\max}$', 'reached at their unit eigenvectors'], ['$\\nabla^2$', 'Hessian']],
        ex: { lines: [R`$A=\begin{bmatrix}2&1\\1&2\end{bmatrix}$ on the unit circle`], ans: R`min $1$ at $\frac{(1,-1)}{\sqrt2}$, max $3$ at $\frac{(1,1)}{\sqrt2}$` },
        table: { head: ['Form on all of $\\mathbb R^n$', 'Global min', 'Global max'], rows: [['PD or PSD', '$0$', 'none'], ['ND or NSD', 'none', '$0$'], ['indefinite', 'none', 'none']] },
        trick: 'For length $r$ instead of $1$, multiply both bounds by $r^2$.',
        trap: 'Giving a semidefinite form both a minimum and a maximum.' }
    ]
  };
})();
