#!/usr/bin/env python3
"""Checks for Teacher mode (js/data/teacher.js): Tteacher-00 is the shape of every board; Tteacher-01 to 47 run, on
JDK 23.0.1, the Java rules and APIs stated on the slide with that number.
Run: python3 -I tests/assertions_teacher.py"""
import json, os, subprocess, sys
HERE = os.path.dirname(os.path.abspath(__file__))
sys.path.insert(0, HERE)
from javalib import check, eq, main, jdk_lock, runs, throws, compile_result, run_result  # noqa: E402

LOAD = """const {loadData}=require(process.argv[1]+"/load_data");const vm=require("vm"),fs=require("fs");
const {APP}=loadData({});vm.runInNewContext(fs.readFileSync(process.argv[1]+"/../js/data/teacher.js","utf8"),{APP});
console.log(JSON.stringify({teacher:APP.teacher,secs:Object.fromEntries(APP.manifest.topics.map(m=>[m.id,APP.topics[m.id].sections.map(s=>s.id)]))}))"""
IMPORTS = "import java.util.*;\nimport java.util.function.*;\nimport java.util.stream.*;\n"


def prog(body, types="", imports=IMPORTS):
    return {"Main.java": imports + types + "\npublic class Main {\n  public static void main(String[] args) throws Exception {\n" + body + "\n  }\n}\n"}


def out(body, want, types="", flags=()):
    runs(prog(body, types), "Main", want, flags)


def bad(body="", types="", msg=None):
    """javac must reject the program"""
    r = compile_result(prog(body, types))
    assert r["rc"], "expected a compilation error: " + (body or types)[:200]
    if msg:
        assert msg in r["err"], r["err"][:500]


def boom(body, exc, before="", types="", flags=()):
    throws(prog(body, types), "Main", exc, out_before=before, flags=flags)


def endless(body, first):
    """the program prints `first` and then does not end (an unbounded stream or loop, bounded here by the time limit)"""
    r = run_result(prog('System.out.println("%s"); System.out.flush();\n' % first + body), "Main", secs=4)
    assert r["compiled"], r.get("err")
    assert r["timeout"], "the program ended"


@check("Tteacher-00")
def shape():
    jdk_lock()
    p = subprocess.run(["node", "-e", LOAD, HERE], capture_output=True, text=True)
    assert p.returncode == 0, p.stderr[-800:]
    d = json.loads(p.stdout)
    eq(sorted(d["teacher"]), sorted(d["secs"]), "a board for every topic")
    problems, heads = [], []
    for tid, secs in d["secs"].items():
        board = d["teacher"][tid]["board"]
        eq([s["sec"] for s in board], secs, tid + ": one slide per lesson, in lesson order")
        for s in board:
            w = tid + "/" + s["sec"]
            for k in ("title", "ask", "plain", "syntax", "trap"):
                if not s.get(k, "").strip():
                    problems.append(w + ": empty " + k)
            if not 3 <= len(s["chain"]) <= 4:
                problems.append(w + ": chain length")
            for b in s["chain"]:
                n = len([x for x in b.split() if x != "→"])
                if n > 12:
                    problems.append(w + ": %d words: %s" % (n, b))
            if "→" not in " ".join(s["chain"]):
                problems.append(w + ": no arrow chain")
            c = s["contrast"]
            n = len(c["head"])
            if n not in (2, 3) or len(c["tone"]) != n or any(len(r) != n + 1 for r in c["rows"]):
                problems.append(w + ": contrast shape")
            if len(s["cue"]) != 2:
                problems.append(w + ": cue")
            heads.append(" | ".join(c["head"]))
    for need in ("Abstract class | Interface", "Overloading | Overriding", "Checked | Unchecked",
                 "`ArrayList` | `LinkedList` | `HashSet`", "`==` | `.equals()`"):
        if need not in heads:
            problems.append("missing contrast " + need)
    assert not problems, "; ".join(problems[:10])


@check("Tteacher-01")
def ctor():
    types = ('class P { P() { System.out.println("P"); } }\n'
             'class C extends P { C() { this(1); System.out.println("C0"); } C(int x) { super(); System.out.println("C1"); } }')
    out("new C();", "P\nC1\nC0", types)
    bad(types="class P { P(int x) { } }\nclass C extends P { C() { } }")
    bad(types="class P { }\nclass C extends P { C() { int y = 1; super(); } }")


