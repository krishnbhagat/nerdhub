#!/bin/sh
# The full local gate for NerdHub, strictly ONE step at a time. Browser suites drive a real Chrome and time each other
# out when they overlap, so this takes a lock and never starts anything in the background. It also replaces the
# per-site tests/run_all.sh here, because some of those run browser tests in parallel.
#
#   sh tools/verify-nerdhub.sh --v1                npm run gate and every Engine v1 browser suite (engine changes)
#   sh tools/verify-nerdhub.sh --exam mlt-et       npm run gate, that bank's check, its smoke check and its own v1 browser suite, if it has them
#   sh tools/verify-nerdhub.sh                     everything (the pre-release check; long)
#   sh tools/verify-nerdhub.sh mlt pdsa            only these (java mad1 mlf mlt pdsa hub)
# The quick gate is npm run gate; this adds the browser and Python suites, and needs the private packs.
#   sh tools/verify-nerdhub.sh --no-browser mad1   Node, Python and wording gates only
#   sh tools/verify-nerdhub.sh --fast              everything but the two step-transition suites (about 16 minutes), named at the end as not run
#
# Python: java mlf mlt pdsa use $NERDHUB_PY (default ~/dev/.venvs/nerdhub-checks, see tools/requirements-checks.txt);
# mad1 uses its pinned mad1/tests/.venv. Question banks live in ~/dev/nerdhub-sources/banks ($NERDHUB_BANKS; $JAVA_BANK names Java's file).
# A bank that is not on this computer skips its wording check, and the last line says so.
# Not here: Firestore rules tests (cd tools/rules-test && npm test) and the live video checks (check_videos.py).
# Each step runs in its own process group with a time limit (quick 600s, step transitions 2400s, browser suite 900s, other 300s; $STEP_TIMEOUT overrides all).
# The group is killed when the step ends, times out or the run is interrupted, so no Chrome outlives it and no one else's is touched.
# Logs: $VERIFY_LOGS, else a new folder under $TMPDIR. Exit code is non-zero if any step fails or is missing.

# Node 22 or newer (AGENTS.md: Homebrew Node 26). Prefer Homebrew's node when present.
[ -d /opt/homebrew/bin ] && PATH="/opt/homebrew/bin:$PATH"
export PATH
node_major=$(node -p 'process.versions.node.split(".")[0]' 2>/dev/null || echo 0)
[ "$node_major" -ge 22 ] 2>/dev/null || { echo "Node >= 22 required (found: $(node -v 2>/dev/null || echo none)); install Homebrew node and retry"; exit 2; }

REPO=$(cd "$(dirname "$0")/.." && pwd) || exit 2
BANKS="${NERDHUB_BANKS:-$HOME/dev/nerdhub-sources/banks}"
PY="${NERDHUB_PY:-$HOME/dev/.venvs/nerdhub-checks/bin/python}"
export JAVA_BANK="${JAVA_BANK:-$BANKS/java_quiz_2_pyqs_topic_wise.md}"
export PYTHONDONTWRITEBYTECODE=1

ALL=$(node -p 'require(process.argv[1]).legacy.map(e => e.dir).join(" ")' "$REPO/tools/lib/catalog.js") || exit 2
BROWSER=1; FAST=0; V1=0; EXAM=""; SITES=""
usage() { echo "usage: verify-nerdhub.sh [--no-browser] [--fast] [--v1 | --exam <bank id> | $ALL hub ...]"; exit 2; }
while [ $# -gt 0 ]; do
  case $1 in
    --no-browser) BROWSER=0 ;;
    --fast) FAST=1 ;;
    --v1) V1=1 ;;
    --exam) [ -n "$2" ] || usage; EXAM="$2"; shift ;;
    hub) SITES="$SITES $1" ;;
    *) case " $ALL " in *" $1 "*) SITES="$SITES $1" ;; *) echo "unknown argument: $1"; usage ;; esac ;;
  esac
  shift
done
[ $V1 -eq 1 ] && [ -n "$EXAM" ] && usage
if [ $V1 -eq 1 ] || [ -n "$EXAM" ]; then
  [ -z "$SITES" ] || usage
  [ -z "$EXAM" ] || [ -f "$REPO/tools/banks/$EXAM/site.json" ] || { echo "no bank named $EXAM under tools/banks"; exit 2; }
else
  SITES="${SITES:-$ALL hub}"
fi

LOCK="${TMPDIR:-/tmp}/nerdhub-verify.lock"
if ! mkdir "$LOCK" 2>/dev/null; then
  if kill -0 "$(cat "$LOCK/pid" 2>/dev/null)" 2>/dev/null; then
    echo "Another verification run is active (pid $(cat "$LOCK/pid")). Wait for it; do not run two at once."; exit 3
  fi
  rm -rf "$LOCK"; mkdir "$LOCK" || exit 3   # left over from a killed run
