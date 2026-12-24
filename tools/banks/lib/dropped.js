'use strict';
// dropped.json is the human record of everything the build leaves out, each with a reason.
//   { schema: 1, items: [ { id, kind: "zero-mark" | "duplicate-parent-copy" | "held-back", reason, copiesDropped? } ] }
// The build finds what it dropped; this compares that with the file. Nothing may be dropped without a listed reason.
// "held-back" is a question left out of the bank's source altogether, say for text that could not be read.
const { issue } = require('./errors');

function compareDropped(found, dropped) {
  const issues = [];
  const items = (dropped && dropped.items) || [];
  const listed = new Map();
  for (const it of items) {
    const key = `${it.kind}:${it.id}`;
    if (listed.has(key)) issues.push(issue('DUPLICATE_ID', `dropped.json lists ${key} twice`, { id: it.id }));
    listed.set(key, it);
    if (typeof it.reason !== 'string' || !it.reason.trim()) issues.push(issue('DROP_NO_REASON', `dropped.json: ${key} has no reason`, { id: it.id }));
    if (!['zero-mark', 'duplicate-parent-copy', 'held-back'].includes(it.kind)) issues.push(issue('DROP_BAD_KIND', `dropped.json: ${key} has an unknown kind`, { id: it.id }));
  }
  for (const id of found.zeroMark) {
    if (!listed.has(`zero-mark:${id}`)) issues.push(issue('DROP_UNLISTED', `${id} has zero marks and is dropped, but dropped.json does not list it`, { id }));
  }
  for (const [id, n] of Object.entries(found.foldedParentCopies)) {
    const it = listed.get(`duplicate-parent-copy:${id}`);
    if (!it) issues.push(issue('DROP_UNLISTED', `parent ${id} had ${n} extra copy(ies) folded away, but dropped.json does not list it`, { id }));
    else if (it.copiesDropped !== n) issues.push(issue('DROP_COUNT_MISMATCH', `parent ${id}: ${n} copy(ies) folded, dropped.json says ${it.copiesDropped}`, { id }));
  }
  const zero = new Set(found.zeroMark);
  for (const it of items) {
    const real = it.kind === 'zero-mark' ? zero.has(it.id) : it.kind === 'duplicate-parent-copy' ? it.id in found.foldedParentCopies : true;
    if (!real) issues.push(issue('DROP_STALE', `dropped.json lists ${it.kind}:${it.id}, which the build did not drop`, { id: it.id }));
  }
  return issues;
}

module.exports = { compareDropped };
