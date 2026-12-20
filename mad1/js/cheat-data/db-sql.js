/* Cheat sheet cards for Databases, SQL and Flask-SQLAlchemy. Format: see js/cheat-data/flask-core.js. */
(function () {
  "use strict";
  var R = String.raw;
  window.CHEATDATA = window.CHEATDATA || {};
  function box(x, y, w, h, cls, lines) {
    return '<rect x="' + x + '" y="' + y + '" width="' + w + '" height="' + h + '" rx="7" class="' + cls + '"/>'
      + lines.map(function (t, i) { return '<text x="' + (x + w / 2) + '" y="' + (y + h / 2 + 4 + (i - (lines.length - 1) / 2) * 15) + '" text-anchor="middle">' + t + "</text>"; }).join("");
  }
  var ARROW = function (id) { return '<defs><marker id="' + id + '" viewBox="0 0 8 8" refX="7" refY="4" markerWidth="7" markerHeight="7" orient="auto"><path d="M0 0L8 4L0 8z" class="s-fill"/></marker></defs>'; };

  var KEYS = '<svg viewBox="0 0 320 196" role="img" aria-label="The foreign key sits on the many side. Unique makes it one to one. A third table with two foreign keys makes many to many">' + ARROW("cs-d1")
    + '<text x="4" y="14" class="s-mut">one-to-many: key on the "many" side</text>'
    + box(4, 22, 96, 30, "s-box", ["channel"]) + box(190, 22, 126, 30, "s-ok", ["video.channel_id"])
    + '<path d="M188 37H103" class="s-line" marker-end="url(#cs-d1)"/>'
    + '<text x="4" y="76" class="s-mut">one-to-one: the same, plus unique=True</text>'
    + box(4, 84, 96, 30, "s-box", ["user"]) + box(190, 84, 126, 30, "s-ok", ["profile.user_id"])
    + '<path d="M188 99H103" class="s-line" marker-end="url(#cs-d1)"/><text x="145" y="93" text-anchor="middle">unique</text>'
    + '<text x="4" y="138" class="s-mut">many-to-many: a third table, two keys</text>'
    + box(4, 146, 78, 46, "s-box", ["product"]) + box(112, 146, 100, 46, "s-ok", ["supply", "two FKs"]) + box(238, 146, 78, 46, "s-box", ["supplier"])
    + '<path d="M110 169H85" class="s-line" marker-end="url(#cs-d1)"/><path d="M214 169H235" class="s-line" marker-end="url(#cs-d1)"/></svg>';

  var PIPE = '<svg viewBox="0 0 320 190" role="img" aria-label="SQL runs FROM, WHERE, GROUP BY, HAVING, SELECT, ORDER BY in that order">' + ARROW("cs-d2")
    + ["FROM: all rows", "WHERE: drop rows", "GROUP BY: make groups", "HAVING: drop groups", "SELECT: pick columns", "ORDER BY: sort result"]
      .map(function (t, i) { return box(60, 2 + i * 32, 200, 22, i === 1 || i === 3 ? "s-req" : "s-box", [t]) + (i < 5 ? '<path d="M160 ' + (24 + i * 32) + "V" + (33 + i * 32) + '" class="s-line" marker-end="url(#cs-d2)"/>' : ""); }).join("")
    + "</svg>";

  var PEOPLE = "class Student(db.Model):\n    id = db.Column(db.Integer, primary_key=True)\n    name = db.Column(db.String)";

  window.CHEATDATA["db-sql"] = {
    lookup: [
      ["\"which model matches this `CREATE TABLE`\"", "`NOT NULL` → `nullable=False`, `UNIQUE` → `unique=True`", "db-model"],
      ["\"what relationship do the tables share\"", "find the foreign key; unique? third table?", "db-card"],
      ["`relationship`, `backref`, `back_populates`, `uselist`", "object access; ids are `None` until commit", "db-rel"],
      ["`add`, `commit`, \"output after the update\"", "`first()` changes one row, then print all in id order", "db-crud"],
      ["`filter` vs `filter_by`, `and_`", "keywords with `filter_by`; expressions with `filter`", "db-filter"],
      ["\"maximum score\", \"days between two dates\"", "`func.max(c)` then `.scalar()`; subtract dates in Python", "db-agg"],
      ["`GROUP BY`, `HAVING`, `COUNT(*)`", "`WHERE` filters rows, `HAVING` filters groups", "db-group"],
      ["a column that is not grouped, in SQLite", "no error: one row of the group supplies it", "db-sqlite"],
      ["\"function of an index\", \"data in graphs\"", "index speeds lookups; graphs: nodes, edges, paths", "db-index"],
      ["\"which kind of database will you prefer\"", "key lookup → key-value; relations → RDBMS", "db-family"]
    ],
    cards: [
      {
        id: "db-model", concept: ["models-columns"], title: "A model is a table",
        idea: "Each class is one table, and each `db.Column` is one column with its constraints.",
        spot: ["`CREATE TABLE`", "\"mandatory\", \"optional\", \"can be duplicated\"", "`declarative_base()`"],
        code: R`Base = declarative_base()
class Items(Base):
    __tablename__ = 'Items'
    ID = Column(Integer, primary_key=True)
    name = Column(String)`,
        keys: [["\"mandatory\"", "`nullable=False`"], ["\"can be duplicated\"", "leave out `unique`"], ["\"optional\"", "nothing to add: `nullable` is `True` by default"], ["`__tablename__`", "needed with `declarative_base`; with `db.Model` the default is the class name in lower case"]],
        ex: {
          run: "orm", head: ["Statement", "Result"],
          code: "class Employee(db.Model):\n    emp_id = db.Column(db.Integer, primary_key=True)\n    name = db.Column(db.String(255), nullable=False)\n    salary = db.Column(db.Float)",
          steps: [["db.session.add(Employee(name='A')); db.session.commit()", "ok"], ["print(Employee.query.first().salary)", "None"], ["db.session.add(Employee(name='A')); db.session.commit()", "ok"], ["db.session.add(Employee(salary=5)); db.session.commit()", "IntegrityError"]]
        },
        claims: [["Employee.__tablename__", "employee"], ["Employee.query.first().emp_id", "1"]],
        tables: [{ cap: "SQL to SQLAlchemy", head: ["SQL", "Column argument"], rows: [["`PRIMARY KEY`", "`primary_key=True`"], ["`NOT NULL`", "`nullable=False`"], ["`UNIQUE`", "`unique=True`"], ["`FOREIGN KEY`", "`db.ForeignKey('table.column')`"]] }],
        trick: "Check the options in this order: table name, primary key, then `nullable` and `unique` column by column.",
        trap: "A real number is `Float`, not `Integer`; and the table name's spelling and case must match."
      },
      {
        id: "db-card", wide: true, concept: ["cardinality"], title: "Which relationship is it?",
        idea: "The foreign key tells you: it sits on the child, and whether it can repeat decides one or many.",
        spot: ["\"what relationship do the tables share\"", "`ForeignKey('parent.id')`", "\"one parent, many children\""],
        code: R`class Video(db.Model):
    channel_id = db.Column(
        db.ForeignKey('channel.id'))   # table.column
class Channel(db.Model):
    videos = db.relationship('Video')  # Class name`,
        keys: [["`ForeignKey`", "takes the **table** name, lower case: `'channel.id'`"], ["`relationship`", "takes the **class** name: `'Video'`"], ["no key at all", "the tables are not related"]],
        ex: {
          run: "orm", head: ["Statement", "Result"],
          code: "class User(db.Model):\n    id = db.Column(db.Integer, primary_key=True)\nclass Profile(db.Model):\n    id = db.Column(db.Integer, primary_key=True)\n    user_id = db.Column(db.ForeignKey('user.id'),\n                        unique=True)",
          steps: [["db.session.add_all([User(), Profile(user_id=1)]); db.session.commit()", "ok"], ["db.session.add(Profile(user_id=1)); db.session.commit()", "IntegrityError"]]
        },
        svg: KEYS,
        tables: [{ cap: "Read the schema", head: ["You see", "Answer"], rows: [["one foreign key", "one-to-many"], ["foreign key + `unique=True`", "one-to-one"], ["third table with two foreign keys", "many-to-many"]] }],
        trick: "Ignore `relationship()` lines at first: they add no column. Look only for `ForeignKey` and `unique`.",
        trap: "`ForeignKey('Parent.id')` or `relationship('child_table')` mixes up table name and class name."
      },
      {
        id: "db-rel", concept: ["relationship-attrs"], title: "relationship, backref, back_populates",
        idea: "A relationship lets you walk between objects; SQLAlchemy fills the foreign key for you when you link objects.",
        spot: ["`backref='channel'`", "`user1.profile`", "\"ways of creating vid1 that belongs to ch1\""],
        code: R`videos = db.relationship('Video', backref='channel')
# gives ch.videos (a list) and vid.channel

Video(name='x', channel=ch1)   # link the object
Video(name='x', channel_id=1)  # or set the key`,
        keys: [["`backref`", "written once; creates the reverse attribute"], ["`back_populates`", "written on **both** classes, naming each other"], ["`uselist=False`", "one object instead of a list (one-to-one)"], ["`id` before commit", "`None`: the database has not given a number yet"]],
        ex: {
          run: "orm", head: ["Statement", "Result"],
          code: "class User(db.Model):\n    id = db.Column(db.Integer, primary_key=True)\n    posts = db.relationship('Post', backref='author')\nclass Post(db.Model):\n    id = db.Column(db.Integer, primary_key=True)\n    user_id = db.Column(db.ForeignKey('user.id'))",
          steps: [["u = User(); print(u.id)", "None"], ["p = Post(author=u); db.session.add(p); db.session.commit()", "ok"], ["p.user_id", "1"], ["len(u.posts)", "1"], ["u2 = User(); q = Post(user_id=u2.id); db.session.add_all([u2, q]); db.session.commit(); print(q.user_id)", "None"]]
        },
        trick: "To create a linked row, use either the relationship name with an **object** or the key column with a **number**.",
        trap: "`user_id=u1.id` before `commit` copies `None`, so the rows end up unlinked. A past paper's key assumes they are linked."
      },
      {
        id: "db-crud", concept: ["session-crud"], title: "Session: add, commit, update",
        idea: "The session is a to-do list: changes become permanent only at `commit`.",
        spot: ["`db.session.add_all`", "`.filter_by(...).first()` then assign", "\"what will be the output\""],
        code: R`db.session.add(s1)          # queue one
db.session.add_all([s2, s3])
db.session.commit()         # write to the database
s1.first_name = 'Yash'      # change, then commit
db.session.rollback()       # undo the uncommitted`,
        keys: [["`.first()`", "one object (or `None`)"], ["`.all()`", "a list of objects"], ["unique clash", "`commit` raises `IntegrityError`"]],
        ex: {
          run: "orm", head: ["Statement", "Result"], code: PEOPLE,
          steps: [["db.session.add_all([Student(name='Ansh'), Student(name='Ansh')]); db.session.commit()", "ok"], ["s = Student.query.filter_by(name='Ansh').first(); s.name = 'Yash'; db.session.commit()", "ok"], ["[x.name for x in Student.query.all()]", "['Yash', 'Ansh']"]]
        },
        claims: [["db.session.add(Student(name='Z')); db.session.rollback()", "ok"], ["Student.query.count()", "2"], ["print(Student.query.filter_by(name='nobody').first())", "None"]],
        trick: "Write the table down, apply each line, and print rows in id order.",
        trap: "`.first()` updates only the first matching row, even when several rows match."
      },
      {
        id: "db-filter", concept: ["query-filter"], title: "filter_by vs filter",
        idea: "`filter_by` takes plain keywords for equality; `filter` takes comparisons written with the class name.",
        spot: ["\"sales between 5000 and 10000\"", "`and_`", "`filter_by(type='edible', form='solid')`"],
        code: R`P.query.filter_by(type='edible', form='solid')
P.query.filter(P.qty >= 50, P.qty <= 99)   # AND
P.query.filter(and_(P.qty >= 50, P.qty <= 99))
P.query.filter((P.qty >= 50) & (P.qty <= 99))
P.query.filter(or_(P.qty < 5, P.qty > 90))`,
        keys: [["`filter_by`", "`name=value` only, joined by AND"], ["`filter`", "`Class.column` with `== != < >`"], ["`&`", "needs brackets around each comparison"]],
        ex: {
          run: "orm", head: ["Expression", "Result"],
          code: "class Man(db.Model):\n    name = db.Column(db.String, primary_key=True)\n    sales = db.Column(db.Integer)",
          steps: [["db.session.add_all([Man(name='Ram', sales=7800), Man(name='Kit', sales=16700)]); db.session.commit()", "ok"], ["[m.name for m in Man.query.filter(and_(Man.sales >= 5000, Man.sales <= 9000))]", "['Ram']"], ["Man.query.filter_by(name='Kit').first().sales", "16700"], ["Man.query.filter(Man.sales >= 5000 and Man.sales <= 9000)", "TypeError"], ["Man.query.filter_by(Man.sales >= 5000)", "TypeError"]]
        },
        claims: [["len(Man.query.filter((Man.sales >= 5000) & (Man.sales <= 9000)).all())", "1"], ["len(Man.query.filter(or_(Man.sales < 8000, Man.sales > 9000)).all())", "2"], ["Man.query.filter(sales >= 5000)", "NameError"]],
        trick: "Strike out any option with Python `and` / `or`, or a comparison inside `filter_by`.",
        trap: "`filter(sales >= 5000)` without the class name is a `NameError`."
      },
      {
        id: "db-agg", concept: ["aggregates-dates"], title: "Aggregates and dates",
        idea: "Totals are computed by `func` inside a query; date differences are easiest after the rows are back in Python.",
        spot: ["\"print the maximum score\"", "`days_to_fix`", "`.scalar()`"],
        code: R`db.session.query(func.max(E.score)).scalar()

rows = E.query.all()
[(r.id, (r.fixed - r.broken).days) for r in rows]`,
        keys: [["`.scalar()`", "returns the single value, not the query"], ["`func.max/min/sum/count`", "SQL functions"], ["`date - date`", "in Python: a `timedelta`; `.days` is the number"]],
        ex: {
          run: "orm", head: ["Expression", "Result"],
          code: "class Exam(db.Model):\n    id = db.Column(db.Integer, primary_key=True)\n    score = db.Column(db.Integer)\nthree = [Exam(score=s) for s in (57, 98, 83)]",
          steps: [["db.session.add_all(three); db.session.commit()", "ok"], ["db.session.query(func.max(Exam.score)).scalar()", "98"], ["db.session.query.max(Exam.score)", "AttributeError"], ["(date(2024, 1, 10) - date(2024, 1, 1)).days", "9"]]
        },
        claims: [["str(db.session.query(func.max(Exam.score))).startswith('SELECT')", "True"]],
        trick: "No `.scalar()` means you print the query object, not the number.",
        trap: "Subtracting two date columns inside the query does not give days in SQLite."
      },
      {
        id: "db-group", wide: true, concept: ["sql-aggregate"], title: "WHERE, GROUP BY, HAVING",
        idea: "`WHERE` throws away rows before grouping; `HAVING` throws away whole groups after.",
        spot: ["`group by ... having`", "`COUNT(*)` per manufacturer", "\"No_Of_Students\" per course"],
        code: R`SELECT maker, COUNT(*) AS n
FROM p
WHERE cost > 50          -- rows
GROUP BY maker
HAVING COUNT(*) > 1      -- groups
ORDER BY n DESC;`, lang: "sql",
        keys: [["`COUNT(*)`", "rows in the group"], ["`AS n`", "renames the output column"], ["`DESC`", "largest first (default is ascending)"]],
        ex: {
          run: "sql", head: ["Query", "Rows"],
          rows: { name: "p", head: ["maker", "cost"], rows: [["A", 100], ["B", 500], ["A", 200]] },
          steps: [["SELECT maker, COUNT(*) FROM p GROUP BY maker", "A | 2\nB | 1"], ["SELECT maker, COUNT(*) FROM p GROUP BY maker HAVING COUNT(*) > 1", "A | 2"], ["SELECT maker, COUNT(*) FROM p WHERE cost > 150 GROUP BY maker", "A | 1\nB | 1"], ["SELECT maker FROM p ORDER BY cost DESC", "B\nA\nA"]]
        },
        claims: [["SELECT maker FROM p WHERE COUNT(*) > 1", "OperationalError"]],
        svg: PIPE,
        tables: [{ cap: "WHERE vs HAVING", head: ["", "`WHERE`", "`HAVING`"], rows: [["filters", "rows", "groups"], ["runs", "before grouping", "after grouping"], ["`COUNT(*)` allowed", "no", "yes"]] }],
        trick: "Do the six steps on paper in the diagram's order, not in the order written.",
        trap: "Text is printed exactly as stored: `red rose` and `Red rose` are different options."
      },
      {
        id: "db-sqlite", concept: ["sqlite-quirks"], title: "SQLite fills a bare column",
        idea: "SQLite lets you select a column you did not group by, and takes it from one row of each group.",
        spot: ["`select count(ID), Name, color ... group by color`", "\"output of the SQL query in SQLite\""],
        code: R`SELECT COUNT(id), name, color
FROM flowers
GROUP BY color
HAVING COUNT(color) < 2;`, lang: "sql",
        keys: [["bare column", "`name`: not grouped, not aggregated"], ["one-row group", "the value is certain"], ["bigger group", "SQLite does not promise which row"]],
        ex: {
          run: "sql", head: ["Query", "Rows"],
          rows: { name: "flowers", head: ["id", "name", "color"], rows: [[1, "Jasmine", "white"], [2, "Rose", "pink"], [3, "Lily", "pink"], [5, "Red rose", "red"]] },
          steps: [["SELECT COUNT(id), name, color FROM flowers GROUP BY color HAVING COUNT(color) < 2", "1 | Red rose | red\n1 | Jasmine | white"], ["SELECT color, COUNT(*) FROM flowers GROUP BY color", "pink | 2\nred | 1\nwhite | 1"]]
        },
        trick: "Apply `HAVING` first: the groups that survive usually have one row, so the name is obvious.",
        trap: "Do not answer \"error\". Other databases would complain; SQLite does not."
      },
      {
        id: "db-index", concept: ["graph-index"], title: "Indexes and graph data",
        idea: "An index is a sorted lookup that finds rows without reading them all; a graph stores things and the links between them.",
        spot: ["\"primary function of an index\"", "\"data on social networks\"", "\"statements about graphs\""],
        keys: [["index", "faster retrieval; costs extra space and slower writes"], ["node, edge", "a thing, and a link between two things"], ["attributes", "nodes and edges can both carry them"], ["path finding", "a central task in graphs, not a minor one"]],
        ex: {
          concept: true, head: ["Statement", "Verdict"],
          steps: [["An index mainly speeds up data retrieval", "true"], ["An index encrypts sensitive data", "false"], ["Social network data suits a graph", "true"], ["A graph stores data as key-value pairs", "false"]]
        },
        trick: "Index questions: choose the option about speed, even for in-memory databases.",
        trap: "\"Path finding matters less than searching\" is a false statement about graphs."
      },
      {
        id: "db-family", concept: ["db-families"], title: "Choosing a database",
        idea: "Pick the database by the shape of the question you will ask most often.",
        spot: ["\"which kind of database will you prefer\"", "\"quick check whether a user has…\"", "\"students, courses, faculty, relations\""],
        keys: [["RDBMS", "tables, keys, joins, transactions"], ["key-value", "one key → one value, very fast"], ["document", "flexible JSON-like records"], ["graph", "the links are the data"]],
        ex: {
          concept: true, head: ["Need", "Choose"],
          steps: [["Has this student downloaded the hall ticket? yes/no", "key-value store"], ["Enrolments, marks, faculty and courses that reference each other", "RDBMS"], ["Who are my friends' friends?", "graph database"], ["Product records whose fields differ", "document database"]]
        },
        tables: [{ cap: "Examples", head: ["Family", "Products"], rows: [["RDBMS", "PostgreSQL, MySQL, SQLite"], ["Key-value", "Redis, DynamoDB"], ["Document", "MongoDB"], ["Graph", "Neo4j"]] }],
        trick: "\"Very quick way to check one thing per user\" is the key-value cue.",
        trap: "Many related records with integrity needs are relational, even if there are thousands of them."
      }
    ]
  };
})();
