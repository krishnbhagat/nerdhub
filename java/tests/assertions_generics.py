#!/usr/bin/env python3
"""Checks behind every program, output, compile error, erased descriptor and key of topic generics.
01-23: the past questions (bank code). 31-53: their transfer questions. 101-268: lessons, quizzes, practice, test.
Run: python3 -I tests/assertions_generics.py"""
import os, re, subprocess, sys, tempfile
HERE = os.path.dirname(os.path.abspath(__file__))
sys.path.insert(0, HERE)
import javalib  # noqa: E402
from javalib import check, eq, main, jdk_lock, run_result, compile_result, compile_error, erases_to  # noqa: E402
from topiclib import Topic, change, ok, fails, boom, wrap, stem_code, stdout, keyed, ticks  # noqa: E402
from bank_code_q2 import CODE, OPTIONS  # noqa: E402
from pyqcases import split_public, one  # noqa: E402

T = Topic("generics")


def C(n):
    return "Tgenerics-%02d" % n


def add(n):
    def deco(fn):
        return check(C(n))(fn)
    return deco


def good(src):
    r = compile_result({"Main.java": src})
    return not r["rc"]


def compiles(src):
    javalib.compiles({"Main.java": src})


# ---------------------------------------------------------------- javap helpers
def members(files, cls):
    """{member name: sorted erased descriptors} of one class, from `javap -s -p`"""
    def make():
        with tempfile.TemporaryDirectory() as d:
            d = os.path.realpath(d)
            javalib._write(d, files)
            rc, err = javalib._compile(d, files)
            if rc:
                return {"rc": rc, "out": err}
            p = subprocess.run(["javap", "-s", "-p", "-cp", "out", cls], cwd=d, capture_output=True, text=True, timeout=30)
            return {"rc": p.returncode, "out": p.stdout + p.stderr}
    r = javalib._cached(["members", files, cls], make)
    assert not r["rc"], r["out"][:600]
    lines, out = r["out"].split("\n"), {}
    for i, line in enumerate(lines[:-1]):
        if "descriptor:" in lines[i + 1] and "static {}" not in line:
            m = re.search(r"([\w$.]+)\(", line) or re.search(r"([\w$]+);\s*$", line)
            out.setdefault(m[1].split(".")[-1], []).append(lines[i + 1].split("descriptor:")[1].strip())
    return {k: sorted(v) for k, v in out.items()}


def desc(decl, name, header="class Probe", imports="import java.util.*;\nimport java.io.*;\n"):
    """erased descriptors of method `name` written as `decl` (a header without body) inside `header`"""
    src = imports + header + " {\n    " + decl + " { throw null; }\n}\n"
    return members({"Main.java": src}, "Probe")[name]


def declfails(decl, header="class Probe", msg=None):
    r = compile_result({"Main.java": "import java.util.*;\n" + header + " {\n    " + decl + " { throw null; }\n}\n"})
    assert r["rc"], "compiled: " + decl
    if msg:
        assert msg in r["err"], r["err"][:500]


def letters(q, pred, want=None):
    """pred(choice text, joined backtick code) must be true for exactly the keyed choices"""
    got = [L for L, o in zip("ABCDE", q["options"]) if pred(o, " ".join(ticks(o)))]
    eq(got, keyed(q), "choices that satisfy the question (%s)" % q.get("id", q["stem"][:60]))


# ---------------------------------------------------------------- past questions: erasure
STUB = "throw new UnsupportedOperationException();"


def stubbed(code):
    """the stated assumption: every body that holds only a comment also throws, so non-void methods compile"""
    return re.sub(r"(?m)^([ \t]+)(//.*)$", lambda m: m[1] + m[2] + "\n" + m[1] + STUB, code)


def erasure(n, qid, cls, expected, match, flagged=False):
    def fn():
        jdk_lock()
        q = T.pyqs[qid]
        imp = "import java.util.*;\n" if flagged else ""
        base_files = {cls + ".java": imp + stubbed(CODE[qid][0])}
        if flagged:
            bare = compile_result({cls + ".java": stubbed(CODE[qid][0])})
            assert bare["rc"] and "class List" in bare["err"], "expected the missing import to be an error"
        base = members(base_files, cls)
        for name, d in expected.items():
            eq(base[name], [d], "%s %s descriptor" % (qid, name))
            erases_to(base_files, cls, name, d)
        got = []
        for L, blocks in OPTIONS[qid].items():
            f = {cls + ".java": imp + stubbed(blocks[0])}
            r = compile_result(f)
            note = q["sol"]["optionNotes"][L].get("outcome")
            if r["rc"]:
                eq(note, "COMPILE_ERROR", "%s %s must be marked as a compile error" % (qid, L))
                assert "cannot find symbol" in r["err"], r["err"][:400]
            else:
                eq(note, None, "%s %s compiles, so it carries no outcome" % (qid, L))
                m = members(f, cls)
                if all(m.get(k) == base[k] for k in expected):
                    got.append(L)
        eq(got, match, "%s choices whose descriptors equal the compiled class" % qid)
        assert keyed(q)[0] in got, "key is not among the matching choices"
        eq(q["tag"], "[FLAG]" if flagged else "[DERIVED]", "tag")
        if flagged:
            for L in got:
                assert "List<" in OPTIONS[qid][L][0], "a matching choice would be exact"
            assert "(%s)" % "Ljava/util/List;" in q["sol"]["steps"][-2] + q["sol"]["verify"], "raw List output is not shown"
    add(n)(fn)


Z, N_, O_, CM = "Ljava/lang/", "Ljava/lang/Number;", "Ljava/lang/Object;", "Ljava/lang/Comparable;"
erasure(1, "640653352020", "ArrayOperations", {"min": "([%s)%s" % (CM, CM), "sum": "([%s)%s" % (N_, N_), "count": "([%s)I" % O_}, ["C"])
erasure(2, "640653586829", "Example", {"sortArray": "([%s)V" % CM, "elementDisplay": "([%s)V" % O_, "sum": "(Ljava/util/List;)%s" % N_}, ["B"], True)
erasure(3, "640653690141", "ListOperations", {"countOccurrences": "([%s%s)I" % (O_, O_), "sort": "([%s)V" % CM}, ["B"])
erasure(4, "640653771167", "ArrayUtils", {"max": "([%s)%s" % (CM, CM), "avg": "([%s)%s" % (N_, N_), "count": "([%s)I" % O_}, ["C"])
erasure(5, "640653854256", "ArrayOperations", {"reverse": "([%s)V" % O_, "sum": "([%s)D" % N_}, ["A"])
erasure(6, "6406531173280", "MarksExample", {"calculateSum": "([%s)V" % N_, "displayMarks": "([%s)V" % O_, "calculateAverage": "(Ljava/util/List;)D"}, ["B"], True)
erasure(8, "6406531338640", "GenericExample", {"compareValues": "(%s%s)Z" % (CM, CM), "printValues": "([%s)V" % O_, "sumValues": "(Ljava/util/List;)D"}, ["B", "D"], True)


