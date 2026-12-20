#!/usr/bin/env python3
"""Checks behind every program, output, compile error and key of topic collections.
01-32: the past questions (bank code). 41-72: their transfer questions. 101-261: lessons, players, quizzes, practice,
test. 301-302: refresher r-lambda. No check asserts the iteration order of a HashSet; the one past question whose
wanted output walks a HashMap (6406532035158) compares what JDK 23.0.1 printed and is flagged in its data.
Run: python3 -I -B tests/assertions_collections.py"""
import os, re, sys
HERE = os.path.dirname(os.path.abspath(__file__))
sys.path.insert(0, HERE)
from javalib import check, eq, main, jdk_lock, run_result, compile_result  # noqa: E402
from topiclib import (DATA, Topic, change, ok, fails, boom, wrap, stem_code, result, stdout, typed,  # noqa: E402
                      keyed, ticks)
from bank_code_q2 import CODE, OPTIONS  # noqa: E402
from pyqcases import one  # noqa: E402

T = Topic("collections")
LETTERS = "ABCDE"
IMP = "import java.util.*;\n"


def C(n):
    return "Tcollections-%s" % n


def add(n):
    def deco(fn):
        return check(C(n))(fn)
    return deco


def P(body, types=""):
    """a program with java.util imported and the statements in main"""
    return wrap(body, types, IMP)


def opt(q, L):
    return q["options"][LETTERS.index(L)]


def right(n, pred):
    """a choice question: pred(choice text) is true for exactly the keyed choices"""
    q = T.q(C(n))
    got = [L for L, o in zip(LETTERS, q["options"]) if pred(o)]
    eq(got, keyed(q), "choices that hold for " + C(n))


def code_of(o):
    """the program text written in backticks inside a choice"""
    return " ".join(ticks(o))


def kind(src):
    return result(src)[0]


def throws_(src, exc):
    r = result(src)
    eq((r[0], r[2]), ("THROWS", exc), "outcome")


def ends(src, secs=5):
    r = run_result({"Main.java": src}, "Main", secs=secs)
    assert r["compiled"], r["err"][:600]
    return not r["timeout"]


# ================================================================ past questions
def pyq(qid):
    return T.pyqs[qid]


def stem(qid):
    return CODE[qid][0]


def key_is(qid, want):
    eq(keyed(pyq(qid)), sorted(want), "%s stored key" % qid)


def files_for(qid, src):
    m = re.search(r"public\s+class\s+(\w+)", src)
    name = m[1] if m else "Test"
    return one(name, src), name


def go(qid, src, secs=20):
    f, name = files_for(qid, src)
    r = run_result(f, name, secs=secs)
    return r, f, name


def norm(s):
    return "\n".join(x.rstrip() for x in s.rstrip("\n").split("\n"))


def note(qid, L):
    return pyq(qid)["sol"]["optionNotes"][L]


def shows(qid, L, out):
    why = note(qid, L)["why"]
    for line in filter(None, norm(out).split("\n")):
        assert "`%s`" % line in why, "note %s %s does not show the printed line %r" % (qid, L, line)


def with_assumed(qid, src):
    q = pyq(qid)
    body = q["assumed"]
    pat = r"[ \t]*//\s?[Cc]onstructor[^\n]*\n"
    if qid == "640653352025":
        new, n = re.subn(r"public boolean property\(int num\)\{\s*//[^\n]*\n\s*\}", lambda m: body, src)
    else:
        new, n = re.subn(pat, lambda m: body + "\n", src)
    assert n == 1, "assumed code was not placed in " + qid
    return new


def printed(n, qid, want_out):
    """the stem runs; exactly the keyed choice shows the output"""
    def fn():
        jdk_lock()
        src = stem(qid)
        if pyq(qid).get("assumed"):
            src = with_assumed(qid, src)
        r, _, _ = go(qid, src)
        assert r["compiled"] and not r["rc"], r.get("err")
        out = norm(r["out"])
        eq(out, want_out, "stdout")
        match = []
        for L, o in zip(LETTERS, pyq(qid)["options"]):
            blocks = OPTIONS[qid][L]
            shown = norm(blocks[0]) if blocks else "\n".join(ticks(o["text"] if isinstance(o, dict) else o))
            if shown == out:
                match.append(L)
        eq(match, keyed(pyq(qid)), "%s choice showing the output" % qid)
        (L,) = match
        why = note(qid, L)["why"]
        if "Output:" in why:
            shows(qid, L, out)
    add(n)(fn)


printed("01", "640653352018", "{suresh=300, mukesh=250, ganesh=180, pranay=300}")
printed("03", "640653586841", "{Buttler=14, Roy=78, Dhoni=0}\n{Buttler=14, Dhoni=0, Roy=78}")
printed("04", "640653690150", "Carl = 178\nRayan = 89\nLokesh = 100")
printed("06", "640653854262", "{Dhoni=110, Rohit=230, Sachin=180, Virat=165}")
printed("07", "640653854267", "{Virat=100, Rohit=45, Rahul=60}\n{Rahul=60, Rohit=45, Virat=100}")
printed("08", "6406531338638", "{Admin=70, Finance=85, HR=78, Tech=95}")
printed("09", "6406532035144", "TEMP01 = 2300\nHUMID02 = 2000\nAIRQ03 = 1200")
printed("10", "6406532035147", "{Andromeda=88, Betelgeuse=76, Cygnus=85, Draco=70}")
printed("13", "640653586838", "Python Programming Java\nJava Programming Python")
printed("15", "640653690151", "[Elephant, Goat, Lion, Monkey]")
printed("16", "640653771173", "Eligible for Bonus: [Kartik, Mukesh, Ramesh]\nNot Eligible for Bonus: [Shubham, Suresh]")
printed("17", "6406531173276", "R Patients: [Aisha, James]\nO Patients: [Iva, Ram, Tanya]")
printed("18", "6406531173279", "Apple Samsung Nokia\nApple Nokia Samsung")
printed("19", "6406531338639", "[10, 20, 30, 40]")
printed("21", "640653352025", "[2, 4, 6, 8, 10, 12, 14]\n[9]")
printed("23", "640653690147", "[Meena, Ayan]")


def filled(qid, pat, text, semi=False):
    t = text.rstrip()
    if semi and not t.endswith(";"):
        t += ";"
    t = "\n".join(line + " // FILL" for line in t.split("\n"))
    new, n = re.subn(pat, lambda m: t + "\n", stem(qid), count=1)
    assert n == 1, "blank not found in " + qid
    return new


