#!/usr/bin/env python3
"""Checks behind every program, output, compile error and key of topic streams-lambdas.
01-17: the past questions (bank code). 31-47: their transfer questions. 101-237: lessons, quizzes, practice, test.
Run: python3 -I tests/assertions_streams_lambdas.py"""
import os, re, sys
HERE = os.path.dirname(os.path.abspath(__file__))
sys.path.insert(0, HERE)
import javalib  # noqa: E402
from javalib import check, eq, main, jdk_lock, run_result, compile_result  # noqa: E402
from topiclib import (Topic, change, ok, fails, boom, wrap, stem_code, result, stdout, typed, output_choice,  # noqa: E402
                      keyed, key_text, ticks)
from bank_code_q2 import CODE, OPTIONS  # noqa: E402
from pyqcases import one  # noqa: E402

T = Topic("streams-lambdas")
IMPORTS = "import java.util.*;\nimport java.util.function.*;\nimport java.util.stream.*;\n"


def C(n):
    return "Tstreams_lambdas-%s" % n


def add(n):
    def deco(fn):
        return check(C(n))(fn)
    return deco


def norm(s):
    return javalib._norm(s)


def prog(body, types=""):
    return wrap(body, types, IMPORTS)


def says(body, want, types=""):
    ok(prog(body, types), want)


def ce(body, where=None, types=""):
    eq(result(prog(body, types))[0], "CE", "compiles: " + body)
    if where:
        fails(prog(body, types), where)


def endless(src, why="the source is an infinite iterate and no later step stops pulling from it"):
    javalib.no_end({"Main.java": src}, "Main", why, secs=5)


def show(pipeline):
    """print the elements of a stream expression, space separated"""
    return pipeline + '.forEach(x -> System.out.print(x + " "));'


def by_option(cid, fn, n=None):
    """choices are judged one by one: fn(letter, text) is true exactly for the keyed choices"""
    q = T.q(C(cid))
    got = [L for L, o in zip("ABCDE", q["options"]) if fn(L, o)]
    eq(got, keyed(q), "choices that hold")
    if n:
        eq(len(q["options"]), n)


def tick(o):
    return " ".join(ticks(o))


# ================================================================= past questions
def stem_file(qid):
    return one("Test", CODE[qid][0])


def run_stem(qid):
    f = stem_file(qid)
    r = run_result(f, list(f)[0][:-5])
    assert r["compiled"] and not r["timeout"] and not r["rc"], r.get("err")
    return norm(r["out"])


def key_is(qid, *letters):
    eq(keyed(T.pyqs[qid]), sorted(letters), qid + " stored key")


def printed(n, qid, want, letter):
    """the stem is run as printed; exactly the keyed choice shows its output"""
    def fn():
        jdk_lock()
        out = run_stem(qid)
        eq(out, want, qid)
        squash = lambda s: "\n".join(x.strip() for x in s.strip().split("\n"))
        right = [L for L, v in OPTIONS[qid].items() if v and squash(v[0]) == squash(out)]
        eq(right, [letter], qid + " choice showing the output")
        key_is(qid, letter)
    add(n)(fn)


@add("01")
def p01():
    jdk_lock()
    q = "640653352023"
    eq(run_stem(q), "2")
    opts = T.pyqs[q]["options"]
    eq([L for L, o in zip("ABCDE", opts) if o.endswith("`2`")], ["D"])
    assert all(("error" in o or "NullPointerException" in o) for o in opts[:3])
    key_is(q, "D")


printed("02", "640653690144", "4\n6", "C")
printed("03", "640653771177", "re\nun\nde", "C")
printed("04", "640653854265", "TXN2 TXN3 TXN4", "B")
printed("05", "6406531173277", "100 80 60 40", "C")


@add("06")
def p06():
    q = "6406531338645"
    eq(run_stem(q), "4 10 16 22")
    eq([L for L, v in OPTIONS[q].items() if v[0].strip() == "4 10 16 22"], ["C"])
    key_is(q, "C")
    says('Stream.iterate(5, n -> n + 3).limit(14).forEach(n -> System.out.print(n + " "));',
         "5 8 11 14 17 20 23 26 29 32 35 38 41 44")


printed("07", "6406532035151", "NARAYAN", "B")


def counting(stmt):
    return "import java.util.stream.*;\npublic class Main {\n    public static void main(String[] args) {\n        System.out.println(%s);\n    }\n}\n" % stmt.strip().rstrip(";")


@add("08")
def p08():
    q = "640653352019"
    stmts = {L: v[0].strip().strip("`") for L, v in OPTIONS[q].items()}
    for L in "ABC":   # the statement exactly as printed is legal Java
        eq(result("import java.util.stream.*;\npublic class Main {\n    static void unused() {\n        %s\n    }\n    public static void main(String[] args) { }\n}\n" % stmts[L])[0], "OK", L)
    notes = T.pyqs[q]["sol"]["optionNotes"]
    for L in "AC":
        ok(counting(stmts[L]), "25")
        assert "`25`" in notes[L]["why"]
    endless(counting(stmts["B"]))
    fails(counting(stmts["D"]), "Stream.filter")
    eq([notes[L]["outcome"] for L in "ABCD"], ["RUN_OK", "NO_END", "RUN_OK", "COMPILE_ERROR"])
    eq(len([x for x in range(50, 101) if x % 2]), 25)
    key_is(q, "A", "C")


