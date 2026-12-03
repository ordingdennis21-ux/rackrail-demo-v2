/* Lesetempo: merkt, wie schnell gescrollt wird.
   Sehr schnelles, anhaltendes Wischen nach unten: kommende Beschreibungstexte (Leistungen, Ablauf)
   erscheinen zugeklappt, sichtbar bleiben Nummer, Titel und Links. Bei normalem Tempo klappen
   Texte schon auf, bevor sie ins Bild kommen. Was im Bild steht, ändert sich nur nach dem Anhalten. */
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

  // Nur richtig schnelles, anhaltendes Wischen zählt. Normales Lesen mit Schwung bleibt unberührt.
  var FAST=2.8,HOLD=500,SLOW=.3,CALM=200;   // px pro ms bzw. ms
  var lastY=window.scrollY,lastT=performance.now(),v=0,dir=1,fastSince=0,calmSince=0,fast=false,calm=true;

  function apply(){
    var vh=window.innerHeight;
    for(var k=0;k<wraps.length;k++){
      var w=wraps[k],zu=w.classList.contains("lt-zu");
      var r=w.getBoundingClientRect();
      var imBild=r.bottom>0&&r.top<vh;
      if(fast&&dir>0){
        // Zuklappen nur weit unterhalb des Bildes, damit nichts Sichtbares springt
        if(!zu&&r.top>vh*1.5)w.classList.add("lt-zu");
      }else if(zu){
        // Vorausschauend aufklappen, bevor der Abschnitt ins Bild kommt.
        // Was schon im Bild steht, klappt erst auf, wenn wirklich angehalten wurde.
        if(!imBild&&r.top>=vh&&r.top<vh*1.6&&!fast)w.classList.remove("lt-zu");
        else if(imBild&&calm)w.classList.remove("lt-zu");
      }
    }
  }

  function frame(t){
    var y=window.scrollY,dt=Math.max(1,t-lastT),dy=y-lastY;
    v+=(Math.abs(dy)/dt-v)*.15;
    if(dy){dir=dy>0?1:-1;root.style.setProperty("--lt-dir",dir);}
    lastY=y;lastT=t;
    root.style.setProperty("--lt-v",Math.min(1,v/4).toFixed(3));
    if(v>FAST){if(!fastSince)fastSince=t;if(t-fastSince>HOLD)fast=true;}
    else{fastSince=0;if(v<FAST*.5)fast=false;}
    if(v<SLOW){if(!calmSince)calmSince=t;calm=t-calmSince>CALM;}
    else{calmSince=0;calm=false;}
    apply();
    requestAnimationFrame(frame);
  }
  requestAnimationFrame(frame);

  // Tastatur und Sprungmarken: fokussierter oder angesprungener Bereich ist immer offen
  function openAll(){wraps.forEach(function(w){w.classList.remove("lt-zu");});fast=false;}
  document.addEventListener("focusin",function(e){var w=e.target.closest&&e.target.closest(".svc-core,.svc-card,.steps li");if(w)Array.prototype.forEach.call(w.querySelectorAll(".lt-zu"),function(x){x.classList.remove("lt-zu");});});
  window.addEventListener("hashchange",openAll);
  window.addEventListener("beforeprint",openAll);
})();
