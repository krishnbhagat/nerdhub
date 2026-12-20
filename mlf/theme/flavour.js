/* MLF flavour: logo, home figure and topic-card pictures. Emerald = input, plum = output. */
(function(){
"use strict";
var A=window.APP,esc=A.esc;
var LOGO='<svg class="logo" viewBox="0 0 34 34" aria-hidden="true"><g transform="rotate(-12 17 17)" fill="none" stroke="var(--in)" stroke-width="1.4"><rect x="6" y="6" width="20" height="20"/><path d="M12.7 6v20M19.3 6v20M6 12.7h20M6 19.3h20"/></g><ellipse cx="17" cy="29.5" rx="14" ry="2.6" fill="none" stroke="var(--out)" stroke-width="1.6"/></svg>';
/* one 2x2 map, applied to the unit circle and the basis arrows */
var MAP=[[2,1],[0.5,1.5]];
function img(p,t){var a=1+(MAP[0][0]-1)*t,b=MAP[0][1]*t,c=MAP[1][0]*t,d=1+(MAP[1][1]-1)*t;return [a*p[0]+b*p[1],c*p[0]+d*p[1]]}
function circle(t){var o=[];for(var i=0;i<=48;i++){var q=i*Math.PI/24;o.push(img([Math.cos(q),Math.sin(q)],t))}return o}
function frame(t,both){
  var curves=[{pts:circle(0),c:"in",close:true}],vec=[{to:[1,0],c:"in",label:both?"e1":""},{to:[0,1],c:"in",label:both?"e2":""}];
  if(t>0){curves.push({pts:circle(t),c:"out",dash:true,close:true});vec.push({to:img([1,0],t),c:"out",label:t===1?"A e1":""},{to:img([0,1],t),c:"out",label:t===1?"A e2":""})}
  return A.planeSVG({xr:[-3,3],yr:[-2,2],curves:curves,vectors:vec,alt:"The unit circle and basis arrows, and their image under the matrix with rows 2, 1 and 0.5, 1.5"});
}
var timer=null;
function hero(){
  return '<figure class="hero-art"><div id="hm-stage">'+frame(1,true)+'</div><figcaption><span>Input circle (solid), output under a 2 × 2 matrix (dashed)</span><button class="btn sm ghost" type="button" id="hm-play">Play</button></figcaption></figure>';
}
document.addEventListener("click",function(e){
  var b=e.target.closest&&e.target.closest("#hm-play");if(!b)return;
  var s=document.getElementById("hm-stage");if(!s)return;
  if(window.matchMedia&&matchMedia("(prefers-reduced-motion: reduce)").matches){s.innerHTML=frame(1,true);return}
  clearInterval(timer);var k=0;timer=setInterval(function(){k++;var t=Math.min(1,k/30);var el=document.getElementById("hm-stage");if(!el){clearInterval(timer);return}el.innerHTML=frame(t,t===1);if(t===1)clearInterval(timer)},40);
});
/* small corner pictures, one per topic */
var G='fill="none" stroke-width="1.8"';
var PIC={
 "eigen-diagonalization":'<path d="M8 44L66 10" '+G+' stroke="var(--rule2)"/><path d="M14 40L34 28" '+G+' stroke="var(--in)"/><path d="M34 28L60 13" '+G+' stroke="var(--out)" stroke-dasharray="5 3"/>',
 "complex-matrices":'<path d="M8 27h58M37 5v44" '+G+' stroke="var(--rule2)"/><circle cx="52" cy="14" r="4" fill="var(--in)"/><circle cx="52" cy="40" r="4" fill="var(--out)"/>',
 "quadratic-forms":'<ellipse cx="37" cy="27" rx="28" ry="15" '+G+' stroke="var(--in)" transform="rotate(-20 37 27)"/><ellipse cx="37" cy="27" rx="15" ry="8" '+G+' stroke="var(--out)" stroke-dasharray="4 3" transform="rotate(-20 37 27)"/>',
 "svd":'<circle cx="20" cy="27" r="14" '+G+' stroke="var(--in)"/><ellipse cx="55" cy="27" rx="17" ry="8" '+G+' stroke="var(--out)" stroke-dasharray="4 3" transform="rotate(-30 55 27)"/>',
 "pca":'<path d="M8 46L68 10" '+G+' stroke="var(--out)" stroke-dasharray="5 3"/><g fill="var(--in)"><circle cx="16" cy="38" r="3"/><circle cx="28" cy="38" r="3"/><circle cx="32" cy="26" r="3"/><circle cx="46" cy="28" r="3"/><circle cx="50" cy="15" r="3"/><circle cx="62" cy="18" r="3"/></g>',
 "optimization":'<path d="M8 8Q37 88 66 8" '+G+' stroke="var(--in)"/><path d="M13 17L22 34L30 44L37 48" '+G+' stroke="var(--out)" stroke-dasharray="4 3"/><circle cx="13" cy="17" r="3" fill="var(--out)"/>'
};
function topicCard(m,st,state,n){
  var R=22,C=2*Math.PI*R;
  var ring='<svg class="seg-ring" viewBox="0 0 58 58" role="img" aria-label="'+(st.ready?st.pct+"% ready":"not built yet")+'"><circle class="seg" cx="29" cy="29" r="'+R+'"/>'+(st.pct?'<circle class="seg on" cx="29" cy="29" r="'+R+'" stroke-dasharray="'+(C*st.pct/100).toFixed(1)+" "+C.toFixed(1)+'" transform="rotate(-90 29 29)"/>':"")+'<text x="29" y="34" text-anchor="middle">'+st.pct+"%</text></svg>";
  return '<span class="msg-line"><span><span class="verb">'+esc(m.mark)+"</span>weeks "+m.weeks.join(", ")+"</span></span>"
    +'<svg class="tpic" viewBox="0 0 74 54" aria-hidden="true">'+(PIC[m.id]||"")+"</svg>"
    +'<span class="msg-body"><span class="tmain"><b>'+esc(m.name)+'</b><span class="twhy">'+esc(m.why)+"</span></span>"+ring+"</span>"
    +'<span class="tnums"><span><b>'+st.solved+"/"+st.pyqs+"</b> PYQs solved</span><span><b>"+A.fmt(st.marks)+"</b> marks</span><span><b>"+n+"</b> lessons</span></span>";
}
A.flavour={logo:LOGO,hero:hero,topicCard:topicCard,copy:{heroKicker:"Machine Learning Foundations",heroTitle:"See what each matrix does, then solve the paper."}};
})();
