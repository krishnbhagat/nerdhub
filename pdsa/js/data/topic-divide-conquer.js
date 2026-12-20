PDSA.topics["divide-conquer"]={"id":"divide-conquer","name":"Divide and Conquer & Recurrences","tagline":"Split a problem, solve the pieces, combine. Then measure the cost with a recurrence.","accent":"#2f6fdf","story":"Imagine counting the books in a huge library. Counting one by one is slow. Instead you give each of two friends half the shelves, they each give you a number, and you add. If each friend does the same with two more friends, the work is shared in a tree. **Divide and conquer** is exactly this: divide the problem, conquer the pieces (recursively), combine the answers. The **recurrence** $T(n)=aT(n/b)+f(n)$ is the bill for the whole tree, and the master rule reads the bill in seconds. Every algorithm in this topic (finding the minimum, counting inversions, Quick Select, closest pair) is one such tree.","mindmap":{"center":"Divide & Conquer","branches":[{"t":"Recurrences","kids":["$T(n)=aT(n/b)+f(n)$","Master rule: $a$ vs $b^d$","Subtract type $T(n-1)+n$"]},{"t":"Counting inversions","kids":["Hand count","Max $n(n-1)/2$","Merge sort $O(n\\log n)$"]},{"t":"Quick Select","kids":["Partition","Average $O(n)$","Worst $O(n^2)$"]},{"t":"Median of Medians","kids":["Blocks of 5","30/70 split","Worst $O(n)$"]},{"t":"Closest pair","kids":["Split by line","Strip","$O(n\\log n)$"]}]},"connect":[["Divide & conquer idea","Recurrence","cost is described by"],["Recurrence","Master rule","solved by"],["Merge sort shape","Inversions","counted during merge"],["Quick Select","Median of Medians","pivot made safe by"],["Master rule","Closest pair","gives $n\\log n$"]],"roadmap":[["Position map and self-check","map"],["Maths and Python refreshers","maths"],["The D&C idea","idea"],["Writing a recurrence","write"],["Recursion trees","tree"],["Master rule","master"],["Counting inversions","inv"],["Quick Select","qs"],["Median of Medians","mom"],["Closest pair","cp"],["One-page comparison","hub"]],"prereqs":[{"id":"maths","title":"Powers, logs and sums for this topic","studying":"The small maths this topic leans on: powers of 2, logarithms and the sum $1+2+\\dots+n$.","why":"Every complexity answer is written with them. If $\\log_2 n$ feels strange, recurrences will too.","plain":"$\\log_2 n$ is how many times you can halve $n$ before reaching 1.","blocks":[{"t":"p","md":"You need three facts and nothing more."},{"t":"co","kind":"def","md":"$\\log_2 n$ is the number of times you can **halve** $n$ until you get to 1. $\\log_2 8=3$ because $8\\to4\\to2\\to1$ is 3 halvings.","title":"Logarithm in one line"},{"t":"table","head":["$n$","2","4","8","16","32","64","128","1024"],"rows":[["$\\log_2 n$","1","2","3","4","5","6","7","10"]]},{"t":"co","kind":"formula","md":"$1+2+3+\\dots+n=\\dfrac{n(n+1)}{2}$ and $1+2+4+\\dots+2^k=2^{k+1}-1$.","title":"Two sums"},{"t":"co","kind":"formula","md":"Growth order, slowest to fastest: $1<\\log n<n<n\\log n<n^2<n^3<2^n$. In a sum keep only the fastest term: $n^2+7n+3$ is $O(n^2)$.","title":"Growth order"},{"t":"co","kind":"tip","md":"The full refresher with practice is on the <a href='#refresh'>Refreshers page</a>. Do the mini-quiz below. If you get all three right, move on."}],"quiz":[{"id":"dc-p1","concept":"Logs","type":"SA","stem":"What is $\\log_2 64$?","num":{"ans":6,"tol":0},"diff":"easy","explain":"$64\\to32\\to16\\to8\\to4\\to2\\to1$ is 6 halvings."},{"id":"dc-p2","concept":"Sums","type":"SA","stem":"Compute $1+2+\\dots+10$.","num":{"ans":55,"tol":0},"diff":"easy","explain":"$10\\cdot11/2=55$."},{"id":"dc-p3","concept":"Growth order","type":"MCQ","stem":"Which is the nearest simple bound for $5n^2+30n+8$?","options":["$O(n)$","$O(n\\log n)$","$O(n^2)$","$O(n^3)$"],"key":[2],"diff":"easy","explain":"Keep the fastest-growing term $5n^2$ and drop the constant.","why":{"A":"Too small.","B":"Too small, $n^2$ outgrows $n\\log n$.","C":"Correct.","D":"Valid but loose."}}]},{"id":"python","title":"Python you need: recursion, slicing, //","studying":"How a recursive function runs, what `L[a:b]` takes and what `//` does.","why":"All the PYQ code (find_min, max_subarray_sum, MoM, mystery) is recursion with slicing or index arithmetic.","plain":"Recursion = a function calling itself on a smaller input until a base case stops it.","blocks":[{"t":"co","kind":"def","md":"`L[a:b]` takes positions $a,\\dots,b-1$. The end is **excluded**. `range(a,b,s)` also stops before `b`. `7 // 2` is `3` (round down).","title":"Three rules"},{"t":"code","code":"def count_down(n):\n    if n == 0:\n        return 0\n    return 1 + count_down(n - 1)\n\nprint(count_down(3))","lex":[["2-3","Base case: stop when `n` reaches 0."],["4","Make a smaller call (`n - 1`) and add 1 to its answer."],["6","Prints 3."]],"title":"Python"},{"t":"trace","head":["Call","Waits to do","Returns"],"rows":[["count_down(3)","1 + ?","1 + 2 = 3"],["count_down(2)","1 + ?","1 + 1 = 2"],["count_down(1)","1 + ?","1 + 0 = 1"],["count_down(0)","base case","0"]],"title":"Call stack","stepper":true,"noteLast":false,"foot":"Calls go down to the base case. Answers come back up, newest call first."},{"t":"co","kind":"tip","md":"More practice: <a href='#refresh'>Refreshers page</a>."}],"quiz":[{"id":"dc-p4","concept":"Slicing","type":"MCQ","stem":"`L = [10, 20, 30, 40, 50, 60]`. What is `L[1:4]`?","options":["[10, 20, 30]","[20, 30, 40]","[20, 30, 40, 50]","[30, 40, 50]"],"key":[1],"diff":"easy","explain":"Positions 1, 2, 3 are 20, 30, 40. Position 4 is excluded.","why":{"A":"Starts at 0.","B":"Correct.","C":"Includes position 4.","D":"Starts at 2."}},{"id":"dc-p5","concept":"Floor division","type":"SA","stem":"What is `(0 + 7) // 2`?","num":{"ans":3,"tol":0},"diff":"easy","explain":"7 / 2 = 3.5 and `//` rounds down to 3."}]}],"sections":[{"id":"map","title":"Where this topic sits: before, after, and a self-check","studying":"The position of Divide and Conquer in the whole course, what you must already know, and what every later topic takes from here.","why":"A first-time student should know why this topic comes first. Recurrences are the language every later cost argument is written in (tree height, heap operations, Dijkstra, Prim).","plain":"This is topic 1 of 5. It teaches you to measure the cost of an algorithm. Everything after it uses that skill.","blocks":[{"t":"p","md":"**Position map.** The five topics are taught in a chain. An arrow means \"the next topic uses this one\"."},{"t":"fig","svg":"<svg viewBox=\"0 0 600 270\" role=\"img\" aria-label=\"topic order\" style=\"max-width:600px\"><defs><marker id=\"fa\" viewBox=\"0 0 10 10\" refX=\"9\" refY=\"5\" markerWidth=\"8\" markerHeight=\"8\" orient=\"auto\"><path d=\"M0 0L10 5L0 10z\" fill=\"#667088\"/></marker></defs><line x1=\"120.0\" y1=\"130.0\" x2=\"162.0\" y2=\"130.0\" stroke=\"#667088\" stroke-width=\"1.8\" marker-end=\"url(#fa)\"/><text x=\"141.0\" y=\"125.0\" text-anchor=\"middle\" font-size=\"10.5\" fill=\"var(--mute)\" font-style=\"italic\">tools</text><line x1=\"295.0\" y1=\"130.0\" x2=\"347.0\" y2=\"130.0\" stroke=\"#667088\" stroke-width=\"1.8\" marker-end=\"url(#fa)\"/><text x=\"321.0\" y=\"125.0\" text-anchor=\"middle\" font-size=\"10.5\" fill=\"var(--mute)\" font-style=\"italic\">height</text><line x1=\"450.0\" y1=\"130.0\" x2=\"497.0\" y2=\"130.0\" stroke=\"#667088\" stroke-width=\"1.8\" marker-end=\"url(#fa)\"/><text x=\"473.5\" y=\"125.0\" text-anchor=\"middle\" font-size=\"10.5\" fill=\"var(--mute)\" font-style=\"italic\">shapes</text><line x1=\"500.0\" y1=\"130.0\" x2=\"298.0\" y2=\"225.0\" stroke=\"#667088\" stroke-width=\"1.8\" marker-end=\"url(#fa)\"/><text x=\"399.0\" y=\"172.5\" text-anchor=\"middle\" font-size=\"10.5\" fill=\"var(--mute)\" font-style=\"italic\">min choice</text><line x1=\"550.0\" y1=\"160.0\" x2=\"470.0\" y2=\"197.0\" stroke=\"#667088\" stroke-width=\"1.8\" marker-end=\"url(#fa)\"/><text x=\"510.0\" y=\"173.5\" text-anchor=\"middle\" font-size=\"10.5\" fill=\"var(--mute)\" font-style=\"italic\">heap in Dijkstra/Prim</text><line x1=\"295.0\" y1=\"225.0\" x2=\"397.0\" y2=\"225.0\" stroke=\"#667088\" stroke-width=\"1.8\" marker-end=\"url(#fa)\"/><text x=\"346.0\" y=\"220.0\" text-anchor=\"middle\" font-size=\"10.5\" fill=\"var(--mute)\" font-style=\"italic\">greedy idea</text><rect x=\"10\" y=\"100\" width=\"110\" height=\"60\" rx=\"9\" fill=\"color-mix(in srgb,#667088 12%,var(--card))\" stroke=\"#667088\" stroke-width=\"2\"/><text x=\"65.0\" y=\"120.0\" text-anchor=\"middle\" font-size=\"12\" font-weight=\"700\" fill=\"var(--ink)\">Maths + Python</text><text x=\"65.0\" y=\"134.0\" text-anchor=\"middle\" font-size=\"10.5\" font-weight=\"400\" fill=\"var(--ink)\">powers, logs, sums</text><text x=\"65.0\" y=\"148.0\" text-anchor=\"middle\" font-size=\"10.5\" font-weight=\"400\" fill=\"var(--ink)\">recursion, slicing</text><rect x=\"165\" y=\"100\" width=\"130\" height=\"60\" rx=\"9\" fill=\"color-mix(in srgb,#2f6fdf 12%,var(--card))\" stroke=\"#2f6fdf\" stroke-width=\"2\"/><text x=\"230.0\" y=\"120.0\" text-anchor=\"middle\" font-size=\"12\" font-weight=\"700\" fill=\"var(--ink)\">1. Divide & Conquer</text><text x=\"230.0\" y=\"134.0\" text-anchor=\"middle\" font-size=\"10.5\" font-weight=\"400\" fill=\"var(--ink)\">recurrences, O(n log n)</text><text x=\"230.0\" y=\"148.0\" text-anchor=\"middle\" font-size=\"10.5\" font-weight=\"400\" fill=\"var(--ink)\">YOU ARE HERE</text><rect x=\"350\" y=\"100\" width=\"100\" height=\"60\" rx=\"9\" fill=\"color-mix(in srgb,#1c9a6c 12%,var(--card))\" stroke=\"#1c9a6c\" stroke-width=\"2\"/><text x=\"400.0\" y=\"120.0\" text-anchor=\"middle\" font-size=\"12\" font-weight=\"700\" fill=\"var(--ink)\">2. Trees</text><text x=\"400.0\" y=\"134.0\" text-anchor=\"middle\" font-size=\"10.5\" font-weight=\"400\" fill=\"var(--ink)\">BST, AVL</text><text x=\"400.0\" y=\"148.0\" text-anchor=\"middle\" font-size=\"10.5\" font-weight=\"400\" fill=\"var(--ink)\">height</text><rect x=\"500\" y=\"100\" width=\"100\" height=\"60\" rx=\"9\" fill=\"color-mix(in srgb,#c9811a 12%,var(--card))\" stroke=\"#c9811a\" stroke-width=\"2\"/><text x=\"550.0\" y=\"120.0\" text-anchor=\"middle\" font-size=\"12\" font-weight=\"700\" fill=\"var(--ink)\">3. Heaps</text><text x=\"550.0\" y=\"134.0\" text-anchor=\"middle\" font-size=\"10.5\" font-weight=\"400\" fill=\"var(--ink)\">priority queue</text><text x=\"550.0\" y=\"148.0\" text-anchor=\"middle\" font-size=\"10.5\" font-weight=\"400\" fill=\"var(--ink)\">heap sort</text><rect x=\"165\" y=\"200\" width=\"130\" height=\"50\" rx=\"9\" fill=\"color-mix(in srgb,#b04a8f 12%,var(--card))\" stroke=\"#b04a8f\" stroke-width=\"2\"/><text x=\"230.0\" y=\"222.0\" text-anchor=\"middle\" font-size=\"12\" font-weight=\"700\" fill=\"var(--ink)\">4. Greedy</text><text x=\"230.0\" y=\"236.0\" text-anchor=\"middle\" font-size=\"10.5\" font-weight=\"400\" fill=\"var(--ink)\">Huffman, scheduling</text><rect x=\"400\" y=\"200\" width=\"140\" height=\"50\" rx=\"9\" fill=\"color-mix(in srgb,#d0463b 12%,var(--card))\" stroke=\"#d0463b\" stroke-width=\"2\"/><text x=\"470.0\" y=\"222.0\" text-anchor=\"middle\" font-size=\"12\" font-weight=\"700\" fill=\"var(--ink)\">5. Graphs</text><text x=\"470.0\" y=\"236.0\" text-anchor=\"middle\" font-size=\"10.5\" font-weight=\"400\" fill=\"var(--ink)\">Dijkstra, Prim, DSU</text></svg>","caption":"Learning order. Blue is this topic. Labels on arrows say what is carried forward."},{"t":"table","head":["What this topic gives you","Where you will use it later"],"rows":[["reading a recursive function and writing $T(n)$","AVL height $\\Rightarrow$ search is $O(\\log n)$ (Trees); heap sort cost (Heaps)"],["the master rule ($a$ versus $b^d$)","any \"which of these is $O(n\\log n)$\" question in every topic"],["the idea \"throw half away\" (Quick Select)","binary search in a BST; the shape of a balanced tree"],["counting pairs in order or out of order","inversions are a measure of \"how unsorted\"; heap sort and sorting costs"],["dry-running code on a small list","traversal code (Trees), heap operations, Dijkstra tables"]]},{"t":"co","kind":"tip","md":"**How long?** About 60 to 90 minutes for a first read (read, then try the questions yourself), and about 20 minutes to revise from the cheatsheet. Marks: this topic carries 121 of the 500 PYQ marks (24 percent). [ADDED] Time estimates are suggestions, not from the bank.","title":"Study time and marks"},{"t":"fig","bar":{"labels":["Recurrences","Inversions","QS / MoM","Closest pair"],"values":[41,32,36,12],"title":"Marks per idea (total 121)","xlabel":"idea","hl":[0]},"caption":"PYQ marks inside this topic (from the question bank)."},{"t":"co","kind":"def","md":"**Prerequisite self-check.** Before you start, make sure you can do these five things in under a minute each. If not, read the two prerequisite sections that come next (Powers and logs, Python).","title":"Self-check"},{"t":"table","head":["Skill","Quick test","If you are stuck"],"rows":[["powers of 2","$2^{10}=?$ (1024)","Powers and logs section"],["logarithm as halvings","$\\log_2 64=?$ (6)","Powers and logs section"],["sum $1+2+\\dots+n$","sum to 10 (55)","Powers and logs section"],["slicing `L[a:b]`","`[10,20,30,40,50][1:4]`","Python section"],["recursion trace","`f(3)` for `f(n)=1+f(n-1), f(0)=0`","Python section"]]},{"t":"co","kind":"analogy","md":"**Analogy, with its limit.** Learning this topic is like learning to read a price tag before shopping: you can then compare any two algorithms. The limit: a price tag is exact, while $O(\\cdot)$ hides constants, so two $O(n)$ algorithms can still differ in speed.","title":"Analogy"}],"remember":["This topic = the language of cost. Every later topic reuses it.","Know $\\log_2$ as halvings, $1+2+\\dots+n=n(n+1)/2$ and slicing before starting."],"quiz":[{"id":"dc-q40","concept":"Self-check","type":"SA","stem":"$2^{10}=$ ?","num":{"ans":1024,"tol":0},"diff":"easy","explain":"Double ten times: 2, 4, 8, 16, 32, 64, 128, 256, 512, 1024.","sec":"map"},{"id":"dc-q41","concept":"Self-check","type":"SA","stem":"$\\log_2 128=$ ?","num":{"ans":7,"tol":0},"diff":"easy","explain":"$128\\to64\\to32\\to16\\to8\\to4\\to2\\to1$ is 7 halvings.","sec":"map"},{"id":"dc-q42","concept":"Self-check","type":"MCQ","stem":"Which is the largest for big $n$?","options":["$n$","$n\\log n$","$n^2$","$\\log n$"],"key":[2],"diff":"easy","explain":"Growth order: $\\log n<n<n\\log n<n^2$.","why":{"A":"","B":"","C":"Correct.","D":""},"sec":"map"},{"id":"dc-q43","concept":"Position","type":"MCQ","stem":"Which later topic uses the result \"AVL height is $O(\\log n)$\"?","options":["Trees","Closest pair","Counting inversions","None"],"key":[0],"diff":"easy","explain":"Tree height is the cost of BST and AVL search.","why":{"A":"Correct.","B":"","C":"","D":""},"sec":"map"}]},{"id":"idea","title":"What divide and conquer means","studying":"The strategy: split a problem, solve the pieces by recursion, combine the answers.","why":"Quick Select, inversion counting and closest pair are all built this way, and every question in this topic asks what they cost.","plain":"Cut the job into smaller copies of itself, let recursion do the copies, then glue the results.","blocks":[{"t":"p","md":"Imagine you must find the smallest mark in a pile of 1,000 answer sheets. You could scan all 1,000. Or you could give 500 to a friend and keep 500, each of you reports a smallest, and you pick the smaller of the two reports. Your friend may split their pile again. That is **divide and conquer**."},{"t":"co","kind":"analogy","md":"Splitting a pile among helpers who split it further. It breaks down where helpers need to talk a lot: if gluing the reports back together is slow, splitting does not help. That glue step is the *combine* cost, and we will count it carefully."},{"t":"co","kind":"def","md":"**Divide and conquer** has three steps. **Divide**: split the problem into smaller problems of the same kind. **Conquer**: solve each smaller problem by calling the same function (recursion); stop at a **base case**. **Combine**: join the small answers into the answer to the big problem."},{"t":"p","md":"Here is the exact code that appears in the PYQs (Dec 2023 and Mar 2025). Read it line by line."},{"t":"code","code":"def find_min(L, low, high):\n    if low == high:\n        return L[low]\n    mid = (low + high) // 2\n    min1 = find_min(L, low, mid)\n    min2 = find_min(L, mid + 1, high)\n    return min(min1, min2)","lex":[["1","`L` is the list; `low` and `high` are the first and last positions we are allowed to look at."],["2-3","Base case: one position left, so that single value is the minimum."],["4","Divide: `mid` is the middle position, rounded down."],["5","Conquer the left half, positions `low` to `mid`."],["6","Conquer the right half, positions `mid+1` to `high`."],["7","Combine: the smaller of the two minimums."]],"title":"Python"},{"t":"trace","head":["#","call","mid","base case?","result"],"rows":[["1","find_min(L, 0, 7)","3","False","min(3, 2) = 2"],["2","  find_min(L, 0, 3)","1","False","min(3, 5) = 3"],["3","    find_min(L, 0, 1)","0","False","min(8, 3) = 3"],["4","      find_min(L, 0, 0)","-","True","returns L[0] = 8"],["5","      find_min(L, 1, 1)","-","True","returns L[1] = 3"],["6","    find_min(L, 2, 3)","2","False","min(6, 5) = 5"],["7","      find_min(L, 2, 2)","-","True","returns L[2] = 6"],["8","      find_min(L, 3, 3)","-","True","returns L[3] = 5"],["9","  find_min(L, 4, 7)","5","False","min(2, 4) = 2"],["10","    find_min(L, 4, 5)","4","False","min(9, 2) = 2"],["11","      find_min(L, 4, 4)","-","True","returns L[4] = 9"],["12","      find_min(L, 5, 5)","-","True","returns L[5] = 2"],["13","    find_min(L, 6, 7)","6","False","min(7, 4) = 4"],["14","      find_min(L, 6, 6)","-","True","returns L[6] = 7"],["15","      find_min(L, 7, 7)","-","True","returns L[7] = 4"]],"title":"Full trace for L = [8, 3, 6, 5, 9, 2, 7, 4] (calls listed in the order they start)","stepper":true,"noteLast":false,"foot":"The answer is 2. There are **15 calls** for 8 numbers, which is $2n-1$."},{"t":"fig","tree":{"v":8,"l":{"v":4,"l":{"v":2,"l":{"v":1},"r":{"v":1}},"r":{"v":2,"l":{"v":1},"r":{"v":1}}},"r":{"v":4,"l":{"v":2,"l":{"v":1},"r":{"v":1}},"r":{"v":2,"l":{"v":1},"r":{"v":1}}}},"opt":{"dx":46,"dy":56,"alt":"recursion tree of sizes for n=8"},"explain":"Read from the top: one call of size 8 makes two calls of size 4, then four of size 2, then eight of size 1. The tree has $\\log_2 8=3$ splitting levels plus the leaves, and $1+2+4+8=15$ calls.","caption":"Every call splits its range in half until single elements remain. The numbers inside the circles are the sizes of each call."},{"t":"co","kind":"notice","md":"Each step down the tree **doubles the number of calls** and **halves their size**. The work in one call is tiny here (one `min`). This is the picture we will use to measure cost."},{"t":"ex","level":"simple","title":"Count the calls for n = 16","problem":"How many times is `find_min` called on a list of 16 numbers?","asked":"The total number of calls.","idea":"Add up calls per level of the tree.","steps":["Level 0 has 1 call, level 1 has 2, level 2 has 4, level 3 has 8, level 4 has 16.","Sum: $1+2+4+8+16=31$.","Check with the doubling-sum rule: $2^5-1=31$."],"ans":"31 calls, which is $2n-1$ for $n=16$.","mistake":"Counting only the leaves (16) and forgetting the calls above them."},{"t":"co","kind":"warn","md":"$T(n)$ counts **steps**, not seconds. We do not care whether one step is 1 nanosecond or 5. We care how the number of steps **grows** when $n$ grows."},{"t":"co","kind":"analogy","md":"**Analogy and its limit.** Splitting the shelves between two friends is divide and conquer. **Limit:** in real life the friends work *at the same time*, so the clock time is short. In the recurrence $T(n)$ we count **total operations**, not clock time. Doing the pieces one after the other costs the same $T(n)$ in the exam.","title":"Where the analogy breaks"},{"t":"table","head":["Strategy","Pieces","Pieces solved","Example","Cost shape"],"rows":[["**Brute force**","none","all pairs / all options","check every pair of points","often $n^2$"],["**Divide and conquer (many pieces)**","$a\\ge2$","all $a$ pieces","find_min, merge sort, closest pair","$aT(n/b)+f(n)$"],["**Decrease and conquer (one piece)**","1","only one piece, the rest thrown away","binary search, Quick Select","$T(n/2)+f(n)$ or $T(n-1)+f(n)$"],["**Subtract one**","1 (of size $n-1$)","1","sum a list recursively","$T(n-1)+O(1)$ is $O(n)$"]]},{"t":"ex","level":"simple","title":"[ADDED] Sum a list by halving","problem":"Write a divide-and-conquer function that sums a list of $n$ numbers and give its recurrence.","asked":"The recurrence and its solution.","idea":"Three questions: calls, size, extra work.","steps":["Split the list in two halves, sum each (2 calls of size $n/2$).","Combine with one addition: extra work 1.","$T(n)=2T(n/2)+1$. $a=2$, $b^d=2^0=1$: $a>b^d$, so $O(n^{\\log_2 2})=O(n)$.","Exact count: $T(n)=2n-1$ calls, the same tree as `find_min`."],"ans":"$O(n)$","mistake":"Calling it $O(\\log n)$ because \"we halve\". Both halves are processed, so every element is touched."},{"t":"table","head":["Common mistake","Why it feels right","Correction"],"rows":[["\"Halving means $O(\\log n)$\"","binary search halves","Only if **one** half is kept. If both halves are solved the cost is at least linear."],["\"Every D&C is $n\\log n$\"","merge sort is the famous example","It depends on the extra work and the number of pieces: `find_min` is $O(n)$."],["Counting the base case as free","it looks tiny","There are about $n$ base cases; they add up."]]}],"remember":["Divide, conquer (recursion + base case), combine.","`find_min` makes **2 calls**, each on **half** the list, and combines with **1 comparison**.","The call tree for $n$ items has $2n-1$ calls."],"quiz":[{"id":"dc-q1","concept":"Counting calls","type":"SA","stem":"How many calls does `find_min` make on a list of 4 numbers (including the first call)?","num":{"ans":7,"tol":0},"diff":"easy","explain":"Sizes: 4 → 2,2 → 1,1,1,1. That is $1+2+4=7=2\\cdot4-1$.","sec":"idea"},{"id":"dc-q2","concept":"Three steps","type":"MCQ","stem":"In divide and conquer, what is the job of the combine step?","options":["Split the input in half","Join the answers of the smaller problems into the answer to the bigger one","Stop the recursion","Sort the input first"],"key":[1],"diff":"easy","explain":"Combine merges the sub-answers. In `find_min` it is `min(min1, min2)`.","why":{"A":"That is divide.","B":"Correct.","C":"That is the base case.","D":"Not required in general."},"sec":"idea"},{"id":"dc-q3","concept":"Base case","type":"MCQ","stem":"What happens in `find_min` if the base case `if low == high` is removed?","options":["It still works","It returns the maximum","The calls never stop and Python raises RecursionError","It returns None"],"key":[2],"diff":"easy","explain":"With no stopping rule, a range of one element still computes `mid` and keeps calling itself.","why":{"A":"No.","B":"No.","C":"Correct.","D":"No."},"sec":"idea"},{"id":"dc-q44","concept":"Strategy","type":"MCQ","stem":"Binary search keeps only one half. Its recurrence is:","options":["$2T(n/2)+O(1)$","$T(n/2)+O(1)$","$T(n/2)+O(n)$","$T(n-1)+O(1)$"],"key":[1],"diff":"easy","explain":"One call on half the size and a constant comparison.","why":{"A":"Two calls.","B":"Correct.","C":"Extra work is constant, not linear.","D":"Size drops by one, not half."},"sec":"idea"},{"id":"dc-q45","concept":"Calls","type":"SA","stem":"`find_min` on a list of 16 elements makes how many calls in total (including the first)?","num":{"ans":31,"tol":0},"diff":"medium","explain":"$2n-1=31$.","sec":"idea"}]},{"id":"write","title":"Turning code into a recurrence","studying":"How to write the cost $T(n)$ of a recursive function as an equation (a recurrence).","why":"About a third of this topic's PYQs say \"which recurrence represents this function\" or give the recurrence directly. Writing it correctly is the first step to every answer.","plain":"Count: how many recursive calls, how big each one is, and how much extra work happens outside the calls.","blocks":[{"t":"p","md":"A **recurrence** is an equation that gives the cost of a problem of size $n$ using the cost of smaller problems. You always build it by answering three questions about the code."},{"t":"co","kind":"formula","md":"**1.** How many recursive calls are *executed*? Call it $a$.  **2.** How big is each call? Size $n/b$ (halved) or $n-1$ (one removed).  **3.** How much extra work is done *outside* the calls (loops, slicing, `min`, merging)? Call it $f(n)$.  Then  $T(n)=a\\,T(\\text{size})+f(n)$.","title":"The three-question recipe"},{"t":"p","md":"Apply the recipe to `find_min` from the last section."},{"t":"table","head":["Question","Answer for find_min","Where in the code"],"rows":[["How many calls?","$a=2$","lines 5 and 6"],["How big is each?","about $n/2$","`low..mid` and `mid+1..high`"],["Extra work?","$O(1)$: one `min`, one `//`","line 4 and line 7"]]},{"t":"co","kind":"example","md":"$T(n)=2T(n/2)+1$. This is the answer to the PYQs \"which recurrence represents find_min\" (Dec 2023 Q9 and Mar 2025 Q8). The wrong options are $T(n/2)+n$, $2T(n/2)+n$ and $T(n/2)+1$.","title":"Result"},{"t":"code","code":"def binary_search(L, x, low, high):\n    if low > high:\n        return -1\n    mid = (low + high) // 2\n    if L[mid] == x:\n        return mid\n    if x < L[mid]:\n        return binary_search(L, x, low, mid - 1)\n    return binary_search(L, x, mid + 1, high)","lex":[["2-3","Base case: empty range, not found."],["5-6","Found it."],["7-8","Look in the left half. This line **or** line 9 runs, never both."],["9","Look in the right half."]],"title":"Binary search (for comparison)"},{"t":"co","kind":"warn","md":"Binary search has **two** recursive calls written, but only **one runs** each time. So $a=1$, giving $T(n)=T(n/2)+O(1)$. `find_min` runs **both** calls, so $a=2$. Count calls that are *executed*, not calls that are *written*."},{"t":"table","head":["Code idea","$a$","size","extra work","Recurrence"],"rows":[["find_min","2","$n/2$","1","$T(n)=2T(n/2)+1$"],["binary search","1","$n/2$","1","$T(n)=T(n/2)+1$"],["max_subarray_sum (Aug 2023)","2","$n/2$","$n$ (crossing loop)","$T(n)=2T(n/2)+n$"],["merge sort","2","$n/2$","$n$ (merge)","$T(n)=2T(n/2)+n$"],["sum a list by `L[0]+f(L[1:])`","1","$n-1$","$n$ (slicing copies)","$T(n)=T(n-1)+n$"],["recursion that just peels one item","1","$n-1$","1","$T(n)=T(n-1)+1$"]]},{"t":"p","md":"Look at the `max_subarray_sum` PYQ (Aug 2023 Q15). The two recursive calls on `(low, mid)` and `(mid, high)` give $a=2$ and size $n/2$. The function `max_crossing_sum` has two `for` loops that together visit every position from `low` to `high` once, so its cost is $O(n)$. That gives $T(n)=2T(n/2)+O(n)$."},{"t":"ex","level":"exam","title":"Divide into 6 pieces","problem":"A strategy divides a problem of size $n$ into 6 subproblems of size $n/6$. Dividing costs $O(n)$. Combining costs $2n+12$ steps. Write the recurrence.","asked":"The recurrence for the whole algorithm (Apr 2026 Q10).","idea":"Add the divide cost and the combine cost to get $f(n)$.","steps":["$a=6$ calls, each of size $n/6$.","Extra work = divide $+$ combine $=O(n)+(2n+12)$.","$O(n)+2n+12$ is still $O(n)$: constants and the lower-order $12$ are dropped.","So $T(n)=6T(n/6)+O(n)$."],"ans":"$T(n)=6T(n/6)+O(n)$","mistake":"Forgetting the divide cost, or thinking the \"+12\" changes the growth."},{"t":"trace","head":["$n$","$T(n)$ for $T(n)=2T(n/2)+1$, $T(1)=1$","$2n-1$"],"rows":[["1","1","1"],["2","3","3"],["4","7","7"],["8","15","15"],["16","31","31"],["32","63","63"]],"title":"Check the recurrence against real counts","stepper":false,"noteLast":false,"foot":"The recurrence gives the same numbers as counting calls by hand (15 calls for $n=8$). That is a good sanity check."},{"t":"co","kind":"tip","md":"**Exam move.** For \"which recurrence represents this code\": find the recursive calls, count how many actually run, read their sizes, then read the extra work. Eliminate options that disagree on any one of the three.","title":"Fast method"},{"t":"p","md":"**Unfamiliar patterns: what hides extra work?** Exam code often looks short but hides a loop. Learn the five hiding places. [ADDED] This table is new teaching, not a PYQ."},{"t":"table","head":["What you see in the code","Hidden extra work","Recurrence","Result"],"rows":[["two calls on halves + `min(a, b)`","$O(1)$","$2T(n/2)+O(1)$","$O(n)$"],["two calls on halves + a `for` loop over the range","$O(n)$","$2T(n/2)+O(n)$","$O(n\\log n)$"],["two calls on `L[:mid]` and `L[mid:]` and nothing else","**slicing copies the list: $O(n)$**","$2T(n/2)+O(n)$","$O(n\\log n)$"],["one call on half + one `for` loop","$O(n)$","$T(n/2)+O(n)$","$O(n)$"],["one call with size $n-1$ + a `for` loop","$O(n)$","$T(n-1)+O(n)$","$O(n^2)$"],["one call with size $n-1$ + constant work","$O(1)$","$T(n-1)+O(1)$","$O(n)$"],["three calls on halves + linear work","$O(n)$","$3T(n/2)+O(n)$","$O(n^{\\log_2 3})\\approx O(n^{1.58})$"]]},{"t":"code","code":"def f(L):\n    if len(L) <= 1: return\n    f(L[:len(L)//2])\n    f(L[len(L)//2:])","lex":[["2","Base case: nothing to do for one element or none."],["3","`L[:len(L)//2]` **creates a new list** of half the size. That copy costs $O(n)$."],["4","Same for the second half."]],"title":"[ADDED] Short code, hidden linear work"},{"t":"co","kind":"warn","md":"Slicing `L[a:b]` copies the elements, so it costs $O(b-a)$, not $O(1)$. A function that only slices and recurses is still $2T(n/2)+O(n)$. Passing `low` and `high` indices (as in `find_min`) avoids the copy.","title":"The slicing trap"},{"t":"co","kind":"formula","md":"Method in four lines: (1) **how many** recursive calls actually run; (2) **how big** is each call (halved? minus one?); (3) **what extra work** besides the calls (loops, slicing, one `min`); (4) write $T(n)=aT(\\text{size})+\\text{extra}$.","title":"Recipe C-S-E: Calls, Size, Extra"},{"t":"ex","level":"exam","title":"[ADDED] Read the code, write the recurrence","problem":"`def g(L): if len(L)<=1: return 0; m=len(L)//2; return g(L[:m]) + g(L[m:]) + sum(L)`","asked":"Recurrence and complexity.","idea":"Calls, size, extra work.","steps":["Two calls, each of size $n/2$.","Extra work: `sum(L)` is one pass, $O(n)$, plus the slicing copies, also $O(n)$.","$T(n)=2T(n/2)+O(n)$ ($a=b^d=2$): $O(n\\log n)$."],"ans":"$O(n\\log n)$","mistake":"Missing the work of `sum(L)` and the slices."}],"remember":["Recurrence recipe: **calls run**, **size of each**, **extra work**.","`find_min`: $T(n)=2T(n/2)+1$. Binary search: $T(n)=T(n/2)+1$. Merge-style: $T(n)=2T(n/2)+n$.","Count calls that **run**, not calls written."],"quiz":[{"id":"dc-q4","concept":"Recurrence from code","type":"MCQ","stem":"A function makes 3 recursive calls, each on a third of the input, and does a loop over the whole input. Its recurrence is:","options":["$T(n)=3T(n/3)+O(n)$","$T(n)=T(n/3)+O(n)$","$T(n)=3T(n)+O(1)$","$T(n)=3T(n/3)+O(1)$"],"key":[0],"diff":"easy","explain":"$a=3$, size $n/3$, and a loop over the whole input is $O(n)$ extra work.","why":{"A":"Correct.","B":"Only one call.","C":"Calls are not smaller.","D":"Ignores the loop."},"sec":"write"},{"id":"dc-q5","concept":"Calls that run","type":"MCQ","stem":"`def g(L): if len(L)<=1: return; mid=len(L)//2; if L[0]<L[-1]: g(L[:mid]) else: g(L[mid:])`. Counting only calls that run, $a$ is:","options":["0","1","2","$n$"],"key":[1],"diff":"easy","explain":"Only one of the two branches runs each time, so $a=1$.","why":{"A":"","B":"Correct.","C":"Both are written but only one runs.","D":""},"sec":"write"},{"id":"dc-q6","concept":"Extra work","type":"MCQ","stem":"In `T(n) = 2T(n/2) + O(n)`, what does the $+O(n)$ represent?","options":["The cost of the base case","Work done outside the recursive calls at this level, such as merging","The number of levels","The size of the input"],"key":[1],"diff":"easy","explain":"It is the divide + combine cost done by one call, outside its recursive calls.","why":{"A":"No.","B":"Correct.","C":"No.","D":"No."},"sec":"write"},{"id":"dc-q7","concept":"Evaluate recurrence","type":"SA","stem":"If $T(1)=1$ and $T(n)=2T(n/2)+1$, what is $T(8)$?","num":{"ans":15,"tol":0},"diff":"easy","explain":"$T(2)=3$, $T(4)=7$, $T(8)=2\\cdot7+1=15$.","sec":"write"},{"id":"dc-q46","concept":"Slicing","type":"MCQ","stem":"`def h(L): if len(L)<=1: return; h(L[1:])` has complexity:","options":["$O(n)$","$O(n^2)$","$O(\\log n)$","$O(1)$"],"key":[1],"diff":"hard","explain":"One call of size $n-1$ plus a copy of $n-1$ elements: $T(n)=T(n-1)+O(n)=O(n^2)$.","why":{"A":"The copy costs linear time each call.","B":"Correct.","C":"","D":""},"sec":"write"},{"id":"dc-q47","concept":"Recipe","type":"MCQ","stem":"Which code has recurrence $T(n)=T(n/2)+O(1)$?","options":["binary search with indices","merge sort","`find_min` with indices","sum by halves"],"key":[0],"diff":"easy","explain":"One call on half, constant comparison.","why":{"A":"Correct.","B":"Two calls and a linear merge.","C":"Two calls.","D":"Two calls."},"sec":"write"}]},{"id":"tree","title":"Solving a recurrence with the recursion tree","studying":"How to turn a recurrence into a plain growth rate by adding up the work level by level.","why":"This is the reason behind the master theorem. If you understand the tree, you never need to memorise the theorem.","plain":"Draw the calls as a tree, find the cost of each level, add the levels.","blocks":[{"t":"p","md":"Take $T(n)=2T(n/2)+n$. Draw it as a tree. The top call does $n$ steps of its own work. It makes 2 calls of size $n/2$, each doing $n/2$ steps of its own work, and so on."},{"t":"co","kind":"formula","md":"At level $i$: there are $a^i$ calls, each of size $n/b^i$. The work at level $i$ is  $a^i\\cdot f\\!\\left(n/b^i\\right)$.  Add up all levels.","title":"Level cost"},{"t":"trace","head":["level $i$","calls $2^i$","size $n/2^i$","work per call","work at this level"],"rows":[["0","1","64","64","64"],["1","2","32","32","64"],["2","4","16","16","64"],["3","8","8","8","64"],["4","16","4","4","64"],["5","32","2","2","64"],["6","64","1","1","64"]],"title":"T(n) = 2T(n/2) + n with n = 64","stepper":true,"noteLast":false,"foot":"Every level costs 64. There are 7 levels (0 to 6, since $\\log_2 64=6$), so the total is $64\\times7=448$. In general: $n$ per level times $\\log_2 n+1$ levels, which is $O(n\\log n)$."},{"t":"trace","head":["level $i$","calls $4^i$","size $n/2^i$","work per call","work at this level"],"rows":[["0","1","64","64","64"],["1","4","32","32","128"],["2","16","16","16","256"],["3","64","8","8","512"],["4","256","4","4","1024"],["5","1024","2","2","2048"],["6","4096","1","1","4096"]],"title":"T(n) = 4T(n/2) + n with n = 64","stepper":true,"noteLast":false,"foot":"Now the level cost **doubles** each time (64, 128, 256, …). The last level is the biggest and the others are smaller: the sum is about twice the last level, $2\\cdot n^2$. So the answer is $O(n^2)$. The leaves dominate."},{"t":"trace","head":["level $i$","calls $1^i$","size $n/2^i$","work per call","work at this level"],"rows":[["0","1","64","1","1"],["1","1","32","1","1"],["2","1","16","1","1"],["3","1","8","1","1"],["4","1","4","1","1"],["5","1","2","1","1"],["6","1","1","1","1"]],"title":"T(n) = T(n/2) + 1 with n = 64","stepper":true,"noteLast":false,"foot":"Each level costs 1 and there are $\\log_2 n+1$ levels, so the answer is $O(\\log n)$."},{"t":"trace","head":["level $i$","calls $2^i$","size $n/8^i$","work per call","work at this level"],"rows":[["0","1","512","512","512"],["1","2","64","64","128"],["2","4","8","8","32"],["3","8","1","1","8"]],"title":"T(n) = 2T(n/8) + n with n = 512 (a = 2, b = 8)","stepper":true,"noteLast":false,"foot":"The work **shrinks** each level: 512, 128, 32, 8. The first level, the root, is the biggest, and the rest add a small extra. The total is $O(n)$. The root dominates."},{"t":"trace","head":["step","size","work"],"rows":[["0","8","8"],["1","7","7"],["2","6","6"],["3","5","5"],["4","4","4"],["5","3","3"],["6","2","2"],["7","1","1"]],"title":"T(n) = T(n-1) + n with n = 8 (subtract type, not halving)","stepper":true,"noteLast":false,"foot":"The sizes go $8,7,6,\\dots,1$ and the work is $8+7+\\dots+1=36=n(n+1)/2$. So $T(n)=T(n-1)+n$ is $O(n^2)$. If the extra work were $1$ instead of $n$, the total would be $n$."},{"t":"co","kind":"notice","md":"Every recurrence falls in one of **three shapes**: levels **equal** (multiply by $\\log n$), levels **growing** (the bottom wins), levels **shrinking** (the top wins). The master theorem is just a quick way to say which shape you have."},{"t":"co","kind":"warn","md":"Do not add the cost of one level and forget the number of levels. $2T(n/2)+n$ is $n\\log n$ **because** each of the $\\log n$ levels costs $n$, not because one level costs $n\\log n$."},{"t":"ex","level":"simple","title":"Add the levels yourself","problem":"Find the growth of $T(n)=T(n/2)+n$ with $T(1)=1$.","asked":"The growth rate.","idea":"One call per level, with half the size, doing work equal to its size.","steps":["Level 0 work: $n$. Level 1: $n/2$. Level 2: $n/4$. …","The levels shrink by half each time.","Sum $=n(1+\\tfrac12+\\tfrac14+\\dots)<2n$."],"ans":"$O(n)$. The root dominates.","mistake":"Saying $O(n\\log n)$ because there are $\\log n$ levels. The levels do not all cost $n$ here."},{"t":"p","md":"**Why does the master rule have exactly three cases? Derivation from the tree.** Level $i$ has $a^i$ calls, each of size $n/b^i$, each doing $(n/b^i)^d$ work. So level $i$ costs"},{"t":"co","kind":"formula","md":"$a^i\\left(\\dfrac{n}{b^i}\\right)^d=n^d\\left(\\dfrac{a}{b^d}\\right)^i$. Let $r=\\dfrac{a}{b^d}$. The levels form a **geometric series** $n^d(1+r+r^2+\\dots+r^{k})$ with $k=\\log_b n$ levels.","title":"Level cost"},{"t":"table","head":["Ratio $r=a/b^d$","Series behaves like","Which level dominates","Total","Same as exam rule"],"rows":[["$r<1$ ($a<b^d$)","$1+r+r^2+\\dots$ shrinks; sum $\\le \\frac1{1-r}$, a constant","the **root** (top level)","$n^d$","$a<b^d$: $O(n^d)$"],["$r=1$ ($a=b^d$)","every term equals 1; there are $\\log_b n+1$ terms","**all levels equal**","$n^d\\log_b n$","$a=b^d$: $O(n^d\\log n)$"],["$r>1$ ($a>b^d$)","grows; the last term is the biggest","the **leaves** (bottom level)","$n^d r^{\\log_b n}=n^{\\log_b a}$","$a>b^d$: $O(n^{\\log_b a})$"]]},{"t":"p","md":"**Check the last row.** $r^{\\log_b n}=\\dfrac{a^{\\log_b n}}{(b^d)^{\\log_b n}}=\\dfrac{a^{\\log_b n}}{n^d}$ (because $b^{\\log_b n}=n$). So $n^d r^{\\log_b n}=a^{\\log_b n}=n^{\\log_b a}$. This is also the **number of leaves**: $a^{\\log_b n}$ calls at the bottom."},{"t":"fig","multi":[{"bar":{"labels":["0","1","2","3","4"],"values":[256,128,64,32,16],"title":"$2T(n/2)+n^2$","xlabel":"level","hl":[0]},"cap":"cost per level: 256, 128, 64, 32, 16 (root wins)"},{"bar":{"labels":["0","1","2","3","4"],"values":[16,16,16,16,16],"title":"$2T(n/2)+n$","xlabel":"level","color":"#1c9a6c"},"cap":"every level 16 (tie, multiply by $\\log n$)"},{"bar":{"labels":["0","1","2","3","4"],"values":[16,32,64,128,256],"title":"$4T(n/2)+n$","xlabel":"level","color":"#d0463b","hl":[4]},"cap":"cost per level: 16, 32, 64, 128, 256 (leaves win)"}],"caption":"Cost of each level for $n=16$. Left: root heavy, middle: balanced, right: leaf heavy. The tallest bar shows who dominates."},{"t":"co","kind":"tip","md":"**Picture to remember.** Root heavy = an upside-down pyramid (big top). Balanced = a rectangle. Leaf heavy = a normal pyramid (big base). Ask yourself: does the cost per level go **down**, **stay the same** or **go up** as you descend?","title":"Memory picture"},{"t":"ex","level":"simple","title":"[ADDED] Level table for $T(n)=3T(n/3)+n$","problem":"Find the cost of each level for $n=27$ and the total.","asked":"Total cost.","idea":"$a=b=3$, $d=1$.","steps":["Level 0: 1 call of size 27 costs 27.","Level 1: 3 calls of size 9: $3\\cdot9=27$.","Level 2: 9 calls of size 3: 27. Level 3: 27 calls of size 1: 27.","Four levels ($\\log_3 27+1$) each costing 27: total 108 = $n\\log_3 n+n$, which is $O(n\\log n)$."],"ans":"$O(n\\log n)$","mistake":"Forgetting the last level (the leaves)."},{"t":"ex","level":"exam","title":"[ADDED] Compare two similar recurrences","problem":"$T_1=2T(n/2)+n^2$ and $T_2=4T(n/2)+n$. Which is bigger for large $n$?","asked":"Compare growth.","idea":"Compute each by the tree.","steps":["$T_1$: $a=2<b^d=4$, root heavy: $O(n^2)$.","$T_2$: $a=4>b^d=2$, leaves: $O(n^2)$.","Both are $O(n^2)$ but for opposite reasons. Exam answers are equal; the working differs."],"ans":"both $O(n^2)$","mistake":"Assuming the larger $a$ always gives the larger answer."}],"remember":["Work at level $i$ = (number of calls) $\\times$ (work per call).","Equal levels $\\Rightarrow$ multiply by $\\log n$. Growing $\\Rightarrow$ bottom dominates. Shrinking $\\Rightarrow$ top dominates.","Subtract type: $T(n-1)+n=n^2$ (sum $1+\\dots+n$), $T(n-1)+1=n$."],"quiz":[{"id":"dc-q8","concept":"Level shapes","type":"MCQ","stem":"In $T(n)=2T(n/2)+n$ the work at every level is:","options":["$n$","$n/2$","$2n$","$n\\log n$"],"key":[0],"diff":"easy","explain":"Level $i$ has $2^i$ calls each doing $n/2^i$ work: $2^i\\cdot n/2^i=n$.","why":{"A":"Correct.","B":"","C":"","D":"That is the total, not one level."},"sec":"tree"},{"id":"dc-q9","concept":"Which dominates","type":"MCQ","stem":"For $T(n)=4T(n/2)+n$, the level costs are $n, 2n, 4n, 8n,\\dots$ So the total is dominated by:","options":["The top level","The bottom level (leaves)","No level: all equal","The middle level"],"key":[1],"diff":"easy","explain":"The cost keeps growing as we go down, so the last level (the leaves) is the biggest.","why":{"A":"","B":"Correct.","C":"","D":""},"sec":"tree"},{"id":"dc-q10","concept":"Sum of levels","type":"SA","stem":"For $T(n)=T(n-1)+n$ with $n=10$, add the work $10+9+\\dots+1$.","num":{"ans":55,"tol":0},"diff":"easy","explain":"$10\\cdot11/2=55$, which is $\\Theta(n^2)$.","sec":"tree"},{"id":"dc-q48","concept":"Which level wins","type":"MCQ","stem":"For $T(n)=2T(n/2)+n^2$, the cost per level as we go down:","options":["increases","stays the same","decreases","is random"],"key":[2],"diff":"easy","explain":"$r=a/b^d=2/4<1$: each level costs half the one above, so the root dominates.","why":{"A":"","B":"","C":"Correct.","D":""},"sec":"tree"},{"id":"dc-q49","concept":"Number of leaves","type":"SA","stem":"$T(n)=4T(n/2)+n$ with $n=16$: number of leaf calls (size 1)?","num":{"ans":256,"tol":0},"diff":"medium","explain":"$a^{\\log_b n}=4^4=256=n^2$.","sec":"tree"}]},{"id":"master","title":"The master theorem: solve recurrences in seconds","studying":"A one-line rule for $T(n)=aT(n/b)+O(n^d)$, plus the separate rule for $T(n-1)$ types.","why":"13 PYQs (41 marks) are recurrences. With this rule each takes under a minute and you can check it with a sanity case.","plain":"Compare $a$ with $b^d$. Bigger: leaves win. Equal: multiply by $\\log n$. Smaller: top wins.","blocks":[{"t":"co","kind":"formula","md":"For $T(n)=a\\,T(n/b)+O(n^d)$ with $a\\ge1,\\ b>1,\\ d\\ge0$, compare $a$ with $b^d$:  **(1)** $a<b^d\\ \\Rightarrow\\ O(n^d)$  **(2)** $a=b^d\\ \\Rightarrow\\ O(n^d\\log n)$  **(3)** $a>b^d\\ \\Rightarrow\\ O(n^{\\log_b a})$.","title":"Master theorem (exam form)"},{"t":"p","md":"Why it works: in the recursion tree, level costs are $n^d,\\ (a/b^d)n^d,\\ (a/b^d)^2n^d,\\dots$ This is a geometric series with ratio $a/b^d$. Ratio below 1: the top wins. Ratio equal to 1: all levels equal. Ratio above 1: the bottom wins, and the number of leaves is $a^{\\log_b n}=n^{\\log_b a}$."},{"t":"co","kind":"tip","md":"You do not need to compute $\\log_b a$ unless case (3) applies. Compare $a$ and $b^d$ first. **Example:** $T(n)=2T(n/8)+n$: $a=2$, $b^d=8$. $2<8$, so $O(n)$."},{"t":"widget","name":"master","title":"Master theorem solver","props":{}},{"t":"p","md":"Here is every recurrence that appears in the PYQs, solved by the rule."},{"t":"table","head":["Recurrence","$a$","$b$","$d$","$b^d$","Compare","Result"],"rows":[["$2T(n/2)+O(n)$","2","2","1","2","$a=b^d$","$O(n\\log n)$"],["$T(n/2)+O(1)$","1","2","0","1","$a=b^d$","$O(\\log n)$"],["$4T(n/2)+O(n)$","4","2","1","2","$a>b^d$","$O(n^2)$"],["$4T(n/4)+O(n)$","4","4","1","4","$a=b^d$","$O(n\\log n)$"],["$2T(n/8)+O(n)$","2","8","1","8","$a<b^d$","$O(n)$"],["$3T(n/3)+O(n)$","3","3","1","3","$a=b^d$","$O(n\\log n)$"],["$2T(n/4)+O(n^2)$","2","4","2","16","$a<b^d$","$O(n^2)$"],["$3T(n/3)+O(n^2)$","3","3","2","9","$a<b^d$","$O(n^2)$"],["$9T(n/3)+O(n)$","9","3","1","3","$a>b^d$","$O(n^{\\log_3 9})=O(n^2)$"],["$6T(n/6)+O(n)$","6","6","1","6","$a=b^d$","$O(n\\log n)$"],["$5T(n/2)+O(n)$","5","2","1","2","$a>b^d$","$O(n^{\\log_2 5})\\approx O(n^{2.32})$"],["$8T(n/8)+O(n)$","8","8","1","8","$a=b^d$","$O(n\\log n)$"]]},{"t":"co","kind":"warn","md":"**Subtract type is not master type.** $T(n)=T(n-1)+O(1)$ gives $O(n)$ and $T(n)=T(n-1)+O(n)$ gives $O(n^2)$. The size drops by one, not by a factor, so use the level-sum idea: $1+1+\\dots$ (n times) or $n+(n-1)+\\dots+1$."},{"t":"co","kind":"def","md":"The master theorem is for **one** size ratio. For $T(n)=T(n/5)+T(7n/10)+O(n)$ (Median of Medians) the sizes add to $0.2n+0.7n=0.9n<n$. When the sizes add to less than $n$, the top level dominates and $T(n)=O(n)$."},{"t":"ex","level":"simple","title":"One-line solve","problem":"Solve $T(n)=2T(n/2)+O(n)$.","asked":"Complexity.","idea":"Compare $a$ with $b^d$.","steps":["$a=2,\\ b=2,\\ d=1$, so $b^d=2$.","$a=b^d$: levels are equal.","Multiply $n^d$ by $\\log n$: $n\\log n$."],"ans":"$O(n\\log n)$"},{"t":"ex","level":"exam","title":"Two recurrences in one question","problem":"Aug 2024 Q3: $T_1=3T_1(n/3)+O(n)$ and $T_2=4T_2(n/2)+O(n)$.","asked":"Complexity of each.","idea":"Compare $a$ with $b^d$ separately for each.","steps":["$T_1$: $a=3$, $b=3$, $d=1$, $b^d=3$. Equal: $O(n\\log n)$.","$T_2$: $a=4$, $b=2$, $d=1$, $b^d=2$. $4>2$: $O(n^{\\log_2 4})=O(n^2)$."],"ans":"$T_1=O(n\\log n)$ and $T_2=O(n^2)$"},{"t":"ex","level":"hard","title":"The trap pair","problem":"Dec 2023 Q10: $T_1=3T_1(n/3)+O(n^2)$ and $T_2=9T_2(n/3)+O(n)$.","asked":"Complexity of each.","idea":"The two recurrences look alike but fall in different cases.","steps":["$T_1$: $a=3$, $b^d=3^2=9$. $3<9$, the top wins: $O(n^2)$.","$T_2$: $a=9$, $b^d=3^1=3$. $9>3$, the bottom wins: $O(n^{\\log_3 9})=O(n^2)$.","Both give $O(n^2)$ for different reasons."],"ans":"$T_1=O(n^2)$ and $T_2=O(n^2)$","mistake":"Applying case 2 ($n\\log n$) to $T_1$ because $a=b$. Equality needs $a=b^d$, and here $d=2$, not 1."},{"t":"table","head":["Case","Compare","Result","Cost per level","Picture","Typical example"],"rows":[["root heavy","$a<b^d$","$n^d$","shrinks by factor $r<1$","upside-down pyramid","$2T(n/2)+n^2$, $2T(n/4)+n$"],["balanced","$a=b^d$","$n^d\\log n$","constant","rectangle","$2T(n/2)+n$, $3T(n/3)+n$, $6T(n/6)+n$"],["leaf heavy","$a>b^d$","$n^{\\log_b a}$","grows by factor $r>1$","pyramid","$4T(n/2)+n$, $5T(n/2)+n$, $9T(n/3)+n$"]]},{"t":"fig","multi":[{"line":{"xs":[1,2,4,8,16,32],"series":[{"name":"n log n","ys":[0,2,8,24,64,160]},{"name":"n^1.58","ys":[1,3,9,27,81,243]},{"name":"n^2","ys":[1,4,16,64,256,1024]}],"title":"Growth, normal scale","logy":false},"cap":"$n^2$ pulls away quickly"},{"line":{"xs":[1,2,4,8,16,32],"series":[{"name":"n log n","ys":[1,2,8,24,64,160]},{"name":"n^1.58","ys":[1,3,9,27,81,243]},{"name":"n^2","ys":[1,4,16,64,256,1024]}],"title":"Growth, log scale","logy":true},"cap":"order: $n\\log n<n^{1.58}<n^2$"}],"caption":"Growth of the common answers. Left: normal scale. Right: log scale on the vertical axis, where a straight line means a power of $n$."},{"t":"co","kind":"formula","md":"Quick decision table. Compute $b^d$ first, then compare it with $a$:\n\n$a<b^d\\Rightarrow n^d$   |   $a=b^d\\Rightarrow n^d\\log n$   |   $a>b^d\\Rightarrow n^{\\log_b a}$\n\nMnemonic: **\"The bigger one wins; a tie costs a log.\"** If $b^d$ is bigger the root (the $d$) wins; if $a$ is bigger the leaves win; if they tie, every level pays.","title":"Mnemonic"},{"t":"p","md":"**Variations that appear in exams.** [ADDED] The recurrences below are extra practice, solved by the same rule; the answers are computed."},{"t":"table","head":["Recurrence","$a$, $b$, $d$","$b^d$ vs $a$","Answer"],"rows":[["$2T(n/2)+n^2$","2, 2, 2","4 > 2","$O(n^2)$"],["$T(n/2)+n$","1, 2, 1","2 > 1","$O(n)$"],["$2T(n/2)+1$","2, 2, 0","1 < 2","$O(n)$"],["$8T(n/2)+n^2$","8, 2, 2","4 < 8","$O(n^3)$"],["$3T(n/2)+n$","3, 2, 1","2 < 3","$O(n^{\\log_2 3})\\approx O(n^{1.58})$"],["$4T(n/4)+n$","4, 4, 1","4 = 4","$O(n\\log n)$"],["$9T(n/3)+n^2$","9, 3, 2","9 = 9","$O(n^2\\log n)$"],["$T(n/4)+1$","1, 4, 0","1 = 1","$O(\\log n)$"]]},{"t":"p","md":"**Recurrences that are not of master form.** (1) **Subtract type** $T(n)=T(n-1)+n^k$: add the levels. $n^k+(n-1)^k+\\dots+1\\approx\\dfrac{n^{k+1}}{k+1}$, so the answer is $O(n^{k+1})$. (2) **Unequal split** $T(n)=T(n/3)+T(2n/3)+n$: the sizes add up to $n$, so each level costs $n$, and the tallest branch has $\\log_{3/2}n$ levels: $O(n\\log n)$. (3) **Splits adding to less than $n$**: $T(n/5)+T(7n/10)+n$ (sizes add to $0.9n$) gives $O(n)$. (4) $T(n)=2T(n-1)+1$ **doubles** each step: $O(2^n)$."},{"t":"table","head":["Recurrence","Method","Answer"],"rows":[["$T(n-1)+1$","sum $1+1+\\dots+1$","$O(n)$"],["$T(n-1)+n$","sum $n+(n-1)+\\dots+1=n(n+1)/2$","$O(n^2)$"],["$T(n-1)+n^2$","sum of squares $\\approx n^3/3$","$O(n^3)$"],["$T(n-1)+\\log n$","sum of logs $=\\log n!\\approx n\\log n$","$O(n\\log n)$"],["$2T(n-1)+1$","1, 3, 7, 15, … $=2^n-1$","$O(2^n)$"],["$T(n/3)+T(2n/3)+n$","levels cost $n$ each, $\\log_{3/2}n$ levels","$O(n\\log n)$"]]},{"t":"table","head":["Common mistake","Typical wrong answer","Fix"],"rows":[["Using $b$ instead of $b^d$","$3T(n/3)+n^2$ called $n\\log n$","$b^d=9$, $a=3<9$ so $O(n^2)$"],["Forgetting the base of the exponent","$9T(n/3)+n$ called $O(n)$","$b^d=3<a=9$: leaves, $O(n^2)$"],["Treating subtract type as halving","$T(n-1)+n$ called $n\\log n$","sum the levels: $O(n^2)$"],["Reading the $O(n)$ as $d=0$","—","$f(n)=n^d$: for $n$, $d=1$; for constant, $d=0$"]]},{"t":"ex","level":"exam","title":"[ADDED] Unfamiliar form","problem":"$T(n)=T(n/4)+T(3n/4)+n$. Complexity?","asked":"Big-O of the recurrence.","idea":"Not master form. Look at the sizes: $\\frac14+\\frac34=1$.","steps":["Every level splits the same total size $n$ among its calls, so each level costs $n$.","The tallest branch follows the $3/4$ side: $\\log_{4/3}n$ levels.","Total about $n\\log n$."],"ans":"$O(n\\log n)$","mistake":"Trying to read $a$ and $b$ from two different fractions."}],"remember":["Compare $a$ with $b^d$: **bigger** $\\to n^{\\log_b a}$; **equal** $\\to n^d\\log n$; **smaller** $\\to n^d$.","$T(n-1)+1\\to n$; $T(n-1)+n\\to n^2$.","$a=b$, $d=1$ is the merge-sort pattern: $n\\log n$."],"quiz":[{"id":"dc-q11","concept":"Apply the rule","type":"MCQ","stem":"$T(n)=8T(n/2)+O(n^2)$ has complexity:","options":["$O(n^2)$","$O(n^2\\log n)$","$O(n^3)$","$O(n^8)$"],"key":[2],"diff":"medium","explain":"$a=8$, $b^d=2^2=4$. $8>4$: $O(n^{\\log_2 8})=O(n^3)$.","why":{"A":"Needs $a<b^d$.","B":"Needs $a=b^d$.","C":"Correct.","D":"No."},"sec":"master"},{"id":"dc-q12","concept":"Apply the rule","type":"MCQ","stem":"$T(n)=2T(n/2)+O(n^2)$ has complexity:","options":["$O(n)$","$O(n\\log n)$","$O(n^2)$","$O(n^2\\log n)$"],"key":[2],"diff":"medium","explain":"$a=2$, $b^d=4$. $2<4$: the top wins, $O(n^2)$.","why":{"A":"","B":"","C":"Correct.","D":""},"sec":"master"},{"id":"dc-q13","concept":"Subtract type","type":"MCQ","stem":"$T(n)=T(n-1)+O(1)$ with $T(1)=1$ gives:","options":["$O(\\log n)$","$O(n)$","$O(n\\log n)$","$O(n^2)$"],"key":[1],"diff":"easy","explain":"Each call costs 1 and there are $n$ calls: $O(n)$.","why":{"A":"","B":"Correct.","C":"","D":""},"sec":"master"},{"id":"dc-q14","concept":"Sizes that do not match","type":"MCQ","stem":"Which recurrence is $O(n)$?","options":["$2T(n/2)+O(n)$","$2T(n/8)+O(n)$","$4T(n/2)+O(n)$","$T(n-1)+O(n)$"],"key":[1],"diff":"medium","explain":"$2T(n/8)+O(n)$: $a=2<8=b^d$ so $O(n)$. The others are $n\\log n$, $n^2$, $n^2$.","why":{"A":"$n\\log n$.","B":"Correct.","C":"$n^2$.","D":"$n^2$."},"sec":"master"},{"id":"dc-q15","concept":"Exponent","type":"SA","stem":"If $T(n)=9T(n/3)+O(n)$ is $O(n^k)$, what is $k$?","num":{"ans":2,"tol":0},"diff":"medium","explain":"$a=9>3=b^d$, so $n^{\\log_3 9}=n^2$.","sec":"master"},{"id":"dc-q50","concept":"Recognition","type":"MCQ","stem":"$T(n)=T(n-1)+n^2$ is:","options":["$O(n^2)$","$O(n^3)$","$O(n^2\\log n)$","$O(n\\log n)$"],"key":[1],"diff":"medium","explain":"Sum of squares $\\approx n^3/3$.","why":{"A":"","B":"Correct.","C":"","D":""},"sec":"master"},{"id":"dc-q51","concept":"Exponent","type":"SA","stem":"$T(n)=8T(n/2)+n^2$ is $O(n^k)$. Find $k$.","num":{"ans":3,"tol":0},"diff":"easy","explain":"$a=8>b^d=4$, so $n^{\\log_2 8}=n^3$.","sec":"master"},{"id":"dc-q52","concept":"Unequal split","type":"MCQ","stem":"$T(n)=T(n/3)+T(2n/3)+n$ is:","options":["$O(n)$","$O(n\\log n)$","$O(n^2)$","$O(\\log n)$"],"key":[1],"diff":"hard","explain":"Sizes add to $n$: each level costs $n$ and there are $\\log_{3/2}n$ levels.","why":{"A":"","B":"Correct.","C":"","D":""},"sec":"master"}]},{"id":"inv","title":"Counting inversions","studying":"What an inversion is, how to count them fast by hand, the maximum possible, and the merge-sort method.","why":"Inversion questions are 10 of the 39 PYQs (32 marks) and every one can be done by a quick, reliable procedure.","plain":"An inversion is a bigger number standing before a smaller one. Count them per element.","blocks":[{"t":"co","kind":"def","md":"In a list $L$, positions $i<j$ form an **inversion** if $L[i]>L[j]$. So a bigger number comes **before** a smaller one. A sorted list has 0 inversions. A reverse-sorted list of $n$ numbers has the maximum, $\\binom n2=\\frac{n(n-1)}{2}$."},{"t":"co","kind":"analogy","md":"Think of a queue where everyone should be in order of height, shortest first. Each time a tall person stands in front of a shorter person, that is one inversion. The count measures **how far the line is from being in order**."},{"t":"p","md":"**Hand method (use this in the exam).** Go through the list left to right. For each element, count how many **smaller** elements are still to its **right**. Add all the counts. Watch it on $L=[5,2,4,1,3]$."},{"t":"frames","title":"Counting inversions, element by element","frames":[{"fig":{"rows":[{"label":"L","arr":[5,2,4,1,3],"hl":[0],"bad":[1,2,3,4],"note":""}],"bw":34},"text":"**Element 0** is 5. Smaller numbers to its right (red): 2, 4, 1, 3. That is **4** inversions. Running total: **4**."},{"fig":{"rows":[{"label":"L","arr":[5,2,4,1,3],"hl":[1],"bad":[3],"note":""}],"bw":34},"text":"**Element 1** is 2. Smaller numbers to its right (red): 1. That is **1** inversion. Running total: **5**."},{"fig":{"rows":[{"label":"L","arr":[5,2,4,1,3],"hl":[2],"bad":[3,4],"note":""}],"bw":34},"text":"**Element 2** is 4. Smaller numbers to its right (red): 1, 3. That is **2** inversions. Running total: **7**."},{"fig":{"rows":[{"label":"L","arr":[5,2,4,1,3],"hl":[3],"bad":[],"note":""}],"bw":34},"text":"**Element 3** is 1. Smaller numbers to its right (red): none. That is **0** inversions. Running total: **7**."},{"fig":{"rows":[{"label":"L","arr":[5,2,4,1,3],"hl":[4],"bad":[],"note":""}],"bw":34},"text":"**Element 4** is 3. Smaller numbers to its right (red): none. That is **0** inversions. Running total: **7**."}]},{"t":"trace","head":["$L[i]$","smaller elements to its right","count"],"rows":[["5","2, 4, 1, 3","4"],["2","1","1"],["4","1, 3","2"],["1","none","0"],["3","none","0"]],"title":"The same count as a table","stepper":false,"noteLast":false,"foot":"Total = 7. Maximum for 5 elements is $5\\cdot4/2=10$, so this list is fairly out of order."},{"t":"widget","name":"inversions","title":"Inversion counter: try any list","props":{"list":"5,2,4,1,3"}},{"t":"co","kind":"formula","md":"Maximum inversions for $n$ distinct elements: $\\binom n2=\\dfrac{n(n-1)}2$ (reverse-sorted list).  Minimum length for $k$ inversions: the smallest $n$ with $\\dfrac{n(n-1)}2\\ge k$.","title":"Two formulas the PYQs ask for"},{"t":"fig","bar":{"labels":["2","3","4","5","6","7","8","9"],"values":[1,3,6,10,15,21,28,36],"title":"Maximum inversions for list length n","xlabel":"list length n","hl":[4]},"caption":"Maximum inversions grow like $n^2/2$, so a small $n$ already allows many inversions."},{"t":"ex","level":"simple","title":"Minimum length for 10 inversions","problem":"What is the smallest length of a list that can have exactly 10 inversions?","asked":"The smallest $n$.","idea":"Use $n(n-1)/2\\ge10$.","steps":["Try $n=4$: $4\\cdot3/2=6<10$. Not enough.","Try $n=5$: $5\\cdot4/2=10\\ge10$. Works.","A reverse-sorted list of 5 has exactly 10."],"ans":"$n=5$","mistake":"Using $n=10$ because \"10 inversions\". The count of pairs grows faster than $n$."},{"t":"p","md":"**The fast method: merge sort counting.** Counting by hand is $O(n^2)$. Merge sort counts inversions in $O(n\\log n)$. Split the list in half, count inversions inside each half, then count the **cross** inversions while merging. Watch one merge of two sorted halves."},{"t":"frames","title":"Counting cross inversions during a merge","frames":[{"fig":{"rows":[{"label":"left (sorted)","arr":[2,4,5],"hl":[0]},{"label":"right (sorted)","arr":[1,3],"hl":[0]},{"label":"merged so far","arr":["-"]}],"bw":34},"text":"Two sorted halves. We compare the front elements and always take the smaller one. Cross inversions so far: **0**."},{"fig":{"rows":[{"label":"left (sorted)","arr":[2,4,5],"hl":[0]},{"label":"right (sorted)","arr":[1,3],"hl":[1]},{"label":"merged so far","arr":[1,2,3,4,5]}],"bw":34},"text":"1 < 2, so take **1** from the right. It jumps ahead of the **3** left elements still waiting (2, 4, 5). Add 3. Cross inversions so far: **3**."},{"fig":{"rows":[{"label":"left (sorted)","arr":[2,4,5],"hl":[1]},{"label":"right (sorted)","arr":[1,3],"hl":[1]},{"label":"merged so far","arr":[1,2,3,4,5]}],"bw":34},"text":"2 ≤ 3, so take **2** from the left. No new inversions. Cross inversions so far: **3**."},{"fig":{"rows":[{"label":"left (sorted)","arr":[2,4,5],"hl":[1]},{"label":"right (sorted)","arr":[1,3],"hl":[]},{"label":"merged so far","arr":[1,2,3,4,5]}],"bw":34},"text":"3 < 4, so take **3** from the right. It jumps ahead of the **2** left elements still waiting (4, 5). Add 2. Cross inversions so far: **5**."},{"fig":{"rows":[{"label":"left (sorted)","arr":[2,4,5],"hl":[]},{"label":"right (sorted)","arr":[1,3],"hl":[]},{"label":"merged so far","arr":[1,2,3,4,5]}],"bw":34},"text":"One side is empty, so copy the rest. Merge finished: [1, 2, 3, 4, 5]. Cross inversions so far: **5**."}]},{"t":"co","kind":"notice","md":"During a merge, when an element from the **right** half is taken before elements still waiting in the left half, it forms an inversion with **every** waiting left element. That is why we add `len(left) - i`."},{"t":"trace","head":["sub-list","left sorted","right sorted","cross inversions","merged"],"rows":[["[5, 2]","[5]","[2]","1","[2, 5]"],["[1, 3]","[1]","[3]","0","[1, 3]"],["[4, 1, 3]","[4]","[1, 3]","2","[1, 3, 4]"],["[5, 2, 4, 1, 3]","[2, 5]","[1, 3, 4]","4","[1, 2, 3, 4, 5]"]],"title":"Full merge-sort count for [5, 2, 4, 1, 3]","stepper":true,"noteLast":false,"foot":"Sum of the cross counts: 7, the same as counting by hand."},{"t":"co","kind":"formula","md":"Merge-sort counting: $T(n)=2T(n/2)+O(n)=O(n\\log n)$. Brute force: $O(n^2)$.","title":"Cost"},{"t":"ex","level":"exam","title":"Significant inversions","problem":"Apr 2026 Q8: count pairs $i<j$ with $L[i]>2\\,L[j]$ in $L=[3,14,1,7,2,6]$.","asked":"Number of significant inversions.","idea":"Same hand method, stricter test: double the later element first.","steps":["For 3: doubles of later elements are 28, 2, 14, 4, 12. Only $3>2$ works: 1 pair.","For 14: later doubles are 2, 14, 4, 12. $14>2$, $14>4$, $14>12$ work but $14>14$ does not: 3 pairs.","For 1: nothing is smaller. 0.","For 7: later doubles are 4, 12. $7>4$ works: 1 pair.","For 2: later double is 12. $2>12$ no. 0."],"ans":"5","mistake":"Counting $(14,7)$: $14>14$ is false, the test is strict."},{"t":"co","kind":"warn","md":"Do **not** count a pair twice, do not count pairs with $i>j$, and equal numbers are **not** inversions because $L[i]>L[j]$ must be strict."},{"t":"table","head":["Idea","Condition","Counts equal values?","Max for $n$","Example on $[3,1,2]$"],"rows":[["inversion","$i<j$ and $L[i]>L[j]$","no","$n(n-1)/2$","2 pairs: (3,1), (3,2)"],["significant inversion","$i<j$ and $L[i]>2L[j]$","no","less than $n(n-1)/2$","1 pair: (3,1)"],["sorted order pair","$i<j$ and $L[i]<L[j]$","—","—","(1,2)"],["equal pair","$L[i]=L[j]$","**never** an inversion","—","none"]]},{"t":"fig","bar":{"labels":["sorted 1..6","[2,1,4,3,6,5]","[3,5,1,6,2,4]","reversed"],"values":[0,3,8,15],"title":"Inversions measure how unsorted a list is","xlabel":"list","hl":[3]},"caption":"Inversion count for three lists of 6 distinct numbers: sorted, mixed and reversed."},{"t":"p","md":"**Why the maximum is $n(n-1)/2$.** There are $\\binom n2$ pairs of positions $i<j$. A pair is an inversion or it is not, so the count cannot exceed the number of pairs. The reversed list makes every pair an inversion. **Average.** In a random arrangement of distinct numbers each pair is in the wrong order with probability $\\tfrac12$ (by symmetry), so the average count is $\\dfrac12\\binom n2=\\dfrac{n(n-1)}{4}$. [ADDED] "},{"t":"co","kind":"def","md":"**Link to bubble sort ([ADDED] ).** One swap of two **adjacent** elements that are out of order removes **exactly one** inversion. So the number of swaps bubble sort makes equals the number of inversions. Sorted list: 0 swaps. Reversed list: $n(n-1)/2$ swaps.","title":"Why inversions matter"},{"t":"co","kind":"tip","md":"**Mnemonic \"STR\": Smaller To the Right.** For every element, count the smaller ones on its right. Add. Never look left.","title":"Memory trick"},{"t":"table","head":["List","Inversions","Reason"],"rows":[["$[1,2,3,4]$","0","already sorted"],["$[2,1,4,3]$","2","two adjacent swaps needed"],["$[4,3,2,1]$","6","reversed: $4\\cdot3/2$"],["$[2,2,1]$","2","$(2,1)$ twice; $(2,2)$ is not an inversion"],["$[3,1,4,2]$","3","(3,1), (3,2), (4,2)"]]},{"t":"ex","level":"exam","title":"[ADDED] Tricky: duplicates and a swap","problem":"List $[2,2,1]$. (a) Number of inversions. (b) After swapping the **last two** elements, how does the count change?","asked":"Counts.","idea":"Equal values are not inversions.","steps":["(a) Pairs: (2,2): equal, no. (2,1): yes. (2,1): yes. Total 2.","(b) Swap last two: $[2,1,2]$. Pairs: (2,1) yes, (2,2) no, (1,2) no. Total 1.","Swapping an out-of-order adjacent pair removed one inversion, as the bubble-sort link predicts."],"ans":"(a) 2, (b) 1","mistake":"Counting the equal pair (2,2)."},{"t":"ex","level":"exam","title":"[ADDED] Merge-sort counting on a new list","problem":"Count inversions of $[4,3,2,1]$ with the merge method.","asked":"Total inversions.","idea":"Split, count inside each half, add the cross count.","steps":["Left $[4,3]$: 1 inversion. Right $[2,1]$: 1 inversion. After sorting: left $[3,4]$, right $[1,2]$.","Merge: 1 is smaller than both waiting left elements (3, 4): +2. 2 is smaller than both: +2. Cross total 4.","Total $=1+1+4=6=\\binom42$."],"ans":"6"}],"remember":["Inversion: $i<j$ and $L[i]>L[j]$. Count smaller elements **to the right** of each element.","Max inversions $=n(n-1)/2$ (reverse-sorted). Min length for $k$: smallest $n$ with $n(n-1)/2\\ge k$.","Merge-sort counting is $O(n\\log n)$; brute force is $O(n^2)$."],"quiz":[{"id":"dc-q16","concept":"Hand count","type":"SA","stem":"Count the inversions in $[3,1,2]$.","num":{"ans":2,"tol":0},"diff":"easy","explain":"3>1 and 3>2 give 2. The pair (1,2) is in order.","sec":"inv"},{"id":"dc-q17","concept":"Max","type":"SA","stem":"What is the maximum number of inversions in a list of 9 distinct numbers?","num":{"ans":36,"tol":0},"diff":"easy","explain":"$9\\cdot8/2=36$.","sec":"inv"},{"id":"dc-q18","concept":"Min length","type":"SA","stem":"Smallest length of a list that can have exactly 28 inversions?","num":{"ans":8,"tol":0},"diff":"medium","explain":"$8\\cdot7/2=28$, and $7\\cdot6/2=21<28$.","sec":"inv"},{"id":"dc-q19","concept":"Cost","type":"MCQ","stem":"What is the time to count inversions using the merge-sort method?","options":["$O(n)$","$O(n\\log n)$","$O(n^2)$","$O(\\log n)$"],"key":[1],"diff":"easy","explain":"Merge sort recurrence $2T(n/2)+O(n)$.","why":{"A":"","B":"Correct.","C":"That is brute force.","D":""},"sec":"inv"},{"id":"dc-q20","concept":"Cross count","type":"SA","stem":"Merge left $[3,6]$ with right $[1,2,7]$. How many cross inversions are counted?","num":{"ans":4,"tol":0},"diff":"medium","explain":"1 jumps over 3 and 6 (2), 2 jumps over 3 and 6 (2), 7 jumps over nothing. Total 4.","sec":"inv"},{"id":"dc-q53","concept":"Duplicates","type":"SA","stem":"Inversions in $[3,3,1]$?","num":{"ans":2,"tol":0},"diff":"medium","explain":"(3,1) twice. (3,3) is equal, not an inversion.","sec":"inv"},{"id":"dc-q54","concept":"Average","type":"SA","stem":"Average number of inversions over all orderings of 6 distinct numbers?","num":{"ans":7.5,"tol":0.01},"diff":"hard","explain":"$6\\cdot5/4=7.5$.","sec":"inv"}]},{"id":"qs","title":"Quick Select: find the $k$-th smallest without sorting","studying":"Partition around a pivot, then keep only the side that contains the answer.","why":"12 PYQs (36 marks) ask about Quick Select and Median of Medians: its code (`mystery`), its recurrence and its best and worst cases.","plain":"Choose a pivot, split smaller and larger around it, and look only in the side where the answer lives.","blocks":[{"t":"p","md":"**Problem.** Given an unsorted list, find its $k$-th smallest element ($k=1$ is the minimum, $k=n$ the maximum). Sorting everything costs $O(n\\log n)$. Quick Select does better by throwing half the list away each time (on a good day)."},{"t":"co","kind":"analogy","md":"You want the 3rd shortest student in a line. Pick one student as a marker. Ask everyone to step to the left of the marker if shorter, right if taller. Now if 4 students stand on the left, the marker is the 5th shortest. Your 3rd shortest is somewhere in the left group, so you can ignore everyone else."},{"t":"co","kind":"def","md":"**Partition** with pivot $p$ rearranges the list so all elements $\\le p$ come first, then $p$, then all elements $>p$. After it, the pivot is at its **final sorted position**."},{"t":"frames","title":"Partition [9, 4, 7, 1, 8, 3, 6] with the first element 9 as pivot","frames":[{"fig":{"rows":[{"label":"list","arr":[9,4,7,1,8,3,6],"hl":[0]}],"bw":40},"text":"Pivot = first element = **9** (yellow). Boundary index `i = 0`. We scan `j` from 1 and keep the elements ≤ pivot just after the pivot."},{"fig":{"rows":[{"label":"list","arr":[9,4,7,1,8,3,6],"hl":[0],"bad":[1]}],"bw":40},"text":"`j=1`: 4 ≤ 9, so grow the small zone: `i` becomes 1 and swap positions 1 and 1."},{"fig":{"rows":[{"label":"list","arr":[9,4,7,1,8,3,6],"hl":[0],"bad":[2]}],"bw":40},"text":"`j=2`: 7 ≤ 9, so grow the small zone: `i` becomes 2 and swap positions 2 and 2."},{"fig":{"rows":[{"label":"list","arr":[9,4,7,1,8,3,6],"hl":[0],"bad":[3]}],"bw":40},"text":"`j=3`: 1 ≤ 9, so grow the small zone: `i` becomes 3 and swap positions 3 and 3."},{"fig":{"rows":[{"label":"list","arr":[9,4,7,1,8,3,6],"hl":[0],"bad":[4]}],"bw":40},"text":"`j=4`: 8 ≤ 9, so grow the small zone: `i` becomes 4 and swap positions 4 and 4."},{"fig":{"rows":[{"label":"list","arr":[9,4,7,1,8,3,6],"hl":[0],"bad":[5]}],"bw":40},"text":"`j=5`: 3 ≤ 9, so grow the small zone: `i` becomes 5 and swap positions 5 and 5."},{"fig":{"rows":[{"label":"list","arr":[9,4,7,1,8,3,6],"hl":[0],"bad":[6]}],"bw":40},"text":"`j=6`: 6 ≤ 9, so grow the small zone: `i` becomes 6 and swap positions 6 and 6."},{"fig":{"rows":[{"label":"list","arr":[6,4,7,1,8,3,9],"hl":[6]}],"bw":40},"text":"Finally swap the pivot into position `i = 6`. Everything left of it is ≤ 9, everything right of it is > 9. The pivot is now at its **final sorted position** (index 6, so it is the 7th smallest)."}]},{"t":"code","code":"def partition(L, lower, upper):\n    pivot = L[lower]\n    i = lower\n    for j in range(lower + 1, upper + 1):\n        if L[j] <= pivot:\n            i += 1\n            L[i], L[j] = L[j], L[i]\n    L[lower], L[i] = L[i], L[lower]\n    return i","lex":[["2","The pivot is the first element of the range."],["3","`i` marks the end of the zone of elements that are ≤ pivot."],["4","Scan every other position `j`."],["5-7","If `L[j]` is small, grow the small zone by one and swap it in."],["8","Put the pivot just after the small zone, which is its final position."],["9","Return the pivot position."]],"title":"partition (first element as pivot): exactly what the 2022 passage describes"},{"t":"p","md":"Now the main function from the Jul 2022 comprehension PYQ."},{"t":"code","code":"def mystery(L, lower, upper, k):\n    if (k > 0 and k <= upper - lower + 1):\n        pos = partition(L, lower, upper)\n        if (pos - lower == k - 1):\n            return L[pos]\n        if (pos - lower > k - 1):\n            return mystery(L, lower, pos - 1, k)\n        else:\n            return mystery(L, pos + 1, upper, k - pos + lower - 1)","lex":[["2","$k$ must be a valid rank inside the current range."],["3","Partition. `pos` is where the pivot lands."],["4-5","`pos - lower` elements are before the pivot, so the pivot has rank `pos - lower + 1`. If that equals $k$, we found it."],["6-7","The pivot rank is too big: the answer is in the left part, same $k$."],["8-9","The pivot rank is too small: the answer is in the right part. We discard the pivot and the `pos - lower` elements before it, so $k$ drops by `pos - lower + 1`."]],"title":"mystery = Quick Select"},{"t":"trace","head":["step","sub-list after partition","`pos`","current $k$","decision"],"rows":[["1","[6, 4, 7, 1, 8, 3, 9]","6","3","pos-lower = 6 > k-1 = 2: search the left part, same k"],["2","[3, 4, 1, 6, 8, 7]","3","3","pos-lower = 3 > k-1 = 2: search the left part, same k"],["3","[1, 3, 4]","1","3","pos-lower = 1 < k-1 = 2: search the right part, k becomes 1"],["4","[4]","2","1","pos-lower = 0 = k-1: return L[2] = 4"]],"title":"Run on [9, 4, 7, 1, 8, 3, 6], k = 3","stepper":true,"noteLast":false,"foot":"Result: **4**, the 3rd smallest element."},{"t":"co","kind":"formula","md":"**Best / average case:** the pivot splits the list roughly in half, so $T(n)=T(n/2)+O(n)$, which is $n+n/2+n/4+\\dots=2n=O(n)$.  **Worst case:** the pivot is always the smallest or largest, so $T(n)=T(n-1)+O(n)=n+(n-1)+\\dots+1=O(n^2)$.","title":"Quick Select cost"},{"t":"fig","multi":[{"bar":{"labels":["1","2","3","4","5"],"values":[16,8,4,2,1],"title":"Balanced pivot: 16+8+4+2+1 = 31","xlabel":"step","color":"#1c9a6c"},"cap":"Total 31, about $2n$: linear."},{"bar":{"labels":["1","2","3","4","5","6","7","8"],"values":[16,15,14,13,12,11,10,9],"title":"Worst pivot: 16+15+…","xlabel":"step (first 8 of 16)","color":"#d0463b"},"cap":"Total 136, about $n^2/2$: quadratic."}],"caption":"Work per step when each partition throws away half (good luck) versus one element (bad luck). Same list size $n=16$."},{"t":"trace","head":["$n$","comparisons (sorted input, last element wanted)","$n(n-1)/2$"],"rows":[["4","6","6"],["8","28","28"],["16","120","120"],["32","496","496"]],"title":"Measured worst case","stepper":false,"noteLast":false,"foot":"Running the real function on sorted input gives exactly $n(n-1)/2$."},{"t":"co","kind":"warn","md":"$k$-th **largest** of $n$ elements is the $(n-k+1)$-th **smallest**. Questions in the PYQs ask \"kth largest\"; the algorithm is the same."},{"t":"ex","level":"exam","title":"Which case is Quick Select linear?","problem":"State when Quick Select is $O(n)$ and when it is $O(n^2)$.","steps":["Linear **on average**, because a random pivot splits the list into reasonable parts most of the time.","$O(n^2)$ in the **worst case**, if the pivot is always the minimum or maximum (for example a sorted list with the first element as pivot).","To guarantee $O(n)$ in the worst case use Median of Medians for the pivot (next section)."],"ans":"Average $O(n)$, worst $O(n^2)$."},{"t":"fig","svg":"<svg viewBox=\"0 0 640 235\" role=\"img\" aria-label=\"quick select flow\" style=\"max-width:640px\"><defs><marker id=\"fa\" viewBox=\"0 0 10 10\" refX=\"9\" refY=\"5\" markerWidth=\"8\" markerHeight=\"8\" orient=\"auto\"><path d=\"M0 0L10 5L0 10z\" fill=\"#667088\"/></marker></defs><line x1=\"320.0\" y1=\"49.0\" x2=\"320.0\" y2=\"77.0\" stroke=\"#667088\" stroke-width=\"1.8\" marker-end=\"url(#fa)\"/><line x1=\"210.0\" y1=\"102.0\" x2=\"193.0\" y2=\"195.0\" stroke=\"#667088\" stroke-width=\"1.8\" marker-end=\"url(#fa)\"/><text x=\"201.5\" y=\"143.5\" text-anchor=\"middle\" font-size=\"10.5\" fill=\"var(--mute)\" font-style=\"italic\">equal</text><line x1=\"320.0\" y1=\"124.0\" x2=\"320.0\" y2=\"167.0\" stroke=\"#667088\" stroke-width=\"1.8\" marker-end=\"url(#fa)\"/><text x=\"320.0\" y=\"140.5\" text-anchor=\"middle\" font-size=\"10.5\" fill=\"var(--mute)\" font-style=\"italic\">bigger</text><line x1=\"430.0\" y1=\"102.0\" x2=\"447.0\" y2=\"195.0\" stroke=\"#667088\" stroke-width=\"1.8\" marker-end=\"url(#fa)\"/><text x=\"438.5\" y=\"143.5\" text-anchor=\"middle\" font-size=\"10.5\" fill=\"var(--mute)\" font-style=\"italic\">smaller</text><rect x=\"210\" y=\"5\" width=\"220\" height=\"44\" rx=\"9\" fill=\"color-mix(in srgb,#2f6fdf 12%,var(--card))\" stroke=\"#2f6fdf\" stroke-width=\"2\"/><text x=\"320.0\" y=\"24.0\" text-anchor=\"middle\" font-size=\"12\" font-weight=\"700\" fill=\"var(--ink)\">Pick a pivot, partition</text><text x=\"320.0\" y=\"38.0\" text-anchor=\"middle\" font-size=\"10.5\" font-weight=\"400\" fill=\"var(--ink)\">cost O(n)</text><rect x=\"210\" y=\"80\" width=\"220\" height=\"44\" rx=\"9\" fill=\"color-mix(in srgb,#c9811a 12%,var(--card))\" stroke=\"#c9811a\" stroke-width=\"2\"/><text x=\"320.0\" y=\"99.0\" text-anchor=\"middle\" font-size=\"12\" font-weight=\"700\" fill=\"var(--ink)\">Pivot rank r = pos - lower + 1</text><text x=\"320.0\" y=\"113.0\" text-anchor=\"middle\" font-size=\"10.5\" font-weight=\"400\" fill=\"var(--ink)\">compare r with k</text><rect x=\"20\" y=\"170\" width=\"170\" height=\"50\" rx=\"9\" fill=\"color-mix(in srgb,#1c9a6c 12%,var(--card))\" stroke=\"#1c9a6c\" stroke-width=\"2\"/><text x=\"105.0\" y=\"185.0\" text-anchor=\"middle\" font-size=\"12\" font-weight=\"700\" fill=\"var(--ink)\">r = k</text><text x=\"105.0\" y=\"199.0\" text-anchor=\"middle\" font-size=\"10.5\" font-weight=\"400\" fill=\"var(--ink)\">return pivot</text><text x=\"105.0\" y=\"213.0\" text-anchor=\"middle\" font-size=\"10.5\" font-weight=\"400\" fill=\"var(--ink)\">DONE</text><rect x=\"235\" y=\"170\" width=\"170\" height=\"50\" rx=\"9\" fill=\"color-mix(in srgb,#b04a8f 12%,var(--card))\" stroke=\"#b04a8f\" stroke-width=\"2\"/><text x=\"320.0\" y=\"185.0\" text-anchor=\"middle\" font-size=\"12\" font-weight=\"700\" fill=\"var(--ink)\">r > k</text><text x=\"320.0\" y=\"199.0\" text-anchor=\"middle\" font-size=\"10.5\" font-weight=\"400\" fill=\"var(--ink)\">search LEFT part</text><text x=\"320.0\" y=\"213.0\" text-anchor=\"middle\" font-size=\"10.5\" font-weight=\"400\" fill=\"var(--ink)\">same k</text><rect x=\"450\" y=\"170\" width=\"170\" height=\"50\" rx=\"9\" fill=\"color-mix(in srgb,#d0463b 12%,var(--card))\" stroke=\"#d0463b\" stroke-width=\"2\"/><text x=\"535.0\" y=\"185.0\" text-anchor=\"middle\" font-size=\"12\" font-weight=\"700\" fill=\"var(--ink)\">r < k</text><text x=\"535.0\" y=\"199.0\" text-anchor=\"middle\" font-size=\"10.5\" font-weight=\"400\" fill=\"var(--ink)\">search RIGHT part</text><text x=\"535.0\" y=\"213.0\" text-anchor=\"middle\" font-size=\"10.5\" font-weight=\"400\" fill=\"var(--ink)\">k = k - r</text></svg>","caption":"Decision flow of Quick Select. One partition, one comparison, then keep **one** side only."},{"t":"table","head":["Method","Pivot rule","Best / average","Worst","Extra space","Note"],"rows":[["Sort, then index","—","$O(n\\log n)$","$O(n\\log n)$","$O(1)$ or $O(n)$","does more work than needed"],["**Quick Select**, first-element pivot","first element","$O(n)$","$O(n^2)$ (sorted input)","$O(1)$ (loop) / stack","PYQ `mystery`"],["Quick Select, random pivot (A.)","random element","$O(n)$ expected","$O(n^2)$ (unlikely)","—","improves the **expected** time, not the worst case"],["**Fast Select**: Quick Select + Median of Medians","MoM","$O(n)$","$O(n)$","$O(n)$","guaranteed linear; big constant"],["Max-heap of size $k$ (A.)","—","$O(n\\log k)$","$O(n\\log k)$","$O(k)$","scans all $n$ items"]]},{"t":"p","md":"**Why average $O(n)$?** If each partition cuts the list roughly in half the total work is $n+\\frac n2+\\frac n4+\\dots<2n$ (a geometric series). **Why worst $O(n^2)$?** If each pivot is the minimum or maximum the sizes are $n, n-1, n-2,\\dots$ and the total is $n+(n-1)+\\dots+1=n(n+1)/2$."},{"t":"table","head":["Question says","Ask the algorithm for","Reason"],"rows":[["$k$-th smallest","rank $k$","as is"],["$k$-th largest of $n$","rank $n-k+1$ (smallest)","largest is the $n$-th smallest"],["median of $n$ (odd)","rank $(n+1)/2$","middle"],["minimum","rank 1","—"],["maximum","rank $n$","—"]]},{"t":"ex","level":"exam","title":"[ADDED] Trace for the 2nd largest","problem":"Find the 2nd largest of $[9,4,7,1,8,3,6]$ by Quick Select.","asked":"The value.","idea":"2nd largest of 7 elements = rank $7-2+1=6$.","steps":["Partition around 9: pivot ends at position 6 (rank 7). Rank 7 > 6: search the left part $[6,4,7,1,8,3]$ with the same $k=6$.","Partition around 6: left part is $[3,4,1]$ and the pivot sits at rank 4. $4<6$: search the right part with $k=6-4=2$.","Right part is $[8,7]$ with $k=2$. Partition it around 8: 7 goes left, so the pivot 8 has rank $r=2$. Since $r=k$, return 8.","So the 2nd largest is **8**."],"ans":"8","mistake":"Asking for rank 2 instead of rank 6."},{"t":"co","kind":"tip","md":"**Recognition cues.** \"`pos - lower`\" and \"`k - pos + lower - 1`\" in code = Quick Select. \"worst case becomes $O(n)$\" = Median of Medians. \"expected linear\" = random pivot.","title":"Spot it in the exam"}],"remember":["After partition the pivot is at its **final sorted position**.","Rank of pivot $=\\text{pos}-\\text{lower}+1$. Compare it with $k$: equal → done; bigger → left, same $k$; smaller → right, $k$ reduced.","Average $O(n)$. Worst case $O(n^2)$ ($T(n-1)+O(n)$)."],"quiz":[{"id":"dc-q21","concept":"Which side","type":"MCQ","stem":"After partition the pivot has rank 7 in the current range and we want $k=4$. Where do we search?","options":["Right side, with $k=4$","Left side, with $k=4$","Left side, with $k=3$","We return the pivot"],"key":[1],"diff":"easy","explain":"The pivot is the 7th smallest, so the 4th smallest is smaller than the pivot: in the left side, and $k$ is unchanged.","why":{"A":"","B":"Correct.","C":"$k$ only changes when going right.","D":""},"sec":"qs"},{"id":"dc-q22","concept":"New k","type":"SA","stem":"Rank of pivot is 3 and we want $k=8$. After going right, what is the new $k$?","num":{"ans":5,"tol":0},"diff":"easy","explain":"The 3 smallest elements (including the pivot) are discarded: $k=8-3=5$.","sec":"qs"},{"id":"dc-q23","concept":"Worst case","type":"MCQ","stem":"Which input makes Quick Select with first-element pivot take $O(n^2)$ time?","options":["A random list","An already sorted list","A list of all equal numbers","A list of length 1"],"key":[1],"diff":"easy","explain":"On a sorted list the first element is the minimum every time, so each partition removes only one element.","why":{"A":"Random is the typical (good) case.","B":"Correct.","C":"Not the standard worst-case input here.","D":""},"sec":"qs"},{"id":"dc-q24","concept":"k-th largest","type":"MCQ","stem":"The 2nd largest element of a list of 10 distinct numbers is the ___ smallest.","options":["2nd","8th","9th","10th"],"key":[2],"diff":"easy","explain":"$n-k+1=10-2+1=9$.","why":{"A":"","B":"","C":"Correct: rank 9 from the bottom is rank 2 from the top.","D":""},"sec":"qs"},{"id":"dc-q55","concept":"k-th largest","type":"SA","stem":"The 3rd largest in a list of 10 distinct numbers is the ___-th smallest.","num":{"ans":8,"tol":0},"diff":"easy","explain":"$10-3+1=8$.","sec":"qs"},{"id":"dc-q56","concept":"Random pivot","type":"MCQ","stem":"A random pivot improves which time of Quick Select?","options":["worst case to $O(n)$","expected time to $O(n)$","nothing","space only"],"key":[1],"diff":"easy","explain":"Random pivots make a bad split unlikely, so the expected time is linear, but a worst case still exists.","why":{"A":"","B":"Correct.","C":"","D":""},"sec":"qs"}]},{"id":"mom","title":"Median of Medians: a pivot you can trust","studying":"How Median of Medians (MoM) picks a good pivot, how to dry-run the code, and why it makes Quick Select $O(n)$ in the worst case.","why":"MoM appears in code-output questions (two PYQs) and in \"what is its recurrence / complexity\" questions. Both are easy marks once you can do the dry run.","plain":"Cut into blocks of 5, take each block's median, then take the median of those medians. The exact median of the medians is never near the ends; the short exam code only approximates it.","blocks":[{"t":"p","md":"A random pivot can be unlucky. **Median of Medians** aims for a pivot in the middle part of the sorted order. The **exact** median of the block medians is guaranteed to land there, so the bad worst case disappears. The short exam code below only approximates that median, so its own pivot carries no such guarantee."},{"t":"co","kind":"def","md":"**MoM pivot.** (1) Cut the list into blocks of 5 (the last block may be shorter). (2) Sort each block and take its middle element. (3) Collect those medians into a new list. (4) Repeat on that list until at most 5 remain, then sort it and take the middle. The final value is the pivot."},{"t":"code","code":"def MoM(L):\n    if len(L) <= 5:\n        L.sort()\n        return L[len(L)//2]\n    M = []\n    for i in range(0, len(L), 5):\n        X = L[i:i+5]\n        X.sort()\n        M.append(X[len(X)//2])\n    return MoM(M)","lex":[["2-4","Base case: at most 5 items. Sort them and return the middle one, index `len(L)//2`."],["5","`M` will hold the block medians."],["6","Step through the list in blocks of 5 (`range(0, len(L), 5)`)."],["7","`X` is the current block: the slice `L[i:i+5]`, which is shorter for the last block."],["8-9","Sort the block and keep its middle element, index `len(X)//2`."],["10","Recurse on the list of medians."]],"title":"MoM from the Aug 2025 PYQ, with indexes safe for short blocks"},{"t":"frames","title":"Dry run of MoM on a 12-item list","frames":[{"fig":{"rows":[{"label":"block 1","arr":[5,9,14,22,31],"hl":[2]},{"label":"block 2","arr":[2,7,11,18,26],"hl":[2]},{"label":"block 3","arr":[3,16],"hl":[1]}],"bw":36},"text":"**Round 1.** The list has 12 items, more than 5. Cut it into blocks of 5 in the order given, sort each block, and keep the middle (yellow). Medians list: **[14, 11, 16]**."},{"fig":{"rows":[{"label":"final list","arr":[11,14,16],"hl":[1]}],"bw":40},"text":"**Round 2.** Only 3 items left, so sort and take the middle: **14**. MoM returns 14."}]},{"t":"trace","head":["round","block","as in the list","sorted","median kept"],"rows":[["1","block 1","[22, 5, 14, 9, 31]","[5, 9, 14, 22, 31]","14"],["1","block 2","[7, 18, 2, 26, 11]","[2, 7, 11, 18, 26]","11"],["1","block 3","[3, 16]","[3, 16]","16"],["1","medians list","-","-","[14, 11, 16]"],["2","final (≤5 items)","[14, 11, 16]","[11, 14, 16]","14"]],"title":"The same dry run as a table","stepper":true,"noteLast":false,"foot":"MoM returns **14**. Note that it is not the exact median of the 12 numbers; it is a *good pivot*."},{"t":"co","kind":"warn","md":"**Read the index rule in the code.** The Aug 2025 question's code uses index `2`; the code above and the Apr 2026 code use `len(X)//2`. For blocks of 5 they agree. For a short last block they can differ: a block of 4 gives `4//2 = 2` (same), but a block of 2 has no index `2`, while `2//2 = 1` works."},{"t":"p","md":"**Why is it a good pivot?** Look at the picture. Sort each block of 5 (columns, smallest at the top). Order the columns by their medians. The pivot is the middle column's median (yellow)."},{"t":"fig","svg":"<svg viewBox=\"0 0 378 240\" role=\"img\" aria-label=\"Why the median of medians is a good pivot\"><rect x=\"50\" y=\"10\" width=\"44\" height=\"36\" fill=\"#fde4cf\" stroke=\"#667088\"/><text x=\"72\" y=\"33\" text-anchor=\"middle\" font-size=\"13\" font-weight=\"700\" fill=\"#222\">2</text><rect x=\"50\" y=\"46\" width=\"44\" height=\"36\" fill=\"#fde4cf\" stroke=\"#667088\"/><text x=\"72\" y=\"69\" text-anchor=\"middle\" font-size=\"13\" font-weight=\"700\" fill=\"#222\">9</text><rect x=\"50\" y=\"82\" width=\"44\" height=\"36\" fill=\"#fde4cf\" stroke=\"#667088\"/><text x=\"72\" y=\"105\" text-anchor=\"middle\" font-size=\"13\" font-weight=\"700\" fill=\"#222\">21</text><rect x=\"50\" y=\"118\" width=\"44\" height=\"36\" fill=\"var(--card)\" stroke=\"#667088\"/><text x=\"72\" y=\"141\" text-anchor=\"middle\" font-size=\"13\" font-weight=\"700\" fill=\"var(--ink)\">86</text><rect x=\"50\" y=\"154\" width=\"44\" height=\"36\" fill=\"var(--card)\" stroke=\"#667088\"/><text x=\"72\" y=\"177\" text-anchor=\"middle\" font-size=\"13\" font-weight=\"700\" fill=\"var(--ink)\">95</text><rect x=\"94\" y=\"10\" width=\"44\" height=\"36\" fill=\"#fde4cf\" stroke=\"#667088\"/><text x=\"116\" y=\"33\" text-anchor=\"middle\" font-size=\"13\" font-weight=\"700\" fill=\"#222\">17</text><rect x=\"94\" y=\"46\" width=\"44\" height=\"36\" fill=\"#fde4cf\" stroke=\"#667088\"/><text x=\"116\" y=\"69\" text-anchor=\"middle\" font-size=\"13\" font-weight=\"700\" fill=\"#222\">31</text><rect x=\"94\" y=\"82\" width=\"44\" height=\"36\" fill=\"#fde4cf\" stroke=\"#667088\"/><text x=\"116\" y=\"105\" text-anchor=\"middle\" font-size=\"13\" font-weight=\"700\" fill=\"#222\">48</text><rect x=\"94\" y=\"118\" width=\"44\" height=\"36\" fill=\"var(--card)\" stroke=\"#667088\"/><text x=\"116\" y=\"141\" text-anchor=\"middle\" font-size=\"13\" font-weight=\"700\" fill=\"var(--ink)\">70</text><rect x=\"94\" y=\"154\" width=\"44\" height=\"36\" fill=\"var(--card)\" stroke=\"#667088\"/><text x=\"116\" y=\"177\" text-anchor=\"middle\" font-size=\"13\" font-weight=\"700\" fill=\"var(--ink)\">76</text><rect x=\"138\" y=\"10\" width=\"44\" height=\"36\" fill=\"#fde4cf\" stroke=\"#667088\"/><text x=\"160\" y=\"33\" text-anchor=\"middle\" font-size=\"13\" font-weight=\"700\" fill=\"#222\">20</text><rect x=\"138\" y=\"46\" width=\"44\" height=\"36\" fill=\"#fde4cf\" stroke=\"#667088\"/><text x=\"160\" y=\"69\" text-anchor=\"middle\" font-size=\"13\" font-weight=\"700\" fill=\"#222\">30</text><rect x=\"138\" y=\"82\" width=\"44\" height=\"36\" fill=\"#fde4cf\" stroke=\"#667088\"/><text x=\"160\" y=\"105\" text-anchor=\"middle\" font-size=\"13\" font-weight=\"700\" fill=\"#222\">50</text><rect x=\"138\" y=\"118\" width=\"44\" height=\"36\" fill=\"var(--card)\" stroke=\"#667088\"/><text x=\"160\" y=\"141\" text-anchor=\"middle\" font-size=\"13\" font-weight=\"700\" fill=\"var(--ink)\">67</text><rect x=\"138\" y=\"154\" width=\"44\" height=\"36\" fill=\"var(--card)\" stroke=\"#667088\"/><text x=\"160\" y=\"177\" text-anchor=\"middle\" font-size=\"13\" font-weight=\"700\" fill=\"var(--ink)\">82</text><rect x=\"182\" y=\"10\" width=\"44\" height=\"36\" fill=\"#fde4cf\" stroke=\"#667088\"/><text x=\"204\" y=\"33\" text-anchor=\"middle\" font-size=\"13\" font-weight=\"700\" fill=\"#222\">2</text><rect x=\"182\" y=\"46\" width=\"44\" height=\"36\" fill=\"#fde4cf\" stroke=\"#667088\"/><text x=\"204\" y=\"69\" text-anchor=\"middle\" font-size=\"13\" font-weight=\"700\" fill=\"#222\">34</text><rect x=\"182\" y=\"82\" width=\"44\" height=\"36\" fill=\"#fff1a1\" stroke=\"#667088\"/><text x=\"204\" y=\"105\" text-anchor=\"middle\" font-size=\"13\" font-weight=\"700\" fill=\"#222\">61</text><rect x=\"182\" y=\"118\" width=\"44\" height=\"36\" fill=\"#d5f0e3\" stroke=\"#667088\"/><text x=\"204\" y=\"141\" text-anchor=\"middle\" font-size=\"13\" font-weight=\"700\" fill=\"#222\">71</text><rect x=\"182\" y=\"154\" width=\"44\" height=\"36\" fill=\"#d5f0e3\" stroke=\"#667088\"/><text x=\"204\" y=\"177\" text-anchor=\"middle\" font-size=\"13\" font-weight=\"700\" fill=\"#222\">78</text><rect x=\"226\" y=\"10\" width=\"44\" height=\"36\" fill=\"var(--card)\" stroke=\"#667088\"/><text x=\"248\" y=\"33\" text-anchor=\"middle\" font-size=\"13\" font-weight=\"700\" fill=\"var(--ink)\">25</text><rect x=\"226\" y=\"46\" width=\"44\" height=\"36\" fill=\"var(--card)\" stroke=\"#667088\"/><text x=\"248\" y=\"69\" text-anchor=\"middle\" font-size=\"13\" font-weight=\"700\" fill=\"var(--ink)\">30</text><rect x=\"226\" y=\"82\" width=\"44\" height=\"36\" fill=\"#d5f0e3\" stroke=\"#667088\"/><text x=\"248\" y=\"105\" text-anchor=\"middle\" font-size=\"13\" font-weight=\"700\" fill=\"#222\">61</text><rect x=\"226\" y=\"118\" width=\"44\" height=\"36\" fill=\"#d5f0e3\" stroke=\"#667088\"/><text x=\"248\" y=\"141\" text-anchor=\"middle\" font-size=\"13\" font-weight=\"700\" fill=\"#222\">70</text><rect x=\"226\" y=\"154\" width=\"44\" height=\"36\" fill=\"#d5f0e3\" stroke=\"#667088\"/><text x=\"248\" y=\"177\" text-anchor=\"middle\" font-size=\"13\" font-weight=\"700\" fill=\"#222\">92</text><rect x=\"270\" y=\"10\" width=\"44\" height=\"36\" fill=\"var(--card)\" stroke=\"#667088\"/><text x=\"292\" y=\"33\" text-anchor=\"middle\" font-size=\"13\" font-weight=\"700\" fill=\"var(--ink)\">20</text><rect x=\"270\" y=\"46\" width=\"44\" height=\"36\" fill=\"var(--card)\" stroke=\"#667088\"/><text x=\"292\" y=\"69\" text-anchor=\"middle\" font-size=\"13\" font-weight=\"700\" fill=\"var(--ink)\">51</text><rect x=\"270\" y=\"82\" width=\"44\" height=\"36\" fill=\"#d5f0e3\" stroke=\"#667088\"/><text x=\"292\" y=\"105\" text-anchor=\"middle\" font-size=\"13\" font-weight=\"700\" fill=\"#222\">61</text><rect x=\"270\" y=\"118\" width=\"44\" height=\"36\" fill=\"#d5f0e3\" stroke=\"#667088\"/><text x=\"292\" y=\"141\" text-anchor=\"middle\" font-size=\"13\" font-weight=\"700\" fill=\"#222\">71</text><rect x=\"270\" y=\"154\" width=\"44\" height=\"36\" fill=\"#d5f0e3\" stroke=\"#667088\"/><text x=\"292\" y=\"177\" text-anchor=\"middle\" font-size=\"13\" font-weight=\"700\" fill=\"#222\">82</text><rect x=\"314\" y=\"10\" width=\"44\" height=\"36\" fill=\"var(--card)\" stroke=\"#667088\"/><text x=\"336\" y=\"33\" text-anchor=\"middle\" font-size=\"13\" font-weight=\"700\" fill=\"var(--ink)\">9</text><rect x=\"314\" y=\"46\" width=\"44\" height=\"36\" fill=\"var(--card)\" stroke=\"#667088\"/><text x=\"336\" y=\"69\" text-anchor=\"middle\" font-size=\"13\" font-weight=\"700\" fill=\"var(--ink)\">61</text><rect x=\"314\" y=\"82\" width=\"44\" height=\"36\" fill=\"#d5f0e3\" stroke=\"#667088\"/><text x=\"336\" y=\"105\" text-anchor=\"middle\" font-size=\"13\" font-weight=\"700\" fill=\"#222\">75</text><rect x=\"314\" y=\"118\" width=\"44\" height=\"36\" fill=\"#d5f0e3\" stroke=\"#667088\"/><text x=\"336\" y=\"141\" text-anchor=\"middle\" font-size=\"13\" font-weight=\"700\" fill=\"#222\">78</text><rect x=\"314\" y=\"154\" width=\"44\" height=\"36\" fill=\"#d5f0e3\" stroke=\"#667088\"/><text x=\"336\" y=\"177\" text-anchor=\"middle\" font-size=\"13\" font-weight=\"700\" fill=\"#222\">81</text><text x=\"45\" y=\"24\" text-anchor=\"end\" font-size=\"11\" fill=\"var(--mute)\">small</text><text x=\"45\" y=\"178\" text-anchor=\"end\" font-size=\"11\" fill=\"var(--mute)\">large</text><text x=\"189\" y=\"232\" text-anchor=\"middle\" font-size=\"11.5\" fill=\"var(--mute)\">each column = one sorted block of 5; columns ordered by their medians (middle row)</text></svg>","explain":"Every green cell is $\\ge$ pivot for sure: it is in a column whose median is $\\ge$ pivot (the middle column and everything to its right) and it is at or below its column median (at least as large). Counting: 12 of the 35 cells are green, which is at least $0.3n=10.5$. By symmetry at least 12 cells are orange. So the pivot has at least 30 percent of the elements on each side and **at most 70 percent** on either side (here 23 of 35).","caption":"Green cells are all at least the pivot. Orange cells are all at most the pivot."},{"t":"co","kind":"formula","md":"Each side has at most $\\dfrac{7n}{10}$ elements. Recurrence of Quick Select with MoM: $T(n)\\le T\\!\\left(\\dfrac n5\\right)+T\\!\\left(\\dfrac{7n}{10}\\right)+O(n)$. The sizes add to $0.9n<n$, so $T(n)=O(n)$. Exam form: $T(n)=T(n/2)+O(n)=O(n)$.","title":"Why linear"},{"t":"co","kind":"tip","md":"**Exam facts.** Finding the median with MoM: $O(n)$. Quick Select with MoM pivot (Fast Select): $O(n)$ in the **worst** case. Plain Quick Select: $O(n)$ average, $O(n^2)$ worst."},{"t":"widget","name":"mom","title":"Median of Medians runner: type any list","props":{"list":"7,13,5,18,9,33,15,9,14,60,1,17,14,15,41,6,11,8,6,15,19,17,2,31"}},{"t":"ex","level":"exam","title":"Dry run a 12-item list","problem":"Find what `MoM` returns for $[22,5,14,9,31,7,18,2,26,11,3,16]$ (index `len(X)//2`).","asked":"The returned value.","idea":"Blocks of 5: two full blocks and one block of 2.","steps":["Block 1 sorted: 5, 9, 14, 22, 31. Median 14.","Block 2 sorted: 2, 7, 11, 18, 26. Median 11.","Block 3: `[3, 16]`, sorted 3, 16, index `2//2=1` gives 16.","Medians list: 14, 11, 16. At most 5 items: sorted 11, 14, 16, index 1 gives 14."],"ans":"14"},{"t":"p","md":"**Why blocks of 5?** Take blocks of size $b$ (odd). Half of the blocks have a median at least the pivot, and in each such block $\\frac{b+1}{2}$ elements are at least the pivot. So at least about $\\frac{b+1}{4b}n$ elements are $\\ge$ pivot, and the same for $\\le$ pivot. The larger side has at most $\\left(1-\\frac{b+1}{4b}\\right)n$ elements. Finding the median of the $n/b$ block medians costs $T(n/b)$. Total: $T(n)\\le T(n/b)+T\\!\\left(\\left(1-\\frac{b+1}{4b}\\right)n\\right)+O(n)$."},{"t":"table","head":["block size $b$","larger side at most (fraction of $n$)","$\\frac1b+$ larger side","Result"],"rows":[["3","0.6667","1.0000","$O(n\\log n)$"],["5","0.7000","0.9000","$O(n)$"],["7","0.7143","0.8571","$O(n)$"],["9","0.7222","0.8333","$O(n)$"]]},{"t":"co","kind":"notice","md":"If the two fractions **add to 1 or more**, the work per level does not shrink and we get $O(n\\log n)$. With $b=3$ the fractions are $\\frac13+\\frac23=1$: no good. With $b=5$: $\\frac15+\\frac7{10}=0.9<1$: the total work shrinks every level and $T(n)=O(n)$. That is why the algorithm uses 5. [ADDED] (Block sizes 7 and 9 also work; the textbook uses 5.)","title":"Why not 3?"},{"t":"table","head":["Fact","Count for $n=25$ (5 blocks of 5)"],"rows":[["elements in blocks whose median $\\ge$ pivot (3 blocks)","at least $3\\cdot3=9$"],["elements $\\ge$ pivot guaranteed","$9\\ge0.3\\cdot25=7.5$"],["larger side at most","$25-9=16\\le0.7\\cdot25=17.5$"]]},{"t":"co","kind":"tip","md":"**Mnemonic \"5-Mid-Mid\":** chop into **5**s, take the **mid** of each, take the **mid** of the mids. When that last mid is the **exact** median of the block medians, the pivot has about 30 percent or more of the list on each side.","title":"Memory trick"},{"t":"ex","level":"exam","title":"[ADDED] MoM on a 15-element list","problem":"`MoM` with index `len(X)//2` on $[9,1,8,2,7,3,6,4,5,15,14,13,12,11,10]$.","asked":"The returned value.","idea":"3 blocks of 5.","steps":["Block 1: $[9,1,8,2,7]$ sorted $[1,2,7,8,9]$, median 7.","Block 2: $[3,6,4,5,15]$ sorted $[3,4,5,6,15]$, median 5.","Block 3: $[14,13,12,11,10]$ sorted $[10,11,12,13,14]$, median 12.","Medians $[7,5,12]$ (3 items, at most 5): sorted $[5,7,12]$, index $3//2=1$ gives 7."],"ans":"7","mistake":"Returning the true median 8 of the whole list. MoM returns a **good pivot**, not necessarily the exact median."},{"t":"table","head":["Statement about MoM","True or false","Reason"],"rows":[["It returns the exact median","false","it returns the median of block medians"],["It runs in $O(n)$ time","true (for the pivot)","recurrence $T(n/5)+O(n)$"],["It guarantees a pivot between the 30th and 70th percentile","true for the exact median of block medians","counting argument above; the short code only approximates it, so its pivot can fall outside"],["It makes plain Quick Select $O(n)$ in the worst case","true (Fast Select)","the exact median guarantees a balanced split"],["It is used by random-pivot Quick Select","false","that picks a random element"]]}],"remember":["MoM: blocks of 5 → block medians → recurse on medians until ≤5 → take the middle.","The **exact** median of the block medians has about 30 percent or more of the elements on each side, so Quick Select recurses on at most about 70 percent.","Fast Select (Quick Select + MoM) is $O(n)$ **worst case**. Plain Quick Select worst case is $O(n^2)$."],"quiz":[{"id":"dc-q25","concept":"Dry run","type":"SA","stem":"`MoM([4, 1, 3, 5, 2])` (index 2 in the sorted list) returns:","num":{"ans":3,"tol":0},"diff":"easy","explain":"Sort to 1,2,3,4,5 and take index 2: 3.","sec":"mom"},{"id":"dc-q26","concept":"Dry run","type":"SA","stem":"Using the rule \"median of a block is `X[len(X)//2]` after sorting\", what does `MoM([9,3,7,1,5, 8,2,6,4,10])` return?","num":{"ans":6,"tol":0},"diff":"hard","explain":"Block 1 sorted 1,3,5,7,9: median 5. Block 2 sorted 2,4,6,8,10: median 6. Medians list [5, 6] has at most 5 items, so sort it and take index `2//2=1`: 6.","sec":"mom"},{"id":"dc-q27","concept":"Guarantee","type":"MCQ","stem":"The MoM pivot guarantees that each side after partition has at most about:","options":["50 percent","70 percent","90 percent","$n-1$ elements"],"key":[1],"diff":"easy","explain":"With the exact median of the block medians, about 30 percent or more are on each side, so at most about 70 percent are on the other side.","why":{"A":"Not guaranteed.","B":"Correct.","C":"Not guaranteed.","D":"That is the plain-Quick-Select worst case."},"sec":"mom"},{"id":"dc-q28","concept":"Complexity","type":"MCQ","stem":"Worst-case running time of Quick Select using MoM pivots:","options":["$O(n)$","$O(n\\log n)$","$O(n^2)$","$O(\\log n)$"],"key":[0],"diff":"easy","explain":"The recurrence $T(n/5)+T(7n/10)+O(n)$ is linear.","why":{"A":"Correct.","B":"","C":"","D":""},"sec":"mom"},{"id":"dc-q57","concept":"Dry run","type":"SA","stem":"Using `len(X)//2`, what does `MoM([5,1,4,2,3,10,9,8,7,6])` return?","num":{"ans":8,"tol":0},"diff":"hard","explain":"Blocks: $[5,1,4,2,3]$ sorted $[1,2,3,4,5]$, median 3. $[10,9,8,7,6]$ sorted $[6,7,8,9,10]$, median 8. Medians $[3,8]$ have at most 5 items: sorted $[3,8]$, index $2//2=1$ gives 8.","sec":"mom"},{"id":"dc-q58","concept":"Why 5","type":"MCQ","stem":"The block size 3 does **not** give $O(n)$ because:","options":["the blocks are too small to sort","the two recursive parts add up to $n$ (1/3 + 2/3), so no shrink","the median of 3 is undefined","it uses too much memory"],"key":[1],"diff":"hard","explain":"$T(n/3)+T(2n/3)+O(n)$ costs $O(n\\log n)$.","why":{"A":"","B":"Correct.","C":"","D":""},"sec":"mom"}]},{"id":"cp","title":"Closest pair of points","studying":"Finding the two closest points among $n$ points, using divide and conquer.","why":"4 PYQs (12 marks), all conceptual: what is the combine step, why brute force at 3 points, what is the total cost.","plain":"Split by a vertical line, solve both sides, then only check points near the line.","blocks":[{"t":"p","md":"**Problem.** Given $n$ points in the plane, find the two with the smallest distance between them. The distance used is the Euclidean distance $\\sqrt{(x_1-x_2)^2+(y_1-y_2)^2}$."},{"t":"co","kind":"def","md":"**Brute force** checks every pair: $\\binom n2$ pairs, $O(n^2)$ time. **Divide and conquer** does it in $O(n\\log n)$."},{"t":"frames","title":"Closest pair on 8 points","frames":[{"fig":{"scatter":{"pts":[[1,3,null],[2,7,null],[3,1,null],[4,5,null],[6,2,null],[7,6,null],[8,4,null],[9,8,null]],"xr":[0,10],"yr":[0,9]}},"text":"**8 points** in the plane. We want the closest pair. Brute force checks all $\\binom82=28$ pairs."},{"fig":{"scatter":{"pts":[[1,3,null],[2,7,null],[3,1,null],[4,5,null],[6,2,null],[7,6,null],[8,4,null],[9,8,null]],"xr":[0,10],"yr":[0,9],"line":5}},"text":"**Divide.** Sort by $x$ and cut with a vertical line at $x=5$. Left half (blue): 4 points. Right half (purple): 4 points."},{"fig":{"scatter":{"pts":[[1,3,null],[2,7,null],[3,1,null],[4,5,null],[6,2,null],[7,6,null],[8,4,null],[9,8,null]],"xr":[0,10],"yr":[0,9],"line":5,"pair":[0,2]}},"text":"**Conquer, left.** Closest pair inside the left half is (1, 3) and (3, 1) with distance **2.828**."},{"fig":{"scatter":{"pts":[[1,3,null],[2,7,null],[3,1,null],[4,5,null],[6,2,null],[7,6,null],[8,4,null],[9,8,null]],"xr":[0,10],"yr":[0,9],"line":5,"pair":[5,6]}},"text":"**Conquer, right.** Closest pair inside the right half is (7, 6) and (8, 4) with distance **2.236**."},{"fig":{"scatter":{"pts":[[1,3,null],[2,7,null],[3,1,null],[4,5,null],[6,2,null],[7,6,null],[8,4,null],[9,8,null]],"xr":[0,10],"yr":[0,9],"line":5,"strip":[2.76393202250021,7.23606797749979]}},"text":"**Combine.** Let $\\delta=\\min(2.828,2.236)=2.236$. A crossing pair closer than $\\delta$ must have both points within $\\delta$ of the line, so only the **strip** (orange) matters: points (3, 1), (4, 5), (6, 2), (7, 6)."},{"fig":{"scatter":{"pts":[[1,3,null],[2,7,null],[3,1,null],[4,5,null],[6,2,null],[7,6,null],[8,4,null],[9,8,null]],"xr":[0,10],"yr":[0,9],"line":5,"strip":[2.76393202250021,7.23606797749979],"pair":[2,4]}},"text":"Check the strip for crossing pairs. Best crossing pair: (3, 1) and (6, 2) with distance **3.162**. Overall answer = min(2.828, 2.236, 3.162) = **2.236**. This is the true closest pair, and it lies inside the right half. The strip still has to be checked, because a closer pair could have had one point on each side."}]},{"t":"fig","scatter":{"pts":[[1,3,null],[2,7,null],[3,1,null],[4,5,null],[6,2,null],[7,6,null],[8,4,null],[9,8,null]],"xr":[0,10],"yr":[0,9],"line":5,"strip":[2.76393202250021,7.23606797749979],"pair":[2,4]},"caption":"The whole picture: blue = left half, purple = right half, dashed line = the split, orange band = the strip of width $2\\delta$."},{"t":"co","kind":"formula","md":"Algorithm: (1) sort points by $x$; (2) split into two halves; (3) recursively find $\\delta_L$, $\\delta_R$ and set $\\delta=\\min(\\delta_L,\\delta_R)$; (4) **combine:** check pairs that cross the line, using only points within $\\delta$ of it, sorted by $y$; each point needs to be compared with only a constant number (at most 7) of the next points.   $T(n)=2T(n/2)+O(n)=O(n\\log n)$.","title":"The algorithm"},{"t":"co","kind":"notice","md":"Why does the combine step cost only $O(n)$? Inside the strip, any two points closer than $\\delta$ must be within a small window in $y$, and at most a constant number of points can be packed there without two of them being closer than $\\delta$ on the same side. So each point checks a constant number of neighbours."},{"t":"co","kind":"warn","md":"The combine step is **not** a comparison of every left point with every right point. That would cost $O(n^2)$ and destroy the speed-up."},{"t":"co","kind":"def","md":"**Base case.** When at most 3 points remain, use brute force: at most 3 pair checks. Splitting 3 points would leave a half with a single point and no pair, so the recursion overhead is larger than the saving."},{"t":"ex","level":"simple","title":"Recurrence of closest pair","problem":"State the recurrence and solve it.","asked":"The running time of the divide-and-conquer closest-pair algorithm.","idea":"Two half-size calls plus a linear combine step.","steps":["$a=2$, $b=2$, combine $=O(n)$ so $d=1$.","$b^d=2=a$: the equal case.","$T(n)=O(n\\log n)$."],"ans":"$O(n\\log n)$","mistake":"Forgetting the initial sort by $x$ (cost $O(n\\log n)$ once, not inside the recursion)."},{"t":"table","head":["Method","Steps","Time","Needs"],"rows":[["Brute force","check all $\\binom n2$ pairs","$O(n^2)$","nothing"],["**Divide and conquer**","sort by $x$, split, recurse, strip check","$O(n\\log n)$","strip sorted by $y$"],["Sort by $x$ only, compare neighbours (A.)","compare adjacent points in sorted order","**wrong in general**","the closest pair may not be adjacent in $x$"]]},{"t":"fig","svg":"<svg viewBox=\"0 0 420 200\" role=\"img\" aria-label=\"strip window\" style=\"max-width:420px\"><rect x=\"20\" y=\"30\" width=\"190\" height=\"130\" fill=\"#e8efff\" stroke=\"#2f6fdf\"/><rect x=\"210\" y=\"30\" width=\"190\" height=\"130\" fill=\"#f3e6f1\" stroke=\"#b04a8f\"/><line x1=\"210\" y1=\"20\" x2=\"210\" y2=\"170\" stroke=\"#d0463b\" stroke-width=\"2\" stroke-dasharray=\"6 4\"/><line x1=\"20\" y1=\"30\" x2=\"20\" y2=\"160\" stroke=\"#667088\" stroke-width=\".8\"/><line x1=\"115\" y1=\"30\" x2=\"115\" y2=\"160\" stroke=\"#667088\" stroke-width=\".8\"/><line x1=\"210\" y1=\"30\" x2=\"210\" y2=\"160\" stroke=\"#667088\" stroke-width=\".8\"/><line x1=\"305\" y1=\"30\" x2=\"305\" y2=\"160\" stroke=\"#667088\" stroke-width=\".8\"/><line x1=\"20\" y1=\"30\" x2=\"400\" y2=\"30\" stroke=\"#667088\" stroke-width=\".8\"/><line x1=\"20\" y1=\"95\" x2=\"400\" y2=\"95\" stroke=\"#667088\" stroke-width=\".8\"/><line x1=\"20\" y1=\"160\" x2=\"400\" y2=\"160\" stroke=\"#667088\" stroke-width=\".8\"/><line x1=\"115\" y1=\"30\" x2=\"115\" y2=\"160\" stroke=\"#667088\" stroke-width=\".8\"/><line x1=\"305\" y1=\"30\" x2=\"305\" y2=\"160\" stroke=\"#667088\" stroke-width=\".8\"/><text x=\"210\" y=\"190\" text-anchor=\"middle\" font-size=\"11\" fill=\"var(--mute)\">each cell is d/2 by d/2: at most one point per cell</text><text x=\"210\" y=\"14\" text-anchor=\"middle\" font-size=\"11\" fill=\"var(--ink)\" font-weight=\"700\">window 2d wide, d tall: 8 cells</text></svg>","caption":"Why each strip point needs only a few neighbours. A window of width $2\\delta$ and height $\\delta$ is cut into 8 cells of size $\\delta/2$. Two points in one cell would be closer than $\\delta$, so each cell holds at most one point."},{"t":"p","md":"**The packing argument.** Take a point $p$ in the strip and look at points whose $y$ is within $\\delta$ above $p$. They lie in a $2\\delta\\times\\delta$ window. Cut the window into 8 squares of side $\\delta/2$. Two points of the **same half** are at least $\\delta$ apart, but the diagonal of a $\\delta/2$ square is only $\\delta/\\sqrt2<\\delta$, so each square holds **at most one** point. So at most 7 other points need to be checked per strip point: a **constant**, which makes the combine step $O(n)$."},{"t":"co","kind":"tip","md":"**Memory chain.** Sort by $x$ → split → solve both halves → $\\delta=\\min$ → keep only the **strip** → sort by $y$ → compare each point with the next few → answer. Cost: $2T(n/2)+O(n)=O(n\\log n)$.","title":"Remember the order"},{"t":"table","head":["Common mistake","Correction"],"rows":[["Comparing every left point with every right point","that is $O(n^2)$; only strip points need checking"],["Forgetting that the closest pair may cross the line","only the strip check can rule this out; here the best crossing pair (3.162) loses to 2.236"],["Thinking brute force at 3 points is for speed in large inputs","it is the base case where recursion overhead is not worth it"],["Saying $O(n^2)$ because there are strip comparisons","each strip point does a constant number of checks"]]},{"t":"ex","level":"simple","title":"[ADDED] Distance between two points","problem":"Distance between $(1,2)$ and $(4,6)$.","asked":"Euclidean distance.","idea":"Use $\\sqrt{\\Delta x^2+\\Delta y^2}$.","steps":["$\\Delta x=3$, $\\Delta y=4$.","$\\sqrt{9+16}=5$."],"ans":"5"}],"remember":["After solving both halves the missing pairs are the ones that **cross** the dividing line.","Only points within $\\delta$ of the line (the strip) can form a better crossing pair.","$T(n)=2T(n/2)+O(n)=O(n\\log n)$. Base case: brute force for at most 3 points."],"quiz":[{"id":"dc-q29","concept":"Combine","type":"MCQ","stem":"After finding $\\delta_L$ and $\\delta_R$, which pairs must still be checked?","options":["Pairs inside the left half","Pairs inside the right half","Pairs with one point in each half and both within $\\delta$ of the line","All pairs"],"key":[2],"diff":"easy","explain":"Pairs inside each half are already handled. Crossing pairs closer than $\\delta$ must lie in the strip.","why":{"A":"Already done by recursion.","B":"Already done by recursion.","C":"Correct.","D":"That would be brute force."},"sec":"cp"},{"id":"dc-q30","concept":"Cost","type":"MCQ","stem":"The running time of divide-and-conquer closest pair is:","options":["$O(n)$","$O(n\\log n)$","$O(n^2)$","$O(\\log n)$"],"key":[1],"diff":"easy","explain":"$T(n)=2T(n/2)+O(n)$.","why":{"A":"","B":"Correct.","C":"","D":""},"sec":"cp"},{"id":"dc-q31","concept":"Brute force","type":"SA","stem":"How many pairs does brute force check for 10 points?","num":{"ans":45,"tol":0},"diff":"easy","explain":"$10\\cdot9/2=45$.","sec":"cp"},{"id":"dc-q59","concept":"Distance","type":"SA","stem":"Distance between $(0,0)$ and $(6,8)$?","num":{"ans":10,"tol":0},"diff":"easy","explain":"$\\sqrt{36+64}=10$.","sec":"cp"},{"id":"dc-q60","concept":"Strip","type":"MCQ","stem":"The strip contains points within what distance of the dividing line?","options":["$\\delta/2$","$\\delta$","$2\\delta$","$n$"],"key":[1],"diff":"easy","explain":"Only points within $\\delta$ of the line can beat $\\delta$.","why":{"A":"","B":"Correct.","C":"","D":""},"sec":"cp"}]},{"id":"hub","title":"Compare, connect and revise: the whole topic on one page","studying":"All the algorithms of this topic side by side, the concept map, the formula table, the traps and a short recall test.","why":"Exam questions mix the ideas. This page lets you tell similar-looking things apart and recall them fast.","plain":"One page to compare every algorithm, every formula and every common mistake.","blocks":[{"t":"fig","svg":"<svg viewBox=\"0 0 700 400\" role=\"img\" aria-label=\"concept map\" style=\"max-width:700px\"><line x1=\"350\" y1=\"200\" x2=\"115\" y2=\"55\" stroke=\"#2f6fdf\" stroke-width=\"2.4\" opacity=\".7\"/><rect x=\"30\" y=\"35\" width=\"170\" height=\"70\" rx=\"10\" fill=\"color-mix(in srgb,#2f6fdf 10%,var(--card))\" stroke=\"#2f6fdf\" stroke-width=\"1.8\"/><text x=\"115\" y=\"51\" text-anchor=\"middle\" font-size=\"12\" font-weight=\"700\" fill=\"var(--ink)\">Recurrences</text><text x=\"115\" y=\"66\" text-anchor=\"middle\" font-size=\"10.5\" fill=\"var(--mute)\">T(n) = aT(n/b)+f(n)</text><text x=\"115\" y=\"80\" text-anchor=\"middle\" font-size=\"10.5\" fill=\"var(--mute)\">compare a with b^d</text><text x=\"115\" y=\"94\" text-anchor=\"middle\" font-size=\"10.5\" fill=\"var(--mute)\">subtract type</text><line x1=\"350\" y1=\"200\" x2=\"585\" y2=\"55\" stroke=\"#1c9a6c\" stroke-width=\"2.4\" opacity=\".7\"/><rect x=\"500\" y=\"35\" width=\"170\" height=\"70\" rx=\"10\" fill=\"color-mix(in srgb,#1c9a6c 10%,var(--card))\" stroke=\"#1c9a6c\" stroke-width=\"1.8\"/><text x=\"585\" y=\"51\" text-anchor=\"middle\" font-size=\"12\" font-weight=\"700\" fill=\"var(--ink)\">Inversions</text><text x=\"585\" y=\"66\" text-anchor=\"middle\" font-size=\"10.5\" fill=\"var(--mute)\">smaller to the right</text><text x=\"585\" y=\"80\" text-anchor=\"middle\" font-size=\"10.5\" fill=\"var(--mute)\">max n(n-1)/2</text><text x=\"585\" y=\"94\" text-anchor=\"middle\" font-size=\"10.5\" fill=\"var(--mute)\">merge count</text><line x1=\"350\" y1=\"200\" x2=\"115\" y2=\"325\" stroke=\"#c9811a\" stroke-width=\"2.4\" opacity=\".7\"/><rect x=\"30\" y=\"305\" width=\"170\" height=\"70\" rx=\"10\" fill=\"color-mix(in srgb,#c9811a 10%,var(--card))\" stroke=\"#c9811a\" stroke-width=\"1.8\"/><text x=\"115\" y=\"321\" text-anchor=\"middle\" font-size=\"12\" font-weight=\"700\" fill=\"var(--ink)\">Quick Select</text><text x=\"115\" y=\"336\" text-anchor=\"middle\" font-size=\"10.5\" fill=\"var(--mute)\">partition + keep one side</text><text x=\"115\" y=\"350\" text-anchor=\"middle\" font-size=\"10.5\" fill=\"var(--mute)\">avg n, worst n^2</text><text x=\"115\" y=\"364\" text-anchor=\"middle\" font-size=\"10.5\" fill=\"var(--mute)\">k-th smallest</text><line x1=\"350\" y1=\"200\" x2=\"585\" y2=\"325\" stroke=\"#b04a8f\" stroke-width=\"2.4\" opacity=\".7\"/><rect x=\"500\" y=\"305\" width=\"170\" height=\"70\" rx=\"10\" fill=\"color-mix(in srgb,#b04a8f 10%,var(--card))\" stroke=\"#b04a8f\" stroke-width=\"1.8\"/><text x=\"585\" y=\"321\" text-anchor=\"middle\" font-size=\"12\" font-weight=\"700\" fill=\"var(--ink)\">Median of Medians</text><text x=\"585\" y=\"336\" text-anchor=\"middle\" font-size=\"10.5\" fill=\"var(--mute)\">5-mid-mid</text><text x=\"585\" y=\"350\" text-anchor=\"middle\" font-size=\"10.5\" fill=\"var(--mute)\">30/70 split</text><text x=\"585\" y=\"364\" text-anchor=\"middle\" font-size=\"10.5\" fill=\"var(--mute)\">worst case n</text><line x1=\"350\" y1=\"200\" x2=\"350\" y2=\"350\" stroke=\"#d0463b\" stroke-width=\"2.4\" opacity=\".7\"/><rect x=\"265\" y=\"330\" width=\"170\" height=\"70\" rx=\"10\" fill=\"color-mix(in srgb,#d0463b 10%,var(--card))\" stroke=\"#d0463b\" stroke-width=\"1.8\"/><text x=\"350\" y=\"346\" text-anchor=\"middle\" font-size=\"12\" font-weight=\"700\" fill=\"var(--ink)\">Closest pair</text><text x=\"350\" y=\"361\" text-anchor=\"middle\" font-size=\"10.5\" fill=\"var(--mute)\">split by line</text><text x=\"350\" y=\"375\" text-anchor=\"middle\" font-size=\"10.5\" fill=\"var(--mute)\">strip check</text><text x=\"350\" y=\"389\" text-anchor=\"middle\" font-size=\"10.5\" fill=\"var(--mute)\">n log n</text><ellipse cx=\"350\" cy=\"200\" rx=\"78\" ry=\"30\" fill=\"#fff1a1\" stroke=\"#c9811a\" stroke-width=\"2\"/><text x=\"350\" y=\"205\" text-anchor=\"middle\" font-size=\"13\" font-weight=\"700\" fill=\"#222\">Divide & Conquer</text></svg>","caption":"Concept map of the whole topic."},{"t":"table","head":["Algorithm","Divide","Conquer","Combine","Recurrence","Time"],"rows":[["`find_min` (PYQ)","2 halves","both","1 `min`","$2T(n/2)+O(1)$","$O(n)$"],["max subarray (PYQ)","2 halves","both","crossing scan $O(n)$","$2T(n/2)+O(n)$","$O(n\\log n)$"],["merge sort / inversion count [ADDED] ","2 halves","both","merge $O(n)$","$2T(n/2)+O(n)$","$O(n\\log n)$"],["binary search [ADDED] ","2 halves","**one**","none","$T(n/2)+O(1)$","$O(\\log n)$"],["Quick Select, average","partition","**one** side","none","$T(n/2)+O(n)$","$O(n)$"],["Quick Select, worst","partition (1 vs $n-1$)","one side","none","$T(n-1)+O(n)$","$O(n^2)$"],["Fast Select (MoM)","MoM pivot + partition","one side","none","$T(n/5)+T(7n/10)+O(n)$","$O(n)$"],["closest pair (PYQ)","split by line","both","strip check $O(n)$","$2T(n/2)+O(n)$","$O(n\\log n)$"]]},{"t":"table","head":["Formula","Meaning","Conditions","Used for"],"rows":[["$T(n)=aT(n/b)+O(n^d)$","$a$ calls, each $n/b$ big, extra work $n^d$","$a\\ge1$, $b>1$, $d\\ge0$","all recurrence PYQs"],["$a<b^d\\Rightarrow O(n^d)$","root dominates","—","$2T(n/4)+n^2$"],["$a=b^d\\Rightarrow O(n^d\\log n)$","all levels equal","—","merge-sort shape"],["$a>b^d\\Rightarrow O(n^{\\log_b a})$","leaves dominate","—","$4T(n/2)+n$, $5T(n/2)+n$"],["$\\binom n2=n(n-1)/2$","pairs of positions","distinct values","max inversions"],["$n(n-1)/2\\ge k$","minimum length for $k$ inversions","—","min length PYQs"]]},{"t":"table","head":["If the question says…","Do this","Typical trap"],"rows":[["\"divides into $a$ subproblems of size $n/b$, combine in $O(n^d)$\"","write $T(n)=aT(n/b)+O(n^d)$, compare $a$ with $b^d$","using $b$ instead of $b^d$"],["\"what does the recursive function return / how many calls\"","dry-run on a small input","forgetting the base cases"],["\"number of inversions in $L$\"","smaller elements to the right, add","counting pairs twice"],["\"maximum / minimum length with $k$ inversions\"","$n(n-1)/2$ formula","taking $n=k$"],["\"worst case of Quick Select\"","sorted input, $n(n-1)/2$","answering $O(n)$"],["\"MoM returns\"","blocks of 5, medians, repeat","taking the exact median"],["\"closest pair, after the halves\"","cross pairs in the strip","\"combine directly\""]]},{"t":"co","kind":"tip","md":"**Three short mnemonics.** (1) **C-S-E**: Calls, Size, Extra work. (2) **\"Bigger one wins, a tie costs a log.\"** (compare $a$ with $b^d$). (3) **\"5-Mid-Mid\"** for Median of Medians.","title":"Remember these three"},{"t":"co","kind":"remember","md":"Revision summary: write $T(n)$ with C-S-E, compare $a$ with $b^d$; inversions = smaller to the right, max $n(n-1)/2$; Quick Select avg $n$, worst $n^2$, with MoM worst $n$; closest pair is $2T(n/2)+O(n)$ with a strip.","title":"One-line summary"}],"remember":["Compare algorithms by (calls, size, combine).","Know three mnemonics: C-S-E, bigger-wins, 5-Mid-Mid."],"quiz":[{"id":"dc-q61","concept":"Which one-call algorithm","type":"MCQ","stem":"Which of these makes **one** recursive call on half the input?","options":["merge sort","binary search","closest pair","max subarray"],"key":[1],"diff":"easy","explain":"Binary search keeps one half. The others solve both halves.","why":{"A":"Two calls.","B":"Correct.","C":"Two calls.","D":"Two calls."},"sec":"hub"},{"id":"dc-q62","concept":"Which is $O(n^2)$","type":"MCQ","stem":"Which has worst case $O(n^2)$?","options":["Fast Select","Quick Select with first-element pivot","closest pair","merge sort"],"key":[1],"diff":"easy","explain":"Sorted input makes the first pivot the extreme each time.","why":{"A":"","B":"Correct.","C":"","D":""},"sec":"hub"},{"id":"dc-q63","concept":"Quick drill","type":"SA","stem":"$T(n)=3T(n/3)+O(n)$: exponent of $\\log n$ in the answer?","num":{"ans":1,"tol":0},"diff":"easy","explain":"Equal case: $O(n\\log n)$, so the exponent of $\\log n$ is 1.","sec":"hub"},{"id":"dc-q64","concept":"Quick drill","type":"SA","stem":"Maximum inversions in a list of 12?","num":{"ans":66,"tol":0},"diff":"easy","explain":"$12\\cdot11/2=66$.","sec":"hub"}]}],"patterns":[{"name":"Solve a recurrence (master rule)","first":"Write $a$, $b$, $d$. Compare $a$ with $b^d$.","ids":["6406531338316","640653351980","6406531021268","6406532035109","640653586792","640653586794","640653690099","6406531172990","640653690100","640653771126","640653854185","6406531172989","6406532180389"]},{"name":"Count inversions / max / min length","first":"Smaller elements to the right of each element. Max is $n(n-1)/2$.","ids":["6406531338323","640653351979","640653690097","640653771123","640653854183","6406531172995","6406532180387","640653586791","6406531021267","6406532035106"]},{"name":"Quick Select, MoM and their cases","first":"Worst case plain = $n^2$. MoM pivot = $n$. Dry-run with blocks of 5.","ids":["6406531338317","6406532035107","6406532035108","640653854184","6406532180388","6406531021270","6406531172988","640653586793","640653690098","640653771125","640653351982","640653351983"]},{"name":"Closest pair concepts","first":"Cross pairs in the strip. $O(n\\log n)$. Brute force at 3 points.","ids":["640653771124","6406531021269","6406532180386","6406531338320"]}],"pyqs":[],"practice":[],"remember":{"facts":["Recurrence = (number of calls) $T$(size of each) + extra work.","Master (exam form): $a<b^d\\Rightarrow n^d$; $a=b^d\\Rightarrow n^d\\log n$; $a>b^d\\Rightarrow n^{\\log_b a}$.","$T(n-1)+n\\Rightarrow n^2$; $T(n-1)+1\\Rightarrow n$.","Inversions: max $n(n-1)/2$; count smaller elements to the right.","Quick Select: average $n$, worst $n^2$; with MoM worst $n$.","Closest pair: strip check, $O(n\\log n)$."],"triggers":[["\"divides into $a$ subproblems of size $n/b$\"","write $T(n)=aT(n/b)+f(n)$, then compare $a$ with $b^d$"],["\"inversion\"","smaller elements to the right"],["\"kth smallest/largest\"","Quick Select: partition, keep one side"],["\"MoM returns\"","blocks of 5, medians, recurse"],["\"closest pair\"","combine step = strip"]],"traps":["Using $n\\log n$ whenever you see $+O(n)$.","Taking $b^d$ from $b$ alone instead of using the exponent of $n$.","Calling plain Quick Select worst case $O(n)$.","Counting equal elements or $i>j$ pairs as inversions.","Taking the true median instead of what MoM returns."],"hooks":["Equal: levels tie, multiply by $\\log n$.","Root heavy: $n^d$. Leaf heavy: $n^{\\log_b a}$."],"moves":[["solve a recurrence $aT(n/b)+n^d$","write $a$, $b$, $d$; compute $b^d$; compare with $a$","30 s","does the answer match the picture (root, all levels, leaves)?"],["write the recurrence of code","calls, size, extra work (C-S-E); check for slicing","1 min","test with $n=4$ by hand"],["count inversions of a list","for each element count smaller ones to its right","1 to 2 min","total at most $n(n-1)/2$"],["k-th smallest / largest by Quick Select","partition, compare pivot rank with $k$, keep one side","2 min","largest rank = $n-k+1$"],["Median of Medians result","blocks of 5, median of each, median of medians","2 min","the result is a block median, not always the true median"],["closest pair, combine step","split line, $\\delta=\\min$, strip, compare few neighbours","1 min","cost $2T(n/2)+O(n)$"]]},"formulas":[{"name":"Master rule (exam form)","tex":"a<b^d: O(n^d);\\ a=b^d: O(n^d\\log n);\\ a>b^d: O(n^{\\log_b a})","cond":"$T(n)=aT(n/b)+O(n^d)$"},{"name":"Max inversions","tex":"\\binom n2=\\frac{n(n-1)}2","cond":"distinct elements"},{"name":"Quick Select","tex":"avg\\ O(n),\\ worst\\ O(n^2)","cond":"first-element pivot"},{"name":"MoM recurrence","tex":"T(n)\\le T(n/5)+T(7n/10)+O(n)=O(n)","cond":"Fast Select"}],"flash":[{"id":"dc-f1","kind":"formula","front":"Master rule, equal case","back":"$a=b^d\\Rightarrow O(n^d\\log n)$"},{"id":"dc-f2","kind":"formula","front":"$T(n)=2T(n/2)+O(n)$","back":"$O(n\\log n)$ (merge sort)"},{"id":"dc-f3","kind":"formula","front":"$T(n)=T(n/2)+O(1)$","back":"$O(\\log n)$ (binary search)"},{"id":"dc-f4","kind":"formula","front":"$T(n)=T(n-1)+O(n)$","back":"$O(n^2)$"},{"id":"dc-f5","kind":"formula","front":"Max inversions of $n$ elements","back":"$n(n-1)/2$"},{"id":"dc-f6","kind":"concept","front":"Quick Select worst case","back":"$O(n^2)$: pivot always min or max"},{"id":"dc-f7","kind":"concept","front":"Why Median of Medians?","back":"The exact median of the block medians has at least 30 percent on each side, so worst case $O(n)$. The short exam code only approximates it."},{"id":"dc-f8","kind":"concept","front":"Closest pair combine step","back":"Check pairs crossing the line, only points in the strip within $\\delta$."},{"id":"dc-f9","kind":"trap","front":"$3T(n/3)+O(n^2)$ complexity?","back":"$a=3<b^d=9$: $O(n^2)$, not $n\\log n$."},{"id":"dc-f10","kind":"trap","front":"Is the MoM result the true median?","back":"No. It is the median of block medians, a good pivot."}],"test":[{"id":"dc-t1","concept":"Recurrence","type":"MCQ","stem":"$T(n)=4T(n/2)+O(n^2)$ is:","options":["$O(n^2)$","$O(n^2\\log n)$","$O(n^3)$","$O(n)$"],"key":[1],"diff":"easy","explain":"$a=4=b^d=4$: equal, so $n^2\\log n$.","why":{"A":"Missing the log factor.","B":"Correct.","C":"","D":""}},{"id":"dc-t2","concept":"Recurrence","type":"MCQ","stem":"$T(n)=2T(n/4)+O(n)$ is:","options":["$O(n)$","$O(n\\log n)$","$O(\\sqrt n)$","$O(n^2)$"],"key":[0],"diff":"easy","explain":"$a=2<b^d=4$: root dominates, $n$.","why":{"A":"Correct.","B":"","C":"","D":""}},{"id":"dc-t3","concept":"Inversions","type":"SA","stem":"Inversions in $[4,3,2,1]$?","num":{"ans":6,"tol":0},"diff":"easy","explain":"All 6 pairs."},{"id":"dc-t4","concept":"Min length","type":"SA","stem":"Smallest list length that can have 36 inversions?","num":{"ans":9,"tol":0},"diff":"easy","explain":"$9\\cdot8/2=36$."},{"id":"dc-t5","concept":"Quick Select","type":"MCQ","stem":"Worst case of plain Quick Select:","options":["$O(n)$","$O(n\\log n)$","$O(n^2)$","$O(\\log n)$"],"key":[2],"diff":"easy","explain":"Pivot always extreme.","why":{"A":"","B":"","C":"Correct.","D":""}},{"id":"dc-t6","concept":"MoM","type":"SA","stem":"`MoM([2,9,4,7,5])` (sorted index 2) returns:","num":{"ans":5,"tol":0},"diff":"easy","explain":"Sorted 2,4,5,7,9: index 2 is 5."},{"id":"dc-t7","concept":"Closest pair","type":"MCQ","stem":"The combine step checks:","options":["pairs inside each half","pairs crossing the line in the strip","all pairs","nothing"],"key":[1],"diff":"easy","explain":"Inside-half pairs are done by recursion.","why":{"A":"","B":"Correct.","C":"","D":""}},{"id":"dc-t8","concept":"Recurrence","type":"MCQ","stem":"$T(n)=T(n-1)+O(1)$ is:","options":["$O(1)$","$O(\\log n)$","$O(n)$","$O(n^2)$"],"key":[2],"diff":"easy","explain":"$n$ calls of constant work.","why":{"A":"","B":"","C":"Correct.","D":""}}],"checklist":["I can write a recurrence from code.","I compare $a$ with $b^d$ without notes.","I can count inversions by hand and by merge.","I can dry-run Quick Select and MoM.","I know why only the strip matters in closest pair."],"cheat":[{"t":"co","kind":"formula","md":"Master (exam): compare $a$ with $b^d$. Less: $n^d$. Equal: $n^d\\log n$. More: $n^{\\log_b a}$."},{"t":"co","kind":"formula","md":"$T(n-1)+n=n^2$, $T(n-1)+1=n$, $T(n/2)+1=\\log n$, $2T(n/2)+1=n$."},{"t":"co","kind":"formula","md":"Max inversions $n(n-1)/2$. Quick Select avg $n$, worst $n^2$, with MoM worst $n$. Closest pair $n\\log n$."}]};

