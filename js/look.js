/* Vorschau Industrie-Look: aktiv mit ?look=neu, zurück mit ?look=alt */
(function(){try{var q=location.search,k="rrLook",s=document.currentScript;
if(/[?&]look=neu/.test(q))sessionStorage.setItem(k,"neu");if(/[?&]look=alt/.test(q))sessionStorage.removeItem(k);
if(sessionStorage.getItem(k)==="neu"){document.documentElement.classList.add("look-neu");var l=document.createElement("link");l.rel="stylesheet";l.href=s.src.replace(/js\/look\.js.*$/,"css/look-neu.css?v=1");document.head.appendChild(l);}}catch(e){}})();
