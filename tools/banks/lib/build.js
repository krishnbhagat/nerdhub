'use strict';
// Parse a bank, join it to its sidecar and validate everything. Returns the manifest plus the full records (stems,
// options, keys) that later pack emitters will use. Nothing here touches the file system: callers pass text in.
const { issue } = require('./errors');
const { fingerprint, bankFingerprint } = require('./hash');
const { checkSidecar } = require('./sidecar');
const { letterOf, dollarsBalanced } = require('./text');
const { compareDropped } = require('./dropped');

const GRAMMARS = { 'endterm-md': require('../grammars/endterm-md') };
const CHOICE = new Set(['MCQ', 'MSQ']);
const FALLBACK_TAGS = ['DERIVED', 'FLAG'];

// Several copies of one parent are folded into one. Copies that differ need an entry in decisions.json.
function foldParent(id, group, decisions, issues) {
  const fps = group.map((b) => fingerprint(b));
  const distinct = [...new Set(fps)];
  if (group.some((b) => b.options.length)) issues.push(issue('PARENT_HAS_OPTIONS', `parent ${id} has options`, { id }));
  if (distinct.length === 1) return group[0];

  const sizes = group.map((b, i) => `copy ${i + 1}: ${b.stem.length} chars at line ${b.line}`).join(' | ');
  const d = decisions.parentConflicts && decisions.parentConflicts[id];
  if (!d) {
    issues.push(issue('PARENT_CONFLICT_UNDECIDED', `parent ${id} has ${distinct.length} different texts (${sizes}); pin one in decisions.json parentConflicts`, { id }));
    return null;
  }
  const pinned = group.find((b, i) => fps[i] === d.chosenFp);
  if (!pinned) {
    issues.push(issue('PARENT_DECISION_STALE', `parent ${id}: decisions.json pins ${d.chosenFp}, which is none of the copies (${sizes})`, { id }));
    return null;
  }
  const known = new Set([d.chosenFp, ...(d.rejectedFps || [])]);
  if (distinct.some((f) => !known.has(f))) {
    issues.push(issue('PARENT_CONFLICT_UNDECIDED', `parent ${id} has a copy that is neither the pinned nor a rejected text (${sizes})`, { id }));
  }
  return pinned;
}

function checkKey(b, s, issues, warnings) {
  const at = `${b.type} ${b.id} (line ${b.line})`;
  const isChoice = CHOICE.has(b.type);
  if (!isChoice && b.type !== 'SA') issues.push(issue('UNKNOWN_TYPE', `${at}: type ${b.type}`, { id: b.id }));

  if (isChoice) {
    if (b.options.length < 2) issues.push(issue('OPTIONS_LT2', `${at}: ${b.options.length} option(s)`, { id: b.id }));
    if (s.options_count !== b.options.length) {
      issues.push(issue('OPTIONS_COUNT_MISMATCH', `${at}: sidecar options_count ${s.options_count} but parsed ${b.options.length} options`, { id: b.id }));
    }
  } else if (b.options.length) {
    issues.push(issue('SA_HAS_OPTIONS', `${at}: a short-answer question has options`, { id: b.id }));
  }
  if (s.status !== 'given' || ![s.answer, s.answer_indices, s.answer_letters].every(Array.isArray)) return;

  const wantSource = isChoice ? 'option_band' : 'accepted_answer';
  if (s.key_source !== wantSource) issues.push(issue('KEY_SOURCE_MISMATCH', `${at}: key_source ${s.key_source}, expected ${wantSource}`, { id: b.id }));
  if (!isChoice) {
    if (!s.answer.length || s.answer.some((a) => typeof a !== 'string' || !a.trim())) {
      issues.push(issue('BAD_ANSWER', `${at}: accepted answer list is empty or has a blank entry`, { id: b.id }));
    }
    return;
  }
  const idx = s.answer_indices;
  const inRange = idx.every((x) => Number.isInteger(x) && x >= 0 && x < b.options.length);
  const letters = idx.map(letterOf);
  if (!idx.length || !inRange || new Set(idx).size !== idx.length || letters.join() !== s.answer_letters.join()) {
    issues.push(issue('BAD_ANSWER', `${at}: answer_indices [${idx}] / letters [${s.answer_letters}] do not fit ${b.options.length} options`, { id: b.id }));
  }
  if (b.type === 'MCQ' && idx.length !== 1) issues.push(issue('BAD_ANSWER', `${at}: single-choice question with ${idx.length} correct options`, { id: b.id }));
  if (b.type === 'MSQ' && idx.length === 1) warnings.push(issue('MSQ_SINGLE_KEY', `${at}: multi-choice question with one correct option; worth a human look`, { id: b.id }));
}