def judge_pyq(n, qid, pat, table, want=None, semi=False, extra=None):
    """one program per choice. table[L] = 'OK' | 'CE' | 'NO_END' | ('THROWS', exception). Notes must show every printed
    line; with `want`, the stored key is exactly the choices printing it."""
    def fn():
        jdk_lock()
        eq(sorted(table), sorted(OPTIONS[qid]), "one expectation per choice")
        got = []
        for L, exp in table.items():
            src = filled(qid, pat, OPTIONS[qid][L][0], semi)
            if pyq(qid).get("assumed"):
                src = with_assumed(qid, src)
            r, f, name = go(qid, src, secs=5 if exp == "NO_END" else 20)
            outcome = note(qid, L).get("outcome")
            if not r["compiled"]:
                eq("CE", exp, "%s %s" % (qid, L))
                fname = next(iter(f))
                nums = [int(x) for x in re.findall(r"\.java:(\d+): error:", r["err"])]
                lines = f[fname].split("\n")
                assert nums and all("// FILL" in lines[i - 1] for i in nums), r["err"][:500]
                eq(outcome, "COMPILE_ERROR", "note %s %s" % (qid, L))
            elif r["timeout"]:
                eq("NO_END", exp, "%s %s" % (qid, L))
                eq(outcome, "NO_END", "note %s %s" % (qid, L))
            elif r["rc"]:
                exc = re.search(r'^Exception in thread "main" ([\w.$]+)', r["err"], re.M)[1].split(".")[-1]
                eq(("THROWS", exc), exp, "%s %s" % (qid, L))
                eq(outcome, "RUN_THROWS", "note %s %s" % (qid, L))
                eq(norm(r["out"]), "", "no output before the exception %s %s" % (qid, L))
                assert "`%s`" % exc in note(qid, L)["why"], "note %s %s does not name %s" % (qid, L, exc)
            else:
                eq("OK", exp, "%s %s" % (qid, L))
                eq(outcome, "RUN_OK", "note %s %s" % (qid, L))
                shows(qid, L, r["out"])
                if want is not None and norm(r["out"]) == want:
                    got.append(L)
        if want is not None:
            eq(got, keyed(pyq(qid)), "%s stored key" % qid)
        if extra:
            extra()
    add(n)(fn)


judge_pyq("02", "640653352026", r"_{8,}\); //LINE-1".replace(r"\); //LINE-1", r"(?=\); //LINE-1)"),
          {"A": "CE", "B": "OK", "C": "CE", "D": "CE"}, "India--> Sachin Sehwag\nSri Lanka--> Hasaranga Asalanka")


@add("05")
def p05():
    jdk_lock()
    qid = "640653771174"
    good = []
    for L in sorted(OPTIONS[qid]):
        src = filled(qid, r"[ \t]*\*\*\*-+\*\*\*\s*CODE BLOCK\s*\*\*\*-+\*\*\*\n", OPTIONS[qid][L][0])
        r, _, _ = go(qid, src)
        if not r["compiled"]:
            eq(note(qid, L)["outcome"], "COMPILE_ERROR", L)
            continue
        eq(note(qid, L)["outcome"], "RUN_OK", L)
        eq((r["rc"], r["out"]), (0, ""), "as written it prints nothing")
        shown = change(src, "am.put(name, avg);\n        }", "am.put(name, avg);\n        }\n        System.out.println(new TreeMap<>(am));")
        r2, _, _ = go(qid, shown)
        eq(norm(r2["out"]), "{Anil=42, Vikas=56}", "averages")
        good.append(L)
    eq(good, keyed(pyq(qid)))


judge_pyq("11", "6406532035158", r"[ \t]*// -+ SEGMENT 1 -+\n",
          {"A": "CE", "B": ("THROWS", "NullPointerException"), "C": "OK", "D": "OK"},
          "Key = 1, Value = 2\nKey = 2, Value = 1\nKey = 3, Value = 1")


@add("12")
def p12():
    jdk_lock()
    qid = "640653352024"
    ins = "Java Programming language IITM Chennai"
    srt = "Chennai IITM Java Programming language"
    outs = {}
    for L in sorted(OPTIONS[qid]):
        r, _, _ = go(qid, filled(qid, r"[ \t]*\*{5}CODE BLOCK\*{5}\n", OPTIONS[qid][L][0]))
        assert r["compiled"] and not r["rc"], r.get("err")
        eq(note(qid, L)["outcome"], "RUN_OK", L)
        outs[L] = norm(r["out"]).split("\n")
    # guaranteed lines only: nothing is asserted about a line that walks a HashSet
    eq(outs["A"], [srt, ins])
    eq(outs["B"], [ins, srt])
    eq(outs["C"][1], srt)
    eq(outs["D"][0], ins)
    for L in "AB":
        shows(qid, L, "\n".join(outs[L]))
    guaranteed = [L for L in "ABCD" if "HashSet<String>();" not in OPTIONS[qid][L][0].replace("LinkedHashSet", "")
                  and outs[L] == [ins, srt]]
    eq(guaranteed, keyed(pyq(qid)))
    assert pyq(qid)["sol"]["reasoned"]


@add("14")
def p14():
    jdk_lock()
    qid = "640653690140"
    r, _, _ = go(qid, stem(qid))
    assert r["compiled"] and not r["rc"], r.get("err")
    out = norm(r["out"]).split("\n")
    names = ["Apple", "Banana", "Cherry", "Date"]
    eq(sorted(out[:4]), names, "the hash walk visits every element once")
    eq(out[4:], names, "the tree walk is sorted")
    good = [L for L, o in zip(LETTERS, pyq(qid)["options"])
            if re.search(r"`set1` in unspecified order\. `it2` will visit elements of `set2` in sorted order",
                         o["text"] if isinstance(o, dict) else o)]
    eq(good, keyed(pyq(qid)))


judge_pyq("20", "6406531338648", r"[ \t]*// LINE 1: if statement\n",
          {"A": "OK", "B": "OK", "C": "OK", "D": "OK"}, "Popular Books: [W, Y]\nLess-read Books: [X, Z]")

REM = {"A": "CE", "B": "OK", "C": "CE", "D": ("THROWS", "ConcurrentModificationException")}
judge_pyq("22", "640653586839", r"_{10,} //LINE 1\n", REM, "[Sandeep, Randeep, Gunadeep]", semi=True)
judge_pyq("24", "640653771172", r"_{10,} //LINE 1\n", REM, "[Sanju, Ram, John]", semi=True)
judge_pyq("25", "640653854261", r"_{10,} // LINE 1\n", REM, "[Sharon, Arjun, Ambani]", semi=True)


@add("26")
def p26():
    jdk_lock()
    qid = "6406531173282"
    good = []
    for L in "ABCD":
        text = OPTIONS[qid][L][0].strip()
        src = filled(qid, r"//LINE 1\n", text, semi=True)
        r, _, _ = go(qid, src)
        if not r["compiled"]:
            eq(note(qid, L)["outcome"], "COMPILE_ERROR", L)
        else:
            assert not r["rc"], r["err"]
            eq(note(qid, L)["outcome"], "RUN_OK", L)
            shows(qid, L, r["out"])
            if norm(r["out"]) == "[Tagore, Amitabh, Sharukh]":
                good.append(L)
    eq(good, keyed(pyq(qid)))
    # the two lines naming aList, with the parameter's real name
    r, _, _ = go(qid, filled(qid, r"//LINE 1\n", "artistList.remove();"))
    assert not r["compiled"]
    r, _, _ = go(qid, filled(qid, r"//LINE 1\n", "artistList.remove(a);"))
    assert r["compiled"] and r["rc"] and "ConcurrentModificationException" in r["err"]