/* Lesson frame: every lesson opens with its question and reason and closes with a memory line and a method. */
(function(F){PDSA.topics["divide-conquer"].sections.forEach(function(s){var f=F[s.id];if(!f)throw new Error("no frame for "+s.id);
 var at=s.blocks.findIndex(function(b){return b.t==="co"&&(b.kind==="def"||b.kind==="formula")});
 s.blocks.splice(at<0?Math.min(1,s.blocks.length):at+1,0,f.w);s.blocks.unshift(f.q);s.blocks.push.apply(s.blocks,f.end)})})({
 "map": {
  "q": {
   "t": "p",
   "md": "**The question this lesson answers.** What do you need before starting, and what will this topic give the later ones?"
  },
  "w": {
   "t": "p",
   "md": "**Why it works.** Every later topic compares algorithms by their cost, and the tools for finding that cost are built here."
  },
  "end": [
   {
    "t": "co",
    "kind": "remember",
    "title": "Memory line",
    "md": "**First learn to count the cost.**"
   }
  ]
 },
 "idea": {
  "q": {
   "t": "p",
   "md": "**The question this lesson answers.** How can a large problem be solved by solving smaller copies of it?"
  },
  "w": {
   "t": "p",
   "md": "**Why it works.** Recursion handles the copies for you, so you only design two things: how to split and how to combine."
  },
  "end": [
   {
    "t": "co",
    "kind": "remember",
    "title": "Memory line",
    "md": "**Divide, recurse, combine.**"
   },
   {
    "t": "table",
    "head": [
     "Step",
     "Method for any exam question"
    ],
    "rows": [
     [
      "1",
      "Check for the base case."
     ],
     [
      "2",
      "Split into smaller copies."
     ],
     [
      "3",
      "Solve the copies by recursion."
     ],
     [
      "4",
      "Combine their answers."
     ]
    ]
   }
  ]
 },
 "write": {
  "q": {
   "t": "p",
   "md": "**The question this lesson answers.** Given code, how do you write the equation for its running time?"
  },
  "w": {
   "t": "p",
   "md": "**Why it works.** The time of one call is the time of the calls it makes plus the work it does itself, which is exactly what a recurrence says."
  },
  "end": [
   {
    "t": "co",
    "kind": "remember",
    "title": "Memory line",
    "md": "**Calls, size, extra work.**"
   },
   {
    "t": "table",
    "head": [
     "Step",
     "Method for any exam question"
    ],
    "rows": [
     [
      "1",
      "Count the recursive calls."
     ],
     [
      "2",
      "Find the size passed to each."
     ],
     [
      "3",
      "Add up the work outside the calls."
     ],
     [
      "4",
      "State the base case."
     ]
    ]
   }
  ]
 },
 "tree": {
  "q": {
   "t": "p",
   "md": "**The question this lesson answers.** How do you add up the work of all the recursive calls?"
  },
  "w": {
   "t": "p",
   "md": "**Why it works.** Grouping calls by level turns a branching process into one sum, one term for each level."
  },
  "end": [
   {
    "t": "co",
    "kind": "remember",
    "title": "Memory line",
    "md": "**Cost per level, then sum the levels.**"
   },
   {
    "t": "table",
    "head": [
     "Step",
     "Method for any exam question"
    ],
    "rows": [
     [
      "1",
      "Draw the first two or three levels."
     ],
     [
      "2",
      "Count the nodes and the cost on each level."
     ],
     [
      "3",
      "Find the number of levels."
     ],
     [
      "4",
      "Add the level costs."
     ]
    ]
   }
  ]
 },
 "master": {
  "q": {
   "t": "p",
   "md": "**The question this lesson answers.** Can the answer be read off without drawing the tree?"
  },
  "w": {
   "t": "p",
   "md": "**Why it works.** The level costs form a geometric series, so only the ratio decides whether the top, the bottom or all levels together dominate."
  },
  "end": [
   {
    "t": "co",
    "kind": "remember",
    "title": "Memory line",
    "md": "**Leaves win, tie adds a log, or the top wins.**"
   },
   {
    "t": "table",
    "head": [
     "Step",
     "Method for any exam question"
    ],
    "rows": [
     [
      "1",
      "Read a, b and d."
     ],
     [
      "2",
      "Compare a with b to the power d."
     ],
     [
      "3",
      "Pick the matching case."
     ]
    ]
   }
  ]
 },
 "inv": {
  "q": {
   "t": "p",
   "md": "**The question this lesson answers.** How can you count out-of-order pairs faster than checking every pair?"
  },
  "w": {
   "t": "p",
   "md": "**Why it works.** While merging two sorted halves, taking an item from the right half means it is smaller than everything still waiting on the left, so those pairs are counted all at once."
  },
  "end": [
   {
    "t": "co",
    "kind": "remember",
    "title": "Memory line",
    "md": "**Right item taken: add what is left on the left.**"
   },
   {
    "t": "table",
    "head": [
     "Step",
     "Method for any exam question"
    ],
    "rows": [
     [
      "1",
      "Split the list."
     ],
     [
      "2",
      "Count inside each half."
     ],
     [
      "3",
      "Count across while merging."
     ],
     [
      "4",
      "Add the three counts."
     ]
    ]
   }
  ]
 },
 "qs": {
  "q": {
   "t": "p",
   "md": "**The question this lesson answers.** How do you find the k-th smallest value without sorting everything?"
  },
  "w": {
   "t": "p",
   "md": "**Why it works.** After partitioning, the pivot is in its final place, so only one side can contain the answer and the other is ignored."
  },
  "end": [
   {
    "t": "co",
    "kind": "remember",
    "title": "Memory line",
    "md": "**Partition, then go one way.**"
   },
   {
    "t": "table",
    "head": [
     "Step",
     "Method for any exam question"
    ],
    "rows": [
     [
      "1",
      "Pick a pivot and partition."
     ],
     [
      "2",
      "Compare the pivot's position with k."
     ],
     [
      "3",
      "Continue on one side only, adjusting k."
     ]
    ]
   }
  ]
 },
 "mom": {
  "q": {
   "t": "p",
   "md": "**The question this lesson answers.** How can a pivot be guaranteed never to be very bad?"
  },
  "w": {
   "t": "p",
   "md": "**Why it works.** The **exact** median of the block medians has a fixed fraction of the items on each side, so every round discards a fixed share. The short code above only approximates that median, so this promise is not certain for the pivot it returns."
  },
  "end": [
   {
    "t": "co",
    "kind": "remember",
    "title": "Memory line",
    "md": "**Blocks of five buy a guaranteed split.**"
   },
   {
    "t": "table",
    "head": [
     "Step",
     "Method for any exam question"
    ],
    "rows": [
     [
      "1",
      "Make blocks of five."
     ],
     [
      "2",
      "Take each block's median."
     ],
     [
      "3",
      "Select the median of those medians."
     ],
     [
      "4",
      "Partition around it."
     ]
    ]
   }
  ]
 },
 "cp": {
  "q": {
   "t": "p",
   "md": "**The question this lesson answers.** How do you find the closest two points without comparing all pairs?"
  },
  "w": {
   "t": "p",
   "md": "**Why it works.** Only pairs closer than the best found on either side can matter, and they must lie in a narrow strip where each point has few neighbours to check."
  },
  "end": [
   {
    "t": "co",
    "kind": "remember",
    "title": "Memory line",
    "md": "**Solve both sides, then search only the strip.**"
   },
   {
    "t": "table",
    "head": [
     "Step",
     "Method for any exam question"
    ],
    "rows": [
     [
      "1",
      "Sort and split by x."
     ],
     [
      "2",
      "Solve both halves."
     ],
     [
      "3",
      "Let d be the smaller answer."
     ],
     [
      "4",
      "Check the strip of width d on each side."
     ]
    ]
   }
  ]
 },
 "hub": {
  "q": {
   "t": "p",
   "md": "**The question this lesson answers.** Which algorithm and which formula fits the question in front of you?"
  },
  "w": {
   "t": "p",
   "md": "**Why it works.** Seeing them side by side shows what differs, which is what exam options test."
  },
  "end": [
   {
    "t": "co",
    "kind": "remember",
    "title": "Memory line",
    "md": "**Name the pattern first, then the formula.**"
   }
  ]
 }
});

