/* Cheat sheet for MLF End term, written by hand; emit leaves it alone. To publish it, fill every topic and take "cheat" out of
 * "coming" in site.json. A formula card: {id, concept: [toc.js ids], tone: 1-5, title, spot: [..], formula (\htmlClass{nh-i1}{..}),
 * parts: [[symbol, meaning, tone]], tiny: {ask, answer}, trick, trap, drill: [question ids, never from the newest paper]}. */
(function () {
  var A = window.APP, R = String.raw;
  A.cheat = A.cheat || {};
  A.cheat["et-supervised"] = {
    lookup: [
      [R`"Mean squared loss" or "MSE"`, R`Guess, subtract the target, square, average.`, "", "squared-loss"],
      [R`"Average misclassification loss"`, R`Score, step, count mistakes, divide by the rows.`, "", "zero-one"],
      [R`"Minimises the sum of squared errors"`, R`Solve XᵀXw = Xᵀy.`, "", "normal-equations"]
    ],
    cards: [
      {
        id: "squared-loss", concept: ["loss-functions-model-evaluation"], tone: 1, title: "Mean squared loss",
        spot: [R`A formula f and a list of (x, y) rows`, R`X random and Y built from X`],
        formula: R`\frac{1}{\htmlClass{nh-i4}{n}}\sum(\htmlClass{nh-i1}{f(x_i)}-\htmlClass{nh-i2}{y_i})^2`,
        parts: [[R`$f(x_i)$`, "The guess for row i.", 1], [R`$y_i$`, "The target of row i.", 2], [R`$n$`, "The number of rows.", 4]],
        tiny: { ask: R`f(x) = 3x on the points (1, 4) and (2, 4). Mean squared loss?`, answer: R`Errors $-1$ and $2$; $(1+4)/2=2.5$.` },
        trick: R`With random X, simplify $f(X)-Y$ first; X often cancels.`,
        trap: R`Square each error before adding.`,
        drill: ["640653359360", "640653451647", "640653455046", "640653695867", "640653902492", "640653903870"]
      },
      {
        id: "zero-one", concept: ["linear-classifiers-step-functions"], tone: 2, title: "Loss of a linear classifier",
        spot: [R`A score and a rule with ≥ 0`, R`"Average loss" for classes`],
        formula: R`\htmlClass{nh-i5}{\text{loss}}=\frac{\#\{\htmlClass{nh-i2}{h(x_i)}\ne \htmlClass{nh-i3}{y_i}\}}{n}`,
        parts: [[R`$h(x_i)$`, "The class after the step.", 2], [R`$y_i$`, "The true class.", 3], ["loss", "Share of rows that are wrong.", 5]],
        tiny: { ask: R`Predict 1 if $x_1-x_2\ge0$. Rows (2, 1) true 1 and (1, 1) true 0. Loss?`, answer: R`Scores 1 and 0 both give 1, so one of two is wrong: $0.5$.` },
        trick: R`A score of exactly 0 goes where the ≥ sits.`,
        trap: R`Do not average the scores.`,
        drill: ["6406531852141", "6406532128255"]
      },
      {
        id: "normal-equations", concept: ["least-squares-method"], tone: 3, title: "Least squares weights",
        spot: [R`A data matrix X and targets y`, R`"minimum value of the loss"`],
        formula: R`\htmlClass{nh-i2}{X^\top X}\,\htmlClass{nh-i3}{w}=\htmlClass{nh-i1}{X^\top y}`,
        parts: [[R`$X^\top y$`, "Each column dotted with y.", 1], [R`$X^\top X$`, "Each column dotted with each column.", 2], [R`$w$`, "The weights being solved for.", 3]],
        tiny: { ask: R`One column $(1,3)$ and targets $(2,4)$. Best $w$?`, answer: R`$X^\top X=10$, $X^\top y=14$, so $w=1.4$.` },
        trick: R`Smallest loss is 0 only if $Xw=y$ row by row.`,
        trap: R`$X^\top y$ alone is not the answer.`,
        drill: ["6406531861960", "6406532125859"]
      }
    ]
  };
  A.cheat["et-multivariable"] = {
    lookup: [
      [R`"Directional derivative" or "fastest rate"`, R`Gradient dotted with unit v; fastest rate is ‖∇f‖.`, "", "directional"],
      [R`"Linear approximation" or "first-order Taylor"`, R`f(a) + ∇f(a)ᵀ(x − a).`, "", "linear-approx"],
      [R`"Hessian matrix"`, R`Square table of second partials; symmetric when smooth.`, "", "hessian-card"],
      [R`"One/two steps of gradient descent"`, R`xₜ₊₁ = xₜ − η∇f(xₜ).`, "", "grad-descent"]
    ],
    cards: [
      {
        id: "directional", concept: ["gradients-directional-derivatives"], tone: 1, title: "Directional derivative",
        spot: [R`A function f, point P, and direction v`, R`"fastest rate of increase"`],
        formula: R`D_u f = \htmlClass{nh-i1}{\nabla f} \cdot \htmlClass{nh-i2}{\frac{v}{\|v\|}}`,
        parts: [[R`$\nabla f$`, "Vector of partial derivatives at P.", 1], [R`$v/\|v\|$`, "Unit vector along direction v.", 2]],
        tiny: { ask: R`$\nabla f = (3, 4)$ along $v = (2, 0)$. Directional derivative?`, answer: R`Unit vector $(1, 0)$ gives $(3, 4)\cdot(1, 0)=3$; fastest rise is $5$.` },
        trick: R`Always divide v by its length first; fastest increase is just ‖∇f‖.`,
        trap: R`Dotting with unnormalized v scales the slope by ‖v‖.`,
        drill: ["640653609064", "640653609065", "6406531861961"]
      },
      {
        id: "linear-approx", concept: ["taylor-series-linear-quadratic-approximations"], tone: 2, title: "Linear approximation",
        spot: [R`"Linear approximation around a"`, R`"First-order Taylor expansion"`],
        formula: R`L(x) = \htmlClass{nh-i1}{f(a)} + \htmlClass{nh-i2}{\nabla f(a)^\top}(\htmlClass{nh-i3}{x - a})`,
        parts: [[R`$f(a)$`, "Height at the anchor point.", 1], [R`$\nabla f(a)$`, "Gradient at the anchor point.", 2], [R`$x - a$`, "Displacement from anchor to target.", 3]],
        tiny: { ask: R`$f(1, 2) = 10$, $\nabla f(1, 2) = (3, -2)$. Estimate $f(2, 1)$.`, answer: R`Step $(1, -1)$ gives $10 + 3 + 2 = 15$.` },
        trick: R`Check L(a) = f(a) after expanding into ax + by + c.`,
        trap: R`Never evaluate derivatives at the query point x instead of anchor a.`,
        drill: ["640653359362", "640653359363", "640653359364", "640653566400", "640653566406", "640653697660", "6406532125862"]
      },
      {
        id: "hessian-card", concept: ["hessians-second-partial-derivatives"], tone: 3, title: "Hessian matrix",
        spot: [R`"Find the Hessian at a point"`, R`Second partial derivatives`],
        formula: R`\htmlClass{nh-i1}{H_{ij}} = \frac{\partial^2 f}{\htmlClass{nh-i2}{\partial x_i\,\partial x_j}}`,
        parts: [[R`$H_{ij}$`, "Row i, column j curvature entry.", 1], [R`$\partial x_i\,\partial x_j$`, "Differentiate by xⱼ then xᵢ.", 2]],
        tiny: { ask: R`$f(x, y) = 5x^2 + 3xy + 4y^2$. Entry $H_{12}$?`, answer: R`$\partial(10x+3y)/\partial y = 3$.` },
        trick: R`Smooth Hessians are symmetric: eliminate any non-symmetric option first.`,
        trap: R`Plugging in coordinates before differentiating turns every term to zero.`,
        drill: ["640653359373"]
      },
      {
        id: "grad-descent", concept: ["gradient-descent-algorithm"], tone: 4, title: "Gradient descent step",
        spot: [R`"After one/two iterations of gradient descent"`, R`Step size η and initial guess`],
        formula: R`\htmlClass{nh-i1}{x_{t+1}} = \htmlClass{nh-i2}{x_t} - \htmlClass{nh-i3}{\eta}\,\htmlClass{nh-i4}{\nabla f(x_t)}`,
        parts: [[R`$x_{t+1}$`, "Updated point.", 1], [R`$x_t$`, "Current point.", 2], [R`$\eta$`, "Positive step size.", 3], [R`$\nabla f(x_t)$`, "Fresh gradient at xₜ.", 4]],
        tiny: { ask: R`$f(x) = x^2$, $x_0 = 4$, $\eta = 0.25$. Find $x_1$.`, answer: R`$4 - 0.25(8) = 2$.` },
        trick: R`Recompute ∇f fresh at each iterate; if asked for f(x₂), plug x₂ back into f.`,
        trap: R`Using +η∇f climbs uphill instead of walking down.`,
        drill: ["640653359374", "640653451659", "640653451662", "640653455058", "640653455061", "640653609071", "640653609072", "6406531040147", "6406531043338", "6406531231494", "6406531252046", "6406531852158", "6406531852159"]
      }
    ]
  };
  A.cheat["et-eigen"] = {
    "lookup": [
      [
        "\"Eigenvalues of A², A⁻¹, A − cI\"",
        "Do the same to each eigenvalue.",
        "",
        "eigenvalues"
      ],
      [
        "\"Aⁿ\" or \"diagonalisable\"",
        "Count independent eigenvectors.",
        "",
        "powers"
      ],
      [
        "\"Hermitian\", \"unitary\"",
        "Test A* = A and A*A = I.",
        "",
        "patterns"
      ],
      [
        "\"positive definite\"",
        "Leading minors or eigenvalue signs.",
        "",
        "definite"
      ],
      [
        "\"singular values\"",
        "Square roots of eigenvalues of AᵀA.",
        "",
        "singular"
      ]
    ],
    "cards": [
      {
        "id": "eigenvalues",
        "concept": ["eigenvalues-eigenvectors-computation-and"],
        "tone": 1,
        "title": "Trace and determinant",
        "spot": [
          "A small matrix",
          "\"eigenvalues of\" a function of A"
        ],
        "formula": "\\htmlClass{nh-i1}{\\sum\\lambda}=\\text{trace},\\quad\\htmlClass{nh-i2}{\\prod\\lambda}=\\det",
        "parts": [
          [
            "$\\sum\\lambda$",
            "Sum of eigenvalues = sum of the diagonal.",
            1
          ],
          [
            "$\\prod\\lambda$",
            "Product of eigenvalues = determinant.",
            2
          ]
        ],
        "tiny": {
          "ask": "Eigenvalues of rows $(4,1),(2,3)$?",
          "answer": "Sum 7, product 10: 5 and 2."
        },
        "trick": "Triangular? Read the diagonal.",
        "trap": "A shift by cI moves every eigenvalue.",
        "drill": [
          "640653359365",
          "640653359368",
          "640653566402",
          "640653695874",
          "640653697666",
          "640653902485",
          "640653903863",
          "6406531040139",
          "6406531043330",
          "6406531423275",
          "6406531852143",
          "6406532128256"
        ]
      },
      {
        "id": "powers",
        "concept": ["diagonalization-matrix-powers-similarity"],
        "tone": 2,
        "title": "Powers of a matrix",
        "spot": [
          "\"Aⁿ\"",
          "\"diagonalisable\""
        ],
        "formula": "\\htmlClass{nh-i3}{A}^n=P\\,\\htmlClass{nh-i1}{D^n}\\,\\htmlClass{nh-i5}{P^{-1}}",
        "parts": [
          [
            "$A$",
            "The matrix.",
            3
          ],
          [
            "$D^n$",
            "Each eigenvalue to the power n.",
            1
          ],
          [
            "$P^{-1}$",
            "P holds the eigenvectors; this undoes it.",
            5
          ]
        ],
        "tiny": {
          "ask": "Eigenvalues 1 and 3. Trace of $A^2$?",
          "answer": "$1+9=10$."
        },
        "trick": "n different eigenvalues are enough.",
        "trap": "Invertible and diagonalisable differ.",
        "drill": [
          "640653566403"
        ]
      },
      {
        "id": "patterns",
        "concept": ["symmetric-orthogonal-hermitian-unitary-matrices"],
        "tone": 3,
        "title": "Hermitian and unitary",
        "spot": [
          "Entries with i",
          "\"which are true\" about a named kind"
        ],
        "formula": "\\htmlClass{nh-i2}{A^*=A}\\qquad\\htmlClass{nh-i4}{A^*A=I}",
        "parts": [
          [
            "$A^*=A$",
            "Hermitian: eigenvalues are real.",
            2
          ],
          [
            "$A^*A=I$",
            "Unitary: every eigenvalue has size 1.",
            4
          ]
        ],
        "tiny": {
          "ask": "Is rows $(i,0),(0,1)$ Hermitian or unitary?",
          "answer": "Unitary only."
        },
        "trick": "Conjugate, then transpose.",
        "trap": "Hermitian can have rank 0.",
        "drill": [
          "640653451652",
          "640653455051",
          "640653609067",
          "640653609068",
          "6406531040138",
          "6406531043329",
          "6406531423276",
          "6406531852140",
          "6406532128251"
        ]
      },
      {
        "id": "definite",
        "concept": ["quadratic-forms-definiteness-of-matrices"],
        "tone": 4,
        "title": "Positive definite",
        "spot": [
          "A quadratic form in x₁, x₂",
          "\"for which k\""
        ],
        "formula": "\\htmlClass{nh-i1}{x^\\top Ax}>0\\;\\Leftrightarrow\\;\\htmlClass{nh-i2}{\\lambda_i>0}",
        "parts": [
          [
            "$x^\\top Ax$",
            "The value of the form.",
            1
          ],
          [
            "$\\lambda_i>0$",
            "Every eigenvalue positive.",
            2
          ]
        ],
        "tiny": {
          "ask": "Rows $(1,3),(3,5)$: definite?",
          "answer": "$\\det=-4<0$: indefinite."
        },
        "trick": "Halve the cross term.",
        "trap": "Semidefinite allows 0.",
        "drill": [
          "640653359367",
          "640653451653",
          "640653455052",
          "640653566404",
          "640653695873",
          "640653697667",
          "640653815542",
          "6406531040137",
          "6406531043328",
          "6406532125860",
          "6406532128250"
        ]
      },
      {
        "id": "singular",
        "concept": ["singular-value-decomposition-fundamental"],
        "tone": 5,
        "title": "Singular values",
        "spot": [
          "\"singular value\"",
          "A non-square matrix"
        ],
        "formula": "\\htmlClass{nh-i5}{\\sigma}=\\sqrt{\\htmlClass{nh-i2}{\\lambda(A^\\top A)}}",
        "parts": [
          [
            "$\\sigma$",
            "A singular value, never negative.",
            5
          ],
          [
            "$\\lambda(A^\\top A)$",
            "Eigenvalues of the symmetric product.",
            2
          ]
        ],
        "tiny": {
          "ask": "Rows $(1,1),(1,1)$?",
          "answer": "$A^\\top A$ has 4 and 0, so 2 and 0."
        },
        "trick": "cA scales σ by |c|.",
        "trap": "σ is never negative.",
        "drill": [
          "640653609069",
          "6406531231485",
          "6406531252038",
          "6406532125863"
        ]
      }
    ]
  };
  A.cheat["et-spaces"] = {
    lookup: [
      [R`"Orthogonal vectors", "length of"`, R`Squared lengths add; multipliers are squared too.`, "", "length"],
      [R`"Minimum distance from a point to the plane"`, R`|p·n − d| over ‖n‖.`, "", "plane"],
      [R`"Rank", "nullity", "column space"`, R`Write rows, columns and rank first.`, "", "rank"],
      [R`"Find the null space"`, R`Test each option on every row, or eliminate.`, "", "null"]
    ],
    cards: [
      {
        id: "length", concept: ["vector-norms-inner-products"], tone: 1, title: "Length at right angles",
        spot: [R`"orthogonal"`, R`"dot product equals the product of lengths"`],
        formula: R`\lVert au+bv\rVert^2=\htmlClass{nh-i1}{a^2\lVert u\rVert^2}+\htmlClass{nh-i2}{b^2\lVert v\rVert^2}+\htmlClass{nh-i5}{2ab\,u\cdot v}`,
        parts: [[R`$a^2\lVert u\rVert^2$`, "Square of the first piece.", 1], [R`$b^2\lVert v\rVert^2$`, "Square of the second piece.", 2], [R`$2ab\,u\cdot v$`, "Zero when u and v are at right angles.", 5]],
        tiny: { ask: R`$u\perp v$, lengths 4 and 3. $\lVert u+v\rVert$?`, answer: R`$\sqrt{16+9}=5$.` },
        trick: R`A dot product equal to the product of lengths means parallel.`,
        trap: R`Minus signs vanish on squaring.`,
        drill: ["640653359366", "6406532125861"]
      },
      {
        id: "plane", concept: ["distance-to-a-plane"], tone: 2, title: "Distance to a plane",
        spot: [R`A plane r·n = d`, R`"minimum distance"`],
        formula: R`\frac{\lvert\htmlClass{nh-i1}{p\cdot n}-\htmlClass{nh-i2}{d}\rvert}{\htmlClass{nh-i3}{\lVert n\rVert}}`,
        parts: [[R`$p\cdot n$`, "The point put into the left side.", 1], [R`$d$`, "The plane's right side.", 2], [R`$\lVert n\rVert$`, "1 if n is a unit vector.", 3]],
        tiny: { ask: R`Distance of $(0,0,1)$ from $z=4$?`, answer: R`$\lvert1-4\rvert/1=3$.` },
        trick: R`Check the length of n before dividing.`,
        trap: R`Do not forget to subtract d.`,
        drill: ["640653359372"]
      },
      {
        id: "rank", concept: ["rank-nullity-fundamental-subspaces"], tone: 5, title: "Rank and the four subspaces",
        spot: [R`A shape and a rank`, R`"for which b is Ax = b solvable"`],
        formula: R`\htmlClass{nh-i1}{r}+\htmlClass{nh-i5}{\text{nullity}}=\htmlClass{nh-i4}{n}`,
        parts: [[R`$r$`, "Independent columns, equal to independent rows.", 1], ["nullity", "Dimension of the solutions of Ax = 0.", 5], [R`$n$`, "Number of columns.", 4]],
        tiny: { ask: R`A $4\times6$ matrix has rank 4. Nullity and left nullity?`, answer: R`$6-4=2$ and $4-4=0$.` },
        trick: R`b must obey every relation the rows obey.`,
        trap: R`Equal dimension does not mean the same space.`,
        drill: ["640653451651", "640653455049", "640653455050", "640653566401", "640653609066", "6406531861963"]
      },
      {
        id: "null", concept: ["null-space-column-space"], tone: 3, title: "Null space and column space",
        spot: [R`A small matrix of numbers`, R`Options written as spans`],
        formula: R`\htmlClass{nh-i2}{A}\htmlClass{nh-i3}{x}=\htmlClass{nh-i1}{0}`,
        parts: [[R`$A$`, "Eliminate it; pivots give the rank.", 2], [R`$x$`, "Give free variables a value, solve upwards.", 3], [R`$0$`, "Every row dotted with x must give it.", 1]],
        tiny: { ask: R`Rows $(1,1),(2,2)$. Null space?`, answer: R`$x+y=0$: the line along $(1,-1)$.` },
        trick: R`Column space: the original columns holding pivots.`,
        trap: R`A pivot in every column means only the zero vector.`,
        drill: ["640653695875", "640653697665", "640653902494", "640653903872"]
      }
    ]
  };
  A.cheat["et-convexity"] = { lookup: [], cards: [] };
  A.cheat["et-probability"] = {
    lookup: [
      [R`"Are events independent?" or "P(A | B)"`, R`Check P(A ∩ B) = P(A)P(B); shrink space to B.`, "", "independence"],
      [R`"Binomial variance" or "Bernoulli sum"`, R`Var = np(1 − p).`, "", "binomial-var"],
      [R`"PDF / CDF / Exponential mean"`, R`∫f = 1; Exp mean μ means λ = 1/μ.`, "", "exp-survival"],
      [R`"E(aX + bY)" or "Var(X + Y)"`, R`Linearity always; Var adds 2Cov(X, Y).`, "", "var-sum"]
    ],
    cards: [
      {
        id: "independence", concept: ["events-independence-conditional-probability"], tone: 1, title: "Independence rule",
        spot: [R`"Which events are independent?"`, R`Pairwise vs mutual independence`],
        formula: R`\htmlClass{nh-i1}{P(A \cap B)} = \htmlClass{nh-i2}{P(A)}\,\htmlClass{nh-i3}{P(B)}`,
        parts: [[R`$P(A \cap B)$`, "Probability both happen.", 1], [R`$P(A)$`, "Probability of A.", 2], [R`$P(B)$`, "Probability of B.", 3]],
        tiny: { ask: R`Independent $A, B$ with $P(A) = 0.4, P(B) = 0.5$. $P(A \cap B)$?`, answer: R`$0.4 \times 0.5 = 0.2$.` },
        trick: R`For three events, mutual independence needs the triple product too.`,
        trap: R`Pairwise independence does not imply mutual independence.`,
        drill: ["640653359376", "640653609076", "6406531423267", "6406532125849"]
      },
      {
        id: "binomial-var", concept: ["bernoulli-binomial-random-variables"], tone: 2, title: "Binomial variance",
        spot: [R`n independent yes/no trials`, R`"variance of the number of"`],
        formula: R`\operatorname{Var}(X) = \htmlClass{nh-i1}{n}\htmlClass{nh-i2}{p}(\htmlClass{nh-i3}{1 - p})`,
        parts: [[R`$n$`, "Number of independent trials.", 1], [R`$p$`, "Success probability per trial.", 2], [R`$1 - p$`, "Failure probability per trial.", 3]],
        tiny: { ask: R`$n = 100, p = 0.1$. Variance?`, answer: R`$100 \times 0.1 \times 0.9 = 9$.` },
        trick: R`For two independent Bernoullis, P(X+Y=1) = p₁(1−p₂) + (1−p₁)p₂.`,
        trap: R`Reporting the mean np or the standard deviation √(np(1−p)).`,
        drill: ["640653697662", "640653815546"]
      },
      {
        id: "exp-survival", concept: ["continuous-distributions-densities-cumulative"], tone: 3, title: "Exponential survival & CDF",
        spot: [R`Exponential with mean μ or rate λ`, R`"served within k" or "waits more than c"`],
        formula: R`\htmlClass{nh-i1}{P(X > c)} = e^{-\htmlClass{nh-i2}{\lambda} \htmlClass{nh-i3}{c}}`,
        parts: [[R`$P(X > c)$`, "Survival probability past c.", 1], [R`$\lambda$`, "Rate = 1 / mean.", 2], [R`$c$`, "Time threshold.", 3]],
        tiny: { ask: R`Mean $4$, what is $P(X > 4)$?`, answer: R`Rate $\lambda = 1/4$, so $e^{-4/4} = e^{-1}$.` },
        trick: R`CDF is 1 − exp(−λc); interval P(a < X < b) is exp(−λa) − exp(−λb).`,
        trap: R`Plugging the mean directly into the exponent instead of 1/mean.`,
        drill: ["640653359378", "640653359379", "6406531040149", "6406531043340", "6406531231492", "6406531252036", "6406531852146", "6406531852147", "6406531861967", "6406532125848", "6406532128248", "6406532128257"]
      },
      {
        id: "var-sum", concept: ["expectation-variance-covariance"], tone: 4, title: "Variance of a sum",
        spot: [R`E(X), E(Y), E(X²), E(Y²), E(XY)`, R`"Find Var(X + Y)"`],
        formula: R`\operatorname{Var}(X+Y) = \htmlClass{nh-i1}{\operatorname{Var}(X)} + \htmlClass{nh-i2}{\operatorname{Var}(Y)} + \htmlClass{nh-i3}{2\operatorname{Cov}(X,Y)}`,
        parts: [[R`$\operatorname{Var}(X)$`, "E(X²) − E(X)².", 1], [R`$\operatorname{Var}(Y)$`, "E(Y²) − E(Y)².", 2], [R`$2\operatorname{Cov}(X,Y)$`, "Twice E(XY) − E(X)E(Y).", 3]],
        tiny: { ask: R`Var(X)=4, Var(Y)=9, Cov=2. Var(X+Y)?`, answer: R`$4 + 9 + 2(2) = 17$.` },
        trick: R`Expectation is linear even without independence.`,
        trap: R`Dropping the 2 in front of Cov(X, Y).`,
        drill: ["640653359380", "640653451664", "640653455063", "640653566412", "640653815545", "6406531231491", "6406531252043", "6406531423268", "6406531852142", "6406532128260"]
      }
    ]
  };
  A.cheat["et-bounds"] = {
    lookup: [
      [R`"Markov bound" or "at least a"`, R`E(X) / a (needs X ≥ 0); Exp mean = 1/λ.`, "", "markov"],
      [R`"Chebyshev" or "WLLN sample size"`, R`Var(X)/k² outside; 1 − Var(X)/k² inside.`, "", "chebyshev"],
      [R`"MLE" of Normal, Exp, Bernoulli`, R`μ̂ = x̄, λ̂ = 1/x̄, p̂ = k/n.`, "", "mle-core"],
      [R`"0 < x ≤ θ" boundary MLE`, R`Enforce θ ≥ max(xᵢ) before maximizing.`, "", "mle-boundary"]
    ],
    cards: [
      {
        id: "markov", concept: ["markov-and-chebyshev-inequalities-the-weak-law"], tone: 1, title: "Markov's inequality",
        spot: [R`Non-negative X with known mean E(X)`, R`"upper bound on P(X ≥ a)"`],
        formula: R`\htmlClass{nh-i1}{P(X \ge a)} \le \frac{\htmlClass{nh-i2}{E(X)}}{\htmlClass{nh-i3}{a}}`,
        parts: [[R`$P(X \ge a)$`, "Right-tail probability past a.", 1], [R`$E(X)$`, "Mean (1/λ for Exp, λ for Poisson).", 2], [R`$a$`, "Positive threshold.", 3]],
        tiny: { ask: R`Non-negative $X$ with $E(X) = 16$. Bound $P(X \ge 20)$?`, answer: R`$16/20 = 0.8$.` },
        trick: R`If asked for E(X) given bound b and threshold a, solve E(X) = a·b.`,
        trap: R`Using rate λ instead of mean 1/λ for Exponential(λ).`,
        drill: ["640653451666", "640653455065", "6406531231493", "6406531252044", "6406531861964", "6406532125846", "6406532128254"]
      },
      {
        id: "chebyshev", concept: ["markov-and-chebyshev-inequalities-the-weak-law"], tone: 2, title: "Chebyshev & WLLN",
        spot: [R`Mean μ and variance σ² (or std dev σ)`, R`"sample mean X̄" or "minimum sample size"`],
        formula: R`\htmlClass{nh-i1}{P(|X - \mu| \ge k)} \le \frac{\htmlClass{nh-i2}{\operatorname{Var}(X)}}{\htmlClass{nh-i3}{k^2}}`,
        parts: [[R`$P(|X - \mu| \ge k)$`, "Two-sided tail; subtract from 1 for inside.", 1], [R`$\operatorname{Var}(X)$`, "σ² (or σ²/n for sample mean X̄).", 2], [R`$k^2$`, "Squared deviation threshold.", 3]],
        tiny: { ask: R`$\mu = 70, \sigma = 8$. Upper bound on $P(|X - 70| > 16)$?`, answer: R`$8^2/16^2 = 64/256 = 0.25$.` },
        trick: R`For a proportion poll with tolerance ε and error δ, worst-case n ≥ 1/(4ε²δ).`,
        trap: R`Forgetting to square σ or k, or using Var = μ instead of μ² for Exponential.`,
        drill: ["640653566414", "640653609079", "640653695871", "640653902488", "640653903866", "6406531423262", "6406531852148"]
      },
      {
        id: "mle-core", concept: ["maximum-likelihood-estimation"], tone: 3, title: "Smooth MLEs",
        spot: [R`i.i.d. sample from Normal, Exp, or Bernoulli`, R`"Find the MLE"`],
        formula: R`\htmlClass{nh-i1}{\hat{\mu}} = \bar{x},\quad \htmlClass{nh-i2}{\hat{\lambda}} = \frac{1}{\bar{x}},\quad \htmlClass{nh-i3}{\hat{p}} = \frac{k}{n}`,
        parts: [[R`$\hat{\mu}$`, "Normal mean MLE = sample mean.", 1], [R`$\hat{\lambda}$`, "Exponential rate MLE = n / ∑xᵢ.", 2], [R`$\hat{p}$`, "Bernoulli MLE = successes / trials.", 3]],
        tiny: { ask: R`Exp(λ) sample 3, 4, 2, 5, 6. Find $\hat{\lambda}$.`, answer: R`Mean $4$, so $\hat{\lambda} = 1/4 = 0.25$.` },
        trick: R`By invariance, if P(X=1) = θ², solve p̂ = k/n then take θ̂ = √p̂.`,
        trap: R`Reporting the sample mean x̄ instead of 1/x̄ for Exponential rate λ.`,
        drill: ["640653359381", "640653451665", "640653455064", "640653695872", "640653697664", "640653815547", "6406531861966", "6406532125851"]
      },
      {
        id: "mle-boundary", concept: ["maximum-likelihood-estimation"], tone: 4, title: "Boundary MLE",
        spot: [R`Support depends on θ (e.g. 0 < x ≤ θ)`, R`Derivative of log-likelihood has no zero`],
        formula: R`\htmlClass{nh-i1}{\hat{\theta}} = \max_{1 \le i \le n} \htmlClass{nh-i2}{x_i}`,
        parts: [[R`$\hat{\theta}$`, "Smallest valid θ covering every observation.", 1], [R`$x_i$`, "Observed data points.", 2]],
        tiny: { ask: R`Sample $\{1, 3, 6\}$ from $2x/\theta^2$ on $(0, \theta]$. MLE?`, answer: R`$L(\theta) \propto \theta^{-6}$ decreases for $\theta \ge 6$: $\hat{\theta} = 6$.` },
        trick: R`Check that L(θ) is strictly decreasing for all θ ≥ max(xᵢ).`,
        trap: R`Differentiating blindly instead of enforcing θ ≥ max(xᵢ).`,
        drill: ["6406532128259"]
      }
    ]
  };
  A.cheat["et-distributions"] = {
    lookup: [
      [R`"f(x | y)" or "E(X | Y = y)"`, R`Fix y, restrict x to the slice, normalize to area 1.`, "", "conditional-pdf"],
      [R`"P(X < Y)" for independent Exponentials`, R`λ₁ / (λ₁ + λ₂).`, "", "exp-race"],
      [R`"Joint density of (U, V)"`, R`Invert map, multiply by |det J|, rewrite all bounds.`, "", "jacobian"],
      [R`"Law of Y = AX" or "aᵀX"`, R`Mean Aμ, covariance AΣAᵀ; independent iff Cov = 0.`, "", "gaussian-map"]
    ],
    cards: [
      {
        id: "conditional-pdf", concept: ["joint-densities-marginals-conditional"], tone: 1, title: "Conditional PDF & slice",
        spot: [R`Joint PDF on a triangle or rectangle`, R`"f(x | Y = y)" or "E(X | Y = y)"`],
        formula: R`\htmlClass{nh-i1}{f_{X|Y}(x \mid y)} = \frac{\htmlClass{nh-i2}{f_{X,Y}(x, y)}}{\htmlClass{nh-i3}{f_Y(y)}}`,
        parts: [[R`$f_{X|Y}(x \mid y)$`, "Density along the fixed-y slice.", 1], [R`$f_{X,Y}(x, y)$`, "Original joint density.", 2], [R`$f_Y(y)$`, "Integral of f(x, y) over the active x-slice.", 3]],
        tiny: { ask: R`$f(x, y) \propto x^2y^2$ on $x, y \ge 0, x+y \le 1$. $E(X \mid Y = 1/2)$?`, answer: R`Slice $0 < x < 1/2$: $(3/4)(1/2) = 0.375$.` },
        trick: R`Any overall constant in f(x, y) cancels out of the conditional density.`,
        trap: R`Keeping the outer bound 0 < x < 1 instead of the triangle slice 0 < x < 1 − y.`,
        drill: ["640653566411", "640653695869", "640653697661", "640653902490", "640653902491", "640653903868", "640653903869", "6406532125850"]
      },
      {
        id: "exp-race", concept: ["joint-densities-marginals-conditional"], tone: 2, title: "Racing Exponentials",
        spot: [R`f(x, y) = λ₁λ₂ exp(−λ₁x − λ₂y)`, R`"P(X < Y)"`],
        formula: R`\htmlClass{nh-i1}{P(X < Y)} = \frac{\htmlClass{nh-i2}{\lambda_1}}{\htmlClass{nh-i2}{\lambda_1} + \htmlClass{nh-i3}{\lambda_2}}`,
        parts: [[R`$P(X < Y)$`, "Chance X finishes before Y.", 1], [R`$\lambda_1$`, "Rate of X (coefficient of −x).", 2], [R`$\lambda_2$`, "Rate of Y (coefficient of −y).", 3]],
        tiny: { ask: R`$X \sim \text{Exp}(1), Y \sim \text{Exp}(2)$ independent. $P(X < Y)$?`, answer: R`$1 / (1 + 2) = 1/3 \approx 0.33$.` },
        trick: R`Larger rate means faster decay (smaller average wait), so higher chance of winning.`,
        trap: R`Putting λ₂ on top instead of λ₁.`,
        drill: ["6406532128258"]
      },
      {
        id: "jacobian", concept: ["change-of-variables-support-jacobians"], tone: 3, title: "Jacobian change of variables",
        spot: [R`New pair (U, V) built from (X, Y)`, R`"joint density of (U, V)"`],
        formula: R`\htmlClass{nh-i1}{f_{U,V}(u,v)} = f_{X,Y}(x,y)\,\left|\det\htmlClass{nh-i2}{\frac{\partial(x,y)}{\partial(u,v)}}\right|`,
        parts: [[R`$f_{U,V}(u,v)$`, "New density on transformed support.", 1], [R`$\partial(x,y)/\partial(u,v)$`, "Inverse Jacobian matrix.", 2]],
        tiny: { ask: R`$U = X + Y, V = X - Y$. Value of $|\det J|$?`, answer: R`Forward det is $-2$, so inverse $|\det J| = 1/2$.` },
        trick: R`Translate all four box bounds 0 ≤ x, y ≤ L into the diamond |v| ≤ u ≤ 2L − |v|.`,
        trap: R`Forgetting the absolute value or leaving old variables x, y in the support.`,
        drill: ["640653359383", "640653359384", "640653451667", "640653455066", "640653609515", "640653815544", "6406531040150", "6406531043341", "6406531231484"]
      },
      {
        id: "gaussian-map", concept: ["gaussian-vectors-linear-transformations"], tone: 4, title: "Linear Gaussian transform",
        spot: [R`X ~ N(μ, Σ) and Y = AX (or aᵀX)`, R`"distribution of" or "independent"`],
        formula: R`\htmlClass{nh-i1}{AX} \sim \mathcal{N}\bigl(\htmlClass{nh-i2}{A\mu},\, \htmlClass{nh-i3}{A\Sigma A^\top}\bigr)`,
        parts: [[R`$AX$`, "Still jointly Normal.", 1], [R`$A\mu$`, "Transformed mean vector.", 2], [R`$A\Sigma A^\top$`, "Sandwiched covariance (AAᵀ if Σ = I).", 3]],
        tiny: { ask: R`Independent $X \sim N(0, 1), Y \sim N(1, 4)$. Law of $3X - 2Y$?`, answer: R`Mean $-2$, var $9(1) + 4(4) = 25$: $N(-2, 25)$.` },
        trick: R`Jointly Gaussian linear combinations are independent iff a₁ᵀΣa₂ = 0.`,
        trap: R`Subtracting variance in aX − bY, or dropping 2abΣ₁₂ cross-terms.`,
        drill: ["640653566413", "640653609078", "640653695870", "640653697663", "640653902493", "640653903871", "6406531040148", "6406531040151", "6406531043339", "6406531043342", "6406531252037", "6406531423263", "6406531852154", "6406531852155", "6406531852156", "6406531861971", "6406531861972", "6406531861973"]
      }
    ]
  };
  A.cheat["et-calculus"] = {
    "lookup": [
      [
        "\"Does the limit exist\"",
        "Compare the two sides, or squeeze.",
        "",
        "limit"
      ],
      [
        "\"continuous\", \"differentiable\"",
        "Values first, then slopes.",
        "",
        "joint"
      ]
    ],
    "cards": [
      {
        "id": "limit",
        "concept": ["sequences-limits"],
        "tone": 1,
        "title": "Does the limit exist?",
        "spot": [
          "\"as x approaches\"",
          "sin(1/x)"
        ],
        "formula": "\\htmlClass{nh-i1}{\\lim_{x\\to a^-}f}=\\htmlClass{nh-i3}{\\lim_{x\\to a^+}f}",
        "parts": [
          [
            "left limit",
            "Coming from smaller x.",
            1
          ],
          [
            "right limit",
            "Coming from larger x.",
            3
          ]
        ],
        "tiny": {
          "ask": "Limit of $(x^2-9)/(x-3)$ at 3?",
          "answer": "$x+3\\to6$."
        },
        "trick": "Shrinking times bounded goes to 0.",
        "trap": "The value at a plays no part.",
        "drill": [
          "640653451649",
          "640653455048"
        ]
      },
      {
        "id": "joint",
        "concept": ["continuity-differentiability-of-functions"],
        "tone": 2,
        "title": "Jump or corner",
        "spot": [
          "A piecewise function",
          "\"number of points\""
        ],
        "formula": "\\htmlClass{nh-i2}{\\lim_{x\\to a}f(x)}=\\htmlClass{nh-i4}{f(a)}",
        "parts": [
          [
            "$\\lim f$",
            "Where both sides head.",
            2
          ],
          [
            "$f(a)$",
            "The value taken at the joint.",
            4
          ]
        ],
        "tiny": {
          "ask": "$x^2$ below 2, $x+3$ from 2: continuous at 2?",
          "answer": "4 and 5: no."
        },
        "trick": "A jump means no derivative either.",
        "trap": "Do not count one point twice.",
        "drill": [
          "640653451648",
          "640653455047",
          "640653695868",
          "640653815540",
          "640653815541"
        ]
      }
    ]
  };
  A.cheat["et-pca"] = {
    lookup: [
      [R`"Covariance matrix C" from points`, R`Subtract mean μ first, then average zᵢzᵢᵀ.`, "", "cov-matrix"],
      [R`"First principal component" or "d ≫ n"`, R`Largest eigenvector of C; dual uses AAᵀ/n.`, "", "pca-direction"],
      [R`"PCA reconstruction error"`, R`Sum of the dropped eigenvalues.`, "", "pca-recon"]
    ],
    cards: [
      {
        id: "cov-matrix", concept: ["sample-mean-covariance-matrix-eigenvalues"], tone: 1, title: "Sample covariance matrix",
        spot: [R`A small list of 2D/3D points`, R`"Which represents the covariance matrix?"`],
        formula: R`C = \frac{1}{\htmlClass{nh-i1}{n}}\sum_{i=1}^n (\htmlClass{nh-i2}{x_i - \mu})(\htmlClass{nh-i2}{x_i - \mu})^\top`,
        parts: [[R`$n$`, "Number of data points.", 1], [R`$x_i - \mu$`, "Each point minus the sample mean.", 2]],
        tiny: { ask: R`Points $(0,0), (2,0), (4,0)$. Entry $C_{11}$?`, answer: R`Mean $(2,0)$; centered $(-2,0),(0,0),(2,0)$ gives $(4+0+4)/3 = 8/3$.` },
        trick: R`Eliminate options that skip centering or omit dividing by n.`,
        trap: R`Using raw points mixes the shift with the spread.`,
        drill: ["640653695877", "640653697669"]
      },
      {
        id: "pca-direction", concept: ["pca-theory-variance-dual-space-concepts"], tone: 2, title: "First principal component",
        spot: [R`"Properties of principal components"`, R`"Projected variance" or "d ≫ n"`],
        formula: R`\htmlClass{nh-i1}{C}\,\htmlClass{nh-i2}{u_1} = \htmlClass{nh-i3}{\lambda_{\max}}\,\htmlClass{nh-i2}{u_1}`,
        parts: [[R`$C$`, "Covariance matrix.", 1], [R`$u_1$`, "Unit PC₁ direction.", 2], [R`$\lambda_{\max}$`, "Maximum projected variance.", 3]],
        tiny: { ask: R`Eigenvalues $9, 4, 1$. Variance along PC₁?`, answer: R`The largest eigenvalue: $9$.` },
        trick: R`When d ≫ n, use the smaller n × n dual matrix AAᵀ/n.`,
        trap: R`PCs are always orthogonal and at most d for d-dimensional features.`,
        drill: ["640653451655", "640653455054", "640653609070", "640653695878", "640653697670", "640653815543", "640653902486", "6406531231486", "6406531252039", "6406531861965"]
      },
      {
        id: "pca-recon", concept: ["principal-component-directions-projections"], tone: 3, title: "PCA reconstruction error",
        spot: [R`"Reconstruction error after projection"`, R`Given covariance/scatter matrix C`],
        formula: R`\htmlClass{nh-i1}{E_k} = \sum_{j=k+1}^d \htmlClass{nh-i2}{\lambda_j}`,
        parts: [[R`$E_k$`, "Lost variance after keeping k PCs.", 1], [R`$\lambda_j$`, "Eigenvalues of the dropped directions.", 2]],
        tiny: { ask: R`Eigenvalues $8$ and $3$, keep 1 PC. Error?`, answer: R`Dropped eigenvalue: $3$.` },
        trick: R`Kept variance + reconstruction error always equals trace(C).`,
        trap: R`Returning the kept eigenvalue instead of the dropped one.`,
        drill: ["640653566405"]
      }
    ]
  };
  A.cheat["et-learning"] = {
    lookup: [
      [R`"Which statements about classification and regression"`, R`Read the output: a number or a class.`, "", "name-the-task"],
      [R`"Which jobs are supervised?"`, R`Ask whether each example carries the right answer.`, "", "name-the-task"]
    ],
    cards: [{
      id: "name-the-task", concept: ["supervised-unsupervised-and-rule-based-learning"], tone: 1, title: "Name the learning task",
      spot: [R`"Classification" and "regression"`, R`"continuous", "discrete", "decision boundary"`],
      formula: R`\htmlClass{nh-i1}{\text{labels?}} \to \htmlClass{nh-i2}{\text{output?}} \to \htmlClass{nh-i3}{\text{task}}`,
      parts: [["labels", "Do the examples carry the answer?", 1], ["output", "A continuous number, or one class from a list.", 2], ["task", "Regression (fit line, squared error) or classification (boundary, 0-1 loss).", 3]],
      tiny: { ask: R`Past parcels with their delivery time in hours are used to guess a new one. Which task?`, answer: R`Labelled, and the output is a number: **regression**.` },
      trick: R`Read the output first. The inputs do not decide.`,
      trap: R`Binary and multi-class are kinds of classification, not regression.`,
      drill: ["640653566399", "640653609062"]
    }]
  };
  A.cheat["et-dimensionality"] = {
    lookup: [[R`"Encoder", "decoder", "reconstruction error"`, R`Encode, decode, square the differences, average over points.`, "", "reconstruction"]],
    cards: [{
      id: "reconstruction", concept: ["encoder-decoder-models-reconstruction-error"], tone: 4, title: "Reconstruction error",
      spot: [R`An encoder f and a decoder g`, R`"mean squared Euclidean" error`],
      formula: R`\frac{1}{\htmlClass{nh-i4}{n}}\sum\lVert \htmlClass{nh-i1}{x_i}-\htmlClass{nh-i3}{g(f(x_i))}\rVert^2`,
      parts: [[R`$x_i$`, "The original point.", 1], [R`$g(f(x_i))$`, "The point rebuilt from its code.", 3], [R`$n$`, "Number of points, not entries.", 4]],
      tiny: { ask: R`$f(x)=x_1$, $g(u)=(u,u)$. Error on the single point $(2,5)$?`, answer: R`Rebuilt $(2,2)$: $0+9=9$.` },
      trick: R`Write one row per point: code, rebuilt, squared distance.`,
      trap: R`Apply g to the code, never to x.`,
      drill: ["640653697659"]
    }]
  };
  A.cheat["et-projections"] = {
    "lookup": [
      [
        "\"Projection onto\" or \"closest point\"",
        "Dot with a, divide by a·a, multiply by a.",
        "",
        "project"
      ]
    ],
    "cards": [
      {
        "id": "project",
        "concept": ["projections-onto-lines-subspaces"],
        "tone": 1,
        "title": "Projection onto a line",
        "spot": [
          "A vector and a line through zero",
          "\"closest point in span\""
        ],
        "formula": "\\frac{\\htmlClass{nh-i1}{a\\cdot b}}{\\htmlClass{nh-i4}{a\\cdot a}}\\,\\htmlClass{nh-i2}{a}",
        "parts": [
          [
            "$a\\cdot b$",
            "How much b leans along a.",
            1
          ],
          [
            "$a$",
            "The direction of the line.",
            2
          ],
          [
            "$a\\cdot a$",
            "Squared length of a.",
            4
          ]
        ],
        "tiny": {
          "ask": "Project $(3,4)$ onto $(2,1)$.",
          "answer": "$w=10/5=2$, so $(4,2)$."
        },
        "trick": "Check: error times a is 0.",
        "trap": "Divide by a·a, not b·b.",
        "drill": [
          "6406531423265"
        ]
      }
    ]
  };
}());
