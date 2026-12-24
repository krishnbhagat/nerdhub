'use strict';
const fs = require('node:fs');
const os = require('node:os');
const path = require('node:path');
const { sha256 } = require('./hash');

// Same variable and default as tools/verify-nerdhub.sh.
const sourcesDir = (env = process.env) => env.NERDHUB_BANKS || path.join(os.homedir(), 'dev', 'nerdhub-sources', 'banks');

const readJson = (file) => JSON.parse(fs.readFileSync(file, 'utf8'));

function loadSources(bank, dir) {
  const bankPath = path.join(dir, bank.bankFile);
  const sidecarPath = path.join(dir, bank.sidecarFile);
  if (!fs.existsSync(bankPath) || !fs.existsSync(sidecarPath)) return null;
  const bankBytes = fs.readFileSync(bankPath);
  const sidecarBytes = fs.readFileSync(sidecarPath);
  return {
    bankText: bankBytes.toString('utf8'),
    sidecarRows: JSON.parse(sidecarBytes.toString('utf8')),
    sources: { bank: { file: bank.bankFile, sha256: sha256(bankBytes) }, sidecar: { file: bank.sidecarFile, sha256: sha256(sidecarBytes) } },
  };
}

/**
 * A bank's site: `site.json`, plus any `topics/<id>.json` files beside it or in the bank's private folder (one topic
 * each, so topics can be authored in parallel without conflicts). A file replaces the inline topic with the same id, or
 * is appended when the id is new. Files are read in sorted file-name order, so the result never depends on the file
 * system. A bank with no `topics/` folder reads exactly as before.
 */
function readSite(dir, privateDir = dir) {
  const site = readJson(path.join(dir, 'site.json'));
  /* the Upsolve problems are written apart from the lessons, and are part of the site all the same */
  const upsolve = path.join(dir, 'upsolve.json');
  if (fs.existsSync(upsolve)) site.upsolve = readJson(upsolve).problems;
  const found = new Map();
  for (const folder of new Set([dir, privateDir].map((d) => path.join(d, 'topics')))) {
    if (!fs.existsSync(folder)) continue;
    for (const f of fs.readdirSync(folder).filter((x) => x.endsWith('.json'))) {
      if (found.has(f)) throw Error(`topics/${f} is in both repositories; keep one copy`);
      found.set(f, path.join(folder, f));
    }
  }
  if (!found.size) return site;
  const topics = [...(site.topics || [])];
  for (const f of [...found.keys()].sort()) {
    const t = readJson(found.get(f));
    if (!t || typeof t !== 'object' || Array.isArray(t) || typeof t.id !== 'string') throw Error(`topics/${f}: expected one topic object with an "id"`);
    if (f !== t.id + '.json') throw Error(`topics/${f}: file name must be ${t.id}.json`);
    const at = topics.findIndex((x) => x.id === t.id);
    if (at >= 0) topics[at] = t; else topics.push(t);
  }
  return { ...site, topics };
}

const loadCommitted = (bank) => ({
  manifest: readJson(path.join(bank.dir, 'bank-manifest.json')),
  dropped: readJson(path.join(bank.dir, 'dropped.json')),
  decisions: readJson(path.join(bank.dir, 'decisions.json')),
});

/** the bank's pictures typed out, by file name; null for a bank without pictures */
const readTyped = (bank) => { const file = path.join(bank.dir, 'typed.json'); return fs.existsSync(file) ? readJson(file) : null; };

// One record per line keeps diffs readable; everything else is compact JSON.
function formatManifest(m) {
  const body = Object.entries(m).map(([k, v]) => {
    if (Array.isArray(v) && v.length && typeof v[0] === 'object') return `  ${JSON.stringify(k)}: [\n${v.map((x) => `    ${JSON.stringify(x)}`).join(',\n')}\n  ]`;
    return `  ${JSON.stringify(k)}: ${JSON.stringify(v)}`;
  });
  return `{\n${body.join(',\n')}\n}\n`;
}

module.exports = { sourcesDir, readJson, readSite, loadSources, loadCommitted, readTyped, formatManifest };
