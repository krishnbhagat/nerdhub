/* Cheat sheet cards for REST APIs and Flask-RESTful. Format: see js/cheat-data/flask-core.js. */
(function () {
  "use strict";
  var R = String.raw;
  window.CHEATDATA = window.CHEATDATA || {};
  function box(x, y, w, cls, label) {
    return '<rect x="' + x + '" y="' + y + '" width="' + w + '" height="26" rx="6" class="' + cls + '"/><text x="' + (x + w / 2) + '" y="' + (y + 17) + '" text-anchor="middle">' + label + "</text>";
  }
  var ARROW = '<defs><marker id="cs-r1" viewBox="0 0 8 8" refX="7" refY="4" markerWidth="7" markerHeight="7" orient="auto"><path d="M0 0L8 4L0 8z" class="s-fill"/></marker></defs>';
  var MAP = '<svg viewBox="0 0 320 168" role="img" aria-label="Each HTTP method on the URL calls the class method of the same name. A missing method answers 405">' + ARROW
    + '<text x="4" y="14" class="s-mut">request on /item</text><text x="316" y="14" text-anchor="end" class="s-mut">class Item(Resource)</text>'
    + [["GET", "def get", "s-ok"], ["POST", "def post", "s-ok"], ["PUT", "def put", "s-ok"], ["DELETE", "not written: 405", "s-bad"]]
      .map(function (r, i) { var y = 24 + i * 36; return box(4, y, 82, "s-box", r[0]) + '<path d="M88 ' + (y + 13) + 'H167" class="s-line" marker-end="url(#cs-r1)"/>' + box(170, y, 146, r[2], r[1]); }).join("")
    + "</svg>";

  window.CHEATDATA["rest-api"] = {
    lookup: [
      ["`class X(Resource)`, \"which requests work\"", "HTTP method calls the method of the same name; else `405`", "rest-methods"],
      ["`add_resource(X, url1, url2)`, \"which URL works\"", "every URL maps to the class; arguments must fit", "rest-urls"],
      ["`reqparse`, `marshal_with`, `fields.Integer`", "parse input first; marshal keeps listed output keys", "rest-parse"],
      ["`jsonify(...)`, \"status and mimetype\"", "`200` and `application/json`", "rest-json"],
      ["`curl -X`, `-d`, `-H`, `--json`", "`-d` sends a form; JSON needs the header", "rest-curl"],
      ["\"API vs SDK\", \"OpenAPI\", \"documentation\"", "SDK contains APIs; OAS describes REST interfaces", "rest-terms"],
      ["\"caching in REST APIs\", \"statements which are false\"", "caching cuts latency and load; `POST` not cached by default", "rest-cache"]
    ],
    cards: [
      {
        id: "rest-methods", wide: true, concept: ["resource-methods"], title: "Resource: one class, one method per verb",
        idea: "Flask-RESTful sends each HTTP request to the class method named after its verb.",
        spot: ["`class MyApi(Resource)`", "`curl URL -X PUT`", "\"what will be returned\""],
        code: R`class Item(Resource):
    def get(self):            # GET
        return {'m': 'got'}
    def put(self):            # PUT
        return {'m': 'put'}, 200
api.add_resource(Item, '/item')`,
        keys: [["no `-X`", "curl sends `GET`, whatever the URL says"], ["missing verb", "`405 Method Not Allowed`"], ["`do_something`", "a helper: no request ever calls it by itself"], ["return", "a dict becomes JSON; `dict, 201` sets the status"]],
        ex: {
          run: "restful",
          code: "class Item(Resource):\n    def get(self):\n        return {'m': 'got'}\n    def post(self):\n        return {'m': 'made'}, 201\napi.add_resource(Item, '/delete')",
          steps: [["GET /delete", "200 · {\"m\":\"got\"}"], ["POST /delete", "201 · {\"m\":\"made\"}"], ["DELETE /delete", "405 Method Not Allowed"], ["PUT /delete", "405 Method Not Allowed"]]
        },
        svg: MAP,
        tables: [{ cap: "Verbs in REST", head: ["Verb", "Intent"], rows: [["`GET`", "read"], ["`POST`", "create"], ["`PUT`", "update or replace"], ["`DELETE`", "remove"]] }],
        trick: "Ignore the words in the URL. `/delete` with plain curl still runs `get`.",
        trap: "Changing a stored dict inside a helper shows nothing until a verb method calls that helper."
      },
      {
        id: "rest-urls", concept: ["resource-urls"], title: "URLs and their arguments",
        idea: "`add_resource` attaches a class to one or more URL rules; each placeholder is passed to the verb method.",
        spot: ["`add_resource(R, '/a', '/b/<x>')`", "\"match column A with column B\"", "`def post(self, id)`"],
        code: R`api.add_resource(R, '/p',
                    '/p/<int:id>')

def get(self, id=None):  # works on both
def post(self, id):      # only with <id>`,
        keys: [["URL has `<id>`", "the verb method **must** accept `id`"], ["URL has none", "a required parameter is missing: `500`"], ["`<x>/<y>`", "two segments, in order, written with `/`"]],
        ex: {
          run: "restful",
          code: "class P(Resource):\n    def get(self):\n        return 'all'\n    def post(self, id):\n        return id\napi.add_resource(P, '/p', '/p/<int:id>')",
          steps: [["GET /p", "200 · \"all\""], ["POST /p/2", "200 · 2"], ["GET /p/2", "500 Internal Server Error"], ["POST /p", "500 Internal Server Error"], ["GET /p/abc", "404 Not Found"]]
        },
        trick: "Check three things in order: does a rule match, does the verb exist, do the parameters fit.",
        trap: "`405` means the verb is missing; `500` means the verb exists but its parameters do not fit the URL."
      },
      {
        id: "rest-parse", concept: ["reqparse-marshal"], title: "reqparse in, marshal_with out",
        idea: "`reqparse` checks and converts what arrives; `marshal_with` shapes what leaves.",
        spot: ["`parser.add_argument`", "`required=True`", "`@marshal_with(out_fields)`"],
        code: R`parser.add_argument('n', type=int, required=True)
args = parser.parse_args()

out = {'Id': fields.Integer, 'name': fields.String}
@marshal_with(out)
def get(self): ...`,
        keys: [["`required=True`", "missing value → `400`"], ["`type=int`", "converts; bad value → `400`"], ["`marshal_with`", "only listed keys are sent; no value gives `null` (`Integer` gives `0`)"], ["`fields.Integer`", "turns `'3'` into `3`"]],
        ex: {
          run: "restful",
          code: "parser = reqparse.RequestParser()\nparser.add_argument('Id')\nparser.add_argument('email')\nout = {'Id': fields.Integer, 'name': fields.String}\nclass U(Resource):\n    @marshal_with(out)\n    def post(self):\n        return parser.parse_args()\napi.add_resource(U, '/u')",
          steps: [["POST /u json {\"Id\":\"3\",\"email\":\"a@b\"}", "200 · {\"Id\":3,\"name\":null}"], ["POST /u json {}", "200 · {\"Id\":0,\"name\":null}"]]
        },
        claims: [["parser.add_argument('n', type=int, required=True) and None", "None"], ["POST /u json {}", "400 Bad Request"], ["POST /u json {\"n\":\"x\"}", "400 Bad Request"], ["POST /u json {\"n\":1}", "200 · {\"Id\":0,\"name\":null}"]],
        trick: "Start from the `fields` dictionary: its keys are exactly the keys of the answer.",
        trap: "A value that was parsed but is not listed in `fields` (here `email`) never appears."
      },
      {
        id: "rest-json", concept: ["jsonify"], title: "jsonify and content type",
        idea: "`jsonify` turns Python data into a JSON response with the matching header.",
        spot: ["`return jsonify(courses)`", "\"status code and mimetype\"", "\"which is a REST endpoint\""],
        code: R`return jsonify(courses)          # list → JSON
return jsonify({'list': items})  # dict → JSON`,
        keys: [["status", "`200` unless you change it"], ["mimetype", "`application/json`"], ["plain string", "`text/html`"]],
        ex: {
          code: "@app.route('/api/c')\ndef c():\n    return jsonify([{'id': 'CS1001'}])\n@app.route('/')\ndef home():\n    return '<h1>Hi</h1>'",
          steps: [["GET /api/c", "200 · [{\"id\":\"CS1001\"}]"], ["GET /", "200 · <h1>Hi</h1>"]]
        },
        claims: [["app.test_client().get('/api/c').mimetype", "application/json"], ["app.test_client().get('/').mimetype", "text/html"]],
        tables: [{ cap: "Content type by return value", head: ["View returns", "mimetype"], rows: [["`jsonify(...)`, dict, list", "`application/json`"], ["string", "`text/html`"]] }],
        trick: "`jsonify` never produces `text/javascript`, and a successful call is not `404`.",
        trap: "The outer key you add, such as `{'The list': items}`, is part of the output."
      },
      {
        id: "rest-curl", concept: ["curl-methods"], title: "Reading a curl command",
        idea: "curl is a browser without a screen: the flags choose the verb, the body and its type.",
        spot: ["`curl -X PUT -d \"a=1&b=2\" URL`", "`-H 'Content-Type: application/json'`"],
        code: R`curl -X PUT -d "status=active&role=admin" URL
# PUT, form encoded (not JSON)
curl -H 'Content-Type: application/json' \
     -d '{"val1": 27}' URL
# POST, JSON body`, lang: "text",
        keys: [["`-X`", "the verb"], ["`-d`", "body; implies `POST` and form encoding"], ["`-H`", "adds a header"], ["`--json`", "`-d` plus the JSON headers"]],
        ex: {
          run: "restful",
          code: "class Calc(Resource):\n    def post(self):\n        return {'v': request.json['val1']}\napi.add_resource(Calc, '/')",
          steps: [["POST / json {\"val1\":27}", "200 · {\"v\":27}"], ["POST / form val1=27", "415 Unsupported Media Type"], ["GET /", "405 Method Not Allowed"]]
        },
        tables: [{ cap: "What each command sends", head: ["Flags", "Verb", "Body"], rows: [["none", "`GET`", "none"], ["`-d a=1`", "`POST`", "form"], ["`-X PUT -d a=1`", "`PUT`", "form"], ["`--json '{…}'`", "`POST`", "JSON"]] }],
        trick: "No `-H` JSON header and no `--json` means the body is form data, even if it looks like JSON.",
        trap: "A view that reads `request.json` fails on a form body."
      },
      {
        id: "rest-terms", concept: ["api-concepts"], title: "API, SDK, OpenAPI, documentation",
        idea: "An API is the contract you call; an SDK is the tool box that helps you call it.",
        spot: ["\"APIs contain SDKs\"", "\"OpenAPI Specification\"", "\"endpoints, parameters, response formats\""],
        keys: [["API", "the interface a program calls"], ["SDK", "tools and libraries, often including APIs"], ["OpenAPI (OAS)", "a standard way to describe a RESTful API"], ["documentation", "lists endpoints, parameters and responses"]],
        ex: {
          concept: true, head: ["Statement", "Verdict"],
          steps: [["APIs usually contain SDKs, but SDKs do not contain APIs", "false"], ["An SDK is a group of tools for using a product or service", "true"], ["OAS describes interfaces of RESTful APIs", "true"], ["OAS is a programming language or a testing tool", "false"]]
        },
        trick: "Swap the two words and see which sentence sounds right: the **kit** is the bigger box.",
        trap: "\"API key\" and \"OAuth token\" are for access, not for describing endpoints."
      },
      {
        id: "rest-cache", concept: ["caching"], title: "Caching",
        idea: "A cache keeps a copy of a response close to the client so the server is not asked again.",
        spot: ["\"statements about caching are **false**\"", "\"proxy or frontend\""],
        keys: [["where", "browser, frontend or proxy"], ["effect", "lower latency, less load, better service"], ["`GET`", "cacheable by default"], ["`POST`", "not cached by default"]],
        ex: {
          concept: true, head: ["Statement", "Verdict"],
          steps: [["Responses can be cached in a proxy or the frontend", "true"], ["Caching degrades quality and increases latency", "false"], ["Browsers cache GET and POST by default", "false"], ["Caching optimises the network by increasing latency", "false"]]
        },
        trick: "When the question asks for the **false** statements: mark every option true or false first, then flip.",
        trap: "Reading \"false\" as \"true\" loses the whole MSQ."
      }
    ]
  };
})();
