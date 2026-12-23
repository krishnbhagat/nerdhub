/* PYQ Proof (#proof): how much of the latest Quiz 2 paper earlier papers had already asked, a score forecast from
 * this browser's progress, and what to practise next. Loaded on demand with js/data/backtest.js (see app.js).
 * Spoiler rule: until the reader unlocks it, nothing about a single latest-paper question (id, link, reason) is put
 * in the page; only totals by category and topic, and links to earlier papers and lessons. */
(function(){
"use strict";
var A=window.APP,esc=A.esc,$=A.$,$$=A.$$;
var CATS=[["direct","Direct repeat","Same pattern, only the values changed"],["twist","Slight twist","Same mechanism with one added edge case or directive"],
  ["multi","Multi-concept","Two or more earlier patterns combined"],["new","New","Pattern not asked in an earlier paper"]];
var open=false;   /* memory only: a reload locks the paper again */
var WEIGHT=2;     /* how many answers the starting estimate is worth */

function sum(list,f){return list.reduce(function(a,x){return a+f(x)},0)}
function marks(list){return sum(list,function(x){return x.marks})}
function pc(a,b){return b?Math.round(1000*a/b)/10:0}
function one(n){return A.fmt(Math.round(n*10)/10)}
function catName(k){return CATS.filter(function(c){return c[0]===k})[0][1]}

/* ---------- model (pure: questions by id + the answers map) ---------- */
function guessRate(q){
  var t=A.qType(q),n=(q.options||[]).length;
  if(!n||(t!=="MCQ"&&t!=="MSQ"&&t!=="TF"))return 0;
  return t==="MSQ"?1/(Math.pow(2,n)-1):1/n;
}
function credit(a){return !a.ok?0:a.conf==="Guess"?0.5:a.conf==="Unsure"?0.75:1}
function secure(a){return !!(a&&a.ok&&a.conf!=="Guess"&&a.conf!=="Unsure")}
function model(){
  var B=A.backtest,byId={},earlier=[],ans=A.load().ans,cut=A.paperTime(B.paper);
  Object.keys(A.packs[B.exam]).forEach(function(t){A.packs[B.exam][t].pyqs.forEach(function(q){byId[q.id]=q;if(A.paperTime(q.paper)<cut)earlier.push(q)})});
  /* only answers to earlier papers are evidence, so trying the latest paper never inflates its own forecast */
  function evidence(list){var s={n:0,c:0};list.forEach(function(q){var a=ans[q.uid];if(a){s.n++;s.c+=credit(a)}});return s}
  var topicEv={},items=B.items.map(function(it){
    var q=byId[it.latestId],g=guessRate(q),priors=it.priorIds.map(function(p){return byId[p.id]});
    var t=topicEv[it.topicId]||(topicEv[it.topicId]=evidence(earlier.filter(function(x){return x.topicId===it.topicId})));
    var topicRate=(t.c+WEIGHT*g)/(t.n+WEIGHT),p;
    if(it.category==="new")p=(g+topicRate)/2;
    else{var e=evidence(priors);p=(e.c+WEIGHT*topicRate)/(e.n+WEIGHT)}
    return {latestId:it.latestId,topicId:it.topicId,marks:it.marks,category:it.category,why:it.why,q:q,priors:priors,p:p,g:g};
  });
  var all=evidence(earlier),total=marks(items);
  return {items:items,total:total,covered:marks(items.filter(function(x){return x.category!=="new"})),
    attempted:all.n,earlier:earlier.length,papers:Object.keys(earlier.reduce(function(o,q){o[q.paper]=1;return o},{})).length,
    score:sum(items,function(x){return x.marks*x.p}),guess:sum(items,function(x){return x.marks*x.g}),ans:ans};
}
/* topics ranked by the latest-paper marks that earlier questions can still unlock */
function actions(M){
  var by={};
  M.items.forEach(function(x){
    if(x.category==="new")return;
    var todo=x.priors.filter(function(q){return !secure(M.ans[q.uid])});if(!todo.length)return;
    var o=by[x.topicId]||(by[x.topicId]={topicId:x.topicId,gain:0,rows:[]});
    var gain=x.marks*(1-x.p);o.gain+=gain;todo.forEach(function(q){o.rows.push({q:q,gain:gain})});
  });
  return Object.keys(by).map(function(k){
    var o=by[k],seen={};
    o.todo=o.rows.sort(function(a,b){return b.gain-a.gain||A.paperTime(b.q.paper)-A.paperTime(a.q.paper)}).map(function(r){return r.q}).filter(function(q){if(seen[q.uid])return false;seen[q.uid]=1;return true});
    return o;
  }).sort(function(a,b){return b.gain-a.gain}).slice(0,5);
}

/* ---------- views ---------- */
function pyqLink(q,ans){
  var a=ans[q.uid],state=!a?"not tried":a.ok?(secure(a)?"solved":"not yet secure"):"missed";
  return '<a class="pf-q" href="#pyq/'+esc(q.uid)+'"><b>'+esc(q.paper)+" Q"+esc(q.qno)+"</b><small>"+A.fmt(+q.marks)+" marks · "+state+"</small></a>";
}
function proofCard(M){
  var rows=CATS.map(function(c){var l=M.items.filter(function(x){return x.category===c[0]});return {k:c[0],name:c[1],desc:c[2],n:l.length,m:marks(l)}});
  var topics=A.manifest.topics.map(function(t){var l=M.items.filter(function(x){return x.topicId===t.id});return {t:t,l:l,m:marks(l),c:marks(l.filter(function(x){return x.category!=="new"}))}})
    .filter(function(o){return o.m}).sort(function(a,b){return b.m-a.m});
  return '<section class="box pf-card" id="pf-proof" aria-labelledby="pf-h1"><h2 class="h2" id="pf-h1">The proof</h2>'
    +'<p class="pf-big"><b data-pf="covered">'+A.fmt(M.covered)+" of "+A.fmt(M.total)+' marks</b> <span data-pf="pct">'+pc(M.covered,M.total)+"%</span></p>"
    +'<p class="sub">of the '+esc(A.backtest.paper)+" paper followed a pattern already asked in "+M.papers+" earlier papers ("+M.earlier+" questions). The other "+A.fmt(M.total-M.covered)+" marks were new. The matching is a judgement made by reading both questions.</p>"
    +'<div class="pf-bar" role="img" aria-label="'+esc(rows.map(function(r){return r.name+" "+r.m+" marks"}).join(", "))+'">'+rows.map(function(r){return r.m?'<i class="pf-'+r.k+'" style="flex:'+r.m+'"></i>':""}).join("")+"</div>"
    +'<ul class="pf-cats">'+rows.map(function(r){return '<li data-cat="'+r.k+'" data-marks="'+r.m+'"><i class="pf-key pf-'+r.k+'"></i><span><b>'+r.name+"</b><small>"+r.desc+'</small></span><span class="pf-num"><b>'+A.fmt(r.m)+" marks</b><small>"+pc(r.m,M.total)+"% · "+r.n+" Q"+(r.n===1?"":"s")+"</small></span></li>"}).join("")+"</ul>"
    +'<h3 class="h3">Weight of each topic on that paper</h3><div class="tw pf-topics"><table><thead><tr><th>Topic</th><th>Marks</th><th>Share</th><th>Seen before</th></tr></thead><tbody>'
    +topics.map(function(o){return '<tr><td><a href="#topic/'+o.t.id+'">'+esc(o.t.short)+"</a></td><td>"+A.fmt(o.m)+"</td><td>"+pc(o.m,M.total)+"%</td><td>"+A.fmt(o.c)+" of "+A.fmt(o.m)+"</td></tr>"}).join("")+"</tbody></table></div></section>";
}
function forecast(M){
  var base=!M.attempted;
  return '<section class="box pf-card" id="pf-score" aria-labelledby="pf-h2"><h2 class="h2" id="pf-h2">Your projected score</h2>'
    +'<p class="pf-big"><b data-pf="score">'+one(M.score)+" of "+A.fmt(M.total)+'</b> <span data-pf="score-pct">'+pc(M.score,M.total)+"%</span></p>"
    +(base?'<p class="note" data-pf="baseline"><b>Baseline only.</b> You have not attempted any earlier-paper question yet, so this is what blind guessing would be expected to score. Solve a few and it becomes your own estimate.</p>'
      :'<p class="sub">From your answers to '+M.attempted+" of "+M.earlier+" earlier-paper questions in this browser. Blind guessing would give about "+one(M.guess)+".</p>")
    +'<p class="pf-small">An estimate on the marks of the '+esc(A.backtest.paper)+" paper, not a prediction of your exam. Each question is weighted by your results on the earlier questions it matches, then on its topic; a correct answer marked Unsure counts three quarters and a Guess one half; new patterns count for less. Answers you gave on the latest paper itself are ignored.</p></section>";
}
function nextList(M){
  var L=actions(M),gain=sum(L,function(o){return o.gain});
  var h='<section class="pf-sec" id="pf-next" aria-labelledby="pf-h3"><h2 class="h2" id="pf-h3">Next +10 marks</h2>';
  if(!L.length)return h+'<p class="note">Every earlier question matched to this paper is solved and secure. Reveal the breakdown below, or sit a <a href="#mock">timed paper</a>.</p></section>';
  var run=0,need=0;L.some(function(o,i){run+=o.gain;need=i+1;return run>=10});
  h+='<p class="sub">'+(gain>=10?(need===1?"The first topic below holds":"The first "+need+" topics below hold")+" about "+one(run)+" marks you have not secured.":"These hold about "+one(gain)+" marks you have not secured, less than 10: you are close to the ceiling that earlier papers can give.")+" Ranked by marks still at risk on patterns that earlier papers had asked.</p><ol class=\"pf-next\">";
  return h+L.map(function(o){
    var m=A.topicMeta(o.topicId),secs=[],seen={};
    o.todo.forEach(function(q){var s=A.sectionsOf(o.topicId).filter(function(x){return x.id===q.sec})[0];if(s&&!seen[s.id]&&secs.length<2){seen[s.id]=1;secs.push(s)}});
    return '<li data-topic="'+o.topicId+'" style="--tc:'+A.topicColor(o.topicId)+'"><div class="pf-nh"><b>'+esc(m.name)+'</b><span class="pill">up to +'+one(o.gain)+" marks</span></div>"
      +'<div class="pf-links">'+o.todo.slice(0,4).map(function(q){return pyqLink(q,M.ans)}).join("")+"</div>"
      +(secs.length?'<p class="pf-small">Lesson'+(secs.length>1?"s":"")+": "+secs.map(function(s){return '<a href="#topic/'+o.topicId+"/lesson/"+esc(s.id)+'">'+A.inline(s.title)+"</a>"}).join(" · ")+"</p>":"")+"</li>";
  }).join("")+"</ol></section>";
}
function breakdown(M){
  return '<ol class="pf-match">'+M.items.map(function(x){
    return '<li data-latest="'+x.latestId+'" data-cat="'+x.category+'"><div class="pf-nh"><b>Q'+esc(x.q.qno)+" · "+esc(A.topicMeta(x.topicId).short)+" · "+A.fmt(x.marks)+' marks</b><span class="pf-tag pf-'+x.category+'">'+catName(x.category)+"</span></div>"
      +"<p>"+A.inline(x.why)+"</p>"
      +'<div class="pf-links">'+(x.priors.length?'<span class="pf-lab">Asked earlier</span>'+x.priors.map(function(q){return pyqLink(q,M.ans)}).join(""):'<span class="pf-lab">No earlier match</span>')
      +'<a class="btn sm ghost" data-latest-link href="#pyq/'+esc(x.q.uid)+'">Open latest question</a></div></li>';
  }).join("")+"</ol>";
}
A.pages.proof=function(root){
  var M=model();
  root.innerHTML='<div class="page pf"><nav class="crumb"><a href="#home">Course</a><span>PYQ Proof</span></nav>'+NHEngine.topicmap.examHead("PYQ Proof",[{label:A.examLabel(A.exam())}],"#proof")+A.superTabs("proof")+''
    +'<p class="sub">A backtest on the latest Quiz 2 paper, <b data-pf="paper">'+esc(A.backtest.paper)+"</b>: how much of it could earlier papers have prepared you for? It looks backwards; it does not say what your paper will ask.</p>"
    +proofCard(M)+forecast(M)+nextList(M)
    +'<section class="pf-sec" id="pf-reveal" aria-labelledby="pf-h4"><h2 class="h2" id="pf-h4">Question-by-question matches</h2>'
    +'<p class="sub" id="pf-lock"></p><button type="button" class="btn" id="pf-toggle" aria-controls="pf-detail"></button><div id="pf-detail"></div></section></div>';
  function draw(){
    var b=$("#pf-toggle",root);b.textContent=open?"Hide Latest Paper Breakdown":"Reveal Latest Paper Breakdown";b.setAttribute("aria-expanded",open);b.className=open?"btn ghost":"btn";
    $("#pf-lock",root).textContent=open?"Unlocked until you hide it or reload the page. The matches are judgements made by reading both questions."
      :"Locked, so you can still sit this paper unseen. Unlocking shows every question's match and links to the paper. Topic pages, search and the timed paper include these questions too.";
    $("#pf-detail",root).innerHTML=open?breakdown(M):"";
  }
  $("#pf-toggle",root).onclick=function(){open=!open;draw()};
  draw();
};
})();
