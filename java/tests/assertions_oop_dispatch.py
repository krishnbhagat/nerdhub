#!/usr/bin/env python3
"""Checks behind every program, output, compile error and key of topic oop-dispatch.
01-23: the past questions (bank code). 31-53: their transfer questions. 101-227: lessons, quizzes, practice, test.
Run: python3 -I tests/assertions_oop_dispatch.py"""
import os, re, sys
HERE = os.path.dirname(os.path.abspath(__file__))
sys.path.insert(0, HERE)
from javalib import check, eq, main, jdk_lock, run_result, compile_result  # noqa: E402
from topiclib import (Topic, change, ok, fails, boom, wrap, stem_code, result, stdout, typed, output_choice,  # noqa: E402
                      fill_choice, judge, keyed, key_text, pyq_outcomes)
from bank_code_q2 import CODE, OPTIONS  # noqa: E402
from pyqcases import cases, one  # noqa: E402

T = Topic("oop-dispatch")


def C(n):
    return "Toop_dispatch-%s" % n


def add(n):
    def deco(fn):
        return check(C(n))(fn)
    return deco


def cce(before=""):
    return ("THROWS", "ClassCastException", before)


# ---------------------------------------------------------------- past questions
def casting(n, qid, table, want):
    def fn():
        jdk_lock()
        pyq_outcomes(T, qid, cases(qid), table, want)
    add(n)(fn)


casting("01", "640653586828", {"A": "CE", "B": "OK", "C": cce("Phone compute"), "D": cce()}, "Phone compute\nLaptop compute")
casting("02", "640653690143", {"A": "CE", "B": cce(), "C": cce("French Language"), "D": "OK"}, "French Language\nEnglish Language")
casting("03", "640653771166", {"A": "CE", "B": "OK", "C": cce("Charging SmartPhone"), "D": cce()}, "Charging SmartPhone\nCharging SmartWatch")
casting("04", "640653854255", {"A": "CE", "B": "OK", "C": cce("Operating Robot"), "D": cce()}, "Operating Robot\nOperating Drone")
casting("05", "6406531173274", {"A": "OK", "B": "CE", "C": cce("FLW is washable"), "D": cce()}, "FLW is washable\nTLW is washable")
casting("06", "6406532035156", {"A": "CE", "B": cce(), "C": cce("Check-In Service"), "D": "OK"}, "Check-In Service\nBoarding Service")
casting("07", "6406532158909", {"A": "CE", "B": "CE", "C": "OK", "D": "OK"}, "Diagonal Matrix\nDeterminant is product of diagonal elements")
casting("13", "6406532158914", {"A": "OK", "B": "CE", "C": "CE", "D": "CE"}, "Reading: Book A\nReading: Book B\nReading: Book C")
casting("14", "640653771165", {"A": "CE", "B": "OK", "C": "OK", "D": "OK"}, "Mammal making a sound")
casting("15", "640653854254", {"A": "OK", "B": "CE", "C": "OK", "D": "CE"}, "Metalloid behavior")
casting("18", "6406532035145", {"A": "CE", "B": "OK", "C": "CE", "D": "CE"}, "Name: Kepler-452b, Type: Super-Earth")
casting("19", "6406532158902", {"A": "OK", "B": "CE", "C": "CE", "D": "CE"}, "Dell : 16GB\nDell : 16GB")
casting("23", "6406532158915", {"A": "CE", "B": "CE", "C": "OK", "D": "CE"}, "101 : Nutan : HR")


def stem(qid):
    return CODE[qid][0]


def key_is(qid, letter):
    eq(keyed(T.pyqs[qid]), [letter], "%s stored key" % qid)


@add("08")
def p08():
    q = "6406531173270"
    fails(stem(q).replace("class Test", "class Main"), "o1.track();")
    ok(change(stem(q), "o1.track();", "").replace("class Test", "class Main"), "Delivered successfully\nDelivery status\nTracking status")
    key_is(q, "C")


@add("09")
def p09():
    q = "6406532158906"
    fails(stem(q).replace("class Test", "class Main"), "s1.off(); //LINE 2")
    ok(change(stem(q), "s1.off(); //LINE 2", "").replace("class Test", "class Main"), "Smart light switched on")
    key_is(q, "B")


@add("10")
def p10():
    q = "6406532158910"
    src = stem(q).replace("class Lab", "class Main")
    fails(src, "class TemperatureSensor extends Sensor", msg="calibrate")
    ok(change(src, "extends Sensor {", "extends Sensor {\n    public void calibrate() { }"), "Sensor shows data\nTemperature sensor shows data")
    key_is(q, "D")


