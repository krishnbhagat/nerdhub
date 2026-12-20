#!/usr/bin/env python3
"""Check every PDSA "frames" stepper against the real algorithm.

    python3 nerdhub/pdsa/tools/verify_traces.py

Loads the topic files the way the page does (needs Node), re-runs each algorithm here in Python,
and asserts that every intermediate frame (figure, highlights, telemetry, synced strip) agrees.
"""
import heapq, itertools, json, math, os, re, shutil, subprocess, sys
from collections import deque

ROOT = os.path.dirname(os.path.dirname(os.path.abspath(__file__)))
NODE = shutil.which("node") or "/opt/homebrew/bin/node"
LOADER = r"""
const fs=require('fs'),vm=require('vm'),root=process.argv[1];
const P={topics:{}},ctx={PDSA:P,window:{PDSA:P},console};vm.createContext(ctx);
const html=fs.readFileSync(root+'/index.html','utf8');
for(const m of html.matchAll(/src="(js\/data\/[^"]+)"/g))vm.runInContext(fs.readFileSync(root+'/'+m[1],'utf8'),ctx,{filename:m[1]});
process.stdout.write(JSON.stringify(P.topics));
"""
TOPICS = json.loads(subprocess.check_output([NODE, "-e", LOADER, ROOT]))

checks = 0
where = ""


def ok(cond, msg):
    global checks
    checks += 1
    if not cond:
        raise AssertionError(f"{where}: {msg}")


def eq(a, b, msg):
    ok(a == b, f"{msg}: {a!r} != {b!r}")


def met(f, i):
    return f["metrics"][i][1]


def op(f):
    return f["metrics"][0][1]


def strips(f):
    s = f.get("sync")
    return [] if s is None else s if isinstance(s, list) else [s]


def table(s):
    return {str(k): str(v) for k, v in s["items"]}


def walk(seq_of_states, frames, project, label):
    """Every frame's state must appear in the reference run, in order, ending on the final state."""
    p = 0
    for n, f in enumerate(frames):
        s = project(f)
        q = p
        while q < len(seq_of_states) and seq_of_states[q] != s:
            q += 1
        ok(q < len(seq_of_states), f"frame {n + 1}: {label} {s!r} is not the next real state")
        p = q
    eq(project(frames[-1]), seq_of_states[-1], f"final {label}")