/* Divide and conquer depth: a skip-ahead question per lesson and a tricky worked example before its memory line. */
(function(D){PDSA.topics["divide-conquer"].sections.forEach(function(s){var d=D[s.id];if(!d)throw new Error("nothing for "+s.id);
 s.diagnostic=d.diagnostic;if(!d.tricky)return;var at=s.blocks.findIndex(function(b){return b.t==="co"&&b.title==="Memory line"});
 s.blocks.splice(at<0?s.blocks.length:at,0,d.tricky)})})({
 "map": {
  "diagnostic": {
   "type": "SA",
   "stem": "What is $\\log_2 1024$?",
   "num": {
    "ans": 10,
    "tol": 0
   },
   "explain": "$2^{10}=1024$.",
   "id": "dc-d-map",
   "concept": "Quick check",
   "diff": "medium",
   "sec": "map"
  },
  "tricky": null
 },
 "idea": {
  "diagnostic": {
   "type": "SA",
   "stem": "How many calls does `find_min` make on a list of 5 numbers, counting the first?",
   "num": {
    "ans": 9,
    "tol": 0
   },
   "explain": "A range of $n$ items makes $2n-1$ calls.",
   "id": "dc-d-idea",
   "concept": "Quick check",
   "diff": "medium",
   "sec": "idea"
  },
  "tricky": {
   "t": "ex",
   "level": "tricky",
   "title": "One missing `+ 1`",
   "problem": "In `find_min`, the second call is changed to `find_min(L, mid, high)`. What happens for a list of two numbers?",
   "asked": "The behaviour.",
   "idea": "Check that every call works on a smaller range.",
   "steps": [
    "With `low = 0` and `high = 1`, `mid` is 0.",
    "The second call is `find_min(L, 0, 1)`, the same range again.",
    "The base case is never reached for that call."
   ],
   "ans": "The recursion never ends and Python raises `RecursionError`.",
   "mistake": "Checking only the first recursive call and assuming both shrink."
  }
 },
 "write": {
  "diagnostic": {
   "type": "MCQ",
   "stem": "A function makes one call on $n/2$ items and also loops over all $n$ items. Its recurrence is",
   "options": [
    "$T(n)=T(n/2)+n$",
    "$T(n)=2T(n/2)+n$",
    "$T(n)=T(n/2)+1$"
   ],
   "key": [
    0
   ],
   "explain": "One call, half the size, linear extra work.",
   "id": "dc-d-write",
   "concept": "Quick check",
   "diff": "medium",
   "sec": "write"
  },
  "tricky": {
   "t": "ex",
   "level": "tricky",
   "title": "A loop does not mean $n\\log n$",
   "problem": "`f(n)` loops $n$ times and then calls `f(n // 2)` once, stopping at $n=1$ after one step. How much work is done for $n=1024$?",
   "asked": "The total number of steps.",
   "idea": "Add the work of each level; there is one call per level.",
   "steps": [
    "The levels cost $1024, 512, 256, \\dots, 1$.",
    "This halving sum equals $2\\cdot1024-1$."
   ],
   "ans": "$2047$ steps, which is $O(n)$.",
   "mistake": "Multiplying $n$ by the number of levels."
  }
 },
 "tree": {
  "diagnostic": {
   "type": "SA",
   "stem": "For $T(n)=2T(n/2)+n$ with $n=64$, what is the total work on any one full level?",
   "num": {
    "ans": 64,
    "tol": 0
   },
   "explain": "Level $i$ has $2^i$ calls of size $64/2^i$.",
   "id": "dc-d-tree",
   "concept": "Quick check",
   "diff": "medium",
   "sec": "tree"
  },
  "tricky": {
   "t": "ex",
   "level": "tricky",
   "title": "When the leaves win",
   "problem": "$T(n)=3T(n/2)+n$ with $T(1)=1$. Find $T(8)$ and say which level dominates.",
   "asked": "A number and a level.",
   "idea": "Compute from the bottom up.",
   "steps": [
    "$T(2)=3\\cdot1+2=5$.",
    "$T(4)=3\\cdot5+4=19$.",
    "$T(8)=3\\cdot19+8=65$.",
    "Level work grows by the factor $3/2$ going down, so the bottom dominates."
   ],
   "ans": "$T(8)=65$; the leaves dominate.",
   "mistake": "Answering $n\\log n$ because the extra work is $n$."
  }
 },
 "master": {
  "diagnostic": {
   "type": "MCQ",
   "stem": "Solve $T(n)=4T(n/2)+O(n)$.",
   "options": [
    "$O(n^2)$",
    "$O(n\\log n)$",
    "$O(n)$"
   ],
   "key": [
    0
   ],
   "explain": "$a=4>b^d=2$, so $n^{\\log_2 4}=n^2$.",
   "id": "dc-d-master",
   "concept": "Quick check",
   "diff": "medium",
   "sec": "master"
  },
  "tricky": {
   "t": "ex",
   "level": "tricky",
   "title": "A square root as extra work",
   "problem": "Solve $T(n)=2T(n/4)+O(\\sqrt n)$.",
   "asked": "The complexity.",
   "idea": "Write the root as a power: $d=\\tfrac12$.",
   "steps": [
    "$a=2$, $b=4$, $d=\\tfrac12$.",
    "$b^d=\\sqrt4=2$.",
    "$a=b^d$, so all levels cost the same."
   ],
   "ans": "$O(\\sqrt n\\,\\log n)$",
   "mistake": "Taking $d=1$ because a root looks like ordinary work."
  }
 },
 "inv": {
  "diagnostic": {
   "type": "SA",
   "stem": "How many inversions does $[4,1,3,2]$ have?",
   "num": {
    "ans": 4,
    "tol": 0
   },
   "explain": "$(4,1),(4,3),(4,2),(3,2)$.",
   "id": "dc-d-inv",
   "concept": "Quick check",
   "diff": "medium",
   "sec": "inv"
  },
  "tricky": {
   "t": "ex",
   "level": "tricky",
   "title": "Equal values",
   "problem": "Count the inversions of $[3,1,3,2]$.",
   "asked": "A number.",
   "idea": "A pair counts only when the earlier value is strictly larger.",
   "steps": [
    "The first 3 beats 1 and 2: two pairs.",
    "The two 3s are equal: no pair.",
    "The 1 beats nothing to its right.",
    "The second 3 beats 2: one pair."
   ],
   "ans": "$3$",
   "mistake": "Counting the pair of equal 3s."
  }
 },
 "qs": {
  "diagnostic": {
   "type": "MCQ",
   "stem": "After one partition the pivot is at position 5 (counting from 1) and you want the 3rd smallest. Where do you look?",
   "options": [
    "left of the pivot",
    "right of the pivot",
    "both sides"
   ],
   "key": [
    0
   ],
   "explain": "The 3rd smallest comes before the 5th.",
   "id": "dc-d-qs",
   "concept": "Quick check",
   "diff": "medium",
   "sec": "qs"
  },
  "tricky": {
   "t": "ex",
   "level": "tricky",
   "title": "Sorted input, first element as pivot",
   "problem": "Quick Select with the first element as pivot runs on $[1,2,3,4,5,6]$. How many comparisons does it make for $k=6$, and for $k=1$?",
   "asked": "Two numbers.",
   "idea": "Count one comparison for each other element in the current range.",
   "steps": [
    "For $k=6$ the ranges have sizes $6,5,4,3,2,1$.",
    "The comparisons are $5+4+3+2+1+0=15$.",
    "For $k=1$ the first pivot is already the answer, after 5 comparisons."
   ],
   "ans": "$15$ and $5$.",
   "mistake": "Saying sorted input is always the worst case, whatever $k$ is."
  }
 },
 "mom": {
  "diagnostic": {
   "type": "SA",
   "stem": "How many block medians does `MoM` collect from 25 elements?",
   "num": {
    "ans": 5,
    "tol": 0
   },
   "explain": "25 elements make 5 blocks of 5.",
   "id": "dc-d-mom",
   "concept": "Quick check",
   "diff": "medium",
   "sec": "mom"
  },
  "tricky": {
   "t": "ex",
   "level": "tricky",
   "title": "A short list and a fixed index",
   "problem": "The version of `MoM` that returns `L[2]` is called on $[9,1,5]$. What is returned? What if the list has only two items?",
   "asked": "Two results.",
   "idea": "The list is sorted and index 2 is read, whatever the length.",
   "steps": [
    "Sorted: $[1,5,9]$.",
    "Index 2 is the third item, 9, which is the largest.",
    "With two items there is no index 2."
   ],
   "ans": "Returns 9; with two items it raises `IndexError`.",
   "mistake": "Assuming `L[2]` always means the median."
  }
 },
 "cp": {
  "diagnostic": {
   "type": "MCQ",
   "stem": "In the combine step, which points must be examined?",
   "options": [
    "only those within $\\delta$ of the dividing line",
    "all points on both sides",
    "only the two points nearest the line"
   ],
   "key": [
    0
   ],
   "explain": "A closer pair across the line must lie in that strip.",
   "id": "dc-d-cp",
   "concept": "Quick check",
   "diff": "medium",
   "sec": "cp"
  },
  "tricky": {
   "t": "ex",
   "level": "tricky",
   "title": "Who is in the strip?",
   "problem": "The dividing line is $x=5$ and $\\delta=2$. Which of the x-coordinates $2.9, 3.5, 6.9, 7.2$ belong to the strip?",
   "asked": "The coordinates kept.",
   "idea": "Keep a point when its distance to the line is less than $\\delta$.",
   "steps": [
    "The distances are $2.1, 1.5, 1.9, 2.2$.",
    "Only $1.5$ and $1.9$ are below 2."
   ],
   "ans": "$3.5$ and $6.9$",
   "mistake": "Using a strip of total width $\\delta$ instead of $\\delta$ on each side."
  }
 },
 "hub": {
  "diagnostic": {
   "type": "MCQ",
   "stem": "\"Count pairs that are out of order in $O(n\\log n)$\" calls for",
   "options": [
    "merge sort counting",
    "Quick Select",
    "the closest-pair strip"
   ],
   "key": [
    0
   ],
   "explain": "Inversions are counted during the merge.",
   "id": "dc-d-hub",
   "concept": "Quick check",
   "diff": "medium",
   "sec": "hub"
  },
  "tricky": null
 }
});
/* One explanation of why the master rule works: keep the fuller one. */
(function(){PDSA.topics["divide-conquer"].sections.forEach(function(s){if(s.id!=="master")return;
 s.blocks=s.blocks.filter(function(b){return !(b.t==="p"&&String(b.md).indexOf("**Why it works.**")===0)})})})();

