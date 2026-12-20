#!/usr/bin/env python3
"""Gate 7: every ready topic meets its content budget (topic spec A3), so later topics are never thinner than the pilot.
Also checked: >= 2 worked examples per section, section quiz 3-4, topic test 6-8, at least one player, yourMove and
handTrace, and a full solution (steps, option notes, transfer) for every PYQ. Names the weakest topic.
Usage: python3 -I tests/depth_parity.py [--fixture] [--data DUMP.json]"""
import json, os, subprocess, sys
HERE = os.path.dirname(os.path.abspath(__file__))
fixture = "--fixture" in sys.argv
if "--data" in sys.argv:
    with open(sys.argv[sys.argv.index("--data") + 1], encoding="utf-8") as fh:
        data = json.load(fh)
else:
    data = json.loads(subprocess.run(["node", os.path.join(HERE, "dump_data.js")] + (["--fixture"] if fixture else []), capture_output=True, text=True, check=True).stdout)
# id: worked ex, whatIf, contrast, quiz, practice, practice twist, test, test twist, interactives, flash, sections
BUDGET = {
    "oop-dispatch": (16, 8, 2, 24, 21, 11, 8, 4, 3, 8, 8),
    "java-core": (8, 4, 2, 12, 12, 6, 8, 4, 3, 8, 4),
    "generics": (12, 6, 2, 18, 10, 5, 8, 4, 3, 8, 6),
    "collections": (16, 8, 2, 24, 10, 5, 8, 4, 3, 8, 8),
    "streams-lambdas": (12, 6, 2, 18, 14, 7, 8, 4, 3, 8, 6),
    "exceptions": (12, 6, 2, 18, 8, 4, 8, 4, 3, 8, 6),
    "cloning": (10, 5, 2, 15, 9, 5, 8, 4, 3, 8, 5),
    "packages-access": (8, 4, 2, 12, 9, 5, 8, 4, 3, 8, 4),
}
NAMES = ("worked ex", "whatIf", "contrast", "quiz", "practice", "practice twist", "test", "test twist", "interactives", "flash", "sections")
ready = [m["id"] for m in data["manifest"]["topics"] if m["status"] == "ready" and m["id"] in data["topics"]]
rows, fails = [], []
for tid in ready:
    t = data["topics"][tid]
    secs = t["sections"]
    blocks = [b for s in secs for b in s.get("core", []) + s.get("deep", [])]
    kinds = [b["t"] for b in blocks]
    ex_per_sec = [sum(1 for b in s.get("core", []) + s.get("deep", []) if b["t"] == "ex") for s in secs]
    quiz = [len(s.get("quiz", [])) for s in secs]
    meta = next(x for x in data["manifest"]["topics"] if x["id"] == tid)
    want = sum(v.get("pyqs", 0) for v in (meta.get("expected") or {}).values()) or 0
    pyqs = [q for ex in data["packs"].values() for q in ex.get(tid, {}).get("pyqs", [])]
    twisted = lambda L: sum(1 for q in L if q.get("twist"))
    sol_ok = sum(1 for q in pyqs if q.get("sol", {}).get("steps") and q["sol"].get("transfer")
                 and (q["type"] not in ("MCQ", "MSQ") or len(q["sol"].get("optionNotes", {})) == len(q.get("options", []))))
    m = dict(zip(NAMES, (kinds.count("ex"), kinds.count("whatIf"), kinds.count("contrast"), sum(quiz), len(t.get("practice", [])),
                         twisted(t.get("practice", [])), len(t.get("test", [])), twisted(t.get("test", [])),
                         sum(kinds.count(k) for k in ("player", "yourMove", "handTrace")), len(t.get("flash", [])), len(secs))))
    checks = [("min worked ex per section 2", min(ex_per_sec or [0]) >= 2), ("quiz 3-4 per section", bool(quiz) and 3 <= min(quiz) and max(quiz) <= 4),
              ("test 6-8", 6 <= m["test"] <= 8), ("player", "player" in kinds), ("yourMove", "yourMove" in kinds), ("handTrace", "handTrace" in kinds),
              ("PYQ solutions complete", sol_ok == len(pyqs))]
    for name, low in zip(NAMES, BUDGET.get(tid, ())):
        checks.append(("%s >= %d" % (name, low), m[name] >= low))
    met = sum(1 for _, ok in checks if ok)
    for name, ok in checks:
        if not ok:
            fails.append("[budget] %s: below minimum: %s (%s)" % (tid, name, json.dumps(m)))
    if tid not in BUDGET and not meta.get("fixture"):
        fails.append("[budget] %s: no content budget for this topic" % tid)
    m["PYQs"] = "%d/%d" % (len(pyqs), want)
    rows.append((met / len(checks), tid, m))
if not rows:
    print("depth_parity: no ready topics yet")
    sys.exit(0)
cols = list(rows[0][2].keys())
print("topic".ljust(16) + " ".join(c[:12].rjust(12) for c in cols))
for score, tid, m in rows:
    print(tid.ljust(16) + " ".join(str(m[c]).rjust(12) for c in cols))
w = min(rows, key=lambda r: (r[0], r[2]["worked ex"] + r[2]["flash"]))
print("weakest topic: %s (%d%% of minimums met)" % (w[1], round(100 * w[0])))
for f in fails:
    print("FAIL " + f)
sys.exit(1 if fails else 0)
