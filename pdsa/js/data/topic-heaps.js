PDSA.topics["heaps"]={"id":"heaps","name":"Heaps and Priority Queues","tagline":"A tree in an array that always hands you the smallest (or largest) item.","accent":"#c9811a","story":"Picture an emergency room. Patients arrive in any order, but the doctor always wants the most urgent one next. Sorting the whole waiting list every time is slow. A **heap** keeps just enough order: the most urgent patient is always at the top, and when someone arrives or leaves, only one short path of the tree needs fixing. It is stored in a plain array with simple index arithmetic. Later topics (Huffman, Dijkstra, Prim) all use a min-heap to pick the next cheapest item.","mindmap":{"center":"Heaps","branches":[{"t":"Shape","kids":["complete tree","array","0-indexed"]},{"t":"Order","kids":["min-heap","max-heap","not sorted"]},{"t":"Operations","kids":["insert: sift-up","delete: sift-down","$O(\\log n)$"]},{"t":"Facts","kids":["opposite extreme at a leaf","second extreme at root child","leaves from $n/2$"]},{"t":"Heap sort","kids":["build $O(n)$","$n\\log n$ always","in place"]}]},"connect":[["Complete tree","Array layout","no gaps"],["Insert","Sift-up","repair"],["Delete","Sift-down","repair"],["Build-heap","Heap sort","then drain"]],"roadmap":[["Position map","map"],["What a heap is: shape, rule and the array","struct"],["Insertion: put it at the end, then sift up","ins"],["Deleting the root: move the last up, then sift down","del"],["Where can the largest, smallest or k-th element be?","prop"],["Building a heap and heap sort","sort"],["One-page comparison","hub"]],"prereqs":[],"sections":[{"id":"map","title":"Where this topic sits and a self-check","studying":"How Heaps builds on Trees and powers Greedy and Graphs.","why":"Huffman, Dijkstra and Prim all say \"take the smallest next\": that is exactly a min-heap.","plain":"A heap is a tree stored in an array that hands you the smallest item instantly.","blocks":[{"t":"fig","svg":"<svg viewBox=\"0 0 500 270\" role=\"img\" aria-label=\"order\" style=\"max-width:500px\"><defs><marker id=\"fa\" viewBox=\"0 0 10 10\" refX=\"9\" refY=\"5\" markerWidth=\"8\" markerHeight=\"8\" orient=\"auto\"><path d=\"M0 0L10 5L0 10z\" fill=\"#667088\"/></marker></defs><line x1=\"130.0\" y1=\"130.0\" x2=\"162.0\" y2=\"130.0\" stroke=\"#667088\" stroke-width=\"1.8\" marker-end=\"url(#fa)\"/><text x=\"146.0\" y=\"125.0\" text-anchor=\"middle\" font-size=\"10.5\" fill=\"var(--mute)\" font-style=\"italic\">tree shape</text><line x1=\"305.0\" y1=\"130.0\" x2=\"337.0\" y2=\"130.0\" stroke=\"#667088\" stroke-width=\"1.8\" marker-end=\"url(#fa)\"/><text x=\"321.0\" y=\"125.0\" text-anchor=\"middle\" font-size=\"10.5\" fill=\"var(--mute)\" font-style=\"italic\">min-heap</text><line x1=\"235.0\" y1=\"160.0\" x2=\"235.0\" y2=\"197.0\" stroke=\"#667088\" stroke-width=\"1.8\" marker-end=\"url(#fa)\"/><text x=\"235.0\" y=\"173.5\" text-anchor=\"middle\" font-size=\"10.5\" fill=\"var(--mute)\" font-style=\"italic\">priority queue</text><rect x=\"10\" y=\"100\" width=\"120\" height=\"60\" rx=\"9\" fill=\"color-mix(in srgb,#667088 12%,var(--card))\" stroke=\"#667088\" stroke-width=\"2\"/><text x=\"70.0\" y=\"127.0\" text-anchor=\"middle\" font-size=\"12\" font-weight=\"700\" fill=\"var(--ink)\">2. Trees</text><text x=\"70.0\" y=\"141.0\" text-anchor=\"middle\" font-size=\"10.5\" font-weight=\"400\" fill=\"var(--ink)\">complete trees</text><rect x=\"165\" y=\"100\" width=\"140\" height=\"60\" rx=\"9\" fill=\"color-mix(in srgb,#c9811a 12%,var(--card))\" stroke=\"#c9811a\" stroke-width=\"2\"/><text x=\"235.0\" y=\"120.0\" text-anchor=\"middle\" font-size=\"12\" font-weight=\"700\" fill=\"var(--ink)\">3. Heaps</text><text x=\"235.0\" y=\"134.0\" text-anchor=\"middle\" font-size=\"10.5\" font-weight=\"400\" fill=\"var(--ink)\">YOU ARE HERE</text><text x=\"235.0\" y=\"148.0\" text-anchor=\"middle\" font-size=\"10.5\" font-weight=\"400\" fill=\"var(--ink)\">priority queue</text><rect x=\"340\" y=\"100\" width=\"120\" height=\"60\" rx=\"9\" fill=\"color-mix(in srgb,#b04a8f 12%,var(--card))\" stroke=\"#b04a8f\" stroke-width=\"2\"/><text x=\"400.0\" y=\"127.0\" text-anchor=\"middle\" font-size=\"12\" font-weight=\"700\" fill=\"var(--ink)\">4. Greedy</text><text x=\"400.0\" y=\"141.0\" text-anchor=\"middle\" font-size=\"10.5\" font-weight=\"400\" fill=\"var(--ink)\">Huffman needs a min-heap</text><rect x=\"165\" y=\"200\" width=\"140\" height=\"50\" rx=\"9\" fill=\"color-mix(in srgb,#d0463b 12%,var(--card))\" stroke=\"#d0463b\" stroke-width=\"2\"/><text x=\"235.0\" y=\"222.0\" text-anchor=\"middle\" font-size=\"12\" font-weight=\"700\" fill=\"var(--ink)\">5. Graphs</text><text x=\"235.0\" y=\"236.0\" text-anchor=\"middle\" font-size=\"10.5\" font-weight=\"400\" fill=\"var(--ink)\">Dijkstra, Prim</text></svg>","caption":"Learning order. Orange is this topic."},{"t":"table","head":["You need from before","Used here for"],"rows":[["height of a complete tree $\\lfloor\\log_2n\\rfloor+1$ (Trees)","cost of sift-up and sift-down"],["levels and $2^h-1$ (Trees)","min and max heap size"],["sums and logs (Divide and Conquer)","why build-heap is $O(n)$"]]},{"t":"co","kind":"tip","md":"Marks: 19 PYQs, 59 of 500 marks (12 percent): min-heap 9, max-heap 6, structure and heap sort 4. [ADDED] About 60 minutes for a first read.","title":"Marks"},{"t":"fig","bar":{"labels":["Min-heap","Max-heap","Structure + sort"],"values":[9,6,4],"title":"PYQs per idea (19 total)","xlabel":"idea","hl":[0]},"caption":"PYQs per idea."},{"t":"co","kind":"def","md":"Self-check: parent of index 7 in a 0-indexed tree? ($3$). Height of a tree with 15 nodes? ($4$). Which is bigger, $\\log_2 8$ or $\\log_2 5$?","title":"Self-check"}],"remember":["A heap hands over the extreme in $O(1)$ and repairs in $O(\\log n)$."],"quiz":[{"id":"hp-q15","concept":"Self-check","type":"SA","stem":"Parent of index 7 (0-indexed)?","num":{"ans":3,"tol":0},"diff":"easy","explain":"$\\lfloor6/2\\rfloor=3$.","sec":"map"},{"id":"hp-q16","concept":"Self-check","type":"SA","stem":"Levels in a complete tree with 15 nodes?","num":{"ans":4,"tol":0},"diff":"easy","explain":"$\\lfloor\\log_2 15\\rfloor+1=4$.","sec":"map"}]},{"id":"struct","title":"What a heap is: shape, rule and the array","studying":"A binary heap: a complete binary tree stored in an array, with an ordering rule between a parent and its children.","why":"19 PYQs (59 marks) ask you to run heap operations by hand or to reason about where elements can be. All of them start from the shape and the index formulas.","plain":"A heap is a tree that is always filled left to right, and where every parent beats its children. It is not sorted.","blocks":[{"t":"p","md":"A **priority queue** is a container where you always want the smallest (or largest) item next: a hospital queue where the most urgent patient is served first. A **binary heap** is the standard way to build one. It answers \"what is the minimum?\" instantly and supports insert and remove-minimum in $O(\\log n)$ time."},{"t":"co","kind":"def","md":"**Two rules define a binary heap.**\n\n**Shape rule (complete tree):** every level is full except possibly the last, and the last level is filled from the left with no gaps.\n\n**Order rule:** in a **min-heap** every parent is $\\le$ its children. In a **max-heap** every parent is $\\ge$ its children.","title":"Definition"},{"t":"co","kind":"notice","md":"The order rule only links a parent with its **own** children. Siblings and cousins have no order between them. So a heap is **not** a sorted list and **not** a BST. This is the source of many exam traps.","title":"Not sorted"},{"t":"p","md":"**Why store it in an array?** Because of the shape rule there are no gaps, so the tree can be laid out level by level in a plain list. With 0-based indices the family relations are pure arithmetic:"},{"t":"co","kind":"formula","md":"For the node at index $i$ (0-indexed):\n\nparent $=\\lfloor (i-1)/2\\rfloor$   left child $=2i+1$   right child $=2i+2$\n\nA child exists only if its index is less than $n$.","title":"Index formulas"},{"t":"fig","heap":[2,5,10,15,7,20,25,18,19],"caption":"The min-heap `[2, 5, 10, 15, 7, 20, 25, 18, 19]` as a tree and as an array. Index 4 holds 7; its parent is index $\\lfloor 3/2\\rfloor=1$ (value 5)."},{"t":"fig","arr":[2,5,10,15,7,20,25,18,19],"opt":{"hl":[1,4]}},{"t":"trace","head":["index $i$","value","parent $\\lfloor(i-1)/2\\rfloor$","left $2i+1$","right $2i+2$"],"rows":[["0","2","-","1","2"],["1","5","0","3","4"],["2","10","0","5","6"],["3","15","1","7","8"],["4","7","1","-","-"],["5","20","2","-","-"],["6","25","2","-","-"],["7","18","3","-","-"],["8","19","3","-","-"]],"title":"Index arithmetic on the example (n = 9)","stepper":false,"noteLast":false,"foot":"Check each row: for $i=4$ the parent is index 1 (value 5), and 5 $\\le$ 7 as the min-heap rule needs."},{"t":"co","kind":"warn","md":"Some books use **1-based** indices (children $2i$ and $2i+1$). The PYQs here say \"0-indexed\", so always use $2i+1$ and $2i+2$.","title":"Convention"},{"t":"table","head":["Fact (heap with $n$ elements, 0-indexed)","Formula","Example $n=9$"],"rows":[["last index","$n-1$","8"],["parent of the last element","$\\lfloor(n-2)/2\\rfloor$","3"],["internal nodes (have a child)","indices $0\\dots\\lfloor n/2\\rfloor-1$","0 to 3"],["leaves","indices $\\lfloor n/2\\rfloor\\dots n-1$","4 to 8 (5 leaves)"],["number of leaves","$\\lceil n/2\\rceil$","5"],["height (empty = 0)","$\\lfloor\\log_2 n\\rfloor+1$","4"],["max elements in height $h$","$2^h-1$","15 for $h=4$"],["min elements in height $h$","$2^{h-1}$","8 for $h=4$"]]},{"t":"p","md":"**Why at least $2^{h-1}$ elements for height $h$?** All levels above the last are full: $1+2+\\dots+2^{h-2}=2^{h-1}-1$ nodes. The last level has at least one node, so $n\\ge2^{h-1}$. For height 9 that is $2^8=256$ (a PYQ)."},{"t":"co","kind":"analogy","md":"**Analogy:** a tournament ladder or company chart where the boss of every group is the strongest of that group. **Limit:** in a real company two bosses of different teams can be ranked either way; a heap also says nothing about people on the same level.","title":"Analogy and its limit"},{"t":"table","head":["","Min-heap","Max-heap","BST","Sorted array"],"rows":[["order rule","parent $\\le$ children","parent $\\ge$ children","left < node < right","$a_i\\le a_{i+1}$"],["shape","complete","complete","any","n/a"],["stored as","array","array","linked nodes","array"],["minimum","root, $O(1)$","a leaf, $O(n)$","leftmost, $O(h)$","first, $O(1)$"],["maximum","a leaf, $O(n)$","root, $O(1)$","rightmost, $O(h)$","last, $O(1)$"],["insert","$O(\\log n)$","$O(\\log n)$","$O(h)$","$O(n)$"],["in-order gives sorted?","no","no","**yes**","yes"]]},{"t":"table","head":["Common mistake","Correction"],"rows":[["reading a heap array as sorted","only parent-child pairs are ordered"],["using $2i$ and $2i+1$ in a 0-indexed array","use $2i+1$ and $2i+2$"],["placing a new node anywhere","always the first free slot (next index)"],["thinking the max of a min-heap is the last element","it is some leaf, not necessarily the last"]]},{"t":"ex","level":"simple","title":"[ADDED] Read a heap array","problem":"Is `[3, 8, 5, 10, 9, 6, 7]` a min-heap?","asked":"Yes or no, with a reason.","idea":"Check every parent against its two children.","steps":["Index 0 (3): children 8, 5: ok.","Index 1 (8): children 10, 9 (indices 3, 4): ok.","Index 2 (5): children 6, 7 (indices 5, 6): ok.","No node has a larger index to check."],"ans":"yes, it is a min-heap","mistake":"Checking only consecutive elements instead of parent-child pairs."},{"t":"ex","level":"exam","title":"[ADDED] Find the bad pair","problem":"Which pair breaks the min-heap rule in `[2, 4, 3, 8, 10, 15, 9, 6]`?","asked":"The violating parent and child.","idea":"Check children of index 3: index 7.","steps":["Parent of index 7 is $\\lfloor6/2\\rfloor=3$ (value 8).","Child value 6 is smaller than 8, so the pair (8, 6) breaks the rule."],"ans":"indices 3 and 7","mistake":"Stopping after checking the first few levels."}],"remember":["Heap = complete tree + parent-child order. Not sorted.","0-indexed: parent $\\lfloor(i-1)/2\\rfloor$, children $2i+1$, $2i+2$.","Leaves are indices $\\lfloor n/2\\rfloor$ to $n-1$.","Height $h$: between $2^{h-1}$ and $2^h-1$ elements."],"quiz":[{"id":"hp-q1","concept":"Index","type":"SA","stem":"0-indexed heap: index of the left child of the node at index 12?","num":{"ans":25,"tol":0},"diff":"easy","explain":"$2\\cdot12+1$.","sec":"struct"},{"id":"hp-q2","concept":"Index","type":"SA","stem":"0-indexed: parent index of index 20?","num":{"ans":9,"tol":0},"diff":"easy","explain":"$\\lfloor19/2\\rfloor=9$.","sec":"struct"},{"id":"hp-q3","concept":"Leaves","type":"SA","stem":"A heap has 45 elements (indices 0 to 44). Index of the first leaf?","num":{"ans":22,"tol":0},"diff":"medium","explain":"$\\lfloor45/2\\rfloor=22$.","sec":"struct"},{"id":"hp-q4","concept":"Rule","type":"MCQ","stem":"Which is **not** guaranteed in a min-heap?","options":["root is the minimum","parent $\\le$ child","left child $\\le$ right child","shape is complete"],"key":[2],"diff":"easy","explain":"Siblings are unordered.","why":{"A":"","B":"","C":"Correct.","D":""},"sec":"struct"}]},{"id":"ins","title":"Insertion: put it at the end, then sift up","studying":"How a new element enters a heap and why the repair walks up one path.","why":"Most operation PYQs insert one or two values into a given array and ask for the final array.","plain":"Drop it in the next free slot, then keep swapping it with its parent while it beats the parent.","blocks":[{"t":"p","md":"To keep the shape complete, the new element must go in the **first free slot**, which is index $n$ (the end of the array). That may break the order rule between the new node and its parent. The repair is **sift-up** (also called bubble-up or heapify-up)."},{"t":"code","code":"def insert(heap, x):\n    heap.append(x)              # step 1: first free slot\n    i = len(heap) - 1\n    while i > 0:\n        p = (i - 1) // 2        # parent index\n        if heap[i] < heap[p]:   # min-heap rule broken?\n            heap[i], heap[p] = heap[p], heap[i]   # swap up\n            i = p               # continue from the parent\n        else:\n            break               # rule holds: stop","lex":[["2","Adding at the end keeps the tree complete."],["3","`i` is the position of the new element."],["5","Parent formula from the index section."],["6","For a **max-heap** change `<` to `>`."],["7","Only the new element moves; everything else stays."],["9","Stop as soon as the parent is smaller or equal."]],"title":"insert into a min-heap"},{"t":"p","md":"**Why does this work?** Before the insert the heap is correct. Only the new node can be wrong, and only against its parent. A swap moves the new value up and the old parent value down. The old parent stays valid there, because it was already $\\le$ everything below it. The new value is smaller still, so it is also $\\le$ the sibling's subtree. So the only possible violation moves one level up. After at most $h$ steps we reach the root or stop."},{"t":"frames","title":"Insert 3 into the min-heap [5, 8, 11, 15, 20]","frames":[{"fig":{"heap":[5,8,11,15,20],"opt":{"hl":[]}},"text":"Start. Array: `[5, 8, 11, 15, 20]`."},{"fig":{"heap":[5,8,11,15,20,3],"opt":{"hl":[5]}},"text":"**Step 1.** Put **3** in the first empty slot (index 5). This keeps the tree complete. The heap rule may now be broken at this spot."},{"fig":{"heap":[5,8,11,15,20,3],"opt":{"hl":[5,2]}},"text":"Compare 3 with its parent 11 (index 2): child is smaller, so **swap** them."},{"fig":{"heap":[5,8,3,15,20,11],"opt":{"hl":[2]}},"text":"After the swap: `[5, 8, 3, 15, 20, 11]`."},{"fig":{"heap":[5,8,3,15,20,11],"opt":{"hl":[2,0]}},"text":"Compare 3 with its parent 5 (index 0): child is smaller, so **swap** them."},{"fig":{"heap":[3,8,5,15,20,11],"opt":{"hl":[0]}},"text":"After the swap: `[3, 8, 5, 15, 20, 11]`."},{"fig":{"heap":[3,8,5,15,20,11],"opt":{"hl":[0]}},"text":"Reached the root. Done."}]},{"t":"table","head":["Case","Swaps","Cost"],"rows":[["new value $\\ge$ its parent","0","$O(1)$ (best)"],["new value is the new minimum","$h-1$ (up to the root)","$O(\\log n)$ (worst)"],["average for random data","about 1 to 2","$O(1)$ expected"]]},{"t":"p","md":"**Complexity derived.** The loop runs at most once per level, and a heap with $n$ elements has $\\lfloor\\log_2n\\rfloor+1$ levels, each step costs $O(1)$. So insert is $O(\\log n)$ in the worst case."},{"t":"trace","head":["step","array","action"],"rows":[["0","[11, 19, 12, 26, 32, 27, 20, 29, 37]","start (min-heap)"],["1","[11, 19, 12, 26, 32, 27, 20, 29, 37, 18]","append 18 at index 9"],["2","[11, 18, 12, 26, 19, 27, 20, 29, 37, 32]","parent index 4 (32): 18 < 32 swap; parent index 1 (19): 18 < 19 swap; parent index 0 (11): stop"]],"title":"Insert 18 into the PYQ array (after its delete_min the base differs; see the PYQ)","stepper":false,"noteLast":false},{"t":"ex","level":"simple","title":"[ADDED] Insert into a min-heap","problem":"Insert 4 into `[2, 6, 5, 9, 8]`.","asked":"Final array.","idea":"Append, compare with parent.","steps":["Array `[2, 6, 5, 9, 8, 4]`, new index 5.","Parent index 2 (value 5): 4 < 5, swap: `[2, 6, 4, 9, 8, 5]`.","Parent index 0 (value 2): 4 > 2, stop."],"ans":"[2, 6, 4, 9, 8, 5]","mistake":"Comparing with the sibling instead of the parent."},{"t":"ex","level":"exam","title":"[ADDED] Insert a new maximum into a max-heap","problem":"Insert 50 into the max-heap `[30, 20, 25, 5, 15]`.","asked":"Final array.","idea":"Max-heap: swap while the child is larger.","steps":["Append: `[30, 20, 25, 5, 15, 50]`, index 5.","Parent index 2 (25): 50 > 25 swap: `[30, 20, 50, 5, 15, 25]`.","Parent index 0 (30): 50 > 30 swap: `[50, 20, 30, 5, 15, 25]`. Root reached."],"ans":"[50, 20, 30, 5, 15, 25]","mistake":"Using the min-heap comparison on a max-heap."},{"t":"co","kind":"tip","md":"**Last-inserted question.** If a PYQ asks \"which element could have been the last inserted\", the answer must lie on the path from the **last index up to the root** of the final heap. Elements off that path cannot have just moved. Then undo the swaps to check the earlier heap is valid.","title":"Reverse thinking"},{"t":"table","head":["Common mistake","Correction"],"rows":[["inserting at the root","always at index $n$"],["swapping with the smaller sibling","compare only with the parent"],["continuing after the rule holds","stop at the first parent that is $\\le$"]]}],"remember":["Insert = append, then sift-up along one path.","Worst $O(\\log n)$, best $O(1)$.","Compare with the parent only."],"quiz":[{"id":"hp-q5","concept":"Insert","type":"MCQ","stem":"Insert 1 into min-heap `[2, 4, 3]`. Result:","options":["`[1, 4, 3, 2]`","`[1, 2, 3, 4]`","`[2, 1, 3, 4]`","`[1, 2, 4, 3]`"],"key":[1],"diff":"easy","explain":"Append 1 at index 3, parent index 1 (4): swap; parent index 0 (2): swap. Array `[1, 2, 3, 4]`.","why":{"A":"This swaps 1 straight with the root and skips its parent 4. Sift-up climbs one level at a time, so 4 (not 2) ends at index 3.","B":"Correct.","C":"Not a heap.","D":"Wrong order."},"sec":"ins"},{"id":"hp-q6","concept":"Worst case","type":"SA","stem":"Maximum swaps when inserting into a heap that already has 15 elements?","num":{"ans":4,"tol":0},"diff":"medium","explain":"With 16 elements the new item starts at index 15. Its path to the root is 15 → 7 → 3 → 1 → 0, so at most 4 swaps.","sec":"ins"}]},{"id":"del","title":"Deleting the root: move the last up, then sift down","studying":"How delete_min (or delete_max) removes the root and repairs the heap.","why":"The most frequent PYQ form: delete_min then insert, find the final array or leaves.","plain":"Take out the root, put the last element in its place, and push it down by swapping with the better child.","blocks":[{"t":"p","md":"The root holds the answer, so removing it leaves a hole at index 0. If we simply pulled up a child, the hole would move down and gaps would appear. Instead we **fill the hole with the last element** (this keeps the tree complete), then fix the order rule by **sift-down**."},{"t":"code","code":"def delete_min(heap):\n    root = heap[0]\n    heap[0] = heap[-1]          # last element to the root\n    heap.pop()                  # shrink: shape is complete again\n    i, n = 0, len(heap)\n    while True:\n        l, r, smallest = 2*i + 1, 2*i + 2, i\n        if l < n and heap[l] < heap[smallest]: smallest = l\n        if r < n and heap[r] < heap[smallest]: smallest = r\n        if smallest == i: break  # rule holds\n        heap[i], heap[smallest] = heap[smallest], heap[i]\n        i = smallest\n    return root","lex":[["3","The last element fills the hole. It may be large, so it will sink."],["4","Remove the last slot."],["7","Left child index. A child exists only if `l < n`."],["8","Compare with the left child."],["9","Compare with the **smaller** of the two children. This is the key rule."],["10","No child is smaller: done."],["11","Swap with the **smaller child** (so the new parent is smaller than the other child too)."]],"title":"delete_min"},{"t":"co","kind":"notice","md":"Swap with the **smaller** child in a min-heap (the **larger** child in a max-heap). If you swap with the bigger child, that child becomes the parent of its smaller sibling and breaks the rule.","title":"Which child?"},{"t":"frames","title":"delete_min on [2, 5, 10, 15, 7, 20, 25, 18, 19]","frames":[{"fig":{"heap":[2,5,10,15,7,20,25,18,19],"opt":{"hl":[]}},"text":"Start. The minimum is `2` at index 0."},{"fig":{"heap":[19,5,10,15,7,20,25,18],"opt":{"hl":[0]}},"text":"**Step 1.** Move the last element **19** to the root and shrink the array. The shape is complete again, but the root may be wrong."},{"fig":{"heap":[19,5,10,15,7,20,25,18],"opt":{"hl":[0,1]}},"text":"Children of 19: [5, 10]. Pick the **smaller** child, 5, and since it is smaller, **swap**."},{"fig":{"heap":[5,19,10,15,7,20,25,18],"opt":{"hl":[1,4]}},"text":"Children of 19: [15, 7]. Pick the **smaller** child, 7, and since it is smaller, **swap**."},{"fig":{"heap":[5,7,10,15,19,20,25,18],"opt":{"hl":[4]}},"text":"19 is smaller than all its children (or has none). The rule holds, **stop**."}]},{"t":"p","md":"**Complexity derived.** Each loop iteration moves down one level and does constant work (two comparisons, one swap). There are at most $\\lfloor\\log_2n\\rfloor$ moves, so delete is $O(\\log n)$. Finding the minimum (without deleting) is $O(1)$: it is `heap[0]`."},{"t":"table","head":["Operation","Min-heap time","Why"],"rows":[["find min","$O(1)$","root"],["delete min","$O(\\log n)$","sift-down one path"],["insert","$O(\\log n)$","sift-up one path"],["find max","$O(n)$","must scan all leaves"],["update value at a known index","$O(\\log n)$","sift up if smaller, sift down if larger"],["search for an arbitrary value","$O(n)$","no ordering across branches"],["second smallest","$O(1)$","smaller of the two root children"]]},{"t":"ex","level":"simple","title":"[ADDED] delete_min","problem":"Delete the minimum from `[1, 3, 2, 7, 4]`.","asked":"Final array.","idea":"Last to root, sift down.","steps":["Move 4 to the root: `[4, 3, 2, 7]`.","Children of 4: 3 and 2. Smaller is 2: swap: `[2, 3, 4, 7]`.","Index 2 has no children (n = 4). Done."],"ans":"[2, 3, 4, 7]","mistake":"Swapping with 3 (the left child) instead of the smaller child 2."},{"t":"ex","level":"exam","title":"[ADDED] Two operations in a row (PYQ style)","problem":"Min-heap `[3, 6, 27, 65, 45, 33, 29, 72]`: delete_min then insert(10).","asked":"Final array.","idea":"Do the operations in order, one at a time.","steps":["delete_min: 72 to root: `[72, 6, 27, 65, 45, 33, 29]`. Smaller child of 72 is 6: swap; at index 1 children 65 and 45: smaller 45: swap; index 4 has no children.","Result `[6, 45, 27, 65, 72, 33, 29]`.","insert(10): append at index 7; parent index 3 (65): swap; parent index 1 (45): swap; parent index 0: stop."],"ans":"[6, 10, 27, 45, 72, 33, 29, 65]","mistake":"Inserting before deleting."},{"t":"table","head":["Common mistake","Correction"],"rows":[["moving the smaller child up and leaving a gap","always move the last element to the root"],["swapping with the larger child in a min-heap","smaller child"],["forgetting to pop the last slot","the array must shrink by one"],["sifting down when the children do not exist","a node at index $\\ge\\lfloor n/2\\rfloor$ is a leaf"]]}],"remember":["delete = last to root, then sift-down with the better child.","Min-heap: smaller child. Max-heap: larger child.","delete $O(\\log n)$, find-min $O(1)$, find-max $O(n)$."],"quiz":[{"id":"hp-q7","concept":"Delete","type":"MCQ","stem":"delete_min on `[1, 2, 3]` gives:","options":["`[2, 3]`","`[3, 2]`","`[2, 1]`","`[3, 1]`"],"key":[0],"diff":"easy","explain":"3 to the root: `[3, 2]`; child 2 is smaller: swap: `[2, 3]`.","why":{"A":"Correct.","B":"","C":"","D":""},"sec":"del"},{"id":"hp-q8","concept":"Delete","type":"SA","stem":"Max-heap `[9, 7, 8, 3, 5]`: after delete_max, what is the root?","num":{"ans":8,"tol":0},"diff":"easy","explain":"5 goes to the root, children 7 and 8, larger is 8.","sec":"del"},{"id":"hp-q9","concept":"Which child","type":"MCQ","stem":"In delete_max we swap the sinking element with:","options":["the smaller child","the larger child","the left child","the parent"],"key":[1],"diff":"easy","explain":"The larger child must become the parent of the other.","why":{"A":"","B":"Correct.","C":"","D":""},"sec":"del"}]},{"id":"prop","title":"Where can the largest, smallest or k-th element be?","studying":"Reasoning about positions and costs in a heap without running operations.","why":"Seven PYQs (MSQ and MCQ) are pure property questions: leaves, second smallest, finding the other extreme, index ranges.","plain":"In a min-heap the largest is always in the leaf layer; the second smallest is always next to the root.","blocks":[{"t":"p","md":"**Fact 1: the extreme opposite to the root is in a leaf.** In a min-heap an internal node has a child that is $\\ge$ it, so an internal node cannot be the largest (it would have a child at least as large, but values are distinct, so a strictly larger child exists). Therefore the largest element sits in a **leaf** (indices $\\lfloor n/2\\rfloor$ to $n-1$). It need not be at the lowest level: a leaf can also exist on the level above."},{"t":"fig","heap":[1,5,3,8,6,4],"caption":"A min-heap with 6 elements. The leaves are indices 3, 4, 5 (values 8, 6, 4). The largest value, 8, is at a leaf. Node 3 (index 2) is internal because it has the child 4."},{"t":"p","md":"Example of a leaf **above** the last level: min-heap `[1, 2, 9, 3]` has 4 elements, leaves are indices 2 and 3. Largest is 9 at index 2, which is on level 2 while 3 is on level 3. So \"the largest is always at the lowest level\" is **false**, while \"always at a leaf\" is **true**."},{"t":"p","md":"**Fact 2: the second smallest is a child of the root.** Remove the root: the next smallest must be a root of some subtree, and only the root children qualify. It is either the left or the right child. So finding the second minimum is $O(1)$ (compare two numbers)."},{"t":"p","md":"**Fact 3: the third smallest** is a child of the root or a child of the second smallest, not necessarily a child of the root."},{"t":"table","head":["Statement about a min-heap with distinct values","True?","Reason"],"rows":[["the largest is at a leaf","**true**","an internal node has a larger child"],["the largest is at the lowest level","**false**","may be a leaf on the level above"],["the second smallest is a child of the root","**true**","Fact 2"],["finding the largest takes $O(\\log n)$","**false**","needs scanning all leaves: $O(n)$"],["inserting takes $O(\\log n)$","**true**","sift-up"],["deleting the minimum takes $O(1)$","**false**","sift-down is $O(\\log n)$"],["update the value at a known index is $O(\\log n)$","**true**","one sift"]]},{"t":"p","md":"The same facts hold for a **max-heap** with \"smallest\" and \"largest\" swapped: the smallest is at a leaf, the second largest is a child of the root, finding the minimum is $O(n)$, and the PYQ \"most efficient algorithm for the minimum of a max-heap\" is $O(n)$ (scan the leaves; you cannot do better than looking at about $n/2$ values)."},{"t":"p","md":"**Index ranges.** In a heap of 45 elements (indices 0 to 44) the leaves are indices 22 to 44. The largest of a min-heap must be in 22..44. So \"the largest element can **not** be between\" `A[0]..A[10]` and `A[11]..A[21]`, which are internal nodes."},{"t":"trace","head":["index range","all internal?","can hold the maximum?"],"rows":[["A[0] to A[10]","yes (internal, < 22)","**no**"],["A[11] to A[21]","yes (internal, < 22)","**no**"],["A[22] to A[30]","no, leaves","yes"],["A[31] to A[44]","no, leaves","yes"]],"title":"45 elements: where the maximum cannot be","stepper":false,"noteLast":false},{"t":"ex","level":"simple","title":"[ADDED] Leaves of a heap with 10 elements","problem":"Which indices are leaves, and where can the largest value of a min-heap be?","asked":"Index range.","idea":"$\\lfloor n/2\\rfloor$.","steps":["$\\lfloor10/2\\rfloor=5$, so indices 5 to 9 are leaves.","The largest is in one of them."],"ans":"indices 5 to 9"},{"t":"ex","level":"exam","title":"[ADDED] Which statement is true?","problem":"Max-heap, distinct elements: \"the second-largest element is always a child of the root\". True or false?","asked":"Verdict.","idea":"Remove the root.","steps":["After removing the root the next largest must be the top of a subtree, so one of the two children of the root.","True."],"ans":"true","mistake":"Believing the third largest is also always a child of the root: it can be a grandchild."},{"t":"table","head":["Common mistake","Correction"],"rows":[["\"the maximum of a min-heap is the last array element\"","it is some leaf"],["\"find max in a min-heap is $O(\\log n)$\"","it is $O(n)$"],["\"second smallest needs a delete\"","it is a root child, $O(1)$"]]},{"t":"co","kind":"tip","md":"**Mnemonic \"Far side = Leaf\":** the extreme **opposite** to the root always hides among the leaves; the **next** extreme is always beside the root.","title":"Memory trick"}],"remember":["Opposite extreme is at a leaf (not necessarily the lowest level).","Second extreme is a child of the root.","Finding the opposite extreme is $O(n)$."],"quiz":[{"id":"hp-q10","concept":"Position","type":"MCQ","stem":"In a min-heap of 8 distinct elements the largest can be at index:","options":["0","1","2","7"],"key":[3],"diff":"easy","explain":"With 8 elements the leaves are indices 4 to 7. Of the options only 7 is a leaf.","why":{"A":"","B":"","C":"","D":"Correct."},"sec":"prop"},{"id":"hp-q11","concept":"Time","type":"SA","stem":"A max-heap has 100 elements. How many leaves must be scanned to find the minimum?","num":{"ans":50,"tol":0},"diff":"medium","explain":"Indices 50 to 99.","sec":"prop"}]},{"id":"sort","title":"Building a heap and heap sort","studying":"Turning any array into a heap, and sorting with a heap.","why":"Four PYQs: statements about heap sort (complexity, in-place, stability), valid heap arrays and index arithmetic.","plain":"Heap sort = build a max-heap, then repeatedly move the maximum to the end.","blocks":[{"t":"p","md":"**Build-heap.** Given any array, we can make it a heap in $O(n)$ time: run sift-down on every internal node, starting from the **last internal node** (index $\\lfloor n/2\\rfloor-1$) and going back to index 0. Leaves are already one-element heaps."},{"t":"frames","title":"Build a max-heap from [4, 10, 3, 5, 1, 8, 7]","frames":[{"fig":{"heap":[4,10,3,5,1,8,7],"opt":{"hl":[]}},"text":"Start: the array `[4, 10, 3, 5, 1, 8, 7]` seen as a tree. It is **not** a heap yet. We fix the subtrees from the bottom, beginning at the last internal node (index 2)."},{"fig":{"heap":[4,10,8,5,1,3,7],"opt":{"hl":[2]}},"text":"Sift down the node at index 2 (1 swaps). Array: `[4, 10, 8, 5, 1, 3, 7]`."},{"fig":{"heap":[4,10,8,5,1,3,7],"opt":{"hl":[1]}},"text":"Sift down the node at index 1 (0 swaps). Array: `[4, 10, 8, 5, 1, 3, 7]`."},{"fig":{"heap":[10,5,8,4,1,3,7],"opt":{"hl":[0]}},"text":"Sift down the node at index 0 (2 swaps). Array: `[10, 5, 8, 4, 1, 3, 7]`."}]},{"t":"p","md":"**Why $O(n)$, not $O(n\\log n)$?** A node at height $k$ (distance to the deepest leaf below) sinks at most $k$ levels. In a perfect tree with 15 nodes: 8 leaves (height 0, no work), 4 nodes of height 1, 2 of height 2, 1 of height 3. Worst-case swaps $=4\\cdot1+2\\cdot2+1\\cdot3=11<15$. In general $\\sum_k \\frac n{2^{k+1}}\\cdot k\\le n\\sum_{k\\ge0}\\frac k{2^{k+1}}=n$. Most nodes are near the bottom, where sinking is cheap."},{"t":"code","code":"def heap_sort(a):\n    n = len(a)\n    for i in range(n // 2 - 1, -1, -1):   # build a max-heap\n        sift_down(a, i, n)\n    for end in range(n - 1, 0, -1):\n        a[0], a[end] = a[end], a[0]      # max goes to its final place\n        sift_down(a, 0, end)             # repair the smaller heap a[0:end]\n\ndef sift_down(a, i, n):                  # max-heap version, heap is a[0:n]\n    while 2 * i + 1 < n:\n        c = 2 * i + 1\n        if c + 1 < n and a[c + 1] > a[c]:\n            c += 1                       # take the larger child\n        if a[i] >= a[c]:\n            break\n        a[i], a[c] = a[c], a[i]\n        i = c","lex":[["3","Build-heap: $O(n)$."],["5","The root is the largest: swap it with the last unsorted slot."],["6","The heap now has `end` elements; sink the new root."]],"title":"heap sort (in place, uses a max-heap)"},{"t":"p","md":"**Cost.** Build-heap $O(n)$ plus $n-1$ rounds of sift-down each $O(\\log n)$: total $O(n\\log n)$. This holds for **every** input order: there is no lucky case, so best, average and worst are all $\\Theta(n\\log n)$. Extra memory is $O(1)$, so heap sort is **in place**."},{"t":"co","kind":"warn","md":"Heap sort is **not stable**. Equal keys can swap their relative order, because the root-to-end swap jumps over many elements. Example: `[2a, 2b, 1]` sorted by value may put 2b before 2a.","title":"Stability"},{"t":"table","head":["Property","Heap sort","Merge sort","Quick sort (first pivot)"],"rows":[["best","$n\\log n$","$n\\log n$","$n\\log n$"],["worst","$n\\log n$","$n\\log n$","$n^2$"],["extra space","$O(1)$ (in place)","$O(n)$","$O(n)$ stack in the worst case ($O(\\log n)$ on average)"],["stable?","no","yes","no"],["depends on input order?","no","no","yes"]]},{"t":"table","head":["Heap sort statement","True?","Reason"],"rows":[["$O(n\\log n)$ irrespective of the input","**true**","no best case shortcut"],["$O(n^2)$ worst, $O(n\\log n)$ best","**false**","worst is also $n\\log n$"],["in-place","**true**","swaps inside the array"],["not stable","**true**","the long-distance swap"]]},{"t":"trace","head":["step","array","heap part | sorted part"],"rows":[["0","[10, 5, 8, 4, 1, 3, 7]","all heap"]],"title":"After build-heap the max is at the root","stepper":false,"noteLast":false,"foot":"Build-heap total swaps in this example: 3."},{"t":"ex","level":"simple","title":"[ADDED] One round of heap sort","problem":"Max-heap `[10, 5, 8, 1, 4]`: do the first round.","asked":"Array after the first round.","idea":"Swap root with last, shrink, sift down.","steps":["Swap index 0 and 4: `[4, 5, 8, 1, 10]`; 10 is final.","Heap part `[4, 5, 8, 1]`: children of 4 are 5 and 8, larger is 8: swap: `[8, 5, 4, 1, 10]`."],"ans":"`[8, 5, 4, 1, 10]`","mistake":"Forgetting that 10 is no longer part of the heap."},{"t":"ex","level":"exam","title":"[ADDED] Index arithmetic","problem":"A heap has 100 elements, 0-indexed. Index of the right child of the node at index 35? Does it exist?","asked":"An index.","idea":"$2i+2$.","steps":["$2\\cdot35+2=72$.","$72<100$, so the child exists."],"ans":"72","mistake":"Using $2i+1$ or a 1-indexed formula."},{"t":"table","head":["Common mistake","Correction"],"rows":[["saying build-heap is $O(n\\log n)$","it is $O(n)$ (a loop of $n$ separate inserts would be $O(n\\log n)$)"],["saying heap sort has a best case $O(n)$","no: always $n\\log n$"],["saying heap sort is stable","it is not"],["starting build-heap at index $n-1$","start at $\\lfloor n/2\\rfloor-1$"]]},{"t":"co","kind":"tip","md":"**Mnemonic \"BUILD then DRAIN\":** build a max-heap in $O(n)$, then drain it $n$ times at $O(\\log n)$ each.","title":"Memory trick"}],"remember":["Build-heap: sift down from index $n//2-1$ to 0, $O(n)$.","Heap sort: always $n\\log n$, in place, not stable."],"quiz":[{"id":"hp-q12","concept":"Heap sort","type":"MCQ","stem":"Heap sort worst-case time is:","options":["$O(n)$","$O(n\\log n)$","$O(n^2)$","$O(\\log n)$"],"key":[1],"diff":"easy","explain":"Same for all inputs.","why":{"A":"","B":"Correct.","C":"","D":""},"sec":"sort"},{"id":"hp-q13","concept":"Build","type":"SA","stem":"Index of the last internal node in a heap of 20 elements?","num":{"ans":9,"tol":0},"diff":"easy","explain":"$\\lfloor20/2\\rfloor-1=9$.","sec":"sort"},{"id":"hp-q14","concept":"Stable","type":"MCQ","stem":"Which is true of heap sort?","options":["stable","not stable","needs $O(n)$ extra space","best case $O(n)$"],"key":[1],"diff":"easy","explain":"Long-distance swaps reorder equal keys.","why":{"A":"","B":"Correct.","C":"","D":""},"sec":"sort"}]},{"id":"hub","title":"Compare, connect and revise: the whole topic on one page","studying":"Every heap operation with its cost, side by side with the traps.","why":"Exam statements mix min/max and cost claims.","plain":"One table for costs, one for positions, and three mnemonics.","blocks":[{"t":"fig","svg":"<svg viewBox=\"0 0 700 400\" role=\"img\" aria-label=\"concept map\" style=\"max-width:700px\"><line x1=\"350\" y1=\"200\" x2=\"115\" y2=\"55\" stroke=\"#2f6fdf\" stroke-width=\"2.4\" opacity=\".7\"/><rect x=\"30\" y=\"35\" width=\"170\" height=\"70\" rx=\"10\" fill=\"color-mix(in srgb,#2f6fdf 10%,var(--card))\" stroke=\"#2f6fdf\" stroke-width=\"1.8\"/><text x=\"115\" y=\"51\" text-anchor=\"middle\" font-size=\"12\" font-weight=\"700\" fill=\"var(--ink)\">Shape</text><text x=\"115\" y=\"66\" text-anchor=\"middle\" font-size=\"10.5\" fill=\"var(--mute)\">complete tree</text><text x=\"115\" y=\"80\" text-anchor=\"middle\" font-size=\"10.5\" fill=\"var(--mute)\">array storage</text><text x=\"115\" y=\"94\" text-anchor=\"middle\" font-size=\"10.5\" fill=\"var(--mute)\">0-indexed</text><line x1=\"350\" y1=\"200\" x2=\"585\" y2=\"55\" stroke=\"#1c9a6c\" stroke-width=\"2.4\" opacity=\".7\"/><rect x=\"500\" y=\"35\" width=\"170\" height=\"70\" rx=\"10\" fill=\"color-mix(in srgb,#1c9a6c 10%,var(--card))\" stroke=\"#1c9a6c\" stroke-width=\"1.8\"/><text x=\"585\" y=\"51\" text-anchor=\"middle\" font-size=\"12\" font-weight=\"700\" fill=\"var(--ink)\">Order</text><text x=\"585\" y=\"66\" text-anchor=\"middle\" font-size=\"10.5\" fill=\"var(--mute)\">min: parent <= child</text><text x=\"585\" y=\"80\" text-anchor=\"middle\" font-size=\"10.5\" fill=\"var(--mute)\">max: parent >= child</text><text x=\"585\" y=\"94\" text-anchor=\"middle\" font-size=\"10.5\" fill=\"var(--mute)\">not sorted</text><line x1=\"350\" y1=\"200\" x2=\"115\" y2=\"325\" stroke=\"#c9811a\" stroke-width=\"2.4\" opacity=\".7\"/><rect x=\"30\" y=\"305\" width=\"170\" height=\"70\" rx=\"10\" fill=\"color-mix(in srgb,#c9811a 10%,var(--card))\" stroke=\"#c9811a\" stroke-width=\"1.8\"/><text x=\"115\" y=\"321\" text-anchor=\"middle\" font-size=\"12\" font-weight=\"700\" fill=\"var(--ink)\">Operations</text><text x=\"115\" y=\"336\" text-anchor=\"middle\" font-size=\"10.5\" fill=\"var(--mute)\">insert: sift-up</text><text x=\"115\" y=\"350\" text-anchor=\"middle\" font-size=\"10.5\" fill=\"var(--mute)\">delete: sift-down</text><text x=\"115\" y=\"364\" text-anchor=\"middle\" font-size=\"10.5\" fill=\"var(--mute)\">find extreme: O(1)</text><line x1=\"350\" y1=\"200\" x2=\"585\" y2=\"325\" stroke=\"#b04a8f\" stroke-width=\"2.4\" opacity=\".7\"/><rect x=\"500\" y=\"305\" width=\"170\" height=\"70\" rx=\"10\" fill=\"color-mix(in srgb,#b04a8f 10%,var(--card))\" stroke=\"#b04a8f\" stroke-width=\"1.8\"/><text x=\"585\" y=\"321\" text-anchor=\"middle\" font-size=\"12\" font-weight=\"700\" fill=\"var(--ink)\">Facts</text><text x=\"585\" y=\"336\" text-anchor=\"middle\" font-size=\"10.5\" fill=\"var(--mute)\">opposite extreme = leaf</text><text x=\"585\" y=\"350\" text-anchor=\"middle\" font-size=\"10.5\" fill=\"var(--mute)\">2nd extreme = root child</text><text x=\"585\" y=\"364\" text-anchor=\"middle\" font-size=\"10.5\" fill=\"var(--mute)\">leaves from n//2</text><line x1=\"350\" y1=\"200\" x2=\"350\" y2=\"350\" stroke=\"#d0463b\" stroke-width=\"2.4\" opacity=\".7\"/><rect x=\"265\" y=\"330\" width=\"170\" height=\"70\" rx=\"10\" fill=\"color-mix(in srgb,#d0463b 10%,var(--card))\" stroke=\"#d0463b\" stroke-width=\"1.8\"/><text x=\"350\" y=\"346\" text-anchor=\"middle\" font-size=\"12\" font-weight=\"700\" fill=\"var(--ink)\">Heap sort</text><text x=\"350\" y=\"361\" text-anchor=\"middle\" font-size=\"10.5\" fill=\"var(--mute)\">build O(n)</text><text x=\"350\" y=\"375\" text-anchor=\"middle\" font-size=\"10.5\" fill=\"var(--mute)\">n log n always</text><text x=\"350\" y=\"389\" text-anchor=\"middle\" font-size=\"10.5\" fill=\"var(--mute)\">in place, unstable</text><ellipse cx=\"350\" cy=\"200\" rx=\"78\" ry=\"30\" fill=\"#fff1a1\" stroke=\"#c9811a\" stroke-width=\"2\"/><text x=\"350\" y=\"205\" text-anchor=\"middle\" font-size=\"13\" font-weight=\"700\" fill=\"#222\">Heaps</text></svg>","caption":"Concept map."},{"t":"table","head":["Operation","Min-heap","Max-heap","Cost"],"rows":[["find min","root","scan leaves","$O(1)$ / $O(n)$"],["find max","scan leaves","root","$O(n)$ / $O(1)$"],["insert","sift-up","sift-up","$O(\\log n)$"],["delete root","sift-down (smaller child)","sift-down (larger child)","$O(\\log n)$"],["update at index","sift up or down","sift up or down","$O(\\log n)$"],["search value","scan","scan","$O(n)$"],["build from array","$O(n)$","$O(n)$","$O(n)$"],["heap sort","needs a max-heap for ascending in place","","$O(n\\log n)$"]]},{"t":"table","head":["Index rule (0-indexed)","Formula"],"rows":[["parent","$\\lfloor(i-1)/2\\rfloor$"],["left child","$2i+1$"],["right child","$2i+2$"],["first leaf","$\\lfloor n/2\\rfloor$"],["last internal","$\\lfloor n/2\\rfloor-1$"]]},{"t":"table","head":["Common mistake","Correction"],"rows":[["heap array read as sorted","only parent-child order"],["swap with the wrong child","min-heap: smaller child; max-heap: larger child"],["inserting at the root","append at index $n$"],["\"largest of a min-heap is at the lowest level\"","at a leaf, maybe one level up"],["heap sort best case $n$","always $n\\log n$"]]},{"t":"co","kind":"tip","md":"Mnemonics: **\"Append up, last down\"** (insert = append then sift-up; delete = last to root then sift-down). **\"Far side = Leaf, Next to root = second.\"** **\"BUILD then DRAIN.\"**","title":"Remember these"},{"t":"co","kind":"remember","md":"Revision: complete tree + order rule; 0-indexed formulas; insert up, delete down; opposite extreme $O(n)$.","title":"One-line summary"}],"remember":["Know the cost table and index formulas."],"quiz":[{"id":"hp-q17","concept":"Cost","type":"MCQ","stem":"Time to find the largest element in a min-heap:","options":["$O(1)$","$O(\\log n)$","$O(n)$","$O(n\\log n)$"],"key":[2],"diff":"easy","explain":"Scan the leaves.","why":{"A":"","B":"","C":"Correct.","D":""},"sec":"hub"},{"id":"hp-q18","concept":"Drill","type":"SA","stem":"Minimum elements in a heap of height 6?","num":{"ans":32,"tol":0},"diff":"easy","explain":"$2^5$.","sec":"hub"},{"id":"hp-q19","concept":"Delete","type":"MCQ","stem":"In delete_min the new root sinks by swapping with:","options":["larger child","smaller child","parent","sibling"],"key":[1],"diff":"easy","explain":"Smaller child.","why":{"A":"","B":"Correct.","C":"","D":""},"sec":"hub"}]}],"patterns":[{"name":"Run insert / delete_min on a given heap","first":"Do the operations in order. Insert: sift up with the parent. Delete: last to root, sift down with the better child.","ids":["6406531338312","6406532180379","640653351973","640653690090","640653854175","6406532035098","640653586783"]},{"name":"True/false statements about extremes and costs","first":"Opposite extreme is at a leaf; second extreme is a root child; find-opposite is $O(n)$.","ids":["6406532035099","640653586784","640653690089","6406531021259","6406532180380","640653771115","640653351972","6406531338311"]},{"name":"Index and size arithmetic","first":"0-indexed: parent $\\lfloor(i-1)/2\\rfloor$, children $2i+1$, $2i+2$; leaves from $\\lfloor n/2\\rfloor$.","ids":["640653854176","6406531172993","640653854174","6406531172994"]}],"pyqs":[],"practice":[],"remember":{"facts":["Heap = complete tree + parent-child order (not sorted).","0-indexed: parent $\\lfloor(i-1)/2\\rfloor$, children $2i+1$, $2i+2$.","Insert: append, sift-up. Delete: last to root, sift-down with the better child.","Opposite extreme: leaf, $O(n)$ to find. Second extreme: root child.","Height $h$: $2^{h-1}$ to $2^h-1$ elements.","Heap sort: $n\\log n$ always, in place, not stable."],"triggers":[["\"delete_min, insert\"","simulate in order, write the array each step"],["\"could not have been last inserted\"","must be on the path from the last index to the root"],["\"largest in a min-heap\"","leaf, $O(n)$"],["\"index of the right child\"","$2i+2$ (0-indexed)"],["\"heap sort\"","$n\\log n$, in place, unstable"]],"traps":["Treating the array as sorted.","Swapping with the wrong child.","Using 1-indexed formulas.","Saying find-max in a min-heap is $O(\\log n)$.","Giving heap sort a $O(n)$ best case."],"hooks":["Append up, last down.","Far side = leaf."],"moves":[["operation PYQ","write the array after every step","2 to 3 min","still a heap? same elements?"],["property statement","extreme at a leaf, second extreme at root child","1 min","try a 4-element example"],["index question","$2i+1$, $2i+2$, $\\lfloor(i-1)/2\\rfloor$","20 s","index < n?"],["heap sort statement","always $n\\log n$, in place, unstable","30 s","compare with merge/quick sort"]]},"formulas":[{"name":"Children (0-indexed)","tex":"2i+1,\\ 2i+2","cond":"index < n"},{"name":"Parent","tex":"\\lfloor (i-1)/2\\rfloor","cond":"$i\\ge1$"},{"name":"Min elements, height h","tex":"2^{h-1}","cond":"empty = 0"},{"name":"Max elements, height h","tex":"2^h-1","cond":"full tree"},{"name":"First leaf","tex":"\\lfloor n/2\\rfloor","cond":"0-indexed"}],"flash":[{"id":"hp-f1","kind":"formula","front":"Right child of index $i$ (0-indexed)","back":"$2i+2$"},{"id":"hp-f2","kind":"formula","front":"Min elements in a heap of height $h$","back":"$2^{h-1}$"},{"id":"hp-f3","kind":"concept","front":"Where is the largest of a min-heap?","back":"At a leaf; finding it is $O(n)$"},{"id":"hp-f4","kind":"concept","front":"delete_min: which child to swap with?","back":"The smaller child"},{"id":"hp-f5","kind":"concept","front":"Second smallest in a min-heap","back":"A child of the root"},{"id":"hp-f6","kind":"trap","front":"Heap sort best case?","back":"Still $n\\log n$; no shortcut"},{"id":"hp-f7","kind":"concept","front":"Build-heap cost","back":"$O(n)$"},{"id":"hp-f8","kind":"trap","front":"Is a heap sorted?","back":"No: only parent-child pairs are ordered"}],"test":[{"id":"hp-t1","concept":"Index","type":"MCQ","stem":"Parent of index 10 (0-indexed):","options":["4","5","10","3"],"key":[0],"diff":"easy","explain":"$\\lfloor9/2\\rfloor=4$.","why":{"A":"Correct.","B":"","C":"","D":""}},{"id":"hp-t2","concept":"Cost","type":"MCQ","stem":"Cost of finding the second minimum of a min-heap:","options":["$O(1)$","$O(\\log n)$","$O(n)$","$O(n\\log n)$"],"key":[0],"diff":"easy","explain":"Smaller of the root children.","why":{"A":"Correct.","B":"","C":"","D":""}},{"id":"hp-t3","concept":"Size","type":"SA","stem":"Minimum elements in a heap of height 7?","num":{"ans":64,"tol":0},"diff":"easy","explain":"$2^6$."},{"id":"hp-t4","concept":"Operation","type":"MCQ","stem":"Insert 1 into min-heap `[2, 3, 4]`: result is","options":["`[1, 2, 4, 3]`","`[1, 3, 4, 2]`","`[2, 1, 4, 3]`","`[2, 3, 4, 1]`"],"key":[0],"diff":"easy","explain":"Append at index 3, parent index 1 (3): swap; parent 2 at index 0: swap. `[1, 2, 4, 3]`.","why":{"A":"Correct.","B":"","C":"","D":""}},{"id":"hp-t5","concept":"Heap sort","type":"MCQ","stem":"Which is true of heap sort?","options":["stable","$O(n^2)$ worst case","in place","$O(n)$ best case"],"key":[2],"diff":"easy","explain":"In place, unstable, always $n\\log n$.","why":{"A":"","B":"","C":"Correct.","D":""}},{"id":"hp-t6","concept":"Leaves","type":"SA","stem":"Index of the first leaf in a heap of 30 elements?","num":{"ans":15,"tol":0},"diff":"easy","explain":"$\\lfloor30/2\\rfloor$."}],"checklist":["I can run insert and delete_min by hand.","I know which child to swap with.","I can place extremes and cost them.","I know 0-indexed formulas.","I know the heap sort facts."],"cheat":[{"t":"co","kind":"formula","md":"Insert: append, sift-up. Delete: last to root, sift-down with better child. Both $O(\\log n)$."},{"t":"co","kind":"formula","md":"Opposite extreme: a leaf, $O(n)$. Second extreme: root child. Leaves from index $\\lfloor n/2\\rfloor$."},{"t":"co","kind":"formula","md":"Heap sort: build $O(n)$ + drain $n\\log n$; in place; not stable."}]};

