# `nerdhub/engine/v1`

The shared study-site engine (spec: `docs/ENGINE_V1_SPEC.md`). **PR 2** added the pure core (no DOM, no network, no clock or random numbers inside the logic). **PR 3** adds `boot.js`, the theme contract, the plug-in interface and the surfaces (the pages a student sees), trialled over a real subject's data through a test harness. **PR 3.5A (engine 1.2.0)** is the UX foundation: bug fixes, a stricter and calmer token contract, a course shell, readable code, and the teaching, practice and review upgrades (below). The End term pilot now loads this engine. See the [subject tests](tests/subjects/README.md) for the live entry, compatibility checks and browser coverage.

## Starting an engine page

```html
<link rel="stylesheet" href="theme/tokens.css">           <!-- the subject's --nh-* tokens (below) -->
<link rel="stylesheet" href="engine/v1/theme/surfaces.css">
<div id="nh-root"></div>
<script src="engine/v1/core/data.js"></script>
<script>window.APP = NHEngine.data.shared</script>        <!-- plain-script data files register into this -->
<script src="js/data/manifest.js"></script> <!-- glossary, refreshers, counts ... -->
<script src="engine/v1/boot.js"></script>
<script>NHEngine.start({manifest: APP.manifest, siteBase: "", theme: {}, plugins: []})</script>
```

`NHEngine.start({manifest, theme, plugins, siteBase, aliases, root})` loads any core file the page left out, builds the store, bank, router and plug-in registry, draws the shell (top bar, bottom bar on a phone, More menu), and opens the surface for the current hash. A surface's files load only when its route is opened (3 retries, a failure is never cached; the page shows "Try again"). `/` and Ctrl or Cmd + K open search.

**Data files keep the legacy format**, so a subject's existing files load unchanged: `APP.manifest`, `APP.counts`, `APP.backtest`, `APP.cheat`, `APP.registerTopic(id, topic)`, `APP.patchTopic(id, patch)`, `APP.registerPack(exam, topicId, pack)`, `APP.registerGlossary(list)`, `APP.registerRefreshers(list)`. Files live at `<siteBase><topic.base || "js/data/">topic-<id>.js`, its patches, and `pyqs/<exam>/<file>`; `js/data/backtest.js` and `js/data/cheat-data.js` load when PYQ Proof and the cheat sheet open.

## The theme contract (`--nh-*`)

The engine's stylesheet (`theme/surfaces.css`) carries no colour: it reads these custom properties, which the design system (`assets/css/tokens.css`) sets for every subject, once for light (`:root`) and once for dark (`:root[data-theme="dark"]`, and under `@media (prefers-color-scheme: dark)` for `:root:not([data-theme="light"])`).

| Token | Use |
|---|---|
| `--nh-paper`, `--nh-ink`, `--nh-rule` | page, text, hairlines |
| `--nh-accent`, `--nh-accent-2` | `--nh-accent` is for the main button, links, the current nav item, progress fills and focus, and nothing structural; `--nh-accent-2` is the second accent (callout edges) |
| `--nh-highlight` | marked text |
| `--nh-good`, `--nh-bad`, `--nh-warn` | right, wrong, caution (used as text, so each must reach 4.5:1 on paper) |
| `--nh-syn-kw`, `-str`, `-num`, `-com`, `-fn`, `-ty` | the six code colours (each 4.5:1 on the code background) |
| `--nh-radius` (optional, default `12px`, at most `16px`), `--nh-measure` (at most `70ch`) | corners; reading width |
| `--nh-raised` (optional) | the card colour; text on it is held to 4.5:1 too. Without it cards use the page colour |
| `--nh-hue-1` … `--nh-hue-8` (optional) | the terms of a formula and the parts of an overview |
| `--nh-topic-1` … `--nh-topic-13` (optional, 1.30.0) | one colour per topic: its tile, the strip of its card, its ring and the line under its open tab. Falls back to `--nh-hue-*`; keep them apart from every role |
| `--nh-chart`, `--nh-cue`, `--nh-trap`, `--nh-passage` (optional) | chart bars; exam-cue edge; trap edge; question and passage edge |
| `--nh-font-read`, `--nh-font-ui`, `--nh-font-mono` | font stacks |

