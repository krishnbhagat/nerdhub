PDSA.topics["trees"]={"id":"trees","name":"Trees: BST and AVL","tagline":"A tree is a family of nodes. Its height is its cost; balancing keeps the height small.","accent":"#1c9a6c","story":"Think of a family tree or a folder structure: one top item, each with children. A **binary** tree allows two children. A **binary search tree** keeps smaller keys on the left and larger on the right, so each comparison throws away half the tree, like binary search. That only works if the tree is not lopsided. An **AVL tree** repairs lopsidedness with rotations, keeping the height near $\\log n$, so search, insert and delete stay fast.","mindmap":{"center":"Trees","branches":[{"t":"Properties","kids":["max $2^h-1$","min $h$","strict $N=2L-1$"]},{"t":"BST","kids":["left < node < right","search = height","in-order sorted"]},{"t":"Traversals","kids":["pre, in, post","reverse in-order","from code"]},{"t":"AVL bounds","kids":["slope at most 1","$N(h)$ table","height $\\log n$"]},{"t":"AVL insertion","kids":["LL RR LR RL","lowest slope 2","rotate"]}]},"connect":[["Binary tree","BST","add ordering rule"],["BST","Traversals","in-order gives sorted"],["BST","AVL","add balance rule"],["AVL","Rotations","repair after insert"]],"roadmap":[["Position map","map"],["Binary trees: the vocabulary","terms"],["Counting nodes, leaves and height","props"],["Binary search trees (BST)","bst"],["Tree traversals","trav"],["AVL trees: balance, height and node bounds","avlb"],["AVL insertion and rotations","avli"],["One-page comparison","hub"]],"prereqs":[],"sections":[{"id":"map","title":"Where this topic sits and a self-check","studying":"How Trees follows Divide and Conquer and feeds Heaps and Graphs.","why":"Tree height decides the cost of every tree operation, and the cost language comes from topic 1.","plain":"A tree is a recursive shape. Its height is the cost.","blocks":[{"t":"fig","svg":"<svg viewBox=\"0 0 600 270\" role=\"img\" aria-label=\"order\" style=\"max-width:600px\"><defs><marker id=\"fa\" viewBox=\"0 0 10 10\" refX=\"9\" refY=\"5\" markerWidth=\"8\" markerHeight=\"8\" orient=\"auto\"><path d=\"M0 0L10 5L0 10z\" fill=\"#667088\"/></marker></defs><line x1=\"130.0\" y1=\"130.0\" x2=\"162.0\" y2=\"130.0\" stroke=\"#667088\" stroke-width=\"1.8\" marker-end=\"url(#fa)\"/><text x=\"146.0\" y=\"125.0\" text-anchor=\"middle\" font-size=\"10.5\" fill=\"var(--mute)\" font-style=\"italic\">cost of height</text><line x1=\"305.0\" y1=\"130.0\" x2=\"337.0\" y2=\"130.0\" stroke=\"#667088\" stroke-width=\"1.8\" marker-end=\"url(#fa)\"/><text x=\"321.0\" y=\"125.0\" text-anchor=\"middle\" font-size=\"10.5\" fill=\"var(--mute)\" font-style=\"italic\">tree shape</text><line x1=\"340.0\" y1=\"130.0\" x2=\"308.0\" y2=\"225.0\" stroke=\"#667088\" stroke-width=\"1.8\" marker-end=\"url(#fa)\"/><line x1=\"400.0\" y1=\"160.0\" x2=\"470.0\" y2=\"197.0\" stroke=\"#667088\" stroke-width=\"1.8\" marker-end=\"url(#fa)\"/><rect x=\"10\" y=\"100\" width=\"120\" height=\"60\" rx=\"9\" fill=\"color-mix(in srgb,#667088 12%,var(--card))\" stroke=\"#667088\" stroke-width=\"2\"/><text x=\"70.0\" y=\"120.0\" text-anchor=\"middle\" font-size=\"12\" font-weight=\"700\" fill=\"var(--ink)\">1. Divide & Conquer</text><text x=\"70.0\" y=\"134.0\" text-anchor=\"middle\" font-size=\"10.5\" font-weight=\"400\" fill=\"var(--ink)\">recurrences</text><text x=\"70.0\" y=\"148.0\" text-anchor=\"middle\" font-size=\"10.5\" font-weight=\"400\" fill=\"var(--ink)\">done</text><rect x=\"165\" y=\"100\" width=\"140\" height=\"60\" rx=\"9\" fill=\"color-mix(in srgb,#1c9a6c 12%,var(--card))\" stroke=\"#1c9a6c\" stroke-width=\"2\"/><text x=\"235.0\" y=\"120.0\" text-anchor=\"middle\" font-size=\"12\" font-weight=\"700\" fill=\"var(--ink)\">2. Trees</text><text x=\"235.0\" y=\"134.0\" text-anchor=\"middle\" font-size=\"10.5\" font-weight=\"400\" fill=\"var(--ink)\">BST, AVL</text><text x=\"235.0\" y=\"148.0\" text-anchor=\"middle\" font-size=\"10.5\" font-weight=\"400\" fill=\"var(--ink)\">YOU ARE HERE</text><rect x=\"340\" y=\"100\" width=\"120\" height=\"60\" rx=\"9\" fill=\"color-mix(in srgb,#c9811a 12%,var(--card))\" stroke=\"#c9811a\" stroke-width=\"2\"/><text x=\"400.0\" y=\"127.0\" text-anchor=\"middle\" font-size=\"12\" font-weight=\"700\" fill=\"var(--ink)\">3. Heaps</text><text x=\"400.0\" y=\"141.0\" text-anchor=\"middle\" font-size=\"10.5\" font-weight=\"400\" fill=\"var(--ink)\">complete tree in array</text><rect x=\"165\" y=\"200\" width=\"140\" height=\"50\" rx=\"9\" fill=\"color-mix(in srgb,#b04a8f 12%,var(--card))\" stroke=\"#b04a8f\" stroke-width=\"2\"/><text x=\"235.0\" y=\"229.0\" text-anchor=\"middle\" font-size=\"12\" font-weight=\"700\" fill=\"var(--ink)\">4. Greedy</text><rect x=\"400\" y=\"200\" width=\"140\" height=\"50\" rx=\"9\" fill=\"color-mix(in srgb,#d0463b 12%,var(--card))\" stroke=\"#d0463b\" stroke-width=\"2\"/><text x=\"470.0\" y=\"229.0\" text-anchor=\"middle\" font-size=\"12\" font-weight=\"700\" fill=\"var(--ink)\">5. Graphs</text></svg>","caption":"Learning order. Green is this topic."},{"t":"table","head":["You need from topic 1","Used here for"],"rows":[["$\\log_2$ as halvings","height of a balanced tree is $\\log n$"],["$2^h-1$ and sums of powers of 2","max nodes in height $h$"],["recurrence $N(h)=N(h-1)+N(h-2)+1$ (same style)","AVL minimum nodes"],["recursion on left and right","all traversal codes"]]},{"t":"co","kind":"tip","md":"Marks: 33 PYQs, 102 of 500 marks (20 percent). Five ideas: tree properties 5, BST 12, traversals 5, AVL bounds 6, AVL insertion 5. [ADDED] Time estimate: 90 minutes first read.","title":"Marks"},{"t":"fig","bar":{"labels":["Properties","BST","Traversals","AVL bounds","AVL insert"],"values":[5,12,5,6,5],"title":"PYQs per idea (33 total)","xlabel":"idea","hl":[1]},"caption":"PYQs per idea in this topic."},{"t":"co","kind":"def","md":"Self-check: can you do these? $2^5-1$, $\\log_2 64$, write a recursive function on a list, and read an in-order list as sorted order.","title":"Self-check"}],"remember":["Height is cost. Balanced height is $\\log n$, a chain is $n$."],"quiz":[{"id":"tr-q24","concept":"Self-check","type":"SA","stem":"$2^6-1=$ ?","num":{"ans":63,"tol":0},"diff":"easy","explain":"$64-1$.","sec":"map"},{"id":"tr-q25","concept":"Self-check","type":"SA","stem":"$\\log_2 32=$ ?","num":{"ans":5,"tol":0},"diff":"easy","explain":"Five halvings.","sec":"map"}]},{"id":"terms","title":"Binary trees: the vocabulary","studying":"What a tree is, the names of its parts, and the two height conventions the exam uses.","why":"Every tree question uses these words. If \"height\" or \"leaf\" is unclear, every later formula will be wrong by one.","plain":"A binary tree is a family tree where each person has at most two children, a left one and a right one.","blocks":[{"t":"p","md":"A **tree** stores data in **nodes** joined by **edges**, like a family tree or a folder structure. In a **binary tree** every node has **at most two children**, called the **left child** and the **right child**."},{"t":"co","kind":"analogy","md":"Think of a company chart where every manager has at most two direct reports. The CEO is the **root**. People with nobody under them are **leaves**. Everyone else is an **internal node**."},{"t":"fig","tree":{"v":8,"l":{"v":4,"l":{"v":2,"l":{"v":1},"r":{"v":3}},"r":{"v":6}},"r":{"v":12,"l":{"v":10},"r":{"v":14}}},"caption":"A binary tree with 9 nodes. The root is 8. Leaves are 1, 3, 6, 10, 14."},{"t":"table","head":["Word","Meaning","In the picture"],"rows":[["root","the top node, it has no parent","8"],["parent / child","a node and the node directly below it","4 is the parent of 2 and 6"],["leaf","a node with **no** children","1, 3, 6, 10, 14"],["internal node","a node with **at least one** child","8, 4, 12, 2"],["subtree","a node together with everything below it","the subtree at 4 is 4, 2, 6, 1, 3"],["depth of a node","number of edges from the root down to it","depth of 3 is 3"],["height of the tree","how tall the tree is, counted in the way the question says (see below)","4 nodes on the longest path"]]},{"t":"co","kind":"warn","md":"**Height has two conventions.** The exam always tells you which. Read the sentence.\n\n- \"Height of the empty tree is 0\": a tree with one node has height **1**, and height counts the **nodes** on the longest root-to-leaf path.\n- Some books say a single node has height 0 and count **edges**. Then every height is one smaller.\n\nIn every PYQ for this topic the empty tree is 0 and one node is 1. The picture above has height 4 (path 8, 4, 2, 1).","title":"Read this twice"},{"t":"trace","head":["Longest path","Nodes on it","Height (empty = 0)"],"rows":[["empty tree","0","0"],["just the root","1","1"],["8, 4, 2, 1","4","4"]],"title":"Counting height the exam way","stepper":false,"noteLast":false},{"t":"ex","level":"simple","title":"Find the height","problem":"A tree has root 5, left child 3, and 3 has a right child 4. No other nodes. What is the height (empty tree = 0)?","asked":"The number of nodes on the longest root-to-leaf path.","idea":"Follow the longest downward path.","steps":["Longest path: 5, 3, 4.","That is 3 nodes."],"ans":"3","mistake":"Counting edges (2) instead of nodes."},{"t":"co","kind":"def","md":"**Levels.** Level 1 is the root, level 2 is its children, and so on. A tree of height $h$ has levels $1,2,\\dots,h$.","title":"Levels"}],"remember":["Binary tree: each node has at most 2 children (left, right).","Leaf = no children. Internal = at least one child.","Height here: empty = 0, one node = 1 (count nodes on the longest path)."],"quiz":[{"id":"tr-q1","concept":"Height","type":"SA","stem":"A chain of 6 nodes (each node has only one child). Its height with empty tree = 0 is:","num":{"ans":6,"tol":0},"diff":"easy","explain":"One node per level, 6 levels.","sec":"terms"},{"id":"tr-q2","concept":"Leaf","type":"MCQ","stem":"Which node is a leaf?","options":["a node with one child","a node with two children","a node with no children","the root of any tree"],"key":[2],"diff":"easy","explain":"A leaf has no children.","why":{"A":"That is an internal node.","B":"Internal node.","C":"Correct.","D":"The root can have children."},"sec":"terms"},{"id":"tr-q3","concept":"Height rule","type":"MCQ","stem":"With \"empty tree has height 0\", a single-node tree has height:","options":["0","1","2","undefined"],"key":[1],"diff":"easy","explain":"One node on the longest path means height 1.","why":{"A":"That is the other convention.","B":"Correct.","C":"","D":""},"sec":"terms"}]},{"id":"props","title":"Counting nodes, leaves and height","studying":"The formulas linking height, number of nodes and number of leaves, and where each one comes from.","why":"Five PYQs (15 marks) are pure counting: maximum nodes, leaves of a strict tree, height of a complete tree. Each is one formula.","plain":"Level 1 holds at most 1 node, level 2 at most 2, level 3 at most 4, and so on, doubling each time.","blocks":[{"t":"p","md":"All of these formulas come from one picture: **each level can hold at most twice as many nodes as the level above**."},{"t":"trace","head":["level","1","2","3","4","…","h"],"rows":[["most nodes on this level","1","2","4","8","…","$2^{h-1}$"],["most nodes up to this level","1","3","7","15","…","$2^h-1$"]],"title":"Why the maximum is $2^h-1$","stepper":false,"noteLast":false,"foot":"Adding $1+2+4+\\dots+2^{h-1}=2^h-1$ gives the most nodes in a binary tree of height $h$."},{"t":"fig","multi":[{"bar":{"labels":["1","2","3","4","5","6"],"values":[1,3,7,15,31,63],"title":"Max nodes $2^h-1$","xlabel":"height h"},"cap":"31 for h = 5"},{"bar":{"labels":["1","2","3","4","5","6"],"values":[1,2,4,8,16,32],"title":"Max leaves $2^{h-1}$","xlabel":"height h","color":"#1c9a6c"},"cap":"16 for h = 5"}],"caption":"Maximum nodes and maximum leaves for height 1 to 6."},{"t":"co","kind":"formula","md":"For a binary tree of height $h$ (empty = 0):  most nodes $2^h-1$;  fewest nodes $h$ (a chain);  most leaves $2^{h-1}$;  fewest leaves 1.","title":"Height to nodes"},{"t":"co","kind":"formula","md":"Turn it around: with $n$ nodes the smallest possible height is $\\lceil\\log_2(n+1)\\rceil$ and the largest is $n$. A **complete** binary tree (all levels full except possibly the last, filled left to right) with $n$ nodes has height $\\lceil\\log_2(n+1)\\rceil$.","title":"Nodes to height"},{"t":"ex","level":"exam","title":"Height of a complete tree with 1023 nodes","problem":"Aug 2026: the height of a complete binary tree containing 1023 nodes.","asked":"Height with empty = 0.","idea":"$1023=2^{10}-1$ is exactly a full tree.","steps":["A full tree of height $h$ has $2^h-1$ nodes.","$2^{10}-1=1023$, so $h=10$.","Check: $\\lceil\\log_2 1024\\rceil=10$."],"ans":"10","mistake":"Answering 9 by thinking \"$\\log_2 1023\\approx 9.99$, round down\". Always round **up** and use $n+1$."},{"t":"co","kind":"def","md":"A binary tree is **strictly binary** (also called full) if every node has **0 or 2** children. Then $\\text{leaves}=\\text{internal nodes}+1$, so $N=2L-1$.","title":"Strictly binary"},{"t":"p","md":"**Why $N=2L-1$?** Each internal node has exactly 2 children. Count children in two ways. Every node except the root is somebody's child, so the number of children is $N-1$. The internal nodes each give 2 children, so it is also $2I$. Hence $N-1=2I$. Since $N=I+L$, we get $I+L-1=2I$, so $I=L-1$ and $N=2L-1$."},{"t":"trace","head":["leaves $L$","internal $L-1$","total $N=2L-1$"],"rows":[["2","1","3"],["3","2","5"],["4","3","7"],["5","4","9"]],"title":"Strictly binary tree: leaves to nodes","stepper":false,"noteLast":false},{"t":"ex","level":"exam","title":"Strict tree with 4 leaves","problem":"Aug 2025: a BST is strictly binary and has 4 leaves. How many nodes?","asked":"Total nodes.","idea":"Use $N=2L-1$.","steps":["$L=4$.","$N=2\\cdot4-1=7$.","Being a BST adds no extra condition on the shape."],"ans":"7","mistake":"Picking 8 or 9 because \"4 leaves and 4 or 5 more\". Use the formula."},{"t":"ex","level":"exam","title":"Maximum leaves with 21 nodes","problem":"Mar 2024: the most leaves a binary tree with 21 nodes can have.","asked":"Largest possible leaf count.","idea":"Leaves are the most when most nodes are leaves, which happens when nearly every internal node has two children.","steps":["If the tree is strictly binary then $N=2L-1$, so $L=(N+1)/2=11$ for $N=21$.","Could another shape give more? Count children. There are $N-1=20$ non-root nodes, and each is a child of some internal node. An internal node has at most 2 children, so $2I\\ge20$, so $I\\ge10$. Then $L=21-I\\le11$."],"ans":"11","mistake":"Using $21/2=10.5\\to10$. For odd $n$ the maximum is $(n+1)/2$."},{"t":"co","kind":"tip","md":"**Quick rule for maximum leaves.** $n$ nodes give at most $\\lceil n/2\\rceil$ leaves (11 for 21; 2 for 4)."},{"t":"co","kind":"warn","md":"Statement checks like \"$H-1\\le L\\le 2^{H-1}$\": test a **chain**. A chain of $H$ nodes has 1 leaf, so for $H\\ge3$ the lower bound $H-1$ already fails. A claim \"always true\" must survive the chain and the full tree.","title":"Test with the two extremes"}],"remember":["Level $i$ holds at most $2^{i-1}$ nodes. Max nodes $2^h-1$, max leaves $2^{h-1}$, min nodes $h$.","Strictly binary: $N=2L-1$.","Complete tree height $=\\lceil\\log_2(n+1)\\rceil$. Max leaves with $n$ nodes $=\\lceil n/2\\rceil$."],"quiz":[{"id":"tr-q4","concept":"Max nodes","type":"SA","stem":"Maximum number of nodes in a binary tree of height 6 (empty = 0)?","num":{"ans":63,"tol":0},"diff":"easy","explain":"$2^6-1=63$.","sec":"props"},{"id":"tr-q5","concept":"Strict","type":"SA","stem":"A strictly binary tree has 6 leaves. Total nodes?","num":{"ans":11,"tol":0},"diff":"easy","explain":"$2\\cdot6-1=11$.","sec":"props"},{"id":"tr-q6","concept":"Complete height","type":"SA","stem":"Height of a complete binary tree with 100 nodes?","num":{"ans":7,"tol":0},"diff":"medium","explain":"$\\lceil\\log_2 101\\rceil=7$ because $2^6-1=63<100\\le127$.","sec":"props"},{"id":"tr-q7","concept":"Max leaves","type":"SA","stem":"Most leaves in a binary tree with 15 nodes?","num":{"ans":8,"tol":0},"diff":"medium","explain":"$\\lceil15/2\\rceil=8$.","sec":"props"}]},{"id":"bst","title":"Binary search trees (BST)","studying":"The BST rule, how to insert and search by hand, how to test if a sequence could be a path, and the cost of searching.","why":"BST is the biggest part of this topic: 12 PYQs, 37 marks. Almost all are one of five hand skills.","plain":"A BST keeps smaller keys on the left and bigger keys on the right of every node, so you can search by repeatedly choosing a side.","blocks":[{"t":"co","kind":"def","md":"**BST rule.** For every node with key $k$: all keys in its left subtree are **smaller** than $k$ and all keys in its right subtree are **larger**. (This is about the **whole** subtree, not only the children.)","title":"BST rule"},{"t":"co","kind":"analogy","md":"It is the game \"guess my number between 1 and 100\" played on a tree. Each node asks \"is it lower or higher?\" and removes one side."},{"t":"p","md":"**Insert** a key: start at the root. If the key is smaller go left, if larger go right. Keep going until you reach an empty place, and put the new node there. Watch the sequence 8, 3, 10, 1, 6, 14, 4, 7."},{"t":"frames","title":"Building a BST by inserting 8, 3, 10, 1, 6, 14, 4, 7","frames":[{"fig":{"tree":{"v":8,"c":"hl"}},"text":"Insert **8**. It is the first key, so it becomes the root."},{"fig":{"tree":{"v":8,"l":{"v":3,"c":"hl"}}},"text":"Insert **3**. Start at the root and go left if the key is smaller, right if larger, until an empty spot appears. Path: 8 → 3. The new node goes there."},{"fig":{"tree":{"v":8,"l":{"v":3},"r":{"v":10,"c":"hl"}}},"text":"Insert **10**. Start at the root and go left if the key is smaller, right if larger, until an empty spot appears. Path: 8 → 10. The new node goes there."},{"fig":{"tree":{"v":8,"l":{"v":3,"l":{"v":1,"c":"hl"}},"r":{"v":10}}},"text":"Insert **1**. Start at the root and go left if the key is smaller, right if larger, until an empty spot appears. Path: 8 → 3 → 1. The new node goes there."},{"fig":{"tree":{"v":8,"l":{"v":3,"l":{"v":1},"r":{"v":6,"c":"hl"}},"r":{"v":10}}},"text":"Insert **6**. Start at the root and go left if the key is smaller, right if larger, until an empty spot appears. Path: 8 → 3 → 6. The new node goes there."},{"fig":{"tree":{"v":8,"l":{"v":3,"l":{"v":1},"r":{"v":6}},"r":{"v":10,"r":{"v":14,"c":"hl"}}}},"text":"Insert **14**. Start at the root and go left if the key is smaller, right if larger, until an empty spot appears. Path: 8 → 10 → 14. The new node goes there."},{"fig":{"tree":{"v":8,"l":{"v":3,"l":{"v":1},"r":{"v":6,"l":{"v":4,"c":"hl"}}},"r":{"v":10,"r":{"v":14}}}},"text":"Insert **4**. Start at the root and go left if the key is smaller, right if larger, until an empty spot appears. Path: 8 → 3 → 6 → 4. The new node goes there."},{"fig":{"tree":{"v":8,"l":{"v":3,"l":{"v":1},"r":{"v":6,"l":{"v":4},"r":{"v":7,"c":"hl"}}},"r":{"v":10,"r":{"v":14}}}},"text":"Insert **7**. Start at the root and go left if the key is smaller, right if larger, until an empty spot appears. Path: 8 → 3 → 6 → 7. The new node goes there."}]},{"t":"co","kind":"notice","md":"The **shape** of a BST depends on the **order** of insertion. The same keys inserted in sorted order give a chain."},{"t":"fig","multi":[{"tree":{"v":4,"l":{"v":2,"l":{"v":1},"r":{"v":3}},"r":{"v":6,"l":{"v":5},"r":{"v":7}}},"cap":"Height 3"},{"tree":{"v":1,"r":{"v":2,"r":{"v":3,"r":{"v":4,"r":{"v":5,"r":{"v":6,"r":{"v":7}}}}}}},"cap":"Height 7: a chain"}],"caption":"Same keys 1 to 7, different order: a balanced tree (insert 4,2,6,1,3,5,7) versus a chain (insert 1,2,3,4,5,6,7)."},{"t":"co","kind":"formula","md":"**Search** follows one root-to-node path, so it costs at most the **height**. Balanced tree: height $\\approx\\log_2 n$, so $O(\\log n)$. Chain: height $n$, so $O(n)$. **Number of comparisons** to find a key = number of nodes on the path from the root to it, including the key itself.","title":"Cost of search"},{"t":"fig","tree":{"v":50,"l":{"v":30,"l":{"v":20},"r":{"v":40}},"r":{"v":70,"l":{"v":60},"r":{"v":80}}},"caption":"BST built from 50, 30, 70, 20, 40, 60, 80."},{"t":"ex","level":"exam","title":"Comparisons to find 60","problem":"Aug 2026: keys 50, 30, 70, 20, 40, 60, 80 are inserted into an empty BST. How many comparisons to search for 60?","asked":"Comparisons for one search.","idea":"List the nodes on the path.","steps":["Compare with 50: 60 is larger, go right.","Compare with 70: 60 is smaller, go left.","Compare with 60: found.","Three nodes on the path, so 3 comparisons."],"ans":"3","mistake":"Counting 2 (edges). Comparisons count **nodes**."},{"t":"p","md":"**Minimum and maximum.** The smallest key is found by going left as far as possible. The largest key is found by going right as far as possible. So the **maximum has no right child**, but it need not be a leaf (it can have a left child). The maximum is also **not** always the root."},{"t":"p","md":"**Height of a BST of height $h$.** It has at most $2^h-1$ nodes (full) and at least $h$ nodes (a chain), the same as any binary tree."},{"t":"p","md":"**Could this be a root-to-leaf path? The bounds method.** Every time you move left from a node you get a new **upper bound** (the next keys must be smaller than that node). Every move right gives a new **lower bound**. Keep an interval $(low, high)$ and check each new key falls inside it."},{"t":"trace","head":["step","key","move","allowed interval","inside?"],"rows":[["1","50","(root)","$(-\\infty,\\infty)$","yes"],["2","10","left (10<50)","$(-\\infty,50)$","yes"],["3","36","right (36>10)","$(10,50)$","yes"],["4","40","right (40>36)","$(36,50)$","yes"],["5","31","left (31<40)","$(36,40)$","**no**: 31 is below 36"]],"title":"Is 50, 10, 36, 40, 31, 46 a valid path? (Jul 2022 / Aug 2024)","stepper":true,"noteLast":false,"foot":"The key 31 breaks the lower bound 36, so this sequence is impossible."},{"t":"co","kind":"tip","md":"A faster check: every later key must respect **every** earlier turn. After going right of $x$, later keys are bigger than $x$; after going left of $y$, they are smaller than $y$. In 50, 10, 36, 40, 31: you went right of 36, but 31 < 36.","title":"Shortcut"},{"t":"p","md":"**k-th smallest.** The in-order traversal of a BST lists keys in increasing order (next section). The k-th smallest is the k-th key in that list."},{"t":"widget","name":"bst","title":"Try it: build a BST (choose plain BST)","props":{"list":"45,75,15,55,5,40,62,25,85"}},{"t":"ex","level":"exam","title":"Height from an insertion order","problem":"Mar 2024: insert 50, 30, 20, 40, 70, 60, 80, 35. Height (empty = 0)?","asked":"Height after all insertions.","idea":"Insert each key, track the deepest path.","steps":["50 root. 30 left. 20 left of 30. 40 right of 30. 70 right of 50. 60 left of 70. 80 right of 70.","35: 50→30→40→ left of 40. Depth: 50(1), 30(2), 40(3), 35(4).","The longest path 50, 30, 40, 35 has 4 nodes."],"ans":"4","mistake":"Forgetting the final key. The last insertion often creates the longest path.","fig":{"tree":{"v":50,"l":{"v":30,"l":{"v":20},"r":{"v":40,"l":{"v":35}}},"r":{"v":70,"l":{"v":60},"r":{"v":80}}}}}],"remember":["BST: left subtree smaller, right subtree larger, for the **whole** subtree.","Search cost = nodes on the path = at most height. Balanced $O(\\log n)$, chain $O(n)$.","Path check: moving left gives an upper bound, moving right gives a lower bound; every later key must stay inside.","Max of a BST: go right until no right child (not always a leaf)."],"quiz":[{"id":"tr-q8","concept":"Max node","type":"MCQ","stem":"The largest key of a BST is always:","options":["the root","a leaf","a node with no right child","a node with no left child"],"key":[2],"diff":"easy","explain":"Keep going right; you stop at a node with no right child. It may still have a left child.","why":{"A":"","B":"It may have a left child.","C":"Correct.","D":""},"sec":"bst"},{"id":"tr-q9","concept":"Comparisons","type":"SA","stem":"BST from inserting 20, 10, 30, 5, 15. Comparisons to find 15?","num":{"ans":3,"tol":0},"diff":"easy","explain":"Path 20, 10, 15: three nodes.","sec":"bst"},{"id":"tr-q10","concept":"Path","type":"MCQ","stem":"Which could be a root-to-leaf path in a BST?","options":["30, 10, 20, 15, 25","30, 10, 20, 25, 15","30, 40, 35, 38, 32","30, 40, 35, 32, 34"],"key":[3],"diff":"hard","explain":"D: 40 is right of 30 (interval 30 to infinity), 35 is left of 40 (30 to 40), 32 is left of 35 (30 to 35), 34 is right of 32 (32 to 35): all inside. A: after 30, 10, 20 the interval is (10, 20) so 15 is fine but then 25 must be inside (15, 20): it is not. B: after 20, 25 is right (20 to 30), then 15 must be inside (20, 25): it is not. C: 38 is right of 35 (35 to 40), then 32 must be inside (35, 38): it is not.","why":{"A":"","B":"","C":"","D":"Correct."},"sec":"bst"},{"id":"tr-q11","concept":"Height","type":"SA","stem":"Insert 1, 2, 3, 4, 5 in order into an empty BST. Height (empty = 0)?","num":{"ans":5,"tol":0},"diff":"easy","explain":"Each key goes to the right of the previous one: a chain of 5.","sec":"bst"}]},{"id":"trav","title":"Tree traversals","studying":"The three depth-first orders, how to read traversal code, and the reverse variants that print a BST in decreasing order.","why":"5 PYQs (16 marks). They are all \"read the code, give the output order\" or \"which code prints sorted order\".","plain":"A traversal is a rule for visiting every node exactly once. The three rules differ only in when you print the node.","blocks":[{"t":"code","code":"def inorder(t):\n    if t is not None:\n        inorder(t.left)\n        print(t.value, end=\" \")\n        inorder(t.right)","lex":[["1","`t` is a node, or `None` for an empty subtree."],["2","Stop if the subtree is empty. This is the base case."],["3","First finish the **whole left subtree**."],["4","Then print this node."],["5","Then finish the whole right subtree."]],"title":"In-order: left, node, right"},{"t":"co","kind":"formula","md":"**Pre-order:** node, left, right.  **In-order:** left, node, right.  **Post-order:** left, right, node. Only the position of `print` changes. The word tells you **when the node itself is visited** relative to its subtrees.","title":"The three orders"},{"t":"fig","tree":{"v":8,"l":{"v":4,"l":{"v":2},"r":{"v":6}},"r":{"v":12,"l":{"v":10},"r":{"v":14}}},"caption":"The tree used below: BST from 8, 4, 12, 2, 6, 10, 14 (perfectly balanced)."},{"t":"table","head":["Traversal","Output on this tree"],"rows":[["pre-order (node, left, right)","8 4 2 6 12 10 14"],["in-order (left, node, right)","2 4 6 8 10 12 14"],["post-order (left, right, node)","2 6 4 10 14 12 8"],["reverse in-order (right, node, left)","14 12 10 8 6 4 2"]]},{"t":"frames","title":"In-order walk on the tree","frames":[{"fig":{"tree":{"v":8,"l":{"v":4,"l":{"v":2,"c":"hl"},"r":{"v":6}},"r":{"v":12,"l":{"v":10},"r":{"v":14}}}},"text":"In-order traversal: go left as far as possible, print that node.\n\nOutput so far: **2**"},{"fig":{"tree":{"v":8,"l":{"v":4,"l":{"v":2},"r":{"v":6},"c":"hl"},"r":{"v":12,"l":{"v":10},"r":{"v":14}}}},"text":"In-order traversal: next node visited is **4**.\n\nOutput so far: **2 4**"},{"fig":{"tree":{"v":8,"l":{"v":4,"l":{"v":2},"r":{"v":6,"c":"hl"}},"r":{"v":12,"l":{"v":10},"r":{"v":14}}}},"text":"In-order traversal: next node visited is **6**.\n\nOutput so far: **2 4 6**"},{"fig":{"tree":{"v":8,"l":{"v":4,"l":{"v":2},"r":{"v":6}},"r":{"v":12,"l":{"v":10},"r":{"v":14}},"c":"hl"}},"text":"In-order traversal: next node visited is **8**.\n\nOutput so far: **2 4 6 8**"},{"fig":{"tree":{"v":8,"l":{"v":4,"l":{"v":2},"r":{"v":6}},"r":{"v":12,"l":{"v":10,"c":"hl"},"r":{"v":14}}}},"text":"In-order traversal: next node visited is **10**.\n\nOutput so far: **2 4 6 8 10**"},{"fig":{"tree":{"v":8,"l":{"v":4,"l":{"v":2},"r":{"v":6}},"r":{"v":12,"l":{"v":10},"r":{"v":14},"c":"hl"}}},"text":"In-order traversal: next node visited is **12**.\n\nOutput so far: **2 4 6 8 10 12**"},{"fig":{"tree":{"v":8,"l":{"v":4,"l":{"v":2},"r":{"v":6}},"r":{"v":12,"l":{"v":10},"r":{"v":14,"c":"hl"}}}},"text":"In-order traversal: next node visited is **14**.\n\nOutput so far: **2 4 6 8 10 12 14**"}]},{"t":"co","kind":"notice","md":"**In-order on a BST gives the keys in increasing order.** To print in **decreasing** order, swap the two recursive calls: visit **right**, print the node, then visit **left** (reverse in-order)."},{"t":"code","code":"def traverse(t):\n    if t is None:\n        return\n    traverse(t.right)\n    print(t.key)\n    traverse(t.left)","lex":[["4","Go right first, to the biggest keys."],["5","Print the node in the middle."],["6","Then go left, to the smaller keys."]],"title":"Reverse in-order: prints a BST in decreasing order"},{"t":"table","head":["Code order","What it prints on a BST"],"rows":[["left, print, right","increasing order"],["right, print, left","**decreasing** order"],["print, left, right","pre-order (root first)"],["left, right, print","post-order (root last)"],["right, left, print","mirror post-order: the reverse of this tree's pre-order"]]},{"t":"ex","level":"exam","title":"Mirror post-order output","problem":"Mar 2025: root 5; 2 has children 1 and 4 (4 has left child 3); 8 has children 6 (right child 7) and 9. Code: `traversal(t.right)`, `traversal(t.left)`, then `print`. What is printed?","asked":"The printed order.","idea":"This is **post-order with the left and right calls swapped**: right subtree, left subtree, node.","steps":["At 5: do the right subtree (rooted at 8) first.","At 8: right subtree (9) prints **9**. Then left subtree (6): its right (7) prints **7**, its left is empty, then 6 prints **6**. Then 8 prints **8**.","Back at 5: left subtree (rooted at 2): right (4): its right is empty, its left (3) prints **3**, then 4 prints **4**. Then left (1) prints **1**. Then 2 prints **2**.","Finally 5 prints **5**."],"ans":"9 7 6 8 3 4 1 2 5","mistake":"Treating it as normal post-order (1 3 4 2 7 6 9 8 5). Read the order of the calls, not the name."},{"t":"p","md":"**Which traversal gives `10, 5, 3, 8, 15, 12, 20`?** The first key is the root of the tree (10), then the left subtree (5, 3, 8), then the right subtree (15, 12, 20). The root is printed **first**, so this is **pre-order**. In-order of a BST would be sorted, which this is not."},{"t":"p","md":"**Post-order: the root is last.** If you are given a post-order list, the last key is the root. That helps you rebuild the tree."},{"t":"co","kind":"warn","md":"Do not memorise outputs. Draw the tree, then for each node write what is printed **before** its subtrees, **between** them and **after** them."}],"remember":["Pre: node first. In: node between. Post: node last.","In-order of a BST is increasing. Swap the calls (right, print, left) for decreasing.","Read the **order of the calls** in the code, not the function name."],"quiz":[{"id":"tr-q12","concept":"Increasing","type":"MCQ","stem":"Which code prints a BST in increasing order?","options":["left, print, right","right, print, left","print, left, right","left, right, print"],"key":[0],"diff":"easy","explain":"In-order gives sorted keys.","why":{"A":"Correct.","B":"That is decreasing.","C":"Pre-order.","D":"Post-order."},"sec":"trav"},{"id":"tr-q13","concept":"Output","type":"MCQ","stem":"Tree: root 2, left child 1, right child 3. Pre-order output:","options":["1 2 3","2 1 3","1 3 2","3 2 1"],"key":[1],"diff":"easy","explain":"Root first, then left, then right.","why":{"A":"In-order.","B":"Correct.","C":"Post-order.","D":"Reverse in-order."},"sec":"trav"},{"id":"tr-q14","concept":"Post","type":"MCQ","stem":"Tree: root 2, left child 1, right child 3. Post-order output:","options":["1 2 3","2 1 3","1 3 2","3 1 2"],"key":[2],"diff":"easy","explain":"Left, right, root.","why":{"A":"","B":"","C":"Correct.","D":""},"sec":"trav"},{"id":"tr-q15","concept":"Root of post-order","type":"SA","stem":"A post-order list is 1 3 2 5 7 6 4. What is the root?","num":{"ans":4,"tol":0},"diff":"easy","explain":"In post-order the root is printed last.","sec":"trav"}]},{"id":"avlb","title":"AVL trees: balance, height and node bounds","studying":"What \"height-balanced\" means, how to compute slopes, and the minimum and maximum number of nodes for a given height.","why":"6 PYQs (18 marks) ask for AVL height or size bounds. They all use one table of minimum nodes.","plain":"An AVL tree is a BST that keeps itself nearly balanced, so its height always stays small.","blocks":[{"t":"co","kind":"def","md":"The **slope** (balance factor) of a node is the **absolute difference** between the heights of its left and right subtrees. An **AVL tree** is a BST in which **every node has slope 0 or 1**. If a node ever gets slope 2, the tree rotates to fix it (next section).","title":"AVL tree"},{"t":"co","kind":"analogy","md":"A see-saw with weights: the two sides may differ by at most one level, otherwise it tips and must be rebalanced."},{"t":"p","md":"**Computing a slope.** Take the heights of the two subtrees (empty = 0) and subtract. In the tree below each node shows its balance factor (left height minus right height)."},{"t":"fig","tree":{"v":10,"l":{"v":5,"l":{"v":3,"l":{"v":1,"s":"bf=0"},"s":"bf=1"},"r":{"v":8,"s":"bf=0"},"s":"bf=1"},"r":{"v":20,"l":{"v":15,"s":"bf=0"},"r":{"v":30,"s":"bf=0"},"s":"bf=0"},"s":"bf=1"},"caption":"An AVL tree. Each label bf = (left height) - (right height). Every bf is 0, 1 or -1."},{"t":"ex","level":"exam","title":"Slope of the root of a plain BST","problem":"Aug 2023: insert 3, 1, 2, 4, 6, 5, 7, 8 (no rotations). Slope of the root?","asked":"|height of left − height of right|.","idea":"Build the tree, measure the two sides.","steps":["Root 3. Left subtree: 1 with right child 2, height 2.","Right subtree: 4 → 6 → (5, 7) and 7 → 8. The longest path is 4, 6, 7, 8: height 4.","Slope $=|2-4|=2$."],"ans":"2","mistake":"Using the whole tree height (5) or counting edges.","fig":{"tree":{"v":3,"l":{"v":1,"r":{"v":2,"s":"bf=0"},"s":"bf=-1"},"r":{"v":4,"r":{"v":6,"l":{"v":5,"s":"bf=0"},"r":{"v":7,"r":{"v":8,"s":"bf=0"},"s":"bf=-1"},"s":"bf=-1"},"s":"bf=-3"},"s":"bf=-2"}}},{"t":"p","md":"**Smallest AVL tree of height $h$.** To make the tree as small as possible while keeping height $h$, give the root one subtree of height $h-1$ (as small as possible) and the other of height $h-2$ (as small as possible), because both being $h-1$ would use more nodes."},{"t":"co","kind":"formula","md":"$N(h)=N(h-1)+N(h-2)+1$ with $N(0)=0$, $N(1)=1$.   (the **+1** is the root.)","title":"Minimum nodes recurrence"},{"t":"trace","head":["height $h$","$N(h-1)$","$N(h-2)$","$N(h)=N(h-1)+N(h-2)+1$"],"rows":[["2","1","0","2"],["3","2","1","4"],["4","4","2","7"],["5","7","4","12"],["6","12","7","20"],["7","20","12","33"],["8","33","20","54"],["9","54","33","88"],["10","88","54","143"]],"title":"Minimum nodes of an AVL tree of height h (empty = 0)","stepper":true,"noteLast":false,"foot":"Values: 0, 1, 2, 4, 7, 12, 20, 33, 54, 88, 143 for h = 0..10. Memorise 88 for height 9: it appeared twice."},{"t":"fig","line":{"xs":[1,2,3,4,5,6,7,8,9,10],"series":[{"name":"max $2^h-1$","ys":[1,3,7,15,31,63,127,255,511,1023]},{"name":"min N(h)","ys":[1,2,4,7,12,20,33,54,88,143],"color":"#d0463b"}],"title":"AVL node bounds","logy":false},"caption":"Minimum nodes (red) and maximum nodes $2^h-1$ (blue) in an AVL tree of height h."},{"t":"co","kind":"formula","md":"AVL tree of height $h$: $\\;N(h)\\le n\\le 2^h-1$.  Maximum nodes is the same as any binary tree. Therefore $h\\le 1.44\\log_2 n$: an AVL tree is always $O(\\log n)$ tall.","title":"Both bounds"},{"t":"ex","level":"exam","title":"Maximum height of an AVL tree with 120 nodes","problem":"Apr 2026.","asked":"Largest possible $h$.","idea":"The tallest AVL tree with $n$ nodes is the one that uses the **minimum** nodes per height. Find the largest $h$ with $N(h)\\le n$.","steps":["$N(9)=88\\le120$.","$N(10)=143>120$.","So the largest height is 9."],"ans":"9","mistake":"Using $\\log_2 120\\approx7$. That gives the **smallest** height."},{"t":"ex","level":"exam","title":"Maximum height with 15 nodes","problem":"Dec 2023.","asked":"Largest $h$.","steps":["$N(5)=12\\le15$ and $N(6)=20>15$.","So $h=5$."],"ans":"5"},{"t":"co","kind":"tip","md":"**Pick the right end of the table.** Question says \"maximum height with $n$ nodes\" → use minimum-node table $N(h)$. Question says \"minimum height\" → use $\\lceil\\log_2(n+1)\\rceil$. Question says \"minimum nodes for height $h$\" → read $N(h)$ directly.","title":"Which table?"},{"t":"ex","level":"exam","title":"Min and max nodes of height 9","problem":"Mar 2025.","asked":"Min and max nodes.","idea":"Min from the table, max from $2^h-1$.","steps":["Minimum $N(9)=88$.","Maximum $2^9-1=511$."],"ans":"Minimum 88, maximum 511"},{"t":"co","kind":"warn","md":"\"For any node, size of left subtree minus size of right subtree is at most 3\" is **false** for AVL: the slope limit is on **heights**, not sizes. Example: a perfect left subtree of height 4 has 15 nodes and a minimal right subtree of height 3 has 4 nodes. Heights differ by 1 (allowed), but the sizes differ by 11."}],"remember":["AVL: every node has slope 0 or 1 (heights differ by at most 1).","$N(h)=N(h-1)+N(h-2)+1$: 0, 1, 2, 4, 7, 12, 20, 33, 54, **88**, 143.","Max height with $n$ nodes: largest $h$ with $N(h)\\le n$. Max nodes of height $h$: $2^h-1$.","Height of an AVL tree is $O(\\log n)$, so search is $O(\\log n)$."],"quiz":[{"id":"tr-q16","concept":"N(h)","type":"SA","stem":"Minimum number of nodes in an AVL tree of height 7?","num":{"ans":33,"tol":0},"diff":"easy","explain":"From the table: 33.","sec":"avlb"},{"id":"tr-q17","concept":"Max height","type":"SA","stem":"Maximum height of an AVL tree with 30 nodes?","num":{"ans":6,"tol":0},"diff":"medium","explain":"$N(6)=20\\le30$, $N(7)=33>30$.","sec":"avlb"},{"id":"tr-q18","concept":"Slope","type":"SA","stem":"Left subtree height 5, right subtree height 3. Slope?","num":{"ans":2,"tol":0},"diff":"easy","explain":"|5-3|=2, so this node is out of balance.","sec":"avlb"},{"id":"tr-q19","concept":"Search","type":"MCQ","stem":"Worst-case search time in an AVL tree of $n$ keys:","options":["$O(1)$","$O(\\log n)$","$O(n)$","$O(n\\log n)$"],"key":[1],"diff":"easy","explain":"The height is $O(\\log n)$.","why":{"A":"","B":"Correct.","C":"That is the plain BST worst case.","D":""},"sec":"avlb"}]},{"id":"avli","title":"AVL insertion and rotations","studying":"The four rotation cases, how to find the node to fix, and how to build an AVL tree by hand.","why":"5 PYQs (16 marks): \"draw the tree after inserting\", \"which slopes break\", \"sum of the leaves\". All use the same four moves.","plain":"Insert like a normal BST. If some node tips over (slope 2), twist the three nodes around it back into balance.","blocks":[{"t":"p","md":"**Procedure.** (1) Insert the key exactly as in a BST. (2) Walk back up from the new node. (3) Find the **lowest** node whose slope became 2. (4) Look at the **path** from that node down towards the new key: two steps (left or right each time). That pair of directions tells you the case. (5) Apply the rotation. After one fix the whole tree is balanced again."},{"t":"co","kind":"formula","md":"**LL** (left, left): rotate **right** at the unbalanced node.   **RR** (right, right): rotate **left**.   **LR** (left, then right): rotate **left** at the child, then **right** at the node.   **RL** (right, then left): rotate **right** at the child, then **left** at the node.","title":"The four cases"},{"t":"p","md":"Each picture shows the unbalanced tree and the result. Labels show bf = left height minus right height."},{"t":"fig","multi":[{"tree":{"v":30,"l":{"v":20,"l":{"v":10,"s":"bf=0"},"s":"bf=1"},"s":"bf=2"},"cap":"Before (unbalanced)"},{"tree":{"v":20,"l":{"v":10,"s":"bf=0"},"r":{"v":30,"s":"bf=0"},"s":"bf=0"},"cap":"After rotation"}],"caption":"LL case: 30 → 20 → 10 is a straight left chain. One right rotation makes 20 the root."},{"t":"fig","multi":[{"tree":{"v":10,"r":{"v":20,"r":{"v":30,"s":"bf=0"},"s":"bf=-1"},"s":"bf=-2"},"cap":"Before (unbalanced)"},{"tree":{"v":20,"l":{"v":10,"s":"bf=0"},"r":{"v":30,"s":"bf=0"},"s":"bf=0"},"cap":"After rotation"}],"caption":"RR case: 10 → 20 → 30 is a straight right chain. One left rotation."},{"t":"fig","multi":[{"tree":{"v":30,"l":{"v":10,"r":{"v":20,"s":"bf=0"},"s":"bf=-1"},"s":"bf=2"},"cap":"Before (unbalanced)"},{"tree":{"v":20,"l":{"v":10,"s":"bf=0"},"r":{"v":30,"s":"bf=0"},"s":"bf=0"},"cap":"After rotation"}],"caption":"LR case: 30 → 10 → 20 zig-zags (left, then right). Two rotations make 20 the root."},{"t":"fig","multi":[{"tree":{"v":10,"r":{"v":30,"l":{"v":20,"s":"bf=0"},"s":"bf=1"},"s":"bf=-2"},"cap":"Before (unbalanced)"},{"tree":{"v":20,"l":{"v":10,"s":"bf=0"},"r":{"v":30,"s":"bf=0"},"s":"bf=0"},"cap":"After rotation"}],"caption":"RL case: 10 → 30 → 20 zig-zags (right, then left)."},{"t":"co","kind":"tip","md":"**Result rule that saves time.** In every case the **middle key** of the three nodes (by value) becomes the new top, with the smaller key on its left and the larger key on its right. Subtrees hanging off these nodes keep their left-to-right order and are re-attached.","title":"Shortcut: median of three"},{"t":"co","kind":"warn","md":"Fix the **lowest** unbalanced node, not the root. Check slopes from the new leaf upwards; the first node with slope 2 is the one."},{"t":"p","md":"**Worked build: insert 4, 7, 1, 3, 5, 6, 2, 8 into an empty AVL tree.** Step through it. Red nodes are the ones whose slope reached 2."},{"t":"frames","title":"AVL insertion of 4, 7, 1, 3, 5, 6, 2, 8","frames":[{"fig":{"tree":{"v":4,"c":"hl","s":"bf=0"}},"text":"Insert **4**. Every node still has slope 0 or 1, so no rotation is needed."},{"fig":{"tree":{"v":4,"r":{"v":7,"c":"hl","s":"bf=0"},"s":"bf=-1"}},"text":"Insert **7**. Every node still has slope 0 or 1, so no rotation is needed."},{"fig":{"tree":{"v":4,"l":{"v":1,"c":"hl","s":"bf=0"},"r":{"v":7,"s":"bf=0"},"s":"bf=0"}},"text":"Insert **1**. Every node still has slope 0 or 1, so no rotation is needed."},{"fig":{"tree":{"v":4,"l":{"v":1,"r":{"v":3,"c":"hl","s":"bf=0"},"s":"bf=-1"},"r":{"v":7,"s":"bf=0"},"s":"bf=1"}},"text":"Insert **3**. Every node still has slope 0 or 1, so no rotation is needed."},{"fig":{"tree":{"v":4,"l":{"v":1,"r":{"v":3,"s":"bf=0"},"s":"bf=-1"},"r":{"v":7,"l":{"v":5,"c":"hl","s":"bf=0"},"s":"bf=1"},"s":"bf=0"}},"text":"Insert **5**. Every node still has slope 0 or 1, so no rotation is needed."},{"fig":{"multi":[{"tree":{"v":4,"l":{"v":1,"r":{"v":3,"s":"bf=0"},"s":"bf=-1"},"r":{"v":7,"l":{"v":5,"r":{"v":6,"c":"hl","s":"bf=0"},"s":"bf=-1"},"c":"bad","s":"bf=2"},"s":"bf=-1"},"cap":"Plain insert of 6: node 7 out of balance (red)"},{"tree":{"v":4,"l":{"v":1,"r":{"v":3,"s":"bf=0"},"s":"bf=-1"},"r":{"v":6,"l":{"v":5,"s":"bf=0"},"r":{"v":7,"s":"bf=0"},"c":"hl","s":"bf=0"},"s":"bf=0"},"cap":"After LR rotation at 7"}]},"text":"Insert **6**. Node(s) **7** now have slope 2. This is a **LR** case, fixed at node 7 (the **lowest** unbalanced node on the path from the new key to the root)."},{"fig":{"multi":[{"tree":{"v":4,"l":{"v":1,"r":{"v":3,"l":{"v":2,"c":"hl","s":"bf=0"},"s":"bf=1"},"c":"bad","s":"bf=-2"},"r":{"v":6,"l":{"v":5,"s":"bf=0"},"r":{"v":7,"s":"bf=0"},"s":"bf=0"},"s":"bf=1"},"cap":"Plain insert of 2: node 1 out of balance (red)"},{"tree":{"v":4,"l":{"v":2,"l":{"v":1,"s":"bf=0"},"r":{"v":3,"s":"bf=0"},"c":"hl","s":"bf=0"},"r":{"v":6,"l":{"v":5,"s":"bf=0"},"r":{"v":7,"s":"bf=0"},"s":"bf=0"},"s":"bf=0"},"cap":"After RL rotation at 1"}]},"text":"Insert **2**. Node(s) **1** now have slope 2. This is a **RL** case, fixed at node 1 (the **lowest** unbalanced node on the path from the new key to the root)."},{"fig":{"tree":{"v":4,"l":{"v":2,"l":{"v":1,"s":"bf=0"},"r":{"v":3,"s":"bf=0"},"s":"bf=0"},"r":{"v":6,"l":{"v":5,"s":"bf=0"},"r":{"v":7,"r":{"v":8,"c":"hl","s":"bf=0"},"s":"bf=-1"},"s":"bf=-1"},"s":"bf=-1"}},"text":"Insert **8**. Every node still has slope 0 or 1, so no rotation is needed."}]},{"t":"ex","level":"exam","title":"Sum of the leaves","problem":"Aug 2023: the sum of the keys stored in the leaf nodes of the final tree.","asked":"Leaf sum.","idea":"Read the leaves from the final tree.","steps":["After all insertions the leaves are 1, 3, 5, 8.","Sum $=1+3+5+8=17$."],"ans":"17","mistake":"Using the tree before the last rotation. Always finish all insertions first.","fig":{"tree":{"v":4,"l":{"v":2,"l":{"v":1,"s":"bf=0"},"r":{"v":3,"s":"bf=0"},"s":"bf=0"},"r":{"v":6,"l":{"v":5,"s":"bf=0"},"r":{"v":7,"r":{"v":8,"s":"bf=0"},"s":"bf=-1"},"s":"bf=-1"},"s":"bf=-1"}}},{"t":"widget","name":"bst","title":"Try it: AVL builder (rotation messages included)","props":{"list":"10,5,20,3,8,1","avl":true}},{"t":"ex","level":"exam","title":"Insert 1 into a small AVL tree","problem":"Aug 2025: AVL tree with root 10, left child 5 (children 3 and 8), right child 20. Insert 1.","asked":"The resulting tree.","idea":"Find the lowest node with slope 2.","steps":["1 goes left of 3: path 10, 5, 3, then left.","Slopes: 3 has slope 1; 5 has left height 2, right height 1: slope 1; **10** has left height 3, right height 1: slope 2.","The path from 10 is left, left, so it is an **LL** case: rotate right at 10.","5 becomes the root, 3 (with child 1) its left, 10 (with 8 and 20) its right."],"ans":"root 5; left 3 (child 1); right 10 (8, 20)","fig":{"tree":{"v":5,"l":{"v":3,"l":{"v":1,"s":"bf=0"},"s":"bf=1"},"r":{"v":10,"l":{"v":8,"s":"bf=0"},"r":{"v":20,"s":"bf=0"},"s":"bf=0"},"s":"bf=0"}}}],"remember":["Insert like a BST, then fix the **lowest** node with slope 2.","LL → right rotate; RR → left rotate; LR → left at child then right; RL → right at child then left.","The middle key of the three involved nodes becomes the new top.","One rotation (single or double) restores the balance after an insertion."],"quiz":[{"id":"tr-q20","concept":"Case","type":"MCQ","stem":"Insert path from the unbalanced node goes left, then right. Which case?","options":["LL","RR","LR","RL"],"key":[2],"diff":"easy","explain":"Left then right is LR: double rotation.","why":{"A":"","B":"","C":"Correct.","D":""},"sec":"avli"},{"id":"tr-q21","concept":"Rotation","type":"MCQ","stem":"An LL case is fixed by:","options":["rotate left at the node","rotate right at the node","left then right","right then left"],"key":[1],"diff":"easy","explain":"Left-heavy straight chain: one right rotation.","why":{"A":"","B":"Correct.","C":"","D":""},"sec":"avli"},{"id":"tr-q22","concept":"Root after insert","type":"SA","stem":"Insert 10, 20, 30 into an empty AVL tree. What is the root key?","num":{"ans":20,"tol":0},"diff":"easy","explain":"RR case at 10: left rotation makes 20 the root.","sec":"avli"},{"id":"tr-q23","concept":"Leaves","type":"SA","stem":"Insert 1, 2, 3, 4, 5 into an empty AVL tree. Sum of the leaf keys?","num":{"ans":9,"tol":0},"diff":"medium","explain":"Final tree: root 2, left 1, right 4 with children 3 and 5. Leaves 1, 3, 5: sum 9.","sec":"avli"}]},{"id":"hub","title":"Compare, connect and revise: the whole topic on one page","studying":"All tree ideas side by side with formulas, traps and a recall test.","why":"Exam questions mix definitions of height and counts. This page separates them.","plain":"Comparison tables, a concept map and the three mnemonics.","blocks":[{"t":"fig","svg":"<svg viewBox=\"0 0 700 400\" role=\"img\" aria-label=\"concept map\" style=\"max-width:700px\"><line x1=\"350\" y1=\"200\" x2=\"115\" y2=\"55\" stroke=\"#2f6fdf\" stroke-width=\"2.4\" opacity=\".7\"/><rect x=\"30\" y=\"35\" width=\"170\" height=\"70\" rx=\"10\" fill=\"color-mix(in srgb,#2f6fdf 10%,var(--card))\" stroke=\"#2f6fdf\" stroke-width=\"1.8\"/><text x=\"115\" y=\"51\" text-anchor=\"middle\" font-size=\"12\" font-weight=\"700\" fill=\"var(--ink)\">Properties</text><text x=\"115\" y=\"66\" text-anchor=\"middle\" font-size=\"10.5\" fill=\"var(--mute)\">max $2^h-1$</text><text x=\"115\" y=\"80\" text-anchor=\"middle\" font-size=\"10.5\" fill=\"var(--mute)\">min $h$</text><text x=\"115\" y=\"94\" text-anchor=\"middle\" font-size=\"10.5\" fill=\"var(--mute)\">strict $N=2L-1$</text><line x1=\"350\" y1=\"200\" x2=\"585\" y2=\"55\" stroke=\"#1c9a6c\" stroke-width=\"2.4\" opacity=\".7\"/><rect x=\"500\" y=\"35\" width=\"170\" height=\"70\" rx=\"10\" fill=\"color-mix(in srgb,#1c9a6c 10%,var(--card))\" stroke=\"#1c9a6c\" stroke-width=\"1.8\"/><text x=\"585\" y=\"51\" text-anchor=\"middle\" font-size=\"12\" font-weight=\"700\" fill=\"var(--ink)\">BST</text><text x=\"585\" y=\"66\" text-anchor=\"middle\" font-size=\"10.5\" fill=\"var(--mute)\">left < node < right</text><text x=\"585\" y=\"80\" text-anchor=\"middle\" font-size=\"10.5\" fill=\"var(--mute)\">in-order sorted</text><text x=\"585\" y=\"94\" text-anchor=\"middle\" font-size=\"10.5\" fill=\"var(--mute)\">search = height</text><line x1=\"350\" y1=\"200\" x2=\"115\" y2=\"325\" stroke=\"#c9811a\" stroke-width=\"2.4\" opacity=\".7\"/><rect x=\"30\" y=\"305\" width=\"170\" height=\"70\" rx=\"10\" fill=\"color-mix(in srgb,#c9811a 10%,var(--card))\" stroke=\"#c9811a\" stroke-width=\"1.8\"/><text x=\"115\" y=\"321\" text-anchor=\"middle\" font-size=\"12\" font-weight=\"700\" fill=\"var(--ink)\">Traversals</text><text x=\"115\" y=\"336\" text-anchor=\"middle\" font-size=\"10.5\" fill=\"var(--mute)\">pre: node first</text><text x=\"115\" y=\"350\" text-anchor=\"middle\" font-size=\"10.5\" fill=\"var(--mute)\">in: between</text><text x=\"115\" y=\"364\" text-anchor=\"middle\" font-size=\"10.5\" fill=\"var(--mute)\">post: node last</text><line x1=\"350\" y1=\"200\" x2=\"585\" y2=\"325\" stroke=\"#b04a8f\" stroke-width=\"2.4\" opacity=\".7\"/><rect x=\"500\" y=\"305\" width=\"170\" height=\"70\" rx=\"10\" fill=\"color-mix(in srgb,#b04a8f 10%,var(--card))\" stroke=\"#b04a8f\" stroke-width=\"1.8\"/><text x=\"585\" y=\"321\" text-anchor=\"middle\" font-size=\"12\" font-weight=\"700\" fill=\"var(--ink)\">AVL bounds</text><text x=\"585\" y=\"336\" text-anchor=\"middle\" font-size=\"10.5\" fill=\"var(--mute)\">slope at most 1</text><text x=\"585\" y=\"350\" text-anchor=\"middle\" font-size=\"10.5\" fill=\"var(--mute)\">$N(h)$ table</text><text x=\"585\" y=\"364\" text-anchor=\"middle\" font-size=\"10.5\" fill=\"var(--mute)\">height $O(\\log n)$</text><line x1=\"350\" y1=\"200\" x2=\"350\" y2=\"350\" stroke=\"#d0463b\" stroke-width=\"2.4\" opacity=\".7\"/><rect x=\"265\" y=\"330\" width=\"170\" height=\"70\" rx=\"10\" fill=\"color-mix(in srgb,#d0463b 10%,var(--card))\" stroke=\"#d0463b\" stroke-width=\"1.8\"/><text x=\"350\" y=\"346\" text-anchor=\"middle\" font-size=\"12\" font-weight=\"700\" fill=\"var(--ink)\">AVL insertion</text><text x=\"350\" y=\"361\" text-anchor=\"middle\" font-size=\"10.5\" fill=\"var(--mute)\">LL, RR: one rotation</text><text x=\"350\" y=\"375\" text-anchor=\"middle\" font-size=\"10.5\" fill=\"var(--mute)\">LR, RL: two</text><text x=\"350\" y=\"389\" text-anchor=\"middle\" font-size=\"10.5\" fill=\"var(--mute)\">median of 3 on top</text><ellipse cx=\"350\" cy=\"200\" rx=\"78\" ry=\"30\" fill=\"#fff1a1\" stroke=\"#c9811a\" stroke-width=\"2\"/><text x=\"350\" y=\"205\" text-anchor=\"middle\" font-size=\"13\" font-weight=\"700\" fill=\"#222\">Trees</text></svg>","caption":"Concept map of the topic."},{"t":"table","head":["Traversal","Order","Print line in code","BST output","Use"],"rows":[["pre-order","node, left, right","before both calls","not sorted; root first","copy a tree"],["in-order","left, node, right","between the calls","**increasing**","sorted list, k-th smallest"],["reverse in-order","right, node, left","between, right first","**decreasing**","k-th largest"],["post-order","left, right, node","after both calls","root last","delete a tree, evaluate expressions"]]},{"t":"table","head":["Measure","Formula (height $h$, empty = 0)","Check at $h=3$"],"rows":[["max nodes","$2^h-1$","7"],["min nodes, plain tree","$h$","3"],["min nodes, AVL","$N(h)=N(h-1)+N(h-2)+1$","4"],["max leaves","$2^{h-1}$","4"],["strict tree with $L$ leaves","$N=2L-1$","$L=4\\Rightarrow7$"],["max leaves with $n$ nodes","$\\lceil n/2\\rceil$","$n=7\\Rightarrow4$"],["max AVL height with $n$ nodes","largest $h$ with $N(h)\\le n$","$n=15\\Rightarrow5$"]]},{"t":"table","head":["Imbalance","Path from the unbalanced node","Fix","Mnemonic"],"rows":[["LL","left then left","right rotation","straight line: one turn"],["RR","right then right","left rotation","straight line: one turn"],["LR","left then right","left at child, right at node","bent: two turns"],["RL","right then left","right at child, left at node","bent: two turns"]]},{"t":"table","head":["Common mistake","Correction"],"rows":[["fixing the highest unbalanced node","fix the lowest slope-2 node"],["checking only the parent in a BST path","bounds come from all ancestors"],["counting edges as height","here height counts nodes; empty = 0"],["reading in-order as level order","in-order = sorted for a BST"],["using $\\log_2 n$ for max AVL height","that is the minimum height; use $N(h)\\le n$"]]},{"t":"co","kind":"tip","md":"Mnemonics: **\"In = sorted\"**. **\"Straight = one rotation, bent = two.\"** **\"0 1 2 4 7 12 20 33 54 88 143\"**: each is the sum of the two before plus 1.","title":"Remember these"},{"t":"co","kind":"remember","md":"Revision: height is the cost; BST in-order is sorted; AVL slope at most 1; fix the lowest unbalanced node.","title":"One-line summary"}],"remember":["Know the traversal table and the $N(h)$ table by heart."],"quiz":[{"id":"tr-q26","concept":"Traversal","type":"MCQ","stem":"Which traversal of a BST prints keys in increasing order?","options":["pre-order","in-order","post-order","level order"],"key":[1],"diff":"easy","explain":"Left, node, right.","why":{"A":"","B":"Correct.","C":"","D":""},"sec":"hub"},{"id":"tr-q27","concept":"Drill","type":"SA","stem":"Minimum nodes of an AVL tree of height 7?","num":{"ans":33,"tol":0},"diff":"easy","explain":"0,1,2,4,7,12,20,33.","sec":"hub"},{"id":"tr-q28","concept":"Rotation","type":"MCQ","stem":"Insert makes a node slope 2 with path left, right. Fix:","options":["one right rotation","one left rotation","double rotation (LR)","none"],"key":[2],"diff":"easy","explain":"Bent path needs two rotations.","why":{"A":"","B":"","C":"Correct.","D":""},"sec":"hub"}]}],"patterns":[{"name":"Count nodes, leaves or height of a binary tree","first":"Full tree: $2^h-1$ nodes. Strict tree: $N=2L-1$. Chain: $h$ nodes.","ids":["6406531338310","6406531172983","6406531338322","6406532180378","640653771116"]},{"name":"BST search, insertion, paths, k-th smallest","first":"Draw the tree. Use the bounds (interval) method for paths.","ids":["6406532035100","6406532180381","640653351976","640653854177","640653690091","640653586785","640653771117","640653854178","6406531021262","6406531338319","640653586786","640653351975"]},{"name":"Tree traversal order from code or output","first":"Where is the print line? Before, between or after the two calls.","ids":["6406532035101","640653690092","640653771118","6406531172984","640653351974"]},{"name":"AVL height, slope and node bounds","first":"$N(h)=N(h-1)+N(h-2)+1$: 0,1,2,4,7,12,20,33,54,88,143.","ids":["6406532180382","640653586787","6406531172985","6406532035102","640653690093","6406531021263"]},{"name":"AVL insertion and rotations","first":"Insert, find the lowest slope-2 node, name the case, rotate.","ids":["6406531338314","640653690094","640653854179","640653771119","640653586788"]}],"pyqs":[],"practice":[],"remember":{"facts":["Max nodes $2^h-1$, min $h$ (empty tree height 0).","Strict tree: $N=2L-1$.","BST in-order is increasing; right-print-left is decreasing.","AVL min nodes: 0,1,2,4,7,12,20,33,54,88,143.","Max AVL height: largest $h$ with $N(h)\\le n$.","LL/RR one rotation; LR/RL two."],"triggers":[["\"strictly binary\", $L$ leaves","$N=2L-1$"],["\"can not be a root-to-leaf path\"","bounds interval method"],["\"k-th smallest\"","in-order, count to $k$"],["\"AVL ... minimum nodes\"","$N(h)$ table"],["\"after inserting ... AVL\"","lowest slope 2, name case, rotate"]],"traps":["Counting edges for height.","Fixing the highest unbalanced node.","Checking only the parent in a BST path.","Using $\\log_2 n$ as max AVL height.","Reading the tree as level order for k-th smallest."],"hooks":["In = sorted.","Straight one turn, bent two."],"moves":[["count nodes or leaves","draw extremes: chain and full tree","1 min","test $h=3$"],["BST path validity","keep interval $(lo,hi)$ per key","2 min","first broken bound"],["traversal from code","find the print line","30 s","run on a 3-node tree"],["AVL min/max","table $N(h)$","1 min","$N(h)\\le n<N(h+1)$"],["AVL insertion","slopes bottom-up, case, rotate","3 min","in-order unchanged"]]},"formulas":[{"name":"Max nodes","tex":"2^h-1","cond":"height $h$"},{"name":"Strict tree","tex":"N=2L-1","cond":"0 or 2 children"},{"name":"AVL min nodes","tex":"N(h)=N(h-1)+N(h-2)+1","cond":"$N(0)=0,N(1)=1$"},{"name":"Max leaves","tex":"\\lceil n/2\\rceil","cond":"$n$ nodes"}],"flash":[{"id":"tr-f1","kind":"formula","front":"Max nodes in height $h$","back":"$2^h-1$"},{"id":"tr-f2","kind":"formula","front":"Strict tree with $L$ leaves","back":"$N=2L-1$"},{"id":"tr-f3","kind":"formula","front":"AVL min nodes recurrence","back":"$N(h)=N(h-1)+N(h-2)+1$"},{"id":"tr-f4","kind":"concept","front":"Traversal that sorts a BST","back":"In-order (left, node, right)"},{"id":"tr-f5","kind":"concept","front":"Print descending","back":"Right, node, left"},{"id":"tr-f6","kind":"concept","front":"LR case fix","back":"Left rotation at child, then right rotation at node"},{"id":"tr-f7","kind":"trap","front":"Which unbalanced node to fix?","back":"The lowest one with slope 2"},{"id":"tr-f8","kind":"formula","front":"$N(9)$ for AVL","back":"88"}],"test":[{"id":"tr-t1","concept":"Count","type":"MCQ","stem":"Max nodes in a binary tree of height 6:","options":["32","63","64","31"],"key":[1],"diff":"easy","explain":"$2^6-1$.","why":{"A":"","B":"Correct.","C":"","D":""}},{"id":"tr-t2","concept":"Strict","type":"SA","stem":"Nodes of a strict tree with 6 leaves?","num":{"ans":11,"tol":0},"diff":"easy","explain":"$2\\cdot6-1$."},{"id":"tr-t3","concept":"AVL","type":"SA","stem":"Minimum nodes in AVL height 8?","num":{"ans":54,"tol":0},"diff":"easy","explain":"Table."},{"id":"tr-t4","concept":"AVL","type":"SA","stem":"Max AVL height with 50 nodes?","num":{"ans":7,"tol":0},"diff":"easy","explain":"$N(7)=33\\le50<N(8)=54$."},{"id":"tr-t5","concept":"Traversal","type":"MCQ","stem":"Pre-order of a BST starts with:","options":["smallest","largest","root","a leaf"],"key":[2],"diff":"easy","explain":"Node first.","why":{"A":"","B":"","C":"Correct.","D":""}},{"id":"tr-t6","concept":"Rotation","type":"MCQ","stem":"Straight line imbalance LL needs:","options":["one right rotation","two rotations","left rotation","none"],"key":[0],"diff":"easy","explain":"Single right rotation.","why":{"A":"Correct.","B":"","C":"","D":""}}],"checklist":["I know height conventions (empty = 0).","I can validate a BST path with bounds.","I can name the traversal from code.","I know the $N(h)$ table.","I can rotate for all four cases."],"cheat":[{"t":"co","kind":"formula","md":"Max $2^h-1$, min $h$, strict $2L-1$. AVL min 0,1,2,4,7,12,20,33,54,88,143."},{"t":"co","kind":"formula","md":"In-order = sorted. Straight = one rotation, bent = two. Fix the lowest slope-2 node."}]};