/* Lesson frame: every lesson opens with its question and reason and closes with a memory line and a method. */
(function(F){PDSA.topics["heaps"].sections.forEach(function(s){var f=F[s.id];if(!f)throw new Error("no frame for "+s.id);
 var at=s.blocks.findIndex(function(b){return b.t==="co"&&(b.kind==="def"||b.kind==="formula")});
 s.blocks.splice(at<0?Math.min(1,s.blocks.length):at+1,0,f.w);s.blocks.unshift(f.q);s.blocks.push.apply(s.blocks,f.end)})})({
 "map": {
  "q": {
   "t": "p",
   "md": "**The question this lesson answers.** What problem does a heap solve?"
  },
  "w": {
   "t": "p",
   "md": "**Why it works.** Keeping only partial order is cheaper than full sorting and still gives the extreme item at once."
  },
  "end": [
   {
    "t": "co",
    "kind": "remember",
    "title": "Memory line",
    "md": "**Just enough order.**"
   }
  ]
 },
 "struct": {
  "q": {
   "t": "p",
   "md": "**The question this lesson answers.** How can a tree live in a plain array?"
  },
  "w": {
   "t": "p",
   "md": "**Why it works.** Because the tree is filled level by level with no gaps, positions follow from arithmetic and no links are needed."
  },
  "end": [
   {
    "t": "co",
    "kind": "remember",
    "title": "Memory line",
    "md": "**Children of i are at 2i+1 and 2i+2.**"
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
      "Check the shape: no gaps."
     ],
     [
      "2",
      "Find children and parent by index."
     ],
     [
      "3",
      "Check the order rule at every parent."
     ]
    ]
   }
  ]
 },
 "ins": {
  "q": {
   "t": "p",
   "md": "**The question this lesson answers.** Where does a new item go?"
  },
  "w": {
   "t": "p",
   "md": "**Why it works.** Adding at the end keeps the shape; only the path to the root can break the order."
  },
  "end": [
   {
    "t": "co",
    "kind": "remember",
    "title": "Memory line",
    "md": "**End, then up.**"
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
      "Put it at the end."
     ],
     [
      "2",
      "Compare with the parent."
     ],
     [
      "3",
      "Swap while it beats the parent."
     ]
    ]
   }
  ]
 },
 "del": {
  "q": {
   "t": "p",
   "md": "**The question this lesson answers.** How is the top item removed without leaving a hole?"
  },
  "w": {
   "t": "p",
   "md": "**Why it works.** Moving the last item to the root keeps the shape; only one downward path needs repair."
  },
  "end": [
   {
    "t": "co",
    "kind": "remember",
    "title": "Memory line",
    "md": "**Last to the top, then down.**"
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
      "Remove the root."
     ],
     [
      "2",
      "Move the last item there."
     ],
     [
      "3",
      "Swap with the better child until the order holds."
     ]
    ]
   }
  ]
 },
 "prop": {
  "q": {
   "t": "p",
   "md": "**The question this lesson answers.** Without sorting, where can a given item be?"
  },
  "w": {
   "t": "p",
   "md": "**Why it works.** The order rule relates only parents and children, which limits where extremes can sit and says nothing about siblings."
  },
  "end": [
   {
    "t": "co",
    "kind": "remember",
    "title": "Memory line",
    "md": "**Second best touches the root; the opposite extreme is a leaf.**"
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
      "Use the parent rule to narrow the positions."
     ],
     [
      "2",
      "Check leaves for the opposite extreme."
     ]
    ]
   }
  ]
 },
 "sort": {
  "q": {
   "t": "p",
   "md": "**The question this lesson answers.** How does a heap sort an array?"
  },
  "w": {
   "t": "p",
   "md": "**Why it works.** Building from the bottom is cheap because most nodes are near the leaves; each removal then places one item in its final position."
  },
  "end": [
   {
    "t": "co",
    "kind": "remember",
    "title": "Memory line",
    "md": "**Build, swap, shrink.**"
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
      "Build a max-heap from the last parent backwards."
     ],
     [
      "2",
      "Swap the root with the end."
     ],
     [
      "3",
      "Shrink the heap and sift down."
     ]
    ]
   }
  ]
 },
 "hub": {
  "q": {
   "t": "p",
   "md": "**The question this lesson answers.** Which heap cost or position is being asked?"
  },
  "w": {
   "t": "p",
   "md": "**Why it works.** Costs and positions are the two families of heap questions."
  },
  "end": [
   {
    "t": "co",
    "kind": "remember",
    "title": "Memory line",
    "md": "**Peek the top in O(1); insert and delete cost one path; finding any other item means scanning.**"
   }
  ]
 }
});

