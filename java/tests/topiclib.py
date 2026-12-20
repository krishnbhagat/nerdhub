"""Shared by assertions_<id>.py: read the lessons and questions exactly as the site shows them, and judge them on the
JDK. A check therefore runs the very program a student sees; the expected result is written in the check."""
import json, os, re, subprocess, sys
HERE = os.path.dirname(os.path.abspath(__file__))
sys.path.insert(0, HERE)
import javalib  # noqa: E402
from javalib import eq, run_result, compile_result  # noqa: E402

DATA = json.loads(subprocess.run(["node", os.path.join(HERE, "dump_data.js")], capture_output=True, text=True, check=True).stdout)
FENCE = re.compile(r"```java\n(.*?)\n```", re.S)


def walk(o):
    if isinstance(o, dict):
        yield o
        for v in o.values():
            yield from walk(v)
    elif isinstance(o, list):
        for v in o:
            yield from walk(v)


class Topic:
    def __init__(self, tid):
        self.id = tid
        self.t = DATA["topics"][tid]
        self.pyqs = {q["id"]: q for ex in DATA["packs"].values() for q in ex.get(tid, {}).get("pyqs", [])}

    def q(self, cid):
        """the one question (not a past question) that names this check in its asserts"""
        found = [o for o in walk([self.t, list(self.pyqs.values())]) if cid in (o.get("asserts") or []) and "stem" in o and "sol" not in o]
        assert len(found) >= 1, "no question carries " + cid
        return found[0]

    def section(self, sid):
        return next(s for s in self.t["sections"] if s["id"] == sid)

    def code(self, sid, title):
        """program of a worked example, code block or whole-code block, found by its title"""
        s = self.section(sid)
        for b in s["core"] + s.get("deep", []):
            if b.get("title") == title and (b.get("code") or b.get("src")):
                return b.get("code") or b.get("src")
        raise AssertionError("no code titled %r in %s" % (title, sid))


def files(src):
    return {"Main.java": src}


def change(src, old, new, count=1):
    assert old in src, "text to change is not in the program: %r" % old
    return src.replace(old, new, count)


def ok(src, out):
    javalib.runs(files(src), "Main", out)


def fails(src, *where, msg=None):
    """compilation error, and every reported line contains one of `where` (each of which is reported)"""
    f = files(src)
    r = compile_result(f)
    assert r["rc"], "expected a compilation error, but it compiled"
    lines = [src.split("\n")[int(n) - 1] for n in re.findall(r"^Main\.java:(\d+): error:", r["err"], re.M)]
    assert lines, r["err"][:400]
    for ln in lines:
        assert any(w in ln for w in where), "unexpected error line: " + ln.strip() + "\n" + r["err"][:400]
    for w in where:
        assert any(w in ln for ln in lines), "no error on %r:\n%s" % (w, r["err"][:400])
    if msg:
        assert msg in r["err"], r["err"][:400]


def boom(src, exc, before=""):
    javalib.throws(files(src), "Main", exc, out_before=before)


def wrap(body, types="", imports=""):
    return imports + types + "\npublic class Main {\n    public static void main(String[] args) {\n        " + body + "\n    }\n}\n"


def stem_code(q):
    m = FENCE.search(q["stem"])
    assert m, "the question has no java block: " + q.get("id", q["stem"][:60])
    return m[1]


def ticks(s):
    return re.findall(r"`([^`]*)`", s)


def keyed(q):
    k = q["key"]
    return sorted(k if isinstance(k, list) else [k])


def key_text(q):
    return [q["options"]["ABCDE".index(L)] for L in keyed(q)]


def stdout(src):
    r = run_result(files(src), "Main")
    assert r["compiled"], r["err"][:600]
    assert not r["timeout"] and not r["rc"], r.get("err", "timeout")[:600]
    return javalib._norm(r["out"])


def typed(cid, topic, want):
    """a typed-answer question with a program: the program prints exactly the stored key (NUM: that many lines)"""
    q = topic.q(cid)
    out = stdout(stem_code(q))
    t = q.get("childType") or q["type"]
    if t == "NUM":
        eq(len([x for x in out.split("\n") if x]), q["key"], "printed lines")
    else:
        eq(out, q["key"], "stored key against the program")
    eq(out, want, "stdout")