/* Lesson frame: every lesson opens with its question and reason and closes with a memory line and a method. */
(function(F){PDSA.topics["trees"].sections.forEach(function(s){var f=F[s.id];if(!f)throw new Error("no frame for "+s.id);
 var at=s.blocks.findIndex(function(b){return b.t==="co"&&(b.kind==="def"||b.kind==="formula")});
 s.blocks.splice(at<0?Math.min(1,s.blocks.length):at+1,0,f.w);s.blocks.unshift(f.q);s.blocks.push.apply(s.blocks,f.end)})})({
 "map": {
  "q": {
   "t": "p",
   "md": "**The question this lesson answers.** Why do trees matter for the cost of searching?"
  },
  "w": {
   "t": "p",
   "md": "**Why it works.** A tree discards whole branches at each step, so its height decides the work."
  },
  "end": [
   {
    "t": "co",
    "kind": "remember",
    "title": "Memory line",
    "md": "**Height is cost.**"
   }
  ]
 },
 "terms": {
  "q": {
   "t": "p",
   "md": "**The question this lesson answers.** What exactly do root, leaf, height and depth mean here?"
  },
  "w": {
   "t": "p",
   "md": "**Why it works.** Exam answers change by one if a definition is read differently, so fix the convention first."
  },
  "end": [
   {
    "t": "co",
    "kind": "remember",
    "title": "Memory line",
    "md": "**Check what height counts.**"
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
      "Mark the root."
     ],
     [
      "2",
      "Mark the leaves."
     ],
     [
      "3",
      "Check whether height counts nodes or edges."
     ],
     [
      "4",
      "Measure."
     ]
    ]
   }
  ]
 },
 "props": {
  "q": {
   "t": "p",
   "md": "**The question this lesson answers.** How many nodes and leaves can a tree of a given height hold?"
  },
  "w": {
   "t": "p",
   "md": "**Why it works.** Each level can at most double the previous one, so totals are sums of powers of two."
  },
  "end": [
   {
    "t": "co",
    "kind": "remember",
    "title": "Memory line",
    "md": "**Levels double.**"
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
      "Write the level maximum."
     ],
     [
      "2",
      "Add the levels."
     ],
     [
      "3",
      "Test with a tiny tree."
     ]
    ]
   }
  ]
 },
 "bst": {
  "q": {
   "t": "p",
   "md": "**The question this lesson answers.** How does ordering the keys make searching fast?"
  },
  "w": {
   "t": "p",
   "md": "**Why it works.** Every comparison rules out one whole side of the tree."
  },
  "end": [
   {
    "t": "co",
    "kind": "remember",
    "title": "Memory line",
    "md": "**Smaller left, larger right.**"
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
      "Compare with the current node."
     ],
     [
      "2",
      "Go left if smaller, right if larger."
     ],
     [
      "3",
      "Stop on a match or an empty place."
     ]
    ]
   }
  ]
 },
 "trav": {
  "q": {
   "t": "p",
   "md": "**The question this lesson answers.** In which order are the nodes visited?"
  },
  "w": {
   "t": "p",
   "md": "**Why it works.** All three orders walk the same path; they differ only in when the node itself is recorded."
  },
  "end": [
   {
    "t": "co",
    "kind": "remember",
    "title": "Memory line",
    "md": "**Pre: first. In: middle. Post: last.**"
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
      "Say the rule: where does the node come?"
     ],
     [
      "2",
      "Apply it to the root."
     ],
     [
      "3",
      "Repeat inside each subtree."
     ]
    ]
   }
  ]
 },
 "avlb": {
  "q": {
   "t": "p",
   "md": "**The question this lesson answers.** How is a search tree kept short?"
  },
  "w": {
   "t": "p",
   "md": "**Why it works.** Limiting the height difference at every node forces the number of nodes to grow quickly with height."
  },
  "end": [
   {
    "t": "co",
    "kind": "remember",
    "title": "Memory line",
    "md": "**Every node: heights differ by at most one.**"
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
      "Compute both subtree heights."
     ],
     [
      "2",
      "Take their difference."
     ],
     [
      "3",
      "A difference above one breaks the rule."
     ]
    ]
   }
  ]
 },
 "avli": {
  "q": {
   "t": "p",
   "md": "**The question this lesson answers.** What do you do when an insertion unbalances the tree?"
  },
  "w": {
   "t": "p",
   "md": "**Why it works.** A rotation changes which node is on top while keeping the left-to-right order of the keys."
  },
  "end": [
   {
    "t": "co",
    "kind": "remember",
    "title": "Memory line",
    "md": "**Straight line: one turn. Bend: two turns.**"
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
      "Insert as in a search tree."
     ],
     [
      "2",
      "Find the lowest unbalanced node."
     ],
     [
      "3",
      "Name the shape: LL, RR, LR or RL."
     ],
     [
      "4",
      "Rotate."
     ]
    ]
   }
  ]
 },
 "hub": {
  "q": {
   "t": "p",
   "md": "**The question this lesson answers.** Which tree fact answers which question?"
  },
  "w": {
   "t": "p",
   "md": "**Why it works.** A single page lets you compare costs and traps quickly."
  },
  "end": [
   {
    "t": "co",
    "kind": "remember",
    "title": "Memory line",
    "md": "**Order from the BST, balance from the AVL.**"
   }
  ]
 }
});

