#!/usr/bin/env python3
"""LIVE network check of js/data/videos.js (kept apart from the offline gate; the same file serves MLT and MLF).
For every videoId: YouTube oEmbed must answer 200 with exactly the stored title and channel, and the real length
(lengthSeconds on the watch page, or yt-dlp if it is installed) must equal totalSec, hold the clip window, and the
video must allow embedding. A video that cannot be checked counts as a failure. Usage: python3 tests/check_videos.py [--delay 3]"""
import json, re, shutil, subprocess, sys, time, urllib.error, urllib.parse, urllib.request

from verify_videos import SUB, load_videos

DELAY = float(sys.argv[sys.argv.index("--delay") + 1]) if "--delay" in sys.argv else 3.0
HEAD = {"User-Agent": "Mozilla/5.0 (video-link-check)", "Accept-Language": "en-US,en;q=0.9"}


def get(url):
    """(status, body); waits and tries again when YouTube says it is busy."""
    for attempt in range(4):
        try:
            with urllib.request.urlopen(urllib.request.Request(url, headers=HEAD), timeout=30) as r:
                return r.status, r.read().decode("utf-8", "replace")
        except urllib.error.HTTPError as e:
            if e.code not in (429, 500, 502, 503) or attempt == 3:
                return e.code, ""
        except OSError as e:
            if attempt == 3:
                return str(e), ""
        time.sleep(20 * (attempt + 1))


def length_of(vid):
    """(seconds, embeddable or None, source)"""
    status, html = get("https://www.youtube.com/watch?v=%s&hl=en" % vid)
    m = re.search(r"ytInitialPlayerResponse\s*=\s*", html)
    if status == 200 and m:
        p = json.JSONDecoder().raw_decode(html[m.end():])[0]
        n = int(p.get("videoDetails", {}).get("lengthSeconds", 0))
        if n:
            return n, p.get("playabilityStatus", {}).get("playableInEmbed"), "watch page"
    if shutil.which("yt-dlp"):
        out = subprocess.run(["yt-dlp", "-J", "--skip-download", "https://www.youtube.com/watch?v=" + vid], capture_output=True, text=True, timeout=120)
        if out.returncode == 0:
            d = json.loads(out.stdout)
            return int(d["duration"]), d.get("playable_in_embed"), "yt-dlp"
    return None, None, "watch page answered %s with no length" % status


def main():
    rows, failed = load_videos(), 0
    for r in rows:
        v, errs = r["videoId"], []
        status, body = get("https://www.youtube.com/oembed?" + urllib.parse.urlencode({"url": "https://www.youtube.com/watch?v=" + v, "format": "json"}))
        if status != 200:
            errs.append("oEmbed %s" % status)
        else:
            o = json.loads(body)
            if o["title"] != r["title"]:
                errs.append("title is now %r" % o["title"])
            if o["author_name"].strip() != r["channel"]:  # some channel names end in a space
                errs.append("channel is now %r" % o["author_name"])
        n, embed, source = length_of(v)
        if n is None:
            errs.append("length not verified: " + source)
        else:
            if r["endSec"] > n:
                errs.append("endSec %d is past the end %d" % (r["endSec"], n))
            if r["totalSec"] != n:
                errs.append("totalSec %d but the video is %d" % (r["totalSec"], n))
            if embed is not True:
                errs.append("embedding is not allowed or unknown")
        failed += bool(errs)
        print("%s %s %-8s oEmbed %s, length %s (%s) clip %d-%d  %s" % ("FAIL" if errs else "ok  ", v, r["lang"], status, n, source if n else "-", r["startSec"], r["endSec"], "; ".join(errs)), flush=True)
        time.sleep(DELAY)
    print("%s live check: %d videos, %d failures" % (SUB, len(rows), failed))
    sys.exit(1 if failed else 0)


if __name__ == "__main__":
    main()
