#!/usr/bin/env python3
"""Run every assertions_*.py, check that each asserts[] entry points at a past question covered by a passing file,
and that no prose claims a code run without an asserts[] entry. This covers past-question keys (some of them
resting partly on written reasoning, marked sol.reasoned) and the refresher values. It does not check every number
in lesson examples, quizzes, practice or transfer questions.
Usage: python3 -I tests/verify_claims.py"""
import glob, json, os, re, subprocess, sys
HERE = os.path.dirname(os.path.abspath(__file__))
data = json.loads(subprocess.run(["node", os.path.join(HERE, "dump_data.js")], capture_output=True, text=True, check=True).stdout)
passed, errs = set(), []
for f in sorted(glob.glob(os.path.join(HERE, "assertions_*.py"))):
    tid = os.path.basename(f)[len("assertions_"):-3]
    p = subprocess.run([sys.executable, f], capture_output=True, text=True)
    print(p.stdout.strip())
    if p.returncode:
        errs.append("%s fails\n%s" % (os.path.basename(f), p.stderr[-600:]))
    else:
        passed.add(tid)
ids = {(t, q["id"]) for tops in data["packs"].values() for t, pk in tops.items() for q in pk["pyqs"]}
CLAIM = re.compile(r"(?i:verified by code|\bran the code\b|\bby running\b)")
refs = reasoned = 0


def walk(o, where):
    global refs, reasoned
    if isinstance(o, dict):
        reasoned += bool(o.get("reasoned"))
        for a in o.get("asserts") or []:
            refs += 1
            t, _, q = a.partition(":")
            if t not in passed or (t, q) not in ids:
                errs.append("%s: no passing check for %s" % (where, a))
        for k, v in o.items():
            if isinstance(v, str) and CLAIM.search(v) and not o.get("asserts"):
                errs.append("%s: claims a code check without asserts[]" % where)
            walk(v, where + "." + k)
    elif isinstance(o, list):
        for i, v in enumerate(o):
            walk(v, "%s[%d]" % (where, i))


walk(data, "data")
for e in errs[:50]:
    print("ERROR " + e)
print("verify_claims: %d references, %d marked as resting partly on reasoning, %d errors" % (refs, reasoned, len(errs)))
sys.exit(1 if errs else 0)
