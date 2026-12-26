"""Shared helpers for tests/assertions_<id>.py (execution truth: JDK 23.0.1).

Each check is a function decorated with @check("T<topic>-<nn>"). It returns None on success or raises AssertionError.
The first check of every file calls jdk_lock().
Run one file:  python3 -I tests/assertions_<id>.py          (prints a summary; exit code 1 on any failure)
               python3 -I tests/assertions_<id>.py --json   (prints {"id": "pass" | "fail: reason"})
Sources are written to a temporary folder outside the repository; javac and java are separate processes.
`files` maps a relative path to its source. Results are cached in $TMPDIR by sources, flags and JDK build."""
import hashlib, json, os, re, subprocess, sys, tempfile, threading, traceback
from concurrent.futures import ThreadPoolExecutor

HERE = os.path.dirname(os.path.abspath(__file__))
LOCK = "23.0.1"
# -Dapple.awt.UIElement=true keeps a JVM out of the macOS Dock
JAVAC_FLAGS = ["-J-Dapple.awt.UIElement=true", "-proc:none", "-Xlint:none", "-encoding", "UTF-8"]
JAVA_FLAGS = ["-Dapple.awt.UIElement=true", "-Duser.language=en", "-Dfile.encoding=UTF-8"]
CACHE = os.path.join(tempfile.gettempdir(), "java-assert-cache")
CHECKS = {}
_build = None
_mutex = threading.Lock()


def check(cid):
    def deco(fn):
        if cid in CHECKS:
            raise SystemExit("duplicate check id " + cid)
        CHECKS[cid] = fn
        return fn
    return deco


def eq(got, want, what=""):
    if got != want:
        raise AssertionError("%s: got %r, want %r" % (what or "value", got, want))


def _tool_build():
    global _build
    with _mutex:
        if _build is None:
            c = subprocess.run(["javac", "-version"], capture_output=True, text=True)
            r = subprocess.run(["java", "-version"], capture_output=True, text=True)
            _build = (c.stdout + c.stderr).strip() + "\n" + (r.stdout + r.stderr).strip()
    return _build


def jdk_lock():
    first = _tool_build().split("\n")[0]
    if first != "javac " + LOCK:
        raise AssertionError("JDK lock: need javac %s, found %r" % (LOCK, first))


def _cached(key_parts, make):
    key = hashlib.sha256(json.dumps([_tool_build()] + key_parts, sort_keys=True).encode()).hexdigest()
    path = os.path.join(CACHE, key + ".json")
    try:
        with open(path, encoding="utf-8") as f:
            return json.load(f)
    except (OSError, ValueError):
        pass
    res = make()
    os.makedirs(CACHE, exist_ok=True)
    fd, tmp = tempfile.mkstemp(dir=CACHE)
    with os.fdopen(fd, "w", encoding="utf-8") as f:
        json.dump(res, f)
    os.replace(tmp, path)
    return res


def _write(d, files):
    for rel, src in files.items():
        p = os.path.normpath(os.path.join(d, rel))
        if not p.startswith(d + os.sep):
            raise AssertionError("path outside the temp folder: " + rel)
        os.makedirs(os.path.dirname(p), exist_ok=True)
        with open(p, "w", encoding="utf-8") as f:
            f.write(src)


def _compile(d, files):
    p = subprocess.run(["javac", *JAVAC_FLAGS, "-d", "out", *sorted(files)], cwd=d, capture_output=True, text=True, timeout=60)
    return p.returncode, p.stderr


def compile_result(files):
    def make():
        with tempfile.TemporaryDirectory() as d:
            d = os.path.realpath(d)
            _write(d, files)
            rc, err = _compile(d, files)
            return {"rc": rc, "err": err}
    return _cached(["compile", files, JAVAC_FLAGS], make)


def run_result(files, main, flags=(), secs=20):
    def make():
        with tempfile.TemporaryDirectory() as d:
            d = os.path.realpath(d)
            _write(d, files)
            rc, err = _compile(d, files)
            if rc:
                return {"compiled": False, "err": err}
            try:
                p = subprocess.run(["java", *JAVA_FLAGS, *flags, "-cp", "out", main], cwd=d, capture_output=True, text=True, timeout=secs)
            except subprocess.TimeoutExpired:
                return {"compiled": True, "timeout": True}
            return {"compiled": True, "timeout": False, "rc": p.returncode, "out": p.stdout, "err": p.stderr}
    return _cached(["run", files, main, list(flags), secs, JAVA_FLAGS], make)


def _norm(s):
    return "\n".join(line.rstrip() for line in s.replace("\r", "").rstrip("\n").split("\n"))


def compiles(files):
    r = compile_result(files)
    if r["rc"]:
        raise AssertionError("expected to compile:\n" + r["err"][:600])


