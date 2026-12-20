/* rest-api: APIs, curl, jsonify, Flask-RESTful resources, reqparse, marshal_with, caching. Teaching prose is [ADDED].
 * Every output is checked in tests/assertions_rest-api.py (Flask 3.1.3, Flask-RESTful 0.3.10). */
APP.registerTopic("rest-api",{
 name:"REST APIs & Flask-RESTful",
 intro:"This topic turns a web server into a data service. An **API** answers with **JSON** instead of HTML, and clients pick an **HTTP method** to say what they want. You learn `jsonify`, **Flask-RESTful** resources, `reqparse` and `marshal_with`, and how to call an API with **curl**.\n\nMost PYQs ask what a curl command returns: which method of the resource runs, whether the URL's arguments fit it, and what JSON and status code come back.",
 tagline:"Serving data instead of pages: JSON responses, resource classes, curl, and the rules Flask-RESTful follows.",
 story:"A web page is for people; an **API** is for programs. Instead of HTML, an API endpoint answers with **JSON**, and clients (a phone app, JavaScript, or `curl` in a terminal) choose an **HTTP method** to say what they want: GET to read, POST to create, PUT to update, DELETE to remove.\n\nFlask can return JSON directly, and the **Flask-RESTful** extension groups the methods for one resource into a class. Most PYQs here ask what a curl command returns: which method runs, whether it gets the URL's arguments, and what JSON comes back.",
 mindmap:{center:"REST API",branches:[
  {t:"Ideas",kids:["API vs SDK","OpenAPI (OAS)","documentation"]},
  {t:"HTTP + curl",kids:["-X METHOD","-d data","-H header","--json"]},
  {t:"JSON in Flask",kids:["jsonify","dict return","application/json"]},
  {t:"Flask-RESTful",kids:["Resource class","method = HTTP verb","add_resource(urls)"]},
  {t:"Input/output",kids:["reqparse","marshal_with + fields"]},
  {t:"Caching",kids:["store responses","GET cacheable","lower latency"]}]},
 connect:[["route","Resource","add_resource maps URLs to a class instead of a function"],["converters","method arguments","each <placeholder> is passed to the method"],["methods list","405","a verb with no method in the class is not allowed"],["jsonify","marshal_with","both produce JSON; marshal_with also filters and converts fields"]],
 roadmap:[["Start here: JSON and HTTP for programs","start"],["APIs, SDKs, OpenAPI","concepts"],["HTTP methods with curl","curl"],["JSON responses","jsonify"],["Resource classes","resource"],["URLs and arguments","urls"],["reqparse and marshal_with","reqparse"],["Caching and status codes","caching"]],
 prereqs:["rf-http"],
 concepts:{
  "api-concepts":{name:"API, SDK, OpenAPI and documentation",sub:"api-concepts-oas-caching",ease:1,repair:"An API is the set of operations a service exposes. An SDK is a kit of tools for building with a product, and it usually contains API libraries, not the other way round. The OpenAPI Specification is a standard format for describing REST APIs, and API documentation (the reference) lists endpoints, parameters and responses."},
  "curl-methods":{name:"HTTP methods with curl",sub:"api-concepts-oas-caching",ease:1,repair:"`curl URL` sends GET. `-X PUT` (or POST, DELETE) sets the method, `-d \"a=1&b=2\"` sends form-encoded data, `-H \"Content-Type: application/json\" -d '{...}'` sends JSON, and `--json '{...}'` does both and uses POST unless `-X` says otherwise. Lower-case method names are upper-cased by Flask."},
  "caching":{name:"Caching",sub:"api-concepts-oas-caching",ease:2,repair:"Caching stores responses (in the browser, a proxy or a CDN) so repeated requests do not reach the server. It lowers latency and server load. By default GET responses can be cached; POST responses are not cached by default."},
  "jsonify":{name:"JSON responses in Flask",sub:"jsonify",ease:1,repair:"`jsonify(x)` and returning a dict (or list) both send JSON with status 200 and mimetype `application/json`. The structure is kept exactly: a list stays a list inside the JSON, so a dict holding a list prints with `[ ]`."},
  "resource-methods":{name:"Resource classes and method mapping",sub:"flask-restful",ease:2,repair:"In Flask-RESTful each HTTP method calls the class method with the same name (`get`, `post`, `put`, `delete`). Every URL given to `add_resource` accepts every method the class defines; a verb the class lacks gives 405. Whatever arguments the URL supplies are passed to the method, so a method that does not accept them raises TypeError (500)."},
  "resource-urls":{name:"URLs and arguments for resources",sub:"flask-restful",ease:2,repair:"`add_resource(Cls, \"/a/<int:x>\", \"/b\")` registers several URLs for one class. URL matching follows the normal rules: one non-empty segment per placeholder, converters filter, trailing-slash rules apply, and a query string never fills a placeholder. Check that the method's parameters match what each URL supplies."},
  "reqparse-marshal":{name:"reqparse and marshal_with",sub:"flask-restful",ease:3,repair:"`reqparse.RequestParser` reads named arguments from the JSON body or form; with `type=int` it converts, and with `required=True` a missing argument gives 400. `@marshal_with(fields)` keeps only the listed fields and converts each to its declared type, so extra keys disappear and `fields.Integer` turns `\"3\"` into `3`."}
 },
 sections:[
 {id:"start",mistakes:[["JSON is the same as a Python dict.","JSON is text; Python turns it into a dict when it reads it, and back into text when it sends it.","What type does json.dumps return? (a string.)"],["Python's True is written True in JSON.","JSON writes true, false and null in lower case.","json.dumps({\"ok\": True})? ({\"ok\": true}.)"],["An API needs a browser to call it.","Any program can call it: curl, a phone app, a Python script.","Can curl call a Flask API? (Yes.)"]],terms:[["JSON","a text format for data, readable by any language"],["serialise","turn a Python value into JSON text (json.dumps)"],["parse","turn JSON text back into a value (json.loads)"],["endpoint","one URL plus method that an API answers"],["Content-Type","the header that says what format the body is in"],["status code","the three-digit result of a request"]],title:"Start here: JSON and HTTP for programs, from zero",studying:"what an API exchanges and how Python reads it",why:"every REST PYQ is a request and a JSON reply; reading both exactly is the whole skill",plain:"An API is a web server that answers programs with JSON instead of answering people with pages.",concepts:["jsonify","api-concepts"],
  diagnostic:{id:"ra-diag-s",concept:"jsonify",type:"MCQ",stem:"How does JSON write Python's None?",options:["null","None","nil","\"None\""],key:"A",diff:"easy",hints:["Lower case."],explain:"null."},
  core:[
   {t:"p",text:"A web page is made for a person to look at. An **API** is made for a program to read. When a phone app shows your timetable, it asks a server's API for the data, gets back **JSON**, and draws the screen itself. Flask can do both jobs: return HTML for people, or return JSON for programs."},
   {t:"table",title:"Python values and their JSON text",head:["Python","JSON"],rows:[["`{\"ok\": True}`","`{\"ok\": true}`"],["`None`","`null`"],["`(1, 2)` (a tuple)","`[1, 2]` (an array)"],["`{1: \"x\"}` (a number key)","`{\"1\": \"x\"}` (keys are always strings) [assert:Trest-api-35]"]]},
   {t:"co",kind:"def",text:"**Serialising** turns a Python value into JSON text (`json.dumps`); **parsing** turns JSON text back into a value (`json.loads`). Flask serialises for you when a view returns a dict or list, and parses for you when you read `request.json`."},
   {t:"co",kind:"analogy",text:"JSON is like a form that every country can read: it has fixed boxes (objects with quoted keys, arrays, strings, numbers, true, false, null). Python fills the form in its own words (True, None) and the form is copied out in the shared words (true, null). The analogy stops at keys: on the JSON form every key is written as text, even numbers."},
   {t:"ex",level:"foundation",title:"Read a JSON reply",problem:"An API replies with `{\"name\": \"Asha\", \"marks\": [80, 92], \"passed\": true, \"note\": null}`.",asked:"After json.loads, what is data[\"marks\"][1], and what is data[\"note\"]?",idea:"Arrays become lists; null becomes None.",steps:["data[\"marks\"] is the list [80, 92]; index 1 is 92.","data[\"note\"] is None.","data[\"passed\"] is True."],answer:"92 and None",mistake:"Writing null or true in Python code: after parsing they are None and True."},
   {t:"ex",level:"exam",title:"Send JSON the right way",problem:"A Flask route reads `request.json`. Client A sends `{\"a\": 1}` with Content-Type application/json; client B sends the same text without that header.",asked:"Status for each.",idea:"Flask parses the body as JSON only when the Content-Type says it is JSON.",steps:["A: the header is right, request.json is {\"a\": 1}, status 200.","B: the body is not marked as JSON; in Flask 3 reading request.json gives 415 Unsupported Media Type.","request.get_json(silent=True) would give None instead of failing."],answer:"200 for A, 415 for B [assert:Trest-api-36]",mistake:"Assuming the body is read as JSON because it looks like JSON."}
  ],
  deep:[{t:"p",text:"**Why the header matters.** The same bytes could be JSON, a form, or plain text. HTTP lets the sender say which with Content-Type, so the receiver never guesses. curl's --json flag and requests' json= argument both set it for you."}],
  remember:["An API answers programs with JSON.","True/None/tuple become true/null/array; keys become strings.","Flask serialises returned dicts and parses request.json.","Without Content-Type: application/json, request.json gives 415."],
  teachBack:{prompt:"Why does request.json fail when a client sends valid JSON text?",model:"Flask only treats the body as JSON when the Content-Type header says application/json; without it, Flask 3 answers 415."},
  quiz:[
   {id:"ra-s-q1",concept:"jsonify",type:"MCQ",stem:"json.dumps((1, 2)) gives:",options:["[1, 2]","(1, 2)","{1, 2}","an error"],key:"A",diff:"easy",hints:["Tuples become arrays."],explain:"[1, 2].",asserts:["Trest-api-35"]},
   {id:"ra-s-q2",concept:"api-concepts",type:"MCQ",stem:"Which header says the body is JSON?",options:["Content-Type: application/json","Accept: text/html","Location","Set-Cookie"],key:"A",diff:"easy",hints:["Type of content."],explain:"Content-Type."},
   {id:"ra-s-q3",concept:"jsonify",type:"TF",stem:"request.get_json(silent=True) gives None instead of an error for a body without the JSON header.",key:"A",diff:"medium",hints:["silent."],explain:"True.",asserts:["Trest-api-36"]}
  ]},
 {id:"concepts",mistakes:[["An API contains an SDK.", "An SDK bundles tools and libraries, which often wrap an API.", "Which is the kit? (The SDK.)"]],terms:[["API", "the operations a service offers to programs"], ["SDK", "a kit of tools and libraries for using a service"], ["`OpenAPI (OAS)`", "a standard file format that describes a REST API"], ["endpoint", "one URL plus method that the API offers"]],title:"APIs, SDKs, OpenAPI and documentation",studying:"what an API is and the words around it",why:"three theory PYQs",plain:"An API is a menu of operations; docs and OpenAPI describe the menu.",concepts:["api-concepts"],
  diagnostic:{id:"ra-diag-c",concept:"api-concepts",type:"MCQ",stem:"Which usually contains the other?",options:["An API contains an SDK","An SDK contains API libraries","Neither","They are the same"],key:"B",diff:"easy",hints:["A kit of tools."],explain:"An SDK bundles tools, docs and API libraries."},
  core:[
   {t:"table",title:"Terms",head:["Term","Meaning"],rows:[["API","the operations a service exposes (for a web API: URLs, methods, request and response formats)"],["SDK","a software development kit: libraries (often wrapping an API), tools, samples, docs"],["OpenAPI Specification (OAS)","a standard, language-agnostic format (YAML/JSON) to describe REST APIs"],["API documentation / reference","the human-readable list of endpoints, parameters and response formats"],["API key / OAuth token","credentials for calling an API, not descriptions of it"]]},
   {t:"co",kind:"analogy",text:"An API is a restaurant's menu and ordering rules. An SDK is a starter kit that includes the menu plus tools to order easily. OpenAPI is a standard format for writing menus so any tool can read them. The analogy stops at money: API keys are like membership cards, not part of the menu."},
   {"t":"ex","level":"foundation","title":"SDK or API change?","problem":"S1: an SDK may include a library that calls the web API for you. S2: installing an SDK changes which requests the server accepts.","asked":"Which are correct?","idea":"An SDK is client-side tooling around an API; the server decides what it accepts.","steps":["S1 true: wrapping the calls is the usual job of an SDK.","S2 false: nothing on the server changes when you install something."],"answer":"S1 true, S2 false","mistake":"Treating SDK and API as the same thing."},
   {"t":"ex","level":"exam","title":"What an OpenAPI file gives","problem":"A front-end team must start before the server is written. The back-end team hands them an OpenAPI file.","asked":"What can they learn from it?","idea":"OpenAPI is a machine-readable description of a REST API, not running code.","steps":["It lists paths and methods, such as POST `/books`.","It lists required parameters, body fields and response shapes.","It does not run the server, store data or prove the server behaves that way."],"answer":"The agreed interface: endpoints, inputs and responses","mistake":"Expecting the file to contain the server's logic."},
   {t:"p",text:"**The verbs and what they promise.** REST uses HTTP methods as verbs on a resource. Two properties matter in exam statements: **safe** (the request does not change anything on the server) and **idempotent** (sending it twice has the same effect as sending it once)."},
   {t:"table",title:"HTTP methods in REST",head:["Method","Typical use","Safe","Idempotent"],rows:[["GET","read a resource","yes","yes"],["POST","create a new resource","no","no (two POSTs make two items)"],["PUT","replace or update a resource","no","yes"],["DELETE","remove a resource","no","yes"]]},
   {t:"ex",level:"exam",title:"Which request is not idempotent?",problem:"A client retries each request after a timeout: GET /items, PUT /items/3, DELETE /items/3, POST /items.",asked:"Which retry could create a duplicate?",idea:"Idempotent means repeating has no extra effect.",steps:["GET twice reads twice; nothing changes.","PUT twice sets item 3 to the same value.","DELETE twice: the item is gone after the first.","POST twice creates two items."],answer:"POST /items",mistake:"Picking DELETE because the second one fails: a failed second call still leaves the same state."},
   {t:"p",text:"**Resources are nouns, methods are verbs.** A REST URL names a thing (`/students/7`), never an action (`/getStudent?id=7`). The HTTP method says what to do with it. This is why the same URL can answer GET, PUT and DELETE differently."},
   {t:"table",title:"Designing URLs",head:["Not REST-style","REST-style","Method"],rows:[["/getAllStudents","/students","GET"],["/addStudent","/students","POST"],["/updateStudent?id=7","/students/7","PUT"],["/deleteStudent?id=7","/students/7","DELETE"]]}
  ],
  deep:[{t:"code",lang:"json",title:"A tiny OpenAPI fragment",src:String.raw`{
  "openapi": "3.0.0",
  "paths": {
    "/api/courses": {
      "get": {"responses": {"200": {"description": "list of courses"}}}
    }
  }
}`,lines:[[3,"Each path lists its methods and their responses."]]}],
  remember:["API = exposed operations.","SDK contains API libraries and tools.","OAS = standard description format for REST APIs.","API docs list endpoints, parameters, responses."],
  teachBack:{prompt:"What is the OpenAPI Specification for?",model:"Describing a REST API's endpoints, parameters and responses in a standard format tools can read."},
  quiz:[
   {id:"ra-c-q1",concept:"api-concepts",type:"MCQ",stem:"What describes an API's endpoints, parameters and response formats for developers?",options:["API documentation / reference","an API key","the server's source code","an OAuth token"],key:"A",diff:"easy",hints:["Reference."],explain:"The API documentation (reference)."},
   {id:"ra-c-q2",concept:"api-concepts",type:"MCQ",stem:"OpenAPI documents are usually written in:",options:["Python","YAML or JSON","HTML","SQL"],key:"B",diff:"easy",hints:["Data formats."],explain:"YAML or JSON."},
   {id:"ra-c-q3",concept:"api-concepts",type:"TF",stem:"An API key describes the API's endpoints.",key:"B",diff:"easy",hints:["Credential."],explain:"False: it is a credential."}
  ]},
 {id:"curl",mistakes:[["curl -d sends a GET.", "-d without -X sends POST.", "curl -d \"a=1\" URL: method? (POST.)"], ["-d '{\"a\":1}' sends JSON.", "It sends form-encoded data unless you set Content-Type: application/json (or use --json).", "Header needed for JSON? (Content-Type: application/json.)"]],terms:[["curl", "a command-line tool that sends HTTP requests"], ["`-X`", "sets the method, such as -X PUT"], ["`-d`", "sends data in the body"], ["`-H`", "adds a header, such as Content-Type"]],title:"HTTP methods with curl",studying:"how curl chooses the method and sends data",why:"curl commands appear in many PYQs",plain:"`-X` picks the verb, `-d` sends data, `-H` adds headers.",concepts:["curl-methods"],
  core:[
   {t:"table",title:"curl flags",head:["Flag","Meaning"],rows:[["(none)","GET"],["`-X PUT`","use method PUT (also POST, DELETE, …)"],["`-d \"a=1&b=2\"`","send form data (`application/x-www-form-urlencoded`); implies POST if no `-X`"],["`-H \"Content-Type: application/json\"`","declare the body as JSON"],["`--json '{...}'`","JSON body with JSON headers; POST unless `-X` overrides"],["`-L`","follow redirects"]]},
   {t:"code",lang:"bash",src:String.raw`curl -X PUT -d "status=active&role=admin" http://127.0.0.1:5000/u`,lines:[[1,"A PUT request with two form fields; Flask reads them in `request.form`. [assert:Trest-api-19]"]]},
   {t:"ex",level:"foundation",title:"Reading a curl command",problem:"What does `curl -X PUT -d \"status=active&role=admin\" URL` do?",asked:"Method and data format.",idea:"`-X` sets the method; `-d` sends form-encoded data.",steps:["`-X PUT`: a PUT request.","`-d \"k=v&...\"`: form-encoded data, not JSON."],answer:"a PUT request sending form data",mistake:"Calling it JSON because it carries data.",asserts:["Trest-api-19"]},
   {t:"ex",level:"exam",title:"Lower-case methods",problem:"`curl URL -X get` against a resource with `get` and `put`. Does it work?",asked:"Status.",idea:"Flask upper-cases the request method.",steps:["curl sends the method `get`.","Werkzeug upper-cases it to `GET`, which the resource supports."],answer:"it works (200)",mistake:"Expecting 405 because of the lower case.",asserts:["Trest-api-04"]},
   {t:"p",text:"**Reading a curl command flag by flag.** Read it in this order: the method (`-X`, or POST if there is `-d` and no `-X`, otherwise GET), then the headers (`-H`), then the body (`-d` or `--json`), then the URL. Whatever the server returns is printed; add `-i` to see the status line and headers as well."},
   {t:"table",title:"curl flags you meet",head:["Flag","Meaning","Example"],rows:[["`-X METHOD`","set the method","`-X DELETE`"],["`-d DATA`","send a body (form-encoded); implies POST","`-d \"a=1&b=2\"`"],["`-H \"K: V\"`","add a header","`-H \"Content-Type: application/json\"`"],["`--json DATA`","send JSON with the JSON headers; implies POST","`--json '{\"a\":1}'`"],["`-i`","print the status line and headers too","`curl -i URL`"]]},
   {t:"ex",level:"exam",title:"What method, what body?",problem:"`curl -H \"Content-Type: application/json\" -d '{\"n\": 3}' http://127.0.0.1:5000/items`",asked:"Method and how Flask reads the body.",idea:"-d without -X means POST; the header says the body is JSON.",steps:["No -X but there is -d: POST.","Content-Type is application/json, so request.json (or reqparse) reads {\"n\": 3}."],answer:"POST, body read as JSON",mistake:"Answering GET because no -X is given."}
  ],
  deep:[{t:"p",text:"**Shell quoting.** In bash, wrap JSON in single quotes: `-d '{\"a\":1}'`. Windows cmd needs double quotes with escaped inner quotes: `-d \"{\\\"a\\\":1}\"`. Both send the same JSON."}],
  remember:["No flag = GET.","`-X` sets the method.","`-d` = form data unless a JSON Content-Type header is given.","Methods are upper-cased by Flask."],
  teachBack:{prompt:"How do you send a JSON body with curl?",model:"Use `-H \"Content-Type: application/json\" -d '{...}'` or `--json '{...}'`."},
  quiz:[
   {id:"ra-u-q1",concept:"curl-methods",type:"MCQ",stem:"`curl http://127.0.0.1:5000/items` uses which method?",options:["GET","POST","PUT","HEAD"],key:"A",diff:"easy",hints:["Default."],explain:"GET."},
   {id:"ra-u-q2",concept:"curl-methods",type:"MCQ",stem:"Which flag sets the HTTP method?",options:["`-d`","`-H`","`-X`","`-L`"],key:"C",diff:"easy",hints:["X for method."],explain:"`-X`.",asserts:["Trest-api-19"]},
   {id:"ra-u-q3",concept:"curl-methods",type:"TF",stem:"`curl -X get URL` is rejected by Flask because the method is in lower case.",key:"B",diff:"medium",hints:["Upper-casing."],explain:"False: Flask upper-cases it.",asserts:["Trest-api-04"]}
  ]},
 {id:"jsonify",mistakes:[["jsonify changes lists into dicts.", "The structure is kept: a list stays a JSON array.", "jsonify({\"x\": [1, 2]}) body? ({\"x\": [1, 2]}.)"]],terms:[["JSON response", "a response whose body is JSON"], ["mimetype", "the declared type of the body, such as application/json"]],title:"JSON responses in Flask",studying:"jsonify and dict returns",why:"two PYQs on JSON response shape and mimetype",plain:"Return a dict or jsonify(...) and Flask sends JSON with status 200.",concepts:["jsonify"],
  core:[
   {t:"code",lang:"python",src:String.raw`from flask import Flask, jsonify
app = Flask(__name__)

@app.route("/api/courses")
def courses():
    return jsonify([{"id": "CS1001", "name": "CT"}])

@app.route("/")
def home():
    return {"a": 1}`,lines:[[6,"A JSON list; status 200, mimetype `application/json`. [assert:Trest-api-02]"],[10,"A dict return is also JSON with `application/json`. [assert:Trest-api-01]"]]},
   {t:"compare",title:"Ways to return JSON",cols:["","`jsonify(x)`","`return {...}`"],rows:[["Body","JSON of x","JSON of the dict"],["Status","200","200"],["Mimetype","application/json","application/json"],["Lists","yes","yes (Flask 2.2+)"]]},
   {"t":"ex","level":"foundation","title":"Status and mimetype","problem":"`return jsonify(error=\"sold out\"), 409`","asked":"Status and mimetype?","idea":"`jsonify` sets the JSON mimetype; the second item of the tuple sets the status.","steps":["The body is `{\"error\": \"sold out\"}` with mimetype application/json.","The tuple replaces the default 200 with 409."],"answer":"409, application/json","mistake":"Answering 200 because `jsonify` was used.","asserts":["Trest-api-60"]},
   {t:"ex",level:"exam",title:"A dict holding a list",problem:"`jsonify({\"items\": [ {\"a\": 1}, {\"b\": 2} ]})`. What is the shape?",asked:"The JSON.",idea:"The structure is kept: a list stays a list.",steps:["The outer value is an object with one key.","Its value is an array of two objects, printed with `[ ]`."],answer:"`{\"items\": [{\"a\": 1}, {\"b\": 2}]}`",mistake:"Merging the objects into one.",asserts:["Trest-api-01"]},
   {t:"p",text:"**Key order in Flask's JSON.** Flask sorts the keys of a JSON object alphabetically by default, both for `jsonify` and for a returned dict. `jsonify({\"b\": 1, \"a\": 2})` is sent as `{\"a\":2,\"b\":1}`. The data is the same, but if an option shows the keys in a different order, this is why."},
   {t:"table",title:"What Flask sends",head:["View returns","Body sent"],rows:[["`jsonify({\"b\": 1, \"a\": 2})`","`{\"a\":2,\"b\":1}`"],["`{\"b\": 1, \"a\": 2}`","`{\"a\":2,\"b\":1}` [assert:Trest-api-33]"]]},
   {t:"ex",level:"exam",title:"Same data, different order",problem:"A view returns `{\"name\": \"Asha\", \"age\": 20}`.",asked:"The JSON text Flask sends.",idea:"Keys are sorted: age comes before name.",steps:["Sort the keys: age, name.","Body: {\"age\":20,\"name\":\"Asha\"}."],answer:"{\"age\":20,\"name\":\"Asha\"} [assert:Trest-api-33]",mistake:"Expecting the keys in the order they were written."}
  ],
  deep:[{t:"p",text:"**Key order.** Flask's JSON provider sorts keys alphabetically by default (the setting is `app.json.sort_keys`), which can change the order you see; the content is the same."}],
  remember:["jsonify and dict returns give JSON, 200.","Mimetype application/json.","Lists stay lists."],
  teachBack:{prompt:"Why is a dict holding a list printed with square brackets inside?",model:"jsonify keeps the Python structure: the list becomes a JSON array."},
  quiz:[
   {id:"ra-j-q1",concept:"jsonify",type:"MCQ",stem:"The mimetype of `return {\"x\": 1}` in Flask 3.1 is:",options:["text/html","application/json","text/plain","text/javascript"],key:"B",diff:"easy",hints:["Dict → JSON."],explain:"application/json.",asserts:["Trest-api-01"]},
   {id:"ra-j-q2",concept:"jsonify",type:"NUM",stem:"Status code of a successful `jsonify(...)` return?",key:200,diff:"easy",hints:["OK."],explain:"200.",asserts:["Trest-api-02"]},
   {id:"ra-j-q3",concept:"jsonify",type:"TF",stem:"`jsonify({\"k\": [1, 2]})` turns the list into an object.",key:"B",diff:"easy",hints:["Structure kept."],explain:"False.",asserts:["Trest-api-01"]}
  ]},
 {id:"resource",mistakes:[["The URL name picks the method.", "The HTTP verb picks the method; the URL only matches the resource.", "PUT /delete/1: which method runs? (put.)"], ["A missing method returns 404.", "The URL matched, so a missing method gives 405.", "POST to a resource with only get: status? (405.)"]],terms:[["REST", "designing an API around resources and HTTP methods"], ["`Resource`", "a Flask-RESTful class whose get/post/put/delete methods answer the verbs"], ["`add_resource`", "registers a Resource at one or more URLs"]],title:"Resource classes and method mapping",studying:"how Flask-RESTful maps HTTP verbs to class methods",why:"7 PYQs on which method runs",plain:"GET runs get(), PUT runs put(); a missing method means 405.",concepts:["resource-methods"],
  core:[
   {t:"code",lang:"python",src:String.raw`from flask import Flask
from flask_restful import Api, Resource
app = Flask(__name__)
api = Api(app)

class Greet(Resource):
    def get(self):
        return {"greet": "Hello from GET"}
    def put(self):
        return {"greet": "Hello from PUT"}

api.add_resource(Greet, "/a", "/b")`,lines:[[6,"A resource is a class; its methods are named after HTTP verbs."],[12,"Both `/a` and `/b` accept GET and PUT; POST on either gives 405. [assert:Trest-api-04]"]]},
   {t:"flow",caption:"Which method runs?",W:360,H:400,nodes:[{id:"a",text:"request: METHOD URL",x:180,y:30,kind:"start",w:200},{id:"b",text:"URL matches a\nregistered URL?",x:180,y:115,kind:"decision",w:170,h:64},{id:"n",text:"404",x:320,y:115,kind:"end",w:60},{id:"c",text:"class has a method\nnamed METHOD?",x:180,y:220,kind:"decision",w:180,h:64},{id:"m",text:"405",x:320,y:220,kind:"end",w:60},{id:"d",text:"call it with the URL's\nplaceholders as arguments",x:180,y:320,w:220,h:46},{id:"e",text:"wrong arguments →\nTypeError → 500",x:180,y:385,kind:"end",w:200,h:40}],edges:[["a","b"],["b","n","no"],["b","c","yes"],["c","m","no"],["c","d","yes"],["d","e"]]},
   {"t":"yourMove","id":"ra-move-args","title":"Arguments from the URL","state":{"code":"class Notes(Resource):\n    def get(self):\n        return {\"all\": []}\n    def delete(self, note_id):\n        return {\"gone\": note_id}\n\napi.add_resource(Notes, \"/notes\", \"/notes/<int:note_id>\")","lang":"python","vars":{"request":"GET /notes/7"}},"prompt":"What happens?","choices":["`{\"gone\": 7}`","`{\"all\": []}`","500: get() is given note_id but does not accept it","405"],"key":"C","why":["A GET request runs get(), never delete().","get() is chosen, but it is called with note_id=7.","Yes: both URLs belong to the class, so the URL supplies note_id, and get(self) has no parameter for it. The TypeError becomes 500.","The class has a get method, so GET is allowed."]},
   {t:"ex",level:"foundation",title:"A missing verb",problem:"With `Greet` above, which of `GET /a`, `PUT /b`, `POST /a` fail?",asked:"Failing requests.",idea:"POST has no method in the class.",steps:["GET and PUT exist on every registered URL.","POST does not exist: 405."],answer:"only `POST /a`",mistake:"Thinking `/b` only accepts PUT because of its name.",asserts:["Trest-api-04"]},
   {t:"ex",level:"exam",title:"Same URL, different verb",problem:"`PUT /delete/val1` for the class in the your-move step, with a `put(self, val)` method added that returns `{\"updated\": val}`.",asked:"The response.",idea:"The URL's name means nothing; the verb picks the method.",steps:["The URL matches `/delete/<val>` with val = val1.","PUT runs `put(self, val)`.","Response: `{\"updated\": \"val1\"}`."],answer:"`{\"updated\": \"val1\"}`",mistake:"Expecting delete() because the URL says delete.",asserts:["Trest-api-18"]},
   {t:"p",text:"**Status codes from a Resource.** A resource method returns either the data (sent with 200) or a tuple: `(data, status)` or `(data, status, headers)`. A method the class lacks gives 405. A class with a `get` also answers **HEAD** and **OPTIONS**; a class without `get` gives 405 for HEAD."},
   {t:"table",title:"One class with post and put (no get, no delete)",head:["Request","Status","Why"],rows:[["POST /r (returns `{\"id\": 7}, 201`)","201","status from the tuple"],["PUT /r (returns data, 200, headers)","200","headers such as Cache-Control are added"],["HEAD /r","405","HEAD needs a get method"],["DELETE /r","405","no delete method [assert:Trest-api-28]"]]},
   {t:"ex",level:"exam",title:"HEAD and OPTIONS",problem:"`class R(Resource): def get(self): return {\"a\": 1}` registered at /r.",asked:"Status of HEAD /r and OPTIONS /r.",idea:"get also covers HEAD; OPTIONS is answered automatically.",steps:["HEAD runs like GET without a body: 200.","OPTIONS lists the allowed methods: 200."],answer:"200 and 200 [assert:Trest-api-29]",mistake:"Answering 405 for HEAD because the class has no head method."},
   {t:"p",text:"**One resource, a whole life cycle.** The clearest way to see REST is to follow one item through every verb. The class below stores items in a dictionary and returns a status that says what happened each time."},
   {t:"code",lang:"python",src:"ITEMS = {}\n\nclass Item(Resource):\n    def get(self, i):\n        return ITEMS.get(i, {\"error\": \"not found\"}), (200 if i in ITEMS else 404)\n    def put(self, i):\n        created = i not in ITEMS\n        ITEMS[i] = {\"id\": i}\n        return ITEMS[i], (201 if created else 200)\n    def delete(self, i):\n        ITEMS.pop(i, None)\n        return \"\", 204\n\napi.add_resource(Item, \"/items/<int:i>\")",lines:[[5,"Read: 200 with the item, or 404 if it does not exist."],[9,"Create or replace: 201 Created if the item did not exist, 200 OK if an existing item was replaced (204 No Content is also common)."],[12,"Delete: 204 No Content (nothing to send back)."]]},
   {t:"handTrace",title:"Follow item 1 through five requests",prompt:"Fill each status for the Item resource above, in order.",cols:["request","status"],given:[["GET /items/1","?"],["PUT /items/1","?"],["GET /items/1","?"],["DELETE /items/1","?"],["GET /items/1","?"]],blanks:[[0,1],[1,1],[2,1],[3,1],[4,1]],key:["404","201","200","204","404"]},
   {t:"co",kind:"notice",text:"The five statuses above, 404, 201, 200, 204 and 404, tell the whole story without reading any body: missing, created, found, deleted, missing again. [assert:Trest-api-37]"}
  ],
  deep:[{t:"p",text:"**Status from a tuple.** A resource method may return `(data, status)`, e.g. `return {\"message\": \"created\"}, 201`, exactly like a Flask view."}],
  remember:["Verb → method of the same name.","Every URL of a resource accepts all its methods.","Missing method → 405.","Arguments must match the URL's placeholders, or 500."],
  teachBack:{prompt:"Why does GET /delete/val1 give 500 when the class has get(self)?",model:"The URL supplies val, so Flask-RESTful calls get(val=...), and get takes no such parameter: TypeError, 500."},
  quiz:[
   {id:"ra-r-q1",concept:"resource-methods",type:"MCQ",stem:"A resource has only `get` and `post`. `DELETE` on its URL gives:",options:["200","404","405","500"],key:"C",diff:"easy",hints:["No method."],explain:"405 Method Not Allowed.",asserts:["Trest-api-04"]},
   {id:"ra-r-q2",concept:"resource-methods",type:"MCQ",stem:"`add_resource(R, \"/users\", \"/users/<int:id>\")` and `def get(self)`. `GET /users/5`?",options:["works","404","405","500"],key:"D",diff:"medium",hints:["Arguments."],explain:"`id` is passed but get takes none: TypeError, 500.",asserts:["Trest-api-14"]},
   {id:"ra-r-q3",concept:"resource-methods",type:"TF",stem:"In Flask-RESTful, PUT on a URL called `/delete/<val>` runs the class's `put` method.",key:"A",diff:"medium",hints:["The verb decides."],explain:"True.",asserts:["Trest-api-18"]}
  ]},
 {id:"urls",mistakes:[["A method can ignore URL placeholders.", "Every placeholder is passed as an argument; a method without that parameter fails with 500.", "get(self) on /x/<id>: GET /x/1? (500.)"]],terms:[["URL arguments", "values captured from the path and passed to the method"], ["`TypeError` → 500", "what happens when a method cannot accept the URL's values"]],title:"URLs and arguments for resources",studying:"registering several URLs and matching them",why:"5 PYQs ask which URL works",plain:"Normal URL rules apply; then the method must accept the URL's values.",concepts:["resource-urls"],
  core:[
   {t:"code",lang:"python",src:String.raw`class Power(Resource):
    def get(self, x, y):
        return {"output": x ** y}

api.add_resource(Power, "/<int:x>/<int:y>")`,lines:[[5,"`/6/2` → `{\"output\": 36}`; `/x=6/y=2` and `/6` → 404. [assert:Trest-api-06]"]]},
   {t:"handTrace",title:"Status for each URL",prompt:"Rule `/api/ver1/<int:tno>` and rule `/api/ver2/` (both GET). Write the status.",cols:["URL","status"],given:[["/api/ver1/12727","?"],["/api/12727","?"],["/api/ver2","?"],["/api/ver2/","?"]],blanks:[[0,1],[1,1],[2,1],[3,1]],key:["200","404","308","200"]},
   {t:"ex",level:"foundation",title:"Query string versus placeholders",problem:"For `/<int:x>/<int:y>`, which works: `/6/2`, `/x=6/y=2`, `/?x=6&y=2`?",asked:"The working URL.",idea:"Placeholders come from path segments that pass the converter.",steps:["`/6/2`: both ints: works.","`/x=6/y=2`: `x=6` is not an int: 404.","`/?x=6&y=2`: path `/` has no rule here: 404."],answer:"`/6/2`",mistake:"Writing `name=value` in the path.",asserts:["Trest-api-06"]},
   {"t":"ex","level":"exam","title":"Odd-looking segments","problem":"Rule `/files/<string:name>/<string:ext>`. Does `/files/v1.2/tar.gz` match?","asked":"Yes or no, and the values.","idea":"A string placeholder takes any text that has no `/`.","steps":["First segment: `v1.2`; second: `tar.gz`.","Dots are ordinary characters, so the rule matches."],"answer":"Yes: name = `v1.2`, ext = `tar.gz`","mistake":"Answering Not Found because of the dots.","asserts":["Trest-api-62"]},
   {t:"p",text:"**One class, several URLs, default arguments.** `api.add_resource(R, \"/r\", \"/r/<int:i>\", endpoint=\"item\")` serves both URLs with the same class. If the method has a default (`def get(self, i=0)`), the URL without the placeholder works too and uses the default."},
   {t:"code",lang:"python",src:"class R(Resource):\n    def get(self, i=0):\n        return {\"i\": i}\n\napi.add_resource(R, \"/r\", \"/r/<int:i>\", endpoint=\"item\")\n# GET /r   -> {\"i\": 0}\n# GET /r/4 -> {\"i\": 4}",lines:[[2,"The default makes i optional."],[6,"No placeholder: i takes its default. [assert:Trest-api-34]"],[7,"The placeholder fills i."]]},
   {t:"ex",level:"exam",title:"Without the default",problem:"Same registration, but the method is `def get(self, i)`.",asked:"What does GET /r give?",idea:"/r supplies no i, and the method requires one.",steps:["The URL matches /r.","get is called with no i: TypeError.","An unhandled error is a 500."],answer:"500 [assert:Trest-api-34]",mistake:"Expecting 404: the URL does match, so it is the method call that fails."}
  ],
  deep:[{t:"p",text:"**One class, several URLs.** If one URL supplies an argument and another does not, a single method cannot serve both unless it gives the parameter a default (`def get(self, id=None)`)."}],
  remember:["One segment per placeholder; converters filter.","`name=value` in a path is just text.","Trailing slash rules still apply (308).","Method parameters must match the URL."],
  teachBack:{prompt:"Why does `/x=6/y=2` give 404 for `/<int:x>/<int:y>`?",model:"The segments `x=6` and `y=2` are not integers, so the int converters reject them."},
  quiz:[
   {id:"ra-l-q1",concept:"resource-urls",type:"MCQ",stem:"Rule `/api/ver2/`. `GET /api/ver2` in a browser:",options:["404","redirects to /api/ver2/ and works","405","500"],key:"B",diff:"medium",hints:["Trailing slash."],explain:"308 to the slashed URL, then 200.",asserts:["Trest-api-09"]},
   {id:"ra-l-q2",concept:"resource-urls",type:"MCQ",stem:"Rule `/api/<string:a>/<string:b>`. Which gives 404?",options:["`/api/x/y`","`/api/x&y`","`/api/a=1/b=2`","`/api/1/2`"],key:"B",diff:"medium",hints:["How many segments?"],explain:"`/api/x&y` has only one segment.",asserts:["Trest-api-10"]},
   {id:"ra-l-q3",concept:"resource-urls",type:"TF",stem:"A query string can fill a resource's URL placeholder.",key:"B",diff:"easy",hints:["Path only."],explain:"False."}
  ]},
 {id:"reqparse",mistakes:[["marshal_with returns every key you return.", "It keeps only the listed fields and converts their types.", "Return {\"a\": 1, \"b\": 2}, fields {a}: output? ({\"a\": 1}.)"]],terms:[["`reqparse`", "reads and checks named input fields"], ["`required=True`", "a missing field gives 400 Bad Request"], ["`marshal_with`", "keeps only listed fields and converts their types"]],title:"reqparse and marshal_with",studying:"reading request arguments and shaping responses in Flask-RESTful",why:"4 PYQs, including the biggest Flask-RESTful ones",plain:"reqparse reads and checks input; marshal_with filters and converts output.",concepts:["reqparse-marshal"],
  core:[
   {t:"code",lang:"python",src:String.raw`parser = reqparse.RequestParser()
parser.add_argument("n", type=int, required=True)

class R(Resource):
    def post(self):
        return parser.parse_args()`,lines:[[2,"Read `n` from the JSON body or form, convert to int, and require it."],[6,"`curl -X POST -H \"Content-Type: application/json\" -d '{\"n\":3}'` → `{\"n\": 3}`; without `n`: 400. [assert:Trest-api-07] [assert:Trest-api-20]"]]},
   {"t":"code","lang":"python","title":"marshal_with","src":"out_fields = {\"roll\": fields.Integer, \"city\": fields.String}\n\nclass MyApi(Resource):\n    @marshal_with(out_fields)\n    def post(self):\n        return parser.parse_args()   # roll, city, phone","lines":[[1,"Only these two fields will be sent, with these types."],[4,"The returned dict is filtered and converted: `phone` is dropped and `roll` becomes an integer. [assert:Trest-api-61]"]]},
   {"t":"player","title":"From request to response","frames":[{"state":{"text":"Body: `{\"roll\": 7, \"city\": \"Pune\", \"phone\": \"999\"}`"},"caption":"The client sends three fields."},{"state":{"text":"`parse_args()` → `{\"roll\": \"7\", \"city\": \"Pune\", \"phone\": \"999\"}`"},"caption":"Without a `type`, reqparse gives strings."},{"state":{"text":"`marshal_with` → `{\"roll\": 7, \"city\": \"Pune\"}`"},"caption":"Only listed fields survive; `roll` is converted to an integer."}]},
   {t:"ex",level:"foundation",title:"A required int",problem:"`add_argument(\"n\", type=int, required=True)`. What do POST `{\"n\": 3}` and POST `{}` give?",asked:"Both responses.",idea:"type converts; required enforces.",steps:["`{\"n\": 3}` → `{\"n\": 3}`.","`{}` → 400 Bad Request (missing required argument)."],answer:"`{\"n\": 3}`, then 400",mistake:"Expecting `{\"n\": null}`.",asserts:["Trest-api-07","Trest-api-20"]},
   {"t":"ex","level":"exam","title":"Filtering output","problem":"With `out_fields` above, what does POST `{\"roll\": \"12\", \"city\": 45, \"phone\": \"999\"}` return?","asked":"The JSON.","idea":"`marshal_with` keeps only the listed keys and converts each to its field type.","steps":["All three declared arguments are parsed.","`roll` is listed as Integer: 12.","`city` is listed as String: \"45\".","`phone` is not listed, so it is dropped."],"answer":"`{\"roll\": 12, \"city\": \"45\"}`","mistake":"Keeping `phone`, or leaving the types as they were sent.","asserts":["Trest-api-61"]},
   {t:"p",text:"**reqparse options that change the result.** `location=\"args\"` reads the query string; `default=` fills a missing argument; `choices=` limits the allowed values; `type=int` converts. A value that breaks a rule gives **400**, with a JSON message naming the argument. On the way out, `marshal_with` converts each field and turns a missing key into `null`."},
   {t:"table",title:"reqparse: n (int, default 5) and c (choices red, blue) from the query string",head:["Request","Status","Parsed"],rows:[["/r","200","{\"n\": 5, \"c\": null}"],["/r?n=3&c=red","200","{\"n\": 3, \"c\": \"red\"}"],["/r?c=green","400","the message names c"],["/r?n=x","400","x is not an int [assert:Trest-api-30]"]]},
   {t:"table",title:"marshal_with: what each field does",head:["Field","Returned","Sent"],rows:[["`id: fields.String`","7","\"7\""],["`price: fields.Float`","3","3.0"],["`tags: fields.List(fields.Integer)`","[\"1\", 2]","[1, 2]"],["`missing: fields.String`","(no key)","null"],["(not listed) extra","1","dropped [assert:Trest-api-31]"]]},
   {t:"ex",level:"exam",title:"A choice that is not allowed",problem:"`parser.add_argument(\"c\", choices=(\"red\", \"blue\"), location=\"args\")`. Request /r?c=green.",asked:"Status.",idea:"A value outside choices is a client error.",steps:["green is not in (red, blue).","parse_args stops with 400 and a message about c."],answer:"400 [assert:Trest-api-30]",mistake:"Expecting c to be None: that happens only when c is missing, not when it is wrong."}
  ],
  deep:[{t:"p",text:"**Where reqparse looks.** In Flask-RESTful 0.3.10, `add_argument` reads from the JSON body and from form or query values by default. A missing optional argument comes back as `None`."}],
  remember:["reqparse reads named arguments; type converts; required → 400 if missing.","marshal_with keeps only listed fields and converts types.","Missing optional arguments are None."],
  teachBack:{prompt:"What two things does marshal_with do?",model:"It drops fields that are not listed and converts the listed ones to their declared types."},
  quiz:[
   {id:"ra-q-q1",concept:"reqparse-marshal",type:"MCQ",stem:"`required=True` and the client omits the argument. Response?",options:["200 with null","400 Bad Request","404","500"],key:"B",diff:"easy",hints:["Validation."],explain:"400.",asserts:["Trest-api-20"]},
   {id:"ra-q-q2",concept:"reqparse-marshal",type:"MCQ",stem:"`fields.Integer` applied to `\"7\"` gives:",options:["`\"7\"`","`7`","error","`null`"],key:"B",diff:"medium",hints:["Converts."],explain:"It converts to the integer 7.",asserts:["Trest-api-21"]},
   {id:"ra-q-q3",concept:"reqparse-marshal",type:"TF",stem:"Fields not listed in marshal_with's dictionary are still sent.",key:"B",diff:"easy",hints:["Filter."],explain:"False.",asserts:["Trest-api-03"]}
  ]},
 {id:"caching",mistakes:[["Caching increases latency.", "Caching serves stored copies, so responses arrive faster and the server does less.", "Second identical GET from a cache: faster or slower? (Faster.)"]],terms:[["cache", "a stored copy of a response, reused instead of asking again"], ["CDN", "servers near users that hold cached copies"], ["201 / 204", "Created / No Content"]],title:"Caching and status codes",studying:"what caching does and which responses are cached",why:"one MSQ on false statements about caching",plain:"Caching keeps copies of responses so the server is asked less.",concepts:["caching"],
  core:[
   {t:"co",kind:"def",title:"Caching",text:"A **cache** stores a response (in the browser, a proxy or a CDN) and reuses it for later identical requests, so they do not reach the server. Caching **reduces latency** and **reduces server load**. By default GET (and HEAD) responses are cacheable; POST responses are not cached by default."},
   {t:"table",title:"Status codes in APIs",head:["Code","Meaning","Typical use"],rows:[["200","OK","GET, PUT success"],["201","Created","POST created a resource"],["204","No Content","success with empty body"],["400","Bad Request","missing or invalid input"],["401","Unauthorized","credentials missing or wrong"],["404","Not Found","no such URL or record"],["405","Method Not Allowed","verb not supported"],["415","Unsupported Media Type","body is not JSON where JSON is expected"]]},
   {t:"ex",level:"foundation",title:"True or false",problem:"Caching increases latency and server load. True?",asked:"True or false.",idea:"Caching avoids trips to the server.",steps:["Fewer requests reach the server: less load.","Answers come from a nearer copy: lower latency."],answer:"false",mistake:"Thinking caching adds an extra step."},
   {t:"ex",level:"exam",title:"Which requests are cacheable by default?",problem:"Are all GET and POST requests cacheable by default in browsers?",asked:"True or false.",idea:"POST responses are not cached by default.",steps:["GET responses can be cached by default.","POST responses are cached only with explicit freshness headers, which is rare."],answer:"false",mistake:"Treating every method alike."},
   {t:"p",text:"**Errors as JSON.** In an API, errors should be JSON too. `flask_restful.abort(404, message=\"no item 9\")` stops the method and sends `{\"message\": \"no item 9\"}` with status 404 and content type application/json, unlike Flask's HTML error page."},
   {t:"code",lang:"python",src:"from flask_restful import abort\n\nclass R(Resource):\n    def get(self, i):\n        if i > 3:\n            abort(404, message=\"no item {}\".format(i))\n        return {\"i\": i}",lines:[[6,"GET /r/9 → 404 with {\"message\": \"no item 9\"}, as JSON. [assert:Trest-api-32]"]]},
   {t:"table",title:"Status codes an API uses",head:["Code","Meaning","When"],rows:[["200","OK","read or update worked"],["201","Created","POST made a new item"],["204","No Content","worked, nothing to send back"],["400","Bad Request","input missing or wrong"],["404","Not Found","no such item or URL"],["405","Method Not Allowed","URL exists, verb does not"],["500","Server Error","the code crashed"]]},
   {t:"p",text:"**How a cache decides.** A response can carry `Cache-Control: max-age=60`, which tells browsers and proxies they may reuse it for 60 seconds without asking the server. GET responses are the usual candidates; POST changes data, so it is not cached by default. A resource method can add the header as the third item of its return tuple."},
   {t:"table",title:"Cache-Control values",head:["Header","Meaning"],rows:[["`max-age=60`","reuse for 60 seconds"],["`no-cache`","check with the server before reusing"],["`no-store`","never keep a copy (for private data)"]]}
  ],
  deep:[{t:"p",text:"**Cache-Control.** Servers steer caches with headers such as `Cache-Control: max-age=60` or `no-store`. Not asked in these PYQs."}],
  remember:["Caching reduces latency and server load.","GET is cacheable by default; POST is not.","201 Created for a successful POST; 405 for a missing verb; 415 for a non-JSON body."],
  teachBack:{prompt:"Why does caching lower latency?",model:"Responses are served from a nearer stored copy instead of travelling to the server and back."},
  quiz:[
   {id:"ra-k-q1",concept:"caching",type:"MCQ",stem:"Caching mainly:",options:["increases server load","reduces latency","encrypts data","removes the need for APIs"],key:"B",diff:"easy",hints:["Nearer copy."],explain:"Reduces latency."},
   {id:"ra-k-q2",concept:"caching",type:"TF",stem:"POST responses are cached by default in browsers.",key:"B",diff:"medium",hints:["GET only."],explain:"False."},
   {id:"ra-k-q3",concept:"caching",type:"NUM",stem:"Which status code means a POST created a new resource?",key:201,diff:"easy",hints:["Created."],explain:"201.",asserts:["Trest-api-22"]}
  ]}
 ],
 practice:[
  {id:"ra-v7",concept:"jsonify",type:"MCQ",stem:"Variation (not yet asked): json.dumps({1: 'x'}) gives:",options:["{\"1\": \"x\"}","{1: \"x\"}","an error","[1, \"x\"]"],key:"A",diff:"medium",hints:["JSON keys are strings."],explain:"{\"1\": \"x\"}.",asserts:["Trest-api-35"]},
  {id:"ra-v8",concept:"resource-methods",type:"MCQ",stem:"Variation: after DELETE /items/1 (which returns \"\", 204), GET /items/1 gives:",options:["404","200","204","405"],key:"A",diff:"medium",hints:["The item is gone."],explain:"404.",asserts:["Trest-api-37"]},
  {id:"ra-v1",concept:"api-concepts",type:"MCQ",stem:"Variation (not yet asked): which method is not idempotent?",options:["POST","GET","PUT","DELETE"],key:"A",diff:"medium",hints:["Repeat it twice."],explain:"Two POSTs create two items."},
  {id:"ra-v2",concept:"jsonify",type:"MCQ",stem:"Variation: a Flask view returns {\"b\": 1, \"a\": 2}. The body is:",options:["{\"a\":2,\"b\":1}","{\"b\":1,\"a\":2}","[2, 1]","an error"],key:"A",diff:"medium",hints:["Keys are sorted."],explain:"Flask sorts keys.",asserts:["Trest-api-33"]},
  {id:"ra-v3",concept:"resource-methods",type:"MCQ",stem:"Variation: a Resource has only post. HEAD /r gives:",options:["405","200","404","500"],key:"A",diff:"medium",hints:["HEAD needs get."],explain:"405.",asserts:["Trest-api-28"]},
  {id:"ra-v4",concept:"reqparse-marshal",type:"MCQ",stem:"Variation: marshal_with lists `missing: fields.String` but the method returns no such key. The output has:",options:["\"missing\": null","no missing key","\"missing\": \"\"","an error"],key:"A",diff:"medium",hints:["Listed fields always appear."],explain:"null.",asserts:["Trest-api-31"]},
  {id:"ra-v5",concept:"reqparse-marshal",type:"MCQ",stem:"Variation: an argument with choices=(\"red\",\"blue\") receives green. Status?",options:["400","200 with None","404","500"],key:"A",diff:"medium",hints:["A wrong value."],explain:"400.",asserts:["Trest-api-30"]},
  {id:"ra-v6",concept:"resource-urls",type:"MCQ",stem:"Variation: def get(self, i=0) on URLs /r and /r/<int:i>. GET /r returns:",options:["{\"i\": 0}","500","404","{\"i\": null}"],key:"A",diff:"medium",hints:["The default."],explain:"{\"i\": 0}.",asserts:["Trest-api-34"]},
  {id:"ra-p1",concept:"curl-methods",type:"MCQ",stem:"`curl -d \"a=1\" URL` (no -X) sends which method?",options:["GET","POST","PUT","DELETE"],key:"B",diff:"medium",hints:["-d implies…"],explain:"Sending data with -d and no -X uses POST.",asserts:["Trest-api-23"]},
  {id:"ra-p2",concept:"curl-methods",type:"MCQ",stem:"Which sends JSON correctly?",options:["`curl -X POST -d '{\"a\":1}' URL`","`curl -X POST -H \"Content-Type: application/json\" -d '{\"a\":1}' URL`","`curl -X GET URL`","`curl -H \"a:1\" URL`"],key:"B",diff:"medium",hints:["Header."],explain:"The Content-Type header marks the body as JSON."},
  {id:"ra-p3",concept:"caching",type:"MSQ",stem:"Which are benefits of caching?",options:["lower latency","lower server load","more requests to the server","fewer repeated downloads"],key:["A","B","D"],diff:"easy",hints:["Fewer trips."],explain:"Caching reduces trips, latency and load."},
  {id:"ra-p4",concept:"caching",type:"MCQ",stem:"Which response is cacheable by default?",options:["a GET response","a POST response","a DELETE response","none"],key:"A",diff:"easy",hints:["Safe method."],explain:"GET."},
  {id:"ra-p5",concept:"jsonify",type:"MCQ",stem:"`return jsonify({\"x\": [1, 2]})` sends:",options:["`{\"x\": [1, 2]}`","`{\"x\": {1, 2}}`","`[1, 2]`","HTML"],key:"A",diff:"easy",hints:["Structure kept."],explain:"The list stays a list.",asserts:["Trest-api-24"]}
 ],
 test:[
  {id:"ra-t1",concept:"api-concepts",type:"MCQ",stem:"OAS stands for:",options:["Open API Specification","Online App Service","Open Auth System","Object API Schema"],key:"A",diff:"easy",hints:["OpenAPI."],explain:"OpenAPI Specification."},
  {id:"ra-t2",concept:"curl-methods",type:"MCQ",stem:"`curl -X DELETE URL` calls which resource method?",options:["get","post","delete","put"],key:"C",diff:"easy",hints:["Verb = method."],explain:"delete."},
  {id:"ra-t3",concept:"jsonify",type:"MCQ",stem:"`jsonify` sets the mimetype to:",options:["text/html","application/json","text/javascript","application/xml"],key:"B",diff:"easy",hints:["JSON."],explain:"application/json.",asserts:["Trest-api-02"]},
  {id:"ra-t4",concept:"resource-methods",type:"MCQ",stem:"A resource has get and put on `/a`. `POST /a` gives:",options:["200","404","405","500"],key:"C",diff:"easy",hints:["No post."],explain:"405.",asserts:["Trest-api-04"]},
  {id:"ra-t5",concept:"resource-urls",type:"MCQ",stem:"Rule `/<int:x>/<int:y>` with `get(self, x, y)` returning `x**y`. `/2/5`?",options:["{\"output\": 32}","404","500","{\"output\": 25}"],key:"A",diff:"easy",hints:["2^5."],explain:"32.",asserts:["Trest-api-25"]},
  {id:"ra-t6",concept:"reqparse-marshal",type:"MCQ",stem:"marshal_with with fields `{\"a\": fields.String}` on `{\"a\": \"x\", \"b\": 1}` returns:",options:["`{\"a\": \"x\", \"b\": 1}`","`{\"a\": \"x\"}`","`{\"b\": 1}`","error"],key:"B",diff:"medium",hints:["Filter."],explain:"Only `a` is kept.",asserts:["Trest-api-26"]}
 ],
 remember:{
  facts:["API = operations; SDK contains API libraries; OAS describes REST APIs; docs list endpoints, parameters and responses.","curl: no flag GET; -X sets the method; -d form data; JSON needs a Content-Type header or --json.","jsonify / dict → JSON, 200, application/json; structure kept.","Flask-RESTful: verb → same-named method; every URL accepts every method; missing method → 405; wrong arguments → 500.","reqparse: type converts, required → 400; marshal_with filters and converts.","Caching lowers latency and load; GET cacheable, POST not by default."],
  traps:[{text:"Thinking SDKs live inside APIs.",cause:"reversing the relationship"},{text:"Expecting `delete()` for any request to a `/delete/<val>` URL.",cause:"reading the URL instead of the verb"},{text:"Expecting 405 for a lower-case -X get.",cause:"forgetting Flask upper-cases methods"},{text:"Keeping email after marshal_with.",cause:"forgetting it filters"},{text:"Calling get(self) with a URL that supplies an argument.",cause:"forgetting placeholders are passed"},{text:"Saying caching increases latency.",cause:"thinking it adds a step"}],
  formulas:[],
  cues:[["curl with -X","the method named by -X runs"],["`add_resource(Cls, url1, url2)`","each URL accepts every method of Cls"],["`@marshal_with(fields)`","keep listed fields, convert types"],["`required=True`","missing → 400"],["\"false about caching\"","caching lowers latency and load; POST not cached"]],
  selector:[["method first, then arguments","reading URL names","verb → method; URL → arguments"]],
  examMoves:[["curl output","URL match → verb → method exists → arguments fit → return value","60–90 s","405 vs 500"],["Which URL works","segments per placeholder, converters, slashes","60 s","query strings ignored"],["marshal/reqparse","parse, then filter and convert","60 s","types"]],
  hooks:["The verb picks the method; the URL fills the arguments.","marshal_with is a sieve with type labels."]
 },
 methodCards:[{qType:"curl output",recipe:"Match URL → find the method named by the verb (405 if none) → check its parameters against the URL (500 if they clash) → return value."},{qType:"Which URL works",recipe:"Segments per placeholder; converters; trailing slash; query strings ignored."},{qType:"marshal_with / reqparse",recipe:"parse_args (types, required → 400) → marshal_with keeps listed fields and converts."},{qType:"Theory",recipe:"API vs SDK, OAS, caching: recall the definition and watch reversed statements."}],
 flash:[
  {front:"API vs SDK",back:"SDK contains API libraries and tools.",kind:"trap"},
  {front:"OpenAPI (OAS)",back:"A standard format to describe REST APIs.",kind:"idea"},
  {front:"curl with no -X",back:"GET (or POST if -d is given).",kind:"idea"},
  {front:"`-d \"a=1&b=2\"`",back:"Form-encoded data.",kind:"idea"},
  {front:"jsonify status and mimetype",back:"200, application/json.",kind:"idea"},
  {front:"Verb with no method in the resource",back:"405.",kind:"trap"},
  {front:"get(self) on a URL with <val>",back:"TypeError → 500.",kind:"trap"},
  {front:"marshal_with",back:"Keeps listed fields; converts types.",kind:"idea"},
  {front:"reqparse required missing",back:"400 Bad Request.",kind:"idea"},
  {front:"Caching effect",back:"Lower latency and server load; GET cached by default.",kind:"idea"}
 ],
 checklist:["I can say which method a curl command runs and its status.","I can predict jsonify output and mimetype.","I can tell 404, 405 and 500 apart for resources.","I can apply marshal_with and reqparse by hand.","I can judge statements about APIs, OAS and caching."],
 cheat:{methods:["Verb → method; URL → arguments.","405 = missing method; 500 = wrong arguments.","marshal_with filters + converts.","jsonify → JSON 200."],traps:["SDK ⊃ API, not the reverse.","Lower-case -X is fine.","POST not cached by default."]}
});

