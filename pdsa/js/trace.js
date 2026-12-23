/* PDSA engine: fill-in Dijkstra trace. A question of type "TRACE" is a graph and a source;
   the card works out the correct steps itself, so the data holds no answers that could drift. */
(function(){
var P=window.PDSA,esc=P.esc,el=P.el,md=P.md;

/* correct steps, ties taken in alphabetical order. dist: null means no route yet */
P.dijkstraSteps=function(g,source){
  var dist={},seen=[],steps=[];
  g.nodes.forEach(function(v){dist[v]=null});dist[source]=0;
  function copy(o){var c={};for(var k in o)c[k]=o[k];return c}
  for(;;){
    var open=g.nodes.filter(function(v){return seen.indexOf(v)<0&&dist[v]!==null}).sort(function(a,b){return dist[a]-dist[b]||(a<b?-1:1)});
    if(!open.length)break;
    var u=open[0],before=copy(dist),via=[];seen.push(u);
    g.edges.forEach(function(e){
      var a=e[0],v=e[1],w=e[2];
      if(!g.directed&&v===u){v=a;a=u}
      if(a!==u)return;
      var old=before[v],sum=before[u]+w,open=seen.indexOf(v)<0,better=open&&(dist[v]===null||sum<dist[v]);
      if(better)dist[v]=sum;
      via.push({v:v,w:w,old:old,sum:sum,open:open,better:better});
    });
    steps.push({u:u,before:before,after:copy(dist),via:via,seen:seen.slice()});
  }
  return steps;
};
function show(d){return d===null?"∞":String(d)}

P.traceCard=function(q,opt){
  opt=opt||{};
  var S=P.load(),g=q.graph,steps=P.dijkstraSteps(g,q.source),card=el("div","qcard trcard");
  var k,phase,wrong,hints,shown,hintAt,done,recorded,told=false;
  var total=g.nodes.length;

  card.innerHTML='<div class="qh"><b>'+esc(q.label||"Trace practice")+'</b><span class="qid" title="Question id">id '+esc(q.id)+'</span><span class="pill">fill in</span><span class="status"></span></div>'
    +'<div class="qb"><div class="stem">'+md(q.stem)+'</div><div data-slot="fig"></div>'
    +'<details class="tr-edges"><summary>Edges as text</summary><p>'+g.edges.map(function(e){return esc(e[0]+(g.directed?" → ":" – ")+e[1]+" "+e[2])}).join(" · ")+'</p></details>'
    +'<div data-slot="table"></div><div data-slot="ask"></div><div data-slot="hints"></div><div data-slot="msg" aria-live="polite"></div><div class="qa"></div><div data-slot="res"></div></div>';
  function slot(n){return card.querySelector("[data-slot="+n+"]")}
  var figBox=slot("fig"),tableBox=slot("table"),ask=slot("ask"),hz=slot("hints"),msg=slot("msg"),res=slot("res"),qa=card.querySelector(".qa"),inputs={},checkBtn=null;

  function button(text,cls,fn){var b=el("button",cls,esc(text));b.type="button";b.onclick=fn;return b}
  function say(kind,html){msg.innerHTML=html?'<div class="verdict '+kind+'">'+html+"</div>":""}

  function drawFig(){
    var visited=done?steps.length:(phase==="pick"?k:k+1),hlN=steps.slice(0,visited).map(function(s){return s.u});
    figBox.innerHTML='<figure class="fig">'+P.scrollFig(P.graphSVG({nodes:g.nodes,edges:g.edges,directed:g.directed,pos:g.pos,W:g.W,H:g.H,id:q.id,alt:q.alt||"weighted graph",hlNodes:hlN}))
      +'<figcaption>'+(hlN.length?"Filled circles are visited.":"Source: "+esc(q.source)+".")+"</figcaption></figure>";
  }
  function tableHTML(rows){
    return "<div class='tw'><table class='trace'><thead><tr><th>Visit</th>"+g.nodes.map(function(v){return "<th>"+esc(v)+"</th>"}).join("")+"</tr></thead><tbody>"
      +rows.map(function(r){return "<tr><td><b>"+esc(r.u)+"</b></td>"+g.nodes.map(function(v){var d=r.d[v],ch=r.prev&&r.prev[v]!==d;return "<td"+(ch?' class="tr-new"':"")+">"+show(d)+"</td>"}).join("")+"</tr>"}).join("")+"</tbody></table></div>";
  }
  function rowsUpTo(n){
    var start={};g.nodes.forEach(function(v){start[v]=v===q.source?0:null});
    return [{u:"start",d:start}].concat(steps.slice(0,n).map(function(s){return {u:s.u,d:s.after,prev:s.before}}));
  }
  function drawTable(){tableBox.innerHTML=tableHTML(rowsUpTo(done?steps.length:k))}

  /* remember the attempt in the same place as every other question */
  function record(ok,conf){
    var rec=S.ans[q.id]||{n:0};if(!recorded){rec.n=(rec.n||0)+1;recorded=true}
    rec.ok=ok;rec.conf=conf;rec.t=Date.now();rec.topic=q.topicId;S.ans[q.id]=rec;if(ok)S.solved[q.id]=1;P.save();
  }
  function tell(ok){if(!told&&opt.onDone){told=true;opt.onDone(ok,card)}} /* once, even after "Try it again" */
  function miss(text){wrong++;record(false,"none");say("bad",text)}

  /* ---------- hints: always about this step of this graph ---------- */
  function hintList(){
    var s=steps[k];
    if(phase==="pick"){
      var open=g.nodes.filter(function(v){return s.seen.indexOf(v)<0||v===s.u}),low=s.before[s.u];
      var tied=open.filter(function(v){return s.before[v]===low});
      return ["Not yet visited: "+open.map(function(v){return v+" = "+show(s.before[v])}).join(", ")+". Compare these totals from "+q.source+", not single edge weights.",
        "The smallest total here is "+low+(tied.length>1?". "+tied.join(" and ")+" both have it, and ties go in alphabetical order.":". Which vertex has it?")];
    }
    var useful=s.via.filter(function(x){return x.open}),back=s.via.filter(function(x){return !x.open});
    if(!useful.length)return ["No edge leaving "+s.u+" reaches an unvisited vertex.","So every distance stays as it is. Check the step without changing anything."];
    return ["Edges leaving "+s.u+" to unvisited vertices: "+useful.map(function(x){return s.u+"→"+x.v+" ("+x.w+")"}).join(", ")+"."+(back.length?" Ignore "+back.map(function(x){return s.u+"→"+x.v}).join(", ")+": that end is already visited.":""),
      useful.map(function(x){return "For "+x.v+": work out "+s.before[s.u]+" + "+x.w+" and keep the smaller of that and "+show(x.old)+"."}).join(" ")];
  }
  function giveHint(){
    var hs=hintList();if(hintAt>=hs.length)return;
    hz.insertAdjacentHTML("beforeend",'<div class="hint"><b>Hint '+(hintAt+1)+":</b> "+esc(hs[hintAt])+"</div>");
    hintAt++;hints++;drawButtons();
  }

  /* ---------- the two moves of one step ---------- */
  function newPhase(p){phase=p;hintAt=0;hz.innerHTML="";drawFig();drawTable();drawAsk();drawButtons()}
  function pick(v){
    var s=steps[k];
    if(v!==s.u){
      var d=s.before[v];
      miss(d===null?esc(v)+" has no known route yet (∞), so it cannot be next."
        :d===s.before[s.u]?esc(v)+" ties for the smallest distance, but ties are taken in alphabetical order."
        :esc(v)+" has distance "+d+", but another unvisited vertex is closer to "+esc(q.source)+".");
      return;
    }
    say("ok","Yes: visit "+esc(v)+" at distance "+s.before[v]+".");
    advanceFromPick();
  }
  function advanceFromPick(){
    var s=steps[k];
    if(s.seen.length===total){finish();return}
    newPhase("relax");
  }
  /* a graph with unreachable vertices has fewer steps than vertices */
  function nextStep(){k++;if(k<steps.length)newPhase("pick");else finish()}
  function check(){
    var s=steps[k],bad=[],unread=[];
    Object.keys(inputs).forEach(function(v){
      var inp=inputs[v],raw=inp.value.trim().toLowerCase(),val;
      inp.classList.remove("bad","good");inp.removeAttribute("aria-invalid");
      if(raw===""||raw==="∞"||raw==="inf")val=null;
      else if(/^-?\d+$/.test(raw))val=+raw;
      else{unread.push(v);inp.classList.add("bad");return}
      if(val===s.after[v]){inp.classList.add("good");return}
      inp.classList.add("bad");inp.setAttribute("aria-invalid","true");
      var x=s.via.filter(function(y){return y.v===v}),old=s.before[v],why;
      if(!x.length)why="there is no edge "+s.u+"→"+v+", so "+v+" keeps "+show(old)+".";
      else{
        x=x.reduce(function(a,b){return b.sum<a.sum?b:a});
        if(val===x.w&&x.w!==x.sum)why=val+" is only the weight of "+s.u+"→"+v+". Add the distance of "+s.u+" first.";
        else if(x.better&&val===old)why=v+" can improve: compare "+show(old)+" with the route through "+s.u+".";
        else if(!x.better&&val===x.sum)why="the route through "+s.u+" is not smaller than "+show(old)+", so keep the old value.";
        else why="add the distance of "+s.u+" to the weight of "+s.u+"→"+v+", then keep the smaller of that and "+show(old)+".";
      }
      bad.push("<b>"+esc(v)+"</b>: "+esc(why));
    });
    if(unread.length){say("skip","Type a whole number for "+esc(unread.join(", "))+", or leave the box empty for ∞. This is not counted.");return}
    if(bad.length){miss("Not yet.<br>"+bad.join("<br>"));return}
    say("ok","Step correct.");nextStep();
  }
  function drawAsk(){
    ask.innerHTML="";inputs={};checkBtn=null;if(done)return;
    var s=steps[k],n=steps.length;
    if(phase==="pick"){
      ask.appendChild(el("p","tr-q","<b>Step "+(k+1)+" of "+n+".</b> Which vertex does Dijkstra visit next?"));
      var row=el("div","tr-pick");
      g.nodes.filter(function(v){return s.seen.indexOf(v)<0||v===s.u}).forEach(function(v){row.appendChild(button(v,"btn ghost",function(){pick(v)}))});
      ask.appendChild(row);
    }else{
      ask.appendChild(el("p","tr-q","<b>Step "+(k+1)+" of "+n+".</b> You visit <b>"+esc(s.u)+"</b> (distance "+s.before[s.u]+"). Update the distances. Change only the ones that improve; an empty box means ∞."));
      var grid=el("div","tr-grid");
      g.nodes.filter(function(v){return s.seen.indexOf(v)<0}).forEach(function(v){
        var lab=el("label",null,"<span>"+esc(v)+"</span>"),inp=el("input","field");
        inp.type="text";inp.inputMode="numeric";inp.autocomplete="off";inp.placeholder="∞";inp.value=s.before[v]===null?"":s.before[v];
        inp.setAttribute("aria-label","Distance of "+v);inp.onkeydown=function(e){if(e.key==="Enter"){e.preventDefault();check()}};
        lab.appendChild(inp);grid.appendChild(lab);inputs[v]=inp;
      });
      ask.appendChild(grid);
    }
  }
  function drawButtons(){
    qa.innerHTML="";
    if(done){qa.appendChild(button("Try it again","btn ghost",reset));return}
    if(phase==="relax"){checkBtn=button("Check this step","btn",check);qa.appendChild(checkBtn)}
    var h=button(hintAt?"Another hint":"Need a hint?","btn ghost",giveHint);if(hintAt>=2)h.disabled=true;qa.appendChild(h);
    qa.appendChild(button("Show this step","btn ghost",showStep));
    qa.appendChild(button("I give up, show me","btn ghost",function(){card.reveal()}));
  }
  function explainStep(s){
    var ups=s.via.filter(function(x){return x.better}).map(function(x){return x.v+" becomes "+x.sum});
    return "Visit "+s.u+" ("+s.before[s.u]+"). "+(ups.length?ups.join(", ")+".":"Nothing improves.");
  }
  function showStep(){
    var s=steps[k];shown++;record(false,"gave-up");
    if(phase==="pick"){say("skip","Next is <b>"+esc(s.u)+"</b>, the smallest unvisited distance ("+s.before[s.u]+").");advanceFromPick()}
    else{say("skip",esc(explainStep(s)));nextStep()}
  }
  function summary(){return "Order: <b>"+steps.map(function(s){return esc(s.u)}).join(", ")+"</b>. Distances: "+g.nodes.map(function(v){return esc(v)+" = "+show(steps[steps.length-1].after[v])}).join(", ")+"."}
  function end(){done=true;phase="done";hz.innerHTML="";drawFig();drawTable();drawAsk();drawButtons()}
  function finish(){
    end();
    var ok=!wrong&&!shown;record(ok,ok?(hints?"Unsure":"none"):(shown?"gave-up":"none"));
    card.classList.add(ok?"ok":"bad");
    var how=ok?(hints?"Trace complete, using "+hints+" hint"+(hints===1?"":"s")+". It is listed under Mistakes as not yet secure.":"Trace complete with no mistakes and no hints.")
      :"Trace complete, with "+wrong+" wrong check"+(wrong===1?"":"s")+" and "+shown+" step"+(shown===1?"":"s")+" shown. It is listed under Mistakes, so you can retry it later.";
    say(ok?"ok":"skip",how+"<br>"+summary());
    tell(ok);
  }
  function reset(){
    k=0;wrong=0;hints=0;shown=0;done=false;recorded=false;card.classList.remove("ok","bad");res.innerHTML="";card._peeked=false;say("","");newPhase("pick");
  }

  card.reveal=function(){
    if(done)return;record(false,"gave-up");end();card.classList.add("bad");
    say("skip","Shown without finishing. It counts as a miss and is listed under Mistakes, so you can retry it later.<br>"+summary());
    res.innerHTML='<div class="sol"><h4>Step by step</h4><ol>'+steps.map(function(s){return "<li>"+esc(explainStep(s))+"</li>"}).join("")+"</ol></div>";
    tell(false);
  };
  card.peek=function(){
    if(done||card._peeked)return;card._peeked=true;
    res.innerHTML='<div class="verdict skip">Shown by Expand all. Not counted as an attempt.</div>'+tableHTML(rowsUpTo(steps.length))+"<p>"+summary()+"</p>";
  };
  card.grade=function(){};card.getResp=function(){return []};card.hasResp=function(){return false};card.getConf=function(){return null};
  card._keys={done:function(){return done},pick:function(){return false},submit:function(){if(done||!checkBtn||phase!=="relax")return false;check();return true}};

  reset();
  var prev=S.ans[q.id];
  if(prev&&opt.showPrev!==false)card.querySelector(".status").innerHTML=prev.ok?'<span class="pill ok">solved before'+(prev.conf==="Unsure"?", not yet secure":"")+"</span>":'<span class="pill bad">missed before</span>';
  return card;
};
})();