def block_program(qid, option, start, end=None):
    src = CODE[qid][0]
    if end is None:
        assert start in src, start
        src = src.replace(start, option)
    else:
        src, n = re.subn(re.escape(start) + r".*?" + re.escape(end), lambda m: option, src, flags=re.S)
        eq(n, 1, "block markers")
    return one("Test", src)


def blocks(qid, table, start, end=None, error_on=None):
    """table[L] = output text | 'CE' | 'NO_END'"""
    q = T.pyqs[qid]
    eq(sorted(table), sorted(OPTIONS[qid]))
    right, want = [], None
    for L, expect in table.items():
        opt = OPTIONS[qid][L][0]
        f = block_program(qid, opt, start, end)
        main_cls = list(f)[0][:-5]
        note = q["sol"]["optionNotes"][L]
        if expect == "CE":
            r = compile_result(f)
            assert r["rc"], "%s %s compiled" % (qid, L)
            lines = f[main_cls + ".java"].split("\n")
            for a in re.findall(r"^\S+\.java:(\d+): error:", r["err"], re.M):
                ln = lines[int(a) - 1].strip()
                assert ln in [x.strip() for x in opt.split("\n")] or (error_on and error_on in ln), "%s %s unexpected error line %s" % (qid, L, ln)
            eq(note["outcome"], "COMPILE_ERROR", L)
        elif expect == "NO_END":
            javalib.no_end(f, main_cls, "the source is an infinite iterate and no step of this segment stops pulling from it")
            eq(note["outcome"], "NO_END", L)
        else:
            javalib.runs(f, main_cls, expect)
            eq(note["outcome"], "RUN_OK", L)
            for line in expect.split("\n"):
                assert "`%s`" % line.strip() in note["why"], "note %s %s lacks %r" % (qid, L, line)
            if note.get("cause") is None:
                right.append(L)
    eq(right, keyed(q), qid + " stored key")


@add("09")
def p09():
    blocks("640653586833", {"A": "CE", "B": "T1\nT3\nT4", "C": "T1\nT3\nT4", "D": "CE"}, "//CODE BLOCK")


@add("10")
def p10():
    n = "Alice\nBob\nCharlie\nDavid"
    blocks("640653771178", {"A": "CE", "B": n, "C": n, "D": "CE"}, "//CODE BLOCK")


@add("11")
def p11():
    n = "FilterB\nFilterC\nFilterD"
    blocks("6406531173278", {"A": "CE", "B": n, "C": n, "D": "CE"}, "// CODE BLOCK")


@add("12")
def p12():
    q = "6406531338651"
    eq(run_stem(q), "1\n2\n3\n4")
    marks = ("//CODE BLOCK begins here", "//CODE BLOCK ends here")
    for L in "ABC":
        javalib.runs(block_program(q, OPTIONS[q][L][0], *marks), "Test", "1\n2\n3\n4")
    javalib.runs(block_program(q, OPTIONS[q]["D"][0], *marks), "Test", "3\n4")
    notes = T.pyqs[q]["sol"]["optionNotes"]
    for L, out in zip("ABCD", ["1234"] * 3 + ["34"]):
        assert all("`%s`" % c in notes[L]["why"] for c in out)
        eq(notes[L]["outcome"], "RUN_OK")
    key_is(q, "A", "B", "C")


@add("13")
def p13():
    n = "Arjun\nMeera\nSara"
    blocks("6406532035154", {"A": "CE", "B": "CE", "C": n, "D": n}, "//CODE BLOCK")


@add("14")
def p14():
    q = "640653854266"
    eq(run_stem(q), "4")
    marks = ("//CODE BLOCK starts here", "//CODE BLOCK ends here")
    blocks(q, {"A": "NO_END", "B": "4", "C": "CE", "D": "NO_END"}, *marks)
    says('Stream.iterate(1, n -> n + 2).map(n -> n * n).limit(5).forEach(n -> System.out.print(n + " "));', "1 9 25 49 81")
    # squares overflow int, so the filter lets negative values through later
    says("System.out.println(Stream.iterate(1, n -> n + 2).map(n -> n * n).filter(n -> n < 0).findFirst().get() < 0);", "true")


@add("15")
def p15():
    q = "6406531338646"
    want = "10 20\n25 15 5 30 35"
    eq(run_stem(q), want)
    right = [L for L, v in OPTIONS[q].items() if [x.strip() for x in v[0].strip().split("\n")] == want.split("\n")]
    eq(right, ["A"])
    key_is(q, "A")


@add("16")
def p16():
    q = "640653586834"
    want = "1\n4\n9\n16"
    eq(run_stem(q), want)
    marks = ("//CODE BLOCK begins here", "//CODE BLOCK ends here")
    blocks(q, {"A": "NO_END", "B": want, "C": want, "D": "NO_END"}, *marks)
    for L, extra, out in (("A", ".limit(3)", "1\n4\n-2147479015"), ("D", ".limit(2)", "25\n36")):
        cut = change(OPTIONS[q][L][0], ".forEach", extra + ".forEach")
        javalib.runs(block_program(q, cut, *marks), "Test", out)
    says("int n = 46341; System.out.println(n * n);", "-2147479015")


@add("17")
def p17():
    q = "640653690153"
    blocks(q, {"A": "6.0", "B": "CE", "C": "6.0", "D": "CE"}, "//CODE BLOCK: Define Filter", error_on="sum(iArr")


