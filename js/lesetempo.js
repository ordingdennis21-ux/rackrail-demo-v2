/* Lesetempo: merkt, wie schnell gescrollt wird.
   Schnell nach unten: kommende Beschreibungstexte (Leistungen, Ablauf) erscheinen zugeklappt,
   sichtbar bleiben Nummer, Titel und Links. Ruhiges Lesen: Texte im Bild klappen auf.
   Geändert wird nur, was unterhalb des Bildes liegt oder dessen Oberkante sichtbar ist,
   deshalb springt nichts unter dem Finger und Lenis wird nicht gestört. */
(function(){
  if(!window.requestAnimationFrame||!document.querySelector)return;
  var reduce=window.matchMedia&&matchMedia("(prefers-reduced-motion: reduce)").matches;
  if(reduce)return;
  var root=document.documentElement;

  // Beschreibungstexte einwickeln, Links (.more, .svc-links) bleiben immer sichtbar
  var sel=".svc-core p:not(.more),.svc-card p:not(.more),.steps li p";
  var wraps=[];
  Array.prototype.forEach.call(document.querySelectorAll(sel),function(p){
    var w=document.createElement("div");w.className="lt-wrap";
    var i=document.createElement("div");i.className="lt-in";
    p.parentNode.insertBefore(w,p);i.appendChild(p);w.appendChild(i);wraps.push(w);
  });
  var heads=document.querySelectorAll("#leistungen h2,#story h2,#faq h2,.check-sec h2,.contact-sec h2");
  Array.prototype.forEach.call(heads,function(h){h.classList.add("lt-drag");});
  if(!wraps.length)return;

  var FAST=1.4,SLOW=.3,CALM=380;            // px pro ms, mit Hysterese
  var lastY=window.scrollY,lastT=performance.now(),v=0,dir=1,calmSince=0,fast=false;
  var head=64;                               // Höhe der festen Kopfzeile

  function apply(t){
    var vh=window.innerHeight;
    for(var k=0;k<wraps.length;k++){
      var w=wraps[k],r=w.getBoundingClientRect();
      if(fast&&dir>0){ if(r.top>vh&&!w.classList.contains("lt-zu"))w.classList.add("lt-zu"); }
      else if(!fast){ if(r.top>=head-4&&w.classList.contains("lt-zu"))w.classList.remove("lt-zu"); }
    }
  }

  function frame(t){
    var y=window.scrollY,dt=Math.max(1,t-lastT),dy=y-lastY;
    v+=(Math.abs(dy)/dt-v)*.15;
    if(dy){dir=dy>0?1:-1;root.style.setProperty("--lt-dir",dir);}
    lastY=y;lastT=t;
    root.style.setProperty("--lt-v",Math.min(1,v/3).toFixed(3));
    if(v>FAST){calmSince=0;fast=true;}
    else if(v<SLOW){if(!calmSince)calmSince=t;if(t-calmSince>CALM)fast=false;}
    else calmSince=0;
    apply(t);
    requestAnimationFrame(frame);
  }
  requestAnimationFrame(frame);

  // Tastatur und Sprungmarken: fokussierter oder angesprungener Bereich ist immer offen
  function openAll(){wraps.forEach(function(w){w.classList.remove("lt-zu");});fast=false;}
  document.addEventListener("focusin",function(e){var w=e.target.closest&&e.target.closest(".svc-core,.svc-card,.steps li");if(w)Array.prototype.forEach.call(w.querySelectorAll(".lt-zu"),function(x){x.classList.remove("lt-zu");});});
  window.addEventListener("hashchange",openAll);
  window.addEventListener("beforeprint",openAll);
})();
