/* templating: string.Template, PyHTML and Jinja2. Teaching prose is [ADDED].
 * Every output is checked in tests/assertions_templating.py (Python 3.12.12, Jinja2 3.1.6, Flask 3.1.3, PyHTML 1.3.2). */
APP.registerTopic("templating",{
 name:"Templating & HTML Generation",
 intro:"This topic is about building HTML from data instead of writing it by hand. You start with Python's **string.Template** and **PyHTML**, then move to **Jinja2**, the template language Flask uses: variables, **filters**, loops, conditions and template inheritance.\n\nPYQs show a template and some data and ask for the exact output, so the skill is careful tracing: which placeholders are filled, what a filter changes, and what a loop produces.",
 tagline:"Turning data into HTML: Python's `string.Template`, PyHTML, and Jinja2 with Flask.",
 story:"A Flask view rarely writes HTML by hand. It fills a **template**: text with placeholders, completed with data for each request. This topic covers three ways to do it, from the simplest (`string.Template` with `$name`), through building HTML from Python function calls (PyHTML), to Jinja2, the engine behind Flask's `render_template` with `{{ }}`, `{% for %}`, macros and template inheritance.\n\nThe PYQs ask what a template produces, which call raises an error, and which template file Flask can find. All three come down to a handful of exact rules.",
 mindmap:{center:"Templates",branches:[
  {t:"string.Template",kids:["dollar-sign placeholders","substitute: KeyError if missing","safe_substitute: leaves the gap"]},
  {t:"PyHTML",kids:["html(head(...), body(...))","nesting = structure","render()"]},
  {t:"Jinja2",kids:["{{ expr }}","{% for %} … {% endfor %}","macros"]},
  {t:"Scope",kids:["{% set %} in a loop stays in the loop"]},
  {t:"Inheritance",kids:["{% extends \"base.html\" %}","{% block name %}"]},
  {t:"Flask",kids:["render_template(file, **data)","template_folder"]}]},
 connect:[["string.Template","Jinja2","both fill placeholders, but Jinja2 has loops, logic and inheritance"],["render_template","template_folder","Flask looks only in the configured template folder"],["URL converters","template data","values from the URL are passed into the template"]],
 roadmap:[["Start here: why templates","start"],["string.Template","stringtemplate"],["PyHTML","pyhtml"],["Jinja2 expressions and loops","jinja"],["Macros and {% set %} scope","scope"],["Template inheritance","inherit"],["Template folders and passing data","folders"]],
 prereqs:["rf-http"],
 concepts:{
  "template-substitute":{name:"substitute versus safe_substitute",sub:"string-template-pyhtml",ease:1,repair:"`Template(\"Hi $name\")` marks `$name` as a placeholder. `substitute` must find a value for every placeholder, or it raises `KeyError`; `safe_substitute` leaves any missing placeholder as it was. Extra keys that the template does not use are ignored by both."},
  "pyhtml-structure":{name:"PyHTML: structure from nested calls",sub:"string-template-pyhtml",ease:2,repair:"In PyHTML every HTML tag is a Python function, and the arguments of a call become that tag's children. So `html(head(title(\"T\")), body(h2(\"H\")))` puts the title inside the head and the heading inside the body, exactly as the brackets nest. `render()` returns the HTML text."},
  "jinja-loops":{name:"Jinja2 expressions, loops and macros",sub:"jinja2",ease:2,repair:"`{{ x }}` prints a value; `{% for i in items %} ... {% endfor %}` repeats a block for each item. A macro is a reusable template function defined with `{% macro name(args) %}` and called with `{{ name(...) }}`. Each `<p>` produced shows on its own line in the browser."},
  "jinja-scope":{name:"{% set %} inside a loop",sub:"jinja2",ease:3,repair:"In Jinja2 a `{% for %}` loop has its own scope. A variable created with `{% set %}` inside the loop disappears when the loop ends, so using it after `{% endfor %}` prints nothing (an undefined variable renders as an empty string)."},
  "jinja-inherit":{name:"Template inheritance",sub:"jinja2",ease:2,repair:"A child template starts with `{% extends \"base.html\" %}` and fills the parent's named holes with `{% block name %} ... {% endblock %}`, using the same block name as the parent. A block must have a name, and there is no `{% link %}` or `{% block \"file\" %}` syntax."},
  "template-folder":{name:"Template folders and passing data",sub:"jinja2",ease:2,repair:"`render_template(\"x.html\", key=value)` looks for `x.html` only in the app's template folder (`templates/` by default, or whatever `template_folder=` names), including its subfolders; other folders are ignored, giving `TemplateNotFound`. Keyword arguments become variables in the template, and values often come from URL converters."}
 },
 sections:[
 {id:"start",mistakes:[["A template is a special kind of Python file.","It is a text file (usually HTML) with blanks; Python fills them.","Can a browser open a Jinja2 template directly? (Yes, but it shows the {{ }} marks unfilled.)"],["Building HTML with + is just as good.","It works for tiny cases but mixes HTML into code, gets hard to read, and does not escape user text.","Who escapes <script> in a name: + or Jinja2 in Flask? (Jinja2.)"]],terms:[["template","a text with blanks that data fills"],["render","fill a template's blanks and produce the final text"],["context","the values passed in to fill the blanks"],["placeholder","one blank, such as `$name` or `{{ name }}`"],["escape","replace < > & so that text cannot become tags"]],title:"Start here: why templates, from zero",studying:"what problem templates solve",why:"the three template tools in the exam all answer the same need: HTML that changes with the data",plain:"Write the page once with blanks; fill the blanks with data on every request.",concepts:["template-substitute","jinja-loops"],
  diagnostic:{id:"tp-diag-s",concept:"jinja-loops",type:"MCQ",stem:"What does a template need to produce a page?",options:["data to fill its blanks","a database","JavaScript","a browser"],key:"A",diff:"easy",hints:["Blanks."],explain:"Data (the context)."},
  core:[
   {t:"p",text:"A Flask view must return the HTML of a page. When the page shows data that changes (a list of students, a user's name), you could build the HTML string in Python with `+`, but the HTML soon disappears inside quotes and plus signs. A **template** turns this around: you write normal HTML with a few **blanks**, and the program fills them."},
   {t:"compare",title:"The same list, two ways",cols:["","Built by hand","With a template"],rows:[["Code","`'<ul>' + ''.join('<li>' + n + '</li>' for n in names) + '</ul>'`","`<ul>{% for n in names %}<li>{{ n }}</li>{% endfor %}</ul>`"],["Result for [Asha, Ravi]","<ul><li>Asha</li><li>Ravi</li></ul>","the same [assert:Ttemplating-53]"],["Readable as HTML","no","yes"],["Escapes user text","no","yes, in Flask"]]},
   {t:"table",title:"Three tools in this course",head:["Tool","Blanks look like","Best for"],rows:[["`string.Template`","`$name`","short texts, simple substitution"],["PyHTML","Python calls such as `div(p(...))`","building HTML entirely in Python"],["Jinja2","`{{ name }}`, `{% for %}`","real pages: loops, conditions, layouts (Flask's choice)"]]},
   {t:"co",kind:"analogy",text:"A template is a printed form with empty boxes; the context is the information you write in. The same form serves every customer. The analogy stops at loops: a Jinja2 form can grow as many rows as the data needs."},
   {t:"ex",level:"foundation",title:"Fill one blank",problem:"Template `Hello, $name!` and the context name = Ravi.",asked:"The rendered text with string.Template.",idea:"Replace `$name` with its value.",steps:["`Template('Hello, $name!').substitute(name='Ravi')`.","→ Hello, Ravi!"],answer:"Hello, Ravi!",mistake:"Writing {{ name }}: that is Jinja2 syntax, not string.Template."},
   {t:"ex",level:"exam",title:"Which tool wrote this?",problem:"Three snippets: (1) `{% for s in students %}`, (2) `$course is open`, (3) `ul(li('a'), li('b'))`.",asked:"Name the tool for each.",idea:"Each tool has its own blank syntax.",steps:["(1) {% %} is Jinja2.","(2) `$name` is string.Template.","(3) nested calls are PyHTML."],answer:"Jinja2, string.Template, PyHTML",mistake:"Calling (3) Jinja2 because it builds HTML."}
  ],
  deep:[{t:"p",text:"**Why escaping is part of the job.** If a user's name is `<script>...</script>` and you paste it into HTML by hand, the browser runs it. Flask's Jinja2 escapes every {{ }} value by default, turning < into &lt;, which closes that hole without you thinking about it."}],
  remember:["A template is HTML with blanks; the context fills them.","string.Template: `$name`; Jinja2: {{ }} and {% %}; PyHTML: nested calls.","Templates keep HTML readable and, in Flask, escape user text."],
  teachBack:{prompt:"Why not build every page with string +?",model:"The HTML gets lost in code and nothing escapes user text; a template keeps the page readable and Flask's Jinja2 escapes values automatically."},
  quiz:[
   {id:"tp-z-q1",concept:"template-substitute",type:"MCQ",stem:"Which syntax belongs to string.Template?",options:["`$name`","{{ name }}","{% name %}","<name>"],key:"A",diff:"easy",hints:["Dollar."],explain:"`$name`."},
   {id:"tp-z-q2",concept:"jinja-loops",type:"MCQ",stem:"What does rendering do?",options:["fills the blanks with the context","sends the page","compiles Python","stores the page"],key:"A",diff:"easy",hints:["Fill."],explain:"Fills the blanks."},
   {id:"tp-z-q3",concept:"jinja-loops",type:"TF",stem:"A Jinja2 for loop and a Python string join can produce the same HTML.",key:"A",diff:"easy",hints:["Same output, different code."],explain:"True.",asserts:["Ttemplating-53"]}
  ]},
 {id:"stringtemplate",mistakes:[["substitute leaves missing placeholders alone.", "substitute raises KeyError; safe_substitute leaves them.", "Template(\"$a $b\").substitute(a=1)? (KeyError.)"]],terms:[["template", "text with blanks to fill"], ["`$name`", "a placeholder in string.Template"], ["`substitute`", "fills every blank; a missing value is a KeyError"], ["`safe_substitute`", "fills what it can and leaves the rest"]],title:"Python's string.Template",studying:"`$name` placeholders and the two ways to fill them",why:"three PYQs: two KeyError questions and one mixed with Jinja2",plain:"`substitute` insists on every value; `safe_substitute` leaves gaps.",concepts:["template-substitute"],
  diagnostic:{id:"tp-diag-st",concept:"template-substitute",type:"MCQ",stem:"`Template(\"Hi $name\").substitute({})` does what?",options:["returns `Hi $name`","returns `Hi `","raises KeyError","returns `Hi None`"],key:"C",diff:"easy",hints:["substitute insists."],explain:"`substitute` needs a value for `$name`, so it raises KeyError.",asserts:["Ttemplating-01"]},
  core:[
   {t:"p",text:"`string.Template` is the simplest template in Python's standard library. Placeholders are written `$name` (or `${name}`). You fill them with a dictionary or keyword arguments."},
   {t:"code",lang:"python",src:String.raw`from string import Template
t = Template("The $color car is near the $building.")
print(t.substitute(color="red", building="office"))
print(t.safe_substitute(color="green"))
print(t.substitute({"color": "blue", "building": "mall", "place": "Chennai"}))`,lines:[[3,"Both names given: `The red car is near the office.` [assert:Ttemplating-01]"],[4,"`building` missing, but `safe_substitute` keeps `$building`: `The green car is near the $building.` [assert:Ttemplating-01]"],[5,"The extra key `place` is ignored: `The blue car is near the mall.` [assert:Ttemplating-01]"]]},
   {t:"compare",title:"Two methods",cols:["","`substitute`","`safe_substitute`"],rows:[["missing value","raises `KeyError`","leaves `$name` in the text"],["extra keys","ignored","ignored"],["use when","every value must be present","partial filling is fine"]]},
   {t:"handTrace",title:"Which calls raise KeyError?",prompt:"Template: `\"$a and $b\"`. Write `KeyError` or the result.",cols:["call","result"],given:[["substitute(a=1)","?"],["safe_substitute(a=1)","?"],["substitute(a=1, b=2, c=3)","?"]],blanks:[[0,1],[1,1],[2,1]],key:["KeyError","1 and $b","1 and 2"]},
   {t:"ex",level:"foundation",title:"A missing name",problem:"`Template(\"$lang is $desc\")`. What do `substitute({'lang': 'Python'})` and `safe_substitute({'lang': 'Python'})` give?",asked:"Both results.",idea:"Only substitute raises.",steps:["`desc` is missing.","`substitute` raises `KeyError: 'desc'`.","`safe_substitute` returns `Python is $desc`."],answer:"KeyError, then `Python is $desc`",mistake:"Thinking safe_substitute raises too.",asserts:["Ttemplating-02"]},
   {t:"ex",level:"exam",title:"Template then Jinja2",problem:"`T1(\"... $c1 ... {{c2}} ...\").substitute({'c1': 'foundation', 'c2': 'diploma'})`, then the result is rendered by Jinja2 with `c2='diploma'`.",asked:"What each step prints.",idea:"`string.Template` only knows `$name`; `{{c2}}` is plain text to it but a placeholder to Jinja2.",steps:["Step 1 replaces `$c1` with `foundation`; `{{c2}}` stays as it is; the extra key `c2` is ignored.","Step 2: Jinja2 replaces `{{c2}}` with `diploma`."],answer:"First the text with `{{c2}}` still in it, then the fully filled sentence",mistake:"Thinking `substitute` fills `{{c2}}` because the key `c2` was passed.",asserts:["Ttemplating-03"]},
   {t:"p",text:"**Placeholders next to other text.** A placeholder name runs as long as letters, digits and underscores continue, so `$items` would look for a variable called items. Write `${item}s` to end the name before the s. A real dollar sign is written `$$`."},
   {t:"table",title:"Placeholder syntax",head:["Written","Means"],rows:[["`$name`","the value of name"],["`${name}s`","the value of name, followed by s"],["`$$`","one dollar sign"],["`Template('Cost: $$${amt} for ${item}s').substitute(amt=5, item='pen')`","Cost: `$`5 for pens [assert:Ttemplating-47]"]]}
  ],
  deep:[{t:"p",text:"**Escaping.** `$$` in a Template means a literal `$`. An invalid placeholder such as `$1` raises `ValueError` in `substitute`."}],
  remember:["`$name` placeholders.","substitute: missing value → KeyError.","safe_substitute: missing value stays as `$name`.","Extra keys are ignored by both."],
  teachBack:{prompt:"When does `substitute` raise KeyError?",model:"When a placeholder in the template has no value in the arguments; extra arguments do not matter."},
  quiz:[
   {id:"tp-st-q1",concept:"template-substitute",type:"MCQ",stem:"Template `\"$x-$y\"`. Which raises KeyError?",options:["`substitute(x=1, y=2)`","`substitute(x=1)`","`safe_substitute(x=1)`","`substitute(x=1, y=2, z=3)`"],key:"B",diff:"easy",hints:["Missing y."],explain:"Only `substitute(x=1)` both lacks `y` and uses the strict `substitute`.",asserts:["Ttemplating-04"]},
   {id:"tp-st-q2",concept:"template-substitute",type:"SA",stem:"What does `Template(\"$a and $b\").safe_substitute(a=1)` return?",key:"1 and $b",diff:"easy",hints:["Keeps the gap."],explain:"`$b` stays.",asserts:["Ttemplating-04"]},
   {id:"tp-st-q3",concept:"template-substitute",type:"TF",stem:"Passing an extra key that the template does not use makes `substitute` fail.",key:"B",diff:"easy",hints:["Extras."],explain:"False: extra keys are ignored.",asserts:["Ttemplating-01"]}
  ]},
 {id:"pyhtml",mistakes:[["Arguments become nested tags in reverse order.", "Calls nest the same way the tags nest; order is kept.", "div(p(\"x\")) renders? (<div><p>x</p></div>.)"]],terms:[["PyHTML", "a library where Python calls build HTML tags"], ["nesting", "tags inside tags, matching calls inside calls"]],title:"PyHTML: HTML from nested Python calls",studying:"how PyHTML function calls map to HTML structure",why:"one 4.5-mark PYQ shows a PyHTML program",plain:"The brackets of the calls are the nesting of the tags.",concepts:["pyhtml-structure"],
  core:[
   {t:"code",lang:"python",src:String.raw`from pyhtml import *
page = html(head(title("Quiz")), body(h2("Hi"), p("One")))
print(page.render())`,lines:[[2,"`title` is an argument of `head`, so it sits inside `<head>`; `h2` and `p` are arguments of `body`."],[3,"`render()` returns the HTML text, indented. With PyHTML 1.3.2 each text is on its own line inside its tag. [assert:Ttemplating-05]"]]},
   {t:"co",kind:"def",title:"PyHTML",text:"In PyHTML each HTML element is a Python function (`html`, `head`, `body`, `div`, `p`, …). The positional arguments of a call are the children of that element, so the HTML tree follows the brackets of your Python code exactly."},
   {t:"ex",level:"foundation",title:"Where does each tag go?",problem:"`html(head(title(\"T\")), body(div(\"D\"), p(\"P\")))`: which tags are inside `<body>`?",asked:"The children of body.",idea:"Read the arguments of `body(...)`.",steps:["`body` receives `div(\"D\")` and `p(\"P\")`.","So `<div>` and `<p>` are inside `<body>`; `<title>` is inside `<head>`."],answer:"`<div>` and `<p>`",mistake:"Putting the div inside the head.",asserts:["Ttemplating-06"]},
   {t:"ex",level:"exam",title:"Siblings, not nesting",problem:"`body(h2(\"H\"), div(\"D\"), p(\"P1\"), p(\"P2\"))`: are the paragraphs inside the div?",asked:"Yes or no.",idea:"They are separate arguments of body, so they are siblings of the div.",steps:["`div(\"D\")` closes after its own argument.","`p(\"P1\")` and `p(\"P2\")` are further arguments of `body`."],answer:"No: div and both p are siblings in body",mistake:"Reading the paragraphs as children of the div because they come after it.",asserts:["Ttemplating-07"]},
   {t:"p",text:"**Reading PyHTML like an outline.** Read a PyHTML expression from the outside in, writing an opening tag each time a call starts and the matching closing tag when its brackets close. Keyword arguments become attributes and plain strings become text. If you indent each call one level deeper than its parent on paper, the HTML falls out line by line."}
  ],
  deep:[{t:"p",text:"**Formatting is not structure.** Different PyHTML versions indent the output differently (1.3.2 puts text on its own line). Exam options are judged by which tag contains which, not by spaces."}],
  remember:["Each tag is a function.","Arguments = children.","Separate arguments = siblings.","`render()` returns the HTML text."],
  teachBack:{prompt:"How do you know which tag a PyHTML element sits inside?",model:"It is inside the function call whose brackets contain it."},
  quiz:[
   {id:"tp-ph-q1",concept:"pyhtml-structure",type:"MCQ",stem:"In `html(head(title(\"X\")), body(p(\"Y\")))`, where is `<title>`?",options:["in body","in head","outside html","in p"],key:"B",diff:"easy",hints:["Which call holds it?"],explain:"It is an argument of `head`.",asserts:["Ttemplating-06"]},
   {id:"tp-ph-q2",concept:"pyhtml-structure",type:"MCQ",stem:"`div(p(\"a\"), p(\"b\"))` gives:",options:["two p inside one div","a div inside a p","three siblings","an error"],key:"A",diff:"easy",hints:["Arguments are children."],explain:"Both paragraphs are children of the div.",asserts:["Ttemplating-08"]},
   {id:"tp-ph-q3",concept:"pyhtml-structure",type:"TF",stem:"`render()` returns HTML text.",key:"A",diff:"easy",hints:["Printed."],explain:"True.",asserts:["Ttemplating-05"]}
  ]},
 {id:"jinja",mistakes:[["{% %} prints its value.", "{% %} is control flow; {{ }} prints.", "{% 1+1 %} prints 2? (No.)"], ["A filter changes the variable for the rest of the template.", "A filter changes only that one output.", "After {{ name|upper }}, is name upper-case? (No.)"]],terms:[["Jinja2", "Flask's template language"], ["`{{ }}`", "print the value of an expression"], ["`{% %}`", "a statement such as for, if, set"], ["`filter`", "a step written with a pipe that changes a value, like `{{ name|upper }}`"], ["macro", "a reusable piece of template, like a function"]],title:"Jinja2 expressions, loops and macros",studying:"`{{ }}`, `{% for %}` and macros, and how the browser shows the result",why:"loops and macros appear in Jinja2 PYQs",plain:"`{{ }}` prints, `{% %}` controls, macros are reusable snippets.",concepts:["jinja-loops"],
  core:[
   {t:"table",title:"Jinja2 syntax",head:["Syntax","Meaning"],rows:[["`{{ x }}`","print a value"],["`{% for i in items %} … {% endfor %}`","repeat for each item"],["`{% if c %} … {% endif %}`","condition"],["`{% macro f(a) %} … {% endmacro %}` then `{{ f(x) }}`","reusable snippet"],["`{# note #}`","comment, not printed"]]},
   {t:"code",lang:"jinja",title:"index.html",src:String.raw`{% macro show(items) %}
  {% for c in items %}
    <p>{{ c }}</p>
  {% endfor %}
{% endmacro %}
{{ show(courses) }}`,lines:[[1,"Define a macro `show` that takes a list."],[3,"One `<p>` per item."],[6,"Call the macro with the list passed from Flask. For `[\"App1\", \"App2\"]` it produces `<p>App1</p>` and `<p>App2</p>`. [assert:Ttemplating-09]"]]},
   {t:"player",title:"Rendering the loop",frames:[
    {state:{text:"`courses = [\"App1\", \"App2\"]` arrives from `render_template(\"index.html\", courses=...)`"},caption:"Flask passes the list as a template variable."},
    {state:{text:"First pass: `c = App1` → `<p>App1</p>`"},caption:"The loop body is emitted once per item."},
    {state:{text:"Second pass: `c = App2` → `<p>App2</p>`"},caption:"The browser shows each paragraph on its own line: App1, then App2."}]},
   {t:"ex",level:"foundation",title:"Printing a list",problem:"`{% for x in [1, 2, 3] %}{{ x }} {% endfor %}`. Output?",asked:"The text.",idea:"The body repeats per item.",steps:["Item 1 → `1 `.","Item 2 → `2 `, item 3 → `3 `."],answer:"`1 2 3 `",mistake:"Expecting the list's brackets.",asserts:["Ttemplating-10"]},
   {t:"ex",level:"exam",title:"A list passed straight to {{ }}",problem:"`{{ items }}` with `items = [\"a\", \"b\"]`. What appears?",asked:"The text.",idea:"Printing a list shows its Python representation; a loop is needed for one item per line.",steps:["`{{ items }}` converts the list to text: `['a', 'b']`.","Jinja2 escapes the quotes in HTML, but the browser shows `['a', 'b']`."],answer:"`['a', 'b']`",mistake:"Expecting separate lines without a loop.",asserts:["Ttemplating-11"]},
   {t:"p",text:"**Undefined values, defaults and the loop helper.** In Jinja2 an undefined variable prints **nothing** rather than raising an error, so a misspelt name silently shows an empty gap. The `default` filter supplies a fallback. Inside a for loop, `loop.index` counts from 1, `loop.first` and `loop.last` mark the ends, and a `{% else %}` branch runs when the list is empty."},
   {t:"table",title:"Rendered by Jinja2",head:["Template","Data","Output"],rows:[["`[{{ missing }}]`","nothing","[] [assert:Ttemplating-48]"],["`{{ x|default('none') }}`","x not given","none"],["`{% for n in xs %}{{ loop.index }}{{ n }}{% if not loop.last %},{% endif %}{% endfor %}`","xs = [a, b]","1a,2b [assert:Ttemplating-49]"],["`{% for n in xs %}...{% else %}empty{% endfor %}`","xs = []","empty"]]},
   {t:"table",title:"Common filters",head:["Expression","Value","Output"],rows:[["`name|upper`","asha","ASHA"],["`xs|length`","[1, 2, 3]","3"],["`xs|join('-')`","[1, 2, 3]","1-2-3"],["`t|title`","web app","Web App"],["`p|round(1)`","3.14159","3.1 [assert:Ttemplating-50]"]]},
   {t:"ex",level:"exam",title:"A typo in a variable name",problem:"The view passes `user=\"Asha\"`; the template says `Hello {{ usr }}!`.",asked:"What does the page show?",idea:"Undefined variables render as an empty string.",steps:["usr is not defined.","It prints nothing; no error is raised."],answer:"Hello ! [assert:Ttemplating-48]",mistake:"Expecting an error page: Jinja2's default is to print nothing."},
   {t:"p",text:"**Choosing with if, elif and else.** Conditions in Jinja2 read like Python but are written as tags and must be closed with `{% endif %}`. Inside a loop they let each row look different, such as a grade per mark."},
   {t:"code",lang:"jinja",src:"{% for m in marks %}\n  {% if m >= 90 %}A{% elif m >= 75 %}B{% else %}C{% endif %}\n{% endfor %}",lines:[[2,"For marks [95, 80, 40] this gives A, B, C. [assert:Ttemplating-54]"]]},
   {t:"p",text:"**Macros with arguments.** A macro is a template function. It can take arguments, including ones with defaults, so the same snippet renders differently each time it is called."},
   {t:"code",lang:"jinja",src:"{% macro badge(text, kind='info') %}[{{ kind }}:{{ text }}]{% endmacro %}\n{{ badge('hi') }}{{ badge('x', 'warn') }}",lines:[[2,"→ [info:hi][warn:x]: the first call uses the default kind. [assert:Ttemplating-54]"]]}
  ],
  deep:[{t:"p",text:"**Whitespace.** Jinja2 keeps the spaces and newlines around tags; browsers collapse them, so only the tags decide the layout. Each `<p>` is a block, so it starts a new line."}],
  remember:["`{{ }}` prints; `{% %}` controls.","A for loop repeats its body per item.","Macros are template functions.","Each `<p>` shows on its own line."],
  teachBack:{prompt:"Why does a macro that emits `<p>` per course show the courses on separate lines?",model:"Each course becomes its own paragraph element, and paragraphs are block elements that start on a new line."},
  quiz:[
   {id:"tp-j-q1",concept:"jinja-loops",type:"MCQ",stem:"Which prints a variable in Jinja2?",options:["`{% x %}`","`{{ x }}`","`$x`","`{# x #}`"],key:"B",diff:"easy",hints:["Double braces."],explain:"`{{ x }}`."},
   {id:"tp-j-q2",concept:"jinja-loops",type:"SA",stem:"What does `{% for i in range(3) %}{{ i }}{% endfor %}` render?",key:"012",diff:"easy",hints:["range(3)."],explain:"0, 1, 2 joined: `012`.",asserts:["Ttemplating-12"]},
   {id:"tp-j-q3",concept:"jinja-loops",type:"TF",stem:"`{# … #}` text is printed in the output.",key:"B",diff:"easy",hints:["Comment."],explain:"False: it is a comment."}
  ]},
 {id:"scope",mistakes:[["{% set %} inside a loop updates the outer variable.", "It is gone after the loop; use namespace() to carry a value out.", "set total inside for, print after: changed? (No.)"]],terms:[["scope", "where a variable can be seen"], ["`{% set %}`", "creates a template variable"], ["`namespace()`", "an object whose values survive the end of a loop"]],title:"Macros and {% set %} scope",studying:"what a `{% set %}` inside a loop leaves behind",why:"two recent PYQs (Apr 2026, Aug 2026) test exactly this",plain:"Variables set inside a for loop vanish after it.",concepts:["jinja-scope"],
  core:[
   {t:"co",kind:"warn",title:"Loop scope",text:"A `{% for %}` loop has its own scope. `{% set x = i %}` inside the loop creates `x` only for that loop. After `{% endfor %}`, `x` is undefined, and an undefined variable renders as an **empty string**."},
   {t:"code",lang:"python",src:String.raw`from jinja2 import Template
t = Template("{% for c in ['red', 'blue'] %}{% set last = c %}{% endfor %}[{{ last }}]")
print(t.render())`,lines:[[2,"`last` is set inside the loop, then printed after it."],[3,"Prints `[]`: nothing between the brackets. (Jinja2 3.1.6.) [assert:Ttemplating-13]"]]},
   {"t":"yourMove","id":"tp-move-scope","title":"After the loop","state":{"code":"{% set total = 5 %}\n{% for n in [1, 2] %}\n  {% set total = total + n %}\n{% endfor %}\nTotal: {{ total }}","lang":"jinja"},"prompt":"What follows \"Total:\"?","choices":["8","5","7","nothing"],"key":"B","why":["Python would give 8, but a `set` inside a Jinja2 loop does not change the outer name.","Yes: each pass makes its own `total`; the outer one is still 5.","7 would be only the last pass, and that value stays inside the loop.","`total` was set before the loop, so it is defined."]},
   {t:"ex",level:"foundation",title:"Set outside the loop",problem:"`{% set x = 0 %}{% for i in [1,2] %}{% set x = i %}{% endfor %}{{ x }}`. Output?",asked:"The rendered value.",idea:"The loop's `x` is a new variable inside the loop; the outer `x` is unchanged.",steps:["Outer `x = 0`.","Inside the loop a separate `x` is set.","After the loop the outer `x` is still 0."],answer:"`0`",mistake:"Answering 2 as in Python.",asserts:["Ttemplating-14"]},
   {t:"ex",level:"exam",title:"Carrying a value out with a namespace",problem:"How can a loop update a value used after it?",asked:"The Jinja2 way.",idea:"`namespace` objects can be changed inside loops.",steps:["`{% set ns = namespace(x=0) %}` before the loop.","Inside: `{% set ns.x = i %}`.","After: `{{ ns.x }}` gives the last value, 2 for `range(3)`."],answer:"use `namespace`: output 2",mistake:"Expecting a plain `set` to work.",asserts:["Ttemplating-15"]},
   {t:"p",text:"**Escaping: why `<b>` shows as text.** When Flask renders a template, every `{{ value }}` is **HTML-escaped**: `<` becomes `&lt;`, so text from users cannot inject tags. The `|safe` filter turns this off for one value; use it only for HTML you wrote yourself."},
   {t:"compare",title:"The same value, two ways",cols:["","`{{ s }}`","`{{ s|safe }}`"],rows:[["s = `<b>hi</b>`","shows the tags as text: &lt;b&gt;hi&lt;/b&gt;","shows hi in bold"],["Safe for user input?","yes","no [assert:Ttemplating-51]"]]},
   {t:"p",text:"**Where the blank lines come from.** A `{% ... %}` tag disappears when rendered, but the newline after it stays, so templates often produce extra blank lines. A minus sign inside the tag, `{%-` or `-%}`, removes the whitespace on that side. This matters when a question asks for exact output."},
   {t:"table",title:"The same template with and without trimming",head:["Template","Output"],rows:[["a, then `{% if true %}`, b, `{% endif %}`, c (each on its own line)","a, blank line, b, blank line, c"],["the same with `{%- if true %}` and `{%- endif %}`","a, b, c on three lines [assert:Ttemplating-55]"]]}
  ],
  deep:[{t:"p",text:"**Undefined.** By default Jinja2 uses `Undefined`, which prints as an empty string. Flask uses the same default, so a misspelled variable prints nothing rather than raising an error."}],
  remember:["`{% set %}` inside a for loop stays in the loop.","After the loop the variable is undefined → empty.","Use `namespace` to carry values out."],
  teachBack:{prompt:"Why does `{{ x }}` after the loop print nothing?",model:"The loop has its own scope; x was set only inside it, so outside it is undefined, which renders as an empty string."},
  quiz:[
   {id:"tp-s-q1",concept:"jinja-scope",type:"MCQ",stem:"`{% for c in ['red', 'blue'] %}{% set last = c %}{% endfor %}{{ last }}` renders:",options:["red","blue","nothing","an error"],key:"C",diff:"medium",hints:["Loop scope."],explain:"last is undefined after the loop.",asserts:["Ttemplating-13"]},
   {id:"tp-s-q2",concept:"jinja-scope",type:"MCQ",stem:"`{{ missing_var }}` with no such variable renders:",options:["an error","`None`","an empty string","`missing_var`"],key:"C",diff:"easy",hints:["Default Undefined."],explain:"Undefined prints as empty.",asserts:["Ttemplating-16"]},
   {id:"tp-s-q3",concept:"jinja-scope",type:"TF",stem:"In Jinja2, `{% set %}` inside a for loop changes a variable of the same name defined before the loop.",key:"B",diff:"medium",hints:["Separate scope."],explain:"False.",asserts:["Ttemplating-14"]}
  ]},
 {id:"inherit",mistakes:[["The child's text outside blocks is shown.", "With extends, only content inside blocks is used.", "Text outside any block in the child: rendered? (No.)"]],terms:[["base template", "the parent page layout"], ["`{% extends %}`", "says which parent a child uses"], ["`{% block %}`", "a named hole the child fills"]],title:"Template inheritance",studying:"`{% extends %}` and `{% block %}`",why:"one PYQ asks for the correct child template",plain:"A child fills the parent's named blocks.",concepts:["jinja-inherit"],
  core:[
   {t:"code",lang:"jinja",title:"base.html and child.html",src:String.raw`{# base.html #}
<h3>Welcome</h3>
{% block content %}{% endblock %}

{# child.html #}
{% extends "base.html" %}
{% block content %}<p>Hello</p>{% endblock %}`,lines:[[3,"The parent defines a named hole `content`."],[6,"The child names its parent, in quotes, first."],[7,"It fills the hole with the same name. Rendering `child.html` gives the heading, then `<p>Hello</p>`. [assert:Ttemplating-17]"]]},
   {t:"table",title:"Correct and incorrect syntax",head:["Written","Valid?"],rows:[["`{% extends \"base.html\" %}` + `{% block abc %}`","yes"],["`{% block %}` (no name)","no: a block needs a name"],["`{% link template \"base.html\" %}`","no: not a Jinja2 tag"],["`{% block \"base.html\" %}`","no: blocks take a name, not a file"]]},
   {"t":"ex","level":"foundation","title":"Filling a block","problem":"`layout.html` has `{% block body %}{% endblock %}`. Child 1 fills `{% block main %}Hi{% endblock %}`; child 2 fills `{% block body %}Hi{% endblock %}`. Both extend the layout.","asked":"Which page shows Hi?","idea":"A child block replaces the parent block with the same name.","steps":["Child 1 names a block the parent does not have, so its text has no place and the page shows only the layout.","Child 2 matches `body`, so `Hi` appears there."],"answer":"Only child 2","mistake":"Expecting an error for the wrong name; the text is silently left out.","asserts":["Ttemplating-61"]},
   {t:"ex",level:"exam",title:"A misnamed block",problem:"The child fills `{% block xyz %}` but the parent has only `abc`. What happens?",asked:"The rendered result.",idea:"A child block with no matching parent block is never shown.",steps:["The parent renders its own `abc` (empty).","The child's `xyz` has nowhere to go."],answer:"the child's content does not appear",mistake:"Expecting it to be appended.",asserts:["Ttemplating-19"]},
   {t:"p",text:"**Keeping the parent's text and pasting pieces.** Inside a child's block, `{{ super() }}` inserts the parent's content for that block, so the child can add to it instead of replacing it. `{% include 'foot.html' %}` pastes another template in place, which suits pieces such as a footer used on many pages."},
   {t:"code",lang:"jinja",src:"{# base.html #}\n<h1>{% block title %}Site{% endblock %}</h1>{% include 'foot.html' %}\n\n{# page.html #}\n{% extends 'base.html' %}\n{% block title %}Page - {{ super() }}{% endblock %}",lines:[[2,"The parent's block holds Site; foot.html is pasted after it."],[6,"The child keeps Site after its own text. Output: <h1>Page - Site</h1><p>foot</p>. [assert:Ttemplating-52]"]]},
   {t:"ex",level:"exam",title:"Replace or extend?",problem:"Same base. The child's block is `{% block title %}Page{% endblock %}` (no super).",asked:"The heading.",idea:"Without super(), the child replaces the block.",steps:["The child's block replaces Site.","Heading: Page."],answer:"<h1>Page</h1> [assert:Ttemplating-52]",mistake:"Expecting Page Site: the parent text appears only with super()."}
  ],
  deep:[{t:"p",text:"**`{{ super() }}`** inside a child block keeps the parent's block content as well. Not asked in PYQs."}],
  remember:["`{% extends \"file\" %}` first.","`{% block name %}…{% endblock %}` with the parent's name.","Blocks need names.","There is no `{% link %}` tag."],
  teachBack:{prompt:"What two lines make a child template?",model:"`{% extends \"base.html\" %}` and a `{% block name %}…{% endblock %}` with a block name the parent defines."},
  quiz:[
   {id:"tp-i-q1",concept:"jinja-inherit",type:"MCQ",stem:"Which line makes a template inherit from `base.html`?",options:["`{% include \"base.html\" %}`","`{% extends \"base.html\" %}`","`{% link \"base.html\" %}`","`{% block \"base.html\" %}`"],key:"B",diff:"easy",hints:["extends."],explain:"`extends`."},
   {id:"tp-i-q2",concept:"jinja-inherit",type:"TF",stem:"`{% block %}` without a name is valid Jinja2.",key:"B",diff:"easy",hints:["Names."],explain:"False: it raises a syntax error.",asserts:["Ttemplating-18"]},
   {id:"tp-i-q3",concept:"jinja-inherit",type:"MCQ",stem:"Base: `<h3>W</h3>{% block c %}B{% endblock %}`. Child extends it with `{% block c %}C{% endblock %}`. Output?",options:["`<h3>W</h3>B`","`<h3>W</h3>C`","`C`","`<h3>W</h3>BC`"],key:"B",diff:"medium",hints:["Child replaces the block."],explain:"The child's block replaces the parent's.",asserts:["Ttemplating-20"]}
  ]},
 {id:"folders",mistakes:[["render_template looks in the current folder.", "It looks in the templates folder next to the app.", "Where must index.html be? (templates/index.html.)"]],terms:[["`templates/`", "the folder Flask searches for templates"], ["`render_template`", "fills a template with values and returns HTML"], ["context", "the variables passed to a template"]],title:"Template folders and passing data",studying:"where Flask looks for templates and how data reaches them",why:"two PYQs: TemplateNotFound and URL data into a template",plain:"Flask searches one template folder; keyword arguments become template variables.",concepts:["template-folder"],
  core:[
   {t:"co",kind:"def",title:"Template folder",text:"`render_template(\"x.html\")` searches only the app's template folder: `templates/` next to the app by default, or the folder given by `Flask(__name__, template_folder=\"...\")`. Paths such as `\"public/home.html\"` are relative to that folder. A file anywhere else raises `TemplateNotFound` (a 500 error)."},
   {t:"code",lang:"python",src:String.raw`app = Flask(__name__, template_folder="my_templates")

@app.route("/")
def home():
    return render_template("public/home.html")

@app.route("/page")
def page():
    return render_template("page.html")`,lines:[[1,"Only `my_templates/` is searched now, not `templates/`."],[5,"Found at `my_templates/public/home.html`. [assert:Ttemplating-21]"],[9,"`page.html` lives in `templates/`, which is no longer searched: TemplateNotFound. [assert:Ttemplating-21]"]]},
   {"t":"code","lang":"python","title":"URL data into a template","src":"@app.route(\"/card/<int:width>/<theme>\")\ndef card(width, theme):\n    box = {\"width\": str(width) + \"px\", \"theme\": theme}\n    return render_template(\"card.html\", box=box)","lines":[[1,"`/card/300/dark` gives `width=300`, `theme=\"dark\"`."],[4,"The dict reaches the template as `box`; `{{ box['width'] }}` prints `300px`. [assert:Ttemplating-60]"]]},
   {"t":"ex","level":"foundation","title":"Which URL works?","problem":"Using `card` above, which address gives a dark card 300 pixels wide: `/card/dark/300` or `/card/300/dark`?","asked":"The URL.","idea":"The rule's order is width, then theme, and width must be an integer.","steps":["`/card/dark/300`: `dark` is not an int, so 404.","`/card/300/dark` matches."],"answer":"`/card/300/dark`","mistake":"Using query parameters, which this rule does not read.","asserts":["Ttemplating-60"]},
   {"t":"ex","level":"exam","title":"Two folders","problem":"With `template_folder=\"pages\"`: which call works, `render_template(\"admin/report.html\")` (file in `pages/admin/`) or `render_template(\"home.html\")` (file only in `templates/`)?","asked":"Which render.","idea":"Only the configured folder and its subfolders are searched.","steps":["`pages/admin/report.html` exists, so it renders.","`templates/` is no longer searched, so `home.html` raises TemplateNotFound."],"answer":"The admin report renders; `home.html` fails","mistake":"Thinking Flask still searches `templates/` as a backup.","asserts":["Ttemplating-21"]},
   {t:"p",text:"**From view to page, step by step.** `render_template('page.html', user=u)` finds `templates/page.html`, follows any extends and includes, fills every `{{ }}` from the keyword arguments (escaping HTML), runs the loops and conditions, and returns one finished HTML string, which the view returns as the response."},
   {t:"table",title:"What goes wrong and what you see",head:["Mistake","Result"],rows:[["template not in templates/","TemplateNotFound, a 500 [assert:Ttemplating-52]"],["variable not passed","prints nothing (no error)"],["HTML passed in a variable","shown as text unless marked safe"]]},
   {t:"p",text:"**A complete Flask page, start to finish.** In practice the pieces come together like this: the view gathers data, calls `render_template` with that data, the template extends a base layout, loops over the data and escapes each value, and the finished HTML is the response."},
   {t:"code",lang:"python",src:"@app.route(\"/students\")\ndef students():\n    rows = [{\"name\": \"Asha\", \"mark\": 92}, {\"name\": \"Ravi\", \"mark\": 70}]\n    return render_template(\"students.html\", rows=rows, title=\"Class list\")",lines:[[3,"The data, usually from the database."],[4,"Keyword arguments become template variables: rows and title."]]},
   {t:"code",lang:"jinja",src:"{% extends \"base.html\" %}\n{% block content %}\n<h2>{{ title }}</h2>\n<ul>{% for r in rows %}<li>{{ r.name }}: {{ r.mark }}</li>{% endfor %}</ul>\n{% endblock %}",lines:[[1,"Use the shared layout."],[4,"One list item per row; r.name works for dict keys too."]]}
  ],
  deep:[{t:"p",text:"**Blueprints** can add more template folders. Not asked in these PYQs."}],
  remember:["Default folder: `templates/`.","`template_folder=` replaces it.","Subfolders work: `\"public/home.html\"`.","Keyword arguments become template variables."],
  teachBack:{prompt:"Why does `render_template(\"page.html\")` fail when `page.html` is in `templates/` but `template_folder=\"my_templates\"`?",model:"Flask then searches only my_templates, so templates/ is ignored."},
  quiz:[
   {id:"tp-f-q1",concept:"template-folder",type:"MCQ",stem:"With no `template_folder` argument, Flask looks for templates in:",options:["the app's folder","`templates/`","`static/`","every folder"],key:"B",diff:"easy",hints:["Default."],explain:"`templates/`.",asserts:["Ttemplating-23"]},
   {id:"tp-f-q2",concept:"template-folder",type:"MCQ",stem:"`render_template(\"a.html\", name=\"Ana\")`. In `a.html`, `{{ name }}` prints:",options:["`name`","`Ana`","nothing","an error"],key:"B",diff:"easy",hints:["Keyword → variable."],explain:"`Ana`.",asserts:["Ttemplating-23"]},
   {id:"tp-f-q3",concept:"template-folder",type:"TF",stem:"A missing template gives a 404 Not Found.",key:"B",diff:"medium",hints:["It is an exception in the view."],explain:"False: TemplateNotFound is an error inside the view, so 500.",asserts:["Ttemplating-23"]}
  ]}
 ],
 practice:[
  {id:"tp-v6",concept:"jinja-loops",type:"MCQ",stem:"Variation (not yet asked): {% if m >= 90 %}A{% elif m >= 75 %}B{% else %}C{% endif %} with m = 80:",options:["B","A","C","AB"],key:"A",diff:"easy",hints:["Second branch."],explain:"B.",asserts:["Ttemplating-54"]},
  {id:"tp-v7",concept:"jinja-scope",type:"MCQ",stem:"Variation: what does the minus in {%- if x %} do?",options:["removes the whitespace before the tag","makes the condition negative","comments the tag out","nothing"],key:"A",diff:"medium",hints:["Whitespace control."],explain:"Trims whitespace on that side.",asserts:["Ttemplating-55"]},
  {id:"tp-v1",concept:"template-substitute",type:"MCQ",stem:"Variation (not yet asked): `Template('$$${n}').substitute(n=5)` gives:",options:["`$`5","5","`$$`5","KeyError"],key:"A",diff:"medium",hints:["Two dollars make one."],explain:"`$`5.",asserts:["Ttemplating-47"]},
  {id:"tp-v2",concept:"jinja-loops",type:"MCQ",stem:"Variation: {{ missing }} in a Jinja2 template with no such variable prints:",options:["nothing","None","an error","missing"],key:"A",diff:"medium",hints:["Undefined is empty."],explain:"Nothing.",asserts:["Ttemplating-48"]},
  {id:"tp-v3",concept:"jinja-loops",type:"MCQ",stem:"Variation: {% for x in [] %}a{% else %}b{% endfor %} renders:",options:["b","a","nothing","an error"],key:"A",diff:"medium",hints:["Empty list."],explain:"b.",asserts:["Ttemplating-49"]},
  {id:"tp-v4",concept:"jinja-scope",type:"MCQ",stem:"Variation: Flask renders {{ s }} with s = '<b>hi</b>'. The browser shows:",options:["the tags as text","hi in bold","nothing","an error"],key:"A",diff:"medium",hints:["Autoescape."],explain:"The tags as text.",asserts:["Ttemplating-51"]},
  {id:"tp-v5",concept:"jinja-inherit",type:"MCQ",stem:"Variation: a child block contains Page - {{ super() }} and the parent block holds Site. Output:",options:["Page - Site","Page -","Site","Page - super()"],key:"A",diff:"medium",hints:["super keeps the parent text."],explain:"Page - Site.",asserts:["Ttemplating-52"]},
  {id:"tp-p1",concept:"pyhtml-structure",type:"MCQ",stem:"`body(div(p(\"x\")), p(\"y\"))`: which paragraph is inside the div?",options:["x","y","both","neither"],key:"A",diff:"medium",hints:["Brackets."],explain:"Only `p(\"x\")` is an argument of `div`.",asserts:["Ttemplating-24"]},
  {id:"tp-p2",concept:"pyhtml-structure",type:"MCQ",stem:"`html(head(title(\"A\")), body(h1(\"B\")))`: where is `<h1>`?",options:["head","body","title","outside"],key:"B",diff:"easy",hints:["Argument of body."],explain:"Inside body.",asserts:["Ttemplating-06"]},
  {id:"tp-p3",concept:"jinja-loops",type:"SA",stem:"`{% for c in [\"x\", \"y\"] %}<{{ c }}>{% endfor %}` renders as what text?",key:"<x><y>",diff:"medium",hints:["Body per item."],explain:"`<x>` then `<y>` (Jinja2 does not escape by default outside Flask).",asserts:["Ttemplating-25"]},
  {id:"tp-p4",concept:"jinja-loops",type:"MCQ",stem:"A macro `m(n)` returns `{{ n * 2 }}`. What does `{{ m(4) }}` show?",options:["4","8","n*2","an error"],key:"B",diff:"easy",hints:["Called like a function."],explain:"8.",asserts:["Ttemplating-26"]},
  {id:"tp-p5",concept:"jinja-scope",type:"MCQ",stem:"`{% for i in [5] %}{% set y = i %}{{ y }}{% endfor %}` renders:",options:["5","nothing","an error","i"],key:"A",diff:"medium",hints:["Used inside the loop."],explain:"Inside the loop y exists: 5.",asserts:["Ttemplating-27"]},
  {id:"tp-p6",concept:"jinja-inherit",type:"MCQ",stem:"A child template must start with:",options:["`{% block %}`","`{% extends \"base.html\" %}`","`{% include %}`","`{{ base }}`"],key:"B",diff:"easy",hints:["Names the parent."],explain:"`extends`."},
  {id:"tp-p7",concept:"jinja-inherit",type:"TF",stem:"A child block whose name the parent does not define is shown at the end of the page.",key:"B",diff:"medium",hints:["Nowhere to go."],explain:"False: it is not shown.",asserts:["Ttemplating-19"]},
  {id:"tp-p8",concept:"template-folder",type:"MCQ",stem:"`Flask(__name__, template_folder=\"views\")` and `render_template(\"x.html\")`; `x.html` is in `templates/`. Result?",options:["renders","TemplateNotFound","404","empty page"],key:"B",diff:"medium",hints:["Only views/ is searched."],explain:"Not in views/: TemplateNotFound.",asserts:["Ttemplating-28"]}
 ],
 test:[
  {id:"tp-t1",concept:"template-substitute",type:"MCQ",stem:"`Template(\"$a $b\").substitute(a=1, b=2, c=3)`:",options:["`1 2`","KeyError","`1 2 3`","ValueError"],key:"A",diff:"easy",hints:["Extras ignored."],explain:"`1 2`.",asserts:["Ttemplating-29"]},
  {id:"tp-t2",concept:"template-substitute",type:"MCQ",stem:"Which never raises KeyError for a missing value?",options:["substitute","safe_substitute","both","neither"],key:"B",diff:"easy",hints:["safe."],explain:"safe_substitute."},
  {id:"tp-t3",concept:"pyhtml-structure",type:"MCQ",stem:"In PyHTML, the arguments of `div(...)` become:",options:["attributes","children of the div","siblings","text after the div"],key:"B",diff:"easy",hints:["Nesting."],explain:"Children.",asserts:["Ttemplating-08"]},
  {id:"tp-t4",concept:"jinja-loops",type:"MCQ",stem:"Which is a Jinja2 statement?",options:["`{{ x }}`","`{% if x %}`","`$x`","`<% x %>`"],key:"B",diff:"easy",hints:["Control."],explain:"`{% %}`."},
  {id:"tp-t5",concept:"jinja-scope",type:"MCQ",stem:"After `{% for i in [1,2] %}{% set z = i %}{% endfor %}`, `{{ z }}` renders:",options:["2","1","nothing","error"],key:"C",diff:"medium",hints:["Scope."],explain:"Empty.",asserts:["Ttemplating-13"]},
  {id:"tp-t6",concept:"template-folder",type:"MCQ",stem:"Rule `/u/<int:age>/<name>`. Which URL passes age 30 and name Ana into the template?",options:["`/u/Ana/30`","`/u/30/Ana`","`/u?age=30&name=Ana`","`/u/30`"],key:"B",diff:"easy",hints:["Order of the rule."],explain:"Path order: age, then name.",asserts:["Ttemplating-30"]}
 ],
 remember:{
  facts:["`$name` placeholders; substitute raises KeyError on a missing value; safe_substitute keeps `$name`; extra keys ignored.","PyHTML: call arguments are children.","Jinja2: `{{ }}` prints, `{% %}` controls, macros reuse.","`{% set %}` in a for loop does not survive the loop.","Inheritance: `{% extends %}` + named `{% block %}`.","Flask searches only the template folder; keyword args become variables."],
  traps:[{text:"Expecting substitute to fill `{{c2}}`.",cause:"mixing Template and Jinja2 syntax"},{text:"Thinking extra keys raise KeyError.",cause:"misremembering the rule"},{text:"Nesting PyHTML siblings.",cause:"reading order instead of brackets"},{text:"Expecting the last loop value after `{% set %}` in a loop.",cause:"applying Python scope rules"},{text:"An unnamed `{% block %}`.",cause:"forgetting blocks need names"},{text:"Expecting Flask to search every folder.",cause:"forgetting template_folder replaces the default"}],
  formulas:[],
  cues:[["\"will throw a KeyError\"","find the call that is substitute with a missing name"],["\"PyHTML ... corresponding HTML\"","follow the brackets"],["`{% set %}` inside `{% for %}`","empty after the loop"],["\"correct implementation of template inheritance\"","extends + named block"],["`template_folder=`","only that folder"]],
  selector:[["follow call brackets","following line order","nesting = brackets"],["check scope","Python intuition","Jinja2 loop scope"]],
  examMoves:[["KeyError question","missing name + substitute","30 s","extras ignored"],["Template output","fill Template, then Jinja2","60 s","`{{ }}` untouched by Template"],["Folder question","list which folder each file is in","60 s","default templates/ replaced"]],
  hooks:["safe_substitute leaves the gap; substitute shouts.","What happens in the loop stays in the loop."]
 },
 methodCards:[{qType:"Template KeyError",recipe:"For each call: substitute and a placeholder without a value → KeyError; otherwise fine."},{qType:"PyHTML output",recipe:"Arguments are children; compare structure, not spacing."},{qType:"Jinja2 output",recipe:"Expand loops item by item; `{% set %}` in a loop is gone afterwards; undefined prints empty."},{qType:"Template folder",recipe:"Configured folder (default templates/) and its subfolders only."}],
 flash:[
  {front:"substitute with a missing value",back:"KeyError.",kind:"trap"},
  {front:"safe_substitute with a missing value",back:"Leaves `$name`.",kind:"idea"},
  {front:"Extra keys in substitute",back:"Ignored.",kind:"trap"},
  {front:"PyHTML structure rule",back:"Arguments of a call are its children.",kind:"idea"},
  {front:"`{% set %}` inside `{% for %}`, used after",back:"Empty (undefined).",kind:"trap"},
  {front:"Child template lines",back:"`{% extends \"base.html\" %}` + `{% block name %}`.",kind:"idea"},
  {front:"Default template folder",back:"`templates/`; `template_folder=` replaces it.",kind:"idea"},
  {front:"Wording: \"TemplateNotFound\"",back:"The file is outside the template folder.",kind:"cue"},
  {front:"Undefined variable in Jinja2",back:"Renders as an empty string.",kind:"idea"}
 ],
 checklist:["I can say which Template call raises KeyError.","I can turn PyHTML calls into HTML structure.","I can render a Jinja2 loop and macro by hand.","I can explain why `{% set %}` in a loop vanishes.","I can write a correct child template.","I can say which templates Flask can find."],
 cheat:{methods:["substitute = strict; safe_substitute = lenient.","PyHTML: brackets = nesting.","Loops expand per item; set in loop vanishes.","extends + named block.","Only the template folder."],traps:["Template does not fill `{{ }}`.","Extras never raise.","Unnamed block is invalid."]}
});