def clash(n, qid, without1, without2):
    def fn():
        jdk_lock()
        src = CODE[qid][0]
        compile_error({"Test.java": src}, ["LINE 2"], "is already defined")
        lines = src.split("\n")
        for num, out in ((1, without1), (2, without2)):
            i = next(k for k, s in enumerate(lines) if s.endswith("// LINE %d" % num))
            assert lines[i + 2].strip() == "}"
            javalib.runs({"Test.java": "\n".join(lines[:i] + lines[i + 3:])}, "Test", out)
        eq(keyed(T.pyqs[qid]), ["C"], "key")
        assert OPTIONS[qid]["D"][0].rstrip() not in (without1, without2)
    add(n)(fn)


clash(7, "6406531338637", "Double Number: 42.0\nDouble Number: 21.0\nValue: Java", "Number: 21.0\nNumber: 10.5\nValue: Java")
clash(9, "6406532035150", "Sensor gain: 20.0\nSensor gain: 8.4\nCommand: MOVE_FORWARD", "Motor torque: 10.0\nMotor torque: 4.2\nCommand: MOVE_FORWARD")


def container(n, qid, cls, out):
    def fn():
        jdk_lock()
        javalib.runs({cls + ".java": CODE[qid][0]}, cls, out)
        q = T.pyqs[qid]
        right = [L for L, b in OPTIONS[qid].items() if b and b[0].rstrip() == out]
        eq(right, keyed(q), "choice equal to the output")
        why = q["sol"]["optionNotes"][right[0]]["why"]
        for line in out.split("\n"):
            assert "`%s`" % line in why
    add(n)(fn)


container(10, "640653771164", "Test", "Drawing a Circle\nShape not found")
container(11, "640653854253", "TestGarage", "Starting a Car\nVehicle not found")

# ---------------------------------------------------------------- past questions: headers
SPLIT = ("640653690139", "640653771168")


def header_files(qid, label, pattern, subs, mainname):
    src = CODE[qid][0]
    for a, b in subs:
        assert a in src, (qid, a)
        src = src.replace(a, b)
    assert len(re.findall(pattern, src)) == 1, (qid, pattern)
    chosen = OPTIONS[qid][label][0].strip()
    src = re.sub(pattern, lambda m: chosen + " /* LINE 9 */", src)
    if qid in SPLIT:
        head, rest = src.split("\n", 1)
        eq(head, "import java.util.*;", "first line")
        return {k: head + "\n" + v for k, v in split_public(rest).items()}
    return one(mainname, src)


def stub(call, body):
    return ("// invokes method %s()\n        // to print the value of %s" % call, body)


def headers(n, qid, pattern, want, errors, subs=(), mainname="Test"):
    """errors[L] = text javac must report for a wrong choice"""
    def fn():
        jdk_lock()
        q = T.pyqs[qid]
        got = []
        for _, added in subs:   # the stub shown on the page is the stub used here
            for line in added.split("\n"):
                assert line.strip() in q["assumed"], "%s: stub line not shown on the page: %s" % (qid, line.strip())
        for L in OPTIONS[qid]:
            r = run_result(header_files(qid, L, pattern, subs, mainname), mainname)
            note = q["sol"]["optionNotes"][L]
            if r["compiled"]:
                assert not r["rc"] and not r["timeout"], r.get("err", "timeout")
                eq(javalib._norm(r["out"]), want, "%s %s output" % (qid, L))
                eq(note.get("outcome"), "RUN_OK", "%s %s outcome" % (qid, L))
                for line in want.split("\n"):
                    assert "`%s`" % line in note["why"], "%s %s: note lacks %r" % (qid, L, line)
                got.append(L)
            else:
                eq(note.get("outcome"), "COMPILE_ERROR", "%s %s outcome" % (qid, L))
                assert errors[L] in r["err"], "%s %s: %r not in\n%s" % (qid, L, errors[L], r["err"][:600])
        eq(got, keyed(q), "%s key" % qid)
    add(n)(fn)


INC = "incompatible types"
BOUNDS = "inference variable T has incompatible bounds"
SYN = "illegal start of type"
headers(12, "6406532035146", r"// FUNCTION HEADER for function printCredits", "3.0\n4.0\n2.5\n3.5", {"A": INC, "B": INC, "D": INC})
headers(13, "640653352021", r"//LINE 1", "true", {"C": "class T", "D": "method sum()"})
headers(14, "640653352022", r"____LINE 1____", "2.0,4.0", {"B": INC, "D": "not within bounds"})
headers(15, "640653586830", r"// FUNCTION HEADER for function printSalary", "12000.0\n2000.0\n13000.0\n1200.0", {"A": INC, "D": INC})
headers(16, "640653586832", r"// LINE 1: FUNCTION HEADER", "72.0", {"A": SYN, "C": BOUNDS}, [
    ("// Constructor\n    // method paymentCharges() that returns 5% of payAmount", "XPay(double a) { payAmount = a; }\n    public double paymentCharges() { return payAmount * 0.05; }"),
    ("// Constructor\n    // method paymentCharges() that returns 6% of payAmount", "YPay(double a) { super(a); }\n    public double paymentCharges() { return payAmount * 0.06; }"),
    stub(("paymentCharges", "highest payment charge"), "double best = 0;\n        for (PaymentApp x : p) { best = Math.max(best, x.paymentCharges()); }\n        System.out.println(best);")])
SCORE = [("// Constructor\n    // method getScore() that returns score of Student", "Student(int s) { score = s; }\n    public int getScore() { return score; }"),
         stub(("getScore", "highest score"), "int best = 0;\n        for (Scorable x : items) { best = Math.max(best, x.getScore()); }\n        System.out.println(best);")]
GOAL_BODY = stub(("getGoals", "highest goals"), "int best = 0;\n        for (GoalScorer x : players) { best = Math.max(best, x.getGoals()); }\n        System.out.println(best);")
GOAL_METHODS = ("// Constructor\n    // method getGoals() that returns goals", "Player(int g) { goals = g; }\n    public int getGoals() { return goals; }")


def _split_needed(qid, subs, label="B"):
    f = header_files(qid, label, r"// LINE 1: FUNCTION HEADER", subs, "Test")
    joined = "import java.util.*;\n" + "".join(v.replace("import java.util.*;\n", "") for v in f.values())
    r = compile_result({"Test.java": joined})
    assert r["rc"] and "should be declared in a file named" in r["err"], r["err"][:400]