/* Heaps depth: a skip-ahead question per lesson and a tricky worked example before its memory line. */
(function(D){PDSA.topics["heaps"].sections.forEach(function(s){var d=D[s.id];if(!d)throw new Error("nothing for "+s.id);
 s.diagnostic=d.diagnostic;if(!d.tricky)return;var at=s.blocks.findIndex(function(b){return b.t==="co"&&b.title==="Memory line"});
 s.blocks.splice(at<0?s.blocks.length:at,0,d.tricky)})})({
 "map": {
  "diagnostic": {
   "type": "SA",
   "stem": "How many levels does a complete binary tree with 7 nodes have?",
   "num": {
    "ans": 3,
    "tol": 0
   },
   "explain": "Levels hold 1, 2 and 4 nodes.",
   "id": "hp-d-map",
   "concept": "Quick check",
   "diff": "medium",
   "sec": "map"
  },
  "tricky": null
 },
 "struct": {
  "diagnostic": {
   "type": "SA",
   "stem": "0-indexed: what is the index of the right child of index 3?",
   "num": {
    "ans": 8,
    "tol": 0
   },
   "explain": "$2\\cdot3+2=8$.",
   "id": "hp-d-struct",
   "concept": "Quick check",
   "diff": "medium",
   "sec": "struct"
  },
  "tricky": {
   "t": "ex",
   "level": "tricky",
   "title": "A heap need not be sorted",
   "problem": "Is $[1,5,2,9,6,3]$ a min-heap?",
   "asked": "Yes or no.",
   "idea": "Compare each element only with its parent.",
   "steps": [
    "1 is not greater than 5 or 2.",
    "5 is not greater than 9 or 6.",
    "2 is not greater than 3."
   ],
   "ans": "Yes, although the list is not sorted.",
   "mistake": "Rejecting it because 5 comes before 2."
  }
 },
 "ins": {
  "diagnostic": {
   "type": "MCQ",
   "stem": "Insert 0 into the min-heap $[1,3,2]$. The result is",
   "options": [
    "$[0,1,2,3]$",
    "$[0,1,3,2]$",
    "$[1,3,2,0]$"
   ],
   "key": [
    0
   ],
   "explain": "0 sifts up past 3 and then past 1.",
   "id": "hp-d-ins",
   "concept": "Quick check",
   "diff": "medium",
   "sec": "ins"
  },
  "tricky": {
   "t": "ex",
   "level": "tricky",
   "title": "Two ways to build, two arrays",
   "problem": "Build a min-heap from $3,2,1$ by inserting one at a time, and by sifting down from the bottom. Are the arrays equal?",
   "asked": "Both arrays.",
   "idea": "Different procedures may give different valid heaps.",
   "steps": [
    "Inserting: $[3]$, then $[2,3]$, then $[1,3,2]$.",
    "Bottom-up on $[3,2,1]$: the root swaps with 1, giving $[1,2,3]$."
   ],
   "ans": "$[1,3,2]$ and $[1,2,3]$: both are valid heaps.",
   "mistake": "Assuming there is only one heap for a set of keys."
  }
 },
 "del": {
  "diagnostic": {
   "type": "MCQ",
   "stem": "Delete the minimum from $[1,2,3,4]$. The result is",
   "options": [
    "$[2,4,3]$",
    "$[2,3,4]$",
    "$[4,2,3]$"
   ],
   "key": [
    0
   ],
   "explain": "4 moves to the root and swaps with the smaller child 2.",
   "id": "hp-d-del",
   "concept": "Quick check",
   "diff": "medium",
   "sec": "del"
  },
  "tricky": {
   "t": "ex",
   "level": "tricky",
   "title": "Swap with the smaller child",
   "problem": "Delete the minimum from $[1,5,2,9,6,3]$.",
   "asked": "The new array.",
   "idea": "The element sinking must swap with the smaller of its children.",
   "steps": [
    "Move 3 to the root: $[3,5,2,9,6]$.",
    "The children are 5 and 2; swap with 2.",
    "3 now has no child, so stop."
   ],
   "ans": "$[2,5,3,9,6]$",
   "mistake": "Swapping with the left child 5, which would put 5 above 2."
  }
 },
 "prop": {
  "diagnostic": {
   "type": "MCQ",
   "stem": "Where can the largest element of a min-heap be?",
   "options": [
    "in a leaf",
    "at the root",
    "only at the last index"
   ],
   "key": [
    0
   ],
   "explain": "Any element with a child is no larger than that child.",
   "id": "hp-d-prop",
   "concept": "Quick check",
   "diff": "medium",
   "sec": "prop"
  },
  "tricky": {
   "t": "ex",
   "level": "tricky",
   "title": "The third smallest is not fixed",
   "problem": "Is $[1,2,5,3]$ a min-heap, and at what depth is its third smallest element? (The root has depth 0.)",
   "asked": "A check and a depth.",
   "idea": "The rule only orders parents and children.",
   "steps": [
    "1 is above 2 and 5; 2 is above 3.",
    "The third smallest is 3, at index 3.",
    "Index 3 is two steps below the root."
   ],
   "ans": "Yes; depth 2.",
   "mistake": "Assuming the third smallest must be a child of the root."
  }
 },
 "sort": {
  "diagnostic": {
   "type": "MCQ",
   "stem": "After building a max-heap, the first step of heap sort is to",
   "options": [
    "swap the root with the last element",
    "delete the last element",
    "sort the left subtree"
   ],
   "key": [
    0
   ],
   "explain": "The maximum moves to its final place.",
   "id": "hp-d-sort",
   "concept": "Quick check",
   "diff": "medium",
   "sec": "sort"
  },
  "tricky": {
   "t": "ex",
   "level": "tricky",
   "title": "The wrong kind of heap",
   "problem": "Heap sort's swap-and-shrink steps are run with a **min**-heap on $3,1,2$, filling the array from the end. What order results?",
   "asked": "The final array.",
   "idea": "Each step places the current top at the end of the unsorted part.",
   "steps": [
    "The minimum 1 goes to the last place.",
    "Then 2 goes before it.",
    "Then 3 goes first."
   ],
   "ans": "$[3,2,1]$: decreasing order.",
   "mistake": "Expecting increasing order from a min-heap."
  }
 },
 "hub": {
  "diagnostic": {
   "type": "MCQ",
   "stem": "Reading the smallest item of a min-heap costs",
   "options": [
    "$O(1)$",
    "$O(\\log n)$",
    "$O(n)$"
   ],
   "key": [
    0
   ],
   "explain": "It is at the root.",
   "id": "hp-d-hub",
   "concept": "Quick check",
   "diff": "medium",
   "sec": "hub"
  },
  "tricky": null
 }
});