/* Tips and tricks boxes. */
(function(T){PDSA.topics["divide-conquer"].sections.forEach(function(s){if(!T[s.id])return;
  var at=s.blocks.findIndex(function(b){return b.t==="co"&&b.kind==="remember"});if(at<0)at=s.blocks.length;
  s.blocks.splice(at,0,T[s.id])})})({
 "idea": {
  "t": "co",
  "kind": "tip",
  "title": "Tips and tricks",
  "md": "- Read two numbers from the code: how many recursive calls, and the size given to each. They are $a$ and $b$.\n- Whatever the function does outside its recursive calls is the combine cost.\n- Find the base case before tracing, so you know where the recursion stops."
 }
});

/* Everyday pictures for the idea. */
(function(A){PDSA.topics["divide-conquer"].sections.forEach(function(s){if(A[s.id])s.blocks.splice(1,0,A[s.id])})})({
 "write": {
  "t": "co",
  "kind": "analogy",
  "title": "Picture it",
  "md": "Counting the work of a family tree: note how many children each person has, how much smaller each child's job is, and what the parent does personally."
 },
 "tree": {
  "t": "co",
  "kind": "analogy",
  "title": "Picture it",
  "md": "A company chart. Add up the work done on each floor, then add the floors."
 },
 "master": {
  "t": "co",
  "kind": "analogy",
  "title": "Picture it",
  "md": "A race between two crowds: the number of small jobs at the bottom, and the work at the top. The bigger side decides the total, and a tie costs one extra factor of $\\log n$."
 },
 "mom": {
  "t": "co",
  "kind": "analogy",
  "title": "Picture it",
  "md": "Choosing a typical height in a large school: take the middle pupil of every small group, then the middle of those. The result cannot be extreme."
 },
 "cp": {
  "t": "co",
  "kind": "analogy",
  "title": "Picture it",
  "md": "Finding the two closest houses in a town cut by a road: search each side, then walk only the narrow strip beside the road."
 }
});