# ================================================================= transfers
def sa(n, want):
    add(n)(lambda: typed(C(n), T, want))


sa("31", "1 2")
sa("32", "ANT\nMOOSE\nTIGER")


@add("33")
def t33():
    by_option("33", lambda L, o: result(prog('Stream.of("plum", "fig", "ripe", "yam")%s;' % tick(o)))[:2] == ("OK", "pl\nri"))


@add("34")
def t34():
    says('List<Inv> l = List.of(new Inv("INV7", 250.0), new Inv("INV8", 80.5), new Inv("INV9", 100.0), new Inv("INV10", 99.9));\n'
         'l.stream().filter(v -> v.cost >= 100).forEach(v -> System.out.print(v.id + " "));', "INV7 INV9",
         "class Inv { String id; double cost; Inv(String i, double c) { id = i; cost = c; } }")
    eq(T.q(C("34"))["key"], "INV7 INV9")


sa("35", "32 24")


@add("36")
def t36():
    by_option("36", lambda L, o: result(prog("Stream.iterate(3, n -> n + 3)%s.forEach(n -> System.out.print(n + \" \"));" % tick(o)))[:2] == ("OK", "9 15 21"))


sa("37", "end")
sa("38", "6 5")
sa("39", "true\nfalse\ntrue")


@add("40")
def t40():
    types = "class Entry { String name; int score; Entry(String n, int s) { name = n; score = s; } }"

    def good(L, o):
        r = result(prog('Stream.of(new Entry("Lin", 35), new Entry("Mo", 60), new Entry("Zed", 91))%s.forEach(e -> System.out.println(e.name));' % tick(o), types))
        return r[:2] == ("OK", "Lin\nZed")
    by_option("40", good)


sa("41", "2.5 8.0")


@add("42")
def t42():
    def good(L, o):
        return result(prog(tick(o)))[:2] == ("OK", "2\n4\n6")
    by_option("42", good)


@add("43")
def t43():
    says("Stream.of(new Crate(3), new Crate(6), new Crate(9)).filter(c -> c.mass > 4).map(c -> c.mass).map(m -> m > 7).forEach(System.out::println);",
         "false\ntrue", "class Crate { int mass; Crate(int m) { mass = m; } }")
    eq(T.q(C("43"))["key"], "false\ntrue")


sa("44", "81\n121")
sa("45", "0 5")


@add("46")
def t46():
    def good(L, o):
        r = run_result({"Main.java": prog(tick(o))}, "Main", secs=5)
        assert r["compiled"], r.get("err")
        return not r["timeout"] and norm(r["out"]) == "2\n4\n8"
    by_option("46", good)


@add("47")
def t47():
    def good(L, o):
        types = tick(o)
        src = prog('String[] words = {"", "a", ""}; System.out.println(hits(words, w -> w.isEmpty()));', types)
        src = src.replace("    public static void main", "    static <T> int hits(T[] a, Test<T> t) { int k = 0; for (T x : a) if (t.ok(x)) k++; return k; }\n    public static void main")
        # the lambda receives a T, which is a String here
        r = result(src)
        return r[:2] == ("OK", "2")
    by_option("47", good)


# ================================================================= players
LOGGER = "    static void log(String lane, Object v) { System.out.println(lane + \" \" + v); }\n"


def player(sec, title):
    s = T.section(sec)
    return next(b for b in s["core"] if b["t"] == "player" and b["title"] == title)


def moves(p, lanes):
    """(lane, value) every time an element arrives in one of `lanes`, read from successive frames"""
    seen, out = {}, []
    for f in p["frames"]:
        for it in f["canvas"]["items"]:
            before = seen.get(it["id"], "source")
            if it["at"] != before and it["at"] in lanes:
                out.append("%s %s" % (it["at"], it["value"]))
            seen[it["id"]] = it["at"]
    return out


def trace(p, lanes, pipeline):
    src = prog(pipeline).replace("    public static void main", LOGGER + "    public static void main")
    eq(moves(p, lanes), stdout(src).split("\n"), "order of lambda calls shown by the player")
    # strip grows by prefix; the metrics are what the picture shows
    prev = []
    for f in p["frames"]:
        now = [x["value"] for x in f["sync"]["items"]]
        eq(now[:len(prev)], prev, "printed strip only grows")
        eq(f["metrics"][0]["value"], len([i for i in f["canvas"]["items"] if i["at"] != "source"]), "pulled")
        eq(f["metrics"][1]["value"], len(now), "lines")
        prev = now
    return prev


@add(101)
def c101():
    p = player("sl-lazy", "One element at a time")
    printed_lines = trace(p, {"f", "m", "out"},
                          'Stream.of(7, 4, 9, 6, 2, 8).filter(n -> { log("f", n); return n % 2 == 0; }).map(n -> { log("m", n); return n * 10; }).limit(2).forEach(n -> log("out", n));')
    src = T.code("sl-lazy", "The packing line")
    eq(printed_lines, stdout(src).split("\n"), "final strip equals the program output")
    ok(src, "test 7\ntest 4\npacked 40\ntest 9\ntest 6\npacked 60\ndone")
    last = {i["value"] for i in p["frames"][-1]["canvas"]["items"] if i["at"] == "source"}
    eq(last, {"2", "8"}, "never pulled")


