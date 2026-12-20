/* db-sql: database families, SQL GROUP BY, SQLite behaviour, Flask-SQLAlchemy models, relationships, sessions and
 * queries. Teaching prose is [ADDED]. Every output is checked in tests/assertions_db-sql.py (SQLite 3.53,
 * Flask-SQLAlchemy 3.1.1, SQLAlchemy 2.1.9). */
APP.registerTopic("db-sql",{
 name:"Databases, SQL & Flask-SQLAlchemy",
 intro:"This topic is where a web app keeps its data. You learn which kind of **database** fits which job, how to ask questions in **SQL** with GROUP BY and HAVING, and how **Flask-SQLAlchemy** describes tables as Python **models**, links them with **relationships**, and saves changes through the **session**.\n\nThe PYQs come in three kinds: read two models and name the relationship, trace an update and say what prints, or pick the query that really does what the SQL says. Several printed questions contain small bugs, and the lessons show how to spot them.",
 tagline:"Where a web app keeps its data: choosing a database, asking it questions in SQL, and doing the same from Python with models.",
 story:"A Flask view forgets everything once it returns; the **database** remembers. Most course apps use a **relational** database (SQLite): data sits in **tables**, rows are linked by **foreign keys**, and you ask questions in **SQL**.\n\nFlask-SQLAlchemy lets you skip most SQL. A **model** class describes a table, a **relationship** links two models, and the **session** collects your changes until you **commit**. Nearly every PYQ here is one of three things: read a model and name the relationship, trace an update and say what prints, or pick the query that really does what the SQL says.",
 mindmap:{center:"Data in a web app",branches:[
  {t:"Families",kids:["RDBMS","key-value","document","graph","index"]},
  {t:"SQL",kids:["WHERE","GROUP BY","HAVING","ORDER BY"]},
  {t:"Models",kids:["db.Model","Column options","primary key","nullable"]},
  {t:"Relationships",kids:["foreign key","1-1 / 1-many / many-many","backref"]},
  {t:"Session",kids:["add","commit","first()","update"]},
  {t:"Queries",kids:["filter_by","filter + &","func.max + scalar","like"]}]},
 connect:[["REST resource","model","an API endpoint usually reads or writes one model"],["foreign key","relationship()","the key links tables; relationship gives Python objects"],["SQL WHERE","filter()","filter builds the WHERE clause"],["GROUP BY + COUNT","func.count","the same aggregate from Python"]],
 roadmap:[["Start here: tables, rows and keys from zero","tables"],["Which database, and what an index does","families"],["SQL: WHERE, GROUP BY, HAVING, ORDER BY","sql"],["SQLite's own behaviour","sqlite"],["Models and column options","models"],["Foreign keys and cardinality","cardinality"],["relationship(), backref, objects and ids","relationship"],["The session: add, commit, update","session"],["Queries: filter, filter_by, aggregates, dates","queries"]],
 prereqs:["rf-decorators"],
 concepts:{
  "db-families":{name:"Choosing a database family",sub:"db-concepts",ease:1,repair:"Relational databases (SQLite, MySQL, PostgreSQL) store tables linked by foreign keys and support transactions, so they suit structured data with many relationships. Key-value stores (Redis) answer one key → one value fastest. Document stores (MongoDB) hold flexible nested records, and graph databases (Neo4j) are for paths between connected things."},
  "graph-index":{name:"Graphs and indexes",sub:"db-concepts",ease:1,repair:"A graph stores nodes and edges, and both can carry attributes such as weights or degree; path and neighbour queries are the reason to use one. An index is an extra structure that finds rows without scanning the table, so reads get faster and writes get a little slower."},
  "sql-aggregate":{name:"WHERE, GROUP BY, HAVING, ORDER BY",sub:"sqlite-sql",ease:2,repair:"SQL filters rows with WHERE, then forms groups with GROUP BY, then filters groups with HAVING, then sorts with ORDER BY. COUNT, SUM, MAX are computed per group. An aggregate cannot appear in WHERE; put it in HAVING."},
  "sqlite-quirks":{name:"SQLite's own behaviour",sub:"sqlite-sql",ease:2,repair:"SQLite accepts a column in SELECT that is neither grouped nor aggregated; for a one-row group it is that row's value, otherwise it comes from some row of the group. Text values are printed exactly as stored, including case. LIKE ignores ASCII case, and dates are stored as text."},
  "models-columns":{name:"Models and column options",sub:"orm-relationships",ease:2,repair:"A model is a db.Model class whose db.Column attributes are the columns, and every model needs a primary key. Without __tablename__, CamelCase class names become snake_case table names, and nullable defaults to True for non-key columns, unique is separate from nullable, and the constructor takes keyword arguments only."},
  "cardinality":{name:"Foreign keys and cardinality",sub:"orm-relationships",ease:2,repair:"The foreign key lives on the many side: a plain foreign key means one-to-many. A unique foreign key (often with uselist=False) means one-to-one. A third table holding two foreign keys means many-to-many."},
  "relationship-attrs":{name:"relationship(), backref and back_populates",sub:"orm-relationships",ease:3,repair:"`db.relationship` adds a Python attribute that holds objects (a list on the one side), and backref or back_populates adds the attribute on the other model. Give a column an id and a relationship an object; swapping them fails. A new object's id is None until it is flushed, so copy ids only after a commit, or link the objects."},
  "session-crud":{name:"The session: add, commit, update",sub:"crud-querying",ease:2,repair:"Create with keyword arguments, `db.session.add(obj)`, then `db.session.commit()`. To update, load the object, change its attributes and commit. `.first()` returns one object (or None) and `.all()` a list; only rows you change are changed."},
  "query-filter":{name:"filter, filter_by and combining conditions",sub:"crud-querying",ease:3,repair:"`filter_by(col=value, ...)` takes keyword equality, and several keywords mean AND. `filter(Model.col > x)` takes expressions; combine them with `&`, `|`, `and_()`, or by chaining filters. Python's `and` does not build SQL: it returns one of its operands, so a condition disappears without any error."},
  "aggregates-dates":{name:"Aggregates and dates from Python",sub:"crud-querying",ease:3,repair:"`db.session.query(func.max(Model.col)).scalar()` runs the query and returns the value; printing the query shows SQL. `Model.query` is a query object, not a function. Subtract dates in Python (`.days`), because SQLite subtracts date text as numbers."}
 },
 sections:[
 {id:"tables",mistakes:[["A table's rows are stored in a fixed, meaningful order.","Without ORDER BY the database may return rows in any order; order is not part of the data.","Two runs of the same SELECT with no ORDER BY: same order guaranteed? (No.)"],["Two rows can share a primary key if other columns differ.","The primary key must be unique in every row.","Insert two students with s_id 1: allowed? (No.)"],["A foreign key copies the other row's data.","It stores only the other row's key; the data stays in its own table.","student.course_id = 3 stores what? (The number 3.)"]],terms:[["table","a grid of data about one kind of thing, such as students"],["row","one thing in a table, such as one student"],["column","one property every row has, such as name"],["primary key","the column whose value is different in every row, used to find a row"],["foreign key","a column holding another table's primary key, which links the two rows"],["NULL","no value at all, which is different from 0 or empty text"]],title:"Start here: tables, rows and keys from zero",studying:"how a relational database lays out data",why:"every SQL and SQLAlchemy question assumes this picture",plain:"A table is a grid; a key finds one row; a foreign key points at a row in another table.",concepts:["db-families","cardinality"],
  diagnostic:{id:"db-diag-t",concept:"cardinality",type:"MCQ",stem:"In a students table, which column should be the primary key?",options:["roll number","first name","city","age"],key:"A",diff:"easy",hints:["Different for every student."],explain:"The roll number is unique per student."},
  core:[
   {t:"p",text:"A **relational database** keeps data in **tables**. Each table is about one kind of thing. Each **row** is one of those things and each **column** is one fact about it. A web app reads and writes these rows on every request; the database is what remembers between requests."},
   {t:"table",title:"A table, read like a grid",head:["s_id (primary key)","name","course_id (foreign key)"],rows:[["1","Asha","10"],["2","Ravi","10"],["3","Meera","20"]]},
   {t:"co",kind:"def",text:"The **primary key** (here `s_id`) is different in every row, so it finds exactly one row. A **foreign key** (here `course_id`) stores the primary key of a row in another table (`course`), which links each student to one course. Two students with course 10 means one course has many students."},
   {t:"co",kind:"analogy",text:"A table is a class register. The roll number is the primary key: no two students share it. Writing a teacher's staff number next to each student is a foreign key: it points at a row in the staff register instead of copying the teacher's details. The analogy stops at order: a register has a fixed order, a table does not."},
   {t:"ex",level:"foundation",title:"Find the keys",problem:"Tables: course(id, title) and enrollment(id, student_name, course_id).",asked:"Which columns are primary keys, and which is a foreign key?",idea:"Primary key = unique id of its own table; foreign key = another table's id.",steps:["course.id is course's primary key.","enrollment.id is enrollment's primary key.","enrollment.course_id stores a course.id: it is a foreign key."],answer:"course.id and enrollment.id are primary keys; enrollment.course_id is a foreign key",mistake:"Calling course_id a primary key because it ends in id."},
   {t:"ex",level:"exam",title:"Read the link",problem:"course rows: (10, Web), (20, DB). enrollment rows: (1, Asha, 10), (2, Ravi, 10), (3, Meera, 20).",asked:"How many enrollments does course Web have, and which kind of relationship is this?",idea:"Count rows whose foreign key equals the course's id.",steps:["Web has id 10.","Rows with course_id 10: Asha and Ravi, so 2.","Each enrollment has one course, a course has many enrollments: one-to-many."],answer:"2 enrollments; one-to-many",mistake:"Counting rows by course title, which enrollment does not store."},
   {t:"yourMove",id:"db-move-null",title:"NULL is not zero",state:{text:"A row has course_id NULL."},prompt:"What does that row say about the course?",choices:["It has no course yet","It belongs to course 0","It belongs to every course","It is an error"],key:"A",why:["Yes: NULL means no value at all.","0 would be a real value pointing at course 0.","NULL links to nothing.","A nullable column may hold NULL."]}
  ],
  deep:[{t:"p",text:"**Why split data into tables at all?** If each enrollment copied the course title, renaming a course would mean changing many rows, and one missed row would disagree with the others. Storing the title once and pointing at it with a key keeps one source of truth."}],
  remember:["Table = grid; row = one thing; column = one fact.","Primary key: unique in every row.","Foreign key: another table's primary key, a link.","NULL means no value, not 0."],
  teachBack:{prompt:"Why does enrollment store course_id instead of the course title?",model:"The title is kept once in the course table; the foreign key points at it, so a rename changes one row and nothing gets out of step."},
  quiz:[
   {id:"db-t-q1",concept:"cardinality",type:"MCQ",stem:"Which must be different in every row of a table?",options:["the primary key","a foreign key","every column","no column"],key:"A",diff:"easy",hints:["Finds one row."],explain:"The primary key."},
   {id:"db-t-q2",concept:"cardinality",type:"MCQ",stem:"enrollment.course_id = 10 stores:",options:["the id of a course row","the course title","a copy of the course row","a count of courses"],key:"A",diff:"easy",hints:["A link."],explain:"The id of the linked course."},
   {id:"db-t-q3",concept:"db-families",type:"TF",stem:"A relational database stores data in tables linked by keys.",key:"A",diff:"easy",hints:["Relational."],explain:"True."}
  ]},
 {id:"families",mistakes:[["NoSQL is always faster than SQL.", "Each family is fast for its own query shape; joins and transactions suit an RDBMS.", "Fee payments with refunds: which family? (RDBMS.)"]],terms:[["RDBMS", "a relational database: tables linked by keys"], ["key-value store", "one key gives one value, very fast"], ["document store", "flexible JSON-like records"], ["graph database", "nodes and edges, for paths between things"], ["index", "an extra lookup structure that finds rows fast"]],title:"Database families, graphs and indexes",studying:"which kind of database fits which job",why:"four theory PYQs (9 marks)",plain:"Pick the database by the shape of the question you will ask it.",concepts:["db-families","graph-index"],
  diagnostic:{id:"db-diag-f",concept:"db-families",type:"MCQ",stem:"Fees, refunds and enrollments that must never be half-saved need:",options:["transactions (an RDBMS)","a graph","a key-value cache","a CSV file"],key:"A",diff:"easy",hints:["All or nothing."],explain:"Transactions are an RDBMS strength."},
  core:[
   {t:"table",title:"Four families",head:["Family","Stores","Best for","Example"],rows:[["Relational (RDBMS)","tables, rows, foreign keys","structured data, many links, constraints, transactions","SQLite, MySQL, PostgreSQL"],["Key-value","key → value","one quick lookup by key, caches, sessions","Redis, DynamoDB"],["Document","JSON-like documents","flexible, nested records","MongoDB"],["Graph","nodes and edges with properties","paths: friends of friends, routes","Neo4j"]]},
   {t:"co",kind:"def",text:"An **index** is a sorted (or hashed) copy of one or more columns that points back to the rows, so a lookup jumps to the right rows instead of reading the whole table. Reads get faster; every insert or update also updates the index."},
   {t:"co",kind:"analogy",text:"A key-value store is a coat-check counter: hand over the ticket number, get the coat. A relational database is the college office's filing system, with forms that refer to each other. A graph is the map of who knows whom. The analogy stops at speed: a real RDBMS with an index is also fast for single lookups."},
   {"t":"ex","level":"foundation","title":"Coupon check","problem":"At checkout a shop must answer very fast: \"has this coupon code already been used?\"","asked":"Which family?","idea":"The question is one key in, one value out.","steps":["Key: the coupon code.","Value: used or not.","No joins or ranges are needed."],"answer":"Key-value store","mistake":"Picking an RDBMS because the rest of the shop uses one."},
   {"t":"ex","level":"exam","title":"Which statements fit a graph?","problem":"(A) A metro map can be stored as a graph. (B) An edge can carry a distance. (C) Finding a shortest route between stations suits a graph database. (D) A graph database stores everything as fixed rows and columns.","asked":"Which are true?","idea":"A graph is nodes and edges with properties, used for following paths.","steps":["A true: stations are nodes, tracks are edges.","B true: edges hold properties.","C true: this is a path query.","D describes a relational table."],"answer":"A, B, C","mistake":"Rejecting B because only nodes \"hold data\"."},
   {t:"yourMove",id:"db-move-family",title:"Pick the family",state:{text:"An app shows \"people you may know\": friends of your friends who are not yet your friends."},prompt:"Best fit?",choices:["Key-value store","Graph database","Document store","An index on the users table"],key:"B",why:["One key, one value cannot follow links.","Yes: two hops along friendship edges is a path query.","Documents do not model links between records well.","An index speeds lookups but does not follow relationships."]},
   {t:"p",text:"**Seeing an index work.** SQLite can tell you how it plans to answer a query: put `EXPLAIN QUERY PLAN` in front of it. Without an index on the column you search, the plan says **SCAN**: read every row. After `CREATE INDEX ix ON u(email)` the same query says **SEARCH ... USING INDEX**: jump straight to the matching rows. (SQLite writes COVERING INDEX when the index alone holds every column the query needs.)"},
   {t:"code",lang:"sql",src:"EXPLAIN QUERY PLAN SELECT * FROM u WHERE email = 'u5@x';\n-- SCAN u\nCREATE INDEX ix ON u(email);\nEXPLAIN QUERY PLAN SELECT * FROM u WHERE email = 'u5@x';\n-- SEARCH u USING COVERING INDEX ix (email=?)",lines:[[2,"No index: every one of the 2000 rows is read."],[5,"With the index: SQLite looks the value up directly. [assert:Tdb-sql-35]"]]},
   {t:"compare",title:"Family by the question you ask",cols:["Question your app asks most","Best family","Why"],rows:[["\"Give me user 42's cart\"","key-value","one key, one value, very fast"],["\"Orders with their customer and items, all or nothing\"","relational","joins and transactions"],["\"Products whose fields differ a lot\"","document","no fixed columns"],["\"Friends of friends within 3 steps\"","graph","paths are first-class"]]}
  ],
  deep:[{t:"p",text:"**In-memory databases** (Redis, or SQLite with `sqlite://`) keep data in RAM. They still use indexes: an index saves CPU work, not only disk reads."}],
  remember:["RDBMS: tables, keys, constraints, transactions.","Key-value: one key → one value, fastest lookups.","Graph: nodes + edges with properties; paths matter.","Index: faster reads, slightly slower writes."],
  teachBack:{prompt:"Why would a fee-payment system use an RDBMS rather than a key-value store?",model:"Payments touch several linked tables and must be all-or-nothing; an RDBMS gives foreign keys, constraints and transactions, which a key-value store does not."},
  quiz:[
   {id:"db-f-q1",concept:"graph-index",type:"MCQ",stem:"An index mainly:",options:["speeds up finding rows","encrypts data","copies data to another server","stores the schema"],key:"A",diff:"easy",hints:["Like a book index."],explain:"It finds rows without a full scan."},
   {id:"db-f-q2",concept:"db-families",type:"MCQ",stem:"Product catalogue where every product has different nested attributes:",options:["Document store","Key-value store","Graph database","None"],key:"A",diff:"medium",hints:["Flexible records."],explain:"Documents allow a different shape per record."},
   {id:"db-f-q3",concept:"graph-index",type:"TF",stem:"In a graph, path finding is less important than plain searching.",key:"B",diff:"easy",hints:["Why use a graph?"],explain:"False: paths are the main use."}
  ]},
 {id:"sql",mistakes:[["HAVING and WHERE are interchangeable.", "WHERE filters rows before grouping; HAVING filters groups after.", "COUNT(*) > 1 belongs in? (HAVING.)"], ["ORDER BY ... ASC sorts largest first.", "ASC is smallest first.", "Counts 2, 3, 4 with ASC: first row? (2.)"]],terms:[["SQL", "the language for asking a relational database"], ["`WHERE`", "keeps rows that match a condition"], ["`GROUP BY`", "puts rows with the same value into one group"], ["`HAVING`", "keeps groups that match a condition"], ["aggregate", "a function over a group: COUNT, SUM, MAX"]],title:"SQL: WHERE, GROUP BY, HAVING, ORDER BY",studying:"the order in which a SELECT runs",why:"two PYQs (6 marks) and the base for every query question",plain:"Filter rows, make groups, filter groups, sort.",concepts:["sql-aggregate"],
  diagnostic:{id:"db-diag-s",concept:"sql-aggregate",type:"MCQ",stem:"Which clause filters groups after GROUP BY?",options:["WHERE","HAVING","ORDER BY","LIMIT"],key:"B",diff:"easy",hints:["Not WHERE."],explain:"HAVING."},
  core:[
   {t:"flow",caption:"The order a SELECT is evaluated",W:360,H:420,nodes:[{id:"a",text:"FROM table",x:180,y:30,kind:"start",w:160},{id:"b",text:"WHERE: keep rows",x:180,y:100,w:200},{id:"c",text:"GROUP BY: make groups",x:180,y:170,w:200},{id:"d",text:"HAVING: keep groups",x:180,y:240,w:200},{id:"e",text:"SELECT: compute columns, aliases",x:180,y:310,w:240},{id:"f",text:"ORDER BY: sort (aliases allowed)",x:180,y:385,kind:"end",w:240}],edges:[["a","b"],["b","c"],["c","d"],["d","e"],["e","f"]]},
   {t:"code",lang:"sql",src:"SELECT Manufacturer, COUNT(*)\nFROM production\nWHERE Quantity > 10\nGROUP BY Manufacturer\nHAVING COUNT(*) = 2;",lines:[[3,"Rows first: only Pen, Beverages and Notebook pass."],[4,"Groups: Industry C has 2 rows, Industry D has 1."],[5,"HAVING keeps Industry C. Output: `Industry C | 2` [assert:Tdb-sql-01]"]]},
   {"t":"ex","level":"foundation","title":"Count per genre","problem":"Table `loans` has genre Poetry on 5 rows, History on 3 and Maths on 2. `SELECT genre, COUNT(id) AS n FROM loans GROUP BY genre ORDER BY n ASC;`","asked":"Output rows in order.","idea":"One row per group, sorted by the alias.","steps":["Counts: Poetry 5, History 3, Maths 2.","ASC puts the smallest first."],"answer":"Maths 2, History 3, Poetry 5 [assert:Tdb-sql-50]","mistake":"Listing one row per loan, or sorting descending."},
   {"t":"ex","level":"exam","title":"HAVING after WHERE","problem":"On `sales`: `SELECT shop, COUNT(*) FROM sales WHERE qty > 10 GROUP BY shop HAVING COUNT(*) = 2;`","asked":"Output.","idea":"Counts are over the rows that passed WHERE.","steps":["Rows with qty above 10: Ruler (North), Lamp (East), Fan (East), Mug (West).","North 1, East 2, West 1.","Only East has a count of 2."],"answer":"East | 2 [assert:Tdb-sql-51]","mistake":"Counting all seven rows first, which would also keep North and South."},
   {"t":"handTrace","title":"Group the sales table","prompt":"`SELECT shop, SUM(qty) FROM sales GROUP BY shop`. Fill the sums.","cols":["shop","SUM(qty)"],"given":[["North","?"],["South","?"],["East","?"],["West","?"]],"blanks":[[0,1],[1,1],[2,1],[3,1]],"key":["16","8","65","30"]},
   {t:"co",kind:"warn",text:"An aggregate cannot go in WHERE: `WHERE COUNT(*) > 1` is an error (\"misuse of aggregate\"). Conditions on groups go in HAVING. [assert:Tdb-sql-04]"},
   {t:"p",text:"**Three details that change answers.** Several sort keys are applied left to right. `COUNT(DISTINCT col)` counts different values, not rows. And in `WHERE`, **AND binds tighter than OR**, exactly like × before + in arithmetic: brackets change the result."},
   {"t":"table","title":"On the sales table (4 shops; 7 rows)","head":["Query part","Result"],"rows":[["`ORDER BY shop DESC, qty ASC`","West first; inside East, Lamp (25) before Fan (40)"],["`SELECT COUNT(DISTINCT shop), COUNT(*)`","4, 7"],["`WHERE shop='North' OR shop='South' AND qty>4`","Pen, Ruler, Cap (all of North, plus South with qty above 4)"],["`WHERE (shop='North' OR shop='South') AND qty>4`","Ruler, Cap"],["`ORDER BY price DESC LIMIT 2`","Fan, Bag [assert:Tdb-sql-52]"]]},
   {"t":"ex","level":"exam","title":"Where do the brackets go?","problem":"You want North or South items with quantity above 4. Someone writes `WHERE shop='North' OR shop='South' AND qty>4`.","asked":"What does it return, and how do you fix it?","idea":"AND is applied first: shop='North' OR (shop='South' AND qty>4).","steps":["Pen (North, qty 4) passes through the left side although 4 is not above 4.","Fix: `WHERE (shop='North' OR shop='South') AND qty>4`.","Now only Ruler and Cap remain."],"answer":"Without brackets: Pen, Ruler, Cap; with brackets: Ruler, Cap [assert:Tdb-sql-52]","mistake":"Reading the condition left to right as if OR came first."},
   {t:"p",text:"**Joining two tables.** Data about one thing is split across tables and linked by keys, so most real questions need a **JOIN**. `JOIN ... ON e.course_id = c.id` pairs each enrollment with its course. An **inner** join keeps only rows that have a partner; a **LEFT** join keeps every row of the left table, with NULL where there is no partner, which is how you count zeros."},
   {t:"code",lang:"sql",src:"SELECT e.name, c.title\nFROM enrollment e JOIN course c ON e.course_id = c.id;\n-- Asha Web, Ravi Web, Meera DB   (Zoya has no course: left out)\n\nSELECT c.title, COUNT(e.id)\nFROM course c LEFT JOIN enrollment e ON e.course_id = c.id\nGROUP BY c.id;\n-- Web 2, DB 1, AI 0",lines:[[3,"Inner join: only pairs that match. [assert:Tdb-sql-43]"],[8,"Left join keeps AI with no enrollments; COUNT(e.id) skips the NULL, giving 0."]]},
   {t:"ex",level:"exam",title:"Courses with no students",problem:"course: Web (10), DB (20), AI (30). enrollment course_ids: 10, 10, 20, NULL.",asked:"Which join lists AI, and with what count?",idea:"Only a LEFT join keeps a course with no partner.",steps:["Inner join drops AI (no enrollment points at 30).","LEFT JOIN from course keeps AI with NULLs.","COUNT(e.id) counts non-NULL ids: 0."],answer:"LEFT JOIN; AI 0 [assert:Tdb-sql-43]",mistake:"Using COUNT(*) with the left join: it counts the NULL row as 1. [assert:Tdb-sql-43]"}
  ],
  deep:[{t:"p",text:"**COUNT(*) vs COUNT(col).** `COUNT(*)` counts rows; `COUNT(col)` skips rows where col is NULL. [assert:Tdb-sql-05]"}],
  remember:["WHERE → GROUP BY → HAVING → SELECT → ORDER BY.","Aggregates per group; HAVING filters groups.","ASC = smallest first (the default).","No aggregates in WHERE."],
  teachBack:{prompt:"Why can HAVING use COUNT(*) but WHERE cannot?",model:"WHERE runs on single rows before groups exist, so there is nothing to count yet; HAVING runs after grouping, on whole groups."},
  quiz:[
   {id:"db-s-q1",concept:"sql-aggregate",type:"MCQ",stem:"`GROUP BY Course` on 9 rows with 3 courses returns how many rows?",options:["3","9","1","27"],key:"A",diff:"easy",hints:["One per group."],explain:"3.",asserts:["Tdb-sql-02"]},
   {id:"db-s-q2",concept:"sql-aggregate",type:"MCQ",stem:"Where must `COUNT(*) > 1` go?",options:["HAVING","WHERE","ORDER BY","SELECT"],key:"A",diff:"easy",hints:["After grouping."],explain:"HAVING.",asserts:["Tdb-sql-04"]},
   {id:"db-s-q3",concept:"sql-aggregate",type:"TF",stem:"COUNT(col) counts NULL values.",key:"B",diff:"medium",hints:["COUNT(*) vs COUNT(col)."],explain:"False: COUNT(col) skips NULLs.",asserts:["Tdb-sql-05"]}
  ]},
 {id:"sqlite",mistakes:[["Text comparisons change case.", "SELECT returns text exactly as stored.", "Stored \"Red rose\": output? (\"Red rose\".)"]],terms:[["SQLite", "a small database stored in one file"], ["bare column", "a selected column that is neither grouped nor aggregated"], ["`LIKE`", "pattern matching: % is any text, _ is one character"]],title:"SQLite's own behaviour",studying:"what SQLite does that stricter databases refuse",why:"one PYQ (2 marks) and two traps in ORM questions",plain:"SQLite is lenient: bare columns, case-insensitive LIKE, dates as text.",concepts:["sqlite-quirks"],
  diagnostic:{id:"db-diag-q",concept:"sqlite-quirks",type:"TF",stem:"SQLite allows `SELECT Name, color FROM flowers GROUP BY color`.",key:"A",diff:"medium",hints:["Lenient."],explain:"True."},
  core:[
   {t:"code",lang:"sql",src:"Select count(ID), Name, color from flowers\ngroup by color HAVING count(color)<2;",lines:[[1,"`Name` is neither grouped nor aggregated: a bare column. SQLite allows it."],[2,"pink (3 rows) fails; red and white (1 row each) pass. Output: `1|Red rose|red`, `1|Jasmine|white` [assert:Tdb-sql-03]"]]},
   {t:"compare",title:"Bare column in a GROUP BY",cols:["","SQLite","PostgreSQL / strict SQL"],rows:[["`SELECT Name, color ... GROUP BY color`","allowed","error: Name must be grouped or aggregated"],["one-row group","that row's Name","not run"],["bigger group","a Name from one of its rows","not run"]]},
   {t:"ex",level:"foundation",title:"Exact spelling",problem:"The stored name is \"Red rose\". An option shows \"red rose\".",asked:"Can that option be the output?",idea:"SQL returns stored text unchanged.",steps:["SELECT does not change case.","\"red rose\" ≠ \"Red rose\"."],answer:"No",mistake:"Treating names as case-insensitive."},
   {"t":"ex","level":"exam","title":"One-row groups","problem":"Table `pets` (name, kind): Bruno dog, Tommy dog, Big Ben fish, Simba dog, Milo cat. `SELECT COUNT(*), name, kind FROM pets GROUP BY kind HAVING COUNT(kind) < 2;`","asked":"Output.","idea":"Keep one-row groups, then read their rows.","steps":["Groups: cat 1, dog 3, fish 1.","Keep cat and fish.","SQLite gives the groups ordered by kind, with the stored spelling."],"answer":"`1|Milo|cat`, `1|Big Ben|fish` [assert:Tdb-sql-53]","mistake":"Including dog, or writing `big ben` in lower case."},
   {t:"co",kind:"notice",text:"Two more SQLite habits that show up in ORM questions: `LIKE 'p%'` also matches 'P...' [assert:Tdb-sql-26], and dates are stored as text, so `fixed_at - broken_at` in SQL subtracts the years only. [assert:Tdb-sql-30]"},
   {t:"p",text:"**Types and NULL in SQLite.** SQLite stores a value with its own type. A column declared INTEGER converts text that looks like a number ('5' becomes 5) and keeps other text as text. Text compares letter by letter, so '10' < '9'. And **NULL is not equal to anything, not even NULL**: `x = NULL` is never true; write `x IS NULL`."},
   {t:"table",title:"Surprises, run on SQLite",head:["Expression","Result","Why"],rows:[["`'10' < '9'`","true (1)","text compares '1' with '9' first"],["`10 < 9`","false (0)","numbers compare as numbers"],["`NULL = NULL`","NULL (unknown)","nothing equals an unknown value"],["`WHERE x = NULL`","no rows","use `WHERE x IS NULL`"],["insert '5' and 'abc' into an INTEGER column","5 (integer), 'abc' (text)","type affinity [assert:Tdb-sql-37]"]]},
   {t:"ex",level:"exam",title:"Count the missing values",problem:"Table n has x values 1, NULL, 3.",asked:"Results of `SELECT COUNT(*) FROM n WHERE x = NULL` and `... WHERE x IS NULL`.",idea:"= NULL is never true; IS NULL tests for it.",steps:["x = NULL is unknown for every row, so nothing is counted: 0.","x IS NULL is true for one row: 1."],answer:"0 and 1 [assert:Tdb-sql-37]",mistake:"Writing = NULL and expecting it to find the empty value."}
  ],
  deep:[{t:"p",text:"**Do not rely on the row a bare column comes from** in a bigger group. It is SQLite's choice and can change; when the column matters, group by it or use an aggregate such as MIN(Name)."}],
  remember:["Bare columns are allowed in SQLite.","One-row group → exact value.","Stored text keeps its case.","LIKE ignores ASCII case; dates are text."],
  teachBack:{prompt:"Why is it safe to read Name in the flowers answer but not for the pink group?",model:"After HAVING only one-row groups remain, so Name is that row's value; the pink group has three rows and SQLite picks one of them."},
  quiz:[
   {id:"db-q-q1",concept:"sqlite-quirks",type:"MCQ",stem:"For a group with one row, a bare column shows:",options:["that row's value","NULL","an error","the first row of the table"],key:"A",diff:"easy",hints:["Only one row."],explain:"That row's value.",asserts:["Tdb-sql-03"]},
   {id:"db-q-q2",concept:"sqlite-quirks",type:"TF",stem:"In SQLite, `'abc' LIKE 'A%'` is true.",key:"A",diff:"medium",hints:["ASCII case."],explain:"True.",asserts:["Tdb-sql-26"]},
   {id:"db-q-q3",concept:"sqlite-quirks",type:"MCQ",stem:"In SQLite, `SELECT '2024-01-20' - '2024-01-01'` gives:",options:["0","19","an error","a date"],key:"A",diff:"hard",hints:["Text to number."],explain:"0: both become 2024.",asserts:["Tdb-sql-30"]}
  ]},
 {id:"models",mistakes:[["unique=True makes a column the key.", "Only primary_key=True makes the key; every model needs one.", "Model with unique id but no primary key: maps? (No.)"], ["A column without nullable is required.", "nullable defaults to True for non-key columns.", "db.Column(db.String): may be NULL? (Yes.)"]],terms:[["model", "a Python class that describes a table"], ["column", "one field of a table, a db.Column in the model"], ["primary key", "the column that identifies each row uniquely"], ["nullable", "whether a column may be left empty (NULL)"]],title:"Models and column options",studying:"how a class describes a table",why:"two PYQs (7.5 marks), and every ORM question starts from a model",plain:"Class = table, attribute = column, and one column is the primary key.",concepts:["models-columns"],
  diagnostic:{id:"db-diag-m",concept:"models-columns",type:"MCQ",stem:"A column with no nullable argument (not the primary key) is:",options:["nullable","NOT NULL","unique","an error"],key:"A",diff:"easy",hints:["The default."],explain:"nullable=True is the default."},
  core:[
   {t:"code",lang:"python",src:"class MaxScores(db.Model):\n    course_id = db.Column(db.String(10), primary_key=True)\n    high_score = db.Column(db.Integer)\n\nMaxScores.__tablename__                  # 'max_scores'\nMaxScores(course_id='cs2002', high_score=86)  # fine\nMaxScores('cs2002', 86)                  # TypeError",lines:[[1,"No `__tablename__`: Flask-SQLAlchemy uses `max_scores`. [assert:Tdb-sql-31]"],[2,"The primary key is never nullable."],[3,"No nullable given → nullable=True."],[7,"The default constructor takes keyword arguments only."]]},
   {t:"table",title:"Column options",head:["Option","Means","Default"],rows:[["`primary_key=True`","identifies the row; NOT NULL","False (one column must be True)"],["`nullable=False`","value required (\"mandatory\")","True for other columns"],["`unique=True`","no two rows equal (NULL still allowed)","False"],["`db.ForeignKey('table.col')`","value must match a row in another table","none"],["`autoincrement`","integer key filled automatically","integer primary keys get one"]]},
   {"t":"ex","level":"foundation","title":"Mandatory and optional","problem":"A product needs: `sku` integer primary key; `title` mandatory text; `discount` optional number.","asked":"Write the three columns.","idea":"Mandatory means `nullable=False`; a column is optional unless you say otherwise.","steps":["`sku = db.Column(db.Integer, primary_key=True)`","`title = db.Column(db.String, nullable=False)`","`discount = db.Column(db.Float)` (the same as `nullable=True`)."],"answer":"Writing `nullable=True` on `discount`, or leaving it out, are both correct [assert:Tdb-sql-54]","mistake":"Using `unique=True` where `primary_key=True` is needed: a model with no primary key does not map."},
   {"t":"ex","level":"exam","title":"Match a CREATE TABLE","problem":"`CREATE TABLE \"Books\" (\"book_id\" INTEGER, \"title\" TEXT, \"pages\" INTEGER, PRIMARY KEY(\"book_id\"))`. You are shown several declarative classes.","asked":"What must the matching class have?","idea":"Compare table name, column names, types and primary key, one at a time.","steps":["`__tablename__` must be `\"Books\"`; the Python class name may differ.","The attributes are `book_id`, `title`, `pages`.","`primary_key=True` sits on `book_id` only."],"answer":"`__tablename__ = \"Books\"`, `book_id` (Integer, primary key), `title` (String), `pages` (Integer) [assert:Tdb-sql-55]","mistake":"Judging by the class name instead of `__tablename__`."},
   {t:"yourMove",id:"db-move-model",title:"Will this model map?",state:{code:"class Employee(db.Model):\n    emp_id = db.Column(db.Integer, unique=True)\n    employee_name = db.Column(db.String, nullable=False)","lang":"python"},prompt:"What happens when the app starts?",choices:["It works; emp_id is the key","ArgumentError: no primary key","emp_id becomes NOT NULL","employee_name becomes the key"],key:"B",why:["unique does not make a key.","Yes: every model needs a primary key column.","unique does not set NOT NULL.","Keys are never chosen automatically."]},
   {t:"p",text:"**What the database actually enforces.** Column options are only as strong as the database behind them. SQLite enforces primary keys, NOT NULL and UNIQUE, but it does **not** enforce a string length: `db.String(5)` happily stores a much longer text. On PostgreSQL or MySQL the same model would reject it."},
   {t:"compare",title:"Declared versus enforced on SQLite",cols:["Option","Enforced by SQLite?","What happens if broken"],rows:[["`primary_key=True`","yes","IntegrityError on a duplicate"],["`nullable=False`","yes","IntegrityError on NULL"],["`unique=True`","yes","IntegrityError on a duplicate"],["`db.String(5)`","no","the long text is stored as it is [assert:Tdb-sql-38]"]]},
   {t:"ex",level:"exam",title:"A length that is not checked",problem:"`s = db.Column(db.String(5))`. You add T(s=\"much longer than five\") and commit on SQLite.",asked:"What is stored?",idea:"SQLite ignores the declared length.",steps:["The commit succeeds.","Reading it back gives the full text."],answer:"much longer than five [assert:Tdb-sql-38]",mistake:"Expecting truncation to 5 characters or an error: that happens on stricter databases, not SQLite."}
  ],
  deep:[{t:"p",text:"**declarative_base vs db.Model.** Plain SQLAlchemy uses `Base = declarative_base()` and needs `__tablename__`; Flask-SQLAlchemy's `db.Model` is a ready base class that also names the table for you and adds `Model.query`."}],
  remember:["Every model needs a primary key.","nullable defaults to True; mandatory = nullable=False.","unique ≠ NOT NULL.","Constructor: keyword arguments only.","Default table name: snake_case of the class."],
  teachBack:{prompt:"Why are both `db.Column(db.Float)` and `db.Column(db.Float, nullable=True)` correct for an optional field?",model:"nullable defaults to True for non-key columns, so leaving it out means the same as writing nullable=True."},
  quiz:[
   {id:"db-m-q1",concept:"models-columns",type:"MCQ",stem:"\"Mandatory\" in a schema means:",options:["nullable=False","unique=True","primary_key=True","default=0"],key:"A",diff:"easy",hints:["Must have a value."],explain:"nullable=False."},
   {id:"db-m-q2",concept:"models-columns",type:"MCQ",stem:"`class OrderItem(db.Model)` with no __tablename__ uses table:",options:["order_item","OrderItem","orderitem","order_items"],key:"A",diff:"medium",hints:["snake_case."],explain:"order_item.",asserts:["Tdb-sql-31"]},
   {id:"db-m-q3",concept:"models-columns",type:"TF",stem:"`MaxScores('cs2002', 86)` creates a row object.",key:"B",diff:"medium",hints:["Keywords only."],explain:"False: TypeError.",asserts:["Tdb-sql-31"]}
  ]},
 {id:"cardinality",mistakes:[["The foreign key goes on the one side.", "It goes on the many side: each child stores its parent.", "One author, many books: where is author_id? (Book.)"], ["Any foreign key means one-to-many.", "A unique foreign key means one-to-one.", "unique=True on the key: relationship? (One-to-one.)"]],terms:[["foreign key", "a column holding the id of a row in another table"], ["cardinality", "how many rows on each side can link: 1-1, 1-many, many-many"], ["association table", "a third table that links two others, for many-to-many"]],title:"Foreign keys and cardinality",studying:"reading a relationship's type from the model code",why:"eight PYQs (about 25 marks): the biggest group in this topic",plain:"Find the foreign key; its side and its uniqueness give the answer.",concepts:["cardinality"],
  diagnostic:{id:"db-diag-c",concept:"cardinality",type:"MCQ",stem:"Comment has `post_id = db.Column(db.Integer, db.ForeignKey('post.id'))`. Relationship?",options:["One post, many comments","One comment, many posts","One-to-one","Many-to-many"],key:"A",diff:"easy",hints:["Key on the many side."],explain:"One-to-many."},
  core:[
   {t:"table",title:"Read the key",head:["What you see","Relationship"],rows:[["`child.parent_id = Column(..., ForeignKey('parent.id'))`","one parent → many children"],["same, with `unique=True` (and `uselist=False` on the relationship)","one-to-one"],["third table with two foreign keys (product_id, supplier_id)","many-to-many"],["no foreign key between the tables","not related (a matching name is not enough)"]]},
   {t:"code",lang:"python",src:"class Parent(Base):\n    __tablename__ = \"parent_table\"\n    id = Column(Integer, primary_key=True)\n    children = relationship(\"Child\")\n\nclass Child(Base):\n    __tablename__ = \"child_table\"\n    id = Column(Integer, primary_key=True)\n    parent_id = Column(Integer, ForeignKey(\"parent_table.id\"))",lines:[[4,"The list lives on the one side."],[9,"The key lives on the many side, pointing at the one side's table. [assert:Tdb-sql-07]"]]},
   {"t":"ex","level":"foundation","title":"Playlist and Song","problem":"`Song.playlist_id = db.Column(db.Integer, db.ForeignKey(\"playlist.id\"))`, not unique.","asked":"Relationship between Playlist and Song?","idea":"A plain foreign key sits on the many side.","steps":["Song holds the key, so Song is the many side.","Not unique, so many songs can store the same playlist id."],"answer":"One playlist to many songs [assert:Tdb-sql-56]","mistake":"Saying many-to-many from real-life playlists; this design has no association table."},
   {"t":"ex","level":"exam","title":"Citizen and Passport","problem":"`Passport.citizen_id = db.Column(db.Integer, db.ForeignKey(\"citizen.id\"), unique=True)`.","asked":"Relationship?","idea":"A unique foreign key.","steps":["The key links the two tables.","`unique=True`: each citizen id can appear once in `passport`.","So a citizen has at most one passport, and a passport one citizen."],"answer":"One-to-one [assert:Tdb-sql-57]","mistake":"Ignoring `unique=True` and saying one-to-many."},
   {t:"player",title:"Three tables, many-to-many",frames:[{state:{text:"Product: 1 p1, 2 p2. Supplier: 1 s1, 2 s2."},caption:"Neither table has a key to the other."},{state:{text:"Supply: (product 1, supplier 1), (product 1, supplier 2)"},caption:"Product 1 now has two suppliers."},{state:{text:"Supply: … plus (product 2, supplier 1)"},caption:"Supplier 1 now has two products: many-to-many. [assert:Tdb-sql-09]"}]},
   {t:"co",kind:"warn",text:"`db.ForeignKey('Assignment.id')` fails: Flask-SQLAlchemy names the table `assignment`. And `student_id = db.ForeignKey('student.id')` without `db.Column(...)` is not a column at all, so the relationship finds no key. [assert:Tdb-sql-11]"},
   {t:"p",text:"**Many-to-many in code.** An association table holds pairs of keys. In Flask-SQLAlchemy you declare it with `db.Table` and point the relationship at it with `secondary=`. You then work with plain lists: `a.courses = [web, db]`, and the pairs appear in the association table by themselves."},
   {t:"code",lang:"python",src:"enroll = db.Table(\"enroll\",\n    db.Column(\"student_id\", db.Integer, db.ForeignKey(\"student.id\")),\n    db.Column(\"course_id\", db.Integer, db.ForeignKey(\"course.id\")))\n\nclass Student(db.Model):\n    id = db.Column(db.Integer, primary_key=True)\n    courses = db.relationship(\"Course\", secondary=enroll, backref=\"students\")\n\n# a.courses = [web, dbc]; b.courses = [web]  -> enroll has 3 rows",lines:[[1,"The association table: no model class, just two foreign keys."],[7,"`secondary=enroll` tells SQLAlchemy to go through it; `backref` gives `course.students`."],[9,"Each pair becomes one row: web has students A and B. [assert:Tdb-sql-39]"]]},
   {t:"co",kind:"notice",text:"The order of a relationship list is not guaranteed unless you ask for one (`order_by=` on the relationship or in the query). Compare lists as sets when the order does not matter."}
  ],
  deep:[{t:"p",text:"**One-to-many vs many-to-one** is the same link read from opposite ends. When a question lists \"channel and video\", answer from the first named table: one channel, many videos."}],
  remember:["Key on the many side.","Plain key → one-to-many; unique key → one-to-one.","Association table → many-to-many.","Key = db.Column(type, db.ForeignKey('lowercase_table.col'))."],
  teachBack:{prompt:"How does making a foreign key unique change the relationship?",model:"Each parent id can then appear in at most one child row, so one-to-many becomes one-to-one."},
  quiz:[
   {id:"db-c-q1",concept:"cardinality",type:"MCQ",stem:"A unique foreign key gives:",options:["one-to-one","one-to-many","many-to-many","no relationship"],key:"A",diff:"easy",hints:["At most once."],explain:"One-to-one.",asserts:["Tdb-sql-08"]},
   {id:"db-c-q2",concept:"cardinality",type:"MCQ",stem:"Two tables plus a third with both their ids:",options:["many-to-many","one-to-one","one-to-many","not related"],key:"A",diff:"easy",hints:["Association."],explain:"Many-to-many.",asserts:["Tdb-sql-09"]},
   {id:"db-c-q3",concept:"cardinality",type:"TF",stem:"`student_id = db.Column(db.Integer)` with no ForeignKey links Assignment to Student.",key:"B",diff:"medium",hints:["A name is not a key."],explain:"False.",asserts:["Tdb-sql-11"]}
  ]},
 {id:"relationship",mistakes:[["A foreign-key column accepts the related object.", "The column holds an id; give the object to the relationship attribute.", "Video(channel=ch1) with channel an integer column? (Fails.)"], ["A new object has its id immediately.", "The id is None until the row is written (commit or flush).", "t = T(); print(t.id)? (None.)"]],terms:[["`relationship()`", "adds a Python attribute that holds linked objects"], ["`backref`", "creates the attribute on the other model automatically"], ["`uselist=False`", "the attribute holds one object, not a list"]],title:"relationship(), backref, objects and ids",studying:"what the Python attributes of a relationship hold",why:"two comprehension PYQs (6 marks) with real traps",plain:"Columns hold ids; relationships hold objects.",concepts:["relationship-attrs"],
  diagnostic:{id:"db-diag-r",concept:"relationship-attrs",type:"MCQ",stem:"`videos = db.relationship(\"Video\", backref=\"playlist\")` on Channel. What is `video.playlist`?",options:["the Channel object","the channel id","a list","the name"],key:"A",diff:"medium",hints:["backref = attribute on Video."],explain:"The Channel object."},
  core:[
   {t:"code",lang:"python",src:"class Channel(db.Model):\n    id = db.Column(db.Integer, primary_key=True)\n    videos = db.relationship(\"Video\", backref=\"playlist\")\n\nclass Video(db.Model):\n    id = db.Column(db.Integer, primary_key=True)\n    name = db.Column(db.String)\n    channel = db.Column(db.Integer, db.ForeignKey(\"channel.id\"))\n\nVideo(name=\"x\", channel=1)        # id in the column: works\nVideo(name=\"x\", playlist=ch1)     # object in the relationship: works\nVideo(name=\"x\", channel=ch1)      # fails at commit\nVideo(name=\"x\", playlist=1)       # AttributeError",lines:[[3,"Channel.videos is a list; backref adds Video.playlist."],[8,"`channel` is a plain integer column, whatever its name."],[12,"SQLite cannot store a Channel object in an integer column. [assert:Tdb-sql-15]"],[13,"A relationship needs an object."]]},
   {t:"compare",title:"backref vs back_populates",cols:["","`backref=\"x\"`","`back_populates=\"x\"`"],rows:[["Where written","one side only","both sides, each naming the other"],["Creates the other attribute","yes, automatically","no, you write it"],["Result","same pair of attributes","same pair of attributes"]]},
   {t:"ex",level:"foundation",title:"Which ways create the video?",problem:"ch1 has id 1. Options: channel=ch1, channel=1, playlist=ch1, playlist=1.",asked:"Which work?",idea:"Column ← id, relationship ← object.",steps:["channel=1 ✓.","playlist=ch1 ✓ (fills channel with 1).","The swapped two fail."],answer:"channel=1 and playlist=ch1",mistake:"Choosing channel=ch1 because the column is named after the channel."},
   {"t":"ex","level":"exam","title":"The id that was not there yet","problem":"`a = Author(name=\"Ira\")`; `b = Book(title=\"Tides\", author_id=a.id)`; add both; commit; print `Author.query.filter_by(name=\"Ira\").first().books`.","asked":"What is printed?","idea":"`a.id` is None until the row is flushed or committed.","steps":["When `b` is built, `a.id` is None, so `b.author_id` is None.","The commit gives `a` an id, but `b` still points at no author.","The author's list of books is empty: `[]`.","Committing `a` first, or building `Book(title=\"Tides\", author=a)`, links them."],"answer":"`[]` [assert:Tdb-sql-59]","mistake":"Assuming `a.id` is 1 as soon as `a` is created.","code":"class Author(db.Model):\n    id = db.Column(db.Integer, primary_key=True)\n    name = db.Column(db.String)\n    books = db.relationship(\"Book\", backref=\"author\")\n\nclass Book(db.Model):\n    id = db.Column(db.Integer, primary_key=True)\n    title = db.Column(db.String)\n    author_id = db.Column(db.Integer, db.ForeignKey(\"author.id\"))","lang":"python"},
   {t:"player",title:"When does an object get its id?",frames:[{state:{text:"`t = T(n=\"a\")` → t.id = None"},caption:"Just a Python object."},{state:{text:"`db.session.add(t)` → t.id = None"},caption:"Pending: not written yet."},{state:{text:"`db.session.commit()` → t.id = 1"},caption:"Written: the database assigned the id. [assert:Tdb-sql-32]"}]},
   {t:"p",text:"**Working through the list.** You can link objects from either side. `ch.videos.append(v)` adds the video to the channel's list, and when the channel is added and committed, the video is saved too and its key column is filled. Deleting the parent by default does **not** delete the children: their foreign key is set to NULL."},
   {t:"table",title:"What happens, step by step",head:["Code","Result"],rows:[["`ch.videos.append(v)`, add ch, commit","v.channel = 1, v.playlist is ch"],["delete ch, commit","the video stays, v.channel becomes NULL [assert:Tdb-sql-40]"]]},
   {t:"ex",level:"exam",title:"Delete the channel",problem:"Channel c has one video. `db.session.delete(c)`, then commit (default relationship, no cascade option).",asked:"How many videos remain, and what is their channel column?",idea:"Default behaviour: children are kept and unlinked.",steps:["The channel row is deleted.","SQLAlchemy sets the child's foreign key to NULL before deleting the parent.","One video remains with channel NULL."],answer:"1 video, channel None [assert:Tdb-sql-40]",mistake:"Expecting the video to be deleted too: that needs cascade=\"all, delete-orphan\"."}
  ],
  deep:[{t:"p",text:"**uselist=False** makes the one-side attribute a single object (or None) instead of a list. It does not add uniqueness in the database; that comes from `unique=True` on the key. The default repr in Flask-SQLAlchemy 3 is `<Profile 1>`."}],
  remember:["Column ← id; relationship ← object.","backref creates the other attribute; back_populates needs both sides.","New objects have id None until written.","uselist=False → one object, not a list."],
  teachBack:{prompt:"Why does `Video(name=\"x\", channel=ch1)` fail while `Video(name=\"x\", playlist=ch1)` works?",model:"channel is an integer column, and SQLite cannot store a Channel object; playlist is the relationship, which takes the object and fills the key column with its id."},
  quiz:[
   {id:"db-r-q1",concept:"relationship-attrs",type:"MCQ",stem:"`ch1.videos` returns:",options:["a list of Video objects","one Video","a list of ids","the count"],key:"A",diff:"easy",hints:["One side."],explain:"A list.",asserts:["Tdb-sql-14"]},
   {id:"db-r-q2",concept:"relationship-attrs",type:"TF",stem:"`Video(name=\"x\", playlist=1)` works when ch1 has id 1.",key:"B",diff:"medium",hints:["Relationship wants an object."],explain:"False: AttributeError.",asserts:["Tdb-sql-15"]},
   {id:"db-r-q3",concept:"relationship-attrs",type:"MCQ",stem:"With `uselist=False`, `user.profile` for a user with no profile is:",options:["None","[]","an error","0"],key:"A",diff:"medium",hints:["Scalar."],explain:"None.",asserts:["Tdb-sql-17"]}
  ]},
 {id:"session",mistakes:[["first() changes every matching row.", "first() returns one object; only that row changes.", "Three Karthiks, first() renamed: how many change? (One.)"], ["add without commit saves the row.", "Only commit writes it; an uncommitted add is lost.", "add then exit the shell: saved? (No.)"]],terms:[["session", "the place your changes are held until they are saved"], ["add", "put a new object in the session"], ["commit", "save everything in the session to the database"], ["`first()` / `all()`", "one object (or None) / a list"]],title:"The session: add, commit, update",studying:"what changes in the database and when",why:"five PYQs (19.5 marks)",plain:"Nothing is saved until you add it and commit.",concepts:["session-crud"],
  diagnostic:{id:"db-diag-x",concept:"session-crud",type:"MCQ",stem:"`filter_by(first_name=\"Yash\").first()` with two Yashes returns:",options:["one object","a list of two","both updated","an error"],key:"A",diff:"easy",hints:["first."],explain:"One object."},
  core:[
   {t:"code",lang:"python",src:"s = Student(roll_number=\"M01\", first_name=\"Yash\", last_name=\"Raj\")\ndb.session.add(s)            # pending\ndb.session.commit()          # written, s.s_id = 1\n\nu = Student.query.filter_by(first_name=\"Yash\").first()\nu.first_name = \"Ansh\"        # change the loaded object\ndb.session.commit()          # UPDATE ... WHERE s_id = 1",lines:[[1,"Keyword arguments only."],[5,"first(): one object, the first match (here the lowest id), or None."],[7,"Only this one row changes. [assert:Tdb-sql-19]"]]},
   {t:"table",title:"Session calls",head:["Call","Does"],rows:[["`db.session.add(obj)` / `add_all([...])`","marks objects to insert"],["`db.session.commit()`","writes everything pending and ends the transaction"],["`db.session.rollback()`","throws away uncommitted changes [assert:Tdb-sql-32]"],["`db.session.delete(obj)`","marks a row for deletion (commit to apply)"],["`Model.query.all()` / `.first()`","list of all matches / one object or None"]]},
   {t:"ex",level:"foundation",title:"Insert in the right order",problem:"Four shell sequences for inserting MaxScores(course_id='cs2002', high_score=86, term_year='Jan-2023').",asked:"Which saves the row?",idea:"Keywords → add → commit.",steps:["Positional arguments → TypeError.","`db.commit()` does not exist; it is db.session.commit().","commit then add: the add is never committed."],answer:"create with keywords, `db.session.add(s1)`, `db.session.commit()` [assert:Tdb-sql-22]",mistake:"Accepting commit-before-add because the same lines appear."},
   {"t":"ex","level":"exam","title":"Rename the first match","problem":"`members` has the name Divya at ids 3, 4 and 8. The code does `m = Member.query.filter_by(name=\"Divya\").first()`, sets `m.name = \"Dia\"`, commits, then prints every row.","asked":"Which rows change?","idea":"`first()` returns one object (or None), never all matches.","steps":["`first()` gives one matching row; without `order_by`, SQLite here returns id 3.","Only that object is changed and saved.","Ids 4 and 8 still read Divya."],"answer":"Only id 3 [assert:Tdb-sql-58]","mistake":"Renaming all three."},
   {t:"handTrace",title:"Trace the update",prompt:"Rows (s_id, first, last): 1 John Doe, 2 John Luther, 3 Harry Doe. Run: u = first John; u.first_name = \"Harry\"; u.last_name = \"Luther\"; commit. Fill the table after.",cols:["s_id","first_name","last_name"],given:[["1","?","?"],["2","?","Luther"],["3","Harry","Doe"]],blanks:[[0,1],[0,2],[1,1]],key:["Harry","Luther","John"]},
   {t:"co",kind:"warn",text:"Check that the print line runs before tracing data: `for emp1 in emp: print(first_name)` raises NameError, because the loop variable is emp1. [assert:Tdb-sql-18]"},
   {t:"p",text:"**When a commit fails.** If `commit()` breaks a rule (say, a duplicate unique value), it raises IntegrityError and the session is left in a failed state: the next query raises PendingRollbackError. Call `db.session.rollback()`, and the session works again. `db.session.get(Model, id)` fetches one row by primary key, or None."},
   {t:"player",title:"A failed commit, then recovery",frames:[{state:{text:"add U(e=\"a\") again, commit → IntegrityError"},caption:"The unique rule is broken."},{state:{text:"U.query.count() → PendingRollbackError"},caption:"The session refuses to go on."},{state:{text:"db.session.rollback(); U.query.count() → 1"},caption:"Rolled back: the duplicate is gone, the first row stays. [assert:Tdb-sql-41]"}]},
   {t:"ex",level:"exam",title:"Fetch by key",problem:"Table U has one row with id 1, e = \"a\".",asked:"`db.session.get(U, 1).e` and `db.session.get(U, 9)`.",idea:"get looks up by primary key and returns None when there is no such row.",steps:["id 1 exists: its e is \"a\".","id 9 does not: None."],answer:"\"a\" and None [assert:Tdb-sql-41]",mistake:"Expecting an error for a missing id: get returns None."},
   {t:"p",text:"**A transaction is all or nothing.** Everything changed since the last commit is saved together. If one change breaks a rule, the commit fails and `rollback()` undoes **all** of them. That is why a money transfer (take from one account, add to another) is safe in one commit: it can never half-happen."},
   {t:"ex",level:"exam",title:"A transfer that breaks halfway",problem:"Account 1 has 100, account 2 has 50; bal is NOT NULL. In one session: a.bal -= 30, then b.bal = None, then commit; on error, rollback.",asked:"Balances afterwards.",idea:"The NOT NULL rule fails the whole commit.",steps:["The commit raises IntegrityError (bal cannot be NULL).","rollback() undoes both changes, including the valid -30.","Balances are still 100 and 50."],answer:"100 and 50 [assert:Tdb-sql-45]",mistake:"Expecting 70 and 50: the valid change is undone too."}
  ],
  deep:[{t:"p",text:"**Autoflush.** Before running a query, the session writes pending changes (without committing) so the query sees them. That is why an add followed by a query can look saved; without a commit it is still lost when the shell exits."}],
  remember:["Model(k=v) → add → commit.","first() = one object or None; all() = list.","Change attributes, then commit, to update.","rollback drops uncommitted changes."],
  teachBack:{prompt:"Why does only one Yash change in the update question?",model:"`.first()` returns a single object, the first match; only that object's attributes are changed and committed."},
  quiz:[
   {id:"db-x-q1",concept:"session-crud",type:"MCQ",stem:"Which actually saves a new row?",options:["add then commit","commit then add","only add","only commit"],key:"A",diff:"easy",hints:["Order."],explain:"add then commit.",asserts:["Tdb-sql-22"]},
   {id:"db-x-q2",concept:"session-crud",type:"TF",stem:"`db.session.delete(obj)` removes the row immediately, without a commit.",key:"B",diff:"medium",hints:["Like add."],explain:"False: commit applies it.",asserts:["Tdb-sql-32"]},
   {id:"db-x-q3",concept:"session-crud",type:"MCQ",stem:"`print(student.First_name, student.Last_name)` when Last_name is NULL prints:",options:["`Surya None`","`Surya`","`Surya NULL`","an error"],key:"A",diff:"medium",hints:["NULL → None."],explain:"`Surya None`.",asserts:["Tdb-sql-24"]}
  ]},
 {id:"queries",mistakes:[["filter(A and B) means SQL AND.", "Python's and returns one condition; use &, and_ or two filters.", "filter(A and B) keeps how many conditions? (One.)"], ["filter_by accepts comparisons.", "filter_by takes keyword equality only; use filter for >, <, like.", "filter_by(amount > 5)? (Error.)"]],terms:[["query", "a request for rows, built in Python"], ["`filter_by`", "conditions written as name=value"], ["`filter`", "conditions written as expressions, like Model.col > 5"], ["`scalar()`", "runs a query and returns one value"]],title:"Queries: filter, filter_by, aggregates and dates",studying:"writing conditions that really become SQL",why:"eight PYQs (26 marks)",plain:"filter_by for name=value; filter for expressions, joined with & or and_.",concepts:["query-filter","aggregates-dates"],
  diagnostic:{id:"db-diag-y",concept:"query-filter",type:"MCQ",stem:"Which keeps both conditions?",options:["`.filter(A).filter(B)`","`.filter(A and B)`","`.filter_by(A, B)`","`.filter(A or B)`"],key:"A",diff:"medium",hints:["Chaining."],explain:"Chained filters are ANDed."},
  core:[
   {t:"compare",title:"filter_by vs filter",cols:["","`filter_by`","`filter`"],rows:[["Takes","keywords: `status=\"PAID\"`","expressions: `Order.amount > 500`"],["Operators","equality only","==, !=, <, >, like, in_, …"],["Several conditions","`filter_by(a=1, b=2)` → AND","`&`, `and_()`, `|`, `or_()`, or chain"],["Wrong use","`filter_by(Order.amount > 500)` → TypeError","`filter(status=\"PAID\")` → TypeError"]]},
   {t:"code",lang:"python",src:"cond = (Order.status == \"PAID\") and (Order.amount > 500)\nprint(cond)      # orders.status = :status_1   (amount is gone)\n\nOrder.query.filter(Order.status == \"PAID\").filter(Order.amount > 500)   # AND\nOrder.query.filter((Order.status == \"PAID\") & (Order.amount > 500))     # AND\nOrder.query.filter(and_(Order.status == \"PAID\", Order.amount > 500))    # AND",lines:[[1,"Python `and` returns one of its operands; no SQL AND is built."],[2,"Only the status condition survives, so the query returns rows 1, 3, 5. [assert:Tdb-sql-34]"],[4,"Rows 3 and 5. [assert:Tdb-sql-27]"],[5,"Brackets are needed: & binds tighter than ==."]]},
   {"t":"ex","level":"foundation","title":"Cheapest order","problem":"`Order.amount` holds 250, 90 and 410.","asked":"Which statement prints 90?","idea":"Build the aggregate query, then run it with `scalar()`.","steps":["`db.session.query(func.min(Order.amount))` only builds the SELECT.","`.scalar()` runs it and returns the single value.","Printing the query without `scalar()` shows SQL text."],"answer":"`print(db.session.query(func.min(Order.amount)).scalar())` [assert:Tdb-sql-60]","mistake":"`db.session.query.min(...)`: `query` is a function and has no `min`."},
   {t:"ex",level:"exam",title:"Repairs over 7 days",problem:"GlassRepair with Date columns broken_at and fixed_at. Option B filters in SQL with `(fixed_at - broken_at) > 7`.",asked:"Does option B work in SQLite?",idea:"SQLite subtracts date text as numbers.",steps:["Dates are stored as '2024-01-20'.","Text to number stops at the first dash: 2024 - 2024 = 0.","0 > 7 is false for every row, so B returns []."],answer:"No; load rows and use `(r.fixed_at - r.broken_at).days` in Python [assert:Tdb-sql-30]",mistake:"Trusting SQL date subtraction because it raises no error."},
   {t:"yourMove",id:"db-move-and",title:"A query that lies quietly",state:{code:"db.session.query(Order).filter(Order.status == \"PAID\" and Order.amount > 500)","lang":"python",vars:{"rows":"1 PAID 500, 2 PENDING 1200, 3 PAID 800, 4 CANCELLED 400, 5 PAID 1200"}},prompt:"Which ids come back?",choices:["3, 5","1, 3, 5","an error","2, 3, 5"],key:"B",why:["That needs a real SQL AND.","Yes: `and` keeps only the status condition, so every PAID row comes back.","No error is raised; that is the danger.","That is amount > 500 alone."]},
   {t:"co",kind:"tip",text:"`Model.query` is a ready Query object: chain on it (`Model.query.filter(...)`), never call it. `db.session.query(...)` is the function you call with columns. [assert:Tdb-sql-29]"},
   {t:"p",text:"**The query toolkit.** Most questions combine a few pieces: `order_by(col.desc())` to sort, `limit(n)` to keep the first n, `in_([...])` for \"one of these\", `like(\"s%\")` for patterns, and `func.count`, `func.sum`, `func.avg` with `group_by` for totals."},
   {t:"table",title:"On five products (A: Biscuits 100, Chocolate 200; B: Shoes 500, Shirts 700; C: Pen 50)",head:["Query","Result"],rows:[["`P.query.order_by(P.cost.desc()).limit(2)`","Shirts, Shoes"],["`P.query.filter(P.m.in_([\"A\", \"C\"])).count()`","3"],["`db.session.query(P.m, func.count(P.id)).group_by(P.m)`","(A, 2), (B, 2), (C, 1)"],["`P.query.filter(P.name.like(\"s%\")).count()`","2 (Shoes, Shirts; LIKE ignores case)"],["`query(func.sum(P.cost)).scalar()`, `func.avg`","1550, 310.0"],["`filter(P.cost > 150).order_by(P.name).first()`","Chocolate [assert:Tdb-sql-42]"]]},
   {t:"ex",level:"exam",title:"Count per maker",problem:"Same five products.",asked:"Write the query that gives each maker with its number of products, and its result.",idea:"Group by the maker and count inside each group.",steps:["`db.session.query(P.m, func.count(P.id)).group_by(P.m).order_by(P.m).all()`","A has 2, B has 2, C has 1."],answer:"[(\"A\", 2), (\"B\", 2), (\"C\", 1)] [assert:Tdb-sql-42]",mistake:"Using P.query.count(), which counts all rows at once (5)."},
   {t:"p",text:"**Joining in SQLAlchemy.** `Enrollment.query.join(Course)` follows the foreign key, so you can filter on the other table's columns: which students are in the Web course? SQLAlchemy writes the JOIN ... ON for you from the ForeignKey."},
   {t:"code",lang:"python",src:"web_students = (Enrollment.query\n    .join(Course)\n    .filter(Course.title == \"Web\")\n    .order_by(Enrollment.name)\n    .all())\n# ['Asha', 'Ravi']",lines:[[2,"Join along enrollment.course_id → course.id."],[3,"Filter on a column of the joined table. [assert:Tdb-sql-44]"]]}
  ],
  deep:[{t:"p",text:"**LIKE patterns.** `'p%'` starts with p, `'%p'` ends with p, `'%p%'` contains p, `_` is one character. In SQLite LIKE ignores ASCII case."}],
  remember:["filter_by: keywords, equality, AND.","filter: expressions with &, and_(), |, or chained.","Never Python `and`/`or` on conditions.","Aggregates: query(func.max(col)).scalar().","Dates: subtract in Python, not in SQLite SQL."],
  teachBack:{prompt:"Why is `filter(A and B)` worse than an error?",model:"Python's `and` returns one of its two conditions, so the query runs with only one condition and returns plausible but wrong rows, with nothing to warn you."},
  quiz:[
   {id:"db-y-q1",concept:"query-filter",type:"MCQ",stem:"`Salesman.query.filter_by(sales_amount >= 5000)` gives:",options:["an error","rows ≥ 5000","all rows","no rows"],key:"A",diff:"medium",hints:["Keywords only."],explain:"An error (NameError here; TypeError with the column).",asserts:["Tdb-sql-28"]},
   {id:"db-y-q2",concept:"aggregates-dates",type:"MCQ",stem:"`print(db.session.query(func.max(T.x)))` prints:",options:["the SQL text","the maximum","None","an error"],key:"A",diff:"medium",hints:["Not run."],explain:"The SQL text.",asserts:["Tdb-sql-25"]},
   {id:"db-y-q3",concept:"aggregates-dates",type:"TF",stem:"`GlassRepair.query(GlassRepair.id).all()` returns the ids.",key:"B",diff:"medium",hints:["Callable?"],explain:"False: Query object is not callable.",asserts:["Tdb-sql-29"]}
  ]}
 ],
 practice:[
  {id:"db-v7",concept:"sql-aggregate",type:"MCQ",stem:"Variation (not yet asked): which join keeps a course with no enrollments?",options:["LEFT JOIN from course","INNER JOIN","neither","both"],key:"A",diff:"medium",hints:["Keep every left row."],explain:"LEFT JOIN.",asserts:["Tdb-sql-43"]},
  {id:"db-v8",concept:"session-crud",type:"MCQ",stem:"Variation: one of two changes in a commit breaks a NOT NULL rule. After rollback:",options:["neither change is saved","the valid change is saved","both are saved","the session is closed"],key:"A",diff:"medium",hints:["All or nothing."],explain:"Neither.",asserts:["Tdb-sql-45"]},
  {id:"db-v1",concept:"graph-index",type:"MCQ",stem:"Variation (not yet asked): EXPLAIN QUERY PLAN says SCAN u for a lookup by email. What would make it SEARCH?",options:["an index on email","a primary key on id","ORDER BY email","LIMIT 1"],key:"A",diff:"medium",hints:["Lookup structure."],explain:"CREATE INDEX on email.",asserts:["Tdb-sql-35"]},
  {id:"db-v2",concept:"sql-aggregate",type:"MCQ",stem:"Variation: `WHERE m='A' OR m='B' AND q>4` is read as:",options:["m='A' OR (m='B' AND q>4)","(m='A' OR m='B') AND q>4","an error","m='A' AND q>4"],key:"A",diff:"medium",hints:["AND first."],explain:"AND binds tighter.",asserts:["Tdb-sql-36"]},
  {id:"db-v3",concept:"sqlite-quirks",type:"MCQ",stem:"Variation: in SQLite, `SELECT COUNT(*) FROM n WHERE x = NULL` on values 1, NULL, 3 gives:",options:["0","1","3","an error"],key:"A",diff:"hard",hints:["NULL = NULL is unknown."],explain:"0; use IS NULL.",asserts:["Tdb-sql-37"]},
  {id:"db-v4",concept:"models-columns",type:"TF",stem:"Variation: on SQLite, `db.String(5)` rejects a 20-character value.",key:"B",diff:"medium",hints:["SQLite and lengths."],explain:"False: SQLite stores it.",asserts:["Tdb-sql-38"]},
  {id:"db-v5",concept:"relationship-attrs",type:"MCQ",stem:"Variation: deleting a channel (no cascade option) leaves its videos with channel =",options:["NULL","the old id","the videos are deleted","an error"],key:"A",diff:"hard",hints:["Default behaviour."],explain:"NULL.",asserts:["Tdb-sql-40"]},
  {id:"db-v6",concept:"session-crud",type:"MCQ",stem:"Variation: after a commit raises IntegrityError, the next query raises PendingRollbackError. What fixes it?",options:["db.session.rollback()","db.session.commit() again","db.create_all()","restarting the browser"],key:"A",diff:"medium",hints:["Undo the failed transaction."],explain:"rollback().",asserts:["Tdb-sql-41"]},
  {id:"db-p6",concept:"db-families",type:"MCQ",stem:"Blog posts where each post has a different set of optional fields, stored as JSON:",options:["Document store","Graph database","Key-value store","None of these"],key:"A",diff:"easy",hints:["Flexible records."],explain:"A document store."},
  {id:"db-p7",concept:"graph-index",type:"MCQ",stem:"A query searches `users` by email thousands of times a second. What helps most?",options:["An index on email","Encrypting email","Replicating the table","Making email nullable"],key:"A",diff:"easy",hints:["Faster lookups."],explain:"An index on email."},
  {"type":"MCQ","stem":"SQLite, table `pets`: dogs Bruno, Tommy, Simba; fish `Big Ben`; cat `Milo`. `SELECT COUNT(*), name, kind FROM pets GROUP BY kind HAVING COUNT(*) = 1` lists which names?","options":["Milo, Big Ben","milo, big ben","Bruno","an error"],"key":"A","diff":"medium","hints":["Which kinds have one row?"],"explain":"cat and fish have one row each; names come out as stored.","asserts":["Tdb-sql-53"],"concept":"sqlite-quirks","id":"db-p8"},
  {id:"db-p9",concept:"sqlite-quirks",type:"TF",stem:"In SQLite, a Date column compared with `> 7` after subtracting another Date column measures days.",key:"B",diff:"hard",hints:["Dates are text."],explain:"False: it subtracts the years.",asserts:["Tdb-sql-30"]},
  {id:"db-p10",concept:"models-columns",type:"MCQ",stem:"Which column definition makes a value required?",options:["`db.Column(db.String, nullable=False)`","`db.Column(db.String, unique=True)`","`db.Column(db.String)`","`db.Column(db.String, nullable=True)`"],key:"A",diff:"easy",hints:["NOT NULL."],explain:"nullable=False."},
  {id:"db-p1",concept:"cardinality",type:"MCQ",stem:"Order has `customer_id` foreign key to customer.id (not unique). One customer has:",options:["many orders","one order","no orders","one customer per order and vice versa"],key:"A",diff:"easy",hints:["Plain key."],explain:"Many orders.",asserts:["Tdb-sql-12"]},
  {id:"db-p2",concept:"query-filter",type:"MSQ",stem:"Which return orders with status PAID and amount > 500?",options:["`.filter(Order.status == \"PAID\").filter(Order.amount > 500)`","`.filter(and_(Order.status == \"PAID\", Order.amount > 500))`","`.filter(Order.status == \"PAID\" and Order.amount > 500)`","`.filter((Order.status == \"PAID\") & (Order.amount > 500))`"],key:["A","B","D"],diff:"medium",hints:["Only Python `and` fails."],explain:"Chained `filter`, `and_` and `&` all build a SQL AND; Python `and` keeps only one condition.",asserts:["Tdb-sql-27","Tdb-sql-28"]},
  {id:"db-p3",concept:"session-crud",type:"MCQ",stem:"After `db.session.add(t)` and before commit, `t.id` is:",options:["None","1","0","random"],key:"A",diff:"medium",hints:["Not written."],explain:"None.",asserts:["Tdb-sql-32"]},
  {"type":"MCQ","stem":"Same `pets` table. `SELECT kind, COUNT(*) FROM pets GROUP BY kind HAVING COUNT(*) >= 2` returns:","options":["dog 3","cat 1, fish 1","dog 3, cat 1, fish 1","nothing"],"key":"A","diff":"medium","hints":["HAVING filters groups."],"explain":"Only dog has at least two rows.","asserts":["Tdb-sql-53"],"concept":"sql-aggregate","id":"db-p4"},
  {id:"db-p5",concept:"relationship-attrs",type:"MCQ",stem:"With `backref=\"owner\"` on `Person.pets = db.relationship(\"Pet\", ...)`, `pet.owner` is:",options:["the Person object","the person's id","a list of people","a string"],key:"A",diff:"easy",hints:["backref on Pet."],explain:"The Person object."}
 ],
 test:[
  {id:"db-t1",concept:"db-families",type:"MCQ",stem:"Very fast lookup of a cached value by key:",options:["key-value store","graph database","RDBMS with joins","document store"],key:"A",diff:"easy",hints:["One key."],explain:"Key-value store."},
  {id:"db-t2",concept:"sql-aggregate",type:"MCQ",stem:"Order of evaluation:",options:["WHERE, GROUP BY, HAVING, ORDER BY","GROUP BY, WHERE, ORDER BY, HAVING","HAVING, WHERE, GROUP BY, ORDER BY","ORDER BY, WHERE, GROUP BY, HAVING"],key:"A",diff:"easy",hints:["Rows before groups."],explain:"WHERE, GROUP BY, HAVING, ORDER BY.",asserts:["Tdb-sql-01"]},
  {id:"db-t3",concept:"models-columns",type:"MCQ",stem:"`basic_salary = db.Column(db.Float)` is:",options:["optional (nullable)","mandatory","the primary key","unique"],key:"A",diff:"easy",hints:["Default."],explain:"nullable defaults to True.",asserts:["Tdb-sql-13"]},
  {id:"db-t4",concept:"cardinality",type:"MCQ",stem:"`user_id` unique foreign key + `uselist=False`:",options:["one-to-one","one-to-many","many-to-many","not related"],key:"A",diff:"medium",hints:["Unique."],explain:"One-to-one.",asserts:["Tdb-sql-16"]},
  {id:"db-t5",concept:"relationship-attrs",type:"MCQ",stem:"`Video(name=\"x\", channel=ch1)` where channel is an integer column:",options:["fails when committed","works","sets channel to 1","creates a new channel"],key:"A",diff:"medium",hints:["Object in an integer column."],explain:"ProgrammingError at commit.",asserts:["Tdb-sql-15"]},
  {"type":"MCQ","stem":"Three rows are named Divya. `filter_by(name=\"Divya\").first().name = \"Dia\"`, then commit. How many rows still say Divya?","options":["2","0","3","1"],"key":"A","diff":"medium","hints":["What does first() return?"],"explain":"`first()` is one object, so one row changes and two remain.","asserts":["Tdb-sql-58"],"concept":"session-crud","id":"db-t6"},
  {id:"db-t7",concept:"query-filter",type:"MCQ",stem:"`User.query.filter(User.mail_id.like('p%')).count()` for abc@, pxyz@, lmn@, opqrst@:",options:["1","2","0","4"],key:"A",diff:"easy",hints:["Starts with p."],explain:"1.",asserts:["Tdb-sql-26"]},
  {id:"db-t8",concept:"aggregates-dates",type:"MCQ",stem:"Which prints the number of days between two Date columns in SQLite correctly?",options:["`(r.fixed_at - r.broken_at).days` in Python","`db.session.query(T.fixed_at - T.broken_at)` in SQL","`T.query(T.fixed_at - T.broken_at)`","`timedelta(days=r.fixed_at - r.broken_at)`"],key:"A",diff:"hard",hints:["Python dates."],explain:"Python date subtraction gives a timedelta with .days.",asserts:["Tdb-sql-29","Tdb-sql-30"]}
 ],
 remember:{
  facts:["RDBMS for linked, structured data with transactions; key-value for one-key lookups; graph for paths; an index speeds reads.","SQL order: WHERE → GROUP BY → HAVING → SELECT → ORDER BY; aggregates go in HAVING, not WHERE.","SQLite allows bare columns in GROUP BY, keeps text case, ignores ASCII case in LIKE, stores dates as text.","Model: db.Column attributes, one primary key, nullable defaults to True, keyword-only constructor.","Plain foreign key → one-to-many; unique → one-to-one; association table → many-to-many.","Column ← id, relationship ← object; ids are None until committed.","add → commit; first() changes one row; filter_by = keywords; filter = expressions with & / and_; aggregates need .scalar()."],
  traps:[{text:"Using Python `and` inside filter().",cause:"expecting it to mean SQL AND"},{text:"Renaming every matching row after `.first()`.",cause:"treating first() like all()"},{text:"Calling `Model.query(...)`.",cause:"confusing it with db.session.query(...)"},{text:"Putting an object in an integer foreign-key column.",cause:"reading the column's name as a relationship"},{text:"Copying `u1.id` before committing.",cause:"forgetting ids are assigned on write"},{text:"Ignoring `unique=True` on a foreign key.",cause:"reading the key alone"},{text:"Subtracting Date columns in SQLite SQL.",cause:"assuming SQLite has a date type"}],
  formulas:[],
  examMoves:[["Which relationship","key → side → unique? → third table?","45–60 s","unique foreign key"],["Output after an update","runs? → first() row → change → print all","90 s","first() vs all()"],["Which query","filter_by keywords; filter with & / and_","60–90 s","Python and"],["SQL output","WHERE → GROUP BY → HAVING → ORDER BY","60–90 s","HAVING"]],
  hooks:["The key lives with the many.","Columns hold ids; relationships hold objects.","Python and is not SQL AND."],
  cues:[["unique foreign key","one-to-one"],["third table with two keys","many-to-many"],["`.first()` then change","one row changes"],["`filter(A and B)`","only one condition survives"],["`func.max(...)` without `.scalar()`","prints SQL"],["`'p%'`","starts with p"]],
  selector:[["model questions","find the key, its side, its uniqueness"],["output questions","check the code runs, then trace one row at a time"],["query questions","filter vs filter_by, & vs and"]]},
 methodCards:[{qType:"Which relationship",recipe:"Find the foreign key → which side → unique? → third table?"},{qType:"Which model is correct",recipe:"Table name → primary key → nullable → key is a Column pointing at a lower-case table → relationship on the one side."},{qType:"What prints after an update",recipe:"Does it run? → which single row does first() return → change it → print all rows in id order."},{qType:"Which query is correct",recipe:"filter_by keywords only → filter expressions joined by & / and_ / chaining → never Python and → aggregates .scalar()."},{qType:"SQL output",recipe:"WHERE rows → groups → HAVING → SELECT → ORDER BY; read stored text exactly."}],
 flash:[
  {front:"Plain foreign key",back:"One-to-many (key on the many side).",kind:"idea"},
  {front:"Unique foreign key",back:"One-to-one.",kind:"idea"},
  {front:"Association table",back:"Many-to-many.",kind:"idea"},
  {front:"nullable default",back:"True (except the primary key).",kind:"trap"},
  {front:"`.first()`",back:"One object, or None.",kind:"idea"},
  {front:"`filter(A and B)`",back:"Only one condition survives; use & or and_.",kind:"trap"},
  {front:"`func.max(...)` value",back:"`.scalar()`.",kind:"idea"},
  {front:"`Model.query(...)`",back:"TypeError: Query object is not callable.",kind:"trap"},
  {front:"WHERE vs HAVING",back:"WHERE filters rows; HAVING filters groups.",kind:"idea"},
  {front:"Date subtraction in SQLite SQL",back:"Subtracts the years only; do it in Python.",kind:"trap"},
  {front:"New object's id",back:"None until written.",kind:"trap"}
 ],
 checklist:["I can choose a database family from the requirements.","I can trace WHERE, GROUP BY, HAVING and ORDER BY by hand.","I can read a model and name the relationship.","I can tell column values from relationship objects.","I can trace add, commit and first() updates.","I can spot wrong queries: Python and, filter_by with expressions, missing scalar(), calling Model.query."],
 cheat:{methods:["Key on many side; unique → 1-1; third table → many-many.","Model(k=v) → add → commit.","filter_by keywords; filter + & / and_.","query(func.max(c)).scalar()."],traps:["Python `and` in filter.","first() changes one row.","Object in an integer column.","SQLite date subtraction."]}
});

