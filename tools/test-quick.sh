#!/bin/sh
# The quick checks: Node plus Python 3 for hub generation, no browser. CI runs this same file.
#   npm ci --prefix tools/lint     (once: installs the pinned linter, the only npm package needed)
#   sh tools/test-quick.sh
# Browser, motion, video, Java-compile and Python gates are NOT here; see tools/verify-nerdhub.sh.
# Node 22 or newer (AGENTS.md: Homebrew Node 26). Prefer Homebrew's node when present.
[ -d /opt/homebrew/bin ] && PATH="/opt/homebrew/bin:$PATH"
export PATH
node_major=$(node -p 'process.versions.node.split(".")[0]' 2>/dev/null || echo 0)
[ "$node_major" -ge 22 ] 2>/dev/null || { echo "Node >= 22 required (found: $(node -v 2>/dev/null || echo none)); install Homebrew node and retry"; exit 2; }
cd "$(dirname "$0")/../nerdhub" || exit 2
fail=0
step() { dir="$1"; shift; echo "== $dir: node $*"; (cd "$dir" && node "$@") || { fail=1; echo "FAIL  $dir: node $*"; }; }

step java tests/validate.js
step java tests/validate.js --fixture
step java tests/gen_counts.js --check
step java tests/gen_counts.js --fixture --check
step java tests/adapt_sim.js
step java tests/verify_backtest.js
step mad1 tests/validate.js
step mad1 tests/validate.js --fixture
step mad1 tests/gen_counts.js --check
step mad1 tests/adapt_sim.js
step mad1 tests/verify_backtest.js
step mlf tests/validate.js
step mlf tests/gen_counts.js --check
step mlf tests/verify_backtest.js
step mlt tests/verify_backtest.js
step mlt tests/nat_keys_test.js
step mlt tests/picture_options_test.js
step mlt tests/tex_scan_test.js
step pdsa tests/verify_backtest.js
step . tests/sync_core_test.js
step oppe --test tests/progress.test.mjs

# Bank pipeline (tools/banks): unit tests plus a check of the committed outputs. Needs no private files; the test that
# re-parses the real banks skips itself unless $NERDHUB_BANKS (default ~/dev/nerdhub-sources/banks) holds them.
echo "== tools/banks: node --test"; (cd .. && node --test "tools/banks/tests/*.test.js") || { fail=1; echo "FAIL  tools/banks: node --test"; }

# Engine v1 (nerdhub/engine/v1): the pure core modules, the "no subject names" rule, and the shared gates that run against a named
# subject (tests/subjects: the Q11 sync gate loads the real legacy MLT files read-only, in a stubbed browser). Needs no private files.
echo "== engine/v1: node --test"; (cd .. && node --test "nerdhub/engine/v1/tests/*.test.js" "nerdhub/engine/v1/tests/subjects/*.test.js") || { fail=1; echo "FAIL  engine/v1: node --test"; }

# The shared AI layer (shared/ai, used by pages inside and outside nerdhub): key storage, provider requests, and the host
# list against the privacy page and spec 2.9. No network: fetch is a stand-in.
echo "== shared/ai: node --test"; (cd .. && node --test "shared/ai/tests/*.test.js") || { fail=1; echo "FAIL  shared/ai: node --test"; }

# The deploy gate (tools/lib/check-public.js, run by tools/build-public.js): broken links, PRECACHE, sitemap and _headers drift in public/.
# Builds the real site into a scratch folder, so it needs git and takes a second or two.
echo "== tools: node --test"; (cd .. && node --test "tools/tests/*.test.js") || { fail=1; echo "FAIL  tools: node --test"; }

# Lint new code only: shared/, nerdhub/engine/ (once it exists), shared and test scripts, and tools/. Subject folders are never
# passed in; older files with warnings are listed by name in .oxlintrc.json (delete a line once its file is clean).
lint() {
  cd .. || return 2
  ox=tools/lint/node_modules/.bin/oxlint
  [ -x "$ox" ] || { echo "oxlint is not installed: npm ci --prefix tools/lint"; return 1; }
  set -- shared nerdhub/shared nerdhub/tests tools
  [ -d nerdhub/engine ] && set -- nerdhub/engine "$@"
  "$ox" --deny-warnings "$@"
}
echo "== lint: oxlint --deny-warnings"; (lint) || { fail=1; echo "FAIL  lint"; }

echo; [ $fail -eq 0 ] && echo "QUICK CHECKS PASS" || echo "QUICK CHECKS FAILED"
exit $fail