/* Lesson additions: a picture first, then a method, a tricky example and a quick check. */
(function(add){var secs=APP.topics["rest-api"].sections;Object.keys(add).forEach(function(id){
 var core=secs.filter(function(s){return s.id===id})[0].core,first=add[id][0],rest=add[id][1];
 var at=core.findIndex(function(b){return /^(player|yourMove|handTrace)$/.test(b.t)});if(at<0)at=core.length;
 core.splice.apply(core,[at,0].concat(rest));if(first)core.unshift(first)})})({
 "start": [
  null,
  [
   {
    "t": "flow",
    "caption": "A value crossing the network",
    "W": 360,
    "H": 254,
    "alt": "A value crossing the network: Python value, then serialise to JSON text, then send over HTTP, then parse into the client's value",
    "nodes": [
     {
      "id": "n0",
      "text": "Python value",
      "x": 180,
      "y": 28,
      "w": 320,
      "h": 42,
      "kind": "start"
     },
     {
      "id": "n1",
      "text": "serialise to JSON text",
      "x": 180,
      "y": 94,
      "w": 320,
      "h": 42,
      "kind": "step"
     },
     {
      "id": "n2",
      "text": "send over HTTP",
      "x": 180,
      "y": 160,
      "w": 320,
      "h": 42,
      "kind": "step"
     },
     {
      "id": "n3",
      "text": "parse into the client's value",
      "x": 180,
      "y": 226,
      "w": 320,
      "h": 42,
      "kind": "end"
     }
    ],
    "edges": [
     [
      "n0",
      "n1"
     ],
     [
      "n1",
      "n2"
     ],
     [
      "n2",
      "n3"
     ]
    ]
   },
   {
    "t": "table",
    "title": "How to answer",
    "head": [
     "Step",
     "Do this"
    ],
    "rows": [
     [
      "1",
      "Decide the direction: Python to JSON, or JSON to Python."
     ],
     [
      "2",
      "Change `True`, `False` and `None` to their other spelling."
     ],
     [
      "3",
      "Write every key as a string."
     ],
     [
      "4",
      "Write tuples as arrays."
     ]
    ]
   },
   {
    "t": "ex",
    "level": "tricky",
    "title": "There and back again",
    "problem": "`s = json.dumps({1: True, 2: None})`, then `d = json.loads(s)`. What is `s`, and does `d[1]` work?",
    "asked": "The text and a verdict.",
    "idea": "JSON keys are strings.",
    "steps": [
     "The number keys are written as strings.",
     "`True` becomes `true` and `None` becomes `null`.",
     "So `s` is `{\"1\": true, \"2\": null}`.",
     "After loading, the key is the string \"1\"."
    ],
    "answer": "`d[1]` raises `KeyError`; use `d[\"1\"]`.",
    "mistake": "Assuming a round trip gives back the same keys."
   },
   {
    "t": "co",
    "kind": "tip",
    "title": "Check your answer in ten seconds",
    "text": "After parsing JSON, every object key is a string."
   }
  ]
 ],
 "curl": [
  {
   "t": "co",
   "kind": "analogy",
   "title": "A request written by hand",
   "text": "A curl command is the whole HTTP request spelled out: the verb, the labels on the envelope, the contents and the address."
  },
  [
   {
    "t": "flow",
    "caption": "Reading a curl command",
    "W": 360,
    "H": 254,
    "alt": "Reading a curl command: method: -X, else POST with -d, else GET, then headers: -H, then body: -d or --json, then address",
    "nodes": [
     {
      "id": "n0",
      "text": "method: -X, else POST with -d, else GET",
      "x": 180,
      "y": 28,
      "w": 320,
      "h": 42,
      "kind": "start"
     },
     {
      "id": "n1",
      "text": "headers: -H",
      "x": 180,
      "y": 94,
      "w": 320,
      "h": 42,
      "kind": "step"
     },
     {
      "id": "n2",
      "text": "body: -d or --json",
      "x": 180,
      "y": 160,
      "w": 320,
      "h": 42,
      "kind": "step"
     },
     {
      "id": "n3",
      "text": "address",
      "x": 180,
      "y": 226,
      "w": 320,
      "h": 42,
      "kind": "end"
     }
    ],
    "edges": [
     [
      "n0",
      "n1"
     ],
     [
      "n1",
      "n2"
     ],
     [
      "n2",
      "n3"
     ]
    ]
   },
   {
    "t": "ex",
    "level": "tricky",
    "title": "A wrong label",
    "problem": "`curl -H \"Content-Type: application/json\" -d \"n=3\" URL`, and the view reads `request.json`. What happens?",
    "asked": "The status.",
    "idea": "The header says JSON but the body is not JSON.",
    "steps": [
     "`-d` sends a POST with the body `n=3`.",
     "The header declares the body as JSON.",
     "Flask tries to parse `n=3` as JSON and fails."
    ],
    "answer": "A 400 Bad Request.",
    "mistake": "Expecting `request.json` to be `{\"n\": 3}`."
   },
   {
    "t": "co",
    "kind": "tip",
    "title": "Check your answer in ten seconds",
    "text": "The header must describe what the body really is."
   }
  ]
 ],
 "jsonify": [
  {
   "t": "co",
   "kind": "analogy",
   "title": "Packing for the journey",
   "text": "The view hands Flask a Python value. Flask packs it as JSON text, labels it `application/json` and attaches a status code."
  },
  [
   {
    "t": "table",
    "title": "How to answer",
    "head": [
     "Step",
     "Do this"
    ],
    "rows": [
     [
      "1",
      "Take the returned value."
     ],
     [
      "2",
      "Convert it to JSON spelling."
     ],
     [
      "3",
      "Use status 200 unless the view returns another."
     ],
     [
      "4",
      "Label it `application/json`."
     ]
    ]
   },
   {
    "t": "ex",
    "level": "tricky",
    "title": "A value and a status",
    "problem": "A view returns `{\"item\": None}, 201`. Give the status and the body.",
    "asked": "Two things.",
    "idea": "The second item of the tuple is the status.",
    "steps": [
     "The first item is the body.",
     "`None` is written as `null`.",
     "The second item sets the status to 201."
    ],
    "answer": "201 with `{\"item\": null}`.",
    "mistake": "Sending status 200, or writing `None` in the body."
   },
   {
    "t": "co",
    "kind": "tip",
    "title": "Check your answer in ten seconds",
    "text": "A returned tuple reads as body first, then status."
   }
  ]
 ],
 "urls": [
  {
   "t": "co",
   "kind": "analogy",
   "title": "A lock with a shaped keyhole",
   "text": "Each placeholder is a keyhole of a certain shape. An address opens the route only when every piece fits its shape."
  },
  [
   {
    "t": "table",
    "title": "How to answer",
    "head": [
     "Step",
     "Do this"
    ],
    "rows": [
     [
      "1",
      "Split the rule and the address at each slash."
     ],
     [
      "2",
      "Match fixed words exactly."
     ],
     [
      "3",
      "Check each value against its converter."
     ],
     [
      "4",
      "Pass the matched values to the method by name."
     ]
    ]
   },
   {
    "t": "ex",
    "level": "tricky",
    "title": "A negative number",
    "problem": "A resource is added at `/n/<int:i>`. What status does GET `/n/-1` give?",
    "asked": "A status.",
    "idea": "The default `int` converter accepts only digits.",
    "steps": [
     "The piece `-1` starts with a minus sign.",
     "The `int` converter does not accept it.",
     "No rule matches the address."
    ],
    "answer": "404 Not Found.",
    "mistake": "Expecting the method to receive $-1$."
   },
   {
    "t": "co",
    "kind": "tip",
    "title": "Check your answer in ten seconds",
    "text": "A failed converter gives 404, because the address matches no rule."
   }
  ]
 ],
 "reqparse": [
  {
   "t": "co",
   "kind": "analogy",
   "title": "A checklist at the door",
   "text": "The parser checks each argument against your list before your method uses it: is it present, can it be converted, is it an allowed choice?"
  },
  [
   {
    "t": "flow",
    "caption": "What the parser does",
    "W": 360,
    "H": 254,
    "alt": "What the parser does: find the argument, then convert its type, then check required and choices, then method runs, or 400",
    "nodes": [
     {
      "id": "n0",
      "text": "find the argument",
      "x": 180,
      "y": 28,
      "w": 320,
      "h": 42,
      "kind": "start"
     },
     {
      "id": "n1",
      "text": "convert its type",
      "x": 180,
      "y": 94,
      "w": 320,
      "h": 42,
      "kind": "step"
     },
     {
      "id": "n2",
      "text": "check required and choices",
      "x": 180,
      "y": 160,
      "w": 320,
      "h": 42,
      "kind": "step"
     },
     {
      "id": "n3",
      "text": "method runs, or 400",
      "x": 180,
      "y": 226,
      "w": 320,
      "h": 42,
      "kind": "end"
     }
    ],
    "edges": [
     [
      "n0",
      "n1"
     ],
     [
      "n1",
      "n2"
     ],
     [
      "n2",
      "n3"
     ]
    ]
   },
   {
    "t": "ex",
    "level": "tricky",
    "title": "A decimal for an integer",
    "problem": "`add_argument(\"n\", type=int, location=\"args\")` and the request is `?n=3.5`. Status?",
    "asked": "A status.",
    "idea": "`int` cannot convert that text.",
    "steps": [
     "The value arrives as the string \"3.5\".",
     "`int(\"3.5\")` raises an error.",
     "The parser reports the failure and stops the method."
    ],
    "answer": "400 Bad Request.",
    "mistake": "Expecting the value to be cut to 3."
   },
   {
    "t": "co",
    "kind": "tip",
    "title": "Check your answer in ten seconds",
    "text": "Input problems are reported as 400 before the method does its work."
   }
  ]
 ],
 "caching": [
  {
   "t": "co",
   "kind": "analogy",
   "title": "A photocopy on your desk",
   "text": "Instead of walking to the library again, you reuse your copy while it is still fresh. `max-age` says how long it stays fresh."
  },
  [
   {
    "t": "flow",
    "caption": "Answering a GET with a cache",
    "W": 360,
    "H": 286,
    "nodes": [
     {
      "id": "q",
      "text": "stored copy younger\nthan max-age?",
      "x": 180,
      "y": 40,
      "w": 250,
      "h": 70,
      "kind": "decision"
     },
     {
      "id": "y",
      "text": "reuse the copy:\nno server call",
      "x": 90,
      "y": 160,
      "w": 164,
      "h": 52,
      "kind": "step"
     },
     {
      "id": "n",
      "text": "ask the server",
      "x": 270,
      "y": 160,
      "w": 164,
      "h": 52,
      "kind": "step"
     },
     {
      "id": "a",
      "text": "store the new copy",
      "x": 270,
      "y": 250,
      "w": 164,
      "h": 44,
      "kind": "end"
     }
    ],
    "edges": [
     [
      "q",
      "y",
      "yes"
     ],
     [
      "q",
      "n",
      "no"
     ],
     [
      "n",
      "a"
     ]
    ],
    "alt": "Answering a GET with a cache. stored copy younger than max-age? yes: reuse the copy: no server call. no: ask the server, then store the new copy"
   },
   {
    "t": "table",
    "title": "How to answer",
    "head": [
     "Step",
     "Do this"
    ],
    "rows": [
     [
      "1",
      "Check the method: GET is the usual candidate."
     ],
     [
      "2",
      "Read the `Cache-Control` value."
     ],
     [
      "3",
      "Compare the age of the stored copy with `max-age`."
     ],
     [
      "4",
      "Decide whether the server is contacted."
     ]
    ]
   },
   {
    "t": "ex",
    "level": "tricky",
    "title": "Fresh or stale",
    "problem": "A GET reply has `Cache-Control: max-age=60`. The same GET happens 30 s later and again 90 s after the first. Which reach the server?",
    "asked": "Which requests.",
    "idea": "A copy is fresh for 60 seconds.",
    "steps": [
     "At 30 s the copy is fresh, so it is reused.",
     "At 90 s the copy is older than 60 s.",
     "The browser must ask the server again."
    ],
    "answer": "Only the request at 90 s.",
    "mistake": "Thinking every request reaches the server."
   },
   {
    "t": "co",
    "kind": "tip",
    "title": "Check your answer in ten seconds",
    "text": "`no-store` means keep nothing; `no-cache` means keep it but check first."
   }
  ]
 ]
});

