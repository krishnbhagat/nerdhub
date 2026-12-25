'use strict';
// One command from the private source pair to a working entry: draft the metadata with the same parser emit uses, pin it,
// emit the packs, leave the hand-written files to fill in, and register the page. The drafts are for review, not final.
const fs = require('node:fs');
const path = require('node:path');
const { spawnSync } = require('node:child_process');
const { describe } = require('./banks');
const catalog = require('../lib/catalog');
const { formatCatalog } = require('../lib/generated');
const { loadSources, sourcesDir } = require('./lib/io');
const { buildBank } = require('./lib/build');
const { dataOf } = require('./lib/check-emit');
const { REPO, STUBS, packsDir, isPrivate, syncManifest } = require('../lib/packs');

function run(script, ...args) {
  const r = spawnSync(process.execPath, [path.join(REPO, 'tools', script), ...args], { encoding: 'utf8' });
  if (r.status !== 0) throw Error(script + ' ' + args.join(' ') + ' failed:\n' + (r.stdout + r.stderr).trim());
}

/* The two files emit never touches. Neither is loaded while "cheat" and "proof" are in site.json's "coming". */
function handFiles(name, exam, topics, latest) {
  return {
    'cheat-data.js': `/* Cheat sheet for ${name}, written by hand; emit leaves it alone. To publish it, fill every topic and take "cheat" out of
 * "coming" in site.json. A formula card: {id, concept: [toc.js ids], tone: 1-5, title, spot: [..], formula (\\htmlClass{nh-i1}{..}),
 * parts: [[symbol, meaning, tone]], tiny: {ask, answer}, trick, trap, drill: [question ids, never from the newest paper]}. */
(function () {
  var A = window.APP;
  A.cheat = A.cheat || {};
${topics.map(t => `  A.cheat[${JSON.stringify(t.id)}] = { lookup: [], cards: [] };`).join('\n')}
}());
`,
    'backtest.js': `/* PYQ Proof for ${name}, written by hand; emit leaves it alone. Match each question of the newest paper to earlier ones:
 * {latestId, topicId, cat: "direct" | "twist" | "multi" | "new", marks, priorIds}. Ids only: that paper stays unseen until the
 * student reveals it, so no question text goes here. Then take "proof" out of "coming" in site.json. */
APP.backtest = ${JSON.stringify({ exam, latest, items: [] })};
`
  };
}

/** catalog.json with this exam ready in it. An exam that is already there as "planned" needs no names. */
function register([subject, exam, short, title, level]) {
  const raw = JSON.parse(fs.readFileSync(catalog.FILE, 'utf8')), id = subject + '-' + exam, usage = 'init SUBJECT EXAM [SHORT "Course title" LEVEL]';
  if (!subject || !exam) throw Error(usage);
  let s = raw.subjects.find(x => x.id === subject);
  if (!s) {
    if (!short || !title || !level) throw Error(usage + ': ' + subject + ' is new, so it needs all five');
    raw.subjects.push(s = { id: subject, short, title, level, exams: {} });
  }
  for (const [what, got, want] of [['short', short, s.short], ['title', title, s.title], ['level', level, s.level]]) {
    if (got && got !== want) throw Error(id + ': catalog.json has the ' + what + ' ' + JSON.stringify(want));
  }
  const entry = s.exams[exam] || (s.exams[exam] = { tier: 'A' });
  if (s.exams[exam].status === undefined && catalog.exam(id)) throw Error(id + ' already exists; init never overwrites a bank');
  delete entry.status;
  const parsed = catalog.parseCatalog(raw).all.find(e => e.id === id);
  if (parsed.legacy) throw Error(id + ' is a legacy site; init makes v1 exams');
  return { entry: parsed, text: formatCatalog(raw) + '\n' };
}