def printed_choice(n, qid, letter):
    """the stem runs; exactly the keyed choice shows its output"""
    def fn():
        c = cases(qid)["stem"]
        r = run_result(*c)
        assert r["compiled"] and not r["rc"], r.get("err")
        out = r["out"].rstrip("\n")
        right = [L for L, v in OPTIONS[qid].items() if v and v[-1].rstrip("\n") == out]
        eq(right, [letter], "%s choice showing the output" % qid)
        key_is(qid, letter)
    add(n)(fn)


printed_choice("11", "6406532158911", "A")
printed_choice("12", "6406532158913", "D")


@add("16")
def p16():
    q = "6406531338647"
    ok(stem(q).replace("class TestDance", "class Main"), "Dancer performs\nStreetDancer performs hip-hop")
    key_is(q, "D")


@add("17")
def p17():
    q = "6406532035157"
    ok(stem(q).replace("class Test", "class Main"), "General linear operation\nMatrix computation\nSparse Matrix description")
    key_is(q, "C")


@add("20")
def p20():
    q = "6406532158904"
    src = stem(q).replace("class AlgorithmTest", "class Main")
    lines = src.split("\n")
    at = {n: next(i for i, l in enumerate(lines) if "// LINE %d" % n in l) for n in (1, 2, 3, 4)}
    head = lines.index(next(l for l in lines if l.startswith("class MergeSort")))
    main_at = next(i for i, l in enumerate(lines) if l.startswith("public class Main"))
    base, rest = lines[:head], lines[main_at:]

    def build(method, body):
        child = ["class MergeSort extends SortingAlgorithm {", "    public MergeSort(int n) {", "        super(n);", "    }"] + method + ["}"]
        return "\n".join(base + child + ["public class Main {", "    public static void main(String[] args) {"] + body + ["    }", "}"])
    plain = ["        System.out.println(1);"]
    # LINE 1 alone: the override of the final method, with a body that is otherwise legal
    fails(build([lines[at[1]], "        return 100;", "    }"], plain), "// LINE 1")
    # LINE 2 alone: the same statement in a method with another name
    fails(build(["    public int other() {", lines[at[2]], "    }"], plain), "// LINE 2")
    fails(build([], [lines[at[3]]]), "// LINE 3")
    ok(build([], [lines[at[4]], "        System.out.println(s1.timeComplexity());"]), "400")
    key_is(q, "D")


@add("21")
def p21():
    q = "6406532158903"
    ok(stem(q).replace("class ResearchLab", "class Main"), "Processing general research data\nAnalyzing genome sequence file: covid_sequence.txt")
    key_is(q, "D")


@add("22")
def p22():
    q = "6406532158905"
    pyq_outcomes(T, q, cases(q), {"A": "CE", "B": "CE", "C": "CE", "D": "OK"}, "m1 and m2 are same")


# ---------------------------------------------------------------- transfers
@add("31")
def t31():
    fill_choice(C(31), T, lambda p: result(p) == ("THROWS", "Pen writes", "ClassCastException"))


@add("32")
def t32():
    q = T.q(C(32))
    kind, out, exc = result(stem_code(q))
    eq((kind, exc), ("THROWS", "ClassCastException"))
    eq(len(out.split("\n")), q["key"], "lines before the exception")


@add("33")
def t33():
    fill_choice(C(33), T, lambda p: result(p) == ("OK", "lamp\ntorch", ""))


@add("34")
def t34():
    q = T.q(C(34))
    boom(stem_code(q), "ClassCastException", q["key"])


@add("35")
def t35():
    boom(stem_code(T.q(C(35))), "NullPointerException", "top")


@add("36")
def t36():
    base = ('interface Opens { void open(); }\ninterface Lockable { void lock(); }\n'
            'class Desk implements Opens { public void open() { } }\nclass Gate extends Desk implements Lockable { public void lock() { } }\n')
    body = "Object[] arr = {new Gate(), new Desk()}; for (int i = 0; i < arr.length; i++) { ((%s) arr[i]).open(); }"
    judge(C(36), T, [("`Desk`", wrap(body % "Desk", base), "OK", True), ("`Opens`", wrap(body % "Opens", base), "OK", True),
                     ("`Gate`", wrap(body % "Gate", base), "THROWS", False), ("`Lockable`", wrap(body % "Lockable", base), "CE", False)])


@add("37")
def t37():
    fill_choice(C(37), T, lambda p: result(p) == ("OK", "eats", ""))


