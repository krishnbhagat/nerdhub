# Design system: a calm notebook and a highlighter

At night a page is true black and its boxes are graphite inside a hairline; the words are a soft white, never pure, because that pair is what tires the eyes. By day it is ivory paper with white boxes. Small things that belong together lie in a box one step lighter
than the page, and big ones on a sheet, so the eye finds the parts of a page before it reads a word. One highlighter colour says which topic this is. Every other colour is kept for what means something: a formula, a trap, right, wrong. Nothing glows.

Every screen answers four things without a search: what am I studying, how far am I, what is next, and where do I go back to it. A choice that does not help with one of them is left out. A part is built once and used by every subject:
the cover, the topic map, the topic card, the lesson list, the readiness panel (`engine/v1/core/topicmap.js`, `assets/css/topic.css`). A subject is told apart by its logo, its jewel and its own drawings (`shared/topic-art.js` holds the pen, `shared/art/<subject>.js` the drawings), never by another layout.

`assets/css/tokens.css` sets every value named here and is the only file that may. `tests/design_tokens.test.js` holds the numbers.

## Surfaces

At night black, then a graphite that is nearly neutral (OKLCH chroma under 0.016), each step 1.05 to 1.16:1 on the one before, never a slab. The hairline does the framing. In the light theme they are warm paper, with chroma under 0.012. The test measures all of it.

**A box is for small things.** A topic card, an answer, a button, a note. A big container (a question, a formula card, a video list, a stepper, a topic on the revision board) is a **sheet**: `--nh-sheet`, which at night is half a step above the page inside a hairline, and what lies on it is `--nh-part`. A slab the size of the screen separates nothing and makes the page heavy. A question starts with a strip that says which paper it is from, in its topic's colour, or in plain ink in mixed practice and tests, where the topic is part of what is asked.

A small box inside a box is one step lighter: every direct part of a card, a question or a panel gets `--nh-panel` where it asks for `--nh-card` (one rule in `surfaces.css`), so nothing has to choose. Two deep is the limit.

| Token | Dark | Light | Holds |
|---|---|---|---|
| `--nh-canvas` | `#000000` | `#faf9f6` | the page, its bars, the rail |
| `--nh-well` | `#060709` | `#f1efea` | what is cut into a card: code, formulas, inputs, tab tracks, figure plates |
| `--nh-card` | `#0f1014` | `#ffffff` | a small card, a menu, a dialog |
| `--nh-panel` | `#191b21` | `#f5f4f0` | a part of a card: an answer row, a worked box |
| `--nh-hover` | `#23252d` | `#ebe9e4` | small controls only: a chip, a letter tile, a track, a menu row under the pointer. Never a card |
| `--nh-line`, `--nh-line-2` | `#292b35`, `#474b59` | `#dfdcd5`, `#aaa69e` | the hairline, and the same under the pointer |

## Depth

Depth is a recipe, never a new shadow or gradient:

- **A card** is `--nh-card` with `--nh-shadow`: a box with a hairline at night, a soft shadow on paper. Under the pointer, and for a menu, `--nh-lift`: the line brightens, the fill does not.
- **A row** to choose from, or a part of a card, is `--nh-panel` with `--nh-row`, and `--nh-row-on` under the pointer.
- **A well** is `--nh-well` with `--nh-cut`.
- **A solid button** is `background: var(--nh-solid), var(--nh-fill)`, words in `--nh-fill-ink`, with `--nh-key`. A quiet one is `--nh-hover` with
  `--nh-key-soft`. Pressed is `--nh-key-down`.
- **Chosen** is `--nh-accent-soft` with `--nh-pick`; a chip that is not chosen has no ring. The current tab of a row is `--nh-on`, never plain.
- **Verdicts** on an answer row are `--nh-emit`, `--nh-absorb`, `--nh-absorb-off` (right, wrong, wrong and passed over).

Hairlines go around containers: a card, a row, a well, a field, a button that stands alone. Tags, chips and tabs have none.

## Colour

Colour answers three questions, each in its own place. Never let one answer another's.

1. **What is this box?** Its role: a trap, a formula, an example. One meaning, one colour, the same in every subject and on every `/study/` page.
2. **Where am I?** The topic: `--nh-topic-1` to `-13`, one for each topic of the longest exam, so none repeats. It is on the topic's tile, its circle on the map, the drawing, edge and battery of its card, and its rings. On the topic's own page (`.nh-in-topic`) it also
   takes the place of cobalt: the open tab, the main button, links, the chosen language, the play button. A callout keeps the colour of its role there, so a formula is amber on every page. The test keeps all of them apart from every role and from each other.
3. **Whose page is this?** The subject: its jewel on the logo tile, its own mark, words and drawings. Never a tint over the page.

