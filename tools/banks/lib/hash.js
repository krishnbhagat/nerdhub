'use strict';
const crypto = require('node:crypto');

const sha256 = (data) => crypto.createHash('sha256').update(data).digest('hex');

// fp: id + stem + option texts + marks + type (ENGINE_V1_SPEC section 5). 16 hex chars is plenty for ~200 items.
function fingerprint({ id, stem, options, marks, type }) {
  return sha256(JSON.stringify([id, stem, options.map((o) => o.text), marks, type])).slice(0, 16);
}

// One hash over every record, so "did anything change" is a single comparison.
function bankFingerprint(questions, parents) {
  const rows = [...questions.map((q) => `${q.uid}=${q.fp}`), ...parents.map((p) => `parent:${p.id}=${p.fp}`)];
  return sha256(rows.join('\n'));
}

module.exports = { sha256, fingerprint, bankFingerprint };
