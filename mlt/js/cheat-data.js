/* Authored cheat sheet cards, one entry per topic. Only #cheat reads this file: PYQ cards, Panic mode, flashcards and the
   formula drawer keep reading the topic files, so nothing here can change them.
   Card: id, concept (key or keys in the topic file, for marks and misses), marks, title, idea, spot[], formulas[{tex, pin}],
   keys[[symbol, meaning]], ex{lines[], ans}, table{head[], rows[][]}, svg, trick, trap.
   `pin` is the exact name of a formula in the topic file: it draws that formula's star, so saved pins keep working.
   Every number in an example is recomputed by tests/cheat_verify.py. */
(function () {
  const R = String.raw;
  window.CHEATDATA = window.CHEATDATA || {};

  const NB_FLOW = '<svg viewBox="0 0 320 150" role="img" aria-label="The class y points to each feature; features do not point to each other"><defs><marker id="cs-ah" viewBox="0 0 8 8" refX="7" refY="4" markerWidth="7" markerHeight="7" orient="auto"><path d="M0 0L8 4L0 8z" class="s-fill"/></marker></defs>'
    + '<circle cx="160" cy="26" r="19" class="s-hot"/><text x="160" y="30" text-anchor="middle" class="s-b">y</text>'
    + '<path d="M146 40L72 94" class="s-line" marker-end="url(#cs-ah)"/><path d="M160 45L160 89" class="s-line" marker-end="url(#cs-ah)"/><path d="M174 40L248 94" class="s-line" marker-end="url(#cs-ah)"/>'
    + [[60, 'x₁'], [160, 'x₂'], [260, 'x₃']].map(p => '<circle cx="' + p[0] + '" cy="108" r="18" class="s-box"/><text x="' + p[0] + '" y="112" text-anchor="middle">' + p[1] + '</text>').join('')
    + '<text x="160" y="144" text-anchor="middle" class="s-mut">no arrows between features, once y is known</text></svg>';

  const NB_DENS = '<svg viewBox="0 0 320 170" role="img" aria-label="Weighted class densities. Where they overlap, the shaded lower one is the Bayes error">'
    + '<rect x="192" y="97" width="52" height="33" class="s-err"/>'
    + '<path d="M36 130V97H244V130" class="s-c1"/><path d="M192 130V64H296V130" class="s-c0"/>'
    + '<path d="M24 130H308" class="s-axis"/>'
    + [0, 1, 2, 3, 4, 5].map(i => '<text x="' + (36 + 52 * i) + '" y="145" text-anchor="middle" class="s-mut">' + i + '</text>').join('')
    + '<text x="40" y="90" class="s-t1">class 1: height 0.125</text><text x="298" y="55" text-anchor="end" class="s-t0">class 0: height 0.25</text>'
    + '<text x="218" y="162" text-anchor="middle" class="s-b">shaded = error 0.125</text></svg>';

  window.CHEATDATA['naive-bayes'] = {
    lookup: [
      ['"which are generative / discriminative"', 'Does it model how $x$ is generated?', 'nb-gen'],
      ['"joint probabilities are given, find the posterior"', 'joint $\\div$ sum of joints', 'nb-post'],
      ['"uniform / Gaussian class densities", "Bayes classifier"', 'compare prior $\\times$ density', 'nb-dens'],
      ['"Bayes error", "training error of the Bayes classifier"', 'area under the lower weighted density', 'nb-dens'],
      ['"how many (independent) parameters"', '$K2^d-1$ or $(K-1)+Kd$', 'nb-count'],
      ['"naive assumption", "which Naive Bayes model"', 'product of $P(x_j\\mid y)$; look at feature values', 'nb-assume'],
      ['"estimate $\\hat p$" from a table or a matrix $X$', 'count inside the class, divide by class size', 'nb-mle'],
      ['"predicted label", "joint", "posterior" for a test point', 'score $=$ prior $\\times$ one factor per feature', 'nb-pred'],
      ['"zero probability", "Laplace", "augmented with samples"', '$(k+1)/(n_y+2)$, or recount', 'nb-smooth'],
      ['"Gaussian feature", "mean and variance"', 'multiply in the density value', 'nb-gauss']
    ],
    cards: [
      { id: 'nb-mle', concept: 'est', marks: 24, title: 'Estimate parameters by counting',
        idea: 'Every estimate is a fraction: how many matched, out of how many could have.',
        spot: ['"Calculate the value of $\\hat p_j^{\\,y}$"', 'a data matrix $X$ of shape $(d,n)$', '"$w_{21}$" from a table of counts'],
        formulas: [{ tex: R`\hat p=\frac{n_1}{n},\qquad \hat p_j^{\,y}=\frac{k_{jy}}{n_y}`, pin: 'MLE estimates (binary features)' }],
        keys: [['$n$', 'number of data points'], ['$n_1$', 'points with label 1'], ['$n_y$', 'points in class $y$'], ['$k_{jy}$', 'class-$y$ points with feature $j$ equal to 1'], ['$\\hat p$', 'estimate of $P(y=1)$'], ['$\\hat p_j^{\\,y}$', 'estimate of $P(f_j=1\\mid y)$']],
        ex: { lines: [R`$X=\begin{bmatrix}1&0&1&1\\0&0&1&0\end{bmatrix}$, $y=[1,0,1,1]$ (columns are points)`, R`Class 1 is columns 1, 3, 4. Feature 2 there: $0,1,0$`], ans: R`$\hat p=3/4,\quad \hat p_2^{\,1}=1/3$` },
        table: { head: ['Symbol seen', 'First index', 'Second index'], rows: [[R`$\hat p_j^{\,y}$`, '$j$ = feature (row of $X$)', '$y$ = class'], [R`$w_{jc}$`, '$j$ = feature', '$c$ = class']] },
        trick: 'Cross out the columns of the other class first. What is left is your denominator.',
        trap: 'Reading a row of $X$ as a data point, or dividing by all $n$ instead of the class size $n_y$.' },

      { id: 'nb-count', concept: 'params', marks: 20, title: 'Count the free parameters',
        idea: 'A free parameter is a number you must learn. A list that sums to 1 gives you its last entry for free.',
        spot: ['"number of independent parameters"', '"class conditional independence is / is not assumed"', '"five binary features, $k$ classes"'],
        formulas: [{ tex: R`\text{no independence: }K\cdot2^{d}-1`, pin: 'Free parameters: full joint' }, { tex: R`\text{Naive Bayes: }(K-1)+K\,d`, pin: 'Free parameters: Naive Bayes (binary)' }],
        keys: [['$K$', 'number of classes'], ['$d$', 'number of binary features'], ['$K-1$', 'free class priors']],
        ex: { lines: [R`$K=3$ classes, $d=5$ binary features`, R`Full joint: $3\cdot2^5-1$. Naive Bayes: $2+3\cdot5$`], ans: R`Full joint $=95$, Naive Bayes $=17$` },
        table: { head: ['Per feature, Naive Bayes', 'Numbers for $K$ classes'], rows: [['binary', '$K$'], ['Gaussian, one shared variance', '$K+1$'], ['Gaussian, variance per class', '$2K$'], ['then add the priors', '$K-1$']] },
        trick: 'Mixed features: add one row of the table per feature, then add $K-1$.',
        trap: 'Counting all $K$ priors, or letting the number of training rows change the answer. It never does.' },

      { id: 'nb-pred', concept: 'pred', marks: 18, title: 'Predict a test point',
        idea: 'Give each class a score: how common it is, times how well it explains each feature.',
        spot: ['"predicted label for the test point"', '"joint probability $P(X,Y=1)$"', '"estimated probability it belongs to class 0"'],
        formulas: [{ tex: R`s_y=P(y)\prod_{j=1}^{d}\big(\hat p_j^{\,y}\big)^{x_j}\big(1-\hat p_j^{\,y}\big)^{1-x_j}`, pin: 'Naive Bayes classifier' }, { tex: R`\hat y=\arg\max_y s_y,\qquad P(y\mid x)=\frac{s_y}{\sum_c s_c}` }],
        keys: [['$s_y$', 'score of class $y$, equal to the joint $P(x,y)$'], ['$x_j$', 'test value of feature $j$ (0 or 1)'], ['$P(y)$', 'class prior'], ['$d$', 'number of features'], ['$c$', 'runs over all classes']],
        ex: { lines: [R`$P(1)=0.6$; $\hat p^{\,1}=(0.5,\,0.2)$, $\hat p^{\,0}=(0.1,\,0.7)$; test $x=[1,0]$`, R`$s_1=0.6\times0.5\times0.8=0.24$, $\ s_0=0.4\times0.1\times0.3=0.012$`], ans: R`$\hat y=1,\quad P(1\mid x)=0.24/0.252\approx0.952$` },
        table: { head: ['Question asks', 'Report', 'Divide?'], rows: [['label', 'class with the larger $s_y$', 'no'], ['joint $P(X,Y=1)$', '$s_1$', 'no'], ['posterior $P(Y=1\\mid X)$', '$s_1/(s_0+s_1)$', 'yes'], ['probability of $x$ <em>given</em> label $y$', 'product without the prior', 'no']] },
        trick: 'One factor equal to 0 makes that class score 0. Check for zeros before multiplying.',
        trap: 'Using $\\hat p_j^{\\,y}$ when the test feature is 0. A 0 needs $1-\\hat p_j^{\\,y}$.' },

      { id: 'nb-dens', concept: 'bayes', marks: 6, title: 'Bayes classifier with class densities',
        idea: 'At each point, pick the class whose weighted curve is higher. What the lower curve covers is the mistake you cannot avoid.',
        spot: ['"$x\\mid y$ follows a uniform distribution over $[a,b]$"', '"find conditions on $\\hat p$"', '"training error of the Bayes classifier"'],
        formulas: [{ tex: R`\hat y=1\iff p f_1\ge(1-p)f_0`, pin: 'Bayes classifier (binary)' }, { tex: R`\text{uniform: }f=\tfrac1{b-a}\text{ on }[a,b]`, pin: 'Uniform density' }, { tex: R`\text{error}=\int\min\big(p f_1,\ (1-p)f_0\big)\,dx` }],
        keys: [['$p$', 'prior $P(y=1)$'], ["$f_1,f_0$", "density of $x$ in class 1 and class 0"], ["$a,b$", "ends of the uniform interval; $f=0$ outside it"]],
        ex: { lines: [R`Class 1 on $[0,4]$, class 0 on $[3,5]$, $p=0.5$`, R`Weighted heights: $0.125$ and $0.25$; they overlap on $[3,4]$`], ans: R`At $x=3.5$ predict $0$. Error $=0.125\times1=0.125$` },
        svg: NB_DENS,
        trick: 'Threshold on $p$: set the two weighted heights equal and solve. Here $p/4=(1-p)/2$ gives $p=2/3$.',
        trap: 'Forgetting the prior, or answering with 0 when the labels in the question are $+1$ and $-1$.' },

      { id: 'nb-assume', concept: 'nbmodel', marks: 8, title: 'The naive assumption',
        idea: 'Once you know the class, one feature tells you nothing more about another.',
        spot: ['"which statement is the Naive Bayes assumption"', '"which Naive Bayes model would you use"'],
        formulas: [{ tex: R`P(x\mid y)=\prod_{j=1}^{d}P(x_j\mid y)`, pin: 'Naive assumption' }],
        keys: [['$x=[x_1,\\dots,x_d]$', 'feature vector'], ['$y$', 'class label'], ['$\\prod$', 'multiply over all $d$ features']],
        ex: { lines: [R`$P(x_1{=}1\mid y{=}1)=0.8$, $\ P(x_2{=}1\mid y{=}1)=0.3$`, R`$P(x=[1,0]\mid y=1)=0.8\times(1-0.3)$`], ans: R`$P(x\mid y=1)=0.56$` },
        svg: NB_FLOW,
        table: { head: ['Feature values look like', 'Model for each feature'], rows: [['only 0 or 1', 'Bernoulli'], ['any real number', 'Gaussian'], ['a mix', 'each feature gets its own type']] },
        trick: 'A correct statement has "$\\mid y$" on both sides and a product over features.',
        trap: '$P(x)=\\prod_j P(x_j)$ is wrong: independence holds only <em>given</em> the class.' },

      { id: 'nb-gauss', concept: 'gauss', marks: 7.5, title: 'Gaussian and mixed features',
        idea: 'A real-valued feature contributes the height of its bell curve instead of a probability.',
        spot: ['"$x\\mid y=0\\sim N(\\mu,\\sigma^2)$"', '"first feature binary, second feature Gaussian"'],
        formulas: [{ tex: R`f(x)=\frac{1}{\sqrt{2\pi\sigma^{2}}}\,e^{-(x-\mu)^{2}/(2\sigma^{2})}`, pin: 'Gaussian density' }, { tex: R`\hat\mu=\tfrac1{n_c}\textstyle\sum x,\ \ \hat\sigma^{2}=\tfrac1{n_c}\textstyle\sum(x-\hat\mu)^{2}`, pin: 'Gaussian MLE' }],
        keys: [['$\\mu$', 'mean of the feature in that class'], ['$\\sigma^2$', 'variance (the second number in $N$)'], ['$n_c$', 'points in class $c$'], ['$x$', 'value of the feature']],
        ex: { lines: [R`Class 0 is $N(0,1)$, class 1 is $N(3,4)$, equal priors, $x=1.5$`, R`$f_0(1.5)\approx0.130$, $\ f_1(1.5)\approx0.151$`], ans: R`Predict class $1$, although $x$ is equally far from both means` },
        table: { head: ['Class values $2,4,6$', 'Estimate'], rows: [['mean', '$\\hat\\mu=4$'], ['variance (divide by $n_c=3$)', '$\\hat\\sigma^2=8/3\\approx2.67$']] },
        trick: 'Equal priors: compare only the densities. The $\\sqrt{2\\pi}$ cancels.',
        trap: 'Putting $\\sigma$ where $\\sigma^2$ belongs, or dividing by $n_c-1$.' },

      { id: 'nb-smooth', concept: 'smooth', marks: 5, title: 'Laplace smoothing',
        idea: 'Pretend you saw each value once more, so that nothing is ever "impossible".',
        spot: ['"main purpose of Laplace smoothing"', '"zero probability estimate"', '"the dataset is augmented with synthetic samples"'],
        formulas: [{ tex: R`\hat p_j^{\,y}=\frac{k_{jy}+1}{n_y+2}`, pin: 'Laplace (add-one) smoothing' }, { tex: R`\text{$m$ possible values: }\ \frac{k+\alpha}{n_y+m\alpha}`, pin: 'Smoothed estimate, m values [ADDED]' }],
        keys: [['$k_{jy},\\,k$', 'class-$y$ points showing that value'], ['$n_y$', 'points in class $y$'], ['$m$', 'number of values the feature can take'], ['$\\alpha$', 'pseudo-count added to each value (add-one: 1)']],
        ex: { lines: [R`Class has $n_y=3$ points, none with feature $=1$`, R`Without smoothing $0/3=0$; with add-one $(0+1)/(3+2)$`], ans: R`$0.2$ instead of $0$` },
        table: { head: ['Question says', 'Do this'], rows: [['"use Laplace smoothing"', 'apply the formula'], ['"add these samples to the data"', 'add the rows, then count as usual']] },
        trick: 'The purpose is to avoid zero probabilities. It changes counts, never variances.',
        trap: 'Applying $(k+1)/(n_y+2)$ after the question already added its own synthetic rows.' },

      { id: 'nb-post', concept: 'bayes', marks: 4, title: 'Joint, likelihood, posterior',
        idea: 'The posterior is this class\'s share of all the ways of seeing $x$.',
        spot: ['"models the joint distribution"', '"$P(X=x,Y=\\text{Spam})=\\dots$, compute the posterior"'],
        formulas: [{ tex: R`P(y\mid x)=\frac{P(x\mid y)\,P(y)}{P(x)}`, pin: "Bayes' rule" }, { tex: R`P(c\mid x)=\frac{P(x,c)}{\sum_{c'}P(x,c')}`, pin: 'Posterior from joint probabilities' }],
        keys: [['$x$', 'observed features'], ['$y,\\,c$', 'a class'], ["$c'$", 'runs over all classes'], ['$P(x)$', 'evidence: sum of the joints']],
        ex: { lines: [R`$P(x,\text{spam})=0.02$, $\ P(x,\text{not})=0.06$`, R`$P(x)=0.02+0.06=0.08$`], ans: R`$P(\text{spam}\mid x)=0.02/0.08=0.25$` },
        table: { head: ['Name', 'Symbol', 'In words'], rows: [['prior', '$P(y)$', 'class share before seeing $x$'], ['likelihood', '$P(x\\mid y)$', 'how typical $x$ is inside the class'], ['joint', '$P(x,y)$', 'prior $\\times$ likelihood'], ['posterior', '$P(y\\mid x)$', 'class share after seeing $x$']] },
        trick: 'Posteriors over all classes add to 1.',
        trap: 'Answering the joint, or dividing one joint by the other (that is the odds).' },

      { id: 'nb-gen', concept: 'gen', marks: 2, title: 'Generative or discriminative',
        idea: 'Generative learns what each class looks like. Discriminative learns only where to draw the line.',
        spot: ['"which among the following are true" about generative models'],
        formulas: [{ tex: R`\text{generative: }P(x,y)=P(y)\,P(x\mid y)` }, { tex: R`\text{discriminative: }P(y\mid x)\ \text{or a boundary}` }],
        keys: [['$x$', 'features'], ['$y$', 'label'], ['$P(x,y)$', 'joint distribution']],
        ex: { lines: [R`A generative model gives $P(x,1)=0.2$ and $P(x,0)=0.3$`, R`It still classifies through $P(y\mid x)$`], ans: R`$P(1\mid x)=0.2/0.5=0.4$` },
        table: { head: ['', 'Generative', 'Discriminative'], rows: [['models', 'joint $P(x,y)$', '$P(y\\mid x)$ or the boundary'], ['examples', 'Naive Bayes, Gaussian NB', 'logistic regression, SVM, k-NN, trees'], ['can create new $x$', 'yes', 'no']] },
        trick: 'Gaussian Naive Bayes is generative, even though its features are real numbers.',
        trap: 'Thinking a model is discriminative because it ends by computing $P(y\\mid x)$.' }
    ]
  };
})();

