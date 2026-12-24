import { watch } from "./watch.js";
// One recognition cue and a worked micro-example per pattern. Question-specific
// hints, samples, executable solutions and drills stay with the bank.
export const lessons = {
  "Merge sort": [
    "Count pairs that cross two sorted halves.",
    "Merge [2, 5] and [1, 4]. Taking 1 skips both left values, adding two inversions. Take 2, then 4 skips 5. Total 3. On ties take the left value first.",
  ],
  "Monotonic stack": [
    "Find the nearest greater or smaller neighbour without rescanning.",
    "For next greater in [4, 2, 5], keep unresolved indices. When 5 arrives, pop 2 then 4 and give both the answer 5. Each index enters and leaves at most once, so the scan is linear.",
  ],
  "Flood fill": [
    "Group connected cells into regions.",
    "In rows 110 and 001, start at the first 1 and mark its right neighbour. The last 1 is a separate island with four directions, but joins the first with diagonals. Check the movement rule first.",
  ],
  "Min heap": [
    "Repeatedly extract the smallest remaining value.",
    "Join ropes of lengths 2, 3 and 7. Pop 2 and 3, push 5, then join 5 and 7. You paid 5 + 12 = 17. A heap keeps each push and pop logarithmic.",
  ],
  "Prefix DP": [
    "Build answers for longer prefixes from shorter ones.",
    "For a common subsequence of AC and ABC, the last C matches. Add one to the result for A and AB to get 2. On a mismatch, try dropping either last character and keep the larger result.",
  ],
  Dijkstra: [
    "Find minimum total cost when all edges are nonnegative.",
    "A→B costs 7, A→C costs 2 and C→B costs 1. Pop C first and lower B to 3. Ignore the old heap entry for 7. Finalise a distance when its current minimum leaves the heap.",
  ],
  "Binary search": [
    "Discard a whole range using an ordering or a boundary.",
    "Find the first value ≥ 3 in [1, 3, 3, 8]. Start with [0, 4). Midpoint 2 qualifies, so keep 2 as the upper bound. Then 1 qualifies and 0 fails. The bounds meet at 1.",
  ],
  "Bipartite BFS": [
    "Split neighbours into opposite groups.",
    "Colour A red and both its neighbours B and C blue. If B touches C, that edge proves the split impossible. Start another BFS in every uncoloured component.",
  ],
  "Sweep line": [
    "Count overlapping events in time order.",
    "For [1, 4) and [3, 5), add one at each start and subtract one at each end. Counts run 1 → 2 → 1 → 0. Half-open intervals release a room before a new start at the same time.",
  ],
  "Low link": [
    "Find a single edge or vertex whose removal disconnects a graph.",
    "In triangle A–B–C–A with a tail C–D, D cannot reach C or an earlier ancestor without its parent edge. Its low value exceeds C’s discovery time, so C–D is a bridge. Equality would allow a return to C.",
  ],
  Parsing: [
    "Interpret symbols whose meaning depends on earlier tokens.",
    "Decode 2[a3[b]] by saving each prefix and repeat count at an opening bracket. Resolve the inner block to bbb, append it to a, then repeat abbb twice. Read multi-digit counts as one token.",
  ],
  "Bounded relaxation": [
    "Limit the number of edges on a cheapest route.",
    "With one stop, allow two edges. Round one sees only direct flights. Round two extends those routes once. Read the previous distances and write a copy so one round cannot chain several flights.",
  ],
  "Custom order": [
    "Rank records by several rules.",
    "Points (3, 4) and (0, 5) tie on squared distance 25. If smaller x wins, sort by (x² + y², x, y). The second point comes first. Squaring avoids a square root.",
  ],
  "Range expansion": [
    "Reach the end in the fewest jumps.",
    "In [2, 3, 1, 1, 4], one jump covers indices 1 and 2. Scan that entire range for the farthest next endpoint. Index 1 reaches 4, so two jumps suffice. If the endpoint stalls, stop.",
  ],
  "Word BFS": [
    "Each allowed word edit costs one step.",
    "From cat, enqueue every allowed one-letter neighbour. If cot and dot lead to dog, the path cat → cot → dot → dog takes three edits. Mark each word when enqueuing to avoid cycles.",
  ],
  "Hash set": [
    "Test membership often or detect consecutive runs.",
    "Put [4, 2, 3, 8] in a set. Only 2 and 8 lack predecessors. Walk forward from those starts to get lengths 3 and 1. Starting at every value would repeat work.",
  ],
  Simulation: [
    "An incoming object can change several earlier results.",
    "For signed collisions [5, 2, −4], the −4 removes 2 and must then face 5. Only 5 survives. Keep a stack and repeat while the current pair can collide.",
  ],
  BST: [
    "Use the ordering of a binary search tree to skip subtrees.",
    "At root 8, targets 2 and 6 both send you left. At node 4 they split, so 4 is their lowest common ancestor. Stop also when a target equals the current node.",
  ],
  "Frequency counting": [
    "Repeated values matter more than their positions.",
    "For [a, b, a, c, b], count a=2, b=2, c=1 in one pass. To rank by decreasing count then name, sort keys by (−count, name). Ties put a before b.",
  ],
  "Subset sum": [
    "Reach an exact total using each item at most once.",
    "Start with reachable sums {0}. After 2 they are {0, 2}. After 3 add {3, 5}. Build additions from the old set only, or you may use 3 twice.",
  ],
  "Widest path": [
    "Maximise the weakest edge along a route.",
    "A path with capacities 9 and 4 carries 4. A direct edge of 5 wins. Extend a route by taking the minimum capacity so far, then keep the maximum across routes.",
  ],
  "Multi-source BFS": [
    "Spread from multiple starting points simultaneously.",
    "For sources at both ends of five cells, queue both at time 0. Arrival times are [0, 1, 2, 1, 0]. The maximum is 2. Check for unreachable targets before reporting time.",
  ],
  "Grid DP": [
    "Moves only come from earlier cells in a fixed order.",
    "For rows [1, 3] and [2, 4], the best costs at the top right and bottom left are 4 and 3. Add 4 to the smaller one to reach the destination for 7.",
  ],
  Intervals: [
    "Sort ranges so one boundary summarises what you have seen.",
    "To merge [1, 4], [2, 3] and [6, 8], sort by start and retain the larger end on overlap. The first two become [1, 4]. To select the most non-overlapping activities, sort by earliest finish instead.",
  ],
  "Monotonic deque": [
    "Track a moving maximum as old elements expire.",
    "With width 2 over [4, 1, 3], the first maximum is 4. Expire its index from the front, remove 1 from the back because 3 dominates it, then append 3. The next maximum is 3.",
  ],
  "Topological order": [
    "A task must wait for all prerequisites.",
    "If A and B both lead to C, its indegree starts at 2. Process A then B to lower it to 0 and release C. If the queue empties before all tasks finish, a cycle remains.",
  ],
  "Unbounded knapsack": [
    "The same item can contribute several times.",
    "For coins 2 and 3, amount 4 uses two 2s. Scan amounts upward so the result for 2 can update 4. To minimise coins, start with cost 0 at amount 0 and infinity elsewhere.",
  ],
  "Three-way partition": [
    "Split values into below, equal and above a pivot.",
    "For [3, 1, 2] around 2, swap 3 with the last unknown value. Inspect the incoming 2 before moving on. Use a left boundary, scan index and right boundary to finish in one pass.",
  ],
  Prim: [
    "Grow a minimum spanning tree one vertex at a time.",
    "Start at A with edges AB=4 and AC=2. Pick AC. If CB=1, choose it next and pay 3 overall. Skip edges whose endpoints have both joined the tree.",
  ],
  "Majority vote": [
    "Find a value occurring more than half the time.",
    "For [2, 1, 2], the first two cancel. The final 2 becomes the candidate. Count it in a second pass if a majority is not guaranteed.",
  ],
  "Linked list": [
    "Rewire nodes without losing the remaining chain.",
    "Reverse pairs in 1 → 2 → 3. Save 3 before redirecting 2 to 1, then connect 1 to 3. The new head is 2. Check that a full group exists before reversing.",
  ],
  "Level order": [
    "Process one depth of a tree at a time.",
    "When the queue contains [4, 8], record its length 2. Pop exactly twice and add their children to the back. The level sum is 12. Newly added nodes belong to the next level.",
  ],
  "Running balance": [
    "Find a feasible start on a circular route.",
    "For net gains [−2, 3, −1], starting at 0 fails immediately. Reset at 1. The balances become 3, 2, 0. If the total is negative no start can succeed.",
  ],
  Knapsack: [
    "Pick distinct items under a capacity and count limit.",
    "An item weighing 2 with value 5 can improve capacity 4 once. Update capacities and item counts downward so the smaller state still excludes this item. Otherwise the same item could contribute 10.",
  ],
  "Union-find": [
    "Maintain connected groups as edges arrive.",
    "Join A–B and B–C. A and C now share a root, so adding A–C closes a cycle. Compress the parent chain during find and join smaller groups under larger ones.",
  ],
  "Prefix sums": [
    "Turn a range sum into a difference of totals.",
    "For [2, −1, 2], prefix totals are [0, 2, 1, 3]. To end with sum 2 at the last position, look for an earlier 3 − 2 = 1. Count matching prefixes before inserting the current total.",
  ],
  "Sliding window": [
    "Maintain a valid contiguous substring as the right end grows.",
    "Read abba with no repeats allowed. The second b forces the left edge past the first b. The final a extends the window to ba. Never move the left edge backward.",
  ],
  "Interval DP": [
    "A solution depends on smaller contiguous ranges.",
    "For the longest palindromic subsequence in aba, matching ends add 2 to the inner b for 3. Fill shorter intervals first. On a mismatch, compare the two ways to drop one end.",
  ],
  "Floyd–Warshall": [
    "Compute distances between every pair in a small graph.",
    "A→C costs 9. Allowing B as an intermediate gives 2 + 3 = 5. Replace 9 with 5. Keep the intermediate vertex loop outermost so each round allows one more vertex.",
  ],
  "Sorted arrays": [
    "Find a combined rank without merging two ordered lists.",
    "For [1, 4] and [2, 3], take one and two values respectively for rank 3. Both left maxima fit before the other right minimum. The larger left maximum, 3, is the answer.",
  ],
  "Two stacks": [
    "Build a first-in, first-out queue using stacks.",
    "Push 1 then 2 onto the input stack. Pour both into the empty output stack so 1 is on top. Pop 1. Transfer again only when output empties, so each item moves once.",
  ],
  "Priority queue": [
    "Repeatedly choose the best currently legal option.",
    "To rearrange aab, take a and hold its leftover count out of the heap for one turn. Choose b, return a, then choose a. Holding back the previous choice prevents adjacent duplicates.",
  ],
  Kruskal: [
    "Connect all vertices cheaply using a sorted edge list.",
    "Process AB=1, BC=2, AC=3. Join the first two pairs and skip AC because its roots already match. A spanning tree on n vertices needs n−1 accepted edges.",
  ],
  "Two pointers": [
    "Move one endpoint when the other side already gives a bound.",
    "For the closest triple to 10 in [1, 2, 6, 8], fix 1. The outer pair gives 11, so try a smaller right value to get 9. Track the best difference and apply the question’s tie rule.",
  ],
  "Two heaps": [
    "Report a median after every insertion.",
    "For 2, 9, 4, keep the lower half [2, 4] in a max heap and upper half [9] in a min heap. The lower root 4 is the median. Keep heap sizes within one item.",
  ],
  KMP: [
    "Match a pattern without rewinding the text.",
    "After matching abab, the longest proper prefix that is also a suffix is ab. If the next character mismatches, keep those two matched letters and try the same character again.",
  ],
  "Grid BFS": [
    "Find the fewest equal-cost moves on a board.",
    "On an open 3 × 3 grid with four directions, the centre has distance 0, its neighbours 1 and corners 2. Enqueue valid neighbours once and store distance at discovery.",
  ],
  "Linear DP": [
    "Build the next answer from a small number of earlier positions.",
    "For non-adjacent rewards [4, 5, 4], the best totals are 4, 5, 8. At the third position compare skipping it for 5 with taking it plus the first 4.",
  ],
  "Weighted intervals": [
    "Select compatible jobs to maximise pay.",
    "Jobs [1, 3) and [3, 5) pay 4 each. A single [1, 5) job pays 7. Sort by finish and compare skipping each job with its pay plus the best compatible prefix. The pair wins with 8.",
  ],
  Buckets: [
    "Find the largest adjacent gap without fully sorting.",
    "For [1, 2, 8, 9], use width ceil(8/3) = 3. The occupied buckets have extrema [1, 2] and [8, 9]. Compare the next minimum with the previous maximum to get 6.",
  ],
  "Minimum stack": [
    "Return the minimum even after a pop.",
    "Store each value with the minimum so far. Push 5, 2, 4 to get (5,5), (2,2), (4,2). Pop twice and the top restores 5 as the minimum in constant time.",
  ],
  "Travel coverage": [
    "Cover required dates with passes of different lengths.",
    "A seven-day pass starting on day 2 covers through day 8. For trips [2, 8, 9], resume at 9. Try each duration, add its price to the remaining cost and cache by first uncovered trip.",
  ],
};

