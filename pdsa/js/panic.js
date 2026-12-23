/* 24h Panic (#panic): the night-before view. Everything here is gathered from the topic lessons and past questions
 * already on the site. Loaded only when the page is opened. The newest paper stays locked until the reader unlocks it
 * here or reveals it in PYQ Proof. */
(function(){
"use strict";
var P=window.PDSA,esc=P.esc,el=P.el;
var TOP=0.8,PAPERS=3;
function pc(a,b){return b?Math.round(100*a/b):0}
function r1(x){return String(Math.round(x*10)/10)}
function sum(list){return list.reduce(function(a,q){return a+(+q.marks||0)},0)}
function num(q){return parseFloat(String(q.qno).replace(/[^\d.]/g,""))||0}
function md(x){return '<div class="prose">'+P.md(x)+"</div>"}
function href(t,s){return "#topic-"+t+(s?"/"+s:"")}
var MON={jan:0,feb:1,mar:2,apr:3,may:4,jun:5,jul:6,aug:7,sep:8,oct:9,nov:10,dec:11};
/* "14 Aug 2026", "Aug 2023", "July 2022" */
function when(s){var m=String(s).match(/^(?:(\d{1,2}) )?([A-Za-z]{3})[a-z]* (\d{4})$/);return m?Date.UTC(+m[3],MON[m[2].toLowerCase()],+(m[1]||1)):0}

/* topics by past-question marks; the first ones that together reach 80% of all marks are the core */
function weight(){
  var rows=P.manifest.topics.filter(function(m){return P.topics[m.id]}).map(function(m){var t=P.topics[m.id];return {m:m,t:t,marks:sum(t.pyqs),n:t.pyqs.length}})
    .sort(function(a,b){return b.marks-a.marks});
  var total=rows.reduce(function(a,r){return a+r.marks},0),run=0,cut=0;
  while(cut<rows.length&&run<TOP*total){run+=rows[cut].marks;cut++}
  return {rows:rows,total:total,cut:cut,run:run};
}
function topicCard(r,i,total){
  var ideas=P.ideaStats(r.t).slice(0,3).map(function(x){return '<li><a href="'+href(r.m.id,x.sec)+'">'+P.inline(x.idea)+"</a> <small>"+r1(x.marks)+" marks</small></li>"}).join("");
  return '<li class="pm-topic" data-topic="'+esc(r.m.id)+'" style="--tc:'+P.topicColor(r.m.id)+'"><div class="pm-th"><span class="pm-rank">'+(i+1)+'</span><h3><a href="'+href(r.m.id)+'">'+esc(r.m.name)+'</a></h3><b>'+pc(r.marks,total)+"%</b></div>"
    +'<div class="pm-meter" aria-hidden="true"><i style="width:'+pc(r.marks,total)+'%"></i></div><p class="pm-small">'+r1(r.marks)+" marks in "+r.n+" past questions</p>"
    +(ideas?'<ol class="pm-ideas">'+ideas+"</ol>":"")
    +'<p class="pm-links"><a href="'+href(r.m.id)+'">Lessons</a><a href="'+href(r.m.id,"pyqs")+'">Past questions</a><a href="'+href(r.m.id,"revise")+'">Revise</a></p></li>';
}
/* every block of a topic with the section it sits in, column groups opened up */
function blocksOf(t){
  var out=[];(t.sections||[]).forEach(function(s){(function walk(list){(list||[]).forEach(function(b){if(b.t==="cols")walk(b.items);else out.push({b:b,s:s})})})(s.blocks)});return out;
}
function from(r,s){return ' <a class="pm-from" href="'+href(r.m.id,s.id)+'">'+esc(s.title)+"</a>"}
function trapData(r){
  var rem=r.t.remember||{},all=blocksOf(r.t);
  return {traps:rem.traps||[],breaks:(r.t.formulas||[]).filter(function(f){return f.cond}),
    warns:all.filter(function(x){return x.b.t==="co"&&x.b.kind==="warn"}),
    mistakes:all.filter(function(x){return x.b.t==="ex"&&x.b.mistake})};
}
function trapHTML(r){
  var d=trapData(r),h="";
  function part(title,items){if(items.length)h+="<h4>"+title+'</h4><ul class="pm-traps">'+items.join("")+"</ul>"}
  part("Traps",d.traps.map(function(x){return "<li>"+P.inline(x)+"</li>"}));
  part("When this breaks",d.warns.map(function(x){return "<li>"+(x.b.title?"<b>"+P.inline(x.b.title)+"</b>":"")+md(x.b.md)+from(r,x.s)+"</li>"}));
  part("Conditions to check before using a fact",d.breaks.map(function(f){return "<li><b>"+P.inline(f.name)+"</b>: $"+esc(f.tex)+"$<br><small>"+P.inline(f.cond)+"</small></li>"}));
  part("Twist warnings from worked examples",d.mistakes.map(function(x){return "<li><b>"+P.inline(x.b.title||"Worked example")+"</b>"+md(x.b.mistake)+from(r,x.s)+"</li>"}));
  return h||'<p class="pm-small">No listed traps for this topic.</p>';
}
function cheatHTML(r){
  var rem=r.t.remember||{},h="";
  if(rem.moves&&rem.moves.length)h+='<h4>Methods</h4><dl class="pm-dl">'+rem.moves.map(function(x){return "<div><dt>"+P.inline(x[0])+"</dt><dd>"+P.inline(x[1])+" <small>"+P.inline(x[2])+"; check: "+P.inline(x[3])+"</small></dd></div>"}).join("")+"</dl>";
  if(r.t.formulas&&r.t.formulas.length)h+='<h4>Complexities and formulas</h4><dl class="pm-dl">'+r.t.formulas.map(function(f){return "<div><dt>"+P.inline(f.name)+"</dt><dd>$"+esc(f.tex)+"$</dd></div>"}).join("")+"</dl>";
  if(rem.triggers&&rem.triggers.length)h+='<h4>Question wording and first move</h4><dl class="pm-dl">'+rem.triggers.map(function(x){return "<div><dt>"+P.inline(x[0])+"</dt><dd>"+P.inline(x[1])+"</dd></div>"}).join("")+"</dl>";
  return h;
}
/* a closed group is filled when it is first opened, so the page stays light */
function group(box,title,note,build,open){
  var d=el("details","pm-group");d.innerHTML="<summary><span>"+esc(title)+"</span><small>"+esc(note)+'</small></summary><div class="pm-gb"></div>';
  var done=false;function fill(){if(done)return;done=true;var b=d.querySelector(".pm-gb");b.innerHTML=build();P.math(b)}
  d.addEventListener("toggle",function(){if(d.open)fill()});if(open){d.open=true;fill()}box.appendChild(d);
}
function sprint(box){
  var all=[];P.manifest.topics.forEach(function(m){var t=P.topics[m.id];if(t)t.pyqs.forEach(function(q){q.pyq=true;q.topicId=m.id;all.push(q)})});
  var papers=P.manifest.papers.slice().sort(function(a,b){return when(b)-when(a)}),latest=papers[0],cur=null;papers=papers.slice(0,PAPERS);
  var bar=el("div","pm-papers"),body=el("div","pm-sprintbody");bar.setAttribute("role","group");bar.setAttribute("aria-label","Choose a paper");box.appendChild(bar);box.appendChild(body);
  function qs(p){return all.filter(function(q){return q.exam===p}).sort(function(a,b){return num(a)-num(b)})}
  function locked(p){return p===latest&&!P.marks.latestOpen}
  function paintBar(){bar.innerHTML="";papers.forEach(function(p){var list=qs(p);
    var b=el("button","pm-paper"+(locked(p)?" pm-locked":""),"<b>"+esc(p)+"</b><small>"+(p===latest?(locked(p)?"Latest · locked":"Latest · unlocked"):list.length+" questions · "+r1(sum(list))+" marks")+"</small>");
    b.type="button";b.dataset.paper=p;b.setAttribute("aria-pressed",p===cur);b.onclick=function(){cur=cur===p?null:p;draw()};bar.appendChild(b)})}
  function draw(){
    paintBar();body.innerHTML="";
    if(!cur){body.innerHTML='<p class="pm-small">Pick a paper to work through it here, question by question.</p>';return}
    if(locked(cur)){
      body.innerHTML='<div class="pm-lock"><p><b>The latest paper is locked.</b> Keep it unseen if you still want to sit it against the clock.</p><button type="button" class="btn" data-pm="unlock">Unlock the latest paper</button> <a href="#proof">PYQ Proof</a></div>';
      body.querySelector("[data-pm=unlock]").onclick=function(){P.marks.latestOpen=true;draw()};return;
    }
    qs(cur).forEach(function(q){body.appendChild(P.qcard(q))});P.math(body);
  }
  draw();
}
P.pages.panic=function(root){
  var W=weight(),p=el("div","page pm");
  p.innerHTML=NHEngine.topicmap.examHead("24h Panic",[{label:"Quiz 2"}],"#panic")+'<p class="sub">'+esc(P.manifest.exam)+" in a day: where the marks have been, what goes wrong, the methods, and the newest papers. Built from this site's lessons and past questions. Past weight is no promise about the next paper.</p>"
    +'<nav class="pm-jump" aria-label="On this page"></nav>'
    +'<section class="pm-sec" data-pm="pins" aria-labelledby="pm-h-pins" hidden><h2 id="pm-h-pins">My pinned items <em class="mk-count mk-inline"></em></h2><div data-pm="pinlist" aria-live="polite"></div></section>'
    +'<section class="pm-sec" data-pm="weight" aria-labelledby="pm-h-weight"><h2 id="pm-h-weight">Top topics: 80% of past marks</h2></section>'
    +'<section class="pm-sec" data-pm="traps" aria-labelledby="pm-h-traps"><h2 id="pm-h-traps">Trap and "When this breaks" sheet</h2></section>'
    +'<section class="pm-sec" data-pm="cheat" aria-labelledby="pm-h-cheat"><h2 id="pm-h-cheat">Quick cheat strip</h2></section>'
    +'<section class="pm-sec" data-pm="sprint" aria-labelledby="pm-h-sprint"><h2 id="pm-h-sprint">Latest '+PAPERS+" papers sprint</h2></section>";
  root.innerHTML="";root.appendChild(p);
  function q(k){return p.querySelector('[data-pm="'+k+'"]')}
  [["pins","Pinned"],["weight","Top topics"],["traps","Traps"],["cheat","Cheat strip"],["sprint","Latest papers"]].forEach(function(j){
    var b=el("button","pm-jb",j[1]);b.type="button";b.dataset.to=j[0];b.onclick=function(){q(j[0]).scrollIntoView({block:"start"})};p.querySelector(".pm-jump").appendChild(b)});
  function pinsDraw(){var n=P.marks.list().length;q("pins").hidden=!n;p.querySelector('[data-to="pins"]').hidden=!n;if(n)P.marks.drawPins(q("pinlist"))}
  var core=W.rows.slice(0,W.cut),rest=W.rows.slice(W.cut);
  q("weight").insertAdjacentHTML("beforeend",'<p><b>'+core.length+" of "+W.rows.length+" topics carry "+pc(W.run,W.total)+"% of "+r1(W.total)+' past-paper marks.</b> Do them in this order.</p><ol class="pm-topics">'+core.map(function(r,i){return topicCard(r,i,W.total)}).join("")+"</ol>"
    +(rest.length?'<details class="pm-group pm-rest"><summary><span>The remaining '+pc(W.total-W.run,W.total)+"%</span><small>"+rest.length+(rest.length===1?' topic':' topics')+'</small></summary><div class="pm-gb"><ol class="pm-topics">'+rest.map(function(r,i){return topicCard(r,i+W.cut,W.total)}).join("")+"</ol></div></details>":""));
  W.rows.forEach(function(r,i){var d=trapData(r);group(q("traps"),r.m.name,d.traps.length+" traps · "+d.warns.length+" warnings · "+d.mistakes.length+" example twists",function(){return trapHTML(r)},i===0)});
  var strip=el("div","pm-strip");q("cheat").appendChild(strip);
  W.rows.forEach(function(r,i){group(strip,r.m.short,(((r.t.remember||{}).moves||[]).length)+" methods · "+((r.t.formulas||[]).length)+" formulas",function(){return cheatHTML(r)},i===0)});
  sprint(q("sprint"));
  function changed(){pinsDraw();P.marks.paint()}
  document.addEventListener("pins-changed",changed);P.cleanup=function(){document.removeEventListener("pins-changed",changed)};
  pinsDraw();P.marks.paint();
};
})();
