/* MAD 1 engine: quiz engine (C-2.5). One question card handles PYQs and [ADDED] questions:
 * MCQ, MSQ, NUM (tolerance / accepted list), SA (exact string), TF, COMP (child of a shared parent text). */
(function(){
"use strict";
var A=window.APP,esc=A.esc,el=A.el,L="ABCDEFGH";
A.ERROR_TAGS=["PREREQ","CONCEPT","RECOGNITION","METHOD","EXECUTION","ARITHMETIC","READING","EDGE CASE","MEMORY","TIME","TRACE","OFF-BY-ONE","BASE-CASE","COMPLEXITY"];
var TAGINFO={"[SRC]":["SRC","Key from the bank, checked by running"],"[DERIVED]":["DERIVED","Key derived by running or computing (the bank has none)"],"[FLAG]":["FLAG","Flagged: the bank or question has an error or ambiguity; read the note"],"[ADDED]":["ADDED","Exam-style question written for this site, not a PYQ"]};

A.qType=function(q){var t=q.type==="COMP"?(q.childType||"MCQ"):q.type;return t||"MCQ"};
A.qOptions=function(q){
  var t=A.qType(q),o=q.options;
  if((!o||!o.length)&&t==="TF")o=["True","False"];
  return (o||[]).map(function(x,i){return typeof x==="string"?{label:L[i],text:x}:{label:x.label||L[i],text:x.text!=null?x.text:""}});
};
function keySet(k,opts){
  if(k==null)return null;
  var arr=Array.isArray(k)?k:String(k).split(/\s*,\s*/);
  return arr.map(function(x){if(typeof x==="number")return x;var s=String(x).trim();if(/^[A-H]$/i.test(s))return L.indexOf(s.toUpperCase());if(/^true$/i.test(s))return 0;if(/^false$/i.test(s))return 1;return -1}).filter(function(i){return i>=0&&i<opts.length}).sort();
}
A.keyIdx=function(q,which){return keySet(which==="alt"?q.altKey:q.key,A.qOptions(q))};
function normStr(s){return String(s==null?"":s).trim().replace(/\s+/g," ")}
function numMatch(k,v,tol){
  var a=parseFloat(String(k).replace(/,/g,"")),b=parseFloat(String(v).replace(/,/g,""));
  if(isNaN(a)||isNaN(b))return false;return Math.abs(a-b)<=(+tol||0)+1e-9;
}
/* returns "key" | "alt" | null */
A.check=function(q,resp){
  var t=A.qType(q);
  if(t==="NUM"||t==="SA"){
    var v=normStr(resp);if(!v)return null;
    var keys=[].concat(q.key),alts=[].concat(q.altKey==null?[]:q.altKey).concat(q.accept||[]);
    function hit(k){return t==="NUM"||(typeof k==="number")?numMatch(k,v,q.tolerance):normStr(k)===v}
    if(keys.some(hit))return "key";if(alts.some(hit))return "alt";return null;
  }
  var r=(resp||[]).slice().sort().join(","),k=A.keyIdx(q),a=A.keyIdx(q,"alt");
  if(k&&k.join(",")===r)return "key";if(a&&a.length&&a.join(",")===r)return "alt";return null;
};
/* order: the card's display order (option index shown at each position). Letters always come from what is on screen. */
A.keyText=function(q,order){
  var t=A.qType(q);if(t==="NUM"||t==="SA")return String([].concat(q.key)[0])+(q.tolerance?" (± "+q.tolerance+")":"");
  return (A.keyIdx(q)||[]).map(function(i){return order?order.indexOf(i):i}).sort(function(a,b){return a-b}).map(function(p){return L[p]}).join(", ");
};
A.uidOf=function(q){return q.uid||("x:"+q.id)};
function recordAnswer(q,ok,conf,resp,tag){
  var S=A.load(),u=A.uidOf(q),rec=S.ans[u]||{n:0};
  rec.n=(rec.n||0)+1;rec.ok=!!ok;rec.conf=conf||"none";rec.t=Date.now();rec.resp=resp;rec.exam=q.exam||null;rec.topic=q.topicId||null;rec.concept=q.concept||null;rec.pyq=!!q.pyq;if(tag)rec.tag=tag;
  S.ans[u]=rec;
  if(q.topicId&&q.concept&&A.adapt){var ck=q.topicId+":"+q.concept;S.bkt[ck]=A.adapt.update(S.bkt[ck],!!ok,conf||"none",Date.now())}
  A.save();if(A.badge)A.badge();return rec;
}
A.recordAnswer=recordAnswer;

function badgeFor(q){
  var tg=q.tag||(q.pyq?"[SRC]":"[ADDED]"),i=TAGINFO[tg]||[tg.replace(/[\[\]]/g,""),""];
  return '<span class="tag '+i[0]+'" title="'+esc(i[1])+'">['+esc(i[0])+"]</span>"+(q.pyq?'<span class="ksrc ksrc-'+i[0]+'">'+(i[0]==="SRC"?"key from the bank":i[0]==="DERIVED"?"key derived by running":i[0]==="FLAG"?"key flagged":"")+"</span>":"");
}
function head(q){
  var lab=q.pyq?esc(q.paper||q.date||"")+(q.paper&&/^[A-Z][a-z]{2,3} \d{4}$|^[A-Z][a-z]+ \d{4}$/.test(q.paper)?' <small class="nodate">(day not given)</small>':"")+(q.qno?" · Q"+esc(q.qno):""):(q.diff?esc(q.diff)+" · ":"")+"Practice";
  var t=A.qType(q);
  return '<div class="qh"><b>'+lab+"</b>"+(q.pyq?'<span class="qid" title="Bank id">id '+esc(q.id)+"</span>":"")
    +(q.marks!=null?'<span class="pill">'+A.fmt(q.marks)+" mark"+(+q.marks===1?"":"s")+"</span>":"")
    +'<span class="pill">'+esc(q.type==="COMP"?"Comprehension · "+t:t)+"</span>"
    +(q.seconds?'<span class="pill" title="Time budget">'+Math.round(q.seconds/60*10)/10+" min</span>":"")
    +badgeFor(q)+'<span class="push status"></span>'+(q.pyq?'<span class="qact"></span>':"")+"</div>";
}
function noteFor(notes,lab){return notes&&(notes[lab]||notes[L.indexOf(lab)])}

/* q: question; opt: {mock, noConf, noHints, showPrev, onDone, shuffle} */
A.qcard=function(q,opt){
  opt=opt||{};
  var S=A.load(),card=el("div","qcard"),t=A.qType(q),opts=A.qOptions(q),multi=t==="MSQ",isText=t==="NUM"||t==="SA";
  var order=opts.map(function(_,i){return i});
  if(opt.shuffle&&!q.pyq&&q.shuffle!==false&&t!=="TF"){for(var i=order.length-1;i>0;i--){var j=Math.floor(Math.random()*(i+1)),x=order[i];order[i]=order[j];order[j]=x}}
  function keyText(){return A.keyText(q,order)}
  var sel=[],conf=null,done=false,hintsShown=0,tried=false,ctx={seen:null};
  card.dataset.uid=A.uidOf(q);card.setAttribute("aria-label","Question "+(q.pyq?q.id:q.id||""));
  var h=head(q);
  if(q.parent&&q.parent.text)h+='<details class="qparent" open><summary>Shared text for this comprehension (parent id '+esc(q.parent.id)+')</summary><div class="prose">'+A.renderRich(q.parent.text)+"</div></details>";
  h+='<div class="qb"><div class="stem prose">'+A.renderRich(q.stem)+'</div><div data-slot="extra"></div><div data-slot="ans"></div><div data-slot="warn" aria-live="polite"></div><div data-slot="hints" aria-live="polite"></div><div data-slot="conf"></div><div class="qa"></div><div data-slot="res" aria-live="polite"></div></div>';
  card.innerHTML=h;
  if(q.pyq){var act=card.querySelector(".qact");
    act.appendChild(A.pinButton("pyq:"+A.uidOf(q),function(){var m=A.topicMeta(q.topicId);return {kind:"pyq",title:(q.paper||"")+(q.qno?" Q"+q.qno:""),sub:(m?m.short+" · ":"")+A.fmt(+q.marks||0)+" marks · "+A.clip(A.plain(q.stem),110),href:"#pyq/"+A.uidOf(q)}}));
    act.appendChild(A.reportButton(A.uidOf(q),"#pyq/"+A.uidOf(q)));
    act.insertAdjacentHTML("beforeend",(window.NHPyq&&NHPyq.shareHTML?NHPyq.shareHTML("#pyq/"+A.uidOf(q)):""));}
  var extra=card.querySelector("[data-slot=extra]");
  if(q.fig){var f=el("figure","fig");f.innerHTML=A.figInner(q.fig)+(q.fig.caption?"<figcaption>"+A.inline(q.fig.caption)+"</figcaption>":"");extra.appendChild(f)}
  if(q.figureNote)extra.appendChild(el("p","fignote",'<b>Picture in the paper:</b> '+A.inline(q.figureNote)));
  if(q.tag==="[FLAG]"&&q.tagNote)extra.appendChild(el("div","flagbox","<b>[FLAG]</b> "+A.inline(q.tagNote)));
  var ans=card.querySelector("[data-slot=ans]"),optEls=[],inp=null;
  if(isText){
    ans.innerHTML='<div class="numin"><label>Your answer <input type="text" '+(t==="NUM"?'inputmode="decimal"':"")+' autocomplete="off" spellcheck="false" placeholder="'+(t==="NUM"?"a number":"type the exact text")+'"></label>'+(t==="SA"?'<small>Exact text, as the page would show it (spaces at the ends are ignored).</small>':q.tolerance?"<small>Accepted within ± "+esc(q.tolerance)+".</small>":"")+"</div>";
    inp=ans.querySelector("input");
  } else {
    var ol=el("div","opts");ol.setAttribute("role",multi?"group":"radiogroup");
    order.forEach(function(oi,pos){
      var o=opts[oi],d=el("div","opt"+(multi?" msq":""),'<span class="k2">'+L[pos]+'</span><div class="ot prose">'+A.renderRich(o.text)+"</div>");
      d.setAttribute("role",multi?"checkbox":"radio");d.setAttribute("aria-checked","false");d.tabIndex=0;d.dataset.oi=oi;
      function pick(){if(done)return;
        if(multi){var k=sel.indexOf(oi);if(k>=0)sel.splice(k,1);else sel.push(oi);d.classList.toggle("sel")}
        else{sel=[oi];optEls.forEach(function(x){x.classList.remove("sel");x.setAttribute("aria-checked","false")});d.classList.add("sel")}
        d.setAttribute("aria-checked",d.classList.contains("sel"));card.querySelector("[data-slot=warn]").innerHTML="";
      }
      d.onclick=function(e){if(e.target.closest(".cb-copy"))return;pick()};d.onkeydown=function(e){if(e.key===" "){e.preventDefault();pick()}};
      ol.appendChild(d);optEls.push(d);
    });
    if(multi)ans.appendChild(el("p","msqrule","Select all that apply. Marked right only when you pick exactly the correct set (no partial credit here)."));
    ans.appendChild(ol);
  }
  var cf=card.querySelector("[data-slot=conf]");
  if(!opt.noConf){cf.innerHTML='<div class="conf" role="group" aria-label="How sure are you?">How sure are you? '+["Sure","Unsure","Guess"].map(function(c){return '<button type="button" data-c="'+c+'" aria-pressed="false">'+c+"</button>"}).join("")+"</div>";
    A.$$("button",cf).forEach(function(b){b.onclick=function(){conf=b.dataset.c;A.$$("button",cf).forEach(function(x){x.classList.toggle("on",x===b);x.setAttribute("aria-pressed",x===b)})}})}
  var qa=card.querySelector(".qa"),res=card.querySelector("[data-slot=res]"),hz=card.querySelector("[data-slot=hints]"),warn=card.querySelector("[data-slot=warn]");
  card.getResp=function(){return isText?inp.value.trim():sel.slice()};
  card.hasResp=function(){var r=card.getResp();return isText?r!=="":r.length>0};
  card.order=order.slice();card.keyText=keyText;
  card.isDone=function(){return done};
  card.q=q;

  function hintList(){
    if(q.hints&&q.hints.length)return q.hints;
    var s=q.sol||{},out=[];
    if(s.clues)out.push(Array.isArray(s.clues)?s.clues.join("; "):s.clues);
    if(s.idea)out.push(s.idea);
    return out;
  }
  function paintReview(which){
    var K=A.keyIdx(q)||[],AK=A.keyIdx(q,"alt")||[];
    optEls.forEach(function(d){var oi=+d.dataset.oi,chosen=sel.indexOf(oi)>=0;d.classList.add("locked");d.classList.remove("sel","xp-key");
      if(K.indexOf(oi)>=0)d.classList.add("right");
      else if(chosen&&which==="alt"&&AK.indexOf(oi)>=0){d.classList.add("right","alsoacc");d.insertAdjacentHTML("beforeend",'<span class="alsoacc-l">also accepted</span>')}
      else if(chosen)d.classList.add("wrong");
      if(chosen)d.classList.add("picked");
    });
    if(inp)inp.disabled=true;
  }
  function optionNotesHTML(notes){
    if(!notes||isText)return "";
    var K=A.keyIdx(q)||[];
    return '<h4>Every option</h4>'+order.map(function(oi,pos){var lab=opts[oi].label,n=noteFor(notes,lab)||{},ok=K.indexOf(oi)>=0;
      if(typeof n==="string")n={why:n};
      return '<div class="optnote '+(ok?"t":"f")+'"><b>'+L[pos]+'</b><div class="prose">'+A.renderRich((ok?"**Right.** ":"**Wrong.** ")+(n.why||""))+(n.cause&&!ok?'<p class="cause"><span class="cause-l">Why did I fall for this?</span> '+A.inline(n.cause)+"</p>":"")+"</div></div>"}).join("");
  }
  function solutionPYQ(){
    var s=q.sol||{},w=el("div","sol");
    function sec(t,body){return body?"<h4>"+t+"</h4>"+body:""}
    function rr(x){return x==null?"":Array.isArray(x)?"<ul>"+x.map(function(y){return "<li>"+A.inline(y)+"</li>"}).join("")+"</ul>":'<div class="prose">'+A.renderRich(x)+"</div>"}
    w.innerHTML=(s.warn?'<div class="flagbox sol-warn"><b>Misprint in this question.</b> '+A.inline(s.warn)+"</div>":"")+sec("What is asked",rr(s.asked))+sec("What is given",rr(s.given))+sec("Clue words",rr(s.clues))+sec("The governing idea",rr(s.idea))
      +(s.method?'<div class="method-card"><span>Method card</span>'+A.inline(s.method)+"</div>":"")+'<h4>Worked method, one step at a time</h4><div data-slot="steps"></div>'
      +optionNotesHTML(s.optionNotes)
      +sec("Other methods",typeof s.other==="string"?(/^one practical method$/i.test(s.other.trim())?"":rr(s.other)):(s.other||[]).map(function(o){return '<div class="other"><b>'+A.inline(o.idea)+"</b><p><i>Cue:</i> "+A.inline(o.cue||"")+"</p><p><i>Trade-off:</i> "+A.inline(o.tradeoff||"")+"</p>"+(o.work?'<div class="prose">'+A.renderRich(o.work)+"</div>":"")+"</div>"}).join(""))
      +sec("Verification",rr(s.verify)+(s.asserts&&s.asserts.length?'<p class="asserts" title="'+esc(s.asserts.join(", "))+'">Checked by running the code in the pinned environment.</p>':"")+(s.range?"<p>Accepted range: "+A.inline(s.range)+"</p>":""))
      +sec("Trap",rr(s.trap))+sec("Recognition rule",rr(s.rule))
      +(s.transfer?'<h4>Transfer question</h4><div data-slot="transfer"></div>':"")
      +'<p class="keysrc">Key: '+badgeFor(q)+(q.repeatOf?' · same idea as <a href="#pyq/'+esc(q.repeatOf)+'">'+esc(q.repeatOf)+"</a> (this variant's own working is above)":"")+"</p>";
    A.standalone(w);var st=w.querySelector("[data-slot=steps]");if(st)st.replaceWith(A.stepReveal(s.steps||[],null,{gate:false}));
    var tr=w.querySelector("[data-slot=transfer]");if(tr){var tq=Object.assign({id:q.id+"-transfer",tag:"[ADDED]",topicId:q.topicId,concept:q.concept},s.transfer);tr.replaceWith(A.qcard(tq,{noConf:true,shuffle:true}))}
    w.insertAdjacentHTML("beforeend",finalStrip());
    return withVisual(w);
  }
  /* the answer, last and unmistakable: the stored key, with the option text for choice questions */
  function finalStrip(){
    var kt=keyText();if(!kt||kt==="undefined"||kt==="null")return "";
    var body;
    if(isText)body='<span class="ans">'+esc(kt)+"</span>";
    else{var K=A.keyIdx(q)||[];if(!K.length)return "";body=K.map(function(i){return order.indexOf(i)}).sort(function(a,b){return a-b}).map(function(p){return '<div class="final-o"><span class="ans">'+L[p]+'</span><div class="prose">'+A.renderRich(opts[order[p]].text)+"</div></div>"}).join("")}
    var alt=q.altKey!=null&&q.altKey!=="";
    return '<div class="final"><b>Final answer</b><div>'+body+(alt?'<small>Another answer is also accepted: see the [FLAG] note.</small>':"")+"</div></div>";
  }
  /* a question with its own visualizer (q.viz, or APP.pyqViz[id]) gets steps and picture side by side on wide screens */
  function withVisual(sol){
    var v=q.viz||(A.pyqViz&&A.pyqViz[q.id]);if(!v)return sol;
    var w=el("div","solx");w.dataset.view="split";
    var bar=el("div","solx-bar");bar.setAttribute("role","group");bar.setAttribute("aria-label","Solution view");
    [["split","Split"],["steps","Steps"],["visual","Visual"]].forEach(function(o,i){var b=el("button","chip"+(i?"":" on"),o[1]);b.type="button";b.dataset.view=o[0];b.setAttribute("aria-pressed",!i);
      b.onclick=function(){w.dataset.view=o[0];A.$$("button",bar).forEach(function(x){x.classList.toggle("on",x===b);x.setAttribute("aria-pressed",x===b)})};bar.appendChild(b)});
    var vis=el("div","solx-vis");vis.appendChild(A.blocks([].concat(v),{seen:null}));
    var grid=el("div","solx-grid");grid.appendChild(sol);grid.appendChild(vis);w.appendChild(bar);w.appendChild(grid);card.classList.add("has-viz");
    return w;
  }
  function solutionQ(){
    var w=el("div","sol");w.innerHTML='<h4>Why</h4><div class="prose">'+A.renderRich(q.explain||"")+"</div>"+optionNotesHTML(q.optionNotes)+(q.asserts&&q.asserts.length?'<p class="asserts" title="'+esc(q.asserts.join(", "))+'">Checked by running the code.</p>':"")+finalStrip();
    return withVisual(w);
  }
  function errorPicker(rec){
    var w=el("div","errtag",'<b>Why did I get this wrong?</b> <span class="errtag-c"></span>');
    var c=w.querySelector(".errtag-c");
    A.ERROR_TAGS.forEach(function(tg){var b=el("button","chip"+(rec&&rec.tag===tg?" on":""),esc(tg));b.type="button";b.onclick=function(){var S2=A.load(),r=S2.ans[A.uidOf(q)];if(r){r.tag=tg;A.save()}A.$$(".chip",c).forEach(function(x){x.classList.toggle("on",x===b)})};c.appendChild(b)});
    return w;
  }
  function tools(){
    var w=el("div","qtools");
    var sh=el("button","linkbtn",A.load().shaky[A.uidOf(q)]?"Marked as shaky":"Mark as shaky");sh.type="button";
    sh.onclick=function(){var S2=A.load(),u=A.uidOf(q);if(S2.shaky[u])delete S2.shaky[u];else S2.shaky[u]=Date.now();A.save();sh.textContent=S2.shaky[u]?"Marked as shaky":"Mark as shaky"};
    var ask=el("button","linkbtn","Ask me to explain");ask.type="button";
    function copyBox(kind){var ex=w.querySelector(".qnote");if(ex)ex.remove();var bx=el("div","qnote",'<label>Note (optional)<textarea class="field" rows="2"></textarea></label><button class="btn sm" type="button">Copy to clipboard</button>');w.appendChild(bx);
      bx.querySelector("button").onclick=function(){var r=card.getResp(),txt=JSON.stringify({kind:kind,site:"nerdhub/mad1",id:q.id,uid:A.uidOf(q),exam:q.exam||null,answer:isText?r:(r||[]).map(function(i){return opts[i]&&opts[i].label}),note:bx.querySelector("textarea").value},null,1);A.copy(txt,"Copied. Paste it into a chat or a message.");bx.remove()}}
    ask.onclick=function(){copyBox("explain")};
    w.appendChild(sh);if(!q.pyq)w.appendChild(A.reportButton(A.uidOf(q),null));w.appendChild(ask);return w;
  }
  /* Practice questions get one second try: the first wrong answer is recorded, then explained without giving the key. */
  function retry(){
    tried=true;recordAnswer(q,false,conf,card.getResp());
    var K=A.keyIdx(q)||[],why=isText?[]:order.map(function(oi,pos){var n=noteFor(q.optionNotes,opts[oi].label);if(typeof n==="string")n={why:n};
      return sel.indexOf(oi)>=0&&K.indexOf(oi)<0&&n&&n.why?"<li><b>"+L[pos]+":</b> "+A.inline(n.why)+"</li>":""}).filter(Boolean);
    optEls.forEach(function(d){var oi=+d.dataset.oi;if(sel.indexOf(oi)>=0&&(!multi||K.indexOf(oi)<0))d.classList.add("tried");d.classList.remove("sel");d.setAttribute("aria-checked","false")});
    sel=[];if(inp){inp.value="";inp.focus()}
    res.innerHTML='<div class="verdict bad">Not yet. Try once more before reading the answer.'+(why.length?"<ul>"+why.join("")+"</ul>":"")+"</div>";
    if(!why.length){var hb=card.querySelector(".hintbtn");if(hb&&!hb.disabled)hb.click()}
    A.math(res);
  }
  function finish(which,shown,canRetry){
    if(canRetry&&!which&&!shown&&!tried&&!q.pyq&&!opt.mock&&!opt.noRetry&&(isText||opts.length>2)){retry();return}
    done=true;var ok=!!which;
    card.classList.add(ok?"ok":"bad");paintReview(which);
    var rec=tried?A.load().ans[A.uidOf(q)]:recordAnswer(q,ok,shown?"gave-up":conf,card.getResp());
    if(q.pyq&&!shown&&window.nhTrack&&(!opt.mock||card.hasResp()))nhTrack("pyq_answered",{topic:q.topicId,qid:String(q.id),is_correct:ok,mode:opt.mock?"mock":null});
    var msg;
    if(tried&&ok)msg="Right on the second try. It is still saved as a miss, so it comes back in your mistakes.";
    else if(shown)msg=(tried?"Shown after one try":"Shown without an attempt")+". The answer is "+esc(keyText())+". It counts as a miss, so try a variation after reading.";
    else if(ok){msg=which==="alt"?"Accepted. Your answer is the also-accepted one; the primary key is "+esc(keyText())+". Read the [FLAG] note.":"Correct. The answer is "+esc(keyText())+".";
      if(conf&&conf!=="Sure")msg+=" You were not sure, so this stays <b>not yet secure</b>.";}
    else{msg="Not quite. The answer is "+esc(keyText())+".";if(conf==="Sure")msg+=" You were sure, so this is a <b>dangerous misconception</b>: read the explanation slowly.";
      if(isText&&A.qType(q)==="SA"&&normStr(card.getResp()).toLowerCase()===normStr([].concat(q.key)[0]).toLowerCase())msg+=" Check the capital letters: the page shows the text exactly.";}
    res.innerHTML='<div class="verdict '+(ok?"ok":shown?"skip":"bad")+'">'+msg+"</div>";
    qa.innerHTML="";cf.innerHTML="";warn.innerHTML="";
    if(!ok&&!shown)res.appendChild(errorPicker(rec));
    res.appendChild(q.sol?solutionPYQ():solutionQ());
    res.appendChild(tools());
    A.math(res);
    if(opt.onDone)opt.onDone(ok&&!tried,card);
  }
  card.grade=function(canRetry){if(done)return;finish(A.check(q,card.getResp()),false,canRetry===true)};
  card.reveal=function(){if(done)return;finish(null,true)};
  card._keys={done:function(){return done},pick:function(pos){if(!optEls[pos]||done)return false;optEls[pos].click();return true},submit:function(){return false}};
  if(opt.mock){return card}
  /* Expand all: show the solution without grading or recording an attempt; answering later still works */
  card.peek=function(){if(done||card._peeked)return;card._peeked=true;var d=el("div","peek");d.innerHTML='<div class="verdict skip">Shown by Expand all. Not counted as an attempt. The answer is '+esc(keyText())+".</div>";d.appendChild(q.sol?solutionPYQ():solutionQ());res.appendChild(d);A.math(d);
    var K=A.keyIdx(q)||[];optEls.forEach(function(o){if(K.indexOf(+o.dataset.oi)>=0)o.classList.add("xp-key")})};

  var sub=el("button","btn","Submit");sub.type="button";
  sub.onclick=function(){
    if(!card.hasResp()){A.toast(isText?"Type an answer first":"Pick an answer first");return}
    if(multi&&!sub.dataset.ok&&(sel.length===1||sel.length===opts.length)){sub.dataset.ok=1;warn.innerHTML='<p class="msqwarn">You picked '+(sel.length===1?"only one option":"every option")+'. Multiple-select questions usually have two or three right answers. Press Submit again to keep your choice.</p>';return}
    card.grade(true);
  };
  qa.appendChild(sub);
  if(inp)inp.onkeydown=function(e){if(e.key==="Enter"){e.preventDefault();sub.click()}};
  card._keys.submit=function(){if(done)return false;sub.click();return true};
  var hl=hintList();
  if(!opt.noHints&&hl.length){
    var hb=el("button","btn ghost hintbtn","Hint 1 of "+hl.length);hb.type="button";
    hb.onclick=function(){if(hintsShown<hl.length){var d=el("div","hint","<b>Hint "+(hintsShown+1)+":</b> "+A.inline(hl[hintsShown]));hz.appendChild(d);A.math(d);hintsShown++}
      if(hintsShown>=hl.length){hb.disabled=true;hb.textContent="No more hints"}else hb.textContent="Hint "+(hintsShown+1)+" of "+hl.length};
    qa.appendChild(hb);
  }
  var gv=el("button","btn ghost","Show solution");gv.type="button";gv.title="Counts as a miss";gv.onclick=function(){card.reveal()};qa.appendChild(gv);
  if(window.NHWriting)qa.appendChild(NHWriting.pencil());
  var prev=S.ans[A.uidOf(q)];
  if(prev&&opt.showPrev!==false){var st=card.querySelector(".status");st.innerHTML=prev.ok?'<span class="pill ok">solved before'+(prev.conf==="Unsure"||prev.conf==="Guess"?", not yet secure":"")+"</span>":'<span class="pill bad">missed before</span>'}
  A.math(card);
  return card;
};
})();