/* Rebuilt lessons: every REST API lesson, each as one step-by-step explanation.
   A number stands for an existing block of that lesson, so nothing already written is lost. */
(function(L){APP.topics["rest-api"].sections.forEach(function(s){var plan=L[s.id];if(!plan)return;var old=s.core;
 if(old.length!==plan[1])throw new Error("lesson "+s.id+" changed: "+old.length+" blocks");
 s.core=plan[0].map(function(x){return typeof x==="number"?old[x]:x})})})({
 "start": [
  [
   {
    "t": "p",
    "text": "**The question this lesson answers.** A program, not a person, reads the reply. What changes when a Python value travels as JSON and comes back?"
   },
   0,
   1,
   2,
   3,
   {
    "t": "p",
    "text": "**Why it works this way.** Programs written in different languages need one shared spelling. JSON is that spelling, so Python's own words are translated on the way out and translated back on the way in."
   },
   {
    "t": "player",
    "title": "A round trip",
    "frames": [
     {
      "state": {
       "code": "v = {\"ok\": True, \"n\": None, 1: (2, 3)}\ns = json.dumps(v)\nback = json.loads(s)",
       "lang": "python",
       "hl": [
        1
       ],
       "vars": {
        "v": "{'ok': True, 'n': None, 1: (2, 3)}"
       }
      },
      "caption": "A Python dictionary with `True`, `None`, a number key and a tuple."
     },
     {
      "state": {
       "code": "v = {\"ok\": True, \"n\": None, 1: (2, 3)}\ns = json.dumps(v)\nback = json.loads(s)",
       "lang": "python",
       "hl": [
        2
       ],
       "out": "{\"ok\": true, \"n\": null, \"1\": [2, 3]}"
      },
      "caption": "Serialised: `true`, `null`, the key written as text, the tuple as an array."
     },
     {
      "state": {
       "code": "v = {\"ok\": True, \"n\": None, 1: (2, 3)}\ns = json.dumps(v)\nback = json.loads(s)",
       "lang": "python",
       "hl": [
        3
       ],
       "out": "{\"ok\": true, \"n\": null, \"1\": [2, 3]}\n{'ok': True, 'n': None, '1': [2, 3]}"
      },
      "caption": "Parsed back: the key stays text and the tuple stays a list. The round trip is not exact."
     }
    ]
   },
   4,
   5,
   6,
   7,
   8,
   9,
   {
    "t": "co",
    "kind": "remember",
    "title": "Memory line",
    "text": "**Keys come back as text; tuples come back as lists.**"
   },
   {
    "t": "table",
    "title": "Method for any exam question",
    "head": [
     "Step",
     "Do this"
    ],
    "rows": [
     [
      "1",
      "Name the direction."
     ],
     [
      "2",
      "Translate the three special words."
     ],
     [
      "3",
      "Quote every key."
     ],
     [
      "4",
      "Check what changed on return."
     ]
    ]
   },
   {
    "t": "handTrace",
    "title": "Your turn: JSON spelling",
    "prompt": "Write the JSON form.",
    "cols": [
     "case",
     "your answer"
    ],
    "given": [
     [
      "True",
      "?"
     ],
     [
      "None",
      "?"
     ],
     [
      "(1, 2)",
      "?"
     ]
    ],
    "blanks": [
     [
      0,
      1
     ],
     [
      1,
      1
     ],
     [
      2,
      1
     ]
    ],
    "key": [
     "true",
     "null",
     "[1, 2]"
    ]
   }
  ],
  10
 ],
 "concepts": [
  [
   {
    "t": "p",
    "text": "**The question this lesson answers.** What do the words API, SDK and OpenAPI each stand for, so that a statement about them can be judged true or false?"
   },
   0,
   1,
   2,
   3,
   {
    "t": "p",
    "text": "**Why it works this way.** An API is the promise a server makes. An SDK is a helper written for one programming language to use that promise. A description file such as OpenAPI writes the promise down so tools can read it."
   },
   4,
   5,
   6,
   7,
   8,
   {
    "t": "co",
    "kind": "remember",
    "title": "Memory line",
    "text": "**API is the contract, SDK the helper, OpenAPI the written description.**"
   },
   {
    "t": "table",
    "title": "Method for any exam question",
    "head": [
     "Step",
     "Do this"
    ],
    "rows": [
     [
      "1",
      "Underline the subject of the statement."
     ],
     [
      "2",
      "Ask whether it is the contract, the helper or the description."
     ],
     [
      "3",
      "Test the claim against that meaning."
     ]
    ]
   },
   {
    "t": "handTrace",
    "title": "Your turn",
    "prompt": "Answer API, SDK or OpenAPI.",
    "cols": [
     "case",
     "your answer"
    ],
    "given": [
     [
      "the endpoints a server offers",
      "?"
     ],
     [
      "a library for one language",
      "?"
     ],
     [
      "a machine-readable description",
      "?"
     ]
    ],
    "blanks": [
     [
      0,
      1
     ],
     [
      1,
      1
     ],
     [
      2,
      1
     ]
    ],
    "key": [
     "API",
     "SDK",
     "OpenAPI"
    ]
   }
  ],
  9
 ],
 "curl": [
  [
   {
    "t": "p",
    "text": "**The question this lesson answers.** From the command alone, what does the server receive: which method, and where is the data?"
   },
   0,
   1,
   2,
   {
    "t": "p",
    "text": "**Why it works this way.** curl chooses the method from what you give it. Sending a body only makes sense for a request that carries data, so `-d` switches the default from GET to POST."
   },
   {
    "t": "player",
    "title": "What the server sees",
    "frames": [
     {
      "state": {
       "out": "curl URL/u  ->  GET form={} json=None"
      },
      "caption": "No flags: a plain GET with nothing in it."
     },
     {
      "state": {
       "out": "curl URL/u  ->  GET form={} json=None\ncurl -d \"a=1&b=2\" URL/u  ->  POST form={'a': '1', 'b': '2'} json=None"
      },
      "caption": "`-d` alone: POST, and the data arrives as form fields, as **text**."
     },
     {
      "state": {
       "out": "curl URL/u  ->  GET form={} json=None\ncurl -d \"a=1&b=2\" URL/u  ->  POST form={'a': '1', 'b': '2'} json=None\ncurl -X PUT -d \"a=1\" URL/u  ->  PUT form={'a': '1'} json=None"
      },
      "caption": "`-X PUT` replaces the method; the data is still form fields."
     },
     {
      "state": {
       "out": "curl URL/u  ->  GET form={} json=None\ncurl -d \"a=1&b=2\" URL/u  ->  POST form={'a': '1', 'b': '2'} json=None\ncurl -X PUT -d \"a=1\" URL/u  ->  PUT form={'a': '1'} json=None\ncurl --json '{\"a\": 1}' URL/u  ->  POST form={} json={'a': 1}"
      },
      "caption": "`--json`: POST, and the data arrives as JSON, so 1 stays a number."
     }
    ]
   },
   3,
   4,
   5,
   6,
   7,
   8,
   9,
   10,
   {
    "t": "co",
    "kind": "remember",
    "title": "Memory line",
    "text": "**-X names the method; -d means form data; --json means JSON.**"
   },
   {
    "t": "handTrace",
    "title": "Your turn: which method?",
    "prompt": "Answer GET, POST or PUT.",
    "cols": [
     "case",
     "your answer"
    ],
    "given": [
     [
      "curl URL",
      "?"
     ],
     [
      "curl -d \"x=1\" URL",
      "?"
     ],
     [
      "curl -X PUT -d \"x=1\" URL",
      "?"
     ]
    ],
    "blanks": [
     [
      0,
      1
     ],
     [
      1,
      1
     ],
     [
      2,
      1
     ]
    ],
    "key": [
     "GET",
     "POST",
     "PUT"
    ]
   }
  ],
  11
 ],
 "jsonify": [
  [
   {
    "t": "p",
    "text": "**The question this lesson answers.** A view returns Python data. Exactly which status, type and text does the client receive?"
   },
   0,
   1,
   2,
   {
    "t": "p",
    "text": "**Why it works this way.** The network carries text. Flask writes your value out as JSON and labels it, so the receiving program knows how to read it."
   },
   {
    "t": "player",
    "title": "Three JSON replies",
    "frames": [
     {
      "state": {
       "code": "@app.route(\"/a\")\ndef a():\n    return jsonify([1, 2])\n\n@app.route(\"/b\")\ndef b():\n    return {\"z\": 1, \"a\": None}\n\n@app.route(\"/c\")\ndef c():\n    return {\"made\": True}, 201",
       "lang": "python",
       "out": "GET /a  ->  200 application/json [1,2]",
       "hl": [
        3
       ]
      },
      "caption": "A list through `jsonify`."
     },
     {
      "state": {
       "code": "@app.route(\"/a\")\ndef a():\n    return jsonify([1, 2])\n\n@app.route(\"/b\")\ndef b():\n    return {\"z\": 1, \"a\": None}\n\n@app.route(\"/c\")\ndef c():\n    return {\"made\": True}, 201",
       "lang": "python",
       "out": "GET /a  ->  200 application/json [1,2]\nGET /b  ->  200 application/json {\"a\":null,\"z\":1}",
       "hl": [
        7
       ]
      },
      "caption": "A returned dictionary: keys come out **sorted**, and `None` becomes `null`."
     },
     {
      "state": {
       "code": "@app.route(\"/a\")\ndef a():\n    return jsonify([1, 2])\n\n@app.route(\"/b\")\ndef b():\n    return {\"z\": 1, \"a\": None}\n\n@app.route(\"/c\")\ndef c():\n    return {\"made\": True}, 201",
       "lang": "python",
       "out": "GET /a  ->  200 application/json [1,2]\nGET /b  ->  200 application/json {\"a\":null,\"z\":1}\nGET /c  ->  201 application/json {\"made\":true}",
       "hl": [
        11
       ]
      },
      "caption": "A tuple: the second item is the status."
     }
    ]
   },
   3,
   4,
   5,
   6,
   7,
   8,
   9,
   10,
   {
    "t": "co",
    "kind": "remember",
    "title": "Memory line",
    "text": "**Value to JSON text, label application/json, status 200 unless stated.**"
   },
   {
    "t": "handTrace",
    "title": "Your turn",
    "prompt": "Give the status.",
    "cols": [
     "case",
     "your answer"
    ],
    "given": [
     [
      "return jsonify([])",
      "?"
     ],
     [
      "return {\"x\": 1}, 201",
      "?"
     ]
    ],
    "blanks": [
     [
      0,
      1
     ],
     [
      1,
      1
     ]
    ],
    "key": [
     "200",
     "201"
    ]
   }
  ],
  11
 ],
 "resource": [
  [
   {
    "t": "p",
    "text": "**The question this lesson answers.** One class serves one address. How does Flask-RESTful decide which method of the class runs?"
   },
   0,
   1,
   {
    "t": "p",
    "text": "**Why it works this way.** The HTTP verb already says what the client wants to do, so the class needs no `if` on the method: each verb has a function of the same name."
   },
   {
    "t": "player",
    "title": "Verb to method",
    "frames": [
     {
      "state": {
       "code": "class Greet(Resource):\n    def get(self):\n        return {\"m\": \"get\"}\n    def put(self):\n        return {\"m\": \"put\"}, 201\n\napi.add_resource(Greet, \"/g\")",
       "lang": "python",
       "out": "GET /g  ->  200 {'m': 'get'}",
       "hl": [
        2,
        3
       ]
      },
      "caption": "GET runs `get`."
     },
     {
      "state": {
       "code": "class Greet(Resource):\n    def get(self):\n        return {\"m\": \"get\"}\n    def put(self):\n        return {\"m\": \"put\"}, 201\n\napi.add_resource(Greet, \"/g\")",
       "lang": "python",
       "out": "GET /g  ->  200 {'m': 'get'}\nPUT /g  ->  201 {'m': 'put'}",
       "hl": [
        4,
        5
       ]
      },
      "caption": "PUT runs `put`, which also sets status 201."
     },
     {
      "state": {
       "code": "class Greet(Resource):\n    def get(self):\n        return {\"m\": \"get\"}\n    def put(self):\n        return {\"m\": \"put\"}, 201\n\napi.add_resource(Greet, \"/g\")",
       "lang": "python",
       "out": "GET /g  ->  200 {'m': 'get'}\nPUT /g  ->  201 {'m': 'put'}\nDELETE /g  ->  405 {'message': 'The method is not allowed for the requested URL.'}",
       "hl": [
        1
       ]
      },
      "caption": "No `delete` method exists, so the reply is **405**."
     }
    ]
   },
   2,
   3,
   4,
   5,
   6,
   7,
   8,
   9,
   10,
   11,
   {
    "t": "co",
    "kind": "remember",
    "title": "Memory line",
    "text": "**The verb picks the method of the same name; no method means 405.**"
   },
   {
    "t": "table",
    "title": "Method for any exam question",
    "head": [
     "Step",
     "Do this"
    ],
    "rows": [
     [
      "1",
      "Find the resource for the address."
     ],
     [
      "2",
      "Look for a method named after the verb."
     ],
     [
      "3",
      "Run it, or answer 405."
     ]
    ]
   },
   {
    "t": "handTrace",
    "title": "Your turn",
    "prompt": "The class has only get and post.",
    "cols": [
     "case",
     "your answer"
    ],
    "given": [
     [
      "GET",
      "?"
     ],
     [
      "PUT",
      "?"
     ],
     [
      "POST",
      "?"
     ]
    ],
    "blanks": [
     [
      0,
      1
     ],
     [
      1,
      1
     ],
     [
      2,
      1
     ]
    ],
    "key": [
     "200",
     "405",
     "200"
    ]
   }
  ],
  12
 ],
 "urls": [
  [
   {
    "t": "p",
    "text": "**The question this lesson answers.** Which addresses reach a resource that expects values inside the path?"
   },
   0,
   1,
   2,
   {
    "t": "p",
    "text": "**Why it works this way.** The rule is a pattern for the path only. Names such as `x` and `y` live in your code; they are never written in the address."
   },
   {
    "t": "player",
    "title": "Three attempts",
    "frames": [
     {
      "state": {
       "code": "class Power(Resource):\n    def get(self, x, y):\n        return {\"output\": x ** y}\n\napi.add_resource(Power, \"/<int:x>/<int:y>\")",
       "lang": "python",
       "out": "GET /6/2  ->  200 36",
       "hl": [
        5
       ]
      },
      "caption": "Two numbers in the two slots: it works."
     },
     {
      "state": {
       "code": "class Power(Resource):\n    def get(self, x, y):\n        return {\"output\": x ** y}\n\napi.add_resource(Power, \"/<int:x>/<int:y>\")",
       "lang": "python",
       "out": "GET /6/2  ->  200 36\nGET /x=6/y=2  ->  404 ",
       "hl": [
        5
       ]
      },
      "caption": "Writing `x=6` puts letters into an integer slot: 404."
     },
     {
      "state": {
       "code": "class Power(Resource):\n    def get(self, x, y):\n        return {\"output\": x ** y}\n\napi.add_resource(Power, \"/<int:x>/<int:y>\")",
       "lang": "python",
       "out": "GET /6/2  ->  200 36\nGET /x=6/y=2  ->  404 \nGET /?x=6&y=2  ->  404 ",
       "hl": [
        5
       ]
      },
      "caption": "A query string is not part of the path: 404."
     }
    ]
   },
   3,
   4,
   5,
   6,
   7,
   8,
   9,
   10,
   {
    "t": "co",
    "kind": "remember",
    "title": "Memory line",
    "text": "**Values go in the slots, never with their names.**"
   },
   {
    "t": "handTrace",
    "title": "Your turn",
    "prompt": "Rule `/<int:x>/<int:y>`. Give the status.",
    "cols": [
     "case",
     "your answer"
    ],
    "given": [
     [
      "/1/1",
      "?"
     ],
     [
      "/1",
      "?"
     ],
     [
      "/a/b",
      "?"
     ]
    ],
    "blanks": [
     [
      0,
      1
     ],
     [
      1,
      1
     ],
     [
      2,
      1
     ]
    ],
    "key": [
     "200",
     "404",
     "404"
    ]
   }
  ],
  11
 ],
 "reqparse": [
  [
   {
    "t": "p",
    "text": "**The question this lesson answers.** Who checks the input and shapes the output? The parser guards the way in; `marshal_with` shapes the way out."
   },
   0,
   1,
   2,
   3,
   4,
   5,
   6,
   7,
   8,
   {
    "t": "p",
    "text": "**Why it works this way.** Declaring the arguments once keeps every method free of repeated checks, and gives clients the same error shape each time."
   },
   9,
   10,
   11,
   12,
   {
    "t": "co",
    "kind": "remember",
    "title": "Memory line",
    "text": "**reqparse filters the way in; marshal_with filters the way out.**"
   },
   {
    "t": "table",
    "title": "Method for any exam question",
    "head": [
     "Step",
     "Do this"
    ],
    "rows": [
     [
      "1",
      "List the declared arguments with their rules."
     ],
     [
      "2",
      "Check the request against each rule."
     ],
     [
      "3",
      "Shape the result with the declared fields only."
     ]
    ]
   },
   {
    "t": "handTrace",
    "title": "Your turn",
    "prompt": "`n` is int and required.",
    "cols": [
     "case",
     "your answer"
    ],
    "given": [
     [
      "status with no n",
      "?"
     ],
     [
      "status with n=abc",
      "?"
     ],
     [
      "status with n=3",
      "?"
     ]
    ],
    "blanks": [
     [
      0,
      1
     ],
     [
      1,
      1
     ],
     [
      2,
      1
     ]
    ],
    "key": [
     "400",
     "400",
     "200"
    ]
   }
  ],
  13
 ],
 "caching": [
  [
   {
    "t": "p",
    "text": "**The question this lesson answers.** When may a stored copy be reused, and which status code tells the client what happened?"
   },
   0,
   1,
   2,
   3,
   4,
   {
    "t": "p",
    "text": "**Why it works this way.** Reading does not change anything, so a saved answer to a GET can be correct for a while. A request that changes data must reach the server."
   },
   5,
   6,
   7,
   8,
   9,
   10,
   11,
   12,
   13,
   {
    "t": "co",
    "kind": "remember",
    "title": "Memory line",
    "text": "**Cache reads, send writes; the status says what happened.**"
   },
   {
    "t": "handTrace",
    "title": "Your turn: status code",
    "prompt": "Give the usual code.",
    "cols": [
     "case",
     "your answer"
    ],
    "given": [
     [
      "created",
      "?"
     ],
     [
      "not found",
      "?"
     ],
     [
      "method not allowed",
      "?"
     ]
    ],
    "blanks": [
     [
      0,
      1
     ],
     [
      1,
      1
     ],
     [
      2,
      1
     ]
    ],
    "key": [
     "201",
     "404",
     "405"
    ]
   }
  ],
  14
 ]
});

