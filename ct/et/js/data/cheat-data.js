/* Cheat sheet for CT End term, written by hand; emit leaves it alone. A formula card: {id, concept: [toc.js ids], tone: 1-5, title,
 * spot: [..], idea or formula, parts: [[symbol, meaning, tone]], tiny: {ask, answer}, trick, trap,
 * drill: [question ids, never from the newest day's papers]}. */
(function () {
  var A = window.APP;
  A.cheat = A.cheat || {};

  A.cheat["ct-loops"] = {
    "lookup": [
    [
      "\"A = A + ...\" or \"if X.m > max\"",
      "Follow the variable over three rows of your own.",
      "",
      "running-totals-and-maximums"
    ],
    [
      "\"first\", \"last\", \"longest gap\"",
      "Check what happens when two values are equal.",
      "",
      "ties-and-longest-gaps"
    ],
    [
      "\"count\", \"collect\" with a condition",
      "Name which rows reach the line that changes the result.",
      "",
      "counting-and-collecting-in-one-pass"
    ]
  ],
    "cards": [
    {
      "id": "running-totals-and-maximums",
      "concept": [
        "running-totals-and-maximums"
      ],
      "tone": 1,
      "title": "Running total and maximum",
      "spot": [
        "One `while` over all cards with a variable that carries over."
      ],
      "idea": "```\nif(X.Marks > max){\n  max = X.Marks\n}\n```",
      "parts": [
        [
          "`max = 0`",
          "The start value: below every mark.",
          1
        ],
        [
          "`>`",
          "Keeps the first of equal values; `>=` keeps the last.",
          2
        ]
      ],
      "tiny": {
        "ask": "Marks 4, 9, 9 in that order, with `>`. Which row does `max` remember?",
        "answer": "The second row: the third is not strictly larger."
      },
      "trick": "A maximum or a total does not depend on the order of the rows; which row is remembered can.",
      "trap": "Starting a minimum at 0.",
      "drill": [
        "640653902282",
        "640653814926",
        "640653565557",
        "640653563293"
      ]
    },
    {
      "id": "ties-and-longest-gaps",
      "concept": [
        "ties-and-longest-gaps"
      ],
      "tone": 2,
      "title": "Ties and longest runs",
      "spot": [
        "A variable that remembers a position as well as a value."
      ],
      "idea": "```\nif(gap > best){\n  best = gap\n  start = previous\n}\n```",
      "parts": [
        [
          "`>`",
          "The earliest winner is kept.",
          1
        ],
        [
          "`>=`",
          "The latest winner is kept.",
          2
        ]
      ],
      "tiny": {
        "ask": "Gaps 3, 5, 5. With `>=`, which gap is stored?",
        "answer": "The third one, the later of the two 5s."
      },
      "trick": "Make a two-column table: row, value of `best`.",
      "trap": "Ignoring the tie.",
      "drill": [
        "640653565570",
        "640653563306",
        "640653565571",
        "640653563307"
      ]
    },
    {
      "id": "counting-and-collecting-in-one-pass",
      "concept": [
        "counting-and-collecting-in-one-pass"
      ],
      "tone": 3,
      "title": "Filter inside one pass",
      "spot": [
        "A list or a counter grows inside an `if`."
      ],
      "idea": "```\nif(X.Marks > 50){\n  L = L ++ [X.Name]\n}\n```",
      "parts": [
        [
          "`if`",
          "Chooses the rows.",
          1
        ],
        [
          "`++`",
          "Adds to the end, so the reading order is kept.",
          2
        ]
      ],
      "tiny": {
        "ask": "Marks 40, 60, 80. What is `L` for names a, b, c?",
        "answer": "`[\"b\", \"c\"]`."
      },
      "trick": "Loop over the list of the thing you are counting.",
      "trap": "Counting the neighbours instead of the items.",
      "drill": [
        "640653696599",
        "640653611551",
        "640653563286"
      ]
    }
  ]
};

  A.cheat["ct-filtering"] = {
    "lookup": [
    [
      "\"neither\", \"not both\", \"at least one\"",
      "Turn the words into a condition, then test all four cases.",
      "",
      "and-or-and-not"
    ],
    [
      "\"flag = True\", \"if flag\"",
      "Write which rows leave the flag True.",
      "",
      "flags"
    ],
    [
      "\"else\" inside an \"if\"",
      "Draw the path to the line, collecting each condition.",
      "",
      "nested-tests-and-else-branches"
    ],
    [
      "\"above average\", \"C = A + B\"",
      "Work out the average or the code for each kind of row first.",
      "",
      "averages-maximums-and-codes"
    ]
  ],
    "cards": [
    {
      "id": "and-or-and-not",
      "concept": [
        "and-or-and-not"
      ],
      "tone": 1,
      "title": "and, or and not",
      "spot": [
        "Two yes or no properties combined."
      ],
      "idea": "```\nnot(A or B)   is   (not A) and (not B)\nnot(A and B)  is   (not A) or (not B)\n```",
      "parts": [
        [
          "`and`",
          "Both must hold.",
          1
        ],
        [
          "`or`",
          "At least one holds.",
          2
        ],
        [
          "`not`",
          "Flips the whole bracket.",
          3
        ]
      ],
      "tiny": {
        "ask": "A is True, B is False. Value of `not(A or B)`?",
        "answer": "`A or B` is True, so False."
      },
      "trick": "At least one equals all minus none.",
      "trap": "Negating each part but keeping the same connective.",
      "drill": [
        "6406532135728",
        "6406532124675",
        "640653814928",
        "640653611540"
      ]
    },
    {
      "id": "flags",
      "concept": [
        "flags"
      ],
      "tone": 2,
      "title": "Boolean flags",
      "spot": [
        "A variable set True or False before it is used."
      ],
      "idea": "```\nflag = False\nif(X.a > 80){\n  flag = True\n}\n```",
      "parts": [
        [
          "reset",
          "A flag set inside the loop starts again for each row.",
          1
        ],
        [
          "test",
          "The later `if` reads the last value written.",
          2
        ]
      ],
      "tiny": {
        "ask": "The flag is set False outside the loop and only ever set True. After one match, then a miss?",
        "answer": "It stays True."
      },
      "trick": "Find every line that writes the flag before you read it.",
      "trap": "Forgetting whether the flag resets for each row.",
      "drill": [
        "640653565554",
        "640653563290",
        "640653565573",
        "640653563309",
        "640653565575"
      ]
    },
    {
      "id": "nested-tests-and-else-branches",
      "concept": [
        "nested-tests-and-else-branches"
      ],
      "tone": 3,
      "title": "Nested if and else",
      "spot": [
        "Tests inside tests, with counters in different branches."
      ],
      "idea": "```\nif(P){\n  if(Q){ A = A + 1 }\n  else{ B = B + 1 }\n}\n```",
      "parts": [
        [
          "`A`",
          "Rows with P and Q.",
          1
        ],
        [
          "`B`",
          "Rows with P and not Q.",
          2
        ]
      ],
      "tiny": {
        "ask": "Where do rows without P go?",
        "answer": "Nowhere: neither counter changes."
      },
      "trick": "An `else` belongs to the nearest open `if`.",
      "trap": "Giving the else branch the rows that fail the outer test.",
      "drill": [
        "640653814929",
        "640653696597",
        "640653565555",
        "640653563291",
        "640653565558"
      ]
    },
    {
      "id": "averages-maximums-and-codes",
      "concept": [
        "averages-maximums-and-codes"
      ],
      "tone": 4,
      "title": "Averages, maximums and codes",
      "spot": [
        "Two passes: one to measure, one to compare. Or small numbers standing for properties."
      ],
      "idea": "```\nA = 1 or -1\nB = 1 or 0\nC = A + B\n```",
      "parts": [
        [
          "each sum",
          "Stands for one combination.",
          1
        ],
        [
          "`C > 0`",
          "Read it as the set of combinations that give it.",
          2
        ]
      ],
      "tiny": {
        "ask": "With the codes above, which combinations give `C == 0`?",
        "answer": "Only A = -1 with B = 1."
      },
      "trick": "List all four sums before matching.",
      "trap": "Using the average before the first pass has finished.",
      "drill": [
        "640653696595",
        "640653696594"
      ]
    }
  ]
};

  A.cheat["ct-procedures"] = {
    "lookup": [
    [
      "\"either but not both\"",
      "Check the four cases: only the two mixed ones are true.",
      "",
      "either-but-not-both"
    ],
    [
      "\"Procedure ... return(flag)\"",
      "List every path to `return`.",
      "",
      "flags-set-inside-a-procedure"
    ],
    [
      "\"What does the procedure return?\"",
      "Run it on two tiny inputs and compare with the choices.",
      "",
      "what-a-procedure-computes"
    ]
  ],
    "cards": [
    {
      "id": "either-but-not-both",
      "concept": [
        "either-but-not-both"
      ],
      "tone": 1,
      "title": "Exactly one of two",
      "spot": [
        "Two tests and a result that should reject \"both\"."
      ],
      "idea": "```\nreturn((A or B) and not(A and B))\n```",
      "parts": [
        [
          "`A or B`",
          "At least one.",
          1
        ],
        [
          "`not(A and B)`",
          "Not both.",
          2
        ]
      ],
      "tiny": {
        "ask": "With flags 0 and 1, which sum means exactly one?",
        "answer": "`A + B == 1`."
      },
      "trick": "On Booleans, `A != B` says the same.",
      "trap": "Settling for a plain `or`.",
      "drill": [
        "6406532124674",
        "6406532135727",
        "640653814918",
        "640653696603",
        "640653611543"
      ]
    },
    {
      "id": "flags-set-inside-a-procedure",
      "concept": [
        "flags-set-inside-a-procedure"
      ],
      "tone": 2,
      "title": "Flags inside a procedure",
      "spot": [
        "A procedure that decides True or False about a row."
      ],
      "idea": "```\nflag = False\nif(...){ flag = True }\nreturn(flag)\n```",
      "parts": [
        [
          "start value",
          "What is returned if no test fires.",
          1
        ],
        [
          "`exitloop`",
          "Stops a later row from undoing the answer.",
          2
        ]
      ],
      "tiny": {
        "ask": "No test fires. What comes back?",
        "answer": "The start value, here False."
      },
      "trick": "Try one word or row that should pass and one that should fail.",
      "trap": "Reading only the lines inside the `if`.",
      "drill": [
        "640653902278",
        "640653565561",
        "640653563297"
      ]
    },
    {
      "id": "what-a-procedure-computes",
      "concept": [
        "what-a-procedure-computes"
      ],
      "tone": 3,
      "title": "Name what a procedure does",
      "spot": [
        "A loop inside a procedure with one result."
      ],
      "idea": "```\nProcedure f(X)\n  ...\n  return(result)\nEnd f\n```",
      "parts": [
        [
          "parameter",
          "A copy of the value passed in.",
          1
        ],
        [
          "`return`",
          "Leaves at once.",
          2
        ]
      ],
      "tiny": {
        "ask": "A loop returns False when some j from 2 to X-1 divides X, else True. What is it testing, for X above 1?",
        "answer": "Whether X is prime."
      },
      "trick": "Test the input 1 and the smallest interesting case.",
      "trap": "Guessing from the procedure name.",
      "drill": [
        "6406531851609",
        "640653902289",
        "640653902290"
      ]
    }
  ]
};

  A.cheat["ct-nested"] = {
    "lookup": [
    [
      "\"Move X to Table 2\" then a loop over the rest",
      "Count the pairs: n(n-1)/2.",
      "",
      "comparing-every-pair"
    ],
    [
      "\"A = 1 ... N = max or min\"",
      "Find where X goes and where A starts.",
      "",
      "grouping-with-repeated-passes"
    ]
  ],
    "cards": [
    {
      "id": "comparing-every-pair",
      "concept": [
        "comparing-every-pair"
      ],
      "tone": 1,
      "title": "Comparing every pair",
      "spot": [
        "A loop inside a loop, with a third table used to hold the rows."
      ],
      "idea": "```\nRead X; Move X to Table 2\nwhile(Table 1 has more rows){\n  Read Y; Move Y to Table 3\n}\n```",
      "parts": [
        [
          "outer loop",
          "Picks X once.",
          1
        ],
        [
          "inner loop",
          "Compares X with every row still left.",
          2
        ],
        [
          "move back",
          "Returns the rows for the next X.",
          3
        ]
      ],
      "tiny": {
        "ask": "Four rows. How many pairs are compared?",
        "answer": "4 × 3 / 2 = 6."
      },
      "trick": "Each unordered pair is met exactly once.",
      "trap": "Counting ordered pairs.",
      "drill": [
        "6406531860977",
        "6406531851610",
        "640653902276",
        "640653611545",
        "640653611546"
      ]
    },
    {
      "id": "grouping-with-repeated-passes",
      "concept": [
        "grouping-with-repeated-passes"
      ],
      "tone": 2,
      "title": "One group per pass",
      "spot": [
        "Each outer pass removes all rows that share a name."
      ],
      "idea": "```\nRead X; Move X to Table 2\n...if same as X: A = A + 1\nif(A > N){ N = A }\n```",
      "parts": [
        [
          "`A` starts at 1",
          "The held row is counted.",
          1
        ],
        [
          "`A` starts at 0",
          "The count is one short.",
          2
        ],
        [
          "`count`",
          "One per group.",
          3
        ]
      ],
      "tiny": {
        "ask": "A group has 3 rows and A starts at 0 after X is moved. Value of A?",
        "answer": "2."
      },
      "trick": "Run it on one group of two and one of one.",
      "trap": "Forgetting the row held in X.",
      "drill": [
        "6406532135726",
        "6406531860985",
        "6406531851618",
        "640653814917",
        "640653696606"
      ]
    }
  ]
};

  A.cheat["ct-lists"] = {
    "lookup": [
    [
      "\"rest(L)\", \"init(L)\", a list of lists",
      "Write the list after each pass.",
      "",
      "list-operations-and-tails"
    ],
    [
      "\"the code may have mistakes\"",
      "Insert a value into a three-item list and watch each line.",
      "",
      "faults-in-a-sorted-insert"
    ],
    [
      "\"ends with a full stop\"",
      "Mark where the inner list is reset.",
      "",
      "sentences-as-lists"
    ],
    [
      "\"first(L1) ... last(L2)\"",
      "Line up the items each call or pass actually pairs.",
      "",
      "walking-two-lists"
    ],
    [
      "\"When is flag False?\"",
      "Ask: can a later item set it back?",
      "",
      "flags-over-a-list"
    ]
  ],
    "cards": [
    {
      "id": "list-operations-and-tails",
      "concept": [
        "list-operations-and-tails"
      ],
      "tone": 1,
      "title": "first, last, rest, init",
      "spot": [
        "List procedures applied to lists that hold lists."
      ],
      "idea": "```\nfirst(L)  last(L)   -> one item\nrest(L)   init(L)   -> a list\n```",
      "parts": [
        [
          "item",
          "A number or a word.",
          1
        ],
        [
          "list",
          "Still a list even with one item.",
          2
        ]
      ],
      "tiny": {
        "ask": "Is `first([5])` equal to `[5]`?",
        "answer": "No: it is the number 5."
      },
      "trick": "In a list of lists, `first` returns an inner list.",
      "trap": "Treating a one-item list as its item.",
      "drill": [
        "6406532124684",
        "6406532135736",
        "6406531860983",
        "6406531851616",
        "640653814931"
      ]
    },
    {
      "id": "faults-in-a-sorted-insert",
      "concept": [
        "faults-in-a-sorted-insert"
      ],
      "tone": 2,
      "title": "Faults in a sorted insert",
      "spot": [
        "A flag, a comparison and a `++` inside one loop."
      ],
      "idea": "```\nif(not inserted and x > z){\n  newList = newList ++ [x]\n}\nnewList = newList ++ [z]\n```",
      "parts": [
        [
          "flag",
          "Starts False, becomes True once.",
          1
        ],
        [
          "comparison",
          "Matches ascending or descending order.",
          2
        ],
        [
          "order of `++`",
          "Writing `[z] ++ newList` reverses.",
          3
        ]
      ],
      "tiny": {
        "ask": "Descending list 8, 4 and x = 6. Where is x placed?",
        "answer": "Before 4, the first smaller item."
      },
      "trick": "Test three values: before the start, in the middle, after the end.",
      "trap": "Stopping at the first fault when several are asked.",
      "drill": [
        "6406532124682",
        "6406532135734",
        "640653814930",
        "640653565567",
        "640653563303"
      ]
    },
    {
      "id": "sentences-as-lists",
      "concept": [
        "sentences-as-lists"
      ],
      "tone": 3,
      "title": "Sentences as lists",
      "spot": [
        "One list grows word by word and is stored at each full stop."
      ],
      "idea": "```\nS = S ++ [X.Word]\nif(ends with full stop){\n  All = All ++ [S]\n  S = []\n}\n```",
      "parts": [
        [
          "`S`",
          "The sentence being built.",
          1
        ],
        [
          "`All`",
          "One entry per sentence.",
          2
        ]
      ],
      "tiny": {
        "ask": "Words: \"Hi there.\" \"Go.\" How long is All?",
        "answer": "2."
      },
      "trick": "The length of the outer list is the number of sentences.",
      "trap": "Forgetting the reset.",
      "drill": [
        "6406532135730",
        "6406532124685",
        "640653814919",
        "640653611549",
        "640653611550"
      ]
    },
    {
      "id": "walking-two-lists",
      "concept": [
        "walking-two-lists"
      ],
      "tone": 4,
      "title": "Walking two lists",
      "spot": [
        "Two lists shortened together, sometimes from different ends."
      ],
      "idea": "```\nfirst(L1) * last(L2)\nrest(L1), init(L2)\n```",
      "parts": [
        [
          "same ends",
          "Pairs items at the same position.",
          1
        ],
        [
          "opposite ends",
          "Pairs the first with the last.",
          2
        ]
      ],
      "tiny": {
        "ask": "L1 = [1, 2], L2 = [3, 4], opposite ends. Sum of products?",
        "answer": "1×4 + 2×3 = 10."
      },
      "trick": "Write the pairs in a row before multiplying.",
      "trap": "Assuming equal positions.",
      "drill": [
        "6406532124681",
        "640653902277",
        "640653814924",
        "640653814925"
      ]
    },
    {
      "id": "flags-over-a-list",
      "concept": [
        "flags-over-a-list"
      ],
      "tone": 5,
      "title": "A flag over a whole list",
      "spot": [
        "A claim about all items of a list."
      ],
      "idea": "```\nflag = True\nforeach x in L{\n  if(bad(x)){ flag = False }\n}\n```",
      "parts": [
        [
          "only one write",
          "True means every item passed.",
          1
        ],
        [
          "`else flag = True`",
          "Only the last item counts.",
          2
        ]
      ],
      "tiny": {
        "ask": "With an else that sets True, items bad, good. Final flag?",
        "answer": "True: the last item decides."
      },
      "trick": "A correct for-all check never sets the flag back.",
      "trap": "Reading only the first bad item.",
      "drill": [
        "6406531860982",
        "6406531851615",
        "640653902281",
        "640653611547"
      ]
    }
  ]
};

  A.cheat["ct-dictionaries"] = {
    "lookup": [
    [
      "\"isKey\" with \"+ 1\"",
      "Check both branches on the first and second visit of a key.",
      "",
      "counting-with-a-dictionary"
    ],
    [
      "\"At the end, D[k] stores ...\"",
      "Trace one key through two rows that share it.",
      "",
      "what-a-dictionary-holds-at-the-end"
    ],
    [
      "\"highest ... in each city\"",
      "Set the start value for a new key, then compare.",
      "",
      "maximum-and-minimum-by-group"
    ],
    [
      "\"D[a][b] = D[a][b] ++ [x]\"",
      "Create the inner container before adding to it.",
      "",
      "dictionaries-that-hold-lists"
    ]
  ],
    "cards": [
    {
      "id": "counting-with-a-dictionary",
      "concept": [
        "counting-with-a-dictionary"
      ],
      "tone": 1,
      "title": "Counting with a dictionary",
      "spot": [
        "A count per name, letter or city."
      ],
      "idea": "```\nif(isKey(D, k)){ D[k] = D[k] + 1 }\nelse{ D[k] = 1 }\n```",
      "parts": [
        [
          "new key",
          "Starts at 1.",
          1
        ],
        [
          "old key",
          "Adds 1 to what is there.",
          2
        ]
      ],
      "tiny": {
        "ask": "With `not isKey` in the first line, what fails?",
        "answer": "A new key is added to before it exists."
      },
      "trick": "A repair may start at 0 and always add afterwards.",
      "trap": "Resetting the count in the old-key branch.",
      "drill": [
        "6406532135735",
        "6406532124683",
        "6406531860980",
        "6406531851617",
        "640653902284"
      ]
    },
    {
      "id": "what-a-dictionary-holds-at-the-end",
      "concept": [
        "what-a-dictionary-holds-at-the-end"
      ],
      "tone": 2,
      "title": "What the dictionary holds",
      "spot": [
        "A question about the meaning of keys and values."
      ],
      "idea": "```\nD[X.key] = X.value\n```",
      "parts": [
        [
          "plain write",
          "The last row with that key wins.",
          1
        ],
        [
          "write if new",
          "The first row wins.",
          2
        ],
        [
          "`keys(D)`",
          "A list with no promised order.",
          3
        ]
      ],
      "tiny": {
        "ask": "Rows (a,1), (a,2) with a plain write. D[\"a\"]?",
        "answer": "2."
      },
      "trick": "State the key and the value in words before reading the choices.",
      "trap": "Assuming old values are kept.",
      "drill": [
        "6406532124676",
        "6406532135729",
        "6406531851607",
        "6406531860974",
        "640653902283"
      ]
    },
    {
      "id": "maximum-and-minimum-by-group",
      "concept": [
        "maximum-and-minimum-by-group"
      ],
      "tone": 3,
      "title": "Maximum or minimum per group",
      "spot": [
        "A dictionary used to keep one best value per group."
      ],
      "idea": "```\nif(not isKey(D, k)){ D[k] = v }\nif(v > D[k]){ D[k] = v }\n```",
      "parts": [
        [
          "start",
          "The first value, or a bound that any value beats.",
          1
        ],
        [
          "comparison",
          "Sets maximum or minimum.",
          2
        ]
      ],
      "tiny": {
        "ask": "Start 0 and keep smaller values. What is stored?",
        "answer": "0 for every key."
      },
      "trick": "For a difference, check which value is subtracted from which.",
      "trap": "Missing that the difference is negative.",
      "drill": [
        "6406532124673",
        "6406531860975",
        "6406531851608",
        "640653902279",
        "640653814923"
      ]
    },
    {
      "id": "dictionaries-that-hold-lists",
      "concept": [
        "dictionaries-that-hold-lists"
      ],
      "tone": 4,
      "title": "Lists and dictionaries inside",
      "spot": [
        "Two levels of keys, or a list as the value."
      ],
      "idea": "```\nif(not isKey(D, a)){ D[a] = {} }\nif(not isKey(D[a], b)){ D[a][b] = [] }\nD[a][b] = D[a][b] ++ [x]\n```",
      "parts": [
        [
          "outer",
          "One entry per first key.",
          1
        ],
        [
          "inner",
          "One per second key.",
          2
        ],
        [
          "list",
          "All values in order.",
          3
        ]
      ],
      "tiny": {
        "ask": "Which line fails if the second `if` is dropped?",
        "answer": "The last one: there is no list to join to."
      },
      "trick": "Read `D[a][b]` aloud as a sentence.",
      "trap": "Appending to a key that was never created.",
      "drill": [
        "6406531860990",
        "6406531851623",
        "640653696608",
        "640653611579",
        "640653565559"
      ]
    }
  ]
};

  A.cheat["ct-graphs"] = {
    "lookup": [
    [
      "\"M[i][j] = 1 if ...\"",
      "Swap i and j and test the condition again.",
      "",
      "reading-a-matrix-entry"
    ],
    [
      "\"M[i][k] == 1 and M[k][j] == 1\"",
      "List the two-edge paths from the vertex asked about.",
      "",
      "paths-of-two-or-more-steps"
    ],
    [
      "\"count the neighbours\", \"clique\"",
      "Draw the graph and tick each edge once.",
      "",
      "degrees-and-cliques"
    ],
    [
      "\"A[i][j] + B[i][j]\"",
      "Find the largest value each part can give.",
      "",
      "several-matrices-together"
    ]
  ],
    "cards": [
    {
      "id": "reading-a-matrix-entry",
      "concept": [
        "reading-a-matrix-entry"
      ],
      "tone": 1,
      "title": "What one entry means",
      "spot": [
        "A matrix filled from a condition on two students or words."
      ],
      "idea": "```\nif(i != j and cond(i, j)){ M[i][j] = 1 }\n```",
      "parts": [
        [
          "symmetric condition",
          "The graph is undirected: M[i][j] = M[j][i].",
          1
        ],
        [
          "one-way condition",
          "At most one direction holds.",
          2
        ]
      ],
      "tiny": {
        "ask": "Edge when A[i] > A[j]. Can there be a cycle?",
        "answer": "No: the value would have to fall all the way round."
      },
      "trick": "Row i lists the edges leaving i; column j the edges entering j.",
      "trap": "Forgetting that equal values give no edge either way.",
      "drill": [
        "6406532135743",
        "6406531860993",
        "6406531851626",
        "640653902295",
        "640653696601"
      ]
    },
    {
      "id": "paths-of-two-or-more-steps",
      "concept": [
        "paths-of-two-or-more-steps"
      ],
      "tone": 2,
      "title": "Paths of two steps",
      "spot": [
        "A third loop over a middle vertex k."
      ],
      "idea": "```\nnew = M\nif(M[i][k] == 1 and M[k][j] == 1){\n  new[i][j] = 1\n}\n```",
      "parts": [
        [
          "old edges",
          "Stay, because new starts as a copy.",
          1
        ],
        [
          "one call",
          "Adds paths of length two.",
          2
        ],
        [
          "two calls",
          "Reach paths of up to four edges.",
          3
        ]
      ],
      "tiny": {
        "ask": "Edges 0→1→2→3→4. After two calls, is 0 to 4 set?",
        "answer": "Yes: four edges."
      },
      "trick": "Only the entry asked about needs checking.",
      "trap": "Stopping at two edges after the second call.",
      "drill": [
        "6406532124693",
        "6406532135746",
        "6406531860979",
        "6406531851612",
        "640653902292"
      ]
    },
    {
      "id": "degrees-and-cliques",
      "concept": [
        "degrees-and-cliques"
      ],
      "tone": 3,
      "title": "Degrees and cliques",
      "spot": [
        "Sums along a row or column, or groups where all pairs are joined."
      ],
      "idea": "```\nif(M[i][q] == 1 or M[q][i] == 1){\n  count = count + 1\n}\n```",
      "parts": [
        [
          "row q",
          "Edges leaving q.",
          1
        ],
        [
          "column q",
          "Edges entering q.",
          2
        ],
        [
          "clique",
          "Every pair inside is joined.",
          3
        ]
      ],
      "tiny": {
        "ask": "Edges 1→0 and 0→2. Neighbours of 0 in either direction?",
        "answer": "2."
      },
      "trick": "Three nested loops over one triple find triangles, often more than once.",
      "trap": "Counting only outgoing edges.",
      "drill": [
        "6406532124686",
        "6406532135738",
        "640653902298",
        "640653814936",
        "640653611560"
      ]
    },
    {
      "id": "several-matrices-together",
      "concept": [
        "several-matrices-together"
      ],
      "tone": 4,
      "title": "Several matrices together",
      "spot": [
        "One matrix per subject, then compared or added."
      ],
      "idea": "```\ntotal = Ph[i][j] + Ch[i][j] + Ma[i][j]\n```",
      "parts": [
        [
          "each matrix",
          "Gives 0 or 1.",
          1
        ],
        [
          "one-way rule",
          "Only one of [i][j] and [j][i] can be 1.",
          2
        ]
      ],
      "tiny": {
        "ask": "Three such matrices. Largest `total`?",
        "answer": "3."
      },
      "trick": "Apply the one-way rule to each subject on its own.",
      "trap": "Adding both directions as if both could hold.",
      "drill": [
        "6406531860995",
        "6406531851628",
        "640653611556",
        "640653611557",
        "640653611566"
      ]
    }
  ]
};

  A.cheat["ct-recursion"] = {
    "lookup": [
    [
      "\"f(rest(L))\"",
      "Run it on a list of two items.",
      "",
      "recursion-that-builds-or-searches-a-list"
    ],
    [
      "\"first(L) + f(...)\"",
      "Write out every term, then add.",
      "",
      "recursive-sums-and-products"
    ],
    [
      "\"f(a - b, b)\", \"f(n / 10)\"",
      "Follow the arguments down to the base case.",
      "",
      "recursion-on-numbers"
    ],
    [
      "\"isPalindrome(rest(init(L)))\"",
      "Try one odd length and one even length word.",
      "",
      "palindromes"
    ],
    [
      "\"DFS(graph, parents, sequence, i)\"",
      "Go to the lowest new neighbour; back up when none is left.",
      "",
      "depth-first-search"
    ],
    [
      "\"how many times is f called\"",
      "Write the argument of every call, one per line.",
      "",
      "counting-recursive-calls"
    ]
  ],
    "cards": [
    {
      "id": "recursion-that-builds-or-searches-a-list",
      "concept": [
        "recursion-that-builds-or-searches-a-list"
      ],
      "tone": 1,
      "title": "Recursion over a list",
      "spot": [
        "A base case on the length and one recursive call."
      ],
      "idea": "```\nif(length(L) == 0){ return([]) }\nreturn(f(rest(L)) ++ [first(L)])\n```",
      "parts": [
        [
          "base case",
          "What the shortest list gives.",
          1
        ],
        [
          "order of `++`",
          "Call first reverses; item first keeps order.",
          2
        ]
      ],
      "tiny": {
        "ask": "What does the code above return for [1, 2]?",
        "answer": "[2, 1]."
      },
      "trick": "Trust the call on the shorter list and check only the joining step.",
      "trap": "Writing the list in the wrong order.",
      "drill": [
        "6406532135733",
        "6406532124687",
        "6406531860981",
        "6406531851614",
        "640653814922"
      ]
    },
    {
      "id": "recursive-sums-and-products",
      "concept": [
        "recursive-sums-and-products"
      ],
      "tone": 2,
      "title": "Recursive sums",
      "spot": [
        "Each call contributes one term."
      ],
      "idea": "```\nreturn(first(L) * last(M) + f(rest(L), init(M)))\n```",
      "parts": [
        [
          "term",
          "What this call adds.",
          1
        ],
        [
          "rest",
          "The smaller problem.",
          2
        ],
        [
          "base",
          "The last term.",
          3
        ]
      ],
      "tiny": {
        "ask": "f adds first(L) + last(L) and recurses on rest(init(L)), with 0 for length below 2. f([1,2,3,4])?",
        "answer": "(1+4) + (2+3) = 10."
      },
      "trick": "List the calls down the page with their term beside each.",
      "trap": "Missing the middle item of an odd list.",
      "drill": [
        "6406531860988",
        "6406531851621",
        "640653902286",
        "640653814933",
        "640653565564"
      ]
    },
    {
      "id": "recursion-on-numbers",
      "concept": [
        "recursion-on-numbers"
      ],
      "tone": 3,
      "title": "Recursion on numbers",
      "spot": [
        "Arguments that shrink until a stop value."
      ],
      "idea": "```\nif(b == 0){ return(a) }\nreturn(f(b, remainder(a, b)))\n```",
      "parts": [
        [
          "this code",
          "The highest common factor.",
          1
        ],
        [
          "subtraction form",
          "Reaches the same factor in smaller steps.",
          2
        ]
      ],
      "tiny": {
        "ask": "f(18, 12) with the code above?",
        "answer": "f(12, 6), then f(6, 0): 6."
      },
      "trick": "Integer division by 10 drops the last digit; the remainder is that digit.",
      "trap": "Stopping one call early.",
      "drill": [
        "6406532124688",
        "6406532135741",
        "640653696610",
        "640653611572",
        "640653611573"
      ]
    },
    {
      "id": "palindromes",
      "concept": [
        "palindromes"
      ],
      "tone": 4,
      "title": "Palindrome tests",
      "spot": [
        "Compare the ends, then recurse on the middle."
      ],
      "idea": "```\nif(length(L) <= 1){ return(True) }\nif(first(L) != last(L)){ return(False) }\nreturn(p(rest(init(L))))\n```",
      "parts": [
        [
          "base `<= 1`",
          "Covers odd and even lengths.",
          1
        ],
        [
          "unequal ends",
          "False at once.",
          2
        ],
        [
          "equal ends",
          "Keep going inward.",
          3
        ]
      ],
      "tiny": {
        "ask": "Why is a base of `== 1` not enough?",
        "answer": "A word of even length shrinks to an empty list."
      },
      "trick": "\"abca\" catches a version that returns True as soon as the ends match.",
      "trap": "Returning True after one matching pair.",
      "drill": [
        "6406531860986",
        "6406531851619",
        "640653611570"
      ]
    },
    {
      "id": "depth-first-search",
      "concept": [
        "depth-first-search"
      ],
      "tone": 5,
      "title": "Depth first search",
      "spot": [
        "A parents dictionary and a sequence list built by recursion."
      ],
      "idea": "```\nforeach j in columns(graph){\n  if(edge and not isKey(parents, j)){\n    parents[j] = i\n    DFS(..., j)\n  }\n}\n```",
      "parts": [
        [
          "parents",
          "Marks a vertex as visited.",
          1
        ],
        [
          "sequence",
          "Order of first visits.",
          2
        ],
        [
          "start",
          "Must be given a parent, or it can be visited again.",
          3
        ]
      ],
      "tiny": {
        "ask": "Edges 0-1, 0-2, 1-2 (undirected), start 0. Sequence?",
        "answer": "[0, 1, 2]."
      },
      "trick": "Cross vertices off as you number them.",
      "trap": "Listing all neighbours before going deeper.",
      "drill": [
        "6406532124690",
        "6406531860978",
        "6406531851611",
        "640653814939",
        "640653696611"
      ]
    },
    {
      "id": "counting-recursive-calls",
      "concept": [
        "counting-recursive-calls"
      ],
      "tone": 1,
      "title": "Counting the calls",
      "spot": [
        "The question asks about calls, not the value."
      ],
      "idea": "```\nf(n) = f(n - 2) + 1\nstop when n <= 0\n```",
      "parts": [
        [
          "first call",
          "Counts too.",
          1
        ],
        [
          "base call",
          "Counts too.",
          2
        ]
      ],
      "tiny": {
        "ask": "Calls for f(5) with the rule above?",
        "answer": "5, 3, 1, -1: four calls."
      },
      "trick": "Draw a tree when one call makes two.",
      "trap": "Leaving out the first or last call.",
      "drill": [
        "640653814921",
        "640653565578",
        "640653563314"
      ]
    }
  ]
};
})();
