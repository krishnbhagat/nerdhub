#!/bin/sh
# All gates of the engine spec (C-2.7). Independent gates run in parallel and every step is timed.
#   sh tests/run_all.sh [BANK.md]                  full run (engine checkpoint, pilot, release)
#   sh tests/run_all.sh --fast [BANK.md] [ROUTES]  while building: assertions, validate, verify_claims, videos, counts, wording,
#                                                  and the browser test only for routes matching ROUTES (comma-separated)
# A step slower than 180 s is reported. Exit code is non-zero if any gate fails.
cd "$(dirname "$0")/.." || exit 2
export PYTHONDONTWRITEBYTECODE=1
FAST=0; [ "$1" = "--fast" ] && { FAST=1; shift; }
BANK="${1:-${JAVA_BANK:-$HOME/dev/nerdhub-sources/banks/java_quiz_2_pyqs_topic_wise.md}}"; ROUTES="$2"
T=$(mktemp -d); fail=0
step() { name="$1"; shift; ( s=$(date +%s); "$@" >"$T/$name.log" 2>&1; rc=$?; e=$(( $(date +%s) - s )); echo "$rc $e" >"$T/$name.rc" ) & }
# 1. independent gates, in parallel
for f in tests/assertions_*.py; do step "assert_$(basename "$f" .py)" python3 -I -B "$f"; done
step validate node tests/validate.js
step validate_fixture node tests/validate.js --fixture
step counts node tests/gen_counts.js --check
step counts_fixture node tests/gen_counts.js --fixture --check
step adapt node tests/adapt_sim.js
step backtest node tests/verify_backtest.js
step videos python3 -I -B tests/verify_videos.py
if [ -f "$BANK" ]; then
  step wording python3 -I -B tests/wording_check.py "$BANK"
  step wording_fixture python3 -I -B tests/wording_check.py "$BANK" --fixture
else
  echo "FAIL  wording: bank not found at $BANK"; fail=1
fi
if [ $FAST -eq 0 ]; then
  step depth python3 -I -B tests/depth_parity.py
  step depth_fixture python3 -I -B tests/depth_parity.py --fixture
  step lint_selftest node tests/lint_selftest.js
fi
wait
# 2. verify_claims runs every assertions file itself, and the browser runs share the machine, so they come after
step verify_claims python3 -I -B tests/verify_claims.py; wait
step verify_claims_fixture python3 -I -B tests/verify_claims.py --fixture; wait
if [ $FAST -eq 1 ]; then
  step browser node tests/browser_test.js --fixture ${ROUTES:+--only "$ROUTES"}; wait
else
  step browser node tests/browser_test.js; wait
  step browser_fixture node tests/browser_test.js --fixture; wait
  step motion node tests/motion_test.js; wait
  step marks node tests/marks_test.js; wait
  step video_cards node tests/video_test.js; wait
fi
for r in "$T"/*.rc; do
  n=$(basename "$r" .rc); read -r rc secs < "$r"
  last=$(tail -n 1 "$T/$n.log")
  if [ "$rc" -ne 0 ]; then fail=1; echo "FAIL  $n (${secs}s)"; tail -n 25 "$T/$n.log" | sed 's/^/      /'; else echo "ok    $n (${secs}s)  $last"; fi
  [ "$secs" -gt 180 ] && echo "SLOW  $n took ${secs}s (over 3 minutes)"
done
rm -rf "$T"
echo; [ $fail -eq 0 ] && echo "ALL GATES PASS" || echo "SOME GATES FAILED"
exit $fail
