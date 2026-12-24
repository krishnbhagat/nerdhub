'use strict';
/* site.json says what the course page lists (syllabus), what is only an extra (outOfScope) and how things are written (notation). The extras are
 * kept out of the places they name: a problem harder than the past papers must not rest on something the papers have never asked. */
const test = require('node:test');
const assert = require('node:assert/strict');
const fs = require('node:fs');
const path = require('node:path');
const { BANKS } = require('../banks');

for (const [id, bank] of Object.entries(BANKS)) {
  const site = JSON.parse(fs.readFileSync(path.join(bank.publicDir, 'site.json'), 'utf8'));
  test(id + ': the syllabus, the notation and the extras are written down', () => {
    assert.match(site.syllabus.source, /^https:\/\/study\.iitm\.ac\.in\//);
    assert.match(site.syllabus.checked, /^\d{4}-\d\d-\d\d$/);
    assert.equal(site.syllabus.weeks.length, 12);
    assert.ok(Object.keys(site.notation).length >= 3);
    for (const x of site.outOfScope) assert.ok(x.term && x.why && Array.isArray(x.keepOutOf), JSON.stringify(x));
  });
  test(id + ': an extra stays out of Upsolve', () => {
    const file = path.join(bank.publicDir, 'upsolve.json');
    if (!fs.existsSync(file)) return;
    const text = fs.readFileSync(file, 'utf8').toLowerCase();
    for (const x of site.outOfScope.filter((e) => e.keepOutOf.includes('upsolve'))) assert.ok(!text.includes(x.term.toLowerCase()), x.term + ' is in upsolve.json');
  });
}