@add("38")
def t38():
    typed(C(38), T, "sailing\ndocked\nD")


@add("39")
def t39():
    base = "interface Lifts { default void lift() { } }\ninterface Tows { default void tow() { } }\nclass Crane implements Lifts, Tows { }\n"
    q = T.q(C(39))
    got = [L for L, o in zip("ABCD", q["options"]) if result(wrap(o.strip("`") + " c.lift(); c.tow();", base))[0] == "OK"]
    eq(got, keyed(q))


@add("40")
def t40():
    typed(C(40), T, "depth report\nprobe report")


@add("41")
def t41():
    base = ("interface Device { default void start() { } default void stop() { } }\ninterface Power { default void start() { } }\n"
            "abstract class Machine { public abstract void process(); }\nclass Robot extends Machine implements Device, Power { public void process() { } }\n")
    fails(wrap("new Robot().start();", base), "class Robot extends Machine")
    eq(key_text(T.q(C(41))), ["Compilation error"])


@add("42")
def t42():
    typed(C(42), T, "got map\nfetched map")


@add("43")
def t43():
    base = ('interface Ticket { String code(); }\nclass Hall { private class Seat implements Ticket { public String code() { return "s"; } }\n'
            "    Object first() { return new Seat(); } }\n")
    q = T.q(C(43))
    got = [L for L, o in zip("ABCD", q["options"]) if result(wrap(o.strip("`"), base))[0] == "OK"]
    eq(got, keyed(q))


@add("44")
def t44():
    output_choice(C(44), T, "chirp")


@add("45")
def t45():
    boom(stem_code(T.q(C(45))), "NullPointerException", "open")


@add("46")
def t46():
    typed(C(46), T, "chef cooks\nchef cooks pie")


@add("47")
def t47():
    base = 'class Top { String f() { return "T"; } }\nclass Mid extends Top { String f() { return "M"; } }\nclass Low extends Mid { }\n'
    q = T.q(C(47))
    got = [L for L, o in zip("ABC", q["options"]) if stdout(wrap(o.strip("`") + " System.out.println(x.f());", base)) == "M"]
    eq(got, keyed(q))


@add("48")
def t48():
    typed(C(48), T, "[tea!] 50")


@add("49")
def t49():
    q = T.q(C(49))
    eq(stdout(stem_code(q)), "pin 4\ntrue")
    eq(q["key"], "true")


@add("50")
def t50():
    base = "class Pipe { private int bore = 3; final int size() { return bore; } }\nclass Hose extends Pipe { }\n"
    q = T.q(C(50))
    got = [L for L, o in zip("ABCD", q["options"]) if result(wrap(o.strip("`"), base))[0] == "OK"]
    eq(got, keyed(q))


@add("51")
def t51():
    base = ('class Base { String run() { return "base"; } String run(int n) { return "base"; } }\n'
            'class Sub extends Base { @Override String run(int n) { return "sub"; } String run(String s) { return "sub"; } }\n')

    def p(call):
        return wrap("Base b = new Sub(); System.out.println(%s);" % call, base)
    eq([stdout(p("b.run(1)")), stdout(p("b.run()")), result(p('b.run("x")'))[0]], ["sub", "base", "CE"])
    eq(keyed(T.q(C(51))), ["A", "B", "C"])


@add("52")
def t52():
    output_choice(C(52), T, "false")


@add("53")
def t53():
    typed(C(53), T, "0 guest ops")


# ---------------------------------------------------------------- od-ctor
@add(101)
def c101():
    ok(TICKET(), "Ticket(String) open\nTicket()\nVipTicket(int) 2\nopen / 2")


def TICKET():
    # the player's program: the same classes as the topic file's TICKET listing
    s = open(os.path.join(HERE, "..", "js", "data", "topic-oop-dispatch.js"), encoding="utf-8").read()
    return s.split("var TICKET=`", 1)[1].split("`;", 1)[0]


def LAMP():
    return T.code("od-ctor", "The line you did not write")


@add(102)
def c102():
    ok(LAMP(), "base ready\narm ready")


@add(103)
def c103():
    fails(change(LAMP(), 'Lamp() { System.out.println("base ready"); }', "Lamp(int w) { }"), "DeskLamp()")


@add(104)
def c104():
    s = change(LAMP(), 'DeskLamp() { System.out.println("arm ready"); }',
               'DeskLamp() { this(3); System.out.println("arm ready"); }\n    DeskLamp(int h) { System.out.println("height " + h); }')
    ok(s, "base ready\nheight 3\narm ready")


