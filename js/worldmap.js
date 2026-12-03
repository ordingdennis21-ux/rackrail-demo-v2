/* Interaktive Weltkarte: Land antippen, Karte zoomt hinein. */
(function(){
  var INFO={"cn":{"b":[[689.5,115.2],[833.5,228.4]],"cx":769.1,"cy":168.5,"km":7350},"dk":{"b":[[519,102.5],[535.7,111.9]],"cx":523.6,"cy":107.8,"km":600},"fr":{"b":[[488.3,122.7],[524.3,153.4]],"cx":506.4,"cy":137.1,"km":600},"de":{"b":[[514.2,110.6],[536.3,134.7]],"cx":516.9,"cy":122.9,"km":250},"mx":{"b":[[183.7,181.4],[263.8,240.3]],"cx":223.3,"cy":209.9,"km":9200},"pk":{"b":[[662.2,167.4],[701.8,210.5]],"cx":684.4,"cy":190.6,"km":5550},"qa":{"b":[[637,202.7],[639.4,207.8]],"cx":638.2,"cy":205.5,"km":4700},"se":{"b":[[525.6,70.2],[552.5,109.7]],"cx":536.4,"cy":88.9,"km":1400},"ch":{"b":[[514.9,133.1],[526,139.3]],"cx":520.4,"cy":136.2,"km":500},"at":{"b":[[523.6,129.3],[542.3,137.4]],"cx":534.9,"cy":133.7,"km":650},"be":{"b":[[506.1,121.5],[515.5,127.7]],"cx":511.3,"cy":124.2,"km":150},"eg":{"b":[[565.8,184.9],[600.3,216.2]],"cx":580.4,"cy":201.6,"km":3300},"us":{"b":[[180.9,128.1],[331.9,206]],"cx":245.5,"cy":160,"km":7000},"fi":{"b":[[543.6,67.4],[570.3,96.4]],"cx":557.8,"cy":83.2,"km":1800},"lu":{"b":[[514,125.6],[515.9,127.9]],"cx":514.8,"cy":126.9,"km":200},"es":{"b":[[476.6,145.8],[508.4,170.7]],"cx":490.9,"cy":156.7,"km":1700},"pl":{"b":[[533.8,111.3],[558.6,129.2]],"cx":546.7,"cy":119.6,"km":1000},"cz":{"b":[[529.5,122.9],[546.1,130.6]],"cx":537.4,"cy":127,"km":600},"gb":{"b":[[480.7,93.4],[504.2,126.1]],"cx":494.1,"cy":114.2,"km":700}};
  var stage=document.querySelector('.map-stage[data-map]'); if(!stage||!window.fetch||!window.DOMParser) return;
  var wrap=stage.closest('.map-wrap'), panel=wrap.querySelector('.map-panel'), btns=wrap.querySelectorAll('.map-list button[data-c]');
  var reduce=window.matchMedia&&matchMedia('(prefers-reduced-motion: reduce)').matches;
  var names={}; btns.forEach(function(b){names[b.getAttribute('data-c')]=b.textContent.trim();});
  fetch(stage.getAttribute('data-map')).then(function(r){return r.text();}).then(function(txt){
    var doc=new DOMParser().parseFromString(txt,'image/svg+xml'); var svg=document.importNode(doc.documentElement,true);
    var old=stage.querySelector('img.map-fallback'); if(old) old.remove(); stage.querySelectorAll('.pin').forEach(function(p){p.remove();});
    svg.setAttribute('aria-hidden','true'); svg.setAttribute('focusable','false'); stage.insertBefore(svg,stage.firstChild); stage.classList.add('is-live'); init(svg);
  }).catch(function(){});
  function init(svg){
    var full=[0,0,1000,500], cur=full.slice(), raf=0, sel=null;
    svg.querySelectorAll('[data-c]').forEach(function(el){
      var c=el.getAttribute('data-c');
      var t=document.createElementNS('http://www.w3.org/2000/svg','title'); t.textContent=names[c]||''; el.appendChild(t);
      el.style.cursor='pointer';
      el.addEventListener('click',function(){open(c);});
    });
    btns.forEach(function(b){b.addEventListener('click',function(){open(b.getAttribute('data-c'));});});
    var back=panel.querySelector('.map-back'); back.addEventListener('click',close);
    document.addEventListener('keydown',function(e){if(e.key==='Escape'&&sel)close();});
    var lev=svg.querySelector('.lev'), dots=svg.querySelectorAll('.dot');
    function setVB(v){cur=v; svg.setAttribute('viewBox',v.map(function(n){return n.toFixed(2);}).join(' ')); var z=1000/v[2]; if(lev) lev.setAttribute('r',(2.6/Math.sqrt(z)).toFixed(3)); dots.forEach(function(d){d.setAttribute('r',(3.2/z).toFixed(3));});}
    function anim(to){ cancelAnimationFrame(raf); if(reduce){setVB(to);return;} var from=cur.slice(), t0=performance.now(), D=850;
      (function step(now){ var k=Math.min(1,(now-t0)/D); k=k<.5?4*k*k*k:1-Math.pow(-2*k+2,3)/2;
        setVB(from.map(function(f,i){return f+(to[i]-f)*k;})); if(k<1) raf=requestAnimationFrame(step); })(t0); }
    function target(c){ var b=INFO[c].b, x0=b[0][0],y0=b[0][1],x1=b[1][0],y1=b[1][1]; var w=x1-x0,h=y1-y0;
      var minW=c==='qa'?40:70; var pw=Math.max(w*1.9,h*1.9*2,minW), ph=pw/2; var cx=(x0+x1)/2, cy=(y0+y1)/2;
      var rtl=document.documentElement.dir==='rtl'; var x=Math.max(0,Math.min(1000-pw,cx-pw/2+(rtl?1:-1)*pw*0.14)), y=Math.max(0,Math.min(500-ph,cy-ph/2)); return [x,y,pw,ph]; }
    function open(c){ if(!INFO[c]) return; sel=c;
      svg.querySelectorAll('.sel').forEach(function(e){e.classList.remove('sel');}); svg.querySelectorAll('[data-c="'+c+'"]').forEach(function(e){e.classList.add('sel');});
      btns.forEach(function(b){b.setAttribute('aria-pressed',b.getAttribute('data-c')===c?'true':'false');});
      stage.classList.add('zoomed'); anim(target(c));
      panel.querySelector('.mp-name').textContent=names[c]||c;
      var p=panel.querySelector('.mp-text');
      p.textContent= c==='de' ? panel.getAttribute('data-home') : panel.getAttribute('data-dist').replace('{km}',INFO[c].km.toLocaleString(document.documentElement.lang||'de'));
      panel.hidden=false; }
    function close(){ sel=null; svg.querySelectorAll('.sel').forEach(function(e){e.classList.remove('sel');}); btns.forEach(function(b){b.setAttribute('aria-pressed','false');});
      stage.classList.remove('zoomed'); panel.hidden=true; anim(full); }
  }
})();
