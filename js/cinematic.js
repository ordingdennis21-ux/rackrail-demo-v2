/* Deutsch: Kurzansicht "Richten und Schleifen" leitet auf die eigene Unterseite */
(function(){if(document.documentElement.lang!=="de")return;function go(){if(location.hash==="#richten-schleifen")location.replace("fahrschienen-richten.html");}go();addEventListener("hashchange",go);})();
/* Variante 07 "Cinematic Nacht": Schleiflinie im Hero, Schalter, Fortschritt, Schleifspur. */
(function(){
  "use strict";
  var reduce=window.matchMedia&&matchMedia("(prefers-reduced-motion: reduce)").matches;
  var small=window.matchMedia&&matchMedia("(max-width:900px)").matches;

  function sparks(cv,opts){
    /* kleiner Funkenregen an einem Punkt, den getPoint() liefert */
    var ctx=cv.getContext("2d"),P=[],dpr=Math.min(window.devicePixelRatio||1,2),W=0,H=0;
    function size(){var r=cv.getBoundingClientRect();W=r.width;H=r.height;cv.width=W*dpr;cv.height=H*dpr;ctx.setTransform(dpr,0,0,dpr,0,0);}
    size();addEventListener("resize",size,{passive:true});
    return function frame(on){
      var pt=opts.getPoint(W,H);
      if(on&&pt){for(var i=0;i<opts.rate;i++){var a=opts.angle+(Math.random()-.5)*opts.spread,s=opts.speed*(.4+Math.random());
        P.push({x:pt.x,y:pt.y+(Math.random()-.5)*opts.jitter,vx:Math.cos(a)*s,vy:Math.sin(a)*s,l:1,d:.018+Math.random()*.03});}}
      ctx.clearRect(0,0,W,H);ctx.globalCompositeOperation="lighter";
      for(var j=P.length-1;j>=0;j--){var p=P[j];p.x+=p.vx;p.y+=p.vy;p.vy+=opts.gravity;p.vx*=.985;p.l-=p.d;
        if(p.l<=0){P.splice(j,1);continue;}
        ctx.strokeStyle="rgba(255,"+(150+p.l*100|0)+","+(60*p.l|0)+","+p.l+")";ctx.lineWidth=1.4;
        ctx.beginPath();ctx.moveTo(p.x,p.y);ctx.lineTo(p.x-p.vx*2.2,p.y-p.vy*2.2);ctx.stroke();}
      if(P.length>420)P.splice(0,P.length-420);
    };
  }

  /* 1. Schleiflinie am unteren Hero-Rand */
  (function(){
    return; /* Schleiflinie stillgelegt (ruhige Fassung) */
    var hero=document.querySelector(".hero");if(!hero)return;
    var rail=document.createElement("div");rail.className="cin-rail";rail.setAttribute("aria-hidden","true");
    rail.innerHTML='<span class="steel"></span><span class="polish"></span><canvas></canvas><span class="head"></span>';
    hero.appendChild(rail);
    var pol=rail.querySelector(".polish"),head=rail.querySelector(".head");
    if(reduce){pol.style.transform="scaleX(1)";head.style.display="none";return;}
    var x=0,draw=sparks(rail.querySelector("canvas"),{getPoint:function(W,H){return{x:x*W,y:H-2};},rate:small?2:4,angle:-Math.PI*.78,spread:.9,speed:5,gravity:.22,jitter:1});
    var DUR=6500,PAUSE=1600,t0=null,vis=true;
    new IntersectionObserver(function(e){vis=e[0].isIntersecting;}).observe(hero);
    function loop(ts){
      if(!t0)t0=ts;var t=(ts-t0)%(DUR+PAUSE),run=t<DUR,p=run?t/DUR:1;
      var e=p<.5?2*p*p:1-Math.pow(-2*p+2,2)/2;x=.04+e*.92;
      if(vis&&!(window.cinPaused&&window.cinPaused())){head.style.transform="translateX("+(x*rail.clientWidth)+"px)";head.style.opacity=run?1:0;
        pol.style.transform="scaleX("+(run?x:1)+")";pol.style.opacity=run?1:Math.max(0,1-(t-DUR)/PAUSE);
        draw(run);}
      requestAnimationFrame(loop);
    }
    requestAnimationFrame(loop);
  })();

  /* 2. Schalter in den Leistungen und Bildmasken: umlegen, sobald sichtbar */
  (function(){
    document.querySelectorAll(".shot,.schaden-grid figure,.film-stage,.band-img img").forEach(function(el){el.classList.add("cin-mask");});
    var els=document.querySelectorAll(".svc-card,.svc-core,.cin-mask");
    if(!("IntersectionObserver" in window)||reduce){els.forEach(function(el){el.classList.add("cin-on");});return;}
    var io=new IntersectionObserver(function(es){es.forEach(function(e){if(e.isIntersecting){var el=e.target,i=[].indexOf.call(el.parentNode.children,el);
      setTimeout(function(){el.classList.add("cin-on");},el.classList.contains("svc-card")?Math.min(i,6)*60:0);io.unobserve(el);}});},{threshold:.35,rootMargin:"0px 0px -8% 0px"});
    els.forEach(function(el){io.observe(el);});
  })();

  /* 3. Fortschrittslinie im Ablauf + 4. Schleifspur als Scroll-Film (echte Aufnahme) */
  var steps=document.querySelector(".steps"),grind=document.querySelector(".cin-grind");
  var stage=grind&&grind.querySelector(".cin-stage");
  var film=null;
  if(stage){
    var cv=stage.querySelector("canvas"),ctx=cv.getContext("2d"),N=+stage.dataset.n||0,base=stage.dataset.frames,frames=[],last=-1,want=0;
    var desk=false;/* 07.12.2026: auch am Computer der echte Film statt 110 Einzelbilder, die beim Scrollen ruckelten und beim Stehenbleiben anhielten */
    function draw(i){var im=frames[i];if(im&&im.complete&&im.naturalWidth){ctx.drawImage(im,0,0,cv.width,cv.height);last=i;return true;}return false;}
    function load(){
      if(reduce){return;}
      if(desk){
        for(var i=1;i<=N;i++){(function(k){var im=new Image();im.decoding="async";im.onload=function(){if(k===want)draw(k);};im.src=base+String(k+1).padStart(3,"0")+".webp";frames[k]=im;})(i-1);}
        film="frames";
      }else{
        var v=document.createElement("video");v.muted=true;v.loop=true;v.playsInline=true;v.autoplay=!window.rrWenigDaten();v.setAttribute("aria-hidden","true");v.preload="auto";
        v.src=stage.dataset.video;v.poster=base+"001.webp";stage.insertBefore(v,cv);cv.style.display="none";
        if(window.rrWenigDaten()){v.controls=true;v.removeAttribute("aria-hidden");v.preload="none";}
        var vio=new IntersectionObserver(function(e){if(window.rrWenigDaten())return;if(e[0].isIntersecting&&!window.cinPaused()){v.play().catch(function(){});}else{v.pause();}});vio.observe(stage);
        film="video";
      }
    }
    if("IntersectionObserver" in window){var lio=new IntersectionObserver(function(e,o){if(e[0].isIntersecting){o.disconnect();load();}},{rootMargin:"120% 0px"});lio.observe(grind);}else load();
    stage._seek=function(p){if(film!=="frames")return;var i=Math.min(N-1,Math.round(p*(N-1)));want=i;if(i!==last){if(!draw(i)){for(var j=i;j>=0;j--){if(draw(j))break;}}}};
  }
  function clamp(v){return v<0?0:v>1?1:v;}
  function onScroll(){
    var vh=innerHeight;
    if(steps&&!(window.CSS&&CSS.supports("animation-timeline: view()"))){var r=steps.getBoundingClientRect();steps.style.setProperty("--cin-p",reduce?1:clamp((vh*.85-r.top)/(vh*.6)).toFixed(3));}
    if(stage){var g=grind.getBoundingClientRect(),span=Math.max(1,g.height-vh);var p=reduce?1:clamp((-g.top+vh*.05)/(span*.9));
      stage.style.setProperty("--cin-g",p.toFixed(4));if(stage._seek)stage._seek(p);}
  }
  addEventListener("scroll",onScroll,{passive:true});addEventListener("resize",onScroll,{passive:true});onScroll();
})();