headers(17, "640653690139", r"// LINE 1: FUNCTION HEADER", "92", {"A": SYN, "C": BOUNDS}, SCORE)
headers(19, "640653771168", r"// LINE 1: FUNCTION HEADER", "123", {"A": SYN, "C": BOUNDS},
        [("private double goals;", "private int goals;"), GOAL_METHODS, GOAL_BODY])
_h17, _h19 = javalib.CHECKS[C(17)], javalib.CHECKS[C(19)]


def _c17():
    _h17()
    _split_needed("640653690139", SCORE)


def _c19():
    _h19()
    _split_needed("640653771168", [("private double goals;", "private int goals;"), GOAL_METHODS, GOAL_BODY])
    f = header_files("640653771168", "B", r"// LINE 1: FUNCTION HEADER", [("// Constructor\n    // method getGoals() that returns goals", "Player(int g) { goals = g; }\n    public int getGoals() { return goals; }"), GOAL_BODY], "Test")
    r = compile_result(f)
    assert r["rc"] and "possible lossy conversion from double to int" in r["err"], r["err"][:400]


javalib.CHECKS[C(17)], javalib.CHECKS[C(19)] = _c17, _c19
headers(18, "640653690142", r"// FUNCTION HEADER for function printPrice", "1.3\n1.2\n2.3\n5.6", {"A": INC, "B": INC, "D": INC})
headers(20, "640653854257", r"// LINE X: FUNCTION HEADER", "8", {"A": SYN, "C": BOUNDS},
        [stub(("performAct", "the most impressive act"), "int best = 0;\n        for (Performer x : performers) { best = Math.max(best, x.performAct()); }\n        System.out.println(best);")], "TalentShow")
headers(21, "6406531173269", r"// FUNCTION HEADER for function findMax", "23.0\n23.4", {"A": "class T", "D": INC},
        [("// Prints the maximum element of the set", "double best = Double.NEGATIVE_INFINITY;\n        for (Number n : s) { best = Math.max(best, n.doubleValue()); }\n        System.out.println(best);")])
headers(22, "6406531173275", r"ARG", "203,500", {"B": INC, "D": "not within bounds"})
headers(23, "6406531338649", r"// FUNCTION HEADER for function printEmployeeNames", "Rohan, Arjun, Karthik, Diya,", {"C": INC, "D": INC}, mainname="Company")

# ---------------------------------------------------------------- transfers
@add(31)
def t31():
    jdk_lock()
    want = ["([%s)%s" % (N_, N_)]
    letters(T.q(C(31)), lambda o, c: desc(c, "biggest") == want)


@add(32)
def t32():
    q = T.q(C(32))
    d = desc("<T extends CharSequence> void index(java.util.Map<T, Integer> m, T key)", "index")
    eq(d, ["(Ljava/util/Map;Ljava/lang/CharSequence;)V"], "descriptor")
    eq(q["key"], "Map, CharSequence", "key")


@add(33)
def t33():
    d = desc("<E extends Comparable<E> & java.io.Serializable> E top(E[] a)", "top")
    eq(d, ["([%s)%s" % (CM, CM)], "descriptor")
    q = T.q(C(33))
    eq(keyed(q), ["A"])
    for L, o in zip("ABC", q["options"][:3]):
        eq(desc(ticks(o)[0], "top") == d, L == "A", o)
    declfails(ticks(q["options"][3])[0])


@add(34)
def t34():
    src = {"Main.java": "class Box<T extends Number> {\n    static <T> T pick(T x) { return x; }\n    T keep;\n}\n"}
    m = members(src, "Box")
    eq(m["pick"], ["(%s)%s" % (O_, O_)], "pick")
    eq(m["keep"], [N_], "keep")
    eq(keyed(T.q(C(34))), ["A"])


@add(35)
def t35():
    eq(desc("<N extends Long> double mean(N[] xs)", "mean"), ["([Ljava/lang/Long;)D"])
    eq(T.q(C(35))["key"], "Long")


@add(36)
def t36():
    want = desc("void merge(java.util.List a, Number[] b)", "merge")
    letters(T.q(C(36)), lambda o, c: desc(c, "merge") == want)


@add(37)
def t37():
    q = T.q(C(37))
    out = stdout(stem_code(q))
    eq(out, "int num obj", "output")
    eq([ticks(o)[0] for o in q["options"] if ticks(o) and ticks(o)[0] == out], [ticks(q["options"][0])[0]])
    eq(keyed(q), ["A"])


@add(38)
def t38():
    src = "import java.util.*;\npublic class Main {\n    <T extends Number> double total(List<T> v) { return 0; }\n    double total(List<String> v) { return 0; }\n    public static void main(String[] a) { }\n}\n"
    fails(src, "double total(List<String> v)", msg="name clash")
    eq(keyed(T.q(C(38))), ["A"])


@add(39)
def t39():
    q = T.q(C(39))
    src = stem_code(q)
    fails(src, "// LINE 2", msg="is already defined")
    got = []
    for L, n in zip("ABC", (1, 2, 3)):
        p = "\n".join(s for s in src.split("\n") if "// LINE %d" % n not in s)
        if good(p) and stdout(p) == "u o":
            got.append(L)
    eq(got, keyed(q))
    eq(stdout("\n".join(s for s in src.split("\n") if "// LINE 2" not in s)), "n o")
    assert not good("\n".join(s for s in src.split("\n") if "// LINE 3" not in s))


@add(40)
def t40():
    q = T.q(C(40))
    eq(stdout(stem_code(q)), q["key"])


KENNEL = "class Animal { }\nclass Dog extends Animal { }\nclass Cat extends Animal { }\nclass Kennel<T extends Animal> { void admit(T pet) { } }\n"


@add(41)
def t41():
    fails(wrap("Kennel<Dog> k = new Kennel<>();\n        k.admit(new Cat());", KENNEL), "k.admit(new Cat());")
    eq(keyed(T.q(C(41))), ["A"])


@add(42)
def t42():
    base = "class Snack { }\nclass Chip extends Snack { }\n"

    def prog(call):
        return base + "public class Main {\n    static void show(java.util.List<? extends Snack> s) { }\n    public static void main(String[] a) {\n        " + call + "\n    }\n}\n"
    letters(T.q(C(42)), lambda o, c: not good(prog(c)))


@add(43)
def t43():
    def prog(h):
        return "interface Priced { int price(); }\npublic class Main {\n    " + h + " {\n        return item.price() * 2;\n    }\n    public static void main(String[] a) { }\n}\n"
    letters(T.q(C(43)), lambda o, c: good(prog(c)))


