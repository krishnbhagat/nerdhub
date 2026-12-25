/* Cheat sheet for Stats 2 End term, written by hand; emit leaves it alone. A formula card: {id, concept: [toc.js ids], tone: 1-5, title,
 * spot: [..], idea or formula, parts: [[symbol, meaning, tone]], tiny: {ask, answer}, trick, trap,
 * drill: [question ids, never from the newest day's papers]}. */
(function () {
  var A = window.APP;
  A.cheat = A.cheat || {};

  A.cheat["s2-joint"] = {
    "lookup": [
    [
      "\"joint PMF\", a table with a letter in it",
      "Make all cells add to $1$, then add rows or columns.",
      "",
      "joint-table"
    ],
    [
      "\"given that it was ..., find the chance it came from ...\"",
      "Write each route to the evidence; divide one route by the sum.",
      "",
      "bayes-rule"
    ],
    [
      "\"number of successes\", \"arrivals per hour\", \"first success\"",
      "Name the law first, then plug in.",
      "",
      "named-discrete"
    ]
  ],
    "cards": [
    {
      "id": "joint-table",
      "concept": [
        "joint-and-marginal-pmfs"
      ],
      "tone": 1,
      "title": "Joint table: margins and conditionals",
      "spot": [
        "A two-way table of probabilities, often with an unknown $k$.",
        "\"marginal\", \"given $Y=y$\"."
      ],
      "formula": "p_{X\\mid Y}(x\\mid y)=\\dfrac{\\htmlClass{nh-i1}{p_{XY}(x,y)}}{\\htmlClass{nh-i2}{p_Y(y)}}",
      "parts": [
        [
          "$p_{XY}(x,y)$",
          "One cell of the table.",
          1
        ],
        [
          "$p_Y(y)$",
          "Add the cells with that $y$.",
          2
        ]
      ],
      "tiny": {
        "ask": "Cells for $(0,0),(0,1),(1,0),(1,1)$ are $k,2k,3k,4k$. Find $P(X=1\\mid Y=1)$.",
        "answer": "$10k=1$, so $k=0.1$. $P(Y=1)=0.6$ and $P(X=1,Y=1)=0.4$, so the answer is $\\frac23$."
      },
      "trick": "For a conditional, you only need the one row or column you condition on.",
      "trap": "Dividing by the margin of the wrong variable.",
      "drill": [
        "6406531861373",
        "6406531861374"
      ]
    },
    {
      "id": "bayes-rule",
      "concept": [
        "conditional-probability"
      ],
      "tone": 2,
      "title": "Total probability, then Bayes",
      "spot": [
        "Two or more sources, each with its own rate.",
        "The question reverses the condition."
      ],
      "formula": "P(H_i\\mid E)=\\dfrac{\\htmlClass{nh-i1}{P(H_i)}\\,\\htmlClass{nh-i2}{P(E\\mid H_i)}}{\\htmlClass{nh-i3}{P(E)}}",
      "parts": [
        [
          "$P(H_i)$",
          "Chance of the source before any evidence.",
          1
        ],
        [
          "$P(E\\mid H_i)$",
          "Chance of the evidence from that source.",
          2
        ],
        [
          "$P(E)$",
          "All routes added.",
          3
        ]
      ],
      "tiny": {
        "ask": "Machine A makes $60\\%$ of parts with $2\\%$ faulty; B makes the rest with $5\\%$ faulty. A part is faulty. Chance it is from B?",
        "answer": "Routes: $0.6\\times0.02=0.012$ and $0.4\\times0.05=0.020$. So $\\frac{0.020}{0.032}=\\frac58$."
      },
      "trick": "Work with the two products and add them; no need for a tree.",
      "trap": "Reading $P(E\\mid H)$ as $P(H\\mid E)$.",
      "drill": [
        "6406531851948",
        "640653816073",
        "640653611385",
        "640653563114",
        "640653565381"
      ]
    },
    {
      "id": "named-discrete",
      "concept": [
        "binomial-distribution",
        "discrete-distributions"
      ],
      "tone": 3,
      "title": "Binomial, Poisson and geometric",
      "spot": [
        "Fixed number of trials: binomial. A rate over time: Poisson. Waiting for the first success: geometric."
      ],
      "formula": "\\begin{gathered}P(X=k)=\\binom{\\htmlClass{nh-i1}{n}}{k}\\htmlClass{nh-i1}{p}^k(1-p)^{n-k}\\\\ P(N=k)=\\dfrac{e^{-\\htmlClass{nh-i2}{\\lambda}}\\htmlClass{nh-i2}{\\lambda}^k}{k!}\\end{gathered}",
      "parts": [
        [
          "$n,p$",
          "Trials and success chance.",
          1
        ],
        [
          "$\\lambda$",
          "Mean count in the window asked about.",
          2
        ],
        [
          "$(1-p)^{k-1}p$",
          "First success on trial $k$.",
          3
        ]
      ],
      "tiny": {
        "ask": "Calls arrive at $2$ per hour as a Poisson process. Chance of no call in $3$ hours?",
        "answer": "The window has $\\lambda=6$, so $P(0)=e^{-6}$."
      },
      "trick": "Independent Poissons add their rates; given the total $n$, one part is binomial with $p=\\frac{\\lambda_1}{\\lambda_1+\\lambda_2}$.",
      "trap": "Keeping the hourly rate for a window of several hours.",
      "drill": [
        "6406532125037",
        "6406531851951",
        "6406531043278",
        "640653903762",
        "640653816072"
      ]
    }
  ]
};

  A.cheat["s2-densities"] = {
    "lookup": [
    [
      "\"is a PDF\", \"find $k$\", \"$F_X(x)$\"",
      "Set the total area to $1$; a CDF is the area up to $x$.",
      "",
      "density-cdf"
    ],
    [
      "\"expected value\" of a continuous variable",
      "Integrate $x f(x)$, then $x^2 f(x)$.",
      "",
      "continuous-mean"
    ],
    [
      "\"uniformly distributed\", \"exponential with rate\"",
      "Uniform: length over length. Exponential: $e^{-\\lambda t}$.",
      "",
      "uniform-exponential"
    ],
    [
      "\"MGF\", \"$M_X(t)$\"",
      "Match the form to a known law, or differentiate at $0$.",
      "",
      "mgf"
    ],
    [
      "\"$Y=g(X)$, find the density of $Y$\"",
      "Write $F_Y(y)=P(g(X)\\le y)$, solve for $X$, differentiate.",
      "",
      "change-variable"
    ]
  ],
    "cards": [
    {
      "id": "density-cdf",
      "concept": [
        "density-and-cdf-rules"
      ],
      "tone": 1,
      "title": "Constant, CDF and probability",
      "spot": [
        "A density with an unknown constant, or a CDF in pieces."
      ],
      "formula": "\\int_{-\\infty}^{\\infty}\\htmlClass{nh-i1}{f(x)}\\,dx=1,\\qquad \\htmlClass{nh-i2}{F(x)}=\\int_{-\\infty}^{x}\\htmlClass{nh-i1}{f(t)}\\,dt",
      "parts": [
        [
          "$f(x)$",
          "Height of the density, never negative.",
          1
        ],
        [
          "$F(x)$",
          "$P(X\\le x)$; rises from $0$ to $1$.",
          2
        ]
      ],
      "tiny": {
        "ask": "$f(x)=kx$ on $(0,2)$. Find $P(X>1)$.",
        "answer": "$\\int_0^2kx\\,dx=2k=1$, so $k=\\frac12$. $P(X>1)=1-\\frac14=\\frac34$."
      },
      "trick": "A jump in a CDF is a probability at that single point.",
      "trap": "Using the density formula outside its support.",
      "drill": [
        "6406532125042",
        "6406531861370",
        "640653611394",
        "640653563104",
        "640653611395"
      ]
    },
    {
      "id": "continuous-mean",
      "concept": [
        "expectation-of-a-continuous-variable"
      ],
      "tone": 2,
      "title": "Mean and variance from a density",
      "spot": [
        "A density is given and a mean or variance is asked."
      ],
      "formula": "\\htmlClass{nh-i1}{E[X]}=\\int x f(x)\\,dx,\\quad \\mathrm{Var}(X)=\\htmlClass{nh-i2}{E[X^2]}-\\htmlClass{nh-i1}{E[X]}^2",
      "parts": [
        [
          "$E[X]$",
          "Balance point of the density.",
          1
        ],
        [
          "$E[X^2]$",
          "Needed for the variance.",
          2
        ]
      ],
      "tiny": {
        "ask": "$f(x)=2x$ on $(0,1)$. Find $\\mathrm{Var}(X)$.",
        "answer": "$E[X]=\\frac23$, $E[X^2]=\\frac12$, so $\\mathrm{Var}(X)=\\frac12-\\frac49=\\frac1{18}$."
      },
      "trick": "A density symmetric about $c$ has mean $c$, if the mean exists.",
      "trap": "Reporting $E[X^2]$ as the variance.",
      "drill": [
        "6406531861371",
        "640653611396"
      ]
    },
    {
      "id": "uniform-exponential",
      "concept": [
        "uniform-and-exponential-laws"
      ],
      "tone": 3,
      "title": "Uniform and exponential",
      "spot": [
        "Waiting times, lifetimes, a point picked at random on an interval."
      ],
      "formula": "\\htmlClass{nh-i2}{P(X>t)=e^{-\\lambda t}},\\qquad P(X>s+t\\mid X>s)=P(X>t)",
      "parts": [
        [
          "$U(a,b)$",
          "Mean $\\frac{a+b}2$, variance $\\frac{(b-a)^2}{12}$.",
          1
        ],
        [
          "$\\mathrm{Exp}(\\lambda)$",
          "Mean $\\frac1\\lambda$, variance $\\frac1{\\lambda^2}$.",
          2
        ]
      ],
      "tiny": {
        "ask": "A lifetime is exponential with mean $4$ years. It has lasted $3$. Chance it lasts $2$ more?",
        "answer": "Memoryless: $P(X>2)=e^{-2/4}=e^{-1/2}$."
      },
      "trick": "The minimum of independent exponentials is exponential with the rates added.",
      "trap": "Using the mean as the rate.",
      "drill": [
        "640653816069",
        "640653696882",
        "640653816070"
      ]
    },
    {
      "id": "mgf",
      "concept": [
        "moment-generating-functions"
      ],
      "tone": 4,
      "title": "Moment generating functions",
      "spot": [
        "An expression in $e^t$, or a sum of independent variables."
      ],
      "formula": "\\htmlClass{nh-i1}{M_X(t)}=E[e^{tX}],\\quad \\htmlClass{nh-i3}{M_{X+Y}}=M_XM_Y",
      "parts": [
        [
          "$M_X(t)$",
          "$E[e^{tX}]$.",
          1
        ],
        [
          "$M'(0)$",
          "$E[X]$; the second derivative gives $E[X^2]$.",
          2
        ],
        [
          "$M_{X+Y}$",
          "Product, when independent.",
          3
        ]
      ],
      "tiny": {
        "ask": "$M_X(t)=e^{3t+2t^2}$. Name $X$.",
        "answer": "A normal has $e^{\\mu t+\\sigma^2t^2/2}$, so $X\\sim N(3,4)$."
      },
      "trick": "A sum $\\sum p_i e^{t x_i}$ is a discrete law read straight off.",
      "trap": "Reading the coefficient of $t^2$ as the variance, without the half.",
      "drill": [
        "6406532136076",
        "6406531851952",
        "640653816054",
        "640653696873",
        "640653696874"
      ]
    },
    {
      "id": "change-variable",
      "concept": [
        "change-of-variable"
      ],
      "tone": 5,
      "title": "Density of a function of X",
      "spot": [
        "A new variable built from one with a known density."
      ],
      "formula": "\\htmlClass{nh-i1}{f_Y(y)}=f_X(\\htmlClass{nh-i2}{g^{-1}(y)})\\left|\\tfrac{d}{dy}\\htmlClass{nh-i2}{g^{-1}(y)}\\right|",
      "parts": [
        [
          "$F_Y(y)$",
          "CDF of the new variable.",
          1
        ],
        [
          "$g^{-1}$",
          "The $x$ that gives $y$.",
          2
        ]
      ],
      "tiny": {
        "ask": "$X$ uniform on $(0,1)$ and $Y=X^2$. Density of $Y$?",
        "answer": "$F_Y(y)=P(X\\le\\sqrt y)=\\sqrt y$, so $f_Y(y)=\\frac1{2\\sqrt y}$ on $(0,1)$."
      },
      "trick": "State the range of $Y$ before anything else.",
      "trap": "Forgetting both square roots when $X$ can be negative.",
      "drill": []
    }
  ]
};

  A.cheat["s2-joint-continuous"] = {
    "lookup": [
    [
      "\"joint density\", \"$P(X<Y)$\", \"find $c$\"",
      "Sketch the support, shade the event, integrate the overlap.",
      "",
      "region"
    ],
    [
      "\"marginal density\", \"density of $Y$ given $X=x$\"",
      "Integrate the other variable out; divide joint by marginal.",
      "",
      "marginal-conditional"
    ],
    [
      "\"are $X$ and $Y$ independent?\"",
      "Check the density factorises and the support is a rectangle.",
      "",
      "independence"
    ]
  ],
    "cards": [
    {
      "id": "region",
      "concept": [
        "normalising-a-joint-density",
        "probability-over-a-region"
      ],
      "tone": 1,
      "title": "Integrate over the right region",
      "spot": [
        "A density in two variables with limits like $0<x<y<1$."
      ],
      "formula": "P\\big((X,Y)\\in A\\big)=\\iint_{\\htmlClass{nh-i2}{A}\\cap\\htmlClass{nh-i1}{S}} f(x,y)\\,dx\\,dy",
      "parts": [
        [
          "support",
          "Where the density is not zero.",
          1
        ],
        [
          "event",
          "The part of the support the question asks for.",
          2
        ]
      ],
      "tiny": {
        "ask": "$f=1$ on the unit square. Find $P(X+Y<\\frac12)$.",
        "answer": "A triangle with legs $\\frac12$: area $\\frac18$."
      },
      "trick": "For a constant density a probability is just area divided by total area.",
      "trap": "Integrating over the whole square when the support is a triangle.",
      "drill": [
        "6406532136086",
        "6406531043276",
        "640653563123",
        "640653565391",
        "640653563124"
      ]
    },
    {
      "id": "marginal-conditional",
      "concept": [
        "marginals-from-a-joint-density",
        "conditional-densities"
      ],
      "tone": 2,
      "title": "Marginal and conditional density",
      "spot": [
        "One variable is fixed or ignored."
      ],
      "formula": "\\htmlClass{nh-i1}{f_X(x)}=\\int f(x,y)\\,dy,\\qquad \\htmlClass{nh-i2}{f_{Y\\mid X}(y\\mid x)}=\\dfrac{f(x,y)}{f_X(x)}",
      "parts": [
        [
          "$f_X(x)$",
          "Integral of the joint density over $y$.",
          1
        ],
        [
          "$f_{Y\\mid X}$",
          "A density in $y$ for that fixed $x$.",
          2
        ]
      ],
      "tiny": {
        "ask": "$f=2$ on $0<y<x<1$. Find $f_{Y\\mid X=0.5}$.",
        "answer": "$f_X(x)=2x$, so $f_{Y\\mid X=x}=\\frac1x$ on $(0,x)$: uniform on $(0,0.5)$, height $2$."
      },
      "trick": "The limits for $y$ come from the support at that $x$.",
      "trap": "Writing limits that still contain the integrated variable.",
      "drill": [
        "6406531861354",
        "6406531043275",
        "640653903760"
      ]
    },
    {
      "id": "independence",
      "concept": [
        "independence-of-continuous-variables"
      ],
      "tone": 3,
      "title": "When are X and Y independent",
      "spot": [
        "A joint density, with a claim about independence."
      ],
      "formula": "f_{XY}(x,y)=\\htmlClass{nh-i1}{f_X(x)\\,f_Y(y)}",
      "parts": [
        [
          "$g(x)h(y)$",
          "The formula must split into two parts.",
          1
        ],
        [
          "rectangle",
          "The limits of one variable cannot involve the other.",
          2
        ]
      ],
      "tiny": {
        "ask": "Is $f=8xy$ on $0<x<y<1$ a case of independence?",
        "answer": "No. The formula splits, but the triangle ties $x$ to $y$."
      },
      "trick": "A support that is not a rectangle settles it at once: dependent.",
      "trap": "Looking only at the formula and not at the limits.",
      "drill": [
        "640653903759"
      ]
    }
  ]
};

  A.cheat["s2-expectation"] = {
    "lookup": [
    [
      "\"$E[g(X,Y)]$\"",
      "Weight each value of $g$ by its probability.",
      "",
      "expect-function"
    ],
    [
      "\"$\\mathrm{Var}(aX+bY+c)$\"",
      "Drop $c$, square the factors, add the cross term.",
      "",
      "variance-linear"
    ],
    [
      "\"covariance\", \"correlation coefficient\"",
      "Compute $E[XY]-E[X]E[Y]$, then divide by the two spreads.",
      "",
      "covariance"
    ]
  ],
    "cards": [
    {
      "id": "expect-function",
      "concept": [
        "expectation-of-a-function",
        "expectation-from-a-table"
      ],
      "tone": 1,
      "title": "Expectation of a function",
      "spot": [
        "A product, a maximum or a square of the variables."
      ],
      "formula": "E[g(X,Y)]=\\sum_{x,y}\\htmlClass{nh-i1}{g(x,y)}\\,\\htmlClass{nh-i2}{p(x,y)}",
      "parts": [
        [
          "$g(x,y)$",
          "The value taken in one cell or at one point.",
          1
        ],
        [
          "$p(x,y)$",
          "Its weight.",
          2
        ]
      ],
      "tiny": {
        "ask": "Two fair coins, $X,Y\\in\\{0,1\\}$. Find $E[\\max(X,Y)]$.",
        "answer": "The maximum is $1$ in three of four equal cells: $\\frac34$."
      },
      "trick": "$E[X+Y]=E[X]+E[Y]$ always; $E[XY]=E[X]E[Y]$ needs independence or zero covariance.",
      "trap": "Putting the means into $g$ instead of averaging $g$.",
      "drill": [
        "6406532125048",
        "6406531861357",
        "6406531851949",
        "6406531043279",
        "640653903751"
      ]
    },
    {
      "id": "variance-linear",
      "concept": [
        "variance-of-a-linear-change"
      ],
      "tone": 2,
      "title": "Variance of a linear change",
      "spot": [
        "A variance of a combination."
      ],
      "formula": "\\mathrm{Var}(aX+bY+c)=\\htmlClass{nh-i1}{a^2\\mathrm{Var}X+b^2\\mathrm{Var}Y}+\\htmlClass{nh-i2}{2ab\\,\\mathrm{Cov}(X,Y)}",
      "parts": [
        [
          "$a^2,b^2$",
          "Factors come out squared.",
          1
        ],
        [
          "$2ab\\,\\mathrm{Cov}$",
          "Zero when independent.",
          2
        ]
      ],
      "tiny": {
        "ask": "$\\mathrm{Var}(X)=4$, $\\mathrm{Var}(Y)=9$, independent. Find $\\mathrm{Var}(2X-Y+5)$.",
        "answer": "$4\\cdot4+1\\cdot9=25$."
      },
      "trick": "A minus sign still adds variance.",
      "trap": "Subtracting the variance of the subtracted variable.",
      "drill": [
        "6406532136083",
        "640653563120",
        "6406532136090",
        "6406532136091",
        "6406532136093"
      ]
    },
    {
      "id": "covariance",
      "concept": [
        "covariance-and-correlation"
      ],
      "tone": 3,
      "title": "Covariance and correlation",
      "spot": [
        "How two variables move together."
      ],
      "formula": "\\htmlClass{nh-i1}{\\mathrm{Cov}}=E[XY]-E[X]E[Y],\\qquad \\htmlClass{nh-i2}{\\rho}=\\dfrac{\\mathrm{Cov}}{\\sigma_X\\sigma_Y}",
      "parts": [
        [
          "$\\mathrm{Cov}$",
          "Sign gives the direction.",
          1
        ],
        [
          "$\\rho$",
          "Always between $-1$ and $1$.",
          2
        ]
      ],
      "tiny": {
        "ask": "$E[X]=1$, $E[Y]=2$, $E[XY]=3$, both variances $4$. Find $\\rho$.",
        "answer": "$\\mathrm{Cov}=3-2=1$, so $\\rho=\\frac14$."
      },
      "trick": "$\\mathrm{Cov}(aX,bY)=ab\\,\\mathrm{Cov}(X,Y)$; a shift changes nothing.",
      "trap": "Taking zero covariance to mean independence.",
      "drill": [
        "6406532136084",
        "640653563121"
      ]
    }
  ]
};

  A.cheat["s2-limits"] = {
    "lookup": [
    [
      "\"sum of independent ...\"",
      "Use the closure rule of that family.",
      "",
      "sums"
    ],
    [
      "\"sample mean\", \"sample variance\" of normal data",
      "Standardise with $\\sigma/\\sqrt n$; with $S$ use $t$.",
      "",
      "sampling"
    ],
    [
      "\"approximately\", \"large $n$\", \"at most with probability\"",
      "Large sample: normal curve. Only mean and variance known: a bound.",
      "",
      "clt-bounds"
    ]
  ],
    "cards": [
    {
      "id": "sums",
      "concept": [
        "sums-of-independent-variables"
      ],
      "tone": 1,
      "title": "Sums of independent variables",
      "spot": [
        "Several independent variables of one family are added."
      ],
      "formula": "\\htmlClass{nh-i1}{N(\\mu_1,\\sigma_1^2)+N(\\mu_2,\\sigma_2^2)=N(\\mu_1+\\mu_2,\\ \\sigma_1^2+\\sigma_2^2)}",
      "parts": [
        [
          "Normal",
          "Means add and variances add.",
          1
        ],
        [
          "Poisson",
          "Rates add.",
          2
        ],
        [
          "Gamma",
          "Shapes add, at the same rate.",
          3
        ]
      ],
      "tiny": {
        "ask": "$X\\sim N(1,4)$ and $Y\\sim N(2,5)$, independent. Law of $X-Y$?",
        "answer": "$N(-1,9)$: means subtract, variances still add."
      },
      "trick": "$n$ exponentials with rate $\\lambda$ add to Gamma$(n,\\lambda)$.",
      "trap": "Adding standard deviations.",
      "drill": [
        "640653611391"
      ]
    },
    {
      "id": "sampling",
      "concept": [
        "sampling-distributions"
      ],
      "tone": 2,
      "title": "Sample mean and sample variance",
      "spot": [
        "A random sample and a question about its average or spread."
      ],
      "formula": "\\htmlClass{nh-i1}{E[\\overline X]=\\mu},\\quad \\mathrm{Var}(\\overline X)=\\dfrac{\\sigma^2}{n},\\quad E[S^2]=\\sigma^2",
      "parts": [
        [
          "$\\overline X$",
          "Mean $\\mu$, variance $\\sigma^2/n$.",
          1
        ],
        [
          "$S^2$",
          "$(n-1)S^2/\\sigma^2\\sim\\chi^2_{n-1}$.",
          2
        ],
        [
          "$t$",
          "$(\\overline X-\\mu)/(S/\\sqrt n)\\sim t_{n-1}$.",
          3
        ]
      ],
      "tiny": {
        "ask": "$n=16$ from $N(10,64)$. Law of $\\overline X$?",
        "answer": "$N(10,4)$, so its standard deviation is $2$."
      },
      "trick": "For normal data $\\overline X$ and $S^2$ are independent.",
      "trap": "Using $\\sigma^2$ for the variance of the mean.",
      "drill": [
        "6406532136092",
        "6406531851940",
        "6406531861364",
        "640653696866",
        "6406531851941"
      ]
    },
    {
      "id": "clt-bounds",
      "concept": [
        "central-limit-theorem"
      ],
      "tone": 3,
      "title": "CLT, Markov and Chebyshev",
      "spot": [
        "A sum or average of many values, or a tail with no named law."
      ],
      "formula": "\\htmlClass{nh-i1}{Z=\\dfrac{\\overline X-\\mu}{\\sigma/\\sqrt n}}\\approx N(0,1)",
      "parts": [
        [
          "$Z$",
          "The standardised average.",
          1
        ],
        [
          "Chebyshev",
          "$P(|X-\\mu|\\ge k\\sigma)\\le 1/k^2$.",
          2
        ],
        [
          "Markov",
          "$P(X\\ge a)\\le E[X]/a$, for $X\\ge0$.",
          3
        ]
      ],
      "tiny": {
        "ask": "Mean $50$, variance $25$. Bound $P(|X-50|\\ge15)$.",
        "answer": "$k=3$, so at most $\\frac19$."
      },
      "trick": "For a sum use mean $n\\mu$ and variance $n\\sigma^2$.",
      "trap": "Treating a bound as the exact probability.",
      "drill": [
        "640653611392"
      ]
    }
  ]
};

  A.cheat["s2-estimation"] = {
    "lookup": [
    [
      "\"method of moments estimator\"",
      "Set sample moments equal to population moments and solve.",
      "",
      "moments"
    ],
    [
      "\"MLE\", \"maximum likelihood estimate\"",
      "Multiply the probabilities, take logs, differentiate, set to zero.",
      "",
      "likelihood"
    ],
    [
      "\"biased\", \"risk\", \"MSE\"",
      "Find the mean and the variance of the estimator.",
      "",
      "bias-mse"
    ],
    [
      "\"which is better\", \"more efficient\"",
      "Compare MSE; among unbiased ones, the smaller variance.",
      "",
      "compare-estimators"
    ]
  ],
    "cards": [
    {
      "id": "moments",
      "concept": [
        "method-of-moments"
      ],
      "tone": 1,
      "title": "Method of moments",
      "spot": [
        "One or two unknown parameters and a sample."
      ],
      "formula": "\\htmlClass{nh-i1}{E_\\theta[X]}=\\htmlClass{nh-i2}{\\tfrac1n\\sum x_i}",
      "parts": [
        [
          "$E[X]$",
          "In terms of the parameter.",
          1
        ],
        [
          "$m_1$",
          "The sample mean.",
          2
        ]
      ],
      "tiny": {
        "ask": "$X$ uniform on $(0,\\theta)$, sample $2,3,7$. Estimate $\\theta$.",
        "answer": "$\\theta/2=4$, so $\\hat\\theta=8$."
      },
      "trick": "If $E[X]$ is zero or free of the parameter, move to the second moment.",
      "trap": "Stopping at the sample mean without solving for the parameter.",
      "drill": [
        "6406532136078",
        "6406532125051",
        "6406531851954",
        "6406531861376",
        "6406531043266"
      ]
    },
    {
      "id": "likelihood",
      "concept": [
        "maximum-likelihood"
      ],
      "tone": 2,
      "title": "Maximum likelihood",
      "spot": [
        "A PMF or density with a parameter and data."
      ],
      "formula": "\\htmlClass{nh-i1}{L(\\theta)}=\\prod_i f(x_i;\\theta),\\quad \\dfrac{d}{d\\theta}\\htmlClass{nh-i2}{\\log L}=0",
      "parts": [
        [
          "$L(\\theta)$",
          "Product over the sample.",
          1
        ],
        [
          "$\\ell(\\theta)$",
          "Its logarithm, easier to differentiate.",
          2
        ]
      ],
      "tiny": {
        "ask": "Coin tosses give $3$ heads in $5$. MLE of $p$?",
        "answer": "$\\ell=3\\log p+2\\log(1-p)$. Setting $\\frac3p=\\frac2{1-p}$ gives $p=\\frac35$."
      },
      "trick": "If the support depends on $\\theta$, look at the maximum or minimum of the data instead of differentiating.",
      "trap": "Differentiating when the largest value sits on the edge of the range.",
      "drill": [
        "6406532136080",
        "6406532125045",
        "6406531851955",
        "6406531043260",
        "640653903757"
      ]
    },
    {
      "id": "bias-mse",
      "concept": [
        "bias-and-mean-squared-error"
      ],
      "tone": 3,
      "title": "Bias and mean squared error",
      "spot": [
        "An estimator written as a formula in the sample."
      ],
      "formula": "\\mathrm{MSE}=\\htmlClass{nh-i2}{\\mathrm{Var}(\\hat\\theta)}+\\htmlClass{nh-i1}{(E\\hat\\theta-\\theta)}^2",
      "parts": [
        [
          "Bias",
          "$E[\\hat\\theta]-\\theta$.",
          1
        ],
        [
          "MSE",
          "Variance plus bias squared.",
          2
        ]
      ],
      "tiny": {
        "ask": "$\\hat\\mu=\\overline X+1$ with $\\mathrm{Var}(\\overline X)=2$. Find the MSE.",
        "answer": "Bias $1$, so MSE $=2+1=3$."
      },
      "trick": "Unbiased means the MSE is the variance.",
      "trap": "Forgetting to square the bias.",
      "drill": [
        "6406531851937",
        "6406531861356",
        "6406531043263",
        "640653903755",
        "640653816057"
      ]
    },
    {
      "id": "compare-estimators",
      "concept": [
        "comparing-estimators"
      ],
      "tone": 4,
      "title": "Which estimator is better",
      "spot": [
        "Two or more estimators of one parameter."
      ],
      "formula": "\\mathrm{Var}\\Big(\\sum w_iX_i\\Big)=\\htmlClass{nh-i1}{\\sum w_i^2}\\,\\sigma^2",
      "parts": [
        [
          "$\\mathrm{MSE}_1$",
          "Risk of the first.",
          1
        ],
        [
          "$\\mathrm{MSE}_2$",
          "Risk of the second.",
          2
        ]
      ],
      "tiny": {
        "ask": "$\\frac{X_1+X_2}2$ or $\\frac{X_1+2X_2}3$ for the mean, variance $\\sigma^2$ each. Which?",
        "answer": "Variances $\\frac{\\sigma^2}2$ and $\\frac{5\\sigma^2}9$. Equal weights win."
      },
      "trick": "Weights must add to $1$ for an unbiased mean; equal weights give the least variance.",
      "trap": "Picking the estimator that uses more arithmetic.",
      "drill": [
        "6406532136088",
        "640653696868",
        "640653565382"
      ]
    }
  ]
};

  A.cheat["s2-bayes"] = {
    "lookup": [
    [
      "\"Beta prior\", \"posterior\" for a proportion",
      "Add successes to the first number, failures to the second.",
      "",
      "beta-binomial"
    ],
    [
      "\"Gamma prior\" with Poisson data",
      "Add the total count to the shape and the number of observations to the rate.",
      "",
      "gamma-poisson"
    ],
    [
      "\"$p$ is either ... or ...\"",
      "Prior times likelihood for each value, then share out.",
      "",
      "two-point"
    ],
    [
      "\"posterior mode\", \"Bayes estimate\"",
      "Mean for squared error, mode for the most likely value.",
      "",
      "posterior-summaries"
    ]
  ],
    "cards": [
    {
      "id": "beta-binomial",
      "concept": [
        "beta-binomial-updating"
      ],
      "tone": 1,
      "title": "Beta prior, success counts",
      "spot": [
        "A prior on $p$ and data that are successes and failures."
      ],
      "formula": "\\mathrm{Beta}(\\alpha,\\beta)\\ \\to\\ \\mathrm{Beta}(\\htmlClass{nh-i1}{\\alpha+x},\\ \\htmlClass{nh-i2}{\\beta+n-x})",
      "parts": [
        [
          "$\\alpha+x$",
          "First parameter after the data.",
          1
        ],
        [
          "$\\beta+n-x$",
          "Second parameter after the data.",
          2
        ]
      ],
      "tiny": {
        "ask": "Prior Beta$(2,2)$, then $7$ successes in $10$. Posterior mean?",
        "answer": "Beta$(9,5)$, mean $\\frac9{14}$."
      },
      "trick": "Uniform prior is Beta$(1,1)$.",
      "trap": "Adding the number of trials instead of the failures.",
      "drill": [
        "6406532136081",
        "6406532125043",
        "6406531861367",
        "6406531851958",
        "6406531043269"
      ]
    },
    {
      "id": "gamma-poisson",
      "concept": [
        "gamma-poisson-updating"
      ],
      "tone": 2,
      "title": "Gamma prior, counts",
      "spot": [
        "A prior on a rate and observed counts."
      ],
      "formula": "\\mathrm{Gamma}(\\alpha,\\beta)\\ \\to\\ \\mathrm{Gamma}\\big(\\htmlClass{nh-i1}{\\alpha+\\textstyle\\sum x_i},\\ \\htmlClass{nh-i2}{\\beta+n}\\big)",
      "parts": [
        [
          "$\\alpha+\\sum x_i$",
          "New shape.",
          1
        ],
        [
          "$\\beta+n$",
          "New rate.",
          2
        ]
      ],
      "tiny": {
        "ask": "Prior Gamma$(3,1)$ and counts $2,4,1$. Posterior mean?",
        "answer": "Gamma$(10,4)$, mean $2.5$."
      },
      "trick": "For exponential data add $n$ to the shape and $\\sum x_i$ to the rate.",
      "trap": "Using the sample mean where the total is needed.",
      "drill": [
        "6406532125046",
        "6406531861353",
        "6406531851945",
        "640653696879",
        "640653563129"
      ]
    },
    {
      "id": "two-point",
      "concept": [
        "bayes-on-a-two-point-prior"
      ],
      "tone": 3,
      "title": "A prior on two values",
      "spot": [
        "The parameter can only take a few listed values."
      ],
      "formula": "P(\\theta_i\\mid x)\\propto\\htmlClass{nh-i1}{\\pi(\\theta_i)}\\,\\htmlClass{nh-i2}{L(\\theta_i)}",
      "parts": [
        [
          "prior",
          "Weight before the data.",
          1
        ],
        [
          "likelihood",
          "Chance of the data at that value.",
          2
        ]
      ],
      "tiny": {
        "ask": "$p$ is $0.2$ or $0.8$, equally likely. One toss is heads. Posterior of $0.8$?",
        "answer": "Weights $0.1$ and $0.4$, so $0.8$."
      },
      "trick": "Common factors in the likelihood cancel.",
      "trap": "Forgetting to divide by the total of the products.",
      "drill": [
        "6406532136074"
      ]
    },
    {
      "id": "posterior-summaries",
      "concept": [
        "posterior-mode"
      ],
      "tone": 4,
      "title": "Posterior mean and mode",
      "spot": [
        "A named posterior and one number asked from it."
      ],
      "formula": "\\htmlClass{nh-i1}{\\tfrac{\\alpha}{\\alpha+\\beta}}\\quad\\text{and}\\quad\\htmlClass{nh-i2}{\\tfrac{\\alpha-1}{\\alpha+\\beta-2}}",
      "parts": [
        [
          "mean",
          "$\\frac{\\alpha}{\\alpha+\\beta}$ for a Beta.",
          1
        ],
        [
          "mode",
          "$\\frac{\\alpha-1}{\\alpha+\\beta-2}$ when both exceed $1$.",
          2
        ]
      ],
      "tiny": {
        "ask": "Mode of Beta$(5,3)$?",
        "answer": "$\\frac4{6}=\\frac23$."
      },
      "trick": "A Gamma with shape $\\alpha\\ge1$ has mode $(\\alpha-1)/\\beta$.",
      "trap": "Reporting the mean when the mode was asked.",
      "drill": []
    }
  ]
};

  A.cheat["s2-testing"] = {
    "lookup": [
    [
      "\"claims\", \"suspects\", \"wants to test\"",
      "Put the suspicion in $H_A$ and equality in $H_0$.",
      "",
      "hypotheses"
    ],
    [
      "\"Type I\", \"Type II\", \"power\", \"significance level\"",
      "Fix which hypothesis is true, then find the chance of the rejection region.",
      "",
      "errors-power"
    ],
    [
      "\"known variance\", \"p-value\"",
      "Standardise, then take the tail that matches $H_A$.",
      "",
      "z-test"
    ],
    [
      "\"variance unknown\", \"test the variance\"",
      "Unknown $\\sigma$ and a mean: $t$. A claim about $\\sigma^2$: $\\chi^2$.",
      "",
      "t-chi"
    ],
    [
      "\"two independent samples\"",
      "Means: difference over the combined standard error. Variances: ratio.",
      "",
      "two-sample"
    ]
  ],
    "cards": [
    {
      "id": "hypotheses",
      "concept": [
        "setting-up-hypotheses"
      ],
      "tone": 1,
      "title": "Set up the two hypotheses",
      "spot": [
        "A story with a stated value and a doubt about it."
      ],
      "formula": "\\htmlClass{nh-i1}{H_0:\\mu=\\mu_0}\\qquad \\htmlClass{nh-i2}{H_A:\\mu<\\mu_0}",
      "parts": [
        [
          "$H_0$",
          "The claim being tested, with equality.",
          1
        ],
        [
          "$H_A$",
          "What the data would have to show.",
          2
        ]
      ],
      "tiny": {
        "ask": "A pack says $500$ g. A buyer suspects it is lighter.",
        "answer": "$H_0:\\mu=500$, $H_A:\\mu<500$, a left-tailed test."
      },
      "trick": "\"Different\" or \"changed\" means two-tailed.",
      "trap": "Choosing the direction from the data instead of the suspicion.",
      "drill": [
        "6406532125036",
        "6406532136096",
        "6406531851960",
        "6406531043272",
        "640653903768"
      ]
    },
    {
      "id": "errors-power",
      "concept": [
        "errors-and-power"
      ],
      "tone": 2,
      "title": "Two errors and power",
      "spot": [
        "A rule such as \"reject if $\\overline X>c$\"."
      ],
      "formula": "\\htmlClass{nh-i1}{\\alpha}=P(\\text{reject}\\mid H_0),\\quad \\htmlClass{nh-i2}{\\beta}=P(\\text{keep}\\mid H_A)",
      "parts": [
        [
          "$\\alpha$",
          "Reject although $H_0$ is true.",
          1
        ],
        [
          "$\\beta$",
          "Keep $H_0$ although $H_A$ is true.",
          2
        ],
        [
          "power",
          "$1-\\beta$.",
          3
        ]
      ],
      "tiny": {
        "ask": "$n=25$, $\\sigma=10$, $H_0:\\mu=0$, reject if $\\overline X>3.29$. Find $\\alpha$.",
        "answer": "$\\mathrm{sd}=2$, so $z=1.645$ and $\\alpha=0.05$."
      },
      "trick": "Standardise with the mean of whichever hypothesis you assume.",
      "trap": "Computing $\\beta$ with the null mean.",
      "drill": [
        "6406532125040",
        "6406532136097",
        "6406531851942",
        "6406531861362",
        "6406531043261"
      ]
    },
    {
      "id": "z-test",
      "concept": [
        "z-tests-and-p-values"
      ],
      "tone": 3,
      "title": "z test and p value",
      "spot": [
        "A sample mean with $\\sigma$ known, or a large-sample proportion."
      ],
      "formula": "\\htmlClass{nh-i1}{z}=\\dfrac{\\overline x-\\mu_0}{\\sigma/\\sqrt n}",
      "parts": [
        [
          "$z$",
          "Distance from the null value in standard errors.",
          1
        ],
        [
          "p value",
          "Tail area beyond what was seen.",
          2
        ]
      ],
      "tiny": {
        "ask": "$\\mu_0=20$, $\\sigma=6$, $n=36$, $\\overline x=22$, right-tailed. p value?",
        "answer": "$z=2$, so $p=1-\\Phi(2)\\approx0.023$."
      },
      "trick": "Two-tailed: double the one-sided area. Reject when $p<\\alpha$.",
      "trap": "Using $\\sigma$ instead of $\\sigma/\\sqrt n$.",
      "drill": [
        "6406532136075",
        "6406532125039",
        "6406531861352",
        "6406531851939",
        "6406531043264"
      ]
    },
    {
      "id": "t-chi",
      "concept": [
        "t-and-chi-square-tests"
      ],
      "tone": 4,
      "title": "t and chi-square tests",
      "spot": [
        "Small normal sample with only $S$ available."
      ],
      "formula": "\\htmlClass{nh-i1}{T=\\dfrac{\\overline X-\\mu_0}{S/\\sqrt n}},\\qquad \\htmlClass{nh-i2}{\\chi^2=\\dfrac{(n-1)S^2}{\\sigma_0^2}}",
      "parts": [
        [
          "$t_{n-1}$",
          "For the mean.",
          1
        ],
        [
          "$\\chi^2_{n-1}$",
          "For the variance.",
          2
        ]
      ],
      "tiny": {
        "ask": "$n=9$, $s=3$, $\\mu_0=10$, $\\overline x=12$. Statistic?",
        "answer": "$t=\\frac{2}{3/3}=2$ with $8$ degrees of freedom."
      },
      "trick": "Degrees of freedom are $n-1$ for both.",
      "trap": "Using the normal table when $\\sigma$ is unknown.",
      "drill": [
        "6406531851946",
        "6406531861365",
        "640653816058",
        "640653611389",
        "640653563118"
      ]
    },
    {
      "id": "two-sample",
      "concept": [
        "comparing-two-samples"
      ],
      "tone": 5,
      "title": "Two samples",
      "spot": [
        "Two groups compared."
      ],
      "formula": "\\htmlClass{nh-i1}{z=\\dfrac{\\overline x-\\overline y}{\\sqrt{\\sigma_1^2/n_1+\\sigma_2^2/n_2}}},\\qquad \\htmlClass{nh-i2}{F=\\dfrac{S_1^2}{S_2^2}}",
      "parts": [
        [
          "$z$",
          "When both variances are known.",
          1
        ],
        [
          "$F$",
          "Ratio of sample variances.",
          2
        ]
      ],
      "tiny": {
        "ask": "$\\sigma_1^2=4,n_1=4$, $\\sigma_2^2=9,n_2=3$, difference of means $4$. $z$?",
        "answer": "Standard error $\\sqrt{1+3}=2$, so $z=2$."
      },
      "trick": "$S_1^2/S_2^2$ has $F(n_1-1,n_2-1)$ when the variances are equal.",
      "trap": "Adding standard errors instead of their squares.",
      "drill": [
        "6406532136077",
        "6406532125041",
        "640653903772",
        "640653565385",
        "640653903773"
      ]
    }
  ]
};
})();
