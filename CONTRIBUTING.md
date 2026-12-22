# Contributing to NerdHub

Thank you for helping build free, open, visual study tools for learners!

## Content Policy (Important)

- **Original content only:** Submit only lessons, diagrams, explanations, and practice problems you authored yourself (licensed under **CC BY-SA 4.0**).
- **No past exam papers or scraped banks:** Do NOT open PRs containing copyrighted institutional exam papers, official answer keys, or problems copied from third-party websites.

## Local Setup

Use the Node version in `.node-version` and Python 3:

```sh
npm run build:oss
python3 -m http.server -d dist 8123 --bind 127.0.0.1
```

## Template 1: Adding an Original Lesson Section

For an Engine v1 subject under `tools/banks/<subject>-<exam>/`:

```json
{
  "id": "example-concept",
  "title": "Short, concrete lesson title",
  "plain": "One-sentence intuition before any formula.",
  "core": [
    { "t": "p", "md": "Explain the intuition first, using small numbers." },
    { "t": "co", "kind": "formula", "md": "State the formula and define every symbol." },
    { "t": "ex", "title": "Worked example", "problem": "Small original problem.", "steps": ["Step 1", "Step 2"], "ans": "Final answer" }
  ]
}
```

## Template 2: Adding an Original OPPE Problem (`oppe/bank.json`)

Every problem must be original and tagged `"source": "original:nerdhub-oss"`:

```json
{
  "id": "nh-pdsa-s01-q4",
  "set": 1,
  "number": 4,
  "title": "Problem title",
  "source": "original:nerdhub-oss",
  "statement": "Clear self-contained problem statement.",
  "input_format": "Line 1: ...",
  "output_format": "One line: ...",
  "sample_input": "...",
  "sample_output": "...",
  "topic": "Graphs",
  "pattern": "BFS / DFS",
  "hint": "One concrete nudge without giving away the code.",
  "extra": ["test input 2", "expected output 2"],
  "check": ["test input 3", "expected output 3"]
}
```

## Before Opening a PR

1. Run `npm run gate` and get a PASS. It needs no private files; rows that do say SKIP.
2. Confirm no third-party URLs, exam images, or private tokens were introduced.
3. For the lint row, install the linter once: `npm ci --prefix tools/lint`.
