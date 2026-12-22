"use strict";
/* The engine's highlighter on the five languages the courses use: what each piece is called, and that no character is ever lost. */
const test = require("node:test"), assert = require("node:assert/strict");
const { tokens, code } = require("../engine/v1/core/render.js");

/** want: [piece, class] pairs; the class is that of the first piece with exactly this text */
function check(src, lang, want) {
  const list = tokens(src, lang);
  for (const [text, c] of want) {
    const k = list.find(x => x.t === text);
    assert.equal(k ? k.c : "no such piece in " + JSON.stringify(list), c, lang + ": " + text);
  }
}

test("Python: triple-quoted strings, prefixes, decorators, calls and comments", () => {
  check('@app.route("/x")\ndef total(items: list) -> int:\n    """Add them.\n    "Quotes", # and hashes stay inside."""\n    s = f"{len(items)} it\\"s" + r\'\\d\'  # done\n    return Total(3.5e2)', "python", [
    ["@app.route", "fn"], ["def", "kw"], ["total", "fn"], ['"""Add them.\n    "Quotes", # and hashes stay inside."""', "str"], ['f"{len(items)} it\\"s"', "str"], ["r'\\d'", "str"], ["# done", "com"], ["return", "kw"], ["Total", "fn"], ["3.5e2", "num"]]);
  check("x = '''one\ntwo''' + \"\"", "py", [["'''one\ntwo'''", "str"], ['""', "str"]]);
  assert.ok(!tokens("select = values", "python").some(k => k.c), "words of another language are plain names here");
  check('s = """never closed\nmore', "python", [['"""never closed\nmore', "str"]]);
  assert.ok(code('a = """x\ny"""', "python").includes('<span class="nh-s-str">y&quot;&quot;&quot;</span>'), "a string over two lines is coloured on both");
});

test("Java: annotations, types, text blocks, characters and records", () => {
  check('@Override\npublic final class Box<T> extends Base {\n  /* a\n b */ private char c = \'\\\'\'; // end\n  record Pair(int a, long b) {}\n  String s = """\n    hi "you"\n    """; long n = 0xFFL;\n  void run() { new Box<>(); go(1); }\n}', "java", [
    ["@Override", "fn"], ["public", "kw"], ["class", "kw"], ["Box", "ty"], ["extends", "kw"], ["/* a\n b */", "com"], ["char", "kw"], ["'\\''", "str"], ["// end", "com"], ["record", "kw"], ["Pair", "ty"], ['"""\n    hi "you"\n    """', "str"], ["0xFFL", "num"], ["run", "fn"], ["go", "fn"], ["String", "ty"]]);
  assert.ok(tokens("int record = 3;", "java").every(k => !k.t.includes("record") || k.c === ""), "record is a name when no name follows it");
});

test("SQL: -- comments, key words in either case, types, functions and doubled quotes", () => {
  check("SELECT s.name, COUNT(*) FROM Students s -- it's a note\nwhere s.City = 'O''Hare' AND id >= 10;\nCREATE TABLE t (id INTEGER PRIMARY KEY, n VARCHAR(20));", "sql", [
    ["SELECT", "kw"], ["COUNT", "fn"], ["FROM", "kw"], ["-- it's a note", "com"], ["where", "kw"], ["'O''Hare'", "str"], ["AND", "kw"], ["10", "num"], ["INTEGER", "ty"], ["PRIMARY", "kw"], ["VARCHAR", "ty"]]);
  assert.ok(tokens("SELECT NAME FROM STUDENTS", "sql").every(k => k.c !== "ty"), "capitals do not make a type");
  assert.ok(!tokens("a - -1", "sqlite").some(k => k.c === "com"));
});

test("HTML and Jinja2: tags, attributes, values, expressions and statements", () => {
  check('<!DOCTYPE html><!-- hi -->\n<a class="btn" href="{{ url_for(\'home\', id=3) }}" {% if on %}hidden{% endif %}>{{ user.name|upper }}</a>\n{# gone #}<br/>', "html", [
    ["<!DOCTYPE html>", "com"], ["<!-- hi -->", "com"], ["<a", "kw"], ["class", "ty"], ['"btn"', "str"], ["href", "ty"], ["{{", "kw"], ["url_for", "fn"], ["'home'", "str"], ["3", "num"], ["{%", "kw"], ["if", "kw"], ["hidden", "ty"], ["endif", "kw"], ["upper", "fn"], ["</a", "kw"], ["{# gone #}", "com"], ["/>", "kw"]]);
  check("{% for x in items %}<li>{{ x }}</li>{% endfor %}", "jinja2", [["for", "kw"], ["in", "kw"], ["<li", "kw"], ["endfor", "kw"]]);
  check('<script>const a = 1 < 2; // no tag</script><p>const</p>', "html", [["const", "kw"], ["// no tag", "com"], ["</script", "kw"], ["<p", "kw"]]);
  assert.ok(tokens("<p>if a then b</p>", "html").filter(k => k.c).every(k => /[<>]/.test(k.t)), "words between tags are plain text");
});

test("Bash: variables, pipes, flags, comments and commands", () => {
  check('#!/bin/bash\nfor f in *.txt; do\n  n=$(grep -c "$PAT in ${f}" $f | sort -rn --unique) # count\n  echo \'$no\' >> out-2.log && ls\ndone', "bash", [
    ["#!/bin/bash", "com"], ["for", "kw"], ["in", "kw"], ["do", "kw"], ["n", "ty"], ["grep", "fn"], ["-c", "num"], ["$PAT", "ty"], ["${f}", "ty"], ["$f", "ty"], ["|", "kw"], ["sort", "fn"], ["-rn", "num"], ["--unique", "num"], ["# count", "com"], ["echo", "fn"], ["'$no'", "str"], [">>", "kw"], ["&&", "kw"], ["ls", "fn"], ["done", "kw"]]);
  assert.ok(!tokens("echo a#b $#", "sh").some(k => k.c === "com"), "a # inside a word or a variable is no comment");
});

test("the pieces join up to the source, whatever it is", () => {
  const odd = ['"""', "'''a", "'", '"\\', "<", "<a href=", '<a b="{{ x', "{{", "{% if", "{#", "$", "${", "--", "/*", "`", "@", "\\", "a<b && c>d", "é = 'π'", "<script>", "<!--", "f'{x}'", "\n\n", "x|y", "<a {{ b }} c={{ d }}>", "=\"", "0x", "1.2.3"];
  for (const lang of ["python", "java", "sql", "html", "jinja2", "bash", "javascript", "c", "yaml", "", undefined]) {
    for (const a of odd) for (const b of odd) for (const src of [a + b, a + " x " + b + "\nend"]) assert.equal(tokens(src, lang).map(k => k.t).join(""), src, lang + ": " + src);
  }
});

test("a long, unclosed or repetitive program stays quick", () => {
  for (const lang of ["python", "java", "sql", "html", "bash"]) for (const piece of ["<a b='", "{{ x ", '"""', "'", "a.b/c ", "((((", "$x "]) {
    const start = performance.now();
    tokens(piece.repeat(1500), lang);
    const ms = performance.now() - start;
    assert.ok(ms < 1000, lang + " " + piece + " took " + Math.round(ms) + " ms");
  }
});