/* Lesson additions: a picture first, then a method, a tricky example and a quick check. */
(function(add){var secs=APP.topics["db-sql"].sections;Object.keys(add).forEach(function(id){
 var core=secs.filter(function(s){return s.id===id})[0].core,first=add[id][0],rest=add[id][1];
 var at=core.findIndex(function(b){return /^(player|yourMove|handTrace)$/.test(b.t)});if(at<0)at=core.length;
 core.splice.apply(core,[at,0].concat(rest));if(first)core.unshift(first)})})({
 "cardinality": [
  {
   "t": "co",
   "kind": "analogy",
   "title": "Who carries the card",
   "text": "In a one-to-many link each child carries a card naming its one parent. In many-to-many neither side can carry all the cards, so a separate list records the pairs."
  },
  [
   {
    "t": "flow",
    "caption": "Finding the relationship",
    "W": 360,
    "H": 254,
    "alt": "Finding the relationship: find the foreign keys, then two keys in a link table: many-to-many, then unique key: one-to-one, then otherwise: one-to-many",
    "nodes": [
     {
      "id": "n0",
      "text": "find the foreign keys",
      "x": 180,
      "y": 28,
      "w": 320,
      "h": 42,
      "kind": "start"
     },
     {
      "id": "n1",
      "text": "two keys in a link table: many-to-many",
      "x": 180,
      "y": 94,
      "w": 320,
      "h": 42,
      "kind": "step"
     },
     {
      "id": "n2",
      "text": "unique key: one-to-one",
      "x": 180,
      "y": 160,
      "w": 320,
      "h": 42,
      "kind": "step"
     },
     {
      "id": "n3",
      "text": "otherwise: one-to-many",
      "x": 180,
      "y": 226,
      "w": 320,
      "h": 42,
      "kind": "end"
     }
    ],
    "edges": [
     [
      "n0",
      "n1"
     ],
     [
      "n1",
      "n2"
     ],
     [
      "n2",
      "n3"
     ]
    ]
   },
   {
    "t": "table",
    "title": "How to answer",
    "head": [
     "Step",
     "Do this"
    ],
    "rows": [
     [
      "1",
      "Find every foreign key and the table that holds it."
     ],
     [
      "2",
      "The table holding the key is the many side."
     ],
     [
      "3",
      "A unique key makes it one-to-one."
     ],
     [
      "4",
      "Two keys in a linking table make many-to-many."
     ]
    ]
   },
   {
    "t": "ex",
    "level": "tricky",
    "title": "A link with its own data",
    "problem": "Students take many courses, and each enrolment has a grade. Where does the grade go?",
    "asked": "A table.",
    "idea": "The grade belongs to the pair.",
    "steps": [
     "One student has different grades in different courses, so it cannot sit in `student`.",
     "One course has many grades, so it cannot sit in `course`.",
     "It describes one student with one course.",
     "Put it in the linking table, written as its own model."
    ],
    "answer": "In the linking (enrolment) table.",
    "mistake": "Adding a grade column to `student`."
   },
   {
    "t": "co",
    "kind": "tip",
    "title": "Check your answer in ten seconds",
    "text": "Ask of each side: can it have many of the other? Two yes answers mean a linking table."
   }
  ]
 ],
 "relationship": [
  {
   "t": "co",
   "kind": "analogy",
   "title": "Two ways to introduce people",
   "text": "You may hand over the parent's id number, or hand over the parent object and let the library look up the number. The key column takes a number; the relationship takes an object."
  },
  [
   {
    "t": "flow",
    "caption": "Life of a new object",
    "W": 360,
    "H": 254,
    "alt": "Life of a new object: created: id is None, then added to the session, then flushed: id assigned, then committed: saved",
    "nodes": [
     {
      "id": "n0",
      "text": "created: id is None",
      "x": 180,
      "y": 28,
      "w": 320,
      "h": 42,
      "kind": "start"
     },
     {
      "id": "n1",
      "text": "added to the session",
      "x": 180,
      "y": 94,
      "w": 320,
      "h": 42,
      "kind": "step"
     },
     {
      "id": "n2",
      "text": "flushed: id assigned",
      "x": 180,
      "y": 160,
      "w": 320,
      "h": 42,
      "kind": "step"
     },
     {
      "id": "n3",
      "text": "committed: saved",
      "x": 180,
      "y": 226,
      "w": 320,
      "h": 42,
      "kind": "end"
     }
    ],
    "edges": [
     [
      "n0",
      "n1"
     ],
     [
      "n1",
      "n2"
     ],
     [
      "n2",
      "n3"
     ]
    ]
   },
   {
    "t": "table",
    "title": "How to answer",
    "head": [
     "Step",
     "Do this"
    ],
    "rows": [
     [
      "1",
      "Mark each attribute as a column or a relationship."
     ],
     [
      "2",
      "Give columns plain values such as an id."
     ],
     [
      "3",
      "Give relationships whole objects."
     ],
     [
      "4",
      "Remember that a new object gets its id only when saved."
     ]
    ]
   },
   {
    "t": "ex",
    "level": "tricky",
    "title": "An id that is not there yet",
    "problem": "`u = User()` and then `p = Profile(user_id=u.id)`, before any flush or commit. What is stored in `user_id`?",
    "asked": "A value.",
    "idea": "The database assigns the id when the row is written.",
    "steps": [
     "`u` has not been written to the database.",
     "So `u.id` is `None` at that moment.",
     "`user_id` receives `None`.",
     "Setting the relationship, as in `Profile(user=u)` where one is defined, avoids this."
    ],
    "answer": "`NULL`, if the column allows it.",
    "mistake": "Assuming the id exists as soon as the object is created."
   },
   {
    "t": "co",
    "kind": "tip",
    "title": "Check your answer in ten seconds",
    "text": "If code copies `.id` before a commit or flush, suspect `None`."
   }
  ]
 ]
});

