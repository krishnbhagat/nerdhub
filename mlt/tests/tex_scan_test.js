#!/usr/bin/env node
/* TeX string scan: loads every topic file and fails on a control character inside any string (a "\t" that ate the start of
   \times or \theta, a "\b" that ate \beta, and so on) or on a doubled backslash before a TeX command (\\lambda shows as text).
   Also checks that the mock test grades with key.alt, as engine.js does.
   node tests/tex_scan_test.js */
const fs = require('fs'), path = require('path'), assert = require('assert');
const ROOT = path.join(__dirname, '..'), read = f => fs.readFileSync(path.join(ROOT, f), 'utf8');
global.window = global;
for (const f of fs.readdirSync(path.join(ROOT, 'topics'))) require(path.join(ROOT, 'topics', f));
const CTRL = /[\x00-\x1f]/, DOUBLED = /\\\\[a-zA-Z]{2,}/, bad = [];
let strings = 0;
(function walk(o, p) {
  if (typeof o === 'string') {
    strings++;
    const s = o.replace(/\n/g, ' ');
    if (CTRL.test(s)) bad.push('control character at ' + p + ': ' + JSON.stringify(s.slice(0, 80)));
    if (DOUBLED.test(o)) bad.push('doubled backslash at ' + p + ': ' + JSON.stringify(o.slice(0, 80)));
  } else if (o && typeof o === 'object') for (const k of Object.keys(o)) walk(o[k], p + '.' + k);
})(window.TOPICS, 'TOPICS');
assert(!bad.length, bad.length + ' broken TeX string(s):\n' + bad.join('\n'));
for (const f of ['js/engine.js', 'js/mock.js']) assert(/key\.alt/.test(read(f)), f + ' does not honour key.alt when grading');
console.log('tex_scan_test: ' + strings + ' strings scanned, no control characters or doubled backslashes; engine.js and mock.js both honour key.alt');
