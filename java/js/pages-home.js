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
var BW=176,BH=66;
/* hand-placed so that every long arrow runs through a gap; a topic not listed here gets its own bottom row */
var WIDE={W:900,H:446,at:{"oop-dispatch":[8,98],"java-core":[8,372],"packages-access":[248,8],"exceptions":[248,188],"generics":[248,282],"cloning":[484,98],"collections":[484,366],"streams-lambdas":[716,282]},
  via:{"java-core>cloning":"M184 392C214 392 218 267 248 267L424 267C470 267 470 196 520 164","generics>streams-lambdas":"M424 315L716 315","oop-dispatch>cloning":"M184 131L484 131","java-core>collections":"M184 412C260 412 380 412 484 405"}};
var NARROW={W:344,H:520,bw:150,at:{"oop-dispatch":[18,8],"java-core":[180,8],"exceptions":[18,132],"generics":[180,132],"cloning":[18,268],"collections":[180,268],"packages-access":[18,420],"streams-lambdas":[180,420]},
  via:{"oop-dispatch>cloning":"M18 52C2 90 2 230 22 268","oop-dispatch>packages-access":"M18 40C-6 110 -4 380 22 420","java-core>collections":"M324 52C342 100 342 220 312 268","java-core>cloning":"M196 74C174 130 178 222 130 268","generics>streams-lambdas":"M324 174C346 230 346 380 312 420"}};
