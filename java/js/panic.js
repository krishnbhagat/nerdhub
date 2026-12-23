/* 24h Panic (#panic): the night-before view. Everything here is gathered from the topic lessons and past questions
 * already on the site. Loaded only when the page is opened. The newest paper stays locked until the reader unlocks it
 * here or reveals it in PYQ Proof. */
(function(){
"use strict";
var A=window.APP,esc=A.esc,el=A.el;
var TOP=0.8,PAPERS=3;
function pc(a,b){return b?Math.round(100*a/b):0}
function num(q){return parseFloat(String(q.qno).replace(/[^\d.]/g,""))||0}
function md(x){return '<div class="prose">'+A.renderRich(x)+"</div>"}
function lessonHref(t,s){return "#topic/"+t+(s?"/lesson/"+s:"")}

/* topics by past-question marks; the first ones that together reach 80% of all marks are the core */
function weight(ex){
  var C=A.countsFor(ex).topics;
  var rows=A.examTopics(ex).filter(function(m){return A.isReady(m)&&A.loaded(m.id)&&C[m.id]}).map(function(m){return {m:m,t:A.topics[m.id],marks:C[m.id].marks,n:C[m.id].pyqs}})
    .sort(function(a,b){return b.marks-a.marks});
  var total=rows.reduce(function(a,r){return a+r.marks},0),run=0,cut=0;
  while(cut<rows.length&&run<TOP*total){run+=rows[cut].marks;cut++}
  return {rows:rows,total:total,cut:cut,run:run};
}
function topicCard(r,i,total,ex){
  var cm=A.conceptMarks(r.m.id,ex);
  var ideas=Object.keys(cm).sort(function(a,b){return cm[b].marks-cm[a].marks}).slice(0,3).map(function(k){
    var sec=(r.t.sections||[]).filter(function(s){return (s.concepts||[]).indexOf(k)>=0})[0];
    return '<li><a href="'+lessonHref(r.m.id,sec&&sec.id)+'">'+A.inline(A.conceptName(r.m.id,k))+"</a> <small>"+A.fmt(cm[k].marks)+" marks</small></li>"}).join("");
  return '<li class="pm-topic" data-topic="'+esc(r.m.id)+'" style="--tc:'+A.topicColor(r.m.id)+'"><div class="pm-th"><span class="pm-rank">'+(i+1)+'</span><h3><a href="'+lessonHref(r.m.id)+'">'+esc(r.m.name)+'</a></h3><b>'+pc(r.marks,total)+"%</b></div>"
    +'<div class="pm-meter" aria-hidden="true"><i style="width:'+pc(r.marks,total)+'%"></i></div><p class="pm-small">'+A.fmt(r.marks)+" marks in "+r.n+" past questions</p>"
    +(ideas?'<ol class="pm-ideas">'+ideas+"</ol>":"")
    +'<p class="pm-links"><a href="'+lessonHref(r.m.id)+'">Lessons</a><a href="#topic/'+esc(r.m.id)+'/pyqs">Past questions</a><a href="#topic/'+esc(r.m.id)+'/revise">Revise</a></p></li>';
}
/* every block of a topic with the section it sits in */
function blocksOf(t){
  var out=[];(t.sections||[]).forEach(function(s){(s.core||[]).concat(s.deep||[]).forEach(function(b){out.push({b:b,s:s})})});return out;
}
function from(r,s){return ' <a class="pm-from" href="'+lessonHref(r.m.id,s.id)+'">'+esc(s.title)+"</a>"}
function trapData(r){
  var rem=r.t.remember||{},all=blocksOf(r.t);
  return {traps:rem.traps||[],breaks:(rem.formulas||[]).filter(function(f){return f.breaksWhen}),
    warns:all.filter(function(x){return x.b.t==="co"&&(x.b.kind==="breaks"||x.b.kind==="warn")}),
    contrasts:all.filter(function(x){return x.b.t==="contrast"}),
    twists:[].concat.apply([],all.filter(function(x){return x.b.t==="whatIf"}).map(function(x){return (x.b.twists||[]).map(function(w){return {w:w,b:x.b,s:x.s}})})),
    levers:(r.t.sections||[]).filter(function(s){return s.levers&&s.levers.length})};
}
function trapHTML(r){
  var d=trapData(r),h="";
  function part(title,items){if(items.length)h+="<h4>"+title+'</h4><ul class="pm-traps">'+items.join("")+"</ul>"}
  part("Traps",d.traps.map(function(x){return "<li><b>"+A.inline(x.text)+"</b>"+(x.cause?"<br><small>Why it happens: "+A.inline(x.cause)+"</small>":"")+"</li>"}));
  part("When this breaks",d.breaks.map(function(f){return "<li>"+A.ruleCell(f.tex)+": "+A.inline(f.breaksWhen)+"</li>"})
    .concat(d.warns.map(function(x){return "<li>"+(x.b.title?"<b>"+A.inline(x.b.title)+"</b>":"")+md(x.b.text)+from(r,x.s)+"</li>"})));
  part("Look-alikes",d.contrasts.map(function(x){return "<li><b>"+A.inline(x.b.title||"Spot the difference")+"</b><br>"+A.inline(x.b.rule)+"<br><small>"+A.inline(x.b.diff)+"</small>"+from(r,x.s)+"</li>"}));
  part("Twist warnings: predict, then open",d.twists.map(function(x){return '<li class="pm-twist">'+md(x.b.base)+md(x.w.change)+"<details><summary>"+A.inline(x.w.predict)+'</summary><p><b>Answer:</b> '+A.inline(x.w.answer)+"</p>"+md(x.w.why)+"</details>"+from(r,x.s)+"</li>"}));
  part("What the examiner changes",d.levers.map(function(s){return "<li><ul>"+s.levers.map(function(x){return "<li>"+A.inline(x)+"</li>"}).join("")+"</ul>"+from(r,s)+"</li>"}));
  return h||'<p class="pm-small">No listed traps for this topic.</p>';
}
function cheatHTML(r){
  var t=r.t,rem=t.remember||{},h="";
  if(t.methodCards&&t.methodCards.length)h+='<h4>Method cards</h4><dl class="pm-dl">'+t.methodCards.map(function(c){return "<div><dt>"+A.inline(c.qType)+"</dt><dd>"+A.inline(c.recipe)+"</dd></div>"}).join("")+"</dl>";
  if(rem.formulas&&rem.formulas.length)h+='<h4>Syntax and rules</h4><dl class="pm-dl">'+rem.formulas.map(function(f){return "<div><dt>"+A.ruleCell(f.tex)+"</dt><dd>"+A.inline(f.means||"")+"</dd></div>"}).join("")+"</dl>";
  return h;
}
/* a closed group is filled when it is first opened, so the page stays light */
function group(box,title,note,build,open){
  var d=el("details","pm-group");d.innerHTML="<summary><span>"+esc(title)+"</span><small>"+esc(note)+'</small></summary><div class="pm-gb"></div>';
  var done=false;function fill(){if(done)return;done=true;var b=d.querySelector(".pm-gb");b.innerHTML=build();A.math(b)}
  d.addEventListener("toggle",function(){if(d.open)fill()});if(open){d.open=true;fill()}box.appendChild(d);
}
function sprint(box,ex){
  var all=A.allPyqs(ex,"exam"),papers=[];all.forEach(function(q){if(papers.indexOf(q.paper)<0)papers.push(q.paper)});
  papers.sort(function(a,b){return A.paperTime(b)-A.paperTime(a)});
  var latest=papers[0],cur=null;papers=papers.slice(0,PAPERS);
  var bar=el("div","pm-papers"),body=el("div","pm-sprintbody");bar.setAttribute("role","group");bar.setAttribute("aria-label","Choose a paper");box.appendChild(bar);box.appendChild(body);
  function qs(p){return all.filter(function(q){return q.paper===p}).sort(function(a,b){return num(a)-num(b)})}
  function locked(p){return p===latest&&!A.marks.latestOpen}
  function paintBar(){bar.innerHTML="";papers.forEach(function(p){var list=qs(p),mk=list.reduce(function(a,q){return a+(+q.marks||0)},0);
    var b=el("button","pm-paper"+(locked(p)?" pm-locked":""),"<b>"+esc(p)+"</b><small>"+(p===latest?(locked(p)?"Latest · locked":"Latest · unlocked"):list.length+" questions · "+A.fmt(mk)+" marks")+"</small>");
    b.type="button";b.dataset.paper=p;b.setAttribute("aria-pressed",p===cur);b.onclick=function(){cur=cur===p?null:p;draw()};bar.appendChild(b)})}
  function draw(){
    paintBar();body.innerHTML="";
    if(!cur){body.innerHTML='<p class="pm-small">Pick a paper to work through it here, question by question.</p>';return}
    if(locked(cur)){
      body.innerHTML='<div class="pm-lock"><p><b>The latest paper is locked.</b> Keep it unseen if you still want to sit it against the clock.</p><button type="button" class="btn" data-pm="unlock">Unlock the latest paper</button> <a href="#proof">PYQ Proof</a></div>';
      body.querySelector("[data-pm=unlock]").onclick=function(){A.marks.latestOpen=true;draw()};return;
    }
    qs(cur).forEach(function(q){body.appendChild(A.qcard(q))});A.math(body);
  }
  draw();
}
A.pages.panic=function(root){
  var ex=A.manifest.defaultExam,W=weight(ex),p=el("div","page pm");
  p.innerHTML=NHEngine.topicmap.examHead("24h Panic",[{label:A.examLabel(A.exam())}],"#panic")+'<p class="sub">'+esc(A.examLabel(ex))+" in a day: where the marks have been, what goes wrong, the methods, and the newest papers. Built from this site's lessons and past questions. Past weight is no promise about the next paper.</p>"+A.superTabs("panic")
    +'<nav class="pm-jump" aria-label="On this page"></nav>'
    +'<section class="pm-sec" data-pm="pins" aria-labelledby="pm-h-pins" hidden><h2 id="pm-h-pins">My pinned items <em class="mk-count mk-inline"></em></h2><div data-pm="pinlist" aria-live="polite"></div></section>'
    +'<section class="pm-sec" data-pm="weight" aria-labelledby="pm-h-weight"><h2 id="pm-h-weight">Top topics: 80% of past marks</h2></section>'
    +'<section class="pm-sec" data-pm="traps" aria-labelledby="pm-h-traps"><h2 id="pm-h-traps">Trap and "When this breaks" sheet</h2></section>'
    +'<section class="pm-sec" data-pm="cheat" aria-labelledby="pm-h-cheat"><h2 id="pm-h-cheat">Quick cheat strip</h2></section>'
    +'<section class="pm-sec" data-pm="sprint" aria-labelledby="pm-h-sprint"><h2 id="pm-h-sprint">Latest '+PAPERS+" papers sprint</h2></section>";
  root.appendChild(p);
  function q(k){return p.querySelector('[data-pm="'+k+'"]')}
  [["pins","Pinned"],["weight","Top topics"],["traps","Traps"],["cheat","Cheat strip"],["sprint","Latest papers"]].forEach(function(j){
    var b=el("button","pm-jb",j[1]);b.type="button";b.dataset.to=j[0];b.onclick=function(){q(j[0]).scrollIntoView({block:"start"})};p.querySelector(".pm-jump").appendChild(b)});
  function pinsDraw(){var n=A.marks.list().length;q("pins").hidden=!n;p.querySelector('[data-to="pins"]').hidden=!n;if(n)A.marks.drawPins(q("pinlist"))}
  var core=W.rows.slice(0,W.cut),rest=W.rows.slice(W.cut);
  q("weight").insertAdjacentHTML("beforeend",'<p><b>'+core.length+" of "+W.rows.length+" topics carry "+pc(W.run,W.total)+"% of "+A.fmt(W.total)+' past-paper marks.</b> Do them in this order.</p><ol class="pm-topics">'+core.map(function(r,i){return topicCard(r,i,W.total,ex)}).join("")+"</ol>"
    +(rest.length?'<details class="pm-group pm-rest"><summary><span>The remaining '+pc(W.total-W.run,W.total)+"%</span><small>"+rest.length+(rest.length===1?' topic':' topics')+'</small></summary><div class="pm-gb"><ol class="pm-topics">'+rest.map(function(r,i){return topicCard(r,i+W.cut,W.total,ex)}).join("")+"</ol></div></details>":""));
  W.rows.forEach(function(r,i){var d=trapData(r);group(q("traps"),r.m.name,d.traps.length+" traps · "+d.twists.length+" twists · "+d.contrasts.length+" look-alikes",function(){return trapHTML(r)},i===0)});
  var strip=el("div","pm-strip");q("cheat").appendChild(strip);
  W.rows.forEach(function(r,i){group(strip,r.m.short,((r.t.methodCards||[]).length)+" methods · "+(((r.t.remember||{}).formulas||[]).length)+" rules",function(){return cheatHTML(r)},i===0)});
  sprint(q("sprint"),ex);
  function changed(){pinsDraw();A.marks.paint()}
  document.addEventListener("pins-changed",changed);A.cleanup=function(){document.removeEventListener("pins-changed",changed)};
  pinsDraw();A.marks.paint();
};
})();
