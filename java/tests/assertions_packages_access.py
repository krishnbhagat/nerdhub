#!/usr/bin/env python3
"""Checks behind every program, output, compile error and key of topic packages-access.
01-09: the past questions (bank code, one file per package folder). 31-39: their transfer questions.
101-172: lessons and players. 181-234: prerequisite checks, diagnostics and section quizzes.
301-309: practice. 321-328: topic test. A program of several files is split on its "// File: path" lines.
Run: python3 -I tests/assertions_packages_access.py"""
import os, re, sys
HERE = os.path.dirname(os.path.abspath(__file__))
sys.path.insert(0, HERE)
from javalib import check, eq, main, jdk_lock, run_result, compile_result, compile_error, runs  # noqa: E402
from topiclib import Topic, change, keyed, walk  # noqa: E402
from bank_code_q2 import CODE, OPTIONS  # noqa: E402

T = Topic("packages-access")
HEAD = re.compile(r"(?m)^// File: (\S+)\n")
LETTERS = "ABCDE"


def C(n):
    return "Tpackages_access-%s" % n


def add(*ns):
    def deco(fn):
        for n in ns:
            check(C(n))(fn)
        return fn
    return deco


# ---------------------------------------------------------------- programs of several files
def split(src):
    """{relative path: source} of a program shown as one block"""
    parts = HEAD.split(src)
    if len(parts) == 1:
        return {"Main.java": src}
    assert not parts[0].strip(), "text before the first file: " + parts[0][:60]
    return {p: s for p, s in zip(parts[1::2], parts[2::2])}


def path_of(src, default=None):
    """folder from the package line, file name from the public (or only) type"""
    pkg = re.search(r"(?m)^package\s+([\w.]+);", src)
    pub = re.search(r"(?m)^public\s+(?:class|interface)\s+(\w+)", src) or re.search(r"(?m)^(?:class|interface)\s+(\w+)", src)
    name = default or pub[1]
    return (pkg[1].replace(".", "/") + "/" if pkg else "") + name + ".java"


def F(*srcs):
    out = {}
    for s in srcs:
        named = re.match(r"//(\w+)\.java", s)   # a bank file may name itself in its first line
        p = path_of(s, named[1] if named else None)
        assert p not in out, "two files at " + p
        out[p] = s
    return out


def J(pkg, body, imports=""):
    """one source file: J("a.b", "public class X { }")"""
    return ("package %s;\n" % pkg if pkg else "") + imports + body + "\n"


def caller(pkg, name, stmt, extends="", imports=""):
    """a class whose one method holds one statement; the line carries the marker LINE 1"""
    return J(pkg, "public class %s %s{\n    public void probe() {\n        %s // LINE 1\n    }\n}"
             % (name, "extends %s " % extends if extends else "", stmt), imports)


def good(files):
    return not compile_result(files)["rc"]


def bad(files, at=("LINE 1",)):
    compile_error(files, list(at))


def verdict(files):
    """True when it compiles; False only when every error is on the LINE 1 marker"""
    if good(files):
        return True
    bad(files)
    return False


def out(files, want, cls="Main"):
    runs(files, cls, want)


def prog(sid, title):
    return split(T.code(sid, title))


def block(sid, kind, title=None):
    s = T.section(sid)
    found = [b for b in s["core"] + s.get("deep", []) if b["t"] == kind and (title is None or b.get("title") == title)]
    assert found, "no %s block in %s" % (kind, sid)
    return found[0]


def says(cid, results, marks=None):
    """results: one boolean per choice, computed from the JDK. marks: a piece of text each choice must contain."""
    q = T.q(C(cid))
    eq(len(results), len(q["options"]), "one result per choice")
    if marks:  # written order: apply the same fixed rotation as the data file
        k = sum(map(ord, q["id"])) % len(marks)
        results, marks = results[k:] + results[:k], marks[k:] + marks[:k]
        for text, m in zip(q["options"], marks):
            assert m in text, "choice %r is not about %r" % (text, m)
    eq([LETTERS[i] for i, r in enumerate(results) if r], keyed(q), "stored key of " + q["id"])


def stem_files(q):
    blocks = re.findall(r"```java\n(.*?)\n```", q["stem"], re.S)
    assert blocks, "no java block in " + q["id"]
    src = blocks[0] + "\n"
    return split(src) if HEAD.search(src) else F(src)


def sample(cid):
    return T.q(C(cid))


# ---------------------------------------------------------------- past questions
def bank_files(qid, drop=(), stubs=(), extra=()):
    """the stem's own files, each in its package folder; `drop` comments out marked lines; stubs replace text once"""
    srcs = []
    for s in CODE[qid]:
        if not re.search(r"(?m)^package ", s):
            continue
        for old, new in stubs:
            s = s.replace(old, new)
        for mark in drop:
            s = re.sub(r"(?m)^(.*//\s*%s\s*)$" % mark, r"// removed \1", s)
        srcs.append(s)
    return F(*srcs, *extra)


def lines_question(qid, marks, wrong, key, main_cls, shown, stubs=()):
    """all lines together, then every line alone; the other lines run and print `shown`"""
    compile_error(bank_files(qid, stubs=stubs), ["LINE %s" % m for m in wrong] if all(m.isdigit() for m in marks) else
                  ["unmarked line %s: %s" % x for x in raw_errors(qid, wrong, stubs)])
    for m in marks:
        alone = bank_files(qid, drop=["LINE %s" % k for k in marks if k != m], stubs=stubs)
        eq(verdict_any(alone), m not in wrong, "%s LINE %s alone" % (qid, m))
    rest = bank_files(qid, drop=["LINE %s" % k for k in wrong], stubs=stubs)
    if main_cls:
        runs(rest, main_cls, shown)
    else:
        assert good(rest)
    eq(keyed(T.pyqs[qid]), [key], qid + " key")
    steps = " ".join(T.pyqs[qid]["sol"]["steps"])
    for line in filter(None, shown.split("\n")):
        assert "`%s`" % line in steps, "%s: the steps do not show %r" % (qid, line)


def raw_errors(qid, wrong, stubs):
    """for lettered markers (LINE A): (line number, text) pairs as compile_error reports them"""
    files = bank_files(qid, stubs=stubs)
    got = []
    for s in files.values():
        for n, l in enumerate(s.split("\n"), 1):
            if any(l.rstrip().endswith("LINE %s" % w) for w in wrong):
                got.append((n, l.strip()))
    return got