@check("Tteacher-02")
def overload():
    types = ('class Animal { } class Dog extends Animal { }\n'
             'class F { static String feed(Animal a) { return "animal"; } static String feed(Dog d) { return "dog"; } }')
    out("Animal a = new Dog(); System.out.println(F.feed(a));", "animal", types)
    types = 'class A { Number n() { return 1; } } class B extends A { @Override Integer n() { return 2; } }'
    out("A a = new B(); System.out.println(a.n());", "2", types)
    bad(types="class P { int x; @Override public boolean equals(P p) { return true; } }")


@check("Tteacher-03")
def dispatch():
    types = ('class P { String name = "P"; static String s() { return "P"; } String speak() { return "p"; } String call() { return speak(); } }\n'
             'class C extends P { String name = "C"; static String s() { return "C"; } @Override String speak() { return "c"; } void only() { } }')
    out("P p = new C(); System.out.println(p.speak() + p.call() + p.name + p.s());", "ccPP", types)
    bad("P p = new C(); p.only();", types)


@check("Tteacher-04")
def final_private():
    types = ('class P { private String id() { return "P"; } String call() { return id(); } }\n'
             'class C extends P { String id() { return "C"; } }')
    out("System.out.println(new C().call()); final int[] a = {1}; a[0] = 2; System.out.println(a[0]);", "P\n2", types)
    bad("final int[] a = {1}; a = null;")
    bad(types="class P { final void id() { } } class C extends P { void id() { } }")


@check("Tteacher-05")
def object_methods():
    types = ('class Plain { }\nclass Right { int x = 1; @Override public boolean equals(Object o) { return o instanceof Right p && p.x == x; } }\n'
             'class Wrong { int x = 1; public boolean equals(Wrong w) { return true; } }')
    out('System.out.println(new Plain().toString().matches("Plain@[0-9a-f]+"));\n'
        'Object a = new Wrong(), b = new Wrong(); System.out.println(a.equals(b) + " " + new ArrayList<>(List.of(a)).contains(b));\n'
        'System.out.println(new ArrayList<>(List.of(new Right())).contains(new Right()));', "true\nfalse false\ntrue", types)


@check("Tteacher-06")
def casts():
    bad('Integer i = (Integer) "a";')
    boom('Object o = "a"; Integer i = (Integer) o;', "ClassCastException")
    out("Object o = null; System.out.println(o instanceof Runnable); Object r = (Runnable) () -> System.out.println(\"run\"); if (r instanceof Runnable x) x.run();", "false\nrun")


@check("Tteacher-07")
def abstract_interface():
    types = 'interface I { default String g() { return "I"; } static String h() { return "h"; } } interface J { default String g() { return "J"; } }\n'
    bad(types=types + "class C implements I, J { }")
    out("System.out.println(new C().g() + I.h());", "Ch", types + 'class C implements I, J { public String g() { return "C"; } }')
    out("System.out.println(new D().g());", "B", types + 'class B { public String g() { return "B"; } } class D extends B implements I { }')
    bad("I i = new I() { }; i.h();", types)
    bad("new A();", "abstract class A { }")
    bad("new I();", types)
    bad(types="interface K { int x; }")
    out("System.out.println(new E().x);", "3", "abstract class A { int x; A() { x = 3; } } class E extends A { }")
    bad(types="class A { } class B { } class C extends A, B { }")


@check("Tteacher-08")
def callbacks():
    types = ('class Box { private class It implements Iterator<String> { public boolean hasNext() { return false; } public String next() { return secret; } public void extra() { } }\n'
             ' private String secret = "s"; Iterator<String> iterator() { return new It(); } }\n'
             'interface Cb { void done(); } class Job { static void run(Cb c) { System.out.print("a "); c.done(); System.out.println("c"); } }')
    out('System.out.println(new Box().iterator().next()); Job.run(() -> System.out.print("b "));', "s\na b c", types)
    bad("new Box().iterator().extra();", types)
    bad("Box.It i = null;", types)


@check("Tteacher-09")
def loops():
    out("int a = 0, b = 0; while (a > 0) a++; do { b++; } while (b < 0); System.out.println(a + \" \" + b);\n"
        'int j = 0, n = 0; for (int i = 0; i < 3; i++) { while (j < 2) { j++; n++; } } System.out.println(n);', "0 1\n2")