@add(105)
def c105():
    fails(change(LAMP(), "    Lamp() {", "    private Lamp() {"), "DeskLamp()", msg="private access")


@add(106)
def c106():
    s = T.code("od-ctor", "A private field in the parent")
    ok(s, "mango-box 12")
    fails(change(s, 'super(fruit + "-box");', 'super("x"); label = fruit;'), "label = fruit;", msg="private access")


@add(107)
def c107():
    ok(T.code("od-ctor", "The early call"), "size seen: 0\nsize now: 40")


@add(108)
def c108():
    output_choice(C(108), T, "clay glaze")


@add(109)
def c109():
    q = T.q(C(109))
    got = [L for L, o in zip("ABCD", q["options"]) if result(wrap("new Gate();", "class Door { Door(String c) { } }\nclass Gate extends Door { %s }\n" % o.strip("`")))[0] == "OK"]
    eq(got, keyed(q))


@add(110)
def c110():
    typed(C(110), T, "null")


@add(188)
def c188():
    r = run_result({"Main.java": wrap("int x = missing;")}, "Main")
    eq(r["compiled"], False)


@add(190)
def c190():
    ok(wrap("System.out.println(new Box().size);", "class Box { int size; }"), "0")


@add(191)
def c191():
    ok(wrap("int[] a = {1}; int[] b = a; b[0] = 6; System.out.println(a[0]);"), "6")


@add(192)
def c192():
    ok(wrap("new Mug();", 'class Cup { Cup() { System.out.print("cup "); } }\nclass Mug extends Cup { Mug() { System.out.print("mug"); } }\n'), "cup mug")


# ---------------------------------------------------------------- od-overload
def GREET():
    return T.code("od-overload", "One override, one untouched")


TUBA = '    @Override\n    String blow(int times) { return "oompah x" + times; }'


@add(111)
def c111():
    ok(GREET(), "oompah x2\ntoot march")


@add(112)
def c112():
    ok(change(GREET(), TUBA, '    String blow(long times) { return "oompah x" + times; }'), "toot x2\ntoot march")


@add(113)
def c113():
    fails(change(GREET(), TUBA, '    @Override String blow(long times) { return "oompah x" + times; }'), "@Override")


@add(114)
def c114():
    fails(change(GREET(), TUBA, "    int blow(int times) { return 1; }"), "int blow(int times)")


@add(115)
def c115():
    ok(T.code("od-overload", "The written type of an argument"), "object bin\ntext bin")


@add(116)
def c116():
    ok(T.code("od-overload", "Same object, two answers"), "kitchen long\nkitchen int")


@add(117)
def c117():
    q = T.q(C(117))
    got = []
    for L, o in zip("ABCD", q["options"]):
        decl = o.strip("`").replace("{ }", "")
        body = " { return 0; }" if decl.startswith("int ") else " { }"
        src = wrap("", "class P { void log(int n) { } }\nclass C extends P { @Override %s%s }\n" % (decl, body))
        if result(src)[0] == "OK":
            got.append(L)
    eq(got, keyed(q))


@add(118)
def c118():
    output_choice(C(118), T, "double")


@add(119)
def c119():
    typed(C(119), T, "string")


# ---------------------------------------------------------------- od-dispatch
def DRINK():
    return T.code("od-dispatch", "Call through the parent")


@add(121)
def c121():
    ok(DRINK(), "steam, pour\norder: steam, pour")
    classes = DRINK()[:DRINK().index("public class Main")]
    ok(classes + wrap("Drink d = new Latte(); String s = d.serve(); String t = d.kind; System.out.println(s + t);"), "steam, pourplain")


@add(122)
def c122():
    ok(T.code("od-dispatch", "Fields and static methods"), "plain\ndrink shelf\nlatte")


@add(123)
def c123():
    ok(change(DRINK(), '    @Override\n    String serve() { return "steam, pour"; }\n', ""), "pour\norder: pour")


@add(124)
def c124():
    fails(change(DRINK(), "System.out.println(d.order());", "System.out.println(d.order());\n        System.out.println(d.art());"), "d.art()")


@add(125)
def c125():
    typed(C(125), T, "swim")


@add(126)
def c126():
    output_choice(C(126), T, "zone 1")


@add(127)
def c127():
    base = 'class Fan { String spin() { return "slow"; } }\nclass Turbo extends Fan { @Override String spin() { return "fast"; } }\n'
    q = T.q(C(127))
    got = [L for L, o in zip("ABC", q["options"]) if stdout(wrap(o.strip("`") + " System.out.println(f.spin());", base)) == "fast"]
    eq(got, keyed(q))


