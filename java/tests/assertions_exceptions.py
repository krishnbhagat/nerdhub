#!/usr/bin/env python3
"""Checks behind every program, output, compile error, exception and key of topic exceptions.
01-19: the past questions (bank code, run with exactly the stem's java command). 31-49: their transfer questions.
101-179: lessons, players and prose claims. 201-299: diagnostics, quizzes, practice, test, prerequisite check.
Run: python3 -I tests/assertions_exceptions.py"""
import os, re, sys
HERE = os.path.dirname(os.path.abspath(__file__))
sys.path.insert(0, HERE)
import javalib  # noqa: E402
from javalib import check, eq, main, jdk_lock, run_result, compile_result  # noqa: E402
from topiclib import (Topic, walk, change, ok, fails, boom, wrap, stem_code, result, stdout, typed, output_choice,  # noqa: E402
                      fill_choice, keyed, key_text, ticks)
from bank_code_q2 import CODE  # noqa: E402

T = Topic("exceptions")
EA = ("-ea",)


def C(n):
    return "Texceptions-%s" % n


def add(n):
    def deco(fn):
        return check(C(n))(fn)
    return deco


def go(src, flags=()):
    """('CE', '', '', None) | ('OK', stdout, '', None) | ('THROWS', stdout, class, message); the class is the one holding main"""
    cls = main_class(src)
    r = run_result({cls + ".java": src}, cls, flags)
    if not r["compiled"]:
        return ("CE", "", "", None)
    assert not r["timeout"], "did not end"
    if r["rc"]:
        m = re.search(r'^Exception in thread "main" ([\w.$]+)(?:: (.*))?$', r["err"], re.M)
        assert m, r["err"][:300]
        return ("THROWS", javalib._norm(r["out"]), m[1].split(".")[-1], m[2])
    return ("OK", javalib._norm(r["out"]), "", None)


def main_class(src):
    pub = re.findall(r"^public\s+class\s+(\w+)", src, re.M)
    if pub:
        return pub[0]
    return re.findall(r"class\s+(\w+)", src.split("static void main")[0])[-1]


def prog(src, out, flags=()):
    eq(go(src, flags), ("OK", out, "", None), "run")


def dies(src, exc, before="", flags=(), msg=False):
    r = go(src, flags)
    eq(r[:3], ("THROWS", before, exc), "run")
    if msg is not False:
        eq(r[3], msg, "message")


def no_compile(src, *where, msg=None):
    r = compile_result({main_class(src) + ".java": src})
    assert r["rc"], "expected a compilation error, but it compiled"
    lines = [src.split("\n")[int(n) - 1] for n in re.findall(r"^\S+\.java:(\d+): error:", r["err"], re.M)]
    assert lines, r["err"][:400]
    for ln in lines:
        assert any(w in ln for w in where), "unexpected error line: " + ln.strip() + "\n" + r["err"][:400]
    for w in where:
        assert any(w in ln for ln in lines), "no error on %r:\n%s" % (w, r["err"][:400])
    if msg:
        assert msg in r["err"], r["err"][:400]


def opts(q):
    return list(zip("ABCDE", q["options"]))


def right_ticks(q, want):
    """exactly the keyed choices list these backticked words, in this order"""
    eq([L for L, o in opts(q) if ticks(o) == want], keyed(q), "choices that describe the run")


def says(cid, out, exc="", flags=()):
    """the question's program prints `out` (then throws `exc`); the stored key states exactly that"""
    q = T.q(C(cid))
    r = go(stem_code(q), flags)
    eq(r[:3], ("THROWS" if exc else "OK", out, exc), "run")
    if q["type"] in ("SA", "NUM"):
        eq(str(q["key"]), out, "typed key")
    else:
        right_ticks(q, (out.split("\n") if out else []) + ([exc] if exc else []))
    return q, r


def key_has(q, *words):
    k = keyed(q)
    eq(len(k), 1, "one key")
    text = key_text(q)[0]
    for w in words:
        assert w in text, "keyed choice %r does not mention %r" % (text, w)


# ================================================================ past questions
def bank(qid):
    q = T.pyqs[qid]
    src = CODE[qid][0]
    eq(stem_code(q).rstrip(), src.rstrip(), "stem code equals the bank code")
    if q.get("assumed"):
        new, n = re.subn(r"//\s*Constructor to initialize[^\n]*", lambda m: " ".join(q["assumed"].split("\n")), src)
        eq(n, 1, "place for the assumed constructor")
        src = new
    cmd = re.findall(r"java (-ea\S*)", q["stem"])
    return q, src, tuple(cmd[:1])


def option_output(text):
    m = re.search(r"```\n(.*?)\n[ \t]*```", text, re.S)
    if m:
        return javalib._norm(m[1])
    m = re.search(r"output: `([^`]*)`", text)
    return m[1] if m else None


def printed(n, qid, letter, want):
    def fn():
        jdk_lock()
        q, src, flags = bank(qid)
        eq(flags, (), "no switch in this stem")
        prog(src, want)
        eq([o_l for o_l, o in opts(q) if option_output(o) == want], [letter], "choice showing the output")
        eq(keyed(q), [letter], "stored key")
        for L, o in opts(q):
            if L != letter:
                assert q["sol"]["optionNotes"][L].get("cause"), "wrong choice without cause"
    add(n)(fn)