/* ---- Linear regression and gradient descent ---- */
(function () {
  const R = String.raw;

  const PROJ = '<svg viewBox="0 0 320 170" role="img" aria-label="The prediction is the shadow of y on the plane spanned by the features; the residual meets the plane at a right angle">'
    + '<defs><marker id="cs-lr-a" viewBox="0 0 8 8" refX="7" refY="4" markerWidth="7" markerHeight="7" orient="auto"><path d="M0 0L8 4L0 8z" class="s-fill"/></marker></defs>'
    + '<path d="M20 150L80 100H300L240 150Z" class="s-box"/>'
    + '<path d="M70 132L220 40" class="s-line" marker-end="url(#cs-lr-a)"/><path d="M70 132L218 128" class="s-c1" marker-end="url(#cs-lr-a)"/><path d="M220 42V126" class="s-c0"/>'
    + '<path d="M208 128V116H220" class="s-line"/>'
    + '<text x="226" y="38" class="s-b">y</text><text x="226" y="82" class="s-t0">residual</text><text x="118" y="146" class="s-t1">prediction</text>'
    + '<text x="160" y="166" text-anchor="middle" class="s-mut">plane = span of the features</text></svg>';

  const BOWL = '<svg viewBox="0 0 320 170" role="img" aria-label="Loss against w. Steps from 0 to 1 to 1.5 walk down towards the minimum at 2">'
    + '<path d="M40 20Q160 244 280 20" class="s-line"/><path d="M20 140H300" class="s-axis"/>'
    + '<circle cx="40" cy="20" r="5" class="s-p0"/><circle cx="100" cy="104" r="5" class="s-p0"/><circle cx="130" cy="125" r="5" class="s-p0"/><circle cx="160" cy="132" r="4" class="s-p1"/>'
    + '<text x="48" y="22">w = 0</text><text x="106" y="100">w = 1</text><text x="84" y="132">1.5</text>'
    + '<text x="160" y="156" text-anchor="middle" class="s-t1">minimum at w = 2</text><text x="292" y="18" text-anchor="end" class="s-mut">loss</text></svg>';

  window.CHEATDATA['linear-regression'] = {
    lookup: [
      ['"which model has the lower training loss", "can decrease the loss"', 'more capacity never hurts on training data', 'lr-model'],
      ['"find $w^*$", "sum of the elements of $X(X^Tw-y)$"', '$\\sum xy/\\sum x^2$; gradient is zero at $w^*$', 'lr-solve'],
      ['"log-likelihood", "Gaussian noise", "$y_i\\sim N(\\cdot)$"', 'maximise likelihood $=$ minimise SSE', 'lr-mle'],
      ['"learning rate", "one iteration", "next iterate"', '$w-\\eta\\nabla L$', 'lr-gd'],
      ['"orthogonal", "span", "projection", "zero training error"', 'project $y$ onto the span of the features', 'lr-geom'],
      ['"duplicate the points", "double all values", "residuals"', 'scaling and residual rules', 'lr-change'],
      ['"inspect the figure", "$\\hat\\beta_0,\\hat\\beta_1,\\hat\\sigma$"', 'slope, then intercept, then scatter', 'lr-line']
    ],
    cards: [
      { id: 'lr-model', concept: 'model', marks: 14, title: 'Which model trains better',
        idea: 'A model with more freedom can always copy the simpler one, so it never fits the training data worse.',
        spot: ['"could decrease the loss on training data"', '"more likely to be accurate on the training dataset"', '"$w_1$ and $w_2$ from two different losses"'],
        formulas: [{ tex: R`\text{bigger model: }L_{\text{train}}\ \text{lower or equal}` }, { tex: R`\text{penalty }(\lambda>0):\ L_{\text{train}}\ \text{never lower}` }],
        keys: [['$L_{\\text{train}}$', 'squared loss on the training data'], ['$\\lambda$', 'weight of the penalty']],
        ex: { lines: [R`Points $x=(1,2,3)$, $y=(2,3,5)$`, R`Line through the origin: SSE $\approx0.214$. Add an intercept: refit`], ans: R`SSE falls to $\approx0.167$` },
        table: { head: ['Change', 'Training loss'], rows: [['add a dummy feature (intercept)', 'can fall'], ['degree-2 features or kernel', 'can fall'], ['add a ridge or lasso penalty', 'cannot fall'], ['loss with an odd power, e.g. cubed errors', 'unbounded below: no minimiser']] },
        trick: '"Always" or "never" claims about <em>test</em> error are false. Only training loss has a guarantee.',
        trap: 'Saying the more flexible model must generalise better.' },

      { id: 'lr-mle', concept: 'mle', marks: 13, title: 'Probabilistic view (maximum likelihood)',
        idea: 'If the noise is Gaussian, the most likely weights are exactly the least-squares weights.',
        spot: ['"assuming $\\epsilon\\sim N(0,\\sigma^2)$"', '"negative log-likelihood of the dataset"', '"find $\\hat w_{MLE}$"'],
        formulas: [{ tex: R`\text{NLL}=\tfrac n2\log(2\pi\sigma^2)+\tfrac{\text{SSE}}{2\sigma^2}`, pin: 'Gaussian NLL' }, { tex: R`\hat\sigma^2_{ML}=\text{SSE}/n`, pin: 'ML estimate of the noise variance [ADDED]' }],
        keys: [['NLL', 'negative log-likelihood'], ['$n$', 'number of points'], ['SSE', 'sum of squared errors'], ['$\\sigma^2$', 'noise variance']],
        ex: { lines: [R`Perfect fit, SSE $=0$, with $n=4$ and $\sigma^2=1$`, R`NLL $=\tfrac42\log(2\pi)$`], ans: R`$\approx3.68$ with $\ln$, $\ \approx1.60$ with $\log_{10}$. Not $0$` },
        table: { head: ['Model', '$\\hat w_{ML}$'], rows: [['$y\\sim N(w^Tx,\\sigma^2)$', 'least squares, whatever $\\sigma^2$ is'], ['$y\\sim N(\\log(wx),1)$', '$\\exp\\big(\\tfrac1n\\sum(y_i-\\log x_i)\\big)$']] },
        trick: 'Solve for what sits inside the normal mean, then convert back to $w$.',
        trap: 'Using the wrong log base, or rescaling $\\hat w$ because the variance changed.' },

      { id: 'lr-gd', concept: 'gd', marks: 12, title: 'Gradient descent',
        idea: 'Walk downhill: move against the gradient, a small step at a time.',
        spot: ['"learning rate $\\eta$"', '"updated weight after one iteration"', '"$w^{(t+1)}=w^{(t)}+\\eta w_k$, which $k$"'],
        formulas: [{ tex: R`w^{(t+1)}=w^{(t)}-\eta\,\nabla L(w^{(t)})`, pin: 'Gradient descent' }, { tex: R`\nabla L=2XX^Tw-2Xy`, pin: 'Gradient' }],
        keys: [['$\\eta$', 'learning rate (step size)'], ['$\\nabla L$', 'gradient: the uphill direction'], ['$X$', 'data matrix, one column per point'], ['$t$', 'iteration number']],
        ex: { lines: [R`$x=(1,2)$, $y=(2,4)$, $w^{(0)}=0$, $\eta=0.05$`, R`$\nabla L=10w-20$. Take two steps`], ans: R`$w:\ 0\to1\to1.5$; prediction at $x=5$ is $7.5$` },
        svg: BOWL,
        table: { head: ['Step', '$w$', '$\\nabla L$', 'new $w$'], rows: [['1', '$0$', '$-20$', '$1$'], ['2', '$1$', '$-10$', '$1.5$']] },
        trick: 'Mean loss instead of sum: same minimiser, each step $n$ times smaller. For a unit direction the step length is just $\\eta$.',
        trap: 'Adding the gradient, or predicting with the starting weight.' },

      { id: 'lr-geom', concept: 'geom', marks: 11, title: 'Geometry: projection and spans',
        idea: 'Least squares drops a perpendicular from $y$ onto everything the features can produce.',
        spot: ['"$y$ is orthogonal to every feature"', '"guaranteed zero training error"', '"$w^*$ lies in the span of ..."'],
        formulas: [{ tex: R`X(X^Tw^*-y)=0` }, { tex: R`\|y\|^2=\|X^Tw^*\|^2+\|y-X^Tw^*\|^2`, pin: 'Pythagoras for the fit [ADDED]' }],
        keys: [['$X^Tw^*$', 'vector of fitted predictions'], ['$y$', 'vector of labels'], ['$f_j$', 'feature $j$ across all points (row $j$ of $X$)']],
        ex: { lines: [R`$f_1=(1,0,1)$, $f_2=(0,1,1)$`, R`$y=(1,2,3)=f_1+2f_2$. Compare $y=(1,1,-1)$, orthogonal to both`], ans: R`First: error $0$. Second: $w^*=0$, error $\|y\|^2=3$` },
        svg: PROJ,
        table: { head: ['Object', 'Lies in the span of', 'Space'], rows: [['predictions $X^Tw^*$', 'features $f_j$', '$\\mathbb R^n$'], ['weights $w^*$', 'data points $x_i$', '$\\mathbb R^d$']] },
        trick: 'Zero training error exactly when $y$ is a combination of the features.',
        trap: 'Reading "orthogonal" as a perfect fit. It is the worst case.' },

      { id: 'lr-change', concept: 'normal', marks: 8, title: 'What changes the weights',
        idea: 'Labels pull the weights along with them. Inputs push the weights the other way.',
        spot: ['"all points are duplicated"', '"double all the values of $x_i$"', '"which set of residuals is possible"'],
        formulas: [{ tex: R`y\to cy:\ \ w^*\to c\,w^*`, pin: 'Scaling' }, { tex: R`x\to cx:\ \ w^*\to w^*/c` }, { tex: R`\text{with an intercept: }\textstyle\sum_i r_i=0` }],
        keys: [['$c$', 'a non-zero constant'], ['$r_i$', 'residual $y_i-w^{*T}x_i$'], ['$w^*$', 'optimal weight']],
        ex: { lines: [R`$x=(1,2,3)$, $y=(2,3,5)$ give $w^*=23/14\approx1.64$`, R`Double every $y$; separately, double every $x$`], ans: R`$w^*\approx3.29$ and $w^*\approx0.82$` },
        table: { head: ['Do this to the data', '$w^*$'], rows: [['duplicate every point', 'unchanged'], ['add points lying on the fitted line', 'unchanged'], ['all residuals positive, with intercept', 'impossible']] },
        trick: 'Duplicating multiplies the whole loss by 2, so its minimiser cannot move.',
        trap: 'Assuming doubled inputs also double the weights.' },

      { id: 'lr-solve', concept: 'normal', marks: 7, title: 'Compute the optimal weight',
        idea: 'At the best weight the gradient is zero: no small move can lower the loss.',
        spot: ['"find the value of $w^*$"', '"sum of the elements of $X(X^Tw-y)$"'],
        formulas: [{ tex: R`XX^Tw^*=Xy`, pin: 'Normal equations' }, { tex: R`\text{one feature: }w^*=\frac{\sum x_iy_i}{\sum x_i^2}`, pin: 'One feature' }, { tex: R`w_1=\tfrac{\sum(x_i-\bar x)(y_i-\bar y)}{\sum(x_i-\bar x)^2},\ w_0=\bar y-w_1\bar x`, pin: 'Line with intercept' }],
        keys: [['$X$', '$d\\times n$ data matrix'], ['$y$', 'labels'], ['$\\bar x,\\bar y$', 'averages'], ['$w_0,w_1$', 'intercept and slope']],
        ex: { lines: [R`$x=(1,2,3)$, $y=(2,3,5)$`, R`$\sum xy=23$, $\sum x^2=14$; then fit with an intercept`], ans: R`No intercept $w^*=23/14$. With intercept $w_1=1.5$, $w_0=1/3$` },
        trick: '"Sum of elements of $X(X^Tw-y)$" at the optimum is $0$. No data needed.',
        trap: 'Dividing by $n$ instead of $\\sum x^2$.' },

      { id: 'lr-line', concept: 'setup', marks: 4, title: 'Read a fitted line from a plot',
        idea: 'Slope is the tilt, intercept is the height at $x=0$, $\\sigma$ is how far the dots stray.',
        spot: ['"by inspecting the figure"', '"which set of parameter estimates is most appropriate"'],
        formulas: [{ tex: R`\hat\beta_1=\frac{y_2-y_1}{x_2-x_1},\qquad \hat\beta_0=y_1-\hat\beta_1x_1` }],
        keys: [['$(x_1,y_1),(x_2,y_2)$', 'two points on the drawn line'], ['$\\hat\\beta_1$', 'slope'], ['$\\hat\\beta_0$', 'intercept'], ['$\\hat\\sigma$', 'typical vertical scatter']],
        ex: { lines: [R`The line passes through $(10,35)$ and $(30,25)$`, R`Slope first, then run back to $x=0$`], ans: R`$\hat\beta_1=-0.5$, $\hat\beta_0=40$` },
        trick: 'Eliminate options by the sign of the slope first, then the intercept.',
        trap: 'Taking the intercept as $0$ because the axis does not start at zero.' }
    ]
  };
})();