def verdict_any(files):
    return good(files)


STUB_148 = (("// return Fibonacci(n)", "long a = 0, b = 1; for (int i = 0; i < n; i++) { long t = a + b; a = b; b = t; } return a;"),
            ("// return n1 + n2", "return n1 + n2;"))


def probes_030(qid, name):
    """B and C of the bank, with one caller per method inside each"""
    A = CODE[qid][0]
    calls = {1: "new A().%s();", 2: "new A().%s(1);", 3: "new A().%s(\"x\");", 4: "new A().%s(%s);"}
    res = {}
    for who in "BC":
        for m in (1, 2, 3, 4):
            arg4 = "new java.util.ArrayList<String>()" if name == "getMessage" else "new Object()"
            stmt = calls[m] % ((name, arg4) if m == 4 else name)
            if who == "C":
                stmt = stmt.replace("new A().", "this.")
                c = change(CODE[qid][2], "public class C extends A{\n}",
                           "public class C extends A{\n    public void probe() {\n        %s // LINE 1\n    }\n}" % stmt)
                files = F(A, c)
            else:
                b = change(CODE[qid][1], "public class B {\n}",
                           "public class B {\n    public void probe() {\n        %s // LINE 1\n    }\n}" % stmt)
                files = F(A, b)
            res[who, m] = files
    return res


@add("01")
def p01():
    q = "640653352030"
    res = probes_030(q, "getShow")
    got = {k: verdict(f) for k, f in res.items()}
    eq([m for m in (1, 2, 3, 4) if got["B", m]], [2, 3, 4], "B reaches")
    # from C the String call compiles, but it runs the Object method
    eq([m for m in (1, 2, 3, 4) if got["C", m]], [2, 3, 4], "C calls that compile")
    A, c = CODE[q][0], CODE[q][2]
    c = change(c, "public class C extends A{\n}", "public class C extends A{\n    public static void main(String[] args) {\n        new C().getShow(\"x\");\n    }\n}")
    runs(F(A, c), "com.pack2.C", "Show with Object param")
    assert "`Show with Object param`" in " ".join(T.pyqs[q]["sol"]["steps"])
    eq(keyed(T.pyqs[q]), ["B"], q)


@add("02")
def p02():
    q = "640653690148"
    compile_error(bank_files(q, stubs=STUB_148), ["LINE 1", "LINE 3"])
    for m in "123":
        drop = ["LINE %s" % k for k in "123" if k != m]
        stubs = STUB_148
        files = bank_files(q, drop=drop, stubs=stubs)
        # the removed lines declare fib and val, which later lines read: give them a value
        files = {p: s.replace("// removed         long fib", "long fib = 0; //").replace("// removed         long sum", "long sum = 0; //")
                 .replace("// removed         long val", "long val = 0; //") for p, s in files.items()}
        eq(good(files), m == "2", "LINE %s alone" % m)
    files = {p: s for p, s in bank_files(q, stubs=STUB_148).items()}
    files["test/Test1.java"] = change(change(files["test/Test1.java"], "this.getFibonacci(i)", "0"), "c.add(3, 4)", "0")
    runs(files, "test.Test1", "Fibonacci Sum: 4")
    eq(keyed(T.pyqs[q]), ["A"], q)


@add("03")
def p03():
    lines_question("640653771170", "1234", "12", "C", "com.pack2.B", "Display methodThree\nDisplay methodFour")


@add("04")
def p04():
    lines_question("640653854259", "ABCD", "AB", "C", "com.automobile.Car", "Accelerating\nBraking")


@add("05")
def p05():
    lines_question("6406531173272", "1234", "12", "D", None, "")


@add("06")
def p06():
    q = "6406531338643"
    lines_question(q, "123", "23", "D", "logistics.app.FleetManager", "Truck-Delivery-204")


@add("07")
def p07():
    q = "6406532035148"
    stub = (("// Constructor to initialize instance variables", "public Word() { }"),)
    lines_question(q, "123", "2", "B", "analysis.LinguistTest", "Syllables: 3\nHello", stubs=stub)
    compile_error(bank_files(q), ["LINE 2"])


@add("08")
def p08():
    q = "640653586837"
    res = probes_030(q, "getMessage")
    got = {k: verdict(f) for k, f in res.items()}
    b = [m for m in (1, 2, 3, 4) if got["B", m]]
    c = [m for m in (1, 2, 3, 4) if got["C", m]]
    eq((b, c), ([2, 3, 4], [2, 4]), "reachable methods")
    claim = {"A": ("B", [1, 2, 4]), "B": ("C", [2, 3, 4]), "D": ("B", [2, 3, 4]), "E": ("C", [2, 4])}
    right = [L for L, (who, ms) in claim.items() if {"B": b, "C": c}[who] == ms]
    eq(sorted(right), keyed(T.pyqs[q]), q)


@add("09")
def p09():
    q = "640653352029"
    college, dance, test = CODE[q][0], CODE[q][1], CODE[q][2]
    want = CODE[q][3].rstrip("\n")
    got = []
    for L, v in OPTIONS[q].items():
        filled = change(test, "******CODE BLOCK******", v[0].strip().replace("\n", "\n        "))
        files = F(college, dance, filled)
        eq(sorted(files), ["college/Student.java", "dance/Student.java", "pack3/Test.java"], "two folders")
        r = run_result(files, "pack3.Test")
        note = T.pyqs[q]["sol"]["optionNotes"][L]
        if r["compiled"]:
            eq(r["out"].rstrip("\n"), want, L)
            eq(note["outcome"], "RUN_OK", L)
            for line in want.split("\n"):
                assert "`%s`" % line in note["why"], "note %s lacks %r" % (L, line)
            got.append(L)
        else:
            eq(note["outcome"], "COMPILE_ERROR", L)
            assert "cannot find symbol" in r["err"], r["err"][:300]
    eq(got, keyed(T.pyqs[q]), q)


# ---------------------------------------------------------------- transfers
def tr(qid):
    return T.pyqs[qid]["sol"]["transfer"]


def tr_check(n):
    q = T.q(C(n)) if False else None
    return q


def transfer(n, qid):
    def deco(fn):
        def run():
            t = tr(qid)
            eq(t["asserts"], [C(n)], "transfer check id")
            fn(t)
        check(C(n))(run)
        return fn
    return deco