@add(130)
def c130():
    p = player("sl-filtermap", "filter keeps, map replaces")
    got = trace(p, {"f", "m", "out"},
                'Stream.of(12, 30, 45).filter(n -> { log("f", n); return n > 20; }).map(n -> { log("m", n); return n + "C"; }).forEach(n -> log("out", n));')
    eq(got, ["30C", "45C"])


@add(150)
def c150():
    p = player("sl-iterate", "An endless source, a finite answer")
    got = trace(p, {"f", "out"},
                'Stream.iterate(2, n -> n + 5).filter(n -> { log("f", n); return n % 2 == 0; }).limit(3).forEach(n -> log("out", n));')
    eq(got, ["2", "12", "22"])
    ok(T.code("sl-iterate", "First three even values"), "2\n12\n22")


@add(170)
def c170():
    p = player("sl-while", "takeWhile: a gate that closes once")
    got = trace(p, {"t", "out"},
                'Stream.of(4, 6, 9, 2, 11, 8).takeWhile(n -> { log("t", n); return n % 2 == 0; }).forEach(n -> log("out", n));')
    eq(got, ["4", "6"])


@add(171)
def c171():
    p = player("sl-while", "dropWhile: a gate that opens once")
    got = trace(p, {"d", "out"},
                'Stream.of(4, 6, 9, 2, 11, 8).dropWhile(n -> { log("d", n); return n % 2 == 0; }).forEach(n -> log("out", n));')
    eq(got, ["9", "2", "11", "8"])


# ================================================================= sl-lambda
def RULES():
    return T.code("sl-lambda", "One loop, two rules")


SECOND = "    boolean accept(int grams);\n"


@add(102)
def c102():
    ok(RULES(), "2\n1")


@add(103)
def c103():
    ok(T.code("sl-lambda", "When the body runs"), "ready\nbuilding\nhi Ira")


@add(104)
def c104():
    says("Op twice = n -> n + n; System.out.println(twice.run(6));", "12", "interface Op { int run(int n); }")


@add(105)
def c105():
    fails(change(RULES(), SECOND, SECOND + "    boolean reject(int grams);\n"), "g -> g > 500", "g -> g < 100")


@add(106)
def c106():
    ok(change(RULES(), SECOND, SECOND + "    default int limit() { return 0; }\n"), "2\n1")


@add(107)
def c107():
    src = change(RULES(), "interface Check {", "abstract class Check {")
    src = change(src, SECOND, "    abstract boolean accept(int grams);\n")
    fails(src, "g -> g > 500", "g -> g < 100")


@add(108)
def c108():
    src = T.code("sl-lambda", "Four shapes in one program")
    ok(src, "false\n40\nmint!")
    fails(change(src, "shout.accept(herb);", "System.out.println(shout.accept(herb));"), "println(shout.accept(herb))")


@add(109)
def c109():
    says("UnaryOperator<Integer> a = n -> n * n; UnaryOperator<Integer> b = n -> { return n * n; }; System.out.println(a.apply(3) + b.apply(4));", "25")
    ce("UnaryOperator<Integer> c = n -> { n * n; };")


@add(110)
def c110():
    ce("var f = n -> n + 1;")
    ce("Object o = n -> n + 1;")


@add(111)
def c111():
    ok(T.code("sl-lambda", "A generic method with your own interface"), "kiwi\n19\nnull")


@add(112)
def c112():
    says("int lim = 3; Predicate<Integer> p = n -> n > lim; System.out.println(p.test(4));", "true")
    ce("int lim = 3; Predicate<Integer> p = n -> n > lim; lim = 4;", "n > lim")


@add(113)
def c113():
    types = "interface Joins { String join(String a, String b); }"
    by_option("113", lambda L, o: result(prog(tick(o), types))[0] == "OK")


@add(114)
def c114():
    uses = {"P": "P x = () -> { };", "Q": "Q x = () -> 1;", "R": "R x = () -> { };", "S": "S x = () -> { };"}

    def good(L, o):
        t = tick(o)
        name = re.search(r"(?:interface|class) (\w)", t)[1]
        eq(result(prog("", t))[0], "OK", "the type itself is legal")
        return result(prog(uses[name], t))[0] == "OK"
    by_option("114", good)


sa(115, "end")


@add(116)
def c116():
    by_option("116", lambda L, o: result(prog(tick(o) + " x = s -> s.isEmpty();"))[0] == "OK")


# ================================================================= prerequisite checks
@add(180)
def c180():
    ce("", types="interface Bell { void ring(); }\nclass Door implements Bell { }")
    says("new Door().ring(); System.out.println(1);", "1", "interface Bell { void ring(); }\nclass Door implements Bell { public void ring() { } }")


@add(181)
def c181():
    says("int[] a = {3, 8, 1}; int s = 0; for (int x : a) { if (x > 2) s += x; } System.out.println(s);", "11")
    eq(T.q(C(181))["key"], 11)


@add(182)
def c182():
    says('List<String> l = new ArrayList<>(); l.add("a"); l.add("b"); l.add("a"); System.out.println(l.size());', "3")
    eq(T.q(C(182))["key"], 3)


# ================================================================= sl-lazy
def BELT():
    return T.code("sl-lazy", "The packing line")


@add(117)
def c117():
    says("Stream.of(1, 2, 3).filter(n -> { System.out.print(n); return true; });", "")


