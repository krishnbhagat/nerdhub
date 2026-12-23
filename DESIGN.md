# Design system: a calm notebook and a highlighter

At night a page is soft ink, dark and a little blue, never pure black: white words on pure black tire the eyes, and boxes on it look cut out. By day it is ivory paper. Small things that belong together lie in a box one step lighter
than the page, and big ones on a sheet, so the eye finds the parts of a page before it reads a word. One highlighter colour says which topic this is. Every other colour is kept for what means something: a formula, a trap, right, wrong. Nothing glows.

Every screen answers four things without a search: what am I studying, how far am I, what is next, and where do I go back to it. A choice that does not help with one of them is left out. A part is built once and used by every subject:
the topic map, the topic card, the readiness panel (`engine/v1/core/topicmap.js`, `assets/css/topic.css`). A subject is told apart by its logo, its jewel and its own small drawings, never by another layout.

`assets/css/tokens.css` sets every value named here and is the only file that may. `tests/design_tokens.test.js` holds the numbers.

## Surfaces

At night a dark ink (OKLCH hue 255 to 275, chroma 0.008 to 0.03), each step about 1.1:1 on the one before, so a box is seen without its hairline and never as a slab. In the light theme they are warm paper, with chroma under 0.012. The test measures all of it.

**A box is for small things.** A topic card, an answer, a button, a note. A big container (a question, a formula card, a video list, a stepper, a topic on the revision board) is a **sheet**: `--nh-sheet`, which at night is half a step above the page inside a hairline, and what lies on it is `--nh-part`. A slab the size of the screen separates nothing and makes the page heavy. A question starts with a strip that says which paper it is from, in its topic's colour, or in plain ink in mixed practice and tests, where the topic is part of what is asked.

A small box inside a box is one step lighter: every direct part of a card, a question or a panel gets `--nh-panel` where it asks for `--nh-card` (one rule in `surfaces.css`), so nothing has to choose. Two deep is the limit.

| Token | Dark | Light | Holds |
|---|---|---|---|
| `--nh-canvas` | `#0d1017` | L 96.8 | the page, its bars, the rail |
| `--nh-well` | `#090b10` | L 93.7 | what is cut into a card: code, formulas, inputs, tab tracks, figure plates |
| `--nh-card` | `#161b25` | L 99.4 | a small card, a menu, a dialog |
| `--nh-panel` | `#1d232f` | L 95.3 | a part of a card: an answer row, a worked box |
| `--nh-hover` | `#262d3b` | L 92.8 | small controls only: a chip, a letter tile, a track, a menu row under the pointer. Never a card |
| `--nh-line`, `--nh-line-2` | `#293040`, `#444d60` | | the hairline, and the same under the pointer |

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
2. **Where am I?** The topic: `--nh-topic-1` to `-13`, one for each topic of the longest exam, so none repeats. It is on the topic's tile, its circle on the map, the strip of its card and its rings. On the topic's own page (`.nh-in-topic`) it also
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

Source Serif 4 to read, Inter to act, JetBrains Mono for code, choice letters and numbers in a strip. Reading is 18/1.65, 17/1.6 on a phone, 66 characters a line.
Seven sizes, `--nh-t1` to `--nh-t7`. Numbers that line up are tabular. The slanted serif is for `fig.` captions and formulas only: an `<i>` elsewhere stays
upright, which saves a 50 KB font. Capitals are for small labels.

## The same few doors

Every subject has the same pages under the same names, so a student learns the site once.

