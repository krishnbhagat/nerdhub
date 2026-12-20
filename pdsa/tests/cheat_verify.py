#!/usr/bin/env python3
"""Recomputes every cheat sheet dry run (js/cheat-data.js) from its inputs and checks that the card says the same.
Usage: python3 tests/cheat_verify.py   (needs node on PATH or at /opt/homebrew/bin/node to read the data file)"""
import heapq, itertools, json, math, pathlib, re, shutil, subprocess, sys

ROOT = pathlib.Path(__file__).resolve().parent.parent
NODE = shutil.which("node") or "/opt/homebrew/bin/node"
JS = 'global.window={};require(process.argv[1]);process.stdout.write(JSON.stringify(window.CHEATDATA))'
DATA = json.loads(subprocess.check_output([NODE, "-e", JS, str(ROOT / "js" / "cheat-data.js")]))
CARDS = {c["id"]: c for t in DATA.values() for c in t["cards"]}
INF = float("inf")
checks, seen = 0, set()


def text(s):
    return re.sub(r"<[^>]+>", "", s).replace("−", "-")


def says(card, *parts, where="ans"):
    """The card's answer (or steps, or table) contains each computed string."""
    global checks
    ex = CARDS[card]["ex"]
    hay = {"ans": ex["ans"], "steps": " ".join(ex["steps"]), "table": json.dumps(CARDS[card].get("table", {}), ensure_ascii=False)}[where]
    seen.add(card)
    for p in parts:
        checks += 1
        if p not in text(hay):
            sys.exit(f"{card}: computed '{p}' is not in the card's {where}: {text(hay)}")


def dijkstra(V, E, s):
    d = {v: INF for v in V}
    d[s] = 0
    order, rows = [], []
    while len(order) < len(V):
        u = min((v for v in V if v not in order), key=lambda v: (d[v], v))
        order.append(u)
        for a, b, w in E:
            if a == u and b not in order:
                d[b] = min(d[b], d[u] + w)
        rows.append(dict(d))
    return order, d, rows


def bellman_ford(V, E, s):
    d = {v: INF for v in V}
    d[s] = 0
    rounds = []
    for _ in range(len(V)):
        for a, b, w in E:
            d[b] = min(d[b], d[a] + w)
        rounds.append(dict(d))
    return d, rounds


def msts(E):
    V = sorted({x for e in E for x in e[:2]})
    trees = []
    for T in itertools.combinations(E, len(V) - 1):
        p = {v: v for v in V}

        def find(x):
            return x if p[x] == x else find(p[x])

        for a, b, _ in T:
            if find(a) == find(b):
                break
            p[find(b)] = find(a)
        else:
            trees.append((sum(e[2] for e in T), T))
    best = min(w for w, _ in trees)
    return best, [t for w, t in trees if w == best]


def dist(d, keys):
    return ", ".join(f"{k} {d[k]}" for k in keys)


# Dijkstra
V, E = "ABCD", [("A", "B", 4), ("A", "C", 1), ("C", "B", 2), ("B", "D", 5), ("C", "D", 8)]
order, d, rows = dijkstra(V, E, "A")
says("g-dij", "Order " + ", ".join(order), "Distances " + dist(d, V))
table = [r[1:] for r in CARDS["g-dij"]["table"]["rows"]]
assert [[text(c) for c in r] for r in table] == [["∞" if row[v] == INF else str(row[v]) for v in V] for row in rows], "g-dij table"

# negative edge: Dijkstra against the truth
N = [("A", "B", 2), ("A", "C", 5), ("C", "B", -4), ("B", "D", 1)]
_, wrong, _ = dijkstra(V, N, "A")
true, _ = bellman_ford(V, N, "A")
says("g-dij-neg", "Dijkstra says " + dist(wrong, "BD"), "truth is " + dist(true, "BD"))
two, direct = (1, 1), (3,)
for label, f in (("Weights", lambda w: w), ("+2", lambda w: w + 2), ("x3", lambda w: w * 3)):
    a, b = sum(map(f, two)), sum(map(f, direct))
    says("g-dij-neg", str(a), str(b), where="table")