/* One more trap per lesson: a tricky worked example before the memory line. */
(function(E){APP.topics["rest-api"].sections.forEach(function(s){var x=E[s.id];if(!x)return;var at=s.core.findIndex(function(b){return b.title==="Memory line"});
 s.core.splice(at<0?s.core.length:at,0,x)})})({
 "concepts": {
  "t": "ex",
  "level": "tricky",
  "title": "Documentation is not the API",
  "problem": "A team deletes its OpenAPI file but changes no code. Does the API stop working?",
  "asked": "Yes or no.",
  "idea": "The file describes the service; it does not run it.",
  "steps": [
   "The endpoints are still served by the code.",
   "Only the description is gone."
  ],
  "answer": "No.",
  "mistake": "Treating the description as the implementation."
 },
 "resource": {
  "t": "ex",
  "level": "tricky",
  "title": "A plain string",
  "problem": "A resource's `get` returns the string `\"hi\"`. What is the body?",
  "asked": "The exact text.",
  "idea": "Flask-RESTful serialises the return value as JSON.",
  "steps": [
   "The value is a string.",
   "JSON writes strings in double quotes."
  ],
  "answer": "`\"hi\"` with the quotes.",
  "mistake": "Expecting the bare word, as from a plain Flask view."
 }
});

/* One method table per lesson. */
(function(ids){APP.topics["rest-api"].sections.forEach(function(s){if(ids.indexOf(s.id)<0)return;
 if(!s.core.some(function(b){return b.title==="How to answer"}))return;
 s.core=s.core.filter(function(b){return b.title!=="Method for any exam question"})})})(["start"]);

