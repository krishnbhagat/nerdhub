#!/usr/bin/env python3
"""Checks behind every program, output and key of topic java-core and of the shared refreshers.
01-03: past questions (bank code). 31-33: their transfers. 101-227: lessons, quizzes, practice, test. 301-303: refreshers.
Run: python3 -I tests/assertions_java_core.py"""
import os, sys
HERE = os.path.dirname(os.path.abspath(__file__))
sys.path.insert(0, HERE)
from javalib import check, eq, main, jdk_lock, run_result  # noqa: E402
from topiclib import (DATA, Topic, change, ok, fails, boom, wrap, stem_code, result, stdout, typed, ticks,  # noqa: E402
                      keyed, key_text)
from bank_code_q2 import OPTIONS  # noqa: E402
from pyqcases import cases  # noqa: E402

T = Topic("java-core")


def add(n):
    def deco(fn):
        return check("Tjava_core-%s" % n)(fn)
    return deco


def C(n):
    return "Tjava_core-%s" % n


def says(body, out, types=""):
    ok(wrap(body, types), out)


def true_choices(n, setup, expr=lambda o: o.strip("`"), types=""):
    """a choice question whose choices are boolean expressions (or declarations): the true ones are the key"""
    q = T.q(C(n))
    got = [L for L, o in zip("ABCD", q["options"]) if stdout(wrap(setup + " System.out.println(%s);" % expr(o), types)) == "true"]
    eq(got, keyed(q))


# ---------------------------------------------------------------- past questions
def printed_choice(qid, letter):
    c = cases(qid)["stem"]
    r = run_result(*c)
    assert r["compiled"] and not r["rc"], r.get("err")
    right = [L for L, v in OPTIONS[qid].items() if v[-1].rstrip("\n") == r["out"].rstrip("\n")]
    eq(right, [letter], "%s choice showing the output" % qid)
    q = T.pyqs[qid]
    eq(keyed(q), [letter], "stored key")
    eq(q["sol"]["optionNotes"][letter].get("outcome"), "RUN_OK")


@add("01")
def p01():
    jdk_lock()
    printed_choice("6406532158907", "C")


@add("02")
def p02():
    printed_choice("6406532158908", "B")


@add("03")
def p03():
    # support for a rule-decided key: two ordinary (non-recursive) calls leave three frames on the stack at once
    src = """public class Main {
    static void read() {
        StackWalker.getInstance().forEach(f -> System.out.println(f.getMethodName()));
    }
    static void load() { read(); }
    public static void main(String[] args) { load(); }
}"""
    out = [x for x in stdout(src).split("\n") if x in ("read", "load", "main")]
    eq(out, ["read", "load", "main"])
    eq(keyed(T.pyqs["6406532158901"]), ["B", "C", "E"])


@add("31")
def t31():
    typed(C("31"), T, "out\nin\nin\nout")


@add("32")
def t32():
    q = T.pyqs["6406532158908"]["sol"]["transfer"]
    eq(stdout(stem_code(q)), str(q["key"]))


@add("33")
def t33():
    src = """public class Main {
    static void read() {
        java.util.List<String> names = StackWalker.getInstance().walk(s -> s.map(StackWalker.StackFrame::getMethodName).filter(n -> n.matches("main|load|read")).toList());
        System.out.println(names.size());
    }
    static void load() { read(); }
    public static void main(String[] args) { load(); }
}"""
    ok(src, "3")
    eq(sorted(T.pyqs["6406532158901"]["sol"]["transfer"]["key"]), ["A", "B"])


# ---------------------------------------------------------------- prerequisite checks and diagnostics
@add(101)
def c101():
    says("int s = 0; for (int i = 1; i <= 3; i++) { s += i; } System.out.println(s);", "6")


@add(102)
def c102():
    says("int[] a = new int[2]; System.out.println(a[1]);", "0")


@add(103)
def c103():
    says("int[] a = {3}; int[] b = a; b[0] = 8; System.out.println(a[0]);", "8")


# ---------------------------------------------------------------- loops
def ONCE():
    return T.code("jc-loops", "A false start")


@add(111)
def c111():
    ok(ONCE(), "do body 5\nend 6")


@add(112)
def c112():
    ok(change(ONCE(), "int n = 5;", "int n = 4;"), "while body 4\ndo body 5\nend 6")