/* New words and explain-it-back, one per lesson. */
(function(W){PDSA.topics["divide-conquer"].sections.forEach(function(s){var w=W[s.id];if(!w)return;
  s.blocks.splice(1,0,w[0]);
  var at=s.blocks.findIndex(function(b){return b.t==="co"&&b.kind==="remember"});if(at<0)at=s.blocks.length;
  s.blocks.splice(at,0,w[1])})})({
 "idea": [
  {
   "t": "table",
   "head": [
    "New word",
    "Meaning"
   ],
   "rows": [
    [
     "**subproblem**",
     "a smaller copy of the same problem"
    ],
    [
     "**base case**",
     "an input so small that it is answered directly"
    ],
    [
     "**combine**",
     "the work that joins the answers of the parts"
    ]
   ]
  },
  {
   "t": "back",
   "q": "Why does a recursive method need a base case?",
   "a": "Without it the calls never stop. The base case is the size at which the answer is known with no further call."
  }
 ],
 "write": [
  {
   "t": "table",
   "head": [
    "New word",
    "Meaning"
   ],
   "rows": [
    [
     "**recurrence**",
     "a formula for the running time that uses the running time of smaller inputs"
    ],
    [
     "**$a$**",
     "the number of recursive calls"
    ],
    [
     "**$n/b$**",
     "the size given to each call"
    ]
   ]
  },
  {
   "t": "back",
   "q": "How do you turn recursive code into a recurrence?",
   "a": "Count the calls, note the size passed to each, and add the cost of all work done outside the calls."
  }
 ],
 "tree": [
  {
   "t": "table",
   "head": [
    "New word",
    "Meaning"
   ],
   "rows": [
    [
     "**recursion tree**",
     "a drawing with one node for each call"
    ],
    [
     "**level**",
     "all calls at the same depth"
    ],
    [
     "**depth**",
     "the number of times the size is divided before reaching the base case"
    ]
   ]
  },
  {
   "t": "back",
   "q": "How do you get the total cost from a recursion tree?",
   "a": "Find the work on one level as a function of the depth, then add the levels from the root down to the leaves."
  }
 ],
 "master": [
  {
   "t": "table",
   "head": [
    "New word",
    "Meaning"
   ],
   "rows": [
    [
     "**leaf work**",
     "$n^{\\log_b a}$, the cost carried by the base cases"
    ],
    [
     "**root work**",
     "$f(n)$, the cost of the first call outside recursion"
    ],
    [
     "**dominates**",
     "grows faster by at least a power of $n$"
    ]
   ]
  },
  {
   "t": "back",
   "q": "What does the master theorem compare?",
   "a": "The leaf work with the root work. The larger one gives the answer; if they match, multiply by $\\log n$."
  }
 ],
 "inv": [
  {
   "t": "table",
   "head": [
    "New word",
    "Meaning"
   ],
   "rows": [
    [
     "**inversion**",
     "a pair $i<j$ with $L[i]>L[j]$"
    ],
    [
     "**merge step**",
     "joining two sorted halves into one sorted list"
    ],
    [
     "**cross inversion**",
     "an inversion with one element in each half"
    ]
   ]
  },
  {
   "t": "back",
   "q": "Why can a whole group of inversions be counted at once while merging?",
   "a": "The left half is sorted. If a right element is smaller than the current left element, it is also smaller than everything after it on the left."
  }
 ],
 "qs": [
  {
   "t": "table",
   "head": [
    "New word",
    "Meaning"
   ],
   "rows": [
    [
     "**pivot**",
     "the element used to split the list"
    ],
    [
     "**partition**",
     "rearranging so smaller elements come before the pivot and larger ones after"
    ],
    [
     "**rank**",
     "the position an element would have in sorted order"
    ]
   ]
  },
  {
   "t": "back",
   "q": "Why does Quickselect recurse into only one side?",
   "a": "After partitioning, the pivot's rank is known, so the wanted element can lie on only one side."
  }
 ],
 "mom": [
  {
   "t": "table",
   "head": [
    "New word",
    "Meaning"
   ],
   "rows": [
    [
     "**block**",
     "a group of 5 neighbouring elements"
    ],
    [
     "**block median**",
     "the middle value of a sorted block"
    ],
    [
     "**good pivot**",
     "one that is guaranteed to discard a fixed fraction of the list"
    ]
   ]
  },
  {
   "t": "back",
   "q": "What does the median of medians guarantee?",
   "a": "The exact median of the block medians has a fixed fraction of the elements on each side, so the remaining list always shrinks by a constant factor and selection is $O(n)$. The short exam code only approximates that median, so its own pivot is not guaranteed."
  }
 ],
 "cp": [
  {
   "t": "table",
   "head": [
    "New word",
    "Meaning"
   ],
   "rows": [
    [
     "**dividing line**",
     "the vertical line that splits the points into halves"
    ],
    [
     "**$d$**",
     "the smaller of the two distances found in the halves"
    ],
    [
     "**strip**",
     "the points within $d$ of the dividing line"
    ]
   ]
  },
  {
   "t": "back",
   "q": "Why is it enough to look in the strip?",
   "a": "A closer pair that crosses the line must have both points within $d$ of it, and each such point has only a few neighbours to compare."
  }
 ]
});