/* Rebuilt lessons: every database lesson, each as one step-by-step explanation.
   A number stands for an existing block of that lesson, so nothing already written is lost. */
(function(L){APP.topics["db-sql"].sections.forEach(function(s){var plan=L[s.id];if(!plan)return;var old=s.core;
 if(old.length!==plan[1])throw new Error("lesson "+s.id+" changed: "+old.length+" blocks");
 s.core=plan[0].map(function(x){return typeof x==="number"?old[x]:x})})})({
 "tables": [
  [
   {
    "t": "p",
    "text": "**The question this lesson answers.** Why store a number such as 10 in a student's row instead of the course's name, and how do you get the name back?"
   },
   0,
   1,
   2,
   3,
   {
    "t": "p",
    "text": "**Follow a key from one table to the other.** The `course` table holds (10, Web) and (20, DB). Zoya has no course yet."
   },
   {
    "t": "player",
    "title": "Following a foreign key",
    "frames": [
     {
      "state": {
       "code": "SELECT name, course_id FROM enrollment",
       "lang": "sql",
       "table": {
        "head": [
         "name",
         "course_id"
        ],
        "rows": [
         [
          "Asha",
          "10"
         ],
         [
          "Ravi",
          "10"
         ],
         [
          "Meera",
          "20"
         ],
         [
          "Zoya",
          "NULL"
         ]
        ]
       }
      },
      "caption": "The enrolment rows store only the course **number**."
     },
     {
      "state": {
       "code": "SELECT e.name, c.title\nFROM enrollment e JOIN course c ON e.course_id = c.id",
       "lang": "sql",
       "hl": [
        2
       ],
       "table": {
        "head": [
         "name",
         "title"
        ],
        "rows": [
         [
          "Asha",
          "Web"
         ],
         [
          "Ravi",
          "Web"
         ],
         [
          "Meera",
          "DB"
         ]
        ]
       }
      },
      "caption": "A join matches each number to the course row. Zoya has no match, so her row is gone."
     },
     {
      "state": {
       "code": "SELECT e.name, c.title\nFROM enrollment e LEFT JOIN course c ON e.course_id = c.id",
       "lang": "sql",
       "hl": [
        2
       ],
       "table": {
        "head": [
         "name",
         "title"
        ],
        "rows": [
         [
          "Asha",
          "Web"
         ],
         [
          "Ravi",
          "Web"
         ],
         [
          "Meera",
          "DB"
         ],
         [
          "Zoya",
          "NULL"
         ]
        ]
       }
      },
      "caption": "A **left** join keeps every enrolment and fills the missing title with NULL."
     }
    ]
   },
   4,
   5,
   6,
   {
    "t": "ex",
    "level": "tricky",
    "title": "A name stored twice",
    "problem": "A table stores the course **title** in every enrolment row. The title of one course changes. What can go wrong?",
    "asked": "The risk.",
    "idea": "One fact should live in one place.",
    "steps": [
     "Every matching row must be edited.",
     "If one row is missed, the same course now has two names.",
     "Storing the id means only the course row changes."
    ],
    "answer": "The data can become inconsistent.",
    "mistake": "Thinking a repeated title is harmless because it is easier to read."
   },
   {
    "t": "co",
    "kind": "remember",
    "title": "Memory line",
    "text": "**Store the key once, follow it whenever you need the details.**"
   },
   {
    "t": "table",
    "title": "Method for any exam question",
    "head": [
     "Step",
     "Do this"
    ],
    "rows": [
     [
      "1",
      "Find the primary key of each table."
     ],
     [
      "2",
      "Find which column points to another table."
     ],
     [
      "3",
      "Match values to follow the link."
     ],
     [
      "4",
      "Treat NULL as no link."
     ]
    ]
   },
   {
    "t": "handTrace",
    "title": "Your turn",
    "prompt": "Use the rows above.",
    "cols": [
     "case",
     "your answer"
    ],
    "given": [
     [
      "rows from the JOIN",
      "?"
     ],
     [
      "rows from the LEFT JOIN",
      "?"
     ]
    ],
    "blanks": [
     [
      0,
      1
     ],
     [
      1,
      1
     ]
    ],
    "key": [
     "3",
     "4"
    ]
   }
  ],
  7
 ],
 "families": [
  [
   {
    "t": "p",
    "text": "**The question this lesson answers.** Which kind of database fits a job, and why does an index make a search fast without changing the answer?"
   },
   0,
   1,
   2,
   3,
   4,
   5,
   6,
   {
    "t": "player",
    "title": "The same query, before and after an index",
    "frames": [
     {
      "state": {
       "code": "SELECT * FROM u WHERE email = 'u5@x'",
       "lang": "sql",
       "out": "SCAN u"
      },
      "caption": "`SCAN`: SQLite reads every row and tests it."
     },
     {
      "state": {
       "code": "CREATE INDEX ix ON u(email);\nSELECT * FROM u WHERE email = 'u5@x'",
       "lang": "sql",
       "hl": [
        1
       ],
       "out": "SEARCH u USING COVERING INDEX ix (email=?)"
      },
      "caption": "`SEARCH ... USING INDEX`: it jumps to the matching entries. The rows returned are the same."
     }
    ]
   },
   7,
   8,
   {
    "t": "ex",
    "level": "tricky",
    "title": "An index on the wrong column",
    "problem": "An index exists on `email`. The query filters on `name`. Does the index help?",
    "asked": "Yes or no, with a reason.",
    "idea": "An index is sorted by its own columns.",
    "steps": [
     "The search condition uses `name`.",
     "The index is ordered by `email`.",
     "It cannot be used to find a name, so the table is scanned."
    ],
    "answer": "No.",
    "mistake": "Assuming any index speeds up every query on that table."
   },
   {
    "t": "co",
    "kind": "remember",
    "title": "Memory line",
    "text": "**Choose the family by the question; index the column you search by.**"
   },
   {
    "t": "table",
    "title": "Method for any exam question",
    "head": [
     "Step",
     "Do this"
    ],
    "rows": [
     [
      "1",
      "Name the question the application asks most."
     ],
     [
      "2",
      "One key to one value suggests key-value."
     ],
     [
      "3",
      "Links and constraints suggest relational."
     ],
     [
      "4",
      "Relationships of relationships suggest a graph."
     ]
    ]
   },
   {
    "t": "handTrace",
    "title": "Your turn: SCAN or SEARCH?",
    "prompt": "An index exists on `email` only.",
    "cols": [
     "case",
     "your answer"
    ],
    "given": [
     [
      "WHERE email = 'a'",
      "?"
     ],
     [
      "WHERE name = 'a'",
      "?"
     ]
    ],
    "blanks": [
     [
      0,
      1
     ],
     [
      1,
      1
     ]
    ],
    "key": [
     "SEARCH",
     "SCAN"
    ]
   }
  ],
  9
 ],
 "sql": [
  [
   {
    "t": "p",
    "text": "**The question this lesson answers.** A query is written in one order but carried out in another. Which rows are still there at each stage?"
   },
   0,
   {
    "t": "player",
    "title": "One query, one clause at a time",
    "frames": [
     {
      "state": {
       "code": "SELECT maker, item, qty FROM product",
       "lang": "sql",
       "hl": [
        1
       ],
       "table": {
        "head": [
         "maker",
         "item",
         "qty"
        ],
        "rows": [
         [
          "A",
          "Pen",
          "3"
         ],
         [
          "A",
          "Pad",
          "20"
         ],
         [
          "B",
          "Ink",
          "15"
         ],
         [
          "B",
          "Cap",
          "30"
         ],
         [
          "C",
          "Bag",
          "5"
         ]
        ]
       }
      },
      "caption": "Start with every row of the table."
     },
     {
      "state": {
       "code": "SELECT maker, item, qty FROM product\nWHERE qty > 10",
       "lang": "sql",
       "hl": [
        2
       ],
       "table": {
        "head": [
         "maker",
         "item",
         "qty"
        ],
        "rows": [
         [
          "A",
          "Pad",
          "20"
         ],
         [
          "B",
          "Ink",
          "15"
         ],
         [
          "B",
          "Cap",
          "30"
         ]
        ]
       }
      },
      "caption": "`WHERE` removes **rows**. Pen and Bag are gone before any counting."
     },
     {
      "state": {
       "code": "SELECT maker, COUNT(*) AS n FROM product\nWHERE qty > 10\nGROUP BY maker",
       "lang": "sql",
       "hl": [
        3
       ],
       "table": {
        "head": [
         "maker",
         "n"
        ],
        "rows": [
         [
          "A",
          "1"
         ],
         [
          "B",
          "2"
         ]
        ]
       }
      },
      "caption": "`GROUP BY` makes one row per maker from the survivors. C has no row left, so no group."
     },
     {
      "state": {
       "code": "SELECT maker, COUNT(*) AS n FROM product\nWHERE qty > 10\nGROUP BY maker\nHAVING COUNT(*) = 2",
       "lang": "sql",
       "hl": [
        4
       ],
       "table": {
        "head": [
         "maker",
         "n"
        ],
        "rows": [
         [
          "B",
          "2"
         ]
        ]
       }
      },
      "caption": "`HAVING` removes **groups**. Only B has two surviving rows."
     }
    ]
   },
   {t:"table",title:"The `production` table (7 rows), for the next query",head:["Manufacturer","Product","Quantity","Cost"],rows:[["Industry A","Biscuits","3","100"],["Industry B","Shoes","2","500"],["Industry A","Chocolate","10","200"],["Industry C","Pen","20","50"],["Industry B","Shirts","5","700"],["Industry D","Beverages","30","150"],["Industry C","Notebook","40","250"]]},
   1,
   {"t":"table","title":"The `sales` table","head":["shop","item","qty","price"],"rows":[["North","Pen","4","10"],["South","Bag","2","300"],["North","Ruler","12","15"],["East","Lamp","25","220"],["South","Cap","6","120"],["East","Fan","40","900"],["West","Mug","30","80"]]},
   2,
   3,
   4,
   5,
   6,
   7,
   8,
   9,
   10,
   11,
   {
    "t": "ex",
    "level": "tricky",
    "title": "Two kinds of count",
    "problem": "In `enrollment`, one of the four rows has `course_id` NULL. What does `SELECT COUNT(*), COUNT(course_id) FROM enrollment` return?",
    "asked": "Two numbers.",
    "idea": "`COUNT(column)` skips NULL.",
    "steps": [
     "`COUNT(*)` counts rows: 4.",
     "`COUNT(course_id)` counts non-NULL values: 3."
    ],
    "answer": "4 and 3.",
    "mistake": "Answering 4 for both."
   },
   {
    "t": "co",
    "kind": "remember",
    "title": "Memory line",
    "text": "**FROM, WHERE, GROUP BY, HAVING, SELECT, ORDER BY.**"
   },
   {
    "t": "table",
    "title": "Method for any exam question",
    "head": [
     "Step",
     "Do this"
    ],
    "rows": [
     [
      "1",
      "Write the starting rows."
     ],
     [
      "2",
      "Cross out rows that fail WHERE."
     ],
     [
      "3",
      "Group what is left."
     ],
     [
      "4",
      "Cross out groups that fail HAVING."
     ],
     [
      "5",
      "Compute the columns, then sort."
     ]
    ]
   },
   {
    "t": "handTrace",
    "title": "Your turn: which clause?",
    "prompt": "Name the clause that does the job.",
    "cols": [
     "case",
     "your answer"
    ],
    "given": [
     [
      "removes single rows",
      "?"
     ],
     [
      "removes whole groups",
      "?"
     ],
     [
      "sorts the result",
      "?"
     ]
    ],
    "blanks": [
     [
      0,
      1
     ],
     [
      1,
      1
     ],
     [
      2,
      1
     ]
    ],
    "key": [
     "WHERE",
     "HAVING",
     "ORDER BY"
    ]
   }
  ],
  12
 ],
 "sqlite": [
  [
   {
    "t": "p",
    "text": "**The question this lesson answers.** Where does SQLite behave differently from what you expect? Predict each result before revealing it: 1 means true, 0 means false."
   },
   0,
   1,
   2,
   3,
   4,
   {
    "t": "player",
    "title": "Six surprises",
    "frames": [
     {
      "state": {
       "table": {
        "head": [
         "expression",
         "result"
        ],
        "rows": [
         [
          "'10' < '9'",
          "1"
         ]
        ]
       }
      },
      "caption": "Both are text, so characters are compared: `1` comes before `9`."
     },
     {
      "state": {
       "table": {
        "head": [
         "expression",
         "result"
        ],
        "rows": [
         [
          "'10' < '9'",
          "1"
         ],
         [
          "10 < 9",
          "0"
         ]
        ]
       }
      },
      "caption": "Numbers are compared as numbers."
     },
     {
      "state": {
       "table": {
        "head": [
         "expression",
         "result"
        ],
        "rows": [
         [
          "'10' < '9'",
          "1"
         ],
         [
          "10 < 9",
          "0"
         ],
         [
          "'a' = 'A'",
          "0"
         ]
        ]
       }
      },
      "caption": "`=` cares about capital letters."
     },
     {
      "state": {
       "table": {
        "head": [
         "expression",
         "result"
        ],
        "rows": [
         [
          "'10' < '9'",
          "1"
         ],
         [
          "10 < 9",
          "0"
         ],
         [
          "'a' = 'A'",
          "0"
         ],
         [
          "'a' LIKE 'A'",
          "1"
         ]
        ]
       }
      },
      "caption": "`LIKE` ignores the case of English letters."
     },
     {
      "state": {
       "table": {
        "head": [
         "expression",
         "result"
        ],
        "rows": [
         [
          "'10' < '9'",
          "1"
         ],
         [
          "10 < 9",
          "0"
         ],
         [
          "'a' = 'A'",
          "0"
         ],
         [
          "'a' LIKE 'A'",
          "1"
         ],
         [
          "NULL = NULL",
          "NULL"
         ]
        ]
       }
      },
      "caption": "Comparing with NULL gives NULL, not true."
     },
     {
      "state": {
       "table": {
        "head": [
         "expression",
         "result"
        ],
        "rows": [
         [
          "'10' < '9'",
          "1"
         ],
         [
          "10 < 9",
          "0"
         ],
         [
          "'a' = 'A'",
          "0"
         ],
         [
          "'a' LIKE 'A'",
          "1"
         ],
         [
          "NULL = NULL",
          "NULL"
         ],
         [
          "NULL IS NULL",
          "1"
         ]
        ]
       }
      },
      "caption": "`IS NULL` is the test that works."
     }
    ]
   },
   5,
   6,
   7,
   {
    "t": "co",
    "kind": "remember",
    "title": "Memory line",
    "text": "**Check the type, the case and the NULL.**"
   },
   {
    "t": "table",
    "title": "Method for any exam question",
    "head": [
     "Step",
     "Do this"
    ],
    "rows": [
     [
      "1",
      "Decide whether each value is text or a number."
     ],
     [
      "2",
      "Note `=` against `LIKE` for capitals."
     ],
     [
      "3",
      "Replace any NULL comparison by IS NULL."
     ],
     [
      "4",
      "Then compute the result."
     ]
    ]
   },
   {
    "t": "handTrace",
    "title": "Your turn: 1, 0 or NULL",
    "prompt": "Evaluate.",
    "cols": [
     "case",
     "your answer"
    ],
    "given": [
     [
      "SELECT '2' < '10'",
      "?"
     ],
     [
      "SELECT NULL = 1",
      "?"
     ]
    ],
    "blanks": [
     [
      0,
      1
     ],
     [
      1,
      1
     ]
    ],
    "key": [
     "0",
     "NULL"
    ]
   }
  ],
  8
 ],
 "models": [
  [
   {
    "t": "p",
    "text": "**The question this lesson answers.** You declare rules on a column. Which inserts does the database really refuse?"
   },
   0,
   1,
   2,
   3,
   4,
   {
    "t": "player",
    "title": "Four inserts on SQLite, one commit each",
    "frames": [
     {
      "state": {
       "code": "class T(db.Model):\n    id = db.Column(db.Integer, primary_key=True)\n    name = db.Column(db.String(5), nullable=False)",
       "lang": "python",
       "hl": [
        3
       ],
       "out": "T(id=1, name=\"Asha\")  ->  saved"
      },
      "caption": "Both rules are satisfied."
     },
     {
      "state": {
       "code": "class T(db.Model):\n    id = db.Column(db.Integer, primary_key=True)\n    name = db.Column(db.String(5), nullable=False)",
       "lang": "python",
       "hl": [
        2
       ],
       "out": "T(id=1, name=\"Asha\")  ->  saved\nT(id=1, name=\"Ravi\")  ->  IntegrityError"
      },
      "caption": "The primary key 1 already exists."
     },
     {
      "state": {
       "code": "class T(db.Model):\n    id = db.Column(db.Integer, primary_key=True)\n    name = db.Column(db.String(5), nullable=False)",
       "lang": "python",
       "hl": [
        3
       ],
       "out": "T(id=1, name=\"Asha\")  ->  saved\nT(id=1, name=\"Ravi\")  ->  IntegrityError\nT(id=2, name=None)  ->  IntegrityError"
      },
      "caption": "`nullable=False` refuses a missing name."
     },
     {
      "state": {
       "code": "class T(db.Model):\n    id = db.Column(db.Integer, primary_key=True)\n    name = db.Column(db.String(5), nullable=False)",
       "lang": "python",
       "hl": [
        3
       ],
       "out": "T(id=1, name=\"Asha\")  ->  saved\nT(id=1, name=\"Ravi\")  ->  IntegrityError\nT(id=2, name=None)  ->  IntegrityError\nT(id=3, name=\"much longer than five\")  ->  saved"
      },
      "caption": "SQLite does **not** enforce the length in `String(5)`."
     }
    ]
   },
   5,
   6,
   7,
   {
    "t": "co",
    "kind": "remember",
    "title": "Memory line",
    "text": "**A declaration is a promise only if the database enforces it.**"
   },
   {
    "t": "table",
    "title": "Method for any exam question",
    "head": [
     "Step",
     "Do this"
    ],
    "rows": [
     [
      "1",
      "Find the primary key."
     ],
     [
      "2",
      "Mark columns that refuse NULL."
     ],
     [
      "3",
      "Check for unique columns."
     ],
     [
      "4",
      "Remember that SQLite ignores string length."
     ]
    ]
   },
   {
    "t": "handTrace",
    "title": "Your turn: saved or error?",
    "prompt": "For the model above.",
    "cols": [
     "case",
     "your answer"
    ],
    "given": [
     [
      "a repeated id",
      "?"
     ],
     [
      "a name of 30 characters",
      "?"
     ],
     [
      "name=None",
      "?"
     ]
    ],
    "blanks": [
     [
      0,
      1
     ],
     [
      1,
      1
     ],
     [
      2,
      1
     ]
    ],
    "key": [
     "error",
     "saved",
     "error"
    ]
   }
  ],
  8
 ],
 "cardinality": [
  [
   {
    "t": "p",
    "text": "**The question this lesson answers.** Looking only at the model code, how can you tell whether one row links to one, to many, or many to many? The foreign key tells you."
   },
   0,
   1,
   2,
   3,
   4,
   5,
   6,
   7,
   8,
   9,
   10,
   11,
   12,
   13,
   {
    "t": "co",
    "kind": "remember",
    "title": "Memory line",
    "text": "**The key sits on the many side; unique makes it one; two keys in a middle table make many-to-many.**"
   },
   {
    "t": "handTrace",
    "title": "Your turn: name the relationship",
    "prompt": "Answer 1-1, 1-many or many-many.",
    "cols": [
     "case",
     "your answer"
    ],
    "given": [
     [
      "one non-unique foreign key",
      "?"
     ],
     [
      "one unique foreign key",
      "?"
     ],
     [
      "a table with two foreign keys",
      "?"
     ]
    ],
    "blanks": [
     [
      0,
      1
     ],
     [
      1,
      1
     ],
     [
      2,
      1
     ]
    ],
    "key": [
     "1-many",
     "1-1",
     "many-many"
    ]
   }
  ],
  14
 ],
 "relationship": [
  [
   {
    "t": "p",
    "text": "**The question this lesson answers.** Should you hand a model a number or an object, and when does a new object get its number?"
   },
   0,
   1,
   2,
   3,
   4,
   5,
   6,
   7,
   8,
   9,
   10,
   11,
   12,
   {
    "t": "co",
    "kind": "remember",
    "title": "Memory line",
    "text": "**Columns take values, relationships take objects, ids appear on saving.**"
   },
   {
    "t": "handTrace",
    "title": "Your turn",
    "prompt": "Answer `id` or `object`.",
    "cols": [
     "case",
     "your answer"
    ],
    "given": [
     [
      "a foreign-key column takes",
      "?"
     ],
     [
      "a relationship attribute takes",
      "?"
     ]
    ],
    "blanks": [
     [
      0,
      1
     ],
     [
      1,
      1
     ]
    ],
    "key": [
     "id",
     "object"
    ]
   }
  ],
  13
 ],
 "session": [
  [
   {
    "t": "p",
    "text": "**The question this lesson answers.** You changed an object. Is it in the database yet? The session holds your changes until you commit."
   },
   0,
   {
    "t": "co",
    "kind": "analogy",
    "title": "A shopping basket",
    "text": "Adding to the basket reserves nothing; paying at the counter does. `add` fills the basket and `commit` pays. Where the picture stops: if one item fails at the counter, nothing in the basket is bought."
   },
   1,
   2,
   3,
   4,
   5,
   6,
   7,
   8,
   9,
   10,
   {
    "t": "co",
    "kind": "remember",
    "title": "Memory line",
    "text": "**add prepares, commit saves, rollback forgets.**"
   },
   {
    "t": "table",
    "title": "Method for any exam question",
    "head": [
     "Step",
     "Do this"
    ],
    "rows": [
     [
      "1",
      "List the changes since the last commit."
     ],
     [
      "2",
      "Find the next commit."
     ],
     [
      "3",
      "If it fails, none of those changes are saved."
     ],
     [
      "4",
      "Roll back before using the session again."
     ]
    ]
   },
   {
    "t": "handTrace",
    "title": "Your turn: saved or not?",
    "prompt": "Answer yes or no.",
    "cols": [
     "case",
     "your answer"
    ],
    "given": [
     [
      "after add, before commit",
      "?"
     ],
     [
      "after a successful commit",
      "?"
     ],
     [
      "after a failed commit",
      "?"
     ]
    ],
    "blanks": [
     [
      0,
      1
     ],
     [
      1,
      1
     ],
     [
      2,
      1
     ]
    ],
    "key": [
     "no",
     "yes",
     "no"
    ]
   }
  ],
  11
 ],
 "queries": [
  [
   {
    "t": "p",
    "text": "**The question this lesson answers.** A query is a chain. What does each link do, and what type comes out at the end?"
   },
   0,
   1,
   2,
   3,
   {
    "t": "player",
    "title": "Building a query link by link (names of the rows returned)",
    "frames": [
     {
      "state": {
       "code": "P.query.all()",
       "lang": "python",
       "hl": [
        1
       ],
       "out": "['Pen', 'Bag', 'Ink']"
      },
      "caption": "Three rows: Pen 10, Bag 500, Ink 40, shown here by name."
     },
     {
      "state": {
       "code": "P.query.all()\nP.query.filter(P.cost > 20).all()",
       "lang": "python",
       "hl": [
        2
       ],
       "out": "['Bag', 'Ink']"
      },
      "caption": "`filter` keeps rows that pass the expression."
     },
     {
      "state": {
       "code": "P.query.all()\nP.query.filter(P.cost > 20).all()\nP.query.filter(P.cost > 20).order_by(P.cost.desc()).all()",
       "lang": "python",
       "hl": [
        3
       ],
       "out": "['Bag', 'Ink']"
      },
      "caption": "`order_by(...desc())` puts the dearest first."
     },
     {
      "state": {
       "code": "P.query.all()\nP.query.filter(P.cost > 20).all()\nP.query.filter(P.cost > 20).order_by(P.cost.desc()).all()\nP.query.filter(P.cost > 20).order_by(P.cost.desc()).first()",
       "lang": "python",
       "hl": [
        4
       ],
       "out": "Bag"
      },
      "caption": "`first()` gives one **object**, not a list."
     }
    ]
   },
   4,
   5,
   6,
   7,
   8,
   9,
   10,
   {
    "t": "ex",
    "level": "tricky",
    "title": "Nothing matches",
    "problem": "No product is called `Cup`. What does `P.query.filter_by(name=\"Cup\").first().cost` do?",
    "asked": "The result.",
    "idea": "`first()` returns `None` when nothing matches.",
    "steps": [
     "The filter matches no row.",
     "`first()` gives `None`.",
     "Reading `.cost` from `None` raises `AttributeError`."
    ],
    "answer": "It raises `AttributeError`.",
    "mistake": "Expecting 0 or an empty list."
   },
   {
    "t": "co",
    "kind": "remember",
    "title": "Memory line",
    "text": "**all() gives a list; first() gives an object or None.**"
   },
   {
    "t": "table",
    "title": "Method for any exam question",
    "head": [
     "Step",
     "Do this"
    ],
    "rows": [
     [
      "1",
      "Start with every row."
     ],
     [
      "2",
      "Apply each filter in turn."
     ],
     [
      "3",
      "Apply the ordering and limit."
     ],
     [
      "4",
      "Read the last call to know the type."
     ]
    ]
   },
   {
    "t": "handTrace",
    "title": "Your turn: what type?",
    "prompt": "Answer list, object or None.",
    "cols": [
     "case",
     "your answer"
    ],
    "given": [
     [
      "all() with no match",
      "?"
     ],
     [
      "first() with a match",
      "?"
     ],
     [
      "first() with no match",
      "?"
     ]
    ],
    "blanks": [
     [
      0,
      1
     ],
     [
      1,
      1
     ],
     [
      2,
      1
     ]
    ],
    "key": [
     "list",
     "object",
     "None"
    ]
   }
  ],
  11
 ]
});

