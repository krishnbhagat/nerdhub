'use strict';
const fs = require('node:fs');
const path = require('node:path');
const { buildBank } = require('../lib/build');

const FIXTURE = path.join(__dirname, '..', 'fixtures', 'mini');
const BANK = { id: 'mini', subject: 'mini', exam: 'et', grammar: 'endterm-md' };
const read = (name) => fs.readFileSync(path.join(FIXTURE, name), 'utf8');

// Fresh copies of the fixture on every call, so a test can change one thing and leave the rest alone.
function fixture() {
  return {
    bankText: read('bank.md'),
    sidecarRows: JSON.parse(read('sidecar.json')),
    decisions: JSON.parse(read('decisions.json')),
    dropped: JSON.parse(read('dropped.json')),
    sources: null,
  };
}

const build = (input) => buildBank({ bank: BANK, ...input });
const codes = (result) => [...new Set(result.issues.map((i) => i.code))].sort();

/** true when the private half of the banks is readable; otherwise registers one skipped test that says so */
function needsPacks(file) {
  const { BANKS } = require('../banks');
  if (Object.values(BANKS).every((b) => fs.existsSync(path.join(b.dir, 'bank-manifest.json')))) return true;
  require('node:test')(path.basename(file) + ' reads the private packs', { skip: 'NERDHUB_PACKS_DIR is not here' }, () => {});
  return false;
}

module.exports = { needsPacks, FIXTURE, BANK, fixture, build, codes, read };
