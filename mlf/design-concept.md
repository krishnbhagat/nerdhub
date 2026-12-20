# MLF design concept: "The Transformation Plane" on parchment

**Idea.** MLF is linear algebra for ML: every topic is a matrix acting on a plane. The site draws that
action everywhere. What goes *in* (a vector, the unit circle, a basis) is solid emerald; what comes *out*
under the matrix is dashed plum. The one thing to notice on a page gets a yellow highlighter stroke, like
a margin note in a maths notebook. Calm, paper-first, no gradients, square 4px corners.

**Siblings it must not look like.** MLT is indigo `#4F46E5`, PDSA cobalt `#2f6fdf`, MAD 1 its own
request/response "Exchange" palette. MLF is the only green-on-parchment site in the hub.

## Palette

Contrast is the lowest text-on-surface ratio over paper, card, sunk, the soft accents and code (WCAG AA = 4.5).

| Token | Light | Dark | Role |
|---|---|---|---|
| paper | `#FAF9F5` warm parchment | `#0B0F11` calm slate | page |
| card | `#FFFFFF` | `#13191C` | cards, boxes |
| sunk | `#F1EFE7` | `#1B2327` | code, wells |
| ink | `#10201B` (16.0 on paper) | `#E5ECEA` (16.1) | body text |
| muted | `#4B635B` (6.2) | `#97A8A5` (7.8) | secondary text |
| accent / in | `#1B6B53` deep emerald (6.1) | `#5FD3A8` (10.4) | links, input, progress |
| soft accent | `#E6F3EE` | `#12291F` | selected, remember boxes |
| out | `#8A2D6B` plum | `#F09AD0` | output, focus ring |
| highlighter | `#F4D06F` (ink on it 11.3) | `#D9B44A` (ink on it 9.7) | formula boxes, `mark` |
| ok / err | `#1D6B3F` / `#A62B1F` | `#6CCB8E` / `#F59288` | right / wrong |

Every text colour above, plus the eight topic colours `--t1…t8`, clears 4.5:1 on every surface
(light minimum 5.1, dark minimum 6.2).

## Type (three bundled families, offline)

- **Source Serif 4**: reading text (`.prose`, lead lines). Bookish, clear numerals for maths.
- **Atkinson Hyperlegible**: interface, headings, buttons. Built for legibility; tells 1/l/I and 0/O apart.
- **JetBrains Mono**: code, matrices written inline, request lines.

KaTeX ships its own maths fonts; they are part of the maths renderer, not the site's type system.

## Brand mark and pictures

A tilted emerald grid (the plane after a shear) over a plum ellipse (the unit circle's image). The home
figure animates the unit circle and basis arrows under one 2 × 2 matrix. Each topic card carries a small
in/out picture of its idea (eigenvector line, SVD circle-to-ellipse, PCA fit line, descent path).

## Rules

- Emerald means input or "you are here"; plum means the result of applying something. Never swap them.
- Highlighter only for the one formula or fact to remember on a box, never for decoration.
- No shadows, no gradients, no rounded pills beyond the 4px radius. One exception: the floating glossary popover (12px corners, soft shadow), which matches MLT's card.
- Lesson key terms are bold with a dashed underline at first use. Exam trap (red) and everyday analogy (amber) callouts have a left accent and an uppercase label.
