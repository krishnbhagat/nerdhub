#!/usr/bin/env python3
"""Offline gate for js/data/videos.js (the same file serves MLT and MLF). No network. Needs node to read the topic data.
Checks the schema, topic ids, video ids, clip windows, both texts, duplicates, topic coverage, the past-question counts
in coversPyqs against the real data, and that no page loads the video files up front. Usage: python3 tests/verify_videos.py"""
import json, os, re, shutil, subprocess, sys

ROOT = os.path.dirname(os.path.dirname(os.path.abspath(__file__)))
SUB = os.path.basename(ROOT)
KEYS = ["topicId", "lang", "videoId", "title", "channel", "startSec", "endSec", "totalSec", "concepts", "coversPyqs", "misses"]
NODE = shutil.which("node") or "/opt/homebrew/bin/node"
DUMP = {
    "mlt": 'global.window=global;const fs=require("fs");require("./js/manifest.js");for(const f of fs.readdirSync("topics"))require("./topics/"+f);'
           'const o={};for(const m of MANIFEST.topics){if(m.status!=="ready")continue;const t=TOPICS[m.id],p=t.pyqs||[];o[m.id]={total:p.length,c:{}};'
           'for(const [k,v] of Object.entries(t.concepts))o[m.id].c[k]=[v.name,p.filter(q=>q.concept===k).length]}console.log(JSON.stringify(o))',
    "mlf": 'const {loadData}=require("./tests/load_data");const {APP}=loadData();const o={};for(const m of APP.manifest.topics){if(m.status!=="ready"||m.fixture)continue;'
           'const t=APP.topics[m.id],p=APP.packs.q2[m.id].pyqs;o[m.id]={total:p.length,c:{}};for(const [k,v] of Object.entries(t.concepts))o[m.id].c[k]=[v.name,p.filter(q=>q.concept===k).length]}'
           'console.log(JSON.stringify(o))',
}


def read(path):
    with open(os.path.join(ROOT, path), encoding="utf-8") as f:
        return f.read()


def load_videos():
    m = re.search(r"window\.NHVideoData=(\[.*\]);\s*$", read("js/data/videos.js"), re.S)
    if not m:
        sys.exit("js/data/videos.js is not 'window.NHVideoData=[JSON];'")
    return json.loads(m.group(1))


def main():
    rows = load_videos()
    topics = json.loads(subprocess.check_output([NODE, "-e", DUMP[SUB]], cwd=ROOT))
    bad, checks = [], 0

    def ok(cond, msg):
        nonlocal checks
        checks += 1
        if not cond:
            bad.append(msg)

    seen, titles = set(), {}
    for i, r in enumerate(rows):
        w = "row %d (%s %s)" % (i, r.get("topicId"), r.get("videoId"))
        ok(sorted(r) == sorted(KEYS), w + ": keys " + str(sorted(r)))
        if sorted(r) != sorted(KEYS):
            continue
        ok(r["topicId"] in topics, w + ": unknown topicId")
        ok(r["lang"] in ("hinglish", "english"), w + ": lang")
        ok(isinstance(r["videoId"], str) and re.fullmatch(r"[A-Za-z0-9_-]{11}", r["videoId"]) is not None, w + ": videoId is not 11 characters")
        nums = [r["startSec"], r["endSec"], r["totalSec"]]
        ok(all(type(n) is int for n in nums) and 0 <= nums[0] < nums[1] <= nums[2], w + ": need integers 0 <= start < end <= total, got " + str(nums))
        for k in ("title", "channel", "coversPyqs", "misses"):
            ok(isinstance(r[k], str) and r[k].strip() == r[k] and r[k] != "", w + ": empty or padded " + k)
        ok(r["videoId"] not in seen, w + ": duplicate video")
        seen.add(r["videoId"])
        key = (r["topicId"], r["lang"])
        titles[key] = titles.get(key, 0) + 1
        t = topics.get(r["topicId"])
        if t:
            cs = r["concepts"]
            ok(bool(cs) and len(set(cs)) == len(cs) and all(c in t["c"] for c in cs), w + ": concepts " + str(cs))
            if all(c in t["c"] for c in cs):
                want = "%d of %d past questions are on: %s" % (sum(t["c"][c][1] for c in cs), t["total"], ", ".join("%s (%d)" % tuple(t["c"][c]) for c in cs))
                ok(r["coversPyqs"] == want, w + ": coversPyqs does not match the data, want: " + want)
    for t in topics:
        n = titles.get((t, "hinglish"), 0), titles.get((t, "english"), 0)
        ok(sum(n) >= 1, t + ": no clip at all")
        print("  %-24s hinglish %d  english %d" % (t, n[0], n[1]))
    ok("videos.js" not in read("index.html"), "index.html loads a video file up front")
    ui = read("js/videos.js")
    ok("ytimg" not in ui and "youtube.com/iframe_api" not in ui, "js/videos.js asks YouTube for thumbnails or scripts")
    ok("youtube-nocookie.com/embed/" in ui, "js/videos.js does not use youtube-nocookie.com")
    for b in bad:
        print("FAIL " + b)
    print("%s videos: %d clips, %d checks, %d failures" % (SUB, len(rows), checks, len(bad)))
    sys.exit(1 if bad else 0)


if __name__ == "__main__":
    main()
