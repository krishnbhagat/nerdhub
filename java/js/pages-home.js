/* Pages: progress model, home and week page. Everything here works from the manifest, counts.js and toc,
 * so the home page never fetches a topic file. The home topic graph is drawn here too. */
(function(){
"use strict";
var A=window.APP,esc=A.esc,el=A.el,$=A.$;
function copy(k,d){var c=(A.flavour||{}).copy||{};return c[k]!=null?c[k]:d}

/* ---------- index of every loaded question (practice, mistakes, mock) ---------- */
A.buildIndex=function(){
  var ix={};
  Object.keys(A.packs).forEach(function(ex){Object.keys(A.packs[ex]).forEach(function(tid){A.packs[ex][tid].pyqs.forEach(function(q){
    ix[q.uid]=q;var t=A.transferQ(q);if(t)ix[t.uid]=t})})});
  Object.keys(A.topics).forEach(function(id){var t=A.topics[id];
    function add(q,kind){q.topicId=id;q.kind=kind;q.uid=q.uid||("x:"+id+":"+q.id);ix[q.uid]=q}
    (t.prereqCheck||[]).forEach(function(q){add(q,"prereq")});
    (t.practice||[]).forEach(function(q){add(q,"practice")});(t.test||[]).forEach(function(q){add(q,"test")});
    (t.sections||[]).forEach(function(s){(s.quiz||[]).forEach(function(q){q.sec=q.sec||s.id;add(q,"quiz")});if(s.diagnostic){s.diagnostic.sec=s.id;add(s.diagnostic,"diagnostic")}});
  });
  A.refreshers.forEach(function(r){(r.quiz||[]).forEach(function(q){q.uid=q.uid||("x:"+r.id+":"+q.id);q.kind="refresher";ix[q.uid]=q})});
  A.qIndex=ix;
};
/* PYQ answers saved for one topic under the given exam */
function pyqAnswers(id,ex){
  var S=A.load(),exams=A.examsFor(ex);
  return Object.keys(S.ans).map(function(k){return S.ans[k]}).filter(function(a){return a.pyq&&a.topic===id&&(!a.exam||exams.indexOf(a.exam)>=0)});
}
A.topicCounts=function(m,ex){
  ex=ex||A.exam();var C=A.countsFor(ex).topics[m.id];
  if(C)return C;
  var exams=ex==="all"?Object.keys(m.expected||{}):[ex],o={pyqs:0,marks:0,share:0,subs:{},papers:{},types:{},expected:true};
  exams.forEach(function(x){var e=(m.expected||{})[x];if(e){o.pyqs+=e.pyqs;o.marks+=e.marks;o.share=e.share||o.share}});
  return o;
};
A.topicStats=function(m,ex){
  ex=ex||A.exam();var S=A.load(),C=A.topicCounts(m,ex);
  if(!A.isReady(m))return {ready:false,pyqs:C.pyqs,marks:C.marks,solved:0,read:0,secs:0,checks:0,checksOk:0,test:0,pct:0};
  var secs=A.sectionsOf(m.id),read=secs.filter(function(s){return S.read[m.id+":"+s.id]}).length;
  var checks=secs.reduce(function(a,s){return a+(s.checks!=null?s.checks:(s.quiz||[]).length)},0);
  var cok=Object.keys(S.ans).filter(function(k){var a=S.ans[k];return a.topic===m.id&&a.kind==="quiz"&&a.ok}).length;
  var solved=Math.min(C.pyqs,pyqAnswers(m.id,ex).filter(function(a){return a.ok}).length);
  var tst=(S.steps[m.id]||{}).test||0;
  var pct=Math.round(100*(0.3*read/Math.max(1,secs.length)+0.15*Math.min(1,cok/Math.max(1,checks))+0.4*solved/Math.max(1,C.pyqs)+0.15*tst));
  return {ready:true,pyqs:C.pyqs,marks:C.marks,solved:solved,read:read,secs:secs.length,checks:checks,checksOk:cok,test:tst,pct:pct};
};
A.stateOf=function(m,st){if(!A.isReady(m))return "planned";st=st||A.topicStats(m);return st.pct>=80?"visited":(st.read||st.solved)?"frontier":"unvisited"};
A.nextStep=function(){
  var S=A.load(),ex=A.exam(),T=A.examTopics(ex).filter(A.isReady);
  for(var i=0;i<T.length;i++){var m=T[i],secs=A.sectionsOf(m.id);
    for(var k=0;k<secs.length;k++)if(!S.read[m.id+":"+secs[k].id])return {kind:"lesson",m:m,sec:secs[k],no:k+1,n:secs.length,mins:A.sectionMins(secs[k]),href:"#topic/"+m.id+"/lesson/"+secs[k].id,label:m.short+", lesson "+(k+1)};
    var st=A.topicStats(m,ex),left=st.pyqs-st.solved;
    if(st.pyqs&&left>st.pyqs*0.2)return {kind:"pyqs",m:m,left:left,href:"#topic/"+m.id+"/pyqs",label:m.short+" PYQs"};
    if(!(S.steps[m.id]||{}).test)return {kind:"test",m:m,href:"#topic/"+m.id+"/test",label:m.short+" topic test"};
  }
  if(!T.length)return {kind:"none",href:"#home",label:"No topic is built yet"};
  return {kind:"done",href:"#mock",label:"Mock exam"};
};
function countdown(ex,tot){
  if(ex==="all")return '<div class="cd"><span><b>Full course</b><small>Pick an exam to see its countdown</small></span></div>';
  var d=A.examDate(ex),days=A.days(d),left=tot.p-tot.s;
  if(days==null)return '<div class="cd"><label for="h-exam"><b>'+esc(A.examLabel(ex))+' date</b><small>Not given yet. Set it for a countdown and a daily target.</small></label><input type="date" id="h-exam" class="field"></div>';
  if(days<0)return '<div class="cd"><span><b>Exam date passed</b><small>Change it in <a href="#settings">Settings</a></small></span></div>';
  var per=Math.ceil(left/Math.max(1,days));
  return '<div class="cd"><b>'+days+'</b><span>'+(days===1?"day":"days")+" left"+(left?"; about <strong>"+per+"</strong> PYQ"+(per===1?"":"s")+" a day":"; every PYQ solved")+"</span></div>";
}
function tiles(list){return '<div class="tiles">'+list.map(function(x){return '<div class="tile"><b>'+x[0]+"</b><span>"+esc(x[1])+"</span></div>"}).join("")+"</div>"}
function hbars(rows,max){return '<div class="hbars">'+rows.map(function(r){return '<div class="hbar"><span class="hb-l">'+r[0]+'</span><span class="hb-t"><i style="width:'+Math.max(r[1]>0?2:0,Math.round(100*r[1]/(max||1)))+'%"></i></span><span class="hb-v">'+r[2]+"</span></div>"}).join("")+"</div>"}
function pct(a,b){return b?A.fmt(Math.round(1000*a/b)/10)+"%":"0%"}
A.blockTable=function(ex){
  var C=A.countsFor(ex),b=C.blocks||{},keys=Object.keys(b).sort(function(x,y){return parseInt(x,10)-parseInt(y,10)}),E=A.examInfo(ex);
  if(!keys.length)return "";
  var tot=keys.reduce(function(a,k){return a+b[k]},0);
  return '<section class="blocks hsec"><h2 class="h2">Marks per 4-week block</h2><p class="sub">'+esc(A.examLabel(ex))+(E.newWeeks&&E.newWeeks.length?" is cumulative: new weeks "+E.newWeeks[0]+"–"+E.newWeeks[E.newWeeks.length-1]+", but earlier weeks are tested too. ":" ")+"A topic counts in the block of its first week.</p>"
    +hbars(keys.map(function(k){return ["Weeks "+esc(k),b[k],A.fmt(b[k])+" marks ("+pct(b[k],tot)+")"]}),tot)+"</section>";
};
/* every number below comes from counts.js, so #home needs no topic file */
function ranked(ex,T){var C=A.countsFor(ex);return T.filter(function(m){return C.topics&&C.topics[m.id]}).map(function(m){return {m:m,c:C.topics[m.id]}})}
A.topicBars=function(ex,T){
  var rows=ranked(ex,T).sort(function(a,b){return b.c.marks-a.c.marks});if(!rows.length)return "";
  var tot=rows.reduce(function(a,x){return a+x.c.marks},0);
  return '<h3 class="h3">Marks by topic</h3>'+hbars(rows.map(function(x){return ['<a href="#topic/'+x.m.id+'">'+esc(x.m.name)+"</a>",x.c.marks,A.fmt(x.c.marks)+" marks ("+pct(x.c.marks,tot)+"), "+x.c.pyqs+" Qs"]}),rows[0].c.marks);
};
function shortPaper(p){var d=String(p).match(/^(\d{4}) ([A-Z][a-z]{2})[a-z]*(?: \d+)?$/);return d?d[2]+" "+d[1]:p}
A.paperTopicTable=function(ex,T){
  var C=A.countsFor(ex),live=ranked(ex,T).sort(function(a,b){return b.c.marks-a.c.marks});if(!live.length)return "";
  var P=C.papers.slice().sort(function(a,b){return A.paperTime(a)-A.paperTime(b)}),mx=0;
  live.forEach(function(x){P.forEach(function(p){mx=Math.max(mx,x.c.papers[p]||0)})});
  return '<h3 class="h3">Topics × paper heatmap (marks)</h3><div class="tw heat"><table><thead><tr><th>Topic</th>'+P.map(function(p){return "<th>"+esc(shortPaper(p))+"</th>"}).join("")+"<th>Papers</th></tr></thead><tbody>"
    +live.map(function(x){var cells=P.map(function(p){return x.c.papers[p]||0});return '<tr><td><a href="#topic/'+x.m.id+'">'+esc(x.m.short)+"</a></td>"+cells.map(function(c){return '<td style="--h:'+(c?(0.12+0.7*c/mx).toFixed(2):0)+'">'+(c?A.fmt(c):"")+"</td>"}).join("")+"<td>"+cells.filter(Boolean).length+"/"+P.length+"</td></tr>"}).join("")
    +'</tbody></table></div><p class="sub">Stronger colour, more marks from that topic in that paper.</p>';
};
A.pyqAnalysis=function(ex,T){
  var C=A.countsFor(ex);if(!C.pyqs)return "";
  var live=ranked(ex,T).sort(function(a,b){return b.c.share-a.c.share});if(!live.length)return "";
  var types={};live.forEach(function(x){Object.keys(x.c.types||{}).forEach(function(k){var t=types[k]=types[k]||{n:0,mk:0};t.n+=x.c.types[k].pyqs;t.mk+=x.c.types[k].marks})});
  var NAMES={MCQ:"Single answer (MCQ)",MSQ:"Multiple answers (MSQ)",NUM:"Numeric answer",SA:"Typed answer",TF:"True or false"};
  var ty=Object.keys(types).sort(function(a,b){return types[b].mk-types[a].mk});
  var np=C.papers.length,top=live.slice(0,3),topShare=top.reduce(function(a,x){return a+x.c.share},0);
  return '<section class="hsec first"><h2 class="h2">PYQ analysis</h2><p class="note">Computed from the '+C.pyqs+" past questions on this site ("+A.fmt(C.marks)+" marks, "+np+" papers). Papers carry different totals, so topics are also ranked by their share of each paper. This shows what was asked before, not what will be asked.</p>"
    +tiles([[C.pyqs,"questions"],[A.fmt(C.marks),"marks"],[np,"papers"],[live.length,"topics"]])
    +A.topicBars(ex,T)
    +'<h3 class="h3">Share of a paper, by topic</h3>'+hbars(live.map(function(x){return ['<a href="#topic/'+x.m.id+'">'+esc(x.m.name)+"</a>",x.c.share,A.fmt(Math.round(x.c.share*1000)/10)+"%"]}),live[0].c.share)
    +'<p class="reading"><b>Reading it:</b> the top three topics ('+top.map(function(x){return esc(x.m.short)}).join(", ")+") hold "+A.fmt(Math.round(topShare*1000)/10)+"% of a typical paper.</p>"
    +'<h3 class="h3">Question types</h3>'+hbars(ty.map(function(k){return [esc(NAMES[k]||k),types[k].mk,A.fmt(types[k].mk)+" marks, "+types[k].n+" Qs"]}),types[ty[0]].mk)
    +A.paperTopicTable(ex,T)+A.topIdeas(ex,T,10)+"</section>";
};
A.topIdeas=function(ex,T,n){
  var all=[],exams=A.examsFor(ex);
  T.filter(A.isReady).forEach(function(m){var toc=A.toc[m.id];if(!toc)return;Object.keys(toc.concepts).forEach(function(k){var c=toc.concepts[k],mk=exams.reduce(function(a,x){return a+(c.marks[x]||0)},0);if(!mk)return;
    var sec=toc.sections.find(function(s){return s.concepts.indexOf(k)>=0});all.push({m:m,name:c.name,mk:mk,href:"#topic/"+m.id+(sec?"/lesson/"+sec.id:"")})})});
  all.sort(function(a,b){return b.mk-a.mk});
  return all.length?'<h3 class="h3">Highest-mark ideas</h3><ol class="prose ideas">'+all.slice(0,n||10).map(function(x){return '<li><a href="'+x.href+'">'+esc(x.m.short)+" / "+A.inline(x.name)+"</a> ("+A.fmt(x.mk)+" marks)</li>"}).join("")+"</ol>":"";
};
A.toolkit=function(){
  var items=[["practice","practice","Practice next","One question at a time, where your marks are at risk."],["mock","mock","Mock exam","A timed paper of past questions that marks itself."],["cards","cards","Flashcards","Recall ideas and traps, spaced over days."],["mistakes","mistakes","Mistakes","Redo what you missed or guessed."],["cheatsheet","sheet","Cheatsheet & Traps","Every method, trap and term in one place."],["plan","plan","Study Plan & 90% Route","What to study with the time you have."],["analysis","coverage","PYQ Analysis & Coverage","Where the marks were and what you covered."],["proof","proof","PYQ Proof","Would earlier papers have prepared you for the latest?"]];
  return '<section class="hsec" id="home-toolkit"><h2 class="h2">Study toolkit</h2><div class="toolkit compact">'+items.map(function(x){return '<a class="tk" href="#'+x[0]+'">'+A.ico(x[1])+"<b>"+esc(x[2])+"</b><span>"+esc(x[3])+"</span></a>"}).join("")+'</div><p class="note">Progress is stored in this browser only; <a href="#settings">back it up to a file</a> to move it.</p></section>';
};
A.weekMap=function(ex,T){
  var E=A.examInfo(ex),M=A.manifest,C=A.countsFor(ex),weeks=M.weeks.filter(function(w){return E.weeks.indexOf(w.num)>=0}),later=M.weeks.filter(function(w){return E.weeks.indexOf(w.num)<0});
  var rows=weeks.map(function(w){
    var study=[],mk=0,n=0;
    T.forEach(function(m){(m.subs||[]).forEach(function(s){if(s.week!==w.num)return;var c=((C.topics[m.id]||{}).subs||{})[s.id];if(c){mk+=c.marks;n+=c.pyqs}study.push('<a href="#topic/'+m.id+(A.isReady(m)?"/sub/"+s.id:"")+'">'+esc(m.short)+": "+A.inline(s.name)+"</a>")})});
    return ['<a href="#week/'+w.num+'"><b>Week '+w.num+"</b></a><br><small>"+esc(w.title)+(E.newWeeks&&E.newWeeks.indexOf(w.num)>=0?' <span class="pill">new for '+esc(E.label)+"</span>":"")+"</small>",
      study.join("<br>")||'<span class="mute">nothing here yet</span>',n?"<b>"+A.fmt(mk)+"</b> <small>("+pct(mk,C.marks)+")</small>":'<span class="mute">–</span>',n?String(n):'<span class="mute">–</span>'];
  });
  var after=later.length?'<p class="sub">Weeks '+later[0].num+"–"+later[later.length-1].num+" come after "+esc(E.label)+".</p>":"";
  return '<section class="hsec"><h2 class="h2">Week and topic map</h2><p class="note">Built from the course syllabus. Marks are the past-question marks whose sub-topic falls in that week, counted from the questions on this site.</p><div class="wmap">'+A.rawTable(["Week","Study on this site","PYQ marks","Questions"],rows)+"</div>"+after+"</section>";
};
A.progressBlock=function(ex,T){
  var S=A.load(),R=T.filter(A.isReady);if(!R.length)return "";
  var secs=0,read=0,pq=0,solved=0;
  R.forEach(function(m){var st=A.topicStats(m,ex);secs+=st.secs;read+=st.read;pq+=st.pyqs;solved+=st.solved});
  var review=Object.keys(S.ans).filter(function(k){var a=S.ans[k];return !a.ok||a.conf==="Unsure"||a.conf==="Guess"}).length;
  var bars=hbars(R.map(function(m){var st=A.topicStats(m,ex);return ['<a href="#topic/'+m.id+'">'+esc(m.name)+"</a>",st.pct,st.solved+"/"+st.pyqs+" PYQs, "+st.read+"/"+st.secs+" lessons"]}),100);
  var C={};Object.keys(S.ans).forEach(function(k){var a=S.ans[k];if(!a.concept||!a.topic||!A.toc[a.topic])return;var key=a.topic+"|"+a.concept,o=C[key]=C[key]||{t:a.topic,c:a.concept,n:0,bad:0};o.n++;if(!a.ok)o.bad++});
  var weak=Object.keys(C).map(function(k){return C[k]}).filter(function(o){return o.bad}).sort(function(a,b){return b.bad-a.bad||b.bad/b.n-a.bad/a.n}).slice(0,5);
  var ideas=weak.length?'<h3 class="h3">Ideas to work on</h3><ol class="prose ideas">'+weak.map(function(o){var sec=A.toc[o.t].sections.find(function(s){return s.concepts.indexOf(o.c)>=0});
      return '<li><a href="#topic/'+o.t+(sec?"/lesson/"+sec.id:"")+'">'+A.inline(A.conceptName(o.t,o.c))+"</a> ("+esc(A.topicMeta(o.t).short)+": missed "+o.bad+" of "+o.n+")</li>"}).join("")+"</ol>"
    :'<p class="sub">Ideas to work on appear here once you have answered some questions: the concepts you miss most, each linked to its lesson.</p>';
  return '<section class="hsec"><h2 class="h2">Your progress</h2>'+tiles([[read+"/"+secs,"lessons read"],[solved+"/"+pq,"PYQs solved"],[review,"in mistake review"]])+bars+ideas+"</section>";
};
/* ---------- how the topics connect: an arrow runs from a topic to each topic that uses it ---------- */
/* where each topic sits on the map, wide and on a phone, placed by hand so that no arrow crosses a name */
var MAP={wide:{w:900,h:480,at:{"oop-dispatch":[110,215],"java-core":[560,215],"packages-access":[330,215],"exceptions":[330,380],"generics":[330,50],"cloning":[560,380],"collections":[560,50],"streams-lambdas":[800,50]}},
  tall:{w:340,h:560,at:{"oop-dispatch":[170,48],"exceptions":[62,188],"packages-access":[170,188],"generics":[278,188],"cloning":[62,328],"java-core":[170,328],"collections":[278,328],"streams-lambdas":[278,468]}},
  edges:[["oop-dispatch","generics","types as inputs"],["oop-dispatch","exceptions","classes of errors"],["oop-dispatch","packages-access","who may call"],["exceptions","cloning","a checked one"],["java-core","cloning","references"],["java-core","collections","boxed values"],["generics","collections","typed lists"],["collections","streams-lambdas","one pipeline"]]};
A.topicGraph=function(T,nextId){
  var nodes=T.map(function(m,i){var st=A.topicStats(m);return {id:m.id,num:i+1,name:m.short,marks:st.marks,pct:st.pct,ready:A.isReady(m),href:"#topic/"+m.id,color:A.topicColor(m.id),title:m.name+": "+(A.isReady(m)?st.pct+"% ready":m.status)}});
  return NHEngine.topicmap.draw({nodes:nodes,edges:MAP.edges,wide:MAP.wide,tall:MAP.tall,next:nextId,flag:nodes.some(function(n){return n.pct>0})?"Next":"Start here"});
};
A.countdown=function(ex){
  var T=A.examTopics(ex),tot={p:0,s:0};T.forEach(function(m){var st=A.topicStats(m,ex);tot.p+=st.pyqs;tot.s+=st.solved});
  return countdown(ex,tot);
};
A.studyGuides=function(){return copy("studyGuides","")};
A.topicCard=function(m,i,ex){
  var S=A.load(),st=A.topicStats(m,ex),ready=A.isReady(m);
  return NHEngine.topicmap.card({id:m.id,num:i+1,name:m.name,whyHtml:A.inline(m.why||""),href:"#topic/"+m.id,color:A.topicColor(m.id),pct:st.pct,ready:ready,pic:((A.flavour||{}).pic||function(){return ""})(m.id),
    read:ready?A.sectionsOf(m.id).map(function(s){return !!S.read[m.id+":"+s.id]}):[],solved:st.solved,pyqs:st.pyqs,marks:st.marks,more:m.weeks&&m.weeks.length?(m.weeks.length===1?"week ":"weeks ")+m.weeks.join(", "):""});
};
/* #home, in this order and nothing after it: header and quick strip, topic graph, topic cards, toolkit, marks preview */
A.pages.home=function(root){
  var M=A.manifest,S=A.load(),ex=A.exam(),E=A.examInfo(ex),T=A.examTopics(ex),C=A.countsFor(ex),nx=A.nextStep();
  var soon=E.status&&E.status!=="ready"&&E.status!=="in-progress";
  var line=soon?"Coming soon: "+E.label+" past papers are not added yet. The lessons are shared across exams."
    :C.pyqs?C.pyqs+" past questions from "+(C.papers||[]).length+" papers ("+A.fmt(C.marks)+" marks), taught from zero.":"Every topic of the course, taught from zero.";
  var bars=A.topicBars(ex,T),heat=A.paperTopicTable(ex,T),nid=nx.m&&nx.m.id;
  var p=el("div","page home");
  p.innerHTML='<header class="home-top"><h1>'+esc(M.short+" "+(ex==="all"?"full course":E.label+" study guide"))+'</h1><p class="sub">'+esc(line)+' <a class="home-videos ni-play" href="#videos">Watch videos</a></p>'
    +'<div class="home-ex">'+A.examSelect("home-exam")+"</div>"
    +'<nav class="qstrip" aria-label="Last-day tools"><a class="qs-panic" href="#panic">'+A.ico("panic")+'<span><b>24h Panic Mode</b><small>Exam tomorrow? Start here.</small></span></a>'
    +'<a class="qs-pins" href="#pinned"><span class="qs-star ni-star" aria-hidden="true"></span><span><b>Pinned <em class="mk-count"></em></b><small>Your starred questions.</small></span></a></nav></header>'
    +'<section class="mapcard" id="home-map" aria-labelledby="home-map-h"><h2 class="h2" id="home-map-h">How the topics connect</h2><p class="sub">An arrow points to the topic that builds on it. The ring fills as you learn. Click a circle to open it.</p><div class="mapwrap">'+A.topicGraph(T,nid)+'</div></section>'
    +'<section class="hsec" id="home-topics"><h2 class="h2">Topics</h2><ol class="nh-tcs">'+T.map(function(m,i){return A.topicCard(m,i,ex)}).join("")+"</ol></section>"
    +A.toolkit()
    +(bars?'<section class="hsec" id="home-weight">'+bars+heat+'<p class="more-link"><a class="btn ghost" href="#analysis">View full PYQ analysis →</a></p></section>':"");
  root.appendChild(p);
};
A.pages.week=function(root,parts){
  var n=+parts[0],w=A.manifest.weeks.find(function(x){return x.num===n});
  if(!w){A.pages.home(root);return}
  var p=el("div","page");p.innerHTML='<nav class="crumb"><a href="#home">Course</a><span>Week '+n+'</span></nav><h1>Week '+n+": "+esc(w.title)+'</h1><p class="sub">'+esc(w.goal||"")+"</p>"
    +(w.flag?'<p class="flagbox"><b>[FLAG]</b> '+esc(w.flag)+"</p>":"")
    +(w.outcomes&&w.outcomes.length?'<div class="rem"><h4>By the end of the week you can</h4><ul>'+w.outcomes.map(function(o){return "<li>"+A.inline(o)+"</li>"}).join("")+"</ul></div>":"")
    +(w.topicIds.length?'<h2 class="h2">Topics this week</h2>':'<p class="box">Coming soon.</p>')+'<ol class="nh-tcs">'+w.topicIds.map(function(id){var m=A.topicMeta(id);return m?A.topicCard(m,A.examTopics(A.exam()).indexOf(m)<0?A.manifest.topics.indexOf(m):A.examTopics(A.exam()).indexOf(m),A.exam()):""}).join("")+"</ol>"
    +'<nav class="lnav">'+(n>1?'<a class="btn ghost" href="#week/'+(n-1)+'">Week '+(n-1)+"</a>":"<span></span>")+(n<A.manifest.weeks.length?'<a class="btn" href="#week/'+(n+1)+'">Week '+(n+1)+"</a>":"")+"</nav>";
  root.appendChild(p);
};
})();