@add(193)
def c193():
    ok(wrap("P x = new C(); System.out.println(x.who());", 'class P { String who() { return "P"; } }\nclass C extends P { String who() { return "C"; } }\n'), "C")
    eq(keyed(T.q(C(193))), ["B"])


# ---------------------------------------------------------------- od-final
def VAULT():
    return T.code("od-final", "Whose secret?")


@add(131)
def c131():
    ok(VAULT(), "parent code\nchild code\nNorth Bank")


@add(132)
def c132():
    ok(change(VAULT(), "private String code()", "String code()"), "child code\nchild code\nNorth Bank")


@add(133)
def c133():
    fails(change(VAULT(), '    String code() { return "child code"; }', '    String code() { return "child code"; }\n    String bank() { return "mine"; }'), 'return "mine"')


@add(134)
def c134():
    fails(change(VAULT(), "Savings s = new Savings();", "Account s = new Savings();"), "s.code()", msg="private access")


@add(135)
def c135():
    ok(T.code("od-final", "Using a private value without touching it"), "10")


@add(136)
def c136():
    ok(T.code("od-final", "A final array that changes"), "34")
    fails(change(T.code("od-final", "A final array that changes"), "jar[0] = 30;", "jar = new int[2];"), "jar = new int[2];")


@add(137)
def c137():
    q = T.q(C(137))
    got = [L for L, o in zip("ABC", q["options"]) if result(wrap("", "class Kite { final void fly() { } private void tie() { } }\nclass Box extends Kite { %s }\n" % o.strip("`")))[0] == "OK"]
    eq(got, keyed(q))


@add(138)
def c138():
    typed(C(138), T, "cost 10")


@add(139)
def c139():
    ok(wrap('final StringBuilder b = new StringBuilder("a"); b.append("b"); System.out.println(b);'), "ab")


# ---------------------------------------------------------------- od-object
def COIN():
    return T.code("od-object", "Print a coin")


TOS = '    @Override\n    public String toString() { return "Coin(" + value + ")"; }'


@add(195)
def c195():
    ok(T.code("od-object", "One literal or a new object"), "true\nfalse\ntrue")


@add(196)
def c196():
    fails(wrap('boolean b = "a" instanceof Integer;'), 'instanceof Integer')
    ok(wrap("Object o = null; System.out.println(o instanceof String);"), "false")


@add(197)
def c197():
    ok(T.code("od-casts", "Counting instruments in a mixed array"), "2 of 3")


@add(141)
def c141():
    ok(COIN(), "Coin(5)\nkept Coin(5)")


@add(142)
def c142():
    fails(change(COIN(), "public String toString()", "String toString()"), "String toString()", msg="weaker access")


@add(143)
def c143():
    out = stdout(change(COIN(), TOS, '    public String tostring() { return "x"; }'))
    first = out.split("\n")[0]
    assert re.fullmatch(r"Coin@[0-9a-f]+", first), first


@add(144)
def c144():
    s = change(COIN(), TOS, '    public void toString() { System.out.println("x"); }')
    eq(result(s)[0], "CE")


@add(145)
def c145():
    ok(T.code("od-object", "Two seats, one place"), "false\ntrue\nfalse")


@add(146)
def c146():
    ok(T.code("od-object", "The overloaded equals"), "true\nfalse")


@add(147)
def c147():
    q = T.q(C(147))
    got = []
    for L, o in zip("ABCD", q["options"]):
        h = o.strip("`")
        body = " { }" if " void " in " " + h else ' { return "mine"; }'
        src = wrap("System.out.println(new Item());", "class Item { %s%s }\n" % (h, body))
        kind, out, _ = result(src)
        if kind == "OK" and out == "mine":
            got.append(L)
    eq(got, keyed(q))


@add(148)
def c148():
    q = T.q(C(148))
    got = [L for L, o in zip("ABC", q["options"]) if result(wrap("", "class Pin { int code; public boolean equals(Object o) { %s return true; } }\n" % o.strip("`")))[0] == "OK"]
    eq(got, keyed(q))


@add(149)
def c149():
    s = change(T.code("od-object", "Two seats, one place"), "System.out.println(a == b);", "System.out.println(a.equals(null));")
    ok(s, "false\ntrue\nfalse")


# ---------------------------------------------------------------- od-casts
def SHELF():
    return T.code("od-casts", "Guarded cast")


GUARD = """        if (!(item instanceof Playable)) {
            return "silent";
        }
"""


@add(151)
def c151():
    ok(SHELF(), "toot\nsilent\npluck")