def compile_error(files, at, contains=None):
    """javac must fail, and the lines it reports must be exactly the source lines carrying the `LINE n` markers in `at`."""
    r = compile_result(files)
    if not r["rc"]:
        raise AssertionError("expected a compilation error, but it compiled")
    found = set()
    for m in re.finditer(r"^(\S+\.java):(\d+): error:", r["err"], re.M):
        line = files[m[1]].split("\n")[int(m[2]) - 1]
        mk = re.search(r"LINE\s*(\d+)", line)
        found.add("LINE " + mk[1] if mk else "unmarked line %s: %s" % (m[2], line.strip()))
    eq(sorted(found), sorted(at), "lines with errors")
    if contains and contains not in r["err"]:
        raise AssertionError("javac output does not mention %r:\n%s" % (contains, r["err"][:600]))


def runs(files, main, out, flags=()):
    r = run_result(files, main, flags)
    if not r["compiled"]:
        raise AssertionError("did not compile:\n" + r["err"][:600])
    if r["timeout"] or r["rc"]:
        raise AssertionError("did not finish normally:\n" + str(r.get("err", "timeout"))[:600])
    eq(_norm(r["out"]), _norm(out), "stdout")


def throws(files, main, exc, out_before="", msg=None, flags=()):
    r = run_result(files, main, flags)
    if not r["compiled"]:
        raise AssertionError("did not compile:\n" + r["err"][:600])
    if r["timeout"] or not r["rc"]:
        raise AssertionError("expected %s, but the program ended normally" % exc)
    m = re.search(r'^Exception in thread "main" ([\w.$]+)(?:: (.*))?$', r["err"], re.M)
    if not m or exc not in (m[1], m[1].split(".")[-1]):
        raise AssertionError("expected %s, got:\n%s" % (exc, r["err"][:400]))
    eq(_norm(r["out"]), _norm(out_before), "stdout before the exception")
    if msg is not None:
        eq(m[2], msg, "exception message")


def no_end(files, main, reason, secs=5):
    """A timeout alone proves nothing: `reason` states why the program cannot end."""
    if not reason or len(reason.split()) < 5:
        raise AssertionError("no_end needs a written reason")
    r = run_result(files, main, secs=secs)
    if not r["compiled"]:
        raise AssertionError("did not compile:\n" + r["err"][:600])
    if not r["timeout"]:
        raise AssertionError("expected no end, but it finished")


def erases_to(files, cls, member, descriptor):
    """The erased descriptor of cls.member, read from `javap -s`."""
    def make():
        with tempfile.TemporaryDirectory() as d:
            d = os.path.realpath(d)
            _write(d, files)
            rc, err = _compile(d, files)
            if rc:
                return {"rc": rc, "out": err}
            p = subprocess.run(["javap", "-s", "-p", "-cp", "out", cls], cwd=d, capture_output=True, text=True, timeout=30)
            return {"rc": p.returncode, "out": p.stdout + p.stderr}
    r = _cached(["javap", files, cls], make)
    if r["rc"]:
        raise AssertionError(r["out"][:600])
    lines = r["out"].split("\n")
    got = [lines[i + 1].split("descriptor:")[1].strip() for i, l in enumerate(lines[:-1])
           if re.search(r"[ .]%s\(|[ ]%s;" % (re.escape(member), re.escape(member)), l) and "descriptor:" in lines[i + 1]]
    if descriptor not in got:
        raise AssertionError("%s.%s erases to %r, expected %r" % (cls, member, got, descriptor))


def choose(bank_id, cases, want, main="Test"):
    """Fill-in options: one program per option. Returns the sorted labels whose run prints exactly `want`."""
    sys.path.insert(0, HERE)
    from bank_code_q2 import OPTIONS
    eq(sorted(cases), sorted(OPTIONS[bank_id]), "one program per bank option of " + bank_id)
    with ThreadPoolExecutor(len(cases)) as pool:
        res = dict(zip(cases, pool.map(lambda f: run_result(f, main), cases.values())))
    return sorted(k for k, r in res.items() if r["compiled"] and not r["timeout"] and not r["rc"] and _norm(r["out"]) == _norm(want))


def main():
    as_json = "--json" in sys.argv

    def one(item):
        cid, fn = item
        try:
            fn()
            return cid, "pass"
        except Exception as e:  # noqa: BLE001 - every failure is reported
            return cid, "fail: " + (str(e) or traceback.format_exc().splitlines()[-1])
    items = list(CHECKS.items())
    try:
        jdk_lock()
    except AssertionError as e:
        res = {cid: "fail: " + str(e) for cid, _ in items}
    else:
        with ThreadPoolExecutor(8) as pool:
            res = dict(pool.map(one, items))
    if as_json:
        print(json.dumps(res))
    else:
        bad = {k: v for k, v in res.items() if v != "pass"}
        for k, v in res.items():
            print(("PASS " if v == "pass" else "FAIL ") + k + ("" if v == "pass" else "  " + v))
        print("%d checks, %d failed (%s)" % (len(res), len(bad), _tool_build().split("\n")[0]))
    sys.exit(1 if any(v != "pass" for v in res.values()) else 0)