/* Skip-ahead questions: one per lesson that had none. */
(function(Q){APP.topics["rest-api"].sections.forEach(function(s){if(Q[s.id]&&!s.diagnostic)s.diagnostic=Q[s.id]})})({
 "curl": {
  "id": "rest-api-skip-curl",
  "concept": "curl-methods",
  "stem": "`curl -d \"a=1\" URL` sends a",
  "tag": "[ADDED]",
  "diff": "medium",
  "explain": "`-d` makes the request a POST.",
  "hints": [
   "What does sending data imply?"
  ],
  "options": [
   "GET",
   "POST",
   "PUT"
  ],
  "key": "B",
  "type": "MCQ"
 },
 "jsonify": {
  "id": "rest-api-skip-jsonify",
  "concept": "jsonify",
  "stem": "The mimetype of a `jsonify` reply is",
  "tag": "[ADDED]",
  "diff": "medium",
  "explain": "The body is JSON and is labelled so.",
  "hints": [
   "What format is sent?"
  ],
  "options": [
   "text/html",
   "text/plain",
   "application/json"
  ],
  "key": "C",
  "type": "MCQ"
 },
 "resource": {
  "id": "rest-api-skip-resource",
  "concept": "resource-methods",
  "stem": "A resource class defines only `get`. A DELETE request receives",
  "tag": "[ADDED]",
  "diff": "medium",
  "explain": "The method is not allowed.",
  "hints": [
   "The address exists."
  ],
  "options": [
   "405",
   "404",
   "200"
  ],
  "key": "A",
  "type": "MCQ"
 },
 "urls": {
  "id": "rest-api-skip-urls",
  "concept": "resource-urls",
  "stem": "For `/<int:x>/<int:y>`, which address matches?",
  "tag": "[ADDED]",
  "diff": "medium",
  "explain": "Each slot takes just the number.",
  "hints": [
   "Only values go in the slots."
  ],
  "options": [
   "`/x=6/y=2`",
   "`/6/2`",
   "`/?x=6&y=2`"
  ],
  "key": "B",
  "type": "MCQ"
 },
 "reqparse": {
  "id": "rest-api-skip-reqparse",
  "concept": "reqparse-marshal",
  "stem": "A required argument is missing from the request. The status is",
  "tag": "[ADDED]",
  "diff": "medium",
  "explain": "Bad input gives 400.",
  "hints": [
   "Whose fault is the input?"
  ],
  "options": [
   "404",
   "500",
   "400"
  ],
  "key": "C",
  "type": "MCQ"
 },
 "caching": {
  "id": "rest-api-skip-caching",
  "concept": "caching",
  "stem": "Which request is normally cacheable?",
  "tag": "[ADDED]",
  "diff": "medium",
  "explain": "GET does not change data.",
  "hints": [
   "Which one only reads?"
  ],
  "options": [
   "GET",
   "POST",
   "DELETE"
  ],
  "key": "A",
  "type": "MCQ"
 }
});

