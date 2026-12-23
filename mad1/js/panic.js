/* 24h Panic (#panic): the night-before view, built from the same topic files, past questions and backtest as the
 * rest of the site. Loaded on demand with js/data/backtest.js (see app.js), never at boot.
 * Reference cards and "when this breaks" cards: every behaviour is run by tests/assertions_panic.py (Flask, Jinja2,
 * SQLAlchemy, SQLite) and the CSS ones against the browser's cascade by tests/panic_test.js.
 * Spoiler rule: the latest paper's questions are not put in the page until the reader unlocks its sprint. */
(function(){
"use strict";
var A=window.APP,esc=A.esc,el=A.el,$=A.$,$$=A.$$;
var EXAM="q2",SHARE=0.8,PAPERS=3;
var unlocked=false;   /* memory only: a reload locks the latest paper again */

/* ---------- reference content ---------- */
var STATUS=[
 [200,"OK","default for a returned string or dict"],[201,"Created","a POST made a new resource"],[204,"No Content","success with an empty body"],
 [301,"Moved Permanently","permanent redirect"],[302,"Found","what `redirect()` sends by default"],[304,"Not Modified","cached copy is still good"],
 [308,"Permanent Redirect","`/x` sent to a route declared `/x/`"],[400,"Bad Request","missing `request.form[...]` or `request.args[...]` key"],
 [401,"Unauthorized","not signed in"],[403,"Forbidden","signed in, not allowed"],[404,"Not Found","no rule matches the path"],
 [405,"Method Not Allowed","path matches, method does not"],[415,"Unsupported Media Type","`request.get_json()` without a JSON content type"],
 [500,"Internal Server Error","the view crashed or returned `None`"]];
/* one card per topic: [syntax, what it does] */
var CARDS=[
 {topic:"flask-core",title:"Flask routes and requests",rows:[
  ["@app.route(\"/u/<int:id>\", methods=[\"GET\",\"POST\"])","default methods are GET only; `int` rejects `-1` and `abc` with 404"],
  ["url_for(\"show\", id=3, q=\"a\")","function name, not path; extra names become `?q=a`"],
  ["return body, 201","a tuple sets the status"],
  ["return redirect(url_for(\"home\"))","302 unless you pass a code"],
  ["abort(404)","stops the view; `@app.errorhandler(404)` writes the page"],
  ["request.args / request.form","query string / submitted form body"]]},
 {topic:"db-sql",title:"SQLAlchemy and SQL",rows:[
  ["db.session.add(u); db.session.commit()","nothing is permanent before `commit()`"],
  ["User.query.filter_by(name=\"a\").first()","keywords, equality only; `None` if no row"],
  ["User.query.filter(User.age > 18, User.name == \"a\").all()","expressions; a comma means SQL AND"],
  ["User.name.like(\"a%\")","`%` is any run of characters; SQLite ignores ASCII case"],
  ["db.ForeignKey(\"user.id\")","table name and column, in quotes"],
  ["WHERE → GROUP BY → HAVING → ORDER BY","WHERE filters rows, HAVING filters groups"]]},
 {topic:"rest-api",title:"REST and Flask-RESTful",rows:[
  ["class R(Resource): def get(self, id)","one method per HTTP verb; a missing verb is 405"],
  ["api.add_resource(R, \"/r/<int:id>\")","URL placeholders arrive as method arguments"],
  ["return {\"a\": 1}, 201","dict becomes JSON; second item is the status"],
  ["parser.add_argument(\"n\", type=int, required=True)","missing or bad value gives 400"],
  ["@marshal_with(fields)","keeps only the listed fields"],
  ["curl -X PUT URL --json '{...}'","`--json` sets the JSON headers and sends a body"]]},
 {topic:"sys-perf",title:"Performance formulas",fromData:true,rows:[]},
 {topic:"frontend",title:"HTML, CSS and JavaScript",rows:[
  ["inline > #id > .class [attr] :pseudo > element","compare counts left to right; ties go to the later rule"],
  ["[id~=a]  [id|=a]  [id^=a]  [id*=a]","whole word / `a` or `a-…` / starts with / contains"],
  ["required minlength maxlength type","the browser checks these before submit"],
  ["document.getElementsByClassName(\"x\")","a live collection: it grows with the page"],
  ["JSON.parse(text)","keys and strings need double quotes"]]},
 {topic:"templating",title:"Jinja2 and templates",rows:[
  ["{{ x }}  {% if %}…{% endif %}  {# note #}","print / logic / comment"],
  ["{% extends \"base.html\" %}","first tag of the child; only its blocks are used"],
  ["{% block body %}{{ super() }}{% endblock %}","override a block and keep the parent's content"],
  ["{{ x|safe }}","switches HTML escaping off for `x`"],
  ["{% set ns = namespace(n=0) %}","the way to change a value inside a loop"],
  ["Template(\"$a\").safe_substitute()","`string.Template`: `$` names, not `{{ }}`"]]},
 {topic:"python-fund",title:"Decorators and logging",rows:[
  ["@a over @b over def f","same as `f = a(b(f))`: bottom applies first, `a` runs outermost"],
  ["def wrap(*args, **kwargs)","return the original's result, or the caller gets `None`"],
  ["logging.basicConfig(level=logging.INFO)","shows INFO and above; the default is WARNING"],
  ["DEBUG < INFO < WARNING < ERROR < CRITICAL","levels in order"],
  ["sys.argv[1]","always a string"]]},
 {topic:"web-arch",title:"Web architecture",rows:[
  ["DNS → request → response → render","order of one page visit"],
  ["HTTP is stateless","a cookie, sent back by the browser, carries identity"],
  ["SSR / CSR","server builds the HTML / browser builds it with JavaScript"],
  ["Scale up / scale out","bigger machine / more machines"],
  ["IaaS / PaaS / SaaS","machines / platform for your code / finished software"]]}];
/* "when this breaks": what people assume, what really happens, and code that shows it */
var GROUPS=[["status","HTTP status traps"],["request","args against form"],["jinja","Jinja2 escaping and inheritance"],["orm","SQLAlchemy sessions and loading"],["css","CSS specificity"]];
var BREAKS=[
 {id:"method-405",g:"status",topic:"flask-core",title:"POST-only route opened in a browser",bad:"The view runs, so its `abort(404)` answers.",good:"405. The method is checked first and the view never runs.",code:"@app.route(\"/s\", methods=[\"POST\"])\ndef s(): abort(404)\n# GET /s  -> 405"},
 {id:"handler-200",g:"status",topic:"flask-core",title:"Error handler returns plain text",bad:"The response is still 404.",good:"A bare string means 200. Return the code with it.",code:"@app.errorhandler(404)\ndef gone(e): return \"gone\"        # 200\n# return \"gone\", 404            # 404"},
 {id:"slash",g:"status",topic:"flask-core",title:"Trailing slash",bad:"`/a` and `/a/` are the same route.",good:"Rule `/a/`: visiting `/a` redirects (308). Rule `/b`: visiting `/b/` is 404.",code:"@app.route(\"/a/\")  # GET /a  -> 308\n@app.route(\"/b\")   # GET /b/ -> 404"},
 {id:"return-none",g:"status",topic:"flask-core",title:"View returns nothing",bad:"An empty 200 page.",good:"500. `None` and a bare int are not valid responses.",code:"def v(): print(\"hi\")     # 500\ndef n(): return 5         # 500"},
 {id:"missing-key",g:"request",topic:"flask-core",title:"Missing key: [ ] against .get",bad:"Both give `None`.",good:"`[\"x\"]` answers 400. `.get(\"x\")` gives `None`, or your default.",code:"request.form[\"x\"]          # 400 if missing\nrequest.args.get(\"x\", \"0\") # \"0\" if missing"},
 {id:"args-form",g:"request",topic:"flask-core",title:"Reading POST data from args",bad:"`request.args` holds the submitted fields.",good:"`args` is only the query string. A form body is in `form`. One POST can fill both.",code:"# POST /p?q=1  body: name=Asha\nrequest.args.get(\"name\")  # None\nrequest.form.get(\"name\")  # 'Asha'\nrequest.args.get(\"q\")     # '1'"},
 {id:"get-json",g:"request",topic:"rest-api",title:"JSON body without the header",bad:"`get_json()` parses any JSON-looking body.",good:"Without a JSON content type it answers 415; `silent=True` gives `None`.",code:"request.get_json()             # 415\nrequest.get_json(silent=True)  # None"},
 {id:"autoescape",g:"jinja",topic:"templating",title:"Autoescaping depends on who renders",bad:"Jinja2 always escapes HTML.",good:"Flask escapes `.html` templates and `render_template_string`. A bare `jinja2.Template` does not, and `|safe` turns it off.",code:"render_template_string(\"{{ x }}\", x=\"<b>\")  # &lt;b&gt;\nTemplate(\"{{ x }}\").render(x=\"<b>\")         # <b>\n# {{ x|safe }}                              # <b>"},
 {id:"outside-block",g:"jinja",topic:"templating",title:"Child text outside a block",bad:"It is added to the parent page.",good:"It is dropped. Only blocks fill the parent; an untouched block keeps the parent's content.",code:"{% extends \"base.html\" %}\nTHIS TEXT NEVER SHOWS\n{% block a %}child{% endblock %}"},
 {id:"loop-set",g:"jinja",topic:"templating",title:"{% set %} inside a loop",bad:"The last value is kept after the loop.",good:"The outer value is unchanged. Use `namespace()`.",code:"{% set n = 0 %}\n{% for i in [1,2] %}{% set n = i %}{% endfor %}\n{{ n }}   {# 0 #}"},
 {id:"undefined",g:"jinja",topic:"templating",title:"Misspelt template variable",bad:"Rendering raises an error.",good:"By default an undefined name prints as nothing.",code:"render_template_string(\"[{{ nmae }}]\", name=\"A\")  # []"},
 {id:"flush-commit",g:"orm",topic:"db-sql",title:"flush() is not commit()",bad:"After `flush()` the row is saved.",good:"`flush()` sends the INSERT and fills `id`, inside the open transaction. `rollback()` removes it; only `commit()` keeps it.",code:"db.session.add(u)   # u.id is None\ndb.session.flush()  # u.id set, not permanent\ndb.session.commit() # permanent"},
 {id:"autoflush",g:"orm",topic:"db-sql",title:"A query flushes for you",bad:"An added, uncommitted object is invisible to a query in the same session.",good:"Autoflush writes it first, so the query finds it. Another connection still does not.",code:"db.session.add(User(name=\"a\"))\nUser.query.count()   # counts the new one"},
 {id:"after-error",g:"orm",topic:"db-sql",title:"Using the session after a failed commit",bad:"The next query simply works.",good:"It raises `PendingRollbackError` until you call `rollback()`.",code:"try: db.session.commit()      # IntegrityError\nexcept IntegrityError:\n    db.session.rollback()     # required"},
 {id:"lazy-detached",g:"orm",topic:"db-sql",title:"Lazy relationship after the session closes",bad:"`user.posts` was loaded with the user.",good:"By default it loads on first access. On a detached object that raises `DetachedInstanceError`.",code:"u = db.session.get(User, 1)\ndb.session.close()\nu.posts     # DetachedInstanceError"},
 {id:"lazy-n1",g:"orm",topic:"db-sql",title:"One query becomes many",bad:"Looping over users and their posts is one query.",good:"One for the users, then one more for each user's posts (N+1).",code:"for u in User.query.all():   # 1 query\n    len(u.posts)             # +1 each"},
 {id:"css-id",g:"css",topic:"frontend",title:"Many classes against one id",bad:"Enough classes beat an id.",good:"One id beats any number of classes.",css:{html:"<p id=\"t\" class=\"a b c\">x</p>",rules:"#t{color:rgb(1,0,0)} p.a.b.c{color:rgb(2,0,0)}",want:"rgb(1, 0, 0)"},code:"#t       { color: red }   /* wins */\np.a.b.c  { color: blue }"},
 {id:"css-order",g:"css",topic:"frontend",title:"Equal specificity",bad:"The first rule, or the first class in `class=`, wins.",good:"The rule written later wins. Order inside `class=` does not matter.",css:{html:"<p class=\"b a\">x</p>",rules:".a{color:rgb(1,0,0)} .b{color:rgb(2,0,0)}",want:"rgb(2, 0, 0)"},code:".a { color: red }\n.b { color: blue }   /* wins for class=\"b a\" */"},
 {id:"css-inline",g:"css",topic:"frontend",title:"Inline style and !important",bad:"An id selector beats `style=`.",good:"Inline beats selectors. Only `!important` in a rule beats a normal inline style.",css:{html:"<p id=\"t\" style=\"color:rgb(3,0,0)\">x</p>",rules:"#t{color:rgb(1,0,0)} p{color:rgb(2,0,0)!important}",want:"rgb(2, 0, 0)"},code:"<p id=\"t\" style=\"color:green\">\n#t { color: red }\np  { color: blue !important }  /* wins */"},
 {id:"css-inherit",g:"css",topic:"frontend",title:"Inherited colour is weakest",bad:"A parent's id rule beats the child's element rule.",good:"Any rule that matches the child beats what it inherits.",css:{html:"<div id=\"d\"><p>x</p></div>",rules:"#d{color:rgb(1,0,0)} p{color:rgb(2,0,0)}",want:"rgb(2, 0, 0)"},code:"#d { color: red }\np  { color: blue }   /* the <p> is blue */"}];
A.panicRef={status:STATUS,cards:CARDS,groups:GROUPS,breaks:BREAKS};

/* ---------- ranking from the real past questions ---------- */
function ranked(){
  var C=A.countsFor(EXAM).topics,list=A.examTopics(EXAM).filter(function(m){return !m.fixture&&A.isReady(m)&&C[m.id]})
    .map(function(m){return {m:m,marks:C[m.id].marks,n:C[m.id].pyqs}}).sort(function(a,b){return b.marks-a.marks||b.n-a.n});
  var total=list.reduce(function(a,x){return a+x.marks},0),run=0;
  list.forEach(function(x){x.top=run<SHARE*total;run+=x.marks;x.cum=run;x.total=total});
  return list;
}
A.panicRanked=ranked;
function recentPapers(){
  var by={};A.allPyqs(EXAM,"exam").forEach(function(q){(by[q.paper]=by[q.paper]||[]).push(q)});
  return Object.keys(by).sort(function(a,b){return A.paperTime(b)-A.paperTime(a)}).slice(0,PAPERS).map(function(p,i){
    return {paper:p,latest:i===0,q:by[p].sort(function(a,b){return (+a.qno||0)-(+b.qno||0)})};
  });
}
function pc(a,b){return b?Math.round(1000*a/b)/10:0}

/* ---------- sections ---------- */
function topHTML(){
  var R=ranked(),top=R.filter(function(x){return x.top}),rest=R.filter(function(x){return !x.top});
  if(!top.length)return '<p class="mute">No past questions are loaded.</p>';
  var last=top[top.length-1],B=A.backtest;
  function lesson(id){
    var cm=A.conceptMarks(id,EXAM),k=Object.keys(cm).sort(function(a,b){return cm[b].marks-cm[a].marks});
    for(var i=0;i<k.length;i++){var s=A.sectionsOf(id).filter(function(x){return (x.concepts||[]).indexOf(k[i])>=0}).sort(function(a,b){return a.concepts.length-b.concepts.length})[0];if(s)return {s:s,mk:cm[k[i]].marks}}
    return null;
  }
  return '<p class="sub"><b data-pn="share">'+top.length+" topics hold "+A.fmt(last.cum)+" of "+A.fmt(last.total)+" marks ("+pc(last.cum,last.total)+"%)</b> across the "+esc(A.examLabel(EXAM))+" papers on this site. This ranks what was asked before; it does not predict your paper.</p>"
    +'<ol class="pn-top">'+top.map(function(x,i){var id=x.m.id,l=lesson(id),lm=B?B.items.filter(function(it){return it.topicId===id}).reduce(function(a,it){return a+it.marks},0):0;
      return '<li data-topic="'+id+'" data-marks="'+x.marks+'" style="--tc:'+A.topicColor(id)+'"><div class="pn-th"><span class="pn-rank">'+(i+1)+"</span><b>"+esc(x.m.name)+'</b><span class="pill">'+A.fmt(x.marks)+" marks · "+pc(x.marks,x.total)+"%</span></div>"
        +'<div class="pn-bar" aria-hidden="true"><i style="width:'+pc(x.marks,R[0].marks)+'%"></i></div>'
        +"<small>"+x.n+" past questions · "+A.fmt(lm)+" marks on the latest paper · running total "+pc(x.cum,x.total)+"%</small>"
        +'<div class="pn-links"><a href="#topic/'+id+'">Notes</a><a href="#topic/'+id+'/pyqs">PYQs</a><a href="#topic/'+id+'/revise">Revise</a>'
        +(l?'<a href="#topic/'+id+"/lesson/"+esc(l.s.id)+'">Biggest idea: '+A.inline(l.s.title)+" ("+A.fmt(l.mk)+" marks)</a>":"")+"</div></li>"}).join("")+"</ol>"
    +(rest.length?'<p class="sub pn-rest">If time is left: '+rest.map(function(x){return '<a href="#topic/'+x.m.id+'/revise">'+esc(x.m.short)+"</a> ("+A.fmt(x.marks)+" marks)"}).join(", ")+".</p>":"");
}
function papersHTML(){
  var S=A.load();
  return '<p class="sub">Sit them newest first, or keep the latest one unseen until the end.</p><ul class="pn-papers">'+recentPapers().map(function(p){
    var mk=p.q.reduce(function(a,q){return a+(+q.marks||0)},0),ok=p.q.filter(function(q){var a=S.ans[q.uid];return a&&a.ok}).length,locked=p.latest&&!unlocked;
    return '<li data-paper="'+esc(p.paper)+'"'+(p.latest?' data-latest-paper':"")+"><b>"+esc(p.paper)+(p.latest?' <span class="pill">latest</span>':"")+"</b><small>"+p.q.length+" questions · "+A.fmt(mk)+" marks"+(locked?" · locked":" · "+ok+" solved")+"</small>"
      +(locked?'<button type="button" class="btn sm ghost" data-unlock>Unlock latest paper</button>':'<a class="btn sm" href="#panic/paper/'+encodeURIComponent(p.paper)+'">Start sprint</a>')+"</li>"}).join("")
    +'</ul><p class="pn-small">The lock covers this page and <a href="#proof">PYQ Proof</a>. Topic pages, search and the timed paper include the latest paper too.</p>';
}
function stripHTML(){
  return '<div class="pn-cards"><div class="pn-card pn-status"><h3 class="h3">Status codes</h3>'+A.rawTable(["Code","Name","When"],STATUS.map(function(s){return ["<b>"+s[0]+"</b>",esc(s[1]),A.inline(s[2])]}),"pn-t")+"</div>"
    +ranked().map(function(x){var c=CARDS.filter(function(k){return k.topic===x.m.id})[0];if(!c)return "";
      var body;
      if(c.fromData){var f=((A.topics[c.topic]||{}).remember||{}).formulas||[];body='<dl class="pn-ref">'+f.map(function(r){return "<div><dt>$"+esc(r.tex)+"$</dt><dd>"+A.inline(r.means||"")+"</dd></div>"}).join("")+"</dl>"}
      else body='<dl class="pn-ref">'+c.rows.map(function(r){return "<div><dt><code>"+esc(r[0])+"</code></dt><dd>"+A.inline(r[1])+"</dd></div>"}).join("")+"</dl>";
      return '<div class="pn-card" data-card="'+c.topic+'" style="--tc:'+A.topicColor(c.topic)+'"><h3 class="h3"><a href="#topic/'+c.topic+'/revise">'+esc(c.title)+"</a></h3>"+body+"</div>"}).join("")+"</div>";
}
function breakCard(b){
  var c=el("article","pn-break");c.id="pn-b-"+b.id;c.dataset.break=b.id;
  c.innerHTML='<div class="pn-bh"><h4>'+esc(b.title)+'</h4></div><p class="pn-bad"><span>You expect</span> '+A.inline(b.bad)+'</p><p class="pn-good"><span>What happens</span> '+A.inline(b.good)+"</p>"+A.codeHTML(b.code,b.g==="css"?"css":b.g==="jinja"&&/^\{/.test(b.code)?"jinja":"python",{compact:true,title:"example"});
  c.querySelector(".pn-bh").appendChild(A.pinButton("trap:panic/"+b.id,{kind:"trap",title:b.title,sub:A.plain(b.good),href:"#panic/trap/"+b.id}));
  return c;
}
function trapsInto(box){
  GROUPS.forEach(function(g){
    var w=el("div","pn-group");w.innerHTML='<h3 class="h3">'+esc(g[1])+"</h3>";
    var grid=el("div","pn-breaks");BREAKS.filter(function(b){return b.g===g[0]}).forEach(function(b){grid.appendChild(breakCard(b))});
    w.appendChild(grid);box.appendChild(w);
  });
  var h='<h3 class="h3">Traps listed in each topic, highest marks first</h3>';
  ranked().forEach(function(x){
    var t=A.topics[x.m.id]||{},pk=(A.packs[EXAM]||{})[x.m.id]||{};
    var list=((t.remember||{}).traps||[]).concat((pk.extraTraps||[]).map(function(v){return typeof v==="string"?{text:v,cause:""}:v}));
    if(list.length)h+='<details class="pn-more"><summary>'+esc(x.m.name)+" <small>"+list.length+" traps</small></summary><ul>"+list.map(function(v){return "<li>"+A.inline(v.text)+(v.cause?' <small class="cause">cause: '+A.inline(v.cause)+"</small>":"")+"</li>"}).join("")+"</ul></details>";
  });
  box.appendChild(el("div","pn-group",h));
}

/* ---------- one paper's sprint ---------- */
function sprint(root,paper){
  var p=recentPapers().filter(function(x){return x.paper===paper})[0];
  if(!p){main(root,[]);return}
  var w=el("div","page pn"),mk=p.q.reduce(function(a,q){return a+(+q.marks||0)},0);
  w.innerHTML='<nav class="crumb"><a href="#home">Course</a><a href="#panic">24h Panic</a><span>'+esc(p.paper)+"</span></nav><h1>"+esc(p.paper)+" sprint</h1>";
  root.appendChild(w);
  if(p.latest&&!unlocked){
    var box=el("div","box pn-lock",'<p>This is the latest paper. It stays hidden so you can sit it unseen.</p><button type="button" class="btn" data-unlock>Unlock latest paper</button> <a class="btn ghost" href="#panic">Back</a>');
    box.querySelector("[data-unlock]").onclick=function(){unlocked=true;A.route()};w.appendChild(box);return;
  }
  w.appendChild(el("p","sub",p.q.length+" questions · "+A.fmt(mk)+" marks. Answer before opening any solution."));
  p.q.forEach(function(q){w.appendChild(A.qcard(q))});
}
function main(root,parts){
  var w=el("div","page pn");
  var secs=[["pn-top","Top topics"],["pn-papers","Latest 3 papers"],["pn-strip","Cheat strip"],["pn-traps","When this breaks"]];
  w.innerHTML='<nav class="crumb"><a href="#home">Course</a><span>24h Panic</span></nav>'+NHEngine.topicmap.examHead("24h Panic",[{label:A.examLabel(A.exam())}],"#panic")+''
    +'<p class="sub">The night before: highest-mark topics, recent papers, syntax and traps on one page. Star a question or trap to keep it at the top.</p>'+A.superTabs("panic")
    +'<div class="pn-jump" role="group" aria-label="Jump to">'+secs.map(function(s){return '<button type="button" class="chip" data-jump="'+s[0]+'">'+s[1]+"</button>"}).join("")+'<a class="chip ni-star" href="#pinned">Pinned <em class="pin-n"></em></a></div>'
    +'<section class="pn-sec" id="pn-pins" data-pinsec><h2 class="h2">My pinned items <em class="pin-n"></em></h2><div data-pinlist></div></section>'
    +'<section class="pn-sec" id="pn-top"><h2 class="h2">Top 80% by marks</h2>'+topHTML()+"</section>"
    +'<section class="pn-sec" id="pn-papers"><h2 class="h2">Latest 3 papers sprint</h2>'+papersHTML()+"</section>"
    +'<section class="pn-sec" id="pn-strip"><h2 class="h2">Cheat strip</h2>'+stripHTML()+"</section>"
    +'<section class="pn-sec" id="pn-traps"><h2 class="h2">Trap sheet: when this breaks</h2></section>';
  trapsInto($("#pn-traps",w));
  $$("[data-jump]",w).forEach(function(b){b.onclick=function(){$("#"+b.dataset.jump,w).scrollIntoView({block:"start"})}});
  $$("[data-unlock]",w).forEach(function(b){b.onclick=function(){unlocked=true;A._keepScroll=true;A.route()}});
  root.appendChild(w);A.paintPins();
  if(parts[0]==="trap")A._after=function(){var c=document.getElementById("pn-b-"+parts[1]);if(c)c.scrollIntoView({block:"center",behavior:"instant"})};
}
A.pages.panic=function(root,parts){if(parts[0]==="paper")sprint(root,parts[1]);else main(root,parts)};
})();
