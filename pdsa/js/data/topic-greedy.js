PDSA.topics["greedy"]={"id":"greedy","name":"Greedy Algorithms","tagline":"Pick the best-looking choice now and never undo it. Learn when that is provably right.","accent":"#b04a8f","story":"Packing a suitcase, you grab the item you need most first. Greedy algorithms work like that: at every step take the choice that looks best right now, and never change your mind. It is fast and simple. The hard part is knowing when it is correct. For activity scheduling the rule \"earliest finish first\" provably works; for coin change with strange coins it fails. Huffman coding, which compresses text, is a greedy algorithm that always merges the two lightest symbols.","mindmap":{"center":"Greedy","branches":[{"t":"Huffman","kids":["merge two smallest","prefix codes","sum f x length"]},{"t":"Intervals","kids":["earliest finish","rooms = peak","sweep line"]},{"t":"Lateness","kids":["earliest deadline","running sum","exchange argument"]},{"t":"Counter-examples","kids":["coins 1,3,4","not always optimal","DP vs greedy"]},{"t":"Costs","kids":["sort $n\\log n$","heap $n\\log n$","scan $n$"]}]},"connect":[["Min-heap","Huffman","picks smallest"],["Sorting","Activity selection","by finish"],["Exchange argument","Correctness","proof idea"],["Greedy choice","Dijkstra and Prim","next topic"]],"roadmap":[["Position map","map"],["What greedy means, and when it works","idea"],["Huffman coding: shorter codes for common symbols","huff"],["Interval scheduling and meeting rooms","ivl"],["Minimizing the maximum lateness","late"],["One-page comparison","hub"]],"prereqs":[],"sections":[{"id":"map","title":"Where this topic sits and a self-check","studying":"The greedy method and how it leads into Dijkstra and Prim.","why":"Huffman uses a min-heap from the last topic, and Graphs uses the same \"take the cheapest next\" idea.","plain":"Make the best choice now, never undo it. Sometimes this is provably optimal.","blocks":[{"t":"fig","svg":"<svg viewBox=\"0 0 500 220\" role=\"img\" aria-label=\"order\" style=\"max-width:500px\"><defs><marker id=\"fa\" viewBox=\"0 0 10 10\" refX=\"9\" refY=\"5\" markerWidth=\"8\" markerHeight=\"8\" orient=\"auto\"><path d=\"M0 0L10 5L0 10z\" fill=\"#667088\"/></marker></defs><line x1=\"130.0\" y1=\"130.0\" x2=\"162.0\" y2=\"130.0\" stroke=\"#667088\" stroke-width=\"1.8\" marker-end=\"url(#fa)\"/><text x=\"146.0\" y=\"125.0\" text-anchor=\"middle\" font-size=\"10.5\" fill=\"var(--mute)\" font-style=\"italic\">min-heap</text><line x1=\"305.0\" y1=\"130.0\" x2=\"337.0\" y2=\"130.0\" stroke=\"#667088\" stroke-width=\"1.8\" marker-end=\"url(#fa)\"/><text x=\"321.0\" y=\"125.0\" text-anchor=\"middle\" font-size=\"10.5\" fill=\"var(--mute)\" font-style=\"italic\">greedy choice</text><rect x=\"10\" y=\"100\" width=\"120\" height=\"60\" rx=\"9\" fill=\"color-mix(in srgb,#667088 12%,var(--card))\" stroke=\"#667088\" stroke-width=\"2\"/><text x=\"70.0\" y=\"127.0\" text-anchor=\"middle\" font-size=\"12\" font-weight=\"700\" fill=\"var(--ink)\">3. Heaps</text><text x=\"70.0\" y=\"141.0\" text-anchor=\"middle\" font-size=\"10.5\" font-weight=\"400\" fill=\"var(--ink)\">min-heap</text><rect x=\"165\" y=\"100\" width=\"140\" height=\"60\" rx=\"9\" fill=\"color-mix(in srgb,#b04a8f 12%,var(--card))\" stroke=\"#b04a8f\" stroke-width=\"2\"/><text x=\"235.0\" y=\"120.0\" text-anchor=\"middle\" font-size=\"12\" font-weight=\"700\" fill=\"var(--ink)\">4. Greedy</text><text x=\"235.0\" y=\"134.0\" text-anchor=\"middle\" font-size=\"10.5\" font-weight=\"400\" fill=\"var(--ink)\">YOU ARE HERE</text><text x=\"235.0\" y=\"148.0\" text-anchor=\"middle\" font-size=\"10.5\" font-weight=\"400\" fill=\"var(--ink)\">Huffman, scheduling</text><rect x=\"340\" y=\"100\" width=\"130\" height=\"60\" rx=\"9\" fill=\"color-mix(in srgb,#d0463b 12%,var(--card))\" stroke=\"#d0463b\" stroke-width=\"2\"/><text x=\"405.0\" y=\"127.0\" text-anchor=\"middle\" font-size=\"12\" font-weight=\"700\" fill=\"var(--ink)\">5. Graphs</text><text x=\"405.0\" y=\"141.0\" text-anchor=\"middle\" font-size=\"10.5\" font-weight=\"400\" fill=\"var(--ink)\">Dijkstra, Prim</text></svg>","caption":"Learning order. Purple is this topic."},{"t":"table","head":["You need from before","Used here for"],"rows":[["min-heap (Heaps)","Huffman merging in $O(n\\log n)$, meeting rooms"],["sorting and $O(n\\log n)$ (Divide and Conquer)","cost of the sort step"],["tree depth and leaves (Trees)","Huffman code length = leaf depth"]]},{"t":"co","kind":"tip","md":"Marks: 26 PYQs, 84 of 500 marks (17 percent): Huffman 11 (35 marks), interval scheduling 9 (31), lateness 3 (9), general greedy 3 (9). [ADDED] About 75 minutes for a first read.","title":"Marks"},{"t":"fig","bar":{"labels":["Huffman","Intervals","Lateness","General"],"values":[35,31,9,9],"title":"Marks per idea (total 84)","xlabel":"idea","hl":[0]},"caption":"Marks per idea."},{"t":"co","kind":"def","md":"Self-check: sort `[(3,5),(1,2),(4,9)]` by the second number; compute $50\\cdot1+20\\cdot2$; say what a binary tree leaf is.","title":"Self-check"}],"remember":["Greedy = best choice now, never reconsidered. Needs a proof or it may fail."],"quiz":[{"id":"gr-q13","concept":"Self-check","type":"SA","stem":"$50\\cdot1+20\\cdot2+2\\cdot3=$ ?","num":{"ans":96,"tol":0},"diff":"easy","explain":"50+40+6.","sec":"map"},{"id":"gr-q14","concept":"Self-check","type":"MCQ","stem":"Which structure gives \"the two smallest\" quickly?","options":["stack","queue","min-heap","array"],"key":[2],"diff":"easy","explain":"A min-heap pops the smallest in $O(\\log n)$.","why":{"A":"","B":"","C":"Correct.","D":""},"sec":"map"}]},{"id":"idea","title":"What greedy means, and when it works","studying":"The greedy method: make the best-looking choice now and never undo it.","why":"Four PYQs ask whether a greedy rule is correct (coins, doubling, statements), and every other greedy topic here depends on the same test.","plain":"Greedy = pick what looks best right now. It is fast, but only some problems let it be correct.","blocks":[{"t":"p","md":"A **greedy algorithm** builds a solution step by step. At each step it picks the option that looks best **right now** (the largest coin, the earliest finishing meeting, the two smallest weights) and **never reconsiders**. It is usually simple and fast, often $O(n\\log n)$ because of a sort or a heap."},{"t":"co","kind":"def","md":"**Greedy choice + no regret.** A greedy algorithm repeatedly makes a locally best choice and commits to it. It is *correct* only when a proof shows that the locally best choice can always be extended to a globally best answer.","title":"Definition"},{"t":"co","kind":"warn","md":"Greedy does **not** always give the optimal answer. PYQ statement \"the greedy technique always gives an optimized solution\" is **false**. Also, Bellman-Ford and Floyd-Warshall are **dynamic programming**, not greedy; Dijkstra and Prim are greedy.","title":"Two facts the exam tests"},{"t":"p","md":"**Analogy:** hiking up a mountain in fog by always stepping uphill. You may reach a small hill and stop. **Limit:** if the mountain has only one peak (a \"greedy-friendly\" shape), always going uphill works."},{"t":"p","md":"**The standard proof idea (exchange argument).** Take any optimal solution that does something different from greedy at the first step. Show you can swap its first choice for greedy's choice **without making the answer worse**. Repeat, and the optimal solution turns into the greedy one. We use this idea for scheduling and for Huffman."},{"t":"p","md":"**How to disprove a greedy rule.** Find one small input where greedy gives a worse answer than another method. One such input is a **counter-example** and kills the rule."},{"t":"table","head":["Problem","Greedy rule","Optimal?","Why / counter-example"],"rows":[["activity selection (most activities)","earliest **finish** time first","**yes**","exchange argument"],["activity selection","earliest start first","no","one long early activity blocks many short ones"],["activity selection","shortest first","no","a short activity can sit in the middle and block two others"],["min max lateness","earliest **deadline** first","**yes**","exchange argument"],["min max lateness","shortest job first","no","a short job with a far deadline delays an urgent one"],["Huffman coding","merge two smallest","**yes**","exchange argument"],["coin change (any coins)","largest coin first","no","coins 1, 7, 10... see below"],["coin change (1, 2, 5, 10, 25 style)","largest coin first","yes for these denominations","special structure"],["shortest path with negative edges","Dijkstra's greedy choice","no","a later negative edge can shorten a finished vertex"]]},{"t":"p","md":"**Coin counter-example, computed.** Coins $\\{1,6,7,10,15\\}$, pay 35. Greedy takes 15, 15, then 5 ones: that is **7 coins**. The optimum is 15+10+10 = **3 coins**. So largest-first is not optimal here."},{"t":"trace","head":["coins","amount","greedy (largest first)","optimal (DP check)","counter-example?"],"rows":[["[1, 2, 8, 9, 5, 10]","13","3","2","**yes**"],["[10, 1, 2, 5]","25","3","3","no"],["[6, 1, 5, 7]","15","3","3","no"],["[1, 6, 7, 10, 15]","35","7","3","**yes**"],["[1, 2, 5, 10, 25]","40","3","3","no"]],"title":"The five PYQ coin sets, checked by program","stepper":false,"noteLast":false,"foot":"The first and fourth sets are counter-examples."},{"t":"ex","level":"simple","title":"[ADDED] Disprove a greedy rule","problem":"Coins $\\{1,3,4\\}$, pay 6. Does largest-first work?","asked":"Yes or no.","idea":"Compare greedy with another split.","steps":["Greedy: 4, then 1, then 1 = 3 coins.","Better: 3 + 3 = 2 coins.","So greedy is not optimal."],"ans":"no: 3 coins vs 2 coins","mistake":"Testing only the amounts where greedy happens to win."},{"t":"ex","level":"exam","title":"[ADDED] Doubling puzzle (PYQ style)","problem":"Start at $x=1$. A step is $+1$ or $\\times2$. Fewest steps to reach 725.","asked":"Number of steps.","idea":"Work **backwards**: if the target is even halve it, if odd subtract 1.","steps":["725 odd: subtract 1 → 724 (1 step).","724→362→181 (halve twice: 3 steps so far).","181→180→90→45→44→22→11→10→5→4→2→1.","Count all moves; a BFS in code confirms the total is **14**."],"ans":"14","mistake":"Going forward greedily (always doubling) overshoots the target."},{"t":"table","head":["Common mistake","Correction"],"rows":[["\"greedy is always optimal\"","false: it needs a proof"],["\"Bellman-Ford is greedy\"","it is dynamic programming (it relaxes all edges repeatedly)"],["testing one example and calling it proven","one example proves nothing for correctness; one counter-example disproves"],["choosing the greedy rule by taste","test it on a tiny input that tries to break it"]]},{"t":"co","kind":"tip","md":"**Mnemonic \"Greedy needs a Guarantee\".** Before trusting a greedy rule, try to break it with a tiny input.","title":"Memory trick"},{"t":"co","kind":"formula","md":"**Exchange argument (how greedy is proved).** Take any optimal answer $O$. If it differs from the greedy answer $G$ at the first step, swap $O$'s choice for the greedy choice and show the answer is **no worse**. Repeat; you turn $O$ into $G$ without losing anything, so $G$ is optimal too.","title":"Why a greedy rule can be trusted"},{"t":"table","head":["Step of the argument","Activity selection example"],"rows":[["1. take an optimal schedule $O$","$O$ starts with some activity $x$"],["2. greedy picks $g$ with the earliest finish","$f(g)\\le f(x)$"],["3. swap $x$ for $g$ in $O$","$g$ ends no later, so it still fits before the rest"],["4. the size is unchanged","still optimal, now agrees with greedy on step 1"],["5. repeat for the remaining activities","$O$ becomes the greedy schedule"]]},{"t":"ex","level":"exam","title":"[ADDED] Build a counter-example yourself","problem":"Rule: \"pay with the largest coin first\". Coins {1, 5, 6, 9}. Find an amount where greedy is not optimal.","asked":"An amount and the two coin counts.","idea":"Try amounts just above a large coin.","steps":["x=11: greedy 9+1+1 = 3 coins; 6+5 = 2 coins.","So x = 11 is a counter-example."],"ans":"x = 11 (greedy 3, optimal 2).","mistake":"Testing only amounts that are themselves coins."},{"t":"ex","level":"tricky","title":"[ADDED] Greedy that **is** optimal for coins","problem":"Indian coins {1, 2, 5, 10}. Is largest-first optimal for every amount up to 100?","asked":"Yes or no, checked.","idea":"Compare greedy with dynamic programming for every amount.","steps":["Checked every amount 1..100 by program.","Greedy count equals the DP minimum each time."],"ans":"Yes. Such coin systems are called canonical.","mistake":"Assuming greedy fails for every coin set."}],"remember":["Greedy = locally best, never undone. Fast, not always correct.","One counter-example disproves a greedy rule.","Bellman-Ford and Floyd-Warshall are DP, not greedy."],"quiz":[{"id":"gr-q1","concept":"Truth","type":"MCQ","stem":"The greedy technique always gives an optimal solution.","options":["True","False"],"key":[1],"diff":"easy","explain":"Coin change with coins {1,3,4} is a counter-example.","why":{"A":"","B":"Correct."},"sec":"idea"},{"id":"gr-q2","concept":"Coins","type":"SA","stem":"Coins {1,3,4}, pay 6. Optimal number of coins?","num":{"ans":2,"tol":0},"diff":"easy","explain":"3 + 3.","sec":"idea"},{"id":"gr-q3","concept":"DP or greedy","type":"MCQ","stem":"Which is a dynamic programming algorithm?","options":["Dijkstra","Prim","Floyd-Warshall","Huffman"],"key":[2],"diff":"easy","explain":"Floyd-Warshall builds on subproblems.","why":{"A":"","B":"","C":"Correct.","D":""},"sec":"idea"},{"id":"gr-q20","concept":"Counter-example","type":"SA","stem":"Coins {1, 5, 6, 9}, amount 11. How many coins does greedy (largest first) use?","num":{"ans":3,"tol":0},"diff":"easy","explain":"9 + 1 + 1.","sec":"idea"},{"id":"gr-q21","concept":"Proof","type":"MCQ","stem":"The standard way to prove a greedy rule optimal is","options":["dynamic programming table","exchange argument","brute force on one example","sorting"],"key":[1],"diff":"easy","explain":"Swap an optimal solution step by step into the greedy one.","why":{"A":"not a proof of greedy","B":"Correct.","C":"one example never proves \"always\"","D":"a tool, not a proof"},"sec":"idea"}]},{"id":"huff","title":"Huffman coding: shorter codes for common symbols","studying":"How to compress text with variable-length prefix codes and how to build the code with a min-heap.","why":"11 PYQs, 35 marks: the largest greedy idea. They ask code lengths, total bits, validity of codes and properties of the tree.","plain":"Give frequent letters short codes and rare letters long codes, using a tree built by repeatedly merging the two smallest weights.","blocks":[{"t":"p","md":"A computer normally stores each character with the same number of bits (**fixed-length code**), say 3 bits for up to 8 symbols. But some letters appear far more often than others. If the frequent letters had shorter codes, the message would need fewer bits in total. This is **variable-length coding**."},{"t":"co","kind":"def","md":"**Prefix property.** In a prefix code **no code word is the beginning of another code word**. Then a stream of bits can be decoded without separators: as soon as the bits read so far match a code, that symbol is done. Huffman coding always gives a prefix code.","title":"Prefix code"},{"t":"table","head":["Code set","Prefix-free?","Reason"],"rows":[["A:0, B:1, C:01, D:10","**no**","0 is a prefix of 01; 1 is a prefix of 10"],["A:0, B:10, C:110, D:111","yes","no code starts another"],["A:1, B:01, C:001, D:000","yes","all end where they split"],["A:00, B:01, C:10, D:11","yes","fixed length 2: never a prefix of another"]]},{"t":"p","md":"**Why does a tree give a prefix code?** Put the symbols at the **leaves** of a binary tree. A code is the path from the root: left = 0, right = 1. Two leaves can never lie on the same root-to-leaf path, so no code is a prefix of another."},{"t":"co","kind":"formula","md":"**Huffman algorithm.** (1) Make a one-node tree for every symbol with its frequency as weight. (2) Take the **two trees of smallest weight**, join them under a new node whose weight is the sum. (3) Put the new tree back. (4) Repeat until one tree remains. Read codes: left 0, right 1. A symbol's code length = its depth.","title":"Algorithm"},{"t":"code","code":"import heapq\n\ndef huffman_lengths(freq):               # freq: {symbol: frequency}\n    heap = [(f, i, s) for i, (s, f) in enumerate(freq.items())]\n    heapq.heapify(heap)                  # min-heap of (weight, tiebreak, tree)\n    count = len(heap)\n    while len(heap) > 1:\n        f1, _, t1 = heapq.heappop(heap)  # smallest\n        f2, _, t2 = heapq.heappop(heap)  # second smallest\n        heapq.heappush(heap, (f1 + f2, count, (t1, t2)))\n        count += 1\n    return heap[0][2]                    # the finished tree","lex":[["4","Each entry is (weight, tie-break number, tree). The tie-break number keeps the comparison well defined."],["5","A min-heap makes \"take the two smallest\" cost $O(\\log n)$."],["7","Pop the smallest two trees."],["9","Push their merge with the summed weight."],["10","The counter is only a tie-breaker."]],"title":"Huffman with a min-heap"},{"t":"p","md":"**Complexity.** There are $n-1$ merges, each doing two pops and one push at $O(\\log n)$: total $O(n\\log n)$."},{"t":"frames","title":"Huffman on A:50, B:20, C:2, D:10","frames":[{"text":"Start: every symbol is its own one-node tree. Queue (smallest first): C:2, D:10, B:20, A:50."},{"fig":{"tree":{"v":"12","l":{"v":"C","s":"2"},"r":{"v":"D","s":"10"}}},"text":"**Step 1.** Take the two smallest: **C (2)** and **D (10)**. Merge them into a new node of weight **12**. Queue now: *:12, B:20, A:50."},{"fig":{"tree":{"v":"32","l":{"v":"12","l":{"v":"C","s":"2"},"r":{"v":"D","s":"10"}},"r":{"v":"B","s":"20"}}},"text":"**Step 2.** Take the two smallest: **subtree (12)** and **B (20)**. Merge them into a new node of weight **32**. Queue now: *:32, A:50."},{"fig":{"tree":{"v":"82","l":{"v":"32","l":{"v":"12","l":{"v":"C","s":"2"},"r":{"v":"D","s":"10"}},"r":{"v":"B","s":"20"}},"r":{"v":"A","s":"50"}}},"text":"**Step 3.** Take the two smallest: **subtree (32)** and **A (50)**. Merge them into a new node of weight **82**. Queue now: *:82."},{"fig":{"tree":{"v":"82","l":{"v":"32","l":{"v":"12","l":{"v":"C","s":"2"},"r":{"v":"D","s":"10"}},"r":{"v":"B","s":"20"}},"r":{"v":"A","s":"50"}}},"text":"Done: one tree remains. Go left = 0, right = 1 to read the codes. Depth of a leaf = its code length."}]},{"t":"table","head":["symbol","frequency","code","length","bits used (freq x length)"],"rows":[["A","50","1","1","50"],["B","20","01","2","40"],["C","2","000","3","6"],["D","10","001","3","30"],["total","82","","","126"]]},{"t":"p","md":"A fixed-length code for 4 symbols uses 2 bits each: $82\\cdot2=164$ bits. Huffman uses **126** bits, a saving of $38/164\\approx23\\%$. [ADDED] "},{"t":"co","kind":"notice","md":"**Two different questions.** \"Total bits for the whole message\" = $\\sum f_i\\cdot\\ell_i$ (frequency times code length). \"Total bits to write each symbol once\" (as in the PYQ \"message ABCDEF\") = $\\sum \\ell_i$ (just the lengths).","title":"Which sum?"},{"t":"frames","title":"Huffman on A:13, B:30, C:6, D:35, E:2, F:11","frames":[{"text":"Start: every symbol is its own one-node tree. Queue (smallest first): E:2, C:6, F:11, A:13, B:30, D:35."},{"fig":{"tree":{"v":"8","l":{"v":"E","s":"2"},"r":{"v":"C","s":"6"}}},"text":"**Step 1.** Take the two smallest: **E (2)** and **C (6)**. Merge them into a new node of weight **8**. Queue now: *:8, F:11, A:13, B:30, D:35."},{"fig":{"tree":{"v":"19","l":{"v":"8","l":{"v":"E","s":"2"},"r":{"v":"C","s":"6"}},"r":{"v":"F","s":"11"}}},"text":"**Step 2.** Take the two smallest: **subtree (8)** and **F (11)**. Merge them into a new node of weight **19**. Queue now: A:13, *:19, B:30, D:35."},{"fig":{"tree":{"v":"32","l":{"v":"A","s":"13"},"r":{"v":"19","l":{"v":"8","l":{"v":"E","s":"2"},"r":{"v":"C","s":"6"}},"r":{"v":"F","s":"11"}}}},"text":"**Step 3.** Take the two smallest: **A (13)** and **subtree (19)**. Merge them into a new node of weight **32**. Queue now: B:30, *:32, D:35."},{"fig":{"tree":{"v":"62","l":{"v":"B","s":"30"},"r":{"v":"32","l":{"v":"A","s":"13"},"r":{"v":"19","l":{"v":"8","l":{"v":"E","s":"2"},"r":{"v":"C","s":"6"}},"r":{"v":"F","s":"11"}}}}},"text":"**Step 4.** Take the two smallest: **B (30)** and **subtree (32)**. Merge them into a new node of weight **62**. Queue now: D:35, *:62."},{"fig":{"tree":{"v":"97","l":{"v":"D","s":"35"},"r":{"v":"62","l":{"v":"B","s":"30"},"r":{"v":"32","l":{"v":"A","s":"13"},"r":{"v":"19","l":{"v":"8","l":{"v":"E","s":"2"},"r":{"v":"C","s":"6"}},"r":{"v":"F","s":"11"}}}}}},"text":"**Step 5.** Take the two smallest: **D (35)** and **subtree (62)**. Merge them into a new node of weight **97**. Queue now: *:97."},{"fig":{"tree":{"v":"97","l":{"v":"D","s":"35"},"r":{"v":"62","l":{"v":"B","s":"30"},"r":{"v":"32","l":{"v":"A","s":"13"},"r":{"v":"19","l":{"v":"8","l":{"v":"E","s":"2"},"r":{"v":"C","s":"6"}},"r":{"v":"F","s":"11"}}}}}},"text":"Done: one tree remains. Go left = 0, right = 1 to read the codes. Depth of a leaf = its code length."}]},{"t":"trace","head":["symbol","A","B","C","D","E","F"],"rows":[["frequency","13","30","6","35","2","11"],["code length","3","2","5","1","5","4"]],"title":"Result: A-3, B-2, C-5, D-1, E-5, F-4","stepper":false,"noteLast":false},{"t":"p","md":"**Ties.** When two weights tie, different choices can give **different code lengths** for individual symbols, but the **total** $\\sum f_i\\ell_i$ is the same for every valid Huffman tree. Example: weights 20, 30, 40, 50, 60, 80 (one PYQ) has a tie between the symbol C (50) and the merged node (50). Choosing the original leaf first gives total code length 16; choosing the merged node first gives 17. The weighted total bits are equal both ways."},{"t":"table","head":["Property","True?","Reason"],"rows":[["higher-frequency symbols are closer to the root","**true**","merged last"],["lower-frequency symbols are closer to the root","false","merged first, so they end deeper"],["the tree is a strict binary tree (every internal node has 2 children)","**true**","every merge makes a node with exactly 2 children"],["the tree is a complete binary tree","false","depths can differ a lot"],["it generates prefix codes","**true**","symbols are leaves"],["the two lowest-frequency symbols have equal code length (distinct frequencies)","**true**","they are merged first, so siblings"],["there is always a symbol with code length 1","false","four equal frequencies give all codes of length 2"]]},{"t":"ex","level":"simple","title":"[ADDED] Smallest example","problem":"Frequencies a:5, b:9, c:12. Huffman codes lengths and total bits.","asked":"Lengths and total.","idea":"Merge the two smallest.","steps":["Merge 5 and 9 → 14.","Merge 12 and 14 → 26.","c is at depth 1; a and b at depth 2.","Total $=12\\cdot1+5\\cdot2+9\\cdot2=40$ bits."],"ans":"c:1, a:2, b:2, total 40","mistake":"Giving c length 2 because \"it is not the smallest\"."},{"t":"ex","level":"exam","title":"[ADDED] Percentage saved (PYQ style)","problem":"1000 characters, fixed 4 bits each. Huffman average 3 bits. Percentage saved?","asked":"A percentage.","idea":"Compare totals.","steps":["Before: $1000\\cdot4=4000$ bits. After: $1000\\cdot3=3000$ bits.","Saved 1000 bits.","$1000/4000=25\\%$."],"ans":"25 percent","mistake":"Dividing by 3 instead of 4: the base is the **original** size."},{"t":"table","head":["Common mistake","Correction"],"rows":[["merging the two **largest**","always the two smallest"],["adding 0 and 1 wrongly so lengths differ from depths","length = depth of the leaf"],["mixing \"sum of lengths\" with \"sum of freq x length\"","read what the question asks"],["saying the Huffman tree is complete","it is strict (full), not complete"]]},{"t":"co","kind":"tip","md":"**Mnemonic \"Small-Small-Sum\".** Take the two Smallest, make a Sum, push it back. Frequent = near the root = short code.","title":"Memory trick"},{"t":"frames","title":"[ADDED] Classic 6-symbol example (a:5, b:9, c:12, d:13, e:16, f:45)","frames":[{"text":"Start: every symbol is its own one-node tree. Queue (smallest first): a:5, b:9, c:12, d:13, e:16, f:45."},{"fig":{"tree":{"v":"14","l":{"v":"a","s":"5"},"r":{"v":"b","s":"9"}}},"text":"**Step 1.** Take the two smallest: **a (5)** and **b (9)**. Merge them into a new node of weight **14**. Queue now: c:12, d:13, *:14, e:16, f:45."},{"fig":{"tree":{"v":"25","l":{"v":"c","s":"12"},"r":{"v":"d","s":"13"}}},"text":"**Step 2.** Take the two smallest: **c (12)** and **d (13)**. Merge them into a new node of weight **25**. Queue now: *:14, e:16, *:25, f:45."},{"fig":{"tree":{"v":"30","l":{"v":"14","l":{"v":"a","s":"5"},"r":{"v":"b","s":"9"}},"r":{"v":"e","s":"16"}}},"text":"**Step 3.** Take the two smallest: **subtree (14)** and **e (16)**. Merge them into a new node of weight **30**. Queue now: *:25, *:30, f:45."},{"fig":{"tree":{"v":"55","l":{"v":"25","l":{"v":"c","s":"12"},"r":{"v":"d","s":"13"}},"r":{"v":"30","l":{"v":"14","l":{"v":"a","s":"5"},"r":{"v":"b","s":"9"}},"r":{"v":"e","s":"16"}}}},"text":"**Step 4.** Take the two smallest: **subtree (25)** and **subtree (30)**. Merge them into a new node of weight **55**. Queue now: f:45, *:55."},{"fig":{"tree":{"v":"100","l":{"v":"f","s":"45"},"r":{"v":"55","l":{"v":"25","l":{"v":"c","s":"12"},"r":{"v":"d","s":"13"}},"r":{"v":"30","l":{"v":"14","l":{"v":"a","s":"5"},"r":{"v":"b","s":"9"}},"r":{"v":"e","s":"16"}}}}},"text":"**Step 5.** Take the two smallest: **f (45)** and **subtree (55)**. Merge them into a new node of weight **100**. Queue now: *:100."},{"fig":{"tree":{"v":"100","l":{"v":"f","s":"45"},"r":{"v":"55","l":{"v":"25","l":{"v":"c","s":"12"},"r":{"v":"d","s":"13"}},"r":{"v":"30","l":{"v":"14","l":{"v":"a","s":"5"},"r":{"v":"b","s":"9"}},"r":{"v":"e","s":"16"}}}}},"text":"Done: one tree remains. Go left = 0, right = 1 to read the codes. Depth of a leaf = its code length."}]},{"t":"table","head":["symbol","frequency","code length","bits"],"rows":[["a","5","4","20"],["b","9","4","36"],["c","12","3","36"],["d","13","3","39"],["e","16","3","48"],["f","45","1","45"],["total","100","","224"]]},{"t":"p","md":"Fixed-length coding of 6 symbols needs 3 bits each: $100\\cdot3=300$ bits. Huffman needs **224** bits, a saving of $76/300\\approx25\\%$. [ADDED] "},{"t":"co","kind":"tip","md":"**Shortcut for total bits:** add up every merge weight. Here $14+25+30+55+100=224$. Each symbol's frequency is added once per level it sits below, which is exactly frequency × depth.","title":"Check your answer in 10 seconds"},{"t":"ex","level":"exam","title":"[ADDED] Average code length","problem":"Probabilities 0.4, 0.3, 0.2, 0.1. Average bits per symbol with Huffman?","asked":"A number.","idea":"Build the tree, then $\\sum p_i\\ell_i$.","steps":["Merge 0.1+0.2 = 0.3; then 0.3+0.3 = 0.6; then 0.4+0.6 = 1.","Lengths: 0.4 → 1, 0.3 → 2, 0.2 → 3, 0.1 → 3.","Average $=0.4+0.6+0.6+0.3=1.9$."],"ans":"1.9 bits per symbol (versus 2 for fixed length).","mistake":"Using the sum of lengths (9) instead of the weighted average."},{"t":"ex","level":"tricky","title":"[ADDED] A tie that changes one length","problem":"Frequencies 1, 1, 2, 2. Can the code lengths be (2, 2, 2, 2) and also (3, 3, 2, 1)?","asked":"Yes or no for each.","idea":"Ties allow different trees with the same total.","steps":["Merge the two 1s → 2. Now three weights tie at 2: the two leaves and the new node.","Choice 1: merge the two **leaves** (2+2 = 4), then 2+4. Every symbol ends at depth 2: lengths 2, 2, 2, 2. Total $2(1+1+2+2)=12$.","Choice 2: merge a leaf with the **new node** (2+2 = 4), then the other leaf with 4. Lengths: 1s at depth 3, one 2 at depth 2, the other 2 at depth 1. Total $1\\cdot3+1\\cdot3+2\\cdot2+2\\cdot1=12$."],"ans":"Both shapes are valid Huffman trees; the total (12 bits) is the same.","mistake":"Thinking only one set of lengths is correct."}],"remember":["Merge the two smallest weights, repeat. Depth = code length.","Total bits = sum of frequency x length.","Tree is strict binary; codes are prefix-free; two rarest are siblings."],"quiz":[{"id":"gr-q4","concept":"Total","type":"SA","stem":"Frequencies 3, 5, 6, 8: total Huffman bits (sum of frequency x length)?","num":{"ans":44,"tol":0},"diff":"hard","explain":"Merges: 3+5=8. The queue is now 6, 8, 8: merge 6 with one of the 8s → 14. Finally 8+14=22. The total weighted cost equals the sum of merge weights: 8+14+22=44. Every symbol gets length 2.","sec":"huff"},{"id":"gr-q5","concept":"Prefix","type":"MCQ","stem":"Which set is **not** a prefix code?","options":["0, 10, 11","1, 01, 001","0, 01, 11","00, 01, 10"],"key":[2],"diff":"easy","explain":"0 is a prefix of 01.","why":{"A":"","B":"","C":"Correct.","D":""},"sec":"huff"},{"id":"gr-q6","concept":"Tree","type":"MCQ","stem":"The Huffman tree is always:","options":["complete","strict binary","a BST","balanced"],"key":[1],"diff":"easy","explain":"Every internal node has two children.","why":{"A":"","B":"Correct.","C":"","D":""},"sec":"huff"},{"id":"gr-q22","concept":"Total","type":"SA","stem":"Frequencies 5, 9, 12, 13, 16, 45: total Huffman bits?","num":{"ans":224,"tol":0},"diff":"medium","explain":"Sum of merges 14+25+30+55+100.","sec":"huff"},{"id":"gr-q23","concept":"Average","type":"SA","stem":"Probabilities 0.4, 0.3, 0.2, 0.1: average Huffman code length (one decimal)?","num":{"ans":1.9,"tol":0},"diff":"medium","explain":"0.4·1+0.3·2+0.2·3+0.1·3.","sec":"huff"}]},{"id":"ivl","title":"Interval scheduling and meeting rooms","studying":"Choosing the most non-overlapping activities with one room, and the fewest rooms for all meetings.","why":"9 PYQs, 31 marks. All are computations with a clear method, so they are reliable marks.","plain":"One room: sort by finish time and take whatever fits. Many rooms: count the maximum number of meetings happening at once.","blocks":[{"t":"p","md":"**Problem 1: activity selection.** We have one room and a list of activities `(start, finish)`. Two activities are compatible if one finishes at or before the other starts (the PYQs say \"finish at $T$, next may start at $T$\"). Choose as many compatible activities as possible."},{"t":"co","kind":"formula","md":"**Rule: earliest finish time first.** Sort by finish time. Take the first activity. Then walk down the list and take each activity whose start is $\\ge$ the finish time of the last one taken.","title":"Greedy rule"},{"t":"p","md":"**Why earliest finish?** The activity that finishes first leaves the **most room** for the remaining ones. Exchange argument: take an optimal schedule; its first activity finishes no earlier than ours. Replace it with ours: still compatible with the rest, and the count is unchanged. So some optimal schedule contains our choice."},{"t":"table","head":["Rule","Works?","Counter-example"],"rows":[["earliest start first","no","(0,10) and (1,2), (3,4), (5,6): picks (0,10) first, only 1 activity instead of 3"],["shortest duration first","no","(1,6), (5,8), (7,12): the middle one is shortest but blocks two; best is 2 activities, shortest gives 1"],["**earliest finish first**","**yes**","proved by the exchange argument"]]},{"t":"code","code":"def max_activities(acts):\n    acts.sort(key=lambda a: a[1])     # by finish time\n    chosen, last_end = [], float(\"-inf\")\n    for start, end in acts:\n        if start >= last_end:          # compatible: starts at or after the last finish\n            chosen.append((start, end))\n            last_end = end\n    return chosen","lex":[["2","Sort by finish time: $O(n\\log n)$."],["3","`last_end` is the finish time of the last chosen activity."],["5","`>=` (not `>`): the PYQs allow starting exactly when the previous one ends."],["7","Update the finish time."]],"title":"activity selection"},{"t":"fig","timeline":{"items":[{"name":"A1","s":8,"e":11,"hl":true},{"name":"A2","s":1,"e":4,"hl":true},{"name":"A3","s":3,"e":5,"hl":false},{"name":"A4","s":0,"e":6,"hl":false},{"name":"A5","s":5,"e":7,"hl":true},{"name":"A6","s":3,"e":9,"hl":false},{"name":"A7","s":5,"e":9,"hl":false},{"name":"A8","s":6,"e":10,"hl":false},{"name":"A9","s":8,"e":12,"hl":false},{"name":"A10","s":12,"e":14,"hl":true}],"title":"Activity selection"},"caption":"PYQ activities A1..A10 (Aug 2026). The chosen ones (A2, A5, A1, A10) are highlighted."},{"t":"trace","head":["activity (sorted by finish)","start","finish","finish of last chosen","take?"],"rows":[["A2","1","4","-","yes"],["A3","3","5","4","no (3 < 4)"],["A4","0","6","4","no (0 < 4)"],["A5","5","7","4","yes"],["A6","3","9","7","no (3 < 7)"],["A7","5","9","7","no (5 < 7)"],["A8","6","10","7","no (6 < 7)"],["A1","8","11","7","yes"],["A9","8","12","11","no (8 < 11)"],["A10","12","14","11","yes"]],"title":"Walk through the PYQ list","stepper":true,"noteLast":false,"foot":"Chosen: A1, A2, A5, A10. Count = 4."},{"t":"p","md":"**Complexity.** Sorting dominates: $O(n\\log n)$. The scan is $O(n)$."},{"t":"p","md":"**Problem 2: minimum number of rooms.** Every meeting needs a room, and meetings that overlap need different rooms. The answer is the **maximum number of meetings in progress at the same time**."},{"t":"co","kind":"formula","md":"**Sweep method.** List every start as $+1$ and every end as $-1$. Sort by time; at the **same time put ends before starts** (because a meeting ending at $t$ frees its room for one starting at $t$). Walk through, keep a running total. The largest total is the number of rooms.","title":"Sweep method"},{"t":"code","code":"import heapq\n\ndef min_rooms(meetings):\n    meetings.sort()                 # by start time\n    ends = []                       # min-heap of end times of rooms in use\n    for start, end in meetings:\n        if ends and ends[0] <= start:\n            heapq.heapreplace(ends, end)   # reuse the room that frees first\n        else:\n            heapq.heappush(ends, end)      # need a new room\n    return len(ends)","lex":[["2","Process meetings in order of start time."],["3","`ends` holds, for every room, when it becomes free. The smallest is at index 0."],["5","If the earliest-free room is free by `start`, reuse it (`<=` because end = start is allowed)."],["7","Otherwise open a new room."],["8","Number of rooms = size of the heap."]],"title":"meeting rooms with a min-heap"},{"t":"ex","level":"exam","title":"[ADDED] Rooms by sweeping","problem":"Meetings `(1,4), (6,12), (2,8), (11,15), (3,7), (5,10), (9,14), (13,16)` (PYQ Mar 2024).","asked":"Minimum rooms.","idea":"Count overlaps at the busiest moment.","steps":["At time 6.5: (2,8), (3,7), (6,12), (5,10) are all running: 4 meetings.","No moment has 5 running. By the sweep program: maximum = 4."],"ans":"4","mistake":"Counting rooms as the number of meetings that overlap with any one meeting. It must overlap at the **same instant**."},{"t":"trace","head":["time","event","meetings running"],"rows":[["1","+(1,4)","1"],["2","+(2,8)","2"],["3","+(3,7)","3"],["4","-(1,4)","2"],["5","+(5,10)","3"],["6","+(6,12)","4"],["7","-(3,7)","3"],["8","-(2,8)","2"],["9","+(9,14)","3"],["10","-(5,10)","2"],["11","+(11,15)","3"],["12","-(6,12)","2"],["13","+(13,16)","3"]],"title":"Sweep for the PYQ list: maximum 4 at time 6","stepper":true,"noteLast":false},{"t":"table","head":["Common mistake","Correction"],"rows":[["using `>` so an activity starting at the end time is rejected","the PYQs say starting at $T$ is allowed: use `>=`"],["sorting by start for activity selection","sort by **finish**"],["counting rooms as the number of meetings","count simultaneous meetings only"],["giving the sweep start before end at the same time","ends first, so room reuse at the same time works"]]},{"t":"co","kind":"tip","md":"**Mnemonic \"Finish Fast, Fit Many\".** One room: earliest finish. Many rooms: busiest instant.","title":"Memory trick"},{"t":"frames","title":"[ADDED] Earliest-finish selection, step by step","frames":[{"fig":{"timeline":{"items":[{"name":"P","s":1,"e":3,"row":0,"hl":null},{"name":"U","s":3,"e":4,"row":1,"hl":null},{"name":"Q","s":2,"e":5,"row":2,"hl":null},{"name":"R","s":4,"e":7,"row":3,"hl":null},{"name":"S","s":6,"e":9,"row":4,"hl":null},{"name":"T","s":8,"e":10,"row":5,"hl":null}],"title":"Sorted by finish time (top = earliest finish)","rowLabel":""}},"text":"**Start.** Sort the activities by **finish time**. Nothing is chosen yet; the last chosen finish is $-\\infty$."},{"fig":{"timeline":{"items":[{"name":"P","s":1,"e":3,"row":0,"hl":true},{"name":"U","s":3,"e":4,"row":1,"hl":null},{"name":"Q","s":2,"e":5,"row":2,"hl":null},{"name":"R","s":4,"e":7,"row":3,"hl":null},{"name":"S","s":6,"e":9,"row":4,"hl":null},{"name":"T","s":8,"e":10,"row":5,"hl":null}],"title":"Earliest-finish scan"}},"text":"**P (1, 3):** start 1 ≥ last finish −∞, so **take it** (green). Last finish becomes 3."},{"fig":{"timeline":{"items":[{"name":"P","s":1,"e":3,"row":0,"hl":true},{"name":"U","s":3,"e":4,"row":1,"hl":true},{"name":"Q","s":2,"e":5,"row":2,"hl":null},{"name":"R","s":4,"e":7,"row":3,"hl":null},{"name":"S","s":6,"e":9,"row":4,"hl":null},{"name":"T","s":8,"e":10,"row":5,"hl":null}],"title":"Earliest-finish scan"}},"text":"**U (3, 4):** start 3 ≥ last finish 3, so **take it** (green). Last finish becomes 4."},{"fig":{"timeline":{"items":[{"name":"P","s":1,"e":3,"row":0,"hl":true},{"name":"U","s":3,"e":4,"row":1,"hl":true},{"name":"Q","s":2,"e":5,"row":2,"hl":"bad"},{"name":"R","s":4,"e":7,"row":3,"hl":null},{"name":"S","s":6,"e":9,"row":4,"hl":null},{"name":"T","s":8,"e":10,"row":5,"hl":null}],"title":"Earliest-finish scan"}},"text":"**Q (2, 5):** start 2 < last finish 4, so it overlaps: **skip** (red)."},{"fig":{"timeline":{"items":[{"name":"P","s":1,"e":3,"row":0,"hl":true},{"name":"U","s":3,"e":4,"row":1,"hl":true},{"name":"Q","s":2,"e":5,"row":2,"hl":"bad"},{"name":"R","s":4,"e":7,"row":3,"hl":true},{"name":"S","s":6,"e":9,"row":4,"hl":null},{"name":"T","s":8,"e":10,"row":5,"hl":null}],"title":"Earliest-finish scan"}},"text":"**R (4, 7):** start 4 ≥ last finish 4, so **take it** (green). Last finish becomes 7."},{"fig":{"timeline":{"items":[{"name":"P","s":1,"e":3,"row":0,"hl":true},{"name":"U","s":3,"e":4,"row":1,"hl":true},{"name":"Q","s":2,"e":5,"row":2,"hl":"bad"},{"name":"R","s":4,"e":7,"row":3,"hl":true},{"name":"S","s":6,"e":9,"row":4,"hl":"bad"},{"name":"T","s":8,"e":10,"row":5,"hl":null}],"title":"Earliest-finish scan"}},"text":"**S (6, 9):** start 6 < last finish 7, so it overlaps: **skip** (red)."},{"fig":{"timeline":{"items":[{"name":"P","s":1,"e":3,"row":0,"hl":true},{"name":"U","s":3,"e":4,"row":1,"hl":true},{"name":"Q","s":2,"e":5,"row":2,"hl":"bad"},{"name":"R","s":4,"e":7,"row":3,"hl":true},{"name":"S","s":6,"e":9,"row":4,"hl":"bad"},{"name":"T","s":8,"e":10,"row":5,"hl":true}],"title":"Earliest-finish scan"}},"text":"**T (8, 10):** start 8 ≥ last finish 7, so **take it** (green). Last finish becomes 10."},{"text":"**Done.** Chosen: P, U, R, T, so **4** activities."}]},{"t":"frames","title":"[ADDED] Minimum rooms: each meeting goes to a free room or opens a new one","frames":[{"fig":{"timeline":{"items":[{"name":"M1","s":0,"e":4,"row":0,"hl":true}],"title":"Rooms in use","rowLabel":"room","tmin":0,"tmax":9}},"text":"**M1 (0, 4):** every room is busy at time 0, so **open room 1**."},{"fig":{"timeline":{"items":[{"name":"M1","s":0,"e":4,"row":0,"hl":null},{"name":"M2","s":1,"e":3,"row":1,"hl":true}],"title":"Rooms in use","rowLabel":"room","tmin":0,"tmax":9}},"text":"**M2 (1, 3):** every room is busy at time 1, so **open room 2**."},{"fig":{"timeline":{"items":[{"name":"M1","s":0,"e":4,"row":0,"hl":null},{"name":"M2","s":1,"e":3,"row":1,"hl":null},{"name":"M3","s":2,"e":6,"row":2,"hl":true}],"title":"Rooms in use","rowLabel":"room","tmin":0,"tmax":9}},"text":"**M3 (2, 6):** every room is busy at time 2, so **open room 3**."},{"fig":{"timeline":{"items":[{"name":"M1","s":0,"e":4,"row":0,"hl":null},{"name":"M2","s":1,"e":3,"row":1,"hl":null},{"name":"M3","s":2,"e":6,"row":2,"hl":null},{"name":"M6","s":3,"e":5,"row":1,"hl":true}],"title":"Rooms in use","rowLabel":"room","tmin":0,"tmax":9}},"text":"**M6 (3, 5):** room 2 is free (it ended at 3 ≤ 3), reuse it."},{"fig":{"timeline":{"items":[{"name":"M1","s":0,"e":4,"row":0,"hl":null},{"name":"M2","s":1,"e":3,"row":1,"hl":null},{"name":"M3","s":2,"e":6,"row":2,"hl":null},{"name":"M6","s":3,"e":5,"row":1,"hl":null},{"name":"M4","s":5,"e":8,"row":0,"hl":true}],"title":"Rooms in use","rowLabel":"room","tmin":0,"tmax":9}},"text":"**M4 (5, 8):** room 1 is free (it ended at 4 ≤ 5), reuse it."},{"fig":{"timeline":{"items":[{"name":"M1","s":0,"e":4,"row":0,"hl":null},{"name":"M2","s":1,"e":3,"row":1,"hl":null},{"name":"M3","s":2,"e":6,"row":2,"hl":null},{"name":"M6","s":3,"e":5,"row":1,"hl":null},{"name":"M4","s":5,"e":8,"row":0,"hl":null},{"name":"M5","s":7,"e":9,"row":1,"hl":true}],"title":"Rooms in use","rowLabel":"room","tmin":0,"tmax":9}},"text":"**M5 (7, 9):** room 2 is free (it ended at 5 ≤ 7), reuse it."},{"text":"**Done.** 3 rooms were opened, which equals the largest number of meetings running at the same moment."}]},{"t":"co","kind":"notice","md":"**Why rooms = peak overlap.** At the busiest moment $k$ meetings run together, so you need at least $k$ rooms. The room-filling procedure above never opens room $k+1$ unless $k+1$ meetings overlap. Lower bound = what the algorithm uses, so it is optimal.","title":"The two-sided argument"},{"t":"table","head":["Question wording","Which method","Answer type"],"rows":[["\"maximum number of activities / meetings in one room\"","earliest-finish scan","a count of chosen activities"],["\"minimum number of rooms / halls / machines\"","sweep for the peak overlap","a count of rooms"],["\"which greedy strategy is optimal\"","earliest finish","a rule"],["events already given in time order","running count +1 / −1","the peak"]]},{"t":"ex","level":"exam","title":"[ADDED] Ends exactly when the next starts","problem":"Activities (1,3), (3,5), (5,7). Maximum activities if a new one may start at the finish time?","asked":"A count.","idea":"Compatibility uses ≥.","steps":["Sorted: (1,3), (3,5), (5,7).","3 ≥ 3, take; 5 ≥ 5, take."],"ans":"3","mistake":"Using > and getting 1."}],"remember":["Max activities: sort by finish, take if start >= last finish.","Min rooms: maximum simultaneous meetings (ends before starts at ties).","Earliest start and shortest first are wrong."],"quiz":[{"id":"gr-q7","concept":"Select","type":"SA","stem":"Activities (1,3), (2,4), (3,5), (4,6): maximum number compatible (end = start allowed)?","num":{"ans":2,"tol":0},"diff":"easy","explain":"(1,3) and (3,5), or (2,4) and (4,6): 2.","sec":"ivl"},{"id":"gr-q8","concept":"Rule","type":"MCQ","stem":"Which rule is optimal for maximizing the number of activities?","options":["earliest start","earliest finish","shortest","longest"],"key":[1],"diff":"easy","explain":"Leaves the most room.","why":{"A":"","B":"Correct.","C":"","D":""},"sec":"ivl"},{"id":"gr-q9","concept":"Rooms","type":"SA","stem":"Meetings (0,5), (1,3), (2,4), (6,8): rooms needed?","num":{"ans":3,"tol":0},"diff":"easy","explain":"At time 2.5: (0,5), (1,3), (2,4).","sec":"ivl"},{"id":"gr-q24","concept":"Select","type":"SA","stem":"Activities (1,3), (2,5), (4,7), (6,9), (8,10), (3,4): maximum number?","num":{"ans":4,"tol":0},"diff":"easy","explain":"Earliest finish: (1,3), (3,4), (4,7), (8,10).","sec":"ivl"},{"id":"gr-q25","concept":"Rooms","type":"SA","stem":"Meetings (0,4), (1,3), (2,6), (5,8), (7,9), (3,5): minimum rooms?","num":{"ans":3,"tol":0},"diff":"easy","explain":"Peak overlap.","sec":"ivl"}]},{"id":"late","title":"Minimizing the maximum lateness","studying":"Ordering jobs on one machine so that the worst delay is as small as possible.","why":"3 PYQs, 9 marks: one asks which greedy rule is correct, two compute the minimum lateness.","plain":"Do the job with the earliest deadline first.","blocks":[{"t":"p","md":"There are $n$ jobs, each with a processing time $T_i$ and a deadline $D_i$. One job runs at a time, with no gaps, starting at time 0. If job $i$ finishes at $F_i$, its **lateness** is $L_i=\\max(0,F_i-D_i)$. We want an order that makes the **largest** lateness $M_L=\\max_i L_i$ as small as possible."},{"t":"co","kind":"formula","md":"**Rule: Earliest Deadline First (EDF).** Sort jobs by deadline, smallest first. Run them in that order with no idle time.","title":"Greedy rule"},{"t":"table","head":["Rule","Correct?","Why or counter-example"],"rows":[["earliest deadline first","**yes**","exchange argument below"],["shortest processing time first","no","jobs (T=1,D=100) and (T=2,D=2): shortest-first runs the long-deadline job first, so the urgent one finishes at 3 > 2"],["smallest slack $D_i-T_i$ first","no","X(T=2,D=10) has slack 8 and Y(T=9,D=11) has slack 2. Slack-first runs Y then X: X ends at 11, lateness 1. EDF runs X then Y: both on time, lateness 0"],["longest first","no","no logic"]]},{"t":"p","md":"**Check the slack counter-example by program.** [ADDED] Jobs X(2,10), Y(9,11): the order Y, X gives maximum lateness 1, the order X, Y (EDF) gives 0."},{"t":"p","md":"**Exchange argument.** Suppose a schedule has two neighbouring jobs $i,j$ with $D_i>D_j$ but $i$ runs first (an **inversion**). Swap them. Job $i$ finishes later, but its deadline is the later one; job $j$ now finishes earlier. The worst lateness of the pair does not get worse, so we can remove inversions one at a time until the schedule is in deadline order, without increasing $M_L$."},{"t":"trace","head":["job (in deadline order)","duration $T$","deadline $D$","finish $F$","lateness $L$"],"rows":[["A6","2","5","2","0"],["A1","4","6","6","0"],["A2","2","7","8","1"],["A3","1","8","9","1"],["A4","4","12","13","1"],["A5","3","14","16","2"]],"title":"PYQ Aug 2024: EDF order and lateness","stepper":true,"noteLast":false,"foot":"Maximum lateness = 2, which is the minimum possible (brute force over all 720 orders agrees)."},{"t":"trace","head":["job (in deadline order)","duration $T$","deadline $D$","finish $F$","lateness $L$"],"rows":[["A6","2","2","2","0"],["A2","2","4","4","0"],["A4","4","7","8","1"],["A3","1","9","9","0"],["A7","5","12","14","2"],["A1","4","14","18","4"],["A5","3","19","21","2"]],"title":"PYQ Mar 2025: EDF order and lateness","stepper":true,"noteLast":false,"foot":"Maximum lateness = 4 (brute force over all 5040 orders agrees)."},{"t":"code","code":"def min_max_lateness(jobs):            # jobs: list of (T, D)\n    jobs.sort(key=lambda j: j[1])        # earliest deadline first\n    t, worst = 0, 0\n    for T, D in jobs:\n        t += T                           # finish time of this job\n        worst = max(worst, t - D)        # lateness (0 if early)\n    return worst","lex":[["2","Sort by deadline: $O(n\\log n)$."],["4","No idle time: each job starts when the last one ends."],["6","`worst` starts at 0, so early jobs count as 0 lateness."]],"title":"EDF"},{"t":"ex","level":"exam","title":"[ADDED] Compute minimum lateness","problem":"Jobs $(T,D)$: (3,4), (2,3), (4,10). Minimum possible $M_L$?","asked":"The smallest maximum lateness.","idea":"Sort by deadline, then accumulate.","steps":["Order by deadline: (2,3), (3,4), (4,10).","Finish times 2, 5, 9. Lateness: max(0,2-3)=0; max(0,5-4)=1; max(0,9-10)=0.","Maximum = 1."],"ans":"1","mistake":"Using the order given in the table instead of sorting."},{"t":"table","head":["Common mistake","Correction"],"rows":[["sorting by shortest duration","sort by deadline"],["forgetting that lateness is never negative","early jobs count as 0"],["inserting idle gaps","never idle; it only delays everything"],["not accumulating the finish times","finish = running sum of durations"]]},{"t":"co","kind":"tip","md":"**Mnemonic \"Due Date First\".** The one due soonest goes first.","title":"Memory trick"},{"t":"frames","title":"[ADDED] Earliest deadline first on six jobs","frames":[{"fig":{"timeline":{"items":[{"name":"J1","s":0,"e":3,"row":0,"hl":true}],"title":"Schedule so far (one machine)","tmin":0,"tmax":15,"rowLabel":"run"}},"text":"**J1** (T=3, D=6) runs from 0 to **3**. Lateness $=\\max(0,3-6)=0$. Largest lateness so far: 0."},{"fig":{"timeline":{"items":[{"name":"J1","s":0,"e":3,"row":0,"hl":true},{"name":"J2","s":3,"e":5,"row":0,"hl":true}],"title":"Schedule so far (one machine)","tmin":0,"tmax":15,"rowLabel":"run"}},"text":"**J2** (T=2, D=8) runs from 3 to **5**. Lateness $=\\max(0,5-8)=0$. Largest lateness so far: 0."},{"fig":{"timeline":{"items":[{"name":"J1","s":0,"e":3,"row":0,"hl":true},{"name":"J2","s":3,"e":5,"row":0,"hl":true},{"name":"J3","s":5,"e":6,"row":0,"hl":true}],"title":"Schedule so far (one machine)","tmin":0,"tmax":15,"rowLabel":"run"}},"text":"**J3** (T=1, D=9) runs from 5 to **6**. Lateness $=\\max(0,6-9)=0$. Largest lateness so far: 0."},{"fig":{"timeline":{"items":[{"name":"J1","s":0,"e":3,"row":0,"hl":true},{"name":"J2","s":3,"e":5,"row":0,"hl":true},{"name":"J3","s":5,"e":6,"row":0,"hl":true},{"name":"J4","s":6,"e":10,"row":0,"hl":"bad"}],"title":"Schedule so far (one machine)","tmin":0,"tmax":15,"rowLabel":"run"}},"text":"**J4** (T=4, D=9) runs from 6 to **10**. Lateness $=\\max(0,10-9)=1$. Largest lateness so far: 1."},{"fig":{"timeline":{"items":[{"name":"J1","s":0,"e":3,"row":0,"hl":true},{"name":"J2","s":3,"e":5,"row":0,"hl":true},{"name":"J3","s":5,"e":6,"row":0,"hl":true},{"name":"J4","s":6,"e":10,"row":0,"hl":"bad"},{"name":"J5","s":10,"e":13,"row":0,"hl":true}],"title":"Schedule so far (one machine)","tmin":0,"tmax":15,"rowLabel":"run"}},"text":"**J5** (T=3, D=14) runs from 10 to **13**. Lateness $=\\max(0,13-14)=0$. Largest lateness so far: 1."},{"fig":{"timeline":{"items":[{"name":"J1","s":0,"e":3,"row":0,"hl":true},{"name":"J2","s":3,"e":5,"row":0,"hl":true},{"name":"J3","s":5,"e":6,"row":0,"hl":true},{"name":"J4","s":6,"e":10,"row":0,"hl":"bad"},{"name":"J5","s":10,"e":13,"row":0,"hl":true},{"name":"J6","s":13,"e":15,"row":0,"hl":true}],"title":"Schedule so far (one machine)","tmin":0,"tmax":15,"rowLabel":"run"}},"text":"**J6** (T=2, D=15) runs from 13 to **15**. Lateness $=\\max(0,15-15)=0$. Largest lateness so far: 1."},{"text":"**Done.** Maximum lateness **1**; brute force over every order confirms no order does better."}]},{"t":"co","kind":"formula","md":"**Why EDF is optimal (exchange).** If a schedule runs job $j$ right before job $i$ while $d_i<d_j$ (an inversion), swap them. Job $i$ finishes earlier, so its lateness does not grow; job $j$ now finishes when $i$ used to, and since $d_j>d_i$ its lateness is at most $i$'s old lateness. So the maximum never increases. Remove every inversion and you get EDF.","title":"Proof idea"},{"t":"ex","level":"tricky","title":"[ADDED] Idle time never helps","problem":"Jobs (T=2, D=3), (T=1, D=1). Is waiting before starting ever useful?","asked":"Yes or no.","idea":"Delaying a job only makes it finish later.","steps":["EDF runs (1,1) first: finish 1, lateness 0; then (2,3): finish 3, lateness 0.","Any idle gap only pushes finish times later."],"ans":"No: an optimal schedule has no idle time.","mistake":"Inserting gaps to \"wait for\" deadlines."}],"remember":["EDF: earliest deadline first minimizes the maximum lateness.","Finish = running sum; lateness = max(0, finish - deadline).","Shortest-first and smallest-slack are wrong."],"quiz":[{"id":"gr-q10","concept":"Rule","type":"MCQ","stem":"Which rule minimizes the maximum lateness?","options":["shortest job first","earliest deadline first","longest job first","smallest slack first"],"key":[1],"diff":"easy","explain":"EDF is the proven rule.","why":{"A":"","B":"Correct.","C":"","D":""},"sec":"late"},{"id":"gr-q11","concept":"Compute","type":"SA","stem":"Jobs (T,D): (2,2), (2,4), (2,6). EDF maximum lateness?","num":{"ans":0,"tol":0},"diff":"easy","explain":"Finish 2, 4, 6 meet deadlines exactly.","sec":"late"},{"id":"gr-q12","concept":"Compute","type":"SA","stem":"Jobs (T,D): (3,3), (3,4). EDF maximum lateness?","num":{"ans":2,"tol":0},"diff":"easy","explain":"Finish 3, 6; lateness 0 and 2.","sec":"late"},{"id":"gr-q26","concept":"EDF","type":"SA","stem":"Jobs (T,D): (3,6), (2,8), (1,9), (4,9), (3,14), (2,15). Minimum maximum lateness?","num":{"ans":1,"tol":0},"diff":"easy","explain":"Run in deadline order; finish times 3, 5, 6, 10, 13, 15.","sec":"late"}]},{"id":"hub","title":"Compare, connect and revise: the whole topic on one page","studying":"All four greedy ideas with their rule, cost and counter-examples.","why":"Questions mix them: pick the right rule fast.","plain":"One table of rules, one of traps, and three mnemonics.","blocks":[{"t":"fig","svg":"<svg viewBox=\"0 0 700 400\" role=\"img\" aria-label=\"concept map\" style=\"max-width:700px\"><line x1=\"350\" y1=\"200\" x2=\"115\" y2=\"55\" stroke=\"#2f6fdf\" stroke-width=\"2.4\" opacity=\".7\"/><rect x=\"30\" y=\"35\" width=\"170\" height=\"70\" rx=\"10\" fill=\"color-mix(in srgb,#2f6fdf 10%,var(--card))\" stroke=\"#2f6fdf\" stroke-width=\"1.8\"/><text x=\"115\" y=\"51\" text-anchor=\"middle\" font-size=\"12\" font-weight=\"700\" fill=\"var(--ink)\">Huffman</text><text x=\"115\" y=\"66\" text-anchor=\"middle\" font-size=\"10.5\" fill=\"var(--mute)\">merge two smallest</text><text x=\"115\" y=\"80\" text-anchor=\"middle\" font-size=\"10.5\" fill=\"var(--mute)\">depth = length</text><text x=\"115\" y=\"94\" text-anchor=\"middle\" font-size=\"10.5\" fill=\"var(--mute)\">total = sum f x l</text><line x1=\"350\" y1=\"200\" x2=\"585\" y2=\"55\" stroke=\"#1c9a6c\" stroke-width=\"2.4\" opacity=\".7\"/><rect x=\"500\" y=\"35\" width=\"170\" height=\"70\" rx=\"10\" fill=\"color-mix(in srgb,#1c9a6c 10%,var(--card))\" stroke=\"#1c9a6c\" stroke-width=\"1.8\"/><text x=\"585\" y=\"51\" text-anchor=\"middle\" font-size=\"12\" font-weight=\"700\" fill=\"var(--ink)\">Intervals</text><text x=\"585\" y=\"66\" text-anchor=\"middle\" font-size=\"10.5\" fill=\"var(--mute)\">earliest finish first</text><text x=\"585\" y=\"80\" text-anchor=\"middle\" font-size=\"10.5\" fill=\"var(--mute)\">rooms = peak overlap</text><text x=\"585\" y=\"94\" text-anchor=\"middle\" font-size=\"10.5\" fill=\"var(--mute)\">start >= last end</text><line x1=\"350\" y1=\"200\" x2=\"115\" y2=\"325\" stroke=\"#c9811a\" stroke-width=\"2.4\" opacity=\".7\"/><rect x=\"30\" y=\"305\" width=\"170\" height=\"70\" rx=\"10\" fill=\"color-mix(in srgb,#c9811a 10%,var(--card))\" stroke=\"#c9811a\" stroke-width=\"1.8\"/><text x=\"115\" y=\"321\" text-anchor=\"middle\" font-size=\"12\" font-weight=\"700\" fill=\"var(--ink)\">Lateness</text><text x=\"115\" y=\"336\" text-anchor=\"middle\" font-size=\"10.5\" fill=\"var(--mute)\">earliest deadline first</text><text x=\"115\" y=\"350\" text-anchor=\"middle\" font-size=\"10.5\" fill=\"var(--mute)\">finish = running sum</text><text x=\"115\" y=\"364\" text-anchor=\"middle\" font-size=\"10.5\" fill=\"var(--mute)\">L = max(0, F - D)</text><line x1=\"350\" y1=\"200\" x2=\"585\" y2=\"325\" stroke=\"#b04a8f\" stroke-width=\"2.4\" opacity=\".7\"/><rect x=\"500\" y=\"305\" width=\"170\" height=\"70\" rx=\"10\" fill=\"color-mix(in srgb,#b04a8f 10%,var(--card))\" stroke=\"#b04a8f\" stroke-width=\"1.8\"/><text x=\"585\" y=\"321\" text-anchor=\"middle\" font-size=\"12\" font-weight=\"700\" fill=\"var(--ink)\">Counter-examples</text><text x=\"585\" y=\"336\" text-anchor=\"middle\" font-size=\"10.5\" fill=\"var(--mute)\">coins 1,3,4</text><text x=\"585\" y=\"350\" text-anchor=\"middle\" font-size=\"10.5\" fill=\"var(--mute)\">Bellman-Ford is DP</text><text x=\"585\" y=\"364\" text-anchor=\"middle\" font-size=\"10.5\" fill=\"var(--mute)\">one example disproves</text><line x1=\"350\" y1=\"200\" x2=\"350\" y2=\"350\" stroke=\"#d0463b\" stroke-width=\"2.4\" opacity=\".7\"/><rect x=\"265\" y=\"330\" width=\"170\" height=\"70\" rx=\"10\" fill=\"color-mix(in srgb,#d0463b 10%,var(--card))\" stroke=\"#d0463b\" stroke-width=\"1.8\"/><text x=\"350\" y=\"346\" text-anchor=\"middle\" font-size=\"12\" font-weight=\"700\" fill=\"var(--ink)\">Cost</text><text x=\"350\" y=\"361\" text-anchor=\"middle\" font-size=\"10.5\" fill=\"var(--mute)\">sort O(n log n)</text><text x=\"350\" y=\"375\" text-anchor=\"middle\" font-size=\"10.5\" fill=\"var(--mute)\">heap O(n log n)</text><text x=\"350\" y=\"389\" text-anchor=\"middle\" font-size=\"10.5\" fill=\"var(--mute)\">scan O(n)</text><ellipse cx=\"350\" cy=\"200\" rx=\"78\" ry=\"30\" fill=\"#fff1a1\" stroke=\"#c9811a\" stroke-width=\"2\"/><text x=\"350\" y=\"205\" text-anchor=\"middle\" font-size=\"13\" font-weight=\"700\" fill=\"#222\">Greedy</text></svg>","caption":"Concept map."},{"t":"table","head":["Problem","Greedy rule","Data structure","Time","Optimal?"],"rows":[["Huffman coding","merge two smallest weights","min-heap","$O(n\\log n)$","yes"],["max activities, one room","earliest finish first","sort","$O(n\\log n)$","yes"],["min meeting rooms","sweep or earliest-free room","min-heap or sort of events","$O(n\\log n)$","yes"],["min max lateness","earliest deadline first","sort","$O(n\\log n)$","yes"],["coin change, any coins","largest coin first","sort","$O(k\\log k)$ sort + one step per coin used","**no**"]]},{"t":"table","head":["Formula or method","Use"],"rows":[["total Huffman bits","$\\sum f_i\\ell_i$ (= sum of merge weights)"],["sum of code lengths","$\\sum\\ell_i$ (message with each symbol once)"],["percent saved","(old - new) / old"],["lateness","$\\max(0,F_i-D_i)$, $F_i$ = running sum"],["rooms","max simultaneous meetings, ends before starts at ties"]]},{"t":"table","head":["Common mistake","Correction"],"rows":[["sorting activities by start","sort by finish"],["using `>` for compatibility","start >= last finish"],["merging the two largest in Huffman","two smallest"],["saying greedy is always optimal","false; coins {1,3,4}"],["saying Bellman-Ford is greedy","dynamic programming"]]},{"t":"co","kind":"tip","md":"Mnemonics: **\"Small-Small-Sum\"** (Huffman). **\"Finish Fast, Fit Many\"** (intervals). **\"Due Date First\"** (lateness).","title":"Remember these"},{"t":"co","kind":"remember","md":"Revision: Huffman merge-smallest; activities earliest finish; lateness earliest deadline; one counter-example kills a greedy rule.","title":"One-line summary"}],"remember":["Four rules: merge smallest, earliest finish, peak overlap, earliest deadline."],"quiz":[{"id":"gr-q15","concept":"Rule","type":"MCQ","stem":"Earliest finish time first is optimal for:","options":["minimum rooms","maximum activities in one room","minimum lateness","Huffman"],"key":[1],"diff":"easy","explain":"Activity selection.","why":{"A":"","B":"Correct.","C":"","D":""},"sec":"hub"},{"id":"gr-q16","concept":"Drill","type":"SA","stem":"Percent saved: 6 bits fixed, 4.5 bits average?","num":{"ans":25,"tol":0},"diff":"easy","explain":"(6-4.5)/6.","sec":"hub"},{"id":"gr-q17","concept":"DP","type":"MCQ","stem":"Which is not greedy?","options":["Huffman","Prim","Bellman-Ford","Dijkstra"],"key":[2],"diff":"easy","explain":"Bellman-Ford is DP.","why":{"A":"","B":"","C":"Correct.","D":""},"sec":"hub"}]}],"patterns":[{"name":"Huffman: lengths, total bits, validity, properties","first":"Merge the two smallest; depth = code length; total = sum of freq x length.","ids":["6406531338315","6406532035104","6406532180383","6406532180385","640653351977","6406531172986","640653690095","6406531021266","640653771120","640653854180","640653586789"]},{"name":"Max activities and minimum rooms","first":"One room: sort by finish. Many rooms: peak simultaneous meetings.","ids":["6406532180384","640653586790","640653690096","6406531172991","6406532035103","640653351978","640653771121","640653771122","6406531021264"]},{"name":"Minimum maximum lateness","first":"Sort by deadline, accumulate finish times.","ids":["6406532035105","640653854181","6406531172987"]},{"name":"Is the greedy rule correct? Counter-examples","first":"Try to break the rule on a tiny input. Bellman-Ford and Floyd-Warshall are not greedy.","ids":["6406531338313","6406531021265","640653854182"]}],"pyqs":[],"practice":[],"remember":{"facts":["Greedy = locally best, never undone; needs a proof.","Huffman: merge two smallest, depth = code length, total = $\\sum f\\ell$.","Activities: earliest finish, start $\\ge$ last finish.","Rooms: peak simultaneous meetings.","Lateness: earliest deadline first.","Bellman-Ford and Floyd-Warshall are DP."],"triggers":[["\"total bits ... Huffman\"","$\\sum f_i\\ell_i$"],["\"message ABCDEF\" (each once)","sum of lengths"],["\"maximum number of activities\"","sort by finish"],["\"minimum rooms\"","peak overlap"],["\"minimum lateness\"","sort by deadline"],["\"counter-example\"","compare greedy with optimal"]],"traps":["Merging the two largest.","Sorting activities by start.","Using > instead of >=.","Believing greedy is always optimal.","Dividing the saving by the new size."],"hooks":["Small-Small-Sum.","Finish Fast, Fit Many.","Due Date First."],"moves":[["Huffman PYQ","list weights, merge two smallest, read depths","3 min","sum of merges = weighted total"],["activity selection","sort by finish, scan with >=","2 min","chosen ones do not overlap"],["meeting rooms","events +1/-1, ends first, peak","2 min","peak at most the number of meetings"],["lateness","sort by deadline, running sum","2 min","brute force on 3 jobs"],["is greedy correct","try a tiny counter-example","2 min","compare with DP"]]},"formulas":[{"name":"Total Huffman bits","tex":"\\sum f_i\\,\\ell_i","cond":"frequencies $f_i$, code lengths $\\ell_i$"},{"name":"Percent saved","tex":"\\frac{old-new}{old}\\times100","cond":"relative to the original"},{"name":"Lateness","tex":"L_i=\\max(0,F_i-D_i)","cond":"$F_i$ = running sum of durations"},{"name":"Merges in Huffman","tex":"n-1","cond":"$n$ symbols"}],"flash":[{"id":"gr-f1","kind":"concept","front":"Huffman: which two trees are merged?","back":"The two with the smallest weights"},{"id":"gr-f2","kind":"formula","front":"Total bits with frequencies","back":"$\\sum f_i\\ell_i$"},{"id":"gr-f3","kind":"concept","front":"Max activities rule","back":"Earliest finish time first"},{"id":"gr-f4","kind":"concept","front":"Minimum rooms equals","back":"Peak number of simultaneous meetings"},{"id":"gr-f5","kind":"concept","front":"Min max lateness rule","back":"Earliest deadline first"},{"id":"gr-f6","kind":"trap","front":"Is Bellman-Ford greedy?","back":"No: dynamic programming"},{"id":"gr-f7","kind":"trap","front":"Is the Huffman tree complete?","back":"No: strict binary, not complete"},{"id":"gr-f8","kind":"concept","front":"Huffman time with a min-heap","back":"$O(n\\log n)$"},{"id":"gr-f9","kind":"concept","front":"Exchange argument","back":"Swap an optimal solution's choice for the greedy one without making it worse"},{"id":"gr-f10","kind":"formula","front":"Huffman total bits shortcut","back":"Sum of all merge weights"},{"id":"gr-f11","kind":"concept","front":"Why rooms = peak overlap","back":"Peak is a lower bound, and the room-filling procedure meets it"},{"id":"gr-f12","kind":"trap","front":"Does idle time help lateness?","back":"Never"}],"test":[{"id":"gr-t1","concept":"Rule","type":"MCQ","stem":"Maximum activities in one room: sort by","options":["start","finish","duration","random"],"key":[1],"diff":"easy","explain":"Earliest finish.","why":{"A":"","B":"Correct.","C":"","D":""}},{"id":"gr-t2","concept":"Huffman","type":"SA","stem":"Frequencies 1, 1, 2, 4: total bits?","num":{"ans":14,"tol":0},"diff":"easy","explain":"Merges 2, 4, 8: sum 14."},{"id":"gr-t3","concept":"Rooms","type":"SA","stem":"Meetings (0,3), (1,4), (2,5), (6,7): rooms?","num":{"ans":3,"tol":0},"diff":"easy","explain":"Three overlap at time 2.5."},{"id":"gr-t4","concept":"Prefix","type":"MCQ","stem":"Which is prefix-free?","options":["0, 01","1, 10","0, 10, 11","1, 11"],"key":[2],"diff":"easy","explain":"No code starts another.","why":{"A":"","B":"","C":"Correct.","D":""}},{"id":"gr-t5","concept":"Lateness","type":"SA","stem":"Two jobs with (duration, deadline) = (2, 2) and (1, 2). What is the minimum possible maximum lateness?","num":{"ans":1,"tol":0},"diff":"easy","explain":"Both deadlines are 2, so either order is EDF. The second job always finishes at time 3, one unit late. Minimum = 1."},{"id":"gr-t6","concept":"Greedy","type":"MCQ","stem":"Greedy is always optimal:","options":["True","False"],"key":[1],"diff":"easy","explain":"Counter-example: coins {1,3,4}.","why":{"A":"","B":"Correct."}},{"id":"gr-t7","concept":"Huffman","type":"SA","stem":"Frequencies 5, 9, 12, 13, 16, 45: total bits?","num":{"ans":224,"tol":0},"diff":"easy","explain":"Sum of merges."},{"id":"gr-t8","concept":"Counter","type":"SA","stem":"Coins {1,5,6,9}, x = 11: optimal number of coins?","num":{"ans":2,"tol":0},"diff":"easy","explain":"6 + 5."},{"id":"gr-t9","concept":"Rooms","type":"SA","stem":"Meetings (0,4), (1,3), (2,6), (5,8), (7,9), (3,5): rooms?","num":{"ans":3,"tol":0},"diff":"easy","explain":"Peak overlap 3."}],"checklist":["I can build a Huffman tree and read lengths.","I can tell total bits from sum of lengths.","I can do activity selection with >=.","I can count rooms by sweeping.","I can compute lateness with EDF.","I can find a coin counter-example."],"cheat":[{"t":"co","kind":"formula","md":"Huffman: merge two smallest; total $=\\sum f\\ell$ = sum of merge weights; strict binary tree; prefix codes."},{"t":"co","kind":"formula","md":"Activities: sort by finish, take if start >= last finish. Rooms: peak overlap. Lateness: sort by deadline, running sum."},{"t":"co","kind":"formula","md":"Greedy needs a proof. Coins {1,3,4} for 6 breaks it. Bellman-Ford and Floyd-Warshall are DP."}]};

