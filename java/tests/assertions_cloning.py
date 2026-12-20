#!/usr/bin/env python3
"""Checks behind every program, output and key of topic cloning.
01-09: past questions (bank code, with a changed program for the wrong choices). 31-39: their transfers.
101-708: lessons, players, quizzes, practice, test. Exception messages and identity hash codes are never asserted.
Run: python3 -I tests/assertions_cloning.py"""
import os, re, sys
HERE = os.path.dirname(os.path.abspath(__file__))
sys.path.insert(0, HERE)
import javalib  # noqa: E402
from javalib import check, eq, main, jdk_lock  # noqa: E402
from topiclib import (Topic, change, ok, fails, boom, wrap, stem_code, result, stdout, typed, ticks,  # noqa: E402
                      keyed, key_text)
from bank_code_q2 import CODE, OPTIONS  # noqa: E402

T = Topic("cloning")


def add(n):
    def deco(fn):
        return check("Tcloning-%s" % n)(fn)
    return deco


def C(n):
    return "Tcloning-%s" % n


CNSE = "CloneNotSupportedException"


def edits(src, *pairs):
    """apply (old, new) text changes; every old text must be present"""
    for old, new in pairs:
        src = change(src, old, new)
    return src


# ---------------------------------------------------------------- past questions
def bank_text(v):
    """the output a bank choice shows, without its fence or backticks"""
    return "\n".join(x for x in v.split("\n") if not x.startswith("```")).strip().strip("`")


def program(qid):
    src = CODE[qid][0]
    q = T.pyqs[qid]
    if q.get("assumed"):
        parts = dict((m[1], m[2].strip()) for m in re.finditer(r"// inside class (\w+)\n(.*?)(?=\n\n// inside|\Z)", q["assumed"], re.S))
        anchors = {"Address": "private int pinCode;", "Temple": "private String tempName;",
                   "Person": "String name;", "Instructor": "int salary;"}
        for cls, body in parts.items():
            src = change(src, anchors[cls], anchors[cls] + "\n" + body)
    name = re.search(r"^public class (\w+)", src, re.M)
    return {(name[1] if name else "Main") + ".java": src}, (name[1] if name else "Main"), src


def shown(qid, letter):
    opts = OPTIONS[qid]
    v = opts[letter]
    return bank_text("\n".join(v) if isinstance(v, list) else v)


def pyq(qid, key, variants):
    """the stem prints exactly the keyed choice and no other; variants[letter] = list of text changes whose
    program prints exactly that wrong choice (this shows which mistake leads there)"""
    f, name, src = program(qid)
    r = javalib.run_result(f, name)
    assert r["compiled"] and not r["rc"], r.get("err")
    out = javalib._norm(r["out"])
    letters = sorted(OPTIONS[qid])
    eq([L for L in letters if shown(qid, L) == out], [key], qid + " choices showing the output")
    q = T.pyqs[qid]
    eq(keyed(q), [key], "stored key")
    eq(q["sol"]["optionNotes"][key].get("outcome"), "RUN_OK")
    eq(sorted(variants), [L for L in letters if L != key], "one changed program per wrong choice")
    for L, pairs in variants.items():
        g = {k: edits(v, *pairs) for k, v in f.items()}
        r = javalib.run_result(g, name)
        assert r["compiled"] and not r["rc"], "%s %s: %s" % (qid, L, r.get("err", "")[:500])
        eq(javalib._norm(r["out"]), shown(qid, L), "%s changed program for choice %s" % (qid, L))


@add("01")
def p01():
    jdk_lock()
    deep = ("Temple t = (Temple) super.clone();", 'Temple t = (Temple) super.clone();\n        t.adr = new Address(adr.city, adr.pinCode);')
    city = ("private String city;", "String city;")
    pin = ("private int pinCode;", "int pinCode;")
    pyq("640653352017", "B", {
        "A": [city, pin, deep],
        "C": [("Temple t2 = t1.clone();", "Temple t2 = t1.clone(); t2 = t1;")],
        "D": [('t2.getAddress().setCity("Amritsar");', "")]})


