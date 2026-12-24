/* Cheat sheet for Maths 1 End term, written by hand; emit leaves it alone. A formula card: {id, concept: [toc.js ids], tone: 1-5, title,
 * spot: [..], formula (\htmlClass{nh-i1}{..}), parts: [[symbol, meaning, tone]], tiny: {ask, answer}, trick, trap,
 * drill: [question ids, never from the newest day's papers]}. */
(function () {
  var A = window.APP, R = String.raw;
  A.cheat = A.cheat || {};

  A.cheat["m1-sets"] = {
    lookup: [
      [R`"which of the statements about the relation are true"`, R`Test reflexive, symmetric, transitive one by one.`, "", "sets-rel-test"],
      [R`"divides $(x-y)$", "$x+y=$ a number", "$\lvert x-y\rvert \le$"`, R`Match the standard shape and read off its properties.`, "", "sets-rel-shapes"],
      [R`"each student plays at least one"`, R`Put the total equal to the three-set union formula.`, "", "sets-three"],
      [R`"find the cardinality", "non-empty subsets"`, R`Work the brackets first, then count; subsets are $2^n$.`, "", "sets-ops"]
    ],
    cards: [
      {
        id: "sets-rel-test", concept: ["relations-and-their-properties"], tone: 1, title: "Test the three relation properties",
        spot: [R`A relation is given by a rule such as $\{(a,b)\mid \ldots\}$.`, R`The options say reflexive, symmetric or transitive.`],
        formula: R`\begin{gathered}\htmlClass{nh-i1}{\text{reflexive: }(a,a)\in R\ \ \forall a}\\ \htmlClass{nh-i2}{\text{symmetric: }(a,b)\in R\Rightarrow(b,a)\in R}\\ \htmlClass{nh-i3}{\text{transitive: }(a,b),(b,c)\in R}\\ \htmlClass{nh-i3}{\Rightarrow(a,c)\in R}\end{gathered}`,
        parts: [["Reflexive", "Every element of the set is related to itself.", 1], ["Symmetric", "Every pair also appears reversed.", 2], ["Transitive", "Every two-step chain has the direct pair.", 3]],
        tiny: { ask: R`On $\{1,2,3\}$, $R=\{(1,1),(2,2),(3,3),(1,2),(2,1),(2,3),(3,2)\}$. Which properties hold?`, answer: R`All of $(1,1),(2,2),(3,3)$ are there: reflexive. Every pair has its reverse: symmetric. $(1,2)$ and $(2,3)$ are there but $(1,3)$ is not: not transitive.` },
        trick: R`One counterexample kills a property. Try small numbers such as $0, 1, 2$ and the two ends of the allowed gap.`,
        trap: R`Transitivity also covers chains that come back: $(a,b)$ and $(b,a)$ force $(a,a)$. An equivalence relation needs all three.`,
        drill: ["640653696796", "640653902339", "6406531861298", "6406532125000"]
      },
      {
        id: "sets-rel-shapes", concept: ["relations-and-their-properties"], tone: 3, title: "Relations the paper reuses",
        spot: [R`The rule is a difference, a sum, an inequality or divisibility.`, R`The set is $\mathbb{Z}$ or $\mathbb{N}$.`],
        formula: R`\begin{gathered}\htmlClass{nh-i1}{n\mid(x-y)}:\ \text{ref, sym, trans}\\ \htmlClass{nh-i2}{\lvert x-y\rvert\le k}:\ \text{ref, sym}\\ \htmlClass{nh-i3}{x<y}:\ \text{trans only}\\ \htmlClass{nh-i4}{x+y=k}:\ \text{sym only}\end{gathered}`,
        parts: [[R`$n\mid(x-y)$`, R`Same remainder on dividing by $n\ge 1$, on $\mathbb{Z}$: an equivalence relation.`, 1], [R`$\lvert x-y\rvert\le k$`, R`Close numbers, on $\mathbb{Z}$ with $k\ge 1$: not transitive.`, 2], [R`$x<y$`, R`Strict order: never related to itself.`, 3], [R`$x+y=k$`, R`Fixed sum, on all of $\mathbb{Z}$: swapping keeps the sum.`, 4]],
        tiny: { ask: R`On $\mathbb{Z}$, $R=\{(x,y)\mid x+y=5\}$. Which properties hold?`, answer: R`Symmetric, since $y+x=5$ too. Not reflexive: $(1,1)$ gives $2$. Not transitive: $(1,4)$ and $(4,1)$ are in $R$ but $(1,1)$ is not.` },
        trick: R`Parity rules such as "$a+b$ is even" mean $2\mid(a-b)$, so all three properties hold.`,
        trap: R`A relation is a function only if each first element has exactly one partner. $\lvert x-y\rvert\le 5$ gives each $x$ eleven partners in $\mathbb{Z}$, so it is not a function.`,
        drill: ["640653902339", "6406531861298", "640653696796", "6406532125000"]
      },
      {
        id: "sets-three", concept: ["counting-with-sets"], tone: 2, title: "Three-set counting",
        spot: [R`Numbers of students for three games or subjects, with overlaps.`, R`The line "each plays at least one".`],
        formula: R`\begin{gathered}\lvert A\cup B\cup C\rvert=\htmlClass{nh-i1}{\lvert A\rvert+\lvert B\rvert+\lvert C\rvert}\\ -\htmlClass{nh-i2}{\big(\lvert A\cap B\rvert+\lvert B\cap C\rvert+\lvert A\cap C\rvert\big)}\\ +\htmlClass{nh-i3}{\lvert A\cap B\cap C\rvert}\end{gathered}`,
        parts: [["Singles", "Add the three set sizes.", 1], ["Pairs", "Subtract each pairwise overlap once.", 2], ["Triple", "Add back the group that is in all three.", 3]],
        tiny: { ask: R`$30$ students each play at least one of $A, B, C$. $\lvert A\rvert=15$, $\lvert B\rvert=14$, $\lvert C\rvert=12$, $\lvert A\cap B\rvert=5$, $\lvert B\cap C\rvert=4$, all three $=2$. How many play $A$ and $C$ but not $B$?`, answer: R`$30=41-(5+4+x)+2$, so $x=\lvert A\cap C\rvert=4$. Without $B$: $4-2=2$.` },
        trick: R`Draw the Venn diagram and fill from the centre outwards; every later subquestion is then a lookup.`,
        trap: R`"$A$ and $C$" includes those in all three. For "but not $B$", subtract the triple. The union equals the class size only if everyone is in at least one set.`,
        drill: ["640653611377", "640653611378"]
      },
      {
        id: "sets-ops", concept: ["counting-with-sets"], tone: 4, title: "Set operations and subsets",
        spot: [R`Small listed sets with $\cap$ and $\cup$ in brackets.`, R`A count of subsets is asked.`],
        formula: R`\begin{gathered}\text{subsets}=2^{\htmlClass{nh-i1}{n}}\\ \htmlClass{nh-i2}{\text{non-empty subsets}}=2^{\htmlClass{nh-i1}{n}}-1\end{gathered}`,
        parts: [[R`$n$`, "Number of distinct elements in the set.", 1], ["Non-empty", "Drop the empty set.", 2]],
        tiny: { ask: R`$A=\{1,2,3,4\}$, $B=\{3,4,5\}$. Find $\lvert A\cap(B\cup\{1\})\rvert$, then the number of non-empty subsets of that set.`, answer: R`$B\cup\{1\}=\{1,3,4,5\}$, so the intersection is $\{1,3,4\}$: size $3$, with $2^3-1=7$ non-empty subsets.` },
        trick: R`Proper subsets also number $2^n-1$; non-empty proper subsets number $2^n-2$ (for $n\ge 1$).`,
        trap: R`Listing a repeated element twice, or forgetting that the empty set is a subset.`,
        drill: ["640653565373", "640653563106"]
      }
    ]
  };

  A.cheat["m1-functions"] = {
    lookup: [
      [R`"largest interval which can be a domain"`, R`Write every root, log and denominator condition and intersect them.`, "", "fn-domain"],
      [R`"$(g\circ f)(x)$ on its domain of definition"`, R`Substitute inside out, keeping the inner domain.`, "", "fn-compose"],
      [R`"is one-one", "onto", "invertible"`, R`Look for two inputs with one output, then compare range with codomain.`, "", "fn-inverse"],
      [R`"range of the function"`, R`List the outputs that are actually reached.`, "", "fn-range"],
      [R`"$f(x+y)=f(x)f(y)$"`, R`Put in $x=y=0$ and other easy values.`, "", "fn-equation"]
    ],
    cards: [
      {
        id: "fn-domain", concept: ["domain-and-range"], tone: 2, title: "Domain of nested logs, roots and fractions",
        spot: [R`A log inside a log, or a root inside a log.`, R`The answer wanted is $a+b$ for the interval $(a,b)$.`],
        formula: R`\begin{gathered}\sqrt{u}:\ \htmlClass{nh-i1}{u\ge 0}\qquad \frac{1}{v}:\ \htmlClass{nh-i2}{v\ne 0}\\ \log_b w:\ \htmlClass{nh-i3}{w>0}\\ \log_b w>c:\ \htmlClass{nh-i4}{\begin{cases}w>b^{c}, & b>1\\ 0<w<b^{c}, & 0<b<1\end{cases}}\end{gathered}`,
        parts: [["Even root", "The inside is not negative.", 1], ["Denominator", "It is never zero.", 2], ["Log", R`Its argument is strictly positive ($b>0$, $b\ne 1$).`, 3], ["Outer log", "It turns into an inequality on the inner one; a base below 1 flips it.", 4]],
        tiny: { ask: R`Domain of $\log_2\big(2-\log_3(x-1)\big)$?`, answer: R`Need $x-1>0$ and $\log_3(x-1)<2$, so $0<x-1<9$: the domain is $(1,10)$.` },
        trick: R`Peel from the outside in: each layer gives one inequality for the layer below.`,
        trap: R`Forgetting to flip for base $\tfrac12$. For $\dfrac{f_1}{f_2}$ remove only the zeros of the denominator $f_2$, not those of $f_1$.`,
        drill: ["640653565378", "6406531861302", "6406531851883", "6406532136017", "6406532136021"]
      },
      {
        id: "fn-compose", concept: ["composition-of-functions"], tone: 1, title: "Composite function and its domain",
        spot: [R`$f$ and $g$ are a root, a log or an exponential.`, R`Options give a formula or a domain for $g\circ f$ or $f\circ g$.`],
        formula: R`\begin{gathered}(g\circ f)(x)=\htmlClass{nh-i1}{g}\big(\htmlClass{nh-i2}{f(x)}\big)\\ \text{domain}=\{x\in\htmlClass{nh-i3}{D_f}: f(x)\in\htmlClass{nh-i4}{D_g}\}\end{gathered}`,
        parts: [[R`$g$`, "The outer function, applied second.", 1], [R`$f(x)$`, "The inner value, worked out first.", 2], [R`$D_f$`, "The input must be allowed by the inner function.", 3], [R`$D_g$`, "The inner value must be allowed by the outer one.", 4]],
        tiny: { ask: R`$f(x)=\sqrt{x-1}$ and $g(x)=x^2+3$. Find $g\circ f$ and its domain.`, answer: R`$(g\circ f)(x)=(x-1)+3=x+2$, but only for $x\ge 1$: the domain is $[1,\infty)$.` },
        trick: R`Check the formula by putting one allowed number into both sides.`,
        trap: R`Reading the domain from the simplified formula. $x+2$ looks fine everywhere, but the square root inside still needs $x\ge 1$.`,
        drill: ["640653902338", "6406531861297", "6406531851878", "6406532136021"]
      },
      {
        id: "fn-inverse", concept: ["one-one-onto-and-inverse-functions"], tone: 5, title: "One-one, onto, invertible",
        spot: [R`Options use the words one-one, onto, invertible or decreasing.`, R`Watch the sets written after $f:$ such as $\mathbb{Q}\to\mathbb{Q}$.`],
        formula: R`\begin{gathered}\htmlClass{nh-i1}{\text{one-one}}:\ f(x_1)=f(x_2)\Rightarrow x_1=x_2\\ \htmlClass{nh-i2}{\text{onto}}:\ \text{range}=\text{codomain}\\ \htmlClass{nh-i3}{f^{-1}}\text{ exists}\iff\text{one-one and onto}\end{gathered}`,
        parts: [["One-one", "No output is used twice.", 1], ["Onto", "Every member of the codomain is hit.", 2], ["Inverse", "Needs both; if no codomain is given, take it to be the range, so one-one is enough.", 3]],
        tiny: { ask: R`$f:[0,\infty)\to\mathbb{R}$, $f(x)=\big(\sqrt{x}\big)^2+1$. One-one? Onto?`, answer: R`Here $f(x)=x+1$ on $x\ge 0$. It is increasing, so one-one. Its range is $[1,\infty)$, not $\mathbb{R}$, so it is not onto.` },
        trick: R`Strictly increasing or strictly decreasing on the whole domain means one-one. $\log\lvert x-1\rvert$ is not: $x=0$ and $x=2$ give the same value.`,
        trap: R`Simplifying away the domain: $e^{\ln x}=x$ only for $x>0$. So $-\big(e^{\ln x}\big)^2$ is $-x^2$ on $(0,\infty)$, where it is one-one.`,
        drill: ["640653565375", "640653563108", "640653611372", "640653696794"]
      },
      {
        id: "fn-range", concept: ["domain-and-range"], tone: 3, title: "Range of floor and piecewise functions",
        spot: [R`A floor bracket $\lfloor\ \rfloor$, or cases split into rationals and irrationals.`, R`"Number of elements in the range".`],
        formula: R`\begin{gathered}\lfloor \htmlClass{nh-i1}{y}\rfloor=\htmlClass{nh-i2}{m}\iff m\le y<m+1\quad(m\in\mathbb{Z})\end{gathered}`,
        parts: [[R`$y$`, "The inside value; find its range first.", 1], [R`$m$`, "The integer at or just below it.", 2]],
        tiny: { ask: R`How many elements are in the range of $\lfloor 2\cos x\rfloor$ over $\mathbb{R}$?`, answer: R`$2\cos x$ covers $[-2,2]$, so the floor takes $-2,-1,0,1,2$: five values.` },
        trick: R`For a piecewise rule, find the outputs of each piece and take the union.`,
        trap: R`Missing a value reached at only one point, such as the top endpoint. And check whether a constant piece such as $0$ already belongs to the other piece's outputs.`,
        drill: ["640653563107", "640653565374"]
      },
      {
        id: "fn-equation", concept: ["composition-of-functions"], tone: 4, title: "A rule linking f(x+y) to f(x), f(y)",
        spot: [R`A rule true "for all $x,y$" and one or two given values.`],
        formula: R`\begin{gathered}f(\htmlClass{nh-i1}{x}+\htmlClass{nh-i2}{y})=f(x)\,f(y)\\ f(1)\ne 0\ \Rightarrow\ \htmlClass{nh-i3}{f(0)=1}\end{gathered}`,
        parts: [[R`$x$`, "Choose it freely.", 1], [R`$y$`, "Choose it freely.", 2], [R`$f(0)$`, R`From $f(1)=f(1)\,f(0)$.`, 3]],
        tiny: { ask: R`$f(x+y)=f(x)f(y)$ and $f(1)=3$. Find $f(0)$, $f(3)$ and $f(-1)$.`, answer: R`$f(0)=1$; $f(3)=3^3=27$; $1=f(1)f(-1)$ gives $f(-1)=\tfrac13$.` },
        trick: R`For a whole number $n\ge 1$, $f(n)=f(1)^n$.`,
        trap: R`Using every number in the data. A given derivative value is not needed to find $f(0)$.`,
        drill: ["640653563098"]
      }
    ]
  };

  A.cheat["m1-lines"] = {
    lookup: [
      [R`"passing through the intersection of lines"`, R`Solve the pair, then write the parallel or perpendicular line and fit the point.`, "", "line-through"],
      [R`"varies linearly", "collinear"`, R`Build the line from two points.`, "", "line-two-points"],
      [R`"$PQRS$ be a parallelogram"`, R`Diagonals share a midpoint; get the missing vertex.`, "", "line-parallelogram"],
      [R`"SSE", "sum of squared errors"`, R`Predict, subtract, square, add.`, "", "line-sse"]
    ],
    cards: [
      {
        id: "line-through", concept: ["equations-and-distances-of-lines"], tone: 1, title: "Line through an intersection, parallel or perpendicular",
        spot: [R`Two lines meet, and a third line gives the direction.`],
        formula: R`\begin{gathered}\text{given } \htmlClass{nh-i1}{ax+by}+c=0\\ \text{parallel: } ax+by+\htmlClass{nh-i2}{k}=0\\ \text{perpendicular: } \htmlClass{nh-i3}{bx-ay}+k=0\end{gathered}`,
        parts: [[R`$ax+by$`, "The part that fixes the direction.", 1], [R`$k$`, "Found by putting in the meeting point.", 2], [R`$bx-ay$`, "Swap the coefficients and change one sign.", 3]],
        tiny: { ask: R`Line through the meeting point of $x+y=5$ and $x-y=1$, perpendicular to $2x+y=4$?`, answer: R`They meet at $(3,2)$. Write $x-2y+k=0$: $3-4+k=0$, so $x-2y+1=0$.` },
        trick: R`In an options question, first strike out the wrong slopes, then test the meeting point in what is left.`,
        trap: R`Perpendicular slopes multiply to $-1$ (for two non-vertical lines): flip and change the sign, not just one of the two.`,
        drill: ["640653565367", "640653563100"]
      },
      {
        id: "line-two-points", concept: ["equations-and-distances-of-lines"], tone: 2, title: "Line from two points (linear models, collinear)",
        spot: [R`Two known readings and a quantity that changes linearly.`, R`Points said to be collinear with an unknown point.`],
        formula: R`\begin{gathered}\htmlClass{nh-i1}{m}=\frac{y_2-y_1}{x_2-x_1}\quad(x_1\ne x_2)\\ y-\htmlClass{nh-i2}{y_1}=m\,(x-\htmlClass{nh-i2}{x_1})\end{gathered}`,
        parts: [[R`$m$`, "Change in y per unit change in x.", 1], [R`$(x_1,y_1)$`, "Either of the two known points.", 2]],
        tiny: { ask: R`A ride of $2$ km costs $70$ and of $6$ km costs $150$; fare is linear. Fare for $10$ km?`, answer: R`$m=\tfrac{80}{4}=20$, so $y=20x+30$ and $y(10)=230$.` },
        trick: R`"Both scales read the same" means put $y=x$. A point collinear with two different pairs is where those two lines meet.`,
        trap: R`Swapping which quantity is $x$ and which is $y$ inverts the slope.`,
        drill: ["640653611379", "640653902340"]
      },
      {
        id: "line-parallelogram", concept: ["equations-and-distances-of-lines"], tone: 4, title: "Parallelogram vertex and triangle area",
        spot: [R`Three vertices given in order letters, the fourth unknown.`, R`The area of a triangle made of three of them.`],
        formula: R`\begin{gathered}\htmlClass{nh-i1}{R}=Q+S-P\\ \htmlClass{nh-i2}{\Delta}=\tfrac12\big\lvert u_1v_2-u_2v_1\big\rvert\end{gathered}`,
        parts: [[R`$R$`, R`Opposite $P$ in $PQRS$: diagonals $PR$ and $QS$ share a midpoint.`, 1], [R`$\Delta$`, R`Area of a triangle with side vectors $(u_1,u_2)$ and $(v_1,v_2)$ from one corner.`, 2]],
        tiny: { ask: R`$P(0,0)$, $Q(4,1)$, $S(1,3)$ in parallelogram $PQRS$. Find $R$ and the area of $\triangle QRS$.`, answer: R`$R=(5,4)$. A diagonal halves the parallelogram, so $\triangle QRS$ equals $\triangle PQS=\tfrac12\lvert 4\cdot 3-1\cdot 1\rvert=\tfrac{11}{2}$.` },
        trick: R`$\triangle QRS$ has the same area as $\triangle PQS$, so you do not even need $R$.`,
        trap: R`Using $R=P+Q-S$ or another order. The vertex opposite $P$ is $R$.`,
        drill: ["640653696778"]
      },
      {
        id: "line-sse", concept: ["line-of-best-fit-and-squared-error"], tone: 5, title: "Sum of squared errors of a line",
        spot: [R`A data table and a line such as $\hat y=mx+c$.`, R`"Find the SSE".`],
        formula: R`\text{SSE}=\sum_{i}\big(\htmlClass{nh-i1}{y_i}-\htmlClass{nh-i2}{\hat y_i}\big)^{2}`,
        parts: [[R`$y_i$`, "Observed value in the table.", 1], [R`$\hat y_i$`, R`Value the line predicts at $x_i$.`, 2]],
        tiny: { ask: R`Data $(1,2),(2,5),(3,5)$ and $\hat y=2x$. SSE?`, answer: R`Predictions $2,4,6$; errors $0,1,-1$; SSE $=0+1+1=2$.` },
        trick: R`Make one row each for $x$, $\hat y$, $y-\hat y$ and its square, then add the last row.`,
        trap: R`The table may list the $y$ row first. Read which quantity the question calls $x$. Square each error before adding.`,
        drill: ["640653902341", "6406532124997"]
      }
    ]
  };

  A.cheat["m1-quadratics"] = {
    lookup: [
      [R`"maximum value is", "axis of symmetry", "vertex at"`, R`Start from $a(x-h)^2+k$ and fit one more point for $a$.`, "", "quad-vertex-form"],
      [R`"which statements are true about $f(x)=x^2+\ldots$"`, R`Find the vertex and $f(0)$; on all of $\mathbb{R}$ it is never one-one.`, "", "quad-read"],
      [R`"time to reach the ground", "points of intersection"`, R`Set the expression to zero (or the two equal) and solve.`, "", "quad-roots"],
      [R`"discriminant", "slope at $x=$"`, R`Turn each fact into an equation in $a, b, c$.`, "", "quad-facts"]
    ],
    cards: [
      {
        id: "quad-vertex-form", concept: ["vertex-maximum-and-minimum"], tone: 1, title: "Build it from the vertex",
        spot: [R`The maximum, minimum, axis or vertex is given.`, R`One more point, often the $y$-intercept.`],
        formula: R`f(x)=\htmlClass{nh-i1}{a}\,(x-\htmlClass{nh-i2}{h})^2+\htmlClass{nh-i3}{k}`,
        parts: [[R`$a$`, R`$a<0$ gives a maximum, $a>0$ a minimum.`, 1], [R`$h$`, R`The axis of symmetry $x=h=-\dfrac{b}{2a}$.`, 2], [R`$k$`, "The maximum or minimum value.", 3]],
        tiny: { ask: R`Axis $x=1$, maximum $5$, passes through $(3,-3)$. Find $f$.`, answer: R`$-3=a(2)^2+5$, so $a=-2$ and $f(x)=-2(x-1)^2+5=-2x^2+4x+3$.` },
        trick: R`If the vertex is where two parabolas with the same $x^2$ coefficient meet, the $x^2$ terms cancel: one linear equation gives $h$.`,
        trap: R`Sign of $h$: vertex at $x=-3$ means $(x+3)^2$.`,
        drill: ["640653565371", "640653563104", "6406532124999", "6406532136019"]
      },
      {
        id: "quad-read", concept: ["vertex-maximum-and-minimum"], tone: 3, title: "Read facts off a given quadratic",
        spot: [R`A quadratic with numbers, and statements about vertex, intercept, one-one or inverse.`],
        formula: R`\begin{gathered}\text{vertex}=\Big(\htmlClass{nh-i1}{-\tfrac{b}{2a}},\ f\big(-\tfrac{b}{2a}\big)\Big)\\ y\text{-intercept}=\htmlClass{nh-i2}{c}\end{gathered}`,
        parts: [[R`$-\tfrac{b}{2a}$`, R`$x$-coordinate of the turning point.`, 1], [R`$c$`, R`The value $f(0)$.`, 2]],
        tiny: { ask: R`$f(x)=x^2-6x+2$: vertex, $y$-intercept, one-one on $\mathbb{R}$?`, answer: R`Vertex $(3,-7)$, intercept $2$. Not one-one: $f(2)=f(4)=-6$.` },
        trick: R`On its full domain $\mathbb{R}$ a quadratic is never one-one, so it has no inverse there.`,
        trap: R`Putting $x=-\tfrac{b}{2a}$ back with a sign slip. Square the negative number with brackets.`,
        drill: ["640653902336", "6406531861296", "6406531851877"]
      },
      {
        id: "quad-roots", concept: ["roots-of-a-quadratic", "parabolas-in-context"], tone: 2, title: "Roots: ground, time and meeting points",
        spot: [R`A height or distance formula in $t$.`, R`Two curves that intersect.`],
        formula: R`x=\frac{-\htmlClass{nh-i2}{b}\pm\sqrt{\htmlClass{nh-i1}{b^2-4ac}}}{2\htmlClass{nh-i3}{a}}\quad(a\ne 0)`,
        parts: [[R`$b^2-4ac$`, "Positive: two real roots; zero: one repeated; negative: none.", 1], [R`$b$`, R`Coefficient of $x$; the two roots add to $-\dfrac{b}{a}$.`, 2], [R`$a$`, R`Coefficient of $x^2$; the roots multiply to $\dfrac{c}{a}$.`, 3]],
        tiny: { ask: R`A ball has height $h(t)=-5t^2+10t+15$. When does it land, and how high does it go?`, answer: R`$h=0$ gives $t^2-2t-3=0$, so $t=3$ (reject $t=-1$). Highest at $t=1$: $h=20$.` },
        trick: R`If only the sum or product of the roots is asked, use $-\tfrac{b}{a}$ or $\tfrac{c}{a}$ without solving.`,
        trap: R`Check what is asked: the $t$ values or the heights ($y$-coordinates). For heights, put each root back in. Drop negative time.`,
        drill: ["640653611381"]
      },
      {
        id: "quad-facts", concept: ["vertex-maximum-and-minimum"], tone: 4, title: "Find a, b, c from vertex, slope, discriminant",
        spot: [R`Clues about where the minimum is, the slope at a point and the discriminant.`],
        formula: R`\begin{gathered}\text{slope at }x:\ \htmlClass{nh-i1}{2ax+b}\\ \text{turning point: } \htmlClass{nh-i2}{b=-2ah}\\ \htmlClass{nh-i3}{D=b^2-4ac}\end{gathered}`,
        parts: [[R`$2ax+b$`, "Slope of the quadratic at that point.", 1], [R`$b=-2ah$`, R`Slope is zero at the turning point $x=h$.`, 2], [R`$D$`, "Used last, to get c.", 3]],
        tiny: { ask: R`$q(x)=ax^2+bx+c$ has its minimum at $x=2$, slope $6$ at $x=3$, and $D=12$. Find $q(1)$.`, answer: R`$b=-4a$, so $6a+b=2a=6$: $a=3$, $b=-12$. $144-12c=12$ gives $c=11$, and $q(1)=2$.` },
        trick: R`Order: vertex clue for $b$ in terms of $a$, slope for $a$, discriminant for $c$.`,
        trap: R`Taking the discriminant to be $b^2+4ac$, or using the minimum's $x$-value as the minimum value.`,
        drill: ["6406531851882"]
      }
    ]
  };

  A.cheat["m1-polynomials"] = {
    lookup: [
      [R`"$p(x)\to\infty$ as $x\to\infty$", "turning points"`, R`Read only the degree and the leading coefficient.`, "", "poly-ends"],
      [R`"is a factor", "the remainder is"`, R`Put the root of the divisor into $p$.`, "", "poly-remainder"],
      [R`"intersect at two points"`, R`Subtract the polynomials and count distinct real roots.`, "", "poly-meet"],
      [R`"maximum possible degree of the remainder", "degree of the quotient"`, R`Quotient: subtract degrees. Remainder: below the divisor.`, "", "poly-degrees"],
      [R`"sum of roots of $p(x)$"`, R`Use minus the second coefficient over the first.`, "", "poly-sum"]
    ],
    cards: [
      {
        id: "poly-ends", concept: ["degree-roots-and-multiplicity", "reading-a-polynomials-graph"], tone: 1, title: "End behaviour and turning points",
        spot: [R`Statements about $x\to\pm\infty$ or the number of turning points.`],
        formula: R`\begin{gathered}p(x)=\htmlClass{nh-i1}{a}x^{\htmlClass{nh-i2}{n}}+\cdots\quad(a\ne 0,\ n\ge 1)\\ \text{turning points}\le \htmlClass{nh-i3}{n-1}\end{gathered}`,
        parts: [[R`$a$`, R`Its sign is the sign of $p(x)$ far to the right.`, 1], [R`$n$`, "Even: both ends go the same way. Odd: opposite ways.", 2], [R`$n-1$`, "An upper limit, not always reached.", 3]],
        tiny: { ask: R`$p(x)=-3x^4+x^3+7$: what happens at both ends, and how many turning points at most?`, answer: R`Even degree, $a<0$: $p\to-\infty$ at both ends. At most $3$ turning points.` },
        trick: R`At a real root of odd multiplicity the graph crosses the axis; at even multiplicity it touches and turns back.`,
        trap: R`Saying a degree $n$ polynomial has $n$ turning points. For "increasing on an interval", check that it holds no turning point and that $p$ rises from the left end to the right end.`,
        drill: ["640653611375", "640653902342", "6406532125001", "640653696795"]
      },
      {
        id: "poly-remainder", concept: ["operations-and-division", "degree-roots-and-multiplicity"], tone: 2, title: "Remainder and factor theorem",
        spot: [R`Division by $x-r$, or "$x+a$ is a factor".`, R`An unknown constant inside $p$.`, R`$p(x)$ written as a linear factor times $ax^2+bx+c$.`],
        formula: R`\begin{gathered}p(x)=(x-\htmlClass{nh-i1}{r})\,\htmlClass{nh-i2}{q(x)}+\htmlClass{nh-i3}{p(r)}\end{gathered}`,
        parts: [[R`$r$`, R`Root of the divisor; for $x+a$ it is $-a$.`, 1], [R`$q(x)$`, R`Quotient, of degree one less than $p$.`, 2], [R`$p(r)$`, R`Remainder; it is $0$ exactly when $x-r$ is a factor.`, 3]],
        tiny: { ask: R`$p(x)=x^3+2x^2-x+a$ leaves remainder $10$ on division by $x-2$. Find $a$.`, answer: R`$p(2)=14+a=10$, so $a=-4$.` },
        trick: R`If $p(x)=(x+2)(ax^2+bx+c)$ and only $a+b+c$ is asked, put $x=1$: $a+b+c=\dfrac{p(1)}{3}$.`,
        trap: R`Putting $x=a$ for the factor $x+a$. The root is $-a$.`,
        drill: ["640653563102", "640653565369", "640653565370", "640653696795"]
      },
      {
        id: "poly-meet", concept: ["reading-a-polynomials-graph", "degree-roots-and-multiplicity"], tone: 3, title: "Where two graphs meet",
        spot: [R`Two long polynomials that share most terms.`],
        formula: R`\htmlClass{nh-i1}{p(x)}=\htmlClass{nh-i2}{q(x)}\iff p(x)-q(x)=0`,
        parts: [[R`$p(x)$`, "First curve.", 1], [R`$q(x)$`, "Second curve; the shared terms cancel.", 2]],
        tiny: { ask: R`At how many points do $y=x^5+x^2+1$ and $y=x^5+4x+1$ meet?`, answer: R`The difference is $x^2-4x=x(x-4)$, so two points: $x=0$ and $x=4$.` },
        trick: R`You never need the high powers once they cancel.`,
        trap: R`Cancelling a factor of $x$ and losing the meeting point at $x=0$.`,
        drill: ["640653902342", "6406532125001"]
      },
      {
        id: "poly-degrees", concept: ["operations-and-division"], tone: 4, title: "Degree of quotient and remainder",
        spot: [R`Polynomials with unknown coefficients and a "possible degree" question.`],
        formula: R`\begin{gathered}\deg(\text{quotient})=\htmlClass{nh-i1}{m}-\htmlClass{nh-i2}{n}\\ \deg(\text{remainder})\le n-1\ \ (\text{or remainder}=0)\end{gathered}`,
        parts: [[R`$m$`, "Degree of the polynomial being divided.", 1], [R`$n$`, R`Degree of the divisor, with $n\le m$.`, 2]],
        tiny: { ask: R`A degree $6$ polynomial is divided by a degree $2$ one. Quotient and remainder degrees?`, answer: R`Quotient degree $4$; remainder degree at most $1$, or the remainder is $0$.` },
        trick: R`"When $q$ divides $p$" means $p$ is being divided and $q$ is the divisor.`,
        trap: R`Giving the remainder too small a degree. Unless the coefficients force more cancellation, it can reach $n-1$.`,
        drill: ["640653611374", "640653696795"]
      },
      {
        id: "poly-sum", concept: ["degree-roots-and-multiplicity"], tone: 5, title: "Sum of the roots",
        spot: [R`"Sum of roots", often after finding a missing constant.`],
        formula: R`\begin{gathered}\htmlClass{nh-i1}{a_n}x^n+\htmlClass{nh-i2}{a_{n-1}}x^{n-1}+\cdots=0\\ \text{sum of roots}=-\frac{a_{n-1}}{a_n}\end{gathered}`,
        parts: [[R`$a_n$`, "Leading coefficient.", 1], [R`$a_{n-1}$`, "Next coefficient; zero if that power is missing.", 2]],
        tiny: { ask: R`Sum of the roots of $2x^3-12x^2+22x-12$?`, answer: R`$-\dfrac{-12}{2}=6$; indeed the roots are $1,2,3$.` },
        trick: R`The constant term does not change the sum, so an unknown constant does not matter.`,
        trap: R`Losing the minus sign. The formula counts all $n$ roots, repeats and non-real ones included.`,
        drill: ["640653563103"]
      }
    ]
  };

  A.cheat["m1-logarithms"] = {
    lookup: [
      [R`"$\log(\ldots)+\log(\ldots)=$"`, R`Join into one log, solve, then reject values that make an argument non-positive.`, "", "log-combine"],
      [R`"number of solutions" with $e^{2x}$ or $9^x$`, R`Let $t$ be the smaller exponential and keep only $t>0$.`, "", "log-substitute"],
      [R`"$\dfrac{1}{\log_{x-1} e}$"`, R`Flip each fraction into a log with base $e$.`, "", "log-flip"],
      [R`"$\log_2(\log_2 x)$"`, R`Put $L=\log_2 x$ and rewrite every base in terms of it.`, "", "log-nested"]
    ],
    cards: [
      {
        id: "log-combine", concept: ["exponential-and-logarithmic-equations"], tone: 1, title: "Join the logs, then check",
        spot: [R`A sum or difference of logs with the same base.`],
        formula: R`\begin{gathered}\log_b\htmlClass{nh-i1}{M}+\log_b\htmlClass{nh-i2}{N}=\log_b(MN)\\ \log_b M-\log_b N=\log_b\frac{M}{N}\\ (M,N>0,\ \ b>0,\ b\ne 1)\end{gathered}`,
        parts: [[R`$M$`, "First argument; must be positive.", 1], [R`$N$`, "Second argument; must be positive.", 2]],
        tiny: { ask: R`Solve $\log_2 x+\log_2(x-2)=3$.`, answer: R`$x(x-2)=8$ gives $x=4$ or $-2$. Only $x=4$ keeps both arguments positive.` },
        trick: R`A number on the other side such as $4\log 2+2\log 3$ becomes $\log(2^4\cdot 3^2)=\log 144$.`,
        trap: R`Counting the root that makes an argument negative.`,
        drill: ["640653565377", "640653563110", "6406532136022"]
      },
      {
        id: "log-substitute", concept: ["exponential-and-logarithmic-equations"], tone: 2, title: "Exponential equation as a quadratic",
        spot: [R`$e^{2x}$ with $e^x$, or $9^x$ with $3^x$.`],
        formula: R`\begin{gathered}\htmlClass{nh-i1}{t}=b^{x}>0,\qquad b^{2x}=\htmlClass{nh-i2}{t^2}\\ b^x=t\iff x=\log_b t\end{gathered}`,
        parts: [[R`$t$`, R`The new unknown; it is always positive ($b>0$, $b\ne 1$).`, 1], [R`$t^2$`, "The bigger exponential in terms of t.", 2]],
        tiny: { ask: R`How many solutions has $4^x-2^x-12=0$?`, answer: R`$t^2-t-12=0$ gives $t=4$ or $-3$. Only $2^x=4$ works: one solution, $x=2$.` },
        trick: R`To count solutions, just count the positive roots $t$; each gives exactly one $x$.`,
        trap: R`Counting the negative root of the quadratic.`,
        drill: ["640653563111", "6406532125002", "6406532136025"]
      },
      {
        id: "log-flip", concept: ["exponential-and-logarithmic-equations"], tone: 3, title: "Reciprocal of a log",
        spot: [R`Logs in a denominator with the unknown in the base.`],
        formula: R`\frac{1}{\log_{\htmlClass{nh-i1}{a}}\htmlClass{nh-i2}{c}}=\log_{c}a\qquad(a,c>0,\ \ a,c\ne 1)`,
        parts: [[R`$a$`, "Old base; it moves inside.", 1], [R`$c$`, "Old argument; it becomes the base.", 2]],
        tiny: { ask: R`Solve $\dfrac{1}{\log_x 10}+\dfrac{1}{\log_{x-3}10}=1$.`, answer: R`It becomes $\log_{10}x+\log_{10}(x-3)=1$, so $x(x-3)=10$: $x=5$ (reject $-2$).` },
        trick: R`After flipping, every term has the same base, so they join at once.`,
        trap: R`A base must be positive and not $1$. Check both bases at your answer.`,
        drill: ["6406532136022"]
      },
      {
        id: "log-nested", concept: ["exponential-and-logarithmic-equations"], tone: 4, title: "Nested logs with related bases",
        spot: [R`A log of a log, with bases such as $2$ and $4$.`],
        formula: R`\log_{b^{\htmlClass{nh-i1}{k}}}x=\frac{\htmlClass{nh-i2}{\log_b x}}{k}\quad(x,b>0,\ b\ne1,\ k\ne 0)`,
        parts: [[R`$k$`, "The power that links the two bases.", 1], [R`$\log_b x$`, "Call it L and use it everywhere.", 2]],
        tiny: { ask: R`Solve $\log_2(\log_3 x)+\log_2(\log_9 x)=3$ for $x>1$.`, answer: R`With $L=\log_3 x$: $\log_2\dfrac{L^2}{2}=3$, so $L^2=16$, $L=4$ (as $x>1$) and $x=81$.` },
        trick: R`Join the outer logs first, so only one outer log is left to undo.`,
        trap: R`Keeping $L<0$: the inner log is then negative and the outer log does not exist.`,
        drill: ["6406532124994"]
      }
    ]
  };
})();
(function () {
  var A = window.APP, R = String.raw;
  A.cheat = A.cheat || {};

  A.cheat["m1-sequences"] = {
    lookup: [
      [R`"Find $\lim_{n\to\infty}a_n$ for the sequence"`, R`Divide top and bottom by the fastest-growing term.`, "", "seq-dominant"],
      [R`"Which of the following are subsequences"`, R`Check that the positions used strictly increase.`, "", "seq-subsequence"],
      [R`"Evaluate $\lim_{x\to0}$" with $\cos$ or $\sin$ over a power of $x$`, R`Match it to a standard limit.`, "", "seq-standard"],
      [R`A difference of square roots, or $\tan x-\sec x$`, R`Rewrite as one fraction that no longer gives $0/0$.`, "", "seq-rewrite"]
    ],
    cards: [
      {
        id: "seq-dominant", concept: ["limits-of-sequences"], tone: 1, title: "Ratio as n grows: keep the biggest terms",
        spot: [R`$a_n$ is a fraction and $n\to\infty$`, R`Mix of $n^k$, $c^n$, $\ln n$, $\sin n$ or $(-1)^n/n$`],
        formula: R`\begin{gathered}\lim_{n\to\infty}\frac{\htmlClass{nh-i1}{p}\,D_n+\htmlClass{nh-i3}{r_n}}{\htmlClass{nh-i2}{q}\,D_n+\htmlClass{nh-i3}{s_n}}=\frac{\htmlClass{nh-i1}{p}}{\htmlClass{nh-i2}{q}}\\ \text{if }\ \frac{r_n}{D_n},\ \frac{s_n}{D_n}\to0,\quad q\ne0\end{gathered}`,
        parts: [[R`$p$`, "Coefficient of the dominant term on top.", 1], [R`$q$`, "Coefficient of the dominant term below.", 2], [R`$r_n,\ s_n$`, "Everything that grows more slowly than the dominant term.", 3]],
        tiny: { ask: R`Find $\lim\dfrac{6n^2+n}{(n^2+1)\left(\frac12+\frac{(-1)^n}{n}\right)}$.`, answer: R`$\frac{(-1)^n}{n}\to0$, so the bracket tends to $\frac12$. The rest $\frac{6n^2+n}{n^2+1}\to6$. Limit $=6\div\frac12=12$.` },
        trick: R`Speed order: $\ln n$, then $n^k$ $(k>0)$, then $c^n$ $(c>1)$. Only the fastest survives.`,
        trap: R`$3^{n+2}=9\cdot3^n$: the coefficient is $9$, not $1$.`,
        drill: ["6406531861303", "6406531851884", "6406532136023"]
      },
      {
        id: "seq-subsequence", concept: ["limits-of-sequences"], tone: 2, title: "Subsequences and what they inherit",
        spot: [R`"Which of the following are subsequences"`, R`True or false about increasing or convergent subsequences`],
        formula: R`\begin{gathered}b_k=\htmlClass{nh-i1}{a}_{\htmlClass{nh-i2}{n_k}},\quad n_1<n_2<n_3<\cdots\\ a_n\to L\ \Rightarrow\ a_{n_k}\to L\end{gathered}`,
        parts: [[R`$a$`, "The original sequence.", 1], [R`$n_k$`, "Positions kept: strictly increasing, gaps allowed, no repeats.", 2]],
        tiny: { ask: R`For $a_n=n$: are $(4,8,12,\dots)$ and $(3,3,3,\dots)$ subsequences?`, answer: R`$(4,8,12,\dots)$ uses positions $4k$: yes. $(3,3,3,\dots)$ would reuse position $3$: no.` },
        trick: R`For $a_n=n$, a list is a subsequence exactly when it is a strictly increasing list of natural numbers. Each one is unbounded, so none converges.`,
        trap: R`A sequence that is not increasing can still have an increasing subsequence, such as $1,0,2,0,3,0,\dots$`,
        drill: ["640653563092", "640653565358", "640653565359"]
      },
      {
        id: "seq-standard", concept: ["limits-of-functions"], tone: 3, title: "Standard limits at zero",
        spot: [R`$0/0$ at $x\to0$`, R`$1-\cos kx$ over $x^2$, or $\sin kx$ over $x$`],
        formula: R`\begin{gathered}\lim_{x\to0}\frac{1-\cos \htmlClass{nh-i1}{k}x}{x^2}=\frac{\htmlClass{nh-i1}{k}^2}{2}\\ \lim_{x\to0}\frac{\sin \htmlClass{nh-i1}{k}x}{x}=\htmlClass{nh-i1}{k},\quad \lim_{x\to0}\frac{e^{\htmlClass{nh-i1}{k}x}-1}{x}=\htmlClass{nh-i1}{k}\end{gathered}`,
        parts: [[R`$k$`, "The constant multiplying $x$ inside the function (angles in radians).", 1]],
        tiny: { ask: R`Find $\lim_{x\to0}\dfrac{1-\cos 6x}{3x^2}$.`, answer: R`$\dfrac{1-\cos6x}{x^2}\to\dfrac{36}{2}=18$. Divide by $3$: $6$.` },
        trick: R`Pull constant factors out first: $2-2\cos x=2(1-\cos x)$.`,
        trap: R`The cosine limit is $k^2/2$, not $k/2$.`,
        drill: ["640653563094", "640653696791"]
      },
      {
        id: "seq-rewrite", concept: ["limits-of-functions"], tone: 4, title: "Rewrite 0/0 and ∞−∞ first",
        spot: [R`Two square roots subtracted, divided by $x$`, R`Two terms that both blow up, such as $\tan x-\sec x$`],
        formula: R`\begin{gathered}\sqrt{\htmlClass{nh-i1}{u}}-\sqrt{\htmlClass{nh-i2}{v}}=\frac{\htmlClass{nh-i1}{u}-\htmlClass{nh-i2}{v}}{\sqrt{\htmlClass{nh-i1}{u}}+\sqrt{\htmlClass{nh-i2}{v}}}\\ \tan x-\sec x=\frac{\sin x-1}{\cos x}=\frac{-\cos x}{1+\sin x}\end{gathered}`,
        parts: [[R`$u$`, "What sits under the first root.", 1], [R`$v$`, "What sits under the second root.", 2]],
        tiny: { ask: R`Find $\lim_{x\to0}\dfrac{\sqrt{4+3x}-\sqrt{4-x}}{x}$.`, answer: R`Numerator becomes $\dfrac{4x}{\sqrt{4+3x}+\sqrt{4-x}}$. Cancel $x$: $\dfrac{4}{2+2}=1$.` },
        trick: R`Multiply by the conjugate, cancel the $x$, then just substitute.`,
        trap: R`$\infty-\infty$ is not automatically $0$: combine into one fraction before deciding.`,
        drill: ["640653565361", "6406532124996"]
      },
      {
        id: "seq-squeeze", concept: ["limits-of-functions", "limits-of-sequences"], tone: 5, title: "Squeeze it, or test both sides",
        spot: [R`$\sin\frac1x$, $\cos\frac1x$ or $e^{1/x}$ near $0$`, R`A bounded wiggle over something growing`],
        formula: R`\begin{gathered}\htmlClass{nh-i1}{|b(x)|\le M}\ \text{and}\ \htmlClass{nh-i2}{h(x)\to0}\ \Rightarrow\ b(x)\,h(x)\to0\\ \lim_{x\to a}f\ \text{exists}\iff\lim_{a^-}f=\lim_{a^+}f\end{gathered}`,
        parts: [[R`$|b(x)|\le M$`, "A factor that stays bounded.", 1], [R`$h(x)\to0$`, "A factor that dies.", 2]],
        tiny: { ask: R`Does $\lim_{x\to0}\dfrac{2}{1+e^{1/x}}$ exist?`, answer: R`From the right $e^{1/x}\to\infty$, giving $0$. From the left $e^{1/x}\to0$, giving $2$. They differ, so no limit.` },
        trick: R`$x\sin\frac1x\to0$ because $|x\sin\frac1x|\le|x|$.`,
        trap: R`$\sin\frac1x$ alone has no limit at $0$; it needs the shrinking factor.`,
        drill: ["640653902337", "640653696793"]
      }
    ]
  };

  A.cheat["m1-calculus"] = {
    lookup: [
      [R`"is continuous for all $x$, then find"`, R`At each join set left limit = value = right limit.`, "", "calc-continuity"],
      [R`"continuous and differentiable at"`, R`Match the two values, then the two slopes.`, "", "calc-differentiable"],
      [R`"tangent line" or "linear approximation"`, R`Write $y=f(a)+f'(a)(x-a)$.`, "", "calc-tangent"],
      [R`"$f(x+y)=f(x)f(y)$"`, R`Use $f'(x)=f(x)\,f'(0)$.`, "", "calc-functional"]
    ],
    cards: [
      {
        id: "calc-continuity", concept: ["continuity"], tone: 1, title: "Continuity at a join",
        spot: [R`Piecewise $f$ with unknown constants`, R`A graph with solid and hollow points`],
        formula: R`\htmlClass{nh-i1}{\lim_{x\to a^-}f(x)}=\htmlClass{nh-i2}{f(a)}=\htmlClass{nh-i3}{\lim_{x\to a^+}f(x)}`,
        parts: [[R`$\lim_{x\to a^-}f$`, "Height approached from the left.", 1], [R`$f(a)$`, "The actual value: the solid point.", 2], [R`$\lim_{x\to a^+}f$`, "Height approached from the right.", 3]],
        tiny: { ask: R`$f=kx+1$ for $x<2$ and $f=x^2+3$ for $x\ge2$ is continuous. Find $k$.`, answer: R`At $x=2$: $2k+1=7$, so $k=3$.` },
        trick: R`One equation per join. Two unknowns usually means two joins: solve the pair.`,
        trap: R`A hollow point is a limit, not a value. $x<0$ and $x=0$ can use different rules.`,
        drill: ["6406531851885", "6406532124998", "640653611360", "640653611361"]
      },
      {
        id: "calc-tangent", concept: ["tangent-lines-and-linear-approximation"], tone: 2, title: "Tangent line = linear approximation",
        spot: [R`"tangent line at" or "$L(x)$"`, R`The tangent passes through a second given point`],
        formula: R`L(x)=\htmlClass{nh-i1}{f(a)}+\htmlClass{nh-i2}{f'(a)}\,(x-\htmlClass{nh-i3}{a})`,
        parts: [[R`$f(a)$`, "Height at the touching point.", 1], [R`$f'(a)$`, "Slope there: a number, not a formula in $x$.", 2], [R`$a$`, "Where the line touches.", 3]],
        tiny: { ask: R`Find the tangent to $f(x)=x^2+x$ at $x=2$.`, answer: R`$f(2)=6$, $f'(2)=5$. So $y=6+5(x-2)=5x-4$.` },
        trick: R`If the tangent also passes through $(x_1,y_1)$ with $x_1\ne a$, then $f'(a)=\dfrac{y_1-f(a)}{x_1-a}$.`,
        trap: R`Do not lose a minus sign in $f'(a)$, and evaluate it at $a$ before writing the line.`,
        drill: ["640653565366", "640653611382", "640653696798"]
      },
      {
        id: "calc-differentiable", concept: ["differentiability", "continuity"], tone: 3, title: "Differentiable at a join: two equations",
        spot: [R`"differentiable at $x=a$" with unknowns`, R`Two formulas meeting at one point`],
        formula: R`\begin{gathered}f=\begin{cases}\htmlClass{nh-i1}{g(x)}&x<a\\ \htmlClass{nh-i2}{h(x)}&x\ge a\end{cases}\\ g(a)=h(a)\quad\text{and}\quad g'(a)=h'(a)\end{gathered}`,
        parts: [[R`$g$`, "Left formula, smooth near $a$.", 1], [R`$h$`, "Right formula, smooth near $a$.", 2]],
        tiny: { ask: R`$f=mx+c$ for $x<1$ and $x^3$ for $x\ge1$ is differentiable. Find $m,c$.`, answer: R`Slopes: $m=3$. Values: $3+c=1$, so $c=-2$.` },
        trick: R`At $a=0$, $\sin$ and $\cos$ pieces reduce fast: $\sin0=0$, $\cos0=1$.`,
        trap: R`Equal slopes are not enough if the values jump. Differentiable implies continuous, not the reverse ($|x|$ at $0$).`,
        drill: ["640653565365", "6406532136018", "640653696792"]
      },
      {
        id: "calc-branches", concept: ["differentiability"], tone: 4, title: "Derivative from a piecewise graph",
        spot: [R`"$f'(x)=\dots$ in the interval"`, R`"points where $f$ is not differentiable"`],
        formula: R`f'(a)=\lim_{h\to0}\frac{\htmlClass{nh-i1}{f(a+h)}-\htmlClass{nh-i2}{f(a)}}{h}\ \text{ must exist}`,
        parts: [[R`$f(a+h)$`, "Nearby value, from either side.", 1], [R`$f(a)$`, "The value at the point itself.", 2]],
        tiny: { ask: R`$f=x^2$ $(x<1)$, $2x-1$ $(1\le x<3)$, $8-x$ $(x\ge3)$. Where is $f$ not differentiable?`, answer: R`At $1$: values $1,1$ and slopes $2,2$, so fine. At $3$: values $5,5$ but slopes $2,-1$. Only $x=3$.` },
        trick: R`Inside a piece just differentiate it. Only joins need checking: jump or corner means no derivative.`,
        trap: R`A falling straight line has a negative derivative. Check the sign in the statement.`,
        drill: ["640653611365", "640653611366", "640653611371"]
      },
      {
        id: "calc-rational", concept: ["continuity"], tone: 5, title: "Rational pieces: check the domain first",
        spot: [R`Fractions defined on different ranges of $x$`, R`Limits asked at a zero of some denominator`],
        formula: R`\begin{gathered}f(x)=\frac{\htmlClass{nh-i1}{p(x)}}{\htmlClass{nh-i2}{q(x)}}\ \text{is continuous where}\ q(x)\ne0\\ (p,\,q\ \text{polynomials})\end{gathered}`,
        parts: [[R`$p$`, "Numerator of the piece in use.", 1], [R`$q$`, "Its denominator: a zero matters only inside that piece's range.", 2]],
        tiny: { ask: R`$f=\frac{1}{x+2}$ for $x\ge0$ and $\frac{1}{x-3}$ for $x<0$. Find $\lim_{x\to-2}f(x)$.`, answer: R`Near $-2$ we have $x<0$, so $f=\frac{1}{x-3}\to-\frac15$. No blow-up.` },
        trick: R`For each option, first decide which formula is in force near that point, then substitute.`,
        trap: R`A denominator zero outside its own range gives no break; the join itself still needs checking.`,
        drill: ["640653902335", "6406531861304"]
      },
      {
        id: "calc-functional", concept: ["differentiability"], tone: 1, title: "f(x+y) = f(x) f(y)",
        spot: [R`The rule $f(x+y)=f(x)f(y)$ for all $x,y$`, R`$f'(0)$ given, a derivative elsewhere asked`],
        formula: R`f'(x)=\htmlClass{nh-i1}{f(x)}\,\htmlClass{nh-i2}{f'(0)}`,
        parts: [[R`$f(x)$`, "Value at the point you want.", 1], [R`$f'(0)$`, "Slope at zero; $f$ must be differentiable there.", 2]],
        tiny: { ask: R`$f(x+y)=f(x)f(y)$, $f'(0)=3$, $f(2)=e^6$. Find $f'(2)$.`, answer: R`$f'(2)=f(2)\,f'(0)=3e^6$.` },
        trick: R`It comes from $\dfrac{f(x+h)-f(x)}{h}=f(x)\cdot\dfrac{f(h)-1}{h}$, using $f(0)=1$ for a non-zero $f$.`,
        trap: R`$f'(x)$ is not the constant $f'(0)$: multiply by $f(x)$.`,
        drill: ["640653563099"]
      }
    ]
  };

  A.cheat["m1-optimisation"] = {
    lookup: [
      [R`"has a local maximum / minimum at"`, R`Solve $f'=0$, then read the sign of $f''$.`, "", "opt-second"],
      [R`"the number of critical points"`, R`Count $f'=0$ and places where $f'$ fails to exist.`, "", "opt-critical"],
      [R`"global maximum / minimum is attained at"`, R`Compare attained values, ends included.`, "", "opt-global"],
      [R`"nearest to the point"`, R`Minimise the squared distance.`, "", "opt-nearest"],
      [R`"in order to maximize profit"`, R`Profit = revenue − cost, on the allowed interval only.`, "", "opt-profit"]
    ],
    cards: [
      {
        id: "opt-second", concept: ["critical-points-and-extrema"], tone: 2, title: "Second derivative test",
        spot: [R`Options naming local max or min at given points`, R`A smooth formula such as a cubic or $x+\frac1x$`],
        formula: R`\begin{gathered}\htmlClass{nh-i1}{f'(c)=0}\ \text{and}\ \htmlClass{nh-i2}{f''(c)>0}\Rightarrow\text{local min}\\ f'(c)=0\ \text{and}\ f''(c)<0\Rightarrow\text{local max}\end{gathered}`,
        parts: [[R`$f'(c)=0$`, "Flat point.", 1], [R`$f''(c)$`, "Curving up means a minimum, curving down a maximum.", 2]],
        tiny: { ask: R`Classify $f(x)=2x^3-9x^2+12x$.`, answer: R`$f'=6(x-1)(x-2)$, $f''=12x-18$. $x=1$: local max. $x=2$: local min.` },
        trick: R`If $f''(c)=0$ the test says nothing: check whether $f'$ changes sign.`,
        trap: R`A local max value can be smaller than a local min value, as for $x+\frac1x$. Do not judge by height.`,
        drill: ["640653565363", "640653563096"]
      },
      {
        id: "opt-critical", concept: ["critical-points-and-extrema"], tone: 3, title: "Counting critical points",
        spot: [R`"number of critical points in"`, R`A piecewise graph, or a periodic function`],
        formula: R`c\ \text{inside the domain with}\ \htmlClass{nh-i1}{f'(c)=0}\ \text{or}\ \htmlClass{nh-i2}{f'(c)\ \text{undefined}}`,
        parts: [[R`$f'(c)=0$`, "Flat points inside a piece.", 1], [R`$f'(c)$ undefined`, "Corners and jumps inside the domain.", 2]],
        tiny: { ask: R`How many critical points has $f(x)=|x^2-4|$?`, answer: R`Corners at $x=\pm2$ and a flat point at $x=0$: three.` },
        trick: R`$\sin x$ and $\cos x$ on all of $\mathbb{R}$ have infinitely many.`,
        trap: R`Count a point once, and do not count the ends of the interval.`,
        drill: ["640653611368", "640653696800"]
      },
      {
        id: "opt-global", concept: ["critical-points-and-extrema"], tone: 4, title: "Global max and min on an interval",
        spot: [R`"global maximum", "global minimum"`, R`A closed interval, often with a graph`],
        formula: R`\begin{gathered}\max_{[a,b]}f=\max\{\htmlClass{nh-i1}{f(a)},\,\htmlClass{nh-i1}{f(b)},\,\htmlClass{nh-i2}{f(c_i)}\}\\ f\ \text{continuous on}\ [a,b];\ c_i\ \text{critical points}\end{gathered}`,
        parts: [[R`$f(a),f(b)$`, "Values at the two ends.", 1], [R`$f(c_i)$`, "Values at the critical points.", 2]],
        tiny: { ask: R`Find the global max and min of $x^3-3x$ on $[0,3]$.`, answer: R`Values: $f(0)=0$, $f(1)=-2$, $f(3)=18$. Max $18$, min $-2$.` },
        trick: R`Same recipe for the minimum with $\min$ in place of $\max$.`,
        trap: R`If $f$ jumps, use only attained values (solid points); a max or min may not even exist.`,
        drill: ["640653611369", "640653611370"]
      },
      {
        id: "opt-nearest", concept: ["optimisation-in-context"], tone: 5, title: "Nearest point on a curve",
        spot: [R`"the point on the curve nearest to"`, R`Options are coordinates`],
        formula: R`D^2=(x-\htmlClass{nh-i1}{p})^2+(\htmlClass{nh-i2}{y(x)}-\htmlClass{nh-i1}{q})^2`,
        parts: [[R`$(p,q)$`, "The fixed point.", 1], [R`$y(x)$`, "The curve, substituted in.", 2]],
        tiny: { ask: R`Which points of $y=x^2$ are nearest to $(0,\tfrac32)$?`, answer: R`With $u=x^2\ge0$: $D^2=u+(u-\tfrac32)^2$, minimum at $u=1$. Points $(\pm1,1)$.` },
        trick: R`Drop the root: $D^2$ is smallest exactly where $D$ is. If only $x^2$ appears, work in $u=x^2$.`,
        trap: R`The flat point at $x=0$ can be a local maximum of the distance. Compare values.`,
        drill: ["640653611358"]
      },
      {
        id: "opt-profit", concept: ["optimisation-in-context"], tone: 1, title: "Maximise profit",
        spot: [R`Price per item and total cost given`, R`A production limit`],
        formula: R`P(x)=\htmlClass{nh-i1}{x}\cdot\htmlClass{nh-i2}{\text{price}(x)}-\htmlClass{nh-i3}{C(x)}`,
        parts: [[R`$x$`, "Number made and sold.", 1], [R`$\text{price}(x)$`, "Price of one item when selling $x$.", 2], [R`$C(x)$`, "Total cost; pick the branch for your range.", 3]],
        tiny: { ask: R`Price $100-x$, cost $500+20x$, at most $30$ items. Best $x$?`, answer: R`$P=-x^2+80x-500$ peaks at $40$, outside $[0,30]$. $P$ is rising there, so $x=30$.` },
        trick: R`A downward parabola peaks at $x=-\frac{b}{2a}$. No need for more calculus.`,
        trap: R`Do not report a peak that lies beyond the capacity, or use the wrong cost branch.`,
        drill: ["640653696801"]
      }
    ]
  };

  A.cheat["m1-integration"] = {
    lookup: [
      [R`"right hand Riemann sum" / "left end points"`, R`Width $\frac{b-a}{n}$, then add heights at the named ends.`, "", "int-riemann"],
      [R`"area under the curve"`, R`Integrate the height; split where it changes sign.`, "", "int-area"],
      [R`An integrand with $\sqrt{1-x^2}$ or $\cos\sqrt{x}$`, R`Substitute for the inside, and change the limits.`, "", "int-substitution"],
      [R`"$\int f(x)\,dx=\dots$" for a piecewise $f$`, R`Split at the joins and use the right formula on each part.`, "", "int-pieces"]
    ],
    cards: [
      {
        id: "int-riemann", concept: ["riemann-sums"], tone: 3, title: "Left and right Riemann sums",
        spot: [R`"sub-intervals of equal length"`, R`"left" or "right" end points`],
        formula: R`\begin{gathered}\htmlClass{nh-i1}{\Delta x}=\frac{b-a}{n},\quad x_i=a+i\,\Delta x\\ L=\Delta x\sum_{i=0}^{n-1}\htmlClass{nh-i2}{f(x_i)},\quad R=\Delta x\sum_{i=1}^{n}\htmlClass{nh-i2}{f(x_i)}\end{gathered}`,
        parts: [[R`$\Delta x$`, "Width of each rectangle.", 1], [R`$f(x_i)$`, "Height at the chosen end point.", 2]],
        tiny: { ask: R`$f=x^2+1$ on $[0,6]$ with $3$ parts. Find $L$ and $R$.`, answer: R`$\Delta x=2$. $L=2(1+5+17)=46$, $R=2(5+17+37)=118$.` },
        trick: R`Check: $R-L=\Delta x\,(f(b)-f(a))$.`,
        trap: R`Do not forget to multiply by $\Delta x$, or the constant in front of $f$.`,
        drill: ["6406531861305", "6406531851886", "6406532124995", "6406532136024", "640653696789"]
      },
      {
        id: "int-pieces", concept: ["definite-integrals"], tone: 1, title: "Evaluate, splitting at joins",
        spot: [R`A piecewise $f$ and a stated value of its integral`, R`A plain integral such as $\sin x$ over $[0,\frac{\pi}{2}]$`],
        formula: R`\begin{gathered}\int_a^b f\,dx=\int_a^{\htmlClass{nh-i1}{c}}f\,dx+\int_{\htmlClass{nh-i1}{c}}^b f\,dx\\ \int_a^b f\,dx=\htmlClass{nh-i2}{F}(b)-\htmlClass{nh-i2}{F}(a)\quad(f\ \text{continuous})\end{gathered}`,
        parts: [[R`$c$`, "The join where the formula changes.", 1], [R`$F$`, "An antiderivative, $F'=f$.", 2]],
        tiny: { ask: R`$f=2x$ for $x<1$, $3x^2$ for $x\ge1$. Find $\int_0^2 f$.`, answer: R`$\int_0^1 2x=1$ and $\int_1^2 3x^2=7$. Total $8$.` },
        trick: R`Even $f$ on $[-a,a]$: integral $=2\int_0^a f$.`,
        trap: R`A jump or a single hollow point does not change the integral; using the wrong piece does.`,
        drill: ["640653611363", "640653611364", "640653696799"]
      },
      {
        id: "int-substitution", concept: ["definite-integrals"], tone: 2, title: "Substitution, then parts if needed",
        spot: [R`A function of something times that something's derivative`, R`$\sqrt{x}$ inside another function`],
        formula: R`\begin{gathered}\int_a^b f(\htmlClass{nh-i1}{g(x)})\,g'(x)\,dx=\int_{\htmlClass{nh-i2}{g(a)}}^{\htmlClass{nh-i2}{g(b)}}f(u)\,du\\ \int u\,dv=uv-\int v\,du\end{gathered}`,
        parts: [[R`$g(x)$`, "The inside, renamed $u$.", 1], [R`$g(a),g(b)$`, "The new limits.", 2]],
        tiny: { ask: R`Find $\int_0^1 e^{\sqrt{x}}\,dx$.`, answer: R`$t=\sqrt{x}$, $dx=2t\,dt$. $\int_0^1 2te^t\,dt=\left[2(t-1)e^t\right]_0^1=2$.` },
        trick: R`For $\sqrt{x}$ inside, put $t=\sqrt{x}$; the extra $t$ is removed by parts.`,
        trap: R`Keeping the old limits after changing the variable.`,
        drill: ["640653563095", "640653565362"]
      },
      {
        id: "int-area", concept: ["area-under-and-between-curves", "definite-integrals"], tone: 4, title: "Area under and between curves",
        spot: [R`"area under the curve from"`, R`Region bounded by two curves`],
        formula: R`\text{Area}=\int_{\htmlClass{nh-i3}{a}}^{\htmlClass{nh-i3}{b}}\left|\htmlClass{nh-i1}{f(x)}-\htmlClass{nh-i2}{g(x)}\right|dx`,
        parts: [[R`$f$`, "One boundary curve.", 1], [R`$g$`, "The other one; the $x$-axis is $g=0$.", 2], [R`$a,b$`, "Given ends, or where the curves meet.", 3]],
        tiny: { ask: R`Find the area between $y=x$ and $y=x^2$ on $[0,1]$.`, answer: R`Here $x\ge x^2$: $\int_0^1(x-x^2)\,dx=\tfrac12-\tfrac13=\tfrac16$.` },
        trick: R`A straight line above the axis gives a trapezium: average of the two end heights times width.`,
        trap: R`Split where $f-g$ changes sign. With floor brackets, floor each area before adding.`,
        drill: ["640653696788", "640653902333"]
      }
    ]
  };

  A.cheat["m1-graphs"] = {
    lookup: [
      [R`"weight of a minimum cost spanning tree"`, R`Take edges cheapest first, skipping any that close a cycle.`, "", "gr-mst"],
      [R`"valid topological ordering"`, R`Every arrow must point from earlier to later.`, "", "gr-topo"],
      [R`"BFS tree ... cannot be an edge"`, R`Reject edges joining levels two or more apart.`, "", "gr-traverse"],
      [R`"minimum number of colours"`, R`Find an odd cycle or clique for a floor, then colour.`, "", "gr-sets"],
      [R`Statements about Dijkstra, Bellman-Ford, Floyd-Warshall`, R`Check source type and negative weights.`, "", "gr-shortest"]
    ],
    cards: [
      {
        id: "gr-mst", concept: ["minimum-spanning-trees"], tone: 1, title: "Minimum spanning tree",
        spot: [R`"minimum cost spanning tree"`, R`Kruskal, Prim, or "which is not a spanning tree"`],
        formula: R`\begin{gathered}\text{spanning tree: }\htmlClass{nh-i1}{n}-1\text{ edges, connected}\\ \text{cost}=\sum_{e\in T}\htmlClass{nh-i2}{w(e)}\end{gathered}`,
        parts: [[R`$n$`, "Number of vertices of the graph.", 1], [R`$w(e)$`, "Weight of a chosen edge.", 2]],
        tiny: { ask: R`Edges $PQ\,1$, $QR\,2$, $RS\,2$, $PR\,2$, $SP\,3$. Cost and number of MSTs?`, answer: R`Take $PQ$, then $RS$ and one of $QR$ or $PR$. Cost $5$, two trees.` },
        trick: R`Kruskal: cheapest edge with no cycle. Prim: cheapest edge leaving the current tree. To count trees, count the ways to finish each tied weight, then multiply.`,
        trap: R`Kruskal and Prim give the same cost, not always the same tree. Every tree edge must be an edge of the graph.`,
        drill: ["640653565355", "640653611354", "640653902329", "640653696781", "6406531861309", "640653611352"]
      },
      {
        id: "gr-degree", concept: ["graph-basics-and-representations"], tone: 2, title: "Degrees and the adjacency matrix",
        spot: [R`Edges, vertices and degrees, or a $0$/$1$ matrix`, R`$A^2$, or a "root vertex"`],
        formula: R`\begin{gathered}\sum_{v}\htmlClass{nh-i1}{\deg v}=2\,\htmlClass{nh-i2}{|E|}\\ (A^k)_{ij}=\text{number of walks of length }\htmlClass{nh-i3}{k}\text{ from }i\text{ to }j\end{gathered}`,
        parts: [[R`$\deg v$`, "Number of edges at $v$: its row sum (undirected, no loops).", 1], [R`$|E|$`, "Number of edges.", 2], [R`$k$`, "Number of steps.", 3]],
        tiny: { ask: R`A graph has $9$ edges and every degree is $3$. How many vertices?`, answer: R`$3n=2\times9$, so $n=6$.` },
        trick: R`$(A^2)_{ij}$: count the middle vertices $m$ with $i\to m\to j$. A root vertex reaches all others; if some vertex has no incoming edge, only it can be the root.`,
        trap: R`In an undirected matrix the number of ones is $2|E|$, not $|E|$. If $|E|\ge|V|$ there must be a cycle.`,
        drill: ["640653565353", "640653611356", "640653902326", "6406532136027", "6406532125007", "640653563088"]
      },
      {
        id: "gr-traverse", concept: ["breadth-first-and-depth-first-search"], tone: 3, title: "BFS and DFS trees and orders",
        spot: [R`A BFS or DFS tree is shown; find the graph or an edge`, R`A visiting order to verify`],
        formula: R`\text{BFS, undirected: edge }uv\Rightarrow\left|\htmlClass{nh-i1}{d(u)}-\htmlClass{nh-i1}{d(v)}\right|\le 1`,
        parts: [[R`$d$`, "Level in the BFS tree: distance from the start.", 1]],
        tiny: { ask: R`BFS tree from $1$: children $2,3$; $4$ is a child of $2$. Can $14$ be an edge? Can $34$?`, answer: R`$14$ joins levels $0$ and $2$: no. $34$ joins levels $1$ and $2$: yes, if $2$ is processed before $3$.` },
        trick: R`DFS on an undirected graph: every unused edge joins a vertex to its own ancestor, never two different branches.`,
        trap: R`BFS finishes one level before the next. DFS goes on from the newest vertex and backs up only when stuck.`,
        drill: ["640653565354", "640653563089", "640653902331", "6406531861295", "6406532125005", "6406532136030"]
      },
      {
        id: "gr-topo", concept: ["topological-order-and-longest-path"], tone: 4, title: "Topological order and longest path",
        spot: [R`A directed graph with no directed cycle`, R`Orderings or vertex strings as options`],
        formula: R`\htmlClass{nh-i1}{L(v)}=\max_{\htmlClass{nh-i2}{u\to v}}\big(L(u)+1\big),\quad L=0\text{ if no edge enters}`,
        parts: [[R`$L(v)$`, "Edges on the longest path ending at $v$.", 1], [R`$u\to v$`, "Every incoming edge of $v$.", 2]],
        tiny: { ask: R`$a\to b$, $a\to c$, $b\to c$, $b\to d$, $c\to e$, $d\to e$. Orders and longest path?`, answer: R`Orders $abcde$, $abdce$. $L$: $0,1,2,2,3$, so the longest path has $3$ edges.` },
        trick: R`To reject an order, find one edge $u\to v$ with $v$ listed before $u$.`,
        trap: R`Path length counts edges, not vertices. A listed path needs every consecutive pair to be an edge.`,
        drill: ["640653565356", "640653563091", "640653696783", "6406531861299", "6406531861300", "6406531851881"]
      },
      {
        id: "gr-sets", concept: ["vertex-cover-independent-set-and-colouring", "matching-and-dominating-sets"], tone: 5, title: "Colouring, cover, independent set, matching",
        spot: [R`"minimum colours", "vertex cover", "independent set"`, R`Pairing people, or counting arrangements`],
        formula: R`\htmlClass{nh-i1}{\min\text{ vertex cover}}+\htmlClass{nh-i2}{\max\text{ independent set}}=\htmlClass{nh-i3}{|V|}`,
        parts: [[R`cover`, "Fewest vertices touching every edge.", 1], [R`independent`, "Most vertices with no edge among them.", 2], [R`$|V|$`, "All the vertices.", 3]],
        tiny: { ask: R`For a $5$-cycle: independent set, cover, colours, matching?`, answer: R`Largest independent set $2$, so cover $3$. Odd cycle: $3$ colours. Largest matching $2$ edges.` },
        trick: R`A clique of size $k$ forces $k$ colours; an odd cycle forces $3$. For matchings, fix the vertex with fewest choices first.`,
        trap: R`A matching is edges sharing no vertex. A dominating set needs every other vertex next to it; a cover needs every edge touched.`,
        drill: ["640653565352", "640653563087", "640653611357", "640653696785", "640653902327", "6406531851887"]
      },
      {
        id: "gr-shortest", concept: ["shortest-paths"], tone: 2, title: "Which shortest path algorithm?",
        spot: [R`Dijkstra, Bellman-Ford or Floyd-Warshall statements`, R`Negative weights or negative cycles mentioned`],
        formula: R`\htmlClass{nh-i1}{d(v)}\leftarrow\min\big(d(v),\ d(u)+\htmlClass{nh-i2}{w(u,v)}\big)`,
        parts: [[R`$d(v)$`, "Best distance found so far.", 1], [R`$w(u,v)$`, "Weight of the edge used.", 2]],
        tiny: { ask: R`Arrows $s\to a$ $(4)$, $s\to b$ $(5)$, $b\to a$ $(-3)$. What does Dijkstra miss?`, answer: R`It fixes $a$ at $4$ before looking at $b$. The true distance is $5-3=2$.` },
        trick: R`Dijkstra: one source, weights $\ge0$. Bellman-Ford: one source, negative weights fine, detects a reachable negative cycle. Floyd-Warshall: all pairs, no negative cycle.`,
        trap: R`With a negative cycle on the way, there is no shortest distance. Dijkstra is not a spanning tree algorithm: Prim and Kruskal are.`,
        drill: ["640653696779", "640653902325", "6406532136029"]
      }
    ]
  };
})();
