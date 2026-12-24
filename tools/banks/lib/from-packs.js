'use strict';
// Emit without the private sources: lessons (site.json) and worked solutions (the sidecar) can change while the bank does not.
// The committed packs already hold every graded question, so they stand in for the bank, but only when they are exactly what
// the emitter last wrote from this same bank. A change to a question, a key or a paper still needs the sources.
const { sha256 } = require('./hash');
const { loadPacks } = require('./check-emit');
const { typedPin } = require('./emit');
const { unescapeMinus } = require('./text');

const CHOICE = new Set(['MCQ', 'MSQ']);
/* what the emitter adds on top of a question; all of it is worked out again */
const ADDED = new Set(['tolerance', 'hints', 'sol', 'figure', 'optionFigures', 'sec']);

/** @returns {{built: object, sidecarRows: object[], recordOf: function(string, object): object}} the inputs of emitSite */
function packedSources({ bank, manifest, target }) {
  const no = (why) => { throw new Error(`${bank.id}: cannot emit from the packs: ${why}. Emit from the sources instead.`); };
  const emitted = target.emitted;
  if (!emitted) no('nothing was emitted yet');
  if (emitted.bankFp !== manifest.bankFp) no('the bank manifest has changed since the last emit');
  if (typedPin(target.typed).typedFp !== emitted.typedFp) no('typed.json has changed since the last emit');
  const texts = [];
  for (const [file, hash] of Object.entries(emitted.files)) {
    if (!target.exists(file) || sha256(target.read(file)) !== hash) no(`${file} is not what the emitter wrote`);
    if (file.startsWith('pyqs/')) texts.push([file, target.read(file)]);
  }
  const records = new Map(loadPacks(texts).flatMap((p) => p.pack.pyqs).map((r) => [r.id, JSON.parse(JSON.stringify(r))]));
  const graded = [], sidecarRows = [];
  for (const q of manifest.questions) {
    const r = records.get(q.id);
    if (!r) no(`question ${q.id} is in no pack`);
    graded.push({ id: q.id, type: r.type, ordinal: r.qno, marks: r.marks, stem: [r.stem, r.figureNote].filter(Boolean).join('\n'), options: (r.options || []).map((text) => ({ text })), ctx: { pattern: r.pattern } });
    sidecarRows.push(CHOICE.has(r.type) ? { id: q.id, answer_indices: r.key } : { id: q.id, answer: r.key });
  }
  const recordOf = (id, { conceptId, subId, tolerance, solution }) => {
    const was = records.get(id);
    /* a picture for each choice stands in place of its words, so the words cannot be brought back without the bank */
    if (was.optionFigures && !(solution && solution.optionFigures)) no(`question ${id} no longer has pictures for its choices`);
    const r = Object.fromEntries(Object.entries(was).filter(([k]) => !ADDED.has(k)));
    r.concept = conceptId;
    r.sub = subId;
    if (!CHOICE.has(r.type) && tolerance != null) r.tolerance = tolerance;
    if (solution) Object.assign(r, solution);
    if (r.sol && r.sol.stepUses) r.sol = { ...r.sol, stepUses: r.sol.stepUses.map((words) => words.map(unescapeMinus)) };
    return r;
  };
  return { built: { manifest, graded, parentBlocks: new Map() }, sidecarRows, recordOf };
}

module.exports = { packedSources };
