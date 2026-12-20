/* frontend: HTML, CSS, HTML5 validation, JavaScript output, JSON, DOM and AJAX. Teaching prose is [ADDED].
 * Browser behaviour is rendered in headless Chrome by tests/assertions_frontend.py. */
APP.registerTopic("frontend",{
 name:"Frontend Web Technologies (HTML, CSS, JavaScript & DOM)",
 intro:"This topic is the browser's side of the web: the **HTML** a server sends, the **CSS** that styles it, the **form validation** the browser does before anything is submitted, and the **JavaScript** that changes a page after it loads, including fetching new data with AJAX.\n\nFlask questions assume you can read this side. When a route returns HTML, you need to know what the browser shows; when a form posts, you need to know what it sends and which checks ran first.",
 tagline:"The page Flask sends: its structure (HTML), its look (CSS), its checks (HTML5) and its behaviour (JavaScript).",
 story:"Whatever a Flask view returns ends up in a browser. The browser reads the **HTML** to build the page, applies **CSS** rules to decide how it looks, enforces **HTML5** form rules before anything is sent, and runs **JavaScript** that can change the page through the **DOM**.\n\nThe PYQs ask you to be the browser: which colour wins, which border appears, when a box turns green, what the console prints, whether some text is valid JSON. Each lesson gives you the rule the browser follows, and every claim was checked by rendering it in Chrome.",
 mindmap:{center:"The browser side",branches:[
  {t:"HTML",kids:["structure and content","ul / ol / dl","<script src>"]},
  {t:"CSS",kids:["inline > #id > .class > tag","attribute selectors","~= matches a whole word"]},
  {t:"Forms",kids:["required, minlength, maxlength","type=email","valid / invalid styles"]},
  {t:"JavaScript",kids:["alert, console.log","document.write, innerHTML","JSON.parse"]},
  {t:"DOM & AJAX",kids:["live collections","innerHTML +=","update without reload"]}]},
 connect:[["HTML","CSS","CSS selects HTML elements and styles them"],["HTML5 attributes","Flask view","frontend checks run before the request; the view must check again"],["JSON","Flask jsonify","the format a Flask API sends and JavaScript parses"],["DOM","AJAX","AJAX fetches data, then JavaScript updates the DOM"]],
 roadmap:[["Start here: HTML, CSS and JavaScript","start"],["HTML structure and lists","html"],["Which CSS rule wins","cascade"],["Attribute selectors","attr"],[":valid and :invalid","validity"],["HTML5 validation and JS checks","html5"],["JavaScript output","jsout"],["JSON","json"],["The DOM and AJAX","dom"]],
 prereqs:["rf-forms","rf-http"],
 concepts:{
  "html-structure":{name:"HTML structure and the three languages",sub:"html-css",ease:1,repair:"HTML gives the page its content and structure, CSS gives it its look, and JavaScript adds behaviour. Use `<ul>` when order does not matter and `<ol>` when it does. An external script is linked with `<script src=\"file.js\"></script>`."},
  "css-cascade":{name:"Which CSS rule wins",sub:"html-css",ease:2,repair:"When several rules set the same property on an element, the more specific one wins: an inline `style` attribute beats an `#id` rule, which beats a `.class` rule, which beats a plain tag rule. Only when two rules are equally specific does the later one in the stylesheet win."},
  "attr-selectors":{name:"Attribute selectors",sub:"html-css",ease:3,repair:"`[attr=v]` needs the whole value to equal `v`. `[attr~=v]` needs `v` as one whole word in a space-separated list, so `[id~=out]` matches `id=\"out\"` but not `id=\"out-text\"`, and `[class~=out]` does not match `class=\"outcontent\"`."},
  "form-validation":{name:"HTML5 validation and :valid / :invalid",sub:"html5-validation",ease:2,repair:"The browser checks `required`, `minlength`, `maxlength` and `type` before submitting and shows its own message, such as \"Please fill out this field.\" The `:valid` and `:invalid` styles follow the field's state live as the user types; `minlength` only counts text the user has typed, and `maxlength` stops typing at the limit."},
  "js-output":{name:"JavaScript output methods",sub:"js-json-dom",ease:1,repair:"`alert(...)` opens a dialog box, `console.log` and `console.error` write to the developer console (not the page), and `document.write` writes into the document (after the page has loaded it replaces the whole page). To change part of a page, set an element's `innerHTML` or `textContent`."},
  "json-syntax":{name:"JSON syntax and parsing",sub:"js-json-dom",ease:2,repair:"JSON objects use `{ }` with keys in double quotes; arrays use `[ ]` and hold values only (no `key: value` pairs). Values can be strings in double quotes, numbers, `true`, `false`, `null`, objects or arrays, and arrays may mix types. `JSON.parse` turns JSON text into a JavaScript object whose properties you read by name."},
  "dom-live":{name:"The DOM and live collections",sub:"js-json-dom",ease:3,repair:"The DOM is the browser's tree of objects for the page, and scripts change the page by changing it. `getElementsByTagName` returns a live collection: it always reflects the current page, so elements added later are counted. `innerHTML +=` rewrites the container's content, adding the new elements."},
  "ajax":{name:"Asynchronous updates (AJAX)",sub:"ajax",ease:1,repair:"AJAX means JavaScript asks the server for data in the background and updates only part of the page, without reloading it. The user keeps working while the request runs, and only a small amount of data travels, so the page feels faster."}
 },
 sections:[
 {id:"start",mistakes:[["HTML decides the colours and layout.","HTML says what the content is; CSS decides how it looks.","Which file sets a heading's colour? (The CSS.)"],["JavaScript runs on the server.","In this topic JavaScript runs in the browser, after the page arrives.","Where does document.getElementById run? (In the browser.)"],["A closing tag is optional everywhere.","Most elements need their closing tag; leaving it out changes how the tree is built.","<p>a<p>b: how many paragraphs? (Two; the first is closed automatically.)"]],terms:[["HTML","the content and structure of a page, written as tags"],["CSS","rules that style elements: colour, size, layout"],["JavaScript","code the browser runs to make the page react"],["tag / element","<p> is a tag; <p>text</p> is a paragraph element"],["selector","the part of a CSS rule that chooses elements"],["event","something that happens on the page, such as a click or a submit"]],title:"Start here: HTML, CSS and JavaScript, from zero",studying:"the three languages of a web page and how they meet",why:"every frontend question is one of the three; knowing which layer you are in is the first step",plain:"HTML says what is on the page, CSS says how it looks, JavaScript says what it does.",concepts:["html-structure","js-output"],
  diagnostic:{id:"fe-diag-s",concept:"html-structure",type:"MCQ",stem:"Which language makes a heading red?",options:["CSS","HTML","JavaScript","JSON"],key:"A",diff:"easy",hints:["How it looks."],explain:"CSS."},
  core:[
   {t:"p",text:"A browser receives three kinds of file. **HTML** describes the content as a tree of elements. **CSS** is a list of rules, each choosing some elements with a selector and setting how they look. **JavaScript** runs in the browser and can read and change the elements, react to clicks, and fetch new data."},
   {t:"code",lang:"html",src:"<!DOCTYPE html>\n<html>\n<head>\n  <title>Demo</title>\n  <style> h1 { color: red; } </style>\n</head>\n<body>\n  <h1 id=\"t\">Hello</h1>\n  <button id=\"b\">Change</button>\n  <script>\n    document.getElementById(\"b\").addEventListener(\"click\", function () {\n      document.getElementById(\"t\").textContent = \"Clicked\";\n    });\n  </script>\n</body>\n</html>",lines:[[5,"CSS: every h1 is red."],[8,"HTML: a heading with id t."],[11,"JavaScript: when the button is clicked,"],[12,"change the heading's text."]]},
   {t:"table",title:"Which layer is the question about?",head:["Question mentions","Layer"],rows:[["tags, attributes, nesting, forms","HTML"],["selectors, colours, which rule wins, sizes","CSS"],["alert, console.log, innerHTML, events, fetch","JavaScript"],["{ } with quoted keys sent between programs","JSON (data, not a page language)"]]},
   {t:"co",kind:"analogy",text:"A web page is a house: HTML is the walls and rooms, CSS is the paint and furniture, JavaScript is the electricity that makes things move. The analogy stops at order: the browser reads all three as the page loads, and a script that runs too early may find a room not built yet."},
   {t:"ex",level:"foundation",title:"Name the layer",problem:"(1) `<input required>` (2) `p { margin: 0 }` (3) `alert(\"hi\")`.",asked:"Which language is each?",idea:"Tags are HTML, rules are CSS, function calls are JavaScript.",steps:["(1) a tag with an attribute: HTML.","(2) a selector and a declaration: CSS.","(3) a function call: JavaScript."],answer:"HTML, CSS, JavaScript",mistake:"Calling (1) JavaScript because it validates: required is an HTML attribute the browser checks."},
   {t:"ex",level:"exam",title:"What does the button do?",problem:"The page above loads; the user clicks Change once.",asked:"What text and colour does the heading have?",idea:"CSS keeps applying; JavaScript changes only the text.",steps:["Before the click: Hello, red.","The click handler sets textContent to Clicked.","The CSS rule still applies: red."],answer:"Clicked, in red [assert:Tfrontend-42]",mistake:"Expecting the colour to reset: changing text does not change which CSS rules match."}
  ],
  deep:[{t:"p",text:"**The order the browser works in.** It reads HTML top to bottom, building the tree; it applies CSS as rules arrive; it runs each script when it reaches it. That is why a script at the end of body can find every element, and a script in head (without defer) cannot yet."}],
  remember:["HTML = content and structure.","CSS = how it looks; selectors choose elements.","JavaScript = behaviour, in the browser.","JSON = data between programs, not a page language."],
  teachBack:{prompt:"Why does the heading stay red after the click changes its text?",model:"The click only changes the text; the CSS rule for h1 still matches the element, so it is still red."},
  quiz:[
   {id:"fe-z-q1",concept:"html-structure",type:"MCQ",stem:"`<input required>` is:",options:["HTML","CSS","JavaScript","JSON"],key:"A",diff:"easy",hints:["A tag."],explain:"HTML."},
   {id:"fe-z-q2",concept:"js-output",type:"MCQ",stem:"Where does a click handler run?",options:["in the browser","on the server","in the database","in CSS"],key:"A",diff:"easy",hints:["JavaScript in a page."],explain:"In the browser."},
   {id:"fe-z-q3",concept:"html-structure",type:"TF",stem:"CSS can change which element the HTML puts first.",key:"B",diff:"medium",hints:["Order of the tree."],explain:"False: CSS styles elements; the tree's order comes from the HTML."}
  ]},
 {id:"html",mistakes:[["<script> must always go in <head>.", "It can go in head or body; at the end of body the page shows before the script runs.", "Where does a script that changes page elements safely run without defer? (End of body.)"]],terms:[["tag", "a marker like <p> that starts or ends an element"], ["element", "a tag, its content and its closing tag"], ["attribute", "extra information inside a tag, like href=\"...\""], ["`<script>`", "the tag that loads or contains JavaScript"]],title:"HTML structure, lists and linking scripts",studying:"what HTML is for, list tags, and how a page loads an external script",why:"three PYQs test the roles of HTML, CSS and JS, list tags and the script tag",plain:"HTML says what is on the page; CSS says how it looks; JS says what it does.",concepts:["html-structure"],
  diagnostic:{id:"fe-diag-html",concept:"html-structure",type:"MCQ",stem:"Which language defines a page's content and structure?",options:["CSS","HTML","JavaScript","JSON"],key:"B",diff:"easy",hints:["Headings, paragraphs, lists."],explain:"HTML defines content and structure; CSS styles it; JavaScript adds behaviour."},
  core:[
   {t:"table",title:"Three languages of the frontend",head:["Language","Job","Example"],rows:[["HTML","content and structure","`<h1>`, `<p>`, `<ul>`, `<form>`"],["CSS","presentation (styling)","`p { color: blue; }`"],["JavaScript","behaviour, optional extras","`alert(\"hi\")`, changing the page"]]},
   {t:"co",kind:"notice",text:"JavaScript is optional: a page made only of HTML and CSS works. So \"JavaScript is always the core part of a frontend\" is false, while \"JavaScript provides additional functionality\" is true."},
   {t:"code",lang:"html",title:"Lists and an external script",src:String.raw`<h3>Ingredients</h3>
<ul>
  <li>rice</li>
  <li>salt</li>
</ul>
<h3>Steps</h3>
<ol>
  <li>Wash the rice</li>
  <li>Boil it</li>
</ol>
<script src="jsfile.js"></script>`,lines:[[2,"`<ul>`: unordered list, bullets; order does not matter."],[7,"`<ol>`: ordered list, numbers; order matters."],[11,"An external script is linked with `src` (not `href`). The tag must be closed."]]},
   {t:"compare",title:"List tags",cols:["Tag","Shows","Use when"],rows:[["`<ul>`","bullets","the order does not matter (ingredients)"],["`<ol>`","numbers 1, 2, 3","the order matters (cooking steps)"],["`<dl>`","terms with descriptions","a glossary of `<dt>` / `<dd>` pairs"]]},
   {"t":"ex","level":"foundation","title":"Choosing list tags","problem":"A help page shows installation steps that must be done in sequence, and a set of related links in no particular order.","asked":"One tag for each list.","idea":"Order matters → ordered list.","steps":["Steps: `<ol>`.","Links: `<ul>`."],"answer":"`<ol>` for the steps, `<ul>` for the links","mistake":"Using `<dl>`, which is for term and description pairs."},
   {t:"ex",level:"exam",title:"Linking a script",problem:"Which line loads `jsfile.js`: `<script src=\"jsfile.js\"></script>`, `<script href=\"jsfile.js\"></script>`, `<import src=\"jsfile.js\">`?",asked:"The correct line.",idea:"Scripts use `src`; `href` belongs to `<a>` and `<link>`; there is no `<import>` tag.",steps:["`<script src=...>` is the standard way.","`href` on `<script>` is ignored by the browser.","`<import>` is not an HTML element."],answer:"`<script src=\"jsfile.js\"></script>`",mistake:"Using `href` because CSS files use `<link href>`.",asserts:["Tfrontend-10"]},
   {t:"p",text:"**A page is a tree.** The browser reads HTML into a tree: `<html>` holds `<head>` (title, styles, scripts that load first) and `<body>` (what you see). Every element sits inside exactly one parent. CSS selectors and JavaScript both find elements by walking this tree, which is why correct nesting matters."},
   {t:"table",title:"Where things go",head:["Put in","Examples","Why"],rows:[["`<head>`","`<title>`, `<link rel=\"stylesheet\">`, `<meta>`","information about the page, loaded before it shows"],["`<body>`","headings, paragraphs, forms, images","what the user sees"],["end of `<body>`","`<script src=\"app.js\">` (without defer)","the elements exist before the script looks for them"]]}
  ],
  deep:[{t:"p",text:"**Why `href` fails.** The browser only fetches a script from the `src` attribute. A `<script href=...>` is treated as an empty inline script, so nothing loads. [assert:Tfrontend-10]"}],
  remember:["HTML = content, CSS = styling, JS = extra behaviour.","`<ul>` unordered, `<ol>` ordered, `<dl>` term/description.","External JS: `<script src=\"file.js\"></script>`.","A page works without JavaScript."],
  teachBack:{prompt:"Why is \"JavaScript is always the core part of a frontend\" false?",model:"A page built only from HTML and CSS works; JavaScript adds optional behaviour."},
  quiz:[
   {id:"fe-h-q1",concept:"html-structure",type:"MCQ",stem:"Steps of an experiment must be followed in order. Which tag?",options:["`<ul>`","`<ol>`","`<dl>`","`<p>`"],key:"B",diff:"easy",hints:["Numbers."],explain:"An ordered list."},
   {id:"fe-h-q2",concept:"html-structure",type:"MSQ",stem:"Which statements are correct?",options:["CSS defines the styling","HTML defines the styling","JavaScript adds behaviour","A page cannot work without JavaScript"],key:["A","C"],diff:"easy",hints:["Roles of the three."],explain:"CSS styles, JS adds behaviour; HTML is content; pages can work without JS."},
   {"type":"MCQ","stem":"The file `app.js` sits in the folder `js` beside the page. Which line loads it?","options":["`<script href=\"js/app.js\"></script>`","`<script src=\"js/app.js\"></script>`","`<link src=\"js/app.js\">`","`<script file=\"js/app.js\"></script>`"],"key":"B","hints":["Which attribute does `<img>` use to name its file?"],"explain":"A script file is named with `src`.","optionNotes":{"A":"`href` belongs to links such as `<a>` and `<link>`.","C":"`<link>` attaches stylesheets and similar resources, and has no `src`.","D":"There is no `file` attribute."},"asserts":["Tfrontend-10"],"concept":"html-structure","diff":"easy","id":"fe-h-q3"}
  ]},
 {id:"cascade",mistakes:[["The last rule in the file always wins.", "Specificity is compared first; order only breaks ties.", "#a p vs p written later: which wins? (#a p.)"], ["A class selector beats an id.", "Ids are more specific than classes.", ".x vs #y on the same element: which wins? (#y.)"]],terms:[["selector", "the part of a CSS rule that picks elements"], ["specificity", "a score that decides which matching rule wins"], ["inline style", "a style=\"...\" attribute on the element itself"], ["cascade", "the order rules are applied: later and more specific rules win"]],title:"Which CSS rule wins",studying:"what happens when several CSS rules set the same property",why:"colour-wins questions appear every few papers",plain:"The most specific rule wins; inline style beats them all.",concepts:["css-cascade"],
  core:[
   {t:"p",text:"A **CSS rule** is a selector plus declarations: `p { color: blue; }`. When several rules set the same property on one element, the browser picks one by **specificity**: how precisely the selector targets the element."},
   {t:"table",title:"Specificity, strongest first",head:["Where the style is","Example","Strength"],rows:[["inline `style` attribute","`<p style=\"color:black\">`","strongest"],["id selector","`#para { color: red; }`","high"],["class selector","`.text { color: green; }`","medium"],["tag selector","`p { color: blue; }`","low"]]},
   {t:"code",lang:"html",src:String.raw`<style>
  p { color: blue; }
  .text { color: green; }
  #para { color: red; }
</style>
<p id="para" class="text" style="color: black;">IITM BS Degree Program</p>`,lines:[[2,"Matches the `<p>` (tag)."],[3,"Matches through `class=\"text\"`."],[4,"Matches through `id=\"para\"`."],[6,"The inline style is the most specific: the text is black. [assert:Tfrontend-02]"]]},
   {t:"handTrace",title:"Remove one rule at a time",prompt:"Using the snippet above, write the colour after each change (each row starts from the original).",cols:["change","colour"],given:[["no change","?"],["remove the inline style","?"],["remove inline style and #para rule","?"],["remove inline, #para and .text","?"]],blanks:[[0,1],[1,1],[2,1],[3,1]],key:["black","red","green","blue"]},
   {t:"ex",level:"foundation",title:"Class versus tag",problem:"`p { color: blue }` and `.note { color: green }`; the element is `<p class=\"note\">Hi</p>`. Colour?",asked:"The text colour.",idea:"A class is more specific than a tag.",steps:["Both rules match the element.","The class selector is more specific than the tag selector.","Green wins."],answer:"green",mistake:"Choosing blue because `p` comes first or last.",asserts:["Tfrontend-11"]},
   {t:"ex",level:"exam",title:"Equal specificity: the later rule",problem:"`.a { color: red }` then `.b { color: purple }`, element `<p class=\"a b\">`. Colour?",asked:"The text colour.",idea:"Two class selectors tie; the one written later wins.",steps:["Both selectors have the same specificity (one class).","The later rule in the stylesheet, `.b`, wins."],answer:"purple",mistake:"Thinking the order of classes in `class=\"a b\"` matters.",asserts:["Tfrontend-12"]},
   {t:"p",text:"**The full ladder of who wins.** Compare in this order and stop at the first difference: `!important` rules, then the inline `style` attribute, then id selectors, then class (and attribute, pseudo-class) selectors, then tag selectors. Only when everything is equal does the rule written later win."},
   {t:"table",title:"One paragraph, rules piled up",head:["Rules present","Colour shown","Why"],rows:[["`p`, `.c`, `#i`","the #i colour","id beats class beats tag"],["the same plus `style=\"...\"` on the element","the inline colour","inline beats any selector"],["the same plus `p{...!important}`","the !important colour","!important beats inline [assert:Tfrontend-32]"]]},
   {t:"ex",level:"exam",title:"Inline or id?",problem:"`#i{color:red}` in a stylesheet; `<p id=\"i\" style=\"color:blue\">`.",asked:"The colour.",idea:"Inline style outranks every selector.",steps:["Both rules apply to the paragraph.","Inline style wins over the id rule."],answer:"blue [assert:Tfrontend-32]",mistake:"Choosing red because ids are the strongest selector: inline style is above all selectors."},
   {t:"p",text:"**The box model: how wide is a box?** Every element is a box: content, then padding, then border, then margin. By default (`box-sizing: content-box`) the width you set is the content only, so padding and border are added on top. With `box-sizing: border-box` the width you set includes padding and border."},
   {t:"table",title:"width: 100px; padding: 10px; border: 2px",head:["box-sizing","Visible width"],rows:[["content-box (default)","100 + 2×10 + 2×2 = 124 px"],["border-box","100 px [assert:Tfrontend-39]"]]},
   {t:"ex",level:"exam",title:"Will it fit?",problem:"A 300 px column holds three boxes, each `width: 100px; padding: 10px; border: 2px` with default box-sizing.",asked:"Do they fit side by side?",idea:"Each box is wider than its width value.",steps:["Each box is 124 px wide.","3 × 124 = 372 px > 300 px.","They wrap; with border-box each is 100 px and they fit."],answer:"No (372 px); yes with border-box [assert:Tfrontend-39]",mistake:"Adding only the widths (300 px)."}
  ],
  deep:[{t:"p",text:"**`!important`** (extra, not asked) overrides normal specificity. Without it, the order is always inline > id > class > tag, then later wins on a tie."}],
  remember:["inline > #id > .class > tag.","On a tie, the later rule wins.","The order of names inside `class=\"...\"` does not matter."],
  teachBack:{prompt:"Why is the text black in the snippet?",model:"The inline style attribute is more specific than the id, class and tag rules."},
  quiz:[
   {id:"fe-c-q1",concept:"css-cascade",type:"MCQ",stem:"`#x { color: red }`, `.y { color: green }`, `<p id=\"x\" class=\"y\">`. Colour?",options:["red","green","black","blue"],key:"A",diff:"easy",hints:["id vs class."],explain:"The id selector is more specific.",asserts:["Tfrontend-13"]},
   {id:"fe-c-q2",concept:"css-cascade",type:"MCQ",stem:"Which is the most specific?",options:["`p`","`.note`","`#main`","`style=\"...\"` on the element"],key:"D",diff:"easy",hints:["On the element itself."],explain:"Inline style beats selectors."},
   {id:"fe-c-q3",concept:"css-cascade",type:"TF",stem:"If two rules have equal specificity, the one written first wins.",key:"B",diff:"medium",hints:["Later or earlier?"],explain:"False: the later one wins.",asserts:["Tfrontend-12"]}
  ]},
 {id:"attr",mistakes:[["[class~=\"btn\"] matches class=\"btn-primary\".", "~= needs the whole word in a space-separated list.", "Does class=\"btn primary\" match? (Yes.)"]],terms:[["attribute selector", "a CSS selector in square brackets, like [class~=\"x\"]"], ["`~=`", "matches one whole word in a space-separated list"], ["`^=` / `$=` / `*=`", "starts with / ends with / contains"]],title:"Attribute selectors",studying:"selectors such as `[id~=out]` and `[class=out]`",why:"a 4.5-mark PYQ turns on `~=`",plain:"`~=` means \"has this whole word in its list\".",concepts:["attr-selectors"],
  core:[
   {t:"table",title:"Attribute selectors",head:["Selector","Matches when the attribute","`out` matches","`out-text` / `outcontent`"],rows:[["`[a=v]`","equals `v` exactly","yes","no"],["`[a~=v]`","contains `v` as a whole space-separated word","yes","no"],["`[a*=v]`","contains `v` anywhere","yes","yes"],["`[a^=v]`","starts with `v`","yes","yes"],["`[a|=v]`","is `v` or starts with `v-`","yes","`out-text` yes"]]},
   {t:"yourMove",id:"fe-move-attr",title:"Does it match?",state:{code:String.raw`[class~=out] { border: 5px solid yellow; }
<p class="outcontent">...</p>`,lang:"html"},prompt:"Does `[class~=out]` match `class=\"outcontent\"`?",choices:["Yes: it contains out","No: out is not a whole word there","Only in some browsers","Yes, but only the first letters"],key:"B",why:["`~=` needs a whole word, not a substring.","Right: the only word is `outcontent`.","All browsers follow the same rule.","That is `^=`, not `~=`."]},
   {t:"ex",level:"foundation",title:"Whole words",problem:"`[class~=out]` against `class=\"box out\"`, `class=\"outbox\"`, `class=\"out\"`. Which match?",asked:"Matching elements.",idea:"Split the value at spaces; look for the exact word.",steps:["`box out` → words `box`, `out`: match.","`outbox` → one word `outbox`: no match.","`out` → match."],answer:"`box out` and `out`",mistake:"Matching `outbox` as a substring.",asserts:["Tfrontend-14"]},
   {"t":"ex","level":"exam","title":"Which items get a colour?","problem":"`[data-tag~=\"new\"]` makes text red; `[class~=\"hot\"]` adds a yellow border. Items: (1) `data-tag=\"new\"`, (2) `data-tag=\"new sale\"`, (3) `data-tag=\"newest\"`, (4) `class=\"hot-item\"`, (5) `class=\"item hot\"`.","asked":"Which are styled, and how?","idea":"`~=` matches one whole word in a space-separated value.","steps":["1 and 2 contain the word `new`: red.","`newest` is a different word: no style.","`hot-item` is one word: no border.","`item hot` contains `hot`: yellow border."],"answer":"Red: 1 and 2. Yellow border: 5.","mistake":"Matching parts of words.","asserts":["Tfrontend-01"]},
   {t:"p",text:"**Attribute selectors in one table.** Square brackets select by attribute. The operator decides how the value is compared: equal, contains a whole word, starts with, ends with, or contains anywhere."},
   {t:"table",title:"Attribute operators",head:["Selector","Matches when the attribute"],rows:[["`[type]`","exists at all"],["`[type=\"email\"]`","equals email exactly"],["`[class~=\"btn\"]`","has btn as one whole word in a space-separated list"],["`[href^=\"https\"]`","starts with https"],["`[href$=\".pdf\"]`","ends with .pdf"],["`[href*=\"iitm\"]`","contains iitm anywhere [assert:Tfrontend-37]"]]}
  ],
  deep:[{t:"co",kind:"extra",text:"Using the same `id` twice is invalid HTML, but browsers still style both elements. PYQs sometimes do this on purpose."}],
  remember:["`~=` = whole word in a space-separated list.","`*=` = substring anywhere.","Hyphens do not split words for `~=`."],
  teachBack:{prompt:"Why does `[id~=out]` not match `id=\"out-text\"`?",model:"`~=` splits only at spaces, so the single word is `out-text`, not `out`."},
  quiz:[
   {id:"fe-a-q1",concept:"attr-selectors",type:"MCQ",stem:"Which element does `[class~=note]` match?",options:["`class=\"notes\"`","`class=\"big note\"`","`class=\"note-1\"`","`class=\"footnote\"`"],key:"B",diff:"medium",hints:["Whole word."],explain:"Only `big note` contains the whole word `note`.",asserts:["Tfrontend-15"]},
   {id:"fe-a-q2",concept:"attr-selectors",type:"MCQ",stem:"Which selector matches `class=\"outcontent\"`?",options:["`[class~=out]`","`[class=out]`","`[class*=out]`","none"],key:"C",diff:"medium",hints:["Substring."],explain:"`*=` matches a substring anywhere.",asserts:["Tfrontend-15"]},
   {id:"fe-a-q3",concept:"attr-selectors",type:"TF",stem:"`[id~=out]` matches `id=\"out\"`.",key:"A",diff:"easy",hints:["One word, exactly out."],explain:"True."}
  ]},
 {id:"validity",mistakes:[[":invalid only applies after submit.", "It follows the field's state live, from the first render.", "An empty required field on load: :invalid? (Yes.)"]],terms:[["pseudo-class", "a selector for a state, written with a colon, like :hover"], ["`:valid` / `:invalid`", "whether a form field currently passes its rules"]],title:":valid and :invalid",studying:"how CSS can colour form fields by whether they pass their constraints",why:"two PYQs ask what colour a field is while typing",plain:"`:valid` and `:invalid` follow the field's state live.",concepts:["form-validation"],
  core:[
   {t:"co",kind:"def",title:"Validity pseudo-classes",text:"`input:valid` matches a field whose value passes all its constraints (`required`, `minlength`, `maxlength`, `type`); `input:invalid` matches one that fails. The match updates live as the user types."},
   {t:"table",title:"When is a field valid?",head:["Field","Empty","Some text"],rows:[["no constraints","valid","valid"],["`required`","invalid","valid"],["`minlength=\"8\"` (not required)","valid (empty is allowed)","invalid while under 8 typed characters"],["`required minlength=\"5\"`","invalid","invalid under 5, valid from 5"]]},
   {t:"player",title:"Typing `mad1password` into a required field with minlength 5 and maxlength 8",frames:[
    {state:{text:"Value: (empty) → **red** (`required` fails)"},caption:"Before typing, the required field is invalid."},
    {state:{text:"`mad1` (4 letters) → **red**"},caption:"Letters 1–4 are fewer than `minlength=\"5\"`."},
    {state:{text:"`mad1p` (5) … `mad1pass` (8) → **green**"},caption:"From the 5th letter the field is valid."},
    {state:{text:"`mad1pass` stays 8 letters → **green**"},caption:"`maxlength=\"8\"` stops further typing, so the field stays green."}]},
   {"t":"ex","level":"foundation","title":"A field with minlength only","problem":"`<input type=\"text\" minlength=\"6\">` is red when `:invalid` and green when `:valid`. What colour is it when empty, after typing `ab`, and after typing `nerdhub99`?","asked":"Three colours.","idea":"An empty field is allowed because it is not `required`; `minlength` judges typed text.","steps":["Empty: no rule fails, so green.","2 typed characters: fewer than 6, so red.","9 characters: green."],"answer":"green, red, green","mistake":"Calling the empty field red: it is not required.","asserts":["Tfrontend-60"]},
   {"t":"ex","level":"exam","title":"Typing past maxlength","problem":"`<input required minlength=\"4\" maxlength=\"6\">`, red for invalid and green for valid. The user types `python3x` one key at a time.","asked":"The colour sequence.","idea":"`minlength` decides when it turns green; `maxlength` stops further typing.","steps":["Characters 1–3: red.","Characters 4–6: green.","The 7th and 8th keys add nothing, so it stays green with `python`."],"answer":"red for 3 keys, then green, staying green","mistake":"Expecting red again after 6 characters.","asserts":["Tfrontend-60"]},
   {t:"p",text:"**Asking the browser directly.** Every form field has a `checkValidity()` method that returns true or false using the same rules the browser applies on submit: `type`, `required`, `pattern`, `min`, `max` and the length limits. `:valid` and `:invalid` style the field from the same answer."},
   {t:"table",title:"checkValidity() for four fields",head:["Field","Valid?","Rule broken"],rows:[["`type=\"email\" value=\"x\"`","false","not an email address"],["`required` and empty","false","a value is required"],["`pattern=\"[0-9]{3}\" value=\"12a\"`","false","does not match the pattern"],["`type=\"email\" value=\"a@b.co\"`","true","none [assert:Tfrontend-36]"]]}
  ],
  deep:[{t:"p",text:"**Why minlength waits for typing.** The HTML standard applies `minlength` only to values the user has edited. A value set by a script, or a pre-filled `value=\"ab\"`, is not flagged as too short. `maxlength` prevents typing beyond the limit."}],
  remember:["`:valid` / `:invalid` update live.","Empty and not required → valid.","minlength counts typed characters only.","maxlength stops typing at the limit."],
  teachBack:{prompt:"Why does a field with maxlength 8 never turn red for being too long while typing?",model:"The browser stops the user from typing more than 8 characters, so it can never become too long."},
  quiz:[
   {id:"fe-v-q1",concept:"form-validation",type:"MCQ",stem:"`<input required>` with `input:invalid { background: red }`. Colour before typing?",options:["red","white","green","depends on the server"],key:"A",diff:"easy",hints:["Required and empty."],explain:"Empty required fields are invalid.",asserts:["Tfrontend-16"]},
   {id:"fe-v-q2",concept:"form-validation",type:"MCQ",stem:"`minlength=\"3\"` (not required) and the field is empty. Valid?",options:["valid","invalid","only after submit","undefined"],key:"A",diff:"medium",hints:["Empty is allowed."],explain:"Not required, so empty is valid.",asserts:["Tfrontend-16"]},
   {id:"fe-v-q3",concept:"form-validation",type:"NUM",stem:"`maxlength=\"6\"`. The user tries to type 10 characters. How many end up in the field?",key:6,diff:"easy",hints:["Typing stops."],explain:"The browser stops at 6.",asserts:["Tfrontend-17"]}
  ]},
 {id:"html5",mistakes:[["minlength stops a value the page sets by script.", "minlength checks only what the user types.", "Value set by script, shorter than minlength: blocked? (Not by minlength.)"], ["Frontend validation makes server checks unnecessary.", "Anyone can send a request without your form; the server must check again.", "Can curl skip your HTML required attribute? (Yes.)"]],terms:[["`required`", "the field may not be empty"], ["`minlength` / `maxlength`", "the fewest and most characters allowed"], ["`type=\"email\"`", "the browser checks the value looks like an email"], ["frontend validation", "checks done in the browser before sending"], ["backend validation", "checks done by your server code after receiving"]],title:"HTML5 validation attributes and JavaScript checks",studying:"browser-enforced attributes and a JavaScript validation function on submit",why:"three PYQs mix HTML5 attributes with JS validation",plain:"The browser checks attributes first; your script and the server can check more.",concepts:["form-validation"],
  core:[
   {t:"table",title:"Validation attributes",head:["Attribute","Blocks submit when","Browser message (en-US)"],rows:[["`required`","the field is empty","Please fill out this field."],["`minlength=\"n\"`","fewer than n typed characters","Please lengthen this text…"],["`maxlength=\"n\"`","(typing is stopped at n)","none"],["`type=\"email\"`","not an email address","Please include an '@'…"]]},
   {t:"co",kind:"def",title:"Order of checks on submit",text:"When the user presses Submit, the browser first runs **HTML5 validation**. If a field fails, it shows its message next to that field and **does not fire the submit event**, so a JavaScript `onsubmit` function does not run. Only a form that passes reaches your script (client-side JS validation), and then the server (backend validation)."},
   {t:"flow",caption:"What happens when Submit is pressed",W:360,H:400,nodes:[{id:"a",text:"Submit pressed",x:180,y:30,kind:"start",w:150},{id:"b",text:"HTML5 checks\npass?",x:180,y:120,kind:"decision",w:160,h:64},{id:"c",text:"browser message\n(no submit event)",x:180,y:215,kind:"end",w:200,h:46},{id:"d",text:"onsubmit JS runs",x:180,y:300,w:170},{id:"e",text:"request to server\n(backend checks)",x:180,y:375,kind:"end",w:190,h:46}],edges:[["a","b"],["b","c","no"],["b","d","yes"],["d","e"]]},
   {"t":"ex","level":"foundation","title":"Empty required email","problem":"A form has `<input type=\"email\" name=\"mail\" required>` and `onsubmit=\"check()\"`, which alerts if the address lacks `@iitm`. The field is left empty and Submit is pressed. What does the user see?","asked":"The message and its source.","idea":"The browser's own validation runs first and blocks the submit event.","steps":["`required` fails, so the browser shows its own message beside the field (the wording depends on the browser).","The submit event does not fire, so `check` and its alert never run."],"answer":"The browser's \"please fill in this field\" message","mistake":"Expecting the script's alert.","asserts":["Tfrontend-04"]},
   {t:"ex",level:"exam",title:"Which kind of validation?",problem:"Is a JavaScript `validateForm()` run on submit frontend or backend validation?",asked:"Classify it.",idea:"It runs in the browser.",steps:["The function runs in the user's browser before any request.","So it is client-side (frontend) validation, not backend processing."],answer:"Client-side (frontend) validation",mistake:"Calling JavaScript \"backend\"."},
   {t:"p",text:"**Three layers of checking.** A robust form checks input three times: the browser's attributes (instant, but anyone can bypass them), your JavaScript (custom rules, also bypassable) and the server (the only check an attacker cannot skip). Exam statements that say frontend checks are \"enough\" are false."},
   {t:"compare",title:"Where a check runs",cols:["","HTML attributes","JavaScript","Server (Flask)"],rows:[["Runs","in the browser, before submit","in the browser, when you call it","after the request arrives"],["Can be skipped","yes (curl, edited page)","yes","no"],["Good for","quick feedback","custom rules","safety and correctness"]]},
   {t:"p",text:"**Your own check before submit.** A script can stop a form from being sent: listen for the form's `submit` event and call `e.preventDefault()` when the input is wrong. The page stays where it is, and you can show a message. The server must still check again."},
   {t:"code",lang:"javascript",src:"form.addEventListener(\"submit\", function (e) {\n  if (form.q.value.length < 3) {\n    e.preventDefault();      // stay on the page\n    msg.textContent = \"Type at least 3 characters\";\n  }\n});",lines:[[3,"preventDefault cancels sending the form; the handler itself still ran. [assert:Tfrontend-40]"]]}
  ],
  deep:[{t:"p",text:"**The bug in many PYQ forms.** `onsubmit=\"validateForm()\"` without `return` cannot cancel the submit: even when the function returns `false`, the form still submits. The correct form is `onsubmit=\"return validateForm()\"`."}],
  remember:["HTML5 checks run first and block the submit event.","JS onsubmit checks = client-side validation.","Checks in the Flask view = backend validation.","Message wording follows the browser's language."],
  teachBack:{prompt:"Why doesn't the JavaScript alert appear when a required field is empty?",model:"The browser's HTML5 check fails first, so the submit event never fires and the script never runs."},
  quiz:[
   {id:"fe-5-q1",concept:"form-validation",type:"MCQ",stem:"A JS function checks the form in the browser before submitting. This is:",options:["backend validation","client-side validation","database validation","server rendering"],key:"B",diff:"easy",hints:["Where does it run?"],explain:"It runs in the browser."},
   {id:"fe-5-q2",concept:"form-validation",type:"MCQ",stem:"A `required` field is empty and the form has `onsubmit=\"check()\"`. Does `check()` run when Submit is pressed?",options:["yes","no","only if check returns true","only in Chrome"],key:"B",diff:"medium",hints:["Which check runs first?"],explain:"HTML5 validation fails first, so no submit event, so `check()` does not run.",asserts:["Tfrontend-04"]},
   {id:"fe-5-q3",concept:"form-validation",type:"TF",stem:"`type=\"email\"` makes the browser reject `abc` on submit.",key:"A",diff:"easy",hints:["No @."],explain:"True: it must look like an email address.",asserts:["Tfrontend-18"]}
  ]},
 {id:"jsout",mistakes:[["console.log shows text on the page.", "It writes to the developer tools console, not the page.", "Where does console.log(\"hi\") appear? (DevTools console.)"], ["innerHTML and textContent are the same.", "innerHTML parses tags; textContent shows them as text.", "el.textContent = \"<b>x</b>\": bold? (No.)"]],terms:[["`alert()`", "shows a pop-up dialog"], ["`console.log()`", "prints to the browser's developer tools"], ["`document.write()`", "writes HTML into the page as it loads"], ["`innerHTML`", "the HTML inside an element, which a script can replace"]],title:"JavaScript output: alert, console, document.write, innerHTML",studying:"where each JavaScript output method shows its text",why:"a 4.5-mark PYQ asks which button shows a dialog box",plain:"alert → dialog; console → developer tools; innerHTML → part of the page.",concepts:["js-output"],
  core:[
   {t:"table",title:"Where output goes",head:["Code","Shows text in"],rows:[["`alert(\"Hi\")`","a dialog box (pop-up)"],["`console.log(\"Hi\")`","the developer console"],["`console.error(\"Hi\")`","the developer console, as an error"],["`document.write(\"Hi\")`","the document (after load it replaces the page)"],["`el.innerHTML = \"Hi\"`","inside that element"]]},
   {t:"code",lang:"html",src:String.raw`<button onclick="alert('Hello')">One</button>
<button onclick="console.log('Hello')">Two</button>
<p id="out"></p>
<script>
  document.getElementById("out").innerHTML = "Set by JS";
</script>`,lines:[[1,"Clicking opens a dialog box. [assert:Tfrontend-09]"],[2,"Clicking writes to the console only; the page does not change. [assert:Tfrontend-09]"],[5,"The paragraph shows `Set by JS`. [assert:Tfrontend-19]"]]},
   {"t":"ex","level":"foundation","title":"What does the user see?","problem":"A button runs `console.log(\"saved\"); document.getElementById(\"msg\").textContent = \"Saved\";`","asked":"What appears on the page?","idea":"The console is for developers; `textContent` changes the page.","steps":["`console.log` writes only to the developer tools.","The element `msg` now shows `Saved`.","No dialog opens, because `alert` was not called."],"answer":"`Saved` in the `msg` element, and nothing else","mistake":"Expecting a pop-up.","asserts":["Tfrontend-09"]},
   {t:"ex",level:"exam",title:"document.write after load",problem:"A button runs `document.write('Hi')` after the page has loaded. What happens?",asked:"The effect on the page.",idea:"Writing after load opens a new document.",steps:["The page has finished loading.","`document.write` then replaces the whole document.","The page shows only `Hi`."],answer:"The page is replaced by `Hi`",mistake:"Expecting `Hi` to be added at the bottom.",asserts:["Tfrontend-20"]},
   {t:"p",text:"**innerHTML versus textContent.** Both change what is inside an element, but `innerHTML` **parses** the string as HTML, so `<b>x</b>` becomes a bold x, while `textContent` treats it as plain text, so the tags appear literally. Use textContent for anything a user typed; innerHTML with user text is how script injection happens."},
   {t:"compare",title:"Setting '<b>x</b>'",cols:["","`el.innerHTML = ...`","`el.textContent = ...`"],rows:[["Creates a <b> element","yes","no"],["Page shows","x in bold","<b>x</b> as text"],["el.innerHTML afterwards","<b>x</b>","&lt;b&gt;x&lt;/b&gt; [assert:Tfrontend-33]"]]}
  ],
  deep:[{t:"p",text:"**textContent vs innerHTML.** `textContent` inserts plain text; `innerHTML` parses HTML tags. Use textContent for user data to avoid injecting markup."}],
  remember:["alert = dialog box.","console.log / console.error = developer console.","innerHTML / textContent = inside an element.","document.write after load = replaces the page."],
  teachBack:{prompt:"Where does `console.log` output go?",model:"To the browser's developer console, not to the page."},
  quiz:[
   {id:"fe-j-q1",concept:"js-output",type:"MCQ",stem:"Which writes to the developer console only?",options:["`alert`","`console.log`","`document.write`","`innerHTML`"],key:"B",diff:"easy",hints:["console."],explain:"console.log.",asserts:["Tfrontend-09"]},
   {id:"fe-j-q2",concept:"js-output",type:"MCQ",stem:"`document.getElementById(\"x\").innerHTML = \"<b>Hi</b>\"` shows:",options:["the text `<b>Hi</b>`","**Hi** in bold inside #x","a dialog","nothing"],key:"B",diff:"easy",hints:["innerHTML parses tags."],explain:"The tags are parsed, so bold Hi appears.",asserts:["Tfrontend-19"]},
   {id:"fe-j-q3",concept:"js-output",type:"TF",stem:"`console.error` opens a red pop-up dialog.",key:"B",diff:"easy",hints:["console."],explain:"False: it writes to the console."}
  ]},
 {id:"json",mistakes:[["JSON keys can use single quotes.", "JSON strings and keys need double quotes.", "Is {'a': 1} valid JSON? (No.)"], ["A trailing comma is fine in JSON.", "JSON does not allow trailing commas.", "Is [1, 2,] valid JSON? (No.)"]],terms:[["JSON", "a text format for data: objects, arrays, strings, numbers, true, false, null"], ["object", "{ \"key\": value } pairs; keys need double quotes"], ["array", "[ values ] in order"], ["`JSON.parse`", "turns JSON text into a JavaScript value"]],title:"JSON syntax and parsing",studying:"what makes text valid JSON and how JavaScript reads it",why:"two PYQs: valid-JSON choices and JSON.parse output",plain:"Double-quoted keys in objects, values only in arrays.",concepts:["json-syntax"],
  core:[
   {t:"table",title:"JSON rules",head:["Rule","Valid","Invalid"],rows:[["keys in double quotes","`{\"a\": 1}`","`{a: 1}`, `{'a': 1}`"],["arrays hold values only","`[1, \"x\", true]`","`[\"k\": 1]`"],["strings in double quotes","`\"hi\"`","`'hi'`"],["literals","`true`, `false`, `null`","`True`, `None`"],["mixed types in an array","`[2125551234, \"212\"]`",""]]},
   {t:"code",lang:"javascript",src:String.raw`const txt = '{"name":"notebook","type":"ruled","pages":120}';
const obj = JSON.parse(txt);
console.log(obj.name + ", " + obj.pages + ", " + obj.type);`,lines:[[1,"JSON text in a string."],[2,"`JSON.parse` builds an object."],[3,"Properties are read by name, in the order you write them: `notebook, 120, ruled`. [assert:Tfrontend-61]"]]},
   {t:"ex",level:"foundation",title:"Spot the invalid one",problem:"Which is invalid JSON: `{\"a\": [1, 2]}`, `{\"a\": [\"k\": 1]}`, `{\"a\": {\"k\": 1}}`?",asked:"The invalid text.",idea:"Key–value pairs belong in objects, not arrays.",steps:["The first holds an array of numbers: valid.","The second puts `\"k\": 1` inside `[ ]`: invalid.","The third nests an object: valid."],answer:"`{\"a\": [\"k\": 1]}`",mistake:"Thinking nesting is not allowed.",asserts:["Tfrontend-21"]},
   {"t":"ex","level":"exam","title":"Order of output","problem":"With `obj` above, what does `obj.pages + \" \" + obj.name` give?","asked":"The string.","idea":"The output follows the order you read the properties, not the order in the JSON text.","steps":["`obj.pages` is the number 120.","Adding a string turns it into text.","`obj.name` is `notebook`."],"answer":"`120 notebook`","mistake":"Following the order in the JSON text.","asserts":["Tfrontend-61"]},
   {t:"p",text:"**JSON in, JSON out.** `JSON.parse` is strict: keys and strings need **double quotes**, there are no trailing commas, and bare words are not allowed (except true, false, null). `JSON.stringify` drops object properties whose value is `undefined` and writes `null` for undefined inside an array."},
   {t:"table",title:"What JSON.parse accepts",head:["Text","Result"],rows:[["`{\"a\":1}`","ok"],["`{'a':1}`","error: single quotes"],["`[1,2,]`","error: trailing comma"],["`{a:1}`","error: key not quoted"],["`\"hi\"` or `null`","ok: any JSON value is allowed at the top"],["`JSON.stringify({a:undefined, b:1, c:[1, undefined]})`","`{\"b\":1,\"c\":[1,null]}` [assert:Tfrontend-34]"]]}
  ],
  deep:[{t:"p",text:"**Python link.** Flask's `jsonify` and dict returns produce JSON; Python's `True` becomes JSON `true` and `None` becomes `null`."}],
  remember:["Object keys in double quotes.","Arrays hold values, not key: value pairs.","Mixed types in an array are fine.","Property access order decides output order."],
  teachBack:{prompt:"Why is `[\"addressLine\": \"x\"]` invalid?",model:"Arrays can only contain values; key–value pairs must be inside an object `{ }`."},
  quiz:[
   {id:"fe-js-q1",concept:"json-syntax",type:"MCQ",stem:"Which is valid JSON?",options:["`{'a': 1}`","`{\"a\": True}`","`{\"a\": null}`","`{a: 1}`"],key:"C",diff:"easy",hints:["Double quotes, lowercase literals."],explain:"Only `{\"a\": null}` follows the rules.",asserts:["Tfrontend-23"]},
   {id:"fe-js-q2",concept:"json-syntax",type:"TF",stem:"`[1, \"two\", 3]` is valid JSON.",key:"A",diff:"easy",hints:["Mixed values."],explain:"True: arrays may mix types.",asserts:["Tfrontend-23"]},
   {id:"fe-js-q3",concept:"json-syntax",type:"MCQ",stem:"`JSON.parse('{\"x\": 5}').x * 2` is:",options:["`10`","`\"55\"`","error","`undefined`"],key:"A",diff:"easy",hints:["5 is a number."],explain:"`x` is the number 5, so 10.",asserts:["Tfrontend-24"]}
  ]},
 {id:"dom",mistakes:[["getElementsByClassName returns a fixed list.", "It returns a live collection that changes as the page changes.", "Add a matching element: does the length change? (Yes.)"], ["AJAX reloads the page with new data.", "AJAX fetches in the background and updates part of the page without a reload.", "Does the URL bar change on a fetch()? (No.)"]],terms:[["DOM", "the page as a tree of objects that scripts can read and change"], ["live collection", "a list that updates itself when the page changes"], ["AJAX", "fetching data in the background without reloading the page"], ["`fetch()`", "the modern JavaScript function for an HTTP request"]],title:"The DOM, live collections and AJAX",studying:"the page as a tree of objects, collections that update themselves, and updating part of a page",why:"five PYQs on the DOM and AJAX",plain:"Scripts change the page through the DOM; AJAX fetches data without a reload.",concepts:["dom-live","ajax"],
  core:[
   {t:"co",kind:"def",title:"DOM",text:"The **Document Object Model** is the browser's programming interface to the page: an abstract tree of objects (document, elements, text). It can be changed at any time, and although JavaScript is the usual language, the DOM is a language-independent interface."},
   {t:"co",kind:"def",title:"Live collection",text:"`document.getElementsByTagName(\"li\")` returns a **live** `HTMLCollection`: it is not a snapshot, so its `length` always reflects the current page. (`querySelectorAll` returns a static list.)"},
   {t:"code",lang:"html",src:String.raw`<ul id="cart"><li>Pen</li><li>Ink</li></ul>
<script>
  let items = document.getElementsByTagName("li");
  document.getElementById("cart").innerHTML += "<li>Pad</li><li>Clip</li>";
  console.log(items.length);
</script>`,lines:[[3,"A live collection: 2 items now."],[4,"`innerHTML +=` rebuilds the list with two more items."],[5,"The collection reflects the page: logs `4`. [assert:Tfrontend-62]"]]},
   {t:"co",kind:"def",title:"AJAX",text:"**AJAX** (Asynchronous JavaScript and XML; today usually JSON) lets JavaScript request data from the server in the background and update part of the page **without reloading** the whole page. The user can keep working meanwhile, and only a little data is transferred, so the page responds faster."},
   {t:"compare",title:"AJAX versus a full page load",cols:["","Full reload","AJAX"],rows:[["Page during the request","blank or frozen","still usable"],["Data sent back","the whole HTML page","only what changed (often JSON)"],["What updates","everything","one part of the DOM"]]},
   {t:"ex",level:"foundation",title:"Live versus static",problem:"Same as the code above but with `document.querySelectorAll(\"li\")`. What is logged?",asked:"The number.",idea:"`querySelectorAll` returns a static NodeList.",steps:["The list is captured with 1 item.","Adding items later does not change a static list.","So `1` is logged."],answer:"`1`",mistake:"Answering 3, which is the live collection's answer.",asserts:["Tfrontend-25"]},
   {"t":"ex","level":"exam","title":"While messages arrive","problem":"A chat page uses `fetch` every few seconds and appends new messages to a list. The user is half-way through typing a reply.","asked":"What happens to the typed text, and why?","idea":"An asynchronous request changes only the parts your code updates.","steps":["The request runs while the user keeps typing.","The code adds items to the list only; the page is not reloaded.","So the typed text stays. A full reload would have cleared it."],"answer":"The text stays, because only the list is updated","mistake":"Thinking every server request reloads the page."},
   {t:"p",text:"**Live lists and snapshots.** `getElementsByClassName` (and `getElementsByTagName`) return a **live** collection: add a matching element and the collection grows. `querySelectorAll` returns a **static** snapshot taken at the moment of the call. Loops that add elements while reading a live list can run longer than expected."},
   {t:"code",lang:"javascript",src:"var live = document.getElementsByClassName(\"k\");\nvar stat = document.querySelectorAll(\".k\");\nvar n = document.createElement(\"p\");\nn.className = \"k\";\ndocument.body.appendChild(n);\nconsole.log(live.length, stat.length);   // 2 1",lines:[[1,"Live: follows the page."],[2,"Static: fixed when called."],[6,"The new element shows up only in the live list. [assert:Tfrontend-35]"]]},
   {t:"ex",level:"exam",title:"Count after adding",problem:"The page has 3 elements with class item. `var a = document.getElementsByClassName('item'); var b = document.querySelectorAll('.item');` Then two more .item elements are added.",asked:"a.length and b.length.",idea:"Live versus snapshot.",steps:["a is live: 3 + 2 = 5.","b was taken before: 3."],answer:"5 and 3 [assert:Tfrontend-35]",mistake:"Answering 5 and 5: querySelectorAll does not update."},
   {t:"p",text:"**Events and bubbling.** `addEventListener(\"click\", fn)` runs fn when the element is clicked. A click on a button **bubbles** up: after the button's own handler, its parent's click handler runs, then the grandparent's. `e.stopPropagation()` stops the climb."},
   {t:"code",lang:"javascript",src:"parent.addEventListener(\"click\", () => log.push(\"parent\"));\nchild.addEventListener(\"click\", () => log.push(\"child\"));\nchild.click();   // log: [\"child\", \"parent\"]",lines:[[3,"The child's handler first, then the parent's. With stopPropagation in the child's handler, only [\"child\"]. [assert:Tfrontend-41]"]]},
   {t:"p",text:"**Why AJAX code runs later.** JavaScript finishes the code it is running before handling anything that was waiting. Promise callbacks that are already ready (for example `Promise.resolve().then(...)`) run as soon as the current code ends, before timers. A fetch's `.then` is different: it runs only after the response arrives over the network, so even a `setTimeout(..., 0)` normally fires first. Either way, code written after a fetch call runs **before** the fetch's result is handled."},
   {t:"code",lang:"javascript",src:"console.log(\"A\");\nsetTimeout(() => console.log(\"B\"), 0);\nPromise.resolve().then(() => console.log(\"C\"));\nconsole.log(\"D\");\n// A, D, C, B",lines:[[4,"Sync lines first (A, D), then the promise callback (C), then the timer (B). [assert:Tfrontend-38]"]]}
  ],
  deep:[{t:"p",text:"**Why `innerHTML +=` matters.** It rebuilds the container's children from the new HTML string, so old element references inside it are replaced. A live collection still counts correctly because it re-queries the page."}],
  remember:["DOM = programming interface + abstract tree of the page; it can change.","`getElementsByTagName` is live; `querySelectorAll` is static.","AJAX = background request + partial update, no reload.","AJAX gives a better experience with less data."],
  teachBack:{prompt:"Why does the live collection report 3?",model:"A live HTMLCollection always reflects the current page, which has three li elements after innerHTML += added two."},
  quiz:[
   {id:"fe-d-q1",concept:"dom-live",type:"NUM",stem:"A page has 2 `<p>`. `let p = document.getElementsByTagName(\"p\")`; then a script adds 3 more paragraphs. What is `p.length`?",key:5,diff:"medium",hints:["Live collection."],explain:"It counts the current 5 paragraphs.",asserts:["Tfrontend-26"]},
   {id:"fe-d-q2",concept:"dom-live",type:"MSQ",stem:"Which are true of the DOM?",options:["It is a programming interface for web documents","Its structure cannot change after load","It can only be used from JavaScript","It represents the page as a tree of objects"],key:["A","D"],diff:"medium",hints:["Can scripts change the page?"],explain:"The DOM is an interface and a tree; it changes and is language-independent."},
   {id:"fe-d-q3",concept:"ajax",type:"MCQ",stem:"Which technique updates part of a page without reloading it?",options:["CGI","FTP","AJAX","SMTP"],key:"C",diff:"easy",hints:["Asynchronous."],explain:"AJAX."},
   {id:"fe-d-q4",concept:"ajax",type:"TF",stem:"With AJAX the user is blocked from using the page until the server replies.",key:"B",diff:"easy",hints:["Asynchronous."],explain:"False: the page stays usable."}
  ]}
 ],
 practice:[
  {id:"fe-v6",concept:"css-cascade",type:"MCQ",stem:"Variation (not yet asked): width 100px, padding 10px, border 2px, default box-sizing. Visible width?",options:["124px","100px","112px","120px"],key:"A",diff:"medium",hints:["Add both sides."],explain:"124px.",asserts:["Tfrontend-39"]},
  {id:"fe-v7",concept:"ajax",type:"MCQ",stem:"Variation: log A; setTimeout(log B, 0); Promise.resolve().then(log C); log D. Order?",options:["A D C B","A B C D","A C B D","A D B C"],key:"A",diff:"hard",hints:["Sync, then promises, then timers."],explain:"A D C B.",asserts:["Tfrontend-38"]},
  {id:"fe-v8",concept:"dom-live",type:"MCQ",stem:"Variation: a button inside a div; both have click handlers. Clicking the button runs:",options:["button's, then div's","div's, then button's","only the button's","only the div's"],key:"A",diff:"medium",hints:["Bubbling."],explain:"Button, then div.",asserts:["Tfrontend-41"]},
  {id:"fe-v1",concept:"css-cascade",type:"MCQ",stem:"Variation (not yet asked): p{color:green!important} and <p style=\"color:blue\">. Colour?",options:["green","blue","black","it depends on order"],key:"A",diff:"medium",hints:["!important."],explain:"!important beats inline.",asserts:["Tfrontend-32"]},
  {id:"fe-v2",concept:"js-output",type:"MCQ",stem:"Variation: el.textContent = '<i>hi</i>'. The page shows:",options:["<i>hi</i> as text","hi in italics","nothing","an error"],key:"A",diff:"medium",hints:["Text, not HTML."],explain:"The tags appear as text.",asserts:["Tfrontend-33"]},
  {id:"fe-v3",concept:"json-syntax",type:"MCQ",stem:"Variation: JSON.stringify({a: undefined, b: 2}) gives:",options:["{\"b\":2}","{\"a\":null,\"b\":2}","{\"a\":undefined,\"b\":2}","an error"],key:"A",diff:"hard",hints:["undefined properties are dropped."],explain:"{\"b\":2}.",asserts:["Tfrontend-34"]},
  {id:"fe-v4",concept:"dom-live",type:"MCQ",stem:"Variation: querySelectorAll('.k') is taken, then one .k element is added. Its length:",options:["unchanged","one more","zero","it throws"],key:"A",diff:"medium",hints:["Snapshot."],explain:"Unchanged.",asserts:["Tfrontend-35"]},
  {id:"fe-v5",concept:"form-validation",type:"MCQ",stem:"Variation: <input pattern=\"[0-9]{3}\" value=\"12a\">.checkValidity() is:",options:["false","true","null","an error"],key:"A",diff:"medium",hints:["Must be three digits."],explain:"false.",asserts:["Tfrontend-36"]},
  {id:"fe-p1",concept:"css-cascade",type:"MCQ",stem:"`h1 { color: red }` and `<h1 style=\"color: blue\">`. Colour?",options:["red","blue","black","purple"],key:"B",diff:"easy",hints:["Inline."],explain:"The inline style wins.",asserts:["Tfrontend-27"]},
  {id:"fe-p2",concept:"css-cascade",type:"MCQ",stem:"`.a { color: green }` and `#b { color: orange }` on `<p id=\"b\" class=\"a\">`. Colour?",options:["green","orange","black","depends on order"],key:"B",diff:"easy",hints:["id vs class."],explain:"The id is more specific.",asserts:["Tfrontend-28"]},
  {id:"fe-p3",concept:"attr-selectors",type:"MSQ",stem:"Which elements does `[id~=menu]` match?",options:["`id=\"menu\"`","`id=\"menu-top\"`","`id=\"mainmenu\"`","`id=\"top menu\"`"],key:["A","D"],diff:"medium",hints:["Whole words split at spaces."],explain:"Only `menu` and `top menu` contain the whole word.",asserts:["Tfrontend-29"]},
  {id:"fe-p4",concept:"attr-selectors",type:"MCQ",stem:"`[class=out]` matches which?",options:["`class=\"out big\"`","`class=\"out\"`","`class=\"outer\"`","all three"],key:"B",diff:"medium",hints:["Exact value."],explain:"`=` needs the whole value to be exactly `out`.",asserts:["Tfrontend-29"]},
  {id:"fe-p5",concept:"js-output",type:"MCQ",stem:"Which shows text in a pop-up box?",options:["`console.log`","`alert`","`console.error`","`textContent`"],key:"B",diff:"easy",hints:["Dialog."],explain:"`alert`.",asserts:["Tfrontend-09"]},
  {id:"fe-p6",concept:"js-output",type:"MCQ",stem:"After `el.textContent = \"<b>x</b>\"`, the element shows:",options:["**x** in bold","the characters `<b>x</b>`","nothing","a dialog"],key:"B",diff:"medium",hints:["Text, not HTML."],explain:"textContent inserts the characters as text.",asserts:["Tfrontend-30"]},
  {id:"fe-p7",concept:"json-syntax",type:"MCQ",stem:"Which is invalid JSON?",options:["`{\"a\": [1, 2]}`","`{\"a\": \"b\"}`","`{\"a\": 'b'}`","`[]`"],key:"C",diff:"easy",hints:["Quotes."],explain:"Single quotes are not allowed.",asserts:["Tfrontend-31"]},
  {id:"fe-p8",concept:"dom-live",type:"MCQ",stem:"`querySelectorAll(\"li\")` is captured with 2 items, then 1 item is added. Its length?",options:["2","3","1","0"],key:"A",diff:"medium",hints:["Static."],explain:"querySelectorAll returns a static list.",asserts:["Tfrontend-25"]}
 ],
 test:[
  {id:"fe-t1",concept:"html-structure",type:"MCQ",stem:"A shopping list where order does not matter uses:",options:["`<ol>`","`<ul>`","`<dl>`","`<table>`"],key:"B",diff:"easy",hints:["Bullets."],explain:"Unordered list."},
  {id:"fe-t2",concept:"css-cascade",type:"MCQ",stem:"`p {color:blue} .t {color:green} #q {color:red}`, element `<p id=\"q\" class=\"t\">`. Colour?",options:["blue","green","red","black"],key:"C",diff:"easy",hints:["No inline style."],explain:"The id rule is most specific.",asserts:["Tfrontend-13"]},
  {id:"fe-t3",concept:"attr-selectors",type:"MCQ",stem:"`[id~=out]` matches `id=\"out-text\"`?",options:["yes","no"],key:"B",diff:"medium",hints:["Hyphen."],explain:"The single word is `out-text`.",asserts:["Tfrontend-01"]},
  {id:"fe-t4",concept:"form-validation",type:"MCQ",stem:"`required minlength=\"5\"`, red when invalid. After typing 3 letters?",options:["red","green","white","depends"],key:"A",diff:"easy",hints:["Under 5."],explain:"Fewer than 5 typed letters: invalid.",asserts:["Tfrontend-05"]},
  {id:"fe-t5",concept:"json-syntax",type:"TF",stem:"`{\"k\": [\"a\": 1]}` is valid JSON.",key:"B",diff:"easy",hints:["Arrays hold values."],explain:"False.",asserts:["Tfrontend-21"]},
  {id:"fe-t6",concept:"dom-live",type:"MCQ",stem:"`getElementsByTagName` returns a collection that is:",options:["static","live","a copy of the HTML text","a JSON array"],key:"B",diff:"easy",hints:["Updates itself."],explain:"Live.",asserts:["Tfrontend-07"]},
  {id:"fe-t7",concept:"ajax",type:"MCQ",stem:"AJAX mainly improves:",options:["page reload speed by reloading everything","responsiveness by updating parts of the page","server storage","CSS specificity"],key:"B",diff:"easy",hints:["Partial update."],explain:"Parts update without a reload."}
 ],
 remember:{
  facts:["HTML content, CSS style, JS behaviour (optional).","`<ul>` unordered, `<ol>` ordered; `<script src=...>`.","inline > #id > .class > tag; ties go to the later rule.","`~=` whole word; `*=` substring; `=` exact.","`:valid` / `:invalid` update live; minlength counts typed text; maxlength stops typing.","HTML5 checks run before the submit event; JS onsubmit is client-side validation.","alert = dialog; console = dev tools; innerHTML = element.","JSON: double-quoted keys; arrays of values only.","getElementsByTagName is live; AJAX updates part of a page."],
  traps:[{text:"Picking the class colour over an inline style.",cause:"forgetting inline is most specific"},{text:"Matching `out-text` with `[id~=out]`.",cause:"treating ~= as substring"},{text:"Expecting a JS alert when a required field is empty.",cause:"forgetting HTML5 checks run first"},{text:"Expecting the field to turn red again past maxlength.",cause:"forgetting typing stops at maxlength"},{text:"Choosing console.error for a dialog box.",cause:"confusing console with alert"},{text:"Accepting key: value pairs inside an array.",cause:"mixing up arrays and objects"},{text:"Answering 1 for a live collection.",cause:"thinking collections are snapshots"}],
  formulas:[{tex:"\\text{inline} > \\#\\text{id} > .\\text{class} > \\text{tag}",means:"CSS specificity order",when:"two rules set the same property"}],
  cues:[["\"rendered in which colour\"","list matching rules, pick the most specific"],["`[x~=y]`","split at spaces, look for the whole word"],["\"letter by letter\" with minlength/maxlength","red below minlength, green from it, typing stops at maxlength"],["\"dialogue box\"","alert"],["\"valid JSON\"","check quotes and arrays"],["\"length\" after innerHTML +=","live collection counts the new items"]],
  selector:[["specificity first","source order first","order only breaks ties"],["render the field state live","judging only at submit","validity updates while typing"]],
  examMoves:[["CSS winner","inline → id → class → tag","30 s","tie → later rule"],["Attribute selector","split value at spaces","45 s","hyphens do not split"],["Validation colours","table of length vs constraints","60 s","maxlength caps typing"],["JSON validity","check each brace and quote","60 s","arrays hold values only"]],
  hooks:["Inline style is the boss on the spot.","`~=` reads words, not letters.","Live collections never go stale."]
 },
 methodCards:[{qType:"Which colour/border",recipe:"List rules that match the element; pick the most specific (inline > id > class > tag); tie → later."},{qType:"Validation colour while typing",recipe:"Write length k after each letter; invalid while k < minlength (or empty and required); maxlength caps k."},{qType:"Valid JSON",recipe:"Keys double-quoted; strings double-quoted; arrays hold only values; literals lowercase."},{qType:"DOM output",recipe:"Live collection → current count; innerHTML += adds elements; alert = dialog, console = dev tools."}],
 flash:[
  {front:"CSS specificity order",back:"inline > #id > .class > tag; tie → later rule.",kind:"formula"},
  {front:"`[a~=v]` means",back:"`v` is a whole word in the space-separated value.",kind:"idea"},
  {front:"Empty, not required, minlength 8: valid?",back:"Yes.",kind:"trap"},
  {front:"maxlength while typing",back:"Typing stops at the limit.",kind:"idea"},
  {front:"Empty required field + onsubmit JS",back:"Browser message; the JS does not run.",kind:"trap"},
  {front:"Which method shows a dialog?",back:"`alert`.",kind:"cue"},
  {front:"Arrays in JSON",back:"Values only; key: value pairs need `{ }`.",kind:"trap"},
  {front:"getElementsByTagName",back:"Live collection: reflects later changes.",kind:"idea"},
  {front:"AJAX",back:"Background request, partial update, no reload.",kind:"idea"},
  {front:"`<ul>` vs `<ol>`",back:"Unordered vs ordered.",kind:"idea"}
 ],
 checklist:["I can name the job of HTML, CSS and JS.","I can pick the winning CSS rule.","I can evaluate `~=` selectors.","I can give the colour of a validated field while typing.","I can say which output method shows where.","I can spot invalid JSON.","I can predict a live collection's length.","I can state what AJAX does."],
 cheat:{methods:["Specificity: inline > id > class > tag.","`~=` whole word.","Validation: red below minlength, green from it, maxlength caps.","alert dialog; console dev tools.","JSON: double quotes, arrays of values."],traps:["Inline beats id.","`out-text` is not `out`.","HTML5 checks block onsubmit.","console.error is not a dialog.","Live collections update."]}
});

