/* Pinboard and 1-click reports. Loaded at start; Panic Mode (js/panic.js) is loaded only when it is opened. No network of its own. */
(function(){
"use strict";
var P=window.PDSA;
function meta(id){return P.manifest.topics.filter(function(m){return m.id===id})[0]}
var env={
  subject:"pdsa",queueKey:"pdsa-q2-pendingReports",
  version:function(){return P.ENGINE_VERSION},load:function(){return P.load()},save:function(){P.save()},
  esc:P.esc,plain:function(s){return P.plain(s)},toast:function(m){P.toast(m)},sync:function(){return window.PDSA_SYNC},
  qKey:function(q){return String(q.id)},
  qName:function(q){return (q.exam||"Past question")+(q.qno?" Q"+q.qno:"")},
  qHref:function(q){return "#topic-"+q.topicId+"/pyqs/"+q.id},
  topicName:function(id){var m=meta(id);return m?m.short:String(id||"")},
  secName:function(t,s){var T=P.topics[t],x=T&&(T.prereqs||[]).concat(T.sections).filter(function(y){return y.id===s})[0];return x?x.title:s},
  lessonHref:function(t,s){return "#topic-"+t+"/"+s}
};
P.marks=(function(){
/* ---------- pins: kept in the saved progress as pins[key]; an unpin stays as {on:0} so that sync cannot bring it back ---------- */
function pins(){var S=env.load();if(!S.pins||typeof S.pins!=="object")S.pins={};return S.pins}
function isOn(k){var p=pins()[k];return !!(p&&p.on)}
function list(){var P=pins();return Object.keys(P).filter(function(k){return P[k]&&P[k].on}).map(function(k){return Object.assign({key:k},P[k])}).sort(function(a,b){return b.t-a.t})}
/* newest change wins, key by key */
function merge(a,b){var o={};[b,a].forEach(function(m){Object.keys(m||{}).forEach(function(k){var x=m[k];if(x&&(!o[k]||(x.t||0)>=(o[k].t||0)))o[k]=x})});return o}
function set(k,info,on){
  var P=pins(),old=P[k],t=Math.max(Date.now(),old?(old.t||0)+1:0);
  P[k]=on?{on:1,t:t,kind:info.kind,label:info.label,sub:info.sub,href:info.href}:{on:0,t:t};
  env.save();paint();
  document.dispatchEvent(new CustomEvent("pins-changed",{detail:{key:k,on:!!on}}));
}
function starState(b){
  var on=isOn(b.dataset.pinBtn);b.setAttribute("aria-pressed",on);
  b.title=on?"Unpin":"Pin";b.setAttribute("aria-label",(on?"Unpin ":"Pin ")+b.dataset.pinName);
}
function paint(){
  var n=list().length;
  all(".mk-count").forEach(function(e){e.textContent=n?String(n):""});
  all("[data-pin-btn]").forEach(starState);
}
function all(s,r){return Array.prototype.slice.call((r||document).querySelectorAll(s))}
function btn(cls,text,fn){var b=document.createElement("button");b.type="button";b.className=cls;b.textContent=text;b.onclick=function(e){e.preventDefault();e.stopPropagation();fn(b)};return b}
function star(key,info){
  var b=btn("mk-star ni-star","",function(){set(key,info,!isOn(key))});b.dataset.pinBtn=key;b.dataset.pinName=info.label;starState(b);return b;
}
function reportBtn(itemId,name){var b=btn("mk-report","Report",function(){openReport(itemId,name)});b.setAttribute("aria-label","Report a problem with "+name);return b}
function clip(s,n){s=String(s||"").replace(/\s+/g," ").trim();return s.length>n?s.slice(0,n-1)+"…":s}
function hash(s){var h=5381,i;for(i=0;i<s.length;i++)h=((h<<5)+h+s.charCodeAt(i))>>>0;return h.toString(36)}
/* a past-question card: star, Report and Share in its header */
function card(el,q){
  var head=el.querySelector(".qh");if(!head)return;
  var name=env.qName(q),key="q:"+env.qKey(q),w=document.createElement("span");w.className="mk-acts";
  w.appendChild(star(key,{kind:"q",label:name,sub:clip(env.topicName(q.topicId)+" · "+env.plain(q.stem),110),href:env.qHref(q)}));
  w.appendChild(reportBtn(env.qKey(q),name));w.insertAdjacentHTML("beforeend",(window.NHPyq&&NHPyq.shareHTML?NHPyq.shareHTML(env.qHref(q)):""));head.appendChild(w);
}
/* a key lesson card (worked example, trap, what-if, contrast): a star above it */
var KINDS={ex:"Worked example",whatIf:"What if",contrast:"Contrast",mistakes:"Common mistakes",warn:"Trap",breaks:"When this breaks"};
function block(el,b,where){
  var kind=b.t==="co"?b.kind:b.t;if(!KINDS[kind]||!where)return el;
  var body=[b.t,b.kind||"",b.title||"",b.text||b.md||b.problem||b.base||b.diff||b.rows||""];
  var key="b:"+where.topic+":"+where.sec+":"+hash(JSON.stringify(body));
  var label=KINDS[kind]+(b.title&&b.title!==KINDS[kind]?": "+env.plain(b.title):"");
  var w=document.createElement("div");w.className="mk-bar";
  w.appendChild(star(key,{kind:"b",label:clip(label,90),sub:clip(env.topicName(where.topic)+" · "+env.secName(where.topic,where.sec),110),href:env.lessonHref(where.topic,where.sec)}));
  el.dataset.pinKey=key;el.insertBefore(w,el.firstChild);return el;
}
/* a lesson section: Report beside its kicker line */
function section(art,where){
  var k=art.querySelector(".kicker");if(!k)return;
  k.appendChild(reportBtn("lesson:"+where.topic+":"+where.sec,"the lesson "+env.secName(where.topic,where.sec)));
}
/* ---------- the pinned list (also the top of Panic Mode) ---------- */
var focusKey=null;
function safeHref(h){return /^#[\w\-\/:.%]*$/.test(h||"")?h:"#home"}
function drawPins(box,filter){
  var items=list().filter(function(p){return !filter||p.kind===filter});
  box.innerHTML="";
  if(!items.length){box.innerHTML='<p class="mk-empty">'+(list().length?"Nothing of this kind is pinned.":"Nothing pinned yet. Press the star on a past question or a key lesson card and it is kept here.")+"</p>";return}
  var ul=document.createElement("ul");ul.className="mk-list";
  items.forEach(function(p){
    var li=document.createElement("li");li.dataset.key=p.key;
    li.innerHTML='<a href="'+env.esc(safeHref(p.href))+'"><b>'+env.esc(p.label)+'</b><small>'+(p.kind==="q"?"Past question":"Lesson card")+" · "+env.esc(p.sub)+"</small></a>";
    li.querySelector("a").onclick=function(){if(p.kind==="b")seek(p.key)};
    var u=btn("mk-unpin","Unpin",function(){set(p.key,p,false)});u.setAttribute("aria-label","Unpin "+p.label);li.appendChild(u);ul.appendChild(li);
  });
  box.appendChild(ul);
}
/* after following a pinned lesson card, bring that card into view */
function seek(key){
  focusKey=key;var tries=0;
  (function look(){
    if(focusKey!==key)return;
    var e=document.querySelector('[data-pin-key="'+key+'"]');
    if(e){focusKey=null;var d=e.parentElement&&e.parentElement.closest("details");while(d){d.open=true;d=d.parentElement&&d.parentElement.closest("details")}setTimeout(function(){e.scrollIntoView({block:"center",behavior:"instant"});e.classList.add("mk-flash")},120);return}
    /* a card inside a closed "go deeper" part is only built when that part opens */
    if(tries===8)all("#main details:not([open])").forEach(function(d){if(/(^| )deep( |$)/.test(d.className))d.open=true});
    if(++tries<30)setTimeout(look,100);
  })();
}
function pinnedPage(root){
  var p=document.createElement("div");p.className="page mk-page";
  p.innerHTML='<h1>Pinned</h1><p class="sub">Questions and lesson cards you starred. Saved with your progress on this device, and synced if you sign in.</p>'
    +'<div class="mk-tabs" role="group" aria-label="Show"></div><div data-mk="pins" aria-live="polite"></div><div data-mk="queue"></div>';
  root.appendChild(p);
  var tabs=p.querySelector(".mk-tabs"),box=p.querySelector('[data-mk="pins"]'),cur="";
  [["","All"],["q","Past questions"],["b","Lesson cards"]].forEach(function(t){var b=btn("mk-tab","",function(){cur=t[0];draw()});b.dataset.f=t[0];b.dataset.name=t[1];tabs.appendChild(b)});
  function draw(){
    all(".mk-tab",tabs).forEach(function(b){var f=b.dataset.f,n=list().filter(function(x){return !f||x.kind===f}).length;b.textContent=b.dataset.name+" ("+n+")";b.setAttribute("aria-pressed",f===cur)});
    drawPins(box,cur);drawQueue(p.querySelector('[data-mk="queue"]'));
  }
  function changed(){if(!document.body.contains(p)){document.removeEventListener("pins-changed",changed);document.removeEventListener("reports-changed",changed);return}draw()}
  document.addEventListener("pins-changed",changed);document.addEventListener("reports-changed",changed);draw();
}

/* ---------- reports: sent when the optional sync is signed in and online, otherwise kept on this device ---------- */
var REASONS=["Wrong Answer","Typo / Wording","Visualizer Glitch","Other"];
var memQ=[],SEND_MS=8000,flushing=false;
function pending(){try{var r=localStorage.getItem(env.queueKey);var a=r?JSON.parse(r):memQ;return Array.isArray(a)?a:[]}catch(e){return memQ}}
function keep(a){memQ=a.slice(-50);try{localStorage.setItem(env.queueKey,JSON.stringify(memQ))}catch(e){}document.dispatchEvent(new CustomEvent("reports-changed"))}
function queue(r){keep(pending().filter(function(x){return x.rid!==r.rid}).concat(r))}
function drop(rid){var a=pending();if(a.some(function(x){return x.rid===rid}))keep(a.filter(function(x){return x.rid!==rid}))}
/* resolves true when the report reached the server, false when it has to wait */
function send(r){
  var p=null;
  try{var s=env.sync();if(s&&s.report&&navigator.onLine)p=s.report(r)}catch(e){p=null}
  if(!p)return Promise.resolve(false);
  return new Promise(function(done){
    var t=setTimeout(function(){done(false)},SEND_MS);
    /* a write that lands after the wait still leaves the queue */
    p.then(function(){clearTimeout(t);drop(r.rid);done(true)},function(){clearTimeout(t);done(false)});
  });
}
function submit(r){return send(r).then(function(ok){if(!ok)queue(r);return ok})}
function flush(){
  if(flushing)return;flushing=true;
  (function next(){var r=pending()[0];if(!r){flushing=false;return}send(r).then(function(ok){if(ok)next();else flushing=false})})();
}
window.addEventListener("online",function(){setTimeout(flush,1500)});
function text(r){return JSON.stringify(r,null,1)}
function copy(t,area){
  function manual(){if(!area)return;area.hidden=false;area.value=t;area.focus();area.select();env.toast("Copy is blocked here; select the text instead")}
  try{navigator.clipboard.writeText(t).then(function(){env.toast("Report copied")},manual)}catch(e){manual()}
}
function drawQueue(box){
  var a=pending();box.innerHTML="";if(!a.length)return;
  box.innerHTML='<section class="mk-queue"><h2>Reports waiting on this device ('+a.length+')</h2><p class="mk-small">They are sent when you are signed in and online. You can also copy them and send them yourself.</p><textarea class="mk-copytext" rows="6" readonly hidden aria-label="Report text"></textarea></section>';
  var s=box.firstChild;s.appendChild(btn("mk-btn","Copy reports",function(){copy(text(a),s.querySelector("textarea"))}));
}
function openReport(itemId,name){
  if(document.querySelector("dialog.mk-dlg"))return;
  var d=document.createElement("dialog"),back=document.activeElement;d.className="mk-dlg";d.setAttribute("aria-labelledby","mk-dlg-h");
  d.innerHTML='<form method="dialog" novalidate><h2 id="mk-dlg-h">Report a problem</h2><p class="mk-small">About '+env.esc(name)+'</p><fieldset><legend>What is wrong?</legend>'
    +REASONS.map(function(r){return '<label><input type="radio" name="mk-reason" value="'+env.esc(r)+'"> '+env.esc(r)+"</label>"}).join("")
    +'</fieldset><label class="mk-note">Note (optional)<textarea rows="3" maxlength="500"></textarea></label>'
    +'<p class="mk-small">Sends the reason, your note, the item, this page address, the time and the site version to the site owner. Do not put personal details in the note.</p>'
    +'<p class="mk-err" role="alert" hidden>Choose what is wrong first.</p><div class="mk-row"><button type="submit" class="mk-btn mk-primary">Send report</button><button type="button" class="mk-btn mk-cancel">Cancel</button></div></form>';
  document.body.appendChild(d);
  function close(){if(d.open)d.close();else gone()}
  function gone(){d.remove();if(back&&back.isConnected&&back.focus)try{back.focus({preventScroll:true})}catch(e){}}
  d.addEventListener("close",gone);
  /* page shortcuts must not act on the question behind the dialog */
  d.addEventListener("keydown",function(e){e.stopPropagation()});
  d.addEventListener("click",function(e){if(e.target===d)close()});
  d.querySelector(".mk-cancel").onclick=close;
  var form=d.querySelector("form"),busy=false;
  form.onsubmit=function(e){
    e.preventDefault();if(busy)return;
    var c=form.querySelector("input:checked");if(!c){form.querySelector(".mk-err").hidden=false;return}
    busy=true;
    var r={rid:Date.now().toString(36)+Math.random().toString(36).slice(2,8),subject:env.subject,itemId:String(itemId),route:location.hash||"#home",
      timestamp:new Date().toISOString(),engineVersion:env.version(),reason:c.value,note:form.querySelector("textarea").value.trim().slice(0,500)};
    var go=form.querySelector(".mk-primary");go.disabled=true;go.textContent="Sending…";
    if(window.nhTrack)nhTrack("report_submitted",{qid:r.itemId});
    submit(r).then(function(ok){done(r,ok)});
  };
  function done(r,ok){
    if(!d.isConnected){env.toast(ok?"Report sent":"Report saved on this device");return}
    form.innerHTML='<h2 id="mk-dlg-h">'+(ok?"Report sent":"Report saved on this device")+'</h2><p role="status" class="mk-status">'+(ok?"Thank you. The site owner has it.":"It could not be sent now (offline, signed out, or the server did not accept it). It is kept here and tried again when you are signed in and online. You can also copy it and send it yourself.")+'</p><textarea class="mk-copytext" rows="7" readonly hidden aria-label="Report text"></textarea><div class="mk-row"></div>';
    var row=form.querySelector(".mk-row"),area=form.querySelector("textarea");
    row.appendChild(btn("mk-btn","Copy report",function(){copy(text(r),area)}));
    var x=btn("mk-btn mk-primary mk-done","Close",close);row.appendChild(x);x.focus();
  }
  if(d.showModal)d.showModal();else d.setAttribute("open","");
}
/* a small row that both the home page and the pinned count use */
function homeLinks(){
  return '<nav class="mk-quick" aria-label="Last-day tools"><a class="mk-q-panic" href="#panic">'+P.ico("panic")+'<span><b>24h Panic</b><small>Exam tomorrow? Start here.</small></span></a><a class="mk-q-pins" href="#pinned"><span class="qs-star ni-star" aria-hidden="true"></span><span><b>Pinned <em class="mk-count">'+(list().length||"")+'</em></b><small>Your starred questions and cards.</small></span></a></nav>';
}
return {card:card,block:block,section:section,isOn:isOn,list:list,set:set,merge:merge,paint:paint,drawPins:drawPins,pinnedPage:pinnedPage,homeLinks:homeLinks,pending:pending,flush:flush,report:openReport,
  latestOpen:false,clearReports:function(){memQ=[];try{localStorage.removeItem(env.queueKey)}catch(e){}}};
})();
P.pages=P.pages||{};P.pages.pinned=function(root){root.innerHTML="";P.marks.pinnedPage(root)};
})();
