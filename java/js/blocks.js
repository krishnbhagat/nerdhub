/* Block renderers (core[] and deep[] of a section). Every string goes through renderRich/inline/esc. */
(function(){
"use strict";
var A=window.APP,esc=A.esc,el=A.el;
function rich(s,ctx){return A.renderRich(s,{seen:ctx&&ctx.seen})}
function inl(s,ctx){return A.inline(s,ctx&&ctx.seen)}
var CO={def:["Definition","D"],formula:["Formula","f"],example:["Example","E"],warn:["Trap","!"],analogy:["Analogy","≈"],remember:["Remember","R"],notice:["Notice that","i"],tip:["Exam tip","✓"],extra:["Extra, not asked in PYQs","+"],breaks:["When this breaks","✗"]};
/* the theme may draw its own pieces; logic keeps a plain fallback */
function hook(name){var f=A.flavour&&A.flavour[name];return typeof f==="function"?f:null}

/* "Step 2 — ..." header above each step. The step's own words are only moved, never changed: its short opening sentence
 * (or "Label:") joins the header line. Backticks and maths are skipped when looking for the end of that sentence. */
function stepParts(s){
  s=String(s);var inCode=false,inMath=false;
  if(/^\s*(\||```|[-*] |\d+\. )/.test(s))return ["",s];
  for(var i=0;i<s.length&&i<=96;i++){var c=s[i];
    if(c==="`")inCode=!inCode;else if(c==="$"&&!inCode)inMath=!inMath;
    else if(c==="\n")break;
    else if(!inCode&&!inMath&&/[.:?!]/.test(c)&&(i===s.length-1||/\s/.test(s[i+1]))&&!/(e\.g|i\.e|vs)\.$/.test(s.slice(0,i+1)))return [s.slice(0,i+1),s.slice(i+1).replace(/^\s+/,"")];
  }
  return ["",s];
}
A.stepParts=stepParts;
function stepHTML(s,k,ctx){
  var p=stepParts(s);
  return '<div class="step-h"><b>Step '+k+"</b>"+(p[0]?' <b aria-hidden="true">—</b> <span class="step-l">'+inl(p[0],ctx)+"</span>":"")+"</div>"+(p[1]?rich(p[1],ctx):"");
}
/* ---------- reveal-steps helper: steps shown one at a time, only after the student commits to an attempt ---------- */
function stepReveal(steps,ctx,opt){
  opt=opt||{};var w=el("div","sr-steps"),n=steps.length,shown=0;
  var gate=opt.gate!==false;
  w.innerHTML=(gate?'<div class="sr-gate"><p class="sr-ask">Try it on paper first. When you have an answer (or you are stuck), open the steps.</p><button class="btn sm" type="button" data-a="start">I have tried: show step 1</button></div>':"")
    +'<ol class="sr-list"></ol><div class="sr-ctl" hidden><span class="sr-cnt" aria-live="polite"></span><button class="btn sm" type="button" data-a="next">Next step</button><button class="btn sm ghost" type="button" data-a="all">Show all steps</button></div><div class="sr-after" hidden></div>';
  var list=w.querySelector(".sr-list"),ctl=w.querySelector(".sr-ctl"),after=w.querySelector(".sr-after");
  function show(k){
    while(shown<k&&shown<n){var li=el("li","",stepHTML(steps[shown],shown+1,ctx));list.appendChild(li);A.math(li);shown++}
    ctl.hidden=false;w.querySelector(".sr-cnt").textContent="Step "+shown+" of "+n;
    if(shown>=n){w.querySelector("[data-a=next]").hidden=true;w.querySelector("[data-a=all]").hidden=true;if(opt.after){after.hidden=false;after.innerHTML=opt.after;A.math(after)}if(opt.onDone)opt.onDone()}
  }
  w.addEventListener("click",function(e){var b=e.target.closest("[data-a]");if(!b)return;var a=b.dataset.a;
    if(a==="start"){b.closest(".sr-gate").remove();show(1)}else if(a==="next")show(shown+1);else if(a==="all")show(n)});
  if(!gate)show(1);
  w.showAll=function(){var g=w.querySelector(".sr-gate");if(g)g.remove();show(n)};
  return w;
}
A.stepReveal=stepReveal;

function codeBlock(b,ctx){
  var w=el("div","code-wrap");
  w.innerHTML=A.codeHTML(b.src||b.code||"",b.lang,{title:b.title||b.lang});
  if(b.lines&&b.lines.length)w.insertAdjacentHTML("beforeend",'<div class="code-lex"><b>What each line does</b><ol>'+b.lines.map(function(x){return '<li><span class="code-lex-n">line '+esc(x[0])+'</span><span>'+inl(x[1],ctx)+"</span></li>"}).join("")+"</ol></div>");
  return w;
}
function trace(b,ctx){
  var w=el("div","stepper"),rows=b.rows,n=rows.length,notes=b.notes;
  var cols=b.cols.concat(Array.isArray(notes)?["What happens"]:[]);
  var h='<div class="sh"><b>'+esc(b.title||"Trace table")+'</b><span class="cnt" aria-live="polite"></span><button class="btn sm ghost prev" type="button">Back</button><button class="btn sm next" type="button">Next row</button><button class="btn sm ghost all" type="button">Show all</button></div>';
  h+='<div class="tw"><table class="trace"><thead><tr>'+cols.map(function(c){return "<th>"+inl(c,ctx)+"</th>"}).join("")+"</tr></thead><tbody>";
  rows.forEach(function(r,i){h+='<tr data-i="'+i+'">'+r.map(function(c){return '<td class="mono">'+esc(c)+"</td>"}).join("")+(Array.isArray(notes)?'<td class="note">'+inl(notes[i]||"",ctx)+"</td>":"")+"</tr>"});
  h+="</tbody></table></div>"+(typeof notes==="string"?'<div class="trace-foot prose">'+rich(notes,ctx)+"</div>":"");
  w.innerHTML=h;
  var shown=1,trs=A.$$("tbody tr",w),cnt=w.querySelector(".cnt");
  function upd(){trs.forEach(function(r,i){r.classList.toggle("future",i>=shown)});cnt.textContent="row "+shown+" of "+n}
  w.querySelector(".next").onclick=function(){if(shown<n)shown++;upd()};
  w.querySelector(".prev").onclick=function(){if(shown>1)shown--;upd()};
  w.querySelector(".all").onclick=function(){shown=n;upd()};
  upd();return w;
}
function figInner(b){
  if(b.svg)return b.svg;              /* SVG written by the content author (trusted data file, fixed coordinates) */
  if(b.graph)return A.graphSVG(b.graph);
  if(b.line)return A.lineSVG(b.line);
  if(b.bar)return A.barSVG(b.bar);
  if(b.flow)return flowSVG(b.flow);
  return "";
}
A.figInner=figInner;
function fig(b,ctx){var f=el("figure","fig");f.innerHTML=figInner(b)+(b.caption?"<figcaption>"+inl(b.caption,ctx)+"</figcaption>":"");return f}
/* flowchart with fixed positions: nodes[{id,text,x,y,w,h,kind:start|step|decision|end}], edges[[from,to,label]] */
function flowSVG(o){
  var W=o.W||560,H=o.H||360,N={};o.nodes.forEach(function(n){N[n.id]=n});
  var s='<svg class="fig-svg flow" viewBox="0 0 '+W+" "+H+'" role="img" aria-label="'+esc(o.alt||"flowchart")+'"><defs><marker id="fa" viewBox="0 0 10 10" refX="9" refY="5" markerWidth="7" markerHeight="7" orient="auto"><path d="M0 0L10 5L0 10z" fill="var(--ink2)"/></marker></defs>';
  function box(n){var w=n.w||150,h=n.h||40;return {x:n.x-w/2,y:n.y-h/2,w:w,h:h}}
  function edgePt(n,tx,ty){var b=box(n),cx=n.x,cy=n.y,dx=tx-cx,dy=ty-cy;if(!dx&&!dy)return [cx,cy];var sx=Math.abs(dx)>1e-9?(b.w/2)/Math.abs(dx):1e9,sy=Math.abs(dy)>1e-9?(b.h/2)/Math.abs(dy):1e9,k=Math.min(sx,sy);return [cx+dx*k,cy+dy*k]}
  (o.edges||[]).forEach(function(e){var a=N[e[0]],b=N[e[1]];if(!a||!b)return;var p=edgePt(a,b.x,b.y),q=edgePt(b,a.x,a.y);
    s+='<line x1="'+p[0]+'" y1="'+p[1]+'" x2="'+q[0]+'" y2="'+q[1]+'" stroke="var(--ink2)" stroke-width="1.6" marker-end="url(#fa)"/>';
    if(e[2])s+='<text x="'+((p[0]+q[0])/2+6)+'" y="'+((p[1]+q[1])/2-4)+'" font-size="11" fill="var(--mute)">'+esc(e[2])+"</text>"});
  o.nodes.forEach(function(n){var b=box(n),k=n.kind||"step";
    if(k==="decision")s+='<polygon points="'+n.x+","+b.y+" "+(b.x+b.w)+","+n.y+" "+n.x+","+(b.y+b.h)+" "+b.x+","+n.y+'" fill="var(--frontier-soft)" stroke="var(--frontier)" stroke-width="1.6"/>';
    else s+='<rect x="'+b.x+'" y="'+b.y+'" width="'+b.w+'" height="'+b.h+'" rx="'+(k==="start"||k==="end"?b.h/2:6)+'" fill="'+(k==="end"?"var(--visited-soft)":"var(--card)")+'" stroke="'+(k==="end"?"var(--visited)":"var(--ink2)")+'" stroke-width="1.6"/>';
    String(n.text).split("\n").forEach(function(t,i,arr){s+='<text x="'+n.x+'" y="'+(n.y+4+(i-(arr.length-1)/2)*14)+'" text-anchor="middle" font-size="12" fill="var(--ink)">'+esc(t)+"</text>"})});
  return s+"</svg>";
}
A.flowSVG=flowSVG;
/* stack and heap: state.mem{stack:[{frame,vars:{name:value|"->id"}}], heap:[{id,cls,fields:{}}]}.
 * The text outline is always in the page (phones and screen readers); the theme draws the picture for wide screens. */
function memValue(v){var s=String(v);return s.indexOf("->")===0?'<span class="mem-ref">→ '+esc(s.slice(2))+"</span>":"<code>"+esc(s)+"</code>"}
function memOutline(m){
  function rows(o){var k=Object.keys(o||{});return k.length?"<ul>"+k.map(function(n){return "<li><b>"+esc(n)+"</b> = "+memValue(o[n])+"</li>"}).join("")+"</ul>":""}
  return '<div class="mem-outline"><div class="mem-col mem-stack"><h5>Stack</h5><ul>'+(m.stack||[]).map(function(f){return "<li><b>"+esc(f.frame)+"</b>"+rows(f.vars)+"</li>"}).join("")+'</ul></div><div class="mem-col mem-heap"><h5>Heap</h5><ul>'
    +((m.heap||[]).map(function(o){return "<li><b>"+esc(o.id)+"</b>: "+esc(o.cls)+rows(o.fields)+"</li>"}).join("")||"<li>no objects</li>")+"</ul></div></div>";
}
function memHTML(m){var d=A.drawCanvas({kind:"stackHeap",stack:m.stack,heap:m.heap});
  return '<div class="mem has-svg"><div class="mem-pic"><svg viewBox="0 0 '+d.W+" "+d.h+'" role="img" aria-label="'+esc(d.text.join(". "))+'">'+d.defs+d.body+"</svg></div>"+memOutline(m)+"</div>"}
A.memHTML=memHTML;
function stateHTML(st,ctx){
  if(st==null)return "";
  if(typeof st==="string")return '<div class="prose">'+rich(st,ctx)+"</div>";
  var h="";
  if(st.code!=null){var lg=st.lang||A.guessLang(String(st.code));
    h+='<div class="cb" data-lang="'+esc(lg)+'"><pre class="cb-pre"><code>'+A.codeLines(st.code,lg,{hl:st.hl||[]})+"</code></pre></div>"}
  if(st.table)h+=A.tableHTML(st.table.head,st.table.rows,"",ctx&&ctx.seen);
  if(st.vars)h+='<div class="pl-vars">'+Object.keys(st.vars).map(function(k){return '<span><b>'+esc(k)+"</b> = <code>"+esc(st.vars[k])+"</code></span>"}).join("")+"</div>";
  if(st.mem)h+=memHTML(st.mem);
  if(st.out!=null)h+='<div class="pl-out"><b>Output</b><pre>'+esc(st.out)+"</pre></div>";
  if(st.svg||st.graph||st.flow||st.line)h+='<div class="fig">'+figInner(st)+"</div>";
  if(st.text)h+='<div class="prose">'+rich(st.text,ctx)+"</div>";
  return h;
}
A.stateHTML=stateHTML;
/* ---------- Synchronized Visualizer Stage ----------
 * Canvas presets are drawn 360 units wide, so their text stays readable on a phone. Every element has an id; a frame's
 * active[] highlights those ids (on the canvas and in the synced strip) and actionEdge joins two of them with a dashed
 * connector. Each drawer returns {W, h, body, anchors, text[]}; colours come from the theme's .vs-* classes.
 * Groups marked data-viz-* keep their identity between steps; js/motion.js reads the marks to animate the change. */
var CW=360;
function clip(s,n){s=String(s);return s.length>n?s.slice(0,n-1)+"…":s}
function wrapText(s,n){var out=[],cur="";String(s).split(" ").forEach(function(w){while(w.length>n){if(cur){out.push(cur);cur=""}out.push(w.slice(0,n));w=w.slice(n)}if((cur+" "+w).trim().length>n){out.push(cur);cur=w}else cur=(cur+" "+w).trim()});if(cur)out.push(cur);return out}
function surface(active){
  var s={body:"",over:"",anchors:{},text:[],on:function(id){return (active||[]).indexOf(id)>=0}};
  s.rect=function(cls,x,y,w,h){s.body+='<rect class="'+cls+'" x="'+x+'" y="'+y+'" width="'+w+'" height="'+h+'" rx="2"/>'};
  s.txt=function(cls,x,y,t,anchor){s.body+='<text class="'+cls+'" x="'+x+'" y="'+y+'"'+(anchor?' text-anchor="'+anchor+'"':"")+">"+esc(t)+"</text>"};
  s.at=function(id,x,y,w,h){s.anchors[id]={x:x,y:y,w:w,h:h}};
  s.open=function(key,marks){s.body+='<g data-viz-id="'+esc(key)+'"'+(marks?" "+marks:"")+">"};
  s.close=function(){s.body+="</g>"};
  /* the small arrow from one box down to the next */
  s.down=function(key,d,marks){s.body+='<path class="vs-ref" data-viz-id="'+esc(key)+'"'+(marks?" "+marks:"")+' d="'+d+'"/>'};
  return s;
}
var PRESETS={
  /* {stack:[{frame, vars:{name: value|"->id"}, types?:{name: static type}}], heap:[{id, cls (runtime class), fields:{}}]} */
  stackHeap:function(c,s){
    var sx=8,sw=140,hx=188,hw=148,y=22,refs=[];
    s.txt("vs-lab",sx,12,"stack · static types");s.txt("vs-lab",hx,12,"heap · runtime class");
    (c.heap||[]).forEach(function(o){
      var keys=Object.keys(o.fields||{}),h=36+keys.length*20+4,on=s.on(o.id);
      s.open("o:"+o.id,'data-viz-enter="12,0" data-viz-exit=""');
      s.rect("vs-obj"+(on?" on":""),hx,y,hw,h);s.rect("vs-objh",hx,y,hw,20);s.txt("vs-th",hx+7,y+14,clip(o.cls,20));s.txt("vs-sub",hx+7,y+32,"object "+clip(o.id,14));
      s.at(o.id,hx,y,hw,h);s.text.push("Object "+o.id+" of class "+o.cls);
      keys.forEach(function(k,i){var ry=y+36+i*20,v=String(o.fields[k]),ref=v.indexOf("->")===0,id=o.id+"."+k;
        s.open("v:"+id,'data-viz-pop=""');
        if(s.on(id))s.rect("vs-hl",hx+3,ry+2,hw-6,18);s.txt("vs-t",hx+7,ry+15,clip(ref?k+"  •":k+" = "+v,20));s.at(id,hx,ry,hw,20);s.text.push(o.id+"."+k+(ref?" points to "+v.slice(2):" is "+v));
        if(ref)refs.push({from:id,to:v.slice(2),x:hx,y:ry+11,heap:true});s.close()});
      s.close();y+=h+10;
    });
    var hEnd=y;y=22;
    (c.stack||[]).forEach(function(f){
      var keys=Object.keys(f.vars||{}),rows=keys.map(function(k){return (f.types||{})[k]?32:20}),h=20+(rows.reduce(function(a,b){return a+b},0)||20)+4,on=s.on(f.frame);
      s.open("f:"+f.frame,'data-viz-enter="0,-14" data-viz-exit=""');
      s.rect("vs-frame"+(on?" on":""),sx,y,sw,h);s.rect("vs-frameh",sx,y,sw,20);s.txt("vs-ts",sx+7,y+14,clip(f.frame,19));s.at(f.frame,sx,y,sw,h);s.text.push("Frame "+f.frame);
      var ry=y+20;
      keys.forEach(function(k,i){var v=String(f.vars[k]),ref=v.indexOf("->")===0,id=f.frame+"."+k,type=(f.types||{})[k];
        s.open("v:"+id,'data-viz-pop=""');
        if(s.on(id))s.rect("vs-hl",sx+3,ry+2,sw-6,rows[i]-2);s.txt("vs-t",sx+7,ry+15,clip(ref?k:k+" = "+v,18));if(type)s.txt("vs-sub",sx+7,ry+28,clip(type,21));
        s.at(id,sx,ry,sw,rows[i]);s.text.push((type?type+" ":"")+k+(ref?" points to "+v.slice(2):" is "+v));
        if(ref){s.body+='<circle class="vs-dot" cx="'+(sx+sw-10)+'" cy="'+(ry+11)+'" r="3"/>';refs.push({from:id,to:v.slice(2),x:sx+sw-10,y:ry+11})}
        s.close();ry+=rows[i]});
      s.close();y+=h+10;
    });
    s.refs=refs;
    return Math.max(y,hEnd,60);
  },
  /* {rows:[{id, source, erased, sub?}]}: what the compiler sees, above what is left after erasure */
  erasure:function(c,s){
    var x=8,w=316,y=6;
    (c.rows||[]).forEach(function(r){
      [["src",r.source,"vs-frame","compile-time view"],["out",r.erased,"vs-obj","erased bytecode"]].forEach(function(p,k){
        var lines=wrapText(p[1],42),h=18+lines.length*16+(k&&r.sub?14:0)+4,id=r.id+"."+p[0],on=s.on(id)||s.on(r.id);
        s.open("e:"+id,'data-viz-pop=""'+(k?' data-viz-swap="'+esc("e:"+r.id+".src")+'"':""));
        s.rect(p[2]+(on?" on":""),x,y,w,h);s.txt("vs-sub",x+7,y+12,p[3]);
        lines.forEach(function(l,i){s.txt("vs-t",x+7,y+29+i*16,l)});
        if(k&&r.sub)s.txt("vs-sub",x+7,y+h-7,clip(r.sub,48));
        s.close();s.at(id,x,y,w,h);if(k)s.at(r.id,x,y,w,h);s.text.push(p[3]+": "+p[1]+(k&&r.sub?" "+r.sub:""));
        y+=h;if(!k){s.down("ea:"+r.id,"M"+(x+w/2)+" "+y+"v12m-4 -5l4 5l4 -5",'data-viz-draw="new"');y+=14}
      });
      y+=14;
    });
    return y;
  },
  /* {source?, stages:[{id, op}], output?, items:[{id, value, at:"source"|stage id|"out", dropped?}]} */
  pipeline:function(c,s){
    var x=8,w=316,y=6,moving=[],lanes=[{id:"source",op:c.source||"source"}].concat(c.stages||[],[{id:"out",op:c.output||"output"}]);
    lanes.forEach(function(l,n){
      var items=(c.items||[]).filter(function(it){return it.at===l.id}),cx=x+8,cy=y+22,chips=[];
      items.forEach(function(it){var t=(it.dropped?"✗ ":"")+it.value,cw=Math.min(w-16,Math.max(30,t.length*7.2+14));if(cx+cw>x+w-6){cx=x+8;cy+=24}chips.push({it:it,t:clip(t,40),x:cx,y:cy,w:cw});cx+=cw+6});
      var h=cy-y+26;
      s.open("l:"+l.id);
      s.rect((n===0?"vs-frame":n===lanes.length-1?"vs-obj":"vs-lane")+(s.on(l.id)?" on":""),x,y,w,h);s.txt("vs-t",x+8,y+15,clip(l.op,43));s.at(l.id,x,y,w,h);
      s.text.push(l.op+": "+(items.map(function(it){return it.value+(it.dropped?" (dropped)":"")}).join(", ")||"empty"));
      s.close();chips.forEach(function(p){moving.push(p);s.at(p.it.id,p.x,p.y,p.w,20)});
      y+=h;if(n<lanes.length-1){s.down("d:"+n,"M"+(x+w/2)+" "+y+"v10m-4 -4l4 4l4 -4");y+=12}
    });
    moving.forEach(function(p){s.open("i:"+p.it.id,'data-viz-hop="" data-viz-pop="" data-viz-enter="0,-10" data-viz-exit=""');
      s.rect("vs-chip"+(p.it.dropped?" gone":"")+(s.on(p.it.id)?" on":""),p.x,p.y,p.w,20);s.txt("vs-t",p.x+p.w/2,p.y+14,p.t,"middle");s.close()});
    return y+6;
  },
  /* {frames:[{id, method, line?, status}] bottom (first called) first, exception?:{cls, at: frame id}} */
  unwind:function(c,s){
    var x=8,w=316,y=18;
    s.txt("vs-lab",x,12,"call stack · newest on top");
    (c.frames||[]).slice().reverse().forEach(function(f){
      var ex=c.exception&&c.exception.at===f.id;
      if(ex){var t="thrown: "+c.exception.cls;s.open("x",'data-viz-pop="" data-viz-enter="0,-10" data-viz-exit=""');s.rect("vs-objh"+(s.on("exception")?" on":""),x+24,y,w-48,20);s.txt("vs-th",x+31,y+14,clip(t,38));s.close();s.at("exception",x+24,y,w-48,20);s.text.push(t+" in "+f.method);y+=24}
      var gone=f.status==="unwound";
      s.open("u:"+f.id,'data-viz-pop="" data-viz-enter="0,-14" data-viz-exit=""'+(gone?' data-viz-state="unwound"':""));
      s.rect("vs-frame"+(gone?" gone":"")+(s.on(f.id)?" on":""),x,y,w,34);s.txt("vs-t"+(gone?" gone":""),x+8,y+15,clip(f.method,30));s.txt("vs-sub",x+8,y+28,f.line!=null?"line "+f.line:"");
      s.txt("vs-status",x+w-8,y+15,f.status||"waiting","end");s.close();s.at(f.id,x,y,w,34);s.text.push(f.method+": "+(f.status||"waiting"));y+=42;
    });
    return y;
  },
  /* {svg (inner elements, trusted author), W?, H?, anchors:{id:[x,y]}} */
  svg:function(c,s){
    s.body+=c.svg||"";Object.keys(c.anchors||{}).forEach(function(k){var p=c.anchors[k];s.at(k,p[0]-2,p[1]-2,4,4);if(s.on(k))s.body+='<circle class="vs-ring" cx="'+p[0]+'" cy="'+p[1]+'" r="14"/>'});
    if(c.alt)s.text.push(c.alt);return c.H||220;
  }
};
/* join two boxes: side to side when they are in different columns, otherwise bowed out to the right */
function edgePath(a,b){
  var ay=a.y+Math.min(a.h/2,11),by=b.y+Math.min(b.h/2,11),ar=a.x+a.w,br=b.x+b.w;
  if(b.x>=ar+8)return {d:"M"+(ar-10)+" "+ay+" C"+(ar+34)+" "+ay+" "+(b.x-34)+" "+by+" "+(b.x-1)+" "+by};
  if(a.x>=br+8)return {d:"M"+a.x+" "+ay+" C"+(a.x-34)+" "+ay+" "+(br+34)+" "+by+" "+(br+1)+" "+by};
  var out=Math.max(ar,br)+26;
  return {d:"M"+ar+" "+ay+" C"+out+" "+ay+" "+out+" "+by+" "+(br+1)+" "+by};
}
var drawSeq=0;
A.drawCanvas=function(canvas,active,actionEdge){
  var draw=PRESETS[canvas&&canvas.kind];if(!draw)return null;
  var s=surface(active),h=draw(canvas,s),id="vsm"+(++drawSeq),W=canvas.kind==="svg"?(canvas.W||CW):CW,e=actionEdge,arrows="";
  (s.refs||[]).forEach(function(r){
    var t=s.anchors[r.to];if(!t||(e&&e.from===r.from&&e.to===r.to))return;
    var ty=t.y+10,d=r.heap?"M"+r.x+" "+r.y+" C"+(r.x-30)+" "+r.y+" "+(t.x-30)+" "+(ty+8)+" "+(t.x-1)+" "+(ty+4):"M"+r.x+" "+r.y+" C"+(r.x+44)+" "+r.y+" "+(t.x-36)+" "+ty+" "+(t.x-1)+" "+ty;
    arrows+='<path class="vs-ref" data-viz-id="'+esc("r:"+r.from)+'" data-viz-draw="new" data-viz-link="'+esc(r.from+">"+r.to)+'" d="'+d+'" marker-end="url(#'+id+')"/>';
  });
  if(e&&s.anchors[e.from]&&s.anchors[e.to]){
    var p=edgePath(s.anchors[e.from],s.anchors[e.to]);
    arrows+='<path class="vs-glow" data-viz-id="a:glow" data-viz-draw="always" d="'+p.d+'"/><path class="vs-action" data-viz-id="a:line" data-viz-draw="always" data-viz-link="'+esc(e.from+">"+e.to)+'" stroke-dasharray="6 4" d="'+p.d+'" marker-end="url(#'+id+'a)"/>';
    /* the connector's name sits on its own line under the picture, so it never covers a box */
    if(e.label){arrows+='<path class="vs-action vs-key" stroke-dasharray="6 4" d="M8 '+(h+8)+'h26"/><text class="vs-alab" x="42" y="'+(h+12)+'">'+esc(clip(e.label,44))+"</text>";h+=20}
    s.text.push("Active step: "+e.from+" to "+e.to+(e.label?", "+e.label:""));
  }
  function marker(m,cls){return '<marker id="'+m+'" viewBox="0 0 10 10" refX="9" refY="5" markerWidth="7" markerHeight="7" markerUnits="userSpaceOnUse" orient="auto"><path class="'+cls+'" d="M0 0L10 5L0 10z"/></marker>'}
  return {W:W,h:Math.ceil(h),defs:"<defs>"+marker(id,"vs-head")+marker(id+"a","vs-ahead")+"</defs>",body:s.body+arrows,anchors:s.anchors,text:s.text};
};
A.CANVAS_KINDS=Object.keys(PRESETS);
A.SYNC_KINDS=["arr","stack","queue","table","pairs"];
/* the strip under the stage: the hidden backing state, with the same ids highlighted */
function syncHTML(y,active){
  if(!y)return "";
  function on(it){return (active||[]).indexOf(it.id)>=0}
  function attr(it,cls){return ' class="vs-it'+(cls?" "+cls:"")+(on(it)?" on":"")+'" data-id="'+esc(it.id)+'"'+(on(it)?' aria-current="true"':"")}
  var items=y.items||[],body;
  if(y.kind==="table")body='<div class="tw"><table>'+(y.head?"<thead><tr>"+y.head.map(function(c){return "<th>"+A.inline(c)+"</th>"}).join("")+"</tr></thead>":"")+"<tbody>"+items.map(function(it){return "<tr"+attr(it)+">"+(it.cells||[]).map(function(c){return "<td>"+A.inline(String(c))+"</td>"}).join("")+"</tr>"}).join("")+"</tbody></table></div>";
  else body='<ol class="vs-'+esc(y.kind)+'">'+items.map(function(it){
    if(y.kind==="pairs")return "<li"+attr(it)+"><span>"+A.inline(String(it.key))+'</span><span aria-hidden="true">→</span><span>'+A.inline(String(it.value))+"</span></li>";
    return "<li"+attr(it)+"><span>"+A.inline(String(it.value))+"</span>"+(it.label!=null?"<small>"+esc(it.label)+"</small>":"")+"</li>"}).join("")+"</ol>";
  var ends={stack:"bottom → top",queue:"front → back"}[y.kind];
  return '<p class="vs-sync-t"><b>'+A.inline(y.title)+"</b>"+(ends?" <small>"+ends+"</small>":"")+"</p>"+(items.length?body:'<p class="vs-empty">empty</p>');
}
function player(b,ctx){
  var n=b.frames.length,i=0,title=b.title||"Step through it";
  var w=el("div","player vs");w.tabIndex=0;w.setAttribute("role","group");w.setAttribute("aria-label",title+". Left and right arrow keys move between steps.");
  w.innerHTML='<div class="vs-top"><span class="vs-pill"></span><b>'+esc(title)+'</b></div><div class="vs-canvas"></div><dl class="vs-metrics"></dl><div class="vs-cap prose" aria-live="polite"></div><div class="vs-sync"></div>'
    +'<div class="vs-ctl"><input class="vs-range" type="range" min="1" max="'+n+'" step="1" value="1" aria-label="Timeline: choose a step"><span class="vs-count"></span><button class="btn sm ghost vs-prev" type="button" aria-label="Previous step">&lt;</button><button class="btn sm vs-next" type="button">Next</button><button class="btn sm ghost vs-reset" type="button">Reset</button></div>';
  function q(s){return w.querySelector(s)}
  /* one height for every frame, so the controls never jump while scrubbing */
  var drawn=b.frames.map(function(f){return A.drawCanvas(f.canvas,f.active,f.actionEdge)});
  var H=Math.max.apply(null,drawn.map(function(d){return d?d.h:60}));
  var motion=window.VizMotion?window.VizMotion.create():null;
  function lit(){return A.$$(".vs-sync .vs-it.on",w)}
  /* instant: no transition (first paint and the scrubber) */
  function draw(instant){
    if(!motion)return render();
    var was=lit().map(function(x){return x.dataset.id});
    motion.step(q(".vs-canvas"),render,instant,function(){
      var out=[];lit().forEach(function(x){if(was.indexOf(x.dataset.id)<0)out=out.concat(x.tagName==="TR"?A.$$("td",x):[x])});return out});
  }
  function render(){
    var f=b.frames[i],d=drawn[i],lab="Step "+(i+1)+" of "+n,had=w.contains(document.activeElement);
    q(".vs-pill").textContent=lab;q(".vs-count").textContent=(i+1)+" / "+n;
    q(".vs-canvas").innerHTML=d?'<svg viewBox="0 0 '+d.W+" "+H+'" style="max-width:'+Math.round(d.W*1.5)+'px" role="img" aria-label="'+esc(lab+". "+d.text.join(". "))+'">'+d.defs+d.body+"</svg>":'<p class="bad-block">Unknown canvas</p>';
    q(".vs-metrics").innerHTML=(f.metrics||[]).map(function(m){return "<div><dt>"+A.inline(String(m.label))+"</dt><dd>"+A.inline(String(m.value))+"</dd></div>"}).join("");
    q(".vs-cap").innerHTML=rich(f.caption||"",ctx);
    q(".vs-sync").innerHTML=syncHTML(f.sync,f.active);q(".vs-sync").hidden=!f.sync;
    var r=q(".vs-range");r.value=i+1;r.setAttribute("aria-valuetext",lab);
    q(".vs-prev").disabled=i===0;q(".vs-next").disabled=i===n-1;
    if(had&&(document.activeElement===document.body||document.activeElement.disabled))w.focus({preventScroll:true});
    A.math(w);
  }
  function go(k,instant){k=Math.max(0,Math.min(n-1,k));if(k!==i){i=k;draw(instant)}else if(instant&&motion)motion.finish()}
  q(".vs-next").onclick=function(){go(i+1)};
  q(".vs-prev").onclick=function(){go(i-1)};
  q(".vs-reset").onclick=function(){go(0)};
  q(".vs-range").oninput=function(){go(+this.value-1,true)};
  w.addEventListener("keydown",function(e){
    if(e.altKey||e.ctrlKey||e.metaKey||e.shiftKey||(e.key!=="ArrowLeft"&&e.key!=="ArrowRight"))return;
    /* a wide table in the strip keeps the arrows for its own scrolling */
    if(e.target.closest&&e.target.closest(".tw"))return;
    e.preventDefault();go(i+(e.key==="ArrowRight"?1:-1));
  });
  draw(true);w._frames=b.frames;w._motion=motion;return w;
}
function keyIndex(k,n){if(typeof k==="number")return k;var i="ABCDEFGH".indexOf(String(k).toUpperCase());return i>=0&&i<n?i:-1}
function yourMove(b,ctx){
  var w=el("div","ym"),ki=keyIndex(b.key,b.choices.length),done=false;
  w.innerHTML='<div class="ym-h"><span class="ym-badge">Your move</span>'+esc(b.title||"")+'</div><div class="ym-state">'+stateHTML(b.state,ctx)+'</div><p class="ym-q">'+inl(b.prompt,ctx)+'</p><div class="ym-ch" role="group" aria-label="Choose the next step"></div><div class="ym-fb" aria-live="polite"></div>';
  var ch=w.querySelector(".ym-ch"),fb=w.querySelector(".ym-fb");
  var order=b.choices.map(function(_,i){return i});
  for(var j=order.length-1;j>0;j--){var r=Math.floor(Math.random()*(j+1)),t=order[j];order[j]=order[r];order[r]=t}
  order.forEach(function(i,pos){var c=b.choices[i],bt=el("button","ym-opt",'<span class="k2">'+"ABCDEFGH"[pos]+"</span><span>"+inl(c,ctx)+"</span>");bt.type="button";
    bt.onclick=function(){
      var why=Array.isArray(b.why)?b.why[i]:(i===ki?b.why:(b.whyNot&&b.whyNot[i])||"Not this one. Think about what the code does next.");
      if(i===ki){done=true;bt.classList.add("right");A.$$(".ym-opt",ch).forEach(function(x){x.disabled=true});fb.className="ym-fb ok";fb.innerHTML="<b>Yes.</b> "+rich(why,ctx)}
      else{bt.classList.add("wrong");bt.disabled=true;fb.className="ym-fb bad";fb.innerHTML="<b>Not quite.</b> "+rich(why,ctx)+" Try another move."}
      A.math(fb);var S=A.load();if(b.id){S.moves[b.id]=done?1:0;A.save()}
    };ch.appendChild(bt)});
  return w;
}
/* case sensitive: spacing at the ends is ignored, capitals and quotes count; otherwise lenient */
function cell(v,strict){var s=String(v==null?"":v).trim().replace(/\s+/g," ");return strict?s:s.replace(/^['"]|['"]$/g,"").toLowerCase()}
function handTrace(b,ctx){
  var w=el("div","ht"),blanks=b.blanks||[],key=b.key||[],isBlank={};
  blanks.forEach(function(rc,k){isBlank[rc[0]+","+rc[1]]=k});
  var strict=b.caseSensitive!=null?!!b.caseSensitive:(b.lang||"java")==="java";
  var h='<div class="ht-h"><span class="ym-badge">Fill the trace</span>'+esc(b.title||"")+'</div>'+(b.prompt?'<div class="prose">'+rich(b.prompt,ctx)+"</div>":"")
    +'<div class="tw"><table class="trace ht-t"><thead><tr>'+b.cols.map(function(c){return "<th>"+inl(c,ctx)+"</th>"}).join("")+"</tr></thead><tbody>";
  b.given.forEach(function(r,ri){h+="<tr>"+r.map(function(c,ci){var k=isBlank[ri+","+ci];return k!=null?'<td><input class="ht-in field" data-k="'+k+'" aria-label="Row '+(ri+1)+", "+esc(A.plain(b.cols[ci]))+'" autocomplete="off" spellcheck="false"></td>':'<td class="mono">'+esc(c)+"</td>"}).join("")+"</tr>"});
  h+='</tbody></table></div><div class="ht-ctl"><button class="btn sm" type="button" data-a="check">Check my cells</button><button class="btn sm ghost" type="button" data-a="show">Show the answers</button><span class="ht-score" aria-live="polite"></span></div>';
  w.innerHTML=h;
  var ins=A.$$(".ht-in",w);
  function checkOne(inp){var k=+inp.dataset.k,v=inp.value;if(!v.trim()){inp.classList.remove("ok","bad");return null}
    var ok=cell(v,strict)===cell(key[k],strict);inp.classList.toggle("ok",ok);inp.classList.toggle("bad",!ok);if(ok)inp.readOnly=true;return ok}
  ins.forEach(function(inp){inp.addEventListener("change",function(){checkOne(inp)});inp.addEventListener("keydown",function(e){if(e.key==="Enter"){e.preventDefault();checkOne(inp)}})});
  w.querySelector("[data-a=check]").onclick=function(){var ok=0;ins.forEach(function(i){if(checkOne(i))ok++});w.querySelector(".ht-score").textContent=ok+" of "+ins.length+" cells right"};
  w.querySelector("[data-a=show]").onclick=function(){ins.forEach(function(i){if(!i.classList.contains("ok")){i.value=String(key[+i.dataset.k]);i.classList.add("shown");i.readOnly=true}});w.querySelector(".ht-score").textContent="Answers shown in italics"};
  return w;
}
function example(b,ctx){
  var w=el("div","ex"),lv=b.level||"foundation",labels={foundation:"Foundation",simple:"Foundation",exam:"Exam level",mid:"Exam level",tricky:"Tricky",hard:"Tricky"};
  var h='<div class="eh"><span class="lv '+esc(lv)+'">'+(labels[lv]||"Worked example")+"</span>"+inl(b.title||"Worked example",ctx)+'</div><div class="eb">';
  function row(k,v){return v?'<div class="row"><b>'+k+'</b><div class="prose">'+rich(v,ctx)+"</div></div>":""}
  h+=row("Problem",b.problem);
  if(b.code)h+='<div data-slot="code"></div>';
  h+=row("What is asked",b.asked)+row("Idea",b.idea)+'<div data-slot="steps"></div></div>';
  w.innerHTML=h;
  if(b.code)w.querySelector("[data-slot=code]").replaceWith(codeBlock({src:b.code,lang:b.lang},ctx));
  var after=(b.answer?'<div class="row"><b>Answer</b><div><span class="ans">'+inl(b.answer,ctx)+"</span></div></div>":"")+(b.mistake?'<div class="row trap"><b>Exam trap</b><div class="prose">'+rich(b.mistake,ctx)+"</div></div>":"");
  w.querySelector("[data-slot=steps]").replaceWith(stepReveal(b.steps||[],ctx,{after:after}));
  return w;
}
/* whatIf{base, twists:[{change,predict,answer,why}]}: predict, then reveal; each twist on its own */
function whatIf(b,ctx){
  var w=el("div","wi"),draw=hook("whatIf");
  w.innerHTML='<div class="wi-h"><span class="ym-badge">What if</span>'+inl(b.title||"Turn one knob at a time",ctx)+'</div><div class="wi-base prose">'+rich(b.base,ctx)+'</div><ol class="wi-list"></ol>';
  var list=w.querySelector(".wi-list");
  (b.twists||[]).forEach(function(t,i){
    var li=el("li","wi-t",(draw?'<div class="wi-art" aria-hidden="true">'+draw(t,i)+"</div>":"")+'<div class="wi-change prose">'+rich(t.change,ctx)+'</div><label class="wi-q"><span>'+inl(t.predict,ctx)+'</span><textarea class="field" rows="1" spellcheck="false" placeholder="your prediction (or just think it)"></textarea></label><button class="btn sm wi-go" type="button" aria-expanded="false">Reveal</button><div class="wi-a" aria-live="polite" hidden></div>');
    var btn=li.querySelector(".wi-go"),a=li.querySelector(".wi-a");
    btn.onclick=function(){a.innerHTML='<p class="wi-ans"><b>Answer:</b> '+inl(t.answer,ctx)+'</p><div class="prose">'+rich(t.why,ctx)+"</div>";a.hidden=false;btn.hidden=true;btn.setAttribute("aria-expanded","true");A.math(a)};
    list.appendChild(li);
  });
  return w;
}
/* the tokens that differ between two snippets, as character ranges per line (longest common subsequence of tokens) */
function lex(code){
  var out=[];String(code).split("\n").forEach(function(line,ln){var re=/[A-Za-z_$][\w$]*|\d+(?:\.\d+)?|"(?:[^"\\]|\\.)*"|'(?:[^'\\]|\\.)*'|->|::|==|!=|<=|>=|&&|\|\||\+\+|--|\S/g,m;while((m=re.exec(line)))out.push({t:m[0],ln:ln,a:m.index,b:m.index+m[0].length})});return out;
}
function diffMarks(x,y){
  var a=lex(x),b=lex(y),n=a.length,m=b.length,i,j,T=[];
  for(i=n;i>=0;i--){T[i]=[];for(j=m;j>=0;j--)T[i][j]=(i===n||j===m)?0:a[i].t===b[j].t?T[i+1][j+1]+1:Math.max(T[i+1][j],T[i][j+1])}
  var L={},R={};function mark(o,k){(o[k.ln]=o[k.ln]||[]).push([k.a,k.b])}
  i=0;j=0;while(i<n||j<m){if(i<n&&j<m&&a[i].t===b[j].t){i++;j++}else if(j>=m||(i<n&&T[i+1][j]>=T[i][j+1]))mark(L,a[i++]);else mark(R,b[j++])}
  return [L,R];
}
A.diffMarks=diffMarks;
/* contrast{title,left:{label,body,code?},right:{...},diff,rule}: twins side by side; diff and rule behind one reveal */
function contrast(b,ctx){
  var w=el("div","ct"),join=hook("contrast");
  var marks=(b.left.code&&b.right.code)?diffMarks(b.left.code,b.right.code):[null,null];
  function side(s,k){return '<div class="ct-side ct-'+k+'"><h5>'+inl(s.label,ctx)+"</h5>"+(s.body?'<div class="prose">'+rich(s.body,ctx)+"</div>":"")+(s.code?A.codeHTML(s.code,s.lang||b.lang,{compact:true,marks:marks[k==="l"?0:1]}):"")+"</div>"}
  w.innerHTML='<div class="ct-h"><span class="ym-badge">Contrast</span>'+inl(b.title||"Spot the difference",ctx)+'</div><div class="ct-grid">'+side(b.left,"l")+'<div class="ct-join" aria-hidden="true">'+(join?join(b):"")+"</div>"+side(b.right,"r")+'</div><button class="btn sm ct-go" type="button" aria-expanded="false">Show the difference</button><div class="ct-a" aria-live="polite" hidden></div>';
  var btn=w.querySelector(".ct-go"),a=w.querySelector(".ct-a");
  btn.onclick=function(){a.innerHTML='<p class="ct-diff"><b>The difference:</b> '+inl(b.diff,ctx)+'</p><p class="ct-rule"><b>Rule:</b> '+inl(b.rule,ctx)+"</p>";a.hidden=false;btn.hidden=true;btn.setAttribute("aria-expanded","true");w.classList.add("open");A.math(a)};
  return w;
}
function compare(b,ctx){
  var e=el("div","cmp");e.innerHTML=(b.title?'<div class="prose"><h4>'+inl(b.title)+"</h4></div>":"")+A.tableHTML(b.cols,b.rows,"cmp-t",ctx&&ctx.seen);return e;
}
var LIVE={trace:1,player:1,yourMove:1,handTrace:1,fig:1,flow:1,whatIf:1};
/* a lesson paragraph that opens as an everyday picture. A paragraph that only refers back to one stays prose:
 * most of it is the rule itself */
var ANALOGY=/^(Think of|Picture|Like a) /;
var BOXED={warn:"Exam trap",analogy:"Everyday analogy"};
/* the trap and analogy callouts. co-auto marks a lesson paragraph drawn as one: Quick read keeps it */
function boxed(k,extra,title,body){return el("div","co co-box co-"+k+(extra?" "+extra:""),'<div class="lb">'+BOXED[k]+"</div>"+(title?'<div class="ti">'+esc(title)+"</div>":"")+'<div class="bd prose">'+body+"</div>")}
A.trapBox=function(body){return boxed("warn","","",body).outerHTML};
A.block=function(b,ctx){
  var e;ctx=ctx||{seen:{}};
  /* no glossary buttons inside a visualizer or an interactive block */
  if(LIVE[b.t])ctx={seen:null,where:ctx.where};
  switch(b.t){
    case "p": e=ANALOGY.test(b.text)?boxed("analogy","co-auto","",rich(b.text,ctx)):el("div","prose",rich(b.text,ctx));break;
    case "co": var k=CO[b.kind]?b.kind:"def",tab=hook("callout");if(k==="warn"||k==="analogy"){e=boxed(k,"",b.title,rich(b.text,ctx));break}e=el("div","co co-"+k,'<div class="ic" aria-hidden="true">'+(tab?tab(k):CO[k][1])+'</div><div><div class="ti">'+esc(b.title||CO[k][0])+'</div><div class="bd prose">'+rich(b.text,ctx)+"</div></div>");break;
    case "table": e=el("div","tbl",(b.title?'<div class="prose"><h4>'+inl(b.title)+"</h4></div>":"")+A.tableHTML(b.head,b.rows,"",ctx.seen));break;
    case "code": e=codeBlock(b,ctx);break;
    case "trace": e=trace(b,ctx);break;
    case "ex": e=example(b,ctx);break;
    case "fig": e=fig(b,ctx);break;
    case "flow": e=fig({flow:b,caption:b.caption},ctx);break;
    case "player": e=player(b,ctx);break;
    case "yourMove": e=yourMove(b,ctx);break;
    case "handTrace": e=handTrace(b,ctx);break;
    case "compare": e=compare(b,ctx);break;
    case "whatIf": e=whatIf(b,ctx);break;
    case "contrast": e=contrast(b,ctx);break;
    default: e=el("div","bad-block","Unknown block type: "+esc(b.t));console.error("unknown block type",b.t);
  }
  if(ctx.where&&A.marks)A.marks.block(e,b,ctx.where);
  A.math(e);return e;
};
A.blocks=function(list,ctx){ctx=ctx||{seen:{}};var f=document.createDocumentFragment();(list||[]).forEach(function(b){f.appendChild(A.block(b,ctx))});return f};
A.BLOCK_TYPES=["p","table","co","ex","fig","code","trace","player","yourMove","handTrace","compare","flow","whatIf","contrast"];
})();
