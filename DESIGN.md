# Design system: a darkroom monograph, printed by a precision instrument

A page is a sheet of scientific notes on matte obsidian. The page itself is silent; the ink on it carries the meaning. Controls feel machined: a
hairline of light along the top edge, a short travel when pressed. In the light theme the same sheet is editorial paper.

`assets/css/tokens.css` sets every value named here and is the only file that may. `tests/design_tokens.test.js` holds the numbers.

## Surfaces

Four tiers and a hover state, barely warm (OKLCH hue 70), 3 to 5 points of lightness apart. Chroma never passes 0.012, and falls as a surface rises.

| Token | Dark | Light | Holds |
|---|---|---|---|
| `--nh-well` | L 12.8 | L 93.8 | what is cut into the page: code, formulas, inputs, tab tracks, figure plates |
| `--nh-canvas` | L 16.2 | L 96.8 | the page, the top bar, the rail |
| `--nh-panel` | L 19.6 | L 95.3 | a part of a card: an answer choice, a worked box |
| `--nh-card` | L 23.2 | L 99.4 | a card, a menu, a dialog |
| `--nh-hover` | L 27.6 | L 92.8 | under the pointer, or chosen |

Depth is a recipe, never a new shadow: `--nh-shadow` (a card), `--nh-lift` (a menu or dialog), `--nh-key` / `--nh-key-soft` / `--nh-key-down` (a control:
solid, quiet, pressed), `--nh-pick` / `--nh-pick-off` (chosen, not chosen), `--nh-emit` / `--nh-absorb` / `--nh-absorb-off` (right, wrong, wrong and passed over).
One lamp, straight above. A shadow is neutral, short and below.

## Colour

Colour is ink. It sits in the foreground and always means something.

- **A subject's jewel** is `accent` in `catalog.json`: `sapphire` PDSA, `amethyst` MLT, `jade` MAD 1, `orchid` MLF, `aquamarine` Java, `peridot` free. `data-accent` on
  `<html>`, or on one card, changes `--nh-accent` and nothing else. It marks where you are, how far you are, focus, links and the one main action of a page.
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
  the ink if needed, never redraw them.
- A black-and-white exam picture lies on the card as ink. A coloured one keeps its white paper.

## Signature touches

1. **The exam to scale**: a ruler on an exam's front page. Each topic is as wide as its past-paper marks, and fills as you get ready.
2. **Linked ink**: point at one term of a cheat-sheet formula and the other terms step back.
3. **The proof thread**: a worked method hangs on one line and closes with ∎.

There are three. A fourth has to replace one.

## Motion

Press: 1px down, 120 ms. State: 120 to 200 ms, `--nh-ease`. Nothing loops, nothing moves on its own, and `prefers-reduced-motion` stops the rest.

## Phones

360 × 740 is a real size, not a fallback. Every tab of a page fits on one line, the exam bar is 56px, main targets are 44px, and nothing scrolls sideways except a wide
formula, table or number strip inside its own box.

## Do

- Ask for a recipe or a token. If none fits, change `tokens.css`, for both themes.
- Let one thing on a screen be the loudest.
- Separate with space first, then a hairline, then a surface.
- Look: `node tests/design_look.js` saves the main screens; `--all` adds the rest.

## Never

- A background, sidebar or card dyed in the subject's colour.
- A coloured glow, a gradient background, blurred glass.
- Stripes, barcodes or a many-coloured strip as decoration.
- A floating button over content. The writing tools stay off the front page and study pages; the pass and share buttons stand at the foot of the page.
- A box inside a box inside a box, or two rings around one thing.
- A row of identical accent buttons, or a list of features on a card.
- A hex colour, a font or a shadow written outside `tokens.css`.
