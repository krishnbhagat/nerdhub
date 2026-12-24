'use strict';
// `emit --from-packs` stands the committed packs in for the private bank. With nothing edited it must write back exactly what is there.
const test = require('node:test');
const assert = require('node:assert/strict');
const { BANKS } = require('../banks');
const { emitSite, emitRecord } = require('../lib/emit');
const { packedSources } = require('../lib/from-packs');
const { siteOf, solutionsTextOf } = require('../lib/check-emit');
const { loadCommitted } = require('../lib/io');
const { packsDir } = require('../../lib/packs');

const skip = packsDir() ? false : 'the packs are private and not here';
const setUp = (bank) => ({ target: siteOf(bank), manifest: loadCommitted(bank).manifest, text: solutionsTextOf(bank) });

test('every bank comes back byte for byte from its own packs', { skip }, () => {
  for (const bank of Object.values(BANKS)) {
    const { target, manifest, text } = setUp(bank);
    const files = emitSite({ bank, ...packedSources({ bank, manifest, target }), site: target.site, solutions: text ? JSON.parse(text) : null });
    assert.deepEqual(emitRecord(manifest.bankFp, files, text, target.site, target.typed), target.emitted, bank.id);
  }
});

test('packs that were edited, or a bank that has moved on, are refused', { skip }, () => {
  const bank = BANKS['mlt-et'], { target, manifest } = setUp(bank);
  const edited = { ...target, read: (file) => target.read(file) + (file.startsWith('pyqs/') ? '\n' : '') };
  assert.throws(() => packedSources({ bank, manifest, target: edited }), /is not what the emitter wrote/);
  assert.throws(() => packedSources({ bank, manifest: { ...manifest, bankFp: 'other' }, target }), /bank manifest has changed/);
});
