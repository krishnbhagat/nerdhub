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

module.exports = { FIXTURE, BANK, fixture, build, codes, read };