@add(44)
def t44():
    fails("class Reading<T extends Number> {\n    T value;\n    void take(Reading<?> r) { this.value = r.value; }\n}\npublic class Main { public static void main(String[] a) { } }\n",
          "this.value = r.value", msg="incompatible types")
    compiles("class Reading<T extends Number> {\n    Number value(Reading<?> r) { return null; }\n}\n")
    eq(keyed(T.q(C(44))), ["A"])


@add(45)
def t45():
    def prog(h):
        return "class Staff { }\npublic class Main {\n    " + h + " {\n        lst.add(new Staff());\n    }\n    public static void main(String[] a) {\n        hire(new java.util.ArrayList<Staff>());\n    }\n}\n"
    letters(T.q(C(45)), lambda o, c: good(prog(c)))


@add(46)
def t46():
    src = "interface Vehicle { }\nclass Truck implements Vehicle { }\npublic class Main {\n    static <T extends Truck> void load(T[] a) { }\n    public static void main(String[] x) {\n        Vehicle[] fleet = new Truck[2];\n        load(fleet);\n    }\n}\n"
    fails(src, "load(fleet);")
    eq(keyed(T.q(C(46))), ["A"])


@add(47)
def t47():
    src = "interface Greeter { }\nclass Robot implements Greeter { }\nclass Person implements Greeter { }\n"
    boom(wrap("Greeter[] g = new Robot[1];\n        g[0] = new Person();", src), "ArrayStoreException")
    eq(keyed(T.q(C(47))), ["A"])


@add(48)
def t48():
    base = "class Fruit { }\nclass Apple extends Fruit { }\npublic class Main {\n    static void use(%s x) { }\n    public static void main(String[] a) {\n        java.util.List<Apple> apples = new java.util.ArrayList<>();\n        use(apples);\n    }\n}\n"

    def pred(o, c):
        r = compile_result({"Main.java": base % c})
        return bool(r["rc"]) and "List<Apple> cannot be converted to List<Fruit>" in r["err"]
    letters(T.q(C(48)), pred)


@add(49)
def t49():
    src = "interface Scorer { }\nclass Striker implements Scorer { }\npublic class Main {\n    static void top(java.util.List<Scorer> s) { }\n    public static void main(String[] a) {\n        top(new java.util.ArrayList<Striker>());\n    }\n}\n"
    fails(src, "top(new java.util.ArrayList<Striker>());", msg="incompatible types")
    eq(keyed(T.q(C(49))), ["A"])


@add(50)
def t50():
    q = T.q(C(50))
    eq(stdout(stem_code(q)), str(q["key"]))


@add(51)
def t51():
    def prog(c):
        return "public class Main {\n    static <T extends Number> void grow(java.util.Set<T> s, T extra) {\n        " + c + "\n    }\n    public static void main(String[] a) { }\n}\n"
    letters(T.q(C(51)), lambda o, c: good(prog(c)))


@add(52)
def t52():
    def prog(t):
        return ("class Score<T extends Number> {\n    T n;\n    Score(T n) { this.n = n; }\n    double diff(" + t + " o) { return n.doubleValue() - o.n.doubleValue(); }\n}\n"
                "public class Main {\n    public static void main(String[] a) {\n        System.out.println(new Score<Integer>(5).diff(new Score<Double>(1.5)));\n    }\n}\n")
    letters(T.q(C(52)), lambda o, c: good(prog(c)))
    ok(prog("Score<?>"), "3.5")


@add(53)
def t53():
    def prog(c):
        return "class Staff { }\nclass Intern extends Staff { }\npublic class Main {\n    static <T extends Staff> void roll(java.util.List<T> l) { }\n    public static void main(String[] a) {\n        " + c + "\n    }\n}\n"
    letters(T.q(C(53)), lambda o, c: not good(prog(c)))


# ---------------------------------------------------------------- helpers for the lessons
def S(sid, title):
    return T.code(sid, title)


def block(sid, kind, title=None):
    s = T.section(sid)
    return next(b for b in s["core"] + s.get("deep", []) if b["t"] == kind and (title is None or b.get("title") == title))


def stdin_classes(src, extra):
    return change(src, "public class Main {", extra + "\npublic class Main {")


def in_class(member, header="public class Main", before="", imports="import java.util.*;\n"):
    return imports + before + header + " {\n    " + member + "\n}\n"


# ---------------------------------------------------------------- lesson 1: declaring
@add(101)
def l101():
    letters(T.section("gn-params")["diagnostic"], lambda o, c: good(in_class(c + " { }")))


@add(102)
def l102():
    boom(S("gn-params", "The Object parcel"), "ClassCastException", "packed")


@add(103)
def l103():
    ok(S("gn-params", "A parcel with a label"), "SOCKS")


@add(104)
def l104():
    fails(change(S("gn-params", "A parcel with a label"), 'p.put("socks");', 'p.put("socks");\n        p.put(42);'), "p.put(42);")


@add(105)
def l105():
    p = S("gn-params", "A parcel with a label")
    p = change(p, "Parcel<String> p", "Parcel<Integer> p")
    p = change(p, 'p.put("socks");', "p.put(42);")
    p = change(p, "String s = p.take();\n        System.out.println(s.toUpperCase());", "System.out.println(p.take() + 1);")
    ok(p, "43")


@add(106)
def l106():
    r = compile_result({"Main.java": change(S("gn-params", "A parcel with a label"), "Parcel<String> p", "Parcel<int> p")})
    assert r["rc"] and "required: reference" in r["err"], r["err"][:500]


@add(107)
def l107():
    ok(S("gn-params", "A method with its own letter"), "3\n7")


@add(108)
def l108():
    ok(S("gn-params", "Three letters, three scopes"), "row:5\nok")


def shelf(member):
    return change(S("gn-params", "Three letters, three scopes"), "    T top;", "    T top;\n    " + member)


@add(109)
def l109():
    fails(shelf("static T spare;"), "static T spare;", msg="static context")


@add(110)
def l110():
    fails(shelf("static void drop(T x) { }"), "static void drop(T x)", msg="static context")


@add(111)
def l111():
    compiles(shelf("static <T> void drop(T x) { }"))


@add(112)
def l112():
    ok(S("gn-params", "A bound unlocks a method"), "800")


@add(113)
def l113():
    b = block("gn-params", "contrast")
    pre = "interface Weighable { int grams(); }\n"
    compiles(in_class(b["left"]["code"], before=pre))
    r = compile_result({"Main.java": in_class(b["right"]["code"], before=pre)})
    assert r["rc"] and "method grams()" in r["err"], r["err"][:400]


@add(114)
def l114():
    r = compile_result({"Main.java": in_class("static void f(T x) { }")})
    assert r["rc"] and "cannot find symbol" in r["err"] and "class T" in r["err"], r["err"][:400]