| Role | Token | Dark | Used for |
|---|---|---|---|
| Actions | `--nh-accent` as ink, `--nh-fill` as a solid button | `#6f97ff`, `#2f5ff0` | links, buttons, what is chosen, where you are |
| Lessons and tricks | `--nh-rule-c` | `#59c8fd` | lesson cards and links, ideas, exam tricks |
| Formulas | `--nh-formula` | `#f6c343` | formula cards, the rule to remember, the cheat sheet |
| Patterns and hints | `--nh-pattern` | `#ab8cff` | what papers ask, hints, how to spot it |
| Traps | `--nh-trap` | `#ff9646` | the usual mistake, 24h Panic |
| Examples and mastery | `--nh-example` | `#2dd4bf` | worked examples, and progress over a whole exam: bars and the ruler |
| Verdicts | `--nh-good`, `--nh-bad` | `#35d87c`, `#ff6259` | right, wrong and errors only, always with a mark and words |

- Cobalt as words or as a thin line is always `--nh-accent`; the deeper `--nh-fill` is only ever the body of a button.
- A callout sits on the faint wash of its role (`--nh-*-wash`, 6 to 10% over the card at night), has a hairline tinted with it, the inked edge and a title in words.
- **The way forward** (`Continue`, `Resume`) is `--nh-cta`: near-white on ink, near-black on paper.
- **A subject's jewel** is `accent` in `catalog.json`: `sapphire` PDSA, `amethyst` MLT, `jade` MAD 1, `ruby` MLF, `aquamarine` Java, `peridot` free. `data-accent` sets
  `--nh-jewel`, `--nh-jewel-fill`, `--nh-jewel-ink`. It is seen in three places: the figure plate and the `Open` button on the front page, and the small logo tile.
- **Terms of a formula** take `--nh-hue-1` to `-8`; a term has the same hue in the formula, in its line of explanation and in the figure.
- **Code** uses the `--nh-syn-*` set, in a well.
- Every text colour reaches 4.5:1 on all five surfaces. Body text is about 92% white, never pure white. No verdict is told by colour alone.

## Type

Source Serif 4 to read, Inter to act, JetBrains Mono for code, choice letters and numbers in a strip. Reading is 18/1.65, 17/1.6 on a phone, 66 characters a line. A lesson on a laptop is a fifth larger and stands in the middle of the page.
Seven sizes, `--nh-t1` to `--nh-t7`. Numbers that line up are tabular. The slanted serif is for `fig.` captions and formulas only: an `<i>` elsewhere stays
upright, which saves a 50 KB font. Capitals are for small labels.

## The same few doors

Every subject has the same pages under the same names, so a student learns the site once.

- **Top bar**: Learn, Practice, Revise, 24h Panic, Pinned, Videos. **Phone bar**: Learn, Videos, Practice, Revise, More, with write, guide, Start and search above.
- **Practice** is one page: the next question, my mistakes, a timed paper.
- **Revise** in the top bar has three pages: Cheatsheet & Traps, PYQ Proof, Study Plan. A page with more than one part shows the parts as tabs under its title. There is no print button: the site is read on a screen (a page printed from the browser still comes out light and whole). A subject with an Upsolve set has it as a fourth page.
- **Every line of a menu** has an icon, its name and, where the name is not enough, what is behind it.
- **A topic** has six tabs, seven with Upsolve: Overview, Lessons, Teacher mode, PYQs, Test, Revise (a topic with Upsolve problems has that tab right after PYQs). Each has its icon, except on a phone. Teacher mode is a board: one idea to a screen with everything on it at once, Back and Next above it (under the thumb on a phone); holding the answer back is a switch the student may turn on. No tabs inside a tab. The clips start folded on every tab where the student works.
- **A lesson in steps** (a section with a `flow`; the first one is in support vector machines) shows one idea to a screen: the lesson's name in one small line, a cell for each step, the step's title, its words, one picture or one question, and one button. "Read all" lays every step on one page for the student who skims, and is remembered. Everything else, from the word list to the clips, waits under one quiet "More". On a phone the bar at the bottom holds Back and Continue, and Submit while a question waits.
- **A wrong answer in a lesson in steps** says three things: why this answer is wrong, the one step that was missed, and "Try one like it". The full working is one tap below. Only the trap and the final answer wear a coloured box there; a choice keeps its mark, its words and a thin edge.
- **Upsolve** sits beside the past questions: a topic with problems has an Upsolve tab right after PYQs, and Revise holds the whole set. One quiet line at the end of a topic's PYQs leads there too. It shows one unseen problem at a time, with the exam it grew from and its twist named above it, a numbered strip that marks solved and missed, and two filters (topic, twist). A miss reads as in a lesson in steps, with one more line: the shortcut. What happens there moves no readiness number and is kept on this device only.
- **Revise in a topic** is one page. The topic's cheat cards come first, then the lookup, then folded parts: traps, things to remember, recall, every lesson in short.
- **24h Panic and PYQ Proof** belong to one exam. The title says which, and a switch opens the same page for the others (`examHead` in `engine/v1/core/topicmap.js`).
- **PYQ Proof** has four colours for how the newest paper relates to earlier ones: teal the same, violet a twist, orange two joined, grey new. None is a verdict, so none is green or red.
- An editor's mark (`[ADDED]`, `[SRC]`) is never shown to a student unless they ask for source tags.
- A long list shows its first six lines and says how many more there are.

