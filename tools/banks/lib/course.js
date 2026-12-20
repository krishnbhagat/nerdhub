'use strict';

// The authoring format is a small subset of the shapes accepted by legacy readers.
const text = x => typeof x === 'string' && !!x.trim();
const list = (xs, valid) => Array.isArray(xs) && xs.length > 0 && xs.every(valid);
const tuple = (xs, n) => list(xs, text) && xs.length === n;
const object = x => x && typeof x === 'object' && !Array.isArray(x);
const optional = (x, valid) => x === undefined || valid(x);

function refresherIds(rows = []) {
  const ids = new Set();
  if (!Array.isArray(rows)) throw Error('site.json: expected refreshers array');
  for (const r of rows) {
    if (!r || !text(r.id) || ids.has(r.id) || !text(r.title) || !text(r.summary)) throw Error('site.json: invalid or duplicate refresher');
    ids.add(r.id);
  }
  return ids;
}

function courseFields(t, study, concepts, refreshers) {
  const sections = new Map((t.sections || []).map(s => [s.id, s]));
  const lesson = id => sections.has(id);
  const fail = key => { throw Error('site.json ' + t.id + ': invalid ' + key); };
  const fields = {};
  function field(key, valid) {
    if (t[key] === undefined) return;
    if (!valid(t[key])) fail(key);
    fields[key] = t[key];
  }
  field('story', s => text(s) || (object(s) && text(s.one) && optional(s.steps, xs => list(xs, b => b && text(b.h) && text(b.t)))));
  field('mindmap', m => m && text(m.center) && list(m.branches, b => b && text(b.t) &&
    optional(b.sec, lesson) && optional(b.kids, xs => list(xs, text))));
  field('connect', xs => list(xs, row => tuple(row, 3)));
  field('roadmap', xs => list(xs, row => tuple(row, 2) && lesson(row[1])) && new Set(xs.map(r => r[1])).size === xs.length);
  field('prereqs', xs => list(xs, id => refreshers.has(id)) && new Set(xs).size === xs.length);
  const clips = xs => list(xs, v => v && text(v.title) && ['hinglish', 'english'].includes(v.lang) &&
    text(v.videoId) && /^[\w-]{11}$/.test(v.videoId) && optional(v.lesson, lesson) &&
    optional(v.tags, tags => list(tags, id => Object.hasOwn(concepts, id))) &&
    optional(v.startSec, n => Number.isInteger(n) && n >= 0) && optional(v.endSec, n => Number.isInteger(n) && n > (v.startSec || 0)) &&
    ['channel', 'label', 'about', 'trap', 'misses'].every(k => optional(v[k], text)));
  field('videos', clips);
  for (const s of sections.values()) if (!optional(s.videos, clips)) fail(s.id + '.videos');

  if (t.teacher !== undefined) {
    const contrast = c => c && tuple(c.head, 2) && list(c.rows, row => tuple(row, 3));
    if (!object(t.teacher) || !optional(t.teacher.opening, text) || !list(t.teacher.board, s =>
      s && lesson(s.sec) && text(s.title) && text(s.ask) && text(s.plain) && text(s.rule) &&
      optional(s.chain, xs => list(xs, text)) && optional(s.contrast, contrast) &&
      optional(s.cue, x => text(x) || tuple(x, 2)) && optional(s.trap, text))) fail('teacher');
  }

  // Only a public question in this topic can be assigned. Keep its original concept.
  if (t.primaryLesson !== undefined) {
    if (!object(t.primaryLesson)) fail('primaryLesson');
    const publicById = new Map(study.map(q => [q.id, q]));
    for (const [id, sec] of Object.entries(t.primaryLesson)) {
      const q = publicById.get(id);
      if (!q || !sections.get(sec)?.concepts.includes(q.concept)) fail('primaryLesson for ' + id);
      q.sec = sec;
    }
  }
  return fields;
}

module.exports = { courseFields, refresherIds };
