/* Cheat sheet for PDSA End term, written by hand; emit leaves it alone. */
(function () {
  var A = window.APP;
  A.cheat = A.cheat || {};
  A.cheat["pd-analysis"] = {
 "lookup": [
  [
   "A loop whose variable doubles or halves",
   "About log n steps.",
   "",
   "counting-the-cost-of-code"
  ],
  [
   "A recurrence with n/b",
   "Compare a with b to the d.",
   "",
   "solving-recurrences"
  ],
  [
   "“which is O of which”",
   "Rank the functions first.",
   "",
   "growth-rates-and-asymptotic-bounds"
  ],
  [
   "Two names, one list",
   "A change through either is seen by both.",
   "",
   "reading-python-behaviour"
  ]
 ],
 "cards": [
  {
   "id": "counting-the-cost-of-code",
   "concept": [
    "counting-the-cost-of-code"
   ],
   "tone": 1,
   "title": "Read the loop variable",
   "spot": [
    "A loop or nest of loops",
    "“how many times” or “time complexity”"
   ],
   "formula": "\\htmlClass{nh-i1}{i \\leftarrow 2i} \\Rightarrow \\htmlClass{nh-i3}{\\Theta(\\log n)}",
   "parts": [
    [
     "$i \\leftarrow 2i$",
     "How the loop variable moves.",
     1
    ],
    [
     "$\\Theta(\\log n)$",
     "How many steps that gives.",
     3
    ]
   ],
   "tiny": {
    "ask": "`i = 1; while i <= 16: i = i * 2`. How often does the body run?",
    "answer": "For 1, 2, 4, 8, 16: five times."
   },
   "trick": "Write the first few values of the loop variable.",
   "trap": "A loop inside another multiplies only if its count does not depend on the outer variable.",
   "drill": [
    "6406531423200",
    "6406531043303",
    "640653697597",
    "640653695805",
    "640653566275",
    "640653454913"
   ]
  },
  {
   "id": "solving-recurrences",
   "concept": [
    "solving-recurrences"
   ],
   "tone": 2,
   "title": "Master rule",
   "spot": [
    "T(n) written in terms of smaller T",
    "A recursive function and its cost"
   ],
   "formula": "T(n)=\\htmlClass{nh-i1}{a}\\,T(n/\\htmlClass{nh-i2}{b})+n^{\\htmlClass{nh-i3}{d}}",
   "parts": [
    [
     "$a$",
     "Number of recursive calls.",
     1
    ],
    [
     "$b$",
     "How much the size shrinks.",
     2
    ],
    [
     "$d$",
     "Exponent of the work outside the calls.",
     3
    ]
   ],
   "tiny": {
    "ask": "$T(n)=4T(n/2)+n$. Growth?",
    "answer": "$a=4>b^d=2$, so $n^{\\log_2 4}=n^2$."
   },
   "trick": "Compare a with b to the d: top, all levels, or leaves.",
   "trap": "The rule does not fit T(n−1): unroll that one.",
   "drill": [
    "6406532128207",
    "6406532128189",
    "6406532125839",
    "6406532125821",
    "6406531861953",
    "6406531852095"
   ]
  },
  {
   "id": "growth-rates-and-asymptotic-bounds",
   "concept": [
    "growth-rates-and-asymptotic-bounds"
   ],
   "tone": 3,
   "title": "Ordering growth",
   "spot": [
    "Several functions to rank",
    "Statements with O, Ω or Θ"
   ],
   "formula": "\\htmlClass{nh-i1}{\\log n}<\\htmlClass{nh-i2}{\\sqrt n}<n<n\\log n<n^2<\\htmlClass{nh-i3}{2^n}<n!",
   "parts": [
    [
     "$\\log n$",
     "Slowest of the growing ones.",
     1
    ],
    [
     "$\\sqrt n$",
     "Any power beats any log.",
     2
    ],
    [
     "$2^n$",
     "Exponentials beat every power.",
     3
    ]
   ],
   "tiny": {
    "ask": "Is $n^2$ in $O(n^3)$? Is $n^3$ in $O(n^2)$?",
    "answer": "Yes, then no."
   },
   "trick": "Divide both by the smaller one and ask what still grows.",
   "trap": "An O bound may be loose; read whether the question accepts that.",
   "drill": [
    "6406532128190",
    "6406532125822",
    "6406531861935",
    "6406531852077",
    "6406531423214",
    "6406531404616"
   ]
  },
  {
   "id": "reading-python-behaviour",
   "concept": [
    "reading-python-behaviour"
   ],
   "tone": 4,
   "title": "Names, copies and hidden loops",
   "spot": [
    "“what is printed”",
    "A list passed to a function or assigned to another name"
   ],
   "formula": "\\htmlClass{nh-i1}{b = a} \\ne \\htmlClass{nh-i2}{b = a[:]}",
   "parts": [
    [
     "$b = a$",
     "A second name for the same list.",
     1
    ],
    [
     "$b = a[:]$",
     "A new copy of the list.",
     2
    ]
   ],
   "tiny": {
    "ask": "`a = [1]; b = a; b += [2]`. What is `len(a)`?",
    "answer": "2: both names hold one list."
   },
   "trick": "Draw names as arrows to objects.",
   "trap": "A default list argument is shared by every call.",
   "drill": [
    "6406531861934",
    "6406531852076",
    "6406531043302",
    "6406531039190",
    "640653815077",
    "640653815075"
   ]
  }
 ]
};
  A.cheat["pd-sorting"] = {
 "lookup": [
  [
   "A snapshot of a partly sorted list",
   "Smallest in front: selection. Front merely sorted: insertion.",
   "",
   "selection-and-insertion-sort"
  ],
  [
   "“could have been the pivot”",
   "Smaller on its left, larger on its right.",
   "",
   "quicksort-and-pivots"
  ],
  [
   "Merging sorted lists",
   "At most a + b − 1 comparisons.",
   "",
   "merge-sort"
  ],
  [
   "“stable sort of this list”",
   "Ties stay in input order.",
   "",
   "choosing-and-comparing-sorts"
  ],
  [
   "Searching a sorted list",
   "Halve the range each step.",
   "",
   "searching-a-sorted-list"
  ]
 ],
 "cards": [
  {
   "id": "selection-and-insertion-sort",
   "concept": [
    "selection-and-insertion-sort"
   ],
   "tone": 1,
   "title": "After k passes",
   "spot": [
    "The list after a few iterations",
    "“which sort produced this”"
   ],
   "formula": "\\htmlClass{nh-i1}{\\text{selection}}: k \\text{ smallest final},\\quad \\htmlClass{nh-i2}{\\text{insertion}}: \\text{first } k{+}1 \\text{ sorted}",
   "parts": [
    [
     "$\\text{selection}$",
     "The front never changes again.",
     1
    ],
    [
     "$\\text{insertion}$",
     "The front is sorted but may still receive items.",
     2
    ]
   ],
   "tiny": {
    "ask": "One pass of selection sort on [3, 1, 2]?",
    "answer": "[1, 3, 2]."
   },
   "trick": "Check whether the front holds the smallest items overall.",
   "trap": "Insertion sort's sorted front can still receive a smaller item.",
   "drill": [
    "6406531861936",
    "6406531852078",
    "6406531423201",
    "6406531251976",
    "6406531231145",
    "640653903798"
   ]
  },
  {
   "id": "quicksort-and-pivots",
   "concept": [
    "quicksort-and-pivots"
   ],
   "tone": 2,
   "title": "Pivot test",
   "spot": [
    "A list after one partition",
    "“which element was the pivot”"
   ],
   "formula": "\\htmlClass{nh-i1}{\\text{all left} \\le p} < \\htmlClass{nh-i2}{\\text{all right}}",
   "parts": [
    [
     "$\\text{left}$",
     "Everything before the pivot is not larger.",
     1
    ],
    [
     "$\\text{right}$",
     "Everything after it is larger.",
     2
    ]
   ],
   "tiny": {
    "ask": "Partition [3, 5, 1, 4, 2] with pivot 3 (yellow and green pointers).",
    "answer": "[2, 1, 3, 4, 5]."
   },
   "trick": "Test each candidate against both sides.",
   "trap": "Sorted input with a first-item pivot costs n².",
   "drill": [
    "6406531852080",
    "6406531423215",
    "6406531404617",
    "6406531231146",
    "6406531043305",
    "6406531039193"
   ]
  },
  {
   "id": "merge-sort",
   "concept": [
    "merge-sort"
   ],
   "tone": 3,
   "title": "Merge comparisons",
   "spot": [
    "Number of comparisons to merge",
    "“worst case of merging”"
   ],
   "formula": "\\min(\\htmlClass{nh-i1}{a},\\htmlClass{nh-i2}{b}) \\le C \\le \\htmlClass{nh-i1}{a}+\\htmlClass{nh-i2}{b}-1",
   "parts": [
    [
     "$a$",
     "Length of the first list.",
     1
    ],
    [
     "$b$",
     "Length of the second list.",
     2
    ]
   ],
   "tiny": {
    "ask": "Merge [1, 4] with [2, 3]. Comparisons?",
    "answer": "3: (1,2), (4,2), (4,3)."
   },
   "trick": "Merge the two smallest lists first when merging several.",
   "trap": "The last item is copied without a comparison.",
   "drill": [
    "6406531251995",
    "6406531231164",
    "6406531043318",
    "6406531039206",
    "640653902420",
    "640653454914"
   ]
  },
  {
   "id": "choosing-and-comparing-sorts",
   "concept": [
    "choosing-and-comparing-sorts"
   ],
   "tone": 4,
   "title": "Stable or not",
   "spot": [
    "“stable”, “in place”, “worst case”",
    "Records sorted by one field"
   ],
   "formula": "\\htmlClass{nh-i1}{\\text{stable}}: \\text{equal keys keep their order}",
   "parts": [
    [
     "$\\text{stable}$",
     "Merge and insertion sort are; selection and quicksort are not.",
     1
    ]
   ],
   "tiny": {
    "ask": "Stably sort (A,5), (B,3), (C,5) by number.",
    "answer": "B, A, C."
   },
   "trick": "For a stable sort, copy ties in their input order.",
   "trap": "Same keys in another order is a different output.",
   "drill": [
    "6406531404615",
    "640653903797",
    "640653902419",
    "640653611205",
    "640653608935",
    "640653566274"
   ]
  },
  {
   "id": "searching-a-sorted-list",
   "concept": [
    "searching-a-sorted-list"
   ],
   "tone": 5,
   "title": "Binary search",
   "spot": [
    "A sorted list and a target",
    "“how many comparisons”"
   ],
   "formula": "\\lfloor \\log_2 \\htmlClass{nh-i1}{n} \\rfloor + 1",
   "parts": [
    [
     "$n$",
     "Number of sorted items.",
     1
    ]
   ],
   "tiny": {
    "ask": "At most how many items does binary search read out of 100?",
    "answer": "7."
   },
   "trick": "mid is (low + high) // 2; write low, high, mid in a row.",
   "trap": "An unsorted list gives wrong answers, not an error.",
   "drill": [
    "6406532125823",
    "6406531861937",
    "6406531852079",
    "6406531251975",
    "6406531231144",
    "6406531039192"
   ]
  }
 ]
};
  A.cheat["pd-linear"] = {
 "lookup": [
  [
   "push, pop, postfix",
   "Draw the stack after each step.",
   "",
   "stacks"
  ],
  [
   "enqueue, dequeue",
   "Remove from the other end.",
   "",
   "queues"
  ],
  [
   "Insert or delete cost",
   "Array shifts; linked list re-links.",
   "",
   "arrays-and-linked-lists"
  ],
  [
   "Hash table with probing",
   "Place keys one by one.",
   "",
   "hashing-and-dictionaries"
  ],
  [
   "“best data structure for”",
   "Name the frequent operation.",
   "",
   "choosing-a-data-structure"
  ]
 ],
 "cards": [
  {
   "id": "stacks",
   "concept": [
    "stacks"
   ],
   "tone": 1,
   "title": "Stack: newest first",
   "spot": [
    "push and pop calls",
    "Brackets or postfix expressions"
   ],
   "formula": "\\htmlClass{nh-i1}{\\text{last in}},\\ \\htmlClass{nh-i2}{\\text{first out}}",
   "parts": [
    [
     "$\\text{in}$",
     "push adds on top.",
     1
    ],
    [
     "$\\text{out}$",
     "pop takes from the top.",
     2
    ]
   ],
   "tiny": {
    "ask": "Evaluate the postfix expression 2 3 + 4 *.",
    "answer": "(2 + 3) × 4 = 20."
   },
   "trick": "Write the stack after every operation.",
   "trap": "For a − b the item popped first is b.",
   "drill": [
    "6406531861939",
    "6406531852082",
    "6406531043307",
    "640653903801",
    "640653902423",
    "640653816101"
   ]
  },
  {
   "id": "queues",
   "concept": [
    "queues"
   ],
   "tone": 2,
   "title": "Queue: oldest first",
   "spot": [
    "enqueue and dequeue calls",
    "A stack and a queue passing items"
   ],
   "formula": "\\htmlClass{nh-i1}{\\text{first in}},\\ \\htmlClass{nh-i2}{\\text{first out}}",
   "parts": [
    [
     "$\\text{in}$",
     "enqueue adds at the back.",
     1
    ],
    [
     "$\\text{out}$",
     "dequeue takes from the front.",
     2
    ]
   ],
   "tiny": {
    "ask": "Enqueue 1, 2, 3, then dequeue once. What comes out?",
    "answer": "1."
   },
   "trick": "Keep front on the left and write the queue after each step.",
   "trap": "Code that inserts at index 0 and pops from the end is still a queue: read both ends.",
   "drill": [
    "6406531039195",
    "640653815081",
    "640653695808",
    "640653608937",
    "640653358524",
    "640653356345"
   ]
  },
  {
   "id": "arrays-and-linked-lists",
   "concept": [
    "arrays-and-linked-lists"
   ],
   "tone": 3,
   "title": "Array or linked list",
   "spot": [
    "Node class with next",
    "Cost of insert, delete or index"
   ],
   "formula": "\\htmlClass{nh-i1}{\\text{array}}: a[i]\\ O(1),\\quad \\htmlClass{nh-i2}{\\text{list}}: \\text{insert at head } O(1)",
   "parts": [
    [
     "$\\text{array}$",
     "Jumps to any position.",
     1
    ],
    [
     "$\\text{list}$",
     "Re-links without shifting.",
     2
    ]
   ],
   "tiny": {
    "ask": "Insert at the front of an array of 1000 items. How many items move?",
    "answer": "1000."
   },
   "trick": "Ask whether you already hold the node.",
   "trap": "Reaching position i in a linked list costs i steps.",
   "drill": [
    "6406532128193",
    "6406532125825",
    "6406531861938",
    "6406531852081",
    "6406531423202",
    "6406531404602"
   ]
  },
  {
   "id": "hashing-and-dictionaries",
   "concept": [
    "hashing-and-dictionaries"
   ],
   "tone": 4,
   "title": "Probe sequence",
   "spot": [
    "A table size and a hash function",
    "“at which index”"
   ],
   "formula": "h(k,i)=(\\htmlClass{nh-i1}{k \\bmod m} + \\htmlClass{nh-i2}{i})\\bmod m",
   "parts": [
    [
     "$k \\bmod m$",
     "The slot the key wants.",
     1
    ],
    [
     "$i$",
     "Steps tried after a collision.",
     2
    ]
   ],
   "tiny": {
    "ask": "m = 5, linear probing, insert 2 then 7. Where is 7?",
    "answer": "Slot 3."
   },
   "trick": "Insert every earlier key before placing the one asked about.",
   "trap": "Wrap from the last slot to slot 0.",
   "drill": [
    "6406532128194",
    "6406532125826",
    "6406531423216",
    "6406531404603",
    "6406531251988",
    "6406531231157"
   ]
  },
  {
   "id": "choosing-a-data-structure",
   "concept": [
    "choosing-a-data-structure"
   ],
   "tone": 5,
   "title": "Match the operation",
   "spot": [
    "“which data structure suits”",
    "A story about the order of service"
   ],
   "formula": "\\text{need} \\rightarrow \\htmlClass{nh-i1}{\\text{stack}} \\mid \\htmlClass{nh-i2}{\\text{queue}} \\mid \\htmlClass{nh-i3}{\\text{heap}} \\mid \\htmlClass{nh-i4}{\\text{dictionary}}",
   "parts": [
    [
     "$\\text{stack}$",
     "Undo the latest.",
     1
    ],
    [
     "$\\text{queue}$",
     "Serve in arrival order.",
     2
    ],
    [
     "$\\text{heap}$",
     "Always the most urgent.",
     3
    ],
    [
     "$\\text{dictionary}$",
     "Find by key.",
     4
    ]
   ],
   "tiny": {
    "ask": "An editor's undo needs which structure?",
    "answer": "A stack."
   },
   "trick": "Underline the one operation that must be fast.",
   "trap": "A sorted list finds the maximum fast but inserts slowly.",
   "drill": [
    "640653611209",
    "640653608940",
    "640653608939"
   ]
  }
 ]
};
  A.cheat["pd-graphs"] = {
 "lookup": [
  [
   "Cost of BFS or DFS",
   "n + m with lists, n² with a matrix.",
   "",
   "graph-representation"
  ],
  [
   "BFS tree, which edge is impossible",
   "Ends must differ by at most one level.",
   "",
   "breadth-first-search"
  ],
  [
   "“is there a cycle”",
   "Look for a back edge.",
   "",
   "depth-first-search"
  ],
  [
   "Degree sequence or edge count",
   "The sum is even and equals twice the edges.",
   "",
   "graph-properties-and-modelling"
  ],
  [
   "Topological order",
   "Remove free vertices one by one.",
   "",
   "topological-ordering"
  ],
  [
   "Minimum time with unlimited helpers",
   "Longest chain.",
   "",
   "longest-path-in-a-dag"
  ]
 ],
 "cards": [
  {
   "id": "graph-representation",
   "concept": [
    "graph-representation"
   ],
   "tone": 1,
   "title": "Matrix or list",
   "spot": [
    "Adjacency matrix or adjacency list",
    "Space or time of a graph operation"
   ],
   "formula": "\\htmlClass{nh-i1}{\\text{matrix } n^2},\\quad \\htmlClass{nh-i2}{\\text{list } n+m}",
   "parts": [
    [
     "$n$",
     "Vertices.",
     1
    ],
    [
     "$m$",
     "Edges.",
     2
    ]
   ],
   "tiny": {
    "ask": "4 vertices, 3 undirected edges. Entries in all adjacency lists?",
    "answer": "6."
   },
   "trick": "Multiply out what one full scan reads.",
   "trap": "An undirected edge appears twice.",
   "drill": [
    "640653454918",
    "640653451518"
   ]
  },
  {
   "id": "breadth-first-search",
   "concept": [
    "breadth-first-search"
   ],
   "tone": 2,
   "title": "BFS levels",
   "spot": [
    "“minimum number of edges”",
    "A BFS tree and possible graph edges"
   ],
   "formula": "|\\htmlClass{nh-i1}{\\text{level}(u)} - \\htmlClass{nh-i2}{\\text{level}(v)}| \\le 1",
   "parts": [
    [
     "$u$",
     "One end of any graph edge.",
     1
    ],
    [
     "$v$",
     "The other end.",
     2
    ]
   ],
   "tiny": {
    "ask": "Path a, b, c: level of c from a?",
    "answer": "2."
   },
   "trick": "An edge jumping two levels cannot be in the graph.",
   "trap": "BFS ignores edge weights.",
   "drill": [
    "6406532128195",
    "6406531852085",
    "6406531423217",
    "6406531404604",
    "6406531251978",
    "6406531231158"
   ]
  },
  {
   "id": "depth-first-search",
   "concept": [
    "depth-first-search"
   ],
   "tone": 3,
   "title": "DFS and cycles",
   "spot": [
    "pre and post numbers",
    "Back, cross or forward edges"
   ],
   "formula": "\\htmlClass{nh-i1}{\\text{back edge}} \\iff \\htmlClass{nh-i2}{\\text{cycle}}",
   "parts": [
    [
     "$\\text{back}$",
     "Goes to an ancestor.",
     1
    ],
    [
     "$\\text{cycle}$",
     "A closed walk exists.",
     2
    ]
   ],
   "tiny": {
    "ask": "DFS of a triangle: how many tree edges and back edges?",
    "answer": "2 tree, 1 back."
   },
   "trick": "An ancestor's interval contains its descendant's.",
   "trap": "Undirected DFS has no cross edges; directed DFS can.",
   "drill": [
    "6406532128197",
    "6406532125829",
    "6406532125827",
    "6406531423203",
    "6406531404605",
    "640653902424"
   ]
  },
  {
   "id": "graph-properties-and-modelling",
   "concept": [
    "graph-properties-and-modelling"
   ],
   "tone": 4,
   "title": "Counting facts",
   "spot": [
    "Degrees, edges, connectivity",
    "Vertex cover or independent set"
   ],
   "formula": "\\sum \\deg = \\htmlClass{nh-i1}{2m},\\quad \\htmlClass{nh-i2}{\\text{cover}}+\\htmlClass{nh-i3}{\\text{independent}}=n",
   "parts": [
    [
     "$2m$",
     "Each edge adds two degrees.",
     1
    ],
    [
     "$\\text{cover}$",
     "Smallest set touching every edge.",
     2
    ],
    [
     "$\\text{independent}$",
     "Largest set with no edges inside.",
     3
    ]
   ],
   "tiny": {
    "ask": "Degrees 2, 2, 2, 2. How many edges?",
    "answer": "4."
   },
   "trick": "Count edges as half the degree sum.",
   "trap": "The number of odd-degree vertices is always even.",
   "drill": [
    "6406532128212",
    "6406531861942",
    "6406531861940",
    "6406531852083",
    "6406531423220",
    "6406531404620"
   ]
  },
  {
   "id": "topological-ordering",
   "concept": [
    "topological-ordering"
   ],
   "tone": 5,
   "title": "Indegree zero first",
   "spot": [
    "“before”, “prerequisite”",
    "How many valid orders"
   ],
   "formula": "\\text{take any vertex with }\\htmlClass{nh-i1}{\\text{indegree } 0}",
   "parts": [
    [
     "$0$",
     "Nothing left must come first.",
     1
    ]
   ],
   "tiny": {
    "ask": "A→C and B→C. How many orders?",
    "answer": "2."
   },
   "trick": "Branch on every free vertex and count the leaves.",
   "trap": "A graph with a cycle has no order at all.",
   "drill": [
    "6406532125828",
    "6406531861941",
    "6406531852084",
    "6406531039197",
    "640653903804",
    "640653816105"
   ]
  },
  {
   "id": "longest-path-in-a-dag",
   "concept": [
    "longest-path-in-a-dag"
   ],
   "tone": 1,
   "title": "Longest path",
   "spot": [
    "“fewest semesters” or “rounds”",
    "A DAG of dependencies"
   ],
   "formula": "\\htmlClass{nh-i1}{\\ell(v)} = 1+\\max_{u\\to v} \\htmlClass{nh-i2}{\\ell(u)}",
   "parts": [
    [
     "$\\ell(v)$",
     "Longest path ending at v.",
     1
    ],
    [
     "$\\ell(u)$",
     "Already known for each predecessor.",
     2
    ]
   ],
   "tiny": {
    "ask": "A→B→C and A→C. Edges on the longest path?",
    "answer": "2."
   },
   "trick": "Fill in topological order.",
   "trap": "Rounds count vertices, path length counts edges.",
   "drill": [
    "6406532128196",
    "640653902426",
    "640653815086",
    "640653695812",
    "640653566282",
    "640653564017"
   ]
  }
 ]
};
  A.cheat["pd-paths"] = {
 "lookup": [
  [
   "Dijkstra table",
   "Finalise the smallest, then relax.",
   "",
   "dijkstras-algorithm"
  ],
  [
   "Negative edges, one source",
   "Bellman-Ford.",
   "",
   "bellman-ford-and-negative-edges"
  ],
  [
   "Matrix after allowing vertex k",
   "Compare each entry with the sum through k.",
   "",
   "all-pairs-shortest-paths"
  ],
  [
   "Weights all changed",
   "Multiplying is safe, adding is not.",
   "",
   "properties-of-shortest-paths"
  ]
 ],
 "cards": [
  {
   "id": "dijkstras-algorithm",
   "concept": [
    "dijkstras-algorithm"
   ],
   "tone": 1,
   "title": "Closest first",
   "spot": [
    "Positive weights, one source",
    "“order in which vertices are finalised”"
   ],
   "formula": "d[v]=\\min(\\htmlClass{nh-i1}{d[v]},\\ \\htmlClass{nh-i2}{d[u]+w})",
   "parts": [
    [
     "$d[v]$",
     "Best found so far.",
     1
    ],
    [
     "$d[u]+w$",
     "Route through the vertex just finalised.",
     2
    ]
   ],
   "tiny": {
    "ask": "s→a 5, s→b 1, b→a 2. Distance to a?",
    "answer": "3."
   },
   "trick": "One row per finalised vertex.",
   "trap": "Negative edges break it.",
   "drill": [
    "6406532128198",
    "6406532125830",
    "6406531861943",
    "6406531852086",
    "6406531423213",
    "6406531404622"
   ]
  },
  {
   "id": "bellman-ford-and-negative-edges",
   "concept": [
    "bellman-ford-and-negative-edges"
   ],
   "tone": 2,
   "title": "Every edge, n − 1 times",
   "spot": [
    "A negative weight",
    "“after i iterations”"
   ],
   "formula": "(\\htmlClass{nh-i1}{n}-1)\\ \\text{rounds of}\\ \\htmlClass{nh-i2}{m}\\ \\text{edges}",
   "parts": [
    [
     "$n$",
     "Vertices.",
     1
    ],
    [
     "$m$",
     "Edges.",
     2
    ]
   ],
   "tiny": {
    "ask": "6 vertices, 9 edges. Most relaxations before the check?",
    "answer": "45."
   },
   "trick": "Keep the edge order fixed and update in place if the question does.",
   "trap": "One more improving round means a negative cycle.",
   "drill": [
    "6406532128199",
    "6406531852087",
    "6406531423205",
    "640653903806",
    "640653695814"
   ]
  },
  {
   "id": "all-pairs-shortest-paths",
   "concept": [
    "all-pairs-shortest-paths"
   ],
   "tone": 3,
   "title": "Floyd-Warshall",
   "spot": [
    "All pairs",
    "A matrix after round k"
   ],
   "formula": "D_{ij}=\\min(D_{ij},\\ \\htmlClass{nh-i1}{D_{ik}}+\\htmlClass{nh-i2}{D_{kj}})",
   "parts": [
    [
     "$D_{ik}$",
     "To the new middle vertex.",
     1
    ],
    [
     "$D_{kj}$",
     "From it onward.",
     2
    ]
   ],
   "tiny": {
    "ask": "D(i,j) = 7, D(i,k) = 2, D(k,j) = 3. New D(i,j)?",
    "answer": "5."
   },
   "trick": "Row k and column k do not change in round k.",
   "trap": "k is the outer loop.",
   "drill": [
    "6406532125831",
    "6406531861944",
    "640653902428",
    "640653697607",
    "640653451523"
   ]
  },
  {
   "id": "properties-of-shortest-paths",
   "concept": [
    "properties-of-shortest-paths"
   ],
   "tone": 4,
   "title": "What survives a change",
   "spot": [
    "“add a constant” or “multiply” weights",
    "Always-true statements"
   ],
   "formula": "\\htmlClass{nh-i1}{\\times c>0}: \\text{same paths},\\quad \\htmlClass{nh-i2}{+c}: \\text{may change}",
   "parts": [
    [
     "$\\times c$",
     "Scales every path alike.",
     1
    ],
    [
     "$+c$",
     "Charges paths per edge.",
     2
    ]
   ],
   "tiny": {
    "ask": "Direct edge 5, or two edges of 2 each. Add 2 to every edge: which wins?",
    "answer": "The direct edge: 7 against 8."
   },
   "trick": "Try a direct edge against a two-edge path.",
   "trap": "Every part of a shortest path is itself shortest, but joining two shortest paths need not be.",
   "drill": [
    "6406531423204",
    "6406531404606",
    "640653697606",
    "640653695813",
    "640653566284"
   ]
  }
 ]
};
  A.cheat["pd-mst"] = {
 "lookup": [
  [
   "MST weight",
   "Sort edges, skip cycles.",
   "",
   "kruskals-algorithm"
  ],
  [
   "Prim order",
   "Only edges leaving the tree count.",
   "",
   "prims-algorithm"
  ],
  [
   "Count minimum spanning trees",
   "Fix the forced edges, then count the tied choices.",
   "",
   "properties-of-spanning-trees"
  ]
 ],
 "cards": [
  {
   "id": "kruskals-algorithm",
   "concept": [
    "kruskals-algorithm"
   ],
   "tone": 1,
   "title": "Cheapest edge anywhere",
   "spot": [
    "“order in which edges are added”",
    "Weight of the minimum spanning tree"
   ],
   "formula": "\\text{take \\htmlClass{nh-i1}{cheapest} unless it closes a \\htmlClass{nh-i2}{cycle}}",
   "parts": [
    [
     "$\\text{cheapest}$",
     "Edges in sorted order.",
     1
    ],
    [
     "$\\text{cycle}$",
     "Ends already connected.",
     2
    ]
   ],
   "tiny": {
    "ask": "Triangle with weights 3, 4, 5. Tree weight?",
    "answer": "7."
   },
   "trick": "Stop after n − 1 edges.",
   "trap": "A tie can give another tree of the same weight.",
   "drill": [
    "6406532128200",
    "6406532125832",
    "6406531423221",
    "6406531404621",
    "6406531251994",
    "6406531231163"
   ]
  },
  {
   "id": "prims-algorithm",
   "concept": [
    "prims-algorithm"
   ],
   "tone": 2,
   "title": "Grow one tree",
   "spot": [
    "Prim from a named start",
    "“which vertex is added next”"
   ],
   "formula": "\\text{cheapest edge from \\htmlClass{nh-i1}{tree} to \\htmlClass{nh-i2}{outside}}",
   "parts": [
    [
     "$\\text{tree}$",
     "Vertices already joined.",
     1
    ],
    [
     "$\\text{outside}$",
     "The rest.",
     2
    ]
   ],
   "tiny": {
    "ask": "From A: AB 4, AC 2, CB 1. Edges in order?",
    "answer": "AC, then CB: total 3."
   },
   "trick": "List the leaving edges after each step.",
   "trap": "Kruskal's order is usually different.",
   "drill": [
    "640653815088",
    "640653697608",
    "640653566285"
   ]
  },
  {
   "id": "properties-of-spanning-trees",
   "concept": [
    "properties-of-spanning-trees"
   ],
   "tone": 3,
   "title": "Cut and cycle",
   "spot": [
    "“must be in every MST”",
    "How many spanning trees"
   ],
   "formula": "\\htmlClass{nh-i1}{n-1}\\ \\text{edges};\\quad K_n:\\ \\htmlClass{nh-i2}{n^{n-2}}\\ \\text{trees}",
   "parts": [
    [
     "$n-1$",
     "Edges of any spanning tree.",
     1
    ],
    [
     "$n^{n-2}$",
     "Spanning trees of a complete graph.",
     2
    ]
   ],
   "tiny": {
    "ask": "A triangle with equal weights: how many minimum trees?",
    "answer": "3."
   },
   "trick": "Cheapest across a cut is safe; strictly heaviest on a cycle is out.",
   "trap": "The heaviest edge stays if it is a bridge.",
   "drill": [
    "6406531861945",
    "6406531852088",
    "6406531251985",
    "6406531231155",
    "6406531043311",
    "640653816108"
   ]
  }
 ]
};
  A.cheat["pd-heaps"] = {
 "lookup": [
  [
   "“is this a heap”",
   "Compare every parent with its children.",
   "",
   "heap-shape-and-heapify"
  ],
  [
   "Heap after insert or delete",
   "One sift per operation.",
   "",
   "heap-insert-and-delete"
  ],
  [
   "Repeatedly need the smallest",
   "Use a heap.",
   "",
   "using-a-priority-queue"
  ],
  [
   "The k largest",
   "Build, then delete k times.",
   "",
   "heap-sort-and-selection"
  ]
 ],
 "cards": [
  {
   "id": "heap-shape-and-heapify",
   "concept": [
    "heap-shape-and-heapify"
   ],
   "tone": 1,
   "title": "Indices and shape",
   "spot": [
    "A list that should be a heap",
    "heapify or build-heap"
   ],
   "formula": "\\text{children of } i:\\ \\htmlClass{nh-i1}{2i+1},\\ \\htmlClass{nh-i2}{2i+2}",
   "parts": [
    [
     "$2i+1$",
     "Left child.",
     1
    ],
    [
     "$2i+2$",
     "Right child.",
     2
    ]
   ],
   "tiny": {
    "ask": "In [9, 7, 8, 3, 4], which values are the children of index 1?",
    "answer": "3 and 4."
   },
   "trick": "Check each parent against its two children only.",
   "trap": "Building a heap bottom-up is O(n), not O(n log n).",
   "drill": [
    "6406531043313",
    "640653358534",
    "640653356355"
   ]
  },
  {
   "id": "heap-insert-and-delete",
   "concept": [
    "heap-insert-and-delete"
   ],
   "tone": 2,
   "title": "Sift up, sift down",
   "spot": [
    "insert or delete on a heap",
    "The array after the operations"
   ],
   "formula": "\\htmlClass{nh-i1}{\\text{insert}}: \\text{end, sift up};\\quad \\htmlClass{nh-i2}{\\text{delete top}}: \\text{last to root, sift down}",
   "parts": [
    [
     "$\\text{insert}$",
     "O(log n).",
     1
    ],
    [
     "$\\text{delete}$",
     "O(log n).",
     2
    ]
   ],
   "tiny": {
    "ask": "Insert 10 into the max-heap [9, 7, 8].",
    "answer": "[10, 9, 8, 7]."
   },
   "trick": "Swap with the smaller child in a min-heap, the larger in a max-heap.",
   "trap": "Do the operations one at a time.",
   "drill": [
    "6406531861947",
    "6406531852090",
    "6406531423206",
    "6406531404607",
    "6406531251980",
    "6406531231150"
   ]
  },
  {
   "id": "using-a-priority-queue",
   "concept": [
    "using-a-priority-queue"
   ],
   "tone": 3,
   "title": "Most urgent next",
   "spot": [
    "Jobs arrive and leave by priority",
    "Simulation with repeated minimum"
   ],
   "formula": "\\text{insert } \\htmlClass{nh-i1}{O(\\log n)},\\ \\text{delete top } \\htmlClass{nh-i2}{O(\\log n)}",
   "parts": [
    [
     "$\\text{insert}$",
     "Add a waiting item.",
     1
    ],
    [
     "$\\text{delete}$",
     "Serve the top one.",
     2
    ]
   ],
   "tiny": {
    "ask": "A min-heap receives 5, 2, 8. What leaves first?",
    "answer": "2."
   },
   "trick": "With a sorted list instead, one side of the work becomes O(n).",
   "trap": "A heap is not sorted: only the top is known.",
   "drill": [
    "640653358536",
    "640653356357"
   ]
  },
  {
   "id": "heap-sort-and-selection",
   "concept": [
    "heap-sort-and-selection"
   ],
   "tone": 4,
   "title": "Sort or pick with a heap",
   "spot": [
    "k largest or k smallest",
    "Cost of heap sort"
   ],
   "formula": "\\htmlClass{nh-i1}{O(n)}\\ \\text{build} + \\htmlClass{nh-i2}{k} \\cdot O(\\log n)",
   "parts": [
    [
     "$O(n)$",
     "Build the heap once.",
     1
    ],
    [
     "$k$",
     "One delete for each item wanted.",
     2
    ]
   ],
   "tiny": {
    "ask": "Cost of the 3 largest of n items?",
    "answer": "$O(n+3\\log n)=O(n)$."
   },
   "trick": "Full heap sort is k = n: O(n log n).",
   "trap": "Heap sort is not stable.",
   "drill": [
    "640653454925"
   ]
  }
 ]
};
  A.cheat["pd-trees"] = {
 "lookup": [
  [
   "Build a search tree",
   "Insert in the given order.",
   "",
   "binary-search-tree-operations"
  ],
  [
   "Two traversals given",
   "Split at the root, repeat.",
   "",
   "tree-traversals"
  ],
  [
   "Leaves and two-child nodes",
   "They differ by one.",
   "",
   "height-and-node-counts"
  ],
  [
   "AVL insertion",
   "Rotate at the lowest unbalanced node.",
   "",
   "avl-balance-and-rotations"
  ]
 ],
 "cards": [
  {
   "id": "binary-search-tree-operations",
   "concept": [
    "binary-search-tree-operations"
   ],
   "tone": 1,
   "title": "One path",
   "spot": [
    "Insert, search or delete in a search tree",
    "“element at maximum depth”"
   ],
   "formula": "\\htmlClass{nh-i1}{\\text{left}} < \\text{node} < \\htmlClass{nh-i2}{\\text{right}}",
   "parts": [
    [
     "$\\text{left}$",
     "The whole left subtree.",
     1
    ],
    [
     "$\\text{right}$",
     "The whole right subtree.",
     2
    ]
   ],
   "tiny": {
    "ask": "Root 5, right child 8, whose left child is 6. Inorder successor of 5?",
    "answer": "6."
   },
   "trick": "Draw while inserting; do not sort first.",
   "trap": "Deleting a node with two children uses its successor or predecessor.",
   "drill": [
    "6406532128202",
    "6406532125834",
    "6406531251981",
    "6406531231151",
    "640653903809",
    "640653902431"
   ]
  },
  {
   "id": "tree-traversals",
   "concept": [
    "tree-traversals"
   ],
   "tone": 2,
   "title": "Three walks",
   "spot": [
    "Preorder, inorder, postorder",
    "Rebuild a tree from two walks"
   ],
   "formula": "\\htmlClass{nh-i1}{\\text{pre}}: N L R,\\ \\htmlClass{nh-i2}{\\text{in}}: L N R,\\ \\htmlClass{nh-i3}{\\text{post}}: L R N",
   "parts": [
    [
     "$\\text{pre}$",
     "Root first.",
     1
    ],
    [
     "$\\text{in}$",
     "Root between.",
     2
    ],
    [
     "$\\text{post}$",
     "Root last.",
     3
    ]
   ],
   "tiny": {
    "ask": "Root 2 with children 1 and 3: postorder?",
    "answer": "1, 3, 2."
   },
   "trick": "The first preorder item splits the inorder list in two.",
   "trap": "Preorder and postorder alone may not fix the tree.",
   "drill": [
    "6406531043314",
    "6406531039202",
    "6406531039201",
    "640653566288",
    "640653564023",
    "640653454926"
   ]
  },
  {
   "id": "height-and-node-counts",
   "concept": [
    "height-and-node-counts"
   ],
   "tone": 3,
   "title": "Counting nodes",
   "spot": [
    "Leaves, one child, two children",
    "Height of a complete tree"
   ],
   "formula": "\\htmlClass{nh-i1}{L} = \\htmlClass{nh-i2}{N_2} + 1",
   "parts": [
    [
     "$L$",
     "Leaves.",
     1
    ],
    [
     "$N_2$",
     "Nodes with two children.",
     2
    ]
   ],
   "tiny": {
    "ask": "A binary tree has 8 leaves. Nodes with two children?",
    "answer": "7."
   },
   "trick": "Total = leaves + one-child + two-child nodes.",
   "trap": "Check whether a single node has height 0 or 1.",
   "drill": [
    "6406532128201",
    "6406532125833",
    "6406531861946",
    "6406531852089",
    "6406531423222",
    "6406531404623"
   ]
  },
  {
   "id": "avl-balance-and-rotations",
   "concept": [
    "avl-balance-and-rotations"
   ],
   "tone": 4,
   "title": "Find the lowest unbalanced node",
   "spot": [
    "Insert into an AVL tree",
    "“which rotation”"
   ],
   "formula": "|\\htmlClass{nh-i1}{h_L}-\\htmlClass{nh-i2}{h_R}|\\le 1",
   "parts": [
    [
     "$h_L$",
     "Height of the left subtree.",
     1
    ],
    [
     "$h_R$",
     "Height of the right subtree.",
     2
    ]
   ],
   "tiny": {
    "ask": "Insert 1, 2, 3. Which key is the root?",
    "answer": "2."
   },
   "trick": "Straight path: one rotation. Zig-zag: two.",
   "trap": "Rebalance after every insertion, not once at the end.",
   "drill": [
    "6406532128203",
    "6406532125835",
    "6406531861949",
    "6406531852091",
    "6406531423218",
    "6406531404618"
   ]
  }
 ]
};
  A.cheat["pd-greedy"] = {
 "lookup": [
  [
   "Most non-overlapping meetings",
   "Greedy by finish time.",
   "",
   "interval-scheduling"
  ],
  [
   "Minimise maximum lateness",
   "Earliest deadline first.",
   "",
   "deadlines-and-lateness"
  ],
  [
   "Huffman code length",
   "Build the tree, read the depth.",
   "",
   "huffman-coding"
  ],
  [
   "Greedy coin change",
   "Compare with the best for small amounts.",
   "",
   "when-a-greedy-choice-works"
  ]
 ],
 "cards": [
  {
   "id": "interval-scheduling",
   "concept": [
    "interval-scheduling"
   ],
   "tone": 1,
   "title": "Earliest finish first",
   "spot": [
    "One room, many meetings",
    "“maximum number of”"
   ],
   "formula": "\\text{sort by }\\htmlClass{nh-i1}{\\text{finish}};\\ \\text{take if }\\htmlClass{nh-i2}{\\text{start}} \\ge \\text{last finish}",
   "parts": [
    [
     "$\\text{finish}$",
     "Leaves the most room.",
     1
    ],
    [
     "$\\text{start}$",
     "Must not overlap.",
     2
    ]
   ],
   "tiny": {
    "ask": "Meetings (1,5), (2,3), (3,4). How many fit?",
    "answer": "2."
   },
   "trick": "Write them sorted by end time first.",
   "trap": "Earliest start and shortest length both have counterexamples.",
   "drill": [
    "6406532125837",
    "6406531423223",
    "6406531404624",
    "6406531043317",
    "6406531039205",
    "640653902440"
   ]
  },
  {
   "id": "deadlines-and-lateness",
   "concept": [
    "deadlines-and-lateness"
   ],
   "tone": 2,
   "title": "Deadline order",
   "spot": [
    "Jobs with lengths and deadlines",
    "“minimise the maximum lateness”"
   ],
   "formula": "\\htmlClass{nh-i1}{\\text{lateness}} = \\text{finish} - \\htmlClass{nh-i2}{\\text{deadline}}",
   "parts": [
    [
     "$\\text{lateness}$",
     "Negative means early.",
     1
    ],
    [
     "$\\text{deadline}$",
     "Sort by this.",
     2
    ]
   ],
   "tiny": {
    "ask": "Jobs (length 2, due 2) and (length 1, due 4). Largest lateness in deadline order?",
    "answer": "0."
   },
   "trick": "Run them back to back with no gaps.",
   "trap": "Shortest job first does not minimise the maximum lateness.",
   "drill": [
    "640653903811",
    "640653902433",
    "640653454928",
    "640653451527"
   ]
  },
  {
   "id": "huffman-coding",
   "concept": [
    "huffman-coding"
   ],
   "tone": 3,
   "title": "Merge the two rarest",
   "spot": [
    "Frequencies of letters",
    "Bits or code length"
   ],
   "formula": "\\text{bits}=\\sum \\htmlClass{nh-i1}{f_i}\\,\\htmlClass{nh-i2}{d_i}",
   "parts": [
    [
     "$f_i$",
     "How often the letter occurs.",
     1
    ],
    [
     "$d_i$",
     "Its depth, the code length.",
     2
    ]
   ],
   "tiny": {
    "ask": "Frequencies 5, 3, 2. Total bits?",
    "answer": "5·1 + 3·2 + 2·2 = 15."
   },
   "trick": "Total bits is also the sum of all merged weights.",
   "trap": "The merged node goes back into the queue.",
   "drill": [
    "6406532128204",
    "6406532125836",
    "6406531861950",
    "6406531852092",
    "6406531423207",
    "6406531404609"
   ]
  },
  {
   "id": "when-a-greedy-choice-works",
   "concept": [
    "when-a-greedy-choice-works"
   ],
   "tone": 4,
   "title": "Try to break it",
   "spot": [
    "“does greedy always work”",
    "Coins of unusual values"
   ],
   "formula": "\\text{one \\htmlClass{nh-i1}{counterexample} disproves a rule}",
   "parts": [
    [
     "$\\text{counterexample}$",
     "A case where greedy is beaten.",
     1
    ]
   ],
   "tiny": {
    "ask": "Coins 1, 4, 5. Smallest amount where largest-first is not best?",
    "answer": "8: greedy takes 4 coins, two 4s are enough."
   },
   "trick": "Test amounts that are twice a middle coin.",
   "trap": "Working on the example is not proof.",
   "drill": [
    "6406531861951",
    "6406531852093",
    "640653611218",
    "640653608948"
   ]
  }
 ]
};
  A.cheat["pd-divide"] = {
 "lookup": [
  [
   "Which pairs are inversions",
   "Larger value standing earlier.",
   "",
   "counting-inversions"
  ],
  [
   "Divide and conquer cost",
   "Write the recurrence.",
   "",
   "divide-solve-and-combine"
  ],
  [
   "What does MoM return",
   "Block medians, then their median.",
   "",
   "selection-and-medians"
  ]
 ],
 "cards": [
  {
   "id": "counting-inversions",
   "concept": [
    "counting-inversions"
   ],
   "tone": 1,
   "title": "Count during the merge",
   "spot": [
    "Pairs out of order",
    "“inversions”"
   ],
   "formula": "\\text{right item taken} \\Rightarrow +\\,\\htmlClass{nh-i1}{\\text{left items waiting}}",
   "parts": [
    [
     "$\\text{waiting}$",
     "Left-half items not yet output.",
     1
    ]
   ],
   "tiny": {
    "ask": "Inversions in [2, 3, 1]?",
    "answer": "2: (2,1) and (3,1)."
   },
   "trick": "A reversed list has n(n − 1)/2.",
   "trap": "List pairs by value only if the question asks for values.",
   "drill": [
    "6406532128206",
    "6406532125838",
    "6406531861952",
    "6406531852094",
    "6406531423208",
    "6406531404610"
   ]
  },
  {
   "id": "divide-solve-and-combine",
   "concept": [
    "divide-solve-and-combine"
   ],
   "tone": 2,
   "title": "Split and combine",
   "spot": [
    "A recursive algorithm in words",
    "Cost of combining"
   ],
   "formula": "T(n)=\\htmlClass{nh-i1}{a}\\,T(n/\\htmlClass{nh-i2}{b})+\\htmlClass{nh-i3}{f(n)}",
   "parts": [
    [
     "$a$",
     "Subproblems solved.",
     1
    ],
    [
     "$b$",
     "Size divisor.",
     2
    ],
    [
     "$f(n)$",
     "Split and combine work.",
     3
    ]
   ],
   "tiny": {
    "ask": "$T(n)=4T(n/2)+n$?",
    "answer": "$O(n^2)$: the leaves dominate."
   },
   "trick": "Name a, b and f before solving.",
   "trap": "Cutting the number of calls from 4 to 3 changes the exponent.",
   "drill": [
    "640653454933",
    "640653451532"
   ]
  },
  {
   "id": "selection-and-medians",
   "concept": [
    "selection-and-medians"
   ],
   "tone": 3,
   "title": "Median of medians",
   "spot": [
    "The function MoM",
    "k-th smallest"
   ],
   "formula": "T(n)\\le T(\\htmlClass{nh-i1}{n/5})+T(\\htmlClass{nh-i2}{7n/10})+O(n)",
   "parts": [
    [
     "$n/5$",
     "Finding the pivot.",
     1
    ],
    [
     "$7n/10$",
     "Largest side that can remain.",
     2
    ]
   ],
   "tiny": {
    "ask": "Block medians are 5, 9, 2. Median of medians?",
    "answer": "5."
   },
   "trick": "Sort each block of five, keep the middle, repeat.",
   "trap": "The returned value need not be the true median.",
   "drill": [
    "6406531861954",
    "6406531852096",
    "6406531251996",
    "6406531231165",
    "640653903813",
    "640653902435"
   ]
  }
 ]
};
  A.cheat["pd-dp"] = {
 "lookup": [
  [
   "What does this dp compute",
   "Read the condition and the update.",
   "",
   "designing-a-recurrence"
  ],
  [
   "Paths with blocked points",
   "Fill the table.",
   "",
   "grid-paths"
  ],
  [
   "Common subsequence",
   "Table, then trace back.",
   "",
   "common-subsequences-and-substrings"
  ],
  [
   "Edit distance",
   "Fill row by row.",
   "",
   "edit-distance"
  ],
  [
   "Best bracketing",
   "Try every split.",
   "",
   "matrix-chain-multiplication"
  ]
 ],
 "cards": [
  {
   "id": "designing-a-recurrence",
   "concept": [
    "designing-a-recurrence"
   ],
   "tone": 1,
   "title": "Last step",
   "spot": [
    "“number of ways” or “minimum cost”",
    "A function filling a dp list"
   ],
   "formula": "\\htmlClass{nh-i1}{f(n)} = \\text{best over last steps of } \\htmlClass{nh-i2}{f(\\text{smaller})}",
   "parts": [
    [
     "$f(n)$",
     "The subproblem.",
     1
    ],
    [
     "$\\text{smaller}$",
     "Already solved.",
     2
    ]
   ],
   "tiny": {
    "ask": "Stairs in steps of 1 or 2: ways for 4 stairs?",
    "answer": "5."
   },
   "trick": "Run the code on a tiny list to name what it computes.",
   "trap": "Without memory the same calls repeat exponentially.",
   "drill": [
    "6406532128208",
    "6406532125840",
    "6406531423210",
    "6406531404625",
    "640653902439",
    "640653816117"
   ]
  },
  {
   "id": "grid-paths",
   "concept": [
    "grid-paths"
   ],
   "tone": 2,
   "title": "Add the two neighbours",
   "spot": [
    "Right and up moves",
    "Blocked points"
   ],
   "formula": "P(x,y)=\\htmlClass{nh-i1}{P(x-1,y)}+\\htmlClass{nh-i2}{P(x,y-1)}",
   "parts": [
    [
     "$P(x-1,y)$",
     "Arriving from the left.",
     1
    ],
    [
     "$P(x,y-1)$",
     "Arriving from below.",
     2
    ]
   ],
   "tiny": {
    "ask": "Paths from (0,0) to (2,1)?",
    "answer": "3."
   },
   "trick": "Fill the grid; put 0 at every blocked point.",
   "trap": "Do not count paths through two blocked points twice.",
   "drill": [
    "6406531861956",
    "6406531852098",
    "6406531423224",
    "6406531251997",
    "6406531231166",
    "6406531043321"
   ]
  },
  {
   "id": "common-subsequences-and-substrings",
   "concept": [
    "common-subsequences-and-substrings"
   ],
   "tone": 3,
   "title": "Match or drop",
   "spot": [
    "Longest common subsequence or substring",
    "A filled LCS table"
   ],
   "formula": "L_{ij}=\\htmlClass{nh-i1}{L_{i-1,j-1}+1}\\ \\text{or}\\ \\htmlClass{nh-i2}{\\max(L_{i-1,j},L_{i,j-1})}",
   "parts": [
    [
     "$\\text{diagonal}$",
     "Letters match.",
     1
    ],
    [
     "$\\max$",
     "They do not.",
     2
    ]
   ],
   "tiny": {
    "ask": "LCS length of ab and ba?",
    "answer": "1."
   },
   "trick": "Trace back from the last cell for the string itself.",
   "trap": "A substring resets to 0 on a mismatch.",
   "drill": [
    "6406531861955",
    "6406531852097",
    "6406531404612",
    "6406531039210",
    "640653903818",
    "640653903817"
   ]
  },
  {
   "id": "edit-distance",
   "concept": [
    "edit-distance"
   ],
   "tone": 4,
   "title": "Three edits",
   "spot": [
    "Insert, delete, substitute",
    "A filled distance table"
   ],
   "formula": "D_{ij}=1+\\min(\\htmlClass{nh-i1}{D_{i-1,j}},\\,\\htmlClass{nh-i2}{D_{i,j-1}},\\,\\htmlClass{nh-i3}{D_{i-1,j-1}})",
   "parts": [
    [
     "$D_{i-1,j}$",
     "Delete.",
     1
    ],
    [
     "$D_{i,j-1}$",
     "Insert.",
     2
    ],
    [
     "$D_{i-1,j-1}$",
     "Substitute.",
     3
    ]
   ],
   "tiny": {
    "ask": "Edit distance from ab to b?",
    "answer": "1."
   },
   "trick": "A matching pair copies the diagonal with no +1.",
   "trap": "Row 0 and column 0 count up, they are not zeros.",
   "drill": [
    "6406531043322"
   ]
  },
  {
   "id": "matrix-chain-multiplication",
   "concept": [
    "matrix-chain-multiplication"
   ],
   "tone": 5,
   "title": "Choose the last product",
   "spot": [
    "A chain of matrix sizes",
    "Fewest scalar multiplications"
   ],
   "formula": "C_{ik}+C_{k+1,j}+\\htmlClass{nh-i1}{p_i\\,p_{k+1}\\,p_{j+1}}",
   "parts": [
    [
     "$p_i p_{k+1} p_{j+1}$",
     "Cost of joining the two blocks.",
     1
    ]
   ],
   "tiny": {
    "ask": "2×3 times 3×2: scalar multiplications?",
    "answer": "12."
   },
   "trick": "Pairs first, then triples.",
   "trap": "Entries grow as n², time as n³.",
   "drill": [
    "6406532128209",
    "6406532125841",
    "6406531423209",
    "6406531404611",
    "6406531043323",
    "6406531039211"
   ]
  }
 ]
};
  A.cheat["pd-strings"] = {
 "lookup": [
  [
   "Boyer-Moore shift",
   "j − last[c].",
   "",
   "boyer-moore"
  ],
  [
   "KMP failure table",
   "Compare prefixes with suffixes.",
   "",
   "knuth-morris-pratt"
  ],
  [
   "Spurious hits",
   "Same remainder, different string.",
   "",
   "rabin-karp"
  ]
 ],
 "cards": [
  {
   "id": "boyer-moore",
   "concept": [
    "boyer-moore"
   ],
   "tone": 1,
   "title": "Bad character shift",
   "spot": [
    "last dictionary",
    "Comparisons from the right"
   ],
   "formula": "\\text{shift}=\\htmlClass{nh-i1}{j}-\\htmlClass{nh-i2}{\\text{last}[c]}",
   "parts": [
    [
     "$j$",
     "Pattern index of the mismatch.",
     1
    ],
    [
     "$\\text{last}[c]$",
     "Rightmost place of the text letter.",
     2
    ]
   ],
   "tiny": {
    "ask": "last for the pattern abab?",
    "answer": "a: 2, b: 3."
   },
   "trick": "A letter absent from the pattern lets it jump past.",
   "trap": "If the shift is not positive, slide by 1.",
   "drill": [
    "640653697619",
    "640653608954",
    "640653566296",
    "640653564032",
    "640653454939",
    "640653451539"
   ]
  },
  {
   "id": "knuth-morris-pratt",
   "concept": [
    "knuth-morris-pratt"
   ],
   "tone": 2,
   "title": "Prefix that is also a suffix",
   "spot": [
    "fail or lps table",
    "KMP after a mismatch"
   ],
   "formula": "k \\leftarrow \\htmlClass{nh-i1}{\\text{fail}[k-1]}",
   "parts": [
    [
     "$\\text{fail}$",
     "Longest proper prefix that is also a suffix.",
     1
    ]
   ],
   "tiny": {
    "ask": "fail values of aab?",
    "answer": "0, 1, 0."
   },
   "trick": "Build the table left to right, reusing earlier entries.",
   "trap": "The whole string is not a proper prefix.",
   "drill": [
    "640653697618",
    "640653695827",
    "640653611225",
    "640653608955",
    "640653564033",
    "640653454938"
   ]
  },
  {
   "id": "rabin-karp",
   "concept": [
    "rabin-karp"
   ],
   "tone": 3,
   "title": "Compare hashes",
   "spot": [
    "A modulus and a window",
    "False positives"
   ],
   "formula": "h=\\htmlClass{nh-i1}{\\text{value}} \\bmod \\htmlClass{nh-i2}{q}",
   "parts": [
    [
     "$\\text{value}$",
     "The window read as a number.",
     1
    ],
    [
     "$q$",
     "The modulus.",
     2
    ]
   ],
   "tiny": {
    "ask": "Hash of 37 with q = 5?",
    "answer": "2."
   },
   "trick": "Compute the pattern's remainder once.",
   "trap": "The true match is not a false positive.",
   "drill": [
    "640653695826",
    "640653611226",
    "640653608956",
    "640653566297",
    "640653564034",
    "640653451538"
   ]
  }
 ]
};
  A.cheat["pd-flows"] = {
 "lookup": [
  [
   "Maximum flow",
   "Augment, then check a cut.",
   "",
   "maximum-flow-and-minimum-cut"
  ],
  [
   "Assign people to jobs",
   "Maximum flow with unit capacities.",
   "",
   "bipartite-matching"
  ],
  [
   "Word problem to constraints",
   "One inequality per resource.",
   "",
   "linear-programming"
  ],
  [
   "A reduces to B",
   "B is at least as hard as A.",
   "",
   "p-np-and-reductions"
  ]
 ],
 "cards": [
  {
   "id": "maximum-flow-and-minimum-cut",
   "concept": [
    "maximum-flow-and-minimum-cut"
   ],
   "tone": 1,
   "title": "Flow equals cut",
   "spot": [
    "Capacities from source to sink",
    "“maximum amount”"
   ],
   "formula": "\\max \\htmlClass{nh-i1}{\\text{flow}} = \\min \\htmlClass{nh-i2}{\\text{cut}}",
   "parts": [
    [
     "$\\text{flow}$",
     "Units sent from s to t.",
     1
    ],
    [
     "$\\text{cut}$",
     "Capacity of edges leaving the source side.",
     2
    ]
   ],
   "tiny": {
    "ask": "A path with capacities 4 and 6. Flow?",
    "answer": "4."
   },
   "trick": "Find a cut as small as your flow to prove it is best.",
   "trap": "Edges pointing back across the cut are not counted.",
   "drill": [
    "6406532125842",
    "6406531861958",
    "6406531852100",
    "6406531423211",
    "6406531404613",
    "6406531039213"
   ]
  },
  {
   "id": "bipartite-matching",
   "concept": [
    "bipartite-matching"
   ],
   "tone": 2,
   "title": "Matching as flow",
   "spot": [
    "Pairing two groups",
    "Each used at most once"
   ],
   "formula": "\\text{all capacities } \\htmlClass{nh-i1}{1}",
   "parts": [
    [
     "$1$",
     "Each vertex joins one pair at most.",
     1
    ]
   ],
   "tiny": {
    "ask": "Two people who can both only do job a. Largest matching?",
    "answer": "1."
   },
   "trick": "An augmenting path flips which edges are used.",
   "trap": "A matching that cannot be extended by one edge need not be largest.",
   "drill": [
    "6406532128210",
    "6406531043325",
    "640653697621",
    "640653695829"
   ]
  },
  {
   "id": "linear-programming",
   "concept": [
    "linear-programming"
   ],
   "tone": 3,
   "title": "Corners",
   "spot": [
    "Maximise with inequalities",
    "Limited resources in words"
   ],
   "formula": "\\max \\htmlClass{nh-i1}{c^\\top x},\\ \\htmlClass{nh-i2}{Ax\\le b},\\ x\\ge 0",
   "parts": [
    [
     "$c^\\top x$",
     "The objective.",
     1
    ],
    [
     "$Ax\\le b$",
     "One row per resource.",
     2
    ]
   ],
   "tiny": {
    "ask": "Maximise x + y with x ≤ 2, y ≤ 3.",
    "answer": "5."
   },
   "trick": "Each resource gives one inequality: use per unit times units.",
   "trap": "Check the corner against every constraint.",
   "drill": [
    "6406531861957",
    "6406531852099",
    "6406531423219",
    "6406531404619",
    "6406531251992",
    "6406531231160"
   ]
  },
  {
   "id": "p-np-and-reductions",
   "concept": [
    "p-np-and-reductions"
   ],
   "tone": 4,
   "title": "Direction of a reduction",
   "spot": [
    "P, NP, NP-hard, NP-complete",
    "“X reduces to Y”"
   ],
   "formula": "\\htmlClass{nh-i1}{A}\\le_p \\htmlClass{nh-i2}{B}",
   "parts": [
    [
     "$A$",
     "Easy if B is easy.",
     1
    ],
    [
     "$B$",
     "Hard if A is hard.",
     2
    ]
   ],
   "tiny": {
    "ask": "A reduces to B and B is in P. Is A in P?",
    "answer": "Yes."
   },
   "trick": "Ease travels backwards along the arrow, hardness forwards.",
   "trap": "NP means checkable in polynomial time, not “non-polynomial”.",
   "drill": [
    "6406532125844",
    "6406531423212",
    "6406531404614",
    "6406531251991",
    "6406531231161",
    "6406531043326"
   ]
  }
 ]
};
})();
