/* Cheat sheet for MLT End term, written by hand. Only the topics listed here have cards; the others show whatever the emitter
   collected from solved questions.
   Topic: lookup[[what the question shows, what to do, "", card id]], cards[].
   Card: id, concept[] (concept ids in toc.js; each concept of a topic is on exactly one of its cards), title, idea, spot[],
         keys[[term, meaning]], tables[{title, head[], rows[][]}], trick, trap.
   The short formulas for Panic mode are separate: remember.formulas in tools/banks/mlt-et/site.json. Keep the two in step.
   Checked by tools/banks/tests/cheat.test.js. */
(function () {
  var A = window.APP, R = String.raw;
  A.cheat = A.cheat || {};

  A.cheat["et-linear-classifiers"] = {
    lookup: [
      [R`"At most how many mistakes?" with a margin and a bound on $\|x_i\|$`, R`$R^2/\gamma^2$, with $\|x_i\| \le R$, $\|w\| = 1$ and $y_i w^\top x_i \ge \gamma$.`, "", "mistake-bound"],
      [R`Every $x_i$ multiplied by a constant $c > 0$`, R`Same separability, same bound ($R$ and $\gamma$ both scale), same boundary when started from $w = 0$.`, "", "mistake-bound"],
      [R`"What are $w^{t+1}$ and $w^{t+2}$?"`, R`Score each point with the newest $w$. Add $y_i x_i$ only if the predicted sign is wrong.`, "", "perceptron-update"],
      [R`"Will the perceptron converge?"`, "Only if some line separates the two classes. Look for the same direction carrying alternating labels.", "", "separable"],
      [R`A probability threshold $\tau$ instead of 0.5`, R`Predict 1 when $w^\top x \ge \ln\dfrac{\tau}{1-\tau}$.`, "", "sigmoid"],
      [R`"Compute the cross-entropy loss"`, R`Score, then sigmoid, then $-\log$ of the probability given to the true label. Check the base of the log.`, "", "cross-entropy"],
      ["Missing a positive is very costly (spam, disease)", "Lower the threshold: more points are predicted positive.", "", "sigmoid"],
      ["Which loss can gradient descent use?", "One that changes smoothly with $w$ almost everywhere: squared, hinge, logistic, perceptron. Not anything built on a sign.", "", "losses"]
    ],
    cards: [
      {
        id: "perceptron-update", concept: ["perceptron-weight-updates-convergence-simulation"], title: "Run the perceptron by hand",
        idea: R`Predict $+1$ when $w^\top x \ge 0$, else $-1$. On a mistake, $w \leftarrow w + y x$. On a correct point, nothing changes.`,
        keys: [["Mistake on a positive", R`add $x$`], ["Mistake on a negative", R`subtract $x$`], ["Stop", "after one full pass with no mistake"]],
        trick: R`$w$ is always a whole-number combination of the data points when it starts at 0 with step 1.`,
        trap: R`A score of exactly 0 predicts $+1$, so a negative point with score 0 **is** a mistake. While $w = 0$, every negative point is a mistake.`,
        tone: 1,
        spot: [R`A starting $w$, points one at a time`, R`"What is $w^{t+1}$?"`],
        formula: R`\htmlClass{nh-i1}{w^{t+1}} = \htmlClass{nh-i1}{w^{t}} + \htmlClass{nh-i5}{y_i}\,\htmlClass{nh-i2}{x_i}`,
        parts: [[R`$w$`, R`The weight vector. It changes only on a mistake.`, 1], [R`$y_i$`, R`The true label, $+1$ or $-1$: it says which way to move.`, 5], [R`$x_i$`, R`The point that was predicted wrongly.`, 2]],
        tiny: { ask: R`$w = (0, 0)$ and the point $x = (1, 2)$ has label $-1$. What is the new $w$?`, answer: R`Score 0 predicts $+1$, a mistake. So $w = (0,0) - (1,2) = (-1, -2)$.` },
        drill: ["640653608756", "640653608757", "640653701279", "6406531045135", "6406531250797", "6406531415077"]
      },
      {
        id: "mistake-bound", concept: ["perceptron-mistake-bound-theoretical-properties"], title: "Mistake bound and what the perceptron promises",
        idea: R`If a unit vector separates the data with margin $\gamma > 0$ and every $\|x_i\| \le R$, the perceptron started at 0 makes at most $R^2/\gamma^2$ mistakes. For example $R = 2$, $\gamma = 0.5$ gives 16.`,
        keys: [
          ["Promised", "it stops, with some separating line"], ["Not promised", "the widest margin, or any particular separator"],
          ["Depends on", "the starting vector and the order of the points"], ["Number of points or features", "does not appear in the bound"]
        ],
        trap: R`The bound needs $\|w\| = 1$. If the separator given is not unit length, divide the margin by its length first.`,
        tone: 2,
        spot: [R`"At most how many mistakes?"`, R`A margin $\gamma$ and a bound on $\|x_i\|$`],
        formula: R`\htmlClass{nh-i1}{M} \le \frac{\htmlClass{nh-i2}{R^2}}{\htmlClass{nh-i3}{\gamma^2}}`,
        parts: [[R`$M$`, R`Number of mistakes the perceptron can make.`, 1], [R`$R$`, R`Length of the longest data point.`, 2], [R`$\gamma$`, R`Margin of a separator whose length is 1.`, 3]],
        tiny: { ask: R`$R = 2$ and $\gamma = 0.5$. How many mistakes at most?`, answer: R`$2^2 / 0.5^2 = 4 / 0.25 = 16$.` },
        drill: ["640653816200", "640653902563", "640653902569", "6406531415085", "6406531862050", "6406532128324"],
        trick: R`The number of points and the number of features never enter the bound.`
      },
      {
        id: "sigmoid", concept: ["sigmoid-function-probabilities-decision"], title: "Sigmoid, probabilities and thresholds",
        idea: R`$P(y = 1 \mid x) = \sigma(w^\top x) = \dfrac{1}{1 + e^{-w^\top x}}$. The boundary at threshold 0.5 is the hyperplane $w^\top x = 0$.`,
        keys: [[R`$\sigma(0)$`, "0.5"], [R`$\sigma(-z)$`, R`$1 - \sigma(z)$`], ["Shape", "strictly increasing; not convex everywhere"], [R`Score from probability $p$`, R`$\ln\dfrac{p}{1-p}$`]],
        tables: [{ title: "Threshold to score", head: [R`$\tau$`, R`predict 1 when $w^\top x \ge$`], rows: [["0.5", "0"], ["0.7", "0.847"], ["0.75", R`$\ln 3 \approx 1.10$`]] }],
        trap: R`$P = \dfrac{1}{1 + e^{2}}$ means the score is $-2$, not $+2$.`,
        tone: 3,
        spot: [R`"Probability of class 1"`, R`A threshold $\tau$ other than 0.5`],
        formula: R`\text{predict } 1 \iff \htmlClass{nh-i1}{w^\top x} \ge \ln\frac{\htmlClass{nh-i5}{\tau}}{1-\htmlClass{nh-i5}{\tau}}`,
        parts: [[R`$w^\top x$`, R`The score. The sigmoid turns it into a probability.`, 1], [R`$\tau$`, R`The probability you need before saying 1.`, 5]],
        tiny: { ask: R`Predict 1 only if $P \ge 0.8$. What score is needed?`, answer: R`$\ln(0.8/0.2) = \ln 4 \approx 1.39$.` },
        drill: ["640653701280", "640653816201", "640653902564", "6406531045136", "6406531250793", "6406531415088", "6406532128331"],
        trick: R`At $\tau = 0.5$ the cut is a score of 0.`
      },
      {
        id: "cross-entropy", concept: ["cross-entropy-loss-gradient-ascent-update-rule"], title: "Cross-entropy and the update rule",
        idea: R`Loss of one point: $-[y\log p + (1-y)\log(1-p)]$ with $p = \sigma(w^\top x)$. Gradient ascent on the log-likelihood: $w \leftarrow w + \eta \sum_i (y_i - p_i) x_i$.`,
        keys: [[R`$y - p$ near 0`, "a point already predicted well barely moves $w$"], [R`$y - p$ near $\pm 1$`, "a confident mistake moves $w$ the most"]],
        trap: R`Use the log the question writes. $\ln$ and $\log_{10}$ differ by a factor of about 2.303.`,
        tone: 4,
        spot: [R`"Compute the loss"`, R`Labels 0 or 1 and a predicted probability`],
        formula: R`\htmlClass{nh-i4}{L} = -[\,\htmlClass{nh-i5}{y}\log \htmlClass{nh-i2}{p} + (1-\htmlClass{nh-i5}{y})\log(1-\htmlClass{nh-i2}{p})\,]`,
        parts: [[R`$L$`, R`Loss of this one point.`, 4], [R`$y$`, R`True label, 0 or 1. It picks which term survives.`, 5], [R`$p$`, R`Predicted probability of 1, $\sigma(w^\top x)$.`, 2]],
        tiny: { ask: R`The label is 1 and $p = 0.8$. What is the loss in natural log?`, answer: R`$-\ln 0.8 \approx 0.223$.` },
        drill: ["6406531862047", "6406531862048"],
        trick: R`Only one term is ever alive: minus the log of the probability given to the true label.`
      },
      {
        id: "losses", concept: ["convex-surrogates-for-0-1-loss-evaluation"], title: "Surrogates for the 0-1 loss",
        idea: R`All are written in the margin $u = y\,w^\top x$ with $y \in \{+1, -1\}$. Negative $u$ means a mistake.`,
        tables: [{
          title: "Tell the curves apart", head: ["Loss", "Formula", "At $u = 0$", "For large $u$"],
          rows: [
            ["Squared", R`$(1-u)^2$`, "1", "rises again"],
            ["Hinge (SVM)", R`$\max(0, 1-u)$`, "1", "flat 0 from $u = 1$"],
            ["Logistic", R`$\ln(1+e^{-u})$`, R`$\ln 2$`, "approaches 0, never reaches it"],
            ["Perceptron", R`$\max(0, -u)$`, "0", "flat 0 from $u = 0$"]
          ]
        }],
        trick: R`Logistic (with $\ln$) and hinge cross at $u = \ln(e-1)$.`,
        trap: "0-1 loss counts mistakes. It is flat almost everywhere, so its gradient gives no direction.",
        tone: 5,
        spot: [R`"Which loss is this curve?"`, R`The margin $u = y\,w^\top x$`],
        formula: R`\htmlClass{nh-i1}{\ell_{\text{hinge}}} = \max(0,\; 1-\htmlClass{nh-i2}{u})`,
        parts: [[R`$\ell_{\text{hinge}}$`, R`The SVM loss: zero once a point is safely right.`, 1], [R`$u$`, R`Margin of the point: positive means correct.`, 2]],
        tiny: { ask: R`At $u = 0.5$, what are the hinge, squared and perceptron losses?`, answer: R`Hinge $0.5$, squared $(1-0.5)^2 = 0.25$, perceptron $\max(0,-0.5) = 0$.` },
        drill: ["640653608762", "640653701287", "640653902580", "640653902581", "640653902582", "640653902583", "640653902584"]
      },
      {
        id: "separable", concept: ["linear-separability-classifier-comparison"], title: "Which classifier can draw which boundary",
        idea: "Perceptron, logistic regression and a linear-kernel SVM all draw a straight boundary. On separable data all three can separate it, but usually not with the same line.",
        keys: [["Always linear", "perceptron, logistic regression, linear SVM"], ["Can bend", "k-NN, decision tree, RBF SVM, Gaussian Naive Bayes with unequal variances"]],
        trap: R`Points $u, 2u, 3u, 4u$ with labels $1, 0, 1, 0$ lie on one ray with alternating labels: no linear classifier fits them.`,
        tone: 2,
        spot: [R`Points on one line with mixed labels`, R`"Which model can fit this?"`],
        formula: R`\htmlClass{nh-i5}{y_i}\,\htmlClass{nh-i1}{w^\top x_i} > 0 \text{ for every } i`,
        parts: [[R`$y_i$`, R`Label, $+1$ or $-1$.`, 5], [R`$w^\top x_i$`, R`Score of the point. Its sign must match the label.`, 1]],
        tiny: { ask: R`Points 1, 2, 3 on a line have labels $+, -, +$. Is one threshold enough?`, answer: R`No. A straight cut changes the sign only once, and these labels change twice.` },
        drill: ["6406531862044", "6406532128322", "6406532128323"],
        trick: R`Walk along the line and count label changes: more than one rules out a linear cut.`
      }
    ]
  };

  A.cheat["et-svm"] = {
    lookup: [
      [R`$w$ given, "distance between the supporting hyperplanes"`, R`$2/\|w\|$. For $w = (3, 4)$ that is 0.4.`, "", "margin"],
      ["Distance from a point to the boundary", R`$|w^\top x| / \|w\|$ (add $b$ inside if there is one).`, "", "margin"],
      [R`"$\alpha_i^* = 0$, what is true?"`, R`The point is on the correct side, on or outside the margin: $y_i w^\top x_i \ge 1$, $\xi_i = 0$.`, "", "kkt"],
      [R`"$0 < \alpha_i^* < C$"`, R`The point is exactly on its margin: $y_i w^\top x_i = 1$, $\xi_i = 0$.`, "", "kkt"],
      [R`Margin values $y_i w^\top x_i$ given, $w$ not given`, R`Below 1 means $\alpha_i = C$, above 1 means $\alpha_i = 0$. Then $w = \sum_i \alpha_i y_i x_i$.`, "", "kkt"],
      [R`A picture with points, asking for $\xi_i$ or $\alpha_i$`, R`Count margin units from the point's own margin line. $\alpha_i$ cannot be read off a point that sits on the margin.`, "", "slack-picture"],
      [R`$\alpha$ values and a test point`, R`$w = \sum_i \alpha_i y_i x_i$, then take the sign of $w^\top x_{\text{test}}$.`, "", "support-vectors"],
      [R`$\max_{\alpha \ge 0} L(w', \alpha)$ at a given point`, R`Check the constraint first. Broken: $\infty$. Satisfied: the objective's value at $w'$.`, "", "lagrangian"]
    ],
    cards: [
      {
        id: "margin", concept: ["margin-width-perpendicular-distance-decision"], title: "Margin width and distances",
        idea: R`Boundary $w^\top x = 0$, margin hyperplanes $w^\top x = \pm 1$. Gap between them: $2/\|w\|$. Distance from boundary to one of them: $1/\|w\|$.`,
        keys: [["Hard margin", R`minimise $\tfrac{1}{2}\|w\|^2$ with $y_i w^\top x_i \ge 1$ for all $i$`], ["Wider margin", R`means smaller $\|w\|$`]],
        trick: "Two points of opposite classes that mirror each other through the origin: the boundary is their perpendicular bisector.",
        trap: R`Multiplying $w$ by a positive number keeps the same boundary, but only the scale with $y_i w^\top x_i = 1$ on the support vectors gives the right width.`,
        tone: 1,
        spot: [R`"Width between the two hyperplanes"`, R`"Distance from a point"`],
        formula: R`\htmlClass{nh-i1}{\text{width}} = \frac{2}{\htmlClass{nh-i2}{\|w\|}}`,
        parts: [[R`width`, R`Gap between the lines $w^\top x = +1$ and $-1$.`, 1], [R`$\|w\|$`, R`Length of the weight vector. Shorter means a wider gap.`, 2]],
        tiny: { ask: R`$w = (3, 4)$. What is the width?`, answer: R`$\|w\| = 5$, so the width is $2/5 = 0.4$.` },
        drill: ["640653701282", "640653701283", "640653816205", "640653902558", "640653902565", "6406531415083", "6406531862049", "6406532128336"]
      },
      {
        id: "kkt", concept: ["kkt-conditions-dual-variables-slack-variables"], title: "Soft margin, the dual and KKT",
        idea: R`Minimise $\tfrac{1}{2}\|w\|^2 + C\sum_i \xi_i$ with $y_i w^\top x_i \ge 1 - \xi_i$ and $\xi_i \ge 0$ ($2n$ constraints). At the optimum $\alpha_i + \beta_i = C$, $\alpha_i (1 - \xi_i - y_i w^\top x_i) = 0$ and $\beta_i \xi_i = 0$.`,
        tables: [{
          title: "Read it both ways", head: [R`$y_i w^\top x_i$`, R`$\alpha_i$`, R`$\xi_i$`],
          rows: [[R`$> 1$`, "0", "0"], [R`$= 1$`, R`anywhere in $[0, C]$`, "0"], [R`$< 1$`, "$C$", R`$1 - y_i w^\top x_i$`]]
        }],
        keys: [[R`$C = 0$`, R`$w = 0$, no support vectors`], [R`$C \to \infty$`, "the hard margin"], [R`Small $C$`, "wider margin, more points allowed inside it"]],
        trap: R`$\alpha_i = C$ does not mean misclassified: the point may be on or inside its margin and still correct ($\xi_i < 1$).`,
        tone: 2,
        spot: [R`$\alpha_i = 0$, $= C$ or between`, R`"Which statements are true at the optimum?"`],
        formula: R`\htmlClass{nh-i1}{\alpha_i} + \htmlClass{nh-i3}{\beta_i} = \htmlClass{nh-i4}{C}`,
        parts: [[R`$\alpha_i$`, R`How hard the point pushes on the margin rule.`, 1], [R`$\beta_i$`, R`Multiplier of $\xi_i \ge 0$. It is 0 once $\alpha_i = C$.`, 3], [R`$C$`, R`Price of one unit of slack. You choose it.`, 4]],
        tiny: { ask: R`A point has $y_i w^\top x_i = 0.6$. What are $\xi_i$ and $\alpha_i$?`, answer: R`$\xi_i = 0.4$, so $\beta_i = 0$ and $\alpha_i = C$.` },
        drill: ["640653608758", "640653608760", "640653701284", "640653816203", "640653816202", "640653902571", "6406531250789", "6406531415084"],
        trick: R`Read the margin first: above 1 gives 0, below 1 gives $C$, exactly 1 can be anything between.`
      },
      {
        id: "slack-picture", concept: ["graphical-evaluation-of-slack-variables-dual"], title: "Reading slack off a picture",
        idea: R`$\xi_i = \max(0, 1 - y_i w^\top x_i)$: how far the point is on the wrong side of **its own** margin line, in units where boundary to margin is 1.`,
        tables: [{
          head: ["Where the point is", R`$\xi_i$`, R`$\alpha_i$`],
          rows: [
            ["Beyond its margin line", "0", "0"], ["On its margin line", "0", R`not fixed, in $[0, C]$`], ["Inside the margin, correct side", R`between 0 and 1`, "$C$"],
            ["On the boundary", "1", "$C$"], ["Wrong side, before the other margin line", "between 1 and 2", "$C$"], ["On the other class's margin line", "2", "$C$"], ["Past that line", "more than 2", "$C$"]
          ]
        }],
        trap: R`Check the point's colour first. The same spot gives $\xi = 0$ for one class and $\xi > 2$ for the other.`,
        tone: 5,
        spot: [R`A picture with margin lines`, R`"What is $\xi_i$?"`],
        formula: R`\htmlClass{nh-i5}{\xi_i} = \max(0,\; 1-\htmlClass{nh-i2}{y_i}\,\htmlClass{nh-i1}{w^\top x_i})`,
        parts: [[R`$\xi_i$`, R`Slack: how far the point falls short of its margin line.`, 5], [R`$y_i$`, R`The class of the point, $+1$ or $-1$.`, 2], [R`$w^\top x_i$`, R`Its score.`, 1]],
        tiny: { ask: R`A negative point has score $+0.5$. What is its slack?`, answer: R`$y\,w^\top x = -0.5$, so $\xi = 1.5$: it is on the wrong side.` },
        drill: ["640653902573", "640653902574", "640653902576", "6406531045142", "6406531045143", "6406531045146", "6406532128327", "6406532128328"],
        trick: R`Slack above 1 means misclassified.`
      },
      {
        id: "support-vectors", concept: ["support-vectors-dual-prediction-loocv-bound"], title: "Support vectors, prediction and LOOCV",
        idea: R`$w^* = \sum_i \alpha_i^* y_i x_i$, so only points with $\alpha_i^* > 0$ matter. Removing every other point leaves the model unchanged.`,
        keys: [["Prediction", R`sign of $\sum_i \alpha_i^* y_i\, x_i^\top x$`], ["Leave-one-out error", R`at most (number of support vectors) divided by $n$`]],
        trap: R`$\alpha_i \ge 0$ holds for every point. A support vector needs $\alpha_i > 0$.`,
        tone: 3,
        spot: [R`$\alpha$ values and a test point`, R`Leave-one-out bound`],
        formula: R`\htmlClass{nh-i1}{w} = \sum_i \htmlClass{nh-i3}{\alpha_i}\,\htmlClass{nh-i2}{y_i}\,\htmlClass{nh-i4}{x_i}`,
        parts: [[R`$w$`, R`The weight vector, built from data points.`, 1], [R`$\alpha_i$`, R`Non-zero only for support vectors.`, 3], [R`$y_i$`, R`Label of that point.`, 2], [R`$x_i$`, R`The point itself.`, 4]],
        tiny: { ask: R`$x_1 = (1,1)$ with $+1$ and $x_2 = (-1,-1)$ with $-1$ both have $\alpha = 0.25$. What is $w$?`, answer: R`$0.25(1,1) + 0.25(1,1) = (0.5, 0.5)$.` },
        drill: ["640653902570", "6406531045139", "6406531250795", "6406531415078", "6406532128325"]
      },
      {
        id: "lagrangian", concept: ["maximization-of-lagrangian-function-at"], title: "The Lagrangian at a given point",
        idea: R`Write the problem as minimise $f(w)$ with $g(w) \le 0$; then $L(w, \alpha) = f(w) + \alpha g(w)$. Maximising over $\alpha \ge 0$ gives $f(w)$ when $g(w) \le 0$ and $\infty$ when $g(w) > 0$.`,
        trap: R`Turn a $\ge$ constraint round first: $x_1 - x_2 \ge 0$ is $g(x) = x_2 - x_1 \le 0$.`,
        tone: 4,
        spot: [R`$\max_{\alpha \ge 0} L(w', \alpha)$`, R`A numeric point $w'$`],
        formula: R`\htmlClass{nh-i1}{L} = \htmlClass{nh-i2}{f(w)} + \htmlClass{nh-i4}{\alpha}\,\htmlClass{nh-i5}{g(w)},\quad \htmlClass{nh-i5}{g(w)} \le 0`,
        parts: [[R`$L$`, R`The Lagrangian.`, 1], [R`$f(w)$`, R`What you wanted to minimise.`, 2], [R`$\alpha$`, R`Multiplier, never negative.`, 4], [R`$g(w)$`, R`The rule. Positive means it is broken.`, 5]],
        tiny: { ask: R`Minimise $x^2$ with $1 - x \le 0$. What is $\max_{\alpha \ge 0} L$ at $x = 0$ and at $x = 2$?`, answer: R`At 0 the rule is broken ($g = 1$), so $\infty$. At 2 it holds, so the value is $f(2) = 4$.` },
        drill: ["640653608759", "6406531045137"]
      }
    ]
  };

  A.cheat["et-regression"] = {
    lookup: [
      ["\"Perform one step of gradient descent\"", R`$w_1 = w_0 - \eta \cdot 2X(X^\top w_0 - y)$ for $\|X^\top w - y\|^2$. No 2 if the loss has $\tfrac{1}{2}$.`, "", "gradient"],
      ["\"Which is always true at the least-squares solution?\"", "The residual is orthogonal to the predictions and to every feature.", "", "ols"],
      ["\"When is the training loss zero?\"", "When the labels can be written exactly as a linear combination of the features.", "", "ols"],
      ["One feature, sums given, ridge", R`$w = \sum x y \,/\, (\sum x^2 + \lambda)$.`, "", "ridge"],
      ["A prior on the weights, asking for the MAP objective", "Gaussian prior gives the squared penalty (ridge). Laplace prior gives the absolute-value penalty (lasso).", "", "regularization"],
      ["One weight vector has exact zeros", "That one is lasso. The smaller of the other two is ridge.", "", "regularization"],
      ["Training and test error for several models", "Low train and high test: overfit. Both high: underfit.", "", "bias-variance"],
      ["Leave-one-out error for a small dataset", "Refit without each point in turn, square the error on that point, then average.", "", "loocv"]
    ],
    cards: [
      {
        id: "ols", concept: ["ols-solution-space-orthogonality-zero-loss"], title: "Least squares and its geometry",
        idea: R`With $X$ of size $d \times n$ (one point per column), minimising $\|X^\top w - y\|^2$ gives $XX^\top w = Xy$. If a paper puts points in rows, swap $X$ and $X^\top$.`,
        keys: [["Predictions", "the projection of $y$ onto what the features can express"], ["Residual", "orthogonal to that whole space"], ["Unique", R`only when $XX^\top$ can be inverted`]],
        trick: "If every data point lies on one line through the origin, the smallest solution lies along that line too.",
        trap: "The residual is orthogonal to the predictions, not to the labels.",
        tone: 1,
        spot: [R`"Least-squares solution"`, R`"Zero training loss" or "orthogonal"`],
        formula: R`\htmlClass{nh-i2}{XX^\top}\,\htmlClass{nh-i1}{w} = \htmlClass{nh-i3}{X}\,\htmlClass{nh-i4}{y}`,
        parts: [[R`$XX^\top$`, R`How the features move together.`, 2], [R`$w$`, R`The weights you solve for.`, 1], [R`$X$`, R`Data matrix, one point per column.`, 3], [R`$y$`, R`The labels.`, 4]],
        tiny: { ask: R`One feature, points $x = 1, 2$ with $y = 2, 3$, no bias. What is $w$?`, answer: R`$w = \sum xy / \sum x^2 = 8/5 = 1.6$.` },
        drill: ["640653608751", "640653701275", "640653816196"]
      },
      {
        id: "gradient", concept: ["gradient-descent-update-sse-gradient"], title: "Gradient of the squared error",
        idea: R`$f(w) = \|X^\top w - y\|^2$ has $\nabla f = 2X(X^\top w - y)$. For a single point: $2(\hat y - y)\,x$.`,
        keys: [["Order of work", "predictions, then residuals, then gradient, then step"], ["Step", R`$w - \eta \nabla f$`]],
        trap: R`Check for a $\tfrac{1}{2}$ in the loss before you write the 2.`,
        tone: 2,
        spot: [R`"Perform one step of gradient descent"`],
        formula: R`\htmlClass{nh-i1}{w_{t+1}} = \htmlClass{nh-i1}{w_t} - \htmlClass{nh-i4}{\eta}\cdot \htmlClass{nh-i5}{2X(X^\top w_t - y)}`,
        parts: [[R`$w$`, R`The weights before and after the step.`, 1], [R`$\eta$`, R`Step size.`, 4], [R`$2X(X^\top w - y)$`, R`Gradient: each point times its error, doubled.`, 5]],
        tiny: { ask: R`$w = 0$, one point $x = 2$, $y = 3$, $\eta = 0.1$. What is the next $w$?`, answer: R`Gradient $2 \cdot 2 \cdot (0 - 3) = -12$, so $w = 0 + 1.2 = 1.2$.` },
        drill: ["640653902561", "6406531045129"],
        trick: R`The step goes against the gradient, so a prediction that is too low raises $w$ for a positive feature.`
      },
      {
        id: "ridge", concept: ["ridge-regression-closed-form-calculation"], title: "Ridge in closed form",
        idea: R`$w_R = (XX^\top + \lambda I)^{-1} X y$. It exists and is unique for every $\lambda > 0$.`,
        keys: [["One feature", R`$\sum x y \,/\, (\sum x^2 + \lambda)$; with sums 4 and 10 and $\lambda = 10$ that is 0.2`], [R`$\lambda$ down`, "weights grow towards the least-squares ones"], [R`$\lambda$ up`, "weights shrink towards 0"]],
        trap: R`$\lambda$ goes on the diagonal of $XX^\top$, never into $Xy$.`,
        tone: 3,
        spot: [R`One or two features and a $\lambda$`, R`"Ridge estimate"`],
        formula: R`\htmlClass{nh-i1}{w_R} = (\htmlClass{nh-i2}{XX^\top} + \htmlClass{nh-i5}{\lambda} I)^{-1}\htmlClass{nh-i3}{Xy}`,
        parts: [[R`$w_R$`, R`Ridge weights, shrunk towards 0.`, 1], [R`$XX^\top$`, R`Same matrix as in least squares.`, 2], [R`$\lambda$`, R`Penalty added to the diagonal.`, 5], [R`$Xy$`, R`Features against labels.`, 3]],
        tiny: { ask: R`$\sum xy = 4$, $\sum x^2 = 10$, $\lambda = 10$. What is $w$?`, answer: R`$4/(10+10) = 0.2$.` },
        drill: ["6406531415091", "6406531415092"],
        trick: R`As $\lambda$ grows, $w$ shrinks towards 0 but the formula stays the same.`
      },
      {
        id: "regularization", concept: ["bayesian-map-equivalence-regularization"], title: "Ridge, lasso and the Bayesian view",
        idea: R`With Gaussian noise of variance $\sigma^2$ and prior $w \sim \mathcal{N}(0, \tau^2 I)$, the MAP estimate is ridge with $\lambda = \sigma^2/\tau^2$.`,
        tables: [{ head: ["", "Ridge", "Lasso"], rows: [["Penalty", R`$\lambda\|w\|_2^2$`, R`$\lambda\|w\|_1$`], ["Prior", "Gaussian", "Laplace"], ["Exact zeros", "not in general", "often"], ["Good for", "correlated features", "many useless features"]] }],
        trap: "Both limit how long the weight vector can be. Only lasso tends to switch features off.",
        tone: 4,
        spot: [R`A prior on the weights`, R`Ridge against lasso`],
        formula: R`\htmlClass{nh-i4}{\lambda} = \frac{\htmlClass{nh-i2}{\sigma^2}}{\htmlClass{nh-i3}{\tau^2}}`,
        parts: [[R`$\lambda$`, R`Strength of the ridge penalty.`, 4], [R`$\sigma^2$`, R`Noise in the labels: more noise, more penalty.`, 2], [R`$\tau^2$`, R`Spread of the prior: a looser prior, less penalty.`, 3]],
        tiny: { ask: R`Noise variance 4 and prior variance 2. Which $\lambda$?`, answer: R`$4/2 = 2$.` },
        drill: ["640653608752", "640653701276", "640653902556", "6406531250783", "6406531250784", "6406531862045", "6406532128330"],
        trick: R`Gaussian prior gives ridge. Laplace prior gives lasso.`
      },
      {
        id: "bias-variance", concept: ["overfitting-underfitting-bias-variance-learning"], title: "Bias, variance and the curves",
        idea: "A model that is too simple has high bias and underfits. One that is too flexible has high variance and overfits.",
        tables: [{ head: ["Change", "Bias", "Variance"], rows: [["More regularisation", "up", "down"], ["Deeper tree", "down", "up"], ["More hidden units", "down", "up"]] }],
        keys: [["Curve that keeps falling", "training loss"], ["Curve that falls then rises", "validation loss"]],
        trap: "A more complex model does not always raise the test error. It does so only past the point where it starts fitting noise.",
        tone: 5,
        spot: [R`Train and test error side by side`, R`"Underfit or overfit?"`],
        formula: R`\htmlClass{nh-i1}{\text{error}} = \htmlClass{nh-i2}{\text{bias}^2} + \htmlClass{nh-i5}{\text{variance}} + \htmlClass{nh-i3}{\text{noise}}`,
        parts: [[R`error`, R`Expected squared error on new data.`, 1], [R`bias²`, R`Error from a model that is too simple.`, 2], [R`variance`, R`Error from a model that changes with the data.`, 5], [R`noise`, R`What no model can remove.`, 3]],
        tiny: { ask: R`Bias² 4, variance 1, noise 2. What is the expected error?`, answer: R`$4 + 1 + 2 = 7$.` },
        drill: ["640653701286", "640653816197", "6406531045140", "6406531045138", "6406531250788"],
        trick: R`Low training error with high test error is overfitting. Both high is underfitting.`
      },
      {
        id: "loocv", concept: ["leave-one-out-cross-validation"], title: "Leave-one-out cross-validation",
        idea: R`For each $i$, fit on the other $n - 1$ points, predict $y_i$, and average the squared errors over all $n$.`,
        keys: [["Model with no intercept", R`$\beta = \sum x y / \sum x^2$ over the points you kept`]],
        trap: "Divide by the number of points, and refit every time. One fit on all the data is not leave-one-out.",
        tone: 2,
        spot: [R`Very few points`, R`"Leave-one-out error"`],
        formula: R`\htmlClass{nh-i1}{\text{LOOCV}} = \frac{1}{\htmlClass{nh-i4}{n}}\sum_i (\htmlClass{nh-i2}{y_i} - \htmlClass{nh-i3}{\hat y_i^{(-i)}})^2`,
        parts: [[R`LOOCV`, R`The averaged held-out error.`, 1], [R`$n$`, R`Number of points, and of refits.`, 4], [R`$y_i$`, R`The point left out.`, 2], [R`$\hat y_i^{(-i)}$`, R`Its prediction from a model fitted without it.`, 3]],
        tiny: { ask: R`The model predicts the mean. Data $y = 1, 2, 6$. What is the LOOCV error?`, answer: R`Errors $(1-4)^2 = 9$, $(2-3.5)^2 = 2.25$, $(6-1.5)^2 = 20.25$. Average $10.5$.` },
        drill: ["6406531045130"]
      }
    ]
  };

  A.cheat["et-pca"] = {
    lookup: [
      ["\"Variance captured by the top two components\", as a percentage", R`$(\lambda_1 + \lambda_2) / \sum_j \lambda_j$. Sort the eigenvalues first.`, "", "variance"],
      ["\"Variance of the dataset\", eigenvalues given by equations", "Solve for them and add them up.", "", "variance"],
      [R`A $2 \times 2$ covariance matrix with equal diagonal, $a$ and off-diagonal $b$`, R`Eigenvalues are $a + b$ and $a - b$, along $(1, 1)$ and $(1, -1)$.`, "", "variance"],
      ["\"Smallest $k$ with zero reconstruction error\"", "The rank of the centred data: the number of non-zero eigenvalues.", "", "reconstruction"],
      ["Which vectors could be the next principal direction?", "Unit length and orthogonal to the earlier ones. Either sign is fine.", "", "directions"],
      [R`"Which matrix can be $X^\top X$?"`, "Symmetric, and no negative eigenvalue.", "", "valid-kernel"],
      ["A polynomial kernel that is never negative", "The degree is even.", "", "valid-kernel"],
      [R`"What is $\phi(x)$ for this kernel?"`, "Expand the kernel and split every term into one factor of $x$ times the same factor of $y$.", "", "feature-map"],
      [R`$w = \phi(X)\alpha$ and a new point`, R`$\sum_i \alpha_i\, k(x_i, x_{\text{new}})$.`, "", "kernel-regression"],
      ["A curved relationship of degree $p$ among the features", "Kernel PCA with a polynomial kernel of degree $p$.", "", "kernel-pca"]
    ],
    cards: [
      {
        id: "variance", concept: ["variance-eigenvalues-of-covariance-matrix"], title: "Eigenvalues are variances",
        idea: R`Centre the data, form $C = \tfrac{1}{n} XX^\top$, and sort its eigenvalues. The variance along the $j$-th principal component is $\lambda_j$; the total variance is $\sum_j \lambda_j$.`,
        keys: [[R`$2 \times 2$ shortcut`, "the eigenvalues add to the trace and multiply to the determinant"]],
        trap: "Divide by $n$, and subtract the mean before squaring.",
        tone: 1,
        spot: [R`"Variance captured"`, R`Eigenvalues given`],
        formula: R`\text{share}_k = \frac{\htmlClass{nh-i1}{\lambda_1 + \dots + \lambda_k}}{\htmlClass{nh-i4}{\lambda_1 + \dots + \lambda_d}}`,
        parts: [[R`$\lambda_1..\lambda_k$`, R`Variance along the components you keep.`, 1], [R`$\lambda_1..\lambda_d$`, R`Total variance: all of them.`, 4]],
        tiny: { ask: R`Eigenvalues 6, 3, 1. What share do the top two keep?`, answer: R`$(6+3)/10 = 90\%$.` },
        drill: ["640653608747", "640653816192", "640653902555", "6406531045125", "6406531415086"],
        trick: R`For a 2 by 2 matrix, the eigenvalues add to the trace.`
      },
      {
        id: "reconstruction", concept: ["reconstruction-error-dimensionality-reduction"], title: "Reconstruction error",
        idea: R`Keeping the top $k$ directions, $\hat x = \sum_{j \le k} (x^\top w_j)\, w_j$ for centred $x$. The mean squared error is $\sum_{j > k} \lambda_j$.`,
        keys: [["Zero error", R`when $k$ reaches the rank of the data`], [R`All $d$ components kept`, "nothing is reduced"]],
        trick: "If every point is a mix of the same two vectors, two components give zero error.",
        tone: 5,
        spot: [R`"Reconstruction error"`, R`"Smallest $k$ with zero error"`],
        formula: R`\htmlClass{nh-i5}{\text{error}_k} = \sum_{j>\htmlClass{nh-i1}{k}} \htmlClass{nh-i2}{\lambda_j}`,
        parts: [[R`$\text{error}_k$`, R`Mean squared distance from a point to its rebuild.`, 5], [R`$k$`, R`Components kept.`, 1], [R`$\lambda_j$`, R`Each dropped eigenvalue adds its own size.`, 2]],
        tiny: { ask: R`Eigenvalues 6, 3, 1 and you keep one component. What is the error?`, answer: R`$3 + 1 = 4$.` },
        drill: ["640653701271", "6406531045126", "6406532128337"]
      },
      {
        id: "directions", concept: ["principal-component-directions-orthogonality"], title: "Principal directions",
        idea: R`Unit eigenvectors of $C$, mutually orthogonal, in order of eigenvalue.`,
        trap: R`$w$ and $-w$ are the same principal direction. A vector that is not unit length is not one, even if it points the right way.`,
        tone: 2,
        spot: [R`"First principal component"`, R`"Which can be the next direction?"`],
        formula: R`\htmlClass{nh-i2}{C}\,\htmlClass{nh-i1}{w_k} = \htmlClass{nh-i4}{\lambda_k}\,\htmlClass{nh-i1}{w_k}`,
        parts: [[R`$C$`, R`Covariance matrix of the centred data.`, 2], [R`$w_k$`, R`Unit principal direction.`, 1], [R`$\lambda_k$`, R`Variance along it.`, 4]],
        tiny: { ask: R`$C = \begin{bmatrix}3&1\\1&3\end{bmatrix}$. What is the first direction?`, answer: R`$(1,1)/\sqrt2$, with $\lambda = 4$.` },
        drill: ["640653701269", "6406531862039"],
        trick: R`For a 2 by 2 matrix with equal diagonal entries (and non-zero off-diagonal ones) the directions are $(1,1)$ and $(1,-1)$, each divided by $\sqrt2$.`
      },
      {
        id: "valid-kernel", concept: ["kernel-matrix-properties"], title: "What makes a kernel valid",
        idea: R`$k$ is a kernel when, for every dataset, the matrix $K_{ij} = k(x_i, x_j)$ is symmetric and positive semi-definite.`,
        keys: [[R`$2 \times 2$ test`, "both diagonal entries and the determinant are not negative"], ["Feature space", "can be larger than the input space, even infinite"]],
        trap: "A matrix with all entries positive can still have a negative eigenvalue.",
        tone: 5,
        spot: [R`"Which can be $X^\top X$?"`, R`"Is this a valid kernel?"`],
        formula: R`\htmlClass{nh-i5}{a^\top K a} \ge 0 \text{ for every } \htmlClass{nh-i2}{a}`,
        parts: [[R`$a^\top K a$`, R`A squared length in feature space, so never negative.`, 5], [R`$a$`, R`Any weights on the data points.`, 2]],
        tiny: { ask: R`Is $\begin{bmatrix}1&2\\2&1\end{bmatrix}$ a kernel matrix?`, answer: R`No. Its determinant is $-3$, so one eigenvalue is negative.` },
        drill: ["640653608748", "640653816193", "640653902562"],
        trick: R`For 2 by 2: check both diagonal entries and the determinant.`
      },
      {
        id: "feature-map", concept: ["explicit-feature-map-extraction"], title: "Write out the feature map",
        idea: R`$(x^\top y + 1)^2$ in $d$ features expands to: $1$, then $\sqrt{2}\,x_i$, then $x_i^2$, then $\sqrt{2}\,x_i x_j$ for $i < j$. For $d = 3$ that is 10 entries.`,
        trap: R`The $\sqrt{2}$ factors are part of the answer. Without them the inner product does not give back the kernel.`,
        tone: 3,
        spot: [R`"What is $\phi(x)$?"`, R`A polynomial kernel`],
        formula: R`(\htmlClass{nh-i1}{x^\top y} + 1)^2 = \htmlClass{nh-i3}{\phi(x)}^\top \htmlClass{nh-i3}{\phi(y)}`,
        parts: [[R`$x^\top y$`, R`Plain dot product in input space.`, 1], [R`$\phi$`, R`The longer vector whose dot product gives the kernel.`, 3]],
        tiny: { ask: R`$x = y = (1, 1)$. Check both sides.`, answer: R`Left $(2+1)^2 = 9$. Right: $\phi = (1, \sqrt2, \sqrt2, 1, 1, \sqrt2)$, and $1+2+2+1+1+2 = 9$.` },
        drill: ["6406531415079", "6406531862038"]
      },
      {
        id: "kernel-pca", concept: ["kernel-pca-vs-linear-pca-degree-selection"], title: "Kernel PCA against linear PCA",
        idea: R`Work with the $n \times n$ matrix $K$ instead of the $d \times d$ covariance. With $K = X^\top X$ the directions are the same as linear PCA: $w_k = X \beta_k / \sqrt{n \lambda_k}$.`,
        keys: [[R`$d$ much larger than $n$`, "kernel PCA is cheaper"], [R`Eigenvalues`, R`those of $K$ are $n$ times those of $C$`]],
        trap: R`The eigenvectors of $K$ have $n$ entries. They are not the principal directions, which have $d$.`,
        tone: 4,
        spot: [R`"Kernel PCA" or $d \gg n$`, R`A curved pattern`],
        formula: R`\htmlClass{nh-i1}{w_k} = \frac{\htmlClass{nh-i2}{X}\,\htmlClass{nh-i3}{\beta_k}}{\sqrt{\htmlClass{nh-i4}{n\lambda_k}}}`,
        parts: [[R`$w_k$`, R`Principal direction.`, 1], [R`$X$`, R`Data, one point per column.`, 2], [R`$\beta_k$`, R`Unit eigenvector of $K = X^\top X$.`, 3], [R`$n\lambda_k$`, R`Matching eigenvalue of $K$.`, 4]],
        tiny: { ask: R`$n = 5$ and $K$ has eigenvalue 20. What is the variance along that component?`, answer: R`$\lambda = 20/5 = 4$.` },
        drill: ["640653701272", "6406531250785"]
      },
      {
        id: "kernel-regression", concept: ["kernel-regression-prediction"], title: "Predict with a kernel",
        idea: R`$w = \phi(X)\alpha$, so $\hat y(x) = w^\top \phi(x) = \sum_i \alpha_i\, k(x_i, x)$. Compute one kernel value per training column.`,
        trap: "The data points are the columns of $X$.",
        tone: 2,
        spot: [R`$w = \phi(X)\alpha$ and a new point`],
        formula: R`\htmlClass{nh-i1}{\hat y(x)} = \sum_i \htmlClass{nh-i3}{\alpha_i}\,\htmlClass{nh-i2}{k(x_i, x)}`,
        parts: [[R`$\hat y(x)$`, R`Prediction at the new point.`, 1], [R`$\alpha_i$`, R`Learned weight of training point $i$.`, 3], [R`$k(x_i, x)$`, R`How alike the new point is to it.`, 2]],
        tiny: { ask: R`$\alpha = (1, -1)$, training points 1 and 2, $k(a,b) = 1 + ab$. Predict at $x = 1$.`, answer: R`$1 \cdot 2 - 1 \cdot 3 = -1$.` },
        drill: ["6406531250791"]
      }
    ]
  };

  /* formula cards: `formula` and `parts` colour a symbol and its meaning alike (\htmlClass{nh-i1} to nh-i5, the third value of a part);
     `drill` names past questions that use the formula. A question from the newest paper is never drilled, whatever is listed. */
  A.cheat["et-ensembles"] = {
    lookup: [
      [R`"The vote weight of this stump is"`, R`$\alpha = \tfrac12\ln\dfrac{1-\epsilon}{\epsilon}$`, "", "vote-weight"],
      ["A weighted training error, or which stump wins this round", R`Add the **weights** of the missed points, not their count.`, "", "weighted-error"],
      ["The weight of a point after a round", R`Multiply by $e^{-\alpha y h(x)}$, then divide by the total $Z$.`, "", "weight-update"],
      [R`Forest variance with $B$, $\rho$ and $\sigma^2$`, R`$\rho\sigma^2 + \dfrac{1-\rho}{B}\sigma^2$`, "", "forest-variance"]
    ],
    cards: [
      {
        id: "vote-weight", concept: [], tone: 1, title: "AdaBoost vote weight",
        spot: [R`"Vote weight", "amount of say"`, R`An error $\epsilon$ is given, $\alpha$ is asked`],
        formula: R`\htmlClass{nh-i1}{\alpha_t} = \frac12 \ln \frac{1-\htmlClass{nh-i2}{\epsilon_t}}{\htmlClass{nh-i2}{\epsilon_t}}`,
        parts: [[R`$\alpha_t$`, "How big a say this round's learner gets in the final vote.", 1], [R`$\epsilon_t$`, "Its weighted error: the total weight on the points it misses.", 2]],
        tiny: { ask: R`A stump has $\epsilon = 0.25$. What is $\alpha$?`, answer: R`$\alpha = \tfrac12\ln\dfrac{0.75}{0.25} = \tfrac12\ln 3 \approx 0.55$.` },
        trick: R`Check the ends: $\epsilon = 0.5$ gives $\alpha = 0$ (a coin gets no say), and a smaller $\epsilon$ gives a bigger $\alpha$.`,
        trap: R`It is the natural log, and there is a $\tfrac12$ in front. Dropping either gives a tempting wrong choice.`,
        drill: ["6406531250800", "6406531250786"]
      },
      {
        id: "weighted-error", concept: [], tone: 2, title: "Weighted error of a learner",
        spot: ["Points carry weights", "Choose the best stump for this round"],
        formula: R`\htmlClass{nh-i2}{\epsilon_t} = \sum_{i\,:\,h_t(x_i)\ne y_i} \htmlClass{nh-i3}{D_t(i)}`,
        parts: [[R`$\epsilon_t$`, "The learner's score: lower is better.", 2], [R`$D_t(i)$`, R`Weight of point $i$ in round $t$. All the weights add to 1.`, 3]],
        tiny: { ask: "Weights are 0.1, 0.2, 0.3, 0.4 and the stump misses the first two points. What is its error?", answer: R`$\epsilon = 0.1 + 0.2 = 0.3$. It missed half the points, yet its error is below one half.` },
        trick: "In round 1 every weight is equal, so the error is simply mistakes divided by points.",
        trap: "After round 1, counting mistakes is wrong: add their weights.",
        drill: ["6406531250799", "6406531862056"]
      },
      {
        id: "weight-update", concept: ["adaboost-sample-weight-updates-classifier-weight"], tone: 3, title: "Update the sample weights",
        spot: ["\"Updated weight of\"", "\"Which points have the smallest weight\""],
        formula: R`D_{t+1}(i) = \frac{\htmlClass{nh-i3}{D_t(i)}\; e^{-\htmlClass{nh-i1}{\alpha_t}\, \htmlClass{nh-i5}{y_i h_t(x_i)}}}{\htmlClass{nh-i4}{Z_t}}`,
        parts: [[R`$D_t(i)$`, "The old weight of the point.", 3], [R`$\alpha_t$`, "This round's vote weight: a surer learner moves weights more.", 1],
          [R`$y_i h_t(x_i)$`, R`$+1$ when the point is right (it gets lighter), $-1$ when missed (heavier).`, 5], [R`$Z_t$`, "The total of the new raw weights. Dividing by it makes them add to 1 again.", 4]],
        tiny: { ask: R`Four points, each $\tfrac14$, one missed. What are the new weights?`, answer: R`$\epsilon = \tfrac14$, so $e^{\alpha} = \sqrt3$. Raw: missed $\tfrac{\sqrt3}{4}$, each right one $\tfrac{1}{4\sqrt3}$. After dividing by $Z$: missed $\tfrac12$, each right one $\tfrac16$.` },
        trick: R`Shortcut: divide a missed weight by $2\epsilon$ and a correct weight by $2(1-\epsilon)$. The missed points then hold exactly half.`,
        trap: R`Forgetting to divide by $Z_t$ leaves weights that do not add to 1.`,
        drill: ["640653816206", "640653816204", "6406531045147", "6406531862057"]
      },
      {
        id: "forest-variance", concept: ["feature-subsampling-tree-correlation-variance", "random-forest-probability-averaging"], tone: 4, title: "Variance of a forest",
        spot: [R`"Correlation between trees"`, R`"What happens as $B$ grows"`, R`"Choose $m$ of $d$ features"`],
        formula: R`\htmlClass{nh-i1}{\mathrm{Var}(\bar h)} = \htmlClass{nh-i5}{\rho}\,\htmlClass{nh-i4}{\sigma^2} + \frac{1-\htmlClass{nh-i5}{\rho}}{\htmlClass{nh-i3}{B}}\,\htmlClass{nh-i4}{\sigma^2}`,
        parts: [[R`$\mathrm{Var}(\bar h)$`, "How much the forest's average wobbles from one training set to another.", 1], [R`$\rho$`, "How alike two trees are. It sets the floor.", 5],
          [R`$\sigma^2$`, "Variance of one tree.", 4], [R`$B$`, "Number of trees. It shrinks only the second part.", 3]],
        tiny: { ask: R`$\sigma^2 = 10$, $\rho = 0.4$, $B = 5$. What is the variance?`, answer: R`Floor $0.4 \times 10 = 4$, plus $0.6 \times 10 / 5 = 1.2$, total $5.2$.` },
        trick: R`As $B \to \infty$ only $\rho\sigma^2$ is left. To go lower, pick a smaller $m$ so the trees differ.`,
        trap: "Averaging cuts variance, not bias. More trees never fix an underfit model.",
        drill: ["640653608761", "6406531862051", "640653701285"]
      }
    ]
  };

  A.cheat["et-clustering"] = {
    lookup: [
      ["\"Value of the objective after one iteration\"", R`Assign each point, move each centre to its mean, then add the squared gaps.`, "", "objective"],
      ["\"What shape are the clusters?\"", "Each cluster lives in a convex cell, cut by perpendicular bisectors.", "", "voronoi"],
      ["\"Responsibility of component 1\"", R`Its weight times density, divided by the sum of all of them.`, "", "responsibility"],
      ["\"Put the k-means steps in order\"", "Start centres, assign, update, repeat until nothing changes.", "", "steps"]
    ],
    cards: [
      {
        id: "objective", concept: ["iterative-execution-objective-function"], tone: 1, title: "Run k-means and score it",
        spot: [R`Points and starting centres`, R`"Objective function value"`],
        formula: R`\htmlClass{nh-i1}{J} = \sum_i \|\htmlClass{nh-i2}{x_i} - \htmlClass{nh-i3}{\mu_{c_i}}\|^2`,
        parts: [[R`$J$`, "Total squared distance. Lower is tighter.", 1], [R`$x_i$`, "A data point.", 2], [R`$\mu_{c_i}$`, "The mean of the cluster that point is in.", 3]],
        tiny: { ask: R`Clusters $\{1, 3\}$ and $\{8, 10\}$. What is $J$?`, answer: R`Means 2 and 9, so $J = 1 + 1 + 1 + 1 = 4$.` },
        trick: R`Use the new means, not the starting centres, when the question says "after the update".`,
        trap: R`$J$ adds squared distances, not distances.`,
        drill: ["640653701273", "6406531250787", "6406531862041", "6406531862042"]
      },
      {
        id: "voronoi", concept: ["convexity-of-voronoi-cells-cluster-geometry"], tone: 2, title: "Shape of the clusters",
        spot: [R`A plot of clusters`, R`"Convex", "boundary between centres"`],
        formula: R`\|\htmlClass{nh-i2}{x} - \htmlClass{nh-i1}{\mu_1}\|^2 = \|\htmlClass{nh-i2}{x} - \htmlClass{nh-i5}{\mu_2}\|^2`,
        parts: [[R`$x$`, "Points that lie on the boundary.", 2], [R`$\mu_1$`, "One centre.", 1], [R`$\mu_2$`, "The other centre. The boundary is the straight bisector between them.", 5]],
        tiny: { ask: R`Centres $(0,0)$ and $(4,0)$. Where is the boundary?`, answer: R`The line $x_1 = 2$, halfway and at a right angle to the line joining them.` },
        trick: R`Each cell is convex: join two points of one cell and the whole segment stays inside it.`,
        trap: R`Plain k-means cannot make a ring or a moon shaped cluster.`,
        drill: ["640653608749", "640653816194", "640653902560"]
      },
      {
        id: "responsibility", concept: ["e-step-responsibility-computation"], tone: 3, title: "E-step responsibility",
        spot: ["\"Responsibility\"", "Mixing weights and densities are given"],
        formula: R`\htmlClass{nh-i1}{r_{ik}} = \frac{\htmlClass{nh-i2}{\pi_k}\,\htmlClass{nh-i3}{p_k(x_i)}}{\sum_j \htmlClass{nh-i2}{\pi_j}\,\htmlClass{nh-i3}{p_j(x_i)}}`,
        parts: [[R`$r_{ik}$`, R`Share of point $i$ that belongs to component $k$.`, 1], [R`$\pi_k$`, "How common the component is.", 2], [R`$p_k(x_i)$`, "How well the component explains this point.", 3]],
        tiny: { ask: R`$\pi = (0.5, 0.5)$ and densities $0.3, 0.1$. What is $r_{i1}$?`, answer: R`$0.15 / (0.15 + 0.05) = 0.75$.` },
        trick: "The responsibilities of one point always add to 1.",
        trap: "Do not leave out the mixing weights: they change the answer when they are unequal.",
        drill: ["640653701274"]
      },
      {
        id: "steps", concept: ["algorithm-steps-initialization-properties"], tone: 4, title: "Steps and starting points",
        spot: ["\"Correct sequence\"", "\"Depends on the initialisation\""],
        formula: R`\htmlClass{nh-i1}{c_i} = \arg\min_j \|\htmlClass{nh-i2}{x_i} - \htmlClass{nh-i3}{\mu_j}\|^2`,
        parts: [[R`$c_i$`, "Cluster given to the point.", 1], [R`$x_i$`, "The point.", 2], [R`$\mu_j$`, "Each centre in turn.", 3]],
        tiny: { ask: R`Centres 0 and 10. Which cluster does the point 4 join?`, answer: R`The first: $4^2 = 16$ is less than $6^2 = 36$.` },
        trick: "Order: pick centres, assign, update, repeat until no point moves.",
        trap: "Different starting centres can end in different clusterings. It is not always the best one.",
        drill: ["6406531045127", "6406531415081"]
      }
    ]
  };

  A.cheat["et-estimation"] = {
    lookup: [
      ["\"Maximum likelihood estimate\" of a coin", "Successes divided by trials.", "", "mle"],
      ["A Beta prior and some tosses", "Add successes to the first number and failures to the second.", "", "beta"],
      ["A Uniform prior", "Take the maximum likelihood value and clip it to the prior's range.", "", "uniform-map"]
    ],
    cards: [
      {
        id: "mle", concept: ["bernoulli-gaussian-mle-derivation"], tone: 1, title: "Maximum likelihood",
        spot: ["Data of 0s and 1s", "\"Derive the MLE\""],
        formula: R`\htmlClass{nh-i1}{\hat p} = \frac{\htmlClass{nh-i3}{s}}{\htmlClass{nh-i4}{n}}`,
        parts: [[R`$\hat p$`, "The value of $p$ that makes the data most likely.", 1], [R`$s$`, "Number of 1s.", 3], [R`$n$`, "Number of trials.", 4]],
        tiny: { ask: R`Data $1, 0, 1, 1$. What is $\hat p$?`, answer: R`$3/4 = 0.75$.` },
        trick: R`For a Gaussian the mean is the sample mean, and the variance divides by $n$.`,
        trap: R`The maximum likelihood variance divides by $n$, not $n - 1$.`,
        drill: ["640653816195", "640653902566"]
      },
      {
        id: "beta", concept: ["beta-binomial-conjugate-prior"], tone: 2, title: "Beta prior with coin data",
        spot: ["\"Beta(a, b) prior\"", "\"Posterior mean\""],
        formula: R`\htmlClass{nh-i1}{E[p]} = \frac{\htmlClass{nh-i2}{a} + \htmlClass{nh-i3}{s}}{\htmlClass{nh-i2}{a} + \htmlClass{nh-i5}{b} + \htmlClass{nh-i4}{n}}`,
        parts: [[R`$E[p]$`, "Mean of the posterior.", 1], [R`$a$`, "Imagined heads from the prior.", 2], [R`$b$`, "Imagined tails from the prior.", 5], [R`$s$`, "Real heads.", 3], [R`$n$`, "Real tosses.", 4]],
        tiny: { ask: R`$\mathrm{Beta}(2,2)$ prior, 7 heads in 10 tosses. What is the posterior mean?`, answer: R`$(2+7)/(2+2+10) = 9/14 \approx 0.64$.` },
        trick: R`The posterior is $\mathrm{Beta}(a + s,\ b + n - s)$.`,
        trap: R`The posterior mode has its own formula, $(a + s - 1)/(a + b + n - 2)$, when both new Beta numbers exceed 1.`,
        drill: ["640653608750", "6406531250792", "6406532128338"]
      },
      {
        id: "uniform-map", concept: ["map-estimation-with-uniform-prior"], tone: 3, title: "MAP with a uniform prior",
        spot: ["\"Uniform(a, b) prior\"", "\"MAP estimate\""],
        formula: R`\htmlClass{nh-i1}{\theta_{\text{MAP}}} = \mathrm{clip}(\htmlClass{nh-i3}{\theta_{\text{ML}}},\; [\htmlClass{nh-i4}{a},\, \htmlClass{nh-i4}{b}])`,
        parts: [[R`$\theta_{\text{MAP}}$`, "The most probable value after seeing data.", 1], [R`$\theta_{\text{ML}}$`, "What the data alone would pick.", 3], [R`$a, b$`, "Ends of the prior. Outside them the probability is 0.", 4]],
        tiny: { ask: R`Prior $\mathrm{Uniform}(1, 10)$ and $\theta_{\text{ML}} = 12$, with one likelihood peak. What is the MAP?`, answer: R`10, the closest allowed value.` },
        trick: "A flat prior changes nothing inside its range.",
        trap: "The clip holds only when the likelihood has a single peak. Check that before using it.",
        drill: ["6406531045128", "6406531415087", "6406531862043"]
      }
    ]
  };

  A.cheat["et-naive-bayes"] = {
    lookup: [
      ["\"Predict the label of a test point\"", "Multiply the class prior by one probability per feature, then compare.", "", "posterior"],
      ["\"How many parameters?\"", "One per feature per class, plus the class priors minus one.", "", "parameters"]
    ],
    cards: [
      {
        id: "posterior", concept: ["parameter-estimation-posterior-probability"], tone: 1, title: "Naive Bayes score",
        spot: ["A table of binary features and labels", "\"Probability that the label is 1\""],
        formula: R`\htmlClass{nh-i1}{P(c \mid x)} \propto \htmlClass{nh-i4}{P(c)} \prod_j \htmlClass{nh-i2}{P(x_j \mid c)}`,
        parts: [[R`$P(c \mid x)$`, "Probability of class $c$ for this point.", 1], [R`$P(c)$`, "How common the class is.", 4], [R`$P(x_j \mid c)$`, "How often feature $j$ takes this value within the class.", 2]],
        tiny: { ask: R`Priors $0.5, 0.5$. One feature has probability $0.8$ in class 1 and $0.2$ in class 0. What is $P(1 \mid x)$?`, answer: R`Scores $0.4$ and $0.1$, so $0.4 / 0.5 = 0.8$.` },
        trick: R`A feature that is 0 uses $1 - p$, not $p$.`,
        trap: "Without smoothing, one zero probability wipes out the whole class score.",
        drill: ["640653608755", "640653816199", "6406531045132", "6406531045133", "6406531045134", "6406531250796", "6406531415095", "6406531862046"]
      },
      {
        id: "parameters", concept: ["conditional-independence-priors-parameter"], tone: 2, title: "Independence and counting",
        spot: ["\"Number of parameters\"", "\"Conditional independence assumption\""],
        formula: R`\htmlClass{nh-i1}{\#} = \htmlClass{nh-i2}{K}\,\htmlClass{nh-i3}{d} + \htmlClass{nh-i2}{K} - 1`,
        parts: [[R`$\#$`, "Free parameters of Bernoulli Naive Bayes.", 1], [R`$K$`, "Number of classes.", 2], [R`$d$`, "Number of binary features.", 3]],
        tiny: { ask: R`Two classes and 3 binary features. How many parameters?`, answer: R`$2 \times 3 + 2 - 1 = 7$.` },
        trick: "The last class prior is not free: the priors add to 1.",
        trap: "Features are independent only once the class is known, not in general.",
        drill: ["640653701278", "640653902559", "6406531415094"]
      }
    ]
  };

  A.cheat["et-trees-knn"] = {
    lookup: [
      ["\"Information gain\" or \"entropy\"", "Parent entropy minus the size-weighted child entropies.", "", "entropy"],
      ["\"Predict with k neighbours\"", "Sort by distance and take the majority label.", "", "knn"],
      ["\"Which thresholds are tried?\"", "Midpoints between neighbouring sorted values.", "", "splits"]
    ],
    cards: [
      {
        id: "entropy", concept: ["entropy-information-gain-node-purity"], tone: 1, title: "Entropy and information gain",
        spot: ["A parent node with two children", "\"Pure node\""],
        formula: R`\htmlClass{nh-i1}{IG} = \htmlClass{nh-i2}{H(P)} - \sum_j \htmlClass{nh-i4}{\frac{n_j}{n}} \htmlClass{nh-i3}{H(C_j)}`,
        parts: [[R`$IG$`, "How much the split cleans up the labels.", 1], [R`$H(P)$`, "Entropy before the split.", 2], [R`$n_j / n$`, "Share of the points that go to child $j$.", 4], [R`$H(C_j)$`, "Entropy left in that child.", 3]],
        tiny: { ask: "A half-and-half node splits into two pure children. What is the gain?", answer: R`Parent entropy 1 bit, children 0, so the gain is 1 bit.` },
        trick: R`$H = 0$ for a pure node and 1 for a half-and-half node with two classes.`,
        trap: "Weight each child by its size. A plain average is wrong.",
        drill: ["640653608753", "640653902567", "6406531250790", "6406532128329"]
      },
      {
        id: "knn", concept: ["k-nn-classification-properties-bias-variance"], tone: 2, title: "k-nearest neighbours",
        spot: ["\"Using Euclidean distance\"", "\"What happens as k grows?\""],
        formula: R`\htmlClass{nh-i1}{\hat y} = \arg\max_c \sum_{i \in \htmlClass{nh-i2}{N_k(x)}} [\htmlClass{nh-i3}{y_i} = c]`,
        parts: [[R`$\hat y$`, "Predicted class.", 1], [R`$N_k(x)$`, R`The $k$ training points closest to $x$.`, 2], [R`$y_i$`, "Their labels, which vote.", 3]],
        tiny: { ask: R`The three nearest labels are $+, +, -$. What is the prediction with $k = 3$?`, answer: R`$+$, two votes to one.` },
        trick: R`Small $k$: low bias, high variance. Large $k$: a smoother boundary.`,
        trap: "Scaling one feature changes the distances and can change the answer.",
        drill: ["640653608754", "6406532128333", "6406532128334"]
      },
      {
        id: "splits", concept: ["decision-tree-partitioning-thresholds-general"], tone: 3, title: "How a tree splits",
        spot: ["\"Decision tree\" with a region picture", "\"Number of thresholds\""],
        formula: R`\htmlClass{nh-i1}{t} = \frac{\htmlClass{nh-i2}{v_k} + \htmlClass{nh-i3}{v_{k+1}}}{2}`,
        parts: [[R`$t$`, "A candidate threshold.", 1], [R`$v_k$`, "A sorted feature value.", 2], [R`$v_{k+1}$`, "The next value up.", 3]],
        tiny: { ask: R`A feature takes the values 4, 8, 16. Which thresholds are tried?`, answer: R`6 and 12.` },
        trick: "Each split cuts along one feature, so every region is a box.",
        trap: "A deeper tree fits the training data better and can overfit.",
        drill: ["640653701277", "640653816198", "6406531415082"]
      }
    ]
  };

  A.cheat["et-neural-nets"] = {
    lookup: [
      ["\"Compute the output of the network\"", "Weighted sum, add the bias, apply the activation, layer by layer.", "", "forward"],
      ["\"How many learnable parameters?\"", "For each layer: inputs times units, plus one bias per unit.", "", "count"],
      ["\"Which activation at the output?\"", "Sigmoid for yes or no, softmax for one of many, none for a real number.", "", "activation"]
    ],
    cards: [
      {
        id: "forward", concept: ["forward-pass-computation-loss"], tone: 1, title: "One forward pass",
        spot: ["Weights and an input are given", "\"Compute the loss\""],
        formula: R`\htmlClass{nh-i1}{a} = \htmlClass{nh-i5}{g}(\htmlClass{nh-i2}{W}\htmlClass{nh-i3}{x} + \htmlClass{nh-i4}{b})`,
        parts: [[R`$a$`, "What the layer passes on.", 1], [R`$g$`, "Activation: ReLU, sigmoid or none.", 5], [R`$W$`, "Weights of the layer.", 2], [R`$x$`, "What comes in.", 3], [R`$b$`, "Bias added to each unit.", 4]],
        tiny: { ask: R`$x = 2$, $w = 3$, $b = -1$ with ReLU. What is the output?`, answer: R`$\max(0, 3 \cdot 2 - 1) = 5$.` },
        trick: R`ReLU keeps positives and zeroes negatives.`,
        trap: "Add the bias before the activation, not after.",
        drill: ["640653608763", "640653816207", "6406531250794", "6406531415080", "6406531862053", "6406531862054"]
      },
      {
        id: "count", concept: ["counting-learnable-weights-biases-in-fully"], tone: 2, title: "Count the parameters",
        spot: ["Layer sizes are listed", "\"Fully connected\""],
        formula: R`\htmlClass{nh-i1}{P} = \sum_{\text{layers}} (\htmlClass{nh-i2}{n_{\text{in}}}\,\htmlClass{nh-i3}{n_{\text{out}}} + \htmlClass{nh-i4}{n_{\text{out}}})`,
        parts: [[R`$P$`, "All weights and biases.", 1], [R`$n_{\text{in}}$`, "Units feeding the layer.", 2], [R`$n_{\text{out}}$`, "Units in the layer.", 3], [R`$+\,n_{\text{out}}$`, "One bias per unit.", 4]],
        tiny: { ask: R`Layers of size 3, 4 and 1. How many parameters?`, answer: R`$(12 + 4) + (4 + 1) = 21$.` },
        trick: "The input layer has no parameters of its own.",
        trap: "Check whether the question says to ignore the biases.",
        drill: ["640653701288", "640653902586", "6406532128339"]
      },
      {
        id: "activation", concept: ["activation-function-selection-identification"], tone: 3, title: "Choose the activation",
        spot: ["\"Most appropriate activation\"", "Numbers before and after a layer"],
        formula: R`\htmlClass{nh-i1}{\sigma(z)} = \frac{1}{1 + e^{-\htmlClass{nh-i2}{z}}}`,
        parts: [[R`$\sigma(z)$`, "Squashes to a number between 0 and 1.", 1], [R`$z$`, "The weighted sum before the activation.", 2]],
        tiny: { ask: R`Negative inputs come out as 0 and positive ones unchanged. Which activation?`, answer: "ReLU." },
        trick: "Sigmoid for yes or no, softmax for one of many classes, no activation for a real number.",
        trap: "A sigmoid output cannot predict a value above 1.",
        drill: ["640653902587", "640653902588"]
      }
    ]
  };
}());