/* Trees depth: a skip-ahead question per lesson and a tricky worked example before its memory line. */
(function(D){PDSA.topics["trees"].sections.forEach(function(s){var d=D[s.id];if(!d)throw new Error("nothing for "+s.id);
 s.diagnostic=d.diagnostic;if(!d.tricky)return;var at=s.blocks.findIndex(function(b){return b.t==="co"&&b.title==="Memory line"});
 s.blocks.splice(at<0?s.blocks.length:at,0,d.tricky)})})({
 "map": {
  "diagnostic": {
   "type": "SA",
   "stem": "What is $2^7-1$?",
   "num": {
    "ans": 127,
    "tol": 0
   },
   "explain": "$2^7=128$.",
   "id": "tr-d-map",
   "concept": "Quick check",
   "diff": "medium",
   "sec": "map"
  },
  "tricky": null
 },
 "terms": {
  "diagnostic": {
   "type": "MCQ",
   "stem": "A node with no children is called",
   "options": [
    "a leaf",
    "a root",
    "an internal node"
   ],
   "key": [
    0
   ],
   "explain": "Leaves have no children.",
   "id": "tr-d-terms",
   "concept": "Quick check",
   "diff": "medium",
   "sec": "terms"
  },
  "tricky": {
   "t": "ex",
   "level": "tricky",
   "title": "A tree that looks like a list",
   "problem": "Insert $7,3,5,4$ into an empty binary search tree. Find the height (empty tree $=0$) and the leaves.",
   "asked": "A number and a list.",
   "idea": "Follow where each key lands.",
   "steps": [
    "3 goes left of 7.",
    "5 goes right of 3.",
    "4 goes left of 5.",
    "Every node has at most one child, so there is one long path."
   ],
   "ans": "Height $4$; the only leaf is $4$.",
   "mistake": "Counting the edges and answering 3."
  }
 },
 "props": {
  "diagnostic": {
   "type": "SA",
   "stem": "A strictly binary tree has 7 leaves. How many nodes does it have?",
   "num": {
    "ans": 13,
    "tol": 0
   },
   "explain": "$N=2L-1=13$.",
   "id": "tr-d-props",
   "concept": "Quick check",
   "diff": "medium",
   "sec": "props"
  },
  "tricky": {
   "t": "ex",
   "level": "tricky",
   "title": "Test the claim on a chain",
   "problem": "\"A binary tree of height $h$ always has at least 2 leaves when $h\\ge3$.\" True or false?",
   "asked": "A verdict with a reason.",
   "idea": "Try the most lopsided tree.",
   "steps": [
    "A chain of $h$ nodes is a binary tree of height $h$.",
    "It has exactly one leaf, at the bottom."
   ],
   "ans": "False: a chain has 1 leaf.",
   "mistake": "Testing only full, bushy trees."
  }
 },
 "bst": {
  "diagnostic": {
   "type": "MCQ",
   "stem": "In a binary search tree the smallest key is found by",
   "options": [
    "always going left",
    "always going right",
    "looking at the root"
   ],
   "key": [
    0
   ],
   "explain": "Smaller keys are on the left.",
   "id": "tr-d-bst",
   "concept": "Quick check",
   "diff": "medium",
   "sec": "bst"
  },
  "tricky": {
   "t": "ex",
   "level": "tricky",
   "title": "Same keys, different trees",
   "problem": "Insert $4,2,6,1,3,5,7$ into one empty tree and $1,2,3,4,5,6,7$ into another. Compare their heights and in-order lists.",
   "asked": "Two heights and the lists.",
   "idea": "The order of insertion fixes the shape.",
   "steps": [
    "The first order fills each level: height 3.",
    "The sorted order always goes right: height 7.",
    "In-order reads keys in increasing order in both."
   ],
   "ans": "Heights $3$ and $7$; the in-order lists are identical.",
   "mistake": "Thinking the same keys always give the same tree."
  }
 },
 "trav": {
  "diagnostic": {
   "type": "MCQ",
   "stem": "In-order traversal of a binary search tree prints the keys",
   "options": [
    "in increasing order",
    "in decreasing order",
    "level by level"
   ],
   "key": [
    0
   ],
   "explain": "Left, node, right.",
   "id": "tr-d-trav",
   "concept": "Quick check",
   "diff": "medium",
   "sec": "trav"
  },
  "tricky": {
   "t": "ex",
   "level": "tricky",
   "title": "Swapping the recursive calls",
   "problem": "For the tree built from $5,3,8,1,4$, a function visits right, then prints the node, then visits left. What is printed?",
   "asked": "The order of keys.",
   "idea": "This is in-order, mirrored.",
   "steps": [
    "The tree has 5 at the root, 3 with children 1 and 4, and 8 on the right.",
    "Visit the right side first: 8.",
    "Then the root 5.",
    "Then the left side, right first: 4, 3, 1."
   ],
   "ans": "$8,5,4,3,1$",
   "mistake": "Printing the pre-order list 5, 3, 1, 4, 8."
  }
 },
 "avlb": {
  "diagnostic": {
   "type": "SA",
   "stem": "What is the minimum number of nodes in an AVL tree of height 5 (empty $=0$)?",
   "num": {
    "ans": 12,
    "tol": 0
   },
   "explain": "$0,1,2,4,7,12$.",
   "id": "tr-d-avlb",
   "concept": "Quick check",
   "diff": "medium",
   "sec": "avlb"
  },
  "tricky": {
   "t": "ex",
   "level": "tricky",
   "title": "Balanced at the top is not enough",
   "problem": "A root has two subtrees of equal height 3. Its left child has a left subtree of height 2 and an empty right subtree. Is the tree an AVL tree?",
   "asked": "Yes or no.",
   "idea": "The rule applies at every node.",
   "steps": [
    "At the root the difference is $3-3=0$.",
    "At the left child the difference is $2-0=2$.",
    "One bad node is enough."
   ],
   "ans": "No.",
   "mistake": "Checking only the root."
  }
 },
 "avli": {
  "diagnostic": {
   "type": "MCQ",
   "stem": "The path from the unbalanced node goes right, then right. Which fix is needed?",
   "options": [
    "one left rotation",
    "one right rotation",
    "two rotations"
   ],
   "key": [
    0
   ],
   "explain": "RR is fixed by one left rotation.",
   "id": "tr-d-avli",
   "concept": "Quick check",
   "diff": "medium",
   "sec": "avli"
  },
  "tricky": {
   "t": "ex",
   "level": "tricky",
   "title": "Two repairs in one sequence",
   "problem": "Insert $10,20,30,25,28$ into an empty AVL tree. Which rotations happen, and what is the pre-order list at the end?",
   "asked": "The cases and a list.",
   "idea": "Repair at the lowest unbalanced node after each insertion.",
   "steps": [
    "Inserting 30 unbalances 10: an RR case, so 20 becomes the root.",
    "Inserting 25 needs no rotation.",
    "Inserting 28 unbalances 30 along left then right: an LR case.",
    "28 rises, with 25 on its left and 30 on its right."
   ],
   "ans": "RR then LR; pre-order $20,10,28,25,30$.",
   "mistake": "Rotating at the root for the second repair."
  }
 },
 "hub": {
  "diagnostic": {
   "type": "MCQ",
   "stem": "\"Which tree is guaranteed to have height $O(\\log n)$?\"",
   "options": [
    "an AVL tree",
    "any binary search tree",
    "any binary tree"
   ],
   "key": [
    0
   ],
   "explain": "Only the balance rule limits the height.",
   "id": "tr-d-hub",
   "concept": "Quick check",
   "diff": "medium",
   "sec": "hub"
  },
  "tricky": null
 }
});