# Bellman-Ford, in the card's edge order
final, rounds = bellman_ford(V, [("B", "D", 2), ("C", "B", -3), ("A", "C", 5), ("A", "B", 4)], "A")
says("g-bf", dist(final, V), "No negative cycle")
assert rounds[2] == rounds[3], "g-bf: the check round must change nothing"
says("g-bf", f"C = {rounds[0]['C']}, B = {rounds[0]['B']}", f"D = {rounds[1]['D']}", f"= {rounds[1]['B']}", f"= {rounds[2]['D']}", where="steps")

# Floyd-Warshall
M = [[0, 4, 11], [INF, 0, 2], [3, INF, 0]]
for k in range(3):
    old = [r[:] for r in M]
    M = [[min(M[i][j], M[i][k] + M[k][j]) for j in range(3)] for i in range(3)]
    for i, j in itertools.product(range(3), repeat=2):
        if M[i][j] != old[i][j]:
            says("g-fw", f"k = {k + 1}: [{i + 1},{j + 1}]", f"= {M[i][j]}", where="steps")
says("g-fw", ", ".join(str(r) for r in M))

# BFS on split edges
split_edges = 5 + 1 + 1
says("g-choose", f"= {split_edges} edges", where="steps")
says("g-choose", f"Distance {min(5, 1 + 1)}")
assert 1 + 4 == 2 + 3

# Kruskal and Prim share one graph
G = [("A", "C", 1), ("B", "C", 2), ("D", "E", 3), ("A", "B", 4), ("B", "D", 5), ("C", "D", 8)]
w, trees = msts(G)
assert len(trees) == 1
says("g-kruskal", "+".join(str(e[2]) for e in sorted(trees[0], key=lambda e: e[2])) + f" = {w}")
inside, total = ["A"], 0
while len(inside) < 5:
    cost, nxt = min((c, b if a in inside else a) for a, b, c in G if (a in inside) != (b in inside))
    inside.append(nxt)
    total += cost
says("g-prim", "Order " + ", ".join(inside), f"Weight {total}")
assert total == w

# which three edges of K4 can be an MST
pairs = [("1", "2"), ("1", "3"), ("1", "4"), ("2", "3"), ("2", "4"), ("3", "4")]
possible = set()
for p in itertools.permutations(range(1, 7)):
    _, t = msts([(a, b, c) for (a, b), c in zip(pairs, p)])
    possible.add(tuple(sorted(e[2] for e in t[0])))
says("g-cut", *["{" + ", ".join("e" + "₀₁₂₃₄₅₆"[i] for i in s) + "}" for s in sorted(possible)])

# counting MSTs
T = [("A", "B", 1), ("B", "C", 3), ("C", "D", 3), ("D", "A", 3), ("A", "E", 5), ("C", "E", 5)]
w, trees = msts(T)
says("g-count", f"α = {len(trees)}, β = {w}", f"= {len(trees) + w}")


# unknown weight X
def tri(x):
    return msts([("A", "B", 2), ("B", "C", 3), ("A", "C", x)])


four = [x for x in range(1, 30) if tri(x)[0] == 4]
never = min(x for x in range(1, 30) if not any(e[:2] == ("A", "C") for t in tri(x)[1] for e in t))
assert four == [2] and len(tri(3)[1]) == 2
says("g-x", f"$X={four[0]}$", f"everywhere: {never}")
# largest possible MST weight of K5 with weights 1..10 (the card's exam trick)
K5 = list(itertools.combinations("abcde", 2))


def mst_weight(ws):
    p = {v: v for v in "abcde"}

    def find(x):
        return x if p[x] == x else find(p[x])

    total = 0
    for c, (a, b) in sorted(zip(ws, K5)):
        if find(a) != find(b):
            p[find(a)] = find(b)
            total += c
    return total


best = max(map(mst_weight, itertools.permutations(range(1, 11))))
assert f"total {best}." in CARDS["g-x"]["trick"], f"g-x trick: max is {best}"

# union-find
C = [0, 1, 2, 3, 4]


def find(x):
    return x if C[x] == x else find(C[x])


for u, v in ((0, 1), (2, 3), (3, 1)):
    x, y = find(u), find(v)
    if x != y:
        C[y] = x
says("g-dsu", f"Array {C}", f"FindSet(1) = {find(1)}")