judge_pyq("27", "640653586842", r"//CODE BLOCK\n", {"A": "CE", "B": "OK", "C": "OK", "D": "OK"}, "true\nfalse")
PAL = "Is 'radar' a palindrome? true\nIs 'hello' a palindrome? false"
judge_pyq("28", "640653771175", r"//CODE BLOCK\n", {"A": "OK", "B": "OK", "C": "OK", "D": ("THROWS", "NullPointerException")}, PAL)
ALL_OK = {"A": "OK", "B": "OK", "C": "OK", "D": "OK"}
judge_pyq("29", "640653854263", r"// CODE BLOCK\n", ALL_OK, "Is sequence1 mirrored? true\nIs sequence2 mirrored? false")
judge_pyq("30", "6406532035152", r"// CODE BLOCK\n", ALL_OK, "Is cmd1 a palindrome? true\nIs cmd2 a palindrome? false")
SEARCH = {"A": "NO_END", "B": "NO_END", "C": "OK", "D": "OK"}
judge_pyq("31", "640653690152", r"// LINE 1\n", SEARCH, "Element found")
judge_pyq("32", "6406531338650", r"// LINE 1\n", SEARCH, "Element found")


# ================================================================ transfer questions
def tr(n):
    return T.q(C(n))


def sa(n, want):
    add(n)(lambda: typed(C(n), T, want))


sa(41, "{north=-65, south=20, east=15}")
sa(42, "{a=*1, b=*02}")


@add(43)
def c43():
    src = stem_code(tr(43))
    right(43, lambda o: stdout(change(src, "/* NAMES */", code_of(o))) == "{yak=-1, ox=3}")


sa(44, "{Bea=44, Vik=52}")


@add(45)
def c45():
    body = 'List<Integer> temp = new ArrayList<>(); int sum = 0, count = 0; for (Integer v : temp) { sum += v; count++; } int avg = sum / count;'
    throws_(P(body), "ArithmeticException")
    right(45, lambda o: "ArithmeticException" in o)


@add(46)
def c46():
    prog = lambda c: P('var m = new TreeMap<String, Integer>(); m.put("pear", 4); %s m.merge("fig", 2, Integer::sum); System.out.println(m);' % c)
    right(46, lambda o: stdout(prog(code_of(o))) == "{fig=2, pear=9}")


sa(47, "{kale=2, lime=7}")


@add(48)
def c48():
    prog = lambda f: P('var m = new TreeMap<String, Integer>(); m.put("ink", 6); m.merge("ink", 4, %s); System.out.println(m);' % f)
    right(48, lambda o: stdout(prog(code_of(o))) == "{ink=2}")


@add(49)
def c49():
    out = stdout(P('var m = new TreeMap<String, Integer>(); String[] k = {"v", "b", "v"}; int[] n = {3, 5, 4}; for (int i = 0; i < 3; i++) m.put(k[i], m.getOrDefault(k[i], 0) + n[i]); System.out.println(m);'))
    right(49, lambda o: code_of(o) == out)


sa(50, "{b=5, c=2}")


@add(51)
def c51():
    prog = lambda b: P('var m = new TreeMap<String, Integer>(); for (String w : new String[]{"a", "b", "a", "a"}) { %s } System.out.println(m);' % b)
    right(51, lambda o: stdout(prog(code_of(o))) == "{a=3, b=1}")


@add(52)
def c52():
    src = stem_code(P_STEM(52))

    def good(o):
        a, b = re.findall(r"`(new [^`]*)`", o)
        s = change(change(src, "/* A */", a), "/* B */", b)
        s = IMP + "public class Main { public static void main(String[] args) {\n" + s + "\n} }\n"
        return "HashSet<>" not in a + b.replace("LinkedHashSet", "") and "new HashSet" not in a + b and stdout(s) == "[Ray, cod, eel]\n[cod, Ray, eel]"
    right(52, good)


def P_STEM(n):
    return T.q(C(n))


sa(53, "[mat, Mat, bat] [Mat, bat, mat]")


@add(54)
def c54():
    ok(P('var a = new LinkedHashSet<String>(); for (String s : new String[]{"Cherry", "Banana", "Apple", "Date"}) a.add(s); var b = new TreeSet<>(a); System.out.println(a); System.out.println(b);'),
       "[Cherry, Banana, Apple, Date]\n[Apple, Banana, Cherry, Date]")
    right(54, lambda o: "insertion order and `it2` in sorted order" in o)


sa(55, "false true [1, 5, 9]")
sa(56, "[Bala, Ines]")


@add(57)
def c57():
    ok(P('var o = new TreeSet<String>(); o.add("b"); o.add("a"); System.out.println(o);'), "[a, b]")
    right(57, lambda o: o.startswith("Only the order of `oPatients`"))


sa(58, "[iron, zinc, gold]")
sa(59, "[8, 3, 5, 1]")


@add(60)
def c60():
    def prog(c):
        return P('var map = new HashMap<String, Integer>(); map.put("Q", 2); map.put("R", 5); map.put("S", 9); var first = new TreeSet<String>(); '
                 'for (var e : map.entrySet()) { if (%s) first.add(e.getKey()); } System.out.println(first);' % c)
    right(60, lambda o: stdout(prog(code_of(o))) == "[R, S]")


@add(61)
def c61():
    out = stdout(P('List<Integer> list = new ArrayList<>(List.of(6, 7, 8, 9, 10)); List<Integer> keep = new ArrayList<>(); Iterator<Integer> it = list.iterator(); '
                   'while (it.hasNext()) { int n = it.next(); if (n % 2 == 0) it.remove(); else if (n > 7) keep.add(n); } System.out.println(list + " " + keep);'))
    right(61, lambda o: code_of(o) == out)


@add(62)
def c62():
    ok(P('List<String> L = new ArrayList<>(List.of("p", "q", "r")); for (String s : L) { if (s.equals("q")) L.remove(s); } System.out.println(L);'), "[p, r]")
    right(62, lambda o: "`[p, r]` with no exception" in o)


sa(63, "[74, 60]")


@add(64)
def c64():
    throws_(P('List<Integer> n = new ArrayList<>(); Iterator<Integer> it = n.iterator(); while (it.hasNext()) { if (it.next() < 0) { it.remove(); } } it.remove();'), "IllegalStateException")
    right(64, lambda o: "IllegalStateException" in o)


sa(65, "[14, 0, 0, 10]")


@add(66)
def c66():
    def good(o):
        s = P('List<String> names = new ArrayList<>(List.of("Om", "Li", "Ravi")); ListIterator<String> it = names.listIterator(); '
              'while (it.hasNext()) { String s = it.next(); if (s.length() < 3) { %s } } System.out.println(names);' % code_of(o))
        r = result(s)
        return r[0] == "OK" and r[1] == "[Om, Om, Li, Li, Ravi]"
    right(66, good)


sa(67, "2 false")


@add(68)
def c68():
    def prog(word):
        return P('System.out.println(f("%s"));' % word,
                 "class H { }\n") .replace("public class Main {", "public class Main {\n    static boolean f(String word) { Deque<Character> deque = new ArrayDeque<>(); for (char c : word.toCharArray()) deque.add(c); "
                 "while (deque.size() > 0) { char first = deque.pollFirst(); char last = deque.pollLast(); if (first != last) return false; } return true; }")

    def good(o):
        w = "" if o == "The empty text" else code_of(o)
        r = result(prog(w))
        assert r[0] == "OK" or r[2] == "NullPointerException", r
        return r[0] == "THROWS"
    right(68, good)


@add(69)
def c69():
    ok(P('Stack<Integer> s = new Stack<>(); Deque<Integer> q = new ArrayDeque<>(); for (int v : new int[]{7, 4, 7, 9}) { s.push(v); q.add(v); } int n = 0; while (!s.isEmpty() && s.pop().equals(q.poll())) { n++; } System.out.println(n);'), str(tr(69)["key"]))


