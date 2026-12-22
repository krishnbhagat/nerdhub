'use strict';
const test = require('node:test');
const assert = require('node:assert/strict');
const path = require('node:path');
const { spawnSync } = require('node:child_process');
const { packsDir } = require('../../lib/packs');

const CLI = path.join(__dirname, '..', 'cli.js');
const run = (args, env = {}) => spawnSync(process.execPath, [CLI, ...args], { encoding: 'utf8', env: { ...process.env, ...env } });

test('cli check says what it skipped when the packs are not here', () => {
  const r = run(['check'], { NERDHUB_PACKS_DIR: '' });
  assert.equal(r.status, 0, r.stdout + r.stderr);
  assert.match(r.stdout, /skip\s+mlt-et/);
  assert.doesNotMatch(r.stdout, /ok\s/);
});

test('cli check passes on the committed outputs without the private sources', { skip: !packsDir() && 'NERDHUB_PACKS_DIR is not here' }, () => {
  const r = run(['check'], { NERDHUB_BANKS: '/nonexistent' });
  assert.equal(r.status, 0, r.stdout + r.stderr);
  assert.match(r.stdout, /ok\s+mlt-et committed outputs/);
});

test('cli build exits 2 and says what to set when the sources are missing', { skip: !packsDir() && 'NERDHUB_PACKS_DIR is not here' }, () => {
  const r = run(['build'], { NERDHUB_BANKS: '/nonexistent' });
  assert.equal(r.status, 2);
  assert.match(r.stderr, /NERDHUB_BANKS/);
});

test('cli rejects an unknown command or bank', () => {
  assert.equal(run(['nope']).status, 2);
  assert.equal(run(['check', 'no-such-bank']).status, 2);
});