@add(118)
def c118():
    ok(T.code("sl-lazy", "A plan with no order given"), "plan made\nmilling oat\noat flour\nmilling rye\nrye flour")


LIM = "            .limit(2)\n"


@add(119)
def c119():
    ok(change(BELT(), LIM, ""), "test 7\ntest 4\npacked 40\ntest 9\ntest 6\npacked 60\ntest 2\npacked 20\ntest 8\npacked 80\ndone")


@add(120)
def c120():
    src = change(BELT(), LIM, "")
    ok(change(src, "bags.stream()\n", "bags.stream()\n" + LIM), "test 7\ntest 4\npacked 40\ndone")


@add(121)
def c121():
    ok(change(BELT(), LIM + '            .forEach(n -> System.out.println("packed " + n));', "            .limit(2);"), "done")


@add(122)
def c122():
    ok(T.code("sl-lazy", "skip after a filter"), "lap 66\nlap 59")


@add(123)
def c123():
    ok(T.code("sl-lazy", "Both orders, run"), "qr\nq")


@add(124)
def c124():
    boom(T.code("sl-lazy", "Asking twice"), "IllegalStateException", "3")


@add(125)
def c125():
    # the API allows count() to skip peek when the size is known; JDK 23.0.1 does so
    ok(T.code("sl-lazy", "A silent count"), "3")


sa(126, "8;3;")


@add(127)
def c127():
    def good(L, o):
        return result(prog('List<String> words = List.of(""); long k = words.stream().filter(w -> w.isEmpty())%s;' % tick(o)))[0] == "OK"
    by_option("127", good)


@add(128)
def c128():
    eq(int(stdout(stem_code(T.q(C(128))))), T.q(C(128))["key"])


@add(129)
def c129():
    by_option("129", lambda L, o: result(prog("Stream<Integer> s = Stream.of(1, 2); " + tick(o)))[0] == "OK")


# ================================================================= sl-filtermap
def VAN():
    return T.code("sl-filtermap", "Guard, change, guard")


G1 = "           .filter(p -> p.kg > 5)\n"
MP = "           .map(p -> p.city)\n"
G2 = "           .filter(c -> c.length() > 4)\n"


@add(145)
def c145():
    ok(T.code("sl-filtermap", "Three readings, ready to step through"), "30C\n45C")


@add(131)
def c131():
    says(show("Stream.of(4, 7, 10).map(n -> n > 5)"), "false true true")


@add(132)
def c132():
    ok(VAN(), "Surat\nKochi")


@add(133)
def c133():
    ok(T.code("sl-filtermap", "A map that asks a question"), "false\ntrue\ntrue")
    says("Stream.of(18, 31, 25).map(t -> t > 24).forEach(System.out::println);", "false\ntrue\ntrue")


@add(134)
def c134():
    fails(change(VAN(), G1 + MP, MP + G1), "p.kg > 5")


@add(135)
def c135():
    ok(change(VAN(), G1 + MP + G2, "           .filter(p -> p.kg > 5 || p.city.length() > 4)\n" + MP), "Agra\nSurat\nKochi")


@add(136)
def c136():
    ok(change(VAN(), G2, "           .map(c -> c.length() > 4)\n"), "false\ntrue\ntrue")


@add(137)
def c137():
    ok(T.code("sl-filtermap", "The same two steps, two orders"), "[28][42]\n[42]")


@add(138)
def c138():
    says(show("Stream.of(18, 31, 25).filter(t -> t > 24)"), "31 25")


@add(139)
def c139():
    base = G1 + MP + G2 + "           .forEach(System.out::println);"

    def with_(new):
        return change(VAN(), base, new)
    fails(with_(MP + "           .forEach(c -> System.out.println(c.kg));"), "c.kg")
    keep = "           .filter(p -> p.kg > 5)\n"
    ok(with_(keep + "           .forEach(p -> System.out.println(p.city));"), "Agra\nSurat\nKochi")
    ok(with_(keep + MP + "           .forEach(System.out::println);"), "Agra\nSurat\nKochi")
    fails(with_("           .map(p -> p.kg > 5)\n           .forEach(p -> System.out.println(p.city));"), "p.city")
    ok(with_("           .map(p -> p.kg > 5)\n           .forEach(System.out::println);"), "false\ntrue\ntrue\ntrue")


@add(144)
def c144():
    types = "class Parcel { String city; int kg; }"
    body = ("Stream<Parcel> a = new ArrayList<Parcel>().stream(); Stream<Parcel> b = a.filter(p -> p.kg > 5);\n"
            "Stream<String> c = b.map(p -> p.city); Stream<Integer> d = c.map(x -> x.length());\n"
            "Stream<Integer> e = d.filter(n -> n > 4); Stream<Boolean> f = e.map(n -> n % 2 == 0); System.out.println(1);")
    says(body, "1", types)
    b = next(x for x in T.section("sl-filtermap")["deep"] if x["t"] == "handTrace")
    eq(b["key"], ["Parcel", "String", "Integer", "Integer", "Boolean"])


@add(140)
def c140():
    by_option("140", lambda L, o: stdout(prog('Stream.of("ox", "yak", "goat")%s.forEach(x -> System.out.print(x + " "));' % tick(o))) == "yak goat")


sa(141, "false true true")