@add("02")
def p02():
    pyq("640653586831", "C", {
        "A": [("Square s2 = s1.clone();", "Square s2 = s1.clone(); s2 = s1;")],
        "B": [("s1.side = 3;", "")],
        "D": [("implements Shape, Cloneable", "implements Shape")]})


@add("03")
def p03():
    pyq("640653690145", "D", {
        "A": [("i2.salary = 240000;", "i2.salary = 240000; i1.salary = 240000;")],
        "B": [("i2.salary = 240000;", "i1.salary = 240000;")],
        "C": [("i2.salary = 240000;", "")]})


STUDENTS = [("g.student1 = g.student1.clone();", ""), ("g.student2 = g.student2.clone();", "")]


@add("04")
def p04():
    pyq("640653771176", "C", {
        "A": STUDENTS + [('obj2.gameName = "XYZ";', "")],
        "B": [("Game obj2 = obj1.clone();", "Game obj2 = obj1;")],
        "D": STUDENTS})


@add("05")
def p05():
    pyq("640653854264", "D", {
        "A": [("clonedLibrary.books.add(book.clone());", "clonedLibrary.books.add(book);")],
        "B": [('library2.books.get(0).title = "Hanging";', "")],
        "C": [('library2.books.get(0).title = "Hanging";', 'library2.books.get(0).title = "Hanging"; library2.books.get(1).title = "Hanging";')]})


@add("06")
def p06():
    eq(T.pyqs["6406531173281"]["repeatOf"], "640653586831")
    pyq("6406531173281", "A", {
        "B": [("car1.mileage = 30;", "")],
        "C": [("Car car2 = car1.clone();", "Car car2 = car1.clone(); car2 = car1;")],
        "D": [("implements Vehicle, Cloneable", "implements Vehicle")]})


@add("07")
def p07():
    pyq("6406531338644", "B", {
        "A": [("s1.width = 10;", "s1.width = 10; s1.height = 10;")],
        "C": [("s1.width = 10;", "")],
        "D": [("implements Shape, Cloneable", "implements Shape")]})


@add("08")
def p08():
    deep = ("return super.clone();", "Aircraft c = (Aircraft) super.clone();\n        c.flightHours = flightHours.clone();\n        return c;")
    third = ("Aircraft a3 = a1;", "Aircraft a3 = (Aircraft) a1.clone();")
    pyq("6406532035153", "A", {
        "B": [deep],
        "C": [deep, third],
        "D": [deep, third, ("a2.flightHours[1] = 90;", "")]})


@add("09")
def p09():
    deep = ("this.features = d.features;", "this.features = d.features.clone();")
    first = ('d2.name = "SalesData";', 'd2.name = "SalesData"; d1.name = "SalesData";')
    pyq("6406532158912", "A", {
        "B": [deep],
        "C": [deep, ("Dataset d3 = d1;", "Dataset d3 = new Dataset(d1);"), first],
        "D": [deep, first]})


def transfer(qid):
    return T.pyqs[qid]["sol"]["transfer"]


def run_transfer(qid, want):
    q = transfer(qid)
    out = stdout(stem_code(q))
    eq(out, str(q["key"]), qid + " transfer key")
    eq(out, want)


@add("31")
def t31():
    run_transfer("640653352017", "Lal tin Sen red")


@add("32")
def t32():
    run_transfer("640653586831", "8")


@add("33")
def t33():
    run_transfer("640653690145", "Ravi-2 3 Ravi-2 5")


@add("34")
def t34():
    run_transfer("640653771176", "1 7 1 false")


@add("35")
def t35():
    run_transfer("640653854264", "[rent]\n[rent, gym]")


@add("36")
def t36():
    run_transfer("6406531173281", "4540")


def fill_result(q, text):
    return result(change(stem_code(q), "/* FILL */", text))


@add("37")
def t37():
    q = transfer("6406531338644")
    got = [fill_result(q, o.strip("`"))[:2] for o in q["options"]]
    eq(got, [("CE", ""), ("OK", "true"), ("CE", "")])
    eq(keyed(q), ["B"])


@add("38")
def t38():
    run_transfer("6406532035153", "blue 3\nred 5\nblue 3")


@add("39")
def t39():
    run_transfer("6406532158912", "lunch dal dinner roti")


