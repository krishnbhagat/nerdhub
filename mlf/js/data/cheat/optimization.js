/* Authored cheat sheet cards for Taylor, optimality and gradient descent. Read by the cheat sheet only (see pca.js for
   the card shape). Every number in an example is recomputed by tests/cheat_verify.py. */
(function () {
  "use strict";
  var R = String.raw;
  window.CHEATDATA = window.CHEATDATA || {};

  function text(x, y, s, cls, anchor) { return '<text x="' + x + '" y="' + y + '" class="' + (cls || '') + '" text-anchor="' + (anchor || 'middle') + '">' + s + '</text>'; }
  function path(d, cls) { return '<path d="' + d + '" class="' + cls + '"/>'; }
  function ring(cx, rx, ry, cls) { return '<ellipse cx="' + cx + '" cy="62" rx="' + rx + '" ry="' + ry + '" class="' + cls + '"/>'; }
  function dot(x, y, cls) { return '<circle cx="' + x + '" cy="' + y + '" r="3.6" class="' + cls + '"/>'; }

  /* contour lines seen from above: closed rings for a bowl or a hill, crossing curves for a saddle */
  var SHAPES = '<svg viewBox="0 0 300 150" role="img" aria-label="Contour lines. A minimum and a maximum are nested closed rings; a saddle has curves that bend away from each other">'
    + [18, 30, 42].map(function (r) { return ring(52, r, r * 0.75, 's-c1') + ring(150, r, r * 0.75, 's-c0'); }).join('')
    + dot(52, 62, 's-hot') + dot(150, 62, 's-hot')
    + [14, 30].map(function (k) {
      return path('M' + (248 - 38) + ' ' + (62 - 34) + 'Q' + (248 - k + 6) + ' 62 ' + (248 - 38) + ' ' + (62 + 34), 's-line')
        + path('M' + (248 + 38) + ' ' + (62 - 34) + 'Q' + (248 + k - 6) + ' 62 ' + (248 + 38) + ' ' + (62 + 34), 's-line');
    }).join('') + path('M214 32L282 92M282 32L214 92', 's-axis') + dot(248, 62, 's-hot')
    + text(52, 118, 'minimum', 's-t1') + text(150, 118, 'maximum', 's-t0') + text(248, 118, 'saddle', 's-b')
    + text(52, 136, 'all λ > 0', 's-mut') + text(150, 136, 'all λ < 0', 's-mut') + text(248, 136, 'mixed signs', 's-mut') + '</svg>';

  /* gradient descent on f = x² from x = 4, one panel per kind of step size */
  function panel(cx, xs, cls) {
    var px = function (x) { return cx + x * 7; }, py = function (x) { return 100 - x * x * 2.2; };
    var curve = 'M' + px(-6.2) + ' ' + py(6.2);
    for (var x = -5.8; x <= 6.21; x += 0.4) curve += 'L' + px(x).toFixed(1) + ' ' + py(x).toFixed(1);
    return path(curve, 's-axis') + path('M' + xs.map(function (v) { return px(v).toFixed(1) + ' ' + py(v).toFixed(1); }).join('L'), cls)
      + xs.map(function (v, i) { return dot(px(v), py(v), i ? 's-fill' : 's-hot'); }).join('');
  }
  var STEPS = '<svg viewBox="0 0 300 142" role="img" aria-label="Three runs of gradient descent from the same start. A small rate walks down to the minimum, a larger one bounces between two points, a larger still climbs away">'
    + panel(50, [4, 2, 1, 0.5], 's-c1') + panel(150, [4, -4, 4], 's-line') + panel(250, [4, -5, 6.2], 's-c0')
    + text(50, 118, 'converges', 's-t1') + text(150, 118, 'bounces', 's-b') + text(250, 118, 'diverges', 's-t0')
    + text(50, 136, 'η < 1/a', 's-mut') + text(150, 136, 'η = 1/a', 's-mut') + text(250, 136, 'η > 1/a', 's-mut') + '</svg>';

  window.CHEATDATA.optimization = {
    lookup: [
      ['"Taylor series expansion up to degree $k$"', 'derivatives over factorials, or a known series', 'opt-series'],
      ['"$T_3(x)=\\dots$, compute $f\'(0)$"', 'derivative $=$ coefficient $\\times k!$', 'opt-series'],
      ['"approximate value of the function at"', '$f+f\'d+\\tfrac12f\'\'d^2$ with $d=$ new $-$ old', 'opt-approx'],
      ['"$\\nabla f$ is given", "directional derivative", "steepest"', '$f(a)+\\nabla f^Td$', 'opt-grad'],
      ['"minimum value", "$\\nabla f=0$ and Hessian"', 'signs of the Hessian eigenvalues', 'opt-test'],
      ['"point closest to", "largest inscribed circle"', 'minimise squared distance after substituting', 'opt-closest'],
      ['"cheapest", "largest area", "maximise profit"', 'constraint $\\to$ one variable $\\to$ derivative', 'opt-constrained'],
      ['"one iteration of gradient descent"', '$x-\\eta\\nabla f(x)$', 'opt-step'],
      ['"learning rate $\\eta_t=\\frac1{t+1}$"', 'check the first $t$, new gradient every step', 'opt-schedule'],
      ['"which learning rate converges / oscillates"', 'multiplier $1-2a\\eta$', 'opt-rate'],
      ['"graph with two local minima, which does it reach"', 'the one downhill from the start', 'opt-rate']
    ],
    cards: [
      { id: 'opt-series', concepts: ['taylor-series'], title: 'Taylor series: coefficients',
        idea: 'Copy a function near one point with a polynomial that has the same value, slope, curve, and so on.',
        spot: ['"Taylor series expansion up to the third degree"', '"third-degree Taylor polynomial $T_3(x)=\\dots$"'],
        formulas: [R`f(x)=\sum_{k\ge0}\frac{f^{(k)}(a)}{k!}(x-a)^k`],
        keys: [['$a$', 'point you expand around'], ['$f^{(k)}(a)$', '$k$-th derivative at $a$'], ['$k!$', '$1\\cdot2\\cdots k$, with $0!=1$']],
        ex: { lines: [R`$T_3(x)=1+2x+3x^2+4x^3$ about $0$`, R`Multiply each coefficient by $k!$`], ans: R`$f'(0)=2,\ f''(0)=6,\ f'''(0)=24$` },
        table: { head: ['Function', 'Series'], rows: [[R`$\dfrac1{1-x}$ at $0$`, '${1+x+x^2+x^3}$'], [R`$\dfrac1{1+x}$ at $0$`, '${1-x+x^2-x^3}$'], [R`$\dfrac1x$ at $1$`, '${1-(x-1)+(x-1)^2}$'], ['$e^x$ at $0$', '${1+x+\\frac{x^2}2+\\frac{x^3}6}$'], [R`$\ln(1+x)$ at $0$`, '${x-\\frac{x^2}2+\\frac{x^3}3}$'], [R`$\sin x$ at $0$`, '${x-\\frac{x^3}6}$'], [R`$\cos x$ at $0$`, '${1-\\frac{x^2}2}$']] },
        trick: 'Test the options at $x=a$ and by the sign of the linear term: a falling function needs a minus there.',
        trap: 'Reading a coefficient as the derivative itself and forgetting the factorial.' },

      { id: 'opt-approx', concepts: ['taylor-approx'], title: 'Taylor approximation in one variable',
        idea: 'New value = old value, plus slope times the step, plus a small correction for the bend.',
        spot: ['"value of the function at point $5$ is $10$"', '"approximate value using Taylor series"'],
        formulas: [R`f(a+d)\approx f(a)+f'(a)\,d+\tfrac12 f''(a)\,d^2`],
        keys: [['$a$', 'point where you know things'], ['$d$', 'step: new $x$ minus $a$'], ["$f'(a)$", 'slope there'], ["$f''(a)$", 'curvature there']],
        ex: { lines: [R`$f(5)=10,\ f'(5)=5,\ f''(5)=2$; estimate $f(5.1)$`, R`$d=0.1$: $10+5(0.1)+\tfrac12(2)(0.01)$`], ans: R`$f(5.1)\approx 10.51$` },
        table: { head: ['Order asked', 'Keep up to'], rows: [['first (linear)', "$f'(a)\\,d$"], ['second (quadratic)', "$\\tfrac12f''(a)\\,d^2$"]] },
        trick: 'The estimate should sit close to $f(a)$. A far-off answer usually means $d$ was taken as the new $x$.',
        trap: 'Dropping the $\\tfrac12$, or the minus sign of a negative $f\'\'$.' },

      { id: 'opt-grad', concepts: ['taylor-multivariate'], title: 'Gradient, Hessian and direction',
        idea: 'The gradient points uphill fastest; its dot product with a step tells you how much the value changes.',
        spot: ['"$\\nabla f([1,2,3]^T)=\\dots$ find $f([2,2,2]^T)$"', '"first order Taylor series"', '"direction of steepest descent"'],
        formulas: [R`\begin{aligned}f(a+d)\approx{}&f(a)+\nabla f(a)^Td\\&+\tfrac12\,d^TH(a)\,d\end{aligned}`, R`D_uf=\nabla f^Tu,\qquad\lVert u\rVert=1`],
        keys: [['$\\nabla f$', 'vector of first partial derivatives'], ['$H$', 'Hessian: matrix of second partials'], ['$d$', 'step vector, new minus old'], ['$u$', 'unit direction'], ['$D_uf$', 'rate of change along $u$']],
        ex: { lines: [R`$f(1,2,3)=10$, $\nabla f=(1,5,7)$; estimate $f(2,2,2)$`, R`$d=(1,0,-1)$, $\nabla f^Td=1-7=-6$`], ans: R`$f(2,2,2)\approx 4$` },
        table: { head: ['Direction', 'Rate of change'], rows: [['$u$ along $+\\nabla f$', '$+\\lVert\\nabla f\\rVert$, steepest ascent'], ['$u$ along $-\\nabla f$', '$-\\lVert\\nabla f\\rVert$, steepest descent'], ['$u\\perp\\nabla f$', '$0$: along the contour']] },
        trick: 'Write $d$ first and cross out its zero entries; only the rest of the gradient matters.',
        trap: 'Taking $d$ as old minus new, or using a direction that is not length 1.' },

      { id: 'opt-test', concepts: ['optimality-tests'], title: 'Minimum, maximum or saddle',
        idea: 'Flat ground is only a candidate. The curvature says whether it is a valley, a hilltop or a pass.',
        spot: ['"$\\nabla f(x^*)=0$ and $\\nabla^2 f(x^*)>0$"', '"if the minimum value of the function is"'],
        formulas: [R`\nabla f(x^*)=0\quad\text{then look at }H(x^*)`],
        keys: [['$x^*$', 'stationary point'], ['$H(x^*)$', 'Hessian there'], ['$\\lambda$', 'eigenvalues of $H$']],
        ex: { lines: [R`$f=x^2+4xy+y^2$ is flat at $(0,0)$`, R`$H=\begin{bmatrix}2&4\\4&2\end{bmatrix}$ has $\lambda=6,-2$`], ans: R`$(0,0)$ is a saddle point` },
        svg: SHAPES,
        table: { head: ['Hessian at $x^*$', 'One variable', 'Verdict'], rows: [['positive definite', "$f''>0$", 'local minimum'], ['negative definite', "$f''<0$", 'local maximum'], ['mixed signs', '—', 'saddle point'], ['some zero, rest one sign', "$f''=0$", 'test fails']] },
        trick: 'For $e^{g(x)}$ or $\\log g(x)$, minimise $g$ itself: these functions only keep the order.',
        trap: 'Calling it a global minimum, or answering with the point when the value was asked (or the other way).' },

      { id: 'opt-closest', concepts: ['closest-point'], title: 'Closest point problems',
        idea: 'Use the curve to remove one variable, then make the squared distance as small as possible.',
        spot: ['"point on the line / circle / parabola closest to"', '"maximum area of a circle inscribed in"'],
        formulas: [R`\min\ D=(x-p)^2+(y-q)^2`, R`\text{with }y=g(x)`],
        keys: [['$(p,q)$', 'target point'], ['$y=g(x)$', 'the curve you must stay on'], ['$D$', 'squared distance (no square root needed)']],
        ex: { lines: [R`Line $y=2x+1$, target $(4,0)$`, R`$D=(x-4)^2+(2x+1)^2$, $D'=10x-4=0$`], ans: R`Closest point $(0.4,\ 1.8)$` },
        table: { head: ['Curve', 'Watch for'], rows: [['line', 'the answer is the foot of the perpendicular'], ['$y^2=\\dots$', 'two answers, $\\pm y$'], ['parabola', "$D'=0$ has several roots: compare $D$"], ['inscribed circle', 'radius = nearest boundary distance']] },
        trick: 'Every option must satisfy the curve. Substitute and delete the ones that do not, before any calculus.',
        trap: 'Reporting the squared distance when the question asks for something else, such as $x^2+y^2$.' },

      { id: 'opt-constrained', concepts: ['applied-constrained'], title: 'Applied problems with a constraint',
        idea: 'Write what you want and what you must obey; use the rule to leave one unknown.',
        spot: ['"cheapest cylindrical container"', '"largest rectangle inscribed in"', '"sum of the prices is $60$"'],
        formulas: [R`\text{constraint}\ \to\ \text{one variable}`, R`\to\ \text{derivative}=0`],
        keys: [['objective', 'the thing to maximise or minimise'], ['constraint', 'the equation that links the variables']],
        ex: { lines: [R`Maximise $x^2y$ with $x+y=60$`, R`$g(x)=x^2(60-x)$, $g'=120x-3x^2=0$`], ans: R`$x=40,\ y=20$` },
        table: { head: ['Story', 'Set up'], rows: [['rectangle in semicircle $y=\\sqrt{r^2-x^2}$', 'area $2xy$; the best is $r^2$'], ['closed can, volume $V$', '$h=V/(\\pi r^2)$, cost $=$ area $\\times$ price'], ['$x^ay^b$ with $x+y=s$', '$x=\\dfrac{as}{a+b}$']] },
        trick: 'Equal powers give an equal split; unequal powers give a split in the ratio of the powers.',
        trap: 'Width $x$ instead of $2x$, one base of the can instead of two, or the price factor left out.' },

      { id: 'opt-step', concepts: ['gd-step'], title: 'One gradient descent step',
        idea: 'Look which way is uphill, then take a small step the opposite way.',
        spot: ['"perform one iteration of gradient descent"', '"with an initial guess of $(3,2)$ and learning rate $0.1$"'],
        formulas: [R`x_{t+1}=x_t-\eta_t\,\nabla f(x_t)`],
        keys: [['$x_t$', 'current point'], ['$\\eta_t>0$', 'learning rate (step size)'], ['$\\nabla f(x_t)$', 'gradient at the current point']],
        ex: { lines: [R`$f=x^2+y^2-4x-2y+5$ at $(3,2)$, $\eta=0.1$`, R`$\nabla f=(2x-4,\ 2y-2)=(2,2)$`], ans: R`New point $(2.8,\ 1.8)$` },
        table: { head: ['Rule', 'Sign'], rows: [['descent (minimise)', '$x-\\eta\\nabla f$'], ['ascent (maximise)', '$x+\\eta\\nabla f$']] },
        trick: 'After a sensible step, $f$ should be smaller. Options that go uphill are wrong.',
        trap: 'Updating $x$ and then using it in the gradient for $y$. All coordinates use the old point.' },

      { id: 'opt-schedule', concepts: ['gd-schedule'], title: 'Changing learning rates',
        idea: 'Same step rule, but the step size shrinks, and the gradient is recomputed every time.',
        spot: ['"learning rate of $\\frac1{t+1}$ where $t=0,1,2,\\dots$"', '"value after two iterations"'],
        formulas: [R`\eta_t=\frac1{t+1},\ \frac1t,\ \frac1{t^2},\ \dots`],
        keys: [['$t$', 'iteration counter'], ['$\\eta_t$', 'rate used in that iteration']],
        ex: { lines: [R`$f=(x-1)^2+(y+2)^2$ from $(3,-1)$, $\eta_t=\frac1{t+1}$, $t=0,1$`, R`$\eta_0=1$: $(3,-1)-1\cdot(4,2)=(-1,-3)$`, R`$\eta_1=\tfrac12$: gradient there is $(-4,-2)$`], ans: R`After two steps $(1,\,-2)$` },
        table: { head: ['Schedule', 'Starts at', 'First two rates'], rows: [['$1/(t+1)$', '$t=0$', '$1,\\ 1/2$'], ['$1/(t+1)$', '$t=1$', '$1/2,\\ 1/3$'], ['$1/t^2$', '$t=1$', '$1,\\ 1/4$']] },
        trick: 'Write a column per iteration: $t$, $\\eta_t$, point, gradient. Marks are lost in the bookkeeping, not the calculus.',
        trap: 'Starting the schedule at the wrong $t$. Underline "where $t=\\dots$" before the first step.' },

      { id: 'opt-rate', concepts: ['step-size'], title: 'Choosing the step size',
        idea: 'Too small crawls, too big jumps across the valley, far too big flies out of it.',
        spot: ['"$f(x)=ax^2$ with learning rate $\\eta$"', '"which statement about the learning rate is incorrect"', '"graph with local minima at $a$ and $b$"'],
        formulas: [R`f=ax^2:\quad x_{t+1}=(1-2a\eta)\,x_t`, R`\text{converges}\iff 0<\eta<\frac1a`],
        keys: [['$a>0$', 'how steep the parabola is'], ['$\\eta$', 'learning rate'], ['$1-2a\\eta$', 'what each step multiplies $x$ by']],
        ex: { lines: [R`$f=x^2$ ($a=1$) from $x_0=4$`, R`$\eta=0.25$ halves: $4,2,1$. $\eta=1$ flips: $4,-4,4$`], ans: R`$\eta=\tfrac12$ reaches $0$ in one step` },
        svg: STEPS,
        table: { head: ['$\\eta$', 'Behaviour'], rows: [['$0<\\eta<\\frac1{2a}$', 'steady approach, one side'], ['$\\eta=\\frac1{2a}$', 'minimum in one step'], ['$\\frac1{2a}<\\eta<\\frac1a$', 'overshoots but converges'], ['$\\eta=\\frac1a$', 'bounces between $\\pm x_0$'], ['$\\eta>\\frac1a$', 'diverges']] },
        trick: 'Gradient descent only walks downhill from where it starts: it ends in that valley, even if another is deeper. (Extra: if $f$ is convex, every local minimum is global.)',
        trap: 'Swapping $\\frac1{2a}$ (one step) with $\\frac1a$ (bounces forever), or missing the word "incorrect".' }
    ]
  };
})();
