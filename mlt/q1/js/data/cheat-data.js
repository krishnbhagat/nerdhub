/* Cheat sheet for MLT Quiz 1, written by hand. Same card shape as the End term one (see that file): every concept of a topic in toc.js
   is on exactly one card, and `drill` never names a question from the newest paper. Checked by tools/banks/tests/cheat.test.js. */
(function () {
  var A = window.APP, R = String.raw;
  A.cheat = A.cheat || {};

  A.cheat["q1-t1"] = {
    lookup: [
      [R`"Which is the covariance matrix?"`, R`Subtract the mean, then average the outer products.`, "", "covariance"],
      [R`"Variance along the first principal component"`, R`It is the largest eigenvalue of the covariance.`, "", "variance"],
      [R`"Reconstruction error"`, R`The sum of the eigenvalues you dropped.`, "", "error"],
      [R`"Points lie in a k-dimensional subspace"`, R`At most k eigenvalues are non-zero.`, "", "rank"]
    ],
    cards: [
      {
        id: "covariance", concept: ["covariance-centering"], tone: 1, title: "Centre, then covariance",
        spot: [R`A list of points`, R`"Covariance matrix"`],
        formula: R`\htmlClass{nh-i1}{C} = \frac{1}{\htmlClass{nh-i4}{n}}\sum_i (\htmlClass{nh-i2}{x_i} - \htmlClass{nh-i3}{\mu})(\htmlClass{nh-i2}{x_i} - \htmlClass{nh-i3}{\mu})^\top`,
        parts: [[R`$C$`, R`How the features vary together.`, 1], [R`$x_i$`, R`A data point.`, 2], [R`$\mu$`, R`The mean of the points.`, 3], [R`$n$`, R`Number of points.`, 4]],
        tiny: { ask: R`Points $(1,0)$ and $(-1,0)$. What is $C$?`, answer: R`The mean is 0, so $C = \begin{bmatrix}1&0\\0&0\end{bmatrix}$.` },
        trick: R`Check the mean first. If it is already 0, skip that step.`,
        trap: R`This course divides by $n$. Also subtract the mean before multiplying.`,
        drill: ["640653825112", "6406531297974", "6406531527890", "6406531951440", "6406532158935"]
      },
      {
        id: "directions", concept: ["pca-properties-directions"], tone: 2, title: "Principal directions",
        spot: [R`"Which statements are true about PCA?"`, R`"Choose the direction"`],
        formula: R`\htmlClass{nh-i2}{C}\,\htmlClass{nh-i1}{w_k} = \htmlClass{nh-i4}{\lambda_k}\,\htmlClass{nh-i1}{w_k},\quad \|w_k\| = 1`,
        parts: [[R`$C$`, R`Covariance of the centred data.`, 2], [R`$w_k$`, R`A principal component: a unit direction.`, 1], [R`$\lambda_k$`, R`The variance along it.`, 4]],
        tiny: { ask: R`$C = \begin{bmatrix}3&1\\1&3\end{bmatrix}$. What is the first component?`, answer: R`$(1,1)/\sqrt2$, with $\lambda = 4$.` },
        trick: R`The components are orthogonal to each other.`,
        trap: R`$w$ and $-w$ are the same direction. A vector that is not unit length is not a component.`,
        drill: ["640653668616", "640653737458", "6406531113838"]
      },
      {
        id: "variance", concept: ["variance-along-components"], tone: 3, title: "Variance along a direction",
        spot: [R`"Variance along the first component"`, R`"Along the x-axis"`],
        formula: R`\htmlClass{nh-i1}{\text{Var}(w)} = \htmlClass{nh-i3}{w^\top}\,\htmlClass{nh-i2}{C}\,\htmlClass{nh-i3}{w}`,
        parts: [[R`Var`, R`Spread of the points along the direction.`, 1], [R`$C$`, R`Covariance.`, 2], [R`$w$`, R`A unit direction.`, 3]],
        tiny: { ask: R`$C = \begin{bmatrix}3&1\\1&3\end{bmatrix}$. What is the variance along the x-axis?`, answer: R`$w = (1,0)$, so the answer is $C_{11} = 3$.` },
        trick: R`Along a principal component the answer is its eigenvalue.`,
        trap: R`Divide $w$ by its length first.`,
        drill: ["640653668615", "640653825118", "640653825119", "6406531113839", "6406531297975", "6406531527891", "6406531951441", "6406532158944"]
      },
      {
        id: "explained", concept: ["explained-variance-compression"], tone: 4, title: "Share of variance and storage",
        spot: [R`"Capture at least 95% of the variance"`, R`"How many numbers are stored?"`],
        formula: R`\text{share}_m = \frac{\htmlClass{nh-i1}{\lambda_1 + \dots + \lambda_m}}{\htmlClass{nh-i4}{\lambda_1 + \dots + \lambda_d}}`,
        parts: [[R`$\lambda_1..\lambda_m$`, R`Variance kept.`, 1], [R`$\lambda_1..\lambda_d$`, R`Total variance.`, 4]],
        tiny: { ask: R`Eigenvalues 6, 3, 1. How many components keep at least 80%?`, answer: R`One keeps 60%, two keep 90%. So two.` },
        trick: R`Compressing $n$ points to $m$ numbers each stores $m(n + d)$ values: coordinates plus component vectors.`,
        trap: R`Sort the eigenvalues from large to small before adding.`,
        drill: ["640653668617", "640653668623", "640653995441", "6406531113833", "6406531297971"]
      },
      {
        id: "coords", concept: ["projections-pc-coordinates"], tone: 5, title: "Coordinates and reconstruction",
        spot: [R`"Coordinates of the point"`, R`"Projection onto the line"`],
        formula: R`\htmlClass{nh-i1}{\hat x} = (\htmlClass{nh-i3}{w^\top x})\,\htmlClass{nh-i2}{w}`,
        parts: [[R`$\hat x$`, R`The point rebuilt on the line.`, 1], [R`$w^\top x$`, R`One number: how far along $w$ the point sits.`, 3], [R`$w$`, R`Unit direction of the line.`, 2]],
        tiny: { ask: R`$x = (2,1)$ and $w = (0.6, 0.8)$. What is $\hat x$?`, answer: R`$w^\top x = 2$, so $\hat x = (1.2, 1.6)$.` },
        trick: R`The coordinate is a number; the reconstruction is a vector.`,
        trap: R`Add the mean back if the data was centred first.`,
        drill: ["640653737460", "640653737461", "640653825120", "640653995438", "6406531113832", "6406531951443", "6406531951444"]
      },
      {
        id: "error", concept: ["reconstruction-error-line-fitting"], tone: 5, title: "Reconstruction error",
        spot: [R`"Residual after projection"`, R`"Mean squared error of the line"`],
        formula: R`\htmlClass{nh-i5}{\text{error}} = \frac1n\sum_i \|\htmlClass{nh-i2}{x_i} - \htmlClass{nh-i1}{\hat x_i}\|^2 = \sum_{k>m} \htmlClass{nh-i4}{\lambda_k}`,
        parts: [[R`error`, R`Average squared gap to the rebuild.`, 5], [R`$x_i$`, R`The real point.`, 2], [R`$\hat x_i$`, R`The rebuilt point.`, 1], [R`$\lambda_k$`, R`The dropped eigenvalues.`, 4]],
        tiny: { ask: R`$x = (2,1)$ and $\hat x = (1.2, 1.6)$. What is the squared gap?`, answer: R`$0.8^2 + 0.6^2 = 1$.` },
        trick: R`Keeping the best line maximises variance and minimises this error: same choice.`,
        trap: R`The eigenvalue shortcut holds for centred data and principal components only.`,
        drill: ["640653825110", "640653995439", "640653995440", "6406531297976", "6406531297978", "6406531297979"]
      },
      {
        id: "rank", concept: ["rank-zero-eigenvalues"], tone: 2, title: "Rank and zero eigenvalues",
        spot: [R`"Lie in a k-dimensional subspace"`, R`"Number of zero eigenvalues"`],
        formula: R`\htmlClass{nh-i5}{\#\{\lambda = 0\}} \ge \htmlClass{nh-i2}{d} - \htmlClass{nh-i1}{r}`,
        parts: [[R`$\#\{\lambda = 0\}$`, R`Directions with no spread at all.`, 5], [R`$d$`, R`Number of features.`, 2], [R`$r$`, R`Dimension of the subspace that holds the points.`, 1]],
        tiny: { ask: R`5000 points of $\mathbb{R}^{50}$ lie in a 6-dimensional subspace. How many eigenvalues are zero at least?`, answer: R`$50 - 6 = 44$.` },
        trick: R`A rule linking the features, such as one feature being a sum of others, removes one direction.`,
        trap: R`More points do not fill the empty directions: thousands of points inside a small subspace still leave the same zeros.`,
        drill: ["6406531527883", "6406531527887", "6406531951435", "6406532158934"]
      }
    ]
  };

  A.cheat["q1-t2"] = {
    lookup: [
      [R`"Find k(x, y)" or "what is the feature map"`, R`Expand the kernel into matching products.`, "", "maps"],
      [R`"Is this a valid kernel?"`, R`Sums and products of kernels stay kernels; differences need not.`, "", "valid"],
      [R`"Which matrix can be K?"`, R`Symmetric with no negative eigenvalue.`, "", "gram"],
      [R`"Kernel PCA projection"`, R`Use the eigenvectors of K, not of the covariance.`, "", "dual"]
    ],
    cards: [
      {
        id: "maps", concept: ["feature-maps-kernel-values"], tone: 1, title: "Feature maps and kernel values",
        spot: [R`"Feature map"`, R`"Number of features"`],
        formula: R`\htmlClass{nh-i1}{k(x,y)} = \htmlClass{nh-i3}{\phi(x)}^\top \htmlClass{nh-i3}{\phi(y)}`,
        parts: [[R`$k(x,y)$`, R`One number computed from the raw inputs.`, 1], [R`$\phi$`, R`The bigger feature vector it stands for.`, 3]],
        tiny: { ask: R`The kernel $(x^\top y + 1)^3$ on 4 inputs. How many features?`, answer: R`$\binom{4+3}{3} = 35$.` },
        trick: R`A Gaussian kernel $e^{-\|x-y\|^2/2\sigma^2}$ equals 1 when $x = y$.`,
        trap: R`The $\sqrt2$ factors belong to $\phi$.`,
        drill: ["640653737463", "640653825114", "640653995444", "6406531297965", "6406531951436", "6406531951437", "6406532158939"]
      },
      {
        id: "valid", concept: ["valid-kernel-rules"], tone: 5, title: "Rules for valid kernels",
        spot: [R`"Is it a valid kernel?"`, R`Sum, product or difference of kernels`],
        formula: R`\htmlClass{nh-i3}{a}\,\htmlClass{nh-i1}{k_1} + \htmlClass{nh-i3}{b}\,\htmlClass{nh-i2}{k_2} \text{ and } \htmlClass{nh-i1}{k_1}\,\htmlClass{nh-i2}{k_2}`,
        parts: [[R`$k_1$`, R`A valid kernel.`, 1], [R`$k_2$`, R`Another valid kernel.`, 2], [R`$a, b$`, R`Weights that must not be negative.`, 3]],
        tiny: { ask: R`Is $k(x,y) = -x^\top y$ valid?`, answer: R`No. $k(x,x) = -\|x\|^2$ is negative.` },
        trick: R`A negative $k(x,x)$ rules a kernel out at once. Passing this test does not prove it is one.`,
        trap: R`A difference of two kernels can fail.`,
        drill: ["640653737462", "640653825111", "640653995442", "6406531113831", "6406531527884", "6406531951446", "6406532158941"]
      },
      {
        id: "gram", concept: ["gram-matrix-psd-centering"], tone: 2, title: "Gram matrix and centring",
        spot: [R`"Appropriate matrix K"`, R`"Centre the kernel matrix"`],
        formula: R`\htmlClass{nh-i1}{K} = \htmlClass{nh-i2}{X^\top X} \succeq 0`,
        parts: [[R`$K$`, R`Dot products between every pair of points.`, 1], [R`$X^\top X$`, R`One data point per column of $X$.`, 2]],
        tiny: { ask: R`Can $\begin{bmatrix}1&2\\2&1\end{bmatrix}$ be $K$?`, answer: R`No: its determinant is $-3$, so one eigenvalue is negative.` },
        trick: R`To centre $K$: subtract the row mean and the column mean, then add the overall mean.`,
        trap: R`A matrix of positive entries can still have a negative eigenvalue.`,
        drill: ["6406531113830", "6406531297966"]
      },
      {
        id: "eigen", concept: ["gram-vs-covariance-eigenpairs"], tone: 4, title: "Gram and covariance eigenpairs",
        spot: [R`"d much larger than n"`, R`"Which matrix gives the components?"`],
        formula: R`\htmlClass{nh-i1}{\lambda_C} = \frac{\htmlClass{nh-i2}{\lambda_K}}{\htmlClass{nh-i4}{n}}`,
        parts: [[R`$\lambda_C$`, R`Eigenvalue of $C = \tfrac1n XX^\top$.`, 1], [R`$\lambda_K$`, R`Eigenvalue of $K = X^\top X$.`, 2], [R`$n$`, R`Number of points.`, 4]],
        tiny: { ask: R`$n = 100$ and $K$ has eigenvalue 500. What is it in $C$?`, answer: R`$500/100 = 5$.` },
        trick: R`The two share all their non-zero eigenvalues, apart from that factor.`,
        trap: R`$K$ is $n \times n$ and $C$ is $d \times d$.`,
        drill: ["640653668621", "640653668622", "640653825113", "6406531527888", "6406531951447"]
      },
      {
        id: "dual", concept: ["kernel-pca-dual-projections"], tone: 3, title: "Kernel PCA projections",
        spot: [R`"Kernel PCA"`, R`"Write the component in terms of the data"`],
        formula: R`\htmlClass{nh-i1}{w^\top\phi(x_i)} = \sqrt{\htmlClass{nh-i4}{\lambda}}\,\htmlClass{nh-i3}{\alpha_i}`,
        parts: [[R`$w^\top\phi(x_i)$`, R`Coordinate of training point $i$.`, 1], [R`$\lambda$`, R`Eigenvalue of $K$.`, 4], [R`$\alpha_i$`, R`Entry $i$ of the unit eigenvector of $K$.`, 3]],
        tiny: { ask: R`$\lambda = 9$ and $\alpha_i = 0.5$. What is the coordinate?`, answer: R`$\sqrt9 \times 0.5 = 1.5$.` },
        trick: R`The component itself is $w = \phi(X)\alpha/\sqrt\lambda$.`,
        trap: R`Divide by $\sqrt\lambda$, or $w$ is not unit length.`,
        drill: ["640653737464", "640653995443", "6406531113829", "6406531297970"]
      }
    ]
  };

  A.cheat["q1-t3"] = {
    lookup: [
      [R`"Which cluster does this point join?"`, R`The nearest mean.`, "", "assign"],
      [R`"Run until convergence"`, R`Assign, update, repeat until no point moves.`, "", "run"],
      [R`"Probability of being chosen next"`, R`Squared distance to the nearest chosen mean, over their sum.`, "", "kpp"],
      [R`"Which statement is always true?"`, R`The objective never goes up.`, "", "properties"]
    ],
    cards: [
      {
        id: "assign", concept: ["cluster-assignment-geometry"], tone: 1, title: "Assign to the nearest mean",
        spot: [R`Means are given`, R`"Boundary between clusters"`],
        formula: R`\htmlClass{nh-i1}{z_i} = \arg\min_k \|\htmlClass{nh-i2}{x_i} - \htmlClass{nh-i3}{\mu_k}\|^2`,
        parts: [[R`$z_i$`, R`Cluster of point $i$.`, 1], [R`$x_i$`, R`The point.`, 2], [R`$\mu_k$`, R`Mean of cluster $k$.`, 3]],
        tiny: { ask: R`Means at 2 and 8. Where is the boundary?`, answer: R`Halfway, at 5.` },
        trick: R`The boundary between two means is their perpendicular bisector.`,
        trap: R`Decide with distance to the means, not to the nearest point.`,
        drill: ["640653668610", "640653668613", "6406531113828"]
      },
      {
        id: "update", concept: ["centroid-updates-objective-value"], tone: 3, title: "Update means and score",
        spot: [R`"Updated centroid"`, R`"Value of the objective"`],
        formula: R`\htmlClass{nh-i3}{\mu_k} = \frac{1}{\htmlClass{nh-i4}{n_k}}\sum_{z_i = k} \htmlClass{nh-i2}{x_i}`,
        parts: [[R`$\mu_k$`, R`The new mean.`, 3], [R`$n_k$`, R`Points in the cluster.`, 4], [R`$x_i$`, R`Those points.`, 2]],
        tiny: { ask: R`Cluster $\{1, 3, 8\}$. What are the new mean and its squared error?`, answer: R`Mean 4, error $9 + 1 + 16 = 26$.` },
        trick: R`The mean is the point that makes the squared error smallest.`,
        trap: R`Square each gap before adding.`,
        drill: ["640653668609", "640653737468", "640653995448", "6406532158936"]
      },
      {
        id: "run", concept: ["running-k-means-to-convergence"], tone: 2, title: "Run it to the end",
        spot: [R`Initial means and a small dataset`, R`"After convergence"`],
        formula: R`\htmlClass{nh-i1}{z} \to \htmlClass{nh-i3}{\mu} \to \htmlClass{nh-i1}{z} \to \dots`,
        parts: [[R`$z$`, R`Assign every point to its nearest mean.`, 1], [R`$\mu$`, R`Move each mean to the average of its points.`, 3]],
        tiny: { ask: R`Points $\{0,2,6,8\}$ with starting means 0 and 2. Where do the means end?`, answer: R`First $\{0\}, \{2,6,8\}$; then $\{0,2\}, \{6,8\}$. Means 1 and 7.` },
        trick: R`Stop when an assignment step changes nothing.`,
        trap: R`Finish all assignments before moving any mean.`,
        drill: ["640653737467", "640653825122", "640653825123", "6406531527894", "6406531527895", "6406531951449", "6406531951450"]
      },
      {
        id: "kpp", concept: ["k-means-initialization"], tone: 4, title: "K-means++ starting points",
        spot: [R`"k-means++"`, R`"Highest probability of being chosen"`],
        formula: R`\htmlClass{nh-i1}{P(x)} = \frac{\htmlClass{nh-i2}{d(x)^2}}{\htmlClass{nh-i4}{\sum d^2}}`,
        parts: [[R`$P(x)$`, R`Chance that $x$ is the next mean.`, 1], [R`$d(x)$`, R`Distance to the nearest mean already chosen.`, 2], [R`$\sum d^2$`, R`The same squared, added over all points.`, 4]],
        tiny: { ask: R`Distances 1, 2, 3 from the first mean. What is the chance of the farthest point?`, answer: R`$9/(1+4+9) = 9/14$.` },
        trick: R`A point already chosen has distance 0, so it cannot be picked again.`,
        trap: R`The farthest point is the most likely, not certain.`,
        drill: ["640653668612", "640653825115", "640653995446", "640653995447", "6406531113834", "6406531297963", "6406531527885", "6406531951438"]
      },
      {
        id: "properties", concept: ["convergence-objective-properties"], tone: 5, title: "What Lloyd promises",
        spot: [R`"Which is true of Lloyd's algorithm?"`, R`Comparing objective values`],
        formula: R`\htmlClass{nh-i5}{F(z^t, \mu^t)} \ge \htmlClass{nh-i2}{F(z^{t+1}, \mu^t)} \ge \htmlClass{nh-i3}{F(z^{t+1}, \mu^{t+1})}`,
        parts: [[R`$F(z^t,\mu^t)$`, R`Cost before the round.`, 5], [R`$F(z^{t+1},\mu^t)$`, R`Cost after reassigning.`, 2], [R`$F(z^{t+1},\mu^{t+1})$`, R`Cost after moving the means.`, 3]],
        tiny: { ask: R`With $K = n$, what is the smallest objective?`, answer: R`0: every point is its own mean.` },
        trick: R`It stops after finitely many rounds, since there are only finitely many groupings.`,
        trap: R`It can stop at a grouping that is not the best. A lower cost alone does not choose $K$.`,
        drill: ["640653737465", "6406531113827", "6406531297964", "6406531297968", "6406531527882", "6406531951434", "6406532158937", "6406532158938"]
      }
    ]
  };

  A.cheat["q1-t4"] = {
    lookup: [
      [R`"Write the log-likelihood"`, R`Add the log of the density of each point.`, "", "likelihood"],
      [R`"Maximum likelihood estimate"`, R`Differentiate the log-likelihood and set it to 0.`, "", "mle"],
      [R`A Beta prior with 0 and 1 data`, R`Add the ones to the first number and the zeros to the second.`, "", "beta"],
      [R`"Responsibility"`, R`Weight times density over their sum.`, "", "estep"]
    ],
    cards: [
      {
        id: "likelihood", concept: ["likelihood-log-likelihood"], tone: 1, title: "Likelihood and log-likelihood",
        spot: [R`"Log-likelihood of the dataset"`, R`A mixture density`],
        formula: R`\htmlClass{nh-i1}{\ell(\theta)} = \sum_i \ln \htmlClass{nh-i2}{f(x_i;\theta)}`,
        parts: [[R`$\ell(\theta)$`, R`How well $\theta$ explains all the data.`, 1], [R`$f(x_i;\theta)$`, R`Probability or density of one point.`, 2]],
        tiny: { ask: R`Two heads and one tail with $p = 0.5$. What is $\ell$?`, answer: R`$3\ln 0.5 \approx -2.08$.` },
        trick: R`Independent points multiply, so their logs add.`,
        trap: R`For a mixture the sum over components stays inside the log.`,
        drill: ["640653737471", "640653825125", "6406531527897", "6406531951452"]
      },
      {
        id: "mle", concept: ["maximum-likelihood-estimates"], tone: 2, title: "Maximum likelihood estimates",
        spot: [R`"MLE of"`, R`Counts or a named distribution`],
        formula: R`\htmlClass{nh-i1}{\hat\lambda_{\text{Exp}}} = \frac{1}{\htmlClass{nh-i3}{\bar x}}`,
        parts: [[R`$\hat\lambda$`, R`Rate of an exponential.`, 1], [R`$\bar x$`, R`Average of the data.`, 3]],
        tiny: { ask: R`Waiting times 1 and 3. What is $\hat\lambda$?`, answer: R`$\bar x = 2$, so $\hat\lambda = 0.5$.` },
        trick: R`Bernoulli: $\hat p = n_1/n$. Poisson: $\hat\lambda = \bar x$.`,
        trap: R`For the ends of a uniform, or the scale of a Pareto, the best value sits at an end of the data: do not differentiate blindly.`,
        drill: ["640653668614", "640653737472", "640653737469", "640653825126", "640653995449", "640653995451", "6406531113835", "6406531297972"]
      },
      {
        id: "beta", concept: ["beta-bernoulli-bayesian-estimation"], tone: 3, title: "Beta prior and posterior",
        spot: [R`"Beta(a, b) prior"`, R`"Posterior"`],
        formula: R`\text{Beta}(\htmlClass{nh-i2}{\alpha} + \htmlClass{nh-i3}{n_1},\; \htmlClass{nh-i5}{\beta} + \htmlClass{nh-i4}{n_0})`,
        parts: [[R`$\alpha$`, R`Prior count for 1.`, 2], [R`$n_1$`, R`Ones seen.`, 3], [R`$\beta$`, R`Prior count for 0.`, 5], [R`$n_0$`, R`Zeros seen.`, 4]],
        tiny: { ask: R`$\text{Beta}(2,2)$, then three 1s and one 0. Posterior and its mean?`, answer: R`$\text{Beta}(5,3)$, mean $5/8$.` },
        trick: R`Mean $a/(a+b)$. Mode $(a-1)/(a+b-2)$ when $a, b > 1$.`,
        trap: R`Check whether the question wants the mean or the mode.`,
        drill: ["640653668618", "640653737473", "640653825128", "640653825129", "6406531113841", "6406531113842", "6406531527886"]
      },
      {
        id: "estep", concept: ["e-step-responsibilities"], tone: 4, title: "E-step",
        spot: [R`"Responsibility"`, R`"Which component is this point assigned to?"`],
        formula: R`\htmlClass{nh-i1}{\lambda_k^i} = \frac{\htmlClass{nh-i2}{\pi_k}\,\htmlClass{nh-i3}{f_k(x_i)}}{\sum_j \htmlClass{nh-i2}{\pi_j}\,\htmlClass{nh-i3}{f_j(x_i)}}`,
        parts: [[R`$\lambda_k^i$`, R`Share of point $i$ given to component $k$.`, 1], [R`$\pi_k$`, R`Mixing weight.`, 2], [R`$f_k(x_i)$`, R`Density of the point under component $k$.`, 3]],
        tiny: { ask: R`$\pi = (0.5, 0.5)$, densities $0.2$ and $0.6$. What are the responsibilities?`, answer: R`$0.25$ and $0.75$.` },
        trick: R`Each point's responsibilities add to 1.`,
        trap: R`Keep the mixing weights in both the top and the bottom.`,
        drill: ["640653825116", "6406531113836", "6406531527898", "6406531951453", "6406531951454", "6406532158942", "6406532158943"]
      },
      {
        id: "mstep", concept: ["em-updates-gmm-parameters"], tone: 5, title: "M-step",
        spot: [R`"Updated mean" or "mixing weight"`, R`Responsibilities are given`],
        formula: R`\htmlClass{nh-i5}{\mu_k} = \frac{1}{\htmlClass{nh-i4}{N_k}}\sum_i \htmlClass{nh-i1}{\lambda_k^i}\,\htmlClass{nh-i2}{x_i}`,
        parts: [[R`$\mu_k$`, R`New mean of the component.`, 5], [R`$N_k$`, R`Sum of its responsibilities; $\pi_k = N_k/n$.`, 4], [R`$\lambda_k^i$`, R`Responsibility of point $i$.`, 1], [R`$x_i$`, R`The point.`, 2]],
        tiny: { ask: R`Points 1 and 3 with responsibilities $0.75$ and $0.25$. What are $\pi_k$ and $\mu_k$?`, answer: R`$N_k = 1$, so $\pi_k = 0.5$ and $\mu_k = 0.75 + 0.75 = 1.5$.` },
        trick: R`Every M-step formula is the usual one with each point counted by its responsibility.`,
        trap: R`Divide the mean by $N_k$, not by $n$.`,
        drill: ["640653668619", "640653995450", "6406531297967"]
      },
      {
        id: "convex", concept: ["convexity-gradient-descent"], tone: 2, title: "Convexity and gradient descent",
        spot: [R`"f is convex"`, R`"One gradient step"`],
        formula: R`\htmlClass{nh-i1}{f}\Big(\sum_i \htmlClass{nh-i3}{w_i}\,\htmlClass{nh-i2}{a_i}\Big) \le \sum_i \htmlClass{nh-i3}{w_i}\,\htmlClass{nh-i1}{f}(\htmlClass{nh-i2}{a_i})`,
        parts: [[R`$f$`, R`A convex function.`, 1], [R`$a_i$`, R`Inputs.`, 2], [R`$w_i$`, R`Weights that are not negative and add to 1.`, 3]],
        tiny: { ask: R`$f(x) = x^2$ with points 1 and 3, equal weights. Compare the two sides.`, answer: R`$f(2) = 4$ is at most $(1 + 9)/2 = 5$.` },
        trick: R`Gradient descent steps $w \leftarrow w - \eta f'(w)$; for a convex $f$ any flat point is a global minimum.`,
        trap: R`Weights that do not add to 1 break the inequality.`,
        drill: ["6406531297969", "6406532158940"]
      }
    ]
  };
}());