# ---------------------------------------------------------------- helpers for lessons and questions
def says(body, out, types=""):
    ok(wrap(body, types), out)


def pick(cid, want_letters):
    eq(keyed(T.q(C(cid))), sorted(want_letters), cid)


def sa(cid, want):
    typed(C(cid), T, want)


def fill_output(cid, want):
    """choices are code for /* FILL */; exactly the keyed ones print `want`"""
    q = T.q(C(cid))
    got = [L for L, o in zip("ABCD", q["options"]) if fill_result(q, o.strip("`"))[:2] == ("OK", want)]
    eq(got, keyed(q), "choices printing " + want)


DOT = """class Dot implements Cloneable {
    int x = 1;
    public Dot clone() throws CloneNotSupportedException { return (Dot) super.clone(); }
}"""
BOX = """class Box {
    int size = 1;
}"""


def in_main(body, types="", throws=True):
    s = wrap(body, types)
    return s.replace("String[] args) {", "String[] args) throws Exception {") if throws else s


def prints(body, out, types=""):
    ok(in_main(body, types), out)


# ---------------------------------------------------------------- prerequisite checks
@add(101)
def c101():
    sa_free = "int[] a = {4}; int[] b = a; b[0] = 9; System.out.println(a[0]);"
    says(sa_free, "9")
    eq(T.q(C(101))["key"], 9)


@add(102)
def c102():
    says("Animal a = new Cow(); System.out.print(a.cry());", "moo",
         'class Animal { String cry() { return "..."; } }\nclass Cow extends Animal { String cry() { return "moo"; } }')
    pick(102, "B")


@add(103)
def c103():
    t = "class W { static void nap() throws InterruptedException { } }"
    fails(wrap("W.nap();", t), "W.nap();")
    ok(wrap("try { W.nap(); } catch (InterruptedException e) { }", t), "")
    ok(in_main("W.nap();", t), "")
    pick(103, "B")


@add(104)
def c104():
    says('int x = 3; int y = x; y = 8; System.out.println(x + " " + y);', "3 8")
    eq(T.q(C(104))["key"], "3 8")


# ---------------------------------------------------------------- alias vs copy
def LAMP():
    return T.code("cl-alias", "One lamp, two names")


@add(111)
def c111():
    ok(LAMP(), "60 60 45\ntrue false")


SPARE = "        Lamp spare = hall.clone();\n"


@add(112)
def c112():
    ok(change(LAMP(), SPARE, "        Lamp spare = same;\n"), "65 65 65\ntrue true")


@add(113)
def c113():
    ok(edits(LAMP(), (SPARE, ""), ("same.watts = 60;\n", "same.watts = 60;\n" + SPARE)), "60 60 65\ntrue false")


@add(114)
def c114():
    ok(change(LAMP(), "spare.watts += 5;", "hall.watts += 5;"), "65 65 40\ntrue false")


@add(115)
def c115():
    ok(T.code("cl-alias", "Text, numbers and a third name"), "built Anu\nAnu on 3\nBela on 7\nBela on 7")


@add(116)
def c116():
    prints('Dial o1 = new Dial(); Dial red = o1, blue = o1.clone(), green = o1; green.mark = 11; System.out.println(red.mark + " " + blue.mark + " " + green.mark);',
           "11 2 11", "class Dial implements Cloneable { int mark = 2; public Dial clone() throws CloneNotSupportedException { return (Dial) super.clone(); } }")


@add(117)
def c117():
    s = 'static_show(a, b, c);'
    types = """class Dial implements Cloneable {
    int mark;
    public Dial clone() throws CloneNotSupportedException { return (Dial) super.clone(); }
    static void show(Dial a, Dial b, Dial c) { System.out.println(a.mark + " " + b.mark + " " + c.mark); }
}"""
    body = "Dial a = new Dial(), b, c; a.mark = 2; b = a.clone(); c = a; S c.mark = 8; S b.mark = a.mark + 1; S c = b; c.mark = 0; S".replace("S", "Dial.show(a, b, c);")
    prints(body, "2 2 2\n8 2 8\n8 9 8\n8 0 0", types)