/* Tips and tricks boxes. */
(function(T){PDSA.topics["trees"].sections.forEach(function(s){if(!T[s.id])return;
  var at=s.blocks.findIndex(function(b){return b.t==="co"&&b.kind==="remember"});if(at<0)at=s.blocks.length;
  s.blocks.splice(at,0,T[s.id])})})({
 "terms": {
  "t": "co",
  "kind": "tip",
  "title": "Tips and tricks",
  "md": "- Read how height is defined in the question: counting nodes or counting edges changes the answer by 1.\n- With empty height 0, a tree of height $h$ has at least $h$ and at most $2^h-1$ nodes.\n- Test general statements on a straight chain and on a full tree."
 },
 "trav": {
  "t": "co",
  "kind": "tip",
  "title": "Tips and tricks",
  "md": "- Find the position of `print` among the two recursive calls: before, between or after.\n- In pre-order the root comes first; in post-order it comes last. Use this to remove options.\n- For a BST, in-order must come out sorted. If it does not, you made a slip."
 }
});

/* Everyday pictures for the idea. */
(function(A){PDSA.topics["trees"].sections.forEach(function(s){if(A[s.id])s.blocks.splice(1,0,A[s.id])})})({
 "props": {
  "t": "co",
  "kind": "analogy",
  "title": "Picture it",
  "md": "A family tree where each person has at most two children: counting generations limits how many relatives can exist."
 },
 "trav": {
  "t": "co",
  "kind": "analogy",
  "title": "Picture it",
  "md": "Touring a house with two doors in every room: you may describe a room before, between or after visiting what lies behind its doors."
 },
 "avli": {
  "t": "co",
  "kind": "analogy",
  "title": "Picture it",
  "md": "A hanging mobile that tilts: move one joint up and the whole thing levels again without changing the left-to-right order."
 }
});

