# Design system: grey boxes on true black, and colour with a job

At night a page is black. Small things that belong together lie in a neutral grey box on it, and big ones inside a thin line, so the eye finds the parts of a page before it reads a word. Colour is kept for what means something: what to press, what is a formula,
what is a trap. In the light theme the same page is ivory paper with soft shadows. Nothing glows in either.

`assets/css/tokens.css` sets every value named here and is the only file that may. `tests/design_tokens.test.js` holds the numbers.

## Surfaces

Neutral, with no hue (OKLCH chroma under 0.008). Each step is seen without its hairline, and the test measures it. In the light theme they are warm paper, with chroma under 0.012.

**Grey is for small things.** A topic card, an answer, a button, a note. A big container (a question, a formula card, a video list, a stepper, a topic on the revision board) is a **sheet**: `--nh-sheet`, which at night is the page's own black inside a hairline, and what lies on it is `--nh-part`. A slab of grey the size of the screen separates nothing and makes the page heavy. A question starts with a strip that says which paper it is from, in its topic's colour, or in grey in mixed practice and tests, where the topic is part of what is asked.

A small box inside a box is one step lighter: every direct part of a card, a question or a panel gets `--nh-panel` where it asks for `--nh-card` (one rule in `surfaces.css`), so nothing has to choose. Two deep is the limit.

| Token | Dark | Light | Holds |
|---|---|---|---|
| `--nh-canvas` | `#000000` | L 96.8 | the page, its bars, the rail |
| `--nh-well` | `#0b0b0d` | L 93.7 | what is cut into a card: code, formulas, inputs, tab tracks, figure plates |
| `--nh-card` | `#151518` | L 99.4 | a small card, a menu, a dialog |
| `--nh-panel` | `#1e1e22` | L 95.3 | a part of a card: an answer row, a worked box |
| `--nh-hover` | `#28282c` | L 92.8 | small controls only: a chip, a letter tile, a track, a menu row under the pointer. Never a card |
| `--nh-line`, `--nh-line-2` | `#2b2b30`, `#48484f` | | the hairline, and the same under the pointer |

## Depth

Depth is a recipe, never a new shadow or gradient:

- **A card** is `--nh-card` with `--nh-shadow`: a grey box with a hairline at night, a soft shadow on paper. Under the pointer, and for a menu, `--nh-lift`: the line brightens, the fill does not.
- **A row** to choose from, or a part of a card, is `--nh-panel` with `--nh-row`, and `--nh-row-on` under the pointer.
- **A well** is `--nh-well` with `--nh-cut`.
- **A solid button** is `background: var(--nh-solid), var(--nh-fill)`, words in `--nh-fill-ink`, with `--nh-key`. A quiet one is `--nh-hover` with
  `--nh-key-soft`. Pressed is `--nh-key-down`.
- **Chosen** is `--nh-accent-soft` with `--nh-pick`; a chip that is not chosen has no ring. The current tab of a row is `--nh-on`, never grey.
- **Verdicts** on an answer row are `--nh-emit`, `--nh-absorb`, `--nh-absorb-off` (right, wrong, wrong and passed over).

Hairlines go around containers: a card, a row, a well, a field, a button that stands alone. Tags, chips and tabs have none.

## Colour

Colour answers three questions, each in its own place. Never let one answer another's.

1. **What is this box?** Its role: a trap, a formula, an example. One meaning, one colour, the same in every subject and on every `/study/` page.
2. **Where am I?** The topic: `--nh-topic-1` to `-13`, one for each topic of the longest exam, so none repeats. It is on the topic's solid tile (its number or tag), the strip across the
   top of its card, its ring or slots, and the line under its open tab. Nowhere else: not on a button, a heading or a box inside a lesson. The test keeps all of them apart from every role
   and from each other.
3. **Whose page is this?** The subject: its jewel on the logo tile, its own mark, words and drawings. Never a tint over the page.