SUPER = """class Lamp implements Cloneable {
    static int built = 0;
    int watts = 40;
    String place = new String("hall");
    Lamp() { built++; }
    public Lamp clone() throws CloneNotSupportedException { return (Lamp) super.clone(); }
}"""


@add(121)
def c121():
    prints('Lamp hall = new Lamp(); Lamp spare = hall.clone(); System.out.println(Lamp.built + " " + spare.watts); spare.watts += 5; System.out.println(hall.watts + " " + spare.watts + " " + (spare.getClass() == hall.getClass()));',
           "1 40\n40 45 true", SUPER)


@add(122)
def c122():
    prints('Lamp hall = new Lamp(); Lamp spare = hall.clone(); System.out.println((spare.place == hall.place) + " " + (spare == hall));', "true false", SUPER)


@add(131)
def c131():
    sa(131, "1 6 6")


@add(132)
def c132():
    prints('Lamp x = new Lamp(); int before = Lamp.built; Lamp y = x.clone(); System.out.println((x == y) + " " + (y.getClass() == x.getClass()) + " " + (Lamp.built - before));',
           "false true 0", SUPER)
    pick(132, "AB")


@add(133)
def c133():
    sa(133, "stop null")


# ---------------------------------------------------------------- shallow
def SUITCASE():
    return T.code("cl-shallow", "Pack a second suitcase")


@add(201)
def c201():
    prints("D a = new D(); D b = a.clone(); System.out.println(a.data == b.data);", "true",
           "class D implements Cloneable { int[] data = {1}; public D clone() throws CloneNotSupportedException { return (D) super.clone(); } }")
    pick(201, "A")


@add(211)
def c211():
    ok(SUITCASE(), "12 Pune 8\n15 Pune 8")


@add(212)
def c212():
    s = change(SUITCASE(), "        yours.kilos = 15;\n",
               '        System.out.println((mine != yours) + " " + (mine.label == yours.label) + " " + (mine.pockets == yours.pockets));\n        yours.kilos = 15;\n')
    ok(s, "true true true\n12 Pune 8\n15 Pune 8")


@add(213)
def c213():
    ok(change(SUITCASE(), 'yours.label.city = "Pune";', 'yours.label = new Label("Pune");'), "12 Goa 8\n15 Pune 8")


@add(214)
def c214():
    ok(change(SUITCASE(), "        System.out.println(mine.show());", "        mine.pockets[1] = 30;\n        System.out.println(mine.show());"), "12 Pune 30\n15 Pune 30")


@add(215)
def c215():
    ok(change(SUITCASE(), "Suitcase yours = mine.clone();", "Suitcase yours = mine;"), "15 Pune 8\n15 Pune 8")


@add(216)
def c216():
    ok(T.code("cl-shallow", "Share, then separate"), "9 4 red-blue\n0 6 green")


@add(217)
def c217():
    prints('N a = new N(); N b = a.clone(); b.name = b.name.toUpperCase(); System.out.println(a.name + " " + b.name);', "kim KIM",
           'class N implements Cloneable { String name = "kim"; public N clone() throws CloneNotSupportedException { return (N) super.clone(); } }')


def block_src(sid, title):
    return T.code(sid, title)


@add(218)
def c218():
    ok(block_src("cl-shallow", "A new list with old elements"), "[oxen] [oxen, yak]")


@add(219)
def c219():
    q = [b for b in T.section("cl-shallow")["deep"] if b.get("id") == "cl-ym-shallow"][0]
    types = "class Crate implements Cloneable { int size = 2; int[] items = {5}; public Crate clone() throws CloneNotSupportedException { return (Crate) super.clone(); } }"
    got = []
    for i, c in enumerate(q["choices"]):
        out = stdout(in_main("Crate p = new Crate(); Crate q = p.clone(); %s System.out.println(p.items[0]);" % c.strip("`"), types))
        if out == "5":
            got.append(i)
    eq(got, [q["key"]])


@add(231)
def c231():
    sa(231, "7 2")