/* A diagram for each lesson that had none. */
(function(F){PDSA.topics["divide-conquer"].sections.forEach(function(s){if(F[s.id])s.blocks.splice(3,0,F[s.id])})})({
 "write": {
  "t": "fig",
  "svg": "<svg viewBox=\"0 0 360 222\" role=\"img\" aria-label=\"From code to recurrence: count the recursive calls: a, then find the size of each call: n/b, then add the work outside the calls: f(n), then T(n) = a T(n/b) + f(n)\" style=\"display:block;width:100%;max-width:420px;height:auto;margin:10px auto;color:inherit\"><rect x=\"10\" y=\"1\" width=\"340\" height=\"38\" rx=\"9\" fill=\"none\" stroke=\"currentColor\" stroke-opacity=\".55\" stroke-width=\"1.5\"/><text x=\"180\" y=\"25\" text-anchor=\"middle\" font-size=\"13\" fill=\"currentColor\">count the recursive calls: a</text><path d=\"M180 41v13m-5-5l5 6 5-6\" fill=\"none\" stroke=\"currentColor\" stroke-opacity=\".7\" stroke-width=\"1.5\"/><rect x=\"10\" y=\"59\" width=\"340\" height=\"38\" rx=\"9\" fill=\"none\" stroke=\"currentColor\" stroke-opacity=\".55\" stroke-width=\"1.5\"/><text x=\"180\" y=\"83\" text-anchor=\"middle\" font-size=\"13\" fill=\"currentColor\">find the size of each call: n/b</text><path d=\"M180 99v13m-5-5l5 6 5-6\" fill=\"none\" stroke=\"currentColor\" stroke-opacity=\".7\" stroke-width=\"1.5\"/><rect x=\"10\" y=\"117\" width=\"340\" height=\"38\" rx=\"9\" fill=\"none\" stroke=\"currentColor\" stroke-opacity=\".55\" stroke-width=\"1.5\"/><text x=\"180\" y=\"141\" text-anchor=\"middle\" font-size=\"13\" fill=\"currentColor\">add the work outside the calls: f(n)</text><path d=\"M180 157v13m-5-5l5 6 5-6\" fill=\"none\" stroke=\"currentColor\" stroke-opacity=\".7\" stroke-width=\"1.5\"/><rect x=\"10\" y=\"175\" width=\"340\" height=\"38\" rx=\"9\" fill=\"none\" stroke=\"currentColor\" stroke-opacity=\".55\" stroke-width=\"1.5\"/><text x=\"180\" y=\"199\" text-anchor=\"middle\" font-size=\"13\" fill=\"currentColor\">T(n) = a T(n/b) + f(n)</text></svg>",
  "caption": "From code to recurrence"
 }
});
/* Gap fill: facts that past-question options ask about. Examples were run in code. [ADDED] */
(function(B){PDSA.topics["divide-conquer"].sections.forEach(function(s){if(s.id!=="mom")return;var n=s.blocks.length,i=n&&s.blocks[n-1].t==="back"?n-1:n;Array.prototype.splice.apply(s.blocks,[i,0].concat(B))})})([
 {
  "t": "p",
  "md": "### Which pivot rules give a worst case of $O(n)$?\n\nA worst-case promise needs two things on **every** round: the larger side is at most a fixed fraction of $n$, and finding the pivot costs no more than $O(n)$."
 },
 {
  "t": "table",
  "head": [
   "Pivot rule",
   "Worst case",
   "Why"
  ],
  "rows": [
   [
    "One random element",
    "$O(n^2)$",
    "Bad luck can pick the smallest every time. Only the **expected** time is $O(n)$."
   ],
   [
    "Median of a random sample of $k$ elements, $k$ fixed",
    "$O(n^2)$",
    "The sample can be the $k$ smallest. Its median then removes only a few elements, a **constant** number: $T(n)=T(n-c)+O(n)$."
   ],
   [
    "Sort the current part and take its true median",
    "$O(n\\log n)$",
    "The split is perfect but the sort is too dear: $T(n)=T(n/2)+O(n\\log n)=O(n\\log n)$."
   ],
   [
    "Median of Medians",
    "$O(n)$",
    "Always a constant-fraction split, found in linear time."
   ]
  ]
 },
 {
  "t": "co",
  "kind": "warn",
  "title": "Better odds are not a guarantee",
  "md": "A bigger fixed sample makes a bad pivot **less likely**. It does not make it impossible, and worst case asks about what is possible."
 }
]);

/* Teaching batch: lesson edits. Topic scope checked against the course textbook weeks 4 and 8
   (pdsaiitm.github.io); wording and examples are original. [ADDED] */
