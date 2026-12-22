/* PDSA pages: home + topic */
(function(){
var P=window.PDSA,esc=P.esc,el=P.el,md=P.md,$=P.$,$$=P.$$;
P.topicList=function(){return P.manifest.topics};
P.T=function(id){return P.topics[id]};
P.readMins=function(o){return Math.max(1,Math.round(JSON.stringify(o||"").length/1150))};
P.pyqsOf=function(t){return (t&&t.pyqs)||[]};
P.topicStats=function(m){
  var t=P.topics[m.id],S=P.load();
  if(!t)return {ready:false,pyqs:m.subs.reduce(function(a,s){return a+s[1]},0),marks:m.marks,solved:0,read:0,secs:0,pct:0};
  var q=t.pyqs,solved=q.filter(function(x){return S.ans[x.id]&&S.ans[x.id].ok}).length;
  var secs=t.sections,read=secs.filter(function(s){return S.read[t.id+":"+s.id]}).length;
  var tst=(S.steps[t.id]||{}).test?1:0;
  var pct=Math.round(100*(0.35*read/Math.max(1,secs.length)+0.45*solved/Math.max(1,q.length)+0.2*tst));
  return {ready:true,pyqs:q.length,marks:q.reduce(function(a,x){return a+x.marks},0),solved:solved,read:read,secs:secs.length,pct:pct};
};
function pathBar(m){
  var S=P.load(),t=P.topics[m.id],stp=(S.steps[m.id]||{}),st=P.topicStats(m);
  var done=[st.secs&&st.read===st.secs,st.pyqs&&st.solved>=st.pyqs*0.8,!!stp.test,!!stp.revise,!!stp.check];
  return '<ol class="path">'+["Learn","Practice PYQs","Topic test","Revise","Checklist"].map(function(s,i){return '<li class="'+(done[i]?"done":"")+'">'+(i+1)+". "+s+"</li>"}).join("")+"</ol>";
}
/* ---------- HOME: the course is a graph ---------- */
P.pages={};
/* the Remember & Revise sub-tabs, with the older addresses */
var RR_VIEW={remember:"remember",revise:"remember",cheat:"remember",traps:"traps",compare:"compare",test:"test"};
function stateOf(st){return !st.ready?"unvisited":st.pct>=80?"visited":(st.read||st.solved)?"frontier":"unvisited"}
P.stateOf=stateOf;
P.nextStep=nextStep;
function nextStep(){
  var S=P.load(),T=P.manifest.topics;
  for(var i=0;i<T.length;i++){var m=T[i],t=P.topics[m.id];if(!t)continue;
    var secs=t.sections;for(var k=0;k<secs.length;k++){if(!S.read[m.id+":"+secs[k].id])return {m:m,t:t,kind:"lesson",sec:secs[k],no:k+1,n:secs.length,href:"#topic-"+m.id+"/"+secs[k].id}}
    var left=t.pyqs.filter(function(q){return !(S.ans[q.id]&&S.ans[q.id].ok)});
    if(left.length>t.pyqs.length*0.2)return {m:m,t:t,kind:"pyqs",left:left.length,href:"#topic-"+m.id+"/pyqs"};
    if(!(S.steps[m.id]||{}).test)return {m:m,t:t,kind:"test",href:"#topic-"+m.id+"/test"};
  }
  return {kind:"done",href:"#mock"};
}
function courseGraph(T,vert,nextId){
  var pos=vert?{"divide-conquer":[95,70],"trees":[255,205],"heaps":[95,340],"greedy":[255,475],"graphs":[95,610]}:{"divide-conquer":[110,215],"trees":[290,115],"heaps":[470,215],"greedy":[650,115],"graphs":[830,215]},R=vert?40:46;
  var defs='<defs><marker id="cm" viewBox="0 0 10 10" refX="8.5" refY="5" markerWidth="6.5" markerHeight="6.5" orient="auto"><path d="M0 0L10 5L0 10z" class="carrow"/></marker></defs>';
  var edges="",nodes="",k=0;
  T.forEach(function(m,mi){m.uses.forEach(function(u){var a=pos[u],b=pos[m.id];if(!a||!b||!T[mi-1]||T[mi-1].id!==u)return;var d;
    if(Math.abs(b[0]-a[0])<=200){var dx=b[0]-a[0],dy=b[1]-a[1],L=Math.sqrt(dx*dx+dy*dy),ux=dx/L,uy=dy/L;d="M"+(a[0]+ux*(R+9))+" "+(a[1]+uy*(R+9))+" L"+(b[0]-ux*(R+14))+" "+(b[1]-uy*(R+14));edges+='<path class="cedge" style="--d:'+(k++)+'" d="'+d+'" marker-end="url(#cm)"/>'}
    })});
  T.forEach(function(m,i){var p=pos[m.id],st=P.topicStats(m),state=stateOf(st),C=2*Math.PI*(R+6),top=!vert&&p[1]<150,left=p[0]<150;if(state==='unvisited'&&m.id===nextId)state='frontier';
    nodes+='<a href="#topic-'+m.id+'" class="cnode '+state+'"><title>'+esc(m.name)+": "+st.pct+'% done</title><circle class="track" cx="'+p[0]+'" cy="'+p[1]+'" r="'+(R+6)+'"/>'
     +(st.pct?'<circle class="ring" cx="'+p[0]+'" cy="'+p[1]+'" r="'+(R+6)+'" stroke-dasharray="'+(C*st.pct/100).toFixed(1)+" "+C.toFixed(1)+'" transform="rotate(-90 '+p[0]+" "+p[1]+')"/>':"")
     +'<circle class="disc" cx="'+p[0]+'" cy="'+p[1]+'" r="'+R+'"/><text class="ti" x="'+p[0]+'" y="'+(p[1]+9)+'" text-anchor="middle">'+(i+1)+'</text>'
     +(vert?'<text class="lb" x="'+(left?p[0]+R+18:p[0]-R-18)+'" y="'+(p[1]-2)+'" text-anchor="'+(left?"start":"end")+'">'+esc(m.short)+'</text><text class="lm" x="'+(left?p[0]+R+18:p[0]-R-18)+'" y="'+(p[1]+18)+'" text-anchor="'+(left?"start":"end")+'">'+st.marks+' marks</text>'
      :'<text class="lb" x="'+p[0]+'" y="'+(top?p[1]-R-30:p[1]+R+34)+'" text-anchor="middle">'+esc(m.short)+'</text><text class="lm" x="'+p[0]+'" y="'+(top?p[1]-R-12:p[1]+R+52)+'" text-anchor="middle">'+st.marks+' marks</text>')+'</a>'});
  return '<svg class="course '+(vert?"vert":"horiz")+'" viewBox="'+(vert?"0 0 350 680":"0 16 940 312")+'" role="img" aria-label="Course map of the five topics. Arrows point from a topic to the topics that build on it.">'+defs+edges+nodes+"</svg>";
}
/* ---------- past-paper figures, counted live from the past questions on this site ---------- */
var r1=function(x){return Math.round(x*10)/10};
function bank(){var T=P.manifest.topics.filter(function(m){return P.topics[m.id]}),all=[];T.forEach(function(m){P.topics[m.id].pyqs.forEach(function(q){all.push({m:m,q:q})})});return {T:T,all:all}}
function sum(xs){return r1(xs.reduce(function(a,x){return a+(+x.q.marks||0)},0))}
function paperTime(p){var t=Date.parse(p);return isNaN(t)?Date.parse("1 "+p):t}
function papersOf(all){var out=[];all.forEach(function(x){if(out.indexOf(x.q.exam)<0)out.push(x.q.exam)});return out.sort(function(a,b){return paperTime(a)-paperTime(b)})}
function tbl(head,rows){return "<div class='tw'><table class='tbl'><thead><tr>"+head.map(function(h){return "<th>"+h+"</th>"}).join("")+"</tr></thead><tbody>"+rows.map(function(r){return "<tr>"+r.map(function(c){return "<td>"+c+"</td>"}).join("")+"</tr>"}).join("")+"</tbody></table></div>"}
function bars(rows){var max=Math.max.apply(null,rows.map(function(r){return r[1]}));return '<ul class="hbars">'+rows.map(function(r){return "<li><span>"+r[0]+'</span><i><u style="width:'+Math.round(100*r[1]/(max||1))+'%"></u></i><b>'+r[2]+"</b></li>"}).join("")+"</ul>"}
function byTopic(b){return b.T.map(function(m){var x=b.all.filter(function(a){return a.m===m});return {m:m,n:x.length,mk:sum(x)}}).sort(function(a,b){return b.mk-a.mk})}
function topicBars(b){var total=sum(b.all);return '<h2 class="h2">Marks by topic</h2>'+bars(byTopic(b).map(function(t){return ['<a href="#topic-'+t.m.id+'">'+esc(t.m.short)+"</a>",t.mk,t.mk+" marks ("+Math.round(100*t.mk/total)+"%), "+t.n+" Qs"]}))}
function heatmap(b){
  var papers=papersOf(b.all),rows=byTopic(b).map(function(t){var c=papers.map(function(p){return sum(b.all.filter(function(a){return a.m===t.m&&a.q.exam===p}))});return {m:t.m,c:c}});
  var max=Math.max.apply(null,rows.map(function(r){return Math.max.apply(null,r.c)}));
  function short(p){var d=p.match(/^(?:\d+ )?([A-Za-z]{3})[a-z]* (\d{4})$/);return d?d[1]+" "+d[2]:p}
  return '<h3 class="h3">Topics × paper (marks)</h3><div class="tw heat" tabindex="0" role="region" aria-label="Marks of each topic in each paper"><table><thead><tr><th>Topic</th>'+papers.map(function(p){return "<th>"+esc(short(p))+"</th>"}).join("")+"<th>Papers</th></tr></thead><tbody>"
    +rows.map(function(r){return '<tr><td><a href="#topic-'+r.m.id+'">'+esc(r.m.short)+"</a></td>"+r.c.map(function(v){return '<td style="--h:'+(v?(0.1+0.45*v/max).toFixed(2):0)+'">'+(v||"–")+"</td>"}).join("")+"<td>"+r.c.filter(Boolean).length+"/"+papers.length+"</td></tr>"}).join("")
    +'</tbody></table></div><p class="sub">Stronger colour, more marks from that topic in that paper. A topic that shows up in most papers is a safe investment.</p>';
}
function countdown(S,left){
  var d=S.prefs.exam,set='<label for="h-exam"><b>Exam date</b><small>Set it to get a countdown and a daily target</small></label><input type="date" id="h-exam" class="field">';
  if(!d)return '<div class="cd">'+set+"</div>";
  var days=Math.ceil((new Date(d+"T09:00:00")-Date.now())/864e5);
  if(days<0)return '<div class="cd"><span><b>Exam date passed</b><small>Change it in Settings</small></span></div>';
  var per=Math.ceil(left/Math.max(1,days));
  return '<div class="cd"><b>'+days+'</b><span>'+(days===1?"day":"days")+" to the exam"+(left?"; solve <strong>"+per+"</strong> PYQ"+(per===1?"":"s")+" a day to finish":"; every PYQ solved")+"</span></div>";
}
/* the exam countdown, shown on the study plan */
P.countdown=function(){
  var S=P.load(),b=bank(),box=el("section","box plan-cd",countdown(S,b.all.filter(function(x){return !(S.ans[x.q.id]&&S.ans[x.q.id].ok)}).length)),i=$("#h-exam",box);
  if(i)i.onchange=function(){var S2=P.load();S2.prefs.exam=this.value;P.save();var be=document.getElementById("b-exam");if(be)be.value=this.value;P.route()};
  return box;
};
/* progress, and the ideas missed most: the Coverage tab */
P.progressHTML=function(){
  var S=P.load(),b=bank(),missed={},solved=b.all.filter(function(x){return S.ans[x.q.id]&&S.ans[x.q.id].ok});
  b.all.forEach(function(x){var a=S.ans[x.q.id];if(a&&!a.ok){var k=x.m.id+"|"+x.q.idea;(missed[k]=missed[k]||{m:x.m,idea:x.q.idea,sec:x.q.sec,n:0}).n++}});
  var weak=Object.keys(missed).map(function(k){return missed[k]}).sort(function(a,b){return b.n-a.n}).slice(0,5);
  return '<h2 class="h2">Your progress</h2><div class="tiles">'+[[solved.length+"/"+b.all.length,"PYQs solved"],[sum(solved)+"/"+sum(b.all),"marks covered"],[Object.keys(S.read).length,"lessons read"]].map(function(x){return '<div class="tile"><b>'+x[0]+"</b><span>"+x[1]+"</span></div>"}).join("")+"</div>"
    +tbl(["Topic","PYQs solved","Lessons read","Ready"],b.T.map(function(m){var st=P.topicStats(m);return ['<a href="#topic-'+m.id+'">'+esc(m.short)+"</a>",st.solved+" / "+st.pyqs,st.read+" / "+st.secs,st.pct+"%"]}))
    +'<h3 class="h3">Ideas to work on</h3>'+(weak.length?'<ul class="prose">'+weak.map(function(w){return '<li><a href="#topic-'+w.m.id+"/"+w.sec+'">'+esc(w.idea)+"</a>: "+w.n+" missed</li>"}).join("")+"</ul>":'<p class="sub">The ideas you miss most will appear here once you have answered some questions.</p>');
};
P.pages.analysis=function(root){
  var b=bank(),total=sum(b.all),papers=papersOf(b.all),types={},ideas={},names={MCQ:"Single choice",MSQ:"Multiple select",SA:"Short answer (number)"};
  b.all.forEach(function(x){(types[x.q.type]=types[x.q.type]||[]).push(x);var k=x.m.id+"|"+x.q.idea;(ideas[k]=ideas[k]||[]).push(x)});
  var top=Object.keys(ideas).map(function(k){return {x:ideas[k],mk:sum(ideas[k])}}).sort(function(a,b){return b.mk-a.mk}).slice(0,10),bt=byTopic(b),big=bt.slice(0,3);
  root.innerHTML='<div class="page analysis"><h1>PYQ analysis</h1><p class="sub">Counted from the '+b.all.length+" past questions ("+total+" marks, "+papers.length+" papers) on this site. It describes past papers and does not predict the next one.</p>"
    +'<section class="hsec">'+topicBars(b)+'<p class="reading"><b>Reading it:</b> '+big.map(function(t){return esc(t.m.short)}).join(", ")+" hold "+Math.round(100*big.reduce(function(a,t){return a+t.mk},0)/total)+"% of the marks.</p>"+heatmap(b)+"</section>"
    +'<section class="hsec"><h2 class="h2">Question types</h2>'+tbl(["Type","Questions","Marks"],Object.keys(types).map(function(k){return [names[k]||esc(k),types[k].length,sum(types[k])]}))+"</section>"
    +'<section class="hsec"><h2 class="h2">Marks per paper</h2>'+bars(papers.map(function(p){var m=sum(b.all.filter(function(a){return a.q.exam===p}));return [esc(p),m,m+" marks"]}))+"</section>"
    +'<section class="hsec"><h2 class="h2">Ten highest-mark ideas</h2>'+tbl(["Idea","Topic","Marks","Questions"],top.map(function(t){var f=t.x[0];return ['<a href="#topic-'+f.m.id+"/"+f.q.sec+'">'+esc(f.q.idea)+"</a>",esc(f.m.short),t.mk,t.x.length]}))+"</section></div>";
};
/* how to study: shown under the study plan */
P.guidesHTML=function(){
  var b=bank(),bt=byTopic(b),big=bt.slice(0,3),share=Math.round(100*big.reduce(function(a,t){return a+t.mk},0)/sum(b.all));
  return '<section class="hsec"><h2 class="h2">How to study for the first time</h2><p class="sub">Go in the order of the topic graph. Each topic uses the one before it.</p><ol class="prose">'
    +"<li><b>Look first.</b> Open the topic, read its Big Picture and do the self-check on what it builds on.</li>"
    +"<li><b>One lesson at a time.</b> Read it, follow each worked example with a pen, and say the next step before you reveal it.</li>"
    +"<li><b>Check yourself.</b> Answer the lesson questions. If you miss one, reread that part.</li>"
    +"<li><b>Say it back.</b> Use the Explain it back box before opening the model answer.</li>"
    +"<li><b>Then past questions.</b> Solve each one before opening its solution.</li>"
    +"<li><b>Come back.</b> Redo your Mistakes a day later.</li></ol></section>"
    +'<section class="hsec"><h2 class="h2">How to study to maximise marks</h2><p class="sub">Use this when time is short or you know the basics.</p><ol class="prose">'
    +"<li><b>Spend time where the marks are.</b> "+big.map(function(t){return esc(t.m.short)}).join(", ")+" carry "+share+"% of the marks on this site.</li>"
    +'<li><b>Follow the <a href="#score">90% route</a>.</b> It ranks ideas by the marks they carried.</li>'
    +"<li><b>Trace on paper.</b> For code and algorithms, write the table of values line by line.</li>"
    +"<li><b>Test each option separately</b> in multiple-select questions.</li>"
    +'<li><b>Finish with the <a href="#cheatsheet">cheatsheet</a></b> and the <a href="#traps">trap bank</a>.</li></ol></section>';
};
var TOOLKIT=[["proof","proof","PYQ Proof","See how much of the latest paper earlier papers had already asked."],["analysis","map","PYQ Analysis & Coverage","See where the marks were and what you have covered."],["mock","mock","Mock exam","Sit a timed paper of past questions that marks itself."],["practice","practice","Practice","Get questions picked from your weak spots."],["cards","cards","Flashcards","Recall ideas, formulas and traps, spaced over days."],["cheatsheet","sheet","Cheatsheet & Traps","Every formula, trap and term in one place."],["plan","plan","Study Plan & 90% Route","A plan for your time, highest-mark ideas first."]];
/* #home, in this order and nothing after it: header and quick strip, topic graph, topic cards, toolkit, marks preview */
P.pages.home=function(root){
  var M=P.manifest,S=P.load(),b=bank(),T=M.topics,nx=nextStep(),total=sum(b.all);
  root.innerHTML='<div class="page home">'
   +'<header class="home-top"><h1>PDSA Quiz 2 study guide</h1><p class="sub">'+b.all.length+" past questions from "+M.papers.length+" papers ("+total+' marks), taught from zero. <a class="home-videos ni-play" href="#videos">Watch videos</a></p>'+(P.marks?P.marks.homeLinks():"")+"</header>"
   +'<section class="mapcard" id="home-map"><h2 class="h2">How the topics connect</h2><p class="sub">An arrow points to a topic that builds on it. Click a circle to open it.</p><div class="mapwrap">'+courseGraph(T,false,nx.m&&nx.m.id)+courseGraph(T,true,nx.m&&nx.m.id)+'</div><ul class="legend"><li><i class="lg visited"></i>Done</li><li><i class="lg frontier"></i>Up next or in progress</li><li><i class="lg unvisited"></i>Not started</li></ul></section>'
   +'<section class="hsec" id="home-topics"><h2 class="h2">Topics</h2><ol class="tlist" id="home-cards"></ol></section>'
   +'<section class="hsec" id="home-toolkit"><h2 class="h2">Study toolkit</h2><div class="toolkit">'+TOOLKIT.map(function(x){return '<a class="tk" href="#'+x[0]+'">'+P.ico(x[1])+"<b>"+esc(x[2])+"</b><span>"+esc(x[3])+"</span></a>"}).join("")+"</div></section>"
   +'<section class="hsec" id="home-weight">'+topicBars(b)+heatmap(b)+'<p class="more-link"><a class="btn ghost" href="#analysis">View full PYQ analysis →</a></p></section>'
   +"</div>";
  var cards=$("#home-cards",root);
  T.forEach(function(m,i){
    var st=P.topicStats(m),t=P.topics[m.id],state=stateOf(st),li=el("li","trow "+state);li.style.cssText="--tc:"+P.topicColor(m.id)+";--lit:"+(st.pct||0)+"%";
    var segs=t?t.sections.map(function(sec){return '<i class="'+(S.read[m.id+":"+sec.id]?"on":"")+'"></i>'}).join(""):"";
    li.innerHTML='<a href="#topic-'+m.id+'"><span class="th-row"><span class="tnode">'+(i+1)+'</span><span class="tpct">'+st.pct+'% ready</span></span><span class="tmain"><b>'+esc(m.name)+'</b><span class="twhy">'+esc(m.why)+'</span></span><span class="segs" role="img" aria-label="'+st.read+" of "+st.secs+' lessons read">'+segs+'</span><span class="tnums"><span><b>'+st.solved+"/"+st.pyqs+'</b> PYQs</span><span><b>'+st.marks+'</b> marks</span></span></a>';
    cards.appendChild(li);
  });
};

/* ---------- mind map ---------- */
function mindmap(mm,ac){
  var B=mm.branches,W=900,rowH=0,L=[],R=[];
  B.forEach(function(b,i){(i%2?R:L).push(b)});
  function boxH(b){return 30+b.kids.length*17}
  var Hn=Math.max(L.reduce(function(a,b){return a+boxH(b)+16},0),R.reduce(function(a,b){return a+boxH(b)+16},0))+30,cy=Hn/2;
  var s='<svg viewBox="0 0 '+W+" "+Hn+'" role="img" aria-label="Mind map">';
  s+='<g class="root"><rect x="'+(W/2-90)+'" y="'+(cy-26)+'" width="180" height="52" rx="26" fill="'+ac+'"/><text x="'+(W/2)+'" y="'+(cy+5)+'" text-anchor="middle">'+esc(mm.center)+"</text></g>";
  function side(arr,left){var y=15;arr.forEach(function(b){var h=boxH(b),x=left?20:W-290,w=270,ym=y+h/2,x0=left?x+w:x,x1=W/2+(left?-90:90);
    s+='<path d="M'+x1+" "+cy+" C"+((x1+x0)/2)+" "+cy+" "+((x1+x0)/2)+" "+ym+" "+x0+" "+ym+'" fill="none" stroke="'+ac+'" stroke-width="2" opacity=".55"/>';
    s+='<rect x="'+x+'" y="'+y+'" width="'+w+'" height="'+h+'" rx="12" fill="var(--card)" stroke="'+ac+'" stroke-width="2"/><text x="'+(x+12)+'" y="'+(y+21)+'" style="fill:'+ac+'">'+esc(b.t)+"</text>";
    b.kids.forEach(function(k,i){s+='<text x="'+(x+12)+'" y="'+(y+40+i*17)+'" style="font-weight:400;font-size:12px">• '+esc(k)+"</text>"});
    y+=h+16})}
  side(L,true);side(R,false);
  return s+"</svg>";
}
function bigPicture(t){
  var w=el("section","box bigpic"),tabs=["Story","Mind map","How the ideas connect","Where the marks come from","Roadmap"],cur=0;
  var hd=el("button","bp-head",'<span><b>Big Picture</b><small>The topic on one card: story, mind map, links, marks and roadmap</small></span><span class="bp-chev" aria-hidden="true">▾</span>');hd.type="button";
  function fold(closed){w.classList.toggle("closed",closed);hd.setAttribute("aria-expanded",!closed)}
  fold(!!P.load().prefs.bpClosed);hd.onclick=function(){var c=!w.classList.contains("closed"),S=P.load();S.prefs.bpClosed=c;P.save();fold(c)};w.appendChild(hd);
  var tb=el("div","tabs"),body=el("div","bp-body");
  tabs.forEach(function(n,i){var b=el("button",i===0?"on":"",n);b.type="button";b.onclick=function(){cur=i;$$("button",tb).forEach(function(x,k){x.classList.toggle("on",k===i)});draw()};tb.appendChild(b)});
  function draw(){
    var h="";
    if(cur===0)h='<div class="prose">'+md(t.story)+"</div>";
    if(cur===1)h='<div class="mm">'+mindmap(t.mindmap,t.accent)+'</div><ul class="outline-list">'+t.mindmap.branches.map(function(b){return "<li><b>"+esc(b.t)+"</b><ul>"+b.kids.map(function(k){return "<li>"+esc(k)+"</li>"}).join("")+"</ul></li>"}).join("")+"</ul>";
    if(cur===2){var nodes=[],edges=[];t.connect.forEach(function(c){[c[0],c[1]].forEach(function(n){if(nodes.indexOf(n)<0)nodes.push(n)});edges.push([c[0],c[1]])});
      h='<div class="fig">'+P.graphSVG({nodes:nodes,edges:edges,directed:true,W:640,H:320,alt:"how the ideas connect"}).replace(/<circle[^>]*r="18"[^>]*\/><text[^>]*>([^<]*)<\/text>/g,function(m,n){return m})+'</div>'+'<div class="prose"><ul>'+t.connect.map(function(c){return "<li><b>"+esc(c[0])+"</b> → <b>"+esc(c[1])+"</b>: "+P.inline(c[2])+"</li>"}).join("")+"</ul></div>";
      /* node labels are long: use a named-card layout instead of tiny circles */
      h='<div class="prose"><ul>'+t.connect.map(function(c){return "<li><b>"+esc(c[0])+"</b> → <b>"+esc(c[1])+"</b>: "+P.inline(c[2])+"</li>"}).join("")+"</ul></div>";
    }
    if(cur===3){var g=P.ideaStats(t);h='<p>Computed from this topic\'s PYQs only.</p>'+P.tableHTML(["Idea","PYQs","Marks","Share"],g.map(function(x){return [x.idea,String(x.n),String(x.marks),x.share+"%"]}))+g.map(function(x){return '<div style="margin:6px 0"><div style="font-size:.86rem">'+esc(x.idea)+'</div><div class="bar"><i style="width:'+x.share+'%"></i></div></div>'}).join("")}
    if(cur===4)h='<ol class="prose">'+t.roadmap.map(function(r){return '<li><a href="#" data-go="'+r[1]+'">'+esc(r[0])+"</a></li>"}).join("")+"</ol>";
    body.innerHTML=h;P.math(body);
    $$("[data-go]",body).forEach(function(a){a.onclick=function(e){e.preventDefault();location.hash="#topic-"+t.id+"/"+a.dataset.go}});
  }
  w.appendChild(tb);w.appendChild(body);draw();return w;
}
P.ideaStats=function(t){
  var m={},tot=0;t.pyqs.forEach(function(q){var k=q.idea;m[k]=m[k]||{idea:k,n:0,marks:0,types:{},papers:{},sec:q.sec};m[k].n++;m[k].marks+=q.marks;m[k].types[q.type]=1;m[k].papers[q.exam]=1;tot+=q.marks});
  return Object.keys(m).map(function(k){var x=m[k];x.share=+(100*x.marks/tot).toFixed(1);return x}).sort(function(a,b){return b.marks-a.marks});
};

/* ---------- the topic's progress card: ring and counts ---------- */
function readyInner(m,st){
  var t=P.topics[m.id],S=P.load(),R=38,C=2*Math.PI*R;
  var cq=[];t.sections.forEach(function(x){(x.quiz||[]).forEach(function(q){cq.push(q)})});
  var cok=cq.filter(function(q){return S.ans[q.id]&&S.ans[q.id].ok}).length;
  return '<svg viewBox="0 0 100 100" aria-hidden="true"><circle cx="50" cy="50" r="'+R+'" class="tr"/>'+(st.pct?'<circle cx="50" cy="50" r="'+R+'" class="fg" stroke-dasharray="'+(C*st.pct/100).toFixed(1)+" "+C.toFixed(1)+'" transform="rotate(-90 50 50)"/>':"")+'<text x="50" y="52" text-anchor="middle" class="pc">'+st.pct+'%</text><text x="50" y="68" text-anchor="middle" class="rd">ready</text></svg>'
    +'<dl><div><dt>Lessons read</dt><dd>'+st.read+"/"+st.secs+'</dd></div><div><dt>Checks right</dt><dd>'+cok+"/"+cq.length+'</dd></div><div><dt>PYQs solved</dt><dd>'+st.solved+"/"+st.pyqs+'</dd></div><div><dt>Topic test</dt><dd>'+((S.steps[m.id]||{}).test?Math.round(S.steps[m.id].test*100)+"%":"not taken")+"</dd></div></dl>";
}
/* redraw the card and the menu rings whenever progress is saved */
var readyTimer=0,saveNow=P.save;
function refreshReady(){
  if(document.body.dataset.page!=="topic")return;
  var box=$("#main .t-ready"),m=P.manifest.topics.find(function(x){return x.id===P.curTopic});if(!box||!m)return;
  var st=P.topicStats(m),tmp=el("div",null,readyInner(m,st));
  if(box.innerHTML!==tmp.innerHTML){box.innerHTML=tmp.innerHTML;box.className="t-ready "+stateOf(st);if(P.refreshNav)P.refreshNav()}
}
P.save=function(){saveNow.apply(this,arguments);clearTimeout(readyTimer);readyTimer=setTimeout(refreshReady,150)};

/* short clips: both files are fetched only when a topic page or #videos is opened (never on the home page) */
var videoLoad=null;
function videoScript(src){return new Promise(function(ok,no){var s=document.createElement("script");s.src=src;s.onload=ok;s.onerror=function(){s.remove();no(new Error("could not load "+src))};document.body.appendChild(s)})}
function videoFiles(){
  if(!videoLoad){videoLoad=videoScript("js/data/videos.js").then(function(){return videoScript("js/videos.js")});videoLoad.catch(function(){videoLoad=null})}
  return videoLoad;
}
/* the strip's frame, drawn at once so the videos are visible while their two files are still on the way */
function videoBox(closed){var s=el("div","vids-slot");s.innerHTML='<details class="vids"'+(closed?"":" open")+'><summary><b class="ni-play">Watch Just Enough</b><small>Loading clips…</small></summary></details>';return s}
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
/* set while a topic's strip is on its way: it changes the height above the page, so a jump to a question waits for it */
var videoWait=null;
P.afterVideos=function(fn){if(videoWait)videoWait.then(fn);else fn()};
function videoSlot(id,opts){
  var slot=videoBox(opts.closed);
  (function load(){
    var done,wait=videoWait=new Promise(function(res){done=function(){if(videoWait===wait)videoWait=null;res()};setTimeout(function(){done()},2500)});
    videoFiles().then(function(){steady(slot,function(){P.videoStrip(slot,id,opts)});done()},function(e){console.warn(e.message);videoFailed(slot,load);done()});
  })();
  return slot;
}
/* all clips, grouped by topic */
P.pages.videos=function(root){
  var p=el("div","page videos-page",'<nav class="crumb"><a href="#home">Course map</a><span>Videos</span></nav><h1>Videos</h1><p class="sub">Watch Just Enough: short clips for each topic, in Hinglish or English. Nothing loads from YouTube until you press Play clip.</p><p class="loading" role="status">Loading…</p>');root.appendChild(p);
  (function load(){videoFiles().then(function(){
    if(!p.isConnected)return;
    var w=p.querySelector(".loading");if(w)w.remove();
    P.manifest.topics.forEach(function(m){
      if(!window.NERDHUB_VIDEOS.some(function(v){return v.topicId===m.id}))return;
      var s=el("section","vgroup"),slot=el("div","vids-slot");s.appendChild(slot);P.videoStrip(slot,m.id,{name:m.name,all:true});
      s.appendChild(el("p","vgo",'<a href="#topic-'+m.id+'">Open the topic: '+esc(m.short||m.name)+" →</a>"));p.appendChild(s);
    });
  },function(e){
    console.warn(e.message);if(!p.isConnected)return;
    var w=p.querySelector(".loading");w.innerHTML='The video list did not load. <button class="btn sm" type="button">Try again</button>';
    w.querySelector("button").onclick=function(){w.textContent="Loading…";load()};
  })})();
};
/* ---------- TOPIC: tabs + one lesson at a time ---------- */
P.pages.topic=function(root,id,sub,arg){
  var m=P.manifest.topics.find(function(x){return x.id===id}),t=P.topics[id],S=P.load();
  if(!t){root.innerHTML='<div class="page"><div class="box"><h2>'+esc(m?m.name:id)+'</h2><p>This topic is not available.</p><a class="btn" href="#home">Back to the course map</a></div></div>';return}
  S.prefs.last="topic-"+id+(sub&&!RR_VIEW[sub]&&sub!=="teacher"&&sub!=="pyqs"?"/"+sub:"");P.save();P.curTopic=id;
  var idx=P.manifest.topics.indexOf(m),secs=t.sections,rv=RR_VIEW[sub]||"",view=rv?"rr":sub==="teacher"||sub==="pyqs"?sub:"learn";
  var cur=view==="learn"&&sub?secs.findIndex(function(x){return x.id===sub}):-1;
  if(view==="learn"&&cur<0)view="overview";
  if(cur>=0){S.read[id+":"+secs[cur].id]=1;P.save()}
  var st=P.topicStats(m),base="#topic-"+id;
  var wrap=el("div","topic");
  var firstUnread=secs.findIndex(function(x){return !S.read[id+":"+x.id]});
  var tabs=[["overview","Overview",base,null],["learn","Lessons",base+"/"+secs[cur>=0?cur:Math.max(0,firstUnread)].id,secs.length],["teacher","Teacher mode",base+"/teacher",null],["pyqs","PYQs",base+"/pyqs",t.pyqs.length],["rr","Remember & Revise",base+"/remember",null]];
  wrap.className="topic view-"+view+(view==="overview"?"":" slim");
  wrap.style.setProperty("--tc",P.topicColor(id));
  var head=el("header","t-head");
  var words=0;secs.forEach(function(x){words+=JSON.stringify(x.blocks).replace(/<[^>]+>|\\[a-z]+|[{}\[\]":,]/g," ").split(/\s+/).length*0.55});
  var mins=Math.round(words/170+t.pyqs.length*4+t.test.length*1.5),dur=(mins>=60?Math.floor(mins/60)+" h ":"")+(mins%60)+" min";
  var contHref=firstUnread<0?base+"/pyqs":base+"/"+secs[firstUnread].id,contLab=firstUnread<0?"Lessons done: practise":firstUnread===0?"Start lesson 1":"Continue with lesson "+(firstUnread+1);
  var state=stateOf(st);
  head.innerHTML='<nav class="crumb"><a href="#home">Course map</a><span>Topic '+(idx+1)+" of "+P.manifest.topics.length+'</span></nav>'
    +'<div class="t-top"><div class="t-main"><h1>'+esc(t.name)+'</h1><p class="tag-line">'+P.inline(t.tagline)+'</p>'
    +'<p class="t-facts"><span><b>'+secs.length+'</b> lessons</span><span><b>'+t.pyqs.length+'</b> past questions</span><span><b>'+st.marks+'</b> marks</span><span>about <b>'+dur+'</b></span></p>'
    +'<div class="t-cta"><a class="btn" href="'+contHref+'">'+contLab+'</a><a class="btn ghost" href="'+base+'/pyqs">Practise '+t.pyqs.length+' PYQs</a><a class="btn ghost" href="#cards" id="t-cards">Flashcards</a></div></div>'
    +'<aside class="t-ready '+state+'">'+readyInner(m,st)+'</aside></div>'
    +'<nav class="ttabs" aria-label="Topic sections">'+tabs.map(function(x){return '<a href="'+x[2]+'" class="'+(x[0]===view?"on":"")+'"'+(x[0]===view?' aria-current="page"':"")+">"+x[1]+(x[3]!=null?" <small>"+x[3]+"</small>":"")+"</a>"}).join("")+"</nav>";
  head.querySelector("#t-cards").onclick=function(){var S2=P.load();S2.prefs.cardTopic=id;P.save()};
  wrap.appendChild(head);
  wrap.appendChild(videoSlot(id,{overview:view==="overview",lesson:cur>=0?secs[cur].id:null,closed:view==="teacher"||view==="rr"||(view==="learn"&&window.innerWidth<600)}));
  var body=el("div","t-body "+(rv==="test"?"rr test":view));wrap.appendChild(body);
  if(view==="overview"){
    var ov=el("article","lesson overview");body.appendChild(ov);
    ov.appendChild(bigPicture(t));
    var ol=el("ol","lesson-index");ol.innerHTML=secs.map(function(x,i){return '<li><a href="'+base+"/"+x.id+'"><span class="rn">'+(i+1)+"</span><span><b>"+esc(x.title)+"</b><small>"+P.inline(x.plain||"")+"</small></span></a></li>"}).join("");
    ov.appendChild(el("h2","h3","Lessons, in order"));ov.appendChild(ol);
    ov.appendChild(lessonNav(null,{href:base+"/"+secs[0].id,label:"Start lesson 1 →",sub:secs[0].title}));
  } else if(view==="learn"){
    var route=el("aside","route");
    var items=[["","Overview",-1]].concat(secs.map(function(x,i){return [x.id,x.title,i]}));
    route.innerHTML='<button class="route-hide" type="button" aria-expanded="true" aria-label="Hide the lesson list"><svg class="ico" viewBox="0 0 24 24" aria-hidden="true"><path d="M15 6l-6 6 6 6"/></svg><span>Hide lessons</span></button><button class="route-show" type="button" aria-label="Show the lesson list" title="Show lessons"><svg class="ico" viewBox="0 0 24 24" aria-hidden="true"><path d="M4 6h16M4 12h16M4 18h10"/></svg><span>Lessons</span></button><button class="route-toggle" type="button" aria-expanded="false">All lessons (you are on '+(cur+1)+" of "+secs.length+')<span aria-hidden="true">▾</span></button><ol>'+items.map(function(x){var read=x[2]<0?true:!!S.read[id+":"+x[0]],on=x[2]===cur;
      return '<li class="'+(on?"frontier":read?"visited":"unvisited")+'"><a href="'+base+(x[0]?"/"+x[0]:"")+'"'+(on?' aria-current="page"':"")+'><span class="rn">'+(x[2]<0?"":x[2]+1)+"</span><span>"+esc(x[1])+"</span></a></li>"}).join("")
      +'<li class="after"><a href="'+base+'/pyqs"><span class="rn"></span><span>Then: practise the PYQs</span></a></li></ol>';
    var tg=route.querySelector(".route-toggle");tg.onclick=function(){var o=route.classList.toggle("open");tg.setAttribute("aria-expanded",o)};
    if(S.prefs.routemin)body.classList.add("routemin");
    function setRoute(min){body.classList.toggle("routemin",min);route.querySelector(".route-hide").setAttribute("aria-expanded",!min);S.prefs.routemin=min;P.save()}
    route.querySelector(".route-hide").onclick=function(){setRoute(true)};route.querySelector(".route-show").onclick=function(){setRoute(false)};
    body.appendChild(route);
    var art=el("article","lesson");body.appendChild(art);
    var sec=secs[cur];S.read[id+":"+sec.id]=1;P.save();
    art.innerHTML='<p class="kicker">Lesson '+(cur+1)+" of "+secs.length+"</p><h2>"+esc(sec.title)+"</h2>"
      +(sec.plain?'<p class="lead">'+P.inline(sec.plain)+"</p>":"")
      +(sec.studying?'<dl class="why2"><div><dt>What it is</dt><dd>'+P.inline(sec.studying)+"</dd></div><div><dt>Why it is on the exam</dt><dd>"+P.inline(sec.why)+"</dd></div></dl>":"");
    if(P.marks)P.marks.section(art,{topic:id,sec:sec.id});
    P.quickBar(art);
    if(sec.diagnostic){var dg=el("details","diag",'<summary>Already know this? Try one question first <small>optional</small></summary>');sec.diagnostic.topicId=id;
      dg.appendChild(P.qcard(sec.diagnostic,{noHints:true,onDone:function(ok){if(ok){var a=el("button","btn sm ghost","Skip ahead to the check");a.type="button";a.onclick=function(){var q=art.querySelector(".checks-h");if(q)q.scrollIntoView()};dg.appendChild(a)}}}));art.appendChild(dg)}
    art.appendChild(P.blocks(sec.blocks,{where:{topic:id,sec:sec.id}}));
    if(sec.remember)art.appendChild(el("div","rem","<h4>Remember</h4><ul>"+sec.remember.map(function(r){return "<li>"+P.inline(r)+"</li>"}).join("")+"</ul>"));
    if(sec.quiz&&sec.quiz.length){art.appendChild(el("h3","h3 checks-h","Check yourself"));sec.quiz.forEach(function(q){q.topicId=id;art.appendChild(P.qcard(q))})}
    var prev=cur>0?{href:base+"/"+secs[cur-1].id,label:"← Previous lesson",sub:secs[cur-1].title}:{href:base,label:"← Overview"};
    var next=cur<secs.length-1?{href:base+"/"+secs[cur+1].id,label:"Next lesson →",sub:secs[cur+1].title}:{href:base+"/pyqs",label:"Solve this topic's PYQs →",sub:t.pyqs.length+" past questions"};
    art.appendChild(lessonNav(prev,next));
  } else {
    var pane=el("div","pane");body.appendChild(pane);
    var idx2=P.manifest.topics[idx+1];
    if(view==="teacher")buildTeacher(pane,t,m);
    if(view==="pyqs"){buildPyqs(pane,t,arg);pane.appendChild(lessonNav({href:base+"/"+secs[secs.length-1].id,label:"← Back to the lessons"},{href:base+"/remember",label:"Next: remember & revise →"}))}
    if(view==="rr"){
      var RR=[["remember","Things to remember"],["traps","Traps"],["compare","Compare & connect"],["test","Topic test"]];
      pane.appendChild(el("nav","stabs",RR.map(function(x){var on=x[0]===rv;return '<a href="'+base+"/"+x[0]+'" class="'+(on?"on":"")+'"'+(on?' aria-current="page"':"")+">"+x[1]+(x[0]==="test"?" <small>"+t.test.length+"</small>":"")+"</a>"}).join("")));
      pane.firstChild.setAttribute("aria-label","Remember and revise sections");
      if(rv==="test")buildTest(pane,t,m);
      else{if(rv==="remember")buildRemember(pane,t);if(rv==="traps")buildTraps(pane,t);if(rv==="compare")buildCompare(pane,t);var stp=S.steps[t.id]=S.steps[t.id]||{};stp.revise=1;P.save()}
      var at=RR.map(function(x){return x[0]}).indexOf(rv),pv=at?{href:base+"/"+RR[at-1][0],label:"← "+RR[at-1][1]}:{href:base+"/pyqs",label:"← Back to the PYQs"};
      var nxt=at<RR.length-1?{href:base+"/"+RR[at+1][0],label:RR[at+1][1]+" →"}:idx2?{href:"#topic-"+idx2.id,label:"Next topic: "+idx2.short+" →"}:{href:"#mock",label:"Sit a mock exam →"};
      pane.appendChild(lessonNav(pv,nxt));
    }
  }
  root.innerHTML="";root.appendChild(wrap);P.math(wrap);
  P.openSection=function(k){location.hash=base+"/"+(k==="cheat"||k==="revise"?"remember":k)};
};
function lessonNav(prev,next){var n=el("nav","lnav");function a(x,c){return '<a class="btn '+c+'" href="'+x.href+'"><b>'+esc(x.label)+"</b>"+(x.sub?"<small>"+esc(x.sub)+"</small>":"")+"</a>"}n.innerHTML=(prev?a(prev,"ghost"):"<span></span>")+(next?a(next,""):"");return n}
/* ---------- PYQ section ---------- */
function buildPyqs(sp,t,focus){
  var S=P.load(),types={};
  sp.insertAdjacentHTML("beforeend",'<h2 class="pane-h">Past questions</h2><p class="sub">Try each question before opening the solution. Hint 1 tells you what to look for; hint 2 gives your first move.</p>');
  var pm=el("div",null,'<h3 class="h3">Question patterns and your first move</h3><div class="patterns">'+t.patterns.map(function(p){return '<div class="pat"><b>'+esc(p.name)+'</b><span>'+P.inline(p.first)+'</span><small>'+p.ids.length+" PYQs</small></div>"}).join("")+"</div>");sp.appendChild(pm);
  /* one group per exam idea, in the order the lessons teach them; data-secs is read by the video strip's "Watch clip" button */
  var secIds=t.sections.map(function(s){return s.id});
  var groups=P.ideaStats(t).map(function(x){
    var qs=t.pyqs.filter(function(q){return q.idea===x.idea});
    return {id:x.idea,html:esc(x.idea),items:qs,data:{secs:qs.map(function(q){return q.sec}).filter(function(s,i,a){return a.indexOf(s)===i}).join(" ")}};
  });
  groups=NHPyq.order(groups,function(q){return secIds.indexOf(q.sec)});
  var fq=focus&&t.pyqs.find(function(q){return q.id===focus});
  var list=NHPyq.mount(sp,{
    key:t.id,items:t.pyqs,groups:groups,focus:fq?fq.idea:null,
    solved:function(q){var a=P.load().ans[q.id];return !!(a&&a.ok)},
    pinned:function(q){return P.marks.isOn("q:"+q.id)},
    card:function(q){q.topicId=t.id;var c=P.qcard(q,{onDone:function(){list.readout()}});c.id="q-"+q.id;
      if(q.sec)c.appendChild(el("a","btn ghost","Review lesson ↗"));
      if(q.sec){var a=c.lastChild;a.href="#topic-"+t.id+"/"+q.sec;a.target="_blank";a.rel="noopener"}
      return c},
    pins:[document,"pins-changed"],afterFill:function(){P.marks.paint()}
  });
  if(focus)setTimeout(function(){P.afterVideos(function(){var c=document.getElementById("q-"+focus);if(c){c.scrollIntoView({block:"start"});c.classList.add("flash")}})},80);
  if(t.practice&&t.practice.length){
    sp.appendChild(el("div","prose",'<h4 style="margin-top:28px">Practice variations <span class="tag" style="display:inline">[ADDED]</span></h4><p>These are not PYQs. They are exam-style questions made by changing the numbers or the twist of a PYQ, so you can check that you learned the method and not the answer.</p>'));
    t.practice.forEach(function(q){q.topicId=t.id;q.tag="ADDED";sp.appendChild(P.qcard(q))});
  }
}
/* One-Shot Revision Board: one dense slide per exam idea. Slide fields: t, ask, plain, chain[], vs{head,rows:[[label,a,b]]},
   rule, cue[if,check], trap, part (the longer class in PDSA.teacher kept under "Explain in detail") or lesson */
var slideAt={};
function buildTeacher(box,t,m){
  var T=(P.teacher||{})[t.id],B=T&&T.board,ctx={topicId:t.id};
  if(!B){box.insertAdjacentHTML("beforeend",'<h2 class="pane-h">Teacher mode</h2><p>No class for this topic yet.</p>');return}
  var n=B.length,i=Math.min(n-1,slideAt[t.id]||0),w=el("section","bd");w.setAttribute("aria-label","Teacher mode: one-shot revision board");
  w.innerHTML='<h2 class="vh">Teacher mode: one-shot revision board</h2><div class="bd-top"><button type="button" class="btn sm ghost bd-prev" aria-label="Previous slide">← Back</button><span class="bd-mid"><span class="bd-count" aria-live="polite"></span><small>One screen per exam idea. Arrow keys work too.</small></span><button type="button" class="btn sm bd-next" aria-label="Next slide">Next →</button></div><div class="bd-slide"></div>'
    +'<p class="bd-go"><a class="btn" href="#topic-'+t.id+'/pyqs">Practise '+esc(m.short)+" PYQs →</a></p>";
  var sharedSlide=Number(location.hash.split("/teacher/")[1]);
  if(Number.isInteger(sharedSlide)&&sharedSlide>0&&sharedSlide<=n)i=sharedSlide-1;
  var slot=w.querySelector(".bd-slide"),prev=w.querySelector(".bd-prev"),next=w.querySelector(".bd-next"),inl=P.inline;
  function detail(s,inner){
    if(s.part==null){inner.appendChild(el("p",null,'<a class="btn sm ghost" href="#topic-'+t.id+"/"+s.lesson+'">Open the full lesson →</a>'));return}
    var x=T.parts[s.part];
    if(s.part===0)inner.appendChild(P.block({t:"p",md:T.opening},ctx));
    inner.appendChild(el("h3","h3",inl(x[0])));inner.appendChild(el("p","tm-ask",inl(x[1])));
    inner.appendChild(P.blocks(x[2],ctx));
    inner.appendChild(P.block({t:"co",kind:"tip",title:"Exam trick",md:x[3]},ctx));
    inner.appendChild(el("details","tm-turn","<summary><b>Your turn:</b> "+inl(x[4])+"</summary><p>"+inl(x[5])+"</p>"));
  }
  function draw(){
    var s=B[i],c=s.vs;slideAt[t.id]=i;
    slot.innerHTML='<div class="bd-anchor"><span class="bd-k">The concept</span><h3>'+inl(s.t)+"</h3><p>"+inl(s.ask)+'</p><p class="bd-plain"><b>In plain words:</b> '+inl(s.plain)+"</p></div>"
      +'<div class="bd-main"><ol class="bd-chain">'+s.chain.map(function(x){return "<li>"+inl(x)+"</li>"}).join("")+"</ol>"
      +'<div class="bd-vs">'+c.head.map(function(hd,k){return '<div class="bd-col bd-col'+k+'"><h4>'+inl(hd)+"</h4><ul>"+c.rows.map(function(r){return "<li><small>"+inl(r[0])+"</small><span>"+inl(r[k+1])+"</span></li>"}).join("")+"</ul></div>"}).join("")+"</div></div>"
      +'<dl class="bd-strip"><div class="bd-rule"><dt>Exact formula / rule</dt><dd>'+inl(s.rule)+'</dd></div><div class="bd-cue"><dt>Exam cue</dt><dd><b>If you see</b> '+inl(s.cue[0])+" <b>→</b> "+inl(s.cue[1])+'</dd></div><div class="bd-trap"><dt>#1 trap</dt><dd>'+inl(s.trap)+"</dd></div></dl>";
    var d=el("details","bd-more","<summary>Explain in detail</summary>"),inner=el("div","bd-detail"),done=false;d.appendChild(inner);slot.appendChild(d);
    function fill(){if(done)return;done=true;detail(s,inner);P.math(inner)}
    d.addEventListener("toggle",function(){if(d.open)fill()});
    w.querySelector(".bd-count").textContent=(i+1)+" / "+n;prev.disabled=i===0;next.disabled=i===n-1;
    P.math(slot);
    if(P.load().prefs.expandAll){d.open=true;fill()}
  }
  function go(k){k=Math.max(0,Math.min(n-1,k));if(k===i)return;i=k;draw();var top=w.querySelector(".bd-top");if(top.getBoundingClientRect().top<0)top.scrollIntoView({block:"start",behavior:"instant"})}
  prev.onclick=function(){go(i-1)};next.onclick=function(){go(i+1)};
  function key(e){if(e.altKey||e.ctrlKey||e.metaKey||e.shiftKey||(e.key!=="ArrowLeft"&&e.key!=="ArrowRight")||$(".sr")||$("dialog[open]"))return;var a=document.activeElement;if(a&&(/INPUT|TEXTAREA|SELECT|PRE/.test(a.tagName)||a.closest(".vz,.tw")))return;e.preventDefault();go(i+(e.key==="ArrowRight"?1:-1))}
  document.addEventListener("keydown",key);P.cleanup=function(){document.removeEventListener("keydown",key)};
  draw();box.appendChild(w);
}
function paneHead(box,title,sub){box.insertAdjacentHTML("beforeend",'<h2 class="pane-h">'+title+'</h2><p class="sub">'+sub+"</p>")}
function list(items){return "<ul>"+items.map(function(x){return "<li>"+P.inline(x)+"</li>"}).join("")+"</ul>"}
function titled(box,title,html){box.appendChild(el("div",null,'<div class="prose"><h4>'+title+"</h4></div>"+html))}
/* every block of a topic with its lesson, column groups opened up */
function blocksIn(t){var out=[];t.sections.forEach(function(s){(function walk(l){(l||[]).forEach(function(b){if(b.t==="cols")walk(b.items);else out.push({b:b,s:s})})})(s.blocks)});return out}
function lessonLink(t,s){return '<p class="from"><a href="#topic-'+t.id+"/"+s.id+'">From the lesson: '+esc(s.title)+"</a></p>"}
function buildRemember(sr,t){
  var r=t.remember;
  paneHead(sr,"Things to remember","Facts, formulas, wording cues and exam moves for this topic.");
  sr.appendChild(el("div","rem","<h4>Core facts</h4>"+list(r.facts)));
  titled(sr,"Formulas and complexities, with their conditions",P.tableHTML(["Fact","Formula / value","Condition"],t.formulas.map(function(f){return [f.name,"$"+f.tex+"$",f.cond||""]})));
  titled(sr,"Trigger cues: wording → first move",P.tableHTML(["If the question says…","First move"],r.triggers));
  titled(sr,"Exam moves: question type → fast method → time → sanity check",P.tableHTML(["Question type","Fast method","Time","Sanity check"],r.moves));
  sr.appendChild(el("div","co analogy",'<div class="ic">≈</div><div><div class="ti">Memory hooks</div><div class="bd prose">'+list(r.hooks)+"</div></div>"));
  var one=el("div");one.innerHTML='<div class="prose"><h4>One-page summary</h4></div>';one.appendChild(P.blocks(t.cheat));sr.appendChild(one);
  var cp=el("button","btn ghost","Copy the summary as text");cp.type="button";cp.onclick=function(){var txt=t.name+"\n\n"+r.facts.map(function(x){return "- "+P.plain(x)}).join("\n")+"\n\nFormulas:\n"+t.formulas.map(function(f){return "- "+f.name+": "+f.tex+(f.cond?" ("+f.cond+")":"")}).join("\n")+"\n\nTraps:\n"+r.traps.map(function(x){return "- "+P.plain(x)}).join("\n");try{navigator.clipboard.writeText(txt).then(function(){P.toast("Copied")},function(){P.toast("Copy blocked here")})}catch(e){P.toast("Copy blocked here")}};
  sr.appendChild(cp);
  P.math(sr);
}
function buildTraps(sr,t){
  paneHead(sr,"Traps","The slips that cost marks, then the conditions to check and the twists in worked examples.");
  sr.appendChild(el("div","co warn",'<div class="ic">!</div><div><div class="ti">Traps</div><div class="bd prose">'+list(t.remember.traps)+"</div></div>"));
  var cond=t.formulas.filter(function(f){return f.cond});
  if(cond.length)titled(sr,"Check the condition before using a fact",P.tableHTML(["Fact","Formula / value","Only when"],cond.map(function(f){return [f.name,"$"+f.tex+"$",f.cond]})));
  var all=blocksIn(t),warns=all.filter(function(x){return x.b.t==="co"&&x.b.kind==="warn"}),twists=all.filter(function(x){return x.b.t==="ex"&&x.b.mistake});
  function group(title,items,html){if(!items.length)return;var d=el("details","pgroup","<summary><span>"+title+"</span><small>"+items.length+"</small></summary><div class='gb trapl'></div>"),done=false;
    function fill(){if(done)return;done=true;d.querySelector(".gb").innerHTML=items.map(function(x){return '<div class="trapi">'+html(x.b)+lessonLink(t,x.s)+"</div>"}).join("");P.math(d)}
    d.addEventListener("toggle",function(){if(d.open)fill()});sr.appendChild(d)}
  group("When this breaks: warnings from the lessons",warns,function(b){return (b.title?"<b>"+P.inline(b.title)+"</b>":"")+P.prose(b.md)});
  group("Twist warnings from worked examples",twists,function(b){return "<b>"+P.inline(b.title||"Worked example")+"</b>"+P.prose(b.mistake)});
  P.math(sr);
}
function buildCompare(sc,t){
  paneHead(sc,"Compare & connect","How the ideas link, the side-by-side tables from the lessons, and where the marks were.");
  titled(sc,"How the ideas connect",'<div class="prose">'+"<ul>"+t.connect.map(function(c){return "<li><b>"+esc(c[0])+"</b> → <b>"+esc(c[1])+"</b>: "+P.inline(c[2])+"</li>"}).join("")+"</ul></div>");
  blocksIn(t).filter(function(x){return x.b.t==="compare"||(x.s.id==="hub"&&x.b.t==="table")}).forEach(function(x){var d=el("div");d.appendChild(P.block(x.b,{topicId:t.id}));d.insertAdjacentHTML("beforeend",lessonLink(t,x.s));sc.appendChild(d)});
  var g=P.ideaStats(t);
  sc.insertAdjacentHTML("beforeend",'<h3 class="h3">Where the marks are</h3>');
  titled(sc,"Ideas ranked by marks",P.tableHTML(["Idea","PYQs","Marks","Share","Types","Papers","Learn it"],g.map(function(x){return [x.idea,String(x.n),String(x.marks),x.share+"%",Object.keys(x.types).join(", "),String(Object.keys(x.papers).length),'<a href="#topic-'+t.id+"/"+x.sec+'">lesson</a>']})));
  var byPaper={},byType={};t.pyqs.forEach(function(q){byPaper[q.exam]=(byPaper[q.exam]||0)+q.marks;byType[q.type]=(byType[q.type]||0)+q.marks});
  sc.appendChild(el("div","grid g2",'<div><div class="prose"><h4>Marks by paper</h4></div>'+P.tableHTML(["Paper","Marks"],Object.keys(byPaper).map(function(k){return [k,String(byPaper[k])]}))+'</div><div><div class="prose"><h4>Marks by question type</h4></div>'+P.tableHTML(["Type","Marks"],Object.keys(byType).map(function(k){return [k,String(byType[k])]}))+"</div>"));
  var nums=t.pyqs.filter(function(q){return P.isNum(q)});
  if(nums.length){var nd=el("details","pgroup","<summary><span>Numeric answers that appeared (spoilers)</span><small>"+nums.length+"</small></summary><div class='gb'>"+P.tableHTML(["Paper","Id","Answer"],nums.map(function(q){return [q.exam,q.id,String(q.num.ans)]}))+"</div>");sc.appendChild(nd)}
  var ix=el("div");ix.innerHTML='<div class="prose"><h4>Every PYQ grouped by idea</h4></div>'+g.map(function(x){return "<p><b>"+esc(x.idea)+"</b><br>"+t.pyqs.filter(function(q){return q.idea===x.idea}).map(function(q){return '<a href="#topic-'+t.id+"/pyqs/"+q.id+'">'+esc(q.exam)+" Q"+esc(q.qno)+"</a>"}).join(" · ")+"</p>"}).join("");
  sc.appendChild(ix);
  P.math(sc);
}
function buildTest(sec,t,m){
  var S=P.load();
  sec.insertAdjacentHTML("beforeend",'<h2 class="pane-h">Topic test</h2><p class="sub">'+t.test.length+" mixed questions from the whole topic. Answer them all, then submit to see your score and the ideas to revisit.</p>");
  var cards=[],box=el("div");sec.appendChild(box);
  t.test.forEach(function(q,i){q.topicId=t.id;var c=P.qcard(q,{mock:true});cards.push(c);box.appendChild(c)});
  var sub=el("button","btn","Submit test");sub.type="button";var out=el("div");sec.appendChild(sub);sec.appendChild(out);
  sub.onclick=function(){
    if(cards.some(function(c){return !c.hasResp()})&&!sub.dataset.force){sub.dataset.force=1;sub.textContent="Some are unanswered. Click again to submit anyway";return}
    sub.disabled=true;var ok=0,weak={};
    cards.forEach(function(c,i){var q=t.test[i],before=c.hasResp();c.grade();var good=P.check(q,c.getResp());if(good)ok++;else{weak[q.concept]=(weak[q.concept]||0)+1}});
    var stp=S.steps[t.id]=S.steps[t.id]||{};stp.test=Math.max(stp.test||0,ok/t.test.length||0.001);P.save();
    var w=Object.keys(weak);
    out.innerHTML='<div class="box" style="margin-top:16px"><h3>Score: '+ok+" / "+t.test.length+"</h3>"+(w.length?"<p><b>Weak concepts to revisit:</b></p><ul>"+w.map(function(k){var q=t.test.find(function(x){return x.concept===k});return '<li>'+esc(k)+(q.sec?' → <a href="#" data-s="'+q.sec+'">open the section</a>':"")+"</li>"}).join("")+"</ul>":"<p>No weak concepts. Move on to the next topic.</p>")+"</div>";
    $$("[data-s]",out).forEach(function(a){a.onclick=function(e){e.preventDefault();P.openSection(a.dataset.s)}});
  };
  var cl=el("div","box");cl.style.marginTop="18px";
  var stp=S.steps[t.id]=S.steps[t.id]||{};stp.checks=stp.checks||{};
  cl.innerHTML="<h3 style='font-size:1.1rem'>Checklist: can you do each of these without help?</h3>"+t.checklist.map(function(c,i){return '<label class="chk" style="margin:6px 0;align-items:flex-start"><input type="checkbox" data-i="'+i+'" '+(stp.checks[i]?"checked":"")+"> <span>"+P.inline(c)+"</span></label>"}).join("");
  sec.appendChild(cl);
  $$("input",cl).forEach(function(c){c.onchange=function(){stp.checks[c.dataset.i]=c.checked?1:0;stp.check=$$("input",cl).every(function(x){return x.checked})?1:0;P.save()}});
  P.math(sec);
}
})();
