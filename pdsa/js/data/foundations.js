/* Weeks 1 to 3 foundations, added to the Refreshers page. Topic list checked against the course textbook
   weeks 1 to 3 (pdsaiitm.github.io); wording, code and examples are our own. [ADDED] */
(function(){
var P=window.PDSA;
function p(md){return {t:"p",md:md}}
function co(kind,title,md){return {t:"co",kind:kind,title:title,md:md}}
function table(head,rows){return {t:"table",head:head,rows:rows}}
function code(title,src){return {t:"code",title:title,code:src}}
function trace(title,head,rows,foot){return {t:"trace",title:title,head:head,rows:rows,stepper:true,noteLast:false,foot:foot}}
function sa(id,stem,ans,hint,explain){return {id:id,type:"SA",concept:"Foundations",stem:stem,num:{ans:ans,tol:0},hint:hint,explain:explain,diff:"easy"}}
function mcq(id,stem,options,key,hint,explain,why){var w={};options.forEach(function(_,i){w["ABCD"[i]]=why[i]});return {id:id,type:"MCQ",concept:"Foundations",stem:stem,options:options,key:[key],hint:hint,explain:explain,why:w,diff:"easy"}}

["divide-conquer","graphs"].forEach(function(id){var m=P.topics[id].sections.filter(function(s){return s.id==="map"})[0];
  m.blocks.splice(1,0,co("notice","Missing weeks 1 to 3?","Measuring cost, searching, sorting, linked lists, stacks, queues and hashing are on the **Refreshers** page in the menu."))});

P.refreshers.push(
{id:"found-cost",title:"Weeks 1–2: measuring cost, and searching",blocks:[
  p("We count **basic steps** as the input size $n$ grows, usually for the worst input of that size."),
  table(["Notation","Meaning","Read as"],[["$f=O(g)$","for large $n$, $f$ is at most a constant times $g$","upper bound"],["$f=\\Omega(g)$","at least a constant times $g$","lower bound"],["$f=\\Theta(g)$","both of the above","tight bound"]]),
  table(["Growth","Typical source","Steps when $n$ is about a million"],[["$\\log n$","halving","20"],["$n$","one pass","a million"],["$n\\log n$","good sorting","20 million"],["$n^2$","all pairs","a million million"]]),
  co("tip","Counting loops","Loops one after another **add**; loops one inside another **multiply**. A loop that halves its variable runs about $\\log_2 n$ times."),
  code("Linear and binary search","def linear(L, v):              # any list: O(n)\n    for i in range(len(L)):\n        if L[i] == v:\n            return i\n    return -1\n\ndef binary(L, v):              # sorted list only: O(log n)\n    lo, hi = 0, len(L) - 1\n    while lo <= hi:\n        mid = (lo + hi) // 2\n        if L[mid] == v:\n            return mid\n        if L[mid] < v:\n            lo = mid + 1\n        else:\n            hi = mid - 1\n    return -1"),
  trace("Binary search for 23 in [3, 8, 12, 17, 23, 31, 40]",["lo","hi","mid","L[mid]","decision"],[["0","6","3","17","17 < 23: go right"],["4","6","5","31","31 > 23: go left"],["4","4","4","23","found at index 4"]],"Each step throws away half of what is left. Slicing the list instead of moving `lo` and `hi` would add copying cost.")
],quiz:[
  sa("rf-n1","How many times does binary search look at an element, at most, in a sorted list of 15 items?",4,["Each look halves what is left.","15 → 7 → 3 → 1."],"15, then 7, then 3, then 1 candidate: 4 looks."),
  mcq("rf-n2","`for i in range(n): for j in range(i): work()` performs how much work?",["$\\Theta(n)$","$\\Theta(n\\log n)$","$\\Theta(n^2)$","$\\Theta(n^3)$"],2,["Add the inner counts.","0 + 1 + … + (n − 1)."],"The sum is $n(n-1)/2$.",["The inner loop is not constant.","The inner loop does not halve.","Correct.","There are only two loops."])
]},
{id:"found-sort",title:"Week 2: selection, insertion and merge sort",blocks:[
  p("**Selection sort** repeatedly moves the smallest remaining item to the front. **Insertion sort** grows a sorted prefix by sliding each new item left. **Merge sort** sorts two halves and merges them."),
  code("The three sorts","def selection_sort(L):\n    for i in range(len(L)):\n        m = i\n        for j in range(i + 1, len(L)):\n            if L[j] < L[m]:\n                m = j\n        L[i], L[m] = L[m], L[i]\n    return L\n\ndef insertion_sort(L):\n    for i in range(1, len(L)):\n        j = i\n        while j > 0 and L[j-1] > L[j]:\n            L[j-1], L[j] = L[j], L[j-1]\n            j -= 1\n    return L\n\ndef merge(A, B):\n    C, i, j = [], 0, 0\n    while i < len(A) and j < len(B):\n        if A[i] <= B[j]:           # <= keeps equal items in order\n            C.append(A[i]); i += 1\n        else:\n            C.append(B[j]); j += 1\n    return C + A[i:] + B[j:]\n\ndef merge_sort(L):\n    if len(L) < 2:\n        return L\n    m = len(L) // 2\n    return merge(merge_sort(L[:m]), merge_sort(L[m:]))"),
  trace("After each outer pass on [5, 2, 8, 1, 4]",["pass","selection sort","insertion sort"],[["1","[1, 2, 8, 5, 4]","[2, 5, 8, 1, 4]"],["2","[1, 2, 8, 5, 4]","[2, 5, 8, 1, 4]"],["3","[1, 2, 4, 5, 8]","[1, 2, 5, 8, 4]"],["4","[1, 2, 4, 5, 8]","[1, 2, 4, 5, 8]"]],"Selection fixes the smallest items for good. Insertion only keeps the prefix sorted among itself."),
  table(["Sort","Best","Worst","Stable?","Extra memory"],[["selection","$n^2$","$n^2$","no","$O(1)$"],["insertion","$n$","$n^2$","yes","$O(1)$"],["merge","$n\\log n$","$n\\log n$","yes","$O(n)$"],["quicksort (first item as pivot)","$n\\log n$","$n^2$ (sorted input)","no","stack"]]),
  co("notice","Why merge sort is n log n","$T(n)=2T(n/2)+O(n)$: two halves and a linear merge. Quicksort uses the partition step taught with Quick Select, then sorts **both** sides.")
],quiz:[
  sa("rf-n3","How many swaps does insertion sort make on [3, 1, 2]?",2,["Each swap fixes one out-of-order neighbouring pair.","Count the inversions."],"There are two inversions: (3,1) and (3,2)."),
  mcq("rf-n4","Which sort is fastest on an already sorted list?",["selection sort","insertion sort","merge sort","quicksort with the first item as pivot"],1,["Which one can stop its inner loop at once?","Think about the best case column."],"Insertion sort does one comparison per item.",["It still scans for the minimum every pass.","Correct.","It always does n log n work.","This is its worst case."])
]},
{id:"found-linear",title:"Week 3: linked lists, stacks and queues",blocks:[
  p("A **stack** removes the newest item first (last in, first out). A **queue** removes the oldest first (first in, first out). A **linked list** is a chain of nodes, each holding a value and a reference to the next node."),
  table(["Operation","Python list","Linked list (head and tail kept)","`deque`"],[["add at end","$O(1)$ on average","$O(1)$","$O(1)$"],["remove from end","$O(1)$","$O(n)$ if singly linked","$O(1)$"],["remove from front","$O(n)$","$O(1)$","$O(1)$"],["read item number k","$O(1)$","$O(k)$","$O(k)$ in the middle"]]),
  code("Stack, queue and a linked list","from collections import deque\n\nstack = []\nstack.append(7); stack.append(9)\ntop = stack.pop()              # 9: newest first\n\nq = deque()\nq.append(7); q.append(9)\nfirst = q.popleft()            # 7: oldest first\n\nclass Node:\n    def __init__(self, value, nxt=None):\n        self.value, self.next = value, nxt\n\nhead = Node(2, Node(5, Node(8)))\nhead = Node(1, head)           # insert at the front: O(1)\nwalk, seen = head, []\nwhile walk is not None:        # reading the list: O(n)\n    seen.append(walk.value)\n    walk = walk.next"),
  co("tip","Where these appear later","BFS uses a **queue**. Recursion and DFS use a **stack**. A heap is stored in a **list** because it needs to jump to an index."),
  trace("Matching the brackets in ([()]) with a stack",["read","action","stack"],[["(","push","("],["[","push","( ["],["(","push","( [ ("],[")","pop: matches (","( ["],["]","pop: matches [","("],[")","pop: matches (","empty: balanced"]])
],quiz:[
  sa("rf-n5","Push 1, push 2, pop, push 3, pop. What does the **last** pop return?",3,["The newest item leaves first.","Write the stack after each step."],"After the first pop the stack is [1]; push 3 then pop returns 3."),
  mcq("rf-n6","Why is `list.pop(0)` a poor way to run a queue?",["it returns the wrong item","every remaining item shifts, costing O(n)","lists cannot be emptied","it uses recursion"],1,["What happens to the other items?","Think about how a list is stored."],"A list shifts all later items one place; `deque.popleft` does not.",["It returns the first item correctly.","Correct.","A list can be emptied.","No recursion is involved."])
]},
{id:"found-hash",title:"Week 3: hashing",blocks:[
  p("A **hash table** turns a key into a slot number with a **hash function**, so it can jump to the key instead of searching. Two keys in the same slot is a **collision**."),
  table(["Method","On a collision"],[["chaining","each slot holds a list of keys"],["linear probing","try the next slot, wrapping around, until one is free"]]),
  trace("Insert 10, 24, 31, 4 with h(k) = k mod 7",["key","h(k)","chaining: slot contents","linear probing: slot used"],[["10","3","3: [10]","3"],["24","3","3: [10, 24]","4 (3 taken)"],["31","3","3: [10, 24, 31]","5 (3, 4 taken)"],["4","4","4: [4]","6 (4, 5 taken)"]],"Under probing, key 4 is displaced although no other key hashes to 4: clusters grow."),
  co("def","Cost","With a good hash function and enough spare slots, search, insert and delete take $O(1)$ **on average**. If every key collides they take $O(n)$. Python `dict` and `set` are hash tables.")
],quiz:[
  sa("rf-n7","Table size 11, h(k) = k mod 11, linear probing. Insert 5, 16, 27. Which slot holds 27?",7,["All three give the same hash value.","Fill slot 5, then the next ones."],"5, 16 and 27 all hash to 5: they take slots 5, 6 and 7."),
  mcq("rf-n8","The worst-case time to search a hash table of n keys is",["O(1)","O(log n)","O(n)","O(n log n)"],2,["Imagine every key landing in one slot.","How long is that chain?"],"All keys in one chain means scanning all of them.",["That is the average, not the worst.","Hashing does not halve anything.","Correct.","Nothing is sorted."])
]});
})();
