#!/usr/bin/env python3
"""Checks behind every output printed by the engine fixture (tests/fixture/). Run: python3 -I tests/assertions_fixture.py"""
import os, sys
HERE = os.path.dirname(os.path.abspath(__file__))
sys.path.insert(0, HERE)
from javalib import check, eq, main, jdk_lock, compiles, compile_error, runs, throws, no_end, erases_to, choose  # noqa: E402
from bank_code_q2 import CODE, OPTIONS  # noqa: E402


def prog(body, extra="", imports="import java.util.*;\nimport java.util.stream.*;\n"):
    return {"Main.java": imports + extra + "public class Main {\n    public static void main(String[] args) {\n        " + body + "\n    }\n}\n"}


def says(body, out, extra=""):
    runs(prog(body, extra), "Main", out)


BADGE = "class Badge {\n    int level;\n    Badge(int level) { this.level = level; }\n}\n"
BASE = "Badge a = new Badge(3); %s Badge c = new Badge(a.level); b.level = 8; %s"
GREET = "interface Greeter { String greet(); }\nclass Robot implements Greeter { public String greet() { return \"beep\"; } }\n"


@check("Tfixture-01")
def c01():
    jdk_lock()
    says(BASE % ("Badge b = a;", 'System.out.println(a.level + " " + c.level);'), "8 3", BADGE)


@check("Tfixture-02")
def c02():
    says(BASE % ("Badge b = new Badge(a.level);", 'System.out.println(a.level + " " + c.level);'), "3 3", BADGE)


@check("Tfixture-03")
def c03():
    says(BASE % ("Badge b = a;", "System.out.println(a == b);"), "true", BADGE)


@check("Tfixture-04")
def c04():
    says("Object o = new Robot(); String s = ((Greeter) o).greet(); System.out.println(s);", "beep", GREET)


@check("Tfixture-05")
def c05():
    compile_error({"Main.java": GREET + "public class Main {\n    public static void main(String[] args) {\n        Object o = new Robot();\n        String s = o.greet(); // LINE 1\n    }\n}\n"}, ["LINE 1"])


@check("Tfixture-06")
def c06():
    says("Badge x = new Badge(2); Badge y = x; y.level = 6; System.out.println(x.level);", "6", BADGE)


@check("Tfixture-07")
def c07():
    says("List.of(5, 12, 7).stream().filter(n -> n > 6).map(n -> n * 2).forEach(System.out::println);", "24\n14")


@check("Tfixture-08")
def c08():
    says("List.of(5, 12, 7).stream().map(n -> n * 2).filter(n -> n > 6).forEach(System.out::println);", "10\n24\n14")


@check("Tfixture-09")
def c09():
    says("List.<Integer>of().stream().filter(n -> n > 6).map(n -> n * 2).forEach(System.out::println);", "")


@check("Tfixture-10")
def c10():
    says("List.of(5, 12, 7).stream().filter(n -> n > 20).map(n -> n * 2).forEach(System.out::println);", "")


@check("Tfixture-11")
def c11():
    says('Stream.of("pea", "plum").map(w -> w.length() > 3).forEach(System.out::println);', "false\ntrue")


@check("Tfixture-12")
def c12():
    says('Stream.of("ab").map(String::toUpperCase).forEach(System.out::println);', "AB")


@check("Tfixture-13")
def c13():
    says("System.out.println(Stream.of(1, 2, 3, 4).filter(n -> n % 2 == 0).count());", "2")


@check("Tfixture-14")
def c14():
    says("double d = 3.0; double e = d; e = 0.6; System.out.println(e);", "0.6")


@check("Tfixture-15")
def c15():
    says("System.out.println(34f);", "34.0")


@check("Tfixture-16")
def c16():
    throws(prog("Object o = Integer.valueOf(5); ((String) o).length();"), "Main", "java.lang.ClassCastException")


@check("Tfixture-17")
def c17():
    s = "Stream.of(1, 2, 3).%s.forEach(System.out::println);"
    says(s % "filter(n -> n > 2)", "3")
    says(s % "skip(2)", "3")
    says(s % "map(n -> n > 2)", "false\nfalse\ntrue")
    says(s % "limit(2)", "1\n2")


@check("Tfixture-18")
def c18():
    says('System.out.println("Aa\\nbB");', "Aa\nbB")


@check("Tfixture-19")
def c19():
    wrap = "import java.util.*;\npublic class Main {\n    %s {} // LINE 1\n    %s {} // LINE 2\n}\n"
    compile_error({"Main.java": wrap % ("void f(List<String> a)", "void f(List<Integer> a)")}, ["LINE 2"])
    compiles({"Main.java": wrap % ("void f(String a)", "void f(Integer a)")})
    compile_error({"Main.java": wrap % ("<T> void f(T a)", "void f(Object a)")}, ["LINE 2"])