@check("Tteacher-10")
def arrays():
    types = "class H { static void w(int[] a) { a[0] = 9; } static void r(int[] a) { a = new int[]{7}; } }"
    out('int[] a = {1}; H.r(a); System.out.print(a[0] + " "); H.w(a); System.out.println(a[0]);\n'
        'int[][] g = {{1}}; int[][] c = g.clone(); System.out.println((c != g) + " " + (c[0] == g[0]));', "1 9\ntrue true", types)


@check("Tteacher-11")
def records():
    runs({"Main.java": "public class Main { static int f(int n) { int mine = n; int r = n == 0 ? 0 : f(n - 1); return mine + r; }\n"
          " public static void main(String[] a) { System.out.println(f(3)); } }"}, "Main", "6")


@check("Tteacher-12")
def equality():
    out('System.out.println("hi" == "hi"); System.out.println(new String("hi") == "hi");\n'
        'System.out.println(new String("a") == new String("a")); System.out.println(new String("a").equals(new String("a")));\n'
        "Integer a = 1000, b = 1000; System.out.println(a == b); System.out.println(a.equals(b)); System.out.println(a == 1000);\n"
        "Integer c = 127, d = 127, e = -128, f = -128; System.out.println((c == d) && (e == f));\n"
        'String h = "h"; System.out.println((h + "i") == "hi"); Object n = null; System.out.println(n == null);',
        "true\nfalse\nfalse\ntrue\nfalse\ntrue\ntrue\ntrue\nfalse\ntrue")
    boom('Object n = null; n.equals("a");', "NullPointerException")


@check("Tteacher-13")
def type_params():
    types = "class Box<T> { T v; static <E> E first(List<E> x) { return x.get(0); } }"
    out("System.out.println(Box.first(List.of(4)));", "4", types)
    bad(types="class Box<T> { static void f(T t) { } }")
    out('System.out.println(M.len("ab"));', "2", "class M { static <T extends CharSequence> int len(T t) { return t.length(); } }")


@check("Tteacher-14")
def erasure():
    types = ("class B<T> { T x; T[] a; List<T> l; }\n"
             "class N { static <T extends Number> T n(T t) { return t; } static <T extends Comparable<T>> T max(T[] a) { return a[0]; }\n"
             " static <T extends Number & Comparable<T>> void two(T t) { } }")
    out('for (var f : B.class.getDeclaredFields()) System.out.println(f.getName() + " " + f.getType().getSimpleName());\n'
        'for (var n : new String[]{"n", "max", "two"}) for (var m : N.class.getDeclaredMethods()) if (m.getName().equals(n))\n'
        '  System.out.println(n + " " + m.getReturnType().getSimpleName() + " " + m.getParameterTypes()[0].getSimpleName());',
        "x Object\na Object[]\nl List\nn Number Number\nmax Comparable Comparable[]\ntwo void Number", types)


@check("Tteacher-15")
def clash():
    bad(types="class C { void f(List<String> a) { } void f(List<Integer> b) { } }", msg="name clash")
    bad(types="class C { int f(List<String> a) { return 0; } String f(List<Integer> b) { return null; } }")
    bad(types="class C { <T> void f(T t) { } <U> void f(U u) { } }")
    out("System.out.println(1);", "1", "class C { <T extends Number> void g(T t) { } void g(String s) { } }")


@check("Tteacher-16")
def variance():
    types = "class Bird { } class Owl extends Bird { } class Hen extends Bird { }"
    boom('Bird[] b = new Owl[1]; System.out.println("ok"); b[0] = new Hen();', "ArrayStoreException", "ok", types)
    bad("List<Owl> o = new ArrayList<>(); List<Bird> x = o;", types)


@check("Tteacher-17")
def wildcards():
    out("List<? extends Number> in = new ArrayList<>(List.of(1)); Number n = in.get(0); List<? super Integer> o = new ArrayList<Number>(); o.add(1); Object r = o.get(0);\n"
        "List<?> any = in; Object x = any.get(0); System.out.println(n + \" \" + r + \" \" + x);", "1 1 1")
    out("List<? extends Number> in = new ArrayList<>(); in.add(null); System.out.println(in.size());", "1")
    bad("List<? extends Number> in = new ArrayList<>(); in.add(1);")
    bad('List<?> q = new ArrayList<String>(); q.add("a");')
    bad('List<? super Integer> o = new ArrayList<Number>(); Integer i = o.get(0);')