# ---------- divide and conquer ----------
def T(n, a, b, f):
    return 1 if n <= 1 else a * T(n // b, a, b, f) + f(n)


assert all(T(n, 4, 2, lambda m: m) == 2 * n * n - n for n in (2, 4, 8, 16))
says("d-master", "$O(n^2)$")
# every row of the master table, from a, b, d
for rec, cmp, answer in CARDS["d-master"]["table"]["rows"]:
    m = re.match(r"\$(\d*)T\(n/(\d)\)\+O\((1|n|n\^2)\)\$", rec)
    a, b, d = int(m[1] or 1), int(m[2]), {"1": 0, "n": 1, "n^2": 2}[m[3]]
    sign = "<" if a < b ** d else "=" if a == b ** d else ">"
    assert cmp == f"${a}{sign}{b ** d}$", (rec, cmp)
    power = "" if d == 0 else "n" if d == 1 else f"n^{d}"
    if sign == "<":
        want = f"O({power})"
    elif sign == "=":
        want = "O(" + (power + "\\log n" if power else "\\log n") + ")"
    else:
        e = math.log(a, b)
        want = f"O(n^{round(e)})" if abs(e - round(e)) < 1e-9 else f"O(n^{{\\log_{b} {a}}})"
    assert answer == f"${want}$", (rec, answer, want)
    checks += 2

t = 1
for n in range(2, 5):
    t += n
    says("d-sub", f"T({n})=", f"={t}$", where="steps")
says("d-sub", f"T(4)={t}")
assert t == 4 * 5 // 2

assert all(T(n, 2, 2, lambda m: 1) == 2 * n - 1 for n in (2, 4, 8, 16))
says("d-write", "$T(n)=2T(n/2)+1$", "$O(n)$")


def inv(L, k=1):
    return sum(L[i] > k * L[j] for i in range(len(L)) for j in range(i + 1, len(L)))


L = [4, 1, 3, 2]
assert (inv(L[:2]), inv(L[2:])) == (1, 1)
says("d-inv", f"1 + 1 + {inv(L) - 2} = {inv(L)} inversions")
L = [8, 3, 5, 1]
says("d-invx", f"{inv(L, 2)} significant", f"plain inversions: {inv(L)}")
assert CARDS["d-invx"]["table"]["head"][1:] == ["4", "5", "6", "7", "17"]
assert CARDS["d-invx"]["table"]["rows"][0][1:] == [str(math.comb(n, 2)) for n in (4, 5, 6, 7, 17)]
assert max(inv(list(p)) for p in itertools.permutations(range(4))) == 6
assert {inv(list(p)) for p in itertools.permutations(range(5))} == set(range(11))

L, k = [5, 2, 8, 1, 9], 4
r = sum(x < L[0] for x in L)
assert r == 2 and r < k - 1
says("d-qs", f"index {r}", where="steps")
says("d-qs", f"k=4-{r}-1={k - r - 1}", where="steps")
says("d-qs", f"Returns {sorted(L)[k - 1]}")


def select(L, k, count):
    p, rest = L[0], L[1:]
    count[0] += len(rest)
    lo, hi = [x for x in rest if x < p], [x for x in rest if x > p]
    if len(lo) == k - 1:
        return p
    return select(lo, k, count) if len(lo) > k - 1 else select(hi, k - len(lo) - 1, count)


c = [0]
assert select([1, 2, 3, 4, 5], 5, c) == 5
says("d-fast", f"4+3+2+1 = {c[0]} comparisons")


def mom(L):
    if len(L) <= 5:
        return sorted(L)[len(L) // 2]
    return mom([sorted(L[i:i + 5])[len(L[i:i + 5]) // 2] for i in range(0, len(L), 5)])


L = [9, 2, 7, 4, 6, 15, 11, 13, 12, 14, 3, 8, 1, 10, 5]
says("d-mom", f"returns {mom(L)},", f"median is {sorted(L)[len(L) // 2]}")

pts = [(1, 1), (4, 5), (6, 5), (10, 1)]
left, right = math.dist(*pts[:2]), math.dist(*pts[2:])
best = min(math.dist(a, b) for a, b in itertools.combinations(pts, 2))
assert left == 5 and abs(right - math.sqrt(32)) < 1e-9
says("d-cp", f"distance {best:g}")

# ---------- trees ----------
def insert(t, k):
    if t is None:
        return [k, None, None]
    side = 1 if k < t[0] else 2
    t[side] = insert(t[side], k)
    return t


def height(t):
    return 0 if t is None else 1 + max(height(t[1]), height(t[2]))


def walk(t, order):
    if t is None:
        return []
    parts = {"L": lambda: walk(t[1], order), "R": lambda: walk(t[2], order), "N": lambda: [t[0]]}
    return [x for c in order for x in parts[c]()]


def build(keys):
    t = None
    for k in keys:
        t = insert(t, k)
    return t


says("t-count", f"most {math.ceil(9 / 2)};", f"between {math.ceil(math.log2(10))} and 9")
assert CARDS["t-count"]["table"]["rows"][0][1:] == [str(2 ** h - 1) for h in (3, 5, 8, 9)]


def first_bad(path):
    lo, hi = -INF, INF
    for i, x in enumerate(path):
        if not lo < x < hi:
            return x, lo, hi
        if i + 1 < len(path):
            lo, hi = (x, hi) if path[i + 1] > x else (lo, x)


x, lo, hi = first_bad([40, 80, 50, 70, 45])
says("t-path", f"{x} breaks")
says("t-path", f"({lo}, {hi})", where="steps")

t = build([40, 20, 60, 10, 30])
probe, node = 1, t
while node[0] != 30:
    node, probe = node[1 if 30 < node[0] else 2], probe + 1
says("t-bst", f"Height {height(t)}", f"takes {probe} comparisons")

t = build([4, 2, 5, 1, 3])
for order, label in (("NLR", "Pre-order"), ("LNR", "In-order"), ("LRN", "Post-order"), ("RLN", "Right, left, print")):
    says("t-trav", f"{label}: " + " ".join(map(str, walk(t, order))), where="steps")
says("t-trav", "in-order")

N = [0, 1]
for h in range(2, 11):
    N.append(N[-1] + N[-2] + 1)
assert CARDS["t-avln"]["table"]["rows"][0][1:] == list(map(str, N[1:]))
says("t-avln", f"height {max(h for h in range(11) if N[h] <= 25)}.")


def slopes(t, out):
    if t:
        out[t[0]] = abs(height(t[1]) - height(t[2]))
        slopes(t[1], out)
        slopes(t[2], out)
    return out


s = slopes(build([10, 5, 20, 25, 30]), {})
assert (s[30], s[5], s[25], s[20], s[10]) == (0, 0, 1, 2, 2)
says("t-slope", "20 and 10 are unbalanced")


def avl(t, k):
    t = [k, None, None] if t is None else t
    if k == t[0]:
        return t
    side = 1 if k < t[0] else 2
    t[side] = avl(t[side], k)
    def rot(z, s):
        c = z[s]
        z[s], c[3 - s] = c[3 - s], z
        return c
    if abs(height(t[1]) - height(t[2])) > 1:
        heavy = 1 if height(t[1]) > height(t[2]) else 2
        c = t[heavy]
        if height(c[3 - heavy]) > height(c[heavy]):
            t[heavy] = rot(c, 3 - heavy)
        t = rot(t, heavy)
    return t


t = build([30, 20, 40, 10, 25])
t = avl(t, 5)
assert walk(t, "NLR") == [20, 10, 5, 30, 25, 40]
says("t-rot", f"Root {t[0]}: left {t[1][0]} ({t[1][1][0]}), right {t[2][0]} ({t[2][1][0]}, {t[2][2][0]})")

# ---------- greedy ----------
heap = [(w, i, {c: 0}) for i, (c, w) in enumerate((("A", 40), ("B", 30), ("C", 20), ("D", 10)))]
heapq.heapify(heap)
merges, tick = [], 9
while len(heap) > 1:
    a, b = heapq.heappop(heap), heapq.heappop(heap)
    merges.append(a[0] + b[0])
    tick += 1
    heapq.heappush(heap, (a[0] + b[0], tick, {c: d + 1 for c, d in {**a[2], **b[2]}.items()}))
depth = heap[0][2]
says("gr-huff", " + ".join(map(str, merges)) + f" = {sum(merges)} bits")
says("gr-huff", ", ".join(f"{c} {depth[c]}" for c in "ABCD"), where="steps")

codes = {"A": "0", "B": "10", "C": "01", "D": "111"}
clash = [(a, b) for a in codes for b in codes if a != b and codes[b].startswith(codes[a])]
assert clash == [("A", "C")]
says("gr-prefix", "A is a prefix of C")
assert (4 - 3) * 100 / 4 == 25 and "25%" in CARDS["gr-prefix"]["trick"]

acts = [(1, 4), (3, 5), (0, 6), (4, 7), (8, 9)]


def compatible(S):
    S = sorted(S)
    return all(S[i][1] <= S[i + 1][0] for i in range(len(S) - 1))


best = max(r for r in range(6) for S in itertools.combinations(acts, r) if compatible(S))
says("gr-act", f"{best} activities")

rooms = [(1, 4), (2, 6), (4, 7), (5, 9), (8, 10)]
peak = max(sum(s <= t < e for s, e in rooms) for t in range(11))
says("gr-rooms", f"{peak} rooms")

jobs = {"A": (3, 4), "B": (2, 2), "C": (1, 6), "D": (4, 7)}


def lateness(order):
    t, out = 0, []
    for j in order:
        t += jobs[j][0]
        out.append((j, t, max(0, t - jobs[j][1])))
    return out


optimum = min(max(l for _, _, l in lateness(p)) for p in itertools.permutations(jobs))
says("gr-late", f"lateness {optimum}.")
edf = lateness(sorted(jobs, key=lambda j: jobs[j][1]))
assert [[r[0], r[3], text(r[4])] for r in CARDS["gr-late"]["table"]["rows"]] == [[j, str(t), str(l)] for j, t, l in edf]


def fewest(coins, x):
    return 0 if x == 0 else 1 + min(fewest(coins, x - c) for c in coins if c <= x)


assert fewest((1, 3, 4), 6) == 2
says("gr-idea", "fails")
says("gr-idea", "Greedy used 3 coins", "uses 2", where="steps")

dist_to = {1: 0}
for n in range(2, 22):
    dist_to[n] = 1 + min([dist_to[n - 1]] + ([dist_to[n // 2]] if n % 2 == 0 else []))
assert bin(21)[2:] == "10101"
says("gr-steps", f"{dist_to[21]} steps")

# ---------- heaps ----------
def is_min_heap(a):
    return all(a[(i - 1) // 2] <= a[i] for i in range(1, len(a)))


assert is_min_heap([2, 5, 3, 9, 7, 8])
says("h-array", "Valid", f"index {6 // 2}.")
assert "256" in CARDS["h-array"]["trick"] and 2 ** 8 == 256 and 2 * 35 + 2 == 72

h = [3, 5, 8, 9, 6]
heapq.heapify(h)
assert h == [3, 5, 8, 9, 6]
heapq.heappop(h)
says("h-ops", str(h), where="steps")
heapq.heappush(h, 4)
says("h-ops", str(h))


def max_insert(a, x):
    a.append(x)
    i = len(a) - 1
    while i and a[(i - 1) // 2] < a[i]:
        a[i], a[(i - 1) // 2] = a[(i - 1) // 2], a[i]
        i = (i - 1) // 2


m = []
for x in (3, 1, 5, 4):
    max_insert(m, x)
says("h-ins", str(m))

# every min-heap of 12 distinct items has its largest in a leaf, and each leaf can hold it
size = {}
for i in range(11, -1, -1):
    size[i] = 1 + sum(size.get(c, 0) for c in (2 * i + 1, 2 * i + 2))
leaves = [i for i in range(12) if size[i] == 1]
says("h-where", f"A[{leaves[0]}] to A[{leaves[-1]}]")
assert is_min_heap([1, 3, 2, 6, 5, 4, 7, 9])

q = [2, 4, 3, 8, 10, 15, 9, 12]
assert is_min_heap(q)
says("h-cost", f"Maximum {max(q[len(q) // 2:])},")
assert max(q) == max(q[len(q) // 2:])


def sift(a, i, n):
    while 2 * i + 1 < n:
        c = max((c for c in (2 * i + 1, 2 * i + 2) if c < n), key=lambda c: a[c])
        if a[c] <= a[i]:
            return
        a[i], a[c], i = a[c], a[i], c


a = [9, 5, 7, 1]
for end in range(3, 0, -1):
    a[0], a[end] = a[end], a[0]
    sift(a, 0, end)
says("h-sort", str(a))

missing = set(CARDS) - seen
if missing:
    sys.exit("cards with no check: " + ", ".join(sorted(missing)))
print(f"OK: {len(seen)} cards, {checks} answer strings recomputed")