function groups(items, field) {
  const index = new Map();
  for (const q of items) {
    if (!index.has(q[field])) index.set(q[field], []);
    index.get(q[field]).push(q);
  }
  return [...index].sort((a, b) => b[1].length - a[1].length || a[0].localeCompare(b[0]));
}
const topicName = (t) => (t === "DP" ? "Dynamic programming" : t);
const count = (list) => list.length + (list.length === 1 ? " question" : " questions");
const sets = (list) => new Set(list.map((q) => q.set)).size;
const lesson = (q) => "#learn/" + q.id;

export function study(body, mode, arg, { bank, plus, solved, status, esc, rows, meta }) {
  const topics = groups(bank, "topic");
  const patterns = groups(bank, "pattern");
  const q = bank.find((item) => item.id === arg);
  if (mode === "analysis") {
    const byPattern = arg === "patterns";
    const groupsShown = byPattern ? patterns : topics;
    const [name, top] = groupsShown[0];
    const unfinished = groupsShown.find(([, items]) => solved(items) < items.length);
    const next = unfinished?.[1].find((item) => status(item) !== "Passed");
    body.innerHTML = `<h2>PYQ analysis</h2>
      <p class="muted">No dated PDSA OPPE papers have been verified yet. These counts cover the ${sets(bank)} practice sets only. They show practice coverage, not exam probabilities.</p>
      <div class="insights"><article><div class="label">Most questions</div><h3>${esc(topicName(name))}</h3><p>${top.length} of ${bank.length} questions · ${sets(top)} sets</p></article>
      <article><div class="label">Your coverage</div><h3>${groupsShown.filter(([, list]) => solved(list) > 0).length} / ${groupsShown.length} ${byPattern ? "patterns" : "topics"}</h3><p>At least one question passed</p></article>
      <article><div class="label">Next to practise</div>${next ? `<h3><a href="${lesson(next)}">${esc(next.pattern)} →</a></h3><p>${esc(next.title)} · ${meta(next)}</p>` : "<h3>All checks passed</h3><a href='#plus'>Try one level up →</a>"}</article></div>
      <div class="row study-switch"><h3>Practice distribution</h3><div class="choices"><a href="#analysis" aria-current="${!byPattern}">Topics</a><a href="#analysis/patterns" aria-current="${byPattern}">Patterns</a></div></div>
      <article class="distribution">${groupsShown
        .map(([key, list]) => {
          const target = list.find((item) => status(item) !== "Passed") || list[0];
          return `<a href="${byPattern ? lesson(target) : "#learn/" + key}">
        <strong>${esc(topicName(key))} →</strong><span class="statbar"><i style="width:${(100 * list.length) / top.length}%"></i></span>
        <span>${count(list)} · ${sets(list)} / ${sets(bank)} sets</span>
        <span class="mono">${solved(list)} / ${list.length} passed</span></a>`;
        })
        .join(
          "",
        )}</article><p class="muted">Each question counts once. Bars compare question counts with the largest group. Set counts include each set once per group. Twists are excluded.</p>`;
    return;
  }
  if (q) {
    const [cue, example] = lessons[q.pattern];
    const matches = bank.filter((x) => x.pattern === q.pattern);
    const related = plus.filter((x) => x.pattern === q.pattern);
    body.innerHTML = `<a class="back" href="#learn/${q.topic}">← ${topicName(q.topic)}</a>
      <div class="lesson"><article><div class="label">Recognise the pattern</div><h2>${esc(q.pattern)}</h2>
      <p>${esc(cue)}</p><h3>Walk through it</h3><p>${esc(example)}</p>
      <h3>Apply it to ${esc(q.title)}</h3><p>${esc(q.statement)}</p>
      <details><summary>How to approach this question</summary><p>${esc(q.hint)}</p></details></article>
      <article><div class="label">${meta(q)} · Quick drill</div><h3>Predict the output</h3>
      <p class="muted"><b>Input</b> · ${esc(q.input_format)}</p><pre>${esc(q.sample_input)}</pre>
      <p class="muted"><b>Output</b> · ${esc(q.output_format)}</p>
      <textarea aria-label="Your output" id="prediction" rows="2" placeholder="Your output"></textarea>
      <button class="primary" id="predict">Check answer</button><p role="status" id="result"></p>
      <details><summary>Show expected output</summary><pre>${esc(q.sample_output)}</pre></details>
      <a class="action" href="#solve/${q.id}/learn">Worked Python &amp; visual trace →</a></article></div>
      <div id="watch"></div>
      <h3>Practise this pattern · ${solved(matches)} / ${matches.length} passed</h3>
      ${matches
        .map(
          (
            item,
          ) => `<article class="practice-line"><strong>${esc(item.title)}</strong><span class="mono">${meta(item)} ${status(item)}</span>
      ${q !== item ? `<a href="${lesson(item)}">Learn</a>` : ""}<a href="#solve/${item.id}/drills">Drills</a><a href="#solve/${item.id}">Solve →</a></article>`,
        )
        .join("")}
      ${related.length ? "<h3>One level up</h3>" + rows(related) : ""}`;
    watch(body.querySelector("#watch"), [[q.pattern, matches]], esc, (item) => "#solve/" + item.id, lessons);
    body.querySelector("#predict").onclick = () => {
      const guess = body.querySelector("#prediction").value.trim();
      body.querySelector("#result").textContent =
        guess === String(q.sample_output).trim()
          ? "Correct. Try solving it in Python."
          : guess
            ? "Try again. " + q.hint
            : "Enter your prediction first.";
    };
    return;
  }
  const selected = topics.find(([key]) => key === arg);
  const list = selected ? selected[1] : bank;
  const choices = groups(list, "pattern");
  body.innerHTML = `<h2>Learn by pattern</h2><p class="muted">${topics.length} topics · ${patterns.length} patterns. Pick a worked example, predict the output and try the code.</p>
    <div class="filters"><input type="search" id="find-lesson" aria-label="Search lessons" placeholder="Search patterns or questions…">
    <select id="study-topic" aria-label="Choose topic"><option value="">All topics</option>${topics.map(([key, items]) => `<option value="${key}" ${arg === key ? "selected" : ""}>${topicName(key)} (${items.length})</option>`).join("")}</select></div>
    <div id="watch"></div><div id="study-count" class="label" role="status"></div><div id="lessons" class="grid"></div>`;
  function draw() {
    const query = body.querySelector("#find-lesson").value.toLowerCase().trim();
    const shown = choices
      .map(([key, items]) => [
        key,
        items.filter((item) =>
          [item.topic, topicName(item.topic), item.pattern, item.title, lessons[key][0]]
            .join(" ")
            .toLowerCase()
            .includes(query),
        ),
      ])
      .filter(([, items]) => items.length);
    watch(body.querySelector("#watch"), shown, esc, lesson, lessons);
    body.querySelector("#study-count").textContent =
      shown.length === 0
        ? "No matches. Try another topic or search."
        : shown.length + (shown.length === 1 ? " pattern" : " patterns");
    body.querySelector("#lessons").innerHTML = shown
      .map(([key, items]) => {
        const target = items.find((item) => status(item) !== "Passed") || items[0];
        return `<a class="lesson-card" href="${lesson(target)}"><span class="label">${groups(items, "topic")
          .map(([topic]) => topicName(topic))
          .join(" · ")}</span>
      <h3>${esc(key)}</h3><p>${esc(lessons[key][0])}</p><span class="mono">${solved(items)} / ${items.length} passed</span><strong>Learn →</strong></a>`;
      })
      .join("");
  }
  body.querySelector("#study-topic").onchange = (e) =>
    (location.hash = e.target.value ? "learn/" + e.target.value : "learn");
  body.querySelector("#find-lesson").oninput = draw;
  draw();
}
