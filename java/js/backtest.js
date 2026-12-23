/* PYQ Proof: the latest paper checked against earlier papers, a projected score, and what to study next.
 * Loaded (with js/data/backtest.js) only when the page is opened. Nothing from the latest paper is shown until revealed. */
(function(){
"use strict";
var A=window.APP;
/* ---------- the model: how likely is each latest-paper question on an unseen paper like it ---------- */
var CATS=[["direct","Direct repeat","Same pattern, new numbers or names"],["twist","Slight twist","Same core idea with one change"],["multi","Multi-concept","Joins patterns asked separately before"],["new","New","Not seen in an earlier paper"]];
var GUESS={MCQ:0.25,MSQ:0.1},NEWGUESS=0.05;
/* how far knowledge of earlier material carries over to each kind of question */
var CARRY={direct:1,twist:0.85,multi:0.75,"new":0.6};
var MON={jan:0,feb:1,mar:2,apr:3,may:4,jun:5,jul:6,aug:7,sep:8,oct:9,nov:10,dec:11};
function when(s){var y=0,m=-1,d=1;String(s).split(/\s+/).forEach(function(p){var k=p.slice(0,3).toLowerCase();if(/^\d{4}$/.test(p))y=+p;else if(/^\d{1,2}$/.test(p))d=+p;else if(k in MON)m=MON[k]});return y&&m>=0?Date.UTC(y,m,d):0}
/* one saved answer as credit between 0 and 1: a lucky or unsure right answer counts for less */
function credit(a){return !a.ok?0:a.conf==="Guess"?0.5:a.conf==="Unsure"?0.8:1}
function num(v){return String(Math.round(v*10)/10)}
function marksWord(v){return num(v)+(Math.round(v*10)===10?" mark":" marks")}
function plural(n,w){return n+" "+w+(n===1?"":"s")}
function model(data,all,ans){
  var byId={};all.forEach(function(q){byId[q.id]=q});
  var T=when(data.latest),earlier=all.filter(function(q){return q.t<T}),latest=data.items.map(function(it){return {it:it,q:byId[it.latestId]}});
  var pyqKeys={};all.forEach(function(q){pyqKeys[q.key]=q});
  function answered(q){var a=ans[q.key];return a&&!a.unscored?a:null}
  /* topic knowledge: earlier past questions count fully, checks and practice count half; two imaginary misses keep small samples modest */
  var K={},used={pyq:0,right:0,other:0};
  function add(t,w,c){var k=K[t]=K[t]||{w:0,s:0};k.w+=w;k.s+=w*c}
  earlier.forEach(function(q){var a=answered(q);if(!a)return;used.pyq++;if(a.ok)used.right++;add(q.topicId,1,credit(a))});
  Object.keys(ans).forEach(function(k){var a=ans[k];if(!a||a.unscored||!a.topic||pyqKeys[k])return;if(data.items.some(function(it){return k.indexOf(it.latestId)>=0}))return;used.other++;add(a.topic,0.5,credit(a))});
  var total=0,score=0,base=0;
  latest.forEach(function(x){
    var k=K[x.it.topicId],kt=k?k.s/(k.w+2):0,n=0,s=0;
    x.it.priorIds.forEach(function(p){var q=byId[p.id],a=q&&answered(q);if(a){n++;s+=credit(a)}});
    var know=n?(s+2*kt)/(n+2):kt,g=GUESS[x.q.type]!=null?GUESS[x.q.type]:NEWGUESS,f=CARRY[x.it.cat];
    x.p=g+(1-g)*f*know;x.gain=x.it.marks*(1-g)*f*(1-know);
    total+=x.it.marks;score+=x.it.marks*x.p;base+=x.it.marks*g;
  });
  var G={},order=[];
  latest.forEach(function(x){var id=x.q.topicId+"|"+x.q.sub,o=G[id];if(!o){o=G[id]={topicId:x.q.topicId,sub:x.q.sub,name:x.q.subName,gain:0,marks:0,items:[]};order.push(o)}o.gain+=x.gain;o.marks+=x.it.marks;o.items.push(x)});
  order.sort(function(a,b){return b.gain-a.gain||b.marks-a.marks||(a.name<b.name?-1:1)});
  var top=[],cum=0;order.some(function(o){if(o.gain<0.25||top.length>=5||(top.length>=3&&cum>=10))return true;top.push(o);cum+=o.gain;return false});
  return {byId:byId,earlier:earlier,latest:latest,total:total,score:score,base:base,used:used,top:top,topGain:cum,answered:answered,
    seenLatest:latest.filter(function(x){return answered(x.q)}).length,papers:earlier.map(function(q){return q.date}).filter(function(d,i,a){return a.indexOf(d)===i}).length};
}

/* ---------- the page ---------- */
function view(root,data,env){
  var all=env.questions(),have={};all.forEach(function(q){have[q.id]=1});
  if(!data.items.every(function(it){return have[it.latestId]&&it.priorIds.every(function(p){return have[p.id]})})){
    var none=document.createElement("div");none.className="page bt";none.innerHTML="<h1>PYQ Proof</h1><p>The past questions this page compares are not available here.</p>";root.appendChild(none);return}
  var M=model(data,all,env.answers()),esc=env.esc,open=false;
  var sum={};CATS.forEach(function(c){sum[c[0]]={n:0,mk:0}});
  M.latest.forEach(function(x){var s=sum[x.it.cat];s.n++;s.mk+=x.it.marks});
  var cov=M.total-sum["new"].mk,covN=M.latest.length-sum["new"].n,pct=Math.round(100*cov/M.total);
  function seg(cls,v,max){return v?'<i class="bt-'+cls+'" style="width:'+(100*v/max).toFixed(2)+'%"></i>':""}
  function catPill(c){var name=CATS.filter(function(x){return x[0]===c})[0][1];return '<span class="bt-pill bt-'+c+'">'+name+"</span>"}
  var topics=[],tm={};
  M.latest.forEach(function(x){var id=x.it.topicId,t=tm[id];if(!t){t=tm[id]={id:id,mk:0,c:{direct:0,twist:0,multi:0,"new":0}};topics.push(t)}t.mk+=x.it.marks;t.c[x.it.cat]+=x.it.marks});
  topics.sort(function(a,b){return b.mk-a.mk});
  var proof='<section class="bt-card bt-proof" aria-labelledby="bt-h-proof"><h2 id="bt-h-proof">Latest paper: '+esc(data.latest)+'</h2>'
    +'<p class="bt-big"><b>'+pct+'%</b><span><strong>'+num(cov)+" of "+num(M.total)+" marks</strong> ("+covN+" of "+plural(M.latest.length,"question")+") followed a pattern from an earlier paper. "+marksWord(sum["new"].mk)+" "+(sum["new"].mk===1?"was":"were")+" new.</span></p>"
    +'<div class="bt-bar bt-main" role="img" aria-label="'+esc(CATS.map(function(c){return c[1]+" "+marksWord(sum[c[0]].mk)}).join(", "))+'">'+CATS.map(function(c){return seg(c[0],sum[c[0]].mk,M.total)}).join("")+"</div>"
    +'<ul class="bt-cats">'+CATS.map(function(c){var s=sum[c[0]];return "<li>"+catPill(c[0])+"<b>"+marksWord(s.mk)+"</b><span>"+plural(s.n,"question")+" · "+c[2]+"</span></li>"}).join("")+"</ul>"
    +'<h3>Where the marks were, by topic</h3><ul class="bt-topics">'+topics.map(function(t){return '<li><a href="'+esc(env.topicHref(t.id))+'">'+esc(env.topicName(t.id))+'</a><div class="bt-bar" aria-hidden="true">'+CATS.map(function(c){return seg(c[0],t.c[c[0]],topics[0].mk)}).join("")+"</div><span>"+marksWord(t.mk)+" · "+num(t.mk-t.c["new"])+" seen before</span></li>"}).join("")+"</ul>"
    +'<p class="bt-note">Each question was compared by hand with the '+plural(M.earlier.length,"past question")+" from "+plural(M.papers,"earlier paper")+" on this site. This describes one paper; it does not promise what the next one will ask.</p></section>";
  var u=M.used,n=u.pyq+u.other;
  var basis=!n?"<strong>Baseline only:</strong> you have not answered any earlier past question or check yet, so this is what guessing alone would be expected to score. Solve a few and come back."
    :"Based on "+u.pyq+" of "+M.earlier.length+" earlier past questions you have answered ("+u.right+" right on the latest try)"+(u.other?" and "+plural(u.other,"lesson check or practice answer"):"")+"."+(u.pyq<15?" <strong>Rough:</strong> there are few past-question answers so far.":"");
  var fc='<section class="bt-card bt-score" aria-labelledby="bt-h-score"><h2 id="bt-h-score">Your projected score</h2><p class="bt-big"><b>≈ '+num(M.score)+'</b><span>out of <strong>'+num(M.total)+"</strong> on an unseen paper with the same spread of topics and question kinds. Guessing alone: about "+num(M.base)+".</span></p><p>"+basis+"</p>"
    +(M.seenLatest?'<p class="bt-warn">You have already answered '+plural(M.seenLatest,"question")+" of the latest paper, so it is no longer fully unseen for you. Those answers are left out of this estimate.</p>":"")
    +'<details><summary>How this is estimated</summary><p>For each question: your record on the matching earlier questions, backed by your record in that topic. A right answer marked unsure counts 0.8, a guess 0.5, and small samples are pulled down. Twisted, combined and new questions carry over less of what you know (0.85, 0.75 and 0.6). A chance of guessing is added. It is an estimate from your answers in this browser, not a promise.</p></details></section>';
  function chips(list){return list.map(function(q){var a=M.answered(q),st=a?(a.ok?"solved":"missed"):"";return '<a class="bt-chip'+(st?" bt-"+st:"")+'" href="'+esc(q.href)+'">'+esc(q.date)+" · Q"+esc(q.qno)+(st?" <small>"+st+"</small>":"")+"</a>"}).join("")}
  function unsolvedFirst(a,b){var x=M.answered(a),y=M.answered(b);return (x&&x.ok?1:0)-(y&&y.ok?1:0)||b.t-a.t}
  function nextList(){
    if(!M.top.length)return "<p>Your answers already cover this spread well. Keep it fresh with a timed paper.</p>";
    return '<ol class="bt-next">'+M.top.map(function(o){
      var pool;
      if(open){var seen={};pool=[];o.items.forEach(function(x){x.it.priorIds.forEach(function(p){if(!seen[p.id]&&M.byId[p.id]){seen[p.id]=1;pool.push(M.byId[p.id])}})})}
      else pool=M.earlier.filter(function(q){return q.topicId===o.topicId&&q.sub===o.sub});
      pool=pool.slice().sort(unsolvedFirst).slice(0,3);
      /* a match from another topic has its lesson there, so the lesson link only ever takes this topic's sections */
      var sec=(pool.filter(function(q){return q.topicId===o.topicId})[0]||o.items[0].q).sec;
      return '<li><div class="bt-nh"><span><b>'+env.inline(o.name)+"</b><small>"+esc(env.topicName(o.topicId))+'</small></span><strong class="bt-gain">up to +'+num(o.gain)+'</strong></div><p class="bt-links"><a class="bt-chip bt-lesson" href="'+esc(env.lessonHref(o.topicId,sec))+'">Lesson</a>'+chips(pool)+"</p>"
        +(pool.length?"":'<p class="bt-note">'+(open?"No earlier paper asked these patterns":"No earlier past question here")+": the lesson is the way in.</p>")+"</li>"}).join("")+"</ol>"
      +'<p class="bt-note">'+(M.topGain>=10?"Together these are worth up to "+num(M.topGain)+" more marks on this spread.":"These add up to "+num(M.topGain)+" more marks: the rest of the gap is spread thinly.")+(open?" Links go to the earlier questions that match the latest paper.":" Links go to earlier papers only.")+"</p>";
  }
  function table(){
    return '<div class="bt-tablewrap"><table class="bt-table"><caption>Every question of the '+esc(data.latest)+' paper</caption><thead><tr><th scope="col">Latest question</th><th scope="col">Kind</th><th scope="col">Why</th><th scope="col">Earlier match</th></tr></thead><tbody>'
      +M.latest.map(function(x){var pri=x.it.priorIds.map(function(p){return M.byId[p.id]});return '<tr data-id="'+esc(x.q.id)+'" data-cat="'+x.it.cat+'"><td data-l="Latest question"><a class="bt-latest" href="'+esc(x.q.href)+'">Q'+esc(x.q.qno)+"</a><small>"+esc(env.topicName(x.it.topicId))+" · "+marksWord(x.it.marks)+'</small></td><td data-l="Kind">'+catPill(x.it.cat)+'</td><td data-l="Why">'+esc(x.it.why)+'</td><td data-l="Earlier match">'+(pri.length?'<span class="bt-links">'+chips(pri)+"</span>":'<span class="bt-none">None</span>')+"</td></tr>"}).join("")+"</tbody></table></div>";
  }
  var page=document.createElement("div");page.className="page bt";
  page.innerHTML=NHEngine.topicmap.examHead("PYQ Proof",[{label:A.examLabel(A.exam())}],"#proof")+A.superTabs("proof")+'<p class="bt-lead">How much of the latest paper had been asked before, what you would likely score today, and what to study next.</p>'+proof+fc
    +'<section class="bt-card" aria-labelledby="bt-h-next"><h2 id="bt-h-next">Next +10 marks</h2><div data-bt="next"></div></section>'
    +'<section class="bt-card" aria-labelledby="bt-h-rev"><h2 id="bt-h-rev">Question by question</h2><p data-bt="state"></p><button type="button" class="btn" data-bt="toggle" aria-controls="bt-detail"></button><div id="bt-detail" data-bt="detail"></div></section>';
  root.appendChild(page);
  function q(k){return page.querySelector('[data-bt="'+k+'"]')}
  function draw(){
    q("next").innerHTML=nextList();
    q("detail").innerHTML=open?table():"";
    q("state").innerHTML=open?"Revealed. Open any question or its earlier match.":"<strong>Locked.</strong> The latest paper stays unseen so you can sit it against the clock. Revealing shows which patterns it asked.";
    var b=q("toggle");b.textContent=open?"Hide Latest Paper Breakdown":"Reveal Latest Paper Breakdown";b.setAttribute("aria-expanded",String(open));b.classList.toggle("ghost",open);
    env.math(page);
  }
  q("toggle").onclick=function(){open=!open;if(env.onReveal)env.onReveal(open);draw()};
  draw();
}

/* ---------- this site's data ---------- */
var env={
  /* Panic Mode keeps the latest paper locked until it is revealed here or there */
  onReveal:function(on){if(A.marks)A.marks.latestOpen=on},
  esc:A.esc,inline:function(s){return A.inline(s)},math:function(n){A.math(n)},answers:function(){return A.load().ans},
  questions:function(){var P=A.packs[A.manifest.defaultExam]||{},out=[];Object.keys(P).forEach(function(tid){var m=A.topicMeta(tid);P[tid].pyqs.forEach(function(q){var s=(m.subs||[]).filter(function(x){return x.id===q.sub})[0];
    out.push({id:q.id,key:q.uid,date:q.date,t:when(q.date),qno:q.qno,marks:+q.marks,type:q.type,topicId:tid,sub:q.sub,subName:s?s.name:q.sub,sec:q.sec,href:"#pyq/"+q.uid})})});return out},
  topicName:function(id){return A.topicMeta(id).short},
  topicHref:function(id){return "#topic/"+id},
  lessonHref:function(id,sec){return "#topic/"+id+"/lesson/"+sec}
};
A.pages.proof=function(root){view(root,A.backtest,env)};
})();
