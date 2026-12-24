# NerdHub operating manual

Read this before touching anything. It is written for coding agents: work start to finish on your own, prove it with the gate, commit, report.
`AGENTS.md` is a link to this file.

## Repositories

| Folder | Holds | Rule |
|---|---|---|
| `~/dev/nerdhub-oss` (this one, public) | engine, tools, pages, original lessons, the public half of every exam | never put a past question, key, solution, exam picture or bank file here |
| `~/dev/nerdhub-packs` (private) | `packs/` (question packs, counts, proof data), `bank-sidecars/` (pins, decisions, solutions, typed-out pictures, lesson topics), `private-tests/`, `manifest.json` | mostly written by the tools; its own `CLAUDE.md` says what is edited by hand |
| `~/dev/nerdhub-sources` (private) | question banks and keys (`banks/`), papers, PDFs | read only, unless the task is about the sources |
| `~/dev/krishnbhagat.dev` | another site | **never touch it** |

`tools/lib/packs.js` finds the private half: `NERDHUB_PACKS_DIR`, else `../nerdhub-packs`. `NERDHUB_PACKS_DIR=` (empty) means public files only.
CI also runs that way. `NERDHUB_BANKS` moves the sources folder (default `~/dev/nerdhub-sources/banks`).

## How to work

1. Inspect: `git status` in both repositories, then the code and tests around the change. Start a branch (see Pull requests).
2. Implement the whole thing. No TODOs, no half-finished parts, no questions between steps. Stop only for a destructive choice the task does not settle, or a blocker outside your reach.
3. While working, run only the test file of what changed. Once at the end, run `npm run gate`, and `sh tools/verify-nerdhub.sh` if a page or the engine changed. Fix the cause of every FAIL and run it again until they pass. Never weaken a check, skip a test or edit a generated file to get there.
4. Commit each finished piece on its own, in each repository it touches, as `Krishn Bhagat`:
   `git -c user.name="Krishn Bhagat" -c user.email=krishnbhagat01@gmail.com commit`. No co-author trailers, no "generated with" lines, no mention of an AI tool.
5. **Never push to a remote** unless the current request says to. When both repositories changed: commit the packs, run `node tools/packs-lock.mjs`, commit
   `packs.lock.json` here. The packs are pushed first, then this one: a push here starts the deploy, which takes the packs commit named in that file.
6. Report briefly: commits, the gate table, anything surprising. Say what was not checked.

Keep commands short: run independent ones side by side, and give anything that may hang a time limit.

## Pull requests

- **Never commit to `main`.** Each task gets its own branch: `feat/`, `fix/` or `chore/`. Work that needs an unmerged branch starts from that branch.
- **One purpose, small enough to review**: aim for 300 to 400 changed lines of code in at most 10 code files. Split before it grows past that.
- **Bulk stays apart**: moved, generated or typed-out content never shares a pull request with engine, build or page logic. Generated files go with the change that made them.
- **No extras**: finish what was asked. Name a follow-up in the report; do not add it to the branch.

## Test time

- Never run another subject's suites (`java-*` for an `mlf` change), and never `--full` unless the request asks for a pre-release check.
- `--fast` must stay under 2 minutes for a pull request in one subject, and about 3 for the engine. A suite that makes it slower has to earn it, or gets faster.
- In a browser test: wait for a condition or `settle` (`tests/pace.js`), never for a guessed time; one Chrome for the whole file; cover each screen size and
  theme once, and leave every combination to `--full`. No loop over all pages where a few of each kind find the same fault.
- `tools/verify.mjs` alone decides how many Chromes run at once. Do not start suites side by side yourself.
- A new page folder or shared script needs its rule in `tools/lib/verify-plan.js`; a gate test fails without one.

## Commands

