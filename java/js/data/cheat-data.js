/* Authored cheat sheet cards, one entry per topic. Only #cheatsheet reads this file: past-question cards, Panic mode,
   flashcards, the rule drawer and tests/build_study.js keep reading the topic files.
   Topic: lookup[[what the question shows, rule, "compile"|"run", card id]], cards[].
   Card: id, concept[] (keys in the topic file: marks are added up from the past questions), title, idea, spot[],
         code, keys[[term, meaning]], ex[{top?, code, out, error?, throws?, run?, note?}], tables[{title, head[], rows[][]}], svg,
         unseen (a rule the past questions have not asked), trick, trap.
   Every `ex` is compiled and run by tests/cheat_verify.js: `code` is the body of main, `top` the classes beside it
   (java.util, java.util.function and java.util.stream imported); `out` is the exact standard output; `error` is a piece
   of the compiler message; `throws` is the exception; `run` is a launch flag such as -ea.
   `files` and `main` replace `top` and `code` when an example needs real packages.
   The same test checks that every concept a past question uses is on exactly one card. */
(function () {
  var A = window.APP, R = String.raw;
  A.cheat = A.cheat || {};

  function box(x, y, w, h, cls) { return '<rect x="' + x + '" y="' + y + '" width="' + w + '" height="' + h + '" rx="4" class="' + cls + '"/>'; }
  function txt(x, y, s, cls, anchor) { return '<text x="' + x + '" y="' + y + '" text-anchor="' + (anchor || "middle") + '"' + (cls ? ' class="' + cls + '"' : "") + ">" + s + "</text>"; }
  function arrow(d) { return '<path d="' + d + '" class="s-line" marker-end="url(#cs-ah)"/>'; }
  var HEAD = '<defs><marker id="cs-ah" viewBox="0 0 8 8" refX="7" refY="4" markerWidth="7" markerHeight="7" orient="auto"><path d="M0 0L8 4L0 8z" class="s-fill"/></marker></defs>';

  var MERGE_SVG = '<svg viewBox="0 0 320 170" role="img" aria-label="merge: if the key is absent the new value is stored; if present the function result is stored, and a null result removes the key">' + HEAD
    + box(90, 6, 140, 30, "s-hot") + txt(160, 26, "merge(k, v, f)", "s-code")
    + arrow("M125 36L80 66") + arrow("M195 36L240 66")
    + txt(72, 52, "k absent", "s-mut") + txt(252, 52, "k present", "s-mut")
    + box(12, 70, 136, 40, "s-box") + txt(80, 87, "store v", "s-b") + txt(80, 102, "f is not called", "s-mut")
    + box(172, 70, 136, 40, "s-box") + txt(240, 87, "x = f(old, v)", "s-code") + txt(240, 102, "old value first", "s-mut")
    + arrow("M215 110L195 130") + arrow("M265 110L282 130")
    + box(134, 134, 100, 28, "s-ok") + txt(184, 152, "store x")
    + box(242, 134, 72, 28, "s-err") + txt(278, 152, "null: drop") + "</svg>";

  var DEQUE_SVG = '<svg viewBox="0 0 320 150" role="img" aria-label="A deque drawn as a row: push, pop, poll and peek work at the head on the left; add and offer put at the tail on the right; pollLast takes from the tail">' + HEAD
    + [0, 1, 2].map(function (i) { return box(100 + i * 40, 58, 40, 34, "s-box") + txt(120 + i * 40, 80, ["3", "1", "2"][i], "s-b"); }).join("")
    + txt(120, 108, "HEAD", "s-mut") + txt(200, 108, "TAIL", "s-mut")
    + arrow("M28 40C60 40 70 60 96 66") + txt(8, 30, "push, addFirst", "s-code", "start")
    + arrow("M96 84C70 90 60 110 28 112") + txt(8, 130, "poll, pop, remove", "s-code", "start") + txt(8, 144, "peek only looks", "s-mut", "start")
    + arrow("M292 40C260 40 250 60 224 66") + txt(312, 30, "add, offer", "s-code", "end")
    + arrow("M224 84C250 90 260 110 292 112") + txt(312, 130, "pollLast", "s-code", "end") + txt(312, 144, "peekLast looks", "s-mut", "end") + "</svg>";

  A.cheat.collections = {
    lookup: [
      ["`m.merge(k, v, f)` on a new or old key", "New key: store `v`. Old key: store `f(old, v)`", "run", "cl-update"],
      ["`m.put(k, m.get(k) + 1)` on an empty map", "Compiles, then `NullPointerException`", "run", "cl-update"],
      ["Printed `{...}` of a map or `[...]` of a set", "Read the class after `new`: hash, linked or tree", "run", "cl-order"],
      ["\"always generates the output\"", "Only linked and tree classes promise an order", "run", "cl-order"],
      ["Two `TreeSet`s filled from an if / else", "Pick members by the test, then sort each group", "run", "cl-group"],
      ["\"fill `LINE 1` to remove\" inside `while (it.hasNext())`", "`it.remove()` with no argument", "compile", "cl-iterator"],
      ["`list.remove(x)` inside a for-each", "Compiles; usually `ConcurrentModificationException`", "run", "cl-iterator"],
      ["Palindrome or mirror check with `Deque` / `Stack`", "Mark which end each call takes from", "run", "cl-deque"],
      ["`while (q.size() > 0)` and \"fill the `if`\"", "The call must remove: `poll`, `remove`, `pop`", "run", "cl-peek"],
      ["\"fill `CODE BLOCK`\" with a for-each header", "The variable type must hold one element", "compile", "cl-foreach"]
    ],
    cards: [
      {
        id: "cl-update", concept: ["map-merge", "map-accumulate"], title: "put, getOrDefault, merge",
        idea: "A map keeps one value per key; these calls differ in what they do when the key is already there.",
        spot: ["`m.merge(k, v, Integer::sum)`", "`m.put(k, m.getOrDefault(k, 0) + x)`", "totals, frequencies, joining two maps"],
        code: R`// always overwrites
m.put(k, v);
// only reads, stores nothing
m.getOrDefault(k, d);
// combines old with v
m.merge(k, v,
    (old, neu) -> old + neu);`,
        keys: [["`old`", "the value already stored for `k`"], ["`neu`", "the second argument `v`"], ["`Integer::sum`", "short for `(a, b) -> a + b`"], ["`null` result", "`merge` removes the key"]],
        ex: [
          { code: R`var m = new TreeMap<String, Integer>();
m.put("b", 5);
m.merge("b", 3, Integer::sum);
m.merge("a", 3, Integer::sum);
System.out.println(m);
System.out.println(m.getOrDefault("z", 0));
System.out.println(m);`, out: "{a=3, b=8}\n0\n{a=3, b=8}" },
          { code: R`var m = new HashMap<Integer, Integer>();
m.put(1, m.get(1) + 1);
System.out.println(m);`, out: "", throws: "NullPointerException", note: "`m.get(1)` is `null`, and `null + 1` cannot unbox." },
          { code: R`var m = new HashMap<Integer, Integer>();
m.put(1, 5);
m.merge(1, 0, m.get(1) + 1);
System.out.println(m);`, out: "", error: "int cannot be converted to BiFunction", note: "The third argument of `merge` must be a function, not a number." }
        ],
        tables: [{ title: "What each call does", head: ["Call", "Key absent", "Key present"], rows: [
          ["`put(k, v)`", "stores `v`", "replaces with `v`"],
          ["`get(k)`", "gives `null`", "gives the value"],
          ["`getOrDefault(k, d)`", "gives `d`, stores nothing", "gives the value"],
          ["`merge(k, v, f)`", "stores `v`", "stores `f(old, v)`"]
        ] }],
        svg: MERGE_SVG,
        trick: "For each `merge` call ask one thing: is the key new? New: copy `v`. Old: apply the function.",
        trap: "With `String` values, `m.getOrDefault(k, \"\") + \" \" + v` starts with a space the first time, because the old part is empty."
      },
      {
        id: "cl-order", concept: ["map-order", "linked-vs-tree", "set-unique", "hash-order"], title: "Print order and duplicates",
        idea: "The class after `new` decides the print order; the type written on the left does not.",
        spot: ["`System.out.println(map)`", "`new TreeSet<>(hashSet)`", "\"which order will the iterator visit\""],
        code: R`new HashSet<>()        // no order
new LinkedHashSet<>()  // as inserted
new TreeSet<>()        // sorted`,
        keys: [["`Set`", "no two equal elements; `add` returns `false` for a repeat"], ["`Map`", "one value per key; `put` on an old key replaces the value"], ["`Linked...`", "remembers the order of first insertion"], ["`Tree...`", "sorted by the elements, or by the keys of a map"]],
        ex: [
          { code: R`List<String> in = List.of("b", "a", "C", "b");
Set<String> s = new LinkedHashSet<>(in);
System.out.println(s);
System.out.println(new TreeSet<>(in));
System.out.println(s.add("b"));
System.out.println(s);`, out: "[b, a, C]\n[C, a, b]\nfalse\n[b, a, C]", note: "Capitals sort before small letters, and a repeat keeps its old place." }
        ],
        tables: [{ title: "Map and set classes (`HashMap` goes with `HashSet`, and so on)", head: ["Class", "Print order", "`null` key or element"], rows: [
          ["`HashSet`, `HashMap`", "unspecified", "one allowed"],
          ["`LinkedHashSet`, `LinkedHashMap`", "first insertion", "one allowed"],
          ["`TreeSet`, `TreeMap`", "sorted", "throws"],
          ["`ArrayList`, `LinkedList`", "insertion, repeats kept", "many allowed"]
        ] }],
        unseen: "If a class overrides `equals` but not `hashCode`, a `HashSet` can hold two objects that are equal.",
        trick: "Cross out every option that promises an order for a `HashSet` or `HashMap`. A copy into a `TreeSet` is sorted whatever the source was.",
        trap: "A `HashSet` of small numbers often prints sorted. That is luck, not a rule you may answer with."
      },
      {
        id: "cl-group", concept: ["tree-classify"], title: "Splitting into two sorted sets",
        idea: "A `TreeSet` sorts itself, so only one thing matters: which keys pass the test.",
        spot: ["`TreeSet<String> t1, t2`", "an if / else inside `for (... : map.entrySet())`", "an option saying \"order cannot be predicted\""],
        code: R`for (var e : rating.entrySet()) {
  if (e.getValue() >= 4.0)
       pass.add(e.getKey());
  else fail.add(e.getKey());
}`,
        keys: [["`entrySet()`", "every key with its value"], ["`getKey()`", "the name that goes into a set"], ["`getValue()`", "the number the test reads"]],
        ex: [
          { code: R`var visits = new HashMap<String, Integer>();
visits.put("Ram", 5); visits.put("Iva", 3);
visits.put("Asha", 4);
var often = new TreeSet<String>();
var rare = new TreeSet<String>();
for (var e : visits.entrySet())
  (e.getValue() > 3 ? often : rare).add(e.getKey());
System.out.println(often + " " + rare);`, out: "[Asha, Ram] [Iva]" }
        ],
        tables: [{ title: "Does the source map change the answer?", head: ["Keys are read from", "Each `TreeSet` prints"], rows: [
          ["`HashMap` (random walk)", "sorted"], ["`LinkedHashMap`", "sorted"], ["`TreeMap`", "sorted"]
        ] }],
        trick: "1. Test every value. 2. Write the keys that pass and the keys that fail. 3. Sort each list A to Z.",
        trap: "Check `>` against `>=` on the boundary value. Choosing \"cannot be predicted\" because the input is a `HashMap` is also wrong."
      },
      {
        id: "cl-iterator", concept: ["iterator-remove", "list-iterator"], title: "Removing while you walk",
        idea: "Only the object doing the walking may delete from the list safely.",
        spot: ["`Iterator<T> it = list.iterator()`", "`list.listIterator()`", "\"fill `LINE 1`\" to drop elements"],
        code: R`while (it.hasNext()) {
    T x = it.next();  // step over one
    if (drop(x))
        it.remove();  // no argument
}`,
        keys: [["`next()`", "returns the next element and moves past it"], ["`remove()`", "deletes the element `next()` just returned"], ["`set(e)`", "`ListIterator` only: replaces that element"], ["`add(e)`", "`ListIterator` only: inserts at the cursor"]],
        ex: [
          { code: R`var list = new ArrayList<>(List.of(1,2,3,4,5,6));
for (var it = list.iterator(); it.hasNext(); )
    if (it.next() % 2 == 0) it.remove();
System.out.println(list);
for (Integer x : list)
    list.remove(x);`, out: "[1, 3, 5]", throws: "ConcurrentModificationException" },
          { code: R`var l = new ArrayList<>(List.of("a", "b"));
var it = l.listIterator();
while (it.hasNext())
    if (it.next().equals("a")) {
        it.set("A"); it.add("x");
    }
System.out.println(l);`, out: "[A, x, b]", note: "The added `\"x\"` goes behind the cursor, so the loop does not visit it." }
        ],
        tables: [{ title: "The usual four options for `LINE 1` (here `list` is declared as `List<T>`)", head: ["Option", "Compiles?", "What happens"], rows: [
          ["`it.remove()`", "Yes", "removes the current element"],
          ["`it.remove(x)`", "**No**", "`remove` takes no argument"],
          ["`list.remove()`", "**No**", "`List` has no such method"],
          ["`list.remove(x)`", "Yes", "next `next()` usually throws"]
        ] }, { title: "Which calls each walker has", head: ["Walker", "`remove`", "`set`, `add`, `previous`"], rows: [
          ["`Iterator`", "yes", "no"], ["`ListIterator`", "yes", "yes"]
        ] }],
        trick: "Strike options that pass an argument to the iterator's `remove` or call the list's `remove` inside the loop.",
        trap: "`it.remove()` twice after one `next()` throws `IllegalStateException`. On `List.of` or `Arrays.asList`, removing throws `UnsupportedOperationException`."
      },
      {
        id: "cl-deque", concept: ["deque-ends", "stack-vs-queue"], title: "Deque ends: stack or queue",
        idea: "A deque is a row with a head and a tail; the method name decides which end you touch.",
        spot: ["palindrome or \"mirrored\" check", "`Deque<Character> d = new ArrayDeque<>()`", "`push` and `add` on the same row"],
        code: R`d.add(x);      // join at the tail
d.push(x);     // join at the head
d.poll();      // take the head
d.pollLast();  // take the tail`,
        keys: [["`Stack.push` / `pop`", "newest out first"], ["queue `add` / `poll`", "oldest out first"], ["`ArrayDeque`", "does not accept `null`"]],
        ex: [
          { code: R`Deque<Integer> q = new ArrayDeque<>();
q.add(1); q.add(2);
q.push(3);
System.out.println(q);
System.out.println(q.poll() + " " + q.pollLast());
System.out.println(q);`, out: "[3, 1, 2]\n3 2\n[1]" },
          { code: R`Deque<Integer> d = new ArrayDeque<>(List.of(1,2,1));
while (d.size() > 0)
    if (d.pollFirst() != d.pollLast()) break;
System.out.println(d.isEmpty());`, out: "true", note: "Last turn: `pollFirst()` gives 2, `pollLast()` gives `null`. They differ, so it breaks, with the deque already empty." }
        ],
        svg: DEQUE_SVG,
        tables: [{ title: "Comparing a `Stack s` with a `Deque d` filled in the same order", head: ["Pair compared", "Meaning"], rows: [
          ["`s.pop()` with `d.poll()`", "last against first: a mirror check"],
          ["`s.pop()` with `d.peek()`", "head never moves: always the first item"],
          ["`size() > 1` loop", "stops before the lone middle item"],
          ["`size() > 0` loop", "odd size pairs the middle item with `null`"]
        ] }],
        trick: "Draw the row and mark the head on the left. `push` writes on the left, `add` on the right. Then read the `return` inside the `if`: is `!` there?",
        trap: "`!=` on two `Character` or `Integer` objects compares references. It works here only because small values (up to 127) are shared; `equals` compares values."
      },
      {
        id: "cl-peek", concept: ["peek-vs-poll"], title: "Look or remove: peek and poll",
        idea: "`peek` and `element` only look; `poll`, `remove` and `pop` take the item out, so the loop can finish.",
        spot: ["`while (q.size() > 0)`", "`while (!dq.isEmpty())`", "\"output: Element found\""],
        code: R`while (!q.isEmpty()) {
    if (q.poll() == num)  // removes
        return "Element found";
}
return "Element not found";`,
        keys: [["`==` with an `int` on one side", "unboxes: compares numbers"], ["`==` with two objects", "compares references"]],
        ex: [
          { code: R`Deque<String> d = new ArrayDeque<>();
d.push("a"); d.push("b");
System.out.println(d.peek() + d.peek());
System.out.println(d.pop() + d.pop());
System.out.println(d.peek());
System.out.println(d.element());`, out: "bb\nba\nnull", throws: "NoSuchElementException" }
        ],
        tables: [{ title: "The head methods", head: ["Call", "Removes?", "On an empty deque"], rows: [
          ["`peek()`", "no", "`null`"], ["`element()`", "no", "throws"], ["`poll()`", "yes", "`null`"], ["`remove()`", "yes", "throws"], ["`pop()`", "yes", "throws"]
        ] }],
        trick: "The loop stops only by size or by `return`. So an option that only looks cannot walk past the head: cross out `peek` and `element`.",
        trap: "If the wanted item is not at the head, a `peek` loop runs for ever. It does not reach \"not found\"."
      },
      {
        id: "cl-foreach", concept: ["foreach-types"], title: "The type in a for-each header",
        idea: "The loop variable must be able to hold exactly what the collection hands out.",
        spot: ["`for (____ i : temp)`", "`List<Integer> temp = hm.get(name)`", "a loop over a `Map`"],
        code: R`for (Integer i : list)     // or int i
for (String k : m.keySet())
for (Integer v : m.values())
for (Map.Entry<String, Integer> e
        : m.entrySet())`,
        keys: [["`keySet()`", "the keys"], ["`values()`", "the values, repeats kept"], ["`entrySet()`", "pairs: `getKey()`, `getValue()`"]],
        ex: [
          { code: R`var m = new TreeMap<String, Integer>();
m.put("a", 1); m.put("b", 2);
int sum = 0;
for (int v : m.values()) sum += v;
System.out.println(sum + " " + m.keySet());`, out: "3 [a, b]" },
          { code: R`var m = new TreeMap<String, Integer>();
for (String k : m)
    System.out.println(k);`, out: "", error: "for-each not applicable", note: "A `Map` is not a collection of anything by itself." }
        ],
        tables: [{ title: "Looping over `List<Integer> temp` and adding to an `int`", head: ["Header", "Compiles?", "Why"], rows: [
          ["`Integer i`", "Yes", "the element type"], ["`int i`", "Yes", "unboxed"], ["`List i`", "**No**", "an `Integer` is not a `List`"], ["`List<Integer> i`", "**No**", "same reason"]
        ] }],
        trick: "Peel one layer only: a `List<Integer>` hands out `Integer`; the `values()` of a `Map<String, List<Integer>>` hands out `List<Integer>`.",
        trap: "In `sum = sum + temp` the whole list is added instead of the element `i`: that line does not compile."
      }
    ]
  };

  var ARRAY_SVG = '<svg viewBox="0 0 320 128" role="img" aria-label="Integer is a subtype of Number. Integer array fits Number array, but List of Integer does not fit List of Number">' + HEAD
    + box(8, 8, 92, 28, "s-box") + txt(54, 26, "Number", "s-code") + box(114, 8, 92, 28, "s-box") + txt(160, 26, "Number[]", "s-code") + box(220, 8, 96, 28, "s-box") + txt(268, 26, "List&lt;Number&gt;", "s-code")
    + box(8, 84, 92, 28, "s-hot") + txt(54, 102, "Integer", "s-code") + box(114, 84, 92, 28, "s-hot") + txt(160, 102, "Integer[]", "s-code") + box(220, 84, 96, 28, "s-hot") + txt(268, 102, "List&lt;Integer&gt;", "s-code")
    + arrow("M54 84L54 40") + arrow("M160 84L160 40") + '<path d="M268 84L268 40" class="s-line s-dash"/>' + txt(268, 66, "✗ no", "s-b")
    + txt(72, 66, "fits", "s-mut") + txt(178, 66, "fits", "s-mut") + txt(160, 126, "an array remembers its element type at run time", "s-mut") + "</svg>";

  A.cheat.generics = {
    lookup: [
      ["\"How does the class look after type erasure?\"", "Letter becomes its first bound, or `Object`; every `<...>` disappears", "compile", "gn-erasure"],
      ["Two methods with the same name using `<T>` and `<U>`", "Equal parameters after erasure: compilation error", "compile", "gn-clash"],
      ["`printAll(List<Course> l)` called with `List<MathCourse>`", "Lists are invariant: compilation error", "compile", "gn-list"],
      ["Array of a subclass passed as `Parent[]`", "Allowed; storing a wrong object throws `ArrayStoreException`", "run", "gn-array"],
      ["`List<? extends B>` or `Box<?>` in a header", "You can read as the bound, you cannot add", "compile", "gn-wild"],
      ["Header uses `T` but never declares `<T>`", "`cannot find symbol`", "compile", "gn-declare"],
      ["`class Board<T extends Shape>` with a `Map<String, T>`", "Substitute `T`, then trace the map", "run", "gn-box"]
    ],
    cards: [
      {
        id: "gn-erasure", concept: ["erase-bound", "erase-nested"], title: "Type erasure",
        idea: "The compiler checks the generic types, then throws them away: only plain classes remain at run time.",
        spot: ["\"after type erasure\"", "`<T extends Comparable>`", "a parameter such as `List<T>` or `T[]`"],
        code: R`<T> T            ->  Object
<T extends Number> T   ->  Number
<T extends A & B> T    ->  A
T[]  (T extends Number) -> Number[]
List<T>, List<String>   -> List`,
        keys: [["`T`", "a type variable: a placeholder, replaced"], ["`extends`", "the bound: the least the letter can be"], ["`&`", "extra bounds; only the first one stays"]],
        ex: [
          { top: R`class Box {
  <T extends Number> T first(T[] a) {
    return a[0]; } }`, code: R`var m = Box.class.getDeclaredMethods()[0];
var out = m.getReturnType();
System.out.println(out.getSimpleName());
System.out.println(m.getParameterTypes()[0]
    .getSimpleName());`, out: "Number\nNumber[]", note: "This asks the compiled class what is left of `T`." },
          { code: R`var a = new ArrayList<String>();
var b = new ArrayList<Integer>();
System.out.println(a.getClass() == b.getClass());`, out: "true", note: "Both are just `ArrayList`." }
        ],
        tables: [{ title: "What each written type turns into", head: ["Written", "After erasure"], rows: [
          ["`T obj` with `<T>`", "`Object obj`"], ["`T[] a` with `<T extends Comparable>`", "`Comparable[] a`"], ["`List<T> l`", "`List l`"], ["`Map<K, V> m`", "`Map m`"], ["`List<T> f()` return", "`List f()`"]
        ] }],
        trick: "Two passes: replace each lone letter by its first bound (else `Object`), then delete everything inside `<>`.",
        trap: "`List<T>` does not become `List<Number>` or `List<Object>`. It becomes the plain `List`. Only a lone letter or `T[]` takes the bound."
      },
      {
        id: "gn-clash", concept: ["name-clash"], title: "Clashes after erasure",
        idea: "Two methods may not have the same name and the same parameter types once erased.",
        spot: ["two overloads with letters `<T>` and `<U>`", "`void f(List<String>)` next to `void f(List<Integer>)`", "\"already defined\""],
        code: R`// erase, then compare parameters
f(Number), f(Number)  // clash
f(Number), f(Object)  // overloads`,
        keys: [["signature", "method name and parameter types; the return type is not part of it"], ["overload", "same name, different parameter types"]],
        ex: [
          { top: R`class P {
  <T extends Number> void show(T v) { p("N"); }
  <T> void show(T v) { p("O"); }
  void p(String s) { System.out.println(s); }
}`, code: R`new P().show(7);
new P().show("hi");`, out: "N\nO", note: "`Number` and `Object` differ, so this is a legal overload." },
          { top: R`class P {
  void f(List<String> a) {}
  int f(List<Integer> b) { return 1; }
}`, code: R`new P();`, out: "", error: "name clash", note: "Both erase to `f(List)`; a different return type does not help." }
        ],
        trick: "Erase the whole class first, then look for two identical lines. The later one is reported.",
        trap: "Different letters (`T` and `U`) with the same bound are the same method. Different return types do not stop the clash."
      },
      {
        id: "gn-list", concept: ["invariance"], title: "Lists are invariant",
        idea: "`MathCourse` is a `Course`, but a `List<MathCourse>` is not a `List<Course>`.",
        spot: ["\"identify the function header\"", "calls with `List<Child1>` and `List<Child2>`", "an option with `List<Object>`"],
        code: R`// only that exact list
f(List<Course> l)
// a list of Course or any child
f(List<? extends Course> l)
<T extends Course> void f(List<T> l)`,
        keys: [["invariant", "`G<Child>` and `G<Parent>` are unrelated types"], ["`? extends Course`", "some one type that is `Course` or below"]],
        ex: [
          { top: R`class U { static void f(List<Number> l) {} }`, code: R`List<Integer> in = new ArrayList<>();
U.f(in);`, out: "", error: "List<Integer> cannot be converted to List<Number>" },
          { top: R`class U { static void f(List<? extends Number> l) {
  System.out.println(l.get(0).intValue()); } }`, code: R`U.f(List.of(7));
U.f(List.of(2.9));`, out: "7\n2" }
        ],
        tables: [{ title: "Header options when the calls pass `List<MathCourse>` and `List<ArtCourse>`", head: ["Parameter", "Both calls compile?"], rows: [
          ["`List<Course>`", "**No**"], ["`List<Object>`", "**No**"], ["`List<MathCourse>`", "**No**, one call fails"], ["`List<? extends Course>`", "Yes"], ["`List<T>` with `<T extends Course>`", "Yes"]
        ] }],
        trick: "Cross out every header that names a concrete type argument when the callers pass different ones.",
        trap: "`List<Object>` is not the parent of every list. Only the plain `Object` parameter accepts any list."
      },
      {
        id: "gn-array", concept: ["array-covariance"], title: "Arrays are covariant",
        idea: "A `Child[]` is a `Parent[]`, so the compiler trusts you and the check happens when you store.",
        spot: ["`PaymentApp[] p = {new XPay(), new YPay()}`", "`<T extends XPay> void f(T[] p)`", "`ArrayStoreException`"],
        code: R`Number[] n = new Integer[2]; // ok
n[0] = 3.5;     // fails when run
// both accept a PaymentApp[]:
<T extends PaymentApp> void f(T[] a)
void f(PaymentApp[] a)`,
        keys: [["covariant", "if `C` is a `P`, then `C[]` is a `P[]`"], ["written type", "the compiler reads only the array type, never what is inside"]],
        ex: [
          { code: R`Number[] n = new Integer[1];
System.out.println("stored?");
n[0] = 3.5;`, out: "stored?", throws: "ArrayStoreException" },
          { top: R`class U {
  static <T extends Integer> void f(T[] a) {} }`, code: R`Number[] n = {1, 2};
U.f(n);`, out: "", error: "cannot be applied to given types", note: "The elements are integers, but the array is written `Number[]`." }
        ],
        svg: ARRAY_SVG,
        trick: "Read the declared type of the array in `main`. A bound below that type cannot accept it, whatever objects it holds.",
        trap: "`<T extends XPay> void f(T[] a)` rejects a `PaymentApp[]` even when every element is an `XPay`."
      },
      {
        id: "gn-wild", concept: ["wildcard-extends", "wildcard-arg"], title: "Wildcards",
        idea: "`?` means one unknown type: you may read through it, but you cannot safely put anything in.",
        spot: ["`ComplexNumber<?> c`", "`Set<? extends Number> s`", "\"all the options which can be used\""],
        code: R`List<?>          // read as Object
List<? extends Number> // as Number
List<? super Integer>  // may add`,
        keys: [["`?`", "only inside the brackets of a type; never declares a letter"], ["`? extends B`", "`B` or a child of `B`"], ["`? super B`", "`B` or a parent of `B`"]],
        ex: [
          { top: R`class C<T extends Number> { T a; C(T x) { a = x; }
  double plus(C<?> o) {
    return a.doubleValue() + o.a.doubleValue(); } }`, code: R`System.out.println(new C<>(5).plus(new C<>(2.5)));`, out: "7.5", note: "`o.a` is still at least a `Number`, because the class bounds `T`." },
          { code: R`List<? extends Number> l = new ArrayList<Integer>();
l.add(null);
System.out.println(l.size());
l.add(1);`, out: "", error: "int cannot be converted to CAP#1" }
        ],
        tables: [{ title: "Producer extends, consumer super", head: ["Parameter", "Read an element as", "Add"], rows: [
          ["`List<?>`", "`Object`", "only `null`"], ["`List<? extends Number>`", "`Number`", "only `null`"], ["`List<? super Integer>`", "`Object`", "`Integer`"], ["`List<T>`", "`T`", "a `T`"]
        ] }],
        unseen: "`? super B` is the consumer form: `List<? super Integer>` accepts a `List<Number>` and lets you add integers.",
        trick: "Check each option against the call: what exact type is passed? `C<Number>` refuses a `C<Integer>`; `C<?>` and `C<T>` accept it.",
        trap: "`ComplexNumber<Object>` is not even a legal type when the class says `T extends Number`."
      },
      {
        id: "gn-declare", concept: ["type-param-scope"], title: "Declaring a type letter",
        idea: "A method may use `T` only if the class declares it, or `<T>` stands before the return type.",
        spot: ["`public static boolean f(T ob)`", "a `static` method in a non-generic class", "`<?>` before the return type"],
        code: R`// ok: T is declared
static <T extends S> boolean f(T o)
// ok: no letter needed
static boolean f(S o)
// error: T is unknown
static boolean f(T o)`,
        keys: [["`static`", "belongs to the class; it cannot use the class's `T`"], ["`<T>`", "the declaration: goes before the return type"]],
        ex: [
          { top: R`class U { static boolean f(T x) { return true; } }`, code: R`U.f(1);`, out: "", error: "cannot find symbol" },
          { top: R`class U {
  static <T> int f(T x) { return x.sum(); } }`, code: R`U.f(1);`, out: "", error: "cannot find symbol", note: "An unbounded `T` has only the methods of `Object`." }
        ],
        trick: "Two checks per option: is the letter declared, and does its bound give the methods the body calls?",
        trap: "`<T> boolean f(T ob)` declares the letter, but `ob.sum()` still fails: `T` has no bound."
      },
      {
        id: "gn-box", concept: ["generic-container"], title: "A generic class around a map",
        idea: "Replace `T` by the type argument written in `main`, then trace the map like any other.",
        spot: ["`class Board<T extends Shape>`", "`private Map<String, T> m`", "`containsKey` before `get`"],
        code: R`class Board<T extends Shape> {
  Map<String, T> m = new HashMap<>();
  void add(String k, T v) {
    m.put(k, v);
  }
}`,
        keys: [["`T` inside the class", "usable by fields and instance methods"], ["`Board<Shape>`", "any `Shape` object may be added"]],
        ex: [
          { top: R`class Board<T> {
  private Map<String, T> m = new HashMap<>();
  void add(String k, T v) { m.put(k, v); }
  T get(String k) { return m.get(k); }
}`, code: R`Board<Number> b = new Board<>();
b.add("a", 1); b.add("a", 2.5);
System.out.println(b.get("a") + " " + b.get("z"));`, out: "2.5 null" }
        ],
        trick: "A `T extends Shape` field may call `Shape` methods; a variable of type `Shape` may hold any implementation.",
        trap: "A missing key gives `null`, not an error. The error comes only if you then call a method on it."
      }
    ]
  };

  var DISPATCH_SVG = '<svg viewBox="0 0 320 186" role="img" aria-label="Method lookup: the reference type Dancer decides which signature is allowed; at run time the search starts at the object class StreetDancer and goes up">' + HEAD
    + box(8, 8, 142, 40, "s-hot") + txt(79, 24, "Dancer d", "s-code") + txt(79, 40, "1. compile time", "s-mut")
    + box(170, 8, 142, 40, "s-box") + txt(241, 24, "new StreetDancer()", "s-code") + txt(241, 40, "2. run time", "s-mut")
    + arrow("M150 28L168 28")
    + box(8, 66, 142, 54, "s-hot") + txt(79, 84, "is perform(String)", "s-code") + txt(79, 99, "declared in Dancer?") + txt(79, 113, "no: compile error", "s-mut")
    + box(170, 66, 142, 40, "s-box") + txt(241, 82, "StreetDancer", "s-code") + txt(241, 98, "look here first", "s-mut")
    + arrow("M241 106L241 134")
    + box(170, 138, 142, 40, "s-box") + txt(241, 154, "Dancer", "s-code") + txt(241, 170, "else go up", "s-mut") + "</svg>";

  A.cheat["oop-dispatch"] = {
    lookup: [
      ["`Parent p = new Child();` then `p.method()`", "Written type decides what compiles; object decides which override runs", "run", "oo-dispatch"],
      ["`p.childOnlyMethod()` through a parent reference", "Not declared in the written type: compilation error", "compile", "oo-dispatch"],
      ["`Object[] a`, \"fill `LINE 1`\" to call a method", "Cast to the type all elements share", "compile", "oo-cast"],
      ["A cast to the wrong related class", "Compiles, then `ClassCastException`", "run", "oo-cast"],
      ["`private class` returned by a public method", "Outside, use it only through a visible type", "compile", "oo-inner"],
      ["\"fill `LINE-1`\" in a child constructor", "`super(...)` as the first statement", "compile", "oo-ctor"],
      ["Two interfaces, `default` and `static` methods", "`default` is inherited; `static` needs the interface name", "compile", "oo-iface"],
      ["Overriding a `final` method", "Compilation error", "compile", "oo-final"],
      ["`equals(Object obj)` body, `toString()`", "`instanceof`, cast, compare", "compile", "oo-object"],
      ["`new Driver(this)` and a later call back", "The stored reference is the same object", "run", "oo-abstract"]
    ],
    cards: [
      {
        id: "oo-dispatch", concept: ["overload-override", "dispatch", "static-type"], title: "Dynamic dispatch",
        idea: "The reference type decides what compiles; the object type decides which overridden method runs.",
        spot: ["`Dancer d = new StreetDancer();`", "same method name in parent and child", "\"runtime error due to ambiguity\" as an option"],
        code: R`Parent p = new Child();
// m must be declared for Parent;
// Child's body runs if overridden
p.m();`,
        keys: [["static type", "the written type of the variable"], ["dynamic type", "the class after `new`"], ["override", "same name and parameters in a child"], ["overload", "same name, different parameters"]],
        ex: [
          { top: R`class Dancer {
  void perform() { say("D"); }
  void perform(String s) { say("D " + s); }
  void say(String s) { System.out.println(s); } }
class Street extends Dancer {
  @Override
  void perform(String s) { say("S " + s); } }`, code: R`Dancer d = new Street();
d.perform();
d.perform("hop");`, out: "D\nS hop" },
          { top: R`class A {}
class B extends A { void only() {} }`, code: R`A a = new B();
a.only();`, out: "", error: "cannot find symbol", note: "The object is a `B`, but the compiler only sees `A`." }
        ],
        svg: DISPATCH_SVG,
        tables: [
          { title: "Overloading against overriding", head: ["", "Overloading", "Overriding"], rows: [
            ["Parameters", "different", "identical"], ["Chosen", "at compile time", "at run time"], ["Chosen by", "written types", "object's class"]
          ] },
          { title: "What follows the object, and what follows the written type", head: ["Member", "Resolved by", "When"], rows: [
            ["instance method", "object's class", "run time"], ["field", "written type", "compile time"], ["`static` method", "written type", "compile time"], ["`private` method", "the class it is in", "compile time"]
          ] }
        ],
        unseen: "Fields and `static` methods are hidden, not overridden: through a `Parent` reference you get the parent's.",
        trick: "Check the reference type first for compilation. Only then trace the output from the object's class.",
        trap: "There is no \"runtime ambiguity\" between a parent method and its override. Cross that option out."
      },
      {
        id: "oo-cast", concept: ["downcast-iface", "instanceof"], title: "Casting and instanceof",
        idea: "A cast changes only how the compiler sees the object, never the object itself.",
        spot: ["`private Object[] arr = {new Phone(), new Laptop()}`", "\"fill in place of `LINE 1`\"", "a `String` mixed into the array"],
        code: R`// cast to the shared type
((Computable) a[i]).compute();
// or guard first
if (a[i] instanceof Operable)
    ((Operable) a[i]).operate();`,
        keys: [["`(T) x`", "allowed if `x` might be a `T`; checked when run"], ["`instanceof`", "`false` for `null` and for a non-matching object"], ["upcast", "child to parent: automatic"]],
        ex: [
          { top: R`interface Op { void go(); }
class Robot implements Op {
  public void go() { System.out.println("R"); } }`, code: R`Object[] a = { new Robot(), "text" };
for (Object o : a)
    if (o instanceof Op) ((Op) o).go();
((Op) a[1]).go();`, out: "R", throws: "ClassCastException" },
          { code: R`Object[] a = { "x" };
a[0].compute();`, out: "", error: "cannot find symbol", note: "`Object` has no `compute()`." }
        ],
        tables: [{ title: "Options for an `Object[]` holding a `Phone` and a `Laptop`", head: ["Line", "Result"], rows: [
          ["`a[i].compute()`", "compilation error"], ["`((Computable) a[i]).compute()`", "works for both"], ["`((Phone) a[i]).compute()`", "`ClassCastException` on the `Laptop`"]
        ] }],
        trick: "Pick the cast to the interface or parent that every element has. A guard is needed if one element has neither.",
        trap: "A wrong downcast is not a compilation error when the types are related. It compiles and fails while running."
      },
      {
        id: "oo-inner", concept: ["private-inner"], title: "Private inner classes",
        idea: "Outside the class you cannot name a private inner class, but you can use its object through a visible type.",
        spot: ["`private class Novel extends Book`", "`public Animal createAnimal()`", "`getIterator()` returning an interface"],
        code: R`Animal a = zoo.createAnimal();
a.makeSound();
// cast only to a visible type
((Book) it.getNextBook()).read();`,
        keys: [["`private class`", "its name works only inside the outer class"], ["public method", "may hand out the object as an interface or parent"]],
        ex: [
          { top: R`interface Animal { void sound(); }
class Zoo {
  private class Bird implements Animal {
    public void sound() {
      System.out.println("chirp"); } }
  Animal make() { return new Bird(); }
}`, code: R`Zoo z = new Zoo();
z.make().sound();`, out: "chirp" },
          { top: R`class Zoo { private class Bird {}
  Object make() { return new Bird(); } }`, code: R`Zoo.Bird b = (Zoo.Bird) new Zoo().make();`, out: "", error: "private access" }
        ],
        tables: [{ title: "Typical options, called from another class", head: ["Option", "Compiles?"], rows: [
          ["`zoo.createAnimal().makeSound()`", "Yes"], ["`Animal a = zoo.createAnimal();`", "Yes"], ["`zoo.makeSound()`", "No: `Zoo` has no such method"], ["`Animal a = zoo;`", "No: `Zoo` is not an `Animal`"], ["`(Novel) it.getNextBook()`", "No: private name"]
        ] }],
        trick: "Cross out every option that writes the private class's name. Then check the receiver really has the method.",
        trap: "`getNextBook()` returns `Object`, so calling `read()` on it directly does not compile."
      },
      {
        id: "oo-ctor", concept: ["ctor-chain"], title: "Constructor chaining",
        idea: "Every constructor first builds the parent part, then runs its own lines.",
        spot: ["`public Planet(String n, String t)`", "private fields in the parent", "`super.toString()`"],
        code: R`Child(String n, String t) {
    super(n);       // first line
    this.type = t;
}`,
        keys: [["`super(...)`", "calls a parent constructor"], ["`this(...)`", "calls another constructor of this class"], ["`private` field", "the child cannot assign it directly"]],
        ex: [
          { top: R`class P { P() { System.out.println("P"); } }
class C extends P {
  C() { this(1); System.out.println("C()"); }
  C(int x) { System.out.println("C(int)"); } }`, code: R`new C();`, out: "P\nC(int)\nC()", note: "The hidden `super()` sits in `C(int)`, so the parent runs first." },
          { top: R`class P { P(String n) {} }
class C extends P { C() {} }`, code: R`new C();`, out: "", error: "cannot be applied to given types", note: "No `super(...)` written, so Java adds `super()`, which does not exist." }
        ],
        trick: "Follow `this(...)` and `super(...)` up to the top, then read the printed lines on the way down.",
        trap: "`CelestialBody(n);` or `super.CelestialBody(n);` is not how a parent constructor is called."
      },
      {
        id: "oo-iface", concept: ["iface-static-default", "class-wins"], title: "default and static in interfaces",
        idea: "A `default` method is inherited by objects; a `static` one stays with the interface name.",
        spot: ["`public default void deliver()`", "`Deliverable.status()`", "a class that both `extends` and `implements`"],
        code: R`obj.track();        // default
Trackable.status(); // static
// class method beats a default`,
        keys: [["`default`", "a method with a body, may be overridden"], ["`static`", "not inherited from an interface"], ["`public`", "interface methods are public; an implementing method must be too"], ["`A.super.m()`", "runs `A`'s default from inside the class"]],
        ex: [
          { top: R`interface Dev {
  default void start() { p("dev"); }
  static void p(String s) {
    System.out.println(s); } }
class Machine {
  public void start() { Dev.p("mc"); } }
class Robot extends Machine implements Dev {}`, code: R`new Robot().start();
Dev d = new Robot();
d.start();`, out: "mc\nmc" },
          { top: R`interface A { default void m() {} }
interface B { default void m() {} }
class C implements A, B {}`, code: R`new C();`, out: "", error: "unrelated defaults" }
        ],
        tables: [{ title: "Two sources of the same method", head: ["Sources", "Winner"], rows: [
          ["superclass method and `default`", "the superclass"], ["two unrelated `default`s", "error until the class overrides"], ["sub-interface and its parent", "the sub-interface"]
        ] }],
        trick: "Check the written type first: `Deliverable o1` cannot call a method that only `Trackable` declares.",
        trap: "A class method and a `default` with the same name are not a conflict. The class method wins."
      },
      {
        id: "oo-final", concept: ["final-private"], title: "final and private",
        idea: "`final` forbids overriding; `private` hides the member from every other class.",
        spot: ["`public final int f()`", "\"which statement is FALSE\"", "`private static` field used in a child"],
        code: R`final void m()  // no override
final class C   // no subclass
private int x;  // this class only`,
        keys: [["`final` variable", "assigned once"], ["`private`", "not visible in subclasses"], ["`static`", "one per class, not per object"], ["`protected`", "package, plus subclasses"], ["no modifier", "package only"], ["`public`", "everywhere"]],
        ex: [
          { top: R`class A { final int f() { return 1; } }
class B extends A { int f() { return 2; } }`, code: R`new B();`, out: "", error: "overridden method is final" },
          { top: R`class A { private String who() { return "A"; }
  String ask() { return who(); } }
class B extends A { String who() { return "B"; } }`, code: R`System.out.println(new B().ask());`, out: "A", note: "`who()` in `A` is private, so `B` did not override it." }
        ],
        trick: "Test each statement alone: parent reference to child object is fine; child reference to parent object never compiles.",
        trap: "A `private static` field of the parent cannot be read by name in the child."
      },
      {
        id: "oo-object", concept: ["tostring", "equals-cast"], title: "toString and equals",
        idea: "Both override methods of `Object`, so the header must match exactly.",
        spot: ["`System.out.println(obj)`", "`public boolean equals(Object obj)`", "\"fill the `CODE SEGMENT`\""],
        code: R`public String toString() {...}
public boolean equals(Object o) {
  if (!(o instanceof Module))
    return false;
  Module m = (Module) o;
  return id == m.id;
}`,
        keys: [["`println(obj)`", "calls `obj.toString()`"], ["`Object o`", "the only parameter type that overrides"], ["`public`", "may not be weakened"]],
        ex: [
          { top: R`class M { int id = 1;
  public boolean equals(M o) {
    return id == o.id; } }`, code: R`M a = new M(), b = new M();
Object c = b;
System.out.println(a.equals(b));
System.out.println(a.equals(c));`, out: "true\nfalse", note: "`equals(M)` is an overload; the `Object` argument uses identity." },
          { top: R`class L { String toString() { return "L"; } }`, code: R`System.out.println(new L());`, out: "", error: "weaker access privileges" }
        ],
        trick: "`o.field` before a cast does not compile; `M m = o;` without a cast does not compile either.",
        trap: "A `toString` that returns `void` or takes a parameter is not an override."
      },
      {
        id: "oo-abstract", concept: ["abstract-class", "callback"], title: "Abstract classes and callbacks",
        idea: "An abstract class may hold finished methods; you just cannot create it directly.",
        spot: ["`abstract class Sensor`", "`super.showData();`", "`new Driver(this)`"],
        code: R`abstract class S {
  abstract void f(); // no body
  void show() { }    // has a body
}`,
        keys: [["`abstract` method", "a child must supply it, or be abstract too"], ["`abstract` class", "no `new`"], ["`super.m()`", "the parent's version"], ["`this`", "the current object, can be passed on"]],
        ex: [
          { top: R`interface Call { void done(); }
class Driver {
  Call c; Driver(Call c) { this.c = c; }
  void go() {
    System.out.println("ride"); c.done(); } }
class Rider implements Call {
  void book() { new Driver(this).go(); }
  public void done() {
    System.out.println("arrived"); } }`, code: R`new Rider().book();`, out: "ride\narrived" },
          { top: R`abstract class S { abstract void f(); }
class T extends S {}`, code: R`new T();`, out: "", error: "does not override abstract method" }
        ],
        tables: [{ title: "Abstract class against interface", head: ["", "Abstract class", "Interface"], rows: [
          ["How many", "one `extends`", "many `implements`"], ["Instance fields", "yes", "no, constants only"], ["Constructor", "yes", "no"], ["`new`", "no", "no"]
        ] }],
        trick: "For a callback, follow the stored reference: it is the very object that passed `this`.",
        trap: "A child of an abstract class need not override its finished methods."
      }
    ]
  };

  var TREE_SVG = '<svg viewBox="0 0 320 190" role="img" aria-label="Exception hierarchy: Throwable has Error and Exception. RuntimeException under Exception is unchecked, the rest of Exception is checked">' + HEAD
    + box(110, 6, 100, 28, "s-box") + txt(160, 24, "Throwable", "s-code")
    + arrow("M82 54L130 36") + arrow("M236 54L190 36")
    + box(14, 56, 130, 40, "s-err") + txt(79, 72, "Error", "s-code") + txt(79, 88, "unchecked", "s-mut")
    + box(176, 56, 130, 40, "s-hot") + txt(241, 72, "Exception", "s-code") + txt(241, 88, "checked", "s-mut")
    + arrow("M82 126L70 98") + arrow("M241 126L241 98")
    + box(6, 128, 150, 40, "s-err") + txt(81, 144, "AssertionError", "s-code") + txt(81, 160, "not an Exception", "s-mut")
    + box(168, 128, 148, 54, "s-err") + txt(242, 144, "RuntimeException", "s-code") + txt(242, 160, "unchecked:", "s-mut") + txt(242, 175, "NPE, arithmetic...", "s-mut") + "</svg>";

  A.cheat.exceptions = {
    lookup: [
      ["Two calls in one `try`, the first one throws", "The rest of the `try` is skipped", "run", "ex-flow"],
      ["`catch (Exception e)` written before a child type", "Compilation error: already caught", "compile", "ex-flow"],
      ["`class X extends RuntimeException`", "Unchecked: no `throws` or `catch` demanded", "compile", "ex-checked"],
      ["`class X extends Exception` thrown without `throws`", "Compilation error: unreported exception", "compile", "ex-checked"],
      ["`throw e;` inside a `catch`", "Goes to the caller, not to the next `catch`", "run", "ex-chain"],
      ["`ne.initCause(ie)` then `getCause()`", "Outer message, then the inner one", "run", "ex-chain"],
      ["`super(str)` in your exception class", "That text is what `getMessage()` returns", "run", "ex-custom"],
      ["\"first assert that throws\", `java -ea`", "Walk execution order, not line order", "run", "ex-assert"],
      ["`java -ea:Name Test`", "Assertions on in that one class only", "run", "ex-flags"]
    ],
    cards: [
      {
        id: "ex-flow", concept: ["try-abort"], title: "Throw, catch, skip",
        idea: "A throw abandons the rest of the `try`, runs the first fitting `catch`, then goes on after the statement.",
        spot: ["`ap1.validate(); ap2.validate();` in one `try`", "`catch (Exception e)`", "\"what is the output\""],
        code: R`try {
    a();            // throws
    b();            // never runs
} catch (MyException e) {
    handle();       // first fit only
}
next();             // runs`,
        keys: [["`catch (T e)`", "fits a `T` or any subclass"], ["`finally`", "runs whether or not something was thrown"]],
        ex: [
          { code: R`try {
  System.out.println("a");
  Object o = 1 / 0;
  System.out.println("skipped");
} catch (ArithmeticException e) {
  System.out.println("caught");
}
System.out.println("after");`, out: "a\ncaught\nafter" },
          { code: R`try { throw new java.io.IOException(); }
catch (Exception e) {}
catch (java.io.IOException e) {}`, out: "", error: "has already been caught" }
        ],
        unseen: "`finally` runs even when the `try` or `catch` has a `return`: it executes just before the method really returns.",
        trick: "Find the first line that throws, cross out the rest of that `try`, then pick the first `catch` that fits.",
        trap: "After the handler, control does not jump back into the `try`."
      },
      {
        id: "ex-checked", concept: ["checked-unchecked"], title: "Checked or unchecked",
        idea: "The compiler forces you to deal with a checked exception; an unchecked one it ignores.",
        spot: ["`extends RuntimeException`", "`extends Exception`", "`throws` missing from a header"],
        code: R`// checked
class A extends Exception {}
// unchecked
class B extends RuntimeException {}
void f() throws A { throw new A(); }`,
        keys: [["checked", "must be caught or declared with `throws`"], ["`throw`", "throws an object, now"], ["`throws`", "in the header: this may escape"]],
        ex: [
          { top: R`class Bad extends RuntimeException {
  Bad(String m) { super(m); } }`, code: R`try { throw new Bad("range"); }
catch (Bad e) {
  System.out.println(e.getMessage()); }`, out: "range" },
          { top: R`class Low extends Exception {}`, code: R`throw new Low();`, out: "", error: "unreported exception" }
        ],
        svg: TREE_SVG,
        tables: [{ title: "Checked against unchecked", head: ["Kind", "Extends", "Catch or `throws`"], rows: [
          ["checked", "`Exception`", "required"], ["unchecked", "`RuntimeException` or `Error`", "optional"]
        ] }],
        trick: "Read the `extends` line first. Under `RuntimeException`, no `throws` clause is needed anywhere.",
        trap: "Unchecked does not mean uncatchable: a `catch` for it works normally."
      },
      {
        id: "ex-chain", concept: ["rethrow", "chaining"], title: "Rethrow and chain",
        idea: "A rethrown object travels to the caller; a chained one carries the first exception inside it.",
        spot: ["`throw e;` in a `catch`", "`ne.initCause(ie)`", "`se.getCause().getMessage()`"],
        code: R`catch (Inner ie) {
  var ne = new Outer("outer text");
  ne.initCause(ie);
  throw ne;  // caller sees Outer
}`,
        keys: [["`initCause(t)`", "stores `t` as the cause, once only"], ["`getCause()`", "the stored object, or `null`"], ["`getMessage()`", "the text of that object only"]],
        ex: [
          { top: R`class T {
  static void f() {
    try { Object o = 1 / 0; }
    catch (ArithmeticException e) {
      System.out.println("in f"); throw e; } } }`, code: R`try { T.f(); }
catch (Exception e) {
  System.out.println("in main"); }`, out: "in f\nin main" },
          { code: R`var outer = new RuntimeException("outer");
outer.initCause(new Exception("inner"));
System.out.println(outer.getMessage());
System.out.println(outer.getCause().getMessage());`, out: "outer\ninner" }
        ],
        trick: "Draw the call stack. A `throw` inside `catch` leaves that whole `try` statement and looks one level up.",
        trap: "`getCause().getMessage()` throws `NullPointerException` when no cause was stored."
      },
      {
        id: "ex-custom", concept: ["custom-exception"], title: "Your own exception class",
        idea: "Your class is an ordinary class; pass the text to `super` or `getMessage()` is `null`.",
        spot: ["`class SelectionException extends Exception`", "`super(str)`", "two players or objects checked in turn"],
        code: R`class Low extends Exception {
    Low(String m) { super(m); }
}
throw new Low("low score");`,
        keys: [["`super(m)`", "hands the message to `Exception`"], ["`this.name`", "printed before a throw still shows"]],
        ex: [
          { top: R`class Low extends Exception {
  Low(String m) { super(m); } }
class P {
  static void pick(String n, int r) throws Low {
    System.out.println("Hi " + n);
    if (r < 300) throw new Low(n + " is low"); } }`, code: R`try { P.pick("A", 340); P.pick("B", 295); }
catch (Low e) {
  System.out.println(e.getMessage()); }`, out: "Hi A\nHi B\nB is low" },
          { top: R`class Quiet extends Exception {
  Quiet(String m) {} }`, code: R`System.out.println(new Quiet("x").getMessage());`, out: "null" }
        ],
        trick: "Keep the prints that happen before the `throw`; they stay in the output.",
        trap: "If the first call throws, the second call in the same `try` never starts."
      },
      {
        id: "ex-assert", concept: ["assert-first-fail", "assert-order-null"], title: "The first false assert",
        idea: "With assertions on, the first `assert` that runs and is false stops the program.",
        spot: ["\"first assert statement that throws\"", "`java -ea AssertTest`", "`assert` both in `main` and in a method"],
        code: R`assert condition : message;
// false -> AssertionError(message)`,
        keys: [["`-ea`", "enable assertions"], ["`: message`", "worked out only when the condition is false"]],
        ex: [
          { top: R`class V { static void check(int a) {
  assert a > 0 : "in method"; } }`, code: R`int a = -10;
System.out.println("start");
assert a != 0 : "line 3";
V.check(a);`, run: "-ea", out: "start", throws: "AssertionError: in method" },
          { code: R`String s = "", p = null;
assert s != null : "name";
assert p.length() == 10 : "ten digits";
assert p != null : "phone";`, run: "-ea", out: "", throws: "NullPointerException" }
        ],
        trick: "Run the program in your head from `main`; test each `assert` as you reach it, even inside called methods.",
        trap: "An empty string is not `null`. And `p.length()` on `null` throws `NullPointerException` before the later `p != null` check."
      },
      {
        id: "ex-flags", concept: ["assert-enable"], title: "Which assertions are on",
        idea: "Assertions are off unless the launch command turns them on, class by class if you like.",
        spot: ["`java -ea:AssertNonZero AssertionTest`", "two classes, each with an `assert`"],
        code: R`java Test            // all off
java -ea Test        // all on
java -ea:A Test      // only class A
java -ea -da:A Test  // all but A`,
        keys: [["`-ea`", "enable"], ["`-da`", "disable"], ["`AssertionError`", "an `Error`, not an `Exception`"]],
        ex: [
          { top: R`class Pos { static boolean ok(int a) {
  assert a > 0 : "pos"; return true; } }
class NonZero { static boolean ok(int b) {
  assert b != 0 : "zero"; return true; } }`, code: R`if (Pos.ok(-1) && NonZero.ok(0))
  System.out.println("done");`, run: "-ea:NonZero", out: "", throws: "AssertionError: zero" },
          { code: R`assert 1 > 2 : "never checked";
System.out.println("runs");`, out: "runs" }
        ],
        trick: "Tick the classes the flag switches on. Delete every `assert` in the other classes before tracing.",
        trap: "A flag written after the class name is only a program argument: assertions stay off."
      }
    ]
  };

  var PIPE_SVG = '<svg viewBox="0 0 320 120" role="img" aria-label="Each element travels through map, then filter, then forEach before the next element starts">' + HEAD
    + [["red", 4], ["map", 84], ["filter", 164], ["forEach", 244]].map(function (p) { return box(p[1], 10, 66, 30, p[0] === "red" ? "s-hot" : "s-box") + txt(p[1] + 33, 29, p[0], "s-code"); }).join("")
    + arrow("M71 25L82 25") + arrow("M151 25L162 25") + arrow("M231 25L242 25")
    + txt(160, 62, '"red" → 3 → odd: dropped', "s-code") + txt(160, 82, '"blue" → 4 → even: printed', "s-code")
    + txt(160, 108, "one element at a time, the whole chain", "s-mut") + "</svg>";

  A.cheat["streams-lambdas"] = {
    lookup: [
      ["`filter` against `map` with a condition", "`filter` keeps elements; `map` replaces them with `true` / `false`", "compile", "st-filter"],
      ["`map` then `filter`, \"what will the output be\"", "Push one element through every step", "run", "st-order"],
      ["\"same output as the CODE BLOCK\"", "Compare the values and their order, not the code", "run", "st-order"],
      ["`Stream.iterate(e, f)` with `filter` and `limit`", "Endless: something must stop the pulling", "run", "st-iterate"],
      ["`takeWhile` / `dropWhile`", "Cut once, at the first failure", "run", "st-take"],
      ["`.count()` or no ending step", "Only an ending step makes anything run", "run", "st-end"],
      ["\"define `Filter`\" for a lambda", "An interface with exactly one abstract method", "compile", "st-func"]
    ],
    cards: [
      {
        id: "st-filter", concept: ["filter-vs-map"], title: "filter or map",
        idea: "`filter` decides who stays; `map` changes what each one is.",
        spot: ["\"print the names of teachers between 2 and 4\"", "a condition inside `map`", "`i.name` after the step"],
        code: R`.filter(t -> t.exp >= 2) // same type
.map(t -> t.exp >= 2)    // booleans
.map(t -> t.name)        // names`,
        keys: [["`Predicate`", "element to `boolean`: for `filter`"], ["`Function`", "element to a new value: for `map`"], ["`&&`", "same as two `filter`s in a row"]],
        ex: [
          { code: R`Stream.of(1, 2, 3)
  .map(n -> n > 1)
  .forEach(System.out::println);`, out: "false\ntrue\ntrue" },
          { top: R`record T(String name, int exp) {}`, code: R`Stream.of(new T("A", 3))
  .map(t -> t.exp() > 2)
  .forEach(t -> System.out.println(t.name()));`, out: "", error: "cannot find symbol", note: "After `map` the elements are `Boolean`, which has no name." }
        ],
        tables: [{ title: "Four options for a range check", head: ["Steps", "Works?"], rows: [
          ["`filter(a && b)`", "Yes"], ["`filter(a).filter(b)`", "Yes"], ["`map(a && b)`", "No: not a `Teacher` any more"], ["`filter(a).map(b)`", "No: same reason"]
        ] }],
        trick: "Write the element type after every step. If a later step reads a field, no earlier step may have been a `map` to something else.",
        trap: "`map` with a test never removes anything: it prints `true` and `false`."
      },
      {
        id: "st-order", concept: ["pipeline-order", "equivalent"], title: "One element at a time",
        idea: "Each element goes through the whole chain before the next one starts.",
        spot: ["`.map(...).filter(...).forEach(...)`", "`skip` or `limit` in the middle", "\"same output as\""],
        code: R`source             // List.stream()
  .map(...)        // middle steps
  .filter(...)
  .forEach(...);   // one ending step`,
        keys: [["`skip(k)`", "drops the first `k` that arrive"], ["`limit(k)`", "passes at most `k`"], ["`Stream.of`, `Arrays.stream`", "other sources of the same stream"]],
        ex: [
          { code: R`Stream.of("red", "blue")
  .map(s -> { System.out.println("m " + s);
              return s.length(); })
  .filter(n -> n % 2 == 0)
  .forEach(n -> System.out.println("got " + n));`, out: "m red\nm blue\ngot 4" },
          { code: R`Stream.of(1, 2, 3, 4)
  .filter(n -> n % 2 == 0).skip(1)
  .map(n -> n * 10)
  .forEach(System.out::println);`, out: "40" }
        ],
        svg: PIPE_SVG,
        trick: "Make a column per step and push one value across. For equivalence, compare the printed values only.",
        trap: "Swapping `skip` or `limit` with `filter` changes which elements are counted."
      },
      {
        id: "st-iterate", concept: ["iterate-limit"], title: "iterate and limit",
        idea: "The two-argument `iterate` never ends by itself: something after it must stop asking.",
        spot: ["`Stream.iterate(50, p -> p - 5)`", "`.limit(4)` after `filter`", "\"which statements can count\""],
        code: R`iterate(e, f)        // endless
iterate(e, test, f)  // stops itself
.limit(k)            // stops after k`,
        keys: [["`e`", "the first element"], ["`f`", "makes the next from the last"], ["`test`", "checked before each element, the first too"]],
        ex: [
          { code: R`Stream.iterate(50, p -> p - 5)
  .map(p -> p * 2)
  .filter(p -> p % 4 == 0)
  .limit(4)
  .forEach(p -> System.out.print(p + " "));`, out: "100 80 60 40 " },
          { code: R`System.out.println(
  Stream.iterate(50, n -> n < 100, n -> n + 1)
    .filter(n -> n % 2 != 0).count());`, out: "25" }
        ],
        tables: [{ title: "Does it finish?", head: ["Shape", "Ends?"], rows: [
          ["`iterate(e, f).count()`", "No"], ["`iterate(e, f).filter(p).count()`", "No"], ["`iterate(e, f).limit(k).filter(p)`", "Yes"], ["`iterate(e, test, f)`", "Yes, when `test` fails"]
        ] }],
        trick: "`limit` counts what reaches it. Before `filter` it counts raw values; after `filter` it counts survivors.",
        trap: "`filter` cannot end an endless stream, even when no later value could ever pass."
      },
      {
        id: "st-take", concept: ["take-vs-filter", "take-drop"], title: "takeWhile and dropWhile",
        idea: "Both cut the stream once, at the first element that fails the test.",
        spot: ["`.takeWhile(n -> n % 2 == 0)`", "`.dropWhile(...)`", "an option using `filter` instead"],
        code: R`takeWhile(p) // front run that passes
dropWhile(p) // all after that run
filter(p)    // every one that passes`,
        keys: [["first failure", "the cut point; later passes do not matter"], ["`skipWhile`", "not a Java stream method"]],
        ex: [
          { code: R`var in = List.of(10, 20, 25, 30);
in.stream().takeWhile(n -> n % 2 == 0)
  .forEach(n -> System.out.print(n + " "));
System.out.println();
in.stream().dropWhile(n -> n % 2 == 0)
  .forEach(n -> System.out.print(n + " "));`, out: "10 20 \n25 30 " },
          { code: R`System.out.println(Stream.iterate(1, n -> n + 2)
  .map(n -> n * n)
  .takeWhile(n -> n < 81)
  .count());`, out: "4" }
        ],
        trick: "Draw a line before the first element that fails. `takeWhile` is the left side, `dropWhile` the right.",
        trap: "`dropWhile` keeps later elements that pass the test: it dropped only the front run."
      },
      {
        id: "st-end", concept: ["foreach-count"], title: "Ending a pipeline",
        idea: "Middle steps only describe work; the ending step makes it happen and gives the result.",
        spot: ["`var n = list.stream().filter(...).count();`", "\"generates compiler error at LINE 2\"", "no output expected"],
        code: R`long n = s.filter(p).count();
s.forEach(System.out::println);`,
        keys: [["`count()`", "returns a `long`"], ["`forEach`", "returns nothing"], ["`var`", "takes the type of the right-hand side"]],
        ex: [
          { code: R`var s = Stream.of(1000, 600, 1200, 900)
  .peek(x -> System.out.println("saw " + x));
System.out.println("built");
System.out.println(
  s.filter(x -> x > 900).count());`, out: "built\nsaw 1000\nsaw 600\nsaw 1200\nsaw 900\n2" },
          { code: R`var s = Stream.of(1, 2);
s.count();
s.count();`, out: "", throws: "IllegalStateException", note: "A stream can be consumed only once." }
        ],
        trick: "`>` is strict: an amount equal to the limit is not counted.",
        trap: "Without an ending step the lambdas never run, so nothing is printed from them."
      },
      {
        id: "st-func", concept: ["functional-iface"], title: "What a lambda can fill",
        idea: "A lambda is the body of the one abstract method of an interface.",
        spot: ["\"define `Filter`\"", "`sum(iArr, i -> i % 2 == 0)`", "`Filter<T> pred`"],
        code: R`interface Filter<T> {
    boolean isValid(T a);  // only one
}
Filter<Integer> even =
    i -> i % 2 == 0;`,
        keys: [["`abstract`", "no body; implied inside an interface"], ["`public`", "implied inside an interface"], ["functional interface", "exactly one abstract method"]],
        ex: [
          { top: R`interface Filter<T> { boolean ok(T a); }`, code: R`Filter<Integer> even = i -> i % 2 == 0;
System.out.println(even.ok(4));`, out: "true" },
          { top: R`abstract class Filter {
  abstract boolean ok(int a); }`, code: R`Filter f = i -> true;`, out: "", error: "Filter is not a functional interface" }
        ],
        tables: [{ title: "Can a lambda fill it?", head: ["Declaration", "Answer"], rows: [
          ["interface, one abstract method", "Yes"], ["abstract class, one method", "No"], ["interface, two abstract methods", "No"], ["`interface Filter<T extends Number>`, same bound as the method", "Yes"]
        ] }],
        trick: "Count abstract methods, then check the declaration is an `interface` and its bound fits the method that uses it.",
        trap: "An abstract class with a single method looks right and still cannot take a lambda."
      }
    ]
  };

  var BASE = ["p/A.java", R`package p;
public class A {
  private   void v1() {}
  void v2() {}
  protected void v3() {}
  public    void v4() {}
}`];
  function from(line) { return ["q/B.java", "package q;\npublic class B extends p.A {\n  void t() { " + line + " }\n}"]; }

  A.cheat["packages-access"] = {
    lookup: [
      ["Subclass in another package calls four methods", "Only `protected` and `public` get through", "compile", "pa-sub"],
      ["A non-subclass in another package calls a `protected` method", "Compilation error", "compile", "pa-prot"],
      ["\"which methods can class B and class C access\"", "Fill the table: same package first, then subclass", "compile", "pa-matrix"],
      ["`Parent p = new Child(); p.childMade_public()`", "The written type's level decides", "compile", "pa-static"],
      ["Two classes named `Student` in two packages", "Write the full name `college.Student`", "compile", "pa-names"]
    ],
    cards: [
      {
        id: "pa-sub", concept: ["subclass-access"], title: "What a subclass can use",
        idea: "From another package a subclass gets `public` and `protected`, nothing else.",
        spot: ["`package com.pack2; ... extends A`", "`obj.methodOne(); //LINE 1`", "\"which lines generate compilation errors\""],
        code: R`// A in p, B extends A in q
v1(); // private:   error
v2(); // default:   error
v3(); // protected: ok
v4(); // public:    ok`,
        keys: [["default", "no modifier written: the package only"], ["`protected`", "the package, and subclasses elsewhere"]],
        ex: [
          { files: [BASE, from("v3(); v4();")], code: "", out: "" },
          { files: [BASE, from("v2();")], code: "", out: "", error: "cannot find symbol", note: "`v2` has no modifier, so `B` in another package cannot see it." }
        ],
        trick: "Write each method's modifier next to its call. Outside the package, cross out `private` and blank.",
        trap: "A subclass does not inherit access to package-private members across packages."
      },
      {
        id: "pa-prot", concept: ["protected-nonsub"], title: "protected from outside",
        idea: "`protected` opens the door to subclass code, not to everyone who holds a subclass object.",
        spot: ["`Calculator c = new Calculator(); c.add(3, 4);`", "a second class in the same file as the subclass"],
        code: R`this.add(a, b);   // inside subclass
c.add(3, 4);      // other class:
                  // error`,
        keys: [["subclass code", "may use it through its own type or a child of it"], ["non-subclass", "outside the package: no access"]],
        ex: [
          { files: [["m/M.java", R`package m;
public class M { protected int add() { return 1; } }`], ["t/T.java", R`package t;
class C extends m.M {}
public class T {
  int f() { return new C().add(); }
}`]], code: "", out: "", error: "has protected access" },
          { files: [BASE, from("new p.A().v3();")], code: "", out: "", error: "has protected access", note: "Even a subclass may not use it through a plain `A` object." }
        ],
        trick: "Ask two things: is the calling code inside a subclass, and is the object of that subclass or lower?",
        trap: "A call from a non-subclass fails even though the object was built from the subclass."
      },
      {
        id: "pa-matrix", concept: ["access-matrix"], title: "The four access levels",
        idea: "Each level admits everyone the one before it admits, and more.",
        spot: ["`METHOD-1` to `METHOD-4` on overloads", "class `B` in the same package, `C` in another"],
        code: R`private < (blank) < protected < public`,
        keys: [["`private`", "this class only"], ["blank (default)", "this package"], ["`protected`", "package, plus subclasses"], ["`public`", "everywhere"], ["`static`", "belongs to the class"], ["`final`", "no override, no reassignment"], ["`abstract`", "no body, a child supplies it"]],
        ex: [
          { files: [["p/A.java", R`package p;
public class A { private int x; }`], ["p/Main.java", R`package p;
public class Main { int f() { return new A().x; } }`]], code: "", out: "", error: "has private access" }
        ],
        tables: [{ title: "Who can use it: own class, own package, a subclass elsewhere, any other", head: ["", "class", "pkg", "sub", "any"], rows: [
          ["`private`", "yes", "no", "no", "no"], ["blank", "yes", "yes", "no", "no"], ["`protected`", "yes", "yes", "yes", "no"], ["`public`", "yes", "yes", "yes", "yes"]
        ] }],
        trick: "Same package: everything except `private`. Check that before looking at who extends whom.",
        trap: "No modifier does not mean `public`."
      },
      {
        id: "pa-static", concept: ["static-type-access"], title: "The written type decides access",
        idea: "Permission comes from the declared type; the body that runs comes from the object.",
        spot: ["`TransportUnit unit = new DeliveryTruck();`", "child makes a `private` method `public`"],
        code: R`Unit u = new Truck();
u.getId();     // runs Truck's
u.fuelCost();     // protected in Unit
u.code();         // private in Unit`,
        keys: [["override", "may keep or widen the level, never narrow it"], ["`private` method", "not overridden: the child's is a new method"]],
        ex: [
          { files: [["b/U.java", R`package b;
public class U { private int code() { return 1; } }`], ["v/D.java", R`package v;
public class D extends b.U {
  public int code() { return 2; } }`], ["Main.java", R`public class Main {
  int f() { b.U u = new v.D(); return u.code(); }
}`]], code: "", out: "", error: "has private access" },
          { files: [["Main.java", R`public class Main {
  static class U {
    public String id() { return "U"; } }
  static class D extends U {
    public String id() { return "D"; } }
  public static void main(String[] a) {
    U u = new D(); System.out.println(u.id()); } }`]], main: "Main", code: "", out: "D" }
        ],
        trick: "Look at the left side of the declaration and read that class's modifiers. Ignore the child's for the compile check.",
        trap: "The child printing `public` does not help a call made through the parent type."
      },
      {
        id: "pa-names", concept: ["pkg-names"], title: "Same class name, two packages",
        idea: "A bare name works only when Java can tell which package it means.",
        spot: ["two `Student.java` files", "`var obj1 = new college.Student(...)`", "\"fill in the `CODE BLOCK`\""],
        code: R`var a = new college.Student(...);
dance.Student b = new dance.Student();
Student c;   // no import: unknown`,
        keys: [["full name", "`package.Class`, needs no import"], ["`var`", "takes the type from the right side"], ["`import x.*`", "that package only, not its sub-packages"]],
        ex: [
          { files: [["c/S.java", "package c;\npublic class S {}"], ["d/S.java", "package d;\npublic class S {}"], ["Main.java", "import c.*;\nimport d.*;\npublic class Main { S x; }"]], code: "", out: "", error: "reference to S is ambiguous" },
          { files: [["c/S.java", "package c;\npublic class S {}"], ["Main.java", "public class Main {\n  S x = new c.S();\n}"]], code: "", out: "", error: "cannot find symbol" }
        ],
        unseen: "A single-class import beats a class of your own package, which beats a `*` import.",
        trick: "With no imports in the file, cross out every option that writes the bare class name, on either side.",
        trap: "`Student obj1 = new college.Student(...)` fails because the left side is still a bare name."
      }
    ]
  };

  var CLONE_SVG = '<svg viewBox="0 0 320 236" role="img" aria-label="Shallow clone: the original and the copy both point to one Address object. Deep clone: each points to its own Address object">' + HEAD
    + txt(8, 14, "shallow: super.clone() only", "s-b", "start")
    + box(8, 24, 56, 28, "s-hot") + txt(36, 43, "t1", "s-code") + box(8, 70, 56, 28, "s-hot") + txt(36, 89, "t2", "s-code")
    + box(100, 24, 76, 28, "s-box") + txt(138, 43, "Temple") + box(100, 70, 76, 28, "s-box") + txt(138, 89, "Temple")
    + box(222, 46, 90, 30, "s-err") + txt(267, 65, "one Address")
    + arrow("M64 38L96 38") + arrow("M64 84L96 84") + arrow("M176 38L220 54") + arrow("M176 84L220 68")
    + txt(8, 134, "deep: also clone the field", "s-b", "start")
    + box(8, 144, 56, 28, "s-hot") + txt(36, 163, "t1", "s-code") + box(8, 190, 56, 28, "s-hot") + txt(36, 209, "t2", "s-code")
    + box(100, 144, 76, 28, "s-box") + txt(138, 163, "Temple") + box(100, 190, 76, 28, "s-box") + txt(138, 209, "Temple")
    + box(222, 144, 90, 28, "s-ok") + txt(267, 163, "Address") + box(222, 190, 90, 28, "s-ok") + txt(267, 209, "its copy")
    + arrow("M64 158L96 158") + arrow("M64 204L96 204") + arrow("M176 158L218 158") + arrow("M176 204L218 204") + "</svg>";

  A.cheat.cloning = {
    lookup: [
      ["`b = a;` then change through `b`", "No copy: one object, two names", "run", "cl-alias"],
      ["`super.clone()` only, then change a nested object", "Both see the change", "run", "cl-shallow"],
      ["`c.f = f.clone();` inside `clone()`", "Only that level is separate", "run", "cl-deep"],
      ["`clone()` without `implements Cloneable`", "`CloneNotSupportedException` at run time", "run", "cl-able"],
      ["`clone()` call with no `try` or `throws`", "Compilation error", "compile", "cl-able"],
      ["Subclass object cloned, inherited fields changed", "All fields are copied; class stays the subclass", "run", "cl-inherit"],
      ["`new Dataset(d1)` copying an array field", "Shares the array unless the constructor copies it", "run", "cl-ctor"]
    ],
    cards: [
      {
        id: "cl-alias", concept: ["field-copy"], title: "Alias or copy?",
        idea: "`=` copies the arrow. `clone()` makes a second object and copies each field into it.",
        spot: ["`s2 = s1.clone(); s1.side = 3;`", "`Square s3 = s1;`"],
        code: R`b = a;           // same object
c = a.clone();   // new object
a.side = 3;      // b sees it
                 // c does not`,
        keys: [["alias", "a second name for the same object"], ["`clone()`", "a new object with the same field values"], ["primitive field", "the value itself is copied"]],
        ex: [{ files: [["Main.java", R`public class Main implements Cloneable {
  int side = 5;
  public static void main(String[] x)
      throws CloneNotSupportedException {
    Main a = new Main(), b = a;
    Main c = (Main) a.clone();
    a.side = 3;
    System.out.println(b.side + " " + c.side);
  }
}`]], main: "Main", code: "", out: "3 5" }],
        trick: "Count the objects first: each `new` and each `clone()` makes one. `=` makes none.",
        trap: "`a.area() + c.area()` on numbers adds them. It does not join text."
      },
      {
        id: "cl-shallow", concept: ["shallow-shared"], title: "What a shallow clone shares",
        idea: "The new object gets copies of the fields. A reference field copied is still the same arrow.",
        spot: ["`Temple t = (Temple) super.clone(); return t;`", "`t2.getAddress().setCity(\"Amritsar\")`"],
        code: R`c = (T) super.clone();
c.n = 9;        // c only
c.arr[0] = 9;   // both see it
c.arr = other;  // c only`,
        keys: [["shallow copy", "one new outer object, inner objects shared"], ["`String`", "shared too, but it cannot be changed"]],
        ex: [{ files: [["Main.java", R`public class Main implements Cloneable {
  int[] a = {1}; String s = "old";
  public static void main(String[] x)
      throws CloneNotSupportedException {
    Main m = new Main();
    Main c = (Main) m.clone();
    c.a[0] = 9; c.s = "new";
    System.out.println(m.a[0] + " " + m.s);
  }
}`]], main: "Main", code: "", out: "9 old" }],
        svg: CLONE_SVG,
        tables: [{ title: "Shallow against deep", head: ["", "Shallow", "Deep"], rows: [
          ["Outer object", "new", "new"], ["Primitive fields", "copied", "copied"], ["Arrays, objects", "shared", "copied"], ["How", "`super.clone()`", "also clone each field"]
        ] }],
        trick: "For each changed line ask: did it move a field (`c.f = ...`) or write inside a shared object (`c.f.x = ...`)?",
        trap: "`clone()` does not copy the nested objects."
      },
      {
        id: "cl-deep", concept: ["deep-clone"], title: "Deep cloning, level by level",
        idea: "Only the fields you clone yourself become separate. Everything else stays shared.",
        spot: ["`g.student1 = g.student1.clone();`", "two fields cloned, then one name changed"],
        code: R`T c = (T) super.clone();
c.student = student.clone();
return c;`,
        keys: [["`final` field", "cannot be reassigned in `clone()`: compile error"], ["array of objects", "`arr.clone()` copies the arrows only"]],
        ex: [
          { top: R`class S { String n = "Ram"; }`, code: R`S[] a = { new S() };
S[] b = a.clone();
b[0].n = "Shu";
System.out.println(a[0].n);
b[0] = new S();
System.out.println(a[0].n + " " + b[0].n);`, out: "Shu\nShu Ram" },
          { files: [["Main.java", R`public class Main implements Cloneable {
  final int[] a = {1};
  Main copy() throws CloneNotSupportedException {
    Main c = (Main) clone();
    c.a = a.clone();
    return c;
  }
}`]], code: "", out: "", error: "cannot assign a value to final variable a" }
        ],
        trick: "Draw one box per object. Add a new box only for a `new` or a `clone()` you can point at.",
        trap: "A new array or list is not automatically a deep copy."
      },
      {
        id: "cl-able", concept: ["cloneable-contract"], title: "Cloneable and its exception",
        idea: "`Cloneable` is an empty label. Without it, `Object.clone()` refuses at run time.",
        spot: ["`implements Cloneable` missing from the class line", "`catch (CloneNotSupportedException e)`"],
        code: R`class T implements Cloneable {
  public T clone() throws
    CloneNotSupportedException {
    return (T) super.clone();
  }
}`,
        keys: [["`protected`", "the level of `Object.clone()`: override it as `public` to open it"], ["`public`", "any class may call your `clone()`"], ["checked", "must be caught or declared, else no compile"]],
        ex: [
          { files: [["Main.java", R`public class Main {
  public static void main(String[] x)
      throws CloneNotSupportedException {
    System.out.println("start");
    new Main().clone();
  }
}`]], main: "Main", code: "", out: "start", throws: "CloneNotSupportedException" },
          { files: [["Main.java", R`public class Main implements Cloneable {
  public static void main(String[] x) {
    Object c = new Main().clone();
  }
}`]], code: "", out: "", error: "unreported exception" }
        ],
        tables: [{ title: "What goes wrong, and when", head: ["Missing", "Result"], rows: [
          ["`implements Cloneable`", "exception at run time"], ["`try` or `throws`", "compile error"], ["a `public` override", "compile error from another class"]
        ] }],
        unseen: "No past question asks this on its own, but cloning code in the questions relies on it.",
        trick: "Check the class line for `Cloneable`, then the caller for `try` or `throws`.",
        trap: "A missing `implements Cloneable` compiles fine. It fails when the line runs."
      },
      {
        id: "cl-inherit", concept: ["clone-inherit"], title: "Cloning in a class hierarchy",
        idea: "`super.clone()` copies every field of the real object, inherited ones included.",
        spot: ["`class Instructor extends Person implements Cloneable`", "`i2.name = \"Monika\";`"],
        code: R`Child c2 = c1.clone();
c2.name = "M";   // inherited field
c2.pay = 2;      // own field
// c1 keeps both old values`,
        keys: [["runtime class", "the copy has the same class as the original"], ["`Cloneable` in a parent", "every subclass is `Cloneable` too"]],
        ex: [{ files: [["Main.java", R`public class Main {
  static class P { String name = "T"; }
  static class I extends P implements Cloneable {
    int pay = 1;
    I copy() throws CloneNotSupportedException {
      return (I) clone(); } }
  public static void main(String[] x)
      throws CloneNotSupportedException {
    I a = new I(), b = a.copy();
    b.name = "M"; b.pay = 2;
    System.out.print(a.name+a.pay+b.name+b.pay);
  } }`]], main: "Main", code: "", out: "T1M2" }],
        trick: "Reassigning a `String` or an `int` in the copy never touches the original, wherever the field is declared.",
        trap: "Cloning a subclass object through a parent method still gives a subclass object."
      },
      {
        id: "cl-ctor", concept: ["copy-ctor"], title: "Copy constructors",
        idea: "A copy constructor copies exactly what its body says, and no more.",
        spot: ["`public Dataset(Dataset d) { this.features = d.features; }`", "`Dataset d3 = d1;`"],
        code: R`T(T old) {
  name = old.name;      // safe
  arr = old.arr;        // shared
  arr = old.arr.clone(); // own
}`,
        keys: [["`new T(old)`", "always a new `T` object"], ["`this.x`", "the field of the object being built"]],
        ex: [{ top: R`class D {
  String n = "Cust"; String[] f = {"Age"};
  D() {}
  D(D d) { n = d.n; f = d.f; }
}`, code: R`D a = new D(), b = new D(a);
b.n = "Sales"; b.f[0] = "Pay";
System.out.println(a.n + " " + a.f[0]);`, out: "Cust Pay" }],
        trick: "Read the constructor body line by line and mark each field shared or separate.",
        trap: "A copy constructor does not always make an independent object."
      }
    ]
  };


  var STACK_SVG = '<svg viewBox="0 0 320 168" role="img" aria-label="Stack and heap: the frames of main and update each hold a reference to the same array in the heap. A new array assigned to the parameter moves only that arrow">' + HEAD
    + txt(68, 14, "STACK", "s-mut") + txt(252, 14, "HEAP", "s-mut")
    + box(8, 24, 120, 58, "s-hot") + txt(68, 41, "update frame", "s-b") + txt(68, 57, "return address", "s-mut") + txt(68, 73, "x", "s-code")
    + box(8, 90, 120, 44, "s-hot") + txt(68, 107, "main frame", "s-b") + txt(68, 125, "a", "s-code")
    + box(196, 56, 112, 32, "s-box") + txt(252, 77, "{2, 4, 6}", "s-code")
    + arrow("M76 69L193 66") + arrow("M76 121L193 80")
    + box(196, 118, 112, 32, "s-box s-dash") + txt(252, 139, "new int[3]", "s-code")
    + '<path d="M76 73C140 78 130 134 193 134" class="s-line s-dash" marker-end="url(#cs-ah)"/>'
    + txt(160, 162, "dashed: after x = new int[3]", "s-mut") + "</svg>";

  A.cheat["java-core"] = {
    lookup: [
      ["Nested `do { ... } while (...)` printing lines", "Body runs once before the first test", "run", "jc-loop"],
      ["`update(a)` writes `x[i]` in a loop", "The caller's array changes", "run", "jc-ref"],
      ["Method assigns `x = new int[3]`", "The caller's array is unchanged", "run", "jc-ref"],
      ["\"statements true regarding activation records\"", "One per call: locals, return address, control link", "run", "jc-ref"]
    ],
    cards: [
      {
        id: "jc-loop", concept: ["loops"], title: "Tracing loops",
        idea: "`do` runs the body first and asks afterwards. Counters keep their value unless a line resets them.",
        spot: ["`do { ... do { } while (i < 2); } while (i < 3);`"],
        code: R`do {
  body();      // always runs once
} while (c);   // then tests c
while (c) {    // tests first
  body();
}`,
        keys: [["`while`", "may run zero times"], ["`do ... while`", "runs at least once"], ["shared counter", "an outer variable is not reset by the inner loop"]],
        ex: [{ code: R`int i = 0;
do {
  System.out.print("A ");
  do { System.out.print("B "); i++; }
  while (i < 2);
} while (i < 3);`, out: "A B B A B " }],
        trick: "Write a column for the counter and add a row at every test.",
        trap: "The inner loop's body still runs once when its condition is already false."
      },
      {
        id: "jc-ref", concept: ["array-refs", "activation", "ref-equality", "boxing-cache"], title: "Calls, frames and references",
        idea: "Each call gets its own frame. An array argument copies the arrow, not the array.",
        spot: ["`int[] b = update(a);`", "`a[2] + b[2]`", "\"activation record\", \"control link\""],
        code: R`f(a);          // x gets a copy of a
x[0] = 9;      // caller sees it
x = new int[3];// caller does not`,
        keys: [["activation record", "one per call, on the stack: locals, return address, control link"], ["control link", "points to the caller's record"], ["`static`", "needs no object: `main` can call it directly"]],
        ex: [{ top: R`class T {
  static int[] up(int[] x) {
    x[0] += 3;
    int[] kept = x;
    x = new int[] {0};
    return kept; } }`, code: R`int[] a = {2}, b = T.up(a);
System.out.println(a[0] + b[0]);`, out: "10" }],
        svg: STACK_SVG,
        tables: [{ title: "`==` against `.equals()`", head: ["Compare", "`==`", "`equals`"], rows: [
          ["two literals `\"hi\"`", "true", "true"], ["`new String(\"hi\")` twice", "false", "true"], ["`Integer` 100, 100", "true", "true"], ["`Integer` 1000, 1000", "false", "true"]
        ] }],
        unseen: "The `==` table: literals share one pooled `String`, and boxed values from -128 to 127 are cached. Outside that range do not rely on `==`.",
        trick: "Draw frames on the left and objects on the right. Follow each arrow before reading a value.",
        trap: "Activation records are for every call, not only recursive ones."
      }
    ]
  };

})();
