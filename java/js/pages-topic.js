/* Pages: topic in six tabs (Overview, Lessons, Teacher mode, PYQs, Test, Revise) and single PYQ. */
(function(){
"use strict";
var A=window.APP,esc=A.esc,el=A.el,$=A.$,$$=A.$$;
function rich(s){return A.renderRich(s)}
function copy(k,d){var c=(A.flavour||{}).copy||{};return c[k]!=null?c[k]:d}
/* a rule is either maths (typeset) or, for code rules, plain text with backticks */
A.ruleCell=function(tex){return String(tex).indexOf("`")>=0?A.inline(tex):"$"+esc(tex)+"$"};
A.ruleTable=function(list){return A.rawTable(["Rule","Means","When","Breaks when"],list.map(function(f){return [A.ruleCell(f.tex),A.inline(f.means||""),A.inline(f.when||""),A.inline(f.breaksWhen||"")]}))};
/* ---------- big picture ---------- */
function mindmap(mm){
  var B=mm.branches,W=900,Lf=[],Rt=[];B.forEach(function(b,i){(i%2?Rt:Lf).push(b)});
  function boxH(b){return 30+b.kids.length*17}
  var Hn=Math.max(Lf.reduce(function(a,b){return a+boxH(b)+16},0),Rt.reduce(function(a,b){return a+boxH(b)+16},0))+30,cy=Hn/2;
  var s='<svg class="fig-svg mm-svg" viewBox="0 0 '+W+" "+Hn+'" role="img" aria-label="Mind map of the topic"><g class="mm-root"><rect x="'+(W/2-95)+'" y="'+(cy-26)+'" width="190" height="52" rx="26"/><text x="'+(W/2)+'" y="'+(cy+5)+'" text-anchor="middle">'+esc(mm.center)+"</text></g>";
  function side(arr,left){var y=15;arr.forEach(function(b){var h=boxH(b),x=left?20:W-290,w=270,ym=y+h/2,x0=left?x+w:x,x1=W/2+(left?-95:95);
    s+='<path class="mm-link" d="M'+x1+" "+cy+" C"+((x1+x0)/2)+" "+cy+" "+((x1+x0)/2)+" "+ym+" "+x0+" "+ym+'"/><rect class="mm-box" x="'+x+'" y="'+y+'" width="'+w+'" height="'+h+'" rx="10"/><text class="mm-t" x="'+(x+12)+'" y="'+(y+21)+'">'+esc(b.t)+"</text>";
    b.kids.forEach(function(k,i){s+='<text class="mm-k" x="'+(x+12)+'" y="'+(y+40+i*17)+'">• '+esc(k)+"</text>"});y+=h+16})}
  side(Lf,true);side(Rt,false);return s+"</svg>";
}
function bigPicture(t,m){
  var w=el("section","box bigpic"),tabs=["The story","Mind map","How ideas connect","Where the marks are","Roadmap"],tb=el("div","tabs"),body=el("div","bp-body"),closed=!!A.load().prefs.bpClosed;
  w.innerHTML='<div class="bp-head"><div><h2>Start here: the big picture</h2><p>Read this once first: what the topic is about, why it matters, how the pieces fit.</p></div><button type="button" class="btn sm ghost bp-toggle"></button></div>';
  tb.setAttribute("role","tablist");tb.setAttribute("aria-label","The big picture");
  tabs.forEach(function(n,i){var b=el("button",i===0?"on":"",'<span class="bp-n">'+(i+1)+"</span> "+n);b.type="button";b.setAttribute("role","tab");b.setAttribute("aria-selected",i===0);
    b.onclick=function(){$$("button",tb).forEach(function(x,k){x.classList.toggle("on",k===i);x.setAttribute("aria-selected",k===i)});draw(i)};tb.appendChild(b)});
  function draw(cur){
    var h="";
    if(cur===0)h='<div class="prose">'+rich(t.story)+"</div>";
    if(cur===1)h='<div class="mm">'+mindmap(t.mindmap)+'</div><ul class="outline-list">'+t.mindmap.branches.map(function(b){return "<li><b>"+esc(b.t)+"</b><ul>"+b.kids.map(function(k){return "<li>"+esc(k)+"</li>"}).join("")+"</ul></li>"}).join("")+"</ul>";
    if(cur===2)h='<ul class="bp-conn">'+(t.connect||[]).map(function(c){return '<li><span class="bp-pair"><b>'+esc(c[0])+'</b> <span aria-hidden="true">→</span> <b>'+esc(c[1])+"</b></span><span>"+A.inline(c[2])+"</span></li>"}).join("")+"</ul>";
    if(cur===3){var cm=A.conceptMarks(t.id),keys=Object.keys(cm).sort(function(a,b){return cm[b].marks-cm[a].marks}),tot=keys.reduce(function(a,k){return a+cm[k].marks},0),max=keys.length?cm[keys[0]].marks:1;
      h='<p class="sub">Counted from this topic\'s past questions for '+esc(A.examLabel(A.exam()))+". It shows what was asked before, not a prediction.</p>"+(keys.length?'<div class="hbars">'+keys.map(function(k){var c=t.concepts&&t.concepts[k];return '<div class="hbar"><span class="hb-l">'+A.inline(c?c.name:k)+'</span><span class="hb-t"><i style="width:'+Math.round(100*cm[k].marks/(max||1))+'%"></i></span><span class="hb-v">'+A.fmt(cm[k].marks)+" marks ("+Math.round(100*cm[k].marks/(tot||1))+"%), "+cm[k].n+" Qs</span></div>"}).join("")+"</div>":'<p class="mute">No PYQs are loaded for this topic yet.</p>')}
    if(cur===4)h='<ol class="prose roadmap">'+(t.roadmap||[]).map(function(r){return '<li><a href="#topic/'+t.id+"/lesson/"+esc(r[1])+'">'+esc(r[0])+"</a></li>"}).join("")+"</ol>";
    body.innerHTML=h;A.math(body);
  }
  var tg=w.querySelector(".bp-toggle");
  function paint(){w.classList.toggle("closed",closed);tg.textContent=closed?"Expand":"Collapse";tg.setAttribute("aria-expanded",!closed)}
  tg.onclick=function(){closed=!closed;var S=A.load();S.prefs.bpClosed=closed;A.save();paint()};
  w.appendChild(tb);w.appendChild(body);draw(0);paint();return w;
}
/* ---------- orientation: what, why for this exam, what the questions look like, how it connects ---------- */
function orientation(t,m){
  var ex=A.exam(),pyqs=A.pyqsOf(m.id,ex),pk=A.packOf(m.id,ex)||{},w=el("section","orient");
  var subs={},papers={},kinds={MCQ:0,MSQ:0,num:0};
  pyqs.forEach(function(q){var s=subs[q.sub]=subs[q.sub]||{n:0,mk:0};s.n++;s.mk+=+q.marks||0;papers[q.paper]=1;var k=q.type==="COMP"?q.childType:q.type;if(k==="MSQ")kinds.MSQ++;else if(k==="NUM"||k==="SA")kinds.num++;else kinds.MCQ++});
  var marks=pyqs.reduce(function(a,q){return a+(+q.marks||0)},0),np=Object.keys(papers).length;
  var h='<p class="kicker">Orientation</p><h2>What you will learn and why</h2>'+(t.intro?'<div class="prose">'+rich(t.intro)+"</div>":"");
  if(t.checklist&&t.checklist.length)h+='<h3 class="h3">By the end you can</h3><ul class="prose can">'+t.checklist.map(function(c){var x=String(c).replace(/^I can /,"");return "<li>"+A.inline(x.charAt(0).toUpperCase()+x.slice(1))+"</li>"}).join("")+"</ul>";
  if(pyqs.length){
    h+='<h3 class="h3">Why this topic matters for '+esc(A.examLabel(ex))+"</h3><p class=\"sub\">Counted from the past papers in this course, not a prediction.</p>";
    h+=A.rawTable(["What the past questions ask","PYQs","Marks"],(m.subs||[]).filter(function(s){return subs[s.id]}).map(function(s){return [A.inline(s.name),String(subs[s.id].n),A.fmt(subs[s.id].mk)]}));
    h+='<div class="prose"><p>In total <mark><b>'+pyqs.length+" PYQs worth "+A.fmt(marks)+" marks</b></mark> across "+np+" paper"+(np===1?"":"s")+" ("+[kinds.MCQ+" single-answer",kinds.MSQ+" multiple-answer",kinds.num+" numeric or typed"].filter(function(x){return !/^0 /.test(x)}).join(", ")+").</p></div>";
  }
  if(pk.patterns&&pk.patterns.length)h+='<h3 class="h3">What the questions look like</h3>'+A.rawTable(["Pattern","PYQs","Your first move"],pk.patterns.slice().sort(function(a,b){return b.count-a.count}).map(function(p){return ["<b>"+esc(p.name)+"</b><br><small>"+A.inline(p.cue)+"</small>",String(p.count),A.inline(p.firstMove)]}));
  var cues=t.remember&&t.remember.cues;
  if(cues&&cues.length)h+='<h3 class="h3">Exam wording that points to the method</h3>'+A.rawTable(["When the question says","Think"],cues.map(function(c){return [A.inline(c[0]),A.inline(c[1])]}));
  var before=(m.uses||[]).map(A.topicMeta).filter(Boolean),after=A.manifest.topics.filter(function(o){return (o.uses||[]).indexOf(m.id)>=0&&!o.fixture});
  function links(list){return list.map(function(o){return '<a href="#topic/'+o.id+'">'+esc(o.short)+"</a>"}).join(", ")}
  if(before.length||after.length)h+='<h3 class="h3">How this topic connects</h3><div class="prose"><p>'+(before.length?"It builds on "+links(before)+". ":"")+(after.length?links(after)+" build"+(after.length===1?"s":"")+" on it.":"")+"</p></div>";
  h+='<div class="howto"><p class="kicker">How to use this page</p><p>Read each lesson top to bottom. In a worked example, say the next step before you reveal it. Answer the checks at the end of the lesson, then try each past question before opening its solution.</p></div>';
  w.innerHTML=h;return w;
}
/* short clips: both files are fetched only when a topic page or #videos is opened (never on the home page) */
/* the strip's frame, drawn at once so the videos are visible while their two files are still on the way */
function videoBox(){var s=el("div","vids-slot");s.innerHTML='<details class="vids" open><summary><b class="ni-play">Watch Just Enough</b><small>Loading clips…</small></summary></details>';return s}
/* the clips arrive after the page is drawn: if the reader is already below the strip, they stay where they are */
function steady(box,change){
  var below=box.isConnected&&box.getBoundingClientRect().bottom<=0,h=box.offsetHeight,de=document.documentElement;
  if(below)de.style.overflowAnchor="none";
  change();
  if(below){window.scrollBy({top:box.offsetHeight-h,behavior:"instant"});de.style.overflowAnchor=""}
}
function videoFailed(slot,again){
  slot.querySelector("small").textContent="The video list did not load.";
  var b=el("button","vids-b vids-retry","Try again");b.type="button";b.onclick=function(){slot.innerHTML=videoBox().innerHTML;again()};
  var w=el("div","vids-in");w.appendChild(b);slot.querySelector(".vids").appendChild(w);
}
function videoFiles(){return A.loadFile("js/data/videos.js").then(function(){return A.loadFile("js/videos.js")})}
function videoSlot(id,opts){
  var slot=videoBox();
  (function load(){videoFiles().then(function(){steady(slot,function(){A.videoStrip(slot,id,opts)})},function(e){console.warn(e.message);videoFailed(slot,load)})})();
  return slot;
}
/* the button beside a lesson: back up to the strip, with every clip of the chosen language shown */
function watchClips(){
  var d=$("#main .vids");if(!d)return;d.open=true;
  var more=d.querySelector('.vids-all[aria-expanded="false"]');if(more)more.click();
  d.scrollIntoView({block:"start",behavior:"instant"});d.querySelector("summary").focus({preventScroll:true});
}
/* all clips, grouped by topic */
A.pages.videos=function(root){
  var p=el("div","page videos-page",'<nav class="crumb"><a href="#home">Course</a><span>Videos</span></nav><h1>Videos</h1><p class="sub">Watch Just Enough: short clips for each topic, in Hinglish or English. Nothing loads from YouTube until you press Play clip.</p><p class="loading" role="status">Loading…</p>');root.appendChild(p);
  (function load(){videoFiles().then(function(){
    if(!p.isConnected)return;
    var w=p.querySelector(".loading");if(w)w.remove();
    A.manifest.topics.forEach(function(m){
      if(!window.NERDHUB_VIDEOS.some(function(v){return v.topicId===m.id}))return;
      var s=el("section","vgroup"),slot=el("div","vids-slot");s.appendChild(slot);A.videoStrip(slot,m.id,{name:m.name,all:true});
      s.appendChild(el("p","vgo",'<a href="#topic/'+m.id+'">Open the topic: '+esc(m.short||m.name)+" →</a>"));p.appendChild(s);
    });
  },function(e){
    console.warn(e.message);if(!p.isConnected)return;
    var w=p.querySelector(".loading");w.innerHTML='The video list did not load. <button class="btn sm" type="button">Try again</button>';
    w.querySelector("button").onclick=function(){w.textContent="Loading…";load()};
  })})();
};
function refresherCard(r){
  var up=r.upgradesTo&&A.isReady(A.topicMeta(r.upgradesTo));
  return '<a class="rfcard" href="'+(up?"#topic/"+esc(r.upgradesTo):"#refresher/"+esc(r.id))+'"><b>'+esc(r.title)+"</b><small>"+(up?"Now a full topic: open the lesson":esc(r.summary||"Short refresher"))+"</small></a>";
}
A.refresherCard=refresherCard;
/* ---------- the topic's progress card, redrawn whenever progress is saved ---------- */
function readyInner(st,m){
  var S=A.load();
  return NHEngine.topicmap.panel(st.pct,[{label:"Lessons read",done:st.read,total:st.secs,read:A.sectionsOf(m.id).map(function(s){return !!S.read[m.id+":"+s.id]})},{label:"Checks right",done:st.checksOk,total:st.checks},
    {label:"PYQs solved",done:st.solved,total:st.pyqs},{label:"Topic test",done:Math.round((st.test||0)*100),total:100,text:st.test?Math.round(st.test*100)+"%":"not yet"}]);
}
var readyTimer=0,readyLast="";
function refreshReady(){
  var box=document.querySelector("#main .t-ready"),p=A.parseHash();if(!box||p.page!=="topic")return;
  var m=A.topicMeta(p.parts[0]);if(!m)return;
  var st=A.topicStats(m),html=readyInner(st,m);if(readyLast===m.id+html)return;
  readyLast=m.id+html;box.innerHTML=html;box.className="t-ready "+A.stateOf(m,st);A.railTopics();A.updContinue();
}
var saveNow=A.save;
A.save=function(){saveNow.apply(this,arguments);clearTimeout(readyTimer);readyTimer=setTimeout(refreshReady,150)};
/* ---------- one lesson ---------- */
function lesson(art,t,m,sec,cur,secs){
  var S=A.load(),base="#topic/"+t.id,where={topic:t.id,sec:sec.id},ctx={seen:{},where:where};
  art.innerHTML='<p class="kicker">Lesson '+(cur+1)+" of "+secs.length+" · about "+A.sectionMins(sec)+" min"+(sec.patch?' <span class="pill">added for '+esc(A.examLabel(A.exam()))+"</span>":"")+"</p><h2><span class=\"cn\">"+(cur+1)+"</span> "+esc(sec.title)+"</h2>"
    +'<p class="lede">'+A.inline(sec.plain,ctx.seen)+"</p>"
    +'<p class="lesson-why"><span><b>You will study</b> '+A.inline(sec.studying)+'.</span> <span><b>Why it matters:</b> '+A.inline(sec.why)+".</span></p>";
  {var vr=el("div","vjump-row"),vj=el("button","btn sm ghost vjump ni-play","Watch clips");vj.type="button";vj.setAttribute("aria-label","Watch the clips for this topic");vj.onclick=watchClips;vr.appendChild(vj);art.appendChild(vr)}
  if(A.marks)A.marks.section(art,where);
  /* fast path: the key points and the new words first, and a switch that hides side material */
  var quick=!!S.prefs.quick,qs=el("div","quickbar",'<button class="switch" type="button" role="switch" aria-checked="'+quick+'" aria-label="Quick read"><i></i></button><span><b>Quick read</b> hides analogies, side notes and the deep dives, so only the core path is left.</span>');
  qs.querySelector("button").onclick=function(){var S2=A.load();S2.prefs.quick=!S2.prefs.quick;A.save();document.body.classList.toggle("quick",S2.prefs.quick);this.setAttribute("aria-checked",S2.prefs.quick)};
  document.body.classList.toggle("quick",quick);art.appendChild(qs);
  var needs=(sec.needs||[]).map(function(rid){return A.refreshers.find(function(r){return r.id===rid})}).filter(Boolean);
  if(needs.length)art.appendChild(el("p","sub needs","New to this? Read first: "+needs.map(function(r){return '<a href="#refresher/'+esc(r.id)+'">'+esc(r.title)+"</a>"}).join(", ")+"."));
  function recap(title,body){var fs=el("div","inshort");fs.innerHTML='<div><h3 class="h3">'+title+"</h3>"+body+"</div>";art.appendChild(fs)}
  if(sec.terms&&sec.terms.length)recap("New words",'<dl class="terms">'+sec.terms.map(function(x){return "<div><dt>"+A.inline(x[0])+"</dt><dd>"+A.inline(x[1])+"</dd></div>"}).join("")+"</dl>");
  if(sec.diagnostic){var dg=el("details","diag",'<summary>Already know this? Try one question first <small>optional</small></summary><p class="sub">If you get it right and you were sure, you can skip ahead to the check at the end.</p>');
    dg.appendChild(A.qcard(Object.assign({topicId:t.id,tag:"[ADDED]"},sec.diagnostic),{onDone:function(ok){if(ok){var a=el("a","btn sm ghost","Skip ahead to the check");a.href="#";a.onclick=function(e){e.preventDefault();var q=art.querySelector(".checks");if(q)q.scrollIntoView()};dg.appendChild(a)}}}));art.appendChild(dg)}
  /* order of thought: intuition first, then what never changes and what exams turn, then the worked trace */
  var core=sec.core||[],cut=core.findIndex(function(b){return b.t==="ex"||b.t==="whatIf"});if(cut<0)cut=core.length;
  art.appendChild(A.blocks(core.slice(0,cut),ctx));
  if(sec.invariant||(sec.levers&&sec.levers.length)){var inv=el("div","invariant",(sec.invariant?'<div><h4>Invariant</h4><p>'+A.inline(sec.invariant,ctx.seen)+"</p></div>":"")+(sec.levers&&sec.levers.length?'<div><h4>Examiner\'s levers</h4><ul>'+sec.levers.map(function(x){return "<li>"+A.inline(x,ctx.seen)+"</li>"}).join("")+"</ul></div>":""));art.appendChild(inv);A.math(inv)}
  art.appendChild(A.blocks(core.slice(cut),ctx));
  if(sec.remember&&sec.remember.length){var brief={};recap("In short","<ul>"+sec.remember.map(function(r){return "<li>"+A.inline(r,brief)+"</li>"}).join("")+"</ul>")}
  if(sec.mistakes&&sec.mistakes.length){var mk=el("div","mistakes",'<h3 class="h3">Common mistakes</h3>');
    mk.innerHTML+=A.rawTable(["Wrong belief","Why it is wrong","Quick test"],sec.mistakes.map(function(r){var q=String(r[2]),k=q.match(/^(.*?)\s*\(([^()]*)\)\.?$/);return [A.inline(r[0]),A.inline(r[1]),k?A.inline(k[1])+' <details class="qt"><summary>answer</summary>'+A.inline(k[2])+"</details>":A.inline(q)]}));
    if(A.marks)A.marks.block(mk,{t:"mistakes",title:"Common mistakes",rows:sec.mistakes},where);art.appendChild(mk)}
  if(sec.deep&&sec.deep.length){var d=el("details","deep");d.innerHTML='<summary>Go deeper <small>full working, every line explained</small></summary>';var inner=el("div","deep-in");d.appendChild(inner);var filled=false;
    function fill(){if(!filled){filled=true;inner.appendChild(A.blocks(sec.deep,ctx));A.math(inner)}}
    d.addEventListener("toggle",function(){if(d.open)fill()});if(A.load().prefs.deepOpen){d.open=true;fill()}art.appendChild(d)}
  if(sec.teachBack){var tbk=el("div","teach");var key=t.id+":"+sec.id;
    tbk.innerHTML='<h4>Teach it back</h4><p>'+A.inline(sec.teachBack.prompt)+'</p><textarea class="field" rows="2" aria-label="Your one-line explanation">'+esc(A.load().teach[key]||"")+'</textarea><button class="btn sm ghost" type="button">Compare with a model answer</button><div class="teach-model" hidden><b>Model answer:</b> '+A.inline(sec.teachBack.model)+"</div>";
    tbk.querySelector("button").onclick=function(){var S2=A.load();S2.teach[key]=tbk.querySelector("textarea").value;A.save();tbk.querySelector(".teach-model").hidden=false};art.appendChild(tbk)}
  if(sec.quiz&&sec.quiz.length){var ch=el("div","checks");ch.appendChild(el("h3","h3","Check yourself"));sec.quiz.forEach(function(q){q.topicId=t.id;ch.appendChild(A.qcard(q,{shuffle:true}))});art.appendChild(ch)}
  art.appendChild(el("div","sec-end"));
}
/* the bar under a lesson: back one, or on to the next thing to do */
function autopilot(t,secs,cur){
  var base="#topic/"+t.id,p=secs[cur-1],n=secs[cur+1],bar=el("nav","autopilot");bar.setAttribute("aria-label","Previous and next lesson");
  bar.innerHTML='<a class="btn ghost ap-prev" href="'+(p?base+"/lesson/"+p.id:base)+'"'+(p?' title="'+esc(p.title)+'"':"")+">← "+(p?"Previous lesson":"Overview")+"</a>"
    +'<span class="ap-at">Lesson '+(cur+1)+" of "+secs.length+(n?"<small>Next: "+esc(n.title)+"</small>":"<small>That was the last lesson.</small>")+"</span>"
    +'<a class="btn ap-next" href="'+(n?base+"/lesson/"+n.id:base+"/pyqs")+'">'+(n?"Next lesson →":"Solve this topic\'s PYQs →")+"</a>";
  return bar;
}
/* a lesson counts as read once its end has been on screen */
function readWatch(t,sec,end){
  var rd=new IntersectionObserver(function(es){es.forEach(function(e){if(!e.isIntersecting)return;rd.disconnect();var S=A.load(),k=t.id+":"+sec.id;if(S.read[k])return;S.read[k]=1;A.save();
    var li=$('.route a[href="#topic/'+t.id+"/lesson/"+sec.id+'"]');if(li){li.parentNode.classList.add("visited");li.parentNode.classList.remove("unvisited")}})});
  rd.observe(end);A.cleanup=function(){rd.disconnect()};
}
function lessonNav(prev,next){var n=el("nav","lnav");n.innerHTML=(prev?'<a class="btn ghost" href="'+prev.href+'">'+esc(prev.label)+"</a>":"<span></span>")+(next?'<a class="btn" href="'+next.href+'">'+esc(next.label)+"</a>":"");return n}
/* ---------- planned / stub topic ---------- */
function plannedTopic(root,m){
  var C=A.topicCounts(m,A.exam());
  var rf=A.refreshers.filter(function(r){return r.upgradesTo===m.id});
  root.innerHTML='<div class="page"><nav class="crumb"><a href="#home">Course</a><span>'+esc(m.name)+'</span></nav><h1>'+esc(m.name)+' <span class="pill">coming soon</span></h1><p class="lead">'+esc(m.why)+"</p>"
    +'<div class="box"><p>This topic is not written yet. It covers weeks '+m.weeks.join(", ")+(C.pyqs?" and carries "+C.pyqs+" PYQs worth "+A.fmt(C.marks)+" marks in "+esc(A.examLabel(A.exam())):"")+'.</p><h3 class="h3">What it will cover</h3><ul>'+(m.subs||[]).map(function(s){var c=(C.subs||{})[s.id];return "<li>"+A.inline(s.name)+(c?" <small class='mute'>("+c.pyqs+" PYQ"+(c.pyqs===1?"":"s")+", "+A.fmt(c.marks)+" marks)</small>":"")+"</li>"}).join("")+"</ul>"
    +(rf.length?'<h3 class="h3">Until then, the short refresher</h3><div class="rfs">'+rf.map(refresherCard).join("")+"</div>":"")+'<p><a class="btn" href="#home">Back to the course</a></p></div></div>';
}
/* ---------- topic page ---------- */
A.pages.topic=function(root,parts){
  var id=parts[0],m=A.topicMeta(id),t=A.topics[id],S=A.load(),ex=A.exam();
  if(!m){if(!id){location.replace("#home");return}root.innerHTML='<div class="page"><div class="box"><h2>That topic is not in this course</h2><p>The link may be old.</p><a class="btn" href="#home">See all the topics</a></div></div>';return}
  A.curTopic=id;
  if(!A.isReady(m)){plannedTopic(root,m);return}
  var view=String(parts[1]||"").split("#")[0],secs=t.sections,cur=-1,subId=null;
  var firstUnread=secs.findIndex(function(x){return !S.read[id+":"+x.id]});
  if(view==="lesson"){cur=secs.findIndex(function(x){return x.id===parts[2]});if(cur<0)view=""}
  if(view==="lessons"){view="lesson";cur=Math.max(0,firstUnread)}
  if(view==="sub")subId=parts[2];
  if(view==="remember"||view==="cheat")view="revise";
  var tabView=view===""?"overview":view==="lesson"?"learn":view==="teacher"?"teacher":view==="test"||view==="revise"?view:"pyqs";
  var st=A.topicStats(m),base="#topic/"+id,pyqs=A.pyqsOf(id,ex);
  var wrap=el("div","topic nh-in-topic view-"+tabView+(tabView==="overview"?"":" slim")),head=el("header","t-head");wrap.style.setProperty("--tc",A.topicColor(id));
  var mins=secs.reduce(function(a,s){return a+A.sectionMins(s)},0)+pyqs.reduce(function(a,q){return a+(q.seconds||180)/60},0)+(t.test||[]).length*2;
  var contHref=firstUnread<0?base+"/pyqs":base+"/lesson/"+secs[firstUnread].id,contLab=firstUnread<0?"Practice PYQs":firstUnread===0&&!st.solved?"Start learning":"Continue";
  var state=A.stateOf(m,st);
  var tabs=[["overview","Overview",base,null],["learn","Lessons",base+"/lesson/"+secs[cur>=0?cur:Math.max(0,firstUnread)].id,secs.length],["teacher","Teacher mode",base+"/teacher",null],["pyqs","PYQs",base+"/pyqs",pyqs.length],["test","Test",base+"/test",(t.test||[]).length],["revise","Revise",base+"/revise",null]];
  head.innerHTML='<nav class="crumb"><a href="#home">Course</a><span>'+esc(A.examLabel(ex))+"</span><span>Weeks "+m.weeks.join(", ")+"</span></nav>"
    +'<div class="t-top"><div class="t-main"><h1><span class="tmark big">'+(A.examTopics(ex).indexOf(m)+1||A.manifest.topics.indexOf(m)+1)+'</span> <span class="nh-mark">'+esc(t.name)+'</span></h1><p class="tag-line">'+A.inline(t.tagline)+'</p>'
    +'<p class="t-facts"><span><b>'+secs.length+'</b> lessons</span><span><b>'+pyqs.length+'</b> PYQs</span><span><b>'+A.fmt(st.marks)+'</b> marks</span><span title="Lessons at 170 words a minute plus interactives, each PYQ at its time budget (3 min if none), 2 min per test question">about <b>'+(mins>=60?Math.floor(mins/60)+" h ":"")+Math.round(mins%60)+' min</b> <small>(how: reading + PYQ time budgets + test)</small></span></p>'
    +'<div class="t-cta"><a class="btn" href="'+contHref+'">'+contLab+' →</a>'+(firstUnread<0?"":'<a class="btn ghost" href="'+base+'/pyqs">Practice PYQs</a>')+'</div></div>'
    +'<aside class="t-ready '+state+'">'+readyInner(st,m)+"</aside></div>"
    +'<nav class="ttabs" aria-label="Topic sections">'+tabs.map(function(x){var on=x[0]===tabView;return '<a href="'+x[2]+'" data-tab="'+x[0]+'" class="'+(on?"on":"")+'"'+(on?' aria-current="page"':"")+">"+x[1]+(x[3]!=null?" <small>"+x[3]+"</small>":"")+"</a>"}).join("")+"</nav>";
  wrap.appendChild(head);
  var body=el("div","t-body "+tabView);
  /* on the revision board the clip strip starts folded to its title, so a whole slide fits one laptop screen;
   * in a lesson it sits inside the lesson, under its first lines */
  var slot=videoSlot(id,{overview:tabView==="overview",lesson:cur>=0?secs[cur].id:null,closed:/^(teacher|pyqs|test|revise)$/.test(tabView)});
  if(tabView!=="learn")wrap.appendChild(slot);
  wrap.appendChild(body);
  if(tabView==="overview"){
    var ov=el("div","pane overview");
    ov.appendChild(bigPicture(t,m));
    ov.appendChild(el("h2","h2","Lessons, in order"));
    var ol=el("ol","lesson-index");ol.innerHTML=secs.map(function(x,i){return '<li><a href="'+base+"/lesson/"+x.id+'"><span class="rn">'+(S.read[id+":"+x.id]?"✓":i+1)+"</span><span><b>"+esc(x.title)+"</b><small>"+A.inline(x.plain||"")+" · about "+A.sectionMins(x)+" min</small></span></a></li>"}).join("");
    ov.appendChild(ol);
    var more=el("details","orient-more",'<summary>Why this topic matters: goals, question patterns and exam wording</summary>');more.appendChild(orientation(t,m));ov.appendChild(more);
    var pre=(t.prereqs||[]).map(function(rid){return A.refreshers.find(function(r){return r.id===rid})}).filter(Boolean);
    if(pre.length||(t.prereqCheck&&t.prereqCheck.length)){var pw=el("div","prereq",'<h3 class="h3">What comes before</h3><p class="sub">Uses: '+((m.uses||[]).map(function(u){var um=A.topicMeta(u);return um?'<a href="#topic/'+u+'">'+esc(um.short)+"</a>":esc(u)}).join(", ")||"nothing from an earlier topic")+'. Check yourself; if a question is hard, open the refresher.</p><div class="rfs">'+pre.map(refresherCard).join("")+"</div>");
      (t.prereqCheck||[]).forEach(function(q){q.topicId=id;pw.appendChild(A.qcard(q,{}))});ov.appendChild(pw)}
    ov.appendChild(lessonNav(null,{href:contHref,label:contLab+" →"}));
    body.appendChild(ov);
  } else if(tabView==="learn"){
    var route=el("aside","route");route.setAttribute("aria-label","Lessons");
    var items=[["","Overview",-1]].concat(secs.map(function(x,i){return [x.id,x.title,i]}));
    route.innerHTML='<button class="route-hide" type="button" aria-expanded="true" aria-label="Hide the lesson list"><span aria-hidden="true">‹</span> Hide lessons</button><button class="route-show" type="button" aria-expanded="false" aria-label="Show the lesson list"><span aria-hidden="true">≡</span> Lessons</button><button class="route-toggle" type="button" aria-expanded="false">Lesson '+(cur+1)+" of "+secs.length+': all lessons <span aria-hidden="true">▾</span></button><ol>'
      +items.map(function(x){var read=x[2]<0||!!S.read[id+":"+x[0]],on=x[2]===cur;return '<li class="'+(on?"frontier":read?"visited":"unvisited")+'"><a href="'+base+(x[0]?"/lesson/"+x[0]:"")+'"'+(on?' aria-current="page"':"")+'><span class="rn">'+(x[2]<0?"⌂":x[2]+1)+"</span><span>"+esc(x[1])+(x[2]>=0&&read?'<span class="vh"> (read)</span>':"")+"</span></a></li>"}).join("")
      +'<li class="after"><a href="'+base+'/pyqs"><span class="rn">→</span><span>Then: practise the PYQs</span></a></li></ol>';
    var tg=route.querySelector(".route-toggle");tg.onclick=function(){var o=route.classList.toggle("open");tg.setAttribute("aria-expanded",o)};
    if(S.prefs.routemin)body.classList.add("routemin");
    function setRoute(min){body.classList.toggle("routemin",min);var S2=A.load();S2.prefs.routemin=min;A.save();route.querySelector(min?".route-show":".route-hide").focus({preventScroll:true})}
    route.querySelector(".route-hide").onclick=function(){setRoute(true)};route.querySelector(".route-show").onclick=function(){setRoute(false)};
    body.appendChild(route);
    var art=el("article","lesson chapter");body.appendChild(art);
    var se=el("section","chap-sec");se.id="s-"+secs[cur].id;se.dataset.sec=secs[cur].id;art.appendChild(se);lesson(se,t,m,secs[cur],cur,secs);
    se.insertBefore(slot,se.querySelector(".quickbar"));
    art.appendChild(autopilot(t,secs,cur));
    readWatch(t,secs[cur],se.querySelector(".sec-end"));
  } else {
    var pane=el("div","pane");body.appendChild(pane);
    if(view==="test")buildTest(pane,t,m);
    else if(view==="revise")buildRevise(pane,t,m,parts[1]);
    else if(view==="teacher")buildTeacher(pane,t,m);
    else buildPyqs(pane,t,m,subId,parts[2]);
    var i2=A.examTopics(ex).filter(A.isReady),nxt=i2[i2.indexOf(m)+1],L1=base+"/lesson/"+secs[0].id;
    var NAVS={teacher:[[L1,"Open the full lessons"],null],pyqs:[[L1,"Back to the lessons"],[base+"/test","Next: topic test →"]],
      test:[[base+"/pyqs","Back to the PYQs"],[base+"/revise","Next: revise →"]],
      revise:[[base+"/test","Back to the test"],nxt?["#topic/"+nxt.id,"Next topic: "+nxt.short+" →"]:["#mock","Sit a timed paper →"]]};
    var nv=NAVS[view]||NAVS.pyqs;
    pane.appendChild(lessonNav({href:nv[0][0],label:nv[0][1]},nv[1]?{href:nv[1][0],label:nv[1][1]}:null));
  }
  root.appendChild(wrap);A.math(wrap);
  /* on a phone the title and tabs fill the screen, so a lesson opens at its own first line */
  if(tabView==="learn"&&window.innerWidth<=1000&&!A._keepScroll)A._after=function(){var e=wrap.querySelector(".chap-sec");if(e&&e.isConnected)e.scrollIntoView({block:"start",behavior:"instant"})};
  if(view==="test"&&/#checklist$/.test(location.hash))A._after=function(){var c=wrap.querySelector(".checklist");if(c)c.scrollIntoView({block:"start",behavior:"instant"})};
};
/* ---------- scope pill (this exam only / all course) ---------- */
A.scopePill=function(onChange){
  var ex=A.exam();if(ex!=="et")return null;
  var w=el("div","scope",'<span>PYQs:</span>'),cur=A.scope();
  [["exam",copy("scopeEt","ET PYQs only")],["all","All course PYQs"]].forEach(function(o){var b=el("button","chip"+(cur===o[0]?" on":""),esc(o[1]));b.type="button";b.setAttribute("aria-pressed",cur===o[0]);b.onclick=function(){var S=A.load();S.prefs.scope=o[0];A.save();onChange()};w.appendChild(b)});
  return w;
};
function buildPyqs(sp,t,m,subId,focus){
  var S=A.load(),ex=A.exam(),all=A.pyqsOf(t.id,ex),pk=A.packOf(t.id,ex)||{};
  sp.insertAdjacentHTML("beforeend",'<h2 class="pane-h nh-vh">Past questions</h2><p class="sub">Try each question before opening the solution. Hints go from what to look for to the first move.</p>');
  var sc=Math.min.apply(null,m.weeks)<=8?A.scopePill(function(){A._keepScroll=true;A.route()}):null;if(sc)sp.appendChild(sc);
  if(!all.length){sp.appendChild(el("div","box","<p>No PYQs for this topic in "+esc(A.examLabel(ex))+" yet.</p>"));return}
  if(pk.patterns&&pk.patterns.length)sp.appendChild(el("div",null,'<h3 class="h3">Patterns and your first move</h3><div class="patterns">'+pk.patterns.map(function(p){return '<div class="pat"><b>'+esc(p.name)+"</b><span>"+A.inline(p.cue||"")+"</span><span><i>First move:</i> "+A.inline(p.firstMove||"")+"</span><small>"+esc(p.count)+" PYQ"+(+p.count===1?"":"s")+"</small></div>"}).join("")+"</div>"));
  var subs=(m.subs||[]).filter(function(s){return all.some(function(q){return q.sub===s.id})});
  /* one group per sub-topic, in course order; the video strip reads data-* to put a "Watch clip" button on a group */
  var groups=subs.map(function(x){var qs=all.filter(function(q){return q.sub===x.id});return {id:x.id,html:A.inline(x.name),items:qs,data:{secs:qs.map(function(q){return q.concept}).filter(function(c,i,a){return a.indexOf(c)===i}).join(" ")}}});
  var fq=focus&&all.find(function(q){return q.id===focus||q.uid===focus});
  var list=NHPyq.mount(sp,{
    key:t.id,items:all,groups:groups,sub:subId,focus:fq?fq.sub:null,
    solved:function(q){var a=A.load().ans[q.uid];return !!(a&&a.ok)},
    pinned:function(q){return A.marks.isOn("q:"+q.uid)},
    card:function(q){var c=A.qcard(q,{onDone:function(){list.readout()}});c.id="q-"+q.id;
      if(q.sec)c.appendChild(el("p","",'<a target="_blank" rel="noopener" href="#topic/'+esc(t.id)+'/lesson/'+esc(q.sec)+'">Review lesson ↗</a>'));
      return c},
    pins:[document,"pins-changed"],afterFill:function(){A.marks.paint()},
    expandAll:function(){return !!A.load().prefs.expandAll}
  });
  if(focus)A._after=function(){var c=document.getElementById("q-"+focus);if(c){NHPyq.reveal(c);c.scrollIntoView({block:"start"});c.classList.add("flash")}};
  if(!subId&&t.practice&&t.practice.length){
    sp.appendChild(el("div","prose",'<h3 class="h3">Practice variations <span class="tag ADDED">[ADDED]</span></h3><p>Not PYQs: exam-style questions that change the code or the twist of a PYQ, so you check the method and not the memory of an answer.</p>'));
    t.practice.forEach(function(q){q.topicId=t.id;sp.appendChild(A.qcard(q,{shuffle:true}))});
  }
}
function buildTest(sec,t,m){
  var S=A.load(),T=t.test||[];
  sec.insertAdjacentHTML("beforeend",'<h2 class="pane-h nh-vh">Topic test</h2><p class="sub">'+T.length+" mixed questions. Answer them all, then submit for your score and the concepts to revisit. Enter does not submit the test.</p>");
  var cards=[],box=el("div");sec.appendChild(box);
  T.forEach(function(q){q.topicId=t.id;var c=A.qcard(q,{mock:true,shuffle:true});cards.push(c);box.appendChild(c)});
  var sub=el("button","btn","Submit the test");sub.type="button";var out=el("div");sec.appendChild(sub);sec.appendChild(out);
  sub.onclick=function(){
    if(cards.some(function(c){return !c.hasResp()})&&!sub.dataset.force){sub.dataset.force=1;sub.textContent="Some are unanswered. Click again to submit anyway";return}
    sub.disabled=true;var ok=0,weak={};
    cards.forEach(function(c,i){var q=T[i],good=!!A.check(q,c.getResp());c.grade();if(good)ok++;else weak[q.concept]=(weak[q.concept]||0)+1});
    var stp=S.steps[t.id]=S.steps[t.id]||{};stp.test=Math.max(stp.test||0,ok/T.length||0.001);A.save();
    var w=Object.keys(weak);
    out.innerHTML='<div class="box result"><h3>Score: '+ok+" / "+T.length+"</h3>"+(w.length?"<p><b>Concepts to revisit:</b></p><ul>"+w.map(function(k){var c=t.concepts[k]||{},s=t.sections.find(function(x){return (x.concepts||[]).indexOf(k)>=0});return "<li>"+esc(c.name||k)+(s?' → <a href="#topic/'+t.id+"/lesson/"+s.id+'">'+esc(s.title)+"</a>":"")+(c.repair?'<div class="repair">'+A.inline(c.repair)+"</div>":"")+"</li>"}).join("")+"</ul>":"<p>No weak concepts. Move on.</p>")+"</div>";
  };
  var stp=S.steps[t.id]=S.steps[t.id]||{};stp.checks=stp.checks||{};
  var cl=el("div","box checklist");
  cl.innerHTML="<h3>Checklist: can you do each of these without help?</h3>"+(t.checklist||[]).map(function(c,i){return '<label class="chk"><input type="checkbox" data-i="'+i+'" '+(stp.checks[i]?"checked":"")+"> <span>"+A.inline(c)+"</span></label>"}).join("");
  sec.appendChild(cl);
  $$("input",cl).forEach(function(c){c.onchange=function(){stp.checks[c.dataset.i]=c.checked?1:0;stp.check=$$("input",cl).every(function(x){return x.checked})?1:0;A.save()}});
}
/* Teacher mode: the One-Shot Revision Board, one dense slide per exam idea (js/data/teacher.js).
 * Slide fields: sec, title, ask, plain, chain[], contrast{head,rows,tone}, syntax, cue[if,check], trap.
 * "Explain in detail" shows that lesson's own explanation blocks, so nothing is written twice. */
var DETAIL={p:1,co:1,table:1,code:1,compare:1};
function buildTeacher(box,t,m){
  var B=((A.teacher||{})[t.id]||{}).board;
  if(!B){box.insertAdjacentHTML("beforeend",'<h2 class="pane-h nh-vh">Teacher mode</h2><p class="mute">No revision board for this topic yet.</p>');return}
  var n=B.length,i=0;
  var w=el("section","bd");w.setAttribute("aria-label","Teacher mode: one-shot revision board");
  w.innerHTML='<h2 class="vh">Teacher mode: one-shot revision board</h2><div class="bd-top"><button type="button" class="btn ghost bd-prev" aria-label="Previous slide">← Back</button><span class="bd-mid"><span class="bd-count" aria-live="polite"></span><small>One screen per exam idea. Arrow keys work too.</small></span><button type="button" class="btn bd-next" aria-label="Next slide">Next →</button></div><div class="bd-slide"></div>'
    +'<p class="bd-go"><a class="btn" href="#topic/'+t.id+'/pyqs">Practise '+esc(m.short)+" PYQs →</a></p>";
  var sharedSlide=Number(location.hash.split("/teacher/")[1]);
  if(Number.isInteger(sharedSlide)&&sharedSlide>0&&sharedSlide<=n)i=sharedSlide-1;
  var slot=w.querySelector(".bd-slide"),prev=w.querySelector(".bd-prev"),next=w.querySelector(".bd-next");
  function inl(x){return A.inline(x)}
  function draw(){
    var s=B[i],c=s.contrast,sec=t.sections.find(function(x){return x.id===s.sec});
    slot.innerHTML='<div class="bd-anchor"><span class="bd-k">The question</span><h3>'+inl(s.title)+"</h3><p>"+inl(s.ask)+'</p><p class="bd-plain"><b>In plain words:</b> '+inl(s.plain)+"</p></div>"
      +'<div class="bd-main'+(c?"":" solo")+'"><ol class="bd-chain">'+s.chain.map(function(x){return "<li>"+inl(x)+"</li>"}).join("")+"</ol>"
      +(c?'<div class="bd-vs n'+c.head.length+'">'+c.head.map(function(hd,k){return '<div class="bd-col tone-'+c.tone[k]+'"><h4>'+inl(hd)+"</h4><ul>"+c.rows.map(function(r){return "<li><span>"+inl(r[k+1])+"</span><small>"+inl(r[0])+"</small></li>"}).join("")+"</ul></div>"}).join("")+"</div>":"")+"</div>"
      +'<dl class="bd-strip"><div class="bd-syn"><dt>Exact syntax / rule</dt><dd></dd></div><div class="bd-cue"><dt>Exam cue</dt><dd><b>If the question shows</b> '+inl(s.cue[0])+" <b>→ check</b> "+inl(s.cue[1])+'</dd></div><div class="bd-trap"><dt>#1 trap</dt><dd>'+inl(s.trap)+"</dd></div></dl>";
    slot.querySelector(".bd-syn dd").innerHTML=A.codeHTML(s.syntax,"java",{compact:true,title:"rule"});
    if(sec){var d=el("details","bd-more","<summary>Explain in detail</summary>"),inner=el("div","bd-detail"),done=false;d.appendChild(inner);
      d.addEventListener("toggle",function(){if(!d.open||done)return;done=true;
        inner.appendChild(el("p","lede",inl(sec.plain)));
        inner.appendChild(A.blocks((sec.core||[]).filter(function(b){return DETAIL[b.t]}),{seen:null}));
        inner.appendChild(el("p",null,'<a href="#topic/'+t.id+"/lesson/"+sec.id+'">Open the full lesson: '+esc(sec.title)+" →</a>"));A.math(inner)});
      slot.appendChild(d)}
    w.querySelector(".bd-count").textContent=(i+1)+" / "+n;prev.disabled=i===0;next.disabled=i===n-1;
    A.math(slot);
  }
  function go(k){k=Math.max(0,Math.min(n-1,k));if(k===i)return;i=k;draw();var top=w.querySelector(".bd-top");if(top.getBoundingClientRect().top<0)top.scrollIntoView({block:"start",behavior:"instant"})}
  prev.onclick=function(){go(i-1)};next.onclick=function(){go(i+1)};
  function key(e){if(e.altKey||e.ctrlKey||e.metaKey||e.shiftKey||(e.key!=="ArrowLeft"&&e.key!=="ArrowRight")||$(".sr")||$("dialog[open]"))return;var a=document.activeElement;if(a&&(/INPUT|TEXTAREA|SELECT|PRE/.test(a.tagName)||(a.closest&&a.closest(".tw,.vids"))))return;e.preventDefault();go(i+(e.key==="ArrowRight"?1:-1))}
  document.addEventListener("keydown",key);A.cleanup=function(){document.removeEventListener("keydown",key)};
  draw();box.appendChild(w);
}
function rvSec(box,title,html){box.appendChild(el("div","rv",'<h3 class="h3">'+title+"</h3>"+html))}
function markRevised(id){var S=A.load(),stp=S.steps[id]=S.steps[id]||{};if(!stp.revise){stp.revise=1;A.save()}}
function printButton(box){var pr=el("button","btn ghost noprint","Print this page");pr.type="button";pr.onclick=function(){A.$$("details",box).forEach(function(d){d.open=true});window.print()};box.appendChild(pr)}
/* Revise is one page: this topic's cheat cards, then parts that open when they are wanted */
function part(box,id,title,line,build,open){
  var d=el("details","rv-part",'<summary><span><b>'+title+"</b><small>"+line+"</small></span></summary>"),b=el("div","rv-in");
  build(b);if(!b.children.length)return;
  d.id="rv-"+id;d.open=!!open;d.appendChild(b);box.appendChild(d);
}
function buildRemember(sr,t,m){
  var r=t.remember||{};
  function sec(a,b){rvSec(sr,a,b)}
  if(r.facts&&r.facts.length)sec("Core facts","<div class='rem'><ul>"+r.facts.map(function(x){return "<li>"+A.inline(x)+"</li>"}).join("")+"</ul></div>");
  if(r.formulas&&r.formulas.length)sec("Rules, and when they break",A.ruleTable(r.formulas));
  if(r.cues&&r.cues.length)sec("Wording → first move",A.tableHTML(["If the question says…","First move"],r.cues));
  if(r.selector&&r.selector.length)sec("Method selector",A.tableHTML(["Use","Avoid","Method"],r.selector));
  if(r.examMoves&&r.examMoves.length)sec("Exam moves",A.tableHTML(["Question type","Fast method","Time","Sanity check"],r.examMoves));
  if(r.hooks&&r.hooks.length)sec("Memory hooks","<div class='rem'><ul>"+r.hooks.map(function(x){return "<li>"+A.inline(x)+"</li>"}).join("")+"</ul></div>");
}
function buildCheat(sr,t,m){
  var r=t.remember||{},pk=A.packOf(t.id)||{};
  function sec(a,b){rvSec(sr,a,b)}
  if(t.methodCards&&t.methodCards.length)sec("Method cards",'<div class="mcards">'+t.methodCards.map(function(c){return '<div class="method-card"><span>'+esc(c.qType)+"</span>"+A.inline(c.recipe)+"</div>"}).join("")+"</div>");
  if(t.cheat)sec("Cheat summary","<div class='grid g2'><div><h4>Methods</h4><ul>"+(t.cheat.methods||[]).map(function(x){return "<li>"+A.inline(x)+"</li>"}).join("")+"</ul></div><div><h4>Traps</h4><ul>"+(t.cheat.traps||[]).map(function(x){return "<li>"+A.inline(x)+"</li>"}).join("")+"</ul></div></div>");
  var traps=(r.traps||[]).concat((pk.extraTraps||[]).map(function(x){return typeof x==="string"?{text:x,cause:""}:x}));
  if(traps.length)sec("Traps",A.trapBox("<ul>"+traps.map(function(x){return "<li>"+A.inline(x.text)+(x.cause?' <small class="cause">cause: '+A.inline(x.cause)+"</small>":"")+"</li>"}).join("")+"</ul>"));
  var mks=[];(t.sections||[]).forEach(function(x){(x.mistakes||[]).forEach(function(r){mks.push(r)})});
  if(mks.length)sec("Common mistakes: wrong belief, why, a quick test",A.rawTable(["Wrong belief","Why it is wrong","Quick test"],mks.map(function(r){return [A.inline(r[0]),A.inline(r[1]),A.inline(r[2])]})));
}
function buildRecall(sr,t){
  if((t.flash||[]).length){var rc=el("p","","");rc.innerHTML='<a class="btn ghost" href="#cards" id="t-cards">Recall cards: '+t.flash.length+"</a>";rc.firstChild.onclick=function(){A.load().prefs.cardTopic=t.id;A.save()};sr.appendChild(rc)}
  function sec(a,b){rvSec(sr,a,b)}
  var words=[];(t.sections||[]).forEach(function(x){(x.terms||[]).forEach(function(w){words.push(w)})});
  var tbs=(t.sections||[]).filter(function(x){return x.teachBack});
  if(tbs.length)sec("Recall questions (answers hidden)",'<ol class="prose recall">'+tbs.map(function(x){return "<li>"+A.inline(x.teachBack.prompt)+'<details><summary>Show the answer</summary>'+A.inline(x.teachBack.model)+"</details></li>"}).join("")+"</ol>");
  if(words.length)sec("Definitions to know cold",'<dl class="terms cold">'+words.map(function(w){return "<div><dt>"+A.inline(w[0])+"</dt><dd>"+A.inline(w[1])+"</dd></div>"}).join("")+"</dl>");
}
function buildShort(sr,t){
  var pk=A.packOf(t.id)||{};
  function sec(a,b){rvSec(sr,a,b)}
  var cm=A.conceptMarks(t.id),ck=Object.keys(cm).sort(function(a,b){return cm[b].marks-cm[a].marks}),cmt=ck.reduce(function(a,k){return a+cm[k].marks},0);
  if(ck.length)sec("What the questions test, ranked by marks",A.rawTable(["Idea","PYQs","Marks","Share"],ck.map(function(k){var c=t.concepts&&t.concepts[k];return [A.inline(c?c.name:k),String(cm[k].n),A.fmt(cm[k].marks),Math.round(100*cm[k].marks/(cmt||1))+"%"]})));
  var invs=(t.sections||[]).filter(function(x){return x.invariant});
  if(invs.length)sec("Invariants and levers",A.rawTable(["Lesson","Never changes","Exams turn"],invs.map(function(x){return [esc(x.title),A.inline(x.invariant),(x.levers||[]).map(function(v){return A.inline(v)}).join("<br>")]})));
  sec("Every lesson in short",'<div class="lshort">'+(t.sections||[]).map(function(x,i){return '<div class="ls"><h4><a href="#topic/'+t.id+"/lesson/"+x.id+'">'+(i+1)+". "+esc(x.title)+"</a></h4><p>"+A.inline(x.plain||"")+"</p>"
    +(x.remember&&x.remember.length?"<ul>"+x.remember.map(function(r){return "<li>"+A.inline(r)+"</li>"}).join("")+"</ul>":"")
    +(x.terms&&x.terms.length?'<p class="lsw"><b>Words:</b> '+x.terms.map(function(w){return A.inline(w[0])}).join(", ")+"</p>":"")+"</div>"}).join("")+"</div>");
  if(pk.extraNotes)sec("Notes from the PYQs",'<div class="prose">'+rich(pk.extraNotes)+"</div>");
}
/* at: the old address asked for, such as /remember, opens its part */
function buildRevise(sr,t,m,at){
  sr.insertAdjacentHTML("beforeend",'<h2 class="pane-h nh-vh">Revise</h2>');
  if(A.cheatSheet&&A.hasCards(t.id))A.cheatSheet(sr,{topics:[m],single:true});
  part(sr,"cheat","Methods and traps","The methods that score, and the slips that cost marks",function(b){buildCheat(b,t,m)},!A.hasCards(t.id));
  part(sr,"remember","Things to remember","Facts, wording cues and exam moves",function(b){buildRemember(b,t,m)},at==="remember");
  part(sr,"recall","Recall","Answer from memory, then look",function(b){buildRecall(b,t)});
  part(sr,"short","Every lesson in short","And what the questions test, by marks",function(b){buildShort(b,t)});
  markRevised(t.id);printButton(sr);
  A.math(sr);
}
/* ---------- single PYQ ---------- */
A.pages.pyq=function(root,parts){
  var q=A.findPyq(parts[0]);
  if(!q){root.innerHTML='<div class="page"><div class="box"><h2>No PYQ with id '+esc(parts[0]||"")+'</h2><a class="btn" href="#home">Back</a></div></div>';return}
  var m=A.topicMeta(q.topicId),list=A.pyqsOf(q.topicId,q.exam,"exam"),i=list.indexOf(q);
  var p=el("div","page");p.innerHTML='<nav class="crumb"><a href="#home">Course</a><a href="#topic/'+q.topicId+'/pyqs">'+esc(m?m.short:q.topicId)+" PYQs</a><span>"+(i+1)+" of "+list.length+"</span></nav><h1>PYQ "+esc(q.id)+"</h1>";
  if(q.sec)p.appendChild(el("p","",'<a target="_blank" rel="noopener" href="#topic/'+esc(q.topicId)+'/lesson/'+esc(q.sec)+'">Review lesson in a new tab ↗</a>'));
  p.appendChild(A.qcard(q));
  var nav=el("nav","lnav");nav.innerHTML=(i>0?'<a class="btn ghost" href="#pyq/'+esc(list[i-1].uid)+'">Previous PYQ</a>':"<span></span>")+(i<list.length-1?'<a class="btn" href="#pyq/'+esc(list[i+1].uid)+'">Next PYQ</a>':'<a class="btn" href="#topic/'+q.topicId+'/test">Topic test</a>');
  p.appendChild(nav);root.appendChild(p);
};
})();
