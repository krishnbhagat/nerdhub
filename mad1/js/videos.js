/* "Watch Just Enough": short YouTube clips on a topic page. Nothing is asked from YouTube until Play clip is clicked:
 * the card is drawn with CSS and inline SVG, no thumbnail and no player script. */
(function(){
"use strict";
var A=window.APP,esc=A.esc,el=A.el;
var KEY="nerdhub:videoLang",LANGS=[["hinglish","Hinglish"],["english","English"]];
var PLAY='<svg viewBox="0 0 48 48" aria-hidden="true"><circle cx="24" cy="24" r="22"/><path d="M19 15l15 9-15 9z"/></svg>';
var mem=null;
function stored(){try{return localStorage.getItem(KEY)||mem}catch(e){return mem}}
function keep(l){mem=l;try{localStorage.setItem(KEY,l)}catch(e){}}
function clock(s){var h=Math.floor(s/3600),m=Math.floor(s%3600/60),x=s%60;return (h?h+":":"")+(m<10?"0":"")+m+":"+(x<10?"0":"")+x}
A.videoClock=clock;
function embedUrl(v){return "https://www.youtube-nocookie.com/embed/"+v.videoId+"?start="+v.startSec+"&end="+v.endSec+"&rel=0&autoplay=1"}
/* is this past question one of those the clip teaches? */
function teaches(v,q){return v.coversPyqs.subs.indexOf(q.sub)>=0&&v.tags.indexOf(q.concept)>=0}
function questions(topicId){return A.pyqMeta(topicId,"q2","exam")}
function reached(topicId,list){return questions(topicId).filter(function(q){return list.some(function(v){return teaches(v,q)})})}
function card(v){
  var n=v.coversPyqs.count,c=el("div","vcard");c.dataset.vid=v.videoId;
  c.innerHTML='<div class="vframe"><div class="vface">'+PLAY+'<span class="vwin">'+clock(v.startSec)+"–"+clock(v.endSec)+"</span></div></div>"
    +'<div class="vinfo"><h3 class="vlabel">'+esc(v.label)+'</h3><p class="vtitle">'+esc(v.title)+"</p>"
    +'<p class="vmeta">'+esc(v.channel)+" · clip "+clock(v.startSec)+"–"+clock(v.endSec)+" ("+Math.max(1,Math.round((v.endSec-v.startSec)/60))+" min of "+clock(v.totalSec)+")</p>"
    +'<p class="vpill">Covers '+n+"/"+questions(v.topicId).length+" Quiz 2 PYQs: "+A.inline(v.coversPyqs.label)+"</p>"
    +'<p class="vabout">'+esc(v.about)+"</p>"
    +'<p class="vtrap"><b>Exam trap:</b> '+esc(v.trap)+"</p>"
    +'<p class="vact"><button type="button" class="btn sm vplay">Play clip</button> <a href="https://youtu.be/'+v.videoId+"?t="+v.startSec+'" target="_blank" rel="noopener">Open on YouTube ↗</a> <a class="vlesson" href="#topic/'+esc(v.topicId)+"/lesson/"+esc(v.lesson)+'">Open the lesson</a></p>'
    +'<p class="voff" role="status" hidden></p></div>';
  var off=c.querySelector(".voff"),play=c.querySelector(".vplay");
  play.setAttribute("aria-label","Play clip: "+v.label+", "+v.title);
  play.onclick=function(){
    if(!navigator.onLine){off.hidden=false;off.textContent="You are offline, so the clip cannot play right now. The lessons and past questions on this page still work.";return}
    off.hidden=true;
    var f=document.createElement("iframe");f.src=embedUrl(v);f.title=v.title;
    f.allow="autoplay; encrypted-media; picture-in-picture; fullscreen";f.allowFullscreen=true;
    f.referrerPolicy="strict-origin-when-cross-origin";   /* YouTube refuses to play an embed that sends no referrer */
    var box=c.querySelector(".vframe");box.innerHTML="";box.appendChild(f);this.hidden=true;
  };
  return c;
}
/* fills a strip (a <details> that is open from the start): a coverage count in the header, the language choice, one clip
 * (on a lesson, that lesson's clips) as a preview and a button for the rest; on a past-question view, a "Watch clip"
 * button on every sub-topic group that has a clip. Closing the strip, changing language or hiding a playing clip removes
 * its player. opts: name (summary title), all (every card), lesson (that lesson's clips make the preview) */
A.videoStrip=function(d,topicId,opts){
  opts=opts||{};
  var list=(A.videos||[]).filter(function(v){return v.topicId===topicId}),box=d.querySelector(".vbody"),all=!!opts.all;
  var have=LANGS.filter(function(l){return list.some(function(v){return v.lang===l[0]})});
  if(!have.length){d.hidden=true;return}
  var sm=d.querySelector("summary");
  sm.querySelector("b").textContent="▶ "+(opts.name||"Watch Just Enough");
  sm.querySelector("span").textContent="("+list.length+" clip"+(list.length===1?"":"s")+" · "+have.map(function(l){return l[1]}).join(" / ")+")";
  var pill=sm.querySelector(".vcover")||sm.appendChild(el("em","vcover"));
  var lang,shown,cards,more;
  function inLang(l){return list.filter(function(v){return v.lang===l})}
  /* the cards left when the list is folded: this lesson's, or else the first */
  function few(){var f=opts.lesson?shown.filter(function(v){return v.lesson===opts.lesson}):[];return f.length?f:shown.slice(0,1)}
  function paint(){
    if(!more)return;
    var keepers=few(),folds=keepers.length<shown.length;
    cards.classList.toggle("preview",!all&&folds);
    Array.prototype.forEach.call(cards.children,function(c,i){c.classList.toggle("off",keepers.indexOf(shown[i])<0)});
    more.hidden=!folds;more.setAttribute("aria-expanded",all);
    more.textContent=all?(keepers.length===1?"Show one clip only":"Show this lesson’s clips only"):"Show all "+shown.length+" "+lang[1]+" clips";
  }
  function choose(l){keep(l);A.$$(".vstrip").forEach(function(x){if(x._draw)x._draw()})}
  /* what the shown clips reach, and what only the other language has */
  function tally(gap){
    var mine=reached(topicId,shown);
    pill.textContent=shown.length+" "+lang[1]+" clip"+(shown.length===1?"":"s")+" · covers "+mine.length+"/"+questions(topicId).length+" PYQs";
    have.forEach(function(o){
      if(o===lang)return;
      var theirs=inLang(o[0]),extra=reached(topicId,theirs).filter(function(q){return !shown.some(function(v){return teaches(v,q)})});
      if(!extra.length)return;
      var names=[];theirs.forEach(function(v){if(names.indexOf(v.label)<0&&extra.some(function(q){return teaches(v,q)}))names.push(v.label)});
      var p=el("p","vgap",esc("Only in "+o[1]+": "+names.join(", ")+" ("+extra.length+" PYQ"+(extra.length===1?"":"s")+"). ")),b=el("button","vswitch",esc("Show "+o[1]));
      b.type="button";b.onclick=function(){choose(o[0]);var on=box.querySelector('[data-lang="'+o[0]+'"]');if(on)on.focus()};p.appendChild(b);gap.appendChild(p);
    });
  }
  function draw(force){
    var want=force||stored();lang=have.filter(function(l){return l[0]===want})[0]||have[0];shown=inLang(lang[0]);
    box.innerHTML="";more=null;
    var bar=el("div","vlang");bar.setAttribute("role","group");bar.setAttribute("aria-label","Video language");
    have.forEach(function(l){var b=el("button","chip"+(l===lang?" on":""),l[1]);b.type="button";b.dataset.lang=l[0];b.setAttribute("aria-pressed",l===lang);
      b.onclick=function(){choose(l[0]);var on=box.querySelector('[data-lang="'+l[0]+'"]');if(on)on.focus()};bar.appendChild(b)});
    box.appendChild(bar);
    var gap=el("div","vgaps");box.appendChild(gap);tally(gap);
    cards=el("div","vlist");shown.forEach(function(v){cards.appendChild(card(v))});box.appendChild(cards);
    if(shown.length>1){
      more=el("button","btn sm ghost vall");more.type="button";
      more.onclick=function(){all=!all;if(!all&&cards.querySelector(".vcard iframe")){paint();if(cards.querySelector(".vcard.off iframe")){draw();box.querySelector(".vall").focus();return}}paint()};
      box.appendChild(more);paint();
    }
    box.appendChild(el("p","vnote","PYQ counts are matched by concept from each clip’s title and captions, so a clip may not show every variant. Playing connects to YouTube."));
  }
  /* open the list at the clips for one sub-topic, in the other language if this one has none; nothing plays */
  function watch(subId){
    function fits(v){return v.coversPyqs.subs.indexOf(subId)>=0}
    if(!shown.some(fits)){var o=have.filter(function(l){return inLang(l[0]).some(fits)})[0];if(!o)return;draw(o[0])}
    d.open=true;all=true;paint();
    var first=null;shown.forEach(function(v,i){var c=cards.children[i],on=fits(v);c.classList.toggle("hit",on);if(on&&!first)first=c});
    first.scrollIntoView({block:"center",behavior:"instant"});first.querySelector(".vplay").focus({preventScroll:true});
  }
  d._draw=function(){draw()};
  d.addEventListener("toggle",function(){if(!d.open&&d.querySelector("iframe"))draw()});
  draw();
  var topic=d.closest(".topic");
  Array.prototype.forEach.call(topic?topic.querySelectorAll(".pgroup[data-sub]>summary"):[],function(s){
    var subId=s.parentNode.dataset.sub;
    if(s.querySelector(".vwatch")||!list.some(function(v){return v.coversPyqs.subs.indexOf(subId)>=0}))return;
    var b=el("button","chip vwatch","▶ Watch clip");b.type="button";b.setAttribute("aria-label","Watch clip: "+s.querySelector("span").textContent);
    b.onclick=function(e){e.preventDefault();e.stopPropagation();watch(subId)};s.appendChild(b);
  });
};
})();