Right and wrong are never told apart by colour: every verdict carries a mark of its own shape (✓ ✗ ◐ ↻ –) and words, which `theme.verdictErrors(html)` checks. When a token file names the five surfaces (`--nh-well`, `-canvas`, `-panel`, `-card`, `-hover`), `theme.check` holds every text, code and verdict colour to 4.5:1 on each of them and each verdict on its own wash. A subject may bundle fonts: `NHEngine.start({theme: {fonts: [{family, src, weight, style}]}})` writes the `@font-face` rules through `fontFaceCss` (relative `.woff2` or `.woff` paths only; mistakes land in `app.fontErrors`). The type scale is seven sizes from tokens, and a page uses at most 8 sizes and 8 text colours (checked in the browser). Structure is neutral (tints and faint edges); dark mode is calm: a soft accent fill rather than a bright block, and it follows `prefers-color-scheme` unless the student chose.

The engine derives `--nh-muted`, `--nh-tint`, `--nh-rule-2` and `--nh-accent-soft` itself with `color-mix()`. `core/theme.js` `check(tokens)` lists what is wrong with a set (missing token, unreadable colour, wide measure, any text pair under 4.5:1); the browser harness runs it on the computed values in both modes. The surfaces are calm by rule: one soft shared shadow, no gradient except the highlighter strokes and the soft edge on an equation that scrolls sideways, no blur or emoji, capitals only on small labels (checked in the stylesheet and on every page).

## Plug-ins

`NHEngine.start({plugins: [...]})` takes plug-in objects, or ids loaded from `plugins/<id>/index.js` (which call `NHEngine.plugin(obj)`). A plug-in is `{id, blocks, canvases, badges, validate}` and nothing else: `blocks: {type: (block, ctx) => html}` adds a lesson block type, `canvases: {kind: {draw}}` a picture for the step-by-step player, `badges: {name: question => ({label, title})}` a small label on a question card, `validate: data => [problem]` a data check. Routes, storage, sync, grading and surfaces are refused by name, an engine-owned block type or canvas kind cannot be replaced, and a plug-in that throws leaves a quiet notice instead of a broken page (`core/plugins.js`).

## Surfaces (`surfaces/`)

`home`, `today`, `topic` (also `topic.sub`, `lesson`, `teacher`, `pyqs`, `test`, `revise`, `pyq` and `week`), `practice`, `mock`, `mistakes`, `panic`, `sheet`, `share` (also `pack`), `proof`, `cheat`, `cards`, `glossary`, `search`, `settings`, and `stub` (the routes that open after all topics are built: `plan`, `things`, `traps`, `coverage`, `examday`, `pinned`, and any unknown hash; each says what it will be and links home). Files starting with `_` are shared parts (`_ui`, `_qcard` the question card, `_blocks` the lesson blocks). A surface is `{routes, need(ctx), render(ctx) -> {title, html, mount(root)}}`: pure HTML strings (every student-visible string goes through `core/render.js`), and `mount` wires the events.

The **mistakes** surface reads `core/select.js` `mistakes()`: derived from the latest answer, never from a stored list (ADR 0002: this engine writes no `mistakes[]` or `events[]`).

