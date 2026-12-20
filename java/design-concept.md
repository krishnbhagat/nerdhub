# Design concept: "Stack & Heap"

Direction 1 of the topic spec (A3), kept 50/50 with the other NerdHub sites: the same navigation and study tools, its own look.

## Idea

A running Java program is boxes on a stack pointing at objects on a heap. Every screen draws that.

- **Stack = burgundy.** Names, static types, what you do.
- **Heap = slate.** Objects, dynamic types, what exists.
- **References are plain arrows.** Two arrows to one box is aliasing; a copied box is a deep copy.

## Colour tokens (`theme/tokens.css`)

| Token | Light | Dark |
|---|---|---|
| paper / card / sunk | `#F7F5F6` / `#FFFFFF` / `#EEE9EC` | `#0E1015` / `#151922` / `#1C212B` |
| ink | `#211A20` | `#E5E7EB` |
| muted | `#62565F` | `#9BA7B9` |
| stack (burgundy) | `#6E1F46` | `#E79AB8` |
| heap (slate) | `#35566E` | `#8FB8D3` |
| ok | `#2A6636` | `#7FCB8F` |
| err (always with ✗ or a word) | `#9A3A0A` | `#F2A071` |
| mark (highlighter) | `#FBE0CB` | `#4D331F` |
| dispatch (amber: the active step) | `#8A5000` | `#F4BC6A` |

`node tests/validate.js` computes the contrast of every text colour over paper, card and sunk in both themes and fails under 4.5:1.

## Type (three families, bundled in `vendor/fonts/`, SIL OFL)

- **Newsreader**: reading text, 18px / 1.7 (20px with A+), at most 70 characters a line.
- **Figtree**: headings and interface.
- **Fira Mono**: code, with ligatures off so `->`, `!=` and `==` print as typed.

## Shapes

- 2px corners, hairline rules. No gradients, glass or glow. The one shadow is under the glossary popover (rounded, 12px).
- Dark surfaces are a calm slate; bar, frame and summary-table outlines use `--edge-stack` / `--edge-heap`, which mix the accent into the hairline on dark.
- Cards are class boxes in three compartments: name, fields, methods.
- A question card is a stack frame: a burgundy top edge that turns green when it returns.

## Pieces

- **Home** is a two-column memory map. Left: the call stack of topics, bottom frame first to learn. Right: the selected topic as a heap object whose fields are its sub-topics. The hero draws `main` with two references to one shared object and one clone. On phones the map collapses to an outline.
- **Progress** is a column of operand slots filling from the bottom, one per lesson. No rings.
- **Callouts** are a margin marker with a mono tab. **Exam trap** and **Everyday analogy** are tinted boxes with a left accent and an uppercase label. **What if** is a frame with one value struck through and a new one beside it. **Contrast** is two frames joined by a bar naming the single difference. **When this breaks** is a dashed frame.
- **Visualizer stage** (`player`): step pill, drawn canvas, three readings, one narration, the backing state in a synced strip, and a timeline scrubber. Burgundy is the stack and the compile-time view, slate the heap and the erased view; the active items are filled with the highlighter and the active step is a dashed amber connector.
- **Mark**: two stacked bars and one square joined by an arrow.
- **Microcopy (labels only)**: "Push next", "Returned", "Still on the stack". Submit stays "Submit".
- **Motion**: on a correct answer the frame settles in 150 ms; nothing moves with reduced motion.

## Not shared with siblings

Not indigo, not cobalt on cream, not teal and vermilion with rings, not emerald on parchment. No font is shared with a sibling.