/* Wenig Daten: Datensparmodus oder langsame Verbindung. Dann Videos nicht von selbst laden, nur auf Tippen. */
window.rrWenigDaten=function(){var c=navigator.connection;return !!(c&&(c.saveData||/(^|-)(2g|3g)$/.test(c.effectiveType||"")));};
/* 0. Pause für alle Bewegung (WCAG 2.2.2) */
window.cinPaused=function(){return document.documentElement.classList.contains("cin-paused");};
(function(){var b=document.getElementById("cin-pause");if(!b)return;var KEY="rrMotion";
  function set(p,save){document.documentElement.classList.toggle("cin-paused",p);b.removeAttribute("aria-pressed");b.querySelector("span").textContent=p?b.dataset.lPlay:b.dataset.lPause;b.setAttribute("aria-label",p?b.dataset.lPlay:b.dataset.lPause);
    document.querySelectorAll("video").forEach(function(v){if(p){v.pause();}else if(v.autoplay||v.closest(".film-stage")){var r=v.getBoundingClientRect();if(r.bottom>0&&r.top<innerHeight)v.play().catch(function(){});}});if(save){try{localStorage.setItem(KEY,p?"off":"on");}catch(e){}}}
  var init=false;try{init=localStorage.getItem(KEY)==="off";}catch(e){}set(init);
  b.addEventListener("click",function(){set(!window.cinPaused(),true);});})();

