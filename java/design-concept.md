# Design concept: "Stack & Heap"

Direction 1 of the topic spec (A3), kept 50/50 with the other NerdHub sites: the same navigation and study tools, its own look.

## Idea

A running Java program is boxes on a stack pointing at objects on a heap. Every screen draws that.

- **Stack = burgundy.** Names, static types, what you do.
- **Heap = slate.** Objects, dynamic types, what exists.
- **References are plain arrows.** Two arrows to one box is aliasing; a copied box is a deep copy.

## Colour and type

Colours and type come from the shared design system (`assets/css/tokens.css`, with this site's older names mapped onto it in
`assets/css/subjects.css`): Source Serif 4 to read, Inter for the interface, JetBrains Mono for code. This site sets none of its own.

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
