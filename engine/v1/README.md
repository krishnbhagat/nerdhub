# Engine v1

The study engine behind every exam page made by the bank pipeline. The older Quiz 2 sites (`legacy` in `catalog.json`) have engines of their own and share
the look, the topic map and `shared/`.

This page is the contract as it is now. History is in `git log`; how things look is in `DESIGN.md`; the format of lessons and solutions is in
`tools/banks/README.md`; how to test is in `tests/README.md`. `VERSION` in `boot.js` is raised on every engine change.

## Starting a page

`tools/lib/exam-pages.js` writes these pages; an exam marked `ownPage` in `catalog.json` has one written by hand.

```html
<div id="nh-root"></div>
<script src="engine/v1/core/data.js"></script>
<script>window.APP = NHEngine.data.shared</script>   <!-- plain data files register into this -->
<script src="js/data/manifest.js"></script>          <!-- then counts, toc -->
<script src="engine/v1/boot.js"></script>
<script>NHEngine.start({manifest: APP.manifest})</script>
```

The options of `start` are listed at the top of `boot.js`. It builds the store, the bank, the router and the plug-ins, draws the shell and opens the
page for the hash. A surface's files load when its route opens; a data file is tried three more times, a failure is never cached, and the page then
offers "Try again". Nothing in here may throw at a student.

A data file calls `APP.registerTopic(id, topic)`, `patchTopic`, `registerPack(exam, topicId, pack)`, `registerGlossary` or `registerRefreshers`, or sets
`APP.manifest`, `APP.counts`, `APP.backtest`, `APP.cheat`, `APP.upsolve`.

## Rules that hold everywhere

1. **No subject names** under `engine/v1` outside `engine/v1/tests/subjects` (a test looks). What differs between subjects comes from the manifest and the data.
2. **Every string is untrusted.** It reaches the page through `core/render.js` and nothing else. Surfaces return HTML strings.
3. **No colour and no shadow here.** `theme/surfaces.css` reads `--nh-*` tokens from `assets/css/tokens.css`; `core/theme.js` lists the ones it needs and measures contrast.
4. **A verdict is never only a colour:** it has a mark and words.
5. **The core is pure.** No DOM, clock, network or random numbers inside the logic: they are passed in.
6. **What is synced (ADR 0002).** Only answers (`topics[t].q["<exam>:<id>"]`) and the other fields `core/merge.js` knows. Mistakes, readiness and momentum are worked out from answers and never stored; `mistakes[]` and `events[]` are never written. Everything in `prefs` stays on the device.
7. **Ids are for ever.** Topic, section and question ids are in students' saved progress.
8. **Offline and private.** No request leaves the site until a student asks for one (Play on a clip, Sign in, the AI drawer).

## Pages

| Route | File | What it is |
|---|---|---|
| `#home`, `#exam/<exam>`, `#today` | `home.js`, `today.js` | cover, one next step, topic map and cards; the day's plan from the exam date |
| `#topic/<id>` and `/lesson/<section>`, `/teacher`, `/pyqs`, `/test`, `/revise` | `topic.js` | a topic's tabs. `/sub/<sub>`, `#pyq/<id>` and `#class/<token>` are answered here too |
| `#upsolve`, `#upsolve/<topic>` | `upsolve.js` | original harder problems, when `manifest.upsolve` is set |
| `#practice`, `#mock`, `#mistakes`, `#sprint`, `#tonight`, `#paper/<paper>` | `practice.js`, `mock.js`, `mistakes.js`, `run.js` | past questions chosen, timed, repeated |
| `#panic`, `#cheat`, `#proof`, `#pinned`, `#glossary` | same names | last days: 24h Panic, cheat sheet, PYQ Proof, pins, terms |
| `#search`, `#settings`, `#share/<token>`, `#pack` | same names | search (`/` or ⌘K opens it over any page), settings and backup, shared lists, a question pack kept as a file |
| `#plan`, `#things`, `#traps`, `#coverage`, `#examday`, and any unknown hash | `stub.js` | says what is not there and links to what is |

