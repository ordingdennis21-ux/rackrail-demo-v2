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
      if(vis){head.style.transform="translateX("+(x*rail.clientWidth)+"px)";head.style.opacity=run?1:0;
        pol.style.transform="scaleX("+(run?x:1)+")";pol.style.opacity=run?1:Math.max(0,1-(t-DUR)/PAUSE);
        draw(run);}
      requestAnimationFrame(loop);
    }
    requestAnimationFrame(loop);
  })();

  /* 2. Schalter in den Leistungen und Bildmasken: umlegen, sobald sichtbar */
  (function(){
    document.querySelectorAll(".shot,.schaden-grid figure,.film-stage,.band-img img").forEach(function(el){el.classList.add("cin-mask");});
    document.querySelectorAll(".svc-card,.svc-core").forEach(function(el){var sw=document.createElement("span");sw.className="cin-sw";sw.setAttribute("aria-hidden","true");el.appendChild(sw);});
    var els=document.querySelectorAll(".svc-card,.svc-core,.cin-mask");
    if(!("IntersectionObserver" in window)||reduce){els.forEach(function(el){el.classList.add("cin-on");});return;}
    var io=new IntersectionObserver(function(es){es.forEach(function(e){if(e.isIntersecting){var el=e.target,i=[].indexOf.call(el.parentNode.children,el);
      setTimeout(function(){el.classList.add("cin-on");},el.classList.contains("svc-card")?i*180:0);io.unobserve(el);}});},{threshold:.35,rootMargin:"0px 0px -8% 0px"});
    els.forEach(function(el){io.observe(el);});
  })();

  /* 3. Fortschrittslinie im Ablauf + 4. Schleifspur */
  var steps=document.querySelector(".steps"),grind=document.querySelector(".cin-grind");
  var stage=grind&&grind.querySelector(".cin-stage"),meter=grind&&grind.querySelector(".meter b");
  var gDraw=null,gOn=false,gx=0;
  if(stage&&!reduce){
    var cv=stage.querySelector(".bar canvas");
    if(cv)gDraw=sparks(cv,{getPoint:function(W,H){return{x:W/2,y:H*(.15+Math.random()*.7)};},rate:small?2:3,angle:0,spread:1.6,speed:4,gravity:.18,jitter:0});
  }
  function clamp(v){return v<0?0:v>1?1:v;}
  var last=-1;
  function onScroll(){
    var vh=innerHeight;
    if(steps){var r=steps.getBoundingClientRect();steps.style.setProperty("--cin-p",reduce?1:clamp((vh*.85-r.top)/(vh*.6)).toFixed(3));}
    if(stage&&!reduce){var g=grind.getBoundingClientRect(),span=g.height-vh;var p=clamp((-g.top+vh*.05)/(span*.9));
      if(Math.abs(p-last)>.001){last=p;stage.style.setProperty("--cin-g",p.toFixed(4));if(meter)meter.textContent=Math.round(p*100)+" %";}
      gOn=p>.01&&p<.99&&g.top<vh&&g.bottom>0;}
  }
  addEventListener("scroll",onScroll,{passive:true});addEventListener("resize",onScroll,{passive:true});onScroll();
  if(gDraw){(function tick(){gDraw(gOn);requestAnimationFrame(tick);})();}
  if(reduce&&meter)meter.textContent="50 %";
})();