@add(142)
def c142():
    by_option("142", lambda L, o: result(prog("Stream.of(3, 8, 12)%s.forEach(System.out::println);" % tick(o)))[:2] == ("OK", "16\n24"))


@add(143)
def c143():
    nums = "Stream.of(-10, -3, 0, 4, 5, 20)"
    want = stdout(prog(show(nums + ".filter(n -> n > 0).filter(n -> n % 5 == 0)")))
    by_option("143", lambda L, o: result(prog(show(nums + tick(o))))[:2] == ("OK", want))


# ================================================================= sl-iterate
def STEPS():
    return T.code("sl-iterate", "First three even values")


IF = "              .filter(n -> n % 2 == 0)\n"
IL = "              .limit(3)\n"


@add(151)
def c151():
    says("System.out.println(Stream.iterate(4, n -> n * 2).skip(2).findFirst().get());", "16")
    eq(T.q(C(151))["key"], 16)


@add(152)
def c152():
    ok(T.code("sl-iterate", "A source that ends itself"), "1;3;9;27;\n3")


@add(153)
def c153():
    ok(change(STEPS(), IF + IL, IL + IF), "2\n12")


@add(154)
def c154():
    ok(change(STEPS(), "n -> n + 5", "n -> n + 4"), "2\n6\n10")


@add(155)
def c155():
    src = change(change(STEPS(), "n -> n + 5", "n -> n + 2"), "n % 2 == 0", "n % 2 != 0")
    r = run_result({"Main.java": src}, "Main", secs=5)
    assert r["compiled"] and r["timeout"]
    endless(src, "adding two to an even int keeps it even even after overflow, so limit never fills")
    says("System.out.println((Integer.MAX_VALUE - 1 + 2) % 2);", "0")


@add(156)
def c156():
    ok(T.code("sl-iterate", "The odd test and negative numbers"), "7|1|\n7|1|-5|")
    says("System.out.println((7 % 2) + \" \" + (1 % 2) + \" \" + (-5 % 2));", "1 1 -1")


@add(157)
def c157():
    ok(T.code("sl-iterate", "Overflow brings values back"), "1\n1000001\n2000001\n-2146967295")


@add(158)
def c158():
    says("System.out.println(Stream.iterate(0, n -> n + 1).limit(8).filter(n -> n > 5).count());", "2")
    endless(prog("System.out.println(Stream.iterate(0, n -> n + 1).filter(n -> n < 5).count());"))


@add(159)
def c159():
    says('Stream.iterate(20, n -> n - 6).limit(5).forEach(n -> System.out.print(n + ":" + (n > 0) + " "));',
         "20:true 14:true 8:true 2:true -4:false")


sa(160, "3 9 27")


@add(161)
def c161():
    def good(L, o):
        r = run_result({"Main.java": prog(tick(o))}, "Main", secs=5)
        assert r["compiled"], r.get("err")
        return not r["timeout"] and norm(r["out"]) == "5\n10\n15"
    by_option("161", good)
    # the filter choice does print the three lines before it hangs
    says("Stream.iterate(5, n -> n + 5).filter(n -> n <= 15).limit(3).forEach(System.out::println);", "5\n10\n15")


@add(162)
def c162():
    eq(int(stdout(stem_code(T.q(C(162))))), T.q(C(162))["key"])


@add(163)
def c163():
    by_option("163", lambda L, o: stdout(prog(
        'System.out.println(Stream.iterate(1, n -> n + 1).filter(n -> n % 3 == 0).limit(6).map(String::valueOf).collect(Collectors.joining(", ")));')) == o)


# ================================================================= sl-while
def GATES():
    return T.code("sl-while", "One test, three steps")


def three(row, take, drop):
    src = change(GATES(), "List.of(4, 6, 9, 2, 11, 8)", "List.of(%s)" % row)
    out = stdout(src).split("\n")
    eq(out[1:], ["takeWhile:" + "".join(" " + x for x in take.split()), "dropWhile:" + "".join(" " + x for x in drop.split())])
    return out[0]


@add(172)
def c172():
    says(show("Stream.of(1, 2, 5, 3).takeWhile(n -> n < 4)"), "1 2")


@add(173)
def c173():
    ok(GATES(), "filter: 4 6 2 8\ntakeWhile: 4 6\ndropWhile: 9 2 11 8")


@add(174)
def c174():
    ok(T.code("sl-while", "Two gates in a chain"), "29C 44C 27C")


@add(175)
def c175():
    three("9, 4, 6", "", "9 4 6")


@add(176)
def c176():
    three("4, 6, 2", "4 6 2", "")


@add(177)
def c177():
    eq(three("2, 4, 6, 8, 9, 11", "2 4 6 8", "9 11"), "filter: 2 4 6 8")


@add(178)
def c178():
    says(show("Stream.of(1, 3, 8, 5, 10).dropWhile(n -> n % 2 == 1)"), "8 5 10")


@add(179)
def c179():
    ok(T.code("sl-while", "An endless source with a gate"), "6\n64\n128\n256")


@add(183)
def c183():
    endless(prog("System.out.println(Stream.iterate(1, n -> n * 2).filter(n -> n < 50).count());"))


@add(184)
def c184():
    endless(prog("System.out.println(Stream.iterate(1, n -> n + 1).dropWhile(n -> n < 5).count());"))