@add(152)
def c152():
    ok(change(change(SHELF(), "instanceof Playable", "instanceof Harp"), "((Playable) item)", "((Harp) item)"), "silent\nsilent\npluck")


@add(153)
def c153():
    boom(change(SHELF(), GUARD, ""), "ClassCastException", "toot")


@add(154)
def c154():
    ok(change(SHELF(), "sound(new Stand())", "sound(null)"), "toot\nsilent\npluck")


@add(155)
def c155():
    boom(T.code("od-casts", "The compiler believes you"), "ClassCastException", "start")


@add(156)
def c156():
    ok(wrap(T.code("od-casts", "Pattern form of instanceof")), "4")


@add(157)
def c157():
    base = "interface Swim { void swim(); }\ninterface Fly { void fly(); }\nclass Duck implements Swim, Fly { public void swim() { } public void fly() { } }\n"
    q = T.q(C(157))
    got = [L for L, o in zip("ABC", q["options"]) if result(wrap("Swim s = new Duck(); " + o.strip("`"), base))[0] == "OK"]
    eq(got, keyed(q))


def instruments():
    s = SHELF()
    return s[:s.index("class Stand")]


@add(158)
def c158():
    q = T.q(C(158))
    base = ('interface Playable { String play(); }\nclass Flute implements Playable { public String play() { return "toot"; } }\n'
            'class Stand { }\n')
    got = [result(wrap("System.out.println(go(%s));" % re.search(r"go\((.*)\)", o)[1], base).replace(
        "public class Main {", "public class Main {\n    static String go(Object x) { return ((Playable) x).play(); }"))
        for o in q["options"]]
    eq([g[0] for g in got], ["THROWS", "OK", "THROWS"], "outcomes")
    eq([g[2] for g in got], ["ClassCastException", "", "NullPointerException"], "exception classes")
    eq([L for L, g in zip("ABC", got) if g[2] == "ClassCastException"], keyed(q))


@add(159)
def c159():
    typed(C(159), T, "yes\nyes")


@add(194)
def c194():
    fails(wrap('Object o = "hi"; o.length();'), "o.length()")
    eq(keyed(T.q(C(194))), ["A"])


# ---------------------------------------------------------------- od-abstract
def PLANT():
    return T.code("od-abstract", "Parent calls the blank")


@add(161)
def c161():
    ok(PLANT(), "water; sun; rarely")


@add(162)
def c162():
    fails(change(PLANT(), '    @Override\n    String need() { return "sun"; }\n', ""), "class Cactus extends Plant")


@add(163)
def c163():
    fails(change(PLANT(), "new Cactus()", "new Plant()"), "new Plant()", msg="abstract")


@add(164)
def c164():
    ok(change(PLANT(), '    @Override\n    String care() { return super.care() + "; rarely"; }\n', ""), "water; sun")


@add(165)
def c165():
    q = T.q(C(165))
    got = [L for L, o in zip("ABC", q["options"]) if result(wrap("", "abstract class Toy { abstract void play(); }\n%s\n" % o.strip("`")))[0] == "OK"]
    eq(got, keyed(q))


def GADGET():
    return T.code("od-abstract", "Two defaults, one answer")


@add(171)
def c171():
    ok(GADGET(), "photo+audio\nLensCo")


@add(172)
def c172():
    s = change(GADGET(), """class Gadget implements Camera, Recorder {
    @Override
    public String mode() {
        return Camera.super.mode() + "+" + Recorder.super.mode();
    }
}""", "class Gadget implements Camera, Recorder { }")
    fails(s, "class Gadget implements Camera, Recorder")


def WINS():
    return T.code("od-abstract", "A class against a default")


@add(173)
def c173():
    ok(WINS(), "costs 25")
    weaker = change(WINS(), "public int price() { return 25; }", "int price() { return 25; }")
    eq(result(weaker)[0], "CE")
    # two defaults where one interface extends the other: no clash, the child interface wins
    ok(wrap("new K().m();", 'interface Aa { default void m() { System.out.println("A"); } }\ninterface Bb extends Aa { default void m() { System.out.println("B"); } }\nclass K implements Aa, Bb { }\n'), "B")


@add(174)
def c174():
    base = "interface Lid { static int size() { return 4; } default int rim() { return 1; } }\nclass Jar implements Lid { }\n"
    q = T.q(C(174))
    got = [L for L, o in zip("ABC", q["options"]) if result(wrap("System.out.println(%s);" % o.strip("`"), base))[0] == "CE"]
    eq(got, keyed(q))


@add(175)
def c175():
    typed(C(175), T, "2")