| Role | Token | Dark | Used for |
|---|---|---|---|
| Actions | `--nh-accent` as ink, `--nh-fill` as a solid button | `#648eff`, `#2f5ff0` | links, buttons, what is chosen, where you are |
| Lessons and tricks | `--nh-rule-c` | `#59c8fd` | lesson cards and links, ideas, exam tricks |
| Formulas | `--nh-formula` | `#f6c343` | formula cards, the rule to remember, the cheat sheet |
| Patterns and hints | `--nh-pattern` | `#ab8cff` | what papers ask, hints, how to spot it |
| Traps | `--nh-trap` | `#ff9646` | the usual mistake, 24h Panic |
| Examples and mastery | `--nh-example` | `#2dd4bf` | worked examples, and progress over a whole exam: bars, the ruler, the topic map |
| Verdicts | `--nh-good`, `--nh-bad` | `#35d87c`, `#ff6259` | right, wrong and errors only, always with a mark and words |

- Cobalt as words or as a thin line is always `--nh-accent`; the deeper `--nh-fill` is only ever the body of a button.
- A callout sits on the faint wash of its role (`--nh-*-wash`, 10% over the card at night), has a hairline tinted with it, the inked edge and a title in words.
- **The way forward** (`Continue`, `Resume`) is `--nh-cta`: near-white on black, near-black on paper.
- **A subject's jewel** is `accent` in `catalog.json`: `sapphire` PDSA, `amethyst` MLT, `jade` MAD 1, `ruby` MLF, `aquamarine` Java, `peridot` free. `data-accent` sets
  `--nh-jewel`, `--nh-jewel-fill`, `--nh-jewel-ink`. It is seen in three places: the figure plate and the `Open` button on the front page, and the small logo tile.
- **Terms of a formula** take `--nh-hue-1` to `-8`; a term has the same hue in the formula, in its line of explanation and in the figure.
- **Code** uses the `--nh-syn-*` set, in a well.
- Every text colour reaches 4.5:1 on all five surfaces. Body text is about 92% white, never pure white. No verdict is told by colour alone.

## Type

Source Serif 4 to read, Inter to act, JetBrains Mono for code, choice letters and numbers in a strip. Reading is 18/1.65, 17/1.6 on a phone, 66 characters a line.
Seven sizes, `--nh-t1` to `--nh-t7`. Numbers that line up are tabular. The slanted serif is for `fig.` captions and formulas only: an `<i>` elsewhere stays
upright, which saves a 50 KB font. Capitals are for small labels.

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

360 × 740 is a real size, not a fallback. Every tab of a page fits on one line, the exam bar is 56px, main targets are 44px, and nothing scrolls sideways except a wide
formula, table or number strip inside its own box.

## Do

- Ask for a recipe or a token. If none fits, change `tokens.css`, for both themes.
- Let one thing on a screen be the loudest.
- Separate with space first, then a surface, then a hairline.
- Look: `node tests/design_look.js` saves the main screens; `--all` adds the rest.

## Never

- A headlight, spotlight, aura, haze, blurred glass or dot grid, on a page, a header or a plate.
- A blue-slate or brown card, or a surface dyed in any colour but the faint wash of a callout and the strip on a topic's card.
- A subject's own colour as a tint inside the subject, beyond the logo tile. One colour for a whole subject, or colour with no meaning.
- Topic colour on anything but a tile, the strip of a card, a ring, slots or an open tab.
- A thick coloured stripe down one side of a box, or the same stripe on every item of a list.
- Red or green for anything but wrong and right.
- An outline around a tag, a chip or a tab.
- Stripes, barcodes or a many-coloured strip as decoration.
- A floating button over content. The writing tools stay off the front page and study pages; the pass and share buttons stand at the foot of the page.
- A box inside a box inside a box, or two rings around one thing.
- Two solid buttons side by side in one part of a page, or a list of features on a card.
- A hex colour, a font or a shadow written outside `tokens.css`.