@check("Tteacher-18")
def containers():
    bad(types="class C<T> { Object f() { return new T(); } }")
    bad(types="class C<T> { Object f() { return new T[1]; } }")
    bad(types="class C<T> { boolean f(Object o) { return o instanceof T; } }")
    bad(types="class C<T> { static T v; }")
    out("var a = new C<String>(); var b = new C<Integer>(); C.n++; C.n++; System.out.println((a.getClass() == b.getClass()) + \" \" + C.n);\n"
        "Object o = a; System.out.println(o instanceof C<?>); System.out.println(a.make().size());\n"
        'var m = new HashMap<String,Integer>(); System.out.println(m.containsKey("k") + " " + m.get("k"));',
        "true 2\ntrue\n0\nfalse null", "class C<T> { static int n; T value; List<T> make() { return new ArrayList<T>(); } }")


@check("Tteacher-19")
def choose_container():
    out("List<Integer> a = new ArrayList<>(List.of(1, 2)); for (int x : a) x++; System.out.println(a);\n"
        "var l = new LinkedList<>(List.of(3, 3)); var h = new HashSet<>(List.of(1)); h.add(1); System.out.println(l + \" \" + h.size() + \" \" + l.get(1));\n"
        "Object x = l, y = a, z = h; System.out.println((x instanceof Deque) + \" \" + (y instanceof Deque) + \" \" + (z instanceof Deque));\n"
        "List<Integer> r = new ArrayList<>(List.of(5, 1, 7)); r.remove(1); System.out.println(r); r.remove(Integer.valueOf(5)); System.out.println(r);",
        "[1, 2]\n[3, 3] 1 3\ntrue false false\n[5, 7]\n[7]")
    bad("new HashSet<Integer>().get(0);")


@check("Tteacher-20")
def map_order():
    out('Map<String,Integer> m = new LinkedHashMap<>(); m.put("b",1); m.put("a",2); m.put("b",3); System.out.println(m);\n'
        'var t = new TreeMap<String,Integer>(Map.of("a",1,"B",2,"3",3)); System.out.println(t);\n'
        'var c = new TreeMap<>(m); m.put("z",9); System.out.println(c); c.put("b", 0); System.out.println(c);',
        "{b=3, a=2}\n{3=3, B=2, a=1}\n{a=2, b=3}\n{a=2, b=0}")


@check("Tteacher-21")
def totals():
    out('var m = new TreeMap<String,Integer>(); System.out.println(m.getOrDefault("k", 7) + " " + m);\n'
        'm.merge("k", 5, (a, b) -> a - b); System.out.println(m); m.merge("k", 2, (a, b) -> a - b); System.out.println(m);\n'
        'System.out.println(m.getOrDefault("k", 0)); m.merge("k", 1, (a, b) -> null); System.out.println(m);\n'
        'm.put("k", m.getOrDefault("k", 0) + 4); System.out.println(m);', "7 {}\n{k=5}\n{k=3}\n3\n{}\n{k=4}")


@check("Tteacher-22")
def sets():
    types = ('class Eq { @Override public boolean equals(Object o) { return o instanceof Eq; } }\n'
             'class Both extends Eq { @Override public int hashCode() { return 1; } }\nclass Len implements Comparable<Len> { String s; Len(String s) { this.s = s; } public int compareTo(Len o) { return s.length() - o.s.length(); } }')
    out('var h = new HashSet<Integer>(); System.out.println(h.add(1) + " " + h.add(1));\n'
        'var e = new HashSet<Eq>(); Eq a = new Eq(), b = new Eq(); while (b.hashCode() == a.hashCode()) b = new Eq(); e.add(a); e.add(b); System.out.println(e.size());\n'
        'var c = new HashSet<Eq>(); c.add(new Both()); c.add(new Both()); System.out.println(c.size());\n'
        'var t = new TreeSet<Len>(); t.add(new Len("ab")); t.add(new Len("cd")); System.out.println(t.size());\n'
        'System.out.println(new HashSet<>(List.of(new Object())).size()); System.out.println(new TreeSet<>(List.of(3, 1, 2)));',
        "true false\n2\n1\n1\n1\n[1, 2, 3]", types)
    boom("new TreeSet<Object>().add(new Object());", "ClassCastException")