| Command | Does |
|---|---|
| `npm run gate` | syntax, lint, tests, bank and entry checks, figure rules, full and public builds, links, sitemap, 404 and worker guards, reserved-question search. About a minute. Leaves the full build in `dist/` |
| `node tools/ship.mjs <exam>` | one exam: validate, emit, tier check, study pages, search, sitemap, gate. Safe to repeat; never commits |
| `node tools/bundle.mjs <build>` | packs the engine into `assets/app/` with hashed names; every build runs it, and the repository works without it. The files come from `CORE` and `FILES` in `engine/v1/boot.js` |
| `node tools/packs-lock.mjs` | names the packs commit the production build must use, in `packs.lock.json`; run it after a commit in the packs. The gate notes when it is behind |
| `node tools/entries.js write` | rewrite everything generated here from `catalog.json` and the site data (`check` only compares) |
| `node tools/banks/cli.js build` / `emit` / `check` `<exam>` | one step of the bank pipeline; `build --update` re-pins a reviewed source change |
| `node tools/banks/cli.js init SUBJECT EXAM [SHORT "Title" LEVEL]` | start an exam from `<subject>-<exam>.md` and `<subject>-<exam>.keys.json`; also registers it |
| `sh tools/verify-nerdhub.sh` | the Chrome and Python suites that the change since `origin/main` needs (`--fast`, the default). `--base <branch>` compares with the parent of a stacked branch, `--scope=mlf-et,hub` names the suites, `--list` only says what would run, `--full` runs everything |

## `catalog.json`

The only list of subjects and exams. Never add a subject name to a script, page or rules file: add it here and run `node tools/entries.js write`,
which fills the `catalog:` blocks in `dashboard.js`, `pwa.js`, `sw.js`, `index.html`, `shared/*.js`, `firestore.rules` and the guide, and rewrites `.oxlintrc.json`.

- Subject: `id`, `short`, `title`, `level` (`foundation`, `programming`, `data-science`, `degree`), `exams` (`q1`, `q2`, `et`).
- `accent` (optional, default `sapphire`): the subject's own colour, seen only on its front-page plate and `Open` button and on the logo tile, one of `ACCENTS` in `tools/lib/catalog.js`. A hand-written page carries it as `data-accent` on `<html>`.
- Exam: `tier` is required. `route` defaults to `<subject>/<exam>`. `"status": "planned"` declares it with no page and no links.
- `"topicPages": true` gives a v1 exam one plain page for each topic at `<route>/study/<topic>/`; its Upsolve problems get a page each at `study/upsolve/`. A new lesson block type needs a still form in `tools/lib/static-lesson.js`.
- The reserved paper is the newest by date. `"reservedPaper": "<paper label>"` names another one (engine exams only; an older site names it in its own `backtest.js`).
- Progress sync needs nothing per exam: `shared/exam-sync.js` keeps each exam page's progress in `progress/{uid}/exams/<subject>-<exam>`, and the rules accept any such name.
  MLT is the exception: its Quiz 2 page and its End term page share the older document `users/{uid}/...`, so a reset of Quiz 2 keeps the End term answers.
- `firestore.rules` changes only take effect after a separate rules deploy, which is the owner's to do.

| Tier | Has |
|---|---|
| A | past questions, keys, pattern statistics |
| B | A + a checked solution for every question students see + a compact cheat sheet |
| C | B + lessons in every topic (a figure where the idea moves; never as a requirement) |

The tier is the aim. A gap is reported and does not block. A tab with nothing in it fails the gate unless `manifest.coming` in `site.json` lists it
(`"cheat"`, `"proof"`), which makes the page say "coming". Take the name out when the content is in.

## Generated files: never edit by hand

`*/study/**`, `study.css`, anything between `catalog:` marks, `sitemap.xml`, `search-index.json`, `assets/search/**`, `emitted.json`, the packs `manifest.json`, and
`<route>/js/data/` of v1 exams except `cheat-data.js` and `backtest.js`. Change the template, the data or the tool, then regenerate. Study page
templates and CSS are in `tools/build-study.js` (older subjects, guide) and `tools/lib/exam-study.js` with `static-lesson.js` (v1 exams). The build writes the full pages, so
one template change reaches every production page.

## Reserved paper: zero leaks

The newest paper of each exam is kept unseen for the mock test. Its questions, numbers, options, code and close rewrites must not appear in lessons,
examples, cheat sheets, Teacher boards, hints, study pages or search. Make fresh examples and check them against that paper. The gate searches for ids
and exact text; it cannot see a paraphrase, so you must.

## Authoring