function wrap2(s,n){var w=String(s).split(" "),a="",b="";w.forEach(function(x){if(!b&&(a+" "+x).trim().length<=n)a=(a+" "+x).trim();else b=(b+" "+x).trim()});return b?[a,b]:[a]}
A.topicGraph=function(T,narrow,nextId){
  var L=narrow?NARROW:WIDE,bw=L.bw||BW,pos={},extra=0,ids={},id="tg"+(narrow?"n":"w");
  T.forEach(function(m){ids[m.id]=1;pos[m.id]=L.at[m.id]||[18+(extra%(narrow?2:4))*(narrow?162:230),L.H+20+Math.floor(extra/(narrow?2:4))*90];if(!L.at[m.id])extra++});
  var H=L.H+(extra?20+Math.ceil(extra/(narrow?2:4))*90:0),edges="",nodes="";
  T.forEach(function(m){(m.uses||[]).forEach(function(u){
    if(!ids[u])return;var a=pos[u],b=pos[m.id],d=L.via[u+">"+m.id];
    if(!d){
      if(Math.abs(a[0]-b[0])<10){var x=a[0]+bw/2;d="M"+x+" "+(a[1]+BH)+"L"+x+" "+b[1]}
      else if(narrow){var sx=a[0]+bw/2,tx=b[0]+bw/2,sy=a[1]+BH,ty=b[1];d="M"+sx+" "+sy+"C"+sx+" "+(sy+34)+" "+tx+" "+(ty-34)+" "+tx+" "+ty}
      else{var x1=a[0]+bw,y1=a[1]+BH/2,x2=b[0],y2=b[1]+BH/2,k=(x2-x1)/2;d="M"+x1+" "+y1+"C"+(x1+k)+" "+y1+" "+(x2-k)+" "+y2+" "+x2+" "+y2}
    }
    edges+='<path class="tg-edge" data-from="'+esc(u)+'" data-to="'+esc(m.id)+'" d="'+d+'" marker-end="url(#'+id+')"/>';
  })});
  T.forEach(function(m){var p=pos[m.id],st=A.topicStats(m),state=A.stateOf(m,st);
    if(state==="unvisited"&&m.id===nextId)state="frontier";
    var name=wrap2(m.short,narrow?15:18),word=state==="visited"?"✓ done":state==="planned"?"coming soon":st.pct+"% done";
    var uses=(m.uses||[]).map(function(u){var x=A.topicMeta(u);return x?x.short:null}).filter(Boolean);
    nodes+='<a href="#topic/'+m.id+'" class="tg-node '+state+'" data-topic="'+esc(m.id)+'" aria-label="'+esc(m.short+": "+A.fmt(st.marks)+" marks, "+word+(uses.length?". Study after "+uses.join(" and "):". A starting topic"))+'"><title>'+esc(m.name)+'</title>'
      +'<rect class="tg-box" x="'+p[0]+'" y="'+p[1]+'" width="'+bw+'" height="'+BH+'" rx="8"/><rect class="tg-fill" x="'+(p[0]+8)+'" y="'+(p[1]+BH-8)+'" width="'+((bw-16)*st.pct/100).toFixed(1)+'" height="3"/>'
      +name.map(function(t,i){return '<text class="tg-t" x="'+(p[0]+10)+'" y="'+(p[1]+(name.length>1?19+i*16:25))+'">'+esc(t)+"</text>"}).join("")
      +'<text class="tg-s" x="'+(p[0]+10)+'" y="'+(p[1]+BH-15)+'">'+A.fmt(st.marks)+" marks · "+word+"</text></a>"});
  return '<svg class="tgraph '+(narrow?"narrow":"wide")+'" viewBox="0 0 '+L.W+" "+H+'" role="group" aria-label="Topic dependency graph. Arrows run from a topic to the topics that use it."><defs><marker id="'+id+'" viewBox="0 0 10 10" refX="9" refY="5" markerWidth="7" markerHeight="7" markerUnits="userSpaceOnUse" orient="auto"><path class="tg-head" d="M0 0L10 5L0 10z"/></marker></defs>'+edges+nodes+"</svg>";
};
A.countdown=function(ex){
  var T=A.examTopics(ex),tot={p:0,s:0};T.forEach(function(m){var st=A.topicStats(m,ex);tot.p+=st.pyqs;tot.s+=st.solved});
  return countdown(ex,tot);
};
A.studyGuides=function(){return copy("studyGuides","")};
function topicCard(m,i,ex,S){
  var st=A.topicStats(m,ex),state=A.stateOf(m,st),ready=A.isReady(m);
  var segs=ready?A.sectionsOf(m.id).map(function(s){return '<i class="'+(S.read[m.id+":"+s.id]?"on":"")+'"></i>'}).join(""):"";
  return '<li class="tcard '+state+'" style="--tc:'+A.topicColor(m.id)+";--lit:"+(st.pct||0)+'%"><a class="tcard-main" href="#topic/'+m.id+'"><span class="tcard-top"><span class="tmark">'+esc(m.mark||"")+'</span><span class="tcard-pct">'+(state==="visited"?"✓ ":"")+(ready?st.pct+"%":"coming soon")+"</span></span><b>"+(i+1)+". "+esc(m.name)+'</b><span class="tcard-why">'+A.inline(m.why)+"</span>"
    +(ready?'<span class="tsegs" role="img" aria-label="'+st.read+" of "+st.secs+' lessons read">'+segs+"</span>":"")
    +'<span class="tcard-nums"><span><b>'+st.solved+"/"+st.pyqs+"</b> PYQs</span><span><b>"+A.fmt(st.marks)+"</b> marks</span><span>weeks "+esc(m.weeks.join(", "))+"</span></span></a>"
    +'<span class="tcard-acts"><a class="btn sm ghost" href="#topic/'+m.id+'">Open topic</a>'+(ready?'<a class="btn sm ghost" href="#topic/'+m.id+'/pyqs">Practice PYQs</a>':"")+"</span></li>";
}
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
    +'<section class="mapcard" id="home-map" aria-labelledby="home-map-h"><h2 class="h2" id="home-map-h">How the Topics Connect</h2><p class="sub">An arrow points from a topic to one that needs it. Click a box to open that topic.</p><div class="mapwrap">'+A.topicGraph(T,false,nid)+A.topicGraph(T,true,nid)+'</div><ul class="legend"><li><i class="lg visited"></i>Done</li><li><i class="lg frontier"></i>Up next or in progress</li><li><i class="lg unvisited"></i>Not started</li></ul></section>'
    +'<section class="hsec" id="home-topics"><h2 class="h2">Topics</h2><ol class="tcards">'+T.map(function(m,i){return topicCard(m,i,ex,S)}).join("")+"</ol></section>"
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
    +(w.topicIds.length?'<h2 class="h2">Topics this week</h2>':'<p class="box">Coming soon.</p>')+'<ol class="tlist">'+w.topicIds.map(function(id){var m=A.topicMeta(id);if(!m)return "";return '<li class="trow '+A.stateOf(m)+'"><a href="#topic/'+id+'"><span class="tnode">'+esc(m.mark||"")+'</span><span class="tmain"><b>'+esc(m.name)+(A.isReady(m)?"":' <span class="pill">coming soon</span>')+'</b><span class="twhy">'+esc(m.why)+"</span></span></a></li>"}).join("")+"</ol>"
    +'<nav class="lnav">'+(n>1?'<a class="btn ghost" href="#week/'+(n-1)+'">Week '+(n-1)+"</a>":"<span></span>")+(n<A.manifest.weeks.length?'<a class="btn" href="#week/'+(n+1)+'">Week '+(n+1)+"</a>":"")+"</nav>";
  root.appendChild(p);
};
})();
