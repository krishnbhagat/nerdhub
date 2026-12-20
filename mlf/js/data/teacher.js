/* Teacher mode: one short class per topic, taught like a board lecture.
 * Each part: [title, opening question, explanation blocks, exam trick, your turn, answer].
 * Teacher mode shows one revision slide per part (board[], at the end of this file) with the part under it.
 * Written for this site in plain English, with its own examples. Not taken from any video. [ADDED]
 * Every number is recomputed by tests/assertions_teacher.py. */
(function(){
var r=String.raw;
function p(t){return {t:"p",text:t}}
function tb(head,rows){return {t:"table",head:head,rows:rows}}
APP.teacher={

"eigen-diagonalization":{opening:r`Today's whole story is one equation, $Av=\lambda v$. Learn to find $\lambda$ and $v$ quickly, and five shortcuts will answer many questions without solving anything.`,parts:[
["Arrows that keep their line",r`A machine takes in an arrow and gives out another arrow. Is there an arrow that comes out pointing along the same line?`,
 [p(r`Think of stretching a rubber sheet. Most arrows drawn on it turn. A few only get longer or shorter. Those are **eigenvectors**, and the stretch factor is the **eigenvalue** $\lambda$.`),
  p(r`**On the board.** Take $A=\begin{bmatrix}5&2\\1&4\end{bmatrix}$ and try $v=(2,1)$.
1. $Av=(5\cdot2+2\cdot1,\;1\cdot2+4\cdot1)=(12,6)$.
2. That is $6\cdot(2,1)$. Same line, so $v$ is an eigenvector with $\lambda=6$.
3. Try $(1,0)$: $Av=(5,1)$, not a multiple of $(1,0)$. Not an eigenvector.`)],
 r`When options give vectors, never solve. Multiply $A$ by each option and see whether one single number scales every entry.`,r`Is $(1,-1)$ an eigenvector of the same $A$?`,r`$A(1,-1)=(3,-3)$, so yes, with $\lambda=3$.`],
["Finding λ from nothing",r`No options given. Where do the eigenvalues come from?`,
 [p(r`$Av=\lambda v$ means $(A-\lambda I)v=0$ with $v\ne0$. A matrix that sends a non-zero arrow to zero has determinant 0. So solve $\det(A-\lambda I)=0$.
1. For $2\times2$ write straight away: $\lambda^2-(\text{trace})\lambda+\det=0$.
2. Our $A$ has trace $9$ and determinant $18$: $\lambda^2-9\lambda+18=0$.
3. Factors: $(\lambda-6)(\lambda-3)=0$.
4. For $\lambda=3$: the first row of $A-3I$ gives $2v_1+2v_2=0$, so $v=(1,-1)$.`)],
 r`A triangular or diagonal matrix shows its eigenvalues on the diagonal, even when they are complex. Do not expand anything.`,r`Eigenvalues of $\begin{bmatrix}2+i&7\\0&5\end{bmatrix}$?`,r`$2+i$ and $5$, read from the diagonal.`],
["Two checks that cost nothing",r`Four options, one minute. What can you test first?`,
 [tb(["Fact","Use"],[[r`sum of eigenvalues $=$ trace`,"reject options with the wrong sum"],[r`product of eigenvalues $=\det$`,"reject options with the wrong product"],[r`$\det(cA)=c^n\det A$`,r`$n$ is the size of the matrix`],[r`$A+cI$ has eigenvalues $\lambda+c$`,"shift, do not recompute"],[r`$A^k$ has eigenvalues $\lambda^k$`,"powers come free"]])],
 r`In $\det(cA)$ the number $c$ is taken out **once for every row**. Writing $c\det A$ is the favourite wrong option.`,r`A $3\times3$ matrix has eigenvalues $1,2,4$. Find $\det(3A)$.`,r`$\det A=8$, so $\det(3A)=27\cdot8=216$.`],
["Zero eigenvalue, rank and nullity",r`What does it mean if the machine flattens some arrow completely?`,
 [p(r`Flattening is like a shadow: a solid object becomes flat and cannot be rebuilt. Then $\lambda=0$ is an eigenvalue, $\det A=0$, and $A$ has no inverse.
1. **Rank** counts the independent rows. **Nullity** counts the independent flattened directions.
2. rank $+$ nullity $=$ number of columns.
3. A matrix $aa^T$ built from one vector has rank 1. Its eigenvalues are $a^Ta$ once, and $0$ for the rest.`)],
 r`For $aa^T$ do not build the matrix. With $a=(1,2,2)$ the eigenvalues are $9,0,0$ at once.`,r`$M=\begin{bmatrix}3&6\\1&2\end{bmatrix}$: rank, nullity and eigenvalues?`,r`Rows are multiples, so rank 1 and nullity 1. Trace 5 gives eigenvalues $0$ and $5$.`],
["Can it be diagonalised?",r`When can the machine be described as pure stretching along some axes?`,
 [p(r`You need as many **independent** eigenvectors as the size of the matrix. Put them as columns of $P$; then $A=PDP^{-1}$ with the eigenvalues in the same order on the diagonal of $D$.
1. All eigenvalues different: yes, guaranteed.
2. Real symmetric or Hermitian: yes, and $P$ can be unitary.
3. A repeated eigenvalue: **count** the eigenvectors. $\begin{bmatrix}4&1\\0&4\end{bmatrix}$ has only the line of $(1,0)$, so no.`)],
 r`Singular and non-diagonalisable are different things. $\begin{bmatrix}0&0\\0&1\end{bmatrix}$ is singular but already diagonal.`,r`Is $\begin{bmatrix}2&5\\0&3\end{bmatrix}$ diagonalisable?`,r`Yes: the eigenvalues $2$ and $3$ are different.`],
["The 3×3 shortcut",r`A $3\times3$ determinant with $\lambda$ inside looks painful. Is there a pattern?`,
 [p(r`$$\lambda^3-(\text{trace})\lambda^2+S_2\,\lambda-\det A=0,$$
where $S_2$ is the sum of the three $2\times2$ determinants that sit on the diagonal (rows and columns 12, 13, 23).
1. For $\begin{bmatrix}2&1&0\\1&2&0\\0&0&5\end{bmatrix}$: trace $9$, $S_2=3+10+10=23$, $\det=15$.
2. $\lambda^3-9\lambda^2+23\lambda-15=(\lambda-1)(\lambda-3)(\lambda-5)$.`)],
 r`If the rows of a matrix all have the same sum $s$, then $s$ is an eigenvalue with eigenvector $(1,1,1)$. Take it out, and trace and determinant give the other two.`,r`All rows of a $3\times3$ matrix add to 4. Name one eigenvalue.`,r`$4$, with eigenvector $(1,1,1)$.`]]},

"complex-matrices":{opening:r`The same matrix ideas as before, with $i$ allowed. One new rule runs the whole class: whenever you would transpose, **transpose and conjugate**.`,parts:[
["The star operation",r`Over real numbers the length of $(3,4)$ is $\sqrt{9+16}$. What is the length of $(1,i)$? Is $1^2+i^2=0$ right?`,
 [p(r`A length can never be 0 for a non-zero arrow. So we multiply each entry by its **mirror image**, the conjugate: $\lvert z\rvert^2=\bar z z$.
1. $\lVert(1,i)\rVert^2=1\cdot1+(-i)(i)=2$.
2. $A^*$ means: swap rows with columns, then flip the sign of every $i$.
3. Order reverses in a product: $(AB)^*=B^*A^*$.
4. Eigenvalues of $A^*$ are the conjugates of those of $A$.`)],
 r`In $x^*y$ the **first** vector is the one you conjugate.`,r`$x=(1,i)$, $y=(i,1)$. Are they orthogonal?`,r`$x^*y=1\cdot i+(-i)\cdot1=0$. Yes.`],
["Hermitian: the mirror test",r`When is a matrix its own mirror image, $A^*=A$?`,
 [p(r`Fold the matrix along its diagonal like a sheet of paper. Entries that touch must be conjugates.
1. Every diagonal entry must be **real**.
2. $a_{21}=\overline{a_{12}}$, and the same for every other pair.
3. Reward: all eigenvalues are real, eigenvectors of different eigenvalues are orthogonal, and $A=U\Lambda U^*$ always exists.`)],
 r`Check the diagonal first. One imaginary diagonal entry ends the question. "Symmetric" is not enough when entries are complex: $\begin{bmatrix}0&i\\i&0\end{bmatrix}$ is symmetric and not Hermitian.`,r`Eigenvalues of $\begin{bmatrix}2&1-i\\1+i&3\end{bmatrix}$?`,r`Trace 5, determinant $6-2=4$, so $\lambda=1$ and $4$. Both real.`],
["Unitary: nothing changes length",r`Turn a sheet of paper on the table. What stays the same?`,
 [p(r`A turn keeps every length and angle. A **unitary** matrix does the same: $U^*U=I$.
1. Each column has length 1.
2. Different columns are orthogonal.
3. So $U^{-1}=U^*$, $\lVert Ux\rVert=\lVert x\rVert$, and every eigenvalue has $\lvert\lambda\rvert=1$.
4. For $\tfrac1kM$: if the columns of $M$ are orthogonal, then $\lvert k\rvert$ must equal the column length. For $M=\begin{bmatrix}1&1+i\\1-i&-1\end{bmatrix}$ each column has squared length 3, so $k=\pm\sqrt3$.`)],
 r`Use the **squared** modulus: $\lvert1+i\rvert^2=2$, not $(1+i)^2=2i$.`,r`$U$ is unitary and $Ux=(3,4i)$. What is $\lVert x\rVert^2$?`,r`Same length as $Ux$: $9+16=25$.`],
["Both at once, and combining",r`Which matrices are Hermitian **and** unitary, and what survives adding or multiplying?`,
 [p(r`$A^*=A$ and $A^*A=I$ together give $A^2=I$, so the eigenvalues are $+1$ or $-1$. A swap of two axes is an example. So is a mirror, $I-2uu^*$ with $u^*u=1$.`),
  tb(["Operation","Unitary?","Hermitian?"],[["$U+V$","usually not","yes, if both are"],["$UV$","yes",r`only if $AB=BA$`],["conjugate or inverse","stays unitary","stays Hermitian (inverse if it exists)"]])],
 r`To kill a "sum" statement use $U=V=I$: then $U+V=2I$, which stretches by 2.`,r`$A$ is Hermitian and $A^3=A$. Which eigenvalues are possible?`,r`Real roots of $\lambda^3=\lambda$: $0,1,-1$.`],
["Triangle always, diagonal sometimes",r`If a matrix cannot be made diagonal, what is the next best shape?`,
 [p(r`Tidying a room: perfect order is not always possible, but "everything on one side" is. **Schur**: every square $A$ has a unitary $U$ with $T=U^*AU$ upper triangular, eigenvalues on its diagonal.
1. Take a unit eigenvector as the first column of $U$.
2. Complete it with perpendicular unit vectors.
3. Compute $U^*AU$; the first column becomes $(\lambda,0,\dots,0)$.
4. It becomes diagonal exactly when $A$ is **normal**: $AA^*=A^*A$. Hermitian and unitary matrices are normal.`)],
 r`An upper triangular matrix is already its own Schur form, with $U=I$. In options for $U$, the first column must be an eigenvector.`,r`Is $\begin{bmatrix}2&3\\0&2\end{bmatrix}$ unitarily diagonalisable?`,r`No. It is not diagonal, and a triangular normal matrix has to be diagonal.`]]},

"quadratic-forms":{opening:r`A quadratic form is a formula made only of squared and cross terms. We ask one thing about it: is it a bowl, a dome or a saddle?`,parts:[
["From formula to matrix",r`How do you pack $2x^2+6xy-y^2$ into a table of numbers?`,
 [p(r`Like splitting a shared bill: the cross term is shared equally between its two places.
1. Squares go on the diagonal: $2$ and $-1$.
2. Half of the cross coefficient $6$ goes to each off-diagonal place: $3$ and $3$.
3. $A=\begin{bmatrix}2&3\\3&-1\end{bmatrix}$ and $Q=x^TAx$.
4. Check at $(1,1)$: formula $2+6-1=7$, matrix $2+3+3-1=7$.`)],
 r`If the question gives a non-symmetric matrix, replace it by $(A+A^T)/2$ before testing anything.`,r`Symmetric matrix of $x^2-4yz$ in $(x,y,z)$?`,r`Diagonal $(1,0,0)$; the $y,z$ places hold $-2$ and $-2$.`],
["The five verdicts",r`A ball is placed on the surface. Can it only go up, only down, or both?`,
 [tb(["Name",r`Value of $x^TAx$ for $x\ne0$`,"Eigenvalues"],[["positive definite","always $>0$ (bowl)","all $>0$"],["positive semidefinite",r`always $\ge0$ (valley with a flat line)`,r`all $\ge0$`],["negative definite","always $<0$ (dome)","all $<0$"],["negative semidefinite",r`always $\le0$`,r`all $\le0$`],["indefinite","both signs (saddle)","mixed"]])],
 r`$2\times2$ shortcut: $\det<0$ means indefinite, finished. $\det>0$: the sign of the top-left entry decides positive or negative definite. $\det=0$: the sign of the trace gives which semidefinite.`,r`Classify $\begin{bmatrix}3&6\\6&12\end{bmatrix}$.`,r`$\det=0$ and trace $15>0$: positive semidefinite.`],
["Leading minors for 3×3",r`Eigenvalues of a $3\times3$ matrix are slow. What is faster?`,
 [p(r`Take the top-left $1\times1$, $2\times2$ and full determinants: $D_1,D_2,D_3$.
1. All positive: positive definite.
2. Signs $-,+,-$: negative definite.
3. For $\begin{bmatrix}3&1&0\\1&2&1\\0&1&2\end{bmatrix}$: $D_1=3$, $D_2=5$, $D_3=3(4-1)-1(2-0)=7$. Positive definite.`)],
 r`This quick test proves only **definite**. $D_k\ge0$ does not prove semidefinite: $\operatorname{diag}(0,-1)$ has $D_1=D_2=0$ and is negative semidefinite.`,r`$D_1=-2$, $D_2=3$, $D_3=-4$. Verdict?`,r`Signs alternate starting negative: negative definite.`],
["Break it with two test points",r`Can you reject "definite" without any determinant?`,
 [p(r`Put easy points into the formula. One positive and one negative value prove **indefinite**.
1. $Q=x^2-3y^2+z^2$: at $(1,0,0)$ it is $1$, at $(0,1,0)$ it is $-3$. Indefinite.
2. A square of a combination, like $(x-2y)^2$, is never negative but is zero at $(2,1)$: semidefinite, not definite.`)],
 r`A zero on the diagonal rules out definite at once. A zero diagonal entry with a non-zero entry in its row means indefinite.`,r`Is $Q=4xy$ definite?`,r`No: $Q(1,1)=4$ and $Q(1,-1)=-4$, so indefinite.`],
["Gram matrices and extreme values",r`Why is $A^TA$ never negative?`,
 [p(r`Because $x^TA^TAx=\lVert Ax\rVert^2$, a squared length.
1. So $A^TA$ and $AA^T$ are always positive semidefinite.
2. $A^TA$ is positive definite exactly when the columns of $A$ are independent.
3. On the unit circle or sphere, the largest value of $x^TAx$ is the largest eigenvalue and the smallest value is the smallest.
4. For $\begin{bmatrix}2&1\\1&2\end{bmatrix}$ the range on $\lVert x\rVert=1$ is $1$ to $3$; on $\lVert x\rVert=2$ multiply by 4: $4$ to $12$.`)],
 r`Without the length restriction, a positive semidefinite form has minimum 0 and **no** maximum (unless it is the zero form).`,r`Is $A=\begin{bmatrix}1&2\\2&4\\3&6\end{bmatrix}$ giving a positive definite $A^TA$?`,r`No: the second column is twice the first, so $A^TA$ is only semidefinite.`]]},

"svd":{opening:r`Every matrix, of any shape, does three things in a row: turn, stretch, turn. SVD writes them down: $A=U\Sigma V^T$.`,parts:[
["Finding the stretches",r`How much can a matrix stretch an arrow of length 1?`,
 [p(r`A circle goes in and an oval comes out. The half-lengths of the oval are the **singular values** $\sigma$.
1. Form the **smaller** of $AA^T$ and $A^TA$.
2. Take its eigenvalues, then square roots, largest first.
3. For $A=\begin{bmatrix}2&2&0\\1&-1&0\end{bmatrix}$: $AA^T=\operatorname{diag}(8,2)$, so $\sigma=2\sqrt2,\ \sqrt2$.
4. $\Sigma$ has the **same shape as $A$**: here $2\times3$.`)],
 r`Reject any $\Sigma$ option with a negative entry, the wrong shape, increasing order, or eigenvalues where square roots belong. Check: sum of $\sigma^2$ = sum of all squared entries ($10$ here).`,r`Singular values of $\begin{bmatrix}-4&0\\0&1\end{bmatrix}$?`,r`$4$ and $1$. For a symmetric matrix, $\sigma=\lvert\lambda\rvert$.`],
["The two sets of directions",r`Which input arrow lands on which axis of the oval?`,
 [p(r`$u_i$ are unit eigenvectors of $AA^T$ (outputs). $v_i$ are unit eigenvectors of $A^TA$ (inputs). They come in pairs: $Av_i=\sigma_iu_i$.
1. Same $A$: $u_1=(1,0)$, $u_2=(0,1)$.
2. $v_1=A^Tu_1/\sigma_1=(2,2,0)/(2\sqrt2)=(1,1,0)/\sqrt2$.
3. $v_2=A^Tu_2/\sigma_2=(1,-1,0)/\sqrt2$.
4. $v_3$ is perpendicular to both: $(0,0,1)$.`)],
 r`Never choose the signs of $u_i$ and $v_i$ separately. Fix one and **compute** the partner.`,r`If $u_1$ is replaced by $-u_1$, what happens to $v_1$?`,r`It becomes $-v_1$. The product $\sigma_1u_1v_1^T$ is unchanged.`],
["Reading options like a checker",r`Four large matrices are offered. Do you need to compute all of $U$, $\Sigma$, $V$?`,
 [p(r`No. Check in this order and stop at the first failure.
1. $\Sigma$: shape, non-negative, decreasing.
2. Unit columns: each has length 1 and different ones are perpendicular.
3. Pairing: multiply $Av_1$ and compare with $\sigma_1u_1$.
4. Is the option showing $V$ (vectors as columns) or $V^T$ (vectors as **rows**)?`)],
 r`The missing $\tfrac1{\sqrt2}$ is the commonest wrong option. A column $(1,1)$ has length $\sqrt2$, not 1.`,r`Can $\begin{bmatrix}1&1\\1&1\end{bmatrix}/\sqrt2$ be a $U$?`,r`No: its two columns are equal, so they are not perpendicular.`],
["Rank and the four subspaces",r`How many real directions does the matrix keep?`,
 [p(r`Count the non-zero singular values: that is the **rank** $r$. For an $m\times n$ matrix:`),
  tb(["Space","Basis"],[["column space",r`$u_1,\dots,u_r$`],["left null space",r`$u_{r+1},\dots,u_m$`],["row space",r`$v_1,\dots,v_r$`],["null space",r`$v_{r+1},\dots,v_n$`]])],
 r`Letters tell the size: $u$ vectors have $m$ entries, $v$ vectors have $n$.`,r`A $6\times4$ matrix has singular values $7,2,0,0$. Rank and nullity?`,r`Rank 2, nullity $4-2=2$.`],
["What A does to a vector",r`You know $x$ in terms of the $v_i$. Do you need the matrix at all?`,
 [p(r`Each $v_i$ part is stretched by $\sigma_i$ and sent along $u_i$.
1. If $x=2v_1-v_2$ with $\sigma_1=4$ and $\sigma_2=3$, then $Ax=8u_1-3u_2$.
2. $\lVert Ax\rVert^2=64+9=73$.
3. **Condition number** of an invertible matrix: $\sigma_{\max}/\sigma_{\min}$.`)],
 r`Square each product $c_i\sigma_i$ before adding. Adding first and then squaring is wrong.`,r`$\sigma=(5,2)$ and $x=v_1+3v_2$. Find $\lVert Ax\rVert^2$.`,r`$25+36=61$.`]]},

"pca":{opening:r`PCA asks: if I may keep only one direction, which direction shows the data best? Five steps answer it every time.`,parts:[
["Step 1: move the centre to zero",r`Heights of friends: is the spread changed if everyone stands on the same step?`,
 [p(r`No. Spread is measured around the average, so subtract the average first.
1. Points $(1,2),(3,3),(5,7)$.
2. Mean $\mu=(3,4)$.
3. Centred points: $(-2,-2),(0,-1),(2,3)$.
4. Check: the centred points add to $(0,0)$.`)],
 r`Look at whether the **rows** or the **columns** of a given data matrix are the samples before averaging.`,r`Mean of $(0,4),(2,0),(4,2)$?`,r`$(2,2)$.`],
["Step 2: the covariance table",r`How do two features move together?`,
 [p(r`$C=\tfrac1n\sum(x_i-\mu)(x_i-\mu)^T$ on this site.
1. Top-left: average of first-entry squares: $(4+0+4)/3=\tfrac83$.
2. Bottom-right: $(4+1+9)/3=\tfrac{14}3$.
3. Off-diagonal: average of products: $(4+0+6)/3=\tfrac{10}3$.
4. $C=\tfrac13\begin{bmatrix}8&10\\10&14\end{bmatrix}$.`)],
 r`$C$ is always symmetric with non-negative diagonal. Reject options that are not. Total variance is the trace, here $\tfrac{22}3$.`,r`Does adding $(10,10)$ to every point change $C$?`,r`No. The mean moves by the same amount, so centred points are unchanged.`],
["Step 3: eigenvalues are variances",r`Which direction has the biggest spread?`,
 [p(r`The variance along a unit vector $w$ is $w^TCw$. It is largest along the top eigenvector.
1. Pattern $\begin{bmatrix}a&b\\b&a\end{bmatrix}$: eigenvalues $a+b$ with $(1,1)/\sqrt2$, and $a-b$ with $(1,-1)/\sqrt2$.
2. For $\begin{bmatrix}5&-2\\-2&5\end{bmatrix}$: eigenvalues $3$ and $7$; the **larger**, 7, belongs to $(1,-1)/\sqrt2$.
3. Share kept by the first component: $7/10=70\%$.`)],
 r`With negative $b$ the top direction is $(1,-1)$, not $(1,1)$. Pick the larger value first, then its vector. A principal direction has length 1; $\pm$ are both correct.`,r`$C=\begin{bmatrix}4&4\\4&4\end{bmatrix}$: eigenvalues and first direction?`,r`$8$ and $0$, direction $(1,1)/\sqrt2$.`],
["The straight-line shortcut",r`What if all the points sit on one line?`,
 [p(r`Beads on a wire: there is only one direction.
1. Points $(1,1),(2,3),(3,5)$: every step is $(1,2)$.
2. So $w=(1,2)/\sqrt5$ without any covariance work.
3. The second eigenvalue is $0$ and the reconstruction error is $0$.
4. Each projection is the **original point** itself.`)],
 r`Test for a line first: are all differences between points multiples of one vector? Many exam datasets are built this way.`,r`Direction for $(0,0),(2,-2),(5,-5)$?`,r`$(1,-1)/\sqrt2$.`],
["Projection and error",r`How do you rebuild a point from one number?`,
 [p(r`1. Score: $z=w^T(x-\mu)$, a single number.
2. Rebuilt point: $\tilde x=\mu+zw$, a vector.
3. With $\mu=(2,2)$, $w=(1,1)/\sqrt2$, $x=(4,2)$: $z=\sqrt2$, $\tilde x=(3,3)$.
4. Squared distance $\lVert x-\tilde x\rVert^2=2$.
5. Averaged over all points, the error equals the **sum of the dropped eigenvalues**.`)],
 r`Add the mean back. The option without $\mu$ is waiting for you. Also read whether the question wants the score or the point.`,r`Eigenvalues $9,3,1$, keep one component. Average error?`,r`$3+1=4$.`],
["Many features, few points",r`3 photos, 10,000 pixels each. Must you build a $10000\times10000$ matrix?`,
 [p(r`No. With centred data in the rows of $A$ ($n\times d$):
1. $A^TA$ and $AA^T$ share their non-zero eigenvalues.
2. Solve the small one, $AA^Tu=\lambda u$ with $\lvert u\rvert=1$.
3. The direction is $v=A^Tu/\sqrt\lambda$.
4. Here $\lambda$ belongs to $AA^T$; the variance is $\lambda/n$.`),
  p(r`**Facts asked as statements:** PCA uses no labels; new coordinates are uncorrelated; $n$ points give at most $n-1$ non-zero variances.`)],
 r`Divide by $\sqrt\lambda$, not by $\lambda$.`,r`4 points with 50 features: at most how many non-zero eigenvalues?`,r`$3$.`]]},

"optimization":{opening:r`Two questions run this topic: what does a function look like close to a point, and how do we walk to its lowest point?`,parts:[
["The derivative toolbox",r`A speedometer tells how fast distance changes. What tells how fast $f$ changes?`,
 [tb(["$f$","$f'$"],[["$x^n$","$nx^{n-1}$"],["$e^{3x}$","$3e^{3x}$"],[r`$\ln x$`,"$1/x$"],[r`$\sin x$`,r`$\cos x$`],[r`$\cos x$`,r`$-\sin x$`]]),
  p(r`With several variables, differentiate in one and freeze the others. For $f=x^2+3xy$: $\nabla f=(2x+3y,\;3x)$.`)],
 r`If the outside function only increases (like $e^t$), minimise the inside. No derivative of the exponential is needed.`,r`Gradient of $xy^2$ at $(2,3)$?`,r`$(y^2,\,2xy)=(9,12)$.`],
["Taylor: copy the function nearby",r`You know today's position, speed and acceleration. Where will you be a moment later?`,
 [p(r`$f(a+d)\approx f(a)+f'(a)d+\tfrac12f''(a)d^2$.
1. $f(2)=3$, $f'(2)=4$, $f''(2)=-2$, find $f(2.1)$.
2. $d=0.1$.
3. $3+0.4-0.01=3.39$.
4. Series form: coefficient of $(x-a)^k$ is $f^{(k)}(a)/k!$.
5. Several variables: $f(a+d)\approx f(a)+\nabla f^Td+\tfrac12d^THd$.`)],
 r`Reverse direction: derivative $=k!\times$ coefficient. If $T(x)=2+x+5x^2$, then $f''(0)=10$, not 5.`,r`$f(1,1)=4$ and $\nabla f=(2,-1)$ there. Estimate $f(1.1,0.8)$.`,r`$d=(0.1,-0.2)$: $4+0.2+0.2=4.4$.`],
["Flat ground: what kind?",r`The slope is zero. Are you in a valley, on a hill or on a mountain pass?`,
 [p(r`1. Solve $\nabla f=0$.
2. Build the **Hessian** $H$ of second derivatives.
3. $H$ positive definite: minimum. Negative definite: maximum. Indefinite: saddle. Semidefinite: the test is silent.
4. $f=x^2+4xy+y^2$: $H=\begin{bmatrix}2&4\\4&2\end{bmatrix}$ has $\det=-12<0$: saddle at the origin.`)],
 r`Zero gradient alone proves nothing: $x^3$ is flat at 0 with no minimum.`,r`Classify the stationary point of $x^2+y^2-2x$.`,r`At $(1,0)$, $H=2I$: a minimum.`],
["Word problems and closest points",r`A shop wants the cheapest box. How does a sentence become calculus?`,
 [p(r`1. **Goal**: what is minimised. 2. **Rule**: what links the variables. 3. Substitute to leave one variable and note its range. 4. Differentiate, solve, check. 5. Answer what was asked.
**Closest point** on $y=x+2$ to $(2,0)$: minimise squared distance $D=(x-2)^2+(x+2)^2=2x^2+8$. $D'=4x=0$, so the point is $(0,2)$.`)],
 r`Minimise the **squared** distance. If the curve has $x^2$ in it, substitute for $x^2$ and keep the range of the other variable.`,r`$x+y=12$ with $x,y\ge0$. Maximise $x^2y$.`,r`$x^2(12-x)$: derivative $24x-3x^2=0$ gives $x=8$, $y=4$.`],
["Gradient descent by the table",r`Walking downhill in fog: what do you do at each step?`,
 [p(r`$x_{new}=x_{old}-\eta_t\,\nabla f(x_{old})$. Take $f=x^2+y^2-2x$, start $(3,2)$, $\eta=0.25$.`),
  tb(["Step","Point","Gradient","New point"],[["1","$(3,2)$","$(4,4)$","$(2,1)$"],["2","$(2,1)$","$(2,2)$","$(1.5,0.5)$"]])],
 r`Update every coordinate from the **old** point. With a schedule like $\eta_t=1/(t+1)$, read whether $t$ starts at 0 or 1.`,r`$f=(x-4)^2$, $x_0=0$, $\eta=0.1$. Find $x_1$.`,r`Gradient $-8$, so $x_1=0.8$.`],
["How big a step?",r`Why does a bigger step sometimes make things worse?`,
 [p(r`On $f=ax^2$ each step multiplies $x$ by $r=1-2a\eta$.`),
  tb(["Factor $r$","Behaviour"],[["between 0 and 1","slides in from one side"],["0","arrives in one step"],["between $-1$ and 0","jumps across, still arrives"],["$-1$","bounces forever"],["below $-1$","runs away"]])],
 r`Converges when $0<\eta<1/a$. With a tiny step on a graph with several valleys, you end in the **nearby** valley, not the deepest one.`,r`$f=5x^2$: which $\eta$ arrives in one step?`,r`$\eta=1/(2\cdot5)=0.1$.`]]}
};

/* ---------- One-Shot Revision Board: one slide for each part above, in the same order. [ADDED]
 * S(title, anchor question, in plain words, chain, contrast headings, contrast rows [label, left, right], rule,
 *   [cue shown, what to do], trap). Every claim is checked in tests/assertions_teacher.py. ---------- */
function S(title,ask,plain,chain,head,rows,rule,cue,trap){return {title:title,ask:ask,plain:plain,chain:chain,contrast:{head:head,tone:["a","b"],rows:rows},rule:rule,cue:cue,trap:trap}}
function board(id,list){APP.teacher[id].board=list}

board("eigen-diagonalization",[
S(r`Eigenvectors keep their line`,r`Is $v$ an eigenvector of $A=\begin{bmatrix}5&2\\1&4\end{bmatrix}$?`,
 r`An eigenvector only gets longer, shorter or flipped. It does not turn off its line.`,
 [r`Multiply: compute $Av$`,r`Compare: is $Av$ one number times $v$?`,r`Yes: $v$ is an eigenvector`,r`That number is the eigenvalue $\lambda$`],
 [r`$v=(2,1)$`,r`$v=(1,0)$`],[["$Av$",r`$(12,6)$`,r`$(5,1)$`],["Multiple of $v$?",r`yes: $6v$`,"no"],["Verdict",r`eigenvector, $\lambda=6$`,"not an eigenvector"]],
 r`$Av=\lambda v,\quad v\ne0$`,[r`vectors as options`,r`multiply $A$ by each one`],r`$v=0$ never counts, but $\lambda=0$ is allowed.`),
S(r`Finding λ with no options`,r`Where do the eigenvalues of $A=\begin{bmatrix}5&2\\1&4\end{bmatrix}$ come from?`,
 r`A non-zero arrow gets sent to zero by $A-\lambda I$, so that matrix has determinant zero.`,
 [r`$Av=\lambda v$ means $(A-\lambda I)v=0$`,r`Non-zero $v$ forces $\det(A-\lambda I)=0$`,r`For $2\times2$: $\lambda^2-\operatorname{tr}A\,\lambda+\det A=0$`,r`Each root: solve $(A-\lambda I)v=0$`],
 [r`$\lambda=6$`,r`$\lambda=3$`],[[r`First row of $A-\lambda I$`,r`$(-1,\;2)$`,r`$(2,\;2)$`],["Eigenvector",r`$(2,1)$`,r`$(1,-1)$`]],
 r`$\det(A-\lambda I)=0$`,[r`a triangular matrix`,r`read $\lambda$ from the diagonal`],r`Complex diagonal entries of a triangular matrix are still its eigenvalues.`),
S(r`Trace and determinant checks`,r`Which option can you reject before solving anything?`,
 r`The eigenvalues must add to the trace and multiply to the determinant.`,
 [r`Add all $\lambda$: you get the trace`,r`Multiply all $\lambda$: you get $\det A$`,r`$A+cI$: every $\lambda$ shifts to $\lambda+c$`,r`$A^k$: every $\lambda$ becomes $\lambda^k$`],
 [r`$cA$`,r`$A+cI$`],[["Eigenvalues",r`$c\lambda_i$`,r`$\lambda_i+c$`],["Determinant",r`$c^n\det A$`,r`$\prod(\lambda_i+c)$`]],
 r`$\sum\lambda_i=\operatorname{tr}A,\quad\prod\lambda_i=\det A$`,[r`four eigenvalue options`,r`reject wrong sums, then wrong products`],r`$\det(cA)=c^n\det A$, not $c\det A$.`),
S(r`Zero eigenvalue, rank, nullity`,r`What if $A$ flattens some non-zero arrow to zero?`,
 r`Flattening loses information, so the matrix cannot be undone.`,
 [r`Some $v\ne0$ has $Av=0$`,r`So $\lambda=0$ and $\det A=0$`,r`Therefore $A$ has no inverse`,r`Rank plus nullity equals the number of columns`],
 ["Rank","Nullity"],[["Counts","independent columns","independent solutions of $Ax=0$"],[r`$aa^T$, $a\ne0$ in $\mathbb R^n$`,r`$1$`,r`$n-1$`],[r`$\begin{bmatrix}3&6\\1&2\end{bmatrix}$`,r`$1$`,r`$1$`]],
 r`$\operatorname{rank}A+\operatorname{nullity}A=\text{columns}$`,[r`a matrix $aa^T$`,r`eigenvalues $a^Ta$ once, the rest $0$`],r`Rank is not always the count of non-zero eigenvalues: $\begin{bmatrix}0&1\\0&0\end{bmatrix}$.`),
S(r`Can it be diagonalised?`,r`When is $A$ pure stretching along $n$ independent directions?`,
 r`You need enough different directions to rebuild every vector.`,
 [r`Need $n$ independent eigenvectors`,r`Put them as the columns of $P$`,r`Put eigenvalues in $D$, same order`,r`Then $A=PDP^{-1}$`],
 [r`$\begin{bmatrix}4&0\\0&4\end{bmatrix}$`,r`$\begin{bmatrix}4&1\\0&4\end{bmatrix}$`],[["Eigenvalues",r`$4,4$`,r`$4,4$`],["Independent eigenvectors",r`$2$`,r`$1$`],["Diagonalisable?","yes","no"]],
 r`$A=PDP^{-1}$`,[r`a repeated eigenvalue`,r`count its independent eigenvectors`],r`Singular is not non-diagonalisable: $\begin{bmatrix}0&0\\0&1\end{bmatrix}$ is already diagonal.`),
S(r`The 3×3 characteristic cubic`,r`How do you expand $\det(\lambda I-A)$ for $A=\begin{bmatrix}2&1&0\\1&2&0\\0&0&5\end{bmatrix}$ quickly?`,
 r`Three numbers read from the matrix give the whole cubic.`,
 [r`Trace: add the three diagonal entries`,r`$S_2$: add the three diagonal $2\times2$ determinants`,r`Compute $\det A$`,r`Signs alternate: plus, minus, plus, minus`],
 ["From the matrix","From the roots $1,3,5$"],[["Sum",r`trace $=9$`,r`$1+3+5$`],["Pairs",r`$S_2=23$`,r`$3+5+15$`],["Product",r`$\det A=15$`,r`$1\cdot3\cdot5$`]],
 r`$\lambda^3-\operatorname{tr}A\,\lambda^2+S_2\lambda-\det A=0$`,[r`options for three eigenvalues`,r`check the sum, then $S_2$`],r`The constant term is $-\det A$, not $+\det A$.`)
]);

board("complex-matrices",[
S(r`The star operation`,r`How long is the vector $(1,i)$?`,
 r`Multiply each entry by its mirror image, so a length never comes out as zero by accident.`,
 [r`Conjugate: flip the sign of every $i$`,r`$A^*$: transpose, then conjugate`,r`Products reverse: $(AB)^*=B^*A^*$`,r`Length squared is $x^*x\ge0$`],
 [r`Transpose: $x^Tx$`,r`Star: $x^*x$`],[[r`$x=(1,i)$`,r`$0$`,r`$2$`],["Measures length?","no","yes"]],
 r`$x^*y=\sum_k\overline{x_k}\,y_k$`,[r`a complex inner product`,r`conjugate the first vector`],r`$\lvert1+i\rvert^2=2$, but $(1+i)^2=2i$.`),
S(r`Hermitian: the mirror test`,r`When is $A^*=A$?`,
 r`Fold along the diagonal: touching entries must be conjugates of each other.`,
 [r`Diagonal entries must all be real`,r`Mirror pairs must be conjugates`,r`Then every eigenvalue is real`,r`Different eigenvalues give orthogonal eigenvectors`,r`Always $A=U\Lambda U^*$ with unitary $U$`],
 ["Hermitian","Complex symmetric"],[["Test",r`$A^*=A$`,r`$A^T=A$`],[r`$\begin{bmatrix}2&i\\-i&2\end{bmatrix}$`,"yes","no"],[r`$\begin{bmatrix}0&i\\i&0\end{bmatrix}$`,"no","yes"],["Eigenvalues","always real","can be complex"]],
 r`$A^*=A$`,[r`unknowns inside a Hermitian matrix`,r`set $a_{21}=\overline{a_{12}}$`],r`One non-real diagonal entry ends it: not Hermitian.`),
S(r`Unitary: lengths stay`,r`What does a unitary matrix leave unchanged?`,
 r`It is a rotation or reflection for complex vectors: nothing gets stretched.`,
 [r`Test: $U^*U=I$`,r`Columns have length 1, mutually orthogonal`,r`So the inverse is $U^*$`,r`Lengths stay; every $\lvert\lambda\rvert=1$`],
 ["Unitary","Hermitian"],[["Rule",r`$U^*U=I$`,r`$A^*=A$`],["Eigenvalues",r`$\lvert\lambda\rvert=1$`,"real"],["Picture","a turn","a real stretch"]],
 r`$\lVert Ux\rVert=\lVert x\rVert$`,[r`$\tfrac1kM$ must be unitary`,r`orthogonal columns, then $\lvert k\rvert$ = column length`],r`Use $\lvert z\rvert^2$ in a length, never $z^2$.`),
S(r`Sums and products`,r`Which properties survive $U+V$ and $UV$?`,
 r`Multiplying keeps the structure more often than adding does.`,
 [r`Hermitian and unitary together give $A^2=I$`,r`So the only eigenvalues are $\pm1$`,r`Test a sum statement with $U=V=I$`,r`$2I$ stretches by 2: not unitary`],
 [r`Sum $U+V$`,r`Product $UV$`],[["Both unitary","usually not unitary","always unitary"],["Both Hermitian","always Hermitian",r`Hermitian only if $UV=VU$`]],
 r`$A^*=A,\;A^*A=I\;\Rightarrow\;A^2=I$`,[r`a claim about sums`,r`try $U=V=I$ first`],r`A product of two Hermitian matrices need not be Hermitian.`),
S(r`Schur: triangular always`,r`If $A$ cannot be made diagonal, what is the next best shape?`,
 r`Every square matrix can be turned into upper triangular form by a unitary change.`,
 [r`Every square $A$: $U^*AU=T$`,r`$U$ is unitary, $T$ upper triangular`,r`Eigenvalues sit on the diagonal of $T$`,r`First column of $U$: a unit eigenvector`,r`$T$ is diagonal exactly when $A$ is normal`],
 ["Schur form","Unitary diagonalisation"],[["Works for","every square matrix","normal matrices only"],["Middle matrix","upper triangular","diagonal"]],
 r`$A=UTU^*,\quad\text{normal: }AA^*=A^*A$`,[r`options for $U$ in a Schur form`,r`first column must be an eigenvector`],r`$\begin{bmatrix}2&3\\0&2\end{bmatrix}$ is not normal, so not unitarily diagonalisable.`)
]);

board("quadratic-forms",[
S(r`Formula to matrix`,r`How is $2x^2+6xy-y^2$ written as $x^TAx$?`,
 r`Squares sit on the diagonal. Each cross term is split equally between two places.`,
 [r`Squares go on the diagonal`,r`Halve each cross-term coefficient`,r`Put a half in both mirror places`,r`Check one point both ways`],
 ["In the formula","In the matrix"],[[r`$x^2$ term`,r`$2x^2$`,r`$a_{11}=2$`],["Cross term",r`$6xy$`,r`$a_{12}=a_{21}=3$`],[r`$y^2$ term`,r`$-y^2$`,r`$a_{22}=-1$`]],
 r`$Q(x)=x^TAx,\quad A=A^T$`,[r`a non-symmetric matrix`,r`replace it by $\tfrac12(A+A^T)$`],r`Do not put the full cross coefficient in both places.`),
S(r`Bowl, dome or saddle`,r`What sign can $x^TAx$ take when $x\ne0$?`,
 r`Definite means one strict sign. Semidefinite also allows zero. Indefinite takes both signs.`,
 [r`$2\times2$, $\det<0$: indefinite, finished`,r`$\det>0$ and $a_{11}>0$: positive definite`,r`$\det>0$ and $a_{11}<0$: negative definite`,r`$\det=0$: trace sign picks the semidefinite type`],
 ["Positive definite","Positive semidefinite"],[[r`$x^TAx$ for $x\ne0$`,r`$>0$`,r`$\ge0$`],["Eigenvalues",r`all $>0$`,r`all $\ge0$`],[r`Zero for some $x\ne0$?`,"never","may happen"]],
 r`$A\succ0\iff\text{all }\lambda_i>0$`,[r`a $2\times2$ symmetric matrix`,r`read $\det$ first, then $a_{11}$`],r`Test only the symmetric matrix of the form.`),
S(r`Leading minors for 3×3`,r`How do you test definiteness without eigenvalues?`,
 r`Look at the determinants of the growing top-left squares.`,
 [r`Take $D_1,D_2,D_3$ from the top left`,r`All positive: positive definite`,r`Signs minus, plus, minus: negative definite`,r`This test settles only the definite cases`],
 ["Positive definite","Negative definite"],[[r`$D_1$`,r`$+$`,r`$-$`],[r`$D_2$`,r`$+$`,r`$+$`],[r`$D_3$`,r`$+$`,r`$-$`]],
 r`$D_k>0\text{ for all }k\iff A\succ0$`,[r`a $3\times3$ definiteness question`,r`compute the three leading minors`],r`$\operatorname{diag}(0,-1)$ has $D_1=D_2=0$ yet is negative semidefinite.`),
S(r`Two test points`,r`Can you reject definiteness with no determinant?`,
 r`One positive value and one negative value prove the form is a saddle.`,
 [r`Plug easy points into the formula`,r`Both signs found: indefinite`,r`Zero at some $x\ne0$: not definite`,r`A single square is never negative`],
 [r`$x^2-3y^2+z^2$`,r`$(x-2y)^2$`],[["Test points",r`$1$ and $-3$`,r`$0$ at $(2,1)$`],["Verdict","indefinite","positive semidefinite"]],
 r`$Q(p)>0,\;Q(q)<0\;\Rightarrow\;\text{indefinite}$`,[r`a zero on the diagonal`,r`definite is ruled out at once`],r`Positive test points alone never prove definite.`),
S(r`Gram matrices and extremes`,r`Why is $A^TA$ never negative, and how big can $x^TAx$ get?`,
 r`$x^TA^TAx$ is a squared length. On a sphere the eigenvalues give the limits.`,
 [r`$x^TA^TAx=\lVert Ax\rVert^2\ge0$`,r`So $A^TA$ is always positive semidefinite`,r`Definite exactly when columns are independent`,r`Unit sphere: values run $\lambda_{\min}$ to $\lambda_{\max}$`,r`Radius $r$: multiply both by $r^2$`],
 [r`$\lVert x\rVert=1$`,r`$\lVert x\rVert=2$`],[[r`Minimum for $\begin{bmatrix}2&1\\1&2\end{bmatrix}$`,r`$1$`,r`$4$`],["Maximum",r`$3$`,r`$12$`]],
 r`$\lambda_{\min}\lVert x\rVert^2\le x^TAx\le\lambda_{\max}\lVert x\rVert^2$`,[r`a maximum on a sphere`,r`largest eigenvalue times radius squared`],r`With no length limit, a non-zero semidefinite form has no maximum.`)
]);

board("svd",[
S(r`Singular values: the stretches`,r`How much can $A$ stretch an arrow of length 1?`,
 r`A circle goes in, an oval comes out. The singular values are its half-lengths.`,
 [r`Form the smaller of $AA^T$, $A^TA$`,r`Find its eigenvalues, then square roots`,r`Order them largest first`,r`$\Sigma$ has the same shape as $A$`],
 ["Eigenvalues","Singular values"],[["Exist for","square matrices","every matrix"],["Sign","any, even complex","never negative"],[r`$\begin{bmatrix}-4&0\\0&1\end{bmatrix}$`,r`$-4,\;1$`,r`$4,\;1$`],["Come from",r`$\det(A-\lambda I)=0$`,r`$\sigma=\sqrt{\lambda(A^TA)}$`]],
 r`$A=U\Sigma V^T,\quad\sum\sigma_i^2=\sum a_{ij}^2$`,[r`$\Sigma$ options`,r`check shape, sign, order, square roots`],r`Eigenvalues of $AA^T$ are $\sigma^2$: take the roots.`),
S(r`Left and right directions`,r`Which input axis lands on which output axis?`,
 r`Inputs and outputs come in matched pairs, one stretch factor each.`,
 [r`$v_i$: input axes, eigenvectors of $A^TA$`,r`$u_i$: output axes, eigenvectors of $AA^T$`,r`Pair them: $Av_i=\sigma_iu_i$`,r`Compute the partner; never guess its sign`],
 [r`Left: $u_i$`,r`Right: $v_i$`],[["Eigenvectors of",r`$AA^T$`,r`$A^TA$`],[r`Length ($A$ is $m\times n$)`,r`$m$`,r`$n$`],["Role","output axis","input axis"]],
 r`$v_i=\dfrac{A^Tu_i}{\sigma_i},\quad\sigma_i>0$`,[r`$u_1$ given, $v_1$ wanted`,r`compute $A^Tu_1/\sigma_1$`],r`Flipping the sign of $u_i$ forces flipping $v_i$ too.`),
S(r`Check options in order`,r`Four full decompositions are offered. Which survives?`,
 r`Test the cheapest facts first and stop at the first failure.`,
 [r`$\Sigma$: right shape, non-negative, decreasing`,r`$U$, $V$: unit, orthogonal columns`,r`Pairing: is $Av_1=\sigma_1u_1$?`,r`Stop at the first failure`],
 [r`Option shows $V$`,r`Option shows $V^T$`],[[r`$v_i$ appear as`,"columns","rows"],[r`To use $A=U\Sigma V^T$`,"transpose it","use as written"]],
 r`$U^TU=I,\quad V^TV=I$`,[r`large matrices as options`,r`test $\Sigma$ before multiplying`],r`A column $(1,1)$ has length $\sqrt2$, so divide by it.`),
S(r`Rank and four subspaces`,r`How many real directions does an $m\times n$ matrix keep?`,
 r`Count the non-zero singular values. The vectors then split into four groups.`,
 [r`Count non-zero $\sigma$: that is rank $r$`,r`First $r$ vectors: column and row spaces`,r`Remaining vectors: the two null spaces`,r`Nullity is $n-r$`],
 ["Row space","Column space"],[["Basis",r`$v_1,\dots,v_r$`,r`$u_1,\dots,u_r$`],["Lives in",r`$\mathbb R^n$`,r`$\mathbb R^m$`],["The rest span",r`null space: $v_{r+1},\dots,v_n$`,r`left null space: $u_{r+1},\dots,u_m$`],["Dimension",r`$r$`,r`$r$`]],
 r`$r=\#\{\sigma_i>0\},\quad\text{nullity}=n-r$`,[r`a list of singular values`,r`count the non-zeros for the rank`],r`$u$ vectors have $m$ entries; $v$ vectors have $n$.`),
S(r`What A does to a vector`,r`If $x=2v_1-v_2$ with $\sigma_1=4$, $\sigma_2=3$, what is $Ax$?`,
 r`Each input part is stretched by its own factor and sent to its partner.`,
 [r`Write $x=\sum c_iv_i$`,r`Apply: $Ax=\sum c_i\sigma_iu_i$`,r`Square each $c_i\sigma_i$, then add`,r`Condition number: $\sigma_{\max}/\sigma_{\min}$`],
 [r`Input $x$`,r`Output $Ax$`],[["First part",r`$2v_1$`,r`$8u_1$`],["Second part",r`$-v_2$`,r`$-3u_2$`],["Length squared",r`$5$`,r`$73$`]],
 r`$\lVert Ax\rVert^2=\sum c_i^2\sigma_i^2$`,[r`$x$ written with the $v_i$`,r`stretch each part by $\sigma_i$`],r`Do not add the parts first and square afterwards.`)
]);

board("pca",[
S(r`Step 1: centre the data`,r`Points $(1,2),(3,3),(5,7)$: what do you do first?`,
 r`Move the cloud so its average sits at zero. Its shape does not change.`,
 [r`Average the samples to get $\mu$`,r`Subtract $\mu$ from every point`,r`Centred points must add to zero`,r`The spread stays exactly the same`],
 ["Raw","Centred"],[["Point 1",r`$(1,2)$`,r`$(-2,-2)$`],["Point 2",r`$(3,3)$`,r`$(0,-1)$`],["Point 3",r`$(5,7)$`,r`$(2,3)$`],["Mean",r`$(3,4)$`,r`$(0,0)$`]],
 r`$\mu=\tfrac1n\sum_i x_i$`,[r`a data matrix`,r`are samples rows or columns?`],r`Average over the samples, not over the features.`),
S(r`Step 2: covariance matrix`,r`How do two features spread, alone and together?`,
 r`The table records each feature's spread and how the two move together.`,
 [r`Diagonal: average of squared centred entries`,r`Off-diagonal: average of centred products`,r`This site divides by $n$`,r`Total variance equals the trace`],
 ["Diagonal","Off-diagonal"],[["Means","variance of one feature","how two move together"],["Sign","never negative","any sign"],["Three-point example",r`$\tfrac83,\;\tfrac{14}3$`,r`$\tfrac{10}3$`]],
 r`$C=\tfrac1n\sum_i(x_i-\mu)(x_i-\mu)^T$`,[r`options for $C$`,r`symmetric, with non-negative diagonal`],r`Shifting every point by the same vector leaves $C$ unchanged.`),
S(r`Step 3: eigenvalues are variances`,r`Which direction of $C=\begin{bmatrix}5&-2\\-2&5\end{bmatrix}$ has most spread?`,
 r`The top eigenvector is the best direction; its eigenvalue is the spread kept.`,
 [r`Variance along unit $w$ is $w^TCw$`,r`It is largest on the top eigenvector`,r`Equal diagonal $a$: eigenvalues $a\pm b$`,r`Share kept: $\lambda_1$ over the trace`],
 [r`$(1,-1)/\sqrt2$`,r`$(1,1)/\sqrt2$`],[["Variance",r`$7$`,r`$3$`],["Role","first component","second component"],["Share",r`$70\%$`,r`$30\%$`]],
 r`$Cw=\lambda w,\quad\lVert w\rVert=1$`,[r`$\begin{bmatrix}a&b\\b&a\end{bmatrix}$`,r`pick the larger of $a\pm b$ first`],r`When $b<0$ the top direction is $(1,-1)$.`),
S(r`Points on one line`,r`What if $(1,1),(2,3),(3,5)$ all lie on a line?`,
 r`There is only one direction to keep, so nothing is lost.`,
 [r`Check: all differences multiples of one vector?`,r`Make that vector unit length: it is $w$`,r`Every other eigenvalue is $0$`,r`Projections are the original points`],
 ["On one line","Spread in two directions"],[[r`$\lambda_2$ (2 features)`,r`$0$`,r`$>0$`],["Error with one component",r`$0$`,r`$>0$`],["Projections","all equal the data","some differ from the data"]],
 r`$w=\dfrac{x_2-x_1}{\lVert x_2-x_1\rVert}$`,[r`a few tidy data points`,r`test for a straight line first`],r`$\pm w$ are both correct, but $w$ must have length 1.`),
S(r`Projection and error`,r`With $\mu=(2,2)$, $w=(1,1)/\sqrt2$, where does $(4,2)$ go?`,
 r`Keep one number per point, then walk that far from the mean along $w$.`,
 [r`Score: $z=w^T(x-\mu)$`,r`Rebuild: $\tilde x=\mu+zw$`,r`Error: squared distance $\lVert x-\tilde x\rVert^2$`,r`Average error equals the dropped eigenvalues' sum`],
 [r`Score $z$`,r`Projection $\tilde x$`],[["Kind","one number","a vector"],[r`For $(4,2)$`,r`$\sqrt2$`,r`$(3,3)$`]],
 r`$\tilde x=\mu+\big(w^T(x-\mu)\big)w$`,[r`“the projection of the data”`,r`add the mean back`],r`The option that forgets $\mu$ is the bait.`),
S(r`Many features, few points`,r`3 photos with 10,000 pixels: must you build a huge matrix?`,
 r`Solve the small problem about the samples, then convert its answer.`,
 [r`Put centred samples in the rows of $A$`,r`Few samples: use the small $AA^T$`,r`Solve $AA^Tu=\lambda u$ with unit $u$`,r`Direction: $v=A^Tu/\sqrt\lambda$`,r`Variance along $v$ is $\lambda/n$`],
 [r`$A^TA$`,r`$AA^T$`],[[r`Size ($n$ samples, $d$ features)`,r`$d\times d$`,r`$n\times n$`],["Non-zero eigenvalues","the same","the same"],["Eigenvector",r`$v$`,r`$u$`]],
 r`$v=\dfrac{A^Tu}{\sqrt\lambda}$`,[r`4 points with 50 features`,r`at most 3 non-zero variances`],r`Divide by $\sqrt\lambda$, not by $\lambda$.`)
]);

board("optimization",[
S(r`The derivative toolbox`,r`How fast does $f=x^2+3xy$ change?`,
 r`Change one variable at a time and hold the others still.`,
 [r`Differentiate with respect to one variable`,r`Freeze all the other variables`,r`Stack the results: that is $\nabla f$`,r`Increasing outer function: minimise the inside`],
 [r`$\partial f/\partial x$`,r`$\partial f/\partial y$`],[["Frozen",r`$y$`,r`$x$`],["Result",r`$2x+3y$`,r`$3x$`]],
 r`$\nabla f=\Big(\dfrac{\partial f}{\partial x},\dfrac{\partial f}{\partial y}\Big)$`,[r`minimise $e^{g(x)}$`,r`minimise $g(x)$ instead`],r`$(e^{3x})'=3e^{3x}$: keep the inner factor.`),
S(r`Taylor: copy it nearby`,r`Given $f(2)=3$, $f'(2)=4$, $f''(2)=-2$, estimate $f(2.1)$.`,
 r`Start at the known value, then correct for slope and bending.`,
 [r`Step $d$: target minus known point`,r`Take the value, add slope times $d$`,r`Add half the curvature times $d^2$`,r`Several variables: use $\nabla f$ and $H$`],
 ["First order","Second order"],[["Terms",r`$f+f'd$`,r`$f+f'd+\tfrac12f''d^2$`],[r`$f(2.1)$`,r`$3.4$`,r`$3.39$`]],
 r`$f(a+d)\approx f(a)+f'(a)d+\tfrac12f''(a)d^2$`,[r`a Taylor polynomial`,r`derivative $=k!\times$ coefficient`],r`$T(x)=2+x+5x^2$ gives $f''(0)=10$, not $5$.`),
S(r`Flat ground: what kind?`,r`$\nabla f=0$. Valley, hill or saddle?`,
 r`The Hessian says how the ground bends in every direction.`,
 [r`Solve $\nabla f=0$`,r`Build the Hessian $H$`,r`Read whether $H$ is definite`,r`Semidefinite: this test says nothing`],
 [r`$H$ definite`,r`$H$ indefinite`],[["Eigenvalue signs","all the same","mixed"],["Stationary point","minimum or maximum","saddle"]],
 r`$H\succ0:\min,\;\;H\prec0:\max,\;\;\text{mixed}:\text{saddle}$`,[r`a zero gradient`,r`check the Hessian next`],r`$x^3$ is flat at $0$ with no minimum.`),
S(r`Word problems and closest points`,r`Which point on $y=x+2$ is closest to $(2,0)$?`,
 r`Turn the sentence into one function of one variable.`,
 [r`Write the goal to minimise`,r`Write the rule linking the variables`,r`Substitute: one variable, note its range`,r`Differentiate, solve, check the ends`,r`Answer exactly what was asked`],
 [r`Distance $\sqrt D$`,r`Squared distance $D$`],[[r`Along $y=x+2$`,r`$\sqrt{2x^2+8}$`,r`$2x^2+8$`],["Best point",r`$(0,2)$`,r`$(0,2)$`],["Least value",r`$2\sqrt2$`,r`$8$`]],
 r`$D=(x-a)^2+(y-b)^2$`,[r`“closest point”`,r`minimise the squared distance`],r`Keep the allowed range of the variable.`),
S(r`Gradient descent by table`,r`For $f=x^2+y^2-2x$ from $(3,2)$ with $\eta=0.25$, where next?`,
 r`Walk downhill: step against the gradient, then look again.`,
 [r`Find the gradient at the old point`,r`Multiply it by the step size $\eta_t$`,r`Subtract that from the old point`,r`Update all coordinates together`],
 ["Step 1","Step 2"],[["Old point",r`$(3,2)$`,r`$(2,1)$`],["Gradient",r`$(4,4)$`,r`$(2,2)$`],["New point",r`$(2,1)$`,r`$(1.5,0.5)$`]],
 r`$x_{t+1}=x_t-\eta_t\nabla f(x_t)$`,[r`$\eta_t=1/(t+1)$`,r`does $t$ start at 0 or 1?`],r`Never mix old and new coordinates in one step.`),
S(r`Step size and valley shape`,r`On $f=ax^2$ with $a>0$, when does a bigger step fail?`,
 r`Each step multiplies the distance by one factor. Its size decides everything.`,
 [r`Each step: $x\to(1-2a\eta)\,x$`,r`Factor size below 1: it arrives`,r`Factor $0$: arrives in one step`,r`So it converges when $0<\eta<1/a$`],
 ["Convex","Non-convex"],[["Shape","one bowl","can have several valleys"],["A local minimum","is also global","may not be global"],["Small-step descent","heads to the best value","can stop in a nearby valley"]],
 r`$r=1-2a\eta,\quad\lvert r\rvert<1$`,[r`a graph with several valleys`,r`tiny steps end in the nearby one`],r`$r=-1$ bounces forever; $r<-1$ runs away.`)
]);
})();
