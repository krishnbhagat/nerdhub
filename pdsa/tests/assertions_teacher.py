#!/usr/bin/env python3
"""Offline gate for the Teacher mode One-Shot Boards in js/data/teacher.js.
Usage: python3 -I -B tests/assertions_teacher.py   (exit 1 on any failure; standard library and Node only)
Shape of every slide (short chained bullets, two-column contrast, exam strip, a longer explanation behind it), then each
recurrence, cost and graph rule the slides state is computed again here. `says` ties a computed fact to the slide text,
so an edited claim fails the gate."""
import heapq, itertools, json, math, os, random, re, shutil, subprocess, sys

ROOT = os.path.dirname(os.path.dirname(os.path.abspath(__file__)))
DUMP = r'''const fs=require("fs"),vm=require("vm"),c={PDSA:{topics:{}}};vm.createContext(c);
const run=f=>vm.runInContext(fs.readFileSync(f,"utf8"),c,{filename:f});run("js/data/manifest.js");
c.PDSA.manifest.topics.forEach(m=>run("js/data/topic-"+m.id+".js"));run("js/data/teacher.js");const o={};
c.PDSA.manifest.topics.forEach(m=>{o[m.id]={parts:c.PDSA.teacher[m.id].parts.length,board:c.PDSA.teacher[m.id].board,lessons:c.PDSA.topics[m.id].sections.map(s=>s.id)}});
console.log(JSON.stringify(o))'''
NODE = shutil.which("node") or "/opt/homebrew/bin/node"
DATA = json.loads(subprocess.check_output([NODE, "-e", DUMP], cwd=ROOT, text=True))
CHECKS = []
random.seed(7)


def check(fn):
    CHECKS.append(fn)
    return fn


def eq(got, want, what=""):
    if got != want:
        raise AssertionError("%s: got %r, want %r" % (what, got, want))


def true(cond, what):
    if not cond:
        raise AssertionError(what)


def slide(topic, title):
    for s in DATA[topic]["board"]:
        if s["t"] == title:
            return s
    raise AssertionError("no slide %r in %s" % (title, topic))


def says(topic, title, *claims):
    text = json.dumps(slide(topic, title), ensure_ascii=False).replace("\\\\", "\\")
    for c in claims:
        true(c in text, "slide %r no longer says %r" % (title, c))


def words(x):
    x = re.sub(r"\$[^$]*\$", " M ", x).replace("**", "").replace("`", "")
    return len([w for w in x.split() if re.search(r"\w|∞|→", w)])


# ---------------------------------------------------------------- shape
@check
def every_slide_has_the_board_shape():
    eq(sorted(DATA), ["divide-conquer", "graphs", "greedy", "heaps", "trees"], "topics")
    for tid, t in DATA.items():
        true(t["board"] and len(t["board"]) >= t["parts"], tid + ": board missing or shorter than its class")
        used = [s["part"] for s in t["board"] if "part" in s]
        eq(sorted(used), list(range(t["parts"])), tid + ": every longer explanation kept exactly once")
        for s in t["board"]:
            at = "%s / %s" % (tid, s["t"])
            true("part" in s or s.get("lesson") in t["lessons"], at + ": nothing behind Explain in detail")
            for k in ("t", "ask", "plain", "rule", "trap"):
                true(isinstance(s.get(k), str) and s[k].strip(), at + ": missing " + k)
            true(3 <= len(s["chain"]) <= 5, at + ": 3 to 5 chained bullets")
            for c in s["chain"]:
                true(words(c) <= 12, "%s: bullet over 12 words: %s" % (at, c))
            eq(len(s["vs"]["head"]), 2, at + ": two columns")
            true(2 <= len(s["vs"]["rows"]) <= 4 and all(len(r) == 3 for r in s["vs"]["rows"]), at + ": contrast rows")
            eq(len(s["cue"]), 2, at + ": exam cue")
            for text in [s["t"], s["ask"], s["plain"], s["rule"], s["trap"]] + s["chain"] + s["cue"] + sum(s["vs"]["rows"], []):
                eq(text.count("$") % 2, 0, at + ": unbalanced maths in " + text)
    for tid, title in [("divide-conquer", "Master theorem: three cases"), ("divide-conquer", "Median of Medians"),
                       ("graphs", "Prim or Kruskal?"), ("graphs", "Dijkstra or Bellman-Ford?"), ("heaps", "Shape, order, array")]:
        slide(tid, title)