@add(232)
def c232():
    q = T.q(C(232))
    types = "class P implements Cloneable { int[] t = {1}; public P clone() throws CloneNotSupportedException { return (P) super.clone(); } }"
    got = [L for L, o in zip("ABC", q["options"]) if stdout(in_main("P a = new P(); P b = a.clone(); %s System.out.println(a.t[0]);" % o.strip("`"), types)) == "2"]
    eq(got, keyed(q))


@add(233)
def c233():
    q = T.q(C(233))
    eq([i for i in ("0", "1") if fill_result(q, i)[:2] == ("OK", "5 1")], [q["key"]])


# ---------------------------------------------------------------- deep
def DRONE():
    return T.code("cl-deep", "A drone with its own parts")


@add(301)
def c301():
    prints("int[] data = {7}; int[] c = data.clone(); c[0] = 1; System.out.println(data[0]);", "7")
    pick(301, "A")


@add(311)
def c311():
    ok(DRONE(), "A1 900 2\nB2 1200 3")


@add(312)
def c312():
    s = change(DRONE(), "        copy.motor = motor.clone();\n",
               '        System.out.println((copy.motor == motor) + " " + (copy.route == route));\n        copy.motor = motor.clone();\n')
    ok(s, "true true\nA1 900 2\nB2 1200 3")


@add(313)
def c313():
    ok(change(DRONE(), "        copy.route = route.clone();\n", ""), "A1 900 3\nB2 1200 3")


@add(314)
def c314():
    ok(change(DRONE(), "        copy.motor = motor.clone();\n", ""), "A1 1200 2\nB2 1200 3")


@add(315)
def c315():
    bad = change(DRONE(), "new Motor(900)", "null")
    boom(bad, "NullPointerException")
    # the guard lets clone() finish; only the later use of the missing motor is removed
    fixed = edits(bad, ("copy.motor = motor.clone();", "copy.motor = motor == null ? null : motor.clone();"),
                  ("        b.motor.rpm = 1200;\n", ""), ('return code + " " + motor.rpm + " " + route[0];', 'return code + " " + motor + " " + route[0];'))
    ok(fixed, "A1 null 2\nB2 null 3")


@add(316)
def c316():
    ok(T.code("cl-deep", "A garden bed with plants"), "[fern=10, mint=4]\n[mint=25, sage=2]")


@add(317)
def c317():
    ok(T.code("cl-deep", "A grid that is only half copied"), "7 2\n7 8")


@add(318)
def c318():
    fails(change(DRONE(), "    int[] route;\n", "    final int[] route;\n"), "copy.route = route.clone();")


@add(319)
def c319():
    ok(T.code("cl-deep", "Copying the rows too"), "[[1, 2], [3]] [[1, 40], [3]]")


@add(320)
def c320():
    types = """class H implements Cloneable {
    java.util.ArrayList<int[]> list = new java.util.ArrayList<>();
    public H clone() throws CloneNotSupportedException {
        H copy = (H) super.clone();
        copy.list = new java.util.ArrayList<>(list);
        return copy;
    }
    static void show(H a, H c) { System.out.println(a.list.get(0)[0] + " " + c.list.get(0)[0] + " " + c.list.size()); }
}"""
    body = "H a = new H(); a.list.add(new int[] {5}); H c = a.clone(); S c.list.get(0)[0] = 6; S c.list.add(new int[] {9}); S c.list.set(0, new int[] {0}); S".replace("S", "H.show(a, c);")
    prints(body, "5 5 1\n6 6 1\n6 6 2\n6 0 2", types)


@add(331)
def c331():
    sa(331, "9 5")


@add(332)
def c332():
    q = T.q(C(332))
    types = """class P implements Cloneable {
    int[] scores = {1};
    public P clone() throws CloneNotSupportedException {
        P copy = (P) super.clone();
        /* FILL */
        return copy;
    }
}"""
    src = in_main("P a = new P(); System.out.println(a.clone().scores != a.scores);", types)
    got = [L for L, o in zip("ABC", q["options"]) if stdout(change(src, "/* FILL */", o.strip("`"))) == "true"]
    eq(got, keyed(q))


@add(333)
def c333():
    sa(333, "1 8")