(function runtime(B) {
  var t = PDSA.topics[B.topic];
  function sec(id) { var s = t.sections.filter(function (x) { return x.id === id; })[0]; if (!s) throw new Error('no section ' + id); return s; }
  Object.keys(B.edit || {}).forEach(function (id) {
    var s = sec(id), e = B.edit[id], old = s.blocks;
    if (e.blocks) s.blocks = e.blocks.map(function (x) {
      if (!x.keep) return x;
      var k = JSON.stringify(x.keep).slice(1, -1), hit = old.filter(function (b) { return JSON.stringify(b).indexOf(k) >= 0; });
      if (hit.length !== 1) throw new Error(id + ': ' + hit.length + ' blocks match ' + x.keep);
      return x.set ? Object.assign({}, hit[0], x.set) : hit[0];
    });
    Object.assign(s, e.set || {});
    if (e.quiz) s.quiz = (s.quiz || []).filter(function (q) { return (e.drop || []).indexOf(q.id) < 0; }).map(function (q) {
      return e.quiz.filter(function (n) { return n.id === q.id; })[0] || q;
    }).concat(e.quiz.filter(function (n) { return !(s.quiz || []).some(function (q) { return q.id === n.id; }); }));
  });
  (B.add || []).forEach(function (a) {
    var i = t.sections.indexOf(sec(a.after));
    Array.prototype.splice.apply(t.sections, [i + 1, 0].concat(a.sections));
    var j = (t.roadmap || []).map(function (r) { return r[1]; }).indexOf(a.after);
    if (j >= 0) Array.prototype.splice.apply(t.roadmap, [j + 1, 0].concat(a.sections.map(function (s) { return [s.title, s.id]; })));
  });
  (B.checklist || []).forEach(function (c) { t.checklist.push(c); });
  (B.flash || []).forEach(function (f) { t.flash.push(f); });
  if (B.branches) Array.prototype.unshift.apply(t.mindmap.branches, B.branches);
})({
 "topic": "divide-conquer",
 "edit": {
  "qs": {
   "blocks": [
    {
     "keep": "How do you find the k-th smallest value"
    },
    {
     "keep": "New word"
    },
    {
     "keep": "**Problem.** Given an unsorted list"
    },
    {
     "keep": "3rd shortest student"
    },
    {
     "keep": "**Partition** with pivot"
    },
    {
     "keep": "only one side can contain the answer"
    },
    {
     "t": "co",
     "kind": "formula",
     "title": "The three zones to watch",
     "md": "While scanning, the list is always: **pivot** · **small** zone (positions up to $i$, all ≤ pivot) · **large** zone (after $i$ up to $j$, all > pivot) · **unseen**. A new small element is swapped with the first large one (position $i+1$), which keeps both zones unbroken. A new large element needs no move."
    },
    {
     "t": "frames",
     "title": "Partition [5, 9, 2, 8, 4, 7, 1] with pivot 5 (yellow: pivot and small, red: large)",
     "frames": [
      {
       "fig": {
        "rows": [
         {
          "label": "list",
          "arr": [
           5,
           9,
           2,
           8,
           4,
           7,
           1
          ],
          "hl": [
           0
          ],
          "bad": []
         }
        ],
        "bw": 40
       },
       "text": "**Start.** Pivot = first element = **5**. `i = 0`: the \"small\" zone after the pivot is empty."
      },
      {
       "fig": {
        "rows": [
         {
          "label": "list",
          "arr": [
           5,
           9,
           2,
           8,
           4,
           7,
           1
          ],
          "hl": [
           0
          ],
          "bad": [
           1
          ]
         }
        ],
        "bw": 40
       },
       "text": "`j=1`: 9 > 5, so leave it; the large zone grows.\n\nsmall: []   large: [9]   unseen: [2, 8, 4, 7, 1]"
      },
      {
       "fig": {
        "rows": [
         {
          "label": "list",
          "arr": [
           5,
           2,
           9,
           8,
           4,
           7,
           1
          ],
          "hl": [
           0,
           1
          ],
          "bad": [
           2
          ]
         }
        ],
        "bw": 40
       },
       "text": "`j=2`: 2 ≤ 5, so `i` becomes 1 and 2 is swapped into position 1.\n\nsmall: [2]   large: [9]   unseen: [8, 4, 7, 1]"
      },
      {
       "fig": {
        "rows": [
         {
          "label": "list",
          "arr": [
           5,
           2,
           9,
           8,
           4,
           7,
           1
          ],
          "hl": [
           0,
           1
          ],
          "bad": [
           2,
           3
          ]
         }
        ],
        "bw": 40
       },
       "text": "`j=3`: 8 > 5, so leave it; the large zone grows.\n\nsmall: [2]   large: [9, 8]   unseen: [4, 7, 1]"
      },
      {
       "fig": {
        "rows": [
         {
          "label": "list",
          "arr": [
           5,
           2,
           4,
           8,
           9,
           7,
           1
          ],
          "hl": [
           0,
           1,
           2
          ],
          "bad": [
           3,
           4
          ]
         }
        ],
        "bw": 40
       },
       "text": "`j=4`: 4 ≤ 5, so `i` becomes 2 and 4 is swapped into position 2.\n\nsmall: [2, 4]   large: [8, 9]   unseen: [7, 1]"
      },
      {
       "fig": {
        "rows": [
         {
          "label": "list",
          "arr": [
           5,
           2,
           4,
           8,
           9,
           7,
           1
          ],
          "hl": [
           0,
           1,
           2
          ],
          "bad": [
           3,
           4,
           5
          ]
         }
        ],
        "bw": 40
       },
       "text": "`j=5`: 7 > 5, so leave it; the large zone grows.\n\nsmall: [2, 4]   large: [8, 9, 7]   unseen: [1]"
      },
      {
       "fig": {
        "rows": [
         {
          "label": "list",
          "arr": [
           5,
           2,
           4,
           1,
           9,
           7,
           8
          ],
          "hl": [
           0,
           1,
           2,
           3
          ],
          "bad": [
           4,
           5,
           6
          ]
         }
        ],
        "bw": 40
       },
       "text": "`j=6`: 1 ≤ 5, so `i` becomes 3 and 1 is swapped into position 3.\n\nsmall: [2, 4, 1]   large: [9, 7, 8]   unseen: []"
      },
      {
       "fig": {
        "rows": [
         {
          "label": "list",
          "arr": [
           1,
           2,
           4,
           5,
           9,
           7,
           8
          ],
          "hl": [
           3
          ],
          "bad": []
         }
        ],
        "bw": 40
       },
       "text": "**Finish.** Swap the pivot with position `i = 3`, the last small element. Now **[1, 2, 4, 5, 9, 7, 8]**: everything left of 5 is ≤ 5, everything right is > 5, so 5 has **rank 4**."
      }
     ]
    },
    {
     "keep": "partition (first element as pivot)"
    },
    {
     "keep": "Now the main function from"
    },
    {
     "keep": "mystery = Quick Select"
    },
    {
     "t": "co",
     "kind": "notice",
     "title": "Why k changes only when you go right",
     "md": "The pivot's rank **inside the current range** is $\\texttt{pos} - \\texttt{lower} + 1$. Going left, the smallest items are still there, so $k$ stays. Going right, you throw away exactly that many smaller items, so the new $k$ is $k - (\\texttt{pos}-\\texttt{lower}+1)$."
    },
    {
     "t": "trace",
     "title": "Run on [5, 9, 2, 8, 4, 7, 1], k = 6",
     "head": [
      "step",
      "range after partition",
      "pivot",
      "pivot rank",
      "k",
      "decision"
     ],
     "rows": [
      [
       "1",
       "[1, 2, 4, 5, 9, 7, 8]",
       "5",
       "4",
       "6",
       "rank < k: go right, new k = 6 − 4 = 2"
      ],
      [
       "2",
       "[8, 7, 9]",
       "9",
       "3",
       "2",
       "rank > k: go left, same k"
      ],
      [
       "3",
       "[7, 8]",
       "8",
       "2",
       "2",
       "rank = k: return 8"
      ]
     ],
     "stepper": true,
     "noteLast": false,
     "foot": "Result: **8**, the 6th smallest."
    },
    {
     "keep": "the pivot splits the list roughly in half, so"
    },
    {
     "keep": "Work per step when each partition"
    },
    {
     "keep": "Measured worst case"
    },
    {
     "keep": "algorithm is the same"
    },
    {
     "keep": "Which case is Quick Select linear"
    },
    {
     "keep": "Decision flow of Quick Select"
    },
    {
     "keep": "does more work than needed"
    },
    {
     "keep": "Why average $O(n)$?"
    },
    {
     "keep": "rank $(n+1)/2$"
    },
    {
     "keep": "Trace for the 2nd largest"
    },
    {
     "keep": "Recognition cues"
    },
    {
     "keep": "Sorted input, first element as pivot"
    },
    {
     "keep": "Why does Quickselect recurse"
    },
    {
     "keep": "Partition, then go one way"
    },
    {
     "keep": "Pick a pivot and partition"
    }
   ]
  },
  "mom": {
   "blocks": [
    {
     "keep": "How can a pivot be guaranteed"
    },
    {
     "keep": "middle value of a sorted block"
    },
    {
     "keep": "Choosing a typical height"
    },
    {
     "keep": "A random pivot can be unlucky"
    },
    {
     "t": "co",
     "kind": "notice",
     "title": "Two different jobs",
     "md": "**Choosing** a pivot (this is what Median of Medians does) and **selecting** the k-th smallest (Quick Select, which partitions around that pivot) are separate steps with separate costs. Read each question for which one it asks about."
    },
    {
     "keep": "**MoM pivot.** (1)"
    },
    {
     "keep": "a fixed fraction of the items on each side"
    },
    {
     "keep": "def MoM(L)"
    },
    {
     "keep": "Dry run of MoM on a 12-item list"
    },
    {
     "keep": "Read the index rule in the code"
    },
    {
     "keep": "Why is it a good pivot?"
    },
    {
     "keep": "Green cells are all at least"
    },
    {
     "keep": "elements in blocks whose median"
    },
    {
     "t": "co",
     "kind": "formula",
     "title": "What the count assumes",
     "md": "The 30/70 count above uses the pivot that is the **exact** median of the block medians (full Fast Select gets it by calling selection again on that list). Then each side has at most about $\\dfrac{7n}{10}$ elements. The short code above only approximates that median by repeating the block step, so its pivot can fall outside the 30/70 range. In a dry run, still follow the code exactly."
    },
    {
     "t": "p",
     "md": "**Cost, one job at a time.** Choosing the pivot with the short code: $P(n)=P(n/5)+O(n)=O(n)$. Selecting with an exact median of medians: $T(n)\\le T(n/5)+T(7n/10)+cn$, where the first term finds that median and the second continues on the larger side. The two sizes add to $0.9n$, so the levels cost at most $cn,\\ 0.9cn,\\ 0.81cn,\\dots$, which adds to at most $10cn$: $T(n)=O(n)$. Some questions simplify this to $T(n)=T(n/2)+O(n)=O(n)$."
    },
    {
     "keep": "**Why blocks of 5?** Take blocks"
    },
    {
     "keep": "larger side at most (fraction of"
    },
    {
     "keep": "If the two fractions **add to 1 or more**"
    },
    {
     "keep": "5-Mid-Mid"
    },
    {
     "keep": "MoM on a 15-element list"
    },
    {
     "keep": "A short list and a fixed index"
    },
    {
     "keep": "Which pivot rules give a worst case"
    },
    {
     "keep": "One random element"
    },
    {
     "keep": "A bigger fixed sample makes"
    },
    {
     "keep": "It returns the exact median"
    },
    {
     "keep": "**Exam facts.**"
    },
    {
     "keep": "Median of Medians runner"
    },
    {
     "keep": "What does the median of medians guarantee"
    },
    {
     "keep": "Blocks of five buy a guaranteed split"
    },
    {
     "keep": "Make blocks of five"
    }
   ]
  },
  "tree": {
   "blocks": [
    {
     "keep": "How do you add up the work of all"
    },
    {
     "keep": "**recursion tree**"
    },
    {
     "keep": "A company chart"
    },
    {
     "keep": "Draw it as a tree"
    },
    {
     "keep": "At level $i$: there are"
    },
    {
     "keep": "Grouping calls by level"
    },
    {
     "keep": "T(n) = 2T(n/2) + n with n = 64"
    },
    {
     "keep": "T(n) = 4T(n/2) + n with n = 64"
    },
    {
     "keep": "T(n) = 2T(n/8) + n with n = 512"
    },
    {
     "keep": "T(n) = T(n-1) + n with n = 8"
    },
    {
     "keep": "Every recurrence falls in one of"
    },
    {
     "t": "co",
     "kind": "formula",
     "title": "Adding the levels without a formula",
     "md": "**Equal levels:** $c+c+\\dots+c$ = (number of levels) × $c$.\n\n**Halving going down:** $n+\\frac n2+\\frac n4+\\dots$ Picture a bar of length $2n$: the first term fills half of it and each later term fills half of what is still empty, so the sum stays **below $2n$**. The top level decides.\n\n**Doubling going down:** $1+2+4+8=15=2\\cdot 8-1$. All earlier terms together are smaller than the last one, so the sum is **below twice the last term**. The bottom level decides.\n\nThe same holds for any fixed ratio other than 1; only the constant (here 2) changes."
    },
    {
     "t": "back",
     "q": "A tree has level costs 81, 27, 9, 3, 1. Another has 1, 3, 9, 27, 81. Which level decides each total, and what are the totals?",
     "a": "Both add to 121. In the first the root (81) decides; in the second the bottom (81) does. In each case the total is within 1.5 times the largest level."
    },
    {
     "keep": "Do not add the cost of one level"
    },
    {
     "keep": "Add the levels yourself"
    },
    {
     "keep": "Why does the master rule have exactly three cases"
    },
    {
     "keep": "n^d\\left(\\dfrac{a}{b^d}\\right)^i"
    },
    {
     "keep": "Series behaves like"
    },
    {
     "keep": "Check the last row"
    },
    {
     "keep": "Cost of each level for $n=16$"
    },
    {
     "keep": "Picture to remember"
    },
    {
     "keep": "Level table for $T(n)=3T(n/3)+n$"
    },
    {
     "keep": "Compare two similar recurrences"
    },
    {
     "keep": "When the leaves win"
    },
    {
     "keep": "How do you get the total cost from a recursion tree"
    },
    {
     "keep": "Cost per level, then sum"
    },
    {
     "keep": "Draw the first two or three levels"
    }
   ]
  },
  "write": {
   "blocks": [
    {
     "keep": "Given code, how do you write"
    },
    {
     "keep": "New word"
    },
    {
     "keep": "family tree: note how many children"
    },
    {
     "keep": "From code to recurrence"
    },
    {
     "keep": "A **recurrence** is an equation"
    },
    {
     "keep": "recursive calls are *executed*"
    },
    {
     "keep": "The time of one call is the time"
    },
    {
     "keep": "Apply the recipe to"
    },
    {
     "keep": "Answer for find_min"
    },
    {
     "keep": "which recurrence represents find_min"
    },
    {
     "keep": "Binary search (for comparison)"
    },
    {
     "keep": "Count calls that are *executed*"
    },
    {
     "keep": "Code idea"
    },
    {
     "t": "code",
     "title": "The O(n) part of \"largest sum of a contiguous block\"",
     "code": "def max_crossing_sum(A, low, mid, high):      # halves are A[low:mid] and A[mid:high]\n    left = total = A[mid - 1]\n    for i in range(mid - 2, low - 1, -1): # best block ENDING at the border\n        total += A[i]\n        left = max(left, total)\n    right = total = A[mid]\n    for j in range(mid + 1, high):        # best block STARTING at the border\n        total += A[j]\n        right = max(right, total)\n    return left + right\n\ndef max_block(A, low, high):              # call as max_block(A, 0, len(A))\n    if high - low == 1:                   # base case: one element\n        return A[low]\n    mid = (low + high) // 2\n    return max(max_block(A, low, mid),\n               max_block(A, mid, high),\n               max_crossing_sum(A, low, mid, high))"
    },
    {
     "keep": "The function `max_crossing_sum` has two"
    },
    {
     "keep": "Divide into 6 pieces"
    },
    {
     "keep": "Check the recurrence against real counts"
    },
    {
     "keep": "Exam move"
    },
    {
     "keep": "what hides extra work?"
    },
    {
     "keep": "What you see in the code",
     "set": {
      "head": [
       "What you see in the code",
       "Hidden extra work",
       "Recurrence"
      ],
      "rows": [
       [
        "two calls on halves + `min(a, b)`",
        "$O(1)$",
        "$2T(n/2)+O(1)$"
       ],
       [
        "two calls on halves + a `for` loop over the range",
        "$O(n)$",
        "$2T(n/2)+O(n)$"
       ],
       [
        "two calls on `L[:mid]` and `L[mid:]` and nothing else",
        "**slicing copies the list: $O(n)$**",
        "$2T(n/2)+O(n)$"
       ],
       [
        "one call on half + one `for` loop",
        "$O(n)$",
        "$T(n/2)+O(n)$"
       ],
       [
        "one call with size $n-1$ + a `for` loop",
        "$O(n)$",
        "$T(n-1)+O(n)$"
       ],
       [
        "one call with size $n-1$ + constant work",
        "$O(1)$",
        "$T(n-1)+O(1)$"
       ],
       [
        "three calls on halves + linear work",
        "$O(n)$",
        "$3T(n/2)+O(n)$"
       ]
      ]
     }
    },
    {
     "keep": "Short code, hidden linear work"
    },
    {
     "keep": "copies the elements"
    },
    {
     "keep": "Method in four lines"
    },
    {
     "keep": "Read the code, write the recurrence"
    },
    {
     "keep": "A loop does not mean"
    },
    {
     "keep": "How do you turn recursive code"
    },
    {
     "keep": "**Calls, size, extra work.**"
    },
    {
     "keep": "Count the recursive calls."
    }
   ]
  }
 },
 "add": [
  {
   "after": "cp",
   "sections": [
    {
     "id": "mult",
     "title": "Multiplying large numbers: Karatsuba",
     "studying": "How three half-size multiplications can do the work that looks like it needs four.",
     "why": "It is the clearest case of divide and conquer improving the exponent: fewer recursive calls beat the obvious split.",
     "plain": "Cut both numbers in half. Three smaller products plus some adding and shifting rebuild the answer.",
     "blocks": [
      {
       "t": "p",
       "md": "**The question this lesson answers.** Can two n-digit numbers be multiplied with fewer than about n² digit multiplications?"
      },
      {
       "t": "p",
       "md": "**Start with school multiplication.** Every digit of one number meets every digit of the other, so two $n$-digit numbers need $n^2$ single-digit multiplications."
      },
      {
       "t": "p",
       "md": "**Split both numbers** into a high and a low half of $m=n/2$ digits: $x=a\\cdot10^m+b$ and $y=c\\cdot10^m+d$. Multiplying out:\n\n$$xy = ac\\cdot10^{2m} + (ad+bc)\\cdot10^{m} + bd$$"
      },
      {
       "t": "p",
       "md": "That uses **four** half-size products $ac, ad, bc, bd$. Shifting by a power of 10 and adding cost only $O(n)$. So $T(n)=4T(n/2)+O(n)$, which is $O(n^2)$: splitting alone gains nothing."
      },
      {
       "t": "back",
       "q": "We never need ad and bc separately, only their sum. Can you get ad + bc from one multiplication, given that ac and bd are already known? Try (a + b)(c + d).",
       "a": "(a + b)(c + d) = ac + ad + bc + bd. Subtract the two products already known: ad + bc = (a + b)(c + d) − ac − bd."
      },
      {
       "t": "co",
       "kind": "formula",
       "title": "Karatsuba's three products",
       "md": "$p=ac,\\qquad q=bd,\\qquad r=(a+b)(c+d)$\n\n$$xy = p\\cdot10^{2m} + (r-p-q)\\cdot10^{m} + q$$\n\n**Three** multiplications of about half the size. The extra additions and subtractions cost $O(n)$."
      },
      {
       "t": "ex",
       "level": "exam",
       "title": "Worked: 4731 × 2658",
       "problem": "Multiply 4731 by 2658 using one split.",
       "asked": "The three products, the middle term and the answer.",
       "idea": "m = 2, so a = 47, b = 31, c = 26, d = 58.",
       "steps": [
        "$p = 47\\times26 = 1222$.",
        "$q = 31\\times58 = 1798$.",
        "$r = (47+31)(26+58) = 78\\times84 = 6552$.",
        "Middle: $r-p-q = 6552-1222-1798 = 3532$.",
        "Assemble: $1222\\cdot10^4 + 3532\\cdot10^2 + 1798 = 12220000 + 353200 + 1798$."
       ],
       "ans": "$12574998$",
       "mistake": "Writing the middle term as r alone, or shifting it by 10^4 instead of 10^2."
      },
      {
       "t": "trace",
       "title": "One level deeper: p = 47 × 26 by the same rule (m = 1)",
       "head": [
        "step",
        "calculation",
        "value"
       ],
       "rows": [
        [
         "split",
         "a=4, b=7, c=2, d=6",
         "-"
        ],
        [
         "p",
         "4 × 2",
         "8"
        ],
        [
         "q",
         "7 × 6",
         "42"
        ],
        [
         "r",
         "(4+7) × (2+6) = 11 × 8",
         "88"
        ],
        [
         "middle",
         "88 − 8 − 42",
         "38"
        ],
        [
         "assemble",
         "8·100 + 38·10 + 42",
         "1222"
        ]
       ],
       "stepper": true,
       "noteLast": false,
       "foot": "The sum a + b can have one digit more than a half (11 here). The same rule still applies to it, and it does not change the growth rate."
      },
      {
       "t": "code",
       "title": "Karatsuba on Python integers",
       "code": "def karatsuba(x, y):                     # x, y are non-negative integers\n    if x < 10 or y < 10:                 # base case: a one-digit factor\n        return x * y\n    m = max(len(str(x)), len(str(y))) // 2\n    a, b = divmod(x, 10 ** m)            # x = a * 10**m + b\n    c, d = divmod(y, 10 ** m)\n    p = karatsuba(a, c)\n    q = karatsuba(b, d)\n    r = karatsuba(a + b, c + d)\n    return p * 10 ** (2 * m) + (r - p - q) * 10 ** m + q"
      },
      {
       "t": "co",
       "kind": "warn",
       "title": "Use integer division",
       "md": "Write $m$ with $\\texttt{//}$. With $\\texttt{/}$ it becomes a float, the powers of 10 become floats, and large products lose digits."
      },
      {
       "t": "p",
       "md": "**The recurrence.** $T(n)=3T(n/2)+O(n)$. In the recursion tree, level $i$ has $3^i$ calls of size $n/2^i$, so it costs about $n\\,(3/2)^i$. The costs **grow** going down, so the leaves decide: $3^{\\log_2 n}=n^{\\log_2 3}\\approx n^{1.585}$."
      },
      {
       "t": "table",
       "head": [
        "Digits n",
        "School / four products: n²",
        "Karatsuba leaves: 3^(log₂ n)"
       ],
       "rows": [
        [
         "4",
         "16",
         "9"
        ],
        [
         "8",
         "64",
         "27"
        ],
        [
         "16",
         "256",
         "81"
        ],
        [
         "1024",
         "1,048,576",
         "59,049"
        ]
       ]
      },
      {
       "t": "table",
       "head": [
        "Version",
        "Recurrence",
        "Time"
       ],
       "rows": [
        [
         "four products",
         "$4T(n/2)+O(n)$",
         "$O(n^2)$"
        ],
        [
         "Karatsuba",
         "$3T(n/2)+O(n)$",
         "$O(n^{\\log_2 3})$"
        ]
       ]
      },
      {
       "t": "back",
       "q": "Why does saving one multiplication change the exponent, not just a constant?",
       "a": "The saving repeats at every level of the recursion: 3 instead of 4 calls, compounded log₂ n times, gives 3^(log₂ n) leaves instead of 4^(log₂ n)."
      },
      {
       "t": "co",
       "kind": "remember",
       "title": "Memory line",
       "md": "**Three products: both highs, both lows, both sums.**"
      },
      {
       "t": "table",
       "head": [
        "Step",
        "Method for any exam question"
       ],
       "rows": [
        [
         "1",
         "Split at the same m for both numbers."
        ],
        [
         "2",
         "Find p, q and r."
        ],
        [
         "3",
         "Middle = r − p − q."
        ],
        [
         "4",
         "Shift p by 2m and the middle by m, then add."
        ]
       ]
      }
     ],
     "remember": [
      "$xy=p\\cdot10^{2m}+(r-p-q)\\cdot10^m+q$.",
      "$3T(n/2)+O(n)=O(n^{\\log_2 3})$."
     ],
     "quiz": [
      {
       "id": "dc-n1",
       "concept": "Check",
       "type": "SA",
       "stem": "Multiply 23 × 41 by Karatsuba with m = 1. What is the middle term r − p − q?",
       "num": {
        "ans": 14,
        "tol": 0
       },
       "diff": "medium",
       "explain": "p = 8, q = 3, r = 5 × 5 = 25, so 25 − 8 − 3 = 14.",
       "sec": "mult"
      },
      {
       "id": "dc-n2",
       "concept": "Check",
       "type": "MCQ",
       "stem": "A method splits each number in half and makes four half-size products plus O(n) extra work. Its time is",
       "options": [
        "$O(n\\log n)$",
        "$O(n^{\\log_2 3})$",
        "$O(n^2)$",
        "$O(n^3)$"
       ],
       "key": [
        2
       ],
       "diff": "medium",
       "explain": "4T(n/2) + O(n): log₂ 4 = 2.",
       "why": {
        "A": "That needs two calls.",
        "B": "That needs three calls.",
        "C": "Correct.",
        "D": "That would need eight calls."
       },
       "sec": "mult"
      },
      {
       "id": "dc-n3",
       "concept": "Check",
       "type": "SA",
       "stem": "With no extra digits from the sums, how many one-digit multiplications does Karatsuba make for two 8-digit numbers?",
       "num": {
        "ans": 27,
        "tol": 0
       },
       "diff": "medium",
       "explain": "Three halvings, three calls each time: 3³.",
       "sec": "mult"
      }
     ],
     "diagnostic": {
      "type": "MCQ",
      "stem": "How many half-size multiplications does Karatsuba make at each step?",
      "options": [
       "3",
       "4",
       "2"
      ],
      "key": [
       0
      ],
      "explain": "p, q and r.",
      "id": "dc-d-mult",
      "concept": "Quick check",
      "diff": "medium",
      "sec": "mult"
     }
    }
   ]
  }
 ],
 "checklist": [
  "I can multiply two numbers by Karatsuba and write its recurrence."
 ],
 "flash": [
  {
   "id": "dc-nf1",
   "kind": "formula",
   "front": "Karatsuba recurrence",
   "back": "$3T(n/2)+O(n)=O(n^{\\log_2 3})$"
  }
 ],
 "branches": []
});

/* Second teaching batch: lessons use their own data (past questions stay unseen until attempted), reasons
   before traces, and foundation lessons marked as such. [ADDED] */
(function runtime(B) {
  var t = PDSA.topics[B.topic];
  function sec(id) { var s = t.sections.filter(function (x) { return x.id === id; })[0]; if (!s) throw new Error('no section ' + id); return s; }
  function find(s, key) {
    var k = key.charAt(0) === '"' ? key : JSON.stringify(key).slice(1, -1), hit = [];
    s.blocks.forEach(function (b, i) { if (JSON.stringify(b).indexOf(k) >= 0) hit.push(i); });
    if (hit.length !== 1) throw new Error(s.id + ': ' + hit.length + ' blocks match ' + key);
    return hit[0];
  }
  B.ops.forEach(function (o) {
    var s = sec(o[0]), i = find(s, o[2]);
    if (o[1] === 'replace') Array.prototype.splice.apply(s.blocks, [i, 1].concat(o[3]));
    else if (o[1] === 'before') Array.prototype.splice.apply(s.blocks, [i, 0].concat(o[3]));
    else if (o[1] === 'after') Array.prototype.splice.apply(s.blocks, [i + 1, 0].concat(o[3]));
    else if (o[1] === 'move') { var b = s.blocks.splice(i, 1)[0]; s.blocks.splice(find(s, o[3]), 0, b); }
    else if (o[1] === 'text') s.blocks[i] = JSON.parse(JSON.stringify(s.blocks[i]).split(JSON.stringify(o[2]).slice(1, -1)).join(JSON.stringify(o[3]).slice(1, -1)));
  });
  (B.order || []).forEach(function (m) {
    var i = t.sections.indexOf(sec(m[0])), s = t.sections.splice(i, 1)[0];
    t.sections.splice(t.sections.indexOf(sec(m[1])), 0, s);
    var r = t.roadmap.map(function (x) { return x[1]; }), a = t.roadmap.splice(r.indexOf(m[0]), 1)[0];
    t.roadmap.splice(t.roadmap.map(function (x) { return x[1]; }).indexOf(m[1]), 0, a);
  });
})({
 "topic": "divide-conquer",
 "ops": [
  [
   "write",
   "replace",
   "which recurrence represents find_min",
   [
    {
     "t": "co",
     "kind": "example",
     "title": "Result",
     "md": "$T(n)=2T(n/2)+1$: two calls run, each on half, with one comparison outside them. A wrong option changes one of those three parts."
    }
   ]
  ],
  [
   "write",
   "text",
   "Look at the `max_subarray_sum` PYQ (Aug 2023 Q15). The",
   "In `max_block` above, the"
  ],
  [
   "master",
   "replace",
   "The trap pair",
   [
    {
     "t": "ex",
     "level": "tricky",
     "title": "Same answer, different reasons",
     "problem": "$T_1=4T_1(n/4)+O(n^2)$ and $T_2=16T_2(n/4)+O(n)$.",
     "asked": "The growth of each.",
     "idea": "Compare a with b to the power d each time.",
     "steps": [
      "$T_1$: $a=4$, $b^d=4^2=16$. $4<16$, the top wins: $O(n^2)$.",
      "$T_2$: $a=16$, $b^d=4$. $16>4$, the leaves win: $O(n^{\\log_4 16})=O(n^2)$."
     ],
     "ans": "Both are $O(n^2)$.",
     "mistake": "Using $n\\log n$ because $a=b$ in $T_1$. Equality means $a=b^d$."
    }
   ]
  ],
  [
   "inv",
   "replace",
   "Significant inversions",
   [
    {
     "t": "ex",
     "level": "exam",
     "title": "A stricter kind of inversion",
     "problem": "Count pairs $i<j$ with $L[i]>2\\,L[j]$ in $L=[10, 2, 15, 4, 1, 6]$.",
     "asked": "The number of such pairs.",
     "idea": "The same hand method with a stricter test: compare with twice the later value.",
     "steps": [
      "For 10: later values with twice below 10 are 2, 4, 1: 3.",
      "For 2: no later value qualifies: 0.",
      "For 15: later values with twice below 15 are 4, 1, 6: 3.",
      "For 4: later values with twice below 4 are 1: 1.",
      "For 1: no later value qualifies: 0."
     ],
     "ans": "7",
     "mistake": "Counting ordinary inversions, or counting a pair where the value is exactly double."
    }
   ]
  ],
  [
   "mom",
   "replace",
   "Median of Medians runner",
   [
    {
     "t": "widget",
     "name": "mom",
     "title": "Median of Medians runner: type any list",
     "props": {
      "list": "31,4,18,7,25,12,40,9,2,16,33,5,21,14,28,11,37,3,19,8,23"
     }
    }
   ]
  ]
 ]
});

/* Step-by-step visualizers: replace or add "frames" blocks after every other lesson patch has run.
   Each frame is a state of the real algorithm (checked by tools/verify_traces.py). */