# ---------------------------------------------------------------- od-inner
def OVEN():
    return T.code("od-inner", "Order of a callback")


@add(181)
def c181():
    ok(OVEN(), "turn 1 at minute 1\nturn 2 at minute 2\ntimer done")


@add(182)
def c182():
    ok(change(OVEN(), "            listener.at(m);\n", ""), "timer done")


@add(183)
def c183():
    ok(change(OVEN(), "Timer.run(2, new Egg());", 'Timer.run(2, m -> System.out.println("beep " + m));'), "beep 1\nbeep 2\ntimer done")


def LIST():
    return T.code("od-inner", "A hidden walker")


@add(184)
def c184():
    ok(LIST(), "dawn\nnoon")


@add(185)
def c185():
    typed(C(185), T, "ABC")


def playlist(line):
    s = LIST()
    return s[:s.index("public class Main")] + wrap(line)


@add(186)
def c186():
    q = T.q(C(186))
    got = [L for L, o in zip("ABCD", q["options"]) if result(playlist(o.strip("`")))[0] == "OK"]
    eq(got, keyed(q))
    fails(playlist("Cursor c = new Playlist().cursor(); c.position();"), "c.position()")


@add(187)
def c187():
    q = T.q(C(187))
    ok(playlist("Playlist p = new Playlist(); Cursor a = p.cursor(); Cursor b = p.cursor(); a.take(); int n = 0; while (b.more()) { b.take(); n++; } System.out.println(n);"), str(q["key"]))


# ---------------------------------------------------------------- practice
@add(201)
def c201():
    fill_choice(C(201), T, lambda p: result(p) == ("OK", "C2 B A", ""))


@add(202)
def c202():
    q = T.q(C(202))
    got = []
    for L, o in zip("ABC", q["options"]):
        src = wrap('Base p = new Till(); System.out.println(p.pay(3));', 'class Base { String pay(long x) { return "L"; } }\nclass Till extends Base { %s }\n' % o.strip("`"))
        if result(src)[:2] == ("OK", "T"):
            got.append(L)
    eq(got, keyed(q))


@add(203)
def c203():
    typed(C(203), T, "in seconds")


@add(204)
def c204():
    base = 'class Mammal { String move() { return "walk"; } }\nclass Whale extends Mammal { @Override String move() { return "swim"; } void spout() { } }\n'
    ok(wrap("Mammal m = new Whale(); System.out.println(m.move());", base), "swim")
    fails(wrap("Mammal m = new Whale(); m.spout();", base), "m.spout()")
    eq(keyed(T.q(C(204))), ["A", "B"])


@add(205)
def c205():
    base = "class Gear { private int teeth() { return 8; } int count() { return teeth(); } }\nclass Sprocket extends Gear { public int teeth() { return 12; } }\n"
    ok(wrap("Gear g = new Sprocket(); System.out.println(g.count());", base), "8")
    eq(key_text(T.q(C(205))), ["`8`"])


@add(206)
def c206():
    q = T.q(C(206))
    got = [L for L, o in zip("ABCD", q["options"]) if result(wrap("", "class Lock { private int pin = 4; final void open() { } }\nclass Safe extends Lock { %s }\n" % o.strip("`")))[0] == "CE"]
    eq(got, keyed(q))


@add(207)
def c207():
    typed(C(207), T, "v=(null)")


@add(208)
def c208():
    out = stdout(wrap("System.out.println(new Gauge());", 'class Gauge { public String toString(int width) { return "mine"; } }'))
    assert out.startswith("Gauge@"), out
    eq(keyed(T.q(C(208))), ["A"])


@add(209)
def c209():
    q = T.q(C(209))
    got = []
    for L, o in zip("ABC", q["options"]):
        src = wrap('System.out.println(new Key(1).equals("1"));', "class Key { int n; Key(int n) { this.n = n; } public boolean equals(Object o) { %s } }\n" % o.strip("`"))
        if result(src)[:2] == ("OK", "false"):
            got.append(L)
    eq(got, keyed(q))


@add(210)
def c210():
    typed(C(210), T, "false true")


PET = "class Pet { }\nclass Dog extends Pet { void bark() { } }\n"


@add(211)
def c211():
    q = T.q(C(211))
    got = [L for L, o in zip("ABC", q["options"]) if result(wrap("Pet p = new Dog(); " + o.strip("`"), PET))[0] == "OK"]
    eq(got, keyed(q))


@add(212)
def c212():
    q = T.q(C(212))
    got = [L for L, o in zip("ABC", q["options"]) if result(wrap(o.strip("`") + " x.length();"))[0] == "OK"]
    eq(got, keyed(q))


