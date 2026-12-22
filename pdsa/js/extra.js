/* Study tools shared with the MLF site: things to remember, trap bank, coverage, exam-day mode, backup,
   a visible Expand all button and the quick-read switch. */
(function(){
"use strict";
var P=window.PDSA,esc=P.esc,el=P.el,$=P.$,$$=P.$$;
function wrap(root,title,sub){var p=el("div","page");p.innerHTML="<h1>"+esc(title)+'</h1><p class="sub">'+sub+"</p>";root.innerHTML="";root.appendChild(p);return p}
function ranked(){return P.topicList().filter(function(m){return P.topics[m.id]}).slice().sort(function(a,b){return marks(P.topics[b.id])-marks(P.topics[a.id])})}
function marks(t){return t.pyqs.reduce(function(a,q){return a+(+q.marks||0)},0)}
function cell(x){return P.inline(String(x==null?"":x))}
/* a list of strings becomes a bullet list; a list of rows becomes a table */
function block(title,items){
  if(!items||!items.length)return "";
  if(Array.isArray(items[0]))return "<h3>"+title+"</h3><div class='tw'><table class='tbl'>"+items.map(function(r){return "<tr>"+r.map(function(c){return "<td>"+cell(c)+"</td>"}).join("")+"</tr>"}).join("")+"</table></div>";
  return "<h3>"+title+"</h3><ul>"+items.map(function(x){return "<li>"+cell(typeof x==="string"?x:x.text||x.name||"")+"</li>"}).join("")+"</ul>";
}

P.pages.things=function(root){
  var p=wrap(root,"Things to remember","Facts, wording cues and exam moves from every topic, highest marks first.");
  ranked().forEach(function(m){var r=P.topics[m.id].remember||{};
    p.appendChild(el("section","box prose","<h2>"+esc(m.name)+"</h2>"+block("Facts",r.facts)+block("Wording and first move",r.triggers)+block("Exam moves",r.moves)+block("Memory hooks",r.hooks)))});
  P.math(p);
};
P.pages.traps=function(root){
  var p=wrap(root,"Trap bank","Every listed trap, highest-mark topics first.");
  ranked().forEach(function(m){var r=P.topics[m.id].remember||{};
    p.appendChild(el("section","box prose","<h2>"+esc(m.name)+"</h2>"+(block("Traps",r.traps)||"<p>No traps listed.</p>")))});
  P.math(p);
};
P.pages.coverage=function(root){
  var S=P.load(),p=wrap(root,"Coverage","Past questions you have covered: ○ new, ✓ solved, ✕ missed.");
  ranked().forEach(function(m){var t=P.topics[m.id],ideas=[],by={};
    t.pyqs.forEach(function(q){if(!by[q.idea]){by[q.idea]=[];ideas.push(q.idea)}by[q.idea].push(q)});
    var rows=ideas.map(function(i){var qs=by[i];
      return "<tr><td>"+cell(i)+"</td><td>"+Math.round(qs.reduce(function(a,q){return a+(+q.marks||0)},0)*10)/10+"</td><td>"+qs.map(function(q){var a=S.ans[q.id],c=a?(a.ok?"ok":"bad"):"new";
        return '<a class="cov '+c+'" href="#topic-'+esc(m.id)+"/pyqs/"+esc(q.id)+'" title="'+esc("id "+q.id+": "+(c==="new"?"not tried":c==="ok"?"solved":"missed"))+'">'+(c==="ok"?"✓":c==="bad"?"✕":"○")+"</a>"}).join("")+"</td></tr>"}).join("");
    p.appendChild(el("section","box","<h2>"+esc(m.name)+"</h2><div class='tw'><table class='tbl'><tr><th>Idea</th><th>Marks</th><th>Questions</th></tr>"+rows+"</table></div>"))});
  P.math(p);
};
P.pages.examday=function(root){
  var p=wrap(root,"Exam-day mode","A short, calm routine for the last hour.");
  p.appendChild(el("div","box prose","<ol><li><b>10 minutes:</b> read the <a href='#traps'>trap bank</a> for your three highest-mark topics.</li><li><b>15 minutes:</b> read <a href='#things'>Things to remember</a>.</li><li><b>20 minutes:</b> redo your <a href='#mistakes'>Mistakes</a>, starting with the ones you were sure about.</li><li><b>5 minutes:</b> say the first move for the top patterns in the <a href='#score'>90% route</a>.</li><li><b>Stop.</b> Drink water and do not start anything new.</li></ol><p>In the paper: trace code line by line; check whether indexing starts at 0; test every option of a multiple-select question on its own.</p>"));
};
P.pages.backup=function(root){
  var p=wrap(root,"Backup","Copy your progress out, or paste it back in on another device.");
  var b=el("div","box",'<label for="bk-t">Progress text</label><textarea id="bk-t" class="field" rows="6" style="width:100%"></textarea><p><button type="button" class="btn sm" id="bk-out">Show my progress</button> <button type="button" class="btn sm ghost" id="bk-in">Restore from this text</button></p><p id="bk-msg" class="sub" aria-live="polite"></p>');
  p.appendChild(b);
  $("#bk-out",b).onclick=function(){$("#bk-t",b).value=P.exportState();$("#bk-msg",b).textContent="Copy the text above and keep it safe."};
  $("#bk-in",b).onclick=function(){try{P.importState($("#bk-t",b).value);$("#bk-msg",b).textContent="Progress restored."}catch(e){$("#bk-msg",b).textContent="That text is not a valid backup."}};
};

/* quick read: hide side material so only the core path is left */
P.quickBar=function(art){
  var on=!!P.load().prefs.quick,bar=el("div","quickbar",'<button class="switch" type="button" role="switch" aria-checked="'+on+'" aria-label="Quick read"><i></i></button><span><b>Quick read</b> hides analogies and side notes.</span>');
  document.body.classList.toggle("quick",on);
  bar.querySelector("button").onclick=function(){var S=P.load();S.prefs.quick=!S.prefs.quick;P.save();document.body.classList.toggle("quick",S.prefs.quick);this.setAttribute("aria-checked",S.prefs.quick)};
  art.appendChild(bar);
};

/* exam switcher, as on the MLF site: Quiz 2 is built; the other exams say they will be updated */
var EXAMS=[["q1","Quiz 1"],["q2","Quiz 2"],["et","End term"]];
P.pages.exam=function(root){
  var id=(location.hash.split("-")[1]||""),name=(EXAMS.filter(function(e){return e[0]===id})[0]||["","This exam"])[1];
  var p=wrap(root,name,"PDSA");
  p.appendChild(el("div","box prose","<p><b>"+esc(name)+" will be updated.</b></p><p>There are no lessons or past questions for it yet. Quiz 2 is ready to study now.</p><p><a class='btn sm' href='#home'>Go to Quiz 2</a></p>"));
};
function examSwitch(){
  var head=$("#app-top .rail-head");if(!head)return;
  var box=$("#app-top .exseg");
  if(!box){box=el("div","exseg");box.setAttribute("role","group");box.setAttribute("aria-label","Exam");
    box.innerHTML=EXAMS.map(function(e){return '<a href="'+(e[0]==="q2"?"#home":"#exam-"+e[0])+'" data-ex="'+e[0]+'" title="'+e[1]+(e[0]==="q2"?"":" (will be updated)")+'">'+e[1]+"</a>"}).join("");
    head.parentNode.insertBefore(box,head.nextSibling)}
  var cur=location.hash.indexOf("#exam-")===0?location.hash.split("-")[1]:"q2";
  $$("a",box).forEach(function(a){var on=a.dataset.ex===cur;a.classList.toggle("on",on);if(on)a.setAttribute("aria-current","true");else a.removeAttribute("aria-current")});
}
window.addEventListener("load",function(){setTimeout(examSwitch,0)});
window.addEventListener("hashchange",function(){setTimeout(examSwitch,0)});

/* the top bar, as on the MLF site: Learn, Practice and Revise menus, search, Continue, Expand all and dark mode */
function topbar(){
  if($(".topbar")||!$("#b-search"))return;
  function item(a){return '<a role="menuitem" href="'+a.getAttribute("href")+'" data-n="'+a.dataset.n+'">'+a.innerHTML+"</a>"}
  function menu(label,links){return '<div class="tmenu"><button type="button" class="tm-b" aria-expanded="false">'+label+" ▾</button><div class='tm-p' role='menu'>"+links+"</div></div>"}
  var main=$$("#app-top #nav a").filter(function(a){return ["practice","mock","cards","mistakes"].indexOf(a.dataset.n)>=0}),more=$$("#app-top .nav2 a").filter(function(a){return a.id!=="b-f"});
  var logo=$("#app-top .brand .logo").outerHTML,bar=el("div","topbar");
  bar.innerHTML='<button class="iconbtn" id="tb-rail" type="button" aria-label="Show or hide the topic list"><svg class="ico" viewBox="0 0 24 24" width="18" height="18" fill="none" stroke="currentColor" stroke-width="1.75" stroke-linecap="round" stroke-linejoin="round" aria-hidden="true"><path d="M4 7h16M4 12h16M4 17h16"/></svg></button><a class="brand" href="#home">'+logo+'<span><b>PDSA</b></span><span class="tb-sub">Study</span></a>'
    +'<nav class="tb-nav" aria-label="Main"><a href="#home" data-n="home" class="tb-l">Learn</a><a href="#videos" data-n="videos" class="tb-l tb-videos ni-play">Videos</a>'+menu("Practice",main.map(item).join(""))+menu("Revise",more.map(item).join(""))+'<a href="#panic" data-n="panic" class="tb-l tb-panic" title="24h Panic Mode">24h Panic</a><a href="#pinned" data-n="pinned" class="tb-l tb-pins" title="Pinned" aria-label="Pinned items">★<em class="mk-count"></em></a></nav>'
    +'<button class="tb-search" id="tb-search" type="button"><span>Search notes, PYQs, terms</span><kbd>Ctrl K</kbd></button>'
    +'<a class="cont tb-cont" href="#home"><span class="lt"><b>Start learning →</b><small class="cl"></small></span></a>'
    +'<button class="xpbtn" type="button" title="Open every solution, step and answer">Expand all</button>'
    +'<button class="iconbtn" id="tb-theme" type="button" aria-label="Switch dark mode"><svg class="ico" viewBox="0 0 24 24" width="18" height="18" fill="none" stroke="currentColor" stroke-width="1.75" stroke-linecap="round" stroke-linejoin="round" aria-hidden="true"><path d="M20 14.5A8 8 0 0 1 9.5 4 8 8 0 1 0 20 14.5z"/></svg></button>'
    +menu("⋯",'<a role="menuitem" href="#" id="tb-f"><b>All formulas</b></a><a role="menuitem" href="#backup"><b>Backup</b></a><a role="menuitem" href="/"><b>All courses</b></a>');
  document.body.insertBefore(bar,$("#app-top"));
  function shut(){$$(".tmenu.open",bar).forEach(function(m){m.classList.remove("open");$(".tm-b",m).setAttribute("aria-expanded","false")})}
  $$(".tmenu",bar).forEach(function(m){var b=$(".tm-b",m);b.onclick=function(e){e.stopPropagation();var o=!m.classList.contains("open");shut();m.classList.toggle("open",o);b.setAttribute("aria-expanded",o)}});
  document.addEventListener("click",shut);document.addEventListener("keydown",function(e){if(e.key==="Escape")shut()});
  $("#tb-rail").onclick=function(){$("#b-rail").click()};
  $("#tb-search").onclick=function(){$("#b-search").click()};
  $("#tb-theme").onclick=function(){$("#b-theme").click()};
  $("#tb-f").onclick=function(e){e.preventDefault();$("#b-f").click()};
  P.refreshNav();
  $(".xpbtn",bar).onclick=function(){P.setExpand(!P.load().prefs.expandAll)};
  P.xpSync();P.marks.paint();
  var page=document.body.dataset.page;page=P.superOf(page)||page;$$("[data-n]",bar).forEach(function(a){a.classList.toggle("on",a.dataset.n===page)});
}
window.addEventListener("load",function(){setTimeout(topbar,0)});

/* print button on the last-night sheet, as on the MLF cheatsheet */
function printButton(){
  if(!/^#(sheet|cheatsheet)$/.test(location.hash))return;var h=$("#main h1");if(!h||$("#main .xt-print"))return;
  var b=el("button","btn sm xt-print","Print this sheet");b.type="button";b.onclick=function(){window.print()};h.insertAdjacentElement("afterend",b);
}
window.addEventListener("load",function(){setTimeout(printButton,60)});
window.addEventListener("hashchange",function(){setTimeout(printButton,60)});

/* the cheatsheet is the last-night sheet; the study plan carries the countdown and the how-to-study notes; coverage opens with progress */
P.pages.cheatsheet=function(root){P.pages.sheet(root)};
var basePlan=P.pages.plan,baseCov=P.pages.coverage;
P.pages.plan=function(root){basePlan(root);var p=$(".page",root);if(!p)return;var h=$(".sub",p);h.insertAdjacentElement("afterend",P.countdown());p.insertAdjacentHTML("beforeend",P.guidesHTML())};
P.pages.coverage=function(root){baseCov(root);var p=$(".page",root),h=p&&$(".sub",p);if(h)h.insertAdjacentElement("afterend",el("div","cov-top",P.progressHTML()+'<h2 class="h2">Past-question coverage</h2>'))};

/* a visible Expand all button in the menu and in the phone header */
function xpButtons(){
  function make(){var b=el("button","xpbtn","Expand all");b.type="button";b.title="Open every solution, step and answer";b.onclick=function(){P.setExpand(!P.load().prefs.expandAll)};return b}
  var rail=$("#app-top .search-btn"),phone=$(".mtop .mt-r");
  if(rail&&!$("#app-top .xpbtn"))rail.parentNode.insertBefore(make(),rail);
  if(phone&&!$(".mtop .xpbtn"))phone.insertBefore(make(),phone.firstChild);
  P.xpSync();
}
window.addEventListener("load",function(){setTimeout(xpButtons,0)});
})();
