"use strict";
/* Takes comments, indentation, blank lines and idle spaces out of our own scripts and styles for the published bundle.
 * It renames nothing and joins no lines, so an error still names the right function and automatic semicolons cannot change.
 * Strings, template text and regular expressions are copied exactly. */
const vm = require("node:vm");

/* after one of these words a slash starts a regular expression; after any other word, number or closing bracket it divides */
const BEFORE_RX = new Set("return typeof instanceof in of new delete void throw case do else yield await".split(" "));

/* a space beside one of these marks separates nothing. It stays beside a slash (a comment could begin), between two of the same + or -,
 * and where it keeps <!-- or --> apart, which old browsers read as comments */
const MARK = /[{}()[\];,:?=&|<>*!~%^+"'`-]/;
const idle = (a, b) => (MARK.test(a) || MARK.test(b)) && a !== "/" && b !== "/" && !(a === b && /[+-]/.test(a)) && a + b !== "<!" && a + b !== "->";

/** @param {string} src @param {string} [name] for errors @returns {string} */
function stripJs(src, name) {
  let out = "", i = 0, last = "";   /* last: the previous word or mark, "" at the start */
  const depth = [];                 /* open braces: "{" plain, "`" one that belongs to a template */
  const fail = why => { throw new Error((name || "script") + ": " + why); };
  const quoted = q => {
    let j = i + 1;
    for (; src[j] !== q; j++) { if (j >= src.length || src[j] === "\n") fail("a string does not end"); if (src[j] === "\\") j++; }
    out += src.slice(i, j + 1); i = j + 1; last = q;
  };
  const template = () => {          /* i is at the first character of template text */
    for (let j = i; ; j++) {
      if (j >= src.length) fail("a template does not end");
      if (src[j] === "\\") j++;
      else if (src[j] === "`") { out += src.slice(i, j + 1); i = j + 1; last = "`"; return; }
      else if (src[j] === "$" && src[j + 1] === "{") { out += src.slice(i, j + 2); i = j + 2; depth.push("`"); last = "{"; return; }
    }
  };
  const regex = () => {
    let j = i + 1, set = false;
    for (; src[j] !== "/" || set; j++) {
      if (j >= src.length || src[j] === "\n") fail("a regular expression does not end");
      if (src[j] === "\\") j++; else if (src[j] === "[") set = true; else if (src[j] === "]") set = false;
    }
    out += src.slice(i, j + 1); i = j + 1; last = "/x/";
  };
  /* spaces, and what a comment in the middle of a line leaves behind: one space, or none where it separates nothing */
  const gap = () => {
    while (src[i] === " " || src[i] === "\t") i++;
    if (src[i] === "/" && (src[i + 1] === "/" || src[i + 1] === "*")) return void (/^\s?$/.test(out.slice(-1)) || (out += " "));
    if (out.endsWith(" ")) out = out.slice(0, -1);
    const before = out.slice(-1), after = src[i] || "";
    if (!/^\s?$/.test(before) && !idle(before, after)) out += " ";
  };
  while (i < src.length) {
    const c = src[i], n = src[i + 1];
    if (c === "/" && n === "/") { while (i < src.length && src[i] !== "\n") i++; }
    else if (c === "/" && n === "*") {
      const end = src.indexOf("*/", i + 2);
      if (end < 0) fail("a comment does not end");
      const lines = src.slice(i, end).includes("\n");
      i = end + 2;
      if (lines) { out = out.replace(/ +$/, ""); if (!out.endsWith("\n")) out += "\n"; } else gap();
    }
    else if (c === "\n" || c === "\r") { out = out.replace(/[ \t]+$/, ""); if (out && !out.endsWith("\n")) out += "\n"; i++; while (src[i] === " " || src[i] === "\t") i++; }
    else if (c === " " || c === "\t") gap();
    else if (c === '"' || c === "'") quoted(c);
    else if (c === "`") { out += c; i++; template(); }
    else if (c === "/" && (last === "" || BEFORE_RX.has(last) || /^[^\w$)\]}"'`/]$/.test(last))) regex();
    else if (/[\w$\u0080-\uffff]/.test(c)) { const w = /^[\w$\u0080-\uffff]+/.exec(src.slice(i, i + 200))[0]; out += w; i += w.length; last = w; }
    else {
      if (c === "{") depth.push("{");
      if (c === "}" && depth.pop() === "`") { out += c; i++; template(); continue; }
      out += c; i++; last = c;
    }
  }
  try { new vm.Script(out, { filename: name }); } catch (e) { fail("does not parse once stripped: " + e.message); }
  return out.trim() + "\n";
}

/** Strings and url(...) are copied exactly. The spaces that go stand beside a brace, a semicolon or a comma, or after a colon, where they
 * mean nothing; a space before a colon or around + - and > stays, since it can. Line breaks stay too.
 * @param {string} src @returns {string} */
const stripCss = src => src.split(/("(?:\\.|[^"\\])*"|'(?:\\.|[^'\\])*'|\/\*[\s\S]*?\*\/|url\([^"')]*\))/).map((part, i) => (i % 2 ? (part.startsWith("/*") ? "" : part) : part
  .replace(/[ \t]*([{};,])[ \t]*/g, "$1").replace(/:[ \t]+/g, ":").replace(/;\s*\}/g, "}"))).join("").replace(/^[ \t]+|[ \t]+$/gm, "").replace(/\n{2,}/g, "\n").trim() + "\n";

module.exports = { stripJs, stripCss };
