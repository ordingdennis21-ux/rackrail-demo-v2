/* Unterseite Richten und Schleifen: Einblenden, Blatt-Vergrößerung */
(function(){
  "use strict";
  var root=document.documentElement;
  var reduce=window.matchMedia&&matchMedia("(prefers-reduced-motion: reduce)").matches;

  /* Einblenden beim Scrollen; spätestens nach 3 s ist alles sichtbar */
  var items=[].slice.call(document.querySelectorAll(".rv"));
  if(!reduce&&"IntersectionObserver" in window){
    root.classList.add("js");
    var io=new IntersectionObserver(function(es){es.forEach(function(e){if(e.isIntersecting){e.target.classList.add("on");io.unobserve(e.target);}});},{threshold:.12,rootMargin:"0px 0px -6% 0px"});
    items.forEach(function(el,i){var sib=el.parentNode?[].indexOf.call(el.parentNode.children,el):0;el.style.transitionDelay=Math.min(sib,4)*70+"ms";io.observe(el);});
    setTimeout(function(){items.forEach(function(el){var r=el.getBoundingClientRect();if(r.top<innerHeight)el.classList.add("on");});},3000);
  }

  /* Kundenblatt vergrößern */
  var dlg=document.getElementById("zoom"),img=document.getElementById("zoom-img");
  document.querySelectorAll(".page-prev").forEach(function(b){
    b.addEventListener("click",function(){
      img.src=b.getAttribute("data-full");img.alt=b.getAttribute("aria-label").replace(/ vergrößern/,"");
      if(dlg.showModal){dlg.showModal();}else{window.open(img.src,"_blank","noopener");}
    });
  });
  if(dlg){dlg.addEventListener("click",function(e){if(e.target===dlg)dlg.close();});}
  /* Mess-Dashboard: Linie zeichnet sich, Zielband und Markierung erscheinen, Zahlen zählen hoch */
  var dash=document.querySelector(".ms-dash");
  if(dash&&!reduce&&"IntersectionObserver" in window){
    root.classList.add("js");
    var counters=[].slice.call(document.querySelectorAll("[data-count]"));
    var dio=new IntersectionObserver(function(es){es.forEach(function(e){
      if(!e.isIntersecting)return;dio.disconnect();dash.classList.add("go");
      counters.forEach(function(el){
        var end=parseFloat(el.getAttribute("data-count")),t0=null,dur=1400;
        function step(t){if(t0===null)t0=t;var k=Math.min(1,(t-t0)/dur),v=end*(1-Math.pow(1-k,3));
          el.textContent=v.toFixed(1).replace(".",/^(en|ar)/.test(document.documentElement.lang)?".":",");if(k<1)requestAnimationFrame(step);}
        el.textContent="0,0";requestAnimationFrame(step);
      });
    });},{threshold:.35});
    dio.observe(dash);
  }
})();
