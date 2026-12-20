#!/usr/bin/env python3
"""LIVE network check of js/data/videos.js. Run by hand, never inside the offline gates:
    python3 -I -B tests/check_videos.py
For every videoId: YouTube oEmbed answers 200 (it refuses private, removed and non-embeddable videos), title and
channel match exactly, and the clip ends inside the length YouTube reports (watch page; if the watch page is refused,
for example with HTTP 429, YouTube's player endpoint, and the output says which). Anything unverified fails."""
import json, os, re, sys, time, urllib.error, urllib.parse, urllib.request

ROOT = os.path.dirname(os.path.dirname(os.path.abspath(__file__)))
UA = {"User-Agent": "Mozilla/5.0 (Macintosh; Intel Mac OS X 10_15_7) AppleWebKit/537.36 (KHTML, like Gecko) Chrome/126 Safari/537.36",
      "Accept-Language": "en-US,en;q=0.9", "Cookie": "SOCS=CAI"}
APP_UA = "com.google.android.youtube/20.10.38 (Linux; U; Android 11) gzip"


def get(url, data=None, headers=None, tries=3):
    for n in range(tries):
        try:
            req = urllib.request.Request(url, data=data, headers=dict(UA, **(headers or {})))
            with urllib.request.urlopen(req, timeout=30) as r:
                return r.status, r.read().decode("utf-8", "replace")
        except urllib.error.HTTPError as e:
            if e.code < 500 or n == tries - 1:
                return e.code, ""
        except (urllib.error.URLError, TimeoutError, OSError):
            if n == tries - 1:
                return 0, ""
        time.sleep(2 * (n + 1))


watch_refused = False


def length(vid):
    global watch_refused
    if not watch_refused:
        status, html = get("https://www.youtube.com/watch?v=" + vid)
        m = re.search(r'"videoDetails":\{"videoId":"%s".*?"lengthSeconds":"(\d+)"' % re.escape(vid), html)
        if m:
            return int(m.group(1)), "watch page"
        watch_refused = status == 429
    body = json.dumps({"context": {"client": {"clientName": "ANDROID", "clientVersion": "20.10.38", "androidSdkVersion": 30}}, "videoId": vid}).encode()
    status, text = get("https://www.youtube.com/youtubei/v1/player", body, {"Content-Type": "application/json", "User-Agent": APP_UA})
    d = json.loads(text) if status == 200 else {}
    det = d.get("videoDetails", {})
    if det.get("videoId") == vid and d.get("playabilityStatus", {}).get("status") == "OK":
        return int(det.get("lengthSeconds", 0)), "player endpoint"
    return 0, "unavailable (HTTP %s)" % status


def main():
    src = open(os.path.join(ROOT, "js/data/videos.js"), encoding="utf-8").read()
    videos = json.loads(re.search(r"^window\.NERDHUB_VIDEOS=(\[.*\]);\s*\Z", src, re.S | re.M).group(1))
    broken, sources = 0, {}
    for v in videos:
        vid, problems = v["videoId"], []
        q = urllib.parse.urlencode({"url": "https://www.youtube.com/watch?v=" + vid, "format": "json"})
        status, text = get("https://www.youtube.com/oembed?" + q)
        if status != 200:
            problems.append("oEmbed HTTP %s" % status)
        else:
            o = json.loads(text)
            if o.get("title") != v["title"]:
                problems.append("title is %r" % o.get("title"))
            if o.get("author_name") != v["channel"]:
                problems.append("channel is %r" % o.get("author_name"))
        secs, how = length(vid)
        sources[how] = sources.get(how, 0) + 1
        if not secs:
            problems.append("length " + how)
        else:
            if v["endSec"] > secs:
                problems.append("endSec %d is past the %d s video" % (v["endSec"], secs))
            if abs(v["totalSec"] - secs) > 1:
                problems.append("totalSec %d, YouTube says %d" % (v["totalSec"], secs))
        broken += bool(problems)
        print("%s %s %-17s %-8s oEmbed %s  %5d-%-5d of %-5s %s%s" % ("FAIL" if problems else "ok  ", vid, v["topicId"], v["lang"], status,
              v["startSec"], v["endSec"], secs or "?", v["channel"], "  <- " + "; ".join(problems) if problems else ""), flush=True)
        time.sleep(0.5)
    print("check_videos: %d clips, %d broken or unverified; length source: %s" % (len(videos), broken,
          ", ".join("%s %d" % i for i in sources.items())))
    sys.exit(1 if broken else 0)


main()