/* Lesson additions: a picture first, then a method, a tricky example and a quick check. */
(function(add){var secs=APP.topics["templating"].sections;Object.keys(add).forEach(function(id){
 var core=secs.filter(function(s){return s.id===id})[0].core,first=add[id][0],rest=add[id][1];
 var at=core.findIndex(function(b){return /^(player|yourMove|handTrace)$/.test(b.t)});if(at<0)at=core.length;
 core.splice.apply(core,[at,0].concat(rest));if(first)core.unshift(first)})})({
 "start": [
  null,
  [
   {
    "t": "flow",
    "caption": "From template to page",
    "W": 360,
    "H": 254,
    "alt": "From template to page: template with blanks + data, then blanks filled, loops run, then finished HTML, then browser shows it",
    "nodes": [
     {
      "id": "n0",
      "text": "template with blanks + data",
      "x": 180,
      "y": 28,
      "w": 320,
      "h": 42,
      "kind": "start"
     },
     {
      "id": "n1",
      "text": "blanks filled, loops run",
      "x": 180,
      "y": 94,
      "w": 320,
      "h": 42,
      "kind": "step"
     },
     {
      "id": "n2",
      "text": "finished HTML",
      "x": 180,
      "y": 160,
      "w": 320,
      "h": 42,
      "kind": "step"
     },
     {
      "id": "n3",
      "text": "browser shows it",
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
      "Find the blanks in the template."
     ],
     [
      "2",
      "Look up each name in the data passed in."
     ],
     [
      "3",
      "Run loops and conditions."
     ],
     [
      "4",
      "Write out everything else exactly as it is."
     ]
    ]
   },
   {
    "t": "ex",
    "level": "tricky",
    "title": "Tags typed by a user",
    "problem": "A Flask template shows `{{ name }}` and `name` is the string `<b>Ravi</b>`. What does the page show?",
    "asked": "The visible text.",
    "idea": "Flask templates escape values.",
    "steps": [
     "The characters `<` and `>` are changed into safe codes.",
     "The browser shows them as characters.",
     "No bold element is created."
    ],
    "answer": "The literal text `<b>Ravi</b>`.",
    "mistake": "Expecting a bold name."
   },
   {
    "t": "co",
    "kind": "tip",
    "title": "Check your answer in ten seconds",
    "text": "In a Flask page, a value becomes real HTML only if it is marked safe."
   }
  ]
 ],
 "stringtemplate": [
  {
   "t": "co",
   "kind": "analogy",
   "title": "Fill in the blanks",
   "text": "The template is a sentence with labelled gaps. `substitute` refuses to hand it over with any gap empty; `safe_substitute` hands it over with the label still showing."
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
      "Mark every `$name`, `${name}` and `$$`."
     ],
     [
      "2",
      "Turn each `$$` into a single dollar sign."
     ],
     [
      "3",
      "Fill the names that are supplied."
     ],
     [
      "4",
      "For a missing name, decide between an error and leaving it."
     ]
    ]
   },
   {
    "t": "ex",
    "level": "tricky",
    "title": "Three kinds of dollar",
    "problem": "What does `Template(\"$a $b $$a ${a}b\").safe_substitute(a=1)` return?",
    "asked": "The string.",
    "idea": "Treat each marker separately.",
    "steps": [
     "`$a` becomes 1.",
     "`$b` has no value, so it stays.",
     "`$$a` becomes a dollar sign followed by the letter a.",
     "`${a}b` becomes 1 followed by b."
    ],
    "answer": "`1 $b $a 1b`",
    "mistake": "Replacing the `a` after `$$`."
   },
   {
    "t": "co",
    "kind": "tip",
    "title": "Check your answer in ten seconds",
    "text": "`substitute` with any missing name raises `KeyError`, so check the names first."
   }
  ]
 ],
 "pyhtml": [
  {
   "t": "co",
   "kind": "analogy",
   "title": "Nested brackets, nested tags",
   "text": "Each pair of brackets in the Python code is a pair of tags in the page. What is inside the brackets is inside the element."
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
      "Find the outermost call."
     ],
     [
      "2",
      "Open its tag."
     ],
     [
      "3",
      "Handle the arguments from left to right."
     ],
     [
      "4",
      "Close the tag when its bracket closes."
     ]
    ]
   },
   {
    "t": "ex",
    "level": "tricky",
    "title": "Text between elements",
    "problem": "In what order does `div(p(\"A\"), \"B\", p(\"C\"))` show its content?",
    "asked": "The HTML order.",
    "idea": "Arguments keep their order.",
    "steps": [
     "The first child is a paragraph with A.",
     "The second child is the plain text B.",
     "The third child is a paragraph with C.",
     "All three are inside the `div`."
    ],
    "answer": "Paragraph A, text B, paragraph C.",
    "mistake": "Putting B inside one of the paragraphs."
   },
   {
    "t": "co",
    "kind": "tip",
    "title": "Check your answer in ten seconds",
    "text": "Count brackets: an argument belongs to the nearest call still open."
   }
  ]
 ],
 "inherit": [
  {
   "t": "co",
   "kind": "analogy",
   "title": "A form with windows",
   "text": "The parent page is a printed form with windows cut in it. A child page may only decide what appears in the windows."
  },
  [
   {
    "t": "flow",
    "caption": "How inheritance builds a page",
    "W": 360,
    "H": 254,
    "alt": "How inheritance builds a page: child says: extends the base, then start from the base page, then child blocks replace base blocks, then final HTML",
    "nodes": [
     {
      "id": "n0",
      "text": "child says: extends the base",
      "x": 180,
      "y": 28,
      "w": 320,
      "h": 42,
      "kind": "start"
     },
     {
      "id": "n1",
      "text": "start from the base page",
      "x": 180,
      "y": 94,
      "w": 320,
      "h": 42,
      "kind": "step"
     },
     {
      "id": "n2",
      "text": "child blocks replace base blocks",
      "x": 180,
      "y": 160,
      "w": 320,
      "h": 42,
      "kind": "step"
     },
     {
      "id": "n3",
      "text": "final HTML",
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
      "Start from the parent page."
     ],
     [
      "2",
      "For each block, use the child's version if there is one."
     ],
     [
      "3",
      "Otherwise keep the parent's content."
     ],
     [
      "4",
      "Ignore child text outside every block."
     ]
    ]
   },
   {
    "t": "ex",
    "level": "tricky",
    "title": "Adding without replacing",
    "problem": "The parent has `{% block t %}Site{% endblock %}`. The child has the line `Hello` outside blocks and `{% block t %}{{ super() }} - Home{% endblock %}`. Output of the block, and is Hello shown?",
    "asked": "The text.",
    "idea": "`super()` brings in the parent's content.",
    "steps": [
     "The child replaces block `t`.",
     "`super()` inserts `Site`.",
     "The block becomes `Site - Home`.",
     "`Hello` is outside every block, so it is dropped."
    ],
    "answer": "`Site - Home`; Hello is not shown.",
    "mistake": "Showing Hello at the top of the page."
   },
   {
    "t": "co",
    "kind": "tip",
    "title": "Check your answer in ten seconds",
    "text": "In a child template, only what is inside a block can appear."
   }
  ]
 ],
 "folders": [
  null,
  [
   {
    "t": "flow",
    "caption": "render_template step by step",
    "W": 360,
    "H": 254,
    "alt": "render_template step by step: view calls render_template, then file found in the template folder, then named values filled in, then HTML string returned",
    "nodes": [
     {
      "id": "n0",
      "text": "view calls render_template",
      "x": 180,
      "y": 28,
      "w": 320,
      "h": 42,
      "kind": "start"
     },
     {
      "id": "n1",
      "text": "file found in the template folder",
      "x": 180,
      "y": 94,
      "w": 320,
      "h": 42,
      "kind": "step"
     },
     {
      "id": "n2",
      "text": "named values filled in",
      "x": 180,
      "y": 160,
      "w": 320,
      "h": 42,
      "kind": "step"
     },
     {
      "id": "n3",
      "text": "HTML string returned",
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
      "Find the template folder of the app."
     ],
     [
      "2",
      "Join it with the path given to `render_template`."
     ],
     [
      "3",
      "Check the names of the keyword arguments."
     ],
     [
      "4",
      "Use those names inside the template."
     ]
    ]
   },
   {
    "t": "ex",
    "level": "tricky",
    "title": "A name that was never passed",
    "problem": "A view passes `items=[1, 2]`, but the template loops with `{% for r in rows %}<li>{{ r }}</li>{% endfor %}`. What is shown?",
    "asked": "The output of the loop.",
    "idea": "An unknown name is empty in a default Jinja2 setup.",
    "steps": [
     "`rows` was never passed.",
     "Looping over an undefined name runs zero times.",
     "No error is raised.",
     "No list item is produced."
    ],
    "answer": "Nothing from the loop.",
    "mistake": "Expecting the items 1 and 2, or an error."
   },
   {
    "t": "co",
    "kind": "tip",
    "title": "Check your answer in ten seconds",
    "text": "When a page is mysteriously empty, compare the names in the view with the names in the template."
   }
  ]
 ]
});