/* Tips and tricks boxes. */
(function(T){PDSA.topics["heaps"].sections.forEach(function(s){if(!T[s.id])return;
  var at=s.blocks.findIndex(function(b){return b.t==="co"&&b.kind==="remember"});if(at<0)at=s.blocks.length;
  s.blocks.splice(at,0,T[s.id])})})({
 "struct": {
  "t": "co",
  "kind": "tip",
  "title": "Tips and tricks",
  "md": "- Draw the array level by level in groups of 1, 2, 4, 8. The tree appears at once.\n- To test a heap, compare each element from index 1 with its parent at $\\lfloor(i-1)/2\\rfloor$.\n- Check the indexing: starting at 0 the children are $2i+1$ and $2i+2$."
 },
 "del": {
  "t": "co",
  "kind": "tip",
  "title": "Tips and tricks",
  "md": "- Move the **last** element to the root, not a child of the root.\n- In every swap pick the better child first, then compare it with the moving element.\n- Count the elements afterwards: one delete removes exactly one."
 }
});

/* Everyday pictures for the idea. */
(function(A){PDSA.topics["heaps"].sections.forEach(function(s){if(A[s.id])s.blocks.splice(1,0,A[s.id])})})({
 "ins": {
  "t": "co",
  "kind": "analogy",
  "title": "Picture it",
  "md": "A new employee starts at the bottom and is promoted while they outrank their manager."
 },
 "del": {
  "t": "co",
  "kind": "analogy",
  "title": "Picture it",
  "md": "The top post falls vacant: the last person is placed there and moves down until nobody below deserves the post more."
 },
 "prop": {
  "t": "co",
  "kind": "analogy",
  "title": "Picture it",
  "md": "In a knockout tree the champion is at the top, but the weakest player can only be someone who beat nobody, that is, at a leaf."
 },
 "sort": {
  "t": "co",
  "kind": "analogy",
  "title": "Picture it",
  "md": "Repeatedly taking the winner off the podium and placing them at the end of the line."
 }
});