/* ---- Ridge, Lasso and MAP ---- */
(function () {
  const R = String.raw;

  const SHAPES = '<svg viewBox="0 0 320 170" role="img" aria-label="Loss ovals meet the Lasso diamond at a corner on an axis, but meet the Ridge circle off the axes">'
    + [0, 160].map(function (o) { return '<g transform="translate(' + o + ' 0)"><path d="M10 100H150M70 16V146" class="s-axis"/></g>'; }).join('')
    + '<path d="M70 62L108 100L70 138L32 100Z" class="s-box"/><ellipse cx="104" cy="40" rx="22" ry="12.4" transform="rotate(-20 104 40)" class="s-c0"/><ellipse cx="104" cy="40" rx="42.6" ry="24.1" transform="rotate(-20 104 40)" class="s-c0"/><circle cx="70" cy="62" r="5" class="s-p1"/>'
    + '<circle cx="230" cy="100" r="36" class="s-box"/><ellipse cx="278" cy="46" rx="21" ry="14" transform="rotate(-20 278 46)" class="s-c0"/><ellipse cx="278" cy="46" rx="39.7" ry="26.4" transform="rotate(-20 278 46)" class="s-c0"/><circle cx="249.1" cy="69.5" r="5" class="s-p1"/>'
    + '<text x="80" y="164" text-anchor="middle" class="s-b">Lasso: corner</text><text x="240" y="164" text-anchor="middle" class="s-b">Ridge: off the axes</text></svg>';

  window.CHEATDATA['ridge-lasso-map'] = {
    lookup: [
      ['"calculate the coefficients $\\beta$ for ridge"', '$(XX^T+\\lambda I)^{-1}Xy$', 'rl-solve'],
      ['"ratio of MLE to ridge", "which $\\lambda$ underfits"', '$\\sum x^2/(\\sum x^2+\\lambda)$ and the two limits', 'rl-shrink'],
      ['"subject to $\\|w\\|^2\\le\\theta$", "candidate weights"', 'filter by budget, then smallest error', 'rl-constr'],
      ['"contours", "sparse", "match the weight vectors"', 'diamond corners give zeros', 'rl-lasso'],
      ['"prior", "MAP", "expression for $\\lambda$"', 'noise variance over prior variance', 'rl-map'],
      ['"outliers", "MSE for some $\\lambda$", "statements true"', 'noise picks the loss; "some" is not "all"', 'rl-facts']
    ],
    cards: [
      { id: 'rl-lasso', concept: 'lasso', marks: 13, title: 'Lasso: sparsity and contours',
        idea: 'The $L_1$ budget is a diamond with sharp corners, and a corner means some weight is exactly zero.',
        spot: ['"parameter-space figure with ovals and a shape"', '"advantages of $L_1$"', '"which model gave which weight vector"'],
        formulas: [{ tex: R`L=\|X^Tw-y\|^2+\lambda\|w\|_1`, pin: 'Lasso loss' }, { tex: R`\text{one feature: }\operatorname{sign}(s)\tfrac{(|s|-\lambda)_+}{2\sum x^2}`, pin: 'One-feature Lasso [ADDED]' }],
        keys: [['$\\|w\\|_1$', 'sum of absolute values'], ['$s$', '$2\\sum x_iy_i$'], ['$(a)_+$', '$a$ if positive, else $0$'], ['$\\lambda$', 'penalty strength']],
        ex: { lines: [R`$x=(1,2)$, $y=(2,4)$, so $s=20$, $\sum x^2=5$`, R`Try $\lambda=10$, then $\lambda=20$`], ans: R`$\hat w=1$, then $\hat w=0$` },
        svg: SHAPES,
        table: { head: ['Weight vector looks', 'It came from'], rows: [['has exact zeros', 'Lasso'], ['largest entries', 'plain least squares'], ['small, none zero', 'Ridge']] },
        trick: 'Read the optimum where the first oval <em>touches</em> the shape. The total loss there is that oval\'s value plus $\\lambda\\|w\\|_1$.',
        trap: 'Reading the centre of the ovals. That is the unpenalised answer.' },

      { id: 'rl-shrink', concept: 'ridge', marks: 12.5, title: 'Ridge shrinks: ratios and limits',
        idea: 'Ridge pays for large weights, so every weight is pulled towards zero as the fee rises.',
        spot: ['"ratio of $\\hat w_{ridge}$ to $\\hat w_{MLE}$"', '"statements about the solution of ridge"', '"$\\lambda=\\infty$"'],
        formulas: [{ tex: R`\frac{\hat w_R}{\hat w_{MLE}}=\frac{\sum x_i^2}{\sum x_i^2+\lambda}`, pin: 'One feature' }, { tex: R`L_R=\|X^Tw-y\|^2+\lambda\|w\|^2`, pin: 'Ridge loss' }],
        keys: [['$\\hat w_R$', 'ridge estimate'], ['$\\hat w_{MLE}$', 'least-squares estimate'], ['$x_i$', 'values of the single feature'], ['$\\lambda$', 'penalty, at least 0']],
        ex: { lines: [R`$x=(1,2,3)$, $y=(2,4,6)$, $\lambda=14$`, R`$\sum x^2=14$, so $\hat w_{MLE}=2$`], ans: R`$\hat w_R=1$, ratio $0.5$` },
        table: { head: ['$\\lambda$', '$\\hat w_R$', 'Risk'], rows: [['$0$', 'equals least squares', 'overfit'], ['large', 'near $0$', 'underfit'], ['$\\infty$', 'exactly $0$', 'ignores data']] },
        trick: 'The ratio never uses $y$. Check which estimate the question puts on top.',
        trap: 'Using $\\sum x$ where $\\sum x^2$ belongs.' },

      { id: 'rl-constr', concept: 'constr', marks: 10, title: 'Constrained form',
        idea: 'You have a size budget for the weights. Spend within it, then take the lowest error.',
        spot: ['"subject to $\\|w\\|^2\\le\\theta$"', '"which weight vector would be chosen"', '"$\\|\\hat w_R\\|^2/\\|\\hat w\\|^2$"'],
        formulas: [{ tex: R`\min_w\|X^Tw-y\|^2\ \ \text{s.t.}\ \|w\|^2\le\theta`, pin: 'Constrained ridge' }],
        keys: [['$\\theta$', 'budget on the squared length'], ['$\\|w\\|^2$', 'sum of squared weights']],
        ex: { lines: [R`$\theta=2$. $(1,1)$: MSE $4$. $(2,0)$: MSE $1$. $(1,0.5)$: MSE $3$`, R`Squared lengths: $2$, $4$, $1.25$. $(2,0)$ is over budget`], ans: R`Choose $(1,0.5)$` },
        table: { head: ['Small $\\theta$', 'Large $\\theta$'], rows: [['like large $\\lambda$', 'like $\\lambda$ near $0$']] },
        trick: 'Cross out over-budget vectors before looking at any error.',
        trap: 'Picking the shortest vector. The budget only filters; the error decides.' },

      { id: 'rl-map', concept: 'map', marks: 10, title: 'MAP: which prior, which $\\lambda$',
        idea: 'A prior is an opinion about the weights, and it turns into the penalty.',
        spot: ['"$w\\sim N(0,\\gamma^2I)$"', '"prior for $w$ is Laplace"', '"find the expression for $\\lambda$"'],
        formulas: [{ tex: R`\text{Gaussian prior: }\lambda=\sigma^2/\gamma^2`, pin: 'MAP, Gaussian prior' }, { tex: R`\text{Laplace prior: }\lambda=2\sigma^2/b`, pin: 'MAP to λ, all conventions [ADDED]' }],
        keys: [['$\\sigma^2$', 'noise variance'], ['$\\gamma^2$', 'variance of the Gaussian prior'], ['$b$', 'scale of the Laplace prior'], ['$\\lambda$', 'penalty beside $\\|y-X^Tw\\|^2$']],
        ex: { lines: [R`Noise variance $4$, Gaussian prior variance $2$`, R`$\lambda=4/2$`], ans: R`$\lambda=2$` },
        table: { head: ['Prior on $w$', 'Penalty', 'Name'], rows: [['Gaussian', '$\\lambda\\|w\\|^2$', 'Ridge'], ['Laplace', '$\\lambda\\|w\\|_1$', 'Lasso']] },
        trick: 'If the loss is written with $\\tfrac12$, match the coefficient of $\\|w\\|^2$ in the same form: $\\lambda$ may become $1/\\text{prior variance}$.',
        trap: 'Turning the ratio upside down, or reading a symbol as noise variance when it belongs to the prior.' },

      { id: 'rl-facts', concept: 'map', marks: 9, title: 'Noise, outliers and true/false claims',
        idea: 'The noise you assume decides how hard large errors are punished.',
        spot: ['"extreme outliers from sensor malfunctions"', '"MSE of MAP versus MLE"', '"for some $\\lambda>0$"'],
        formulas: [{ tex: R`\text{Gaussian noise}\Rightarrow\textstyle\sum r_i^2` }, { tex: R`\text{Laplace noise}\Rightarrow\textstyle\sum|r_i|` }],
        keys: [['$r_i$', 'residual of point $i$'], ['MSE of $\\hat w$', '$\\mathbb E\\|\\hat w-w\\|^2$']],
        ex: { lines: [R`Two residuals: $1$ and $10$`, R`Squared penalty $1+100$; absolute penalty $1+10$`], ans: R`The outlier is $99\%$ of the squared loss, $91\%$ of the absolute` },
        table: { head: ['Claim', 'Verdict'], rows: [['ridge has lower MSE than MLE for <em>some</em> $\\lambda>0$', 'true'], ['... for <em>every</em> $\\lambda>0$', 'false'], ['many least-squares solutions: ridge picks the smallest norm', 'true'], ['MAP is unbiased', 'false']] },
        trick: 'Laplace is robust to outliers; Gaussian is sensitive.',
        trap: 'Reading "for some" as "for every".' },

      { id: 'rl-solve', concept: 'ridge', marks: 8, title: 'Compute the ridge weights',
        idea: 'Least squares with $\\lambda$ added down the diagonal.',
        spot: ['"given $X\\in\\mathbb R^{d\\times n}$, calculate $\\beta$ for ridge"'],
        formulas: [{ tex: R`\hat w_R=(XX^T+\lambda I)^{-1}Xy`, pin: 'Ridge solution' }, { tex: R`\begin{bmatrix}a&b\\c&d\end{bmatrix}^{-1}=\tfrac1{ad-bc}\begin{bmatrix}d&-b\\-c&a\end{bmatrix}`, pin: '2×2 inverse' }],
        keys: [['$X$', '$d\\times n$, columns are points'], ['$I$', 'identity of size $d$'], ['$y$', 'labels']],
        ex: { lines: [R`$X=\begin{bmatrix}1&2\\0&1\end{bmatrix}$, $y=(1,3)$, $\lambda=1$`, R`$XX^T+I=\begin{bmatrix}6&2\\2&2\end{bmatrix}$, $Xy=(7,3)$`], ans: R`$\hat w_R=(1,\,0.5)$` },
        trick: 'Faster with options: plug each into $(XX^T+\\lambda I)w=Xy$.',
        trap: 'Using $X^TX$. An option may also be truncated rather than rounded.' }
    ]
  };
})();