printed("01", "640653352031", "C", "caught in method2()\ncaught in main")
printed("02", "640653586835", "E", "caught in getResult\ncaught in main")
printed("03", "640653586836", "A", "Hello Dhoni\nYou have less strike rate")
printed("04", "640653690149", "A", "application rejected: low score")
printed("05", "640653771169", "A", "Scored sufficient marks\nError: Minimum marks not scored")
printed("06", "640653854258", "B", "Error: Temperature out of operating range")
printed("07", "6406531173283", "C", "Total Salary: 60000\nCaught in processSalaries\nCaught in main")
printed("08", "6406531173271", "A", "Registration successful\nError: Registration failed: Invalid email format")
printed("09", "6406531338641", "B", "Exception: Log content is empty")
printed("10", "640653352027", "A", "string index out of bound\ninvalid exception")
printed("11", "6406532035155", "A", "Analyzing performance for Team Tigers\nAnalysis failed\nReason: Corrupted match data")


def labelled(src):
    """a copy in which every assert without a detail reports its own label as the message"""
    new, n = re.subn(r"(?m)^(\s*assert [^;:]+);(\s*//\s*(assert-\d))", lambda m: '%s : "%s";%s' % (m[1], m[3], m[2]), src)
    assert n >= 4, n
    return new


@add("12")
def p12():
    q, src, flags = bank("640653352028")
    eq(flags, ("-ea:AssertNonZero",))
    dies(src, "AssertionError", flags=flags, msg="b should not be zero")
    assert '"b should not be zero";    //LINE-2' in src
    dies(src, "AssertionError", flags=EA, msg="a should not be negative")   # with -ea the first class would fail
    prog(src, "-1")                                                           # with no switch nothing fails
    key_has(q, "LINE-2")
    eq(keyed(q), ["B"])


@add("13")
def p13():
    q, src, flags = bank("640653586840")
    eq(flags, EA)
    dies(src, "AssertionError", flags=flags, msg="Should be 10 digits")
    assert '"Should be 10 digits" ; //LINE 2' in src
    only4 = change(src, "System.out.println(u2.getUpiID()); // LINE 5", "")
    dies(only4, "AssertionError", flags=flags, msg="Should be 10 digits")
    only5 = change(src, "System.out.println(u1.getUpiID()); // LINE 4", "")
    dies(only5, "NullPointerException", flags=flags)
    key_has(q, "LINE 2", "when LINE 4")
    eq(keyed(q), ["B"])


def assert_line(n, qid, letter, message, label):
    def fn():
        q, src, flags = bank(qid)
        eq(flags, EA)
        dies(src, "AssertionError", flags=flags, msg=message)
        line = next(ln for ln in src.split("\n") if '"%s"' % message in ln)
        assert label in line, line
        key_has(q, label)
        eq(keyed(q), [letter])
    add(n)(fn)


assert_line("14", "640653690146", "A", "a should be positive", "LINE 1")
assert_line("15", "640653771171", "B", "b should not be less than one", "LINE 2")
assert_line("16", "640653854260", "B", "Should be 10 characters", "LINE 2")


def assert_label(n, qid, letter, label):
    def fn():
        q, src, flags = bank(qid)
        eq(flags, EA)
        dies(src, "AssertionError", flags=flags, msg=None)
        dies(labelled(src), "AssertionError", flags=flags, msg=label)
        key_has(q, label)
        eq(keyed(q), [letter])
    add(n)(fn)


assert_label("17", "6406531173273", "C", "assert-3")
assert_label("18", "6406531338642", "D", "assert-4")


@add("19")
def p19():
    q, src, flags = bank("6406532035149")
    eq(flags, EA)
    dies(src, "AssertionError", flags=flags, msg="Zoom exceeds telescope limit")
    prog(src, "1100.0")
    key_has(q, "Zoom exceeds telescope limit")
    eq(keyed(q), ["C"])


# ================================================================ transfers
def src_of(n):
    return stem_code(T.q(C(n)))


def fill(n, good, flags=()):
    q = T.q(C(n))
    got = [L for L, o in opts(q) if good(go(change(stem_code(q), "/* FILL */", " ".join(ticks(o))), flags))]
    eq(got, keyed(q), "choices that meet the requirement")


def commands(n, good):
    """choices are java commands"""
    q = T.q(C(n))
    got = []
    for L, o in opts(q):
        words = ticks(o)[0].split()
        eq(words[0], "java")
        at = words.index("Main")
        extra = words[at + 1:]
        assert not extra or all(w.startswith("-") for w in extra)
        flags = tuple(words[1:at])
        cls = main_class(stem_code(q))
        files = {cls + ".java": stem_code(q)}
        r = run_result(files, cls, flags) if not extra else run_with_args(files, cls, flags, extra)
        if good(r):
            got.append(L)
    eq(got, keyed(q), "commands that meet the requirement")


def run_with_args(files, cls, flags, args):
    """the same run with words after the class name (they are program arguments, not JVM switches)"""
    import subprocess, tempfile
    with tempfile.TemporaryDirectory() as d:
        d = os.path.realpath(d)
        javalib._write(d, files)
        rc, err = javalib._compile(d, files)
        assert not rc, err
        p = subprocess.run(["java", *javalib.JAVA_FLAGS, *flags, "-cp", "out", cls, *args], cwd=d, capture_output=True, text=True, timeout=20)
        return {"compiled": True, "timeout": False, "rc": p.returncode, "out": p.stdout, "err": p.stderr}