/* Lesson frame: every lesson opens with its question and reason and closes with a memory line and a method. */
(function(F){PDSA.topics["greedy"].sections.forEach(function(s){var f=F[s.id];if(!f)throw new Error("no frame for "+s.id);
 var at=s.blocks.findIndex(function(b){return b.t==="co"&&(b.kind==="def"||b.kind==="formula")});
 s.blocks.splice(at<0?Math.min(1,s.blocks.length):at+1,0,f.w);s.blocks.unshift(f.q);s.blocks.push.apply(s.blocks,f.end)})})({
 "map": {
  "q": {
   "t": "p",
   "md": "**The question this lesson answers.** When is it safe to decide now and never look back?"
  },
  "w": {
   "t": "p",
   "md": "**Why it works.** Greedy methods are correct only when some best solution agrees with the first choice, which has to be argued."
  },
  "end": [
   {
    "t": "co",
    "kind": "remember",
    "title": "Memory line",
    "md": "**Fast, but needs a proof.**"
   }
  ]
 },
 "idea": {
  "q": {
   "t": "p",
   "md": "**The question this lesson answers.** How do you tell whether a greedy rule really works?"
  },
  "w": {
   "t": "p",
   "md": "**Why it works.** One counter-example is enough to reject a rule, while accepting it needs an argument that swapping in the greedy choice never makes things worse."
  },
  "end": [
   {
    "t": "co",
    "kind": "remember",
    "title": "Memory line",
    "md": "**Break it or prove it.**"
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
      "State the rule."
     ],
     [
      "2",
      "Try small cases to break it."
     ],
     [
      "3",
      "If it survives, look for the exchange argument."
     ]
    ]
   }
  ]
 },
 "huff": {
  "q": {
   "t": "p",
   "md": "**The question this lesson answers.** How do common letters get shorter codes?"
  },
  "w": {
   "t": "p",
   "md": "**Why it works.** The two rarest symbols can safely be placed deepest as siblings, and merging them leaves a smaller problem of the same kind."
  },
  "end": [
   {
    "t": "co",
    "kind": "remember",
    "title": "Memory line",
    "md": "**Always merge the two smallest.**"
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
      "List the weights."
     ],
     [
      "2",
      "Merge the two smallest."
     ],
     [
      "3",
      "Repeat until one tree remains."
     ],
     [
      "4",
      "Read codes from root to leaf."
     ]
    ]
   }
  ]
 },
 "ivl": {
  "q": {
   "t": "p",
   "md": "**The question this lesson answers.** Which meetings should be accepted, or how many rooms are needed?"
  },
  "w": {
   "t": "p",
   "md": "**Why it works.** Finishing earliest leaves the most time for the rest; rooms are forced by the greatest number of meetings running together."
  },
  "end": [
   {
    "t": "co",
    "kind": "remember",
    "title": "Memory line",
    "md": "**One room: earliest finish. Rooms: peak overlap.**"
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
      "One room: sort by finish time."
     ],
     [
      "2",
      "Take each meeting that starts after the last one ends."
     ],
     [
      "3",
      "Many rooms: find the largest overlap."
     ]
    ]
   }
  ]
 },
 "late": {
  "q": {
   "t": "p",
   "md": "**The question this lesson answers.** In what order should jobs with deadlines be done?"
  },
  "w": {
   "t": "p",
   "md": "**Why it works.** Swapping two neighbours that are out of deadline order never increases the worst lateness."
  },
  "end": [
   {
    "t": "co",
    "kind": "remember",
    "title": "Memory line",
    "md": "**Earliest deadline first.**"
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
      "Sort by deadline."
     ],
     [
      "2",
      "Add durations to get finish times."
     ],
     [
      "3",
      "Subtract each deadline."
     ],
     [
      "4",
      "Take the largest."
     ]
    ]
   }
  ]
 },
 "hub": {
  "q": {
   "t": "p",
   "md": "**The question this lesson answers.** Which greedy rule belongs to which problem?"
  },
  "w": {
   "t": "p",
   "md": "**Why it works.** Each problem has one correct key to sort by, and the traps use the others."
  },
  "end": [
   {
    "t": "co",
    "kind": "remember",
    "title": "Memory line",
    "md": "**Right key, right answer.**"
   }
  ]
 }
});

