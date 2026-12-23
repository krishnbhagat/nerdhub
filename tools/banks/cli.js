#!/usr/bin/env node
'use strict';
//   node tools/banks/cli.js check [bank]            validate the committed outputs only (no sources needed; CI)
//   node tools/banks/cli.js emit [bank]             re-parse the private sources and write the subject page's data files
//   node tools/banks/cli.js emit [bank] --from-packs  the same files from the committed packs, when only lessons or solutions changed
//   node tools/banks/cli.js build [bank] [--update] re-parse the private sources ($NERDHUB_BANKS), validate, and compare
//                                                   with the committed manifest; --update rewrites the manifest
const fs = require('node:fs');
const path = require('node:path');
const { sha256 } = require('./lib/hash');
const { buildBank, compareManifests } = require('./lib/build');
const { checkCommitted } = require('./lib/check');
const { checkContent } = require('./lib/content');
const { checkEmitted, imagesIn, siteOf, solutionsTextOf } = require('./lib/check-emit');
const { STUBS, PACK_PARTS, packsDir, manifestState, syncManifest } = require('../lib/packs');
const { splitManifest } = require('../lib/page-data');
const { emitSite, emitRecord } = require('./lib/emit');
const { packedSources } = require('./lib/from-packs');
const { sourcesDir, loadSources, loadCommitted, formatManifest } = require('./lib/io');

const quiet = process.argv.includes('--quiet');
function report(label, { issues, warnings }) {
  if (!quiet) for (const w of warnings) console.log(`  warning [${w.code}] ${w.message}`);
  for (const i of issues) console.log(`  FAIL    [${i.code}] ${i.message}`);
  if (!quiet || issues.length) console.log(`${issues.length ? 'FAIL' : 'ok  '}  ${label}${issues.length ? `: ${issues.length} issue(s)` : ''}`);
  return issues.length === 0;
}

/* copy the pictures the packs show from <sources>/../papers/<bank>/images/ into the img/ folder the packs repository keeps for the page, and drop unused ones */
function copyImages(bank, target, files) {
  const used = imagesIn(Object.values(files));
  const from = path.resolve(sourcesDir(), '..', 'papers', bank.id, 'images');
  const to = target.imgDir;
  if (used.size) fs.mkdirSync(to, { recursive: true });
  for (const name of used) fs.copyFileSync(path.join(from, name), path.join(to, name));
  if (fs.existsSync(to)) for (const name of fs.readdirSync(to)) if (!used.has(name)) fs.rmSync(path.join(to, name));
}

function write(bank, target, files, bankFp, solutionsText, pictures = true) {
  if (pictures) copyImages(bank, target, files);
  const put = (full, text) => {
    fs.mkdirSync(path.dirname(full), { recursive: true });
    fs.writeFileSync(full, text);
  };
  for (const [file, text] of Object.entries(files)) {
    if (target.privateDir && file === 'manifest.js') {
      const { publicText, parts } = splitManifest(text, file);
      put(target.path(file), publicText);
      put(target.path(PACK_PARTS), parts);
    } else put(target.path(file), text);
    // a page asks for counts.js in every build, so the public tree keeps an empty one
    if (target.privateDir && STUBS[file]) put(path.join(target.outDir, file), STUBS[file]);
  }
  // a topic that was renamed or removed leaves no stale file behind
  for (const old of Object.keys((target.emitted && target.emitted.files) || {})) {
    if (!files[old]) fs.rmSync(target.path(old), { force: true });
  }
  const record = emitRecord(bankFp, files, solutionsText, target.site);
  fs.writeFileSync(target.emittedFile, `${JSON.stringify(record, null, 2)}\n`);
  if (!quiet) console.log(`wrote ${Object.keys(files).length} files to ${path.relative(process.cwd(), target.outDir)}${target.privateDir ? ` and ${path.relative(process.cwd(), target.privateDir)}` : ''} (${bank.id})`);
}