@add(70)
def c70():
    ok(wrap('Deque<Character> a = new ArrayDeque<>(); Deque<Character> b = new ArrayDeque<>(); for (char c : "abc".toCharArray()) { a.push(c); b.push(c); } boolean r = true; while (!a.isEmpty()) if (!a.pop().equals(b.pop())) r = false; System.out.println(r);', "", IMP), "true")
    right(70, lambda o: o == "`true`")


@add(71)
def c71():
    ok(P('Deque<Integer> q = new ArrayDeque<>(List.of(60, 36)); System.out.println(f(q, 99));').replace(
        "public class Main {", 'public class Main {\n    static String f(Deque<Integer> q, int num) { while (q.size() > 0) { if (q.poll() == num) { return "Element found"; } } return "Element not found"; }'), "Element not found")
    right(71, lambda o: "`Element not found`" in o)


@add(72)
def c72():
    ok(P('Deque<String> dq = new ArrayDeque<>(); dq.push("apple"); dq.push("banana"); dq.push("cherry"); dq.push("date"); String element = new String("cherry"); String r = "Element not found"; while (!dq.isEmpty()) { if (dq.pop() == element) { r = "Element found"; break; } } System.out.println(r);'), "Element not found")
    right(72, lambda o: o.startswith("`Element not found`"))


# ================================================================ lesson helpers
def code(sid, title):
    return T.code(sid, title)


def player(sid, title):
    s = T.section(sid)
    return next(b for b in s["core"] + s.get("deep", []) if b["t"] == "player" and b["title"] == title)


def heap(frame, oid):
    return next(o for o in frame["canvas"]["heap"] if o["id"] == oid)["fields"]


def seq(fields):
    return [fields[k] for k in sorted((k for k in fields if re.match(r"\[\d+\]$", k)), key=lambda k: int(k[1:-1]))]


def jlist(a):
    return "[" + ", ".join(str(x) for x in a) + "]"


# ---------------------------------------------------------------- choosing
@add(101)
def c101():
    src = code("col-choose", "A map of lists")
    ok(src, "{east=[18, 21, 24], west=[15]}\n1 3")
    fr = player("col-choose", "One list, two ways to reach it")["frames"]
    eq([jlist(seq(heap(f, "e"))) for f in fr], ["[18, 21]", "[18, 21]", "[18, 21, 24]", "[18, 21, 24]"])
    eq([f["canvas"]["stack"][0]["vars"].get("view") for f in fr], [None, "->e", "->e", "->w"])


@add(102)
def c102():
    right(102, lambda o: kind(P('List<String> names = List.of("a", "b", "c"); %s { }' % code_of(o))) == "OK")


def RAIN():
    return code_ex("col-choose", "Adding up boxed numbers")


def code_ex(sid, title):
    return T.code(sid, title)


@add(103)
def c103():
    ok(RAIN(), "total 49\naverage 16")


@add(104)
def c104():
    fails(change(RAIN(), "for (int mm : rain)", "for (Long mm : rain)"), "for (Long mm : rain)")


@add(105)
def c105():
    ok(change(RAIN(), "for (int mm : rain)", "for (Integer mm : rain)"), "total 49\naverage 16")


@add(106)
def c106():
    out = stdout(change(RAIN(), "total / rain.size()", "(double) total / rain.size()"))
    assert out.startswith("total 49\naverage 16.33"), out


@add(107)
def c107():
    ok(code_ex("col-choose", "Walking a map of lists"), "Bartholomew of 2 clubs")


@add(108)
def c108():
    ok(code("col-choose", "Doubling that does nothing"), "[30, 45]")


@add(109)
def c109():
    ok(code("col-choose", "Two meanings of remove"), "[5, 8]\n[1, 8]")
    fails(wrap('List raw = new ArrayList(); for (int x : raw) { }', "", IMP), "for (int x : raw)")


@add(110)
def c110():
    base = 'Map<Integer, List<String>> floors = new TreeMap<>(); floors.put(1, List.of("a")); '
    right(110, lambda o: kind(P(base + "%s { }" % code_of(o))) == "OK")


add(189)(lambda: typed(C(189), T, "13 [9, 4]"))
add(194)(lambda: typed(C(194), T, "[3, 0]"))


@add(191)
def c191():
    ok(wrap("int[] a = {2}; int[] b = a; b[0] = 7; System.out.println(a[0]);"), "7")
    eq(T.q(C(191))["key"], 7)


@add(192)
def c192():
    src = wrap("Id a = new Id(); Id b = new Id(); System.out.println((a == b) + \" \" + a.equals(b));",
               "class Id { int id = 4; @Override public boolean equals(Object o) { return o instanceof Id && ((Id) o).id == id; } }\n")
    ok(src, "false true")
    right(192, lambda o: o.startswith("`a == b` is `false`"))


add(193)(lambda: typed(C(193), T, "6"))


# ---------------------------------------------------------------- map order
def DEPOT():
    return code("col-maporder", "The depot")


@add(111)
def c111():
    ok(DEPOT(), "{M7=4, C2=3, K9=6}\n{C2=3, K9=6, M7=4}")
    src = change(DEPOT(), "            sorted.put(routes[i], minutes[i]);", "            sorted.put(routes[i], minutes[i]);\n            System.out.println(arrival + \" \" + sorted);")
    lines = stdout(src).split("\n")[:4]
    fr = player("col-maporder", "Same puts, two orders")["frames"]
    eq(len(fr), 4)
    for f, line in zip(fr, lines):
        eq("{%s} {%s}" % (", ".join(seq(heap(f, "l"))), ", ".join(seq(heap(f, "t")))), line, "player frame")


@add(112)
def c112():
    ok(P('var m = new TreeMap<String, Integer>(); m.put("m", 1); m.put("c", 2); m.put("t", 3); System.out.println(m.keySet());'), "[c, m, t]")
    right(112, lambda o: o == "`c`, `m`, `t`")


@add(113)
def c113():
    ok(code_ex("col-maporder", "Keys, values, and what put returns"), "Zed\n[4, 30] [Ama, Lin]\n4:Ama\n30:Lin")
    t = [b for b in T.section("col-maporder")["core"] if b["t"] == "handTrace"][0]
    got = stdout(P('var m = new LinkedHashMap<String, Integer>(); ' + "".join('m.put("%s", %d); System.out.println(m);' % p for p in (("oak", 1), ("elm", 2), ("oak", 5), ("ash", 3))))).split("\n")
    eq([r[1] for r in t["given"]], got, "hand trace")


def BIRDS():
    return code_ex("col-maporder", "A sorted copy that changes alone")


@add(114)
def c114():
    ok(BIRDS(), "{heron=2, kite=4, wren=9}\nfalse true")


@add(115)
def c115():
    ok(change(BIRDS(), '        index.remove("owl");\n', ""), "{heron=2, kite=4, owl=1, wren=9}\ntrue true")


@add(116)
def c116():
    ok(change(BIRDS(), 'index.put("kite", 4);', 'index.put("wren", 0);'), "{heron=2, wren=0}\nfalse true")


@add(117)
def c117():
    ok(code("col-maporder", "Natural order of text"), "[10, 9, Zulu, apt]")


@add(118)
def c118():
    boom(code("col-maporder", "Null keys"), "NullPointerException", "{null=1}")
    ok(P('var h = new HashMap<String, Integer>(); h.put(null, 2); System.out.println(h.get(null));'), "2")