fi
echo $$ >"$LOCK/pid"
STEP_PID=""; WORK=""
# TERM to the running step's wrapper, which takes its whole process group down with it
cleanup() { [ -n "$STEP_PID" ] && kill -TERM "$STEP_PID" 2>/dev/null && wait "$STEP_PID" 2>/dev/null; rm -rf "$LOCK"; case "$WORK" in */nh-workspace-*) rm -rf "$WORK" ;; esac; }
trap cleanup EXIT
trap 'exit 130' INT TERM HUP

LOGS="${VERIFY_LOGS:-$(mktemp -d "${TMPDIR:-/tmp}/nerdhub-verify-logs.XXXXXX")}"
mkdir -p "$LOGS"
fail=0; ran=0; failed=""; notrun=""
echo "Verification logs: $LOGS"

# Run it as a background job only (exec replaces that job's shell, so $! is the wrapper). No GNU timeout needed (macOS has none). The step gets a process group of its own, so headless Chrome and any server it
# started die with it. Exit 142 means the time limit was reached.
with_timeout() {
  exec perl -e '
    my $limit = shift; my $pid = fork; die "fork: $!" unless defined $pid;
    if (!$pid) { setpgrp(0, 0); exec @ARGV; exit 127 }
    setpgrp($pid, $pid);
    sub stop { kill "TERM", -$pid; for (1..20) { waitpid($pid, 1); last unless kill 0, -$pid; select(undef, undef, undef, 0.1) } kill "KILL", -$pid }
    $SIG{ALRM} = sub { stop(); exit 142 };
    $SIG{$_} = sub { stop(); exit 130 } for qw(INT TERM HUP);
    alarm $limit; waitpid($pid, 0); my $rc = $? & 127 ? 128 + ($? & 127) : $? >> 8; alarm 0;
    stop() if kill 0, -$pid;
    exit $rc' "$@"
}
step() { # name, then the command (run from the current directory)
  name="$1"; shift; ran=$((ran + 1)); start=$(date +%s)
  case "$name" in
    quick) limit=600 ;;
    mlt-motion_browser_test|pdsa-motion_browser_test) limit=2400 ;;   # every step of 233 stages, waiting for each to settle
    *browser*|*-fixture|*engine-*|*signin_visibility) limit=900 ;;
    *) limit=${SUITE_LIMIT:-300} ;;
  esac
  limit="${STEP_TIMEOUT:-$limit}"
  echo "start $name (limit ${limit}s)"
  with_timeout "$limit" "$@" </dev/null >"$LOGS/$name.log" 2>&1 &
  STEP_PID=$!
  if wait "$STEP_PID"; then rc=0; else rc=$?; fi
  STEP_PID=""
  [ $rc -eq 142 ] && echo "TIMEOUT after ${limit}s" >>"$LOGS/$name.log"
  secs=$(( $(date +%s) - start ))
  if [ $rc -eq 0 ]; then echo "ok    $name (${secs}s)"
  else fail=1; failed="$failed $name"; echo "FAIL  $name (${secs}s)"; tail -n 15 "$LOGS/$name.log" | sed 's/^/      /'; fi
}
not_run() { notrun="$notrun $1"; echo "SKIP  $1: $2"; }
missing() { fail=1; failed="$failed $1"; echo "FAIL  $1: $2"; }

step quick node "$REPO/tools/gate.mjs"

# The suites read a subject's folder as one tree, so they run in a merged copy: public files, packs and private tests together.
WORK=$(cd "$REPO" && node -e 'const p = require("./tools/lib/packs").packsDir(); if (!p) throw Error("the private packs are not here: set NERDHUB_PACKS_DIR"); console.log(require("./tools/lib/workspace").makeWorkspace(p))') || exit 2
export NERDHUB_PACKS_DIR=