/* Greedy depth: a skip-ahead question per lesson and a tricky worked example before its memory line. */
(function(D){PDSA.topics["greedy"].sections.forEach(function(s){var d=D[s.id];if(!d)throw new Error("nothing for "+s.id);
 s.diagnostic=d.diagnostic;if(!d.tricky)return;var at=s.blocks.findIndex(function(b){return b.t==="co"&&b.title==="Memory line"});
 s.blocks.splice(at<0?s.blocks.length:at,0,d.tricky)})})({
 "map": {
  "diagnostic": {
   "type": "MCQ",
   "stem": "Once a greedy method has made a choice, it",
   "options": [
    "never undoes it",
    "may backtrack",
    "tries all other choices"
   ],
   "key": [
    0
   ],
   "explain": "That is what makes it greedy.",
   "id": "gd-d-map",
   "concept": "Quick check",
   "diff": "medium",
   "sec": "map"
  },
  "tricky": null
 },
 "idea": {
  "diagnostic": {
   "type": "SA",
   "stem": "Using largest-first with coins $\\{1,5,10\\}$, how many coins pay 18?",
   "num": {
    "ans": 5,
    "tol": 0
   },
   "explain": "$10+5+1+1+1$.",
   "id": "gd-d-idea",
   "concept": "Quick check",
   "diff": "medium",
   "sec": "idea"
  },
  "tricky": {
   "t": "ex",
   "level": "tricky",
   "title": "Largest-first can waste coins",
   "problem": "With coins $\\{1,7,10\\}$, pay 14 by taking the largest coin first. Is that the fewest?",
   "asked": "Both counts.",
   "idea": "Look for a combination the greedy rule never tries.",
   "steps": [
    "Greedy takes 10, then four 1s: 5 coins.",
    "Two coins of 7 also make 14."
   ],
   "ans": "Greedy uses 5 coins; the best uses 2.",
   "mistake": "Trusting the rule because it works for other coin sets."
  }
 },
 "huff": {
  "diagnostic": {
   "type": "MCQ",
   "stem": "Huffman's method merges, at each step,",
   "options": [
    "the two smallest weights",
    "the two largest weights",
    "the smallest and the largest"
   ],
   "key": [
    0
   ],
   "explain": "Rare symbols go deepest.",
   "id": "gd-d-huff",
   "concept": "Quick check",
   "diff": "medium",
   "sec": "huff"
  },
  "tricky": {
   "t": "ex",
   "level": "tricky",
   "title": "A one-sided tree",
   "problem": "Build the Huffman tree for frequencies $1,1,2,3,5,8$. What is the total number of encoded bits?",
   "asked": "A number.",
   "idea": "The total equals the sum of all merged weights.",
   "steps": [
    "Merge $1+1=2$, then $2+2=4$.",
    "Then $3+4=7$, $5+7=12$, $8+12=20$.",
    "Add the merged weights: $2+4+7+12+20$."
   ],
   "ans": "$45$ bits",
   "mistake": "Adding only the final weight 20."
  }
 },
 "ivl": {
  "diagnostic": {
   "type": "MCQ",
   "stem": "To fit the most activities in one room, sort by",
   "options": [
    "finish time",
    "start time",
    "length"
   ],
   "key": [
    0
   ],
   "explain": "Finishing early leaves the most room.",
   "id": "gd-d-ivl",
   "concept": "Quick check",
   "diff": "medium",
   "sec": "ivl"
  },
  "tricky": {
   "t": "ex",
   "level": "tricky",
   "title": "Shortest first fails",
   "problem": "Activities $(0,5)$, $(4,6)$, $(5,10)$. What does \"shortest first\" achieve, and what is possible?",
   "asked": "Two counts.",
   "idea": "A short activity can block two others.",
   "steps": [
    "The shortest is $(4,6)$.",
    "It overlaps both others, so only 1 is taken.",
    "$(0,5)$ and $(5,10)$ fit together."
   ],
   "ans": "Shortest first: 1. Best: 2.",
   "mistake": "Assuming short activities always leave more room."
  }
 },
 "late": {
  "diagnostic": {
   "type": "MCQ",
   "stem": "Earliest deadline first orders jobs by",
   "options": [
    "deadline",
    "duration",
    "arrival"
   ],
   "key": [
    0
   ],
   "explain": "The most urgent goes first.",
   "id": "gd-d-late",
   "concept": "Quick check",
   "diff": "medium",
   "sec": "late"
  },
  "tricky": {
   "t": "ex",
   "level": "tricky",
   "title": "Shortest job first fails",
   "problem": "Jobs (time, deadline): $(1,10)$ and $(5,5)$. Compare the worst lateness of shortest-first with earliest-deadline-first.",
   "asked": "Two numbers.",
   "idea": "Add the times and subtract each deadline.",
   "steps": [
    "Shortest first: finishes at 1 and 6; the second is 1 late.",
    "Deadline first: finishes at 5 and 6; neither is late."
   ],
   "ans": "1 against 0.",
   "mistake": "Choosing the quick job first because it finishes early."
  }
 },
 "hub": {
  "diagnostic": {
   "type": "MCQ",
   "stem": "The fewest rooms for a set of meetings equals",
   "options": [
    "the greatest number running at once",
    "the number of meetings",
    "the longest meeting"
   ],
   "key": [
    0
   ],
   "explain": "Each simultaneous meeting needs its own room.",
   "id": "gd-d-hub",
   "concept": "Quick check",
   "diff": "medium",
   "sec": "hub"
  },
  "tricky": null
 }
});