def ran(r, out, msg=None):
    """run result prints `out`; with msg, it then throws AssertionError with that message, else it ends normally"""
    if javalib._norm(r["out"]) != out:
        return False
    if msg is None:
        return not r["rc"]
    return bool(r["rc"]) and ('java.lang.AssertionError: %s\n' % msg) in r["err"]


@add("31")
def t31():
    output_choice(C(31), T, "top saw it")


@add("32")
def t32():
    fill("32", lambda r: r[:2] == ("OK", "3 noted top"))


@add("33")
def t33():
    typed(C(33), T, "hi120 short hi150 go")


@add("34")
def t34():
    typed(C(34), T, "welcome too young")


@add("35")
def t35():
    fill("35", lambda r: r[:2] == ("OK", "start\nLow: fuel"))


@add("36")
def t36():
    no_compile(src_of(36), "throw new DepthException")
    key_has(T.q(C(36)), "compilation error")


@add("37")
def t37():
    output_choice(C(37), T, "batch stops\nbad amount")


@add("38")
def t38():
    typed(C(38), T, "no: bad pin")


@add("39")
def t39():
    fill("39", lambda r: r[:2] == ("OK", "sent hi\nFailed: blank"))


@add("40")
def t40():
    says(40, "outer", "NullPointerException")


@add("41")
def t41():
    fill("41", lambda r: r[:2] == ("OK", "disk full: no space"))


@add("42")
def t42():
    commands(42, lambda r: ran(r, "lid ok", "cup"))


@add("43")
def t43():
    dies(src_of(43), "AssertionError", flags=EA, msg="missing")
    key_has(T.q(C(43)), "missing")


@add("44")
def t44():
    q = T.q(C(44))
    dies(stem_code(q), "AssertionError", flags=EA, msg=q["key"])


@add("45")
def t45():
    dies(src_of(45), "AssertionError", flags=EA, msg="third")
    key_has(T.q(C(45)), "third")


@add("46")
def t46():
    typed(C(46), T, "#abc")
    dies(src_of(46), "AssertionError", flags=EA, msg="six")


@add("47")
def t47():
    fill("47", lambda r: r[0] == "OK", EA)


@add("48")
def t48():
    fill("48", lambda r: r[:2] == ("OK", "false"), EA)


@add("49")
def t49():
    says(49, "60.0", flags=EA)


# ================================================================ lessons
def blocks(sid):
    s = T.section(sid)
    return s["core"] + s.get("deep", [])


def player(title):
    return next(b for b in walk(T.t) if b.get("t") == "player" and b["title"] == title)


def player_matches(title, lines):
    """the synced strip lists exactly the unfinished calls of the canvas, and the printed-line counter is honest"""
    p = player(title)
    seen = []
    for f in p["frames"]:
        eq(len(f["metrics"]), 3)
        assert len(f["caption"]) <= 160, f["caption"]
        live = [x["id"] for x in f["canvas"]["frames"] if x["status"] in ("waiting", "throwing", "catching")]
        eq([i["id"] for i in f["sync"]["items"]], live, title + ": strip against canvas")
        for m in f["metrics"]:
            if m["label"] == "Live calls":
                eq(m["value"], len(live), title + ": live calls")
            if m["label"] == "Lines printed":
                seen.append(m["value"])
    eq(seen, sorted(seen), title + ": lines only grow")
    eq(seen[-1], lines, title + ": final number of printed lines")


def code(sid, title):
    return T.code(sid, title)


def lines(*a):
    return "\n".join(a)


VEND = lambda: code("ex-flow", "One coin short")
VEND_OUT = lines("serve start", "check coins", "refund: need 2 coins", "ready again")


@add("101")
def l101():
    jdk_lock()
    prog(VEND(), VEND_OUT)
    player_matches("A throw climbs down the stack", 4)


@add("102")
def l102():
    prog(change(VEND(), "serve(1);", "serve(2);"), lines("serve start", "check coins", "can drops", "serve end", "thank you", "ready again"))


@add("103")
def l103():
    dies(change(VEND(), "catch (IllegalStateException e)", "catch (ArithmeticException e)"), "IllegalStateException",
         lines("serve start", "check coins"))


@add("104")
def l104():
    src = code("ex-flow", "Extra: two finally blocks")
    prog(src, lines("heat", "switch off", "caught: no water", "cup returned"))
    player_matches("Extra, not asked in PYQs: finally on the way out", 4)
    ls = src.split("\n")
    assert 'println("switch off")' in ls[6] and 'println("cup returned")' in ls[16], "annotated line numbers"
    # a finally block also runs when the try block ends normally
    prog(wrap('try { System.out.println("a"); } finally { System.out.println("b"); }'), "a\nb")


@add("105")
def l105():
    src = change(VEND(), "        drop(coins);\n", '        try { drop(coins); }\n        catch (IllegalStateException e) { System.out.println("refund: " + e.getMessage()); }\n')
    src = change(src, """        try {
            serve(1);
            System.out.println("thank you");
        } catch (IllegalStateException e) {
            System.out.println("refund: " + e.getMessage());
        }
""", """        serve(1);
        System.out.println("thank you");
""")
    prog(src, lines("serve start", "check coins", "refund: need 2 coins", "serve end", "thank you", "ready again"))