# ---------------------------------------------------------------- divide and conquer
def solve(a, step, f, n):
    memo = {}

    def T(m):
        if m <= 1:
            return 1.0
        if m not in memo:
            memo[m] = a * T(step(m)) + f(m)
        return memo[m]
    return T(n)


def flat(a, b, f, g, lo=10, hi=22):
    """T(n)/g(n) must settle between two large powers of b."""
    x, y = (solve(a, lambda m: m // b, f, b ** k) / g(b ** k) for k in (lo, hi))
    true(0.4 < y / x < 1.8, "T(n)/g(n) drifts: %s -> %s" % (x, y))


@check
def recurrences():
    lg = math.log2
    flat(2, 2, lambda n: 1, lambda n: n)
    flat(1, 2, lambda n: 1, lambda n: lg(n), 40, 80)
    flat(4, 2, lambda n: n, lambda n: n ** 2)
    flat(2, 2, lambda n: n * n, lambda n: n ** 2)
    flat(2, 2, lambda n: n, lambda n: n * lg(n), 20, 30)
    flat(9, 3, lambda n: n * n, lambda n: n * n * lg(n), 20, 30)
    flat(3, 2, lambda n: n, lambda n: n ** lg(3), 20, 30)
    says("divide-conquer", "Cut, solve, join", "$2T(n/2)+O(1)$", "$O(n)$", "$O(\\log n)$")
    says("divide-conquer", "Master theorem: three cases", "$4T(n/2)+n$", "$2T(n/2)+n^2$", "$9T(n/3)+n^2$: $O(n^2\\log n)$",
         "$d=\\log_b a$: $O(n^d\\log n)$", "$d<\\log_b a$: $O(n^{\\log_b a})$")
    T = 1
    for n in range(2, 200):
        T += n
    true(0.45 < T / 199 ** 2 < 0.55, "T(n-1)+n is quadratic")
    T = 1
    for n in range(2, 30):
        T = 2 * T + 1
    eq(T, 2 ** 29 - 1, "2T(n-1)+1")
    says("divide-conquer", "Master theorem: three cases", "$T(n-1)+n$: that is $O(n^2)$", "$2T(n-1)+1$ is $O(2^n)$")


def inversions(L):
    if len(L) < 2:
        return L, 0
    a, x = inversions(L[:len(L) // 2])
    b, y = inversions(L[len(L) // 2:])
    out, i, j, n = [], 0, 0, x + y
    while i < len(a) and j < len(b):
        if b[j] < a[i]:
            n += len(a) - i
            out.append(b[j]); j += 1
        else:
            out.append(a[i]); i += 1
    return out + a[i:] + b[j:], n


@check
def counting_inversions():
    brute = lambda L: sum(x > y for x, y in itertools.combinations(L, 2))
    eq(brute([6, 2, 5, 1, 4]), 7)
    for _ in range(200):
        L = random.sample(range(100), random.randint(0, 12))
        eq(inversions(L)[1], brute(L), "merge count")
    for n in range(1, 8):
        eq(max(brute(p) for p in itertools.permutations(range(n))), n * (n - 1) // 2, "maximum")
    says("divide-conquer", "Counting inversions", "$[6,2,5,1,4]$", "n(n-1)/2", "$O(n\\log n)$")


def mom(L):
    if len(L) <= 5:
        return sorted(L)[len(L) // 2]
    return mom([sorted(L[i:i + 5])[len(L[i:i + 5]) // 2] for i in range(0, len(L), 5)])


@check
def selection():
    def cost(L, k):
        p, rest = L[0], L[1:]
        left, right = [x for x in rest if x < p], [x for x in rest if x > p]
        m = len(left) + 1
        if k == m:
            return len(rest)
        return len(rest) + (cost(left, k) if k < m else cost(right, k - m))
    for n in (50, 100, 200):
        eq(cost(list(range(n)), n), n * (n - 1) // 2, "first pivot on sorted input")
    says("divide-conquer", "Quick Select", "$(k-m)$", "$T(n)=T(n-1)+O(n)=O(n^2)$")
    not_median = False
    for _ in range(400):
        n = random.randint(20, 400)
        L = random.sample(range(10000), n)
        meds = sorted(sorted(L[i:i + 5])[len(L[i:i + 5]) // 2] for i in range(0, n, 5))
        p = meds[len(meds) // 2]          # the exact median of the block medians: what the 7n/10 bound is about
        side = max(sum(x < p for x in L), sum(x > p for x in L))
        true(side <= 7 * n / 10 + 6, "median of medians split: %d of %d" % (side, n))
        not_median |= mom(L) != sorted(L)[n // 2]   # the exam code, which repeats on the medians
    true(not_median, "the pivot is sometimes not the true median")
    # repeating the block step is not covered by that bound: one list where its pivot leaves a larger side
    broke = False
    for _ in range(4000):
        n = random.randint(100, 200)
        L = random.sample(range(10000), n)
        p = mom(L)
        if max(sum(x < p for x in L), sum(x > p for x in L)) > 7 * n / 10 + 6:
            broke = True
            break
    true(broke, "the repeated block step can miss the 7n/10 bound")
    true(0.2 + 0.7 < 1, "shrink factors")
    says("divide-conquer", "Median of Medians", "exact median of the block medians", "$T(n)\\le T(n/5)+T(7n/10)+O(n)=O(n)$", "$7n/10$")


@check
def closest_pair_and_karatsuba():
    dist = math.dist

    def cp(P):
        if len(P) <= 3:
            return min([dist(a, b) for a, b in itertools.combinations(P, 2)] or [math.inf])
        m = len(P) // 2
        x = P[m][0]
        d = min(cp(P[:m]), cp(P[m:]))
        strip = sorted((p for p in P if abs(p[0] - x) <= d), key=lambda p: p[1])
        return min([d] + [dist(a, b) for i, a in enumerate(strip) for b in strip[i + 1:i + 8]])
    for _ in range(150):
        P = sorted({(random.randint(0, 60), random.randint(0, 60)) for _ in range(random.randint(2, 40))})
        if len(P) > 1:
            eq(cp(P), min(dist(a, b) for a, b in itertools.combinations(P, 2)), "strip method")
    for _ in range(200):
        x1, x0, y1, y0 = (random.randint(0, 999) for _ in range(4))
        eq((x1 + x0) * (y1 + y0) - x1 * y1 - x0 * y0, x1 * y0 + x0 * y1, "middle term")
    eq(round(math.log2(3), 3), 1.585)
    says("divide-conquer", "Karatsuba multiplication", "$3T(n/2)+O(n)$", "1.585")
    says("divide-conquer", "Closest pair of points", "$d=\\min(d_L,d_R)$", "$O(n\\log n)$")


# ---------------------------------------------------------------- trees
def shapes(n, memo={0: [None]}):
    if n not in memo:
        memo[n] = [(l, r) for k in range(n) for l in shapes(k) for r in shapes(n - 1 - k)]
    return memo[n]


def height(t):
    return 0 if t is None else 1 + max(height(t[0]), height(t[1]))


def leaves(t):
    return 0 if t is None else 1 if t == (None, None) else leaves(t[0]) + leaves(t[1])


def strict(t):
    return t is None or ((t[0] is None) == (t[1] is None) and strict(t[0]) and strict(t[1]))


@check
def tree_bounds():
    for n in range(1, 11):
        S = shapes(n)
        eq(min(map(height, S)), math.ceil(math.log2(n + 1)), "smallest height")
        eq(max(map(height, S)), n, "chain")
        eq(max(map(leaves, S)), math.ceil(n / 2), "most leaves")
        for t in S:
            true(height(t) <= n <= 2 ** height(t) - 1, "h <= n <= 2^h-1")
            if strict(t):
                eq(n, 2 * leaves(t) - 1, "0 or 2 children")
    says("trees", "Counting nodes and height", "$h\\le n\\le 2^h-1$", "$n=2L-1$")


@check
def avl_bounds():
    S = [0, 1]
    for h in range(2, 9):
        S.append(1 + S[-1] + S[-2])
    eq(S, [0, 1, 2, 4, 7, 12, 20, 33, 54], "fewest nodes")

    def balanced(t):
        return t is None or (abs(height(t[0]) - height(t[1])) <= 1 and balanced(t[0]) and balanced(t[1]))
    for h in range(1, 5):
        eq(min(n for n in range(1, 13) if any(balanced(t) and height(t) == h for t in shapes(n))), S[h], "brute force h=%d" % h)
    says("trees", "AVL height and node bounds", "$S(h)=1+S(h-1)+S(h-2)$", "$0,1,2,4,7,12,20,33,54$")


class N:
    def __init__(s, k):
        s.k, s.l, s.r, s.h = k, None, None, 1


H = lambda t: t.h if t else 0


def fix_h(t):
    t.h = 1 + max(H(t.l), H(t.r))
    return t


def rot(t, side):
    other = "r" if side == "l" else "l"      # side: the child that rises
    c = getattr(t, side)
    setattr(t, side, getattr(c, other))
    setattr(c, other, fix_h(t))
    return fix_h(c)


def insert(t, k, log):
    if t is None:
        return N(k)
    side = "l" if k < t.k else "r"
    setattr(t, side, insert(getattr(t, side), k, log))
    fix_h(t)
    if abs(H(t.l) - H(t.r)) < 2:
        return t
    c = getattr(t, side)
    second = "l" if k < c.k else "r"
    log.append((side + second).upper())
    if second != side:
        setattr(t, side, rot(c, second))
    return rot(t, side)


@check
def avl_rotations():
    for order, case in [((30, 20, 10), "LL"), ((10, 20, 30), "RR"), ((30, 10, 20), "LR"), ((10, 30, 20), "RL")]:
        t, log = None, []
        for k in order:
            t = insert(t, k, log)
        eq((log, t.k, t.l.k, t.r.k), ([case], 20, 10, 30), "middle key on top")
    for _ in range(200):
        t = None
        for k in random.sample(range(500), 40):
            log = []
            t = insert(t, k, log)
            true(len(log) <= 1, "one fix per insertion is enough")
    says("trees", "AVL rotations", "LL → right · RR → left · LR → left then right · RL → right then left")


@check
def bst_and_traversals():
    class B(N):
        pass
    root = None

    def add(t, k):
        if t is None:
            return N(k)
        if k < t.k:
            t.l = add(t.l, k)
        else:
            t.r = add(t.r, k)
        return t
    for k in (40, 25, 60, 30, 50):
        root = add(root, k)

    def walk(t, order):
        if t is None:
            return []
        part = {"n": [t.k], "l": walk(t.l, order), "r": walk(t.r, order)}
        return sum((part[c] for c in order), [])
    eq(walk(root, "nlr"), [40, 25, 30, 60, 50], "pre-order")
    eq(walk(root, "lrn"), [30, 25, 50, 60, 40], "post-order")
    eq(walk(root, "lnr"), [25, 30, 40, 50, 60], "in-order")
    eq(walk(root, "rnl"), [60, 50, 40, 30, 25], "right, node, left")
    says("trees", "Three traversals", "40,25,30,60,50", "30,25,50,60,40")
    seen = {}
    for t in shapes(3):
        c = itertools.count()

        def label(s, pre):
            if s is None:
                return []
            me = [next(c)]
            a, b = label(s[0], pre), label(s[1], pre)
            return me + a + b
        pre = label(t, True)

        def post(s, it):
            if s is None:
                return []
            me = next(it)
            return post(s[0], it) + post(s[1], it) + [me]
        seen.setdefault((tuple(pre), tuple(post(t, iter(range(3))))), []).append(t)
    true(any(len(v) > 1 for v in seen.values()), "pre plus post does not fix one tree")


# ---------------------------------------------------------------- heaps
def up(a, x):
    a = a + [x]
    i = len(a) - 1
    while i and a[i] < a[(i - 1) // 2]:
        p = (i - 1) // 2
        a[i], a[p] = a[p], a[i]
        i = p
    return a


def down(a, i, n=None, better=min):
    n = len(a) if n is None else n
    moves = 0
    while True:
        kids = [k for k in (2 * i + 1, 2 * i + 2) if k < n]
        if not kids:
            return moves
        c = better(kids, key=lambda k: a[k])
        if better(a[i], a[c]) == a[i]:
            return moves
        a[i], a[c] = a[c], a[i]
        i = c
        moves += 1


def is_heap(a):
    return all(a[(i - 1) // 2] <= a[i] for i in range(1, len(a)))


@check
def heap_rules():
    eq(up([2, 6, 5, 9, 8], 3), [2, 6, 3, 9, 8, 5], "insert example")
    a = [5, 6, 3, 9, 8]
    down(a, 0)
    eq(a, [3, 6, 5, 9, 8], "delete-min example")
    says("heaps", "Insert: sift up", "$[2,6,3,9,8,5]$")
    says("heaps", "Delete the root: sift down", "$[3,6,5,9,8]$")
    for n in range(2, 60):
        true(all((2 * i + 1 >= n) == (i >= n // 2) for i in range(n)), "first leaf")
        for i in range(1, n):
            p = (i - 1) // 2
            true(i in (2 * p + 1, 2 * p + 2), "parent formula")
    eq((31 // 2, 31 - 1), (15, 30))
    says("heaps", "Where is everything?", "indices 15 to 30")
    higher_leaf = False
    for p in itertools.permutations(range(7)):
        a = list(p)
        if not is_heap(a):
            continue
        true(a.index(6) >= 3, "largest is a leaf")
        for k in range(1, 8):
            true(int(math.log2(a.index(k - 1) + 1)) <= k - 1, "k-th smallest depth")
        higher_leaf |= False
    for p in itertools.permutations(range(5)):
        if is_heap(list(p)) and list(p).index(4) < 3:
            higher_leaf = True
    true(higher_leaf, "the largest can sit above the last level")
    for h in range(1, 9):
        sizes = [n for n in range(1, 600) if n.bit_length() == h]
        eq((min(sizes), max(sizes)), (2 ** (h - 1), 2 ** h - 1), "items at height h")
    for n in (10, 100, 1000, 5000):
        a = list(range(n))
        total = sum(down(a, i, better=max) for i in range(n // 2 - 1, -1, -1))
        true(total <= n, "build-heap is linear")
    differs = False
    for p in itertools.permutations(range(6)):
        a = []
        for x in p:
            a = up(a, x)
        b = list(p)
        for i in range(len(b) // 2 - 1, -1, -1):
            down(b, i)
        differs |= a != b
    true(differs, "building at once can differ from one-by-one insertion")


@check
def heap_sort_is_not_stable():
    a = [(2, "a"), (2, "b"), (1, "c")]
    key = lambda x: x[0]

    def sink(i, n):
        while 2 * i + 1 < n:
            c = max((k for k in (2 * i + 1, 2 * i + 2) if k < n), key=lambda k: key(a[k]))
            if key(a[i]) >= key(a[c]):
                return
            a[i], a[c] = a[c], a[i]
            i = c
    for i in range(len(a) // 2 - 1, -1, -1):
        sink(i, len(a))
    for end in range(len(a) - 1, 0, -1):
        a[0], a[end] = a[end], a[0]
        sink(0, end)
    eq([x[1] for x in a], ["c", "b", "a"], "equal keys swap places")
    says("heaps", "Build-heap and heap sort", "not stable", "$O(n)$")


# ---------------------------------------------------------------- greedy
@check
def coins_and_steps():
    def best(coins, amount):
        d = [0] + [99] * amount
        for v in range(1, amount + 1):
            d[v] = 1 + min(d[v - c] for c in coins if c <= v)
        return d[amount]

    def greedy(coins, amount):
        n = 0
        for c in sorted(coins, reverse=True):
            q, amount = divmod(amount, c)
            n += q
        return n
    eq((greedy([1, 4, 5], 8), best([1, 4, 5], 8)), (4, 2))
    says("greedy", "When greed fails", "greedy: 4 coins", "best: 2 coins")

    def back(n):
        s = 0
        while n > 1:
            n = n // 2 if n % 2 == 0 else n - 1
            s += 1
        return s
    for n in range(1, 300):
        seen, front, d = {1}, [1], 0
        while n not in seen:
            front = [y for x in front for y in (x + 1, 2 * x) if y <= n and y not in seen]
            seen.update(front)
            d += 1
        eq(back(n), d, "working backwards is optimal for %d" % n)
    x, s = 1, 0
    while 2 * x <= 20:
        x, s = 2 * x, s + 1
    eq((back(20), s + 20 - x), (5, 8))
    says("greedy", "Step-counting puzzles", "5 steps", "8 steps")


def overlaps(a, b):
    return a[0] < b[1] and b[0] < a[1]


def pick(iv, key):
    out = []
    for x in sorted(iv, key=key):
        if not any(overlaps(x, y) for y in out):
            out.append(x)
    return len(out)


@check
def scheduling():
    wrong = {"start": lambda x: x[0], "length": lambda x: x[1] - x[0]}
    failed = set()
    for _ in range(1500):
        iv = []
        for _ in range(random.randint(1, 6)):
            s = random.randint(0, 12)
            iv.append((s, s + random.randint(1, 6)))
        most = max(r for r in range(len(iv) + 1) if any(all(not overlaps(a, b) for a, b in itertools.combinations(c, 2)) for c in itertools.combinations(iv, r)))
        eq(pick(iv, lambda x: x[1]), most, "earliest finish")
        for name, key in wrong.items():
            if pick(iv, key) < most:
                failed.add(name)
        clash = lambda x: sum(overlaps(x, y) for y in iv)
        if pick(iv, clash) < most:
            failed.add("clashes")
        ev = sorted([(s, 1) for s, f in iv] + [(f, -1) for s, f in iv])
        peak = max(itertools.accumulate(d for _, d in ev))
        rooms = []
        for s, f in sorted(iv):
            for i, end in enumerate(rooms):
                if end <= s:
                    rooms[i] = f
                    break
            else:
                rooms.append(f)
        eq(len(rooms), peak, "rooms equal the busiest moment")
    # fewest clashes needs a larger, standard counterexample
    iv = [(0, 3), (3, 6), (6, 9), (9, 12), (2, 4), (2, 4), (2, 4), (5, 7), (8, 10), (8, 10), (8, 10)]
    if pick(iv, lambda x: sum(overlaps(x, y) for y in iv)) < 4:
        failed.add("clashes")
    eq(failed, {"start", "length", "clashes"}, "each wrong rule has a counterexample")
    says("greedy", "Most meetings in one room", "earliest **finish**", "start, length, fewest clashes")
    says("greedy", "How many rooms?", "peak overlap")


def worst_late(order):
    t, w = 0, 0
    for d, due in order:
        t += d
        w = max(w, t - due)
    return w


@check
def lateness():
    short_fails = False
    for _ in range(600):
        T = [(random.randint(1, 6), random.randint(1, 14)) for _ in range(random.randint(1, 6))]
        best = min(worst_late(p) for p in itertools.permutations(T))
        eq(worst_late(sorted(T, key=lambda x: x[1])), best, "earliest deadline first")
        short_fails |= worst_late(sorted(T)) > best
    true(short_fails, "shortest first can fail")
    says("greedy", "Smallest worst lateness", "$L_i=\\max(0,F_i-D_i)$")


@check
def huffman():
    def build(w):
        h = [(x, i, {i: 0}) for i, x in enumerate(w)]
        heapq.heapify(h)
        n, merged, c = 0, 0, len(w)
        while len(h) > 1:
            a, b = heapq.heappop(h), heapq.heappop(h)
            depth = {k: v + 1 for k, v in list(a[2].items()) + list(b[2].items())}
            heapq.heappush(h, (a[0] + b[0], c, depth))
            c += 1
            n += 1
            merged += a[0] + b[0]
        return [h[0][2][i] for i in range(len(w))], merged, n
    w = [45, 25, 15, 10, 5]
    d, merged, n = build(w)
    eq((d, n), ([1, 2, 3, 4, 4], 4))
    eq(sum(a * b for a, b in zip(w, d)), merged, "total bits are the merge sums")
    for _ in range(300):
        w = [random.randint(1, 60) for _ in range(random.randint(2, 9))]
        d, merged, n = build(w)
        eq((sum(a * b for a, b in zip(w, d)), n), (merged, len(w) - 1))
        eq(sum(2 ** -x for x in d), 1, "every node has 0 or 2 children")
    says("greedy", "Huffman coding", "A: 1 bit", "D, E: 4 bits", "$n-1$")


# ---------------------------------------------------------------- graphs
INF = float("inf")


def rand_graph(n, p, lo, hi, directed=True):
    E = []
    for u in range(n):
        for v in range(n):
            if u != v and (directed or u < v) and random.random() < p:
                E.append((u, v, random.randint(lo, hi)))
    return E


def bellman(n, E, rounds, s=0):
    d = [INF] * n
    d[s] = 0
    for _ in range(rounds):
        new = d[:]
        for u, v, w in E:
            new[v] = min(new[v], d[u] + w)
        d = new
    return d


def dijkstra(n, E, s=0):
    d, done, order = [INF] * n, set(), []
    d[s] = 0
    while len(done) < n:
        u = min((x for x in range(n) if x not in done), key=lambda x: (d[x], x))
        done.add(u)
        order.append(u)
        for a, v, w in E:
            if a == u and v not in done:
                d[v] = min(d[v], d[u] + w)
    return d, order


def floyd(n, E, inside=False):
    d = [[0 if i == j else INF for j in range(n)] for i in range(n)]
    for u, v, w in E:
        d[u][v] = min(d[u][v], w)
    loop = ((k, i, j) for i in range(n) for j in range(n) for k in range(n)) if inside else itertools.product(range(n), repeat=3)
    for k, i, j in loop:
        d[i][j] = min(d[i][j], d[i][k] + d[k][j])
    return d


@check
def shortest_paths():
    for _ in range(400):
        n = random.randint(2, 7)
        E = rand_graph(n, 0.45, 1, 9)
        true_d = bellman(n, E, n - 1)
        d, order = dijkstra(n, E)
        eq(d, true_d, "Dijkstra on non-negative weights")
        got = [d[v] for v in order]
        eq(got, sorted(got), "lock order is distance order")
        eq(floyd(n, E)[0], true_d, "Floyd-Warshall")
        unit = [(u, v, 1) for u, v, _ in E]
        seen, q = {0: 0}, [0]
        for u in q:
            for a, v, _ in unit:
                if a == u and v not in seen:
                    seen[v] = seen[u] + 1
                    q.append(v)
        eq([seen.get(v, INF) for v in range(n)], bellman(n, unit, n - 1), "BFS with equal weights")
    # a negative edge breaks lock-once Dijkstra, Bellman-Ford still answers
    E = [(0, 1, 1), (0, 2, 2), (2, 1, -2), (1, 3, 1)]
    true(dijkstra(4, E)[0] != bellman(4, E, 3), "negative edge counterexample")
    cyc = [(0, 1, 1), (1, 2, -3), (2, 1, 1)]
    true(bellman(3, cyc, 3) != bellman(3, cyc, 2), "extra round exposes a negative cycle")
    true(any(floyd(3, cyc)[i][i] < 0 for i in range(3)), "negative diagonal")
    wrong = False
    for _ in range(400):
        E = rand_graph(5, 0.35, 1, 9)
        wrong |= floyd(5, E, inside=True) != floyd(5, E)
        for k in range(1, 5):
            d = bellman(5, E, k)
            walk = [INF] * 5

            def go(u, cost, left):
                walk[u] = min(walk[u], cost)
                if left:
                    for a, v, w in E:
                        if a == u:
                            go(v, cost + w, left - 1)
            go(0, 0, k)
            eq(d, walk, "k rounds cover paths of at most k edges")
    true(wrong, "k must be the outer loop")
    says("graphs", "Dijkstra or Bellman-Ford?", "$O((V+E)\\log V)$", "$O(VE)$")
    says("graphs", "Bellman-Ford and Floyd-Warshall", "$V-1$", "$O(V^3)$", "**outer** loop")


class DSU:
    def __init__(s, n):
        s.p, s.size = list(range(n)), [1] * n

    def find(s, x):
        while s.p[x] != x:
            x = s.p[x]
        return x

    def union(s, a, b):
        a, b = s.find(a), s.find(b)
        if a == b:
            return False
        if s.size[a] < s.size[b]:
            a, b = b, a
        s.p[b] = a
        s.size[a] += s.size[b]
        return True


def spanning_trees(n, E):
    for c in itertools.combinations(range(len(E)), n - 1):
        d = DSU(n)
        if all(d.union(E[i][0], E[i][1]) for i in c):
            yield c


def kruskal(n, E):
    d = DSU(n)
    return sum(w for u, v, w in sorted(E, key=lambda e: e[2]) if d.union(u, v))


def prim(n, E):
    inside, total = {0}, 0
    while len(inside) < n:
        w, v = min((w, b if a in inside else a) for a, b, w in E if (a in inside) != (b in inside))
        inside.add(v)
        total += w
    return total


@check
def spanning_tree_rules():
    done = 0
    while done < 250:
        n = random.randint(3, 6)
        E = rand_graph(n, 0.65, 1, 6, directed=False)
        trees = list(spanning_trees(n, E))
        if not trees:
            continue
        done += 1
        weight = lambda t: sum(E[i][2] for i in t)
        best = min(map(weight, trees))
        mst = [t for t in trees if weight(t) == best]
        eq((kruskal(n, E), prim(n, E)), (best, best), "Prim and Kruskal")
        if len({w for _, _, w in E}) == len(E):
            eq(len(mst), 1, "distinct weights")
        for mask in range(1, 2 ** (n - 1)):
            cross = [i for i, (u, v, _) in enumerate(E) if ((mask >> u) & 1) != ((mask >> v) & 1)]
            low = sorted(cross, key=lambda i: E[i][2])
            if low and (len(low) == 1 or E[low[0]][2] < E[low[1]][2]):
                true(all(low[0] in t for t in mst), "cut rule")
        for r in range(3, n + 1):
            for cyc in itertools.permutations(range(n), r):
                ids = []
                for a, b in zip(cyc, cyc[1:] + cyc[:1]):
                    hit = [i for i, e in enumerate(E) if {e[0], e[1]} == {a, b}]
                    if not hit:
                        break
                    ids.append(hit[0])
                else:
                    top = sorted(ids, key=lambda i: -E[i][2])
                    if E[top[0]][2] > E[top[1]][2]:
                        true(not any(top[0] in t for t in mst), "cycle rule")
    eq(len(list(spanning_trees(3, [(0, 1, 1), (1, 2, 1), (0, 2, 1)]))), 3, "equal triangle")
    E = [(0, 1, 1), (1, 2, 1), (0, 2, 1), (2, 3, 9)]
    true(all(3 in t for t in spanning_trees(4, E)), "heaviest edge used when it is the only link")
    E = [(0, 1, 2), (1, 2, 2), (0, 2, 3)]
    eq(kruskal(3, E), 4)
    true(2 + 2 > 3, "MST path 0-1-2 is longer than the direct edge")
    says("graphs", "Cut and cycle rules", "equal triangle → 3 MSTs", "in every MST", "in no MST")
    says("graphs", "Prim or Kruskal?", "$O((V+E)\\log V)$", "$O(E\\log E)$", "$V-1$")


@check
def union_find():
    p = [0, 0, 1, 3]
    x, path = 2, [2]
    while p[x] != x:
        x = p[x]
        path.append(x)
    eq(path, [2, 1, 0])
    says("graphs", "Union-find", "$[0,0,1,3]$", "$2\\to1\\to0$")
    for _ in range(100):
        n = random.randint(2, 200)
        d = DSU(n)
        for _ in range(3 * n):
            d.union(random.randrange(n), random.randrange(n))

        def depth(x):
            return 0 if d.p[x] == x else 1 + depth(d.p[x])
        true(max(map(depth, range(n))) <= math.log2(n), "union by size height")
    chain = list(range(1, 20)) + [19]
    true(sum(1 for i, v in enumerate(chain) if v != i) == 19, "careless linking can form a chain")


@check
def dags():
    for _ in range(300):
        n = random.randint(1, 6)
        E = [(u, v) for u in range(n) for v in range(n) if u != v and random.random() < 0.22]
        orders = [p for p in itertools.permutations(range(n)) if all(p.index(u) < p.index(v) for u, v in E)]
        left, removed = set(range(n)), []
        while True:
            free = [v for v in left if not any(b == v and a in left for a, b in E)]
            if not free:
                break
            left.remove(free[0])
            removed.append(free[0])
        color = {}

        def back(u):
            color[u] = 1
            for a, b in E:
                if a == u and (color.get(b) == 1 or (b not in color and back(b))):
                    return True
            color[u] = 2
            return False
        cyclic = any(v not in color and back(v) for v in range(n))
        eq((bool(orders), not left), (not cyclic, not cyclic), "order exists exactly for DAGs; DFS back edge")
    true(len([p for p in itertools.permutations(range(3)) if p.index(0) < p.index(2)]) > 1, "order need not be unique")
    says("graphs", "DAGs and topological order", "indegree 0", "$O(V+E)$")


def main():
    bad = 0
    for fn in CHECKS:
        try:
            fn()
            print("ok   " + fn.__name__)
        except Exception as e:
            bad += 1
            print("FAIL " + fn.__name__ + ": " + str(e))
    n = sum(len(t["board"]) for t in DATA.values())
    print("assertions_teacher: %d slides, %d checks, %d failed" % (n, len(CHECKS), bad))
    sys.exit(1 if bad else 0)


if __name__ == "__main__":
    main()
