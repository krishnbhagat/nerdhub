"use strict";
/* The AI doubt helper: what the model is told (ai/tutorPrompt.js), where the card offers it (surfaces/_qcard.js), and that the live
 * headers let the page reach the providers. Nothing here makes a request. */
const test = require("node:test");
const assert = require("node:assert/strict");
const fs = require("node:fs");
const path = require("node:path");
const T = require("../ai/tutorPrompt.js");
const Q = require("../core/quiz.js");
const R = require("../core/render.js");
const C = require("../surfaces/_qcard.js");

const solved = {
  uid: "e1:7", type: "MCQ", stem: "STEM what is $2+2$?", options: ["OPT-three", "OPT-four", "OPT-five", "OPT-six"], key: [1], marks: 2,
  sol: {
    idea: "IDEA count up", steps: ["STEP-one start at $2$", "STEP-two add $2$"], trap: "TRAP adding once", rule: "RULE $a+b=b+a$",
    optionNotes: { A: { why: "WHY-A one short", cause: "CAUSE-A stopped early" }, C: "WHY-C one over" },
    keyNote: { official: "KEY-OFFICIAL says four", verified: "KEY-MATHS says four too", why: "KEY-WHY wording" }
  }
};
const unsolved = { uid: "e1:8", type: "MCQ", stem: "STEM bare", options: ["w", "x", "y", "z"], key: "C" };
const typed = { uid: "e1:9", type: "SA", stem: "STEM type it", key: ["0.5"] };

/* where on screen the option from the bank's position `orig` sits, with this seed */
const at = (q, seed, orig) => Q.present(q, seed).displayOf(orig);
const letter = (q, seed, orig) => Q.present(q, seed).letterOf(orig);
const section = (prompt, name) => (prompt.split("\n\n").find(s => s.startsWith(name + "\n")) || "").slice(name.length + 1);

test("where no choice listed is right, the tutor is told so and picks none", () => {
  const none = { ...solved, sol: { ...solved.sol, keyNote: { ...solved.sol.keyNote, answer: [] } } };
  const p = T.system(none, { seed: "3", picked: [], language: "English" });
  assert.match(p, /None of the options listed is right/); assert.match(p, /this question is not counted/);
  assert.doesNotMatch(T.system({ ...none, sol: { ...none.sol, keyNote: { ...none.sol.keyNote, answer: [2] } } }, { seed: "3", picked: [], language: "English" }), /None of the options listed is right/);
});
test("a solved question is grounded in the stem, the options, the key and every part of our solution", () => {
  const p = T.system(solved, { seed: "3", picked: [], language: "English" });
  for (const bit of ["STEM what is $2+2$?", "OPT-three", "OPT-four", "OPT-five", "OPT-six", "IDEA count up", "1. STEP-one start at $2$", "2. STEP-two add $2$",
    "TRAP adding once", "RULE $a+b=b+a$", "WHY-A one short", "CAUSE-A stopped early", "WHY-C one over", "KEY-OFFICIAL says four", "KEY-MATHS says four too", "KEY-WHY wording"]) assert.ok(p.includes(bit), "missing " + bit);
  assert.equal(section(p, "OFFICIAL ANSWER"), letter(solved, "3", 1));
  assert.match(p, /do not contradict it/);
  assert.match(p, /Never tell the student that a different answer is correct/);
  assert.match(p, /marking follows the official key/);
  assert.ok(!/No worked solution has been written/.test(p));
});

test("options and the notes about them carry the letters the student sees, whatever the shuffle", () => {
  for (const seed of ["0", "1", "2", "3", "4", "5"]) {
    const p = T.system(solved, { seed });
    assert.ok(section(p, "OPTIONS").split("\n").includes(letter(solved, seed, 0) + ". OPT-three"), "options, seed " + seed);
    assert.ok(section(p, "VERIFIED WORKED SOLUTION").includes(letter(solved, seed, 0) + ": WHY-A one short"), "notes, seed " + seed);
  }
});

test("a question with no worked solution says so, and asks for honest working towards the official answer", () => {
  const p = T.system(unsolved, { seed: "1" });
  assert.match(p, /No worked solution has been written for this question yet/);
  assert.match(p, /say so plainly instead of forcing it/);
  assert.ok(!p.includes("VERIFIED WORKED SOLUTION") && !p.includes("KEY NOTE"));
  assert.equal(section(p, "OFFICIAL ANSWER"), letter(unsolved, "1", 2));
  assert.equal(T.hasSolution(unsolved), false);
  assert.equal(T.hasSolution(solved), true);
});

