# MAD 1 engine tests (gates of MAD1_ENGINE_SPEC.md C-2.7)

Run the [sequential gate](../../../docs/README.md) from the repository root. The subject-local runner starts concurrent browser tests, which interfere with timing. The gate reads `appdev1_quiz_2_categorized_question_bank.md` from `$NERDHUB_BANKS` or `~/dev/nerdhub-sources/banks/`.

    sh tools/verify-nerdhub.sh mad1

| Gate | Script | What fails it |
|---|---|---|
| 1 one sanitizer | `browser_test.js` (fixture probe `fx-t4`) | any `<img>`/`<script>` from data reaching the page |
| 2 schema | `validate.js` | missing fields, unresolved ids, bad keys, draft text, step-hiders, Hinglish, odd `$`, < 3 questions per concept, stale counts |
| 3 numbers and outputs | `assertions_<id>.py` (helpers in `assertlib.py`) | any recomputed number or executed output that differs |
| question pictures | `assertions_pyqviz.py`, `stage_test.js` | a frame of `js/data/stages-pyq-*.js` whose status, view, value, matched rule or shown text differs from running the bank's code; the same layout, contrast and motion limits as lesson stages |
| teacher board | `assertions_teacher.py` | a status, value or URL on a flask-core One-Shot Board slide that Flask does not reproduce (the board text is not linked by `asserts[]`, so keep the two in step) |
| 4 claims | `verify_claims.py` | an `asserts[]` id or `[assert:T<id>-NN]` tag with no passing check; a "ran the code" claim with no reference |
| 5 wording | `wording_check.py BANK` | stem, options, parent text, marks, qno or paper differing from the bank (whitespace aside) |
| 6 depth parity | `depth_parity.py` | a ready topic below the minimums; prints the weakest topic |
| 7 browser | `browser_test.js` | console/page/KaTeX errors, 404s, raw `\|` rows or fences, any route or lesson crashing, a PYQ not scored correct with its key, altKey colouring, 360 px sideways scroll, dark mode |
| 8 offline | `browser_test.js` | any request to another host (Firebase sync hosts are blocked too and must fail silently) |
| stages | `stage_test.js` | any visualizer frame out of step with its data, clipped SVG text, contrast under 4.5:1, overflow at 360 px, bad motion (280 ms, instant on slider and reduced motion, no leftover styles), a CSS or event trace differing from Chrome. Python, Flask, Jinja2 and SQL traces: `assertions_stages.py` |
| backtest | `verify_backtest.js` | a latest-paper question unclassified, marks not adding up, a prior id missing or not strictly earlier, a question file differing from the last commit. `browser_test.js` also checks the locked and revealed PYQ Proof page |
| panic | `panic_test.js`, `assertions_panic.py` | Panic Mode files fetched at boot, a reference or trap card disagreeing with Python, SQLite or the browser's cascade, the latest paper showing while locked, a pin lost on reload, a report not kept when it cannot be sent, overflow or console errors at 1280, 1001 and 360 px |
| cheat sheet | `cheat_verify.py`, `cheatsheet_browser_test.js` | a card example whose shown result differs from running it, a tested concept without a card, a lookup row without a card; at 1280 and 360 px, light, dark and print: console errors, page overflow, a word split in a table, raw `$` or tags, small or overlapping diagram labels |
| videos | `verify_videos.py`, `video_test.js` | a clip with a bad id, window, topic or PYQ count, or a duplicate; a video file fetched at `#home`; any outside request before Play; a lost language choice; a wrong player URL; no offline message; overflow at 1280 or 360 px |
| counts | `gen_counts.js` (`--check`) | `js/counts.js` not regenerated after a pack changed |
| adaptive model | `adapt_sim.js` | BKT, forgetting, rule of 3, marks-at-risk picking or merge misbehaving |

`--fixture` runs a gate on `tests/fixture/fixture.js` (built by `tests/fixture/build_fixture.py BANK` from
`topic.part.js` + `pack.part.js`; stems and options are copied from the bank). Open it in a browser with `index.html?fixture=1`.
Live check (needs the network, so run it by hand after editing `js/data/videos.js`): `python3 tests/check_videos.py` asks
YouTube oEmbed and each watch page for the title, channel and length. YouTube rate limits quick repeats; run it again later.
Browser tests need Google Chrome (set `CHROME=/path` elsewhere); no npm packages are used.
Code in assertions runs with `python3 -I` in a temporary folder. Use Python 3.12 and the [pinned dependencies](requirements.txt) for reproducible results.
