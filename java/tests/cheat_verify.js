#!/usr/bin/env node
/* The real JDK gate for the cheat sheet: every example in js/data/cheat-data.js is compiled with javac and run with java,
 * and the claims its tables and trap strips make are checked the same way. Nothing is written inside the site.
 *     node tests/cheat_verify.js [topic-id]            (JAVAC=/path JAVA=/path to override) */
"use strict";
const fs = require("fs"), path = require("path"), os = require("os"), vm = require("vm"), { spawnSync } = require("child_process");
const JAVAC = process.env.JAVAC || "javac", JAVA = process.env.JAVA || "java";
/* a JVM that touches AWT puts an icon in the macOS Dock; this keeps it out, and other systems ignore it */
const QUIET = "-Dapple.awt.UIElement=true";
const APP = {};
vm.runInNewContext(fs.readFileSync(path.resolve(__dirname, "../js/data/cheat-data.js"), "utf8"), { window: { APP } });
const only = process.argv[2];

/* the concepts the past questions use, read from the pack files the manifest lists */
const SITE = { cheat: {} }, PACKS = {};
SITE.registerPack = (exam, id, obj) => { PACKS[id] = (PACKS[id] || []).concat(obj.pyqs || []); };
const ctx = vm.createContext({ APP: SITE, window: { APP: SITE } });
const load = f => vm.runInContext(fs.readFileSync(path.resolve(__dirname, "..", f), "utf8"), ctx);
load("js/data/manifest.js");
SITE.manifest.topics.forEach(m => Object.values(m.packs || {}).forEach(fl => fl.forEach(f => load("js/data/pyqs/q2/" + f))));
const asked = id => [...new Set((PACKS[id] || []).map(q => q.concept))];
const TMP = fs.mkdtempSync(path.join(os.tmpdir(), "cheat-java-"));
const failures = [];
let count = 0;

/* `top` holds declarations beside Main; `code` is the body of main */
function check(name, x) {
  count++;
  const dir = path.join(TMP, "c" + count);
  fs.mkdirSync(dir);
  let sources = [path.join(dir, "Main.java")], main = "Main";
  if (x.files) {   /* real packages: [path, source] pairs, run from the class named in `main` */
    sources = x.files.map(([rel, src]) => { const f = path.join(dir, rel); fs.mkdirSync(path.dirname(f), { recursive: true }); fs.writeFileSync(f, src + "\n"); return f; });
    main = x.main;
  } else fs.writeFileSync(path.join(dir, "Main.java"), "import java.util.*;\nimport java.util.function.*;\nimport java.util.stream.*;\n" + (x.top || "") + "\npublic class Main {\n  public static void main(String[] args) {\n" + x.code + "\n  }\n}\n");
  const c = spawnSync(JAVAC, ["-J" + QUIET, "-d", dir].concat(sources), { encoding: "utf8" });
  if (c.error) throw c.error;
  const bad = why => failures.push(name + ": " + why);
  if (x.error) {
    if (c.status === 0) return bad("compiled, but a compile error was expected (" + x.error + ")");
    if (c.stderr.indexOf(x.error) < 0) bad("compiler message does not contain \"" + x.error + "\":\n" + c.stderr);
    return;
  }
  if (c.status !== 0) return bad("does not compile:\n" + c.stderr);
  if (x.files && !x.main) return;
  const r = spawnSync(JAVA, [QUIET].concat(x.run ? x.run.split(" ") : [], ["-cp", dir, main || "none"]), { encoding: "utf8", timeout: 20000 });
  const out = (r.stdout || "").replace(/\n+$/, "");
  if (out !== (x.out || "")) bad("output " + JSON.stringify(out) + " != " + JSON.stringify(x.out || ""));
  if (x.throws) { if (!new RegExp("Exception in thread \"main\" [\\w.]*\\b" + x.throws + "\\b").test(r.stderr)) bad("did not throw " + x.throws + ": " + r.stderr); }
  else if (r.status !== 0) bad("exit " + r.status + ": " + r.stderr);
}

