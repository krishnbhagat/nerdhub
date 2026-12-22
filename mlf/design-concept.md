# MLF design concept: "The Transformation Plane" on parchment

**Idea.** MLF is linear algebra for ML: every topic is a matrix acting on a plane. The site draws that
action everywhere. What goes *in* (a vector, the unit circle, a basis) is solid emerald; what comes *out*
under the matrix is dashed plum. The one thing to notice on a page gets a yellow highlighter stroke, like
a margin note in a maths notebook. Calm, paper-first, no gradients, square 4px corners.

## Colour and type

Colours and type come from the shared design system (`assets/css/tokens.css`, with this site's older names mapped onto it in
`assets/css/subjects.css`): Source Serif 4 to read, Inter for the interface, JetBrains Mono for code. This site sets none of its own.

## Brand mark and pictures

A tilted emerald grid (the plane after a shear) over a plum ellipse (the unit circle's image). The home
figure animates the unit circle and basis arrows under one 2 × 2 matrix. Each topic card carries a small
in/out picture of its idea (eigenvector line, SVD circle-to-ellipse, PCA fit line, descent path).

## Rules

- Emerald means input or "you are here"; plum means the result of applying something. Never swap them.
- Highlighter only for the one formula or fact to remember on a box, never for decoration.
- No shadows, no gradients, no rounded pills beyond the 4px radius. One exception: the floating glossary popover (12px corners, soft shadow), which matches MLT's card.
- Lesson key terms are bold with a dashed underline at first use. Exam trap (red) and everyday analogy (amber) callouts have a left accent and an uppercase label.