add(119)(lambda: typed(C(119), T, "{sun=3, moon=2}"))


@add(120)
def c120():
    out = stdout(P('var l = new LinkedHashMap<Integer, Integer>(); for (int k : new int[]{20, 3, 11}) l.put(k, k); System.out.println(new TreeMap<>(l).keySet());'))
    right(120, lambda o: code_of(o) == out)


add(195)(lambda: typed(C(195), T, "{Bus=3, Cab=2, bus=1}"))


# ---------------------------------------------------------------- accumulate and merge
@add(121)
def c121():
    src = code("col-merge", "Parcels")
    ok(src, "{van=65, bike=6}")
    traced = src.replace("(old, extra) -> old + extra", '(old, extra) -> { System.out.println("ran " + old + " " + extra); return old + extra; }')
    traced = re.sub(r"(kilos\.merge\([^\n]*;)\n", r"\1 System.out.println(kilos);\n", traced)
    out = stdout(traced).split("\n")
    eq(out[:4], ["{van=40}", "{van=40, bike=6}", "ran 40 25", "{van=65, bike=6}"])
    fr = player("col-merge", "merge, call by call")["frames"]

    def show(f):
        return "{%s}" % ", ".join("%s=%s" % kv for kv in heap(f, "m").items())
    eq([show(fr[0]), show(fr[1]), show(fr[3])], [out[0], out[1], out[3]])
    eq(fr[2]["canvas"]["stack"][1]["vars"], {"old": "40", "extra": "25"})


@add(122)
def c122():
    ok(P('var m = new TreeMap<String, Integer>(); m.put("k", m.getOrDefault("k", 0) + 4); m.put("k", m.getOrDefault("k", 0) + 4); System.out.println(m.get("k"));'), "8")
    right(122, lambda o: o == "8")


@add(123)
def c123():
    ok(code_ex("col-merge", "Count the letters"), "{b=3, o=1, i=1, n=1}")
    t = [b for b in T.section("col-merge")["deep"] if b["t"] == "trace"][0]
    traced = change(code_ex("col-merge", "Count the letters"), "            tally.put(c, tally.getOrDefault(c, 0) + 1);",
                    '            int old = tally.getOrDefault(c, 0);\n            tally.put(c, old + 1);\n            System.out.println(c + " " + old + " " + tally.get(c));')
    eq(["%s %s %s" % tuple(r) for r in t["rows"]], stdout(traced).split("\n")[:6])


def STOCK():
    return code_ex("col-merge", "Sales that can empty a shelf")


@add(124)
def c124():
    ok(STOCK(), "{glue=3, pins=7}")


@add(125)
def c125():
    ok(change(STOCK(), 'shelf.merge("glue", 5, (have, sold) -> have - sold);', 'shelf.merge("glue", 5, (have, sold) -> sold - have);'), "{glue=-3, pins=7}")


@add(126)
def c126():
    ok(change(STOCK(), 'shelf.merge("glue", 5, (have, sold) -> have - sold);', 'shelf.put("glue", 5);'), "{glue=5, pins=7}")


@add(127)
def c127():
    line = 'shelf.merge("pins", 7, (have, sold) -> have - sold);'
    ok(change(STOCK(), line, line + "\n        " + line), "{glue=3, pins=0}")


@add(128)
def c128():
    ok(code_ex("col-merge", "Joining text"), "{gate=open>shut, pump=on}")
    ok(P('var m = new TreeMap<String, Integer>(); m.put("red", 12); m.merge("red", 20, (a, b) -> Math.min(a, b)); System.out.println(m.get("red"));'), "12")


@add(129)
def c129():
    ok(code("col-merge", "A stored null"), "null\n50\n2")
    boom(P('var m = new TreeMap<String, Integer>(); m.merge("a", null, Integer::sum);'), "NullPointerException")


@add(130)
def c130():
    boom(code("col-merge", "No default, no mercy"), "NullPointerException", "null")


add(181)(lambda: typed(C(181), T, "{Lu=16, Ox=15}"))


@add(182)
def c182():
    prog = lambda c: P('var m = new TreeMap<String, Integer>(); m.put("ink", 9); %s; System.out.println(m); m.clear(); %s; System.out.println(m);' % (c, c))
    right(182, lambda o: stdout(prog(code_of(o))) == "{ink=9}\n{ink=4}" and "merge" in o)


add(183)(lambda: typed(C(183), T, "{y=16}"))


@add(184)
def c184():
    prog = lambda c: P('var m = new TreeMap<String, Integer>(); m.put("k", 3); %s System.out.println(m);' % c)
    right(184, lambda o: stdout(prog(code_of(o))) == "{k=6}")


# ---------------------------------------------------------------- sets
@add(133)
def c133():
    ok(P('var s = new HashSet<String>(); System.out.println(s.add("x")); System.out.println(s.add("x"));'), "true\nfalse")
    right(133, lambda o: o == "`true`, then `false`")


@add(134)
def c134():
    ok(code_ex("col-sets", "The sign-in sheet"), "[B40, R12]\ntrue false\n[B40, A07, R12]")


def STAMPS():
    return code("col-sets", "Stamps that know when they are equal")


@add(131)
def c131():
    ok(STAMPS(), "true\ntrue\nfalse\n2 true")
    # the four-bucket model of the player: the shown hash code and bucket follow from the class
    fr = player("col-sets", "A model of hash buckets")["frames"]
    eq(stdout(change(STAMPS(), 'Set<Stamp> album = new HashSet<>();', 'Set<Stamp> album = new HashSet<>();\n        System.out.println(new Stamp(6).hashCode() % 4 + " " + new Stamp(9).hashCode() % 4);')).split("\n")[0], "2 1")
    eq([f["metrics"][1]["value"] for f in fr], ["2", "1", "2", "1"])
    eq([f["metrics"][2]["value"] for f in fr], [1, 2, 2, 2])


@add(132)
def c132():
    src = change(STAMPS(), "    @Override\n    public int hashCode() { return code; }\n", "")
    ok(src, "true\ntrue\ntrue\n3 false")
    ok(change(src, "Set<Stamp> album = new HashSet<>();", 'System.out.println(new Stamp(6).equals(new Stamp(6)));\n        Set<Stamp> album = new HashSet<>();'), "true\ntrue\ntrue\ntrue\n3 false")


@add(135)
def c135():
    ok(change(STAMPS(), "public int hashCode() { return code; }", "public int hashCode() { return 1; }"), "true\ntrue\nfalse\n2 true")


@add(136)
def c136():
    boom(change(STAMPS(), "new HashSet<>()", "new TreeSet<>()"), "ClassCastException")


@add(137)
def c137():
    ok(code_ex("col-sets", "Grouping by length"), "{3=[saw], 5=[brush, hinge, nails]}")


@add(138)
def c138():
    ok(code_ex("col-sets", "What add and remove report"), "false true true\n[2, 7, 11] 2 11")
    ok(P('var s = new TreeSet<>(List.of("fig", "kiwi")); s.add("date"); System.out.println(s);'), "[date, fig, kiwi]")
    t = [b for b in T.section("col-sets")["deep"] if b["t"] == "handTrace"][0]
    eq([r[1] for r in t["given"]], stdout(P('var s = new TreeSet<Integer>(); for (int v : new int[]{8, 3, 8, 1}) System.out.println(s.add(v)); System.out.println(s);')).split("\n"))