/* Lesson additions: a picture first, then a method, a tricky example and a quick check. */
(function(add){var secs=APP.topics["frontend"].sections;Object.keys(add).forEach(function(id){
 var core=secs.filter(function(s){return s.id===id})[0].core,first=add[id][0],rest=add[id][1];
 var at=core.findIndex(function(b){return /^(player|yourMove|handTrace)$/.test(b.t)});if(at<0)at=core.length;
 core.splice.apply(core,[at,0].concat(rest));if(first)core.unshift(first)})})({
 "start": [
  null,
  [
   {
    "t": "flow",
    "caption": "How a page comes alive",
    "W": 360,
    "H": 254,
    "alt": "How a page comes alive: browser reads the HTML, then CSS rules are applied, then JavaScript runs, then events change the page",
    "nodes": [
     {
      "id": "n0",
      "text": "browser reads the HTML",
      "x": 180,
      "y": 28,
      "w": 320,
      "h": 42,
      "kind": "start"
     },
     {
      "id": "n1",
      "text": "CSS rules are applied",
      "x": 180,
      "y": 94,
      "w": 320,
      "h": 42,
      "kind": "step"
     },
     {
      "id": "n2",
      "text": "JavaScript runs",
      "x": 180,
      "y": 160,
      "w": 320,
      "h": 42,
      "kind": "step"
     },
     {
      "id": "n3",
      "text": "events change the page",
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
      "Ask what the question is about: content, look or behaviour."
     ],
     [
      "2",
      "Content points to HTML, look to CSS, behaviour to JavaScript."
     ],
     [
      "3",
      "For output questions, follow the page top to bottom."
     ],
     [
      "4",
      "Apply each click after the page has loaded."
     ]
    ]
   },
   {
    "t": "ex",
    "level": "tricky",
    "title": "A script that runs too early",
    "problem": "A script in `head` runs `document.getElementById(\"t\").textContent = \"Hi\"` at once. The element with id `t` is written later in `body`. What does the user see?",
    "asked": "The result.",
    "idea": "The browser reads the page from top to bottom.",
    "steps": [
     "The script runs before the body has been read.",
     "No element with id `t` exists yet, so the call returns `null`.",
     "Setting a property on `null` raises an error.",
     "The page then shows the original text."
    ],
    "answer": "The original text, with an error in the console.",
    "mistake": "Assuming the browser reads the whole page before running any script."
   },
   {
    "t": "co",
    "kind": "tip",
    "title": "Check your answer in ten seconds",
    "text": "If a script touches an element, check that the element appears earlier, or that the code waits for an event."
   }
  ]
 ],
 "html": [
  {
   "t": "co",
   "kind": "analogy",
   "title": "Boxes inside boxes",
   "text": "Every element is a box that sits wholly inside one parent box. Closing tags are the lids, and lids must close in the reverse order of opening."
  },
  [
   {
    "t": "ex",
    "level": "tricky",
    "title": "A list inside a list",
    "problem": "What is shown for `<ol><li>Tea<ul><li>Milk</li></ul></li><li>Rice</li></ol>`?",
    "asked": "The markers.",
    "idea": "Each list numbers or bullets only its own items.",
    "steps": [
     "The outer list is ordered and has two items.",
     "Tea gets number 1.",
     "Milk sits in an unordered list inside item 1, so it gets a bullet.",
     "Rice is the second item of the outer list, so it gets number 2."
    ],
    "answer": "1. Tea, a bulleted Milk under it, 2. Rice.",
    "mistake": "Numbering Milk as 2."
   },
   {
    "t": "co",
    "kind": "tip",
    "title": "Check your answer in ten seconds",
    "text": "Count only the direct `li` children of a list to find its numbers."
   }
  ]
 ],
 "attr": [
  {
   "t": "co",
   "kind": "analogy",
   "title": "Searching a name tag",
   "text": "Each operator asks a different question about the text on a tag: is it exactly this, is this one of its words, does it begin or end this way, or does it appear anywhere?"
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
      "Write the attribute value of each element as plain text."
     ],
     [
      "2",
      "Read the operator before the equals sign."
     ],
     [
      "3",
      "Test the text, remembering that `~=` needs a whole word."
     ],
     [
      "4",
      "Check every element, not just the first match."
     ]
    ]
   },
   {
    "t": "ex",
    "level": "tricky",
    "title": "Order of class names",
    "problem": "Elements have `class=\"btn primary\"` and `class=\"primary btn\"`. Which match `[class~=btn]`, which match `[class^=btn]`?",
    "asked": "Two lists.",
    "idea": "`~=` looks for a word anywhere; `^=` looks at the very start of the text.",
    "steps": [
     "Both values contain the whole word `btn`.",
     "The first value begins with `btn`.",
     "The second begins with `primary`."
    ],
    "answer": "`~=` matches both; `^=` matches only the first.",
    "mistake": "Treating `^=` as if it tested every class name separately."
   },
   {
    "t": "co",
    "kind": "tip",
    "title": "Check your answer in ten seconds",
    "text": "`~=` is about words. `^=`, `$=` and `*=` are about characters."
   }
  ]
 ],
 "validity": [
  {
   "t": "co",
   "kind": "analogy",
   "title": "A gate with rules",
   "text": "Each constraint is a rule at the gate. A field is valid only when no rule is broken. A field with nothing in it breaks only the `required` rule."
  },
  [
   {
    "t": "flow",
    "caption": "Deciding valid or invalid",
    "W": 360,
    "H": 200,
    "nodes": [
     {
      "id": "q",
      "text": "is the field empty?",
      "x": 180,
      "y": 40,
      "w": 250,
      "h": 70,
      "kind": "decision"
     },
     {
      "id": "y",
      "text": "invalid only if\nrequired",
      "x": 90,
      "y": 160,
      "w": 164,
      "h": 52,
      "kind": "end"
     },
     {
      "id": "n",
      "text": "invalid if any\nrule is broken",
      "x": 270,
      "y": 160,
      "w": 164,
      "h": 52,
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
     ]
    ],
    "alt": "Deciding valid or invalid. is the field empty? yes: invalid only if required. no: invalid if any rule is broken"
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
      "List the constraints on the field."
     ],
     [
      "2",
      "If the field is empty, only `required` can make it invalid."
     ],
     [
      "3",
      "Otherwise test every constraint against the typed value."
     ],
     [
      "4",
      "Pick the colour from the matching selector."
     ]
    ]
   },
   {
    "t": "ex",
    "level": "tricky",
    "title": "A number with limits",
    "problem": "`<input type=\"number\" min=\"1\" max=\"10\">` with `:invalid` red and `:valid` green. Colour when empty, with 0, with 10 and with 11?",
    "asked": "Four colours.",
    "idea": "The field is not required.",
    "steps": [
     "Empty: no rule is broken, so green.",
     "0 is below the minimum: red.",
     "10 equals the maximum, which is allowed: green.",
     "11 is above the maximum: red."
    ],
    "answer": "Green, red, green, red.",
    "mistake": "Colouring the empty optional field red."
   },
   {
    "t": "co",
    "kind": "tip",
    "title": "Check your answer in ten seconds",
    "text": "Limits include their end values: `min` and `max` themselves are valid."
   }
  ]
 ],
 "jsout": [
  {
   "t": "co",
   "kind": "analogy",
   "title": "Four places to speak",
   "text": "A pop-up interrupts the user, the console speaks to the developer, and writing into the document or an element speaks on the page itself."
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
      "Find the method name."
     ],
     [
      "2",
      "Decide where it writes."
     ],
     [
      "3",
      "Run the statements in order."
     ],
     [
      "4",
      "Remember that a later write to the same element replaces the earlier content."
     ]
    ]
   },
   {
    "t": "ex",
    "level": "tricky",
    "title": "Reading back after writing",
    "problem": "Run `el.innerHTML = \"<i>a</i>\"` and then `el.textContent = el.textContent + \"<b>\"`. What does the element show?",
    "asked": "The visible text.",
    "idea": "`textContent` reads text only and writes text only.",
    "steps": [
     "After the first line the element shows an italic a.",
     "Reading `textContent` gives just `a`.",
     "The new string is `a<b>`.",
     "Writing it as `textContent` removes the italic element and shows the characters as typed."
    ],
    "answer": "The plain text `a<b>`, not italic.",
    "mistake": "Expecting the italic style to survive."
   },
   {
    "t": "co",
    "kind": "tip",
    "title": "Check your answer in ten seconds",
    "text": "Tags become elements only through `innerHTML` or `document.write`."
   }
  ]
 ],
 "json": [
  {
   "t": "co",
   "kind": "analogy",
   "title": "A strict form",
   "text": "JSON accepts one spelling only: double quotes, no spare commas and lowercase `true`, `false` and `null`. One slip rejects the whole text."
  },
  [
   {
    "t": "flow",
    "caption": "Text becomes a value",
    "W": 360,
    "H": 254,
    "alt": "Text becomes a value: JSON text, then JSON.parse checks it strictly, then JavaScript value, then types stay as written",
    "nodes": [
     {
      "id": "n0",
      "text": "JSON text",
      "x": 180,
      "y": 28,
      "w": 320,
      "h": 42,
      "kind": "start"
     },
     {
      "id": "n1",
      "text": "JSON.parse checks it strictly",
      "x": 180,
      "y": 94,
      "w": 320,
      "h": 42,
      "kind": "step"
     },
     {
      "id": "n2",
      "text": "JavaScript value",
      "x": 180,
      "y": 160,
      "w": 320,
      "h": 42,
      "kind": "step"
     },
     {
      "id": "n3",
      "text": "types stay as written",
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
      "Check that every key and string uses double quotes."
     ],
     [
      "2",
      "Look for a trailing comma."
     ],
     [
      "3",
      "Check that arrays hold values without keys."
     ],
     [
      "4",
      "After parsing, note which values are strings and which are numbers."
     ]
    ]
   },
   {
    "t": "ex",
    "level": "tricky",
    "title": "Strings that look like numbers",
    "problem": "`const o = JSON.parse('{\"a\":\"1\",\"b\":2}')`. What are `o.a + o.b` and `o.b + o.b`?",
    "asked": "Two results.",
    "idea": "Parsing keeps the type written in the JSON.",
    "steps": [
     "`o.a` is the string \"1\" because it was quoted.",
     "`o.b` is the number 2.",
     "A string plus a number joins them: \"12\".",
     "Two numbers add: 4."
    ],
    "answer": "\"12\" and 4.",
    "mistake": "Answering 3 for the first."
   },
   {
    "t": "co",
    "kind": "tip",
    "title": "Check your answer in ten seconds",
    "text": "Quotes in the JSON mean a string in the program."
   }
  ]
 ]
});