/* One more trap per lesson: a tricky worked example before the memory line. */
(function(E){APP.topics["db-sql"].sections.forEach(function(s){var x=E[s.id];if(!x)return;var at=s.core.findIndex(function(b){return b.title==="Memory line"});
 s.core.splice(at<0?s.core.length:at,0,x)})})({
 "sqlite": {
  "t": "ex",
  "level": "tricky",
  "title": "A number column holding text",
  "problem": "A column is declared `INTEGER`. SQLite is given `'12'` and then `'abc'`. What types are stored?",
  "asked": "Two types.",
  "idea": "SQLite converts text only when it looks like a number.",
  "steps": [
   "`'12'` is converted to an integer.",
   "`'abc'` cannot be converted and stays text."
  ],
  "answer": "integer, then text.",
  "mistake": "Expecting an error for the second insert."
 },
 "models": {
  "t": "ex",
  "level": "tricky",
  "title": "A default that is not there yet",
  "problem": "A column has `default=5`. What is the attribute on a new object before it is saved?",
  "asked": "A value.",
  "idea": "The default is applied when the row is inserted.",
  "steps": [
   "The object has only been created in Python.",
   "No insert has happened."
  ],
  "answer": "`None`",
  "mistake": "Expecting 5 immediately."
 },
 "session": {
  "t": "ex",
  "level": "tricky",
  "title": "Seen before commit, gone after rollback",
  "problem": "A row has `n = 1`. In one session you set `n = 9`, query for rows with `n == 9`, then roll back. What does the query find, and what is `n` afterwards?",
  "asked": "A count and a value.",
  "idea": "A query in the same session first sends pending changes; rollback undoes them.",
  "steps": [
   "The query flushes the change, so it finds the row.",
   "Rollback cancels the change."
  ],
  "answer": "1 row; then `n` is 1.",
  "mistake": "Expecting the query to find nothing before commit."
 }
});

