'use strict';
const fs = require('node:fs');
const path = require('node:path');
const { readSite } = require('./lib/io');
const { packsDir } = require('../lib/packs');
const { all, exam: findExam, slug } = require('../lib/catalog');

/* A bank has two folders. `publicDir` (tools/banks/<id>) holds site.json. `dir` holds everything private: decisions, pins, solutions
 * and lesson topics, in the packs repository; a checkout with no packs, or with the files still beside site.json, uses one folder. */
const packs = packsDir();
function privateDir(id, publicDir) {
  if (!packs || fs.existsSync(path.join(publicDir, 'bank-manifest.json'))) return publicDir;
  return path.join(packs, 'bank-sidecars', id);
}

/** a bank as the pipeline sees it, from its entry in catalog.json */
function describe(entry) {
  const publicDir = path.join(__dirname, entry.id);
  return {
    id: entry.id, subject: entry.subject, exam: entry.exam, grammar: 'endterm-md', publicDir, dir: privateDir(entry.id, publicDir), route: entry.dir,
    bankFile: entry.files.bank, sidecarFile: entry.files.keys, solutionsFile: entry.files.solutions, tier: entry.tier, reservedPaper: entry.reservedPaper
  };
}

function checkSite(entry, site) {
  const fail = msg => { throw Error(entry.id + '/site.json: ' + msg); };
  const m = site.manifest || {}, exam = (site.exams || {})[entry.exam];
  for (const [what, got, want] of [['out', site.out, entry.dir + '/js/data'], ['slug', m.slug, entry.subject], ['defaultExam', m.defaultExam, entry.exam],
    ['short', m.short, entry.short], ['subject', m.subject, entry.title], ['exam label', exam?.label, entry.label], ['exam status', exam?.status, 'ready']]) {
    if (got !== want) fail(what + ' is ' + JSON.stringify(got) + ' but catalog.json says ' + JSON.stringify(want));
  }
  if (!entry.pilot && (m.legacyStorageKeys?.length || Object.keys(site.exams).length !== 1)) fail('standalone entries own one exam and cannot import legacy stores');
  const ids = new Set();
  for (const t of site.topics) {
    if (!slug(t.id) || ids.has(t.id) || !t.name?.trim()) fail('invalid or duplicate topic ' + t.id);
    ids.add(t.id);
    const lessons = new Set();
    for (const section of t.sections || []) {
      if (!slug(section.id) || lessons.has(section.id) || !Array.isArray(section.core) || !section.core.length) fail('invalid lesson ' + t.id + '/' + section.id);
      lessons.add(section.id);
    }
  }
}

const BANKS = Object.create(null);
for (const entry of all) {
  if (entry.legacy || entry.status !== 'ready') continue;
  const bank = describe(entry);
  if (!fs.existsSync(path.join(bank.publicDir, 'site.json'))) throw Error(entry.id + ': ready in catalog.json but tools/banks/' + entry.id + '/site.json is missing (run init, or mark it "planned")');
  checkSite(entry, readSite(bank.publicDir, bank.dir));
  BANKS[entry.id] = bank;
}
/* nothing sits in either repository without an entry */
for (const [folder, mark] of [[__dirname, 'site.json'], [__dirname, 'bank-manifest.json'], [packs && path.join(packs, 'bank-sidecars'), '']]) {
  if (!folder || !fs.existsSync(folder)) continue;
  for (const name of fs.readdirSync(folder)) {
    if (!name.startsWith('.') && fs.existsSync(path.join(folder, name, mark)) && !findExam(name)) throw Error(name + ': missing from catalog.json');
  }
}
module.exports = { BANKS, describe };
