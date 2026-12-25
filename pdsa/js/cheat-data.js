/* Authored cheat sheet cards, one entry per topic. Only js/cheat.js reads this file: PYQ cards, traces, Panic mode and the
   topic pages keep reading the topic files, so nothing here can change them.
   Topic: {lookup:[[question says, use this, card id]], cards:[card]}.
   Card: id, title, pyqs[] (past-question ids: they give the card its marks, and every PYQ of the topic sits on exactly one card),
   idea, spot[], rules[{tex}|{code}], keys[[symbol, meaning]], ex{given, steps[4], ans}, svg, table{cap, head[], rows[][]}, trick, trap.
   The tiny examples are our own inputs; tests/cheat_verify.py recomputes every one of them. */
(function () {
  var R = String.raw;
  var D = window.CHEATDATA = window.CHEATDATA || {};

  /* ---------- small inline graphs: nodes {name:[x,y]}, edges [from,to,label,class,bend] ---------- */
  var uid = 0;
  function graph(alt, h, nodes, edges, o) {
    o = o || {};
    var id = "cs-ah" + (++uid), r = 14, out = "";
    edges.forEach(function (e) {
      var a = nodes[e[0]], b = nodes[e[1]], dx = b[0] - a[0], dy = b[1] - a[1], len = Math.sqrt(dx * dx + dy * dy);
      var ux = dx / len, uy = dy / len, bend = e[4] || 0;
      var x1 = a[0] + ux * r, y1 = a[1] + uy * r, x2 = b[0] - ux * (r + (o.dir ? 1 : 0)), y2 = b[1] - uy * (r + (o.dir ? 1 : 0));
      var mx = (x1 + x2) / 2 - uy * bend, my = (y1 + y2) / 2 + ux * bend;
      out += '<path d="M' + f(x1) + " " + f(y1) + (bend ? "Q" + f(mx) + " " + f(my) + " " : "L") + f(x2) + " " + f(y2) + '" class="' + (e[3] || "s-line") + '"' + (o.dir ? ' marker-end="url(#' + id + ')"' : "") + "/>";
      if (e[2] !== "") out += '<text x="' + f((x1 + x2) / 2 - uy * bend / 2) + '" y="' + f((y1 + y2) / 2 + ux * bend / 2 + 4) + '" text-anchor="middle" class="s-w">' + e[2] + "</text>";
    });
    Object.keys(nodes).forEach(function (n) {
      var p = nodes[n], hot = o.hot && o.hot.indexOf(n) >= 0;
      out += '<circle cx="' + p[0] + '" cy="' + p[1] + '" r="' + r + '" class="' + (hot ? "s-hot" : "s-node") + '"/><text x="' + p[0] + '" y="' + (p[1] + 4) + '" text-anchor="middle" class="s-b">' + (o.names ? o.names[n] : n) + "</text>";
    });
    (o.notes || []).forEach(function (t) { out += '<text x="' + t[0] + '" y="' + t[1] + '" text-anchor="' + (t[4] || "middle") + '" class="' + (t[3] || "s-mut") + '">' + t[2] + "</text>"; });
    return '<svg viewBox="0 0 300 ' + h + '" role="img" aria-label="' + alt + '">' + (o.dir ? '<defs><marker id="' + id + '" viewBox="0 0 8 8" refX="7" refY="4" markerWidth="9" markerHeight="9" markerUnits="userSpaceOnUse" orient="auto"><path d="M0 0L8 4L0 8z" class="s-fill"/></marker></defs>' : "") + (o.under || "") + out + "</svg>";
  }
  function f(v) { return Math.round(v * 10) / 10; }

  var HOT = "s-tree", OFF = "s-skip", BAD = "s-bad";
  var MST_NODES = { A: [40, 40], B: [150, 40], C: [95, 108], D: [205, 108], E: [265, 40] };
  function mstEdges() {
    return [["A", "C", "1", HOT], ["C", "B", "2", HOT], ["D", "E", "3", HOT], ["A", "B", "4", OFF], ["B", "D", "5", HOT], ["C", "D", "8", OFF]];
  }

  /* ---------- other small figures ---------- */
  function wrapSvg(alt, h, body) { return '<svg viewBox="0 0 300 ' + h + '" role="img" aria-label="' + alt + '">' + body + "</svg>"; }
  function txt(x, y, s, cls, anchor) { return '<text x="' + x + '" y="' + y + '" text-anchor="' + (anchor || "middle") + '"' + (cls ? ' class="' + cls + '"' : "") + ">" + s + "</text>"; }
  function box(x, y, w, hot) { return '<rect x="' + x + '" y="' + y + '" width="' + w + '" height="26" rx="4" class="' + (hot ? "s-hot" : "s-node") + '"/>'; }
  /* rows of array cells: [label, values, hot index] */
  function cells(alt, rows, note) {
    var out = "";
    rows.forEach(function (r, i) {
      var y = 6 + i * 34, w = Math.min(54, 220 / r[1].length);
      out += txt(4, y + 17, r[0], "s-mut", "start");
      r[1].forEach(function (v, j) { out += box(66 + j * (w + 3), y, w, r[2] === j) + txt(66 + j * (w + 3) + w / 2, y + 17, v, "s-b"); });
    });
    if (note) out += txt(150, 18 + rows.length * 34, note, "s-mut");
    return wrapSvg(alt, 26 + rows.length * 34, out);
  }
  /* recursion tree as a table of levels: [calls, work] */
  function tree(alt, levels, note) {
    var out = txt(104, 12, "calls", "s-mut") + txt(262, 12, "level work", "s-mut");
    levels.forEach(function (l, i) {
      var y = 20 + i * 38;
      out += box(24, y, 160, i === levels.length - 1) + txt(104, y + 17, l[0], "s-b") + box(232, y, 60) + txt(262, y + 17, l[1], "s-b");
      if (i) out += '<path d="M104 ' + (y - 12) + "V" + y + '" class="s-line"/>';
    });
    return wrapSvg(alt, 40 + levels.length * 38, out + txt(150, 32 + levels.length * 38, note, "s-mut"));
  }
  function bars(alt, values, note) {
    var out = "";
    values.forEach(function (v, i) { out += '<rect x="40" y="' + (6 + i * 22) + '" width="' + v * 55 + '" height="16" rx="3" class="s-hot"/>' + txt(26, 19 + i * 22, v, "s-b"); });
    return wrapSvg(alt, 26 + values.length * 22, out + txt(150, 18 + values.length * 22, note, "s-mut"));
  }
  function points(alt) {
    function X(x) { return 20 + x * 24; }
    function Y(y) { return 112 - y * 18; }
    var out = '<rect x="' + X(0) + '" y="8" width="' + (X(10) - X(0)) + '" height="108" class="s-strip"/><path d="M' + X(5) + ' 8V116" class="s-cut"/>';
    out += '<path d="M' + X(4) + " " + Y(5) + "H" + X(6) + '" class="s-tree"/>' + txt(X(5), Y(5) - 7, "2", "s-w");
    [[1, 1], [4, 5], [6, 5], [10, 1]].forEach(function (p) { out += '<circle cx="' + X(p[0]) + '" cy="' + Y(p[1]) + '" r="4.5" class="s-dot"/>' + txt(X(p[0]), Y(p[1]) + 17, "(" + p[0] + "," + p[1] + ")"); });
    return wrapSvg(alt, 134, out + txt(150, 130, "shaded: the strip of half-width 5", "s-mut"));
  }

  /* intervals on one time axis: [start, finish, chosen] */
  function timeline(alt, items, at, names) {
    var max = Math.max.apply(null, items.map(function (i) { return i[1]; })), k = 260 / max, out = "";
    function X(t) { return f(20 + t * k); }
    items.forEach(function (i, n) {
      var y = 6 + n * 22;
      out += '<rect x="' + X(i[0]) + '" y="' + y + '" width="' + f((i[1] - i[0]) * k - 1) + '" height="17" rx="3" class="' + (i[2] ? "s-hot" : "s-node") + '"/>'
        + txt(f((X(i[0]) + X(i[1])) / 2), y + 13, names ? names[n] : i[0] + "–" + i[1]);
    });
    var base = 8 + items.length * 22;
    out += '<path d="M20 ' + base + 'H280" class="s-line"/>' + txt(20, base + 16, 0, "s-mut") + txt(280, base + 16, max, "s-mut");
    if (at) out += '<path d="M' + X(at) + " 2V" + base + '" class="s-cut"/>';
    return wrapSvg(alt, base + 22, out);
  }

  D.graphs = {
    lookup: [
      ["\"shortest distance from source\", \"order of visiting\"", "Dijkstra, one vertex per step", "g-dij"],
      ["\"negative weights\", \"add / multiply all weights\"", "Dijkstra may fail; adding a constant changes paths", "g-dij-neg"],
      ["\"detect a negative cycle\", \"$V-1$ iterations\"", "Bellman-Ford: one extra round", "g-bf"],
      ["\"all pairs\", \"$SP^k[i,j]$\", \"negative diagonal\"", "Floyd-Warshall", "g-fw"],
      ["\"equal edge weights\", \"replace weight $w$ by $w$ unit edges\"", "BFS", "g-choose"],
      ["\"match the algorithm\", \"most efficient\", \"min-heap complexity\"", "the shortest-path chooser table", "g-choose"],
      ["\"Prim from vertex a\", \"order vertices are marked\"", "Prim: grow one tree", "g-prim"],
      ["\"weight of the MST\", \"adjacency matrix\"", "Kruskal: sort, skip cycles", "g-kruskal"],
      ["\"partition into $X$ and $Y$\"", "cut property", "g-cut"],
      ["\"heaviest / lightest edge of a cycle\", \"always true\"", "cycle property", "g-cut"],
      ["\"$e_1&lt;e_2&lt;\\dots&lt;e_6$\", \"which set can be an MST\"", "two lightest are in; test the third for a triangle", "g-cut"],
      ["\"number of MSTs\", $\\alpha+\\beta$, \"only one MST\"", "count choices at each tied weight", "g-count"],
      ["\"value of $X$\", \"maximum possible MST weight\"", "MST weight as a function of $X$", "g-x"],
      ["\"Component array\", \"FindSet\", \"UnionSet\"", "follow parents to the root", "g-dsu"]
    ],
    cards: [
      {
        id: "g-dij", title: "Dijkstra: visiting order and distances",
        pyqs: ["6406531338308", "640653690085", "640653771111", "640653854170", "6406531021256", "6406531172982", "640653351968"],
        idea: "Water spreads from the source: the closest unfinished vertex is reached next, and its distance is then final.",
        spot: ["order in which vertices are visited", "shortest distances from A", "ties broken alphabetically"],
        rules: [
          { tex: R`\begin{gathered}d[v]\leftarrow\min\big(d[v], \\ d[u]+w(u,v)\big)\end{gathered}` },
          { tex: R`\begin{gathered}\text{array: }O(V^2) \\ \text{min-heap: }O((V+E)\log V)\end{gathered}` }
        ],
        keys: [["$d[v]$", "best distance from the source known so far (start: 0 for the source, $\\infty$ elsewhere)"], ["$u$", "unvisited vertex with the smallest $d$; it is visited now"], ["$w(u,v)$", "weight of edge $u\\to v$"], ["$V,E$", "number of vertices, edges"]],
        ex: {
          given: "Source A. Edges A→B 4, A→C 1, C→B 2, B→D 5, C→D 8.",
          steps: ["Visit A (0): B = 4, C = 1.", "Visit C (1): B = min(4, 1+2) = 3, D = 9.", "Visit B (3): D = min(9, 3+5) = 8.", "Visit D (8): nothing left to relax."],
          ans: "Order A, C, B, D. Distances A 0, B 3, C 1, D 8."
        },
        svg: graph("Directed graph. The shortest path tree is A to C to B to D", 140,
          { A: [30, 70], B: [150, 26], C: [150, 114], D: [270, 70] },
          [["A", "B", "4", OFF], ["A", "C", "1", HOT], ["C", "B", "2", HOT], ["B", "D", "5", HOT], ["C", "D", "8", OFF]],
          { dir: true, notes: [[30, 100, "0"], [182, 24, "3"], [182, 122, "1"], [270, 100, "8"]] }),
        table: { cap: "One row per visit: the d values after relaxing", head: ["Visit", "A", "B", "C", "D"], rows: [["A", "<b>0</b>", "4", "1", "∞"], ["C", "0", "3", "<b>1</b>", "9"], ["B", "0", "<b>3</b>", "1", "8"], ["D", "0", "3", "1", "<b>8</b>"]] },
        trick: "Write that table. The bold diagonal read downwards is the visiting order, and it never decreases.",
        trap: "\"All <i>other</i> vertices\" drops the source from the list. Compare total distance, not the weight of the next edge (that is Prim)."
      },
      {
        id: "g-dij-neg", title: "Dijkstra: true or false, and negative edges",
        pyqs: ["6406532035094", "6406532180374", "640653586780", "640653690086"],
        idea: "Dijkstra never reopens a visited vertex. A negative edge found later can arrive too late.",
        spot: ["which statements are true", "negative weights", "incremented by an equal amount", "multiplied by a positive integer"],
        rules: [
          { tex: R`\begin{gathered}\text{all weights}\times k,\ k>0: \\ \text{same shortest paths}\end{gathered}` },
          { tex: R`\begin{gathered}\text{all weights}+c:\ \text{paths can change} \\ \text{path cost}+c\cdot\#\text{edges}\end{gathered}` }
        ],
        keys: [["$k$", "positive multiplier applied to every edge"], ["$c$", "constant added to every edge"]],
        ex: {
          given: "Source A. Edges A→B 2, A→C 5, C→B −4, B→D 1.",
          steps: ["Visit A (0): B = 2, C = 5.", "Visit B (2): D = 3. B is now closed.", "Visit D (3): nothing to relax.", "Visit C (5): C→B gives 1, but B is closed."],
          ans: "Dijkstra says B 2, D 3. The truth is B 1, D 2."
        },
        svg: graph("The negative edge from C to B is found after B is closed", 140,
          { A: [30, 70], B: [150, 26], C: [150, 114], D: [270, 70] },
          [["A", "B", "2", HOT], ["A", "C", "5", HOT], ["C", "B", "−4", BAD], ["B", "D", "1", HOT]],
          { dir: true, notes: [[188, 20, "closed early", "s-t0", "start"]] }),
        table: { cap: "Add 2 to every edge: the winner changes", head: ["Path", "Weights 1, 1 vs 3", "+2 each", "×3 each"], rows: [["A→B→C", "<b>2</b>", "6", "<b>6</b>"], ["A→C", "3", "<b>5</b>", "9"]] },
        trick: "A negative edge does not guarantee a wrong answer. Run Dijkstra on the given graph, then compare with Bellman-Ford.",
        trap: "\"Shortest path\" is least total weight, not fewest vertices."
      },
      {
        id: "g-bf", title: "Bellman-Ford",
        pyqs: ["6406532035095", "6406531338318"],
        idea: "Relax every edge again and again. After round $i$, every shortest path of up to $i$ edges is correct.",
        spot: ["negative edge weights", "detect a negative-weight cycle", "V − 1 iterations", "disconnected graph"],
        rules: [
          { code: "repeat V-1 times:\n    for each edge (u,v,w):\n        d[v] = min(d[v], d[u] + w)\none more edge improves?\n    negative cycle" },
          { tex: R`\begin{gathered}\text{edge list: }O(VE) \\ \text{adjacency matrix: }O(V^3)\end{gathered}` }
        ],
        keys: [["$d[v]$", "best known distance from the source"], ["$V,E$", "number of vertices, edges"], ["$u,v,w$", "edge from $u$ to $v$ of weight $w$"]],
        ex: {
          given: "Source A, 4 vertices. Edges relaxed in this order: B→D 2, C→B −3, A→C 5, A→B 4.",
          steps: ["Round 1: C = 5, B = 4. D still ∞.", "Round 2: D = 6, then B = 5−3 = 2.", "Round 3: D = 2+2 = 4.", "Check round: nothing improves."],
          ans: "A 0, B 2, C 5, D 4. No negative cycle."
        },
        svg: graph("Directed graph with one negative edge from C to B", 140,
          { A: [30, 70], B: [150, 26], C: [150, 114], D: [270, 70] },
          [["A", "B", "4", OFF], ["A", "C", "5", HOT], ["C", "B", "−3", HOT], ["B", "D", "2", HOT]], { dir: true }),
        trick: "A negative cycle means distances never settle: round $V$ still lowers something.",
        trap: "A negative edge is not a negative cycle. Bellman-Ford is dynamic programming, not greedy. In an undirected graph one negative edge already is a negative cycle."
      },
      {
        id: "g-fw", title: "Floyd-Warshall",
        pyqs: ["6406532180376", "640653771112", "6406531172992"],
        idea: "Open the stopovers one at a time: may going through vertex $k$ make any $i\\to j$ trip cheaper?",
        spot: ["between every pair of vertices", "recurrence with SP", "negative value in the diagonal"],
        rules: [
          { tex: R`\begin{gathered}SP^k[i,j]=\min\big(SP^{k-1}[i,j], \\ SP^{k-1}[i,k]+SP^{k-1}[k,j]\big)\end{gathered}` },
          { tex: R`\text{time }O(V^3)\qquad \text{matrix }V\times V` }
        ],
        keys: [["$SP^k[i,j]$", "shortest $i\\to j$ distance using only vertices $1..k$ in between"], ["$SP^0$", "the weight matrix: 0 on the diagonal, $\\infty$ where no edge"], ["$V$", "number of vertices"]],
        ex: {
          given: "Edges 1→2 4, 1→3 11, 2→3 2, 3→1 3.",
          steps: ["k = 0: rows [0, 4, 11], [∞, 0, 2], [3, ∞, 0].", "k = 1: [3,2] = 3+4 = 7.", "k = 2: [1,3] = 4+2 = 6.", "k = 3: [2,1] = 2+3 = 5."],
          ans: "Final rows [0, 4, 6], [5, 0, 2], [3, 7, 0]."
        },
        svg: graph("Three vertices with one-way edges", 140,
          { 1: [50, 112], 2: [150, 26], 3: [250, 112] },
          [["1", "2", "4", HOT], ["1", "3", "11", OFF, 22], ["2", "3", "2", HOT], ["3", "1", "3", HOT, 22]], { dir: true }),
        trick: "While doing step $k$, row $k$ and column $k$ do not change. Copy them first.",
        trap: "$SP[i,i]&lt;0$ means a negative cycle. The time is $O(V^3)$, never $O(V^2)$. Negative edges are allowed, a DAG is not required."
      },
      {
        id: "g-choose", title: "Which shortest-path algorithm?",
        pyqs: ["640653586779", "640653854171", "6406531021255", "6406531021261", "640653351969"],
        idea: "Pick the cheapest tool the weights allow: no weights, then non-negative, then negative.",
        spot: ["most efficient", "equal edge weights", "match the following", "implemented using a min-heap"],
        rules: [
          { tex: R`\begin{gathered}\text{BFS from every vertex:} \\ O\big(V(V+E)\big)\end{gathered}` },
          { tex: R`\begin{gathered}\text{Dijkstra, Prim with min-heap:} \\ O((V+E)\log V)\end{gathered}` }
        ],
        keys: [["$V,E$", "number of vertices, edges (papers also write $n,m$)"]],
        ex: {
          given: "Find A→B. Edges A→B 5, A→C 1, C→B 1. Split each weight w into w edges of weight 1, then BFS.",
          steps: ["A→B becomes a chain of 5 unit edges.", "BFS level 1 reaches C and the first dummy.", "BFS level 2 reaches B through C.", "Work grows with the total weight, 5+1+1 = 7 edges."],
          ans: "Distance 2: correct, but slower than Dijkstra when weights are large."
        },
        svg: graph("A weight of 5 split into five unit edges, next to a two edge route through C", 130,
          { A: [24, 40], B: [276, 40], C: [150, 100] },
          [["A", "C", "1", HOT], ["C", "B", "1", HOT]],
          { dir: true, under: '<path d="M38 40H262" class="s-skip"/>' + [75, 125, 175, 225].map(function (x) { return '<circle cx="' + x + '" cy="40" r="4" class="s-fill"/>'; }).join(""), notes: [[150, 24, "weight 5 = five edges of weight 1"]] }),
        table: {
          cap: "Shortest-path family",
          head: ["Algorithm", "Finds", "Weights", "Time", "Style"],
          rows: [["BFS", "one source", "all equal", "$O(V+E)$", "level order"], ["Dijkstra", "one source", "non-negative", "$O((V+E)\\log V)$", "greedy"], ["Bellman-Ford", "one source", "negative allowed", "$O(VE)$", "DP"], ["Floyd-Warshall", "all pairs", "negative allowed", "$O(V^3)$", "DP"]]
        },
        trick: "Equal weights, all pairs: run BFS once from every vertex. It beats Floyd-Warshall on sparse graphs.",
        trap: "Unique edge weights do not make shortest paths unique ($1+4=2+3$). Negative cycles break all four."
      },
      {
        id: "g-kruskal", title: "MST weight: Kruskal by hand",
        pyqs: ["6406531338321", "6406532035097", "640653690087", "6406531021257"],
        idea: "Buy the cheapest cables first, and never one that closes a loop.",
        spot: ["weight of the minimum spanning tree", "cost of the MCST", "weighted adjacency matrix"],
        rules: [
          { tex: R`\begin{gathered}\text{sort edges by weight} \\ \text{take each unless it makes a cycle} \\ \text{stop at }V-1\text{ edges}\end{gathered}` },
          { tex: R`\text{time }O(E\log E)=O(E\log V)` }
        ],
        keys: [["$V,E$", "number of vertices, edges"], ["MST", "spanning tree of least total weight (MCST is the same thing)"]],
        ex: {
          given: "Edges AC 1, BC 2, DE 3, AB 4, BD 5, CD 8.",
          steps: ["Take AC 1, then BC 2.", "Take DE 3 (a separate piece for now).", "Skip AB 4: A and B are already joined.", "Take BD 5: that is 4 edges, stop."],
          ans: "MST weight 1+2+3+5 = 11."
        },
        svg: graph("Chosen edges AC, CB, DE and BD; the rest are skipped", 140, MST_NODES, mstEdges()),
        table: { cap: "Prim vs Kruskal", head: ["", "Prim", "Kruskal"], rows: [["Grows", "one tree", "a forest that merges"], ["Next edge", "cheapest leaving the tree", "cheapest anywhere with no cycle"], ["Needs", "start vertex", "all edges sorted, union-find"], ["Time", "$O((V+E)\\log V)$ heap", "$O(E\\log V)$"], ["Negative edges", "fine", "fine"]] },
        trick: "Matrix given? List only the upper triangle, sorted. A tree on $V$ vertices has exactly $V-1$ edges: count them.",
        trap: "A connected graph with distinct weights has one MST weight and one MST. With ties the weight is still one number."
      },
      {
        id: "g-prim", title: "Prim: order of marking",
        pyqs: ["640653771113", "6406531338309"],
        idea: "Start with one vertex and keep attaching the cheapest edge that leaves your tree.",
        spot: ["Prim's algorithm started with vertex a", "order vertices are marked visited", "statements about Prim"],
        rules: [
          { tex: R`\text{next}=\min\{\,w(u,v): u\in T,\ v\notin T\,\}` },
          { tex: R`\begin{gathered}\text{array: }O(V^2) \\ \text{min-heap: }O((V+E)\log V)\end{gathered}` }
        ],
        keys: [["$T$", "vertices already in the tree"], ["$w(u,v)$", "weight of the single edge, not a path length"], ["$V,E$", "number of vertices, edges"]],
        ex: {
          given: "Start at A. Edges AC 1, BC 2, DE 3, AB 4, BD 5, CD 8.",
          steps: ["Tree {A}: cheapest is AC 1.", "Tree {A,C}: cheapest is CB 2.", "Tree {A,C,B}: AB is inside; take BD 5.", "Tree {A,C,B,D}: take DE 3."],
          ans: "Order A, C, B, D, E. Weight 11, as Kruskal."
        },
        svg: graph("Same graph. Prim marks A, C, B, D, E", 156, MST_NODES, mstEdges(),
          { notes: [[40, 18, "1st"], [150, 18, "3rd"], [95, 140, "2nd"], [205, 140, "4th"], [265, 18, "5th"]] }),
        trick: "DE 3 is cheaper than BD 5 but has to wait until D is in the tree. Order questions test exactly this.",
        trap: "Prim does not sort all edges first. With ties, the start vertex can change which MST you get, never its weight."
      },
      {
        id: "g-cut", title: "Cut and cycle rules",
        pyqs: ["6406532180375", "640653586782", "640653690088", "640653854173", "640653351971", "6406531021258", "6406532035096"],
        idea: "Cheapest bridge across any split is kept. Costliest edge of any loop is thrown away.",
        spot: ["partitioned into X and Y", "lightest / heaviest edge of a cycle", "which is always true", "e₁ < e₂ < … < e₆"],
        rules: [
          { tex: R`\begin{gathered}\text{distinct weights:} \\ \text{lightest edge across a cut}\in\text{MST}\end{gathered}` },
          { tex: R`\begin{gathered}\text{heaviest edge on a cycle}\notin\text{MST}\end{gathered}` }
        ],
        keys: [["cut", "split of the vertices into two non-empty sides $X$ and $Y$"], ["$e_1&lt;\\dots&lt;e_6$", "the six edges of $K_4$ ranked by weight"], ["with ties", "the lightest crossing edge is in <i>some</i> MST, not necessarily all"]],
        ex: {
          given: "K₄ (4 vertices, all 6 edges), weights e₁ < … < e₆. Which 3 edges can be the MST?",
          steps: ["e₁ and e₂ can never close a cycle: both in.", "If e₃ closes no triangle: take e₃.", "If e₁, e₂, e₃ form a triangle: skip e₃.", "Then e₄ must reach the fourth vertex."],
          ans: "{e₁, e₂, e₃} or {e₁, e₂, e₄}."
        },
        svg: graph("A cut with three crossing edges; the lightest, weight 2, is taken", 150,
          { s: [70, 40], p: [70, 112], t: [230, 40], q: [230, 112] },
          [["s", "t", "2", HOT], ["s", "q", "7", OFF], ["p", "q", "5", OFF], ["s", "p", "9", OFF], ["t", "q", "1", OFF]],
          { under: '<path d="M150 8V142" class="s-cut"/>', notes: [[30, 20, "X"], [270, 20, "Y"]] }),
        table: { cap: "Distinct weights, any graph", head: ["Claim about edge e", "Verdict"], rows: [["lightest edge of the graph is in the MST", "<b>always</b>"], ["heaviest on some cycle is excluded", "<b>always</b>"], ["heaviest edge of the graph is excluded", "false: it may be a bridge"], ["lightest on some cycle is included", "false"], ["lightest crossing edge is on every s–t path", "false"]] },
        trick: "Lightest weight $w$ but $e$ left out of tree $T$? Add $e$ to $T$: every edge on that cycle also weighs $w$.",
        trap: "A rule about the MST says nothing about paths: the cut edge belongs to the tree, not to every path between its ends."
      },
      {
        id: "g-count", title: "Count the MSTs",
        pyqs: ["640653771114", "6406532180377", "640653586781", "640653351970"],
        idea: "Only ties give choices. Run Kruskal one weight at a time and count the ways at each weight.",
        spot: ["number of distinct MSTs", "α + β", "only one unique MST", "maximize the number of MCSTs"],
        rules: [
          { tex: R`\begin{gathered}\#\text{MSTs}=\prod(\text{ways at each weight})\end{gathered}` },
          { tex: R`\begin{gathered}\text{one heaviest edge on every cycle} \\ \Rightarrow\text{unique MST}\end{gathered}` }
        ],
        keys: [["$\\alpha$", "number of different MSTs"], ["$\\beta$", "weight of one MST"], ["weight level", "all edges sharing one weight"]],
        ex: {
          given: "Square AB 1, BC 3, CD 3, DA 3. Extra vertex E with EA 5, EC 5.",
          steps: ["Weight 1: AB, 1 way.", "Weight 3: keep any 2 of the three 3s, 3 ways.", "Weight 5: join E by EA or EC, 2 ways.", "Multiply: 1 × 3 × 2. Weight 1+3+3+5."],
          ans: "α = 6, β = 12, so α + β = 18."
        },
        svg: graph("A square with three tied edges of weight 3 and a vertex E joined by two edges of weight 5", 160,
          { A: [60, 36], B: [170, 36], C: [170, 128], D: [60, 128], E: [270, 82] },
          [["A", "B", "1", HOT], ["B", "C", "3", "s-tie"], ["C", "D", "3", "s-tie"], ["D", "A", "3", "s-tie"], ["E", "C", "5", OFF], ["A", "E", "5", OFF, -92]]),
        trick: "A cycle of $m$ tied heaviest edges drops exactly one of them: $m$ ways.",
        trap: "Equal weights alone do not mean several MSTs. A tie matters only when the tied edges can replace each other."
      },
      {
        id: "g-x", title: "Unknown weight X and extreme MST weight",
        pyqs: ["6406531172997", "6406531172998", "640653854172"],
        idea: "Raise $X$ from small to large: the edge is used until a rival becomes cheaper.",
        spot: ["smallest X so the edge is in no MST", "X that makes the MST cost 10", "maximum possible weight of the MST"],
        rules: [
          { tex: R`\text{MST weight}=\text{fixed part}+\min(X,\;r)` },
          { tex: R`\text{integer }X\text{ in no MST: }X\ge r+1` }
        ],
        keys: [["$X$", "unknown edge weight"], ["$r$", "heaviest edge the MST would use instead of the $X$ edge on its cycle"], ["fixed part", "MST edges that do not depend on $X$"]],
        ex: {
          given: "Triangle AB 2, BC 3, AC $=X$ (a positive integer).",
          steps: ["AB is always taken (weight 2 + one more).", "The second edge is $\\min(X,3)$, so $r=3$.", "Weight is 4 only if $2+\\min(X,3)=4$.", "At $X=3$ two MSTs; for $X&gt;3$ AC is never used."],
          ans: "Weight 4 needs $X=2$. Smallest $X$ excluding AC everywhere: 4."
        },
        svg: graph("Triangle with one unknown weight X on edge AC", 140,
          { A: [60, 112], B: [150, 28], C: [240, 112] },
          [["A", "B", "2", HOT], ["B", "C", "3", "s-tie"], ["A", "C", "X", "s-tie"]]),
        trick: "Maximum MST on $K_5$ with weights 1 to 10: trap the cheap weights inside 4 vertices (they use 1, 2, 4 = 7). The fifth vertex then costs at least 7: total 14.",
        trap: "At $X=r$ the edge is still in <i>some</i> MST. \"Excluded from every MST\" needs $X$ strictly bigger."
      },
      {
        id: "g-dsu", title: "Union-Find: trace FindSet",
        pyqs: ["6406531021260"],
        idea: "Each vertex points to a parent; the one pointing to itself names the whole group.",
        spot: ["Component array", "FindSet(7)", "modified UnionSet pseudocode"],
        rules: [
          { code: "FindSet(u):\n  if Component[u] == u: return u\n  return FindSet(Component[u])\nUnionSet(u, v):\n  x = FindSet(u); y = FindSet(v)\n  if x != y: Component[y] = x" },
          { tex: R`\begin{gathered}\text{FindSet, no balancing:} \\ O(n)\text{ worst case}\end{gathered}` }
        ],
        keys: [["Component[u]", "parent of vertex $u$"], ["root", "a vertex with Component[u] == u"], ["$n$", "number of vertices"]],
        ex: {
          given: "Component = [0, 1, 2, 3, 4]. Do Union(0,1), Union(2,3), Union(3,1), then FindSet(1).",
          steps: ["Union(0,1): Component[1] = 0.", "Union(2,3): Component[3] = 2.", "Union(3,1): roots 2 and 0, so Component[0] = 2.", "FindSet(1): 1 → 0 → 2, and 2 is its own parent."],
          ans: "Array [2, 0, 2, 2, 4]. FindSet(1) = 2."
        },
        svg: graph("Parent pointers: 1 to 0 to 2, 3 to 2, and 4 alone", 140,
          { 2: [130, 26], 0: [80, 70], 3: [180, 70], 1: [80, 118], 4: [260, 26] },
          [["1", "0", "", HOT], ["0", "2", "", HOT], ["3", "2", "", OFF]], { dir: true, hot: ["2", "4"], notes: [[260, 56, "alone"]] }),
        trick: "Draw the arrows $u\\to$ Component[u] once, then every FindSet is just walking up.",
        trap: "Union changes the parent of the <b>root</b> $y$, not of $v$ itself. Read which root is attached to which."
      }
    ]
  };

  /* ---------- divide and conquer ---------- */
  D["divide-conquer"] = {
    lookup: [
      [R`"match the recurrence with complexity", $T(n)=aT(n/b)+O(n^d)$`, R`master theorem: compare $a$ with $b^d$`, "d-master"],
      [R`"$T(n-1)+\dots$"`, "add the work of all levels", "d-sub"],
      [R`"divide into … sub-problems", "recurrence for this code"`, "count calls, size, outside work", "d-write"],
      [R`"total number of inversions in $L$"`, "count smaller elements to the right", "d-inv"],
      [R`"minimum length", "maximum inversions", "significant inversion"`, R`$\binom n2$ bound, or check $L[i]&gt;2L[j]$`, "d-invx"],
      [R`"function mystery", "partition", "first element as pivot"`, "Quick Select", "d-qs"],
      [R`"$k$th smallest / largest", "which statements are correct", "Fast Select"`, "selection running times", "d-fast"],
      [R`"function MoM", "what median value is returned"`, "trace block medians", "d-mom"],
      [R`"closest pair of points"`, "split, recurse, check the strip", "d-cp"]
    ],
    cards: [
      {
        id: "d-master", title: "Master theorem",
        pyqs: ["640653586794", "640653690100", "640653771126", "640653854185", "6406531172989", "6406532180389"],
        idea: "A contest between the number of subproblems and the work done outside them. The bigger side sets the cost.",
        spot: ["choose the correct complexity", "five subproblems of size n/2", "which have complexity n log n"],
        rules: [
          { tex: R`T(n)=a\,T(n/b)+O(n^d),\ \ T(1)=1` },
          { tex: R`\begin{aligned}a<b^d&\Rightarrow O(n^d)\\ a=b^d&\Rightarrow O(n^d\log n)\\ a>b^d&\Rightarrow O(n^{\log_b a})\end{aligned}` }
        ],
        keys: [["$n$", "input size"], ["$a$", "number of recursive calls"], ["$b$", "each call gets size $n/b$"], ["$d$", "power of the work done outside the calls"]],
        ex: {
          given: R`Solve $T(n)=4T(n/2)+O(n)$.`,
          steps: [R`Read $a=4$, $b=2$, $d=1$.`, R`Compare $a=4$ with $b^d=2$.`, R`$4>2$: the leaves win.`, R`Cost $n^{\log_2 4}=n^2$.`],
          ans: R`$O(n^2)$.`
        },
        svg: tree("Recursion tree for four calls of half size: level work n, 2n, 4n", [["1 call of n", "n"], ["4 calls of n/2", "2n"], ["16 calls of n/4", "4n"]], "work doubles downward"),
        table: { cap: "Shapes the papers use", head: ["Recurrence", "$a$ vs $b^d$", "Answer"], rows: [
          ["$2T(n/2)+O(n)$", "$2=2$", R`$O(n\log n)$`], ["$3T(n/3)+O(n)$", "$3=3$", R`$O(n\log n)$`], ["$8T(n/8)+O(n)$", "$8=8$", R`$O(n\log n)$`],
          ["$4T(n/2)+O(n)$", "$4>2$", "$O(n^2)$"], ["$9T(n/3)+O(n)$", "$9>3$", "$O(n^2)$"], ["$5T(n/2)+O(n)$", "$5>2$", R`$O(n^{\log_2 5})$`],
          ["$2T(n/4)+O(n^2)$", "$2<16$", "$O(n^2)$"], ["$3T(n/3)+O(n^2)$", "$3<9$", "$O(n^2)$"], ["$2T(n/8)+O(n)$", "$2<8$", "$O(n)$"], ["$T(n/2)+O(1)$", "$1=1$", R`$O(\log n)$`]] },
        trick: R`Equal split with linear work ($a=b$, $d=1$) is always $n\log n$.`,
        trap: R`$+O(n)$ does not mean $n\log n$. Compare with $b^d$, not with $b$, when $d\ne 1$.`
      },
      {
        id: "d-sub", title: "Recurrences that subtract 1",
        pyqs: ["6406531338316", "640653351980", "6406531021268"],
        idea: "The problem shrinks one step at a time, so just add up what every step costs.",
        spot: ["match the recurrence relation", "T(n−1)", "base case T(1) = 1"],
        rules: [
          { tex: R`T(n)=T(n-1)+f(n)=T(1)+\sum_{i=2}^{n}f(i)` }
        ],
        keys: [["$f(n)$", "work done at size $n$ outside the call"], ["$n$", "input size, also the number of levels"]],
        ex: {
          given: R`$T(n)=T(n-1)+n$ with $T(1)=1$. Find $T(4)$.`,
          steps: [R`$T(2)=1+2=3$.`, R`$T(3)=3+3=6$.`, R`$T(4)=6+4=10$.`, R`Pattern: $T(n)=n(n+1)/2$.`],
          ans: R`$T(4)=10$, so $O(n^2)$.`
        },
        svg: bars("Work per level falls by one each level: 4, 3, 2, 1", [4, 3, 2, 1], "levels: n, n−1, …, 1"),
        table: { cap: "Match-the-following set", head: ["Recurrence", "Answer"], rows: [["$T(n-1)+O(1)$", "$O(n)$"], ["$T(n-1)+O(n)$", "$O(n^2)$"], ["$T(n/2)+O(1)$", R`$O(\log n)$`], ["$T(n/2)+O(n)$", "$O(n)$"], ["$2T(n/2)+O(1)$", "$O(n)$"], ["$2T(n/2)+O(n)$", R`$O(n\log n)$`]] },
        trick: "Match the rows you are sure of first. Two rows usually leave only one option.",
        trap: "The master theorem does not apply to $T(n-1)$: there is no $b$."
      },
      {
        id: "d-write", title: "Words or code to a recurrence",
        pyqs: ["6406532035109", "640653586792", "640653690099", "6406531172990"],
        idea: "Count the recursive calls, the size each gets, and the work left outside them.",
        spot: ["divide the problem into 6 sub-problems", "correct recurrence for find_min", "maximum subarray sum"],
        rules: [
          { tex: R`\begin{gathered}T(n)=\text{calls}\cdot T(\text{size of each}) \\ +\ \text{outside work}\end{gathered}` }
        ],
        keys: [["calls", "recursive calls actually made on one run"], ["outside work", "splitting, loops and combining in this call"]],
        ex: {
          given: "A function splits a list into halves, calls itself on both, then returns the larger of the two results.",
          steps: ["Calls: 2.", "Size of each: $n/2$.", "Outside work: one comparison, $O(1)$.", R`$T(n)=2T(n/2)+1$, and $a=2>b^0=1$.`],
          ans: R`$T(n)=2T(n/2)+1$, which is $O(n)$.`
        },
        svg: tree("Two calls of half size at each level", [["1 call of n", "1"], ["2 calls of n/2", "2"], ["4 calls of n/4", "4"]], "constant work per call"),
        table: { cap: "Code shapes", head: ["Code does", "Recurrence", "Cost"], rows: [["both halves, compare", "$2T(n/2)+1$", "$O(n)$"], ["both halves, scan across", "$2T(n/2)+n$", R`$O(n\log n)$`], ["one half only", "$T(n/2)+1$", R`$O(\log n)$`], ["one element less", "$T(n-1)+1$", "$O(n)$"]] },
        trick: "Maximum subarray: a crossing scan is a loop over both halves, so the outside work is $n$.",
        trap: "A constant like $2n+12$ is just $O(n)$. Splitting into halves does not make finding a minimum faster than $O(n)$."
      },
      {
        id: "d-inv", title: "Count inversions",
        pyqs: ["6406531338323", "640653351979", "640653690097", "640653771123", "640653854183", "6406531172995"],
        idea: "An inversion is a pair standing in the wrong order: bigger first, smaller later.",
        spot: ["total number of inversions in L", "inversion pairs for the list"],
        rules: [
          { tex: R`\#\{(i,j): i<j,\ L[i]>L[j]\}` },
          { tex: R`\text{merge sort counting: }O(n\log n)` }
        ],
        keys: [["$L$", "the list"], ["$i,j$", "positions, $i$ before $j$"], ["$n$", "length of the list"]],
        ex: {
          given: "$L=[4,1,3,2]$, counted while merge sorting.",
          steps: ["Left [4,1] sorts to [1,4]: 1 inversion.", "Right [3,2] sorts to [2,3]: 1 inversion.", "Merge: 2 jumps past 4, add 1.", "3 jumps past 4, add 1. Cross total 2."],
          ans: "Total 1 + 1 + 2 = 4 inversions."
        },
        svg: cells("Merging 1,4 with 2,3: each right item taken early adds the left items still waiting", [["left", ["1", "4"]], ["right", ["2", "3"]], ["merged", ["1", "2", "3", "4"]]], "each right item taken before 4 adds 1"),
        trick: "By hand: for each element, count the smaller ones to its right, then add. A rising-then-falling list is quick this way.",
        trap: "Equal values are not an inversion. Merge sort adds the number of items <b>left</b> in the left half, not just 1."
      },
      {
        id: "d-invx", title: "Maximum, minimum length, significant inversions",
        pyqs: ["6406532180387", "640653586791", "6406531021267", "6406532035106"],
        idea: "A fully reversed list makes every pair wrong, and no list can do more.",
        spot: ["maximum number of inversion pairs", "exactly 21 inversions, minimum n", "L[i] > 2 × L[j]"],
        rules: [
          { tex: R`\max=\binom n2=\frac{n(n-1)}{2}` },
          { tex: R`\text{exactly }k:\ \text{smallest }n\text{ with }\tbinom n2\ge k` }
        ],
        keys: [["$n$", "list length"], ["$k$", "required number of inversions"], ["significant", "$i\\lt j$ with $L[i]>2L[j]$"]],
        ex: {
          given: "Significant inversions of $L=[8,3,5,1]$.",
          steps: [R`From 8: beats $2\cdot3$ and $2\cdot1$, not $2\cdot5$.`, R`From 3: $3>2\cdot1$.`, R`From 5: $5>2\cdot1$.`, "Add: 2 + 1 + 1."],
          ans: "4 significant inversions (plain inversions: 5)."
        },
        table: { cap: "Largest possible count", head: ["$n$", "4", "5", "6", "7", "17"], rows: [[R`$\binom n2$`, "6", "10", "15", "21", "136"]] },
        svg: cells("A reversed list of four items", [["worst", ["4", "3", "2", "1"]]], "3 + 2 + 1 = 6 inversions"),
        trick: R`Every count from 0 to $\binom n2$ is reachable, so only the upper limit matters.`,
        trap: "Significant means strictly more than double: 6 and 3 is not significant."
      },
      {
        id: "d-qs", title: "Quick Select: read the code",
        pyqs: ["640653351982", "640653351983"],
        idea: "Place one pivot where it belongs, then search only the side that holds rank $k$.",
        spot: ["partition treats the first element as pivot", "what does mystery return", "worst-case time of the code"],
        rules: [
          { code: "pos = partition(L, lower, upper)\nr = pos - lower  # left of pivot\nif r == k-1: return L[pos]\nif r > k-1: go left, same k\nelse: go right, k-r-1" },
          { tex: R`\begin{gathered}\text{average }O(n) \\ \text{worst }T(n-1)+n=O(n^2)\end{gathered}` }
        ],
        keys: [["$k$", "wanted rank, 1 = smallest"], ["pos", "final index of the pivot"], ["$r$", "number of items left of the pivot in this range"]],
        ex: {
          given: "$L=[5,2,8,1,9]$, $k=4$, first element is the pivot.",
          steps: ["Pivot 5 lands at index 2.", "$r=2\\lt k-1=3$: go right.", "New $k=4-2-1=1$ on [8, 9].", "Pivot 8 has $r=0=k-1$: stop."],
          ans: "Returns 8, the 4th smallest."
        },
        svg: cells("After partitioning around 5 only the right side is searched", [["after", ["2", "1", "5", "8", "9"], 2]], "pivot 5 at index 2: search the right side"),
        trick: "A function that keeps one side by comparing pos with k returns the $k$th smallest.",
        trap: "First-element pivot on a sorted list is the $O(n^2)$ worst case."
      },
      {
        id: "d-fast", title: "Selection running times: true or false",
        pyqs: ["6406531021270", "6406531172988", "640653586793", "640653690098", "640653771125", "6406532035108", "640653854184", "6406532180388"],
        idea: "A bad pivot removes one item per pass. Median of Medians guarantees a pivot that removes a fixed fraction.",
        spot: ["choose the correct statements", "Fast Select", "recurrence when MoM picks the pivot", "improve the worst case to O(n)"],
        rules: [
          { tex: R`\begin{gathered}\text{Fast Select}=\text{Quick Select} \\ +\ \text{MoM pivot}=O(n)\end{gathered}` },
          { tex: R`T(n)\le T(n/5)+T(7n/10)+O(n)=O(n)` }
        ],
        keys: [["$n$", "number of items"], ["$k$", "wanted rank"], ["MoM", "Median of Medians (itself $O(n)$)"], ["$T(n/5)$", "finding the median of the block medians"], ["$T(7n/10)$", "searching the larger side"]],
        ex: {
          given: "Plain Quick Select, first pivot, sorted list of 5, looking for the largest.",
          steps: ["Pivot is smallest: 4 comparisons.", "4 items remain: 3 comparisons.", "3 items remain: 2 comparisons.", "2 items remain: 1 comparison."],
          ans: "4+3+2+1 = 10 comparisons: the $O(n^2)$ pattern."
        },
        table: { cap: "Finding the k-th item", head: ["Method", "Worst case"], rows: [["sort, then index", R`$O(n\log n)$`], ["heap of size $k$", R`$O(n\log k)$`], ["Quick Select", "$O(n^2)$, average $O(n)$"], ["Fast Select (MoM pivot)", "$O(n)$"], ["median by MoM", "$O(n)$"]] },
        svg: cells("A good pivot leaves at most seventy percent of the items", [["kept", ["≤ 30%", "pivot", "≤ 70%"], 1]], "MoM pivot: both sides are bounded"),
        trick: R`If the options offer $T(n/2)+O(n)$ for "the median is the pivot", take it. Both forms give $O(n)$.`,
        trap: "Random or sampled pivots do not improve the <b>worst</b> case. A heap of size $k$ is not $O(k)$."
      },
      {
        id: "d-mom", title: "Median of Medians: trace the code",
        pyqs: ["6406531338317", "6406532035107"],
        idea: "Take the middle of each block of 5, then the middle of those middles.",
        spot: ["what median value will be returned", "def MoM(L)", "blocks of 5"],
        rules: [
          { code: "while more than 5 items are left:\n    for each block of 5:\n        sort it, keep its middle\n    L = the middles kept\nsort L; return its middle" }
        ],
        keys: [["block", "5 neighbouring items in the given order"], ["$L$", "the list; each round it becomes the block middles"]],
        ex: {
          given: "[9,2,7,4,6, 15,11,13,12,14, 3,8,1,10,5], returning index len // 2.",
          steps: ["Block 1 sorted [2,4,6,7,9]: 6.", "Block 2 sorted [11..15]: 13.", "Block 3 sorted [1,3,5,8,10]: 5.", "[6,13,5] is 5 items or fewer: sorted [5,6,13], middle 6."],
          ans: "MoM returns 6, while the true median is 8."
        },
        svg: cells("Block middles 6, 13 and 5 give 6", [["middles", ["6", "13", "5"]], ["sorted", ["5", "6", "13"], 1]], "answer = middle of the middles"),
        trick: "Do not sort the whole list. Sort each block only.",
        trap: "Read the return line: <code>L[2]</code> and <code>L[len(L)//2]</code> differ on a short list. MoM is a pivot, not the exact median."
      },
      {
        id: "d-cp", title: "Closest pair of points",
        pyqs: ["640653771124", "6406531021269", "6406532180386", "6406531338320"],
        idea: "Solve each half, then look only at the narrow strip where a closer cross pair could hide.",
        spot: ["after solving both halves, what step is required", "why brute force for at most 3 points", "statements about closest pair"],
        rules: [
          { tex: R`\delta=\min(\delta_L,\delta_R)` },
          { tex: R`T(n)=2T(n/2)+O(n)=O(n\log n)` }
        ],
        keys: [["$n$", "number of points"], [R`$\delta_L,\delta_R$`, "closest distance inside the left and right half"], ["strip", R`points within $\delta$ of the dividing line`]],
        ex: {
          given: "Points (1,1), (4,5), (6,5), (10,1), split at $x=5$.",
          steps: [R`Left pair: $\delta_L=5$.`, R`Right pair: $\delta_R=\sqrt{32}\approx5.66$.`, R`$\delta=5$, strip is $0\lt x<10$.`, "Cross pair (4,5), (6,5) is 2 apart."],
          ans: "Closest distance 2, found across the line."
        },
        svg: points("Two points on each side of a dividing line; the closest pair crosses it"),
        trick: "In the strip, sorted by $y$, each point needs only a constant number of neighbours.",
        trap: "The combine step does <b>not</b> compare every left point with every right point. Brute force on tiny cases is about overhead, not a better order."
      }
    ]
  };

  /* ---------- trees: BST and AVL ---------- */
  function binary(alt, h, nodes, links, o) { return graph(alt, h, nodes, links.map(function (l) { return l.split(">").concat("", "s-line"); }), o); }
  D.trees = {
    lookup: [
      [R`"maximum / minimum number of nodes", "height", "leaves"`, "counting formulas", "t-count"],
      [R`"can / cannot be a root-to-leaf path", "probe sequence"`, "shrinking allowed window", "t-path"],
      [R`"keys are inserted in the given order", "comparisons", "$k$th smallest"`, "build the BST, read it in order", "t-bst"],
      [R`"which implementation prints", "traversal order"`, "where the print sits", "t-trav"],
      [R`"AVL tree of height 9", "maximum height with $n$ nodes"`, R`minimum-node table $N(h)$`, "t-avln"],
      [R`"slope", "balance factor", "which nodes are unbalanced"`, "compare subtree heights bottom up", "t-slope"],
      [R`"resultant AVL tree after inserting"`, "LL, RR, LR, RL rotations", "t-rot"]
    ],
    cards: [
      {
        id: "t-count", title: "Count nodes, leaves and height",
        pyqs: ["6406531338310", "6406531172983", "6406531338322", "6406532180378", "640653771116", "6406532035100", "640653586786"],
        idea: "A tree of height $h$ is fullest when every level doubles, and thinnest when it is a single chain.",
        spot: ["maximum number of nodes of height 5", "strictly binary tree with 4 leaves", "maximum leaves with 21 nodes"],
        rules: [
          { tex: R`h\le N\le 2^h-1` },
          { tex: R`\begin{gathered}\text{strict tree: }N=2L-1 \\ \max L=\lceil N/2\rceil\end{gathered}` },
          { tex: R`h_{\min}=\lceil\log_2(N+1)\rceil` }
        ],
        keys: [["$h$", "height counted in <b>nodes</b> on the longest path; empty tree 0"], ["$N$", "number of nodes"], ["$L$", "number of leaves"], ["strict", "every node has 0 or 2 children"]],
        ex: {
          given: "A binary tree has 9 nodes.",
          steps: [R`Maximum leaves: $\lceil 9/2\rceil=5$.`, R`That tree is strict: $2\cdot5-1=9$.`, R`Smallest height: $\lceil\log_2 10\rceil=4$.`, "Largest height: a chain of 9."],
          ans: "Leaves at most 5; height between 4 and 9."
        },
        svg: binary("A full binary tree of height 3 with 7 nodes", 120, { a: [150, 20], b: [80, 62], c: [220, 62], d: [45, 104], e: [115, 104], f: [185, 104], g: [255, 104] }, ["a>b", "a>c", "b>d", "b>e", "c>f", "c>g"]),
        table: { cap: "Height h", head: ["$h$", "3", "5", "8", "9"], rows: [[R`max $2^h-1$`, "7", "31", "255", "511"], ["min nodes", "3", "5", "8", "9"]] },
        trick: "Height 8 BST: from 8 (a chain) to 255 (full).",
        trap: "These papers count height in nodes, not edges. With 4 leaves a strict tree has 7 nodes, not 9."
      },
      {
        id: "t-path", title: "Is this search path possible?",
        pyqs: ["640653351976", "640653854177", "640653690091"],
        idea: "Every step of a search shrinks the range the next key may come from.",
        spot: ["cannot be a possible sequence", "probe sequence", "path from root to leaf"],
        rules: [
          { tex: R`\text{go right at }x\Rightarrow\text{low}=x` },
          { tex: R`\text{go left at }x\Rightarrow\text{high}=x` }
        ],
        keys: [["low, high", R`every later key must lie strictly between them (start $-\infty,\infty$)`], ["$x$", "the key just visited"]],
        ex: {
          given: "Path 40, 80, 50, 70, 45.",
          steps: ["40 then 80, right: low = 40.", "80 then 50, left: high = 80.", "50 then 70, right: low = 50.", "70 then 45, left: 45 must lie in (50, 70)."],
          ans: "Impossible: 45 breaks the window."
        },
        svg: cells("The path with the failing last key highlighted", [["path", ["40", "80", "50", "70", "45"], 4]], "45 is below the low bound 50"),
        trick: "Write low and high under each key. Reject at the first key outside.",
        trap: "Checking each key only against its parent misses a break with an older ancestor."
      },
      {
        id: "t-bst", title: "Build and search a BST",
        pyqs: ["6406532180381", "640653771117", "640653854178", "640653351975", "6406531021262", "640653586785", "6406531338319"],
        idea: "Smaller goes left, larger goes right, and each new key becomes a leaf.",
        spot: ["inserted in the following order", "how many comparisons", "elements at maximum depth", "6th smallest"],
        rules: [
          { tex: R`\text{left subtree}<\text{node}<\text{right subtree}` },
          { tex: R`\text{search}=O(h):\ \log n\text{ balanced},\ n\text{ chain}` }
        ],
        keys: [["$h$", "height in nodes"], ["$n$", "number of keys"], ["comparisons", "nodes visited, including the match"]],
        ex: {
          given: "Insert 40, 20, 60, 10, 30 into an empty BST.",
          steps: ["40 is the root.", "20 goes left, 60 goes right.", "10 goes left of 20.", "30 goes right of 20."],
          ans: "Height 3. Searching 30 takes 3 comparisons."
        },
        svg: binary("BST with root 40, children 20 and 60, and 10 and 30 under 20", 120, { 40: [150, 20], 20: [90, 62], 60: [210, 62], 10: [55, 104], 30: [125, 104] }, ["40>20", "40>60", "20>10", "20>30"]),
        table: { cap: "BST with n keys", head: ["Operation", "Balanced", "Worst"], rows: [["search, insert", R`$O(\log n)$`, "$O(n)$"], ["minimum, maximum", R`$O(\log n)$`, "$O(n)$"], ["in-order listing", "$O(n)$", "$O(n)$"]] },
        trick: R`The $k$th smallest is the $k$th node in in-order (left, node, right).`,
        trap: "The maximum has no right child, but it need not be a leaf."
      },
      {
        id: "t-trav", title: "Traversals from code",
        pyqs: ["6406532035101", "640653690092", "640653771118", "6406531172984", "640653351974"],
        idea: "All traversals walk the same route. Only the moment of printing changes.",
        spot: ["which implementation prints in descending order", "which traversal visits in this order", "what will be printed"],
        rules: [
          { code: "pre :  print, left,  right\nin  :  left,  print, right\npost:  left,  right, print" },
          { tex: R`\text{right, print, left}=\text{descending in a BST}` }
        ],
        keys: [["left, right", "recursive call on that child"], ["print", "output this node's value"]],
        ex: {
          given: "Root 4 with children 2 and 5; 2 has children 1 and 3.",
          steps: ["Pre-order: 4 2 1 3 5.", "In-order: 1 2 3 4 5.", "Post-order: 1 3 2 5 4.", "Right, left, print: 5 3 1 2 4."],
          ans: "Only in-order comes out sorted."
        },
        svg: binary("Tree with root 4, children 2 and 5, and 1 and 3 under 2", 120, { 4: [150, 20], 2: [90, 62], 5: [210, 62], 1: [55, 104], 3: [125, 104] }, ["4>2", "4>5", "2>1", "2>3"]),
        trick: "A sequence that starts with the root is pre-order; one that ends with it is post-order.",
        trap: "Read which child is called first: the papers often swap left and right."
      },
      {
        id: "t-avln", title: "AVL: node bounds and height",
        pyqs: ["6406531172985", "6406532035102", "640653690093", "6406531021263", "6406532180382"],
        idea: "The thinnest AVL tree of height $h$ is a root plus the thinnest trees of heights $h-1$ and $h-2$.",
        spot: ["minimum number of nodes in an AVL tree of height 9", "maximum height with 120 nodes", "always true for an AVL tree"],
        rules: [
          { tex: R`N(h)=N(h-1)+N(h-2)+1` },
          { tex: R`N(0)=0,\ N(1)=1` },
          { tex: R`\max\text{ nodes}=2^h-1,\ \ h=O(\log n)` }
        ],
        keys: [["$N(h)$", "fewest nodes of an AVL tree of height $h$"], ["$h$", "height in nodes"], ["$n$", "number of nodes"]],
        ex: {
          given: "Maximum height of an AVL tree with 25 nodes.",
          steps: ["N: 1, 2, 4, 7, 12.", "Next N(6) = 12 + 7 + 1 = 20.", "N(7) = 20 + 12 + 1 = 33.", "20 ≤ 25 and 25 < 33."],
          ans: "Maximum height 6."
        },
        svg: binary("The thinnest AVL tree of height 3 has 4 nodes", 120, { a: [150, 20], b: [90, 62], c: [210, 62], d: [55, 104] }, ["a>b", "a>c", "b>d"], { notes: [[190, 108, "N(3) = 4", "s-mut", "start"]] }),
        table: { cap: "Learn this row", head: ["$h$", "1", "2", "3", "4", "5", "6", "7", "8", "9", "10"], rows: [["$N(h)$", "1", "2", "4", "7", "12", "20", "33", "54", "88", "143"]] },
        trick: R`Max height for $n$ nodes: the largest $h$ with $N(h)\le n$.`,
        trap: R`Do not use $\log_2 n$ as the maximum height. Balance is about heights, not subtree sizes.`
      },
      {
        id: "t-slope", title: "Find the unbalanced nodes",
        pyqs: ["640653586787", "640653771119"],
        idea: "Each node compares how tall its two sides are. A gap of 2 or more is a failure.",
        spot: ["slope of the root", "which nodes are unbalanced before rotation", "balance factor"],
        rules: [
          { tex: R`\text{slope}(v)=\lvert h(\text{left})-h(\text{right})\rvert` },
          { tex: R`\text{AVL: slope}\le1\text{ at every node}` }
        ],
        keys: [["$h(\\cdot)$", "height of that subtree, 0 if empty"], ["$v$", "a node"]],
        ex: {
          given: "Insert 10, 5, 20, 25, 30 with no rotations.",
          steps: ["30, 5 are leaves: slope 0.", R`25: $\lvert0-1\rvert=1$.`, R`20: $\lvert0-2\rvert=2$.`, R`10: $\lvert1-3\rvert=2$.`],
          ans: "Nodes 20 and 10 are unbalanced; fix 20 first."
        },
        svg: binary("Plain BST leaning right; nodes 10 and 20 have slope 2", 160, { 10: [100, 20], 5: [50, 60], 20: [160, 60], 25: [200, 100], 30: [240, 140] }, ["10>5", "10>20", "20>25", "25>30"], { hot: ["10", "20"] }),
        trick: "Only nodes on the path of the new key can change slope. Check just those.",
        trap: "Rotate at the <b>lowest</b> unbalanced node, not at the root."
      },
      {
        id: "t-rot", title: "AVL insertion and rotations",
        pyqs: ["6406531338314", "640653690094", "640653854179", "640653586788"],
        idea: "Insert like a BST, walk up, and rotate at the first node that tips over.",
        spot: ["resultant AVL tree after inserting", "insert elements one at a time", "sum of the leaf values"],
        rules: [
          { code: "z = lowest node with slope 2\nLL: rotate z right\nRR: rotate z left\nLR: child left,  then z right\nRL: child right, then z left" }
        ],
        keys: [["$z$", "lowest unbalanced node"], ["LL, LR, …", "first two turns from $z$ towards the new key"]],
        ex: {
          given: "Tree 30 (left 20 with 10 and 25, right 40). Insert 5.",
          steps: ["5 goes left of 10.", "Slopes: 10 is 1, 20 is 1, 30 is 2.", "From 30 the path is left, left: LL.", "Rotate 30 right; 25 moves under 30."],
          ans: "Root 20: left 10 (5), right 30 (25, 40)."
        },
        svg: graph("Before and after one right rotation at 30", 170,
          { a: [75, 40], b: [45, 80], c: [118, 80], d: [20, 120], e: [75, 120], f: [20, 156],
            B: [222, 40], D: [188, 80], A: [258, 80], F: [165, 120], E: [232, 120], C: [282, 120] },
          [["a", "b", ""], ["a", "c", ""], ["b", "d", ""], ["b", "e", ""], ["d", "f", ""], ["B", "D", ""], ["B", "A", ""], ["D", "F", ""], ["A", "E", ""], ["A", "C", ""]],
          { names: { a: "30", b: "20", c: "40", d: "10", e: "25", f: "5", B: "20", D: "10", A: "30", F: "5", E: "25", C: "40" }, hot: ["a", "B"], notes: [[75, 14, "before"], [222, 14, "after"]] }),
        table: { cap: "Which rotation", head: ["Path from z", "Case", "Rotations"], rows: [["left, left", "LL", "one: right"], ["right, right", "RR", "one: left"], ["left, right", "LR", "two"], ["right, left", "RL", "two"]] },
        trick: "Straight path, one rotation. Bent path, two. The middle value of z, child, grandchild ends on top.",
        trap: "Rebalance after <b>each</b> insertion, not once at the end."
      }
    ]
  };

  /* ---------- greedy ---------- */
  D.greedy = {
    lookup: [
      [R`"Huffman", "total bits", "length of codes", "message ABCDEF"`, "merge the two smallest", "gr-huff"],
      [R`"prefix property", "Huffman tree statements", "percentage reduction"`, "prefix codes, strict tree", "gr-prefix"],
      [R`"maximum number of non-overlapping", "single meeting room"`, "earliest finish first", "gr-act"],
      [R`"minimum number of rooms"`, "peak number running at once", "gr-rooms"],
      [R`"deadline", "maximum lateness"`, "earliest deadline first", "gr-late"],
      [R`"counter-example", "greedy always optimal", "coins"`, "try the greedy rule, then beat it", "gr-idea"],
      [R`"increment or double", "minimum steps to reach $n$"`, "work backwards from $n$", "gr-steps"]
    ],
    cards: [
      {
        id: "gr-huff", title: "Huffman: build the tree",
        pyqs: ["6406531338315", "6406532035104", "640653351977", "6406531172986", "640653690095", "6406531021266", "640653586789"],
        idea: "Rare letters can afford long codes, so push the two rarest down first, again and again.",
        spot: ["total bits required", "length of codes for each character", "bits to represent ABCDEF"],
        rules: [
          { tex: R`\text{repeat: merge the two smallest weights}` },
          { tex: R`\text{bits}=\sum_i f_i\,\ell_i=\sum(\text{merge weights})` }
        ],
        keys: [["$f_i$", "frequency of symbol $i$"], [R`$\ell_i$`, "code length = depth of its leaf"]],
        ex: {
          given: "Frequencies A 40, B 30, C 20, D 10.",
          steps: ["Merge D 10 + C 20 = 30.", "Merge that 30 + B 30 = 60.", "Merge A 40 + 60 = 100.", "Depths: A 1, B 2, C 3, D 3."],
          ans: "Total 30 + 60 + 100 = 190 bits."
        },
        svg: graph("Huffman tree: A at depth 1, B at depth 2, C and D at depth 3", 176,
          { r: [150, 20], a: [90, 64], x: [210, 64], b: [160, 108], y: [250, 108], c: [210, 154], d: [280, 154] },
          [["r", "a", "0"], ["r", "x", "1"], ["x", "b", "0"], ["x", "y", "1"], ["y", "c", "0"], ["y", "d", "1"]],
          { names: { r: "100", a: "A", x: "60", b: "B", y: "30", c: "C", d: "D" } }),
        trick: "Do not draw codes to count bits: add up the merged weights.",
        trap: "\"The message ABCDEF\" uses each letter <b>once</b>: add the code lengths, not frequency × length."
      },
      {
        id: "gr-prefix", title: "Huffman: facts and savings",
        pyqs: ["6406532180383", "6406532180385", "640653771120", "640653854180"],
        idea: "No code may be the start of another, or the decoder cannot tell where a letter ends.",
        spot: ["which code allocation is invalid", "statements about the Huffman tree", "percentage reduction"],
        rules: [
          { tex: R`\text{saving }\%=\frac{\text{old}-\text{new}}{\text{old}}\times100` },
          { tex: R`n\text{ symbols}\Rightarrow n-1\text{ merges}` }
        ],
        keys: [["old, new", "bits before and after"], ["$n$", "number of symbols"]],
        ex: {
          given: "Codes A 0, B 10, C 01, D 111.",
          steps: ["A is 0.", "C is 01, which starts with 0.", "So after reading 0 we cannot decide.", "B and D alone cause no clash."],
          ans: "Invalid: A is a prefix of C."
        },
        table: { cap: "Statements the papers test", head: ["Claim", "Verdict"], rows: [["codes are prefix-free", "<b>true</b>"], ["tree is strict: 0 or 2 children", "<b>true</b>"], ["frequent symbols sit nearer the root", "<b>true</b>"], ["two rarest are siblings at the bottom (distinct values)", "<b>true</b>"], ["tree is always complete", "false"], ["some code always has length 1", "false"]] },
        svg: cells("Code 0 is the start of code 01", [["A", ["0"]], ["C", ["0", "1"], 0]], "C begins with all of A"),
        trick: "4 bits down to 3 bits is a 25% saving: divide by the old size.",
        trap: "Dividing by the new size gives 33%, which is offered as a wrong option."
      },
      {
        id: "gr-act", title: "Most activities in one room",
        pyqs: ["6406532180384", "640653586790", "640653690096", "6406532035103", "640653351978", "640653771121"],
        idea: "Whatever finishes first leaves the most room for everything else.",
        spot: ["maximum number of non-overlapping jobs", "single meeting room", "which greedy strategy is optimal"],
        rules: [
          { code: "sort by finish time\nfor (s, f) in order:\n    if s >= last_finish:\n        take it; last_finish = f" },
          { tex: R`\text{time }O(n\log n)` }
        ],
        keys: [["$s,f$", "start and finish"], ["$n$", "number of activities"]],
        ex: {
          given: "(1,4), (3,5), (0,6), (4,7), (8,9), already in finish order.",
          steps: ["Take (1,4).", "Skip (3,5) and (0,6): they start before 4.", "Take (4,7): 4 ≥ 4.", "Take (8,9)."],
          ans: "3 activities."
        },
        svg: timeline("Timeline with the three chosen activities highlighted", [[1, 4, 1], [3, 5], [0, 6], [4, 7, 1], [8, 9, 1]]),
        table: { cap: "Which sort key works", head: ["Sort by", "Optimal?"], rows: [["earliest finish", "<b>yes</b>"], ["earliest start", "no"], ["shortest duration", "no"], ["longest duration", "no"]] },
        trick: "Rewrite the list sorted by finish before choosing anything.",
        trap: R`Back-to-back is allowed: use $\ge$, not $>$.`
      },
      {
        id: "gr-rooms", title: "Fewest meeting rooms",
        pyqs: ["6406531172991", "640653771122", "6406531021264"],
        idea: "You need as many rooms as the busiest moment has meetings.",
        spot: ["schedule all meetings", "minimum number of rooms", "start and end times in chronological order"],
        rules: [
          { tex: R`\text{rooms}=\max_t\,\#\{\text{meetings running at }t\}` },
          { tex: R`\text{start}:+1,\quad\text{end}:-1` }
        ],
        keys: [["$t$", "a moment in time"]],
        ex: {
          given: "(1,4), (2,6), (4,7), (5,9), (8,10).",
          steps: ["t = 1, 2: count 2.", "t = 4: one ends, one starts, count 2.", "t = 5: count 3.", "Later counts: 2, 1, 2, 1."],
          ans: "Peak 3, so 3 rooms."
        },
        svg: timeline("Timeline with a dashed line at time 5 where three meetings run", [[1, 4], [2, 6, 1], [4, 7, 1], [5, 9, 1], [8, 10]], 5.02),
        trick: "Given a string like As, Bs, Ae: add 1 at each s, subtract 1 at each e, keep the maximum.",
        trap: "At the same time, process the end before the start."
      },
      {
        id: "gr-late", title: "Minimize the maximum lateness",
        pyqs: ["6406532035105", "640653854181", "6406531172987"],
        idea: "Do the most urgent deadline first, however long the job is.",
        spot: ["duration T and deadline D", "minimum possible maximum lateness", "which strategy is optimal"],
        rules: [
          { tex: R`\text{order by }D_i` },
          { tex: R`\begin{gathered}F_i=\text{running sum of }T \\ L_i=\max(0,F_i-D_i)\end{gathered}` }
        ],
        keys: [["$T_i$", "duration of job $i$"], ["$D_i$", "its deadline"], ["$F_i$", "when it finishes"], ["$L_i$", "its lateness"]],
        ex: {
          given: "Jobs (T, D): A (3,4), B (2,2), C (1,6), D (4,7).",
          steps: ["B first: F = 2, late 0.", "A: F = 5, late 1.", "C: F = 6, late 0.", "D: F = 10, late 3."],
          ans: "Maximum lateness 3."
        },
        table: { cap: "In deadline order", head: ["Job", "T", "D", "F", "Late"], rows: [["B", "2", "2", "2", "0"], ["A", "3", "4", "5", "1"], ["C", "1", "6", "6", "0"], ["D", "4", "7", "10", "<b>3</b>"]] },
        svg: timeline("Four jobs B, A, C, D run back to back from 0 to 10", [[0, 2], [2, 5], [5, 6], [6, 10, 1]], null, ["B", "A", "C", "D"]),
        trick: "The answer is the largest value in the last column, not the sum.",
        trap: R`Shortest job first and smallest slack $D_i-T_i$ are not optimal.`
      },
      {
        id: "gr-idea", title: "When greedy fails",
        pyqs: ["6406531338313", "640653854182"],
        idea: "One input where another choice wins is enough to break a greedy rule.",
        spot: ["greedy always gives an optimal solution", "counter-example", "fewest coins"],
        rules: [
          { tex: R`\text{coin greedy: largest coin}\le\text{amount left}` }
        ],
        keys: [["amount left", "what still has to be paid"]],
        ex: {
          given: "Coins {1, 3, 4}, pay 6.",
          steps: ["Greedy takes 4, 2 is left.", "Then 1, then 1.", "Greedy used 3 coins.", "But 3 + 3 uses 2."],
          ans: "Greedy fails on this input."
        },
        table: { cap: "Greedy or not", head: ["Algorithm", "Type"], rows: [["Dijkstra, Prim, Kruskal", "greedy"], ["Huffman, interval scheduling", "greedy"], ["Bellman-Ford, Floyd-Warshall", "<b>dynamic programming</b>"]] },
        svg: cells("Greedy uses three coins where two are enough", [["greedy", ["4", "1", "1"]], ["best", ["3", "3"], 0]], "same total, fewer coins"),
        trick: "Test each option quickly: run greedy, then try leaving out its biggest coin.",
        trap: "\"Greedy always gives the optimum\" is false."
      },
      {
        id: "gr-steps", title: "Reach n by adding 1 or doubling",
        pyqs: ["6406531021265"],
        idea: "Going backwards there is no choice to make: halve when even, subtract 1 when odd.",
        spot: ["increment x by 1 or double x", "minimum number of steps for n = 725"],
        rules: [
          { tex: R`\begin{gathered}\text{steps}=(B-1)+(U-1) \\ \text{for }n\text{ written in binary}\end{gathered}` }
        ],
        keys: [["$n$", "target"], ["$B$", "number of binary digits of $n$"], ["$U$", "number of 1s among them"]],
        ex: {
          given: "$n=21$, binary 10101.",
          steps: ["Odd: 21 → 20.", "Halve twice: 10 → 5.", "Odd: 5 → 4.", "Halve twice: 2 → 1."],
          ans: "6 steps: (5 − 1) + (3 − 1)."
        },
        svg: cells("The path from 1 up to 21", [["path", ["1", "2", "4", "5"]], ["then", ["10", "20", "21"], 2]], "read forwards: 6 moves"),
        trick: "Check with the binary formula.",
        trap: "Doubling forwards and then adding 1 many times is far from the minimum."
      }
    ]
  };

  /* ---------- heaps ---------- */
  /* a heap drawn as its tree, with the 0-based index beside each value */
  function heapFig(alt, values, hot) {
    var at = [[162, 20], [94, 66], [230, 66], [60, 112], [128, 112], [196, 112], [264, 112], [36, 158]];
    var nodes = {}, names = {}, edges = [], notes = [];
    values.forEach(function (v, i) {
      nodes["n" + i] = at[i]; names["n" + i] = String(v);
      if (i) edges.push(["n" + Math.floor((i - 1) / 2), "n" + i, ""]);
      /* left children are labelled on the left, so no label sits on an edge */
      var left = i % 2 === 1;
      notes.push([at[i][0] + (left ? -17 : 17), at[i][1] - 8, "[" + i + "]", "s-mut", left ? "end" : "start"]);
    });
    return graph(alt, values.length > 7 ? 178 : values.length > 3 ? 132 : 90, nodes, edges, { names: names, notes: notes, hot: (hot || []).map(function (i) { return "n" + i; }) });
  }
  D.heaps = {
    lookup: [
      [R`"valid min-heap", "index of the right child", "height 9"`, "0-based array formulas", "h-array"],
      [R`"delete_min() then insert", "resultant heap", "leaf nodes"`, "sift down, then sift up", "h-ops"],
      [R`"inserting one by one", "last element inserted"`, "sift up after each insert", "h-ins"],
      [R`"largest element is", "can not be between", "guaranteed child"`, "where values can sit", "h-where"],
      [R`"which operation is $O(\log n)$", "find the maximum in a min-heap"`, "operation costs", "h-cost"],
      [R`"Heap sort", "in place", "stable"`, "heap sort facts", "h-sort"]
    ],
    cards: [
      {
        id: "h-array", title: "The heap as an array",
        pyqs: ["6406531172993", "640653854174", "6406531172994"],
        idea: "Fill the tree level by level, left to right, and the positions become array indices.",
        spot: ["0-indexed array", "valid min-heap", "minimum number of elements of height 9"],
        rules: [
          { tex: R`\text{children of }i:\ 2i+1,\ 2i+2` },
          { tex: R`\text{parent}=\lfloor(i-1)/2\rfloor` },
          { tex: R`2^{h-1}\le n\le 2^h-1` }
        ],
        keys: [["$i$", "0-based index"], ["$n$", "number of elements"], ["$h$", "height in levels; empty heap 0"], ["min-heap", "each parent ≤ its children"]],
        ex: {
          given: "Is [2, 5, 3, 9, 7, 8] a min-heap?",
          steps: ["[0] = 2 has children 5, 3: fine.", "[1] = 5 has children 9, 7: fine.", "[2] = 3 has child 8: fine.", "[3], [4], [5] are leaves."],
          ans: "Valid min-heap; leaves start at index 3."
        },
        svg: heapFig("Min-heap 2, 5, 3, 9, 7, 8 with indices 0 to 5", [2, 5, 3, 9, 7, 8]),
        trick: R`Height $h$ needs at least $2^{h-1}$ elements: height 9 needs 256.`,
        trap: R`$2i$ and $2i+1$ are the <b>1-based</b> formulas. Here the right child of 35 is 72.`
      },
      {
        id: "h-ops", title: "Delete the root, then insert",
        pyqs: ["6406531338312", "6406532180379", "640653690090", "640653854175", "640653586783"],
        idea: "Plug the hole with the last item and let it sink. New items start at the end and rise.",
        spot: ["delete_min() then insert", "resultant heap", "leaf nodes after the operations"],
        rules: [
          { code: "delete: last item -> root\n  swap down with the smaller child\ninsert: append at the end\n  swap up while smaller than parent" },
          { tex: R`\text{each }O(\log n)` }
        ],
        keys: [["$n$", "heap size"], ["max-heap", "use the larger child, and swap up while larger"]],
        ex: {
          given: "Min-heap [3, 5, 8, 9, 6]: delete_min(), then insert(4).",
          steps: ["Move 6 to the root: [6, 5, 8, 9].", "Sink 6: [5, 6, 8, 9].", "Append 4: [5, 6, 8, 9, 4].", "Rise past 6, then past 5."],
          ans: "[4, 5, 8, 9, 6]"
        },
        svg: heapFig("The result: 4, 5, 8, 9, 6", [4, 5, 8, 9, 6], [0]),
        trick: R`Leaves are indices $\lfloor n/2\rfloor$ to $n-1$: count $n$ after the operations.`,
        trap: "Sink towards the <b>smaller</b> child in a min-heap, not always the left one."
      },
      {
        id: "h-ins", title: "Build by repeated insertion",
        pyqs: ["640653351973", "6406532035098", "6406531338311"],
        idea: "Insert one at a time and fix the path to the root before the next one arrives.",
        spot: ["inserted one by one", "starting with an empty heap", "could not have been the last element"],
        rules: [
          { tex: R`\begin{gathered}\text{last inserted value is on} \\ \text{the path }(n-1)\to0\end{gathered}` }
        ],
        keys: [["$n$", "number of elements"], ["path", R`follow $i\to\lfloor(i-1)/2\rfloor$`]],
        ex: {
          given: "Max-heap: insert 3, 1, 5, 4.",
          steps: ["3, then 1: [3, 1].", "Add 5, it rises: [5, 1, 3].", "Add 4 at index 3.", "4 passes 1, stops under 5."],
          ans: "[5, 4, 3, 1]"
        },
        svg: heapFig("Max-heap 5, 4, 3, 1: the last insert 4 travelled from index 3 to index 1", [5, 4, 3, 1], [1, 3]),
        trick: "For \"last inserted\", mark the path from the last index to the root: any value off it is impossible.",
        trap: "Inserting one by one can give a different array from other ways of building. Do not sort."
      },
      {
        id: "h-where", title: "Where can a value sit?",
        pyqs: ["640653690089", "6406531021259", "640653771115", "640653351972"],
        idea: "A heap only orders parents against children, so the opposite extreme hides among the leaves.",
        spot: ["largest element in a min-heap", "can not be in between A[i] and A[j]", "guaranteed to be a child"],
        rules: [
          { tex: R`\text{leaves: }\lfloor n/2\rfloor\ \text{to}\ n-1` },
          { tex: R`\text{2nd extreme: a child of the root}` }
        ],
        keys: [["$n$", "number of elements"], ["2nd extreme", "second smallest (min-heap) or second largest (max-heap)"]],
        ex: {
          given: "Min-heap with 12 distinct elements. Where can the largest be?",
          steps: [R`$\lfloor12/2\rfloor=6$.`, "Indices 6 to 11 are leaves.", "A parent is smaller than its child.", "So indices 0 to 5 cannot hold it."],
          ans: "Only in A[6] to A[11]."
        },
        svg: heapFig("A min-heap of 8: indices 4 to 7 are leaves", [1, 3, 2, 6, 5, 4, 7, 9], [4, 5, 6, 7]),
        trick: "With 45 elements the leaves are 22 to 44.",
        trap: "A leaf need not be on the lowest level, and the third smallest need not be a child of the root."
      },
      {
        id: "h-cost", title: "What each operation costs",
        pyqs: ["6406532035099", "640653586784", "6406532180380"],
        idea: "Anything that walks one root-to-leaf path is cheap. Anything that must search is not.",
        spot: ["which operation is O(log n)", "find the minimum of a max-heap", "worst-case complexity"],
        rules: [
          { tex: R`\begin{gathered}\text{peek root }O(1) \\ \text{insert, delete root }O(\log n) \\ \text{opposite extreme }O(n)\end{gathered}` }
        ],
        keys: [["$n$", "heap size"]],
        ex: {
          given: "Find the maximum of min-heap [2, 4, 3, 8, 10, 15, 9, 12].",
          steps: [R`Leaves start at $\lfloor8/2\rfloor=4$.`, "Check 10, 15, 9, 12.", "No shortcut among them.", R`About $n/2$ items are checked.`],
          ans: R`Maximum 15, found in $O(n)$.`
        },
        table: { cap: "Min-heap of n items", head: ["Operation", "Worst case"], rows: [["find minimum", "$O(1)$"], ["find second minimum", "$O(1)$"], ["insert", R`$O(\log n)$`], ["delete minimum", R`$O(\log n)$`], ["change value at a known index", R`$O(\log n)$`], ["find maximum", "$O(n)$"], ["build a heap", "$O(n)$"]] },
        svg: heapFig("The maximum 15 sits in a leaf", [2, 4, 3, 8, 10, 15, 9, 12], [5]),
        trick: "Second minimum: just compare the two children of the root.",
        trap: R`Deleting the minimum is $O(\log n)$, not $O(1)$: the heap must be repaired.`
      },
      {
        id: "h-sort", title: "Heap sort",
        pyqs: ["640653854176"],
        idea: "Pull the largest off a max-heap again and again, filling the array from the back.",
        spot: ["statements true for Heap sort", "in place", "stable"],
        rules: [
          { tex: R`\text{build }O(n)+n\text{ deletions }O(n\log n)` }
        ],
        keys: [["$n$", "number of items"], ["stable", "equal items keep their order"], ["in place", "no second array"]],
        ex: {
          given: "Max-heap [9, 5, 7, 1].",
          steps: ["Swap 9 to the end: [1, 5, 7 | 9].", "Repair: [7, 5, 1 | 9].", "Swap 7 back, repair: [5, 1 | 7, 9].", "Swap 5 back: [1 | 5, 7, 9]."],
          ans: "[1, 5, 7, 9], ascending."
        },
        table: { cap: "Sorting compared", head: ["Sort", "Best", "Avg", "Worst", "In place", "Stable"], rows: [["Heap", R`$n\log n$`, R`$n\log n$`, R`$n\log n$`, "yes", "no"], ["Merge", R`$n\log n$`, R`$n\log n$`, R`$n\log n$`, "no", "yes"], ["Quick", R`$n\log n$`, R`$n\log n$`, "$n^2$", "yes", "no"]] },
        svg: cells("The sorted part grows from the back", [["heap", ["5", "1", "7", "9"], 0], ["done", ["1", "5", "7", "9"]]], "largest items settle at the end first"),
        trick: R`Heap sort is $n\log n$ whatever the input order (distinct items).`,
        trap: "A max-heap gives ascending order, not descending."
      }
    ]
  };
})();
