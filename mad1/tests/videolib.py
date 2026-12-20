"""Read js/data/videos.js (its array is strict JSON). Shared by verify_videos.py and check_videos.py."""
import json, re
from pathlib import Path

ROOT = Path(__file__).resolve().parent.parent


def load_videos():
    text = (ROOT / "js/data/videos.js").read_text(encoding="utf-8")
    m = re.search(r"^APP\.videos=(\[.*\]);\s*\Z", text, re.S | re.M)
    if not m:
        raise SystemExit("js/data/videos.js: no 'APP.videos=[...];' array at the end of the file")
    return json.loads(m.group(1))