@add(139)
def c139():
    boom(code("col-sets", "No order to sort by"), "ClassCastException", "1")


add(185)(lambda: typed(C(185), T, "[to, be, or, not]"))


@add(186)
def c186():
    ok(P('Set<String> s = new HashSet<>(List.of("a", "b", "c", "d")); int n = 0; for (String x : s) n++; System.out.println(n);'), "4")
    right(186, lambda o: o == "The order is not specified by the class")


def number(n):
    """a number question with a program: the program prints exactly the stored key"""
    eq(stdout(stem_code(T.q(C(n)))), str(T.q(C(n))["key"]), "stored key")


add(187)(lambda: number(187))


@add(188)
def c188():
    out = stdout(P('var m = new TreeMap<Character, TreeSet<String>>(); for (String w : new String[]{"mint", "basil", "mace"}) { '
                   'if (!m.containsKey(w.charAt(0))) m.put(w.charAt(0), new TreeSet<>()); m.get(w.charAt(0)).add(w); } System.out.println(m);'))
    right(188, lambda o: code_of(o) == out)


# ---------------------------------------------------------------- iterators
def PRUNE():
    return code("col-iter", "Drop the long waits")


@add(141)
def c141():
    ok(PRUNE(), "[4, 12]")
    traced = change(PRUNE(), "                walker.remove();\n            }", '                walker.remove();\n                System.out.println("rm " + waits);\n            }')
    traced = change(traced, "            int minutes = walker.next();", '            int minutes = walker.next();\n            System.out.println("next " + minutes + " " + waits);')
    out = stdout(traced).split("\n")[:-1]
    eq(out, ["next 4 [4, 65, 90, 12]", "next 65 [4, 65, 90, 12]", "rm [4, 90, 12]", "next 90 [4, 90, 12]", "rm [4, 12]", "next 12 [4, 12]"])
    fr = player("col-iter", "The cursor and a safe removal")["frames"][1:]
    eq([jlist(seq(heap(f, "l"))) for f in fr], [x[x.index("["):] for x in out])


@add(142)
def c142():
    once = 'List<Integer> list = new ArrayList<>(List.of(1, 2)); Iterator<Integer> it = list.iterator(); it.next(); it.remove(); '
    ok(P(once + "System.out.println(list);"), "[2]")
    throws_(P(once + "it.remove();"), "IllegalStateException")
    throws_(P('Iterator<Integer> it = new ArrayList<>(List.of(1)).iterator(); it.remove();'), "IllegalStateException")
    eq([opt(T.q(C(142)), L) for L in keyed(T.q(C(142)))], ["Once"])


@add(143)
def c143():
    boom(code_ex("col-iter", "Remove from a fixed list"), "UnsupportedOperationException", "north")


@add(144)
def c144():
    ok(code_ex("col-iter", "Remove some, count others"), "[memo, invoice, map]\n2")


@add(145)
def c145():
    boom(code("col-iter", "The loud failure"), "ConcurrentModificationException", "Ada")
    fr = player("col-iter", "Changing a list behind the loop")["frames"]
    eq(jlist(seq(heap(fr[-1], "l"))), "[Bo, Cyr, Dee]")


@add(146)
def c146():
    boom(change(PRUNE(), "walker.remove();", "walker.remove();\n                walker.remove();"), "IllegalStateException")


@add(147)
def c147():
    boom(change(PRUNE(), "int minutes = walker.next();", "int minutes = 99;"), "IllegalStateException")


@add(148)
def c148():
    ok(change(PRUNE(), "minutes > 60", "minutes < 60"), "[65, 90]")


@add(149)
def c149():
    ok(code("col-iter", "The silent skip"), "Ada\nBo\nCyr\n[Ada, Bo, Dee]")
    t = [b for b in T.section("col-iter")["deep"] if b["t"] == "handTrace"][0]
    got = stdout(P('List<Integer> n = new ArrayList<>(List.of(5, 14, 20, 7)); Iterator<Integer> it = n.iterator(); while (it.hasNext()) { int v = it.next(); if (v % 2 == 0) it.remove(); System.out.println(n); }'))
    eq([r[1] for r in t["given"]], got.split("\n"))
    boom(P('Iterator<String> it = new ArrayList<String>().iterator(); it.next();'), "NoSuchElementException")


add(249)(lambda: typed(C(249), T, "[6, 12]"))


@add(250)
def c250():
    typed(C(250), T, "[go, skip, b, skip]")


@add(251)
def c251():
    right(251, lambda o: kind(P('Iterator<String> it = new ArrayList<>(List.of("a")).iterator(); %s' % code_of(o))) == "THROWS")


# ---------------------------------------------------------------- list iterators
@add(151)
def c151():
    ok(code("col-listiter", "Number every track"), "[0-intro, 1-rain, 2-outro]")


@add(152)
def c152():
    ok(P('var it = new ArrayList<>(List.of("p", "q")).listIterator(); System.out.println(it.next() + " " + it.previous());'), "p p")
    right(152, lambda o: o == "`p` and then `p`")


@add(153)
def c153():
    ok(change(code("col-listiter", "Number every track"), 'cur.set(at + "-" + t);', "cur.remove();"), "[]")


@add(154)
def c154():
    s = change(code("col-listiter", "Number every track"), "ListIterator<String> cur = tracks.listIterator();", "Iterator<String> cur = tracks.iterator();")
    fails(s, "cur.nextIndex()", "cur.set(")


@add(155)
def c155():
    ok(code_ex("col-listiter", "Back and forth"), "10\n20\n20\n20\n2 1")
    fr = player("col-listiter", "The cursor lives between elements")["frames"]
    eq([x["value"] for x in fr[-1]["sync"]["items"]], ["10", "20", "20", "20", "2 1"])
    t = [b for b in T.section("col-listiter")["core"] if b["t"] == "handTrace"][0]
    eq([r[1] for r in t["given"]], stdout(P('var it = new ArrayList<>(List.of("u", "v", "w")).listIterator(); System.out.println(it.next()); System.out.println(it.next()); System.out.println(it.previous()); System.out.println(it.previous()); System.out.println(it.next());')).split("\n"))


@add(156)
def c156():
    s = change(code("col-listiter", "Number every track"), "int at = cur.nextIndex();\n            String t = cur.next();", "String t = cur.next();\n            int at = cur.nextIndex();")
    ok(s, "[1-intro, 2-rain, 3-outro]")


@add(157)
def c157():
    src = code_ex("col-listiter", "Insert, then clean up backwards")
    ok(src, "[maths, gym, rest, art, gym, rest]\n[maths, gym, art, gym]\n0 maths")
    t = [b for b in T.section("col-listiter")["deep"] if b["t"] == "trace"][0]
    traced = change(src, '            if (cur.next().equals("gym")) {\n                cur.add("rest");\n            }',
                    '            String s = cur.next();\n            System.out.println("next " + s + "|" + day + "|" + cur.nextIndex());\n            if (s.equals("gym")) {\n                cur.add("rest");\n                System.out.println("add rest|" + day + "|" + cur.nextIndex());\n            }')
    out = stdout(traced).split("\n")
    eq(["|".join(r) for r in t["rows"][1:]], out[:len(t["rows"]) - 1])


@add(158)
def c158():
    boom(code("col-listiter", "set after add"), "IllegalStateException", "[a, new, b]")