function init(...args) {
  const { entry, text: catalogText } = register(args);
  const { subject, exam, short, title } = entry, bank = describe(entry);
  if (fs.existsSync(bank.publicDir) || fs.existsSync(bank.dir)) throw Error(bank.id + ' already exists; init never overwrites a bank');
  const src = loadSources(bank, sourcesDir());
  if (!src) throw Error('Set NERDHUB_BANKS with ' + bank.bankFile + ' and ' + bank.sidecarFile);
  const dropped = { schema: 1, items: [] };
  const ids = new Set(require('./grammars/endterm-md').parse(src.bankText).blocks.map(b => b.id));
  const decisions = { schema: 1, shippedPapers: [...new Set(src.sidecarRows.filter(r => ids.has(r.id)).map(r => r.paper_label))], parentConflicts: {}, keyFallbacks: {} };
  const { manifest, issues } = buildBank({ bank, ...src, decisions, dropped });
  const errors = issues.filter(i => i.code !== 'DROP_UNLISTED');
  if (errors.length) throw Error(errors.map(i => i.message).join('\n'));
  decisions.shippedPapers = [...new Set(manifest.questions.map(q => q.paper))];
  // Only mechanical drops get here: a parent whose copies differ has already failed above and needs a person.
  for (const id of manifest.dropped.zeroMark) dropped.items.push({ id, kind: 'zero-mark', reason: 'Worth 0 marks in the source, so it is not graded. (Filled by init: review.)' });
  for (const [id, copiesDropped] of Object.entries(manifest.dropped.foldedParentCopies)) {
    dropped.items.push({ id, kind: 'duplicate-parent-copy', copiesDropped, reason: 'Identical repeat of a parent passage, kept once. (Filled by init: review.)' });
  }
  const site = {
    out: bank.route + '/js/data',
    manifest: { slug: subject, subject: title, short, dataVersion: 1, defaultExam: exam,
      hubUrl: '../../', fullCourse: false, officialKeys: true, coming: ['proof', 'cheat'] },
    exams: { [exam]: { label: entry.label, status: 'ready', weeks: [] } },
    topics: manifest.topics.map(({ title: name }, i) => ({
      bankTitle: name, id: exam + '-t' + (i + 1), name, short: name, why: '', sections: []
    }))
  };

  const packs = packsDir();
  // The page and site.json go in this repository; pins, decisions, packs and pictures go in the packs repository when there is one.
  const target = dataOf(site.out, bank.dir === bank.publicDir ? null : packs);
  const pageOf = data => path.resolve(data, '..', '..');
  const made = [bank.publicDir, bank.dir, pageOf(target.outDir), target.privateDir && pageOf(target.privateDir)].filter(d => d && !fs.existsSync(d));
  const catalogBefore = fs.readFileSync(catalog.FILE, 'utf8');
  try {
    fs.writeFileSync(catalog.FILE, catalogText);
    for (const [key, data] of Object.entries({ decisions, dropped, site })) {
      const dir = key === 'site' ? bank.publicDir : bank.dir;
      fs.mkdirSync(dir, { recursive: true });
      fs.writeFileSync(path.join(dir, key + '.json'), JSON.stringify(data, null, 2) + '\n', { flag: 'wx' });
    }
    const typed = path.join(sourcesDir(), bank.id + '.typed.json');
    if (fs.existsSync(typed)) fs.copyFileSync(typed, path.join(bank.dir, 'typed.json'));
    run('banks/cli.js', 'build', bank.id, '--update', '--quiet');
    run('banks/cli.js', 'emit', bank.id, '--quiet');
    const newest = manifest.questions.reduce((a, q) => (q.paperDate > a.paperDate ? q : a));
    for (const [file, text] of Object.entries(handFiles(short + ' ' + entry.label, exam, site.topics, newest.paper))) {
      if (!target.exists(file)) fs.writeFileSync(target.path(file), text);
      const stub = path.join(target.outDir, file);
      if (isPrivate(file) && !fs.existsSync(stub)) fs.writeFileSync(stub, STUBS[file]);
    }
    if (target.privateDir) syncManifest(packs);
  } catch (err) {
    // A half-made bank fails "check" for every bank, so take back what this run created.
    fs.writeFileSync(catalog.FILE, catalogBefore);
    for (const dir of made) {
      fs.rmSync(dir, { recursive: true, force: true });
      const parent = path.dirname(dir);
      if (fs.existsSync(parent) && !fs.readdirSync(parent).length) fs.rmdirSync(parent);
    }
    if (target.privateDir) syncManifest(packs);
    throw err;
  }
  run('entries.js', 'write');
  console.log(`${bank.id} is ready at ${bank.route}/\nReview ${path.relative(REPO, bank.publicDir)}/site.json (topic ids, "why") and ${path.relative(REPO, bank.dir)}/dropped.json (reasons) before committing; progress is saved against topic ids, so settle them first.`);
  if (decisions.shippedPapers.length < 2) console.log('Only one paper: add a second before publishing, so the newest can stay unseen.');
}
module.exports = { init };