/* ---- Decision trees ---- */
(function () {
  const R = String.raw;

  const H = p => (p <= 0 || p >= 1) ? 0 : -p * Math.log2(p) - (1 - p) * Math.log2(1 - p);
  const at = p => (40 + 240 * p).toFixed(1) + ' ' + (130 - 100 * H(p)).toFixed(1);
  const HILL = '<svg viewBox="0 0 320 166" role="img" aria-label="Entropy against p: zero at both ends and 1 at one half">'
    + '<path d="M40 130H290M40 130V20" class="s-axis"/><path d="M' + Array.from({ length: 51 }, (_, i) => at(i / 50)).join('L') + '" class="s-c1"/>'
    + '<circle cx="160" cy="30" r="5" class="s-p1"/><circle cx="220" cy="48.9" r="4" class="s-p0"/>'
    + '<text x="160" y="18" text-anchor="middle" class="s-b">1 at p = 0.5</text><text x="228" y="46" class="s-t0">0.811 at 0.75</text>'
    + '<text x="30" y="34" text-anchor="end">1</text><text x="30" y="134" text-anchor="end">0</text><text x="40" y="146" text-anchor="middle">0</text><text x="280" y="146" text-anchor="middle">1</text>'
    + '<text x="160" y="160" text-anchor="middle" class="s-mut">p = share of label 1</text></svg>';

  const BOXES = '<svg viewBox="0 0 320 170" role="img" aria-label="The tree asks x1 at most 1.5, then x2 at most 0, which cuts the plane into three boxes">'
    + '<path d="M85 34L45 78M85 34L125 78M125 92L100 136M125 92L152 136" class="s-line"/>'
    + '<text x="85" y="26" text-anchor="middle" class="s-b">x₁ ≤ 1.5?</text><text x="45" y="94" text-anchor="middle" class="s-t1">+</text><text x="125" y="89" text-anchor="middle" class="s-b">x₂ ≤ 0?</text><text x="98" y="150" text-anchor="middle" class="s-t1">+</text><text x="154" y="150" text-anchor="middle" class="s-t0">−</text>'
    + '<text x="52" y="52" text-anchor="end" class="s-mut">yes</text><text x="118" y="52" class="s-mut">no</text>'
    + '<rect x="186" y="20" width="62" height="130" class="s-box"/><rect x="248" y="95" width="60" height="55" class="s-box"/><rect x="248" y="20" width="60" height="75" class="s-hot"/>'
    + '<text x="217" y="90" text-anchor="middle" class="s-t1">+</text><text x="278" y="127" text-anchor="middle" class="s-t1">+</text><text x="278" y="62" text-anchor="middle" class="s-t0">−</text>'
    + '<text x="248" y="163" text-anchor="middle">x₁ = 1.5</text><text x="306" y="109" text-anchor="end">x₂ = 0</text></svg>';

  window.CHEATDATA['decision-trees'] = {
    lookup: [
      ['"entropy of the node / root", "enough information?"', 'proportions only, base-2 logs', 'dt-entropy'],
      ['"information gain", "which question first"', 'parent minus weighted children', 'dt-ig'],
      ['"prediction for the point", "decision boundary of the tree"', 'follow each test literally', 'dt-structure'],
      ['"minimum number of questions / depth"', '$L-1$ questions; a box needs depth $2d$', 'dt-count'],
      ['"statements about decision trees"', 'shallow underfits, deep overfits', 'dt-props']
    ],
    cards: [
      { id: 'dt-entropy', concept: 'entropy', marks: 29.5, title: 'Entropy: how mixed is a node',
        idea: 'Zero when everyone agrees, one when it is a coin toss.',
        spot: ['"entropy of this node / the root"', '"do you have enough information"', '"for what $p$ is entropy maximum"'],
        formulas: [{ tex: R`E=-p\log_2p-q\log_2q`, pin: 'Entropy of a two-class node' }, { tex: R`\log_2x=\ln x/\ln 2`, pin: 'Change of base' }],
        keys: [['$p$', 'share of points with label 1'], ['$q$', 'the other share, $1-p$'], ['$E$', 'entropy, between 0 and 1 for two classes']],
        ex: { lines: [R`A node has $8$ points, $2$ positive: $p=0.25$`, R`$E=-0.25\log_20.25-0.75\log_20.75$`], ans: R`$E\approx0.811$` },
        svg: HILL,
        table: { head: ['$p$', '$0.5$', '$0.6$', '$0.7$', '$0.8$', '$0.9$'], rows: [['$E$', '$1$', '$0.971$', '$0.881$', '$0.722$', '$0.469$']] },
        trick: '$E(p)=E(1-p)$, so you do not need to know which class is the majority.',
        trap: 'Using natural log, or reporting $p$ when the question asks for the entropy.' },

      { id: 'dt-ig', concept: 'ig', marks: 12, title: 'Information gain',
        idea: 'How much less mixed things are after asking the question.',
        spot: ['"information gain for the split"', '"which question should be at the top"', '"$E_R-E_L$"'],
        formulas: [{ tex: R`\text{IG}=E(D)-\sum_c\tfrac{n_c}{n}E(D_c)`, pin: 'Information gain (any number of children)' }],
        keys: [['$D$', 'points in the parent'], ['$D_c,\\,n_c$', 'points in child $c$ and their count'], ['$n$', 'points in the parent'], ['$E$', 'entropy']],
        ex: { lines: [R`Parent: $4+,4-$ so $E=1$`, R`Children: $(2+,0-)$ with $E=0$, $(2+,4-)$ with $E\approx0.918$`], ans: R`$\text{IG}=1-\tfrac68(0.918)\approx0.311$` },
        table: { head: ['Step', 'Do'], rows: [['1', 'entropy of the parent'], ['2', 'entropy of each child'], ['3', 'weight each child by $n_c/n$'], ['4', 'subtract from the parent']] },
        trick: 'All leaves pure means their entropy is $0$, so the total gain equals the root entropy.',
        trap: 'Plain-averaging the children instead of weighting them by size.' },

      { id: 'dt-structure', concept: 'structure', marks: 8, title: 'Follow the tree: prediction and boundary',
        idea: 'A tree is a stack of yes/no questions, and each leaf is a box in feature space.',
        spot: ['"prediction for the new data point"', '"which picture is the decision boundary"', '"what is the value of $a$"'],
        formulas: [{ tex: R`\text{leaf}=\text{AND of its path's tests}` }],
        keys: [['leaf', 'end node holding the label'], ['path', 'the answers from root to leaf']],
        ex: { lines: [R`Test $(2,2)$ on the tree drawn below`, R`$2\le1.5$? No. Then $2\le0$? No`], ans: R`Prediction: $-$` },
        svg: BOXES,
        trick: 'For a boundary picture, write the inequalities of every $+$ leaf and shade only their union.',
        trap: 'Taking the Yes branch because the number looks close. Substitute it literally.' },

      { id: 'dt-count', concept: 'structure', marks: 7, title: 'Questions, leaves and depth',
        idea: 'Every question adds one leaf, and every face of a box needs its own question.',
        spot: ['"minimum number of splits for these regions"', '"all positive points lie inside a box"'],
        formulas: [{ tex: R`\#\text{questions}=L-1`, pin: 'Number of questions in a binary tree' }, { tex: R`\text{box in }d\text{ features: depth}=2d`, pin: 'Minimum depth to carve out a box' }, { tex: R`\text{depth }h:\ L\le2^h`, pin: 'Leaves and questions at depth d [ADDED]' }],
        keys: [['$L$', 'number of leaves'], ['$d$', 'number of features'], ['$h$', 'depth: edges from root to the deepest leaf']],
        ex: { lines: [R`Four quadrants as four separate regions: $L=4$`, R`A box around the positives in $\mathbb R^3$: $2$ faces per feature`], ans: R`$3$ questions; depth $6$` },
        trick: 'Count faces, not features and not corners.',
        trap: 'Saying a checkerboard is impossible because the first split has zero gain.' },

      { id: 'dt-props', concept: 'props', marks: 4, title: 'Properties of trees',
        idea: 'Flexible, readable, and easily upset by small changes in the data.',
        spot: ['"which statements about decision trees are true"'],
        formulas: [{ tex: R`\text{best question}=\arg\max_q\text{IG}(q)`, pin: 'Best question' }],
        keys: [['$q$', 'a candidate question'], ['IG', 'information gain']],
        ex: { lines: [R`Question A gains $0.05$, question B gains $0.31$`, R`The tree is greedy: it takes the larger gain now`], ans: R`Pick B` },
        table: { head: ['Property', 'True?'], rows: [['maximum depth too low: underfits', 'yes'], ['maximum depth too high: overfits', 'yes'], ['sensitive to small changes in the data', 'yes'], ['handles numerical and categorical features', 'yes'], ['boundaries can be slanted lines', 'no: axis-parallel']] },
        trick: 'Judge each statement on its own.',
        trap: 'Swapping underfit and overfit for depth.' }
    ]
  };
})();