**The UX foundation (1.2.0).** Shell: a top bar, a sticky course rail on wide screens (topics, then the open topic's lessons; one combined rail), one reading column, and the bottom bar on a phone. Reading: deeper dives fold under a **Quick read** switch (remembered); video strips are closed by default and data-driven (`videos` on a section or topic); question ids sit behind **Report**; code is a neutral box with line numbers, six syntax colours from the tokens and a **Copy** button. Practice: after an answer every option gets a status tag with a mark, an outcome chip and, when the data has per-option notes (`why`, `cause`, `outcome`), a "Why did I fall for this?" line; without notes it degrades to the official key and the pick. The worked method opens one step at a time. A multiple-select answer with a single option asks for a second Submit. The `predict` block asks before it tells. PYQ views open with **Patterns and your first move** (pack patterns, else the topic's cues, else its method cards). Review: **Mistakes** leads with "Wrong, but felt Sure", then a pattern ledger (top three, each with a drill), a calibration line (after five "Sure" answers) and a 10-minute interleaved drill, all derived from answer records. **Cheat sheet**: a focused find box, topic chips, pinnable rows (pins live in the store's `pins`). **Panic**: marks covered so far, a five-line exam-day checklist with real timers, and a "no new content" lock.

**The exam engine (1.3.0).**
- **Timed paper** (`#mock`, a tab of Practice) is a phone-first, TCS iON-style paper. One question per screen, with a sticky timer pill (a clock plus a dashed outline and the words "last 5 minutes" in the last five minutes, so the warning never rests on colour alone). The site's menus, and the page's own heading, intro and scope chips, step aside while it runs. A question list (`nh-palette`) is a bottom sheet on a phone and a side panel on a desktop. Each question is **answered** (a tick), **marked for review** (an R and a dashed outline), seen or new, and every state also has a spoken label. Finish is an inline dialog (`_ui.dialog`: role=dialog, labelled, focus trapped, Escape to cancel, focus returned), never `window.confirm`, and it lists the unanswered numbers as jump links. The clock is a deadline: a running mock is saved to `prefs.mockRun` and a reload, a crash or a sleeping phone comes back with Resume or Discard, with the time that passed gone. Set-up picks **Any / Unsolved only / Mistakes only**, topics and size. While it runs there are no question ids, Share, Report or Derived badges.
- **Pacing coach** (`core/pacing.js`): per-question time is kept in `prefs.pacing` (the last five mocks), never in the answers, never synced. The review says where the time went: low-mark questions that ate more than twice their share, questions left blank, rushed answers, and the one topic that took the most.
- **Today** (`surfaces/today.js`, `core/exam.js`): driven by the exam date (`manifest.exams[x].examDate`, or one the student types, kept in `prefs.examDates`); with no date it falls back to a date form and the hours triage. T-7 to T-0 daily plans (`dailyPlan`), "How many hours do you have?" ranked by marks won per minute (`triage`), marks-covered framing, and an honest readiness band, "about X% ± Y" (`readiness`: a 90% band from a Beta posterior per topic, shown only after 20 answers covering half the marks). Inside 48 hours Panic is surfaced: the primary action on Today, and a quiet bar on other pages (dismissed for the day). The day count is by calendar day in the device's own time zone.
- **Reading and focus** (`core/reading.js`): text size (small to extra large), a soft paper tone, a Hyperlegible font choice (`--nh-font-legible`, falling back to system faces unless a subject bundles one) and a distraction-free **Focus mode** (Escape or Exit focus). All in `prefs.reading`, applied as `data-size`, `data-tone`, `data-font` and `data-focus` on `<html>`.
- **Last-night sheet** (`#sheet`, `core/sheet.js`): one A4 page built to a line budget from the current mistakes (wrong-but-Sure first) and the topics that carry 80% of past marks. `@media print` forces a light, neutral page with system colours whatever the theme.
- **Sharing with no backend** (`core/share.js`): a study route or a mistake list is a `#share/v1.<token>` link (base64url JSON, capped at 1800 characters, decoded as untrusted input: known routes and topics only). An **exam pack** is a JSON file of question text only, saved from Settings and opened from `#pack`, for a phone with no signal.
- **Isolation (ADR 0002).** `mockRun`, `pacing`, `reading`, `examDates`, `todayDone`, `pack` and `panicBar` are device-only `prefs`; sync ignores prefs. Nothing here writes `mistakes[]` or `events[]`.

**A subject with past papers but no lessons yet (1.4.0).** Everything here is driven by the manifest and the data; nothing changes for a subject that does not use it.
- An exam with no `weeks` takes the topics that have a pack for it. A topic with no sections links straight to its past questions, and its overview, **Cheat sheet** and **Panic** say the lessons are coming.
- `manifest.exams[x].url` turns that exam's chip into a link (the exam lives on another page); `soon: true` shows a "coming soon" label that is not a link; `manifest.fullCourse: false` drops the "Full course" chip.
- A question or its shared passage may carry `figureNote` (a figure described in words) and `figureAfter` (where it goes in the text).
- **Account.** A page that syncs calls `app.setAccount({signedIn, label, short, detail, problem, signIn, signOut})` and `app.accountChanged()` when any of those change. The engine then shows a header button and a "Sync across devices" part in Settings. The engine itself loads no backend.

**The NerdHub look (1.5.0).** Built from the manifest and the packs, so every subject gets it.
- **Shell:** a top bar (grouped menus, search, theme and text controls, one **Start learning / Continue** button), a rail with the exam switcher (`Home`, then each exam) and a numbered topic list with a progress ring each; below 1100px the rail is a drawer, and on a phone the bottom bar leads. A floating pill a page adds (`body > .fp-wrap`, or anything marked `data-nh-dock`) is moved into the rail or the footer, so it never covers content.
- **Home** (`surfaces/home.js`, `surfaces/_charts.js`): title and one line of facts, Panic and Today, the topic map, topic cards, the study toolkit, **Marks by topic** bars, and a **Topics × paper** table when at least two papers are dated (its questions are fetched only when the student scrolls near it).
- **Topic map:** `manifest.conceptMap = {wide: {w, h, at: {topicId: [x, y]}}, tall?, nodes: {topicId: [mark, label]}, edges: [[from, to, label]]}`. `tall` is the phone layout. No `conceptMap`, no map.
- **Other new manifest fields:** `courseUrl` (where the switcher's `Home` goes; default `hubUrl`), `coming: ["cheat", "proof"]` (toolkit cards that say they are not ready).
- **The look (lamplight):** a tinted page, rounded surfaces, three highlighter pens (`--nh-hl-bg` yellow for the idea, `--nh-hl-trap` pink for the trap, `--nh-hl-rule` blue for the rule; each card also says which it is in words), worked steps joined by a line, and on a wide card the verdict, trap and rule as margin notes. A subject's own colour is its accent. `==marked==` is the only thing that gets the yellow pen; `**bold**` is weight. A subject may set `--nh-math` (default `1.21em`, KaTeX's own) to scale maths to its reading face.
- **Linked steps:** `q.sol.stepUses` (one list per step) names words of the question, or a piece of one of its formulas; the card can then highlight them for that step.
- **Learn this first:** `manifest.topics[].relatedLessons = [{title, url, from?}]` puts links on the topic page to lessons elsewhere on the site. Relative addresses only. Where the topic has lessons of its own the same links read "Need the basics?".
- **Cover the options:** a switch on unanswered choice questions hides the options until asked. Remembered in `prefs.coverOptions` (device only); never in a mock or a test.
- **Rules the tests hold:** no colour literals in `surfaces.css`; one soft shadow token; gradients only as highlighter strokes and the scroll edge on an equation; no blur; capitals only on small labels; 4.5:1 text contrast in light and dark; 3:1 between right and wrong; tap targets of at least 24px; no sideways scroll at 360px.

**Teacher mode (1.6.0)** (`surfaces/_teacher.js`, `#topic/<id>/teacher`). The topic as a short class, one exam idea per screen: the question, in plain words, a chain of steps, the two things students mix up side by side, then the exact rule, the exam cue and the number one trap. The trap stays covered until the student has had a guess, and each screen ends on up to three past questions for that idea (ones got wrong first). Swipe, arrow keys, a numbered strip and a Back / Next bar that stays under the thumb. A subject turns it on with `manifest.teacher = "js/data/teacher.js"` (or `{file, lang}`), a file loaded only when the page opens; the slide fields, in each of the shapes the subjects already use, are listed at the top of `_teacher.js`. Where the student got to is `prefs.teachAt` (device only).

**The topic's front page (1.7.0).** *Start here: the big picture* (`surfaces/_overview.js`) shows one topic five ways: the story as a numbered timeline, a mind map (`topic.mindmap`), how its ideas connect (`topic.connect`), where the past-paper marks are, and a roadmap with the marks each lesson unlocks (`section.concepts` matched to each question's concept). A view with no data has no tab; a topic with no story, mind map or connections has no panel.

