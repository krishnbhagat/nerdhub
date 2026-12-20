'use strict';
// Validates the committed outputs on their own, with no access to the private source files. This is what CI runs.
const { issue } = require('./errors');
const { bankFingerprint } = require('./hash');
const { compareDropped } = require('./dropped');
const { letterOf } = require('./text');

const FP = /^[0-9a-f]{16}$/;
const DATE = { given: /^\d{4}-\d{2}-\d{2}$/, 'day-missing': /^\d{4}-\d{2}$/ };

function checkQuestion(q, m, parentIds, shipped, issues) {
  const at = q.uid;
  const bad = (code, msg) => issues.push(issue(code, `${at}: ${msg}`, { id: q.id }));
  if (q.uid !== `${m.exam}:${q.id}`) bad('BAD_UID', 'uid is not <exam>:<id>');
  if (!FP.test(q.fp)) bad('BAD_FP', `fingerprint "${q.fp}"`);
  if (!['SA', 'MCQ', 'MSQ'].includes(q.type)) bad('UNKNOWN_TYPE', `type ${q.type}`);
  if (!(q.marks > 0)) bad('BAD_MARKS', `marks ${q.marks}`);
  if (!m.topics[q.topic] || !m.subtopics[q.subtopic] || m.subtopics[q.subtopic].topic !== q.topic) bad('BAD_SECTION', 'topic or subtopic index');
  if (q.kind === 'child' ? !parentIds.has(q.parentId) : q.kind !== 'question' || q.parentId !== null) bad('BAD_PARENT', `kind ${q.kind}, parent ${q.parentId}`);
  if (!shipped.has(q.paper)) bad('PAPER_NOT_SHIPPED', `paper "${q.paper}"`);
  if (!DATE[q.paperDateStatus] || !DATE[q.paperDateStatus].test(q.paperDate)) bad('BAD_DATE', `${q.paperDate} / ${q.paperDateStatus}`);
  if (!['SRC', 'DERIVED', 'FLAG'].includes(q.key.tag)) bad('BAD_KEY', `tag ${q.key.tag}`);
  if (q.type === 'SA') {
    if (q.optionsCount !== 0 || q.key.indices !== null || !(q.key.accepted >= 1)) bad('BAD_KEY', 'short-answer record has options or no accepted answer');
    return;
  }
  const idx = q.key.indices;
  if (q.optionsCount < 2) bad('OPTIONS_LT2', `${q.optionsCount} option(s)`);
  const ok = Array.isArray(idx) && idx.length >= 1 && new Set(idx).size === idx.length && idx.every((x) => Number.isInteger(x) && x >= 0 && x < q.optionsCount);
  if (!ok || (q.type === 'MCQ' && idx.length !== 1)) bad('BAD_KEY', `answer indices ${JSON.stringify(idx)} for ${q.optionsCount} options (${idx && idx.map(letterOf)})`);
}

function checkCommitted({ manifest: m, dropped, decisions }) {
  const issues = [];
  const warnings = [];
  const fail = (code, msg, extra) => issues.push(issue(code, msg, extra));
  if (m.schema !== 1) return { issues: [issue('MANIFEST_SHAPE', `unknown manifest schema ${m.schema}`)], warnings };
  for (const k of ['bank', 'subject', 'exam', 'sources', 'shippedPapers', 'counts', 'bankFp', 'dropped', 'topics', 'subtopics', 'parents', 'questions']) {
    if (!(k in m)) fail('MANIFEST_SHAPE', `manifest is missing "${k}"`);
  }
  if (issues.length) return { issues, warnings };

  const ids = new Set();
  const uids = new Set();
  for (const p of m.parents) {
    if (ids.has(p.id)) fail('DUPLICATE_ID', `parent ${p.id} listed twice`, { id: p.id });
    ids.add(p.id);
    if (!FP.test(p.fp)) fail('BAD_FP', `parent ${p.id}: fingerprint "${p.fp}"`, { id: p.id });
  }
  const parentIds = new Set(m.parents.map((p) => p.id));
  const shipped = new Set(m.shippedPapers);
  const claimed = new Set();
  for (const q of m.questions) {
    if (uids.has(q.uid) || ids.has(q.id)) fail('DUPLICATE_ID', `${q.uid} appears twice`, { id: q.id });
    uids.add(q.uid);
    ids.add(q.id);
    if (q.parentId) claimed.add(q.parentId);
    checkQuestion(q, m, parentIds, shipped, issues);
  }
  for (const p of m.parents) if (!claimed.has(p.id)) fail('ORPHAN_PARENT', `parent ${p.id} has no child`, { id: p.id });

  // Counts must add up: every header block is a graded question, a dropped item, a parent, or a folded parent copy.
  const c = m.counts;
  const n = (f) => m.questions.filter(f).length;
  const expect = {
    graded: m.questions.length,
    mcq: n((q) => q.type === 'MCQ'),
    msq: n((q) => q.type === 'MSQ'),
    sa: n((q) => q.type === 'SA'),
    uniqueParents: m.parents.length,
    droppedZeroMark: m.dropped.zeroMark.length,
    foldedParentCopies: Object.values(m.dropped.foldedParentCopies).reduce((a, b) => a + b, 0),
    topics: m.topics.length,
    subtopics: m.subtopics.length,
  };
  for (const [k, v] of Object.entries(expect)) if (c[k] !== v) fail('COUNT_MISMATCH', `counts.${k} is ${c[k]} but the records give ${v}`);
  const accounted = c.graded + c.droppedZeroMark + c.uniqueParents + c.foldedParentCopies;
  if (c.headerBlocks !== accounted) fail('COUNT_MISMATCH', `${c.headerBlocks} header blocks but only ${accounted} are accounted for (graded + dropped + parents + folded copies)`);
  if (c.headerBlocks !== c.questionBlocks + c.parentBlocks + c.childBlocks) fail('COUNT_MISMATCH', 'headerBlocks differs from questionBlocks + parentBlocks + childBlocks');

  if (bankFingerprint(m.questions, m.parents) !== m.bankFp) fail('FP_DRIFT', 'bankFp does not match the record fingerprints');
  for (const id of m.dropped.zeroMark) if (ids.has(id)) fail('DROP_STALE', `${id} is both dropped and a record`, { id });
  issues.push(...compareDropped(m.dropped, dropped));

  const same = JSON.stringify(decisions.shippedPapers) === JSON.stringify(m.shippedPapers);
  if (!same) fail('DECISION_STALE', 'decisions.json shippedPapers differs from the manifest');
  const byParent = new Map(m.parents.map((p) => [p.id, p]));
  for (const [id, d] of Object.entries(decisions.parentConflicts || {})) {
    if (!byParent.has(id)) fail('DECISION_STALE', `decisions.json pins parent ${id}, which is not in the manifest`, { id });
    else if (byParent.get(id).fp !== d.chosenFp) fail('FP_DRIFT', `parent ${id}: manifest fingerprint differs from the pinned decision`, { id });
  }
  const byUid = new Map(m.questions.map((q) => [q.id, q]));
  for (const [id, d] of Object.entries(decisions.keyFallbacks || {})) {
    if (!byUid.has(id) || byUid.get(id).key.tag !== d.tag) fail('DECISION_STALE', `key fallback for ${id} does not match the manifest`, { id });
  }
  for (const q of m.questions) {
    if (q.key.tag !== 'SRC' && !(decisions.keyFallbacks && decisions.keyFallbacks[q.id])) fail('KEY_NOT_GIVEN', `${q.uid} has tag ${q.key.tag} but no decision`, { id: q.id });
  }
  return { issues, warnings };
}

module.exports = { checkCommitted };