/* ---- Legacy: logistic, softmax, SVM ---- */
(function () {
  const R = String.raw;

  const MARGIN = '<svg viewBox="0 0 320 160" role="img" aria-label="Three parallel lines at scores minus 1, 0 and plus 1; the hard margin has no points between the outer lines">'
    + '<path d="M110 18V128M210 18V128" class="s-line" stroke-dasharray="5 4"/><path d="M160 18V128" class="s-c1"/>'
    + [[52, 48], [80, 96], [110, 70]].map(function (p) { return '<circle cx="' + p[0] + '" cy="' + p[1] + '" r="6" class="s-p0"/>'; }).join('')
    + [[210, 52], [244, 92], [272, 44]].map(function (p) { return '<circle cx="' + p[0] + '" cy="' + p[1] + '" r="6" class="s-p1"/>'; }).join('')
    + '<text x="108" y="144" text-anchor="middle">−1</text><text x="160" y="144" text-anchor="middle" class="s-b">0</text><text x="210" y="144" text-anchor="middle">+1</text>'
    + '<text x="160" y="157" text-anchor="middle" class="s-mut">score wᵀx + b; margin = 2 / ‖w‖</text><text x="60" y="26" class="s-t0">label −1</text><text x="260" y="26" text-anchor="middle" class="s-t1">label +1</text></svg>';

  const SLACK = '<svg viewBox="0 0 320 160" role="img" aria-label="Three positive points at scores 1, 0 and minus 1 have slack 0, 1 and 2">'
    + '<path d="M80 18V128M240 18V128" class="s-line" stroke-dasharray="5 4"/><path d="M160 18V128" class="s-c1"/>'
    + '<circle cx="240" cy="40" r="6" class="s-p1"/><circle cx="160" cy="72" r="6" class="s-p1"/><circle cx="80" cy="104" r="6" class="s-p1"/>'
    + '<path d="M166 72H238M86 104H238" class="s-c0"/>'
    + '<text x="250" y="44">ξ = 0</text><text x="200" y="66" text-anchor="middle" class="s-t0">ξ = 1</text><text x="120" y="98" text-anchor="middle" class="s-t0">ξ = 2</text>'
    + '<text x="80" y="144" text-anchor="middle">−1</text><text x="160" y="144" text-anchor="middle" class="s-b">0</text><text x="240" y="144" text-anchor="middle">+1</text>'
    + '<text x="160" y="157" text-anchor="middle" class="s-mut">score of three points labelled +1</text></svg>';

  window.CHEATDATA.legacy = {
    lookup: [
      ['"linearly separable", "points $u,-u,2u$"', 'sign of $w^Tx$ must match every label', 'lg-sep'],
      ['"logistic regression loss / update / threshold"', '$p=\\sigma(w^Tx)$', 'lg-logi'],
      ['"softmax", "dimension of $W$", "probability vector"', 'features $\\times$ classes; sums to 1', 'lg-soft'],
      ['"slack $\\xi$", "soft-margin accuracy", "XOR"', '$\\max(0,1-y(w^Tx+b))$', 'lg-slack'],
      ['"hard-margin SVM", "constraints"', '$y_i(w^Tx_i+b)\\ge1$', 'lg-hard']
    ],
    cards: [
      { id: 'lg-sep', concept: 'sep', marks: 15, title: 'Linear separability',
        idea: 'Separable means one straight cut puts every label on its own side.',
        spot: ['"which datasets are linearly separable"', '"$\\{(u,1),(-u,0),\\dots\\}$: which $w$ works"', '"order the values $w^Tx_i$"'],
        formulas: [{ tex: R`\hat y\ \text{is set by the sign of}\ w^Tx` }],
        keys: [['$w$', 'normal to the boundary, pointing to the positive side'], ['$w^Tx$', 'proportional to the signed distance'], ['$u$', 'a fixed non-zero vector']],
        ex: { lines: [R`$w=(1,1)$; points $(1,2)$, $(1,-1)$, $(-2,1)$`, R`Add the two coordinates`], ans: R`Scores $3,\ 0,\ -1$: positive side, on the line, negative side` },
        table: { head: ['Data picture', 'Separable by a line?'], rows: [['two groups with a gap', 'yes'], ['one class surrounds the other', 'no'], ['crossing diagonals (XOR)', 'no'], ['$+u$ labelled 1, $-u$ labelled 0', 'yes, if $w^Tu>0$']] },
        trick: 'A positive multiple of $u$ never changes the side, so sizes like $2u$ or $4u$ do not matter.',
        trap: 'Ordering scores by one coordinate instead of distance along $w$.' },

      { id: 'lg-logi', concept: 'logi', marks: 14, title: 'Logistic regression',
        idea: 'Take the linear score and squash it into a probability.',
        spot: ['"loss of the model on the dataset"', '"weight update rule"', '"what should the threshold be"', '"which feature vector gives a circle"'],
        formulas: [{ tex: R`p=\sigma(w^Tx)=\frac1{1+e^{-w^Tx}}`, pin: 'Logistic model' }, { tex: R`\ell_i=-y_i\log p_i-(1{-}y_i)\log(1{-}p_i)`, pin: 'Cross-entropy' }, { tex: R`w\leftarrow w-\alpha X^T(\sigma(Xw)-y)`, pin: 'Logistic update' }],
        keys: [['$p_i$', '$P(y=1\\mid x_i)$'], ['$\\ell_i$', 'loss of point $i$; add them up'], ['$\\alpha$', 'learning rate'], ['$X$', 'here $n\\times m$: one row per point'], ['$y$', 'labels 0 or 1']],
        ex: { lines: [R`$w=(1,-1)$, $x=(2,1)$, so $w^Tx=1$`, R`$p=1/(1+e^{-1})$, then the loss for each label`], ans: R`$p\approx0.731$; loss $0.313$ if $y=1$, $1.313$ if $y=0$` },
        table: { head: ['Need', 'Do'], rows: [['miss fewer positives', 'lower the threshold'], ['fewer false alarms', 'raise the threshold'], ['circular boundary', 'features $1,x_1,x_2,x_1^2,x_2^2$']] },
        trick: 'Same accuracy can still mean different loss: confident and correct costs less.',
        trap: 'Dropping the sigmoid from the update. That is linear regression.' },

      { id: 'lg-slack', concept: 'sm', marks: 9, title: 'Soft margin: slack and accuracy',
        idea: 'Slack is how far a point falls short of being safely on its own side.',
        spot: ['"what is the value of $\\xi_i$"', '"accuracy of this SVM on 10 samples"', '"possible accuracies on these four points"'],
        formulas: [{ tex: R`\xi_i=\max\big(0,\ 1-y_i(w^Tx_i+b)\big)`, pin: 'Slack' }],
        keys: [['$\\xi_i$', 'slack of point $i$'], ['$y_i$', 'label $+1$ or $-1$'], ['$b$', 'bias'], ['$w^Tx_i+b$', 'score of point $i$']],
        ex: { lines: [R`Three points labelled $+1$ with scores $1$, $0$, $-1$`, R`$1$ minus each score, never below $0$`], ans: R`$\xi=0,\ 1,\ 2$` },
        svg: SLACK,
        table: { head: ['Quantity', 'Rule'], rows: [['accuracy', 'share of points with $y_i(w^Tx_i+b)>0$'], ['a line on XOR', '$0.25$, $0.5$ or $0.75$; never $0$ or $1$']] },
        trick: 'Use the score, not a distance read from the picture.',
        trap: 'Forgetting the bias when scoring.' },

      { id: 'lg-soft', concept: 'soft', marks: 7, title: 'Softmax regression',
        idea: 'One score per class, turned into shares that add to one.',
        spot: ['"could be the output probabilities"', '"dimension of the weight matrix"', '"what does the 3rd column represent"'],
        formulas: [{ tex: R`P(y=c\mid x)=\frac{e^{w_c^Tx}}{\sum_je^{w_j^Tx}}`, pin: 'Softmax' }],
        keys: [['$c,\\,j$', 'class indices'], ['$w_c$', 'weight vector of class $c$: column $c$ of $W$'], ['$W$', 'features $\\times$ classes']],
        ex: { lines: [R`Class scores $(2,1,0)$`, R`Exponentiate, then divide by the total`], ans: R`$\approx(0.665,\,0.245,\,0.090)$` },
        table: { head: ['', 'Logistic', 'Softmax', 'SVM'], rows: [['classes', '2', '$K$', '2'], ['output', 'probability', '$K$ probabilities', 'signed score'], ['weights', '$d$', '$d\\times K$', '$d$ and $b$']] },
        trick: 'A valid output has entries between 0 and 1 <em>and</em> sums to exactly 1.',
        trap: 'Mixing up rows (features) with columns (classes).' },

      { id: 'lg-hard', concept: 'hm', marks: 4, title: 'Hard-margin SVM',
        idea: 'Of all separating lines, take the one with the widest empty street.',
        spot: ['"which boundary would a hard-margin SVM learn"', '"constraints of the optimisation problem"'],
        formulas: [{ tex: R`\min\tfrac12\|w\|^2\ \ \text{s.t.}\ \ y_i(w^Tx_i+b)\ge1`, pin: 'Hard-margin SVM' }, { tex: R`\text{margin}=2/\|w\|`, pin: 'Margin width [ADDED]' }],
        keys: [['$w,b$', 'boundary $w^Tx+b=0$'], ['$y_i$', 'label $+1$ or $-1$'], ['margin', 'width between scores $-1$ and $+1$']],
        ex: { lines: [R`One feature: closest $-$ at $x=1$, closest $+$ at $x=3$`, R`$w+b=-1$ and $3w+b=1$`], ans: R`$w=1$, $b=-2$, boundary $x=2$, margin $2$` },
        svg: MARGIN,
        trick: 'The boundary sits halfway between the closest opposite points.',
        trap: 'Dropping $y_i$ from the constraint.' }
    ]
  };
})();