/* 0b. Hell/Dunkel mit Kreis-Übergang */
(function(){var b=document.getElementById("theme-toggle");if(!b||!document.startViewTransition)return;
  if(window.matchMedia&&matchMedia("(prefers-reduced-motion: reduce)").matches)return;
  var pass=false,root=document.documentElement;
  b.addEventListener("click",function(e){if(pass)return;e.stopImmediatePropagation();e.preventDefault();
    var r=b.getBoundingClientRect();root.style.setProperty("--vt-x",(r.left+r.width/2)+"px");root.style.setProperty("--vt-y",(r.top+r.height/2)+"px");
    root.classList.add("cin-theme-vt");
    var vt=document.startViewTransition(function(){pass=true;b.click();pass=false;});
    vt.finished.finally(function(){root.classList.remove("cin-theme-vt");});
  },true);
})();

/* 5. Wechselnde Startüberschrift (Kino-Übergang), 6. Explorer läuft von selbst, 7. Hubschienen-Film spielt im Bild */
(function(){
  "use strict";
  var reduce=window.matchMedia&&matchMedia("(prefers-reduced-motion: reduce)").matches;
  /* 5 */
  var h=document.getElementById("hero-h");
  if(h&&h.getAttribute("data-rotate")){
    var ph=h.getAttribute("data-rotate").split("|"),i=0,vis=true;
    function wordsHTML(t){return t.split(" ").map(function(w,k){return '<span class="cw" style="--k:'+k+'">'+w.replace(/&/g,"&amp;").replace(/</g,"&lt;")+'</span>';}).join(" ");}
    function reserve(){var c=h.cloneNode(false);c.removeAttribute("id");c.setAttribute("aria-hidden","true");c.style.cssText="position:absolute;visibility:hidden;pointer-events:none;left:0;top:0;min-height:0;width:"+h.getBoundingClientRect().width+"px";h.parentNode.appendChild(c);var mh=0;ph.forEach(function(t){c.textContent=t;mh=Math.max(mh,c.offsetHeight);});c.remove();h.style.minHeight=mh+"px";}
    function start(){
      reserve();addEventListener("resize",reserve,{passive:true});
      if(reduce||ph.length<2)return;
      new IntersectionObserver(function(e){vis=e[0].isIntersecting;}).observe(h);
      setInterval(function(){
        if(!vis||document.hidden||window.cinPaused())return;
        h.classList.add("cw-out");
        setTimeout(function(){
          i=(i+1)%ph.length;h.innerHTML=wordsHTML(ph[i]);h.setAttribute("aria-label",ph[i]);
          h.classList.add("cw-in");h.classList.remove("cw-out");
          setTimeout(function(){h.classList.remove("cw-in");},1100);
        },260);
      },5200);
    }
    (document.fonts&&document.fonts.ready?document.fonts.ready:Promise.resolve()).then(start);
  }
  /* 6 */
  var holo=document.querySelector(".holo");
  if(holo&&!reduce&&"IntersectionObserver" in window){
    var stop=false,hv=false,t=null;
    function step(){
      if(stop)return;
      if(hv&&!window.cinPaused()){
        var view=holo.querySelector(".holo-view.is-on"),hs=view?[].slice.call(view.querySelectorAll(".hs")):[];
        var cur=hs.findIndex(function(b){return b.getAttribute("aria-pressed")==="true";});
        if(cur>=hs.length-1&&hs.length){var modes=[].slice.call(holo.querySelectorAll(".holo-modes button"));var mi=modes.findIndex(function(b){return b.getAttribute("aria-pressed")==="true";});
          if(modes.length){modes[(mi+1)%modes.length].click();}
        }else if(hs.length){hs[cur+1].click();}
      }
      t=setTimeout(step,7000);
    }
    ["pointerdown","keydown","wheel"].forEach(function(ev){holo.addEventListener(ev,function(e){if(e.isTrusted&&ev!=="wheel"){stop=true;clearTimeout(t);}},{passive:true});});
    ["pointerenter","focusin","touchstart"].forEach(function(ev){holo.addEventListener(ev,function(){stop=true;clearTimeout(t);},{passive:true});});
    new IntersectionObserver(function(e){hv=e[0].isIntersecting;},{threshold:.4}).observe(holo);
    t=setTimeout(step,5000);
  }
  /* 7 */
  var fv=document.querySelector(".film-stage video");
  if(fv&&!reduce&&!window.rrWenigDaten()&&"IntersectionObserver" in window){
    fv.muted=true;fv.setAttribute("muted","");
    var user=false;fv.addEventListener("pause",function(e){if(e.isTrusted&&!fv._auto)user=true;});
    new IntersectionObserver(function(e){if(user)return;fv._auto=true;if(e[0].isIntersecting&&!window.cinPaused()){fv.preload="metadata";fv.play().catch(function(){});}else{fv.pause();}setTimeout(function(){fv._auto=false;},50);},{threshold:.5}).observe(fv);
  }
})();