/* claims made in tables, keys, unseen boxes and trap strips */
const POINT = "class P { final int x; P(int x) { this.x = x; } @Override public boolean equals(Object o) { return o instanceof P p && p.x == x; } }";
const A4 = ["p/A.java", "package p;\npublic class A { private void v1() {} void v2() {} protected void v3() {} public void v4() {} }"];
const sub = body => ({ files: [A4, ["q/B.java", "package q;\npublic class B extends p.A { void t() { " + body + " } }"]], code: "" });
const CLAIMS = {
  "java-core": [
    ["string pool and equals", { code: "String a = \"hi\", b = \"hi\", c = new String(\"hi\"), d = new String(\"hi\"); System.out.print((a == b) + \" \" + (c == d) + \" \" + c.equals(d));", out: "true false true" }],
    ["boxed cache", { code: "Integer a = 100, b = 100, c = 1000, d = 1000; System.out.print((a == b) + \" \" + (c == d) + \" \" + c.equals(d));", out: "true false true" }]
  ],
  "cloning": [
    ["protected Object.clone is closed to other classes", { top: "class A implements Cloneable {}", code: "try { new A().clone(); } catch (Exception e) {}", error: "has protected access" }],
    ["subclass of a Cloneable parent clones, class kept", { files: [["Main.java", "public class Main { static class P implements Cloneable { P copy() throws CloneNotSupportedException { return (P) clone(); } } static class C extends P {} public static void main(String[] a) throws CloneNotSupportedException { P p = new C(); System.out.print(p.copy().getClass().getSimpleName()); } }"]], main: "Main", code: "", out: "C" }],
    ["new list copy shares its elements", { code: "List<int[]> a = new ArrayList<>(); a.add(new int[]{1}); List<int[]> b = new ArrayList<>(a); b.get(0)[0] = 9; System.out.print(a.get(0)[0]);", out: "9" }],
    ["areas add as numbers", { code: "System.out.print(9 + 25);", out: "34" }]
  ],
  "packages-access": [
    ["subclass cannot use private", Object.assign({ error: "cannot find symbol" }, sub("v1();"))],
    ["same package sees default and protected", { files: [A4, ["p/Main.java", "package p;\npublic class Main { public static void main(String[] s) { A a = new A(); a.v2(); a.v3(); a.v4(); } }"]], main: "p.Main", code: "" }],
    ["unrelated outsider sees only public", { files: [A4, ["q/C.java", "package q;\npublic class C { void t() { new p.A().v2(); } }"]], code: "", error: "is not public" }],
    ["protected through own type works", Object.assign({}, sub("this.v3(); new B().v3();"))],
    ["override cannot narrow", { files: [["Main.java", "public class Main { static class U { public void f() {} } static class D extends U { void f() {} } }"]], code: "", error: "weaker access privileges" }],
    ["star import skips sub-packages", { files: [["a/b/S.java", "package a.b;\npublic class S {}"], ["a/T.java", "package a;\npublic class T {}"], ["Main.java", "import a.*;\npublic class Main { S s; }"]], code: "", error: "cannot find symbol" }],
    ["single import beats own package beats star", { files: [["c/S.java", "package c;\npublic class S { public String w() { return \"single\"; } }"], ["m/S.java", "package m;\npublic class S { public String w() { return \"own\"; } }"], ["d/S.java", "package d;\npublic class S { public String w() { return \"star\"; } }"], ["m/Main.java", "package m;\nimport c.S;\nimport d.*;\npublic class Main { public static void main(String[] a) { System.out.print(new S().w()); } }"], ["m/Other.java", "package m;\nimport d.*;\npublic class Other { public static void main(String[] a) { System.out.print(new S().w()); } }"]], main: "m.Main", code: "", out: "single" }],
    ["own package beats star", { files: [["m/S.java", "package m;\npublic class S { public String w() { return \"own\"; } }"], ["d/S.java", "package d;\npublic class S { public String w() { return \"star\"; } }"], ["m/Main.java", "package m;\nimport d.*;\npublic class Main { public static void main(String[] a) { System.out.print(new S().w()); } }"]], main: "m.Main", code: "", out: "own" }]
  ],
  "streams-lambdas": [
    ["&& and two filters agree", { code: "System.out.println(Stream.of(1,3,5).filter(n -> n >= 2 && n <= 4).count() == Stream.of(1,3,5).filter(n -> n >= 2).filter(n -> n <= 4).count());", out: "true" }],
    ["map to boolean then a field", { top: "record T(String name, int e) {}", code: "Stream.of(new T(\"a\",1)).filter(t -> t.e() > 0).map(t -> t.e() < 4).forEach(t -> System.out.println(t.name()));", error: "cannot find symbol" }],
    ["order of skip and filter matters", { code: "System.out.println(Stream.of(1,2,3,4).skip(1).filter(n -> n % 2 == 0).count() + \" \" + Stream.of(1,2,3,4).filter(n -> n % 2 == 0).skip(1).count());", out: "2 1" }],
    ["limit before filter counts raw values", { code: "System.out.println(Stream.iterate(50, n -> n + 1).limit(50).filter(n -> n % 2 != 0).count());", out: "25" }],
    ["iterate with a failing seed is empty", { code: "System.out.println(Stream.iterate(5, n -> n < 5, n -> n + 1).count());", out: "0" }],
    ["skipWhile does not exist", { code: "Stream.of(1).skipWhile(n -> true);", error: "cannot find symbol" }],
    ["no ending step, nothing runs", { code: "Stream.of(1).peek(x -> System.out.println(x)); System.out.println(\"done\");", out: "done" }],
    ["two abstract methods", { top: "interface F { boolean a(int x); boolean b(int x); }", code: "F f = i -> true;", error: "is not a functional interface" }],
    ["bounded interface works with a bounded method letter", { top: "interface F<T extends Number> { boolean ok(T a); } class U { static <T extends Number> double sum(T[] x, F<T> p) { double s = 0; for (var i : x) if (p.ok(i)) s += i.doubleValue(); return s; } }", code: "System.out.println(U.sum(new Integer[]{1,2,3,4,5}, i -> i % 2 == 0));", out: "6.0" }],
    ["unbounded interface works", { top: "interface F<T> { boolean ok(T a); } class U { static <T extends Number> double sum(T[] x, F<T> p) { double s = 0; for (var i : x) if (p.ok(i)) s += i.doubleValue(); return s; } }", code: "System.out.println(U.sum(new Integer[]{1,2,3,4,5}, i -> i % 2 == 0));", out: "6.0" }]
  ],
  exceptions: [
    ["finally runs before the return", { top: "class T { static int f() { try { System.out.println(\"try\"); return 1; } finally { System.out.println(\"finally\"); } } }", code: "System.out.println(T.f());", out: "try\nfinally\n1" }],
    ["catching an unchecked custom type", { top: "class B extends RuntimeException {}", code: "try { throw new B(); } catch (B e) { System.out.println(1); }", out: "1" }],
    ["checked rethrow needs a declaration", { top: "class T { static void f() { try { throw new Exception(); } catch (Exception e) { throw e; } } }", code: "", error: "unreported exception" }],
    ["sibling handler does not catch a rethrow", { code: "try { throw new IllegalStateException(\"x\"); } catch (IllegalStateException e) { throw new RuntimeException(e); } catch (RuntimeException e) { System.out.println(\"no\"); }", throws: "RuntimeException" }],
    ["second initCause", { code: "var o = new RuntimeException(); o.initCause(new Exception()); o.initCause(new Exception());", throws: "IllegalStateException" }],
    ["null cause", { code: "new RuntimeException(\"m\").getCause().getMessage();", throws: "NullPointerException" }],
    ["AssertionError is not an Exception", { code: "try { throw new AssertionError(); } catch (Exception e) {} ", throws: "AssertionError" }],
    ["-ea -da:A", { top: "class A { static void f() { assert false : \"A\"; System.out.println(\"A off\"); } }", code: "A.f(); assert false : \"main\";", run: "-ea -da:A", out: "A off", throws: "AssertionError: main" }],
    ["flag after the class name does nothing", { code: "assert false; System.out.println(args.length);", out: "0" }]
  ],
  "oop-dispatch": [
    ["field, static and private follow the written type", { top: "class P { String f = \"P\"; static String s() { return \"P\"; } String m() { return \"P\"; } } class C extends P { String f = \"C\"; static String s() { return \"C\"; } @Override String m() { return \"C\"; } }", code: "P p = new C(); System.out.println(p.f + p.s() + p.m());", out: "PPC" }],
    ["instanceof null is false", { code: "Object o = null; System.out.println(o instanceof String);", out: "false" }],
    ["Object[] element has no compute()", { top: "interface K { void compute(); }", code: "Object[] a = {1}; a[0].compute();", error: "cannot find symbol" }],
    ["wrong related downcast compiles and throws", { top: "interface K {} class Ph implements K {} class La implements K {}", code: "Object o = new La(); Ph p = (Ph) o;", throws: "ClassCastException" }],
    ["private inner: outer reference lacks the method", { top: "interface An { void s(); } class Zoo { private class B implements An { public void s() {} } An make() { return new B(); } }", code: "new Zoo().s();", error: "cannot find symbol" }],
    ["Zoo is not an Animal", { top: "interface An {} class Zoo {}", code: "An a = new Zoo();", error: "incompatible types" }],
    ["call on Object return does not compile", { top: "class Lib { Object next() { return null; } }", code: "new Lib().next().read();", error: "cannot find symbol" }],
    ["parent constructor is not called by its name", { top: "class P { P(String n) {} } class C extends P { C(String n) { P(n); } }", code: "", error: "cannot find symbol" }],
    ["default not visible through the other interface", { top: "interface D {} interface T { default void track() {} } class F implements D, T {}", code: "D d = new F(); d.track();", error: "cannot find symbol" }],
    ["static interface method needs the name", { top: "interface I { static void s() {} } class K implements I {}", code: "K.s();", error: "cannot find symbol" }],
    ["sub-interface default wins; A.super works", { top: "interface A { default String m() { return \"A\"; } } interface B extends A { default String m() { return \"B\"; } } class C implements A, B { String up() { return B.super.m(); } }", code: "System.out.println(new C().m() + new C().up());", out: "BB" }],
    ["private static field of the parent", { top: "class P { private static int f = 2; } class C extends P { int g() { return f; } }", code: "", error: "has private access" }],
    ["child reference to parent object", { top: "class P {} class C extends P {}", code: "C c = new P();", error: "incompatible types" }],
    ["field of Object before a cast", { top: "class M { int id; public boolean equals(Object o) { return id == o.id; } }", code: "", error: "cannot find symbol" }],
    ["assigning Object without a cast", { top: "class M { public boolean equals(Object o) { M m = o; return true; } }", code: "", error: "incompatible types" }],
    ["abstract class cannot be created", { top: "abstract class S {}", code: "new S();", error: "is abstract" }],
    ["interface has no instance field or constructor", { top: "interface I { I() {} }", code: "", error: "<identifier> expected" }],
    ["final class cannot be extended", { top: "final class A {} class B extends A {}", code: "", error: "cannot inherit from final" }]
  ],
  generics: [
    ["T extends A & B erases to A", { top: "class Q { <T extends Number & Comparable<T>> void f(T t) {} }", code: "System.out.println(Q.class.getDeclaredMethods()[0].getParameterTypes()[0].getSimpleName());", out: "Number" }],
    ["List<T> return and Map erase to raw", { top: "class Q { <T> List<T> f(Map<String,T> m) { return null; } }", code: "var m = Q.class.getDeclaredMethods()[0]; System.out.println(m.getReturnType().getSimpleName() + \" \" + m.getParameterTypes()[0].getSimpleName());", out: "List Map" }],
    ["same bound, different letters clash", { top: "class P { <T extends Number> void f(T v) {} <U extends Number> void f(U v) {} }", code: "", error: "is already defined" }],
    ["List<Object> does not accept List<Integer>", { top: "class U { static void f(List<Object> l) {} }", code: "U.f(new ArrayList<Integer>());", error: "incompatible types" }],
    ["T bounded header accepts both lists", { top: "class U { static <T extends Number> void f(List<T> l) {} }", code: "U.f(List.of(1)); U.f(List.of(1.5)); System.out.println(1);", out: "1" }],
    ["T extends child bound rejects parent array", { top: "interface A {} class X implements A {} class U { static <T extends X> void f(T[] a) {} }", code: "A[] a = {new X()}; U.f(a);", error: "inference" }],
    ["super wildcard accepts List<Number> and add", { code: "List<Number> n = new ArrayList<>(); List<? super Integer> s = n; s.add(3); Object o = s.get(0); System.out.println(o);", out: "3" }],
    ["unbounded reads as Object, add rejected", { code: "List<?> l = new ArrayList<Integer>(); Object o = l.size(); l.add(1);", error: "cannot be converted to CAP#1" }],
    ["Number argument refused", { top: "class C<T extends Number> { void f(C<Number> o) {} }", code: "new C<Integer>().f(new C<Integer>());", error: "incompatible types" }],
    ["C<T> accepted", { top: "class C<T extends Number> { void f(C<T> o) {} }", code: "new C<Integer>().f(new C<Integer>()); System.out.println(1);", out: "1" }],
    ["C<Object> is outside the bound", { top: "class C<T extends Number> {} class U { static void f(C<Object> o) {} }", code: "", error: "not within bounds" }],
    ["static cannot use the class letter", { top: "class C<T> { static void f(T x) {} }", code: "", error: "non-static type variable" }],
    ["bounded header and interface header work", { top: "interface S { int sum(); } class U { static <T extends S> int f(T o) { return o.sum(); } static int g(S o) { return o.sum(); } }", code: "S s = () -> 4; System.out.println(U.f(s) + U.g(s));", out: "8" }]
  ],
  collections: [
    ["merge: null result removes the key", { code: "var m = new HashMap<String,Integer>(); m.put(\"a\",1); m.merge(\"a\",1,(o,n)->null); System.out.println(m);", out: "{}" }],
    ["hash classes accept one null", { code: "var s = new HashSet<String>(); s.add(null); s.add(null); var l = new LinkedHashSet<String>(); l.add(null); System.out.println(s.size() + \" \" + l.size());", out: "1 1" }],
    ["TreeSet rejects null", { code: "new TreeSet<String>().add(null);", throws: "NullPointerException" }],
    ["TreeMap rejects a null key", { code: "new TreeMap<String,Integer>().put(null, 1);", throws: "NullPointerException" }],
    ["equals without hashCode: two equal objects in a HashSet", { top: POINT, code: "var s = new HashSet<P>(); P a = new P(1), b = new P(1); s.add(a); s.add(b); System.out.println(a.equals(b) + \" \" + s.size());", out: "true 2" }],
    ["it.remove(x) does not compile", { code: "List<Integer> l = new ArrayList<>(); var it = l.iterator(); it.remove(1);", error: "cannot be applied" }],
    ["list.remove() does not compile on a List", { code: "List<Integer> l = new ArrayList<>(); l.remove();", error: "no suitable method found for remove" }],
    ["list.remove(x) in an iterator loop makes the next next() throw", { code: "List<Integer> l = new ArrayList<>(List.of(1,2,3)); var it = l.iterator(); Integer x = it.next(); l.remove(x); it.next();", throws: "ConcurrentModificationException" }],
    ["second remove after one next", { code: "var it = new ArrayList<>(List.of(1,2)).iterator(); it.next(); it.remove(); it.remove();", throws: "IllegalStateException" }],
    ["List.of cannot remove", { code: "var it = List.of(1,2).iterator(); it.next(); it.remove();", throws: "UnsupportedOperationException" }],
    ["Arrays.asList cannot remove", { code: "var it = Arrays.asList(1,2).iterator(); it.next(); it.remove();", throws: "UnsupportedOperationException" }],
    ["Iterator has no set", { code: "var it = new ArrayList<Integer>().iterator(); it.set(1);", error: "cannot find symbol" }],
    ["ArrayDeque rejects null", { code: "new ArrayDeque<String>().add(null);", throws: "NullPointerException" }],
    ["offer puts at the tail", { code: "Deque<Integer> d = new ArrayDeque<>(); d.add(1); d.offer(2); d.addFirst(0); System.out.println(d + \" \" + d.peekLast());", out: "[0, 1, 2] 2" }],
    ["small boxed values are shared, larger ones are not", { code: "Integer a = 127, b = 127, c = 128, d = 128; Character e = 'a', f = 'a'; System.out.println((a == b) + \" \" + (c == d) + \" \" + c.equals(d) + \" \" + (e == f));", out: "true false true true" }],
    ["Stack against queue", { code: "var s = new Stack<Integer>(); Deque<Integer> d = new ArrayDeque<>(); for (int i = 1; i <= 3; i++) { s.push(i); d.add(i); } System.out.println(s.pop() + \" \" + d.peek() + \" \" + d.poll() + \" \" + d.peek());", out: "3 1 1 2" }],
    ["empty deque: nulls", { code: "var d = new ArrayDeque<Integer>(); System.out.println(d.peek() + \" \" + d.poll());", out: "null null" }],
    ["empty deque: remove throws", { code: "new ArrayDeque<Integer>().remove();", throws: "NoSuchElementException" }],
    ["empty deque: pop throws", { code: "new ArrayDeque<Integer>().pop();", throws: "NoSuchElementException" }],
    ["for-each: Integer, int", { code: "List<Integer> t = List.of(1,2); int sum = 0; for (Integer i : t) sum += i; for (int i : t) sum += i; System.out.println(sum);", out: "6" }],
    ["for (List i : temp) does not compile", { code: "List<Integer> t = List.of(1); for (List i : t) {}", error: "incompatible types" }],
    ["for (List<Integer> i : temp) does not compile", { code: "List<Integer> t = List.of(1); for (List<Integer> i : t) {}", error: "incompatible types" }],
    ["sum + temp does not compile", { code: "List<Integer> temp = List.of(1); int sum = 0; for (int i : temp) sum = sum + temp;", error: "bad operand types" }],
    ["getOrDefault with String starts with a space", { code: "var m = new HashMap<String,String>(); m.put(\"k\", m.getOrDefault(\"k\",\"\") + \" \" + \"v\"); System.out.println(\"[\" + m.get(\"k\") + \"]\");", out: "[ v]" }]
  ]
};