/* Rebuilt lessons: every templating lesson, each as one step-by-step explanation.
   A number stands for an existing block of that lesson, so nothing already written is lost. */
(function(L){APP.topics["templating"].sections.forEach(function(s){var plan=L[s.id];if(!plan)return;var old=s.core;
 if(old.length!==plan[1])throw new Error("lesson "+s.id+" changed: "+old.length+" blocks");
 s.core=plan[0].map(function(x){return typeof x==="number"?old[x]:x})})})({
 "start": [
  [
   {
    "t": "p",
    "text": "**The question this lesson answers.** How can one page serve any amount of data without being rewritten?"
   },
   0,
   1,
   2,
   3,
   {
    "t": "p",
    "text": "**Why it works this way.** The fixed parts of a page and the changing parts have different authors: you write the shape once, and the program supplies the data on each request."
   },
   {
    "t": "player",
    "title": "One template, three data sets",
    "frames": [
     {
      "state": {
       "code": "<ul>{% for n in names %}<li>{{ n }}</li>{% endfor %}</ul>",
       "lang": "jinja",
       "vars": {
        "names": "[]"
       },
       "out": "<ul></ul>"
      },
      "caption": "No names: the loop runs zero times."
     },
     {
      "state": {
       "code": "<ul>{% for n in names %}<li>{{ n }}</li>{% endfor %}</ul>",
       "lang": "jinja",
       "vars": {
        "names": "['Asha']"
       },
       "out": "<ul><li>Asha</li></ul>"
      },
      "caption": "One name: one item."
     },
     {
      "state": {
       "code": "<ul>{% for n in names %}<li>{{ n }}</li>{% endfor %}</ul>",
       "lang": "jinja",
       "vars": {
        "names": "['Asha', 'Ravi']"
       },
       "out": "<ul><li>Asha</li><li>Ravi</li></ul>"
      },
      "caption": "Two names: the same line of template produced two items."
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
    "text": "**Same shape, different data.**"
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
      "Find each blank and loop."
     ],
     [
      "2",
      "Take the value from the data."
     ],
     [
      "3",
      "Copy the rest unchanged."
     ]
    ]
   },
   {
    "t": "handTrace",
    "title": "Your turn: how many items?",
    "prompt": "For the loop above.",
    "cols": [
     "case",
     "your answer"
    ],
    "given": [
     [
      "names is empty",
      "?"
     ],
     [
      "three names",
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
     "0",
     "3"
    ]
   }
  ],
  10
 ],
 "stringtemplate": [
  [
   {
    "t": "p",
    "text": "**The question this lesson answers.** What happens to a blank for which you supplied nothing?"
   },
   0,
   1,
   2,
   3,
   4,
   {
    "t": "p",
    "text": "**Why it works this way.** Two behaviours serve two needs: a strict one that refuses to produce an unfinished text, and a lenient one that leaves the blank for later."
   },
   {
    "t": "player",
    "title": "Strict and lenient",
    "frames": [
     {
      "state": {
       "code": "t = Template(\"$greet $name$mark\")\nt.safe_substitute(greet=\"Hi\")\nt.substitute(greet=\"Hi\", name=\"Ravi\", mark=\"!\")\nt.substitute(greet=\"Hi\", mark=\"!\")",
       "lang": "python",
       "hl": [
        1
       ],
       "out": ""
      },
      "caption": "Three blanks."
     },
     {
      "state": {
       "code": "t = Template(\"$greet $name$mark\")\nt.safe_substitute(greet=\"Hi\")\nt.substitute(greet=\"Hi\", name=\"Ravi\", mark=\"!\")\nt.substitute(greet=\"Hi\", mark=\"!\")",
       "lang": "python",
       "hl": [
        2
       ],
       "out": "Hi $name$mark"
      },
      "caption": "`safe_substitute` leaves the missing blank as written."
     },
     {
      "state": {
       "code": "t = Template(\"$greet $name$mark\")\nt.safe_substitute(greet=\"Hi\")\nt.substitute(greet=\"Hi\", name=\"Ravi\", mark=\"!\")\nt.substitute(greet=\"Hi\", mark=\"!\")",
       "lang": "python",
       "hl": [
        3
       ],
       "out": "Hi $name$mark\nHi Ravi!"
      },
      "caption": "All values supplied."
     },
     {
      "state": {
       "code": "t = Template(\"$greet $name$mark\")\nt.safe_substitute(greet=\"Hi\")\nt.substitute(greet=\"Hi\", name=\"Ravi\", mark=\"!\")\nt.substitute(greet=\"Hi\", mark=\"!\")",
       "lang": "python",
       "hl": [
        4
       ],
       "out": "Hi $name$mark\nHi Ravi!\nKeyError: 'name'"
      },
      "caption": "`substitute` with a missing value raises an error."
     }
    ]
   },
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
    "text": "**substitute is strict; safe_substitute is forgiving.**"
   },
   {
    "t": "handTrace",
    "title": "Your turn",
    "prompt": "Answer error or text.",
    "cols": [
     "case",
     "your answer"
    ],
    "given": [
     [
      "substitute with a value missing",
      "?"
     ],
     [
      "safe_substitute with a value missing",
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
     "error",
     "text"
    ]
   }
  ],
  12
 ],
 "pyhtml": [
  [
   {
    "t": "p",
    "text": "**The question this lesson answers.** How does a line of Python turn into nested HTML?"
   },
   0,
   1,
   2,
   {
    "t": "p",
    "text": "**Why it works this way.** Function calls already nest inside one another, exactly as tags do, so the structure of the code can be the structure of the page."
   },
   {
    "t": "player",
    "title": "Growing a tree of tags",
    "frames": [
     {
      "state": {
       "code": "div()",
       "lang": "python",
       "out": "<div></div>"
      },
      "caption": "An empty element."
     },
     {
      "state": {
       "code": "div(p(\"A\"))",
       "lang": "python",
       "out": "<div>\n  <p>\n    A\n  </p>\n</div>"
      },
      "caption": "A call inside a call becomes a child tag."
     },
     {
      "state": {
       "code": "div(p(\"A\"), p(\"B\"))",
       "lang": "python",
       "out": "<div>\n  <p>\n    A\n  </p>\n  <p>\n    B\n  </p>\n</div>"
      },
      "caption": "Two arguments become two children, in order."
     },
     {
      "state": {
       "code": "div(class_=\"box\")(p(\"A\"))",
       "lang": "python",
       "out": "<div class=\"box\">\n  <p>\n    A\n  </p>\n</div>"
      },
      "caption": "Keyword arguments are attributes; `class_` writes `class`."
     }
    ]
   },
   3,
   4,
   5,
   6,
   7,
   8,
   {
    "t": "co",
    "kind": "remember",
    "title": "Memory line",
    "text": "**Brackets become tags; order is kept.**"
   },
   {
    "t": "handTrace",
    "title": "Your turn",
    "prompt": "Count the paragraphs.",
    "cols": [
     "case",
     "your answer"
    ],
    "given": [
     [
      "div(p(\"x\"), p(\"y\"), p(\"z\"))",
      "?"
     ],
     [
      "body(div(\"x\"))",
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
     "3",
     "0"
    ]
   }
  ],
  9
 ],
 "jinja": [
  [
   {
    "t": "p",
    "text": "**The question this lesson answers.** Given a template and data, what is the exact output? Trace it as the engine does: top to bottom."
   },
   0,
   1,
   2,
   3,
   4,
   {
    "t": "p",
    "text": "**Why it works this way.** `{{ }}` writes a value, while `{% %}` gives an instruction and writes nothing by itself."
   },
   5,
   6,
   7,
   8,
   9,
   10,
   11,
   12,
   {
    "t": "co",
    "kind": "remember",
    "title": "Memory line",
    "text": "**Double braces print; percent braces command.**"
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
      "Replace each expression with its value."
     ],
     [
      "2",
      "Run each loop and condition."
     ],
     [
      "3",
      "Apply filters from left to right."
     ],
     [
      "4",
      "Copy the remaining text."
     ]
    ]
   },
   {
    "t": "handTrace",
    "title": "Your turn: prints or commands?",
    "prompt": "Answer prints or commands.",
    "cols": [
     "case",
     "your answer"
    ],
    "given": [
     [
      "{{ name }}",
      "?"
     ],
     [
      "{% if x %}",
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
     "prints",
     "commands"
    ]
   }
  ],
  13
 ],
 "scope": [
  [
   {
    "t": "p",
    "text": "**The question this lesson answers.** A variable is set inside a loop. Why is it gone afterwards?"
   },
   0,
   1,
   {
    "t": "p",
    "text": "**Why it works this way.** Each loop has its own private space. A `set` inside it creates a name that lives only there, so the outer template never sees it."
   },
   {"t":"player","title":"Lost, then kept","frames":[{"state":{"code":"{% for c in [\"a\", \"b\"] %}{% set last = c %}{% endfor %}[{{ last }}]","lang":"jinja","out":"[]"},"caption":"`last` was set inside the loop. Outside it does not exist."},{"state":{"code":"{% set n = namespace(last='') %}{% for c in [\"a\", \"b\"] %}{% set n.last = c %}{% endfor %}[{{ n.last }}]","lang":"jinja","out":"[b]"},"caption":"A `namespace` made outside the loop can be changed inside it, so the last value survives."}]},
   2,
   3,
   4,
   5,
   6,
   7,
   8,
   {
    "t": "co",
    "kind": "remember",
    "title": "Memory line",
    "text": "**What is set inside a loop stays inside.**"
   },
   {
    "t": "handTrace",
    "title": "Your turn: output",
    "prompt": "Write the output.",
    "cols": [
     "case",
     "your answer"
    ],
    "given": [
     [
      "the first template",
      "?"
     ],
     [
      "the namespace template",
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
     "[]",
     "[2]"
    ]
   }
  ],
  9
 ],
 "inherit": [
  [
   {
    "t": "p",
    "text": "**The question this lesson answers.** When a child extends a base, which text comes from where?"
   },
   0,
   1,
   2,
   {
    "t": "p",
    "text": "**Why it works this way.** Pages of one site share a frame. Writing it once and letting each page fill named holes means a change to the frame happens in one place."
   },
   {
    "t": "player",
    "title": "Three children of one base",
    "frames": [
     {
      "state": {
       "code": "base: <h1>{% block t %}Site{% endblock %}</h1>{% block body %}{% endblock %}\n\n{% extends 'base' %}",
       "lang": "jinja",
       "out": "<h1>Site</h1>"
      },
      "caption": "A child that fills nothing shows the base as it is."
     },
     {
      "state": {
       "code": "base: <h1>{% block t %}Site{% endblock %}</h1>{% block body %}{% endblock %}\n\n{% extends 'base' %}\n{% block body %}Hi{% endblock %}",
       "lang": "jinja",
       "out": "<h1>Site</h1>Hi"
      },
      "caption": "Filling `body` adds text; `t` keeps the base's word."
     },
     {
      "state": {
       "code": "base: <h1>{% block t %}Site{% endblock %}</h1>{% block body %}{% endblock %}\n\n{% extends 'base' %}\n{% block t %}{{ super() }}: Home{% endblock %}\n{% block body %}Hi{% endblock %}",
       "lang": "jinja",
       "out": "<h1>Site: Home</h1>Hi"
      },
      "caption": "`super()` keeps the parent's word and adds to it."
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
   11,
   {
    "t": "co",
    "kind": "remember",
    "title": "Memory line",
    "text": "**The base gives the frame; the child fills named blocks.**"
   },
   {
    "t": "handTrace",
    "title": "Your turn",
    "prompt": "Answer base or child.",
    "cols": [
     "case",
     "your answer"
    ],
    "given": [
     [
      "an unfilled block shows text from the",
      "?"
     ],
     [
      "a filled block shows text from the",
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
     "base",
     "child"
    ]
   }
  ],
  12
 ],
 "folders": [
  [
   {
    "t": "p",
    "text": "**The question this lesson answers.** Where does Flask look for a template, and how do your values reach it?"
   },
   0,
   1,
   2,
   3,
   4,
   {
    "t": "p",
    "text": "**Why it works this way.** A fixed folder lets a view name a page without knowing where the program was started from."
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
    "text": "**Templates live in the template folder; values travel by name.**"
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
      "Find the app's template folder."
     ],
     [
      "2",
      "Add the path given in the call."
     ],
     [
      "3",
      "Match each keyword name to a name in the template."
     ]
    ]
   },
   {
    "t": "handTrace",
    "title": "Your turn",
    "prompt": "Answer found or error.",
    "cols": [
     "case",
     "your answer"
    ],
    "given": [
     [
      "templates/a.html asked as a.html",
      "?"
     ],
     [
      "static/a.html asked as a.html",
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
     "found",
     "error"
    ]
   }
  ],
  14
 ]
});

/* One more trap per lesson: a tricky worked example before the memory line. */
(function(E){APP.topics["templating"].sections.forEach(function(s){var x=E[s.id];if(!x)return;var at=s.core.findIndex(function(b){return b.title==="Memory line"});
 s.core.splice(at<0?s.core.length:at,0,x)})})({
 "jinja": {
  "t": "ex",
  "level": "tricky",
  "title": "Zero is not missing",
  "problem": "What does `{{ x|default('none') }}|{{ y|default('none') }}` print when `x` is 0 and `y` is not passed?",
  "asked": "The text.",
  "idea": "`default` replaces only undefined values.",
  "steps": [
   "`x` is defined, so 0 stays.",
   "`y` is undefined, so the default is used."
  ],
  "answer": "`0|none`",
  "mistake": "Replacing the zero as well."
 },
 "scope": {
  "t": "ex",
  "level": "tricky",
  "title": "A running total",
  "problem": "`{% set total = 0 %}{% for i in [1,2] %}{% set total = total + i %}{% endfor %}{{ total }}` prints what?",
  "asked": "A number.",
  "idea": "A `set` inside a loop does not change the outer name.",
  "steps": [
   "Inside the loop a local `total` is made.",
   "The outer `total` is never changed."
  ],
  "answer": "$0$",
  "mistake": "Answering 3 as Python would."
 }
});

/* One method table per lesson. */
(function(ids){APP.topics["templating"].sections.forEach(function(s){if(ids.indexOf(s.id)<0)return;
 if(!s.core.some(function(b){return b.title==="How to answer"}))return;
 s.core=s.core.filter(function(b){return b.title!=="Method for any exam question"})})})(["start", "folders"]);

/* Skip-ahead questions: one per lesson that had none. */
(function(Q){APP.topics["templating"].sections.forEach(function(s){if(Q[s.id]&&!s.diagnostic)s.diagnostic=Q[s.id]})})({
 "pyhtml": {
  "id": "templating-skip-pyhtml",
  "concept": "pyhtml-structure",
  "stem": "In PyHTML, `div(p(\"a\"))` produces",
  "tag": "[ADDED]",
  "diff": "medium",
  "explain": "The inner call becomes the child.",
  "hints": [
   "Follow the brackets."
  ],
  "options": [
   "a div inside a paragraph",
   "two separate elements",
   "a paragraph inside a div"
  ],
  "key": "C",
  "type": "MCQ"
 },
 "jinja": {
  "id": "templating-skip-jinja",
  "concept": "jinja-loops",
  "stem": "Which Jinja2 form writes a value into the page?",
  "tag": "[ADDED]",
  "diff": "medium",
  "explain": "Double braces print the value.",
  "hints": [
   "One prints, one commands, one comments."
  ],
  "options": [
   "`{{ x }}`",
   "`{% x %}`",
   "`{# x #}`"
  ],
  "key": "A",
  "type": "MCQ"
 },
 "scope": {
  "id": "templating-skip-scope",
  "concept": "jinja-scope",
  "stem": "A variable first `set` inside a for loop, read after the loop, is",
  "tag": "[ADDED]",
  "diff": "medium",
  "explain": "A `set` inside a loop stays inside it.",
  "hints": [
   "Loops have their own scope."
  ],
  "options": [
   "the last value",
   "not available",
   "the first value"
  ],
  "key": "B",
  "type": "MCQ"
 },
 "inherit": {
  "id": "templating-skip-inherit",
  "concept": "jinja-inherit",
  "stem": "Which tag must a child template use to inherit from a base?",
  "tag": "[ADDED]",
  "diff": "medium",
  "explain": "`extends` names the parent template.",
  "hints": [
   "One tag names the parent."
  ],
  "options": [
   "`{% include \"base.html\" %}`",
   "`{% block \"base.html\" %}`",
   "`{% extends \"base.html\" %}`"
  ],
  "key": "C",
  "type": "MCQ"
 },
 "folders": {
  "id": "templating-skip-folders",
  "concept": "template-folder",
  "stem": "By default, `render_template` searches in",
  "tag": "[ADDED]",
  "diff": "medium",
  "explain": "Templates live in `templates/`.",
  "hints": [
   "There is one default folder."
  ],
  "options": [
   "the `templates` folder",
   "the `static` folder",
   "any folder of the project"
  ],
  "key": "A",
  "type": "MCQ"
 }
});

/* Tips and tricks boxes. */
(function(T){APP.topics["templating"].sections.forEach(function(s){if(!T[s.id])return;
  var at=s.core.findIndex(function(b){return b.title==="Memory line"||(b.t==="co"&&b.kind==="remember")});if(at<0)at=s.core.length;
  s.core.splice(at,0,T[s.id])})})({
 "jinja": {
  "t": "co",
  "kind": "tip",
  "title": "Tips and tricks",
  "text": "- Mark each tag as printing `{{ }}` or controlling `{% %}` before working out the output.\n- An undefined variable prints as nothing by default.\n- Count the loop passes first; that fixes how many items appear."
 },
 "scope": {
  "t": "co",
  "kind": "tip",
  "title": "Tips and tricks",
  "text": "- Ask where a variable was `set`. Inside a loop, it disappears after the loop.\n- To total values across passes, create `ns = namespace(total=0)` and update `ns.total`.\n- A macro produces output only when it is called."
 }
});

/* Everyday pictures for the idea. */
(function(A){APP.topics["templating"].sections.forEach(function(s){if(A[s.id])s.core.splice(1,0,A[s.id])})})({
 "jinja": {
  "t": "co",
  "kind": "analogy",
  "title": "Picture it",
  "text": "A mail-merge letter: fixed text stays, blanks are filled, and a block repeats for every item in the list."
 },
 "scope": {
  "t": "co",
  "kind": "analogy",
  "title": "Picture it",
  "text": "Notes written on a rough sheet inside a loop are thrown away when the loop ends."
 },
 "folders": {
  "t": "co",
  "kind": "analogy",
  "title": "Picture it",
  "text": "A kitchen where recipes are always kept in one drawer: the cook looks there without being told."
 }
});

/* Teaching order: definitions before the examples that use them, easier examples first, and links to foundations. */
(function(t){
var sec=function(id){return t.sections.find(function(s){return s.id===id})};
var P={"stringtemplate":[17,[0,1,2,3,4,5,6,7,13,14,11,12,8,9,10,15,16]]};
Object.keys(P).forEach(function(id){var s=sec(id),old=s.core;if(old.length!==P[id][0])throw new Error("lesson "+id+" changed: "+old.length+" blocks");s.core=P[id][1].map(function(i){return old[i]})});
sec("start").needs=["rf-mvc-ui"];
})(APP.topics["templating"]);