@check("Tteacher-23")
def iterator_remove():
    out("var a = new ArrayList<>(List.of(1,2,3,4)); var it = a.iterator(); while (it.hasNext()) if (it.next() % 2 == 0) it.remove(); System.out.println(a);\n"
        "var b = new ArrayList<>(List.of(1,2,3)); for (Integer x : b) if (x == 2) b.remove(x); System.out.println(b);", "[1, 3]\n[1, 3]")
    boom("var it = new ArrayList<>(List.of(1,2)).iterator(); it.next(); it.remove(); it.remove();", "IllegalStateException")
    boom("var b = new ArrayList<>(List.of(1,2,3)); for (Integer x : b) if (x == 1) b.remove(x);", "ConcurrentModificationException")


@check("Tteacher-24")
def list_iterator():
    out('var a = new ArrayList<>(List.of("a","b")); var it = a.listIterator(); it.next(); it.set("x"); it.add("y"); System.out.println(a + " " + it.next()); System.out.println(it.previous());\n'
        'var c = a.listIterator(); c.add("n"); System.out.println(a);', "[x, y, b] b\nb\n[n, x, y, b]")
    boom('var it = new ArrayList<>(List.of("a")).listIterator(); it.next(); it.add("y"); it.set("z");', "IllegalStateException")
    boom('new ArrayList<>(List.of("a")).listIterator().set("z");', "IllegalStateException")
    bad("new HashSet<Integer>().listIterator();")


@check("Tteacher-25")
def deques():
    out("var d = new ArrayDeque<Integer>(); d.push(1); d.push(2); System.out.println(d); d.offer(3); System.out.println(d); d.add(4);\n"
        'System.out.println(d.peek() + " " + d.poll() + " " + d.pop() + " " + d.getLast());\n'
        "var s = new Stack<Integer>(); s.push(1); s.push(2); System.out.println(s);\n"
        'd.clear(); System.out.println(d.poll() + " " + d.peek());', "[2, 1]\n[2, 1, 3]\n2 2 1 4\n[1, 2]\nnull null")
    for call in ("pop", "remove", "element"):
        boom("new ArrayDeque<Integer>().%s();" % call, "NoSuchElementException")


@check("Tteacher-26")
def size_loops():
    out('var d = new ArrayDeque<>(List.of(1,2,3,4,5)); String o = ""; while (d.size() > 1) o += d.pollFirst() + "" + d.pollLast(); System.out.println(o + " " + d);\n'
        'd.peek(); d.element(); System.out.println(d.size()); d.remove(); System.out.println(d.size());', "1524 [3]\n1\n0")
    endless("var d = new java.util.ArrayDeque<>(java.util.List.of(1)); int x = 0; while (d.size() > 0) x += d.peek();", "start")
    out("Integer a = 500, b = 500; System.out.println((a == b) + \" \" + a.equals(b));", "false true")


@check("Tteacher-27")
def lambdas():
    out('Function<Integer,Integer> f = x -> x * 2, g = x -> { return x * 2; }; System.out.println(f.apply(4) + g.apply(4));\n'
        'Runnable r = () -> System.out.println("no"); System.out.println("done");', "16\ndone")
    bad("var f = (int x) -> x;")
    bad("Object o = () -> {};")
    bad("Function<Integer,Integer> g = x -> { x * 2; };")
    out("I i = () -> 1; System.out.println(i.one() + i.two());", "3", "interface I { int one(); default int two() { return 2; } static void s() { } }")
    bad(types="@FunctionalInterface interface I { void a(); void b(); }")


@check("Tteacher-28")
def lazy():
    out('var s = Stream.of(1, 2).filter(x -> { System.out.print("f" + x + " "); return true; }).map(x -> { System.out.print("m" + x + " "); return x; });\n'
        'System.out.println("built"); s.forEach(x -> System.out.print("e" + x + " ")); System.out.println();\n'
        'Stream.of(1).filter(x -> { System.out.println("never"); return true; });', "built\nf1 m1 e1 f2 m2 e2 ")
    boom("var s = Stream.of(1); s.count(); s.count();", "IllegalStateException")


@check("Tteacher-29")
def filter_map():
    out('System.out.println(Stream.of("a","bb","ccc").filter(s -> s.length() > 1).map(String::length).toList());\n'
        'System.out.println(Stream.of(1,5).map(x -> x > 2).toList());\n'
        "System.out.println(Stream.of(1,2,3,4).filter(x -> x > 1).filter(x -> x < 4).toList());", "[2, 3]\n[false, true]\n[2, 3]")


