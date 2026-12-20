#!/usr/bin/env python3
"""Live gate (needs the network, so not part of run_all.sh): every clip must still be served by YouTube.
oEmbed must answer 200 with exactly the stored title and channel; the watch page must allow embedding and report a
length that matches totalSec (1 s of rounding) and covers endSec. Usage: python3 tests/check_videos.py"""
import json, re, sys, time, urllib.error, urllib.request
sys.path.insert(0, __file__.rsplit("/", 1)[0])
from videolib import load_videos


PAUSE, WAITS = 3, (30, 90, 180)  # YouTube answers 429 to a fast run


def get(url):
    req = urllib.request.Request(url, headers={"User-Agent": "Mozilla/5.0", "Accept-Language": "en-US,en"})
    for attempt in range(len(WAITS) + 1):
        time.sleep(PAUSE)
        try:
            with urllib.request.urlopen(req, timeout=30) as r:
                return r.status, r.read().decode("utf-8")
        except urllib.error.HTTPError as e:
            if e.code != 429 or attempt == len(WAITS):
                raise
            print("     rate limited, waiting %d s" % WAITS[attempt], flush=True)
            time.sleep(WAITS[attempt])


blocked = False  # after a lasting 429 the other watch pages are not asked: that would only prolong the block


def check(v):
    watch = "https://www.youtube.com/watch?v=" + v["videoId"]
    status, body = get("https://www.youtube.com/oembed?url=%s&format=json" % watch)
    if status != 200:
        return ["oEmbed HTTP %d" % status], status, None
    o, bad = json.loads(body), []
    if o.get("title") != v["title"]:
        bad.append("title is now %r" % o.get("title"))
    if o.get("author_name") != v["channel"]:
        bad.append("channel is now %r" % o.get("author_name"))
    global blocked
    if blocked:
        return bad + ["length not verified: the watch page is rate limited, run again later"], status, None
    try:
        page = get(watch)[1]
    except urllib.error.HTTPError as e:
        blocked = e.code == 429
        return bad + ["length not verified: watch page HTTP %d" % e.code], status, None
    m = re.search(r"var ytInitialPlayerResponse = (\{.*?\});(?:var |</script>)", page, re.S)
    if not m:
        return bad + ["no player data on the watch page, length not verified"], status, None
    player = json.loads(m.group(1))
    play = player.get("playabilityStatus", {})
    if play.get("status") != "OK" or not play.get("playableInEmbed"):
        bad.append("not playable in an embed (%s)" % play.get("status"))
    length = int(player.get("videoDetails", {}).get("lengthSeconds", 0))
    if abs(length - v["totalSec"]) > 1:
        bad.append("lengthSeconds %d, stored totalSec %d" % (length, v["totalSec"]))
    if not 0 <= v["startSec"] < v["endSec"] <= length:
        bad.append("clip %d-%d does not fit %d s" % (v["startSec"], v["endSec"], length))
    return bad, status, length


def main():
    videos, failures = load_videos(), 0
    for v in videos:
        try:
            bad, status, length = check(v)
        except Exception as e:  # an unreachable video is a failure, never a pass
            bad, status, length = [repr(e)], "-", None
        failures += bool(bad)
        print("%-4s %-11s %-8s %s oEmbed %s  clip %d-%d of %s  %s" % (
            "FAIL" if bad else "ok", v["topicId"], v["lang"], v["videoId"], status, v["startSec"], v["endSec"], length, v["channel"]))
        for b in bad:
            print("       " + b)
    print("checked %d videos live, %d failures" % (len(videos), failures))
    return 1 if failures or not videos else 0


if __name__ == "__main__":
    sys.exit(main())
