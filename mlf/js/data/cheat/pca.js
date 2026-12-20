/* Authored cheat sheet cards for PCA. Only the cheat sheet reads this: PYQ cards, Panic mode, flashcards and the formula
   drawer keep reading the topic files, so nothing here can change them.
   Card: id, concepts (topic concept keys, for the marks), title, idea, spot[], formulas[tex], keys[[symbol, meaning]],
   ex{lines[], ans}, table{head[], rows[][]}, svg, trick, trap.
   Every number in an example is recomputed by tests/cheat_verify.py. */
(function () {
  "use strict";
  var R = String.raw;
  window.CHEATDATA = window.CHEATDATA || {};

  function X(x) { return 40 + 40 * x; }
  function Y(y) { return 180 - 40 * y; }
  function dot(x, y, cls) { return '<circle cx="' + X(x) + '" cy="' + Y(y) + '" r="4.5" class="' + cls + '"/>'; }
  function line(a, b, c, d, cls) { return '<path d="M' + X(a) + ' ' + Y(b) + 'L' + X(c) + ' ' + Y(d) + '" class="' + cls + '"/>'; }
  function text(x, y, s, cls, anchor) { return '<text x="' + x + '" y="' + y + '" class="' + (cls || '') + '" text-anchor="' + (anchor || 'start') + '">' + s + '</text>'; }
  function axes() { return '<path d="M30 180H262M40 190V14" class="s-axis"/>' + text(266, 184, 'f₁', 's-mut') + text(36, 11, 'f₂', 's-mut', 'end'); }

  /* top direction of C = [[5,3],[3,5]] drawn through the mean of a tilted cloud */
  var CLOUD = '<svg viewBox="0 0 300 206" role="img" aria-label="A tilted cloud of points. The first principal component runs along the long side through the mean μ, the second at a right angle across the short side">'
    + axes()
    + [[0.5, 0.8], [1, 0.6], [1.4, 1.7], [2, 1.4], [2.3, 2.5], [2.8, 2.2], [3.3, 3.4], [3.7, 3]].map(function (p) { return dot(p[0], p[1], 's-fill'); }).join('')
    + line(0.1, 0, 4.1, 4, 's-c1') + line(1.4, 2.7, 2.9, 1.2, 's-c0') + dot(2.1, 2, 's-hot')
    + text(X(4.1) - 8, Y(4) + 2, 'w₁: most spread', 's-t1', 'end') + text(X(2.9) + 4, Y(1.2) + 8, 'w₂: least spread', 's-t0')
    + text(X(2.1) - 12, Y(2) + 4, 'μ', 's-b', 'end') + '</svg>';

  /* x = (4,2), mean (1,1), w = (1,1)/√2: the foot of the perpendicular is (3,3) */
  var PROJ = '<svg viewBox="0 0 300 206" role="img" aria-label="The point (4,2) drops at a right angle onto the principal line through the mean (1,1), landing at (3,3). The score is the distance along the line from the mean; the error is the length of the drop">'
    + axes()
    + line(0, 0, 3.9, 3.9, 's-c1') + line(1, 1, 4, 2, 's-line') + line(4, 2, 3, 3, 's-c0')
    + '<path d="M' + (X(1) + 5) + ' ' + (Y(1) + 5) + 'L' + (X(3) + 5) + ' ' + (Y(3) + 5) + '" class="s-score"/>'
    + '<path d="M' + (X(3) - 7) + ' ' + (Y(3) + 7) + 'l7 7l7 -7" class="s-line"/>'
    + dot(1, 1, 's-hot') + dot(4, 2, 's-fill') + dot(3, 3, 's-t1')
    + text(X(1) - 6, Y(1) - 8, 'μ (1,1)', 's-b', 'end') + text(X(4) + 8, Y(2) + 4, 'x (4,2)', 's-b') + text(X(3) - 8, Y(3) - 6, 'projection (3,3)', 's-t1', 'end')
    + text(X(2.2), Y(1.45) + 22, 'score z = 2√2', 's-t1') + text(X(3.55), Y(1.85) - 6, 'x − μ', 's-mut', 'end') + text(X(3.55) + 6, Y(2.55), 'error', 's-t0') + '</svg>';

  window.CHEATDATA.pca = {
    lookup: [
      ['"compute the sample covariance matrix", "mean vector"', 'centre, three sums, divide by $n$', 'pca-cov'],
      ['"eigenvalues of the covariance matrix"', 'trace and determinant, or a pattern', 'pca-eig'],
      ['"variance along $w$", "percentage of total variance"', '$w^TCw$; $\\lambda_1\\div\\operatorname{tr}C$', 'pca-var'],
      ['"first principal component", "principal direction"', 'unit eigenvector of the largest $\\lambda$', 'pca-dir'],
      ['"projections $\\tilde x_i$ of the data points"', 'centre, dot, scale $w$, add $\\mu$', 'pca-proj'],
      ['"project onto one dimension", "$z_1,z_2,z_3$"', 'the score is one number per point', 'pca-proj'],
      ['"reconstruction error"', 'sum of the dropped eigenvalues', 'pca-err'],
      ['"which statements about PCA are true"', 'check each against the statement table', 'pca-facts'],
      ['"$d>n$", "eigenvectors of $AA^T$"', '$v=A^Tu/\\sqrt\\lambda$', 'pca-dual']
    ],
    cards: [
      { id: 'pca-cov', concepts: ['mean-centring', 'covariance'], title: 'Centre, then build the covariance matrix',
        idea: 'Move the cloud so its middle sits at zero, then record how much each pair of features moves together.',
        spot: ['"compute the sample covariance matrix"', '"calculate the mean vector"', '"$C=\\frac13\\sum(x_i-\\bar x)(x_i-\\bar x)^T$"'],
        formulas: [R`\mu=\frac1n\sum_{i=1}^n x_i`, R`C=\frac1n\sum_{i=1}^n (x_i-\mu)(x_i-\mu)^T`],
        keys: [['$x_i$', 'data point $i$, a column of $d$ features'], ['$n$', 'number of points'], ['$d$', 'number of features'], ['$\\mu$ (or $\\bar x$)', 'mean point'], ['$C$', 'covariance matrix, $d\\times d$, symmetric']],
        ex: { lines: [R`Points $(1,2),(3,4),(5,6)$, so $\mu=(3,4)$`, R`Centred: $(-2,-2),(0,0),(2,2)$`, R`Sums: $\sum a^2=8,\ \sum ab=8,\ \sum b^2=8$`], ans: R`$C=\frac13\begin{bmatrix}8&8\\8&8\end{bmatrix}$` },
        table: { head: ['Entry', 'Means', 'Sign'], rows: [['$C_{11}$, $C_{22}$', 'variance of one feature', 'never negative'], ['$C_{12}>0$', 'features rise together', 'cloud tilts up'], ['$C_{12}<0$', 'one rises, the other falls', 'cloud tilts down'], ['$C_{12}=0$', 'no linear link', 'axes are the components']] },
        trick: 'Centred points must add to the zero vector. Check that before multiplying anything.',
        trap: 'Using raw coordinates, or dividing by $n-1$. This course divides by $n$ unless the question writes another factor.' },

      { id: 'pca-eig', concepts: ['cov-eigen'], title: 'Eigenvalues of C',
        idea: 'Each eigenvalue is the amount of spread along one natural direction of the cloud.',
        spot: ['"the eigenvalues of the covariance matrix are"', '"variance along the smallest eigenvector"'],
        formulas: [R`\lambda^2-\operatorname{tr}(C)\,\lambda+\det C=0`, R`\lambda_1+\lambda_2=\operatorname{tr}C,\qquad\lambda_1\lambda_2=\det C`],
        keys: [['$\\lambda$', 'eigenvalue of $C$, never negative'], ['$\\operatorname{tr}C$', 'sum of the diagonal entries'], ['$\\det C$', 'determinant']],
        ex: { lines: [R`$C=\begin{bmatrix}5&3\\3&5\end{bmatrix}$: equal diagonal, so $a\pm b$`, R`Check: $8+2=10$ (trace), $8\cdot2=16$ (determinant)`], ans: R`$\lambda=8,\ 2$` },
        table: { head: ['Shape of $C$', 'Eigenvalues'], rows: [[R`$\begin{bmatrix}a&b\\b&a\end{bmatrix}$`, '$a+b,\\ a-b$'], ['diagonal', 'the diagonal entries'], [R`$\det C=0$ (points on a line)`, R`$\operatorname{tr}C,\ 0$`], ['$d\\times d$, every entry $c$', '$cd$, then zeros']] },
        trick: 'Keep the factor in front, such as $\\tfrac13$, outside; find eigenvalues of the integer matrix, then multiply.',
        trap: 'Forgetting that $\\tfrac1n$ factor, or reporting a matrix entry as the eigenvalue.' },

      { id: 'pca-var', concepts: ['variance-explained'], title: 'Variance along a direction, and the share kept',
        idea: 'Shine the points onto a line and measure how spread out the shadows are.',
        spot: ['"variance along the direction"', '"captures $90\\%$ of the total variance"', '"projection onto a line, what is the variance"'],
        formulas: [R`\operatorname{Var}(w)=w^TCw,\qquad\lVert w\rVert=1`, R`\text{share of the first }k=\frac{\lambda_1+\dots+\lambda_k}{\operatorname{tr}C}`],
        keys: [['$w$', 'unit direction, length 1'], ['$k$', 'number of components kept'], ['$\\lambda_1\\ge\\lambda_2\\ge\\dots$', 'eigenvalues of $C$, largest first'], ['$\\operatorname{tr}C$', 'total variance $=\\lambda_1+\\dots+\\lambda_d$']],
        ex: { lines: [R`$C=\begin{bmatrix}5&4\\4&5\end{bmatrix}$: $\lambda=9,1$, total $10$`, R`Along $w=(1,0)$: $w^TCw=5$. Along $w_1$: $9$`], ans: R`First component keeps $9/10=90\%$` },
        table: { head: ['Question asks', 'Compute'], rows: [['total variance', '$\\operatorname{tr}C$'], ['variance along a given $w$', 'make $w$ length 1, then $w^TCw$'], ['largest possible', '$\\lambda_1$, reached at $w_1$'], ['smallest possible', '$\\lambda_d$, reached at $w_d$'], ['share of the first $k$', 'top $k$ sum $\\div\\operatorname{tr}C$']] },
        trick: 'Every $w^TCw$ lies between the smallest and largest eigenvalue. Rule out options outside that range.',
        trap: 'Using a $w$ that is not length 1, or answering with the variance along a coordinate axis when the best line was asked.' },

      { id: 'pca-dir', concepts: ['principal-direction'], title: 'Find the principal direction',
        idea: 'It is the line through the middle of the cloud along which the points spread the most.',
        spot: ['"first principal component"', '"principal direction chosen for PCA"', 'options that are small vectors'],
        formulas: [R`Cw_1=\lambda_{\max}w_1,\qquad\lVert w_1\rVert=1`, R`\begin{bmatrix}a&b\\b&c\end{bmatrix}:\ \ w_1\propto\begin{bmatrix}b\\\lambda_1-a\end{bmatrix}\quad(b\ne0)`],
        keys: [['$w_1$', 'first principal component'], ['$\\lambda_{\\max}=\\lambda_1$', 'largest eigenvalue'], ['$a,b,c$', 'entries of a $2\\times2$ covariance matrix'], ['$\\propto$', 'same direction; then divide by the length']],
        ex: { lines: [R`Points $(-2,-1),(0,0),(2,1)$: already centred, on one line`, R`The line goes 2 across for 1 up; length $\sqrt{2^2+1^2}=\sqrt5$`], ans: R`$w_1=\frac1{\sqrt5}(2,1)$` },
        svg: CLOUD,
        table: { head: ['$C$ or data', '$w_1$'], rows: [['equal diagonal, $b>0$', R`$(1,1)/\sqrt2$`], ['equal diagonal, $b<0$', R`$(1,-1)/\sqrt2$`], ['diagonal, $a>c$', '$(1,0)$'], ['points on one line', 'unit vector along that line']] },
        trick: 'Both $w$ and $-w$ are correct. Match the line, not the sign.',
        trap: 'Picking the perpendicular vector (that is the least spread), or swapping the entries: $(2,1)$ is not $(1,2)$.' },

      { id: 'pca-proj', concepts: ['projection'], title: 'Score, projection, reconstruction',
        idea: 'Drop each point at a right angle onto the line. The score says how far along; the projection says where you land.',
        spot: ['"projections $\\tilde x_1,\\tilde x_2,\\tilde x_3$"', '"project onto a one dimensional space, $z_i$"'],
        formulas: [R`z_i=w^T(x_i-\mu)`, R`\tilde x_i=\mu+z_i\,w`],
        keys: [['$x_i$', 'original point'], ['$\\mu$', 'mean of the data'], ['$w$', 'unit principal direction'], ['$z_i$', 'score: one number'], ['$\\tilde x_i$', 'projected (reconstructed) point, $d$ numbers']],
        ex: { lines: [R`$\mu=(1,1)$, $w=(1,1)/\sqrt2$, $x=(4,2)$`, R`$x-\mu=(3,1)$, so $z=4/\sqrt2=2\sqrt2$`, R`$\tilde x=(1,1)+2\sqrt2\,(1,1)/\sqrt2$`], ans: R`$\tilde x=(3,3)$, squared error $2$` },
        svg: PROJ,
        table: { head: ['Asked for', 'Formula', 'Size'], rows: [['score / 1-D representation', '${w^T(x-\\mu)}$', 'number'], ['centred projection', '${z\\,w}$', 'vector'], ['projection / reconstruction', '${\\mu+z\\,w}$', 'vector']] },
        trick: 'If all points are already on one line, every projection is the point itself. Test that first: no arithmetic needed.',
        trap: 'Forgetting to add $\\mu$ back. Some questions mean the centred score instead, so read which one the options look like.' },

      { id: 'pca-err', concepts: ['reconstruction-error'], title: 'Reconstruction error',
        idea: 'What you lose is exactly the spread in the directions you threw away.',
        spot: ['"reconstruction error after projecting"', '"keep the first $k$ components"'],
        formulas: [R`J=\frac1n\sum_{i=1}^n\lVert x_i-\tilde x_i\rVert^2=\sum_{j>k}\lambda_j`],
        keys: [['$J$', 'mean squared distance to the projections'], ['$k$', 'components kept'], ['$\\lambda_j$, $j>k$', 'dropped (smallest) eigenvalues']],
        ex: { lines: [R`Points $(-1,1),(0,0),(1,1)$: $\mu=(0,\tfrac23)$`, R`$C=\begin{bmatrix}2/3&0\\0&2/9\end{bmatrix}$, keep $w_1=(1,0)$`], ans: R`$J=\lambda_2=2/9\approx0.22$` },
        table: { head: ['Components kept', 'Error', 'Variance kept'], rows: [['none (just $\\mu$)', '$\\operatorname{tr}C$', '$0$'], ['$k$', '$\\lambda_{k+1}+\\dots+\\lambda_d$', '$\\lambda_1+\\dots+\\lambda_k$'], ['all $d$', '$0$', '$\\operatorname{tr}C$']] },
        trick: 'Kept + lost $=\\operatorname{tr}C$ always (right-angle drops, so Pythagoras). One subtraction often finishes it.',
        trap: 'Reporting the total of the squared distances instead of the average.' },

      { id: 'pca-facts', concepts: ['pca-properties'], title: 'True or false: properties of PCA',
        idea: 'PCA only rotates to better axes and, if you wish, drops the quiet ones.',
        spot: ['"primary goal of PCA"', '"which statements are true"', '"covariance of the transformed data"'],
        formulas: [R`w_i^Tw_j=0\ \ (i\ne j)`, R`\operatorname{Cov}(z)=\operatorname{diag}(\lambda_1,\dots,\lambda_d)`],
        keys: [['$w_i$', 'principal component $i$'], ['$z$', 'vector of all the scores of one point'], ['$\\operatorname{diag}$', 'zero everywhere off the diagonal']],
        ex: { lines: [R`$C=\begin{bmatrix}5&4\\4&5\end{bmatrix}$ before PCA: features are linked`, R`After rotating to $w_1,w_2$:`], ans: R`$\operatorname{Cov}(z)=\begin{bmatrix}9&0\\0&1\end{bmatrix}$, total still $10$` },
        table: { head: ['Statement', 'Verdict'], rows: [['PCA is supervised (uses labels)', 'False'], ['It maximises the variance captured', 'True'], ['Components are eigenvectors of $C$', 'True'], ['Components are eigenvectors of the data matrix', 'False'], ['Components are orthogonal to each other', 'True'], ['Scores are uncorrelated', 'True'], ['Using all components, error is zero', 'True'], ['It removes data points', 'False: it removes coordinates']] },
        trick: 'No components dropped means PCA is only a rotation: total variance and distances are unchanged.',
        trap: 'Assuming something was dropped when the question never says the dimension is reduced.' },

      { id: 'pca-dual', concepts: ['dual-pca'], title: 'More features than points (dual PCA)',
        idea: 'When $d$ is huge, solve the small $n\\times n$ problem and convert its eigenvectors back.',
        spot: ['"$A\\in\\mathbb R^{n\\times d}$ centred, $d>n$"', '"$u_i$ is an eigenvector of $AA^T$"'],
        formulas: [R`v_i=\frac{1}{\sqrt{\lambda_i}}\,A^Tu_i`, R`\text{eigenvalue of }C=\frac{\lambda_i}{n}=\frac{\sigma_i^2}{n}`],
        keys: [['$A$', 'centred data, one sample per row, $n\\times d$'], ['$u_i$', 'unit eigenvector of $AA^T$'], ['$\\lambda_i>0$', 'its eigenvalue'], ['$v_i$', 'unit principal direction in $d$ dimensions'], ['$\\sigma_i$', 'singular value of $A$, $=\\sqrt{\\lambda_i}$']],
        ex: { lines: [R`Rows are samples: $A=\begin{bmatrix}1&1&1\\-1&-1&-1\end{bmatrix}$`, R`$AA^T=\begin{bmatrix}3&-3\\-3&3\end{bmatrix}$`, R`$\lambda=6$, $u=(1,-1)/\sqrt2$, $A^Tu=\sqrt2\,(1,1,1)$`], ans: R`$v=\frac1{\sqrt3}(1,1,1)$, variance $6/2=3$` },
        table: { head: ['', '$A^TA$ route', '$AA^T$ route'], rows: [['size', '$d\\times d$', '$n\\times n$'], ['use when', '$d\\le n$', '$d>n$'], ['non-zero eigenvalues', 'the same', 'the same'], ['eigenvector', '$v$ (the answer)', '$u$, then $v=A^Tu/\\sqrt\\lambda$'], ['SVD $A=U\\Sigma V^T$', '$V$', '$U$']] },
        trick: 'PCA is the SVD of the centred data: columns of $V$ are the components (rows as samples), and $\\sigma^2/n$ are the variances.',
        trap: 'Dividing by $\\lambda$ instead of $\\sqrt\\lambda$, or thinking the bigger matrix has more non-zero eigenvalues.' }
    ]
  };
})();
