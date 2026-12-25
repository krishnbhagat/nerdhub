/* Cheat sheet for DBMS End term, written by hand; emit leaves it alone. */
(function () {
  var A = window.APP;
  A.cheat = A.cheat || {};
  A.cheat["db-model"] = {
 "lookup": [
  [
   "Is this set a key",
   "Unique and minimal.",
   "",
   "keys-and-integrity-constraints"
  ],
  [
   "Delete with a foreign key",
   "Read the ON DELETE rule.",
   "",
   "table-definitions-and-constraints-in-sql"
  ]
 ],
 "cards": [
  {
   "id": "keys-and-integrity-constraints",
   "concept": [
    "keys-and-integrity-constraints"
   ],
   "tone": 1,
   "title": "Superkey or candidate key",
   "spot": [
    "“candidate key”, “primary key”",
    "A table of values and a question about uniqueness"
   ],
   "formula": "\\htmlClass{nh-i1}{\\text{superkey}} \\supseteq \\htmlClass{nh-i2}{\\text{candidate key}}",
   "parts": [
    [
     "$\\text{superkey}$",
     "Any set of columns that is unique.",
     1
    ],
    [
     "$\\text{candidate key}$",
     "A superkey with nothing to spare.",
     2
    ]
   ],
   "tiny": {
    "ask": "(plate) is unique. Is (plate, colour) a candidate key?",
    "answer": "No: a superkey, but colour can be dropped."
   },
   "trick": "Drop one column and ask whether uniqueness survives.",
   "trap": "Data that happens to be unique today does not make a key.",
   "drill": [
    "6406531251972",
    "640653611250",
    "640653454952",
    "640653451564"
   ]
  },
  {
   "id": "table-definitions-and-constraints-in-sql",
   "concept": [
    "table-definitions-and-constraints-in-sql"
   ],
   "tone": 2,
   "title": "What a delete does to children",
   "spot": [
    "REFERENCES with ON DELETE",
    "CHECK, UNIQUE, NOT NULL, DEFAULT"
   ],
   "formula": "\\text{ON DELETE } \\htmlClass{nh-i1}{\\text{CASCADE}} \\mid \\htmlClass{nh-i2}{\\text{SET NULL}} \\mid \\htmlClass{nh-i3}{\\text{refuse}}",
   "parts": [
    [
     "$\\text{CASCADE}$",
     "Child rows go too.",
     1
    ],
    [
     "$\\text{SET NULL}$",
     "Child rows stay, link emptied.",
     2
    ],
    [
     "$\\text{refuse}$",
     "The default: the delete fails.",
     3
    ]
   ],
   "tiny": {
    "ask": "A shelf has 3 books with ON DELETE CASCADE. Delete the shelf: how many books remain from it?",
    "answer": "0."
   },
   "trick": "Follow the chain: a deleted child may have children of its own.",
   "trap": "A CHECK passes when its test is unknown, so null gets through.",
   "drill": [
    "6406532124700",
    "6406531861921",
    "6406531861918",
    "6406531043297",
    "6406531039183",
    "640653697582"
   ]
  }
 ]
};
  A.cheat["db-algebra"] = {
 "lookup": [
  [
   "Size of a projection",
   "Distinct values only.",
   "",
   "selection-projection-and-set-operations"
  ],
  [
   "Rows in a join",
   "Count matches per row.",
   "",
   "joins-and-cartesian-products"
  ],
  [
   "Who has all of them",
   "Division.",
   "",
   "division-and-for-all-queries"
  ],
  [
   "Which set is described",
   "Translate the quantifiers.",
   "",
   "tuple-and-domain-relational-calculus"
  ],
  [
   "Same result?",
   "Test the columns, not the look.",
   "",
   "equivalent-algebra-expressions"
  ]
 ],
 "cards": [
  {
   "id": "selection-projection-and-set-operations",
   "concept": [
    "selection-projection-and-set-operations"
   ],
   "tone": 1,
   "title": "Projection removes repeats",
   "spot": [
    "Π and σ",
    "“how many tuples”"
   ],
   "formula": "|\\htmlClass{nh-i1}{\\Pi_A}(r)| \\le |r|",
   "parts": [
    [
     "$\\Pi_A$",
     "Keeps columns, then drops duplicate rows.",
     1
    ]
   ],
   "tiny": {
    "ask": "A column holds x, x, y. How many rows does projecting it give?",
    "answer": "2."
   },
   "trick": "Count distinct values, not rows.",
   "trap": "SQL keeps duplicates unless DISTINCT; algebra does not.",
   "drill": [
    "6406531251963",
    "6406531231036"
   ]
  },
  {
   "id": "joins-and-cartesian-products",
   "concept": [
    "joins-and-cartesian-products"
   ],
   "tone": 2,
   "title": "Join on shared names",
   "spot": [
    "⋈ with no condition",
    "Outer joins and nulls"
   ],
   "formula": "\\htmlClass{nh-i1}{r \\bowtie s} \\ne r \\times s",
   "parts": [
    [
     "$r \\bowtie s$",
     "Pairs that agree on every shared name.",
     1
    ]
   ],
   "tiny": {
    "ask": "r has 4 rows, s has 3, no shared column. Rows of r ⋈ s?",
    "answer": "12: it is the product."
   },
   "trick": "Write the shared columns first.",
   "trap": "Two tables that share two names must agree on both.",
   "drill": [
    "640653903776",
    "640653902410",
    "640653902397"
   ]
  },
  {
   "id": "division-and-for-all-queries",
   "concept": [
    "division-and-for-all-queries"
   ],
   "tone": 3,
   "title": "Division is for all",
   "spot": [
    "“all”, “every” in the question",
    "The ÷ symbol"
   ],
   "formula": "r(\\htmlClass{nh-i1}{x},\\htmlClass{nh-i2}{y}) \\div s(\\htmlClass{nh-i2}{y})",
   "parts": [
    [
     "$x$",
     "What the answer lists.",
     1
    ],
    [
     "$y$",
     "What must all be covered.",
     2
    ]
   ],
   "tiny": {
    "ask": "r = {(a,1), (a,2), (b,1)}, s = {1, 2}. r ÷ s?",
    "answer": "{a}."
   },
   "trick": "For each x, tick every y in s.",
   "trap": "Extra pairs are harmless; a missing one is fatal.",
   "drill": [
    "640653611247",
    "640653608977"
   ]
  },
  {
   "id": "tuple-and-domain-relational-calculus",
   "concept": [
    "tuple-and-domain-relational-calculus"
   ],
   "tone": 4,
   "title": "Read the calculus",
   "spot": [
    "{t | …} or {⟨a, b⟩ | …}",
    "∃, ∀ and ¬"
   ],
   "formula": "\\htmlClass{nh-i1}{\\forall x\\,P} \\equiv \\htmlClass{nh-i2}{\\neg\\exists x\\,\\neg P}",
   "parts": [
    [
     "$\\forall x\\,P$",
     "Every x satisfies P.",
     1
    ],
    [
     "$\\neg\\exists x\\,\\neg P$",
     "No x fails P.",
     2
    ]
   ],
   "tiny": {
    "ask": "What does {t | t ∈ book ∧ ¬∃u ∈ loan (u.id = t.id)} list?",
    "answer": "Books never lent."
   },
   "trick": "Say the formula aloud, outermost quantifier first.",
   "trap": "Variables stay unrelated until a condition links them.",
   "drill": [
    "6406532124706",
    "6406531404587",
    "6406531251961",
    "6406531231037",
    "640653816095",
    "640653816084"
   ]
  },
  {
   "id": "equivalent-algebra-expressions",
   "concept": [
    "equivalent-algebra-expressions"
   ],
   "tone": 5,
   "title": "Push selections down",
   "spot": [
    "“equivalent expression”",
    "σ above a join"
   ],
   "formula": "\\sigma_{\\htmlClass{nh-i1}{c}}(r \\bowtie s)=\\sigma_{\\htmlClass{nh-i1}{c}}(r)\\bowtie s",
   "parts": [
    [
     "$c$",
     "Uses columns of r only.",
     1
    ]
   ],
   "tiny": {
    "ask": "Is Πa(Πa,b(r)) the same as Πa(r)?",
    "answer": "Yes."
   },
   "trick": "Check where each column of the condition lives.",
   "trap": "A column projected away cannot be tested later.",
   "drill": [
    "6406532128178",
    "6406531861919",
    "6406531043298",
    "6406531043296",
    "6406531039181",
    "640653697593"
   ]
  }
 ]
};
  A.cheat["db-sql-lang"] = {
 "lookup": [
  [
   "Which rows come out",
   "Test row by row.",
   "",
   "filtering-pattern-matching-and-null"
  ],
  [
   "Rows of a join",
   "Matches, then padding.",
   "",
   "joins-in-sql"
  ],
  [
   "Result of a grouped query",
   "WHERE, group, HAVING.",
   "",
   "grouping-and-aggregation"
  ],
  [
   "Nested query",
   "Evaluate the inside for one outer row.",
   "",
   "nested-and-correlated-subqueries"
  ],
  [
   "Combining results",
   "Think of sets unless ALL.",
   "",
   "set-operations-in-sql"
  ],
  [
   "State after statements",
   "Apply them in order.",
   "",
   "inserting-updating-and-deleting"
  ],
  [
   "Who can still read",
   "Follow the grant chain.",
   "",
   "views-and-authorisation"
  ]
 ],
 "cards": [
  {
   "id": "filtering-pattern-matching-and-null",
   "concept": [
    "filtering-pattern-matching-and-null"
   ],
   "tone": 1,
   "title": "Null is not true",
   "spot": [
    "WHERE, LIKE, ORDER BY",
    "A null in the data"
   ],
   "formula": "\\text{keep a row} \\iff \\text{test is } \\htmlClass{nh-i1}{\\text{true}}",
   "parts": [
    [
     "$\\text{true}$",
     "Unknown is dropped like false.",
     1
    ]
   ],
   "tiny": {
    "ask": "b holds 10, null, 30. Rows with b <> 10?",
    "answer": "1."
   },
   "trick": "_ is one character, % is any run.",
   "trap": "= NULL matches nothing; write IS NULL.",
   "drill": [
    "6406531251956",
    "6406531231031",
    "640653564045",
    "640653564044",
    "640653358381",
    "640653358375"
   ]
  },
  {
   "id": "joins-in-sql",
   "concept": [
    "joins-in-sql"
   ],
   "tone": 2,
   "title": "Outer joins keep the unmatched",
   "spot": [
    "LEFT, RIGHT, FULL, NATURAL",
    "“including those with no …”"
   ],
   "formula": "\\htmlClass{nh-i1}{\\text{LEFT}}\\ \\text{keeps every left row}",
   "parts": [
    [
     "$\\text{LEFT}$",
     "Missing right values become null.",
     1
    ]
   ],
   "tiny": {
    "ask": "3 left rows, one has no match, others match once. Rows of the left join?",
    "answer": "3."
   },
   "trick": "Join first, then apply WHERE.",
   "trap": "A WHERE test on the right table removes the padded rows.",
   "drill": [
    "640653902412",
    "640653816094",
    "640653815074",
    "640653611253",
    "640653611251",
    "640653608983"
   ]
  },
  {
   "id": "grouping-and-aggregation",
   "concept": [
    "grouping-and-aggregation"
   ],
   "tone": 3,
   "title": "Count and group",
   "spot": [
    "GROUP BY, HAVING",
    "COUNT, AVG, SUM"
   ],
   "formula": "\\htmlClass{nh-i1}{\\text{WHERE}} \\to \\htmlClass{nh-i2}{\\text{GROUP BY}} \\to \\htmlClass{nh-i3}{\\text{HAVING}}",
   "parts": [
    [
     "$\\text{WHERE}$",
     "Filters rows.",
     1
    ],
    [
     "$\\text{GROUP BY}$",
     "Makes one row per group.",
     2
    ],
    [
     "$\\text{HAVING}$",
     "Filters groups.",
     3
    ]
   ],
   "tiny": {
    "ask": "b holds 10, null, 30. COUNT(*) and COUNT(b)?",
    "answer": "3 and 2."
   },
   "trick": "Write the surviving rows before grouping.",
   "trap": "AVG divides by the number of non-null values.",
   "drill": [
    "6406531404594",
    "6406531251957",
    "6406531231033",
    "640653697579",
    "640653566306",
    "640653566302"
   ]
  },
  {
   "id": "nested-and-correlated-subqueries",
   "concept": [
    "nested-and-correlated-subqueries"
   ],
   "tone": 4,
   "title": "ALL, ANY, EXISTS",
   "spot": [
    "A query inside a query",
    "“greater than every”, “at least one”"
   ],
   "formula": "x>\\htmlClass{nh-i1}{\\text{ALL}}(S) \\iff x>\\max S",
   "parts": [
    [
     "$\\text{ALL}$",
     "Larger than every value; true for an empty S.",
     1
    ]
   ],
   "tiny": {
    "ask": "Is 5 > ALL (empty set)?",
    "answer": "Yes."
   },
   "trick": "A correlated subquery runs once per outer row.",
   "trap": "NOT IN with a null in the list returns nothing.",
   "drill": [
    "6406532128175",
    "6406532128174",
    "6406532128172",
    "6406532124703",
    "6406532124702",
    "6406531861923"
   ]
  },
  {
   "id": "set-operations-in-sql",
   "concept": [
    "set-operations-in-sql"
   ],
   "tone": 5,
   "title": "Set operators",
   "spot": [
    "UNION, INTERSECT, EXCEPT"
   ],
   "formula": "\\htmlClass{nh-i1}{\\text{UNION}} \\text{ drops repeats},\\ \\htmlClass{nh-i2}{\\text{UNION ALL}} \\text{ keeps them}",
   "parts": [
    [
     "$\\text{UNION}$",
     "A set.",
     1
    ],
    [
     "$\\text{UNION ALL}$",
     "A bag.",
     2
    ]
   ],
   "tiny": {
    "ask": "{1, 2} UNION ALL {2}: how many rows?",
    "answer": "3."
   },
   "trick": "EXCEPT is order-sensitive: left minus right.",
   "trap": "Both sides need matching column lists.",
   "drill": [
    "6406531043294",
    "6406531039182"
   ]
  },
  {
   "id": "inserting-updating-and-deleting",
   "concept": [
    "inserting-updating-and-deleting"
   ],
   "tone": 1,
   "title": "Change the rows",
   "spot": [
    "INSERT, UPDATE, DELETE",
    "Code that calls the database"
   ],
   "formula": "\\text{new values are computed from the }\\htmlClass{nh-i1}{\\text{old rows}}",
   "parts": [
    [
     "$\\text{old rows}$",
     "As they were before the statement.",
     1
    ]
   ],
   "tiny": {
    "ask": "Values 1 and 2; UPDATE t SET a = a + 1. New values?",
    "answer": "2 and 3."
   },
   "trick": "Run statements one at a time and rewrite the table.",
   "trap": "DELETE without WHERE empties the table but keeps it.",
   "drill": [
    "6406531861922",
    "6406531251971",
    "6406531231046",
    "640653697580",
    "640653695801",
    "640653566305"
   ]
  },
  {
   "id": "views-and-authorisation",
   "concept": [
    "views-and-authorisation"
   ],
   "tone": 2,
   "title": "Views and rights",
   "spot": [
    "CREATE VIEW, GRANT, REVOKE"
   ],
   "formula": "\\text{view} = \\htmlClass{nh-i1}{\\text{stored query}}",
   "parts": [
    [
     "$\\text{stored query}$",
     "Run when the view is used.",
     1
    ]
   ],
   "tiny": {
    "ask": "A row is added to the base table. Does an ordinary view show it?",
    "answer": "Yes."
   },
   "trick": "Draw the grants as arrows from the granter.",
   "trap": "CASCADE revokes what was passed on.",
   "drill": [
    "640653611254",
    "640653608984",
    "640653454953",
    "640653451565",
    "640653358382",
    "640653356261"
   ]
  }
 ]
};
  A.cheat["db-er"] = {
 "lookup": [
  [
   "Which statement holds",
   "Translate each line to l..h.",
   "",
   "cardinality-and-participation"
  ],
  [
   "Kind of attribute",
   "Computed, repeated or made of parts.",
   "",
   "attributes-weak-entities-and-specialisation"
  ],
  [
   "Tables needed",
   "Merge what can be merged.",
   "",
   "from-e-r-diagrams-to-tables"
  ]
 ],
 "cards": [
  {
   "id": "cardinality-and-participation",
   "concept": [
    "cardinality-and-participation"
   ],
   "tone": 1,
   "title": "Read the lines",
   "spot": [
    "Arrows, double lines, l..h",
    "“at most one”, “at least one”"
   ],
   "formula": "\\htmlClass{nh-i1}{l}..\\htmlClass{nh-i2}{h}",
   "parts": [
    [
     "$l$",
     "1 or more means it must take part.",
     1
    ],
    [
     "$h$",
     "1 means at most one; * means no limit.",
     2
    ]
   ],
   "tiny": {
    "ask": "An employee has limit 0..1 on assigned. How many desks at most?",
    "answer": "One, or none."
   },
   "trick": "The limit beside E counts how often an E takes part.",
   "trap": "The arrow points at the side there is at most one of.",
   "drill": [
    "6406532128179",
    "6406531251962",
    "6406531231038",
    "640653816078",
    "640653815059",
    "640653697585"
   ]
  },
  {
   "id": "attributes-weak-entities-and-specialisation",
   "concept": [
    "attributes-weak-entities-and-specialisation"
   ],
   "tone": 2,
   "title": "Attributes and weak sets",
   "spot": [
    "Derived, multivalued, composite",
    "Double rectangle"
   ],
   "formula": "\\text{key(weak)} = \\htmlClass{nh-i1}{\\text{owner key}} \\cup \\htmlClass{nh-i2}{\\text{discriminator}}",
   "parts": [
    [
     "$\\text{owner key}$",
     "Borrowed from the identifying entity.",
     1
    ],
    [
     "$\\text{discriminator}$",
     "Unique only within one owner.",
     2
    ]
   ],
   "tiny": {
    "ask": "Flat(number) is weak under block(code). Its key?",
    "answer": "(code, number)."
   },
   "trick": "A weak entity always takes part totally.",
   "trap": "A discriminator alone is not a key.",
   "drill": [
    "640653564055",
    "640653454946",
    "640653451554",
    "640653358362",
    "640653356253"
   ]
  },
  {
   "id": "from-e-r-diagrams-to-tables",
   "concept": [
    "from-e-r-diagrams-to-tables"
   ],
   "tone": 3,
   "title": "Count the tables",
   "spot": [
    "“minimum number of relations”"
   ],
   "formula": "\\text{tables} = \\htmlClass{nh-i1}{\\text{entities}} + \\htmlClass{nh-i2}{\\text{M:N}} + \\htmlClass{nh-i3}{\\text{multivalued}}",
   "parts": [
    [
     "$\\text{entities}$",
     "One each.",
     1
    ],
    [
     "$\\text{M:N}$",
     "One per many-to-many relationship.",
     2
    ],
    [
     "$\\text{multivalued}$",
     "One per multivalued attribute.",
     3
    ]
   ],
   "tiny": {
    "ask": "2 entities, 1 many-to-one link. Tables?",
    "answer": "2."
   },
   "trick": "Fold every many-to-one link into the many side.",
   "trap": "Derived attributes get no column.",
   "drill": [
    "6406532124707",
    "6406531861931",
    "6406531404586",
    "6406531043293",
    "640653566328"
   ]
  }
 ]
};
  A.cheat["db-fd"] = {
 "lookup": [
  [
   "Is it implied",
   "Compute the closure.",
   "",
   "attribute-closure-and-implied-dependencies"
  ],
  [
   "Count keys",
   "Start from what nothing determines.",
   "",
   "candidate-keys-and-superkeys"
  ],
  [
   "Smallest equal set",
   "Delete and check with closures.",
   "",
   "canonical-cover-and-equivalence-of-dependency"
  ]
 ],
 "cards": [
  {
   "id": "attribute-closure-and-implied-dependencies",
   "concept": [
    "attribute-closure-and-implied-dependencies"
   ],
   "tone": 1,
   "title": "Closure decides implication",
   "spot": [
    "“which dependency is implied”",
    "A table and “which may hold”"
   ],
   "formula": "\\htmlClass{nh-i1}{X \\to Y} \\iff Y \\subseteq \\htmlClass{nh-i2}{X^+}",
   "parts": [
    [
     "$X \\to Y$",
     "The dependency to test.",
     1
    ],
    [
     "$X^+$",
     "Everything X determines.",
     2
    ]
   ],
   "tiny": {
    "ask": "A → B, B → C. A+?",
    "answer": "{A, B, C}."
   },
   "trick": "In a table, look for two rows equal on X and different on Y.",
   "trap": "Data can disprove a dependency, never prove it.",
   "drill": [
    "6406532128173",
    "6406531404593",
    "6406531251952",
    "6406531231032",
    "6406531043299",
    "6406531039185"
   ]
  },
  {
   "id": "candidate-keys-and-superkeys",
   "concept": [
    "candidate-keys-and-superkeys"
   ],
   "tone": 2,
   "title": "Keys and superkeys",
   "spot": [
    "“how many candidate keys”",
    "“how many superkeys”"
   ],
   "formula": "\\#\\text{superkeys} = 2^{\\htmlClass{nh-i1}{n-k}}\\ \\text{(one key of size } k)",
   "parts": [
    [
     "$n-k$",
     "Columns free to be in or out.",
     1
    ]
   ],
   "tiny": {
    "ask": "R(A, B, C) with A → BC. Superkeys?",
    "answer": "4."
   },
   "trick": "Columns on no right side are in every key.",
   "trap": "With several keys, count the overlaps once.",
   "drill": [
    "6406532128185",
    "6406532124713",
    "6406531861912",
    "6406531251967",
    "6406531231042",
    "640653903787"
   ]
  },
  {
   "id": "canonical-cover-and-equivalence-of-dependency",
   "concept": [
    "canonical-cover-and-equivalence-of-dependency"
   ],
   "tone": 3,
   "title": "Canonical cover",
   "spot": [
    "“canonical cover”, “equivalent set”",
    "“extraneous”"
   ],
   "formula": "F_c \\equiv \\htmlClass{nh-i1}{F},\\ \\text{nothing spare}",
   "parts": [
    [
     "$F$",
     "The cover implies exactly what F implies.",
     1
    ]
   ],
   "tiny": {
    "ask": "Is A → C needed beside A → B and B → C?",
    "answer": "No."
   },
   "trick": "Merge equal left sides, then test one attribute at a time.",
   "trap": "Removing two at once can lose information.",
   "drill": [
    "6406531861915",
    "6406531861913",
    "640653611235",
    "640653608964",
    "640653454963",
    "640653451551"
   ]
  }
 ]
};
  A.cheat["db-normal"] = {
 "lookup": [
  [
   "Judge a split",
   "Overlap first, then each rule.",
   "",
   "lossless-and-dependency-preserving-decomposition"
  ],
  [
   "Name the form",
   "Test 2NF, 3NF, BCNF in turn.",
   "",
   "finding-the-highest-normal-form"
  ],
  [
   "Lists in one table",
   "Split them apart.",
   "",
   "multivalued-dependencies-and-4nf"
  ],
  [
   "Data with dates",
   "Key includes the period.",
   "",
   "temporal-data-and-design-choices"
  ]
 ],
 "cards": [
  {
   "id": "lossless-and-dependency-preserving-decomposition",
   "concept": [
    "lossless-and-dependency-preserving-decomposition"
   ],
   "tone": 1,
   "title": "Lossless and preserving",
   "spot": [
    "A relation split in two",
    "“lossy”, “dependency preserving”"
   ],
   "formula": "R_1 \\cap R_2 \\to \\htmlClass{nh-i1}{R_1} \\text{ or } \\htmlClass{nh-i2}{R_2}",
   "parts": [
    [
     "$R_1$",
     "The overlap is a key of the first piece.",
     1
    ],
    [
     "$R_2$",
     "Or of the second.",
     2
    ]
   ],
   "tiny": {
    "ask": "R(A,B,C), A → C, split AC and AB. Lossless?",
    "answer": "Yes: A is a key of AC."
   },
   "trick": "For three pieces, chase: join pairs that share a key.",
   "trap": "A lossless split may still lose a dependency.",
   "drill": [
    "6406532128180",
    "6406532124708",
    "6406531861914",
    "6406531043292",
    "6406531039186",
    "640653816085"
   ]
  },
  {
   "id": "finding-the-highest-normal-form",
   "concept": [
    "finding-the-highest-normal-form"
   ],
   "tone": 2,
   "title": "Highest normal form",
   "spot": [
    "“highest normal form”",
    "“violates 3NF”"
   ],
   "formula": "\\text{3NF: } X \\text{ superkey or } A \\htmlClass{nh-i1}{\\text{ prime}}",
   "parts": [
    [
     "$\\text{prime}$",
     "Part of some candidate key.",
     1
    ]
   ],
   "tiny": {
    "ask": "R(A,B,C) with A → B, B → C. Highest form?",
    "answer": "2NF."
   },
   "trick": "Find every candidate key before judging.",
   "trap": "A one-column key makes 2NF automatic.",
   "drill": [
    "640653903789",
    "640653903785",
    "640653902409",
    "640653902404",
    "640653816086",
    "640653611234"
   ]
  },
  {
   "id": "multivalued-dependencies-and-4nf",
   "concept": [
    "multivalued-dependencies-and-4nf"
   ],
   "tone": 3,
   "title": "Multivalued dependencies",
   "spot": [
    "X →→ Y, 4NF",
    "Independent lists"
   ],
   "formula": "X \\to\\to Y \\Rightarrow X \\to\\to \\htmlClass{nh-i1}{R-X-Y}",
   "parts": [
    [
     "$R-X-Y$",
     "The rest varies independently too.",
     1
    ]
   ],
   "tiny": {
    "ask": "One member, 2 pets and 2 cars, independent. Rows?",
    "answer": "4."
   },
   "trick": "An MVD is trivial when X and Y cover the relation.",
   "trap": "Every FD is an MVD, not the other way round.",
   "drill": [
    "6406531861916",
    "6406531404591",
    "640653816077",
    "640653815057",
    "640653697575",
    "640653695796"
   ]
  },
  {
   "id": "temporal-data-and-design-choices",
   "concept": [
    "temporal-data-and-design-choices"
   ],
   "tone": 4,
   "title": "Designing for change",
   "spot": [
    "Temporal data",
    "“as of”, “history”"
   ],
   "formula": "X \\xrightarrow{\\htmlClass{nh-i1}{\\tau}} Y",
   "parts": [
    [
     "$\\tau$",
     "Holds at each instant, not across time.",
     1
    ]
   ],
   "tiny": {
    "ask": "Rent changes over years. Does flat → rent hold on the history table?",
    "answer": "No: (flat, date) → rent."
   },
   "trick": "Add the time to the left side.",
   "trap": "A snapshot rule is not a rule over history.",
   "drill": [
    "640653903784",
    "640653902405"
   ]
  }
 ]
};
  A.cheat["db-storage"] = {
 "lookup": [
  [
   "Time or size",
   "Write units on every number.",
   "",
   "disk-access-time"
  ],
  [
   "Recover a block",
   "XOR the row.",
   "",
   "raid-levels-and-parity"
  ],
  [
   "Count reads",
   "Simulate.",
   "",
   "buffer-management"
  ]
 ],
 "cards": [
  {
   "id": "disk-access-time",
   "concept": [
    "disk-access-time"
   ],
   "tone": 1,
   "title": "Disk time and size",
   "spot": [
    "rpm, seek, sectors per track",
    "“capacity”"
   ],
   "formula": "t = \\htmlClass{nh-i1}{t_s} + \\htmlClass{nh-i2}{\\tfrac{1}{2}\\,t_r} + \\htmlClass{nh-i3}{t_x}",
   "parts": [
    [
     "$t_s$",
     "Seek.",
     1
    ],
    [
     "$t_r/2$",
     "Average wait: half a turn.",
     2
    ],
    [
     "$t_x$",
     "Sectors read ÷ sectors per track × turn time.",
     3
    ]
   ],
   "tiny": {
    "ask": "A disk turns at 15000 rpm. One turn in ms?",
    "answer": "4."
   },
   "trick": "Capacity is the product of the five counts.",
   "trap": "Watch KB as 1000 or 1024.",
   "drill": [
    "6406532128183",
    "6406532124711",
    "6406531404595",
    "6406531043285",
    "6406531039171",
    "640653566311"
   ]
  },
  {
   "id": "raid-levels-and-parity",
   "concept": [
    "raid-levels-and-parity"
   ],
   "tone": 2,
   "title": "RAID levels",
   "spot": [
    "0, 1, 4, 5, 6",
    "“a disk has failed”"
   ],
   "formula": "\\text{lost} = \\htmlClass{nh-i1}{\\oplus} \\text{ of the rest}",
   "parts": [
    [
     "$\\oplus$",
     "XOR, bit by bit, parity included.",
     1
    ]
   ],
   "tiny": {
    "ask": "Data 10 and 11, what is the parity?",
    "answer": "01."
   },
   "trick": "RAID 1 keeps half; RAID 5 loses one disk's worth; RAID 6 two.",
   "trap": "RAID 0 survives nothing.",
   "drill": [
    "6406532128177",
    "6406531251955",
    "6406531043284",
    "6406531039170",
    "640653815061",
    "640653695789"
   ]
  },
  {
   "id": "buffer-management",
   "concept": [
    "buffer-management"
   ],
   "tone": 3,
   "title": "Buffer replacement",
   "spot": [
    "LRU, MRU, pinned",
    "“number of disk reads”"
   ],
   "formula": "\\htmlClass{nh-i1}{\\text{LRU}} \\text{ or } \\htmlClass{nh-i2}{\\text{MRU}}",
   "parts": [
    [
     "$\\text{LRU}$",
     "Drop the longest unused.",
     1
    ],
    [
     "$\\text{MRU}$",
     "Drop the one just used.",
     2
    ]
   ],
   "tiny": {
    "ask": "2 frames, LRU, requests 1, 2, 1, 3. Reads?",
    "answer": "3."
   },
   "trick": "List the frames after each request.",
   "trap": "A pinned block cannot be chosen.",
   "drill": [
    "6406532128184",
    "6406532124712",
    "6406531251966",
    "6406531231040"
   ]
  }
 ]
};
  A.cheat["db-index"] = {
 "lookup": [
  [
   "Accesses through an index",
   "Divide up until 1.",
   "",
   "primary-secondary-and-multilevel-indexes"
  ],
  [
   "Height of a tree",
   "Draw the extreme cases.",
   "",
   "binary-search-trees"
  ],
  [
   "Build the tree",
   "One key at a time.",
   "",
   "b-tree-and-b-tree-operations"
  ],
  [
   "Largest order",
   "Inequality, then floor.",
   "",
   "b-tree-size-and-height"
  ],
  [
   "Which bucket",
   "Apply h.",
   "",
   "static-and-dynamic-hashing"
  ],
  [
   "Read a bitmap",
   "Bit i is row i.",
   "",
   "bitmap-indexes"
  ]
 ],
 "cards": [
  {
   "id": "primary-secondary-and-multilevel-indexes",
   "concept": [
    "primary-secondary-and-multilevel-indexes"
   ],
   "tone": 1,
   "title": "Index levels",
   "spot": [
    "Dense, sparse, multilevel",
    "Block size and entry size"
   ],
   "formula": "\\text{blocks next level} = \\lceil \\htmlClass{nh-i1}{\\text{blocks}} / \\htmlClass{nh-i2}{\\text{fanout}} \\rceil",
   "parts": [
    [
     "$\\text{blocks}$",
     "Of the level below.",
     1
    ],
    [
     "$\\text{fanout}$",
     "Entries per index block.",
     2
    ]
   ],
   "tiny": {
    "ask": "900 index blocks, fanout 30. Levels until one block?",
    "answer": "3: 900, 30, 1."
   },
   "trick": "Accesses are levels plus the data block.",
   "trap": "A sparse index needs the file sorted on its key.",
   "drill": [
    "6406531043287",
    "6406531039173",
    "640653903790",
    "640653902406",
    "640653566321",
    "640653454970"
   ]
  },
  {
   "id": "binary-search-trees",
   "concept": [
    "binary-search-trees"
   ],
   "tone": 2,
   "title": "Search trees",
   "spot": [
    "BST height, B tree versus B+ tree",
    "2-3-4 trees"
   ],
   "formula": "\\lfloor \\log_2 \\htmlClass{nh-i1}{n} \\rfloor \\le h \\le \\htmlClass{nh-i1}{n}-1",
   "parts": [
    [
     "$n$",
     "Keys in a binary search tree; h counts edges.",
     1
    ]
   ],
   "tiny": {
    "ask": "Least height of a BST with 7 keys?",
    "answer": "2."
   },
   "trick": "Sorted insertion gives a chain.",
   "trap": "Read whether height counts edges or levels.",
   "drill": [
    "6406532128182",
    "6406531861932",
    "6406531404582",
    "6406531039174",
    "640653903793",
    "640653902414"
   ]
  },
  {
   "id": "b-tree-and-b-tree-operations",
   "concept": [
    "b-tree-and-b-tree-operations"
   ],
   "tone": 3,
   "title": "Splits and height",
   "spot": [
    "“keys are inserted in this order”",
    "“number of splits”"
   ],
   "formula": "\\text{keys in a node} \\le \\htmlClass{nh-i1}{m}-1",
   "parts": [
    [
     "$m$",
     "Order: the most children.",
     1
    ]
   ],
   "tiny": {
    "ask": "Order 3 B+ tree, insert 4, 8, 6. Splits?",
    "answer": "1."
   },
   "trick": "Leaf split copies the key up; internal split moves it.",
   "trap": "A root split raises the height and counts as a split.",
   "drill": [
    "6406532124710",
    "6406531861928",
    "6406531404596",
    "6406531404583",
    "6406531043288",
    "6406531043286"
   ]
  },
  {
   "id": "b-tree-size-and-height",
   "concept": [
    "b-tree-size-and-height"
   ],
   "tone": 4,
   "title": "Order from block size",
   "spot": [
    "Block, key and pointer sizes",
    "“maximum number of nodes accessed”"
   ],
   "formula": "\\htmlClass{nh-i1}{m}P+(\\htmlClass{nh-i1}{m}-1)K \\le \\htmlClass{nh-i2}{B}",
   "parts": [
    [
     "$m$",
     "Order to solve for.",
     1
    ],
    [
     "$B$",
     "Block size.",
     2
    ]
   ],
   "tiny": {
    "ask": "B = 512, P = 4, K = 12. Largest m?",
    "answer": "32."
   },
   "trick": "Least fanout ⌈m/2⌉ gives the tallest tree.",
   "trap": "A B tree entry also carries a record pointer.",
   "drill": [
    "6406532128168",
    "6406532124696",
    "6406531251954",
    "6406531231027",
    "640653611244",
    "640653608975"
   ]
  },
  {
   "id": "static-and-dynamic-hashing",
   "concept": [
    "static-and-dynamic-hashing"
   ],
   "tone": 5,
   "title": "Static and dynamic hashing",
   "spot": [
    "“hash function”, “bucket”",
    "“overflow”, “directory”"
   ],
   "formula": "\\text{bucket} = \\htmlClass{nh-i1}{h(k)}",
   "parts": [
    [
     "$h(k)$",
     "Computed, then looked up.",
     1
    ]
   ],
   "tiny": {
    "ask": "h(k) = k mod 8. Bucket of 27?",
    "answer": "3."
   },
   "trick": "Test a candidate function on every given key.",
   "trap": "Hashing does not help a range query.",
   "drill": [
    "6406532128169",
    "6406532124697",
    "6406531251960",
    "6406531251959",
    "6406531231035",
    "6406531231028"
   ]
  },
  {
   "id": "bitmap-indexes",
   "concept": [
    "bitmap-indexes"
   ],
   "tone": 1,
   "title": "Bitmap operations",
   "spot": [
    "One bitmap per value",
    "AND, OR, NOT"
   ],
   "formula": "\\htmlClass{nh-i1}{\\text{AND}} \\to \\text{both},\\ \\htmlClass{nh-i2}{\\text{OR}} \\to \\text{either}",
   "parts": [
    [
     "$\\text{AND}$",
     "1 where both are 1.",
     1
    ],
    [
     "$\\text{OR}$",
     "1 where at least one is.",
     2
    ]
   ],
   "tiny": {
    "ask": "1100 AND 1010?",
    "answer": "1000."
   },
   "trick": "Write the bitmaps in row order.",
   "trap": "NOT flips only as many bits as there are rows.",
   "drill": [
    "6406532128171",
    "6406532124699",
    "6406531861927",
    "6406531043283",
    "6406531039169",
    "640653903783"
   ]
  }
 ]
};
  A.cheat["db-txn"] = {
 "lookup": [
  [
   "Name the property",
   "What went wrong?",
   "",
   "acid-properties-and-transaction-states"
  ],
  [
   "Schedule given",
   "Draw the graph.",
   "",
   "conflict-serialisability"
  ],
  [
   "Blind writes present",
   "Check the three conditions.",
   "",
   "view-serialisability"
  ],
  [
   "Commit order",
   "Writer before reader.",
   "",
   "recoverable-and-cascadeless-schedules"
  ]
 ],
 "cards": [
  {
   "id": "acid-properties-and-transaction-states",
   "concept": [
    "acid-properties-and-transaction-states"
   ],
   "tone": 1,
   "title": "ACID and states",
   "spot": [
    "“which property”",
    "Transaction states"
   ],
   "formula": "\\htmlClass{nh-i1}{A}\\,\\htmlClass{nh-i2}{C}\\,\\htmlClass{nh-i3}{I}\\,\\htmlClass{nh-i4}{D}",
   "parts": [
    [
     "$A$",
     "All or nothing.",
     1
    ],
    [
     "$C$",
     "Rules hold before and after.",
     2
    ],
    [
     "$I$",
     "No half-done work seen.",
     3
    ],
    [
     "$D$",
     "Committed stays.",
     4
    ]
   ],
   "tiny": {
    "ask": "A crash loses a committed update. Which letter failed?",
    "answer": "D."
   },
   "trick": "Atomicity and durability come from the log.",
   "trap": "Partially committed is not yet committed.",
   "drill": [
    "6406531404588",
    "640653903781",
    "640653903778",
    "640653902399",
    "640653902398",
    "640653611238"
   ]
  },
  {
   "id": "conflict-serialisability",
   "concept": [
    "conflict-serialisability"
   ],
   "tone": 2,
   "title": "Precedence graph",
   "spot": [
    "“conflict serializable”",
    "“number of serial schedules”"
   ],
   "formula": "\\text{serializable} \\iff \\htmlClass{nh-i1}{\\text{no cycle}}",
   "parts": [
    [
     "$\\text{no cycle}$",
     "Then each topological order is a serial schedule.",
     1
    ]
   ],
   "tiny": {
    "ask": "R1(X) W2(X) W1(X): serializable?",
    "answer": "No: T1 → T2 → T1."
   },
   "trick": "Only pairs with a write make edges.",
   "trap": "A transaction without edges can sit anywhere.",
   "drill": [
    "6406532124714",
    "6406531404598",
    "6406531404597",
    "6406531251968",
    "6406531231043",
    "640653816092"
   ]
  },
  {
   "id": "view-serialisability",
   "concept": [
    "view-serialisability"
   ],
   "tone": 3,
   "title": "View serializability",
   "spot": [
    "“view equivalent”, blind writes"
   ],
   "formula": "\\htmlClass{nh-i1}{\\text{first reads}},\\ \\htmlClass{nh-i2}{\\text{reads-from}},\\ \\htmlClass{nh-i3}{\\text{last writes}}",
   "parts": [
    [
     "$\\text{first reads}$",
     "Same reader of the initial value.",
     1
    ],
    [
     "$\\text{reads-from}$",
     "Same source for every read.",
     2
    ],
    [
     "$\\text{last writes}$",
     "Same final writer.",
     3
    ]
   ],
   "tiny": {
    "ask": "Is every conflict serializable schedule view serializable?",
    "answer": "Yes."
   },
   "trick": "Without blind writes the two notions agree.",
   "trap": "A cycle alone does not rule view equivalence out.",
   "drill": [
    "6406531043282",
    "6406531043281",
    "6406531039180",
    "6406531039179",
    "640653903791",
    "640653902408"
   ]
  },
  {
   "id": "recoverable-and-cascadeless-schedules",
   "concept": [
    "recoverable-and-cascadeless-schedules"
   ],
   "tone": 4,
   "title": "Recoverable schedules",
   "spot": [
    "Commits in the schedule",
    "“cascadeless”"
   ],
   "formula": "T_j \\text{ reads from } T_i \\Rightarrow \\htmlClass{nh-i1}{C_i} < C_j",
   "parts": [
    [
     "$C_i$",
     "The writer commits first.",
     1
    ]
   ],
   "tiny": {
    "ask": "W1(X) R2(X) C2 C1: recoverable?",
    "answer": "No."
   },
   "trick": "Cascadeless: read only committed values.",
   "trap": "Recoverable can still cascade.",
   "drill": [
    "640653358370",
    "640653356267"
   ]
  }
 ]
};
  A.cheat["db-locks"] = {
 "lookup": [
  [
   "Schedule with locks",
   "Find each first unlock.",
   "",
   "two-phase-locking"
  ],
  [
   "Who is stuck",
   "Find the ring.",
   "",
   "deadlocks"
  ],
  [
   "Timestamps given",
   "Compare, then apply the rule.",
   "",
   "timestamp-ordering"
  ]
 ],
 "cards": [
  {
   "id": "two-phase-locking",
   "concept": [
    "two-phase-locking"
   ],
   "tone": 1,
   "title": "Two-phase locking",
   "spot": [
    "lock-S, lock-X, unlock",
    "“2PL lockable”"
   ],
   "formula": "\\text{no lock after an }\\htmlClass{nh-i1}{\\text{unlock}}",
   "parts": [
    [
     "$\\text{unlock}$",
     "Starts the shrinking phase.",
     1
    ]
   ],
   "tiny": {
    "ask": "lock A, unlock A, lock B: two-phase?",
    "answer": "No."
   },
   "trick": "To test lockability, place each unlock as late as allowed.",
   "trap": "Serializable does not mean 2PL lockable.",
   "drill": [
    "6406532128176",
    "6406532124704",
    "6406531861924",
    "6406531404585",
    "6406531251953",
    "640653903792"
   ]
  },
  {
   "id": "deadlocks",
   "concept": [
    "deadlocks"
   ],
   "tone": 2,
   "title": "Deadlock",
   "spot": [
    "Wait-for graph"
   ],
   "formula": "\\text{deadlock} \\iff \\htmlClass{nh-i1}{\\text{cycle}}",
   "parts": [
    [
     "$\\text{cycle}$",
     "Each waits for the next.",
     1
    ]
   ],
   "tiny": {
    "ask": "T1 waits for T2 and T2 for T1. Deadlock?",
    "answer": "Yes."
   },
   "trick": "Draw waiter → holder.",
   "trap": "Basic 2PL does not prevent it.",
   "drill": [
    "640653816082",
    "640653815066",
    "640653566315"
   ]
  },
  {
   "id": "timestamp-ordering",
   "concept": [
    "timestamp-ordering"
   ],
   "tone": 3,
   "title": "Timestamps",
   "spot": [
    "wait-die, wound-wait",
    "Thomas' write rule"
   ],
   "formula": "\\htmlClass{nh-i1}{\\text{wait-die}}: \\text{old waits};\\ \\htmlClass{nh-i2}{\\text{wound-wait}}: \\text{old wounds}",
   "parts": [
    [
     "$\\text{wait-die}$",
     "Young asker dies.",
     1
    ],
    [
     "$\\text{wound-wait}$",
     "Young asker waits.",
     2
    ]
   ],
   "tiny": {
    "ask": "Wait-die: a younger one asks an older holder. Result?",
    "answer": "It dies."
   },
   "trick": "Smaller timestamp means older.",
   "trap": "Thomas' rule skips an obsolete write, never an obsolete read.",
   "drill": [
    "6406531861925",
    "640653902401",
    "640653608967",
    "640653451549"
   ]
  }
 ]
};
  A.cheat["db-recovery"] = {
 "lookup": [
  [
   "Value after recovery",
   "Sort by commit, then apply.",
   "",
   "log-based-recovery"
  ],
  [
   "Minimum sets",
   "Walk back to the full backup.",
   "",
   "backup-strategies"
  ]
 ],
 "cards": [
  {
   "id": "log-based-recovery",
   "concept": [
    "log-based-recovery"
   ],
   "tone": 1,
   "title": "Undo and redo",
   "spot": [
    "A log ending in a crash",
    "Checkpoints"
   ],
   "formula": "\\htmlClass{nh-i1}{\\text{undo}} \\text{ old values},\\ \\htmlClass{nh-i2}{\\text{redo}} \\text{ new values}",
   "parts": [
    [
     "$\\text{undo}$",
     "Unfinished transactions, newest record first.",
     1
    ],
    [
     "$\\text{redo}$",
     "Committed ones, oldest record first.",
     2
    ]
   ],
   "tiny": {
    "ask": "<T, A, 3, 9> and no commit. A after recovery?",
    "answer": "3."
   },
   "trick": "List who committed before touching any value.",
   "trap": "A commit before the checkpoint needs no work.",
   "drill": [
    "6406532128181",
    "6406532124709",
    "6406531861929",
    "6406531404589",
    "6406531251969",
    "6406531231041"
   ]
  },
  {
   "id": "backup-strategies",
   "concept": [
    "backup-strategies"
   ],
   "tone": 2,
   "title": "Which backups to load",
   "spot": [
    "Full, differential, incremental"
   ],
   "formula": "\\text{load} = \\htmlClass{nh-i1}{\\text{full}} + \\htmlClass{nh-i2}{\\text{last diff}} + \\htmlClass{nh-i3}{\\text{later incs}}",
   "parts": [
    [
     "$\\text{full}$",
     "The base.",
     1
    ],
    [
     "$\\text{last diff}$",
     "Only the newest.",
     2
    ],
    [
     "$\\text{later incs}$",
     "Every one after it.",
     3
    ]
   ],
   "tiny": {
    "ask": "Full day 1, differential day 3, incrementals on 2, 4, 5. Sets after day 5?",
    "answer": "4."
   },
   "trick": "Stop counting at the last completed backup.",
   "trap": "Incrementals before the differential are not needed.",
   "drill": [
    "6406532128170",
    "6406532124698",
    "6406531861930",
    "6406531404599",
    "6406531251958",
    "6406531231030"
   ]
  }
 ]
};
  A.cheat["db-query"] = {
 "lookup": [
  [
   "Cost of a join",
   "Name the outer first.",
   "",
   "cost-of-selection-and-join"
  ],
  [
   "Better expression",
   "Shrink inputs.",
   "",
   "query-optimisation-and-equivalence-rules"
  ]
 ],
 "cards": [
  {
   "id": "cost-of-selection-and-join",
   "concept": [
    "cost-of-selection-and-join"
   ],
   "tone": 1,
   "title": "Join cost",
   "spot": [
    "Nested loop, block nested loop",
    "Blocks, records, seeks"
   ],
   "formula": "\\htmlClass{nh-i1}{b_r} b_s + \\htmlClass{nh-i1}{b_r},\\quad 2\\,\\htmlClass{nh-i1}{b_r}",
   "parts": [
    [
     "$b_r$",
     "Blocks of the outer relation.",
     1
    ]
   ],
   "tiny": {
    "ask": "b_r = 100, b_s = 40. Block nested loop transfers?",
    "answer": "4100."
   },
   "trick": "Put the smaller relation outside.",
   "trap": "The plain nested loop uses the outer record count.",
   "drill": [
    "6406532128187",
    "6406532124715",
    "6406531404590",
    "6406531251965",
    "6406531231044",
    "6406531043300"
   ]
  },
  {
   "id": "query-optimisation-and-equivalence-rules",
   "concept": [
    "query-optimisation-and-equivalence-rules"
   ],
   "tone": 2,
   "title": "Cheaper plans",
   "spot": [
    "“optimisation”, “heuristic”"
   ],
   "formula": "\\htmlClass{nh-i1}{\\sigma} \\text{ and } \\htmlClass{nh-i2}{\\Pi} \\text{ early}",
   "parts": [
    [
     "$\\sigma$",
     "Fewer rows.",
     1
    ],
    [
     "$\\Pi$",
     "Narrower rows.",
     2
    ]
   ],
   "tiny": {
    "ask": "Does filtering before a join change the answer?",
    "answer": "No, only the cost."
   },
   "trick": "Join the most selective pair first.",
   "trap": "Keep the columns a later step needs.",
   "drill": [
    "640653695793"
   ]
  }
 ]
};
})();