/* Tips and tricks boxes. */
(function(T){APP.topics["rest-api"].sections.forEach(function(s){if(!T[s.id])return;
  var at=s.core.findIndex(function(b){return b.title==="Memory line"||(b.t==="co"&&b.kind==="remember")});if(at<0)at=s.core.length;
  s.core.splice(at,0,T[s.id])})})({
 "concepts": {
  "t": "co",
  "kind": "tip",
  "title": "Tips and tricks",
  "text": "- An SDK is the bigger box: it can contain API libraries plus tools.\n- OAS describes an API; it is not the code that runs it.\n- Judge each option of a theory question separately."
 },
 "resource": {
  "t": "co",
  "kind": "tip",
  "title": "Tips and tricks",
  "text": "- Match the HTTP method to the method name in the class before reading the body.\n- Check that the URL placeholders and the method parameters have the same names.\n- A missing method gives 405, a missing URL gives 404."
 }
});

/* Everyday pictures for the idea. */
(function(A){APP.topics["rest-api"].sections.forEach(function(s){if(A[s.id])s.core.splice(1,0,A[s.id])})})({
 "resource": {
  "t": "co",
  "kind": "analogy",
  "title": "Picture it",
  "text": "One counter with labelled windows: the GET window hands out, the POST window accepts new items, and a missing window turns you away."
 }
});

