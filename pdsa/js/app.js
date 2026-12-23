/* PDSA app shell: router, nav, search, drawers */
(function(){
var P=window.PDSA,esc=P.esc,el=P.el,$=P.$,$$=P.$$;
var ICON={
 map:'<circle cx="5" cy="6" r="2.4"/><circle cx="19" cy="6" r="2.4"/><circle cx="12" cy="18" r="2.4"/><path d="M7.3 6h9.4M6.2 8.1l4.6 7.8M17.8 8.1l-4.6 7.8"/>',
 videos:'<rect x="3" y="5" width="18" height="14" rx="3"/><path d="M10 9l5 3-5 3z"/>',
 practice:'<path d="M4 12.5l5 5L20 6.5"/>',
 mock:'<circle cx="12" cy="13" r="7.5"/><path d="M12 9v4l2.6 1.6M10 2.8h4"/>',
 cards:'<rect x="3.5" y="6" width="13" height="14" rx="2"/><path d="M7.5 3.5h11a2 2 0 0 1 2 2v12"/>',
 mistakes:'<path d="M12 4l9 16H3z"/><path d="M12 10v4.5M12 17.3v.2"/>',
 plan:'<rect x="3.5" y="5" width="17" height="15" rx="2"/><path d="M3.5 10h17M8 3v4M16 3v4"/>',
 sheet:'<path d="M6 3.5h8l4 4v13H6z"/><path d="M14 3.5v4h4M9 12h6M9 15.5h6"/>',
 glossary:'<path d="M5 4.5h10a4 4 0 0 1 4 4v11H9a4 4 0 0 1-4-4z"/><path d="M9 9h6"/>',
 refresh:'<path d="M5 12a7 7 0 0 1 12-5l2 2M19 12a7 7 0 0 1-12 5l-2-2"/><path d="M19 4.5V9h-4.5M5 19.5V15h4.5"/>',
 search:'<circle cx="10.5" cy="10.5" r="6"/><path d="M15 15l5 5"/>',
 more:'<circle cx="5.5" cy="12" r="1.3"/><circle cx="12" cy="12" r="1.3"/><circle cx="18.5" cy="12" r="1.3"/>',
 panic:'<path d="M13 3L5 13.5h6L10 21l8-10.5h-6z"/>',
 pin:'<path d="M12 3.5l2.6 5.4 5.9.8-4.3 4.1 1.1 5.9L12 16.9l-5.3 2.8 1.1-5.9-4.3-4.1 5.9-.8z"/>',
 proof:'<path d="M12 3l7.5 3v5.5c0 4.6-3.2 8-7.5 9.5-4.3-1.5-7.5-4.9-7.5-9.5V6z"/><path d="M8.5 12l2.5 2.5 4.5-5"/>',
 gear:'<circle cx="12" cy="12" r="3"/><path d="M12 2.5v3M12 18.5v3M2.5 12h3M18.5 12h3M5.3 5.3l2.1 2.1M16.6 16.6l2.1 2.1M5.3 18.7l2.1-2.1M16.6 7.4l2.1-2.1"/>',
 save:'<path d="M12 4v11M7.5 11l4.500 4.500L16.500 11M5 20h14"/>',
 f:'<path d="M14.5 4.5c-2.5-.6-4 .6-4.4 3L8.6 18c-.4 2.4-1.9 3.4-4.1 2.8M7 10h8"/>'
};
function ico(n){return '<svg class="ico" viewBox="0 0 24 24" aria-hidden="true">'+ICON[n]+"</svg>"}
P.ico=ico;
var NAV=[["home","Course map","map","All five topics and your progress"],["videos","Videos","videos","Short clips for every topic, Hinglish or English"],["practice","Practice","practice","The next question, your mistakes, and a timed paper"],["panic","24h Panic","panic","The night-before view: weight, traps, latest papers"],["pinned","Pinned","pin","Questions and lesson cards you starred"]];
var NAV2=[["cheatsheet","Cheatsheet & Traps","sheet","Formulas, traps, things to remember, glossary"],["proof","PYQ Proof","proof","What past papers asked, what came back, and your likely score"],["plan","Study Plan","plan","A plan for your time, and the patterns worth the most marks"]];
/* the super-pages: every older address stays a deep link into its tab */
var SUPERS={
 practice:{title:"Practice",tabs:[["practice","Next question"],["mistakes","My mistakes"],["mock","Timed paper"]]},
 panic:{title:"24h Panic",tabs:[["panic","Night-before view"],["examday","Exam-day mode"]]},
 cheatsheet:{title:"Cheatsheet & Traps",tabs:[["cheatsheet","Cheatsheet"],["traps","Traps and things to remember"],["glossary","Glossary"],["refresh","Refreshers"]]},
 plan:{title:"Study Plan",tabs:[["plan","Study plan"],["score","90% route"]]},
 proof:{title:"PYQ Proof",tabs:[["proof","Latest paper"],["analysis","What was asked"],["coverage","What you have covered"]]}};
var ALIAS={sheet:"cheatsheet",things:"traps"};
P.superOf=function(page){var t=ALIAS[page]||page;return Object.keys(SUPERS).filter(function(k){return SUPERS[k].tabs.some(function(x){return x[0]===t})})[0]||null};
function superTabs(root,page){
  var k=P.superOf(page),box=$(".page",root);if(!k||!box)return;var S_=SUPERS[k],cur=ALIAS[page]||page,h=$("h1",box);if(!h)return;
  var name=(S_.tabs.filter(function(x){return x[0]===cur})[0]||[])[1];
  if(page!=="panic"&&page!=="proof")h.textContent=S_.title;
  var nav=el("nav","stabs",S_.tabs.map(function(x){var on=x[0]===cur;return '<a href="#'+x[0]+'" class="'+(on?"on":"")+'"'+(on?' aria-current="page"':"")+">"+esc(x[1])+"</a>"}).join(""));
  nav.setAttribute("aria-label",S_.title+" sections");
  var at=h;while(at.parentElement!==box)at=at.parentElement;at.insertAdjacentElement("afterend",nav);
}
var LOGO='<svg class="logo" viewBox="0 0 32 32" aria-hidden="true"><path d="M8 9L24 9M8 9L16 23M24 9L16 23" fill="none" stroke="currentColor" stroke-width="2"/><circle cx="8" cy="9" r="4.2" fill="var(--visited)"/><circle cx="24" cy="9" r="4.2" fill="var(--visited)"/><circle cx="16" cy="23" r="4.2" fill="var(--frontier)"/></svg>';
function link(n,cls){return '<a href="#'+n[0]+'" data-n="'+n[0]+'" class="'+(cls||"")+'" title="'+esc(n[1]+(n[3]?": "+n[3]:""))+'">'+ico(n[2])+'<span class="lt"><b>'+n[1]+(n[0]==="practice"?' <em class="mc"></em>':n[0]==="pinned"?' <em class="mk-count"></em>':"")+"</b>"+(n[3]?"<small>"+n[3]+"</small>":"")+"</span></a>"}
function ring(pct,state){var r=8,C=2*Math.PI*r;return '<svg class="mring '+state+'" viewBox="0 0 22 22" aria-hidden="true"><circle cx="11" cy="11" r="'+r+'" class="tr"/>'+(pct?'<circle cx="11" cy="11" r="'+r+'" class="fg" stroke-dasharray="'+(C*pct/100).toFixed(1)+" "+C.toFixed(1)+'" transform="rotate(-90 11 11)"/>':"")+"</svg>"}
P.topicColor=function(id){var i=P.manifest.topics.map(function(m){return m.id}).indexOf(id);return "var(--t"+(i<0?13:i%13+1)+")"};
function railTopics(){
  var box=$("#rtopics");if(!box||!P.topicStats)return;var cur=document.body.dataset.page==="topic"?P.curTopic:null;
  box.innerHTML=P.manifest.topics.map(function(m,i){var st=P.topicStats(m),state=P.stateOf?P.stateOf(st):"unvisited";
    return '<a href="#topic-'+m.id+'" class="'+(m.id===cur?"on":"")+'" style="--tc:'+P.topicColor(m.id)+'" title="'+esc(m.name)+": "+st.pct+'% done">'+ring(st.pct,state)+'<span class="lt"><b>'+(i+1)+". "+esc(m.short)+"</b></span><i class=\"tpct\">"+st.pct+"%"+NHEngine.topicmap.battery(st.pct)+"</i></a>"}).join("");
}
function started(){var S=P.load();return !!(Object.keys(S.read).length||Object.keys(S.ans).length)}
function updContinue(){var nx=P.nextStep?P.nextStep():null;if(!nx)return;var lab=nx.kind==="lesson"?nx.m.short+", lesson "+nx.no+": "+nx.sec.title:nx.kind==="pyqs"?nx.m.short+" PYQs":nx.kind==="test"?nx.m.short+" topic test":"Timed paper",verb=started()?"Continue":"Start learning";
  $$(".cont").forEach(function(a){a.href=nx.href;a.title=verb+": "+lab;var t=a.querySelector(".cl");if(t)t.textContent=lab;
    var b=a.querySelector(".lt b");if(b)b.textContent=verb+" →";else if(a.classList.contains("mini"))a.textContent=(started()?"Continue":"Start")+" →"})}
P.refreshNav=function(){railTopics();updContinue()};
function sw(id,label,sub){return '<div class="swrow"><span><b>'+label+"</b>"+(sub?"<small>"+sub+"</small>":"")+'</span><button class="switch" id="'+id+'" type="button" role="switch" aria-checked="false" aria-label="'+label+'"><i></i></button></div>'}
function buildTop(){
  $("#app-top").innerHTML='<div class="rail-in"><div class="rail-head"><a class="brand" href="#home">'+LOGO+'<span><b>PDSA</b><small>Programming, Data Structures and Algorithms</small></span></a><button class="railbtn" id="b-rail" type="button" aria-label="Collapse the menu" aria-expanded="true"><svg class="ico" viewBox="0 0 24 24" aria-hidden="true"><rect x="3.5" y="4.5" width="17" height="15" rx="2"/><path d="M9.5 4.5v15M15.5 10l-2 2 2 2"/></svg></button></div>'
   +'<a class="cont" href="#home" title="Continue"><svg class="ico" viewBox="0 0 24 24" aria-hidden="true"><path d="M8 5.5v13l10-6.5z"/></svg><span class="lt"><b>Start learning →</b><small class="cl"></small></span></a>'
   +'<button class="search-btn" id="b-search" type="button" title="Search (Ctrl K or /)">'+ico("search")+'<span>Search</span><kbd>Ctrl K</kbd></button>'
   +'<nav class="nav" id="nav" aria-label="Main">'+NAV.map(function(n){return link(n)}).join("")+'</nav>'
   +'<div class="rgroup"><p class="rh">Quiz 2 topics</p><nav class="nav rtopics" id="rtopics" aria-label="Topics"></nav></div>'
   +'<details class="rgroup more" id="rmore"><summary class="rh">Revise</summary><nav class="nav nav2" aria-label="Revise">'+NAV2.map(function(n){return link(n)}).join("")+'<a href="#" id="b-f" data-n="formulas" title="All formulas">'+ico("f")+'<span class="lt"><b>All formulas</b><small>Every formula in a side drawer</small></span></a></nav></details>'
   +'<div class="setwrap"><button class="setbtn" id="b-set" type="button" aria-expanded="false" title="Settings"><svg class="ico" viewBox="0 0 24 24" aria-hidden="true"><circle cx="12" cy="12" r="3"/><path d="M19.4 15a1.7 1.7 0 0 0 .3 1.8l.1.1a2 2 0 1 1-2.8 2.8l-.1-.1a1.7 1.7 0 0 0-1.8-.3 1.7 1.7 0 0 0-1 1.5V21a2 2 0 1 1-4 0v-.1a1.7 1.7 0 0 0-1.1-1.5 1.7 1.7 0 0 0-1.8.3l-.1.1a2 2 0 1 1-2.8-2.8l.1-.1a1.7 1.7 0 0 0 .3-1.8 1.7 1.7 0 0 0-1.5-1H3a2 2 0 1 1 0-4h.1a1.7 1.7 0 0 0 1.5-1.1 1.7 1.7 0 0 0-.3-1.8l-.1-.1a2 2 0 1 1 2.8-2.8l.1.1a1.7 1.7 0 0 0 1.8.3H9a1.7 1.7 0 0 0 1-1.5V3a2 2 0 1 1 4 0v.1a1.7 1.7 0 0 0 1 1.5 1.7 1.7 0 0 0 1.8-.3l.1-.1a2 2 0 1 1 2.8 2.8l-.1.1a1.7 1.7 0 0 0-.3 1.8V9a1.7 1.7 0 0 0 1.5 1H21a2 2 0 1 1 0 4h-.1a1.7 1.7 0 0 0-1.5 1z"/></svg><span class="lt"><b>Settings</b></span></button>'
   +'<div class="setpop" id="setpop" hidden>'+sw("b-theme","Dark mode")+sw("b-large","Larger text")+sw("b-tags","Show source tags","DERIVED, FLAG and SRC labels on questions")+sw("b-xp","Expand all","Open every solution, worked step and trace. Not counted as an attempt.")
   +'<div class="swrow"><span><b>Exam date</b><small>Shows a countdown and a daily target</small></span><input type="date" id="b-exam" class="field" aria-label="Exam date"></div>'
   +'<div class="swrow keys"><span><b>Keyboard</b><small><kbd>Ctrl K</kbd> search, <kbd>A</kbd>–<kbd>E</kbd> pick an option, <kbd>Enter</kbd> submit</small></span></div>'
   +'<button class="linkbtn danger" id="b-reset2" type="button">Reset all progress</button></div></div></div>';
  var mb=el("nav","mbar");mb.setAttribute("aria-label","Main");
  mb.innerHTML=[["home","Learn","map"],["videos","Videos","videos"],["practice","Practice","practice"],["cheatsheet","Revise","sheet"]].map(function(n){return '<a href="#'+n[0]+'" data-n="'+n[0]+'">'+ico(n[2])+"<span>"+n[1].split(" ")[0]+"</span></a>"}).join("")+'<a href="#" id="b-more" data-n="more">'+ico("more")+"<span>More</span></a>";
  document.body.appendChild(mb);
  var mt=el("div","mtop");mt.innerHTML='<a class="brand" href="#home">'+LOGO+'<span><b>PDSA</b><small>Programming, Data Structures and Algorithms</small></span></a><span class="mt-r"><a class="cont mini btn sm" href="#home">Start →</a><button class="iconbtn" id="b-search2" type="button" aria-label="Search">'+ico("search")+"</button></span>";
  document.body.insertBefore(mt,document.body.firstChild);
  $("#b-more").onclick=function(e){e.preventDefault();document.body.classList.toggle("railopen")};
  $("#b-search2").onclick=openSearch;
  document.addEventListener("click",function(e){if(document.body.classList.contains("railopen")&&!e.target.closest("#app-top")&&!e.target.closest("#b-more"))document.body.classList.remove("railopen");
    if(!e.target.closest(".setwrap")){$("#setpop").hidden=true;$("#b-set").setAttribute("aria-expanded","false")}});
  document.addEventListener("keydown",keys);
  $("#b-set").onclick=function(){var p=$("#setpop");p.hidden=!p.hidden;this.setAttribute("aria-expanded",!p.hidden)};
  $("#b-theme").onclick=function(){setTheme(document.documentElement.getAttribute("data-theme")!=="dark")};
  $("#b-large").onclick=function(){setLarge(document.documentElement.getAttribute("data-large")!=="on")};
  $("#b-tags").onclick=function(){setTags(!document.body.classList.contains("showtags"))};
  $("#b-xp").onclick=function(){setExpand(!P.load().prefs.expandAll)};
  var S0=P.load();$("#b-exam").value=S0.prefs.exam||"";$("#b-exam").onchange=function(){var S=P.load();S.prefs.exam=this.value;P.save();if(document.body.dataset.page==="plan")P.route()};
  $("#b-reset2").onclick=function(){if(this.dataset.s){try{localStorage.removeItem("pdsa-q2-v1")}catch(e){}P.marks.clearReports();location.hash="#home";(window.PDSA_SYNC?PDSA_SYNC.wipe():Promise.resolve()).then(function(){location.reload()})}else{this.dataset.s=1;this.textContent="Click again to erase everything"}};
  $("#rmore").open=!!S0.prefs.moreOpen;$("#rmore").ontoggle=function(){var S=P.load();S.prefs.moreOpen=this.open;P.save()};
  $("#b-rail").onclick=function(){setRail(!document.body.classList.contains("railmin"))};
  $("#b-search").onclick=openSearch;$("#b-f").onclick=function(e){e.preventDefault();openFormulas()};
}
/* keyboard: Ctrl/Cmd K or / to search; A-E or 1-5 to pick an option in the active question; Enter to submit */
var activeQ=null;
document.addEventListener("pointerdown",function(e){var c=e.target.closest&&e.target.closest(".qcard");if(c)activeQ=c},true);
document.addEventListener("focusin",function(e){var c=e.target.closest&&e.target.closest(".qcard");if(c)activeQ=c});
function pickCard(){
  if(activeQ&&document.body.contains(activeQ)&&activeQ._keys&&!activeQ._keys.done()){var r=activeQ.getBoundingClientRect();if(r.bottom>0&&r.top<innerHeight)return activeQ}
  var best=null,bd=1e9;$$(".qcard").forEach(function(c){if(!c._keys||c._keys.done())return;var r=c.getBoundingClientRect();if(r.bottom<60||r.top>innerHeight-60)return;var d=Math.abs(r.top+Math.min(r.height,400)/2-innerHeight/2);if(d<bd){bd=d;best=c}});return best;
}
function keys(e){
  var tag=document.activeElement&&document.activeElement.tagName,typing=/INPUT|TEXTAREA|SELECT/.test(tag);
  if((e.ctrlKey||e.metaKey)&&(e.key==="k"||e.key==="K")){e.preventDefault();openSearch();return}
  if(typing||e.ctrlKey||e.metaKey||e.altKey)return;
  if(e.key==="/"){e.preventDefault();openSearch();return}
  if($(".sr"))return;
  var k=e.key.toLowerCase(),idx="abcde".indexOf(k);if(idx<0&&/^[1-5]$/.test(k))idx=+k-1;
  if(idx>=0||e.key==="Enter"){
    if(document.body.dataset.page==="cards")return;
    var c=pickCard();if(!c)return;
    if(idx>=0&&c._keys.pick(idx)){e.preventDefault();activeQ=c}
    else if(e.key==="Enter"&&!(document.activeElement&&document.activeElement.closest&&document.activeElement.closest("button,a"))&&c._keys.submit()){e.preventDefault()}
  }
}
/* prefs.dark was saved as false for everyone, chosen or not, so a choice is kept under a key of its own; without one the system decides */
var THEME_KEY="pdsa.theme";
function paintTheme(d){document.documentElement.setAttribute("data-theme",d?"dark":"light");$("#b-theme").setAttribute("aria-checked",d)}
function setTheme(d){paintTheme(d);try{localStorage.setItem(THEME_KEY,d?"dark":"light")}catch(e){}P.load().prefs.dark=d;P.save()}
function wantsDark(){var t=null;try{t=localStorage.getItem(THEME_KEY)}catch(e){}return t?t==="dark":!!P.load().prefs.dark||!!(window.matchMedia&&matchMedia("(prefers-color-scheme: dark)").matches)}
function setLarge(on){document.documentElement.setAttribute("data-large",on?"on":"off");$("#b-large").setAttribute("aria-checked",on);P.load().prefs.large=on;P.save()}
function setRail(min){document.body.classList.toggle("railmin",min);var b=$("#b-rail");if(b){b.setAttribute("aria-expanded",!min);b.setAttribute("aria-label",min?"Expand the menu":"Collapse the menu")}var S=P.load();S.prefs.railmin=min;P.save()}
/* Expand all: opens every collapsed block, trace and question solution in the page, and keeps doing it as new content appears */
var xpObs=null,xpT=0;
P.expandAll=function(root){root=root||$("#main");if(!root)return;
  $$("details:not([open])",root).forEach(function(d){d.open=true});
  $$(".stepper .all",root).forEach(function(b){if(b.dataset.xp)return;b.dataset.xp=1;b.click()});
  $$(".qcard",root).forEach(function(c){if(c.peek)c.peek()});
};
/* remembers what the reader is looking at, and returns a function that scrolls back to it after a redraw */
function xpAnchor(){
  /* elements are remembered by their own text, because opening a group adds content above and below */
  function list(){return $$("#main .qcard,#main h2,#main h3,#main h4,#main p,#main summary,#main section[id]").filter(function(e){return !e.closest("[data-slot=res]")})}
  /* a question card is known by its header and question only: the rest changes when its answer is shown */
  function key(e){var s=e.querySelector(".stem");return e.tagName+"|"+(s?e.querySelector(".qh").textContent+s.textContent:e.textContent).slice(0,300)}
  /* prefer something that starts on screen; otherwise whatever is at the top of the screen */
  var a=list(),i=0;while(i<a.length&&(!a[i].getClientRects().length||a[i].getBoundingClientRect().bottom<80))i++;
  for(var j=i;j<a.length;j++){var r=a[j].getBoundingClientRect();if(!a[j].getClientRects().length)continue;if(r.top>window.innerHeight*0.6)break;if(r.top>=60){i=j;break}}
  if(i>=a.length||window.scrollY<5)return function(){};
  var el0=a[i],k=key(el0),nth=a.slice(0,i).filter(function(e){return key(e)===k}).length,top=el0.getBoundingClientRect().top;
  return function(){var e=el0.isConnected?el0:list().filter(function(x){return key(x)===k})[nth];
    /* if it now sits in a closed group, hold that group's heading in its place */
    while(e&&!e.getClientRects().length){var d=e.parentElement&&e.parentElement.closest("details:not([open])");e=d&&d.querySelector("summary")}
    if(e)window.scrollBy({top:e.getBoundingClientRect().top-top,behavior:"instant"})};
}
P.xpSync=function(){var on=!!P.load().prefs.expandAll,b=$("#b-xp");if(b)b.setAttribute("aria-checked",on);$$(".xpbtn").forEach(function(x){x.setAttribute("aria-pressed",on);x.textContent=on?"Collapse all":"Expand all"})};
function setExpand(on){var S=P.load(),was=!!S.prefs.expandAll,page=document.body.dataset.page,back=was!==!!on?xpAnchor():null;
  S.prefs.expandAll=on;P.save();P.xpSync();
  if(xpObs){xpObs.disconnect();xpObs=null}
  if(was&&!on&&window.NHPyq)NHPyq.forgetOpen();
  /* closing: draw the page afresh, so everything that was opened is closed again. A mock or a topic test is left alone: Expand all opens no answers there, and a redraw would lose the reader's own */
  if(was&&!on&&page&&page!=="mock"&&!$("#main .t-body.test")){P._keepScroll=true;P.route()}
  if(on&&$("#main")){xpObs=new MutationObserver(function(){clearTimeout(xpT);xpT=setTimeout(function(){P.expandAll()},60)});xpObs.observe($("#main"),{childList:true,subtree:true});P.expandAll()}
  /* opening goes on in steps, so hold the place for a moment, unless the reader starts scrolling */
  if(back){var n=0,stop=false,halt=function(){stop=true};["wheel","touchstart","keydown"].forEach(function(ev){window.addEventListener(ev,halt,{once:true,passive:true})});
    var hold=function(){if(stop)return;back();if(++n<20)setTimeout(hold,150)};setTimeout(hold,80)}
}
P.setExpand=setExpand;
function setTags(on){document.body.classList.toggle("showtags",on);$("#b-tags").setAttribute("aria-checked",on);P.load().prefs.tags=on;P.save()}
function badge(){var S=P.load(),n=0;Object.keys(S.ans).forEach(function(k){var a=S.ans[k];if(!a.ok||a.conf==="Unsure"||a.conf==="Guess")n++});$$(".mc").forEach(function(m){m.textContent=n?String(n):""});if(P.marks)P.marks.paint()}
P.badge=badge;
/* ---------- router ---------- */
P.route=function(){
  if(P.cleanup){try{P.cleanup()}catch(e){}P.cleanup=null}
  var h=(location.hash||"#home").slice(1),root=$("#main");root.innerHTML="";
  var parts=h.split("-"),page=parts[0],navKey=P.superOf(page)||page;
  document.body.classList.remove("railopen");$$("[data-n]").forEach(function(a){a.classList.toggle("on",a.dataset.n===navKey||(page==="topic"&&a.dataset.n==="home"&&a.closest(".mbar")))});document.body.dataset.page=page;
  if(page==="proof"&&!P.pages.proof)P.pages.proof=proofLoader;
  if(page==="panic"&&!P.pages.panic)P.pages.panic=panicLoader;
  try{
    if(page==="topic"){var rest=h.slice(6).split("/");P.pages.topic(root,rest[0],rest[1]||"",rest[2]||"")}
    else if(P.pages[page])P.pages[page](root);
    else P.pages.home(root);
    superTabs(root,page);
  }catch(e){root.innerHTML='<div class="page"><div class="box"><h2>Something went wrong</h2><pre style="white-space:pre-wrap">'+esc(String(e&&e.stack||e))+"</pre></div></div>";console.error(e)}
  P.math(root);badge();railTopics();updContinue();if(!P._keepScroll)window.scrollTo({top:0,behavior:"instant"});P._keepScroll=false;
  if(P._after){var f=P._after;P._after=null;setTimeout(f,60)}
};
/* ---------- PYQ Proof: its two files are fetched the first time the page is opened; js/backtest.js then replaces this stand-in ---------- */
var proofBusy=false;
function script(src){return new Promise(function(ok,no){var s=document.createElement("script");s.src=src;s.onload=ok;s.onerror=function(){s.remove();no(new Error("could not load "+src))};document.body.appendChild(s)})}
function proofLoader(root){
  root.innerHTML='<div class="page"><h1>PYQ Proof</h1><p role="status">Loading…</p></div>';
  if(proofBusy)return;proofBusy=true;
  (P.backtest?Promise.resolve():script("js/data/backtest.js")).then(function(){return script("js/backtest.js")}).then(function(){proofBusy=false;if(location.hash==="#proof")P.route()},
    function(e){proofBusy=false;console.warn(e.message);if(location.hash!=="#proof")return;
      $("#main").innerHTML='<div class="page"><h1>PYQ Proof</h1><div class="box" role="alert"><p>Could not load this page. Your progress is safe.</p><button class="btn" type="button" id="b-retry">Try again</button></div></div>';$("#b-retry").onclick=function(){P.route()}});
}
/* ---------- 24h Panic: one file, fetched the first time the page is opened; it then replaces this stand-in ---------- */
var panicBusy=false;
function panicLoader(root){
  root.innerHTML='<div class="page"><h1>24h Panic</h1><p role="status">Loading…</p></div>';
  if(panicBusy)return;panicBusy=true;
  script("js/panic.js").then(function(){panicBusy=false;if(location.hash==="#panic")P.route()},
    function(e){panicBusy=false;console.warn(e.message);if(location.hash!=="#panic")return;
      $("#main").innerHTML='<div class="page"><h1>24h Panic</h1><div class="box" role="alert"><p>Could not load this page. Your progress is safe.</p><button class="btn" type="button" id="b-retry">Try again</button></div></div>';$("#b-retry").onclick=function(){P.route()}});
}
/* ---------- search ---------- */
var IX=null;
function strings(o,out){if(o==null)return;if(typeof o==="string")out.push(o);else if(Array.isArray(o))o.forEach(function(x){strings(x,out)});else if(typeof o==="object")Object.keys(o).forEach(function(k){if(k!=="svg")strings(o[k],out)})}
function buildIX(){
  IX=[];
  P.manifest.topics.forEach(function(m){var t=P.topics[m.id];if(!t)return;
    (t.prereqs||[]).concat(t.sections).forEach(function(s){var a=[];strings(s.blocks,a);strings(s.studying,a);strings(s.plain,a);IX.push({k:"Section",t:s.title,sub:t.short,x:P.plain(a.join(" ")).toLowerCase(),go:[t.id,"sec",s.id]})});
    t.pyqs.forEach(function(q){var a=[];strings(q.stem,a);strings(q.options,a);strings(q.code,a);IX.push({k:"PYQ",t:q.exam+" Q"+q.qno+" · "+q.idea,sub:t.short+" · "+P.plain(q.stem).slice(0,90),x:P.plain(a.join(" ")).toLowerCase(),go:[t.id,"pyq",q.id]})});
  });
  P.glossary.forEach(function(g){IX.push({k:"Term",t:g.term,sub:P.plain(g.def).slice(0,100),x:(g.term+" "+g.def).toLowerCase(),go:[null,"gl",g.term]})});
}
function openSearch(){
  if(!IX)buildIX();
  var sr=el("div","sr",'<div class="pn"><input type="text" id="sq" placeholder="Search notes, PYQs and terms" aria-label="Search" autocomplete="off"><div id="sres" style="margin-top:8px"></div></div>');document.body.appendChild(sr);
  var inp=$("#sq",sr);inp.focus();
  function close(){sr.remove()}
  sr.onclick=function(e){if(e.target===sr)close()};
  document.addEventListener("keydown",function k(e){if(e.key==="Escape"){close();document.removeEventListener("keydown",k)}});
  inp.oninput=function(){
    var q=inp.value.toLowerCase().trim(),out=$("#sres",sr);if(q.length<2){out.innerHTML='<p style="color:var(--mute)">Type at least two letters.</p>';return}
    var words=q.split(/\s+/),hits=[];
    IX.forEach(function(e){var sc=0;words.forEach(function(w){if(e.t.toLowerCase().indexOf(w)>=0)sc+=5;var c=e.x.indexOf(w);if(c>=0)sc+=1;else sc-=100});if(sc>0)hits.push([sc,e])});
    hits.sort(function(a,b){return b[0]-a[0]});
    out.innerHTML=hits.slice(0,30).map(function(h,i){var e=h[1];return '<a class="hit" data-i="'+i+'"><b>'+esc(e.t)+'</b> <span class="pill">'+e.k+"</span><small>"+esc(e.sub||"")+"</small></a>"}).join("")||'<p style="color:var(--mute)">No match.</p>';
    $$(".hit",out).forEach(function(a){a.onclick=function(){var e=hits[+a.dataset.i][1];close();goTo(e.go)}});
  };
}
function goTo(g){
  if(g[1]==="gl"){location.hash="#glossary-"+P.glSlug(g[2]);return}
  if(g[1]==="sec"){location.hash="#topic-"+g[0]+"/"+g[2];return}
  location.hash="#topic-"+g[0]+"/pyqs/"+g[2];
}
/* ---------- formula drawer ---------- */
function openFormulas(){
  var sc=el("div","scrim"),d=el("aside","drawer open");
  var h='<button class="tbtn x" type="button">Close</button><h3>Formulas and complexities</h3>';
  P.manifest.topics.forEach(function(m){var t=P.topics[m.id];if(!t)return;h+='<h4 style="margin:14px 0 4px;font:700 .78rem var(--sans);letter-spacing:.08em;text-transform:uppercase;color:'+m.accent+'">'+esc(t.name)+"</h4>"+P.tableHTML(["Fact","Value"],t.formulas.map(function(f){return [f.name+(f.cond?"<br><small>"+esc(f.cond)+"</small>":""),"$"+f.tex+"$"]}))});
  d.innerHTML=h;document.body.appendChild(sc);document.body.appendChild(d);P.math(d);
  function close(){d.remove();sc.remove()}
  sc.onclick=close;$(".x",d).onclick=close;
}
/* ---------- glossary popover ---------- */
/* P.md marks the first use of each term; here the marks become popover buttons, except where a popover would get in the way */
var GL_SKIP="pre,code,.codeblk,.vz,.stepper,.wd,figure,svg,button,label,input,select,textarea,a,summary,h1,h2,h3,h4,th,dt,.eh,.katex,.stem,.opts,.qh,.t-head,.flagbox,.vids,[role=radio],[role=checkbox]";
function glDress(){
  var done=[];
  $$("span.gl:not(.kt)").forEach(function(s){
    var d=P.glossary[+s.dataset.g],box=s.closest(".qcard,article,.bd-slide,.pane,section,.box,#main,.drawer");
    var skip=!d||!box||document.body.dataset.page==="glossary"||s.parentNode.closest(GL_SKIP);
    /* one marked use per lesson, card or pane */
    if(!skip)skip=done.concat($$("span.gl.kt",box)).some(function(x){return x.dataset.g===s.dataset.g&&x.closest(".qcard,article,.bd-slide,.pane,section,.box,#main,.drawer")===box});
    if(skip){s.replaceWith(document.createTextNode(s.textContent));return}
    s.classList.add("kt");s.setAttribute("role","button");s.setAttribute("aria-haspopup","dialog");s.setAttribute("aria-expanded","false");done.push(s);
  });
}
var pop=null,popFor=null,pinned=false,hideT=null;
function hidePop(){
  clearTimeout(hideT);if(popFor)popFor.setAttribute("aria-expanded","false");
  if(pop)pop.hidden=true;popFor=null;pinned=false;
}
function hideSoon(){clearTimeout(hideT);if(!pinned)hideT=setTimeout(hidePop,180)}
/* below the term if it fits, otherwise above; always wholly inside the window */
function placePop(){
  var r=popFor.getBoundingClientRect(),vw=document.documentElement.clientWidth,vh=window.innerHeight;
  if(!popFor.isConnected||!r.width){hidePop();return}
  /* out of sight while its term is scrolled away; it returns with the term */
  pop.style.visibility=r.bottom<0||r.top>vh?"hidden":"";
  pop.style.width=Math.min(340,vw-16)+"px";pop.style.maxHeight=(vh-16)+"px";
  var w=pop.offsetWidth,h=pop.offsetHeight,top=r.bottom+8;
  if(top+h>vh-8)top=r.top-h-8;
  pop.style.left=Math.max(8,Math.min(vw-w-8,r.left+r.width/2-w/2))+"px";
  pop.style.top=Math.max(8,Math.min(vh-h-8,top))+"px";
}
function showPop(s){
  var d=P.glossary[+s.dataset.g];if(!d)return;
  clearTimeout(hideT);
  if(!pop){pop=el("div");pop.id="glpop";pop.setAttribute("role","dialog");pop.setAttribute("aria-labelledby","glpop-t");pop.hidden=true;document.body.appendChild(pop);
    pop.addEventListener("mouseenter",function(){clearTimeout(hideT)});pop.addEventListener("mouseleave",hideSoon)}
  if(popFor!==s){
    if(popFor)popFor.setAttribute("aria-expanded","false");pinned=false;popFor=s;
    pop.innerHTML='<b id="glpop-t">'+esc(d.term)+"</b><p>"+P.inline(d.def)+"</p>"+(d.ex?'<p class="gx"><i>Example.</i> '+P.inline(d.ex)+"</p>":"")+'<a href="#glossary-'+P.glSlug(d.term)+'">Open in glossary →</a>';
    $$("span.gl",pop).forEach(function(x){x.replaceWith(document.createTextNode(x.textContent))});
    P.math(pop);
  }
  s.setAttribute("aria-expanded","true");pop.hidden=false;placePop();
}
function termAt(e){return e.target.closest?e.target.closest(".gl.kt"):null}
function initPop(){
  new MutationObserver(glDress).observe(document.body,{childList:true,subtree:true});
  /* hover is for a mouse only: a touch screen sends a made-up mouseover just before the tap */
  document.addEventListener("pointerover",function(e){var s=termAt(e);if(s&&e.pointerType==="mouse"&&!(pinned&&popFor!==s))showPop(s)});
  document.addEventListener("pointerout",function(e){if(termAt(e)&&e.pointerType==="mouse")hideSoon()});
  document.addEventListener("focusin",function(e){var s=termAt(e);if(s&&s.matches(":focus-visible"))showPop(s)});
  document.addEventListener("focusout",function(e){if(termAt(e)&&!(pop&&pop.contains(e.relatedTarget)))hideSoon()});
  document.addEventListener("click",function(e){
    var s=termAt(e);
    if(s){if(pinned&&popFor===s)hidePop();else{showPop(s);pinned=true}return}
    if(pop&&!pop.hidden&&pop.contains(e.target)&&e.target.closest("a"))P.glBack={hash:location.hash||"#home",y:window.scrollY};
    if(pop&&!pop.hidden&&(!pop.contains(e.target)||e.target.closest("a")))hidePop();
  });
  document.addEventListener("keydown",function(e){
    var s=termAt(e);
    if(s&&(e.key==="Enter"||e.key===" ")){e.preventDefault();if(pinned&&popFor===s)hidePop();else{showPop(s);pinned=true}return}
    if(!pop||pop.hidden)return;
    if(e.key==="Escape"){var back=pop.contains(document.activeElement)&&popFor;hidePop();if(back){back.focus({preventScroll:true});hidePop()}return}
    /* the popover sits at the end of the page, so Tab is passed into it and back by hand */
    if(e.key!=="Tab")return;
    if(s===popFor&&!e.shiftKey){e.preventDefault();$("a",pop).focus()}
    else if(pop.contains(document.activeElement)){var t=popFor;if(e.shiftKey)e.preventDefault();t.focus({preventScroll:true});hidePop()}
  });
  window.addEventListener("scroll",function(){if(pop&&!pop.hidden)placePop()},{capture:true,passive:true});
  window.addEventListener("resize",function(){if(pop&&!pop.hidden)placePop()});
  window.addEventListener("hashchange",hidePop);
}
/* ---------- boot ---------- */
P.boot=function(){
  var S=P.load();if(S.prefs.railmin)document.body.classList.add("railmin");P.manifest.topics.forEach(function(m){m.accent='var(--visited)';if(P.topics[m.id])P.topics[m.id].accent='var(--visited)'});
  P.buildGlossary();P.buildIndex();buildTop();initPop();
  paintTheme(wantsDark());setLarge(!!S.prefs.large);setTags(!!S.prefs.tags);setExpand(!!S.prefs.expandAll);
  if(!P.storeOK)$("#main").insertAdjacentHTML("beforebegin",'<div style="background:var(--warnbg);color:var(--warn);text-align:center;padding:6px;font-size:.86rem">Browser storage is blocked here, so your progress lasts only for this session. Use Export on the home page.</div>');
  window.addEventListener("hashchange",P.route);P.route();
};
})();
