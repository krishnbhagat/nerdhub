#!/bin/sh
# Every offline gate of this site. Run from anywhere: sh tests/run_all.sh
# tests/check_videos.py needs the network and is run by hand, so it is not here.
cd "$(dirname "$0")/.." || exit 2
export PYTHONDONTWRITEBYTECODE=1
fail=0
step() { echo "== $*"; "$@" || { fail=1; echo "FAIL  $*"; }; }
step python3 -I -B tests/verify_videos.py
step python3 -I -B tools/verify_traces.py
step python3 -I -B tests/assertions_teacher.py
step node tests/verify_backtest.js
step node tests/browser_test.js
step node tests/video_test.js
echo; [ $fail -eq 0 ] && echo "ALL GATES PASS" || echo "SOME GATES FAILED"
exit $fail