function buildBank({ bank, bankText, sidecarRows, decisions, dropped, sources }) {
  const issues = [];
  const warnings = [];
  const parsed = GRAMMARS[bank.grammar].parse(bankText);
  issues.push(...parsed.issues);
  const blocks = parsed.blocks;
  if (parsed.headerLines !== blocks.length) {
    issues.push(issue('HEADER_COUNT_MISMATCH', `${parsed.headerLines} header lines in the file but ${blocks.length} parsed blocks`));
  }
  for (const b of blocks) {
    const fields = [['stem', b.stem], ...b.options.map((o) => [`option ${o.letter}`, o.text])];
    for (const [where, t] of fields) {
      if (!dollarsBalanced(t)) issues.push(issue('DOLLAR_UNBALANCED', `${b.kind} ${b.id} (line ${b.line}): unbalanced $ in ${where}`, { id: b.id }));
    }
  }

  const { issues: sidecarIssues, byId: sidecar } = checkSidecar(sidecarRows);
  issues.push(...sidecarIssues);

  // Group by id. Only parents may repeat (one copy sits above each child).
  const groups = new Map();
  for (const b of blocks) groups.set(b.id, [...(groups.get(b.id) || []), b]);
  const parentOf = new Map();
  const foldedParents = {};
  for (const [id, group] of groups) {
    if (group.every((b) => b.kind === 'parent')) {
      const pinned = foldParent(id, group, decisions, issues);
      if (pinned) parentOf.set(id, { block: pinned, copies: group.length });
      if (group.length > 1) foldedParents[id] = group.length - 1;
    } else if (group.length > 1) {
      issues.push(issue('DUPLICATE_ID', `id ${id} appears ${group.length} times (lines ${group.map((b) => b.line).join(', ')})`, { id }));
    }
  }
  const conflictIds = new Set([...groups].filter(([, g]) => new Set(g.map((b) => fingerprint(b))).size > 1).map(([id]) => id));
  for (const id of Object.keys(decisions.parentConflicts || {})) {
    if (!conflictIds.has(id)) issues.push(issue('DECISION_STALE', `decisions.json pins parent ${id}, which has no conflicting copies`, { id }));
  }

  // Parent and child must sit together: each child follows its parent copy, and every parent copy has a child.
  let lastParent = null;
  for (const b of blocks) {
    if (b.kind === 'parent') {
      lastParent = b;
    } else if (b.kind === 'child') {
      if (lastParent) {
        b.parentId = lastParent.id;
        lastParent.hasChild = true;
      } else issues.push(issue('CHILD_WITHOUT_PARENT', `child ${b.id} (line ${b.line}) has no parent before it`, { id: b.id }));
    } else lastParent = null;
  }
  for (const b of blocks) {
    if (b.kind === 'parent' && !b.hasChild) issues.push(issue('ORPHAN_PARENT', `parent ${b.id} (line ${b.line}) has no child after it`, { id: b.id }));
  }

  // Items: zero-mark ones are dropped (and must be listed); the rest are graded and need a key.
  const zeroMark = [];
  const records = [];
  const gradedIds = new Set();
  const shipped = decisions.shippedPapers || [];
  for (const b of blocks) {
    if (b.kind === 'parent' || groups.get(b.id).length > 1) continue;
    if (b.marks === 0) {
      zeroMark.push(b.id);
      continue;
    }
    gradedIds.add(b.id);
    const s = sidecar.get(b.id);
    if (!s) {
      issues.push(issue('NO_SIDECAR', `${b.type} ${b.id} (line ${b.line}) has no sidecar entry`, { id: b.id }));
      continue;
    }
    checkKey(b, s, issues, warnings);
    const fb = decisions.keyFallbacks && decisions.keyFallbacks[b.id];
    let tag = 'SRC';
    if (s.status !== 'given') {
      if (fb && FALLBACK_TAGS.includes(fb.tag) && fb.reason) tag = fb.tag;
      else issues.push(issue('KEY_NOT_GIVEN', `${b.type} ${b.id} (line ${b.line}): sidecar status ${s.status} and no DERIVED or FLAG decision`, { id: b.id }));
    } else if (fb) {
      issues.push(issue('DECISION_STALE', `decisions.json has a key fallback for ${b.id}, which has an official key`, { id: b.id }));
    }
    if (!shipped.includes(s.paper_label)) {
      issues.push(issue('PAPER_NOT_SHIPPED', `${b.id}: paper "${s.paper_label}" is not in decisions.json shippedPapers`, { id: b.id }));
    }
    const isChoice = CHOICE.has(b.type);
    records.push({
      block: b,
      question: {
        uid: `${bank.exam}:${b.id}`,
        id: b.id,
        kind: b.kind,
        parentId: b.kind === 'child' ? b.parentId || null : null,
        ctx: b.ctx,
        type: b.type,
        marks: b.marks,
        optionsCount: b.options.length,
        fp: fingerprint(b),
        paper: s.paper_label,
        paperDate: s.paper_date,
        paperDateStatus: s.date_status,
        key: { status: s.status, tag, source: s.key_source, indices: isChoice ? s.answer_indices : null, accepted: isChoice ? null : s.answer?.length },
      },
    });
  }
  for (const id of Object.keys(decisions.keyFallbacks || {})) {
    if (!gradedIds.has(id)) issues.push(issue('DECISION_STALE', `decisions.json has a key fallback for ${id}, which is not a graded question`, { id }));
  }

  // Every sidecar id of a shipped paper must exist in the bank.
  for (const label of shipped) {
    const rows = [...sidecar.values()].filter((r) => r.paper_label === label);
    if (!rows.length) issues.push(issue('SHIPPED_PAPER_UNKNOWN', `shipped paper "${label}" has no sidecar entries`));
    for (const r of rows) {
      if (!groups.has(r.id)) issues.push(issue('SIDECAR_ID_NOT_IN_BANK', `sidecar id ${r.id} of shipped paper "${label}" is not in the bank`, { id: r.id }));
    }
  }

  const found = { zeroMark, foldedParentCopies: foldedParents };
  issues.push(...compareDropped(found, dropped));
  for (const it of (dropped && dropped.items) || []) {
    if (it.kind === 'held-back' && groups.has(it.id)) issues.push(issue('DROP_STALE', `dropped.json holds back ${it.id}, which is in the bank`, { id: it.id }));
  }

  // Assemble the manifest.
  const topics = [];
  const subtopics = [];
  const ixOf = (list, match, make) => {
    let i = list.findIndex(match);
    if (i < 0) i = list.push(make()) - 1;
    return i;
  };
  const questions = records.map(({ question: q }) => {
    const t = ixOf(topics, (x) => x.title === q.ctx.topic, () => ({ title: q.ctx.topic }));
    const st = ixOf(subtopics, (x) => x.topic === t && x.title === q.ctx.subtopic, () => ({ topic: t, title: q.ctx.subtopic }));
    return {
      uid: q.uid, id: q.id, kind: q.kind, parentId: q.parentId, topic: t, subtopic: st, pattern: q.ctx.pattern, format: q.ctx.format,
      type: q.type, marks: q.marks, optionsCount: q.optionsCount, fp: q.fp,
      paper: q.paper, paperDate: q.paperDate, paperDateStatus: q.paperDateStatus, key: q.key,
    };
  });
  const parents = [...parentOf.values()].map(({ block: p, copies }) => ({ id: p.id, fp: fingerprint(p), copies, chars: p.stem.length }));

  const count = (f) => questions.filter(f).length;
  const manifest = {
    schema: 1,
    bank: bank.id,
    subject: bank.subject,
    exam: bank.exam,
    sources,
    shippedPapers: shipped,
    counts: {
      headerBlocks: blocks.length,
      questionBlocks: blocks.filter((b) => b.kind === 'question').length,
      parentBlocks: blocks.filter((b) => b.kind === 'parent').length,
      childBlocks: blocks.filter((b) => b.kind === 'child').length,
      uniqueParents: parents.length,
      foldedParentCopies: Object.values(foldedParents).reduce((a, b) => a + b, 0),
      droppedZeroMark: zeroMark.length,
      graded: questions.length,
      mcq: count((q) => q.type === 'MCQ'),
      msq: count((q) => q.type === 'MSQ'),
      sa: count((q) => q.type === 'SA'),
      topics: topics.length,
      subtopics: subtopics.length,
    },
    bankFp: bankFingerprint(questions, parents),
    dropped: found,
    topics,
    subtopics,
    parents,
    questions,
  };
  // parentBlocks: the one kept copy of each parent, by id (the pack emitter needs its text)
  const parentBlocks = new Map([...parentOf].map(([id, p]) => [id, p.block]));
  return { manifest, graded: records.map((r) => r.block), parentBlocks, issues, warnings };
}

