/* The cheatsheet page: a filterable lookup, then one card per exam idea (js/data/cheat-data.js).
   A topic without cards yet shows the short methods-and-traps summary from its topic file. */
(function(){
"use strict";
var A=window.APP,esc=A.esc,el=A.el,$=A.$,$$=A.$$,t$=A.inline;

function table(x){
  return '<figure class="cs-tbl">'+(x.title?"<figcaption>"+t$(x.title)+"</figcaption>":"")+'<div class="cs-scroll"><table><thead><tr>'+x.head.map(function(h){return "<th>"+t$(h)+"</th>"}).join("")+"</tr></thead><tbody>"
    +x.rows.map(function(r){return "<tr>"+r.map(function(c){return "<td>"+t$(c)+"</td>"}).join("")+"</tr>"}).join("")+"</tbody></table></div></figure>";
}
function code(src){return A.codeHTML(src,A.manifest.slug,{compact:true,title:"code"})}
/* one runnable example: the program, then the verdict that "Hide answers" covers */
function example(x,i,n){
  var v=x.error?'<span class="cs-v bad">Compiles? No</span>':'<span class="cs-v good">Compiles? Yes</span>';
  var out="";
  if(x.error)out='<span class="cs-err">Compilation error: '+esc(x.error)+"</span>";
  else{if(x.out)out+='<span class="cs-lab">Output</span><span class="cs-out">'+esc(x.out)+"</span>";
    if(x["throws"])out+='<span class="cs-err">'+(x.out?"Then it throws ":"Throws ")+"<b>"+esc(x["throws"])+"</b></span>"}
  /* `top` is what stands beside the class that holds main; `run` is the launch flags */
  var src=x.files?x.files.map(function(f){return "// file "+f[0]+"\n"+f[1]}).join("\n"):x.top?x.top+"\n// in main:\n"+x.code:x.code;
  return '<div class="cs-ex"><b class="cs-h">Try it'+(n>1?" "+(i+1):"")+(x.run?" · run with "+esc(x.run):"")+"</b>"+code(src)
    +'<button type="button" class="cs-ans" aria-label="Answer">'+v+out+(x.note?'<span class="cs-note">'+t$(x.note)+"</span>":"")+"</button></div>";
}
function card(topic,k,cm){
  var marks=0,n=0;k.concept.forEach(function(c){var x=cm[c];if(x){marks+=x.marks;n+=x.n}});
  return '<article class="cs-card" id="'+k.id+'" tabindex="-1">'
    +"<header><h3>"+t$(k.title)+"</h3>"+(n?'<a class="cs-marks" href="#topic/'+topic+'/pyqs">'+A.fmt(marks)+" marks · "+n+(n===1?" past question":" past questions")+"</a>":"")+"</header>"
    +'<p class="cs-idea">'+t$(k.idea)+"</p>"
    +'<div class="cs-spot"><b class="cs-h">Spot it in the exam</b><ul>'+k.spot.map(function(s){return "<li>"+t$(s)+"</li>"}).join("")+"</ul></div>"
    +'<div class="cs-grid"><div class="cs-rule"><b class="cs-h">The rule</b>'+code(k.code)
    +'<dl class="cs-key">'+k.keys.map(function(p){return "<div><dt>"+t$(p[0])+"</dt><dd>"+t$(p[1])+"</dd></div>"}).join("")+"</dl></div>"
    +'<div class="cs-try">'+k.ex.map(function(x,i){return example(x,i,k.ex.length)}).join("")+"</div>"
    +'<div class="cs-vis">'+(k.svg?'<figure class="cs-fig">'+k.svg+"</figure>":"")+(k.tables||[]).map(table).join("")+"</div></div>"
    +(k.unseen?'<p class="cs-unseen"><b>Not seen in past questions</b> '+t$(k.unseen)+"</p>":"")
    +'<div class="cs-strips"><p class="cs-trick"><b>Exam trick</b> '+t$(k.trick)+'</p><p class="cs-trap"><b>IITM trap</b> '+t$(k.trap)+"</p></div>"
    +"</article>";
}
function summary(t){
  var c=t.cheat||{};
  function list(h,a){return '<div><b class="cs-h">'+h+"</b><ul>"+(a||[]).map(function(x){return "<li>"+t$(x)+"</li>"}).join("")+"</ul></div>"}
  return '<div class="cs-card cs-plain"><p class="cs-soon">Visual cards for this topic are not written yet. Here is the short summary.</p><div class="cs-grid">'+list("Methods",c.methods)+list("Traps",c.traps)+"</div></div>";
}

A.hasCards=function(id){return !!(A.cheat||{})[id]};
/* opt.topics and opt.single: the cards of one topic, inside its Revise tab */
A.cheatSheet=function(host,opt){draw(host,[],opt.topics[0])};
A.pages.cheat=function(root,parts){draw(root,parts)};
function draw(root,parts,one){
  var DATA=A.cheat||{},ex=A.exam(),page=A.parseHash().page;
  var p=el("div",one?"cs cs-single":"page cs");root.appendChild(p);
  var k=one?null:A.superOf(page);
  if(!one)p.innerHTML="<h1>"+esc(A.SUPERS[k].title)+"</h1>"+A.superTabs(page)+'<p class="sub cs-intro">Find what the question shows in the lookup, jump to the card, read it in 20 seconds. Topics are ranked by marks for '+esc(A.examLabel(ex))+".</p>";
  var C=A.countsFor(ex).topics;
  var R=one?[one]:A.examTopics(ex).filter(function(m){return A.isReady(m)&&A.loaded(m.id)}).sort(function(a,b){return ((C[b.id]||{}).share||0)-((C[a.id]||{}).share||0)});
  if(!R.length){p.insertAdjacentHTML("beforeend",'<div class="box soon"><p>No topic of '+esc(A.examLabel(ex))+' is built yet. <a href="#home">Back to the course</a></p></div>');return}
  if(ex==="et"&&!one){var bt=A.blockTable(ex);if(bt)p.appendChild(el("div",null,bt))}
  var built=R.filter(function(m){return DATA[m.id]});

  var bar=el("div","cs-bar",'<button type="button" class="cs-btn" data-hide aria-pressed="false">Hide answers</button><button type="button" class="cs-btn" data-all aria-pressed="false">Open all topics</button><button type="button" class="cs-btn" data-print>Print / save as PDF</button>');
  p.appendChild(bar);
  var pills=el("nav","cs-pills");pills.setAttribute("aria-label","Cheatsheet topics");
  pills.innerHTML=(built.length?'<button type="button" data-go="cs-lookup">Lookup</button>':"")+R.map(function(m){return '<button type="button" data-topic="'+m.id+'">'+esc(m.short)+"</button>"}).join("");
  p.appendChild(pills);

  if(built.length){
    var rows="";
    built.forEach(function(m){rows+='<tr class="cs-group"><th colspan="3" scope="colgroup">'+esc(m.name)+"</th></tr>"+DATA[m.id].lookup.map(function(r){
      return '<tr><td class="cs-q">'+t$(r[0])+'</td><td class="cs-a"><span class="cs-when '+r[2]+'">'+(r[2]==="compile"?"Compile time":"Run time")+"</span> "+t$(r[1])+'</td><td class="cs-go"><button type="button" class="cs-jump" data-card="'+r[3]+'" data-in="'+m.id+'">Card &rarr;</button></td></tr>'}).join("")});
    p.appendChild(el("section","cs-lookup",'<h2>10-second exam lookup</h2><input type="search" class="field cs-filter" placeholder="Type a word from the question" aria-label="Filter the lookup table">'
      +'<table><thead><tr><th>The question shows</th><th>Rule</th><th></th></tr></thead><tbody>'+rows+'</tbody></table><p class="cs-none" hidden>No row matches. Try a shorter word.</p>')).id="cs-lookup";
  }

  R.forEach(function(m){
    var d=DATA[m.id],cm=d?A.conceptMarks(m.id):{};
    var by=d?d.cards.slice().sort(function(a,b){function w(c){return c.concept.reduce(function(s,x){return s+((cm[x]||{}).marks||0)},0)}return w(b)-w(a)}):[];
    var s=el("section","cs-topic");s.id="cs-t-"+m.id;
    s.innerHTML='<h2><button type="button" class="cs-head" aria-expanded="false" aria-controls="cs-b-'+m.id+'"><span>'+esc(m.name)+"</span><small>"+A.fmt((C[m.id]||{}).marks||0)+" marks"+(d?" · "+d.cards.length+" cards":"")+"</small></button></h2>"
      +'<div class="cs-body" id="cs-b-'+m.id+'"><p class="cs-open"><a href="#topic/'+m.id+'">Open the full topic</a></p>'+(d?by.map(function(c){return card(m.id,c,cm)}).join(""):summary(A.topics[m.id]))+"</div>";
    p.appendChild(s);
  });

  if(one&&$(".cs-lookup",p))p.appendChild($(".cs-lookup",p));   /* in a topic the cards come first */
  function setOpen(id,on){var s=document.getElementById("cs-t-"+id);if(!s)return;s.classList.toggle("open",on);$(".cs-head",s).setAttribute("aria-expanded",String(on))}
  function allBtn(on){var b=$("[data-all]",bar);b.setAttribute("aria-pressed",String(on));b.textContent=on?"Close all topics":"Open all topics"}
  function focusTopic(id){R.forEach(function(m){setOpen(m.id,m.id===id)});allBtn(false)}
  function go(id){var n=document.getElementById(id);if(n)n.scrollIntoView({behavior:"smooth",block:"start"});return n}
  function jump(card,topic){focusTopic(topic);var n=go(card);if(!n)return;n.focus({preventScroll:true});n.classList.remove("flash");void n.offsetWidth;n.classList.add("flash")}

  p.addEventListener("click",function(e){
    var b=e.target.closest("button");if(!b||b.classList.contains("cb-copy"))return;
    if(b.classList.contains("cs-head")){var id=b.closest(".cs-topic").id.slice(5);setOpen(id,b.getAttribute("aria-expanded")!=="true")}
    else if(b.dataset.topic){focusTopic(b.dataset.topic);go("cs-t-"+b.dataset.topic)}
    else if(b.dataset.go)go(b.dataset.go);
    else if(b.dataset.card)jump(b.dataset.card,b.dataset["in"]);
    else if(b.classList.contains("cs-ans"))b.classList.toggle("shown");
    else if(b.hasAttribute("data-hide")){var on=!p.classList.contains("hide-ans");p.classList.toggle("hide-ans",on);b.setAttribute("aria-pressed",String(on));b.textContent=on?"Show answers":"Hide answers";$$(".cs-ans",p).forEach(function(a){a.classList.remove("shown")});labels()}
    else if(b.hasAttribute("data-all")){var o=b.getAttribute("aria-pressed")!=="true";R.forEach(function(m){setOpen(m.id,o)});allBtn(o)}
    else if(b.hasAttribute("data-print"))window.print();
    if(b.classList.contains("cs-ans"))labels();
    mark();
  });
  /* a covered answer must not be read out either */
  function labels(){var hide=p.classList.contains("hide-ans");$$(".cs-ans",p).forEach(function(a){if(hide&&!a.classList.contains("shown"))a.setAttribute("aria-label","Show the answer");else a.removeAttribute("aria-label")})}
  labels();

  var filter=$(".cs-filter",p);
  if(filter)filter.addEventListener("input",function(){
    var q=filter.value.trim().toLowerCase(),any=0,group=null,n=0;
    function end(){if(group)group.hidden=!n}
    $$(".cs-lookup tbody tr",p).forEach(function(tr){
      if(tr.classList.contains("cs-group")){end();group=tr;n=0;return}
      tr.hidden=!!q&&tr.textContent.toLowerCase().indexOf(q)<0;if(!tr.hidden){n++;any++}
    });
    end();$(".cs-none",p).hidden=!!any;
  });

  /* highlight the pill of whatever is under the bar */
  var raf=0;
  function mark(){
    raf=0;if(!p.isConnected)return;
    var line=pills.getBoundingClientRect().bottom+40,cur=$('[data-go="cs-lookup"]',pills)||pills.firstChild;
    R.forEach(function(m){var s=document.getElementById("cs-t-"+m.id);if(s&&s.getBoundingClientRect().top<line)cur=$('[data-topic="'+m.id+'"]',pills)});
    if(!cur||cur.classList.contains("on"))return;
    $$("button",pills).forEach(function(b){b.classList.toggle("on",b===cur);if(b===cur)b.setAttribute("aria-current","true");else b.removeAttribute("aria-current")});
    pills.scrollLeft=cur.offsetLeft-(pills.clientWidth-cur.offsetWidth)/2;
  }
  function onScroll(){if(!raf)raf=requestAnimationFrame(mark)}
  if(!one)window.addEventListener("scroll",onScroll,{passive:true});
  if(!one)A.cleanup=function(){window.removeEventListener("scroll",onScroll)};

  var want=parts&&parts[0],first=R.some(function(m){return m.id===want})?want:(built[0]||R[0]).id;
  setOpen(first,true);mark();
  if(want===first)A._after=function(){go("cs-t-"+want)};
}
A.pages.cheatsheet=A.pages.cheat;
})();