def pick(t, results):
    eq(len(results), len(t["options"]), "one result per choice")
    eq([LETTERS[i] for i, r in enumerate(results) if r], keyed(t), "transfer key")


def tblocks(t):
    return [b + "\n" for b in re.findall(r"```java\n(.*?)\n```", t["stem"], re.S)]


@transfer("31", "640653352030")
def t31(t):
    oven = tblocks(t)[0]
    res = []
    for text in t["options"]:
        stmt = text.strip("`")
        res.append(verdict(F(oven, caller("cafe", "Baker", stmt, extends="kiln.Oven"))))
    pick(t, res)
    probe = J("cafe", "public class Baker extends kiln.Oven {\n    public static void main(String[] args) {\n        new Baker().heat(\"flat\");\n    }\n}")
    marked = change(oven, "protected void heat(Object any) { }", "protected void heat(Object any) { System.out.println(\"object\"); }")
    runs(F(marked, probe), "cafe.Baker", "object")


@transfer("32", "640653690148")
def t32(t):
    base = stem_files(t)
    res = []
    for stmt in ("int a = c.total();", "int b = c.raw();", "base.Meter m = c; int d = m.total();"):
        main2 = J("lab", "public class Main2 {\n    public static void main(String[] args) {\n        Counter c = new Counter();\n        %s // LINE 1\n    }\n}" % stmt)
        res.append(verdict({**base, "lab/Main2.java": main2}))
    pick(t, res)
    for text, key in zip(t["options"], ("c.total()", "c.raw()", "m.total()")):
        assert key in text


@transfer("33", "640653771170")
def t33(t):
    base = stem_files(t)
    res = []
    for word in ("public", "protected", "", "private"):
        files = dict(base)
        files["farm/Hive.java"] = change(files["farm/Hive.java"], "/* LEVEL */", word)
        res.append(good(files))
    pick(t, res)


@transfer("34", "640653854259")
def t34(t):
    base = stem_files(t)
    bad(base, ["LINE 2"])
    eq([o for o in t["options"] if o == "Only `LINE 2`"], [t["options"][LETTERS.index(keyed(t)[0])]], "key text")


@transfer("35", "6406531173272")
def t35(t):
    base = stem_files(t)
    bad(base, ["LINE 1", "LINE 2", "LINE 3"])
    eq(t["key"], 3, "number of errors")


@transfer("36", "6406531338643")
def t36(t):
    base = stem_files(t)
    res = []
    for text in t["options"]:
        expr = text.strip("`")
        files = dict(base)
        files["fleet/run/Yard.java"] = change(files["fleet/run/Yard.java"], "Cart c = new Barrow();",
                                              "Cart c = new Barrow();\n        Object o = %s; // LINE 1" % expr)
        res.append(verdict(files))
    pick(t, res)


@transfer("37", "6406532035148")
def t37(t):
    base = stem_files(t)
    res = []
    for text in t["options"]:
        files = dict(base)
        files["radio/Player.java"] = change(files["radio/Player.java"], "Song s = p;", "Song s = p;\n        %s // LINE 1" % text.strip("`"))
        res.append(verdict(files))
    pick(t, res)


@transfer("38", "640653586837")
def t38(t):
    crane = tblocks(t)[0]
    near = good(F(crane, caller("dock", "Near", "lift(null);", extends="Crane")))
    far = good(F(crane, caller("port", "Far", "lift(null);", extends="dock.Crane")))
    r = compile_result(F(crane, caller("dock", "Near", "lift(null);", extends="Crane")))
    assert "ambiguous" in r["err"], r["err"][:300]
    pick(t, [far and not near, near and not far, near and far, not near and not far])


@transfer("39", "640653352029")
def t39(t):
    main_src = tblocks(t)[0]
    badge = lambda p: J(p, "public class Badge {\n    public String toString() { return \"%s\"; }\n}" % p)
    res = []
    for text in t["options"]:
        files = {**F(badge("gym"), badge("club")), "Main.java": change(main_src, "/* IMPORTS */", text.strip("`"))}
        r = run_result(files, "Main")
        res.append(bool(r["compiled"] and r["out"].strip() == "gym club"))
    pick(t, res)


# ---------------------------------------------------------------- section 1: packages and imports
PASS_C = J("cinema", "public class Pass {\n    public String show() { return \"film at 7\"; }\n}")
PASS_R = J("rail", "public class Pass {\n    public String show() { return \"train at 9\"; }\n}")


def main_with(body, imports="", pkg="", cls="Main", extra=""):
    return J(pkg, "public class %s {\n    public static void main(String[] args) {\n        %s // LINE 1\n    }\n}\n%s" % (cls, body, extra), imports)


@add("101")
def c101():
    drum = J("music", "public class Drum { }")
    res = []
    for stmt in ("music.Drum d = new music.Drum();", "Drum d = new Drum();", "Drum d = new music.Drum();"):
        res.append(verdict({**F(drum), "Main.java": main_with(stmt)}))
    says(101, res, ["music.Drum d", "Drum d = new Drum", "Drum d = new music.Drum"])


@add("102")
def c102():
    out(prog("pa-packages", "Two classes called Pass"), "film at 7\ntrain at 9\ncinema.Pass")


@add("103")
def c103():
    files = prog("pa-packages", "Screen and Pass")
    out(files, "screen 2\ntrain at 9")
    p = block("pa-packages", "player")
    eq([f["metrics"][2]["value"] for f in p["frames"]], ["none yet"] * 3 + ["`cinema.Screen`", "`rail.Pass`"], "player classes")


@add("104")
def c104():
    ex = block("pa-packages", "ex", "One import, one full name")
    out(split(ex["code"]), "film at 7, train at 9")


def one_import():
    return split(block("pa-packages", "ex", "One import, one full name")["code"])


@add("105")
def c105():
    files = one_import()
    files["Main.java"] = change(files["Main.java"], "import cinema.Pass;", "import cinema.Pass;\nimport rail.Pass; // LINE 1")
    err = compile_result(files)["err"]
    assert re.search(r"Main\.java:2: error: a type with the same simple name is already defined", err), err[:400]


@add("106")
def c106():
    files = one_import()
    files["Main.java"] = change(change(files["Main.java"], "import cinema.Pass;", "import cinema.*;\nimport rail.*;"),
                                "Pass a = new Pass();", "Pass a = new Pass(); // LINE 1")
    bad(files)
    assert "ambiguous" in compile_result(files)["err"]