@add(115)
def l115():
    m = "static <T> T pick(T a, T b) { return a; }\n    static void use() { %s }"
    compiles(in_class(m % 'pick(1, "a");'))
    assert not good(in_class(m % 'String r = pick(1, "a");'))


@add(116)
def l116():
    ok(S("gn-params", "Naming the type argument"), "hiyo")


@add(117)
def l117():
    letters(T.q(C(117)), lambda o, c: good("class Vault<K> {\n    K key;\n    " + c + "\n}\n"))


@add(118)
def l118():
    letters(T.q(C(118)), lambda o, c: good(in_class(c + " { return a.length() >= b.length() ? a : b; }")))


@add(119)
def l119():
    compiles("class A<T> { static <T> T keep(T v) { return v; } }\n")
    eq(T.q(C(119))["key"], "True")


# ---------------------------------------------------------------- lesson 2: erasure
@add(120)
def l120():
    ok(S("gn-erasure", "Two lists, one class"), "true\nArrayList")


@add(121)
def l121():
    eq(desc("<T extends CharSequence> void log(T msg)", "log"), ["(Ljava/lang/CharSequence;)V"])
    eq(keyed(T.section("gn-erasure")["diagnostic"]), ["C"])


@add(122)
def l122():
    m = members({"Main.java": S("gn-erasure", "Jar before erasure")}, "Jar")
    eq(m["value"], [N_])
    eq(m["get"], ["()" + N_])
    eq(m["set"], ["(%s)V" % N_])
    eq(m["first"], ["(Ljava/util/List;)" + O_])
    eq(m["larger"], ["(%s%s)%s" % (CM, CM, CM)])


def tray(header="class Tray<T>", extra=""):
    src = S("gn-erasure", "Erase a tray")
    src = change(src, "class Tray<T>", header)
    if extra:
        src = change(src, "void fill(T[] cups)", "void fill(T[] cups, %s)" % extra)
    return members({"Main.java": src}, "Tray")


@add(123)
def l123():
    m = tray()
    eq(m["cup"], [O_])
    eq(m["peek"], ["()" + O_])
    eq(m["width"], ["(Ljava/lang/CharSequence;)I"])
    eq(m["fill"], ["([%s)V" % O_])


@add(124)
def l124():
    m = tray("class Tray<T extends Number>")
    eq(m["peek"], ["()" + N_])
    eq(m["fill"], ["([%s)V" % N_])
    eq(m["width"], tray()["width"])


@add(125)
def l125():
    eq(tray(extra="T[][] grid")["fill"], ["([%s[[%s)V" % (O_, O_)])


@add(126)
def l126():
    m = members({"Main.java": S("gn-erasure", "Two bounds and a map")}, "Ledger")
    eq(m["peak"], ["(Ljava/util/List;)" + N_])
    eq(m["order"], ["([%s)V" % CM])
    eq(m["lookup"], ["(Ljava/util/Map;%s)%s" % (O_, N_)])


@add(127)
def l127():
    b = block("gn-erasure", "contrast")
    for side, want in (("left", "(%s)V" % N_), ("right", "(Ljava/util/List;)V")):
        head = b[side]["code"].split("\n")[0]
        eq(desc(head, "put"), [want], side)


@add(128)
def l128():
    boom(S("gn-erasure", "A raw list lets the wrong thing in"), "ClassCastException", "1")


@add(129)
def l129():
    b = block("gn-erasure", "handTrace")
    for row, want in zip(b["given"], b["key"]):
        param, decl = row[0], row[1]
        d = desc("%s void m(%s)" % (decl, param), "m")[0]
        types = {"Object": O_, "Thread": "Ljava/lang/Thread;", "Number[]": "[" + N_, "Set": "Ljava/util/Set;"}
        eq(d, "(%s)V" % types[want], row)
        eq(row[2], want)


@add(130)
def l130():
    src = S("gn-erasure", "The order of two bounds")
    eq(members({"Main.java": src}, "Keeper")["keep"], ["(Ljava/io/Serializable;)V"])


@add(131)
def l131():
    hdr = "class Probe<E>"
    want = desc("<F extends Long> F count(E x)", "count", header=hdr)
    letters(T.q(C(131)), lambda o, c: good(in_class(c + " { return null; }", header="class Probe")) and desc(c, "count") == want)


@add(132)
def l132():
    d = desc("<T extends Number> T head(List<T> xs)", "head")
    letters(T.q(C(132)), lambda o, c: [c] == d)


@add(133)
def l133():
    want = desc("void sort(Comparable[] items)", "sort")
    letters(T.q(C(133)), lambda o, c: desc(c, "sort") == want)


# ---------------------------------------------------------------- lesson 3: clashes
def two(a, b):
    return in_class(a + " { }\n    " + b + " { }")


@add(140)
def l140():
    r = compile_result({"Main.java": two("<A> void put(A x)", "<B> void put(B y)")})
    assert r["rc"] and "is already defined" in r["err"]
    eq(keyed(T.section("gn-clash")["diagnostic"]), ["B"])


def bell():
    return S("gn-clash", "Different bounds, two methods")


@add(141)
def l141():
    ok(bell(), "chars 4\nany 8")
    eq(members({"Main.java": bell()}, "Bell")["ring"], ["(Ljava/lang/CharSequence;)V", "(%s)V" % O_])


@add(142)
def l142():
    p = change(bell(), '<T extends CharSequence> void ring(T x) {\n        System.out.println("chars " + x.length());', '<T extends Object> void ring(T x) {\n        System.out.println(x);')
    fails(p, "<T> void ring(T x)", msg="is already defined")


@add(143)
def l143():
    fails(change(bell(), "class Bell {", "class Bell {\n    <U> void ring(U y) { }"), "<T> void ring(T x)", msg="is already defined")


@add(144)
def l144():
    compiles(change(bell(), "class Bell {", "class Bell {\n    void ring(String s) { }"))


@add(145)
def l145():
    src = S("gn-clash", "Brackets do not count")
    compile_error({"Main.java": src}, ["LINE 2"], "name clash")
    ok("\n".join(s for s in src.split("\n") if "LINE 2" not in s), "desk ready")


@add(146)
def l146():
    b = block("gn-clash", "yourMove")
    r = compile_result({"Main.java": in_class(b["state"]["code"])})
    assert r["rc"] and "name clash" in r["err"], r["err"][:400]
    eq(b["key"], 1)


@add(147)
def l147():
    ok(S("gn-clash", "Overriding a generic parent"), "door k7")


@add(148)
def l148():
    m = members({"Main.java": S("gn-clash", "Overriding a generic parent")}, "DoorAlarm")
    eq(m["arm"], ["(%s)V" % O_, "(Ljava/lang/String;)V"])