/* Everyday pictures for the idea. */
(function(A){PDSA.topics["greedy"].sections.forEach(function(s){if(A[s.id])s.blocks.splice(1,0,A[s.id])})})({
 "idea": {
  "t": "co",
  "kind": "analogy",
  "title": "Picture it",
  "md": "Filling a plate at a buffet by always taking the tastiest item that still fits, and never putting anything back. Sometimes that is the best plate, sometimes not."
 },
 "huff": {
  "t": "co",
  "kind": "analogy",
  "title": "Picture it",
  "md": "Text slang: the words used most get the shortest forms."
 },
 "ivl": {
  "t": "co",
  "kind": "analogy",
  "title": "Picture it",
  "md": "Booking one hall: accept the event that frees the hall earliest, so the most time is left for others."
 },
 "late": {
  "t": "co",
  "kind": "analogy",
  "title": "Picture it",
  "md": "Homework with due dates: finishing the one due soonest first keeps the worst delay small."
 }
});

/* New words and explain-it-back, one per lesson. */
(function(W){PDSA.topics["greedy"].sections.forEach(function(s){var w=W[s.id];if(!w)return;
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
     "**greedy choice**",
     "the option that looks best now, never revised"
    ],
    [
     "**optimal**",
     "no other solution is better"
    ],
    [
     "**counter-example**",
     "one input where the method fails"
    ]
   ]
  },
  {
   "t": "back",
   "q": "How do you show that a greedy rule is wrong?",
   "a": "Give one input where another choice produces a better result than the rule does."
  }
 ],
 "huff": [
  {
   "t": "table",
   "head": [
    "New word",
    "Meaning"
   ],
   "rows": [
    [
     "**prefix code**",
     "no code word is the beginning of another"
    ],
    [
     "**frequency**",
     "how often a symbol occurs"
    ],
    [
     "**depth of a symbol**",
     "the length of its code"
    ]
   ]
  },
  {
   "t": "back",
   "q": "Why are the two rarest symbols merged first?",
   "a": "They can safely be the deepest leaves, so the longest codes go to the symbols that cost least."
  }
 ],
 "ivl": [
  {
   "t": "table",
   "head": [
    "New word",
    "Meaning"
   ],
   "rows": [
    [
     "**compatible**",
     "two activities that do not overlap"
    ],
    [
     "**earliest finish**",
     "the rule of choosing what ends first"
    ],
    [
     "**depth**",
     "the largest number of activities running at one time"
    ]
   ]
  },
  {
   "t": "back",
   "q": "Why does the minimum number of rooms equal the depth?",
   "a": "That many activities overlap at one moment, so fewer rooms are impossible, and assigning free rooms in start order never needs more."
  }
 ],
 "late": [
  {
   "t": "table",
   "head": [
    "New word",
    "Meaning"
   ],
   "rows": [
    [
     "**deadline**",
     "the time by which a job is due"
    ],
    [
     "**lateness**",
     "finish time minus deadline, or 0 if on time"
    ],
    [
     "**exchange argument**",
     "swapping two neighbours never makes the answer worse"
    ]
   ]
  },
  {
   "t": "back",
   "q": "Why is earliest deadline first optimal?",
   "a": "Swapping two neighbouring jobs that are out of deadline order cannot increase the maximum lateness, so sorting by deadline is as good as any order."
  }
 ]
});