/* A diagram for each lesson that had none. */
(function(F){APP.topics["rest-api"].sections.forEach(function(s){if(F[s.id])s.core.splice(2,0,F[s.id])})})({
 "concepts": {
  "t": "flow",
  "caption": "Using a documented API",
  "W": 360,
  "H": 254,
  "alt": "Using a documented API: read the API description, then send a request to an endpoint, then the server runs the operation, then read the status and the data",
  "nodes": [
   {
    "id": "n0",
    "text": "read the API description",
    "x": 180,
    "y": 28,
    "w": 320,
    "h": 42,
    "kind": "start"
   },
   {
    "id": "n1",
    "text": "send a request to an endpoint",
    "x": 180,
    "y": 94,
    "w": 320,
    "h": 42,
    "kind": "step"
   },
   {
    "id": "n2",
    "text": "the server runs the operation",
    "x": 180,
    "y": 160,
    "w": 320,
    "h": 42,
    "kind": "step"
   },
   {
    "id": "n3",
    "text": "read the status and the data",
    "x": 180,
    "y": 226,
    "w": 320,
    "h": 42,
    "kind": "end"
   }
  ],
  "edges": [
   [
    "n0",
    "n1"
   ],
   [
    "n1",
    "n2"
   ],
   [
    "n2",
    "n3"
   ]
  ]
 }
});

