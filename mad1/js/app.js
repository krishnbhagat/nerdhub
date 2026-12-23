/* MAD 1 app shell: menu (collapsible rail), exam switcher, phone bottom bar, router, search, formula drawer, boot. */
(function(){
"use strict";
var A=window.APP,esc=A.esc,el=A.el,$=A.$,$$=A.$$;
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
 things:'<path d="M6 4.5h12v15l-6-3.5-6 3.5z"/>',
 traps:'<path d="M4 18l8-13 8 13z"/><path d="M9 14h6"/>',
 coverage:'<rect x="4" y="4" width="7" height="7"/><rect x="13" y="4" width="7" height="7"/><rect x="4" y="13" width="7" height="7"/><rect x="13" y="13" width="7" height="7" class="fillish"/>',
 examday:'<circle cx="12" cy="12" r="8"/><path d="M12 7v5l3 2"/>',
 search:'<circle cx="10.5" cy="10.5" r="6"/><path d="M15 15l5 5"/>',
 more:'<circle cx="5.5" cy="12" r="1.3"/><circle cx="12" cy="12" r="1.3"/><circle cx="18.5" cy="12" r="1.3"/>',
 f:'<path d="M14.5 4.5c-2.5-.6-4 .6-4.4 3L8.6 18c-.4 2.4-1.9 3.4-4.1 2.8M7 10h8"/>',
 proof:'<path d="M12 3l7.5 3v5.5c0 4.6-3.1 7.9-7.5 9.5-4.4-1.6-7.5-4.9-7.5-9.5V6z"/><path d="M8.5 12l2.6 2.6 4.6-5"/>',
 bolt:'<path d="M13 3L5 13.5h6L10 21l9-11h-6z"/>',
 star:'<path d="M12 3.8l2.5 5.2 5.7.8-4.1 4 1 5.7-5.1-2.7-5.1 2.7 1-5.7-4.1-4 5.7-.8z"/>',
 gear:'<circle cx="12" cy="12" r="3"/><path d="M12 2.5v3M12 18.5v3M2.5 12h3M18.5 12h3M5.3 5.3l2.1 2.1M16.6 16.6l2.1 2.1M5.3 18.7l2.1-2.1M16.6 7.4l2.1-2.1"/>'
};
function ico(n){return '<svg class="ico" viewBox="0 0 24 24" aria-hidden="true">'+(ICON[n]||"")+"</svg>"}
A.ico=ico;
/* [route, label, icon, one-line description] */
A.NAV=[["home","Course","map","The route through every topic and your progress"],["videos","Videos","videos","Short clips for every topic, Hinglish or English"],["panic","24h Panic","bolt","The night before: top marks, cheat cards, traps, recent papers"],["practice","Practice","practice","The next question, your mistakes, and a timed paper"],["pinned","Pinned","star","Your starred questions and traps"]];
A.NAV2=[["cheatsheet","Cheatsheet & Traps","sheet","Methods, trap bank, things to remember, glossary"],["plan","Study Plan & 90% Route","plan","A plan for your time, and the highest-mark ideas"],["analysis","PYQ Analysis & Coverage","coverage","What past papers asked, and what you have covered"],["proof","PYQ Proof","proof","How much of the latest paper earlier papers covered, and your score"]];
/* the super-pages: every old route stays a deep link into its tab */
A.SUPERS={
 practice:{title:"Practice",tabs:[["practice","Next question"],["mistakes","My mistakes"],["mock","Timed paper"]]},
 panic:{title:"24h Panic",tabs:[["panic","Night-before sheet"],["examday","Exam-day mode"]]},
 cheatsheet:{title:"Cheatsheet & Traps",tabs:[["cheatsheet","Cheatsheet"],["traps","Trap bank"],["things","Things to remember"],["glossary","Glossary"]]},
 plan:{title:"Study Plan & 90% Route",tabs:[["plan","Study plan"],["score","90% route"]]},
 analysis:{title:"PYQ Analysis & Coverage",tabs:[["analysis","PYQ analysis"],["coverage","Coverage & progress"]]}};
var TAB_ALIAS={cheat:"cheatsheet"};
A.superOf=function(page){var t=TAB_ALIAS[page]||page;return Object.keys(A.SUPERS).filter(function(k){return A.SUPERS[k].tabs.some(function(x){return x[0]===t})})[0]||null};
A.superTabs=function(page){var k=A.superOf(page);if(!k)return "";var cur=TAB_ALIAS[page]||page;
  return '<nav class="stabs" aria-label="'+esc(A.SUPERS[k].title)+' sections">'+A.SUPERS[k].tabs.map(function(x){var on=x[0]===cur;return '<a href="#'+x[0]+'" class="'+(on?"on":"")+'"'+(on?' aria-current="page"':"")+">"+esc(x[1])+"</a>"}).join("")+"</nav>"};
var FL=A.flavour||{};
var LOGO=FL.logo||'<svg class="logo" viewBox="0 0 32 32" aria-hidden="true"><rect x="4" y="6" width="24" height="20" rx="3" fill="none" stroke="currentColor" stroke-width="2"/><path d="M4 11h24" stroke="currentColor" stroke-width="2"/><circle cx="8" cy="8.5" r="1" fill="currentColor"/><path d="M10 16l-3 3 3 3M22 16l3 3-3 3M17 15l-2 8" fill="none" stroke="var(--visited)" stroke-width="2" stroke-linecap="round"/></svg>';
function navCount(r){return r==="practice"?' <em class="mc"></em>':r==="pinned"?' <em class="pin-n"></em>':""}
function link(n){return '<a href="#'+n[0]+'" data-n="'+n[0]+'" title="'+esc(n[1]+": "+n[3])+'">'+ico(n[2])+'<span class="lt"><b>'+esc(n[1])+navCount(n[0])+"</b><small>"+esc(n[3])+"</small></span></a>"}
function ring(pct,state){var r=8,C=2*Math.PI*r;return '<svg class="mring '+state+'" viewBox="0 0 22 22" aria-hidden="true"><circle cx="11" cy="11" r="'+r+'" class="tr"/>'+(pct?'<circle cx="11" cy="11" r="'+r+'" class="fg" stroke-dasharray="'+(C*pct/100).toFixed(1)+" "+C.toFixed(1)+'" transform="rotate(-90 11 11)"/>':"")+"</svg>"}
A.ring=ring;
function examSeg(){
  var cur=A.exam();
  return '<div class="exseg" role="group" aria-label="Exam">'+A.examIds().map(function(k){var e=A.manifest.exams[k];return '<button type="button" data-ex="'+k+'" class="'+(k===cur?"on":"")+'" aria-pressed="'+(k===cur)+'" title="'+esc(e.label+(e.status!=="ready"&&e.status!=="in-progress"?" ("+e.status+")":""))+'">'+esc(e.label.replace("End Term","End-term"))+"</button>"}).join("")+"</div>";
}
document.addEventListener("click",function(e){var b=e.target.closest&&e.target.closest(".exseg button");if(!b)return;A.setExam(b.dataset.ex);$$(".exseg button").forEach(function(x){var on=x.dataset.ex===b.dataset.ex;x.classList.toggle("on",on);x.setAttribute("aria-pressed",on)});$$(".exsel").forEach(function(s){s.value=b.dataset.ex});location.hash="#exam/"+b.dataset.ex});
/* the exams a student can open now; with one there is nothing to choose, so the home page has no menu for it */
A.openExams=function(){return A.examIds().filter(function(k){return /^(ready|in-progress)$/.test(A.manifest.exams[k].status)})};
function examSelect(id){
  var cur=A.exam();
  return '<label class="exsw" for="'+id+'"><span>Exam</span><select id="'+id+'" class="field exsel">'+A.examIds().map(function(k){var e=A.manifest.exams[k];return '<option value="'+k+'"'+(k===cur?" selected":"")+">"+esc(e.label)+(e.status!=="ready"&&e.status!=="in-progress"?" ("+esc(e.status)+")":"")+"</option>"}).join("")+'<option value="all"'+(cur==="all"?" selected":"")+'>Full course</option></select></label>';
}
A.examSelect=examSelect;
document.addEventListener("change",function(e){if(e.target.classList&&e.target.classList.contains("exsel")){A.setExam(e.target.value);$$(".exsel").forEach(function(s){s.value=e.target.value});location.hash="#exam/"+e.target.value}});
function railTopics(){
  var box=$("#rtopics");if(!box)return;var cur=A.curTopic;
  var T=A.examTopics(A.exam());
  var hp=location.hash.replace(/^#/,"").split("/"),onTopic=document.body.dataset.page==="topic",S=A.load();
  var hd=$("#rtopics-h");if(hd)hd.textContent=A.examLabel(A.exam())+" topics";
  box.innerHTML=T.map(function(m,ti){var st=A.topicStats(m),state=A.stateOf(m,st),open=onTopic&&m.id===cur&&A.isReady(m)&&A.topics[m.id];
    var a='<a href="#topic/'+m.id+'" class="tc'+(m.id===cur&&onTopic?" on":"")+'" style="--tc:'+A.topicColor(m.id)+'" title="'+esc(m.name)+(A.isReady(m)?": "+st.pct+"% ready":": "+m.status)+'">'+ring(st.pct,state)+'<span class="lt"><b>'+(ti+1)+". "+esc(m.name)+'</b></span><i class="tpct" aria-label="'+st.pct+' percent done">'+st.pct+"%</i></a>";
    if(!open)return a;
    var secs=A.topics[m.id].sections,curSec=hp[2]==="lesson"?hp[3]:(hp[2]?"#"+hp[2]:"");
    var li=[['','Overview',curSec===""]].concat(secs.map(function(x,i){return ["/lesson/"+x.id,(i+1)+". "+x.title,curSec===x.id,!!S.read[m.id+":"+x.id]]}))
      .concat([["/teacher","Teacher mode",curSec==="#teacher"],["/pyqs","PYQs",curSec==="#pyqs"||curSec==="#sub"],["/test","Test",curSec==="#test"],["/revise","Revise",/^#(remember|cheat|revise)/.test(curSec)]]);
    return a+'<ol class="rsecs" aria-label="'+esc(m.short)+' contents">'+li.map(function(x){return '<li class="'+(x[2]?"on":"")+(x[3]?" read":"")+'"><a href="#topic/'+m.id+x[0]+'"'+(x[2]?' aria-current="true"':"")+">"+esc(x[1])+"</a></li>"}).join("")+"</ol>"}).join("")||'<p class="rempty">No topics in this exam.</p>';
}
A.railTopics=function(){railTopics();var sc=$("#app-top"),on=sc&&sc.querySelector(".rsecs li.on");if(on){var r=on.getBoundingClientRect(),c=sc.getBoundingClientRect();if(r.top<c.top+40||r.bottom>c.bottom-40)sc.scrollTop+=r.top-c.top-c.height/3}};
A.started=function(){var S=A.load();return !!(Object.keys(S.read).length||Object.keys(S.ans).length||Object.keys(S.steps).some(function(k){return S.steps[k]&&S.steps[k].test}))};
function updContinue(){var nx=A.nextStep(),lab=nx.label,verb=A.started()?"Continue":"Start learning";
  $$(".cont").forEach(function(a){a.href=nx.href;a.title=verb+": "+lab;var t=a.querySelector(".cl");if(t)t.textContent=lab;
    var b=a.querySelector(".lt b");if(b)b.textContent=verb;else if(a.classList.contains("mini"))b=a;
    if(a.classList.contains("mini"))a.textContent=(verb==="Continue"?verb:"Start")+" →";if(a.classList.contains("tb-cont"))a.setAttribute("aria-label",verb+": "+lab)})}
A.updContinue=updContinue;
/* "Expand all" shows only where something can be expanded */
var XP_SEL="details:not(.vstrip),.sr-steps,.stepper .all,.ht [data-a=show],.qcard";
function syncXp(){var m=$("#main"),page=document.body.dataset.page,can=page!=="home"&&page!=="exam"&&page!=="videos"&&!!(m&&m.querySelector(XP_SEL));$$(".xpbtn").forEach(function(b){b.hidden=!can})}
A.syncXp=syncXp;
function sw(id,label,sub){return '<div class="swrow"><span><b>'+label+"</b>"+(sub?"<small>"+sub+"</small>":"")+'</span><button class="switch" id="'+id+'" type="button" role="switch" aria-checked="false" aria-label="'+label+'"><i></i></button></div>'}
function buildTop(){
  var M=A.manifest;
  $("#app-top").innerHTML='<div class="rail-in"><div class="rail-head"><a class="brand" href="#home">'+LOGO+'<span><b>'+esc(M.short||"MAD 1")+'</b><small>'+esc(M.subject)+'</small></span></a><button class="railbtn" id="b-rail" type="button" aria-label="Collapse the menu" aria-expanded="true">'+'<svg class="ico" viewBox="0 0 24 24" aria-hidden="true"><rect x="3.5" y="4.5" width="17" height="15" rx="2"/><path d="M9.5 4.5v15M15.5 10l-2 2 2 2"/></svg></button></div>'
   +'<a class="hubback" href="'+esc(M.hubUrl)+'" title="Back to nerdhub">← nerdhub</a>'
   +'<div class="rail-exam">'+examSelect("rail-exam")+"</div>"+examSeg()
   +'<a class="cont" href="#home" title="Continue"><svg class="ico" viewBox="0 0 24 24" aria-hidden="true"><path d="M8 5.5v13l10-6.5z"/></svg><span class="lt"><b>Continue</b><small class="cl"></small></span></a>'
   +'<button class="search-btn" id="b-search" type="button" title="Search (/ or Ctrl K)">'+ico("search")+'<span>Search</span><kbd>/</kbd></button>'
   +'<nav class="nav" aria-label="Main">'+A.NAV.map(link).join("")+"</nav>"
   +'<div class="rgroup"><p class="rh" id="rtopics-h">Topics in this exam</p><nav class="nav rtopics" id="rtopics" aria-label="Topics"></nav></div>'
   +'<details class="rgroup more" id="rmore"><summary class="rh">Revise</summary><nav class="nav nav2" aria-label="Revise">'+A.NAV2.map(link).join("")+'<a href="#" id="b-f" data-n="formulas" title="Every formula and command in a side drawer">'+ico("f")+'<span class="lt"><b>Formula drawer</b><small>Every formula and command</small></span></a></nav></details>'
   +'<a class="setlink" href="#settings" data-n="settings" title="Settings">'+ico("gear")+'<span class="lt"><b>Settings</b><small>Theme, text size, exam dates, backup</small></span></a></div>';
  var tb=el("div","topbar");
  function xpBtn(id){return '<button class="xpbtn" id="'+id+'" type="button" aria-pressed="false" title="Open every solution, step and answer">Expand all</button>'}
  function menu(label,items){return '<div class="tmenu"><button type="button" class="tm-b" aria-expanded="false">'+label+' <svg class="chev" viewBox="0 0 12 12" aria-hidden="true"><path d="M3 4.5l3 3 3-3"/></svg></button><div class="tm-p" role="menu">'+items.map(function(n){return '<a role="menuitem" href="#'+n[0]+'" data-n="'+n[0]+'">'+ico(n[2])+'<span class="lt"><b>'+esc(n[1])+navCount(n[0])+"</b><small>"+esc(n[3])+"</small></span></a>"}).join("")+"</div></div>"}
  tb.innerHTML='<button class="iconbtn tb-rail" id="b-rail2" type="button" aria-label="Show or hide the topic list"><svg class="ico" viewBox="0 0 24 24" aria-hidden="true"><path d="M4 7h16M4 12h16M4 17h16"/></svg></button><a class="brand" href="#home">'+LOGO+'<span><b>'+esc(M.short||"MAD 1")+'</b></span><span class="tb-sub">Study</span></a>'
    +'<nav class="tb-nav" aria-label="Main"><a href="#home" data-n="home" class="tb-l">Learn</a>'+'<a href="#practice" data-n="practice" class="tb-l">Practice <em class="mc"></em></a>'+menu("Revise",A.NAV2)
      +'<a href="#panic" data-n="panic" class="tb-l tb-panic" title="24h Panic: the night before the exam">24h Panic</a>'
      +'<a href="#pinned" data-n="pinned" class="tb-l tb-pin" title="Pinned: your starred questions and traps" aria-label="Pinned"><span class="ni-star" aria-hidden="true"></span><em class="pin-n"></em></a>'
      +'<a href="#videos" data-n="videos" class="tb-l tb-videos" title="Videos: short clips for every topic" aria-label="Videos"><span class="ni-play" aria-hidden="true"></span><span class="tbv-t">Videos</span></a></nav>'
    +'<button class="tb-search" id="b-search3" type="button">'+ico("search")+'<span>Search notes, PYQs, terms</span><kbd>⌘ K</kbd></button>'
    +'<a class="cont tb-cont" href="#home"><span class="lt"><b>Start learning</b><small class="cl"></small></span><svg class="ico" viewBox="0 0 24 24" aria-hidden="true"><path d="M5 12h14M13 6l6 6-6 6"/></svg></a>'
    +xpBtn("b-xp")
    +'<button class="iconbtn" id="b-theme" type="button" aria-label="Switch dark mode"><svg class="ico" viewBox="0 0 24 24" aria-hidden="true"><path d="M20 14.5A8 8 0 0 1 9.5 4a8 8 0 1 0 10.5 10.5z"/></svg></button>'
    +'<div class="tmenu tm-r"><button type="button" class="iconbtn tm-b" aria-expanded="false" aria-label="More">'+ico("more")+'</button><div class="tm-p" role="menu">'
    +'<a role="menuitem" href="#" id="b-f2">'+ico("f")+'<span class="lt"><b>Formula drawer</b><small>Every formula and command</small></span></a>'
    +'<a role="menuitem" href="#settings" data-n="settings">'+ico("gear")+'<span class="lt"><b>Settings</b><small>Text size, source tags, exam dates, backup</small></span></a>'
    +'<a role="menuitem" href="'+esc(M.hubUrl)+'">'+ico("map")+'<span class="lt"><b>All courses</b><small>Back to nerdhub</small></span></a></div></div>';
  document.body.insertBefore(tb,$("#app-top"));
  function closeMenus(){$$(".tmenu.open").forEach(function(x){x.classList.toggle("open",false);x.querySelector(".tm-b").setAttribute("aria-expanded","false")})}
  $$(".tmenu",tb).forEach(function(mn){var b=mn.querySelector(".tm-b");b.onclick=function(e){e.stopPropagation();var o=!mn.classList.contains("open");closeMenus();mn.classList.toggle("open",o);b.setAttribute("aria-expanded",o)}});
  document.addEventListener("click",closeMenus);
  document.addEventListener("keydown",function(e){if(e.key==="Escape")closeMenus()});
  $("#b-search3").onclick=function(){openSearch()};
  $("#b-theme").onclick=function(){A.setTheme(document.documentElement.getAttribute("data-theme")!=="dark")};
  $("#b-f2").onclick=function(e){e.preventDefault();openFormulas()};
  $("#b-rail2").onclick=function(){setRail(!document.body.classList.contains("railmin"))};
  var mb=el("nav","mbar");mb.setAttribute("aria-label","Main (phone)");
  mb.innerHTML=[["home","Learn","map"],["videos","Videos","videos"],["practice","Practice","practice"],["cheatsheet","Revise","sheet"]].map(function(n){return '<a href="#'+n[0]+'" data-n="'+n[0]+'">'+ico(n[2])+"<span>"+n[1]+"</span></a>"}).join("")+'<a href="#" id="b-more" data-n="more">'+ico("more")+"<span>More</span></a>";
  document.body.appendChild(mb);
  var mt=el("div","mtop");mt.innerHTML='<a class="brand" href="#home">'+LOGO+'<span><b>'+esc(M.short||"MAD 1")+'</b></span></a><span class="mt-r">'+xpBtn("b-xp2")+'<a class="cont mini btn sm" href="#home">Start →</a><button class="iconbtn" id="b-search2" type="button" aria-label="Search">'+ico("search")+"</button></span>";
  document.body.insertBefore(mt,$("#main"));
  $$(".xpbtn").forEach(function(b){b.onclick=function(){A.setExpand(!A.load().prefs.expandAll)}});
  $("#b-more").onclick=function(e){e.preventDefault();document.body.classList.toggle("railopen")};
  $("#b-search2").onclick=function(){openSearch()};$("#b-search").onclick=function(){openSearch()};
  document.addEventListener("click",function(e){if(document.body.classList.contains("railopen")&&!e.target.closest("#app-top")&&!e.target.closest("#b-more"))document.body.classList.remove("railopen")});
  document.addEventListener("keydown",keys);
  var S0=A.load();$("#rmore").open=!!S0.prefs.moreOpen;$("#rmore").ontoggle=function(){var S=A.load();S.prefs.moreOpen=this.open;A.save()};
  $("#b-rail").onclick=function(){setRail(!document.body.classList.contains("railmin"))};
  $("#b-f").onclick=function(e){e.preventDefault();openFormulas()};
}
/* keyboard: / or Ctrl/Cmd K search; A-E or 1-5 pick an option of the active question; Enter submits that one question (never a whole mock) */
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
  if($(".sr")||document.body.dataset.page==="cards")return;
  var k=e.key.toLowerCase(),idx="abcde".indexOf(k);if(idx<0&&/^[1-5]$/.test(k))idx=+k-1;
  if(idx>=0||e.key==="Enter"){
    var c=pickCard();if(!c)return;
    if(idx>=0&&c._keys.pick(idx)){e.preventDefault();activeQ=c}
    else if(e.key==="Enter"&&!(document.activeElement&&document.activeElement.closest&&document.activeElement.closest("button,a,summary"))&&c._keys.submit()){e.preventDefault()}
  }
}
A.setTheme=function(d){document.documentElement.setAttribute("data-theme",d?"dark":"light");var S=A.load();S.prefs.dark=d;A.save()};
A.setLarge=function(on){document.documentElement.setAttribute("data-large",on?"on":"off");var S=A.load();S.prefs.large=on;A.save()};
/* Expand all: opens every collapsed block, step list, trace and question solution in the page, and keeps doing it as new content appears */
var xpObs=null,xpT=0;
A.expandAll=function(root){root=root||$("#main");if(!root)return;
  $$("details:not([open])",root).forEach(function(d){d.open=true});
  $$(".sr-steps",root).forEach(function(w){if(w.dataset.xp||!w.showAll)return;w.dataset.xp=1;w.showAll()});
  $$(".stepper .all",root).forEach(function(b){if(b.dataset.xp)return;b.dataset.xp=1;b.click()});
  $$(".ht [data-a=show]",root).forEach(function(b){if(b.dataset.xp)return;b.dataset.xp=1;b.click()});
  $$(".qcard",root).forEach(function(c){if(c.peek)c.peek()});
};
/* keep the reader on the same heading or question while content above it opens or closes */
function xpAnchor(){
  /* elements are remembered by their own text, because opening a group adds cards above and below */
  function list(){return $$("#main .qcard,#main h2,#main h3,#main section[id]").filter(function(e){return !e.closest(".peek,.sol")})}
  function key(e){return e.tagName+"|"+e.textContent.slice(0,200)}
  /* prefer something that starts on screen; otherwise whatever is at the top of the screen */
  var a=list(),i=0;while(i<a.length&&(!a[i].getClientRects().length||a[i].getBoundingClientRect().bottom<80))i++;
  for(var j=i;j<a.length;j++){var r=a[j].getBoundingClientRect();if(!a[j].getClientRects().length)continue;if(r.top>window.innerHeight*0.6)break;if(r.top>=60){i=j;break}}
  if(i>=a.length||window.scrollY<5)return function(){};
  var el0=a[i],k=key(el0),nth=a.slice(0,i).filter(function(e){return key(e)===k}).length,top=el0.getBoundingClientRect().top;
  return function(){var e=el0.isConnected?el0:list().filter(function(x){return key(x)===k})[nth];if(e&&e.getClientRects().length)window.scrollBy({top:e.getBoundingClientRect().top-top,behavior:"instant"})};
}
A.setExpand=function(on){var S=A.load(),was=!!S.prefs.expandAll,page=document.body.dataset.page,back=was!==!!on?xpAnchor():null;
  S.prefs.expandAll=on;A.save();
  $$("#s-xp").forEach(function(b){b.setAttribute("aria-checked",on)});$$(".xpbtn").forEach(function(b){b.setAttribute("aria-pressed",on);b.textContent=on?"Collapse all":"Expand all"});
  if(xpObs){xpObs.disconnect();xpObs=null}
  if(was&&!on&&window.NHPyq)NHPyq.forgetOpen();
  /* closing: draw the page afresh, so everything that was opened is closed again (a running mock is left alone) */
  if(was&&!on&&page&&page!=="mock"&&page!=="settings"){A._keepScroll=true;A.route()}
  if(on&&$("#main")){xpObs=new MutationObserver(function(){clearTimeout(xpT);xpT=setTimeout(function(){A.expandAll()},60)});xpObs.observe($("#main"),{childList:true,subtree:true});A.expandAll()}
  /* opening goes on in steps, so hold the place for a moment, unless the reader starts scrolling */
  if(back){var n=0,stop=false,halt=function(){stop=true};["wheel","touchstart","keydown"].forEach(function(ev){window.addEventListener(ev,halt,{once:true,passive:true})});
    var hold=function(){if(stop)return;back();if(++n<20)setTimeout(hold,150)};setTimeout(hold,80)}
};
A.setTags=function(on){document.body.classList.toggle("showtags",on);var S=A.load();S.prefs.tags=on;A.save()};
function setRail(min){document.body.classList.toggle("railmin",min);var b=$("#b-rail");if(b){b.setAttribute("aria-expanded",!min);b.setAttribute("aria-label",min?"Expand the menu":"Collapse the menu")}var S=A.load();S.prefs.railmin=min;A.save()}
A.badge=function(){var S=A.load(),n=0;Object.keys(S.ans).forEach(function(k){var a=S.ans[k];if(!a.ok||a.conf==="Unsure"||a.conf==="Guess")n++});$$(".mc").forEach(function(m){m.textContent=n?String(n):""})};

/* ---------- router ---------- */
A.parseHash=function(h){
  h=(h||location.hash||"#home").replace(/^#/,"").split("#")[0];var p=h.split("/").map(function(x){try{return decodeURIComponent(x)}catch(e){return x}});
  return {page:p[0]||"home",parts:p.slice(1)};
};
A.PHASE_E=[];
/* the visual cheat sheet: topics whose cards are written; its files are fetched only when the page is opened */
A.CHEAT_TOPICS=["flask-core","db-sql","rest-api","sys-perf","frontend","python-fund","templating","web-arch"];
var CHEAT=["js/cheat.js"].concat(A.CHEAT_TOPICS.map(function(id){return "js/cheat-data/"+id+".js"}));
/* what a page needs before it can draw. Home, week, settings, exam day and refreshers need no topic file. */
var EXAM_PAGES=["practice","mock","cheat","cheatsheet","things","traps","coverage","score","plan","glossary"];
var ALL_PAGES=["mistakes","cards","search"];   /* these read every topic, whatever exam is selected */
var TEACHER="js/data/teacher.js";
var PROOF=["js/backtest.js","js/data/backtest.js"];   /* PYQ Proof: fetched only when #proof is opened */
var PANIC=["js/panic.js","js/data/backtest.js"];   /* 24h Panic: fetched only when #panic is opened */
function examReady(e){return A.examTopics(e).every(function(m){return A.packsLoaded(m.id,e)})}
A.needs=function(r){
  var p=r.page,a=r.parts;
  if(p==="topic"){var m=A.topicMeta(a[0]),more=[TEACHER].concat(/^(revise|remember|cheat)$/.test(a[1]||"")?CHEAT:[]);if(m&&A.isReady(m)&&!(A.packsLoaded(m.id)&&more.every(function(f){return A._done[f]})))return function(){return Promise.all([A.ensure(m.id)].concat(more.map(A.loadFile)))};return null}
  if(p==="videos")return A.videoFiles.every(function(f){return A._done[f]})?null:function(){return Promise.all(A.videoFiles.map(A.loadFile))};
  if(p==="proof"||p==="panic"){
    var extra=p==="proof"?PROOF:PANIC;
    if(examReady("q2")&&extra.every(function(f){return A._done[f]}))return null;
    return function(){return Promise.all([A.ensureExam("q2")].concat(extra.map(A.loadFile)))};
  }
  if(p==="pyq"){var h=A.pyqHome(a[0]);return h&&!A.packsLoaded(h.topic,h.exam)?function(){return A.ensure(h.topic,h.exam)}:null}
  if(p==="cheat"||p==="cheatsheet"){
    var e=A.exam();
    if(examReady(e)&&CHEAT.every(function(f){return A._done[f]}))return null;
    return function(){return Promise.all([A.ensureExam(e)].concat(CHEAT.map(A.loadFile)))};
  }
  var ex=ALL_PAGES.indexOf(p)>=0?"all":EXAM_PAGES.indexOf(p)>=0?A.exam():null;
  return ex&&!examReady(ex)?function(){return A.ensureExam(ex)}:null;
};
function loadingPage(root){root.innerHTML='<div class="page"><p class="loading" role="status">Loading…</p></div>'}
function retryPage(root,e){
  console.warn(String(e&&e.message||e));
  root.innerHTML='<div class="page"><div class="box loadfail" role="alert"><h2>Could not load, try again</h2><p>A file of this page did not arrive. Your progress is safe.</p><button class="btn" id="b-retry" type="button">Try again</button></div></div>';
  $("#b-retry",root).onclick=function(){A.route()};
}
var routeNo=0;
A.route=function(){
  var r0=A.parseHash(),no=++routeNo,need=A.needs(r0);
  if(need){
    var main=$("#main");if(A.cleanup){try{A.cleanup()}catch(e){console.error(e)}A.cleanup=null}
    document.body.classList.remove("railopen");document.body.dataset.page=r0.page;loadingPage(main);document.documentElement.dataset.loading="1";
    need().then(function(){if(no!==routeNo)return;delete document.documentElement.dataset.loading;A.route()},
      function(e){if(no!==routeNo)return;delete document.documentElement.dataset.loading;retryPage(main,e);A.railTopics()});
    return;
  }
  delete document.documentElement.dataset.loading;
  if(A.cleanup){try{A.cleanup()}catch(e){console.error(e)}A.cleanup=null}
  var r=A.parseHash(),root=$("#main"),page=r.page;root.innerHTML="";
  document.body.classList.remove("railopen");document.body.dataset.page=page;
  var navKey=A.superOf(page)||page;
  $$("[data-n]").forEach(function(a){var on=a.dataset.n===navKey||(page==="topic"&&a.dataset.n==="home"&&a.closest(".mbar"));a.classList.toggle("on",on);if(on)a.setAttribute("aria-current","page");else a.removeAttribute("aria-current")});
  try{
    if(page==="exam"){var ex=r.parts[0];if(ex&&(ex==="all"||A.manifest.exams[ex])){A.setExam(ex);$$(".exsel").forEach(function(s){s.value=ex})}A.pages.home(root)}
    else if(A.pages[page])A.pages[page](root,r.parts);
    else A.pages.home(root);
  }catch(e){root.innerHTML='<div class="page"><div class="box"><h2>Something went wrong</h2><pre style="white-space:pre-wrap">'+esc(String(e&&e.stack||e))+"</pre></div></div>";console.error(e)}
  var S=A.load();if(page!=="settings"&&page!=="search"){S.prefs.last=location.hash||"#home";A.save()}
  A.math(root);A.badge();A.paintPins();A.railTopics();updContinue();syncXp();
  var h1=root.querySelector("h1");A.homeTitle=A.homeTitle||document.title;/* the home page keeps its search title */
  document.title=page==="home"?A.homeTitle:(h1?h1.textContent.trim()+" · ":"")+A.manifest.short+" · nerdhub";
  if(!A._keepScroll)window.scrollTo({top:0,left:0,behavior:"instant"});A._keepScroll=false;
  if(A._after){var f=A._after;A._after=null;setTimeout(f,40)}
};

/* ---------- search ---------- */
var IX=null;
function strings(o,out){if(o==null)return;if(typeof o==="string")out.push(o);else if(Array.isArray(o))o.forEach(function(x){strings(x,out)});else if(typeof o==="object")Object.keys(o).forEach(function(k){if(k!=="svg")strings(o[k],out)})}
A.buildSearch=function(){
  IX=[];
  A.manifest.topics.forEach(function(m){var t=A.topics[m.id];
    IX.push({k:"Topic",t:m.name,sub:m.why,x:(m.name+" "+m.why+" "+(m.subs||[]).map(function(s){return s.name+" "+(s.aliases||[]).join(" ")}).join(" ")).toLowerCase(),go:"#topic/"+m.id});
    A.sectionsOf(m.id).forEach(function(s){var a=[];strings([s.title,s.studying,s.plain,s.core,s.deep],a);IX.push({k:"Lesson",t:s.title,sub:(t||m).name,x:A.plain(a.join(" ")).toLowerCase(),go:"#topic/"+m.id+"/lesson/"+s.id})});
  });
  Object.keys(A.packs).forEach(function(ex){A.manifest.topics.map(function(m){return m.id}).filter(function(tid){return A.packs[ex][tid]}).forEach(function(tid){A.packs[ex][tid].pyqs.forEach(function(q){var a=[];strings([q.stem,q.options,q.id],a);IX.push({k:"PYQ",t:(q.paper||"")+" Q"+(q.qno||"")+" · id "+q.id,sub:(A.topicMeta(tid)||{}).short+" · "+A.plain(q.stem).slice(0,90),x:A.plain(a.join(" ")).toLowerCase()+" "+q.id,go:"#pyq/"+q.uid})})})});
  A.glossary.forEach(function(g){IX.push({k:"Term",t:g.term,sub:A.plain(g.def).slice(0,100),x:(g.term+" "+(g.alias||[]).join(" ")+" "+g.def).toLowerCase(),go:"#glossary"})});
};
A.searchHits=function(q){
  if(!IX)A.buildSearch();q=q.toLowerCase().trim();if(q.length<2)return [];
  var words=q.split(/\s+/),hits=[];
  IX.forEach(function(e){var sc=0;words.forEach(function(w){if(e.t.toLowerCase().indexOf(w)>=0)sc+=5;if(e.x.indexOf(w)>=0)sc+=1;else sc-=100});if(sc>0)hits.push([sc,e])});
  hits.sort(function(a,b){return b[0]-a[0]});return hits.slice(0,40).map(function(h){return h[1]});
};
A.hitsHTML=function(hits){return hits.map(function(e){return '<a class="hit" href="'+esc(e.go)+'"><b>'+esc(e.t)+'</b> <span class="pill">'+e.k+"</span><small>"+esc(e.sub||"")+"</small></a>"}).join("")||'<p class="mute">No match.</p>'};
function openSearch(){
  if($(".sr"))return;
  var sr=el("div","sr",'<div class="pn" role="dialog" aria-modal="true" aria-label="Search"><input type="search" id="sq" placeholder="Search lessons, PYQs (text or bank id) and terms" aria-label="Search" autocomplete="off"><div id="sres" aria-live="polite"></div><p class="sr-foot"><kbd>Esc</kbd> closes · <a href="#search">open the search page</a></p></div>');document.body.appendChild(sr);
  var inp=$("#sq",sr),prevFocus=document.activeElement;inp.focus();
  var state="loading";
  function fill(){state="loading";show();A.ensureExam("all").then(function(){state="ready";if(document.body.contains(sr))show()},function(){state="failed";if(document.body.contains(sr))show()})}
  function show(){
    var out=$("#sres",sr),q=inp.value.trim();
    out.innerHTML=(state==="failed"?'<div class="loadfail" role="alert"><p>Could not load, try again. Some results are missing.</p><button class="btn sm" id="sr-retry" type="button">Try again</button></div>':state==="loading"?'<p class="mute loading" role="status">Loading…</p>':"")
      +(!q?"":q.length<2?'<p class="mute">Type at least two letters.</p>':A.hitsHTML(A.searchHits(q)));
    var b=$("#sr-retry",sr);if(b)b.onclick=function(e){e.stopPropagation();inp.focus();fill()};
  }
  function close(){sr.remove();document.removeEventListener("keydown",k);if(prevFocus&&prevFocus.focus)prevFocus.focus()}
  function k(e){if(e.key==="Escape")close()}
  document.addEventListener("keydown",k);
  sr.onclick=function(e){if(e.target===sr||e.target.closest("a"))setTimeout(close,0)};
  inp.oninput=show;fill();
}
A.openSearch=openSearch;
/* ---------- formula drawer ---------- */
function openFormulas(){
  var sc=el("div","scrim"),d=el("aside","drawer open");d.setAttribute("aria-label","Formula drawer");
  document.body.appendChild(sc);document.body.appendChild(d);
  function close(){d.remove();sc.remove();document.removeEventListener("keydown",k)}function k(e){if(e.key==="Escape")close()}
  document.addEventListener("keydown",k);sc.onclick=close;
  function frame(body){d.innerHTML='<button class="btn sm ghost x" type="button">Close</button><h3>Formulas and commands</h3>'+body;$(".x",d).onclick=close;A.math(d);$(".x",d).focus()}
  function draw(){
    var h="",any=false;
    A.examTopics(A.exam()).forEach(function(m){var t=A.topics[m.id];if(!t||!t.remember||!t.remember.formulas||!t.remember.formulas.length)return;any=true;
      h+='<h4 class="dr-h">'+esc(t.name)+"</h4>"+A.rawTable(["Formula","Means","When"],t.remember.formulas.map(function(f){return ["$"+esc(f.tex)+"$",A.inline(f.means||""),A.inline(f.when||"")]}))});
    frame(any?h:'<p class="mute">No formulas yet: they appear here as topics are built.</p>');
  }
  function fill(){
    frame('<p class="mute loading" role="status">Loading…</p>');
    A.ensureExam(A.exam()).then(function(){if(document.body.contains(d))draw()},function(){if(!document.body.contains(d))return;
      frame('<div class="loadfail" role="alert"><p>Could not load, try again.</p><button class="btn sm" id="dr-retry" type="button">Try again</button></div>');$("#dr-retry",d).onclick=fill});
  }
  fill();
}
A.openFormulas=openFormulas;
/* ---------- glossary popover ---------- */
/* Hover or keyboard focus previews a term; a click, tap, Enter or Space pins it. Esc or an outside click closes. */
var GP={pop:null,at:null,pinned:false,timer:0,quiet:false,still:false};   /* still: ignore hover until the mouse moves */
document.addEventListener("pointermove",function(){GP.still=false},{passive:true});
function glClose(refocus){
  clearTimeout(GP.timer);if(!GP.pop)return;
  var at=GP.at;GP.pop.remove();GP.pop=GP.at=null;GP.pinned=false;at.setAttribute("aria-expanded","false");at.removeAttribute("aria-controls");
  if(refocus&&at.isConnected){GP.quiet=true;at.focus({preventScroll:true});GP.quiet=false}
}
function glPlace(){
  var p=GP.pop,r=GP.at.getBoundingClientRect(),vw=document.documentElement.clientWidth,vh=window.innerHeight,w=Math.min(340,vw-16);
  p.style.width=w+"px";p.style.maxHeight=(vh-16)+"px";
  var h=p.offsetHeight,top=r.bottom+8;if(top+h>vh-8)top=r.top-h-8;
  p.style.left=Math.max(8,Math.min(vw-w-8,r.left+r.width/2-w/2))+"px";p.style.top=Math.max(8,Math.min(vh-h-8,top))+"px";
}
function glOpen(g,pin){
  clearTimeout(GP.timer);
  if(GP.at===g){GP.pinned=GP.pinned||pin;return}
  var d=A.glossary[+g.dataset.g];if(!d)return;
  glClose();
  var p=el("div","glpop");p.id="gltip";p.setAttribute("role","dialog");p.setAttribute("aria-label","Definition of "+d.term);
  p.innerHTML='<b class="glpop-t">'+esc(d.term)+"</b><p>"+A.inline(d.def)+"</p>"+(d.ex?'<p class="glpop-x"><i>Example.</i> '+A.inline(d.ex)+"</p>":"")+'<a href="#glossary/'+A.glSlug(d.term)+'">Open in glossary →</a>';
  document.body.appendChild(p);GP.pop=p;GP.at=g;GP.pinned=pin;g.setAttribute("aria-expanded","true");g.setAttribute("aria-controls","gltip");
  A.math(p);glPlace();
}
function glTerm(n){return n&&n.closest?n.closest(".gl"):null}
function glInside(n){return !!(n&&GP.pop&&(GP.pop.contains(n)||GP.at.contains(n)))}
document.addEventListener("pointerover",function(e){
  if(e.pointerType!=="mouse")return;
  if(glInside(e.target)){clearTimeout(GP.timer);return}
  var g=glTerm(e.target);if(g&&!GP.pinned&&!GP.still)glOpen(g,false);
});
document.addEventListener("pointerout",function(e){
  if(e.pointerType!=="mouse"||GP.pinned||!glInside(e.target)||glInside(e.relatedTarget))return;
  clearTimeout(GP.timer);GP.timer=setTimeout(glClose,180);
});
document.addEventListener("focusin",function(e){var g=glTerm(e.target);if(g&&!GP.quiet&&g.matches(":focus-visible"))glOpen(g,false)});
document.addEventListener("focusout",function(e){if(glInside(e.target)&&e.relatedTarget&&!glInside(e.relatedTarget))glClose()});
document.addEventListener("click",function(e){
  var g=glTerm(e.target);
  if(g){e.preventDefault();if(GP.at===g&&GP.pinned)glClose();else glOpen(g,true);return}
  if(!GP.pop)return;
  var go=GP.pop.contains(e.target)&&e.target.closest("a");
  if(go){var at=GP.at;A.glFrom={hash:location.hash,y:window.scrollY,g:at.dataset.g,deep:!!at.closest("details.deep")}}
  if(go||!GP.pop.contains(e.target))glClose();
},true);
/* from a glossary card back to the word that was being read (the page is drawn afresh, so find it again) */
A.glBack=function(){
  var f=A.glFrom;if(!f)return;A.glFrom=null;A._keepScroll=true;GP.still=true;   /* the word may scroll in under a resting mouse */
  A._after=function(){
    var d=f.deep&&$("#main details.deep");if(d)d.open=true;
    setTimeout(function(){var g=$('#main .gl[data-g="'+f.g+'"]');
      if(g&&g.getClientRects().length){g.scrollIntoView({block:"center",behavior:"instant"});GP.quiet=true;g.focus({preventScroll:true});GP.quiet=false}else window.scrollTo({top:f.y,behavior:"instant"})},60);
  };
  location.hash=f.hash;
};
document.addEventListener("keydown",function(e){
  var g=glTerm(e.target);
  if(g&&(e.key==="Enter"||e.key===" ")){e.preventDefault();if(GP.at===g&&GP.pinned)glClose();else glOpen(g,true);return}
  if(!GP.pop)return;
  if(e.key==="Escape"){glClose(glInside(document.activeElement));return}
  if(e.key!=="Tab")return;
  /* the card sits at the end of the page, so Tab steps into its link and back out by hand */
  if(g===GP.at&&!e.shiftKey){e.preventDefault();GP.pinned=true;GP.pop.querySelector("a").focus()}
  else if(GP.pop.contains(e.target)){if(e.shiftKey)e.preventDefault();glClose(true)}
});
window.addEventListener("scroll",function(e){
  if(!GP.pop||GP.pop.contains(e.target))return;
  var r=GP.at.getBoundingClientRect();if(!GP.at.isConnected||r.bottom<0||r.top>window.innerHeight)glClose();else glPlace();
},{capture:true,passive:true});
window.addEventListener("resize",function(){if(GP.pop)glPlace()});
window.addEventListener("hashchange",function(){glClose()});
/* ---------- boot ---------- */
/* a topic file arrived: the question index and the search index are rebuilt */
A.onData=function(){A.buildIndex();IX=null};
/* no topic file is fetched here: each page asks for what it needs (A.needs) */
A.boot=function(){
  var extra=/[?&]fixture=1/.test(location.search)?["tests/fixture/fixture.js"]:[];
  extra.reduce(function(p,f){return p.then(function(){return A.loadFile(f)})},Promise.resolve()).then(function(){
      var S=A.load();
      if(S.prefs.railmin)document.body.classList.add("railmin");
      A.buildGlossary();A.buildIndex();buildTop();
      var sysDark=!!(window.matchMedia&&matchMedia("(prefers-color-scheme: dark)").matches);
      document.documentElement.setAttribute("data-theme",(S.prefs.dark!=null?S.prefs.dark:sysDark)?"dark":"light");
      A.setLarge(!!S.prefs.large);A.setTags(!!S.prefs.tags);A.setExpand(!!S.prefs.expandAll);
      if(!A.storeOK)$("#main").insertAdjacentHTML("beforebegin",'<div class="storewarn" role="status">This browser blocks storage, so progress lasts only for this visit. Use Settings → Export to keep it.</div>');
      if(S.migratedFrom){A.toast("Progress carried over from an older version");delete S.migratedFrom;A.save()}
      window.addEventListener("hashchange",A.route);
      var xt=0;new MutationObserver(function(){clearTimeout(xt);xt=setTimeout(syncXp,80)}).observe($("#main"),{childList:true,subtree:true});
      A.route();
      document.documentElement.dataset.ready="1";
  }).catch(function(e){console.error(e);$("#main").innerHTML='<div class="page"><div class="box loadfail" role="alert"><h2>Could not load, try again</h2><button class="btn" type="button" onclick="location.reload()">Try again</button></div></div>'});
};
})();
