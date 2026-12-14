/* Schienenmeter: zeigt den Lesefortschritt als Meter auf einer Schiene (0 bis 120 m). */
(function(){
  var MAX=120;
  function build(){
    if(document.querySelector('.rr-meter'))return;
    var m=document.createElement('div');
    m.className='rr-meter';m.setAttribute('aria-hidden','true');
    m.innerHTML='<span class="sleepers"></span><span class="rail"></span><span class="done"></span>'+
      '<span class="end a">0 m</span><span class="end b">'+MAX+' m</span><span class="dot"></span><span class="val">0 m</span>';
    document.body.appendChild(m);
    document.documentElement.classList.add('has-meter');
    var done=m.querySelector('.done'),dot=m.querySelector('.dot'),val=m.querySelector('.val'),a=m.querySelector('.end.a'),b=m.querySelector('.end.b');
    var tick=false;
    function upd(){
      tick=false;
      var h=document.documentElement.scrollHeight-window.innerHeight;
      var f=h>0?Math.min(1,Math.max(0,window.scrollY/h)):0;
      var px=f*m.clientHeight, meter=Math.round(f*MAX);
      done.style.height=px+'px';dot.style.top=px+'px';val.style.top=px+'px';
      val.textContent=meter+' m';
      var hide=f>0.04&&f<0.96;
      val.style.opacity=hide?'1':'0';
      a.style.opacity=f<=0.06?'0':'1';b.style.opacity=f>=0.94?'0':'1';
    }
    function req(){if(!tick){tick=true;requestAnimationFrame(upd);}}
    window.addEventListener('scroll',req,{passive:true});
    window.addEventListener('resize',req);
    upd();
  }
  if(document.readyState==='loading')document.addEventListener('DOMContentLoaded',build);else build();
})();