/* ---- Cross-validation and model comparison ---- */
(function () {
  const R = String.raw;

  const FOLDS = '<svg viewBox="0 0 320 150" role="img" aria-label="Four folds: each round holds out a different block for validation and trains on the other three">'
    + [0, 1, 2, 3].map(function (r) {
      return '<text x="52" y="' + (27 + r * 28) + '" text-anchor="end">round ' + (r + 1) + '</text>' + [0, 1, 2, 3].map(function (b) { return '<rect x="' + (62 + b * 62) + '" y="' + (12 + r * 28) + '" width="58" height="22" rx="4" class="' + (b === r ? 's-hot' : 's-box') + '"/>'; }).join('');
    }).join('')
    + '<text x="160" y="140" text-anchor="middle" class="s-mut">yellow = validation, blue = training</text></svg>';

  window.CHEATDATA['cross-validation'] = {
    lookup: [
      ['"select all true", "match models to geometry"', 'boundary shapes and lazy vs eager', 'cv-compare'],
      ['"leave one out", "left-out point", "$w_1$ when sample 3 is held out"', 'refit without it, then predict it', 'cv-loo'],
      ['"which setting / $\\lambda$", "how many models", "training set size"', 'lowest validation error; $k$ per setting', 'cv-pick'],
      ['"guaranteed zero training error"', 'only models that can memorise', 'cv-zero']
    ],
    cards: [
      { id: 'cv-compare', concept: 'compare', marks: 15, title: 'Compare the models',
        idea: 'Know the shape each model can draw and when it does its work.',
        spot: ['"select all true statements" on trees and k-NN', '"many-to-one matching" of geometric properties'],
        formulas: [{ tex: R`\text{lazy: stores data, no training}` }],
        keys: [['lazy', 'works at prediction time'], ['hyperparameter', 'chosen by validation, not learned from the training loss']],
        ex: { lines: [R`1 tree, 2 Gaussian NB, 3 ridge, 4 $1$-NN`, R`A axis-aligned, B linear, C curved`], ans: R`$1\to A,\ \ 3\to B,\ \ \{2,4\}\to C$` },
        table: { head: ['Model', 'Boundary or fit', 'Lazy?'], rows: [['decision tree', 'axis-aligned boxes', 'no'], ['ridge, lasso', 'linear', 'no'], ['Gaussian NB', 'curved (linear only if variances are shared)', 'no'], ['k-NN', 'curved, follows the data', 'yes']] },
        trick: 'Shallow tree underfits, deep tree overfits. Tree depth is chosen by cross-validation.',
        trap: 'Reading past a "not", or mixing up underfit and overfit.' },

      { id: 'cv-loo', concept: 'loolr', marks: 12, title: 'Leave-one-out with a line',
        idea: 'Hide one point, fit on the rest, then see how wrong you are on the hidden one.',
        spot: ['"LOOCV with $y=w_0+w_1x$"', '"value of $w_1$ when the 3rd sample is validation"', '"predicted value for the left-out point"'],
        formulas: [{ tex: R`w_1=S_{xy}/S_{xx},\quad w_0=\bar y-w_1\bar x`, pin: 'Simple line' }, { tex: R`n\ \text{models, each on }n-1\ \text{points}`, pin: 'LOOCV' }],
        keys: [['$S_{xy}$', '$\\sum(x-\\bar x)(y-\\bar y)$'], ['$S_{xx}$', '$\\sum(x-\\bar x)^2$'], ['$\\bar x,\\bar y$', 'means of the points kept']],
        ex: { lines: [R`Points $(1,2),(2,3),(3,5),(4,4)$. Hold out $(3,5)$`, R`Fit on the other three: $w_1=9/14$, $w_0=1.5$`], ans: R`Prediction at $3$ is $\approx3.43$; squared error $\approx2.47$` },
        table: { head: ['Question asks', 'Answer with'], rows: [['prediction for the left-out point', 'the model\'s value, not the true label'], ['$\\|w\\|^2$', '$w_0^2+w_1^2$']] },
        trick: 'Recompute both means without the hidden point before anything else.',
        trap: 'Leaving the held-out point in the fit.' },

      { id: 'cv-pick', concept: ['tune', 'cvproc'], marks: 9, title: 'Pick a setting and count the work',
        idea: 'Training error says how well you memorised. Validation error says how well you will do.',
        spot: ['"which hyperparameter setting would you choose"', '"how many models have to be trained"', '"data points in each training set"'],
        formulas: [{ tex: R`\lambda^*=\arg\min_\lambda\ \text{validation error}`, pin: 'Validation rule' }, { tex: R`\text{train size}=n\,\tfrac{k-1}{k}`, pin: 'k-fold counts' }, { tex: R`\text{models}=\text{settings}\times k`, pin: 'Total models in a grid search [ADDED]' }],
        keys: [['$k$', 'number of folds'], ['$n$', 'number of data points'], ['settings', 'hyperparameter values tried']],
        ex: { lines: [R`$n=600$, $5$ folds, $6$ values of $\lambda$`, R`Each model trains on four fifths`], ans: R`$30$ models, each on $480$ points` },
        svg: FOLDS,
        table: { head: ['$\\lambda$', 'Training error', 'Validation error'], rows: [['$0.001$', '$1.2$ (lowest)', '$8.4$'], ['$1$', '$2.6$', '$3.1$ (pick)'], ['$100$', '$9.0$', '$9.7$']] },
        trick: 'For one setting you train exactly $k$ models.',
        trap: 'Choosing the lowest training error, or answering with the validation fold size.' },

      { id: 'cv-zero', concept: 'zero', marks: 6, title: 'Guaranteed zero training error',
        idea: 'Only a model able to memorise every label is certain to make no training mistakes.',
        spot: ['"guaranteed to achieve a training error of zero"', '"certainly capable of zero training error"'],
        formulas: [{ tex: R`h(x_i)=y_i\ \ \text{for all }i` }],
        keys: [['$h$', 'the classifier or regressor'], ['$x_i$', 'distinct training inputs']],
        ex: { lines: [R`XOR: $(0,0),(1,1)$ are $+$; $(0,1),(1,0)$ are $-$`, R`No single line gets all four`], ans: R`A line gets at most $3/4$; a full tree gets $4/4$` },
        table: { head: ['Model', 'Zero training error certain?'], rows: [['look-up rule', 'yes'], ['fully grown tree', 'yes'], ['$1$-NN (point counts itself)', 'yes'], ['$5$-NN', 'no'], ['linear models', 'no']] },
        trick: 'Ask: can this model give every point its own private region?',
        trap: 'Ticking $5$-NN because "k-NN overfits".' }
    ]
  };
})();