@check("Tteacher-30")
def iterate():
    out("System.out.println(IntStream.iterate(1, x -> x + 1).limit(5).sum()); System.out.println(Stream.iterate(1, x -> x < 9, x -> x * 2).toList());\n"
        "System.out.println(Stream.iterate(1, x -> x + 1).limit(4).filter(x -> x % 2 == 0).toList()); System.out.println(Stream.iterate(1, x -> x + 1).filter(x -> x % 2 == 0).limit(4).toList());\n"
        "System.out.println(IntStream.iterate(Integer.MAX_VALUE, x -> x + 1).limit(2).filter(x -> x < 10).count());", "15\n[1, 2, 4, 8]\n[2, 4]\n[2, 4, 6, 8]\n1")
    endless("java.util.stream.Stream.iterate(1L, x -> x + 1).filter(x -> x < 3).limit(5).count();", "start")


@check("Tteacher-31")
def while_steps():
    out("System.out.println(Stream.of(1,2,9,1).takeWhile(x -> x < 5).toList()); System.out.println(Stream.of(1,2,9,1).dropWhile(x -> x < 5).toList());\n"
        "System.out.println(Stream.of(1,2,9,1).filter(x -> x < 5).toList());\n"
        "System.out.println(Stream.of(9,1).takeWhile(x -> x < 5).toList() + \" \" + Stream.of(9,1).dropWhile(x -> x < 5).toList());", "[1, 2]\n[9, 1]\n[1, 2, 1]\n[] [9, 1]")


@check("Tteacher-32")
def equivalent():
    out("Stream.of(1,2).forEach(x -> System.out.println(x)); Stream.of(1,2).forEach(System.out::println);", "1\n2\n1\n2")
    out("System.out.println(Stream.iterate(8, x -> x + 1).takeWhile(x -> x < 10).toList());", "[8, 9]")
    endless("java.util.stream.Stream.iterate(8L, x -> x + 1).filter(x -> x < 10).count();", "start")


@check("Tteacher-33")
def flow():
    types = 'class T { static void a() { System.out.print("in "); int z = 1 / 0; System.out.print("never "); } static void b() { a(); System.out.print("never "); } }'
    out('try { T.b(); } catch (ArithmeticException e) { System.out.print("caught "); } catch (Exception e) { System.out.print("second "); } finally { System.out.print("fin "); } System.out.println("after");', "in caught fin after", types)
    boom('System.out.println("before"); T.b();', "ArithmeticException", "before\nin ", types)
    bad("try { } catch (Exception e) { } catch (RuntimeException r) { }")


@check("Tteacher-34")
def checked():
    types = 'class LowFuel extends Exception { LowFuel(String m) { super(m); } } class Quick extends RuntimeException { }\nclass V { static void f() throws LowFuel { throw new LowFuel("low"); } }'
    out('try { V.f(); } catch (LowFuel e) { System.out.println(e.getMessage()); System.out.println(e); }', "low\nLowFuel: low", types)
    runs({"Main.java": types + "\npublic class Main { public static void main(String[] a) { try { V.f(); } catch (Exception e) { } if (a.length > 0) throw new Quick(); if (a.length > 1) throw new Error(); } }"}, "Main", "")
    runs({"Main.java": "public class Main { public static void main(String[] a) { System.out.print(\"\"); } }"}, "Main", "")
    r = compile_result({"Main.java": types + "\npublic class Main { public static void main(String[] a) { V.f(); } }"})
    assert r["rc"] and "unreported exception LowFuel" in r["err"], r["err"]
    out('String s = "old"; try { s = new Bad().toString(); } catch (RuntimeException e) { } System.out.println(s);', "old", "class Bad { Bad() { throw new RuntimeException(); } }")


@check("Tteacher-35")
def rethrow():
    types = ('class R { static void f() throws Exception { var x = new Exception("one"); try { throw x; } catch (RuntimeException r) { } catch (Exception e) { System.out.print("inner "); seen = e; throw e; } finally { } } static Exception seen; }')
    out('try { R.f(); } catch (Exception e) { System.out.println("outer " + (e == R.seen)); }', "inner outer true", types)
    out('try { try { throw new RuntimeException(); } catch (RuntimeException e) { throw e; } catch (Throwable t) { System.out.print("sibling"); } } catch (Exception e) { System.out.println("outer"); }', "outer")
    bad(types="class R { static void f() { try { throw new Exception(); } catch (Exception e) { throw e; } } }")


