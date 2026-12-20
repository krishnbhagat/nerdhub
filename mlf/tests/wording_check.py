#!/usr/bin/env python3
"""Every past-question stem, option and shared text must appear in the bank file (only whitespace may differ),
and its marks, question number and paper must match its header.
Usage: python3 -I tests/wording_check.py [BANK.md]
Without BANK.md: $MLF_BANK, else the copy in ~/dev/nerdhub-sources/banks/."""
import json, os, re, subprocess, sys
HERE = os.path.dirname(os.path.abspath(__file__))
DEFAULT_BANK = "~/dev/nerdhub-sources/banks/practice_mlf_questions_topicwise_subtopicwise_typewise(1).md"
BANK = (sys.argv[1] if len(sys.argv) > 1 else None) or os.environ.get("MLF_BANK") or os.path.expanduser(DEFAULT_BANK)
raw = open(BANK, encoding="utf-8").read()
squash = lambda s: re.sub(r"\s+", "", s or "")
HDR = re.compile(r'^\*\*\\\[Source: ([^\]]+?)\\\] Question (\d+) \(ID: (\d+)\) \\\[Total Mark: ([\d.]+) \| Type: ([A-Z]+)\\\]:\*\*\s*$', re.M)
heads = list(HDR.finditer(raw))
bank = {}
for i, m in enumerate(heads):
    end = heads[i + 1].start() if i + 1 < len(heads) else len(raw)
    bank[m.group(3)] = {"paper": m.group(1), "qno": int(m.group(2)), "marks": float(m.group(4)), "body": squash(raw[m.end():end])}
data = json.loads(subprocess.run(["node", os.path.join(HERE, "dump_data.js")], capture_output=True, text=True, check=True).stdout)
errs, n, allbank = [], 0, squash(raw)
for tops in data["packs"].values():
    for pk in tops.values():
        for q in pk["pyqs"]:
            n += 1
            r = bank.get(q["id"])
            if not r:
                errs.append("%s: id not in the bank" % q["id"]); continue
            if squash(q["stem"]) not in r["body"]:
                errs.append("%s: stem differs from the bank" % q["id"])
            for o in q.get("options") or []:
                t = o if isinstance(o, str) else o.get("text")
                if squash(t) not in r["body"]:
                    errs.append("%s: option differs from the bank: %r" % (q["id"], t[:60]))
            if float(q["marks"]) != r["marks"] or int(q["qno"]) != r["qno"] or squash(q["paper"]) != squash(r["paper"]):
                errs.append("%s: marks, number or paper differ (%r %r %r)" % (q["id"], q["marks"], q["qno"], q["paper"]))
            if q.get("parent"):
                for part in q["parent"].get("text", "").split("**Also needed (from an earlier part of the same case):**"):
                    if squash(part) not in allbank:
                        errs.append("%s: shared text differs from the bank" % q["id"])
for e in errs:
    print("ERROR " + e)
print("wording_check: %d past questions compared with the bank, %d differences" % (n, len(errs)))
sys.exit(1 if errs else 0)
