PDSA.topics["graphs"]={"id":"graphs","name":"Graph Algorithms","tagline":"Shortest paths with Dijkstra, Bellman-Ford and Floyd-Warshall; minimum spanning trees with Prim and Kruskal.","accent":"#d0463b","story":"A map app needs the quickest route between two places, and a cable company needs the cheapest wiring that connects every town. Both are graph problems. For shortest paths you keep a best-known distance for every place and keep lowering it (relaxation); Dijkstra does this greedily and cannot handle negative weights, while Bellman-Ford and Floyd-Warshall handle them using dynamic programming. For the cheapest connection you build a minimum spanning tree: the cut property says which edge is safe to add, and the cycle property says which to drop.","mindmap":{"center":"Graphs","branches":[{"t":"Dijkstra","kids":["non-negative","smallest distance","heap"]},{"t":"Bellman-Ford","kids":["V-1 rounds","extra round","negative edges"]},{"t":"Floyd-Warshall","kids":["all pairs","$V^3$","diagonal"]},{"t":"MST","kids":["cut property","cycle property","Prim, Kruskal"]},{"t":"DSU","kids":["FindSet","UnionSet","cycle check"]}]},"connect":[["Min-heap","Dijkstra and Prim","picks the smallest"],["Greedy choice","Dijkstra, Prim, Kruskal","locally best"],["Dynamic programming","Bellman-Ford, Floyd-Warshall","table of sub-answers"],["DSU","Kruskal","cycle test"]],"roadmap":[["Position map","map"],["Shortest paths: the big picture and relaxation","idea"],["Dijkstra's algorithm, step by step","dij"],["Bellman-Ford and Floyd-Warshall","bf"],["Minimum spanning trees: cut and cycle rules, Prim, Kruskal","mst"],["Disjoint Set Union (union-find)","dsu"],["One-page comparison","hub"]],"prereqs":[],"sections":[{"id":"map","title":"Where this topic sits and a self-check","studying":"Shortest paths and minimum spanning trees on weighted graphs.","why":"Last topic: it reuses the min-heap (Heaps) and the greedy choice (Greedy), and asks the most marks of all five topics.","plain":"Dijkstra and Prim are greedy and use a heap. Bellman-Ford and Floyd-Warshall are dynamic programming. Kruskal uses disjoint sets.","blocks":[{"t":"fig","svg":"<svg viewBox=\"0 0 500 220\" role=\"img\" aria-label=\"order\" style=\"max-width:500px\"><defs><marker id=\"fa\" viewBox=\"0 0 10 10\" refX=\"9\" refY=\"5\" markerWidth=\"8\" markerHeight=\"8\" orient=\"auto\"><path d=\"M0 0L10 5L0 10z\" fill=\"#667088\"/></marker></defs><line x1=\"350.0\" y1=\"130.0\" x2=\"323.0\" y2=\"130.0\" stroke=\"#667088\" stroke-width=\"1.8\" marker-end=\"url(#fa)\"/><text x=\"336.5\" y=\"125.0\" text-anchor=\"middle\" font-size=\"10.5\" fill=\"var(--mute)\" font-style=\"italic\">min-heap</text><line x1=\"130.0\" y1=\"130.0\" x2=\"167.0\" y2=\"130.0\" stroke=\"#667088\" stroke-width=\"1.8\" marker-end=\"url(#fa)\"/><text x=\"148.5\" y=\"125.0\" text-anchor=\"middle\" font-size=\"10.5\" fill=\"var(--mute)\" font-style=\"italic\">greedy</text><rect x=\"10\" y=\"100\" width=\"120\" height=\"60\" rx=\"9\" fill=\"color-mix(in srgb,#667088 12%,var(--card))\" stroke=\"#667088\" stroke-width=\"2\"/><text x=\"70.0\" y=\"127.0\" text-anchor=\"middle\" font-size=\"12\" font-weight=\"700\" fill=\"var(--ink)\">4. Greedy</text><text x=\"70.0\" y=\"141.0\" text-anchor=\"middle\" font-size=\"10.5\" font-weight=\"400\" fill=\"var(--ink)\">Huffman, intervals</text><rect x=\"170\" y=\"100\" width=\"150\" height=\"60\" rx=\"9\" fill=\"color-mix(in srgb,#d0463b 12%,var(--card))\" stroke=\"#d0463b\" stroke-width=\"2\"/><text x=\"245.0\" y=\"120.0\" text-anchor=\"middle\" font-size=\"12\" font-weight=\"700\" fill=\"var(--ink)\">5. Graphs</text><text x=\"245.0\" y=\"134.0\" text-anchor=\"middle\" font-size=\"10.5\" font-weight=\"400\" fill=\"var(--ink)\">YOU ARE HERE</text><text x=\"245.0\" y=\"148.0\" text-anchor=\"middle\" font-size=\"10.5\" font-weight=\"400\" fill=\"var(--ink)\">Dijkstra, Prim</text><rect x=\"350\" y=\"100\" width=\"110\" height=\"60\" rx=\"9\" fill=\"color-mix(in srgb,#667088 12%,var(--card))\" stroke=\"#667088\" stroke-width=\"2\"/><text x=\"405.0\" y=\"127.0\" text-anchor=\"middle\" font-size=\"12\" font-weight=\"700\" fill=\"var(--ink)\">3. Heaps</text><text x=\"405.0\" y=\"141.0\" text-anchor=\"middle\" font-size=\"10.5\" font-weight=\"400\" fill=\"var(--ink)\">min-heap</text></svg>","caption":"Learning order. The red box is this topic; it needs Heaps and Greedy."},{"t":"table","head":["You need from before","Used here for"],"rows":[["min-heap (Heaps)","Dijkstra and Prim in $O((V+E)\\log V)$"],["greedy choice (Greedy)","Dijkstra, Prim, Kruskal"],["sorting and $O(n\\log n)$ (Divide and Conquer)","Kruskal sorts the edges"],["graphs: vertices, edges, weights","everything here"]]},{"t":"co","kind":"tip","md":"Marks: 42 PYQs, 134 of 500 marks (27 percent, the largest topic): Minimum spanning trees 20 PYQs (65 marks), Dijkstra 10 (33), comparisons 6 (18), Bellman-Ford and Floyd-Warshall 5 (14), DSU 1 (4). [ADDED] About 120 minutes for a first read.","title":"Marks"},{"t":"fig","bar":{"labels":["MST and Prim","Dijkstra","Comparisons","BF and FW","DSU"],"values":[65,33,18,14,4],"title":"Marks per idea (total 134)","xlabel":"idea","hl":[0]},"caption":"Marks per idea."},{"t":"co","kind":"def","md":"Self-check: a graph edge $u\\to v$ of weight 3 with dist[u]=4. What does relaxing give for dist[v]=10? (7). What is a binary min-heap used for? (smallest first).","title":"Self-check"}],"remember":["Greedy: Dijkstra, Prim, Kruskal. DP: Bellman-Ford, Floyd-Warshall."],"quiz":[{"id":"gp-q10","concept":"Self-check","type":"SA","stem":"dist[u]=4, w=3, dist[v]=10. New dist[v]?","num":{"ans":7,"tol":0},"diff":"easy","explain":"4+3 < 10.","sec":"map"},{"id":"gp-q11","concept":"Self-check","type":"MCQ","stem":"Which structure gives \"the smallest first\" quickly?","options":["stack","queue","min-heap","array"],"key":[2],"diff":"easy","explain":"Min-heap pops the smallest in $O(\\log n)$.","why":{"A":"","B":"","C":"Correct.","D":""},"sec":"map"}]},{"id":"idea","title":"Shortest paths: the big picture and relaxation","studying":"What a shortest path is, why there are several algorithms, and the one operation they all share: relaxation.","why":"Dijkstra, Bellman-Ford and Floyd-Warshall are 21 of the 42 PYQs in this topic. They are one idea with different safety rules.","plain":"A shortest path is the cheapest route between two vertices. Every algorithm keeps a guess for each distance and repeatedly lowers a guess when it finds a cheaper route (relaxation).","blocks":[{"t":"p","md":"A **weighted graph** has vertices (places) and edges (roads) with a cost (weight) on each edge. The **cost of a path** is the sum of its edge weights. The **shortest path** from a source $s$ to a vertex $v$ is the path with the smallest cost; its cost is the **distance** $d(s,v)$."},{"t":"co","kind":"notice","md":"Shortest means **smallest total weight**, not fewest edges. A path with 4 cheap edges can beat a path with 1 expensive edge. (PYQ Apr 2026 Q1 tests exactly this.)","title":"Not the same as fewest vertices"},{"t":"p","md":"**Relaxation** is the only move. Keep an array `dist[v]` (best known cost to $v$, start ∞ except `dist[s]=0`). To relax an edge $u\\to v$ with weight $w$:"},{"t":"code","code":"def relax(u, v, w, dist):\n    if dist[u] + w < dist[v]:     # going through u is cheaper than what we know\n        dist[v] = dist[u] + w     # lower the guess\n        return True\n    return False","lex":[],"title":"Relaxation"},{"t":"p","md":"Line 2 asks: \"is the route that reaches $u$ and then takes edge $(u,v)$ cheaper than my current best route to $v$?\" Line 3 lowers the guess. A guess is never lower than the truth, because it always comes from a real path."},{"t":"co","kind":"def","md":"**Triangle inequality for shortest paths.** For every edge $u\\to v$ of weight $w$: $d(s,v)\\le d(s,u)+w$. All the algorithms stop when no edge can be relaxed any more.","title":"Why it works"},{"t":"table","head":["Algorithm","Question it answers","Negative edges?","Greedy or DP?","Time"],"rows":[["Dijkstra","one source to all vertices","**no**","greedy","$O((V+E)\\log V)$ with a min-heap"],["Bellman-Ford","one source to all vertices","yes (no negative cycle)","dynamic programming","$O(VE)$"],["Floyd-Warshall","all pairs","yes (no negative cycle)","dynamic programming","$O(V^3)$"],["BFS","one source, all edges equal","no weights","level by level","$O(V+E)$"]]},{"t":"co","kind":"warn","md":"**Negative cycle** = a cycle whose weights add to less than 0. Going around it again and again makes the cost smaller forever, so a shortest path does not exist. Bellman-Ford and Floyd-Warshall can **detect** it; Dijkstra cannot.","title":"Negative cycle"},{"t":"ex","level":"simple","title":"[ADDED] Relax by hand","problem":"dist[u]=5, edge u→v weight 3, dist[v]=9. Relax it. Then relax again with dist[v]=7.","asked":"New dist[v] in both cases.","idea":"Compare dist[u]+w with dist[v].","steps":["First: 5+3=8 < 9, so dist[v] becomes 8.","Second: 8 < 7 is false, so dist[v] stays 7."],"ans":"8, then 7.","mistake":"Replacing the guess even when the new route is worse."},{"t":"table","head":["Common mistake","Correction"],"rows":[["shortest path = fewest vertices","shortest = smallest total weight"],["a negative edge always means a negative cycle","no: a negative cycle needs a cycle with total below 0"],["Bellman-Ford and Floyd-Warshall are greedy","dynamic programming"],["Dijkstra works with negative edges","not guaranteed"]]}],"remember":["Relax: if dist[u]+w < dist[v], lower dist[v].","Negative cycle = no shortest path."],"quiz":[{"id":"gp-q1","concept":"Relaxation","type":"SA","stem":"dist[u]=4, w=3, dist[v]=10. New dist[v]?","num":{"ans":7,"tol":0},"diff":"easy","explain":"4+3=7 < 10.","sec":"idea"},{"id":"gp-q2","concept":"Greedy or DP","type":"MCQ","stem":"Which is dynamic programming?","options":["Dijkstra","Prim","Bellman-Ford","Kruskal"],"key":[2],"diff":"easy","explain":"Bellman-Ford fills a table over edge counts.","why":{"A":"greedy","B":"greedy","C":"Correct.","D":"greedy"},"sec":"idea"}]},{"id":"dij","title":"Dijkstra's algorithm, step by step","studying":"The greedy single-source shortest-path algorithm for graphs with non-negative weights.","why":"10 PYQs (33 marks): visiting order, final distances, true/false statements, and why negative edges break it.","plain":"Repeat: pick the unvisited vertex with the smallest known distance, finalise it, and relax its outgoing edges.","blocks":[{"t":"p","md":"**Idea (the greedy step).** Among the vertices not yet finalised, the one with the smallest known distance cannot be improved any more: any other route to it must first pass through some unfinalised vertex whose distance is already at least as large, and then add a **non-negative** edge. So we can **finalise it (visit it)** and move on."},{"t":"co","kind":"formula","md":"**Dijkstra.** (1) dist[s]=0, all others ∞, no vertex visited. (2) Pick the unvisited vertex $u$ with the smallest dist. (3) Mark $u$ visited. (4) For every edge $u\\to v$: relax. (5) Repeat until all reachable vertices are visited.","title":"Algorithm"},{"t":"code","code":"import heapq\n\ndef dijkstra(adj, s):                 # adj[u] = list of (v, w)\n    dist = {u: float(\"inf\") for u in adj}\n    dist[s] = 0\n    heap = [(0, s)]                   # (distance, vertex)\n    visited = set()                   # finalised vertices; a set makes the check O(1)\n    while heap:\n        d, u = heapq.heappop(heap)    # smallest known distance\n        if u in visited:\n            continue                  # stale entry, skip\n        visited.add(u)                # u is finalised\n        for v, w in adj[u]:\n            if v not in visited and d + w < dist[v]:   # relax u->v\n                dist[v] = d + w\n                heapq.heappush(heap, (dist[v], v))\n    return dist","lex":[],"title":"Dijkstra with a min-heap"},{"t":"p","md":"Line-by-line: lines 4-5 set the starting guesses; line 6 puts the source in the heap; line 9 always returns the smallest known distance; lines 10-11 skip vertices already finalised (the heap may hold old, larger entries); line 12 finalises $u$; lines 13-16 relax each outgoing edge that leads to an unfinished vertex and push the improved distance. A finished vertex is never updated again."},{"t":"frames","title":"Dijkstra on a small graph from S","frames":[{"fig":{"graph":{"nodes":["S","A","B","C","D"],"edges":[["S","A",4],["S","B",1],["B","A",2],["B","C",5],["A","C",1],["C","D",3]],"directed":true,"W":500,"H":280,"alt":"start","hlNodes":["S"],"pos":{"S":[50,140],"B":[170,230],"A":[170,50],"C":[300,140],"D":[430,140]}}},"text":"**Start.** Source S has distance 0; every other vertex has distance ∞ (unknown). Nothing is visited yet."},{"fig":{"graph":{"nodes":["S","A","B","C","D"],"edges":[["S","A",4],["S","B",1],["B","A",2],["B","C",5],["A","C",1],["C","D",3]],"directed":true,"W":500,"H":280,"alt":"step 1","hlNodes":["S"],"pos":{"S":[50,140],"B":[170,230],"A":[170,50],"C":[300,140],"D":[430,140]}}},"text":"**Step 1.** Among unvisited vertices the smallest known distance is **S = 0**, so visit S. Relax its outgoing edges: A becomes 4, B becomes 1. Distances now: S=0, A=4, B=1, C=∞, D=∞."},{"fig":{"graph":{"nodes":["S","A","B","C","D"],"edges":[["S","A",4],["S","B",1],["B","A",2],["B","C",5],["A","C",1],["C","D",3]],"directed":true,"W":500,"H":280,"alt":"step 2","hlEdges":[1],"hlNodes":["S","B"],"pos":{"S":[50,140],"B":[170,230],"A":[170,50],"C":[300,140],"D":[430,140]}}},"text":"**Step 2.** Among unvisited vertices the smallest known distance is **B = 1**, so visit B. Relax its outgoing edges: A becomes 3, C becomes 6. Distances now: S=0, A=3, B=1, C=6, D=∞."},{"fig":{"graph":{"nodes":["S","A","B","C","D"],"edges":[["S","A",4],["S","B",1],["B","A",2],["B","C",5],["A","C",1],["C","D",3]],"directed":true,"W":500,"H":280,"alt":"step 3","hlEdges":[1,2],"hlNodes":["S","B","A"],"pos":{"S":[50,140],"B":[170,230],"A":[170,50],"C":[300,140],"D":[430,140]}}},"text":"**Step 3.** Among unvisited vertices the smallest known distance is **A = 3**, so visit A. Relax its outgoing edges: C becomes 4. Distances now: S=0, A=3, B=1, C=4, D=∞."},{"fig":{"graph":{"nodes":["S","A","B","C","D"],"edges":[["S","A",4],["S","B",1],["B","A",2],["B","C",5],["A","C",1],["C","D",3]],"directed":true,"W":500,"H":280,"alt":"step 4","hlEdges":[1,2,4],"hlNodes":["S","B","A","C"],"pos":{"S":[50,140],"B":[170,230],"A":[170,50],"C":[300,140],"D":[430,140]}}},"text":"**Step 4.** Among unvisited vertices the smallest known distance is **C = 4**, so visit C. Relax its outgoing edges: D becomes 7. Distances now: S=0, A=3, B=1, C=4, D=7."},{"fig":{"graph":{"nodes":["S","A","B","C","D"],"edges":[["S","A",4],["S","B",1],["B","A",2],["B","C",5],["A","C",1],["C","D",3]],"directed":true,"W":500,"H":280,"alt":"step 5","hlEdges":[1,2,4,5],"hlNodes":["S","B","A","C","D"],"pos":{"S":[50,140],"B":[170,230],"A":[170,50],"C":[300,140],"D":[430,140]}}},"text":"**Step 5.** Among unvisited vertices the smallest known distance is **D = 7**, so visit D. Relax its outgoing edges: no improvement. Distances now: S=0, A=3, B=1, C=4, D=7."},{"text":"**Done.** Shortest distances from S: S=0, B=1, A=3, C=4, D=7. The path to D is S→B→A→C→D (cost 1+2+1+3 = 7)."}]},{"t":"trace","head":["step","visit","its distance","relaxed","distances after"],"rows":[["1","S","0","A→4, B→1","S=0, A=4, B=1, C=∞, D=∞"],["2","B","1","A→3, C→6","S=0, A=3, B=1, C=6, D=∞"],["3","A","3","C→4","S=0, A=3, B=1, C=4, D=∞"],["4","C","4","D→7","S=0, A=3, B=1, C=4, D=7"],["5","D","7","-","S=0, A=3, B=1, C=4, D=7"]],"title":"The same run as a table","stepper":true,"noteLast":false},{"t":"co","kind":"formula","md":"**Cost.** With a min-heap: each vertex is finalised once and each edge is relaxed at most once; every heap operation costs $O(\\log V)$. Total $O((V+E)\\log V)$ (the PYQ writes $O((m+n)\\log n)$). With a plain array scanned for the minimum: $O(V^2)$.","title":"Complexity"},{"t":"co","kind":"warn","md":"**Why negative edges break it.** Dijkstra never looks at a visited vertex again. A negative edge discovered later could give a cheaper route to a vertex that is already finalised, and the algorithm would miss it. (PYQ statement A in Aug 2026 Q1 says exactly this.)","title":"Negative weights"},{"t":"table","head":["Statement","True?","Reason"],"rows":[["picks the unvisited vertex with the smallest known distance","**true**","the greedy rule"],["the path always has the fewest vertices","false","it minimises total weight"],["adding the same number to every edge keeps the shortest path","false","paths with more edges grow more"],["multiplying every edge by a positive number keeps the shortest path","**true**","every path cost scales by the same factor"],["may fail with negative edges","**true**","never reconsiders a visited vertex"]]},{"t":"co","kind":"tip","md":"**Ties.** When two unvisited vertices have the same smallest distance, the PYQ tells you the rule (usually alphabetical). The final distances do not depend on the tie, but the visiting order does.","title":"Tie-breaking"},{"t":"ex","level":"simple","title":"[ADDED] Tiny trace","problem":"Edges S→A 2, S→B 5, A→B 1. Run Dijkstra from S.","asked":"Visiting order and distances.","idea":"Visit the smallest known distance each time.","steps":["Visit S (0): A=2, B=5.","Visit A (2): B via A is 3 < 5, so B=3.","Visit B (3)."],"ans":"Order S, A, B. Distances 0, 2, 3.","mistake":"Stopping with B=5 because the direct edge looked fine."},{"t":"ex","level":"exam","title":"[ADDED] Order with a tie","problem":"From P: edges P→Q 1, P→R 1, Q→S 2, R→S 1. Order with ties alphabetical.","asked":"Visiting order.","idea":"Q and R tie at distance 1.","steps":["Visit P (0): Q=1, R=1.","Tie: visit Q first (alphabetical). Relax Q→S: S=3.","Visit R (1): R→S gives 2 < 3, so S=2.","Visit S."],"ans":"P, Q, R, S with S=2.","mistake":"Forgetting that S improved after visiting R."},{"t":"ex","level":"tricky","title":"[ADDED] A negative edge that happens to work","problem":"The PYQ graph a→b 5, a→e 2, a→d −1, d→b −2, b→c −3, b→e 4, c→e 7, e→d 4 has negative edges but **no negative cycle**.","asked":"Does Dijkstra give correct distances from a?","idea":"Run it and compare with Bellman-Ford.","steps":["Dijkstra visits a, d (−1), b (−3), c (−6), e (1).","Bellman-Ford gives the same distances: a 0, b −3, c −6, d −1, e 1."],"ans":"Yes here, by luck of the order. It is **not** guaranteed in general (counter-example: S→A 2, S→B 3, B→A −2 gives A=2 but the truth is 1).","mistake":"Concluding \"Dijkstra always fails with negative edges\". It may fail; it is not guaranteed."},{"t":"table","head":["Common mistake","Correction"],"rows":[["picking the smallest edge weight instead of the smallest distance","smallest known **total** distance from the source"],["not relaxing all outgoing edges","relax every edge of the visited vertex"],["ignoring the tie rule","follow the alphabetical rule given"],["using it on negative edges","use Bellman-Ford"]]},{"t":"co","kind":"formula","md":"**Why the greedy choice is safe (proof idea).** Let $u$ be the unvisited vertex with the smallest dist. Any other route to $u$ leaves the visited set at some vertex $x$ with $dist[x]\\ge dist[u]$, then adds non-negative edges, so it costs at least $dist[u]$. Hence $dist[u]$ is final. The proof breaks exactly when an edge can be negative.","title":"Invariant"},{"t":"table","head":["Implementation","Find minimum","Total time","Best for"],"rows":[["array scan","$O(V)$ each, $V$ times","$O(V^2)$","dense graphs ($E\\approx V^2$)"],["binary min-heap","$O(\\log V)$ each","$O((V+E)\\log V)$","sparse graphs"],["BFS (all weights 1)","queue","$O(V+E)$","unweighted graphs"]]},{"t":"ex","level":"exam","title":"[ADDED] Distances table from a trace","problem":"Directed edges S→A 4, S→B 1, B→A 2, A→C 1, B→C 5, C→D 3. Distances from S?","asked":"All final distances.","idea":"Run Dijkstra; read the final row.","steps":["Visit S: A=4, B=1.","Visit B (1): A=3, C=6.","Visit A (3): C=4.","Visit C (4): D=7. Visit D."],"ans":"S 0, B 1, A 3, C 4, D 7.","mistake":"Keeping A=4 because S→A is a direct edge."}],"remember":["Visit smallest known distance; relax outgoing edges.","No negative edges. Cost $O((V+E)\\log V)$."],"quiz":[{"id":"gp-q3","concept":"Cost","type":"MCQ","stem":"Dijkstra with a min-heap runs in","options":["$O(V)$","$O(V^2)$ always","$O((V+E)\\log V)$","$O(VE)$"],"key":[2],"diff":"easy","explain":"Each edge relaxation may push into the heap.","why":{"A":"","B":"","C":"Correct.","D":""},"sec":"dij"},{"id":"gp-q4","concept":"Trace","type":"SA","stem":"Edges S→A 2, S→B 5, A→B 1: final distance to B?","num":{"ans":3,"tol":0},"diff":"easy","explain":"S→A→B = 3.","sec":"dij"},{"id":"gp-q20","concept":"Proof","type":"MCQ","stem":"Dijkstra's correctness proof needs","options":["a connected graph","non-negative edge weights","distinct weights","an undirected graph"],"key":[1],"diff":"easy","explain":"The invariant breaks with negative edges.","why":{"A":"unreachable vertices just stay ∞","B":"Correct.","C":"ties are fine","D":"directed graphs work"},"sec":"dij"},{"id":"gp-q21","concept":"Trace","type":"SA","stem":"Same graph as the worked example: distance to D?","num":{"ans":7,"tol":0},"diff":"easy","explain":"S→B→A→C→D = 1+2+1+3.","sec":"dij"}]},{"id":"bf","title":"Bellman-Ford and Floyd-Warshall","studying":"Two dynamic-programming shortest-path algorithms that accept negative edges, and how they detect a negative cycle.","why":"5 PYQs plus several comparison PYQs: properties, the negative-cycle test, the diagonal rule, and the $O(V^3)$ cost.","plain":"Bellman-Ford relaxes every edge $V-1$ times (one source). Floyd-Warshall tries every vertex as a middle stop (all pairs).","blocks":[{"t":"p","md":"**Bellman-Ford idea.** A shortest path that has no repeated vertex uses at most $V-1$ edges. So relax **every** edge once (a round), and repeat for $V-1$ rounds: after round $k$, every shortest path with at most $k$ edges is correct. This is **dynamic programming** on the number of edges, not a greedy rule."},{"t":"code","code":"def bellman_ford(n, edges, s):          # edges = [(u, v, w)]\n    dist = [float(\"inf\")] * n\n    dist[s] = 0\n    for _ in range(n - 1):               # V-1 rounds\n        for u, v, w in edges:\n            if dist[u] + w < dist[v]:    # relax\n                dist[v] = dist[u] + w\n    for u, v, w in edges:                # one extra round\n        if dist[u] + w < dist[v]:\n            return None                  # negative cycle reachable from s\n    return dist","lex":[],"title":"Bellman-Ford"},{"t":"p","md":"Lines 4-7 are the $V-1$ rounds (each does $E$ relaxations: total $O(VE)$). Lines 8-10 are the **negative-cycle test**: if one more relaxation **still lowers** a distance, then some cycle keeps lowering it, so a negative cycle exists."},{"t":"fig","graph":{"nodes":["S","A","B","C"],"edges":[["S","A",4],["S","B",5],["B","A",-3],["A","C",2],["B","C",6]],"directed":true,"W":460,"H":280,"alt":"bellman-ford graph","hlEdges":[2],"hlNodes":["B"],"pos":{"S":[50,140],"A":[200,50],"B":[200,230],"C":[360,140]}},"caption":"Graph used below: S→A 4, S→B 5, B→A −3, A→C 2, B→C 6. The negative edge is B→A."},{"t":"trace","head":["round","distances after the round"],"rows":[["1","S=0, A=2, B=5, C=4"],["2","S=0, A=2, B=5, C=4"],["3","S=0, A=2, B=5, C=4"]],"title":"Bellman-Ford rounds (it settles early)","stepper":true,"noteLast":false},{"t":"p","md":"Result: S=0, A=2 (via S→B→A, 5−3), B=5, C=4. The extra round changes nothing, so **no negative cycle**."},{"t":"co","kind":"warn","md":"**Detection rule (exam favourite).** After exactly $V-1$ rounds, if one more pass can still reduce a distance, a negative cycle is present. A negative **edge** alone is not a negative cycle, and \"several shortest paths exist\" says nothing about cycles.","title":"Negative cycle test"},{"t":"p","md":"**Floyd-Warshall idea.** Build a table $SP^k[i][j]$ = shortest distance from $i$ to $j$ using only the first $k$ vertices as intermediate stops. Either the best path avoids vertex $k$, or it goes $i\\to k\\to j$:"},{"t":"co","kind":"formula","md":"$SP^k[i,j]=\\min\\big(SP^{k-1}[i,j],\\;SP^{k-1}[i,k]+SP^{k-1}[k,j]\\big)$. Three nested loops over $k,i,j$: time $O(V^3)$, memory $O(V^2)$.","title":"Floyd-Warshall recurrence"},{"t":"code","code":"def floyd(d):                       # d[i][j] = edge weight, 0 on diagonal, inf if no edge\n    n = len(d)\n    for k in range(n):               # allow k as an intermediate vertex\n        for i in range(n):\n            for j in range(n):\n                if d[i][k] + d[k][j] < d[i][j]:\n                    d[i][j] = d[i][k] + d[k][j]\n    return d","lex":[],"title":"Floyd-Warshall"},{"t":"trace","head":["from \\ to","S","A","B","C"],"rows":[["S","0","2","5","4"],["A","∞","0","∞","2"],["B","∞","-3","0","-1"],["C","∞","∞","∞","0"]],"title":"Floyd-Warshall result for the same graph","stepper":false,"noteLast":false},{"t":"p","md":"**Diagonal test.** $d[i][i]$ starts at 0. If it ends **negative**, vertex $i$ lies on a cycle of negative total weight, so the graph has a negative cycle. (In the demo graph the diagonal is all 0.)"},{"t":"table","head":["Property","Bellman-Ford","Floyd-Warshall"],"rows":[["answers","one source to all","all pairs"],["negative edges","yes","yes"],["negative cycle","detects (extra round)","detects (negative diagonal)"],["time","$O(VE)$","$O(V^3)$"],["technique","dynamic programming","dynamic programming"],["disconnected graph","fine (unreachable = ∞)","fine"]]},{"t":"ex","level":"simple","title":"[ADDED] Detect a cycle","problem":"Edges S→A 1, A→B −3, B→A 1. Is there a negative cycle reachable from S?","asked":"Yes or no, and why.","idea":"Add the cycle weights.","steps":["The cycle A→B→A has weight −3+1 = −2 < 0.","Distances keep falling on every round."],"ans":"Yes. The extra relaxation round still lowers a distance.","mistake":"Saying no because only one edge is negative."},{"t":"ex","level":"exam","title":"[ADDED] Cost comparison","problem":"A graph has V=100 vertices and E=300 edges. Compare Bellman-Ford from one source with Floyd-Warshall.","asked":"Operation counts (order of magnitude).","idea":"$VE$ versus $V^3$.","steps":["Bellman-Ford: $100\\cdot300=30{,}000$.","Floyd-Warshall: $100^3=1{,}000{,}000$."],"ans":"Bellman-Ford is about 33 times cheaper for one source; Floyd-Warshall is for all pairs.","mistake":"Quoting Floyd-Warshall as $O(V^2)$."},{"t":"table","head":["Common mistake","Correction"],"rows":[["Floyd-Warshall is $O(V^2)$","$O(V^3)$"],["both are greedy","both are dynamic programming"],["Bellman-Ford fails on disconnected graphs","unreachable vertices simply stay ∞"],["negative edge means negative cycle","needs a cycle with negative total"]]},{"t":"frames","title":"[ADDED] Bellman-Ford when the edge order is unlucky (needs several rounds)","frames":[{"fig":{"graph":{"nodes":["S","A","B","C"],"edges":[["A","C",2],["B","A",-3],["S","A",4],["S","B",5],["B","C",6]],"directed":true,"W":460,"H":260,"alt":"bf","hlNodes":["S"],"pos":{"S":[50,140],"A":[200,50],"B":[200,230],"C":[360,140]}}},"text":"**Start.** d[S]=0, the rest ∞. Edge order used in every round: A→C(2), B→A(-3), S→A(4), S→B(5), B→C(6)."},{"fig":{"graph":{"nodes":["S","A","B","C"],"edges":[["A","C",2],["B","A",-3],["S","A",4],["S","B",5],["B","C",6]],"directed":true,"W":460,"H":260,"alt":"bf round","pos":{"S":[50,140],"A":[200,50],"B":[200,230],"C":[360,140]}}},"text":"**Round 1.** Relax all edges in order. S→A gives A=4; S→B gives B=5; B→C gives C=11. Distances: S=0, A=4, B=5, C=11."},{"fig":{"graph":{"nodes":["S","A","B","C"],"edges":[["A","C",2],["B","A",-3],["S","A",4],["S","B",5],["B","C",6]],"directed":true,"W":460,"H":260,"alt":"bf round","pos":{"S":[50,140],"A":[200,50],"B":[200,230],"C":[360,140]}}},"text":"**Round 2.** Relax all edges in order. A→C gives C=6; B→A gives A=2. Distances: S=0, A=2, B=5, C=6."},{"fig":{"graph":{"nodes":["S","A","B","C"],"edges":[["A","C",2],["B","A",-3],["S","A",4],["S","B",5],["B","C",6]],"directed":true,"W":460,"H":260,"alt":"bf round","pos":{"S":[50,140],"A":[200,50],"B":[200,230],"C":[360,140]}}},"text":"**Round 3.** Relax all edges in order. A→C gives C=4. Distances: S=0, A=2, B=5, C=4."},{"text":"**Check round.** One more pass: no edge improves, so there is no negative cycle."}]},{"t":"p","md":"Edge order matters for **how fast** the distances settle, never for the **final** answer: after $V-1$ rounds every order gives the same result."},{"t":"trace","head":["stage","d[1][2]","d[1][3]","d[2][1]","d[2][3]","d[3][1]","d[3][2]","improved"],"rows":[["direct edges only","4","11","∞","2","3","∞","-"],["allow stop 1","4","11","∞","2","3","7","3→2 via 1"],["allow stop 2","4","6","∞","2","3","7","1→3 via 2"],["allow stop 3","4","6","5","2","3","7","2→1 via 3"]],"title":"[ADDED] Floyd-Warshall on 3 vertices: the table after each allowed stop","stepper":true,"noteLast":false},{"t":"ex","level":"tricky","title":"[ADDED] Negative edge, no negative cycle","problem":"Edges S→A 2, S→B 3, B→A −2. Dijkstra and Bellman-Ford distance to A?","asked":"Two numbers.","idea":"Dijkstra finalises A before seeing B→A.","steps":["Dijkstra visits A (2) before B (3) and never revisits it: A=2.","Bellman-Ford relaxes B→A: A = 3−2 = 1."],"ans":"Dijkstra 2 (wrong), Bellman-Ford 1 (right).","mistake":"Believing a negative edge alone means \"no shortest path\"."}],"remember":["BF: $V-1$ rounds, extra round detects a negative cycle, $O(VE)$.","FW: $O(V^3)$, negative diagonal = negative cycle."],"quiz":[{"id":"gp-q5","concept":"Cost","type":"MCQ","stem":"Floyd-Warshall time complexity","options":["$O(V)$","$O(V^2)$","$O(V^3)$","$O(VE)$"],"key":[2],"diff":"easy","explain":"Three nested loops.","why":{"A":"","B":"","C":"Correct.","D":""},"sec":"bf"},{"id":"gp-q6","concept":"Detect","type":"MCQ","stem":"A negative value on the Floyd-Warshall diagonal means","options":["negative edge","negative cycle","disconnected","acyclic"],"key":[1],"diff":"easy","explain":"A path from i back to i with negative cost.","why":{"A":"","B":"Correct.","C":"","D":""},"sec":"bf"},{"id":"gp-q22","concept":"FW","type":"SA","stem":"Floyd-Warshall on 1→2 (4), 1→3 (11), 2→3 (2), 3→1 (3): final d[1][3]?","num":{"ans":6,"tol":0},"diff":"easy","explain":"1→2→3.","sec":"bf"},{"id":"gp-q23","concept":"BF rounds","type":"SA","stem":"How many relaxation rounds does Bellman-Ford perform on a graph with 6 vertices (before the check)?","num":{"ans":5,"tol":0},"diff":"easy","explain":"$V-1$.","sec":"bf"}]},{"id":"mst","title":"Minimum spanning trees: cut and cycle rules, Prim, Kruskal","studying":"How to connect all vertices with the smallest total edge weight, and which edges must or must not be in it.","why":"20 PYQs (65 marks): Prim order, MST weight, counting MSTs, and the cut and cycle property statements. This is the biggest idea of the topic.","plain":"A spanning tree joins all $V$ vertices using $V-1$ edges and no cycle. The MST is the one with the smallest total weight. Greedy works: always take the cheapest safe edge.","blocks":[{"t":"p","md":"A **spanning tree** of a connected graph uses all vertices and exactly $V-1$ edges with **no cycle**. Among all spanning trees, the **minimum spanning tree (MST, MCST)** has the smallest total weight. If all edge weights are distinct the MST is **unique**; with ties there can be several (all with the same total weight)."},{"t":"co","kind":"formula","md":"**Cut property.** Split the vertices into two non-empty groups $X$ and $Y$. The **lightest edge crossing** between $X$ and $Y$ belongs to some MST (to **every** MST if weights are distinct). **Cycle property.** In any cycle, the **heaviest** edge is in no MST (when it is strictly heavier than the others, or weights are distinct).","title":"The two rules"},{"t":"co","kind":"warn","md":"**What is not guaranteed.** The lightest edge between $X$ and $Y$ need **not** lie on every path from $s$ to $t$ (other routes exist). The lightest edge of a cycle need not be in the MST. The heaviest edge of the whole graph is excluded only if it is not a bridge (a bridge must be in every spanning tree).","title":"Typical wrong statements"},{"t":"co","kind":"formula","md":"**Prim's algorithm.** Start with one vertex. Repeatedly add the cheapest edge that joins a vertex **inside** the tree to a vertex **outside** it. Stop after $V-1$ edges. It does **not** sort all edges first. The starting vertex changes the visiting order but not the total weight.","title":"Prim"},{"t":"code","code":"import heapq\n\ndef prim(adj, s):                    # adj[u] = list of (v, w)\n    in_tree = {s}\n    heap = [(w, v) for v, w in adj[s]]\n    heapq.heapify(heap)\n    total = 0\n    while heap:\n        w, v = heapq.heappop(heap)   # cheapest edge leaving the tree\n        if v in in_tree:\n            continue\n        in_tree.add(v)\n        total += w\n        for x, wx in adj[v]:\n            if x not in in_tree:\n                heapq.heappush(heap, (wx, x))\n    return total","lex":[],"title":"Prim with a min-heap (same idea as Dijkstra, but keyed by edge weight)"},{"t":"p","md":"The only difference from Dijkstra: Prim keys the heap by the **single edge weight** (line 9 pops $w$), while Dijkstra keys it by the **total distance from the source**. Both cost $O((V+E)\\log V)$ with a heap."},{"t":"frames","title":"Prim on a 6-vertex graph, start A","frames":[{"fig":{"graph":{"nodes":["A","B","C","D","E","F"],"edges":[["A","B",4],["A","C",2],["B","C",1],["B","D",5],["C","D",8],["C","E",10],["D","E",2],["D","F",6],["E","F",3]],"directed":false,"W":500,"H":260,"alt":"prim start","hlNodes":["A"],"pos":{"A":[50,60],"B":[180,30],"C":[150,190],"D":[320,60],"E":[330,210],"F":[470,130]}}},"text":"**Start.** Choose A as the first vertex (the tree so far = {A})."},{"fig":{"graph":{"nodes":["A","B","C","D","E","F"],"edges":[["A","B",4],["A","C",2],["B","C",1],["B","D",5],["C","D",8],["C","E",10],["D","E",2],["D","F",6],["E","F",3]],"directed":false,"W":500,"H":260,"alt":"prim 1","hlEdges":[1],"hlNodes":["A","C"],"pos":{"A":[50,60],"B":[180,30],"C":[150,190],"D":[320,60],"E":[330,210],"F":[470,130]}}},"text":"**Step 1.** Look at every edge from the tree to a vertex outside it; the cheapest is **A–C (2)**. Add vertex **C**. Tree weight so far: 2."},{"fig":{"graph":{"nodes":["A","B","C","D","E","F"],"edges":[["A","B",4],["A","C",2],["B","C",1],["B","D",5],["C","D",8],["C","E",10],["D","E",2],["D","F",6],["E","F",3]],"directed":false,"W":500,"H":260,"alt":"prim 2","hlEdges":[1,2],"hlNodes":["A","C","B"],"pos":{"A":[50,60],"B":[180,30],"C":[150,190],"D":[320,60],"E":[330,210],"F":[470,130]}}},"text":"**Step 2.** Look at every edge from the tree to a vertex outside it; the cheapest is **C–B (1)**. Add vertex **B**. Tree weight so far: 3."},{"fig":{"graph":{"nodes":["A","B","C","D","E","F"],"edges":[["A","B",4],["A","C",2],["B","C",1],["B","D",5],["C","D",8],["C","E",10],["D","E",2],["D","F",6],["E","F",3]],"directed":false,"W":500,"H":260,"alt":"prim 3","hlEdges":[1,2,3],"hlNodes":["A","C","B","D"],"pos":{"A":[50,60],"B":[180,30],"C":[150,190],"D":[320,60],"E":[330,210],"F":[470,130]}}},"text":"**Step 3.** Look at every edge from the tree to a vertex outside it; the cheapest is **B–D (5)**. Add vertex **D**. Tree weight so far: 8."},{"fig":{"graph":{"nodes":["A","B","C","D","E","F"],"edges":[["A","B",4],["A","C",2],["B","C",1],["B","D",5],["C","D",8],["C","E",10],["D","E",2],["D","F",6],["E","F",3]],"directed":false,"W":500,"H":260,"alt":"prim 4","hlEdges":[1,2,3,6],"hlNodes":["A","C","B","D","E"],"pos":{"A":[50,60],"B":[180,30],"C":[150,190],"D":[320,60],"E":[330,210],"F":[470,130]}}},"text":"**Step 4.** Look at every edge from the tree to a vertex outside it; the cheapest is **D–E (2)**. Add vertex **E**. Tree weight so far: 10."},{"fig":{"graph":{"nodes":["A","B","C","D","E","F"],"edges":[["A","B",4],["A","C",2],["B","C",1],["B","D",5],["C","D",8],["C","E",10],["D","E",2],["D","F",6],["E","F",3]],"directed":false,"W":500,"H":260,"alt":"prim 5","hlEdges":[1,2,3,6,8],"hlNodes":["A","C","B","D","E","F"],"pos":{"A":[50,60],"B":[180,30],"C":[150,190],"D":[320,60],"E":[330,210],"F":[470,130]}}},"text":"**Step 5.** Look at every edge from the tree to a vertex outside it; the cheapest is **E–F (3)**. Add vertex **F**. Tree weight so far: 13."}]},{"t":"p","md":"Visiting order: **A, C, B, D, E, F**. Total weight **13**. Edges taken: A–C(2), C–B(1), B–D(5), D–E(2), E–F(3)."},{"t":"co","kind":"formula","md":"**Kruskal's algorithm.** Sort all edges by weight. Go through them in order and add an edge if it does **not** create a cycle (check with disjoint sets, next section). Stop at $V-1$ edges. Time $O(E\\log E)$.","title":"Kruskal"},{"t":"trace","head":["#","edge","weight","decision"],"rows":[["1","B–C","1","take"],["2","A–C","2","take"],["3","D–E","2","take"],["4","E–F","3","take"],["5","A–B","4","skip (cycle)"],["6","B–D","5","take"],["7","D–F","6","skip (cycle)"],["8","C–D","8","skip (cycle)"],["9","C–E","10","skip (cycle)"]],"title":"Kruskal on the same graph (total 13)","stepper":true,"noteLast":false},{"t":"table","head":["Prim","Kruskal"],"rows":[["grows one tree","grows a forest that merges"],["looks at edges leaving the tree","looks at edges in sorted order"],["no global sort","sorts all edges first"],["needs a heap or array","needs disjoint sets (DSU)"],["same total weight","same total weight"]]},{"t":"p","md":"**Counting MSTs with ties.** Group edges of equal weight. Take as many as possible from each group without making a cycle; every different choice of valid edges gives a different MST. Example (PYQ Aug 2026): triangle a, b, c all weight 2, plus $b$–$d$ and $c$–$d$ of weight 4. An MST needs 2 of the 3 triangle edges (3 ways) and one of the two weight-4 edges (2 ways): $3\\times2=6$ MSTs of weight $2+2+4=8$."},{"t":"p","md":"**Largest possible MST weight** (PYQ): in $K_5$ with weights 1 to 10, to make the MST heavy, make the cheapest edges form cycles. The six lightest edges (1 to 6) on four vertices include a triangle 1-2-3, so Kruskal takes 1, 2 then 4 (skipping 3). The fifth vertex joins with its cheapest edge, 7. Total $1+2+4+7=14$."},{"t":"ex","level":"simple","title":"[ADDED] One MST by Kruskal","problem":"Edges: P–Q 3, Q–R 1, P–R 2. Find the MST weight.","asked":"Total weight.","idea":"Sort and skip cycles.","steps":["Sorted: Q–R 1, P–R 2, P–Q 3.","Take Q–R, take P–R, skip P–Q (cycle)."],"ans":"3","mistake":"Adding all three edges."},{"t":"ex","level":"exam","title":"[ADDED] Why the cut property is safe","problem":"Vertices {a,b} and {c,d}. Edges across: a–c 5, a–d 3, b–c 4. Which must be in the MST (distinct weights)?","asked":"One edge.","idea":"Lightest crossing edge.","steps":["Crossing weights are 5, 3, 4.","The smallest is a–d (3)."],"ans":"a–d","mistake":"Picking the lightest edge overall regardless of the cut (it may not cross)."},{"t":"ex","level":"tricky","title":"[ADDED] Statement check","problem":"\"The heaviest edge of the graph is never in any MST.\" True?","asked":"True or false with a counter-example.","idea":"Think of a bridge.","steps":["Path P–Q (1), Q–R (9) is a tree.","Q–R is heaviest but the only way to reach R."],"ans":"False. A bridge is in every spanning tree.","mistake":"Applying the cycle property to an edge that lies on no cycle."},{"t":"table","head":["Common mistake","Correction"],"rows":[["Prim sorts all edges first","that is Kruskal"],["start vertex changes the MST weight","only the order; weight is the same"],["a lightest edge across a cut is on every path","only on the MST (distinct weights)"],["two MSTs can differ in weight","all MSTs have the same weight"],["spanning tree has $V$ edges","$V-1$ edges"]]},{"t":"frames","title":"[ADDED] Kruskal step by step (red edges = taken)","frames":[{"fig":{"graph":{"nodes":["P","Q","R","S","T"],"edges":[["P","Q",4],["P","R",1],["Q","R",2],["Q","S",5],["R","S",8],["R","T",3],["S","T",6]],"directed":false,"W":500,"H":260,"alt":"kruskal start","pos":{"P":[50,60],"Q":[230,40],"R":[150,200],"S":[400,60],"T":[360,220]}}},"text":"**Start.** Sort the edges: P–R(1), Q–R(2), R–T(3), P–Q(4), Q–S(5), S–T(6), R–S(8). Every vertex is its own group."},{"fig":{"graph":{"nodes":["P","Q","R","S","T"],"edges":[["P","Q",4],["P","R",1],["Q","R",2],["Q","S",5],["R","S",8],["R","T",3],["S","T",6]],"directed":false,"W":500,"H":260,"alt":"kruskal","hlEdges":[1],"pos":{"P":[50,60],"Q":[230,40],"R":[150,200],"S":[400,60],"T":[360,220]}}},"text":"**P–R (1):** P and R are in different groups, so **take it**. Total 1."},{"fig":{"graph":{"nodes":["P","Q","R","S","T"],"edges":[["P","Q",4],["P","R",1],["Q","R",2],["Q","S",5],["R","S",8],["R","T",3],["S","T",6]],"directed":false,"W":500,"H":260,"alt":"kruskal","hlEdges":[1,2],"pos":{"P":[50,60],"Q":[230,40],"R":[150,200],"S":[400,60],"T":[360,220]}}},"text":"**Q–R (2):** Q and R are in different groups, so **take it**. Total 3."},{"fig":{"graph":{"nodes":["P","Q","R","S","T"],"edges":[["P","Q",4],["P","R",1],["Q","R",2],["Q","S",5],["R","S",8],["R","T",3],["S","T",6]],"directed":false,"W":500,"H":260,"alt":"kruskal","hlEdges":[1,2,5],"pos":{"P":[50,60],"Q":[230,40],"R":[150,200],"S":[400,60],"T":[360,220]}}},"text":"**R–T (3):** R and T are in different groups, so **take it**. Total 6."},{"fig":{"graph":{"nodes":["P","Q","R","S","T"],"edges":[["P","Q",4],["P","R",1],["Q","R",2],["Q","S",5],["R","S",8],["R","T",3],["S","T",6]],"directed":false,"W":500,"H":260,"alt":"kruskal","hlEdges":[1,2,5],"pos":{"P":[50,60],"Q":[230,40],"R":[150,200],"S":[400,60],"T":[360,220]}}},"text":"**P–Q (4):** P and Q are already connected, so this edge would close a cycle: **skip**."},{"fig":{"graph":{"nodes":["P","Q","R","S","T"],"edges":[["P","Q",4],["P","R",1],["Q","R",2],["Q","S",5],["R","S",8],["R","T",3],["S","T",6]],"directed":false,"W":500,"H":260,"alt":"kruskal","hlEdges":[1,2,5,3],"pos":{"P":[50,60],"Q":[230,40],"R":[150,200],"S":[400,60],"T":[360,220]}}},"text":"**Q–S (5):** Q and S are in different groups, so **take it**. Total 11."},{"text":"**Done** after $V-1=4$ edges. MST weight **11**."}]},{"t":"table","head":["Statement type","Rule to use","Typical answer"],"rows":[["\"must be in the MST\"","cut property (distinct weights)","lightest crossing edge"],["\"cannot be in the MST\"","cycle property","heaviest edge of some cycle"],["\"is the MST unique?\"","distinct weights ⟹ yes; ties: count choices","multiply choices per tie group"],["\"order of vertices in Prim\"","cheapest edge leaving the tree each step","grow from the start vertex"],["\"MST weight\"","Kruskal","sum of $V-1$ taken edges"]]},{"t":"ex","level":"exam","title":"[ADDED] Counting MSTs","problem":"Square P–Q, Q–R, R–S, S–P all weight 1, plus diagonal P–R weight 1. How many MSTs?","asked":"A count.","idea":"Every spanning tree has weight 3; count spanning trees.","steps":["All 5 edges weigh 1, so every spanning tree is an MST.","A 4-cycle with one chord has 8 spanning trees."],"ans":"8","mistake":"Counting only the 4 trees that drop one side of the square."}],"remember":["Cut property: lightest crossing edge is in the MST.","Cycle property: heaviest edge of a cycle is out.","Prim: tree grows by cheapest outgoing edge. Kruskal: sorted, skip cycles."],"quiz":[{"id":"gp-q7","concept":"Kruskal","type":"SA","stem":"Edges P–Q 3, Q–R 1, P–R 2: MST weight?","num":{"ans":3,"tol":0},"diff":"easy","explain":"1+2.","sec":"mst"},{"id":"gp-q8","concept":"Prim","type":"MCQ","stem":"Prim first","options":["sorts all edges","picks the cheapest edge leaving the tree","adds the heaviest edge","removes cycles afterwards"],"key":[1],"diff":"easy","explain":"Grows from a start vertex.","why":{"A":"that is Kruskal","B":"Correct.","C":"","D":""},"sec":"mst"},{"id":"gp-q24","concept":"Kruskal","type":"SA","stem":"Edges P–Q 4, P–R 1, Q–R 2, Q–S 5, R–S 8, R–T 3, S–T 6: MST weight?","num":{"ans":11,"tol":0},"diff":"easy","explain":"1+2+3+5.","sec":"mst"},{"id":"gp-q25","concept":"Count","type":"SA","stem":"Square with one diagonal, all 5 edges weight 1: number of MSTs?","num":{"ans":8,"tol":0},"diff":"hard","explain":"Every spanning tree is minimal; there are 8.","sec":"mst"}]},{"id":"dsu","title":"Disjoint Set Union (union-find)","studying":"The data structure Kruskal uses to test \"are these two vertices already connected?\"","why":"1 PYQ (4 marks) tracing FindSet on a parent array; also needed to understand Kruskal.","plain":"Each set is a tree of parent pointers. FindSet follows parents to the root; UnionSet makes one root point to the other.","blocks":[{"t":"p","md":"A **disjoint set union** keeps vertices in non-overlapping groups. `Component[v]` stores the **parent** of $v$; a root has `Component[v] == v`. Two operations: **FindSet(u)** returns the root of $u$'s group; **UnionSet(u,v)** joins the two groups."},{"t":"code","code":"Component = list(range(n))         # every vertex starts as its own root\n\ndef FindSet(u):\n    if Component[u] == u:            # u is a root\n        return u\n    return FindSet(Component[u])     # follow the parent upward\n\ndef UnionSet(u, v):\n    x = FindSet(u)\n    y = FindSet(v)\n    if x != y:                       # different groups\n        Component[y] = x             # attach root y under root x","lex":[],"title":"The pseudocode from the PYQ"},{"t":"p","md":"Line 6 follows the parent chain; each recursive call moves one step up the tree. The chain length is the **depth** of $u$. Line 12 joins two groups by hanging one root under the other."},{"t":"trace","head":["v","0","1","2","3","4","5","6","7"],"rows":[["Component[v]","0","1","2","1","3","4","3","5"]],"title":"The PYQ array","stepper":false,"noteLast":false},{"t":"trace","head":["call","vertex","Component[vertex]","meaning"],"rows":[["1","7","5","7 is not a root, go to 5"],["2","5","4","go to 4"],["3","4","3","go to 3"],["4","3","1","go to 1"],["5","1","1","root found"]],"title":"FindSet(7) trace: result 1","stepper":true,"noteLast":false},{"t":"co","kind":"tip","md":"**Speed-ups (not in the PYQ code).** *Path compression* (set `Component[u]` to the root while returning) and *union by size* make operations almost constant time. Without them a long chain makes FindSet $O(n)$.","title":"Beyond the pseudocode"},{"t":"ex","level":"simple","title":"[ADDED] Trace a union","problem":"Start with 5 singletons. UnionSet(0,1), UnionSet(1,2). Final Component array?","asked":"The array.","idea":"Attach the second root under the first.","steps":["UnionSet(0,1): FindSet(0)=0, FindSet(1)=1, so Component[1]=0.","UnionSet(1,2): FindSet(1)=0, FindSet(2)=2, so Component[2]=0."],"ans":"[0,0,0,3,4]","mistake":"Writing Component[1]=2 (wrong direction)."},{"t":"table","head":["Common mistake","Correction"],"rows":[["returning Component[u] instead of the root","follow parents until Component[u]==u"],["stopping after one step","keep following the chain"],["thinking union copies elements","it only changes one parent pointer"]]},{"t":"frames","title":"[ADDED] Five unions traced with the PYQ pseudocode","frames":[{"text":"**Start.** Component = [0, 1, 2, 3, 4, 5]: every vertex is its own root."},{"text":"**UnionSet(0, 1):** FindSet(0) = 0, FindSet(1) = 1. Set Component[1] = 0. Component = `[0, 0, 2, 3, 4, 5]`."},{"text":"**UnionSet(2, 3):** FindSet(2) = 2, FindSet(3) = 3. Set Component[3] = 2. Component = `[0, 0, 2, 2, 4, 5]`."},{"text":"**UnionSet(1, 3):** FindSet(1) = 0, FindSet(3) = 2. Set Component[2] = 0. Component = `[0, 0, 0, 2, 4, 5]`."},{"text":"**UnionSet(4, 5):** FindSet(4) = 4, FindSet(5) = 5. Set Component[5] = 4. Component = `[0, 0, 0, 2, 4, 4]`."},{"text":"**UnionSet(3, 5):** FindSet(3) = 0, FindSet(5) = 4. Set Component[4] = 0. Component = `[0, 0, 0, 2, 0, 4]`."},{"text":"**Result.** FindSet(5): 5 → 4 → 0, root **0**. All six vertices are now in one group."}]},{"t":"co","kind":"tip","md":"**DSU inside Kruskal.** For each sorted edge $(u,v)$: if FindSet(u) ≠ FindSet(v) take the edge and UnionSet(u, v); otherwise skip it (cycle).","title":"Where it is used"}],"remember":["Root: Component[v]==v. FindSet follows parents to the root."],"quiz":[{"id":"gp-q9","concept":"Find","type":"SA","stem":"Component=[0,0,1,2]. FindSet(3)?","num":{"ans":0,"tol":0},"diff":"easy","explain":"3→2→1→0.","sec":"dsu"},{"id":"gp-q26","concept":"Union","type":"SA","stem":"After UnionSet(0,1), (2,3), (1,3), (4,5), (3,5) with the PYQ code (start Component[i]=i), what is Component[5]?","num":{"ans":4,"tol":0},"diff":"easy","explain":"UnionSet(4,5) set Component[5] = 4; later unions change only roots.","sec":"dsu"}]},{"id":"hub","title":"Compare, connect and revise: the whole topic on one page","studying":"All five ideas with the rule, cost and trap for each.","why":"PYQs mix them: you must pick the right algorithm and know its limits.","plain":"One table to choose the algorithm, one of costs, one of traps, three mnemonics.","blocks":[{"t":"fig","svg":"<svg viewBox=\"0 0 700 400\" role=\"img\" aria-label=\"concept map\" style=\"max-width:700px\"><line x1=\"350\" y1=\"200\" x2=\"115\" y2=\"55\" stroke=\"#2f6fdf\" stroke-width=\"2.4\" opacity=\".7\"/><rect x=\"30\" y=\"35\" width=\"170\" height=\"70\" rx=\"10\" fill=\"color-mix(in srgb,#2f6fdf 10%,var(--card))\" stroke=\"#2f6fdf\" stroke-width=\"1.8\"/><text x=\"115\" y=\"51\" text-anchor=\"middle\" font-size=\"12\" font-weight=\"700\" fill=\"var(--ink)\">Dijkstra</text><text x=\"115\" y=\"66\" text-anchor=\"middle\" font-size=\"10.5\" fill=\"var(--mute)\">non-negative weights</text><text x=\"115\" y=\"80\" text-anchor=\"middle\" font-size=\"10.5\" fill=\"var(--mute)\">smallest known distance</text><text x=\"115\" y=\"94\" text-anchor=\"middle\" font-size=\"10.5\" fill=\"var(--mute)\">$O((V+E)\\log V)$</text><line x1=\"350\" y1=\"200\" x2=\"585\" y2=\"55\" stroke=\"#1c9a6c\" stroke-width=\"2.4\" opacity=\".7\"/><rect x=\"500\" y=\"35\" width=\"170\" height=\"70\" rx=\"10\" fill=\"color-mix(in srgb,#1c9a6c 10%,var(--card))\" stroke=\"#1c9a6c\" stroke-width=\"1.8\"/><text x=\"585\" y=\"51\" text-anchor=\"middle\" font-size=\"12\" font-weight=\"700\" fill=\"var(--ink)\">Bellman-Ford</text><text x=\"585\" y=\"66\" text-anchor=\"middle\" font-size=\"10.5\" fill=\"var(--mute)\">V-1 rounds</text><text x=\"585\" y=\"80\" text-anchor=\"middle\" font-size=\"10.5\" fill=\"var(--mute)\">extra round = cycle</text><text x=\"585\" y=\"94\" text-anchor=\"middle\" font-size=\"10.5\" fill=\"var(--mute)\">$O(VE)$</text><line x1=\"350\" y1=\"200\" x2=\"115\" y2=\"325\" stroke=\"#c9811a\" stroke-width=\"2.4\" opacity=\".7\"/><rect x=\"30\" y=\"305\" width=\"170\" height=\"70\" rx=\"10\" fill=\"color-mix(in srgb,#c9811a 10%,var(--card))\" stroke=\"#c9811a\" stroke-width=\"1.8\"/><text x=\"115\" y=\"321\" text-anchor=\"middle\" font-size=\"12\" font-weight=\"700\" fill=\"var(--ink)\">Floyd-Warshall</text><text x=\"115\" y=\"336\" text-anchor=\"middle\" font-size=\"10.5\" fill=\"var(--mute)\">all pairs</text><text x=\"115\" y=\"350\" text-anchor=\"middle\" font-size=\"10.5\" fill=\"var(--mute)\">negative diagonal</text><text x=\"115\" y=\"364\" text-anchor=\"middle\" font-size=\"10.5\" fill=\"var(--mute)\">$O(V^3)$</text><line x1=\"350\" y1=\"200\" x2=\"585\" y2=\"325\" stroke=\"#b04a8f\" stroke-width=\"2.4\" opacity=\".7\"/><rect x=\"500\" y=\"305\" width=\"170\" height=\"70\" rx=\"10\" fill=\"color-mix(in srgb,#b04a8f 10%,var(--card))\" stroke=\"#b04a8f\" stroke-width=\"1.8\"/><text x=\"585\" y=\"321\" text-anchor=\"middle\" font-size=\"12\" font-weight=\"700\" fill=\"var(--ink)\">MST</text><text x=\"585\" y=\"336\" text-anchor=\"middle\" font-size=\"10.5\" fill=\"var(--mute)\">cut property</text><text x=\"585\" y=\"350\" text-anchor=\"middle\" font-size=\"10.5\" fill=\"var(--mute)\">cycle property</text><text x=\"585\" y=\"364\" text-anchor=\"middle\" font-size=\"10.5\" fill=\"var(--mute)\">Prim, Kruskal</text><line x1=\"350\" y1=\"200\" x2=\"350\" y2=\"350\" stroke=\"#d0463b\" stroke-width=\"2.4\" opacity=\".7\"/><rect x=\"265\" y=\"330\" width=\"170\" height=\"70\" rx=\"10\" fill=\"color-mix(in srgb,#d0463b 10%,var(--card))\" stroke=\"#d0463b\" stroke-width=\"1.8\"/><text x=\"350\" y=\"346\" text-anchor=\"middle\" font-size=\"12\" font-weight=\"700\" fill=\"var(--ink)\">DSU</text><text x=\"350\" y=\"361\" text-anchor=\"middle\" font-size=\"10.5\" fill=\"var(--mute)\">FindSet to root</text><text x=\"350\" y=\"375\" text-anchor=\"middle\" font-size=\"10.5\" fill=\"var(--mute)\">UnionSet</text><text x=\"350\" y=\"389\" text-anchor=\"middle\" font-size=\"10.5\" fill=\"var(--mute)\">Kruskal helper</text><ellipse cx=\"350\" cy=\"200\" rx=\"78\" ry=\"30\" fill=\"#fff1a1\" stroke=\"#c9811a\" stroke-width=\"2\"/><text x=\"350\" y=\"205\" text-anchor=\"middle\" font-size=\"13\" font-weight=\"700\" fill=\"#222\">Graphs</text></svg>","caption":"Concept map."},{"t":"table","head":["Need","Use","Weights","Time","Technique"],"rows":[["one source, non-negative","Dijkstra","$\\ge0$","$O((V+E)\\log V)$","greedy"],["one source, negative edges","Bellman-Ford","any (no neg. cycle)","$O(VE)$","DP"],["all pairs","Floyd-Warshall","any (no neg. cycle)","$O(V^3)$","DP"],["all pairs, equal weights","BFS from every vertex","equal","$O(V(V+E))$","BFS"],["minimum spanning tree","Prim or Kruskal","any","$O((V+E)\\log V)$ / $O(E\\log E)$","greedy"]]},{"t":"table","head":["Rule","Statement"],"rows":[["cut property","lightest edge across any cut is in the MST (distinct weights)"],["cycle property","heaviest edge of a cycle is in no MST"],["spanning tree size","$V-1$ edges, no cycle"],["MST weight","same for every MST"],["relaxation","if dist[u]+w < dist[v] then lower dist[v]"],["negative cycle","extra Bellman-Ford round improves, or FW diagonal < 0"]]},{"t":"table","head":["Common mistake","Correction"],"rows":[["shortest = fewest vertices","smallest total weight"],["Dijkstra with negative edges","not guaranteed; use Bellman-Ford"],["Floyd-Warshall is $O(V^2)$","$O(V^3)$"],["Prim sorts all edges","Kruskal does"],["lightest cycle edge is in the MST","heaviest is out"],["MSTs with ties have different weights","same weight, maybe different trees"]]},{"t":"co","kind":"tip","md":"Mnemonics: **\"Smallest Distance, Then Relax\"** (Dijkstra). **\"V minus one, plus one\"** (Bellman-Ford rounds and the check). **\"Light cut in, heavy cycle out\"** (MST).","title":"Remember these"},{"t":"co","kind":"remember","md":"Revision: Dijkstra greedy non-negative; BF and FW are DP and detect negative cycles; MST by cut and cycle rules; Prim grows a tree, Kruskal sorts edges; DSU follows parents.","title":"One-line summary"}],"remember":["Pick the algorithm by: weights, single source or all pairs."],"quiz":[{"id":"gp-q12","concept":"Choose","type":"MCQ","stem":"Single source, some negative edges, no negative cycle:","options":["Dijkstra","Bellman-Ford","Prim","BFS"],"key":[1],"diff":"easy","explain":"Bellman-Ford allows negative edges.","why":{"A":"","B":"Correct.","C":"","D":""},"sec":"hub"},{"id":"gp-q13","concept":"MST","type":"SA","stem":"A graph has 8 vertices. How many edges in a spanning tree?","num":{"ans":7,"tol":0},"diff":"easy","explain":"$V-1$.","sec":"hub"},{"id":"gp-q14","concept":"Cut","type":"MCQ","stem":"Lightest edge across a cut with distinct weights is","options":["never in the MST","always in the MST","in the MST only sometimes","on every path"],"key":[1],"diff":"easy","explain":"Cut property.","why":{"A":"","B":"Correct.","C":"","D":""},"sec":"hub"}]}],"patterns":[{"name":"Dijkstra: visiting order, distances, statements","first":"Visit the smallest known distance, relax outgoing edges, apply the tie rule.","ids":["6406531338308","6406532035094","640653690085","640653771111","640653854170","6406531021256","6406531172982","6406532180374","640653586780","640653351968"]},{"name":"Bellman-Ford and Floyd-Warshall facts","first":"Negative edges ok, negative cycle detected by an extra round or a negative diagonal; both are DP.","ids":["6406532035095","6406532180376","640653771112","6406531338318","6406531172992"]},{"name":"Which shortest-path algorithm, and what does it cost","first":"Match algorithm to weights and question: single source or all pairs.","ids":["640653586779","640653854171","6406531021255","6406531021261","640653351969","640653690086"]},{"name":"MST: Prim order, weight, counting, cut and cycle statements","first":"Kruskal for the weight, tie groups for the count, cut/cycle for statements.","ids":["6406531338309","6406532180375","640653586782","640653690088","640653351970","640653771113","640653854173","6406532035096","640653351971","640653771114","6406531021258","6406531338321","6406532035097","6406532180377","640653586781","640653690087","640653854172","6406531021257","6406531172997","6406531172998"]},{"name":"DSU: FindSet on a parent array","first":"Follow parents until Component[u]==u.","ids":["6406531021260"]}],"pyqs":[],"practice":[],"remember":{"facts":["Relax: if dist[u]+w < dist[v], lower dist[v].","Dijkstra: smallest known distance; no negative edges; $O((V+E)\\log V)$.","Bellman-Ford: $V-1$ rounds; extra round detects negative cycle; $O(VE)$.","Floyd-Warshall: all pairs, $O(V^3)$, negative diagonal = negative cycle.","MST: $V-1$ edges; cut property in, cycle property out; Prim grows a tree, Kruskal sorts.","DSU: follow parents to the root."],"triggers":[["\"order in which vertices are visited\" (Dijkstra)","smallest distance, tie rule"],["\"MST weight\"","Kruskal"],["\"number of MSTs\"","tie groups"],["\"negative edges\"","Bellman-Ford / Floyd-Warshall"],["\"FindSet\"","follow parents"],["\"greedy\" statement","Dijkstra, Prim, Kruskal yes; BF, FW no"]],"traps":["Treating a negative edge as a negative cycle.","Saying Floyd-Warshall is $O(V^2)$.","Mixing Prim and Kruskal.","Ignoring the tie rule.","Applying the cycle property to a bridge."],"hooks":["Smallest Distance, Then Relax.","V minus one, plus one.","Light cut in, heavy cycle out."],"moves":[["Dijkstra order","table: visit, relax, tie rule","4 min","distances final"],["MST weight","Kruskal sort and skip cycles","3 min","$V-1$ edges taken"],["count MSTs","multiply choices per tie group","3 min","brute force on small graphs"],["statement check","tiny counter-example","2 min","cut/cycle rules"],["FindSet","follow parent chain","1 min","ends at a root"]]},"formulas":[{"name":"Relaxation","tex":"d[v]\\leftarrow\\min(d[v],\\,d[u]+w)","cond":"edge $u\\to v$ of weight $w$"},{"name":"Dijkstra with heap","tex":"O((V+E)\\log V)","cond":"non-negative weights"},{"name":"Bellman-Ford","tex":"O(VE)","cond":"$V-1$ rounds plus one check round"},{"name":"Floyd-Warshall","tex":"SP^k[i,j]=\\min(SP^{k-1}[i,j],\\,SP^{k-1}[i,k]+SP^{k-1}[k,j])","cond":"time $O(V^3)$"},{"name":"Spanning tree edges","tex":"V-1","cond":"connected graph with $V$ vertices"}],"flash":[{"id":"gp-f1","kind":"concept","front":"Dijkstra picks next","back":"The unvisited vertex with the smallest known distance"},{"id":"gp-f2","kind":"trap","front":"Dijkstra with negative edges","back":"Not guaranteed (it never reconsiders a visited vertex)"},{"id":"gp-f3","kind":"concept","front":"Bellman-Ford negative cycle test","back":"An extra round after V-1 still relaxes an edge"},{"id":"gp-f4","kind":"formula","front":"Floyd-Warshall time","back":"$O(V^3)$"},{"id":"gp-f5","kind":"concept","front":"Floyd-Warshall negative diagonal","back":"Negative cycle"},{"id":"gp-f6","kind":"concept","front":"Cut property","back":"Lightest edge across a cut is in the MST (distinct weights)"},{"id":"gp-f7","kind":"concept","front":"Cycle property","back":"Heaviest edge of a cycle is in no MST"},{"id":"gp-f8","kind":"trap","front":"Prim sorts all edges first?","back":"No: that is Kruskal"},{"id":"gp-f9","kind":"concept","front":"Spanning tree edges","back":"$V-1$"},{"id":"gp-f10","kind":"trap","front":"Bellman-Ford greedy?","back":"No: dynamic programming"},{"id":"gp-f11","kind":"concept","front":"Dijkstra invariant","back":"The smallest unvisited distance is already final (needs non-negative weights)"},{"id":"gp-f12","kind":"formula","front":"Dijkstra with an array","back":"$O(V^2)$"},{"id":"gp-f13","kind":"concept","front":"Bellman-Ford edge order","back":"Changes speed, not the final answer"},{"id":"gp-f14","kind":"concept","front":"Kruskal + DSU","back":"Take an edge only if its ends have different roots"}],"test":[{"id":"gp-t1","concept":"Dijkstra","type":"MCQ","stem":"Dijkstra cannot be relied on when","options":["weights are positive","weights are zero","there are negative edges","the graph is directed"],"key":[2],"diff":"easy","explain":"It never reconsiders visited vertices.","why":{"A":"","B":"","C":"Correct.","D":""}},{"id":"gp-t2","concept":"MST","type":"SA","stem":"Edges P–Q 4, Q–R 1, P–R 2, R–S 3, Q–S 5: MST weight?","num":{"ans":6,"tol":0},"diff":"easy","explain":"1+2+3."},{"id":"gp-t3","concept":"Spanning tree","type":"SA","stem":"Edges in a spanning tree of 10 vertices?","num":{"ans":9,"tol":0},"diff":"easy","explain":"V-1."},{"id":"gp-t4","concept":"FW","type":"MCQ","stem":"Floyd-Warshall time","options":["$O(V)$","$O(V^2)$","$O(V^3)$","$O(2^V)$"],"key":[2],"diff":"easy","explain":"Three loops.","why":{"A":"","B":"","C":"Correct.","D":""}},{"id":"gp-t5","concept":"Prim","type":"MCQ","stem":"Prim at each step adds","options":["the heaviest edge","the cheapest edge leaving the tree","a random edge","an edge forming a cycle"],"key":[1],"diff":"easy","explain":"Cheapest edge from the tree to outside.","why":{"A":"","B":"Correct.","C":"","D":""}},{"id":"gp-t6","concept":"DSU","type":"SA","stem":"Component=[0,0,1,2]. FindSet(3)?","num":{"ans":0,"tol":0},"diff":"easy","explain":"3→2→1→0."},{"id":"gp-t7","concept":"FW","type":"SA","stem":"1→2 (4), 1→3 (11), 2→3 (2), 3→1 (3): d[3][2] after Floyd-Warshall?","num":{"ans":7,"tol":0},"diff":"easy","explain":"3→1→2 = 3+4."},{"id":"gp-t8","concept":"Kruskal","type":"SA","stem":"Edges P–Q 4, P–R 1, Q–R 2, Q–S 5, R–S 8, R–T 3, S–T 6: MST weight?","num":{"ans":11,"tol":0},"diff":"easy","explain":"1+2+3+5."},{"id":"gp-t9","concept":"Implementation","type":"MCQ","stem":"Dijkstra on a dense graph ($E\\approx V^2$) is best with","options":["binary heap","plain array scan","stack","queue"],"key":[1],"diff":"easy","explain":"$O(V^2)$ beats $O(V^2\\log V)$.","why":{"A":"$O(V^2\\log V)$ here","B":"Correct.","C":"","D":""}}],"checklist":["I can run Dijkstra with the tie rule.","I know why negative edges break Dijkstra.","I can detect a negative cycle with Bellman-Ford and Floyd-Warshall.","I can find an MST weight with Kruskal.","I can count MSTs when there are ties.","I can use the cut and cycle properties.","I can trace FindSet."],"cheat":[{"t":"co","kind":"formula","md":"Dijkstra: smallest known distance, relax outgoing edges, no negative edges, $O((V+E)\\log V)$. Bellman-Ford: $V-1$ rounds, extra round detects a negative cycle, $O(VE)$. Floyd-Warshall: all pairs, $O(V^3)$."},{"t":"co","kind":"formula","md":"MST: $V-1$ edges. Cut property in, cycle property out. Prim grows a tree; Kruskal sorts edges and skips cycles. All MSTs have equal weight."},{"t":"co","kind":"formula","md":"DSU: Component[v]==v means root; FindSet follows parents. Greedy: Dijkstra, Prim, Kruskal. DP: Bellman-Ford, Floyd-Warshall."}]};

/* Lesson frame: every lesson opens with its question and reason and closes with a memory line and a method. */
(function(F){PDSA.topics["graphs"].sections.forEach(function(s){var f=F[s.id];if(!f)throw new Error("no frame for "+s.id);
 var at=s.blocks.findIndex(function(b){return b.t==="co"&&(b.kind==="def"||b.kind==="formula")});
 s.blocks.splice(at<0?Math.min(1,s.blocks.length):at+1,0,f.w);s.blocks.unshift(f.q);s.blocks.push.apply(s.blocks,f.end)})})({
 "map": {
  "q": {
   "t": "p",
   "md": "**The question this lesson answers.** Which graph algorithm belongs to which family?"
  },
  "w": {
   "t": "p",
   "md": "**Why it works.** Knowing the family tells you the data structure and the kind of proof involved."
  },
  "end": [
   {
    "t": "co",
    "kind": "remember",
    "title": "Memory line",
    "md": "**Greedy with a heap, or dynamic programming.**"
   }
  ]
 },
 "idea": {
  "q": {
   "t": "p",
   "md": "**The question this lesson answers.** How do distance estimates become correct?"
  },
  "w": {
   "t": "p",
   "md": "**Why it works.** Each relaxation can only lower an estimate to the length of a real path, so estimates approach the true value from above."
  },
  "end": [
   {
    "t": "co",
    "kind": "remember",
    "title": "Memory line",
    "md": "**Relax: take it only if it is cheaper.**"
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
      "Start with 0 at the source."
     ],
     [
      "2",
      "For an edge, compare the new route with the current estimate."
     ],
     [
      "3",
      "Keep the smaller."
     ]
    ]
   }
  ]
 },
 "dij": {
  "q": {
   "t": "p",
   "md": "**The question this lesson answers.** Why can the closest unfinished vertex be fixed for good?"
  },
  "w": {
   "t": "p",
   "md": "**Why it works.** With no negative edges, any other route to it would pass through something already at least as far away."
  },
  "end": [
   {
    "t": "co",
    "kind": "remember",
    "title": "Memory line",
    "md": "**Fix the nearest, then relax.**"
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
      "Pick the smallest unfinished distance."
     ],
     [
      "2",
      "Fix it."
     ],
     [
      "3",
      "Relax its outgoing edges."
     ]
    ]
   }
  ]
 },
 "bf": {
  "q": {
   "t": "p",
   "md": "**The question this lesson answers.** What if some edges are negative, or all pairs are wanted?"
  },
  "w": {
   "t": "p",
   "md": "**Why it works.** A shortest path uses at most V minus 1 edges, so that many full rounds are enough; trying each middle vertex builds paths for all pairs."
  },
  "end": [
   {
    "t": "co",
    "kind": "remember",
    "title": "Memory line",
    "md": "**Rounds of edges, or rounds of middle vertices.**"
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
      "Bellman-Ford: relax all edges, V minus 1 times."
     ],
     [
      "2",
      "One more improvement means a negative cycle."
     ],
     [
      "3",
      "Floyd-Warshall: allow one more middle vertex each round."
     ]
    ]
   }
  ]
 },
 "mst": {
  "q": {
   "t": "p",
   "md": "**The question this lesson answers.** Which edges connect everything at the least total cost?"
  },
  "w": {
   "t": "p",
   "md": "**Why it works.** The cheapest edge crossing any split of the vertices is safe to take; the most expensive edge on a cycle is safe to drop."
  },
  "end": [
   {
    "t": "co",
    "kind": "remember",
    "title": "Memory line",
    "md": "**Cut rule adds, cycle rule removes.**"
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
      "Kruskal: take edges cheapest first, skipping cycles."
     ],
     [
      "2",
      "Prim: grow one tree by the cheapest outgoing edge."
     ]
    ]
   }
  ]
 },
 "dsu": {
  "q": {
   "t": "p",
   "md": "**The question this lesson answers.** How do you know quickly whether two vertices are already connected?"
  },
  "w": {
   "t": "p",
   "md": "**Why it works.** Each set keeps one representative, so two items are together exactly when their representatives match."
  },
  "end": [
   {
    "t": "co",
    "kind": "remember",
    "title": "Memory line",
    "md": "**Same root, same set.**"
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
      "Find both roots."
     ],
     [
      "2",
      "Same root: already joined."
     ],
     [
      "3",
      "Different: link one root under the other."
     ]
    ]
   }
  ]
 },
 "hub": {
  "q": {
   "t": "p",
   "md": "**The question this lesson answers.** Which algorithm does this question call for?"
  },
  "w": {
   "t": "p",
   "md": "**Why it works.** Edge signs, one source or all pairs, and tree or path decide the choice."
  },
  "end": [
   {
    "t": "co",
    "kind": "remember",
    "title": "Memory line",
    "md": "**Read the weights and the goal first.**"
   }
  ]
 }
});

/* Graphs depth: a skip-ahead question per lesson and a tricky worked example before its memory line. */
(function(D){PDSA.topics["graphs"].sections.forEach(function(s){var d=D[s.id];if(!d)throw new Error("nothing for "+s.id);
 s.diagnostic=d.diagnostic;if(!d.tricky)return;var at=s.blocks.findIndex(function(b){return b.t==="co"&&b.title==="Memory line"});
 s.blocks.splice(at<0?s.blocks.length:at,0,d.tricky)})})({
 "map": {
  "diagnostic": {
   "type": "MCQ",
   "stem": "Which handles negative edge weights from one source?",
   "options": [
    "Bellman-Ford",
    "Dijkstra",
    "Prim"
   ],
   "key": [
    0
   ],
   "explain": "It relaxes every edge repeatedly.",
   "id": "gr-d-map",
   "concept": "Quick check",
   "diff": "medium",
   "sec": "map"
  },
  "tricky": null
 },
 "idea": {
  "diagnostic": {
   "type": "SA",
   "stem": "dist[u] = 2, edge weight 5, dist[v] = 6. What is dist[v] after relaxing the edge?",
   "num": {
    "ans": 6,
    "tol": 0
   },
   "explain": "$2+5=7$ is not cheaper.",
   "id": "gr-d-idea",
   "concept": "Quick check",
   "diff": "medium",
   "sec": "idea"
  },
  "tricky": {
   "t": "ex",
   "level": "tricky",
   "title": "Going round for ever",
   "problem": "A cycle has edge weights $2$, $-4$ and $1$. What happens to path lengths through it?",
   "asked": "The effect.",
   "idea": "Add the weights around the cycle.",
   "steps": [
    "The total is $-1$.",
    "Each extra lap lowers the length by 1."
   ],
   "ans": "There is no shortest path: lengths decrease without limit.",
   "mistake": "Answering with the length after a single lap."
  }
 },
 "dij": {
  "diagnostic": {
   "type": "MCQ",
   "stem": "The first vertex Dijkstra finalises is",
   "options": [
    "the source",
    "the vertex with the most edges",
    "the destination"
   ],
   "key": [
    0
   ],
   "explain": "Its distance is 0.",
   "id": "gr-d-dij",
   "concept": "Quick check",
   "diff": "medium",
   "sec": "dij"
  },
  "tricky": {
   "t": "ex",
   "level": "tricky",
   "title": "One negative edge is enough",
   "problem": "Edges $S\\to A$ 2, $S\\to B$ 3, $B\\to A$ $-2$, $A\\to C$ 1. Standard Dijkstra never revisits a finalised vertex. What does it report for $C$, and what is the true distance?",
   "asked": "Two numbers.",
   "idea": "Watch when $A$ is finalised.",
   "steps": [
    "$A$ is finalised at distance 2, before $B$.",
    "$C$ is then set to 3.",
    "The route $S,B,A$ costs 1, found too late.",
    "So the true distance to $C$ is 2."
   ],
   "ans": "Reports 3; the true distance is 2.",
   "mistake": "Assuming the late cheaper route is passed on."
  }
 },
 "bf": {
  "diagnostic": {
   "type": "SA",
   "stem": "How many full rounds does Bellman-Ford need at most for 6 vertices?",
   "num": {
    "ans": 5,
    "tol": 0
   },
   "explain": "$V-1=5$.",
   "id": "gr-d-bf",
   "concept": "Quick check",
   "diff": "medium",
   "sec": "bf"
  },
  "tricky": {
   "t": "ex",
   "level": "tricky",
   "title": "Edge order changes the work",
   "problem": "A path $s,a,b,c$ has unit edges. How many rounds improve distances if edges are scanned from the start of the path, and how many if scanned from its end?",
   "asked": "Two numbers.",
   "idea": "In one round a distance can travel along several edges only if they come in order.",
   "steps": [
    "In path order, one round updates $a$, $b$ and $c$.",
    "In reverse order each round updates one more vertex."
   ],
   "ans": "1 round against 3.",
   "mistake": "Assuming every order needs the same number of improving rounds."
  }
 },
 "mst": {
  "diagnostic": {
   "type": "SA",
   "stem": "How many edges does a spanning tree of 6 vertices have?",
   "num": {
    "ans": 5,
    "tol": 0
   },
   "explain": "$V-1$.",
   "id": "gr-d-mst",
   "concept": "Quick check",
   "diff": "medium",
   "sec": "mst"
  },
  "tricky": {
   "t": "ex",
   "level": "tricky",
   "title": "A cheap tree is not a short route",
   "problem": "A triangle has $s\\!-\\!a$ 2, $a\\!-\\!b$ 2 and $s\\!-\\!b$ 3. Compare the path from $s$ to $b$ in the minimum spanning tree with the shortest path.",
   "asked": "Two numbers.",
   "idea": "The tree minimises the total, not each route.",
   "steps": [
    "The tree takes the two edges of weight 2.",
    "In the tree, $s$ to $b$ costs 4.",
    "The direct edge costs 3."
   ],
   "ans": "4 in the tree, 3 shortest.",
   "mistake": "Reading shortest distances from a minimum spanning tree."
  }
 },
 "dsu": {
  "diagnostic": {
   "type": "MCQ",
   "stem": "Two elements are in the same set exactly when",
   "options": [
    "they have the same root",
    "they are neighbours",
    "they were added together"
   ],
   "key": [
    0
   ],
   "explain": "The root represents the set.",
   "id": "gr-d-dsu",
   "concept": "Quick check",
   "diff": "medium",
   "sec": "dsu"
  },
  "tricky": {
   "t": "ex",
   "level": "tricky",
   "title": "A chain builds up",
   "problem": "Starting with four single sets, run union(1,2), union(2,3), union(3,4), each time pointing the first root at the second. How many links does FindSet(1) follow?",
   "asked": "A number.",
   "idea": "Write the parent of every element.",
   "steps": [
    "1 points to 2.",
    "2 points to 3.",
    "3 points to 4.",
    "From 1 the path is 2, 3, 4."
   ],
   "ans": "3 links",
   "mistake": "Assuming every element points straight at the root."
  }
 },
 "hub": {
  "diagnostic": {
   "type": "MCQ",
   "stem": "Shortest distances between all pairs of vertices:",
   "options": [
    "Floyd-Warshall",
    "Kruskal",
    "Prim"
   ],
   "key": [
    0
   ],
   "explain": "It allows each vertex in turn as a middle stop.",
   "id": "gr-d-hub",
   "concept": "Quick check",
   "diff": "medium",
   "sec": "hub"
  },
  "tricky": null
 }
});

/* Graphs basics and union-find depth. */
(function(A){PDSA.topics["graphs"].sections.forEach(function(s){(A[s.id]||[]).forEach(function(part){
  var at;
  if(part[0]==="start")at=1;
  else{at=s.blocks.findIndex(function(b){return b.t==="co"&&b.kind==="remember"});if(at<0)at=s.blocks.length}
  Array.prototype.splice.apply(s.blocks,[at,0].concat(part[1]))})})})({
 "idea": [
  [
   "start",
   [
    {
     "t": "p",
     "md": "**Start from the words.** A graph is a set of **vertices** (dots, also called nodes) joined by **edges** (lines). In a **directed** graph each edge is a one-way road, drawn with an arrow: you may use $S\\to A$ only from $S$ to $A$. In an **undirected** graph each edge works both ways. A **path** is a walk that follows edges from one vertex to another."
    },
    {
     "t": "fig",
     "caption": "Three vertices and three one-way edges. The number on an edge is its weight (its cost).",
     "graph": {
      "nodes": [
       "S",
       "A",
       "B"
      ],
      "edges": [
       [
        "S",
        "A",
        6
       ],
       [
        "S",
        "B",
        2
       ],
       [
        "B",
        "A",
        3
       ]
      ],
      "pos": {
       "S": [
        60,
        130
       ],
       "A": [
        380,
        60
       ],
       "B": [
        220,
        200
       ]
      },
      "directed": true,
      "alt": "three vertex graph",
      "W": 460,
      "H": 240,
      "hlNodes": [],
      "hlEdges": []
     }
    },
    {
     "t": "p",
     "md": "A program usually stores a graph as an **adjacency list**: for every vertex, the list of edges that leave it. The code in this topic uses that form."
    },
    {
     "t": "code",
     "title": "The graph above in Python",
     "code": "adj = {\n    \"S\": [(\"A\", 6), (\"B\", 2)],   # S->A costs 6, S->B costs 2\n    \"A\": [],                       # nothing leaves A\n    \"B\": [(\"A\", 3)],               # B->A costs 3\n}",
     "lex": []
    },
    {
     "t": "table",
     "head": [
      "Way to store it",
      "What it holds",
      "Space",
      "Use it when"
     ],
     "rows": [
      [
       "adjacency list",
       "for each vertex, its outgoing edges",
       "$O(V+E)$",
       "the graph has few edges (sparse)"
      ],
      [
       "adjacency matrix",
       "a $V\\times V$ grid of weights, ∞ if no edge",
       "$O(V^2)$",
       "dense graphs, and Floyd-Warshall"
      ]
     ]
    }
   ]
  ],
  [
   "end",
   [
    {
     "t": "frames",
     "title": "Watch a guess get better",
     "frames": [
      {
       "fig": {
        "graph": {
         "nodes": [
          "S",
          "A",
          "B"
         ],
         "edges": [
          [
           "S",
           "A",
           6
          ],
          [
           "S",
           "B",
           2
          ],
          [
           "B",
           "A",
           3
          ]
         ],
         "pos": {
          "S": [
           60,
           130
          ],
          "A": [
           380,
           60
          ],
          "B": [
           220,
           200
          ]
         },
         "directed": true,
         "alt": "start",
         "W": 460,
         "H": 240,
         "hlNodes": [
          "S"
         ],
         "hlEdges": []
        }
       },
       "text": "**Start.** We only know that reaching $S$ costs 0. Everything else is ∞, meaning \"no route found yet\".  \n`dist: S=0, A=∞, B=∞`"
      },
      {
       "fig": {
        "graph": {
         "nodes": [
          "S",
          "A",
          "B"
         ],
         "edges": [
          [
           "S",
           "A",
           6
          ],
          [
           "S",
           "B",
           2
          ],
          [
           "B",
           "A",
           3
          ]
         ],
         "pos": {
          "S": [
           60,
           130
          ],
          "A": [
           380,
           60
          ],
          "B": [
           220,
           200
          ]
         },
         "directed": true,
         "alt": "relax S to A",
         "W": 460,
         "H": 240,
         "hlNodes": [
          "S"
         ],
         "hlEdges": [
          0
         ]
        }
       },
       "text": "**Relax $S\\to A$.** $0+6<∞$, so $A$ becomes 6. This is a real route, but maybe not the best.  \n`dist: S=0, A=6, B=∞`"
      },
      {
       "fig": {
        "graph": {
         "nodes": [
          "S",
          "A",
          "B"
         ],
         "edges": [
          [
           "S",
           "A",
           6
          ],
          [
           "S",
           "B",
           2
          ],
          [
           "B",
           "A",
           3
          ]
         ],
         "pos": {
          "S": [
           60,
           130
          ],
          "A": [
           380,
           60
          ],
          "B": [
           220,
           200
          ]
         },
         "directed": true,
         "alt": "relax S to B",
         "W": 460,
         "H": 240,
         "hlNodes": [
          "S"
         ],
         "hlEdges": [
          1
         ]
        }
       },
       "text": "**Relax $S\\to B$.** $0+2<∞$, so $B$ becomes 2.  \n`dist: S=0, A=6, B=2`"
      },
      {
       "fig": {
        "graph": {
         "nodes": [
          "S",
          "A",
          "B"
         ],
         "edges": [
          [
           "S",
           "A",
           6
          ],
          [
           "S",
           "B",
           2
          ],
          [
           "B",
           "A",
           3
          ]
         ],
         "pos": {
          "S": [
           60,
           130
          ],
          "A": [
           380,
           60
          ],
          "B": [
           220,
           200
          ]
         },
         "directed": true,
         "alt": "relax B to A",
         "W": 460,
         "H": 240,
         "hlNodes": [
          "B"
         ],
         "hlEdges": [
          2
         ]
        }
       },
       "text": "**Relax $B\\to A$.** Going through $B$ costs $2+3=5$, and $5<6$. So $A$ drops to 5. The two-edge route beats the one-edge road.  \n`dist: S=0, A=5, B=2`"
      },
      {
       "fig": {
        "graph": {
         "nodes": [
          "S",
          "A",
          "B"
         ],
         "edges": [
          [
           "S",
           "A",
           6
          ],
          [
           "S",
           "B",
           2
          ],
          [
           "B",
           "A",
           3
          ]
         ],
         "pos": {
          "S": [
           60,
           130
          ],
          "A": [
           380,
           60
          ],
          "B": [
           220,
           200
          ]
         },
         "directed": true,
         "alt": "done",
         "W": 460,
         "H": 240,
         "hlNodes": [
          "S",
          "B",
          "A"
         ],
         "hlEdges": [
          1,
          2
         ]
        }
       },
       "text": "**Stop.** No edge can lower anything now, so these are the true distances. The highlighted edges form the shortest route to $A$: $S\\to B\\to A$.  \n`dist: S=0, A=5, B=2`"
      }
     ]
    },
    {
     "t": "p",
     "md": "**The only difference between the algorithms is the order of relaxing.** Dijkstra picks a clever order, so each edge is needed once. Bellman-Ford makes no assumption about order, so it repeats all edges several times. Floyd-Warshall relaxes every pair of vertices through one middle vertex at a time."
    },
    {
     "t": "ex",
     "level": "exam",
     "title": "Choose the algorithm from the wording",
     "problem": "Pick the algorithm: (a) road lengths, from one depot to every town; (b) one source, some edges negative; (c) the distance between every pair of towns; (d) fewest hops in a network where every link costs the same.",
     "asked": "One algorithm for each case.",
     "idea": "Ask two things: one source or all pairs? Can a weight be negative?",
     "steps": [
      "(a) One source, lengths are never negative: Dijkstra.",
      "(b) One source with negative edges: Bellman-Ford.",
      "(c) All pairs: Floyd-Warshall.",
      "(d) Equal costs, so fewest edges is cheapest: BFS."
     ],
     "ans": "Dijkstra, Bellman-Ford, Floyd-Warshall, BFS.",
     "mistake": "Using Dijkstra the moment you see the word shortest, without checking the weights."
    }
   ]
  ]
 ],
 "bf": [
  [
   "end",
   [
    {
     "t": "p",
     "md": "**Why exactly $V-1$ rounds?** A shortest path never visits a vertex twice (a loop would only add cost when there is no negative cycle). With $V$ vertices it therefore has at most $V-1$ edges. Round 1 is guaranteed to get the first edge of that path right, round 2 the second, and so on. After round $V-1$ the whole path is right, whatever order the edges were listed in."
    },
    {
     "t": "p",
     "md": "**One Floyd-Warshall round by hand.** To do round $k$, copy row $k$ and column $k$ unchanged. For every other cell $(i,j)$, add the number in column $k$ of row $i$ to the number in row $k$ of column $j$. Keep the smaller of that sum and the old cell. Cells on the diagonal are checked too: a negative one signals a negative cycle."
    },
    {
     "t": "ex",
     "level": "exam",
     "title": "Fill one round of the table",
     "problem": "Rows are \"from\", columns are \"to\", vertices 1, 2, 3. Current table: row 1 = (0, 8, 3), row 2 = (2, 0, ∞), row 3 = (∞, 4, 0). Now allow vertex 1 as a middle stop.",
     "asked": "The table after the round for $k=1$.",
     "idea": "Row 1 and column 1 stay. Compare each other cell with the route through vertex 1.",
     "steps": [
      "Cell (2,3): old ∞. Through 1: $d[2][1]+d[1][3]=2+3=5$. New value 5.",
      "Cell (3,2): old 4. Through 1: $d[3][1]=∞$, so no improvement.",
      "Diagonal cells (2,2) and (3,3) stay 0, since $2+8$ and $∞+3$ are not smaller."
     ],
     "ans": "Row 1 = (0, 8, 3), row 2 = (2, 0, 5), row 3 = (∞, 4, 0).",
     "mistake": "Using the new table of a later round, or changing row $k$ and column $k$."
    }
   ]
  ]
 ],
 "dsu": [
  [
   "end",
   [
    {
     "t": "p",
     "md": "**See the array as a forest.** Draw one arrow from every element to its parent. A root has no arrow. For `Component = [0, 0, 0, 1, 4, 4]` there are two trees, so two sets: {0, 1, 2, 3} with root 0, and {4, 5} with root 4."
    },
    {
     "t": "frames",
     "title": "Find, flatten, then join",
     "frames": [
      {
       "fig": {
        "graph": {
         "nodes": [
          "0",
          "1",
          "2",
          "3",
          "4",
          "5"
         ],
         "edges": [
          [
           "1",
           "0"
          ],
          [
           "2",
           "0"
          ],
          [
           "3",
           "1"
          ],
          [
           "5",
           "4"
          ]
         ],
         "pos": {
          "0": [
           90,
           40
          ],
          "1": [
           50,
           120
          ],
          "2": [
           140,
           120
          ],
          "3": [
           50,
           200
          ],
          "4": [
           330,
           40
          ],
          "5": [
           330,
           120
          ]
         },
         "directed": true,
         "alt": "two trees",
         "W": 460,
         "H": 240,
         "hlNodes": [],
         "hlEdges": []
        }
       },
       "text": "**Start.** `Component = [0, 0, 0, 1, 4, 4]`. Two trees, rooted at 0 and 4."
      },
      {
       "fig": {
        "graph": {
         "nodes": [
          "0",
          "1",
          "2",
          "3",
          "4",
          "5"
         ],
         "edges": [
          [
           "1",
           "0"
          ],
          [
           "2",
           "0"
          ],
          [
           "3",
           "1"
          ],
          [
           "5",
           "4"
          ]
         ],
         "pos": {
          "0": [
           90,
           40
          ],
          "1": [
           50,
           120
          ],
          "2": [
           140,
           120
          ],
          "3": [
           50,
           200
          ],
          "4": [
           330,
           40
          ],
          "5": [
           330,
           120
          ]
         },
         "directed": true,
         "alt": "find 3",
         "W": 460,
         "H": 240,
         "hlNodes": [
          "3",
          "1",
          "0"
         ],
         "hlEdges": []
        }
       },
       "text": "**FindSet(3).** Follow the arrows: $3\\to1\\to0$. Vertex 0 points to itself, so the answer is 0."
      },
      {
       "fig": {
        "graph": {
         "nodes": [
          "0",
          "1",
          "2",
          "3",
          "4",
          "5"
         ],
         "edges": [
          [
           "1",
           "0"
          ],
          [
           "2",
           "0"
          ],
          [
           "3",
           "0"
          ],
          [
           "5",
           "4"
          ]
         ],
         "pos": {
          "0": [
           90,
           40
          ],
          "1": [
           50,
           120
          ],
          "2": [
           140,
           120
          ],
          "3": [
           50,
           200
          ],
          "4": [
           330,
           40
          ],
          "5": [
           330,
           120
          ]
         },
         "directed": true,
         "alt": "after compression",
         "W": 460,
         "H": 240,
         "hlNodes": [
          "3",
          "0"
         ],
         "hlEdges": []
        }
       },
       "text": "**Path compression.** On the way back, point 3 straight at the root. `Component = [0, 0, 0, 0, 4, 4]`. The next FindSet(3) takes one step."
      },
      {
       "fig": {
        "graph": {
         "nodes": [
          "0",
          "1",
          "2",
          "3",
          "4",
          "5"
         ],
         "edges": [
          [
           "1",
           "0"
          ],
          [
           "2",
           "0"
          ],
          [
           "3",
           "0"
          ],
          [
           "5",
           "4"
          ],
          [
           "4",
           "0"
          ]
         ],
         "pos": {
          "0": [
           90,
           40
          ],
          "1": [
           50,
           120
          ],
          "2": [
           140,
           120
          ],
          "3": [
           50,
           200
          ],
          "4": [
           330,
           40
          ],
          "5": [
           330,
           120
          ]
         },
         "directed": true,
         "alt": "after union",
         "W": 460,
         "H": 240,
         "hlNodes": [
          "4",
          "0"
         ],
         "hlEdges": []
        }
       },
       "text": "**Union by size.** Join the sets of 3 and 5. Their roots are 0 (size 4) and 4 (size 2). Hang the **smaller** root under the larger: `Component[4] = 0`. Result `[0, 0, 0, 0, 0, 4]`."
      }
     ]
    },
    {
     "t": "p",
     "md": "**Why hang the small tree under the large one?** An element moves one level deeper only when its set is the smaller one, and then its set at least **doubles**. A set can double only about $\\log_2 n$ times before it holds all $n$ elements. So no element ever sits deeper than $\\log_2 n$, and FindSet costs $O(\\log n)$."
    },
    {
     "t": "code",
     "title": "Union-find with both speed-ups",
     "code": "parent = list(range(n))\nsize = [1] * n\n\ndef find(u):\n    if parent[u] != u:\n        parent[u] = find(parent[u])   # path compression\n    return parent[u]\n\ndef union(u, v):\n    x, y = find(u), find(v)\n    if x == y:\n        return False                  # already joined: the edge would close a cycle\n    if size[x] < size[y]:\n        x, y = y, x                   # make x the larger set\n    parent[y] = x\n    size[x] += size[y]\n    return True",
     "lex": []
    },
    {
     "t": "p",
     "md": "**The array version, without trees.** Another way is to store each vertex's set label directly. FindSet is then one look-up, but a union must rewrite labels. If we keep a list of members for every set and always relabel the **smaller** set, each vertex is relabelled at most $\\log_2 n$ times."
    },
    {
     "t": "table",
     "head": [
      "Version",
      "FindSet",
      "Union",
      "Note"
     ],
     "rows": [
      [
       "labels, relabel by scanning all vertices",
       "$O(1)$",
       "$O(n)$",
       "simplest"
      ],
      [
       "labels + member lists + smaller into larger",
       "$O(1)$",
       "$O(\\log n)$ on average over many unions",
       "$m$ unions cost $O(m\\log m)$ in total"
      ],
      [
       "parent trees, no balancing",
       "$O(n)$ worst case",
       "two finds, then $O(1)$",
       "a long chain can form"
      ],
      [
       "parent trees + union by size",
       "$O(\\log n)$",
       "two finds, then $O(1)$",
       "height stays logarithmic"
      ],
      [
       "union by size + path compression",
       "almost constant on average",
       "almost constant on average",
       "what Kruskal uses in practice"
      ]
     ]
    },
    {
     "t": "ex",
     "level": "exam",
     "title": "Union by size, step by step",
     "problem": "Five single sets 0 to 4. Run union(0,1), union(2,3), union(0,2), union(4,0) with the code above (on a size tie the first root stays on top). Give the final parent array.",
     "asked": "The array `parent`.",
     "idea": "Find both roots, then hang the smaller set under the larger.",
     "steps": [
      "union(0,1): sizes 1 and 1, so parent[1] = 0; size of 0 is 2.",
      "union(2,3): parent[3] = 2; size of 2 is 2.",
      "union(0,2): sizes 2 and 2, tie, so parent[2] = 0; size of 0 is 4.",
      "union(4,0): roots 4 (size 1) and 0 (size 4). Swap so 0 is on top: parent[4] = 0."
     ],
     "ans": "[0, 0, 0, 2, 0]",
     "mistake": "Writing parent[3] = 0. Union changes only a root's parent; 3 moves only when a later find compresses its path."
    }
   ]
  ]
 ]
});

/* Graphs: skills past questions need. */
(function(A){PDSA.topics["graphs"].sections.forEach(function(s){if(!A[s.id])return;
  var at=s.blocks.findIndex(function(b){return b.t==="co"&&b.kind==="remember"});if(at<0)at=s.blocks.length;
  Array.prototype.splice.apply(s.blocks,[at,0].concat(A[s.id]))})})({
 "idea": [
  {
   "t": "p",
   "md": "**Can there be more than one shortest path?** Yes. Two different routes can have the same total, even when every edge weight is different. Take $S\\to A$ 1, $A\\to T$ 4, $S\\to B$ 2, $B\\to T$ 3. All four weights differ, yet both routes to $T$ cost 5. The **distance** is always a single number; the **path** that achieves it may not be."
  },
  {
   "t": "ex",
   "level": "exam",
   "title": "Count the shortest paths",
   "problem": "Edges $S\\to A$ 1, $S\\to B$ 1, $A\\to C$ 2, $B\\to C$ 2, $C\\to T$ 3, $A\\to T$ 5. How many different shortest paths go from $S$ to $T$?",
   "asked": "The distance to $T$ and the number of paths with that cost.",
   "idea": "Keep a count beside each distance: a cheaper route replaces the count, an equal route adds to it.",
   "steps": [
    "$d(S)=0$, count 1. $d(A)=1$ and $d(B)=1$, count 1 each.",
    "$C$ is reached with cost 3 through $A$ and through $B$: $d(C)=3$, count $1+1=2$.",
    "$T$ through $C$ costs $3+3=6$ with the 2 paths of $C$. $T$ through $A$ costs $1+5=6$ with 1 path.",
    "Both cost 6, so add them: count 3."
   ],
   "ans": "Distance 6, with 3 shortest paths.",
   "mistake": "Stopping at the first path that reaches the smallest cost."
  },
  {
   "t": "p",
   "md": "**Turning weights into extra vertices.** If all weights are positive whole numbers, replace an edge of weight $w$ by a chain of $w$ edges of weight 1 (adding $w-1$ new vertices). Now every edge costs the same, so **BFS** finds the correct distances. It is correct but wasteful: the new graph has as many edges as the **sum of all weights**. One road of weight 1000000 becomes a million edges. BFS then costs $O(V+\\sum w)$, which depends on how big the numbers are, while Dijkstra's $O((V+E)\\log V)$ does not. So the trick works but is **less efficient than Dijkstra**."
  },
  {
   "t": "table",
   "head": [
    "All pairs, every edge the same weight",
    "Cost",
    "Comment"
   ],
   "rows": [
    [
     "BFS from every vertex",
     "$O(V(V+E))$",
     "cheapest"
    ],
    [
     "Dijkstra from every vertex",
     "$O(V(V+E)\\log V)$",
     "the heap adds a factor $\\log V$ for nothing"
    ],
    [
     "Bellman-Ford from every vertex",
     "$O(V^2E)$",
     "slowest on most graphs"
    ],
    [
     "Floyd-Warshall",
     "$O(V^3)$",
     "no gain from equal weights"
    ]
   ]
  }
 ],
 "mst": [
  {
   "t": "p",
   "md": "**The lightest edge of the whole graph.** Suppose $e$ has the smallest weight $w$ but a minimum tree $T$ leaves it out. Add $e$ to $T$: one cycle appears. Remove any other edge $f$ of that cycle and the result is again a spanning tree, costing $T + w - f$. This cannot be cheaper than $T$, so $f\\le w$. Since $w$ is the smallest weight, $f=w$. So **some** MST contains $e$, and if $T$ avoids it, **every edge on that cycle weighs $w$**. With ties, $e$ need not be in **every** MST."
  },
  {
   "t": "p",
   "md": "**When is the MST unique?** Distinct weights guarantee it. The reverse is false: a graph with equal weights can still have one MST. Check each tie: does it ever force a **choice**, meaning two equal edges that compete to close the same gap? Equal edges that must both be taken, or that are both the heaviest on their cycles for different reasons, create no choice."
  },
  {
   "t": "table",
   "head": [
    "Equal weights sit on",
    "Number of MSTs"
   ],
   "rows": [
    [
     "two bridges (no cycle through either)",
     "one: both are forced"
    ],
    [
     "two edges that are the strictly heaviest options of the same cycle",
     "two: drop either one"
    ],
    [
     "the two cheapest edges, which cannot form a cycle alone",
     "one: both are taken"
    ]
   ]
  },
  {
   "t": "ex",
   "level": "exam",
   "title": "An unknown weight: when is the edge never used?",
   "problem": "A triangle has $A\\!-\\!B$ 4, $B\\!-\\!C$ 7 and $A\\!-\\!C$ $X$ (a whole number). Find the smallest $X$ for which $A\\!-\\!C$ is in **no** MST.",
   "asked": "A threshold for $X$.",
   "idea": "An edge is in no MST exactly when its ends are already joined by a path of strictly lighter edges.",
   "steps": [
    "The other route from $A$ to $C$ is $A,B,C$, whose heaviest edge weighs 7.",
    "$X<7$: the edge is taken instead of $B\\!-\\!C$.",
    "$X=7$: a tie, so some MST still uses it.",
    "$X=8$: it is the strictly heaviest edge of the cycle."
   ],
   "ans": "$X=8$",
   "mistake": "Answering 7. A tie keeps the edge in at least one MST."
  },
  {
   "t": "ex",
   "level": "exam",
   "title": "An unknown weight: make the total come out right",
   "problem": "Edges $P\\!-\\!Q$ 2, $Q\\!-\\!R$ 6, $R\\!-\\!S$ 3, $P\\!-\\!R$ $X$. For which $X$ is the MST weight 9?",
   "asked": "The value of $X$.",
   "idea": "First build the tree without the unknown edge, then see which edge it can replace.",
   "steps": [
    "Without $P\\!-\\!R$ the tree is forced: $2+6+3=11$.",
    "$P\\!-\\!R$ closes the cycle $P,Q,R$. It replaces the heaviest edge there, 6, when $X<6$.",
    "The total is then $11-6+X=5+X$.",
    "$5+X=9$ gives $X=4$, which is indeed below 6."
   ],
   "ans": "$X=4$",
   "mistake": "Solving the equation and not checking that $X$ really replaces the old edge."
  },
  {
   "t": "p",
   "md": "**Complete graph on 4 vertices with weights $e_1<e_2<\\dots<e_6$.** Kruskal always takes $e_1$ and $e_2$, because two edges cannot form a cycle. If $e_3$ does not close a triangle with them, it is the third edge: the MST is $\\{e_1,e_2,e_3\\}$. If it does close a triangle, it is skipped. The triangle covers three vertices, so $e_4$ must reach the fourth one: the MST is $\\{e_1,e_2,e_4\\}$. No other set is possible."
  },
  {
   "t": "ex",
   "level": "exam",
   "title": "MST from a weight matrix",
   "problem": "A complete graph on vertices 0 to 3 has rows $(0,5,2,9)$, $(5,0,4,7)$, $(2,4,0,6)$, $(9,7,6,0)$. Find the MST weight.",
   "asked": "Total weight of three edges.",
   "idea": "Run Prim: keep the rows of the chosen vertices and pick the smallest entry that leads outside.",
   "steps": [
    "Start at 0. Row 0 offers 5, 2, 9: take 2 (vertex 2).",
    "Rows 0 and 2 now offer, to vertex 1: 5 or 4; to vertex 3: 9 or 6. Take 4 (vertex 1).",
    "Only vertex 3 is left: offers 9, 7, 6. Take 6."
   ],
   "ans": "$2+4+6=12$",
   "mistake": "Adding the three smallest numbers in the matrix. Each pair appears twice and a chosen edge may close a cycle."
  }
 ]
});

/* Tips and tricks boxes. */
(function(T){PDSA.topics["graphs"].sections.forEach(function(s){if(!T[s.id])return;
  var at=s.blocks.findIndex(function(b){return b.t==="co"&&b.kind==="remember"});if(at<0)at=s.blocks.length;
  s.blocks.splice(at,0,T[s.id])})})({
 "idea": {
  "t": "co",
  "kind": "tip",
  "title": "Tips and tricks",
  "md": "- Check two words first: **directed** and **negative**. They decide which edges you may use and which algorithm is safe.\n- Write distances in one row and update it as you relax, so no value is forgotten.\n- A distance estimate only ever goes down."
 },
 "bf": {
  "t": "co",
  "kind": "tip",
  "title": "Tips and tricks",
  "md": "- For Floyd-Warshall options, check the order of the indices: the formula is $\\min(d[i][j],\\,d[i][k]+d[k][j])$.\n- \"Dynamic programming\" is right for both algorithms; \"greedy\" is a distractor.\n- Bellman-Ford only: stop early by hand, because if a full round changes nothing, later rounds change nothing. Do not do this in Floyd-Warshall."
 },
 "mst": {
  "t": "co",
  "kind": "tip",
  "title": "Tips and tricks",
  "md": "- For total weight use Kruskal; for visiting order use Prim.\n- Count the edges you took: stop at exactly $V-1$.\n- For \"always true\" statements, try to break each one with a triangle before accepting it."
 }
});

/* Everyday pictures for the idea. */
(function(A){PDSA.topics["graphs"].sections.forEach(function(s){if(A[s.id])s.blocks.splice(1,0,A[s.id])})})({
 "idea": {
  "t": "co",
  "kind": "analogy",
  "title": "Picture it",
  "md": "Noting travel times on a map: whenever you hear of a quicker way to a town, cross out the old time and write the new one."
 },
 "dij": {
  "t": "co",
  "kind": "analogy",
  "title": "Picture it",
  "md": "Water poured at the source spreads along pipes. The place it reaches next is always the nearest dry one, and once wet it cannot be reached any earlier."
 },
 "bf": {
  "t": "co",
  "kind": "analogy",
  "title": "Picture it",
  "md": "Bellman-Ford is passing news person to person, one step per round. Floyd-Warshall is asking, for each town in turn, whether stopping there shortens any trip."
 },
 "mst": {
  "t": "co",
  "kind": "analogy",
  "title": "Picture it",
  "md": "Laying cable to connect every village for the least money: buy the cheapest link that joins something not yet joined."
 },
 "dsu": {
  "t": "co",
  "kind": "analogy",
  "title": "Picture it",
  "md": "Clubs with one captain each. Two people share a club if asking \"who is your captain?\" gives the same name. Merging clubs changes only one captain's answer."
 }
});

/* New words and explain-it-back, one per lesson. */
(function(W){PDSA.topics["graphs"].sections.forEach(function(s){var w=W[s.id];if(!w)return;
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
     "**weight**",
     "the cost of an edge"
    ],
    [
     "**distance**",
     "the cost of the cheapest path"
    ],
    [
     "**relax**",
     "lower an estimate when a cheaper route is found"
    ]
   ]
  },
  {
   "t": "back",
   "q": "What does relaxing an edge do?",
   "a": "It checks whether going through the start of the edge is cheaper than the current estimate for its end, and keeps the smaller value."
  }
 ],
 "dij": [
  {
   "t": "table",
   "head": [
    "New word",
    "Meaning"
   ],
   "rows": [
    [
     "**finalised**",
     "a vertex whose distance will not change again"
    ],
    [
     "**frontier**",
     "reached but not yet finalised vertices"
    ],
    [
     "**min-heap**",
     "a structure that returns the smallest estimate quickly"
    ]
   ]
  },
  {
   "t": "back",
   "q": "Why do negative edges break Dijkstra?",
   "a": "A finalised vertex is never revisited, but a negative edge found later could give it a cheaper route."
  }
 ],
 "bf": [
  {
   "t": "table",
   "head": [
    "New word",
    "Meaning"
   ],
   "rows": [
    [
     "**round**",
     "one pass that relaxes every edge"
    ],
    [
     "**negative cycle**",
     "a cycle whose total weight is below 0"
    ],
    [
     "**intermediate vertex**",
     "a stop allowed in the middle of a path"
    ]
   ]
  },
  {
   "t": "back",
   "q": "How is a negative cycle detected?",
   "a": "Bellman-Ford: a further round still improves a distance. Floyd-Warshall: a diagonal entry becomes negative."
  }
 ],
 "mst": [
  {
   "t": "table",
   "head": [
    "New word",
    "Meaning"
   ],
   "rows": [
    [
     "**spanning tree**",
     "joins all vertices with no cycle"
    ],
    [
     "**cut**",
     "a split of the vertices into two groups"
    ],
    [
     "**bridge**",
     "an edge whose removal disconnects the graph"
    ]
   ]
  },
  {
   "t": "back",
   "q": "State the cut and cycle rules in your own words.",
   "a": "The cheapest edge across any split is safe to take; the strictly most expensive edge of any cycle is safe to leave out."
  }
 ],
 "dsu": [
  {
   "t": "table",
   "head": [
    "New word",
    "Meaning"
   ],
   "rows": [
    [
     "**representative**",
     "the root that names a set"
    ],
    [
     "**path compression**",
     "pointing visited nodes straight at the root"
    ],
    [
     "**union by size**",
     "hanging the smaller tree under the larger"
    ]
   ]
  },
  {
   "t": "back",
   "q": "How does union-find detect a cycle in Kruskal's method?",
   "a": "If both ends of an edge already have the same root, they are connected, so adding the edge would close a cycle."
  }
 ]
});
/* Gap fill: facts that past-question options ask about. Examples were run in code. [ADDED] */
(function(B){PDSA.topics["graphs"].sections.forEach(function(s){if(s.id!=="idea")return;var n=s.blocks.length,i=n&&s.blocks[n-1].t==="back"?n-1:n;Array.prototype.splice.apply(s.blocks,[i,0].concat(B))})})([
 {
  "t": "p",
  "md": "### Distinct weights do not mean a unique shortest path\n\nFour roads, all with **different** weights: $A\\to B=1$, $B\\to D=4$, $A\\to C=2$, $C\\to D=3$. Add up the two routes from $A$ to $D$."
 },
 {
  "t": "table",
  "head": [
   "Route",
   "Sum",
   "Total"
  ],
  "rows": [
   [
    "$A\\to B\\to D$",
    "$1+4$",
    "**5**"
   ],
   [
    "$A\\to C\\to D$",
    "$2+3$",
    "**5**"
   ]
  ]
 },
 {
  "t": "p",
  "md": "Two different routes, the same cost. What matters for a shortest path is the **sum**, and different numbers can add to the same sum."
 },
 {
  "t": "co",
  "kind": "warn",
  "title": "Do not copy the spanning-tree rule",
  "md": "Distinct edge weights guarantee a **unique minimum spanning tree**. They guarantee **nothing** about shortest paths being unique."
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
 "topic": "graphs",
 "edit": {
  "idea": {
   "blocks": [
    {
     "keep": "How do distance estimates become correct?"
    },
    {
     "keep": "New word"
    },
    {
     "keep": "Noting travel times on a map"
    },
    {
     "t": "p",
     "md": "Vertices, edges and the two storage forms come from the earlier lesson on graphs. Here every edge $u\\to v$ carries a **weight**, and the list stores pairs: $\\texttt{adj[u] = [(v, w), ...]}$."
    },
    {
     "keep": "A **weighted graph** has vertices"
    },
    {
     "keep": "Not the same as fewest vertices"
    },
    {
     "keep": "is the only move"
    },
    {
     "keep": "def relax(u, v, w, dist)"
    },
    {
     "keep": "Line 2 asks"
    },
    {
     "keep": "Triangle inequality for shortest paths"
    },
    {
     "keep": "Each relaxation can only lower"
    },
    {
     "keep": "Watch a guess get better"
    },
    {
     "keep": "The only difference between the algorithms"
    },
    {
     "keep": "Question it answers"
    },
    {
     "keep": "Going around it again"
    },
    {
     "keep": "Relax by hand"
    },
    {
     "keep": "Going round for ever"
    },
    {
     "keep": "Choose the algorithm from the wording"
    },
    {
     "keep": "shortest path = fewest vertices"
    },
    {
     "keep": "Can there be more than one shortest path"
    },
    {
     "keep": "Do not copy the spanning-tree rule"
    },
    {
     "keep": "Count the shortest paths"
    },
    {
     "keep": "Turning weights into extra vertices"
    },
    {
     "keep": "All pairs, every edge the same weight"
    },
    {
     "keep": "Check two words first"
    },
    {
     "keep": "What does relaxing an edge do"
    },
    {
     "keep": "Relax: take it only if it is cheaper"
    },
    {
     "keep": "Method for any exam question"
    }
   ]
  },
  "dij": {
   "blocks": [
    {
     "keep": "Why can the closest unfinished vertex be fixed"
    },
    {
     "keep": "New word"
    },
    {
     "keep": "Water poured at the source"
    },
    {
     "keep": "**Idea (the greedy step).**"
    },
    {
     "keep": "(1) dist[s]=0"
    },
    {
     "t": "p",
     "md": "The run below uses these **directed** edges: S→A 4, S→B 1, B→A 2, B→C 5, A→C 1, C→D 3."
    },
    {
     "keep": "Dijkstra on a small graph from S"
    },
    {
     "keep": "The same run as a table"
    },
    {
     "t": "co",
     "kind": "formula",
     "title": "Why the chosen distance is final",
     "md": "**Claim:** every visited vertex has its true distance. It holds at the start (only $s$). Let $u$ be the unvisited vertex with the smallest dist, and take **any** route from $s$ to $u$. Somewhere it leaves the visited set for the first time, by an edge $x\\to y$ with $x$ visited and $y$ not. Because $x$ is correct and its edges were relaxed, reaching $y$ this way costs at least $dist[y]$, and $dist[y]\\ge dist[u]$ since $u$ was the smallest. The rest of the route, from $y$ to $u$, adds only **non-negative** weights. So the whole route costs at least $dist[u]$: nothing can beat it."
    },
    {
     "keep": "Why negative edges break it"
    },
    {
     "keep": "One negative edge is enough"
    },
    {
     "keep": "def dijkstra(adj, s)"
    },
    {
     "keep": "Line-by-line"
    },
    {
     "t": "co",
     "kind": "notice",
     "title": "Old entries stay in the heap",
     "md": "Python’s heap cannot lower an entry in place, so an improved distance is pushed again. In the run above A is pushed with 4 and later with 3. The 3 comes out first; when the 4 appears, A is already visited, so it is skipped."
    },
    {
     "keep": "each vertex is finalised once and each edge"
    },
    {
     "keep": "each, $V$ times"
    },
    {
     "keep": "the path always has the fewest vertices"
    },
    {
     "keep": "When two unvisited vertices have the same"
    },
    {
     "keep": "Order with a tie"
    },
    {
     "keep": "picking the smallest edge weight instead"
    },
    {
     "keep": "Why do negative edges break Dijkstra"
    },
    {
     "keep": "Fix the nearest, then relax"
    },
    {
     "keep": "Pick the smallest unfinished distance"
    }
   ],
   "drop": [
    "gp-q4",
    "gp-q21"
   ],
   "quiz": [
    {
     "id": "gp-n13",
     "concept": "Check",
     "type": "SA",
     "stem": "Directed edges S→A 7, S→B 2, B→C 4, C→A 1, B→A 8. Run Dijkstra from S. Final distance to A?",
     "num": {
      "ans": 7,
      "tol": 0
     },
     "diff": "medium",
     "explain": "A: direct 7; via B 10; via B then C 2+4+1 = 7. The minimum is 7.",
     "sec": "dij"
    },
    {
     "id": "gp-n14",
     "concept": "Check",
     "type": "SA",
     "stem": "Directed edges S→A 3, S→B 6, A→B 2, A→C 7, B→C 1, C→D 2. Distance from S to D?",
     "num": {
      "ans": 8,
      "tol": 0
     },
     "diff": "medium",
     "explain": "A=3, B=5, C=6, D=8.",
     "sec": "dij"
    },
    {
     "id": "gp-n12",
     "concept": "Check",
     "type": "MCQ",
     "stem": "Directed edges P→Q 5, P→R 2, R→Q 1, Q→T 4, R→T 9. In which order are the vertices finalised from P?",
     "options": [
      "P, Q, R, T",
      "P, R, Q, T",
      "P, R, T, Q",
      "P, Q, T, R"
     ],
     "key": [
      1
     ],
     "diff": "medium",
     "explain": "R at 2, then Q at 3 (through R), then T at 7.",
     "why": {
      "A": "Q is 5 at first but R (2) is smaller.",
      "B": "Correct.",
      "C": "T is 11 through R and 7 through Q, larger than Q’s 3.",
      "D": "R is the closest after P."
     },
     "sec": "dij"
    },
    {
     "id": "gp-dj-trace",
     "type": "TRACE",
     "label": "Practice 1 of 2: fill in the trace",
     "sec": "dij",
     "source": "S",
     "alt": "directed weighted graph on S, T, U, V, W, X",
     "stem": "Run Dijkstra from **S** on this directed graph. At each step choose the vertex to visit, then update the distances. Ties go in alphabetical order.",
     "graph": {
      "directed": true,
      "W": 360,
      "H": 300,
      "nodes": [
       "S",
       "T",
       "U",
       "V",
       "W",
       "X"
      ],
      "pos": {
       "S": [
        30,
        150
       ],
       "T": [
        120,
        45
       ],
       "U": [
        120,
        255
       ],
       "V": [
        250,
        45
       ],
       "W": [
        250,
        255
       ],
       "X": [
        330,
        150
       ]
      },
      "edges": [
       [
        "S",
        "T",
        7
       ],
       [
        "S",
        "U",
        2
       ],
       [
        "S",
        "V",
        12
       ],
       [
        "U",
        "T",
        3
       ],
       [
        "U",
        "W",
        8
       ],
       [
        "T",
        "V",
        3
       ],
       [
        "T",
        "W",
        3
       ],
       [
        "V",
        "T",
        1
       ],
       [
        "V",
        "X",
        6
       ],
       [
        "W",
        "X",
        2
       ]
      ]
     }
    },
    {
     "id": "gp-dj-solo",
     "concept": "Check",
     "type": "MCQ",
     "stem": "Dijkstra runs from **H** on this undirected graph. Vertices with equal distance are visited in alphabetical order. In which order are the vertices visited?",
     "options": [
      "H, J, I, K, L, M",
      "H, J, I, K, M, L",
      "H, J, I, L, K, M",
      "H, J, K, I, L, M"
     ],
     "key": [
      0
     ],
     "diff": "medium",
     "explain": "H (0). J (2). I improves to 2 + 3 = 5, so I is next. K = 9 and L = 9 tie: K, then L. M = 9 + 1 = 10 is last.",
     "why": {
      "A": "Correct.",
      "B": "This takes the cheapest edge each time (K–M costs 1). That is Prim. Dijkstra compares distances from H: M is 10, L is 9.",
      "C": "K and L both have distance 9. Alphabetical order puts K first.",
      "D": "After J, vertex I has distance 5 and K has 9, so I comes first."
     },
     "sec": "dij",
     "label": "Practice 2 of 2: on your own",
     "fig": {
      "graph": {
       "directed": false,
       "id": "djsolo",
       "W": 360,
       "H": 290,
       "nodes": [
        "H",
        "I",
        "J",
        "K",
        "L",
        "M"
       ],
       "pos": {
        "H": [
         35,
         145
        ],
        "I": [
         175,
         145
        ],
        "J": [
         120,
         255
        ],
        "K": [
         285,
         230
        ],
        "L": [
         175,
         35
        ],
        "M": [
         325,
         95
        ]
       },
       "edges": [
        [
         "H",
         "J",
         2
        ],
        [
         "H",
         "I",
         6
        ],
        [
         "H",
         "L",
         9
        ],
        [
         "J",
         "I",
         3
        ],
        [
         "J",
         "K",
         7
        ],
        [
         "I",
         "K",
         4
        ],
        [
         "K",
         "M",
         1
        ],
        [
         "L",
         "M",
         2
        ]
       ]
      }
     }
    }
   ]
  },
  "mst": {
   "quiz": [
    {
     "id": "gp-q25",
     "concept": "Count",
     "type": "SA",
     "stem": "Square with one diagonal, all 5 edges weight 1: number of MSTs?",
     "num": {
      "ans": 8,
      "tol": 0
     },
     "diff": "hard",
     "explain": "All five edges tie, so count the spanning trees. A tree on 4 vertices has 3 edges: choose 3 of 5 = 10 ways. The diagonal splits the square into 2 triangles, and those 2 choices are cycles. 10 − 2 = **8**.",
     "sec": "mst"
    }
   ],
   "blocks": [
    {
     "keep": "Which edges connect everything at the least total cost"
    },
    {
     "keep": "Laying cable to connect every village"
    },
    {
     "keep": "A **spanning tree** of a connected graph"
    },
    {
     "t": "p",
     "md": "A **cut** splits the vertices into two non-empty groups. The edges with one end in each group **cross** it."
    },
    {
     "t": "back",
     "q": "Villages {a, b} already have cable among themselves, and so do {c, d}. The only possible links between the two groups are a–c 5, a–d 3 and b–c 4. All weights in the network differ. Which of the three is certainly worth buying? Decide before opening.",
     "a": "a–d (3), the cheapest link across the split. The next rule says why this is always safe."
    },
    {
     "t": "co",
     "kind": "formula",
     "title": "Cut rule",
     "md": "The **lightest edge crossing** any cut belongs to some MST, and to **every** MST if the weights are distinct."
    },
    {
     "t": "p",
     "md": "**Why.** Take a minimum tree $T$ that leaves out this lightest crossing edge $e$. Adding $e$ to $T$ makes exactly one cycle. The cycle crosses from one group to the other through $e$, so it must cross **back** through another crossing edge $f$. Remove $f$: the result is again a spanning tree, with weight $T+e-f$. Since $e$ is the lightest crossing edge, $e\\le f$, so the new tree is no heavier. Therefore some MST contains $e$. If $e<f$ strictly, the new tree is cheaper, so $T$ was not minimum."
    },
    {
     "t": "co",
     "kind": "formula",
     "title": "Cycle rule",
     "md": "An edge that is **strictly heavier than every other edge of some cycle** is in **no** MST."
    },
    {
     "t": "p",
     "md": "**Why.** Suppose a minimum tree uses such an edge $f$. Removing $f$ splits the tree into two pieces. The rest of the cycle still joins the two ends of $f$, so one of its edges $e$ crosses between the pieces. Adding $e$ rejoins them into a spanning tree, and $e<f$ makes it cheaper than a minimum tree: impossible."
    },
    {
     "keep": "Typical wrong statements",
     "set": {
      "md": "**What is not guaranteed.** The lightest edge between $X$ and $Y$ need **not** lie on every path from $s$ to $t$ (other routes exist). The lightest edge of a cycle need not be in the MST. The heaviest edge of the whole graph is excluded only if it lies on a cycle: a **bridge** (an edge whose removal disconnects the graph) is in every spanning tree."
     }
    },
    {
     "keep": "A cheap tree is not a short route"
    },
    {
     "t": "back",
     "q": "\"The heaviest edge of a graph is never in any MST.\" True or false? Find a reason or a counter-example.",
     "a": "False. In the path P–Q (1), Q–R (9) the edge of weight 9 is the only way to reach R. A bridge lies on no cycle, so the cycle rule says nothing about it."
    },
    {
     "keep": "Repeatedly add the cheapest edge that joins"
    },
    {
     "t": "p",
     "md": "Each step of Prim **is** the cut rule, with the cut \"in the tree\" against \"not yet in the tree\". That is why every edge it takes is safe."
    },
    {
     "t": "frames",
     "title": "Prim on a 6-vertex graph, start A",
     "frames": [
      {
       "fig": {
        "graph": {
         "nodes": [
          "A",
          "B",
          "C",
          "D",
          "E",
          "F"
         ],
         "edges": [
          [
           "A",
           "B",
           4
          ],
          [
           "A",
           "C",
           2
          ],
          [
           "B",
           "C",
           1
          ],
          [
           "B",
           "D",
           5
          ],
          [
           "C",
           "D",
           8
          ],
          [
           "C",
           "E",
           10
          ],
          [
           "D",
           "E",
           2
          ],
          [
           "D",
           "F",
           6
          ],
          [
           "E",
           "F",
           3
          ]
         ],
         "directed": false,
         "W": 500,
         "H": 270,
         "pos": {
          "A": [
           50,
           60
          ],
          "B": [
           180,
           30
          ],
          "C": [
           150,
           190
          ],
          "D": [
           320,
           60
          ],
          "E": [
           330,
           210
          ],
          "F": [
           470,
           130
          ]
         },
         "alt": "Prim start",
         "id": "mst",
         "hlNodes": [
          "A"
         ],
         "hlEdges": []
        }
       },
       "text": "**Start.** The tree is just A."
      },
      {
       "fig": {
        "graph": {
         "nodes": [
          "A",
          "B",
          "C",
          "D",
          "E",
          "F"
         ],
         "edges": [
          [
           "A",
           "B",
           4
          ],
          [
           "A",
           "C",
           2
          ],
          [
           "B",
           "C",
           1
          ],
          [
           "B",
           "D",
           5
          ],
          [
           "C",
           "D",
           8
          ],
          [
           "C",
           "E",
           10
          ],
          [
           "D",
           "E",
           2
          ],
          [
           "D",
           "F",
           6
          ],
          [
           "E",
           "F",
           3
          ]
         ],
         "directed": false,
         "W": 500,
         "H": 270,
         "pos": {
          "A": [
           50,
           60
          ],
          "B": [
           180,
           30
          ],
          "C": [
           150,
           190
          ],
          "D": [
           320,
           60
          ],
          "E": [
           330,
           210
          ],
          "F": [
           470,
           130
          ]
         },
         "alt": "Prim adds C",
         "id": "mst",
         "hlNodes": [
          "A",
          "C"
         ],
         "hlEdges": [
          1
         ]
        }
       },
       "text": "**Tree {A}.** Edges leaving it: AB 4, AC 2. Cheapest: **AC (2)**, so add **C**. Weight so far: 2."
      },
      {
       "fig": {
        "graph": {
         "nodes": [
          "A",
          "B",
          "C",
          "D",
          "E",
          "F"
         ],
         "edges": [
          [
           "A",
           "B",
           4
          ],
          [
           "A",
           "C",
           2
          ],
          [
           "B",
           "C",
           1
          ],
          [
           "B",
           "D",
           5
          ],
          [
           "C",
           "D",
           8
          ],
          [
           "C",
           "E",
           10
          ],
          [
           "D",
           "E",
           2
          ],
          [
           "D",
           "F",
           6
          ],
          [
           "E",
           "F",
           3
          ]
         ],
         "directed": false,
         "W": 500,
         "H": 270,
         "pos": {
          "A": [
           50,
           60
          ],
          "B": [
           180,
           30
          ],
          "C": [
           150,
           190
          ],
          "D": [
           320,
           60
          ],
          "E": [
           330,
           210
          ],
          "F": [
           470,
           130
          ]
         },
         "alt": "Prim adds B",
         "id": "mst",
         "hlNodes": [
          "A",
          "C",
          "B"
         ],
         "hlEdges": [
          1,
          2
         ]
        }
       },
       "text": "**Tree {A, C}.** Edges leaving it: AB 4, CB 1, CD 8, CE 10. Cheapest: **CB (1)**, so add **B**. Weight so far: 3."
      },
      {
       "fig": {
        "graph": {
         "nodes": [
          "A",
          "B",
          "C",
          "D",
          "E",
          "F"
         ],
         "edges": [
          [
           "A",
           "B",
           4
          ],
          [
           "A",
           "C",
           2
          ],
          [
           "B",
           "C",
           1
          ],
          [
           "B",
           "D",
           5
          ],
          [
           "C",
           "D",
           8
          ],
          [
           "C",
           "E",
           10
          ],
          [
           "D",
           "E",
           2
          ],
          [
           "D",
           "F",
           6
          ],
          [
           "E",
           "F",
           3
          ]
         ],
         "directed": false,
         "W": 500,
         "H": 270,
         "pos": {
          "A": [
           50,
           60
          ],
          "B": [
           180,
           30
          ],
          "C": [
           150,
           190
          ],
          "D": [
           320,
           60
          ],
          "E": [
           330,
           210
          ],
          "F": [
           470,
           130
          ]
         },
         "alt": "Prim adds D",
         "id": "mst",
         "hlNodes": [
          "A",
          "C",
          "B",
          "D"
         ],
         "hlEdges": [
          1,
          2,
          3
         ]
        }
       },
       "text": "**Tree {A, C, B}.** Edges leaving it: BD 5, CD 8, CE 10. Cheapest: **BD (5)**, so add **D**. Weight so far: 8."
      },
      {
       "fig": {
        "graph": {
         "nodes": [
          "A",
          "B",
          "C",
          "D",
          "E",
          "F"
         ],
         "edges": [
          [
           "A",
           "B",
           4
          ],
          [
           "A",
           "C",
           2
          ],
          [
           "B",
           "C",
           1
          ],
          [
           "B",
           "D",
           5
          ],
          [
           "C",
           "D",
           8
          ],
          [
           "C",
           "E",
           10
          ],
          [
           "D",
           "E",
           2
          ],
          [
           "D",
           "F",
           6
          ],
          [
           "E",
           "F",
           3
          ]
         ],
         "directed": false,
         "W": 500,
         "H": 270,
         "pos": {
          "A": [
           50,
           60
          ],
          "B": [
           180,
           30
          ],
          "C": [
           150,
           190
          ],
          "D": [
           320,
           60
          ],
          "E": [
           330,
           210
          ],
          "F": [
           470,
           130
          ]
         },
         "alt": "Prim adds E",
         "id": "mst",
         "hlNodes": [
          "A",
          "C",
          "B",
          "D",
          "E"
         ],
         "hlEdges": [
          1,
          2,
          3,
          6
         ]
        }
       },
       "text": "**Tree {A, C, B, D}.** Edges leaving it: CE 10, DE 2, DF 6. Cheapest: **DE (2)**, so add **E**. Weight so far: 10."
      },
      {
       "fig": {
        "graph": {
         "nodes": [
          "A",
          "B",
          "C",
          "D",
          "E",
          "F"
         ],
         "edges": [
          [
           "A",
           "B",
           4
          ],
          [
           "A",
           "C",
           2
          ],
          [
           "B",
           "C",
           1
          ],
          [
           "B",
           "D",
           5
          ],
          [
           "C",
           "D",
           8
          ],
          [
           "C",
           "E",
           10
          ],
          [
           "D",
           "E",
           2
          ],
          [
           "D",
           "F",
           6
          ],
          [
           "E",
           "F",
           3
          ]
         ],
         "directed": false,
         "W": 500,
         "H": 270,
         "pos": {
          "A": [
           50,
           60
          ],
          "B": [
           180,
           30
          ],
          "C": [
           150,
           190
          ],
          "D": [
           320,
           60
          ],
          "E": [
           330,
           210
          ],
          "F": [
           470,
           130
          ]
         },
         "alt": "Prim adds F",
         "id": "mst",
         "hlNodes": [
          "A",
          "C",
          "B",
          "D",
          "E",
          "F"
         ],
         "hlEdges": [
          1,
          2,
          3,
          6,
          8
         ]
        }
       },
       "text": "**Tree {A, C, B, D, E}.** Edges leaving it: DF 6, EF 3. Cheapest: **EF (3)**, so add **F**. Weight so far: 13."
      }
     ]
    },
    {
     "keep": "Visiting order: **A, C, B, D, E, F**"
    },
    {
     "keep": "Prim with a min-heap (same idea"
    },
    {
     "keep": "The only difference from Dijkstra"
    },
    {
     "keep": "Sort all edges by weight"
    },
    {
     "t": "p",
     "md": "Kruskal is safe for the same reason: when it takes an edge, that edge is the lightest one leaving the group at one of its ends. When it skips an edge, the edge closes a cycle in which nothing is heavier than it."
    },
    {
     "t": "trace",
     "title": "Kruskal on the same graph (total 13)",
     "head": [
      "#",
      "edge",
      "weight",
      "decision and reason"
     ],
     "rows": [
      [
       "1",
       "B–C",
       "1",
       "take"
      ],
      [
       "2",
       "A–C",
       "2",
       "take"
      ],
      [
       "3",
       "D–E",
       "2",
       "take"
      ],
      [
       "4",
       "E–F",
       "3",
       "take"
      ],
      [
       "5",
       "A–B",
       "4",
       "skip: A, C, B already joins them"
      ],
      [
       "6",
       "B–D",
       "5",
       "take: first link between {A,B,C} and {D,E,F}"
      ],
      [
       "7",
       "D–F",
       "6",
       "skip: D, E, F already joins them"
      ],
      [
       "8",
       "C–D",
       "8",
       "skip: C, B, D already joins them"
      ],
      [
       "9",
       "C–E",
       "10",
       "skip: C, B, D, E already joins them"
      ]
     ],
     "stepper": true,
     "noteLast": false
    },
    {
     "keep": "grows a forest that merges"
    },
    {
     "keep": "When is the MST unique",
     "set": {
      "md": "**When is the MST unique?** Distinct weights guarantee it. The reverse is false: a graph with equal weights can still have only one MST. So look at each tie and ask whether it forces a **choice**: can one of the equal edges be swapped for the other and still leave a spanning tree of the same weight? If both are always taken, or both are always rejected, there is no choice."
     }
    },
    {
     "keep": "Equal weights sit on"
    },
    {
     "t": "co",
     "kind": "formula",
     "title": "Counting MSTs with ties",
     "md": "Take the weights from small to large. At each weight:\n\n1. Join the vertices that the lighter edges already connect into **groups**.\n2. Drop this weight's edges that lie inside one group.\n3. Count the ways to pick as many of the rest as possible **without closing a cycle** between groups.\n\n**Multiply** the counts of all weights. If you may choose an unknown weight $x$ to get the most trees, try $x$ equal to each weight already present, because only ties add choices."
    },
    {
     "t": "ex",
     "level": "exam",
     "title": "Count tie group by tie group",
     "problem": "Edges: A–B 1; B–C, C–D, D–A all 3; B–E, C–E, D–E all 5; A–C 6. How many MSTs does the graph have, and what does each weigh?",
     "asked": "The number of MSTs and their weight.",
     "idea": "After each weight, redraw the connected groups.",
     "steps": [
      "Weight 1: A–B is the only edge. Take it: **1** way. Groups: {A,B}, C, D, E.",
      "Weight 3: B–C, C–D and D–A now form a **triangle** between the groups {A,B}, C and D, although they were not a triangle before. Any 2 of the 3: **3** ways.",
      "Weight 5: only E is left outside, and B–E, C–E and D–E each reach it. Pick 1: **3** ways.",
      "Weight 6: everything is already connected, so A–C is never used."
     ],
     "ans": "$1\\times3\\times3=9$ MSTs, each of weight $1+3+3+5=12$.",
     "mistake": "Looking for cycles in the original drawing only. B–C, C–D and D–A compete because A and B are already joined.",
     "fig": {
      "graph": {
       "nodes": [
        "A",
        "B",
        "C",
        "D",
        "E"
       ],
       "edges": [
        [
         "A",
         "B",
         1
        ],
        [
         "B",
         "C",
         3
        ],
        [
         "C",
         "D",
         3
        ],
        [
         "D",
         "A",
         3
        ],
        [
         "C",
         "E",
         5
        ],
        [
         "D",
         "E",
         5
        ],
        [
         "B",
         "E",
         5
        ],
        [
         "A",
         "C",
         6
        ]
       ],
       "directed": false,
       "W": 500,
       "H": 270,
       "pos": {
        "A": [
         60,
         50
        ],
        "B": [
         60,
         215
        ],
        "C": [
         240,
         215
        ],
        "D": [
         240,
         50
        ],
        "E": [
         440,
         105
        ]
       },
       "alt": "weighted graph on A to E for counting spanning trees",
       "id": "mstc",
       "hlNodes": [],
       "hlEdges": []
      }
     }
    },
    {
     "t": "ex",
     "level": "tricky",
     "title": "When you have to list: two cycles that share an edge",
     "problem": "A triangle P, Q, R and a 4-cycle P, R, S, T share the edge P–R. All six edges have weight 4. How many MSTs are there?",
     "asked": "A number.",
     "idea": "A tree on 5 vertices has 4 edges. Count all choices of 4, then remove those that contain a cycle.",
     "steps": [
      "Choices of 4 edges from 6: $\\binom64=15$.",
      "Choices containing the triangle P,Q,R: its 3 edges plus any 1 of the other 3, so **3**.",
      "Choices containing the 4-cycle P,R,S,T: exactly those 4 edges, so **1**.",
      "The outer cycle has 5 edges, so 4 edges cannot contain it. No choice was counted twice."
     ],
     "ans": "$15-3-1=11$ MSTs.",
     "mistake": "Multiplying 3 for the triangle by 4 for the square. The cycles share edge P–R, so the choices are not independent.",
     "fig": {
      "graph": {
       "nodes": [
        "P",
        "Q",
        "R",
        "S",
        "T"
       ],
       "edges": [
        [
         "P",
         "Q",
         4
        ],
        [
         "Q",
         "R",
         4
        ],
        [
         "R",
         "P",
         4
        ],
        [
         "R",
         "S",
         4
        ],
        [
         "S",
         "T",
         4
        ],
        [
         "T",
         "P",
         4
        ]
       ],
       "directed": false,
       "W": 500,
       "H": 270,
       "pos": {
        "P": [
         220,
         60
        ],
        "Q": [
         70,
         135
        ],
        "R": [
         220,
         215
        ],
        "S": [
         390,
         215
        ],
        "T": [
         390,
         60
        ]
       },
       "alt": "triangle PQR and square PRST sharing edge PR",
       "id": "mstl",
       "hlNodes": [],
       "hlEdges": []
      }
     }
    },
    {
     "t": "p",
     "md": "**Your turn, one weight at a time.** Decide each step before opening it."
    },
    {
     "t": "fig",
     "caption": "Count the MSTs of this graph.",
     "graph": {
      "nodes": [
       "K",
       "L",
       "M",
       "N",
       "O"
      ],
      "edges": [
       [
        "K",
        "L",
        1
       ],
       [
        "M",
        "N",
        1
       ],
       [
        "K",
        "M",
        4
       ],
       [
        "K",
        "N",
        4
       ],
       [
        "L",
        "N",
        4
       ],
       [
        "L",
        "M",
        8
       ],
       [
        "N",
        "O",
        6
       ],
       [
        "M",
        "O",
        6
       ]
      ],
      "directed": false,
      "W": 500,
      "H": 270,
      "pos": {
       "K": [
        60,
        50
       ],
       "L": [
        60,
        215
       ],
       "M": [
        270,
        50
       ],
       "N": [
        270,
        215
       ],
       "O": [
        440,
        135
       ]
      },
      "alt": "weighted graph on K to O for guided counting",
      "id": "msth",
      "hlNodes": [],
      "hlEdges": []
     }
    },
    {
     "t": "back",
     "q": "Step 1. Which weight-1 edges are taken, and which groups of vertices exist afterwards?",
     "a": "Both K–L and M–N are taken (1 way). Groups: {K,L}, {M,N} and O."
    },
    {
     "t": "back",
     "q": "Step 2. At weight 4, how many different choices are there?",
     "a": "K–M, K–N and L–N all join the same two groups, so exactly one is taken: 3 ways."
    },
    {
     "t": "back",
     "q": "Step 3. Finish with weights 6 and 8. How many MSTs, and of what weight?",
     "a": "O joins by M–O or N–O: 2 ways. L–M (8) is never needed. 1 × 3 × 2 = 6 MSTs, each of weight 1 + 1 + 4 + 6 = 12."
    },
    {
     "keep": "make the total come out right"
    },
    {
     "t": "ex",
     "level": "tricky",
     "title": "Make the MST as heavy as possible",
     "problem": "Edges: A–B, A–C, B–C, B–D, C–D, D–E. Give them the weights 1 to 6, each used once, so that the MST weighs as much as possible. What is that weight?",
     "asked": "The largest possible MST weight.",
     "idea": "An MST is forced to use some edges. Waste cheap weights on edges it can skip.",
     "steps": [
      "D–E is a bridge, so it is in every spanning tree: give it **6**.",
      "Among A, B, C, D the two cheapest weights, 1 and 2, are always taken: two edges cannot form a cycle.",
      "Waste weight 3: put 1, 2 and 3 on the triangle A,B,C. Then the edge of weight 3 is skipped.",
      "D still has to be joined. The cheapest weight left for B–D or C–D is 4."
     ],
     "ans": "$1+2+4+6=13$.",
     "mistake": "Giving the large weights to any edges you like. Only a bridge, or an edge the tree cannot avoid, adds its full weight.",
     "fig": {
      "graph": {
       "nodes": [
        "A",
        "B",
        "C",
        "D",
        "E"
       ],
       "edges": [
        [
         "A",
         "B"
        ],
        [
         "A",
         "C"
        ],
        [
         "B",
         "C"
        ],
        [
         "B",
         "D"
        ],
        [
         "C",
         "D"
        ],
        [
         "D",
         "E"
        ]
       ],
       "directed": false,
       "W": 500,
       "H": 270,
       "pos": {
        "A": [
         60,
         135
        ],
        "B": [
         190,
         55
        ],
        "C": [
         190,
         215
        ],
        "D": [
         320,
         135
        ],
        "E": [
         440,
         135
        ]
       },
       "alt": "triangle ABC, D joined to B and C, E hanging from D",
       "id": "mstx",
       "hlNodes": [],
       "hlEdges": []
      }
     }
    },
    {
     "t": "back",
     "q": "A triangle has A–B 4, B–C 7 and A–C X (a whole number). What is the smallest X for which A–C is in no MST?",
     "a": "X = 8. At X = 7 there is a tie with B–C, so some MST still uses A–C. At 8 it is the strictly heaviest edge of the cycle."
    },
    {
     "t": "back",
     "q": "A complete graph on vertices 0 to 3 has weight-matrix rows (0,5,2,9), (5,0,4,7), (2,4,0,6), (9,7,6,0). What is the MST weight?",
     "a": "Prim from 0: take 2 (to vertex 2), then 4 (vertex 2 to 1), then 6 (vertex 2 to 3). Total 12. Each pair appears twice in the matrix, so never just add the three smallest entries."
    },
    {
     "keep": "Statement type"
    },
    {
     "keep": "Prim sorts all edges first",
     "set": {
      "rows": [
       [
        "Prim sorts all edges first",
        "that is Kruskal"
       ],
       [
        "start vertex changes the MST weight",
        "only the order; weight is the same"
       ],
       [
        "two MSTs can differ in weight",
        "all MSTs have the same weight"
       ],
       [
        "spanning tree has $V$ edges",
        "$V-1$ edges"
       ]
      ]
     }
    },
    {
     "t": "co",
     "kind": "tip",
     "title": "Tips and tricks",
     "md": "- For \"always true\" statements, try to break each one with a triangle before accepting it.\n- Count the edges you took: stop at exactly $V-1$."
    },
    {
     "keep": "State the cut and cycle rules"
    },
    {
     "keep": "Cut rule adds, cycle rule removes"
    }
   ]
  }
 },
 "add": [
  {
   "after": "map",
   "sections": [
    {
     "id": "rep",
     "title": "Graphs: the words and how to store them",
     "studying": "What vertices and edges are, and the two standard ways to put a graph into a program.",
     "why": "Every graph algorithm asks the same two things: \"is there an edge here?\" and \"who are the neighbours?\". The storage you pick decides the cost of both.",
     "plain": "A graph is dots joined by lines. Store it as a grid of yes/no answers, or as a list of neighbours for each dot.",
     "blocks": [
      {
       "t": "p",
       "md": "**The question this lesson answers.** How should a program store a graph, and what does that choice cost?"
      },
      {
       "t": "co",
       "kind": "analogy",
       "title": "Picture it",
       "md": "Who follows whom: you can keep a huge table with a tick for every possible pair, or give each person a short list of the accounts they follow."
      },
      {
       "t": "p",
       "md": "A **graph** $G=(V,E)$ is a set of **vertices** $V$ (dots) and a set of **edges** $E$ (links between two dots). In a **directed** graph the edge $u\\to v$ goes one way only. In an **undirected** graph $u - v$ works both ways. A **weighted** graph also puts a number (cost) on each edge."
      },
      {
       "t": "table",
       "head": [
        "Word",
        "Meaning"
       ],
       "rows": [
        [
         "**neighbour** of $u$",
         "a vertex $v$ with an edge $u\\to v$"
        ],
        [
         "**degree**",
         "number of edges at a vertex; directed graphs split it into **indegree** (coming in) and **outdegree** (going out)"
        ],
        [
         "**path**",
         "a walk along edges that does not repeat a vertex"
        ],
        [
         "**cycle**",
         "a route along edges that returns to its start without repeating an edge or any other vertex"
        ],
        [
         "**connected** (undirected)",
         "every vertex can reach every other"
        ]
       ]
      },
      {
       "t": "fig",
       "caption": "The graph used below: 4 vertices and 4 one-way edges.",
       "graph": {
        "nodes": [
         "P",
         "Q",
         "R",
         "S"
        ],
        "edges": [
         [
          "P",
          "Q"
         ],
         [
          "P",
          "R"
         ],
         [
          "Q",
          "R"
         ],
         [
          "S",
          "P"
         ]
        ],
        "directed": true,
        "W": 500,
        "H": 270,
        "pos": {
         "P": [
          90,
          70
         ],
         "Q": [
          330,
          70
         ],
         "R": [
          330,
          200
         ],
         "S": [
          90,
          200
         ]
        },
        "alt": "directed graph P to Q, P to R, Q to R, S to P",
        "id": "rep",
        "hlNodes": [],
        "hlEdges": []
       }
      },
      {
       "t": "p",
       "md": "**Way 1: adjacency matrix.** A $V\\times V$ grid. Row $u$, column $v$ holds 1 if the edge $u\\to v$ exists, else 0. For weights, store the weight and use ∞ for \"no edge\"."
      },
      {
       "t": "table",
       "head": [
        "from \\ to",
        "P",
        "Q",
        "R",
        "S"
       ],
       "rows": [
        [
         "**P**",
         "0",
         "1",
         "1",
         "0"
        ],
        [
         "**Q**",
         "0",
         "0",
         "1",
         "0"
        ],
        [
         "**R**",
         "0",
         "0",
         "0",
         "0"
        ],
        [
         "**S**",
         "1",
         "0",
         "0",
         "0"
        ]
       ]
      },
      {
       "t": "p",
       "md": "Read it both ways: the ones in **row** P are the edges leaving P (outdegree 2); the ones in **column** R are the edges entering R (indegree 2). For an undirected graph the grid is symmetric."
      },
      {
       "t": "p",
       "md": "**Way 2: adjacency list.** For every vertex, keep only the neighbours that exist."
      },
      {
       "t": "code",
       "title": "Both forms, built from one edge list",
       "code": "V = [\"P\", \"Q\", \"R\", \"S\"]\nE = [(\"P\", \"Q\"), (\"P\", \"R\"), (\"Q\", \"R\"), (\"S\", \"P\")]\n\nindex = {v: i for i, v in enumerate(V)}\nmatrix = [[0] * len(V) for _ in V]\nadj = {v: [] for v in V}              # every vertex gets a key, even with no edges\n\nfor u, v in E:\n    matrix[index[u]][index[v]] = 1\n    adj[u].append(v)\n    # undirected graph: also set matrix[v][u] and do adj[v].append(u)\n\n# adj == {\"P\": [\"Q\", \"R\"], \"Q\": [\"R\"], \"R\": [], \"S\": [\"P\"]}"
      },
      {
       "t": "p",
       "md": "**Why the costs differ.** The matrix has a box for every possible pair, so one lookup answers \"is there an edge?\", but finding the neighbours of $u$ means reading all $V$ boxes of its row, mostly zeros. The list stores only real edges, so you read exactly the neighbours, but to test one edge you must search the list."
      },
      {
       "t": "table",
       "head": [
        "Task",
        "Matrix",
        "List"
       ],
       "rows": [
        [
         "space",
         "$O(V^2)$",
         "$O(V+E)$"
        ],
        [
         "is there an edge $u\\to v$?",
         "$O(1)$",
         "$O(\\text{outdegree of }u)$"
        ],
        [
         "list the neighbours of $u$",
         "$O(V)$",
         "$O(\\text{outdegree of }u)$"
        ],
        [
         "visit every edge once",
         "$O(V^2)$",
         "$O(V+E)$"
        ]
       ]
      },
      {
       "t": "co",
       "kind": "notice",
       "title": "The sum that gives O(V+E)",
       "md": "Add up the lengths of all the lists: each directed edge appears once, so the total is $E$. In an undirected graph each edge sits in two lists, so the degrees add to $2E$. This one fact is why searching a whole graph costs $O(V+E)$."
      },
      {
       "t": "ex",
       "level": "exam",
       "title": "Which storage?",
       "problem": "A road map has $V=10{,}000$ junctions and $E=30{,}000$ one-way roads. Compare the space, and the work to look at the neighbours of every junction once.",
       "asked": "Two counts for each form.",
       "idea": "Compare $V^2$ with $V+E$.",
       "steps": [
        "Matrix: $V^2=10^8$ boxes. List: $V+E=4\\times10^4$ entries.",
        "Looking at all neighbours reads the whole structure, so the same two numbers give the work."
       ],
       "ans": "The list is about 2500 times smaller and faster here. Choose the matrix only when the graph is dense or you mostly test single edges.",
       "mistake": "Assuming $O(V+E)$ is always better: when $E\\approx V^2$ the two are the same size."
      },
      {
       "t": "back",
       "q": "Why does finding all neighbours cost more in a matrix?",
       "a": "The matrix row has one box per vertex, so all V boxes must be read even when only a few are 1."
      },
      {
       "t": "co",
       "kind": "remember",
       "title": "Memory line",
       "md": "**Matrix: instant edge test. List: only real neighbours.**"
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
         "Note directed or undirected."
        ],
        [
         "2",
         "Name the storage; it fixes the cost of scanning neighbours."
        ],
        [
         "3",
         "Sum over all vertices: $V^2$ for a matrix, $V+E$ for lists."
        ]
       ]
      }
     ],
     "remember": [
      "Matrix: $O(V^2)$ space. List: $O(V+E)$ space.",
      "Undirected: degrees add to 2E."
     ],
     "quiz": [
      {
       "id": "gp-n1",
       "concept": "Check",
       "type": "SA",
       "stem": "An undirected graph has 7 edges. What do the degrees of all its vertices add up to?",
       "num": {
        "ans": 14,
        "tol": 0
       },
       "diff": "medium",
       "explain": "Each edge is counted at both of its ends: 2 × 7.",
       "sec": "rep"
      },
      {
       "id": "gp-n2",
       "concept": "Check",
       "type": "MCQ",
       "stem": "In the adjacency matrix of a directed graph, how do you find the **indegree** of $v$?",
       "options": [
        "count the ones in row v",
        "count the ones in column v",
        "count the ones on the diagonal",
        "count all the ones"
       ],
       "key": [
        1
       ],
       "diff": "medium",
       "explain": "Column v holds the edges that end at v.",
       "why": {
        "A": "Row v gives the outdegree.",
        "B": "Correct.",
        "C": "The diagonal records self-loops only.",
        "D": "That is the total number of edges."
       },
       "sec": "rep"
      }
     ],
     "diagnostic": {
      "type": "SA",
      "stem": "A directed graph has 5 vertices. How many boxes does its adjacency matrix have?",
      "num": {
       "ans": 25,
       "tol": 0
      },
      "explain": "One box for every ordered pair: 5 × 5.",
      "id": "gr-d-rep",
      "concept": "Quick check",
      "diff": "medium",
      "sec": "rep"
     }
    },
    {
     "id": "bfs",
     "title": "Breadth-first search (BFS): level by level",
     "studying": "The search that visits everything near the start before anything further away.",
     "why": "BFS answers \"can I reach it?\" and \"what is the fewest number of edges?\", and it is the pattern that Dijkstra later upgrades for weights.",
     "plain": "Visit the start, then all its neighbours, then all their unvisited neighbours, and so on. A queue keeps the order.",
     "blocks": [
      {
       "t": "p",
       "md": "**The question this lesson answers.** How do we visit every reachable vertex, closest first?"
      },
      {
       "t": "co",
       "kind": "analogy",
       "title": "Picture it",
       "md": "News spreading: you tell your friends, then each of them tells their own friends. Nobody is told twice, and people hear it in order of distance from you."
      },
      {
       "t": "p",
       "md": "**Two things to remember while searching:** which vertices have been **found** (so none is processed twice), and which found vertices still wait to have their neighbours checked. The waiting ones stand in a **queue**: join at the back, leave from the front."
      },
      {
       "t": "co",
       "kind": "formula",
       "title": "BFS",
       "md": "(1) Mark the start found, level 0, and queue it. (2) Take the front vertex $u$. (3) For each neighbour $v$ not yet found: mark it found, set level($v$) = level($u$) + 1, parent($v$) = $u$, and queue it. (4) Repeat until the queue is empty."
      },
      {
       "t": "p",
       "md": "Graph used here (undirected; neighbours are taken in alphabetical order):\n\n`A: B, C   B: A, D   C: A, D, E   D: B, C, F   E: C, F   F: D, E`"
      },
      {
       "t": "frames",
       "title": "BFS from A",
       "frames": [
        {
         "fig": {
          "graph": {
           "nodes": [
            "A",
            "B",
            "C",
            "D",
            "E",
            "F"
           ],
           "edges": [
            [
             "A",
             "B"
            ],
            [
             "A",
             "C"
            ],
            [
             "B",
             "D"
            ],
            [
             "C",
             "D"
            ],
            [
             "C",
             "E"
            ],
            [
             "D",
             "F"
            ],
            [
             "E",
             "F"
            ]
           ],
           "directed": false,
           "W": 500,
           "H": 270,
           "pos": {
            "A": [
             50,
             135
            ],
            "B": [
             180,
             55
            ],
            "C": [
             180,
             215
            ],
            "D": [
             310,
             55
            ],
            "E": [
             310,
             215
            ],
            "F": [
             440,
             135
            ]
           },
           "alt": "BFS start",
           "id": "bfs",
           "hlNodes": [
            "A"
           ],
           "hlEdges": []
          }
         },
         "text": "**Start.** A gets level 0 and goes into the queue.\n\n`queue: A`"
        },
        {
         "fig": {
          "graph": {
           "nodes": [
            "A",
            "B",
            "C",
            "D",
            "E",
            "F"
           ],
           "edges": [
            [
             "A",
             "B"
            ],
            [
             "A",
             "C"
            ],
            [
             "B",
             "D"
            ],
            [
             "C",
             "D"
            ],
            [
             "C",
             "E"
            ],
            [
             "D",
             "F"
            ],
            [
             "E",
             "F"
            ]
           ],
           "directed": false,
           "W": 500,
           "H": 270,
           "pos": {
            "A": [
             50,
             135
            ],
            "B": [
             180,
             55
            ],
            "C": [
             180,
             215
            ],
            "D": [
             310,
             55
            ],
            "E": [
             310,
             215
            ],
            "F": [
             440,
             135
            ]
           },
           "alt": "BFS after taking A",
           "id": "bfs",
           "hlNodes": [
            "A",
            "B",
            "C"
           ],
           "hlEdges": [
            0,
            1
           ]
          }
         },
         "text": "**Take A** (level 0) from the front. New: **B** gets level 1, **C** gets level 1. \n\n`queue: B, C`"
        },
        {
         "fig": {
          "graph": {
           "nodes": [
            "A",
            "B",
            "C",
            "D",
            "E",
            "F"
           ],
           "edges": [
            [
             "A",
             "B"
            ],
            [
             "A",
             "C"
            ],
            [
             "B",
             "D"
            ],
            [
             "C",
             "D"
            ],
            [
             "C",
             "E"
            ],
            [
             "D",
             "F"
            ],
            [
             "E",
             "F"
            ]
           ],
           "directed": false,
           "W": 500,
           "H": 270,
           "pos": {
            "A": [
             50,
             135
            ],
            "B": [
             180,
             55
            ],
            "C": [
             180,
             215
            ],
            "D": [
             310,
             55
            ],
            "E": [
             310,
             215
            ],
            "F": [
             440,
             135
            ]
           },
           "alt": "BFS after taking B",
           "id": "bfs",
           "hlNodes": [
            "A",
            "B",
            "C",
            "D"
           ],
           "hlEdges": [
            0,
            1,
            2
           ]
          }
         },
         "text": "**Take B** (level 1) from the front. New: **D** gets level 2. Already found, so skip: A.\n\n`queue: C, D`"
        },
        {
         "fig": {
          "graph": {
           "nodes": [
            "A",
            "B",
            "C",
            "D",
            "E",
            "F"
           ],
           "edges": [
            [
             "A",
             "B"
            ],
            [
             "A",
             "C"
            ],
            [
             "B",
             "D"
            ],
            [
             "C",
             "D"
            ],
            [
             "C",
             "E"
            ],
            [
             "D",
             "F"
            ],
            [
             "E",
             "F"
            ]
           ],
           "directed": false,
           "W": 500,
           "H": 270,
           "pos": {
            "A": [
             50,
             135
            ],
            "B": [
             180,
             55
            ],
            "C": [
             180,
             215
            ],
            "D": [
             310,
             55
            ],
            "E": [
             310,
             215
            ],
            "F": [
             440,
             135
            ]
           },
           "alt": "BFS after taking C",
           "id": "bfs",
           "hlNodes": [
            "A",
            "B",
            "C",
            "D",
            "E"
           ],
           "hlEdges": [
            0,
            1,
            2,
            4
           ]
          }
         },
         "text": "**Take C** (level 1) from the front. New: **E** gets level 2. Already found, so skip: A, D.\n\n`queue: D, E`"
        },
        {
         "fig": {
          "graph": {
           "nodes": [
            "A",
            "B",
            "C",
            "D",
            "E",
            "F"
           ],
           "edges": [
            [
             "A",
             "B"
            ],
            [
             "A",
             "C"
            ],
            [
             "B",
             "D"
            ],
            [
             "C",
             "D"
            ],
            [
             "C",
             "E"
            ],
            [
             "D",
             "F"
            ],
            [
             "E",
             "F"
            ]
           ],
           "directed": false,
           "W": 500,
           "H": 270,
           "pos": {
            "A": [
             50,
             135
            ],
            "B": [
             180,
             55
            ],
            "C": [
             180,
             215
            ],
            "D": [
             310,
             55
            ],
            "E": [
             310,
             215
            ],
            "F": [
             440,
             135
            ]
           },
           "alt": "BFS after taking D",
           "id": "bfs",
           "hlNodes": [
            "A",
            "B",
            "C",
            "D",
            "E",
            "F"
           ],
           "hlEdges": [
            0,
            1,
            2,
            4,
            5
           ]
          }
         },
         "text": "**Take D** (level 2) from the front. New: **F** gets level 3. Already found, so skip: B, C.\n\n`queue: E, F`"
        },
        {
         "fig": {
          "graph": {
           "nodes": [
            "A",
            "B",
            "C",
            "D",
            "E",
            "F"
           ],
           "edges": [
            [
             "A",
             "B"
            ],
            [
             "A",
             "C"
            ],
            [
             "B",
             "D"
            ],
            [
             "C",
             "D"
            ],
            [
             "C",
             "E"
            ],
            [
             "D",
             "F"
            ],
            [
             "E",
             "F"
            ]
           ],
           "directed": false,
           "W": 500,
           "H": 270,
           "pos": {
            "A": [
             50,
             135
            ],
            "B": [
             180,
             55
            ],
            "C": [
             180,
             215
            ],
            "D": [
             310,
             55
            ],
            "E": [
             310,
             215
            ],
            "F": [
             440,
             135
            ]
           },
           "alt": "BFS after taking E",
           "id": "bfs",
           "hlNodes": [
            "A",
            "B",
            "C",
            "D",
            "E",
            "F"
           ],
           "hlEdges": [
            0,
            1,
            2,
            4,
            5
           ]
          }
         },
         "text": "**Take E** (level 2) from the front. Nothing new. Already found, so skip: C, F.\n\n`queue: F`"
        },
        {
         "fig": {
          "graph": {
           "nodes": [
            "A",
            "B",
            "C",
            "D",
            "E",
            "F"
           ],
           "edges": [
            [
             "A",
             "B"
            ],
            [
             "A",
             "C"
            ],
            [
             "B",
             "D"
            ],
            [
             "C",
             "D"
            ],
            [
             "C",
             "E"
            ],
            [
             "D",
             "F"
            ],
            [
             "E",
             "F"
            ]
           ],
           "directed": false,
           "W": 500,
           "H": 270,
           "pos": {
            "A": [
             50,
             135
            ],
            "B": [
             180,
             55
            ],
            "C": [
             180,
             215
            ],
            "D": [
             310,
             55
            ],
            "E": [
             310,
             215
            ],
            "F": [
             440,
             135
            ]
           },
           "alt": "BFS after taking F",
           "id": "bfs",
           "hlNodes": [
            "A",
            "B",
            "C",
            "D",
            "E",
            "F"
           ],
           "hlEdges": [
            0,
            1,
            2,
            4,
            5
           ]
          }
         },
         "text": "**Take F** (level 3) from the front. Nothing new. Already found, so skip: D, E.\n\n`queue: empty`"
        }
       ]
      },
      {
       "t": "p",
       "md": "**Result.** Visiting order **A, B, C, D, E, F**. The highlighted edges (each vertex to its parent) form the **BFS tree**."
      },
      {
       "t": "code",
       "title": "BFS with an adjacency list",
       "code": "from collections import deque\n\ndef bfs(adj, s):\n    level = {s: 0}                 # also serves as the \"found\" set\n    parent = {s: None}\n    q = deque([s])\n    while q:\n        u = q.popleft()            # O(1); list.pop(0) would cost O(n)\n        for v in adj[u]:\n            if v not in level:     # mark when you ENQUEUE, so v enters only once\n                level[v] = level[u] + 1\n                parent[v] = u\n                q.append(v)\n    return level, parent"
      },
      {
       "t": "p",
       "md": "**Why the first level is the fewest edges.** At any moment the queue holds some vertices of level $k$ followed only by vertices of level $k+1$. So all of level $k$ is processed before any of level $k+1$. A vertex is therefore found from the **earliest** level that touches it. If a shorter route existed, a vertex on a lower level would have found it first."
      },
      {
       "t": "ex",
       "level": "exam",
       "title": "Rebuild a path from the parents",
       "problem": "Using the run above, give a path from A to F with the fewest edges.",
       "asked": "The vertices in order.",
       "idea": "Walk from F back to its parent until you reach the start, then reverse.",
       "steps": [
        "parent(F) = D.",
        "parent(D) = B.",
        "parent(B) = A, the start."
       ],
       "ans": "A, B, D, F: 3 edges (A, C, E, F is just as short; BFS keeps the one found first).",
       "mistake": "Reading the visiting order as if it were a path. A, B, C, D, E, F is not a walk in the graph."
      },
      {
       "t": "p",
       "md": "**Cost.** Each vertex enters the queue once. When it leaves, its neighbours are scanned once. With **lists** the scans add up to the sum of degrees, so $O(V+E)$. With a **matrix** each scan reads a whole row, so $O(V^2)$."
      },
      {
       "t": "ex",
       "level": "tricky",
       "title": "Weights break the promise",
       "problem": "Edges S–T of weight 10, S–M of weight 1 and M–T of weight 1. What does BFS from S report for T, and what is the cheapest cost?",
       "asked": "Two numbers.",
       "idea": "BFS counts edges and never reads weights.",
       "steps": [
        "BFS finds T directly from S: level 1, using the edge of weight 10.",
        "The route S, M, T has 2 edges but costs 2."
       ],
       "ans": "BFS: 1 edge (cost 10). Cheapest cost: 2.",
       "mistake": "Using BFS for weighted shortest paths. It is correct only when every edge costs the same."
      },
      {
       "t": "co",
       "kind": "warn",
       "title": "Typical mistakes",
       "md": "- Marking a vertex when it **leaves** the queue instead of when it joins: it can be queued many times.\n- Using a stack instead of a queue: that changes the search into a depth-first style order.\n- Forgetting that unreachable vertices never get a level."
      },
      {
       "t": "back",
       "q": "Why does BFS find the fewest-edge distance?",
       "a": "The queue processes all vertices of level k before any of level k+1, so each vertex is first reached from the lowest possible level."
      },
      {
       "t": "co",
       "kind": "remember",
       "title": "Memory line",
       "md": "**Queue in, level by level.**"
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
         "Write the adjacency lists in the stated order."
        ],
        [
         "2",
         "Keep a queue row; take from the front, add new vertices at the back."
        ],
        [
         "3",
         "Record level and parent at the moment of discovery."
        ]
       ]
      }
     ],
     "remember": [
      "BFS uses a queue; mark when enqueued.",
      "Lists $O(V+E)$, matrix $O(V^2)$; level = fewest edges."
     ],
     "quiz": [
      {
       "id": "gp-n3",
       "concept": "Check",
       "type": "MCQ",
       "stem": "Undirected edges 1–2, 1–3, 2–4, 3–5, 4–5, 5–6. BFS from 1, neighbours in increasing order. Visiting order?",
       "options": [
        "1, 2, 4, 5, 3, 6",
        "1, 2, 3, 4, 5, 6",
        "1, 3, 5, 6, 2, 4",
        "1, 2, 3, 5, 4, 6"
       ],
       "key": [
        1
       ],
       "diff": "medium",
       "explain": "Level 0: 1. Level 1: 2, 3. Level 2: 4 (from 2), 5 (from 3). Level 3: 6.",
       "why": {
        "A": "This goes deep first, which is DFS.",
        "B": "Correct.",
        "C": "Neighbour 2 must be taken before 3.",
        "D": "2 is processed before 3, so 4 is queued before 5."
       },
       "sec": "bfs"
      },
      {
       "id": "gp-n4",
       "concept": "Check",
       "type": "SA",
       "stem": "Same graph (1–2, 1–3, 2–4, 3–5, 4–5, 5–6). What is the BFS level of vertex 6 from vertex 1?",
       "num": {
        "ans": 3,
        "tol": 0
       },
       "diff": "medium",
       "explain": "Path 1, 3, 5, 6 has three edges and no shorter one exists.",
       "sec": "bfs"
      },
      {
       "id": "gp-n5",
       "concept": "Check",
       "type": "MCQ",
       "stem": "During one BFS, which queue contents are **impossible**? (levels written in queue order, front first)",
       "options": [
        "2, 2, 3",
        "1, 1, 1",
        "1, 2, 3",
        "3"
       ],
       "key": [
        2
       ],
       "diff": "medium",
       "explain": "The queue never spans more than two consecutive levels.",
       "why": {
        "A": "Possible: level 2 then 3.",
        "B": "Possible: all one level.",
        "C": "Correct: it spans three levels.",
        "D": "Possible: one waiting vertex."
       },
       "sec": "bfs"
      }
     ],
     "diagnostic": {
      "type": "MCQ",
      "stem": "Which structure does BFS use to decide what to explore next?",
      "options": [
       "queue",
       "stack",
       "min-heap"
      ],
      "key": [
       0
      ],
      "explain": "First found is first explored.",
      "id": "gr-d-bfs",
      "concept": "Quick check",
      "diff": "medium",
      "sec": "bfs"
     }
    },
    {
     "id": "dfs",
     "title": "Depth-first search (DFS): go deep, then back up",
     "studying": "The search that follows one path as far as it can before backing up, and the numbers it can record on the way.",
     "why": "The order in which DFS enters and leaves vertices reveals cycles, connected pieces and a valid task order.",
     "plain": "Walk to an unvisited neighbour, from there to another, and keep going. At a dead end, step back and try the next neighbour.",
     "blocks": [
      {
       "t": "p",
       "md": "**The question this lesson answers.** What does a depth-first walk tell us about the shape of a graph?"
      },
      {
       "t": "co",
       "kind": "analogy",
       "title": "Picture it",
       "md": "Exploring a maze with a ball of string: go forward while there is a new passage; at a dead end, follow the string back to the last junction."
      },
      {
       "t": "co",
       "kind": "formula",
       "title": "DFS",
       "md": "visit($u$): mark $u$ visited and note its **pre** number. For each neighbour $v$ of $u$ that is not visited: visit($v$). When no neighbour is left, note the **post** number of $u$ and return. One counter supplies both numbers."
      },
      {
       "t": "code",
       "title": "Recursive DFS with pre and post numbers",
       "code": "def dfs(adj):\n    pre, post, parent = {}, {}, {}\n    clock = 0\n\n    def visit(u):\n        nonlocal clock\n        pre[u] = clock; clock += 1\n        for v in adj[u]:\n            if v not in pre:\n                parent[v] = u\n                visit(v)           # u waits here until v is completely finished\n        post[u] = clock; clock += 1\n\n    for s in adj:                  # restart, so every piece of the graph is covered\n        if s not in pre:\n            parent[s] = None\n            visit(s)\n    return pre, post, parent"
      },
      {
       "t": "p",
       "md": "Graph used here (directed; neighbours in alphabetical order):\n\n`A: B, C, D   B: D   C: D   D: E   E: B`"
      },
      {
       "t": "frames",
       "title": "DFS from A, with the call stack",
       "frames": [
        {
         "fig": {
          "graph": {
           "nodes": [
            "A",
            "B",
            "C",
            "D",
            "E"
           ],
           "edges": [
            [
             "A",
             "B"
            ],
            [
             "A",
             "C"
            ],
            [
             "A",
             "D"
            ],
            [
             "B",
             "D"
            ],
            [
             "C",
             "D"
            ],
            [
             "D",
             "E"
            ],
            [
             "E",
             "B"
            ]
           ],
           "directed": true,
           "W": 500,
           "H": 270,
           "pos": {
            "A": [
             60,
             135
            ],
            "B": [
             200,
             50
            ],
            "C": [
             200,
             225
            ],
            "D": [
             330,
             135
            ],
            "E": [
             440,
             50
            ]
           },
           "alt": "Enter A: pre(A) = 0.",
           "id": "dfs",
           "hlNodes": [
            "A"
           ],
           "hlEdges": []
          }
         },
         "text": "**Enter A**: pre(A) = 0.\n\n`call stack: A`"
        },
        {
         "fig": {
          "graph": {
           "nodes": [
            "A",
            "B",
            "C",
            "D",
            "E"
           ],
           "edges": [
            [
             "A",
             "B"
            ],
            [
             "A",
             "C"
            ],
            [
             "A",
             "D"
            ],
            [
             "B",
             "D"
            ],
            [
             "C",
             "D"
            ],
            [
             "D",
             "E"
            ],
            [
             "E",
             "B"
            ]
           ],
           "directed": true,
           "W": 500,
           "H": 270,
           "pos": {
            "A": [
             60,
             135
            ],
            "B": [
             200,
             50
            ],
            "C": [
             200,
             225
            ],
            "D": [
             330,
             135
            ],
            "E": [
             440,
             50
            ]
           },
           "alt": "Enter B: pre(B) = 1.",
           "id": "dfs",
           "hlNodes": [
            "A",
            "B"
           ],
           "hlEdges": [
            0
           ]
          }
         },
         "text": "**Enter B**: pre(B) = 1.\n\n`call stack: A, B`"
        },
        {
         "fig": {
          "graph": {
           "nodes": [
            "A",
            "B",
            "C",
            "D",
            "E"
           ],
           "edges": [
            [
             "A",
             "B"
            ],
            [
             "A",
             "C"
            ],
            [
             "A",
             "D"
            ],
            [
             "B",
             "D"
            ],
            [
             "C",
             "D"
            ],
            [
             "D",
             "E"
            ],
            [
             "E",
             "B"
            ]
           ],
           "directed": true,
           "W": 500,
           "H": 270,
           "pos": {
            "A": [
             60,
             135
            ],
            "B": [
             200,
             50
            ],
            "C": [
             200,
             225
            ],
            "D": [
             330,
             135
            ],
            "E": [
             440,
             50
            ]
           },
           "alt": "Enter D: pre(D) = 2.",
           "id": "dfs",
           "hlNodes": [
            "A",
            "B",
            "D"
           ],
           "hlEdges": [
            0,
            3
           ]
          }
         },
         "text": "**Enter D**: pre(D) = 2.\n\n`call stack: A, B, D`"
        },
        {
         "fig": {
          "graph": {
           "nodes": [
            "A",
            "B",
            "C",
            "D",
            "E"
           ],
           "edges": [
            [
             "A",
             "B"
            ],
            [
             "A",
             "C"
            ],
            [
             "A",
             "D"
            ],
            [
             "B",
             "D"
            ],
            [
             "C",
             "D"
            ],
            [
             "D",
             "E"
            ],
            [
             "E",
             "B"
            ]
           ],
           "directed": true,
           "W": 500,
           "H": 270,
           "pos": {
            "A": [
             60,
             135
            ],
            "B": [
             200,
             50
            ],
            "C": [
             200,
             225
            ],
            "D": [
             330,
             135
            ],
            "E": [
             440,
             50
            ]
           },
           "alt": "Enter E: pre(E) = 3.",
           "id": "dfs",
           "hlNodes": [
            "A",
            "B",
            "D",
            "E"
           ],
           "hlEdges": [
            0,
            3,
            5
           ]
          }
         },
         "text": "**Enter E**: pre(E) = 3.\n\n`call stack: A, B, D, E`"
        },
        {
         "fig": {
          "graph": {
           "nodes": [
            "A",
            "B",
            "C",
            "D",
            "E"
           ],
           "edges": [
            [
             "A",
             "B"
            ],
            [
             "A",
             "C"
            ],
            [
             "A",
             "D"
            ],
            [
             "B",
             "D"
            ],
            [
             "C",
             "D"
            ],
            [
             "D",
             "E"
            ],
            [
             "E",
             "B"
            ]
           ],
           "directed": true,
           "W": 500,
           "H": 270,
           "pos": {
            "A": [
             60,
             135
            ],
            "B": [
             200,
             50
            ],
            "C": [
             200,
             225
            ],
            "D": [
             330,
             135
            ],
            "E": [
             440,
             50
            ]
           },
           "alt": "Look at E→B: B is still on the stack: a back edge.",
           "id": "dfs",
           "hlNodes": [
            "A",
            "B",
            "D",
            "E"
           ],
           "hlEdges": [
            0,
            3,
            5
           ]
          }
         },
         "text": "Look at E→B: B is **still on the stack**: a **back** edge.\n\n`call stack: A, B, D, E`"
        },
        {
         "fig": {
          "graph": {
           "nodes": [
            "A",
            "B",
            "C",
            "D",
            "E"
           ],
           "edges": [
            [
             "A",
             "B"
            ],
            [
             "A",
             "C"
            ],
            [
             "A",
             "D"
            ],
            [
             "B",
             "D"
            ],
            [
             "C",
             "D"
            ],
            [
             "D",
             "E"
            ],
            [
             "E",
             "B"
            ]
           ],
           "directed": true,
           "W": 500,
           "H": 270,
           "pos": {
            "A": [
             60,
             135
            ],
            "B": [
             200,
             50
            ],
            "C": [
             200,
             225
            ],
            "D": [
             330,
             135
            ],
            "E": [
             440,
             50
            ]
           },
           "alt": "Leave E: post(E) = 4.",
           "id": "dfs",
           "hlNodes": [
            "A",
            "B",
            "D",
            "E"
           ],
           "hlEdges": [
            0,
            3,
            5
           ]
          }
         },
         "text": "**Leave E**: post(E) = 4.\n\n`call stack after returning: A, B, D`"
        },
        {
         "fig": {
          "graph": {
           "nodes": [
            "A",
            "B",
            "C",
            "D",
            "E"
           ],
           "edges": [
            [
             "A",
             "B"
            ],
            [
             "A",
             "C"
            ],
            [
             "A",
             "D"
            ],
            [
             "B",
             "D"
            ],
            [
             "C",
             "D"
            ],
            [
             "D",
             "E"
            ],
            [
             "E",
             "B"
            ]
           ],
           "directed": true,
           "W": 500,
           "H": 270,
           "pos": {
            "A": [
             60,
             135
            ],
            "B": [
             200,
             50
            ],
            "C": [
             200,
             225
            ],
            "D": [
             330,
             135
            ],
            "E": [
             440,
             50
            ]
           },
           "alt": "Leave D: post(D) = 5.",
           "id": "dfs",
           "hlNodes": [
            "A",
            "B",
            "D",
            "E"
           ],
           "hlEdges": [
            0,
            3,
            5
           ]
          }
         },
         "text": "**Leave D**: post(D) = 5.\n\n`call stack after returning: A, B`"
        },
        {
         "fig": {
          "graph": {
           "nodes": [
            "A",
            "B",
            "C",
            "D",
            "E"
           ],
           "edges": [
            [
             "A",
             "B"
            ],
            [
             "A",
             "C"
            ],
            [
             "A",
             "D"
            ],
            [
             "B",
             "D"
            ],
            [
             "C",
             "D"
            ],
            [
             "D",
             "E"
            ],
            [
             "E",
             "B"
            ]
           ],
           "directed": true,
           "W": 500,
           "H": 270,
           "pos": {
            "A": [
             60,
             135
            ],
            "B": [
             200,
             50
            ],
            "C": [
             200,
             225
            ],
            "D": [
             330,
             135
            ],
            "E": [
             440,
             50
            ]
           },
           "alt": "Leave B: post(B) = 6.",
           "id": "dfs",
           "hlNodes": [
            "A",
            "B",
            "D",
            "E"
           ],
           "hlEdges": [
            0,
            3,
            5
           ]
          }
         },
         "text": "**Leave B**: post(B) = 6.\n\n`call stack after returning: A`"
        },
        {
         "fig": {
          "graph": {
           "nodes": [
            "A",
            "B",
            "C",
            "D",
            "E"
           ],
           "edges": [
            [
             "A",
             "B"
            ],
            [
             "A",
             "C"
            ],
            [
             "A",
             "D"
            ],
            [
             "B",
             "D"
            ],
            [
             "C",
             "D"
            ],
            [
             "D",
             "E"
            ],
            [
             "E",
             "B"
            ]
           ],
           "directed": true,
           "W": 500,
           "H": 270,
           "pos": {
            "A": [
             60,
             135
            ],
            "B": [
             200,
             50
            ],
            "C": [
             200,
             225
            ],
            "D": [
             330,
             135
            ],
            "E": [
             440,
             50
            ]
           },
           "alt": "Enter C: pre(C) = 7.",
           "id": "dfs",
           "hlNodes": [
            "A",
            "B",
            "D",
            "E",
            "C"
           ],
           "hlEdges": [
            0,
            3,
            5,
            1
           ]
          }
         },
         "text": "**Enter C**: pre(C) = 7.\n\n`call stack: A, C`"
        },
        {
         "fig": {
          "graph": {
           "nodes": [
            "A",
            "B",
            "C",
            "D",
            "E"
           ],
           "edges": [
            [
             "A",
             "B"
            ],
            [
             "A",
             "C"
            ],
            [
             "A",
             "D"
            ],
            [
             "B",
             "D"
            ],
            [
             "C",
             "D"
            ],
            [
             "D",
             "E"
            ],
            [
             "E",
             "B"
            ]
           ],
           "directed": true,
           "W": 500,
           "H": 270,
           "pos": {
            "A": [
             60,
             135
            ],
            "B": [
             200,
             50
            ],
            "C": [
             200,
             225
            ],
            "D": [
             330,
             135
            ],
            "E": [
             440,
             50
            ]
           },
           "alt": "Look at C→D: D is finished and was entered before C: a cross edge.",
           "id": "dfs",
           "hlNodes": [
            "A",
            "B",
            "D",
            "E",
            "C"
           ],
           "hlEdges": [
            0,
            3,
            5,
            1
           ]
          }
         },
         "text": "Look at C→D: D is finished and was entered before C: a **cross** edge.\n\n`call stack: A, C`"
        },
        {
         "fig": {
          "graph": {
           "nodes": [
            "A",
            "B",
            "C",
            "D",
            "E"
           ],
           "edges": [
            [
             "A",
             "B"
            ],
            [
             "A",
             "C"
            ],
            [
             "A",
             "D"
            ],
            [
             "B",
             "D"
            ],
            [
             "C",
             "D"
            ],
            [
             "D",
             "E"
            ],
            [
             "E",
             "B"
            ]
           ],
           "directed": true,
           "W": 500,
           "H": 270,
           "pos": {
            "A": [
             60,
             135
            ],
            "B": [
             200,
             50
            ],
            "C": [
             200,
             225
            ],
            "D": [
             330,
             135
            ],
            "E": [
             440,
             50
            ]
           },
           "alt": "Leave C: post(C) = 8.",
           "id": "dfs",
           "hlNodes": [
            "A",
            "B",
            "D",
            "E",
            "C"
           ],
           "hlEdges": [
            0,
            3,
            5,
            1
           ]
          }
         },
         "text": "**Leave C**: post(C) = 8.\n\n`call stack after returning: A`"
        },
        {
         "fig": {
          "graph": {
           "nodes": [
            "A",
            "B",
            "C",
            "D",
            "E"
           ],
           "edges": [
            [
             "A",
             "B"
            ],
            [
             "A",
             "C"
            ],
            [
             "A",
             "D"
            ],
            [
             "B",
             "D"
            ],
            [
             "C",
             "D"
            ],
            [
             "D",
             "E"
            ],
            [
             "E",
             "B"
            ]
           ],
           "directed": true,
           "W": 500,
           "H": 270,
           "pos": {
            "A": [
             60,
             135
            ],
            "B": [
             200,
             50
            ],
            "C": [
             200,
             225
            ],
            "D": [
             330,
             135
            ],
            "E": [
             440,
             50
            ]
           },
           "alt": "Look at A→D: D is finished and was entered after A: a forward edge.",
           "id": "dfs",
           "hlNodes": [
            "A",
            "B",
            "D",
            "E",
            "C"
           ],
           "hlEdges": [
            0,
            3,
            5,
            1
           ]
          }
         },
         "text": "Look at A→D: D is finished and was entered after A: a **forward** edge.\n\n`call stack: A`"
        },
        {
         "fig": {
          "graph": {
           "nodes": [
            "A",
            "B",
            "C",
            "D",
            "E"
           ],
           "edges": [
            [
             "A",
             "B"
            ],
            [
             "A",
             "C"
            ],
            [
             "A",
             "D"
            ],
            [
             "B",
             "D"
            ],
            [
             "C",
             "D"
            ],
            [
             "D",
             "E"
            ],
            [
             "E",
             "B"
            ]
           ],
           "directed": true,
           "W": 500,
           "H": 270,
           "pos": {
            "A": [
             60,
             135
            ],
            "B": [
             200,
             50
            ],
            "C": [
             200,
             225
            ],
            "D": [
             330,
             135
            ],
            "E": [
             440,
             50
            ]
           },
           "alt": "Leave A: post(A) = 9.",
           "id": "dfs",
           "hlNodes": [
            "A",
            "B",
            "D",
            "E",
            "C"
           ],
           "hlEdges": [
            0,
            3,
            5,
            1
           ]
          }
         },
         "text": "**Leave A**: post(A) = 9.\n\n`call stack after returning: empty`"
        }
       ]
      },
      {
       "t": "table",
       "head": [
        "vertex",
        "pre",
        "post",
        "interval"
       ],
       "rows": [
        [
         "A",
         "0",
         "9",
         "[0, 9]"
        ],
        [
         "B",
         "1",
         "6",
         "[1, 6]"
        ],
        [
         "C",
         "7",
         "8",
         "[7, 8]"
        ],
        [
         "D",
         "2",
         "5",
         "[2, 5]"
        ],
        [
         "E",
         "3",
         "4",
         "[3, 4]"
        ]
       ]
      },
      {
       "t": "p",
       "md": "**Why the intervals nest or stay apart.** A call started inside visit($u$) must return before visit($u$) can return. So if $v$ is reached from inside $u$, its whole interval lies **inside** that of $u$. Otherwise the two intervals do not overlap at all. They never half-overlap."
      },
      {
       "t": "table",
       "head": [
        "Edge u→v",
        "Test on the intervals",
        "In this run"
       ],
       "rows": [
        [
         "tree",
         "$v$ first discovered from $u$",
         "A→B, B→D, D→E, A→C"
        ],
        [
         "forward",
         "$v$ inside $u$, not a tree edge",
         "A→D"
        ],
        [
         "back",
         "$u$ inside $v$ ($v$ is an ancestor)",
         "E→B"
        ],
        [
         "cross",
         "intervals apart",
         "C→D"
        ]
       ]
      },
      {
       "t": "co",
       "kind": "def",
       "title": "Cycle test",
       "md": "A directed graph has a cycle **exactly when DFS finds a back edge**. A back edge $u\\to v$ plus the tree path from $v$ down to $u$ is a cycle (here $B,D,E,B$). Forward and cross edges alone do not make one."
      },
      {
       "t": "p",
       "md": "**Undirected graphs.** Every edge to an already visited vertex other than the one you came from closes a cycle. To find **connected components**, number each restart of the outer loop: all vertices reached from one start belong to one component."
      },
      {
       "t": "ex",
       "level": "exam",
       "title": "Count the components",
       "problem": "Undirected graph on vertices 0 to 6 with edges 0–1, 1–2, 3–4. How many connected components?",
       "asked": "A number.",
       "idea": "Each new start of the outer loop is a new component.",
       "steps": [
        "Start 0 reaches 0, 1, 2.",
        "Start 3 reaches 3, 4.",
        "Start 5 reaches only 5.",
        "Start 6 reaches only 6."
       ],
       "ans": "4 components.",
       "mistake": "Forgetting vertices with no edge to others: 6 is a component on its own."
      },
      {
       "t": "table",
       "head": [
        "",
        "BFS",
        "DFS"
       ],
       "rows": [
        [
         "structure",
         "queue",
         "stack (the recursion)"
        ],
        [
         "gives fewest edges",
         "yes",
         "no"
        ],
        [
         "typical use",
         "distances in unweighted graphs",
         "cycles, ordering, structure"
        ],
        [
         "cost with lists",
         "$O(V+E)$",
         "$O(V+E)$"
        ],
        [
         "cost with matrix",
         "$O(V^2)$",
         "$O(V^2)$"
        ]
       ]
      },
      {
       "t": "co",
       "kind": "warn",
       "title": "Typical mistakes",
       "md": "- Calling every edge to a visited vertex a back edge. In a directed graph the target must still be **on the stack**.\n- Assuming the DFS path to a vertex is the shortest one.\n- Forgetting the outer loop, so unreachable vertices are never visited."
      },
      {
       "t": "back",
       "q": "Which edge proves a directed cycle, and why?",
       "a": "A back edge u→v: v is an ancestor of u on the stack, so the tree path v to u plus that edge returns to v."
      },
      {
       "t": "co",
       "kind": "remember",
       "title": "Memory line",
       "md": "**Back edge means cycle.**"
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
         "Follow the first unvisited neighbour; keep the stack written down."
        ],
        [
         "2",
         "Number on entry and on exit with one counter."
        ],
        [
         "3",
         "Classify an edge by comparing the two intervals."
        ]
       ]
      }
     ],
     "remember": [
      "DFS: pre on entry, post on exit.",
      "Directed cycle ⇔ back edge."
     ],
     "quiz": [
      {
       "id": "gp-n6",
       "concept": "Check",
       "type": "MCQ",
       "stem": "In a DFS, pre/post of u are [2, 9] and of v are [4, 5]. The edge v→u exists. What kind is it?",
       "options": [
        "tree",
        "forward",
        "back",
        "cross"
       ],
       "key": [
        2
       ],
       "diff": "medium",
       "explain": "u contains v, so u is an ancestor of v.",
       "why": {
        "A": "u was entered before v, so v cannot discover it.",
        "B": "A forward edge goes from ancestor to descendant.",
        "C": "Correct.",
        "D": "Cross edges join intervals that are apart."
       },
       "sec": "dfs"
      },
      {
       "id": "gp-n7",
       "concept": "Check",
       "type": "MCQ",
       "stem": "Which pair of DFS intervals can **never** occur?",
       "options": [
        "[1, 8] and [2, 3]",
        "[1, 4] and [5, 6]",
        "[1, 5] and [3, 8]",
        "[0, 9] and [7, 8]"
       ],
       "key": [
        2
       ],
       "diff": "medium",
       "explain": "Calls nest or are separate; they cannot half-overlap.",
       "why": {
        "A": "Nested: possible.",
        "B": "Apart: possible.",
        "C": "Correct: they half-overlap.",
        "D": "Nested: possible."
       },
       "sec": "dfs"
      },
      {
       "id": "gp-n8",
       "concept": "Check",
       "type": "SA",
       "stem": "DFS with one counter starting at 0 visits a graph of 6 vertices (restarting as needed). What is the largest post number?",
       "num": {
        "ans": 11,
        "tol": 0
       },
       "diff": "medium",
       "explain": "Each vertex uses two numbers, 0 to 11.",
       "sec": "dfs"
      }
     ],
     "diagnostic": {
      "type": "MCQ",
      "stem": "DFS reaches a dead end. What happens next?",
      "options": [
       "it returns to the previous vertex and tries its other neighbours",
       "it starts again at the first vertex",
       "it stops"
      ],
      "key": [
       0
      ],
      "explain": "That is the recursive call returning.",
      "id": "gr-d-dfs",
      "concept": "Quick check",
      "diff": "medium",
      "sec": "dfs"
     }
    },
    {
     "id": "dag",
     "title": "Topological sort and longest paths in a DAG",
     "studying": "How to line up tasks so every prerequisite comes first, and how long the longest chain of prerequisites is.",
     "why": "Course plans, build steps and job schedules are directed graphs without cycles. Many hard-looking questions become one pass once the vertices are in a good order.",
     "plain": "Repeatedly take a task that has nothing left to wait for, and cross it off everyone else’s list.",
     "blocks": [
      {
       "t": "p",
       "md": "**The question this lesson answers.** In what order can dependent tasks be done, and how many rounds does the longest chain force?"
      },
      {
       "t": "co",
       "kind": "analogy",
       "title": "Picture it",
       "md": "Getting dressed: socks before shoes, shirt before tie. Any order that never breaks a \"before\" rule is acceptable."
      },
      {
       "t": "p",
       "md": "A **DAG** is a **d**irected **a**cyclic **g**raph. An edge $u\\to v$ means \"$u$ must come before $v$\". A **topological order** lists all vertices so that every edge points from earlier to later."
      },
      {
       "t": "p",
       "md": "**Why a DAG always has a starting task.** Suppose every vertex had an incoming edge. Walk backwards along incoming edges for ever. With finitely many vertices you must repeat one, which is a cycle. So some vertex has **indegree 0**. Remove it and what remains is still a DAG, so the same step works again until nothing is left. With a cycle, no vertex on it can ever come first, so no order exists."
      },
      {
       "t": "co",
       "kind": "formula",
       "title": "Topological sort (remove indegree 0)",
       "md": "(1) Compute every indegree. (2) Queue the vertices with indegree 0. (3) Take one, output it, and lower the indegree of each of its neighbours. (4) Queue any that reach 0. If fewer than $V$ vertices come out, the graph has a cycle."
      },
      {
       "t": "fig",
       "caption": "Six courses. An arrow means \"must be passed before\".",
       "graph": {
        "nodes": [
         "C",
         "E",
         "A",
         "B",
         "D",
         "F"
        ],
        "edges": [
         [
          "C",
          "A"
         ],
         [
          "C",
          "D"
         ],
         [
          "E",
          "A"
         ],
         [
          "E",
          "B"
         ],
         [
          "A",
          "D"
         ],
         [
          "B",
          "D"
         ],
         [
          "D",
          "F"
         ]
        ],
        "directed": true,
        "W": 500,
        "H": 270,
        "pos": {
         "C": [
          60,
          55
         ],
         "E": [
          60,
          215
         ],
         "A": [
          200,
          55
         ],
         "B": [
          200,
          215
         ],
         "D": [
          330,
          135
         ],
         "F": [
          450,
          135
         ]
        },
        "alt": "course prerequisite graph",
        "id": "dag",
        "hlNodes": [],
        "hlEdges": []
       }
      },
      {
       "t": "p",
       "md": "**Starting indegrees:** A=2, B=1, C=0, D=3, E=0, F=1. So C and E start in the queue. All longest values start at 0."
      },
      {
       "t": "trace",
       "title": "One pass: order and longest chain together",
       "head": [
        "take",
        "indegrees now",
        "queue after",
        "longest raised",
        "order so far"
       ],
       "rows": [
        [
         "C",
         "A→1, D→2",
         "E",
         "A=1, D=1",
         "C"
        ],
        [
         "E",
         "A→0, B→0",
         "A, B",
         "B=1",
         "C E"
        ],
        [
         "A",
         "D→1",
         "B",
         "D=2",
         "C E A"
        ],
        [
         "B",
         "D→0",
         "D",
         "-",
         "C E A B"
        ],
        [
         "D",
         "F→0",
         "F",
         "F=3",
         "C E A B D"
        ],
        [
         "F",
         "-",
         "empty",
         "-",
         "C E A B D F"
        ]
       ],
       "stepper": true,
       "noteLast": false,
       "foot": "Order: **C, E, A, B, D, F**. This is one of **5** valid orders for this graph; E, C, B, A, D, F is another."
      },
      {
       "t": "code",
       "title": "Topological order and longest path (in edges)",
       "code": "from collections import deque\n\ndef topo_longest(adj):\n    indeg = {u: 0 for u in adj}\n    for u in adj:\n        for v in adj[u]:\n            indeg[v] += 1\n    longest = {u: 0 for u in adj}\n    q = deque(u for u in adj if indeg[u] == 0)\n    order = []\n    while q:\n        u = q.popleft()\n        order.append(u)\n        for v in adj[u]:\n            longest[v] = max(longest[v], longest[u] + 1)   # weighted: longest[u] + w\n            indeg[v] -= 1\n            if indeg[v] == 0:\n                q.append(v)\n    return order, longest          # len(order) < len(adj) means there is a cycle"
      },
      {
       "t": "p",
       "md": "**Why one pass is enough.** The longest path ending at $v$ comes through one of its predecessors: $L(v)=\\max_{u\\to v}\\,(L(u)+1)$, and $L(v)=0$ if there is none. A vertex leaves the queue only after **all** its predecessors have left, so each $L(u)$ is already final when it is used."
      },
      {
       "t": "ex",
       "level": "exam",
       "title": "Fewest semesters",
       "problem": "Using the course graph, any number of courses may be taken in one semester, but only after their prerequisites. What is the fewest number of semesters?",
       "asked": "A number.",
       "idea": "A chain of courses must take one semester each.",
       "steps": [
        "The longest values are A=1, B=1, C=0, D=2, E=0, F=3.",
        "The largest is 3 edges, a chain of 4 courses.",
        "Taking each course in semester L + 1 meets every rule."
       ],
       "ans": "4 semesters.",
       "mistake": "Answering with the number of edges instead of the number of courses in the chain."
      },
      {
       "t": "ex",
       "level": "tricky",
       "title": "Longest is not the BFS level",
       "problem": "In the same graph there is an edge C→D. Why is L(D) = 2 although D is one edge away from C?",
       "asked": "The reason.",
       "idea": "Longest path takes the maximum over predecessors; BFS takes the first discovery.",
       "steps": [
        "C→D gives the candidate 0 + 1 = 1.",
        "A→D gives 1 + 1 = 2 (path C, A, D).",
        "The maximum is kept."
       ],
       "ans": "A longer route exists, and every prerequisite must be satisfied.",
       "mistake": "Running BFS and calling the level the longest distance."
      },
      {
       "t": "p",
       "md": "**Cost.** Each vertex is queued once and each edge is handled once: $O(V+E)$ with lists, $O(V^2)$ with a matrix. **With DFS:** in a DAG every edge $u\\to v$ has post($u$) > post($v$), so listing vertices by **decreasing post number** is also a topological order."
      },
      {
       "t": "p",
       "md": "Longest path is easy here **because there are no cycles**. In a general graph, no efficient algorithm for the longest simple path is known."
      },
      {
       "t": "back",
       "q": "What does it mean if the queue empties before all vertices are output?",
       "a": "Every remaining vertex still has an incoming edge from another remaining vertex, so there is a cycle and no topological order exists."
      },
      {
       "t": "co",
       "kind": "remember",
       "title": "Memory line",
       "md": "**Take indegree zero; longest = 1 + the largest before it.**"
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
         "Write all indegrees."
        ],
        [
         "2",
         "Remove any vertex with 0 and update its neighbours."
        ],
        [
         "3",
         "For longest paths, update the maximum along each removed edge."
        ]
       ]
      }
     ],
     "remember": [
      "Topological order exists exactly for DAGs.",
      "$L(v)=\\max(L(u)+1)$ over $u\\to v$, in topological order."
     ],
     "quiz": [
      {
       "id": "gp-n9",
       "concept": "Check",
       "type": "MCQ",
       "stem": "Edges 1→3, 2→3, 3→4. Which is a topological order?",
       "options": [
        "1, 3, 2, 4",
        "2, 1, 3, 4",
        "3, 1, 2, 4",
        "1, 2, 4, 3"
       ],
       "key": [
        1
       ],
       "diff": "medium",
       "explain": "Both 1 and 2 must precede 3, and 3 precedes 4.",
       "why": {
        "A": "2→3 points backwards.",
        "B": "Correct.",
        "C": "1→3 and 2→3 point backwards.",
        "D": "3→4 points backwards."
       },
       "sec": "dag"
      },
      {
       "id": "gp-n10",
       "concept": "Check",
       "type": "SA",
       "stem": "Edges 1→3, 2→3, 3→4, 2→4. How many topological orders are there?",
       "num": {
        "ans": 2,
        "tol": 0
       },
       "diff": "medium",
       "explain": "Vertices 1 and 2 may swap; then 3, then 4.",
       "sec": "dag"
      },
      {
       "id": "gp-n11",
       "concept": "Check",
       "type": "SA",
       "stem": "Edges 1→2, 2→3, 1→3, 3→5, 4→5. How many edges are on the longest path?",
       "num": {
        "ans": 3,
        "tol": 0
       },
       "diff": "medium",
       "explain": "1, 2, 3, 5 uses three edges.",
       "sec": "dag"
      }
     ],
     "diagnostic": {
      "type": "MCQ",
      "stem": "Which graph has no topological order?",
      "options": [
       "one with a directed cycle",
       "one with two vertices of indegree 0",
       "one with no edges"
      ],
      "key": [
       0
      ],
      "explain": "No vertex of a cycle can come first.",
      "id": "gr-d-dag",
      "concept": "Quick check",
      "diff": "medium",
      "sec": "dag"
     }
    }
   ]
  }
 ],
 "checklist": [
  "I can choose between an adjacency matrix and a list, with costs.",
  "I can run BFS and DFS by hand, with levels or pre/post numbers.",
  "I can find a topological order and the longest path in a DAG."
 ],
 "flash": [
  {
   "id": "gp-nf1",
   "kind": "concept",
   "front": "BFS uses",
   "back": "a queue; level = fewest edges"
  },
  {
   "id": "gp-nf2",
   "kind": "trap",
   "front": "Directed graph has a cycle when",
   "back": "DFS finds a back edge"
  },
  {
   "id": "gp-nf3",
   "kind": "concept",
   "front": "Topological sort repeatedly removes",
   "back": "a vertex of indegree 0"
  },
  {
   "id": "gp-nf4",
   "kind": "formula",
   "front": "BFS or DFS cost",
   "back": "$O(V+E)$ with lists, $O(V^2)$ with a matrix"
  }
 ],
 "branches": [
  {
   "t": "Basics",
   "kids": [
    "matrix / list",
    "BFS, DFS",
    "topological sort"
   ]
  }
 ]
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
 "topic": "graphs",
 "ops": [
  [
   "rep",
   "after",
   "what does that choice cost?",
   [
    {
     "t": "co",
     "kind": "notice",
     "title": "Foundation lesson: can you skip it?",
     "md": "This is week 4 groundwork. Past questions rarely ask it directly, but every graph algorithm assumes it. Try the questions at the end first; if you get them all, move on."
    }
   ]
  ],
  [
   "bfs",
   "after",
   "closest first?",
   [
    {
     "t": "co",
     "kind": "notice",
     "title": "Foundation lesson: can you skip it?",
     "md": "This is week 4 groundwork. Try the questions at the end first; if you get them all, move on."
    }
   ]
  ],
  [
   "bfs",
   "before",
   "Queue in, level by level",
   [
    {
     "t": "co",
     "kind": "tip",
     "title": "Where BFS appears in past questions",
     "md": "Two ideas, both in the shortest-paths lesson: running BFS from every vertex when all weights are equal, and replacing a weight-w edge by w unit edges."
    }
   ]
  ],
  [
   "dfs",
   "after",
   "about the shape of a graph?",
   [
    {
     "t": "co",
     "kind": "notice",
     "title": "Foundation lesson: can you skip it?",
     "md": "This is week 4 groundwork. Try the questions at the end first; if you get them all, move on."
    }
   ]
  ],
  [
   "dag",
   "after",
   "does the longest chain force?",
   [
    {
     "t": "co",
     "kind": "notice",
     "title": "Foundation lesson: can you skip it?",
     "md": "This is week 4 material that the past papers collected here do not ask about. Try the questions at the end first; if you get them all, move on."
    }
   ]
  ],
  [
   "bf",
   "move",
   "**Why exactly $V-1$ rounds?**",
   "def bellman"
  ],
  [
   "bf",
   "move",
   "Bellman-Ford when the edge order is unlucky",
   "Bellman-Ford rounds (it settles early)"
  ],
  [
   "bf",
   "text",
   "Bellman-Ford rounds (it settles early)",
   "The same graph in a lucky order: S→A, S→B, B→A, A→C, B→C"
  ],
  [
   "bf",
   "replace",
   "so that many full rounds are enough",
   [
    {
     "t": "p",
     "md": "**Why it works.** After round k of Floyd-Warshall, every pair has its best route using only the first k vertices as stops; after the last round all stops are allowed."
    }
   ]
  ],
  [
   "dsu",
   "replace",
   "\"title\":\"The PYQ array\"",
   [
    {
     "t": "trace",
     "title": "An example array",
     "head": [
      "v",
      "0",
      "1",
      "2",
      "3",
      "4",
      "5",
      "6",
      "7"
     ],
     "rows": [
      [
       "Component[v]",
       "0",
       "0",
       "1",
       "2",
       "4",
       "4",
       "6",
       "3"
      ]
     ],
     "stepper": false,
     "noteLast": false
    }
   ]
  ],
  [
   "dsu",
   "replace",
   "FindSet(7) trace: result 1",
   [
    {
     "t": "trace",
     "title": "FindSet(7): follow parents to the root",
     "head": [
      "call",
      "Component[u]",
      "what happens"
     ],
     "rows": [
      [
       "FindSet(7)",
       "3",
       "not a root: call on 3"
      ],
      [
       "FindSet(3)",
       "2",
       "call on 2"
      ],
      [
       "FindSet(2)",
       "1",
       "call on 1"
      ],
      [
       "FindSet(1)",
       "0",
       "call on 0"
      ],
      [
       "FindSet(0)",
       "0",
       "root: return 0"
      ]
     ],
     "stepper": false,
     "noteLast": false
    }
   ]
  ]
 ],
 "order": [
  [
   "dag",
   "hub"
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
})("graphs", [
 ["bfs", "replace", "frames", "BFS from A", [{"t":"frames","title":"BFS from A","algo":{"name":"bfs","graph":{"nodes":["A","B","C","D","E","F"],"edges":[["A","B"],["A","C"],["B","D"],["C","D"],["C","E"],["D","F"],["E","F"]],"directed":false,"W":420,"H":270,"pos":{"A":[42,135],"B":[151,55],"C":[151,215],"D":[260,55],"E":[260,215],"F":[370,135]}},"src":"A"},"frames":[
  {"fig":{"graph":{"nodes":["A","B","C","D","E","F"],"edges":[["A","B"],["A","C"],["B","D"],["C","D"],["C","E"],["D","F"],["E","F"]],"directed":false,"W":420,"H":270,"pos":{"A":[42,135],"B":[151,55],"C":[151,215],"D":[260,55],"E":[260,215],"F":[370,135]},"alt":"bfs"}},"text":"Mark **A** as found at level 0 and put it in the queue.","metrics":[["Current operation","Start"],["Queue size","1"],["Visit order","none"]],"sync":[{"type":"queue","items":["A"],"label":"Queue (front first)","act":[0]},{"type":"table","items":[["A","0"],["B","–"],["C","–"],["D","–"],["E","–"],["F","–"]],"label":"level[v]"}],"act":["A"],"sub":{"A":"L=0","B":"L=–","C":"L=–","D":"L=–","E":"L=–","F":"L=–"}},
  {"fig":{"graph":{"nodes":["A","B","C","D","E","F"],"edges":[["A","B"],["A","C"],["B","D"],["C","D"],["C","E"],["D","F"],["E","F"]],"directed":false,"W":420,"H":270,"pos":{"A":[42,135],"B":[151,55],"C":[151,215],"D":[260,55],"E":[260,215],"F":[370,135]},"alt":"bfs"}},"text":"Take **A** (level 0) from the **front** and look at its neighbours.","metrics":[["Current operation","Take A"],["Queue size","0"],["Visit order","A"]],"sync":[{"type":"queue","items":[],"label":"Queue (front first)"},{"type":"table","items":[["A","0"],["B","–"],["C","–"],["D","–"],["E","–"],["F","–"]],"label":"level[v]"}],"act":["A"],"sub":{"A":"L=0","B":"L=–","C":"L=–","D":"L=–","E":"L=–","F":"L=–"}},
  {"fig":{"graph":{"nodes":["A","B","C","D","E","F"],"edges":[["A","B"],["A","C"],["B","D"],["C","D"],["C","E"],["D","F"],["E","F"]],"directed":false,"W":420,"H":270,"pos":{"A":[42,135],"B":[151,55],"C":[151,215],"D":[260,55],"E":[260,215],"F":[370,135]},"alt":"bfs"}},"text":"**B** is new: give it level 1 and add it to the **back** of the queue.","metrics":[["Current operation","Discover B"],["Queue size","1"],["Visit order","A"]],"sync":[{"type":"queue","items":["B"],"label":"Queue (front first)","act":[0]},{"type":"table","items":[["A","0"],["B","1"],["C","–"],["D","–"],["E","–"],["F","–"]],"label":"level[v]"}],"act":["A","B"],"ecur":[0],"sub":{"A":"L=0","B":"L=1","C":"L=–","D":"L=–","E":"L=–","F":"L=–"}},
  {"fig":{"graph":{"nodes":["A","B","C","D","E","F"],"edges":[["A","B"],["A","C"],["B","D"],["C","D"],["C","E"],["D","F"],["E","F"]],"directed":false,"W":420,"H":270,"pos":{"A":[42,135],"B":[151,55],"C":[151,215],"D":[260,55],"E":[260,215],"F":[370,135]},"alt":"bfs"}},"text":"**C** is new: give it level 1 and add it to the **back** of the queue.","metrics":[["Current operation","Discover C"],["Queue size","2"],["Visit order","A"]],"sync":[{"type":"queue","items":["B","C"],"label":"Queue (front first)","act":[0]},{"type":"table","items":[["A","0"],["B","1"],["C","1"],["D","–"],["E","–"],["F","–"]],"label":"level[v]"}],"act":["A","C"],"etree":[0],"ecur":[1],"sub":{"A":"L=0","B":"L=1","C":"L=1","D":"L=–","E":"L=–","F":"L=–"}},
  {"fig":{"graph":{"nodes":["A","B","C","D","E","F"],"edges":[["A","B"],["A","C"],["B","D"],["C","D"],["C","E"],["D","F"],["E","F"]],"directed":false,"W":420,"H":270,"pos":{"A":[42,135],"B":[151,55],"C":[151,215],"D":[260,55],"E":[260,215],"F":[370,135]},"alt":"bfs"}},"text":"Take **B** (level 1) from the **front** and look at its neighbours.","metrics":[["Current operation","Take B"],["Queue size","1"],["Visit order","A B"]],"sync":[{"type":"queue","items":["C"],"label":"Queue (front first)","act":[0]},{"type":"table","items":[["A","0"],["B","1"],["C","1"],["D","–"],["E","–"],["F","–"]],"label":"level[v]"}],"act":["B"],"done":["A"],"etree":[0,1],"sub":{"A":"L=0","B":"L=1","C":"L=1","D":"L=–","E":"L=–","F":"L=–"}},
  {"fig":{"graph":{"nodes":["A","B","C","D","E","F"],"edges":[["A","B"],["A","C"],["B","D"],["C","D"],["C","E"],["D","F"],["E","F"]],"directed":false,"W":420,"H":270,"pos":{"A":[42,135],"B":[151,55],"C":[151,215],"D":[260,55],"E":[260,215],"F":[370,135]},"alt":"bfs"}},"text":"**D** is new: give it level 2 and add it to the **back** of the queue.","metrics":[["Current operation","Discover D"],["Queue size","2"],["Visit order","A B"]],"sync":[{"type":"queue","items":["C","D"],"label":"Queue (front first)","act":[0]},{"type":"table","items":[["A","0"],["B","1"],["C","1"],["D","2"],["E","–"],["F","–"]],"label":"level[v]"}],"act":["B","D"],"done":["A"],"etree":[0,1],"ecur":[2],"sub":{"A":"L=0","B":"L=1","C":"L=1","D":"L=2","E":"L=–","F":"L=–"}},
  {"fig":{"graph":{"nodes":["A","B","C","D","E","F"],"edges":[["A","B"],["A","C"],["B","D"],["C","D"],["C","E"],["D","F"],["E","F"]],"directed":false,"W":420,"H":270,"pos":{"A":[42,135],"B":[151,55],"C":[151,215],"D":[260,55],"E":[260,215],"F":[370,135]},"alt":"bfs"}},"text":"Take **C** (level 1) from the **front** and look at its neighbours.","metrics":[["Current operation","Take C"],["Queue size","1"],["Visit order","A B C"]],"sync":[{"type":"queue","items":["D"],"label":"Queue (front first)","act":[0]},{"type":"table","items":[["A","0"],["B","1"],["C","1"],["D","2"],["E","–"],["F","–"]],"label":"level[v]"}],"act":["C"],"done":["A","B"],"etree":[0,1,2],"sub":{"A":"L=0","B":"L=1","C":"L=1","D":"L=2","E":"L=–","F":"L=–"}},
  {"fig":{"graph":{"nodes":["A","B","C","D","E","F"],"edges":[["A","B"],["A","C"],["B","D"],["C","D"],["C","E"],["D","F"],["E","F"]],"directed":false,"W":420,"H":270,"pos":{"A":[42,135],"B":[151,55],"C":[151,215],"D":[260,55],"E":[260,215],"F":[370,135]},"alt":"bfs"}},"text":"**E** is new: give it level 2 and add it to the **back** of the queue.","metrics":[["Current operation","Discover E"],["Queue size","2"],["Visit order","A B C"]],"sync":[{"type":"queue","items":["D","E"],"label":"Queue (front first)","act":[0]},{"type":"table","items":[["A","0"],["B","1"],["C","1"],["D","2"],["E","2"],["F","–"]],"label":"level[v]"}],"act":["C","E"],"done":["A","B"],"etree":[0,1,2],"ecur":[4],"sub":{"A":"L=0","B":"L=1","C":"L=1","D":"L=2","E":"L=2","F":"L=–"}},
  {"fig":{"graph":{"nodes":["A","B","C","D","E","F"],"edges":[["A","B"],["A","C"],["B","D"],["C","D"],["C","E"],["D","F"],["E","F"]],"directed":false,"W":420,"H":270,"pos":{"A":[42,135],"B":[151,55],"C":[151,215],"D":[260,55],"E":[260,215],"F":[370,135]},"alt":"bfs"}},"text":"Take **D** (level 2) from the **front** and look at its neighbours.","metrics":[["Current operation","Take D"],["Queue size","1"],["Visit order","A B C D"]],"sync":[{"type":"queue","items":["E"],"label":"Queue (front first)","act":[0]},{"type":"table","items":[["A","0"],["B","1"],["C","1"],["D","2"],["E","2"],["F","–"]],"label":"level[v]"}],"act":["D"],"done":["A","B","C"],"etree":[0,1,2,4],"sub":{"A":"L=0","B":"L=1","C":"L=1","D":"L=2","E":"L=2","F":"L=–"}},
  {"fig":{"graph":{"nodes":["A","B","C","D","E","F"],"edges":[["A","B"],["A","C"],["B","D"],["C","D"],["C","E"],["D","F"],["E","F"]],"directed":false,"W":420,"H":270,"pos":{"A":[42,135],"B":[151,55],"C":[151,215],"D":[260,55],"E":[260,215],"F":[370,135]},"alt":"bfs"}},"text":"**F** is new: give it level 3 and add it to the **back** of the queue.","metrics":[["Current operation","Discover F"],["Queue size","2"],["Visit order","A B C D"]],"sync":[{"type":"queue","items":["E","F"],"label":"Queue (front first)","act":[0]},{"type":"table","items":[["A","0"],["B","1"],["C","1"],["D","2"],["E","2"],["F","3"]],"label":"level[v]"}],"act":["D","F"],"done":["A","B","C"],"etree":[0,1,2,4],"ecur":[5],"sub":{"A":"L=0","B":"L=1","C":"L=1","D":"L=2","E":"L=2","F":"L=3"}},
  {"fig":{"graph":{"nodes":["A","B","C","D","E","F"],"edges":[["A","B"],["A","C"],["B","D"],["C","D"],["C","E"],["D","F"],["E","F"]],"directed":false,"W":420,"H":270,"pos":{"A":[42,135],"B":[151,55],"C":[151,215],"D":[260,55],"E":[260,215],"F":[370,135]},"alt":"bfs"}},"text":"Take **E** (level 2) from the **front** and look at its neighbours.","metrics":[["Current operation","Take E"],["Queue size","1"],["Visit order","A B C D E"]],"sync":[{"type":"queue","items":["F"],"label":"Queue (front first)","act":[0]},{"type":"table","items":[["A","0"],["B","1"],["C","1"],["D","2"],["E","2"],["F","3"]],"label":"level[v]"}],"act":["E"],"done":["A","B","C","D"],"etree":[0,1,2,4,5],"sub":{"A":"L=0","B":"L=1","C":"L=1","D":"L=2","E":"L=2","F":"L=3"}},
  {"fig":{"graph":{"nodes":["A","B","C","D","E","F"],"edges":[["A","B"],["A","C"],["B","D"],["C","D"],["C","E"],["D","F"],["E","F"]],"directed":false,"W":420,"H":270,"pos":{"A":[42,135],"B":[151,55],"C":[151,215],"D":[260,55],"E":[260,215],"F":[370,135]},"alt":"bfs"}},"text":"Take **F** (level 3) from the **front** and look at its neighbours.","metrics":[["Current operation","Take F"],["Queue size","0"],["Visit order","A B C D E F"]],"sync":[{"type":"queue","items":[],"label":"Queue (front first)"},{"type":"table","items":[["A","0"],["B","1"],["C","1"],["D","2"],["E","2"],["F","3"]],"label":"level[v]"}],"act":["F"],"done":["A","B","C","D","E"],"etree":[0,1,2,4,5],"sub":{"A":"L=0","B":"L=1","C":"L=1","D":"L=2","E":"L=2","F":"L=3"}},
  {"fig":{"graph":{"nodes":["A","B","C","D","E","F"],"edges":[["A","B"],["A","C"],["B","D"],["C","D"],["C","E"],["D","F"],["E","F"]],"directed":false,"W":420,"H":270,"pos":{"A":[42,135],"B":[151,55],"C":[151,215],"D":[260,55],"E":[260,215],"F":[370,135]},"alt":"bfs"}},"text":"The queue is empty. Every level was finished before the next began, so each level is the **fewest edges** from A.","metrics":[["Current operation","Done"],["Queue size","0"],["Visit order","A B C D E F"]],"sync":[{"type":"queue","items":[],"label":"Queue (front first)"},{"type":"table","items":[["A","0"],["B","1"],["C","1"],["D","2"],["E","2"],["F","3"]],"label":"level[v]"}],"done":["A","B","C","D","E","F"],"etree":[0,1,2,4,5],"sub":{"A":"L=0","B":"L=1","C":"L=1","D":"L=2","E":"L=2","F":"L=3"}}
 ]}]],
 ["dfs", "replace", "frames", "DFS from A", [{"t":"frames","title":"DFS from A, with the call stack","algo":{"name":"dfs","graph":{"nodes":["A","B","C","D","E"],"edges":[["A","B"],["A","C"],["A","D"],["B","D"],["C","D"],["D","E"],["E","B"]],"directed":true,"W":420,"H":270,"pos":{"A":[50,135],"B":[168,50],"C":[168,225],"D":[277,135],"E":[370,50]}},"src":"A"},"frames":[
  {"fig":{"graph":{"nodes":["A","B","C","D","E"],"edges":[["A","B"],["A","C"],["A","D"],["B","D"],["C","D"],["D","E"],["E","B"]],"directed":true,"W":420,"H":270,"pos":{"A":[50,135],"B":[168,50],"C":[168,225],"D":[277,135],"E":[370,50]},"alt":"dfs"}},"text":"Enter **A**: pre(A) = 0. Push it on the call stack.","metrics":[["Current operation","Enter A"],["Next number","1"],["Visit order","A"]],"sync":[{"type":"stack","items":["A"],"label":"Call stack (top last)","act":[0]},{"type":"table","items":[["A","0 / –"],["B","– / –"],["C","– / –"],["D","– / –"],["E","– / –"]],"label":"pre / post"}],"act":["A"],"sub":{"A":"0/"}},
  {"fig":{"graph":{"nodes":["A","B","C","D","E"],"edges":[["A","B"],["A","C"],["A","D"],["B","D"],["C","D"],["D","E"],["E","B"]],"directed":true,"W":420,"H":270,"pos":{"A":[50,135],"B":[168,50],"C":[168,225],"D":[277,135],"E":[370,50]},"alt":"dfs"}},"text":"Enter **B**: pre(B) = 1. Push it on the call stack.","metrics":[["Current operation","Enter B"],["Next number","2"],["Visit order","A B"]],"sync":[{"type":"stack","items":["A","B"],"label":"Call stack (top last)","act":[1]},{"type":"table","items":[["A","0 / –"],["B","1 / –"],["C","– / –"],["D","– / –"],["E","– / –"]],"label":"pre / post"}],"act":["B"],"ecur":[0],"sub":{"A":"0/","B":"1/"}},
  {"fig":{"graph":{"nodes":["A","B","C","D","E"],"edges":[["A","B"],["A","C"],["A","D"],["B","D"],["C","D"],["D","E"],["E","B"]],"directed":true,"W":420,"H":270,"pos":{"A":[50,135],"B":[168,50],"C":[168,225],"D":[277,135],"E":[370,50]},"alt":"dfs"}},"text":"Enter **D**: pre(D) = 2. Push it on the call stack.","metrics":[["Current operation","Enter D"],["Next number","3"],["Visit order","A B D"]],"sync":[{"type":"stack","items":["A","B","D"],"label":"Call stack (top last)","act":[2]},{"type":"table","items":[["A","0 / –"],["B","1 / –"],["C","– / –"],["D","2 / –"],["E","– / –"]],"label":"pre / post"}],"act":["D"],"etree":[0],"ecur":[3],"sub":{"A":"0/","B":"1/","D":"2/"}},
  {"fig":{"graph":{"nodes":["A","B","C","D","E"],"edges":[["A","B"],["A","C"],["A","D"],["B","D"],["C","D"],["D","E"],["E","B"]],"directed":true,"W":420,"H":270,"pos":{"A":[50,135],"B":[168,50],"C":[168,225],"D":[277,135],"E":[370,50]},"alt":"dfs"}},"text":"Enter **E**: pre(E) = 3. Push it on the call stack.","metrics":[["Current operation","Enter E"],["Next number","4"],["Visit order","A B D E"]],"sync":[{"type":"stack","items":["A","B","D","E"],"label":"Call stack (top last)","act":[3]},{"type":"table","items":[["A","0 / –"],["B","1 / –"],["C","– / –"],["D","2 / –"],["E","3 / –"]],"label":"pre / post"}],"act":["E"],"etree":[0,3],"ecur":[5],"sub":{"A":"0/","B":"1/","D":"2/","E":"3/"}},
  {"fig":{"graph":{"nodes":["A","B","C","D","E"],"edges":[["A","B"],["A","C"],["A","D"],["B","D"],["C","D"],["D","E"],["E","B"]],"directed":true,"W":420,"H":270,"pos":{"A":[50,135],"B":[168,50],"C":[168,225],"D":[277,135],"E":[370,50]},"alt":"dfs"}},"text":"Look at E→B: **B** is **still on the stack**, so this is a **back** edge: the graph has a cycle.","metrics":[["Current operation","E→B is back"],["Next number","4"],["Visit order","A B D E"]],"sync":[{"type":"stack","items":["A","B","D","E"],"label":"Call stack (top last)","act":[3]},{"type":"table","items":[["A","0 / –"],["B","1 / –"],["C","– / –"],["D","2 / –"],["E","3 / –"]],"label":"pre / post"}],"act":["E","B"],"etree":[0,3,5],"ecur":[6],"sub":{"A":"0/","B":"1/","D":"2/","E":"3/"}},
  {"fig":{"graph":{"nodes":["A","B","C","D","E"],"edges":[["A","B"],["A","C"],["A","D"],["B","D"],["C","D"],["D","E"],["E","B"]],"directed":true,"W":420,"H":270,"pos":{"A":[50,135],"B":[168,50],"C":[168,225],"D":[277,135],"E":[370,50]},"alt":"dfs"}},"text":"Every edge out of **E** is done: post(E) = 4. Pop it and return to D.","metrics":[["Current operation","Leave E"],["Next number","5"],["Visit order","A B D E"]],"sync":[{"type":"stack","items":["A","B","D"],"label":"Call stack (top last)","act":[2]},{"type":"table","items":[["A","0 / –"],["B","1 / –"],["C","– / –"],["D","2 / –"],["E","3 / 4"]],"label":"pre / post","done":["E"]}],"act":["E"],"done":["E"],"etree":[0,3,5],"sub":{"A":"0/","B":"1/","D":"2/","E":"3/4"}},
  {"fig":{"graph":{"nodes":["A","B","C","D","E"],"edges":[["A","B"],["A","C"],["A","D"],["B","D"],["C","D"],["D","E"],["E","B"]],"directed":true,"W":420,"H":270,"pos":{"A":[50,135],"B":[168,50],"C":[168,225],"D":[277,135],"E":[370,50]},"alt":"dfs"}},"text":"Every edge out of **D** is done: post(D) = 5. Pop it and return to B.","metrics":[["Current operation","Leave D"],["Next number","6"],["Visit order","A B D E"]],"sync":[{"type":"stack","items":["A","B"],"label":"Call stack (top last)","act":[1]},{"type":"table","items":[["A","0 / –"],["B","1 / –"],["C","– / –"],["D","2 / 5"],["E","3 / 4"]],"label":"pre / post","done":["E","D"]}],"act":["D"],"done":["E","D"],"etree":[0,3,5],"sub":{"A":"0/","B":"1/","D":"2/5","E":"3/4"}},
  {"fig":{"graph":{"nodes":["A","B","C","D","E"],"edges":[["A","B"],["A","C"],["A","D"],["B","D"],["C","D"],["D","E"],["E","B"]],"directed":true,"W":420,"H":270,"pos":{"A":[50,135],"B":[168,50],"C":[168,225],"D":[277,135],"E":[370,50]},"alt":"dfs"}},"text":"Every edge out of **B** is done: post(B) = 6. Pop it and return to A.","metrics":[["Current operation","Leave B"],["Next number","7"],["Visit order","A B D E"]],"sync":[{"type":"stack","items":["A"],"label":"Call stack (top last)","act":[0]},{"type":"table","items":[["A","0 / –"],["B","1 / 6"],["C","– / –"],["D","2 / 5"],["E","3 / 4"]],"label":"pre / post","done":["E","D","B"]}],"act":["B"],"done":["E","D","B"],"etree":[0,3,5],"sub":{"A":"0/","B":"1/6","D":"2/5","E":"3/4"}},
  {"fig":{"graph":{"nodes":["A","B","C","D","E"],"edges":[["A","B"],["A","C"],["A","D"],["B","D"],["C","D"],["D","E"],["E","B"]],"directed":true,"W":420,"H":270,"pos":{"A":[50,135],"B":[168,50],"C":[168,225],"D":[277,135],"E":[370,50]},"alt":"dfs"}},"text":"Enter **C**: pre(C) = 7. Push it on the call stack.","metrics":[["Current operation","Enter C"],["Next number","8"],["Visit order","A B D E C"]],"sync":[{"type":"stack","items":["A","C"],"label":"Call stack (top last)","act":[1]},{"type":"table","items":[["A","0 / –"],["B","1 / 6"],["C","7 / –"],["D","2 / 5"],["E","3 / 4"]],"label":"pre / post","done":["E","D","B"]}],"act":["C"],"done":["E","D","B"],"etree":[0,3,5],"ecur":[1],"sub":{"A":"0/","B":"1/6","D":"2/5","E":"3/4","C":"7/"}},
  {"fig":{"graph":{"nodes":["A","B","C","D","E"],"edges":[["A","B"],["A","C"],["A","D"],["B","D"],["C","D"],["D","E"],["E","B"]],"directed":true,"W":420,"H":270,"pos":{"A":[50,135],"B":[168,50],"C":[168,225],"D":[277,135],"E":[370,50]},"alt":"dfs"}},"text":"Look at C→D: **D** finished before C was entered, so this is a **cross** edge.","metrics":[["Current operation","C→D is cross"],["Next number","8"],["Visit order","A B D E C"]],"sync":[{"type":"stack","items":["A","C"],"label":"Call stack (top last)","act":[1]},{"type":"table","items":[["A","0 / –"],["B","1 / 6"],["C","7 / –"],["D","2 / 5"],["E","3 / 4"]],"label":"pre / post","done":["E","D","B"]}],"act":["C","D"],"done":["E","D","B"],"etree":[0,3,5,1],"ecur":[4],"sub":{"A":"0/","B":"1/6","D":"2/5","E":"3/4","C":"7/"}},
  {"fig":{"graph":{"nodes":["A","B","C","D","E"],"edges":[["A","B"],["A","C"],["A","D"],["B","D"],["C","D"],["D","E"],["E","B"]],"directed":true,"W":420,"H":270,"pos":{"A":[50,135],"B":[168,50],"C":[168,225],"D":[277,135],"E":[370,50]},"alt":"dfs"}},"text":"Every edge out of **C** is done: post(C) = 8. Pop it and return to A.","metrics":[["Current operation","Leave C"],["Next number","9"],["Visit order","A B D E C"]],"sync":[{"type":"stack","items":["A"],"label":"Call stack (top last)","act":[0]},{"type":"table","items":[["A","0 / –"],["B","1 / 6"],["C","7 / 8"],["D","2 / 5"],["E","3 / 4"]],"label":"pre / post","done":["E","D","B","C"]}],"act":["C"],"done":["E","D","B","C"],"etree":[0,3,5,1],"sub":{"A":"0/","B":"1/6","D":"2/5","E":"3/4","C":"7/8"}},
  {"fig":{"graph":{"nodes":["A","B","C","D","E"],"edges":[["A","B"],["A","C"],["A","D"],["B","D"],["C","D"],["D","E"],["E","B"]],"directed":true,"W":420,"H":270,"pos":{"A":[50,135],"B":[168,50],"C":[168,225],"D":[277,135],"E":[370,50]},"alt":"dfs"}},"text":"Look at A→D: **D** is a finished descendant of A, so this is a **forward** edge.","metrics":[["Current operation","A→D is forward"],["Next number","9"],["Visit order","A B D E C"]],"sync":[{"type":"stack","items":["A"],"label":"Call stack (top last)","act":[0]},{"type":"table","items":[["A","0 / –"],["B","1 / 6"],["C","7 / 8"],["D","2 / 5"],["E","3 / 4"]],"label":"pre / post","done":["E","D","B","C"]}],"act":["A","D"],"done":["E","D","B","C"],"etree":[0,3,5,1],"ecur":[2],"sub":{"A":"0/","B":"1/6","D":"2/5","E":"3/4","C":"7/8"}},
  {"fig":{"graph":{"nodes":["A","B","C","D","E"],"edges":[["A","B"],["A","C"],["A","D"],["B","D"],["C","D"],["D","E"],["E","B"]],"directed":true,"W":420,"H":270,"pos":{"A":[50,135],"B":[168,50],"C":[168,225],"D":[277,135],"E":[370,50]},"alt":"dfs"}},"text":"Every edge out of **A** is done: post(A) = 9. Pop it.","metrics":[["Current operation","Leave A"],["Next number","10"],["Visit order","A B D E C"]],"sync":[{"type":"stack","items":[],"label":"Call stack (top last)"},{"type":"table","items":[["A","0 / 9"],["B","1 / 6"],["C","7 / 8"],["D","2 / 5"],["E","3 / 4"]],"label":"pre / post","done":["E","D","B","C","A"]}],"act":["A"],"done":["E","D","B","C","A"],"etree":[0,3,5,1],"sub":{"A":"0/9","B":"1/6","D":"2/5","E":"3/4","C":"7/8"}},
  {"fig":{"graph":{"nodes":["A","B","C","D","E"],"edges":[["A","B"],["A","C"],["A","D"],["B","D"],["C","D"],["D","E"],["E","B"]],"directed":true,"W":420,"H":270,"pos":{"A":[50,135],"B":[168,50],"C":[168,225],"D":[277,135],"E":[370,50]},"alt":"dfs"}},"text":"The stack is empty. A call's [pre, post] interval sits inside its caller's interval.","metrics":[["Current operation","Done"],["Next number","10"],["Visit order","A B D E C"]],"sync":[{"type":"stack","items":[],"label":"Call stack (top last)"},{"type":"table","items":[["A","0 / 9"],["B","1 / 6"],["C","7 / 8"],["D","2 / 5"],["E","3 / 4"]],"label":"pre / post","done":["E","D","B","C","A"]}],"done":["E","D","B","C","A"],"etree":[0,3,5,1],"sub":{"A":"0/9","B":"1/6","D":"2/5","E":"3/4","C":"7/8"}}
 ]}]],
 ["idea", "replace", "frames", "Watch a guess", [{"t":"frames","title":"Watch a guess get better","algo":{"name":"relax","graph":{"nodes":["S","A","B"],"edges":[["S","A",6],["S","B",2],["B","A",3]],"pos":{"S":[55,130],"A":[347,60],"B":[201,200]},"directed":true,"W":420,"H":240},"order":[["S","A"],["S","B"],["B","A"]]},"frames":[
  {"fig":{"graph":{"nodes":["S","A","B"],"edges":[["S","A",6],["S","B",2],["B","A",3]],"pos":{"S":[55,130],"A":[347,60],"B":[201,200]},"directed":true,"W":420,"H":240,"alt":"relaxation"}},"text":"Reaching **S** costs 0. Everything else is ∞, meaning no route has been found yet.","metrics":[["Current operation","Start"],["Edge tested","none"],["Best known to A","∞"]],"sync":{"type":"table","items":[["S","0"],["A","∞"],["B","∞"]],"label":"dist[v]","act":["S"]},"act":["S"],"sub":{"S":"d=0","A":"d=∞","B":"d=∞"}},
  {"fig":{"graph":{"nodes":["S","A","B"],"edges":[["S","A",6],["S","B",2],["B","A",3]],"pos":{"S":[55,130],"A":[347,60],"B":[201,200]},"directed":true,"W":420,"H":240,"alt":"relaxation"}},"text":"0 + 6 = **6** is less than ∞, so dist[A] drops to 6.","metrics":[["Current operation","Relax S→A"],["Edge tested","S→A"],["Best known to A","6"]],"sync":{"type":"table","items":[["S","0"],["A","6"],["B","∞"]],"label":"dist[v]","act":["A"]},"act":["S","A"],"ecur":[0],"sub":{"S":"d=0","A":"d=6","B":"d=∞"}},
  {"fig":{"graph":{"nodes":["S","A","B"],"edges":[["S","A",6],["S","B",2],["B","A",3]],"pos":{"S":[55,130],"A":[347,60],"B":[201,200]},"directed":true,"W":420,"H":240,"alt":"relaxation"}},"text":"0 + 2 = **2** is less than ∞, so dist[B] drops to 2.","metrics":[["Current operation","Relax S→B"],["Edge tested","S→B"],["Best known to A","6"]],"sync":{"type":"table","items":[["S","0"],["A","6"],["B","2"]],"label":"dist[v]","act":["B"]},"act":["S","B"],"etree":[0],"ecur":[1],"sub":{"S":"d=0","A":"d=6","B":"d=2"}},
  {"fig":{"graph":{"nodes":["S","A","B"],"edges":[["S","A",6],["S","B",2],["B","A",3]],"pos":{"S":[55,130],"A":[347,60],"B":[201,200]},"directed":true,"W":420,"H":240,"alt":"relaxation"}},"text":"2 + 3 = **5** is less than 6, so dist[A] drops to 5. A two-edge route beat the direct road.","metrics":[["Current operation","Relax B→A"],["Edge tested","B→A"],["Best known to A","5"]],"sync":{"type":"table","items":[["S","0"],["A","5"],["B","2"]],"label":"dist[v]","act":["A"]},"act":["B","A"],"etree":[1],"ecur":[2],"sub":{"S":"d=0","A":"d=5","B":"d=2"}},
  {"fig":{"graph":{"nodes":["S","A","B"],"edges":[["S","A",6],["S","B",2],["B","A",3]],"pos":{"S":[55,130],"A":[347,60],"B":[201,200]},"directed":true,"W":420,"H":240,"alt":"relaxation"}},"text":"No edge can lower anything now, so these are the true distances. Green edges form the shortest routes.","metrics":[["Current operation","Done"],["Edge tested","none"],["Best known to A","5"]],"sync":{"type":"table","items":[["S","0"],["A","5"],["B","2"]],"label":"dist[v]"},"etree":[2,1],"sub":{"S":"d=0","A":"d=5","B":"d=2"}}
 ]}]],
 ["dij", "replace", "frames", "Dijkstra on a small graph", [{"t":"frames","title":"Dijkstra on a small graph from S","algo":{"name":"dijkstra","graph":{"nodes":["S","A","B","C","D"],"edges":[["S","A",4],["S","B",1],["B","A",2],["B","C",5],["A","C",1],["C","D",3]],"directed":true,"W":420,"H":280,"pos":{"S":[42,140],"B":[143,230],"A":[143,50],"C":[252,140],"D":[361,140]}},"src":"S"},"frames":[
  {"fig":{"graph":{"nodes":["S","A","B","C","D"],"edges":[["S","A",4],["S","B",1],["B","A",2],["B","C",5],["A","C",1],["C","D",3]],"directed":true,"W":420,"H":280,"pos":{"S":[42,140],"B":[143,230],"A":[143,50],"C":[252,140],"D":[361,140]},"alt":"dijkstra"}},"text":"dist[S] = 0 and every other distance is ∞. Nothing is finalised yet.","metrics":[["Current operation","Start"],["Frontier","S:0"],["Finalised","none"]],"sync":{"type":"table","items":[["S","0"],["A","∞"],["B","∞"],["C","∞"],["D","∞"]],"label":"dist[v]","act":["S"]},"act":["S"],"sub":{"S":"d=0","A":"d=∞","B":"d=∞","C":"d=∞","D":"d=∞"}},
  {"fig":{"graph":{"nodes":["S","A","B","C","D"],"edges":[["S","A",4],["S","B",1],["B","A",2],["B","C",5],["A","C",1],["C","D",3]],"directed":true,"W":420,"H":280,"pos":{"S":[42,140],"B":[143,230],"A":[143,50],"C":[252,140],"D":[361,140]},"alt":"dijkstra"}},"text":"**S** has the smallest distance among unfinished vertices, so Dijkstra declares 0 final.","metrics":[["Current operation","Finalise S (d=0)"],["Frontier","empty"],["Finalised","S"]],"sync":{"type":"table","items":[["S","0"],["A","∞"],["B","∞"],["C","∞"],["D","∞"]],"label":"dist[v]","done":["S"]},"act":["S"],"done":["S"],"sub":{"S":"d=0","A":"d=∞","B":"d=∞","C":"d=∞","D":"d=∞"}},
  {"fig":{"graph":{"nodes":["S","A","B","C","D"],"edges":[["S","A",4],["S","B",1],["B","A",2],["B","C",5],["A","C",1],["C","D",3]],"directed":true,"W":420,"H":280,"pos":{"S":[42,140],"B":[143,230],"A":[143,50],"C":[252,140],"D":[361,140]},"alt":"dijkstra"}},"text":"0 + 4 = 4 is less than ∞, so **update** dist[A] to 4.","metrics":[["Current operation","Relax S→A"],["Frontier","A:4"],["Finalised","S"]],"sync":{"type":"table","items":[["S","0"],["A","4"],["B","∞"],["C","∞"],["D","∞"]],"label":"dist[v]","act":["A"],"done":["S"]},"act":["S","A"],"done":["S"],"ecur":[0],"sub":{"S":"d=0","A":"d=4","B":"d=∞","C":"d=∞","D":"d=∞"}},
  {"fig":{"graph":{"nodes":["S","A","B","C","D"],"edges":[["S","A",4],["S","B",1],["B","A",2],["B","C",5],["A","C",1],["C","D",3]],"directed":true,"W":420,"H":280,"pos":{"S":[42,140],"B":[143,230],"A":[143,50],"C":[252,140],"D":[361,140]},"alt":"dijkstra"}},"text":"0 + 1 = 1 is less than ∞, so **update** dist[B] to 1.","metrics":[["Current operation","Relax S→B"],["Frontier","B:1, A:4"],["Finalised","S"]],"sync":{"type":"table","items":[["S","0"],["A","4"],["B","1"],["C","∞"],["D","∞"]],"label":"dist[v]","act":["B"],"done":["S"]},"act":["S","B"],"done":["S"],"etree":[0],"ecur":[1],"sub":{"S":"d=0","A":"d=4","B":"d=1","C":"d=∞","D":"d=∞"}},
  {"fig":{"graph":{"nodes":["S","A","B","C","D"],"edges":[["S","A",4],["S","B",1],["B","A",2],["B","C",5],["A","C",1],["C","D",3]],"directed":true,"W":420,"H":280,"pos":{"S":[42,140],"B":[143,230],"A":[143,50],"C":[252,140],"D":[361,140]},"alt":"dijkstra"}},"text":"**B** has the smallest distance among unfinished vertices, so Dijkstra declares 1 final.","metrics":[["Current operation","Finalise B (d=1)"],["Frontier","A:4"],["Finalised","S B"]],"sync":{"type":"table","items":[["S","0"],["A","4"],["B","1"],["C","∞"],["D","∞"]],"label":"dist[v]","done":["S","B"]},"act":["B"],"done":["S","B"],"etree":[0,1],"sub":{"S":"d=0","A":"d=4","B":"d=1","C":"d=∞","D":"d=∞"}},
  {"fig":{"graph":{"nodes":["S","A","B","C","D"],"edges":[["S","A",4],["S","B",1],["B","A",2],["B","C",5],["A","C",1],["C","D",3]],"directed":true,"W":420,"H":280,"pos":{"S":[42,140],"B":[143,230],"A":[143,50],"C":[252,140],"D":[361,140]},"alt":"dijkstra"}},"text":"1 + 2 = 3 is less than 4, so **update** dist[A] to 3.","metrics":[["Current operation","Relax B→A"],["Frontier","A:3"],["Finalised","S B"]],"sync":{"type":"table","items":[["S","0"],["A","3"],["B","1"],["C","∞"],["D","∞"]],"label":"dist[v]","act":["A"],"done":["S","B"]},"act":["B","A"],"done":["S","B"],"etree":[1],"ecur":[2],"sub":{"S":"d=0","A":"d=3","B":"d=1","C":"d=∞","D":"d=∞"}},
  {"fig":{"graph":{"nodes":["S","A","B","C","D"],"edges":[["S","A",4],["S","B",1],["B","A",2],["B","C",5],["A","C",1],["C","D",3]],"directed":true,"W":420,"H":280,"pos":{"S":[42,140],"B":[143,230],"A":[143,50],"C":[252,140],"D":[361,140]},"alt":"dijkstra"}},"text":"1 + 5 = 6 is less than ∞, so **update** dist[C] to 6.","metrics":[["Current operation","Relax B→C"],["Frontier","A:3, C:6"],["Finalised","S B"]],"sync":{"type":"table","items":[["S","0"],["A","3"],["B","1"],["C","6"],["D","∞"]],"label":"dist[v]","act":["C"],"done":["S","B"]},"act":["B","C"],"done":["S","B"],"etree":[2,1],"ecur":[3],"sub":{"S":"d=0","A":"d=3","B":"d=1","C":"d=6","D":"d=∞"}},
  {"fig":{"graph":{"nodes":["S","A","B","C","D"],"edges":[["S","A",4],["S","B",1],["B","A",2],["B","C",5],["A","C",1],["C","D",3]],"directed":true,"W":420,"H":280,"pos":{"S":[42,140],"B":[143,230],"A":[143,50],"C":[252,140],"D":[361,140]},"alt":"dijkstra"}},"text":"**A** has the smallest distance among unfinished vertices, so Dijkstra declares 3 final.","metrics":[["Current operation","Finalise A (d=3)"],["Frontier","C:6"],["Finalised","S B A"]],"sync":{"type":"table","items":[["S","0"],["A","3"],["B","1"],["C","6"],["D","∞"]],"label":"dist[v]","done":["S","B","A"]},"act":["A"],"done":["S","B","A"],"etree":[2,1,3],"sub":{"S":"d=0","A":"d=3","B":"d=1","C":"d=6","D":"d=∞"}},
  {"fig":{"graph":{"nodes":["S","A","B","C","D"],"edges":[["S","A",4],["S","B",1],["B","A",2],["B","C",5],["A","C",1],["C","D",3]],"directed":true,"W":420,"H":280,"pos":{"S":[42,140],"B":[143,230],"A":[143,50],"C":[252,140],"D":[361,140]},"alt":"dijkstra"}},"text":"3 + 1 = 4 is less than 6, so **update** dist[C] to 4.","metrics":[["Current operation","Relax A→C"],["Frontier","C:4"],["Finalised","S B A"]],"sync":{"type":"table","items":[["S","0"],["A","3"],["B","1"],["C","4"],["D","∞"]],"label":"dist[v]","act":["C"],"done":["S","B","A"]},"act":["A","C"],"done":["S","B","A"],"etree":[2,1],"ecur":[4],"sub":{"S":"d=0","A":"d=3","B":"d=1","C":"d=4","D":"d=∞"}},
  {"fig":{"graph":{"nodes":["S","A","B","C","D"],"edges":[["S","A",4],["S","B",1],["B","A",2],["B","C",5],["A","C",1],["C","D",3]],"directed":true,"W":420,"H":280,"pos":{"S":[42,140],"B":[143,230],"A":[143,50],"C":[252,140],"D":[361,140]},"alt":"dijkstra"}},"text":"**C** has the smallest distance among unfinished vertices, so Dijkstra declares 4 final.","metrics":[["Current operation","Finalise C (d=4)"],["Frontier","empty"],["Finalised","S B A C"]],"sync":{"type":"table","items":[["S","0"],["A","3"],["B","1"],["C","4"],["D","∞"]],"label":"dist[v]","done":["S","B","A","C"]},"act":["C"],"done":["S","B","A","C"],"etree":[2,1,4],"sub":{"S":"d=0","A":"d=3","B":"d=1","C":"d=4","D":"d=∞"}},
  {"fig":{"graph":{"nodes":["S","A","B","C","D"],"edges":[["S","A",4],["S","B",1],["B","A",2],["B","C",5],["A","C",1],["C","D",3]],"directed":true,"W":420,"H":280,"pos":{"S":[42,140],"B":[143,230],"A":[143,50],"C":[252,140],"D":[361,140]},"alt":"dijkstra"}},"text":"4 + 3 = 7 is less than ∞, so **update** dist[D] to 7.","metrics":[["Current operation","Relax C→D"],["Frontier","D:7"],["Finalised","S B A C"]],"sync":{"type":"table","items":[["S","0"],["A","3"],["B","1"],["C","4"],["D","7"]],"label":"dist[v]","act":["D"],"done":["S","B","A","C"]},"act":["C","D"],"done":["S","B","A","C"],"etree":[2,1,4],"ecur":[5],"sub":{"S":"d=0","A":"d=3","B":"d=1","C":"d=4","D":"d=7"}},
  {"fig":{"graph":{"nodes":["S","A","B","C","D"],"edges":[["S","A",4],["S","B",1],["B","A",2],["B","C",5],["A","C",1],["C","D",3]],"directed":true,"W":420,"H":280,"pos":{"S":[42,140],"B":[143,230],"A":[143,50],"C":[252,140],"D":[361,140]},"alt":"dijkstra"}},"text":"**D** has the smallest distance among unfinished vertices, so Dijkstra declares 7 final.","metrics":[["Current operation","Finalise D (d=7)"],["Frontier","empty"],["Finalised","S B A C D"]],"sync":{"type":"table","items":[["S","0"],["A","3"],["B","1"],["C","4"],["D","7"]],"label":"dist[v]","done":["S","B","A","C","D"]},"act":["D"],"done":["S","B","A","C","D"],"etree":[2,1,4,5],"sub":{"S":"d=0","A":"d=3","B":"d=1","C":"d=4","D":"d=7"}},
  {"fig":{"graph":{"nodes":["S","A","B","C","D"],"edges":[["S","A",4],["S","B",1],["B","A",2],["B","C",5],["A","C",1],["C","D",3]],"directed":true,"W":420,"H":280,"pos":{"S":[42,140],"B":[143,230],"A":[143,50],"C":[252,140],"D":[361,140]},"alt":"dijkstra"}},"text":"All reachable vertices are final: S=0, A=3, B=1, C=4, D=7. Green edges form the shortest-path tree.","metrics":[["Current operation","Done"],["Frontier","empty"],["Finalised","S B A C D"]],"sync":{"type":"table","items":[["S","0"],["A","3"],["B","1"],["C","4"],["D","7"]],"label":"dist[v]","done":["S","B","A","C","D"]},"done":["S","B","A","C","D"],"etree":[2,1,4,5],"sub":{"S":"d=0","A":"d=3","B":"d=1","C":"d=4","D":"d=7"}}
 ]}]],
 ["dij", "after", "ex", "One negative edge is enough", [{"t":"frames","title":"Step through it: one negative edge fools Dijkstra","algo":{"name":"dijkstra","graph":{"nodes":["S","A","B","C"],"edges":[["S","A",2],["S","B",3],["B","A",-2],["A","C",1]],"directed":true,"W":420,"H":230,"pos":{"S":[40,115],"A":[210,40],"B":[210,190],"C":[378,40]}},"src":"S"},"frames":[
  {"fig":{"graph":{"nodes":["S","A","B","C"],"edges":[["S","A",2],["S","B",3],["B","A",-2],["A","C",1]],"directed":true,"W":420,"H":230,"pos":{"S":[40,115],"A":[210,40],"B":[210,190],"C":[378,40]},"alt":"dijkstra"}},"text":"dist[S] = 0 and every other distance is ∞. Nothing is finalised yet.","metrics":[["Current operation","Start"],["Frontier","S:0"],["Finalised","none"]],"sync":{"type":"table","items":[["S","0"],["A","∞"],["B","∞"],["C","∞"]],"label":"dist[v]","act":["S"]},"act":["S"],"sub":{"S":"d=0","A":"d=∞","B":"d=∞","C":"d=∞"}},
  {"fig":{"graph":{"nodes":["S","A","B","C"],"edges":[["S","A",2],["S","B",3],["B","A",-2],["A","C",1]],"directed":true,"W":420,"H":230,"pos":{"S":[40,115],"A":[210,40],"B":[210,190],"C":[378,40]},"alt":"dijkstra"}},"text":"**S** has the smallest distance among unfinished vertices, so Dijkstra declares 0 final.","metrics":[["Current operation","Finalise S (d=0)"],["Frontier","empty"],["Finalised","S"]],"sync":{"type":"table","items":[["S","0"],["A","∞"],["B","∞"],["C","∞"]],"label":"dist[v]","done":["S"]},"act":["S"],"done":["S"],"sub":{"S":"d=0","A":"d=∞","B":"d=∞","C":"d=∞"}},
  {"fig":{"graph":{"nodes":["S","A","B","C"],"edges":[["S","A",2],["S","B",3],["B","A",-2],["A","C",1]],"directed":true,"W":420,"H":230,"pos":{"S":[40,115],"A":[210,40],"B":[210,190],"C":[378,40]},"alt":"dijkstra"}},"text":"0 + 2 = 2 is less than ∞, so **update** dist[A] to 2.","metrics":[["Current operation","Relax S→A"],["Frontier","A:2"],["Finalised","S"]],"sync":{"type":"table","items":[["S","0"],["A","2"],["B","∞"],["C","∞"]],"label":"dist[v]","act":["A"],"done":["S"]},"act":["S","A"],"done":["S"],"ecur":[0],"sub":{"S":"d=0","A":"d=2","B":"d=∞","C":"d=∞"}},
  {"fig":{"graph":{"nodes":["S","A","B","C"],"edges":[["S","A",2],["S","B",3],["B","A",-2],["A","C",1]],"directed":true,"W":420,"H":230,"pos":{"S":[40,115],"A":[210,40],"B":[210,190],"C":[378,40]},"alt":"dijkstra"}},"text":"0 + 3 = 3 is less than ∞, so **update** dist[B] to 3.","metrics":[["Current operation","Relax S→B"],["Frontier","A:2, B:3"],["Finalised","S"]],"sync":{"type":"table","items":[["S","0"],["A","2"],["B","3"],["C","∞"]],"label":"dist[v]","act":["B"],"done":["S"]},"act":["S","B"],"done":["S"],"etree":[0],"ecur":[1],"sub":{"S":"d=0","A":"d=2","B":"d=3","C":"d=∞"}},
  {"fig":{"graph":{"nodes":["S","A","B","C"],"edges":[["S","A",2],["S","B",3],["B","A",-2],["A","C",1]],"directed":true,"W":420,"H":230,"pos":{"S":[40,115],"A":[210,40],"B":[210,190],"C":[378,40]},"alt":"dijkstra"}},"text":"**A** has the smallest distance among unfinished vertices, so Dijkstra declares 2 final.","metrics":[["Current operation","Finalise A (d=2)"],["Frontier","B:3"],["Finalised","S A"]],"sync":{"type":"table","items":[["S","0"],["A","2"],["B","3"],["C","∞"]],"label":"dist[v]","done":["S","A"]},"act":["A"],"done":["S","A"],"etree":[0,1],"sub":{"S":"d=0","A":"d=2","B":"d=3","C":"d=∞"}},
  {"fig":{"graph":{"nodes":["S","A","B","C"],"edges":[["S","A",2],["S","B",3],["B","A",-2],["A","C",1]],"directed":true,"W":420,"H":230,"pos":{"S":[40,115],"A":[210,40],"B":[210,190],"C":[378,40]},"alt":"dijkstra"}},"text":"2 + 1 = 3 is less than ∞, so **update** dist[C] to 3.","metrics":[["Current operation","Relax A→C"],["Frontier","B:3, C:3"],["Finalised","S A"]],"sync":{"type":"table","items":[["S","0"],["A","2"],["B","3"],["C","3"]],"label":"dist[v]","act":["C"],"done":["S","A"]},"act":["A","C"],"done":["S","A"],"etree":[0,1],"ecur":[3],"sub":{"S":"d=0","A":"d=2","B":"d=3","C":"d=3"}},
  {"fig":{"graph":{"nodes":["S","A","B","C"],"edges":[["S","A",2],["S","B",3],["B","A",-2],["A","C",1]],"directed":true,"W":420,"H":230,"pos":{"S":[40,115],"A":[210,40],"B":[210,190],"C":[378,40]},"alt":"dijkstra"}},"text":"**B** has the smallest distance among unfinished vertices, so Dijkstra declares 3 final.","metrics":[["Current operation","Finalise B (d=3)"],["Frontier","C:3"],["Finalised","S A B"]],"sync":{"type":"table","items":[["S","0"],["A","2"],["B","3"],["C","3"]],"label":"dist[v]","done":["S","A","B"]},"act":["B"],"done":["S","A","B"],"etree":[0,1,3],"sub":{"S":"d=0","A":"d=2","B":"d=3","C":"d=3"}},
  {"fig":{"graph":{"nodes":["S","A","B","C"],"edges":[["S","A",2],["S","B",3],["B","A",-2],["A","C",1]],"directed":true,"W":420,"H":230,"pos":{"S":[40,115],"A":[210,40],"B":[210,190],"C":[378,40]},"alt":"dijkstra"}},"text":"3 + (-2) = **1** would beat dist[A] = 2, but A is already final. Dijkstra never reopens it.","metrics":[["Current operation","B→A ignored"],["Frontier","C:3"],["Finalised","S A B"]],"sync":{"type":"table","items":[["S","0"],["A","2"],["B","3"],["C","3"]],"label":"dist[v]","act":["A"],"done":["S","B"]},"act":["B","A"],"done":["S","A","B"],"etree":[0,1,3],"ecur":[2],"sub":{"S":"d=0","A":"d=2","B":"d=3","C":"d=3"}},
  {"fig":{"graph":{"nodes":["S","A","B","C"],"edges":[["S","A",2],["S","B",3],["B","A",-2],["A","C",1]],"directed":true,"W":420,"H":230,"pos":{"S":[40,115],"A":[210,40],"B":[210,190],"C":[378,40]},"alt":"dijkstra"}},"text":"**C** has the smallest distance among unfinished vertices, so Dijkstra declares 3 final.","metrics":[["Current operation","Finalise C (d=3)"],["Frontier","empty"],["Finalised","S A B C"]],"sync":{"type":"table","items":[["S","0"],["A","2"],["B","3"],["C","3"]],"label":"dist[v]","done":["S","A","B","C"]},"act":["C"],"done":["S","A","B","C"],"etree":[0,1,3],"sub":{"S":"d=0","A":"d=2","B":"d=3","C":"d=3"}},
  {"fig":{"graph":{"nodes":["S","A","B","C"],"edges":[["S","A",2],["S","B",3],["B","A",-2],["A","C",1]],"directed":true,"W":420,"H":230,"pos":{"S":[40,115],"A":[210,40],"B":[210,190],"C":[378,40]},"alt":"dijkstra"}},"text":"Dijkstra ends with dist[C] = 3, but S→B→A→C costs 3 − 2 + 1 = **2**. A was finalised too early.","metrics":[["Current operation","Done"],["Frontier","empty"],["Finalised","S A B C"]],"sync":{"type":"table","items":[["S","0"],["A","2"],["B","3"],["C","3"]],"label":"dist[v]","act":["C"],"done":["S","A","B"]},"act":["C"],"done":["S","A","B","C"],"etree":[0,1,3],"sub":{"S":"d=0","A":"d=2","B":"d=3","C":"d=3"}}
 ]}]],
 ["bf", "replace", "frames", "[ADDED] Bellman-Ford", [{"t":"frames","title":"Bellman-Ford passes when the edge order is unlucky","algo":{"name":"bellman","graph":{"nodes":["S","A","B","C"],"edges":[["A","C",2],["B","A",-3],["S","A",4],["S","B",5],["B","C",6]],"directed":true,"W":420,"H":260,"pos":{"S":[46,140],"A":[183,50],"B":[183,230],"C":[329,140]}},"src":"S"},"frames":[
  {"fig":{"graph":{"nodes":["S","A","B","C"],"edges":[["A","C",2],["B","A",-3],["S","A",4],["S","B",5],["B","C",6]],"directed":true,"W":420,"H":260,"pos":{"S":[46,140],"A":[183,50],"B":[183,230],"C":[329,140]},"alt":"bellman-ford"}},"text":"dist[S] = 0, the rest ∞. Every round relaxes the edges in this order: A→C, B→A, S→A, S→B, B→C.","metrics":[["Current operation","Start"],["Round","0 of 3"],["Updated this round","0"]],"sync":{"type":"table","items":[["S","0"],["A","∞"],["B","∞"],["C","∞"]],"label":"dist[v]","act":["S"]},"act":["S"],"sub":{"S":"d=0","A":"d=∞","B":"d=∞","C":"d=∞"}},
  {"fig":{"graph":{"nodes":["S","A","B","C"],"edges":[["A","C",2],["B","A",-3],["S","A",4],["S","B",5],["B","C",6]],"directed":true,"W":420,"H":260,"pos":{"S":[46,140],"A":[183,50],"B":[183,230],"C":[329,140]},"alt":"bellman-ford"}},"text":"0 + (4) = 4 is less than ∞: update dist[A].","metrics":[["Current operation","Relax S→A"],["Round","1 of 3"],["Updated this round","1"]],"sync":{"type":"table","items":[["S","0"],["A","4"],["B","∞"],["C","∞"]],"label":"dist[v]","act":["A"]},"act":["S","A"],"ecur":[2],"sub":{"S":"d=0","A":"d=4","B":"d=∞","C":"d=∞"}},
  {"fig":{"graph":{"nodes":["S","A","B","C"],"edges":[["A","C",2],["B","A",-3],["S","A",4],["S","B",5],["B","C",6]],"directed":true,"W":420,"H":260,"pos":{"S":[46,140],"A":[183,50],"B":[183,230],"C":[329,140]},"alt":"bellman-ford"}},"text":"0 + (5) = 5 is less than ∞: update dist[B].","metrics":[["Current operation","Relax S→B"],["Round","1 of 3"],["Updated this round","2"]],"sync":{"type":"table","items":[["S","0"],["A","4"],["B","5"],["C","∞"]],"label":"dist[v]","act":["B"]},"act":["S","B"],"etree":[2],"ecur":[3],"sub":{"S":"d=0","A":"d=4","B":"d=5","C":"d=∞"}},
  {"fig":{"graph":{"nodes":["S","A","B","C"],"edges":[["A","C",2],["B","A",-3],["S","A",4],["S","B",5],["B","C",6]],"directed":true,"W":420,"H":260,"pos":{"S":[46,140],"A":[183,50],"B":[183,230],"C":[329,140]},"alt":"bellman-ford"}},"text":"5 + (6) = 11 is less than ∞: update dist[C].","metrics":[["Current operation","Relax B→C"],["Round","1 of 3"],["Updated this round","3"]],"sync":{"type":"table","items":[["S","0"],["A","4"],["B","5"],["C","11"]],"label":"dist[v]","act":["C"]},"act":["B","C"],"etree":[2,3],"ecur":[4],"sub":{"S":"d=0","A":"d=4","B":"d=5","C":"d=11"}},
  {"fig":{"graph":{"nodes":["S","A","B","C"],"edges":[["A","C",2],["B","A",-3],["S","A",4],["S","B",5],["B","C",6]],"directed":true,"W":420,"H":260,"pos":{"S":[46,140],"A":[183,50],"B":[183,230],"C":[329,140]},"alt":"bellman-ford"}},"text":"Round 1 changed 3 values (edges that cannot improve anything are skipped here). Paths with up to 1 edge are now correct.","metrics":[["Current operation","End of round 1"],["Round","1 of 3"],["Updated this round","3"]],"sync":{"type":"table","items":[["S","0"],["A","4"],["B","5"],["C","11"]],"label":"dist[v]"},"etree":[2,3,4],"sub":{"S":"d=0","A":"d=4","B":"d=5","C":"d=11"}},
  {"fig":{"graph":{"nodes":["S","A","B","C"],"edges":[["A","C",2],["B","A",-3],["S","A",4],["S","B",5],["B","C",6]],"directed":true,"W":420,"H":260,"pos":{"S":[46,140],"A":[183,50],"B":[183,230],"C":[329,140]},"alt":"bellman-ford"}},"text":"4 + (2) = 6 is less than 11: update dist[C].","metrics":[["Current operation","Relax A→C"],["Round","2 of 3"],["Updated this round","1"]],"sync":{"type":"table","items":[["S","0"],["A","4"],["B","5"],["C","6"]],"label":"dist[v]","act":["C"]},"act":["A","C"],"etree":[2,3],"ecur":[0],"sub":{"S":"d=0","A":"d=4","B":"d=5","C":"d=6"}},
  {"fig":{"graph":{"nodes":["S","A","B","C"],"edges":[["A","C",2],["B","A",-3],["S","A",4],["S","B",5],["B","C",6]],"directed":true,"W":420,"H":260,"pos":{"S":[46,140],"A":[183,50],"B":[183,230],"C":[329,140]},"alt":"bellman-ford"}},"text":"5 + (-3) = 2 is less than 4: update dist[A].","metrics":[["Current operation","Relax B→A"],["Round","2 of 3"],["Updated this round","2"]],"sync":{"type":"table","items":[["S","0"],["A","2"],["B","5"],["C","6"]],"label":"dist[v]","act":["A"]},"act":["B","A"],"etree":[3,0],"ecur":[1],"sub":{"S":"d=0","A":"d=2","B":"d=5","C":"d=6"}},
  {"fig":{"graph":{"nodes":["S","A","B","C"],"edges":[["A","C",2],["B","A",-3],["S","A",4],["S","B",5],["B","C",6]],"directed":true,"W":420,"H":260,"pos":{"S":[46,140],"A":[183,50],"B":[183,230],"C":[329,140]},"alt":"bellman-ford"}},"text":"Round 2 changed 2 values (edges that cannot improve anything are skipped here). Paths with up to 2 edges are now correct.","metrics":[["Current operation","End of round 2"],["Round","2 of 3"],["Updated this round","2"]],"sync":{"type":"table","items":[["S","0"],["A","2"],["B","5"],["C","6"]],"label":"dist[v]"},"etree":[1,3,0],"sub":{"S":"d=0","A":"d=2","B":"d=5","C":"d=6"}},
  {"fig":{"graph":{"nodes":["S","A","B","C"],"edges":[["A","C",2],["B","A",-3],["S","A",4],["S","B",5],["B","C",6]],"directed":true,"W":420,"H":260,"pos":{"S":[46,140],"A":[183,50],"B":[183,230],"C":[329,140]},"alt":"bellman-ford"}},"text":"2 + (2) = 4 is less than 6: update dist[C].","metrics":[["Current operation","Relax A→C"],["Round","3 of 3"],["Updated this round","1"]],"sync":{"type":"table","items":[["S","0"],["A","2"],["B","5"],["C","4"]],"label":"dist[v]","act":["C"]},"act":["A","C"],"etree":[1,3],"ecur":[0],"sub":{"S":"d=0","A":"d=2","B":"d=5","C":"d=4"}},
  {"fig":{"graph":{"nodes":["S","A","B","C"],"edges":[["A","C",2],["B","A",-3],["S","A",4],["S","B",5],["B","C",6]],"directed":true,"W":420,"H":260,"pos":{"S":[46,140],"A":[183,50],"B":[183,230],"C":[329,140]},"alt":"bellman-ford"}},"text":"Round 3 changed 1 value (edges that cannot improve anything are skipped here). Paths with up to 3 edges are now correct.","metrics":[["Current operation","End of round 3"],["Round","3 of 3"],["Updated this round","1"]],"sync":{"type":"table","items":[["S","0"],["A","2"],["B","5"],["C","4"]],"label":"dist[v]"},"etree":[1,3,0],"sub":{"S":"d=0","A":"d=2","B":"d=5","C":"d=4"}},
  {"fig":{"graph":{"nodes":["S","A","B","C"],"edges":[["A","C",2],["B","A",-3],["S","A",4],["S","B",5],["B","C",6]],"directed":true,"W":420,"H":260,"pos":{"S":[46,140],"A":[183,50],"B":[183,230],"C":[329,140]},"alt":"bellman-ford"}},"text":"One extra pass improves nothing, so there is **no negative cycle** and these distances are final.","metrics":[["Current operation","No change"],["Round","extra check"],["Updated this round","0"]],"sync":{"type":"table","items":[["S","0"],["A","2"],["B","5"],["C","4"]],"label":"dist[v]"},"etree":[1,3,0],"sub":{"S":"d=0","A":"d=2","B":"d=5","C":"d=4"}}
 ]}]],
 ["mst", "replace", "frames", "Prim on a 6-vertex", [{"t":"frames","title":"Prim on a 6-vertex graph, start A","algo":{"name":"prim","graph":{"nodes":["A","B","C","D","E","F"],"edges":[["A","B",4],["A","C",2],["B","C",1],["B","D",5],["C","D",8],["C","E",10],["D","E",2],["D","F",6],["E","F",3]],"directed":false,"W":420,"H":270,"pos":{"A":[42,60],"B":[151,30],"C":[126,190],"D":[269,60],"E":[277,210],"F":[395,130]}},"src":"A"},"frames":[
  {"fig":{"graph":{"nodes":["A","B","C","D","E","F"],"edges":[["A","B",4],["A","C",2],["B","C",1],["B","D",5],["C","D",8],["C","E",10],["D","E",2],["D","F",6],["E","F",3]],"directed":false,"W":420,"H":270,"pos":{"A":[42,60],"B":[151,30],"C":[126,190],"D":[269,60],"E":[277,210],"F":[395,130]},"alt":"prim"}},"text":"The tree holds only **A**. The queue lists every edge that leaves the tree.","metrics":[["Current operation","Start"],["Tree edges","0 of 5"],["MST weight","0"]],"sync":{"type":"pq","items":["A–C:2","A–B:4"],"label":"Crossing edges (cheapest first)"},"act":["A"]},
  {"fig":{"graph":{"nodes":["A","B","C","D","E","F"],"edges":[["A","B",4],["A","C",2],["B","C",1],["B","D",5],["C","D",8],["C","E",10],["D","E",2],["D","F",6],["E","F",3]],"directed":false,"W":420,"H":270,"pos":{"A":[42,60],"B":[151,30],"C":[126,190],"D":[269,60],"E":[277,210],"F":[395,130]},"alt":"prim"}},"text":"**A–C** is the cheapest edge from inside the tree to outside it. The cut property says it is safe.","metrics":[["Current operation","Pick A–C (2)"],["Tree edges","0 of 5"],["MST weight","0"]],"sync":{"type":"pq","items":["A–C:2","A–B:4"],"label":"Crossing edges (cheapest first)","act":[0]},"act":["A","C"],"ecur":[1]},
  {"fig":{"graph":{"nodes":["A","B","C","D","E","F"],"edges":[["A","B",4],["A","C",2],["B","C",1],["B","D",5],["C","D",8],["C","E",10],["D","E",2],["D","F",6],["E","F",3]],"directed":false,"W":420,"H":270,"pos":{"A":[42,60],"B":[151,30],"C":[126,190],"D":[269,60],"E":[277,210],"F":[395,130]},"alt":"prim"}},"text":"**C** joins the tree (total 2). Edges that now have both ends inside drop out of the queue.","metrics":[["Current operation","Add C"],["Tree edges","1 of 5"],["MST weight","2"]],"sync":{"type":"pq","items":["C–B:1","A–B:4","C–D:8","C–E:10"],"label":"Crossing edges (cheapest first)"},"act":["C"],"done":["A"],"etree":[1]},
  {"fig":{"graph":{"nodes":["A","B","C","D","E","F"],"edges":[["A","B",4],["A","C",2],["B","C",1],["B","D",5],["C","D",8],["C","E",10],["D","E",2],["D","F",6],["E","F",3]],"directed":false,"W":420,"H":270,"pos":{"A":[42,60],"B":[151,30],"C":[126,190],"D":[269,60],"E":[277,210],"F":[395,130]},"alt":"prim"}},"text":"**C–B** is the cheapest edge from inside the tree to outside it. The cut property says it is safe.","metrics":[["Current operation","Pick C–B (1)"],["Tree edges","1 of 5"],["MST weight","2"]],"sync":{"type":"pq","items":["C–B:1","A–B:4","C–D:8","C–E:10"],"label":"Crossing edges (cheapest first)","act":[0]},"act":["C","B"],"done":["A"],"etree":[1],"ecur":[2]},
  {"fig":{"graph":{"nodes":["A","B","C","D","E","F"],"edges":[["A","B",4],["A","C",2],["B","C",1],["B","D",5],["C","D",8],["C","E",10],["D","E",2],["D","F",6],["E","F",3]],"directed":false,"W":420,"H":270,"pos":{"A":[42,60],"B":[151,30],"C":[126,190],"D":[269,60],"E":[277,210],"F":[395,130]},"alt":"prim"}},"text":"**B** joins the tree (total 3). Edges that now have both ends inside drop out of the queue.","metrics":[["Current operation","Add B"],["Tree edges","2 of 5"],["MST weight","3"]],"sync":{"type":"pq","items":["B–D:5","C–D:8","C–E:10"],"label":"Crossing edges (cheapest first)"},"act":["B"],"done":["A","C"],"etree":[1,2]},
  {"fig":{"graph":{"nodes":["A","B","C","D","E","F"],"edges":[["A","B",4],["A","C",2],["B","C",1],["B","D",5],["C","D",8],["C","E",10],["D","E",2],["D","F",6],["E","F",3]],"directed":false,"W":420,"H":270,"pos":{"A":[42,60],"B":[151,30],"C":[126,190],"D":[269,60],"E":[277,210],"F":[395,130]},"alt":"prim"}},"text":"**B–D** is the cheapest edge from inside the tree to outside it. The cut property says it is safe.","metrics":[["Current operation","Pick B–D (5)"],["Tree edges","2 of 5"],["MST weight","3"]],"sync":{"type":"pq","items":["B–D:5","C–D:8","C–E:10"],"label":"Crossing edges (cheapest first)","act":[0]},"act":["B","D"],"done":["A","C"],"etree":[1,2],"ecur":[3]},
  {"fig":{"graph":{"nodes":["A","B","C","D","E","F"],"edges":[["A","B",4],["A","C",2],["B","C",1],["B","D",5],["C","D",8],["C","E",10],["D","E",2],["D","F",6],["E","F",3]],"directed":false,"W":420,"H":270,"pos":{"A":[42,60],"B":[151,30],"C":[126,190],"D":[269,60],"E":[277,210],"F":[395,130]},"alt":"prim"}},"text":"**D** joins the tree (total 8). Edges that now have both ends inside drop out of the queue.","metrics":[["Current operation","Add D"],["Tree edges","3 of 5"],["MST weight","8"]],"sync":{"type":"pq","items":["D–E:2","D–F:6","C–E:10"],"label":"Crossing edges (cheapest first)"},"act":["D"],"done":["A","C","B"],"etree":[1,2,3]},
  {"fig":{"graph":{"nodes":["A","B","C","D","E","F"],"edges":[["A","B",4],["A","C",2],["B","C",1],["B","D",5],["C","D",8],["C","E",10],["D","E",2],["D","F",6],["E","F",3]],"directed":false,"W":420,"H":270,"pos":{"A":[42,60],"B":[151,30],"C":[126,190],"D":[269,60],"E":[277,210],"F":[395,130]},"alt":"prim"}},"text":"**D–E** is the cheapest edge from inside the tree to outside it. The cut property says it is safe.","metrics":[["Current operation","Pick D–E (2)"],["Tree edges","3 of 5"],["MST weight","8"]],"sync":{"type":"pq","items":["D–E:2","D–F:6","C–E:10"],"label":"Crossing edges (cheapest first)","act":[0]},"act":["D","E"],"done":["A","C","B"],"etree":[1,2,3],"ecur":[6]},
  {"fig":{"graph":{"nodes":["A","B","C","D","E","F"],"edges":[["A","B",4],["A","C",2],["B","C",1],["B","D",5],["C","D",8],["C","E",10],["D","E",2],["D","F",6],["E","F",3]],"directed":false,"W":420,"H":270,"pos":{"A":[42,60],"B":[151,30],"C":[126,190],"D":[269,60],"E":[277,210],"F":[395,130]},"alt":"prim"}},"text":"**E** joins the tree (total 10). Edges that now have both ends inside drop out of the queue.","metrics":[["Current operation","Add E"],["Tree edges","4 of 5"],["MST weight","10"]],"sync":{"type":"pq","items":["E–F:3","D–F:6"],"label":"Crossing edges (cheapest first)"},"act":["E"],"done":["A","C","B","D"],"etree":[1,2,3,6]},
  {"fig":{"graph":{"nodes":["A","B","C","D","E","F"],"edges":[["A","B",4],["A","C",2],["B","C",1],["B","D",5],["C","D",8],["C","E",10],["D","E",2],["D","F",6],["E","F",3]],"directed":false,"W":420,"H":270,"pos":{"A":[42,60],"B":[151,30],"C":[126,190],"D":[269,60],"E":[277,210],"F":[395,130]},"alt":"prim"}},"text":"**E–F** is the cheapest edge from inside the tree to outside it. The cut property says it is safe.","metrics":[["Current operation","Pick E–F (3)"],["Tree edges","4 of 5"],["MST weight","10"]],"sync":{"type":"pq","items":["E–F:3","D–F:6"],"label":"Crossing edges (cheapest first)","act":[0]},"act":["E","F"],"done":["A","C","B","D"],"etree":[1,2,3,6],"ecur":[8]},
  {"fig":{"graph":{"nodes":["A","B","C","D","E","F"],"edges":[["A","B",4],["A","C",2],["B","C",1],["B","D",5],["C","D",8],["C","E",10],["D","E",2],["D","F",6],["E","F",3]],"directed":false,"W":420,"H":270,"pos":{"A":[42,60],"B":[151,30],"C":[126,190],"D":[269,60],"E":[277,210],"F":[395,130]},"alt":"prim"}},"text":"**F** joins the tree (total 13). Edges that now have both ends inside drop out of the queue.","metrics":[["Current operation","Add F"],["Tree edges","5 of 5"],["MST weight","13"]],"sync":{"type":"pq","items":[],"label":"Crossing edges (cheapest first)"},"act":["F"],"done":["A","C","B","D","E"],"etree":[1,2,3,6,8]},
  {"fig":{"graph":{"nodes":["A","B","C","D","E","F"],"edges":[["A","B",4],["A","C",2],["B","C",1],["B","D",5],["C","D",8],["C","E",10],["D","E",2],["D","F",6],["E","F",3]],"directed":false,"W":420,"H":270,"pos":{"A":[42,60],"B":[151,30],"C":[126,190],"D":[269,60],"E":[277,210],"F":[395,130]},"alt":"prim"}},"text":"All vertices are connected using 5 edges, total weight **13**.","metrics":[["Current operation","Done"],["Tree edges","5 of 5"],["MST weight","13"]],"sync":{"type":"pq","items":[],"label":"Crossing edges (cheapest first)"},"done":["A","C","B","D","E","F"],"etree":[1,2,3,6,8]}
 ]}]],
 ["mst", "after", "trace", "Kruskal on the same graph", [{"t":"frames","title":"Kruskal: accept an edge or reject a cycle","algo":{"name":"kruskal","graph":{"nodes":["A","B","C","D","E","F"],"edges":[["A","B",4],["A","C",2],["B","C",1],["B","D",5],["C","D",8],["C","E",10],["D","E",2],["D","F",6],["E","F",3]],"directed":false,"W":420,"H":270,"pos":{"A":[42,60],"B":[151,30],"C":[126,190],"D":[269,60],"E":[277,210],"F":[395,130]}}},"frames":[
  {"fig":{"graph":{"nodes":["A","B","C","D","E","F"],"edges":[["A","B",4],["A","C",2],["B","C",1],["B","D",5],["C","D",8],["C","E",10],["D","E",2],["D","F",6],["E","F",3]],"directed":false,"W":420,"H":270,"pos":{"A":[42,60],"B":[151,30],"C":[126,190],"D":[269,60],"E":[277,210],"F":[395,130]},"alt":"kruskal"}},"text":"Sort all edges by weight. Every vertex starts in its own group.","metrics":[["Current operation","Sort edges"],["Groups","{A} {B} {C} {D} {E} {F}"],["MST weight","0"]],"sync":{"type":"queue","items":["B–C:1","A–C:2","D–E:2","E–F:3","A–B:4","B–D:5","D–F:6","C–D:8","C–E:10"],"label":"Edges in sorted order (green = taken)"}},
  {"fig":{"graph":{"nodes":["A","B","C","D","E","F"],"edges":[["A","B",4],["A","C",2],["B","C",1],["B","D",5],["C","D",8],["C","E",10],["D","E",2],["D","F",6],["E","F",3]],"directed":false,"W":420,"H":270,"pos":{"A":[42,60],"B":[151,30],"C":[126,190],"D":[269,60],"E":[277,210],"F":[395,130]},"alt":"kruskal"}},"text":"Are **B** and **C** already in the same group?","metrics":[["Current operation","Test B–C (1)"],["Groups","{A} {B} {C} {D} {E} {F}"],["MST weight","0"]],"sync":{"type":"queue","items":["B–C:1","A–C:2","D–E:2","E–F:3","A–B:4","B–D:5","D–F:6","C–D:8","C–E:10"],"label":"Edges in sorted order (green = taken)","act":[0]},"act":["B","C"],"ecur":[2]},
  {"fig":{"graph":{"nodes":["A","B","C","D","E","F"],"edges":[["A","B",4],["A","C",2],["B","C",1],["B","D",5],["C","D",8],["C","E",10],["D","E",2],["D","F",6],["E","F",3]],"directed":false,"W":420,"H":270,"pos":{"A":[42,60],"B":[151,30],"C":[126,190],"D":[269,60],"E":[277,210],"F":[395,130]},"alt":"kruskal"}},"text":"Different groups, so **take** the edge and merge them. Total 1.","metrics":[["Current operation","Accept B–C"],["Groups","{A} {BC} {D} {E} {F}"],["MST weight","1"]],"sync":{"type":"queue","items":["B–C:1","A–C:2","D–E:2","E–F:3","A–B:4","B–D:5","D–F:6","C–D:8","C–E:10"],"label":"Edges in sorted order (green = taken)","act":[0],"done":[0]},"act":["B","C"],"etree":[2]},
  {"fig":{"graph":{"nodes":["A","B","C","D","E","F"],"edges":[["A","B",4],["A","C",2],["B","C",1],["B","D",5],["C","D",8],["C","E",10],["D","E",2],["D","F",6],["E","F",3]],"directed":false,"W":420,"H":270,"pos":{"A":[42,60],"B":[151,30],"C":[126,190],"D":[269,60],"E":[277,210],"F":[395,130]},"alt":"kruskal"}},"text":"Are **A** and **C** already in the same group?","metrics":[["Current operation","Test A–C (2)"],["Groups","{A} {BC} {D} {E} {F}"],["MST weight","1"]],"sync":{"type":"queue","items":["B–C:1","A–C:2","D–E:2","E–F:3","A–B:4","B–D:5","D–F:6","C–D:8","C–E:10"],"label":"Edges in sorted order (green = taken)","act":[1],"done":[0]},"act":["A","C"],"etree":[2],"ecur":[1]},
  {"fig":{"graph":{"nodes":["A","B","C","D","E","F"],"edges":[["A","B",4],["A","C",2],["B","C",1],["B","D",5],["C","D",8],["C","E",10],["D","E",2],["D","F",6],["E","F",3]],"directed":false,"W":420,"H":270,"pos":{"A":[42,60],"B":[151,30],"C":[126,190],"D":[269,60],"E":[277,210],"F":[395,130]},"alt":"kruskal"}},"text":"Different groups, so **take** the edge and merge them. Total 3.","metrics":[["Current operation","Accept A–C"],["Groups","{ABC} {D} {E} {F}"],["MST weight","3"]],"sync":{"type":"queue","items":["B–C:1","A–C:2","D–E:2","E–F:3","A–B:4","B–D:5","D–F:6","C–D:8","C–E:10"],"label":"Edges in sorted order (green = taken)","act":[1],"done":[0,1]},"act":["A","C"],"etree":[2,1]},
  {"fig":{"graph":{"nodes":["A","B","C","D","E","F"],"edges":[["A","B",4],["A","C",2],["B","C",1],["B","D",5],["C","D",8],["C","E",10],["D","E",2],["D","F",6],["E","F",3]],"directed":false,"W":420,"H":270,"pos":{"A":[42,60],"B":[151,30],"C":[126,190],"D":[269,60],"E":[277,210],"F":[395,130]},"alt":"kruskal"}},"text":"Are **D** and **E** already in the same group?","metrics":[["Current operation","Test D–E (2)"],["Groups","{ABC} {D} {E} {F}"],["MST weight","3"]],"sync":{"type":"queue","items":["B–C:1","A–C:2","D–E:2","E–F:3","A–B:4","B–D:5","D–F:6","C–D:8","C–E:10"],"label":"Edges in sorted order (green = taken)","act":[2],"done":[0,1]},"act":["D","E"],"etree":[2,1],"ecur":[6]},
  {"fig":{"graph":{"nodes":["A","B","C","D","E","F"],"edges":[["A","B",4],["A","C",2],["B","C",1],["B","D",5],["C","D",8],["C","E",10],["D","E",2],["D","F",6],["E","F",3]],"directed":false,"W":420,"H":270,"pos":{"A":[42,60],"B":[151,30],"C":[126,190],"D":[269,60],"E":[277,210],"F":[395,130]},"alt":"kruskal"}},"text":"Different groups, so **take** the edge and merge them. Total 5.","metrics":[["Current operation","Accept D–E"],["Groups","{ABC} {DE} {F}"],["MST weight","5"]],"sync":{"type":"queue","items":["B–C:1","A–C:2","D–E:2","E–F:3","A–B:4","B–D:5","D–F:6","C–D:8","C–E:10"],"label":"Edges in sorted order (green = taken)","act":[2],"done":[0,1,2]},"act":["D","E"],"etree":[2,1,6]},
  {"fig":{"graph":{"nodes":["A","B","C","D","E","F"],"edges":[["A","B",4],["A","C",2],["B","C",1],["B","D",5],["C","D",8],["C","E",10],["D","E",2],["D","F",6],["E","F",3]],"directed":false,"W":420,"H":270,"pos":{"A":[42,60],"B":[151,30],"C":[126,190],"D":[269,60],"E":[277,210],"F":[395,130]},"alt":"kruskal"}},"text":"Are **E** and **F** already in the same group?","metrics":[["Current operation","Test E–F (3)"],["Groups","{ABC} {DE} {F}"],["MST weight","5"]],"sync":{"type":"queue","items":["B–C:1","A–C:2","D–E:2","E–F:3","A–B:4","B–D:5","D–F:6","C–D:8","C–E:10"],"label":"Edges in sorted order (green = taken)","act":[3],"done":[0,1,2]},"act":["E","F"],"etree":[2,1,6],"ecur":[8]},
  {"fig":{"graph":{"nodes":["A","B","C","D","E","F"],"edges":[["A","B",4],["A","C",2],["B","C",1],["B","D",5],["C","D",8],["C","E",10],["D","E",2],["D","F",6],["E","F",3]],"directed":false,"W":420,"H":270,"pos":{"A":[42,60],"B":[151,30],"C":[126,190],"D":[269,60],"E":[277,210],"F":[395,130]},"alt":"kruskal"}},"text":"Different groups, so **take** the edge and merge them. Total 8.","metrics":[["Current operation","Accept E–F"],["Groups","{ABC} {DEF}"],["MST weight","8"]],"sync":{"type":"queue","items":["B–C:1","A–C:2","D–E:2","E–F:3","A–B:4","B–D:5","D–F:6","C–D:8","C–E:10"],"label":"Edges in sorted order (green = taken)","act":[3],"done":[0,1,2,3]},"act":["E","F"],"etree":[2,1,6,8]},
  {"fig":{"graph":{"nodes":["A","B","C","D","E","F"],"edges":[["A","B",4],["A","C",2],["B","C",1],["B","D",5],["C","D",8],["C","E",10],["D","E",2],["D","F",6],["E","F",3]],"directed":false,"W":420,"H":270,"pos":{"A":[42,60],"B":[151,30],"C":[126,190],"D":[269,60],"E":[277,210],"F":[395,130]},"alt":"kruskal"}},"text":"Are **A** and **B** already in the same group?","metrics":[["Current operation","Test A–B (4)"],["Groups","{ABC} {DEF}"],["MST weight","8"]],"sync":{"type":"queue","items":["B–C:1","A–C:2","D–E:2","E–F:3","A–B:4","B–D:5","D–F:6","C–D:8","C–E:10"],"label":"Edges in sorted order (green = taken)","act":[4],"done":[0,1,2,3]},"act":["A","B"],"etree":[2,1,6,8],"ecur":[0]},
  {"fig":{"graph":{"nodes":["A","B","C","D","E","F"],"edges":[["A","B",4],["A","C",2],["B","C",1],["B","D",5],["C","D",8],["C","E",10],["D","E",2],["D","F",6],["E","F",3]],"directed":false,"W":420,"H":270,"pos":{"A":[42,60],"B":[151,30],"C":[126,190],"D":[269,60],"E":[277,210],"F":[395,130]},"alt":"kruskal"}},"text":"A and B are already connected, so this edge would close a **cycle**: reject it.","metrics":[["Current operation","Reject A–B"],["Groups","{ABC} {DEF}"],["MST weight","8"]],"sync":{"type":"queue","items":["B–C:1","A–C:2","D–E:2","E–F:3","A–B:4","B–D:5","D–F:6","C–D:8","C–E:10"],"label":"Edges in sorted order (green = taken)","act":[4],"done":[0,1,2,3]},"act":["A","B"],"etree":[2,1,6,8],"erej":[0]},
  {"fig":{"graph":{"nodes":["A","B","C","D","E","F"],"edges":[["A","B",4],["A","C",2],["B","C",1],["B","D",5],["C","D",8],["C","E",10],["D","E",2],["D","F",6],["E","F",3]],"directed":false,"W":420,"H":270,"pos":{"A":[42,60],"B":[151,30],"C":[126,190],"D":[269,60],"E":[277,210],"F":[395,130]},"alt":"kruskal"}},"text":"Are **B** and **D** already in the same group?","metrics":[["Current operation","Test B–D (5)"],["Groups","{ABC} {DEF}"],["MST weight","8"]],"sync":{"type":"queue","items":["B–C:1","A–C:2","D–E:2","E–F:3","A–B:4","B–D:5","D–F:6","C–D:8","C–E:10"],"label":"Edges in sorted order (green = taken)","act":[5],"done":[0,1,2,3]},"act":["B","D"],"etree":[2,1,6,8],"erej":[0],"ecur":[3]},
  {"fig":{"graph":{"nodes":["A","B","C","D","E","F"],"edges":[["A","B",4],["A","C",2],["B","C",1],["B","D",5],["C","D",8],["C","E",10],["D","E",2],["D","F",6],["E","F",3]],"directed":false,"W":420,"H":270,"pos":{"A":[42,60],"B":[151,30],"C":[126,190],"D":[269,60],"E":[277,210],"F":[395,130]},"alt":"kruskal"}},"text":"Different groups, so **take** the edge and merge them. Total 13.","metrics":[["Current operation","Accept B–D"],["Groups","{ABCDEF}"],["MST weight","13"]],"sync":{"type":"queue","items":["B–C:1","A–C:2","D–E:2","E–F:3","A–B:4","B–D:5","D–F:6","C–D:8","C–E:10"],"label":"Edges in sorted order (green = taken)","act":[5],"done":[0,1,2,3,5]},"act":["B","D"],"etree":[2,1,6,8,3],"erej":[0]},
  {"fig":{"graph":{"nodes":["A","B","C","D","E","F"],"edges":[["A","B",4],["A","C",2],["B","C",1],["B","D",5],["C","D",8],["C","E",10],["D","E",2],["D","F",6],["E","F",3]],"directed":false,"W":420,"H":270,"pos":{"A":[42,60],"B":[151,30],"C":[126,190],"D":[269,60],"E":[277,210],"F":[395,130]},"alt":"kruskal"}},"text":"5 edges are taken, so we stop early. MST weight **13**.","metrics":[["Current operation","Done"],["Groups","{ABCDEF}"],["MST weight","13"]],"sync":{"type":"queue","items":["B–C:1","A–C:2","D–E:2","E–F:3","A–B:4","B–D:5","D–F:6","C–D:8","C–E:10"],"label":"Edges in sorted order (green = taken)","done":[0,1,2,3,5]},"etree":[2,1,6,8,3],"erej":[0]}
 ]}]],
 ["dsu", "replace", "frames", "[ADDED] Five unions", [{"t":"frames","title":"[ADDED] Five unions: parent pointers and the array","algo":{"name":"dsu","n":6,"unions":[[0,1],[2,3],[1,3],[4,5],[3,5]],"find":5},"frames":[
  {"fig":{"graph":{"nodes":[0,1,2,3,4,5],"edges":[],"directed":true,"W":420,"H":250,"pos":{"0":[210,40],"1":[80,125],"2":[210,125],"3":[210,215],"4":[340,125],"5":[340,215]},"alt":"parent pointers"}},"text":"Every vertex is its own root: six groups of size one.","metrics":[["Current operation","Start"],["Groups","6"],["Roots","0 1 2 3 4 5"]],"sync":{"type":"arr","items":[0,1,2,3,4,5],"label":"Component[v]  (index = vertex)"}},
  {"fig":{"graph":{"nodes":[0,1,2,3,4,5],"edges":[],"directed":true,"W":420,"H":250,"pos":{"0":[210,40],"1":[80,125],"2":[210,125],"3":[210,215],"4":[340,125],"5":[340,215]},"alt":"parent pointers"}},"text":"FindSet(0) = **0** and FindSet(1) = **1**. The roots differ, so the groups must merge.","metrics":[["Current operation","UnionSet(0, 1)"],["Groups","6"],["Roots","0 1 2 3 4 5"]],"sync":{"type":"arr","items":[0,1,2,3,4,5],"label":"Component[v]  (index = vertex)"},"act":[0,1],"link":[[0,1]]},
  {"fig":{"graph":{"nodes":[0,1,2,3,4,5],"edges":[[1,0]],"directed":true,"W":420,"H":250,"pos":{"0":[210,40],"1":[80,125],"2":[210,125],"3":[210,215],"4":[340,125],"5":[340,215]},"alt":"parent pointers"}},"text":"Root 1 now points to root 0. Only one array entry changed.","metrics":[["Current operation","Component[1] = 0"],["Groups","5"],["Roots","0 2 3 4 5"]],"sync":{"type":"arr","items":[0,0,2,3,4,5],"label":"Component[v]  (index = vertex)","act":[1]},"act":[0,1]},
  {"fig":{"graph":{"nodes":[0,1,2,3,4,5],"edges":[[1,0]],"directed":true,"W":420,"H":250,"pos":{"0":[210,40],"1":[80,125],"2":[210,125],"3":[210,215],"4":[340,125],"5":[340,215]},"alt":"parent pointers"}},"text":"FindSet(2) = **2** and FindSet(3) = **3**. The roots differ, so the groups must merge.","metrics":[["Current operation","UnionSet(2, 3)"],["Groups","5"],["Roots","0 2 3 4 5"]],"sync":{"type":"arr","items":[0,0,2,3,4,5],"label":"Component[v]  (index = vertex)"},"act":[2,3],"link":[[2,3]]},
  {"fig":{"graph":{"nodes":[0,1,2,3,4,5],"edges":[[1,0],[3,2]],"directed":true,"W":420,"H":250,"pos":{"0":[210,40],"1":[80,125],"2":[210,125],"3":[210,215],"4":[340,125],"5":[340,215]},"alt":"parent pointers"}},"text":"Root 3 now points to root 2. Only one array entry changed.","metrics":[["Current operation","Component[3] = 2"],["Groups","4"],["Roots","0 2 4 5"]],"sync":{"type":"arr","items":[0,0,2,2,4,5],"label":"Component[v]  (index = vertex)","act":[3]},"act":[2,3]},
  {"fig":{"graph":{"nodes":[0,1,2,3,4,5],"edges":[[1,0],[3,2]],"directed":true,"W":420,"H":250,"pos":{"0":[210,40],"1":[80,125],"2":[210,125],"3":[210,215],"4":[340,125],"5":[340,215]},"alt":"parent pointers"}},"text":"FindSet(1) = **0** and FindSet(3) = **2**. The roots differ, so the groups must merge.","metrics":[["Current operation","UnionSet(1, 3)"],["Groups","4"],["Roots","0 2 4 5"]],"sync":{"type":"arr","items":[0,0,2,2,4,5],"label":"Component[v]  (index = vertex)"},"act":[0,2],"link":[[0,2]]},
  {"fig":{"graph":{"nodes":[0,1,2,3,4,5],"edges":[[1,0],[2,0],[3,2]],"directed":true,"W":420,"H":250,"pos":{"0":[210,40],"1":[80,125],"2":[210,125],"3":[210,215],"4":[340,125],"5":[340,215]},"alt":"parent pointers"}},"text":"Root 2 now points to root 0. Only one array entry changed.","metrics":[["Current operation","Component[2] = 0"],["Groups","3"],["Roots","0 4 5"]],"sync":{"type":"arr","items":[0,0,0,2,4,5],"label":"Component[v]  (index = vertex)","act":[2]},"act":[0,2]},
  {"fig":{"graph":{"nodes":[0,1,2,3,4,5],"edges":[[1,0],[2,0],[3,2]],"directed":true,"W":420,"H":250,"pos":{"0":[210,40],"1":[80,125],"2":[210,125],"3":[210,215],"4":[340,125],"5":[340,215]},"alt":"parent pointers"}},"text":"FindSet(4) = **4** and FindSet(5) = **5**. The roots differ, so the groups must merge.","metrics":[["Current operation","UnionSet(4, 5)"],["Groups","3"],["Roots","0 4 5"]],"sync":{"type":"arr","items":[0,0,0,2,4,5],"label":"Component[v]  (index = vertex)"},"act":[4,5],"link":[[4,5]]},
  {"fig":{"graph":{"nodes":[0,1,2,3,4,5],"edges":[[1,0],[2,0],[3,2],[5,4]],"directed":true,"W":420,"H":250,"pos":{"0":[210,40],"1":[80,125],"2":[210,125],"3":[210,215],"4":[340,125],"5":[340,215]},"alt":"parent pointers"}},"text":"Root 5 now points to root 4. Only one array entry changed.","metrics":[["Current operation","Component[5] = 4"],["Groups","2"],["Roots","0 4"]],"sync":{"type":"arr","items":[0,0,0,2,4,4],"label":"Component[v]  (index = vertex)","act":[5]},"act":[4,5]},
  {"fig":{"graph":{"nodes":[0,1,2,3,4,5],"edges":[[1,0],[2,0],[3,2],[5,4]],"directed":true,"W":420,"H":250,"pos":{"0":[210,40],"1":[80,125],"2":[210,125],"3":[210,215],"4":[340,125],"5":[340,215]},"alt":"parent pointers"}},"text":"FindSet(3) = **0** and FindSet(5) = **4**. The roots differ, so the groups must merge.","metrics":[["Current operation","UnionSet(3, 5)"],["Groups","2"],["Roots","0 4"]],"sync":{"type":"arr","items":[0,0,0,2,4,4],"label":"Component[v]  (index = vertex)"},"act":[0,4],"link":[[0,4]]},
  {"fig":{"graph":{"nodes":[0,1,2,3,4,5],"edges":[[1,0],[2,0],[3,2],[4,0],[5,4]],"directed":true,"W":420,"H":250,"pos":{"0":[210,40],"1":[80,125],"2":[210,125],"3":[210,215],"4":[340,125],"5":[340,215]},"alt":"parent pointers"}},"text":"Root 4 now points to root 0. Only one array entry changed.","metrics":[["Current operation","Component[4] = 0"],["Groups","1"],["Roots","0"]],"sync":{"type":"arr","items":[0,0,0,2,0,4],"label":"Component[v]  (index = vertex)","act":[4]},"act":[0,4]},
  {"fig":{"graph":{"nodes":[0,1,2,3,4,5],"edges":[[1,0],[2,0],[3,2],[4,0],[5,4]],"directed":true,"W":420,"H":250,"pos":{"0":[210,40],"1":[80,125],"2":[210,125],"3":[210,215],"4":[340,125],"5":[340,215]},"alt":"parent pointers"}},"text":"Follow parents: 5 → 4 → 0, so the root is **0**.","metrics":[["Current operation","FindSet(5)"],["Groups","1"],["Roots","0"]],"sync":{"type":"arr","items":[0,0,0,2,0,4],"label":"Component[v]  (index = vertex)"},"act":[5,4,0]}
 ]}]],
 ["dsu", "replace", "frames", "Find, flatten", [{"t":"frames","title":"Find, flatten, then join","algo":{"name":"dsu_flat"},"frames":[
  {"fig":{"graph":{"nodes":[0,1,2,3,4,5],"edges":[[1,0],[2,0],[3,1],[5,4]],"directed":true,"W":420,"H":240,"pos":{"0":[82,40],"1":[46,120],"2":[128,120],"3":[46,200],"4":[301,40],"5":[301,120]},"alt":"union-find forest"}},"text":"Two trees, rooted at **0** and **4**. Each arrow points from a vertex to its parent.","metrics":[["Current operation","Start"],["Set sizes","0: 4, 4: 2"],["Roots","0 4"]],"sync":{"type":"arr","items":[0,0,0,1,4,4],"label":"Component[v]  (index = vertex)"}},
  {"fig":{"graph":{"nodes":[0,1,2,3,4,5],"edges":[[1,0],[2,0],[3,1],[5,4]],"directed":true,"W":420,"H":240,"pos":{"0":[82,40],"1":[46,120],"2":[128,120],"3":[46,200],"4":[301,40],"5":[301,120]},"alt":"union-find forest"}},"text":"Follow the arrow 3 → 1.","metrics":[["Current operation","FindSet(3)"],["Set sizes","0: 4, 4: 2"],["Roots","0 4"]],"sync":{"type":"arr","items":[0,0,0,1,4,4],"label":"Component[v]  (index = vertex)"},"act":[3,1]},
  {"fig":{"graph":{"nodes":[0,1,2,3,4,5],"edges":[[1,0],[2,0],[3,1],[5,4]],"directed":true,"W":420,"H":240,"pos":{"0":[82,40],"1":[46,120],"2":[128,120],"3":[46,200],"4":[301,40],"5":[301,120]},"alt":"union-find forest"}},"text":"Follow the arrow 1 → 0. Vertex 0 points to itself, so the answer is **0**.","metrics":[["Current operation","FindSet(3)"],["Set sizes","0: 4, 4: 2"],["Roots","0 4"]],"sync":{"type":"arr","items":[0,0,0,1,4,4],"label":"Component[v]  (index = vertex)"},"act":[3,1,0]},
  {"fig":{"graph":{"nodes":[0,1,2,3,4,5],"edges":[[1,0],[2,0],[3,0],[5,4]],"directed":true,"W":420,"H":240,"pos":{"0":[82,40],"1":[46,120],"2":[128,120],"3":[46,200],"4":[301,40],"5":[301,120]},"alt":"union-find forest"}},"text":"On the way back, point **3** straight at the root. The next FindSet(3) takes one step.","metrics":[["Current operation","Path compression"],["Set sizes","0: 4, 4: 2"],["Roots","0 4"]],"sync":{"type":"arr","items":[0,0,0,0,4,4],"label":"Component[v]  (index = vertex)","act":[3]},"act":[3,0],"link":[[3,0]]},
  {"fig":{"graph":{"nodes":[0,1,2,3,4,5],"edges":[[1,0],[2,0],[3,0],[5,4]],"directed":true,"W":420,"H":240,"pos":{"0":[82,40],"1":[46,120],"2":[128,120],"3":[46,200],"4":[301,40],"5":[301,120]},"alt":"union-find forest"}},"text":"Their roots are **0** (size 4) and **4** (size 2). Hang the **smaller** root under the larger.","metrics":[["Current operation","Union(3, 5)"],["Set sizes","0: 4, 4: 2"],["Roots","0 4"]],"sync":{"type":"arr","items":[0,0,0,0,4,4],"label":"Component[v]  (index = vertex)"},"act":[0,4],"link":[[0,4]]},
  {"fig":{"graph":{"nodes":[0,1,2,3,4,5],"edges":[[1,0],[2,0],[3,0],[4,0],[5,4]],"directed":true,"W":420,"H":240,"pos":{"0":[82,40],"1":[46,120],"2":[128,120],"3":[46,200],"4":[301,40],"5":[301,120]},"alt":"union-find forest"}},"text":"One entry changes and the two sets become one tree.","metrics":[["Current operation","Component[4] = 0"],["Set sizes","0: 6"],["Roots","0"]],"sync":{"type":"arr","items":[0,0,0,0,0,4],"label":"Component[v]  (index = vertex)","act":[4]},"act":[0,4]}
 ]}]],
 ["dag", "after", "trace", "One pass: order", [{"t":"frames","title":"Topological sort, one edge removal at a time","algo":{"name":"topo","graph":{"nodes":["C","E","A","B","D","F"],"edges":[["C","A"],["C","D"],["E","A"],["E","B"],["A","D"],["B","D"],["D","F"]],"directed":true,"W":420,"H":270,"pos":{"C":[50,55],"E":[50,215],"A":[168,55],"B":[168,215],"D":[277,135],"F":[378,135]}}},"frames":[
  {"fig":{"graph":{"nodes":["C","E","A","B","D","F"],"edges":[["C","A"],["C","D"],["E","A"],["E","B"],["A","D"],["B","D"],["D","F"]],"directed":true,"W":420,"H":270,"pos":{"C":[50,55],"E":[50,215],"A":[168,55],"B":[168,215],"D":[277,135],"F":[378,135]},"alt":"topological sort"}},"text":"Vertices with **in-degree 0** wait for nothing, so they start in the queue. `L` under a node is the longest chain ending there.","metrics":[["Current operation","Count in-degrees"],["Ready queue","C E"],["Order so far","none"]],"sync":[{"type":"table","items":[["C","0"],["E","0"],["A","2"],["B","1"],["D","3"],["F","1"]],"label":"in-degree[v]"},{"type":"queue","items":["C","E"],"label":"Queue of vertices with in-degree 0"}],"act":["C","E"],"sub":{"C":"L=0","E":"L=0","A":"L=0","B":"L=0","D":"L=0","F":"L=0"}},
  {"fig":{"graph":{"nodes":["C","E","A","B","D","F"],"edges":[["C","A"],["C","D"],["E","A"],["E","B"],["A","D"],["B","D"],["D","F"]],"directed":true,"W":420,"H":270,"pos":{"C":[50,55],"E":[50,215],"A":[168,55],"B":[168,215],"D":[277,135],"F":[378,135]},"alt":"topological sort"}},"text":"Take **C** from the front of the queue and place it next in the order.","metrics":[["Current operation","Output C"],["Ready queue","E"],["Order so far","C"]],"sync":[{"type":"table","items":[["C","0"],["E","0"],["A","2"],["B","1"],["D","3"],["F","1"]],"label":"in-degree[v]","done":["C"]},{"type":"queue","items":["E"],"label":"Queue of vertices with in-degree 0"}],"act":["C"],"done":["C"],"sub":{"C":"L=0","E":"L=0","A":"L=0","B":"L=0","D":"L=0","F":"L=0"}},
  {"fig":{"graph":{"nodes":["C","E","A","B","D","F"],"edges":[["C","A"],["C","D"],["E","A"],["E","B"],["A","D"],["B","D"],["D","F"]],"directed":true,"W":420,"H":270,"pos":{"C":[50,55],"E":[50,215],"A":[168,55],"B":[168,215],"D":[277,135],"F":[378,135]},"alt":"topological sort"}},"text":"in-degree[A] drops to 1 and L[A] is now 1.","metrics":[["Current operation","Remove C→A"],["Ready queue","E"],["Order so far","C"]],"sync":[{"type":"table","items":[["C","0"],["E","0"],["A","1"],["B","1"],["D","3"],["F","1"]],"label":"in-degree[v]","act":["A"],"done":["C"]},{"type":"queue","items":["E"],"label":"Queue of vertices with in-degree 0"}],"act":["C","A"],"done":["C"],"ecur":[0],"sub":{"C":"L=0","E":"L=0","A":"L=1","B":"L=0","D":"L=0","F":"L=0"}},
  {"fig":{"graph":{"nodes":["C","E","A","B","D","F"],"edges":[["C","A"],["C","D"],["E","A"],["E","B"],["A","D"],["B","D"],["D","F"]],"directed":true,"W":420,"H":270,"pos":{"C":[50,55],"E":[50,215],"A":[168,55],"B":[168,215],"D":[277,135],"F":[378,135]},"alt":"topological sort"}},"text":"in-degree[D] drops to 2 and L[D] is now 1.","metrics":[["Current operation","Remove C→D"],["Ready queue","E"],["Order so far","C"]],"sync":[{"type":"table","items":[["C","0"],["E","0"],["A","1"],["B","1"],["D","2"],["F","1"]],"label":"in-degree[v]","act":["D"],"done":["C"]},{"type":"queue","items":["E"],"label":"Queue of vertices with in-degree 0"}],"act":["C","D"],"done":["C"],"egone":[0],"ecur":[1],"sub":{"C":"L=0","E":"L=0","A":"L=1","B":"L=0","D":"L=1","F":"L=0"}},
  {"fig":{"graph":{"nodes":["C","E","A","B","D","F"],"edges":[["C","A"],["C","D"],["E","A"],["E","B"],["A","D"],["B","D"],["D","F"]],"directed":true,"W":420,"H":270,"pos":{"C":[50,55],"E":[50,215],"A":[168,55],"B":[168,215],"D":[277,135],"F":[378,135]},"alt":"topological sort"}},"text":"Take **E** from the front of the queue and place it next in the order.","metrics":[["Current operation","Output E"],["Ready queue","empty"],["Order so far","C E"]],"sync":[{"type":"table","items":[["C","0"],["E","0"],["A","1"],["B","1"],["D","2"],["F","1"]],"label":"in-degree[v]","done":["C","E"]},{"type":"queue","items":[],"label":"Queue of vertices with in-degree 0"}],"act":["E"],"done":["C","E"],"egone":[0,1],"sub":{"C":"L=0","E":"L=0","A":"L=1","B":"L=0","D":"L=1","F":"L=0"}},
  {"fig":{"graph":{"nodes":["C","E","A","B","D","F"],"edges":[["C","A"],["C","D"],["E","A"],["E","B"],["A","D"],["B","D"],["D","F"]],"directed":true,"W":420,"H":270,"pos":{"C":[50,55],"E":[50,215],"A":[168,55],"B":[168,215],"D":[277,135],"F":[378,135]},"alt":"topological sort"}},"text":"in-degree[A] drops to 0 and L[A] is now 1. **A** joins the queue.","metrics":[["Current operation","Remove E→A"],["Ready queue","A"],["Order so far","C E"]],"sync":[{"type":"table","items":[["C","0"],["E","0"],["A","0"],["B","1"],["D","2"],["F","1"]],"label":"in-degree[v]","act":["A"],"done":["C","E"]},{"type":"queue","items":["A"],"label":"Queue of vertices with in-degree 0"}],"act":["E","A"],"done":["C","E"],"egone":[0,1],"ecur":[2],"sub":{"C":"L=0","E":"L=0","A":"L=1","B":"L=0","D":"L=1","F":"L=0"}},
  {"fig":{"graph":{"nodes":["C","E","A","B","D","F"],"edges":[["C","A"],["C","D"],["E","A"],["E","B"],["A","D"],["B","D"],["D","F"]],"directed":true,"W":420,"H":270,"pos":{"C":[50,55],"E":[50,215],"A":[168,55],"B":[168,215],"D":[277,135],"F":[378,135]},"alt":"topological sort"}},"text":"in-degree[B] drops to 0 and L[B] is now 1. **B** joins the queue.","metrics":[["Current operation","Remove E→B"],["Ready queue","A B"],["Order so far","C E"]],"sync":[{"type":"table","items":[["C","0"],["E","0"],["A","0"],["B","0"],["D","2"],["F","1"]],"label":"in-degree[v]","act":["B"],"done":["C","E"]},{"type":"queue","items":["A","B"],"label":"Queue of vertices with in-degree 0"}],"act":["E","B"],"done":["C","E"],"egone":[0,1,2],"ecur":[3],"sub":{"C":"L=0","E":"L=0","A":"L=1","B":"L=1","D":"L=1","F":"L=0"}},
  {"fig":{"graph":{"nodes":["C","E","A","B","D","F"],"edges":[["C","A"],["C","D"],["E","A"],["E","B"],["A","D"],["B","D"],["D","F"]],"directed":true,"W":420,"H":270,"pos":{"C":[50,55],"E":[50,215],"A":[168,55],"B":[168,215],"D":[277,135],"F":[378,135]},"alt":"topological sort"}},"text":"Take **A** from the front of the queue and place it next in the order.","metrics":[["Current operation","Output A"],["Ready queue","B"],["Order so far","C E A"]],"sync":[{"type":"table","items":[["C","0"],["E","0"],["A","0"],["B","0"],["D","2"],["F","1"]],"label":"in-degree[v]","done":["C","E","A"]},{"type":"queue","items":["B"],"label":"Queue of vertices with in-degree 0"}],"act":["A"],"done":["C","E","A"],"egone":[0,1,2,3],"sub":{"C":"L=0","E":"L=0","A":"L=1","B":"L=1","D":"L=1","F":"L=0"}},
  {"fig":{"graph":{"nodes":["C","E","A","B","D","F"],"edges":[["C","A"],["C","D"],["E","A"],["E","B"],["A","D"],["B","D"],["D","F"]],"directed":true,"W":420,"H":270,"pos":{"C":[50,55],"E":[50,215],"A":[168,55],"B":[168,215],"D":[277,135],"F":[378,135]},"alt":"topological sort"}},"text":"in-degree[D] drops to 1 and L[D] is now 2.","metrics":[["Current operation","Remove A→D"],["Ready queue","B"],["Order so far","C E A"]],"sync":[{"type":"table","items":[["C","0"],["E","0"],["A","0"],["B","0"],["D","1"],["F","1"]],"label":"in-degree[v]","act":["D"],"done":["C","E","A"]},{"type":"queue","items":["B"],"label":"Queue of vertices with in-degree 0"}],"act":["A","D"],"done":["C","E","A"],"egone":[0,1,2,3],"ecur":[4],"sub":{"C":"L=0","E":"L=0","A":"L=1","B":"L=1","D":"L=2","F":"L=0"}},
  {"fig":{"graph":{"nodes":["C","E","A","B","D","F"],"edges":[["C","A"],["C","D"],["E","A"],["E","B"],["A","D"],["B","D"],["D","F"]],"directed":true,"W":420,"H":270,"pos":{"C":[50,55],"E":[50,215],"A":[168,55],"B":[168,215],"D":[277,135],"F":[378,135]},"alt":"topological sort"}},"text":"Take **B** from the front of the queue and place it next in the order.","metrics":[["Current operation","Output B"],["Ready queue","empty"],["Order so far","C E A B"]],"sync":[{"type":"table","items":[["C","0"],["E","0"],["A","0"],["B","0"],["D","1"],["F","1"]],"label":"in-degree[v]","done":["C","E","A","B"]},{"type":"queue","items":[],"label":"Queue of vertices with in-degree 0"}],"act":["B"],"done":["C","E","A","B"],"egone":[0,1,2,3,4],"sub":{"C":"L=0","E":"L=0","A":"L=1","B":"L=1","D":"L=2","F":"L=0"}},
  {"fig":{"graph":{"nodes":["C","E","A","B","D","F"],"edges":[["C","A"],["C","D"],["E","A"],["E","B"],["A","D"],["B","D"],["D","F"]],"directed":true,"W":420,"H":270,"pos":{"C":[50,55],"E":[50,215],"A":[168,55],"B":[168,215],"D":[277,135],"F":[378,135]},"alt":"topological sort"}},"text":"in-degree[D] drops to 0 and L[D] is now 2. **D** joins the queue.","metrics":[["Current operation","Remove B→D"],["Ready queue","D"],["Order so far","C E A B"]],"sync":[{"type":"table","items":[["C","0"],["E","0"],["A","0"],["B","0"],["D","0"],["F","1"]],"label":"in-degree[v]","act":["D"],"done":["C","E","A","B"]},{"type":"queue","items":["D"],"label":"Queue of vertices with in-degree 0"}],"act":["B","D"],"done":["C","E","A","B"],"egone":[0,1,2,3,4],"ecur":[5],"sub":{"C":"L=0","E":"L=0","A":"L=1","B":"L=1","D":"L=2","F":"L=0"}},
  {"fig":{"graph":{"nodes":["C","E","A","B","D","F"],"edges":[["C","A"],["C","D"],["E","A"],["E","B"],["A","D"],["B","D"],["D","F"]],"directed":true,"W":420,"H":270,"pos":{"C":[50,55],"E":[50,215],"A":[168,55],"B":[168,215],"D":[277,135],"F":[378,135]},"alt":"topological sort"}},"text":"Take **D** from the front of the queue and place it next in the order.","metrics":[["Current operation","Output D"],["Ready queue","empty"],["Order so far","C E A B D"]],"sync":[{"type":"table","items":[["C","0"],["E","0"],["A","0"],["B","0"],["D","0"],["F","1"]],"label":"in-degree[v]","done":["C","E","A","B","D"]},{"type":"queue","items":[],"label":"Queue of vertices with in-degree 0"}],"act":["D"],"done":["C","E","A","B","D"],"egone":[0,1,2,3,4,5],"sub":{"C":"L=0","E":"L=0","A":"L=1","B":"L=1","D":"L=2","F":"L=0"}},
  {"fig":{"graph":{"nodes":["C","E","A","B","D","F"],"edges":[["C","A"],["C","D"],["E","A"],["E","B"],["A","D"],["B","D"],["D","F"]],"directed":true,"W":420,"H":270,"pos":{"C":[50,55],"E":[50,215],"A":[168,55],"B":[168,215],"D":[277,135],"F":[378,135]},"alt":"topological sort"}},"text":"in-degree[F] drops to 0 and L[F] is now 3. **F** joins the queue.","metrics":[["Current operation","Remove D→F"],["Ready queue","F"],["Order so far","C E A B D"]],"sync":[{"type":"table","items":[["C","0"],["E","0"],["A","0"],["B","0"],["D","0"],["F","0"]],"label":"in-degree[v]","act":["F"],"done":["C","E","A","B","D"]},{"type":"queue","items":["F"],"label":"Queue of vertices with in-degree 0"}],"act":["D","F"],"done":["C","E","A","B","D"],"egone":[0,1,2,3,4,5],"ecur":[6],"sub":{"C":"L=0","E":"L=0","A":"L=1","B":"L=1","D":"L=2","F":"L=3"}},
  {"fig":{"graph":{"nodes":["C","E","A","B","D","F"],"edges":[["C","A"],["C","D"],["E","A"],["E","B"],["A","D"],["B","D"],["D","F"]],"directed":true,"W":420,"H":270,"pos":{"C":[50,55],"E":[50,215],"A":[168,55],"B":[168,215],"D":[277,135],"F":[378,135]},"alt":"topological sort"}},"text":"Take **F** from the front of the queue and place it next in the order.","metrics":[["Current operation","Output F"],["Ready queue","empty"],["Order so far","C E A B D F"]],"sync":[{"type":"table","items":[["C","0"],["E","0"],["A","0"],["B","0"],["D","0"],["F","0"]],"label":"in-degree[v]","done":["C","E","A","B","D","F"]},{"type":"queue","items":[],"label":"Queue of vertices with in-degree 0"}],"act":["F"],"done":["C","E","A","B","D","F"],"egone":[0,1,2,3,4,5,6],"sub":{"C":"L=0","E":"L=0","A":"L=1","B":"L=1","D":"L=2","F":"L=3"}},
  {"fig":{"graph":{"nodes":["C","E","A","B","D","F"],"edges":[["C","A"],["C","D"],["E","A"],["E","B"],["A","D"],["B","D"],["D","F"]],"directed":true,"W":420,"H":270,"pos":{"C":[50,55],"E":[50,215],"A":[168,55],"B":[168,215],"D":[277,135],"F":[378,135]},"alt":"topological sort"}},"text":"All vertices came out, so there is no cycle. Order: **C, E, A, B, D, F**.","metrics":[["Current operation","Done"],["Ready queue","empty"],["Order so far","C E A B D F"]],"sync":[{"type":"table","items":[["C","0"],["E","0"],["A","0"],["B","0"],["D","0"],["F","0"]],"label":"in-degree[v]","done":["C","E","A","B","D","F"]},{"type":"queue","items":[],"label":"Queue of vertices with in-degree 0"}],"done":["C","E","A","B","D","F"],"egone":[0,1,2,3,4,5,6],"sub":{"C":"L=0","E":"L=0","A":"L=1","B":"L=1","D":"L=2","F":"L=3"}}
 ]}]]
]);
