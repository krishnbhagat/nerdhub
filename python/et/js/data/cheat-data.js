/* Cheat sheet for the Python End term, written by hand; emit leaves it alone. */
(function () {
  var A = window.APP;
  A.cheat = A.cheat || {};
  A.cheat["py-values"] = {
 "lookup": [
  [
   "Truth of a value",
   "Empty or zero.",
   "",
   "types-conversion-and-truth-values"
  ],
  [
   "Value of expression",
   "Highest level first.",
   "",
   "operators-and-precedence"
  ]
 ],
 "cards": [
  {
   "id": "types-conversion-and-truth-values",
   "concept": [
    "types-conversion-and-truth-values"
   ],
   "tone": 1,
   "title": "Types and truth",
   "spot": [
    "`type`, `int()`, `str()`",
    "An `if` on a value that is not a comparison"
   ],
   "formula": "\\htmlClass{nh-i1}{\\text{0, '', [], None}} \\;\\; \\htmlClass{nh-i2}{\\text{the rest}}",
   "parts": [
    [
     "$\\text{0, '', [], None}$",
     "These are false.",
     1
    ],
    [
     "$\\text{the rest}$",
     "Usually true.",
     2
    ]
   ],
   "tiny": {
    "ask": "Is `[0]` true or false?",
    "answer": "True: the list is not empty."
   },
   "trick": "Ask whether it is empty or zero.",
   "trap": "`'0'` is true.",
   "drill": []
  },
  {
   "id": "operators-and-precedence",
   "concept": [
    "operators-and-precedence"
   ],
   "tone": 2,
   "title": "Operator order",
   "spot": [
    "Several operators, no brackets",
    "`//`, `%`, `**`"
   ],
   "formula": "\\htmlClass{nh-i1}{\\text{**}} \\to \\htmlClass{nh-i2}{\\text{* / // \\%}} \\to \\htmlClass{nh-i3}{\\text{+ -}}",
   "parts": [
    [
     "$\\text{**}$",
     "First, right to left.",
     1
    ],
    [
     "$\\text{* / // \\%}$",
     "Left to right.",
     2
    ],
    [
     "$\\text{+ -}$",
     "After those.",
     3
    ]
   ],
   "tiny": {
    "ask": "What is `7 // 2 * 2`?",
    "answer": "6."
   },
   "trick": "Bracket it in your head first.",
   "trap": "`//` rounds down, also below zero.",
   "drill": [
    "640653611455",
    "640653611454",
    "640653611453",
    "640653611452",
    "640653565461",
    "640653565460"
   ]
  }
 ]
};
  A.cheat["py-flow"] = {
 "lookup": [
  [
   "Which lines run",
   "Find the chains.",
   "",
   "choosing-with-if-elif-and-else"
  ],
  [
   "Trace a loop",
   "Write every turn.",
   "",
   "tracing-loops"
  ],
  [
   "Count inner turns",
   "Add them row by row.",
   "",
   "nested-loops-break-and-continue"
  ]
 ],
 "cards": [
  {
   "id": "choosing-with-if-elif-and-else",
   "concept": [
    "choosing-with-if-elif-and-else"
   ],
   "tone": 1,
   "title": "if, elif, else",
   "spot": [
    "A chain of tests",
    "Two `if`s in a row"
   ],
   "formula": "\\htmlClass{nh-i1}{\\text{if}} \\to \\htmlClass{nh-i2}{\\text{elif}} \\to \\htmlClass{nh-i3}{\\text{else}}",
   "parts": [
    [
     "$\\text{if}$",
     "Tested first.",
     1
    ],
    [
     "$\\text{elif}$",
     "Only if those before failed.",
     2
    ],
    [
     "$\\text{else}$",
     "When all failed.",
     3
    ]
   ],
   "tiny": {
    "ask": "How many branches of one chain can run?",
    "answer": "At most one."
   },
   "trick": "Mark where each chain starts.",
   "trap": "A second `if` starts a new chain.",
   "drill": [
    "6406532135753",
    "6406531043042",
    "6406531043038",
    "640653903555",
    "640653696620",
    "640653611443"
   ]
  },
  {
   "id": "tracing-loops",
   "concept": [
    "tracing-loops"
   ],
   "tone": 2,
   "title": "Tracing loops",
   "spot": [
    "“what is the output” with a loop",
    "`range` with three numbers"
   ],
   "formula": "\\htmlClass{nh-i1}{\\text{range(a, b, s)}} \\;\\; \\htmlClass{nh-i2}{\\text{while}}",
   "parts": [
    [
     "$\\text{range(a, b, s)}$",
     "From a, stops before b.",
     1
    ],
    [
     "$\\text{while}$",
     "Tested before each turn.",
     2
    ]
   ],
   "tiny": {
    "ask": "Values of `range(8, 2, -2)`?",
    "answer": "8, 6, 4."
   },
   "trick": "One table row per turn.",
   "trap": "The stop is never used.",
   "drill": [
    "6406532135761",
    "6406532127557",
    "6406532127556",
    "6406532127553",
    "6406531861013",
    "6406531861012"
   ]
  },
  {
   "id": "nested-loops-break-and-continue",
   "concept": [
    "nested-loops-break-and-continue"
   ],
   "tone": 3,
   "title": "Nested loops",
   "spot": [
    "A loop inside a loop",
    "`break`, `continue`, loop `else`"
   ],
   "formula": "\\htmlClass{nh-i1}{\\text{break}} \\;\\; \\htmlClass{nh-i2}{\\text{continue}} \\;\\; \\htmlClass{nh-i3}{\\text{for else}}",
   "parts": [
    [
     "$\\text{break}$",
     "Leaves one loop.",
     1
    ],
    [
     "$\\text{continue}$",
     "Next turn of that loop.",
     2
    ],
    [
     "$\\text{for else}$",
     "Runs if never broken.",
     3
    ]
   ],
   "tiny": {
    "ask": "Does an inner `break` stop the outer loop?",
    "answer": "No."
   },
   "trick": "Run the inner loop fully, then step the outer.",
   "trap": "The loop's `else` is not the `if`'s.",
   "drill": [
    "6406532135751",
    "6406532127542",
    "6406531861008",
    "6406531860999",
    "6406531851641",
    "6406531851632"
   ]
  }
 ]
};
  A.cheat["py-strings"] = {
 "lookup": [
  [
   "Cut a string",
   "Mark the positions.",
   "",
   "indexing-and-slicing-strings"
  ],
  [
   "Method result",
   "Left to right, on copies.",
   "",
   "string-methods"
  ],
  [
   "Built string",
   "One row per letter.",
   "",
   "building-and-transforming-strings"
  ]
 ],
 "cards": [
  {
   "id": "indexing-and-slicing-strings",
   "concept": [
    "indexing-and-slicing-strings"
   ],
   "tone": 1,
   "title": "Slicing",
   "spot": [
    "Square brackets with a colon",
    "Negative positions"
   ],
   "formula": "\\htmlClass{nh-i1}{\\text{s[a:b]}} \\;\\; \\htmlClass{nh-i2}{\\text{s[::-1]}}",
   "parts": [
    [
     "$\\text{s[a:b]}$",
     "From a, stops before b.",
     1
    ],
    [
     "$\\text{s[::-1]}$",
     "Reversed.",
     2
    ]
   ],
   "tiny": {
    "ask": "What is `'python'[1:4]`?",
    "answer": "`'yth'`."
   },
   "trick": "Write both rows of positions.",
   "trap": "A long slice does not fail; a long index does.",
   "drill": [
    "6406531043044",
    "640653563181"
   ]
  },
  {
   "id": "string-methods",
   "concept": [
    "string-methods"
   ],
   "tone": 2,
   "title": "String methods",
   "spot": [
    "`split`, `join`, `strip`, `replace`",
    "A method call on its own line"
   ],
   "formula": "\\htmlClass{nh-i1}{\\text{call}} \\to \\htmlClass{nh-i2}{\\text{assign}}",
   "parts": [
    [
     "$\\text{call}$",
     "Makes a new value.",
     1
    ],
    [
     "$\\text{assign}$",
     "Or it is lost.",
     2
    ]
   ],
   "tiny": {
    "ask": "Does `s.upper()` change `s`?",
    "answer": "No."
   },
   "trick": "Ask what each call returns.",
   "trap": "`split(',')` keeps empty pieces.",
   "drill": [
    "640653696627",
    "640653563182"
   ]
  },
  {
   "id": "building-and-transforming-strings",
   "concept": [
    "building-and-transforming-strings"
   ],
   "tone": 3,
   "title": "Building strings",
   "spot": [
    "`out = ''` then a loop",
    "`ord`, `chr`, `% 26`"
   ],
   "formula": "\\htmlClass{nh-i1}{\\text{out + c}} \\ne \\htmlClass{nh-i2}{\\text{c + out}}",
   "parts": [
    [
     "$\\text{out + c}$",
     "Keeps the order.",
     1
    ],
    [
     "$\\text{c + out}$",
     "Reverses it.",
     2
    ]
   ],
   "tiny": {
    "ask": "What is `chr(ord('a') + 2)`?",
    "answer": "`'c'`."
   },
   "trick": "Trace the built string turn by turn.",
   "trap": "A number must become text before joining.",
   "drill": [
    "6406531043051",
    "640653565450",
    "640653563180"
   ]
  }
 ]
};
  A.cheat["py-lists"] = {
 "lookup": [
  [
   "Who changed",
   "Count the lists.",
   "",
   "aliasing-copying-and-mutation"
  ],
  [
   "Sorted result",
   "Key first, then old order.",
   "",
   "list-methods-slicing-and-sorting"
  ],
  [
   "A cell",
   "Row, then column.",
   "",
   "matrices-and-nested-lists"
  ],
  [
   "New list",
   "Loop, filter, value.",
   "",
   "list-comprehensions"
  ],
  [
   "Best so far",
   "Start, compare, keep.",
   "",
   "searching-filtering-and-combining-lists"
  ],
  [
   "Tuple item",
   "Read, never assign.",
   "",
   "tuples"
  ]
 ],
 "cards": [
  {
   "id": "aliasing-copying-and-mutation",
   "concept": [
    "aliasing-copying-and-mutation"
   ],
   "tone": 1,
   "title": "Aliases and copies",
   "spot": [
    "`b = a` followed by a change",
    "`[x] * n` with a list inside"
   ],
   "formula": "\\htmlClass{nh-i1}{\\text{b = a}} \\ne \\htmlClass{nh-i2}{\\text{b = a[:]}}",
   "parts": [
    [
     "$\\text{b = a}$",
     "One list, two names.",
     1
    ],
    [
     "$\\text{b = a[:]}$",
     "A new outer list.",
     2
    ]
   ],
   "tiny": {
    "ask": "After `b = a; b.append(1)`, did `a` change?",
    "answer": "Yes."
   },
   "trick": "Draw arrows from names to boxes.",
   "trap": "A slice does not copy inner lists.",
   "drill": []
  },
  {
   "id": "list-methods-slicing-and-sorting",
   "concept": [
    "list-methods-slicing-and-sorting"
   ],
   "tone": 2,
   "title": "Methods and sorting",
   "spot": [
    "`append`, `pop`, `sort`, `sorted`",
    "A `key=` argument"
   ],
   "formula": "\\htmlClass{nh-i1}{\\text{sort()}} \\;\\; \\htmlClass{nh-i2}{\\text{sorted()}}",
   "parts": [
    [
     "$\\text{sort()}$",
     "In place, returns None.",
     1
    ],
    [
     "$\\text{sorted()}$",
     "A new list.",
     2
    ]
   ],
   "tiny": {
    "ask": "What does `[2, 1].sort()` return?",
    "answer": "`None`."
   },
   "trick": "Note which calls change the list.",
   "trap": "Ties keep their old order.",
   "drill": [
    "6406532127548",
    "6406531861003",
    "6406531043043",
    "640653903552"
   ]
  },
  {
   "id": "matrices-and-nested-lists",
   "concept": [
    "matrices-and-nested-lists"
   ],
   "tone": 3,
   "title": "Matrices",
   "spot": [
    "A list of lists",
    "Two indices, two loops"
   ],
   "formula": "\\htmlClass{nh-i1}{\\text{m[i][j]}} \\;\\; \\htmlClass{nh-i2}{\\text{zip(*m)}}",
   "parts": [
    [
     "$\\text{m[i][j]}$",
     "Row i, column j.",
     1
    ],
    [
     "$\\text{zip(*m)}$",
     "The columns.",
     2
    ]
   ],
   "tiny": {
    "ask": "In `m = [[1, 2], [3, 4]]`, what is `m[0][1]`?",
    "answer": "2."
   },
   "trick": "Write the grid with i and j.",
   "trap": "`len(m)` counts rows.",
   "drill": [
    "6406532135768",
    "6406532135767",
    "6406531861016",
    "6406531861015",
    "6406531851649",
    "6406531851648"
   ]
  },
  {
   "id": "list-comprehensions",
   "concept": [
    "list-comprehensions"
   ],
   "tone": 4,
   "title": "Comprehensions",
   "spot": [
    "A `for` inside brackets",
    "An `if` before or after it"
   ],
   "formula": "\\htmlClass{nh-i1}{\\text{for}} \\to \\htmlClass{nh-i2}{\\text{if}} \\to \\htmlClass{nh-i3}{\\text{value}}",
   "parts": [
    [
     "$\\text{for}$",
     "Take each item.",
     1
    ],
    [
     "$\\text{if}$",
     "Drop some.",
     2
    ],
    [
     "$\\text{value}$",
     "Build the rest.",
     3
    ]
   ],
   "tiny": {
    "ask": "Length of `[x for x in range(5) if x > 2]`?",
    "answer": "2."
   },
   "trick": "Read the loop first.",
   "trap": "`a if t else b` keeps every item.",
   "drill": [
    "6406532135755",
    "6406531861001",
    "6406531851636",
    "6406531851634",
    "6406531043049",
    "640653903563"
   ]
  },
  {
   "id": "searching-filtering-and-combining-lists",
   "concept": [
    "searching-filtering-and-combining-lists"
   ],
   "tone": 5,
   "title": "One pass over a list",
   "spot": [
    "Best, count or total in a loop",
    "`zip`, `enumerate`"
   ],
   "formula": "\\htmlClass{nh-i1}{\\text{start}} \\;\\; \\htmlClass{nh-i2}{\\text{update}}",
   "parts": [
    [
     "$\\text{start}$",
     "From a real item.",
     1
    ],
    [
     "$\\text{update}$",
     "When the test holds.",
     2
    ]
   ],
   "tiny": {
    "ask": "`zip` of lengths 3 and 5 gives how many pairs?",
    "answer": "3."
   },
   "trick": "Trace the remembered value.",
   "trap": "Do not remove from the list you loop over.",
   "drill": [
    "6406531043041",
    "640653815856",
    "640653696621",
    "640653565446",
    "640653565445",
    "640653565440"
   ]
  },
  {
   "id": "tuples",
   "concept": [
    "tuples"
   ],
   "tone": 1,
   "title": "Tuples",
   "spot": [
    "Round brackets and commas",
    "Unpacking `a, b = t`"
   ],
   "formula": "\\htmlClass{nh-i1}{\\text{(5,)}} \\ne \\htmlClass{nh-i2}{\\text{(5)}}",
   "parts": [
    [
     "$\\text{(5,)}$",
     "A tuple of one.",
     1
    ],
    [
     "$\\text{(5)}$",
     "Just a number.",
     2
    ]
   ],
   "tiny": {
    "ask": "Can a tuple be a dictionary key?",
    "answer": "Yes, if everything in it is fixed."
   },
   "trick": "Count the top level items.",
   "trap": "A list inside a tuple can still change.",
   "drill": [
    "6406532127545",
    "6406531861002",
    "6406531851635",
    "6406531043050",
    "640653815850",
    "640653563184"
   ]
  }
 ]
};
  A.cheat["py-dicts"] = {
 "lookup": [
  [
   "Build a dict",
   "Key, then update.",
   "",
   "counting-and-grouping-with-dictionaries"
  ],
  [
   "Which key",
   "Order of adding.",
   "",
   "dictionary-methods-and-iteration"
  ],
  [
   "Overlap",
   "Two circles.",
   "",
   "sets"
  ]
 ],
 "cards": [
  {
   "id": "counting-and-grouping-with-dictionaries",
   "concept": [
    "counting-and-grouping-with-dictionaries"
   ],
   "tone": 1,
   "title": "Count and group",
   "spot": [
    "`d = {}` filled in a loop",
    "`get(k, 0) + 1`"
   ],
   "formula": "\\htmlClass{nh-i1}{\\text{key}} \\to \\htmlClass{nh-i2}{\\text{old}} \\to \\htmlClass{nh-i3}{\\text{new}}",
   "parts": [
    [
     "$\\text{key}$",
     "Each item.",
     1
    ],
    [
     "$\\text{old}$",
     "Old value.",
     2
    ],
    [
     "$\\text{new}$",
     "New value.",
     3
    ]
   ],
   "tiny": {
    "ask": "Keys of `{'a': 1, 'a': 2}`?",
    "answer": "One key, with value 2."
   },
   "trick": "Write the dictionary after each turn.",
   "trap": "`d[k]` fails for a new key.",
   "drill": [
    "6406532135754",
    "6406532135752",
    "6406532127546",
    "6406532127543",
    "6406531861005",
    "6406531861004"
   ]
  },
  {
   "id": "dictionary-methods-and-iteration",
   "concept": [
    "dictionary-methods-and-iteration"
   ],
   "tone": 2,
   "title": "Walk a dictionary",
   "spot": [
    "`items()`, `values()`, `max(d, key=d.get)`",
    "`for k in d`"
   ],
   "formula": "\\htmlClass{nh-i1}{\\text{for k in d}} \\;\\; \\htmlClass{nh-i2}{\\text{d.items()}}",
   "parts": [
    [
     "$\\text{for k in d}$",
     "Keys.",
     1
    ],
    [
     "$\\text{d.items()}$",
     "Pairs.",
     2
    ]
   ],
   "tiny": {
    "ask": "What does `max({'a': 9, 'b': 1})` give?",
    "answer": "`'b'`: keys are compared."
   },
   "trick": "Ask whether keys or values are compared.",
   "trap": "Do not change the size while looping.",
   "drill": [
    "6406532135765",
    "6406532135764",
    "640653903562",
    "640653903553",
    "640653815863",
    "640653696622"
   ]
  },
  {
   "id": "sets",
   "concept": [
    "sets"
   ],
   "tone": 3,
   "title": "Sets",
   "spot": [
    "`set()`, `&`, `|`, `-`, `^`",
    "Common or missing items"
   ],
   "formula": "\\htmlClass{nh-i1}{\\text{a \\& b}} \\;\\; \\htmlClass{nh-i2}{\\text{a - b}} \\;\\; \\htmlClass{nh-i3}{\\text{a \\textasciicircum{} b}}",
   "parts": [
    [
     "$\\text{a \\& b}$",
     "In both.",
     1
    ],
    [
     "$\\text{a - b}$",
     "Only in a.",
     2
    ],
    [
     "$\\text{a \\textasciicircum{} b}$",
     "In exactly one.",
     3
    ]
   ],
   "tiny": {
    "ask": "Size of `set('aabb')`?",
    "answer": "2."
   },
   "trick": "Write each set without repeats.",
   "trap": "`{}` is a dictionary.",
   "drill": [
    "6406531043054",
    "6406531043053",
    "640653903557",
    "640653815849",
    "640653565448"
   ]
  }
 ]
};
  A.cheat["py-functions"] = {
 "lookup": [
  [
   "Call result",
   "Bind, run, return.",
   "",
   "arguments-defaults-and-return-values"
  ],
  [
   "Pipeline",
   "Inner call first.",
   "",
   "lambda-map-filter-zip-and-enumerate"
  ]
 ],
 "cards": [
  {
   "id": "arguments-defaults-and-return-values",
   "concept": [
    "arguments-defaults-and-return-values"
   ],
   "tone": 1,
   "title": "Arguments",
   "spot": [
    "Defaults and keywords",
    "No `return`"
   ],
   "formula": "\\htmlClass{nh-i1}{\\text{place}} \\to \\htmlClass{nh-i2}{\\text{name}} \\to \\htmlClass{nh-i3}{\\text{default}}",
   "parts": [
    [
     "$\\text{place}$",
     "Positional: by place.",
     1
    ],
    [
     "$\\text{name}$",
     "Keyword: by name.",
     2
    ],
    [
     "$\\text{default}$",
     "If not passed.",
     3
    ]
   ],
   "tiny": {
    "ask": "Value of a function with no `return`?",
    "answer": "`None`."
   },
   "trick": "Fill the parameters before the body.",
   "trap": "A default is made once, at `def`.",
   "drill": [
    "6406531043058",
    "6406531043057",
    "640653565434"
   ]
  },
  {
   "id": "lambda-map-filter-zip-and-enumerate",
   "concept": [
    "lambda-map-filter-zip-and-enumerate"
   ],
   "tone": 3,
   "title": "map, filter, lambda",
   "spot": [
    "`lambda` inside a call",
    "`zip`, `enumerate`"
   ],
   "formula": "\\htmlClass{nh-i1}{\\text{filter}} \\to \\htmlClass{nh-i2}{\\text{map}} \\to \\htmlClass{nh-i3}{\\text{list}}",
   "parts": [
    [
     "$\\text{filter}$",
     "Keeps.",
     1
    ],
    [
     "$\\text{map}$",
     "Changes.",
     2
    ],
    [
     "$\\text{list}$",
     "Collects.",
     3
    ]
   ],
   "tiny": {
    "ask": "Can a `map` object be read twice?",
    "answer": "No, it is used up."
   },
   "trick": "Work from the inside out.",
   "trap": "`filter(None, xs)` drops false items.",
   "drill": [
    "6406532127544"
   ]
  }
 ]
};
  A.cheat["py-recursion"] = {
 "lookup": [
  [
   "Output",
   "Down, then up.",
   "",
   "tracing-recursive-calls"
  ],
  [
   "Complete the code",
   "Base, shrink, combine.",
   "",
   "writing-recursive-functions"
  ]
 ],
 "cards": [
  {
   "id": "tracing-recursive-calls",
   "concept": [
    "tracing-recursive-calls"
   ],
   "tone": 1,
   "title": "Trace recursion",
   "spot": [
    "A function that calls itself",
    "Print before or after the call"
   ],
   "formula": "\\htmlClass{nh-i1}{\\text{call down}} \\to \\htmlClass{nh-i2}{\\text{return up}}",
   "parts": [
    [
     "$\\text{call down}$",
     "Until the base case.",
     1
    ],
    [
     "$\\text{return up}$",
     "Fill the values.",
     2
    ]
   ],
   "tiny": {
    "ask": "When does code after the recursive call run?",
    "answer": "On the way back."
   },
   "trick": "Indent one line per call.",
   "trap": "Two calls make a tree, not a line.",
   "drill": [
    "6406532135762",
    "6406532135760",
    "6406532135758",
    "6406532135749",
    "6406532127554",
    "6406532127550"
   ]
  },
  {
   "id": "writing-recursive-functions",
   "concept": [
    "writing-recursive-functions"
   ],
   "tone": 2,
   "title": "Write recursion",
   "spot": [
    "“which line completes it”",
    "A base case to choose"
   ],
   "formula": "\\htmlClass{nh-i1}{\\text{base case}} \\;\\; \\htmlClass{nh-i2}{\\text{smaller call}}",
   "parts": [
    [
     "$\\text{base case}$",
     "Answered directly.",
     1
    ],
    [
     "$\\text{smaller call}$",
     "Moves towards it.",
     2
    ]
   ],
   "tiny": {
    "ask": "What is missing from `f(n - 1)` on its own line?",
    "answer": "`return`."
   },
   "trick": "Test the smallest two inputs.",
   "trap": "A step of 2 can jump over `n == 0`.",
   "drill": [
    "6406532127552"
   ]
  }
 ]
};
  A.cheat["py-errors"] = {
 "lookup": [
  [
   "Which blocks",
   "Fail or not.",
   "",
   "try-except-else-and-finally"
  ],
  [
   "Name the error",
   "Type or value?",
   "",
   "raising-and-handling-errors"
  ],
  [
   "Call a library",
   "Import line first.",
   "",
   "modules-and-libraries"
  ]
 ],
 "cards": [
  {
   "id": "try-except-else-and-finally",
   "concept": [
    "try-except-else-and-finally"
   ],
   "tone": 1,
   "title": "try, except, finally",
   "spot": [
    "A `try` block",
    "`else` or `finally`"
   ],
   "formula": "\\htmlClass{nh-i1}{\\text{try}} \\to \\htmlClass{nh-i2}{\\text{handle}} \\to \\htmlClass{nh-i3}{\\text{finally}}",
   "parts": [
    [
     "$\\text{try}$",
     "Until it fails.",
     1
    ],
    [
     "$\\text{handle}$",
     "except or else.",
     2
    ],
    [
     "$\\text{finally}$",
     "Always.",
     3
    ]
   ],
   "tiny": {
    "ask": "Does `finally` run after a `return`?",
    "answer": "Yes."
   },
   "trick": "Jump out at the failing line.",
   "trap": "A loop inside `try` ends at the first error.",
   "drill": [
    "6406531043046",
    "640653903545",
    "640653815862",
    "640653696630",
    "640653611445",
    "640653565442"
   ]
  },
  {
   "id": "raising-and-handling-errors",
   "concept": [
    "raising-and-handling-errors"
   ],
   "tone": 2,
   "title": "Errors and their names",
   "spot": [
    "`raise`, `except X as e`",
    "Which error happens"
   ],
   "formula": "\\htmlClass{nh-i1}{\\text{Value}} \\;\\; \\htmlClass{nh-i2}{\\text{Type}} \\;\\; \\htmlClass{nh-i3}{\\text{Key}}",
   "parts": [
    [
     "$\\text{Value}$",
     "ValueError: bad value.",
     1
    ],
    [
     "$\\text{Type}$",
     "TypeError: wrong type.",
     2
    ],
    [
     "$\\text{Key}$",
     "KeyError: missing key.",
     3
    ]
   ],
   "tiny": {
    "ask": "What does `int('two')` raise?",
    "answer": "`ValueError`."
   },
   "trick": "Name the error before reading the clauses.",
   "trap": "An unmatched error travels up.",
   "drill": [
    "6406532135759",
    "6406532127551",
    "6406531861007",
    "6406531851640",
    "640653563178"
   ]
  },
  {
   "id": "modules-and-libraries",
   "concept": [
    "modules-and-libraries"
   ],
   "tone": 3,
   "title": "Modules",
   "spot": [
    "`import`, `from`, `as`",
    "`math` and `random`"
   ],
   "formula": "\\htmlClass{nh-i1}{\\text{import}} \\;\\; \\htmlClass{nh-i2}{\\text{from}}",
   "parts": [
    [
     "$\\text{import}$",
     "import math: math.pi",
     1
    ],
    [
     "$\\text{from}$",
     "from math import pi: pi",
     2
    ]
   ],
   "tiny": {
    "ask": "What is `math.floor(-0.5)`?",
    "answer": "-1."
   },
   "trick": "Check which names the import gives.",
   "trap": "`int` cuts towards zero; `floor` goes down.",
   "drill": [
    "640653563173"
   ]
  }
 ]
};
  A.cheat["py-files"] = {
 "lookup": [
  [
   "What is read",
   "Follow the pointer.",
   "",
   "reading-files"
  ],
  [
   "File contents",
   "Mode, then writes.",
   "",
   "writing-and-appending-files"
  ]
 ],
 "cards": [
  {
   "id": "reading-files",
   "concept": [
    "reading-files"
   ],
   "tone": 1,
   "title": "Read a file",
   "spot": [
    "`read`, `readline`, `for line in f`",
    "`seek` and `tell`"
   ],
   "formula": "\\htmlClass{nh-i1}{\\text{read}} \\to \\htmlClass{nh-i2}{\\text{line}} \\to \\htmlClass{nh-i3}{\\text{seek}}",
   "parts": [
    [
     "$\\text{read}$",
     "read(n): n characters.",
     1
    ],
    [
     "$\\text{line}$",
     "readline(): to newline.",
     2
    ],
    [
     "$\\text{seek}$",
     "seek(0): start again.",
     3
    ]
   ],
   "tiny": {
    "ask": "What does `read()` give at the end?",
    "answer": "An empty string."
   },
   "trick": "Move a mark along the text.",
   "trap": "Newlines count as characters.",
   "drill": [
    "6406532135757",
    "6406532127549",
    "6406531043048",
    "640653903549",
    "640653815857",
    "640653611448"
   ]
  },
  {
   "id": "writing-and-appending-files",
   "concept": [
    "writing-and-appending-files"
   ],
   "tone": 2,
   "title": "Write a file",
   "spot": [
    "A mode letter in `open`",
    "“contents of the file after”"
   ],
   "formula": "\\htmlClass{nh-i1}{\\text{w}} \\;\\; \\htmlClass{nh-i2}{\\text{a}} \\;\\; \\htmlClass{nh-i3}{\\text{r+}}",
   "parts": [
    [
     "$\\text{w}$",
     "Empty, then write.",
     1
    ],
    [
     "$\\text{a}$",
     "Add at the end.",
     2
    ],
    [
     "$\\text{r+}$",
     "Write over.",
     3
    ]
   ],
   "tiny": {
    "ask": "Does `write` add a newline?",
    "answer": "No."
   },
   "trick": "Read the mode first.",
   "trap": "`w` wipes even if nothing is written.",
   "drill": [
    "6406531860998",
    "6406531851631",
    "6406531043039",
    "640653903550",
    "640653815847",
    "640653696624"
   ]
  }
 ]
};
  A.cheat["py-oop"] = {
 "lookup": [
  [
   "Attribute value",
   "Object, then class.",
   "",
   "objects-attributes-and-methods"
  ],
  [
   "Which method",
   "Child before parent.",
   "",
   "inheritance-and-overriding"
  ]
 ],
 "cards": [
  {
   "id": "objects-attributes-and-methods",
   "concept": [
    "objects-attributes-and-methods"
   ],
   "tone": 1,
   "title": "Objects and attributes",
   "spot": [
    "`class`, `self`, `__init__`",
    "A value set in the class body"
   ],
   "formula": "\\htmlClass{nh-i1}{\\text{self.x}} \\ne \\htmlClass{nh-i2}{\\text{Cls.x}}",
   "parts": [
    [
     "$\\text{self.x}$",
     "One object's.",
     1
    ],
    [
     "$\\text{Cls.x}$",
     "Shared.",
     2
    ]
   ],
   "tiny": {
    "ask": "Where does `obj.x = 1` store?",
    "answer": "On the object."
   },
   "trick": "One box per object.",
   "trap": "`obj.x += 1` makes an own attribute.",
   "drill": [
    "6406532135756",
    "6406532135750",
    "6406532127560",
    "6406532127559",
    "6406531043040",
    "640653903546"
   ]
  },
  {
   "id": "inheritance-and-overriding",
   "concept": [
    "inheritance-and-overriding"
   ],
   "tone": 2,
   "title": "Inheritance",
   "spot": [
    "`class B(A)`",
    "`super()`"
   ],
   "formula": "\\htmlClass{nh-i1}{\\text{object's class}} \\to \\htmlClass{nh-i2}{\\text{parent}}",
   "parts": [
    [
     "$\\text{object's class}$",
     "Searched first.",
     1
    ],
    [
     "$\\text{parent}$",
     "Searched next.",
     2
    ]
   ],
   "tiny": {
    "ask": "A parent method calls `self.f()`. Whose `f`?",
    "answer": "The object's class first."
   },
   "trick": "Restart the search at the object.",
   "trap": "No `super().__init__` means no parent attributes.",
   "drill": [
    "640653903560",
    "640653903559",
    "640653815859",
    "640653611457",
    "640653563197"
   ]
  }
 ]
};
})();