/* Setup lines past questions use. */
(function(A){APP.topics["db-sql"].sections.forEach(function(s){if(!A[s.id])return;
  var at=s.core.findIndex(function(b){return b.title==="Memory line"});if(at<0)at=s.core.length;
  Array.prototype.splice.apply(s.core,[at,0].concat(A[s.id]))})})({
 "models": [
  {
   "t": "p",
   "text": "**The setup that comes before any model.** Past questions often begin with these lines and expect you to read them at a glance."
  },
  {
   "t": "code",
   "lang": "python",
   "title": "Connect Flask to a SQLite file",
   "src": "import os\nfrom flask import Flask\nfrom flask_sqlalchemy import SQLAlchemy\n\napp = Flask(__name__)\napp_dir = os.path.abspath(os.path.dirname(__file__))\ndb_file = os.path.join(app_dir, \"school.sqlite3\")\napp.config[\"SQLALCHEMY_DATABASE_URI\"] = \"sqlite:///\" + db_file\ndb = SQLAlchemy(app)\n\nclass Student(db.Model):\n    id = db.Column(db.Integer, primary_key=True)\n    name = db.Column(db.String(40))\n\nwith app.app_context():\n    db.create_all()"
  },
  {
   "t": "table",
   "head": [
    "Line",
    "What it does"
   ],
   "rows": [
    [
     "`from flask_sqlalchemy import SQLAlchemy`",
     "imports the extension; the package name uses an underscore"
    ],
    [
     "`os.path.dirname(__file__)`",
     "the folder that holds this Python file"
    ],
    [
     "`os.path.abspath(...)`",
     "turns it into a full path from the root of the disk"
    ],
    [
     "`os.path.join(app_dir, \"school.sqlite3\")`",
     "full path of the database file"
    ],
    [
     "`SQLALCHEMY_DATABASE_URI`",
     "tells the extension which database to open; `sqlite:///` comes before the file path"
    ],
    [
     "`db = SQLAlchemy(app)`",
     "creates the object that gives you `db.Model`, `db.Column` and `db.session`"
    ],
    [
     "`with app.app_context():`",
     "database work outside a request needs to know which app it belongs to"
    ],
    [
     "`db.create_all()`",
     "creates the tables that do not exist yet; it does not change a table that already exists"
    ]
   ]
  },
  {
   "t": "p",
   "text": "Two other spellings mean the same thing. You may see `db = SQLAlchemy()` followed later by `db.init_app(app)`, or `app.app_context().push()` in place of the `with` block. A short URI such as `sqlite:///school.sqlite3` is a **relative** path; Flask-SQLAlchemy 3 places that file in the app's `instance` folder. You may also see `SQLALCHEMY_TRACK_MODIFICATIONS = False`, which only switches off change notifications and does not affect queries."
  },
  {
   "t": "ex",
   "level": "exam",
   "title": "Why does this script crash?",
   "problem": "A script sets the URI, creates `db`, defines `Student` and then calls `db.create_all()` directly at the top level, outside any route.",
   "asked": "The kind of error and the fix.",
   "idea": "Ask whether Flask knows which app is active at that line.",
   "steps": [
    "No request is running, so no application context exists.",
    "Flask-SQLAlchemy raises a `RuntimeError` saying it is working outside of the application context.",
    "Wrap the call in `with app.app_context():`."
   ],
   "answer": "`RuntimeError`; call `create_all` inside the app context.",
   "mistake": "Blaming the model class. The model is fine; the context is missing."
  }
 ]
});

