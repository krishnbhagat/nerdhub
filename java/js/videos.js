/* "Watch just enough": a collapsible strip of short clips on a topic page. Loaded on demand with js/data/videos.js.
 * Facade only: nothing is requested from another host until the reader presses Play clip. */
(function(){
"use strict";
var KEY="nerdhub:videoLang",NAMES={hinglish:"Hinglish",english:"English"};
function lessonHref(t,l){return "#topic/"+t+"/lesson/"+l}
function pref(){try{return localStorage.getItem(KEY)}catch(e){return null}}
function keep(v){try{localStorage.setItem(KEY,v)}catch(e){}}
function el(tag,cls,text){var e=document.createElement(tag);if(cls)e.className=cls;if(text!=null)e.textContent=text;return e}
function clock(s){var h=Math.floor(s/3600),m=Math.floor(s%3600/60),x=s%60;return (h?h+":"+(m<10?"0":""):"")+(h||m>9?"":"0")+m+":"+(x<10?"0":"")+x}
function dur(s){return Math.max(1,Math.round(s/60))+" min"}
function embedUrl(v){return "https://www.youtube-nocookie.com/embed/"+encodeURIComponent(v.videoId)+"?start="+v.startSec+"&end="+v.endSec+"&rel=0&autoplay=1"}
function card(v){
  var c=el("li","vid"),stage=el("div","vid-stage"),len=v.endSec-v.startSec;c.dataset.vid=v.videoId;
  var icon=el("span","vid-icon");icon.innerHTML='<svg viewBox="0 0 24 24" aria-hidden="true"><path d="M8 5.5v13l11-6.5z"/></svg>';
  var head=el("div","vid-head");head.appendChild(el("b","vid-label",v.label));head.appendChild(el("span","vid-title",v.title));
  head.appendChild(el("span","vid-meta",v.channel+" · "+clock(v.startSec)+"–"+clock(v.endSec)+" ("+dur(len)+" clip"+(len<v.totalSec?" of "+dur(v.totalSec):"")+")"));
  var top=el("div","vid-top");top.appendChild(icon);top.appendChild(head);
  var trap=el("p","vid-trap");trap.appendChild(el("b",null,"Exam trap: "));trap.appendChild(document.createTextNode(v.trap));
  var go=el("a","vid-lesson","Open the lesson");go.href=lessonHref(v.topicId,v.lesson);
  var acts=el("div","vid-acts"),play=el("button","btn sm","Play clip"),out=el("a","vid-out","Open on YouTube ↗"),note=el("p","vid-offline");
  play.type="button";play.setAttribute("aria-label","Play clip: "+v.label+", "+v.title);
  out.href="https://youtu.be/"+encodeURIComponent(v.videoId)+"?t="+v.startSec;out.target="_blank";out.rel="noopener noreferrer";
  note.setAttribute("role","status");
  play.onclick=function(){
    if(!navigator.onLine){note.textContent="You are offline, so the clip cannot load. The lessons on this site work without a connection.";return}
    note.textContent="";
    var f=el("iframe");f.title=v.title;f.allow="autoplay; encrypted-media; picture-in-picture; fullscreen";
    f.setAttribute("allowfullscreen","");f.referrerPolicy="strict-origin-when-cross-origin";f.src=embedUrl(v);
    stage.textContent="";stage.appendChild(f);stage.classList.add("on");play.hidden=true;
  };
  [play,out,go].forEach(function(n){acts.appendChild(n)});
  [top,stage,el("p","vid-covers",v.coversPyqs),el("p","vid-about",v.about),trap,acts,note].forEach(function(n){c.appendChild(n)});
  return c;
}
/* how many past questions the shown clips reach, and the sub-topics only the other language has */
function coverage(topicId,list){
  var pyqs=window.APP.pyqsOf(topicId,"q2","all"),has={};if(!pyqs.length)return null;
  list.forEach(function(v){v.tags.forEach(function(k){has[k]=1})});
  return {n:pyqs.filter(function(q){return has[q.concept]}).length,of:pyqs.length,has:has,pyqs:pyqs};
}
function matches(v,secs){return v.tags.some(function(k){return secs.indexOf(k)>=0})}
/* opts: name (summary title), all (every card), overview (every card on a wide screen), lesson (that lesson's cards first),
 * closed (the strip starts as its title line) */
window.APP.videoStrip=function(slot,topicId,opts){
  opts=opts||{};
  var all=(window.NERDHUB_VIDEOS||[]).filter(function(v){return v.topicId===topicId});
  if(!all.length){slot.remove();return}
  var langs=["hinglish","english"].filter(function(l){return all.some(function(v){return v.lang===l})});
  var want=pref(),cur=langs.indexOf(want)>=0?want:langs[0];
  var d=el("details","vids"),s=el("summary"),open=!!opts.all||(!!opts.overview&&window.innerWidth>=600);d.open=!opts.closed;
  s.appendChild(el("b","ni-play",opts.name||"Watch Just Enough"));
  s.appendChild(el("small",null,"("+all.length+" clip"+(all.length===1?"":"s")+" · "+langs.map(function(l){return NAMES[l]}).join(" / ")+")"));
  var pill=el("span","vids-pill");s.appendChild(pill);d.appendChild(s);
  var body=el("div","vids-in"),bar=el("div","vids-lang"),gap=el("p","vids-gap"),list=el("ul","vids-list"),more=el("button","vids-b vids-all");more.type="button";
  bar.setAttribute("role","group");bar.setAttribute("aria-label","Video language");
  function shown(){return all.filter(function(v){return v.lang===cur})}
  /* the cards left when the list is folded: this lesson's, or else the first */
  function short(){var l=shown(),f=opts.lesson?l.filter(function(v){return matches(v,[opts.lesson])}):[];return f.length?f:l.slice(0,1)}
  function paint(){
    var l=shown(),few=short();
    list.classList.toggle("preview",!open&&few.length<l.length);
    Array.prototype.forEach.call(list.children,function(c,i){c.classList.toggle("off",few.indexOf(l[i])<0)});
    more.hidden=few.length>=l.length;more.setAttribute("aria-expanded",open);
    more.textContent=open?(few.length===1?"Show one clip only":"Show this lesson's clips only"):"Show all "+l.length+" "+NAMES[cur]+" clips";
  }
  function tally(){
    var l=shown(),c=coverage(topicId,l);
    pill.textContent=c?l.length+" "+NAMES[cur]+" clip"+(l.length===1?"":"s")+" · covers "+c.n+"/"+c.of+" PYQs":"";
    gap.textContent="";if(!c)return;
    langs.forEach(function(other){
      if(other===cur)return;
      var o=coverage(topicId,all.filter(function(v){return v.lang===other}));
      var secs=Object.keys(o.has).filter(function(k){return !c.has[k]});if(!secs.length)return;
      var names=[];all.forEach(function(v){if(v.lang===other&&matches(v,secs)&&names.indexOf(v.label)<0)names.push(v.label)});
      var n=c.pyqs.filter(function(q){return secs.indexOf(q.concept)>=0}).length;
      gap.appendChild(document.createTextNode("Only in "+NAMES[other]+": "+names.join(", ")+" ("+n+" PYQ"+(n===1?"":"s")+"). "));
      var b=el("button","vids-link","Show "+NAMES[other]);b.type="button";b.onclick=function(){choose(other)};gap.appendChild(b);
    });
  }
  function draw(){
    Array.prototype.forEach.call(bar.children,function(b){var on=b.dataset.lang===cur;b.setAttribute("aria-pressed",on);b.classList.toggle("on",on)});
    list.textContent="";shown().forEach(function(v){list.appendChild(card(v))});paint();tally();
  }
  /* folding the list removes a player that would be hidden */
  more.onclick=function(){open=!open;if(!open&&list.querySelector(".vid iframe")){paint();if(list.querySelector(".vid.off iframe"))draw()}else paint()};
  /* one language choice for every strip on the page */
  slot._lang=function(l){if(langs.indexOf(l)>=0){cur=l;draw()}};
  function choose(l){keep(l);Array.prototype.forEach.call(document.querySelectorAll(".vids-slot"),function(x){if(x._lang)x._lang(l)})}
  /* open the list at the clips for these sub-topics, in the other language if this one has none; nothing plays */
  slot._watch=function(secs){
    var has=function(l){return all.some(function(v){return v.lang===l&&matches(v,secs)})};
    if(!has(cur)){var l=langs.filter(has)[0];if(!l)return;cur=l;draw()}
    d.open=true;open=true;paint();
    var first=null;shown().forEach(function(v,i){var c=list.children[i],on=matches(v,secs);c.classList.toggle("hit",on);if(on&&!first)first=c});
    first.scrollIntoView({block:"center",behavior:"instant"});first.querySelector(".vid-acts button").focus({preventScroll:true});
  };
  langs.forEach(function(l){var b=el("button","vids-b",NAMES[l]);b.type="button";b.dataset.lang=l;b.onclick=function(){choose(l)};bar.appendChild(b)});
  [bar,gap,list,more,el("p","vids-note","PYQ counts are matched by concept from each clip's title and captions, so a clip may not show every variant. Playing connects to YouTube.")].forEach(function(n){body.appendChild(n)});
  d.appendChild(body);
  /* closing the strip stops anything that is playing */
  d.addEventListener("toggle",function(){if(!d.open&&list.querySelector("iframe"))draw()});
  draw();slot.textContent="";slot.appendChild(d);
  /* a button on every past-question group that has a clip */
  Array.prototype.forEach.call(slot.parentNode?slot.parentNode.querySelectorAll(".pgroup[data-secs]>summary"):[],function(sm){
    var secs=sm.parentNode.dataset.secs.split(" ");
    if(sm.querySelector(".vids-jump")||!all.some(function(v){return matches(v,secs)}))return;
    var b=el("button","vids-b vids-jump ni-play","Watch clip");b.type="button";b.setAttribute("aria-label","Watch clip: "+sm.querySelector("span").textContent);
    b.onclick=function(e){e.preventDefault();e.stopPropagation();slot._watch(secs)};sm.appendChild(b);
  });
};
})();
