# Tests

`npm run gate` is the one command to know: about a minute, no browser. What it leaves out is in `tools/verify-nerdhub.sh`.

| Where | What | Run by |
|---|---|---|
| `tests/*.test.js`, `shared/ai/tests`, `oppe/tests` | shared scripts, design tokens, the coding page's bank and progress | gate |
| `tools/tests`, `tools/banks/tests` | builds, service worker, catalog, bank pipeline | gate |
| `engine/v1/tests` | the engine: core modules, every surface over a made-up course full of hostile strings, no subject names, token contrast | gate |
| `engine/v1/tests/subjects` | the engine over real subjects, the only place under `engine/v1` that may name one | gate (`.test.js`), verify (`_browser_test.js`) |
| `private-tests/` in the packs repository | everything that quotes private content: recomputed answers above all | gate |
| `java/tests`, `mad1/tests`, `mlf/tests`, `mlt/tests`, `pdsa/tests` | the five older Quiz 2 sites: data, counts and adaptive model (gate); Python and Chrome suites (verify) | both |

```sh
sh tools/verify-nerdhub.sh                    # what the change since origin/main needs, in both repositories
sh tools/verify-nerdhub.sh --base feat/parent # the same against the parent branch, in a stack
sh tools/verify-nerdhub.sh --scope=mlt-et,hub # these, changed or not: a subject, an exam, hub, engine or study
sh tools/verify-nerdhub.sh --full             # the gate and every suite: before a release
node tests/mlf-et_smoke_browser_check.js # the MLF End term on the build the last gate left in dist/: lessons, pencil, disputed keys, maths; under a minute
```

`tools/lib/verify-plan.js` says which path needs which suite; `--list` prints the choice without running it.

Browser suites drive a real Google Chrome (`CHROME=/path` elsewhere) with a profile of their own and no npm packages. The script runs two or three at once, by the
memory there is (`$VERIFY_LANES`), those that time an animation alone, and holds a lock against a second run. Python suites use `~/dev/.venvs/nerdhub-checks` (`$NERDHUB_PY`, packages in
`tools/requirements-checks.txt`); MAD 1 has its own `.venv` with `mad1/tests/requirements.txt`, on Python 3.12. A checkout without it
lists those suites as `NOT RUN`, with the command that makes it.

## The older subjects

The suites need the packs, so they run in a merged copy that the scripts make. By hand, make one first; the command prints its path:

```sh
node -e 'console.log(require("./tools/lib/workspace").makeWorkspace(require("./tools/lib/packs").packsDir()))'
```

| Script in `<subject>/tests` | Fails on |
|---|---|
| `validate.js` | missing fields, unresolved ids, bad keys, draft text, odd `$`, stale counts, a player step that names an element that is not drawn |
| `assertions_*.py`, `verify_claims.py`, `viz_verify.py`, `cheat_verify.*` | a number, an output or a stated rule that running it does not give |
| `wording_check.py BANK` | a stem, option, mark or paper that differs from the question bank in `~/dev/nerdhub-sources/banks` (whitespace aside) |
| `depth_parity.py`, `gen_counts.js --check` | a thin topic; counts not regenerated after a pack changed |
| `verify_backtest.js` | a newest-paper question unclassified, marks that do not add up, an earlier match that is missing or not earlier |
| `verify_videos.py` (offline), `check_videos.py` (live network, by hand after a change to `videos.js`) | a clip with a bad id, window or topic; a wrong title, channel or length |
| the browser suites | console errors, raw TeX, a question not marked right with its key, sideways scroll at 360 px, any request to another host before Play, a pin or report lost on reload |

- Java's wording and lint checks need `java_quiz_2_pyqs_topic_wise.md`, which is not on every computer. `$JAVA_BANK` names it; without it they are listed as not run.
- `java/tests/fixture` and `mad1/tests/fixture` hold a test-only topic (`index.html?fixture=1`), rebuilt with `build_fixture.py BANK`.
- MLF's `js/data/viz.js` is written by `mlf/tests/viz_frames.py`. Do not edit it.
- To trial the engine on another subject: `<subject>/index.html` and `tokens.css` in `engine/v1/tests/subjects`, and `<subject>_surfaces_browser_test.js`
  beside them; the verify script finds it by name. `java/index.html?state=new|mid-term|exam-eve|many-mistakes|offline` there loads a canned student.

## The coding page (`oppe/`)

`oppe/bank.json` holds three original problems (`source: "original:nerdhub-oss"`) in one starter set. The public cases are shown; the rest are kept out of
the editor but not secret: everything runs in the student's browser. They cannot prove a program right on every input, or judge its speed.

The browser check needs Playwright, so it is run by hand, from the repository root with a server beside it:

```sh
python3 -m http.server 8123 --bind 127.0.0.1
```

```sh
deps=$(mktemp -d) && npm install --prefix "$deps" playwright-core@1.66.0 && NODE_PATH="$deps/node_modules" node oppe/tests/workspace.cjs
```

- The worker runs in a sandboxed iframe with its own origin and no network; each run is a fresh worker with new globals for each case. It is for practice: never trust its result for a grade.
- When another tab has changed the progress, saving stops in the older tab. Copy the code, then reload. Never clear storage to settle it.
- Pyodide 0.27.7 and the CodeMirror versions are in `oppe/vendor/notices.txt`. The editor is `oppe/tests/editor-entry.js` bundled with esbuild 0.28.2 (`--bundle --minify --format=esm --outfile=editor.js`).