# ------------------------------------------------------------------ heaps
def valid_heap(a, cmp):
    return all(not cmp(a[i], a[(i - 1) // 2]) for i in range(1, len(a)))


lt = lambda x, y: x < y
gt = lambda x, y: x > y


def sift(a, i, n, cmp, states):
    while 2 * i + 1 < n:
        c = max(range(2 * i + 1, min(2 * i + 3, n)), key=lambda k: a[k] if cmp is gt else -a[k])
        if not cmp(a[c], a[i]):
            break
        a[i], a[c] = a[c], a[i]
        states.append(list(a))
        i = c


def heap_common(fr, root=True, split=False):
    for n, f in enumerate(fr):
        a = f["fig"]["heap"]
        s = strips(f)[0]
        eq(s["items"], a, f"frame {n+1} strip equals tree")
        eq(s.get("act", []), f.get("act", []), f"frame {n+1} strip highlight equals tree highlight")
        size = s.get("split", len(a))
        eq(met(f, 1), str(size), f"frame {n+1} heap size")
        eq(met(f, 2), str(a[0]) if size else "none", f"frame {n+1} root")
        for i in f.get("act", []):
            ok(0 <= i < len(a), f"frame {n+1} index {i} in range")
        for i, j in f.get("link", []):
            if not op(f).startswith(("Remove root", "Swap root")):
                eq(j in (2 * i + 1, 2 * i + 2) or i in (2 * j + 1, 2 * j + 2), True, f"frame {n+1} link {i},{j} is parent-child")
        if op(f).startswith("Swap i="):
            prev = fr[n - 1]
            i, j = prev["link"][0]
            exp = list(prev["fig"]["heap"])
            exp[i], exp[j] = exp[j], exp[i]
            eq(a, exp, f"frame {n+1} applies the announced swap")
        if op(f).startswith("Compare") and f.get("link"):
            for i in f["link"][0]:
                ok(str(a[i]) in op(f), f"frame {n+1} compares the values it names")


def v_heap_insert(b):
    start, x = b["algo"]["start"], b["algo"]["x"]
    ref = []
    heapq.heapify(ref)
    ok(valid_heap(start, lt), "start is a min-heap")
    a = list(start)
    states = [list(a)]
    a.append(x)
    states.append(list(a))
    i = len(a) - 1
    while i and a[i] < a[(i - 1) // 2]:
        p = (i - 1) // 2
        a[i], a[p] = a[p], a[i]
        states.append(list(a))
        i = p
    h = list(start)
    heapq.heappush(h, x)
    eq(a, h, "agrees with heapq")
    walk(states, b["frames"], lambda f: f["fig"]["heap"], "heap")
    heap_common(b["frames"])


def v_heap_delete(b):
    start = b["algo"]["start"]
    ok(valid_heap(start, lt), "start is a min-heap")
    h = list(start)
    got = heapq.heappop(h)
    eq(got, start[0], "root is the minimum")
    a = list(start)
    states = [list(a)]
    a[0] = a[-1]
    a.pop()
    states.append(list(a))
    sift(a, 0, len(a), lt, states)
    ok(valid_heap(a, lt), "result is a heap")
    eq(sorted(a), sorted(h), "same items as heapq")
    walk(states, b["frames"], lambda f: f["fig"]["heap"], "heap")
    heap_common(b["frames"])


def v_heap_build(b):
    a = list(b["algo"]["start"])
    states = [list(a)]
    for i in range(len(a) // 2 - 1, -1, -1):
        sift(a, i, len(a), gt, states)
    ok(valid_heap(a, gt), "result is a max-heap")
    walk(states, b["frames"], lambda f: f["fig"]["heap"], "heap")
    heap_common(b["frames"])


def v_heap_sort(b):
    start = b["algo"]["start"]
    ok(valid_heap(start, gt), "start is a max-heap")
    a = list(start)
    n = len(a)
    states = [(list(a), n)]
    for end in range(n - 1, 0, -1):
        a[0], a[end] = a[end], a[0]
        states.append((list(a), end + 1))
        states.append((list(a), end))
        tmp = []
        sift(a, 0, end, gt, tmp)
        states += [(s, end) for s in tmp]
    states.append((list(a), 0))
    eq(a, sorted(start), "sorted result")
    walk(states, b["frames"], lambda f: (f["fig"]["heap"], strips(f)[0]["split"]), "array|boundary")
    heap_common(b["frames"])
    for f in b["frames"]:
        a_, k = f["fig"]["heap"], strips(f)[0]["split"]
        eq(a_[k:], sorted(start)[k:], "sorted suffix is final")
        eq(f.get("done", []), list(range(k, n)), "green nodes are the sorted part")


# ------------------------------------------------------------------ trees
def ins(t, k):
    if t is None:
        return [k, None, None]
    side = 1 if k < t[0] else 2
    t[side] = ins(t[side], k)
    return t


def freeze(t):
    return None if t is None else (t[0], freeze(t[1]), freeze(t[2]))


def fz_fig(d):
    return None if not d else (d["v"], fz_fig(d.get("l")), fz_fig(d.get("r")))


def fig_tree(f):
    return fz_fig(f["fig"].get("tree"))


def h_(t):
    return 0 if t is None else 1 + max(h_(t[1]), h_(t[2]))


def count(t):
    return 0 if t is None else 1 + count(t[1]) + count(t[2])


def ino(t):
    return [] if t is None else ino(t[1]) + [t[0]] + ino(t[2])


def is_bst(t):
    x = ino(t)
    return x == sorted(set(x))


def v_bst_insert(b):
    keys = b["algo"]["keys"]
    t = None
    states = []
    for k in keys:
        t = ins(t, k)
        states.append(freeze(t))
    walk(states, b["frames"], fig_tree, "tree")
    for n, f in enumerate(b["frames"]):
        cur = fig_tree(f)
        eq(met(f, 1), f"{count(cur)} / {h_(cur)}", f"frame {n+1} nodes/height")
        ok(is_bst(cur), f"frame {n+1} is a BST")
        if op(f).startswith("Compare"):
            k, node = int(op(f).split()[1]), int(op(f).split()[3])
            eq(f["act"], [node], "highlights the compared node")
            nxt = b["frames"][n + 1]
            if op(nxt).startswith("Compare"):
                at = cur
                while at[0] != node:
                    at = at[1] if node < at[0] else at[2]
                eq(int(op(nxt).split()[3]), (at[1] if k < node else at[2])[0], "goes to the correct child")


def v_bst_delete(b):
    keys, target = b["algo"]["keys"], b["algo"]["target"]
    t = None
    for k in keys:
        t = ins(t, k)
    before = freeze(t)

    def find(t, k):
        return t if t[0] == k else find(t[1] if k < t[0] else t[2], k)

    node = find(t, target)
    ok(node[1] and node[2], "target really has two children")
    parent, p = node, node[1]
    while p[2]:
        parent, p = p, p[2]
    pred = p[0]
    eq(pred, max(k for k in keys if k < target), "predecessor")
    parent[1 if parent is node else 2] = p[1]
    mid = freeze(t)
    node[0] = pred
    after = freeze(t)
    walk([before, mid, after], b["frames"], fig_tree, "tree")
    eq(ino(after), sorted(set(keys) - {target}), "target removed, order kept")
    for f in b["frames"]:
        eq(strips(f)[0]["items"], ino(fig_tree(f)), "in-order strip")


def avl_insert(t, k, log):
    if t is None:
        return (k, None, None)
    v, l, r = t
    if k < v:
        l = avl_insert(l, k, log)
    else:
        r = avl_insert(r, k, log)
    return fix((v, l, r), log)


def rr(t):
    v, (lv, ll, lr), r = t
    return (lv, ll, (v, lr, r))


def rl_(t):
    v, l, (rv, a, c) = t
    return (rv, (v, l, a), c)


def fix(t, log):
    v, l, r = t
    bf = h_(l) - h_(r)
    if bf > 1:
        if h_(l[1]) < h_(l[2]):
            log.append("LR")
            return rr((v, rl_(l), r))
        log.append("LL")
        return rr(t)
    if bf < -1:
        if h_(r[2]) < h_(r[1]):
            log.append("RL")
            return rl_((v, l, rr(r)))
        log.append("RR")
        return rl_(t)
    return t


def bfs_labels(d, out):
    if d:
        out.append(d)
        bfs_labels(d.get("l"), out)
        bfs_labels(d.get("r"), out)
    return out


def v_avl(b):
    keys, start = b["algo"]["keys"], b["algo"]["start"]
    t = None
    for k in start:
        t = ins(t, k)
    t = freeze(t)
    if t:
        ok(all(abs(h_(s[1]) - h_(s[2])) <= 1 for s in subtrees(t)), "start tree is AVL")
    log = []
    finals = [t] if t else []
    for k in keys:
        t = avl_insert(t, k, log)
        finals.append(t)
        ok(all(abs(h_(s[1]) - h_(s[2])) <= 1 for s in subtrees(t)), f"AVL after inserting {k}")
        ok(is_bst(t), "BST order")
    seen = [fig_tree(f) for f in b["frames"]]
    p = 0
    for s in finals:  # every balanced result appears, in order
        while p < len(seen) and seen[p] != s:
            p += 1
        ok(p < len(seen), f"balanced tree {ino(s)} is shown")
    eq(seen[-1], t, "final tree")
    named = [op(f).split()[0] for f in b["frames"] if op(f).endswith("case")]
    eq(named, log, "rotation cases in order")
    for n, f in enumerate(b["frames"]):
        cur = fig_tree(f)
        ok(is_bst(cur), f"frame {n+1} keeps BST order")
        for d in bfs_labels(f["fig"]["tree"], []):
            sub = fz_fig(d)
            bf = h_(sub[1]) - h_(sub[2])
            eq(d["s"], "BF=" + (f"+{bf}" if bf > 0 else str(bf)), f"frame {n+1} balance factor of {d['v']}")
        bfs = [abs(h_(s[1]) - h_(s[2])) for s in subtrees(cur)]
        eq((met(f, 1), met(f, 2)), (str(h_(cur)), str(max(bfs))), f"frame {n+1} height and largest BF")
        for bad in f.get("bad", []):
            s = next(s for s in subtrees(cur) if s[0] == bad)
            ok(op(f).endswith("case") or op(f).startswith(("Insert", "Rotated")), "red node only while unbalanced")
            ok(abs(h_(s[1]) - h_(s[2])) == 2, f"frame {n+1} red node {bad} has |BF| = 2")


def subtrees(t):
    return [] if t is None else [t] + subtrees(t[1]) + subtrees(t[2])


def v_inorder(b):
    t = None
    for k in b["algo"]["keys"]:
        t = ins(t, k)
    states = [([], [])]
    st, out = [], []

    def go(n):
        if n is None:
            return
        st.append(n[0])
        states.append((st[:], out[:]))
        go(n[1])
        st.pop()
        out.append(n[0])
        states.append((st[:], out[:]))
        go(n[2])

    go(t)
    states.append(([], out[:]))
    eq(out, sorted(b["algo"]["keys"]), "in-order output")
    eq(len(b["frames"]), len(states), "one frame per stack change")
    for n, (f, (s, o)) in enumerate(zip(b["frames"], states)):
        eq((strips(f)[0]["items"], strips(f)[1]["items"]), (s, o), f"frame {n+1} stack and output")
        eq(met(f, 1), str(len(s)), "stack size")
        eq(fig_tree(f), freeze(t), "tree unchanged")


def v_levelorder(b):
    t = None
    for k in b["algo"]["keys"]:
        t = ins(t, k)
    q, out = deque([t]), []
    states = [([t[0]], [])]
    while q:
        n = q.popleft()
        out.append(n[0])
        q.extend(c for c in n[1:] if c)
        states.append(([x[0] for x in q], out[:]))
    states.append(([], out[:]))
    eq(len(b["frames"]), len(states), "frame count")
    for n, (f, (s, o)) in enumerate(zip(b["frames"], states)):
        eq((strips(f)[0]["items"], strips(f)[1]["items"]), (s, o), f"frame {n+1} queue and output")


# ------------------------------------------------------------------ graphs
INF = math.inf
num = lambda s: INF if s == "∞" else int(s)


def adjacency(g):
    adj = {v: [] for v in g["nodes"]}
    for i, e in enumerate(g["edges"]):
        u, v = e[0], e[1]
        w = e[2] if len(e) > 2 else 1
        adj[u].append((v, w, i))
        if not g["directed"]:
            adj[v].append((u, w, i))
    for u in adj:
        adj[u].sort(key=lambda x: x[0])
    return adj


def true_dist(g, src):
    """exhaustive search over simple paths: independent of any shortest-path algorithm"""
    adj = adjacency(g)
    best = {v: INF for v in g["nodes"]}

    def go(u, d, seen):
        best[u] = min(best[u], d)
        for v, w, _ in adj[u]:
            if v not in seen:
                go(v, d + w, seen | {v})

    go(src, 0, {src})
    return best


def graph_common(b):
    g = b["algo"].get("graph")
    for f in b["frames"]:
        fg = f["fig"]["graph"]
        eq((fg["nodes"], fg["edges"]), (g["nodes"], g["edges"]), "figure shows the same graph")
        for k in ("ecur", "etree", "erej", "egone"):
            ok(all(0 <= i < len(g["edges"]) for i in f.get(k, [])), "edge index in range")
    return g


def v_bfs(b):
    g, src = graph_common(b), b["algo"]["src"]
    adj = adjacency(g)
    level, q, order = {src: 0}, deque([src]), []
    states = [([src], [], {src: 0})]
    while q:
        u = q.popleft()
        order.append(u)
        states.append((list(q), order[:], dict(level)))
        for v, _, _ in adj[u]:
            if v not in level:
                level[v] = level[u] + 1
                q.append(v)
                states.append((list(q), order[:], dict(level)))
    states.append(([], order[:], dict(level)))
    eq(len(b["frames"]), len(states), "frame count")
    for n, (f, (qq, o, lv)) in enumerate(zip(b["frames"], states)):
        eq(strips(f)[0]["items"], qq, f"frame {n+1} queue")
        eq(table(strips(f)[1]), {v: str(lv.get(v, "–")) for v in g["nodes"]}, f"frame {n+1} levels")
        eq((met(f, 1), met(f, 2)), (str(len(qq)), " ".join(o) or "none"), f"frame {n+1} telemetry")
    # fewest edges check
    unit = dict(g, edges=[[e[0], e[1], 1] for e in g["edges"]])
    eq(level, true_dist(unit, src), "levels are fewest edges")


def v_dfs(b):
    g, src = graph_common(b), b["algo"]["src"]
    adj = adjacency(g)
    pre, post, st, states, kinds = {}, {}, [], [], []
    c = itertools.count()

    def snap():
        states.append((st[:], {v: f"{pre.get(v,'–')} / {post.get(v,'–')}" for v in g["nodes"]}))

    def visit(u):
        st.append(u)
        pre[u] = next(c)
        snap()
        for v, _, _ in adj[u]:
            if v not in pre:
                visit(v)
            else:
                kinds.append(f"{u}→{v} is " + ("back" if v not in post else "forward" if pre[v] > pre[u] else "cross"))
                snap()
        post[u] = next(c)
        st.pop()
        snap()

    visit(src)
    snap()
    fr = b["frames"][1:] if op(b["frames"][0]) == "Start" else b["frames"]
    eq(len(fr), len(states), "frame count")
    for n, (f, (s, t)) in enumerate(zip(fr, states)):
        eq((strips(f)[0]["items"], table(strips(f)[1])), (s, t), f"frame {n+1} stack and pre/post")
    eq([op(f) for f in fr if " is " in op(f)], kinds, "edge classes")


def v_relax(b):
    g = graph_common(b)
    d = {v: INF for v in g["nodes"]}
    d["S"] = 0
    states = [dict(d)]
    for u, v in b["algo"]["order"]:
        w = next(e[2] for e in g["edges"] if e[:2] == [u, v])
        ok(d[u] + w < d[v], "each shown relaxation improves")
        d[v] = d[u] + w
        states.append(dict(d))
    states.append(dict(d))
    eq(d, true_dist(g, "S"), "final distances are shortest")
    eq([{k: num(v) for k, v in table(strips(f)[0]).items()} for f in b["frames"]], states, "dist table per frame")


def dist_of(f):
    return {k: num(v) for k, v in table(strips(f)[0]).items()}


def v_dijkstra(b):
    g, src = graph_common(b), b["algo"]["src"]
    adj = adjacency(g)
    d = {v: INF for v in g["nodes"]}
    d[src] = 0
    done = []
    states = [(dict(d), ())]
    while True:
        rest = [(d[v], v) for v in g["nodes"] if v not in done and d[v] < INF]
        if not rest:
            break
        u = min(rest)[1]
        done.append(u)
        states.append((dict(d), tuple(done)))
        for v, w, _ in adj[u]:
            if v in done:
                if d[u] + w < d[v]:
                    states.append((dict(d), tuple(done)))
                continue
            if d[u] + w < d[v]:
                d[v] = d[u] + w
            states.append((dict(d), tuple(done)))
    states.append((dict(d), tuple(done)))
    eq(len(b["frames"]), len(states), "frame count")
    prev_done = []
    for n, (f, (dd, dn)) in enumerate(zip(b["frames"], states)):
        eq(dist_of(f), dd, f"frame {n+1} dist table")
        eq(met(f, 2), " ".join(dn) or "none", f"frame {n+1} finalised set")
        eq(f["sub"], {v: "d=" + ("∞" if dd[v] == INF else str(dd[v])) for v in g["nodes"]}, f"frame {n+1} node labels")
        front = sorted((dd[v], v) for v in g["nodes"] if v not in dn and dd[v] < INF)
        eq(met(f, 1), ", ".join(f"{v}:{x}" for x, v in front) or "empty", f"frame {n+1} frontier")
    truth = true_dist(g, src)
    if any(e[2] < 0 for e in g["edges"]):
        ok(d != truth, "negative-edge example really fools Dijkstra")
        last = b["frames"][-1]["text"]
        ok(f"dist[C] = {d['C']}" in last and f"**{truth['C']}**" in last, "narration states both distances")
    else:
        eq(d, truth, "distances are shortest")
        tree = b["frames"][-1]["etree"]
        eq(len(tree), len(g["nodes"]) - 1, "shortest-path tree size")
        for i in tree:
            u, v, w = g["edges"][i]
            eq(d[u] + w, d[v], "tree edge is tight")


def v_bellman(b):
    g, src = graph_common(b), b["algo"]["src"]
    n = len(g["nodes"])
    d = {v: INF for v in g["nodes"]}
    d[src] = 0
    states = [(dict(d), 0)]
    for r in range(1, n + 1):
        c = 0
        for u, v, w in g["edges"]:
            if d[u] + w < d[v]:
                d[v] = d[u] + w
                c += 1
                states.append((dict(d), c))
        if r == n:
            eq(c, 0, "no negative cycle")
        states.append((dict(d), c))
    eq(len(b["frames"]), len(states), "frame count")
    for k, (f, (dd, c)) in enumerate(zip(b["frames"], states)):
        eq(dist_of(f), dd, f"frame {k+1} dist table")
        eq(met(f, 2), str(c), f"frame {k+1} updates this round")
    eq(d, true_dist(g, src), "distances are shortest")


def connected_groups(nodes, edges):
    g = {v: {v} for v in nodes}
    for u, v in edges:
        if g[u] is not g[v]:
            m = g[u] | g[v]
            for x in m:
                g[x] = m
    return g


def mst_brute(g):
    n = len(g["nodes"])
    best = INF
    for s in itertools.combinations(g["edges"], n - 1):
        if len(connected_groups(g["nodes"], [e[:2] for e in s])[g["nodes"][0]]) == n:
            best = min(best, sum(e[2] for e in s))
    return best


def v_prim(b):
    g, src = graph_common(b), b["algo"]["src"]
    inside, total, tree = [src], 0, []
    for n, f in enumerate(b["frames"]):
        if op(f).startswith("Add "):
            v = op(f).split()[1]
            cand = [(e[2], i) for i, e in enumerate(g["edges"]) if (e[0] in inside) != (e[1] in inside)]
            w, i = min(cand)
            ok(v in g["edges"][i][:2] and v not in inside, f"frame {n+1} adds the cheapest crossing vertex")
            inside.append(v)
            total += w
            tree.append(i)
        cross = sorted(e[2] for e in g["edges"] if (e[0] in inside) != (e[1] in inside))
        eq([int(x.split(":")[1]) for x in strips(f)[0]["items"]], cross, f"frame {n+1} crossing queue")
        eq((met(f, 1), met(f, 2)), (f"{len(tree)} of {len(g['nodes'])-1}", str(total)), f"frame {n+1} telemetry")
        eq(sorted(f.get("etree", [])), sorted(tree), f"frame {n+1} tree edges")
        if op(f).startswith("Pick"):
            eq(g["edges"][f["ecur"][0]][2], cross[0], "picks the minimum")
    eq((len(inside), total), (len(g["nodes"]), mst_brute(g)), "minimum spanning tree")


def v_kruskal(b):
    g = graph_common(b)
    order = sorted(range(len(g["edges"])), key=lambda i: g["edges"][i][2])
    tree, rej, total, k = [], [], 0, 0
    for n, f in enumerate(b["frames"]):
        if op(f).startswith(("Accept", "Reject")):
            i = order[k]
            k += 1
            u, v, w = g["edges"][i]
            eq(op(f).split()[1], f"{u}–{v}", f"frame {n+1} processes edges in sorted order")
            gr = connected_groups(g["nodes"], [g["edges"][j][:2] for j in tree])
            cycle = v in gr[u]
            eq(op(f).startswith("Reject"), cycle, f"frame {n+1} accept/reject decision")
            if cycle:
                rej.append(i)
            else:
                tree.append(i)
                total += w
        eq((sorted(f.get("etree", [])), met(f, 2)), (sorted(t for t in tree if t not in f.get("ecur", [])), str(total)), f"frame {n+1} tree and weight")
        ok(set(f.get("erej", [])) <= set(rej), "rejected edges")
        gr = connected_groups(g["nodes"], [g["edges"][j][:2] for j in tree])
        shown = sorted(sorted(x) for x in re.findall(r"\{([^}]*)\}", met(f, 1)))
        eq(shown, sorted(list(t) for t in {tuple(sorted(s)) for s in gr.values()}), f"frame {n+1} groups")
    ok(rej, "shows at least one cycle rejection")
    eq((len(tree), total), (len(g["nodes"]) - 1, mst_brute(g)), "minimum spanning tree")


def v_topo(b):
    g = graph_common(b)
    adj = adjacency(g)
    deg = {v: 0 for v in g["nodes"]}
    for e in g["edges"]:
        deg[e[1]] += 1
    q = deque(v for v in g["nodes"] if deg[v] == 0)
    out, L = [], {v: 0 for v in g["nodes"]}
    states = [(dict(deg), list(q), [], dict(L))]
    while q:
        u = q.popleft()
        out.append(u)
        states.append((dict(deg), list(q), out[:], dict(L)))
        for v, _, _ in adj[u]:
            deg[v] -= 1
            L[v] = max(L[v], L[u] + 1)
            if not deg[v]:
                q.append(v)
            states.append((dict(deg), list(q), out[:], dict(L)))
    states.append((dict(deg), [], out[:], dict(L)))
    eq(len(b["frames"]), len(states), "frame count")
    for n, (f, (dg, qq, o, ln)) in enumerate(zip(b["frames"], states)):
        eq({k: int(v) for k, v in table(strips(f)[0]).items()}, dg, f"frame {n+1} in-degrees")
        eq(strips(f)[1]["items"], qq, f"frame {n+1} queue")
        eq(met(f, 2), " ".join(o) or "none", f"frame {n+1} order")
        eq(f["sub"], {v: f"L={ln[v]}" for v in g["nodes"]}, f"frame {n+1} longest chain")
    pos = {v: i for i, v in enumerate(out)}
    ok(len(out) == len(g["nodes"]) and all(pos[e[0]] < pos[e[1]] for e in g["edges"]), "valid topological order")


def root_of(c, u):
    while c[u] != u:
        u = c[u]
    return u


def dsu_frame(f, comp, n):
    eq(strips(f)[0]["items"], comp, f"frame {n+1} Component array")
    eq(sorted(f["fig"]["graph"]["edges"]), sorted([i, p] for i, p in enumerate(comp) if p != i), f"frame {n+1} drawn arrows")
    eq(met(f, 2), " ".join(str(i) for i in range(len(comp)) if comp[i] == i), f"frame {n+1} roots")


def v_dsu(b):
    comp = list(range(b["algo"]["n"]))
    todo = deque(b["algo"]["unions"])
    for n, f in enumerate(b["frames"]):
        if op(f).startswith("Component["):
            u, v = todo.popleft()
            x, y = root_of(comp, u), root_of(comp, v)
            ok(x != y, "union joins two sets")
            comp[y] = x
            eq(op(f), f"Component[{y}] = {x}", "announced write")
        dsu_frame(f, comp, n)
    ok(not todo, "all unions shown")
    eq(b["frames"][-1]["act"][-1], root_of(comp, b["algo"]["find"]), "FindSet result")


def v_dsu_flat(b):
    comp = [0, 0, 0, 1, 4, 4]
    for n, f in enumerate(b["frames"]):
        if op(f) == "Path compression":
            comp[3] = root_of(comp, 3)
        if op(f).startswith("Component["):
            a, c = root_of(comp, 3), root_of(comp, 5)
            size = lambda r: sum(root_of(comp, i) == r for i in range(6))
            ok(size(c) < size(a), "smaller root goes under larger")
            comp[c] = a
        dsu_frame(f, comp, n)
    eq(comp, [0, 0, 0, 0, 0, 4], "final array")


# ------------------------------------------------------------------ greedy
def v_huffman(b):
    freq = b["algo"]["freq"]
    heap = [(w, i, k) for i, (k, w) in enumerate(freq.items())]
    heapq.heapify(heap)
    c = len(heap)
    states = [sorted(x[0] for x in heap)]
    total = 0
    merges = []
    while len(heap) > 1:
        x, y = heapq.heappop(heap), heapq.heappop(heap)
        merges.append((x[0], y[0]))
        heapq.heappush(heap, (x[0] + y[0], c, None))
        c += 1
        total += x[0] + y[0]
        states.append(sorted(v[0] for v in heap))
    weights = lambda f: [int(s.rsplit(":", 1)[1]) for s in strips(f)[0]["items"]]
    walk(states, b["frames"][:-1], weights, "priority queue")

    def weight(t):
        if "l" not in t:
            return freq[t["id"]]
        w = weight(t["l"]) + weight(t["r"])
        eq(int(t["v"]), w, "internal node weight")
        return w

    seen = []
    for n, f in enumerate(b["frames"][:-1]):
        roots = [weight(t) for t in f["fig"]["forest"]]
        eq(roots, weights(f), f"frame {n+1} forest matches queue")
        eq(met(f, 1), str(len(roots)), "tree count")
        if op(f).startswith("Pop"):
            ids = [t["id"] for t in f["fig"]["forest"][:2]]
            eq((f["act"], f["link"]), (ids, [ids]), f"frame {n+1} takes the two smallest")
            seen.append(tuple(roots[:2]))
    eq(seen, merges, "merge sequence")
    codes = table(strips(b["frames"][-1])[0])
    eq(sum(freq[k] * len(codes[k]) for k in freq), total, "optimal total bits")
    ok(all(not codes[y].startswith(codes[x]) for x in codes for y in codes if x != y), "prefix-free")

    def path(t, p):
        if "l" in t:
            path(t["l"], p + "0")
            path(t["r"], p + "1")
        else:
            eq(codes[t["id"]], p, "code follows the drawn edges")

    path(b["frames"][-1]["fig"]["forest"][0], "")


def best_count(acts):
    for k in range(len(acts), 0, -1):
        for s in itertools.combinations(sorted(acts, key=lambda a: a[1]), k):
            if all(x[2] <= y[1] for x, y in zip(s, s[1:])):
                return k
    return 0


def v_intervals(b):
    acts = b["algo"]["acts"]
    order = sorted(acts, key=lambda a: a[2])
    chosen, last, k = [], None, 0
    for n, f in enumerate(b["frames"]):
        if op(f).startswith(("Take", "Skip")):
            name, s, e = order[k]
            k += 1
            eq(op(f).split()[1], name, "scan order")
            take = last is None or s >= last
            eq(op(f).startswith("Take"), take, f"frame {n+1} decision")
            if take:
                chosen.append(name)
                last = e
        eq(met(f, 1), "none" if last is None else str(last), f"frame {n+1} last finish")
        eq(met(f, 2), f"{len(chosen)}: {' '.join(chosen)}" if chosen else "0", f"frame {n+1} chosen")
        eq(f["fig"]["timeline"].get("cursor"), last, "cursor position")
        eq([[x["name"], x["s"], x["e"]] for x in f["fig"]["timeline"]["items"]], order, "bars sorted by finish")
    eq((k, len(chosen)), (len(acts), best_count(acts)), "greedy count is optimal")


def v_rooms(b):
    ms = b["algo"]["meetings"]
    peak = max(sum(s <= t < e for _, s, e in ms) for _, t, _ in ms)
    for n, f in enumerate(b["frames"]):
        items = f["fig"]["timeline"]["items"]
        for x, y in itertools.combinations(items, 2):
            if x["row"] == y["row"]:
                ok(x["e"] <= y["s"] or y["e"] <= x["s"], f"frame {n+1} no clash in a room")
        eq(met(f, 2), str(len({x["row"] for x in items})), f"frame {n+1} rooms open")
        for room, t in strips(f)[0]["items"]:
            r = int(room.split()[1]) - 1
            eq(t, f"free at {max(x['e'] for x in items if x['row'] == r)}", "room free time")
        eq(sorted((x["name"], x["s"], x["e"]) for x in items),
           sorted(map(tuple, sorted(ms, key=lambda a: (a[1], a[2]))[: len(items)])), "meetings placed in start order")
    eq(met(b["frames"][-1], 2), str(peak), "rooms equal peak overlap")


def v_lateness(b):
    jobs = b["algo"]["jobs"]
    order = sorted(jobs, key=lambda j: j[2])
    t = worst = 0
    for n, f in enumerate(b["frames"]):
        if op(f).startswith("Run"):
            name, d, dl = order[n]
            bar = f["fig"]["timeline"]["items"][-1]
            eq((bar["name"], bar["s"], bar["e"]), (name, t, t + d), f"frame {n+1} bar")
            t += d
            worst = max(worst, t - dl)
        eq((met(f, 1), met(f, 2)), (str(t), str(worst)), f"frame {n+1} time and lateness")

    def late(p):
        c = w = 0
        for _, d, dl in p:
            c += d
            w = max(w, c - dl)
        return w

    eq(worst, min(map(late, itertools.permutations(jobs))), "EDF is optimal")


# ------------------------------------------------------------------ divide and conquer
inversions = lambda L: sum(L[i] > L[j] for i in range(len(L)) for j in range(i + 1, len(L)))


def v_inv_each(b):
    L = b["algo"]["L"]
    total = 0
    eq(len(b["frames"]), len(L), "one frame per element")
    for i, f in enumerate(b["frames"]):
        bad = [j for j in range(i + 1, len(L)) if L[j] < L[i]]
        total += len(bad)
        c = f["fig"]["cells"][0]
        eq((c["arr"], c["act"], c["bad"]), (L, [i], bad), f"frame {i+1} marks")
        eq((met(f, 1), met(f, 2)), (str(len(bad)), str(total)), "counts")
    eq(total, inversions(L), "total inversions")


def v_merge(b):
    A, B = b["algo"]["A"], b["algo"]["B"]
    i = j = inv = 0
    out = []
    states = [([], 0)]
    while i < len(A) and j < len(B):
        if A[i] <= B[j]:
            out.append(A[i])
            i += 1
        else:
            inv += len(A) - i
            out.append(B[j])
            j += 1
        states.append((out[:], inv))
    states.append((out + A[i:] + B[j:], inv))
    walk(states, b["frames"], lambda f: (strips(f)[0]["items"], int(met(f, 2))), "output|count")
    eq((states[-1][0], inv), (sorted(A + B), inversions(A + B)), "merge result")


def v_mergesort(b):
    L = b["algo"]["L"]
    a, inv, states = list(L), [0], [(list(L), 0)]
    bufs = []

    def go(lo, hi):
        if hi - lo < 2:
            return
        m = (lo + hi) // 2
        states.append((a[:], inv[0]))
        go(lo, m)
        go(m, hi)
        A, B = a[lo:m], a[m:hi]
        i = j = 0
        out = []
        while i < len(A) and j < len(B):
            if A[i] <= B[j]:
                out.append(A[i])
                i += 1
            else:
                inv[0] += len(A) - i
                out.append(B[j])
                j += 1
            states.append((a[:], inv[0]))
            bufs.append(out[:])
        a[lo:hi] = out + A[i:] + B[j:]
        states.append((a[:], inv[0]))

    go(0, len(a))
    states.append((a[:], inv[0]))
    eq(len(b["frames"]), len(states), "frame count")
    eq([(f["fig"]["cells"][0]["arr"], int(met(f, 2))) for f in b["frames"]], states, "array and count per frame")
    eq([strips(f)[0]["items"] for f in b["frames"] if strips(f)[0]["label"] == "Merge buffer"], bufs, "merge buffer")
    eq((a, inv[0]), (sorted(L), inversions(L)), "sorted with correct count")


def v_partition(b):
    L = b["algo"]["L"]
    a, p, i = list(L), L[0], 0
    states = [(list(a), 0)]
    for j in range(1, len(a)):
        if a[j] <= p:
            i += 1
            states.append((list(a), i))
            a[i], a[j] = a[j], a[i]
        states.append((list(a), i))
    states.append((list(a), i))
    a[0], a[i] = a[i], a[0]
    states.append((list(a), i))
    walk(states, b["frames"], lambda f: (f["fig"]["cells"][0]["arr"], int(met(f, 1))), "array|i")
    ok(all(x <= p for x in a[:i]) and a[i] == p and all(x > p for x in a[i + 1:]), "partitioned")
    for n, f in enumerate(b["frames"][:-1]):
        arr, ii = f["fig"]["cells"][0]["arr"], int(met(f, 1))
        ok(all(x <= p for x in arr[1:ii + 1]) or op(f).endswith(f"≤ {p}"), f"frame {n+1} small zone")
        tags = f["fig"]["cells"][0].get("tags", {})
        ok("i" in tags.get(str(ii), "").split(","), f"frame {n+1} i tag")
        eq(strips(f)[0]["items"], arr, "strip array")
        if "j=" in f["text"]:
            j = int(f["text"].split("`j=")[1].split("`")[0])
            ok("j" in tags.get(str(j), "").split(","), f"frame {n+1} j tag")
            eq(op(f), f"{arr[j]} {'≤' if arr[j] <= p else '>'} {p}", f"frame {n+1} comparison")


def v_mom(b):
    L = b["algo"]["L"]
    blocks = [sorted(L[i:i + 5]) for i in range(0, len(L), 5)]
    meds = [x[len(x) // 2] for x in blocks]
    for k in range(len(blocks)):
        f = b["frames"][k]
        eq([r["arr"] for r in f["fig"]["cells"]], blocks, "sorted blocks")
        eq(strips(f)[0]["items"], meds[:k + 1], "medians so far")
    last = b["frames"][-1]
    s = sorted(meds)
    eq((len(s) <= 5, met(last, 2), last["fig"]["cells"][0]["arr"]), (True, str(s[len(s) // 2]), s), "median of medians")


def v_closest(b):
    pts = [tuple(p) for p in b["algo"]["pts"]]
    eq(pts, sorted(pts), "points sorted by x")
    h = len(pts) // 2
    line = (pts[h - 1][0] + pts[h][0]) / 2
    d = lambda p: math.dist(pts[p[0]], pts[p[1]])
    left = min(itertools.combinations(range(h), 2), key=d)
    right = min(itertools.combinations(range(h, len(pts)), 2), key=d)
    delta = min(d(left), d(right))
    S = sorted((i for i in range(len(pts)) if abs(pts[i][0] - line) < delta), key=lambda i: (pts[i][1], pts[i][0]))
    best = delta
    expect = []
    for a, i in enumerate(S):
        for j in S[a + 1:]:
            if pts[j][1] - pts[i][1] >= best:
                break
            expect.append([i, j])
            best = min(best, d((i, j)))
    got = [f["link"][0] for f in b["frames"] if f.get("link")]
    eq(got, expect, "strip pairs checked")
    run = delta
    for n, f in enumerate(b["frames"]):
        sc = f["fig"]["scatter"]
        if "strip" in sc:
            ok(math.isclose(sc["strip"][0], line - delta) and math.isclose(sc["strip"][1], line + delta), "strip width")
            eq(strips(f)[0]["items"], [f"({pts[i][0]}, {pts[i][1]})" for i in S], "strip list")
            if f.get("link"):
                run = min(run, d(f["link"][0]))
            eq(met(f, 2), f"{run:.3f}", f"frame {n+1} best distance")
            ok(math.isclose(d(sc["pair"]), run), "best pair drawn")
    eq(met(b["frames"][-1], 2), f"{min(map(d, itertools.combinations(range(len(pts)), 2))):.3f}", "matches brute force")


# ------------------------------------------------------------------ run
def main():
    global where, checks
    seen, total_frames = {}, 0
    for tid in ("heaps", "trees", "graphs", "greedy", "divide-conquer"):
        for sec in TOPICS[tid]["sections"]:
            for b in sec["blocks"]:
                if b["t"] != "frames":
                    continue
                where = f"{tid}/{sec['id']} “{b['title']}”"
                ok("algo" in b, "stepper has no algorithm record, so it cannot be verified")
                for n, f in enumerate(b["frames"]):
                    ok(f.get("fig") and f.get("text"), f"frame {n+1} has a figure and narration")
                    ok(len(f.get("metrics", [])) == 3 and all(str(x) for m in f["metrics"] for x in m), f"frame {n+1} has 3 telemetry cells")
                    ok(strips(f), f"frame {n+1} has a synced strip")
                before = checks
                globals()["v_" + b["algo"]["name"]](b)
                seen[where] = (len(b["frames"]), checks - before)
                total_frames += len(b["frames"])
    for k, (n, c) in seen.items():
        print(f"PASS  {n:>3} frames  {c:>4} asserts  {k}")
    print(f"\n{len(seen)} visualizers, {total_frames} frames, {checks} assertions passed")


if __name__ == "__main__":
    try:
        main()
    except AssertionError as e:
        print("FAIL ", e)
        sys.exit(1)