@add("107")
def c107():
    files = one_import()
    m = change(files["Main.java"], "import cinema.Pass;\n", "")
    files["Main.java"] = change(m, "Pass a = new Pass();", "cinema.Pass a = new cinema.Pass();")
    out(files, "film at 7, train at 9")


@add("108")
def c108():
    ex = block("pa-packages", "ex", "Your own package against a star")
    out(split(ex["code"]), "desk visitor\ntrain at 9", cls="desk.Main")


@add("109")
def c109():
    files = F(J("farm", "public class Barn { }"), J("farm.tools", "public class Rake { }"))
    use = "import farm.*;\n"
    bad({**files, "Main.java": main_with("Rake r = new Rake();", use)})
    assert good({**files, "Main.java": main_with("farm.tools.Rake r = new farm.tools.Rake(); Barn b = new Barn();", use)})


@add("110")
def c110():
    loose = "public class Loose { }\n"
    named = J("named", "public class User {\n    Object o = new Loose(); // LINE 1\n}")
    bad({"Loose.java": loose, **F(named)})
    bad({"Loose.java": loose, **F(J("named", "public class User { }", "import Loose; // LINE 1\n"))})


@add("111")
def c111():
    ym = block("pa-packages", "yourMove")
    res = []
    for ch in ym["choices"]:
        res.append(verdict({**F(PASS_C, PASS_R), "Main.java": main_with(ch.strip("`"), "import cinema.Pass;\n")}))
    eq(res, [i == ym["key"] for i in range(len(res))], "yourMove names")


@add("112")
def c112():
    b = block("pa-packages", "contrast")
    for side, want in (("left", True), ("right", False)):
        files = {**F(PASS_C, PASS_R), "Main.java": main_with("Pass p = new Pass();", b[side]["code"] + "\n")}
        eq(verdict(files), want, side)


# ---------------------------------------------------------------- section 2: access levels
def matrix(mod):
    """[same class, same package, subclass elsewhere (own object), unrelated elsewhere] for a field with this modifier"""
    vault = J("bank", "public class Vault {\n    %s int gold;\n    int self() { return gold; }\n}" % mod)
    guard = caller("bank", "Guard", "int g = new Vault().gold;")
    safe = caller("town", "SafeVault", "int g = this.gold;", extends="bank.Vault")
    tour = caller("town", "Tourist", "int g = new bank.Vault().gold;")
    return [good(F(vault))] + [verdict(F(vault, x)) for x in (guard, safe, tour)]


ROWS = {"private": [1, 0, 0, 0], "no modifier": [1, 1, 0, 0], "protected": [1, 1, 1, 0], "public": [1, 1, 1, 1]}


@add("121")
def c121():
    for mod, row in ROWS.items():
        eq(matrix("" if mod == "no modifier" else mod), [bool(x) for x in row], mod)
    p = block("pa-levels", "player")
    for i, (mod, row) in enumerate(ROWS.items()):
        f = p["frames"][i]
        eq(f["sync"]["items"][i]["cells"], ["`%s`" % mod] + ["yes" if x else "no" for x in row], "player row " + mod)
        eq(f["metrics"][1]["value"], "%d of 4" % sum(row), "player count " + mod)
    t = block("pa-levels", "table", "The access table")
    eq([[c.split(",")[0] for c in r[1:]] for r in t["rows"]], [["yes" if x else "no" for x in row] for row in ROWS.values()], "table")
    # the four classes printed above the picture, with each modifier in turn
    shown = prog("pa-levels", "Four callers of one field")
    assert "int gold" in shown["bank/Vault.java"].split("\n")[2]
    for mod, row in ROWS.items():
        files = dict(shown)
        files["bank/Vault.java"] = change(files["bank/Vault.java"], "public int gold",
                                          ("" if mod == "no modifier" else mod + " ") + "int gold")
        for path, allowed in zip(("bank/Guard.java", "town/SafeVault.java", "town/Tourist.java"), row[1:]):
            one = {"bank/Vault.java": files["bank/Vault.java"], path: files[path]}
            eq(good(one), bool(allowed), "%s %s" % (mod, path))


@add("122")
def c122():
    out(prog("pa-levels", "A locker and its clerk"), "true\nL2 / 3 / Om")


def outside():
    return split(block("pa-levels", "ex", "Which lines are rejected")["code"])


@add("123")
def c123():
    compile_error(outside(), ["LINE 2", "LINE 3", "LINE 4"])
    h = block("pa-levels", "handTrace")
    eq([r[1] for r in h["given"]], ["ok", "CE", "CE", "CE"], "handTrace table")
    eq(h["key"], ["ok", "CE", "CE", "CE"], "handTrace key")


READS = "b.owner + b.floor + b.tag + b.pin"


def moved_reads(cls):
    """the four reads inside Clerk or Locker"""
    files = outside()
    del files["Main.java"]
    method = ("\n    public void four(Locker b) {\n        System.out.println(b.owner); // LINE 1\n        System.out.println(b.floor); // LINE 2\n"
              "        System.out.println(b.tag);   // LINE 3\n        System.out.println(b.pin);   // LINE 4\n    }\n}\n")
    p = "bank/%s.java" % cls
    files[p] = files[p].rstrip()[:-1] + method
    return files


@add("124")
def c124():
    compile_error(moved_reads("Clerk"), ["LINE 4"])


@add("125")
def c125():
    assert good(moved_reads("Locker"))


@add("126")
def c126():
    files = outside()
    files["bank/Locker.java"] = change(files["bank/Locker.java"], "    String tag;", "    public String tag;")
    compile_error(files, ["LINE 2", "LINE 4"])


@add("127")
def c127():
    files = split(block("pa-levels", "ex", "The overload that is not there")["code"])
    out(files, "number\nanything")
    inside = {"studio/Mixer.java": files["studio/Mixer.java"],
              "studio/Main.java": "package studio;\n" + files["Main.java"].replace("import studio.Mixer;\n", "")}
    out(inside, "number\npreset", cls="studio.Main")
    alone = dict(files)
    alone["studio/Mixer.java"] = change(alone["studio/Mixer.java"], "public String set(Object any) { return \"anything\"; }", "")
    assert not good(alone)


def hidden():
    return prog("pa-levels", "A class kept inside its package")


@add("128")
def c128():
    out(hidden(), "5")