add(252)(lambda: typed(C(252), T, "[2, 1, 50, 8, 4]"))


@add(253)
def c253():
    def good(o):
        s = P('List<String> n = new ArrayList<>(List.of("a", "b")); ListIterator<String> it = n.listIterator(); while (it.hasNext()) { %s } System.out.println(n);' % (code_of(o)))
        return result(s)[:2] == ("OK", "[A, B]")
    right(253, good)


add(254)(lambda: typed(C(254), T, "false x false true"))


# ---------------------------------------------------------------- deques and stacks
@add(161)
def c161():
    src = code("col-deque", "The copy shop")
    ok(src, "[cv, form, poster] [cv, form, poster]\nposter cv\nform form\n[cv, form] [form, poster]")
    fr = player("col-deque", "Same input, two exits")["frames"]
    eq(jlist(seq(heap(fr[1], "s"))) + " " + jlist(seq(heap(fr[1], "q"))), "[cv, form, poster] [cv, form, poster]")
    eq(jlist(seq(heap(fr[-1], "s"))) + " " + jlist(seq(heap(fr[-1], "q"))), "[cv, form] [form, poster]")


@add(162)
def c162():
    ok(P('Stack<Integer> s = new Stack<>(); Deque<Integer> q = new ArrayDeque<>(); for (int v = 1; v <= 3; v++) { s.push(v); q.add(v); } System.out.println(s.pop() + " " + q.poll());'), "3 1")
    right(162, lambda o: o == "3 and 1")


@add(163)
def c163():
    ok(code_ex("col-deque", "Which pile is printed how?"), "[1, 2, 3]\n[3, 2, 1]\n3 3")


def SHOP():
    return code("col-deque", "The copy shop")


def second(src):
    return stdout(src).split("\n")[1]


@add(164)
def c164():
    eq(second(change(SHOP(), "print.add(job);", "print.push(job);")), "poster poster")


@add(166)
def c166():
    eq(second(change(SHOP(), "print.poll()", "print.pollLast()")), "poster poster")


@add(167)
def c167():
    eq(second(change(change(SHOP(), "print.add(job);", "print.addFirst(job);"), "print.poll()", "print.pollLast()")), "poster cv")


@add(165)
def c165():
    src = code_ex("col-deque", "Five ways in, four ways out")
    ok(src, "[Kai, Eve, Mia, Raj, Sol]\nKai Sol\nEve Raj\n[Mia, Raj]")
    steps = ['line.add("Mia"); line.addLast("Raj");', 'line.push("Eve");', 'line.addFirst("Kai");', 'line.offer("Sol");', 'line.pollFirst(); line.pollLast();', 'line.pop(); line.peekLast();']
    got = stdout(P("Deque<String> line = new ArrayDeque<>(); " + " ".join(s + " System.out.println(line);" for s in steps))).split("\n")
    fr = player("col-deque", "Which end does each call use?")["frames"]
    eq([jlist(seq(heap(f, "d"))) for f in fr], got)
    ok(P('Deque<Integer> d = new ArrayDeque<>(List.of(7, 8, 9)); d.push(6); System.out.println(d);'), "[6, 7, 8, 9]")


@add(168)
def c168():
    boom(code("col-deque", "Empty tray"), "NoSuchElementException", "null\nnull")
    for call in ("remove()", "element()", "getLast()"):
        boom(P("new ArrayDeque<String>().%s;" % call), "NoSuchElementException")
    for call in ("pop()", "peek()"):
        boom(P("new Stack<String>().%s;" % call), "EmptyStackException")
    ok(P('var d = new ArrayDeque<String>(); System.out.println(d.pollLast() + " " + d.peekLast());'), "null null")
    boom(P("new ArrayDeque<String>().add(null);"), "NullPointerException")


add(255)(lambda: typed(C(255), T, "13 45"))


@add(256)
def c256():
    prog = lambda c: P("Deque<String> d = new ArrayDeque<>(); %s System.out.println(d);" % c)
    right(256, lambda o: stdout(prog(code_of(o))) == "[b, a, c]")


add(257)(lambda: typed(C(257), T, "solo null null"))


@add(258)
def c258():
    right(258, lambda o: stdout(P("Deque<Integer> d = new ArrayDeque<>(); d.push(1); d.push(2); d.push(3); System.out.println(%s);" % code_of(o))) == "1")


# ---------------------------------------------------------------- look or remove
@add(171)
def c171():
    src = SHELF()
    ok(src, "10 [31, 2]")
    seen = stdout(change(src, "            used += shelf.poll();", '            System.out.println(used + " " + shelf);\n            used += shelf.poll();')).split("\n")
    fr = player("col-loops", "The test peeks, the body polls")["frames"]
    eq(["%s %s" % (f["canvas"]["stack"][0]["vars"]["used"], jlist(seq(heap(f, "d")))) for f in fr], seen)


@add(172)
def c172():
    ok(change(SHELF(), "used += shelf.poll();", "used += shelf.peek();"), "12 [4, 6, 31, 2]")


@add(173)
def c173():
    src = code_ex("col-loops", "Dance partners")
    ok(src, "Ana + Eli\nBen + Dax\nsolo Cleo")
    seen = stdout(change(src, "        while (floor.size() > 1) {", '        System.out.println(floor);\n        while (floor.size() > 1) {').replace("floor.pollLast());\n        }", "floor.pollLast());\n            System.out.println(floor);\n        }")).split("\n")
    shapes = [x for x in seen if x.startswith("[")]
    fr = player("col-loops", "Pairing from both ends, odd count")["frames"]
    eq([jlist(seq(heap(f, "d"))) for f in fr[:3]], shapes)
    ok(P('Deque<String> floor = new ArrayDeque<>(List.of("Cleo")); while (floor.size() > 0) { System.out.println(floor.pollFirst() + " + " + floor.pollLast()); }'), "Cleo + null")
    t = [b for b in T.section("col-loops")["deep"] if b["t"] == "handTrace"][0]
    got = stdout(P('Deque<Integer> d = new ArrayDeque<>(List.of(2, 4, 6, 9)); while (d.size() > 1) { System.out.println((d.pollFirst() + d.pollLast()) + " " + d.size()); }')).split("\n")
    eq(["%s %s" % (r[1], r[2]) for r in t["given"]], got)


@add(174)
def c174():
    ok(code_ex("col-loops", "Drain the counter"), "serving 41, left 2\nserving 42, left 1\nserving 43, left 0\nnull")


@add(175)
def c175():
    right(175, lambda o: ends(P('Deque<Integer> d = new ArrayDeque<>(List.of(1)); %s' % code_of(o))))


def SHELF():
    return code("col-loops", "A budget that stops the loop")


@add(176)
def c176():
    src = change(change(SHELF(), "used += shelf.poll();", "used += shelf.peek();"), " && used + shelf.peek() <= 15", "")
    assert not ends(src), "expected no end: nothing changes the deque"


@add(177)
def c177():
    ok(change(SHELF(), "<= 15", "<= 100"), "43 []")


@add(178)
def c178():
    ok(code_ex("col-loops", "Equal numbers, different objects"), "false\ntrue\ntrue")
    ok(wrap("Integer a = 127, b = 127; Integer c = -128, d = -128; Character x = 'z', y = 'z'; System.out.println((a == b) + \" \" + (c == d) + \" \" + (x == y));"), "true true true")
    boom(P("Deque<Integer> d = new ArrayDeque<>(); int n = 3; boolean b = d.poll() == n;"), "NullPointerException")