test("a question with no official key is never presented as certain", () => {
  const p = T.system({ uid: "e1:10", type: "MCQ", tag: "[FLAG]", stem: "s", options: ["a", "b"] }, { seed: "1", picked: [0] });
  assert.match(p, /missing or disputed/);
  assert.equal(section(p, "OFFICIAL ANSWER"), "Not available.");
  assert.ok(!/WRONG|\(correct\)/.test(section(p, "STUDENT'S ANSWER")));
});

test("the student's own pick is included, and marked when it is wrong", () => {
  const wrong = T.system(solved, { seed: "3", picked: [at(solved, "3", 2)] });
  assert.ok(section(wrong, "STUDENT'S ANSWER").startsWith(letter(solved, "3", 2) + " (WRONG"));
  const right = T.system(solved, { seed: "3", picked: [at(solved, "3", 1)] });
  assert.equal(section(right, "STUDENT'S ANSWER"), letter(solved, "3", 1) + " (correct)");
  assert.equal(section(T.system(solved, { seed: "3" }), "STUDENT'S ANSWER"), "They have not answered it.");
  assert.equal(T.answerOf(solved, { seed: "3", picked: [at(solved, "3", 2)] }).wrong, true);
  assert.equal(T.answerOf(solved, { seed: "3", picked: [at(solved, "3", 1)] }).wrong, false);
  assert.equal(T.answerOf(solved, { seed: "3" }).wrong, false);
});

test("typed and multiple-select answers are described too", () => {
  assert.ok(section(T.system(typed, { text: "7" }), "STUDENT'S ANSWER").startsWith("7 (WRONG"));
  assert.equal(section(T.system(typed, { text: ".50" }), "STUDENT'S ANSWER"), ".50 (correct)");
  assert.equal(section(T.system(typed, {}), "OFFICIAL ANSWER"), "0.5");
  assert.ok(!T.system(typed, {}).includes("\n\nOPTIONS\n"));
  const msq = { uid: "e1:11", type: "MSQ", stem: "s", options: ["a", "b", "c"], key: [0, 2] };
  const part = T.answerOf(msq, { seed: "1", picked: [at(msq, "1", 0)] });
  assert.equal(part.wrong, true, "only some of the right options is not right yet");
  assert.match(T.system(msq, { seed: "1" }), /More than one option can be correct/);
});

test("a shared passage and a figure given in words go with the question; an unseen picture is admitted", () => {
  const p = T.system(Object.assign({}, unsolved, { parent: { text: "PASSAGE text", figureNote: "PASSAGE picture" }, figureNote: "FIGURE in words" }), {});
  for (const bit of ["PASSAGE text", "PASSAGE picture", "FIGURE in words"]) assert.ok(p.includes(bit), bit);
  assert.match(T.system(Object.assign({}, unsolved, { figure: "<svg></svg>" }), {}), /a picture that you cannot see/);
});

test("every language has its own instruction, English is the default, and formulas and exam terms stay in English", () => {
  assert.deepEqual(T.LANGUAGES, ["English", "Hinglish", "Hindi", "Tamil", "Tanglish", "Telugu", "Malayalam", "Kannada", "Bengali", "Marathi", "Auto"]);
  const seen = new Set();
  for (const name of T.LANGUAGES) {
    const part = section(T.system(unsolved, { language: name }), "LANGUAGE");
    if (name !== "Auto") assert.ok(part.includes(name), name);
    assert.match(part, /keep formulas, symbols, code and LaTeX unchanged/);
    assert.match(part, /official exam terms .* in English/);
    seen.add(part);
  }
  assert.equal(seen.size, T.LANGUAGES.length);
  assert.match(section(T.system(unsolved, { language: "Auto" }), "LANGUAGE"), /the language and script the student writes in/);
  for (const none of [undefined, "", "Klingon", "toString", "__proto__"]) assert.match(section(T.system(unsolved, { language: none }), "LANGUAGE"), /^Reply in simple English\./, String(none));
});

test("four ready-made questions; the one about their option only after a wrong answer", () => {
  assert.deepEqual(T.chips(true).map(c => c.text), ["Why was my option wrong?", "Break down a step simply", "Give 1 tiny numeric example", "What's the usual exam trap?"]);
  assert.deepEqual(T.chips(false).map(c => c.text), T.chips(true).slice(1).map(c => c.text));
});