function run(argv) {
  const { BANKS } = require('./banks');
  const [cmd, ...rest] = argv;
  if (cmd === 'init') {
    require('./init').init(...rest);
    return 0;
  }
  const update = rest.includes('--update'), fromPacks = rest.includes('--from-packs');
  const names = rest.filter((a) => !a.startsWith('--'));
  const banks = names.length ? names.map((n) => BANKS[n]) : Object.values(BANKS);
  if ((update && cmd !== 'build') || (fromPacks && cmd !== 'emit') || rest.some(a => a.startsWith('--') && !['--update', '--quiet', '--from-packs'].includes(a)) || !['check', 'build', 'emit'].includes(cmd) || banks.some((b) => !b)) {
    console.error('usage: node tools/banks/cli.js <check|build|emit> [bank] [--update] [--from-packs] [--quiet] or init SUBJECT EXAM [SHORT TITLE LEVEL]  (banks: ' + Object.keys(BANKS).join(', ') + ')');
    return 2;
  }
  let code = 0;
  for (const bank of banks) {
    if (cmd === 'check' && !packsDir() && !fs.existsSync(path.join(bank.dir, 'bank-manifest.json'))) {
      if (!quiet) console.log(`skip  ${bank.id}: its pins and packs are private and NERDHUB_PACKS_DIR is not here`);
      continue;
    }
    const first = cmd === 'build' && update && !fs.existsSync(path.join(bank.dir, 'bank-manifest.json'));
    const committed = first ? { decisions: require(path.join(bank.dir, 'decisions.json')), dropped: require(path.join(bank.dir, 'dropped.json')) } : loadCommitted(bank);
    const target = siteOf(bank);
    if (cmd === 'check') {
      if (target.emitted?.siteFp !== sha256(JSON.stringify(target.site))) {
        console.error(bank.id + ': site.json changed, run emit');
        code = 1;
      }
      if (committed.manifest.bank !== bank.id || committed.manifest.exam !== bank.exam || committed.manifest.subject !== bank.subject) {
        console.error(bank.id + ': bank-manifest.json identity differs from site.json');
        code = 1;
      }
      if (!report(`${bank.id} committed outputs`, checkCommitted(committed))) code = 1;
      if (target && !report(`${bank.id} emitted packs`, checkEmitted({ manifest: committed.manifest, emitted: target.emitted, target, solutionsText: solutionsTextOf(bank) }))) code = 1;
      const text = solutionsTextOf(bank);
      if (!report(`${bank.id} content`, checkContent({ site: target.site, solutions: text ? JSON.parse(text) : null }))) code = 1;
      continue;
    }
    if (fromPacks) {
      if (!target) {
        console.error(`${bank.id} has no site.json, so there is nowhere to write`);
        code = 1;
        continue;
      }
      const text = solutionsTextOf(bank);
      const files = emitSite({ bank, ...packedSources({ bank, manifest: committed.manifest, target }), site: target.site, solutions: text ? JSON.parse(text) : null });
      write(bank, target, files, committed.manifest.bankFp, text, false);
      continue;
    }
    const dir = sourcesDir();
    const src = loadSources(bank, dir);
    if (!src) {
      console.error(`cannot find ${bank.bankFile} and ${bank.sidecarFile} in ${dir}\nset NERDHUB_BANKS to the folder that holds them`);
      return 2;
    }
    const built = buildBank({ bank, ...src, decisions: committed.decisions, dropped: committed.dropped });
    const issues = [...built.issues];
    const warnings = [...built.warnings];
    if (!issues.length && !update) {
      const drift = compareManifests(committed.manifest, built.manifest);
      issues.push(...drift.issues);
      // SA manifests store the number of accepted answers. A replacement of
      // equal length must still block emit until the sidecar has been reviewed.
      if (committed.manifest.sources?.sidecar?.sha256 !== built.manifest.sources.sidecar.sha256) {
        issues.push({ code: 'KEY_SOURCE_DRIFT', message: bank.sidecarFile + ' changed. Review the keys before re-pinning.' });
      }
      warnings.push(...drift.warnings);
    }
    if (!report(`${bank.id} sources`, { issues, warnings })) {
      code = 1;
      continue;
    }
    if (cmd === 'emit') {
      if (!target) {
        console.error(`${bank.id} has no site.json, so there is nowhere to write`);
        code = 1;
        continue;
      }
      const text = solutionsTextOf(bank);
      write(bank, target, emitSite({ bank, built, sidecarRows: src.sidecarRows, site: target.site, solutions: text ? JSON.parse(text) : null }), built.manifest.bankFp, text);
    } else if (update) {
      fs.writeFileSync(path.join(bank.dir, 'bank-manifest.json'), formatManifest(built.manifest));
      if (!quiet) console.log(`wrote ${path.relative(process.cwd(), path.join(bank.dir, 'bank-manifest.json'))}`);
    }
  }
  const packs = packsDir();
  if (packs && cmd === 'check') {
    const { old, want } = manifestState(packs);
    if (old !== want) {
      console.error('packs manifest.json does not match its files: run node tools/banks/cli.js emit');
      code = 1;
    }
  } else if (packs && !code && syncManifest(packs) && !quiet) console.log('updated the packs manifest.json');
  return code;
}

if (require.main === module) {
  try { process.exitCode = run(process.argv.slice(2)); }
  catch (err) { console.error(err.message); process.exitCode = 1; }
}
module.exports = { run };