/* Tips and tricks boxes. */
(function(T){APP.topics["db-sql"].sections.forEach(function(s){if(!T[s.id])return;
  var at=s.core.findIndex(function(b){return b.title==="Memory line"||(b.t==="co"&&b.kind==="remember")});if(at<0)at=s.core.length;
  s.core.splice(at,0,T[s.id])})})({
 "tables": {
  "t": "co",
  "kind": "tip",
  "title": "Tips and tricks",
  "text": "- Read a question's tables by marking the primary key of each, then draw an arrow for every foreign key.\n- A many-to-many link needs a third table that holds two foreign keys.\n- `NULL` is tested with `IS NULL`. The comparison `= NULL` matches nothing."
 },
 "families": {
  "t": "co",
  "kind": "tip",
  "title": "Tips and tricks",
  "text": "- Match the clue: transactions or joins point to RDBMS, one key to one value points to key-value, paths between things point to graph.\n- An index makes reads faster but costs extra space and slower writes.\n- Reject options that say one database family is always best."
 },
 "sql": {
  "t": "co",
  "kind": "tip",
  "title": "Tips and tricks",
  "text": "- Solve in running order: filter rows, group, filter groups, pick columns, sort.\n- `COUNT(*)` counts rows; `COUNT(column)` skips rows where that column is `NULL`.\n- Write the small intermediate table after `WHERE` before you group. It prevents most counting slips."
 },
 "sqlite": {
  "t": "co",
  "kind": "tip",
  "title": "Tips and tricks",
  "text": "- With a single `MIN` or `MAX`, SQLite takes a bare column from the row that holds that value.\n- `=` is case-sensitive for text, while `LIKE` ignores the case of ASCII letters.\n- Dates stored as `YYYY-MM-DD` text compare correctly as text."
 },
 "models": {
  "t": "co",
  "kind": "tip",
  "title": "Tips and tricks",
  "text": "- Scan every column for `nullable=False` and `unique=True` before judging whether an insert fails.\n- Without `__tablename__`, turn the class name into lower snake case to find the table name.\n- Arguments to a model are given by name, such as `Student(name=\"A\")`."
 },
 "session": {
  "t": "co",
  "kind": "tip",
  "title": "Tips and tricks",
  "text": "- Follow the object: created, added, committed. Without `commit` the change is not saved.\n- After `first()` check for `None` before reading an attribute.\n- To update, change the attribute and commit; no second `add` is needed for a fetched object."
 }
});

