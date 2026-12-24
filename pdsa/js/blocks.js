/* PDSA engine: content blocks, worked examples, trace steppers, question cards */
(function(){
var P=window.PDSA,esc=P.esc,el=P.el,md=P.md;
function prose(s){return '<div class="prose">'+md(s)+"</div>"}
P.prose=prose;
var CO={def:["Definition","D"],formula:["Formula","ƒ"],example:["Example","E"],warn:["Exam trap","!"],analogy:["Everyday analogy","≈"],remember:["Remember","R"],notice:["Notice that","i"],tip:["Exam tip","✓"],extra:["Extra, not asked in PYQs","+"]};
function table(head,rows,cls,numcols){
  var h="<div class='tw'><table class='"+(cls||"")+"'>";
  if(head&&head.length)h+="<thead><tr>"+head.map(function(c){return "<th>"+P.inline(c)+"</th>"}).join("")+"</tr></thead>";
  h+="<tbody>"+rows.map(function(r){var hl=r.hl;var cells=r.cells||r;return "<tr"+(hl?' class="hlrow"':"")+">"+cells.map(function(c){return "<td>"+P.inline(String(c))+"</td>"}).join("")+"</tr>"}).join("")+"</tbody></table></div>";
  return h;
}
P.tableHTML=table;
function codeBlock(b){
  var lines=String(b.code).replace(/\n$/,"").split("\n"),w=el("div","codeblk");
  var head='<div class="ch"><span>'+esc(b.title||"Python")+'</span><button class="cp" type="button">Copy</button></div>';
  var pre='<pre>'+lines.map(function(l,i){return '<div class="ln"><span class="n">'+(i+1)+'</span><span class="t">'+P.pyHL(l)+"</span></div>"}).join("")+"</pre>";
  var lex="";
  if(b.lex&&b.lex.length)lex='<div class="lex"><b>What each line does</b><ol>'+b.lex.map(function(x){return "<li><b>"+esc(x[0])+"</b><span>"+P.inline(x[1])+"</span></li>"}).join("")+"</ol></div>";
  w.innerHTML=head+pre+lex;
  w.querySelector(".cp").onclick=function(){try{navigator.clipboard.writeText(b.code).then(function(){P.toast("Copied")},function(){P.toast("Copy blocked here; select the text")})}catch(e){P.toast("Copy blocked here; select the text")}};
  return w;
}
function trace(b){
  var w=el("div","stepper"),rows=b.rows,n=rows.length;
  var h='<div class="sh"><b>'+esc(b.title||"Trace table")+"</b>";
  if(b.stepper!==false&&n>2)h+='<span class="cnt"></span><button class="btn sm ghost prev" type="button">Back</button><button class="btn sm next" type="button">Next step</button><button class="btn sm ghost all" type="button">Show all</button>';
  h+="</div>";
  var t="<div class='tw'><table class='trace'><thead><tr>"+b.head.map(function(c){return "<th>"+P.inline(c)+"</th>"}).join("")+"</tr></thead><tbody>";
  rows.forEach(function(r,i){var cells=r.cells||r;t+='<tr data-i="'+i+'"'+(r.hl?' class="hlrow"':"")+">"+cells.map(function(c,k){var last=(k===cells.length-1&&b.noteLast);return '<td'+(last?' class="note"':"")+">"+(last||/\*\*|\$/.test(c)?P.inline(String(c)):esc(String(c)))+"</td>"}).join("")+"</tr>"});
  t+="</tbody></table></div>";
  w.innerHTML=h+t+(b.foot?'<div style="padding:8px 14px;font-size:.9rem;border-top:1px solid var(--line)">'+md(b.foot)+"</div>":"");
  if(b.stepper!==false&&n>2){
    var shown=1,trs=P.$$("tbody tr",w),cnt=w.querySelector(".cnt");
    function upd(){trs.forEach(function(r,i){r.classList.toggle("future",i>=shown)});cnt.textContent="step "+shown+" of "+n}
    w.querySelector(".next").onclick=function(){if(shown<n)shown++;upd()};
    w.querySelector(".prev").onclick=function(){if(shown>1)shown--;upd()};
    w.querySelector(".all").onclick=function(){shown=n;upd()};
    upd();
  }
  return w;
}
function drawFig(b){
  if(b.graph)return P.graphSVG(b.graph);if(b.tree)return P.treeSVG(b.tree,b.opt);if(b.heap)return P.heapSVG(b.heap,b.opt);if(b.arr)return P.arrSVG(b.arr,b.opt);
  if(b.bar)return P.barSVG(b.bar);if(b.line)return P.lineSVG(b.line);if(b.timeline)return P.timelineSVG(b.timeline);if(b.scatter)return P.scatterSVG(b.scatter);if(b.rows)return P.rowsSVG({rows:b.rows,bw:b.bw});
  return b.svg||"";
}
function figSVG(b){
  var one=drawFig(b);
  if(one||!b.multi)return P.scrollFig(one);
  return '<div style="display:flex;flex-wrap:wrap;gap:12px;justify-content:center">'+b.multi.map(function(m){return '<div style="flex:1 1 240px;min-width:0">'+figSVG(m)+(m.cap?'<div style="font-size:.82rem;color:var(--mute)">'+P.inline(m.cap)+"</div>":"")+"</div>"}).join("")+"</div>";
}
P.figSVG=figSVG;
function fig(b){
  var f=el("figure","fig"),s="";
  s=figSVG(b);
  f.innerHTML=s+(b.caption?"<figcaption>"+P.inline(b.caption)+"</figcaption>":"")+(b.explain?'<div class="prose" style="text-align:left;margin-top:8px">'+md(b.explain)+"</div>":"");
  return f;
}
P.figHTML=function(b){return fig(b).outerHTML};

/* ---------- step-by-step visualizer stage ----------
   frame: {fig,text,metrics:[[label,value] x3],sync:strip|[strips], plus the marks read by P.stageLayout}
   strip: {type:"heap"|"arr"|"queue"|"stack"|"pq"|"table",label,items,act,done,tags,split}
   Old frames with only fig and text still work: telemetry and the heap array strip are derived. */
function deriveMetrics(f,i,n){
  var h=f.fig&&f.fig.heap;
  if(h){var hl=f.act||(f.fig.opt||{}).hl||[];
    return [["Current operation",i===0?"Start":hl.length>1?"Compare / swap":hl.length?"Check index "+hl[0]:"Done"],["Heap size",String(h.length)],["Root",h.length?String(h[0]):"empty"]]}
  return [["Current operation",i===0?"Start":i===n-1?"Result":"Step "+(i+1)],["Steps left",String(n-1-i)],["Progress",Math.round(100*(i+1)/n)+"%"]];
}
function deriveSync(f){
  var h=f.fig&&f.fig.heap;
  return h?{type:"heap",items:h,act:f.act||(f.fig.opt||{}).hl,done:f.done}:null;
}
function has(a,v){return !!a&&a.indexOf(v)>=0}
function stripHTML(s){
  var ty=s.type||"arr",idx=ty==="heap"||ty==="arr",items=s.items||[],
    label=s.label||{heap:"Array layout mapping [i]",arr:"Array",queue:"Queue (front first)",stack:"Stack (top last)",pq:"Priority queue (smallest first)",table:"Table"}[ty],h="";
  if(idx){
    h=items.map(function(v,i){
      var c=has(s.act,i)?" act":has(s.done,i)?" done":has(s.dim,i)?" dim":"",tag=s.tags&&s.tags[i];
      return (s.split===i?'<span class="vz-div" aria-hidden="true"></span>':"")+'<span class="vz-cell'+c+'"><i>['+i+']</i><b>'+esc(v)+"</b>"+(s.tags?'<em>'+(tag!=null?esc(tag):"&nbsp;")+"</em>":"")+"</span>"}).join("")+(s.split===items.length?'<span class="vz-div" aria-hidden="true"></span>':"");
  }else if(ty==="table"){
    h=items.map(function(p){return '<span class="vz-kv'+(has(s.act,p[0])?" act":has(s.done,p[0])?" done":"")+'"><i>'+esc(p[0])+"</i><b>"+esc(p[1])+"</b></span>"}).join("");
  }else{
    h=items.map(function(v,i){return '<span class="vz-chip'+(has(s.act,i)?" act":has(s.done,i)?" done":"")+'">'+esc(v)+"</span>"}).join("");
  }
  if(!items.length)h='<span class="vz-empty">empty</span>';
  return '<div class="vz-strip-row vz-'+ty+'"><div class="vz-strip-l">'+esc(label)+(s.split!=null?'<span>'+esc(s.splitLabel||"heap | sorted")+"</span>":"")+'</div><div class="vz-items">'+h+"</div></div>";
}
function frames(b){
  var w=el("div","stepper vz"),n=b.frames.length,i=0,timer=null,title=b.title||"Step through it";
  w.tabIndex=0;w.setAttribute("role","group");w.setAttribute("aria-label",title+". Left and right arrow keys move between steps.");
  w.innerHTML='<div class="vz-head"><span class="vz-badge"></span><b>'+P.inline(title)+'</b><button class="vz-play" type="button">Play</button></div>'+
    '<div class="vz-canvas"></div><div class="vz-metrics vz-stack"></div><div class="vz-say vz-stack prose"></div><div class="vz-sync vz-stack"></div><div class="vz-sr" aria-live="polite"></div>'+
    '<div class="vz-bar-ctl"><input class="vz-range" type="range" min="1" max="'+n+'" step="1" value="1" aria-label="Timeline: choose a step"><span class="vz-count"></span>'+
    '<div class="vz-btns"><button class="btn sm ghost vz-prev" type="button" aria-label="Previous step">&lt;</button><button class="btn sm vz-next" type="button">Next</button>'+
    '<button class="vz-reset" type="button" aria-label="Reset to the first step" title="Reset"><svg viewBox="0 0 24 24" aria-hidden="true"><path d="M4 12a8 8 0 1 0 2.4-5.7M4 4v4.5h4.5"/></svg></button></div></div>';
  function q(c){return w.querySelector(c)}
  var canvas=q(".vz-canvas"),say=q(".vz-say"),met=q(".vz-metrics"),sync=q(".vz-sync"),range=q(".vz-range"),play=q(".vz-play"),prev=q(".vz-prev"),next=q(".vz-next"),reset=q(".vz-reset");
  /* one canvas size for all steps, so the controls do not jump while stepping */
  var toks=P.stageTokens(b.frames),lay=b.frames.map(function(f,k){return P.stageLayout(f,toks[k])}),W=300,H=0,motion=window.VizMotion.create(),drawn=-1;
  lay.forEach(function(o){if(o){W=Math.max(W,o.w);H=Math.max(H,o.h)}});
  /* telemetry, narration and strips of every step share one grid cell, so each area is as tall as its longest step */
  var strips=b.frames.map(function(f){var st=f.sync||deriveSync(f);return st?[].concat(st):[]});
  met.innerHTML=b.frames.map(function(f,k){return '<div class="vz-m">'+(f.metrics||deriveMetrics(f,k,n)).map(function(m){return '<div><span>'+esc(m[0])+"</span><b>"+esc(m[1])+"</b></div>"}).join("")+"</div>"}).join("");
  say.innerHTML=b.frames.map(function(f){return "<div>"+md(f.text||"")+"</div>"}).join("");P.math(say);
  sync.innerHTML=strips.map(function(st){return '<div class="vz-strips">'+st.map(stripHTML).join("")+"</div>"}).join("");
  sync.hidden=!strips.some(function(st){return st.length});
  function show(box){for(var k=0;k<box.children.length;k++){box.children[k].classList.toggle("on",k===i);box.children[k].setAttribute("aria-hidden",k===i?"false":"true")}}
  /* strip cells that are highlighted now and were not (or showed something else) on the step just left */
  function fresh(was){
    var now=sync.children[i],old=was>=0&&sync.children[was],out=[];if(!now||!old)return out;
    var oldRows=P.$$(".vz-strip-row",old);
    P.$$(".vz-strip-row",now).forEach(function(row,r){
      var before=oldRows[r]?P.$$(".vz-items>span",oldRows[r]):[];
      P.$$(".vz-items>span",row).forEach(function(c,j){
        if(!/\b(act|done)\b/.test(c.className))return;
        var p=before[j];if(!p||p.className!==c.className||p.textContent!==c.textContent)out.push(c);
      });
    });
    return out;
  }
  function draw(instant){
    var f=b.frames[i],o=lay[i],had=document.activeElement,was=drawn;drawn=i;
    show(met);show(say);show(sync);
    motion.step(canvas,function(){
      canvas.innerHTML=o?P.stageSVG(o,W,H):(f.fig?figSVG(f.fig):"");
      canvas.hidden=!canvas.innerHTML;
    },instant||was===i||was<0,function(){return fresh(was)});
    if(w.isConnected)q(".vz-sr").textContent="Step "+(i+1)+". "+say.children[i].textContent;
    q(".vz-badge").textContent="Step "+(i+1)+" of "+n;q(".vz-count").textContent=(i+1)+" / "+n;
    range.value=i+1;range.setAttribute("aria-valuetext","Step "+(i+1)+" of "+n);
    prev.disabled=i===0;next.disabled=i===n-1;
    if((had===prev&&prev.disabled)||(had===next&&next.disabled))w.focus({preventScroll:true});
  }
  function stop(){if(timer){clearInterval(timer);timer=null;play.textContent="Play"}}
  function go(k,instant){stop();i=Math.max(0,Math.min(n-1,k));draw(instant)}
  next.onclick=function(){go(i+1)};prev.onclick=function(){go(i-1)};reset.onclick=function(){go(0)};
  /* scrubbing the timeline snaps at once; buttons, arrow keys and Play glide */
  range.oninput=function(){go(Number(range.value)-1,true)};
  w.addEventListener("keydown",function(e){
    if(e.altKey||e.ctrlKey||e.metaKey||e.target===range)return;
    if(e.key==="ArrowRight"){e.preventDefault();go(i+1)}else if(e.key==="ArrowLeft"){e.preventDefault();go(i-1)}
  });
  play.onclick=function(){if(timer){stop();return}if(i>=n-1)i=0;play.textContent="Pause";draw();
    timer=setInterval(function(){if(!w.isConnected){stop();return}if(i<n-1){i++;draw()}else stop()},b.ms||1700)};
  draw();return w;
}
function example(b){
  var w=el("div","ex"),lv=b.level||"simple",labels={simple:"Simple",mid:"Exam level",exam:"Exam level",hard:"Tricky",tricky:"Tricky"};
  var cls=lv==="exam"?"mid":lv==="tricky"?"hard":lv;
  var h='<div class="eh"><span class="lv '+cls+'">'+labels[lv]+"</span>"+P.inline(b.title||"Worked example")+'</div><div class="eb">';
  function row(k,v){return v?'<div class="row"><b>'+k+"</b><div class='prose'>"+md(v)+"</div></div>":""}
  h+=row("Problem",b.problem)+row("What is asked",b.asked)+row("Idea",b.idea);
  h+='<div data-slot="fig"></div>';
  if(b.steps)h+='<div class="row"><b>Steps</b><div class="prose"><ol>'+b.steps.map(function(s){return "<li>"+P.inline(s)+"</li>"}).join("")+"</ol></div></div>";
  h+='<div data-slot="trace"></div>';
  if(b.ans)h+='<div class="row"><b>Answer</b><div><span class="ans">'+P.inline(b.ans)+"</span></div></div>";
  h+=row("Common mistake",b.mistake)+"</div>";
  w.innerHTML=h;
  if(b.fig)w.querySelector('[data-slot=fig]').replaceWith(fig(b.fig));
  if(b.trace)w.querySelector('[data-slot=trace]').replaceWith(trace(b.trace));
  return w;
}
P.block=function(b,ctx){
  var e;
  switch(b.t){
    case "p": e=el("div","prose",md(b.md));break;
    case "co": e=el("div","co "+(b.kind||"def"),'<div class="ic">'+(CO[b.kind||"def"][1])+'</div><div><div class="ti">'+esc(b.title||CO[b.kind||"def"][0])+'</div><div class="bd prose">'+md(b.md)+"</div></div>");break;
    case "code": e=codeBlock(b);break;
    case "table": e=el("div",null,table(b.head,b.rows,b.cls));break;
    case "trace": e=trace(b);break;
    case "ex": e=example(b);break;
    case "fig": e=fig(b);break;
    case "frames": e=frames(b);break;
    case "widget": e=el("div","wd",'<div class="wh"><span>Try it</span>'+esc(b.title||b.name)+'</div><div class="wb"></div>');
      var fn=P.widgets[b.name];if(fn)fn(e.querySelector(".wb"),b.props||{});else e.querySelector(".wb").textContent="Widget not available: "+b.name;break;
    case "compare": e=el("div",null,'<div class="prose"><h4>'+P.inline(b.title||"Compare")+"</h4></div>"+table(b.head,b.rows));break;
    case "cols": e=el("div","grid g2");b.items.forEach(function(it){e.appendChild(P.block(it,ctx))});break;
    case "back": e=el("details","diag",'<summary>Explain it back<small>say your answer, then open</small></summary><div class="prose"><p><b>'+P.inline(b.q)+'</b></p></div><details><summary>Compare with a model answer</summary><div class="prose">'+md(b.a)+"</div></details>");e.open=true;break;
    default: e=el("div");
  }
  if(ctx&&ctx.where&&P.marks)P.marks.block(e,b,ctx.where);
  P.math(e);return e;
};
P.blocks=function(list,ctx){var f=document.createDocumentFragment();(list||[]).forEach(function(b){f.appendChild(P.block(b,ctx))});return f};

/* ---------- question card ---------- */
/* a follow-up variation stays closed; when it is written as "question? answer", the question shows first */
function transferHTML(t){
  var m=String(t).match(/^([^?]*\?)\s+(\S[\s\S]*)$/);
  if(m&&(m[1].split("$").length%2===0||m[1].split("`").length%2===0))m=null;
  return '<details><summary>'+(m?"Try this twist: "+P.inline(m[1]):"Show a variation of this question and its answer")+"</summary>"+prose(m?m[2]:t)+"</details>";
}
/* a solution read top to bottom: numbered "Step n — ..." headings; the method step is filled in by the card */
function solHTML(q){
  var s=q.sol||{},h='<div class="sol">',n=0;
  function head(t){return '<h4><b>Step '+(++n)+" — "+t+"</b></h4>"}
  function sec(t,body){return body?'<section class="step">'+head(t)+body+"</section>":""}
  var tg=function(x){return x?'<span class="tag '+x+'">['+x+"]</span>":""};
  h+=sec("What is asked, what is given, clue words",s.asked&&prose(s.asked));
  h+=sec("The governing idea and why it applies",s.idea&&prose(s.idea));
  h+='<section class="step">'+head("Best exam method, worked fully")+'<div data-slot="method"></div></section>';
  if(s.opts){
    var ks=P.isNum(q)?[]:q.key,ok=function(i){return ks.indexOf(i)>=0};
    h+=sec("Every option explained",q.options.map(function(o,i){var L=P.letters[i];return '<div class="optnote '+(ok(i)?"t":"f")+'"><b>'+L+"</b><div class='prose'>"+md((s.opts[L]||s.opts[i]||""))+"</div></div>"}).join(""));
  }
  h+=sec("Other valid methods",s.other&&prose(s.other));
  h+=sec("Trap and recognition rule",(s.trap||s.rule)&&prose([s.trap&&"**Trap:** "+s.trap,s.rule&&"**Recognition rule:** "+s.rule].filter(Boolean).join("\n\n")));
  if(s.transfer)h+=transferHTML(s.transfer);
  if(q.tag)h+='<p style="font-size:.8rem;color:var(--mute)">Key source: '+tg(q.tag)+"</p>";
  h+="</div>";
  return h;
}
/* a paragraph that holds only a formula is set apart and centred */
function centreMaths(root){
  P.$$(".sol .prose p",root).forEach(function(p){
    var k=p.firstElementChild;if(!k||p.children.length!==1||!/katex/.test(k.className))return;
    if([].every.call(p.childNodes,function(c){return c===k||!c.textContent.replace(/[\s.,;]/g,"")}))p.classList.add("eqline");
  });
}
/* the solution beside its visualiser: Split, Steps or Visual on a wide card; one column on a narrow one */
function splitView(sol,vis){
  var w=el("div","solx");w.dataset.view="split";
  var bar=el("div","solx-bar");bar.setAttribute("role","group");bar.setAttribute("aria-label","Solution view");
  [["split","Split"],["steps","Steps"],["visual","Visual"]].forEach(function(o,i){var b=el("button","chip"+(i?"":" on"),o[1]);b.type="button";b.dataset.view=o[0];b.setAttribute("aria-pressed",!i);
    b.onclick=function(){w.dataset.view=o[0];P.$$("button",bar).forEach(function(x){var on=x===b;x.classList.toggle("on",on);x.setAttribute("aria-pressed",on)})};bar.appendChild(b)});
  var grid=el("div","solx-grid"),side=el("div","solx-vis");side.appendChild(vis);grid.appendChild(sol);grid.appendChild(side);w.appendChild(bar);w.appendChild(grid);return w;
}
function optBody(o){
  if(typeof o==="string")return md(o);
  var h=o.md?md(o.md):"";
  if(o.tree)h+=P.treeSVG(o.tree,{dx:34,dy:48,alt:o.alt||"tree option"});
  if(o.table)h+=table(o.table.head,o.table.rows);
  return h;
}
P.qcard=function(q,opt){
  if(q.type==="TRACE")return P.traceCard(q,opt);
  if(q.type==="STEPS")return P.drillCard(q,opt);
  opt=opt||{};var S=P.load(),card=el("div","qcard"),sel=[],conf=null,done=false,hints=0,tried=false,hb=null;
  var multi=q.type==="MSQ",isnum=P.isNum(q);
  var label=q.exam?esc(q.exam)+(q.qno?" · Q"+esc(q.qno):""):(q.label?esc(q.label):q.concept?esc(q.concept):"Practice");
  var head='<div class="qh"><b>'+label+"</b>"+(q.id?'<span class="qid" title="Question id">id '+esc(q.id)+"</span>":"")+(q.marks!=null?'<span class="pill">'+q.marks+" mark"+(q.marks==1?"":"s")+"</span>":"")+'<span class="pill">'+esc(q.type||"MCQ")+"</span>"+(q.tag&&q.tag!=="SRC"?'<span class="tag '+esc(q.tag)+'">['+esc(q.tag)+"]</span>":(q.pyq?'<span class="tag">[SRC]</span>':""))+(q.diff?'<span class="pill">'+esc(q.diff)+"</span>":"")+'<span class="push status"></span></div>';
  var b='<div class="qb"><div class="stem">'+md(q.stem)+"</div><div data-slot='extra'></div><div data-slot='ans'></div><div data-slot='hints'></div><div data-slot='conf'></div><div class='qa'></div><div data-slot='res'></div></div>";
  card.innerHTML=head+b;
  if(q.pyq&&P.marks)P.marks.card(card,q);
  var extra=card.querySelector("[data-slot=extra]");
  if(q.table)extra.appendChild(el("div",null,table(q.table.head,q.table.rows)));
  if(q.code)extra.appendChild(codeBlock({code:q.code,title:q.codeTitle||"Code from the question"}));
  if(q.fig)extra.appendChild(fig(q.fig));
  if(q.figNote)extra.appendChild(el("p","note",'<span style="font-size:.84rem;color:var(--mute)">'+P.inline(q.figNote)+"</span>"));
  if(q.flag)extra.appendChild(el("div","flagbox","<b>[FLAG]</b> "+P.inline(q.flag)));
  var ans=card.querySelector("[data-slot=ans]"),optEls=[],inp=null,order=(q.options||[]).map(function(_,i){return i});
  if(isnum){ans.innerHTML='<div class="numin"><input type="text" inputmode="decimal" aria-label="Your numeric answer" placeholder="your answer"></div>';inp=ans.querySelector("input")}
  else{
    var ol=el("div","opts");
    /* lesson, practice and test options are shown in random order; past questions keep the paper order */
    if(!q.pyq&&!q.sol&&q.shuffle!==false&&q.type!=="TF")for(var s=order.length-1;s>0;s--){var j=Math.floor(Math.random()*(s+1)),x=order[s];order[s]=order[j];order[j]=x}
    order.forEach(function(i,pos){var o=q.options[i];
      var d=el("div","opt"+(multi?" msq":""),'<span class="k2">'+P.letters[pos]+'</span><div class="ot">'+optBody(o)+"</div>");
      d.setAttribute("role",multi?"checkbox":"radio");d.tabIndex=0;
      function pick(){if(done)return;
        if(multi){var k=sel.indexOf(i);if(k>=0)sel.splice(k,1);else sel.push(i);d.classList.toggle("sel")}
        else{sel=[i];optEls.forEach(function(x){x.classList.remove("sel")});d.classList.add("sel")}
        d.setAttribute("aria-checked",d.classList.contains("sel"))}
      d.onclick=pick;d.onkeydown=function(e){if(e.key===" "||e.key==="Enter"){e.preventDefault();pick()}};
      ol.appendChild(d);optEls[i]=d;
    });
    ans.appendChild(ol);if(multi)ans.insertAdjacentHTML("afterbegin",'<div style="font-size:.84rem;color:var(--mute)">Select all that apply.</div>');
  }
  var cf=card.querySelector("[data-slot=conf]");
  if(!opt.noConf){cf.innerHTML='<div class="conf">How sure are you? '+["Sure","Unsure","Guess"].map(function(c){return '<button type="button" data-c="'+c+'">'+c+"</button>"}).join("")+"</div>";
    P.$$("button",cf).forEach(function(bt){bt.onclick=function(){conf=bt.dataset.c;P.$$("button",cf).forEach(function(x){x.classList.toggle("on",x===bt)})}})}
  var qa=card.querySelector(".qa"),res=card.querySelector("[data-slot=res]"),hz=card.querySelector("[data-slot=hints]");
  card.getResp=function(){return isnum?inp.value.trim():sel.slice()};
  card.hasResp=function(){var r=card.getResp();return isnum?r!=="":r.length>0};
  card.getConf=function(){return conf};
  function showSolution(kind,ok){
    var sh=el("div",null,solHTML(q));
    var m=sh.querySelector("[data-slot=method]");
    var s=q.sol||{},mb=el("div");
    mb.innerHTML=prose(s.method);
    if(s.fig)mb.appendChild(fig(s.fig));
    if(s.trace)mb.appendChild(trace(s.trace));
    if(s.code)mb.appendChild(codeBlock({code:s.code,title:"Check by running it",lex:s.lex}));
    m.replaceWith(mb);
    /* step-by-step run of this past question (js/data/pyq-viz.js): built only here, so it never shows before the answer */
    var pv=P.pyqViz&&P.pyqViz[q.id];
    if(pv){card.classList.add("has-viz");res.appendChild(splitView(sh.firstChild,frames(pv)))}else res.appendChild(sh);
    res.appendChild(finalAnswer());
    P.math(res);centreMaths(res);
  }
  function finalAnswer(){
    var body;
    if(isnum)body='<span class="ans">'+esc(keyText())+"</span>";
    else body=q.key.map(function(i){return order.indexOf(i)}).sort().map(function(p){return '<div class="final-o"><span class="ans">'+P.letters[p]+"</span><div>"+optBody(q.options[order[p]])+"</div></div>"}).join("");
    if(q.alsoKey||(q.num&&q.num.also))body+="<small>Both answers are accepted for this question. See the [FLAG] note.</small>";
    return el("div","final","<b>Final Answer</b><div>"+body+"</div>");
  }
  function keyText(){return isnum?P.keyText(q):q.key.map(function(i){return order.indexOf(i)}).sort().map(function(p){return P.letters[p]}).join(", ")}
  function showSimple(){
    var h='<div class="sol"><h4>Why</h4>'+prose(q.explain||"");
    if(q.why&&!isnum){var ks=q.key;h+="<h4>Every option</h4>"+order.map(function(i,pos){var L=P.letters[pos],orig=P.letters[i];return '<div class="optnote '+(ks.indexOf(i)>=0?"t":"f")+'"><b>'+L+"</b><div class='prose'>"+md(q.why[orig]||"")+"</div></div>"}).join("")}
    if(q.fix)h+='<h4>If you got it wrong</h4>'+prose(q.fix);
    h+="</div>";var d=el("div",null,h);res.appendChild(d);P.math(d);
  }
  function record(ok){
    var rec=S.ans[q.id]||{n:0};rec.n=(rec.n||0)+1;rec.ok=ok;rec.conf=conf||(ok&&hints&&!q.pyq?"Unsure":"none");rec.t=Date.now();rec.topic=q.topicId;if(q.id)S.ans[q.id]=rec;
    if(ok)S.solved[q.id]=1;P.save();
  }
  /* Practice questions get one second try: the first wrong answer is recorded, then explained without giving the key. */
  function retry(){
    tried=true;record(false);
    var ks=isnum?[]:q.key;
    var why=isnum||!q.why?[]:order.map(function(i,pos){var w=q.why[P.letters[i]];return sel.indexOf(i)>=0&&ks.indexOf(i)<0&&w?"<li><b>"+P.letters[pos]+":</b> "+P.inline(w)+"</li>":""}).filter(Boolean);
    optEls.forEach(function(d,i){if(sel.indexOf(i)>=0&&(!multi||ks.indexOf(i)<0))d.classList.add("tried");d.classList.remove("sel");d.setAttribute("aria-checked","false")});
    sel=[];if(inp){inp.value="";inp.focus()}
    res.innerHTML='<div class="verdict bad">Not yet. Try once more before reading the answer.'+(why.length?"<ul>"+why.join("")+"</ul>":"")+"</div>";
    if(!why.length&&hb&&!hb.disabled)hb.click();
    P.math(res);
  }
  card.grade=function(canRetry){
    if(done)return;var resp=card.getResp(),ok=P.check(q,resp);
    if(canRetry===true&&!ok&&!tried&&!q.pyq&&!q.sol&&(isnum||optEls.length>2)){retry();return}
    done=true;
    card.classList.add(ok?"ok":"bad");
    if(!tried)record(ok);
    if(q.pyq&&window.nhTrack&&(!opt.mock||card.hasResp()))nhTrack("pyq_answered",{topic:q.topicId,qid:String(q.id),is_correct:!!ok,mode:opt.mock?"mock":null});
    optEls.forEach(function(d,i){var isKey=q.key&&((q.key.indexOf(i)>=0)||(ok&&sel.indexOf(i)>=0));d.classList.add("locked");d.classList.remove("sel");
      if(isKey)d.classList.add("right");else if(sel.indexOf(i)>=0)d.classList.add("wrong")});
    if(inp)inp.disabled=true;
    var msg=ok?(tried?"Right on the second try. It is still saved as a miss, so it is listed under Mistakes.":"Correct."):"Not quite. The accepted answer is "+keyText()+".";
    if(ok&&!tried&&conf&&conf!=="Sure")msg+=" You were not sure, so we mark this as not yet secure.";
    if(!ok&&conf==="Sure")msg+=" You were sure, so this is a dangerous misconception: read the explanation carefully.";
    res.innerHTML='<div class="verdict '+(ok?"ok":"bad")+'">'+msg+"</div>";
    if(q.alsoKey||(q.num&&q.num.also))res.innerHTML+='<div class="flagbox">Both answers are accepted for this question. See the [FLAG] note.</div>';
    qa.innerHTML="";cf.innerHTML="";
    if(q.sol)showSolution("graded",ok);else if(q.explain)showSimple();
    if(opt.onDone)opt.onDone(ok&&!tried,card);
  };
  card.reveal=function(){
    if(done)return;done=true;card.classList.add("bad");
    optEls.forEach(function(d,i){d.classList.add("locked");if(q.key&&q.key.indexOf(i)>=0)d.classList.add("right")});
    if(inp){inp.disabled=true}
    if(!tried){var rec=S.ans[q.id]||{n:0};rec.n=(rec.n||0)+1;rec.ok=false;rec.conf="gave-up";rec.t=Date.now();rec.topic=q.topicId;if(q.id)S.ans[q.id]=rec;P.save()}
    res.innerHTML='<div class="verdict skip">'+(tried?"Shown after one try":"Shown without an attempt")+'. The answer is '+esc(keyText())+". It counts as a miss and is listed under Mistakes, so you can retry it later.</div>";
    qa.innerHTML="";cf.innerHTML="";if(q.sol)showSolution("reveal",false);else if(q.explain)showSimple();
    if(opt.onDone)opt.onDone(false,card);
  };
  card._keys={done:function(){return done||card.classList.contains("ok")||card.classList.contains("bad")},pick:function(i){var d=optEls[order[i]];if(!d||d.classList.contains("locked"))return false;d.click();return true},submit:function(){return false}};
  if(opt.mock){card.querySelector(".qh .status").textContent="";return card}
  /* Expand all: show the solution without grading or recording an attempt; answering later still works */
  card.peek=function(){if(done||card._peeked)return;card._peeked=true;res.insertAdjacentHTML("beforeend",'<div class="verdict skip">Shown by Expand all. Not counted as an attempt. The answer is '+esc(keyText())+".</div>");if(q.sol)showSolution("peek",false);else if(q.explain)showSimple();P.math(res);
    optEls.forEach(function(d,i){if(q.key&&q.key.indexOf(i)>=0)d.classList.add("xp-key")})};
  var sub=el("button","btn","Submit");sub.type="button";
  sub.onclick=function(){if(!card.hasResp()){P.toast(isnum?"Type a number first":"Pick an answer first");return}card.grade(true)};
  qa.appendChild(sub);
  if(inp)inp.onkeydown=function(e){if(e.key==="Enter")sub.click()};
  card._keys.submit=function(){if(card._keys.done())return false;sub.click();return true};
  /* past questions take hints from their solution; checks carry their own */
  if((q.sol||q.hint)&&!opt.noHints){
    hb=el("button","btn ghost","Need a hint?");hb.type="button";
    hb.onclick=function(){
      var hs=[q.sol&&q.sol.clue||q.hint&&q.hint[0],q.sol&&q.sol.first||q.hint&&q.hint[1]].filter(Boolean);
      if(hints<hs.length){hz.insertAdjacentHTML("beforeend",'<div class="hint"><b>Hint '+(hints+1)+(hints?" (first move)":" (what to look for)")+":</b> "+P.inline(hs[hints])+"</div>");hints++;P.math(hz)}
      if(hints>=hs.length)hb.disabled=true;
    };
    qa.appendChild(hb);
    var gv=el("button","btn ghost","I give up, show me");gv.type="button";
    gv.onclick=function(){card.reveal()};qa.appendChild(gv);
  }
  if(window.NHWriting)qa.appendChild(NHWriting.pencil());
  var prev=S.ans[q.id];
  if(prev&&opt.showPrev!==false&&q.id){var st=card.querySelector(".status");st.innerHTML=prev.ok?'<span class="pill ok">solved before'+(prev.conf&&prev.conf!=="Sure"&&prev.conf!=="none"?", not yet secure":"")+"</span>":'<span class="pill bad">missed before</span>'}
  P.math(card);
  return card;
};
})();
