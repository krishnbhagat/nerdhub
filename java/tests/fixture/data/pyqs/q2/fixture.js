/* Synthetic test fixture (no real past-paper content). */
APP.registerPack("q2", "fixture", {
  pyqs: [
    { id: "syn-1", exam: "Sample 2026", qno: "Q1", marks: 2, type: "MCQ", sub: "basics", stem: "What does 2 + 2 evaluate to?", options: ["3", "4", "5", "6"], key: [1], explain: "Synthetic arithmetic check." },
    { id: "syn-2", exam: "Sample 2026", qno: "Q2", marks: 2, type: "SA", sub: "basics", stem: "Compute 3 * 3.", num: { ans: 9, tol: 0 }, explain: "Synthetic short-answer check." }
  ]
});