/* ---- k-nearest neighbours ---- */
(function () {
  const R = String.raw;

  /* query at (160,80); the dashed circle holds exactly the three nearest points */
  const RING = '<svg viewBox="0 0 320 170" role="img" aria-label="A circle around the test point holds its three nearest neighbours: two labelled minus one and one labelled plus one, so the vote is minus one">'
    + '<circle cx="160" cy="80" r="60" class="s-line" stroke-dasharray="5 4"/>'
    + '<path d="M160 80L190 80M160 80L130 50M160 80L160 125" class="s-line"/>'
    + '<circle cx="190" cy="80" r="7" class="s-p1"/><circle cx="130" cy="50" r="7" class="s-p0"/><circle cx="160" cy="125" r="7" class="s-p0"/>'
    + '<circle cx="262" cy="42" r="7" class="s-p1"/><circle cx="52" cy="124" r="7" class="s-p1"/>'
    + '<rect x="154" y="74" width="12" height="12" class="s-hot"/><text x="160" y="68" text-anchor="middle" class="s-b">test</text>'
    + '<text x="201" y="84" class="s-t1">+1</text><text x="141" y="46" class="s-t0">−1</text><text x="174" y="129" class="s-t0">−1</text>'
    + '<text x="160" y="164" text-anchor="middle" class="s-mut">k = 3: two votes beat one, so predict −1</text></svg>';

  window.CHEATDATA.knn = {
    lookup: [
      ['"predicted label with $k=3$", "3-NN regressor"', 'distances, sort, vote or average', 'kn-predict'],
      ['"smoother", "outliers", "minimum misclassifications"', 'larger $k$ is smoother', 'kn-k'],
      ['"how many distances", "statements about k-NN"', '$n$ per test point', 'kn-cost'],
      ['"LOOCV error of 3-NN"', 'leave out, vote, count wrong, divide by $n$', 'kn-loo']
    ],
    cards: [
      { id: 'kn-predict', concept: ['algo', 'reg'], marks: 15, title: 'Predict with the neighbours',
        idea: 'Ask the closest points what they are: take a vote for classes, an average for numbers.',
        spot: ['"what would be the predicted label"', '"perform a 3-NN regressor"', '"a new point is added: when is the prediction unchanged"'],
        formulas: [{ tex: R`d^2(a,b)=\textstyle\sum_j(a_j-b_j)^2`, pin: 'Squared distance (ranking) [ADDED]' }, { tex: R`d_1(a,b)=\textstyle\sum_j|a_j-b_j|`, pin: 'Manhattan distance' }, { tex: R`\hat y=\tfrac1k\textstyle\sum_{i\in N_k}y_i`, pin: 'k-NN regression' }],
        keys: [['$a,b$', 'two points'], ['$j$', 'runs over features'], ['$N_k$', 'the $k$ nearest training points'], ['$y_i$', 'their labels or values']],
        ex: { lines: [R`Test $(1,0)$; points $(1,1),(2,0),(0,3),(3,3)$ with values $2,4,9,1$`, R`$d^2=1,1,10,13$: the three nearest have values $2,4,9$`], ans: R`3-NN regression: $\hat y=5$` },
        svg: RING,
        table: { head: ['Situation', 'Rule'], rows: [['tie that cannot change the winner', 'ignore it'], ['tie across the cut after the nearest $k$', 'follow the question\'s tie rule'], ['added point must not change the vote', 'keep it outside the $k$ nearest, or give it the winning label']] },
        trick: 'Compare squared distances. No square roots needed to rank.',
        trap: 'Taking the first $k$ points listed, or comparing only one coordinate.' },

      { id: 'kn-k', concept: 'kfit', marks: 10, title: 'Choosing $k$',
        idea: 'A small $k$ listens to one loud neighbour; a large $k$ listens to the whole street.',
        spot: ['"boundary becomes smoother with ... $k$"', '"minimum number of misclassifications on the training set"'],
        formulas: [{ tex: R`k\uparrow\ \Rightarrow\ \text{smoother boundary}` }, { tex: R`1\text{-NN training error}=0` }],
        keys: [['$k$', 'number of neighbours that vote'], ['$n$', 'number of training points']],
        ex: { lines: [R`$100$ points in two tight, well separated clusters of $50$`, R`$k=3$, each point may be its own neighbour`], ans: R`Minimum training mistakes: $0$` },
        table: { head: ['', 'Small $k$', 'Large $k$'], rows: [['boundary', 'jagged', 'smooth'], ['outliers', 'sensitive', 'ignored'], ['risk', 'overfit', 'underfit']] },
        trick: 'At $k=n$ every test point gets the overall majority.',
        trap: 'Mixing up smooth with flexible.' },

      { id: 'kn-cost', concept: 'props', marks: 8, title: 'Cost and properties',
        idea: 'No training at all, and all the work at prediction time.',
        spot: ['"how many distances must be computed"', '"which statements about KNN are correct"'],
        formulas: [{ tex: R`\text{distances per test point}=n`, pin: 'Distances per prediction' }, { tex: R`\text{cost}\approx n\cdot d`, pin: 'Cost per prediction [ADDED]' }],
        keys: [['$n$', 'training points'], ['$d$', 'features']],
        ex: { lines: [R`$100$ training points, $k=10$`, R`Every training point must be measured`], ans: R`$100$ distances, not $10$` },
        table: { head: ['Statement', 'True?'], rows: [['the distance metric can change the prediction', 'yes'], ['prediction cost grows with $n$', 'yes'], ['training data needed at prediction time', 'yes'], ['$k$ is the number of features', 'no']] },
        trick: '$k$ changes who votes, never how many distances you compute.',
        trap: 'Answering $k$ when asked for the number of distances.' },

      { id: 'kn-loo', concept: 'loo', marks: 5, title: 'LOOCV with k-NN',
        idea: 'Each point is predicted by the others, never by itself.',
        spot: ['"compute the leave-one-out error of 3-NN"', '"can changing labels reduce this error"'],
        formulas: [{ tex: R`\text{LOOCV error}=\frac{\#\text{wrong}}{n}`, pin: 'LOOCV error' }],
        keys: [['#wrong', 'left-out points predicted incorrectly'], ['$n$', 'number of points']],
        ex: { lines: [R`On a line: $x=1,2,3,6,7$ labelled $+,+,-,-,-$; $3$-NN`, R`Predictions for $x=1,2,3,6,7$: $-,-,+,-,-$`], ans: R`$3$ wrong, error $=0.6$` },
        table: { head: ['Error type', 'May the point vote for itself?'], rows: [['training error', 'yes'], ['leave-one-out', 'no']] },
        trick: 'To show an error can be reduced, one good label change is enough.',
        trap: 'Letting the left-out point vote for itself.' }
    ]
  };
})();

