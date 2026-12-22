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
const { REPO, packsDir, isPrivate, PACK_PARTS, walk } = require('../../lib/packs');
const { joinManifest, runData } = require('../../lib/page-data');

/** run the data files the way a page does, and collect what they register */
function loadPacks(texts) {
  const packs = [];
  const APP = { registerPack: (exam, topic, pack) => packs.push({ exam, topic, pack }), registerTopic() {} };
  for (const [name, text] of texts) vm.runInNewContext(text, { APP }, { filename: name });
  return packs;
}

/** the picture file names that pack texts show (the page's img/ folder) */
const imagesIn = (texts) => new Set(texts.flatMap((t) => [...t.matchAll(/\]\(img\/([\w-]+\.(?:png|jpe?g|webp))\)/g)].map((x) => x[1])));

/** target: siteOf(bank), which knows which repository holds each file */
function checkEmitted({ manifest: m, emitted, target, solutionsText }) {
  const issues = [];
  const fail = (code, msg, extra) => issues.push(issue(code, msg, extra));
  if (!emitted) return { issues: [issue('EMIT_MISSING', 'no emitted.json: run node tools/banks/cli.js emit')], warnings: [] };
  if (emitted.bankFp !== m.bankFp) fail('EMIT_STALE', 'the packs were emitted from a different bank manifest: run node tools/banks/cli.js emit');
  if ((solutionsText ? sha256(solutionsText) : undefined) !== emitted.solutionsFp) fail('EMIT_STALE', 'the solutions sidecar changed since the packs were emitted: run node tools/banks/cli.js emit');

  const texts = [];
  for (const [file, hash] of Object.entries(emitted.files)) {
    if (!target.exists(file)) {
      fail('EMIT_MISSING', `${file} is gone`);
      continue;
    }
    const text = target.read(file);
    if (sha256(text) !== hash) fail('EMIT_EDITED', `${file} differs from what the emitter wrote`);
    if (file.startsWith('pyqs/')) texts.push([file, text]);
  }
  for (const f of target.list('pyqs')) if (!emitted.files[f]) fail('EMIT_EXTRA', `${f} was not written by the emitter`);
  for (const f of target.leaks()) fail('EMIT_LEAK', `${f} holds private data in the public repository: run node tools/banks/cli.js emit`);

  for (const name of imagesIn(texts.map(([, text]) => text))) {
    if (!fs.existsSync(path.join(target.imgDir, name))) fail('EMIT_MISSING', `picture img/${name} is gone`);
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

/**
 * A page's data folder across the two repositories. `outDir` is the public one; `privateDir` holds what the build overlays on it
 * (null in a single tree that keeps everything together). Paths are relative to the data folder.
 */
function dataOf(out, packs = packsDir()) {
  const outDir = path.join(REPO, out);
  const privateDir = packs ? path.join(packs, 'packs', out) : null;
  const at = (rel) => (privateDir && isPrivate(rel) ? path.join(privateDir, rel) : path.join(outDir, rel));
  const partsFile = privateDir && path.join(privateDir, PACK_PARTS);
  return {
    outDir,
    privateDir,
    imgDir: path.join(privateDir || outDir, '..', '..', 'img'),
    path: at,
    exists: (rel) => fs.existsSync(at(rel)),
    /** the text a page gets once the build has put the two halves together */
    read(rel) {
      const text = fs.readFileSync(at(rel), 'utf8');
      return rel === 'manifest.js' && partsFile && fs.existsSync(partsFile) ? joinManifest(text, JSON.parse(fs.readFileSync(partsFile, 'utf8')), rel) : text;
    },
    list: (dir) => walk(at(dir + '/')).map((f) => dir + '/' + f),
    /** private data found in the public half */
    leaks() {
      if (!privateDir) return [];
      const found = walk(path.join(outDir, 'pyqs')).map((f) => 'pyqs/' + f);
      if (fs.existsSync(path.join(outDir, 'manifest.js'))) {
        const { manifest } = runData(fs.readFileSync(path.join(outDir, 'manifest.js'), 'utf8'), 'manifest.js');
        if (manifest.topics.some((t) => Object.keys(t.packs || {}).length)) found.push('manifest.js');
      }
      return found;
    },
  };
}

/** where a bank's pack files go, from its site.json and any topics/<id>.json (null for a bank with no site yet) */
function siteOf(bank) {
  if (!fs.existsSync(path.join(bank.publicDir, 'site.json'))) return null;
  const site = readSite(bank.publicDir, bank.dir);
  const emittedFile = path.join(bank.dir, 'emitted.json');
  return { site, emittedFile, emitted: fs.existsSync(emittedFile) ? JSON.parse(fs.readFileSync(emittedFile, 'utf8')) : null, ...dataOf(site.out, bank.dir === bank.publicDir ? null : packsDir()) };
}

module.exports = { checkEmitted, dataOf, imagesIn, loadPacks, siteOf, solutionsTextOf };