for (const [id, topic] of Object.entries(APP.cheat)) {
  if (only && id !== only) continue;
  const ids = new Set(topic.cards.map(c => c.id));
  topic.lookup.forEach(r => { if (!ids.has(r[3])) failures.push(id + ": lookup points at missing card " + r[3]); });
  for (const card of topic.cards) {
    const long = card.code.split("\n").find(l => l.length > 38);   /* the rule box must be readable whole on a phone */
    if (long) failures.push(card.id + ": rule line over 38 characters: " + long);
    card.ex.forEach((x, i) => {
      const text = x.files ? x.files.map(f => f[1]).join("\n") : (x.top || "") + "\n" + x.code;
      const lines = x.files ? text.split("\n").length : x.code.split("\n").length + (x.top ? x.top.split("\n").length : 0);
      if (lines > 12) failures.push(card.id + " example " + (i + 1) + ": " + lines + " lines (limit 12)");
      const wide = text.split("\n").find(l => l.length > 52);
      if (wide) failures.push(card.id + ": code line over 52 characters: " + wide);
      check(card.id + " example " + (i + 1), x);
    });
  }
  /* every concept a past question of this topic uses is on exactly one card */
  const on = topic.cards.flatMap(c => c.concept);
  for (const c of asked(id)) if (on.filter(x => x === c).length !== 1) failures.push(id + ": concept " + c + " is on " + on.filter(x => x === c).length + " cards");
  (CLAIMS[id] || []).forEach(([n, x]) => check(id + " claim: " + n, x));
}
fs.rmSync(TMP, { recursive: true, force: true });
failures.forEach(f => console.log("FAIL " + f));
console.log("cheat_verify: " + count + " programs, " + failures.length + " failures");
process.exit(failures.length ? 1 : 0);
