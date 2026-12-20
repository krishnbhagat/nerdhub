# Gates

Run the [sequential gate](../../../docs/README.md) from the repository root. Java assertions also need a JDK (tested with 23.0.1). Individual commands below use `nerdhub/java/` as their working directory.

```bash
sh tools/verify-nerdhub.sh java
```

`sh tests/run_all.sh --fast [BANK.md] [routes]` is the quick run while building one topic. The bank defaults to
`../../docs/java_quiz_2_pyqs_topic_wise.md` (or `$JAVA_BANK`).

| Gate (C-2.7) | Command |
|---|---|
| assertions | `python3 -I tests/assertions_<id>.py` (helpers in `javalib.py`; bank code in `bank_code_q2.py`) |
| schema, v5.6 lints, hygiene and theme | `node tests/validate.js [--fixture] [--release]` |
| Teacher mode: board shape, and every Java rule and API a slide states, run on the JDK | `python3 -I tests/assertions_teacher.py` |
| each lint fails on a bad fixture | `node tests/lint_selftest.js` |
| claims map to passing checks | `python3 -I tests/verify_claims.py [--fixture]` |
| bank wording | `python3 -I tests/wording_check.py BANK.md [--fixture]` |
| content budgets | `python3 -I tests/depth_parity.py [--fixture]` |
| generated counts and table of contents | `node tests/gen_counts.js [--fixture] [--check]` |
| adaptive model and merge | `node tests/adapt_sim.js` |
| PYQ Proof data: latest paper fully classified, earlier matches real and older, bank unchanged | `node tests/verify_backtest.js` |
| video clips (offline): schema, ids, clip windows, PYQ counts, lazy loading | `python3 -I tests/verify_videos.py` |
| video clips (**live network, run by hand, not in `run_all.sh`**): oEmbed title and channel, real length | `python3 -I tests/check_videos.py` |
| video cards in Chrome: nothing external before Play, language toggle, embed address, 1280 and 360 px | `node tests/video_test.js` |
| browser, 360 px, dark, offline | `node tests/browser_test.js [--fixture] [--only routes]` |
| stage transitions: glide, rapid presses, scrubber, reduced motion, offline | `node tests/motion_test.js` |
| 24h Panic Mode (loaded on demand, 80% ranking, latest-paper lock), pins across reload, bug reports and offline queue, verification badge contrast at 1280 and 360 px | `node tests/marks_test.js` |

## Adding a topic

1. Write `js/data/topic-<id>.js`; set its `status` to `ready` and list its packs in `js/data/manifest.js`.
2. Write the pack source as `tests/packs/q2/<id>[-pN].src.js` with `__STEM_<id>__` and `__OPTIONS_<id>__`, then
   `python3 -I tests/build_pack.py BANK.md tests/packs/q2/<id>.src.js`.
3. Write `tests/assertions_<id>.py`, run `node tests/gen_counts.js`, then the gates.

## Search pages

`node tests/build_study.js` rewrites `study/` from the data files with the shared builder `../../tools/build-study.js`,
for this site only. From the repository root, `node tools/build-study.js` updates all five subjects, shared styles and the sitemap in one pass.

## Fixture

`tests/fixture/` is a test-only topic opened with `index.html?fixture=1`: every block type, every question type, a patch
and three real past questions. Rebuild its pack with `python3 -I tests/fixture/build_fixture.py BANK.md`, then
`node tests/gen_counts.js --fixture`.

## Exemptions in the hygiene check

`js/wall.js` is the unchanged shared sign-in wall (its colours are its own; it never shows while sync is off) and
`js/counts.js` is generated from the data. Neither is scanned for colour literals or subject words.

## Player blocks (synchronized visualizer stage)

`player{title, frames[{canvas, active[], actionEdge?, metrics[3], caption, sync?, asserts?}]}`. `canvas.kind` is
`stackHeap`, `erasure`, `pipeline`, `unwind` or `svg`; the shapes are listed above each drawer in `js/blocks.js`.
`validate.js` asks the same drawers for element ids, so an `active` or `actionEdge` id that is not drawn is an error.
The browser gate walks every player on every route through its scrubber, `Next`, `<` and `Reset` (with reduced motion).

Steps glide through `js/motion.js` on the bundled `vendor/anime/` (no network). The drawers mark groups with
`data-viz-*`; the marks are listed at the top of `motion.js`. The scrubber, the first paint and reduced motion snap.
