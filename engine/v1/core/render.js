/* Text to HTML, pure strings (no DOM, no clock). Everything a student can read goes through here: M-2.7 gate 1, "one sanitizer".
 * Nothing in the page is built from raw data: esc() for plain text, inline() for one line of lesson text, rich() for a block of it,
 * code() for a program. Maths ($..$ and $$..$$) is escaped and left in place for KaTeX, which boot.js runs after a page is drawn.
 *
 *   esc(s)                      & < > " ' escaped
 *   inline(s, ctx)              `code`, **bold**, *italic*, ==mark==, [SRC]-style tags, and a glossary underline on a term's first use
 *   rich(src, ctx)              paragraphs, lists, | tables |, ``` code ```, $$ display maths $$, ## headings
 *   flow(s, ctx)                a field that is usually one line but may hold a program or a table (an answer choice, a solution step):
 *                               rich() when it does, inline() when it does not. ctx.bare draws code with no toolbar, for inside a choice
 *   table(head, rows, cls, ctx) one scroll box per table (M-2.6)
 *   code(src, lang, opt)        a neutral code box: line numbers, a Copy button, six syntax colours for any language label except plain text;
 *                               opt.highlight(src, lang) may return finished HTML (a plug-in), and must escape its own text
 *   glossary(list)              {re, map, list} for ctx.gloss; ctx.seen is the record of terms already underlined in this lesson
 *                               ![words](img/name.png) is drawn as a picture; any other address stays as text
 *   badge(tag)                  "[SRC]" -> a small badge with words, never a bare tag in capitals
 * ctx.uses = [{text, steps}] wraps those words of a question in <span class="nh-use" data-use="0 2">, for the worked steps that use
 * them (surfaces/_qcard.js). Words inside a formula mark the whole formula, which KaTeX then draws inside the span.
 *   fmt(n)                      1, 1.5, "" (one decimal at most, no trailing zero)
 * Class names are prefixed nh-. Every colour comes from the --nh-* tokens (theme/surfaces.css). */
