/* PDSA engine: step-by-step practice. A question of type "STEPS" names a method (kind) and its input;
   the matching builder works out every correct move, so the data holds no answers that could drift.
   A step is {ask, type:"pick"|"multi"|"fill", options, fields, answer, why(response), hints:[look,move], view(), done} */
(function(){
var P=window.PDSA,esc=P.esc,el=P.el,md=P.md;
var D=P.drills={};
function tbl(head,rows){return rows.length?P.tableHTML(head,rows,"trace"):""}
function list(a){return "["+a.join(", ")+"]"}
function opt(v,label){return {v:String(v),label:label===undefined?String(v):label}}
function graphView(g,id,nodes,edges){
  var idx=edges.map(function(e){return g.edges.indexOf(e)});
  return P.graphSVG({nodes:g.nodes,edges:g.edges,directed:false,pos:g.pos,W:g.W,H:g.H,id:id,alt:"weighted graph",hlNodes:nodes,hlEdges:idx});
}
function ename(e){return e[0]+"–"+e[1]}
function edgeText(g){return g.edges.map(function(e){return ename(e)+" "+e[2]}).join(" · ")}

/* ---------- Prim: pick the next edge ---------- */
D.prim=function(q){
  var g=q.data.graph,inT=[q.data.start],taken=[],total=0,steps=[],log=[];
  while(inT.length<g.nodes.length){
    (function(){
      var tree=inT.slice(),chosen=taken.slice(),rows=log.slice(),sum=total;
      var out=g.edges.filter(function(e){return (tree.indexOf(e[0])>=0)!==(tree.indexOf(e[1])>=0)});
      var best=out.slice().sort(function(a,b){return a[2]-b[2]||(ename(a)<ename(b)?-1:1)})[0];
      var ties=out.filter(function(e){return e[2]===best[2]});
      var free=g.edges.filter(function(e){return chosen.indexOf(e)<0});
      steps.push({type:"pick",ask:"Tree so far: <b>"+tree.join(", ")+"</b>. Which edge does Prim add next? (Equal weights: alphabetical edge name.)",
        options:free.map(function(e){return opt(g.edges.indexOf(e),ename(e)+" "+e[2])}),answer:String(g.edges.indexOf(best)),
        why:function(r){var e=g.edges[+r],a=tree.indexOf(e[0])>=0,b=tree.indexOf(e[1])>=0;
          if(a&&b)return ename(e)+" joins two vertices already in the tree, so it would close a cycle.";
          if(!a&&!b)return ename(e)+" does not touch the tree yet. Prim only grows the one tree.";
          if(e[2]===best[2])return "That weight is right, but ties are taken in alphabetical order.";
          return "A cheaper edge leaves the tree than "+ename(e)+" ("+e[2]+")."},
        hints:["Edges with exactly one end in the tree: "+out.map(function(e){return ename(e)+" "+e[2]}).join(", ")+".",
          "The smallest weight among them is "+best[2]+(ties.length>1?", and "+ties.length+" edges share it.":". Which edge is it?")],
        done:"Add "+ename(best)+" ("+best[2]+"). Weight so far "+(sum+best[2])+".",
        view:function(){return graphView(g,q.id,tree,chosen)+tbl(["Added","Weight","Total"],rows)}});
      var v=tree.indexOf(best[0])>=0?best[1]:best[0];inT.push(v);taken.push(best);total+=best[2];log.push([ename(best),String(best[2]),String(total)]);
    })();
  }
  return {intro:edgeText(g),steps:steps,finalView:function(){return graphView(g,q.id,inT,taken)+tbl(["Added","Weight","Total"],log)},summary:"MST edges: "+taken.map(ename).join(", ")+". Total weight "+total+".",result:{total:total,edges:taken}};
};

/* ---------- Kruskal: take or skip each edge in order ---------- */
D.kruskal=function(q){
  var g=q.data.graph,order=g.edges.slice().sort(function(a,b){return a[2]-b[2]||(ename(a)<ename(b)?-1:1)}),groups=g.nodes.map(function(v){return [v]}),taken=[],log=[],steps=[],total=0;
  function groupOf(v){return groups.filter(function(x){return x.indexOf(v)>=0})[0]}
  function showGroups(gs){return gs.map(function(x){return "{"+x.slice().sort().join(",")+"}"}).join(" ")}
  order.forEach(function(e){
    if(taken.length===g.nodes.length-1)return;
    var A=groupOf(e[0]),B=groupOf(e[1]),take=A!==B,chosen=taken.slice(),rows=log.slice(),now=showGroups(groups);
    steps.push({type:"pick",ask:"Next edge in sorted order: <b>"+ename(e)+" ("+e[2]+")</b>. Take it or skip it?",options:[opt("take","Take"),opt("skip","Skip")],answer:take?"take":"skip",
      why:function(){return take?e[0]+" and "+e[1]+" are in different groups, so this edge closes no cycle.":e[0]+" and "+e[1]+" are already connected, so this edge would close a cycle."},
      hints:["Groups connected so far: "+now+".","Are "+e[0]+" and "+e[1]+" inside the same group?"],
      done:(take?"Take ":"Skip ")+ename(e)+".",view:function(){return graphView(g,q.id,[],chosen)+"<p>Groups: "+esc(now)+"</p>"+tbl(["Edge","Weight","Decision"],rows)}});
    if(take){groups=groups.filter(function(x){return x!==A&&x!==B});groups.push(A.concat(B));taken.push(e);total+=e[2]}
    log.push([ename(e),String(e[2]),take?"take":"skip"]);
  });
  return {intro:edgeText(g),steps:steps,finalView:function(){return graphView(g,q.id,g.nodes,taken)+tbl(["Edge","Weight","Decision"],log)},summary:"Stop after "+(g.nodes.length-1)+" edges. Total weight "+total+".",result:{total:total,edges:taken}};
};

/* ---------- Huffman: merge the two smallest, then read code lengths ---------- */
D.huffman=function(q){
  var queue=q.data.items.map(function(x){return {n:x[0],f:x[1],leaves:[x[0]]}}),depth={},steps=[],log=[],bits=0;
  q.data.items.forEach(function(x){depth[x[0]]=0});
  function sort(){queue.sort(function(a,b){return a.f-b.f||(a.n<b.n?-1:1)})}
  sort();
  while(queue.length>1){
    (function(){
      var now=queue.slice(),rows=log.slice(),a=now[0],b=now[1];
      steps.push({type:"multi",need:2,ask:"Choose the <b>two</b> items Huffman merges next.",options:now.slice().sort(function(x,y){return x.n<y.n?-1:1}).map(function(x){return opt(x.n,x.n+" : "+x.f)}),answer:[a.n,b.n].sort(),
        why:function(r){var bad=r.filter(function(n){var x=now.filter(function(y){return y.n===n})[0];return x.f>b.f});
          return bad.length?bad.join(" and ")+" is not one of the two smallest weights in the queue.":"Those weights are not the two smallest pair. Compare every weight in the queue."},
        hints:["Current weights: "+now.map(function(x){return x.n+" = "+x.f}).join(", ")+". Merged items count too.","The two smallest weights are "+a.f+" and "+b.f+"."],
        done:"Merge "+a.n+" and "+b.n+" into weight "+(a.f+b.f)+".",view:function(){return tbl(["Merged","New weight"],rows)}});
    })();
    var x=queue.shift(),y=queue.shift(),m={n:"("+x.n+y.n+")",f:x.f+y.f,leaves:x.leaves.concat(y.leaves)};
    m.leaves.forEach(function(s){depth[s]++});log.push([x.n+" + "+y.n,String(m.f)]);bits+=m.f;queue.push(m);sort();
  }
  var names=q.data.items.map(function(x){return x[0]});
  steps.push({type:"fill",ask:"The tree is built. Give each symbol’s <b>code length</b> (how many merges it took part in).",fields:names,answer:names.map(function(s){return String(depth[s])}),
    why:function(r){return names.filter(function(s,i){return r[i]!==String(depth[s])}).map(function(s){return s+": count the merge rows that contain "+s+"."}).join(" ")},
    hints:["Every merge that contains a symbol pushes it one level deeper.","Read the merge table from the top and add 1 to each symbol inside a merged pair."],
    done:"Lengths: "+names.map(function(s){return s+" "+depth[s]}).join(", ")+".",view:function(){return tbl(["Merged","New weight"],log)}});
  return {intro:q.data.items.map(function(x){return x[0]+" : "+x[1]}).join(" · "),steps:steps,finalView:function(){return tbl(["Merged","New weight"],log)},
    summary:"Code lengths: "+names.map(function(s){return s+" "+depth[s]}).join(", ")+". Total bits = sum of merge weights = "+bits+".",result:{depth:depth,bits:bits}};
};

/* ---------- AVL insertion: find the lowest unbalanced node, name the case, name the new top ---------- */
function ht(n){return n?n.h:0}
function fix(n){n.h=1+Math.max(ht(n.l),ht(n.r));return n}
function clone(n){return n?{v:n.v,h:n.h,l:clone(n.l),r:clone(n.r)}:null}
function rot(n,s){var o=s==="l"?"r":"l",m=n[s];n[s]=m[o];m[o]=fix(n);return fix(m)}
function drawTree(n){if(!n)return null;return {v:n.v,l:drawTree(n.l),r:drawTree(n.r),s:String(ht(n.l)-ht(n.r))}}
function treeView(t){return t?P.treeSVG(drawTree(t),{alt:"binary search tree; small labels are slopes"}):"<p>The tree is empty.</p>"}
function bstAdd(n,k){if(!n)return {v:k,h:1,l:null,r:null};var s=k<n.v?"l":"r";n[s]=bstAdd(n[s],k);return fix(n)}
function lowestBad(n,k){if(!n||n.v===k)return null;var deeper=lowestBad(k<n.v?n.l:n.r,k);return deeper||(Math.abs(ht(n.l)-ht(n.r))>1?n:null)}
function replaceAt(root,target,sub){if(root===target)return sub;var s=target.v<root.v?"l":"r";root[s]=replaceAt(root[s],target,sub);return fix(root)}
function path(n,k){var p=[];while(n){p.push(n.v);if(n.v===k)break;n=k<n.v?n.l:n.r}return p}
D.avl=function(q){
  var root=null,steps=[];
  (q.data.start||[]).forEach(function(k){root=bstAdd(root,k)});
  var before0=clone(root);
  q.data.insert.forEach(function(k){
    var prev=clone(root);root=bstAdd(root,k);var raw=clone(root),bad=lowestBad(root,k),way=path(root,k);
    var onPath=way.slice(0,-1);
    if(onPath.length>1)steps.push({type:"pick",ask:"Insert <b>"+k+"</b>. Which is the <b>lowest</b> node whose slope is now 2 or −2?",options:onPath.map(function(v){return opt(v)}).concat([opt("none","No node")]),answer:bad?String(bad.v):"none",
      why:function(r){if(r==="none")return "Check the slopes along the path of "+k+": one of them has reached 2 or −2.";
        if(!bad)return "Every node on the path still has slope −1, 0 or 1.";return "Walk up from "+k+" and stop at the first node with slope 2 or −2; "+r+" is not the first."},
      hints:["Only nodes on the insertion path can change: "+onPath.join(" → ")+".","Starting at "+onPath[onPath.length-1]+" and moving up, compare the heights of the two sides."],
      done:bad?"Node "+bad.v+" is the lowest unbalanced node.":"The tree stays balanced.",view:function(){return "<p>Before inserting "+k+" (labels are slopes):</p>"+treeView(prev)}});
    if(!bad)return;
    var s=ht(bad.l)>ht(bad.r)?"l":"r",child=bad[s],o=s==="l"?"r":"l",straight=k<child.v?(s==="l"):(s==="r");
    var name=(s+(straight?s:o)).toUpperCase(),pivot=straight?child:child[o],top=pivot.v,badV=bad.v,childV=child.v;
    steps.push({type:"pick",ask:"Which case is it at node <b>"+badV+"</b>?",options:["LL","LR","RR","RL"].map(function(c){return opt(c)}),answer:name,
      why:function(){return "Read the first two moves from "+badV+" towards "+k+": the first move gives the first letter, the second gives the second."},
      hints:["From "+badV+", which way do you go to reach "+k+"? Then which way from there?","The path from "+badV+" is "+path(raw,k).slice(path(raw,k).indexOf(badV)).join(" → ")+"."],
      done:"It is the "+name+" case.",view:function(){return "<p>After a plain insert of "+k+":</p>"+treeView(raw)}});
    steps.push({type:"pick",ask:"After the "+(straight?"single":"double")+" rotation, which key is on top of this part of the tree?",options:path(raw,k).slice(path(raw,k).indexOf(badV)).map(function(v){return opt(v)}),answer:String(top),
      why:function(){return "The new top is the middle value of the three nodes on the bend or line."},
      hints:["Look at the three nodes starting at "+badV+" on the path to "+k+".","Put those three keys in order. The middle one goes on top."],
      done:top+" moves to the top; subtrees keep their left-to-right order.",view:function(){return treeView(raw)}});
    var sub=straight?rot(bad,s):(bad[s]=rot(child,o),rot(bad,s));root=replaceAt(root,bad,sub);
    (function refix(n){if(!n)return;refix(n.l);refix(n.r);fix(n)})(root);
  });
  var end=clone(root);
  return {intro:q.data.start&&q.data.start.length?"Start from the AVL tree built from "+q.data.start.join(", ")+".":"Start with an empty tree.",steps:steps,finalView:function(){return treeView(end)},summary:end?"Final tree height "+ht(end)+", root "+end.v+".":"",result:{root:end,start:before0}};
};

/* ---------- binary heap: one swap at a time ---------- */
D.heap=function(q){
  var a=q.data.start.slice(),max=!!q.data.max,steps=[];
  function better(x,y){return max?x>y:x<y}
  function view(arr,hl,note){return function(){return "<p>"+note+"</p>"+P.heapSVG(arr,{hl:hl})}}
  q.data.ops.forEach(function(op){
    var i;
    if(op[0]==="insert"){
      a.push(op[1]);i=a.length-1;
      while(i>0){
        (function(){
          var p=(i-1)>>1,now=a.slice(),x=a[i],swap=better(x,a[p]),pv=a[p],at=i;
          steps.push({type:"pick",ask:"Inserting <b>"+op[1]+"</b>: it is at index "+at+", its parent (index "+p+") holds "+pv+". Swap or stop?",options:[opt("swap","Swap with the parent"),opt("stop","Stop here")],answer:swap?"swap":"stop",
            why:function(){return "In a "+(max?"max":"min")+"-heap the parent must be "+(max?"at least":"at most")+" its child. Compare "+pv+" with "+x+"."},
            hints:["Compare only the new item with its parent.","Parent "+pv+", child "+x+". Is the "+(max?"max":"min")+"-heap rule broken?"],
            done:swap?"Swap "+x+" up.":"Stop: the rule holds.",view:view(now,[at,p],"Array: "+list(now))});
        })();
        var p2=(i-1)>>1;if(!better(a[i],a[p2]))break;var t=a[i];a[i]=a[p2];a[p2]=t;i=p2;
      }
    }else{
      (function(){var now=a.slice();
        steps.push({type:"pick",ask:"<b>delete_"+(max?"max":"min")+"</b>: which item is moved to the root after the root is removed?",options:now.slice(1).map(function(v){return opt(v)}),answer:String(now[now.length-1]),
          why:function(){return "The shape must stay complete, so only the last position may disappear."},hints:["The array must lose its last slot.","Which value sits at index "+(now.length-1)+"?"],done:now[now.length-1]+" moves to the root.",view:view(now,[0],"Array: "+list(now))})})();
      var last=a.pop();a[0]=last;i=0;
      while(2*i+1<a.length){
        var l=2*i+1,r=l+1,c=r<a.length&&better(a[r],a[l])?r:l;
        (function(){
          var now=a.slice(),at=i,child=c,kids=[l,r].filter(function(j){return j<now.length}),swap=better(now[child],now[at]);
          steps.push({type:"pick",ask:"<b>"+now[at]+"</b> is at index "+at+". What happens next?",options:kids.map(function(j){return opt(j,"Swap with "+now[j])}).concat([opt("stop","Stop here")]),answer:swap?String(child):"stop",
            why:function(r2){if(r2==="stop")return "A child is "+(max?"larger":"smaller")+" than "+now[at]+", so the rule is still broken.";
              if(!swap)return now[at]+" already satisfies the heap rule against both children.";return "Swap with the "+(max?"larger":"smaller")+" child, otherwise the other child breaks the rule."},
            hints:["Children of index "+at+": "+kids.map(function(j){return now[j]+" (index "+j+")"}).join(", ")+".","Pick the "+(max?"larger":"smaller")+" child and compare it with "+now[at]+"."],
            done:swap?"Swap with "+now[child]+".":"Stop: the rule holds.",view:view(now,[at].concat(kids),"Array: "+list(now))});
        })();
        if(!better(a[c],a[i]))break;var t2=a[c];a[c]=a[i];a[i]=t2;i=c;
      }
    }
  });
  var end=a.slice();
  return {intro:"Start: "+list(q.data.start),steps:steps,finalView:function(){return P.heapSVG(end,{})},summary:"Final array "+list(end)+".",result:{array:end}};
};

/* ---------- interval scheduling: sorted by finish ---------- */
D.interval=function(q){
  var items=q.data.items.slice().sort(function(a,b){return a[2]-b[2]||(a[0]<b[0]?-1:1)}),free=-Infinity,chosen=[],log=[],steps=[];
  items.forEach(function(x){
    var take=x[1]>=free,rows=log.slice(),until=free;
    steps.push({type:"pick",ask:"Next by finish time: <b>"+x[0]+" ("+x[1]+", "+x[2]+")</b>. Take it or skip it?",options:[opt("take","Take"),opt("skip","Skip")],answer:take?"take":"skip",
      why:function(){return take?x[0]+" starts at "+x[1]+", which is not before the room is free.":x[0]+" starts at "+x[1]+" while the room is busy until "+until+"."},
      hints:[until===-Infinity?"Nothing is booked yet.":"The last accepted activity finishes at "+until+".","Compare the start "+x[1]+" with that finish time; equal is allowed."],
      done:(take?"Take ":"Skip ")+x[0]+".",view:function(){return "<p>Sorted by finish: "+items.map(function(y){return y[0]+"("+y[1]+","+y[2]+")"}).join(" ")+"</p>"+tbl(["Activity","Decision","Room free from"],rows)}});
    if(take){free=x[2];chosen.push(x[0])}
    log.push([x[0],take?"take":"skip",String(free)]);
  });
  return {intro:"One room. An activity may start exactly when another ends.",steps:steps,finalView:function(){return tbl(["Activity","Decision","Room free from"],log)},summary:chosen.length+" activities: "+chosen.join(", ")+".",result:{chosen:chosen}};
};

/* ---------- is this a possible search path in a BST? keep the allowed range ---------- */
D.bstpath=function(q){
  var seq=q.data.path,lo=null,hi=null,steps=[],log=[],bad=null;
  for(var i=0;i<seq.length-1&&bad===null;i++){
    (function(){
      var k=seq[i],next=seq[i+1],L=lo,H=hi,rows=log.slice();
      var nl=next>k?k:L,nh=next<k?k:H,ans=[nl===null?"":String(nl),nh===null?"":String(nh)];
      steps.push({type:"fill",ask:"At <b>"+k+"</b> the search moves to <b>"+next+"</b> ("+(next>k?"right":"left")+"). What range must <em>every later key</em> lie in? Leave a box empty if there is no limit.",fields:["greater than","less than"],answer:ans,
        why:function(){return "Going "+(next>k?"right adds the lower limit ":"left adds the upper limit ")+k+". The other limit stays as it was."},
        hints:["Old range: greater than "+(L===null?"no limit":L)+", less than "+(H===null?"no limit":H)+".","Moving "+(next>k?"right":"left")+" changes only one side."],
        done:"Range: ("+(nl===null?"−∞":nl)+", "+(nh===null?"∞":nh)+").",view:function(){return "<p>Path: "+seq.join(", ")+"</p>"+tbl(["At","Move to","Allowed range"],rows)}});
      lo=nl;hi=nh;log.push([String(k),String(next),"("+(lo===null?"−∞":lo)+", "+(hi===null?"∞":hi)+")"]);
      var ok=(lo===null||next>lo)&&(hi===null||next<hi),L2=lo,H2=hi,rows2=log.slice();
      steps.push({type:"pick",ask:"Is <b>"+next+"</b> inside that range?",options:[opt("yes","Yes, continue"),opt("no","No, impossible path")],answer:ok?"yes":"no",
        why:function(){return "Check "+next+" against both limits, not only the newest one."},hints:["Range ("+(L2===null?"−∞":L2)+", "+(H2===null?"∞":H2)+").","Is "+next+" above the lower limit and below the upper limit?"],
        done:ok?next+" is allowed.":next+" breaks the range, so no BST can produce this path.",view:function(){return "<p>Path: "+seq.join(", ")+"</p>"+tbl(["At","Move to","Allowed range"],rows2)}});
      if(!ok)bad=next;
    })();
  }
  return {intro:"Is this a possible root-to-leaf search path? "+seq.join(", "),steps:steps,finalView:function(){return tbl(["At","Move to","Allowed range"],log)},summary:bad===null?"Every key stayed in range: the path is possible.":"The path is impossible: "+bad+" is out of range.",result:{possible:bad===null}};
};

/* ---------- inversions: count the smaller items to the right ---------- */
D.inversions=function(q){
  var a=q.data.list,steps=[],log=[],total=0;
  a.slice(0,-1).forEach(function(x,i){
    var right=a.slice(i+1),small=right.filter(function(y){return y<x}),rows=log.slice(),sum=total;
    steps.push({type:"fill",ask:"Element <b>"+x+"</b> (position "+i+"): how many <b>smaller</b> numbers stand to its right?",fields:["count"],answer:[String(small.length)],
      why:function(r){return +r[0]>small.length?"Count only strictly smaller numbers, and only to the right.":"Look at every number after "+x+"."},
      hints:["To the right: "+right.join(", ")+".","Tick each of those that is below "+x+"."],done:x+" gives "+small.length+(small.length?" ("+small.join(", ")+")":"")+". Running total "+(sum+small.length)+".",
      view:function(){return "<p>"+list(a)+"</p>"+tbl(["Element","Smaller to the right","Total"],rows)}});
    total+=small.length;log.push([String(x),String(small.length),String(total)]);
  });
  return {intro:list(a),steps:steps,finalView:function(){return tbl(["Element","Smaller to the right","Total"],log)},summary:"Total inversions: "+total+".",result:{total:total}};
};

/* ---------- Median of Medians, with index len//2 ---------- */
D.mom=function(q){
  var cur=q.data.list.slice(),steps=[],round=0,result;
  while(cur.length>5){
    round++;var med=[];
    for(var i=0;i<cur.length;i+=5){
      (function(){
        var block=cur.slice(i,i+5),s=block.slice().sort(function(x,y){return x-y}),m=s[s.length>>1],n=i/5+1,r=round,arr=cur.slice(),sofar=med.slice();
        steps.push({type:"fill",ask:"Round "+r+", block "+n+": <b>"+list(block)+"</b>. Its median (index len//2 after sorting)?",fields:["median"],answer:[String(m)],
          why:function(){return "Sort the block first, then take index "+(s.length>>1)+"."},hints:["Sort the "+block.length+" items.","Sorted: "+list(s)+". Which is at index "+(s.length>>1)+"?"],done:"Median "+m+".",
          view:function(){return "<p>List: "+list(arr)+"</p><p>Medians so far: "+list(sofar)+"</p>"}});
        med.push(m);
      })();
    }
    cur=med;
  }
  var s=cur.slice().sort(function(x,y){return x-y});result=s[s.length>>1];
  var final=cur.slice();
  steps.push({type:"fill",ask:"At most five items remain: <b>"+list(final)+"</b>. What does <code>MoM</code> return?",fields:["answer"],answer:[String(result)],why:function(){return "Sort what is left and take index len//2."},
    hints:["No more blocks are needed.","Sorted: "+list(s)+"."],done:"MoM returns "+result+".",view:function(){return "<p>Remaining: "+list(final)+"</p>"}});
  return {intro:list(q.data.list),steps:steps,finalView:function(){return "<p>Remaining: "+list(final)+"</p>"},summary:"MoM returns "+result+".",result:{value:result}};
};

/* ---------- the card ---------- */
function same(step,r){
  if(step.type==="pick")return r===step.answer;
  if(step.type==="multi")return r.slice().sort().join("|")===step.answer.slice().sort().join("|");
  return r.every(function(v,i){return v===step.answer[i]});
}
function answerText(step){
  function label(v){var o=step.options.filter(function(x){return x.v===v})[0];return o?o.label:v}
  if(step.type==="pick")return label(step.answer);
  if(step.type==="multi")return step.answer.map(label).join(" and ");
  return step.fields.map(function(f,i){return f+" = "+(step.answer[i]===""?"none":step.answer[i])}).join(", ");
}
P.drillCard=function(q,opt){
  opt=opt||{};
  var S=P.load(),model=D[q.kind](q),steps=model.steps,card=el("div","qcard trcard");
  var k,wrong,hints,shown,hintAt,done,recorded,told=false,picked,inputs,checkBtn;
  card.innerHTML='<div class="qh"><b>'+esc(q.label||"Step-by-step practice")+'</b><span class="qid" title="Question id">id '+esc(q.id)+'</span><span class="pill">step by step</span><span class="status"></span></div>'
    +'<div class="qb"><div class="stem">'+md(q.stem)+'</div><p class="tr-edges">'+esc(model.intro)+'</p><div data-slot="view"></div><div data-slot="ask"></div><div data-slot="hints"></div><div data-slot="msg" aria-live="polite"></div><div class="qa"></div><div data-slot="res"></div></div>';
  function slot(n){return card.querySelector("[data-slot="+n+"]")}
  var view=slot("view"),ask=slot("ask"),hz=slot("hints"),msg=slot("msg"),res=slot("res"),qa=card.querySelector(".qa");
  function button(text,cls,fn){var b=el("button",cls,esc(text));b.type="button";b.onclick=fn;return b}
  function say(kind,html){msg.innerHTML=html?'<div class="verdict '+kind+'">'+html+"</div>":""}
  function record(ok,conf){var r=S.ans[q.id]||{n:0};if(!recorded){r.n=(r.n||0)+1;recorded=true}r.ok=ok;r.conf=conf;r.t=Date.now();r.topic=q.topicId;S.ans[q.id]=r;if(ok)S.solved[q.id]=1;P.save()}
  function tell(ok){if(!told&&opt.onDone){told=true;opt.onDone(ok,card)}}
  function miss(text){wrong++;record(false,"none");say("bad",text)}
  /* after a move by the reader, keep keyboard focus inside the card */
  function refocus(){var f=ask.querySelector("input")||ask.querySelector("button")||qa.querySelector("button");if(f&&f.focus)try{f.focus({preventScroll:true})}catch(e){}}
  function draw(){
    hintAt=0;hz.innerHTML="";picked=[];inputs=[];checkBtn=null;ask.innerHTML="";
    view.innerHTML='<div class="fig">'+P.scrollFig(done?model.finalView():steps[k].view())+"</div>";P.math(view);
    if(!done){
      var s=steps[k];ask.appendChild(el("p","tr-q","<b>Step "+(k+1)+" of "+steps.length+".</b> "+s.ask));
      if(s.type==="fill"){
        var grid=el("div","tr-grid");
        s.fields.forEach(function(f){var lab=el("label",null,"<span>"+esc(f)+"</span>"),inp=el("input","field");inp.type="text";inp.inputMode="numeric";inp.autocomplete="off";inp.setAttribute("aria-label",f);
          inp.onkeydown=function(e){if(e.key==="Enter"){e.preventDefault();check()}};lab.appendChild(inp);grid.appendChild(lab);inputs.push(inp)});
        ask.appendChild(grid);
      }else{
        var row=el("div","tr-pick");
        s.options.forEach(function(o){var b=button(o.label,"btn ghost",function(){
          if(s.type==="pick"){grade(o.v);return}
          var at=picked.indexOf(o.v);if(at>=0)picked.splice(at,1);else picked.push(o.v);b.classList.toggle("on");b.setAttribute("aria-pressed",at<0?"true":"false")});
          if(s.type==="multi")b.setAttribute("aria-pressed","false");row.appendChild(b)});
        ask.appendChild(row);
      }
    }
    drawButtons();
  }
  function drawButtons(){
    qa.innerHTML="";
    if(done){qa.appendChild(button("Try it again","btn ghost",function(){reset();refocus()}));return}
    if(steps[k].type!=="pick"){checkBtn=button("Check this step","btn",check);qa.appendChild(checkBtn)}
    var h=button(hintAt?"Another hint":"Need a hint?","btn ghost",giveHint);if(hintAt>=2)h.disabled=true;qa.appendChild(h);
    qa.appendChild(button("Show this step","btn ghost",showStep));
    qa.appendChild(button("I give up, show me","btn ghost",function(){card.reveal()}));
  }
  function giveHint(){var hs=steps[k].hints;if(hintAt>=hs.length)return;hz.insertAdjacentHTML("beforeend",'<div class="hint"><b>Hint '+(hintAt+1)+":</b> "+esc(hs[hintAt])+"</div>");hintAt++;hints++;drawButtons()}
  function check(){
    var s=steps[k];
    if(s.type==="multi"){if(picked.length!==s.need){say("skip","Choose exactly "+s.need+". This is not counted.");return}grade(picked.slice());return}
    var vals=inputs.map(function(i){var v=i.value.trim();return v===""?"":/^-?\d+$/.test(v)?String(+v):null});
    if(vals.indexOf(null)>=0||vals.every(function(v,i){return v===""&&s.answer[i]!==""})){say("skip","Type whole numbers. This is not counted.");return}
    grade(vals);
  }
  function grade(r){
    var s=steps[k];
    if(!same(s,r)){inputs.forEach(function(i,n){var bad=r[n]!==s.answer[n];i.classList.toggle("bad",bad);if(bad)i.setAttribute("aria-invalid","true")});miss("Not yet. "+esc(s.why(r)));return}
    say("ok",esc(s.done));next();refocus();
  }
  function next(){k++;if(k<steps.length)draw();else finish()}
  function showStep(){var s=steps[k];shown++;record(false,"gave-up");say("skip","Answer: <b>"+esc(answerText(s))+"</b>. "+esc(s.done));next();refocus()}
  function finish(){
    done=true;draw();var ok=!wrong&&!shown;record(ok,ok?(hints?"Unsure":"none"):(shown?"gave-up":"none"));card.classList.add(ok?"ok":"bad");
    var how=ok?(hints?"Complete, using "+hints+" hint"+(hints===1?"":"s")+". It is listed under Mistakes as not yet secure.":"Complete with no mistakes and no hints.")
      :"Complete, with "+wrong+" wrong check"+(wrong===1?"":"s")+" and "+shown+" step"+(shown===1?"":"s")+" shown. It is listed under Mistakes, so you can retry it later.";
    say(ok?"ok":"skip",how+"<br>"+esc(model.summary));tell(ok);
  }
  function fullList(){return '<div class="sol"><h4>Step by step</h4><ol>'+steps.map(function(s){return "<li>"+esc(s.done)+"</li>"}).join("")+"</ol></div>"}
  function reset(){k=0;wrong=0;hints=0;shown=0;done=false;recorded=false;card.classList.remove("ok","bad");res.innerHTML="";card._peeked=false;say("","");draw()}
  card.reveal=function(){if(done)return;record(false,"gave-up");done=true;draw();card.classList.add("bad");say("skip","Shown without finishing. It counts as a miss and is listed under Mistakes, so you can retry it later.<br>"+esc(model.summary));res.innerHTML=fullList();tell(false)};
  card.peek=function(){if(done||card._peeked)return;card._peeked=true;res.innerHTML='<div class="verdict skip">Shown by Expand all. Not counted as an attempt.</div>'+fullList()+"<p>"+esc(model.summary)+"</p>"};
  card.grade=function(){};card.getResp=function(){return []};card.hasResp=function(){return false};card.getConf=function(){return null};
  card._keys={done:function(){return done},pick:function(){return false},submit:function(){if(done||!checkBtn)return false;check();return true}};
  reset();
  var prev=S.ans[q.id];
  if(prev&&opt.showPrev!==false)card.querySelector(".status").innerHTML=prev.ok?'<span class="pill ok">solved before'+(prev.conf==="Unsure"?", not yet secure":"")+"</span>":'<span class="pill bad">missed before</span>';
  return card;
};
})();