@add(113)
def c113():
    ok(change(ONCE(), "int n = 5;", "int n = 9;"), "do body 9\nend 10")


@add(114)
def c114():
    s = T.code("jc-loops", "A counter that remembers")
    ok(s, "|01|23|")
    probe = change(s, 'System.out.print("|");', 'System.out.print("|" + k);')
    ok(probe, "|001|223|4")


@add(115)
def c115():
    q = T.q(C(115))
    eq(len(stdout(stem_code(q)).split("\n")), q["key"])


@add(116)
def c116():
    typed(C(116), T, "00 01 11")


@add(117)
def c117():
    q = T.q(C(117))
    got = []
    for L, o in zip("ABC", q["options"]):
        loop = o.strip("`")
        src = wrap("int n = 8; " + loop)
        r = result(src)
        if r[:2] == ("OK", ""):
            got.append(L)
    eq(got, keyed(q))


# ---------------------------------------------------------------- arrays
def PASS():
    return T.code("jc-arrays", "Write, then replace")


@add(121)
def c121():
    ok(PASS(), "11\n11 of 2")
    probe = change(PASS(), "        data[0]++;\n", '        data[0]++;\n        System.out.println("new " + data[0]);\n')
    ok(probe, "11\nnew 100\n11 of 2")


@add(122)
def c122():
    s = change(PASS(), "static void swapOut(int[] data) {", "static int[] swapOut(int[] data) {")
    s = change(s, "        data[0]++;\n", "        data[0]++;\n        return data;\n")
    ok(change(s, "swapOut(v);", "v = swapOut(v);"), "11\n100 of 1")


@add(123)
def c123():
    ok(change(PASS(), "bump(v);", "bump(v.clone());"), "1\n1 of 2")


@add(124)
def c124():
    ok(T.code("jc-arrays", "A number, an alias, a new arrow"), "4 7 0")


@add(125)
def c125():
    ok(T.code("jc-arrays", "A shallow grid copy"), "50 3")


@add(126)
def c126():
    typed(C(126), T, "5")


@add(127)
def c127():
    q = T.q(C(127))
    got = [L for L, o in zip("ABC", q["options"]) if stdout(wrap("int[] a = {1}; %s System.out.println(a[0] == 1 && b[0] == 2);" % o.strip("`"))) == "true"]
    eq(got, keyed(q))


# ---------------------------------------------------------------- stack
@add(131)
def c131():
    ok(T.code("jc-stack", "Two calls deep"), "12")


def DOWN():
    return T.code("jc-stack", "Work on the way back")


@add(132)
def c132():
    ok(DOWN(), "back in 1\nback in 2\nback in 3\ntotal 6")


@add(133)
def c133():
    a = "        int below = sumTo(n - 1);\n"
    b = '        System.out.println("back in " + n);\n'
    ok(change(DOWN(), a + b, b + a), "back in 3\nback in 2\nback in 1\ntotal 6")


@add(134)
def c134():
    boom(change(DOWN(), "        if (n == 0) {\n            return 0;\n        }\n", ""), "StackOverflowError")


@add(135)
def c135():
    typed(C(135), T, "321123")


@add(136)
def c136():
    s = stem_code(T.q(C(135)))
    ok(change(s, "count(3);", "count(0);"), "")
    eq(T.q(C(136))["key"], 0)


# ---------------------------------------------------------------- equality
def TEXT():
    return T.code("jc-equals", "Four ways to ask about tea")


@add(141)
def c141():
    ok(TEXT(), "true\nfalse\nfalse\ntrue")


@add(142)
def c142():
    ok(change(TEXT(), 'String half = "te";', 'final String half = "te";'), "true\nfalse\ntrue\ntrue")


@add(143)
def c143():
    ok(change(TEXT(), "System.out.println(a == d);", "System.out.println(a == d.intern());"), "true\nfalse\ntrue\ntrue")


@add(144)
def c144():
    ok(T.code("jc-equals", "Boxes small and large"), "true\nfalse\ntrue\ntrue")


@add(145)
def c145():
    true_choices(145, 'String s = new String("go");')


@add(146)
def c146():
    q = T.q(C(146))
    got = [L for L, o in zip("ABCD", q["options"]) if stdout(wrap("Integer a = %s, b = %s; System.out.println(a == b);" % (o.strip("`"), o.strip("`")))) == "true"]
    eq(got, keyed(q))