@add(185)
def c185():
    b = next(x for x in T.section("sl-while")["deep"] if x["t"] == "handTrace")
    for col, step in ((1, "filter"), (2, "takeWhile"), (3, "dropWhile")):
        got = stdout(prog(show("Stream.of(5, 10, 7, 20).%s(n -> n %% 5 == 0)" % step))).split()
        for row in b["given"]:
            eq(row[col], "yes" if row[0] in got else "no", "%s %s" % (step, row[0]))
    eq(b["key"], [b["given"][r][c] for r, c in b["blanks"]])


@add(186)
def c186():
    ce("Stream.of(1).skipWhile(n -> n > 0);", "skipWhile")


@add(187)
def c187():
    says("System.out.println(Stream.iterate(10, n -> n - 1).map(n -> n * n).takeWhile(s -> s > 50).count());", "3")


sa(188, "e fg")


@add(189)
def c189():
    by_option("189", lambda L, o: stdout(prog(show("Stream.of(3, 6, 8, 9)" + tick(o)))) == "3 6")


@add(190)
def c190():
    says("System.out.println(Stream.of(2, 4, 6, 8).dropWhile(n -> n % 2 == 0).count());", "0")
    eq(T.q(C(190))["key"], 0)


@add(191)
def c191():
    def good(L, o):
        src = prog("Stream<Integer> src = Stream.iterate(1, n -> n + 1); System.out.println(%s);" % tick(o).rstrip(";"))
        r = run_result({"Main.java": src}, "Main", secs=5)
        assert r["compiled"], r.get("err")
        return not r["timeout"] and norm(r["out"]) == "4"
    by_option("191", good)


# ================================================================= sl-equiv
def RANKS():
    return T.code("sl-equiv", "Four spellings of one series")


LAST = "show(Stream.iterate(1, n -> n + 1).map(n -> n * 3).takeWhile(n -> n <= 12));"


@add(192)
def c192():
    def good(L, o):
        r = run_result({"Main.java": prog(show(tick(o)))}, "Main", secs=5)
        assert r["compiled"], r.get("err")
        return not r["timeout"] and norm(r["out"]) == "1 2 3"
    by_option("192", good)


@add(193)
def c193():
    ok(T.code("sl-equiv", "Three ways, one output"), "\n".join(["BASIL", "DILL", "SAGE"] * 3))


@add(194)
def c194():
    ok(RANKS(), "\n".join(["3 6 9 12"] * 4))


def last_line(new):
    src = RANKS()
    head = src.split("        show(Stream.of(3, 6, 9, 12));")[0]
    return head + "        " + new + "\n    }\n}\n"


@add(195)
def c195():
    assert LAST in RANKS()
    ok(last_line("show(Stream.iterate(1, n -> n + 1).takeWhile(n -> n <= 12).map(n -> n * 3));"), "3 6 9 12 15 18 21 24 27 30 33 36")


@add(196)
def c196():
    endless(last_line(LAST.replace("takeWhile", "filter")))
    ok(last_line(LAST.replace("takeWhile(n -> n <= 12)", "filter(n -> n <= 12).limit(4)")), "3 6 9 12")


@add(197)
def c197():
    ok(last_line(LAST.replace("n <= 12", "n < 12")), "3 6 9")


@add(198)
def c198():
    src = T.code("sl-equiv", "Equal by luck")
    r = run_result({"Main.java": src}, "Main")
    eq(r["out"].split("\n"), ["2 4 ", "2 4 ", "2 4 ", "", ""])


@add(199)
def c199():
    says("Stream.of(1, 2).forEach(n -> System.out.println(n));", "1\n2")
    says('Stream.of(1, 2).forEach(n -> System.out.print(n + " "));', "1 2")


@add(200)
def c200():
    says("Stream.of(6, 7).forEach(System.out::println);", "6\n7")
    says("Stream.of(6, 7).forEach(n -> System.out.println(n + 1));", "7\n8")


@add(201)
def c201():
    for p in ("Stream.of(4, 5, 6)", "Stream.iterate(4, n -> n + 1).limit(3)", "Stream.iterate(1, n -> n + 1).skip(3).limit(3)"):
        says(show(p), "4 5 6")
    says(show("Stream.of(6, 5, 4)"), "6 5 4")
    endless(prog("Stream.iterate(4, n -> n + 1).filter(n -> n < 7).forEach(System.out::println);"))


@add(202)
def c202():
    says("Stream.of(6, 7).forEach(n -> System.out.println(n * n));", "36\n49")
    says("Stream.of(6, 7).map(n -> n * n).forEach(System.out::println);", "36\n49")


@add(203)
def c203():
    by_option("203", lambda L, o: stdout(prog(tick(o))) == "go\nstop")


sa(204, "3 4 5")


@add(205)
def c205():
    says("Stream.of(1, 2, 3).filter(n -> n > 9).forEach(System.out::println);", "")

    def good(L, o):
        r = run_result({"Main.java": prog(tick(o) + ".forEach(System.out::println);")}, "Main", secs=5)
        assert r["compiled"], r.get("err")
        return not r["timeout"] and norm(r["out"]) == ""
    by_option("205", good)


@add(206)
def c206():
    def out(data, step):
        return stdout(prog(show("List.of(%s).stream().%s(n -> n < 25)" % (data, step))))
    steps = ["takeWhile", "map", "dropWhile"]
    q = T.q(C(206))
    got = []
    for L, o in zip("ABC", q["options"]):
        step = next(s for s in steps if "`%s`" % s in o.split(" instead")[0])
        if out("10, 20, 30", step) == out("10, 20, 30", "filter"):
            got.append(L)
            assert out("30, 10, 20", step) != out("30, 10, 20", "filter")
    eq(got, keyed(q))