@add(334)
def c334():
    s = edits(DRONE(), ("    int[] route;\n", '    int[] route;\n    StringBuilder log = new StringBuilder();\n'),
              ('        System.out.println(a.show());', '        System.out.println(a.log == b.log);\n        System.out.println(a.show());'))
    ok(s, "true\nA1 900 2\nB2 1200 3")
    pick(334, "A")


# ---------------------------------------------------------------- contract and inheritance
def GATE():
    return T.code("cl-contract", "Stamp yes, token no")


@add(401)
def c401():
    prints("System.out.println(Cloneable.class.getDeclaredMethods().length + \" \" + Cloneable.class.isInterface());", "0 true")
    pick(401, "A")


@add(411)
def c411():
    ok(GATE(), "stamp 5\nrefused\nend")


@add(412)
def c412():
    ok(change(GATE(), "class Token {", "class Token implements Cloneable {"), "stamp 5\ntoken 2\nend")


@add(413)
def c413():
    ok(change(GATE(), "class Stamp implements Cloneable {", "class Stamp {"), "refused\nend")


@add(414)
def c414():
    s = edits(GATE(), ("        try {\n", ""), ('        } catch (CloneNotSupportedException e) {\n            System.out.println("refused");\n        }\n', ""))
    r = javalib.compile_result({"Main.java": s})
    assert r["rc"] and "unreported exception CloneNotSupportedException" in r["err"], r["err"][:500]


@add(415)
def c415():
    ok(T.code("cl-contract", "Cloning through the parent type"), "chord Organ\n8 3 9\ntrue")


@add(416)
def c416():
    ok(T.code("cl-contract", "A child adds a field"), "2 10\n3 10")


def contrast(sid):
    return next(b for b in T.section(sid)["core"] if b["t"] == "contrast")


@add(417)
def c417():
    b = contrast("cl-contract")
    for side, body, good in (("left", "Pen p = new Pen().clone();", False), ("right", "Pen p = new Pen().clone();", True)):
        src = wrap(body + ' System.out.println("copied");', "class Pen implements Cloneable {\n" + b[side]["code"] + "\n}")
        if good:
            ok(src, "copied")
        else:
            fails(src, "new Pen().clone()")
            ok(src.replace("String[] args) {", "String[] args) throws Exception {"), "copied")


@add(418)
def c418():
    types = """class Parent implements Cloneable {
    public Parent clone() { return new Parent(); }
}
class Child extends Parent { }"""
    boom(wrap('System.out.println("go"); Child c = (Child) new Child().clone();', types), "ClassCastException", "go")


@add(419)
def c419():
    fails(in_main("Box box = new Box(); box.clone();", BOX), "box.clone()")
    fails(in_main("Box box = new Box(); box.clone();", BOX.replace("class Box", "class Box implements Cloneable")), "box.clone()")


@add(420)
def c420():
    fails(wrap("", "class Box implements Cloneable { public Box clone() { return (Box) super.clone(); } }"), "super.clone()")


@add(421)
def c421():
    types = "class Box implements Cloneable { public Object clone() throws CloneNotSupportedException { return super.clone(); } }"
    fails(in_main("Box box = new Box(); Box b = box.clone();", types), "Box b = box.clone();")
    ok(in_main("Box box = new Box(); Box b = (Box) box.clone();", types), "")


@add(422)
def c422():
    ok(in_main("Dot box = new Dot(); Dot b = box.clone();", DOT), "")


@add(423)
def c423():
    types = """class Base implements Cloneable {
    public Base clone() { return null; }
}
class Kid extends Base {
    public Kid clone() throws CloneNotSupportedException { return null; }
}"""
    fails(wrap("", types), "public Kid clone()")


@add(424)
def c424():
    ok(wrap('int[] ints = {3}; int[] copy = ints.clone(); System.out.println(copy[0] + " " + (copy != ints));'), "3 true")


@add(425)
def c425():
    q = [b for b in T.section("cl-contract")["deep"] if b.get("id") == "cl-ym-gate"][0]
    types = q["state"]["code"].split("\n// in main")[0]
    boom(in_main("Key k = new Key().clone();", types), CNSE)
    eq(q["key"], 0)


