#!/usr/bin/env python3
"""Offline gate for the video clips: schema, topic, sub-topic, concept and lesson ids, id format, clip windows, PYQ counts,
duplicates, short card notes, and at least 85% of each topic's past questions reached in each language (named gaps aside).
Whether YouTube still serves each video is a network question: python3 tests/check_videos.py (not part of run_all.sh)."""
import json, re, subprocess, sys
sys.path.insert(0, __file__.rsplit("/", 1)[0])
from videolib import ROOT, load_videos

KEYS = {"topicId", "lang", "videoId", "title", "channel", "startSec", "endSec", "totalSec", "tags", "label", "coversPyqs",
        "lesson", "about", "trap"}
LANGS = ("hinglish", "english")
LEAST = 0.85  # share of a topic's past questions that each language's clips must reach
# lower floors where no clip with checkable captions was found for the concept named
GAPS = {("flask-core", "hinglish"): (0.82, "abort() and trailing slashes"),
        ("rest-api", "hinglish"): (0.82, "reqparse and marshal_with")}
# the clips of the first release are longer than 18 minutes in places and stay as they were
LONG = {"DcjNkHtDj8A", "vgSKOMsjLbc", "qgZiUvV41TI", "9CQp7aoc1IU", "Jzv3G5iDLvw", "QnDWIZuWYW0"}


def main():
    videos = load_videos()
    data = json.loads(subprocess.check_output(["node", str(ROOT / "tests/dump_data.js")]))
    topics = {t["id"]: t for t in data["manifest"]["topics"] if not t.get("fixture")}
    pyqs = [(topic, q) for topic, pack in data["packs"]["q2"].items() for q in pack["pyqs"]]
    bad, ids, reach = [], set(), {}
    for i, v in enumerate(videos):
        w = "videos[%d] %s" % (i, v.get("videoId"))
        if set(v) != KEYS:
            bad.append("%s: fields differ: %s" % (w, sorted(set(v) ^ KEYS)))
            continue
        if v["topicId"] not in topics:
            bad.append(w + ": unknown topicId " + str(v["topicId"]))
            continue
        if v["lang"] not in LANGS:
            bad.append(w + ": lang must be hinglish or english")
        if not re.fullmatch(r"[A-Za-z0-9_-]{11}", str(v["videoId"])):
            bad.append(w + ": videoId is not 11 characters")
        s, e, n = v["startSec"], v["endSec"], v["totalSec"]
        if not (all(type(x) is int for x in (s, e, n)) and 0 <= s < e <= n):
            bad.append(w + ": need integers 0 <= startSec < endSec <= totalSec, got %r %r %r" % (s, e, n))
        for k in ("title", "channel", "label", "about", "trap"):
            if not str(v[k]).strip():
                bad.append(w + ": empty " + k)
        for k in ("about", "trap"):
            if len(v[k]) > 120:
                bad.append("%s: %s is %d characters (at most 120)" % (w, k, len(v[k])))
        if e - s > 1080 and v["videoId"] not in LONG:
            bad.append(w + ": clip window is longer than 18 minutes")
        if v["lesson"] not in {x["id"] for x in data["topics"][v["topicId"]]["sections"]}:
            bad.append(w + ": unknown lesson " + str(v["lesson"]))
        c = v["coversPyqs"]
        known = {x["id"]: x["name"] for x in topics[v["topicId"]]["subs"]}
        if not (isinstance(c, dict) and c.get("subs") and all(x in known for x in c["subs"])):
            bad.append(w + ": coversPyqs.subs must name sub-topics of " + v["topicId"])
        else:
            hit = [q for t, q in pyqs if t == v["topicId"] and q["sub"] in c["subs"] and q["concept"] in v["tags"]]
            real = len(hit)
            if set(v["tags"]) - {q["concept"] for q in hit} or set(c["subs"]) - {q["sub"] for q in hit}:
                bad.append(w + ": a tag or sub-topic matches no past question")
            reach.setdefault((v["topicId"], v["lang"]), set()).update(q["uid"] for q in hit)
            if c.get("count") != real or real < 1:
                bad.append(w + ": coversPyqs.count is %r, the Quiz 2 packs hold %d" % (c.get("count"), real))
            if c.get("label") != ", ".join(known[x] for x in c["subs"]):
                bad.append(w + ": coversPyqs.label differs from the manifest's sub-topic names")
        if v["videoId"] in ids:
            bad.append(w + ": videoId used twice")
        ids.add(v["videoId"])
    for t in topics:
        total, shown = sum(1 for x, q in pyqs if x == t), []
        for lang in LANGS:
            n, floor = len(reach.get((t, lang), ())), GAPS.get((t, lang), (LEAST, ""))[0]
            clips = sum(1 for v in videos if v.get("topicId") == t and v.get("lang") == lang)
            shown.append("%s %d clips, %d/%d PYQs" % (lang, clips, n, total))
            if n < floor * total:
                bad.append("%s %s clips reach %d of %d past questions (under %d%%)" % (t, lang, n, total, round(floor * 100)))
        print("  %-12s %s" % (t, "   ".join(shown)))
    for b in bad:
        print("FAIL " + b)
    print("videos: %d clips over %d topics, %d failures" % (len(videos), len(topics), len(bad)))
    return 1 if bad else 0


if __name__ == "__main__":
    sys.exit(main())