@add(147)
def c147():
    says("Integer big = 4000; int n = 4000; System.out.println(big == n);", "true")
    eq(T.q(C(147))["key"], "True")


# ---------------------------------------------------------------- practice
@add(201)
def c201():
    typed(C(201), T, "1")


@add(202)
def c202():
    q = T.q(C(202))
    got = [L for L, o in zip("ABC", q["options"]) if stdout(wrap("int c = 0; for (int i = 0; i < 3; i++) { %s } System.out.println(c);" % o.strip("`"))) == "6"]
    eq(got, keyed(q))


@add(203)
def c203():
    typed(C(203), T, "2 20")


@add(204)
def c204():
    says('int[] x = {2, 5}; int[] y = x; y[0] = x[1]; y = new int[] {0}; System.out.println(x[0] + " " + y[0]);', "5 0")
    eq(T.q(C(204))["key"], "5 0")


@add(205)
def c205():
    src = """public class Main {
    static int most = 0;
    static void look() {
        int here = StackWalker.getInstance().walk(s -> s.map(StackWalker.StackFrame::getMethodName).filter(n -> n.matches("main|a|b|c")).toList()).size();
        most = Math.max(most, here);
    }
    static void b() { look(); }
    static void c() { look(); }
    static void a() { b(); c(); }
    public static void main(String[] args) { a(); System.out.println(most); }
}"""
    ok(src, "3")
    eq(key_text(T.q(C(205))), ["3"])


@add(206)
def c206():
    says("System.out.println(new int[] {1} == new int[] {1});", "false")


@add(207)
def c207():
    says('String a = "up"; String b = "u" + "p"; System.out.println(a == b);', "true")
    eq(key_text(T.q(C(207))), ["`true`"])


@add(208)
def c208():
    q = T.q(C(208))
    got = [L for L, o in zip("ABCD", q["options"]) if stdout(wrap('String k = "on"; %s System.out.println(k != m && k.equals(m));' % o.strip("`"))) == "true"]
    eq(got, keyed(q))


@add(209)
def c209():
    typed(C(209), T, "true false")


@add(210)
def c210():
    true_choices(210, "Integer m = 600, n = 600;")


@add(211)
def c211():
    says("Character x = 'q', y = 'q'; System.out.println(x == y);", "true")
    eq(T.q(C(211))["key"], "True")


# ---------------------------------------------------------------- topic test
@add(221)
def c221():
    typed(C(221), T, "3 2")


@add(222)
def c222():
    q = T.q(C(222))
    eq(len(stdout(stem_code(q)).split("\n")), q["key"])


@add(223)
def c223():
    typed(C(223), T, "7")


@add(224)
def c224():
    says('int[] a = new int[3]; System.out.println(a[0] + a[1] + a[2]);', "0")
    eq(keyed(T.q(C(224))), ["A", "B"])


@add(225)
def c225():
    typed(C(225), T, "210")


@add(226)
def c226():
    true_choices(226, 'StringBuilder a = new StringBuilder("z"); StringBuilder b = a; a.append("z");')


@add(227)
def c227():
    typed(C(227), T, "true false")


# ---------------------------------------------------------------- shared refreshers
def refresher_code(rid):
    r = next(x for x in DATA["refreshers"] if x["id"] == rid)
    return next(b["src"] for b in r["blocks"] if b["t"] == "code")


@add(304)
def c304():
    r = run_result({"Main.java": wrap('System.out.println("first");\n        int x = missing;')}, "Main")
    eq(r["compiled"], False)


@add(301)
def c301():
    boom(refresher_code("r-run"), "ArrayIndexOutOfBoundsException", "ready")


@add(302)
def c302():
    ok(refresher_code("r-class"), "2 1")


@add(303)
def c303():
    ok(refresher_code("r-references"), "abc\nabc")


# ---------------------------------------------------------------- refresher r-var
def var_ref():
    return next(r for r in DATA["refreshers"] if r["id"] == "r-var")


@add("305")
def v305():
    ok(next(b for b in var_ref()["blocks"] if b["t"] == "code")["src"], "3")


@add("306")
def v306():
    fails(wrap('var x = 5; x = "five";'), 'x = "five"')


@add("307")
def v307():
    fails(wrap("var total = 10; total = 2.5;"), "total = 2.5")
    eq(var_ref()["quiz"][0]["key"], "False")


if __name__ == "__main__":
    main()