@add("129")
def c129():
    files = hidden()
    files["Main.java"] = change(files["Main.java"], "System.out.println(new Shelf().peek());", "System.out.println(new lab.Recipe().grams); // LINE 1")
    bad(files)
    for word in ("private", "protected"):
        bad({"lab/Top.java": "package lab;\n" + word + " class Top { } // LINE 1\n"})
    bad({"lab/Other.java": "package lab;\npublic class Named { } // LINE 1\n"})


@add("130")
def c130():
    b = block("pa-levels", "contrast")
    for side, want in (("left", False), ("right", True)):
        base = J("bank", "public class Base {\n    %s\n}" % b[side]["code"])
        sub = caller("town", "Sub", "int f = this.floor;", extends="bank.Base")
        eq(verdict(F(base, sub)), want, side + " outside")
        assert good(F(base, caller("bank", "Near", "int f = new Base().floor;")))


# ---------------------------------------------------------------- section 3: protected
PLANT = J("garden", "public class Plant {\n    protected String water() { return \"water\"; }\n}")
ROSE_E = J("yard", "public class Rose extends garden.Plant { }")


@add("141")
def c141():
    cases = [F(PLANT, caller("yard", "Rose", "super.water();", extends="garden.Plant")),
             F(PLANT, J("yard", "public class Rose extends garden.Plant {\n    void f(Rose other) {\n        other.water(); // LINE 1\n    }\n}")),
             F(PLANT, J("yard", "public class Rose extends garden.Plant {\n    void f(garden.Plant p) {\n        p.water(); // LINE 1\n    }\n}")),
             F(PLANT, ROSE_E, caller("yard", "Visitor", "new Rose().water();")),
             F(PLANT, ROSE_E, caller("garden", "Keeper", "new yard.Rose().water();"))]
    got = ["compiles" if verdict(f) else "error" for f in cases]
    p = block("pa-protected", "player")
    eq([f["metrics"][2]["value"] for f in p["frames"]], got, "player verdicts")
    eq([r["cells"][2] for r in p["frames"][-1]["sync"]["items"]], got, "player strip")


@add("142")
def c142():
    out(prog("pa-protected", "Rose uses what it inherits"), "water 15, water 15, water 15\nwater 10")


def fourrefs():
    return split(block("pa-protected", "ex", "Four references, inside Rose")["code"])


@add("143")
def c143():
    compile_error(fourrefs(), ["LINE 1", "LINE 4"])


@add("144")
def c144():
    files = fourrefs()
    rose = files["yard/Rose.java"]
    method = rose[rose.index("    public void check"):rose.rindex("}")]
    files["yard/Rose.java"] = rose.replace(method, "")
    files["yard/Climber.java"] = change(files["yard/Climber.java"], "public class Climber extends Rose { }",
                                        "import garden.Plant;\n\npublic class Climber extends Rose {\n" + method + "}")
    compile_error(files, ["LINE 1", "LINE 2", "LINE 4"])


@add("145")
def c145():
    files = fourrefs()
    rose = files.pop("yard/Rose.java").replace("package yard;", "package garden;").replace("import garden.Plant;", "import yard.Climber;\nimport yard.Tulip;")
    files["garden/Rose.java"] = rose
    files["yard/Climber.java"] = change(files["yard/Climber.java"], "package yard;", "package yard;\n\nimport garden.Rose;")
    assert good(files), compile_result(files)["err"]


@add("146")
def c146():
    files = fourrefs()
    files["yard/Rose.java"] = change(files["yard/Rose.java"], "    public void check", "    protected String water() { return \"rose\"; }\n    public void check")
    compile_error(files, ["LINE 1", "LINE 4"])


@add("147")
def c147():
    out(split(block("pa-protected", "ex", "A neighbour of the parent")["code"]), "plant watered")


@add("148")
def c148():
    plant = J("garden", "public class Plant {\n    protected static String kind() { return \"plant\"; }\n}")
    rose = J("yard", "public class Rose extends garden.Plant {\n    public static void main(String[] args) {\n        System.out.println(garden.Plant.kind());\n    }\n}")
    out(F(plant, rose), "plant", cls="yard.Rose")
    bad(F(plant, caller("yard", "Visitor", "garden.Plant.kind();")))


@add("149")
def c149():
    base = J("garden", "public class Plant {\n    protected Plant() { }\n}")
    ok_ = J("yard", "public class Rose extends garden.Plant {\n    public Rose() { super(); }\n}")
    assert good(F(base, ok_))
    bad(F(base, caller("yard", "Rose", "Object p = new garden.Plant();", extends="garden.Plant")))


@add("150")
def c150():
    ym = block("pa-protected", "yourMove")
    start = J("yard", "import garden.Plant;\npublic class Rose extends Plant {\n    String copy(Plant p) {\n        return p.water(); // LINE 1\n    }\n}")
    bad(F(PLANT, start))
    fixes = [change(start, "copy(Plant p)", "copy(Rose p)"), change(start, "    String copy", "    public String copy"),
             change(start, "import garden.Plant;", "import garden.Plant;\nimport garden.Plant;")]
    eq([good(F(PLANT, f)) for f in fixes], [i == ym["key"] for i in range(3)], "yourMove protected")


@add("151")
def c151():
    b = block("pa-protected", "contrast")
    for side, want in (("left", True), ("right", False)):
        rose = J("yard", "import garden.Plant;\npublic class Rose extends Plant {\n    %s // LINE 1\n}" % b[side]["code"])
        eq(verdict(F(PLANT, rose)), want, side)


# ---------------------------------------------------------------- section 4: static type
def parcel():
    return prog("pa-static", "Parcel and Crate")


def parcel_main(stmt, files=None):
    files = dict(files or parcel())
    files["Main.java"] = main_with("depot.Crate c = new depot.Crate(); post.Parcel p = c;\n        " + stmt)
    return files


@add("161")
def c161():
    for name, path in (("in Parcel", "post/Parcel.java"), ("in Crate", "depot/Crate.java")):
        levels = {m: lv for lv, m in re.findall(r"(public|protected|private) (?:String|int) (kind|weigh|seal)\(\)", parcel()[path])}
        shown = next(x for x in block("pa-static", "player")["frames"][0]["canvas"]["stack"] if x["frame"] == name)["vars"]
        eq(shown, levels, "declared levels " + name)
    runs(parcel_main("System.out.println(p.kind() + \" \" + c.weigh());"), "Main", "crate 30")
    p = block("pa-static", "player")
    eq([f["metrics"][2]["value"] for f in p["frames"]], ["none yet", "`p.kind()`", "`crate`", "error", "`30`"], "player metrics")