@add(149)
def l149():
    src = S("gn-clash", "Overriding a generic parent")
    p = change(src, '    @Override\n    void arm(String code) {', "    void arm(Object code) {")
    fails(p, "void arm(Object code)", msg="name clash")


@add(150)
def l150():
    def prog(c):
        return in_class("<T extends Number> void log(T x) { }\n    " + c + (" { return 0; }" if c.startswith("int ") else " { }"))
    letters(T.q(C(150)), lambda o, c: good(prog(c)))


@add(151)
def l151():
    r = compile_result({"Main.java": two("<K> void add(K k)", "void add(Object o)")})
    assert r["rc"] and "name clash" in r["err"]
    eq(desc("<K> void add(K k)", "add"), ["(%s)V" % O_])
    eq(T.q(C(151))["key"], "Object")


@add(152)
def l152():
    def prog(c):
        return "class P<T> { void use(T t) { } }\nclass C extends P<Integer> {\n    " + c + " { }\n}\n"
    letters(T.q(C(152)), lambda o, c: good(prog(c)))


@add(153)
def l153():
    rows = block("gn-clash", "table", "Which pairs can live in one class")["rows"]
    pairs = [("<T extends Number> void f(T x)", "<T> void f(T x)"), ("<T extends Number> void f(T x)", "<U extends Number> void f(U x)"),
             ("void f(List<String> x)", "void f(List<Integer> x)"), ("void f(List<String> x)", "void f(Set<String> x)"), ("<T> void f(T x)", "void f(Object x)")]
    eq(len(rows), len(pairs), "one program per row")
    for row, (x, y) in zip(rows, pairs):
        eq(good(two(x, y)), row[2] == "both kept", row[0])
        assert row[2] in ("both kept", "clash")


# ---------------------------------------------------------------- lesson 4: variance
@add(160)
def l160():
    letters(T.section("gn-variance")["diagnostic"], lambda o, c: not good(wrap("List<Integer> a = new ArrayList<>();\n        " + c, imports="import java.util.*;\n")))


@add(161)
def l161():
    boom(S("gn-variance", "An array seen as its parent"), "ArrayStoreException", "4")


@add(162)
def l162():
    fails(S("gn-variance", "The list is refused"), "List<Number> any = whole;", msg="incompatible types")


def chorus():
    return S("gn-variance", "Owls in a bird array")


@add(163)
def l163():
    ok(chorus(), "hoot\nhoot")


@add(164)
def l164():
    p = change(chorus(), "static void chorus(Bird[] flock)", "static void chorus(java.util.List<Bird> flock)")
    p = change(p, "Owl[] owls = {new Owl(), new Owl()};", "java.util.List<Owl> owls = new java.util.ArrayList<>();")
    fails(p, "chorus(owls);", msg="incompatible types")


@add(165)
def l165():
    boom(change(chorus(), "for (Bird b : flock) {", "flock[0] = new Bird();\n        for (Bird b : flock) {"), "ArrayStoreException")


@add(166)
def l166():
    fails(change(chorus(), "Owl[] owls = {new Owl(), new Owl()};\n        chorus(owls);", "Owl[] x = new Bird[]{new Owl()};"), "Owl[] x", msg="incompatible types")


@add(167)
def l167():
    fails(S("gn-variance", "The written type travels back"), "first(mixed)", msg="incompatible")


PARAMS = {"Bird[]": "static void f(Bird[] x) { }", "<T extends Owl> T[]": "static <T extends Owl> void f(T[] x) { }",
          "List<Bird>": "static void f(List<Bird> x) { }", "<T extends Bird> List<T>": "static <T extends Bird> void f(List<T> x) { }",
          "Owl[]": "static void f(Owl[] x) { }", "<T extends Bird> T[]": "static <T extends Bird> void f(T[] x) { }"}


def accepts(param, arg):
    return good(in_class(PARAMS[param] + "\n    static void g(%s a) { f(a); }" % arg, before="class Bird { }\nclass Owl extends Bird { }\n"))


@add(168)
def l168():
    b = block("gn-variance", "contrast")
    pre = "class Bird { }\nclass Owl extends Bird { }\n"
    for side, table in (("left", {"Bird[]": True, "Owl[]": True}), ("right", {"List<Bird>": True, "List<Owl>": False})):
        for arg, want in table.items():
            eq(good(in_class(b[side]["code"] + "\n    static void g(%s a) { count(a); }" % arg, before=pre)), want, side + " " + arg)


@add(169)
def l169():
    ok(S("gn-variance", "One header for both lists"), "Owl;\nBird;Owl;")


@add(170)
def l170():
    tbl = block("gn-variance", "table", "Who accepts what")
    cols = [c.strip("`") for c in tbl["head"][1:]]
    for row in tbl["rows"]:
        param = row[0].strip("`")
        for arg, want in zip(cols, row[1:]):
            eq(accepts(param, arg), want == "yes", "%s accepts %s" % (param, arg))
    ht = block("gn-variance", "handTrace")
    for row, want in zip(ht["given"], ht["key"]):
        eq(accepts(row[0], row[1]), want == "yes", row)
        eq(row[2], want)


@add(171)
def l171():
    boom(wrap('Object[] things = new String[]{"a"};\n        things[0] = Integer.valueOf(1);'), "ArrayStoreException")
    eq(keyed(T.q(C(171))), ["B"])


@add(172)
def l172():
    letters(T.q(C(172)), lambda o, c: good(in_class(c + " { }\n    static void g() { report(new ArrayList<Long>()); }")))


@add(173)
def l173():
    assert not good(wrap("Integer[] i = new Number[3];"))
    eq(T.q(C(173))["key"], "False")


# ---------------------------------------------------------------- lesson 5: wildcards
@add(180)
def l180():
    letters(T.section("gn-wild")["diagnostic"], lambda o, c: good(in_class(c + " { }\n    void g(List<Integer> a, List<Double> b) { m(a); m(b); }")))


def summ():
    return S("gn-wild", "One sum for two lists")


@add(181)
def l181():
    ok(summ(), "6.0\n4.0")


@add(182)
def l182():
    fails(change(summ(), "double total = 0;", "double total = 0;\n        xs.add(1);"), "xs.add(1);")


@add(183)
def l183():
    p = change(summ(), "double total = 0;", "double total = 0;\n        xs.add(null);")
    p = change(p, "System.out.println(sum(a));", "sum(new ArrayList<Integer>());\n        System.out.println(sum(a));")
    compiles(p)


@add(184)
def l184():
    r = compile_result({"Main.java": change(summ(), "static double sum(List<? extends Number> xs)", "static double sum(List<Number> xs)")})
    assert r["rc"] and "List<Integer> cannot be converted to List<Number>" in r["err"], r["err"][:400]


def label(old=None, new=None):
    src = S("gn-wild", "Comparing two labels")
    return change(src, old, new) if old else src


