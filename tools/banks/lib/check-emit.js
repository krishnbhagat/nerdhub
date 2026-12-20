'use strict';
// Checks the committed packs against the committed bank manifest, with no private files (what CI runs):
// every file is byte for byte what the emitter wrote, and every graded question is in exactly one pack with the
// manifest's type, marks, paper, option count and key.
const fs = require('node:fs');
const path = require('node:path');
const vm = require('node:vm');
const { sha256 } = require('./hash');
const { issue } = require('./errors');
const { readSite } = require('./io');

const REPO = path.resolve(__dirname, '..', '..', '..');

/** run the data files the way a page does, and collect what they register */
function loadPacks(texts) {
  const packs = [];
  const APP = { registerPack: (exam, topic, pack) => packs.push({ exam, topic, pack }), registerTopic() {} };
  for (const [name, text] of texts) vm.runInNewContext(text, { APP }, { filename: name });
  return packs;
}

/** the picture file names that pack texts show (the page's img/ folder) */
const imagesIn = (texts) => new Set(texts.flatMap((t) => [...t.matchAll(/\]\(img\/([\w-]+\.(?:png|jpe?g|webp))\)/g)].map((x) => x[1])));

function checkEmitted({ manifest: m, emitted, outDir, solutionsText }) {
  const issues = [];
  const fail = (code, msg, extra) => issues.push(issue(code, msg, extra));
  if (!emitted) return { issues: [issue('EMIT_MISSING', 'no emitted.json: run node tools/banks/cli.js emit')], warnings: [] };
  if (emitted.bankFp !== m.bankFp) fail('EMIT_STALE', 'the packs were emitted from a different bank manifest: run node tools/banks/cli.js emit');
  if ((solutionsText ? sha256(solutionsText) : undefined) !== emitted.solutionsFp) fail('EMIT_STALE', 'the solutions sidecar changed since the packs were emitted: run node tools/banks/cli.js emit');

  const texts = [];
  for (const [file, hash] of Object.entries(emitted.files)) {
    const full = path.join(outDir, file);
    if (!fs.existsSync(full)) {
      fail('EMIT_MISSING', `${file} is gone`);
      continue;
    }
    const text = fs.readFileSync(full, 'utf8');
    if (sha256(text) !== hash) fail('EMIT_EDITED', `${file} differs from what the emitter wrote`);
    if (file.startsWith('pyqs/')) texts.push([file, text]);
  }
  const packDir = path.join(outDir, 'pyqs', m.exam);
  if (fs.existsSync(packDir)) {
    for (const f of fs.readdirSync(packDir)) if (!emitted.files[`pyqs/${m.exam}/${f}`]) fail('EMIT_EXTRA', `pyqs/${m.exam}/${f} was not written by the emitter`);
  }

  for (const name of imagesIn(texts.map(([, text]) => text))) {
    if (!fs.existsSync(path.join(outDir, '..', '..', 'img', name))) fail('EMIT_MISSING', `picture img/${name} is gone`);
  }

  const seen = new Map();
  for (const { exam, topic, pack } of loadPacks(texts)) {
    for (const r of pack.pyqs) {
      if (seen.has(r.uid)) fail('DUPLICATE_ID', `${r.uid} is in two packs (${seen.get(r.uid).topic}, ${topic})`, { id: r.id });
      seen.set(r.uid, { ...r, topic, exam });
    }
  }
  for (const q of m.questions) {
    const r = seen.get(q.uid);
    if (!r) {
      fail('EMIT_DROPPED', `${q.uid} is in the bank manifest but in no pack`, { id: q.id });
      continue;
    }
    const want = [q.type, q.marks, q.paper, q.paperDate, q.optionsCount, q.parentId || null, `[${q.key.tag}]`];
    const got = [r.type, r.marks, r.paper, r.date, (r.options || []).length, (r.parent && r.parent.id) || null, r.tag];
    if (JSON.stringify(want) !== JSON.stringify(got)) fail('EMIT_MISMATCH', `${q.uid}: pack says ${JSON.stringify(got)}, bank says ${JSON.stringify(want)}`, { id: q.id });
    const keyOk = q.key.indices ? JSON.stringify(r.key) === JSON.stringify(q.key.indices) : Array.isArray(r.key) && r.key.length === q.key.accepted;
    if (!keyOk) fail('EMIT_MISMATCH', `${q.uid}: key differs from the bank manifest`, { id: q.id });
  }
  const known = new Set(m.questions.map((q) => q.uid));
  for (const uid of seen.keys()) if (!known.has(uid)) fail('EMIT_EXTRA', `${uid} is in a pack but not in the bank manifest`);
  return { issues, warnings: [] };
}

/** the bank's solutions sidecar as text, or null when it has none */
function solutionsTextOf(bank) {
  const file = bank.solutionsFile && path.join(bank.dir, bank.solutionsFile);
  return file && fs.existsSync(file) ? fs.readFileSync(file, 'utf8') : null;
}

/** where a bank's pack files go, from its site.json and any topics/<id>.json (null for a bank with no site yet) */
function siteOf(bank) {
  const file = path.join(bank.dir, 'site.json');
  if (!fs.existsSync(file)) return null;
  const site = readSite(bank.dir);
  const emittedFile = path.join(bank.dir, 'emitted.json');
  return { site, outDir: path.join(REPO, site.out), emittedFile, emitted: fs.existsSync(emittedFile) ? JSON.parse(fs.readFileSync(emittedFile, 'utf8')) : null };
}

module.exports = { checkEmitted, imagesIn, loadPacks, siteOf, solutionsTextOf };