/* 8. Cinematic-Kamerafahrt im Hero */
(function(){
  "use strict";
  if(window.matchMedia&&matchMedia("(prefers-reduced-motion: reduce)").matches)return;
  var hero=document.querySelector("#view-home > .hero");if(!hero)return;
  var desk=matchMedia("(min-width:901px)").matches;
  var root=document.documentElement;root.classList.add("cine");
  ["cin-sweep","cin-grain","cin-bars"].forEach(function(c){var d=document.createElement("div");d.className=c;d.setAttribute("aria-hidden","true");hero.appendChild(d);});
  var t=document.createElement("div");t.className="cin-title";t.setAttribute("aria-hidden","true");t.setAttribute("translate","no");
  t.innerHTML='RackRail Solutions<small>Leverkusen &middot; Germany</small>';hero.appendChild(t);
  /* Anlaufstrecke: Hero bleibt stehen, während die Kamera fährt (nur Desktop, Vorhang aktiv) */
  var run=null;

  var last=-1,ticking=false;
  function upd(){ticking=false;
    var vh=innerHeight,span=desk?(hero.offsetHeight*.15+vh*.9):hero.offsetHeight*.9;
    var y=scrollY-hero.parentNode.offsetTop+(parseFloat(getComputedStyle(hero).top)||0);
    var p=Math.max(0,Math.min(1,y/span));p=1-Math.pow(1-p,2);
    if(Math.abs(p-last)>.001){last=p;hero.style.setProperty("--cp",p.toFixed(4));}
  }
  addEventListener("scroll",function(){if(!ticking){ticking=true;requestAnimationFrame(upd);}},{passive:true});
  addEventListener("resize",upd,{passive:true});upd();
})();