# ================================================================= practice
sa(210, "-7")


@add(211)
def c211():
    by_option("211", lambda L, o: result(prog(tick(o) + " f = x -> System.out.println(x);"))[0] == "OK")


@add(212)
def c212():
    eq(int(stdout(stem_code(T.q(C(212))))), T.q(C(212))["key"])


@add(213)
def c213():
    # an intermediate operation's result is still a Stream
    ex = {"map": "map(n -> n)", "skip": "skip(0)", "forEach": "forEach(n -> { })", "count": "count()"}
    by_option("213", lambda L, o: result(prog("Stream<Integer> r = Stream.of(1).%s;" % ex[tick(o)]))[0] == "OK")


@add(214)
def c214():
    by_option("214", lambda L, o: result(prog(tick(o) + " System.out.println(m.make());", "interface Maker { int make(); }"))[:2] == ("OK", "9"))


sa(215, "[start][made][made]4")


@add(216)
def c216():
    base = "interface Rule { boolean ok(int n); }"
    use = "static void use(Rule r) { }\n"

    def p(types):
        return prog("use(n -> n > 0); System.out.println(1);", types).replace("    public static void main", "    " + use + "    public static void main")
    eq(result(p(base))[0], "OK")
    variants = {"boolean bad": "interface Rule { boolean ok(int n); boolean bad(int n); }",
                "abstract class Rule": "abstract class Rule { abstract boolean ok(int n); }",
                "`static` method": "interface Rule { boolean ok(int n); static int z() { return 0; } }",
                "Rename": "interface Rule { boolean holds(int n); }"}
    by_option("216", lambda L, o: result(p(next(v for k, v in variants.items() if k in o)))[0] == "CE")


@add(217)
def c217():
    eq(len(stdout(stem_code(T.q(C(217)))).split("\n")), T.q(C(217))["key"])


@add(218)
def c218():
    says(show("Stream.of(2, 7, 1, 9).dropWhile(n -> n < 6)"), "7 1 9")
    eq(T.q(C(218))["key"], "7 1 9")


def src_choice(cid, decl, want):
    def good(L, o):
        r = run_result({"Main.java": prog(decl + tick(o))}, "Main", secs=5)
        assert r["compiled"], r.get("err")
        return not r["timeout"] and norm(r["out"]) == want
    by_option(cid, good)


@add(219)
def c219():
    src_choice("219", "Stream<Integer> src = Stream.iterate(3, n -> n + 3); ", "3\n6\n9")
    says("Stream.iterate(3, n -> n + 3).dropWhile(n -> n > 9).limit(2).forEach(System.out::println);", "3\n6")


sa(220, "end")


@add(221)
def c221():
    says('Stream.of(2, 4, 8).forEach(n -> System.out.print(n + ","));', "2,4,8,")
    src_choice("221", "", "2,4,8,")


sa(222, "1 16 49")


@add(223)
def c223():
    boom(prog('Stream<String> s = Stream.of("u", "v"); long a = s.count(); System.out.println(a); long b = s.count();'), "IllegalStateException", "2")


@add(224)
def c224():
    eq(int(stdout(stem_code(T.q(C(224))))), T.q(C(224))["key"])


@add(225)
def c225():
    says("long k = Stream.of(1).count(); System.out.println(k);", "1")
    ce("var v = Stream.of(1).forEach(n -> { });")
    ce("int k = Stream.of(1).count();")
    ce("Stream.of(1).forEach(n -> { }).count();")
    q = T.q(C(225))
    eq(sorted(q["options"]["ABCD".index(L)] for L in keyed(q)), ["`count()` returns a `long`", "`forEach` returns nothing"])


# ================================================================= topic test
sa(230, "m1 m2 =4 m3 =9")


@add(231)
def c231():
    by_option("231", lambda L, o: result(prog('List<String> pets = List.of("cat", "horse"); ' + tick(o)))[:2] == ("OK", "5"))


@add(232)
def c232():
    eq(int(stdout(stem_code(T.q(C(232))))), T.q(C(232))["key"])
    says('Stream.iterate(100, n -> n / 2).limit(10).forEach(n -> System.out.print(n + " "));', "100 50 25 12 6 3 1 0 0 0")


sa(233, "8 6 | 3 10 1")


@add(234)
def c234():
    by_option("234", lambda L, o: result(prog(tick(o), "interface Grader<T> { String grade(T t); }"))[0] == "OK")


@add(235)
def c235():
    says(show("Stream.of(9, 4, 7, 2, 6).filter(n -> n > 3).map(n -> n + 1).skip(2)"), "8 7")
    says(show("Stream.of(9, 4, 7, 2, 6).filter(n -> n > 3).map(n -> n + 1)"), "10 5 8 7")
    eq(T.q(C(235))["key"], "8 7")


@add(236)
def c236():
    says("Stream.of(10, 20, 30).forEach(System.out::println);", "10\n20\n30")
    src_choice("236", "", "10\n20\n30")


@add(237)
def c237():
    eq(int(stdout(stem_code(T.q(C(237))))), T.q(C(237))["key"])


if __name__ == "__main__":
    main()