Files that start with `_` are parts: `_qcard` the question card, `_lesson` and `_blocks` lessons, `_teacher` the board, `_interactive` figures that move,
`_motion` the glide between two frames, `_videos` clips, `_recall` quick recall, `_overview`, `_charts`, `_nudge`, `_palette`, `_classroom`, `_ui`.
A surface is `{routes, need(ctx), render(ctx) -> {title, html, mount(root)}}`.

Without packs (`npm run build:oss`) the routes that need past questions are not offered.

## What to know before changing something

- **Question card.** Options are shuffled with a seed and lettered by position. After an answer each option has its status and its reason, then come the worked steps, the trap and the rule. The question id is behind **Report**, which opens the form (the older sites print it on the card). `drawButton()` puts the pencil at the end of the action row.
- **Keys.** Marking follows the official key. `sol.keyNote = {official, verified, why?}` shows a **Verified Math Note** above the method. With `answer` (choices by their place in the bank, or typed keys; `[]` when no choice listed is right) the key itself is wrong or incomplete: the card marks the choices by the maths, names the official ones, and the question counts for nobody (`NHQuiz.isDisputed`), also for answers given before the note was written. A question with no official answer is shown and not marked. The AI drawer is told both answers.
- **Stepped lessons.** `section.flow` shows one idea at a time, everything else waits under More, and **Read all** shows the whole page. The check in it is answered once; a miss names the step that went wrong and offers `again`, which is not counted. From 1001 px up its type is a fifth larger, and the page is as wide as the lesson and its list, in the middle.
- **Teacher board.** Everything on a slide is in sight at once: question, chain, contrast, rule, cue, trap. Holding the answer back is a switch the student may turn on.
- **Timed paper.** The running mock is data (`core/session.js`) in `prefs.mockRun`, so a closed tab can go on. Times go to `core/pacing.js`. The menus step aside; the pencil is in its top bar.
- **Drawing on the page.** `shared/writing.js` does it. `NHWriting.pencil()` gives the older sites the same button. Keys: D to draw, F to focus on the question.
- **Saving for offline.** `app.saveOffline` keeps the pages and questions; pictures are a second button that says how many megabytes they are. After an update of the site a saved exam is topped up on its own.
- **Two tabs.** The store compares before each save and merges what another tab wrote; `store.watch(window)` redraws where nothing is half done.
- **The exam date** is `manifest.exams[x].examDate`, or the one a student types (`prefs.examDates`). Days are counted in the device's time zone. Inside 48 hours Panic comes first.
- **The newest paper** stays unseen until a mock or the student opens it (`prefs.latestOpen`).
- **Plug-ins** (`core/plugins.js`) add block types, player canvases, badges and data checks, and nothing else.
- **Deep links** are part of the contract: study pages, search and shared links use the routes above. `core/router.js` takes a subject's old hashes as aliases.

## Core

| File | Does |
|---|---|
| `bank.js`, `data.js` | load packs and topics once, on demand; the registry data files write to |
| `store.js`, `merge.js` | progress under `nerdhub:<slug>:v<dataVersion>`, migrations, export; joining two copies without losing any |
| `quiz.js` | show and mark a question: ranges, tolerance, lists, partial marks, the second try |
| `select.js`, `adapt.js`, `momentum.js`, `exam.js`, `pacing.js` | everything worked out from answers: what to do next, readiness, plans, time |
| `session.js`, `share.js`, `report.js`, `reading.js` | a running mock, share tokens and packs (read as untrusted), reports waiting to be sent, reading options |
| `render.js`, `theme.js`, `topicmap.js`, `router.js`, `plugins.js` | text to safe HTML, tokens and contrast, the map and cards every subject shares, routes, plug-ins |

Each file works as a Node module and as a plain script, and `boot.js` loads what a page left out. When a file is added, add it to `CORE` or `FILES`
there: `tools/bundle.mjs` packs from those lists.