/* A diagram for each lesson that had none. */
(function(F){PDSA.topics["greedy"].sections.forEach(function(s){if(F[s.id])s.blocks.splice(3,0,F[s.id])})})({
 "idea": {
  "t": "fig",
  "svg": "<svg viewBox=\"0 0 360 222\" role=\"img\" aria-label=\"A greedy method: sort or heap the options, then take the best option now, then keep it if it still fits, then repeat, never undo\" style=\"display:block;width:100%;max-width:420px;height:auto;margin:10px auto;color:inherit\"><rect x=\"10\" y=\"1\" width=\"340\" height=\"38\" rx=\"9\" fill=\"none\" stroke=\"currentColor\" stroke-opacity=\".55\" stroke-width=\"1.5\"/><text x=\"180\" y=\"25\" text-anchor=\"middle\" font-size=\"13\" fill=\"currentColor\">sort or heap the options</text><path d=\"M180 41v13m-5-5l5 6 5-6\" fill=\"none\" stroke=\"currentColor\" stroke-opacity=\".7\" stroke-width=\"1.5\"/><rect x=\"10\" y=\"59\" width=\"340\" height=\"38\" rx=\"9\" fill=\"none\" stroke=\"currentColor\" stroke-opacity=\".55\" stroke-width=\"1.5\"/><text x=\"180\" y=\"83\" text-anchor=\"middle\" font-size=\"13\" fill=\"currentColor\">take the best option now</text><path d=\"M180 99v13m-5-5l5 6 5-6\" fill=\"none\" stroke=\"currentColor\" stroke-opacity=\".7\" stroke-width=\"1.5\"/><rect x=\"10\" y=\"117\" width=\"340\" height=\"38\" rx=\"9\" fill=\"none\" stroke=\"currentColor\" stroke-opacity=\".55\" stroke-width=\"1.5\"/><text x=\"180\" y=\"141\" text-anchor=\"middle\" font-size=\"13\" fill=\"currentColor\">keep it if it still fits</text><path d=\"M180 157v13m-5-5l5 6 5-6\" fill=\"none\" stroke=\"currentColor\" stroke-opacity=\".7\" stroke-width=\"1.5\"/><rect x=\"10\" y=\"175\" width=\"340\" height=\"38\" rx=\"9\" fill=\"none\" stroke=\"currentColor\" stroke-opacity=\".55\" stroke-width=\"1.5\"/><text x=\"180\" y=\"199\" text-anchor=\"middle\" font-size=\"13\" fill=\"currentColor\">repeat, never undo</text></svg>",
  "caption": "A greedy method"
 }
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
 "topic": "greedy",
 "edit": {
  "huff": {
   "blocks": [
    {
     "keep": "**The question this lesson answers.** Ho"
    },
    {
     "keep": "how often a symbol occurs"
    },
    {
     "keep": "Text slang: the words used most get the "
    },
    {
     "keep": "A computer normally stores each characte"
    },
    {
     "keep": "**Prefix property.** In a prefix code **"
    },
    {
     "keep": "fixed length 2: never a prefix of anothe"
    },
    {
     "keep": "**Why does a tree give a prefix code?** "
    },
    {
     "keep": "**Huffman algorithm.** (1) Make a one-no"
    },
    {
     "t": "co",
     "kind": "formula",
     "title": "Why merging the two smallest is safe",
     "md": "Cost of a tree = sum of frequency × depth. Take any **best** tree, and let $x,y$ be the two rarest symbols.\n\n1. A deepest leaf $d$ must have a sibling, otherwise it could move up and save bits.\n2. Swap $x$ with $d$. The cost changes by $(f_x-f_d)(\\text{depth}_d-\\text{depth}_x)$. The first factor is $\\le 0$ and the second is $\\ge 0$, so the cost does **not go up**.\n3. Swap $y$ with the sibling in the same way.\n\nSo some best tree has $x$ and $y$ as deepest siblings: merging them first loses nothing."
    },
    {
     "t": "p",
     "md": "**Then repeat.** Treat the pair as one symbol of frequency $f_x+f_y$. Every tree containing that pair costs the smaller tree's cost plus $f_x+f_y$, so the best choice for the smaller problem is also best for the original."
    },
    {
     "t": "back",
     "q": "A symbol of frequency 1 sits at depth 1 and a symbol of frequency 6 sits at depth 3. How much does swapping them change the total?",
     "a": "It saves 10 bits: before 1×1 + 6×3 = 19, after 1×3 + 6×1 = 9. The rarer symbol belongs deeper."
    },
    {
     "keep": "import heapq\n\ndef huffman_lengths(freq):"
    },
    {
     "keep": "**Complexity.** There are $n-1$ merges, "
    },
    {
     "keep": "smallest: **subtree (12)** and **B (20)*"
    },
    {
     "keep": "bits used (freq x length)"
    },
    {
     "keep": "A fixed-length code for 4 symbols uses 2"
    },
    {
     "keep": "**Two different questions.** \"Total bits"
    },
    {
     "keep": "smallest: **subtree (8)** and **F (11)**"
    },
    {
     "keep": "Result: A-3, B-2, C-5, D-1, E-5, F-4"
    },
    {
     "keep": "**Ties.** When two weights tie, differen"
    },
    {
     "keep": "the two lowest-frequency symbols have eq"
    },
    {
     "keep": "Frequencies a:5, b:9, c:12. Huffman code"
    },
    {
     "keep": "1000 characters, fixed 4 bits each. Huff"
    },
    {
     "keep": "adding 0 and 1 wrongly so lengths differ"
    },
    {
     "keep": "**Mnemonic \"Small-Small-Sum\".** Take the"
    },
    {
     "keep": "**Step 1.** Take the two smallest: **a ("
    },
    {
     "keep": "36"
    },
    {
     "keep": "Fixed-length coding of 6 symbols needs 3"
    },
    {
     "keep": "**Shortcut for total bits:** add up ever"
    },
    {
     "keep": "Probabilities 0.4, 0.3, 0.2, 0.1. Averag"
    },
    {
     "keep": "Choice 2: merge a leaf with the **new no"
    },
    {
     "keep": "Build the Huffman tree for frequencies $"
    },
    {
     "keep": "They can safely be the deepest leaves, s"
    },
    {
     "keep": "**Always merge the two smallest.**"
    },
    {
     "keep": "Read codes from root to leaf."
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
 "topic": "greedy",
 "ops": [
  [
   "idea",
   "text",
   "(1, 2, 5, 10, 25 style)",
   "(1, 5, 10, 25 style)"
  ],
  [
   "idea",
   "text",
   "coins 1, 7, 10... see below",
   "coins 1, 5, 12, 15 paying 24 (below)"
  ],
  [
   "idea",
   "replace",
   "**Coin counter-example, computed.**",
   [
    {
     "t": "p",
     "md": "**Coin counter-example.** Coins $\\{1,5,12,15\\}$, pay 24. Greedy takes 15, then 5, then four 1s: **6 coins**. The best is 12 + 12 = **2 coins**. So largest-first is not optimal here."
    }
   ]
  ],
  [
   "idea",
   "replace",
   "The five PYQ coin sets",
   [
    {
     "t": "trace",
     "title": "Testing greedy on five coin sets",
     "head": [
      "coins",
      "amount",
      "greedy (largest first)",
      "best possible",
      "counter-example?"
     ],
     "rows": [
      [
       "[1, 5, 12, 15]",
       "24",
       "6",
       "2",
       "**yes**"
      ],
      [
       "[1, 4, 6]",
       "8",
       "3",
       "2",
       "**yes**"
      ],
      [
       "[1, 2, 5]",
       "18",
       "5",
       "5",
       "no"
      ],
      [
       "[1, 8, 9]",
       "16",
       "8",
       "2",
       "**yes**"
      ],
      [
       "[1, 5, 10, 25]",
       "41",
       "4",
       "4",
       "no"
      ]
     ],
     "stepper": false,
     "noteLast": false,
     "foot": "One amount where greedy loses is enough. A row that says \"no\" does not prove greedy is always right for that coin set."
    }
   ]
  ],
  [
   "huff",
   "replace",
   "Huffman on A:50, B:20, C:2, D:10",
   []
  ],
  [
   "huff",
   "replace",
   "\"bits used (freq x length)\"],\"rows\":[[\"A\",\"50\"",
   []
  ],
  [
   "huff",
   "replace",
   "Huffman uses **126** bits",
   []
  ],
  [
   "huff",
   "text",
   " (as in the PYQ \"message ABCDEF\")",
   ""
  ],
  [
   "huff",
   "replace",
   "Huffman on A:13, B:30",
   []
  ],
  [
   "huff",
   "replace",
   "Result: A-3, B-2, C-5",
   []
  ],
  [
   "huff",
   "replace",
   "**Ties.** When two weights tie",
   [
    {
     "t": "p",
     "md": "**Ties.** When two weights tie, different choices can give **different code lengths** for individual symbols, but the total of frequency × length is the same for every valid Huffman tree. The tie example below shows it."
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
})("greedy", [
 ["huff", "replace", "frames", "[ADDED] Classic 6-symbol", [{"t":"frames","title":"[ADDED] Classic 6-symbol example (a:5, b:9, c:12, d:13, e:16, f:45)","algo":{"name":"huffman","freq":{"a":5,"b":9,"c":12,"d":13,"e":16,"f":45}},"frames":[
  {"fig":{"forest":[{"v":"a","id":"a","s":"5"},{"v":"b","id":"b","s":"9"},{"v":"c","id":"c","s":"12"},{"v":"d","id":"d","s":"13"},{"v":"e","id":"e","s":"16"},{"v":"f","id":"f","s":"45"}],"bits":true},"text":"Every symbol is a one-node tree; the number under it is its frequency. They wait in a **min-heap**.","metrics":[["Current operation","Start"],["Trees in queue","6"],["Merge total","0"]],"sync":{"type":"pq","items":["a:5","b:9","c:12","d:13","e:16","f:45"],"label":"Min-heap (smallest first)"}},
  {"fig":{"forest":[{"v":"a","id":"a","s":"5"},{"v":"b","id":"b","s":"9"},{"v":"c","id":"c","s":"12"},{"v":"d","id":"d","s":"13"},{"v":"e","id":"e","s":"16"},{"v":"f","id":"f","s":"45"}],"bits":true},"text":"Remove the two smallest trees: **a** (5) and **b** (9).","metrics":[["Current operation","Pop 5 and 9"],["Trees in queue","6"],["Merge total","0"]],"sync":{"type":"pq","items":["a:5","b:9","c:12","d:13","e:16","f:45"],"label":"Min-heap (smallest first)","act":[0,1]},"act":["a","b"],"link":[["a","b"]]},
  {"fig":{"forest":[{"v":"c","id":"c","s":"12"},{"v":"d","id":"d","s":"13"},{"v":"14","id":"m1","l":{"v":"a","id":"a","s":"5"},"r":{"v":"b","id":"b","s":"9"}},{"v":"e","id":"e","s":"16"},{"v":"f","id":"f","s":"45"}],"bits":true},"text":"Join them under a new node of weight **14** (left edge 0, right edge 1) and push it back.","metrics":[["Current operation","Merge into 14"],["Trees in queue","5"],["Merge total","14"]],"sync":{"type":"pq","items":["c:12","d:13","•:14","e:16","f:45"],"label":"Min-heap (smallest first)","act":[2]},"act":["m1"]},
  {"fig":{"forest":[{"v":"c","id":"c","s":"12"},{"v":"d","id":"d","s":"13"},{"v":"14","id":"m1","l":{"v":"a","id":"a","s":"5"},"r":{"v":"b","id":"b","s":"9"}},{"v":"e","id":"e","s":"16"},{"v":"f","id":"f","s":"45"}],"bits":true},"text":"Remove the two smallest trees: **c** (12) and **d** (13).","metrics":[["Current operation","Pop 12 and 13"],["Trees in queue","5"],["Merge total","14"]],"sync":{"type":"pq","items":["c:12","d:13","•:14","e:16","f:45"],"label":"Min-heap (smallest first)","act":[0,1]},"act":["c","d"],"link":[["c","d"]]},
  {"fig":{"forest":[{"v":"14","id":"m1","l":{"v":"a","id":"a","s":"5"},"r":{"v":"b","id":"b","s":"9"}},{"v":"e","id":"e","s":"16"},{"v":"25","id":"m2","l":{"v":"c","id":"c","s":"12"},"r":{"v":"d","id":"d","s":"13"}},{"v":"f","id":"f","s":"45"}],"bits":true},"text":"Join them under a new node of weight **25** (left edge 0, right edge 1) and push it back.","metrics":[["Current operation","Merge into 25"],["Trees in queue","4"],["Merge total","39"]],"sync":{"type":"pq","items":["•:14","e:16","•:25","f:45"],"label":"Min-heap (smallest first)","act":[2]},"act":["m2"]},
  {"fig":{"forest":[{"v":"14","id":"m1","l":{"v":"a","id":"a","s":"5"},"r":{"v":"b","id":"b","s":"9"}},{"v":"e","id":"e","s":"16"},{"v":"25","id":"m2","l":{"v":"c","id":"c","s":"12"},"r":{"v":"d","id":"d","s":"13"}},{"v":"f","id":"f","s":"45"}],"bits":true},"text":"Remove the two smallest trees: **subtree 14** (14) and **e** (16).","metrics":[["Current operation","Pop 14 and 16"],["Trees in queue","4"],["Merge total","39"]],"sync":{"type":"pq","items":["•:14","e:16","•:25","f:45"],"label":"Min-heap (smallest first)","act":[0,1]},"act":["m1","e"],"link":[["m1","e"]]},
  {"fig":{"forest":[{"v":"25","id":"m2","l":{"v":"c","id":"c","s":"12"},"r":{"v":"d","id":"d","s":"13"}},{"v":"30","id":"m3","l":{"v":"14","id":"m1","l":{"v":"a","id":"a","s":"5"},"r":{"v":"b","id":"b","s":"9"}},"r":{"v":"e","id":"e","s":"16"}},{"v":"f","id":"f","s":"45"}],"bits":true},"text":"Join them under a new node of weight **30** (left edge 0, right edge 1) and push it back.","metrics":[["Current operation","Merge into 30"],["Trees in queue","3"],["Merge total","69"]],"sync":{"type":"pq","items":["•:25","•:30","f:45"],"label":"Min-heap (smallest first)","act":[1]},"act":["m3"]},
  {"fig":{"forest":[{"v":"25","id":"m2","l":{"v":"c","id":"c","s":"12"},"r":{"v":"d","id":"d","s":"13"}},{"v":"30","id":"m3","l":{"v":"14","id":"m1","l":{"v":"a","id":"a","s":"5"},"r":{"v":"b","id":"b","s":"9"}},"r":{"v":"e","id":"e","s":"16"}},{"v":"f","id":"f","s":"45"}],"bits":true},"text":"Remove the two smallest trees: **subtree 25** (25) and **subtree 30** (30).","metrics":[["Current operation","Pop 25 and 30"],["Trees in queue","3"],["Merge total","69"]],"sync":{"type":"pq","items":["•:25","•:30","f:45"],"label":"Min-heap (smallest first)","act":[0,1]},"act":["m2","m3"],"link":[["m2","m3"]]},
  {"fig":{"forest":[{"v":"f","id":"f","s":"45"},{"v":"55","id":"m4","l":{"v":"25","id":"m2","l":{"v":"c","id":"c","s":"12"},"r":{"v":"d","id":"d","s":"13"}},"r":{"v":"30","id":"m3","l":{"v":"14","id":"m1","l":{"v":"a","id":"a","s":"5"},"r":{"v":"b","id":"b","s":"9"}},"r":{"v":"e","id":"e","s":"16"}}}],"bits":true},"text":"Join them under a new node of weight **55** (left edge 0, right edge 1) and push it back.","metrics":[["Current operation","Merge into 55"],["Trees in queue","2"],["Merge total","124"]],"sync":{"type":"pq","items":["f:45","•:55"],"label":"Min-heap (smallest first)","act":[1]},"act":["m4"]},
  {"fig":{"forest":[{"v":"f","id":"f","s":"45"},{"v":"55","id":"m4","l":{"v":"25","id":"m2","l":{"v":"c","id":"c","s":"12"},"r":{"v":"d","id":"d","s":"13"}},"r":{"v":"30","id":"m3","l":{"v":"14","id":"m1","l":{"v":"a","id":"a","s":"5"},"r":{"v":"b","id":"b","s":"9"}},"r":{"v":"e","id":"e","s":"16"}}}],"bits":true},"text":"Remove the two smallest trees: **f** (45) and **subtree 55** (55).","metrics":[["Current operation","Pop 45 and 55"],["Trees in queue","2"],["Merge total","124"]],"sync":{"type":"pq","items":["f:45","•:55"],"label":"Min-heap (smallest first)","act":[0,1]},"act":["f","m4"],"link":[["f","m4"]]},
  {"fig":{"forest":[{"v":"100","id":"m5","l":{"v":"f","id":"f","s":"45"},"r":{"v":"55","id":"m4","l":{"v":"25","id":"m2","l":{"v":"c","id":"c","s":"12"},"r":{"v":"d","id":"d","s":"13"}},"r":{"v":"30","id":"m3","l":{"v":"14","id":"m1","l":{"v":"a","id":"a","s":"5"},"r":{"v":"b","id":"b","s":"9"}},"r":{"v":"e","id":"e","s":"16"}}}}],"bits":true},"text":"Join them under a new node of weight **100** (left edge 0, right edge 1) and push it back.","metrics":[["Current operation","Merge into 100"],["Trees in queue","1"],["Merge total","224"]],"sync":{"type":"pq","items":["•:100"],"label":"Min-heap (smallest first)","act":[0]},"act":["m5"]},
  {"fig":{"forest":[{"v":"100","id":"m5","l":{"v":"f","id":"f","s":"45"},"r":{"v":"55","id":"m4","l":{"v":"25","id":"m2","l":{"v":"c","id":"c","s":"12"},"r":{"v":"d","id":"d","s":"13"}},"r":{"v":"30","id":"m3","l":{"v":"14","id":"m1","l":{"v":"a","id":"a","s":"5"},"r":{"v":"b","id":"b","s":"9"}},"r":{"v":"e","id":"e","s":"16"}}}}],"bits":true},"text":"One tree remains. Follow edges from the root to each leaf. Total bits (frequency × code length) = **224**, the sum of all merge weights.","metrics":[["Current operation","Read the codes"],["Trees in queue","1"],["Merge total","224"]],"sync":{"type":"table","items":[["a","1100"],["b","1101"],["c","100"],["d","101"],["e","111"],["f","0"]],"label":"Code words"},"done":["a","b","c","d","e","f"]}
 ]}]],
 ["ivl", "replace", "frames", "[ADDED] Earliest-finish", [{"t":"frames","title":"[ADDED] Earliest-finish sweep, bar by bar","algo":{"name":"intervals","acts":[["P",1,3],["Q",2,5],["U",3,4],["R",4,7],["S",6,9],["T",8,10]]},"frames":[
  {"fig":{"timeline":{"items":[{"name":"P","s":1,"e":3,"row":0},{"name":"U","s":3,"e":4,"row":1},{"name":"Q","s":2,"e":5,"row":2},{"name":"R","s":4,"e":7,"row":3},{"name":"S","s":6,"e":9,"row":4},{"name":"T","s":8,"e":10,"row":5}],"tmin":0,"tmax":10}},"text":"Sort the activities by **finish** time (top bar finishes first). Then sweep down once.","metrics":[["Current operation","Sort by finish"],["Last finish","none"],["Chosen","0"]],"sync":{"type":"queue","items":["P(1,3)","U(3,4)","Q(2,5)","R(4,7)","S(6,9)","T(8,10)"],"label":"Sorted by finish time"}},
  {"fig":{"timeline":{"items":[{"name":"P","s":1,"e":3,"row":0},{"name":"U","s":3,"e":4,"row":1},{"name":"Q","s":2,"e":5,"row":2},{"name":"R","s":4,"e":7,"row":3},{"name":"S","s":6,"e":9,"row":4},{"name":"T","s":8,"e":10,"row":5}],"tmin":0,"tmax":10}},"text":"**P** is (1, 3). Does it start at or after the last chosen finish? Nothing is chosen yet.","metrics":[["Current operation","Check P"],["Last finish","none"],["Chosen","0"]],"sync":{"type":"queue","items":["P(1,3)","U(3,4)","Q(2,5)","R(4,7)","S(6,9)","T(8,10)"],"label":"Sorted by finish time","act":[0]},"act":["P"]},
  {"fig":{"timeline":{"items":[{"name":"P","s":1,"e":3,"row":0},{"name":"U","s":3,"e":4,"row":1},{"name":"Q","s":2,"e":5,"row":2},{"name":"R","s":4,"e":7,"row":3},{"name":"S","s":6,"e":9,"row":4},{"name":"T","s":8,"e":10,"row":5}],"tmin":0,"tmax":10,"cursor":3,"cursorLabel":"last finish 3"}},"text":"Yes, so **take P**. The last finish moves to 3.","metrics":[["Current operation","Take P"],["Last finish","3"],["Chosen","1: P"]],"sync":{"type":"queue","items":["P(1,3)","U(3,4)","Q(2,5)","R(4,7)","S(6,9)","T(8,10)"],"label":"Sorted by finish time","done":[0]},"done":["P"]},
  {"fig":{"timeline":{"items":[{"name":"P","s":1,"e":3,"row":0},{"name":"U","s":3,"e":4,"row":1},{"name":"Q","s":2,"e":5,"row":2},{"name":"R","s":4,"e":7,"row":3},{"name":"S","s":6,"e":9,"row":4},{"name":"T","s":8,"e":10,"row":5}],"tmin":0,"tmax":10,"cursor":3,"cursorLabel":"last finish 3"}},"text":"**U** is (3, 4). Does it start at or after the last chosen finish, 3?","metrics":[["Current operation","Check U"],["Last finish","3"],["Chosen","1: P"]],"sync":{"type":"queue","items":["P(1,3)","U(3,4)","Q(2,5)","R(4,7)","S(6,9)","T(8,10)"],"label":"Sorted by finish time","act":[1],"done":[0]},"act":["U"],"done":["P"]},
  {"fig":{"timeline":{"items":[{"name":"P","s":1,"e":3,"row":0},{"name":"U","s":3,"e":4,"row":1},{"name":"Q","s":2,"e":5,"row":2},{"name":"R","s":4,"e":7,"row":3},{"name":"S","s":6,"e":9,"row":4},{"name":"T","s":8,"e":10,"row":5}],"tmin":0,"tmax":10,"cursor":4,"cursorLabel":"last finish 4"}},"text":"Yes, so **take U**. The last finish moves to 4.","metrics":[["Current operation","Take U"],["Last finish","4"],["Chosen","2: P U"]],"sync":{"type":"queue","items":["P(1,3)","U(3,4)","Q(2,5)","R(4,7)","S(6,9)","T(8,10)"],"label":"Sorted by finish time","done":[0,1]},"done":["P","U"]},
  {"fig":{"timeline":{"items":[{"name":"P","s":1,"e":3,"row":0},{"name":"U","s":3,"e":4,"row":1},{"name":"Q","s":2,"e":5,"row":2},{"name":"R","s":4,"e":7,"row":3},{"name":"S","s":6,"e":9,"row":4},{"name":"T","s":8,"e":10,"row":5}],"tmin":0,"tmax":10,"cursor":4,"cursorLabel":"last finish 4"}},"text":"**Q** is (2, 5). Does it start at or after the last chosen finish, 4?","metrics":[["Current operation","Check Q"],["Last finish","4"],["Chosen","2: P U"]],"sync":{"type":"queue","items":["P(1,3)","U(3,4)","Q(2,5)","R(4,7)","S(6,9)","T(8,10)"],"label":"Sorted by finish time","act":[2],"done":[0,1]},"act":["Q"],"done":["P","U"]},
  {"fig":{"timeline":{"items":[{"name":"P","s":1,"e":3,"row":0},{"name":"U","s":3,"e":4,"row":1},{"name":"Q","s":2,"e":5,"row":2},{"name":"R","s":4,"e":7,"row":3},{"name":"S","s":6,"e":9,"row":4},{"name":"T","s":8,"e":10,"row":5}],"tmin":0,"tmax":10,"cursor":4,"cursorLabel":"last finish 4"}},"text":"No: 2 < 4, so Q overlaps a chosen activity. **Skip** it.","metrics":[["Current operation","Skip Q"],["Last finish","4"],["Chosen","2: P U"]],"sync":{"type":"queue","items":["P(1,3)","U(3,4)","Q(2,5)","R(4,7)","S(6,9)","T(8,10)"],"label":"Sorted by finish time","done":[0,1]},"done":["P","U"],"bad":["Q"]},
  {"fig":{"timeline":{"items":[{"name":"P","s":1,"e":3,"row":0},{"name":"U","s":3,"e":4,"row":1},{"name":"Q","s":2,"e":5,"row":2},{"name":"R","s":4,"e":7,"row":3},{"name":"S","s":6,"e":9,"row":4},{"name":"T","s":8,"e":10,"row":5}],"tmin":0,"tmax":10,"cursor":4,"cursorLabel":"last finish 4"}},"text":"**R** is (4, 7). Does it start at or after the last chosen finish, 4?","metrics":[["Current operation","Check R"],["Last finish","4"],["Chosen","2: P U"]],"sync":{"type":"queue","items":["P(1,3)","U(3,4)","Q(2,5)","R(4,7)","S(6,9)","T(8,10)"],"label":"Sorted by finish time","act":[3],"done":[0,1]},"act":["R"],"done":["P","U"],"bad":["Q"]},
  {"fig":{"timeline":{"items":[{"name":"P","s":1,"e":3,"row":0},{"name":"U","s":3,"e":4,"row":1},{"name":"Q","s":2,"e":5,"row":2},{"name":"R","s":4,"e":7,"row":3},{"name":"S","s":6,"e":9,"row":4},{"name":"T","s":8,"e":10,"row":5}],"tmin":0,"tmax":10,"cursor":7,"cursorLabel":"last finish 7"}},"text":"Yes, so **take R**. The last finish moves to 7.","metrics":[["Current operation","Take R"],["Last finish","7"],["Chosen","3: P U R"]],"sync":{"type":"queue","items":["P(1,3)","U(3,4)","Q(2,5)","R(4,7)","S(6,9)","T(8,10)"],"label":"Sorted by finish time","done":[0,1,3]},"done":["P","U","R"],"bad":["Q"]},
  {"fig":{"timeline":{"items":[{"name":"P","s":1,"e":3,"row":0},{"name":"U","s":3,"e":4,"row":1},{"name":"Q","s":2,"e":5,"row":2},{"name":"R","s":4,"e":7,"row":3},{"name":"S","s":6,"e":9,"row":4},{"name":"T","s":8,"e":10,"row":5}],"tmin":0,"tmax":10,"cursor":7,"cursorLabel":"last finish 7"}},"text":"**S** is (6, 9). Does it start at or after the last chosen finish, 7?","metrics":[["Current operation","Check S"],["Last finish","7"],["Chosen","3: P U R"]],"sync":{"type":"queue","items":["P(1,3)","U(3,4)","Q(2,5)","R(4,7)","S(6,9)","T(8,10)"],"label":"Sorted by finish time","act":[4],"done":[0,1,3]},"act":["S"],"done":["P","U","R"],"bad":["Q"]},
  {"fig":{"timeline":{"items":[{"name":"P","s":1,"e":3,"row":0},{"name":"U","s":3,"e":4,"row":1},{"name":"Q","s":2,"e":5,"row":2},{"name":"R","s":4,"e":7,"row":3},{"name":"S","s":6,"e":9,"row":4},{"name":"T","s":8,"e":10,"row":5}],"tmin":0,"tmax":10,"cursor":7,"cursorLabel":"last finish 7"}},"text":"No: 6 < 7, so S overlaps a chosen activity. **Skip** it.","metrics":[["Current operation","Skip S"],["Last finish","7"],["Chosen","3: P U R"]],"sync":{"type":"queue","items":["P(1,3)","U(3,4)","Q(2,5)","R(4,7)","S(6,9)","T(8,10)"],"label":"Sorted by finish time","done":[0,1,3]},"done":["P","U","R"],"bad":["Q","S"]},
  {"fig":{"timeline":{"items":[{"name":"P","s":1,"e":3,"row":0},{"name":"U","s":3,"e":4,"row":1},{"name":"Q","s":2,"e":5,"row":2},{"name":"R","s":4,"e":7,"row":3},{"name":"S","s":6,"e":9,"row":4},{"name":"T","s":8,"e":10,"row":5}],"tmin":0,"tmax":10,"cursor":7,"cursorLabel":"last finish 7"}},"text":"**T** is (8, 10). Does it start at or after the last chosen finish, 7?","metrics":[["Current operation","Check T"],["Last finish","7"],["Chosen","3: P U R"]],"sync":{"type":"queue","items":["P(1,3)","U(3,4)","Q(2,5)","R(4,7)","S(6,9)","T(8,10)"],"label":"Sorted by finish time","act":[5],"done":[0,1,3]},"act":["T"],"done":["P","U","R"],"bad":["Q","S"]},
  {"fig":{"timeline":{"items":[{"name":"P","s":1,"e":3,"row":0},{"name":"U","s":3,"e":4,"row":1},{"name":"Q","s":2,"e":5,"row":2},{"name":"R","s":4,"e":7,"row":3},{"name":"S","s":6,"e":9,"row":4},{"name":"T","s":8,"e":10,"row":5}],"tmin":0,"tmax":10,"cursor":10,"cursorLabel":"last finish 10"}},"text":"Yes, so **take T**. The last finish moves to 10.","metrics":[["Current operation","Take T"],["Last finish","10"],["Chosen","4: P U R T"]],"sync":{"type":"queue","items":["P(1,3)","U(3,4)","Q(2,5)","R(4,7)","S(6,9)","T(8,10)"],"label":"Sorted by finish time","done":[0,1,3,5]},"done":["P","U","R","T"],"bad":["Q","S"]},
  {"fig":{"timeline":{"items":[{"name":"P","s":1,"e":3,"row":0},{"name":"U","s":3,"e":4,"row":1},{"name":"Q","s":2,"e":5,"row":2},{"name":"R","s":4,"e":7,"row":3},{"name":"S","s":6,"e":9,"row":4},{"name":"T","s":8,"e":10,"row":5}],"tmin":0,"tmax":10,"cursor":10,"cursorLabel":"last finish 10"}},"text":"Chosen **P, U, R, T**: 4 activities, the most possible.","metrics":[["Current operation","Done"],["Last finish","10"],["Chosen","4: P U R T"]],"sync":{"type":"queue","items":["P(1,3)","U(3,4)","Q(2,5)","R(4,7)","S(6,9)","T(8,10)"],"label":"Sorted by finish time","done":[0,1,3,5]},"done":["P","U","R","T"],"bad":["Q","S"]}
 ]}]],
 ["ivl", "replace", "frames", "[ADDED] Minimum rooms", [{"t":"frames","title":"[ADDED] Minimum rooms: each meeting goes to a free room or opens a new one","algo":{"name":"rooms","meetings":[["M1",0,4],["M2",1,3],["M3",2,6],["M6",3,5],["M4",5,8],["M5",7,9]]},"frames":[
  {"fig":{"timeline":{"items":[{"name":"M1","s":0,"e":4,"row":0}],"tmin":0,"tmax":9,"nrows":3,"rowLabel":"room","cursor":0}},"text":"**M1 (0, 4):** every open room is busy at time 0, so open room 1.","metrics":[["Current operation","Open room 1"],["Meetings placed","1 of 6"],["Rooms needed","1"]],"sync":{"type":"table","items":[["room 1","free at 4"]],"label":"Room → time it becomes free","act":["room 1"]},"act":["M1"]},
  {"fig":{"timeline":{"items":[{"name":"M1","s":0,"e":4,"row":0},{"name":"M2","s":1,"e":3,"row":1}],"tmin":0,"tmax":9,"nrows":3,"rowLabel":"room","cursor":1}},"text":"**M2 (1, 3):** every open room is busy at time 1, so open room 2.","metrics":[["Current operation","Open room 2"],["Meetings placed","2 of 6"],["Rooms needed","2"]],"sync":{"type":"table","items":[["room 1","free at 4"],["room 2","free at 3"]],"label":"Room → time it becomes free","act":["room 2"]},"act":["M2"]},
  {"fig":{"timeline":{"items":[{"name":"M1","s":0,"e":4,"row":0},{"name":"M2","s":1,"e":3,"row":1},{"name":"M3","s":2,"e":6,"row":2}],"tmin":0,"tmax":9,"nrows":3,"rowLabel":"room","cursor":2}},"text":"**M3 (2, 6):** every open room is busy at time 2, so open room 3.","metrics":[["Current operation","Open room 3"],["Meetings placed","3 of 6"],["Rooms needed","3"]],"sync":{"type":"table","items":[["room 1","free at 4"],["room 2","free at 3"],["room 3","free at 6"]],"label":"Room → time it becomes free","act":["room 3"]},"act":["M3"]},
  {"fig":{"timeline":{"items":[{"name":"M1","s":0,"e":4,"row":0},{"name":"M2","s":1,"e":3,"row":1},{"name":"M3","s":2,"e":6,"row":2},{"name":"M6","s":3,"e":5,"row":1}],"tmin":0,"tmax":9,"nrows":3,"rowLabel":"room","cursor":3}},"text":"**M6 (3, 5):** room 2 became free at 3 ≤ 3, so reuse it.","metrics":[["Current operation","Reuse room 2"],["Meetings placed","4 of 6"],["Rooms needed","3"]],"sync":{"type":"table","items":[["room 1","free at 4"],["room 2","free at 5"],["room 3","free at 6"]],"label":"Room → time it becomes free","act":["room 2"]},"act":["M6"]},
  {"fig":{"timeline":{"items":[{"name":"M1","s":0,"e":4,"row":0},{"name":"M2","s":1,"e":3,"row":1},{"name":"M3","s":2,"e":6,"row":2},{"name":"M6","s":3,"e":5,"row":1},{"name":"M4","s":5,"e":8,"row":0}],"tmin":0,"tmax":9,"nrows":3,"rowLabel":"room","cursor":5}},"text":"**M4 (5, 8):** room 1 became free at 4 ≤ 5, so reuse it.","metrics":[["Current operation","Reuse room 1"],["Meetings placed","5 of 6"],["Rooms needed","3"]],"sync":{"type":"table","items":[["room 1","free at 8"],["room 2","free at 5"],["room 3","free at 6"]],"label":"Room → time it becomes free","act":["room 1"]},"act":["M4"]},
  {"fig":{"timeline":{"items":[{"name":"M1","s":0,"e":4,"row":0},{"name":"M2","s":1,"e":3,"row":1},{"name":"M3","s":2,"e":6,"row":2},{"name":"M6","s":3,"e":5,"row":1},{"name":"M4","s":5,"e":8,"row":0},{"name":"M5","s":7,"e":9,"row":1}],"tmin":0,"tmax":9,"nrows":3,"rowLabel":"room","cursor":7}},"text":"**M5 (7, 9):** room 2 became free at 5 ≤ 7, so reuse it.","metrics":[["Current operation","Reuse room 2"],["Meetings placed","6 of 6"],["Rooms needed","3"]],"sync":{"type":"table","items":[["room 1","free at 8"],["room 2","free at 9"],["room 3","free at 6"]],"label":"Room → time it becomes free","act":["room 2"]},"act":["M5"]},
  {"fig":{"timeline":{"items":[{"name":"M1","s":0,"e":4,"row":0},{"name":"M2","s":1,"e":3,"row":1},{"name":"M3","s":2,"e":6,"row":2},{"name":"M6","s":3,"e":5,"row":1},{"name":"M4","s":5,"e":8,"row":0},{"name":"M5","s":7,"e":9,"row":1}],"tmin":0,"tmax":9,"nrows":3,"rowLabel":"room"}},"text":"**3 rooms** were opened, which equals the largest number of meetings running at the same moment.","metrics":[["Current operation","Done"],["Meetings placed","6 of 6"],["Rooms needed","3"]],"sync":{"type":"table","items":[["room 1","free at 8"],["room 2","free at 9"],["room 3","free at 6"]],"label":"Room → time it becomes free"},"done":["M1","M2","M3","M6","M4","M5"]}
 ]}]],
 ["late", "replace", "frames", "[ADDED] Earliest deadline", [{"t":"frames","title":"[ADDED] Earliest deadline first on six jobs","algo":{"name":"lateness","jobs":[["J1",3,6],["J2",2,8],["J3",1,9],["J4",4,9],["J5",3,14],["J6",2,15]]},"frames":[
  {"fig":{"timeline":{"items":[{"name":"J1","s":0,"e":3,"row":0}],"tmin":0,"tmax":15,"nrows":1,"cursor":3,"cursorLabel":"finish"}},"text":"**J1** (T=3, D=6) runs from 0 to 3. Lateness $=\\max(0,3-6)=0$.","metrics":[["Current operation","Run J1"],["Time now","3"],["Max lateness","0"]],"sync":{"type":"queue","items":["J1: T=3, D=6","J2: T=2, D=8","J3: T=1, D=9","J4: T=4, D=9","J5: T=3, D=14","J6: T=2, D=15"],"label":"Jobs by earliest deadline","act":[0]},"act":["J1"]},
  {"fig":{"timeline":{"items":[{"name":"J1","s":0,"e":3,"row":0},{"name":"J2","s":3,"e":5,"row":0}],"tmin":0,"tmax":15,"nrows":1,"cursor":5,"cursorLabel":"finish"}},"text":"**J2** (T=2, D=8) runs from 3 to 5. Lateness $=\\max(0,5-8)=0$.","metrics":[["Current operation","Run J2"],["Time now","5"],["Max lateness","0"]],"sync":{"type":"queue","items":["J1: T=3, D=6","J2: T=2, D=8","J3: T=1, D=9","J4: T=4, D=9","J5: T=3, D=14","J6: T=2, D=15"],"label":"Jobs by earliest deadline","act":[1],"done":[0]},"act":["J2"],"done":["J1"]},
  {"fig":{"timeline":{"items":[{"name":"J1","s":0,"e":3,"row":0},{"name":"J2","s":3,"e":5,"row":0},{"name":"J3","s":5,"e":6,"row":0}],"tmin":0,"tmax":15,"nrows":1,"cursor":6,"cursorLabel":"finish"}},"text":"**J3** (T=1, D=9) runs from 5 to 6. Lateness $=\\max(0,6-9)=0$.","metrics":[["Current operation","Run J3"],["Time now","6"],["Max lateness","0"]],"sync":{"type":"queue","items":["J1: T=3, D=6","J2: T=2, D=8","J3: T=1, D=9","J4: T=4, D=9","J5: T=3, D=14","J6: T=2, D=15"],"label":"Jobs by earliest deadline","act":[2],"done":[0,1]},"act":["J3"],"done":["J1","J2"]},
  {"fig":{"timeline":{"items":[{"name":"J1","s":0,"e":3,"row":0},{"name":"J2","s":3,"e":5,"row":0},{"name":"J3","s":5,"e":6,"row":0},{"name":"J4","s":6,"e":10,"row":0}],"tmin":0,"tmax":15,"nrows":1,"cursor":10,"cursorLabel":"finish"}},"text":"**J4** (T=4, D=9) runs from 6 to 10. Lateness $=\\max(0,10-9)=1$.","metrics":[["Current operation","Run J4"],["Time now","10"],["Max lateness","1"]],"sync":{"type":"queue","items":["J1: T=3, D=6","J2: T=2, D=8","J3: T=1, D=9","J4: T=4, D=9","J5: T=3, D=14","J6: T=2, D=15"],"label":"Jobs by earliest deadline","act":[3],"done":[0,1,2]},"act":["J4"],"done":["J1","J2","J3"]},
  {"fig":{"timeline":{"items":[{"name":"J1","s":0,"e":3,"row":0},{"name":"J2","s":3,"e":5,"row":0},{"name":"J3","s":5,"e":6,"row":0},{"name":"J4","s":6,"e":10,"row":0},{"name":"J5","s":10,"e":13,"row":0}],"tmin":0,"tmax":15,"nrows":1,"cursor":13,"cursorLabel":"finish"}},"text":"**J5** (T=3, D=14) runs from 10 to 13. Lateness $=\\max(0,13-14)=0$.","metrics":[["Current operation","Run J5"],["Time now","13"],["Max lateness","1"]],"sync":{"type":"queue","items":["J1: T=3, D=6","J2: T=2, D=8","J3: T=1, D=9","J4: T=4, D=9","J5: T=3, D=14","J6: T=2, D=15"],"label":"Jobs by earliest deadline","act":[4],"done":[0,1,2,3]},"act":["J5"],"bad":["J4"],"done":["J1","J2","J3"]},
  {"fig":{"timeline":{"items":[{"name":"J1","s":0,"e":3,"row":0},{"name":"J2","s":3,"e":5,"row":0},{"name":"J3","s":5,"e":6,"row":0},{"name":"J4","s":6,"e":10,"row":0},{"name":"J5","s":10,"e":13,"row":0},{"name":"J6","s":13,"e":15,"row":0}],"tmin":0,"tmax":15,"nrows":1,"cursor":15,"cursorLabel":"finish"}},"text":"**J6** (T=2, D=15) runs from 13 to 15. Lateness $=\\max(0,15-15)=0$.","metrics":[["Current operation","Run J6"],["Time now","15"],["Max lateness","1"]],"sync":{"type":"queue","items":["J1: T=3, D=6","J2: T=2, D=8","J3: T=1, D=9","J4: T=4, D=9","J5: T=3, D=14","J6: T=2, D=15"],"label":"Jobs by earliest deadline","act":[5],"done":[0,1,2,3,4]},"act":["J6"],"bad":["J4"],"done":["J1","J2","J3","J5"]},
  {"fig":{"timeline":{"items":[{"name":"J1","s":0,"e":3,"row":0},{"name":"J2","s":3,"e":5,"row":0},{"name":"J3","s":5,"e":6,"row":0},{"name":"J4","s":6,"e":10,"row":0},{"name":"J5","s":10,"e":13,"row":0},{"name":"J6","s":13,"e":15,"row":0}],"tmin":0,"tmax":15,"nrows":1}},"text":"Largest lateness is **1**. No other order can make it smaller.","metrics":[["Current operation","Done"],["Time now","15"],["Max lateness","1"]],"sync":{"type":"queue","items":["J1: T=3, D=6","J2: T=2, D=8","J3: T=1, D=9","J4: T=4, D=9","J5: T=3, D=14","J6: T=2, D=15"],"label":"Jobs by earliest deadline","done":[0,1,2,3,4,5]},"bad":["J4"],"done":["J1","J2","J3","J5","J6"]}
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
})("greedy", [
 ["ivl","fig","PYQ activities A1..A10 (Aug 2026). The chosen ones (A2, A5, ",{"t":"fig","timeline":{"items":[{"name":"B1","s":7,"e":10,"hl":false},{"name":"B2","s":0,"e":3,"hl":true},{"name":"B3","s":2,"e":5,"hl":false},{"name":"B4","s":1,"e":7,"hl":false},{"name":"B5","s":3,"e":6,"hl":true},{"name":"B6","s":4,"e":9,"hl":false},{"name":"B7","s":6,"e":8,"hl":true},{"name":"B8","s":8,"e":11,"hl":true},{"name":"B9","s":11,"e":15,"hl":true},{"name":"B10","s":9,"e":13,"hl":false}],"title":"Activity selection"},"caption":"Ten activities B1..B10. The chosen ones (B2, B5, B7, B8, B9) are highlighted."}],
 ["ivl","trace","Walk through the PYQ list",{"t":"trace","head":["activity (sorted by finish)","start","finish","finish of last chosen","take?"],"rows":[["B2","0","3","-","yes"],["B3","2","5","3","no (2 < 3)"],["B5","3","6","3","yes"],["B4","1","7","6","no (1 < 6)"],["B7","6","8","6","yes"],["B6","4","9","8","no (4 < 8)"],["B1","7","10","8","no (7 < 8)"],["B8","8","11","8","yes"],["B10","9","13","11","no (9 < 11)"],["B9","11","15","11","yes"]],"title":"Walk through the list","stepper":true,"noteLast":false,"foot":"Chosen: B2, B5, B7, B8, B9. Count = 5."}],
 ["ivl","ex","[ADDED] Rooms by sweeping",{"t":"ex","level":"exam","title":"[ADDED] Rooms by sweeping","problem":"Meetings `(0,5)`, `(2,9)`, `(3,6)`, `(4,8)`, `(7,12)`, `(10,14)`, `(11,15)`, `(13,17)`.","asked":"Minimum rooms.","idea":"Count overlaps at the busiest moment.","steps":["At time 4.5: (0,5), (2,9), (3,6), (4,8) are all running: 4 meetings.","No moment has 5 running. By the sweep program: maximum = 4."],"ans":"4","mistake":"Counting rooms as the number of meetings that overlap with any one meeting. It must overlap at the **same instant**."}],
 ["ivl","trace","Sweep for the PYQ list: maximum 4 at time 6",{"t":"trace","head":["time","event","meetings running"],"rows":[["0","+(0,5)","1"],["2","+(2,9)","2"],["3","+(3,6)","3"],["4","+(4,8)","4"],["5","-(0,5)","3"],["6","-(3,6)","2"],["7","+(7,12)","3"],["8","-(4,8)","2"],["9","-(2,9)","1"],["10","+(10,14)","2"],["11","+(11,15)","3"],["12","-(7,12)","2"],["13","+(13,17)","3"]],"title":"Sweep for this list: maximum 4 at time 4","stepper":true,"noteLast":false}],
 ["late","trace","PYQ Aug 2024: EDF order and lateness",{"t":"trace","head":["job (in deadline order)","duration $T$","deadline $D$","finish $F$","lateness $L$"],"rows":[["C2","2","3","2","0"],["C3","4","6","6","0"],["C1","3","9","9","0"],["C4","1","11","10","0"],["C5","5","13","15","2"],["C6","2","16","17","1"]],"title":"Six jobs: EDF order and lateness","stepper":true,"noteLast":false,"foot":"Maximum lateness = 2, which is the minimum possible (brute force over all 720 orders agrees)."}],
 ["late","trace","PYQ Mar 2025: EDF order and lateness",{"t":"trace","head":["job (in deadline order)","duration $T$","deadline $D$","finish $F$","lateness $L$"],"rows":[["E2","2","3","2","0"],["E4","4","6","6","0"],["E1","5","8","11","3"],["E5","1","10","12","2"],["E7","2","12","14","2"],["E3","3","15","17","2"],["E6","6","18","23","5"]],"title":"Seven jobs: EDF order and lateness","stepper":true,"noteLast":false,"foot":"Maximum lateness = 5, which is the minimum possible (brute force over all 5040 orders agrees)."}],
 ["huff","ex","[ADDED] Percentage saved (PYQ style)",{"t":"ex","level":"exam","title":"[ADDED] Percentage saved (PYQ style)","problem":"2000 characters, fixed 5 bits each. Huffman average 3.5 bits. Percentage saved?","asked":"A percentage.","idea":"Compare totals.","steps":["Before: $2000\\cdot5=10000$ bits. After: $2000\\cdot3.5=7000$ bits.","Saved 3000 bits.","$3000/10000=30\\%$."],"ans":"30 percent","mistake":"Dividing by 3.5 instead of 5: the base is the **original** size."}]
]);