(function (topic, ops) {
  ops.forEach(function (o) {
    var s = PDSA.topics[topic].sections.filter(function (x) { return x.id === o[0]; })[0], at = [];
    s.blocks.forEach(function (b, i) {
      var key = b.title || b.md || b.q || b.caption || "";
      if (b.t === o[2] && (o[3].charAt(0) === "@" ? b === s.orig[+o[3].slice(1)] : key.indexOf(o[3]) === 0)) at.push(i);
    });
    if (at.length !== 1) throw new Error(topic + "/" + o[0] + ": " + at.length + " blocks match " + o[3]);
    s.blocks.splice.apply(s.blocks, [o[1] === "after" ? at[0] + 1 : at[0], o[1] === "after" ? 0 : 1].concat(o[4]));
  });
})("divide-conquer", [
 ["inv", "replace", "frames", "Counting inversions, element", [{"t":"frames","title":"Counting inversions, element by element","algo":{"name":"inv_each","L":[5,2,4,1,3]},"frames":[
  {"fig":{"cells":[{"label":"L","arr":[5,2,4,1,3],"act":[0],"bad":[1,2,3,4],"done":[]}]},"text":"**5** has these smaller values (red) to its right: 2, 4, 1, 3. That adds **4**.","metrics":[["Current element","L[0] = 5"],["Added now","4"],["Inversions","4"]],"sync":{"type":"table","items":[["L[0]=5","4"]],"label":"Count per element","act":["L[0]=5"]}},
  {"fig":{"cells":[{"label":"L","arr":[5,2,4,1,3],"act":[1],"bad":[3],"done":[0]}]},"text":"**2** has these smaller values (red) to its right: 1. That adds **1**.","metrics":[["Current element","L[1] = 2"],["Added now","1"],["Inversions","5"]],"sync":{"type":"table","items":[["L[0]=5","4"],["L[1]=2","1"]],"label":"Count per element","act":["L[1]=2"]}},
  {"fig":{"cells":[{"label":"L","arr":[5,2,4,1,3],"act":[2],"bad":[3,4],"done":[0,1]}]},"text":"**4** has these smaller values (red) to its right: 1, 3. That adds **2**.","metrics":[["Current element","L[2] = 4"],["Added now","2"],["Inversions","7"]],"sync":{"type":"table","items":[["L[0]=5","4"],["L[1]=2","1"],["L[2]=4","2"]],"label":"Count per element","act":["L[2]=4"]}},
  {"fig":{"cells":[{"label":"L","arr":[5,2,4,1,3],"act":[3],"bad":[],"done":[0,1,2]}]},"text":"**1** has no smaller values to its right. That adds **0**.","metrics":[["Current element","L[3] = 1"],["Added now","0"],["Inversions","7"]],"sync":{"type":"table","items":[["L[0]=5","4"],["L[1]=2","1"],["L[2]=4","2"],["L[3]=1","0"]],"label":"Count per element","act":["L[3]=1"]}},
  {"fig":{"cells":[{"label":"L","arr":[5,2,4,1,3],"act":[4],"bad":[],"done":[0,1,2,3]}]},"text":"**3** has no smaller values to its right. That adds **0**.","metrics":[["Current element","L[4] = 3"],["Added now","0"],["Inversions","7"]],"sync":{"type":"table","items":[["L[0]=5","4"],["L[1]=2","1"],["L[2]=4","2"],["L[3]=1","0"],["L[4]=3","0"]],"label":"Count per element","act":["L[4]=3"]}}
 ]}]],
 ["inv", "replace", "frames", "Counting cross inversions", [{"t":"frames","title":"Counting cross inversions during a merge","algo":{"name":"merge","A":[2,4,5],"B":[1,3]},"frames":[
  {"fig":{"cells":[{"label":"left half (sorted)","arr":[2,4,5],"act":[0],"dim":[]},{"label":"right half (sorted)","arr":[1,3],"act":[0],"dim":[]}]},"text":"Both halves are sorted. Compare the two front values and always take the smaller one.","metrics":[["Current operation","Start"],["Left items waiting","3"],["Cross inversions","0"]],"sync":{"type":"arr","items":[],"label":"Merged so far"}},
  {"fig":{"cells":[{"label":"left half (sorted)","arr":[2,4,5],"act":[0,1,2],"dim":[]},{"label":"right half (sorted)","arr":[1,3],"act":[0],"dim":[]}]},"text":"**1** from the right is smaller than **every** waiting left value.","metrics":[["Current operation","Compare 2 > 1"],["Left items waiting","3"],["Cross inversions","0"]],"sync":{"type":"arr","items":[],"label":"Merged so far"},"link":[[0,0,1,0]]},
  {"fig":{"cells":[{"label":"left half (sorted)","arr":[2,4,5],"act":[],"dim":[]},{"label":"right half (sorted)","arr":[1,3],"act":[],"dim":[0]}]},"text":"1 jumps ahead of 3 left values, so add **3**.","metrics":[["Current operation","Take 1 (right)"],["Left items waiting","3"],["Cross inversions","3"]],"sync":{"type":"arr","items":[1],"label":"Merged so far"}},
  {"fig":{"cells":[{"label":"left half (sorted)","arr":[2,4,5],"act":[0],"dim":[]},{"label":"right half (sorted)","arr":[1,3],"act":[1],"dim":[0]}]},"text":"**2** from the left is not larger: taking it creates no inversion.","metrics":[["Current operation","Compare 2 ≤ 3"],["Left items waiting","3"],["Cross inversions","3"]],"sync":{"type":"arr","items":[1],"label":"Merged so far"},"link":[[0,0,1,1]]},
  {"fig":{"cells":[{"label":"left half (sorted)","arr":[2,4,5],"act":[],"dim":[0]},{"label":"right half (sorted)","arr":[1,3],"act":[],"dim":[0]}]},"text":"2 moves to the output. The count stays 3.","metrics":[["Current operation","Take 2 (left)"],["Left items waiting","2"],["Cross inversions","3"]],"sync":{"type":"arr","items":[1,2],"label":"Merged so far"}},
  {"fig":{"cells":[{"label":"left half (sorted)","arr":[2,4,5],"act":[1,2],"dim":[0]},{"label":"right half (sorted)","arr":[1,3],"act":[1],"dim":[0]}]},"text":"**3** from the right is smaller than **every** waiting left value.","metrics":[["Current operation","Compare 4 > 3"],["Left items waiting","2"],["Cross inversions","3"]],"sync":{"type":"arr","items":[1,2],"label":"Merged so far"},"link":[[0,1,1,1]]},
  {"fig":{"cells":[{"label":"left half (sorted)","arr":[2,4,5],"act":[],"dim":[0]},{"label":"right half (sorted)","arr":[1,3],"act":[],"dim":[0,1]}]},"text":"3 jumps ahead of 2 left values, so add **2**.","metrics":[["Current operation","Take 3 (right)"],["Left items waiting","2"],["Cross inversions","5"]],"sync":{"type":"arr","items":[1,2,3],"label":"Merged so far"}},
  {"fig":{"cells":[{"label":"left half (sorted)","arr":[2,4,5],"act":[],"dim":[0,1,2]},{"label":"right half (sorted)","arr":[1,3],"act":[],"dim":[0,1]}]},"text":"One half is used up, so copy 4, 5. Cross inversions: **5**.","metrics":[["Current operation","Copy the rest"],["Left items waiting","0"],["Cross inversions","5"]],"sync":{"type":"arr","items":[1,2,3,4,5],"label":"Merged so far"}}
 ]}]],
 ["inv", "after", "trace", "Full merge-sort count", [{"t":"frames","title":"Merge sort that counts inversions","algo":{"name":"mergesort","L":[5,2,4,1,3]},"frames":[
  {"fig":{"cells":[{"label":"array","arr":[5,2,4,1,3],"act":[],"dim":[],"done":[]}]},"text":"Merge sort splits until pieces have one item, then merges. Inversions are counted during the merges.","metrics":[["Current operation","Start"],["Working range","[0:5]"],["Inversions","0"]],"sync":{"type":"arr","items":[5,2,4,1,3],"label":"Array"}},
  {"fig":{"cells":[{"label":"array","arr":[5,2,4,1,3],"act":[],"dim":[],"done":[]}]},"text":"Split into `[5, 2]` and `[4, 1, 3]`, and sort each half first.","metrics":[["Current operation","Split [0:5]"],["Working range","[0:5]"],["Inversions","0"]],"sync":{"type":"arr","items":[5,2,4,1,3],"label":"Array"}},
  {"fig":{"cells":[{"label":"array","arr":[5,2,4,1,3],"act":[],"dim":[2,3,4],"done":[]}]},"text":"Split into `[5]` and `[2]`, and sort each half first.","metrics":[["Current operation","Split [0:2]"],["Working range","[0:2]"],["Inversions","0"]],"sync":{"type":"arr","items":[5,2,4,1,3],"label":"Array"}},
  {"fig":{"cells":[{"label":"array","arr":[5,2,4,1,3],"act":[1],"dim":[2,3,4],"done":[]}]},"text":"Merging `[5]` and `[2]`: 2 passes 1 left value, so add **1**.","metrics":[["Current operation","Take 2 (right)"],["Working range","[0:2]"],["Inversions","1"]],"sync":{"type":"arr","items":[2],"label":"Merge buffer"}},
  {"fig":{"cells":[{"label":"array","arr":[2,5,4,1,3],"act":[0,1],"dim":[2,3,4],"done":[]}]},"text":"Copy the leftovers and write `[2, 5]` back. This range is sorted.","metrics":[["Current operation","Merged [0:2]"],["Working range","[0:2]"],["Inversions","1"]],"sync":{"type":"arr","items":[2,5,4,1,3],"label":"Array"}},
  {"fig":{"cells":[{"label":"array","arr":[2,5,4,1,3],"act":[],"dim":[0,1],"done":[]}]},"text":"Split into `[4]` and `[1, 3]`, and sort each half first.","metrics":[["Current operation","Split [2:5]"],["Working range","[2:5]"],["Inversions","1"]],"sync":{"type":"arr","items":[2,5,4,1,3],"label":"Array"}},
  {"fig":{"cells":[{"label":"array","arr":[2,5,4,1,3],"act":[],"dim":[0,1,2],"done":[]}]},"text":"Split into `[1]` and `[3]`, and sort each half first.","metrics":[["Current operation","Split [3:5]"],["Working range","[3:5]"],["Inversions","1"]],"sync":{"type":"arr","items":[2,5,4,1,3],"label":"Array"}},
  {"fig":{"cells":[{"label":"array","arr":[2,5,4,1,3],"act":[3],"dim":[0,1,2],"done":[]}]},"text":"Merging `[1]` and `[3]`: 1 is the smaller front value. No inversion.","metrics":[["Current operation","Take 1 (left)"],["Working range","[3:5]"],["Inversions","1"]],"sync":{"type":"arr","items":[1],"label":"Merge buffer"}},
  {"fig":{"cells":[{"label":"array","arr":[2,5,4,1,3],"act":[3,4],"dim":[0,1,2],"done":[]}]},"text":"Copy the leftovers and write `[1, 3]` back. This range is sorted.","metrics":[["Current operation","Merged [3:5]"],["Working range","[3:5]"],["Inversions","1"]],"sync":{"type":"arr","items":[2,5,4,1,3],"label":"Array"}},
  {"fig":{"cells":[{"label":"array","arr":[2,5,4,1,3],"act":[3],"dim":[0,1],"done":[]}]},"text":"Merging `[4]` and `[1, 3]`: 1 passes 1 left value, so add **1**.","metrics":[["Current operation","Take 1 (right)"],["Working range","[2:5]"],["Inversions","2"]],"sync":{"type":"arr","items":[1],"label":"Merge buffer"}},
  {"fig":{"cells":[{"label":"array","arr":[2,5,4,1,3],"act":[4],"dim":[0,1],"done":[]}]},"text":"Merging `[4]` and `[1, 3]`: 3 passes 1 left value, so add **1**.","metrics":[["Current operation","Take 3 (right)"],["Working range","[2:5]"],["Inversions","3"]],"sync":{"type":"arr","items":[1,3],"label":"Merge buffer"}},
  {"fig":{"cells":[{"label":"array","arr":[2,5,1,3,4],"act":[2,3,4],"dim":[0,1],"done":[]}]},"text":"Copy the leftovers and write `[1, 3, 4]` back. This range is sorted.","metrics":[["Current operation","Merged [2:5]"],["Working range","[2:5]"],["Inversions","3"]],"sync":{"type":"arr","items":[2,5,1,3,4],"label":"Array"}},
  {"fig":{"cells":[{"label":"array","arr":[2,5,1,3,4],"act":[2],"dim":[],"done":[]}]},"text":"Merging `[2, 5]` and `[1, 3, 4]`: 1 passes 2 left values, so add **2**.","metrics":[["Current operation","Take 1 (right)"],["Working range","[0:5]"],["Inversions","5"]],"sync":{"type":"arr","items":[1],"label":"Merge buffer"}},
  {"fig":{"cells":[{"label":"array","arr":[2,5,1,3,4],"act":[0],"dim":[],"done":[]}]},"text":"Merging `[2, 5]` and `[1, 3, 4]`: 2 is the smaller front value. No inversion.","metrics":[["Current operation","Take 2 (left)"],["Working range","[0:5]"],["Inversions","5"]],"sync":{"type":"arr","items":[1,2],"label":"Merge buffer"}},
  {"fig":{"cells":[{"label":"array","arr":[2,5,1,3,4],"act":[3],"dim":[],"done":[]}]},"text":"Merging `[2, 5]` and `[1, 3, 4]`: 3 passes 1 left value, so add **1**.","metrics":[["Current operation","Take 3 (right)"],["Working range","[0:5]"],["Inversions","6"]],"sync":{"type":"arr","items":[1,2,3],"label":"Merge buffer"}},
  {"fig":{"cells":[{"label":"array","arr":[2,5,1,3,4],"act":[4],"dim":[],"done":[]}]},"text":"Merging `[2, 5]` and `[1, 3, 4]`: 4 passes 1 left value, so add **1**.","metrics":[["Current operation","Take 4 (right)"],["Working range","[0:5]"],["Inversions","7"]],"sync":{"type":"arr","items":[1,2,3,4],"label":"Merge buffer"}},
  {"fig":{"cells":[{"label":"array","arr":[1,2,3,4,5],"act":[0,1,2,3,4],"dim":[],"done":[]}]},"text":"Copy the leftovers and write `[1, 2, 3, 4, 5]` back. This range is sorted.","metrics":[["Current operation","Merged [0:5]"],["Working range","[0:5]"],["Inversions","7"]],"sync":{"type":"arr","items":[1,2,3,4,5],"label":"Array"}},
  {"fig":{"cells":[{"label":"array","arr":[1,2,3,4,5],"act":[],"dim":[],"done":[0,1,2,3,4]}]},"text":"Sorted `[1, 2, 3, 4, 5]` with **7** inversions, in $O(n\\log n)$.","metrics":[["Current operation","Done"],["Working range","all"],["Inversions","7"]],"sync":{"type":"arr","items":[1,2,3,4,5],"label":"Array"}}
 ]}]],
 ["qs", "replace", "frames", "Partition [5, 9", [{"t":"frames","title":"Partition [5, 9, 2, 8, 4, 7, 1] with pivot 5","algo":{"name":"partition","L":[5,9,2,8,4,7,1]},"frames":[
  {"fig":{"cells":[{"label":"L","arr":[5,9,2,8,4,7,1],"act":[0],"done":[],"tags":{"0":"pivot,i"}}]},"text":"Pivot = first value **5**. `i` marks the end of the zone of values ≤ pivot (empty now); `j` will scan the rest.","metrics":[["Current operation","Start"],["i (end of small zone)","0"],["Pivot","5"]],"sync":{"type":"arr","items":[5,9,2,8,4,7,1],"label":"Array with pointers","act":[0],"tags":{"0":"pivot,i"}}},
  {"fig":{"cells":[{"label":"L","arr":[5,9,2,8,4,7,1],"act":[1],"done":[],"tags":{"0":"pivot,i","1":"j"}}]},"text":"`j=1`: 9 is bigger than the pivot. Leave it; only `j` moves on.","metrics":[["Current operation","9 > 5"],["i (end of small zone)","0"],["Pivot","5"]],"sync":{"type":"arr","items":[5,9,2,8,4,7,1],"label":"Array with pointers","act":[1],"tags":{"0":"pivot,i","1":"j"}}},
  {"fig":{"cells":[{"label":"L","arr":[5,9,2,8,4,7,1],"act":[1,2],"done":[],"tags":{"0":"pivot","1":"i","2":"j"}}]},"text":"`j=2`: 2 belongs in the small zone. Grow it (`i=1`) and **swap** positions 1 and 2.","metrics":[["Current operation","2 ≤ 5"],["i (end of small zone)","1"],["Pivot","5"]],"sync":{"type":"arr","items":[5,9,2,8,4,7,1],"label":"Array with pointers","act":[1,2],"tags":{"0":"pivot","1":"i","2":"j"}},"link":[[0,1,0,2]]},
  {"fig":{"cells":[{"label":"L","arr":[5,2,9,8,4,7,1],"act":[1],"done":[],"tags":{"0":"pivot","1":"i","2":"j"}}]},"text":"2 is now inside the small zone; the bigger value 9 moved right.","metrics":[["Current operation","Swapped i=1, j=2"],["i (end of small zone)","1"],["Pivot","5"]],"sync":{"type":"arr","items":[5,2,9,8,4,7,1],"label":"Array with pointers","act":[1],"tags":{"0":"pivot","1":"i","2":"j"}}},
  {"fig":{"cells":[{"label":"L","arr":[5,2,9,8,4,7,1],"act":[3],"done":[1],"tags":{"0":"pivot","1":"i","3":"j"}}]},"text":"`j=3`: 8 is bigger than the pivot. Leave it; only `j` moves on.","metrics":[["Current operation","8 > 5"],["i (end of small zone)","1"],["Pivot","5"]],"sync":{"type":"arr","items":[5,2,9,8,4,7,1],"label":"Array with pointers","act":[3],"done":[1],"tags":{"0":"pivot","1":"i","3":"j"}}},
  {"fig":{"cells":[{"label":"L","arr":[5,2,9,8,4,7,1],"act":[2,4],"done":[1],"tags":{"0":"pivot","2":"i","4":"j"}}]},"text":"`j=4`: 4 belongs in the small zone. Grow it (`i=2`) and **swap** positions 2 and 4.","metrics":[["Current operation","4 ≤ 5"],["i (end of small zone)","2"],["Pivot","5"]],"sync":{"type":"arr","items":[5,2,9,8,4,7,1],"label":"Array with pointers","act":[2,4],"done":[1],"tags":{"0":"pivot","2":"i","4":"j"}},"link":[[0,2,0,4]]},
  {"fig":{"cells":[{"label":"L","arr":[5,2,4,8,9,7,1],"act":[2],"done":[1],"tags":{"0":"pivot","2":"i","4":"j"}}]},"text":"4 is now inside the small zone; the bigger value 9 moved right.","metrics":[["Current operation","Swapped i=2, j=4"],["i (end of small zone)","2"],["Pivot","5"]],"sync":{"type":"arr","items":[5,2,4,8,9,7,1],"label":"Array with pointers","act":[2],"done":[1],"tags":{"0":"pivot","2":"i","4":"j"}}},
  {"fig":{"cells":[{"label":"L","arr":[5,2,4,8,9,7,1],"act":[5],"done":[1,2],"tags":{"0":"pivot","2":"i","5":"j"}}]},"text":"`j=5`: 7 is bigger than the pivot. Leave it; only `j` moves on.","metrics":[["Current operation","7 > 5"],["i (end of small zone)","2"],["Pivot","5"]],"sync":{"type":"arr","items":[5,2,4,8,9,7,1],"label":"Array with pointers","act":[5],"done":[1,2],"tags":{"0":"pivot","2":"i","5":"j"}}},
  {"fig":{"cells":[{"label":"L","arr":[5,2,4,8,9,7,1],"act":[3,6],"done":[1,2],"tags":{"0":"pivot","3":"i","6":"j"}}]},"text":"`j=6`: 1 belongs in the small zone. Grow it (`i=3`) and **swap** positions 3 and 6.","metrics":[["Current operation","1 ≤ 5"],["i (end of small zone)","3"],["Pivot","5"]],"sync":{"type":"arr","items":[5,2,4,8,9,7,1],"label":"Array with pointers","act":[3,6],"done":[1,2],"tags":{"0":"pivot","3":"i","6":"j"}},"link":[[0,3,0,6]]},
  {"fig":{"cells":[{"label":"L","arr":[5,2,4,1,9,7,8],"act":[3],"done":[1,2],"tags":{"0":"pivot","3":"i","6":"j"}}]},"text":"1 is now inside the small zone; the bigger value 8 moved right.","metrics":[["Current operation","Swapped i=3, j=6"],["i (end of small zone)","3"],["Pivot","5"]],"sync":{"type":"arr","items":[5,2,4,1,9,7,8],"label":"Array with pointers","act":[3],"done":[1,2],"tags":{"0":"pivot","3":"i","6":"j"}}},
  {"fig":{"cells":[{"label":"L","arr":[5,2,4,1,9,7,8],"act":[0,3],"done":[1,2],"tags":{"0":"pivot","3":"i"}}]},"text":"The scan is over. **Swap** the pivot into position `i=3`, the end of the small zone.","metrics":[["Current operation","Place pivot"],["i (end of small zone)","3"],["Pivot","5"]],"sync":{"type":"arr","items":[5,2,4,1,9,7,8],"label":"Array with pointers","act":[0,3],"done":[1,2],"tags":{"0":"pivot","3":"i"}},"link":[[0,0,0,3]]},
  {"fig":{"cells":[{"label":"L","arr":[1,2,4,5,9,7,8],"act":[],"done":[3],"tags":{"3":"pivot"}}]},"text":"**5** is at index 3, its final sorted place: smaller or equal on the left, larger on the right.","metrics":[["Current operation","Done"],["i (end of small zone)","3"],["Pivot","5"]],"sync":{"type":"arr","items":[1,2,4,5,9,7,8],"label":"Array with pointers","done":[3],"tags":{"3":"pivot"}}}
 ]}]],
 ["mom", "replace", "frames", "Dry run of MoM", [{"t":"frames","title":"Dry run of MoM on a 12-item list","algo":{"name":"mom","L":[22,5,31,14,9,18,2,26,7,11,16,3]},"frames":[
  {"fig":{"cells":[{"label":"block 1","arr":[5,9,14,22,31],"act":[2],"noIdx":true},{"label":"block 2","arr":[2,7,11,18,26],"act":[],"noIdx":true},{"label":"block 3","arr":[3,16],"act":[],"noIdx":true}]},"text":"**Round 1, block 1:** sort the block and keep its middle value **14**.","metrics":[["Current operation","Median of block 1"],["List size","12"],["Medians found","1 of 3"]],"sync":{"type":"arr","items":[14],"label":"Medians list"}},
  {"fig":{"cells":[{"label":"block 1","arr":[5,9,14,22,31],"act":[2],"noIdx":true},{"label":"block 2","arr":[2,7,11,18,26],"act":[2],"noIdx":true},{"label":"block 3","arr":[3,16],"act":[],"noIdx":true}]},"text":"**Round 1, block 2:** sort the block and keep its middle value **11**.","metrics":[["Current operation","Median of block 2"],["List size","12"],["Medians found","2 of 3"]],"sync":{"type":"arr","items":[14,11],"label":"Medians list"}},
  {"fig":{"cells":[{"label":"block 1","arr":[5,9,14,22,31],"act":[2],"noIdx":true},{"label":"block 2","arr":[2,7,11,18,26],"act":[2],"noIdx":true},{"label":"block 3","arr":[3,16],"act":[1],"noIdx":true}]},"text":"**Round 1, block 3:** sort the block and keep its middle value **16**.","metrics":[["Current operation","Median of block 3"],["List size","12"],["Medians found","3 of 3"]],"sync":{"type":"arr","items":[14,11,16],"label":"Medians list"}},
  {"fig":{"cells":[{"label":"medians, sorted","arr":[11,14,16],"act":[1],"noIdx":true}]},"text":"**Round 2:** only 3 items are left, so sort them and take the middle: MoM returns **14**.","metrics":[["Current operation","Median of medians"],["List size","3"],["Pivot returned","14"]],"sync":{"type":"arr","items":[14,11,16],"label":"Medians list"}}
 ]}]],
 ["cp", "replace", "frames", "Closest pair on 8", [{"t":"frames","title":"Closest pair: divide, then check the δ-strip","algo":{"name":"closest","pts":[[1,3],[2,7],[3,1],[4,5],[6,2],[7,6],[8,4],[9,8]]},"frames":[
  {"fig":{"scatter":{"pts":[[1,3,null],[2,7,null],[3,1,null],[4,5,null],[6,2,null],[7,6,null],[8,4,null],[9,8,null]],"xr":[0,10],"yr":[0,9]}},"text":"**8 points.** Brute force would check all 28 pairs.","metrics":[["Current operation","Start"],["Strip half-width δ","not set"],["Best distance","unknown"]],"sync":{"type":"queue","items":["(1, 3)","(2, 7)","(3, 1)","(4, 5)","(6, 2)","(7, 6)","(8, 4)","(9, 8)"],"label":"Points sorted by x"}},
  {"fig":{"scatter":{"pts":[[1,3,null],[2,7,null],[3,1,null],[4,5,null],[6,2,null],[7,6,null],[8,4,null],[9,8,null]],"xr":[0,10],"yr":[0,9],"line":5.0}},"text":"Sort by x and cut at x = 5: 4 points on each side.","metrics":[["Current operation","Divide"],["Strip half-width δ","not set"],["Best distance","unknown"]],"sync":{"type":"queue","items":["(1, 3)","(2, 7)","(3, 1)","(4, 5)","(6, 2)","(7, 6)","(8, 4)","(9, 8)"],"label":"Points sorted by x"}},
  {"fig":{"scatter":{"pts":[[1,3,null],[2,7,null],[3,1,null],[4,5,null],[6,2,null],[7,6,null],[8,4,null],[9,8,null]],"xr":[0,10],"yr":[0,9],"line":5.0,"pair":[0,2]}},"text":"The closest pair on the left is (1, 3) and (3, 1), distance **2.828**.","metrics":[["Current operation","Solve left"],["Strip half-width δ","not set"],["Best distance","2.828"]],"sync":{"type":"table","items":[["δ left","2.828"]],"label":"Results"},"act":[0,2]},
  {"fig":{"scatter":{"pts":[[1,3,null],[2,7,null],[3,1,null],[4,5,null],[6,2,null],[7,6,null],[8,4,null],[9,8,null]],"xr":[0,10],"yr":[0,9],"line":5.0,"pair":[5,6]}},"text":"On the right it is (7, 6) and (8, 4), distance **2.236**.","metrics":[["Current operation","Solve right"],["Strip half-width δ","not set"],["Best distance","2.236"]],"sync":{"type":"table","items":[["δ left","2.828"],["δ right","2.236"]],"label":"Results"},"act":[5,6]},
  {"fig":{"scatter":{"pts":[[1,3,null],[2,7,null],[3,1,null],[4,5,null],[6,2,null],[7,6,null],[8,4,null],[9,8,null]],"xr":[0,10],"yr":[0,9],"line":5.0,"strip":[2.76393202250021,7.23606797749979],"pair":[5,6]}},"text":"δ = min of the two = **2.236**. A closer crossing pair must have both points within δ of the line.","metrics":[["Current operation","Build the strip"],["Strip half-width δ","2.236"],["Best distance","2.236"]],"sync":{"type":"queue","items":["(3, 1)","(6, 2)","(4, 5)","(7, 6)"],"label":"Strip points sorted by y"},"act":[2,4,3,5]},
  {"fig":{"scatter":{"pts":[[1,3,null],[2,7,null],[3,1,null],[4,5,null],[6,2,null],[7,6,null],[8,4,null],[9,8,null]],"xr":[0,10],"yr":[0,9],"line":5.0,"strip":[2.76393202250021,7.23606797749979],"pair":[5,6]}},"text":"(3, 1) to (6, 2) = 3.162, not better than 2.236.","metrics":[["Current operation","Check pair: 3.162"],["Strip half-width δ","2.236"],["Best distance","2.236"]],"sync":{"type":"queue","items":["(3, 1)","(6, 2)","(4, 5)","(7, 6)"],"label":"Strip points sorted by y","act":[0,1]},"act":[2,4],"link":[[2,4]]},
  {"fig":{"scatter":{"pts":[[1,3,null],[2,7,null],[3,1,null],[4,5,null],[6,2,null],[7,6,null],[8,4,null],[9,8,null]],"xr":[0,10],"yr":[0,9],"line":5.0,"strip":[2.76393202250021,7.23606797749979],"pair":[5,6]}},"text":"From (3, 1), the next point (4, 5) is 4 higher, at least the best 2.236. It and all later points are skipped.","metrics":[["Current operation","Stop early"],["Strip half-width δ","2.236"],["Best distance","2.236"]],"sync":{"type":"queue","items":["(3, 1)","(6, 2)","(4, 5)","(7, 6)"],"label":"Strip points sorted by y","act":[0,2]},"act":[2,3]},
  {"fig":{"scatter":{"pts":[[1,3,null],[2,7,null],[3,1,null],[4,5,null],[6,2,null],[7,6,null],[8,4,null],[9,8,null]],"xr":[0,10],"yr":[0,9],"line":5.0,"strip":[2.76393202250021,7.23606797749979],"pair":[5,6]}},"text":"From (6, 2), the next point (4, 5) is 3 higher, at least the best 2.236. It and all later points are skipped.","metrics":[["Current operation","Stop early"],["Strip half-width δ","2.236"],["Best distance","2.236"]],"sync":{"type":"queue","items":["(3, 1)","(6, 2)","(4, 5)","(7, 6)"],"label":"Strip points sorted by y","act":[1,2]},"act":[4,3]},
  {"fig":{"scatter":{"pts":[[1,3,null],[2,7,null],[3,1,null],[4,5,null],[6,2,null],[7,6,null],[8,4,null],[9,8,null]],"xr":[0,10],"yr":[0,9],"line":5.0,"strip":[2.76393202250021,7.23606797749979],"pair":[5,6]}},"text":"(4, 5) to (7, 6) = 3.162, not better than 2.236.","metrics":[["Current operation","Check pair: 3.162"],["Strip half-width δ","2.236"],["Best distance","2.236"]],"sync":{"type":"queue","items":["(3, 1)","(6, 2)","(4, 5)","(7, 6)"],"label":"Strip points sorted by y","act":[2,3]},"act":[3,5],"link":[[3,5]]},
  {"fig":{"scatter":{"pts":[[1,3,null],[2,7,null],[3,1,null],[4,5,null],[6,2,null],[7,6,null],[8,4,null],[9,8,null]],"xr":[0,10],"yr":[0,9],"line":5.0,"strip":[2.76393202250021,7.23606797749979],"pair":[5,6]}},"text":"The answer is (7, 6) and (8, 4), distance **2.236**. It lies inside one half, but the strip still had to be checked.","metrics":[["Current operation","Done"],["Strip half-width δ","2.236"],["Best distance","2.236"]],"sync":{"type":"queue","items":["(3, 1)","(6, 2)","(4, 5)","(7, 6)"],"label":"Strip points sorted by y","act":[3]},"done":[5,6]}
 ]}]]
]);

/* Worked examples that reused past-question data now use fresh data, so each past question stays unseen. */
(function (topic, ops) {
  var secs = PDSA.topics[topic].sections, find = function (id) { return secs.filter(function (x) { return x.id === id; })[0]; };
  ops.map(function (o) {
    var list = find(o[0]).blocks, hit = o[2].charAt(0) === "@" ? [list[+o[2].slice(1)]] : list.filter(function (b) {
      return (b.title || b.md || b.q || b.caption || "").indexOf(o[2]) === 0;
    });
    hit = hit.filter(function (b) { return b && b.t === o[1]; });
    if (hit.length !== 1) throw new Error(topic + "/" + o[0] + ": " + hit.length + " blocks match " + o[2]);
    return [list, hit[0], o[3]];
  }).forEach(function (x) { x[0][x[0].indexOf(x[1])] = x[2]; });
})("divide-conquer", [
 ["write","ex","Divide into 6 pieces",{"t":"ex","level":"exam","title":"Divide into 7 pieces","problem":"A strategy divides a problem of size $n$ into 7 subproblems of size $n/7$. Dividing costs $O(n)$. Combining costs $3n+5$ steps. Write the recurrence.","asked":"The recurrence for the whole algorithm.","idea":"Add the divide cost and the combine cost to get $f(n)$.","steps":["$a=7$ calls, each of size $n/7$.","Extra work = divide $+$ combine $=O(n)+(3n+5)$.","$O(n)+3n+5$ is still $O(n)$: constant factors and the lower-order $5$ are dropped.","So $T(n)=7T(n/7)+O(n)$."],"ans":"$T(n)=7T(n/7)+O(n)$","mistake":"Forgetting the divide cost, or thinking the \"+5\" changes the growth."}],
 ["master","p","Here is every recurrence that appears in the PYQs, solved by",{"t":"p","md":"Here are twelve recurrences solved by the rule, covering all three cases."}],
 ["master","table","@8",{"t":"table","head":["Recurrence","$a$","$b$","$d$","$b^d$","Compare","Result"],"rows":[["$T(n/3)+O(1)$","1","3","0","1","$a=b^d$","$O(\\log n)$"],["$2T(n/3)+O(n)$","2","3","1","3","$a<b^d$","$O(n)$"],["$T(n/2)+O(n)$","1","2","1","2","$a<b^d$","$O(n)$"],["$5T(n/5)+O(n)$","5","5","1","5","$a=b^d$","$O(n\\log n)$"],["$7T(n/7)+O(n)$","7","7","1","7","$a=b^d$","$O(n\\log n)$"],["$3T(n/2)+O(n)$","3","2","1","2","$a>b^d$","$O(n^{\\log_2 3})\\approx O(n^{1.58})$"],["$3T(n/9)+O(n)$","3","9","1","9","$a<b^d$","$O(n)$"],["$16T(n/4)+O(n)$","16","4","1","4","$a>b^d$","$O(n^{\\log_4 16})=O(n^2)$"],["$3T(n/4)+O(n^2)$","3","4","2","16","$a<b^d$","$O(n^2)$"],["$5T(n/4)+O(n^2)$","5","4","2","16","$a<b^d$","$O(n^2)$"],["$4T(n/2)+O(n^2)$","4","2","2","4","$a=b^d$","$O(n^2\\log n)$"],["$7T(n/2)+O(n^2)$","7","2","2","4","$a>b^d$","$O(n^{\\log_2 7})\\approx O(n^{2.81})$"]]}],
 ["master","ex","Two recurrences in one question",{"t":"ex","level":"exam","title":"Two recurrences in one question","problem":"$T_1=5T_1(n/5)+O(n)$ and $T_2=9T_2(n/2)+O(n^2)$.","asked":"Complexity of each.","idea":"Compare $a$ with $b^d$ separately for each.","steps":["$T_1$: $a=5$, $b=5$, $d=1$, $b^d=5$. Equal: $O(n\\log n)$.","$T_2$: $a=9$, $b=2$, $d=2$, $b^d=4$. $9>4$: $O(n^{\\log_2 9})\\approx O(n^{3.17})$."],"ans":"$T_1=O(n\\log n)$ and $T_2=O(n^{\\log_2 9})$"}]
]);