- **Top bar**: Learn, Practice, Revise, 24h Panic, Pinned, Videos. **Phone bar**: Learn, Videos, Practice, Revise, More, with write, guide, Start and search above.
- **Practice** is one page: the next question, my mistakes, a timed paper.
- **Revise** in the top bar has three pages: Cheatsheet & Traps, PYQ Proof, Study Plan. A page with more than one part shows the parts as tabs under its title. There is no print button: the site is read on a screen.
- **Every line of a menu** has an icon, its name and, where the name is not enough, what is behind it.
- **A topic** has six tabs: Overview, Lessons, Teacher mode, PYQs, Test, Revise. Each has its icon, except on a phone. No tabs inside a tab. The clips start folded on every tab where the student works.
- **Revise in a topic** is one page. The topic's cheat cards come first, then the lookup, then folded parts: traps, things to remember, recall, every lesson in short.
- **24h Panic and PYQ Proof** belong to one exam. The title says which, and a switch opens the same page for the others (`examHead` in `engine/v1/core/topicmap.js`).
- **PYQ Proof** has four colours for how the newest paper relates to earlier ones: teal the same, violet a twist, orange two joined, grey new. None is a verdict, so none is green or red.
- An editor's mark (`[ADDED]`, `[SRC]`) is never shown to a student unless they ask for source tags.
- A long list shows its first six lines and says how many more there are.

## Icons and figures

- Inline SVG, `currentColor`, 1.5 to 2px strokes, sized in `em` so an icon sits on the words beside it. Never a text star, a text play sign or an emoji.
- Figures follow the rules in `CLAUDE.md`. Arrowheads take the colour of their line. The five `fig.` plates and captions on the front page are originals: sharpen
  the ink if needed, never redraw them, and keep their ground flat.
- A black-and-white exam picture lies on the card as ink. A coloured one keeps its white paper.
- A printed page is always the light set on white paper, whatever the theme on screen: the dark sets of `tokens.css` are for screens only.

## Signature touches

1. **The exam to scale**: a ruler on an exam's front page. Each topic is as wide as its past-paper marks, and fills as you get ready.
2. **Linked ink**: point at a term of a cheat-sheet formula, or at its line of explanation, and the rest step back. On the front page a node, bar or line of a plate
   does the same.
3. **The proof thread**: a worked method hangs on one line and closes with ∎.
4. **The inked edge**: the first 44px of a card's top line, 2px high, in the colour of its role. You know a trap from a formula before you read a word.
   Topic cards have none: an edge that is the same on every card says nothing.
5. **The filling strip**: the top of a topic's card is a tint of its colour (`--nh-strip`) that grows stronger from the left as the topic is learnt. The share stands on it in words.

There are five. A sixth has to replace one.

## Motion

Hover: a solid button rises 1px. Press: 1px down, 120 ms. State: 120 to 200 ms, `--nh-ease`. Nothing loops, nothing moves on its own, and `prefers-reduced-motion` stops the rest.

## Phones

360 × 740 is a real size, not a fallback. Every tab of a page is in sight: on one line, or on two for the six tabs of a topic, the exam bar is 56px, main targets are 44px, and nothing scrolls sideways except a wide
formula, table or number strip inside its own box.

## Do

- Ask for a recipe or a token. If none fits, change `tokens.css`, for both themes.
- Let one thing on a screen be the loudest.
- Separate with space first, then a surface, then a hairline.
- Look: `node tests/design_look.js` saves the main screens; `--all` adds the rest.

## Never

- A headlight, spotlight, aura, haze or blurred glass, on a page, a header or a plate. Tiny dots, as on squared paper, lie under the topic map and nowhere else.
- A blue-slate or brown card, or a surface dyed in any colour but the faint wash of a callout and the strip on a topic's card.
- A subject's own colour as a tint inside the subject, beyond the logo tile. One colour for a whole subject, or colour with no meaning.
- Topic colour on anything but a tile, the strip of a card, a ring, slots, an open tab, the open row of the side list, or a topic's row on 24h Panic.
- A thick coloured stripe down one side of a box, or the same stripe on every item of a list. Two exceptions, each a 3px mark on the left that says which one it is: the row of doors on a home page (24h Panic, Pinned, Today), and the topics on 24h Panic, each in its topic's colour.
- Red or green for anything but wrong and right.
- An outline around a tag, a chip or a tab.
- Stripes, barcodes or a many-coloured strip as decoration.
- A floating button over content. The writing tools stay off the front page and study pages; the pass and share buttons stand at the foot of the page.
- A box inside a box inside a box, or two rings around one thing.
- Two solid buttons side by side in one part of a page, or a list of features on a card.
- A hex colour, a font or a shadow written outside `tokens.css`.
