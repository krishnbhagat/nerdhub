'use strict';

const letterOf = (index) => String.fromCharCode(65 + index);

// `\$` is a literal dollar. Display math uses `$$` pairs, inline math uses single `$` pairs; both must come in pairs.
function dollarsBalanced(text) {
  const t = text.replace(/\\\$/g, '');
  const display = (t.match(/\$\$/g) || []).length;
  const inline = (t.replace(/\$\$/g, '').match(/\$/g) || []).length;
  return display % 2 === 0 && inline % 2 === 0;
}

// A bank writes a minus sign that opens a table cell as `\-`, so Markdown does not read a list. The engine's small Markdown has
// no such escape, so the backslash would show. Code and maths keep every backslash they were written with.
const unescapeMinus = (text) => String(text).split(/(```[\s\S]*?```|`[^`]*`|\$\$[\s\S]+?\$\$|(?<!\\)\$[^$\n]+?(?<!\\)\$)/)
  .map((part, i) => (i % 2 ? part : part.replace(/\\-/g, '-'))).join('');

module.exports = { letterOf, dollarsBalanced, unescapeMinus };