@add(185)
def l185():
    ok(label(), "true")


@add(186)
def l186():
    body = "return text.length() > other.text().length();"
    fails(label(body, "other.rename(text);\n        " + body), "other.rename(text);", msg="incompatible types")


@add(187)
def l187():
    r = compile_result({"Main.java": label('Label<StringBuilder> jar = new Label<>(new StringBuilder("rye"));', "Label<Integer> jar = new Label<>(7);")})
    assert r["rc"] and "not within bounds" in r["err"], r["err"][:400]


@add(188)
def l188():
    src = S("gn-wild", "Writing into a lower-bounded list")
    ok(src, "5\nlid")
    fails(change(src, "Object seen = box.get(0);", "Integer seen = box.get(0);"), "Integer seen", msg="incompatible types")


@add(189)
def l189():
    src = S("gn-wild", "Extra: source and sink together")
    ok(src, "3 [3]")
    fails(change(src, "to.add(first);", "to.add(first);\n        from.add(5);"), "from.add(5);")


@add(190)
def l190():
    ok(label("door.longerThan(jar)", "door.longerThan(door)"), "false")


@add(191)
def l191():
    b = block("gn-wild", "contrast")
    assert not good(in_class(b["left"]["code"]))
    compiles(in_class(b["right"]["code"]))


@add(192)
def l192():
    ok(S("gn-wild", "A swap needs a name"), "[wed, tue, mon]")


@add(193)
def l193():
    assert not good(wrap("Object o = new java.util.ArrayList<?>();"))
    assert not good(in_class("static void f(<?> x) { }"))


@add(194)
def l194():
    b = block("gn-wild", "yourMove")
    got = [i for i, c in enumerate(b["choices"]) if good(in_class(change(b["state"]["code"], "// next line", c.strip("`"))))]
    eq(got, [b["key"]])


@add(195)
def l195():
    def pred(o, c):
        body = " { for (Object x : s) { Number n = x; } }" if "<?>" in c else " { for (Number n : s) { } }"
        return good(in_class(c + body + "\n    static void g() { total(new HashSet<Float>()); }"))
    letters(T.q(C(195)), pred)
    compiles(in_class("static void total(Set<?> s) { }\n    static void g() { total(new HashSet<Float>()); }"))


@add(196)
def l196():
    compiles(wrap("List<?> xs = new ArrayList<String>();\n        xs.add(null);", imports="import java.util.*;\n"))
    assert not good(wrap('List<?> xs = new ArrayList<String>();\n        xs.add("a");', imports="import java.util.*;\n"))
    eq(T.q(C(196))["key"], "True")


@add(197)
def l197():
    letters(T.q(C(197)), lambda o, c: good("class Pouch<T> { T item; }\npublic class Main {\n    static void use(Pouch<?> p) {\n        " + c + "\n    }\n}\n"))


@add(198)
def l198():
    rows = block("gn-wild", "table", "Four headers side by side")["rows"]
    eq([r[0] for r in rows], ["`List<Number>`", "`List<?>`", "`List<? extends Number>`", "`List<? super Integer>`"], "rows")

    def m(param, body):
        return good(in_class("static void f(%s x) { %s }" % (param, body)))

    def takes(param, arg):
        return good(in_class("static void f(%s x) { }\n    static void g(%s a) { f(a); }" % (param, arg)))
    args = ["List<Number>", "List<Integer>", "List<Double>", "List<Object>", "List<String>"]
    accept = [["List<Number>"], args, args[:3], ["List<Number>", "List<Integer>", "List<Object>"]]
    for row, ok_args in zip(rows, accept):
        p = row[0].strip("`")
        eq([x for x in args if takes(p, x)], [x for x in args if x in ok_args], p + " accepts")
        read = row[2].strip("`")
        assert m(p, "%s v = x.get(0);" % read), p + " read"
        if read == "Object":
            assert not m(p, "Number v = x.get(0);")
        assert m(p, "x.add(null);")
        eq(m(p, "x.add(Integer.valueOf(1));"), p in ("List<Number>", "List<? super Integer>"), p + " add Integer")
        eq(m(p, "x.add(Double.valueOf(1));"), p == "List<Number>", p + " add Double")


@add(199)
def l199():
    compiles(label())
    fails(label("longerThan(Label<?> other)", "longerThan(Label<S> other)"), "door.longerThan(jar)", msg="incompatible types")


# ---------------------------------------------------------------- lesson 6: containers and limits
@add(201)
def l201():
    ok(wrap('java.util.Map<String, String> m = new java.util.HashMap<>();\n        System.out.println(m.get("zed"));'), "null")
    eq(keyed(T.section("gn-containers")["diagnostic"]), ["B"])


def book(old=None, new=None):
    src = S("gn-containers", "The word book")
    return change(src, old, new) if old else src


@add(202)
def l202():
    ok(book(), "1\n8")


@add(203)
def l203():
    r = compile_result({"Main.java": book("WordBook<String> book", "WordBook<Integer> book")})
    assert r["rc"] and "not within bounds" in r["err"], r["err"][:400]


@add(204)
def l204():
    fails(book("class WordBook<K extends CharSequence>", "class WordBook<K>"), "word.length()", msg="cannot find symbol")


@add(205)
def l205():
    last = "System.out.println(book.letters());"
    ok(book(last, last + '\n        System.out.println(book.position("elm"));'), "1\n8\n0")


@add(206)
def l206():
    ok(S("gn-containers", "Replaced and missing"), "2\nChen\nnull\nfalse")


@add(207)
def l207():
    rows = block("gn-containers", "table", "What survives without the letter")["rows"]
    prog = {"new T()": "Object f() { return new T(); }", "new T[3]": "Object f() { return new T[3]; }",
            "o instanceof T": "boolean f(Object o) { return o instanceof T; }", "T.class": "Object f() { return T.class; }",
            "static T shared;": "static T shared;", "List<int>": "List<int> xs;",
            "o instanceof List<?>": "boolean f(Object o) { return o instanceof List<?>; }"}
    eq(sorted(r[0].strip("`") for r in rows), sorted(prog))
    for r in rows:
        key = r[0].strip("`")
        eq(good(in_class(prog[key], header="class Kit<T>")), r[1] == "accepted", key)
    compiles(in_class("List<Integer> xs;", header="class Kit<T>"))


@add(208)
def l208():
    ok(S("gn-containers", "One counter for every kind"), "2")


@add(209)
def l209():
    b = block("gn-containers", "contrast")
    compiles(b["left"]["code"] + "\n")
    r = compile_result({"Main.java": b["right"]["code"] + "\n"})
    assert r["rc"] and "generic array creation" in r["err"], r["err"][:300]


@add(210)
def l210():
    boom(S("gn-containers", "The unchecked array"), "ClassCastException", "map")


