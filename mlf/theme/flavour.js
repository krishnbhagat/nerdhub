/* MLF flavour: logo and home figure. Emerald = input, plum = output. */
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
A.flavour={logo:LOGO,hero:hero,copy:{heroKicker:"Machine Learning Foundations",heroTitle:"See what each matrix does, then solve the paper."}};
})();