@add("106")
def l106():
    prog(code("ex-flow", "A handler inside a loop"), lines("slot 1", "holds 9", "slot 5", "no such slot", "slot 0", "holds 7", "done"))


@add("107")
def l107():
    src = code("ex-flow", "Three handlers, one chosen")
    prog(src, lines("general problem", "end"))
    dies(wrap('Object label = "pen"; Integer n = (Integer) label;'), "ClassCastException")
    # a child handler after its parent does not compile
    no_compile(wrap('try { } catch (RuntimeException e) { }\n catch (ArithmeticException e) { }'), "catch (ArithmeticException e)", msg="already been caught")


PARCEL = lambda: code("ex-custom", "A full bay")


@add("111")
def l111():
    prog(PARCEL(), lines("stored in bay 3", "bay 4 is full"))


@add("112")
def l112():
    no_compile(change(PARCEL(), " throws LockerFullException {", " {"), "throw new LockerFullException(bay);", "catch (LockerFullException e)")


@add("113")
def l113():
    src = change(change(PARCEL(), " throws LockerFullException {", " {"), "extends Exception", "extends RuntimeException")
    prog(src, lines("stored in bay 3", "bay 4 is full"))


@add("114")
def l114():
    src = PARCEL()
    a, b = src.index("        try {"), src.index("\n    }\n}", src.index("        try {"))
    src = src[:a] + "        store(4, true);" + src[b:]
    no_compile(src, "store(4, true);")


@add("115")
def l115():
    src = code("ex-custom", "A refused badge")
    prog(src, lines("Mei 1", "badge 2 has no name", "Mei 2", "Omar 3"))
    # the hand trace: name kept, counter and handler after each round
    t = next(b for b in T.section("ex-custom")["core"] if b["t"] == "handTrace")
    probe = change(src, "Badge last = null;", "Badge last = null;\n        int row = 0;")
    probe = change(probe, "System.out.println(e.getMessage());", 'System.out.print("yes:");')
    probe = change(probe, 'System.out.println(last.name + " " + Badge.started);', 'System.out.println(++row + " " + last.name + " " + Badge.started);')
    rows = []
    for line in stdout(probe).strip().split("\n"):
        caught = line.startswith("yes:")
        rows.append(line.replace("yes:", "").split(" ") + ["yes" if caught else "no"])
    eq(rows, t["given"], "hand trace rows")
    eq([t["given"][r][c] for r, c in t["blanks"]], t["key"], "hand trace key")


@add("116")
def l116():
    prog(code("ex-custom", "Message or object"), lines("null", "tray 2", "JamException: tray 2"))
    # the reading table
    prog(wrap('RuntimeException e = new IllegalStateException("m");\n System.out.println(e);\n System.out.println(e.getClass().getSimpleName());\n'
              ' System.out.println(e.getCause());\n System.out.println(new IllegalStateException());'),
         lines("java.lang.IllegalStateException: m", "IllegalStateException", "null", "java.lang.IllegalStateException"))
    # catching a checked exception that cannot be thrown
    no_compile(wrap('try { } catch (java.io.IOException e) { }'), "catch (java.io.IOException e)", msg="never thrown")
    compiles_ok(wrap('try { } catch (Exception e) { }'))


def compiles_ok(src):
    javalib.compiles({main_class(src) + ".java": src})


BOOTH = lambda: code("ex-rethrow", "The booth and the office")


@add("121")
def l121():
    prog(BOOTH(), lines("ticket sold", "next person", "booth closes", "office: show is sold out"))
    player_matches("Caught, noted, thrown again", 4)


@add("122")
def l122():
    prog(wrap('RuntimeException made = new RuntimeException();\n try { try { throw made; } catch (RuntimeException e) { throw e; } }\n'
              ' catch (RuntimeException e) { System.out.println(e == made); }'), "true")


@add("123")
def l123():
    prog(change(BOOTH(), "            throw e;\n", ""), lines("ticket sold", "next person", "booth closes", "all served"))


@add("124")
def l124():
    no_compile(change(BOOTH(), "static void queue(int left) throws SoldOutException {", "static void queue(int left) {"), "throw e;", "catch (SoldOutException e)")


@add("125")
def l125():
    src = change(change(change(BOOTH(), "queue(4);", "queue(FIRST);"), "queue(0);", "queue(4);"), "queue(FIRST);", "queue(0);")
    prog(src, lines("booth closes", "office: show is sold out"))


@add("126")
def l126():
    prog(code("ex-rethrow", "A second catch that never helps"), lines("first handler", "shop: flat tyre"))


@add("127")
def l127():
    src = code("ex-rethrow", "A wide catch that rethrows")
    prog(src, lines("noted", "handled SoldOutException"))
    # assigning to e removes the narrow reading
    no_compile(change(src, '            System.out.println("noted");\n', '            e = new Exception();\n'), "throw e;")
    # a wider declared type is legal and the caller must then handle it
    base = "public class Main { static void f() throws Throwable { try { g(); } catch (RuntimeException e) { throw e; } } static void g() { }\n"
    compiles_ok(base + "public static void main(String[] a) throws Throwable { f(); } }")
    no_compile(base + "public static void main(String[] a) { f(); } }", "f(); }")


PRINTER = lambda: code("ex-chain", "Job and tray")


@add("131")
def l131():
    prog(PRINTER(), lines("job 7 failed", "tray is empty", "IllegalStateException"))
    player_matches("A low failure wrapped in a high one", 3)


