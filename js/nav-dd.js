/* Schließt das Leistungen-Aufklappmenü, sobald darin ein Sprungziel auf derselben Seite gewählt wird. */
(function(){
  document.addEventListener('click',function(e){
    var a=e.target.closest&&e.target.closest('.nav-dd a[href^="#"]');
    if(!a)return;
    var d=a.closest('details');if(d)d.open=false;
  });
})();