@add("162")
def c162():
    out(parcel(), "crate\ncrate 30 wax\n30 tape")
    bad(parcel_main("p.weigh();"))


@add("163")
def c163():
    out(parcel(), "crate\ncrate 30 wax\n30 tape")


def gate():
    return split(block("pa-static", "ex", "Which view is refused")["code"])


def gate_lines(files, keep):
    """Main with only the marked lines in `keep`"""
    files["Main.java"] = "\n".join(l for l in files["Main.java"].split("\n")
                                   if "// LINE" not in l or l.strip()[-1] in keep)
    return files


@add("164")
def c164():
    compile_error(gate(), ["LINE 2", "LINE 4"])
    out(gate_lines(gate(), "13"), "beep\n7 riders")


@add("165")
def c165():
    files = gate_lines(gate(), "2")
    files["metro/Beeps.java"] = change(files["metro/Beeps.java"], "String beep(); }", "String beep(); String count(); }")
    out(files, "7 riders")


@add("166")
def c166():
    files = gate_lines(gate(), "4")
    files["metro/Turnstile.java"] = change(files["metro/Turnstile.java"], "String reset()", "public String reset()")
    out(files, "reset")


@add("167")
def c167():
    files = gate_lines(gate(), "")
    files["metro/Turnstile.java"] = change(files["metro/Turnstile.java"], 'public String beep() { return "beep"; }',
                                           'String beep() { return "beep"; } // LINE 1')
    bad(files)


def stamp():
    return split(block("pa-static", "ex", "A method that was never overridden")["code"])


@add("168")
def c168():
    out(stamp(), "blue\nred")


@add("169")
def c169():
    files = stamp()
    files["depot/RedStamp.java"] = change(files["depot/RedStamp.java"], "public String ink()", "@Override public String ink() // LINE 1\n   ")
    assert not good(files)
    other = stamp()
    other["Main.java"] = change(other["Main.java"], "System.out.println(new RedStamp().ink());", "System.out.println(s.ink()); // LINE 1")
    bad(other)


@add("170")
def c170():
    h = block("pa-static", "handTrace")
    got = ["ok" if verdict(parcel_main(r[0] + ";")) else "CE" for r in h["given"]]
    eq(got, h["key"], "handTrace Parcel")
    eq([r[1] for r in h["given"]], got, "handTrace table")


@add("171")
def c171():
    b = block("pa-static", "contrast")
    for side, want in (("left", False), ("right", True)):
        files = parcel()
        files["Main.java"] = main_with(b[side]["code"].replace("\n", " "), "import depot.Crate;\nimport post.Parcel;\n")
        eq(verdict(files), want, side)


def override(parent, child, same):
    p = J("one", "public class Base {\n    %s void m() { }\n}" % parent)
    c = J("one" if same else "two", "public class Kid extends one.Base {\n    @Override %s void m() { } // LINE 1\n}" % child)
    return F(p, c)


@add("172")
def c172():
    lv = ["private", "", "protected", "public"]
    eq([good(override("public", x, False)) for x in lv], [False, False, False, True], "public parent")
    eq([good(override("protected", x, False)) for x in lv], [False, False, True, True], "protected parent")
    eq([good(override("", x, True)) for x in lv], [False, True, True, True], "package parent, same package")
    for parent, same in (("", False), ("private", True)):
        for x in lv:
            assert not good(override(parent, x, same)), "@Override must fail: nothing is overridden"
            plain = {k: v.replace("@Override ", "") for k, v in override(parent, x, same).items()}
            assert good(plain), "a new method may use any level: " + x


# ---------------------------------------------------------------- prerequisite checks, diagnostics, quizzes
def runs_one(src, want):
    runs({"Main.java": src}, "Main", want)


@add("181")
def c181():
    files = {"Main.java": main_with("System.out.println(1);\n        int x = \"no\";").replace("// LINE 1", "")}
    r = run_result(files, "Main")
    assert not r["compiled"], "must not compile"
    says(181, [not r["compiled"], False, False], ["Nothing", "before", "except"])


@add("182")
def c182():
    runs_one("class Bear { }\nclass Cub extends Bear { }\npublic class Main {\n    public static void main(String[] a) { System.out.println(Cub.class.getSuperclass().getSimpleName()); }\n}\n", "Bear")
    eq(sample(182)["key"], "True")


@add("183")
def c183():
    runs_one("class Pet { String call() { return \"pet\"; } }\nclass Cat extends Pet { String call() { return \"cat\"; } }\npublic class Main {\n    public static void main(String[] a) { Pet p = new Cat(); System.out.print(p.call()); }\n}\n", "cat")
    says(183, [True, False, False], ["cat", "pet", "compile"])


@add("201")
def c201():
    slip = J("shop.billing", "public class Slip { }")
    runs({**F(slip), "Main.java": main_with("System.out.println(new shop.billing.Slip().getClass().getName());")}, "Main", "shop.billing.Slip")
    says(201, [True, False, False], ["shop.billing.Slip", "billing.Slip", "Slip"])


PENS = [J("red", "public class Pen {\n    public String toString() { return \"red\"; }\n}\n"),
        J("blue", "public class Pen {\n    public String toString() { return \"blue\"; }\n}\n")]


@add("202")
def c202():
    files = {**F(*PENS), **F(J("red", "public class Cap { }")),
             "Main.java": main_with("Cap c = new Cap();", "import red.*;\nimport blue.*;\n")}
    ok_ = good(files)
    says(202, [ok_, not ok_, not ok_], ["compiles", "second", "both"])


@add("203")
def c203():
    runs({**F(*PENS), "Main.java": main_with("System.out.println(new Pen());", "import red.Pen;\nimport blue.*;\n")}, "Main", "red")
    says(203, [True, False, False], ["red.Pen", "blue.Pen", "ambiguous"])


@add("204")
def c204():
    runs_one("public class Main {\n    public static void main(String[] a) { System.out.println(Math.abs(-3)); }\n}\n", "3")
    eq(sample(204)["key"], "False")


@add("211")
def c211():
    depot = J("store", "public class Depot {\n    int stock;\n}")
    near = verdict(F(depot, caller("store", "Near", "int s = new Depot().stock;")))
    far = verdict(F(depot, caller("away", "Far", "int s = new store.Depot().stock;")))
    says(211, [near and not far, not near, far], ["package `store`", "Only `Depot`", "anywhere"])