def output_choice(cid, topic, want):
    """choices are outputs written in backticks: only the keyed one matches the program"""
    q = topic.q(cid)
    eq(stdout(stem_code(q)), want, "stdout")
    right = [o for o in q["options"] if "\n".join(ticks(o)).strip() == want.strip()]
    eq(right, key_text(q), "choices equal to the printed output")


def fill_choice(cid, topic, good, slot="/* FILL */"):
    """choices are code for the blank: good(program) is true for exactly the keyed choices"""
    q = topic.q(cid)
    src = stem_code(q)
    got = []
    for L, o in zip("ABCDE", q["options"]):
        prog = change(src, slot, " ".join(ticks(o)))
        if good(prog):
            got.append(L)
    eq(got, keyed(q), "choices that meet the requirement")


def result(src):
    """('CE'|'THROWS'|'OK', stdout, exception class)"""
    r = run_result(files(src), "Main")
    if not r["compiled"]:
        return ("CE", "", "")
    assert not r["timeout"], "did not end"
    if r["rc"]:
        m = re.search(r'^Exception in thread "main" ([\w.$]+)', r["err"], re.M)
        return ("THROWS", javalib._norm(r["out"]), m[1].split(".")[-1])
    return ("OK", javalib._norm(r["out"]), "")


def judge(cid, topic, cases):
    """a choice question about lines of code: cases = [(label, program, expected outcome, is the choice correct)];
    one case per choice, in the order of the choices"""
    q = topic.q(cid)
    eq(len(cases), len(q["options"]), "one case per choice")
    right = []
    for L, (label, prog, want, correct) in zip("ABCDE", cases):
        text = q["options"]["ABCDE".index(L)]
        assert label in text, "choice %s is not about %r: %s" % (L, label, text)
        eq(result(prog)[0], want, "outcome for choice %s" % L)
        if correct:
            right.append(L)
    eq(right, keyed(q), "stored key")


def pyq_outcomes(topic, qid, cases, table, want=None):
    """one program per choice of a past question. table[L] = 'OK' | 'CE' | ('THROWS', exception, stdout before).
    With `want` (the output the stem asks for), the stored key must be exactly the choices that print it; the outcome
    written beside every choice in the solution must match the run."""
    q = topic.pyqs[qid]
    got_key = []
    eq(sorted(cases), sorted(table), "one expectation per choice")
    for L, (f, main) in cases.items():
        r = run_result(f, main)
        exp = table[L]
        note = q["sol"]["optionNotes"][L].get("outcome")
        if not r["compiled"]:
            eq(exp, "CE", "%s %s" % (qid, L))
            errs = re.findall(r"^(\S+\.java):(\d+): error:", r["err"], re.M)
            # the blank may span several lines: an error line carries the marker, or text that came with the choice
            filled = ("LINE 9", "Element e = pt", "toString()", "ob.brand")
            assert any(any(w in f[a].split("\n")[int(b) - 1] for w in filled) for a, b in errs), \
                "the error is not on the filled code:\n" + r["err"][:500]
            eq(note, "COMPILE_ERROR", "note %s %s" % (qid, L))
        elif r["rc"]:
            why = q["sol"]["optionNotes"][L]["why"]
            for line in filter(None, r["out"].split("\n")):
                assert "`%s`" % line.rstrip() in why, "note %s %s does not show the printed line %r" % (qid, L, line)
            ex = re.search(r'^Exception in thread "main" ([\w.$]+)', r["err"], re.M)[1].split(".")[-1]
            eq(("THROWS", ex, javalib._norm(r["out"])), exp, "%s %s" % (qid, L))
            eq(note, "RUN_THROWS", "note %s %s" % (qid, L))
        else:
            eq(exp, "OK", "%s %s" % (qid, L))
            eq(note, "RUN_OK", "note %s %s" % (qid, L))
            why = q["sol"]["optionNotes"][L]["why"]
            for line in filter(None, r["out"].split("\n")):
                assert "`%s`" % line.rstrip() in why, "note %s %s does not show the printed line %r" % (qid, L, line)
            if want is not None:
                eq(javalib._norm(r["out"]), want, "%s %s output" % (qid, L))
                got_key.append(L)
    if want is not None:
        eq(got_key, keyed(q), "%s stored key" % qid)
