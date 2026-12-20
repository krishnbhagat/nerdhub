/* Cheat sheet cards for Frontend: HTML, CSS, JavaScript and the DOM. Format: see js/cheat-data/flask-core.js. */
(function () {
  "use strict";
  window.CHEATDATA = window.CHEATDATA || {};
  function box(x, y, w, cls, label) {
    return '<rect x="' + x + '" y="' + y + '" width="' + w + '" height="28" rx="7" class="' + cls + '"/><text x="' + (x + w / 2) + '" y="' + (y + 18.5) + '" text-anchor="middle">' + label + "</text>";
  }
  var ARROW = function (id) { return '<defs><marker id="' + id + '" viewBox="0 0 8 8" refX="7" refY="4" markerWidth="7" markerHeight="7" orient="auto"><path d="M0 0L8 4L0 8z" class="s-fill"/></marker></defs>'; };

  var TYPING = '<svg viewBox="0 0 320 70" role="img" aria-label="With minlength 5 and maxlength 8 the field is red for 1 to 4 characters and green from 5 to 8, and typing stops at 8">'
    + box(4, 22, 104, "s-bad", "1 to 4: red") + box(112, 22, 104, "s-ok", "5 to 8: green") + box(220, 22, 96, "s-box", "9th: blocked")
    + '<text x="112" y="14" text-anchor="middle" class="s-mut">minlength=5</text><text x="218" y="66" text-anchor="middle" class="s-mut">maxlength=8</text></svg>';

  var LADDER = '<svg viewBox="0 0 320 62" role="img" aria-label="CSS priority from strongest to weakest: inline style, id, class, tag">'
    + box(4, 22, 70, "s-bad", "style=") + box(86, 22, 70, "s-box", "#id") + box(168, 22, 70, "s-box", ".class") + box(250, 22, 66, "s-box", "tag")
    + '<text x="4" y="14" class="s-mut">strongest</text><text x="316" y="14" text-anchor="end" class="s-mut">weakest</text>'
    + '<text x="80" y="41" text-anchor="middle">&gt;</text><text x="162" y="41" text-anchor="middle">&gt;</text><text x="244" y="41" text-anchor="middle">&gt;</text></svg>';

  var PARTIAL = '<svg viewBox="0 0 320 96" role="img" aria-label="The page asks the server in the background and changes only one part of itself">' + ARROW("cs-f1")
    + box(4, 8, 112, "s-box", "page stays") + box(214, 8, 102, "s-box", "server") + box(4, 60, 112, "s-ok", "one part changes")
    + '<path d="M119 17H211" class="s-line" marker-end="url(#cs-f1)"/><text x="165" y="12" text-anchor="middle">request</text>'
    + '<path d="M214 33C170 40 150 70 119 74" class="s-okline" marker-end="url(#cs-f1)"/><text x="190" y="70">data</text></svg>';

  window.CHEATDATA["frontend"] = {
    lookup: [
      ["`required`, `minlength`, `:valid`, \"letter by letter\"", "invalid below minlength; typing stops at maxlength", "fe-validation"],
      ["\"order matters\", external `.js` file", "`<ol>` ordered, `<ul>` not; `<script src>`", "fe-html"],
      ["\"valid JSON\", `JSON.parse`", "double-quoted keys; arrays hold values only", "fe-json"],
      ["`getElementsByTagName`, `innerHTML +=`, \"DOM\"", "the collection is live: count the elements now", "fe-dom"],
      ["\"asynchronous\", \"without reloading\"", "AJAX updates part of a page", "fe-ajax"],
      ["`[id~=out]`, attribute selector", "matches a whole space-separated word", "fe-attr"],
      ["`alert`, `console.log`, \"dialogue box\"", "only `alert` opens a dialog", "fe-output"],
      ["several colours on one element", "inline > id > class > tag", "fe-css"]
    ],
    cards: [
      {
        id: "fe-validation", wide: true, concept: ["form-validation"], title: "HTML5 form validation",
        idea: "The browser checks the field against its attributes before anything is sent.",
        spot: ["\"letter by letter\"", "`:valid` / `:invalid` colours", "\"if the field is left empty\""],
        code: "<input required minlength=\"5\"\n       maxlength=\"8\" type=\"password\">\n\ninput:valid   { background: green; }\ninput:invalid { background: red; }",
        lang: "js",
        keys: [["`required`", "empty is invalid; submit shows \"Please fill out this field.\""], ["`minlength`", "invalid while the user has typed fewer characters"], ["`maxlength`", "the browser will not accept more"], ["`type=\"email\"`", "needs the shape `a@b`; `type=\"text\"` checks no format"]],
        ex: {
          run: "browser", lang: "js", head: ["Keys typed", "Colour or value"],
          code: "<input minlength=\"5\" maxlength=\"8\">\n<style>\n  input:valid   { background: green; }\n  input:invalid { background: red; }\n</style>",
          steps: [["type \"mad1\"", "red"], ["type \"mad1p\"", "green"], ["type \"mad1password\"", "green"], ["document.querySelector('input').value", "mad1pass"]]
        },
        svg: TYPING,
        tables: [{ cap: "Who checks what", head: ["Check", "Runs", "When"], rows: [["HTML5 attributes", "browser", "before `submit` fires"], ["`onsubmit` JavaScript", "browser", "after HTML5 passes"], ["server code", "server", "after the data arrives"]] }],
        trick: "Count the characters after each keystroke and compare with the two limits.",
        trap: "An empty `required` field shows the **browser's** message, not your `alert`. Both are client-side, not backend."
      },
      {
        id: "fe-html", concept: ["html-structure"], title: "HTML structure",
        idea: "HTML says what the content is, CSS how it looks, JavaScript what it does.",
        spot: ["\"order does not matter\"", "\"external JavaScript file\"", "\"HTML defines…\""],
        code: "<ul><li>flour</li></ul>   <!-- any order -->\n<ol><li>mix</li></ol>     <!-- in order -->\n<script src=\"app.js\"></script>",
        lang: "js",
        keys: [["`<ul>`", "unordered list: bullets"], ["`<ol>`", "ordered list: numbers"], ["`src`", "file for `<script>`; `href` is for links"]],
        ex: {
          run: "browser", lang: "js", head: ["Expression", "Result"],
          code: "<ul><li>flour</li><li>eggs</li></ul>\n<ol><li>mix</li></ol>",
          steps: [["document.querySelector('ol').innerText", "mix"], ["document.querySelectorAll('li').length", "3"]]
        },
        tables: [{ cap: "Three layers", head: ["Layer", "Job", "Required?"], rows: [["HTML", "content", "yes"], ["CSS", "styling", "no"], ["JavaScript", "behaviour", "no, it adds to the page"]] }],
        trick: "Order matters → `<ol>`.",
        trap: "\"JavaScript is always the core part of the front end\" is false."
      },
      {
        id: "fe-json", concept: ["json-syntax"], title: "Valid JSON",
        idea: "JSON is a strict text format: braces hold named values, brackets hold a list.",
        spot: ["\"valid JSON format\"", "`JSON.parse(txt)`", "`obj.name`"],
        code: "{\"name\": \"Nick\",\n \"married\": false,\n \"phones\": [2125551234, \"212-444\"]}",
        lang: "js",
        keys: [["`{ }`", "object: `\"key\": value` pairs"], ["`[ ]`", "array: values only, types may mix"], ["keys, strings", "double quotes only"], ["`JSON.parse`", "text to object; read with `obj.key`"]],
        ex: {
          run: "browser", lang: "js", head: ["Text", "Verdict"],
          code: "<script>\nfunction ok(t) {\n  try { JSON.parse(t); return \"valid\"; }\n  catch (e) { return \"invalid\"; }\n}\n</script>",
          steps: [["ok('{\"a\": [1, \"2\"]}')", "valid"], ["ok('{\"a\": false}')", "valid"], ["ok('{\"a\": [\"k\": 1]}')", "invalid"], ["ok(\"{'a': 1}\")", "invalid"]]
        },
        trick: "Scan for `[` and check there is no `key:` directly inside it.",
        trap: "An array that mixes numbers and strings is still valid."
      },
      {
        id: "fe-dom", concept: ["dom-live"], title: "The DOM and live collections",
        idea: "The DOM is the page as objects a program can read and change.",
        spot: ["`getElementsByTagName`", "`innerHTML +=`", "\"statements about the DOM\""],
        code: "const items =\n  document.getElementsByTagName(\"li\");\nlist.innerHTML += \"<li>two</li>\";\nitems.length   // counts the new one",
        lang: "js",
        keys: [["live", "`getElementsBy…` updates itself as the page changes"], ["`innerHTML +=`", "adds the new elements to the content"], ["DOM", "an abstract model and programming interface; it **can** change; other languages can use it too"]],
        ex: {
          run: "browser", lang: "js", head: ["Expression", "Result"],
          code: "<ol id=\"lst\"><li>one</li></ol>\n<script>\nconst items = document.getElementsByTagName(\"li\");\nlst.innerHTML += \"<li>two</li><li>three</li>\";\n</script>",
          steps: [["items.length", "3"], ["items[2].innerText", "three"]]
        },
        trick: "Count the `<li>` present at the moment `.length` is read.",
        trap: "The variable was assigned when there was one item, but the answer is the count now."
      },
      {
        id: "fe-ajax", concept: ["ajax"], title: "Asynchronous updates (AJAX)",
        idea: "The page fetches data in the background and redraws only what changed.",
        spot: ["\"asynchronous communication\"", "\"without loading the entire page\""],
        code: "fetch(\"/api/marks\")\n  .then(r => r.json())\n  .then(d => box.innerText = d.total);",
        lang: "js",
        keys: [["AJAX", "the technique: request without a page reload"], ["advantage", "faster response, better user experience"], ["asynchronous", "the user need not wait for the reply"]],
        ex: {
          concept: true, head: ["Question", "Answer"],
          steps: [["Updates without a full reload?", "AJAX"], ["Must the client block until the reply?", "no"], ["CGI, FTP or SMTP do this?", "no"]]
        },
        svg: PARTIAL,
        trick: "If an option says \"both\" speed of response and no reload, it is usually the full answer.",
        trap: "Asynchronous updates do not require a high-speed connection."
      },
      {
        id: "fe-attr", concept: ["attr-selectors"], title: "Attribute selector `~=`",
        idea: "`~=` splits the attribute at spaces and looks for one exact word.",
        spot: ["`[id~=out]`", "`[class~=out]`", "ids like `out-text`"],
        code: "[id~=out]    { border: 10px solid red; }\n[class~=out] { border: 5px solid yellow; }",
        lang: "text",
        keys: [["`[a~=out]`", "`out` is one whole word of attribute `a`"], ["`out-text`", "one word: a hyphen does not split"], ["`outcontent`", "one word: no match"]],
        ex: {
          run: "browser", lang: "js", head: ["Element", "Matches [class~=out]"],
          code: "<p class=\"out\"></p><p class=\"big out\"></p>\n<p class=\"out-text\"></p><p class=\"outcontent\"></p>\n<script>\nconst m = i => document.querySelectorAll(\"p\")[i]\n  .matches(\"[class~=out]\");\n</script>",
          steps: [["m(0)   // \"out\"", "true"], ["m(1)   // \"big out\"", "true"], ["m(2)   // \"out-text\"", "false"], ["m(3)   // \"outcontent\"", "false"]]
        },
        trick: "Say the attribute value aloud, pausing only at spaces. Is one piece exactly `out`?",
        trap: "`id=\"out\"` gets the `[id~=out]` colour, not the class rule's."
      },
      {
        id: "fe-output", concept: ["js-output"], title: "Where does JavaScript write?",
        idea: "Each output call has its own destination.",
        spot: ["\"dialogue box\"", "buttons with `onclick`"],
        code: "alert(\"hi\")           // dialog box\nconsole.log(\"hi\")     // developer tools\nconsole.error(\"hi\")   // developer tools\ndocument.write(\"hi\")  // the page itself",
        lang: "js",
        keys: [["dialog", "a box in front of the page"], ["console", "visible only in developer tools"]],
        ex: {
          concept: true, head: ["Call", "Appears in"],
          steps: [["alert()", "dialog box"], ["console.log()", "console"], ["console.error()", "console, in red"], ["document.write()", "the page"]]
        },
        trick: "\"Dialogue box\" → `alert`.",
        trap: "`console.error` looks alarming but opens no box."
      },
      {
        id: "fe-css", concept: ["css-cascade"], title: "Which CSS rule wins?",
        idea: "The most specific rule wins, wherever it sits in the file.",
        spot: ["one element with `id`, `class` and `style`"],
        code: "p     { color: blue; }\n.text { color: green; }\n#para { color: red; }\n<p id=\"para\" class=\"text\"\n   style=\"color: black\">",
        lang: "text",
        keys: [["inline", "`style=` on the element"], ["`#id`", "beats any class"], ["`.class`", "beats a tag"], ["tie", "the later rule wins"]],
        ex: {
          run: "browser", lang: "js", head: ["Element", "Colour"],
          code: "<style>\n  p{color:blue} .t{color:green} #x{color:red}\n</style>\n<p>a</p><p class=\"t\">b</p>\n<p id=\"x\" class=\"t\">c</p>\n<p id=\"x\" style=\"color:black\">d</p>\n<script>\nconst el = document.querySelectorAll(\"p\");\nconst c = i => getComputedStyle(el[i]).color;\n</script>",
          steps: [["c(0)   // tag", "rgb(0, 0, 255)"], ["c(1)   // class", "rgb(0, 128, 0)"], ["c(2)   // id + class", "rgb(255, 0, 0)"], ["c(3)   // inline", "rgb(0, 0, 0)"]]
        },
        svg: LADDER,
        trick: "Look for `style=` first; if present, you are done.",
        trap: "Choosing the last rule in `<style>` instead of the most specific one."
      }
    ]
  };
})();
