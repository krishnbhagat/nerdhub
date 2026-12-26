'use strict';
const test = require('node:test');
const assert = require('node:assert/strict');
const fs = require('node:fs');
const path = require('node:path');
const { readSite, readJson } = require('../lib/io');
const { BANKS } = require('../banks');
const { tmpDir } = require("../../../tests/tmp.js");

const write = (file, data) => { fs.mkdirSync(path.dirname(file), { recursive: true }); fs.writeFileSync(file, JSON.stringify(data)); };
const scratch = (site, topics = {}) => {
  const dir = tmpDir('readsite-');
  write(path.join(dir, 'site.json'), site);
  for (const [name, t] of Object.entries(topics)) write(path.join(dir, 'topics', name), t);
  return dir;
};
const base = { out: 'x', topics: [{ id: 'a', name: 'A inline' }, { id: 'c', name: 'C inline' }] };

test('without a topics folder the site reads exactly as site.json', () => {
  const dir = scratch(base);
  assert.deepEqual(readSite(dir), base);
});

test('an empty topics folder changes nothing', () => {
  const dir = scratch(base);
  fs.mkdirSync(path.join(dir, 'topics'));
  assert.deepEqual(readSite(dir), base);
});

test('a topic file replaces its inline topic in place and new ids are appended in file-name order', () => {
  const dir = scratch(base, { 'z.json': { id: 'z', name: 'Z' }, 'b.json': { id: 'b', name: 'B' }, 'a.json': { id: 'a', name: 'A file' } });
  const site = readSite(dir);
  assert.deepEqual(site.topics.map((t) => t.id), ['a', 'c', 'b', 'z']);
  assert.equal(site.topics[0].name, 'A file');
  assert.equal(site.out, 'x');
  assert.equal(JSON.stringify(readSite(dir)), JSON.stringify(site), 'same input, same bytes');
});

test('a topic file must be named after its id', () => {
  const dir = scratch(base, { 'wrong.json': { id: 'b', name: 'B' } });
  assert.throws(() => readSite(dir), /file name must be b\.json/);
});

test('a topic file without an id is refused', () => {
  const dir = scratch(base, { 'b.json': { name: 'B' } });
  assert.throws(() => readSite(dir), /expected one topic object/);
});

test('the real banks read the same through readSite as straight from site.json while they have no topics folder', () => {
  for (const bank of Object.values(BANKS)) {
    if (fs.existsSync(path.join(bank.dir, 'topics'))) continue;
    const site = readJson(path.join(bank.publicDir, 'site.json'));
    const upsolve = path.join(bank.publicDir, 'upsolve.json');
    if (fs.existsSync(upsolve)) site.upsolve = readJson(upsolve).problems;
    assert.deepEqual(readSite(bank.publicDir, bank.dir), site);
  }
});
