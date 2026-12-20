/* Exam-style practice added to the lessons: step-by-step methods, figure and multi-select questions. [ADDED]
   All inputs here are our own, not past-question data. */
(function(){
var P=window.PDSA;
function add(topic,sec,list){
  var s=P.topics[topic].sections.filter(function(x){return x.id===sec})[0];
  list.forEach(function(q){q.sec=sec;s.quiz.push(q)});
}
function steps(id,kind,label,stem,data){return {id:id,type:"STEPS",kind:kind,label:label,stem:stem,data:data}}
function ask(type,id,stem,hints,explain,extra){var q={id:id,type:type,concept:"Exam style",label:"Exam style, on your own",stem:stem,hint:hints,explain:explain,diff:"medium"};for(var k in extra)q[k]=extra[k];return q}
/* options are [text, true or false, reason] */
function choice(type,id,stem,opts,hints,explain,extra){
  var q=ask(type,id,stem,hints,explain,extra),L="ABCDEFGH";q.options=[];q.key=[];q.why={};
  opts.forEach(function(o,i){q.options.push(o[0]);if(o[1])q.key.push(i);q.why[L[i]]=(o[1]?"True. ":"False. ")+o[2]});return q;
}
function msq(id,stem,opts,hints,explain,extra){return choice("MSQ",id,stem+" **Select all that are correct.**",opts,hints,explain,extra)}
function mcq(id,stem,opts,hints,explain,extra){return choice("MCQ",id,stem,opts,hints,explain,extra)}
function num(id,stem,ans,hints,explain,extra){var q=ask("SA",id,stem,hints,explain,extra);q.num={ans:ans,tol:0};return q}
function graph(nodes,pos,edges,W,H,id){return {graph:{nodes:nodes,pos:pos,edges:edges,directed:false,W:W,H:H,id:id,alt:"weighted graph with edges "+edges.map(function(e){return e[0]+"-"+e[1]+" "+e[2]}).join(", ")}}}
function T(v,l,r){var n={v:v};if(l)n.l=l;if(r)n.r=r;return n}

/* ---------- Graphs ---------- */
var PRIM={nodes:["A","B","C","D","E","F"],pos:{A:[35,140],B:[125,45],C:[125,240],D:[235,45],E:[235,240],F:[325,140]},W:360,H:290,
  edges:[["A","B",6],["A","C",3],["B","C",5],["B","D",2],["C","D",7],["C","E",9],["D","E",4],["D","F",10],["E","F",8]]};
var KRUS={nodes:["P","Q","R","S","T","U"],pos:{P:[35,140],Q:[125,45],R:[125,240],S:[235,45],T:[235,240],U:[325,140]},W:360,H:290,
  edges:[["P","Q",4],["P","R",2],["Q","R",3],["Q","S",9],["R","S",8],["R","T",11],["S","T",1],["S","U",7],["T","U",6]]};
add("graphs","mst",[
  steps("gp-st-prim","prim","Practice: Prim, step by step","Grow a minimum spanning tree from **A** with Prim’s algorithm.",{graph:PRIM,start:"A"}),
  steps("gp-st-kruskal","kruskal","Practice: Kruskal, step by step","Build a minimum spanning tree with Kruskal’s algorithm.",{graph:KRUS}),
  num("gp-ex-mst1","What is the weight of a minimum spanning tree of this graph?",19,
    ["Sort the edges by weight and add each one unless its ends are already connected.","The first edges taken are the ones of weight 1 and 2. Which edge of weight 3 or more closes a cycle?"],
    "Kruskal takes 1 (J–K), 2 (G–H), 4 (H–J), 5 (K–L) and 7 (I–G); G–J (6) and I–H (8) close cycles. Total 1 + 2 + 4 + 5 + 7 = **19**.",
    {fig:graph(["G","H","I","J","K","L"],{G:[125,50],H:[125,230],I:[35,140],J:[235,50],K:[235,230],L:[325,140]},[["G","H",2],["G","I",7],["H","I",8],["H","J",4],["G","J",6],["J","K",1],["K","L",5],["J","L",9]],360,285,"exm1")}),
  num("gp-ex-mst2","How many different minimum spanning trees does this graph have?",6,
    ["Count one weight at a time, after joining the groups made by lighter edges.","After the weight-1 edges, how many weight-2 edges join the same two groups?"],
    "Weight 1: A–B and C–D are forced. Weight 2: A–C and B–D both join {A,B} with {C,D}: 2 ways. Weight 3: A–E, B–E and D–E all reach E: 3 ways. 2 × 3 = **6**.",
    {fig:graph(["A","B","C","D","E"],{A:[45,60],B:[45,220],C:[200,60],D:[200,220],E:[320,140]},[["A","B",1],["C","D",1],["A","C",2],["B","D",2],["A","E",3],["B","E",3],["D","E",3]],360,280,"exm2")}),
  msq("gp-ex-mst3","A connected graph has **distinct** edge weights. Which statements are always true?",[
    ["For every vertex, the cheapest edge at that vertex is in the minimum spanning tree.",true,"That edge is the lightest edge across the cut between the vertex and the rest."],
    ["The second-cheapest edge of the whole graph is in the minimum spanning tree.",true,"Two edges cannot form a cycle, so Kruskal takes it."],
    ["The third-cheapest edge of the whole graph is in the minimum spanning tree.",false,"It can close a triangle with the two cheaper edges."],
    ["The most expensive edge is never in the minimum spanning tree.",false,"If it is a bridge, every spanning tree needs it."],
    ["Adding 5 to every weight leaves the set of tree edges unchanged.",true,"The order of the weights, which is all Kruskal uses, does not change."]],
    ["Test each statement with the cut rule, the cycle rule, or a triangle.","For ‘always’ statements, try to break each with a bridge or a triangle."],"Use a cut to prove, a small graph to disprove.")
]);
add("graphs","dij",[msq("gp-ex-dij","All edge weights are non-negative. Which statements about Dijkstra from source s are always true?",[
    ["Vertices are visited in non-decreasing order of their final distance.",true,"Each step takes the smallest remaining estimate, and later routes only add non-negative amounts."],
    ["A vertex’s distance can change after the vertex has been visited.",false,"Visited distances are final."],
    ["Multiplying every weight by 3 keeps the same shortest paths.",true,"Every path total is multiplied by 3, so comparisons stay the same."],
    ["Adding 3 to every weight keeps the same shortest paths.",false,"Paths with more edges grow more."],
    ["The second vertex visited is the other end of the cheapest edge leaving s.",true,"Any other route starts with an edge at least as heavy."]],
    ["Think about totals along whole paths, not single edges.","Compare a 1-edge path with a 3-edge path after changing the weights."],"Order by distance; scaling is safe, shifting is not.")]);
add("graphs","idea",[msq("gp-ex-sp","Which choices of algorithm are correct?",[
    ["One source, every edge has weight 1: BFS.",true,"Fewest edges is then the cheapest route, in O(V + E)."],
    ["One source, some negative edges, no negative cycle: Dijkstra.",false,"Dijkstra never revisits a vertex; use Bellman-Ford."],
    ["All pairs, negative edges allowed, no negative cycle: Floyd-Warshall.",true,"It compares routes through each intermediate vertex."],
    ["All pairs, equal weights, sparse graph: BFS from every vertex.",true,"O(V(V + E)), better than O(V³) here."],
    ["One source, positive weights: BFS on the original graph.",false,"BFS ignores weights."]],
    ["Ask: one source or all pairs? Equal, non-negative, or negative weights?","Dijkstra and BFS each have a condition on the weights."],"The weights and the number of sources decide.")]);
add("graphs","bf",[msq("gp-ex-bf","A graph has V vertices. Which statements are true?",[
    ["After k rounds, Bellman-Ford has found every shortest path that uses at most k edges.",true,"Round k extends correct paths of k − 1 edges by one."],
    ["A change in round V proves a negative cycle reachable from the source.",true,"A shortest path never needs more than V − 1 edges otherwise."],
    ["The order in which edges are relaxed can change the final distances (no negative cycle).",false,"It changes how quickly they appear, not where they end."],
    ["In Floyd-Warshall the intermediate vertex k is the outermost loop.",true,"All pairs must be updated for one k before the next."],
    ["Floyd-Warshall needs non-negative weights.",false,"It only needs the absence of negative cycles."]],
    ["Separate what is found after each round from the final answer.","Ask what a path of V edges must contain."],"V − 1 rounds, then one test round.")]);

/* ---------- Divide and conquer ---------- */
add("divide-conquer","write",[msq("dc-ex-write","`def f(L): if len(L) < 2: return 0; m = len(L)//2; return f(L[:m]) + f(L[m:]) + max(L)`. Which statements are correct?",[
    ["Two recursive calls run each time.",true,"Both halves are processed."],
    ["The work outside the calls is O(1).",false,"Slicing copies the list and max scans it: O(n)."],
    ["The recurrence is T(n) = 2T(n/2) + O(n).",true,"Two half-size calls plus linear work."],
    ["The running time is O(n log n).",true,"Equal work on each of log n levels."],
    ["The recurrence is T(n) = T(n/2) + O(n).",false,"That would be one call."]],
    ["Count the calls that run, then look for hidden loops.","What do slicing and max each cost?"],"Calls, size, extra work.")]);
add("divide-conquer","master",[msq("dc-ex-master","Which recurrences solve to O(n²)?",[
    ["T(n) = 4T(n/2) + n",true,"a = 4 > 2¹, so n^(log₂4) = n²."],["T(n) = 2T(n/2) + n²",true,"a = 2 < 2², so the root dominates: n²."],
    ["T(n) = 4T(n/2) + n²",false,"a = 4 = 2², so n² log n."],["T(n) = T(n−1) + n",true,"n + (n−1) + … + 1."],["T(n) = 9T(n/3) + n³",false,"a = 9 < 27, so n³."]],
    ["For each, compare a with b to the power d. One of them is not a dividing recurrence.","Write a, b, d for each row before choosing."],"Compare a with b^d; add the series for T(n−1).")]);
add("divide-conquer","inv",[num("dc-ex-inv","Count pairs i < j with L[i] > 3·L[j] in L = [13, 4, 9, 1, 3, 2].",7,
    ["For each element, look only to its right and compare it with three times each later value.","Start with 13: which later values are smaller than 13/3?"],
    "13 pairs with 4, 1, 3 and 2 (4 pairs; 9 fails because 13 is not above 27). 4 pairs with 1. 9 pairs with 1 and 2 (9 is not above 3·3). Total **7**.")]);
add("divide-conquer","qs",[msq("dc-ex-qs","Quick Select looks for the k-th smallest of n distinct items. Which statements are true?",[
    ["After one partition the pivot is in its final sorted position.",true,"All smaller items are before it and all larger after it."],
    ["It recurses into both sides.",false,"Only the side that contains rank k."],
    ["With a first-element pivot, a sorted list gives O(n²) for k = n.",true,"Each partition removes only one item."],
    ["A random pivot makes the worst case O(n).",false,"Only the expected time becomes O(n)."],
    ["After going right past a pivot of rank r, we look for rank k − r.",true,"The r smallest items were discarded."]],
    ["Separate the worst case from the expected case.","What exactly is thrown away after a partition?"],"One side only; ranks shift when you go right.")]);
add("divide-conquer","mom",[steps("dc-st-mom","mom","Practice: Median of Medians, block by block","Work out what `MoM` returns, using index `len(X)//2` in every sorted block.",{list:[12,4,19,7,15,3,22,9,1,17,8,25,6,14,2,30,11]})]);
add("divide-conquer","inv",[steps("dc-st-inv","inversions","Practice: count inversions","Count the inversions one element at a time.",{list:[6,2,8,3,5,1]})]);
add("divide-conquer","cp",[msq("dc-ex-cp","Which statements about divide-and-conquer closest pair are true?",[
    ["Only points within δ of the dividing line can form a better crossing pair.",true,"A point farther away is more than δ from everything on the other side."],
    ["The combine step compares every left point with every right point.",false,"That would cost O(n²)."],
    ["In the strip, each point needs comparing with only a constant number of neighbours in y order.",true,"Points on one side are at least δ apart, so few fit nearby."],
    ["Its running time satisfies T(n) = 2T(n/2) + O(n).",true,"Two halves plus a linear combine, with sorted order kept."]],
    ["Think about why the combine step is cheap.","How many points can sit in a δ by 2δ box?"],"The strip and the packing argument give O(n log n).")]);

/* ---------- Trees ---------- */
var bstFig=T("a",T("b",T("d"),T("e",T("g"),null)),T("c",null,T("f",T("h"),T("i"))));
add("trees","props",[msq("tr-ex-props","A binary tree has n nodes and height h (empty tree 0, single node 1). Which statements are always true?",[
    ["n is at least h.",true,"A longest path already uses h nodes."],["n is at most 2^h − 1.",true,"Level i holds at most 2^i nodes."],
    ["A tree in which every node has 0 or 2 children has one more leaf than internal nodes.",true,"Each internal node adds one extra leaf."],
    ["The number of leaves is at least h − 1.",false,"A chain has one leaf whatever its height."],["Two trees with n nodes have the same height.",false,"A chain and a balanced tree differ."]],
    ["Test each claim on a chain and on a full tree.","Draw a chain of 5 nodes."],"Chains and full trees are the two extremes.")]);
add("trees","bst",[
  steps("tr-st-path","bstpath","Practice: possible search path","Decide whether this key sequence can be a search path in a binary search tree.",{path:[50,20,45,25,40,48,30]}),
  mcq("tr-ex-kth","This is a binary search tree. The letters name the nodes; they are not the keys. Which node holds the **5th smallest** key?",[
    ["a",true,"In-order is d, b, g, e, a, c, h, f, i."],["e",false,"e is 4th."],["c",false,"c is 6th."],["g",false,"g is 3rd."]],
    ["Which traversal lists a search tree in key order?","Write the in-order list: left subtree, node, right subtree."],
    "In-order: d, b, g, e, **a**, c, h, f, i.",{fig:{tree:bstFig}})
]);
add("trees","trav",[mcq("tr-ex-trav","`def go(t): if t: print(t.value); go(t.right); go(t.left)` is called on the root of this tree (letters are the values). What is printed?",[
    ["a c f i h b e g d",true,"Node first, then right, then left."],["a b d e g c f h i",false,"That visits left before right."],["i h f c g e d b a",false,"That prints a node after its subtrees."],["f i h c a e g b d",false,"That prints a node between right and left in reverse order."]],
    ["Where is print relative to the two calls, and which child is called first?","The root prints first. Which subtree is finished completely next?"],
    "Pre-order with right before left: **a c f i h b e g d**.",{fig:{tree:bstFig}})]);
add("trees","avlb",[num("tr-ex-avlb","What is the difference between the maximum and the minimum number of nodes in an AVL tree of height 6 (empty tree has height 0)?",43,
    ["Maximum is a full tree. Minimum follows N(h) = 1 + N(h−1) + N(h−2).","Build N from N(0) = 0 and N(1) = 1 up to N(6)."],"Maximum 2⁶ − 1 = 63. Minimum N: 0, 1, 2, 4, 7, 12, 20. 63 − 20 = **43**.")]);
add("trees","avli",[
  steps("tr-st-avl","avl","Practice: AVL insertion and rotations","Insert the keys in order into an AVL tree: 30, 10, 20, 40, 50, 25.",{insert:[30,10,20,40,50,25]}),
  msq("tr-ex-avlslope","This is an AVL tree. Insert **27** as in an ordinary search tree, before any rotation. Which nodes then have a slope of 2 or −2?",[
    ["40",true,"Left height 4, right height 2: slope 2."],["20",true,"Left height 1, right height 3: slope −2."],["30",false,"Left height 2, right height 1: slope 1."],["25",false,"Only a right child: slope −1."]],
    ["Only ancestors of the new node can change.","Follow the path of 27 and compare the two subtree heights at each node, from the bottom."],
    "Path 40, 20, 30, 25, 27. Slopes become 25: −1, 30: 1, 20: −2, 40: 2. The rotation is applied at 20, the lowest.",
    {fig:{tree:T(40,T(20,T(10),T(30,T(25),T(35))),T(50,T(45),T(60)))}})
]);

/* ---------- Heaps ---------- */
add("heaps","del",[steps("hp-st-heap","heap","Practice: heap operations, swap by swap","On this min-heap run `delete_min`, then `insert(5)`.",{start:[4,9,6,15,12,8,20],ops:[["delete"],["insert",5]]})]);
add("heaps","struct",[msq("hp-ex-struct","Which arrays are valid **min-heaps** (index 0 is the root)?",[
    ["[2, 5, 3, 9, 6, 8]",true,"Every parent is at most its children."],["[1, 4, 2, 3, 5]",false,"4 is the parent of 3."],["[3, 3, 4, 7, 3, 5]",true,"Equal parent and child are allowed."],["[2, 8, 4, 9, 10, 3]",false,"4 is the parent of 3."]],
    ["Check each index i against 2i+1 and 2i+2.","Only parents need checking: indices 0 to n//2 − 1."],"Compare each parent with its own children only.")]);
add("heaps","prop",[msq("hp-ex-prop","A min-heap holds 15 distinct keys in indices 0 to 14. Which statements are always true?",[
    ["The second smallest is at index 1 or 2.",true,"Only the root is smaller than it, so its parent is the root."],["The third smallest is at index 1 or 2.",false,"It can be a child of the second smallest."],
    ["The largest key is at an index of 7 or more.",true,"It has no children, so it is a leaf."],["The largest key is at index 14.",false,"It can be any leaf."],["The third smallest is at a depth of at most 2.",true,"It has at most two smaller ancestors."]],
    ["Ask how many smaller ancestors each key can have.","Leaves of a 15-item heap start at index 7."],"Ancestors of a key are all smaller than it.")]);
add("heaps","sort",[msq("hp-ex-sort","Which statements about heap sort on an array are true?",[
    ["Building the heap bottom-up costs O(n).",true,"Most nodes are near the bottom and sink little."],["Ascending order is produced with a max-heap.",true,"Each round moves the largest to the end."],
    ["It needs O(n) extra memory.",false,"It swaps inside the array."],["Already sorted input is handled in O(n).",false,"The removals still cost O(n log n)."],["It keeps equal items in their original order.",false,"It is not stable."]],
    ["Separate the build phase from the removal phase.","Which part does a long jump from the root to the end affect?"],"Build O(n), drain O(n log n), in place, not stable.")]);

/* ---------- Greedy ---------- */
add("greedy","huff",[
  steps("gr-st-huff","huffman","Practice: build a Huffman code","Five symbols and their frequencies are given. Build the code.",{items:[["U",5],["V",6],["W",13],["X",17],["Y",29]]}),
  num("gr-ex-huff","Frequencies: F 21, G 8, H 33, I 4, J 11. With a Huffman code, how many bits encode the message **GHIJ** (each letter once)?",12,
    ["Build the tree first; then add the code lengths of just those four letters.","Begin by merging 4 and 8, then merge the result with 11."],"Merges 4+8=12, 11+12=23, 21+23=44, 33+44=77. Lengths: H 1, F 2, J 3, I 4, G 4. GHIJ = 4 + 1 + 4 + 3 = **12**.")
]);
add("greedy","ivl",[
  steps("gr-st-ivl","interval","Practice: choose the most activities","Select the largest set of activities that do not overlap.",{items:[["A",2,6],["B",1,3],["C",5,9],["D",3,5],["E",8,11],["F",7,8],["G",10,12]]}),
  num("gr-ex-rooms","Events in time order (s = start, e = end): As, Bs, Ae, Cs, Ds, Es, Be, Ce, Fs, De, Ee, Fe. What is the minimum number of rooms?",4,
    ["Walk along the list: +1 at a start, −1 at an end.","The answer is the largest value the counter reaches."],"Counter: 1, 2, 1, 2, 3, **4**, 3, 2, 3, 2, 1, 0.")
]);
add("greedy","late",[num("gr-ex-late","Jobs (duration, deadline): P (3, 9), Q (2, 4), R (4, 6), S (1, 12), U (3, 7). What is the smallest possible maximum lateness?",3,
    ["Which order minimises the maximum lateness?","Sort by deadline and keep a running finish time."],"Deadline order Q, R, U, P, S finishes at 2, 6, 9, 12, 13: lateness 0, 0, 2, 3, 1. Maximum **3**.")]);
add("greedy","idea",[msq("gr-ex-coins","Largest-coin-first greedy is used. For which cases is it **not** optimal?",[
    ["Coins 1, 4, 6; amount 8",true,"Greedy 6+1+1 uses 3; 4+4 uses 2."],["Coins 1, 5, 10; amount 28",false,"10+10+5+1+1+1 cannot be improved."],["Coins 1, 7, 10; amount 14",true,"Greedy uses 5 coins; 7+7 uses 2."],["Coins 1, 2, 5; amount 9",false,"5+2+2 is best."]],
    ["Run greedy, then look for any combination with fewer coins.","Try using two copies of a middle coin."],"One better combination is enough to disprove greedy.")]);
})();