/* Everyday pictures for the idea. */
(function(A){APP.topics["db-sql"].sections.forEach(function(s){if(A[s.id])s.core.splice(1,0,A[s.id])})})({
 "sql": {
  "t": "co",
  "kind": "analogy",
  "title": "Picture it",
  "text": "Sorting receipts: first throw away the ones you do not need, then make a pile per shop, then drop piles that are too small, then read them in order."
 },
 "sqlite": {
  "t": "co",
  "kind": "analogy",
  "title": "Picture it",
  "text": "A relaxed shopkeeper: SQLite accepts requests that stricter databases refuse, so you must know what it hands back."
 },
 "models": {
  "t": "co",
  "kind": "analogy",
  "title": "Picture it",
  "text": "A model is a printed form: each column is a box, with rules such as \"must be filled\" or \"no two alike\"."
 },
 "queries": {
  "t": "co",
  "kind": "analogy",
  "title": "Picture it",
  "text": "Asking a librarian: name the shelf, state the condition, then say whether you want one book, all of them or just the count."
 }
});

/* Ideas past questions use. */
(function(A){APP.topics["db-sql"].sections.forEach(function(s){if(!A[s.id])return;
  var at=s.core.findIndex(function(b){return b.title==="Memory line"});if(at<0)at=s.core.length;
  Array.prototype.splice.apply(s.core,[at,0].concat(A[s.id]))})})({
 "queries": [
  {
   "t": "p",
   "text": "**Subtracting dates in Python.** A `db.Date` column arrives in Python as a `date` object. One date minus another is a **`timedelta`**, meaning a length of time. Its `.days` attribute is a whole number you can compare. `timedelta(days=7)` goes the other way: it builds a length of time from a number."
  },
  {
   "t": "code",
   "lang": "python",
   "title": "Days between two dates",
   "src": "from datetime import date, timedelta\n\ngap = date(2024, 3, 12) - date(2024, 3, 1)\nprint(gap.days)                 # 11\nprint(gap.days > 7)             # True\nprint(gap > timedelta(days=7))  # True"
  },
  {
   "t": "table",
   "head": [
    "Expression",
    "Result"
   ],
   "rows": [
    [
     "`gap.days > 7`",
     "works: number against number"
    ],
    [
     "`gap > 7`",
     "`TypeError`: a `timedelta` cannot be compared with a number"
    ],
    [
     "`timedelta(days=gap)`",
     "`TypeError`: `days=` needs a number, and `gap` is already a `timedelta`"
    ]
   ]
  },
  {
   "t": "co",
   "kind": "warn",
   "title": "Do the subtraction on loaded rows",
   "text": "In SQLite, subtracting two date columns inside a query does not count days. Load the objects with `.all()`, then use `(r.fixed_at - r.broken_at).days` in a loop or list comprehension. [assert:Tdb-sql-46]"
  }
 ]
});