@add(426)
def c426():
    types = "class Q { }"
    body = 'try { Q q = new Q(); } catch (CloneNotSupportedException e) { }'
    r = javalib.compile_result({"Main.java": wrap(body, types)})
    assert r["rc"] and "is never thrown" in r["err"], r["err"][:500]


@add(431)
def c431():
    types = "class Q implements java.io.Serializable { public Q clone() throws CloneNotSupportedException { return (Q) super.clone(); } }"
    ok(wrap('try { new Q().clone(); System.out.println("copy"); } catch (CloneNotSupportedException e) { System.out.println("threw"); }', types), "threw")
    pick(431, "A")


@add(432)
def c432():
    sa(432, "leaf false")


@add(433)
def c433():
    q = T.q(C(433))
    types = """class Cart implements Cloneable {
    public Cart clone() throws CloneNotSupportedException { return (Cart) super.clone(); }
}
class BigCart extends Cart { }"""
    got = [L for L, o in zip("ABC", q["options"]) if result(in_main("BigCart big = new BigCart(); %s" % o.strip("`"), types))[0] == "OK"]
    eq(got, keyed(q))


@add(434)
def c434():
    ok(wrap("int[] a = {1}; int[] b = a.clone(); System.out.println(b[0]);"), "1")
    eq(T.q(C(434))["key"], "False")


# ---------------------------------------------------------------- copy constructors
def PLAYLIST():
    return T.code("cl-copyctor", "A playlist from a playlist")


@add(501)
def c501():
    fails(wrap("Box a = new Box(); Box b = new Box(a);", BOX), "new Box(a)")
    fails(wrap("Box a = new Box(); Box b = new Box(a);", BOX.replace("class Box", "class Box implements Cloneable")), "new Box(a)")
    pick(501, "A")


@add(511)
def c511():
    ok(PLAYLIST(), "calm-night 95 0\ncalm-night 95 4")


@add(512)
def c512():
    ok(change(PLAYLIST(), "this.seconds = source.seconds;", "this.seconds = source.seconds.clone();"), "calm-night 180 0\ncalm-night 95 4")


@add(513)
def c513():
    ok(change(PLAYLIST(), "Playlist copy = new Playlist(base);", "Playlist copy = base;"), "calm-night 95 4\ncalm-night 95 4")


@add(514)
def c514():
    s = edits(PLAYLIST(), ("        this.plays = source.plays;\n", ""),
              ("        Playlist copy = new Playlist(base);\n", "        base.plays = 6;\n        Playlist copy = new Playlist(base);\n"),
              ("        copy.plays = 4;\n", ""))
    ok(s, "calm-night 95 6\ncalm-night 95 0")


@add(515)
def c515():
    ok(T.code("cl-copyctor", "Which class comes out?"), "plain 30\nlitres 31\nconstructors run: 2")


@add(516)
def c516():
    boom(change(PLAYLIST(), "new Playlist(base);", "new Playlist((Playlist) null);"), "NullPointerException")


@add(517)
def c517():
    ok(T.code("cl-copyctor", "A deep copy constructor"), "atlas maps")


@add(518)
def c518():
    types = """class Cup {
    int[] sips = {1};
    String tag = "x";
    Cup() { }
    Cup(Cup c) { this.sips = c.sips.clone(); this.tag = c.tag; }
    static void show(Cup a, Cup b, Cup c) { System.out.println(a.sips[0] + " " + b.sips[0] + " " + c.tag); }
}"""
    body = 'Cup a = new Cup(); Cup b = new Cup(a); Cup c = a; S c.sips[0] = 4; S b.sips[0] = 7; S a.tag = "y"; S'.replace("S", "Cup.show(a, b, c);")
    prints(body, "1 1 x\n4 1 x\n4 7 x\n4 7 y", types)


@add(531)
def c531():
    sa(531, "8 1")


@add(532)
def c532():
    sa(532, "blank 3")


@add(533)
def c533():
    q = T.q(C(533))
    types = """class Pet implements Cloneable {
    Pet() { }
    Pet(Pet o) { }
    public Pet clone() throws CloneNotSupportedException { return (Pet) super.clone(); }
}
class Dog extends Pet { }"""
    got = [L for L, o in zip("ABC", q["options"])
           if stdout(in_main("Pet p = new Dog(); Pet q = %s; System.out.println((q != p) && (q instanceof Dog));" % o.strip("`"), types)) == "true"]
    eq(got, keyed(q))