@add("212")
def c212():
    eq(matrix("protected"), [True, True, True, False], "protected row")
    sibling = F(PLANT, caller("yard", "Rose", "new garden.Plant().water();", extends="garden.Plant"))
    assert not verdict(sibling), "a subclass has a condition"
    says(212, [True, False, False], ["declaring class", "All subclasses", "Only subclasses"])


@add("213")
def c213():
    eq(matrix(""), [True, True, False, False], "package row")
    says(213, [True, False, False], ["Row 3", "Row 2", "Row 1"])


@add("214")
def c214():
    good_words = [w for w in ("private", "", "protected", "public") if matrix(w) == [True, True, True, False]]
    eq(good_words, [sample(214)["key"]], "the one level with that set")


@add("215")
def c215():
    coin = "class Coin {\n    private int weight = 3;\n    int read(Coin other) { return other.weight; }\n}\npublic class Main {\n    public static void main(String[] a) { System.out.println(new Coin().read(new Coin())); }\n}\n"
    runs_one(coin, "3")
    eq(sample(215)["key"], "False")


@add("221")
def c221():
    r = verdict(F(PLANT, ROSE_E, caller("yard", "Stranger", "new Rose().water();")))
    says(221, [not r, r, r], ["No", "is a `Rose`", "both classes"])


TOY = J("shop", "public class Toy {\n    public void spin() { }\n    protected void fold() { }\n    void glue() { }\n    private void cut() { }\n}")


@add("222")
def c222():
    res = [verdict(F(TOY, caller("park", "Kite", "this.%s();" % m, extends="shop.Toy"))) for m in ("spin", "fold", "glue", "cut")]
    says(222, res, ["public", "protected", "Package-private", "private"])


@add("223")
def c223():
    kite = J("park", "public class Kite extends shop.Toy { }")
    child = caller("park", "Child", "Kite k = new Kite(); k.fold();")
    assert not verdict(F(TOY, kite, child))
    a = verdict(F(TOY, J("park", "public class Kite extends shop.Toy {\n    @Override\n    protected void fold() { }\n}"), child))
    b = verdict(F(TOY, kite, caller("park", "Child", "Kite k = new Kite(); k.fold();", imports="import shop.Toy;\n")))
    c = verdict(F(TOY, kite, caller("park", "Child", "shop.Toy k = new Kite(); k.fold();")))
    says(223, [a, b, c], ["declares its own", "imports", "Toy k"])


@add("224")
def c224():
    res = []
    for t in ("Stunt", "Kite", "shop.Toy"):
        kite = J("park", "public class Kite extends shop.Toy {\n    void f(%s x) {\n        x.fold(); // LINE 1\n    }\n}" % t)
        res.append(verdict(F(TOY, kite, J("park", "public class Stunt extends Kite { }"))))
    says(224, res, ["Stunt", "Kite k", "Toy t"])


@add("225")
def c225():
    r = verdict(F(PLANT, caller("yard", "Maker", "new garden.Plant().water();")))
    eq(sample(225)["key"], "True" if r else "False")


def par_child(plevel, ctype="public", stmt="", pkg_child="two"):
    p = J("one", "public class Base {\n    %s void m() { }\n}" % plevel)
    c = J(pkg_child, "public class Kid extends one.Base {\n    @Override\n    %s void m() { }\n}" % ctype)
    return F(p, c, caller("three", "User", stmt))


@add("231")
def c231():
    r = verdict(par_child("protected", "public", "one.Base p = new two.Kid(); p.m();"))
    says(231, [not r, r, False], ["rejected", "accepted, because", "run time"])


@add("232")
def c232():
    as_parent = verdict(par_child("protected", "public", "one.Base x = new two.Kid(); x.m();"))
    as_child = verdict(par_child("protected", "public", "two.Kid x = new two.Kid(); x.m();"))
    says(232, [not as_parent and as_child, False, False], ["written type", "with `new`", "`main`"])


@add("233")
def c233():
    res = []
    for text in sample(233)["options"]:
        head = text.strip("`")
        cyc = J("one", "public class Cycle {\n    protected String ride() { return \"c\"; }\n}")
        bike = J("two", "public class Bike extends one.Cycle {\n    @Override\n    %s { return \"b\"; } // LINE 1\n}" % head)
        res.append(verdict(F(cyc, bike)))
    says(233, res)


def typed_run(cid):
    q = sample(cid)
    files = stem_files(q)
    r = run_result(files, "Main")
    assert r["compiled"] and not r["rc"], r.get("err")
    eq(r["out"].rstrip("\n"), q["key"], "stored key")


@add("234")
def c234():
    typed_run(234)


# ---------------------------------------------------------------- practice
@add("301")
def c301():
    base = F(J("zoo", "public class Owl { }"), J("zoo.night", "public class Bat { }"))
    res = [verdict({**base, "Main.java": main_with(t.strip("`"), "import zoo.*;\n")}) for t in sample(301)["options"]]
    says(301, res)


@add("302")
def c302():
    import subprocess, tempfile
    with tempfile.TemporaryDirectory() as d:
        os.makedirs(os.path.join(d, "src"))
        with open(os.path.join(d, "src", "Brush.java"), "w") as f:
            f.write("package art.paint;\npublic class Brush { }\n")
        subprocess.run(["javac", "-J-Dapple.awt.UIElement=true", "-proc:none", "-d", os.path.join(d, "out"), os.path.join(d, "src", "Brush.java")], check=True, capture_output=True)
        res = [os.path.isfile(os.path.join(d, t.strip("`"))) for t in sample(302)["options"]]
    says(302, res)


def cups(imports):
    def cup(p):
        return J(p, "public class Cup {\n    public String toString() { return \"%s\"; }\n}" % p)
    r = run_result({**F(cup("tea"), cup("coffee")), "Main.java": main_with("System.out.println(new Cup());", imports)}, "Main")
    return bool(r["compiled"] and r["out"].strip() == "coffee")


@add("303")
def c303():
    res = []
    for t in sample(303)["options"]:
        stmts = [s for s in re.findall(r"`(import [^`]+)`", t)]
        res.append(cups("\n".join(stmts) + "\n"))
    says(303, res)