@add("132")
def l132():
    dies(change(PRINTER(), "            job.initCause(low);\n", ""), "NullPointerException", "job 7 failed")


@add("133")
def l133():
    src = change(PRINTER(), """            System.out.println(e.getCause().getMessage());
            System.out.println(e.getCause().getClass().getSimpleName());
""", "            System.out.println(e.getCause());\n")
    prog(src, lines("job 7 failed", "java.lang.IllegalStateException: tray is empty"))


@add("134")
def l134():
    src = change(PRINTER(), """            PrintJobException job = new PrintJobException("job 7 failed");
            job.initCause(low);
            throw job;
""", "            throw low;\n")
    dies(src, "IllegalStateException")


@add("135")
def l135():
    prog(code("ex-chain", "The cause can be set once"), lines("cause is already set", "valve stuck", "null"))
    # even a null cause given to a constructor counts; a self cause is rejected
    dies(wrap('new RuntimeException("a", null).initCause(new Exception());'), "IllegalStateException")
    dies(wrap('Exception e = new Exception(); e.initCause(e);'), "IllegalArgumentException")
    dies(wrap('Exception e = new Exception(); e.initCause(new Exception()); e.initCause(new Exception());'), "IllegalStateException")


@add("136")
def l136():
    prog(code("ex-chain", "A cause and no text"), lines("java.lang.Exception: valve stuck", "true"))
    prog(wrap('Exception x = new Exception("in");\n RuntimeException a = new RuntimeException("m", x), b = new RuntimeException(x), c = new RuntimeException("m"), d = new RuntimeException("m");\n'
              ' c.initCause(x);\n for (RuntimeException r : new RuntimeException[]{a, b, c, d}) System.out.println(r.getMessage() + " " + (r.getCause() == x) + " " + (r.getCause() == null));'),
         lines("m true false", "java.lang.Exception: in true false", "m true false", "m false true"))


OVEN = lambda: code("ex-assert", "Two bakes")


@add("141")
def l141():
    dies(OVEN(), "AssertionError", "3600", EA, "too much heat 12000")
    player_matches("The first false assert ends the run (-ea)", 1)
    for n, ln in ((1, "degrees > 0"), (2, "minutes > 0"), (3, "heat < 10000")):
        assert any(ln in x and "// check %d" % n in x for x in OVEN().split("\n"))


@add("142")
def l142():
    dies(change(OVEN(), "bake(200, 60)", "bake(0, 60)"), "AssertionError", "3600", EA, "degrees must be positive")


@add("143")
def l143():
    dies(change(OVEN(), "bake(200, 60)", "bake(200, 50)"), "AssertionError", "3600", EA, "too much heat 10000")


@add("144")
def l144():
    prog(OVEN(), lines("3600", "12000", "shelf clear"))


@add("145")
def l145():
    src = code("ex-assert", "Check order and null")
    dies(src, "NullPointerException", "badge AB12", EA)
    swapped = change(src, """        assert code.length() == 4 : "four characters";   // check 1
        assert code != null : "code missing";            // check 2
""", """        assert code != null : "code missing";
        assert code.length() == 4 : "four characters";
""")
    dies(swapped, "AssertionError", "badge AB12", EA, "code missing")
    # an empty string passes a null test; an int division by zero inside a condition throws by itself
    dies(wrap('String s = ""; assert s != null : "n"; assert s.length() > 0 : "empty";'), "AssertionError", flags=EA, msg="empty")
    dies(wrap('int z = 0; assert 1 / z > 0;'), "ArithmeticException", flags=EA)


@add("146")
def l146():
    prog(code("ex-assert", "An error is not an Exception"), lines("assertion handler: -4", "plant done"), EA)
    prog(wrap('int n = -4;\n try { assert n > 0; } catch (AssertionError e) { System.out.println(e.getMessage()); }\n'
              ' try { assert n > 0 : n; } catch (AssertionError e) { System.out.println(e.getMessage()); }\n'
              ' try { assert n > 0 : "n was " + n; } catch (AssertionError e) { System.out.println(e.getMessage()); }'), lines("null", "-4", "n was -4"), EA)
    # && : a method on the right is not called when the left side is false
    prog(wrap('boolean b = no() && yes(); System.out.println(b);', "").replace("public class Main {\n", 'public class Main {\n    static boolean no() { System.out.print("no "); return false; }\n    static boolean yes() { assert false; return true; }\n'), "no false", EA)


PARK = lambda: code("ex-ea", "Only the ride")


@add("151")
def l151():
    eq(code("ex-ea", "The same class, two switches"), PARK())
    dies(PARK(), "AssertionError", "ride true\ngate true", ("-ea:Ride",), "ride: too short")
    assert 'System.out.println("gate "' in PARK().split("\n")[15]
    assert "Ride.board(100)" in PARK().split("\n")[16]


@add("152")
def l152():
    prog(PARK(), lines("ride true", "gate true", "ride true", "enjoy"))


@add("153")
def l153():
    dies(PARK(), "AssertionError", "ride true", EA, "gate: too young")
    assert "assert age >= 12" in PARK().split("\n")[2]


@add("154")
def l154():
    prog(PARK(), lines("ride true", "gate true", "ride true", "enjoy"), ("-ea:Main",))


