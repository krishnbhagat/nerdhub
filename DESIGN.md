# Design system: a midnight studio, lit from above

A page is a sheet of scientific notes on deep midnight obsidian, under one studio lamp. What stands up catches the light along its top edge; what is cut in
falls dark. Colour lives in the ink, in the one solid button, and in the light on a figure. In the light theme the same sheet is ivory paper.

`assets/css/tokens.css` sets every value named here and is the only file that may. `tests/design_tokens.test.js` holds the numbers.

## Surfaces

Five tiers of one blue-slate hue (OKLCH 262 to 278), never green, teal or brown. In the light theme they are warm paper, with chroma under 0.012.

| Token | Dark | Light | Holds |
|---|---|---|---|
| `--nh-canvas` | `#08090d` | L 96.8 | the page, the top bar |
| `--nh-well` | `#0a0c12` | L 93.7 | what is cut into a card: code, formulas, inputs, tab tracks, figure plates |
| `--nh-panel` | `#0e1118` | L 95.3 | the rail, and a part of a card: an answer choice, a worked box |
| `--nh-card` | `#141822` | L 99.4 | a card, a menu, a dialog |
| `--nh-hover` | `#1b2030` | L 92.8 | a quiet control, or what is under the pointer |

## Light

One lamp, straight above. Depth is a recipe, never a new shadow or gradient:

- **A card** is `background: var(--nh-sheen), var(--nh-card)` with `--nh-shadow`: a face lighter at the top, a line of light on the top edge, a soft shadow
  under it. A menu or dialog uses `--nh-lift`.
- **A solid button** is `background: var(--nh-solid), var(--nh-fill)`, words in `--nh-fill-ink`, with `--nh-key`. A quiet one is `--nh-hover` with
  `--nh-key-soft`. Pressed is `--nh-key-down`.
- **A well** is `--nh-well` with `--nh-cut`.
- **Chosen** is `--nh-accent-soft` with `--nh-pick`; not chosen (`--nh-pick-off`) has no ring. The current tab of a row is `--nh-on`, never grey.
- **Verdicts** are `--nh-emit`, `--nh-absorb`, `--nh-absorb-off` (right, wrong, wrong and passed over).
- **Light that falls on something** is allowed in four places only: `--nh-aura` over the front page's title, `--nh-head` over an exam's title, `--nh-lamp` on a
  figure plate, `--nh-call` across the Continue card. Each fades to nothing inside its own part.

No grey boxes: a card stands by its light, a part of a card by its tone, a list by its hairlines. An outline is for a field to type in, a checkbox, a choice that is
made, and focus.

## Colour

Colour sits in the foreground and always means something.

- **A subject's jewel** is `accent` in `catalog.json`: `sapphire` PDSA, `amethyst` MLT, `jade` MAD 1, `ruby` MLF, `aquamarine` Java, `peridot` free. `data-accent` on
  `<html>`, or on one card, changes `--nh-accent` (ink: links, focus, where you are, how far you are) and `--nh-fill` with `--nh-fill-ink` (the body of a solid button),
  and nothing else. Jewels are deep and saturated, never pastel.
- **The way forward** (`Continue`, `Resume`) is `--nh-cta`: near-white on obsidian, near-black on paper, the same in every subject.
- **Verdicts and callouts** have a deep wash, a 3px edge and a title in words: `good`, `bad`, `trap` (orange), `rule-c` (blue), `formula` (amber), `example` (emerald).
- **Terms of a formula** take `--nh-hue-1` to `-8`; a term has the same hue in the formula, in its line of explanation and in the figure.
- **Code** uses the `--nh-syn-*` set, in a well.
- Every text colour reaches 4.5:1 on all five surfaces. Body text is about 90% white, never pure white. No verdict is told by colour alone.

## Type

Source Serif 4 to read, Inter to act, JetBrains Mono for code, choice letters and numbers in a strip. Reading is 18/1.65, 17/1.6 on a phone, 66 characters a line.
Seven sizes, `--nh-t1` to `--nh-t7`. Numbers that line up are tabular. The slanted serif is for `fig.` captions and formulas only: an `<i>` elsewhere stays
upright, which saves a 50 KB font. Capitals are for small labels.

## Icons and figures

- Inline SVG, `currentColor`, 1.5 to 2px strokes, sized in `em` so an icon sits on the words beside it. Never a text star, a text play sign or an emoji.
- Figures follow the rules in `CLAUDE.md`. Arrowheads take the colour of their line. The five `fig.` plates and captions on the front page are originals: sharpen
  the ink or the light if needed, never redraw them.
- A black-and-white exam picture lies on the card as ink. A coloured one keeps its white paper.

## Signature touches

1. **The exam to scale**: a ruler on an exam's front page. Each topic is as wide as its past-paper marks, and fills as you get ready.
2. **Linked ink**: point at one term of a cheat-sheet formula and the other terms step back.
3. **The proof thread**: a worked method hangs on one line and closes with ∎.

There are three. A fourth has to replace one.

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

- A background, sidebar or card dyed in the subject's colour.
- A halo around a control, blurred glass, or light and gradients outside the recipes above.
- A grey outline around a control, a tag or a part of a card.
- Stripes, barcodes or a many-coloured strip as decoration.
- A floating button over content. The writing tools stay off the front page and study pages; the pass and share buttons stand at the foot of the page.
- A box inside a box inside a box, or two rings around one thing.
- Two solid buttons side by side in one part of a page, or a list of features on a card.
- A hex colour, a font or a shadow written outside `tokens.css`.