**Watch just enough (1.7.0)** (`surfaces/_videos.js`). A closed drawer of short clips on the topic page, and on each lesson with only that lesson's clips. A subject turns it on with `manifest.videos = "js/data/videos.js"` or `{file, global}`. It switches between Hinglish and English, counts the past questions each language's clips reach, and asks nothing of the video site until Play is pressed.

**Lessons (1.8.0)** (`surfaces/_lesson.js`). A lesson page has its own numbered lesson list, which folds down to the numbers (`prefs.lessonRail`) and is one button on a phone. It leads with *In plain words* (`section.plain`) and the one past question the lesson prepares for (`section.goal`, else the best one it unlocks): the first showing takes a pick without marking it, and the same question is asked again at the end, which marks and saves it. *New words* is `section.terms`; the first lesson can show where the topic sits in the learning order (from `uses` in the manifest; the `order` block draws any such diagram). Clips for the lesson start folded.

**Pictures in lessons (1.8.0)** (`surfaces/_blocks.js`). A `player` step is a picture, a text state (`state: {code, hl, table, vars, out}`) or a plot (`el`: points, lines and arrows on axes) with readings, a draggable slider and the formula's values, the ones this step changes marked. `fig.plane` draws a still plot. A subject adds its own with `manifest.visuals = {file, global}`: a list of `{topic, sec, before, ax, frames}`.