@check("Tfixture-20")
def c20():
    no_end(prog("while (true) { }"), "Main", "the loop condition is the constant true and the body has no exit")


@check("Tfixture-21")
def c21():
    says("int m = 4; int k = m; k = 10; System.out.println(m);", "4")


@check("Tfixture-22")
def c22():
    says("System.out.println(new Badge(1) == new Badge(1));", "false", BADGE)


@check("Tfixture-23")
def c23():
    compile_error({"Main.java": 'public class Main {\n    public static void main(String[] args) {\n        Object o = "x";\n        o.hashCode();\n        o.charAt(0); // LINE 1\n        o.toString();\n    }\n}\n'}, ["LINE 1"])


@check("Tfixture-24")
def c24():
    says("Stream.<Integer>empty().map(n -> n + 1).forEach(System.out::println);", "")


@check("Tfixture-25")
def c25():
    compile_error({"Shelf.java": "class Shelf {\n    <A> void add(A item) {}\n    <B> void add(B item) {} // LINE 1\n}\n"}, ["LINE 1"])


@check("Tfixture-26")
def c26():
    compiles({"Shelf.java": "class Shelf {\n    <A> void add(A item) {}\n    <B extends CharSequence> void add(B item) {}\n}\n"})


@check("Tfixture-27")
def c27():
    compiles({"Shelf.java": "class Shelf {\n    <A> void add(A item) {}\n    <B> void add(B item, int n) {}\n}\n"})


@check("Tfixture-28")
def c28():
    compile_error({"Rack.java": "class Rack {\n    <A extends Comparable<A>> void put(A x) {}\n    void put(Comparable<?> x) {} // LINE 1\n}\n"}, ["LINE 1"])
    erases_to({"Rack.java": "class Rack {\n    <A extends Comparable<A>> void put(A x) {}\n}\n"}, "Rack", "put", "(Ljava/lang/Comparable;)V")


def casting(line):
    return {"Test.java": CODE["640653586828"][0].replace("//LINE 1", line)}


@check("Tfixture-30")
def c30():
    cases = {k: casting(v[0].strip()) for k, v in OPTIONS["640653586828"].items()}
    eq(choose("640653586828", cases, "Phone compute\nLaptop compute"), ["B"], "choices printing both lines")
    compile_error(casting("cArr[i].compute(); // LINE 1\n"), ["LINE 1"])
    throws(casting("((Phone)cArr[i]).compute();"), "Test", "java.lang.ClassCastException", "Phone compute")
    throws(casting("((Laptop)cArr[i]).compute();"), "Test", "java.lang.ClassCastException", "")


@check("Tfixture-31")
def c31():
    throws(casting("((Phone)cArr[i]).compute();"), "Test", "ClassCastException", "Phone compute")
    runs(casting("((Computable)cArr[i]).compute();"), "Test", "Phone compute\nLaptop compute")
    throws(casting("((Laptop)cArr[i]).compute();"), "Test", "ClassCastException", "")


@check("Tfixture-32")
def c32():
    cases = {k: {"Stream.java": CODE["640653586833"][0].replace("//CODE BLOCK", v[0])} for k, v in OPTIONS["640653586833"].items()}
    eq(choose("640653586833", cases, "T1\nT3\nT4", main="Stream"), ["B", "C"], "blocks printing the three names")
    for k in ("A", "D"):
        r = cases[k]
        eq(__import__("javalib").compile_result(r)["rc"] != 0, True, "choice %s fails to compile" % k)


@check("Tfixture-33")
def c33():
    says("System.out.println(Stream.of(1.0, 1.9, 4.1, 4.5, 5.0).filter(x -> x >= 2 && x <= 4).count());", "0")


@check("Tfixture-34")
def c34():
    compile_error({"Test.java": CODE["6406531338637"][0]}, ["LINE 2"], contains="already defined")


@check("Tfixture-35")
def c35():
    old = "public <U extends Number> void printDetails(U value)"
    src = CODE["6406531338637"][0]
    eq(old in src, True, "the header to change is in the bank code")
    runs({"Test.java": src.replace(old, "public <U extends Integer> void printDetails(U value)")}, "Test", "Double Number: 42.0\nNumber: 10.5\nValue: Java")


@check("Tfixture-36")
def c36():
    src = ("public class Main {\n"
           "    public static void main(String[] args) {\n"
           "        try { load(); }\n"
           "        catch (NumberFormatException e) { System.out.println(\"bad input\"); }\n"
           "    }\n"
           "    static void load() { parse(); }\n"
           "    static void parse() { Integer.parseInt(\"x7\"); }\n"
           "}\n")
    runs({"Main.java": src}, "Main", "bad input")


@check("Tfixture-37")
def c37():
    erases_to({"Shelf.java": "class Shelf {\n    <A> void add(A item) {}\n}\n"}, "Shelf", "add", "(Ljava/lang/Object;)V")


if __name__ == "__main__":
    main()