@check("Tteacher-36")
def chain():
    out('var low = new IllegalArgumentException("low"); var w = new RuntimeException("high"); System.out.println(w.getCause()); w.initCause(low);\n'
        'try { throw w; } catch (IllegalArgumentException e) { System.out.println("no"); } catch (RuntimeException e) { System.out.println(e.getMessage() + " " + e.getCause().getMessage() + " " + (e.getCause() == low)); }',
        "null\nhigh low true")
    boom('var w = new RuntimeException(); w.initCause(new Error()); w.initCause(new Error());', "IllegalStateException")


@check("Tteacher-37")
def assertions():
    boom('assert true; System.out.println("go"); int x = 0; assert x > 0 : "x must be positive"; assert false : "second";', "AssertionError", "go", flags=("-ea",))
    boom('String s = null; assert s.length() >= 0;', "NullPointerException", flags=("-ea",))
    out('String s = ""; assert s != null; System.out.println("ok");', "ok", flags=("-ea",))
    boom('try { assert false; } catch (Exception e) { System.out.println("caught"); }', "AssertionError", flags=("-ea",))
    out('System.out.println(AssertionError.class.getSuperclass().getSimpleName() + " " + Exception.class.getSuperclass().getSimpleName());', "Error Throwable")


@check("Tteacher-38")
def switches():
    f = {"Main.java": "class Pump { static boolean see() { System.out.print(\"evaluated \"); return true; } static void run() { assert see(); assert false : \"pump\"; } }\n"
                      "public class Main { public static void main(String[] a) { try { Pump.run(); System.out.print(\"pump-off \"); } catch (AssertionError e) { System.out.print(\"pump-on \"); }\n"
                      " try { assert false; System.out.println(\"main-off\"); } catch (AssertionError e) { System.out.println(\"main-on\"); } } }"}
    runs(f, "Main", "pump-off main-off", ())
    runs(f, "Main", "evaluated pump-on main-on", ("-ea",))
    runs(f, "Main", "evaluated pump-on main-off", ("-ea:Pump",))
    runs(f, "Main", "pump-off main-on", ("-ea", "-da:Pump"))


@check("Tteacher-39")
def alias():
    types = 'class P implements Cloneable { static int made; int v = 1; P() { made++; } @Override public P clone() throws CloneNotSupportedException { return (P) super.clone(); } }'
    out('P a = new P(); P b = a; P c = a.clone(); System.out.println((a == b) + " " + (a == c) + " " + P.made); a.v = 5; System.out.println(b.v + " " + c.v);', "true false 1\n5 1", types)


@check("Tteacher-40")
def shallow():
    types = 'class P implements Cloneable { int[] a = {1}; P copy() throws CloneNotSupportedException { return (P) super.clone(); } }'
    out('P p = new P(), q = p.copy(); q.a[0] = 9; System.out.println(p.a[0] + " " + (p.a == q.a)); q.a = new int[]{3}; System.out.println(p.a[0]);\n'
        'int[][] g = {{1}}; var h = g.clone(); h[0][0] = 4; System.out.println(g[0][0]);\n'
        'var l = new ArrayList<int[]>(); l.add(new int[]{1}); var m = new ArrayList<>(l); System.out.println(l.get(0) == m.get(0));', "9 true\n9\n4\ntrue", types)


@check("Tteacher-41")
def deep():
    types = ('class T implements Cloneable { int[] scores = {1}; int[] other = {2}; int[][] grid = {{3}};\n'
             ' T copy() throws CloneNotSupportedException { T t = (T) super.clone(); t.scores = scores.clone(); t.grid = grid.clone(); for (int i = 0; i < grid.length; i++) t.grid[i] = grid[i].clone(); return t; } }')
    out('T a = new T(), b = a.copy(); b.scores[0] = 8; b.other[0] = 8; b.grid[0][0] = 8; System.out.println(a.scores[0] + " " + a.other[0] + " " + a.grid[0][0]);', "1 8 3", types)
    bad(types="class F implements Cloneable { final int[] a = {1}; F c() throws CloneNotSupportedException { F f = (F) super.clone(); f.a = a.clone(); return f; } }")