// Compare a fresh build with the committed manifest: any change in content shows up as drift.
function compareManifests(committed, fresh) {
  const issues = [];
  const old = new Map((committed.questions || []).map((q) => [q.uid, q]));
  const now = new Map(fresh.questions.map((q) => [q.uid, q]));
  for (const [uid, q] of now) {
    if (!old.has(uid)) issues.push(issue('MANIFEST_DRIFT', `${uid} is new in the source but not in the committed manifest`, { id: q.id }));
    else if (old.get(uid).fp !== q.fp) issues.push(issue('FP_DRIFT', `${uid}: fingerprint changed ${old.get(uid).fp} -> ${q.fp}`, { id: q.id }));
  }
  for (const uid of old.keys()) if (!now.has(uid)) issues.push(issue('MANIFEST_DRIFT', `${uid} is in the committed manifest but gone from the source`));
  const oldParents = new Map((committed.parents || []).map((p) => [p.id, p]));
  for (const p of fresh.parents) {
    if (!oldParents.has(p.id) || oldParents.get(p.id).fp !== p.fp) issues.push(issue('FP_DRIFT', `parent ${p.id}: fingerprint differs from the committed manifest`, { id: p.id }));
  }
  const strip = (m) => JSON.stringify({ ...m, sources: null });
  if (!issues.length && strip(committed) !== strip(fresh)) issues.push(issue('MANIFEST_DRIFT', 'manifest metadata (counts, topics, keys or papers) differs from a fresh build'));
  const warnings = [];
  if (JSON.stringify(committed.sources) !== JSON.stringify(fresh.sources)) {
    warnings.push(issue('SOURCE_BYTES_CHANGED', 'source file bytes differ from the pinned hashes (content fingerprints are what fail the build)'));
  }
  return { issues, warnings };
}

module.exports = { buildBank, compareManifests };