(function (root, factory) {
  "use strict";
  if (typeof module === "object" && module.exports) module.exports = factory();
  else { root.NHEngine = root.NHEngine || {}; root.NHEngine.render = factory(); }
})(typeof self !== "undefined" ? self : this, function () {
  "use strict";
  const ESC = { "&": "&amp;", "<": "&lt;", ">": "&gt;", '"': "&quot;", "'": "&#39;" };
  /** @param {*} s @returns {string} */
  const esc = s => String(s == null ? "" : s).replace(/[&<>"']/g, c => ESC[c]);
  /* private-use characters stand in for text set aside while the rest of a line is read (they cannot occur in lesson text) */
  const OPEN = "", CLOSE = "", DOLLAR = "";
  /* the one picture syntax: ![words](img/name.png), a file in the subject page's own img/ folder. No other address is ever drawn */
  const PICTURE = /!\[([^\]\n]*)\]\((img\/[\w-]+\.(?:png|jpe?g|webp))\)/g;
  const CODE_OR_PICTURE = new RegExp("(`[^`]*`)|" + PICTURE.source, "g");
  const reEsc = s => s.replace(/[.*+?^${}()|[\]\\]/g, "\\$&");

  const BADGES = { SRC: ["From the bank", "The answer key comes from the official paper"], DERIVED: ["Derived", "Worked out by running or computing it"], ADDED: ["Added", "Written for this site, not taken from a paper"], FLAG: ["Flagged", "The key is disputed or missing: shown, not scored"] };
  /** the small badge for a source tag such as "[SRC]"; "" for anything else */
  function badge(tag) {
    const m = /^\[?([A-Z]+)\]?$/.exec(String(tag == null ? "" : tag).trim()), b = m && BADGES[m[1]];
    return b ? '<span class="nh-badge nh-badge-' + m[1].toLowerCase() + '" title="' + esc(b[1]) + '">' + b[0] + "</span>" : "";
  }

  /** @param {{term: string, def?: string, ex?: string, alias?: string[], exact?: boolean}[]} list */
  function glossary(list) {
    const map = {}, terms = [];
    (list || []).forEach((g, i) => [g.term].concat(g.alias || []).forEach(t => { if (t) { map[String(t).toLowerCase()] = i; terms.push(String(t)); } }));
    terms.sort((a, b) => b.length - a.length);
    const re = terms.length ? new RegExp("(^|[^A-Za-z0-9_])(" + terms.map(reEsc).join("|") + ")(?![A-Za-z0-9_])", "gi") : null;
    return { re, map, list: list || [] };
  }
  /* underline a term once per lesson (ctx.seen). Only text is touched: tags are split off first. */
  function glossify(html, ctx) {
    const g = ctx && ctx.gloss, seen = ctx && ctx.seen;
    if (!g || !g.re || !seen) return html;
    return html.split(/(<[^>]+>)/).map(seg => {
      if (seg.charAt(0) === "<") return seg;
      return seg.replace(g.re, (m, pre, t) => {
        const gi = g.map[t.toLowerCase()];
        if (gi == null || seen[gi]) return m;
        const d = g.list[gi];
        if (d.exact && [d.term].concat(d.alias || []).indexOf(t) < 0) return m;   /* an exact term is an English word too: only its own capitalisation counts */
        seen[gi] = 1;
        return pre + '<button type="button" class="nh-gl" data-gl="' + gi + '" aria-haspopup="dialog" aria-expanded="false">' + t + "</button>";
      });
    }).join("");
  }
  const TAGS = /\[(SRC|DERIVED|ADDED|FLAG)\]/g;
  function styled(t) {
    t = esc(t);
    t = t.replace(TAGS, (_, k) => badge(k));
    t = t.replace(/\[assert:(T[\w-]+-\d+)\]/g, '<span class="nh-badge nh-badge-checked" title="Checked by $1 in the assertion tests">Checked</span>');
    t = t.replace(/\*\*([^*]+?)\*\*/g, "<strong>$1</strong>");
    t = t.replace(/(^|[^*\w])\*([^*\n]+?)\*(?!\w)/g, "$1<em>$2</em>");
    /* the marks must hug the words, so a comparison written out in prose ("a == b or c == d") is left alone */
    t = t.replace(/==(?!\s)([^=]*[^=\s])==/g, "<mark>$1</mark>");
    return t;
  }
  const usedIn = (ctx, s) => ((ctx && ctx.uses) || []).filter(u => s.indexOf(u.text) >= 0);
  const useAttr = list => ' data-use="' + esc(Array.from(new Set(list.reduce((a, u) => a.concat(u.steps), []))).join(" ")) + '"';
  /* plain words: the first place each is written, never inside a tag or a piece of text set aside */
  function markWords(html, ctx) {
    ((ctx && ctx.uses) || []).forEach(u => {
      const needle = esc(u.text), parts = html.split(new RegExp("(<[^>]+>|" + OPEN + "\\d+" + CLOSE + ")"));
      for (let i = 0; i < parts.length; i += 2) {
        const at = parts[i].indexOf(needle);
        if (at < 0) continue;
        parts[i] = parts[i].slice(0, at) + '<span class="nh-use"' + useAttr([u]) + ">" + needle + "</span>" + parts[i].slice(at + needle.length);
        html = parts.join("");
        break;
      }
    });
    return html;
  }
  /** one line of lesson text @param {*} s @param {{seen?: object, gloss?: object}} [ctx] @returns {string} */
  function inline(s, ctx) {
    const kept = [];
    const keep = html => { kept.push(html); return OPEN + (kept.length - 1) + CLOSE; };
    /* pictures are set aside first: their words may hold *, = or a backtick. Inside `code` the syntax stays as typed */
    const pictured = String(s == null ? "" : s).replace(CODE_OR_PICTURE, (m, code, alt, url) => (code ? m
      : keep('<img class="nh-qimg" src="' + url + '" alt="' + esc(alt) + '" decoding="async">')));
    const src = pictured.replace(/\\\$/g, DOLLAR), parts = src.split("`");
    if (parts.length % 2 === 0) parts[parts.length - 2] += "`" + parts.pop();   /* an unbalanced backtick stays as typed */
    const dollar = new RegExp(DOLLAR, "g");
    const text = parts.map((part, i) => {
      if (i % 2 === 1) return keep('<code class="nh-icode">' + esc(part).replace(dollar, "\\$") + "</code>");
      return part.replace(/\$\$[\s\S]+?\$\$|\$[^$\n]+?\$/g, m => {
        const hit = usedIn(ctx, m), tex = esc(m).replace(dollar, "\\$");
        return keep(hit.length ? '<span class="nh-use"' + useAttr(hit) + ">" + tex + "</span>" : tex);
      });
    }).join("");
    const out = glossify(markWords(styled(text), ctx), ctx).replace(new RegExp(OPEN + "(\\d+)" + CLOSE, "g"), (_, k) => kept[+k]);
    return out.replace(dollar, '<span class="nh-dollar">$</span>');
  }

  /* a table row split on | that are not inside `code` or escaped */
  function splitRow(r) {
    r = r.trim().replace(/^\|/, "").replace(/\|$/, "");
    const cells = [];
    let cur = "", code = false;
    for (let i = 0; i < r.length; i++) {
      const c = r[i];
      if (c === "`") code = !code;
      if (c === "|" && !code && r[i - 1] !== "\\") { cells.push(cur.trim()); cur = ""; continue; }
      cur += c;
    }
    cells.push(cur.trim());
    return cells.map(c => c.replace(/\\\|/g, "|"));
  }
  /** @param {string[]|null} head @param {(string[]|{cells: string[], hl?: boolean})[]} rows */
  function table(head, rows, cls, ctx) {
    const hd = head && head.length ? "<thead><tr>" + head.map(c => "<th scope=\"col\">" + inline(String(c)) + "</th>").join("") + "</tr></thead>" : "";
    const body = (rows || []).map(r => {
      const cells = Array.isArray(r) ? r : r.cells || [];
      return "<tr" + (r.hl ? ' class="nh-hl"' : "") + ">" + cells.map(c => "<td>" + inline(String(c), ctx) + "</td>").join("") + "</tr>";
    }).join("");
    return '<div class="nh-tw"><table class="nh-table ' + esc(cls || "") + '">' + hd + "<tbody>" + body + "</tbody></table></div>";
  }

  /* ---------- code ---------- */
  /* A small highlighter. Python, SQL, HTML with Jinja2 and Bash have rules of their own; any other label gets the rules that class-based and
   * C-like languages share (slash comments, triple-quoted text blocks, @annotations, Capitalised types). It knows no subject, only the
   * language label the lesson data carries, and it never changes the text: the pieces always join up to the source. The colours are six
   * theme tokens (core/theme.js): kw str num com fn ty. */
  const words = s => new Set(s.split(" "));
  const KEYWORDS = words("abstract assert async await boolean break byte case catch char class const continue def default del do double elif else enum except extends false final finally float for fn from function " +
    "goto if impl implements import in instanceof int interface is lambda let long match mod mut native new nil none not null of or package pass private protected pub public raise return self short static struct " +
    "super switch synchronized this throw throws trait transient true try typeof use var void volatile where while with yield and as");
  const SOMETIMES = words("record sealed permits");   /* a key word only before a name */
  const PY_WORDS = words("False None True and as assert async await break class continue def del elif else except finally for from global if import in is lambda match case nonlocal not or pass raise return self cls try while with yield");
  const SQL_WORDS = words("add all alter and any as asc begin between by cascade case check collate column commit constraint create cross database default delete desc distinct drop else end except exists explain fetch first for foreign from full " +
    "group having if in index inner insert intersect into is join key last left like limit natural next not null offset on only or order outer over partition primary references returning right rollback row rows select set table then to " +
    "transaction trigger true false union unique update using values view when where with");
  const SQL_TYPES = words("bigint bit blob boolean bytea char character date datetime decimal double float int integer json jsonb numeric real serial smallint text time timestamp uuid varchar varying");
  const JINJA_WORDS = words("and as autoescape block by call context do elif else endautoescape endblock endcall endfilter endfor endif endmacro endset endtrans endwith extends false filter for from if ignore import in include is loop macro " +
    "missing none not or raw endraw recursive scoped self set super trans true with without False None True");
  const SH_WORDS = words("break case continue declare do done elif else esac exit export fi for function if in local readonly return select set shift source then time trap unset until while");

  const NUM = "\\b0[xXbBoO][0-9a-fA-F_]+[lLuU]?\\b|\\b\\d[\\d_]*(?:\\.\\d+)?(?:[eE][+-]?\\d+)?[fFdDlLjJ]?\\b", WORD = "[A-Za-z_$][\\w$]*";
  const quoted = q => q + "(?:\\\\[\\s\\S]|[^" + q + "\\\\\\n])*" + q + "?";
  const BLOCK_COMMENT = "\\/\\*[\\s\\S]*?(?:\\*\\/|$)", TRIPLE = '"""(?:\\\\[\\s\\S]|[^\\\\])*?(?:"""|$)';
  /* a language: [what it matches, its class, or a function(match, source, end) that gives one or a list of pieces] in order of preference */
  const lang = rules => ({ rx: new RegExp(rules.map(r => "(" + r[0] + ")").join("|"), "g"), as: rules.map(r => r[1]) });
  const called = (src, end) => /^[ \t]*\(/.test(src.slice(end, end + 8));
  const word = (kw, typed) => (t, src, end) => (kw.has(t) ? "kw" : called(src, end) ? (typed && /^[A-Z]/.test(t) ? "ty" : "fn") : /^[A-Z]/.test(t) ? "ty" : "");
  const PYTHON = lang([["#[^\\n]*", "com"], ["\\b[rRbBuUfF]{0,2}(?:" + TRIPLE + "|" + TRIPLE.replace(/"/g, "'") + "|" + quoted('"') + "|" + quoted("'") + ")|" + TRIPLE + "|" + TRIPLE.replace(/"/g, "'") + "|" + quoted('"') + "|" + quoted("'"), "str"],
    [NUM, "num"], ["^[ \\t]*@[\\w.]+", "fn"], [WORD, word(PY_WORDS)]].map(r => [r[0].replace(/^\^/, "(?<=^|\\n)"), r[1]]));
  const SQL = lang([["--[^\\n]*|" + BLOCK_COMMENT, "com"], ["'(?:''|[^'])*'?|\"(?:\"\"|[^\"\\n])*\"?", "str"], [NUM, "num"],
    [WORD, (t, src, end) => { const w = t.toLowerCase(); return SQL_WORDS.has(w) ? "kw" : SQL_TYPES.has(w) ? "ty" : called(src, end) ? "fn" : ""; }]]);
  const JINJA = lang([["\"[^\"]*\"?|'[^']*'?", "str"], [NUM, "num"], [WORD, (t, src, end) => (JINJA_WORDS.has(t) ? "kw" : called(src, end) || /\|\s*$/.test(src.slice(0, end - t.length)) ? "fn" : "")]]);
  const SH_VAR = "\\$(?:\\{[^}\\n]*\\}|[A-Za-z_]\\w*|[0-9@*#?$!-])";
  const SH = lang([["(?<![^\\s;&|(])#[^\\n]*", "com"], ["'[^']*'?", "str"],
    ['"(?:\\\\[\\s\\S]|[^"\\\\])*"?', t => t.split(new RegExp("(" + SH_VAR + ")")).map((p, i) => ({ c: i % 2 ? "ty" : "str", t: p }))],
    [SH_VAR, "ty"], ["\\d?>>?(?:&\\d)?|<<?<?|\\|\\|?|&&?|;;?", "kw"], ["(?<![^\\s=(])--?[A-Za-z][\\w-]*", "num"], ["(?<![\\w./-])\\d+(?![\\w./-])", "num"],
    ["[A-Za-z_][\\w.+-]*(?:\\/[\\w.+-]*)*", (t, src, end) => {
      const line = src.slice(0, end - t.length).split("\n").pop(), first = /(?:^|[|;&(]|\$\(|\b(?:then|do|else|sudo|time|xargs))\s*$/.test(line);
      return SH_WORDS.has(t) && (first || t === "in") ? "kw" : src.charAt(end) === "=" && first ? "ty" : first ? "fn" : "";
    }]]);
  const plainWord = word(KEYWORDS, true);
  const generic = comment => lang([[comment, "com"], [TRIPLE + "|" + quoted('"') + "|" + quoted("'") + "|`(?:\\\\[\\s\\S]|[^`\\\\])*`?", "str"], [NUM, "num"], ["@(?!interface\\b)[A-Za-z_][\\w.]*", "fn"],
    [WORD, (t, src, end) => (SOMETIMES.has(t) && /^[ \t]+[A-Za-z_]/.test(src.slice(end, end + 9)) ? "kw" : plainWord(t, src, end))]]);
  const SLASHED = generic(BLOCK_COMMENT + "|\\/\\/[^\\n]*"), HASHED = generic("#[^\\n]*");
  const PLAIN_LANGS = /^(text|txt|plain|plaintext|output|console|log|none)$/i, MARKUP = /^(html?|xml|svg|jinja2?|html[+-]?jinja2?)$/i;
  const rulesFor = name => (/^(python3?|py)$/i.test(name) ? PYTHON  : /^(\w*sql|sqlite3?|postgres)$/i.test(name) ? SQL
    : /^(sh|bash|shell|zsh)$/i.test(name) ? SH : /^(ruby|rb|ya?ml|toml|r)$/i.test(name) ? HASHED : SLASHED);

  function scan(src, language) {
    const out = [], rx = language.rx;
    let last = 0, m;
    rx.lastIndex = 0;
    while ((m = rx.exec(src))) {
      if (!m[0]) { rx.lastIndex++; continue; }
      const end = m.index + m[0].length, n = m.slice(1).findIndex(g => g != null), as = language.as[n], got = typeof as === "function" ? as(m[0], src, end) : as;
      if (m.index > last) out.push({ c: "", t: src.slice(last, m.index) });
      if (Array.isArray(got)) out.push(...got.filter(p => p.t)); else out.push({ c: got, t: m[0] });
      last = rx.lastIndex = end;
    }
    if (last < src.length) out.push({ c: "", t: src.slice(last) });
    return out;
  }

  /* HTML: tags and their attributes; Jinja2 anywhere, also inside an attribute's value; a <script> gets the script rules */
  const JINJA_PART = /(\{#[\s\S]*?(?:#\}|$)|\{\{[\s\S]*?(?:\}\}|$)|\{%[\s\S]*?(?:%\}|$))/;
  function jinja(src, c) {
    return src.split(JINJA_PART).flatMap((p, i) => {
      if (!p) return [];
      if (i % 2 === 0) return [{ c, t: p }];
      if (p.startsWith("{#")) return [{ c: "com", t: p }];
      const m = /^(\{[{%][-+]?)([\s\S]*?)([-+]?[}%]\})?$/.exec(p);
      return [{ c: "kw", t: m[1] }, ...scan(m[2], JINJA), { c: "kw", t: m[3] || "" }].filter(k => k.t);
    });
  }
  function markup(src) {
    const out = [], tag = /<!--[\s\S]*?(?:-->|$)|<!\w[^>]*>?|<\/?[A-Za-z][\w:-]*(?:\{\{[\s\S]*?\}\}|\{%[\s\S]*?%\}|"[^"]*"|'[^']*'|[^>"'])*>?/g;
    let last = 0, m;
    while ((m = tag.exec(src))) {
      out.push(...jinja(src.slice(last, m.index), ""));
      last = tag.lastIndex;
      if (m[0].startsWith("<!")) { out.push({ c: "com", t: m[0] }); continue; }
      const [, open, rest] = /^(<\/?[\w:-]+)([\s\S]*)$/.exec(m[0]), end = /\/?>$/.exec(rest);
      out.push({ c: "kw", t: open });
      (end ? rest.slice(0, end.index) : rest).split(/(\{\{[\s\S]*?\}\}|\{%[\s\S]*?%\}|=\s*(?:"[^"]*"?|'[^']*'?|[^\s"'{]+)|[A-Za-z_:@][\w:.-]*)/).forEach((p, i) => {
        if (!p) return;
        if (i % 2 === 0) out.push({ c: "", t: p });
        else if (p[0] === "=") { const eq = /^=\s*/.exec(p)[0]; out.push({ c: "", t: eq }, ...jinja(p.slice(eq.length), "str")); }
        else if (p[0] === "{") out.push(...jinja(p, ""));
        else out.push({ c: "ty", t: p });
      });
      if (end) out.push({ c: "kw", t: end[0] });
      if (/^<script$/i.test(open) && end && end[0] === ">") {
        const close = src.slice(last).search(/<\/script/i), stop = close < 0 ? src.length : last + close;
        out.push(...scan(src.slice(last, stop), SLASHED));
        last = tag.lastIndex = stop;
      }
    }
    out.push(...jinja(src.slice(last), ""));
    return out;
  }
  /** @returns {{c: string, t: string}[]} source split into classed pieces; c is "" for plain text */
  function tokens(src, name) {
    name = String(name || "");
    return (MARKUP.test(name) ? markup(src) : scan(src, rulesFor(name))).filter(k => k.t);
  }
  /** one html string per line, a token that spans lines closed and reopened on each */
  function codeLines(src, lang) {
    const lines = [""];
    const toks = lang && !PLAIN_LANGS.test(lang) ? tokens(src, lang) : [{ c: "", t: src }];
    toks.forEach(k => k.t.split("\n").forEach((piece, i) => {
      if (i > 0) lines.push("");
      if (piece) lines[lines.length - 1] += k.c ? '<span class="nh-s-' + k.c + '">' + esc(piece) + "</span>" : esc(piece);
    }));
    while (lines.length > 1 && !lines[lines.length - 1]) lines.pop();
    return lines;
  }

  /**
   * A program in a neutral box: line numbers (two lines or more), a Copy button (boot.js wires it) and, for a language it knows, the six
   * syntax colours. opt.highlight(src, lang) may return finished HTML (a plug-in) and must escape its own text; line numbers are then off.
   */
  function code(src, lang, opt) {
    opt = opt || {};
    src = String(src == null ? "" : src).replace(/\r/g, "");
    let inner = null, lines = null;
    if (typeof opt.highlight === "function") { try { inner = opt.highlight(src, lang || ""); } catch { inner = null; } }
    if (typeof inner !== "string") { inner = null; lines = codeLines(src, lang || ""); }
    /* bare: inside an answer choice. No toolbar, no line numbers and nothing to focus: the choice itself is the control */
    const many = lines && lines.length > 1, bar = !opt.bare && !(opt.compact && !many);
    const pre = '<pre class="nh-code' + (opt.compact ? " nh-code-compact" : "") + '"' + (opt.bare ? "" : ' tabindex="0"') + (many && !opt.bare ? ' data-ln="1"' : "") + (lang ? ' data-lang="' + esc(lang) + '"' : "") + "><code>"
      + (lines ? lines.map(l => '<span class="nh-l">' + l + "</span>").join("") : inner) + "</code></pre>";
    return '<div class="nh-codebox">' + (bar ? '<div class="nh-code-bar"><span>' + esc(lang || "code") + '</span><button type="button" class="nh-copy" data-copy aria-label="Copy this code">Copy</button></div>' : "") + pre + "</div>";
  }

  /** a block of lesson text (a small Markdown). @param {*} src @param {{seen?: object, gloss?: object, lang?: string, highlight?: function, bare?: boolean}} [ctx] */
  function rich(src, ctx) {
    if (src == null) return "";
    ctx = ctx || {};
    const lines = String(src).replace(/\r/g, "").split("\n"), out = [];
    const display = tex => { const hit = usedIn(ctx, tex); return '<div class="nh-dm' + (hit.length ? ' nh-use"' + useAttr(hit) : '"') + ">" + esc(tex) + "</div>"; };
    let list = null, para = [], tbl = null, fence = null, fenceLang = "", disp = null;
    const flushP = () => { if (para.length) { out.push("<p>" + inline(para.join(" "), ctx) + "</p>"); para = []; } };
    const flushL = () => { if (list) { out.push("</" + list + ">"); list = null; } };
    function flushT() {
      if (!tbl) return;
      const sep = tbl.findIndex(r => /^\s*\|?[\s\-:|]+\|?\s*$/.test(r) && r.indexOf("-") >= 0);
      const rows = tbl.filter((_, i) => i !== sep).map(splitRow);
      out.push(sep === 1 ? table(rows[0], rows.slice(1), "", ctx) : table(null, rows, "", ctx));
      tbl = null;
    }
    const codeOut = (text, lang) => code(text, lang || ctx.lang || "", { compact: true, highlight: ctx.highlight, bare: ctx.bare });
    lines.forEach(ln => {
      let m;
      if (fence !== null) {
        if (/^\s*```\s*$/.test(ln)) { while (fence.length && !fence[fence.length - 1].trim()) fence.pop(); out.push(codeOut(fence.join("\n"), fenceLang)); fence = null; } else fence.push(ln);
        return;
      }
      if (disp !== null) {
        if (/^\s*\$\$\s*$/.test(ln)) { out.push(display("$$" + disp.join(" ") + "$$")); disp = null; } else disp.push(ln.trim());
        return;
      }
      if ((m = ln.match(/^\s*```\s*([\w+-]*)\s*$/))) { flushP(); flushL(); flushT(); fence = []; fenceLang = m[1] || ""; return; }
      if (/^\s*\$\$\s*$/.test(ln)) { flushP(); flushL(); flushT(); disp = []; return; }
      if (/^\s*\|.*\|\s*$/.test(ln)) { flushP(); flushL(); (tbl = tbl || []).push(ln); return; }
      flushT();
      if (/^\s*$/.test(ln)) { flushP(); flushL(); return; }
      if ((m = ln.match(/^\s*[*\-•]\s+(.*)$/))) { flushP(); if (list !== "ul") { flushL(); out.push("<ul>"); list = "ul"; } out.push("<li>" + inline(m[1], ctx) + "</li>"); return; }
      if ((m = ln.match(/^\s*(\d+)[.)]\s+(.*)$/))) { flushP(); if (list !== "ol") { flushL(); out.push('<ol start="' + +m[1] + '">'); list = "ol"; } out.push("<li>" + inline(m[2], ctx) + "</li>"); return; }
      if ((m = ln.match(/^#{2,4}\s+(.*)$/))) { flushP(); flushL(); out.push("<h4>" + inline(m[1], ctx) + "</h4>"); return; }
      if (/^\s*\$\$[\s\S]*\$\$\s*$/.test(ln)) { flushP(); flushL(); out.push(display(ln.trim())); return; }
      if (list && /^\s{2,}\S/.test(ln)) { const last = out.pop(); out.push(last.replace(/<\/li>$/, "<br>" + inline(ln.trim(), ctx) + "</li>")); return; }
      flushL();
      para.push(ln.trim());
    });
    flushP(); flushL(); flushT();
    if (fence !== null) out.push(codeOut(fence.join("\n"), fenceLang));
    return out.join("");
  }

  /* text that needs a block of its own: a fenced program, or a pipe table (two pipe lines running) */
  const BLOCKY = /```|(?:^|\n)[ \t]*\|.*\|[ \t]*\r?\n[ \t]*\|.*\|/;
  const isBlock = s => BLOCKY.test(String(s == null ? "" : s));
  const flow = (s, ctx) => (isBlock(s) ? rich(s, ctx) : inline(s, ctx));

  /** plain text for a title, a search index or an aria-label: markup characters removed */
  const plain = s => String(s == null ? "" : s).replace(PICTURE, "$1").replace(/```[\w]*|[`*=$\\]/g, "").replace(/\s+/g, " ").trim();
  const fmt = n => { const v = Math.round((+n || 0) * 10) / 10; return String(v); };
  /** a count with its unit: plural(1, "lesson") is "1 lesson", plural(2, "lesson") is "2 lessons" */
  const plural = (n, one, many) => n + " " + (n === 1 ? one : many || one + "s");

  return { esc, inline, rich, flow, isBlock, table, code, codeLines, tokens, glossary, badge, plain, fmt, plural, splitRow };
});