@add("304")
def c304():
    def lamp(p):
        return J(p, "public class Lamp {\n    public String toString() { return \"%s\"; }\n}" % p)
    m = main_with("System.out.println(new Lamp());", "import away.Lamp;\n", pkg="home")
    runs({**F(lamp("away"), lamp("home")), "home/Main.java": m}, "home.Main", "away")
    says(304, [True, False, False], ["away.Lamp", "home.Lamp", "ambiguous"])


@add("305")
def c305():
    glue = J("kit", "class Glue { }")
    user = J("home", "public class User { }", "import kit.Glue; // LINE 1\n")
    bad(F(glue, user))
    says(305, [True, False, False], ["Compilation error", "can be used", "only when run"])


def rack(call):
    r = J("gym", "public class Rack {\n    void a() { }\n    protected void b() { }\n    public void c() { }\n}")
    return F(r, caller("gym", "Coach", "new Rack().%s();" % call))


@add("306")
def c306():
    res = [verdict(rack(m)) for m in "abc"]
    says(306, res + [res == [False, False, True]], ["a()", "b()", "c()", "None"])


@add("307")
def c307():
    tool = J("shed", "public class Tool {\n    protected void oil() { System.out.println(\"oiled\"); }\n}")
    saw = J("shop", "public class Saw extends shed.Tool { }")

    def bench(stmt, imports=""):
        return J("shop", "public class Bench {\n    public static void main(String[] args) {\n        %s // LINE 1\n    }\n}" % stmt, imports)
    saw2 = J("shop", "public class Saw extends shed.Tool {\n    public void service() { oil(); }\n}")
    runs(F(tool, saw2, bench("new Saw().service();")), "shop.Bench", "oiled")
    b = verdict(F(tool, saw, bench("((shed.Tool) new Saw()).oil();")))
    c = verdict(F(tool, saw, bench("new Saw().oil();", "import shed.Tool;\n")))
    says(307, [True, b, c], ["service", "((Tool)", "imports"])


@add("308")
def c308():
    got = []
    for var, obj in (("one.Base", "one.Base"), ("one.Base", "two.Kid"), ("two.Kid", "two.Kid")):
        got.append(verdict(par_child("protected", "public", "%s v = new %s(); v.m();" % (var, obj))))
    claims = [False, True, True]
    wrong = [g != c for g, c in zip(got, claims)]
    says(308, [wrong[1], wrong[0], wrong[2]], ["Row 2", "Row 1", "Row 3"])


@add("309")
def c309():
    typed_run(309)


# ---------------------------------------------------------------- topic test
@add("321")
def c321():
    res = [verdict(F(J("bank", "public class Vault {\n    %s int gold;\n}" % w), caller("town", "Tourist", "int g = new bank.Vault().gold;")))
           for w in ("public", "protected", "")]
    says(321, [res == [True, False, False], res[1], res[2]], ["`public` only", "`protected`", "no modifier"])


@add("322")
def c322():
    lake = J("lake", "public class Boat {\n    public String toString() { return \"lake\"; }\n}")
    own = J("shore", "public class Main {\n    public static void main(String[] args) { System.out.println(new Boat()); }\n}\nclass Boat {\n    public String toString() { return \"shore\"; }\n}", "import lake.*;\n")
    runs({**F(lake), "shore/Main.java": own}, "shore.Main", "shore")
    says(322, [True, False, False], ["shore.Boat", "lake.Boat", "ambiguous"])


BELL = J("hall", "public class Bell {\n    protected void toll() { }\n}")


@add("323")
def c323():
    res = [verdict(F(BELL, caller("tower", "Chime", t.strip("`"), extends="hall.Bell", imports="import hall.Bell;\n"))) for t in sample(323)["options"]]
    qual = F(BELL, J("tower", "public class Chime extends hall.Bell {\n    void f() {\n        new hall.Bell().toll(); // LINE 1\n    }\n}"))
    k = next(i for i, t in enumerate(sample(323)["options"]) if "new Bell()" in t)
    res[k] = verdict(qual)   # the same statement, written in a method of Chime without any import
    says(323, res)


@add("324")
def c324():
    chime = J("tower", "public class Chime extends hall.Bell { }")
    r = verdict(F(BELL, chime, caller("hall", "Ringer", "new tower.Chime().toll();")))
    says(324, [r, not r, not r], ["It compiles", "not a subclass", "another package"])


@add("325")
def c325():
    form = J("doc", "public class Form {\n    protected String code() { return \"f\"; }\n}")
    visa = J("gate", "public class Visa extends doc.Form {\n    @Override\n    public String code() { return \"v\"; }\n}")
    res = []
    for t in sample(325)["options"]:
        user = J("desk", "import doc.Form;\nimport gate.Visa;\npublic class User {\n    void f() {\n        Form f = new Visa();\n        String s = %s; // LINE 1\n    }\n}" % t.strip("`"))
        res.append(verdict(F(form, visa, user)))
    says(325, res)


@add("326")
def c326():
    root = J("soil", "public class Root {\n    void a() { }\n    private void b() { }\n    protected void c() { }\n    public void d() { }\n}")
    stem = J("air", "public class Stem extends soil.Root {\n    void f() {\n        this.a(); // LINE 1\n        this.b(); // LINE 2\n        this.c(); // LINE 3\n        this.d(); // LINE 4\n    }\n}")
    bad(F(root, stem), ["LINE 1", "LINE 2"])
    eq(sample(326)["key"], 2)


@add("327")
def c327():
    base = F(J("east", "public class Map { }"), J("west", "public class Map { }"))
    res = []
    for stmt, extra in (("west.Map m = new west.Map();", ""), ("Map m = new west.Map();", ""), ("Map m = new Map();", "import west.Map;\n")):
        files = {**base, "Main.java": J("", "public class Main {\n    public static void main(String[] args) {\n        %s\n    }\n}" % stmt, "import east.Map;\n" + extra)}
        res.append(good(files))
    says(327, res, ["west.Map m", "Map m = new west.Map", "import west.Map"])


@add("328")
def c328():
    radio = J("air", "public class Radio {\n    public void tune(long f) { System.out.println(\"long\"); }\n    void tune(int f) { System.out.println(\"int\"); }\n}")
    runs({**F(radio), "Main.java": main_with("new air.Radio().tune(5);")}, "Main", "long")
    says(328, [True, False, False], ["`long`", "Compilation error", "`int`"])


if __name__ == "__main__":
    main()