@add(211)
def l211():
    r = compile_result({"Main.java": "class Bad<T> extends Exception { }\n"})
    assert r["rc"] and "may not extend" in r["err"], r["err"][:300]
    assert not good("class Kit<T extends Exception> {\n    void f() {\n        try { } catch (T e) { }\n    }\n}\n")


@add(212)
def l212():
    ok(S("gn-containers", "Passing the class in"), "true\nfalse")


@add(213)
def l213():
    ok(wrap('java.util.Map<String, Integer> m = new java.util.HashMap<>();\n        m.put("a", 1);\n        m.put("a", 2);\n        m.put("b", 3);\n        System.out.println(m.size());'), "2")
    eq(T.q(C(213))["key"], 2)


@add(214)
def l214():
    letters(T.q(C(214)), lambda o, c: good(in_class("void f(Object x) { " + c + " }", header="class Kit<T>")))


@add(215)
def l215():
    compiles(wrap("Object o = null;\n        boolean b = o instanceof java.util.List<?>;"))
    eq(T.q(C(215))["key"], "True")


@add(216)
def l216():
    ok(wrap('java.util.Map<String, Integer> m = new java.util.HashMap<>();\n        m.put("a", 1);\n        System.out.println(m.get("a") + " " + m.containsKey("a") + " " + m.get("q") + " " + m.containsKey("q") + " " + m.getOrDefault("a", 7) + " " + m.getOrDefault("q", 7));\n'
            '        m.put("a", 2);\n        m.put("q", 3);\n        System.out.println(m.get("a") + " " + m.size());'), "1 true null false 1 7\n2 2")


# ---------------------------------------------------------------- prerequisite check
@add(231)
def l231():
    letters(T.q(C(231)), lambda o, c: good(wrap(c, "class Pet { }\nclass Cat extends Pet { }\n")))


@add(232)
def l232():
    r = run_result({"Main.java": wrap('System.out.println("a");', "class X { void f() { int n = \"s\"; } }\n")}, "Main")
    assert not r["compiled"]
    eq(T.q(C(232))["key"], "True")


# ---------------------------------------------------------------- practice
@add(241)
def p1():
    letters(T.q(C(241)), lambda o, c: good(c + "\n"))


@add(242)
def p2():
    letters(T.q(C(242)), lambda o, c: good(in_class(c + " { return a.compareTo(b) >= 0 ? a : b; }")))


@add(243)
def p3():
    want = desc("<T extends Exception> T wrap(T cause, int code)", "wrap")
    letters(T.q(C(243)), lambda o, c: good(in_class(c + " { throw null; }", header="class Probe")) and desc(c, "wrap") == want)


@add(244)
def p4():
    d = desc("<T extends Number> void all(java.util.Map<String, java.util.List<T>> m)", "all")
    eq(d, ["(Ljava/util/Map;)V"])
    q = T.q(C(244))
    eq(keyed(q), ["A"])
    eq(desc(ticks(q["options"][0])[0], "all"), d)
    assert desc(ticks(q["options"][3])[0], "all") != d


@add(245)
def p5():
    letters(T.q(C(245)), lambda o, c: not good("public class Main {\n    static void use(java.util.List<? extends Number> x) {\n        " + c + "\n    }\n}\n"))


@add(246)
def p6():
    letters(T.q(C(246)), lambda o, c: good(in_class("static void show(List<? extends CharSequence> x) { }\n    static void g(%s a) { show(a); }" % c)))


@add(247)
def p7():
    def prog(c):
        return two("void f(java.util.List<String> a)", c).replace(c + " { }", c + (" { return 0; }" if c.startswith("int ") else " { }"))
    letters(T.q(C(247)), lambda o, c: good(prog(c)))


@add(248)
def p8():
    def prog(t):
        return ("class Tank<T extends Number> { boolean bigger(" + t + " other) { return true; } }\n"
                "public class Main {\n    static void g(Tank<Integer> a, Tank<Long> b) { a.bigger(b); }\n}\n")
    letters(T.q(C(248)), lambda o, c: good(prog(c)))


@add(249)
def p9():
    q = T.q(C(249))
    eq(stdout(stem_code(q)), q["key"])


@add(250)
def p10():
    letters(T.q(C(250)), lambda o, c: good(in_class("static <T> void f(Object o) { " + c + " }")))


@add(251)
def p11():
    q = T.q(C(251))
    eq(stdout(stem_code(q)), str(q["key"]))


@add(252)
def p12():
    ok(wrap("System.out.println(new java.util.ArrayList<Number>().getClass() == (Object) new java.util.LinkedList<Number>().getClass());"), "false")
    eq(T.q(C(252))["key"], "False")


@add(253)
def p13():
    letters(T.q(C(253)), lambda o, c: good("public class Main {\n    static void drain(java.util.List<Object> x) { }\n    static void g() { " + c + " }\n}\n"))


@add(254)
def p14():
    boom(wrap('Object[] o = new Long[1];\n        o[0] = "x";'), "ArrayStoreException")
    eq(keyed(T.q(C(254))), ["B"])


# ---------------------------------------------------------------- topic test
@add(261)
def x1():
    want = desc("Number pick(Number a, Number b)", "pick")
    letters(T.q(C(261)), lambda o, c: desc(c, "pick") == want)


@add(262)
def x2():
    letters(T.q(C(262)), lambda o, c: desc(c, "m") == ["([%sLjava/util/Set;)V" % O_])


@add(263)
def x3():
    q = T.q(C(263))
    got = []
    for L, o in zip("ABCD", q["options"]):
        a, b = ticks(o)[:2]
        if not good(two(a, b)):
            got.append(L)
    eq(got, keyed(q))


@add(264)
def x4():
    q = T.q(C(264))
    boom(stem_code(q), q["key"])


@add(265)
def x5():
    letters(T.q(C(265)), lambda o, c: good(in_class(c + " { }\n    static void g(List<Thread> a, List<Runnable> b) { run(a); run(b); }")))


@add(266)
def x6():
    q = T.q(C(266))

    def prog(t, c):
        return "public class Main {\n    static void f(%s x) {\n        %s\n    }\n}\n" % (t, c)
    letters(q, lambda o, c: good(prog("java.util.List<Number>", c)) and not good(prog("java.util.List<? extends Number>", c)))


@add(267)
def x7():
    compiles("class Slot<K extends CharSequence> {\n    K key;\n    int len(Slot<?> o) { return o.key.length(); }\n}\n")
    eq(keyed(T.q(C(267))), ["A"])


@add(268)
def x8():
    letters(T.q(C(268)), lambda o, c: not good(in_class(c, header="class Rack<T>", imports="")))


if __name__ == "__main__":
    main()