**Ideas in colour, gliding steps, formula cards (1.22.0).** A subject may set `--nh-idea-1` … `--nh-idea-5` (text-safe on paper and cards); a formula symbol, its meaning, a callout and a figure then share a colour, and without them the engine falls back to the topic hues. A formula may name a colour with `\htmlClass{nh-i1}{...}` to `nh-i5`; no other KaTeX HTML command is trusted. A `player` of plots glides between steps (`surfaces/_motion.js`, Anime.js from `/shared/vendor/anime/` under `nerdhub/`), and simply changes with reduced motion or without the library. Each lesson's **New words** become that topic's glossary popovers (`core/data.js`). A cheat card with `parts` is drawn as a two-column formula card (`formula`, `parts [symbol, meaning, colour]`, `tiny {ask, answer}`, `tone`), and `drill` (past-question ids) adds **Drill this formula**, which never shows a question from the reserved paper.

**Formula cards everywhere (1.25.0).** A formula card (`parts`) also keeps its `keys` and `tables`, so every card of a course can use the same shape.

**Solution stage (1.24.0).** A past question whose worked method has a `player` or `trace` shows the method (with The trap and The rule under it) on the left and the picture pinned on the right, with **Split, Steps, Visual**; narrow cards stack them, and paper prints one column with every row. Without such a picture the layout is unchanged.

**Dark layers and moving solutions (1.23.0).** Optional `--nh-well` (formulas, figures), `--nh-wash` (how strong a tint is) and `--nh-strong` (bold words) let a subject layer its dark theme; print resets them. Plot players under a past question glide too, a newly opened worked step or trace row moves into place, and none of it moves with reduced motion or on paper.