## Icons and figures

- Inline SVG, `currentColor`, 1.5 to 2px strokes, sized in `em` so an icon sits on the words beside it. Never a text star, a text play sign or an emoji.
- Figures follow the rules in `CLAUDE.md`. Arrowheads take the colour of their line. The five `fig.` plates and captions on the front page are originals: sharpen
  the ink if needed, never redraw them, and keep their ground flat.
- What a paper printed as a picture is set as type, a table or an SVG drawing, so it follows the theme like every other line.
- A printed page is always the light set on white paper, whatever the theme on screen: the dark sets of `tokens.css` are for screens only.

## Signature touches

1. **The exam to scale**: a ruler on an exam's front page. Each topic is as wide as its past-paper marks, and fills as you get ready.
2. **Linked ink**: point at a term of a cheat-sheet formula, or at its line of explanation, and the rest step back. On the front page a node, bar or line of a plate
   does the same.
3. **The proof thread**: a worked method hangs on one line and closes with ∎.
4. **The inked edge**: the first 44px of a card's top line, 2px high, in the colour of its role. You know a trap from a formula before you read a word.
   On a topic's card the line runs the whole width, in the topic's colour.
5. **The battery**: how far a topic is, in twenty cells and a cap, with the percent beside it in figures. Any start lights one cell, and the last waits for the end. The ring on its left in the side list says the same at a glance.
6. **The drawing**: every topic has one engraved figure and every subject one scene, in ink lines with the topic's colour laid in flat (`shared/topic-art.js` holds the pen, `shared/art/<subject>.js` the drawings). It shows the idea, not an ornament, never copies an exam question, and nothing in it moves by itself: on a card one part lifts a little under the pointer.
7. **The cover**: the front page of a subject or an exam opens with five short strokes and a small label, the title over a pen line, the one next step as the only solid button, and the scene with a `fig.` caption.
8. **The lesson list**: one row for each lesson, with a dot for each past paper that asked it. A glance down the dots says what to read first.
9. **Quiet solving**: from the moment an option is picked until it is checked, the bar and the side list step back. The pointer or the keyboard brings them up at once.

There are nine. A tenth has to replace one.

## Motion

Hover: a solid button rises 1px. Press: 1px down, 120 ms. State: 120 to 200 ms, `--nh-ease`. Nothing loops, nothing moves on its own, and `prefers-reduced-motion` stops the rest.

## Phones

360 × 740 is a real size, not a fallback. Every tab of a page is in sight: on one line, or on two for the tabs of a topic, the exam bar is 56px, main targets are 44px, and nothing scrolls sideways except a wide
formula, table or number strip inside its own box.

## Do

- Ask for a recipe or a token. If none fits, change `tokens.css`, for both themes.
- Let one thing on a screen be the loudest.
- Separate with space first, then a surface, then a hairline.
- Look: `node tests/design_look.js` saves the main screens; `--all` adds the rest.

## Never

- A headlight, spotlight, aura, haze or blurred glass, on a page, a header or a plate. Tiny dots, as on squared paper, lie under the topic map and the drawings on the topic cards, and nowhere else.
- A blue-slate or brown card, or a surface dyed in any colour but the faint wash of a callout and the band behind a topic's drawing.
- A subject's own colour as a tint inside the subject, beyond the logo tile. One colour for a whole subject, or colour with no meaning.
- Topic colour on anything but a tile, a topic's drawing and its band, the edge of its card, a ring, a battery, slots, the dots of a lesson list, the cells of a lesson in steps, an open tab, the open row of the side list, or a topic's row on 24h Panic.
- A thick coloured stripe down one side of a box, or the same stripe on every item of a list. Two exceptions, each a 3px mark on the left that says which one it is: the row of doors on a home page (24h Panic, Pinned, Today), and the topics on 24h Panic, each in its topic's colour.
- Red or green for anything but wrong and right.
- An outline around a tag, a chip or a tab.
- Stripes, barcodes or a many-coloured strip as decoration.
- A floating button over content. The writing tools stay off the front page and study pages; the pass and share buttons stand at the foot of the page.
- A box inside a box inside a box, or two rings around one thing.
- Two solid buttons side by side in one part of a page, or a list of features on a card.
- A hex colour, a font or a shadow written outside `tokens.css`.