/* Teaching order: definitions before the examples that use them, easier examples first, and links to foundations. */
(function(t){
var sec=function(id){return t.sections.find(function(s){return s.id===id})};
var P={"urls":[16,[0,1,2,3,4,5,9,10,6,7,8,11,12,13,14,15]],"reqparse":[18,[0,1,2,3,4,7,10,11,12,13,8,9,14,5,6,15,16,17]]};
Object.keys(P).forEach(function(id){var s=sec(id),old=s.core;if(old.length!==P[id][0])throw new Error("lesson "+id+" changed: "+old.length+" blocks");s.core=P[id][1].map(function(i){return old[i]})});
sec("resource").needs=["rf-classes"];
})(APP.topics["rest-api"]);

/* Why each option is right or wrong, shown after a wrong try and with the answer. */
(function(N){var t=APP.topics["rest-api"];var all=[];t.sections.forEach(function(s){all=all.concat(s.quiz||[],s.diagnostic?[s.diagnostic]:[])});all=all.concat(t.practice||[],t.test||[]);
 all.forEach(function(q){var n=N[q.id];if(!n||q.optionNotes)return;q.optionNotes={};n.forEach(function(w,i){q.optionNotes["ABCDEFGH"[i]]=w})})})({
"ra-s-q1":["A tuple becomes a JSON array.", "Round brackets are Python only.", "Braces would mean an object.", "Tuples can be serialised."],
"ra-s-q2":["It names the body's format.", "Accept says what the client wants back.", "Location gives an address.", "It stores a cookie."],
"ra-diag-s":["JSON uses null.", "None is Python's word.", "JSON has no nil.", "That would be a string."],
"ra-c-q1":["It is written for developers who call the API.", "A key identifies a caller.", "Source code is not the published contract.", "A token grants access."],
"ra-c-q2":["OpenAPI is a data description, not program code.", "YAML and JSON are the two formats.", "HTML is for pages.", "SQL queries databases."],
"ra-diag-c":["An API does not ship the kit.", "A kit bundles libraries, tools and documents around APIs.", "One does bundle the other.", "They differ in scope."],
"ra-u-q1":["With no data and no -X, curl sends GET.", "POST needs data or -X.", "PUT needs -X.", "HEAD needs -I."],
"ra-u-q2":["`-d` sends data.", "`-H` adds a header.", "`-X` names the method.", "`-L` follows redirects."],
"rest-api-skip-curl":["A data flag changes the default away from GET.", "Data makes it a form POST.", "PUT needs -X PUT."],
"ra-j-q1":["That is for strings.", "A dict is sent as JSON.", "Flask does not use plain text here.", "Not used for dict returns."],
"rest-api-skip-jsonify":["That is the default for strings.", "Not plain text.", "jsonify builds a JSON response."],
"ra-r-q1":["There is no delete method to run.", "The URL exists.", "The path matches but the method is missing.", "Nothing crashes."],
"ra-r-q2":["The URL passes `id`, which get does not accept.", "The second rule matches.", "GET is defined.", "The extra argument raises TypeError, reported as 500."],
"rest-api-skip-resource":["The URL matches but the class has no delete.", "The resource exists.", "DELETE is not handled."],
"ra-l-q1":["The slash rule redirects the shorter path.", "Flask sends the browser to the slash form.", "GET is allowed.", "Nothing crashes."],
"ra-l-q2":["Two segments: matches.", "Only one segment, so the two-part rule fails.", "`=` is ordinary text inside a segment.", "Digits are valid strings."],
"rest-api-skip-urls":["Letters and `=` are not integers.", "Two integer segments.", "Query parameters do not fill placeholders."],
"ra-q-q1":["Required arguments are enforced.", "parse_args aborts with 400.", "The route exists.", "It is a client error, not a crash."],
"ra-q-q2":["The field converts the type.", "The text is converted to the number 7.", "\"7\" is convertible.", "A value is present."],
"rest-api-skip-reqparse":["The URL matched.", "It is not a server crash.", "The client's request is incomplete."],
"ra-k-q1":["It reduces the work reaching the server.", "A stored copy answers sooner.", "Caching does not encrypt.", "The API is still the source."],
"rest-api-skip-caching":["GET only reads, so its reply can be reused.", "POST usually changes something.", "DELETE changes data."],
"ra-v7":["JSON object keys are always strings.", "Unquoted keys are not JSON.", "Integer keys are converted.", "A dict stays an object."],
"ra-v8":["The resource no longer exists.", "There is nothing to return.", "204 was the reply to the delete.", "GET is still a defined method."],
"ra-v1":["Repeating a POST can create another item.", "Reading repeats safely.", "Replacing twice gives the same state.", "Deleting twice leaves it deleted."],
"ra-v2":["Flask's JSON output sorts keys by default.", "The original order is not kept by default.", "A dict stays an object.", "The dict is valid."],
"ra-v3":["HEAD relies on GET, which is absent.", "There is no get to answer.", "The URL exists.", "Nothing crashes."],
"ra-v4":["A listed field with no value is output as null.", "Listed fields always appear.", "The default is null, not empty text.", "No error is raised."],
"ra-v5":["A value outside the choices is rejected.", "It is not silently dropped.", "The route exists.", "It is a client error."],
"ra-v6":["The default 0 is used when the URL gives no i.", "The default avoids the TypeError.", "`/r` is registered.", "The default is 0, not None."],
"ra-p1":["Data switches the method.", "`-d` implies POST.", "PUT needs -X.", "DELETE needs -X."],
"ra-p2":["Without the header the body is treated as form data.", "The header says the body is JSON.", "No body is sent.", "That header does not describe JSON."],
"ra-p3":["Stored copies answer sooner.", "Fewer requests reach the server.", "Caching reduces requests.", "The copy is reused."],
"ra-p4":["Reading is safe to reuse.", "It changes data.", "It changes data.", "GET responses can be cached."],
"ra-p5":["The structure is sent as JSON.", "JSON has no sets.", "The outer object is kept.", "jsonify does not send HTML."],
"ra-t1":["The specification describing REST APIs.", "Not the meaning.", "Not about sign-in.", "Not about object schemas."],
"ra-t2":["The method name follows the HTTP verb.", "That serves GET.", "DELETE maps to delete.", "That serves PUT."],
"ra-t3":["Strings default to this.", "JSON responses use it.", "Not used by jsonify.", "XML is a different format."],
"ra-t4":["No post method exists.", "The URL exists.", "Matching URL, unsupported method.", "Nothing crashes."],
"ra-t5":["2 to the power 5 is 32.", "Two integers match.", "The power is valid.", "25 is 5 to the power 2."],
"ra-t6":["Fields not listed are dropped.", "Only `a` is listed.", "`b` is not listed.", "Extra keys are ignored."]});