@add(213)
def c213():
    base = 'interface Seal { static String mark() { return "S"; } }\nclass Letter implements Seal { }\n'
    q = T.q(C(213))
    got = [L for L, o in zip("ABC", q["options"]) if result(wrap(o.strip("`"), base))[:2] == ("OK", "S")]
    eq(got, keyed(q))


@add(214)
def c214():
    q = T.q(C(214))
    got = [L for L, o in zip("ABC", q["options"]) if stdout(wrap("Object o = Integer.valueOf(3); System.out.println(%s);" % o.strip("`"))) == "true"]
    eq(got, keyed(q))


@add(215)
def c215():
    ok(wrap("new Oil();", 'abstract class Art { Art() { System.out.println("frame"); } }\nclass Oil extends Art { }\n'), "frame")
    eq(key_text(T.q(C(215))), ["Prints `frame`"])


@add(216)
def c216():
    q = T.q(C(216))
    got = []
    for L, o in zip("ABC", q["options"]):
        src = wrap("System.out.println(new X().bill());", "abstract class Job { abstract int cost(); int bill() { return cost() * 2; } }\n%s\n" % o.strip("`"))
        if result(src)[:2] == ("OK", "10"):
            got.append(L)
    eq(got, keyed(q))


@add(217)
def c217():
    typed(C(217), T, "pad")


@add(218)
def c218():
    base = 'abstract class Pad { }\ninterface Pen { default String tap() { return "pen"; } }\nclass Tablet extends Pad implements Pen { }\n'
    ok(wrap("Pen p = new Tablet(); System.out.println(p.tap());", base), "pen")
    eq(key_text(T.q(C(218))), ["`pen`"])


@add(219)
def c219():
    boom(wrap("new Holder().go();", "interface Listener { void done(); }\nclass Holder { Listener listener; void go() { listener.done(); } }\n"), "NullPointerException")
    eq(keyed(T.q(C(219))), ["A"])


@add(220)
def c220():
    base = 'interface Sent { void onSent(); }\nclass Mailer { static void send(Sent s) { s.onSent(); System.out.println("send ends"); } }\n'
    ok(wrap('Mailer.send(() -> System.out.println("onSent ends")); System.out.println("main ends");', base), "onSent ends\nsend ends\nmain ends")
    eq(keyed(T.q(C(220))), ["A"])


# ---------------------------------------------------------------- topic test
@add(221)
def c221():
    q = T.q(C(221))
    eq(stdout(stem_code(q)), q["key"])
    eq(q["key"], "0 3")


@add(222)
def c222():
    output_choice(C(222), T, "child")


@add(223)
def c223():
    base = ('interface Rolls { void roll(); }\nclass Toy { }\nclass Drone extends Toy implements Rolls { public void roll() { } }\n'
            'class Top extends Drone { }\nclass Kite extends Toy { }\n')
    start = "Toy t = new Top(); "
    judge(C(223), T, [
        ("((Rolls) t).roll();", wrap(start + "((Rolls) t).roll();", base), "OK", True),
        ("instanceof Drone", wrap(start + 'if (!(t instanceof Drone)) throw new IllegalStateException();', base), "OK", True),
        ("t.roll();", wrap(start + "t.roll();", base), "CE", False),
        ("(Kite) t", wrap(start + "Kite k = (Kite) t;", base), "THROWS", False)])


@add(224)
def c224():
    typed(C(224), T, "#3 false true")


@add(225)
def c225():
    base = ('interface A1 { default String id() { return "i"; } static String kind() { return "k"; } }\n'
            'class Base { public String id() { return "c"; } }\nclass Both extends Base implements A1 { }\n')
    ok(wrap("System.out.println(new Both().id() + A1.kind());", base), "ck")
    fails(wrap("new Both().kind();", base), "new Both().kind()")
    eq(keyed(T.q(C(225))), ["A", "B"])


@add(228)
def c228():
    typed(C(228), T, "[][01]")


@add(226)
def c226():
    typed(C(226), T, "old-two")


@add(227)
def c227():
    base = "interface Mark { void go(); }\nclass Box { private class Chip implements Mark { public void go() { } } public Mark make() { return new Chip(); } }\n"
    fails(wrap("Box.Chip c;", base), "Box.Chip c;", msg="private access")
    ok(wrap("Mark m = new Box().make(); m.go();", base), "")
    eq(keyed(T.q(C(227))), ["A"])


if __name__ == "__main__":
    main()
