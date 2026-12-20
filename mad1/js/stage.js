/* MAD 1 synchronized visualizer stage: block type "stage".
   One frame drives six parts at once: step pill, SVG flow picture with the active request or query edge dashed,
   three telemetry values, a short narration, the state strip, and the timeline controls.

   {t:"stage", id, title, H, nodes:[{id,title,x,y,w,h,lines:[]}], links:[[a,b]],
    frames:[{caption, set:{nodeId:[lines]}, on:[nodeId], edge:{from,to,label,dir:"req"|"res"|"sql",mid?:run down the middle, e.g. through the gap between two boxes},
             metrics:[[label,value] x3], strip:{title, head?:[], rows:[], mark:[rowIndex]}}]}
   A node shows frame.set[id] when given, otherwise its own lines. Rows are strings, or cell arrays when head is set.
   The picture is 340 units wide so that text stays readable on a 360 px phone. Layout limits are checked by
   tests/validate.js; the traces are checked frame by frame by tests/assertions_stages.py. */
(function(){
"use strict";
var A=window.APP,esc=A.esc,el=A.el;
var W=340,LH=14,seq=0;
var KIND={req:"request",res:"response",sql:"query"};

function box(n){return {x:n.x,y:n.y,w:n.w,h:n.h,cx:n.x+n.w/2,cy:n.y+n.h/2}}
/* the segment between two boxes. Requests and queries run on one side of the middle, replies on the other. */
function segment(a,b,dir,mid){
  var p=box(a),q=box(b),side=mid?0:dir==="res"?1:-1;
  var lo=Math.max(p.x,q.x),hi=Math.min(p.x+p.w,q.x+q.w);
  if(hi-lo>40&&(p.y+p.h<=q.y||q.y+q.h<=p.y)){
    var x=(lo+hi)/2+side*Math.min(34,(hi-lo)/4),down=p.y<q.y;
    return {x1:x,y1:down?p.y+p.h:p.y,x2:x,y2:down?q.y:q.y+q.h};
  }
  var top=Math.max(p.y,q.y),bot=Math.min(p.y+p.h,q.y+q.h),y=(top+bot)/2+side*Math.min(9,(bot-top)/4),right=p.x<q.x;
  return {x1:right?p.x+p.w:p.x,y1:y,x2:right?q.x:q.x+q.w,y2:y};
}
A.stageSegment=segment;

function draw(b,f,H,uid,label){
  var N={};b.nodes.forEach(function(n){N[n.id]=n});
  var s="",said=[];
  (b.links||[]).forEach(function(l){var g=segment(N[l[0]],N[l[1]],"mid");
    s+='<line class="stg-link" x1="'+g.x1+'" y1="'+g.y1+'" x2="'+g.x2+'" y2="'+g.y2+'"/>'});
  b.nodes.forEach(function(n){
    var lines=(f.set&&f.set[n.id])||n.lines||[],on=(f.on||[]).indexOf(n.id)>=0;
    s+='<g class="stg-node'+(on?" on":"")+'" data-node="'+esc(n.id)+'" data-viz-id="n:'+esc(n.id)+'" data-viz-pop>'
      +'<rect x="'+n.x+'" y="'+n.y+'" width="'+n.w+'" height="'+n.h+'" rx="7"/>'
      +'<text class="stg-nt" x="'+(n.x+8)+'" y="'+(n.y+15)+'">'+esc(n.title)+"</text>"
      +lines.map(function(t,i){return '<text class="stg-nl" xml:space="preserve" x="'+(n.x+8)+'" y="'+(n.y+31+i*LH)+'">'+esc(t)+"</text>"}).join("")+"</g>";
    said.push(n.title+": "+(lines.join("; ")||"nothing yet"));
  });
  var e=f.edge,h=H;
  if(e){
    var g=segment(N[e.from],N[e.to],e.dir,e.mid),d="M"+g.x1+" "+g.y1+" L"+g.x2+" "+g.y2,cls="stg-e "+e.dir;
    s+='<g data-viz-id="edge" data-viz-draw="always"><path class="stg-active '+cls+'" data-from="'+esc(e.from)+'" data-to="'+esc(e.to)+'" stroke-dasharray="6 4" d="'+d+'" marker-end="url(#'+uid+e.dir+')"/></g>';
    /* the edge's name sits on its own line under the picture, so it never covers a box */
    s+='<path class="stg-key '+cls+'" stroke-dasharray="6 4" d="M8 '+(H+9)+'h24"/><text class="stg-el '+e.dir+'" x="38" y="'+(H+13)+'">'+esc(e.label)+"</text>";
    said.push("Active "+KIND[e.dir]+" from "+N[e.from].title+" to "+N[e.to].title+": "+e.label);
  }
  h+=22;
  var defs="<defs>"+["req","res","sql"].map(function(k){return '<marker id="'+uid+k+'" viewBox="0 0 10 10" refX="9" refY="5" markerWidth="8" markerHeight="8" markerUnits="userSpaceOnUse" orient="auto"><path class="stg-head '+k+'" d="M0 0L10 5L0 10z"/></marker>'}).join("")+"</defs>";
  return '<svg class="stg-svg" viewBox="0 0 '+W+" "+h+'" role="img" aria-label="'+esc(label+". "+said.join(". "))+'">'+defs+s+"</svg>";
}

function metricsHTML(f){return f.metrics.map(function(m){return "<div><dt>"+esc(m[0])+"</dt><dd><span>"+esc(m[1])+"</span></dd></div>"}).join("")}
function stripHTML(f){
  var y=f.strip,mark=y.mark||[];
  function on(i){return mark.indexOf(i)>=0?' class="on" aria-current="true"':""}
  var body;
  if(!y.rows.length)body='<p class="stg-empty">empty</p>';
  else if(y.head)body='<table><thead><tr>'+y.head.map(function(c){return "<th>"+esc(c)+"</th>"}).join("")+"</tr></thead><tbody>"+y.rows.map(function(r,i){return "<tr"+on(i)+">"+r.map(function(c){return "<td>"+esc(c)+"</td>"}).join("")+"</tr>"}).join("")+"</tbody></table>";
  else body='<ol>'+y.rows.map(function(r,i){return "<li"+on(i)+">"+esc(r)+"</li>"}).join("")+"</ol>";
  return '<p class="stg-st"><b>'+esc(y.title)+"</b></p>"+body;
}

function stage(b,ctx){
  var n=b.frames.length,i=0,title=b.title||"Step through it",uid="stg"+(++seq)+"-";
  var w=el("div","stg");w.tabIndex=0;w.dataset.stage=b.id;w.setAttribute("role","group");w.setAttribute("aria-label",title+". Left and right arrow keys move between steps.");
  /* every frame is laid out once, hidden, in the same grid cell: the box keeps the tallest height and the controls never jump */
  function cell(cls,tag,render){return "<"+tag+' class="stg-cell '+cls+'">'+b.frames.map(function(f){return '<div class="stg-ghost" aria-hidden="true">'+render(f)+"</div>"}).join("")+'<div class="stg-live"></div></'+tag+">"}
  w.innerHTML='<div class="stg-top"><span class="stg-pill"></span><b>'+esc(title)+'</b></div><div class="stg-canvas"></div>'
    +cell("stg-metrics","div",function(f){return "<dl>"+metricsHTML(f)+"</dl>"})
    +cell("stg-cap","div",function(f){return A.inline(f.caption)})
    +cell("stg-sync","div",stripHTML)
    +'<div class="stg-ctl"><input class="stg-range" type="range" min="1" max="'+n+'" step="1" value="1" aria-label="Timeline: choose a step"><span class="stg-count"></span><button class="btn sm ghost stg-prev" type="button" aria-label="Previous step">&lt;</button><button class="btn sm stg-next" type="button">Next</button><button class="btn sm ghost stg-reset" type="button">Reset</button></div>';
  function q(s){return w.querySelector(s)}
  q(".stg-cap>.stg-live").setAttribute("aria-live","polite");
  var motion=window.VizMotion?window.VizMotion.create():null;
  function render(){
    var f=b.frames[i],lab="Step "+(i+1)+" of "+n,had=w.contains(document.activeElement);
    q(".stg-pill").textContent=lab;q(".stg-count").textContent=(i+1)+" / "+n;
    q(".stg-canvas").innerHTML=draw(b,f,b.H,uid,lab);
    q(".stg-metrics>.stg-live").innerHTML="<dl>"+metricsHTML(f)+"</dl>";
    q(".stg-cap>.stg-live").innerHTML=A.inline(f.caption);
    q(".stg-sync>.stg-live").innerHTML=stripHTML(f);
    var r=q(".stg-range");r.value=i+1;r.setAttribute("aria-valuetext",lab);
    q(".stg-prev").disabled=i===0;q(".stg-next").disabled=i===n-1;
    if(had&&(document.activeElement===document.body||document.activeElement.disabled))w.focus({preventScroll:true});
  }
  /* telemetry values that changed get a short emphasis */
  function changed(before){return function(){return A.$$(".stg-metrics>.stg-live dd>span",w).filter(function(c,k){return before&&before[k]!==c.textContent})}}
  function go(k,instant){
    k=Math.max(0,Math.min(n-1,k));if(k===i)return;
    var before=b.frames[i].metrics.map(function(m){return String(m[1])});i=k;
    if(motion)motion.step(w,render,instant,changed(before));else render();
  }
  q(".stg-next").onclick=function(){go(i+1)};
  q(".stg-prev").onclick=function(){go(i-1)};
  q(".stg-reset").onclick=function(){go(0,true)};
  q(".stg-range").oninput=function(){go(+this.value-1,true)};
  w.addEventListener("keydown",function(e){
    if(e.altKey||e.ctrlKey||e.metaKey||e.shiftKey||(e.key!=="ArrowLeft"&&e.key!=="ArrowRight"))return;
    e.preventDefault();e.stopPropagation();go(i+(e.key==="ArrowRight"?1:-1));
  });
  render();w._frames=b.frames;w._motion=motion;return w;
}
A.stageBlock=stage;
})();
