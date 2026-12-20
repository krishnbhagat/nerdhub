// Reuse the same visible Python helpers wherever the input contract matches.
const nums = "def nums():\n    return list(map(int, input().split()))\n\n";
const graph = (weighted = false, directed = false, header = "n, m") =>
  nums +
  `${header} = nums()
adj = [[] for _ in range(n)]
for _ in range(m):
    u, v${weighted ? ", w" : ""} = nums()
    adj[u].append(${weighted ? "(v, w)" : "v"})
${directed ? "" : `    adj[v].append(${weighted ? "(u, w)" : "u"})\n`}`;
const dsu = `parent = list(range(n))
def find(x):
    while x != parent[x]:
        parent[x] = parent[parent[x]]
        x = parent[x]
    return x

def join(a, b):
    a, b = find(a), find(b)
    if a == b:
        return False
    parent[a] = b
    return True
`;
const tree =
  nums +
  `import sys
sys.setrecursionlimit(100000)
values = nums()
root = values[0]
children = {}
for x in values:
    u = root
    while u in children:
        side = int(x > u)
        if children[u][side] is None:
            children[u][side] = x
            break
        u = children[u][side]
    children[x] = [None, None]
`;
const heap = "from heapq import heappush, heappop, heapify\n";
const merge =
  heap +
  nums +
  `a = nums()
heapify(a)
cost = 0
while len(a) > 1:
    pair = heappop(a) + heappop(a)
    cost += pair
    heappush(a, pair)
`;
const lowLink =
  graph() +
  `import sys
sys.setrecursionlimit(100000)
seen = [-1] * n
low = [0] * n
timer = 0
bridges = []
cuts = set()

def visit(u, parent):
    global timer
    seen[u] = low[u] = timer
    timer += 1
    children = 0
    for v in adj[u]:
        if v == parent:
            continue
        if seen[v] != -1:
            low[u] = min(low[u], seen[v])
        else:
            children += 1
            visit(v, u)
            low[u] = min(low[u], low[v])
            if low[v] > seen[u]:
                bridges.append((min(u,v), max(u,v)))
            if parent != -1 and low[v] >= seen[u]:
                cuts.add(u)
    if parent == -1 and children > 1:
        cuts.add(u)

for u in range(n):
    if seen[u] == -1:
        visit(u, -1)
`;
const inf = "from math import inf\n";
const queue = "from collections import deque\n";
export const solutions = {
  "1-4": merge + "print(cost)",
  "1-5": `a, b = input(), input()
row = [0] * (len(b) + 1)
for x in a:
    prev, row = row, [0]
    for j, y in enumerate(b, 1):
        if x == y:
            row.append(1 + prev[j-1])
        else:
            row.append(max(prev[j], row[j-1]))
lcs = row[-1]
print(lcs, len(a) + len(b) - lcs)`,
  "1-6":
    heap +
    inf +
    graph(true) +
    `best = [[inf, inf] for _ in range(n)]
best[0][0] = 0
pq = [(0, 0)]
while pq:
    d, u = heappop(pq)
    if d > best[u][1]:
        continue
    for v, w in adj[u]:
        x = d + w
        first, second = best[v]
        if x < first:
            best[v] = [x, first]
        elif first < x < second:
            best[v][1] = x
        else:
            continue
        heappush(pq, (x, v))
print(-1 if best[-1][1] == inf else best[-1][1])`,
  "2-2":
    nums +
    `a = nums()
stack = []
spans = []
for i, price in enumerate(a):
    while stack and a[stack[-1]] <= price:
        stack.pop()
    previous = stack[-1] if stack else -1
    spans.append(i - previous)
    stack.append(i)
print(*spans)`,
  "2-3":
    queue +
    graph() +
    `colour = [-1] * n
total = 0
for start in range(n):
    if colour[start] != -1:
        continue
    colour[start] = 0
    count = [0, 0]
    q = deque([start])
    while q:
        u = q.popleft()
        count[colour[u]] += 1
        for v in adj[u]:
            if colour[v] == colour[u]:
                print('no')
                raise SystemExit
            if colour[v] == -1:
                colour[v] = 1 - colour[u]
                q.append(v)
    total += max(count)
print('yes', total)`,
  "2-4":
    nums +
    `events = []
for _ in range(int(input())):
    start, end = nums()
    events.extend([(start, 1), (end, -1)])
active = peak = 0
for time, change in sorted(events):
    active += change
    peak = max(peak, active)
print(peak)`,
  "2-5": `a, b = input(), input()
row = list(range(len(b) + 1))
for i, x in enumerate(a, 1):
    old, row = row, [i]
    for j, y in enumerate(b, 1):
        row.append(min(old[j] + 1, row[-1] + 1,
                       old[j-1] + (x != y)))
print(row[-1])`,
  "2-6": lowLink + `print(' '.join(f'{u}-{v}' for u,v in sorted(bridges)) or 'none')`,
  "3-1":
    nums +
    `a = nums()
x = int(input())
lo, hi = 0, len(a)-1
while lo <= hi:
    mid = (lo+hi)//2
    if a[mid] == x:
        print(mid)
        break
    if a[lo] <= a[mid]:
        keep_left = a[lo] <= x < a[mid]
    else:
        keep_left = not (a[mid] < x <= a[hi])
    if keep_left:
        hi = mid-1
    else:
        lo = mid+1
else:
    print(-1)`,
  "3-2": `stack = []
text = ''
count = 0
for ch in input():
    if ch.isdigit():
        count = 10 * count + int(ch)
    elif ch == '[':
        stack.append((text, count))
        text, count = '', 0
    elif ch == ']':
        prefix, repeat = stack.pop()
        text = prefix + repeat * text
    else:
        text += ch
print(text)`,
  "3-3":
    inf +
    nums +
    `n, m, k = nums()
flights = [nums() for _ in range(m)]
dist = [0] + [inf] * (n-1)
for _ in range(k):
    old = dist.copy()
    for u, v, price in flights:
        dist[v] = min(dist[v], old[u] + price)
print(-1 if dist[-1] == inf else dist[-1])`,
  "3-4":
    nums +
    `n, k = nums()
points = [nums() for _ in range(n)]
points.sort(key=lambda p: (p[0]**2 + p[1]**2, p[0], p[1]))
for point in points[:k]:
    print(*point)`,
  "3-5":
    nums +
    `a = nums()
jumps = end = far = 0
for i in range(len(a)-1):
    far = max(far, i + a[i])
    if i == end:
        if far == end:
            jumps = -1
            break
        end = far
        jumps += 1
print(jumps)`,
  "3-6":
    queue +
    `begin, end = input().split()
unused = set(input().split())
letters = set(''.join(unused))
unused.discard(begin)
q = deque([(begin, 1)])
while q:
    word, length = q.popleft()
    if word == end:
        print(length)
        break
    for i in range(len(word)):
        for ch in letters:
            candidate = word[:i] + ch + word[i+1:]
            if candidate in unused:
                unused.remove(candidate)
                q.append((candidate, length+1))
else:
    print(0)`,
  "4-2":
    nums +
    `stack = []
for x in nums():
    while stack and stack[-1] > 0 > x:
        if stack[-1] < -x:
            stack.pop()
            continue
        if stack[-1] == -x:
            stack.pop()
        break
    else:
        stack.append(x)
print(*stack) if stack else print('empty')`,
  "4-3":
    tree +
    `p, q = sorted(nums())
u = root
while not p <= u <= q:
    u = children[u][int(p > u)]
print(u)`,
  "4-4": `from collections import Counter
tasks = input().split()
k = int(input())
counts = list(Counter(tasks).values())
f = max(counts)
length = (f-1) * (k+1) + counts.count(f)
print(max(length, len(tasks)))`,
  "4-5":
    nums +
    `a = nums()
total = sum(a)
possible = {0}
for x in a:
    possible |= {s+x for s in possible if s+x <= total//2}
gap = total - 2 * max(possible)
print('yes' if gap == 0 else 'no', gap)`,
  "4-6":
    heap +
    inf +
    graph(true) +
    `best = [-1] * n
best[0] = inf
pq = [(-inf, 0)]
while pq:
    neg, u = heappop(pq)
    if -neg < best[u]:
        continue
    for v, w in adj[u]:
        score = min(-neg, w)
        if score > best[v]:
            best[v] = score
            heappush(pq, (-score, v))
print(best[-1])`,
  "5-1":
    nums +
    `seen = set(nums())
x = 1
while x in seen:
    x += 1
print(x)`,
  "5-2": `digits = input()
k = int(input())
stack = []
for d in digits:
    while k and stack and stack[-1] > d:
        stack.pop()
        k -= 1
    stack.append(d)
if k:
    del stack[-k:]
print(''.join(stack).lstrip('0') or '0')`,
  "5-3":
    queue +
    nums +
    `r, c = nums()
grid = [list(input()) for _ in range(r)]
q = deque()
fresh = minutes = 0
for i in range(r):
    for j in range(c):
        if grid[i][j] == '2':
            q.append((i,j,0))
        elif grid[i][j] == '1':
            fresh += 1
while q:
    i,j,minutes = q.popleft()
    for x,y in [(i-1,j),(i+1,j),(i,j-1),(i,j+1)]:
        if 0 <= x < r and 0 <= y < c and grid[x][y] == '1':
            grid[x][y] = '2'
            fresh -= 1
            q.append((x,y,minutes+1))
print(-1 if fresh else minutes)`,
  "5-4":
    inf +
    nums +
    `r, c = nums()
dp = [inf] * (c+1)
dp[1] = 0
for _ in range(r):
    for j, value in enumerate(nums(), 1):
        dp[j] = value + min(dp[j], dp[j-1])
print(dp[-1])`,
  "5-5":
    nums +
    `a = nums() + [0]
stack = [-1]
best = 0
for i, h in enumerate(a):
    while stack[-1] != -1 and a[stack[-1]] > h:
        height = a[stack.pop()]
        width = i - stack[-1] - 1
        best = max(best, height * width)
    stack.append(i)
print(best)`,
  "5-6": lowLink + "print(*sorted(cuts)) if cuts else print('none')",
  "6-1":
    nums +
    `intervals = sorted(nums() for _ in range(int(input())))
merged = []
for start, end in intervals:
    if merged and start <= merged[-1][1]:
        merged[-1][1] = max(merged[-1][1], end)
    else:
        merged.append([start, end])
for pair in merged:
    print(*pair)`,
  "6-3":
    heap +
    graph(false, true) +
    `degree = [0] * n
for row in adj:
    for v in row:
        degree[v] += 1
ready = [u for u in range(n) if degree[u] == 0]
order = []
while ready:
    u = heappop(ready)
    order.append(u)
    for v in adj[u]:
        degree[v] -= 1
        if degree[v] == 0:
            heappush(ready, v)
print(*order) if len(order) == n else print('cycle')`,
  "6-4": `from collections import Counter
freq = Counter(input().split())
k = int(input())
words = sorted(freq, key=lambda x: (-freq[x], x))
print(*words[:k])`,
  "6-6":
    queue +
    graph(true, true) +
    `degree = [0] * n
for row in adj:
    for v, w in row:
        degree[v] += 1
q = deque(u for u in range(n) if degree[u] == 0)
best = [0] * n
while q:
    u = q.popleft()
    for v, w in adj[u]:
        best[v] = max(best[v], best[u] + w)
        degree[v] -= 1
        if degree[v] == 0:
            q.append(v)
print(max(best))`,
  "7-1":
    nums +
    `a = nums()
low = i = 0
high = len(a)-1
while i <= high:
    if a[i] == 0:
        a[low], a[i] = a[i], a[low]
        low += 1
        i += 1
    elif a[i] == 2:
        a[high], a[i] = a[i], a[high]
        high -= 1
    else:
        i += 1
print(*a)`,
  "7-2": `matching = {')':'(', ']':'[', '}':'{'}
stack = []
deleted = 0
for ch in input():
    if ch not in matching:
        stack.append(ch)
    elif stack and stack[-1] == matching[ch]:
        stack.pop()
    else:
        deleted += 1
print(deleted + len(stack))`,
  "7-3":
    inf +
    nums +
    `n = int(input())
points = [nums() for _ in range(n)]
cost = [0] + [inf] * (n-1)
unused = set(range(n))
total = 0
while unused:
    u = min(unused, key=lambda i: cost[i])
    unused.remove(u)
    total += cost[u]
    x,y = points[u]
    for v in unused:
        a,b = points[v]
        cost[v] = min(cost[v], abs(a-x) + abs(b-y))
print(total)`,
  "7-4": merge + "print(cost or a[0])",
  "7-6":
    heap +
    inf +
    graph(true) +
    `d = [0] + [inf] * (n-1)
ways = [1] + [0] * (n-1)
pq = [(0,0)]
while pq:
    cost, u = heappop(pq)
    if cost != d[u]:
        continue
    for v,w in adj[u]:
        x = cost+w
        if x < d[v]:
            d[v], ways[v] = x, ways[u]
            heappush(pq,(x,v))
        elif x == d[v]:
            ways[v] = (ways[v]+ways[u]) % 1000000007
print(-1 if d[-1] == inf else d[-1], ways[-1])`,
  "8-1":
    nums +
    `values = nums()
balance = 0
candidate = None
for x in values:
    if balance == 0:
        candidate = x
    balance += 1 if x == candidate else -1
print(candidate if values.count(candidate) > len(values)//2 else 'none')`,
  "8-2":
    nums +
    `class Node:
    def __init__(self, value):
        self.value = value
        self.next = None

head = tail = Node(None)
for x in nums():
    tail.next = Node(x)
    tail = tail.next
k = int(input())
before = head
while k > 0:
    last = before
    for _ in range(k):
        last = last.next
        if last is None:
            break
    if last is None:
        break
    old = current = before.next
    previous = last.next
    for _ in range(k):
        following = current.next
        current.next = previous
        previous = current
        current = following
    before.next = previous
    before = old
result = []
node = head.next
while node:
    result.append(node.value)
    node = node.next
print(*result)`,
  "8-3":
    tree +
    `level = [root]
reverse = False
while level:
    print(*(level[::-1] if reverse else level))
    level = [v for u in level for v in children[u] if v is not None]
    reverse = not reverse`,
  "8-4":
    nums +
    `gas, cost = nums(), nums()
start = balance = total = 0
for i in range(len(gas)):
    gain = gas[i] - cost[i]
    total += gain
    balance += gain
    if balance < 0:
        start = i+1
        balance = 0
print(start if total >= 0 else -1)`,
  "8-5":
    nums +
    `n, W, K = nums()
dp = [[0]*(W+1) for _ in range(K+1)]
for _ in range(n):
    weight, value = nums()
    for k in range(K, 0, -1):
        for w in range(W, weight-1, -1):
            dp[k][w] = max(dp[k][w], dp[k-1][w-weight] + value)
print(dp[K][W])`,
  "8-6":
    nums +
    "n, m = nums()\n" +
    dsu +
    `first = None
groups = n
for _ in range(m):
    a,b = nums()
    if join(a,b):
        groups -= 1
    elif first is None:
        first = (a,b)
print(*first) if first else print('none')
print(groups)`,
  "9-2": `total = term = number = 0
op = '+'
for ch in input() + '+':
    if ch.isdigit():
        number = number*10 + int(ch)
        continue
    if op in '+-':
        total += term
        term = number if op == '+' else -number
    elif op == '*':
        term *= number
    else:
        sign = -1 if term < 0 else 1
        term = sign * (abs(term)//number)
    op, number = ch, 0
print(total + term)`,
  "9-3": `last = {}
left = best = 0
for right, ch in enumerate(input()):
    left = max(left, last.get(ch,-1)+1)
    best = max(best, right-left+1)
    last[ch] = right
print(best)`,
  "9-4":
    tree +
    `diameter = 0
def height(u):
    global diameter
    if u is None:
        return 0
    left, right = map(height, children[u])
    diameter = max(diameter, left+right)
    return 1 + max(left,right)
print(height(root), diameter)`,
  "9-5": `s = input()
n = len(s)
dp = [[0]*n for _ in range(n)]
for i in range(n-1,-1,-1):
    dp[i][i] = 1
    for j in range(i+1,n):
        if s[i] == s[j]:
            dp[i][j] = 2 + dp[i+1][j-1]
        else:
            dp[i][j] = max(dp[i+1][j],dp[i][j-1])
print(dp[0][-1] if n else 0)`,
  "9-6":
    inf +
    nums +
    `n, m = nums()
d = [[inf]*n for _ in range(n)]
for i in range(n):
    d[i][i] = 0
for _ in range(m):
    u,v,w = nums()
    d[u][v] = min(w, d[u][v])
for k in range(n):
    for i in range(n):
        for j in range(n):
            d[i][j] = min(d[i][j], d[i][k]+d[k][j])
print(max(x for row in d for x in row if x < inf))`,
  "10-1":
    inf +
    nums +
    `a, b = nums(), nums()
k = int(input())
lo, hi = max(0,k-len(b)), min(k,len(a))
while lo <= hi:
    i = (lo+hi)//2
    j = k-i
    x = a[i-1] if i else -inf
    y = b[j-1] if j else -inf
    if j < len(b) and x > b[j]:
        hi = i-1
    elif i < len(a) and y > a[i]:
        lo = i+1
    else:
        print(max(x,y))
        break`,
  "10-2": `incoming, outgoing, results = [], [], []
for command in input().split(','):
    parts = command.split()
    if parts[0] == 'push':
        incoming.append(parts[1])
    else:
        if not outgoing:
            while incoming:
                outgoing.append(incoming.pop())
        results.append(outgoing.pop() if outgoing else 'empty')
print(*results)`,
  "10-3":
    heap +
    inf +
    graph(true, true, "n, m, k") +
    `d = [inf] * n
d[k] = 0
pq = [(0,k)]
while pq:
    time, u = heappop(pq)
    if time != d[u]:
        continue
    for v,w in adj[u]:
        if time+w < d[v]:
            d[v] = time+w
            heappush(pq, (d[v],v))
print(-1 if inf in d else max(d))`,
  "10-4":
    heap +
    `from collections import Counter
counts = Counter(input())
pq = [(-count,ch) for ch,count in counts.items()]
heapify(pq)
held = (0,'')
result = []
while pq:
    count,ch = heappop(pq)
    result.append(ch)
    if held[0] < 0:
        heappush(pq, held)
    held = (count+1,ch)
print('impossible' if held[0] < 0 else ''.join(result))`,
  "10-5":
    nums +
    `price = nums()
n = int(input())
dp = [0]
cut = [0]
for i in range(1,n+1):
    sizes = range(1,min(i,len(price))+1)
    j = max(sizes, key=lambda x: price[x-1] + dp[i-x])
    cut.append(j)
    dp.append(price[j-1]+dp[i-j])
print(dp[n])
pieces = []
while n:
    pieces.append(cut[n])
    n -= cut[n]
print(*sorted(pieces))`,
  "10-6":
    nums +
    "n, m = nums()\n" +
    dsu +
    `edges = [nums() for _ in range(m)]
weights = []
for u,v,w in sorted(edges, key=lambda e: e[2]):
    if join(u,v):
        weights.append(w)
if len(weights) == n-1:
    print(sum(weights), max(weights,default=0))
else:
    print(-1)`,
  "11-1":
    nums +
    `from collections import Counter
counts = Counter(nums())
k = int(input())
if k == 0:
    print(sum(n >= 2 for n in counts.values()))
else:
    print(sum(x+k in counts for x in counts))`,
  "11-2": `stack = []
for part in input().split('/'):
    if part == '..':
        if stack:
            stack.pop()
    elif part not in ('', '.'):
        stack.append(part)
print('/' + '/'.join(stack))`,
  "11-3":
    tree +
    `from collections import Counter
target = int(input())
freq = Counter({0:1})
def count(u, prefix):
    if u is None:
        return 0
    prefix += u
    result = freq[prefix-target]
    freq[prefix] += 1
    for child in children[u]:
        result += count(child,prefix)
    freq[prefix] -= 1
    return result
print(count(root,0))`,
  "11-4":
    nums +
    `a = nums()
i, j = 0, len(a)-1
left = right = total = 0
while i < j:
    if a[i] <= a[j]:
        left = max(left,a[i])
        total += left-a[i]
        i += 1
    else:
        right = max(right,a[j])
        total += right-a[j]
        j -= 1
print(total)`,
  "11-5":
    heap +
    inf +
    nums +
    `def cheapest(n, edges):
    adj = [[] for _ in range(n)]
    for u,v,w in edges:
        adj[u].append((v,w))
        adj[v].append((u,w))
    d = [[inf,inf] for _ in range(n)]
    d[0][0] = 0
    pq = [(0,0,0)]
    while pq:
        cost,u,used = heappop(pq)
        if cost > d[u][used]:
            continue
        if u == n-1:
            return cost
        for v,w in adj[u]:
            if cost+w < d[v][used]:
                d[v][used] = cost+w
                heappush(pq,(cost+w,v,used))
            if not used and cost < d[v][1]:
                d[v][1] = cost
                heappush(pq,(cost,v,1))
    return -1

n,m = nums()
print(cheapest(n,[nums() for _ in range(m)]))`,
  "11-6":
    nums +
    `def connect_cost(n, built, offers):
${dsu
  .trimEnd()
  .split("\n")
  .map((s) => "    " + s)
  .join("\n")}
    for a,b in built:
        join(a,b)
    total = 0
    for a,b,cost in sorted(offers, key=lambda e:e[2]):
        if join(a,b):
            total += cost
    return total if len({find(i) for i in range(n)}) == 1 else -1

n,b,k = nums()
print(connect_cost(n,[nums() for _ in range(b)],[nums() for _ in range(k)]))`,
  "12-1":
    nums +
    `from collections import Counter
a = nums()
freq = Counter(a)
print(*sorted(a,key=lambda x:(-freq[x],x)))`,
  "12-2":
    nums +
    `a = nums()
wait = [0]*len(a)
stack = []
for i,t in enumerate(a):
    while stack and a[stack[-1]] < t:
        j = stack.pop()
        wait[j] = i-j
    stack.append(i)
print(*wait)`,
  "12-4":
    inf +
    nums +
    `events = [nums() for _ in range(int(input()))]
end = -inf
count = 0
for a,b in sorted(events,key=lambda pair:pair[1]):
    if a >= end:
        count += 1
        end = b
print(count)`,
  "12-5":
    heap +
    nums +
    `def medians(values):
    low, high, result = [], [], []
    for x in values:
        heappush(low, -x)
        heappush(high, -heappop(low))
        if len(high) > len(low):
            heappush(low,-heappop(high))
        result.append(-low[0])
    return result

n = int(input())
print(*medians(nums()))`,
  "12-6":
    nums +
    `def plan(n,pairs):
    adj = [[] for _ in range(n)]
    degree = [0]*n
    for a,b in pairs:
        adj[a].append(b)
        degree[b] += 1
    ready = [u for u in range(n) if degree[u] == 0]
    terms = []
    while ready:
        terms.append(sorted(ready))
        ready = []
        for u in terms[-1]:
            for v in adj[u]:
                degree[v] -= 1
                if degree[v] == 0:
                    ready.append(v)
    return [] if any(degree) else terms

n,m = nums()
terms = plan(n,[nums() for _ in range(m)])
if terms:
    print(len(terms))
    for term in terms:
        print(*term)
else:
    print('impossible')`,
  "13-1":
    nums +
    `a = nums()
lo, hi = 0, len(a)-1
while lo < hi:
    mid = (lo+hi)//2
    if a[mid] < a[mid+1]:
        lo = mid+1
    else:
        hi = mid
print(lo)`,
  "13-3":
    queue +
    nums +
    `n, r, c, a, b = nums()
q = deque([(r,c,0)])
seen = {(r,c)}
while q:
    x,y,d = q.popleft()
    if (x,y) == (a,b):
        print(d)
        break
    for dx in (-2,-1,1,2):
        step = 3-abs(dx)
        for dy in (-step,step):
            i,j = x+dx,y+dy
            if 0 <= i < n and 0 <= j < n and (i,j) not in seen:
                seen.add((i,j))
                q.append((i,j,d+1))
else:
    print(-1)`,
  "13-4":
    nums +
    `a = nums()
def linear(houses):
    older = best = 0
    for x in houses:
        older, best = best, max(best,older+x)
    return best
print(a[0] if len(a)==1 else max(linear(a[1:]),linear(a[:-1])))`,
  "13-5":
    nums +
    `from bisect import bisect_right
def best_pay(jobs):
    jobs.sort(key=lambda job:job[1])
    ends = []
    dp = [0]
    for start,end,pay in jobs:
        count = bisect_right(ends,start)
        dp.append(max(dp[-1],dp[count]+pay))
        ends.append(end)
    return dp[-1]

print(best_pay([nums() for _ in range(int(input()))]))`,
  "13-6":
    queue +
    nums +
    `def steps(grid):
    r,c = len(grid),len(grid[0])
    q = deque([(0,0,0,0)])
    seen = {(0,0,0)}
    while q:
        i,j,spent,d = q.popleft()
        if (i,j) == (r-1,c-1):
            return d
        for x,y in [(i-1,j),(i+1,j),(i,j-1),(i,j+1)]:
            if 0 <= x < r and 0 <= y < c:
                used = spent + (grid[x][y]=='#')
                if used <= 1 and (x,y,used) not in seen:
                    seen.add((x,y,used))
                    q.append((x,y,used,d+1))
    return -1

r,c = nums()
print(steps([input() for _ in range(r)]))`,
  "14-1":
    nums +
    `a = nums()
n = len(a)
if n < 2 or max(a)==min(a):
    print(0)
else:
    lo,hi = min(a),max(a)
    width = (hi-lo+n-2)//(n-1)
    buckets = [[] for _ in range(n)]
    for x in a:
        buckets[(x-lo)//width].append(x)
    best,prev = 0,lo
    for bucket in buckets:
        if bucket:
            best = max(best,min(bucket)-prev)
            prev = max(bucket)
    print(best)`,
  "14-2": `stack, output = [], []
for command in input().split(','):
    parts = command.split()
    if parts[0] == 'push':
        x = int(parts[1])
        low = min(x,stack[-1][1]) if stack else x
        stack.append((x,low))
    elif not stack:
        output.append('empty')
    elif parts[0] == 'pop':
        output.append(stack.pop()[0])
    else:
        output.append(stack[-1][1])
print(*output)`,
  "14-3":
    nums +
    `values = nums()
children = [[] for _ in values]
for _ in range(len(values)-1):
    u,v = nums()
    children[u].append(v)
sums = []
level = [0]
while level:
    sums.append(sum(values[i] for i in level))
    level = [v for u in level for v in children[u]]
print(*sums)
print(sums.index(max(sums)))`,
  "14-4":
    nums +
    `n = int(input())
broken = set(nums())
ways = [1]
for i in range(1,n+1):
    count = 0 if i in broken else sum(ways[-3:])
    ways.append(count % 1000000007)
print(ways[n])`,
  "14-5":
    nums +
    `from functools import lru_cache
d = nums()
@lru_cache(None)
def solve(i,j):
    if i == j:
        return 0, chr(ord('A')+i)
    best = float('inf')
    for k in range(i,j):
        left,a = solve(i,k)
        right,b = solve(k+1,j)
        cost = left+right+d[i]*d[k+1]*d[j+1]
        if cost < best:
            best = cost
            order = '('+a+b+')'
    return best,order
cost,order = solve(0,len(d)-2)
print(cost)
print(order)`,
  "14-6":
    nums +
    `from bisect import bisect_left
days = nums()
prices = nums()
dp = [0]*(len(days)+1)
for i in range(len(days)-1,-1,-1):
    costs = []
    for length,price in zip([1,7,30],prices):
        j = bisect_left(days,days[i]+length)
        costs.append(price+dp[j])
    dp[i] = min(costs)
print(dp[0])`,
  "15-1":
    nums +
    `a = sorted(nums())
t = int(input())
best = sum(a[:3])
for i in range(len(a)-2):
    left,right = i+1,len(a)-1
    while left < right:
        s = a[i]+a[left]+a[right]
        if (abs(s-t),s) < (abs(best-t),best):
            best = s
        if s < t:
            left += 1
        else:
            right -= 1
print(best)`,
  "15-2": `stack = [-1]
best = 0
for i,ch in enumerate(input()):
    if ch == '(':
        stack.append(i)
    else:
        stack.pop()
        if stack:
            best = max(best,i-stack[-1])
        else:
            stack.append(i)
print(best)`,
  "15-3":
    nums +
    "n, m = nums()\n" +
    dsu +
    `groups, spare = n, 0
for _ in range(m):
    if join(*nums()):
        groups -= 1
    else:
        spare += 1
print(groups-1,spare)`,
  "15-5": `s = input()
words = set(input().split())
dp = [1] + [0]*len(s)
for j in range(1,len(s)+1):
    for word in words:
        i = j-len(word)
        if i >= 0 and s[i:j] == word:
            dp[j] += dp[i]
print(dp[-1])`,
  "15-6":
    nums +
    `a = nums()
def prefix_best(values):
    end = values[0]
    best = [end]
    for x in values[1:]:
        end = max(x,end+x)
        best.append(max(best[-1],end))
    return best
left = prefix_best(a)
right = prefix_best(a[::-1])[::-1]
print(max(left[i]+right[i+1] for i in range(len(a)-1)))`,
};