@add("155")
def l155():
    src = code("ex-ea", "A check with a side effect")
    prog(src, "reads 0")
    prog(src, "reads 1", EA)
    # the detail of a disabled assert is not calculated either
    prog(wrap('int n = 0; assert false : "" + (n++); System.out.println(n);'), "0")


# ---------------------------------------------------------------- tables, contrasts and warnings
def tagged(cid, kind):
    assert any(o.get("t") == kind and C(cid) in (o.get("asserts") or []) for o in walk(T.t)), "no %s carries %s" % (kind, cid)


@add("161")
def c161():
    """try inside the loop against try around it"""
    base = 'int[] shelf = {7}; int[] asked = {0, 3, 0};\n '
    inside = 'for (int s : asked) { try { System.out.print(shelf[s]); } catch (ArrayIndexOutOfBoundsException e) { } }'
    around = 'try { for (int s : asked) { System.out.print(shelf[s]); } } catch (ArrayIndexOutOfBoundsException e) { }'
    prog(wrap(base + inside), "77")
    prog(wrap(base + around), "7")


@add("162")
def c162():
    """checked against unchecked method"""
    t = "class FullException extends %s { }\npublic class Main {\n    static void add() {\n        throw new FullException();\n    }\n    public static void main(String[] a) { }\n}"
    no_compile(t % "Exception", "throw new FullException();")
    compiles_ok(t % "RuntimeException")
    compiles_ok(change(t % "Exception", "static void add() {", "static void add() throws FullException {"))


@add("163")
def c163():
    """the three kinds in the hierarchy table"""
    t = "class X extends %s { }\npublic class Main {\n    static void f() {\n        throw new X();\n    }\n    public static void main(String[] a) { }\n}"
    no_compile(t % "Exception", "throw new X();")
    compiles_ok(t % "RuntimeException")
    compiles_ok(t % "Error")


@add("164")
def c164():
    """command table"""
    src = ('class Gate { static void c() { try { assert false; } catch (AssertionError e) { System.out.print("G"); } } }\n'
           'class Ride { static void c() { try { assert false; } catch (AssertionError e) { System.out.print("R"); } } }\n'
           'public class Main { public static void main(String[] a) { Gate.c(); Ride.c(); System.out.print("."); } }')
    for flags, out in (((), "."), (EA, "GR."), (("-ea:Ride",), "R."), (("-ea", "-da:Gate"), "R."), (("-da:Gate",), ".")):
        prog(src, out, flags)
    # a switch after the class name is only a program argument
    r = run_with_args({"Main.java": src}, "Main", (), ["-ea"])
    eq(javalib._norm(r["out"]), ".")


@add("165")
def c165():
    """swallow against rethrow, link later against link at birth"""
    prog(wrap('Exception low = new Exception("l");\n RuntimeException a = new RuntimeException("failed", low);\n RuntimeException b = new RuntimeException("failed"); b.initCause(low);\n'
              ' System.out.println(a.getMessage().equals(b.getMessage()) && a.getCause() == b.getCause());'), "true")


# ================================================================ diagnostics, quizzes, practice, test
@add("201")
def q201():
    typed(C(201), T, "in1 out1 in2 stop end")


@add("202")
def q202():
    prog(wrap('try { throw new RuntimeException(); } catch (RuntimeException e) { System.out.print("h"); }'), "h")
    no_compile(wrap('try { throw new RuntimeException();\n System.out.print("x"); } catch (RuntimeException e) { }'), 'System.out.print("x")')
    prog(wrap('int[] a = {}; int n = 0;\n try { n = a[0]; n = 5; n = 6; } catch (RuntimeException e) { } System.out.print(n);'), "0")
    key_has(T.q(C(202)), "None of them")


@add("203")
def q203():
    says(203, "open", "NullPointerException")


@add("204")
def q204():
    fill("204", lambda r: r[:2] == ("OK", "left 4 right"))


@add("205")
def q205():
    typed(C(205), T, "bike flat: rear")


def each_choice(n, build):
    """choices judged by compiling build(choice text); the keyed ones are exactly those that compile"""
    q = T.q(C(n))
    got = [L for L, o in opts(q) if go(build(o))[0] != "CE"]
    eq(got, keyed(q), "choices that compile")


@add("206")
def q206():
    base = "class A extends Exception { }\nclass B extends RuntimeException { }\npublic class Main {\n    %s\n    public static void main(String[] a) { }\n}"
    each_choice(206, lambda o: base % ticks(o)[0])


@add("207")
def q207():
    q = T.q(C(207))
    each_choice(207, lambda o: change(stem_code(q), "/* FILL */", ticks(o)[0]))


@add("208")
def q208():
    typed(C(208), T, "1 2 4 5")


@add("209")
def q209():
    dies(wrap('try { throw new IllegalStateException(); } catch (RuntimeException e) { System.out.print("log "); throw e; }'),
         "IllegalStateException", "log")
    key_has(T.q(C(209)), "uncaught")


@add("210")
def q210():
    q = T.q(C(210))
    head = stem_code(q)
    got = []
    for L, o in opts(q):
        clause = "" if "no `throws`" in o else ticks(o)[0]
        src = ("class Late extends Exception { }\npublic class Main {\n    static void run() throws Late { }\n"
               + change(head, "/* HEADER */", clause) + "\n    public static void main(String[] a) { }\n}")
        if go(src)[0] != "CE":
            got.append(L)
    eq(got, keyed(q))