**Coming back (1.9.0)** (`core/momentum.js`, `surfaces/_nudge.js`, `surfaces/run.js`, `surfaces/_palette.js`). All derived from answer records and device-only prefs; no new synced field. A study day ends at 4 am.
- **Marks bar** under the header: marks covered, and "X of Y today" (past questions left ÷ days left).
- **Paper scoreboard** on Home, once one past question is answered: what each real paper would score today, and the three questions that raise one most (`#paper/<paper>`). The newest paper is kept unseen for a mock until opened. A square of the Topics × paper table opens its own questions (`#paper/<paper>/<topic>`).
- **Prompts:** a missed concept returns the next day with another paper's question; one question can be parked for the morning, options hidden (`prefs.parked`); after 11 pm Home offers five wrong-but-Sure ones (`#tonight`).
- **15-minute sprint** (`#sprint`): six questions from the weakest high-mark topics.
- **Mock:** 15, 45 or 120 minutes, an optional "How sure?" per question, and a marks receipt (sure but wrong, didn't know, ran out of time).
- **After an answer:** one optional reason tap on a wrong one (`prefs.mistakeTags`); "Trap cleared" when a mistake is put right; **Next** says the marks and how many papers asked it.
- **Search** (`/` or ⌘K) opens over the page: rules and formulas, past questions, lessons.

**Pictures in a question.** `q.figure` (`{svg}`) is drawn under the question text. `q.optionFigures` is one svg per choice, in the bank's order, drawn inside that choice; an imported exam pack never carries one. The bank writes both from `stemFigure` and `optionFigures` (see `tools/banks/README.md`).

**Figures a student can move (1.10.0)** (`surfaces/_interactive.js`). A figure block with `interactive` (in a lesson, or as a solution's `sol.figure`) draws one of `curve-min`, `grad-step`, `proj-ortho`, `forest-var`, `pca-line`, `kmeans-steps`, `linear-boundary` or `soft-margin` (the last four since 1.25.0) from numbers in the data; the fields are listed at the top of the file. Sliders and drag only move the picture: nothing is saved. Colours are `.nh-ia-*` classes on the theme tokens, there is no animation, and print keeps the picture and drops the controls. A solution with `sol.keyNote = {official, verified, why?}` shows a **Verified Math Note** above the method; grading still follows the key.

**A doubt left over (1.12.0)** (`ai/tutorPrompt.js`, `ai/doubtDrawer.js`). The written solution stays the main thing. Under an answered question a quiet button (*Still have a doubt? Ask AI*, or *Ask AI about this question* where no solution is written) opens a side panel that uses the student's own key (`shared/ai/`). Nothing opens by itself, and neither these files nor `shared/ai/` is fetched until the button is pressed. Each call carries the question as the student sees it, the official answer, their answer, and our worked solution when there is one, which the model is told not to contradict. The reply is drawn by `core/render.js`. A thread is six questions and lives only while the page is open; the reply language is `prefs.aiLanguage` (device only). The panel is `ph-no-capture`. It needs `/shared/ai/` at the site root.

**Formula flashcards and question links (1.13.0).** Where no topic of an exam has `flash[]` cards, Flashcards makes one from each `remember.formulas` entry that has `tex` and a `name`, `prompt` or `means` (`surfaces/cards.js`). Every past-question card, outside a mock, has **Copy link** for its `#pyq/<id>` page.

**Exam-night safety (1.14.0).** *Two tabs:* the store compares the saved text with what this tab last wrote before every save; if another tab saved in between, the two are combined by `core/merge.js` first, so a stale tab never overwrites the other. `store.watch(window)` (started by `boot.js`) takes the other tab's save the moment its `storage` event arrives and redraws the pages where nothing is half-done. `NHEngine.start({migrations})` hands a subject's migrations to the store. *Report:* the card's **Report** panel is a form (reason, note, one button) when `app.report` exists (`core/report.js`): it goes through `window.NH_REPORT_SEND` while a student is signed in and otherwise waits in `nerdhub:<slug>:reports` on the device, and the card says which. *Offline:* Settings has **Save for offline**, which asks `sw.js` to keep every file the course needs (`app.saveOffline`, progress on a message port) and asks the browser not to clear them; `sw.js` answers a page from its saved copy when the network has been silent for 3.5 s.

**Deferred** (spec section 9, not in the engine): reports sent anywhere, the sync backend itself (a page brings its own, see Account above), the plug-in implementations a subject needs for its own pictures (a picture whose plug-in is not loaded shows a quiet notice), and the week map beyond the weekly list.

## Core

| File | What it does |
|---|---|
| `core/bank.js` | `createBank({manifest, load})`: `ensure(topicId, exam)` lazy-loads a topic's packs (3 retries after the first try, a failure is never cached), `pyqs({exam, scope, topic, sub})` reads what is loaded, `registerPack(exam, topicId, pack)` is what pack files call. Unknown topics, exams and packs are ignored, never thrown. |
| `core/store.js` | `createStore({slug, dataVersion, storage})`: key `nerdhub:<slug>:v<dataVersion>`, `get / update(fn) / answer(uid, result) / export / import / onChange / reload / reset`, versioned migrations, injected storage (`memoryStorage()`, or `window.localStorage` when it works). Writes its own key only. |
| `core/merge.js` | `merge(a, b)`: never loses progress from either copy; idempotent. |
| `core/quiz.js` | `present(q, seed)` (seeded shuffle, letters by display position) and `grade(q, response, {attempt, secondTry})` (numbers such as `.6 == 0.60`, `"lo to hi"` ranges, tolerance, lists, MSQ partial credit, the second-try rule). |
| `core/adapt.js` | knowledge tracing, forgetting half-life, weak twists. |
| `core/render.js` | text to HTML as strings: `esc`, `inline`, `rich`, `table`, `code`, `glossary`, `badge`. The one sanitizer; badges say words ("From the bank"), never bare capitals. |
| `core/select.js` | pure reads of the saved state: derived `mistakes`, `stats`, `topicProgress`, `pickPractice`, `sampleMock`, `panicRanking`, `proofEstimate`, `papersOf`, cards' boxes, `search`. |
| `core/data.js` | `createData()` and the `shared` instance a page's data files register into; `ensureTopic(id)` loads a lesson and its patches. |
| `core/plugins.js` | `createPlugins({reserved})`: the plug-in interface above. |
| `core/theme.js` | the token list, `contrast`, `check(tokens)`. |
| `core/exam.js` | the exam clock (`clock`: calendar-day T-n, panic at 48 h), `dailyPlan`, `triage`, `marksCovered`, `readiness`. |
| `core/pacing.js` | `analyze`: where a mock's time went, from per-question times. |
| `core/session.js` | a running mock as data: `create`, `visit`, `pause/resume`, `setResponse`, `toggleFlag`, `counts`, `statusOf`, `restore` (distrusts what it reads), `filterPool`. |
| `core/reading.js` | the reading and focus preferences and the `<html>` attributes they set. |
| `core/sheet.js` | the one-page last-night sheet, built to a line budget. |
| `core/report.js` | `createReporter(...)`: a report from a question card, sent through the page's sender or kept on the device (queue of 50, reasons the database accepts). |
| `core/share.js` | share-link tokens and the offline exam pack: encode, decode (untrusted), validate. |
| `core/router.js` | `createRouter({aliases, exams, routes})`: `parse(hash)` / `format(name, params)` / `attach(window, onRoute)`; a subject's old hashes are an alias table, tried after the canonical routes. |

Each core file works as a Node module and as a plain `<script>` (it then registers itself on `window.NHEngine`; `boot.js` loads any that a page left out, in dependency order).

## Tests

```sh
node --test "nerdhub/engine/v1/tests/*.test.js" "nerdhub/engine/v1/tests/subjects/*.test.js"   # also run by tools/test-quick.sh
```

- `tests/*.test.js`: the core modules; `tutor.test.js` (what the AI is told, the card's button, and the headers that let the page reach the providers); `surfaces.test.js` renders every surface for every route over a made-up course whose every string is a hostile payload (escaping, one h1, no dead links, no capital labels or emoji, derived mistakes, the route map of `boot.js`); `no_subject_names.test.js` (the engine lint rule: no subject names under `engine/v1/`); `umd.test.js` (the browser-script path, and that the core stays pure); `theme.test.js` also checks that `surfaces.css` has no colour literal, no gradient but the highlighter strokes and the equation scroll edge, only the shared shadow and capitals only on small labels; `look.test.js` covers the map, the charts, the exam switcher and Home; `exam.test.js`, `pacing.test.js`, `session.test.js`, `reading_sheet.test.js`, `share.test.js` and `exam_surfaces.test.js` cover the exam engine (1.3.0).
- `tests/subjects/` (see its `README.md`): the only place that names a subject (spec section 3: shared gates run against a named subject; never deployed). It holds the sync gate over the real legacy files and the harness page and browser test that trial boot and the surfaces over a real subject's data.

**Guide and Revision board (1.26.0).** `surfaces/guide.js` is the **? Guide** window (header, More menu, or `?guide=1`; it never opens by itself). It writes itself from the manifest: the first ready topic, the exam, whether topics have clips (`clips`, set by the emitter) or a Teacher board, and whether PYQ Proof is still coming. `surfaces/board.js` is `#board`: for every ready topic of the exam, the Teacher board rules and traps (else its cheat-sheet cards' traps) beside its formulas, printable.

**Readiness, Pinned, reports and the forecast (1.27.0).** A topic ring is readiness (`select.topicProgress`): past-question accuracy (a guess counts half) times how much of the topic has been tried, plus checks, the topic test and a little for reading. Panic Mode shows marks held against marks at risk and, once there are answers, orders topics by marks gained per minute; its trap strip reads the `trap` of questions the student got wrong. `surfaces/pinned.js` is `#pinned`. A subject page passes `reportEmail` (the email link for signed-out reports), `reportSubject` and `adoptReports`. `officialKeys: true` in a manifest turns on the key-status badges. PYQ Proof data is `js/data/backtest.js`, written by hand: ids, topic, kind of match and marks only, so nothing of the latest paper is fetched before the reveal.