# ---------------------------------------------------------------- practice
for _n, _w in ((601, "11 9"), (602, "2 3 4"), (604, "red reddish"), (607, "1 2 5 6"), (608, "upon null in"), (609, "null 4"),
               (613, "[4, 1][6, 1, 0]")):
    add(_n)(lambda n=_n, w=_w: sa(n, w))


@add(603)
def c603():
    prints("System.out.println(Cloneable.class.getDeclaredMethods().length);", "0")
    boom(in_main("new Q().clone();", "class Q { public Q clone() throws CloneNotSupportedException { return (Q) super.clone(); } }"), CNSE)
    # the interface alone gives no public method
    fails(in_main("new Box().clone();", BOX.replace("class Box", "class Box implements Cloneable")), "clone()")
    pick(603, "AB")


@add(605)
def c605():
    pin = "class Pin { int code; }"
    fails(in_main("new Pin().clone();", pin), "new Pin().clone()")
    fails(in_main("new Pin().clone();", "class Pin implements Cloneable { int code; }"), "new Pin().clone()")
    ok(in_main("int[] a = {1}; a.clone();", pin), "")
    pick(605, "AC")


@add(606)
def c606():
    fill_output(606, "1 9")


@add(610)
def c610():
    q = T.q(C(610))
    eq(stdout(stem_code(q)), "yes no")
    eq([ticks(o)[0] for o in key_text(q)], ["yes no"])


@add(611)
def c611():
    q = T.q(C(611))
    boom(stem_code(q), "ClassCastException", "made")
    pick(611, "A")


@add(612)
def c612():
    q = T.q(C(612))
    types = "class Box { int[] items = {1}; int size = 3; Box() { } CTOR }"
    got = []
    for L, o in zip("ABCD", q["options"]):
        code = ticks(o)[0]
        if code.startswith("No constructor"):
            code = ""
        if code.startswith("Box("):
            prog = in_main('Box a = new Box(); Box b = new Box(a); System.out.println((a != b) + " " + (a.items == b.items) + " " + (b.size == a.size));', types.replace("CTOR", code))
        else:
            prog = in_main('Box a = new Box(); %s System.out.println((a != b) + " " + (a.items == b.items) + " " + (b.size == a.size));' % ticks(o)[-1], types.replace("CTOR", ""))
        if stdout(prog) == "true true true":
            got.append(L)
    eq(got, keyed(q))


@add(614)
def c614():
    q = T.q(C(614))
    eq([n for n in "xyz" if fill_result(q, n)[:2] == ("OK", "2 2 8")], [q["key"]])


@add(615)
def c615():
    head = "class Ink implements Cloneable { public Ink clone() { %s } }"
    fails(wrap("", head % "return (Ink) super.clone();"), "super.clone()")
    ok(wrap("new Ink().clone();", head % "try { return (Ink) super.clone(); } catch (CloneNotSupportedException e) { return null; }"), "")
    pick(615, "A")


# ---------------------------------------------------------------- topic test
for _n, _w in ((701, "12 12 8"), (702, "5 2"), (705, "8 11 Gear"), (706, "do dore dore"), (707, "9 4")):
    add(_n)(lambda n=_n, w=_w: sa(n, w))


@add(703)
def c703():
    fill_output(703, "[a] [a, b]")


@add(704)
def c704():
    types = "class Map1 { public Map1 clone() throws CloneNotSupportedException { return (Map1) super.clone(); } }"
    boom(in_main('new Map1().clone(); System.out.println("after");', types), CNSE)
    pick(704, "A")


@add(708)
def c708():
    types = """class Toy implements Cloneable {
    public Toy clone() throws CloneNotSupportedException { return (Toy) super.clone(); }
}
class Kite extends Toy { }"""
    prints('Toy t = new Kite(); Toy u = t.clone(); System.out.println((u.getClass() == t.getClass()) + " " + (u instanceof Cloneable) + " " + (u == t));',
           "true true false", types)
    pick(708, "AB")


if __name__ == "__main__":
    main()