/* New words and explain-it-back, one per lesson. */
(function(W){PDSA.topics["trees"].sections.forEach(function(s){var w=W[s.id];if(!w)return;
  s.blocks.splice(1,0,w[0]);
  var at=s.blocks.findIndex(function(b){return b.t==="co"&&b.kind==="remember"});if(at<0)at=s.blocks.length;
  s.blocks.splice(at,0,w[1])})})({
 "terms": [
  {
   "t": "table",
   "head": [
    "New word",
    "Meaning"
   ],
   "rows": [
    [
     "**root**",
     "the top node"
    ],
    [
     "**leaf**",
     "a node with no children"
    ],
    [
     "**height**",
     "the number of nodes on the longest path from the root down to a leaf"
    ]
   ]
  },
  {
   "t": "back",
   "q": "What is the difference between a leaf and an internal node?",
   "a": "A leaf has no children; an internal node has at least one."
  }
 ],
 "props": [
  {
   "t": "table",
   "head": [
    "New word",
    "Meaning"
   ],
   "rows": [
    [
     "**full level**",
     "a depth that holds as many nodes as it can"
    ],
    [
     "**chain**",
     "a tree where every node has one child"
    ],
    [
     "**complete tree**",
     "all levels full except possibly the last, which fills from the left"
    ]
   ]
  },
  {
   "t": "back",
   "q": "Which shapes give the fewest and the most nodes for a height $h$?",
   "a": "A chain gives $h$ nodes; a tree with every level full gives $2^h-1$."
  }
 ],
 "bst": [
  {
   "t": "table",
   "head": [
    "New word",
    "Meaning"
   ],
   "rows": [
    [
     "**binary search tree**",
     "a tree where smaller keys go left and larger keys go right"
    ],
    [
     "**search path**",
     "the keys compared on the way down"
    ],
    [
     "**successor**",
     "the next larger key"
    ]
   ]
  },
  {
   "t": "back",
   "q": "Why must every later key on a search path stay inside a range?",
   "a": "Each turn fixes a limit: going right sets a lower limit and going left an upper limit, and all keys below must obey every limit so far."
  }
 ],
 "trav": [
  {
   "t": "table",
   "head": [
    "New word",
    "Meaning"
   ],
   "rows": [
    [
     "**pre-order**",
     "node, left, right"
    ],
    [
     "**in-order**",
     "left, node, right"
    ],
    [
     "**post-order**",
     "left, right, node"
    ]
   ]
  },
  {
   "t": "back",
   "q": "Why does in-order traversal of a BST print sorted keys?",
   "a": "Everything smaller is on the left and is printed first, then the node, then everything larger."
  }
 ],
 "avlb": [
  {
   "t": "table",
   "head": [
    "New word",
    "Meaning"
   ],
   "rows": [
    [
     "**balance**",
     "height of the left subtree minus height of the right"
    ],
    [
     "**AVL tree**",
     "a BST where every balance is $-1$, $0$ or $1$"
    ],
    [
     "**$S(h)$**",
     "the fewest nodes of an AVL tree of height $h$"
    ]
   ]
  },
  {
   "t": "back",
   "q": "Where does $S(h)=1+S(h-1)+S(h-2)$ come from?",
   "a": "One root, one subtree of height $h-1$, and the other as short as balance allows, $h-2$."
  }
 ],
 "avli": [
  {
   "t": "table",
   "head": [
    "New word",
    "Meaning"
   ],
   "rows": [
    [
     "**rotation**",
     "a local rearrangement that keeps the BST order"
    ],
    [
     "**unbalanced node**",
     "a node whose balance reached 2 or $-2$"
    ],
    [
     "**double rotation**",
     "a rotation at the child followed by one at the node"
    ]
   ]
  },
  {
   "t": "back",
   "q": "How do you choose the rotation?",
   "a": "Go to the lowest unbalanced node and look at the two steps towards the new key: same direction needs one rotation, a zig-zag needs two."
  }
 ]
});
/* Gap fill: facts that past-question options ask about. Examples were run in code. [ADDED] */
(function(B){PDSA.topics["trees"].sections.forEach(function(s){if(s.id!=="avlb")return;var n=s.blocks.length,i=n&&s.blocks[n-1].t==="back"?n-1:n;Array.prototype.splice.apply(s.blocks,[i,0].concat(B))})})([
 {
  "t": "p",
  "md": "### \"Which statement is always true?\" for an AVL tree\n\nStart from the one fact you can trust: the height is $O(\\log n)$. Then test each claim."
 },
 {
  "t": "table",
  "head": [
   "Claim",
   "Verdict",
   "Why"
  ],
  "rows": [
   [
    "The path between **any two** nodes has $O(\\log n)$ edges",
    "**True**",
    "Go up to their lowest shared ancestor, then down. Each part is shorter than the height, so the path is at most twice the height."
   ],
   [
    "Each node is the **median** of its subtree",
    "False",
    "Insert $3,1,5,6,7$. The root is $3$, but the median of $\\{1,3,5,6,7\\}$ is $5$."
   ],
   [
    "Left and right subtree **sizes** differ by at most a small number",
    "False",
    "AVL limits the difference in **height** to 1. Sizes can differ by far more."
   ],
   [
    "Leaves are at least as many as internal nodes",
    "False",
    "Insert $5,3,7,2,4,6,1$. This AVL tree has $3$ leaves and $4$ internal nodes."
   ]
  ]
 },
 {
  "t": "co",
  "kind": "tip",
  "title": "How to attack it",
  "md": "For any claim other than height, search order or balance, try to build a small counterexample. AVL promises only those."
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
 "topic": "trees",
 "edit": {
  "avli": {
   "blocks": [
    {
     "keep": "**The question this lesson answers.** Wh"
    },
    {
     "keep": "a rotation at the child followed by one "
    },
    {
     "keep": "A hanging mobile that tilts: move one jo"
    },
    {
     "keep": "**Procedure.** (1) Insert the key exactl"
    },
    {
     "keep": "**LL** (left, left): rotate **right** at"
    },
    {
     "keep": "**Why it works.** A rotation changes whi"
    },
    {
     "keep": "Each picture shows the unbalanced tree a"
    },
    {
     "keep": "LL case: 30 → 20 → 10 is a straight left"
    },
    {
     "keep": "RR case: 10 → 20 → 30 is a straight righ"
    },
    {
     "keep": "LR case: 30 → 10 → 20 zig-zags (left, th"
    },
    {
     "keep": "RL case: 10 → 30 → 20 zig-zags (right, t"
    },
    {
     "t": "co",
     "kind": "formula",
     "title": "The same rotation on a big tree",
     "md": "Real exam trees have subtrees hanging off the three nodes. For an **LL** case at $z$, with left child $y$, call the subtrees $T_1, T_2, T_3$:\n\n- before: $z$ has left child $y$ (children $T_1$, $T_2$) and right subtree $T_3$;\n- after a right rotation: $y$ has left subtree $T_1$ and right child $z$ (children $T_2$, $T_3$).\n\nOnly **$T_2$ changes parent**: it moves from $y$'s right to $z$'s left."
    },
    {
     "t": "p",
     "md": "**Why it is still a search tree.** In-order, both shapes read $T_1,\\ y,\\ T_2,\\ z,\\ T_3$, so no key changes its place in sorted order. **Why one rotation is enough.** After the insertion $T_1$ has height $h+1$ and $T_2,T_3$ have height $h$. After rotating, $z$ has height $h+1$ and $y$ has height $h+2$, the height this subtree had before the insertion, so nothing higher up becomes unbalanced."
    },
    {
     "t": "fig",
     "caption": "Insert 5. Node 30 gets slope 2 (LL). After rotating right at 30, subtree T2 (the node 25) hangs under 30. Small labels are slopes.",
     "multi": [
      {
       "tree": {
        "v": 30,
        "l": {
         "v": 20,
         "l": {
          "v": 10,
          "l": {
           "v": 5,
           "c": "hl",
           "s": "0"
          },
          "s": "1"
         },
         "r": {
          "v": 25,
          "s": "0"
         },
         "s": "1"
        },
        "r": {
         "v": 40,
         "s": "0"
        },
        "c": "bad",
        "s": "2"
       },
       "cap": "before: unbalanced at 30"
      },
      {
       "tree": {
        "v": 20,
        "l": {
         "v": 10,
         "l": {
          "v": 5,
          "c": "hl",
          "s": "0"
         },
         "s": "1"
        },
        "r": {
         "v": 30,
         "l": {
          "v": 25,
          "c": "hl",
          "s": "0"
         },
         "r": {
          "v": 40,
          "s": "0"
         },
         "s": "0"
        },
        "s": "0"
       },
       "cap": "after: balanced, 20 on top"
      }
     ]
    },
    {
     "t": "back",
     "q": "For an LR case: z has left child y, y has right child x. With subtrees T1 (left of y), T2 and T3 (children of x) and T4 (right of z), who ends where?",
     "a": "x goes on top. y is its left child with T1 and T2; z is its right child with T3 and T4. In-order stays T1, y, T2, x, T3, z, T4."
    },
    {
     "keep": "**Result rule that saves time.** In ever"
    },
    {
     "keep": "Fix the **lowest** unbalanced node, not "
    },
    {
     "keep": "**Worked build: insert 4, 7, 1, 3, 5, 6,"
    },
    {
     "keep": "Insert **6**. Node(s) **7** now have slo"
    },
    {
     "keep": "Using the tree before the last rotation."
    },
    {
     "keep": "Try it: AVL builder (rotation messages i"
    },
    {
     "keep": "Slopes: 3 has slope 1; 5 has left height"
    },
    {
     "keep": "Insert $10,20,30,25,28$ into an empty AV"
    },
    {
     "keep": "Go to the lowest unbalanced node and loo"
    },
    {
     "keep": "**Straight line: one turn. Bend: two tur"
    },
    {
     "keep": "Name the shape: LL, RR, LR or RL."
    }
   ]
  },
  "trav": {
   "blocks": [
    {
     "keep": "**The question this lesson answers.** In"
    },
    {
     "keep": "**post-order**"
    },
    {
     "keep": "Touring a house with two doors in every "
    },
    {
     "keep": "def inorder(t):\n    if t is not None:\n  "
    },
    {
     "keep": "**Pre-order:** node, left, right.  **In-"
    },
    {
     "keep": "**Why it works.** All three orders walk "
    },
    {
     "keep": "The tree used below: BST from 8, 4, 12, "
    },
    {
     "keep": "reverse in-order (right, node, left)"
    },
    {
     "t": "p",
     "md": "**What the recursion does.** A call `in(x)` first finishes the whole left subtree, then prints x, then handles the right subtree. A caller waits on the **call stack** while this happens. Each row below is the moment of one print."
    },
    {
     "t": "trace",
     "title": "In-order on the tree above: the call stack at each print",
     "head": [
      "print",
      "call stack (oldest first)",
      "output so far",
      "what happens next"
     ],
     "rows": [
      [
       "2",
       "in(8) → in(4) → in(2)",
       "2",
       "no right child: return until an unfinished caller, 4"
      ],
      [
       "4",
       "in(8) → in(4)",
       "2 4",
       "now call the right child, 6"
      ],
      [
       "6",
       "in(8) → in(4) → in(6)",
       "2 4 6",
       "no right child: return until an unfinished caller, 8"
      ],
      [
       "8",
       "in(8)",
       "2 4 6 8",
       "now call the right child, 12"
      ],
      [
       "10",
       "in(8) → in(12) → in(10)",
       "2 4 6 8 10",
       "no right child: return until an unfinished caller, 12"
      ],
      [
       "12",
       "in(8) → in(12)",
       "2 4 6 8 10 12",
       "now call the right child, 14"
      ],
      [
       "14",
       "in(8) → in(12) → in(14)",
       "2 4 6 8 10 12 14",
       "no right child: every call returns, done"
      ]
     ],
     "stepper": true,
     "noteLast": false
    },
    {
     "t": "back",
     "q": "Before opening: in the same walk, which node is printed right after 6, and why not 12?",
     "a": "8. Returning from 6 finishes the call on 4, which had already printed 4. Control reaches in(8), which now prints 8 and only then calls 12."
    },
    {
     "keep": "**In-order on a BST gives the keys in in"
    },
    {
     "keep": "def traverse(t):\n    if t is None:\n     "
    },
    {
     "keep": "mirror post-order: the reverse of this t"
    },
    {
     "keep": "Mar 2025: root 5; 2 has children 1 and 4"
    },
    {
     "keep": "**Which traversal gives `10, 5, 3, 8, 15"
    },
    {
     "keep": "**Post-order: the root is last.** If you"
    },
    {
     "keep": "Do not memorise outputs. Draw the tree, "
    },
    {
     "keep": "For the tree built from $5,3,8,1,4$, a f"
    },
    {
     "keep": "- Find the position of `print` among the"
    },
    {
     "keep": "Everything smaller is on the left and is"
    },
    {
     "keep": "**Pre: first. In: middle. Post: last.**"
    },
    {
     "keep": "Say the rule: where does the node come?"
    }
   ]
  }
 }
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
 "topic": "trees",
 "ops": [
  [
   "bst",
   "replace",
   "BST built from 50, 30, 70",
   [
    {
     "t": "fig",
     "tree": {
      "v": 40,
      "l": {
       "v": 25,
       "l": {
        "v": 10
       },
       "r": {
        "v": 30
       }
      },
      "r": {
       "v": 60,
       "l": {
        "v": 50
       },
       "r": {
        "v": 70
       }
      }
     },
     "caption": "BST built from 40, 25, 60, 10, 30, 50, 70."
    }
   ]
  ],
  [
   "bst",
   "replace",
   "Comparisons to find 60",
   [
    {
     "t": "ex",
     "level": "exam",
     "title": "Comparisons to find 50",
     "problem": "Keys 40, 25, 60, 10, 30, 50, 70 are inserted into an empty BST. How many comparisons does a search for 50 make?",
     "asked": "Comparisons for one search.",
     "idea": "List the nodes on the path.",
     "steps": [
      "Compare with 40: 50 is larger, go right.",
      "Compare with 60: 50 is smaller, go left.",
      "Compare with 50: found.",
      "3 nodes on the path."
     ],
     "ans": "3",
     "mistake": "Counting edges. Comparisons count nodes."
    }
   ]
  ],
  [
   "bst",
   "replace",
   "Try it: build a BST",
   [
    {
     "t": "widget",
     "name": "bst",
     "title": "Try it: build a BST (choose plain BST)",
     "props": {
      "list": "35,20,55,10,28,45,70,25"
     }
    }
   ]
  ],
  [
   "bst",
   "replace",
   "Height from an insertion order",
   [
    {
     "t": "ex",
     "level": "exam",
     "title": "Height from an insertion order",
     "problem": "Insert 25, 15, 40, 10, 20, 30, 45, 28. What is the height (empty tree = 0)?",
     "asked": "Height after all insertions.",
     "idea": "Place each key and watch the deepest path.",
     "steps": [
      "25 is the root; 15 goes left and 40 right.",
      "10 and 20 go under 15; 30 and 45 go under 40.",
      "28 goes 25 → 40 → 30, then left of 30.",
      "The longest path has 4 nodes."
     ],
     "ans": "4",
     "mistake": "Forgetting the last key, which here creates the longest path.",
     "fig": {
      "tree": {
       "v": 25,
       "l": {
        "v": 15,
        "l": {
         "v": 10
        },
        "r": {
         "v": 20
        }
       },
       "r": {
        "v": 40,
        "l": {
         "v": 30,
         "l": {
          "v": 28
         }
        },
        "r": {
         "v": 45
        }
       }
      }
     }
    }
   ]
  ],
  [
   "trav",
   "replace",
   "Mirror post-order output",
   [
    {
     "t": "ex",
     "level": "exam",
     "title": "Right, left, then print",
     "problem": "In the tree shown, a function calls itself on the right child, then on the left child, then prints the node. What is printed?",
     "asked": "The printed order.",
     "idea": "Finish the whole right subtree, then the whole left subtree, then the node itself.",
     "steps": [
      "The right subtree of 6 (rooted at 9) comes first: 10, 8, 7, 9.",
      "Then the left subtree (rooted at 3): 5, 4, 2, 3.",
      "Finally the root 6."
     ],
     "ans": "10 8 7 9 5 4 2 3 6",
     "mistake": "Reading it as ordinary post-order, which would start on the left.",
     "fig": {
      "tree": {
       "v": 6,
       "l": {
        "v": 3,
        "l": {
         "v": 2
        },
        "r": {
         "v": 4,
         "r": {
          "v": 5
         }
        }
       },
       "r": {
        "v": 9,
        "l": {
         "v": 7,
         "r": {
          "v": 8
         }
        },
        "r": {
         "v": 10
        }
       }
      }
     }
    }
   ]
  ],
  [
   "trav",
   "text",
   "**Which traversal gives `10, 5, 3, 8, 15, 12, 20`?** The first key is the root of the tree (10), then the left subtree (5, 3, 8), then the right subtree (15, 12, 20).",
   "**Which traversal gives `20, 12, 9, 15, 30, 25, 40` on a BST?** The first key is the root (20), then the whole left subtree (12, 9, 15), then the right subtree (30, 25, 40)."
  ],
  [
   "avlb",
   "replace",
   "Slope of the root of a plain BST",
   [
    {
     "t": "ex",
     "level": "exam",
     "title": "Slope of the root of a plain BST",
     "problem": "Insert 5, 2, 3, 7, 9, 8, 10, 11 with no rotations. What is |height(left) − height(right)| at the root?",
     "asked": "The slope at the root.",
     "idea": "Build the tree and measure both sides.",
     "steps": [
      "Root 5. Left: 2 with right child 3, height 2.",
      "Right: 7 → 9 → 10 → 11 is the longest path, height 4.",
      "Slope = |2 − 4| = 2."
     ],
     "ans": "2",
     "mistake": "Using the height of the whole tree, or counting edges.",
     "fig": {
      "tree": {
       "v": 5,
       "l": {
        "v": 2,
        "r": {
         "v": 3
        }
       },
       "r": {
        "v": 7,
        "r": {
         "v": 9,
         "l": {
          "v": 8
         },
         "r": {
          "v": 10,
          "r": {
           "v": 11
          }
         }
        }
       }
      }
     }
    }
   ]
  ],
  [
   "avli",
   "replace",
   "**Worked build: insert 4, 7, 1",
   [
    {
     "t": "p",
     "md": "**Worked build: insert 40, 70, 10, 30, 50, 60, 20, 80 into an empty AVL tree.** Before each step, predict whether a rotation is needed. The newest key is highlighted."
    }
   ]
  ],
  [
   "avli",
   "replace",
   "AVL insertion of 4, 7, 1",
   [
    {
     "t": "frames",
     "title": "AVL insertion of 40, 70, 10, 30, 50, 60, 20, 80",
     "frames": [
      {
       "fig": {
        "tree": {
         "v": 40,
         "s": "bf=0",
         "c": "hl"
        }
       },
       "text": "Insert **40**. Every slope stays −1, 0 or 1, so no rotation is needed."
      },
      {
       "fig": {
        "tree": {
         "v": 40,
         "s": "bf=-1",
         "r": {
          "v": 70,
          "s": "bf=0",
          "c": "hl"
         }
        }
       },
       "text": "Insert **70**. Every slope stays −1, 0 or 1, so no rotation is needed."
      },
      {
       "fig": {
        "tree": {
         "v": 40,
         "s": "bf=0",
         "l": {
          "v": 10,
          "s": "bf=0",
          "c": "hl"
         },
         "r": {
          "v": 70,
          "s": "bf=0"
         }
        }
       },
       "text": "Insert **10**. Every slope stays −1, 0 or 1, so no rotation is needed."
      },
      {
       "fig": {
        "tree": {
         "v": 40,
         "s": "bf=1",
         "l": {
          "v": 10,
          "s": "bf=-1",
          "r": {
           "v": 30,
           "s": "bf=0",
           "c": "hl"
          }
         },
         "r": {
          "v": 70,
          "s": "bf=0"
         }
        }
       },
       "text": "Insert **30**. Every slope stays −1, 0 or 1, so no rotation is needed."
      },
      {
       "fig": {
        "tree": {
         "v": 40,
         "s": "bf=0",
         "l": {
          "v": 10,
          "s": "bf=-1",
          "r": {
           "v": 30,
           "s": "bf=0"
          }
         },
         "r": {
          "v": 70,
          "s": "bf=1",
          "l": {
           "v": 50,
           "s": "bf=0",
           "c": "hl"
          }
         }
        }
       },
       "text": "Insert **50**. Every slope stays −1, 0 or 1, so no rotation is needed."
      },
      {
       "fig": {
        "tree": {
         "v": 40,
         "s": "bf=0",
         "l": {
          "v": 10,
          "s": "bf=-1",
          "r": {
           "v": 30,
           "s": "bf=0"
          }
         },
         "r": {
          "v": 60,
          "s": "bf=0",
          "l": {
           "v": 50,
           "s": "bf=0"
          },
          "r": {
           "v": 70,
           "s": "bf=0"
          },
          "c": "hl"
         }
        }
       },
       "text": "Insert **60**. Node 70 is the lowest unbalanced node. It is the LR case. 60 moves to the top; subtrees keep their left-to-right order. The picture shows the tree after rotating."
      },
      {
       "fig": {
        "tree": {
         "v": 40,
         "s": "bf=0",
         "l": {
          "v": 20,
          "s": "bf=0",
          "l": {
           "v": 10,
           "s": "bf=0"
          },
          "r": {
           "v": 30,
           "s": "bf=0"
          },
          "c": "hl"
         },
         "r": {
          "v": 60,
          "s": "bf=0",
          "l": {
           "v": 50,
           "s": "bf=0"
          },
          "r": {
           "v": 70,
           "s": "bf=0"
          }
         }
        }
       },
       "text": "Insert **20**. Node 10 is the lowest unbalanced node. It is the RL case. 20 moves to the top; subtrees keep their left-to-right order. The picture shows the tree after rotating."
      },
      {
       "fig": {
        "tree": {
         "v": 40,
         "s": "bf=-1",
         "l": {
          "v": 20,
          "s": "bf=0",
          "l": {
           "v": 10,
           "s": "bf=0"
          },
          "r": {
           "v": 30,
           "s": "bf=0"
          }
         },
         "r": {
          "v": 60,
          "s": "bf=-1",
          "l": {
           "v": 50,
           "s": "bf=0"
          },
          "r": {
           "v": 70,
           "s": "bf=-1",
           "r": {
            "v": 80,
            "s": "bf=0",
            "c": "hl"
           }
          }
         }
        }
       },
       "text": "Insert **80**. Every slope stays −1, 0 or 1, so no rotation is needed."
      }
     ]
    }
   ]
  ],
  [
   "avli",
   "replace",
   "Sum of the leaves",
   [
    {
     "t": "ex",
     "level": "exam",
     "title": "Sum of the leaves",
     "problem": "After all the insertions above, what is the sum of the keys in the leaf nodes?",
     "asked": "Leaf sum.",
     "idea": "Read the leaves from the final tree only.",
     "steps": [
      "The leaves are 10, 30, 50, 80.",
      "Sum = 10 + 30 + 50 + 80 = 170."
     ],
     "ans": "170",
     "mistake": "Using a tree from before the last rotation.",
     "fig": {
      "tree": {
       "v": 40,
       "l": {
        "v": 20,
        "l": {
         "v": 10
        },
        "r": {
         "v": 30
        }
       },
       "r": {
        "v": 60,
        "l": {
         "v": 50
        },
        "r": {
         "v": 70,
         "r": {
          "v": 80
         }
        }
       }
      }
     }
    }
   ]
  ]
 ]
});

/* Step-by-step visualizers: replace or add "frames" blocks after every other lesson patch has run.
   Each frame is a state of the real algorithm (checked by tools/verify_traces.py). */
(function (topic, ops) {
  PDSA.topics[topic].sections.forEach(function (s) { s.orig = s.blocks.slice(); });
  ops.forEach(function (o) {
    var s = PDSA.topics[topic].sections.filter(function (x) { return x.id === o[0]; })[0], at = [];
    s.blocks.forEach(function (b, i) {
      var key = b.title || b.md || b.q || b.caption || "";
      if (b.t === o[2] && (o[3].charAt(0) === "@" ? b === s.orig[+o[3].slice(1)] : key.indexOf(o[3]) === 0)) at.push(i);
    });
    if (at.length !== 1) throw new Error(topic + "/" + o[0] + ": " + at.length + " blocks match " + o[3]);
    s.blocks.splice.apply(s.blocks, [o[1] === "after" ? at[0] + 1 : at[0], o[1] === "after" ? 0 : 1].concat(o[4]));
  });
  PDSA.topics[topic].sections.forEach(function (s) { delete s.orig; });
})("trees", [
 ["bst", "replace", "frames", "Building a BST", [{"t":"frames","title":"BST insertion of 8, 3, 10, 1, 6, 14, 4, 7","algo":{"name":"bst_insert","keys":[8,3,10,1,6,14,4,7]},"frames":[
  {"fig":{"tree":{"v":8}},"text":"The tree is empty, so **8** becomes the root.","metrics":[["Current operation","Insert 8"],["Nodes / height","1 / 1"],["Path","8"]],"sync":{"type":"queue","items":[8,3,10,1,6,14,4,7],"label":"Keys to insert","act":[0]},"link":[],"act":[8]},
  {"fig":{"tree":{"v":8}},"text":"3 is smaller, go **left** from 8.","metrics":[["Current operation","Compare 3 with 8"],["Nodes / height","1 / 1"],["Path","8"]],"sync":{"type":"queue","items":[8,3,10,1,6,14,4,7],"label":"Keys to insert","act":[1],"done":[0]},"link":[],"act":[8]},
  {"fig":{"tree":{"v":8,"l":{"v":3}}},"text":"That spot is empty, so **3** becomes the left child of 8.","metrics":[["Current operation","Attach 3"],["Nodes / height","2 / 2"],["Path","8 → 3"]],"sync":{"type":"queue","items":[8,3,10,1,6,14,4,7],"label":"Keys to insert","act":[1],"done":[0]},"link":[[8,3]],"act":[3]},
  {"fig":{"tree":{"v":8,"l":{"v":3}}},"text":"10 is larger, go **right** from 8.","metrics":[["Current operation","Compare 10 with 8"],["Nodes / height","2 / 2"],["Path","8"]],"sync":{"type":"queue","items":[8,3,10,1,6,14,4,7],"label":"Keys to insert","act":[2],"done":[0,1]},"link":[],"act":[8]},
  {"fig":{"tree":{"v":8,"l":{"v":3},"r":{"v":10}}},"text":"That spot is empty, so **10** becomes the right child of 8.","metrics":[["Current operation","Attach 10"],["Nodes / height","3 / 2"],["Path","8 → 10"]],"sync":{"type":"queue","items":[8,3,10,1,6,14,4,7],"label":"Keys to insert","act":[2],"done":[0,1]},"link":[[8,10]],"act":[10]},
  {"fig":{"tree":{"v":8,"l":{"v":3},"r":{"v":10}}},"text":"1 is smaller, go **left** from 8.","metrics":[["Current operation","Compare 1 with 8"],["Nodes / height","3 / 2"],["Path","8"]],"sync":{"type":"queue","items":[8,3,10,1,6,14,4,7],"label":"Keys to insert","act":[3],"done":[0,1,2]},"link":[],"act":[8]},
  {"fig":{"tree":{"v":8,"l":{"v":3},"r":{"v":10}}},"text":"1 is smaller, go **left** from 3.","metrics":[["Current operation","Compare 1 with 3"],["Nodes / height","3 / 2"],["Path","8 → 3"]],"sync":{"type":"queue","items":[8,3,10,1,6,14,4,7],"label":"Keys to insert","act":[3],"done":[0,1,2]},"link":[],"act":[3]},
  {"fig":{"tree":{"v":8,"l":{"v":3,"l":{"v":1}},"r":{"v":10}}},"text":"That spot is empty, so **1** becomes the left child of 3.","metrics":[["Current operation","Attach 1"],["Nodes / height","4 / 3"],["Path","8 → 3 → 1"]],"sync":{"type":"queue","items":[8,3,10,1,6,14,4,7],"label":"Keys to insert","act":[3],"done":[0,1,2]},"link":[[3,1]],"act":[1]},
  {"fig":{"tree":{"v":8,"l":{"v":3,"l":{"v":1}},"r":{"v":10}}},"text":"6 is smaller, go **left** from 8.","metrics":[["Current operation","Compare 6 with 8"],["Nodes / height","4 / 3"],["Path","8"]],"sync":{"type":"queue","items":[8,3,10,1,6,14,4,7],"label":"Keys to insert","act":[4],"done":[0,1,2,3]},"link":[],"act":[8]},
  {"fig":{"tree":{"v":8,"l":{"v":3,"l":{"v":1}},"r":{"v":10}}},"text":"6 is larger, go **right** from 3.","metrics":[["Current operation","Compare 6 with 3"],["Nodes / height","4 / 3"],["Path","8 → 3"]],"sync":{"type":"queue","items":[8,3,10,1,6,14,4,7],"label":"Keys to insert","act":[4],"done":[0,1,2,3]},"link":[],"act":[3]},
  {"fig":{"tree":{"v":8,"l":{"v":3,"l":{"v":1},"r":{"v":6}},"r":{"v":10}}},"text":"That spot is empty, so **6** becomes the right child of 3.","metrics":[["Current operation","Attach 6"],["Nodes / height","5 / 3"],["Path","8 → 3 → 6"]],"sync":{"type":"queue","items":[8,3,10,1,6,14,4,7],"label":"Keys to insert","act":[4],"done":[0,1,2,3]},"link":[[3,6]],"act":[6]},
  {"fig":{"tree":{"v":8,"l":{"v":3,"l":{"v":1},"r":{"v":6}},"r":{"v":10}}},"text":"14 is larger, go **right** from 8.","metrics":[["Current operation","Compare 14 with 8"],["Nodes / height","5 / 3"],["Path","8"]],"sync":{"type":"queue","items":[8,3,10,1,6,14,4,7],"label":"Keys to insert","act":[5],"done":[0,1,2,3,4]},"link":[],"act":[8]},
  {"fig":{"tree":{"v":8,"l":{"v":3,"l":{"v":1},"r":{"v":6}},"r":{"v":10}}},"text":"14 is larger, go **right** from 10.","metrics":[["Current operation","Compare 14 with 10"],["Nodes / height","5 / 3"],["Path","8 → 10"]],"sync":{"type":"queue","items":[8,3,10,1,6,14,4,7],"label":"Keys to insert","act":[5],"done":[0,1,2,3,4]},"link":[],"act":[10]},
  {"fig":{"tree":{"v":8,"l":{"v":3,"l":{"v":1},"r":{"v":6}},"r":{"v":10,"r":{"v":14}}}},"text":"That spot is empty, so **14** becomes the right child of 10.","metrics":[["Current operation","Attach 14"],["Nodes / height","6 / 3"],["Path","8 → 10 → 14"]],"sync":{"type":"queue","items":[8,3,10,1,6,14,4,7],"label":"Keys to insert","act":[5],"done":[0,1,2,3,4]},"link":[[10,14]],"act":[14]},
  {"fig":{"tree":{"v":8,"l":{"v":3,"l":{"v":1},"r":{"v":6}},"r":{"v":10,"r":{"v":14}}}},"text":"4 is smaller, go **left** from 8.","metrics":[["Current operation","Compare 4 with 8"],["Nodes / height","6 / 3"],["Path","8"]],"sync":{"type":"queue","items":[8,3,10,1,6,14,4,7],"label":"Keys to insert","act":[6],"done":[0,1,2,3,4,5]},"link":[],"act":[8]},
  {"fig":{"tree":{"v":8,"l":{"v":3,"l":{"v":1},"r":{"v":6}},"r":{"v":10,"r":{"v":14}}}},"text":"4 is larger, go **right** from 3.","metrics":[["Current operation","Compare 4 with 3"],["Nodes / height","6 / 3"],["Path","8 → 3"]],"sync":{"type":"queue","items":[8,3,10,1,6,14,4,7],"label":"Keys to insert","act":[6],"done":[0,1,2,3,4,5]},"link":[],"act":[3]},
  {"fig":{"tree":{"v":8,"l":{"v":3,"l":{"v":1},"r":{"v":6}},"r":{"v":10,"r":{"v":14}}}},"text":"4 is smaller, go **left** from 6.","metrics":[["Current operation","Compare 4 with 6"],["Nodes / height","6 / 3"],["Path","8 → 3 → 6"]],"sync":{"type":"queue","items":[8,3,10,1,6,14,4,7],"label":"Keys to insert","act":[6],"done":[0,1,2,3,4,5]},"link":[],"act":[6]},
  {"fig":{"tree":{"v":8,"l":{"v":3,"l":{"v":1},"r":{"v":6,"l":{"v":4}}},"r":{"v":10,"r":{"v":14}}}},"text":"That spot is empty, so **4** becomes the left child of 6.","metrics":[["Current operation","Attach 4"],["Nodes / height","7 / 4"],["Path","8 → 3 → 6 → 4"]],"sync":{"type":"queue","items":[8,3,10,1,6,14,4,7],"label":"Keys to insert","act":[6],"done":[0,1,2,3,4,5]},"link":[[6,4]],"act":[4]},
  {"fig":{"tree":{"v":8,"l":{"v":3,"l":{"v":1},"r":{"v":6,"l":{"v":4}}},"r":{"v":10,"r":{"v":14}}}},"text":"7 is smaller, go **left** from 8.","metrics":[["Current operation","Compare 7 with 8"],["Nodes / height","7 / 4"],["Path","8"]],"sync":{"type":"queue","items":[8,3,10,1,6,14,4,7],"label":"Keys to insert","act":[7],"done":[0,1,2,3,4,5,6]},"link":[],"act":[8]},
  {"fig":{"tree":{"v":8,"l":{"v":3,"l":{"v":1},"r":{"v":6,"l":{"v":4}}},"r":{"v":10,"r":{"v":14}}}},"text":"7 is larger, go **right** from 3.","metrics":[["Current operation","Compare 7 with 3"],["Nodes / height","7 / 4"],["Path","8 → 3"]],"sync":{"type":"queue","items":[8,3,10,1,6,14,4,7],"label":"Keys to insert","act":[7],"done":[0,1,2,3,4,5,6]},"link":[],"act":[3]},
  {"fig":{"tree":{"v":8,"l":{"v":3,"l":{"v":1},"r":{"v":6,"l":{"v":4}}},"r":{"v":10,"r":{"v":14}}}},"text":"7 is larger, go **right** from 6.","metrics":[["Current operation","Compare 7 with 6"],["Nodes / height","7 / 4"],["Path","8 → 3 → 6"]],"sync":{"type":"queue","items":[8,3,10,1,6,14,4,7],"label":"Keys to insert","act":[7],"done":[0,1,2,3,4,5,6]},"link":[],"act":[6]},
  {"fig":{"tree":{"v":8,"l":{"v":3,"l":{"v":1},"r":{"v":6,"l":{"v":4},"r":{"v":7}}},"r":{"v":10,"r":{"v":14}}}},"text":"That spot is empty, so **7** becomes the right child of 6.","metrics":[["Current operation","Attach 7"],["Nodes / height","8 / 4"],["Path","8 → 3 → 6 → 7"]],"sync":{"type":"queue","items":[8,3,10,1,6,14,4,7],"label":"Keys to insert","act":[7],"done":[0,1,2,3,4,5,6]},"link":[[6,7]],"act":[7]},
  {"fig":{"tree":{"v":8,"l":{"v":3,"l":{"v":1},"r":{"v":6,"l":{"v":4},"r":{"v":7}}},"r":{"v":10,"r":{"v":14}}}},"text":"All keys are in. An in-order walk would read `1 3 4 6 7 8 10 14`, in increasing order.","metrics":[["Current operation","Done"],["Nodes / height","8 / 4"],["Path","root"]],"sync":{"type":"queue","items":[8,3,10,1,6,14,4,7],"label":"Keys to insert","done":[0,1,2,3,4,5,6,7]},"link":[],"done":[1,3,4,6,7,8,10,14]}
 ]}]],
 ["bst", "after", "co", "The **shape** of a BST", [{"t":"p","md":"**Delete a node with two children.** Replace its key with its **inorder predecessor** (the largest key in its left subtree), then delete that predecessor, which has at most one child."},
 {"t":"frames","title":"Delete 8, a node with two children","algo":{"name":"bst_delete","keys":[8,3,10,1,6,14,4,7,5],"target":8},"frames":[
  {"fig":{"tree":{"v":8,"l":{"v":3,"l":{"v":1},"r":{"v":6,"l":{"v":4,"r":{"v":5}},"r":{"v":7}}},"r":{"v":10,"r":{"v":14}}}},"text":"Delete **8**. First find it, as in a search.","metrics":[["Current operation","Start"],["Nodes / height","9 / 5"],["Target","8"]],"sync":{"type":"arr","items":[1,3,4,5,6,7,8,10,14],"label":"In-order (must stay sorted)"}},
  {"fig":{"tree":{"v":8,"l":{"v":3,"l":{"v":1},"r":{"v":6,"l":{"v":4,"r":{"v":5}},"r":{"v":7}}},"r":{"v":10,"r":{"v":14}}}},"text":"**8** has two children (3 and 10), so we cannot just cut it out.","metrics":[["Current operation","Found 8"],["Nodes / height","9 / 5"],["Children","2"]],"sync":{"type":"arr","items":[1,3,4,5,6,7,8,10,14],"label":"In-order (must stay sorted)","act":[6]},"act":[8]},
  {"fig":{"tree":{"v":8,"l":{"v":3,"l":{"v":1},"r":{"v":6,"l":{"v":4,"r":{"v":5}},"r":{"v":7}}},"r":{"v":10,"r":{"v":14}}}},"text":"Step into the left subtree, at 3.","metrics":[["Current operation","Find predecessor"],["Nodes / height","9 / 5"],["Predecessor","searching"]],"sync":{"type":"arr","items":[1,3,4,5,6,7,8,10,14],"label":"In-order (must stay sorted)","act":[1,6]},"act":[8,3],"link":[[8,3]]},
  {"fig":{"tree":{"v":8,"l":{"v":3,"l":{"v":1},"r":{"v":6,"l":{"v":4,"r":{"v":5}},"r":{"v":7}}},"r":{"v":10,"r":{"v":14}}}},"text":"Keep going **right**: 6.","metrics":[["Current operation","Find predecessor"],["Nodes / height","9 / 5"],["Predecessor","searching"]],"sync":{"type":"arr","items":[1,3,4,5,6,7,8,10,14],"label":"In-order (must stay sorted)","act":[4,6]},"act":[8,6],"link":[[8,6]]},
  {"fig":{"tree":{"v":8,"l":{"v":3,"l":{"v":1},"r":{"v":6,"l":{"v":4,"r":{"v":5}},"r":{"v":7}}},"r":{"v":10,"r":{"v":14}}}},"text":"Keep going **right**: 7. It has no right child, so **7** is the largest key below 8.","metrics":[["Current operation","Find predecessor"],["Nodes / height","9 / 5"],["Predecessor","7"]],"sync":{"type":"arr","items":[1,3,4,5,6,7,8,10,14],"label":"In-order (must stay sorted)","act":[5,6]},"act":[8,7],"link":[[8,7]]},
  {"fig":{"tree":{"v":8,"l":{"v":3,"l":{"v":1},"r":{"v":6,"l":{"v":4,"r":{"v":5}}}},"r":{"v":10,"r":{"v":14}}}},"text":"The old 7 node has at most one child, so removing it is easy.","metrics":[["Current operation","Remove old 7"],["Nodes / height","8 / 5"],["Copy next","7 → 8"]],"sync":{"type":"arr","items":[1,3,4,5,6,8,10,14],"label":"In-order (must stay sorted)","act":[5]},"act":[8]},
  {"fig":{"tree":{"v":7,"l":{"v":3,"l":{"v":1},"r":{"v":6,"l":{"v":4,"r":{"v":5}}}},"r":{"v":10,"r":{"v":14}}}},"text":"Write **7** where 8 was. Everything left of it is smaller and everything right is larger, so the BST rule holds.","metrics":[["Current operation","Copy 7 into node"],["Nodes / height","8 / 5"],["Result","valid BST"]],"sync":{"type":"arr","items":[1,3,4,5,6,7,10,14],"label":"In-order (must stay sorted)","act":[5]},"act":[7]},
  {"fig":{"tree":{"v":7,"l":{"v":3,"l":{"v":1},"r":{"v":6,"l":{"v":4,"r":{"v":5}}}},"r":{"v":10,"r":{"v":14}}}},"text":"8 is gone and the in-order list is still sorted. (Using the smallest key of the right subtree, the successor, is equally valid.)","metrics":[["Current operation","Done"],["Nodes / height","8 / 5"],["Result","valid BST"]],"sync":{"type":"arr","items":[1,3,4,5,6,7,10,14],"label":"In-order (must stay sorted)"},"done":[1,3,4,5,6,7,10,14]}
 ]}]],
 ["trav", "after", "back", "Before opening", [{"t":"frames","title":"In-order walk with its stack","algo":{"name":"inorder","keys":[8,4,12,2,6,10,14]},"frames":[
  {"fig":{"tree":{"v":8,"l":{"v":4,"l":{"v":2},"r":{"v":6}},"r":{"v":12,"l":{"v":10},"r":{"v":14}}}},"text":"In-order means **left, node, right**. The stack remembers the nodes we still owe a visit.","metrics":[["Current operation","Start"],["Stack size","0"],["Printed","0 of 7"]],"sync":[{"type":"stack","items":[],"label":"Call stack (top last)"},{"type":"queue","items":[],"label":"Output so far"}]},
  {"fig":{"tree":{"v":8,"l":{"v":4,"l":{"v":2},"r":{"v":6}},"r":{"v":12,"l":{"v":10},"r":{"v":14}}}},"text":"Before printing 8 we must finish its left subtree, so **push** it and go left.","metrics":[["Current operation","Push 8"],["Stack size","1"],["Printed","0 of 7"]],"sync":[{"type":"stack","items":[8],"label":"Call stack (top last)","act":[0]},{"type":"queue","items":[],"label":"Output so far"}],"act":[8]},
  {"fig":{"tree":{"v":8,"l":{"v":4,"l":{"v":2},"r":{"v":6}},"r":{"v":12,"l":{"v":10},"r":{"v":14}}}},"text":"Before printing 4 we must finish its left subtree, so **push** it and go left.","metrics":[["Current operation","Push 4"],["Stack size","2"],["Printed","0 of 7"]],"sync":[{"type":"stack","items":[8,4],"label":"Call stack (top last)","act":[1]},{"type":"queue","items":[],"label":"Output so far"}],"act":[4]},
  {"fig":{"tree":{"v":8,"l":{"v":4,"l":{"v":2},"r":{"v":6}},"r":{"v":12,"l":{"v":10},"r":{"v":14}}}},"text":"Before printing 2 we must finish its left subtree, so **push** it and go left.","metrics":[["Current operation","Push 2"],["Stack size","3"],["Printed","0 of 7"]],"sync":[{"type":"stack","items":[8,4,2],"label":"Call stack (top last)","act":[2]},{"type":"queue","items":[],"label":"Output so far"}],"act":[2]},
  {"fig":{"tree":{"v":8,"l":{"v":4,"l":{"v":2},"r":{"v":6}},"r":{"v":12,"l":{"v":10},"r":{"v":14}}}},"text":"Nothing is left on the left side of **2**: pop it and print it.","metrics":[["Current operation","Pop and print 2"],["Stack size","2"],["Printed","1 of 7"]],"sync":[{"type":"stack","items":[8,4],"label":"Call stack (top last)","act":[1]},{"type":"queue","items":[2],"label":"Output so far"}],"act":[2]},
  {"fig":{"tree":{"v":8,"l":{"v":4,"l":{"v":2},"r":{"v":6}},"r":{"v":12,"l":{"v":10},"r":{"v":14}}}},"text":"Nothing is left on the left side of **4**: pop it and print it. Then go to its right child 6.","metrics":[["Current operation","Pop and print 4"],["Stack size","1"],["Printed","2 of 7"]],"sync":[{"type":"stack","items":[8],"label":"Call stack (top last)","act":[0]},{"type":"queue","items":[2,4],"label":"Output so far"}],"act":[4],"done":[2]},
  {"fig":{"tree":{"v":8,"l":{"v":4,"l":{"v":2},"r":{"v":6}},"r":{"v":12,"l":{"v":10},"r":{"v":14}}}},"text":"Before printing 6 we must finish its left subtree, so **push** it and go left.","metrics":[["Current operation","Push 6"],["Stack size","2"],["Printed","2 of 7"]],"sync":[{"type":"stack","items":[8,6],"label":"Call stack (top last)","act":[1]},{"type":"queue","items":[2,4],"label":"Output so far"}],"act":[6],"done":[2,4]},
  {"fig":{"tree":{"v":8,"l":{"v":4,"l":{"v":2},"r":{"v":6}},"r":{"v":12,"l":{"v":10},"r":{"v":14}}}},"text":"Nothing is left on the left side of **6**: pop it and print it.","metrics":[["Current operation","Pop and print 6"],["Stack size","1"],["Printed","3 of 7"]],"sync":[{"type":"stack","items":[8],"label":"Call stack (top last)","act":[0]},{"type":"queue","items":[2,4,6],"label":"Output so far"}],"act":[6],"done":[2,4]},
  {"fig":{"tree":{"v":8,"l":{"v":4,"l":{"v":2},"r":{"v":6}},"r":{"v":12,"l":{"v":10},"r":{"v":14}}}},"text":"Nothing is left on the left side of **8**: pop it and print it. Then go to its right child 12.","metrics":[["Current operation","Pop and print 8"],["Stack size","0"],["Printed","4 of 7"]],"sync":[{"type":"stack","items":[],"label":"Call stack (top last)"},{"type":"queue","items":[2,4,6,8],"label":"Output so far"}],"act":[8],"done":[2,4,6]},
  {"fig":{"tree":{"v":8,"l":{"v":4,"l":{"v":2},"r":{"v":6}},"r":{"v":12,"l":{"v":10},"r":{"v":14}}}},"text":"Before printing 12 we must finish its left subtree, so **push** it and go left.","metrics":[["Current operation","Push 12"],["Stack size","1"],["Printed","4 of 7"]],"sync":[{"type":"stack","items":[12],"label":"Call stack (top last)","act":[0]},{"type":"queue","items":[2,4,6,8],"label":"Output so far"}],"act":[12],"done":[2,4,6,8]},
  {"fig":{"tree":{"v":8,"l":{"v":4,"l":{"v":2},"r":{"v":6}},"r":{"v":12,"l":{"v":10},"r":{"v":14}}}},"text":"Before printing 10 we must finish its left subtree, so **push** it and go left.","metrics":[["Current operation","Push 10"],["Stack size","2"],["Printed","4 of 7"]],"sync":[{"type":"stack","items":[12,10],"label":"Call stack (top last)","act":[1]},{"type":"queue","items":[2,4,6,8],"label":"Output so far"}],"act":[10],"done":[2,4,6,8]},
  {"fig":{"tree":{"v":8,"l":{"v":4,"l":{"v":2},"r":{"v":6}},"r":{"v":12,"l":{"v":10},"r":{"v":14}}}},"text":"Nothing is left on the left side of **10**: pop it and print it.","metrics":[["Current operation","Pop and print 10"],["Stack size","1"],["Printed","5 of 7"]],"sync":[{"type":"stack","items":[12],"label":"Call stack (top last)","act":[0]},{"type":"queue","items":[2,4,6,8,10],"label":"Output so far"}],"act":[10],"done":[2,4,6,8]},
  {"fig":{"tree":{"v":8,"l":{"v":4,"l":{"v":2},"r":{"v":6}},"r":{"v":12,"l":{"v":10},"r":{"v":14}}}},"text":"Nothing is left on the left side of **12**: pop it and print it. Then go to its right child 14.","metrics":[["Current operation","Pop and print 12"],["Stack size","0"],["Printed","6 of 7"]],"sync":[{"type":"stack","items":[],"label":"Call stack (top last)"},{"type":"queue","items":[2,4,6,8,10,12],"label":"Output so far"}],"act":[12],"done":[2,4,6,8,10]},
  {"fig":{"tree":{"v":8,"l":{"v":4,"l":{"v":2},"r":{"v":6}},"r":{"v":12,"l":{"v":10},"r":{"v":14}}}},"text":"Before printing 14 we must finish its left subtree, so **push** it and go left.","metrics":[["Current operation","Push 14"],["Stack size","1"],["Printed","6 of 7"]],"sync":[{"type":"stack","items":[14],"label":"Call stack (top last)","act":[0]},{"type":"queue","items":[2,4,6,8,10,12],"label":"Output so far"}],"act":[14],"done":[2,4,6,8,10,12]},
  {"fig":{"tree":{"v":8,"l":{"v":4,"l":{"v":2},"r":{"v":6}},"r":{"v":12,"l":{"v":10},"r":{"v":14}}}},"text":"Nothing is left on the left side of **14**: pop it and print it.","metrics":[["Current operation","Pop and print 14"],["Stack size","0"],["Printed","7 of 7"]],"sync":[{"type":"stack","items":[],"label":"Call stack (top last)"},{"type":"queue","items":[2,4,6,8,10,12,14],"label":"Output so far"}],"act":[14],"done":[2,4,6,8,10,12]},
  {"fig":{"tree":{"v":8,"l":{"v":4,"l":{"v":2},"r":{"v":6}},"r":{"v":12,"l":{"v":10},"r":{"v":14}}}},"text":"The stack is empty. Output `2 4 6 8 10 12 14` is in increasing order because this is a BST.","metrics":[["Current operation","Done"],["Stack size","0"],["Printed","7 of 7"]],"sync":[{"type":"stack","items":[],"label":"Call stack (top last)"},{"type":"queue","items":[2,4,6,8,10,12,14],"label":"Output so far"}],"done":[2,4,6,8,10,12,14]}
 ]},
 {"t":"p","md":"**Level-order** (row by row) is the common walk that uses a queue instead of recursion."},
 {"t":"frames","title":"Level-order walk with its queue","algo":{"name":"levelorder","keys":[8,4,12,2,6,10,14]},"frames":[
  {"fig":{"tree":{"v":8,"l":{"v":4,"l":{"v":2},"r":{"v":6}},"r":{"v":12,"l":{"v":10},"r":{"v":14}}}},"text":"Level-order visits the tree row by row. A **queue** keeps the nodes in the order we found them.","metrics":[["Current operation","Start"],["Queue size","1"],["Printed","0 of 7"]],"sync":[{"type":"queue","items":[8]},{"type":"queue","items":[],"label":"Output so far"}],"act":[8]},
  {"fig":{"tree":{"v":8,"l":{"v":4,"l":{"v":2},"r":{"v":6}},"r":{"v":12,"l":{"v":10},"r":{"v":14}}}},"text":"Take **8** from the front and print it. Add its children 4, 12 to the back.","metrics":[["Current operation","Dequeue 8"],["Queue size","2"],["Printed","1 of 7"]],"sync":[{"type":"queue","items":[4,12]},{"type":"queue","items":[8],"label":"Output so far"}],"act":[8]},
  {"fig":{"tree":{"v":8,"l":{"v":4,"l":{"v":2},"r":{"v":6}},"r":{"v":12,"l":{"v":10},"r":{"v":14}}}},"text":"Take **4** from the front and print it. Add its children 2, 6 to the back.","metrics":[["Current operation","Dequeue 4"],["Queue size","3"],["Printed","2 of 7"]],"sync":[{"type":"queue","items":[12,2,6]},{"type":"queue","items":[8,4],"label":"Output so far"}],"act":[4],"done":[8]},
  {"fig":{"tree":{"v":8,"l":{"v":4,"l":{"v":2},"r":{"v":6}},"r":{"v":12,"l":{"v":10},"r":{"v":14}}}},"text":"Take **12** from the front and print it. Add its children 10, 14 to the back.","metrics":[["Current operation","Dequeue 12"],["Queue size","4"],["Printed","3 of 7"]],"sync":[{"type":"queue","items":[2,6,10,14]},{"type":"queue","items":[8,4,12],"label":"Output so far"}],"act":[12],"done":[8,4]},
  {"fig":{"tree":{"v":8,"l":{"v":4,"l":{"v":2},"r":{"v":6}},"r":{"v":12,"l":{"v":10},"r":{"v":14}}}},"text":"Take **2** from the front and print it. It is a leaf, so nothing joins the queue.","metrics":[["Current operation","Dequeue 2"],["Queue size","3"],["Printed","4 of 7"]],"sync":[{"type":"queue","items":[6,10,14]},{"type":"queue","items":[8,4,12,2],"label":"Output so far"}],"act":[2],"done":[8,4,12]},
  {"fig":{"tree":{"v":8,"l":{"v":4,"l":{"v":2},"r":{"v":6}},"r":{"v":12,"l":{"v":10},"r":{"v":14}}}},"text":"Take **6** from the front and print it. It is a leaf, so nothing joins the queue.","metrics":[["Current operation","Dequeue 6"],["Queue size","2"],["Printed","5 of 7"]],"sync":[{"type":"queue","items":[10,14]},{"type":"queue","items":[8,4,12,2,6],"label":"Output so far"}],"act":[6],"done":[8,4,12,2]},
  {"fig":{"tree":{"v":8,"l":{"v":4,"l":{"v":2},"r":{"v":6}},"r":{"v":12,"l":{"v":10},"r":{"v":14}}}},"text":"Take **10** from the front and print it. It is a leaf, so nothing joins the queue.","metrics":[["Current operation","Dequeue 10"],["Queue size","1"],["Printed","6 of 7"]],"sync":[{"type":"queue","items":[14]},{"type":"queue","items":[8,4,12,2,6,10],"label":"Output so far"}],"act":[10],"done":[8,4,12,2,6]},
  {"fig":{"tree":{"v":8,"l":{"v":4,"l":{"v":2},"r":{"v":6}},"r":{"v":12,"l":{"v":10},"r":{"v":14}}}},"text":"Take **14** from the front and print it. It is a leaf, so nothing joins the queue.","metrics":[["Current operation","Dequeue 14"],["Queue size","0"],["Printed","7 of 7"]],"sync":[{"type":"queue","items":[]},{"type":"queue","items":[8,4,12,2,6,10,14],"label":"Output so far"}],"act":[14],"done":[8,4,12,2,6,10]},
  {"fig":{"tree":{"v":8,"l":{"v":4,"l":{"v":2},"r":{"v":6}},"r":{"v":12,"l":{"v":10},"r":{"v":14}}}},"text":"The queue is empty. Level-order output: `8 4 12 2 6 10 14`.","metrics":[["Current operation","Done"],["Queue size","0"],["Printed","7 of 7"]],"sync":[{"type":"queue","items":[]},{"type":"queue","items":[8,4,12,2,6,10,14],"label":"Output so far"}],"done":[8,4,12,2,6,10,14]}
 ]}]],
 ["avli", "after", "fig", "@7", [{"t":"frames","title":"LL rotation, live: insert 10","algo":{"name":"avl","keys":[10],"start":[40,25,50,15,30]},"frames":[
  {"fig":{"tree":{"v":40,"s":"BF=+1","l":{"v":25,"s":"BF=0","l":{"v":15,"s":"BF=0"},"r":{"v":30,"s":"BF=0"}},"r":{"v":50,"s":"BF=0"}}},"text":"A balanced AVL tree. Under each node, BF = left height − right height. We insert **10**.","metrics":[["Current operation","Start"],["Height","3"],["Largest |BF|","1"]],"sync":{"type":"arr","items":[15,25,30,40,50],"label":"In-order (unchanged by rotations)"}},
  {"fig":{"tree":{"v":40,"s":"BF=+2","l":{"v":25,"s":"BF=+1","l":{"v":15,"s":"BF=+1","l":{"v":10,"s":"BF=0"}},"r":{"v":30,"s":"BF=0"}},"r":{"v":50,"s":"BF=0"}}},"text":"Plain BST insert of **10**. Walking up, node **40** is the lowest one with BF = +2.","metrics":[["Current operation","Insert 10"],["Height","4"],["Largest |BF|","2"]],"sync":{"type":"arr","items":[10,15,25,30,40,50],"label":"In-order (unchanged by rotations)","act":[0]},"act":[10],"bad":[40]},
  {"fig":{"tree":{"v":40,"s":"BF=+2","l":{"v":25,"s":"BF=+1","l":{"v":15,"s":"BF=+1","l":{"v":10,"s":"BF=0"}},"r":{"v":30,"s":"BF=0"}},"r":{"v":50,"s":"BF=0"}}},"text":"From 40 the path goes left twice (**LL**): one **right** rotation at 40.","metrics":[["Current operation","LL case"],["Height","4"],["Largest |BF|","2"]],"sync":{"type":"arr","items":[10,15,25,30,40,50],"label":"In-order (unchanged by rotations)","act":[0]},"act":[25],"bad":[40],"link":[[40,25]]},
  {"fig":{"tree":{"v":25,"s":"BF=0","l":{"v":15,"s":"BF=+1","l":{"v":10,"s":"BF=0"}},"r":{"v":40,"s":"BF=0","l":{"v":30,"s":"BF=0"},"r":{"v":50,"s":"BF=0"}}}},"text":"**25**, the middle key of the three, is on top. All balance factors here are legal again.","metrics":[["Current operation","Rotate right at 40"],["Height","3"],["Largest |BF|","1"]],"sync":{"type":"arr","items":[10,15,25,30,40,50],"label":"In-order (unchanged by rotations)","act":[0]},"act":[25,40],"link":[[25,40]]},
  {"fig":{"tree":{"v":25,"s":"BF=0","l":{"v":15,"s":"BF=+1","l":{"v":10,"s":"BF=0"}},"r":{"v":40,"s":"BF=0","l":{"v":30,"s":"BF=0"},"r":{"v":50,"s":"BF=0"}}}},"text":"Final AVL tree: height **3** for 6 keys, and the in-order list is still sorted.","metrics":[["Current operation","Done"],["Height","3"],["Largest |BF|","1"]],"sync":{"type":"arr","items":[10,15,25,30,40,50],"label":"In-order (unchanged by rotations)"},"done":[10,15,25,30,40,50]}
 ]}]],
 ["avli", "after", "fig", "@9", [{"t":"frames","title":"LR rotation, live: insert 35","algo":{"name":"avl","keys":[35],"start":[60,30,70,20,40]},"frames":[
  {"fig":{"tree":{"v":60,"s":"BF=+1","l":{"v":30,"s":"BF=0","l":{"v":20,"s":"BF=0"},"r":{"v":40,"s":"BF=0"}},"r":{"v":70,"s":"BF=0"}}},"text":"A balanced AVL tree. We insert **35**, which will need **two** rotations.","metrics":[["Current operation","Start"],["Height","3"],["Largest |BF|","1"]],"sync":{"type":"arr","items":[20,30,40,60,70],"label":"In-order (unchanged by rotations)"}},
  {"fig":{"tree":{"v":60,"s":"BF=+2","l":{"v":30,"s":"BF=-1","l":{"v":20,"s":"BF=0"},"r":{"v":40,"s":"BF=+1","l":{"v":35,"s":"BF=0"}}},"r":{"v":70,"s":"BF=0"}}},"text":"Plain BST insert of **35**. Walking up, node **60** is the lowest one with BF = +2.","metrics":[["Current operation","Insert 35"],["Height","4"],["Largest |BF|","2"]],"sync":{"type":"arr","items":[20,30,35,40,60,70],"label":"In-order (unchanged by rotations)","act":[2]},"act":[35],"bad":[60]},
  {"fig":{"tree":{"v":60,"s":"BF=+2","l":{"v":30,"s":"BF=-1","l":{"v":20,"s":"BF=0"},"r":{"v":40,"s":"BF=+1","l":{"v":35,"s":"BF=0"}}},"r":{"v":70,"s":"BF=0"}}},"text":"From 60 the path goes left then right (**LR**). First rotate **left** at the child 30.","metrics":[["Current operation","LR case"],["Height","4"],["Largest |BF|","2"]],"sync":{"type":"arr","items":[20,30,35,40,60,70],"label":"In-order (unchanged by rotations)","act":[2]},"act":[30,40],"bad":[60],"link":[[30,40]]},
  {"fig":{"tree":{"v":60,"s":"BF=+2","l":{"v":40,"s":"BF=+2","l":{"v":30,"s":"BF=0","l":{"v":20,"s":"BF=0"},"r":{"v":35,"s":"BF=0"}}},"r":{"v":70,"s":"BF=0"}}},"text":"40 moved above 30. The path from 60 is now straight (LL).","metrics":[["Current operation","Rotated at 30"],["Height","4"],["Largest |BF|","2"]],"sync":{"type":"arr","items":[20,30,35,40,60,70],"label":"In-order (unchanged by rotations)","act":[2]},"act":[40,30],"bad":[60],"link":[[60,40]]},
  {"fig":{"tree":{"v":40,"s":"BF=0","l":{"v":30,"s":"BF=0","l":{"v":20,"s":"BF=0"},"r":{"v":35,"s":"BF=0"}},"r":{"v":60,"s":"BF=-1","r":{"v":70,"s":"BF=0"}}}},"text":"**40**, the middle key of the three, is on top. All balance factors here are legal again.","metrics":[["Current operation","Rotate right at 60"],["Height","3"],["Largest |BF|","1"]],"sync":{"type":"arr","items":[20,30,35,40,60,70],"label":"In-order (unchanged by rotations)","act":[2]},"act":[40,60],"link":[[40,60]]},
  {"fig":{"tree":{"v":40,"s":"BF=0","l":{"v":30,"s":"BF=0","l":{"v":20,"s":"BF=0"},"r":{"v":35,"s":"BF=0"}},"r":{"v":60,"s":"BF=-1","r":{"v":70,"s":"BF=0"}}}},"text":"Final AVL tree: height **3** for 6 keys, and the in-order list is still sorted.","metrics":[["Current operation","Done"],["Height","3"],["Largest |BF|","1"]],"sync":{"type":"arr","items":[20,30,35,40,60,70],"label":"In-order (unchanged by rotations)"},"done":[20,30,35,40,60,70]}
 ]}]],
 ["avli", "replace", "frames", "AVL insertion of", [{"t":"frames","title":"AVL insertion of 40, 70, 10, 30, 50, 60, 20, 80","algo":{"name":"avl","keys":[40,70,10,30,50,60,20,80],"start":[]},"frames":[
  {"fig":{"tree":{"v":40,"s":"BF=0"}},"text":"Insert **40** as in a BST. Every balance factor stays in −1, 0, +1, so no rotation is needed.","metrics":[["Current operation","Insert 40"],["Height","1"],["Largest |BF|","0"]],"sync":{"type":"arr","items":[40],"label":"In-order (unchanged by rotations)","act":[0]},"act":[40]},
  {"fig":{"tree":{"v":40,"s":"BF=-1","r":{"v":70,"s":"BF=0"}}},"text":"Insert **70** as in a BST. Every balance factor stays in −1, 0, +1, so no rotation is needed.","metrics":[["Current operation","Insert 70"],["Height","2"],["Largest |BF|","1"]],"sync":{"type":"arr","items":[40,70],"label":"In-order (unchanged by rotations)","act":[1]},"act":[70]},
  {"fig":{"tree":{"v":40,"s":"BF=0","l":{"v":10,"s":"BF=0"},"r":{"v":70,"s":"BF=0"}}},"text":"Insert **10** as in a BST. Every balance factor stays in −1, 0, +1, so no rotation is needed.","metrics":[["Current operation","Insert 10"],["Height","2"],["Largest |BF|","0"]],"sync":{"type":"arr","items":[10,40,70],"label":"In-order (unchanged by rotations)","act":[0]},"act":[10]},
  {"fig":{"tree":{"v":40,"s":"BF=+1","l":{"v":10,"s":"BF=-1","r":{"v":30,"s":"BF=0"}},"r":{"v":70,"s":"BF=0"}}},"text":"Insert **30** as in a BST. Every balance factor stays in −1, 0, +1, so no rotation is needed.","metrics":[["Current operation","Insert 30"],["Height","3"],["Largest |BF|","1"]],"sync":{"type":"arr","items":[10,30,40,70],"label":"In-order (unchanged by rotations)","act":[1]},"act":[30]},
  {"fig":{"tree":{"v":40,"s":"BF=0","l":{"v":10,"s":"BF=-1","r":{"v":30,"s":"BF=0"}},"r":{"v":70,"s":"BF=+1","l":{"v":50,"s":"BF=0"}}}},"text":"Insert **50** as in a BST. Every balance factor stays in −1, 0, +1, so no rotation is needed.","metrics":[["Current operation","Insert 50"],["Height","3"],["Largest |BF|","1"]],"sync":{"type":"arr","items":[10,30,40,50,70],"label":"In-order (unchanged by rotations)","act":[3]},"act":[50]},
  {"fig":{"tree":{"v":40,"s":"BF=-1","l":{"v":10,"s":"BF=-1","r":{"v":30,"s":"BF=0"}},"r":{"v":70,"s":"BF=+2","l":{"v":50,"s":"BF=-1","r":{"v":60,"s":"BF=0"}}}}},"text":"Plain BST insert of **60**. Walking up, node **70** is the lowest one with BF = +2.","metrics":[["Current operation","Insert 60"],["Height","4"],["Largest |BF|","2"]],"sync":{"type":"arr","items":[10,30,40,50,60,70],"label":"In-order (unchanged by rotations)","act":[4]},"act":[60],"bad":[70]},
  {"fig":{"tree":{"v":40,"s":"BF=-1","l":{"v":10,"s":"BF=-1","r":{"v":30,"s":"BF=0"}},"r":{"v":70,"s":"BF=+2","l":{"v":50,"s":"BF=-1","r":{"v":60,"s":"BF=0"}}}}},"text":"From 70 the path goes left then right (**LR**). First rotate **left** at the child 50.","metrics":[["Current operation","LR case"],["Height","4"],["Largest |BF|","2"]],"sync":{"type":"arr","items":[10,30,40,50,60,70],"label":"In-order (unchanged by rotations)","act":[4]},"act":[50,60],"bad":[70],"link":[[50,60]]},
  {"fig":{"tree":{"v":40,"s":"BF=-1","l":{"v":10,"s":"BF=-1","r":{"v":30,"s":"BF=0"}},"r":{"v":70,"s":"BF=+2","l":{"v":60,"s":"BF=+1","l":{"v":50,"s":"BF=0"}}}}},"text":"60 moved above 50. The path from 70 is now straight (LL).","metrics":[["Current operation","Rotated at 50"],["Height","4"],["Largest |BF|","2"]],"sync":{"type":"arr","items":[10,30,40,50,60,70],"label":"In-order (unchanged by rotations)","act":[4]},"act":[60,50],"bad":[70],"link":[[70,60]]},
  {"fig":{"tree":{"v":40,"s":"BF=0","l":{"v":10,"s":"BF=-1","r":{"v":30,"s":"BF=0"}},"r":{"v":60,"s":"BF=0","l":{"v":50,"s":"BF=0"},"r":{"v":70,"s":"BF=0"}}}},"text":"**60**, the middle key of the three, is on top. All balance factors here are legal again.","metrics":[["Current operation","Rotate right at 70"],["Height","3"],["Largest |BF|","1"]],"sync":{"type":"arr","items":[10,30,40,50,60,70],"label":"In-order (unchanged by rotations)","act":[4]},"act":[60,70],"link":[[60,70]]},
  {"fig":{"tree":{"v":40,"s":"BF=+1","l":{"v":10,"s":"BF=-2","r":{"v":30,"s":"BF=+1","l":{"v":20,"s":"BF=0"}}},"r":{"v":60,"s":"BF=0","l":{"v":50,"s":"BF=0"},"r":{"v":70,"s":"BF=0"}}}},"text":"Plain BST insert of **20**. Walking up, node **10** is the lowest one with BF = -2.","metrics":[["Current operation","Insert 20"],["Height","4"],["Largest |BF|","2"]],"sync":{"type":"arr","items":[10,20,30,40,50,60,70],"label":"In-order (unchanged by rotations)","act":[1]},"act":[20],"bad":[10]},
  {"fig":{"tree":{"v":40,"s":"BF=+1","l":{"v":10,"s":"BF=-2","r":{"v":30,"s":"BF=+1","l":{"v":20,"s":"BF=0"}}},"r":{"v":60,"s":"BF=0","l":{"v":50,"s":"BF=0"},"r":{"v":70,"s":"BF=0"}}}},"text":"From 10 the path goes right then left (**RL**). First rotate **right** at the child 30.","metrics":[["Current operation","RL case"],["Height","4"],["Largest |BF|","2"]],"sync":{"type":"arr","items":[10,20,30,40,50,60,70],"label":"In-order (unchanged by rotations)","act":[1]},"act":[30,20],"bad":[10],"link":[[30,20]]},
  {"fig":{"tree":{"v":40,"s":"BF=+1","l":{"v":10,"s":"BF=-2","r":{"v":20,"s":"BF=-1","r":{"v":30,"s":"BF=0"}}},"r":{"v":60,"s":"BF=0","l":{"v":50,"s":"BF=0"},"r":{"v":70,"s":"BF=0"}}}},"text":"20 moved above 30. The path from 10 is now straight (RR).","metrics":[["Current operation","Rotated at 30"],["Height","4"],["Largest |BF|","2"]],"sync":{"type":"arr","items":[10,20,30,40,50,60,70],"label":"In-order (unchanged by rotations)","act":[1]},"act":[20,30],"bad":[10],"link":[[10,20]]},
  {"fig":{"tree":{"v":40,"s":"BF=0","l":{"v":20,"s":"BF=0","l":{"v":10,"s":"BF=0"},"r":{"v":30,"s":"BF=0"}},"r":{"v":60,"s":"BF=0","l":{"v":50,"s":"BF=0"},"r":{"v":70,"s":"BF=0"}}}},"text":"**20**, the middle key of the three, is on top. All balance factors here are legal again.","metrics":[["Current operation","Rotate left at 10"],["Height","3"],["Largest |BF|","0"]],"sync":{"type":"arr","items":[10,20,30,40,50,60,70],"label":"In-order (unchanged by rotations)","act":[1]},"act":[20,10],"link":[[20,10]]},
  {"fig":{"tree":{"v":40,"s":"BF=-1","l":{"v":20,"s":"BF=0","l":{"v":10,"s":"BF=0"},"r":{"v":30,"s":"BF=0"}},"r":{"v":60,"s":"BF=-1","l":{"v":50,"s":"BF=0"},"r":{"v":70,"s":"BF=-1","r":{"v":80,"s":"BF=0"}}}}},"text":"Insert **80** as in a BST. Every balance factor stays in −1, 0, +1, so no rotation is needed.","metrics":[["Current operation","Insert 80"],["Height","4"],["Largest |BF|","1"]],"sync":{"type":"arr","items":[10,20,30,40,50,60,70,80],"label":"In-order (unchanged by rotations)","act":[7]},"act":[80]},
  {"fig":{"tree":{"v":40,"s":"BF=-1","l":{"v":20,"s":"BF=0","l":{"v":10,"s":"BF=0"},"r":{"v":30,"s":"BF=0"}},"r":{"v":60,"s":"BF=-1","l":{"v":50,"s":"BF=0"},"r":{"v":70,"s":"BF=-1","r":{"v":80,"s":"BF=0"}}}}},"text":"Final AVL tree: height **4** for 8 keys, and the in-order list is still sorted.","metrics":[["Current operation","Done"],["Height","4"],["Largest |BF|","1"]],"sync":{"type":"arr","items":[10,20,30,40,50,60,70,80],"label":"In-order (unchanged by rotations)"},"done":[10,20,30,40,50,60,70,80]}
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
})("trees", [
 ["props","ex","Height of a complete tree with 1023 nodes",{"t":"ex","level":"exam","title":"Height of a complete tree with 255 nodes","problem":"The height of a complete binary tree containing 255 nodes.","asked":"Height with empty = 0.","idea":"$255=2^{8}-1$ is exactly a full tree.","steps":["A full tree of height $h$ has $2^h-1$ nodes.","$2^{8}-1=255$, so $h=8$.","Check: $\\lceil\\log_2 256\\rceil=8$."],"ans":"8","mistake":"Answering 7 by thinking \"$\\log_2 255\\approx 7.99$, round down\". Always round **up** and use $n+1$."}],
 ["props","ex","Strict tree with 4 leaves",{"t":"ex","level":"exam","title":"Strict tree with 6 leaves","problem":"A BST is strictly binary and has 6 leaves. How many nodes?","asked":"Total nodes.","idea":"Use $N=2L-1$.","steps":["$L=6$.","$N=2\\cdot6-1=11$.","Being a BST adds no extra condition on the shape."],"ans":"11","mistake":"Guessing from the number of leaves alone, such as 12. Use the formula."}],
 ["props","ex","Maximum leaves with 21 nodes",{"t":"ex","level":"exam","title":"Maximum leaves with 27 nodes","problem":"The most leaves a binary tree with 27 nodes can have.","asked":"Largest possible leaf count.","idea":"Leaves are the most when most nodes are leaves, which happens when nearly every internal node has two children.","steps":["If the tree is strictly binary then $N=2L-1$, so $L=(N+1)/2=14$ for $N=27$.","Could another shape give more? Count children. There are $N-1=26$ non-root nodes, and each is a child of some internal node. An internal node has at most 2 children, so $2I\\ge26$, so $I\\ge13$. Then $L=27-I\\le14$."],"ans":"14","mistake":"Using $27/2=13.5\\to13$. For odd $n$ the maximum is $(n+1)/2$."}],
 ["bst","trace","Is 50, 10, 36, 40, 31, 46 a valid path? (Jul 2022 / Aug 2024",{"t":"trace","head":["step","key","move","allowed interval","inside?"],"rows":[["1","60","(root)","$(-\\infty,\\infty)$","yes"],["2","20","left (20<60)","$(-\\infty,60)$","yes"],["3","45","right (45>20)","$(20,60)$","yes"],["4","52","right (52>45)","$(45,60)$","yes"],["5","41","left (41<52)","$(45,52)$","**no**: 41 is below 45"]],"title":"Is 60, 20, 45, 52, 41, 48 a valid path?","stepper":true,"noteLast":false,"foot":"The key 41 breaks the lower bound 45, so this sequence is impossible."}],
 ["bst","co","Shortcut",{"t":"co","kind":"tip","md":"A faster check: every later key must respect **every** earlier turn. After going right of $x$, later keys are bigger than $x$; after going left of $y$, they are smaller than $y$. In 60, 20, 45, 52, 41: you went right of 45, but 41 < 45.","title":"Shortcut"}],
 ["avlb","ex","Maximum height of an AVL tree with 120 nodes",{"t":"ex","level":"exam","title":"Maximum height of an AVL tree with 70 nodes","problem":"An AVL tree contains 70 nodes (empty tree = height 0).","asked":"Largest possible $h$.","idea":"The tallest AVL tree with $n$ nodes is the one that uses the **minimum** nodes per height. Find the largest $h$ with $N(h)\\le n$.","steps":["$N(8)=54\\le70$.","$N(9)=88>70$.","So the largest height is 8."],"ans":"8","mistake":"Using $\\log_2 70\\approx6$. A logarithm estimates the **smallest** height, not the largest."}],
 ["avlb","ex","Maximum height with 15 nodes",{"t":"ex","level":"exam","title":"Maximum height with 30 nodes","problem":"An AVL tree contains 30 nodes (empty tree = height 0).","asked":"Largest $h$.","steps":["$N(6)=20\\le30$ and $N(7)=33>30$.","So $h=6$."],"ans":"6"}],
 ["avlb","ex","Min and max nodes of height 9",{"t":"ex","level":"exam","title":"Min and max nodes of height 8","problem":"An AVL tree of height 8 (empty tree = 0).","asked":"Min and max nodes.","idea":"Min from the table, max from $2^h-1$.","steps":["Minimum $N(8)=54$.","Maximum $2^8-1=255$."],"ans":"Minimum 54, maximum 255"}],
 ["avli","ex","Insert 1 into a small AVL tree",{"t":"ex","level":"exam","title":"Insert 90 into a small AVL tree","problem":"AVL tree with root 40, left child 25, right child 60 (children 50 and 75). Insert 90.","asked":"The resulting tree.","idea":"Find the lowest node with slope 2.","steps":["90 goes right of 75: path 40, 60, 75, then right.","Slopes: 75 has slope 1; 60 has left height 1, right height 2: slope 1; **40** has left height 1, right height 3: slope 2.","The path from 40 is right, right, so it is an **RR** case: rotate left at 40.","60 becomes the root, 40 (with 25 and 50) its left, 75 (with child 90) its right."],"ans":"root 60; left 40 (25, 50); right 75 (child 90)","fig":{"tree":{"v":60,"l":{"v":40,"l":{"v":25,"s":"bf=0"},"r":{"v":50,"s":"bf=0"},"s":"bf=0"},"r":{"v":75,"r":{"v":90,"s":"bf=0"},"s":"bf=-1"},"s":"bf=0"}}}]
]);
