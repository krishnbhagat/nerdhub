/* Cheat sheet for Maths 2 End term, written by hand; emit leaves it alone. A formula card: {id, concept: [toc.js ids], tone: 1-5, title,
 * spot: [..], formula (\htmlClass{nh-i1}{..}), parts: [[symbol, meaning, tone]], tiny: {ask, answer}, trick, trap,
 * drill: [question ids, never from the newest day's papers]}. */
(function () {
  var A = window.APP, R = String.raw;
  A.cheat = A.cheat || {};

  A.cheat["m2-systems"] = {
    lookup: [
      [R`"infinitely many solutions" with an unknown $a$ or $k$, right side $0$`, R`Set $\det A=0$ and solve for the unknown.`, "", "sys-param"],
      [R`"nullspace" or "solution space"`, R`Row reduce; the number of free variables is $n-\operatorname{rank}A$.`, "", "sys-free"],
      [R`"column space of $A$"`, R`Find the pivot positions, then take those columns from the original $A$.`, "", "sys-colspace"],
      [R`"what conditions should $b_1,b_2,\dots$ satisfy"`, R`Combine rows of $A$ to get zero; the same combination of the $b_i$ must be $0$.`, "", "sys-consist"],
      [R`"how many solutions"`, R`Compare $\operatorname{rank}A$, $\operatorname{rank}[A\,|\,b]$ and the number of unknowns.`, "", "sys-count"]
    ],
    cards: [
      {
        id: "sys-free", concept: ["solution-sets-and-free-variables", "gaussian-elimination-and-echelon-form"], tone: 1, title: "Solution set and nullspace",
        spot: [R`"Which set is the nullspace / solution space?"`, R`The options are sets written with letters such as $t_1,t_2$, or a single point.`],
        formula: R`\begin{gathered}\{x: Ax=b\}=\htmlClass{nh-i1}{x_p}+\htmlClass{nh-i2}{\operatorname{null}(A)}\\ \text{free variables}=\htmlClass{nh-i3}{n}-\htmlClass{nh-i4}{\operatorname{rank}A}\end{gathered}`,
        parts: [[R`$x_p$`, R`Any one solution of $Ax=b$ (the formula needs the system to be solvable).`, 1], [R`$\operatorname{null}(A)$`, R`All solutions of $Ax=0$.`, 2], [R`$n$`, "Number of unknowns, which is the number of columns.", 3], [R`$\operatorname{rank}A$`, "Number of pivots after row reduction.", 4]],
        tiny: { ask: R`Find the nullspace for $x_1+2x_2+x_4=0$, $x_3-x_4=0$.`, answer: R`Pivots are $x_1,x_3$; free are $x_2=s$, $x_4=t$. Then $x_3=t$ and $x_1=-2s-t$. Nullspace: $\{(-2s-t,\,s,\,t,\,t): s,t\in\mathbb{R}\}$.` },
        trick: R`With options, plug each option's general vector into every equation, then keep the one whose number of free letters is $n-\operatorname{rank}A$.`,
        trap: R`A set can satisfy all the equations and still be too small. It is the full nullspace only if it has $n-\operatorname{rank}A$ independent directions.`,
        drill: ["640653696836", "640653565428", "640653565429", "640653563162", "640653563163"]
      },
      {
        id: "sys-colspace", concept: ["gaussian-elimination-and-echelon-form"], tone: 2, title: "Rank and column space of the system",
        spot: [R`"Find $\operatorname{Rank}(A)$" where $A$ is the coefficient matrix of some equations.`, R`"Which denotes the column space of $A$?" (more than one may be right).`],
        formula: R`\begin{gathered}\operatorname{col}(\htmlClass{nh-i1}{A})=\operatorname{Span}\{\htmlClass{nh-i2}{\text{pivot columns of }A}\}\\ \dim\operatorname{col}(A)=\htmlClass{nh-i3}{\operatorname{rank}A}\end{gathered}`,
        parts: [[R`$A$`, "Coefficient matrix, after moving every variable to the left side.", 1], ["Pivot columns", R`The columns of the original $A$ where the echelon form has a pivot.`, 2], [R`$\operatorname{rank}A$`, "Number of pivots.", 3]],
        tiny: { ask: R`$A=\begin{pmatrix}1&2&3\\2&4&7\\1&2&4\end{pmatrix}$. Find the rank and the column space.`, answer: R`$R_2-2R_1=(0,0,1)$ and $R_3-R_1=(0,0,1)$, so pivots are in columns 1 and 3. Rank $2$; column space $\operatorname{Span}\{(1,2,1),(3,7,4)\}$.` },
        trick: R`If $\operatorname{rank}A$ equals the number of rows $m$, the column space is all of $\mathbb{R}^m$. Adding a dependent column to a spanning set changes nothing, so two options can both be right.`,
        trap: R`Using columns of the echelon form: row operations change the column space. Also rewrite $z=2x+y-1$ as $2x+y-z=1$ before reading off $A$.`,
        drill: ["640653696835", "640653565431", "640653565432", "640653563165", "640653563166"]
      },
      {
        id: "sys-param", concept: ["solutions-of-a-system-with-a-parameter"], tone: 3, title: "Unknown in A: use the determinant",
        spot: [R`A square system $Ax=0$ with a letter $a$, $k$, $c$ or $d$ inside $A$.`, R`"Infinitely many solutions" or "does not have a unique solution".`],
        formula: R`\begin{gathered}\htmlClass{nh-i1}{A}x=0\ \text{has infinitely many solutions}\\ \iff \htmlClass{nh-i2}{\det A}=0\end{gathered}`,
        parts: [[R`$A$`, "A square coefficient matrix.", 1], [R`$\det A$`, R`If it is not $0$, the only solution of $Ax=0$ is $x=0$, and the columns of $A$ are independent.`, 2]],
        tiny: { ask: R`For which $a$ do $x+y+z=0$, $y+2z=0$, $x+ay+3z=0$ have infinitely many solutions?`, answer: R`$\det\begin{pmatrix}1&1&1\\0&1&2\\1&a&3\end{pmatrix}=4-2a$. It is zero only when $a=2$.` },
        trick: R`Make zeros with row operations first, then expand. If $\det A$ is a quadratic in $a$ and the question asks how many values, count its distinct real roots.`,
        trap: R`For $Ax=b$ with $b\neq 0$, $\det A=0$ does not give infinitely many solutions by itself: there may be none.`,
        drill: ["640653565411", "640653563144", "6406531043216", "640653611409"]
      },
      {
        id: "sys-count", concept: ["solution-sets-and-free-variables", "solutions-of-a-system-with-a-parameter"], tone: 4, title: "How many solutions? Use ranks",
        spot: [R`Only the size of $A$ is given, such as $3\times 5$.`, R`True or false statements about $Ax=b$ with $m$ equations in $n$ unknowns.`],
        formula: R`\begin{gathered}\htmlClass{nh-i1}{r}<\htmlClass{nh-i2}{r'}:\ \text{no solution}\\ r=r'=\htmlClass{nh-i3}{n}:\ \text{exactly one}\\ r=r'<n:\ \text{infinitely many}\end{gathered}`,
        parts: [[R`$r$`, R`$\operatorname{rank}A$.`, 1], [R`$r'$`, R`$\operatorname{rank}[A\,|\,b]$, the augmented matrix.`, 2], [R`$n$`, "Number of unknowns.", 3]],
        tiny: { ask: R`$A$ is $2\times 4$. How many solutions do $Ax=0$ and $A^Ty=0$ have?`, answer: R`$Ax=0$: $4$ unknowns and rank at most $2$, so infinitely many. $A^Ty=0$: one solution if $\operatorname{rank}A=2$, infinitely many if it is less. It depends on $A$.` },
        trick: R`$Ax=b$ is solvable exactly when $b$ is in the column space of $A$. If $\operatorname{rank}A=m$ it is solvable for every $b$. If the columns are independent there is at most one solution.`,
        trap: R`$\operatorname{rank}A=\min(m,n)$ does not mean a unique solution. Also, for $b\neq 0$, $\alpha x_1+\beta x_2$ of two different solutions is a solution only when $\alpha+\beta=1$.`,
        drill: ["640653815004", "640653815005", "640653611408", "6406531861331"]
      },
      {
        id: "sys-consist", concept: ["solutions-of-a-system-with-a-parameter", "gaussian-elimination-and-echelon-form"], tone: 5, title: "Conditions on b for a solution",
        spot: [R`The right side is $b_1,b_2,b_3,\dots$ and the question asks when the system is consistent.`, R`"What conditions should the $b_i$ satisfy?"`],
        formula: R`\begin{gathered}Ax=b\ \text{is solvable}\iff\\ \operatorname{rank}\htmlClass{nh-i1}{A}=\operatorname{rank}\htmlClass{nh-i2}{[A\,|\,b]}\end{gathered}`,
        parts: [[R`$A$`, "Coefficient matrix.", 1], [R`$[A\,|\,b]$`, R`Row reduce it: every row that is zero on the $A$ side must be zero on the $b$ side too.`, 2]],
        tiny: { ask: R`When is this solvable: $x+y=b_1$, $2x+2y=b_2$, $x+3y=b_3$, $2x+4y=b_4$?`, answer: R`Rows of $A$: $R_2=2R_1$ and $R_4=R_1+R_3$. So $b_2=2b_1$ and $b_4=b_1+b_3$.` },
        trick: R`The number of independent conditions is (number of equations) $-\operatorname{rank}A$. You can reject options with the wrong count. If $\det A\neq 0$, every $b$ works.`,
        trap: R`Stopping after one condition. $4$ equations with rank $2$ need $2$ conditions.`,
        drill: ["640653696824", "640653903723", "6406531043217"]
      }
    ]
  };

  A.cheat["m2-matrices"] = {
    lookup: [
      [R`"row operations are performed ... result is the identity"`, R`$1=\det A$ times the factor of each operation; solve for $\det A$.`, "", "mat-rowops"],
      [R`"determinant of $A^3-2A^2+3A$"`, R`Find $\det A$ first, then take $A$ out as a factor.`, "", "mat-det"],
      [R`"rank is $1$" or "rows span $\mathbb{R}^2$"`, R`Rank $1$: rows are multiples of one row. Rows span $\mathbb{R}^n$: rank is $n$.`, "", "mat-rank"],
      [R`"column of $AB$ is a linear combination of"`, R`Columns of $AB$ come from columns of $A$; rows of $AB$ from rows of $B$.`, "", "mat-product"],
      [R`"similar" or "equivalent"`, R`Equivalent: same size and rank. Similar: also check trace and determinant.`, "", "mat-similar"]
    ],
    cards: [
      {
        id: "mat-rank", concept: ["rank-and-row-reduction"], tone: 1, title: "Rank by row reduction",
        spot: [R`"Find the rank", sometimes with a parameter $k$.`, R`"Rows span $\mathbb{R}^2$" or "columns span the $xy$-plane".`],
        formula: R`\operatorname{rank}\htmlClass{nh-i1}{A}=\htmlClass{nh-i2}{\#\text{pivots}}\le\htmlClass{nh-i3}{\min(m,n)}`,
        parts: [[R`$A$`, R`An $m\times n$ matrix.`, 1], ["Pivots", "Non-zero leading entries in the echelon form. Row rank equals column rank.", 2], [R`$\min(m,n)$`, "The largest the rank can be.", 3]],
        tiny: { ask: R`For which $p,q$ is $\operatorname{rank}\begin{pmatrix}1&3&-2\\2&p&q\end{pmatrix}=1$?`, answer: R`Row 2 must be a multiple of row 1. The first entry gives factor $2$, so $p=6$, $q=-4$. Otherwise the rank is $2$.` },
        trick: R`Look for a row or column that is a sum or multiple of others before reducing. For $A$ of size $m\times n$: rows span $\mathbb{R}^n$ iff rank $=n$; columns span $\mathbb{R}^m$ iff rank $=m$.`,
        trap: R`A pivot containing $k$ is not a pivot when it equals $0$. Test those values of $k$ separately.`,
        drill: ["6406531861328", "6406531043220", "6406531043221", "6406531043222", "6406532125029", "6406532136070"]
      },
      {
        id: "mat-rowops", concept: ["determinants-and-their-properties"], tone: 2, title: "How operations change det",
        spot: [R`Row operations are listed and you need $\det A$ or $\det B$.`, R`New columns are built from old ones, such as $C_1+C_2$.`],
        formula: R`\begin{gathered}\text{swap two rows}:\ \htmlClass{nh-i1}{\times(-1)}\\ R_i\to cR_i:\ \htmlClass{nh-i2}{\times c}\\ R_i\to R_i+cR_j\ (j\ne i):\ \htmlClass{nh-i3}{\times 1}\\ \det(cA)=\htmlClass{nh-i4}{c^{\,n}}\det A\end{gathered}`,
        parts: [["Swap", "Changes the sign.", 1], ["Scale one row", R`Multiplies the determinant by $c$.`, 2], ["Add a multiple", "No change. Columns follow the same three rules.", 3], [R`$c^{\,n}$`, R`All $n$ rows of an $n\times n$ matrix are scaled.`, 4]],
        tiny: { ask: R`On a $3\times3$ matrix $A$: swap $R_1,R_2$; multiply $R_1$ by $2$; add $R_1$ to $R_3$; divide $R_2$ by $5$. The result is $I$. Find $\det A$.`, answer: R`$1=\det A\cdot(-1)\cdot 2\cdot 1\cdot\frac15$, so $\det A=-\frac52$.` },
        trick: R`If the new columns are combinations of the old ones, write $B=AM$, where $M$ holds the weights. Then $\det B=\det A\,\det M$.`,
        trap: R`$\det(cA)$ is $c^n\det A$, not $c\det A$. And $R_i\to cR_i+R_j$ does multiply the determinant by $c$.`,
        drill: ["6406532136057", "6406531043214", "640653696823", "640653611407"]
      },
      {
        id: "mat-det", concept: ["determinants-and-their-properties"], tone: 3, title: "Compute det, use product rule",
        spot: [R`"Find the determinant of $A$" or of a polynomial such as $A^3-2A^2+3A$.`, R`"If $A$ is invertible, which conditions on $a,b$ must hold?"`],
        formula: R`\begin{gathered}\det(\htmlClass{nh-i1}{AB})=\det A\,\det B\\ \det(\htmlClass{nh-i2}{A^k})=(\det A)^k\end{gathered}`,
        parts: [[R`$AB$`, "Both matrices square, of the same order.", 1], [R`$A^k$`, R`A power, $k$ a positive integer.`, 2]],
        tiny: { ask: R`$A=\begin{pmatrix}1&2&3\\4&5&6\\5&7&9\end{pmatrix}$. Find $\det(A^2+4A)$.`, answer: R`Row 3 is row 1 plus row 2, so $\det A=0$. Then $\det(A^2+4A)=\det A\,\det(A+4I)=0$.` },
        trick: R`Check for a dependent row first: then $\det=0$, and so is the determinant of any product with that factor. With letters, subtract rows to create zeros before expanding.`,
        trap: R`$\det(A+B)$ is generally not $\det A+\det B$.`,
        drill: ["640653903732", "6406532136069", "6406532125030", "640653815002", "640653563135"]
      },
      {
        id: "mat-product", concept: ["matrix-operations-and-special-matrices"], tone: 4, title: "Products, outer product, trace",
        spot: [R`"Column (or row) $i$ of $AB$ is a combination of ...".`, R`Size or rank of $xy^T$, or two equal matrices and a trace.`],
        formula: R`\begin{gathered}\text{col}_i(AB)=A\,\htmlClass{nh-i1}{\text{col}_i(B)}\\ \text{row}_i(AB)=\htmlClass{nh-i2}{\text{row}_i(A)}\,B\end{gathered}`,
        parts: [[R`$\text{col}_i(B)$`, R`Gives the weights used to mix the columns of $A$.`, 1], [R`$\text{row}_i(A)$`, R`Gives the weights used to mix the rows of $B$.`, 2]],
        tiny: { ask: R`$x=(1,2)^T$, $y=(3,-1)^T$. Find $xy^T$, its rank and its trace.`, answer: R`$xy^T=\begin{pmatrix}3&-1\\6&-2\end{pmatrix}$. Rank $1$, trace $1=x^Ty$.` },
        trick: R`For non-zero $x,y\in\mathbb{R}^n$, $xy^T$ is $n\times n$ with rank $1$ and trace $x^Ty$. For equal matrices, match entry by entry, solve, then add the diagonal.`,
        trap: R`$x^Ty$ is a single number, but $xy^T$ is an $n\times n$ matrix.`,
        drill: ["640653814997", "640653814999", "640653815000", "640653565402"]
      },
      {
        id: "mat-similar", concept: ["similar-and-equivalent-matrices"], tone: 5, title: "Similar or equivalent?",
        spot: [R`"Are $A$ and $B$ similar / equivalent?"`, R`"Can be transformed by row and column operations" means equivalent.`],
        formula: R`\begin{gathered}\text{similar: } B=\htmlClass{nh-i1}{P^{-1}AP}\\ \text{equivalent: } B=\htmlClass{nh-i2}{QAP}\end{gathered}`,
        parts: [[R`$P^{-1}AP$`, R`$P$ invertible. Similar matrices share rank, trace and determinant.`, 1], [R`$QAP$`, R`$Q,P$ invertible. True exactly when the size and rank are the same.`, 2]],
        tiny: { ask: R`Are $\begin{pmatrix}1&2\\2&4\end{pmatrix}$ and $\begin{pmatrix}0&1\\0&0\end{pmatrix}$ equivalent? Similar?`, answer: R`Both have rank $1$, so equivalent. Traces are $5$ and $0$, so not similar.` },
        trick: R`Only $cI$ is similar to $cI$. Similar matrices are always equivalent. If $A\neq 0$ is $3\times 3$ with $A^2=0$, then $\operatorname{rank}A=1$.`,
        trap: R`Equal trace, determinant and rank do not prove similarity: $I$ and $\begin{pmatrix}1&1\\0&1\end{pmatrix}$. Also $A^2$ similar to $B^2$ does not give $A$ similar to $B$ (take $I$ and $-I$).`,
        drill: ["640653611421", "640653696839", "6406531861332"]
      },
      {
        id: "mat-inverse", concept: ["inverse-adjugate-and-cramers-rule"], tone: 1, title: "Inverse, adjugate, Cramer",
        spot: [R`"An invertible matrix has ..." or "if $AB$ is invertible, then ...".`, R`A small square system to solve with the inverse or Cramer's rule.`],
        formula: R`\begin{gathered}\htmlClass{nh-i1}{A^{-1}}=\frac{\htmlClass{nh-i2}{\operatorname{adj}A}}{\det A}\\ x_i=\frac{\det \htmlClass{nh-i3}{A_i}}{\det A}\end{gathered}`,
        parts: [[R`$A^{-1}$`, R`Exists exactly when $A$ is square with $\det A\neq 0$.`, 1], [R`$\operatorname{adj}A$`, "Transpose of the matrix of cofactors.", 2], [R`$A_i$`, R`$A$ with column $i$ replaced by $b$.`, 3]],
        tiny: { ask: R`Solve $2x_1+x_2=4$, $5x_1+3x_2=11$ by Cramer's rule.`, answer: R`$\det A=1$. $x_1=\det\begin{pmatrix}4&1\\11&3\end{pmatrix}=1$ and $x_2=\det\begin{pmatrix}2&4\\5&11\end{pmatrix}=2$.` },
        trick: R`For an $n\times n$ matrix these say the same thing: $\det A\neq 0$, rank $n$, nullity $0$, and $Ax=b$ has exactly one solution for every $b$.`,
        trap: R`$AB$ invertible does not force $A,B$ to be square: a $1\times 2$ matrix times a $2\times 1$ matrix can be $[1]$. If both are square, then both are invertible.`,
        drill: ["640653565422", "640653903722"]
      }
    ]
  };

  A.cheat["m2-spaces"] = {
    lookup: [
      [R`"find the dimension" of a set given by equations`, R`Number of coordinates minus number of independent equations.`, "", "vs-dim"],
      [R`"which is a basis for $W$"`, R`Check the count, then membership, then independence.`, "", "vs-basis"],
      [R`"form a subspace" or "is a vector space"`, R`Test $0$, sums and scalar multiples.`, "", "vs-subspace"],
      [R`"$v=\alpha v_1+\beta v_2+\gamma v_3$"`, R`Dot the $v_i$ together; if orthogonal, use the projection fraction.`, "", "vs-coords"],
      [R`"spanning set" or more vectors than the dimension`, R`Use: independent size $\le\dim\le$ spanning size.`, "", "vs-span"]
    ],
    cards: [
      {
        id: "vs-dim", concept: ["basis-and-dimension"], tone: 2, title: "Dimension from equations",
        spot: [R`$W=\{\dots : \text{linear equations}=0\}$, inside $\mathbb{R}^n$ or a matrix space.`, R`Also written as $\langle x,u\rangle=0$ or "components add to zero".`],
        formula: R`\dim W=\htmlClass{nh-i1}{n}-\htmlClass{nh-i2}{r}`,
        parts: [[R`$n$`, R`Number of coordinates: $4$ for $\mathbb{R}^4$ and also for $2\times 2$ matrices.`, 1], [R`$r$`, R`Number of independent equations (rank of their coefficient matrix). All must have right side $0$.`, 2]],
        tiny: { ask: R`$W=\left\{\begin{pmatrix}a&b\\c&d\end{pmatrix}: a+b=0,\ c=d,\ a+b+c-d=0\right\}$. Find $\dim W$.`, answer: R`The third equation is the first plus the second, so $r=2$ and $\dim W=4-2=2$.` },
        trick: R`One non-zero equation in $\mathbb{R}^n$, such as $\langle x,u\rangle=0$ with $u\neq 0$, gives $n-1$. For a span, the dimension is the rank of the vectors written as rows.`,
        trap: R`Counting a dependent equation. And if a right side is not $0$, the set is not a subspace at all.`,
        drill: ["6406531043223", "640653696826", "640653815008", "640653815010", "640653611416"]
      },
      {
        id: "vs-subspace", concept: ["vector-spaces-and-subspaces"], tone: 3, title: "Is it a subspace?",
        spot: [R`"Which sets form a subspace / vector space?"`, R`"Which conditions must be checked to identify a vector space?"`],
        formula: R`\htmlClass{nh-i1}{0\in W},\quad\htmlClass{nh-i2}{u+v\in W},\quad\htmlClass{nh-i3}{cu\in W}`,
        parts: [[R`$0\in W$`, "Contains the zero vector.", 1], [R`$u+v\in W$`, R`Closed under addition, for all $u,v$ in $W$.`, 2], [R`$cu\in W$`, R`Closed under scalar multiplication, for every real $c$.`, 3]],
        tiny: { ask: R`Is $W=\{(x,y): xy=0\}$ a subspace of $\mathbb{R}^2$?`, answer: R`No. It has $0$ and is closed under scaling, but $(1,0)+(0,1)=(1,1)$ is not in $W$.` },
        trick: R`Linear equations with right side $0$ (trace $0$, $a=d=0$) give a subspace. Be suspicious of products, determinants, rank limits, "invertible" and non-zero right sides. A vector space also needs negatives, commutativity and associativity, but never a product of two vectors or a multiplicative inverse.`,
        trap: R`Containing $0$ is not enough: $ad=bc$ contains $0$ and is closed under scaling, but not under addition.`,
        drill: ["640653611410", "6406531043218", "640653696822", "640653565424", "640653563158"]
      },
      {
        id: "vs-standard", concept: ["basis-and-dimension"], tone: 4, title: "Dimensions of matrix spaces",
        spot: [R`Symmetric, diagonal or trace-zero matrices.`, R`A matrix written with letters, such as entries $x$, $y$ and $x+y$.`],
        formula: R`\begin{gathered}\dim M_{m\times n}=\htmlClass{nh-i1}{mn}\\ \text{symmetric }n\times n:\ \htmlClass{nh-i2}{\tfrac{n(n+1)}{2}}\\ \text{skew-symmetric}:\ \htmlClass{nh-i3}{\tfrac{n(n-1)}{2}}\\ \text{diagonal}:\ \htmlClass{nh-i4}{n}\end{gathered}`,
        parts: [[R`$mn$`, "One basis matrix per entry.", 1], [R`$\tfrac{n(n+1)}{2}$`, "Diagonal entries plus those above it.", 2], [R`$\tfrac{n(n-1)}{2}$`, R`Only entries above the diagonal are free ($A^T=-A$).`, 3], [R`$n$`, "Only the diagonal entries are free.", 4]],
        tiny: { ask: R`Find the dimension of the $4\times 4$ symmetric matrices with trace $0$.`, answer: R`Symmetric: $\frac{4\cdot 5}{2}=10$. Trace $0$ is one more condition, so $9$.` },
        trick: R`For a matrix written with letters, count the independent letters: $x+y$ is not a new one. The column space of $I_n$ is $\mathbb{R}^n$.`,
        trap: R`Counting entries instead of free choices: $3\times 3$ symmetric matrices have $9$ entries but dimension $6$.`,
        drill: ["640653696828", "640653815009", "640653611416", "640653696827"]
      },
      {
        id: "vs-basis", concept: ["basis-and-dimension"], tone: 5, title: "Pick the basis of W",
        spot: [R`"Which of the following is a basis for $W$?"`, R`$W$ is given by equations and the options are sets of vectors.`],
        formula: R`\begin{gathered}\htmlClass{nh-i1}{\beta\subset W},\quad\htmlClass{nh-i2}{\beta\text{ independent}}\\ \htmlClass{nh-i3}{|\beta|=\dim W}\end{gathered}`,
        parts: [[R`$\beta\subset W$`, "Every vector satisfies every equation.", 1], ["Independent", "No vector is a combination of the others.", 2], [R`$|\beta|$`, "The number of vectors equals the dimension.", 3]],
        tiny: { ask: R`$W=\{(x,y,z): x+2y-z=0\}$. Is $\{(1,0,1),(0,1,2)\}$ a basis?`, answer: R`Both satisfy the equation, they are not multiples of each other, and $\dim W=2$. Yes.` },
        trick: R`Reject in this order: wrong number of vectors, a vector that breaks an equation, then a sum or difference that shows dependence.`,
        trap: R`Stopping at the first good option when more than one can be correct. A space has many bases.`,
        drill: ["640653565408", "640653563141", "640653611411"]
      },
      {
        id: "vs-coords", concept: ["span-and-linear-dependence"], tone: 1, title: "Find the coefficients of v",
        spot: [R`"$v=\alpha v_1+\beta v_2+\gamma v_3$, find $\alpha$."`, R`The vectors turn out to be perpendicular to each other.`],
        formula: R`\htmlClass{nh-i1}{\alpha_i}=\frac{\htmlClass{nh-i2}{\langle v,v_i\rangle}}{\htmlClass{nh-i3}{\langle v_i,v_i\rangle}}`,
        parts: [[R`$\alpha_i$`, R`Coefficient of $v_i$ when $v=\sum\alpha_i v_i$ and the $v_i$ are non-zero and mutually orthogonal.`, 1], [R`$\langle v,v_i\rangle$`, R`Dot product of $v$ with $v_i$ (usual inner product).`, 2], [R`$\langle v_i,v_i\rangle$`, R`Squared length of $v_i$.`, 3]],
        tiny: { ask: R`$v_1=(1,1,0)$, $v_2=(1,-1,0)$, $v_3=(0,0,2)$, $v=(5,1,6)$. Find the coefficients.`, answer: R`The $v_i$ are orthogonal. Coefficients: $\frac62=3$, $\frac42=2$, $\frac{12}{4}=3$.` },
        trick: R`Dot the $v_i$ with each other first. If every pair gives $0$, each coefficient is one fraction and no elimination is needed.`,
        trap: R`Using the fraction when the $v_i$ are not orthogonal; then solve the linear system. Divide by the squared length, not the length.`,
        drill: ["640653611423", "640653611424", "640653611425"]
      },
      {
        id: "vs-span", concept: ["span-and-linear-dependence", "basis-and-dimension"], tone: 2, title: "Span and dependence facts",
        spot: [R`A set such as $\{v_1,v_2,v_3,v_4\}$ in $\mathbb{R}^3$ with no numbers.`, R`"$S$ spans $V$. Select the true statements."`],
        formula: R`\begin{gathered}|\text{independent set}|\le\htmlClass{nh-i1}{\dim V}\\ \dim V\le|\text{spanning set}|\end{gathered}`,
        parts: [[R`$\dim V$`, "Number of vectors in every basis of a finite-dimensional space.", 1]],
        tiny: { ask: R`$S=\{(1,0),(2,0),(0,1)\}$. Is it dependent? Does it span $\mathbb{R}^2$? Does deleting any one vector leave a basis?`, answer: R`Dependent: yes. Spans: yes. Deleting any one: no, removing $(0,1)$ leaves two parallel vectors.` },
        trick: R`More than $\dim V$ vectors are always dependent. A finite spanning set can be cut down to a basis; an independent set can be extended to one.`,
        trap: R`Many vectors need not span: four vectors in $\mathbb{R}^3$ can all lie on one line.`,
        drill: ["640653815001", "640653903725", "640653696822"]
      }
    ]
  };
})();
(function () {
  var A = window.APP, R = String.raw;
  A.cheat = A.cheat || {};

  A.cheat["m2-transformations"] = {
    lookup: [
      [R`"matrix representation of $T$ with respect to the ordered basis"`, R`Map each domain basis vector, write it in the codomain basis, put it as a column.`, "", "lt-matrix"],
      [R`"rank", "nullity", "kernel", "range of $T$"`, R`Row reduce the matrix, then nullity $=$ dim of domain $-$ rank.`, "", "lt-rank-nullity"],
      [R`"one-one", "onto", "isomorphism"`, R`Compare rank with the dimensions of domain and codomain.`, "", "lt-injective"],
      [R`"is similar to", "is equivalent to"`, R`Similar: compare det and trace first. Equivalent: compare size and rank only.`, "", "lt-similar"],
      [R`"$T(1,0,1)=\ldots$, $T(1,1,0)=\ldots$"`, R`Write the new input as a combination of the given inputs.`, "", "lt-linear"]
    ],
    cards: [
      {
        id: "lt-matrix", concept: ["matrix-of-a-map-in-given-bases"], tone: 1, title: "Write the matrix of a map",
        spot: [R`"Which matrix is $A$?" with ordered bases for domain and codomain.`, R`You are asked for the size of $A$, or for the matrix of $T^{-1}$.`],
        formula: R`[T]=\Big[\,[\htmlClass{nh-i1}{T(v_1)}]_{\htmlClass{nh-i2}{\gamma}}\ \cdots\ [\htmlClass{nh-i1}{T(v_{\htmlClass{nh-i3}{n}})}]_{\htmlClass{nh-i2}{\gamma}}\,\Big]`,
        parts: [[R`$T(v_j)$`, R`Image of the $j$-th domain basis vector. It gives column $j$.`, 1], [R`$\gamma$`, "Ordered basis of the codomain. Write each image in its coordinates.", 2], [R`$n$`, R`Dimension of the domain. The matrix is $m\times n$, where $m$ is the dimension of the codomain.`, 3]],
        tiny: { ask: R`$T(x,y)=(x+y,\,2x)$. Domain basis $\{(1,1),(0,1)\}$, codomain basis $\{(1,0),(1,1)\}$. Find the matrix.`, answer: R`$T(1,1)=(2,2)=0(1,0)+2(1,1)$ and $T(0,1)=(1,0)=1(1,0)+0(1,1)$. The columns give $\begin{pmatrix}0&1\\2&0\end{pmatrix}$.` },
        trick: R`Standard bases: row $i$ is just the coefficients in the $i$-th output. With the same basis on both sides, $T^{-1}$ has matrix $A^{-1}$ and $T^k$ has matrix $A^k$.`,
        trap: R`Writing the images as rows, or ignoring a scaled or reordered basis vector. If a basis element is $2E_{22}$, map $2E_{22}$, not $E_{22}$.`,
        drill: ["640653565404", "640653563137", "6406532136051", "640653815012", "6406531861341", "640653903748"]
      },
      {
        id: "lt-rank-nullity", concept: ["kernel-image-rank-and-nullity-of-a-map"], tone: 2, title: "Rank, nullity, kernel, image",
        spot: [R`"What is the nullity of $T$?" or "Which are true about $T$?"`, R`A range space is given as a span, and you are asked about the matrix.`],
        formula: R`\htmlClass{nh-i1}{\operatorname{rank}T}+\htmlClass{nh-i2}{\operatorname{nullity}T}=\htmlClass{nh-i3}{\dim V}\quad(T:V\to W)`,
        parts: [[R`$\operatorname{rank}T$`, "Dimension of the image. It equals the rank of any matrix of the map.", 1], [R`$\operatorname{nullity}T$`, R`Dimension of the kernel $\{v: T(v)=0\}$.`, 2], [R`$\dim V$`, "Dimension of the domain, the number of columns.", 3]],
        tiny: { ask: R`$T(x,y,z)=(x+y,\;y+z,\;x-z)$. Find rank and kernel.`, answer: R`Third output $=$ first $-$ second, and the first two are independent, so rank $2$ and nullity $1$. $x=-y$, $z=-y$ gives kernel $=\operatorname{span}\{(1,-1,1)\}$.` },
        trick: R`Square matrix with $\det\neq 0$: kernel is $\{0\}$ and the image is the whole codomain. No row reduction needed.`,
        trap: R`Using the codomain dimension in rank-nullity. It is always the domain dimension.`,
        drill: ["640653565405", "640653563138", "640653696830", "640653903747", "6406531043229", "640653696831"]
      },
      {
        id: "lt-injective", concept: ["injective-surjective-and-isomorphism"], tone: 3, title: "One-one, onto, isomorphism",
        spot: [R`"$T$ is one-one but not onto" style choices.`, R`Only the size of the matrix is given, and you are asked what $T$ could be.`],
        formula: R`\begin{gathered}\text{one-one}\iff\operatorname{rank}T=\htmlClass{nh-i1}{\dim V}\\ \text{onto}\iff\operatorname{rank}T=\htmlClass{nh-i2}{\dim W}\end{gathered}`,
        parts: [[R`$\dim V$`, R`Domain. One-one is the same as nullity $0$.`, 1], [R`$\dim W$`, "Codomain. Onto means the image fills it.", 2]],
        tiny: { ask: R`$T:\mathbb{R}^2\to\mathbb{R}^3$, $T(x,y)=(x,\;y,\;x+y)$. One-one? Onto?`, answer: R`Rank $2=\dim$ of domain, so one-one. Rank $2<3$, so not onto.` },
        trick: R`$\dim V>\dim W$: never one-one. $\dim V<\dim W$: never onto. So $S\circ T$ passing through a smaller space is never an isomorphism of the bigger one.`,
        trap: R`Sizes only rule things out. A $3\times5$ matrix can give an onto map, but it need not.`,
        drill: ["640653611414", "640653696832", "640653815006", "6406531043230", "6406531861342"]
      },
      {
        id: "lt-similar", concept: ["similar-and-equivalent-matrices"], tone: 4, title: "Similar or equivalent?",
        spot: [R`"$A$ is similar to $B$" or "$A$ is equivalent to $B$".`, "The same map is written in a new basis, and you are asked for rank or determinant."],
        formula: R`\begin{gathered}\text{similar: } B=\htmlClass{nh-i1}{P}^{-1}A\htmlClass{nh-i1}{P}\\ \text{equivalent: } B=\htmlClass{nh-i2}{Q}A\htmlClass{nh-i1}{P}\end{gathered}`,
        parts: [[R`$P$`, "Invertible. Similar matrices are square, with the same rank, det and trace.", 1], [R`$Q$`, R`A second invertible matrix, free of $P$. Equivalent $\iff$ same size and same rank.`, 2]],
        tiny: { ask: R`Is $A=\begin{pmatrix}1&1\\0&1\end{pmatrix}$ similar to $I_2$? Equivalent to $I_2$?`, answer: R`$P^{-1}I P=I\neq A$, so not similar. Both have rank $2$, so equivalent.` },
        trick: R`Changing the basis keeps rank and nullity. With one common basis for domain and codomain, det and trace are kept too, so find them from the easiest matrix.`,
        trap: R`Calling two matrices similar because det and trace match (that is not enough), or because they represent the same map with different codomain bases (that only gives equivalent).`,
        drill: ["640653563139", "6406531861329", "6406531043226", "6406531043227", "640653815013"]
      },
      {
        id: "lt-linear", concept: ["linearity-of-a-map"], tone: 5, title: "Rebuild T from a few values",
        spot: [R`$T$ is known on the vectors of a basis, or as a matrix in non-standard bases.`, R`"Which of the following defines $T$?" or "find $T(u)$".`],
        formula: R`T\Big(\sum_i \htmlClass{nh-i1}{c_i}v_i\Big)=\sum_i \htmlClass{nh-i1}{c_i}\,\htmlClass{nh-i2}{T(v_i)}`,
        parts: [[R`$c_i$`, R`Coordinates of your input in the basis $v_i$. Solve for them first.`, 1], [R`$T(v_i)$`, R`Known images. From a matrix, column $i$ gives the coefficients on the codomain basis.`, 2]],
        tiny: { ask: R`$T$ is linear, $T(1,1)=(2,0)$ and $T(1,-1)=(0,4)$. Find $T(3,1)$.`, answer: R`$(3,1)=2(1,1)+1(1,-1)$, so $T(3,1)=2(2,0)+(0,4)=(4,4)$.` },
        trick: R`With formulas as choices, plug the given inputs into each one and reject at the first mismatch.`,
        trap: R`Reading matrix columns as standard coordinates when the codomain basis is not standard. A linear map must also send $0$ to $0$ and satisfy $T(au+v)=aT(u)+T(v)$.`,
        drill: ["6406532125017", "6406532136049", "6406532125010"]
      },
      {
        id: "lt-isomorphic", concept: ["injective-surjective-and-isomorphism"], tone: 2, title: "Which spaces are isomorphic",
        spot: [R`"Choose all the subspaces isomorphic to $\mathbb{R}^k$."`, "The subspaces are given by linear equations on vectors or matrix entries."],
        formula: R`\begin{gathered}U\cong\mathbb{R}^k\iff\dim U=k\\ \dim U=\htmlClass{nh-i1}{N}-\htmlClass{nh-i2}{r}\end{gathered}`,
        parts: [[R`$N$`, R`Number of entries: $4$ for $2\times2$ matrices, $9$ for $3\times3$.`, 1], [R`$r$`, "Number of independent homogeneous linear equations.", 2]],
        tiny: { ask: R`$U=\{2\times 2 \text{ matrices with } a+d=0\}$. It is isomorphic to which $\mathbb{R}^k$?`, answer: R`$4$ entries, $1$ equation, so $\dim U=3$ and $U\cong\mathbb{R}^3$.` },
        trick: R`Only the dimension matters. For a column space, the dimension is the rank of the matrix.`,
        trap: R`Counting an equation that follows from the others, or thinking a space of matrices cannot be isomorphic to $\mathbb{R}^k$.`,
        drill: ["6406532125013", "6406532136053"]
      }
    ]
  };

  A.cheat["m2-affine"] = {
    lookup: [
      [R`"associated subspace", "dimension of the affine subspace"`, R`Set the right side to $0$. That solution space is the subspace.`, "", "af-solutions"],
      [R`"affine spaces corresponding to $V_i$", "$A_i$ contains"`, R`Keep the left side of $V_i$, get the right side from the point, then solve.`, "", "af-planes"],
      [R`"$\{(x,\,y-2,\,z+1) : \ldots\}$"`, R`Read off the shift vector. The conditions give the subspace.`, "", "af-shift"],
      [R`"tangent plane ... corresponding subspace"`, R`Drop the constant term of the plane.`, "", "af-tangent"]
    ],
    cards: [
      {
        id: "af-solutions", concept: ["affine-subspaces-and-their-parallel-subspace"], tone: 1, title: "Solution set of Ax = b",
        spot: ["A set cut out by linear equations with non-zero right sides.", "You are asked for its subspace or its dimension, or to match the two."],
        formula: R`\begin{gathered}\{x: Ax=b\}=\htmlClass{nh-i1}{p}+\htmlClass{nh-i2}{\operatorname{Null}(A)}\\ \dim=\htmlClass{nh-i3}{n}-\operatorname{rank}A\end{gathered}`,
        parts: [[R`$p$`, R`Any one solution. It exists only if the system is consistent.`, 1], [R`$\operatorname{Null}(A)$`, R`The parallel subspace: solutions of $Ax=0$.`, 2], [R`$n$`, "Number of unknowns.", 3]],
        tiny: { ask: R`Describe the solutions of $x+y+z=3$, $x-y=1$.`, answer: R`One solution is $(2,1,0)$. From $x+y+z=0$, $x-y=0$ we get $\operatorname{span}\{(1,1,-2)\}$. Dimension $3-2=1$.` },
        trick: R`To test a proposed span, plug its vectors into the equations with right side $0$ and check the count equals the dimension.`,
        trap: R`Counting a repeated or multiplied equation twice. Use the rank, not the number of equations.`,
        drill: ["640653611418", "640653611419", "640653903727"]
      },
      {
        id: "af-planes", concept: ["affine-subspaces-and-their-parallel-subspace"], tone: 3, title: "Planes through given points",
        spot: [R`$V_i$ are planes through the origin and each affine space $A_i$ contains a given point.`, "You need the point where the affine spaces meet."],
        formula: R`A=\htmlClass{nh-i1}{p}+V=\{x:\ \htmlClass{nh-i2}{n}\cdot x=\htmlClass{nh-i2}{n}\cdot \htmlClass{nh-i1}{p}\}`,
        parts: [[R`$p$`, "The point that the affine space contains.", 1], [R`$n$`, R`Coefficient vector of $V=\{x: n\cdot x=0\}$.`, 2]],
        tiny: { ask: R`Planes parallel to $x+y+z=0$, $x-y=0$, $z=0$ pass through $(4,2,0)$, $(2,1,5)$, $(0,0,1)$ in that order. Where do they meet?`, answer: R`They are $x+y+z=6$, $x-y=1$, $z=1$. So $x+y=5$, $x-y=1$, giving $(3,2,1)$.` },
        trick: R`Before solving, check whether the asked expression is one of the three left sides or a simple combination of them.`,
        trap: R`Keeping $0$ on the right. $A_i$ passes through its point, not through the origin.`,
        drill: ["640653565413", "640653563146"]
      },
      {
        id: "af-shift", concept: ["affine-subspaces-and-their-parallel-subspace"], tone: 4, title: "Shifted set: read the subspace",
        spot: [R`Elements are written like $(x,\,y-a,\,z+b)$ with conditions on $(x,y,z)$.`],
        formula: R`\{\htmlClass{nh-i1}{u}+\htmlClass{nh-i2}{p}: u\in \htmlClass{nh-i1}{U}\}=\htmlClass{nh-i2}{p}+U`,
        parts: [[R`$u, U$`, R`The vector $(x,y,z)$ and the subspace its homogeneous conditions describe.`, 1], [R`$p$`, "The constant shift. It does not change the subspace or its dimension.", 2]],
        tiny: { ask: R`Find the subspace and dimension of $\{(x+1,\,y,\,z-3): x=y,\ z=2x\}$.`, answer: R`Shift $(1,0,-3)$. $U=\{(t,t,2t)\}=\operatorname{span}\{(1,1,2)\}$, dimension $1$.` },
        trick: R`Ignore the shift and solve only the conditions.`,
        trap: R`Putting the shifted coordinates into the conditions. The conditions are on $x,y,z$ themselves.`,
        drill: ["640653611420"]
      },
      {
        id: "af-tangent", concept: ["affine-subspaces-and-their-parallel-subspace"], tone: 5, title: "Tangent plane as affine space",
        spot: [R`Tangent plane to $z=f(x,y)$, then "dimension of the corresponding subspace".`],
        formula: R`z=f(a,b)+\htmlClass{nh-i1}{f_x}(x-a)+\htmlClass{nh-i2}{f_y}(y-b)`,
        parts: [[R`$f_x$`, R`Partial derivative in $x$ at $(a,b)$.`, 1], [R`$f_y$`, R`Partial derivative in $y$ at $(a,b)$.`, 2]],
        tiny: { ask: R`Tangent plane to $f=x^2+y^2$ at $(1,2)$, and its subspace?`, answer: R`$f=5$, $f_x=2$, $f_y=4$, so $z=2x+4y-5$. The subspace is $z=2x+4y$, of dimension $2$.` },
        trick: R`A tangent plane of a differentiable $f(x,y)$ always has a subspace of dimension $2$.`,
        trap: R`Answering $0$ because the gradient is zero. Then the plane is $z=$ constant, still of dimension $2$.`,
        drill: ["6406532125020"]
      }
    ]
  };

  A.cheat["m2-orthogonality"] = {
    lookup: [
      [R`"$A$ is an orthogonal matrix"`, R`Use $A^TA=I$: det is $\pm1$, rank is full, columns and rows are orthonormal.`, "", "or-matrix"],
      [R`"projection onto $W$", "minimum distance"`, R`For a plane, subtract the part of $v$ along the normal.`, "", "or-projection"],
      [R`"using the Gram Schmidt process"`, R`Subtract projections onto the earlier vectors, then divide by the length.`, "", "or-gramschmidt"],
      [R`"after rotating about the Z-axis"`, R`Rotate only $(x,y)$. $z$ and the length stay the same.`, "", "or-rotation"],
      [R`"orthogonal", "perpendicular" (find $c$ or $\|v\|$)`, R`Set the dot product to $0$.`, "", "or-inner"]
    ],
    cards: [
      {
        id: "or-matrix", concept: ["orthogonal-matrices-and-rotations"], tone: 1, title: "Orthogonal matrix facts",
        spot: [R`"$A$ is orthogonal": asked for det, $\det(kA)$, rank or nullity.`, "Columns are mutually perpendicular vectors divided by their lengths.", "Unknown entries must make the matrix orthogonal."],
        formula: R`\begin{gathered}\htmlClass{nh-i1}{A}^TA=I\ \Rightarrow\ \det A=\pm1\\ \det(\htmlClass{nh-i2}{k}A)=k^{\htmlClass{nh-i3}{n}}\det A\end{gathered}`,
        parts: [[R`$A$`, R`Square, with orthonormal columns. Then the rows are orthonormal too, and $A^{-1}=A^T$.`, 1], [R`$k$`, "A scalar multiplying every entry.", 2], [R`$n$`, "Order of the matrix.", 3]],
        tiny: { ask: R`Find all real $b,c$ making $\begin{pmatrix}3/5&b\\c&3/5\end{pmatrix}$ orthogonal.`, answer: R`Columns have length $1$: $c=\pm\tfrac45$, $b=\pm\tfrac45$. Columns are perpendicular: $\tfrac35 b+\tfrac35 c=0$, so $c=-b$. Two matrices.` },
        trick: R`Full rank, so nullity $0$ and equivalent to $I$. Each row and each column has sum of squares $1$. A matrix similar to an orthogonal one has $(\det)^2=1$.`,
        trap: R`Perpendicular columns that are not of length $1$ do not make an orthogonal matrix. And $\det(kA)$ is $k^n\det A$, not $k\det A$.`,
        drill: ["640653565412", "640653563145", "640653611426", "640653611427", "6406531861335", "6406532125014"]
      },
      {
        id: "or-projection", concept: ["projections"], tone: 2, title: "Projection onto a plane",
        spot: [R`$W=\{v: n\cdot v=0\}$ and you need $P_W(v)$, its kernel or its range.`, "Minimum distance from a point to a plane through the origin."],
        formula: R`P_W(v)=v-\frac{v\cdot \htmlClass{nh-i1}{n}}{\htmlClass{nh-i1}{n}\cdot n}\,n,\qquad \htmlClass{nh-i2}{d}=\frac{|v\cdot n|}{\|n\|}`,
        parts: [[R`$n$`, R`Normal of the plane. For a span of two independent vectors in $\mathbb{R}^3$, take their cross product.`, 1], [R`$d$`, R`Distance from $v$ to $W$, equal to $\|v-P_W(v)\|$.`, 2]],
        tiny: { ask: R`Project $v=(3,0,3)$ onto $x-2y+2z=0$ and find the distance.`, answer: R`$n=(1,-2,2)$, $v\cdot n=9$, $n\cdot n=9$. So $P_W v=v-n=(2,2,1)$ and $d=9/3=3$.` },
        trick: R`Range of $P_W$ is $W$, kernel is $W^\perp=\operatorname{span}\{n\}$, rank $=\dim W$. If $v\in W$ then $P_W v=v$.`,
        trap: R`Swapping kernel and range. Also $\|P_W v\|\le\|v\|$ always: a projection never lengthens.`,
        drill: ["640653611429", "640653611430", "6406531043232", "6406531043233", "6406531861333"]
      },
      {
        id: "or-gramschmidt", concept: ["gram-schmidt-process", "projections"], tone: 3, title: "Gram-Schmidt, then project",
        spot: ["A basis is to be made orthonormal by Gram-Schmidt.", R`Then "the projection of $v$ onto $W$" is asked.`],
        formula: R`\begin{gathered}w_2=v_2-\frac{\htmlClass{nh-i1}{v_2\cdot w_1}}{w_1\cdot w_1}w_1,\quad \htmlClass{nh-i2}{u_i}=\frac{w_i}{\|w_i\|}\\ P_W v=\sum_i (v\cdot \htmlClass{nh-i2}{u_i})\,u_i\end{gathered}`,
        parts: [[R`$v_2\cdot w_1$`, R`Overlap with the earlier direction, which is removed. Here $w_1=v_1$. For $w_3$ remove both $w_1$ and $w_2$ parts.`, 1], [R`$u_i$`, "Orthonormal basis vectors. The projection formula needs an orthogonal set.", 2]],
        tiny: { ask: R`$W=\operatorname{span}\{(1,1,0),(1,0,1)\}$. Orthonormalise and project $(0,0,3)$.`, answer: R`$u_1=\tfrac{(1,1,0)}{\sqrt2}$. $w_2=(\tfrac12,-\tfrac12,1)$, so $u_2=\tfrac{(1,-1,2)}{\sqrt6}$. $v\cdot u_1=0$, $v\cdot u_2=\sqrt6$, so $P_W v=(1,-1,2)$.` },
        trick: R`Scale $w_i$ to clear fractions and use $\frac{v\cdot w_i}{w_i\cdot w_i}w_i$: no square roots. The projection is the same for every orthogonal basis of $W$.`,
        trap: R`Using $(v\cdot w_i)w_i$ with vectors that are not of length $1$, or projecting with the original basis that is not orthogonal.`,
        drill: ["640653565409", "640653563142", "640653815017"]
      },
      {
        id: "or-inner", concept: ["inner-products-norms-and-angles"], tone: 4, title: "Dot product, length, angle",
        spot: [R`Find $c$ so that two vectors are orthogonal.`, R`A condition on $u+v$ and $u-v$, then a length.`],
        formula: R`\begin{gathered}\cos\htmlClass{nh-i1}{\theta}=\frac{\htmlClass{nh-i2}{u\cdot v}}{\|u\|\,\|v\|}\\ (u+v)\cdot(u-v)=\|u\|^2-\|v\|^2\end{gathered}`,
        parts: [[R`$\theta$`, R`Angle between non-zero $u$ and $v$.`, 1], [R`$u\cdot v$`, R`Sum of products of matching entries. It is $0$ for orthogonal vectors.`, 2]],
        tiny: { ask: R`Find $c$ with $(2,1,c)$ orthogonal to $(1,4,3)$.`, answer: R`$2+4+3c=0$, so $c=-2$.` },
        trick: R`$u+v\perp u-v$ exactly when $\|u\|=\|v\|$. For $u\perp v$: $\|u+v\|^2=\|u\|^2+\|v\|^2$.`,
        trap: R`Forgetting the square root in $\|v\|=\sqrt{v\cdot v}$.`,
        drill: ["640653696841", "6406532125015", "6406532136055"]
      },
      {
        id: "or-rotation", concept: ["orthogonal-matrices-and-rotations"], tone: 5, title: "Rotations in space",
        spot: [R`A vector is rotated by an angle about a coordinate axis.`, "Asked for the new vector, its length, or the rank of the rotation matrix."],
        formula: R`R_z=\begin{pmatrix}\cos\htmlClass{nh-i1}{\theta}&-\sin\theta&0\\ \sin\theta&\cos\theta&0\\ 0&0&\htmlClass{nh-i2}{1}\end{pmatrix}`,
        parts: [[R`$\theta$`, R`Anticlockwise angle seen from the positive $z$-axis. For clockwise use $-\theta$.`, 1], [R`$1$`, R`The axis coordinate does not move. For the $x$-axis, keep $x$ and rotate $(y,z)$ by the same $2\times2$ block.`, 2]],
        tiny: { ask: R`Rotate $(1,2,3)$ clockwise by $90^\circ$ about the $z$-axis.`, answer: R`With $\theta=-90^\circ$: $(x,y,z)\to(y,-x,z)$, giving $(2,-1,3)$.` },
        trick: R`Rotation matrices are orthogonal with $\det=1$: length is unchanged and rank is $3$. A length question needs no calculation.`,
        trap: R`Mixing up clockwise and anticlockwise: it flips the sign of both sine terms.`,
        drill: ["640653903728", "6406532136054", "640653696842"]
      },
      {
        id: "or-basis", concept: ["orthogonal-and-orthonormal-bases"], tone: 2, title: "Orthonormal basis, W perp",
        spot: [R`"Which is an orthonormal basis for this span?"`, R`"What is the dimension of $W^\perp$?"`],
        formula: R`\htmlClass{nh-i1}{u_i\cdot u_j}=\begin{cases}1&i=j\\0&i\ne j\end{cases}\qquad\dim \htmlClass{nh-i2}{W^\perp}=n-\dim W`,
        parts: [[R`$u_i\cdot u_j$`, "Length one each, and every pair perpendicular.", 1], [R`$W^\perp$`, R`All vectors of $\mathbb{R}^n$ orthogonal to every vector of $W$.`, 2]],
        tiny: { ask: R`$W=\operatorname{span}\{(1,1,0,0),(0,0,1,1),(1,1,1,1)\}$. Find $\dim W^\perp$.`, answer: R`The third vector is the sum of the first two, so $\dim W=2$ and $\dim W^\perp=4-2=2$.` },
        trick: R`For a basis choice, reject any pair with non-zero dot product first. Then check the vectors lie in the span and their number equals $\dim W$.`,
        trap: R`An orthonormal set that leaves the span, such as the normalised originals that are not perpendicular. Also count the rank of a spanning set, not the number of vectors.`,
        drill: ["640653903724", "6406531861336", "640653696843", "6406531043234"]
      }
    ]
  };
})();
(function () {
  var A = window.APP, R = String.raw;
  A.cheat = A.cheat || {};

  A.cheat["m2-limits"] = {
    lookup: [
      [R`"the limit does not exist"`, R`Try $y=mx$, then $y=mx^2$ or $x=my^2$, to get two different values.`, "", "lim-paths"],
      [R`"is continuous at"`, R`Find the limit first, then set the value at the point equal to it.`, "", "lim-continuity"],
      [R`"does the partial derivative exist"`, R`At a joining point, use the difference quotient, not the formula.`, "", "lim-partial"],
      [R`"largest possible domain", "range of"`, R`Remove points that break the formula, then track the values of the inside expression.`, "", "lim-domain"],
      [R`"differentiable at"`, R`Check continuity and partials first, then the error over distance limit.`, "", "lim-diff"]
    ],
    cards: [
      {
        id: "lim-paths", concept: ["limits-of-functions-of-several-variables"], tone: 1, title: "Show a limit does not exist: test paths",
        spot: [R`A fraction that becomes $\frac{0}{0}$ at the point.`, R`Top and bottom have matching weighted degree, such as $xy$ over $x^2+y^2$, or $x^2y$ over $x^4+y^2$.`],
        formula: R`\begin{gathered}f\to\htmlClass{nh-i1}{L_1}\text{ on path }1,\quad f\to\htmlClass{nh-i2}{L_2}\text{ on path }2\\ \htmlClass{nh-i1}{L_1}\ne\htmlClass{nh-i2}{L_2}\ \Rightarrow\ \lim f\text{ does not exist}\end{gathered}`,
        parts: [[R`$L_1$`, "Limit along one path into the point.", 1], [R`$L_2$`, "Limit along a different path into the same point.", 2]],
        tiny: { ask: R`Does $\lim_{(x,y)\to(0,0)}\dfrac{xy}{x^2+4y^2}$ exist?`, answer: R`On $y=mx$ the fraction is $\dfrac{m}{1+4m^2}$. $m=0$ gives $0$, $m=1$ gives $\frac15$. Different values, so no limit.` },
        trick: R`Choose the path that makes all terms in the bottom the same degree: for $x^4+y^2$ use $y=mx^2$. If the point is $(a,b)$, use lines $y-b=m(x-a)$.`,
        trap: R`Getting the same value on every straight line does not prove the limit exists. $\dfrac{x^2y}{x^4+y^2}$ tends to $0$ on all lines but to $\frac12$ on $y=x^2$.`,
        drill: ["640653696847", "640653815021", "640653903729", "640653696849", "640653565425"]
      },
      {
        id: "lim-continuity", concept: ["continuity-at-a-point"], tone: 2, title: "Continuity: limit equals value",
        spot: [R`A function given in pieces, or with an unknown constant.`, R`"Find $c$ so that $f$ is continuous", or "number of points of discontinuity".`],
        formula: R`\lim_{(x,y)\to(a,b)}\htmlClass{nh-i1}{f(x,y)}=\htmlClass{nh-i2}{f(a,b)}`,
        parts: [[R`$f(x,y)$`, "The formula used near the point; the limit must cover every way of approaching.", 1], [R`$f(a,b)$`, "The value the function is given at the point.", 2]],
        tiny: { ask: R`$f=\dfrac{x^2-4y^2}{x-2y}$ when $x\ne 2y$, and $f=c$ when $x=2y$. Which $c$ makes $f$ continuous at $(2,1)$?`, answer: R`Off the line, $f=x+2y\to 4$. So $c=4$.` },
        trick: R`Cancel before substituting: factorise, or multiply by the conjugate when there are square roots.`,
        trap: R`A function can be continuous along each axis and still not be continuous. If two paths disagree, no value at the point can repair it.`,
        drill: ["640653903730", "6406531043241", "640653696852", "640653563159", "640653565425"]
      },
      {
        id: "lim-partial", concept: ["partial-derivatives-at-a-point"], tone: 3, title: "Partial derivative at a special point",
        spot: [R`"Does $f_x(0,0)$ exist?" for a function given in pieces.`, R`"$f$ is increasing when $y$ is fixed and $x$ is varied": that asks for the sign of $f_x$.`],
        formula: R`\htmlClass{nh-i1}{f_x(a,b)}=\lim_{h\to0}\frac{f(a+\htmlClass{nh-i2}{h},b)-\htmlClass{nh-i3}{f(a,b)}}{\htmlClass{nh-i2}{h}}`,
        parts: [[R`$f_x(a,b)$`, "Exists only if this limit is a finite number.", 1], [R`$h$`, "A small step in x only; y stays at b.", 2], [R`$f(a,b)$`, "The given value at the point, taken from the correct piece.", 3]],
        tiny: { ask: R`$f=\dfrac{x^3+2y^2}{x^2+y^2}$ away from the origin and $f(0,0)=0$. Find $f_x(0,0)$ and $f_y(0,0)$.`, answer: R`$f(h,0)=h$, so $f_x=\lim\frac{h}{h}=1$. $f(0,h)=2$, so $\frac{2}{h}$ has no limit: $f_y$ does not exist.` },
        trick: R`Put the fixed variable in first, then look at a one variable function. Away from joins, just differentiate; $f_x>0$ means increasing in $x$ there.`,
        trap: R`Differentiating the formula and then plugging in the joining point can give the wrong answer. Use the quotient there.`,
        drill: ["640653696850", "640653696851", "640653903726", "6406531043242", "640653815022"]
      },
      {
        id: "lim-domain", concept: ["limits-of-functions-of-several-variables"], tone: 4, title: "Domain, range and one-to-one",
        spot: [R`"Largest possible set that would be a valid domain", "what is the range".`, R`A square root, a fraction or a logarithm of an expression in $x,y$.`],
        formula: R`\frac{1}{\htmlClass{nh-i1}{g}}:\ g\ne0\qquad\sqrt{\htmlClass{nh-i2}{g}}:\ g\ge0\qquad\ln\htmlClass{nh-i3}{g}:\ g>0`,
        parts: [[R`$g$`, "In a denominator: must not be zero.", 1], [R`$g$`, "Under an even root: zero is allowed, unless the root is in a denominator.", 2], [R`$g$`, "Inside a logarithm: strictly positive.", 3]],
        tiny: { ask: R`Find the domain and range of $f=\ln(4-x^2-y^2)$.`, answer: R`Need $x^2+y^2<4$, an open disc. The inside takes all values in $(0,4]$, so the range is $(-\infty,\ln 4]$.` },
        trick: R`For a function of $t=x^2+y^2$, find which $t\ge0$ are allowed and take the range in that one variable.`,
        trap: R`One-to-one fails when two different points give one value. $x^2+y^2$ repeats on circles and on $\pm$ pairs, so check the given set for such pairs.`,
        drill: ["640653903735", "640653903736", "6406531043236", "6406531043237", "6406531043238"]
      },
      {
        id: "lim-exists", concept: ["limits-of-functions-of-several-variables", "continuity-at-a-point"], tone: 5, title: "Show a limit exists: substitute or squeeze",
        spot: [R`"For which option does the limit exist", or "find the limit".`, R`The formula is continuous at the point, or the top seems to shrink faster than the bottom.`],
        formula: R`\begin{gathered}|f(x,y)-\htmlClass{nh-i1}{L}|\le \htmlClass{nh-i2}{g(r)},\quad g(r)\to0\\ \Rightarrow\ f\to\htmlClass{nh-i1}{L}\ \text{ as }\ \htmlClass{nh-i3}{r}\to0\end{gathered}`,
        parts: [[R`$L$`, "The guessed limit.", 1], [R`$g(r)$`, "A bound that does not depend on the direction of approach.", 2], [R`$r$`, "Distance from the point.", 3]],
        tiny: { ask: R`Find $\lim_{(x,y)\to(0,0)}\dfrac{x^2y}{x^2+y^2}$.`, answer: R`Since $\frac{x^2}{x^2+y^2}\le1$, the size is at most $|y|\to0$. The limit is $0$.` },
        trick: R`If the formula is continuous there, just substitute. Also $\frac{\sin t}{t}\to1$ as $t\to0$, and for continuous $g$, $\lim g(f)=g(\lim f)$.`,
        trap: R`$\frac{\sin t}{t}\to1$ only when $t\to0$. At a point where $t\to a\ne0$, the limit is $\frac{\sin a}{a}$.`,
        drill: ["6406532125009", "6406532136050", "6406531861334", "640653815021", "640653696847"]
      },
      {
        id: "lim-diff", concept: ["differentiability"], tone: 1, title: "Differentiability and what it implies",
        spot: [R`"Is $f$ differentiable", "tangent hyperplane exists".`, R`Statements comparing continuity, partial derivatives and directional derivatives.`],
        formula: R`\lim_{(h,k)\to(0,0)}\frac{\htmlClass{nh-i1}{f(a+h,b+k)-f(a,b)}-\htmlClass{nh-i2}{(f_x h+f_y k)}}{\htmlClass{nh-i3}{\sqrt{h^2+k^2}}}=0`,
        parts: [[R`$f(a+h,b+k)-f(a,b)$`, "Actual change.", 1], [R`$f_x h+f_y k$`, "Linear prediction, partials taken at (a,b).", 2], [R`$\sqrt{h^2+k^2}$`, "Distance moved; the error must be small compared with it.", 3]],
        tiny: { ask: R`$f=(x^2+y^2)\sin\frac{1}{x^2+y^2}$, $f(0,0)=0$. Differentiable at the origin?`, answer: R`$f_x=f_y=0$ there. With $r=\sqrt{h^2+k^2}$, the error over $r$ is at most $r\to0$. Yes.` },
        trick: R`Partials continuous around the point $\Rightarrow$ differentiable $\Rightarrow$ continuous, partials and all directional derivatives exist, and $D_uf=\nabla f\cdot u$.`,
        trap: R`None of those arrows reverses. Existing partials, or even every directional derivative, does not give continuity or differentiability.`,
        drill: ["6406531043250", "6406532125012", "6406532136052", "6406531861330"]
      }
    ]
  };

  A.cheat["m2-gradients"] = {
    lookup: [
      [R`"rate of change in the direction of"`, R`Make the direction a unit vector, then dot it with $\nabla f$.`, "", "grad-directional"],
      [R`"most rapid increase / decrease", "ball rolls"`, R`Use $\pm\nabla f$ divided by its length.`, "", "grad-steepest"],
      [R`"tangent line at the point in the direction"`, R`Move $(x,y)$ by $tu$ and $z$ by $tD_uf$.`, "", "grad-line"],
      [R`"tangent plane", "which points lie in"`, R`Write the plane, then substitute each point.`, "", "grad-plane"],
      [R`"level set"`, R`Set $f=c$ and simplify; check that $c$ is in the range.`, "", "grad-level"]
    ],
    cards: [
      {
        id: "grad-directional", concept: ["directional-derivatives-and-steepest-change", "gradient-and-partial-derivatives"], tone: 2, title: "Directional derivative",
        spot: [R`"How fast does it change moving toward $v$" or "at an angle $\theta$".`, R`Two directional derivatives are given and $f_x,f_y$ are asked.`],
        formula: R`D_{\htmlClass{nh-i2}{u}}f(p)=\htmlClass{nh-i1}{\nabla f(p)}\cdot\htmlClass{nh-i2}{u},\qquad \htmlClass{nh-i2}{u}=\frac{\htmlClass{nh-i3}{v}}{\|v\|}`,
        parts: [[R`$\nabla f(p)$`, "Vector of partial derivatives at the point; the formula needs f differentiable there.", 1], [R`$u$`, "Unit direction. For an angle from the positive x-axis it is (cos, sin) of that angle.", 2], [R`$v$`, "The direction as printed, any length.", 3]],
        tiny: { ask: R`$f=x^2y$. Find the rate of change at $(1,2)$ toward $(3,4)$.`, answer: R`$\nabla f=(4,1)$, $u=(\frac35,\frac45)$, so $D_uf=\frac{12}{5}+\frac45=\frac{16}{5}$.` },
        trick: R`Given two values $D_uf$, write each as $f_xu_1+f_yu_2$ and solve the pair. Adding and subtracting often does it at once.`,
        trap: R`Forgetting to divide $v$ by its length.`,
        drill: ["640653611431", "640653696845", "640653696854", "640653696855", "6406532136067", "6406531043245"]
      },
      {
        id: "grad-steepest", concept: ["directional-derivatives-and-steepest-change", "gradient-and-partial-derivatives"], tone: 1, title: "Steepest ascent, descent and no change",
        spot: [R`"Increases most rapidly", "steepest descent", "which way does the ball roll".`, R`"Along which direction does the value remain constant".`],
        formula: R`\begin{gathered}\htmlClass{nh-i1}{u_{\max}}=\frac{\nabla f}{\|\nabla f\|},\quad \text{max rate}=\htmlClass{nh-i2}{\|\nabla f\|}\\ u_{\min}=-\htmlClass{nh-i1}{u_{\max}},\quad \text{rate}=-\htmlClass{nh-i2}{\|\nabla f\|}\\ \text{zero rate: }\htmlClass{nh-i3}{u}\cdot\nabla f=0\end{gathered}`,
        parts: [[R`$u_{\max}$`, "Unit direction of fastest increase (f differentiable, gradient not zero).", 1], [R`$\|\nabla f\|$`, "The largest rate of change.", 2], [R`$u$`, "Any unit vector perpendicular to the gradient.", 3]],
        tiny: { ask: R`$f=x^2+3y^2$ at $(4,1)$. Give the steepest descent direction and its rate.`, answer: R`$\nabla f=(8,6)$, length $10$. Direction $(-\frac45,-\frac35)$, rate $-10$.` },
        trick: R`If only the squared rate is asked, add the squares of the partials and skip the root.`,
        trap: R`A ball rolls downhill, so use $-\nabla f$. The direction lives in the input space: no $z$ component for $f(x,y)$.`,
        drill: ["640653611432", "640653696846", "640653815020", "640653903731", "6406532136056", "6406532125023"]
      },
      {
        id: "grad-line", concept: ["tangent-planes-and-tangent-lines"], tone: 3, title: "Tangent line to a graph in a direction",
        spot: [R`"Tangent line at the point $(a,b)$ in the direction of $u$".`, R`Options written as $\frac{x-a}{\cdot}=\frac{y-b}{\cdot}=\frac{z-c}{\cdot}$, or with a parameter $t$.`],
        formula: R`(x,y,z)=\big(a,b,\htmlClass{nh-i1}{f(a,b)}\big)+t\,\big(\htmlClass{nh-i2}{u_1,u_2},\htmlClass{nh-i3}{D_uf(a,b)}\big)`,
        parts: [[R`$f(a,b)$`, "Height of the point on the graph.", 1], [R`$u_1,u_2$`, "Direction in the plane of x and y.", 2], [R`$D_uf$`, "Slope in that direction; it sets the z step.", 3]],
        tiny: { ask: R`Tangent line to $z=xy$ at $(2,3)$ toward $(1,1)$: which point on it has $x=4$?`, answer: R`$\nabla f=(3,2)$. The line is $(2+t,\,3+t,\,6+5t)$. $t=2$ gives $(4,5,16)$.` },
        trick: R`The line is the same if you keep $v$ unnormalised, as long as the $z$ step is $\nabla f\cdot v$ with that same $v$.`,
        trap: R`Scaling the $x,y$ steps but not the $z$ step, or writing $z-0$ instead of $z-f(a,b)$.`,
        drill: ["640653565419", "640653563153", "640653903733", "6406531043249", "6406531861344", "640653815030"]
      },
      {
        id: "grad-plane", concept: ["tangent-planes-and-tangent-lines", "gradient-and-partial-derivatives"], tone: 4, title: "Tangent plane",
        spot: [R`"Tangent plane to the graph" or to a surface $F(x,y,z)=c$.`, R`"Which points lie in it", or "the corresponding vector subspace".`],
        formula: R`\begin{gathered}z=\htmlClass{nh-i1}{f(a,b)}+\htmlClass{nh-i2}{f_x}(x-a)+\htmlClass{nh-i2}{f_y}(y-b)\\ F=c:\ \ \htmlClass{nh-i3}{\nabla F(p)}\cdot\big((x,y,z)-p\big)=0\end{gathered}`,
        parts: [[R`$f(a,b)$`, "Height at the point of contact.", 1], [R`$f_x,f_y$`, "Partials at (a,b); f must be differentiable there.", 2], [R`$\nabla F(p)$`, "Normal to the surface at p; it must not be zero, and F needs continuous partials near p.", 3]],
        tiny: { ask: R`Tangent plane to $z=x^2+3y$ at $(1,2)$, and its parallel subspace.`, answer: R`$z=7+2(x-1)+3(y-2)$, so $z=2x+3y-1$. Drop the constant: $z=2x+3y$, of dimension $2$.` },
        trick: R`A normal to the graph plane is $(f_x,f_y,-1)$. To match or test options, just substitute the point into each equation.`,
        trap: R`Partials merely existing does not give a tangent plane. If there is one (differentiable), then the limit, the partials, the gradient and all directional derivatives exist.`,
        drill: ["640653565426", "640653563160", "6406532125019", "6406532136059", "640653565423", "6406531043239"]
      },
      {
        id: "grad-linear", concept: ["linear-approximation"], tone: 5, title: "Linear approximation",
        spot: [R`"$L(x,y)$ is the linear approximation at $(a,b)$".`, R`A value of $L$ at a different point is asked.`],
        formula: R`L(x,y)=\htmlClass{nh-i1}{f(a,b)}+\htmlClass{nh-i2}{f_x(a,b)}(x-a)+\htmlClass{nh-i3}{f_y(a,b)}(y-b)`,
        parts: [[R`$f(a,b)$`, "Value at the base point.", 1], [R`$f_x(a,b)$`, "Slope in x at the base point.", 2], [R`$f_y(a,b)$`, "Slope in y at the base point.", 3]],
        tiny: { ask: R`Use a linear approximation of $f=\sqrt{x^2+y^2}$ at $(3,4)$ to estimate $f(3.1,\,3.9)$.`, answer: R`$f=5$, $f_x=0.6$, $f_y=0.8$. $L=5+0.6(0.1)+0.8(-0.1)=4.98$.` },
        trick: R`$z=L(x,y)$ is the tangent plane, so one computation answers both.`,
        trap: R`Evaluate $f$ and its partials at the base point $(a,b)$, not at the point where you want $L$.`,
        drill: ["640653815028", "640653815029"]
      },
      {
        id: "grad-level", concept: ["level-sets-and-contours"], tone: 2, title: "Level sets",
        spot: [R`"The level set of $f$ at $z_0$".`, R`"Which level set is a straight line", or a link with one-to-one.`],
        formula: R`L_{\htmlClass{nh-i1}{c}}(f)=\{(x,y)\in\htmlClass{nh-i2}{D} : f(x,y)=\htmlClass{nh-i1}{c}\}`,
        parts: [[R`$c$`, "The fixed output value. If f never takes it, the set is empty.", 1], [R`$D$`, "The domain; only its points count.", 2]],
        tiny: { ask: R`What is the level set of $f=\ln(x+2y)$ at $0$?`, answer: R`$\ln(x+2y)=0$ gives $x+2y=1$, a straight line.` },
        trick: R`Undo the outer function first. Where partials are continuous and $\nabla f\ne0$, the gradient is perpendicular to the level curve. $f$ is one-to-one exactly when each value it takes has a one point level set.`,
        trap: R`An exponential is never negative and sine never exceeds $1$: such levels are empty, not lines.`,
        drill: ["6406531861338", "6406531861339"]
      }
    ]
  };

  A.cheat["m2-hessians"] = {
    lookup: [
      [R`"number of saddle points / local maxima / local minima"`, R`Find all critical points, then apply the Hessian test to each.`, "", "hess-classify"],
      [R`"how many critical points"`, R`Solve $f_x=0$ and $f_y=0$ together; keep every branch.`, "", "hess-critical"],
      [R`"absolute maximum / minimum" on a region`, R`Compare interior critical points, edge candidates and corners.`, "", "hess-region"],
      [R`"maximum product", "nearest point"`, R`Use the condition to remove a variable, then optimise.`, "", "hess-constraint"],
      [R`"the Hessian test is inconclusive"`, R`Compare $f$ near the point directly.`, "", "hess-flat"]
    ],
    cards: [
      {
        id: "hess-classify", concept: ["classifying-critical-points-with-the-hessian"], tone: 1, title: "Second derivative test",
        spot: [R`Count saddle points, local maxima or local minima.`, R`A table matching critical points with the signs of $D$ and $f_{xx}$.`],
        formula: R`\begin{gathered}\htmlClass{nh-i1}{D}=f_{xx}f_{yy}-f_{xy}^2\\ D>0,\ \htmlClass{nh-i2}{f_{xx}}>0:\text{ min}\qquad D>0,\ \htmlClass{nh-i2}{f_{xx}}<0:\text{ max}\\ D<0:\text{ saddle}\qquad D=0:\text{ no conclusion}\end{gathered}`,
        parts: [[R`$D$`, "Determinant of the Hessian at a critical point (second partials continuous near it).", 1], [R`$f_{xx}$`, "Looked at only when D is positive.", 2]],
        tiny: { ask: R`Classify the critical points of $f=x^3-3x+y^2$.`, answer: R`Points $(\pm1,0)$, $D=12x$. At $(1,0)$: $D=12$, $f_{xx}=6$, a minimum. At $(-1,0)$: $D=-12$, a saddle.` },
        trick: R`If $f=g(x)+h(y)$, then $D=g''h''$: both positive is a min, both negative a max, opposite signs a saddle. Count in each variable and multiply.`,
        trap: R`$D<0$ is a saddle whatever the sign of $f_{xx}$. If "value at the local max" is asked, put the point back into $f$.`,
        drill: ["640653565416", "640653696859", "640653815026", "640653903740", "640653611436", "640653563149"]
      },
      {
        id: "hess-critical", concept: ["finding-critical-points"], tone: 2, title: "Find and count critical points",
        spot: [R`"The number of critical points of $f$".`, R`A polynomial in $x$ and $y$.`],
        formula: R`\htmlClass{nh-i1}{f_x(x,y)}=0\quad\text{and}\quad\htmlClass{nh-i2}{f_y(x,y)}=0`,
        parts: [[R`$f_x$`, "Factorise it; each factor gives a branch.", 1], [R`$f_y$`, "Must vanish at the same point. Points where the gradient does not exist are also critical.", 2]],
        tiny: { ask: R`Find the critical points of $f=x^3+y^3-3xy$.`, answer: R`$y=x^2$ and $x=y^2$, so $x^4=x$, giving $x=0,1$. Points $(0,0)$ and $(1,1)$.` },
        trick: R`If each equation has only one variable, the count is (number of roots in $x$) times (number of roots in $y$).`,
        trap: R`Dividing by $x$ or $y$ loses the roots where it is $0$.`,
        drill: ["640653565415", "640653563148", "640653611434", "640653696858", "640653815024", "640653903738"]
      },
      {
        id: "hess-region", concept: ["extreme-values-on-a-region"], tone: 3, title: "Absolute max and min on a closed region",
        spot: [R`A triangle, rectangle or disc including its boundary.`, R`"Absolute maximum", "absolute minimum", "at how many points".`],
        formula: R`\max_D f=\max\{\htmlClass{nh-i1}{\text{inside}},\ \htmlClass{nh-i2}{\text{edges}},\ \htmlClass{nh-i3}{\text{corners}}\}`,
        parts: [["inside", "Values at critical points within the region.", 1], ["edges", "Put each edge equation into f and find one variable critical points.", 2], ["corners", "End points of the edges. The minimum is found from the same list.", 3]],
        tiny: { ask: R`Extremes of $f=x^2+y^2-2x$ on $0\le x\le2$, $-1\le y\le1$.`, answer: R`Inside: $(1,0)$ gives $-1$. On $x=0$ or $x=2$: $y^2$. On $y=\pm1$: $(x-1)^2$. Min $-1$; max $1$ at the four corners.` },
        trick: R`A continuous $f$ on a closed bounded region always reaches both extremes, so no Hessian test is needed: just compare numbers.`,
        trap: R`Forgetting corners, or keeping an edge point that lies outside the segment.`,
        drill: ["640653696856", "6406532125027", "6406532136063", "6406532136064", "6406532125026", "6406532125025"]
      },
      {
        id: "hess-constraint", concept: ["extreme-values-on-a-region"], tone: 4, title: "Optimise with a condition",
        spot: [R`Numbers with a fixed sum or product.`, R`The point of a line or graph nearest to a given point.`],
        formula: R`\begin{gathered}x+y+z=\htmlClass{nh-i1}{S},\ \ x,y,z\ge0,\ \ a,b,c>0\\ x^ay^bz^c\text{ is largest when }\\ x:y:z=\htmlClass{nh-i2}{a:b:c}\end{gathered}`,
        parts: [[R`$S$`, "The fixed sum.", 1], [R`$a:b:c$`, "The powers in the product share the sum in this ratio.", 2]],
        tiny: { ask: R`Positive $x+y+z=12$. Maximise $xy^2z^3$.`, answer: R`Powers $1:2:3$ split $12$ as $x=2$, $y=4$, $z=6$.` },
        trick: R`For nearest points, minimise the squared distance $(x-x_0)^2+(y-y_0)^2+(z-z_0)^2$ after substituting the line or $z=f(x,y)$. For fixed product and least sum, make the numbers equal.`,
        trap: R`Take the square root at the end if distance is asked. Squared distance to an unbounded graph has no maximum.`,
        drill: ["640653903742", "640653563143", "640653565410", "640653815015", "6406531043252", "6406531043253"]
      },
      {
        id: "hess-flat", concept: ["classifying-critical-points-with-the-hessian", "finding-critical-points"], tone: 5, title: "Radial functions and a failed test",
        spot: [R`$f$ depends only on $x^2+y^2$, such as a cosine of it.`, R`"Infinitely many critical points", or $D=0$.`],
        formula: R`f=g(x^2+y^2):\quad\nabla f=2\,\htmlClass{nh-i1}{g'(x^2+y^2)}\,\htmlClass{nh-i2}{(x,y)}`,
        parts: [[R`$g'$`, "Each positive zero of this gives a whole circle of critical points, where det H is 0.", 1], [R`$(x,y)$`, "Vanishes at the origin, so the origin is always critical for differentiable g.", 2]],
        tiny: { ask: R`Describe the critical points of $f=(x^2+y^2-1)^2$.`, answer: R`Origin and the circle $x^2+y^2=1$. At the origin $H=-4I$: local max. On the circle $D=0$, but $f=0\le f$ everywhere else, so they are minima.` },
        trick: R`When $D=0$, look at values: a function that never exceeds $f(p)$ near $p$ has a max there. $x^4+y^4$ has a min, $x^4-y^4$ a saddle, both with $D=0$.`,
        trap: R`Inconclusive does not mean "not an extremum". In a disc $x^2+y^2<R$, the bound $R$ limits the square of the radius.`,
        drill: ["6406531043256", "6406531043257", "6406531861348", "6406531861349", "6406531861347"]
      },
      {
        id: "hess-matrix", concept: ["hessian-matrix-and-second-partial-derivatives"], tone: 2, title: "Hessian matrix and its determinant",
        spot: [R`"Find the determinant of $H(a,b)$".`, R`The set of Hessian determinants at several points.`],
        formula: R`H_f=\begin{pmatrix}\htmlClass{nh-i1}{f_{xx}}&\htmlClass{nh-i2}{f_{xy}}\\ \htmlClass{nh-i2}{f_{yx}}&\htmlClass{nh-i3}{f_{yy}}\end{pmatrix}`,
        parts: [[R`$f_{xx}$`, "Differentiate twice in x.", 1], [R`$f_{xy},f_{yx}$`, "Mixed partials; equal when they are continuous.", 2], [R`$f_{yy}$`, "Differentiate twice in y.", 3]],
        tiny: { ask: R`$f=x^2y+y^3$. Find $\det H(1,2)$.`, answer: R`$f_{xx}=2y=4$, $f_{xy}=2x=2$, $f_{yy}=6y=12$. $\det=48-4=44$.` },
        trick: R`With no mixed terms, $H$ is diagonal and the determinant is just the product.`,
        trap: R`Substitute only after differentiating twice, and subtract the square of $f_{xy}$.`,
        drill: ["640653563152", "640653903739", "6406531861349"]
      }
    ]
  };
})();