/* New words and explain-it-back, one per lesson. */
(function(W){PDSA.topics["heaps"].sections.forEach(function(s){var w=W[s.id];if(!w)return;
  s.blocks.splice(1,0,w[0]);
  var at=s.blocks.findIndex(function(b){return b.t==="co"&&b.kind==="remember"});if(at<0)at=s.blocks.length;
  s.blocks.splice(at,0,w[1])})})({
 "struct": [
  {
   "t": "table",
   "head": [
    "New word",
    "Meaning"
   ],
   "rows": [
    [
     "**complete tree**",
     "levels filled from left to right with no gaps"
    ],
    [
     "**heap order**",
     "every parent is at least as good as its children"
    ],
    [
     "**index**",
     "the position of a node in the array"
    ]
   ]
  },
  {
   "t": "back",
   "q": "Why can a heap be stored in an array without pointers?",
   "a": "The tree is complete, so positions have no gaps and parent and child indices follow from arithmetic."
  }
 ],
 "ins": [
  {
   "t": "table",
   "head": [
    "New word",
    "Meaning"
   ],
   "rows": [
    [
     "**sift up**",
     "swap with the parent while out of order"
    ],
    [
     "**last position**",
     "the next free slot of the array"
    ],
    [
     "**path to the root**",
     "the only nodes an insertion can move"
    ]
   ]
  },
  {
   "t": "back",
   "q": "Why does insertion cost $O(\\log n)$?",
   "a": "The new value moves only along one path to the root, whose length is the height of the tree."
  }
 ],
 "del": [
  {
   "t": "table",
   "head": [
    "New word",
    "Meaning"
   ],
   "rows": [
    [
     "**root**",
     "the smallest (or largest) item"
    ],
    [
     "**sift down**",
     "swap with the better child while out of order"
    ],
    [
     "**better child**",
     "the smaller one in a min-heap, the larger in a max-heap"
    ]
   ]
  },
  {
   "t": "back",
   "q": "Why swap with the better child?",
   "a": "The child that moves up becomes the parent of the other child, so it must be at least as good as it."
  }
 ],
 "prop": [
  {
   "t": "table",
   "head": [
    "New word",
    "Meaning"
   ],
   "rows": [
    [
     "**second best**",
     "always a child of the root"
    ],
    [
     "**leaf range**",
     "indices $\\lfloor n/2\\rfloor$ to $n-1$"
    ],
    [
     "**k-th element**",
     "can be at depth at most $k-1$"
    ]
   ]
  },
  {
   "t": "back",
   "q": "Why is the largest element of a min-heap always a leaf?",
   "a": "Any element with a child is smaller than that child, so it cannot be the largest (with distinct values)."
  }
 ],
 "sort": [
  {
   "t": "table",
   "head": [
    "New word",
    "Meaning"
   ],
   "rows": [
    [
     "**heapify**",
     "turning an array into a heap from the bottom up"
    ],
    [
     "**in place**",
     "using only constant extra memory"
    ],
    [
     "**stable**",
     "equal items keep their original order"
    ]
   ]
  },
  {
   "t": "back",
   "q": "Why is building a heap bottom-up only $O(n)$?",
   "a": "Most nodes are near the bottom and can move only a short way; the total of all those distances grows linearly."
  }
 ]
});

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
 "topic": "heaps",
 "edit": {
  "sort": {
   "blocks": [
    {
     "keep": "**The question this lesson answers.** Ho"
    },
    {
     "keep": "turning an array into a heap from the bo"
    },
    {
     "keep": "Repeatedly taking the winner off the pod"
    },
    {
     "keep": "**Build-heap.** Given any array, we can "
    },
    {
     "keep": "**Why it works.** Building from the bott"
    },
    {
     "keep": "Start: the array `[4, 10, 3, 5, 1, 8, 7]"
    },
    {
     "keep": "**Why $O(n)$, not $O(n\\log n)$?** A node"
    },
    {
     "keep": "def heap_sort(a):\n    n = len(a)\n    for"
    },
    {
     "t": "trace",
     "title": "Full heap sort of [3, 9, 2, 7, 5]",
     "head": [
      "step",
      "heap part",
      "sorted tail"
     ],
     "rows": [
      [
       "build: sift index 1",
       "[3, 9, 2, 7, 5]",
       "-"
      ],
      [
       "build: sift index 0",
       "[9, 7, 2, 3, 5]",
       "-"
      ],
      [
       "round 1: move 9 to index 4, heap [5, 7, 2, 3] → sift root",
       "[7, 5, 2, 3]",
       "[9]"
      ],
      [
       "round 2: move 7 to index 3, heap [3, 5, 2] → sift root",
       "[5, 3, 2]",
       "[7, 9]"
      ],
      [
       "round 3: move 5 to index 2, heap [2, 3] → sift root",
       "[3, 2]",
       "[5, 7, 9]"
      ],
      [
       "round 4: move 3 to index 1, heap [2] → sift root",
       "[2]",
       "[3, 5, 7, 9]"
      ]
     ],
     "stepper": true,
     "noteLast": false,
     "foot": "One element is left in the heap, so the array is sorted: **[2, 3, 5, 7, 9]**."
    },
    {
     "t": "back",
     "q": "In round 1, why must the heap shrink before sifting the new root down?",
     "a": "The largest item now sits at the end in its final place. If it stayed inside the heap, sift-down would pull it back to the top."
    },
    {
     "keep": "**Cost.** Build-heap $O(n)$ plus $n-1$ r"
    },
    {
     "keep": "Heap sort is **not stable**. Equal keys "
    },
    {
     "keep": "$O(n)$ stack in the worst case ($O(\\log "
    },
    {
     "keep": "$O(n\\log n)$ irrespective of the input"
    },
    {
     "keep": "Build-heap total swaps in this example: "
    },
    {
     "keep": "Heap part `[4, 5, 8, 1]`: children of 4 "
    },
    {
     "keep": "A heap has 100 elements, 0-indexed. Inde"
    },
    {
     "keep": "it is $O(n)$ (a loop of $n$ separate ins"
    },
    {
     "keep": "**Mnemonic \"BUILD then DRAIN\":** build a"
    },
    {
     "keep": "Heap sort's swap-and-shrink steps are ru"
    },
    {
     "keep": "Most nodes are near the bottom and can m"
    },
    {
     "keep": "**Build, swap, shrink.**"
    },
    {
     "keep": "Build a max-heap from the last parent ba"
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
 "topic": "heaps",
 "ops": [
  [
   "struct",
   "replace",
   "Index 4 holds 7",
   [
    {
     "t": "fig",
     "heap": [
      3,
      7,
      11,
      16,
      9,
      22,
      28,
      19,
      20
     ],
     "caption": "The min-heap `[3, 7, 11, 16, 9, 22, 28, 19, 20]` as a tree and as an array. Index 4 holds 9; its parent is index $\\lfloor 3/2\\rfloor=1$ (value 7)."
    }
   ]
  ],
  [
   "struct",
   "replace",
   "\"opt\":{\"hl\":[1,4]}",
   [
    {
     "t": "fig",
     "arr": [
      3,
      7,
      11,
      16,
      9,
      22,
      28,
      19,
      20
     ],
     "opt": {
      "hl": [
       1,
       4
      ]
     }
    }
   ]
  ],
  [
   "struct",
   "replace",
   "Find the bad pair",
   [
    {
     "t": "ex",
     "level": "exam",
     "title": "Find the bad pair",
     "problem": "Which pair breaks the min-heap rule in `[3, 5, 4, 9, 12, 16, 10, 7]`?",
     "asked": "The violating parent and child.",
     "idea": "Compare every child with its parent, down to the last index.",
     "steps": [
      "Index 7 holds 7. Its parent is index $\\lfloor 6/2\\rfloor=3$, which holds 9.",
      "The child 7 is smaller than its parent 9."
     ],
     "ans": "indices 3 and 7",
     "mistake": "Stopping after the first few levels."
    }
   ]
  ],
  [
   "ins",
   "replace",
   "Insert 18 into the PYQ array",
   [
    {
     "t": "trace",
     "title": "Insert 12 into a min-heap",
     "head": [
      "step",
      "array",
      "action"
     ],
     "rows": [
      [
       "0",
       "[10, 18, 14, 25, 31, 29, 22, 27, 40]",
       "start"
      ],
      [
       "1",
       "[10, 18, 14, 25, 31, 29, 22, 27, 40, 12]",
       "append at index 9"
      ],
      [
       "2",
       "[10, 12, 14, 25, 18, 29, 22, 27, 40, 31]",
       "swap with 31, then with 18; stop below 10"
      ]
     ],
     "stepper": false,
     "noteLast": false
    }
   ]
  ],
  [
   "del",
   "replace",
   "delete_min on [2, 5, 10",
   [
    {
     "t": "frames",
     "title": "delete_min on [3, 7, 11, 16, 9, 22, 28, 19, 20]",
     "frames": [
      {
       "fig": {
        "heap": [
         3,
         7,
         11,
         16,
         9,
         22,
         28,
         19,
         20
        ]
       },
       "text": "**Start.** The minimum is `3` at index 0."
      },
      {
       "fig": {
        "heap": [
         20,
         7,
         11,
         16,
         9,
         22,
         28,
         19
        ],
        "opt": {
         "hl": [
          0
         ]
        }
       },
       "text": "Remove 3 and move the **last** item, 20, to the root. The shape stays complete."
      },
      {
       "fig": {
        "heap": [
         7,
         20,
         11,
         16,
         9,
         22,
         28,
         19
        ],
        "opt": {
         "hl": [
          1
         ]
        }
       },
       "text": "20 is larger than its smaller child 7: **swap**."
      },
      {
       "fig": {
        "heap": [
         7,
         9,
         11,
         16,
         20,
         22,
         28,
         19
        ],
        "opt": {
         "hl": [
          4
         ]
        }
       },
       "text": "20 is larger than its smaller child 9: **swap**."
      },
      {
       "fig": {
        "heap": [
         7,
         9,
         11,
         16,
         20,
         22,
         28,
         19
        ]
       },
       "text": "No child is smaller. Result: `[7, 9, 11, 16, 20, 22, 28, 19]`."
      }
     ]
    }
   ]
  ],
  [
   "del",
   "replace",
   "Two operations in a row",
   [
    {
     "t": "ex",
     "level": "exam",
     "title": "Two operations in a row",
     "problem": "Min-heap `[4, 9, 25, 60, 41, 31, 27, 70]`: `delete_min`, then `insert(8)`.",
     "asked": "The final array.",
     "idea": "Finish the first operation completely before starting the second.",
     "steps": [
      "delete_min: the last item 70 moves to the root and sinks, swapping with the smaller child each time.",
      "After the delete: `[9, 41, 25, 60, 70, 31, 27]`.",
      "insert(8): append it, then swap upwards while it is smaller than its parent."
     ],
     "ans": "[8, 9, 25, 41, 70, 31, 27, 60]",
     "mistake": "Inserting before the delete has finished sinking."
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
})("heaps", [
 ["ins", "replace", "frames", "Insert 3 into", [{"t":"frames","title":"Insert 3 into the min-heap [5, 8, 11, 15, 20]","algo":{"name":"heap_insert","start":[5,8,11,15,20],"x":3},"frames":[
  {"fig":{"heap":[5,8,11,15,20]},"text":"A valid min-heap `[5, 8, 11, 15, 20]`. We will insert **3**.","metrics":[["Current operation","Start"],["Heap size","5"],["Root (min)","5"]],"sync":{"type":"heap","items":[5,8,11,15,20]}},
  {"fig":{"heap":[5,8,11,15,20,3]},"text":"Put **3** in the first empty slot, index 5, so the tree stays complete. Only this spot can break the heap rule.","metrics":[["Current operation","Append 3"],["Heap size","6"],["Root (min)","5"]],"sync":{"type":"heap","items":[5,8,11,15,20,3],"act":[5]},"act":[5]},
  {"fig":{"heap":[5,8,11,15,20,3]},"text":"The child 3 is smaller than its parent 11 (index 2), so the min-heap rule is broken: **swap**.","metrics":[["Current operation","Compare 3 < 11"],["Heap size","6"],["Root (min)","5"]],"sync":{"type":"heap","items":[5,8,11,15,20,3],"act":[5,2]},"act":[5,2],"link":[[5,2]]},
  {"fig":{"heap":[5,8,3,15,20,11]},"text":"3 moved up to index 2. Check it against its new parent.","metrics":[["Current operation","Swap i=2 and i=5"],["Heap size","6"],["Root (min)","5"]],"sync":{"type":"heap","items":[5,8,3,15,20,11],"act":[2]},"act":[2]},
  {"fig":{"heap":[5,8,3,15,20,11]},"text":"The child 3 is smaller than its parent 5 (index 0), so the min-heap rule is broken: **swap**.","metrics":[["Current operation","Compare 3 < 5"],["Heap size","6"],["Root (min)","5"]],"sync":{"type":"heap","items":[5,8,3,15,20,11],"act":[2,0]},"act":[2,0],"link":[[2,0]]},
  {"fig":{"heap":[3,8,5,15,20,11]},"text":"3 moved up to index 0. Check it against its new parent.","metrics":[["Current operation","Swap i=0 and i=2"],["Heap size","6"],["Root (min)","3"]],"sync":{"type":"heap","items":[3,8,5,15,20,11],"act":[0]},"act":[0]},
  {"fig":{"heap":[3,8,5,15,20,11]},"text":"Heap restored: `[3, 8, 5, 15, 20, 11]`. The new value reached the root.","metrics":[["Current operation","Done"],["Heap size","6"],["Root (min)","3"]],"sync":{"type":"heap","items":[3,8,5,15,20,11],"act":[0]},"act":[0]}
 ]}]],
 ["del", "replace", "frames", "delete_min on", [{"t":"frames","title":"delete_min on [3, 7, 11, 16, 9, 22, 28, 19, 20]","algo":{"name":"heap_delete","start":[3,7,11,16,9,22,28,19,20]},"frames":[
  {"fig":{"heap":[3,7,11,16,9,22,28,19,20]},"text":"A valid min-heap. `delete_min` must return the root **3**.","metrics":[["Current operation","Start"],["Heap size","9"],["Root (min)","3"]],"sync":{"type":"heap","items":[3,7,11,16,9,22,28,19,20],"act":[0]},"act":[0]},
  {"fig":{"heap":[3,7,11,16,9,22,28,19,20]},"text":"The root leaves a hole. We fill it with the **last** element, 20, so no gap appears in the array.","metrics":[["Current operation","Remove root 3"],["Heap size","9"],["Root (min)","3"]],"sync":{"type":"heap","items":[3,7,11,16,9,22,28,19,20],"act":[0,8]},"act":[0,8],"link":[[0,8]]},
  {"fig":{"heap":[20,7,11,16,9,22,28,19]},"text":"The array shrinks to 8 items. The shape is complete, but the new root may be too big.","metrics":[["Current operation","Move 20 to root"],["Heap size","8"],["Root (min)","20"]],"sync":{"type":"heap","items":[20,7,11,16,9,22,28,19],"act":[0]},"act":[0]},
  {"fig":{"heap":[20,7,11,16,9,22,28,19]},"text":"Children of 20: 7 and 11. The smaller child 7 beats the parent, so **swap** them.","metrics":[["Current operation","Compare 20 with 7"],["Heap size","8"],["Root (min)","20"]],"sync":{"type":"heap","items":[20,7,11,16,9,22,28,19],"act":[0,1]},"act":[0,1],"link":[[0,1]]},
  {"fig":{"heap":[7,20,11,16,9,22,28,19]},"text":"7 rose to index 0; 20 sank to index 1. Keep checking it.","metrics":[["Current operation","Swap i=0 and i=1"],["Heap size","8"],["Root (min)","7"]],"sync":{"type":"heap","items":[7,20,11,16,9,22,28,19],"act":[1]},"act":[1]},
  {"fig":{"heap":[7,20,11,16,9,22,28,19]},"text":"Children of 20: 16 and 9. The smaller child 9 beats the parent, so **swap** them.","metrics":[["Current operation","Compare 20 with 9"],["Heap size","8"],["Root (min)","7"]],"sync":{"type":"heap","items":[7,20,11,16,9,22,28,19],"act":[1,4]},"act":[1,4],"link":[[1,4]]},
  {"fig":{"heap":[7,9,11,16,20,22,28,19]},"text":"9 rose to index 1; 20 sank to index 4. Keep checking it.","metrics":[["Current operation","Swap i=1 and i=4"],["Heap size","8"],["Root (min)","7"]],"sync":{"type":"heap","items":[7,9,11,16,20,22,28,19],"act":[4]},"act":[4]},
  {"fig":{"heap":[7,9,11,16,20,22,28,19]},"text":"20 has no children inside the heap, so sift-down stops.","metrics":[["Current operation","20 is a leaf"],["Heap size","8"],["Root (min)","7"]],"sync":{"type":"heap","items":[7,9,11,16,20,22,28,19],"act":[4]},"act":[4]},
  {"fig":{"heap":[7,9,11,16,20,22,28,19]},"text":"Done: `[7, 9, 11, 16, 20, 22, 28, 19]`. The new minimum **7** is back at the root.","metrics":[["Current operation","Returned 3"],["Heap size","8"],["Root (min)","7"]],"sync":{"type":"heap","items":[7,9,11,16,20,22,28,19],"act":[0]},"act":[0]}
 ]}]],
 ["sort", "replace", "frames", "Build a max-heap", [{"t":"frames","title":"Build a max-heap from [4, 10, 3, 5, 1, 8, 7]","algo":{"name":"heap_build","start":[4,10,3,5,1,8,7]},"frames":[
  {"fig":{"heap":[4,10,3,5,1,8,7]},"text":"This array is **not** a heap yet. Leaves are already tiny heaps, so we begin at the last internal node, index 2.","metrics":[["Current operation","Start"],["Heap size","7"],["Root (max)","4"]],"sync":{"type":"heap","items":[4,10,3,5,1,8,7],"act":[2]},"act":[2]},
  {"fig":{"heap":[4,10,3,5,1,8,7]},"text":"Both subtrees under index 2 are max-heaps. Now push **3** down to where it belongs.","metrics":[["Current operation","Sift down i=2"],["Heap size","7"],["Root (max)","4"]],"sync":{"type":"heap","items":[4,10,3,5,1,8,7],"act":[2]},"act":[2]},
  {"fig":{"heap":[4,10,3,5,1,8,7]},"text":"Children of 3: 8 and 7. The larger child 8 beats the parent, so **swap** them.","metrics":[["Current operation","Compare 3 with 8"],["Heap size","7"],["Root (max)","4"]],"sync":{"type":"heap","items":[4,10,3,5,1,8,7],"act":[2,5]},"act":[2,5],"link":[[2,5]]},
  {"fig":{"heap":[4,10,8,5,1,3,7]},"text":"8 rose to index 2; 3 sank to index 5. Keep checking it.","metrics":[["Current operation","Swap i=2 and i=5"],["Heap size","7"],["Root (max)","4"]],"sync":{"type":"heap","items":[4,10,8,5,1,3,7],"act":[5]},"act":[5]},
  {"fig":{"heap":[4,10,8,5,1,3,7]},"text":"3 has no children inside the heap, so sift-down stops.","metrics":[["Current operation","3 is a leaf"],["Heap size","7"],["Root (max)","4"]],"sync":{"type":"heap","items":[4,10,8,5,1,3,7],"act":[5]},"act":[5]},
  {"fig":{"heap":[4,10,8,5,1,3,7]},"text":"Both subtrees under index 1 are max-heaps. Now push **10** down to where it belongs.","metrics":[["Current operation","Sift down i=1"],["Heap size","7"],["Root (max)","4"]],"sync":{"type":"heap","items":[4,10,8,5,1,3,7],"act":[1]},"act":[1]},
  {"fig":{"heap":[4,10,8,5,1,3,7]},"text":"Children of 10: 5 and 1. Neither beats it, so the rule holds and sift-down stops.","metrics":[["Current operation","10 is in place"],["Heap size","7"],["Root (max)","4"]],"sync":{"type":"heap","items":[4,10,8,5,1,3,7],"act":[1]},"act":[1]},
  {"fig":{"heap":[4,10,8,5,1,3,7]},"text":"Both subtrees under index 0 are max-heaps. Now push **4** down to where it belongs.","metrics":[["Current operation","Sift down i=0"],["Heap size","7"],["Root (max)","4"]],"sync":{"type":"heap","items":[4,10,8,5,1,3,7],"act":[0]},"act":[0]},
  {"fig":{"heap":[4,10,8,5,1,3,7]},"text":"Children of 4: 10 and 8. The larger child 10 beats the parent, so **swap** them.","metrics":[["Current operation","Compare 4 with 10"],["Heap size","7"],["Root (max)","4"]],"sync":{"type":"heap","items":[4,10,8,5,1,3,7],"act":[0,1]},"act":[0,1],"link":[[0,1]]},
  {"fig":{"heap":[10,4,8,5,1,3,7]},"text":"10 rose to index 0; 4 sank to index 1. Keep checking it.","metrics":[["Current operation","Swap i=0 and i=1"],["Heap size","7"],["Root (max)","10"]],"sync":{"type":"heap","items":[10,4,8,5,1,3,7],"act":[1]},"act":[1]},
  {"fig":{"heap":[10,4,8,5,1,3,7]},"text":"Children of 4: 5 and 1. The larger child 5 beats the parent, so **swap** them.","metrics":[["Current operation","Compare 4 with 5"],["Heap size","7"],["Root (max)","10"]],"sync":{"type":"heap","items":[10,4,8,5,1,3,7],"act":[1,3]},"act":[1,3],"link":[[1,3]]},
  {"fig":{"heap":[10,5,8,4,1,3,7]},"text":"5 rose to index 1; 4 sank to index 3. Keep checking it.","metrics":[["Current operation","Swap i=1 and i=3"],["Heap size","7"],["Root (max)","10"]],"sync":{"type":"heap","items":[10,5,8,4,1,3,7],"act":[3]},"act":[3]},
  {"fig":{"heap":[10,5,8,4,1,3,7]},"text":"4 has no children inside the heap, so sift-down stops.","metrics":[["Current operation","4 is a leaf"],["Heap size","7"],["Root (max)","10"]],"sync":{"type":"heap","items":[10,5,8,4,1,3,7],"act":[3]},"act":[3]},
  {"fig":{"heap":[10,5,8,4,1,3,7]},"text":"Every internal node is fixed: `[10, 5, 8, 4, 1, 3, 7]` is a max-heap, built bottom-up in $O(n)$ total.","metrics":[["Current operation","Heap built"],["Heap size","7"],["Root (max)","10"]],"sync":{"type":"heap","items":[10,5,8,4,1,3,7],"act":[0]},"act":[0]}
 ]}]],
 ["sort", "after", "trace", "After build-heap the max", [{"t":"p","md":"**Now drain it.** Swap the root with the last heap slot, shrink the heap by one, and sift the new root down. The `heap | sorted` boundary moves one step left each round."},
 {"t":"frames","title":"Heap Sort: drain the max-heap [10, 5, 8, 4, 1, 3, 7]","algo":{"name":"heap_sort","start":[10,5,8,4,1,3,7]},"frames":[
  {"fig":{"heap":[10,5,8,4,1,3,7]},"text":"A max-heap: the largest value **10** is at the root. The sorted part on the right is still empty.","metrics":[["Current operation","Start"],["Heap size","7"],["Largest left","10"]],"sync":{"type":"heap","items":[10,5,8,4,1,3,7],"act":[0],"split":7},"act":[0]},
  {"fig":{"heap":[10,5,8,4,1,3,7]},"text":"**10** is the largest left, so its final place is index 6. Swap it there.","metrics":[["Current operation","Swap root with i=6"],["Heap size","7"],["Largest left","10"]],"sync":{"type":"heap","items":[10,5,8,4,1,3,7],"act":[0,6],"split":7},"act":[0,6],"link":[[0,6]]},
  {"fig":{"heap":[7,5,8,4,1,3,10]},"text":"10 is fixed (green). The heap shrinks to 6 items; the new root may break the rule.","metrics":[["Current operation","10 is sorted"],["Heap size","6"],["Largest left","7"]],"sync":{"type":"heap","items":[7,5,8,4,1,3,10],"act":[0],"split":6,"done":[6]},"act":[0],"done":[6]},
  {"fig":{"heap":[7,5,8,4,1,3,10]},"text":"Children of 7: 5 and 8. The larger child 8 beats the parent, so **swap** them.","metrics":[["Current operation","Compare 7 with 8"],["Heap size","6"],["Largest left","7"]],"sync":{"type":"heap","items":[7,5,8,4,1,3,10],"act":[0,2],"split":6,"done":[6]},"act":[0,2],"link":[[0,2]],"done":[6]},
  {"fig":{"heap":[8,5,7,4,1,3,10]},"text":"8 rose to index 0; 7 sank to index 2. Keep checking it.","metrics":[["Current operation","Swap i=0 and i=2"],["Heap size","6"],["Largest left","8"]],"sync":{"type":"heap","items":[8,5,7,4,1,3,10],"act":[2],"split":6,"done":[6]},"act":[2],"done":[6]},
  {"fig":{"heap":[8,5,7,4,1,3,10]},"text":"Children of 7: 3. Neither beats it, so the rule holds and sift-down stops.","metrics":[["Current operation","7 is in place"],["Heap size","6"],["Largest left","8"]],"sync":{"type":"heap","items":[8,5,7,4,1,3,10],"act":[2],"split":6,"done":[6]},"act":[2],"done":[6]},
  {"fig":{"heap":[8,5,7,4,1,3,10]},"text":"**8** is the largest left, so its final place is index 5. Swap it there.","metrics":[["Current operation","Swap root with i=5"],["Heap size","6"],["Largest left","8"]],"sync":{"type":"heap","items":[8,5,7,4,1,3,10],"act":[0,5],"split":6,"done":[6]},"act":[0,5],"link":[[0,5]],"done":[6]},
  {"fig":{"heap":[3,5,7,4,1,8,10]},"text":"8 is fixed (green). The heap shrinks to 5 items; the new root may break the rule.","metrics":[["Current operation","8 is sorted"],["Heap size","5"],["Largest left","3"]],"sync":{"type":"heap","items":[3,5,7,4,1,8,10],"act":[0],"split":5,"done":[5,6]},"act":[0],"done":[5,6]},
  {"fig":{"heap":[3,5,7,4,1,8,10]},"text":"Children of 3: 5 and 7. The larger child 7 beats the parent, so **swap** them.","metrics":[["Current operation","Compare 3 with 7"],["Heap size","5"],["Largest left","3"]],"sync":{"type":"heap","items":[3,5,7,4,1,8,10],"act":[0,2],"split":5,"done":[5,6]},"act":[0,2],"link":[[0,2]],"done":[5,6]},
  {"fig":{"heap":[7,5,3,4,1,8,10]},"text":"7 rose to index 0; 3 sank to index 2. Keep checking it.","metrics":[["Current operation","Swap i=0 and i=2"],["Heap size","5"],["Largest left","7"]],"sync":{"type":"heap","items":[7,5,3,4,1,8,10],"act":[2],"split":5,"done":[5,6]},"act":[2],"done":[5,6]},
  {"fig":{"heap":[7,5,3,4,1,8,10]},"text":"3 has no children inside the heap, so sift-down stops.","metrics":[["Current operation","3 is a leaf"],["Heap size","5"],["Largest left","7"]],"sync":{"type":"heap","items":[7,5,3,4,1,8,10],"act":[2],"split":5,"done":[5,6]},"act":[2],"done":[5,6]},
  {"fig":{"heap":[7,5,3,4,1,8,10]},"text":"**7** is the largest left, so its final place is index 4. Swap it there.","metrics":[["Current operation","Swap root with i=4"],["Heap size","5"],["Largest left","7"]],"sync":{"type":"heap","items":[7,5,3,4,1,8,10],"act":[0,4],"split":5,"done":[5,6]},"act":[0,4],"link":[[0,4]],"done":[5,6]},
  {"fig":{"heap":[1,5,3,4,7,8,10]},"text":"7 is fixed (green). The heap shrinks to 4 items; the new root may break the rule.","metrics":[["Current operation","7 is sorted"],["Heap size","4"],["Largest left","1"]],"sync":{"type":"heap","items":[1,5,3,4,7,8,10],"act":[0],"split":4,"done":[4,5,6]},"act":[0],"done":[4,5,6]},
  {"fig":{"heap":[1,5,3,4,7,8,10]},"text":"Children of 1: 5 and 3. The larger child 5 beats the parent, so **swap** them.","metrics":[["Current operation","Compare 1 with 5"],["Heap size","4"],["Largest left","1"]],"sync":{"type":"heap","items":[1,5,3,4,7,8,10],"act":[0,1],"split":4,"done":[4,5,6]},"act":[0,1],"link":[[0,1]],"done":[4,5,6]},
  {"fig":{"heap":[5,1,3,4,7,8,10]},"text":"5 rose to index 0; 1 sank to index 1. Keep checking it.","metrics":[["Current operation","Swap i=0 and i=1"],["Heap size","4"],["Largest left","5"]],"sync":{"type":"heap","items":[5,1,3,4,7,8,10],"act":[1],"split":4,"done":[4,5,6]},"act":[1],"done":[4,5,6]},
  {"fig":{"heap":[5,1,3,4,7,8,10]},"text":"Children of 1: 4. The larger child 4 beats the parent, so **swap** them.","metrics":[["Current operation","Compare 1 with 4"],["Heap size","4"],["Largest left","5"]],"sync":{"type":"heap","items":[5,1,3,4,7,8,10],"act":[1,3],"split":4,"done":[4,5,6]},"act":[1,3],"link":[[1,3]],"done":[4,5,6]},
  {"fig":{"heap":[5,4,3,1,7,8,10]},"text":"4 rose to index 1; 1 sank to index 3. Keep checking it.","metrics":[["Current operation","Swap i=1 and i=3"],["Heap size","4"],["Largest left","5"]],"sync":{"type":"heap","items":[5,4,3,1,7,8,10],"act":[3],"split":4,"done":[4,5,6]},"act":[3],"done":[4,5,6]},
  {"fig":{"heap":[5,4,3,1,7,8,10]},"text":"1 has no children inside the heap, so sift-down stops.","metrics":[["Current operation","1 is a leaf"],["Heap size","4"],["Largest left","5"]],"sync":{"type":"heap","items":[5,4,3,1,7,8,10],"act":[3],"split":4,"done":[4,5,6]},"act":[3],"done":[4,5,6]},
  {"fig":{"heap":[5,4,3,1,7,8,10]},"text":"**5** is the largest left, so its final place is index 3. Swap it there.","metrics":[["Current operation","Swap root with i=3"],["Heap size","4"],["Largest left","5"]],"sync":{"type":"heap","items":[5,4,3,1,7,8,10],"act":[0,3],"split":4,"done":[4,5,6]},"act":[0,3],"link":[[0,3]],"done":[4,5,6]},
  {"fig":{"heap":[1,4,3,5,7,8,10]},"text":"5 is fixed (green). The heap shrinks to 3 items; the new root may break the rule.","metrics":[["Current operation","5 is sorted"],["Heap size","3"],["Largest left","1"]],"sync":{"type":"heap","items":[1,4,3,5,7,8,10],"act":[0],"split":3,"done":[3,4,5,6]},"act":[0],"done":[3,4,5,6]},
  {"fig":{"heap":[1,4,3,5,7,8,10]},"text":"Children of 1: 4 and 3. The larger child 4 beats the parent, so **swap** them.","metrics":[["Current operation","Compare 1 with 4"],["Heap size","3"],["Largest left","1"]],"sync":{"type":"heap","items":[1,4,3,5,7,8,10],"act":[0,1],"split":3,"done":[3,4,5,6]},"act":[0,1],"link":[[0,1]],"done":[3,4,5,6]},
  {"fig":{"heap":[4,1,3,5,7,8,10]},"text":"4 rose to index 0; 1 sank to index 1. Keep checking it.","metrics":[["Current operation","Swap i=0 and i=1"],["Heap size","3"],["Largest left","4"]],"sync":{"type":"heap","items":[4,1,3,5,7,8,10],"act":[1],"split":3,"done":[3,4,5,6]},"act":[1],"done":[3,4,5,6]},
  {"fig":{"heap":[4,1,3,5,7,8,10]},"text":"1 has no children inside the heap, so sift-down stops.","metrics":[["Current operation","1 is a leaf"],["Heap size","3"],["Largest left","4"]],"sync":{"type":"heap","items":[4,1,3,5,7,8,10],"act":[1],"split":3,"done":[3,4,5,6]},"act":[1],"done":[3,4,5,6]},
  {"fig":{"heap":[4,1,3,5,7,8,10]},"text":"**4** is the largest left, so its final place is index 2. Swap it there.","metrics":[["Current operation","Swap root with i=2"],["Heap size","3"],["Largest left","4"]],"sync":{"type":"heap","items":[4,1,3,5,7,8,10],"act":[0,2],"split":3,"done":[3,4,5,6]},"act":[0,2],"link":[[0,2]],"done":[3,4,5,6]},
  {"fig":{"heap":[3,1,4,5,7,8,10]},"text":"4 is fixed (green). The heap shrinks to 2 items; the new root may break the rule.","metrics":[["Current operation","4 is sorted"],["Heap size","2"],["Largest left","3"]],"sync":{"type":"heap","items":[3,1,4,5,7,8,10],"act":[0],"split":2,"done":[2,3,4,5,6]},"act":[0],"done":[2,3,4,5,6]},
  {"fig":{"heap":[3,1,4,5,7,8,10]},"text":"Children of 3: 1. Neither beats it, so the rule holds and sift-down stops.","metrics":[["Current operation","3 is in place"],["Heap size","2"],["Largest left","3"]],"sync":{"type":"heap","items":[3,1,4,5,7,8,10],"act":[0],"split":2,"done":[2,3,4,5,6]},"act":[0],"done":[2,3,4,5,6]},
  {"fig":{"heap":[3,1,4,5,7,8,10]},"text":"**3** is the largest left, so its final place is index 1. Swap it there.","metrics":[["Current operation","Swap root with i=1"],["Heap size","2"],["Largest left","3"]],"sync":{"type":"heap","items":[3,1,4,5,7,8,10],"act":[0,1],"split":2,"done":[2,3,4,5,6]},"act":[0,1],"link":[[0,1]],"done":[2,3,4,5,6]},
  {"fig":{"heap":[1,3,4,5,7,8,10]},"text":"3 is fixed (green). The heap shrinks to 1 item; the new root may break the rule.","metrics":[["Current operation","3 is sorted"],["Heap size","1"],["Largest left","1"]],"sync":{"type":"heap","items":[1,3,4,5,7,8,10],"act":[0],"split":1,"done":[1,2,3,4,5,6]},"act":[0],"done":[1,2,3,4,5,6]},
  {"fig":{"heap":[1,3,4,5,7,8,10]},"text":"One item left, so it is in place too: `[1, 3, 4, 5, 7, 8, 10]`. $n-1$ rounds of $O(\\log n)$ give $O(n\\log n)$.","metrics":[["Current operation","Sorted"],["Heap size","0"],["Largest left","none"]],"sync":{"type":"heap","items":[1,3,4,5,7,8,10],"split":0,"done":[0,1,2,3,4,5,6]},"done":[0,1,2,3,4,5,6]}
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
})("heaps", [
 ["ins","ex","[ADDED] Insert a new maximum into a max-heap",{"t":"ex","level":"exam","title":"[ADDED] Insert a new maximum into a max-heap","problem":"Insert 50 into the max-heap `[40, 30, 35, 10, 20]`.","asked":"Final array.","idea":"Max-heap: swap while the child is larger.","steps":["Append: `[40, 30, 35, 10, 20, 50]`, index 5.","Parent index 2 (35): 50 > 35 swap: `[40, 30, 50, 10, 20, 35]`.","Parent index 0 (40): 50 > 40 swap: `[50, 30, 40, 10, 20, 35]`. Root reached."],"ans":"[50, 30, 40, 10, 20, 35]","mistake":"Using the min-heap comparison on a max-heap."}],
 ["prop","p","**Index ranges.** In a heap of 45 elements (indices 0 to 44)",{"t":"p","md":"**Index ranges.** In a heap of 60 elements (indices 0 to 59) the leaves are indices 30 to 59. The largest of a min-heap must be in 30..59. So \"the largest element can **not** be between\" `A[0]..A[14]` and `A[15]..A[29]`, which are internal nodes."}],
 ["prop","trace","45 elements: where the maximum cannot be",{"t":"trace","head":["index range","all internal?","can hold the maximum?"],"rows":[["A[0] to A[14]","yes (internal, < 30)","**no**"],["A[15] to A[29]","yes (internal, < 30)","**no**"],["A[30] to A[44]","no, leaves","yes"],["A[45] to A[59]","no, leaves","yes"]],"title":"60 elements: where the maximum cannot be","stepper":false,"noteLast":false}],
 ["sort","ex","[ADDED] Index arithmetic",{"t":"ex","level":"exam","title":"[ADDED] Index arithmetic","problem":"A heap has 120 elements, 0-indexed. Index of the right child of the node at index 59? Does it exist?","asked":"An index.","idea":"$2i+2$.","steps":["$2\\cdot59+2=120$.","The last index is $119$, so index 120 **does not exist**. The left child, $2\\cdot59+1=119$, does."],"ans":"120, so there is no right child","mistake":"Using $2i+1$ or a 1-indexed formula."}]
]);
