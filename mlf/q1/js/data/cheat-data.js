/* Cheat sheet for MLF Quiz 1, written by hand; emit leaves it alone. Published: "cheat" is not in "coming" in site.json. A formula card: {id, concept: [toc.js ids], tone: 1-5, title, spot: [..], formula (\htmlClass{nh-i1}{..}),
 * parts: [[symbol, meaning, tone]], tiny: {ask, answer}, trick, trap, drill: [question ids, never from the newest paper]}. */
(function () {
  var A = window.APP, R = String.raw;
  A.cheat = A.cheat || {};
  A.cheat["q1-learning"] = {
    lookup: [
      [R`"Is this machine learning?"`, R`Ask who chose the rule: a typed rule is not learning.`, "", "name-the-task"],
      [R`"Which task is this?"`, R`Labels present? Then number: regression, class: classification. No labels: groups or fewer numbers.`, "", "name-the-task"],
      [R`$I(\text{A and B})$`, R`1 only when both parts are true.`, "", "name-the-task"]
    ],
    cards: [{
      id: "name-the-task", concept: ["supervised-unsupervised-and-rule-based-learning"], tone: 1, title: "Name the learning task",
      spot: [R`"Which technique applies?"`, R`"Which are supervised?"`],
      formula: R`\htmlClass{nh-i1}{\text{labels?}} \;\to\; \htmlClass{nh-i2}{\text{output?}} \;\to\; \htmlClass{nh-i3}{\text{task}}`,
      parts: [["labels", "Do training examples carry the answer?", 1], ["output", "A number, a class, groups, or fewer numbers.", 2], ["task", "Regression, classification, clustering or reduction.", 3]],
      tiny: { ask: R`Past homes with sale prices are used to price a new home. Which task?`, answer: R`Labels are prices and the output is a number: **regression**.` },
      trick: R`Read the output first, then check for labels.`,
      trap: R`Numeric inputs do not make it regression. The output decides.`,
      drill: ["6406531527589", "6406531298193", "640653827363", "6406531951389"]
    }]
  };
  A.cheat["q1-supervised"] = {
    lookup: [
      [R`"Squared loss" of a model`, R`Guess, subtract truth, square, then add (average if it says mean).`, "", "loss"],
      [R`"Best fit line"`, R`It passes through $(\bar x,\bar y)$ with slope $S_{xy}/S_{xx}$.`, "", "best-line"],
      [R`"Misclassification rate"`, R`Score each point, apply the step, count mismatches, divide by $n$.`, "", "classifier"]
    ],
    cards: [
      {
        id: "loss", concept: ["loss-functions-model-evaluation"], tone: 1, title: "Mean squared loss",
        spot: [R`"Find the loss of $f$"`, R`"Which model has smaller loss?"`],
        formula: R`\htmlClass{nh-i1}{L}=\tfrac{1}{\htmlClass{nh-i4}{n}}\sum(\htmlClass{nh-i2}{f(x_i)}-\htmlClass{nh-i3}{y_i})^2`,
        parts: [[R`$L$`, "One number: smaller is better.", 1], [R`$f(x_i)$`, "The model's guess.", 2], [R`$y_i$`, "The true value.", 3], [R`$n$`, "Number of points.", 4]],
        tiny: { ask: R`Guesses 2 and 5, truths 3 and 3. Mean squared loss?`, answer: R`Gaps $-1$ and $2$: $(1+4)/2=2.5$.` },
        trick: R`Stop comparing a model as soon as its running total passes the best one.`,
        trap: R`Sum, mean and largest gap are three different answers. Read which one is asked.`,
        drill: ["640653669183", "640653577680", "6406531951383", "6406531527596"]
      },
      {
        id: "best-line", concept: ["least-squares-method"], tone: 2, title: "Least squares line",
        spot: [R`A small table of x and y`, R`"Best fit line"`],
        formula: R`\htmlClass{nh-i1}{m}=\frac{\htmlClass{nh-i2}{S_{xy}}}{\htmlClass{nh-i3}{S_{xx}}},\quad \htmlClass{nh-i4}{c}=\bar y-m\bar x`,
        parts: [[R`$m$`, "Slope.", 1], [R`$S_{xy}$`, "Sum of products of centred x and y.", 2], [R`$S_{xx}$`, "Sum of squared centred x.", 3], [R`$c$`, "Intercept: makes the line pass through the means.", 4]],
        tiny: { ask: R`Points $(0,0)$, $(1,1)$, $(2,5)$. The line?`, answer: R`Means 1 and 2. $S_{xy}=2+0+3=5$, $S_{xx}=2$, so $\hat y=2.5x-0.5$.` },
        trick: R`Cross out every option that misses $(\bar x,\bar y)$.`,
        trap: R`Centre before multiplying.`,
        drill: ["640653669193", "640653737990", "640653827357", "6406531298183"]
      },
      {
        id: "classifier", concept: ["linear-classifiers-step-functions"], tone: 3, title: "Linear classifier by hand",
        spot: [R`Weights and a threshold`, R`"Misclassification rate"`],
        formula: R`\htmlClass{nh-i1}{\hat y}=I(\htmlClass{nh-i2}{w}^\top \htmlClass{nh-i3}{x}\ge \htmlClass{nh-i4}{t})`,
        parts: [[R`$\hat y$`, "Predicted class.", 1], [R`$w$`, "Weights.", 2], [R`$x$`, "Features.", 3], [R`$t$`, "Threshold.", 4]],
        tiny: { ask: R`$w=(1,2)$, $t=4$, $x=(2,1)$. Class?`, answer: R`Score $2+2=4$, which reaches 4: class 1.` },
        trick: R`Compute all scores once; changing the threshold needs no new scores.`,
        trap: R`Check the rule at exactly the threshold, and Sign(0).`,
        drill: ["640653827362", "6406531104757", "640653995430", "640653669182"]
      }
    ]
  };
  A.cheat["q1-dimensionality"] = {
    lookup: [
      [R`"Reconstruction error"`, R`Code, decode, square the gaps, average over points.`, "", "reconstruction"],
      [R`"Which pair is better?"`, R`The smaller reconstruction error.`, "", "reconstruction"]
    ],
    cards: [{
      id: "reconstruction", concept: ["encoder-decoder-models-reconstruction-error"], tone: 4, title: "Reconstruction error",
      spot: [R`An $f$ and a $g$`, R`"Compute the loss"`],
      formula: R`\htmlClass{nh-i1}{R}=\tfrac1{\htmlClass{nh-i4}{n}}\sum\lVert \htmlClass{nh-i2}{x_i}-\htmlClass{nh-i3}{g(f(x_i))}\rVert^2`,
      parts: [[R`$R$`, "What was lost, on average.", 1], [R`$x_i$`, "Original point.", 2], [R`$g(f(x_i))$`, "Rebuilt point.", 3], [R`$n$`, "Number of points, not coordinates.", 4]],
      tiny: { ask: R`$x=(1,5)$, average encoder, decoder $(u,u)$. Squared distance?`, answer: R`Rebuilt $(3,3)$: $4+4=8$.` },
      trick: R`Make columns: x, code, rebuilt, squared distance.`,
      trap: R`Divide by the number of points.`,
      drill: ["640653577681", "6406531527592", "6406532158897", "6406532158898"]
    }]
  };
  A.cheat["q1-spaces"] = {
    lookup: [
      [R`"Orthogonal", "projection", "length"`, R`Take dot products first.`, "", "dot"],
      [R`"Rank", "basis of the column space"`, R`Eliminate; take original columns at the leading positions.`, "", "rank"],
      [R`"Nullity"`, R`Columns minus rank.`, "", "rank"]
    ],
    cards: [
      {
        id: "dot", concept: ["vector-norms-inner-products-orthogonality-lines"], tone: 2, title: "Projection and right angles",
        spot: [R`Two vectors`, R`"Orthogonal" or "projection"`],
        formula: R`\text{proj}_{\htmlClass{nh-i2}{v}}\htmlClass{nh-i3}{a}=\htmlClass{nh-i1}{\frac{a^\top v}{v^\top v}}\,v`,
        parts: [["fraction", "How many copies of v.", 1], [R`$v$`, "The direction projected onto.", 2], [R`$a$`, "The vector being projected.", 3]],
        tiny: { ask: R`Project $(2,2)$ onto $(1,0)$.`, answer: R`$\frac{2}{1}(1,0)=(2,0)$.` },
        trick: R`Dot product 0 means both projections are zero.`,
        trap: R`Divide by $v^\top v$, the squared length.`,
        drill: ["6406531527591", "6406531951381", "6406532158894", "6406531104749"]
      },
      {
        id: "rank", concept: ["rank-nullity-the-four-fundamental-subspaces"], tone: 5, title: "Rank and nullity",
        spot: [R`A matrix`, R`"Rank", "nullity", "subspace"`],
        formula: R`\htmlClass{nh-i1}{\text{rank}}+\htmlClass{nh-i5}{\text{nullity}}=\htmlClass{nh-i4}{n}`,
        parts: [["rank", "Independent rows, equal to independent columns.", 1], ["nullity", "Dimension of the solutions of Ax = 0.", 5], [R`$n$`, "Number of columns.", 4]],
        tiny: { ask: R`A $3\times5$ matrix has rank 3. Nullity?`, answer: R`$5-3=2$.` },
        trick: R`For the left null space use the row count: rows minus rank.`,
        trap: R`Column basis comes from the original matrix, not the reduced one.`,
        drill: ["6406531104753", "6406532158892", "6406531951384", "6406531104751"]
      }
    ]
  };
  A.cheat["q1-projections"] = {
    lookup: [
      [R`"Projection onto a line"`, R`Copies $=a^\top b/a^\top a$, then copies times $a$.`, "", "line"],
      [R`"$Ax=b$ has no solution"`, R`Solve $A^\top A\hat x=A^\top b$; the projection is $A\hat x$.`, "", "plane"],
      [R`"Error vector"`, R`Point minus projection; it is square to the subspace.`, "", "plane"]
    ],
    cards: [
      {
        id: "line", concept: ["projections-onto-lines-subspaces"], tone: 1, title: "Project onto a line",
        spot: [R`"Projected onto the vector"`, R`"Projection matrix"`],
        formula: R`\htmlClass{nh-i1}{P}=\frac{\htmlClass{nh-i2}{aa^\top}}{\htmlClass{nh-i3}{a^\top a}}`,
        parts: [[R`$P$`, "Sends any vector to the line.", 1], [R`$aa^\top$`, "A grid: the direction times itself.", 2], [R`$a^\top a$`, "One number: the squared length.", 3]],
        tiny: { ask: R`$a=(3,1)$, $b=(2,4)$. Projection?`, answer: R`$a^\top b=10$, $a^\top a=10$: one copy, $(3,1)$.` },
        trick: R`Do not build $P$ if only one vector is projected.`,
        trap: R`Divide by the squared length, not the length.`,
        drill: ["640653995426", "6406531104750", "640653827356", "6406532158888"]
      },
      {
        id: "plane", concept: ["projections-onto-lines-subspaces"], tone: 2, title: "Least squares on a subspace",
        spot: [R`A span of two vectors`, R`"Least square approximation"`],
        formula: R`\htmlClass{nh-i1}{A^\top A}\,\htmlClass{nh-i2}{\hat x}=\htmlClass{nh-i3}{A^\top b},\quad \htmlClass{nh-i4}{p}=A\hat x`,
        parts: [[R`$A^\top A$`, "Dot products between the columns.", 1], [R`$\hat x$`, "Best amounts of each column.", 2], [R`$A^\top b$`, "Each column dotted with the target.", 3], [R`$p$`, "The projection itself.", 4]],
        tiny: { ask: R`Columns $(1,1,0)$, $(0,0,1)$, $b=(3,1,5)$. $p$?`, answer: R`The columns are square: amounts $2$ and $5$, so $p=(2,2,5)$.` },
        trick: R`Check the answer: $b-p$ must dot to 0 with every column.`,
        trap: R`Adding separate line projections needs the columns at right angles.`,
        drill: ["640653577689", "640653669191", "640653669192", "640653577688"]
      }
    ]
  };
  A.cheat["q1-eigen"] = {
    lookup: [
      [R`"Find the eigenvalues"`, R`Two by two: $\lambda^2-(\text{trace})\lambda+\det=0$.`, "", "pairs"],
      [R`"Find $P$ with $P^{-1}AP$ diagonal"`, R`Columns of $P$ are eigenvectors.`, "", "diagonal"],
      [R`"Symmetric" or "orthogonal"`, R`Use the guarantee before computing.`, "", "shapes"]
    ],
    cards: [
      {
        id: "pairs", concept: ["eigenvalues-eigenvectors-computation-and"], tone: 1, title: "Eigenpairs",
        spot: [R`"Eigenvector"`, R`Unknown letters and a given vector`],
        formula: R`\htmlClass{nh-i1}{A}\htmlClass{nh-i2}{v}=\htmlClass{nh-i3}{\lambda}\htmlClass{nh-i2}{v}`,
        parts: [[R`$A$`, "The matrix.", 1], [R`$v$`, "A direction, never zero.", 2], [R`$\lambda$`, "Its stretch factor.", 3]],
        tiny: { ask: R`Rows $(5,1)$, $(1,5)$. Eigenvalues?`, answer: R`Trace 10, determinant 24: $6$ and $4$.` },
        trick: R`They add to the trace and multiply to the determinant.`,
        trap: R`A repeated eigenvalue may have only one direction.`,
        drill: ["640653669195", "640653827351", "6406532158895", "6406531951397"]
      },
      {
        id: "diagonal", concept: ["diagonalization-matrix-powers-similarity"], tone: 2, title: "Diagonalize",
        spot: [R`A high power of $A$`, R`"Is it diagonalizable?"`],
        formula: R`\htmlClass{nh-i1}{A}=\htmlClass{nh-i2}{P}\htmlClass{nh-i3}{D}\htmlClass{nh-i4}{P^{-1}}`,
        parts: [[R`$A$`, "Original matrix.", 1], [R`$P$`, "Eigenvectors as columns.", 2], [R`$D$`, "Eigenvalues, same order.", 3], [R`$P^{-1}$`, "Reads off the amounts.", 4]],
        tiny: { ask: R`Eigenvalues 2 and 3. Trace of $A^2$?`, answer: R`$4+9=13$.` },
        trick: R`n different eigenvalues is enough.`,
        trap: R`Count n minus rank of $A-\lambda I$ when one repeats.`,
        drill: ["640653669194", "640653995425", "6406531104759", "6406531951382"]
      },
      {
        id: "shapes", concept: ["symmetric-orthogonal-hermitian-unitary-matrices"], tone: 5, title: "Special matrices",
        spot: [R`$A^\top=A$`, R`Complex entries, $A^*$`],
        formula: R`\begin{gathered}\htmlClass{nh-i1}{A^\top=A}\Rightarrow A=\htmlClass{nh-i2}{Q}\htmlClass{nh-i3}{D}Q^\top\\ \htmlClass{nh-i4}{Q^\top Q=I}\end{gathered}`,
        parts: [[R`$A^\top=A$`, "Real symmetric.", 1], [R`$Q$`, "Perpendicular unit eigenvectors.", 2], [R`$D$`, "Real eigenvalues.", 3], [R`$Q^\top Q=I$`, "Q keeps lengths.", 4]],
        tiny: { ask: R`Symmetric, eigenvector $(3,4)$. The other direction?`, answer: R`Square to it: $(4,-3)$.` },
        trick: R`Hermitian means equal to its conjugate transpose.`,
        trap: R`Complex symmetric is not Hermitian.`,
        drill: ["6406531298187", "6406532158889", "640653737988", "6406531298185"]
      }
    ]
  };
  A.cheat["q1-calculus"] = {
    lookup: [
      [R`"Continuous for all x"`, R`Make both formulas agree at the joint.`, "", "continuity"],
      [R`"Differentiable at c"`, R`Same value and same slope from both sides.`, "", "slope"],
      [R`A limit that gives $0/0$`, R`Factor, or use top slope over bottom slope.`, "", "continuity"]
    ],
    cards: [
      {
        id: "continuity", concept: ["continuity-differentiability-of-functions", "sequences-limits"], tone: 1, title: "Continuity",
        spot: [R`A function in two pieces`, R`"Finite limit"`],
        formula: R`\htmlClass{nh-i1}{\lim_{c^-}f}=\htmlClass{nh-i2}{\lim_{c^+}f}=\htmlClass{nh-i3}{f(c)}`,
        parts: [[R`$c^-$`, "From below.", 1], [R`$c^+$`, "From above.", 2], [R`$f(c)$`, "The value there.", 3]],
        tiny: { ask: R`$4x$ for $x<2$, $x+k$ for $x\ge2$. Continuous $k$?`, answer: R`$8=2+k$, so $k=6$.` },
        trick: R`Only the joint can break.`,
        trap: R`$0/0$ does not mean there is no limit.`,
        drill: ["640653577683", "640653995432", "640653995433", "6406531298191"]
      },
      {
        id: "slope", concept: ["derivatives-tangent-lines", "continuity-differentiability-of-functions"], tone: 2, title: "Differentiability",
        spot: [R`"Tangent to the line"`, R`Absolute values`],
        formula: R`\htmlClass{nh-i1}{y}=\htmlClass{nh-i2}{f(c)}+\htmlClass{nh-i3}{f'(c)}(x-c)`,
        parts: [[R`$y$`, "The tangent line.", 1], [R`$f(c)$`, "Value at the touching point.", 2], [R`$f'(c)$`, "Slope there.", 3]],
        tiny: { ask: R`Tangent to $x^2$ at $x=4$?`, answer: R`Value 16, slope 8: $y=8x-16$.` },
        trick: R`Differentiable forces continuous; check values too.`,
        trap: R`The inner slope of $e^{-x}$ is $-1$.`,
        drill: ["640653827358", "6406531298194", "6406531951385", "640653669185"]
      }
    ]
  };
  A.cheat["q1-optimization"] = {
    lookup: [
      [R`"Linear approximation around"`, R`Value there plus each slope times its step.`, "", "flat"],
      [R`"Directional derivative"`, R`Gradient dot a direction of length 1.`, "", "direction"],
      [R`"The algorithm converges to"`, R`Write one update and see what it multiplies by.`, "", "descent"]
    ],
    cards: [
      {
        id: "flat", concept: ["taylor-series-linear-quadratic-approximations"], tone: 1, title: "Linear approximation",
        spot: [R`"Approximate near"`, R`$L_{a}[f]$`],
        formula: R`\htmlClass{nh-i1}{L}=\htmlClass{nh-i2}{f(a)}+\htmlClass{nh-i3}{\nabla f(a)}\cdot\htmlClass{nh-i4}{(x-a)}`,
        parts: [[R`$L$`, "The flat stand-in.", 1], [R`$f(a)$`, "Value at the easy point.", 2], [R`$\nabla f(a)$`, "Slopes there, as numbers.", 3], [R`$x-a$`, "The steps.", 4]],
        tiny: { ask: R`$\sqrt{50}$ from 49?`, answer: R`$7+1/14\approx7.0714$.` },
        trick: R`Second order: add half the second derivative times step squared.`,
        trap: R`Steps are $x-a$, not $x$.`,
        drill: ["6406531298192", "640653737995", "6406531104745", "640653669187"]
      },
      {
        id: "direction", concept: ["gradients-directional-derivatives"], tone: 2, title: "Directional derivative",
        spot: [R`"In the direction of"`, R`"Maximum rate of change"`],
        formula: R`\htmlClass{nh-i1}{D_uf}=\htmlClass{nh-i2}{\nabla f}\cdot\htmlClass{nh-i3}{u}`,
        parts: [[R`$D_uf$`, "One number: the slope that way.", 1], [R`$\nabla f$`, "The partial slopes.", 2], [R`$u$`, "Unit direction.", 3]],
        tiny: { ask: R`$\nabla f=(5,12)$. Largest slope?`, answer: R`$\sqrt{25+144}=13$.` },
        trick: R`Zero slope is at a right angle to the gradient.`,
        trap: R`Make the direction length 1 first.`,
        drill: ["640653577682", "640653669186", "6406532158887", "640653995435"]
      },
      {
        id: "descent", concept: ["gradient-descent-algorithm"], tone: 3, title: "Gradient descent",
        spot: [R`A step size $h$`, R`$X_{n+1}=X_n-\dots$`],
        formula: R`\htmlClass{nh-i1}{x_{n+1}}=\htmlClass{nh-i2}{x_n}-\htmlClass{nh-i3}{h}\,\htmlClass{nh-i4}{\nabla f(x_n)}`,
        parts: [[R`$x_{n+1}$`, "Next point.", 1], [R`$x_n$`, "Current point.", 2], [R`$h$`, "Step size.", 3], [R`$\nabla f(x_n)$`, "Uphill arrow here.", 4]],
        tiny: { ask: R`$f=x^2$, $h=0.1$, $x=5$. Next?`, answer: R`$5-0.1\times10=4$.` },
        trick: R`For $x^2$ each round multiplies by $1-2h$.`,
        trap: R`Subtract: adding climbs.`,
        drill: ["640653577685"]
      }
    ]
  };
}());