@add("211")
def q211():
    m = ['static void %s() { try { %s } catch (RuntimeException e) { System.out.println("%s"); throw e; } }' % (n, call, n)
         for n, call in (("a", "b();"), ("b", "c();"), ("c", "throw new RuntimeException();"))]
    src = ("public class Main {\n" + "\n".join(m) + '\n public static void main(String[] x) { try { a(); } catch (RuntimeException e) { System.out.println("main"); } } }')
    r = go(src)
    eq(r[0], "OK")
    eq(len(r[1].split("\n")), T.q(C(211))["key"])


@add("212")
def q212():
    typed(C(212), T, "disk/save")


@add("213")
def q213():
    prog(wrap('RuntimeException r = new RuntimeException("r"); System.out.println(r.getCause());'), "null")
    key_has(T.q(C(213)), "prints `null`")


@add("214")
def q214():
    q = T.q(C(214))
    got = []
    for L, o in opts(q):
        src = wrap('Exception x = new Exception("x");\n try { ' + ticks(o)[0] + ' }\n catch (RuntimeException r) { System.out.print("sync".equals(r.getMessage()) && r.getCause() == x); }')
        r = go(src)
        eq(r[0], "OK")
        if r[1] == "true":
            got.append(L)
    eq(got, keyed(q))


@add("215")
def q215():
    fill("215", lambda r: r[:2] == ("OK", "IllegalStateException NumberFormatException"))


@add("216")
def q216():
    q = T.q(C(216))
    dies(stem_code(q), "AssertionError", flags=EA, msg=q["key"])


@add("217")
def q217():
    dies(src_of(217), "AssertionError", flags=EA, msg="empty")
    key_has(T.q(C(217)), "empty")


def throws_what(snippet):
    return go(wrap(snippet), EA)[2]


@add("218")
def q218():
    q = T.q(C(218))
    got = [L for L, o in opts(q) if throws_what("String name = null; " + ticks(o)[0]) == "AssertionError"]
    eq(got, keyed(q))


@add("219")
def q219():
    q = T.q(C(219))
    dies(wrap(ticks(q["stem"])[0]), "AssertionError", flags=EA)
    key_has(q, "escapes")


@add("220")
def q220():
    src = ('class A { static void f() { assert false : "A"; } }\nclass B { static void f() { assert false : "B"; } }\n'
           "public class Main { public static void main(String[] x) { A.f(); B.f(); } }")
    dies(src, "AssertionError", flags=("-ea:B",), msg="B")
    key_has(T.q(C(220)), "`B`")


@add("221")
def q221():
    q = T.q(C(221))
    prog(stem_code(q), str(q["key"]))


@add("222")
def q222():
    q = T.q(C(222))
    src = ('class Tap { static void f() { try { assert false; } catch (AssertionError e) { System.out.print("T"); } } }\n'
           'class Pipe { static void f() { try { assert false; } catch (AssertionError e) { System.out.print("P"); } } }\n'
           'public class Main { public static void main(String[] x) { Tap.f(); Pipe.f(); System.out.print("."); } }')
    got = []
    for L, o in opts(q):
        words = ticks(o)[0].split()
        at = words.index("Main")
        r = run_with_args({"Main.java": src}, "Main", tuple(words[1:at]), words[at + 1:])
        if javalib._norm(r["out"]) == "P.":
            got.append(L)
    eq(got, keyed(q))


@add("223")
def q223():
    src = wrap('assert false; System.out.print("x");')
    prog(src, "x")                       # compiled with no switch, and
    dies(src, "AssertionError", flags=EA)  # the same class file checks when java is told to
    assert "-ea" not in javalib.JAVAC_FLAGS
    eq(T.q(C(223))["key"], "False")


@add("231")
def d231():
    prog(wrap('try { System.out.print("a "); Object x = null; x.hashCode(); System.out.print("b "); } catch (RuntimeException e) { System.out.print("c "); } System.out.print("d");'), "a c d")
    right_ticks(T.q(C(231)), ["a c d"])


@add("232")
def d232():
    prog(wrap('System.out.print(new E("low").getMessage());', "class E extends Exception { E(String m) { super(m); } }"), "low")
    right_ticks(T.q(C(232)), ["low"])


@add("233")
def d233():
    q = T.q(C(233))
    prog(wrap(ticks(q["stem"])[0]), "in out")
    right_ticks(q, ["in out"])


@add("234")
def d234():
    prog(wrap('Exception e = new Exception("top"); System.out.print(e.getCause());'), "null")
    right_ticks(T.q(C(234)), ["null"])


@add("235")
def d235():
    src = wrap('int n = 4; assert n > 0 : 1; assert n % 2 == 1 : 2; assert n < 0 : 3;')
    dies(src, "AssertionError", flags=EA, msg="2")
    key_has(T.q(C(235)), "second")


@add("236")
def d236():
    prog(wrap('assert false; System.out.print("hi");'), "hi")
    key_has(T.q(C(236)), "`hi`")


@add("241")
def r241():
    dies(wrap('System.out.println("one"); throw new RuntimeException();'), "RuntimeException", "one")
    key_has(T.q(C(241)), "printed line")


@add("242")
def r242():
    prog(wrap("new Child();", 'class Base { Base(String s) { System.out.print(s); } }\nclass Child extends Base { Child() { super("hi"); } }'), "hi")
    right_ticks(T.q(C(242)), ["hi"])