- **Solutions** (`solutions.json`): `steps` and `checkedBy` are required. Add `hint`, `idea`, `whyWrong` (letters in the bank's order), and always `trap` (the usual mistake) and `rule` (what to remember): they become the revision notes. Recompute every answer yourself; put a disagreement with the official key in `keyNote`, never change the key.
- **Upsolve** (`tools/banks/<bank>/upsolve.json`): original problems only, public, every wrong answer explained. Format in `tools/banks/README.md`.
- **Teacher `contrast`**: `{"head": ["A", "B"], "rows": [["criterion", "for A", "for B"]]}`. Every row has exactly three parts.
- **`trace` and `handTrace`** cells and answers are printed as written: plain text and Unicode, no TeX.
- **`predict`, `yourMove`, quizzes**: vary which choice is right; all-first-choice fails the check. Give a reason for each choice.
- Topic, section and question ids are saved in students' progress: never rename one.
- Blocks, fields and examples: `tools/banks/README.md`. Look there before inventing a widget.

## Design system

`assets/css/tokens.css` is the only place that sets a colour, a typeface or the reading size, for both themes; `assets/css/subjects.css` maps the older
subjects' names onto it. Never add a hex colour or a `@font-face` to a page, a subject or the engine. Every verdict carries a mark and words, not only a
colour. `tests/design_tokens.test.js` holds the rules (4.5:1 on all five surfaces). `--nh-level` is only for the breadcrumb dot and the active marker.

`PRODUCT.md` says who the student is and what a page must do for them; read it before writing a lesson or changing how something is taught. `DESIGN.md` describes the look and its bans; read it before any visual change. In short: small things in graphite boxes inside a hairline on a true black page (or white on ivory), big containers on a sheet inside a hairline (`--nh-sheet`, with `--nh-part` for what lies on them), never a big slab, no glow of any kind, and colour by what a thing is for, the same in every subject:
`--nh-accent` cobalt for actions and what is chosen, `--nh-rule-c` cyan for lessons and tricks, `--nh-formula` amber, `--nh-pattern` violet for patterns and hints, `--nh-trap` orange, `--nh-example` teal for examples and progress; `--nh-good` and `--nh-bad` for verdicts only.
`--nh-topic-1` to `--nh-topic-13` say which topic this is, and on its tile, its circle on the map, the drawing and battery of its card and its rings, and in place of cobalt on the topic's own page (`.nh-in-topic`); a test keeps them apart from every colour above, so never use one for a callout or a verdict. The cover, the map, the topic card, the battery, the lesson list and the readiness panel are drawn once for every subject by `engine/v1/core/topicmap.js` with `assets/css/topic.css`: change them there. The drawings are in `shared/topic-art.js`, one figure for a topic id and one scene for a subject. So is the title of an exam's 24h Panic and PYQ Proof (`examHead`). The pages, their names and their order are the same in every subject: "The same few doors" in `DESIGN.md`. `<subject>/mark.svg` is the subject's logo on its exam pages.
`data-accent` sets a subject's jewel (`--nh-jewel`, `--nh-jewel-fill`, `--nh-jewel-ink`, its solid face `--nh-gem`) and nothing else. Depth is a recipe in `tokens.css`; a rule elsewhere asks for one and never
writes its own shadow or gradient: `--nh-solid` (a solid button's face), `--nh-cut` (a well), `--nh-on` (the current tab), `--nh-shadow` (a card), `--nh-lift` (under the pointer, or a menu), `--nh-row`, `--nh-row-on` (a row or part of a card), `--nh-strip` (a band that fills with progress), `--nh-key`, `--nh-key-soft`, `--nh-key-down` (a control), `--nh-pick`, `--nh-pick-off` (chosen or not),
`--nh-emit`, `--nh-absorb`, `--nh-absorb-off` (right, wrong, passed over). No halos or spotlights, tiny dots only under the topic map and the drawings on topic cards, no dyed surfaces, no floating buttons over content, no glyphs as icons.
After a visual change run `node tests/design_look.js` and look at the pictures.

## Figures: inline SVG only

- No new PNG, JPG or other raster, ever. Redraw it as SVG, or use a `plane`, `player`, `flow` or `interactive` block.
- `viewBox` width 320 or 640. Under 4 KB. `role="img"` and an `aria-label` that says what the picture shows.
- Colour only through theme tokens (`var(--nh-accent)`, `currentColor`), so it works in dark mode. No hex colours.
- No `<style>`, `<image>`, `<script>`, links or event handlers.
- An exam on the v1 engine has no picture file at all: a bank's picture is typed out in `typed.json` as KaTeX, a table or SVG, checked against the original. The gate's `no picture files` row fails on a raster file or an `<img` tag.
- The gate's `figures` row (`tools/lib/svg-lint.js`) enforces all of this. `tools/lib/svg-legacy.json` lists the older MLT figures by hash: never add to it, and an old figure that is changed must follow the rules.
- Never read exam pictures in bulk. Work from the bank's text and image descriptions; open a single picture only when the text is not enough.
