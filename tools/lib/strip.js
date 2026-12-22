"use strict";
/* Takes comments, indentation and blank lines out of our own scripts and styles for the published bundle, and idle spaces out of the
 * styles. It renames nothing and joins no lines, so an error still names the right function and automatic semicolons cannot change.
 * Strings, template text and regular expressions are copied exactly. */
const vm = require("node:vm");

/* after one of these words a slash starts a regular expression; after any other word, number or closing bracket it divides */
const BEFORE_RX = new Set("return typeof instanceof in of new delete void throw case do else yield await".split(" "));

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
  while (i < src.length) {
    const c = src[i], n = src[i + 1];
    if (c === "/" && n === "/") { while (i < src.length && src[i] !== "\n") i++; }
    else if (c === "/" && n === "*") {
      const end = src.indexOf("*/", i + 2);
      if (end < 0) fail("a comment does not end");
      const gap = src.slice(i, end).includes("\n") ? "\n" : " ";
      if (gap === "\n") out = out.replace(/ +$/, "");
      if (!/\s$/.test(out)) out += gap;
      i = end + 2;
    }
    else if (c === "\n" || c === "\r") { out = out.replace(/[ \t]+$/, ""); if (out && !out.endsWith("\n")) out += "\n"; i++; while (src[i] === " " || src[i] === "\t") i++; }
    else if (c === " " || c === "\t") { out += out.endsWith(" ") || out.endsWith("\n") ? "" : " "; i++; }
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
