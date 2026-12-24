/* Cheat sheet for Stats 1 End term, written by hand; emit leaves it alone. A formula card: {id, concept: [toc.js ids], tone: 1-5, title,
 * spot: [..], formula (\htmlClass{nh-i1}{..}), parts: [[symbol, meaning, tone]], tiny: {ask, answer}, trick, trap,
 * drill: [question ids, never from the newest day's papers]}. */
(function () {
  var A = window.APP, R = String.raw;
  A.cheat = A.cheat || {};

  A.cheat["s1-scales"] = {
    lookup: [
      [R`"measured on a ... scale"`, R`Ask in turn: order? equal gaps? true zero?`, "", "s1sc-levels"],
      [R`"qualitative variable"`, R`Is the value a label, or an amount you can do arithmetic on?`, "", "s1sc-types"],
      [R`"time-series" / "cross-sectional"`, R`One thing over many times, or many things at one time.`, "", "s1sc-time"]
    ],
    cards: [
      {
        id: "s1sc-levels", concept: ["scales-of-measurement-and-types-of-data"], tone: 1, title: "Name the scale of measurement",
        spot: [R`A variable is given and you must say nominal, ordinal, interval or ratio`, R`A match-the-columns table of datasets and categories`],
        formula: R`\begin{gathered}\htmlClass{nh-i1}{\text{Nominal}}\to\htmlClass{nh-i2}{\text{Ordinal}}\\ \to\htmlClass{nh-i3}{\text{Interval}}\to\htmlClass{nh-i4}{\text{Ratio}}\end{gathered}`,
        parts: [[R`Nominal`, "Names only, no order: blood group, ID number.", 1], [R`Ordinal`, "Ordered, but the gaps have no fixed size: rating poor, fair, good.", 2], [R`Interval`, "Equal gaps, zero is only a chosen point: temperature in Celsius, calendar year.", 3], [R`Ratio`, "Equal gaps and a true zero meaning none: height, weight, income.", 4]],
        tiny: { ask: R`Give the scale of: T-shirt size (S, M, L), jersey number, room temperature in Celsius, mass of a bag in kg.`, answer: R`In order: ordinal, nominal, interval, ratio.` },
        trick: R`Test with "twice as much". If "twice" makes sense (twice as heavy), the scale is ratio. $40$ degrees Celsius is not twice as hot as $20$.`,
        trap: R`Calling height or income "interval". Both have a true zero, so they are ratio. A number used only as a label is nominal.`,
        drill: ["6406531861323", "6406532136033"]
      },
      {
        id: "s1sc-types", concept: ["scales-of-measurement-and-types-of-data"], tone: 3, title: "Qualitative or quantitative",
        spot: [R`The statement says a variable is qualitative (categorical) or quantitative (numerical)`, R`Words like discrete or continuous`],
        formula: R`\begin{gathered}\text{Data}=\htmlClass{nh-i1}{\text{Categorical}}\ \text{or}\ \text{Numerical}\\ \text{Numerical}=\htmlClass{nh-i2}{\text{Discrete}}\ \text{or}\ \htmlClass{nh-i3}{\text{Continuous}}\end{gathered}`,
        parts: [[R`Categorical`, "A group label (qualitative): brand, city. Nominal or ordinal.", 1], [R`Discrete`, "Counted values with gaps: number of calls.", 2], [R`Continuous`, "Measured, any value in a range: time, height.", 3]],
        tiny: { ask: R`Classify: number of siblings, time to run 100 m, PIN code, blood group.`, answer: R`Discrete, continuous, categorical, categorical.` },
        trick: R`Ask whether an average of the values means anything. If not, treat the variable as categorical.`,
        trap: R`Digits do not make a variable numerical: roll numbers and PIN codes are labels.`,
        drill: ["6406531861323", "6406532136033"]
      },
      {
        id: "s1sc-time", concept: ["scales-of-measurement-and-types-of-data"], tone: 5, title: "Time series, cross-section, unstructured",
        spot: [R`Readings "each hour" or "each day"`, R`Many households, firms or regions in one year`],
        formula: R`\begin{gathered}\htmlClass{nh-i1}{\text{Time series}}:\ \text{one unit, many times}\\ \htmlClass{nh-i2}{\text{Cross-section}}:\ \text{many units, one time}\end{gathered}`,
        parts: [[R`Time series`, "The same quantity recorded over successive times; the order matters.", 1], [R`Cross-section`, "Many individuals, firms or regions observed at one point in time.", 2]],
        tiny: { ask: R`Classify: one shop's sales for each of 30 days; the sales of 30 shops on 1 March; a folder of voice notes.`, answer: R`Time series; cross-sectional; unstructured (no rows and columns of variables).` },
        trick: R`Look at what changes from row to row: the date means time series, the individual means cross-section.`,
        trap: R`A daily average of temperature over a week is still time series: each day is one time point.`,
        drill: ["6406531861323", "6406532136033"]
      }
    ]
  };

  A.cheat["s1-descriptive"] = {
    lookup: [
      [R`"added to all observations" / "transformed dataset"`, R`Apply the same change to the old centre; adding does not move the spread.`, "", "s1ds-change"],
      [R`"percentile" / "quartile"`, R`Sort first, then use the position $np$.`, "", "s1ds-percentile"],
      [R`"considers both departments together"`, R`Weight each average by its group size.`, "", "s1ds-centre"]
    ],
    cards: [
      {
        id: "s1ds-change", concept: ["effect-of-changing-every-value", "variance-standard-deviation-and-quartiles"], tone: 2, title: "Change every value by the same rule",
        spot: [R`Every observation is shifted or multiplied`, R`You know the old mean, median or spread and need the new one`],
        formula: R`\begin{gathered}y_i=\htmlClass{nh-i1}{a}\,x_i+\htmlClass{nh-i2}{b}\\ \bar y=a\bar x+b,\quad \text{median}_y=a\,\text{median}_x+b\\ s_y=|a|\,s_x,\quad s_y^2=a^2 s_x^2\end{gathered}`,
        parts: [[R`$a$`, "Multiplier: changes both centre and spread.", 1], [R`$b$`, "Shift: changes centre only, never spread.", 2]],
        tiny: { ask: R`Data have mean $12$, median $11$ and standard deviation $3$. Each value becomes $2x-5$. Find the new mean, median, standard deviation and variance.`, answer: R`Mean $2(12)-5=19$, median $2(11)-5=17$, standard deviation $2(3)=6$, variance $36$.` },
        trick: R`Do not rebuild the list. Change the one summary you were asked for. The mode moves like the mean.`,
        trap: R`Adding $b$ to the standard deviation or variance. Also, for negative $a$ the standard deviation uses $|a|$, and percentile ranks flip.`,
        drill: ["6406531861326", "6406531861321"]
      },
      {
        id: "s1ds-percentile", concept: ["variance-standard-deviation-and-quartiles"], tone: 4, title: "Percentiles, quartiles and spread",
        spot: [R`The words percentile, quartile or interquartile range`, R`Variance or standard deviation of a short list`],
        formula: R`\begin{gathered}\text{position}=\htmlClass{nh-i1}{n}\,\htmlClass{nh-i2}{p},\quad \htmlClass{nh-i3}{\text{IQR}}=Q_3-Q_1\\ \htmlClass{nh-i4}{s^2}=\frac{\sum (x_i-\bar x)^2}{n-1}\end{gathered}`,
        parts: [[R`$n$`, "Number of values, after sorting in increasing order.", 1], [R`$p$`, "Percentile as a fraction: 0.25 for $Q_1$, 0.5 for the median, 0.75 for $Q_3$.", 2], [R`IQR`, "Spread of the middle half.", 3], [R`$s^2$`, "Sample variance. A population variance divides by the number of values instead.", 4]],
        tiny: { ask: R`Find $Q_1$, $Q_3$ and the IQR of $8,2,11,5,14,3,9,6$.`, answer: R`Sorted: $2,3,5,6,8,9,11,14$. $np=2$ gives $Q_1=(3+5)/2=4$; $np=6$ gives $Q_3=(9+11)/2=10$. IQR $=6$.` },
        trick: R`Course rule: if $np$ is not a whole number, round it up and take that value. If it is whole, average that value and the next one.`,
        trap: R`Reading the position from the unsorted list. Software that interpolates can give a different percentile from the course rule.`,
        drill: ["6406531861321"]
      },
      {
        id: "s1ds-centre", concept: ["mean-median-and-mode"], tone: 1, title: "Mean, combined mean, median, mode",
        spot: [R`Two groups with their own averages are merged`, R`A value is added and the middle is asked again`],
        formula: R`\bar x=\frac{\htmlClass{nh-i1}{n_1}\htmlClass{nh-i2}{\bar x_1}+\htmlClass{nh-i1}{n_2}\htmlClass{nh-i2}{\bar x_2}}{n_1+n_2}`,
        parts: [[R`$n_1,n_2$`, "Sizes of the two groups.", 1], [R`$\bar x_1,\bar x_2$`, "Mean of each group.", 2]],
        tiny: { ask: R`$4$ students average $70$ and $6$ students average $80$. What is the average of all $10$?`, answer: R`$(4\times 70+6\times 80)/10=760/10=76$.` },
        trick: R`Median: sort. For odd $n$ take position $(n+1)/2$; for even $n$ average positions $n/2$ and $n/2+1$. The mode is the most frequent value.`,
        trap: R`Taking the plain average of the two averages when the group sizes differ.`,
        drill: ["6406532136040", "6406531851904"]
      }
    ]
  };

  A.cheat["s1-graphs"] = {
    lookup: [
      [R`"stem-and-leaf plot"`, R`Read the key, then count the leaves.`, "", "s1gr-stem"],
      [R`"relative frequency"`, R`Frequency divided by total.`, "", "s1gr-freq"],
      [R`"is shown in Figure"`, R`Read each bar, add them for the total, then divide.`, "", "s1gr-charts"]
    ],
    cards: [
      {
        id: "s1gr-freq", concept: ["frequency-and-relative-frequency-tables"], tone: 3, title: "Fill a frequency table",
        spot: [R`A table with unknown letters in the frequency columns`, R`At least one row shows both the count and the relative frequency`],
        formula: R`\htmlClass{nh-i1}{r_i}=\frac{\htmlClass{nh-i2}{f_i}}{\htmlClass{nh-i3}{n}},\qquad \sum r_i=1`,
        parts: [[R`$r_i$`, "Relative frequency of a category.", 1], [R`$f_i$`, "Its count.", 2], [R`$n$`, "Total count, the sum of all frequencies.", 3]],
        tiny: { ask: R`Row A has count $6$ and relative frequency $0.2$. Row B has count $9$. Row C is the only other row. Find the rest.`, answer: R`$n=6/0.2=30$. B is $9/30=0.3$. C has count $30-6-9=15$ and relative frequency $0.5$.` },
        trick: R`Get $n=f/r$ from any full row first. Everything else follows.`,
        trap: R`Dividing by the sum of only the visible counts while some counts are still unknown.`,
        drill: ["6406531851906", "6406531851907"]
      },
      {
        id: "s1gr-stem", concept: ["stem-and-leaf-plots"], tone: 2, title: "Read a stem-and-leaf plot",
        spot: [R`Two columns headed Stem and Leaf`, R`A key such as "4 | 1 represents 41"`],
        formula: R`\text{value}=10\times\htmlClass{nh-i1}{\text{stem}}+\htmlClass{nh-i2}{\text{leaf}}`,
        parts: [[R`stem`, "Leading digit or digits (for a tens-and-units key).", 1], [R`leaf`, "Last digit; each leaf is one observation.", 2]],
        tiny: { ask: R`Key: 1 | 2 means 12. Rows: 1 | 2 5; 2 | 0 4 4; 3 | 7. Find the median and the proportion that are at least $20$.`, answer: R`Values $12,15,20,24,24,37$. Median $(20+24)/2=22$. Proportion $4/6=2/3$.` },
        trick: R`Leaves are already in order, so count along them to reach the middle position.`,
        trap: R`Counting stems instead of leaves, or missing a repeated leaf. Check the key: the formula above is for a tens-and-units key only.`,
        drill: ["6406531851903", "6406531851904"]
      },
      {
        id: "s1gr-charts", concept: ["reading-charts-and-plots"], tone: 5, title: "Read a bar or pie chart",
        spot: [R`A figure with category names and heights or slices`, R`A proportion, percentage or slice angle is asked`],
        formula: R`\htmlClass{nh-i1}{r}=\frac{\htmlClass{nh-i2}{\text{bar height}}}{\text{sum of all heights}},\quad \htmlClass{nh-i3}{\theta}=360^\circ r`,
        parts: [[R`$r$`, "Relative frequency of the category.", 1], [R`bar height`, "Count shown for that category, when the axis shows counts.", 2], [R`$\theta$`, "Angle of that category's pie slice.", 3]],
        tiny: { ask: R`Bars show $5$, $15$ and $20$. Find the relative frequency and pie angle of the middle category.`, answer: R`Total $40$, so $r=15/40=0.375$ and the angle is $135^\circ$.` },
        trick: R`Percentage is $100r$. Write down every bar once, then add.`,
        trap: R`Dividing by the number of bars, or by the top of the axis, instead of the total count.`,
        drill: ["6406532136039"]
      }
    ]
  };

  A.cheat["s1-association"] = {
    lookup: [
      [R`"correlation coefficient"`, R`Make deviation columns, then divide the product sum by the root of the two square sums.`, "", "s1as-r"],
      [R`"strong" / "weak" / "positive"`, R`Sign gives direction, size of $r$ gives strength.`, "", "s1as-read"],
      [R`"covariance"`, R`Average product of deviations; its size depends on units.`, "", "s1as-cov"]
    ],
    cards: [
      {
        id: "s1as-r", concept: ["correlation-and-covariance"], tone: 4, title: "Compute r from a small table",
        spot: [R`A table of pairs, four or five rows`, R`A value of $r$ appears in the statements`],
        formula: R`r=\frac{\sum \htmlClass{nh-i1}{d_x}\htmlClass{nh-i2}{d_y}}{\sqrt{\sum d_x^2\ \sum d_y^2}}`,
        parts: [[R`$d_x$`, "Each $x$ minus the mean of $x$.", 1], [R`$d_y$`, "Each $y$ minus the mean of $y$.", 2]],
        tiny: { ask: R`Find $r$ for the pairs $(1,2),(2,4),(3,9)$.`, answer: R`Means $2$ and $5$. $d_x=-1,0,1$; $d_y=-3,-1,4$. Sum of products $7$, square sums $2$ and $26$. $r=7/\sqrt{52}\approx 0.97$.` },
        trick: R`The $n-1$ cancels, so never work out the two standard deviations. Check $\sum d_x=0$ and $\sum d_y=0$.`,
        trap: R`Forgetting the square root, or losing the sign of a deviation. $r$ must lie in $[-1,1]$.`,
        drill: ["6406531861322", "6406532136037"]
      },
      {
        id: "s1as-read", concept: ["correlation-and-covariance"], tone: 1, title: "Read sign and strength",
        spot: [R`Statements such as "strong positive correlation"`, R`"Those who study less score higher"`],
        formula: R`-1\le \htmlClass{nh-i1}{r}\le 1`,
        parts: [[R`$r$`, "Strength and direction of the linear association only.", 1]],
        tiny: { ask: R`Take $x=-2,-1,0,1,2$ and $y=x^2$. What is $r$?`, answer: R`The sum of products of deviations is $0$, so $r=0$, although $y$ is fixed completely by $x$.` },
        trick: R`Before computing, see whether $y$ mostly rises as $x$ rises. That fixes the sign and rules out wrong statements.`,
        trap: R`Reading $r=0$ as "no relation" (it means no linear relation), or reading a large $r$ as proof that one causes the other.`,
        drill: ["6406531861322", "6406532136037"]
      },
      {
        id: "s1as-cov", concept: ["correlation-and-covariance"], tone: 2, title: "Covariance, and changing units",
        spot: [R`Covariance is asked, or used on the way to $r$`, R`Variables are rescaled or shifted`],
        formula: R`\begin{gathered}\htmlClass{nh-i1}{s_{xy}}=\frac{\sum d_x d_y}{n-1},\quad r=\frac{s_{xy}}{\htmlClass{nh-i2}{s_x s_y}}\\ \operatorname{cov}(\htmlClass{nh-i3}{a}x+b,\ \htmlClass{nh-i4}{c}y+d)=ac\,\operatorname{cov}(x,y)\end{gathered}`,
        parts: [[R`$s_{xy}$`, "Sample covariance. A population covariance divides by the number of pairs instead.", 1], [R`$s_x s_y$`, "Product of the standard deviations, using the same divisor.", 2], [R`$a$`, "Multiplier of $x$.", 3], [R`$c$`, "Multiplier of $y$.", 4]],
        tiny: { ask: R`Covariance is $12$ and $r=0.6$. New variables are $2x+1$ and $-3y+4$. Find the new covariance and $r$.`, answer: R`Covariance $2\times(-3)\times 12=-72$. Only the sign of $ac$ touches $r$, so $r=-0.6$.` },
        trick: R`Shifts never change covariance or $r$. For nonzero $a$ and $c$, $r$ changes only its sign, when $ac<0$.`,
        trap: R`Judging strength from the size of the covariance. It depends on the units; $r$ does not.`,
        drill: ["6406531861322", "6406532136037"]
      }
    ]
  };

  A.cheat["s1-counting"] = {
    lookup: [
      [R`"handshake" / "selected" / "team"`, R`Order does not matter: use combinations.`, "", "s1ct-comb"],
      [R`"arrange in a line"`, R`Order matters: use factorials.`, "", "s1ct-perm"],
      [R`"how many ... digit numbers"`, R`Count the choices for each place and multiply.`, "", "s1ct-rule"]
    ],
    cards: [
      {
        id: "s1ct-comb", concept: ["combinations"], tone: 2, title: "Choose a group (order ignored)",
        spot: [R`Teams, committees, handshakes, balls picked together`, R`Swapping two chosen items gives the same result`],
        formula: R`\binom{\htmlClass{nh-i1}{n}}{\htmlClass{nh-i2}{r}}=\frac{n!}{r!\,(n-r)!},\qquad \binom{n}{2}=\frac{n(n-1)}{2}`,
        parts: [[R`$n$`, "Items you can choose from, all different.", 1], [R`$r$`, "Items chosen, from 0 to $n$.", 2]],
        tiny: { ask: R`From $5$ boys and $4$ girls, how many teams have $2$ boys and $1$ girl?`, answer: R`$\binom{5}{2}\binom{4}{1}=10\times 4=40$.` },
        trick: R`Separate choices made together ("and") multiply. Separate kinds of pair that cannot mix, counted as one total ("or"), add.`,
        trap: R`Taking all people as one group when only pairs within the same group are allowed.`,
        drill: ["6406531861324", "6406531851909", "6406531851910", "6406531861320"]
      },
      {
        id: "s1ct-perm", concept: ["permutations"], tone: 4, title: "Arrange in order",
        spot: [R`Arrangements, rankings, seating in a row`, R`An equation linking two factorials`],
        formula: R`{}^{\htmlClass{nh-i1}{n}}P_{\htmlClass{nh-i2}{r}}=\frac{n!}{(n-r)!},\qquad {}^{n}P_{n}=n!`,
        parts: [[R`$n$`, "Distinct objects available.", 1], [R`$r$`, "Ordered places to fill, no object used twice.", 2]],
        tiny: { ask: R`If $\dfrac{n!}{(n-2)!}=42$, find $n$.`, answer: R`$n(n-1)=42=7\times 6$, so $n=7$.` },
        trick: R`Cancel factorials first: $\dfrac{(m+k)!}{m!}$ is just the product of the $k$ numbers above $m$.`,
        trap: R`Keeping a negative root for a count. With repeated letters, $n!$ must be divided by the factorial of each repeat count.`,
        drill: ["6406531851908"]
      },
      {
        id: "s1ct-rule", concept: ["counting-principles"], tone: 5, title: "Multiply places, add cases, or subtract",
        spot: [R`Numbers, codes or passwords with a restriction`, R`"Does not contain" or "at least one"`],
        formula: R`\begin{gathered}N=\htmlClass{nh-i1}{m_1}\times m_2\times\cdots\times m_k\\ \#(\text{at least one})=\htmlClass{nh-i2}{\text{all}}-\htmlClass{nh-i3}{\text{none}}\end{gathered}`,
        parts: [[R`$m_i$`, "Choices for place $i$, the same number whatever was picked before.", 1], [R`all`, "Every outcome with no restriction.", 2], [R`none`, "Outcomes with no forbidden item at all.", 3]],
        tiny: { ask: R`How many $4$-digit PINs (leading $0$ allowed) contain at least one $0$?`, answer: R`$10^4-9^4=10000-6561=3439$.` },
        trick: R`Fill the most restricted place first, for example the first digit of a number.`,
        trap: R`Allowing $0$ as the first digit of a number. In a PIN or code it usually is allowed, so read which it is.`,
        drill: ["6406532136041"]
      }
    ]
  };

  A.cheat["s1-probability"] = {
    lookup: [
      [R`"at random without replacement"`, R`Count favourable selections over all selections.`, "", "s1pr-draw"],
      [R`"mutually exclusive" / "independent"`, R`Test the intersection: zero, or the product.`, "", "s1pr-indep"],
      [R`"probability of choosing Bag A"`, R`Add the probability over each route.`, "", "s1pr-bayes"],
      [R`"Foundation or Diploma"`, R`Union formula, or add overlapping totals and remove the whole.`, "", "s1pr-union"]
    ],
    cards: [
      {
        id: "s1pr-draw", concept: ["events-and-their-probabilities"], tone: 1, title: "Equally likely selections",
        spot: [R`Pens, balls or people picked at random without replacement`, R`Every selection is equally likely`],
        formula: R`P(E)=\frac{\htmlClass{nh-i1}{\text{favourable selections}}}{\htmlClass{nh-i2}{\text{all selections}}}`,
        parts: [[R`favourable`, "Selections that satisfy the event.", 1], [R`all`, "Every possible selection of the same size.", 2]],
        tiny: { ask: R`A bag has $5$ white and $3$ black balls; draw $2$. Find $P(\text{both black})$ and $P(\text{at least one black})$.`, answer: R`$\binom{3}{2}/\binom{8}{2}=3/28$. At least one black is $1-\binom{5}{2}/28=9/14$.` },
        trick: R`For "at least one", work out "none" and subtract from $1$.`,
        trap: R`Using the same fraction for both draws. Without replacement the second draw has one item fewer.`,
        drill: ["6406531851909", "6406531851910"]
      },
      {
        id: "s1pr-cond", concept: ["events-and-their-probabilities"], tone: 3, title: "Conditional probability",
        spot: [R`The words "given that"`, R`A bar, as in $P(A\mid B)$`],
        formula: R`P(\htmlClass{nh-i1}{A}\mid \htmlClass{nh-i2}{B})=\frac{P(A\cap B)}{P(B)},\quad P(B)>0`,
        parts: [[R`$A$`, "The event you want.", 1], [R`$B$`, "What is already known; it becomes the whole sample space.", 2]],
        tiny: { ask: R`A fair die is rolled. Find $P(\text{even}\mid \text{more than }3)$.`, answer: R`The die shows $4,5$ or $6$; two of these are even, so $2/3$.` },
        trick: R`List the outcomes inside $B$ and count how many of them are also in $A$, each with its own probability.`,
        trap: R`Dividing by $P(A)$, or forgetting to cut the numerator down to $A\cap B$.`,
        drill: ["6406531861316", "6406531851898"]
      },
      {
        id: "s1pr-indep", concept: ["events-and-their-probabilities"], tone: 4, title: "Exclusive versus independent",
        spot: [R`Statements about two events being exclusive or independent`, R`"These two violations are independent"`],
        formula: R`\begin{gathered}\htmlClass{nh-i1}{\text{exclusive}}:\ P(A\cap B)=0\\ \htmlClass{nh-i2}{\text{independent}}:\ P(A\cap B)=P(A)P(B)\end{gathered}`,
        parts: [[R`exclusive`, "They cannot both happen.", 1], [R`independent`, "One happening does not change the chance of the other.", 2]],
        tiny: { ask: R`Fair die, $A$: even, $B$: at most $2$. Exclusive? Independent?`, answer: R`$A\cap B=\{2\}$, so not exclusive. $1/6=\tfrac12\times\tfrac13$, so independent.` },
        trick: R`For independent events, $P(\text{at least one})=1-(1-P(A))(1-P(B))$.`,
        trap: R`Treating the two words as the same. Exclusive events that both have positive probability are never independent.`,
        drill: ["6406531851910", "6406532136034"]
      },
      {
        id: "s1pr-bayes", concept: ["total-probability-and-bayes-theorem"], tone: 2, title: "Total probability, then Bayes",
        spot: [R`First a source is chosen (bag, machine, group), then a result is seen`, R`Asked for the result, or for the source given the result`],
        formula: R`\begin{gathered}P(A)=\sum_i \htmlClass{nh-i1}{P(B_i)}\,\htmlClass{nh-i2}{P(A\mid B_i)}\\ P(B_k\mid A)=\frac{P(B_k)P(A\mid B_k)}{P(A)}\end{gathered}`,
        parts: [[R`$P(B_i)$`, "Chance of each source. The sources do not overlap and cover everything.", 1], [R`$P(A\mid B_i)$`, "Chance of the result from that source.", 2]],
        tiny: { ask: R`M1 makes $60\%$ of parts, $2\%$ of them faulty. M2 makes $40\%$, $5\%$ faulty. A part is faulty. Find the chance it came from M2.`, answer: R`$P(\text{faulty})=0.012+0.020=0.032$. So $P(\text{M2}\mid\text{faulty})=0.020/0.032=0.625$.` },
        trick: R`Draw two levels of branches. Multiply along a branch, add the branches that end in the result.`,
        trap: R`Averaging the source results without weights, or answering $P(A\mid B)$ when $P(B\mid A)$ was asked. Bayes needs $P(A)>0$.`,
        drill: ["6406531861325"]
      },
      {
        id: "s1pr-union", concept: ["events-and-their-probabilities"], tone: 5, title: "Or, and, not",
        spot: [R`"Foundation or Diploma", "either ... or"`, R`Probabilities of unions given, one part asked`],
        formula: R`P(A\cup B)=P(A)+P(B)-\htmlClass{nh-i1}{P(A\cap B)},\quad P(\htmlClass{nh-i2}{A^c})=1-P(A)`,
        parts: [[R`$P(A\cap B)$`, "The overlap, counted twice unless removed.", 1], [R`$A^c$`, "Not $A$.", 2]],
        tiny: { ask: R`$P(A)=0.5$, $P(B)=0.4$, $P(A\cup B)=0.7$. Find the overlap and the chance of neither.`, answer: R`Overlap $0.5+0.4-0.7=0.2$; neither $1-0.7=0.3$.` },
        trick: R`If $X,Y,Z$ are exclusive and cover everything, then $P(Y)=P(X\cup Y)+P(Y\cup Z)-1$.`,
        trap: R`Adding probabilities of events that overlap without subtracting the overlap.`,
        drill: ["6406532136042"]
      }
    ]
  };

  A.cheat["s1-distributions"] = {
    lookup: [
      [R`"cumulative distribution function"`, R`A probability at one point is the jump there.`, "", "s1rv-cdf"],
      [R`"uniformly distributed between"`, R`Use mean and variance to get $a,b$; then use lengths.`, "", "s1rv-uniform"],
      [R`"follows a Poisson distribution"`, R`Rescale the rate to the time window first.`, "", "s1rv-poisson"],
      [R`"without replacement" / "independent" trials`, R`Decide the model before writing a formula.`, "", "s1rv-models"],
      [R`"expected value" / "expected number"`, R`Sum of value times probability.`, "", "s1rv-expect"]
    ],
    cards: [
      {
        id: "s1rv-expect", concept: ["expectation-and-variance"], tone: 1, title: "Expectation and variance",
        spot: [R`A table or rule of probabilities and an $E(\cdot)$ to find`, R`True or false statements about variance`],
        formula: R`\begin{gathered}\htmlClass{nh-i1}{E(X)}=\sum x\,P(X=x)\\ \htmlClass{nh-i2}{\operatorname{Var}(X)}=E(X^2)-[E(X)]^2\\ E(aX+b)=aE(X)+b\\ \operatorname{Var}(aX+b)=a^2\operatorname{Var}(X)\end{gathered}`,
        parts: [[R`$E(X)$`, "Long-run average. An unknown probability is found using total 1 as well.", 1], [R`$\operatorname{Var}(X)$`, "Spread about the mean, never negative.", 2]],
        tiny: { ask: R`$X$ is $1,2,5$ with probabilities $0.5,0.3,0.2$. Find $E(X)$, $\operatorname{Var}(X)$ and $\operatorname{Var}(3X+1)$.`, answer: R`$E(X)=2.1$, $E(X^2)=6.7$, $\operatorname{Var}=6.7-4.41=2.29$, and $\operatorname{Var}(3X+1)=9\times 2.29=20.61$.` },
        trick: R`Trying $n$ keys, one of which works, discarding failures: the trial number is equally likely to be $1,\dots,n$, so its mean is $(n+1)/2$.`,
        trap: R`$E(X^2)$ is not $[E(X)]^2$. $\operatorname{Var}(X+Y)=\operatorname{Var}X+\operatorname{Var}Y$ needs zero covariance (independence is enough).`,
        drill: ["6406531861315", "6406531851896", "6406531851901", "6406532136036", "6406532136038", "6406531861319"]
      },
      {
        id: "s1rv-cdf", concept: ["pmf-pdf-and-cdf"], tone: 3, title: "Move between PMF, PDF and CDF",
        spot: [R`A CDF written in pieces`, R`A probability formula in $x$, with "more than" or "at least"`],
        formula: R`\begin{gathered}\htmlClass{nh-i1}{F(x)}=P(X\le x)\\ P(X=x)=F(x)-\htmlClass{nh-i2}{F(x^-)}\\ P(a<X\le b)=F(b)-F(a)\\ \text{density: }P(a<X\le b)=\int_a^b \htmlClass{nh-i3}{f(x)}\,dx\end{gathered}`,
        parts: [[R`$F(x)$`, "Cumulative probability up to and including $x$.", 1], [R`$F(x^-)$`, "Value just before $x$; the difference is the jump.", 2], [R`$f(x)$`, "Density of a continuous variable: non-negative, total area 1.", 3]],
        tiny: { ask: R`$F$ is $0$ below $0$, then $0.2$ from $0$, $0.5$ from $1$, $0.9$ from $2$, $1$ from $3$. Find $P(X=2)$ and $P(X=2\mid X\ge 1)$.`, answer: R`$P(X=2)=0.9-0.5=0.4$. $P(X\ge 1)=1-0.2=0.8$, so the answer is $0.4/0.8=0.5$.` },
        trick: R`For whole-number values: $P(X<k)=F(k-1)$ and $P(X\ge k)=1-F(k-1)$.`,
        trap: R`Using $F(3)$ for $P(X<3)$. Strict and non-strict signs differ for a discrete variable; for a continuous one they do not.`,
        drill: ["6406531861316", "6406531851898", "6406531851900", "6406532136044", "6406532136045"]
      },
      {
        id: "s1rv-models", concept: ["binomial-and-bernoulli", "hypergeometric-and-geometric"], tone: 2, title: "Binomial, hypergeometric or geometric",
        spot: [R`Count of successes in a fixed number of trials or draws`, R`Or the trial on which the first success comes`],
        formula: R`\begin{gathered}\htmlClass{nh-i1}{\text{Bin}}:\ \binom{n}{k}p^k(1-p)^{n-k}\\ \htmlClass{nh-i2}{\text{Hyp}}:\ \binom{K}{k}\binom{N-K}{n-k}\Big/\binom{N}{n}\\ \htmlClass{nh-i3}{\text{Geo}}:\ (1-p)^{k-1}p\end{gathered}`,
        parts: [[R`Binomial`, "$n$ independent trials, same $p$. Mean $np$, variance $np(1-p)$. Bernoulli is $n=1$.", 1], [R`Hypergeometric`, "$n$ drawn without replacement from $N$ items with $K$ successes. Mean $nK/N$.", 2], [R`Geometric`, "Trial number $k=1,2,\\dots$ of the first success. Mean $1/p$.", 3]],
        tiny: { ask: R`$5$ items, $2$ faulty. Find $P(\text{exactly one faulty in 2 picks})$ with and without replacement, and $P(\text{first faulty on pick 3})$ with replacement.`, answer: R`With: $2(0.4)(0.6)=0.48$. Without: $\binom21\binom31/\binom52=0.6$. Third pick: $0.6^2\times 0.4=0.144$.` },
        trick: R`For $Y=X+c$: $P(Y=k)=P(X=k-c)$ and $E(Y)=E(X)+c$. Bernoulli variance $p(1-p)$ is largest at $p=0.5$.`,
        trap: R`Adding two success chances for "at least one". For independent faults use $p=1-(1-p_1)(1-p_2)$ before the binomial.`,
        drill: ["6406531861318", "6406531861319", "6406531851895", "6406532136034", "6406531861320"]
      },
      {
        id: "s1rv-uniform", concept: ["uniform-distribution"], tone: 4, title: "Continuous uniform on [a, b]",
        spot: [R`"Uniformly distributed between $a$ and $b$"`, R`Mean and variance given, ends unknown`],
        formula: R`\begin{gathered}E(X)=\frac{\htmlClass{nh-i1}{a}+\htmlClass{nh-i2}{b}}{2},\quad \operatorname{Var}(X)=\frac{(b-a)^2}{12}\\ P(c<X<d)=\frac{d-c}{b-a}\quad (a\le c\le d\le b)\end{gathered}`,
        parts: [[R`$a$`, "Left end.", 1], [R`$b$`, "Right end. The density is $1/(b-a)$ between them and $0$ outside.", 2]],
        tiny: { ask: R`Uniform with mean $5$ and variance $12$. Find $a$, $b$ and $P(X<2)$.`, answer: R`$b-a=\sqrt{144}=12$, so $a=-1$, $b=11$. $P(X<2)=3/12=0.25$.` },
        trick: R`Width $=\sqrt{12\,\operatorname{Var}}$; the ends are the mean minus and plus half the width.`,
        trap: R`Not cutting the asked interval to $[a,b]$. Only the overlap has probability.`,
        drill: ["6406531861312", "6406531861313", "6406531851893", "6406531851894"]
      },
      {
        id: "s1rv-poisson", concept: ["poisson", "exponential-distribution"], tone: 5, title: "Poisson counts, exponential waits",
        spot: [R`An average rate per hour or day, and a number of arrivals`, R`A waiting time with a given mean`],
        formula: R`\begin{gathered}P(N=k)=\frac{e^{-\htmlClass{nh-i1}{\mu}}\mu^k}{k!},\quad \mu=\htmlClass{nh-i2}{\lambda}\,\htmlClass{nh-i3}{t}\\ \text{wait }T:\ P(T\le t)=1-e^{-\lambda t},\ \ E(T)=\tfrac{1}{\lambda}\end{gathered}`,
        parts: [[R`$\mu$`, "Mean count in the window asked about; also the variance.", 1], [R`$\lambda$`, "Rate per unit of time.", 2], [R`$t$`, "Window length or waiting time, in the same unit.", 3]],
        tiny: { ask: R`Arrivals are Poisson at $6$ per hour. Find $P(\text{none in 20 minutes})$ and $P(\text{next wait is over 20 minutes})$.`, answer: R`$\mu=2$, so $P(N=0)=e^{-2}\approx 0.135$. It is the same event, so the wait probability is also $e^{-2}$.` },
        trick: R`To solve $P(T\le t)=q$ (with $0\le q<1$): $t=-\ln(1-q)/\lambda$, which is mean $\times\ln\dfrac{1}{1-q}$.`,
        trap: R`Keeping the hourly rate for a half-hour window, or putting $\lambda$ equal to the mean wait instead of its reciprocal.`,
        drill: ["6406531861314", "6406531851897", "6406532136046", "6406532136035"]
      },
      {
        id: "s1rv-normal", concept: ["normal-distribution"], tone: 3, title: "Standardise a normal variable",
        spot: [R`$X\sim\text{Normal}(\mu,\sigma^2)$`, R`Values of $P(Z<z)$ are given`],
        formula: R`\htmlClass{nh-i1}{Z}=\frac{X-\htmlClass{nh-i2}{\mu}}{\htmlClass{nh-i3}{\sigma}},\qquad P(Z<-z)=1-P(Z<z)`,
        parts: [[R`$Z$`, "Standard normal, mean 0 and variance 1.", 1], [R`$\mu$`, "Mean, the centre of symmetry.", 2], [R`$\sigma$`, "Standard deviation, the root of the second parameter.", 3]],
        tiny: { ask: R`$X\sim\text{Normal}(50,16)$ and $P(Z<1.5)=0.9332$. Find $P(X<56)$ and $P(X<44)$.`, answer: R`$\sigma=4$. $56$ gives $z=1.5$, so $0.9332$. $44$ gives $z=-1.5$, so $0.0668$.` },
        trick: R`If $P(X<\mu+c)=q$, then $c=z\sigma$ where $P(Z<z)=q$.`,
        trap: R`Dividing by the variance instead of the standard deviation.`,
        drill: ["6406532136047"]
      }
    ]
  };
})();
