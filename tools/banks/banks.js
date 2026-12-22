'use strict';
const fs = require('node:fs');
const path = require('node:path');
const { readSite } = require('./lib/io');
const { packsDir } = require('../lib/packs');

const legacy = ['pdsa', 'mlt', 'mlf', 'mad1', 'java'];
const labels = { q1: 'Quiz 1', q2: 'Quiz 2', et: 'End term' };
const slug = s => typeof s === 'string' && /^[a-z][a-z0-9-]*$/.test(s) &&
  !['admin', 'shared', 'engine', 'guide', 'icons', 'oppe', 'tests', 'constructor'].includes(s);

/* A bank has two folders. `publicDir` (tools/banks/<id>) holds site.json. `dir` holds everything private: decisions, pins, solutions
 * and lesson topics, in the packs repository; a checkout with no packs, or with the files still beside site.json, uses one folder. */
const packs = packsDir();
function privateDir(id, publicDir) {
  if (!packs || fs.existsSync(path.join(publicDir, 'bank-manifest.json'))) return publicDir;
  return path.join(packs, 'bank-sidecars', id);
}

function describe(subject, exam) {
  if (!slug(subject) || !Object.hasOwn(labels, exam)) throw Error('Expected a subject slug and q1, q2 or et');
  if (legacy.includes(subject) && exam === 'q2') throw Error(subject + ': Quiz 2 already has a legacy entry');
  const id = subject + '-' + exam;
  const pilot = id === 'mlt-et';
  const publicDir = path.join(__dirname, id);
  return {
    id, subject, exam, grammar: 'endterm-md', publicDir, dir: privateDir(id, publicDir),
    route: subject + '/' + (pilot ? 'endterm' : exam),
    bankFile: pilot ? 'mlt_categorized_practice_questions_endterm.md' : id + '.md',
    sidecarFile: pilot ? 'mlt_endterm_official_keys.json' : id + '.keys.json',
    solutionsFile: pilot ? 'mlt_endterm_solutions.json' : 'solutions.json'
  };
}

const BANKS = Object.create(null);
for (const name of fs.readdirSync(__dirname).sort()) {
  const file = path.join(__dirname, name, 'site.json');
  if (!fs.existsSync(file)) {
    if (fs.existsSync(path.join(__dirname, name, 'bank-manifest.json'))) throw Error(name + ': missing site.json');
    continue;
  }
  const site = readSite(path.join(__dirname, name), privateDir(name, path.join(__dirname, name)));
  const { slug: subject, defaultExam: exam, short, subject: title } = site.manifest;
  const bank = describe(subject, exam);
  const fail = msg => { throw Error(name + '/site.json: ' + msg); };
  if (name !== bank.id || site.out !== bank.route + '/js/data') fail('expected ' + bank.id + ' at ' + bank.route);
  if (!short?.trim() || !title?.trim() || site.exams[exam]?.status !== 'ready' || !site.exams[exam].label?.trim()) fail('missing course name or ready exam');
  if (name !== 'mlt-et' && (site.manifest.legacyStorageKeys?.length || Object.keys(site.exams).length !== 1)) fail('standalone entries own one exam and cannot import legacy stores');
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
  BANKS[name] = bank;
}
for (const name of packs && fs.existsSync(path.join(packs, 'bank-sidecars')) ? fs.readdirSync(path.join(packs, 'bank-sidecars')) : []) {
  if (!name.startsWith('.') && !BANKS[name]) throw Error('bank-sidecars/' + name + ': no tools/banks/' + name + '/site.json in this repository');
}
if (!BANKS['mlt-et']) throw Error('Missing pilot bank');
module.exports = { BANKS, describe, labels, slug, legacy };
