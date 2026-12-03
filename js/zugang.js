/* Zugänglichkeit und Feinschliff aus der Abnahme vom 03.12.2026.
   Ergänzt die vorhandenen Skripte, ohne sie zu ändern (Inline-Skripte sind per CSP-Hash gesperrt). */
(function(){
  var doc=document,root=doc.documentElement;
  var lang=(root.lang||"de").slice(0,2);

  /* 1. Mobiles Menü: erster Link bekommt Fokus, Escape schließt, Rest der Seite gesperrt */
  var mb=doc.getElementById("menu-btn"),nav=doc.getElementById("main-nav");
  if(mb&&nav){
    var dahinter=[doc.querySelector("main"),doc.querySelector("body > footer")].filter(Boolean);
    var sperren=function(an){dahinter.forEach(function(el){if(an)el.setAttribute("inert","");else el.removeAttribute("inert");});};
    new MutationObserver(function(){
      var offen=nav.classList.contains("open");
      sperren(offen);
      if(offen){var erster=nav.querySelector("a,summary,button");if(erster)setTimeout(function(){erster.focus();},30);}
    }).observe(nav,{attributes:true,attributeFilter:["class"]});
    doc.addEventListener("keydown",function(e){
      if(e.key==="Escape"&&nav.classList.contains("open")){mb.click();mb.focus();}
      // Tab im offenen Menü halten (Menü-Knopf plus Links)
      if(e.key==="Tab"&&nav.classList.contains("open")){
        var ziele=[mb].concat([].slice.call(nav.querySelectorAll("a,summary,button"))).filter(function(x){return x.offsetParent!==null;});
        var i=ziele.indexOf(doc.activeElement);
        if(e.shiftKey&&i<=0){e.preventDefault();ziele[ziele.length-1].focus();}
        else if(!e.shiftKey&&i===ziele.length-1){e.preventDefault();ziele[0].focus();}
      }
    });
  }

  /* 2. Fokus im Hero (sticky) nicht hinter späteren Abschnitten verstecken */
  var hero=doc.querySelector("#view-home > .hero, section.hero");
  if(hero){hero.addEventListener("focusin",function(){if(window.scrollY>0)window.scrollTo({top:0});});}

  /* 3. Ausklappmenüs (details) schließen mit Escape */
  doc.addEventListener("keydown",function(e){
    if(e.key!=="Escape")return;
    [].slice.call(doc.querySelectorAll("details.pg-dd[open],details.lang-dd[open]")).forEach(function(d){
      d.removeAttribute("open");var s=d.querySelector("summary");if(s&&d.contains(doc.activeElement))s.focus();
    });
  });

  /* 4. Explorer-Infobox nur nach Nutzeraktion vorlesen, nicht bei jedem automatischen Wechsel */
  var info=doc.querySelector(".holo-info[aria-live]");
  if(info){
    info.setAttribute("aria-live","off");
    var box=info.closest("section")||doc;
    var ansagen=function(){info.setAttribute("aria-live","polite");clearTimeout(info._t);info._t=setTimeout(function(){info.setAttribute("aria-live","off");},1500);};
    box.addEventListener("click",ansagen);box.addEventListener("keydown",function(e){if(e.key==="Enter"||e.key===" ")ansagen();});
  }

  /* 5. Wechselnde Hauptüberschrift: feste h1 für Screenreader, Wechsel nur optisch */
  var h1=doc.getElementById("hero-h");
  if(h1&&h1.dataset.rotate){
    var fest=h1.dataset.rotate.split("|")[0];
    h1.setAttribute("aria-label",fest);
    new MutationObserver(function(){if(h1.getAttribute("aria-label")!==fest)h1.setAttribute("aria-label",fest);})
      .observe(h1,{attributes:true,attributeFilter:["aria-label"]});
  }

  /* 6. Hinweis auf der GitHub-Demo (Datenschutz: wird von GitHub Inc., USA ausgeliefert) */
  if(/github\.io$/.test(location.hostname)){
    var T={
      de:"Entwurfsansicht: Diese Vorschau wird über GitHub Pages (GitHub Inc., USA) ausgeliefert. Dabei verarbeitet GitHub Ihre IP-Adresse in Server-Logs. Das Kontaktformular ist hier nicht aktiv.",
      en:"Draft preview: this page is served via GitHub Pages (GitHub Inc., USA). GitHub processes your IP address in server logs. The contact form is not active here.",
      ru:"Черновой просмотр: страница передаётся через GitHub Pages (GitHub Inc., США). GitHub обрабатывает ваш IP-адрес в журналах сервера. Контактная форма здесь не работает.",
      ar:"معاينة تجريبية: تُعرض هذه الصفحة عبر GitHub Pages (شركة GitHub، الولايات المتحدة). تعالج GitHub عنوان IP الخاص بك في سجلات الخادم. نموذج الاتصال غير مفعّل هنا.",
      it:"Anteprima di bozza: questa pagina è distribuita tramite GitHub Pages (GitHub Inc., USA). GitHub tratta il suo indirizzo IP nei log del server. Il modulo di contatto qui non è attivo.",
      es:"Vista previa de borrador: esta página se sirve a través de GitHub Pages (GitHub Inc., EE. UU.). GitHub trata su dirección IP en los registros del servidor. El formulario de contacto no está activo aquí.",
      fr:"Aperçu de travail : cette page est diffusée via GitHub Pages (GitHub Inc., États-Unis). GitHub traite votre adresse IP dans ses journaux serveur. Le formulaire de contact n'est pas actif ici."
    };
    var p=doc.createElement("p");p.className="demo-hinweis";p.setAttribute("role","note");p.textContent=T[lang]||T.de;
    doc.body.insertBefore(p,doc.body.firstChild);
  }
})();
