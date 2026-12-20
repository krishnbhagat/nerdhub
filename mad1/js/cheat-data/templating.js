/* Cheat sheet cards for Templating: string.Template, PyHTML and Jinja2. Format: see js/cheat-data/flask-core.js. */
(function () {
  "use strict";
  window.CHEATDATA = window.CHEATDATA || {};
  function box(x, y, w, h, cls) { return '<rect x="' + x + '" y="' + y + '" width="' + w + '" height="' + h + '" rx="8" class="' + cls + '"/>'; }
  function text(x, y, label, extra) { return '<text x="' + x + '" y="' + y + '" text-anchor="middle"' + (extra || "") + ">" + label + "</text>"; }
  var ARROW = '<defs><marker id="cs-t1" viewBox="0 0 8 8" refX="7" refY="4" markerWidth="7" markerHeight="7" orient="auto"><path d="M0 0L8 4L0 8z" class="s-fill"/></marker></defs>';

  var TWO = '<svg viewBox="0 0 320 62" role="img" aria-label="string.Template fills only dollar names; Jinja2 later fills only double braces">' + ARROW
    + box(2, 10, 84, 32, "s-box") + text(44, 30, "$c1 {{c2}}", ' class="s-code"')
    + box(118, 10, 84, 32, "s-box") + text(160, 30, "A {{c2}}")
    + box(234, 10, 84, 32, "s-ok") + text(276, 30, "A B")
    + '<path d="M88 26H115" class="s-line" marker-end="url(#cs-t1)"/><path d="M204 26H231" class="s-line" marker-end="url(#cs-t1)"/>'
    + text(102, 56, "string", ' class="s-mut"') + text(218, 56, "Jinja2", ' class="s-mut"') + "</svg>";

  var TREE = '<svg viewBox="0 0 320 92" role="img" aria-label="html has two children, head and body; the arguments of body are its children">'
    + box(122, 2, 76, 24, "s-box") + text(160, 18, "html")
    + box(40, 38, 76, 24, "s-box") + text(78, 54, "head") + box(204, 38, 76, 24, "s-box") + text(242, 54, "body")
    + box(40, 68, 76, 22, "s-ok") + text(78, 83, "title") + box(190, 68, 48, 22, "s-ok") + text(214, 83, "div") + box(246, 68, 48, 22, "s-ok") + text(270, 83, "p")
    + '<path d="M160 26L78 38M160 26L242 38M78 62V68M242 62L214 68M242 62L270 68" class="s-line"/></svg>';

  window.CHEATDATA["templating"] = {
    lookup: [
      ["`substitute`, `$name`, \"KeyError\"", "strict raises; `safe_substitute` leaves it", "tp-substitute"],
      ["`render_template`, `template_folder`, template URL", "searched only in the configured folder", "tp-folder"],
      ["`{% set %}` inside `{% for %}`", "gone after `endfor`; prints empty", "tp-scope"],
      ["`from pyhtml import *`", "brackets = nesting", "tp-pyhtml"],
      ["`{% for %}`, `{% macro %}`", "one copy of the body per item", "tp-loops"],
      ["`{% extends %}`, \"template inheritance\"", "`extends` plus a **named** block", "tp-inherit"]
    ],
    cards: [
      {
        id: "tp-substitute", wide: true, concept: ["template-substitute"], title: "`string.Template`",
        idea: "It fills `$name` placeholders and nothing else.",
        spot: ["\"will throw a KeyError\"", "`$c1` and `{{c2}}` in one string"],
        code: "from string import Template\nt = Template(\"$color car, $place\")\nt.substitute(d)       # strict\nt.safe_substitute(d)  # lenient",
        keys: [["`substitute`", "a placeholder without a value raises `KeyError`"], ["`safe_substitute`", "leaves the missing `$name` as it is"], ["extra keys", "ignored by both"], ["`{{ }}`", "plain text to `string.Template`"]],
        ex: {
          run: "py", head: ["Call", "Result"],
          code: "from string import Template\nfrom jinja2 import Template as J\nt = Template(\"$color car, $place\")\nboth = Template(\"$a to {{b}}\")\nout = both.substitute(a=\"A\", b=\"B\")",
          steps: [["t.substitute(color='red')", "KeyError"], ["t.safe_substitute(color='red')", "red car, $place"], ["t.substitute(color='a', place='b', x=1)", "a car, b"], ["out", "A to {{b}}"], ["J(out).render(b='B')", "A to B"]]
        },
        svg: TWO,
        trick: "For each option ask: strict **and** a name missing? Only then `KeyError`.",
        trap: "Passing a key for `{{c2}}` to `substitute` does not fill it."
      },
      {
        id: "tp-folder", concept: ["template-folder"], title: "Where templates are found",
        idea: "`render_template` looks in one folder, `templates/` unless you change it.",
        spot: ["a folder tree with `views/`, `templates/`", "`template_folder=`", "\"choose the correct URL\""],
        code: "app = Flask(__name__,\n            template_folder=\"my_templates\")\n\nrender_template(\"public/home.html\")",
        keys: [["default", "`templates/`"], ["set folder", "**replaces** the default, it does not add to it"], ["subfolder", "write it in the name: `public/home.html`"], ["URL values", "`/size/<int:n>/<color>` → `/size/20/red`, in rule order"]],
        ex: {
          run: "script", head: ["Command", "Output"],
          files: { "my_templates/public/home.html": "home", "templates/page.html": "page" },
          code: "import sys\nfrom flask import Flask, render_template\napp = Flask(__name__, template_folder=\"my_templates\")\nwith app.app_context():\n    print(render_template(sys.argv[1]))",
          steps: [["python app.py public/home.html", "home"], ["python app.py home.html", "jinja2.exceptions.TemplateNotFound"], ["python app.py page.html", "jinja2.exceptions.TemplateNotFound"]]
        },
        trick: "Mark the configured folder on the tree; everything outside it is invisible.",
        trap: "A file sitting in `templates/` is not found once `template_folder` points elsewhere. A query string does not fill path values."
      },
      {
        id: "tp-scope", concept: ["jinja-scope"], title: "`set` inside a loop",
        idea: "A variable created inside `for` dies when the loop ends.",
        spot: ["`{% set x = i %}` between `for` and `endfor`", "`{{ x }}` after it"],
        code: "{% for i in [1,2,3] %}\n  {% set x = i %}\n{% endfor %}\n{{ x }}",
        lang: "jinja",
        keys: [["`{{ }}`", "prints a value"], ["`{% %}`", "a statement"], ["undefined", "prints as nothing, no error"]],
        ex: {
          run: "py", head: ["Render", "Output"],
          code: "from jinja2 import Template\nsrc = (\"{% for i in [1,2,3] %}\"\n       \"{% set x = i %}\"\n       \"{% endfor %}[{{ x }}]\")",
          steps: [["Template(src).render()", "[]"]]
        },
        trick: "Anything set in the loop: print empty after it.",
        trap: "Answering 3 (or 2 for `range(3)`), as Python would."
      },
      {
        id: "tp-pyhtml", concept: ["pyhtml-structure"], title: "PyHTML",
        idea: "Each function is a tag; what you pass into it goes inside the tag.",
        spot: ["`html(head(...), body(...))`", "`.render()`"],
        code: "from pyhtml import *\npage = html(\n    head(title(\"Quiz\")),\n    body(div(\"A\"), p(\"B\")))\nprint(page.render())",
        keys: [["argument", "a child of that element"], ["comma", "next sibling"], ["`render()`", "the HTML text, indented over several lines"]],
        ex: {
          run: "py", head: ["Expression", "HTML (line breaks removed)"],
          code: "from pyhtml import *\ndef flat(e):\n    lines = e.render().splitlines()\n    return \"\".join(s.strip() for s in lines)",
          steps: [["flat(div(\"A\", p(\"B\")))", "<div>A<p>B</p></div>"], ["flat(body(div(\"A\"), p(\"B\")))", "<body><div>A</div><p>B</p></body>"]]
        },
        svg: TREE,
        trick: "Match the closing brackets: they show where each tag ends.",
        trap: "`div(\"…\"), p(\"…\")` are siblings; the `p` is not inside the `div`. Compare structure, not spacing."
      },
      {
        id: "tp-loops", concept: ["jinja-loops"], title: "Loops and macros",
        idea: "A loop writes its body once per item; a macro is a reusable block you call.",
        spot: ["`{% macro display(list) %}`", "`<p>{{ course }}</p>`"],
        code: "{% macro show(items) %}\n  {% for c in items %}<p>{{ c }}</p>{% endfor %}\n{% endmacro %}\n{{ show(courses) }}",
        lang: "jinja",
        keys: [["`macro`", "defines; prints nothing until called"], ["`<p>`", "each paragraph shows on its own line, spaced"]],
        ex: {
          run: "py", head: ["Render", "HTML"],
          code: "from jinja2 import Template\nt = Template(\n    \"{% macro show(xs) %}\"\n    \"{% for x in xs %}<p>{{ x }}</p>{% endfor %}\"\n    \"{% endmacro %}{{ show(items) }}\")",
          steps: [["t.render(items=['App1', 'App2'])", "<p>App1</p><p>App2</p>"]]
        },
        trick: "Picture the HTML, then how the browser shows it.",
        trap: "The Python list's brackets and quotes never appear: you print items, not the list."
      },
      {
        id: "tp-inherit", concept: ["jinja-inherit"], title: "Template inheritance",
        idea: "A child page reuses the parent's layout and fills its named holes.",
        spot: ["\"correct implementation of template inheritance\""],
        code: "<!-- base.html -->\n<h3>Welcome</h3>\n{% block abc %}{% endblock %}\n\n<!-- child.html -->\n{% extends \"base.html\" %}\n{% block abc %}\n  <h4>Team</h4>\n{% endblock %}",
        lang: "jinja",
        keys: [["`extends`", "names the parent file"], ["`block name`", "same name in both files"]],
        ex: {
          run: "script", head: ["Command", "Output"],
          files: { "templates/base.html": "<h3>Welcome</h3>\n{% block abc %}{% endblock %}", "templates/child.html": "{% extends \"base.html\" %}\n{% block abc %}<h4>Team</h4>{% endblock %}" },
          code: "from flask import Flask, render_template\napp = Flask(__name__)\nwith app.app_context():\n    print(render_template(\"child.html\"))",
          steps: [["python app.py", "<h3>Welcome</h3>\n<h4>Team</h4>"]]
        },
        trick: "Two things must be present: `{% extends \"…\" %}` and `{% block name %}`.",
        trap: "`{% block %}` without a name, `{% link %}`, or `{% block \"base.html\" %}` are all invalid."
      }
    ]
  };
})();
