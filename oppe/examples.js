import { solutions } from "./solutions.js";
// Each pair differs in the rule highlighted by the variation.
const examples = {
  "1-1": (plus) => `def count(a):
    if len(a) < 2:
        return a, 0
    mid = len(a) // 2
    left, x = count(a[:mid])
    right, y = count(a[mid:])
    total = x + y
    merged = []
    i = j = 0
    while i < len(left) and j < len(right):
        if left[i] ${plus ? "<" : "<="} right[j]:
            merged.append(left[i])
            i += 1
        else:
            total += len(left) - i
            merged.append(right[j])
            j += 1
    return merged + left[i:] + right[j:], total

values = list(map(int, input().split()))
print(count(values)[1])`,
  "1-2": (plus) => `prices = list(map(int, input().split()))
answers = [${plus ? 0 : -1}] * len(prices)
stack = []
for i, price in enumerate(prices):
    while stack and prices[stack[-1]] < price:
        j = stack.pop()
        answers[j] = ${plus ? "i - j" : "price"}
    stack.append(i)
print(*answers)`,
  "1-3": (plus) => `r, c = map(int, input().split())
grid = [list(input()) for _ in range(r)]
moves = [(1,0), (-1,0), (0,1), (0,-1)]
${plus ? "moves += [(1,1), (-1,1), (1,-1), (-1,-1)]\n" : ""}count = largest = 0
for i in range(r):
    for j in range(c):
        if grid[i][j] != '1':
            continue
        count += 1
        size = 0
        stack = [(i, j)]
        grid[i][j] = '0'
        while stack:
            x, y = stack.pop()
            size += 1
            for dx, dy in moves:
                u, v = x + dx, y + dy
                if 0 <= u < r and 0 <= v < c and grid[u][v] == '1':
                    grid[u][v] = '0'
                    stack.append((u, v))
        largest = max(largest, size)
print(count, largest)`,
  "2-1": (plus) => `from bisect import bisect_left, bisect_right
a = list(map(int, input().split()))
x = int(input())
lo = bisect_left(a, x)
hi = bisect_right(a, x)
${plus ? "print(hi - lo)" : "if lo == hi:\n    print(-1, -1)\nelse:\n    print(lo, hi - 1)"}`,
  "4-1": (plus) => `values = set(map(int, input().split()))
best = 0
first = 0
for x in values:
    if x - 1 in values:
        continue
    end = x
    while end + 1 in values:
        end += 1
    size = end - x + 1
    if size > best or (size == best and x < first):
        best, first = size, x
print(${plus ? "first, first + best - 1" : "best"})`,
  "6-2": (plus) => `from collections import deque
a = list(map(int, input().split()))
k = int(input())
high = deque()
${plus ? "low = deque()\n" : ""}result = []
for i, x in enumerate(a):
    while high and high[0] <= i - k:
        high.popleft()
    while high and a[high[-1]] <= x:
        high.pop()
    high.append(i)
${
  plus
    ? `    while low and low[0] <= i - k:
        low.popleft()
    while low and a[low[-1]] >= x:
        low.pop()
    low.append(i)
`
    : ""
}    if i >= k - 1:
        result.append(a[high[0]]${plus ? " - a[low[0]]" : ""})
print(*result)`,
  "6-5": (plus) => `coins = list(map(int, input().split()))
target = int(input())
dp = [0] + [target + 1] * target
for coin in coins:
    for amount in range(${plus ? "target, coin - 1, -1" : "coin, target + 1"}):
        dp[amount] = min(dp[amount], 1 + dp[amount - coin])
print(dp[target] if dp[target] <= target else -1)`,
  "7-5": (plus) => `from bisect import bisect_${plus ? "right" : "left"} as position
tails = []
for x in map(int, input().split()):
    i = position(tails, x)
    if i == len(tails):
        tails.append(x)
    else:
        tails[i] = x
print(len(tails))`,
  "9-1": (plus) => `a = list(map(int, input().split()))
k = int(input())
seen = {0: ${plus ? -1 : 1}}
s = answer = 0
for i, x in enumerate(a):
    s += x
${
  plus
    ? `    if s - k in seen:
        answer = max(answer, i - seen[s - k])
    seen.setdefault(s, i)`
    : `    answer += seen.get(s - k, 0)
    seen[s] = seen.get(s, 0) + 1`
}
print(answer)`,
  "12-3": (plus) => `from collections import Counter
n, m = map(int, input().split())
parent = list(range(n))
def find(x):
    while parent[x] != x:
        parent[x] = parent[parent[x]]
        x = parent[x]
    return x
for _ in range(m):
    a, b = map(int, input().split())
    parent[find(a)] = find(b)
sizes = Counter(find(i) for i in range(n)).values()
${
  plus
    ? `previous = pairs = 0
for size in sizes:
    pairs += previous * size
    previous += size
print(pairs)`
    : "print(*sorted(sizes, reverse=True))"
}`,
  "13-2": (plus) => `text = input()
p = input()
fail = [0] * len(p)
j = 0
for i in range(1, len(p)):
    while j and p[j] != p[i]:
        j = fail[j - 1]
    if p[j] == p[i]:
        j += 1
    fail[i] = j
starts = []
j = 0
for i, ch in enumerate(text):
    while j and p[j] != ch:
        j = fail[j - 1]
    if p[j] == ch:
        j += 1
    if j == len(p):
        starts.append(i + 1 - j)
        j = ${plus ? "0" : "fail[j - 1]"}
${plus ? "print(len(starts))" : "print(*starts) if starts else print('none')"}`,
  "15-4": (plus) => `from heapq import heappush, heappop
a = list(map(int, input().split()))
k = int(input())
heap = []
total = 0
result = []
for x in a:
    heappush(heap, ${plus ? "-" : ""}x)
    total += x
    if len(heap) > k:
        total ${plus ? "+" : "-"}= heappop(heap)
    result.append(total)
print(*result)`,
};
export function example(q) {
  return examples[q.set + "-" + q.number]?.(!!q.base) ?? solutions[q.set + "-" + q.number];
}