/* Aktive Navigation folgt dem sichtbaren Abschnitt, auch über Abschnitte ohne eigenen Menüpunkt */
(function(){
  var home=document.getElementById("view-home");if(!home)return;
  var secs=[].slice.call(home.children).filter(function(n){return n.tagName==="SECTION";});
  var items=[].slice.call(document.querySelectorAll("nav.main a[data-nav]")).map(function(a){
    var h=a.getAttribute("href")||"",el=h.charAt(0)==="#"?document.getElementById(h.slice(1)):null;return{a:a,i:el?secs.indexOf(el):-1};
  }).filter(function(x){return x.i>-1;});
  if(!items.length)return;
  var t=false;
  function upd(){t=false;if(home.hidden)return;var line=innerHeight*.4,cur=0;
    secs.forEach(function(s,i){if(s.getBoundingClientRect().top<=line)cur=i;});
    var act=null;items.forEach(function(x){if(x.i<=cur&&(!act||x.i>=act.i))act=x;});
    items.forEach(function(x){if(x===act)x.a.setAttribute("aria-current","true");else x.a.removeAttribute("aria-current");});}
  addEventListener("scroll",function(){if(!t){t=true;requestAnimationFrame(upd);}},{passive:true});upd();
})();

/* Explorer: Platz für den längsten Text vorhalten, damit beim Wechsel nichts springt */
(function(){
  var root=document.querySelector(".holo");if(!root)return;
  var info=root.querySelector(".holo-info");if(!info)return;
  var h3=info.querySelector("h3"),p=info.querySelector("p"),hs=[].slice.call(root.querySelectorAll(".hs"));
  function fit(){
    var val=info.querySelector(".val"),v1=info.querySelector(".v1"),v2=info.querySelector(".v2");
    var t0=h3.textContent,p0=p.textContent,a0=v1?v1.innerHTML:"",b0=v2?v2.innerHTML:"",mh=0,mp=0,mv=0;h3.style.minHeight="0";p.style.minHeight="0";if(val)val.style.minHeight="0";
    hs.forEach(function(b){h3.textContent=b.getAttribute("data-title")||"";p.textContent=b.getAttribute("data-text")||"";if(v1)v1.innerHTML=b.getAttribute("data-v1")||"";if(v2)v2.innerHTML=b.getAttribute("data-v2")||"";
      mh=Math.max(mh,h3.offsetHeight);mp=Math.max(mp,p.offsetHeight);if(val)mv=Math.max(mv,val.offsetHeight);});
    h3.textContent=t0;p.textContent=p0;if(v1)v1.innerHTML=a0;if(v2)v2.innerHTML=b0;h3.style.minHeight=mh+"px";p.style.minHeight=mp+"px";if(val)val.style.minHeight=mv+"px";
  }
  var r=0;function later(){clearTimeout(r);r=setTimeout(fit,150);}
  (document.fonts&&document.fonts.ready?document.fonts.ready:Promise.resolve()).then(fit);
  addEventListener("resize",later,{passive:true});
})();

/* Live-Wechsel auf reduzierte Bewegung */
(function(){if(!window.matchMedia)return;var m=matchMedia("(prefers-reduced-motion: reduce)");var f=function(e){if(e.matches){var r=document.documentElement;r.classList.remove("cine");r.classList.add("cin-paused");}};if(m.addEventListener)m.addEventListener("change",f);})();