/* Rebuilt lessons: every frontend lesson, each as one step-by-step explanation.
   A number stands for an existing block of that lesson, so nothing already written is lost. */
(function(L){APP.topics["frontend"].sections.forEach(function(s){var plan=L[s.id];if(!plan)return;var old=s.core;
 if(old.length!==plan[1])throw new Error("lesson "+s.id+" changed: "+old.length+" blocks");
 s.core=plan[0].map(function(x){return typeof x==="number"?old[x]:x})})})({
 "start": [
  [
   {
    "t": "p",
    "text": "**The question this lesson answers.** A page misbehaves. Is the cause its content, its looks or its behaviour?"
   },
   0,
   {
    "t": "p",
    "text": "**Why it works this way.** Keeping the three jobs in three languages lets each change without breaking the others."
   },
   1,
   2,
   3,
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
    "text": "**HTML is what, CSS is how it looks, JavaScript is what it does.**"
   },
   {
    "t": "handTrace",
    "title": "Your turn",
    "prompt": "Answer HTML, CSS or JavaScript.",
    "cols": [
     "case",
     "your answer"
    ],
    "given": [
     [
      "a heading",
      "?"
     ],
     [
      "its colour",
      "?"
     ],
     [
      "a click response",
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
     "HTML",
     "CSS",
     "JavaScript"
    ]
   }
  ],
  10
 ],
 "html": [
  [
   {
    "t": "p",
    "text": "**The question this lesson answers.** How do tags describe the structure of a page, and how is a script attached?"
   },
   0,
   {
    "t": "p",
    "text": "**Why it works this way.** A tree of nested elements lets the browser, style rules and scripts all find the same parts."
   },
   1,
   2,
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
    "text": "**Open, nest, close in reverse order.**"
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
      "Find the element and its parent."
     ],
     [
      "2",
      "Check that tags close in the right order."
     ],
     [
      "3",
      "Pick the list type by whether order matters."
     ]
    ]
   },
   {
    "t": "handTrace",
    "title": "Your turn",
    "prompt": "Answer ul or ol.",
    "cols": [
     "case",
     "your answer"
    ],
    "given": [
     [
      "steps in order",
      "?"
     ],
     [
      "a shopping list in any order",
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
     "ol",
     "ul"
    ]
   }
  ],
  11
 ],
 "cascade": [
  [
   {
    "t": "p",
    "text": "**The question this lesson answers.** Two rules set different colours on one element. Which colour appears?"
   },
   0,
   {
    "t": "p",
    "text": "**Why it works this way.** A rule aimed at one particular element says more about what the author meant than a rule for every element of a kind, so it wins."
   },
   1,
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
    "text": "**Inline, then id, then class, then tag; ties go to the later rule.**"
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
      "List every rule that matches."
     ],
     [
      "2",
      "Compare their specificity."
     ],
     [
      "3",
      "On a tie, take the later one."
     ],
     [
      "4",
      "An inline style beats these."
     ]
    ]
   },
   {
    "t": "handTrace",
    "title": "Your turn",
    "prompt": "Which wins?",
    "cols": [
     "case",
     "your answer"
    ],
    "given": [
     [
      "#a against .b",
      "?"
     ],
     [
      ".b against p",
      "?"
     ],
     [
      "two .b rules",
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
     "#a",
     ".b",
     "later"
    ]
   }
  ],
  12
 ],
 "attr": [
  [
   {
    "t": "p",
    "text": "**The question this lesson answers.** How can a rule choose elements by part of an attribute's text?"
   },
   0,
   1,
   {
    "t": "p",
    "text": "**Why it works this way.** Attributes carry structured text, so selectors offer several ways to compare it."
   },
   2,
   3,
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
    "text": "`~=` is a word; `^=` starts; `$=` ends; `*=` anywhere."
   },
   {
    "t": "handTrace",
    "title": "Your turn",
    "prompt": "Write the operator.",
    "cols": [
     "case",
     "your answer"
    ],
    "given": [
     [
      "whole word in a list",
      "?"
     ],
     [
      "starts with",
      "?"
     ],
     [
      "contains anywhere",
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
     "~=",
     "^=",
     "*="
    ]
   }
  ],
  10
 ],
 "validity": [
  [
   {
    "t": "p",
    "text": "**The question this lesson answers.** When exactly does a field count as valid, while the user is still typing?"
   },
   0,
   1,
   2,
   {
    "t": "p",
    "text": "**Why it works this way.** The browser tests the constraints on every change, so the style can guide the user before anything is sent."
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
    "text": "**Empty is a problem only when required.**"
   },
   {
    "t": "handTrace",
    "title": "Your turn",
    "prompt": "Answer valid or invalid.",
    "cols": [
     "case",
     "your answer"
    ],
    "given": [
     [
      "empty, not required",
      "?"
     ],
     [
      "empty, required",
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
     "valid",
     "invalid"
    ]
   }
  ],
  12
 ],
 "html5": [
  [
   {
    "t": "p",
    "text": "**The question this lesson answers.** The browser, your script and the server can all check a form. In which order, and which can be trusted?"
   },
   0,
   {
    "t": "p",
    "text": "**Why it works this way.** Checks in the browser give quick feedback, but a request can be sent without the browser, so only the server check protects the data."
   },
   1,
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
    "text": "**Browser first, script second, server always.**"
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
      "Check the attributes."
     ],
     [
      "2",
      "Then the submit script."
     ],
     [
      "3",
      "Then the server."
     ]
    ]
   },
   {
    "t": "handTrace",
    "title": "Your turn",
    "prompt": "Answer browser or server.",
    "cols": [
     "case",
     "your answer"
    ],
    "given": [
     [
      "can be skipped by a custom request",
      "?"
     ],
     [
      "must always check",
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
     "browser",
     "server"
    ]
   }
  ],
  9
 ],
 "jsout": [
  [
   {
    "t": "p",
    "text": "**The question this lesson answers.** A script produces text. Where does the user, or the developer, see it?"
   },
   0,
   1,
   2,
   {
    "t": "p",
    "text": "**Why it works this way.** Pages, pop-ups and the developer console serve different readers, so each has its own command."
   },
   3,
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
    "text": "**alert pops up, console logs, innerHTML shows on the page.**"
   },
   {
    "t": "handTrace",
    "title": "Your turn",
    "prompt": "Answer dialog, console or page.",
    "cols": [
     "case",
     "your answer"
    ],
    "given": [
     [
      "alert",
      "?"
     ],
     [
      "console.log",
      "?"
     ],
     [
      "innerHTML",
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
     "dialog",
     "console",
     "page"
    ]
   }
  ],
  10
 ],
 "json": [
  [
   {
    "t": "p",
    "text": "**The question this lesson answers.** Why does one stray quote make a whole response unreadable?"
   },
   0,
   1,
   {
    "t": "p",
    "text": "**Why it works this way.** Programs read JSON mechanically; allowing only one spelling means every language reads it the same way."
   },
   {
    "t": "player",
    "title": "Text that looks like a number",
    "frames": [
     {
      "state": {
       "code": "const o = JSON.parse('{\"n\":\"5\"}');\no.n + 1",
       "lang": "javascript",
       "out": "51"
      },
      "caption": "`n` was quoted, so it is a string and `+` joins."
     },
     {
      "state": {
       "code": "const o = JSON.parse('{\"n\":\"5\"}');\nNumber(o.n) + 1",
       "lang": "javascript",
       "out": "6"
      },
      "caption": "Convert first to add numbers."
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
   {
    "t": "co",
    "kind": "remember",
    "title": "Memory line",
    "text": "**Double quotes, no trailing commas.**"
   },
   {
    "t": "handTrace",
    "title": "Your turn",
    "prompt": "Answer ok or error.",
    "cols": [
     "case",
     "your answer"
    ],
    "given": [
     [
      "{\"a\":1}",
      "?"
     ],
     [
      "{'a':1}",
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
     "ok",
     "error"
    ]
   }
  ],
  11
 ],
 "dom": [
  [
   {
    "t": "p",
    "text": "**The question this lesson answers.** How does a script change a page that has already loaded, without loading it again?"
   },
   0,
   1,
   {
    "t": "p",
    "text": "**Why it works this way.** The browser keeps the page as a tree of objects; changing an object changes what is drawn."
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
   12,
   13,
   {
    "t": "co",
    "kind": "remember",
    "title": "Memory line",
    "text": "**Change the tree and the screen follows.**"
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
      "Find the element."
     ],
     [
      "2",
      "Read or change it."
     ],
     [
      "3",
      "For new data, request it in the background and update part of the tree."
     ]
    ]
   },
   {
    "t": "handTrace",
    "title": "Your turn",
    "prompt": "Answer live or static.",
    "cols": [
     "case",
     "your answer"
    ],
    "given": [
     [
      "getElementsByTagName",
      "?"
     ],
     [
      "querySelectorAll",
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
     "live",
     "static"
    ]
   }
  ],
  14
 ]
});

/* One more trap per lesson: a tricky worked example before the memory line. */
(function(E){APP.topics["frontend"].sections.forEach(function(s){var x=E[s.id];if(!x)return;var at=s.core.findIndex(function(b){return b.title==="Memory line"});
 s.core.splice(at<0?s.core.length:at,0,x)})})({
 "cascade": {
  "t": "ex",
  "level": "tricky",
  "title": "Order in the class attribute",
  "problem": "CSS has `.a {color: red}` then `.b {color: blue}`. An element has `class=\"b a\"`. What colour is it?",
  "asked": "A colour.",
  "idea": "Equal strength is settled by order in the style sheet.",
  "steps": [
   "Both selectors are single classes.",
   "`.b` is written later in the CSS.",
   "The order inside `class` does not matter."
  ],
  "answer": "Blue.",
  "mistake": "Answering red because `a` is written last on the element."
 },
 "html5": {
  "t": "ex",
  "level": "tricky",
  "title": "A check that never runs",
  "problem": "A form field has `required`. A program posts to the server directly, without the browser. Is the field still enforced?",
  "asked": "Yes or no.",
  "idea": "HTML attributes act only in a browser.",
  "steps": [
   "No page is loaded.",
   "No attribute is read.",
   "Only the server's own check applies."
  ],
  "answer": "No.",
  "mistake": "Relying on `required` to protect the data."
 },
 "dom": {
  "t": "ex",
  "level": "tricky",
  "title": "A list that does not grow",
  "problem": "`const items = document.querySelectorAll(\"li\")` finds 2 items. A third `li` is then added. What is `items.length`?",
  "asked": "A number.",
  "idea": "This method returns a fixed snapshot.",
  "steps": [
   "The list was made when there were 2 items.",
   "It is not updated afterwards."
  ],
  "answer": "$2$",
  "mistake": "Treating it like the live list from `getElementsByTagName`."
 }
});

/* Skip-ahead questions: one per lesson that had none. */
(function(Q){APP.topics["frontend"].sections.forEach(function(s){if(Q[s.id]&&!s.diagnostic)s.diagnostic=Q[s.id]})})({
 "cascade": {
  "id": "frontend-skip-cascade",
  "concept": "css-cascade",
  "stem": "An element matches `#x {color: red}` and `.y {color: blue}`. Its colour is",
  "tag": "[ADDED]",
  "diff": "medium",
  "explain": "An id selector is more specific than a class selector.",
  "hints": [
   "Compare the strength of the selectors."
  ],
  "options": [
   "blue",
   "red",
   "black"
  ],
  "key": "B",
  "type": "MCQ"
 },
 "attr": {
  "id": "frontend-skip-attr",
  "concept": "attr-selectors",
  "stem": "Which selector matches `class=\"btn big\"` by the whole word `big`?",
  "tag": "[ADDED]",
  "diff": "medium",
  "explain": "`~=` matches one whole word in a space-separated list.",
  "hints": [
   "Which operator looks for a word?"
  ],
  "options": [
   "`[class^=big]`",
   "`[class=big]`",
   "`[class~=big]`"
  ],
  "key": "C",
  "type": "MCQ"
 },
 "validity": {
  "id": "frontend-skip-validity",
  "concept": "form-validation",
  "stem": "An empty input with no `required` attribute matches",
  "tag": "[ADDED]",
  "diff": "medium",
  "explain": "No constraint is broken, so it is valid.",
  "hints": [
   "Is any rule broken?"
  ],
  "options": [
   "`:valid`",
   "`:invalid`",
   "neither"
  ],
  "key": "A",
  "type": "MCQ"
 },
 "html5": {
  "id": "frontend-skip-html5",
  "concept": "form-validation",
  "stem": "Which check still protects data when the browser is bypassed?",
  "tag": "[ADDED]",
  "diff": "medium",
  "explain": "Only server code runs for every request.",
  "hints": [
   "What runs without a browser?"
  ],
  "options": [
   "the `required` attribute",
   "a check in the server view",
   "a submit handler in JavaScript"
  ],
  "key": "B",
  "type": "MCQ"
 },
 "jsout": {
  "id": "frontend-skip-jsout",
  "concept": "js-output",
  "stem": "`console.log(\"hi\")` shows its text",
  "tag": "[ADDED]",
  "diff": "medium",
  "explain": "It writes to the developer tools.",
  "hints": [
   "Who is the console for?"
  ],
  "options": [
   "in a pop-up box",
   "on the page",
   "in the developer console"
  ],
  "key": "C",
  "type": "MCQ"
 },
 "json": {
  "id": "frontend-skip-json",
  "concept": "json-syntax",
  "stem": "Which is valid JSON?",
  "tag": "[ADDED]",
  "diff": "medium",
  "explain": "Keys need double quotes.",
  "hints": [
   "Check the quotes on the key."
  ],
  "options": [
   "`{\"a\": 1}`",
   "`{a: 1}`",
   "`{'a': 1}`"
  ],
  "key": "A",
  "type": "MCQ"
 },
 "dom": {
  "id": "frontend-skip-dom",
  "concept": "dom-live",
  "stem": "Which result updates by itself when matching elements are added?",
  "tag": "[ADDED]",
  "diff": "medium",
  "explain": "`getElementsByTagName` returns a live collection.",
  "hints": [
   "One is live and one is a snapshot."
  ],
  "options": [
   "`querySelectorAll`",
   "`getElementsByTagName`",
   "neither of them"
  ],
  "key": "B",
  "type": "MCQ"
 }
});

/* Tips and tricks boxes. */
(function(T){APP.topics["frontend"].sections.forEach(function(s){if(!T[s.id])return;
  var at=s.core.findIndex(function(b){return b.title==="Memory line"||(b.t==="co"&&b.kind==="remember")});if(at<0)at=s.core.length;
  s.core.splice(at,0,T[s.id])})})({
 "cascade": {
  "t": "co",
  "kind": "tip",
  "title": "Tips and tricks",
  "text": "- Count ids, then classes, then tags. Compare the counts from left to right.\n- Source order matters only when specificity is exactly equal.\n- Properties are decided one by one, so one element can take colour from one rule and size from another."
 },
 "html5": {
  "t": "co",
  "kind": "tip",
  "title": "Tips and tricks",
  "text": "- Check in order: HTML5 attributes first, then JavaScript, then the server.\n- A `pattern` must match the whole value, not just a part of it.\n- An empty optional field is not checked against `pattern`."
 },
 "dom": {
  "t": "co",
  "kind": "tip",
  "title": "Tips and tricks",
  "text": "- `getElementsBy...` collections update themselves; the result of `querySelectorAll` is a snapshot.\n- Trace the script line by line and redraw the small tree after each change.\n- AJAX updates part of a page without reloading all of it."
 }
});

/* Everyday pictures for the idea. */
(function(A){APP.topics["frontend"].sections.forEach(function(s){if(A[s.id])s.core.splice(1,0,A[s.id])})})({
 "cascade": {
  "t": "co",
  "kind": "analogy",
  "title": "Picture it",
  "text": "Instructions from a school, a teacher and a note on your own desk: the more specific instruction wins."
 },
 "html5": {
  "t": "co",
  "kind": "analogy",
  "title": "Picture it",
  "text": "A form with boxes marked \"required\": the clerk hands it back before it ever reaches the office."
 },
 "dom": {
  "t": "co",
  "kind": "analogy",
  "title": "Picture it",
  "text": "A family tree on a whiteboard: scripts add, remove and rewrite names, and the room sees the change at once."
 }
});

/* A diagram for each lesson that had none. */
(function(F){APP.topics["frontend"].sections.forEach(function(s){if(F[s.id])s.core.splice(2,0,F[s.id])})})({
 "html": {
  "t": "flow",
  "caption": "How a page is put together",
  "W": 360,
  "H": 254,
  "alt": "How a page is put together: html element, then head: title and links, then body: what is shown, then script runs against the body",
  "nodes": [
   {
    "id": "n0",
    "text": "html element",
    "x": 180,
    "y": 28,
    "w": 320,
    "h": 42,
    "kind": "start"
   },
   {
    "id": "n1",
    "text": "head: title and links",
    "x": 180,
    "y": 94,
    "w": 320,
    "h": 42,
    "kind": "step"
   },
   {
    "id": "n2",
    "text": "body: what is shown",
    "x": 180,
    "y": 160,
    "w": 320,
    "h": 42,
    "kind": "step"
   },
   {
    "id": "n3",
    "text": "script runs against the body",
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
 "cascade": {
  "t": "flow",
  "caption": "Which rule wins",
  "W": 360,
  "H": 254,
  "alt": "Which rule wins: find every rule that matches, then inline style beats the rest, then then compare ids, classes, tags, then a tie goes to the later rule",
  "nodes": [
   {
    "id": "n0",
    "text": "find every rule that matches",
    "x": 180,
    "y": 28,
    "w": 320,
    "h": 42,
    "kind": "start"
   },
   {
    "id": "n1",
    "text": "inline style beats the rest",
    "x": 180,
    "y": 94,
    "w": 320,
    "h": 42,
    "kind": "step"
   },
   {
    "id": "n2",
    "text": "then compare ids, classes, tags",
    "x": 180,
    "y": 160,
    "w": 320,
    "h": 42,
    "kind": "step"
   },
   {
    "id": "n3",
    "text": "a tie goes to the later rule",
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
 "attr": {
  "t": "flow",
  "caption": "Reading an attribute selector",
  "W": 360,
  "H": 254,
  "alt": "Reading an attribute selector: pick elements with the attribute, then read the operator, then compare the attribute value, then style the elements that pass",
  "nodes": [
   {
    "id": "n0",
    "text": "pick elements with the attribute",
    "x": 180,
    "y": 28,
    "w": 320,
    "h": 42,
    "kind": "start"
   },
   {
    "id": "n1",
    "text": "read the operator",
    "x": 180,
    "y": 94,
    "w": 320,
    "h": 42,
    "kind": "step"
   },
   {
    "id": "n2",
    "text": "compare the attribute value",
    "x": 180,
    "y": 160,
    "w": 320,
    "h": 42,
    "kind": "step"
   },
   {
    "id": "n3",
    "text": "style the elements that pass",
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
 "jsout": {
  "t": "flow",
  "caption": "Where output goes",
  "W": 360,
  "H": 254,
  "alt": "Where output goes: script runs, then console.log: developer console, then alert: pop-up box, then innerHTML: inside the page",
  "nodes": [
   {
    "id": "n0",
    "text": "script runs",
    "x": 180,
    "y": 28,
    "w": 320,
    "h": 42,
    "kind": "start"
   },
   {
    "id": "n1",
    "text": "console.log: developer console",
    "x": 180,
    "y": 94,
    "w": 320,
    "h": 42,
    "kind": "step"
   },
   {
    "id": "n2",
    "text": "alert: pop-up box",
    "x": 180,
    "y": 160,
    "w": 320,
    "h": 42,
    "kind": "step"
   },
   {
    "id": "n3",
    "text": "innerHTML: inside the page",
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
 "dom": {
  "t": "flow",
  "caption": "A script changes the page",
  "W": 360,
  "H": 254,
  "alt": "A script changes the page: HTML is parsed into a tree, then script selects a node, then script changes the node, then the browser redraws the page",
  "nodes": [
   {
    "id": "n0",
    "text": "HTML is parsed into a tree",
    "x": 180,
    "y": 28,
    "w": 320,
    "h": 42,
    "kind": "start"
   },
   {
    "id": "n1",
    "text": "script selects a node",
    "x": 180,
    "y": 94,
    "w": 320,
    "h": 42,
    "kind": "step"
   },
   {
    "id": "n2",
    "text": "script changes the node",
    "x": 180,
    "y": 160,
    "w": 320,
    "h": 42,
    "kind": "step"
   },
   {
    "id": "n3",
    "text": "the browser redraws the page",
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
var P={"attr":[15,[0,1,2,3,4,5,11,12,9,10,6,7,8,13,14]],"validity":[16,[0,1,2,3,4,5,6,10,11,7,8,9,12,13,14,15]]};
Object.keys(P).forEach(function(id){var s=sec(id),old=s.core;if(old.length!==P[id][0])throw new Error("lesson "+id+" changed: "+old.length+" blocks");s.core=P[id][1].map(function(i){return old[i]})});
sec("jsout").needs=["rf-js"];
sec("json").needs=["rf-js"];
sec("dom").needs=["rf-js"];
sec("html5").needs=["rf-js"];
t.prereqs=(t.prereqs||[]).concat(["rf-js", "rf-mvc-ui"]);
(function(s){var at=s.core.findIndex(function(b){return b.t==="code"&&/preventDefault|addEventListener/.test(b.src)});var tip=s.deep.findIndex(function(b){return /onsubmit/.test(b.text||"")});if(at<0||tip<0)throw new Error("html5 lesson changed");s.core.splice(at,0,s.deep.splice(tip,1)[0])})(sec("html5"));
})(APP.topics["frontend"]);