@add(259)
def c259():
    right(259, lambda o: stdout(P("Deque<Integer> d = new ArrayDeque<>(List.of(1, 2)); d.%s; System.out.println(d.size());" % code_of(o))) == "2")


add(260)(lambda: typed(C(260), T, "1,3;2,null;"))


@add(261)
def c261():
    right(261, lambda o: ends(P("Deque<Integer> d = new ArrayDeque<>(List.of(8, 5)); while (d.size() > 0) { %s }" % code_of(o))))


# ---------------------------------------------------------------- checks added after review
@add(270)
def c270():
    ym = next(b for b in T.section("col-choose")["core"] if b.get("id") == "col-ym-head")
    got = [i for i, c in enumerate(ym["choices"]) if kind(P("Map<String, List<Double>> marks = new TreeMap<>(); %s { }" % code_of(c))) == "OK"]
    eq(got, [ym["key"]])


@add(271)
def c271():
    b = next(b for b in T.section("col-choose")["core"] if b["t"] == "contrast" and b["title"] == "Remove by position or by value")
    for side, want in (("left", "[2, 1]"), ("right", "[2, 0]")):
        ok(P(b[side]["code"] + " System.out.println(lanes);"), want)


@add(272)
def c272():
    ok(P('var l = new ArrayList<>(List.of("a", "b", "c")); var it = l.iterator(); it.next(); it.next(); it.remove(); System.out.println(l);'), "[a, c]")


# ================================================================ practice and test
add(201)(lambda: typed(C(201), T, "0 []"))


@add(202)
def c202():
    ok(P('var s = new HashSet<>(List.of(4, 9, 2)); System.out.println(s.size() + " " + s.contains(9));'), "3 true")
    right(202, lambda o: not o.startswith("Walking"))


@add(203)
def c203():
    ok(P("Deque<Integer> d = new ArrayDeque<>(); d.add(5); d.add(9); d.poll(); d.add(2); System.out.println(d);"), T.q(C(203))["key"])


add(204)(lambda: typed(C(204), T, "[a, b, c]"))


@add(205)
def c205():
    right(205, lambda o: kind(P('Map<Integer, String> tags = new TreeMap<>(); int n = 0; for (String x : %s) { n += x.length(); }' % code_of(o))) == "OK")


@add(206)
def c206():
    def good(o):
        cls = code_of(o)
        if cls == "HashSet":
            return False  # unspecified by the HashSet contract: no run is consulted
        return stdout(P('var c = new %s<String>(); for (String w : new String[]{"pin", "Ox", "pin", "ant"}) c.add(w); System.out.println(c);' % cls)) == "[pin, Ox, ant]"
    right(206, good)


add(207)(lambda: number(207))


@add(208)
def c208():
    right(208, lambda o: kind(P("Deque<Integer> d = new ArrayDeque<>(); %s" % code_of(o))) == "OK")


@add(209)
def c209():
    ok(P('var m = new TreeMap<String, Integer>(); m.put("Nw", m.getOrDefault("Nw", 0) + 6); m.put("Ba", m.getOrDefault("Ba", 0) + 1); m.put("Nw", m.getOrDefault("Nw", 0) + 5); System.out.println(m);'), T.q(C(209))["key"])


@add(210)
def c210():
    right(210, lambda o: kind(P('ListIterator<String> it = new ArrayList<>(List.of("k", "m")).listIterator(); %s' % code_of(o))) == "THROWS")


add(211)(lambda: typed(C(211), T, "[0, 1, 2, 0, 3, 4]"))


@add(212)
def c212():
    def good(o):
        s = P("Deque<Integer> d = new ArrayDeque<>(List.of(1, 2, 3, 4, 5)); while (%s) { d.pollFirst(); d.pollLast(); } System.out.println(d);" % code_of(o))
        return stdout(s) == "[3]"
    right(212, good)


add(213)(lambda: typed(C(213), T, "{Jin=49, Abe=47}"))


@add(214)
def c214():
    def good(o):
        c = code_of(o)
        if c.startswith("new HashSet"):
            return False  # unspecified by the HashSet contract
        return stdout(P('Set<String> s = %s; for (String w : new String[]{"tin", "Ore", "ash", "tin"}) s.add(w); System.out.println(s);' % c)) == "[Ore, ash, tin]"
    right(214, good)


@add(215)
def c215():
    ok(P('var m = new TreeMap<Integer, TreeSet<String>>(); for (String w : new String[]{"fig", "date", "kiwi", "yam"}) { '
         'if (!m.containsKey(w.length())) m.put(w.length(), new TreeSet<>()); m.get(w.length()).add(w); } System.out.println(m);'), T.q(C(215))["key"])


add(221)(lambda: typed(C(221), T, "[jug, Mat, axe] {Mat=2, axe=3, jug=1}"))


@add(222)
def c222():
    prog = lambda h: P('Map<String, List<Integer>> log = new TreeMap<>(); log.put("a", List.of(1, 2)); int sum = 0; for (%s) { for (int n : row) sum += n; } System.out.println(sum);' % h)
    right(222, lambda o: result(prog(code_of(o)))[:2] == ("OK", "3"))


add(223)(lambda: typed(C(223), T, "{p=2}"))


@add(224)
def c224():
    ok(P('var h = new HashSet<>(List.of("c", "a", "b")); var t = new TreeSet<>(h); var l = new LinkedHashSet<>(h); System.out.println(t + " " + (t.size() == l.size()));'), "[a, b, c] true")
    right(224, lambda o: o.startswith("The tree set prints in sorted") or o.startswith("Both print the same number"))


@add(225)
def c225():
    ok(P('List<Integer> n = new ArrayList<>(List.of(3, 8, 4, 6)); Iterator<Integer> it = n.iterator(); while (it.hasNext()) if (it.next() % 2 == 0) it.remove(); System.out.println(n);'), T.q(C(225))["key"])


@add(226)
def c226():
    def good(o):
        cls, want = ticks(o)
        return stdout(P('System.out.println(new %s<>(List.of("lime", "Date", "lime", "apple")));' % cls)) == want
    right(226, good)


add(227)(lambda: typed(C(227), T, "mtarratm"))


@add(228)
def c228():
    right(228, lambda o: kind(P("Deque<String> d = new ArrayDeque<>(); %s" % code_of(o))) == "OK")


# ================================================================ refresher r-lambda
def refresher():
    return next(r for r in DATA["refreshers"] if r["id"] == "r-lambda")


@add(301)
def c301():
    blocks = refresher()["blocks"]
    src = next(b for b in blocks if b["t"] == "code")["src"]
    ok(src, "13\n8\nasked\n5")
    fails(wrap("int n = (a, b) -> a + b;"), "int n =")
    ok(wrap("java.util.function.UnaryOperator<Integer> d = x -> x * 2; java.util.function.BinaryOperator<Integer> s = (a, b) -> { return a + b; }; System.out.println(d.apply(4) + s.apply(1, 2));"), "11")


@add(302)
def c302():
    ok(wrap("java.util.function.BinaryOperator<Integer> f = (p, q) -> q - p; System.out.println(f.apply(3, 10));"), "7")
    eq(refresher()["quiz"][0]["key"], 7)


if __name__ == "__main__":
    main()