test("a thread goes to the provider as alternating turns ending with the new question", () => {
  assert.deepEqual(T.messages([{ ask: "a", reply: "b" }], "c"), [{ role: "user", content: "a" }, { role: "assistant", content: "b" }, { role: "user", content: "c" }]);
  assert.deepEqual(T.messages([], "c"), [{ role: "user", content: "c" }]);
});

test("a reply is made ready for the renderer: maths in $, no fake source badges, and nothing in it can become markup", () => {
  const html = R.rich(T.replyText("# Step\nSo \\(x^2\\) is\n\\[\ny = x\n\\]\n[SRC] <img src=x onerror=alert(1)> [go](javascript:alert(1))"));
  assert.ok(html.includes("<h4>Step</h4>"), html);
  assert.ok(html.includes("$x^2$") && html.includes('<div class="nh-dm">$$y = x$$</div>'), html);
  assert.ok(!html.includes("nh-badge") && !html.includes("<img") && !/<a[\s>]/.test(html), html);
  assert.equal(T.replyText("`\\(kept\\)` and ```\n\\[kept\\]\n```"), "`\\(kept\\)` and ```\n\\[kept\\]\n```");
  assert.ok(!R.rich(T.replyText("a " + "9 b")).includes("undefined"));
});

/* ---------- the button on the card ---------- */
const done = () => Object.assign(C.newState(), { phase: "done", tried: true, res: { verdict: "incorrect" } });
const doubt = () => {};

test("the card offers help only once the answer is out, in words that match what is written below", () => {
  assert.ok(C.html(solved, done(), { seed: "1", doubt }).includes("Still have a doubt? Ask AI</button>"));
  const bare = C.html(unsolved, done(), { seed: "1", doubt });
  assert.ok(bare.includes("Ask AI about this question</button>"));
  assert.ok(bare.indexOf("not written yet") < bare.indexOf('data-act="doubt"'), "below the official key");
  const html = C.html(solved, done(), { seed: "1", doubt });
  assert.ok(html.indexOf("The rule") < html.indexOf('data-act="doubt"'), "below the worked solution");
  assert.ok(!C.html(solved, C.newState(), { seed: "1", doubt }).includes('data-act="doubt"'), "not before an answer");
  assert.ok(!C.html(solved, C.newState(), { seed: "1", doubt, mode: "mock" }).includes('data-act="doubt"'), "not in a running mock");
  assert.ok(!C.html(solved, done(), { seed: "1" }).includes('data-act="doubt"'), "not on a page with no helper");
});

test("what the card hands over is the answer that was actually given", () => {
  assert.deepEqual(C.answered(C.newState()), { picked: [], text: "" });
  assert.deepEqual(C.answered(Object.assign(C.newState(), { picked: [2], shown: true, phase: "done" })), { picked: [], text: "" }, "ticked, never submitted");
  assert.deepEqual(C.answered(Object.assign(done(), { picked: [2] })), { picked: [2], text: "" });
  assert.deepEqual(C.answered(Object.assign(done(), { attempt: 2, shown: true, picked: [], lastPick: [3], lastText: "" })), { picked: [3], text: "" }, "the first try, when the solution was opened instead of a second");
});

/* ---------- the live site ---------- */
test("no header rule that covers the study pages stops them reaching the AI providers", async () => {
  const { PROVIDERS } = await import("../../../shared/ai/llmClient.js");
  const blocks = fs.readFileSync(path.resolve(__dirname, "../../../_headers"), "utf8").split("\n").filter(l => !/^\s*#/.test(l)).join("\n").split(/\n(?=\S)/);
  const covering = blocks.filter(b => { const where = b.split("\n")[0].trim(); return where === "/*" || (where.startsWith("/") && !where.startsWith("/admin")); });
  assert.ok(covering.length >= 1, "the site-wide rule was found");
  for (const block of covering) for (const line of block.split("\n").filter(l => /^\s*Content-Security-Policy:/.test(l))) {
    const policy = Object.fromEntries(line.slice(line.indexOf(":") + 1).split(";").map(d => d.trim().split(/\s+/)).map(([n, ...v]) => [n, v]));
    const connect = policy["connect-src"] || policy["default-src"];
    if (connect) for (const p of Object.values(PROVIDERS)) assert.ok(connect.includes("https://" + p.host), block.split("\n")[0] + " blocks " + p.host);
  }
});
