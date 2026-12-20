#!/usr/bin/env python3
"""Offline gate for js/data/videos.js. Usage: python3 -I -B tests/verify_videos.py   (exit 1 on any failure)
Schema, topic and lesson ids, 11-character video ids, clip windows, coversPyqs counted again from the past questions,
no repeated clip, and no video file loaded by index.html. Live YouTube facts are tests/check_videos.py."""
import json, os, re, shutil, subprocess, sys
from collections import Counter

ROOT = os.path.dirname(os.path.dirname(os.path.abspath(__file__)))
# one entry per topic: the tag of every past question, and the lesson ids with titles
DUMP = r'''const A=require("./tests/load_data.js").loadData().APP,o={};
A.manifest.topics.forEach(m=>{const t=A.topics[m.id];if(!t||m.fixture)return;let q=[];Object.values(A.packs).forEach(p=>{if(p[m.id])q=q.concat(p[m.id].pyqs)});
o[m.id]={tags:q.map(x=>x.concept),lessons:t.sections.map(s=>s.id)}});console.log(JSON.stringify(o))'''
FIELDS = {"topicId": str, "lang": str, "videoId": str, "title": str, "channel": str, "startSec": int, "endSec": int,
          "totalSec": int, "tags": list, "label": str, "coversPyqs": str, "lesson": str, "about": str, "trap": str}
# the least share of each topic's past questions either language reaches today: a floor so coverage cannot slip
FLOOR = {"oop-dispatch": (15, 14), "java-core": (2, 2), "generics": (10, 21), "collections": (23, 22), "streams-lambdas": (10, 14), "exceptions": (18, 18), "cloning": (7, 7), "packages-access": (8, 8)}
errors = []


def load_videos():
    src = open(os.path.join(ROOT, "js/data/videos.js"), encoding="utf-8").read()
    m = re.search(r"^window\.NERDHUB_VIDEOS=(\[.*\]);\s*\Z", src, re.S | re.M)
    if not m:
        sys.exit("FAIL js/data/videos.js: expected `window.NERDHUB_VIDEOS=[...];` holding valid JSON")
    return json.loads(m.group(1))


def main():
    node = shutil.which("node") or "/opt/homebrew/bin/node"
    topics = json.loads(subprocess.check_output([node, "-e", DUMP], cwd=ROOT, text=True))
    videos = load_videos()
    seen, per = set(), Counter()
    for i, v in enumerate(videos):
        where = "clip %d (%s %s %s)" % (i + 1, v.get("topicId"), v.get("lang"), v.get("videoId"))
        bad = lambda msg: errors.append(where + ": " + msg)
        wrong = [k for k, t in FIELDS.items() if type(v.get(k)) is not t]
        extra = sorted(set(v) - set(FIELDS))
        if wrong or extra:
            bad("schema: wrong or missing %s, unknown %s" % (wrong, extra))
            continue
        if any(not v[k].strip() for k, t in FIELDS.items() if t is str):
            bad("empty text field")
        if v["lang"] not in ("hinglish", "english"):
            bad("lang")
        if not re.fullmatch(r"[A-Za-z0-9_-]{11}", v["videoId"]):
            bad("videoId is not 11 characters")
        if not 0 <= v["startSec"] < v["endSec"] <= v["totalSec"]:
            bad("window %s-%s of %s" % (v["startSec"], v["endSec"], v["totalSec"]))
        key = (v["topicId"], v["lang"], v["videoId"])
        if key in seen:
            bad("repeated clip")
        seen.add(key)
        per[(v["topicId"], v["lang"])] += 1
        t = topics.get(v["topicId"])
        if not t:
            bad("unknown topicId")
            continue
        if v["lesson"] not in t["lessons"]:
            bad("unknown lesson " + v["lesson"])
        tags = v["tags"]
        if not tags or len(set(tags)) != len(tags) or any(x not in t["tags"] for x in tags):
            bad("tags must be distinct and each carried by a past question of the topic: %s" % tags)
        n = sum(1 for x in t["tags"] if x in tags)
        m = re.match(r"Covers (\d+)/(\d+) PYQs: \S", v["coversPyqs"])
        if not m or (int(m.group(1)), int(m.group(2))) != (n, len(t["tags"])):
            bad("coversPyqs should start 'Covers %d/%d PYQs: '" % (n, len(t["tags"])))
        for k in ("about", "trap"):
            if len(v[k]) > 120:
                bad("%s is %d characters (at most 120)" % (k, len(v[k])))
    for tid in topics:
        if not any(per[(tid, lg)] for lg in ("hinglish", "english")):
            errors.append("topic %s has no clip" % tid)
    reach = {}
    for tid, t in topics.items():
        for i, lg in enumerate(("hinglish", "english")):
            got = {x for v in videos if v.get("topicId") == tid and v.get("lang") == lg for x in v.get("tags", [])}
            n = sum(1 for x in t["tags"] if x in got)
            reach[(tid, lg)] = "%d/%d" % (n, len(t["tags"]))
            if n < FLOOR.get(tid, (0, 0))[i]:
                errors.append("%s %s clips reach %d past questions, fewer than the %d before" % (tid, lg, n, FLOOR[tid][i]))
    if "videos.js" in open(os.path.join(ROOT, "index.html"), encoding="utf-8").read():
        errors.append("index.html loads a video file; they must load only when a topic opens")
    for e in errors:
        print("ERROR " + e)
    for tid in topics:
        print("  %-18s hinglish %d clips, %s PYQs   english %d clips, %s PYQs" % (tid, per[(tid, "hinglish")], reach[(tid, "hinglish")], per[(tid, "english")], reach[(tid, "english")]))
    print("verify_videos: %d clips, %d topics, %d errors" % (len(videos), len(topics), len(errors)))
    sys.exit(1 if errors else 0)


main()