/* Teaching order: definitions before the examples that use them, easier examples first, and links to foundations. */
(function(t){
var sec=function(id){return t.sections.find(function(s){return s.id===id})};
sec("tables").needs=["rf-sql-select"];
sec("models").needs=["rf-classes"];
sec("cardinality").needs=["rf-er"];
t.prereqs=(t.prereqs||[]).concat(["rf-sql-select", "rf-classes", "rf-er"]);
(function(a,b){var i=t.sections.indexOf(sec(a)),m=t.sections.splice(i,1)[0];t.sections.splice(t.sections.indexOf(sec(b))+0,0,m);var R=t.roadmap,j=R.findIndex(function(x){return x[1]===a});if(j>=0){var r=R.splice(j,1)[0];R.splice(R.findIndex(function(x){return x[1]===b})+0,0,r)}})("session","relationship");
})(APP.topics["db-sql"]);

/* Why each option is right or wrong, shown after a wrong try and with the answer. */
(function(N){var t=APP.topics["db-sql"];var all=[];t.sections.forEach(function(s){all=all.concat(s.quiz||[],s.diagnostic?[s.diagnostic]:[])});all=all.concat(t.practice||[],t.test||[]);
 all.forEach(function(q){var n=N[q.id];if(!n||q.optionNotes)return;q.optionNotes={};n.forEach(function(w,i){q.optionNotes["ABCDEFGH"[i]]=w})})})({
"db-t-q1":["It identifies exactly one row.", "Many rows may point at the same parent.", "Ordinary columns can repeat.", "A table needs one identifying column."],
"db-t-q2":["A foreign key stores the other row's primary key.", "The title stays in the course table.", "Only the id is stored.", "It is an identifier, not a count."],
"db-diag-t":["It is different for every student.", "Names repeat.", "Many students share a city.", "Ages repeat."],
"db-f-q1":["It lets the database jump to matching rows.", "Indexes do not encrypt.", "That is replication.", "The schema is stored separately."],
"db-f-q2":["Each document can have its own nested fields.", "A key-value store cannot query inside the value well.", "There are no relationships to walk.", "A family does fit."],
"db-diag-f":["All-or-nothing transactions are the point of an RDBMS here.", "Graphs suit path queries.", "A cache can lose data.", "A file gives no atomic updates."],
"db-s-q1":["One result row per group.", "That is the number of input rows.", "One row would need no GROUP BY.", "Groups are not multiplied with rows."],
"db-s-q2":["HAVING runs after groups exist.", "WHERE runs before grouping and cannot use aggregates.", "ORDER BY only sorts.", "SELECT shows values; it does not filter."],
"db-diag-s":["WHERE filters single rows.", "HAVING filters groups.", "It only sorts.", "It cuts the number of result rows without testing groups."],
"db-q-q1":["With one row there is only one value it can be.", "The row has a value.", "SQLite allows bare columns.", "It comes from the group's row, not the table's first row."],
"db-q-q3":["Each text becomes its leading number, 2024, and 2024-2024 is 0.", "Plain minus does not count days.", "SQLite converts the text instead of failing.", "The result is a number."],
"db-m-q1":["The column may not be empty.", "Unique forbids repeats, not blanks.", "A primary key is for identity.", "A default fills a value; it does not state \"required\" by itself."],
"db-m-q2":["The default name is the class name in snake case.", "Capitals become lower case with underscores.", "Word boundaries get an underscore.", "No plural is added."],
"db-diag-m":["Columns are nullable unless told otherwise.", "NOT NULL needs `nullable=False`.", "Uniqueness must be declared.", "Leaving the argument out is normal."],
"db-c-q1":["Each parent id can appear once.", "That needs repeats, which unique forbids.", "That needs a link table.", "The key does link the tables."],
"db-c-q2":["A link table lets both sides have many.", "A unique key would do that.", "One key column would do that.", "The third table relates them."],
"db-diag-c":["Many comments can store the same post id.", "A comment holds only one post id.", "Nothing makes the key unique.", "There is no link table."],
"db-x-q1":["`add` stages the object; `commit` saves it.", "Committing first saves nothing new.", "Without commit it is not saved.", "The object was never added."],
"db-x-q3":["NULL arrives in Python as None.", "`print` shows None; it does not skip it.", "NULL is SQL's word, not Python's.", "Printing None is allowed."],
"db-diag-x":["`first()` returns one object or None.", "That is `all()`.", "Reading changes nothing.", "Extra matches are not an error."],
"db-r-q1":["The \"one\" side holds a list.", "There can be several.", "The relationship gives objects.", "Use `len` for the count."],
"db-r-q3":["A single-value relationship with no match is None.", "The empty list is for list relationships.", "Reading it is fine.", "No number is returned."],
"db-diag-r":["The backref gives the object on the other side.", "The id is the column, not the relationship.", "A video has one playlist here.", "You would need `.playlist.name`."],
"db-y-q1":["`filter_by` takes name=value arguments only, so a comparison fails.", "That needs `filter(Salesman.sales_amount >= 5000)`.", "Python fails before any query.", "The call never reaches the database."],
"db-y-q2":["Without `.scalar()` you print the query object, shown as SQL.", "The query has not been run.", "Nothing returned None.", "Printing a query is allowed."],
"db-diag-y":["Chained filters are combined with AND.", "Python `and` picks one expression, losing the other.", "`filter_by` takes keyword arguments.", "OR keeps rows matching either."],
"db-v7":["Every course row survives, with NULLs if unmatched.", "Inner join drops unmatched courses.", "The left join does.", "Only the left join does."],
"db-v8":["A commit is all or nothing.", "Part of a transaction is never kept.", "The failure cancels both.", "The session stays usable after rollback."],
"db-v1":["An index on the searched column allows a search.", "That index is on a different column.", "Sorting does not locate rows.", "LIMIT does not create a lookup path."],
"db-v2":["AND binds before OR.", "That needs brackets.", "The syntax is valid.", "The OR does not disappear."],
"db-v3":["`= NULL` is never true.", "Use `IS NULL` to count one.", "No row satisfies the condition.", "SQLite accepts it silently."],
"db-v5":["The ORM sets the child's foreign key to NULL by default.", "SQLAlchemy clears the link when it loads the relationship.", "Deleting children needs a cascade option.", "The default is allowed when the column is nullable."],
"db-v6":["Roll back to end the failed transaction.", "The session refuses until rolled back.", "Creating tables does not reset the session.", "The error is on the server's session."],
"db-p6":["Documents allow different fields per post.", "No relationships need walking.", "You need to look inside the stored JSON.", "Document stores fit."],
"db-p7":["An index avoids scanning every row.", "Encryption does not speed lookup.", "A copy still scans without an index.", "Nullability does not affect speed."],
"db-p8":["cat and fish have one row each, spelled as stored.", "SQL does not lower-case stored text.", "Bruno belongs to the dog group of three.", "SQLite permits the bare column."],
"db-p10":["NULL is refused.", "Unique allows NULL.", "Nullable by default.", "Explicitly allows NULL."],
"db-p1":["The key repeats across orders.", "That needs a unique key.", "Orders can refer to the customer.", "That describes one-to-one."],
"db-p2":["Two chained filters are ANDed.", "`and_` builds the SQL AND.", "Python `and` cannot combine column expressions.", "`&` with bracketed comparisons builds the AND."],
"db-p3":["The id is assigned when the row is flushed.", "No row has been written yet.", "There is no zero placeholder.", "Ids are not random here."],
"db-p4":["Only dog reaches two.", "Those groups have one row each.", "HAVING removes the small groups.", "One group qualifies."],
"db-p5":["The backref points back to the object.", "The id is in the foreign key column.", "A pet has one owner here.", "It is an object, not text."],
"db-t1":["One key to one value, held for speed.", "Graphs suit connected data.", "Joins add work.", "Documents are for richer queries."],
"db-t2":["Rows, groups, group filter, sort.", "WHERE comes before grouping.", "HAVING cannot run before groups exist.", "Sorting is last."],
"db-t3":["No `nullable=False` was given.", "That needs `nullable=False`.", "That needs `primary_key=True`.", "That needs `unique=True`."],
"db-t4":["Each user appears once, and the relationship is a single object.", "Unique stops repeats.", "No link table exists.", "The foreign key relates them."],
"db-t5":["An object cannot be stored in an integer column.", "The column expects a number.", "SQLAlchemy does not extract the id from a column.", "No new row is made for it."],
"db-t6":["One object changed; two keep the name.", "Only the first match changed.", "One row did change.", "Two rows are untouched."],
"db-t7":["Only pxyz@ starts with p.", "`opqrst` contains p but does not start with it.", "One address matches.", "The pattern filters."],
"db-t8":["Subtract date objects in Python and read `.days`.", "SQLite subtracts the leading years of the text.", "`T.query(...)` is not callable like that.", "Dates cannot be passed to `timedelta` as days."]});
