/* Cheat sheet for Java End term, written by hand; emit leaves it alone. */
(function () {
  var A = window.APP;
  A.cheat = A.cheat || {};
  A.cheat["jv-objects"] = {
 "lookup": [
  [
   "Who sees the write",
   "Draw names and objects.",
   "",
   "references-and-copy-constructors"
  ],
  [
   "Equal or same",
   "Look for the override.",
   "",
   "equals-hashcode-and-tostring"
  ]
 ],
 "cards": [
  {
   "id": "references-and-copy-constructors",
   "concept": [
    "references-and-copy-constructors"
   ],
   "tone": 1,
   "title": "References and copies",
   "spot": [
    "Two names, then a write",
    "A method that receives an object"
   ],
   "formula": "\\htmlClass{nh-i1}{\\text{b = a}} \\neq \\htmlClass{nh-i2}{\\text{b = new T(a)}}",
   "parts": [
    [
     "$\\text{b = a}$",
     "Two names for one object.",
     1
    ],
    [
     "$\\text{b = new T(a)}$",
     "A second object.",
     2
    ]
   ],
   "tiny": {
    "ask": "`int[] a = {1}; int[] b = a; b[0] = 5;` What is `a[0]`?",
    "answer": "5."
   },
   "trick": "Count the `new`s, then follow the arrows.",
   "trap": "A method cannot re-point the caller's variable.",
   "drill": [
    "6406532128263",
    "6406532125865",
    "6406531861978",
    "6406531852183",
    "6406531252069",
    "6406531252058"
   ]
  },
  {
   "id": "equals-hashcode-and-tostring",
   "concept": [
    "equals-hashcode-and-tostring"
   ],
   "tone": 2,
   "title": "equals, hashCode, toString",
   "spot": [
    "`==` next to `equals`",
    "A HashSet or contains on your class"
   ],
   "formula": "\\htmlClass{nh-i1}{\\text{==}}: \\text{one object},\\ \\htmlClass{nh-i2}{\\text{equals}}: \\text{class's rule}",
   "parts": [
    [
     "$\\text{==}$",
     "Compares references.",
     1
    ],
    [
     "$\\text{equals}$",
     "Same as == until overridden.",
     2
    ]
   ],
   "tiny": {
    "ask": "Is `new String(\"a\") == new String(\"a\")`?",
    "answer": "false."
   },
   "trick": "Override `equals(Object)` and `hashCode` together.",
   "trap": "`equals(MyType)` overloads; collections never call it.",
   "drill": [
    "6406532128278",
    "6406532125880",
    "6406531423279",
    "6406531404680",
    "640653903875",
    "640653902497"
   ]
  }
 ]
};
  A.cheat["jv-dispatch"] = {
 "lookup": [
  [
   "Override or not",
   "Find the object's class.",
   "",
   "overriding-and-dynamic-dispatch"
  ],
  [
   "Order of printing",
   "Parent, fields, body.",
   "",
   "super-and-constructor-chaining"
  ],
  [
   "Will the cast work",
   "Object's class must fit.",
   "",
   "upcasting-downcasting-and-instanceof"
  ],
  [
   "Visible or not",
   "Check the modifier.",
   "",
   "visibility-across-a-class-hierarchy"
  ]
 ],
 "cards": [
  {
   "id": "overriding-and-dynamic-dispatch",
   "concept": [
    "overriding-and-dynamic-dispatch"
   ],
   "tone": 1,
   "title": "Which method runs",
   "spot": [
    "A parent variable holding a child",
    "“what is the output”"
   ],
   "formula": "\\htmlClass{nh-i1}{\\text{Parent}} \\ x = \\text{new} \\ \\htmlClass{nh-i2}{\\text{Child}}()",
   "parts": [
    [
     "$\\text{Parent}$",
     "Decides what may be called.",
     1
    ],
    [
     "$\\text{Child}$",
     "Decides which override runs.",
     2
    ]
   ],
   "tiny": {
    "ask": "`Object o = \"hi\"; o.toString()` runs whose method?",
    "answer": "String's."
   },
   "trick": "Left side allows, right side runs.",
   "trap": "Fields and static methods follow the left side.",
   "drill": [
    "6406532128268",
    "6406532125870",
    "6406531861979",
    "6406531852182",
    "6406531423293",
    "6406531404694"
   ]
  },
  {
   "id": "super-and-constructor-chaining",
   "concept": [
    "super-and-constructor-chaining"
   ],
   "tone": 2,
   "title": "Constructor chaining",
   "spot": [
    "Constructors that print",
    "`super(...)` in a subclass"
   ],
   "formula": "\\htmlClass{nh-i1}{\\text{super(...)}} \\to \\htmlClass{nh-i2}{\\text{child fields}} \\to \\htmlClass{nh-i3}{\\text{child body}}",
   "parts": [
    [
     "$\\text{super(...)}$",
     "Parent first, even when unwritten.",
     1
    ],
    [
     "$\\text{child fields}$",
     "Initialised next.",
     2
    ],
    [
     "$\\text{child body}$",
     "Runs last.",
     3
    ]
   ],
   "tiny": {
    "ask": "`B extends A`, each constructor prints its letter. `new B()` prints?",
    "answer": "AB."
   },
   "trick": "Walk up first, print coming down.",
   "trap": "A parent with no no-argument constructor forces `super(x)`.",
   "drill": [
    "6406531861997",
    "6406531852164",
    "6406531252073",
    "6406531230917",
    "6406531230435",
    "6406531046338"
   ]
  },
  {
   "id": "upcasting-downcasting-and-instanceof",
   "concept": [
    "upcasting-downcasting-and-instanceof"
   ],
   "tone": 3,
   "title": "Casting and instanceof",
   "spot": [
    "`(Child) parentRef`",
    "`instanceof` checks"
   ],
   "formula": "\\htmlClass{nh-i1}{\\text{up}}: \\text{free},\\quad \\htmlClass{nh-i2}{\\text{down}}: \\text{cast}",
   "parts": [
    [
     "$\\text{up}$",
     "Child to parent, always safe.",
     1
    ],
    [
     "$\\text{down}$",
     "Checked while running.",
     2
    ]
   ],
   "tiny": {
    "ask": "`Object o = 5; String s = (String) o;` What happens?",
    "answer": "ClassCastException."
   },
   "trick": "Ask what was built with `new`.",
   "trap": "Unrelated types fail at compile time, not while running.",
   "drill": [
    "6406531252057",
    "6406531230916",
    "6406531230434",
    "6406531046335",
    "6406531039272",
    "640653903877"
   ]
  },
  {
   "id": "visibility-across-a-class-hierarchy",
   "concept": [
    "visibility-across-a-class-hierarchy"
   ],
   "tone": 4,
   "title": "Access across a hierarchy",
   "spot": [
    "private or protected members in a parent",
    "A subclass using them"
   ],
   "formula": "\\htmlClass{nh-i1}{\\text{private}} \\subset \\htmlClass{nh-i2}{\\text{protected}} \\subset \\htmlClass{nh-i3}{\\text{public}}",
   "parts": [
    [
     "$\\text{private}$",
     "Its own class only.",
     1
    ],
    [
     "$\\text{protected}$",
     "Subclasses and the package.",
     2
    ],
    [
     "$\\text{public}$",
     "Everyone.",
     3
    ]
   ],
   "tiny": {
    "ask": "Can a subclass name a parent's private field?",
    "answer": "No."
   },
   "trick": "The object still holds it; use a parent method.",
   "trap": "An override may not narrow access.",
   "drill": [
    "640653695893"
   ]
  }
 ]
};
  A.cheat["jv-abstract"] = {
 "lookup": [
  [
   "Can it compile",
   "List what each class still owes.",
   "",
   "abstract-classes"
  ],
  [
   "Which type fits",
   "It must declare all the calls.",
   "",
   "interface-contracts"
  ],
  [
   "Which body",
   "Class, then default.",
   "",
   "default-and-static-interface-methods"
  ],
  [
   "Order of output",
   "Read what is compared.",
   "",
   "comparable-and-comparator"
  ]
 ],
 "cards": [
  {
   "id": "abstract-classes",
   "concept": [
    "abstract-classes"
   ],
   "tone": 1,
   "title": "Abstract classes",
   "spot": [
    "`abstract class` in the code",
    "“choose the correct statement”"
   ],
   "formula": "\\htmlClass{nh-i1}{\\text{abstract}} \\Rightarrow \\text{no } \\htmlClass{nh-i2}{\\text{new}}",
   "parts": [
    [
     "$\\text{abstract}$",
     "May leave methods unwritten.",
     1
    ],
    [
     "$\\text{new}$",
     "Only concrete classes can be built.",
     2
    ]
   ],
   "tiny": {
    "ask": "May an abstract class have a constructor?",
    "answer": "Yes."
   },
   "trick": "A variable of the abstract type is fine.",
   "trap": "An abstract class need not write its interface's methods.",
   "drill": [
    "6406531423295",
    "6406531404697",
    "6406531252059",
    "6406531230902",
    "6406531230420",
    "6406531046344"
   ]
  },
  {
   "id": "interface-contracts",
   "concept": [
    "interface-contracts"
   ],
   "tone": 2,
   "title": "Interface contracts",
   "spot": [
    "`implements`, interface `extends` interface",
    "A method needing several abilities"
   ],
   "formula": "\\htmlClass{nh-i1}{\\text{class}} \\ \\text{implements} \\ \\htmlClass{nh-i2}{\\text{I, J}}",
   "parts": [
    [
     "$\\text{class}$",
     "Writes every abstract method.",
     1
    ],
    [
     "$\\text{I, J}$",
     "Any number of interfaces.",
     2
    ]
   ],
   "tiny": {
    "ask": "Can an interface extend two interfaces?",
    "answer": "Yes."
   },
   "trick": "The parameter type must offer every method called.",
   "trap": "Implementations must be public.",
   "drill": [
    "6406532128272",
    "6406532125874",
    "6406531252060",
    "6406531230903",
    "6406531230421",
    "640653611013"
   ]
  },
  {
   "id": "default-and-static-interface-methods",
   "concept": [
    "default-and-static-interface-methods"
   ],
   "tone": 3,
   "title": "default and static methods",
   "spot": [
    "A body inside an interface",
    "Two interfaces with one method"
   ],
   "formula": "\\htmlClass{nh-i1}{\\text{X.super.m()}},\\quad \\htmlClass{nh-i2}{\\text{X.m()}}",
   "parts": [
    [
     "$\\text{X.super.m()}$",
     "A chosen default.",
     1
    ],
    [
     "$\\text{X.m()}$",
     "A static interface method.",
     2
    ]
   ],
   "tiny": {
    "ask": "Two defaults clash and the class overrides neither. Result?",
    "answer": "Compile error."
   },
   "trick": "A class's method beats a default.",
   "trap": "Static interface methods are not inherited.",
   "drill": [
    "6406531861981",
    "6406531852180",
    "6406531423280",
    "6406531404681",
    "640653903885",
    "640653902507"
   ]
  },
  {
   "id": "comparable-and-comparator",
   "concept": [
    "comparable-and-comparator"
   ],
   "tone": 4,
   "title": "Comparable and Comparator",
   "spot": [
    "`compareTo`, `compare`",
    "sort, TreeSet, TreeMap"
   ],
   "formula": "\\htmlClass{nh-i1}{\\text{compare(a,b)}} < 0 \\Rightarrow \\htmlClass{nh-i2}{\\text{a first}}",
   "parts": [
    [
     "$\\text{compare(a,b)}$",
     "Only the sign matters.",
     1
    ],
    [
     "$\\text{a first}$",
     "Negative puts a earlier.",
     2
    ]
   ],
   "tiny": {
    "ask": "A TreeSet gets two items comparing as 0. Size?",
    "answer": "1."
   },
   "trick": "Swapping the arguments reverses the order.",
   "trap": "A TreeSet ignores equals and trusts compare.",
   "drill": [
    "640653566055"
   ]
  }
 ]
};
  A.cheat["jv-nested"] = {
 "lookup": [
  [
   "Which value",
   "Field, local or outer?",
   "",
   "member-local-and-anonymous-classes"
  ],
  [
   "Fill the block",
   "Outer object, factory, interface.",
   "",
   "private-classes-behind-interfaces"
  ],
  [
   "Printed elements",
   "Move a cursor on paper.",
   "",
   "iterators"
  ],
  [
   "Compiles or not",
   "Package first, then modifier.",
   "",
   "packages-and-access-modifiers"
  ]
 ],
 "cards": [
  {
   "id": "member-local-and-anonymous-classes",
   "concept": [
    "member-local-and-anonymous-classes"
   ],
   "tone": 1,
   "title": "Inner and anonymous classes",
   "spot": [
    "A class inside a class or method",
    "“activation record at the top”"
   ],
   "formula": "\\htmlClass{nh-i1}{\\text{outer}}.\\text{new } \\htmlClass{nh-i2}{\\text{Inner}}()",
   "parts": [
    [
     "$\\text{outer}$",
     "The object the inner one belongs to.",
     1
    ],
    [
     "$\\text{Inner}$",
     "Sees the outer private fields.",
     2
    ]
   ],
   "tiny": {
    "ask": "Which local variables may an anonymous class read?",
    "answer": "Final or effectively final ones."
   },
   "trick": "The method now running is on top of the stack.",
   "trap": "Reassigning a captured local is a compile error.",
   "drill": [
    "6406531861999",
    "6406531852162",
    "6406531423278",
    "6406531404679",
    "640653903883",
    "640653902505"
   ]
  },
  {
   "id": "private-classes-behind-interfaces",
   "concept": [
    "private-classes-behind-interfaces"
   ],
   "tone": 2,
   "title": "Private class behind an interface",
   "spot": [
    "A private class returned by a method",
    "Fill the calling code"
   ],
   "formula": "\\htmlClass{nh-i1}{\\text{Iface}} \\ x = \\text{outer.}\\htmlClass{nh-i2}{\\text{get()}}",
   "parts": [
    [
     "$\\text{Iface}$",
     "The only type the caller can name.",
     1
    ],
    [
     "$\\text{get()}$",
     "Hands out the hidden object.",
     2
    ]
   ],
   "tiny": {
    "ask": "Can the caller use a method the interface does not list?",
    "answer": "No."
   },
   "trick": "Call the factory on an outer object, keep the interface type.",
   "trap": "Naming the private class outside is a compile error.",
   "drill": [
    "6406532128269",
    "6406532125871",
    "6406531852181",
    "6406531423294",
    "6406531404696",
    "6406531039284"
   ]
  },
  {
   "id": "iterators",
   "concept": [
    "iterators"
   ],
   "tone": 3,
   "title": "Iterators",
   "spot": [
    "`hasNext`, `next`",
    "Removing inside a loop"
   ],
   "formula": "\\htmlClass{nh-i1}{\\text{hasNext()}} \\text{ looks},\\ \\htmlClass{nh-i2}{\\text{next()}} \\text{ moves}",
   "parts": [
    [
     "$\\text{hasNext()}$",
     "Changes nothing.",
     1
    ],
    [
     "$\\text{next()}$",
     "Returns and advances.",
     2
    ]
   ],
   "tiny": {
    "ask": "Two iterators over one list share a position?",
    "answer": "No."
   },
   "trick": "Count the `next` calls in each round.",
   "trap": "`list.remove` inside for-each throws.",
   "drill": [
    "6406532128266",
    "6406532125868",
    "6406531861986",
    "6406531852175",
    "640653903887",
    "640653902509"
   ]
  },
  {
   "id": "packages-and-access-modifiers",
   "concept": [
    "packages-and-access-modifiers"
   ],
   "tone": 4,
   "title": "Packages and access",
   "spot": [
    "`package` lines, several files",
    "“which line gives an error”"
   ],
   "formula": "\\htmlClass{nh-i1}{\\text{(none)}}: \\text{package},\\ \\htmlClass{nh-i2}{\\text{protected}}: \\text{+subclasses}",
   "parts": [
    [
     "$\\text{(none)}$",
     "No modifier stops at the package.",
     1
    ],
    [
     "$\\text{protected}$",
     "Also subclasses elsewhere.",
     2
    ]
   ],
   "tiny": {
    "ask": "A field has no modifier. Can a subclass in another package read it?",
    "answer": "No."
   },
   "trick": "Note each class's package before judging a line.",
   "trap": "Outside the package, protected works only through the subclass itself.",
   "drill": [
    "6406531252054",
    "6406531230898",
    "6406531230416",
    "6406531046340",
    "6406531039277",
    "640653697691"
   ]
  }
 ]
};
  A.cheat["jv-generics"] = {
 "lookup": [
  [
   "Which call compiles",
   "Does the type satisfy the bound?",
   "",
   "bounded-type-parameters"
  ],
  [
   "Accepts this list?",
   "Test against the bound.",
   "",
   "wildcards"
  ],
  [
   "Clash or not",
   "Compare after erasing.",
   "",
   "type-erasure-and-reflection"
  ]
 ],
 "cards": [
  {
   "id": "bounded-type-parameters",
   "concept": [
    "bounded-type-parameters"
   ],
   "tone": 1,
   "title": "Bounded type parameters",
   "spot": [
    "`<T extends X>`",
    "Calling a method on a T"
   ],
   "formula": "\\htmlClass{nh-i1}{\\text{T}} \\ \\text{extends} \\ \\htmlClass{nh-i2}{\\text{X}}",
   "parts": [
    [
     "$\\text{T}$",
     "Stands for the caller's type.",
     1
    ],
    [
     "$\\text{X}$",
     "Its methods are what T offers.",
     2
    ]
   ],
   "tiny": {
    "ask": "Unbounded `T`: may you call `a.compareTo(b)`?",
    "answer": "No."
   },
   "trick": "`extends` covers interfaces too.",
   "trap": "All arguments for one T must agree on a type.",
   "drill": [
    "6406532128264",
    "6406532125866",
    "640653903888",
    "640653902510",
    "640653815164",
    "640653697697"
   ]
  },
  {
   "id": "wildcards",
   "concept": [
    "wildcards"
   ],
   "tone": 2,
   "title": "Wildcards",
   "spot": [
    "`? extends`, `? super`",
    "Passing a List of a subtype"
   ],
   "formula": "\\htmlClass{nh-i1}{\\text{? extends T}}: \\text{read},\\ \\htmlClass{nh-i2}{\\text{? super T}}: \\text{write}",
   "parts": [
    [
     "$\\text{? extends T}$",
     "Take values out as T.",
     1
    ],
    [
     "$\\text{? super T}$",
     "Put T values in.",
     2
    ]
   ],
   "tiny": {
    "ask": "Is `List<Integer>` a `List<Number>`?",
    "answer": "No."
   },
   "trick": "Producer extends, consumer super.",
   "trap": "Nothing but null can be added to a `? extends` list.",
   "drill": [
    "6406531861998",
    "6406531861984",
    "6406531852177",
    "6406531852163",
    "6406531423297",
    "6406531404699"
   ]
  },
  {
   "id": "type-erasure-and-reflection",
   "concept": [
    "type-erasure-and-reflection"
   ],
   "tone": 3,
   "title": "Type erasure",
   "spot": [
    "Overloads differing only in type arguments",
    "getClass on generic objects"
   ],
   "formula": "\\htmlClass{nh-i1}{\\text{T}} \\to \\htmlClass{nh-i2}{\\text{bound or Object}}",
   "parts": [
    [
     "$\\text{T}$",
     "Exists while compiling.",
     1
    ],
    [
     "$\\text{bound or Object}$",
     "What is left at run time.",
     2
    ]
   ],
   "tiny": {
    "ask": "Can `f(List<String>)` and `f(List<Integer>)` share a class?",
    "answer": "No."
   },
   "trick": "Erase the headers, then look for twins.",
   "trap": "`new T()` and `instanceof T` do not compile.",
   "drill": [
    "6406531252056",
    "6406531230900",
    "6406531230418",
    "6406531046342",
    "6406531046339",
    "6406531039279"
   ]
  }
 ]
};
  A.cheat["jv-collections"] = {
 "lookup": [
  [
   "Final list",
   "Index or value?",
   "",
   "lists-and-iteration"
  ],
  [
   "Final map",
   "Apply each call in turn.",
   "",
   "maps-and-their-views"
  ],
  [
   "Printed set",
   "Drop repeats, then order.",
   "",
   "sets-and-ordering"
  ],
  [
   "Next element",
   "Which end is used?",
   "",
   "queues-stacks-and-priority-queues"
  ],
  [
   "True statement",
   "Draw the family tree.",
   "",
   "the-collection-interfaces"
  ]
 ],
 "cards": [
  {
   "id": "lists-and-iteration",
   "concept": [
    "lists-and-iteration"
   ],
   "tone": 1,
   "title": "Lists",
   "spot": [
    "`add`, `remove`, `set` on a list",
    "An int passed to remove"
   ],
   "formula": "\\htmlClass{nh-i1}{\\text{remove(int)}},\\ \\htmlClass{nh-i2}{\\text{remove(Object)}}",
   "parts": [
    [
     "$\\text{remove(int)}$",
     "By position.",
     1
    ],
    [
     "$\\text{remove(Object)}$",
     "By value.",
     2
    ]
   ],
   "tiny": {
    "ask": "`[5, 6, 7].remove(1)` leaves?",
    "answer": "[5, 7]."
   },
   "trick": "Rewrite the list after every call.",
   "trap": "`List.of` lists cannot change.",
   "drill": [
    "6406531046353",
    "6406531039290",
    "640653611006",
    "640653608737",
    "640653454702",
    "640653451303"
   ]
  },
  {
   "id": "maps-and-their-views",
   "concept": [
    "maps-and-their-views"
   ],
   "tone": 2,
   "title": "Maps",
   "spot": [
    "put, merge, computeIfAbsent",
    "Loops over entrySet"
   ],
   "formula": "\\htmlClass{nh-i1}{\\text{merge(k,v,f)}} = v \\text{ or } \\htmlClass{nh-i2}{\\text{f(old,v)}}",
   "parts": [
    [
     "$\\text{merge(k,v,f)}$",
     "Stores v when the key is new.",
     1
    ],
    [
     "$\\text{f(old,v)}$",
     "Used when it exists.",
     2
    ]
   ],
   "tiny": {
    "ask": "`m.put(\"a\",1); m.put(\"a\",2); m.size()`?",
    "answer": "1."
   },
   "trick": "Keep a two-column table as you read.",
   "trap": "TreeMap prints by key; HashMap promises no order.",
   "drill": [
    "6406532128273",
    "6406532125875",
    "6406531861985",
    "6406531852176",
    "6406531423296",
    "6406531423289"
   ]
  },
  {
   "id": "sets-and-ordering",
   "concept": [
    "sets-and-ordering"
   ],
   "tone": 3,
   "title": "Sets",
   "spot": [
    "HashSet, LinkedHashSet, TreeSet",
    "Duplicates added"
   ],
   "formula": "\\htmlClass{nh-i1}{\\text{Tree}}: \\text{sorted},\\ \\htmlClass{nh-i2}{\\text{Linked}}: \\text{first added}",
   "parts": [
    [
     "$\\text{Tree}$",
     "Sorted order.",
     1
    ],
    [
     "$\\text{Linked}$",
     "Arrival order.",
     2
    ]
   ],
   "tiny": {
    "ask": "What does a second `add` of the same value return?",
    "answer": "false."
   },
   "trick": "Name the class before reading the adds.",
   "trap": "A plain HashSet has no order to predict.",
   "drill": [
    "640653695904",
    "640653610997",
    "640653608728",
    "640653566059",
    "640653563795",
    "640653454701"
   ]
  },
  {
   "id": "queues-stacks-and-priority-queues",
   "concept": [
    "queues-stacks-and-priority-queues"
   ],
   "tone": 4,
   "title": "Queues, stacks, priority",
   "spot": [
    "ArrayDeque, PriorityQueue",
    "push, offer, poll, peek"
   ],
   "formula": "\\htmlClass{nh-i1}{\\text{offer}} \\to \\text{tail},\\ \\htmlClass{nh-i2}{\\text{push, poll}} \\to \\text{head}",
   "parts": [
    [
     "$\\text{offer}$",
     "Joins at the back.",
     1
    ],
    [
     "$\\text{push, poll}$",
     "Work at the front.",
     2
    ]
   ],
   "tiny": {
    "ask": "`push(1); push(2); poll()`?",
    "answer": "2."
   },
   "trick": "Draw the head on the left.",
   "trap": "A printed PriorityQueue need not look sorted.",
   "drill": [
    "6406532128265",
    "6406532125867",
    "640653903878",
    "640653902500",
    "640653815166",
    "640653697692"
   ]
  },
  {
   "id": "the-collection-interfaces",
   "concept": [
    "the-collection-interfaces"
   ],
   "tone": 5,
   "title": "The collection interfaces",
   "spot": [
    "“which interface”",
    "Subtype statements"
   ],
   "formula": "\\htmlClass{nh-i1}{\\text{Deque}} <: \\htmlClass{nh-i2}{\\text{Queue}} <: \\text{Collection}",
   "parts": [
    [
     "$\\text{Deque}$",
     "Both ends.",
     1
    ],
    [
     "$\\text{Queue}$",
     "A kind of Collection.",
     2
    ]
   ],
   "tiny": {
    "ask": "Is `Map` a `Collection`?",
    "answer": "No."
   },
   "trick": "List, Set and Queue extend Collection.",
   "trap": "`Stack` is a class, not an interface.",
   "drill": [
    "640653566058",
    "640653563794"
   ]
  }
 ]
};
  A.cheat["jv-streams"] = {
 "lookup": [
  [
   "Value produced",
   "Substitute the arguments.",
   "",
   "lambdas-and-functional-interfaces"
  ],
  [
   "Output order",
   "Follow one element at a time.",
   "",
   "stream-pipelines"
  ],
  [
   "Final value",
   "Fold or group step by step.",
   "",
   "reduction-and-collectors"
  ],
  [
   "Printed result",
   "Is the box full?",
   "",
   "optional"
  ]
 ],
 "cards": [
  {
   "id": "lambdas-and-functional-interfaces",
   "concept": [
    "lambdas-and-functional-interfaces"
   ],
   "tone": 1,
   "title": "Lambdas",
   "spot": [
    "`->` or `::`",
    "Function, Predicate, Consumer, Supplier"
   ],
   "formula": "\\htmlClass{nh-i1}{\\text{(args)}} \\to \\htmlClass{nh-i2}{\\text{body}}",
   "parts": [
    [
     "$\\text{(args)}$",
     "The one method's parameters.",
     1
    ],
    [
     "$\\text{body}$",
     "Runs only when called.",
     2
    ]
   ],
   "tiny": {
    "ask": "How many abstract methods in a functional interface?",
    "answer": "Exactly one."
   },
   "trick": "Find the target type, then its method.",
   "trap": "`andThen` and `compose` run in opposite orders.",
   "drill": [
    "6406532128283",
    "6406532128280",
    "6406532125885",
    "6406532125882",
    "6406531861990",
    "6406531852171"
   ]
  },
  {
   "id": "stream-pipelines",
   "concept": [
    "stream-pipelines"
   ],
   "tone": 2,
   "title": "Stream pipelines",
   "spot": [
    "filter, map, sorted, forEach",
    "Prints inside the lambdas"
   ],
   "formula": "\\htmlClass{nh-i1}{\\text{lazy stages}} \\to \\htmlClass{nh-i2}{\\text{terminal}}",
   "parts": [
    [
     "$\\text{lazy stages}$",
     "Describe work.",
     1
    ],
    [
     "$\\text{terminal}$",
     "Makes it happen.",
     2
    ]
   ],
   "tiny": {
    "ask": "A stream with only `map`: does the lambda run?",
    "answer": "No."
   },
   "trick": "One element goes all the way before the next.",
   "trap": "A stream cannot be used twice.",
   "drill": [
    "6406531423284",
    "6406531404685",
    "640653358405",
    "640653356296"
   ]
  },
  {
   "id": "reduction-and-collectors",
   "concept": [
    "reduction-and-collectors"
   ],
   "tone": 3,
   "title": "reduce and collectors",
   "spot": [
    "reduce, groupingBy, partitioningBy",
    "toList, joining, counting"
   ],
   "formula": "\\htmlClass{nh-i1}{\\text{reduce(e,f)}},\\ \\htmlClass{nh-i2}{\\text{partitioningBy(p)}}",
   "parts": [
    [
     "$\\text{reduce(e,f)}$",
     "Left fold from e.",
     1
    ],
    [
     "$\\text{partitioningBy(p)}$",
     "Keys false and true.",
     2
    ]
   ],
   "tiny": {
    "ask": "`Stream.of(1,2,3).reduce(10, Integer::sum)`?",
    "answer": "16."
   },
   "trick": "Write the running value beside each element.",
   "trap": "Without an identity, reduce returns an Optional.",
   "drill": [
    "6406532128274",
    "6406532128270",
    "6406532125876",
    "6406532125872",
    "6406531861996",
    "6406531852165"
   ]
  },
  {
   "id": "optional",
   "concept": [
    "optional"
   ],
   "tone": 4,
   "title": "Optional",
   "spot": [
    "ofNullable, map, orElse",
    "isPresent, orElseThrow"
   ],
   "formula": "\\htmlClass{nh-i1}{\\text{empty}}.\\text{map(f)} = \\htmlClass{nh-i1}{\\text{empty}},\\ \\htmlClass{nh-i2}{\\text{orElse(d)}}",
   "parts": [
    [
     "$\\text{empty}$",
     "Skips map and filter.",
     1
    ],
    [
     "$\\text{orElse(d)}$",
     "Supplies the fallback.",
     2
    ]
   ],
   "tiny": {
    "ask": "`Optional.ofNullable(null).isPresent()`?",
    "answer": "false."
   },
   "trick": "Track full or empty after each step.",
   "trap": "`Optional.of(null)` throws.",
   "drill": [
    "6406532128284",
    "6406532125886",
    "6406531852173",
    "6406531423292",
    "6406531404693",
    "6406531252064"
   ]
  }
 ]
};
  A.cheat["jv-exceptions"] = {
 "lookup": [
  [
   "Output",
   "Mark the throwing line.",
   "",
   "try-catch-and-finally"
  ],
  [
   "Compiles and prints",
   "Checked or unchecked first.",
   "",
   "custom-exception-classes"
  ],
  [
   "What is printed",
   "Follow each throw outwards.",
   "",
   "rethrowing-and-exception-causes"
  ],
  [
   "Error or not",
   "Flag first, condition second.",
   "",
   "assertions-and-logging"
  ]
 ],
 "cards": [
  {
   "id": "try-catch-and-finally",
   "concept": [
    "try-catch-and-finally"
   ],
   "tone": 1,
   "title": "try, catch, finally",
   "spot": [
    "Prints around a throw",
    "Several catch blocks"
   ],
   "formula": "\\htmlClass{nh-i1}{\\text{throw}} \\to \\htmlClass{nh-i2}{\\text{catch}} \\to \\htmlClass{nh-i3}{\\text{finally}}",
   "parts": [
    [
     "$\\text{throw}$",
     "Leaves try at once.",
     1
    ],
    [
     "$\\text{catch}$",
     "First matching one.",
     2
    ],
    [
     "$\\text{finally}$",
     "Always.",
     3
    ]
   ],
   "tiny": {
    "ask": "Does `finally` run after a `return` in try?",
    "answer": "Yes."
   },
   "trick": "Cross out the lines after the throw.",
   "trap": "A broad catch before a narrow one does not compile.",
   "drill": [
    "640653903889",
    "640653902511",
    "640653815167",
    "640653697690",
    "640653608729",
    "640653358402"
   ]
  },
  {
   "id": "custom-exception-classes",
   "concept": [
    "custom-exception-classes"
   ],
   "tone": 2,
   "title": "Custom exceptions",
   "spot": [
    "`extends Exception` or `RuntimeException`",
    "`super(message)`"
   ],
   "formula": "\\htmlClass{nh-i1}{\\text{Exception}}: \\text{checked},\\ \\htmlClass{nh-i2}{\\text{RuntimeException}}: \\text{not}",
   "parts": [
    [
     "$\\text{Exception}$",
     "Catch or declare.",
     1
    ],
    [
     "$\\text{RuntimeException}$",
     "No declaration needed.",
     2
    ]
   ],
   "tiny": {
    "ask": "A constructor skips `super(msg)`. `getMessage()`?",
    "answer": "null."
   },
   "trick": "Read the constructor to know the message.",
   "trap": "An uncaught one ends the program with a trace.",
   "drill": [
    "640653695885",
    "640653610998",
    "640653566061",
    "640653563797"
   ]
  },
  {
   "id": "rethrowing-and-exception-causes",
   "concept": [
    "rethrowing-and-exception-causes"
   ],
   "tone": 3,
   "title": "Rethrow and cause",
   "spot": [
    "`throw` inside `catch`",
    "getCause"
   ],
   "formula": "\\text{new X(msg, \\htmlClass{nh-i1}{e})}.\\text{getCause()} = \\htmlClass{nh-i1}{e}",
   "parts": [
    [
     "$e$",
     "The earlier exception, carried along.",
     1
    ]
   ],
   "tiny": {
    "ask": "A new exception gets only a message. Its cause?",
    "answer": "null."
   },
   "trick": "Inner finally runs before the outer catch.",
   "trap": "The cause is kept only if it is passed in.",
   "drill": [
    "6406532128279",
    "6406532125881",
    "6406531861982",
    "6406531852179",
    "6406531423282",
    "6406531404683"
   ]
  },
  {
   "id": "assertions-and-logging",
   "concept": [
    "assertions-and-logging"
   ],
   "tone": 4,
   "title": "Assertions",
   "spot": [
    "`assert c : msg`",
    "“assertions enabled”"
   ],
   "formula": "\\text{assert } \\htmlClass{nh-i1}{\\text{c}} : \\htmlClass{nh-i2}{\\text{m}}",
   "parts": [
    [
     "$\\text{c}$",
     "What should be true.",
     1
    ],
    [
     "$\\text{m}$",
     "Message of the AssertionError.",
     2
    ]
   ],
   "tiny": {
    "ask": "Without `-ea`, does `assert false;` stop the program?",
    "answer": "No."
   },
   "trick": "The error fires when the condition is false.",
   "trap": "Side effects in the condition vanish when disabled.",
   "drill": [
    "6406532128267",
    "6406532125869",
    "6406531861983",
    "6406531852178",
    "6406531423283",
    "6406531404684"
   ]
  }
 ]
};
  A.cheat["jv-cloning"] = {
 "lookup": [
  [
   "Original after writes",
   "Shared or own?",
   "",
   "shallow-copies"
  ],
  [
   "Which writes show",
   "Find the first shared layer.",
   "",
   "deep-copies"
  ]
 ],
 "cards": [
  {
   "id": "shallow-copies",
   "concept": [
    "shallow-copies"
   ],
   "tone": 1,
   "title": "Shallow clone",
   "spot": [
    "`super.clone()` alone",
    "Changes through the copy"
   ],
   "formula": "\\text{copy.f} = \\htmlClass{nh-i1}{\\text{this.f}} \\ (\\text{same } \\htmlClass{nh-i2}{\\text{reference}})",
   "parts": [
    [
     "$\\text{this.f}$",
     "Values are copied.",
     1
    ],
    [
     "$\\text{reference}$",
     "Inner objects are shared.",
     2
    ]
   ],
   "tiny": {
    "ask": "Copy writes `copy.arr[0] = 9`. Does the original see it?",
    "answer": "Yes."
   },
   "trick": "Assigning a new object to a copy's field splits them.",
   "trap": "Without Cloneable it throws CloneNotSupportedException.",
   "drill": [
    "6406531423291",
    "6406531404692",
    "6406531252063",
    "6406531230906",
    "6406531230424",
    "6406531039283"
   ]
  },
  {
   "id": "deep-copies",
   "concept": [
    "deep-copies"
   ],
   "tone": 2,
   "title": "Deep clone",
   "spot": [
    "clone() that also clones fields",
    "Arrays of objects"
   ],
   "formula": "\\text{deep} = \\text{clone every \\htmlClass{nh-i1}{mutable layer}}",
   "parts": [
    [
     "$\\text{mutable layer}$",
     "Object, container, elements.",
     1
    ]
   ],
   "tiny": {
    "ask": "Does `arr.clone()` copy the objects inside?",
    "answer": "No."
   },
   "trick": "Tick each layer the method copies.",
   "trap": "An unchanging String may stay shared.",
   "drill": [
    "6406532128282",
    "6406532125884",
    "6406531861987",
    "6406531852174",
    "640653903879",
    "640653902501"
   ]
  }
 ]
};
  A.cheat["jv-io"] = {
 "lookup": [
  [
   "Values after reading",
   "Tick off transient ones.",
   "",
   "serialization-and-transient-fields"
  ],
  [
   "What is read",
   "Move the cursor.",
   "",
   "byte-streams-scanners-and-files"
  ]
 ],
 "cards": [
  {
   "id": "serialization-and-transient-fields",
   "concept": [
    "serialization-and-transient-fields"
   ],
   "tone": 1,
   "title": "Serialization",
   "spot": [
    "Serializable, transient",
    "writeObject then readObject"
   ],
   "formula": "\\text{written} = \\text{fields} - \\htmlClass{nh-i1}{\\text{transient}} - \\htmlClass{nh-i2}{\\text{static}}",
   "parts": [
    [
     "$\\text{transient}$",
     "Back as 0, false or null.",
     1
    ],
    [
     "$\\text{static}$",
     "Not part of the object.",
     2
    ]
   ],
   "tiny": {
    "ask": "A transient int was 7. After reading back?",
    "answer": "0."
   },
   "trick": "A private writeObject may write extra values by hand.",
   "trap": "A non-serializable field object throws.",
   "drill": [
    "6406532128276",
    "6406532125878",
    "6406531861989",
    "6406531852172",
    "6406531423286",
    "6406531404691"
   ]
  },
  {
   "id": "byte-streams-scanners-and-files",
   "concept": [
    "byte-streams-scanners-and-files"
   ],
   "tone": 2,
   "title": "Streams, Scanner, files",
   "spot": [
    "read, next, nextLine",
    "FileInputStream, FileWriter"
   ],
   "formula": "\\htmlClass{nh-i1}{\\text{next()}}: \\text{token},\\ \\htmlClass{nh-i2}{\\text{nextLine()}}: \\text{rest}",
   "parts": [
    [
     "$\\text{next()}$",
     "Up to white space.",
     1
    ],
    [
     "$\\text{nextLine()}$",
     "Up to the line end.",
     2
    ]
   ],
   "tiny": {
    "ask": "`read()` at end of input returns?",
    "answer": "-1."
   },
   "trick": "Track the cursor after each call.",
   "trap": "`nextInt` leaves the line break behind.",
   "drill": [
    "6406532128275",
    "6406532125877",
    "6406531861991",
    "6406531852170",
    "6406531423285",
    "6406531404686"
   ]
  }
 ]
};
  A.cheat["jv-threads"] = {
 "lookup": [
  [
   "Possible values",
   "Interleave the steps.",
   "",
   "race-conditions"
  ],
  [
   "Safe to read?",
   "Find the join.",
   "",
   "join-sleep-and-interrupts"
  ],
  [
   "Which state, which thread",
   "Was start called?",
   "",
   "thread-states"
  ]
 ],
 "cards": [
  {
   "id": "race-conditions",
   "concept": [
    "race-conditions"
   ],
   "tone": 1,
   "title": "Race conditions",
   "spot": [
    "Shared variable, no lock",
    "“possible outputs”"
   ],
   "formula": "\\text{n++} = \\htmlClass{nh-i1}{\\text{read}}, \\text{add}, \\htmlClass{nh-i2}{\\text{write}}",
   "parts": [
    [
     "$\\text{read}$",
     "May be stale by the time of writing.",
     1
    ],
    [
     "$\\text{write}$",
     "Can overwrite another update.",
     2
    ]
   ],
   "tiny": {
    "ask": "Two threads do `n++` once from 0. Finals?",
    "answer": "1 or 2."
   },
   "trick": "Try both reading before either writes.",
   "trap": "volatile does not make ++ atomic.",
   "drill": [
    "6406531046333",
    "6406531039270",
    "640653697680",
    "640653566054",
    "640653563790",
    "640653358409"
   ]
  },
  {
   "id": "join-sleep-and-interrupts",
   "concept": [
    "join-sleep-and-interrupts"
   ],
   "tone": 2,
   "title": "join, sleep, interrupt",
   "spot": [
    "join before reading a result",
    "InterruptedException"
   ],
   "formula": "\\htmlClass{nh-i1}{\\text{t.join()}} \\Rightarrow \\text{t is } \\htmlClass{nh-i2}{\\text{done}}",
   "parts": [
    [
     "$\\text{t.join()}$",
     "The caller waits.",
     1
    ],
    [
     "$\\text{done}$",
     "Its writes are visible.",
     2
    ]
   ],
   "tiny": {
    "ask": "Which thread does `t.join()` block?",
    "answer": "The caller."
   },
   "trick": "Start all, then join all, to run together.",
   "trap": "sleep does not promise another thread has finished.",
   "drill": [
    "6406531423288",
    "6406531404689",
    "6406531404688",
    "640653695890",
    "640653611010",
    "640653566068"
   ]
  },
  {
   "id": "thread-states",
   "concept": [
    "thread-states",
    "creating-and-starting-threads"
   ],
   "tone": 3,
   "title": "Starting threads and their states",
   "spot": [
    "start or run, extends Thread or Runnable",
    "getState, a flag set by main"
   ],
   "formula": "\\htmlClass{nh-i1}{\\text{NEW}} \\xrightarrow{\\text{start()}} \\text{RUNNABLE} \\to \\htmlClass{nh-i2}{\\text{TERMINATED}}",
   "parts": [
    [
     "$\\text{NEW}$",
     "Created; calling run() here starts no thread.",
     1
    ],
    [
     "$\\text{TERMINATED}$",
     "run has returned.",
     2
    ]
   ],
   "tiny": {
    "ask": "A class already has a parent. How does it run in its own thread?",
    "answer": "Implement Runnable and pass it to a Thread."
   },
   "trick": "Only start() makes a thread; ask how far it could be when main looks.",
   "trap": "Starting a thread twice throws.",
   "drill": [
    "6406531423298",
    "640653903894",
    "640653902516",
    "640653815174",
    "640653563804"
   ]
  }
 ]
};
  A.cheat["jv-sync"] = {
 "lookup": [
  [
   "Outputs possible",
   "Name each lock.",
   "",
   "synchronized-methods-and-blocks"
  ],
  [
   "NOT true",
   "Check words like always.",
   "",
   "thread-safe-collections"
  ]
 ],
 "cards": [
  {
   "id": "synchronized-methods-and-blocks",
   "concept": [
    "synchronized-methods-and-blocks"
   ],
   "tone": 1,
   "title": "synchronized",
   "spot": [
    "synchronized method or block",
    "“possible results”"
   ],
   "formula": "\\text{synchronized (\\htmlClass{nh-i1}{x})} \\{\\ \\htmlClass{nh-i2}{\\text{one thread}}\\ \\}",
   "parts": [
    [
     "$x$",
     "The object whose lock is taken.",
     1
    ],
    [
     "$\\text{one thread}$",
     "Per lock at a time.",
     2
    ]
   ],
   "tiny": {
    "ask": "Two objects, one synchronized method each. Can they overlap?",
    "answer": "Yes."
   },
   "trick": "The lock orders them, but not who goes first.",
   "trap": "An unlocked access ignores the lock.",
   "drill": [
    "6406532128277",
    "6406532125879",
    "6406531861993",
    "6406531861992",
    "6406531852169",
    "6406531852168"
   ]
  },
  {
   "id": "thread-safe-collections",
   "concept": [
    "thread-safe-collections"
   ],
   "tone": 2,
   "title": "Thread-safe collections",
   "spot": [
    "ConcurrentHashMap, CopyOnWriteArrayList",
    "Change during iteration"
   ],
   "formula": "\\htmlClass{nh-i1}{\\text{fail-fast}} \\text{ throws},\\ \\htmlClass{nh-i2}{\\text{concurrent}} \\text{ does not}",
   "parts": [
    [
     "$\\text{fail-fast}$",
     "HashMap, ArrayList.",
     1
    ],
    [
     "$\\text{concurrent}$",
     "Weak or snapshot iterators.",
     2
    ]
   ],
   "tiny": {
    "ask": "Does a CopyOnWriteArrayList loop see an element added during it?",
    "answer": "No."
   },
   "trick": "“May” is right for weakly consistent; “will” is not.",
   "trap": "get then put is two steps.",
   "drill": [
    "6406532128271",
    "6406532125873",
    "6406531852161",
    "6406531252070",
    "6406531230913",
    "6406531230431"
   ]
  }
 ]
};
  A.cheat["jv-events"] = {
 "lookup": [
  [
   "Fill the handler",
   "What must one click change?",
   "",
   "event-listeners-and-timers"
  ],
  [
   "Which layout code",
   "Region, then order.",
   "",
   "swing-components"
  ]
 ],
 "cards": [
  {
   "id": "event-listeners-and-timers",
   "concept": [
    "event-listeners-and-timers"
   ],
   "tone": 1,
   "title": "Listeners and timers",
   "spot": [
    "addActionListener, actionPerformed",
    "A Timer, a toggle"
   ],
   "formula": "\\htmlClass{nh-i1}{\\text{source}} \\to \\htmlClass{nh-i2}{\\text{actionPerformed(e)}}",
   "parts": [
    [
     "$\\text{source}$",
     "Fires the event.",
     1
    ],
    [
     "$\\text{actionPerformed(e)}$",
     "Your code.",
     2
    ]
   ],
   "tiny": {
    "ask": "Command never set: what does `getActionCommand()` give?",
    "answer": "The button's text."
   },
   "trick": "Run the handler on paper twice to test a toggle.",
   "trap": "State changed in one branch must be changed back in the other.",
   "drill": [
    "6406531861995",
    "6406531852167",
    "6406531852166",
    "6406531423300",
    "6406531423290",
    "6406531404701"
   ]
  },
  {
   "id": "swing-components",
   "concept": [
    "swing-components"
   ],
   "tone": 2,
   "title": "Swing layout",
   "spot": [
    "JFrame, JPanel, BorderLayout",
    "A window picture to match"
   ],
   "formula": "\\htmlClass{nh-i1}{\\text{frame}}: \\text{border},\\ \\htmlClass{nh-i2}{\\text{panel}}: \\text{flow}",
   "parts": [
    [
     "$\\text{frame}$",
     "Five regions.",
     1
    ],
    [
     "$\\text{panel}$",
     "A wrapping row.",
     2
    ]
   ],
   "tiny": {
    "ask": "Two adds to CENTER: which shows?",
    "answer": "The later one."
   },
   "trick": "Match the picture region by region.",
   "trap": "Nothing appears before setVisible(true).",
   "drill": [
    "6406532125887",
    "6406531404695",
    "6406531252068",
    "6406531230911",
    "6406531230429",
    "640653903882"
   ]
  }
 ]
};
})();
