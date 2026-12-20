/* Authored cheat sheet cards for Flask Core. Only #cheatsheet reads this folder: PYQ cards, Panic Mode, the formula
 * drawer and the topic files are untouched. tests/cheat_verify.py runs every ex.code and compares every ex.steps result.
 * Card: id, concept[] (keys in the topic file; marks come from the PYQs), title, idea, spot[], code, keys[[term, meaning]],
 * ex{code, head[2], steps[[call, result]]}, wide (full width on paper), tables[{cap, head, rows}], svg, trick, trap. Text uses `code` and **bold**. */
(function () {
  "use strict";
  var R = String.raw;
  window.CHEATDATA = window.CHEATDATA || {};

  function box(x, y, w, cls, label) {
    return '<rect x="' + x + '" y="' + y + '" width="' + w + '" height="30" rx="7" class="' + cls + '"/><text x="' + (x + w / 2) + '" y="' + (y + 19.5) + '" text-anchor="middle">' + label + '</text>';
  }
  var ARROW = function (id) { return '<defs><marker id="' + id + '" viewBox="0 0 8 8" refX="7" refY="4" markerWidth="7" markerHeight="7" orient="auto"><path d="M0 0L8 4L0 8z" class="s-fill"/></marker></defs>'; };

  var LIFE = '<svg viewBox="0 0 320 214" role="img" aria-label="Flask checks the path, then the method, then runs the view. A path miss is 404, a method miss is 405">' + ARROW("cs-a1")
    + box(14, 6, 168, "s-req", "request: GET /path?x=1")
    + box(14, 62, 168, "s-box", "1. does a rule match?")
    + box(14, 118, 168, "s-box", "2. method allowed?")
    + box(14, 174, 168, "s-ok", "3. view returns it")
    + [36, 92, 148].map(function (y) { return '<path d="M98 ' + y + 'V' + (y + 24) + '" class="s-line" marker-end="url(#cs-a1)"/>'; }).join("")
    + box(232, 62, 74, "s-bad", "404") + box(232, 118, 74, "s-bad", "405")
    + [77, 133].map(function (y) { return '<path d="M182 ' + y + 'H229" class="s-line" marker-end="url(#cs-a1)"/><text x="206" y="' + (y - 5) + '" text-anchor="middle" class="s-mut">no</text>'; }).join("")
    + '<text x="200" y="193" class="s-mut">abort() or crash</text><text x="200" y="208" class="s-mut">changes status</text></svg>';

  var TRIP = '<svg viewBox="0 0 320 168" role="img" aria-label="A redirect is two requests: a 302 answer, then a second GET to the new address">' + ARROW("cs-a2")
    + box(4, 4, 92, "s-box", "browser") + box(224, 4, 92, "s-box", "server")
    + '<path d="M50 34V164M270 34V164" class="s-dash"/>'
    + [["M50 56H267", "GET /user/admin", "s-line", 51], ["M270 86H53", "302, Location: /admin", "s-hotline", 81], ["M50 122H267", "GET /admin", "s-line", 117], ["M270 152H53", "200 Hello Admin", "s-okline", 147]]
      .map(function (a) { return '<path d="' + a[0] + '" class="' + a[2] + '" marker-end="url(#cs-a2)"/><text x="160" y="' + a[3] + '" text-anchor="middle">' + a[1] + '</text>'; }).join("")
    + '</svg>';

  window.CHEATDATA["flask-core"] = {
    lookup: [
      ["\"what will the browser render\" for a URL", "path rule → method → view; a miss is `404`, then `405`", "fl-life"],
      ["two `@app.route` lines, or two views with similar paths", "stacked rules both work; slashes must match", "fl-slash"],
      ["`<name>` in a route; \"which URL gives Not Found\"", "one placeholder = one non-empty segment", "fl-segment"],
      ["`<int:…>`, `<float:…>`, `<path:…>`", "converter must accept the text, else `404`", "fl-convert"],
      ["\"which URL triggers…\" with `?key=value`", "match the path only; read `?` with `request.args`", "fl-query"],
      ["`python app.py a b` and `sys.argv`", "list of strings; quotes keep one item", "fl-query"],
      ["`args['x']` vs `args.get('x')`, key left out", "`[]` → `400`; `.get` → `None` or default", "fl-args"],
      ["`methods=[...]`, `curl -X`, `--json`", "default is `GET` only; wrong method `405`", "fl-method"],
      ["\"output of `url_for(...)`\"", "function name → rule; extras become `?k=v`", "fl-urlfor"],
      ["`redirect(...)` in a view", "answer with the page of the **second** request", "fl-redirect"],
      ["`abort(400)`, `@app.errorhandler`", "handler's return status wins; a bare string is `200`", "fl-abort"],
      ["view returns a dict, tuple, number or nothing", "dict → JSON; `None` or int → `500`", "fl-return"],
      ["\"frontend or backend validation\", \"static or dynamic\"", "HTML attributes = front; `if` on `request.form` = back", "fl-validate"]
    ],
    cards: [
      {
        id: "fl-life", wide: true, concept: ["route-match"], title: "How Flask answers one request",
        idea: "Flask looks up the **path** in its route table, then checks the **method**, and only then runs your function.",
        spot: ["\"running locally on 127.0.0.1:5000\"", "\"what is the status code\"", "two decorators on one view"],
        code: R`@app.route('/work')  # rule 1
@app.route('/home')  # rule 2
def task():          # path, method OK
    return 'Hi'      # status 200`,
        keys: [["rule", "the path pattern; the `?query` is never part of it"], ["endpoint", "the view's name, here `task`"], ["methods", "left out means `GET` (plus `HEAD`, `OPTIONS`)"]],
        ex: {
          code: R`@app.route('/work')
@app.route('/home')
def task():
    return 'Reporting'`,
          steps: [["GET /home", "200 · Reporting"], ["GET /work", "200 · Reporting"], ["GET /task", "404 Not Found"], ["POST /home", "405 Method Not Allowed"]]
        },
        svg: LIFE,
        tables: [{
          cap: "Status codes these questions use", head: ["Code", "Means", "Typical cause"],
          rows: [["`200`", "OK", "view or error handler returned a plain body"], ["`201`", "Created", "view returned `body, 201`"], ["`302`", "Found", "`redirect(...)`"], ["`308`", "Permanent redirect", "rule ends in `/`, URL does not"],
            ["`400`", "Bad Request", "`abort(400)`, missing `args['k']`"], ["`404`", "Not Found", "no rule matches, `abort(404)`"], ["`405`", "Method Not Allowed", "path matches, method does not"], ["`415`", "Unsupported Media Type", "`get_json()` on a non-JSON body"], ["`500`", "Server Error", "view crashed or returned `None`"]]
        }],
        trick: "Write the route table first: `path → function (methods)`. Most options fall to a path that is not in it.",
        trap: "The function name is not a URL. `def task()` does not create `/task`."
      },
      {
        id: "fl-segment", concept: ["dynamic-segment"], title: "Placeholders: one segment each",
        idea: "`<name>` copies whatever sits between two slashes into your function argument, as text.",
        spot: ["`/user/<name>`", "\"which URL renders Not Found\"", "\"/user/ with nothing after it\""],
        code: R`@app.route('/user/<name>')
def user(name):          # same word as in < >
    return 'Hi ' + name  # always a str`,
        keys: [["segment", "the text between two `/` characters"], ["`<name>`", "needs at least one character and no `/`"], ["`id=2001`", "legal text: it is captured as the string `id=2001`"]],
        ex: {
          code: R`@app.route('/user/<name>')
def user(name):
    return f'Hello, {name}!'`,
          steps: [["GET /user/07", "200 · Hello, 07!"], ["GET /user/id=2001", "200 · Hello, id=2001!"], ["GET /user/BS?id=101", "200 · Hello, BS!"], ["GET /user/", "404 Not Found"], ["GET /user/10/greet", "404 Not Found"]]
        },
        trick: "Count segments. The URL path and the rule must have the same number (only `path:` may swallow more).",
        trap: "`if name: … else:` in the view is bait. An empty segment never reaches the view: it is `404`."
      },
      {
        id: "fl-convert", concept: ["converters"], title: "Converters: int, float, path",
        idea: "A converter is a filter on the segment: if the text does not fit, Flask treats the rule as not matching.",
        spot: ["`<int:n>`", "`<path:subject>`", "\"which routes can take /user/55\""],
        code: R`<id>        # same as <string:id>
<int:n>     # digits only → int
<float:x>   # digits.digits → float
<path:rest> # a string that keeps slashes`,
        keys: [["`int`", "`07` → `7`; `-1` and `1.5` do not match"], ["`float`", "`55` does **not** match; it needs a point"], ["`path`", "captures `a/b/c` in one argument"]],
        ex: {
          code: R`@app.route('/n/<int:n>')
def num(n): return str(n + 1)
@app.route('/f/<float:x>')
def flt(x): return str(x * 2)
@app.route('/p/<path:s>')
def sub(s): return s`,
          steps: [["GET /n/07", "200 · 8"], ["GET /n/-1", "404 Not Found"], ["GET /f/55", "404 Not Found"], ["GET /f/2.5", "200 · 5.0"], ["GET /p/web/Python?level=a", "200 · web/Python"]]
        },
        trick: "`/user/<id>` and `/user/<int:id>` both accept `/user/55`. `/user/id` and `<float:id>` do not.",
        trap: "`range(n + 1)` includes `n`. `/numbers/5` prints `0, 1, 2, 3, 4, 5`."
      },
      {
        id: "fl-slash", concept: ["trailing-slash"], title: "The trailing slash",
        idea: "A rule ending in `/` forgives a missing slash by redirecting; a rule without it forgives nothing.",
        spot: ["`'/home'` and `'/home/'`", "`'//'` in a route", "\"which page is shown\""],
        code: R`@app.route('/docs/')
# /docs/ → 200    /docs  → 308 to /docs/
@app.route('/info')
# /info  → 200    /info/ → 404`,
        keys: [["`308`", "the browser follows it, so you still see the page"], ["both defined", "`/home` and `/home/` are two separate rules, each served directly"]],
        ex: {
          code: R`@app.route('/docs/')
def docs(): return 'docs'
@app.route('/info')
def info(): return 'info'`,
          steps: [["GET /docs/", "200 · docs"], ["GET /docs", "308 → /docs/"], ["GET /info", "200 · info"], ["GET /info/", "404 Not Found"]]
        },
        trick: "If both spellings have their own view, pick the view whose rule matches the URL character for character.",
        trap: "The redirect only adds a slash. It never removes one."
      },
      {
        id: "fl-query", concept: ["query-vs-path"], title: "Path vs query string",
        idea: "Everything before `?` chooses the view; everything after it is a dictionary the view may read.",
        spot: ["`request.args`", "\"which URL will trigger get_user\"", "`/user?id=104` vs `/user/104`"],
        code: R`/course/Java?id=CS2005
└── path ──┘└─ query ─┘

@app.route('/course/<c>')  # c = 'Java'
request.args.get('id')     # 'CS2005'`,
        keys: [["`?`", "starts the query string"], ["`&`", "joins pairs: `?a=1&b=2`"], ["`sys.argv`", "words typed after `python`; `\"two words\"` stays one item"]],
        ex: {
          code: R`@app.route('/user')
def get_user():
    return request.args.get('id', 'none')`,
          steps: [["GET /user?id=104", "200 · 104"], ["GET /user", "200 · none"], ["GET /user/104", "404 Not Found"], ["GET /user&id=104", "404 Not Found"], ["GET /?id=104", "404 Not Found"]]
        },
        tables: [{
          cap: "Where does the value come from?", head: ["Sent as", "Read it with", "Looks like"],
          rows: [["path segment", "function argument", "`/user/104`"], ["query string", "`request.args`", "`?id=104`"], ["form body", "`request.form`", "`-d id=104`"], ["JSON body", "`get_json()` or `.json`", "`--json '{…}'`"]]
        }],
        trick: "Delete the `?…` part before matching. Then match what is left.",
        trap: "A query string never fills a `<placeholder>`, and `&` without a `?` is just part of the path."
      },
      {
        id: "fl-args", concept: ["args-missing"], title: "Reading arguments safely",
        idea: "`request.args` behaves like a dictionary, except that a missing `[key]` ends the request with `400`.",
        spot: ["`args['num']`", "`.get('user', 'Guest')`", "`?uname` with no `=`"],
        code: R`a = request.args
a['k']              # missing → 400
a.get('k')          # missing → None
a.get('k', 'x')     # missing → 'x'
a.get('k', type=int)  # not a number → None`,
        keys: [["`?k`", "the key exists with value `''`, so the default is **not** used"], ["type", "every value is a `str` unless you convert it"]],
        ex: {
          code: R`@app.route('/p')
def p():
    u = request.args.get('u', 'guest')
    return f"[{u}] [{request.args['k']}]"`,
          steps: [["GET /p?k=1", "200 · [guest] [1]"], ["GET /p?u&k=1", "200 · [] [1]"], ["GET /p?u=Al&k=", "200 · [Al] []"], ["GET /p?u=Al", "400 Bad Request"]]
        },
        trick: "Check the order of `if`s: `''.isalpha()` and `''.isnumeric()` are both `False`.",
        trap: "String methods change the output: `.lower()`, `.upper()` apply to the default value too."
      },
      {
        id: "fl-method", concept: ["methods-body"], title: "HTTP methods and request bodies",
        idea: "A route answers only the methods it lists, and typing a URL in the browser always sends `GET`.",
        spot: ["`methods=['POST']`", "`curl -X POST --json`", "\"Method Not Allowed\""],
        code: R`@app.route('/login', methods=['POST'])
def signin():
    data = request.get_json()  # JSON → dict`,
        keys: [["`-X POST`", "choose the method"], ["`-d a=1`", "form body; sends `POST`; read with `request.form`"], ["`--json '{…}'`", "JSON body and header; sends `POST`; read with `get_json()`"]],
        ex: {
          code: R`@app.route('/login', methods=['POST'])
def login():
    d = request.get_json()
    return 'in' if d['uid'] == 'admin' else 'no'`,
          head: ["Request", "Response"],
          steps: [["POST /login json {\"uid\":\"admin\"}", "200 · in"], ["POST /login json {\"uid\":\"x\"}", "200 · no"], ["GET /login", "405 Method Not Allowed"], ["POST /login form uid=admin", "415 Unsupported Media Type"]]
        },
        tables: [{
          cap: "Method gotchas", head: ["You do", "Method sent"],
          rows: [["type a URL, click a link", "`GET`"], ["`<form>` with no `method`", "`GET` (data goes in the query)"], ["`<form method='post'>`", "`POST`"], ["`curl URL`", "`GET`"], ["`curl --json … URL`", "`POST`"], ["`curl -X GET --json … URL`", "`GET` (`405` if only `POST` is allowed)"]]
        }],
        trick: "\"URL request in the browser\" against a POST-only route is always `405`.",
        trap: "Leaving out `methods` does not mean \"any method\". It means `GET`."
      },
      {
        id: "fl-urlfor", concept: ["url-for"], title: "url_for builds the URL",
        idea: "You give the **function name**; Flask writes out the path of its rule.",
        spot: ["`url_for('profile', …)`", "`test_request_context()`", "\"printed on the terminal\""],
        code: R`url_for('view_name',
        placeholder=value,  # fills <...>
        extra=value)        # becomes ?extra=`,
        keys: [["1st argument", "function (endpoint) name, not the path"], ["placeholder", "keyword with the same name fills `<…>`"], ["extra", "any other keyword becomes `?extra=value`"], ["missing", "an unfilled placeholder raises `BuildError`"]],
        ex: {
          code: R`@app.route('/user/<username>')
def profile(username):
    return username`,
          head: ["Call", "Result"],
          steps: [["url_for('profile', username='Raj')", "/user/Raj"], ["url_for('profile', username='Raj K')", "/user/Raj%20K"], ["url_for('profile', username='Raj', tab=2)", "/user/Raj?tab=2"], ["url_for('profile')", "BuildError"]]
        },
        trick: "Extras keep the order you wrote them: `a=1, b=2` → `?a=1&b=2`.",
        trap: "`url_for('/user')` is wrong: pass the function's name, never a path."
      },
      {
        id: "fl-redirect", concept: ["redirect-flow"], title: "Redirect is two requests",
        idea: "`redirect` sends back an address, and the browser asks again at that address.",
        spot: ["`redirect(url_for(...))`", "\"Go back\" link", "\"what will the browser show\""],
        code: R`return redirect(url_for('admin'))  # 302`,
        keys: [["`302`", "\"go to the `Location` address\""], ["2nd request", "always routed from the top again"]],
        ex: {
          code: R`@app.route('/admin')
def admin(): return 'Hello Admin'
@app.route('/user/<name>')
def user(name):
    if name == 'admin':
        return redirect(url_for('admin'))
    return 'Hi ' + name`,
          steps: [["GET /user/admin", "302 → /admin"], ["GET /admin", "200 · Hello Admin"], ["GET /user/ravi", "200 · Hi ravi"]]
        },
        svg: TRIP,
        trick: "For \"what is shown\", skip the `302` and read the target view's `return`.",
        trap: "If the target path matches no rule, the final page is `Not Found`."
      },
      {
        id: "fl-abort", concept: ["abort-status", "errorhandler-status"], title: "abort and error handlers",
        idea: "`abort` stops the view at once; the matching error handler then writes the whole response, status included.",
        spot: ["`abort(400, \"…\")`", "`@app.errorhandler(404)`", "\"status code of the response\""],
        code: R`abort(404)                # view stops here

@app.errorhandler(404)
def missing(e):
    return 'not found'    # status 200!
    # return 'not found', 404  keeps 404`,
        keys: [["handler body", "replaces the default error page"], ["handler status", "whatever it returns; a bare body is `200`"], ["which handler", "the one for the **raised** code; unmatched paths raise `404`, wrong methods `405`"]],
        ex: {
          code: R`@app.route('/v/<int:n>')
def v(n):
    if n % 2: abort(400)
    return f'ok {n}'
@app.errorhandler(400)
def bad(e): return 'odd number'`,
          steps: [["GET /v/3", "200 · odd number"], ["GET /v/4", "200 · ok 4"], ["GET /v/x", "404 Not Found"]]
        },
        trick: "Find the **first** failure: path (`404`), method (`405`), then the view's `abort`.",
        trap: "A `404` handler does not run for a `405`. A POST-only route opened in the browser shows `Method Not Allowed`."
      },
      {
        id: "fl-return", concept: ["view-return"], title: "What a view may return",
        idea: "Whatever the function returns is turned into the response body and status.",
        spot: ["`return details` (a dict)", "`return body, 201`", "a loop with `return` inside"],
        code: R`return 'text'       # 200, text/html
return {'a': 1}     # 200, JSON
return 'made', 201  # body, status`,
        keys: [["`return` in `for`", "the function ends on the first item"], ["`else` return", "check that every path returns something"]],
        ex: {
          code: R`@app.route('/d')
def d(): return {'Course': 'MAD1'}
@app.route('/t')
def t(): return 'made', 201
@app.route('/none')
def none(): pass`,
          steps: [["GET /d", "200 · {\"Course\":\"MAD1\"}"], ["GET /t", "201 · made"], ["GET /none", "500 Internal Server Error"]]
        },
        trick: "Looking up users in a loop: see whether the `else: return` sits **inside** the loop. If it does, only the first user is ever checked.",
        trap: "Returning `None` or a plain number is a crash (`500`), not an empty page."
      },
      {
        id: "fl-validate", concept: ["validation-rendering"], title: "Frontend vs backend validation",
        idea: "The browser checks HTML attributes before sending; your Python checks the data after it arrives.",
        spot: ["`required`, `type='email'`", "`if name == \"\":`", "\"statically / dynamically generated\""],
        code: R`<input name="u" required>   <!-- front -->

if request.form['u'] == '':   # back
    return redirect('/add')`,
        keys: [["frontend", "HTML5 attributes or JavaScript, runs in the browser"], ["backend", "an `if` in the view, runs on the server"], ["dynamic", "HTML produced by code when requested"], ["static", "a file sent unchanged"], ["SSR", "the server builds the HTML"]],
        ex: {
          code: R`@app.route('/signup', methods=['GET', 'POST'])
def signup():
    if request.method == 'GET':
        return "<input name='u' required>"
    u = request.form['u']
    return 'empty' if u == '' else 'ok'`,
          steps: [["GET /signup", "200 · <input name='u' required>"], ["POST /signup form u=", "200 · empty"], ["POST /signup form u=asha", "200 · ok"]]
        },
        trick: "Look for both: an attribute in the HTML **and** an `if` on `request.form` means both kinds are present.",
        trap: "A `<style> input:valid` rule is not validation. `required` in HTML does not stop a `curl` request, so it is never backend."
      }
    ]
  };
})();