@add("243")
def r243():
    prog(wrap('RuntimeException r = new IllegalStateException(); System.out.print(r instanceof IllegalStateException);'), "true")
    eq(T.q(C(243))["key"], "True")


@add("251")
def pr251():
    typed(C(251), T, "jar is empty")


@add("252")
def pr252():
    q = T.q(C(252))
    got = []
    for L, o in opts(q):
        name = re.search(r"class (\w+)", o)[1]
        decl = {"Q": "class Q extends Exception { }", "R": "class R extends RuntimeException { }",
                "S": "class S extends IllegalStateException { }", "U": "class Q extends Exception { }\nclass U extends Q { }"}[name]
        for t in ticks(o):
            if t.startswith("class "):
                assert t in decl, t
        src = decl + "\npublic class Main {\n    static void f() { throw new %s(); }\n    public static void main(String[] a) { }\n}" % name
        if go(src)[0] == "CE":
            got.append(L)
    eq(got, keyed(q), "checked classes")


@add("253")
def pr253():
    src = wrap('assert false; System.out.print("ran");')
    prog(src, "ran")
    dies(src, "AssertionError", flags=EA)
    dies(src, "AssertionError", flags=("-ea:Main",))
    q = T.q(C(253))
    eq([t[0] for t in map(ticks, key_text(q))], ["java Main"])


@add("254")
def pr254():
    says(254, "tap open", "Dry")


@add("255")
def pr255():
    dies(src_of(255), "AssertionError", flags=EA, msg="no tag")
    key_has(T.q(C(255)), "no tag")


@add("256")
def pr256():
    typed(C(256), T, "a null")


@add("257")
def pr257():
    dies(src_of(257), "AssertionError", flags=EA, msg="bad input")
    key_has(T.q(C(257)), "bad input")


@add("258")
def pr258():
    commands(258, lambda r: ran(r, "x", "Y"))


@add("259")
def pr259():
    base = "class Low extends Exception { }\nclass Air extends Low { }\npublic class Main {\n    static %s { throw new Air(); }\n    public static void main(String[] a) { }\n}"
    each_choice(259, lambda o: base % ticks(o)[0])


@add("260")
def pr260():
    typed(C(260), T, "5 zero fin")


@add("261")
def pr261():
    typed(C(261), T, "ok8 log heavy")


@add("262")
def pr262():
    q = T.q(C(262))
    setup = ('class RideException extends Exception { RideException(String m) { super(m); } }',
             'RideException top = new RideException("ride"); top.initCause(new IllegalStateException("chain"));\n ')
    got = []
    for L, o in opts(q):
        r = go(wrap(setup[1] + "System.out.print(%s);" % ticks(o)[0], setup[0]))
        if r[:2] == ("OK", "chain"):
            got.append(L)
        elif "getCause().getCause()" in o:
            eq(r[2], "NullPointerException")
    eq(got, keyed(q))


@add("263")
def pr263():
    q = T.q(C(263))
    src = stem_code(q)
    first = next(n for n in range(-20, 100) if go(change(src, "/* FILL */", str(n)), EA)[:2] == ("OK", "fine"))
    eq(str(first), q["key"])


@add("264")
def pr264():
    says(264, "Flood: cellar")


@add("271")
def t271():
    typed(C(271), T, "6 3 end 3")


@add("272")
def t272():
    q = T.q(C(272))
    src = stem_code(q)
    no_compile(src, "throw new Gap();")
    edits = {"header of `main`": ("public static void main(String[] args) {", "public static void main(String[] args) throws Gap {"),
             "parent of `Gap`": ("class Gap extends Exception", "class Gap extends RuntimeException"),
             "handler to": ("catch (Exception e)", "catch (RuntimeException e)")}
    got = []
    for L, o in opts(q):
        key = next(k for k in edits if k in o)
        r = go(change(src, *edits[key]))
        if r[0] != "CE":
            eq(r[:2], ("OK", "minded"))
            got.append(L)
    eq(got, keyed(q))


@add("273")
def t273():
    q = T.q(C(273))
    prog(change(stem_code(q), "/* FILL */", q["key"]), "A C D")


@add("274")
def t274():
    q = T.q(C(274))
    dies(stem_code(q), "IllegalStateException")
    key_has(q, "uncaught `IllegalStateException`")


@add("275")
def t275():
    q = T.q(C(275))
    r = go(stem_code(q), EA)
    eq((r[0], r[1].strip(), r[2], r[3]), ("THROWS", q["key"], "AssertionError", "zero"))


@add("276")
def t276():
    commands(276, lambda r: ran(r, "end"))


@add("277")
def t277():
    q = T.q(C(277))
    rows = {"Row P": ('s != null', 's.isEmpty()', 'null'), "Row Q": ('s.length() > 0', 's != null', 'null'), "Row R": ('s != null', 's.length() > 0', '""')}
    got = []
    for L, o in opts(q):
        a, b, arg = rows[o]
        row = "| %s | `%s` | `%s` | `%s` |" % (o[-1], a, b, arg)
        assert row in q["stem"], row
        r = go(wrap("String s = %s; assert %s; assert %s;" % (arg, a, b)), EA)
        eq(r[0], "THROWS")
        if r[2] == "NullPointerException":
            got.append(L)
    eq(got, keyed(q))


@add("278")
def t278():
    typed(C(278), T, "warn: tilt 7")


main()