@check("Tteacher-42")
def contract():
    types = ('class P { @Override public Object clone() throws CloneNotSupportedException { return super.clone(); } }\n'
             'class Q implements Cloneable { int[] a; @Override public Object clone() throws CloneNotSupportedException { return super.clone(); } }\n'
             'class R extends Q { int[] more = {1}; }')
    boom("new P().clone();", "CloneNotSupportedException", types=types)
    out('R r = new R(); Object c = r.clone(); System.out.println(c.getClass().getSimpleName() + " " + (((R) c).more == r.more)); System.out.println(Cloneable.class.getDeclaredMethods().length);', "R true\n0", types)
    bad("new Object().clone();")
    bad(types="class P implements Cloneable { Object c() { return super.clone(); } }")


@check("Tteacher-43")
def copy_ctor():
    types = ('class P { int n; final int[] a; static int runs; P(int n) { this.n = n; a = new int[]{n}; } P(P o) { runs++; this.n = o.n; this.a = o.a.clone(); } }\n'
             'class C extends P { C() { super(2); } }')
    out('P x = new C(); P y = new P(x); System.out.println(y.getClass().getSimpleName() + " " + (y.a != x.a) + " " + P.runs);', "P true 1", types)
    bad("P z = new P(new P());", "class P { }")


@check("Tteacher-44")
def packages():
    runs({"Main.java": "import java.util.List;\nimport java.awt.*;\npublic class Main { public static void main(String[] a) { List<String> l = new java.util.ArrayList<>(); System.out.println(l.size()); } }"}, "Main", "0")
    runs({"Main.java": "import java.util.*;\nimport java.awt.*;\npublic class Main { public static void main(String[] a) { System.out.println(1); } }"}, "Main", "1")
    for src in ("import java.util.*;\nimport java.awt.*;\npublic class Main { List x; }", "import java.util.List;\nimport java.awt.List;\npublic class Main { }",
                "import java.util.*;\npublic class Main { Function<Integer,Integer> f; }"):
        assert compile_result({"Main.java": src})["rc"], "compiled: " + src
    files = {"List.java": "public class List { public String who() { return \"own\"; } }",
             "Main.java": "import java.util.*;\npublic class Main { public static void main(String[] a) { System.out.println(new List().who()); } }"}
    runs(files, "Main", "own")


def pk(use, extra=""):
    """a package q with one member of each level; Main and its helpers are in the default package"""
    p = ("package q;\npublic class P { private int pri = 1; int pkg = 2; protected int pro = 3; public int pub = 4;\n"
         " protected void f() { } public int peek(P o) { return o.pri; } }")
    return {"q/P.java": p, "Main.java": extra + "\npublic class Main { public static void main(String[] a) { " + use + " } }"}


@check("Tteacher-45")
def levels():
    runs(pk("System.out.println(new q.P().pub + new q.P().peek(new q.P()));"), "Main", "5")
    for m in ("pri", "pkg", "pro"):
        assert compile_result(pk("System.out.println(new q.P().%s);" % m))["rc"], m + " visible outside"
    assert compile_result(pk("", "class S extends q.P { int g() { return pkg; } }"))["rc"], "package member in an outside subclass"
    runs(pk("", "class S extends q.P { int g() { return pro; } }"), "Main", "")
    files = pk("")
    files["q/N.java"] = "package q;\npublic class N { int g() { return new P().pkg + new P().pro; } }"
    assert not compile_result(files)["rc"], "same package refused"


@check("Tteacher-46")
def protected_access():
    runs(pk("", "class S extends q.P { void g(S s) { s.f(); this.f(); super.f(); f(); } }\nclass Low extends S { void h(S s, Low l) { l.f(); } }"), "Main", "")
    assert compile_result(pk("", "class S extends q.P { void g(q.P p) { p.f(); } }"))["rc"], "parent-typed reference accepted"
    assert compile_result(pk("", "class S extends q.P { }\nclass Other { void g(S s) { s.f(); } }"))["rc"], "non-subclass accepted"


@check("Tteacher-47")
def static_type():
    types = ('class P { protected String f() { return "P"; } } class C extends P { @Override public String f() { return "C"; } }')
    out("P x = new C(); System.out.println(x.f());", "C", types)
    bad(types="class P { public void f() { } } class C extends P { @Override protected void f() { } }")
    bad("P x = new D(); x.g();", "class P { private void g() { } } class D extends P { public void g() { } }")
    out('new P().run();', "P", 'class P { private String g() { return "P"; } void run() { P x = new C(); System.out.println(x.g()); } } class C extends P { public String g() { return "C"; } }')


if __name__ == "__main__":
    main()