/* ---------- pinboard: stars kept in the saved state (so export and the optional sync carry them) ---------- */
(function(){
"use strict";
var A=window.APP,esc=A.esc,el=A.el,$$=A.$$;
function store(){return A.load().pins}
A.isPinned=function(key){var p=store()[key];return !!(p&&p.on)};
A.pinList=function(){var P=store();return Object.keys(P).filter(function(k){return P[k]&&P[k].on}).map(function(k){return Object.assign({key:k},P[k])}).sort(function(a,b){return (b.t||0)-(a.t||0)})};
/* meta: {kind:"pyq"|"trap", title, sub, href}. An unpinned key keeps only {on:false,t} for the merge. */
A.setPin=function(key,meta,on){
  var P=store();P[key]=on?{on:true,t:Date.now(),kind:meta.kind,title:meta.title,sub:meta.sub||"",href:meta.href}:{on:false,t:Date.now()};
  A.save();A.paintPins();
  window.dispatchEvent(new CustomEvent("nh-pins",{detail:{key:key,on:!!on}}));
};
function paintStar(b){var on=A.isPinned(b.dataset.pin);b.classList.toggle("on",on);b.setAttribute("aria-pressed",on);b.title=on?"Unpin":"Pin to your pinboard";b.setAttribute("aria-label",b.title)}
A.pinButton=function(key,meta){
  var b=el("button","pinbtn ni-star");b.type="button";b.dataset.pin=key;paintStar(b);
  b.onclick=function(e){e.preventDefault();e.stopPropagation();var on=!A.isPinned(key);A.setPin(key,on?(typeof meta==="function"?meta():meta):null,on)};
  return b;
};
function row(p){
  var li=el("li","pinrow");li.dataset.key=p.key;li.dataset.kind=p.kind;
  var href=/^#[\w\/:%.-]*$/.test(p.href||"")?p.href:"#pinned";   /* saved state may come from an imported file */
  li.innerHTML='<a href="'+esc(href)+'"><span class="pill">'+(p.kind==="pyq"?"Question":"Trap")+"</span> <b>"+A.inline(p.title)+"</b><small>"+esc(p.sub)+"</small></a>";
  var u=el("button","pinbtn ni-star on");u.type="button";u.title="Unpin";u.setAttribute("aria-label","Unpin "+A.plain(p.title));u.onclick=function(){A.setPin(p.key,null,false)};
  li.appendChild(u);return li;
}
/* every star, count and list on the page follows the saved pins */
A.paintPins=function(){
  var list=A.pinList(),n=list.length;
  $$("[data-pin]").forEach(paintStar);
  $$(".pin-n").forEach(function(c){c.textContent=n?String(n):""});
  $$("[data-pinlist]").forEach(function(box){
    var kind=box.dataset.filter||"",l=list.filter(function(p){return !kind||p.kind===kind});box.innerHTML="";
    if(!l.length){box.appendChild(el("p","mute pin-empty",n?"No pinned items of this kind.":"Nothing pinned yet. Tap the star on a past question or a trap to keep it here."));return}
    var ul=el("ul","pinlist");l.forEach(function(p){ul.appendChild(row(p))});box.appendChild(ul);A.math(box);
  });
  $$("[data-pinsec]").forEach(function(s){s.hidden=!n});
};

/* ---------- 1-click bug and typo reports: saved on this device first, then sent when the optional sync can ---------- */
var REASONS=["Wrong Answer","Typo / Wording","Visualizer Glitch","Other"],WAIT=6000;
A.reportKey=function(){return "nerdhub:"+A.manifest.slug+":reports"};
var memQueue=[];
A.reportQueue=function(){try{var q=JSON.parse(localStorage.getItem(A.reportKey())||"[]");return Array.isArray(q)?q:[]}catch(e){return memQueue}};
function keep(q){memQueue=q=q.slice(-50);try{localStorage.setItem(A.reportKey(),JSON.stringify(q))}catch(e){}}
function drop(id){keep(A.reportQueue().filter(function(x){return x.id!==id}))}
function send(entry){
  var s=window.APP_SYNC;
  if(!s||!s.report||navigator.onLine===false)return Promise.resolve(false);
  var timer;
  return Promise.race([
    Promise.resolve().then(function(){return s.report(entry.doc,entry.id)}).then(function(){drop(entry.id);return true},function(){return false}),
    new Promise(function(ok){timer=setTimeout(function(){ok(false)},WAIT)})
  ]).then(function(r){clearTimeout(timer);return r});
}
A.submitReport=function(doc){
  var entry={id:Date.now().toString(36)+Math.random().toString(36).slice(2,10),doc:doc};
  keep(A.reportQueue().concat(entry));
  /* once one gets through, the ones waiting on this device follow */
  return send(entry).then(function(ok){if(ok)A.reportQueue().reduce(function(p,e){return p.then(function(){return send(e)})},Promise.resolve());return ok});
};
A.reportText=function(d){return "nerdhub report\n"+["subject","itemId","route","timestamp","reason","note"].map(function(k){return k+": "+(k==="timestamp"?new Date(d[k]).toISOString():d[k])}).join("\n")};
A.openReport=function(itemId,route){
  if(document.querySelector("dialog.rpt"))return;
  var back=document.activeElement,d=el("dialog","rpt");route=route||location.hash||"#home";d.setAttribute("aria-labelledby","rpt-h");
  d.innerHTML='<form novalidate><h2 id="rpt-h">Report a problem</h2><p class="rpt-item">'+esc(itemId)+'</p><fieldset><legend>What is wrong?</legend>'
    +REASONS.map(function(r){return '<label><input type="radio" name="why" value="'+r+'"> <span>'+r+"</span></label>"}).join("")
    +'</fieldset><label class="rpt-note">Note (optional)<textarea class="field" rows="3" maxlength="1000"></textarea></label><p class="rpt-msg" role="alert"></p>'
    +'<p class="rpt-small">Sends the item, this page and the time. No name or answers.</p><div class="rpt-act"><button class="btn" type="submit">Send report</button><button class="btn ghost" type="button" data-close>Cancel</button></div></form>';
  document.body.appendChild(d);
  function gone(){window.removeEventListener("hashchange",close);if(d.isConnected)d.remove();if(back&&back.isConnected&&back.focus)back.focus({preventScroll:true})}
  function close(){if(d.open)d.close();gone()}
  d.addEventListener("close",gone);window.addEventListener("hashchange",close);
  d.addEventListener("keydown",function(e){e.stopPropagation()});   /* answer shortcuts must not reach the card behind */
  d.addEventListener("click",function(e){e.stopPropagation();if(e.target===d||e.target.closest("[data-close]"))close()});
  d.querySelector("form").onsubmit=function(e){
    e.preventDefault();var f=this,why=f.querySelector("input[name=why]:checked");
    if(!why){f.querySelector(".rpt-msg").textContent="Pick a reason first.";return}
    var doc={subject:A.manifest.slug,itemId:itemId,route:route,timestamp:Date.now(),reason:why.value,note:f.querySelector("textarea").value.trim().slice(0,1000)};
    f.innerHTML='<h2 id="rpt-h">Report a problem</h2><p class="rpt-done" role="status">Sending…</p><div class="rpt-act"><button class="btn ghost" type="button" data-close>Close</button></div>';
    if(window.nhTrack)nhTrack("report_submitted",{qid:doc.itemId});
    A.submitReport(doc).then(function(ok){
      var s=f.querySelector(".rpt-done");s.dataset.state=ok?"sent":"saved";
      s.textContent=ok?"Report sent. Thank you.":"Saved on this device. It could not be sent now; copy it to pass it on.";
      if(ok)return;
      var c=el("button","btn","Copy report");c.type="button";c.setAttribute("data-copy","");
      c.onclick=function(){
        var txt=A.reportText(doc);
        function manual(){if(f.querySelector(".rpt-text"))return;var t=el("textarea","field rpt-text");t.rows=7;t.readOnly=true;t.value=txt;t.setAttribute("aria-label","Report text");s.after(t);t.select();c.textContent="Select the text and copy it"}
        try{navigator.clipboard.writeText(txt).then(function(){c.textContent="Copied"},manual)}catch(err){manual()}
      };
      f.querySelector(".rpt-act").prepend(c);
    });
  };
  if(d.showModal)d.showModal();else d.setAttribute("open","");
};
A.reportButton=function(itemId,route){
  var b=el("button","rptbtn","Report");b.type="button";b.dataset.report=itemId;b.title="Report a wrong answer, typo or glitch";
  b.onclick=function(e){e.preventDefault();e.stopPropagation();A.openReport(itemId,typeof route==="function"?route():route)};
  return b;
};
})();