v1_suite() { [ $BROWSER -eq 1 ] && step "engine-$(basename "$1" .js)" node "$1"; }
if [ $V1 -eq 1 ]; then
  for f in "$WORK"/engine/v1/tests/subjects/*_browser_test.js; do v1_suite "$f"; done
elif [ -n "$EXAM" ]; then
  step "bank-check-$EXAM" node "$REPO/tools/banks/cli.js" check "$EXAM" --quiet
  # the suite is named after the entry's folder: mlt/endterm -> mlt_endterm_browser_test.js
  suite=$(node -p 'require(process.argv[1]).out.split("/").slice(0,2).join("_")' "$REPO/tools/banks/$EXAM/site.json")
  f="$WORK/engine/v1/tests/subjects/${suite}_browser_test.js"
  smoke="$REPO/tests/${EXAM}_smoke_browser_check.js"   # a short one, on the build the gate has just left in dist/
  [ $BROWSER -eq 1 ] && [ -f "$smoke" ] && step "$(basename "$smoke" .js)" node "$smoke"
  if [ -f "$f" ]; then v1_suite "$f"
  elif [ ! -f "$smoke" ]; then echo "NOTE  $EXAM has no browser suite of its own: check its page by hand, or run --v1 for the engine"; fi
fi

for site in $SITES; do
  if [ "$site" = hub ]; then cd "$WORK" || exit 2; else cd "$WORK/$site" || exit 2; fi
  echo "== $site"

  if [ "$site" != hub ]; then
    py="$PY"; [ "$site" = mad1 ] && py="$REPO/mad1/tests/.venv/bin/python"
    if [ ! -x "$py" ]; then
      missing "$site-python" "no interpreter at $py"
    else
      for f in tests/assertions_*.py tests/verify_*.py tests/*_verify.py tests/depth_parity.py tools/verify_traces.py; do
        [ -f "$f" ] && step "$site-$(basename "$f" .py)" "$py" -B "$f"
      done
      bank=""
      case $site in
        java) bank="$JAVA_BANK" ;;
        mad1) bank="$BANKS/appdev1_quiz_2_categorized_question_bank.md" ;;
        mlf)  bank="$BANKS/practice_mlf_questions_topicwise_subtopicwise_typewise(1).md" ;;
      esac
      if [ -n "$bank" ]; then
        if [ -f "$bank" ]; then step "$site-wording" "$py" -I -B tests/wording_check.py "$bank"
        else not_run "$site-wording" "the question bank is not on this computer: $bank"; fi
      fi
    fi
    [ -f tests/cheat_verify.js ] && step "$site-cheat_verify_js" node tests/cheat_verify.js
    if [ "$site" = java ] && [ ! -f "$JAVA_BANK" ]; then not_run java-lint_selftest "it needs the same bank"
    elif [ -f tests/lint_selftest.js ]; then step "$site-lint_selftest" node tests/lint_selftest.js; fi
  fi

  if [ $BROWSER -eq 1 ]; then
    # first question, fixed bars, dark mode and page weight on the build the gate has just left in dist/
    [ "$site" = hub ] && step hub-design_browser_check node "$REPO/tests/design_browser_check.js"
    # the exams' short checks on the same build
    [ "$site" = hub ] && for f in "$REPO"/tests/*_smoke_browser_check.js; do step "hub-$(basename "$f" .js)" node "$f"; done
    for f in $(grep -l 'remote-debugging-port' tests/*.js); do
      n=$(basename "$f" .js)
      case $n in type_html|video_discovery|chrome) continue ;; esac   # helpers, not gates
      [ $FAST -eq 1 ] && [ "$n" = motion_browser_test ] && [ "$site" != mlf ] && { not_run "$site-$n" "--fast"; continue; }
      SUITE_LIMIT=900   # it drives Chrome, whether or not its name says so
      step "$site-$n" node "$f"
      SUITE_LIMIT=""
      case "$site-$n" in java-browser_test|mad1-browser_test) step "$site-$n-fixture" node "$f" --fixture ;; esac
    done
    # engine v1 surfaces over this subject's real data: engine/v1/tests/subjects/<site>_*_browser_test.js (read only; no site file changes)
    for f in "$WORK"/engine/v1/tests/subjects/"$site"_*_browser_test.js; do
      [ -f "$f" ] && step "$site-engine-$(basename "$f" .js)" node "$f"
    done
    # PDSA's step transitions are tested from the MLT folder, which covers both sites
    case " $SITES " in *" mlt "*) ;; *) if [ $site = pdsa ]; then
      if [ $FAST -eq 1 ]; then not_run pdsa-motion_browser_test "--fast"; else step pdsa-motion_browser_test node ../mlt/tests/motion_browser_test.js pdsa; fi
    fi ;; esac
    # the Sign in to sync button: a subject's run checks its own site; hub's run (above) checks all five
    case " $SITES " in *" hub "*) ;; *) step "$site-signin_visibility" node ../tests/signin_visibility_browser_test.js "$site" ;; esac
  fi
done

echo
if [ $fail -eq 0 ]; then echo "VERIFY PASS ($ran steps; logs in $LOGS)"
else echo "VERIFY FAILED:$failed  (logs in $LOGS)"; fi
[ -n "$notrun" ] && echo "NOT RUN:$notrun"
[ $BROWSER -eq 0 ] && echo "Browser gates were SKIPPED (--no-browser)."
exit $fail
