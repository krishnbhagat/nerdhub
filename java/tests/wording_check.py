#!/usr/bin/env python3
"""Gate 6: every PYQ stem and option equals the bank text (only whitespace may differ), marks, question number and
paper match the bank, and assumed stub code is never mixed into a stem.
Usage: python3 -I tests/wording_check.py BANK.md [--fixture] [--data DUMP.json]"""
import json, os, re, subprocess, sys
HERE = os.path.dirname(os.path.abspath(__file__))
sys.path.insert(0, HERE)
from parse_java_q2 import parse  # noqa: E402
bank = sys.argv[1]
fixture = "--fixture" in sys.argv
recs = {r["id"]: r for r in parse(bank)}
if "--data" in sys.argv:
    with open(sys.argv[sys.argv.index("--data") + 1], encoding="utf-8") as fh:
        data = json.load(fh)
else:
    data = json.loads(subprocess.run(["node", os.path.join(HERE, "dump_data.js")] + (["--fixture"] if fixture else []), capture_output=True, text=True, check=True).stdout)
squash = lambda s: re.sub(r"\s+", "", s or "")
errs, n = [], 0
for ex, tops in data["packs"].items():
    for tid, pk in tops.items():
        for q in pk["pyqs"]:
            n += 1
            r = recs.get(q["id"])
            if not r:
                errs.append("%s: id not in the bank" % q["id"]); continue
            if squash(q["stem"]) != squash(r["stem"]):
                errs.append("%s: stem differs from the bank" % q["id"])
            got = [o if isinstance(o, str) else o.get("text") for o in (q.get("options") or [])]
            if [squash(x) for x in got] != [squash(o["text"]) for o in r["options"]]:
                errs.append("%s: options differ from the bank" % q["id"])
            for f, want in (("marks", r["marks"]), ("qno", r["qno"]), ("paper", r["paper"])):
                if (float(q[f]) if f == "marks" else q[f]) != want:
                    errs.append("%s: %s is %r, bank says %r" % (q["id"], f, q[f], want))
            if q.get("assumed") and squash(q["assumed"]) in squash(q["stem"]):
                errs.append("%s: assumed code is mixed into the stem" % q["id"])
for e in errs:
    print("ERROR " + e)
print("wording_check: %d PYQs compared with the bank, %d differences" % (n, len(errs)))
sys.exit(1 if errs else 0)