/* ---- Kernel regression ---- */
(function () {
  const R = String.raw;

  /* points on a bowl: a straight line cannot follow them, a degree-2 kernel can */
  const CURVE = '<svg viewBox="0 0 320 160" role="img" aria-label="Points lying on a parabola: a straight line misses them while a degree two kernel fit passes through them">'
    + '<path d="M20 132H300" class="s-axis"/><path d="M50 77H270" class="s-c0"/><path d="M50 22Q160 242 270 22" class="s-c1"/>'
    + [[50, 22], [105, 104.5], [160, 132], [215, 104.5], [270, 22]].map(function (p) { return '<circle cx="' + p[0] + '" cy="' + p[1] + '" r="6" class="s-p1"/>'; }).join('')
    + '<text x="160" y="70" text-anchor="middle" class="s-t0">straight line</text><text x="160" y="40" text-anchor="middle" class="s-t1">degree-2 kernel fit</text>'
    + '<text x="160" y="152" text-anchor="middle" class="s-mut">same data, two models</text></svg>';

  window.CHEATDATA['kernel-regression'] = {
    lookup: [
      ['"prediction for the test point", "$w^*=\\phi(X)\\alpha$"', '$\\sum\\alpha_i\\,k(x_i,x)$', 'kr-pred'],
      ['"compute $K$", "find $\\alpha$ from $y$"', '$K_{ij}=k(x_i,x_j)$, then $K\\alpha=y$', 'kr-mat'],
      ['"what role does the kernel play", "solution $w^*=X\\alpha$"', 'similarity in a lifted space', 'kr-idea'],
      ['"parametric or not", "cost", "true about $K$"', 'non-parametric; $K$ is $n\\times n$ and PSD', 'kr-prop']
    ],
    cards: [
      { id: 'kr-pred', concept: 'kpred', marks: 14.5, title: 'Compute a kernel prediction',
        idea: 'Every training point votes with its coefficient, weighted by how similar it is to the test point.',
        spot: ['"prediction for the data point"', '"$w^*=\\phi(X)[\\dots]^T$"', '"polynomial kernel of degree two"'],
        formulas: [{ tex: R`\hat y(x)=\sum_{i=1}^n\alpha_i\,k(x_i,x)`, pin: 'Prediction' }, { tex: R`k(x,x')=(x^Tx'+c)^p`, pin: 'Polynomial kernel' }, { tex: R`\hat y(0)=c^p\sum_i\alpha_i`, pin: 'Zero test vector [ADDED]' }],
        keys: [['$\\alpha_i$', 'coefficient of training point $i$'], ['$x_i$', 'training point $i$'], ['$c,\\,p$', 'kernel shift and degree']],
        ex: { lines: [R`$x_1=(1,0)$, $x_2=(0,2)$, $\alpha=(2,1)$, $k=(x^Tx'+1)^2$, test $(1,1)$`, R`$k_1=(1+1)^2=4$, $k_2=(2+1)^2=9$`], ans: R`$\hat y=2(4)+1(9)=17$` },
        table: { head: ['Step', 'Do'], rows: [['1', 'dot product with each training point'], ['2', 'add $c$, raise to the power $p$'], ['3', 'multiply by $\\alpha_i$'], ['4', 'add them up']] },
        trick: 'If every dot product is $0$, every kernel value is $c^p$.',
        trap: 'Using the labels $y_i$ where the coefficients $\\alpha_i$ belong.' },

      { id: 'kr-mat', concept: 'kmat', marks: 7, title: 'Kernel matrix and $\\alpha$',
        idea: 'A table of how similar each pair of training points is. Solving it gives the votes.',
        spot: ['"compute $K$"', '"prediction" when only $X$ and $y$ are given'],
        formulas: [{ tex: R`K_{ij}=k(x_i,x_j)`, pin: 'Kernel matrix' }, { tex: R`\alpha=K^{-1}y`, pin: 'Weights' }],
        keys: [['$K$', '$n\\times n$ matrix'], ['$y$', 'labels'], ['$\\alpha$', 'one coefficient per point']],
        ex: { lines: [R`$x_1=(1,0)$, $x_2=(0,1)$, $k=(x^Tx'+1)^2$, $y=(6,9)$`, R`$K=\begin{bmatrix}4&1\\1&4\end{bmatrix}$; solve $K\alpha=y$`], ans: R`$\alpha=(1,\,2)$` },
        trick: 'Columns of $X$ are the points, and $K$ is symmetric: fill one half and copy.',
        trap: 'Treating the rows of $X$ as points, which gives the wrong size of $K$.' },

      { id: 'kr-idea', concept: 'kdef', marks: 5, title: 'The kernel idea',
        idea: 'Fit a straight model in a richer space, without ever building that space.',
        spot: ['"what role does $K(x,x\')$ play"', '"the solution is written as $w^*=X\\alpha$"'],
        formulas: [{ tex: R`k(x,x')=\phi(x)^T\phi(x')`, pin: 'Kernel' }, { tex: R`\dim\phi=\binom{d+p}{p}`, pin: 'Lifted dimension [ADDED]' }],
        keys: [['$\\phi$', 'map into the lifted space'], ['$d$', 'original number of features'], ['$p$', 'polynomial degree']],
        ex: { lines: [R`$d=2$ features, degree $p=2$`, R`$\binom{4}{2}$ lifted features`], ans: R`$6$ dimensions` },
        svg: CURVE,
        trick: 'Kernel = similarity in a transformed space, so the fit can curve.',
        trap: 'Dropping $\\alpha_i$, which would give every training point the same say.' },

      { id: 'kr-prop', concept: 'kprop', marks: 4, title: 'Properties and cost',
        idea: 'The training data itself is the model, so it grows with the data.',
        spot: ['"check all that is true about kernel regression"'],
        formulas: [{ tex: R`K\alpha=y\ \Rightarrow\ \hat y(x_j)=y_j`, pin: 'Training error [ADDED]' }],
        keys: [['$x_j,y_j$', 'a training point and its label'], ['PSD', 'positive semi-definite']],
        ex: { lines: [R`$n=1000$ points with $d=10$ features`, R`Linear regression solves a $10\times10$ system`], ans: R`Kernel regression: $1000\times1000$` },
        table: { head: ['', 'Linear regression', 'Kernel regression'], rows: [['type', 'parametric', 'non-parametric'], ['stored', '$d$ weights', '$n$ coefficients and the data'], ['matrix solved', '$d\\times d$', '$n\\times n$'], ['$K$', 'not used', 'symmetric, PSD']] },
        trick: 'If $K$ is invertible, the training labels are reproduced exactly.',
        trap: 'Calling it parametric because it has $\\alpha$.' }
    ]
  };
})();
