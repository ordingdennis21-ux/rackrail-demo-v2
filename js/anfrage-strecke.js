/* Anfrage-Strecke: macht aus dem Kontaktformular eine Frage pro Schritt.
   Die vorhandenen Felder (Name, Firma, E-Mail, Telefon, Fotos, Einwilligung) bleiben dieselben,
   kontakt.php und die bestehende Absende-Logik funktionieren unverändert.
   Die Antworten der Schritte werden beim Absenden als Text in das Feld "nachricht" geschrieben.
   Ohne JavaScript bleibt das normale Formular sichtbar. */
(function(){
  var form=document.getElementById("anfrage");
  if(!form||!form.querySelector||form.dataset.strecke)return;
  form.dataset.strecke="1";
  var lang=(document.documentElement.lang||"de").slice(0,2);

  var L={
    de:{step:"Schritt",of:"von",next:"Weiter",back:"Zurück",skip:"Überspringen",pick:"Bitte wählen Sie eine Antwort.",
      q1:"Worum geht es?",q1h:"Eine Antwort wählen",
      a1:["Fahrschienen schleifen","Hubschiene schleifen","Schienen vermessen","Richten und Schleifen","Bauüberwachung oder Schulung","Bewerbung als Monteur","Etwas anderes"],
      q2:"Was fällt Ihnen an der Anlage auf?",q2h:"Mehrere Antworten möglich",
      a2:["Gerät läuft lauter als früher","Schläge an den Schienenstößen","Laufradwechsel steht an","Riffel oder Ausbrüche sichtbar","Positionierfehler","Nichts Auffälliges, Vorsorge"],
      q3:"Wie groß ist die Anlage?",q3h:"Anzahl der Gassen",
      a3:["1 Gasse","2 bis 5","6 bis 20","Mehr als 20","Weiß ich nicht"],len:"Ungefähre Schienenlänge je Gasse (optional)",lenPh:"z. B. 80 m",
      q4:"Wo und wann?",q4h:"Standort und gewünschter Zeitraum",
      ort:"Standort (Ort, Land)",ortPh:"z. B. Leverkusen, Deutschland",
      a4:["So schnell wie möglich","In den nächsten 3 Monaten","In einer Betriebspause oder am Wochenende","Noch offen"],
      q5:"Fotos und Hinweise",q5h:"Beides optional, hilft uns aber bei der Einschätzung",txt:"Noch etwas, das wir wissen sollten?",
      q6:"Wohin dürfen wir antworten?",q6h:"Wir melden uns in der Regel innerhalb eines Werktags.",
      sum:{a:"Anliegen",b:"Auffällig",c:"Gassen",d:"Schienenlänge",e:"Standort",f:"Zeitraum",g:"Hinweise"}},
    en:{step:"Step",of:"of",next:"Next",back:"Back",skip:"Skip",pick:"Please choose an answer.",
      q1:"What do you need?",q1h:"Choose one answer",
      a1:["Travel rail grinding","Lifting rail grinding","Rail surveying","Straightening and grinding","Construction supervision or training","Applying as a technician","Something else"],
      q2:"What do you notice on the system?",q2h:"Several answers possible",
      a2:["The machine runs louder than before","Knocks at the rail joints","Wheel replacement is due","Corrugation or spalling visible","Positioning errors","Nothing unusual, preventive"],
      q3:"How large is the system?",q3h:"Number of aisles",
      a3:["1 aisle","2 to 5","6 to 20","More than 20","Not sure"],len:"Approximate rail length per aisle (optional)",lenPh:"e.g. 80 m",
      q4:"Where and when?",q4h:"Location and preferred time frame",
      ort:"Location (city, country)",ortPh:"e.g. Leverkusen, Germany",
      a4:["As soon as possible","Within the next 3 months","During a shutdown or at the weekend","Not decided yet"],
      q5:"Photos and notes",q5h:"Both optional, but they help us assess the job",txt:"Anything else we should know?",
      q6:"Where can we reply?",q6h:"We usually get back to you within one working day.",
      sum:{a:"Request",b:"Observed",c:"Aisles",d:"Rail length",e:"Location",f:"Time frame",g:"Notes"}},
    ru:{step:"Шаг",of:"из",next:"Далее",back:"Назад",skip:"Пропустить",pick:"Пожалуйста, выберите ответ.",
      q1:"Что вам нужно?",q1h:"Выберите один ответ",
      a1:["Шлифовка ходовых рельсов","Шлифовка подъёмного рельса","Измерение рельсов","Рихтовка и шлифовка","Технадзор или обучение","Отклик на вакансию монтажника","Другое"],
      q2:"Что вы замечаете на установке?",q2h:"Можно выбрать несколько ответов",
      a2:["Машина работает громче, чем раньше","Удары на стыках рельсов","Предстоит замена колёс","Видны волнообразный износ или выкрашивание","Ошибки позиционирования","Ничего необычного, профилактика"],
      q3:"Какого размера установка?",q3h:"Количество проходов",
      a3:["1 проход","От 2 до 5","От 6 до 20","Более 20","Не знаю"],len:"Примерная длина рельса в проходе (необязательно)",lenPh:"например, 80 м",
      q4:"Где и когда?",q4h:"Место и желаемые сроки",
      ort:"Место (город, страна)",ortPh:"например, Леверкузен, Германия",
      a4:["Как можно скорее","В ближайшие 3 месяца","Во время остановки производства или в выходные","Пока не решено"],
      q5:"Фото и примечания",q5h:"Необязательно, но помогает нам оценить работу",txt:"Что ещё нам стоит знать?",
      q6:"Куда нам ответить?",q6h:"Обычно мы отвечаем в течение одного рабочего дня.",
      sum:{a:"Запрос",b:"Замечено",c:"Проходы",d:"Длина рельса",e:"Место",f:"Сроки",g:"Примечания"}},
    ar:{step:"الخطوة",of:"من",next:"التالي",back:"رجوع",skip:"تخطي",pick:"يرجى اختيار إجابة.",
      q1:"ما الذي تحتاجه؟",q1h:"اختر إجابة واحدة",
      a1:["جلخ قضبان السير","جلخ قضيب الرفع","قياس القضبان","التقويم والجلخ","الإشراف على البناء أو التدريب","التقدم لوظيفة فني تركيب","شيء آخر"],
      q2:"ماذا تلاحظ في المنشأة؟",q2h:"يمكن اختيار أكثر من إجابة",
      a2:["الجهاز يعمل بصوت أعلى من السابق","طرقات عند وصلات القضبان","موعد تغيير العجلات قريب","تموجات أو تقشر ظاهر","أخطاء في تحديد الموضع","لا شيء غير عادي، صيانة وقائية"],
      q3:"ما حجم المنشأة؟",q3h:"عدد الممرات",
      a3:["ممر واحد","من 2 إلى 5","من 6 إلى 20","أكثر من 20","لا أعرف"],len:"الطول التقريبي للقضيب في كل ممر (اختياري)",lenPh:"مثلاً 80 م",
      q4:"أين ومتى؟",q4h:"الموقع والفترة الزمنية المرغوبة",
      ort:"الموقع (المدينة، الدولة)",ortPh:"مثلاً ليفركوزن، ألمانيا",
      a4:["في أقرب وقت ممكن","خلال الأشهر الثلاثة القادمة","أثناء توقف التشغيل أو في عطلة نهاية الأسبوع","لم يتحدد بعد"],
      q5:"صور وملاحظات",q5h:"اختياري، لكنه يساعدنا في التقييم",txt:"هل هناك شيء آخر يجب أن نعرفه؟",
      q6:"إلى أين نرسل الرد؟",q6h:"نرد عادةً خلال يوم عمل واحد.",
      sum:{a:"الطلب",b:"الملاحظات",c:"الممرات",d:"طول القضيب",e:"الموقع",f:"الفترة",g:"ملاحظات إضافية"}},
    it:{step:"Passo",of:"di",next:"Avanti",back:"Indietro",skip:"Salta",pick:"Scegli una risposta.",
      q1:"Di cosa ha bisogno?",q1h:"Scelga una risposta",
      a1:["Rettifica rotaie di traslazione","Rettifica rotaia di sollevamento","Misurazione rotaie","Raddrizzatura e rettifica","Direzione lavori o formazione","Candidatura come montatore","Altro"],
      q2:"Cosa nota sull'impianto?",q2h:"Sono possibili più risposte",
      a2:["La macchina è più rumorosa di prima","Colpi ai giunti delle rotaie","È prevista la sostituzione delle ruote","Ondulazioni o scheggiature visibili","Errori di posizionamento","Niente di insolito, prevenzione"],
      q3:"Quanto è grande l'impianto?",q3h:"Numero di corsie",
      a3:["1 corsia","Da 2 a 5","Da 6 a 20","Più di 20","Non so"],len:"Lunghezza approssimativa della rotaia per corsia (facoltativo)",lenPh:"es. 80 m",
      q4:"Dove e quando?",q4h:"Sede e periodo desiderato",
      ort:"Sede (città, paese)",ortPh:"es. Leverkusen, Germania",
      a4:["Il prima possibile","Nei prossimi 3 mesi","Durante una pausa produttiva o nel fine settimana","Ancora da definire"],
      q5:"Foto e note",q5h:"Facoltativo, ma ci aiuta a valutare l'intervento",txt:"C'è altro che dovremmo sapere?",
      q6:"Dove possiamo risponderle?",q6h:"Di solito rispondiamo entro un giorno lavorativo.",
      sum:{a:"Richiesta",b:"Osservato",c:"Corsie",d:"Lunghezza rotaia",e:"Sede",f:"Periodo",g:"Note"}},
    es:{step:"Paso",of:"de",next:"Siguiente",back:"Atrás",skip:"Omitir",pick:"Elija una respuesta.",
      q1:"¿Qué necesita?",q1h:"Elija una respuesta",
      a1:["Rectificado de carriles de traslación","Rectificado del carril de elevación","Medición de carriles","Enderezado y rectificado","Supervisión de obra o formación","Candidatura como montador","Otra cosa"],
      q2:"¿Qué nota en la instalación?",q2h:"Puede elegir varias respuestas",
      a2:["La máquina hace más ruido que antes","Golpes en las juntas de los carriles","Toca cambiar las ruedas","Ondulación o desconchados visibles","Errores de posicionamiento","Nada fuera de lo normal, prevención"],
      q3:"¿Qué tamaño tiene la instalación?",q3h:"Número de pasillos",
      a3:["1 pasillo","De 2 a 5","De 6 a 20","Más de 20","No lo sé"],len:"Longitud aproximada del carril por pasillo (opcional)",lenPh:"p. ej. 80 m",
      q4:"¿Dónde y cuándo?",q4h:"Ubicación y plazo deseado",
      ort:"Ubicación (ciudad, país)",ortPh:"p. ej. Leverkusen, Alemania",
      a4:["Lo antes posible","En los próximos 3 meses","Durante una parada o el fin de semana","Aún por decidir"],
      q5:"Fotos y notas",q5h:"Opcional, pero nos ayuda a valorar el trabajo",txt:"¿Algo más que debamos saber?",
      q6:"¿Dónde podemos responderle?",q6h:"Normalmente respondemos en un día laborable.",
      sum:{a:"Solicitud",b:"Observado",c:"Pasillos",d:"Longitud del carril",e:"Ubicación",f:"Plazo",g:"Notas"}},
    fr:{step:"Étape",of:"sur",next:"Suivant",back:"Retour",skip:"Passer",pick:"Veuillez choisir une réponse.",
      q1:"De quoi avez-vous besoin ?",q1h:"Choisissez une réponse",
      a1:["Meulage des rails de roulement","Meulage du rail de levage","Mesure des rails","Dressage et meulage","Suivi de chantier ou formation","Candidature comme monteur","Autre chose"],
      q2:"Que remarquez-vous sur l'installation ?",q2h:"Plusieurs réponses possibles",
      a2:["La machine est plus bruyante qu'avant","Chocs aux joints de rail","Remplacement des galets prévu","Ondulations ou écaillages visibles","Erreurs de positionnement","Rien de particulier, prévention"],
      q3:"Quelle est la taille de l'installation ?",q3h:"Nombre d'allées",
      a3:["1 allée","De 2 à 5","De 6 à 20","Plus de 20","Je ne sais pas"],len:"Longueur approximative du rail par allée (facultatif)",lenPh:"p. ex. 80 m",
      q4:"Où et quand ?",q4h:"Lieu et période souhaitée",
      ort:"Lieu (ville, pays)",ortPh:"p. ex. Leverkusen, Allemagne",
      a4:["Dès que possible","Dans les 3 prochains mois","Pendant un arrêt de production ou le week-end","Pas encore décidé"],
      q5:"Photos et remarques",q5h:"Facultatif, mais cela nous aide à évaluer l'intervention",txt:"Autre chose que nous devrions savoir ?",
      q6:"Où pouvons-nous vous répondre ?",q6h:"Nous répondons en général sous un jour ouvré.",
      sum:{a:"Demande",b:"Constaté",c:"Allées",d:"Longueur du rail",e:"Lieu",f:"Période",g:"Remarques"}}
  };
  var ERR={de:{name:"Bitte geben Sie Ihren Namen an.",mail:"Bitte geben Sie eine gültige E-Mail-Adresse an.",ok:"Bitte bestätigen Sie den Datenschutzhinweis."},
    en:{name:"Please enter your name.",mail:"Please enter a valid email address.",ok:"Please confirm the privacy notice."},
    ru:{name:"Пожалуйста, укажите ваше имя.",mail:"Пожалуйста, укажите действительный адрес электронной почты.",ok:"Пожалуйста, подтвердите уведомление о защите данных."},
    ar:{name:"يرجى إدخال اسمك.",mail:"يرجى إدخال عنوان بريد إلكتروني صالح.",ok:"يرجى تأكيد الاطلاع على إشعار الخصوصية."},
    it:{name:"Inserisca il suo nome.",mail:"Inserisca un indirizzo e-mail valido.",ok:"Confermi l'informativa sulla privacy."},
    es:{name:"Indique su nombre.",mail:"Indique una dirección de correo electrónico válida.",ok:"Confirme el aviso de privacidad."},
    fr:{name:"Veuillez indiquer votre nom.",mail:"Veuillez indiquer une adresse e-mail valide.",ok:"Veuillez confirmer la notice de confidentialité."}};
  var T=L[lang]||L.de, D=L.de, E=ERR[lang]||ERR.de;
  var $=function(id){return document.getElementById(id);};
  var fName=$("f-name"),fFirma=$("f-firma"),fMail=$("f-mail"),fTel=$("f-tel"),fTyp=$("f-typ"),
      fText=$("f-text"),fFile=$("f-file"),fConsent=$("f-consent"),fSubmit=$("f-submit"),fMsg=$("f-msg");
  if(!fName||!fText||!fSubmit)return;
  var lblOf=function(el){return el&&el.closest("label");};

  function el(tag,cls,txt){var e=document.createElement(tag);if(cls)e.className=cls;if(txt!=null)e.textContent=txt;return e;}
  var uid=0;
  // Sprache mitschicken, damit kontakt.php Fehlermeldungen in der richtigen Sprache liefert
  var sprache=document.createElement("input");sprache.type="hidden";sprache.name="sprache";sprache.value=lang;form.appendChild(sprache);

  // Antwort-Kacheln
  function tiles(list,multi,auto){
    var box=el("div","as-tiles");box.setAttribute("role","group");
    list.forEach(function(txt,i){
      var b=el("button","as-tile",txt);b.type="button";b.setAttribute("aria-pressed","false");b.dataset.i=i;
      b.addEventListener("click",function(){
        if(!multi){Array.prototype.forEach.call(box.children,function(x){x.setAttribute("aria-pressed","false");});b.setAttribute("aria-pressed","true");}
        else b.setAttribute("aria-pressed",b.getAttribute("aria-pressed")==="true"?"false":"true");
        box.dispatchEvent(new CustomEvent("as-change",{bubbles:true}));
        if(auto&&b.getAttribute("aria-pressed")==="true")setTimeout(function(){go(1);},220);
      });
      box.appendChild(b);
    });
    box.picked=function(){return Array.prototype.filter.call(box.children,function(x){return x.getAttribute("aria-pressed")==="true";}).map(function(x){return +x.dataset.i;});};
    box.reset=function(){Array.prototype.forEach.call(box.children,function(x){x.setAttribute("aria-pressed","false");});};
    return box;
  }
  function field(label,ph){
    var id="as-f"+(++uid),l=el("label","as-field");l.setAttribute("for",id);l.appendChild(document.createTextNode(label));
    var i=el("input");i.type="text";i.id=id;i.placeholder=ph||"";i.autocomplete="off";l.appendChild(i);l.input=i;return l;
  }

  // Grundgerüst
  var head=el("div","as-head");
  var count=el("span","as-count");count.setAttribute("aria-live","polite");
  var bar=el("div","as-bar");var fill=el("i");bar.appendChild(fill);
  head.appendChild(count);head.appendChild(bar);

  var steps=[];
  function step(q,hint){var s=el("fieldset","as-step");var lg=el("legend","as-q",q);s.appendChild(lg);if(hint)s.appendChild(el("p","as-hint",hint));steps.push(s);return s;}

  var s1=step(T.q1,T.q1h),t1=tiles(T.a1,false,true);s1.appendChild(t1);
  var s2=step(T.q2,T.q2h),t2=tiles(T.a2,true);s2.appendChild(t2);
  var s3=step(T.q3,T.q3h),t3=tiles(T.a3,false);s3.appendChild(t3);var len=field(T.len,T.lenPh);s3.appendChild(len);
  var s4=step(T.q4,T.q4h),ort=field(T.ort,T.ortPh);s4.appendChild(ort);var t4=tiles(T.a4,false);s4.appendChild(t4);
  var s5=step(T.q5,T.q5h);
  var s6=step(T.q6,T.q6h);

  // Vorhandene Felder umziehen (gleiche IDs und Namen, nur neu angeordnet)
  var fileL=lblOf(fFile),textL=lblOf(fText),typL=lblOf(fTyp);
  [fName,fMail].forEach(function(x){var l=lblOf(x);if(l&&!l.querySelector(".req-star")){var st=el("span","req-star","*");st.setAttribute("aria-hidden","true");var tn=l.firstChild;if(tn&&tn.nodeType===3)l.insertBefore(st,tn.nextSibling);else l.insertBefore(st,x);x.setAttribute("aria-required","true");}});
  if(fileL)s5.appendChild(fileL);
  if(textL){textL.firstChild&&textL.firstChild.nodeType===3&&(textL.firstChild.nodeValue=T.txt);textL.classList.add("as-field");s5.appendChild(textL);}
  fText.removeAttribute("required");
  var rows=form.querySelectorAll(".f2");Array.prototype.forEach.call(rows,function(r){s6.appendChild(r);});
  var consentL=lblOf(fConsent),hp=form.querySelector(".hp"),t0=$("f-t0"),submitWrap=fSubmit.parentNode,note=form.querySelector("p.note");
  [consentL,hp,t0,submitWrap,fMsg,note].forEach(function(x){if(x)s6.appendChild(x);});
  if(typL){typL.hidden=true;form.appendChild(typL);} // Feld "anlage" bleibt für kontakt.php, wird automatisch gesetzt

  var nav=el("div","as-nav"),back=el("button","as-back",T.back),next=el("button","btn as-next",T.next),skip=el("button","as-skip",T.skip);
  back.type=next.type=skip.type="button";
  nav.appendChild(back);nav.appendChild(skip);nav.appendChild(next);
  var err=el("p","as-err");err.setAttribute("role","alert");err.hidden=true;

  form.classList.add("as-on");
  form.insertBefore(head,form.firstChild);
  steps.forEach(function(s){form.insertBefore(s,typL||null);});
  form.insertBefore(err,typL||null);form.insertBefore(nav,typL||null);

  var cur=0,path=[0,1,2,3,4,5];
  function isJob(){return t1.picked()[0]===5;}
  function order(){return isJob()?[0,4,5]:[0,1,2,3,4,5];}
  function render(focus){
    path=order();
    var pos=path.indexOf(cur);
    steps.forEach(function(s,i){var on=i===cur;s.hidden=!on;s.classList.toggle("as-in",on);});
    count.textContent=T.step+" "+(pos+1)+" "+T.of+" "+path.length;
    fill.style.width=((pos+1)/path.length*100)+"%";
    back.hidden=pos===0;
    var last=cur===5;
    next.hidden=last||cur===0;            // Schritt 1 springt per Kachel weiter
    skip.hidden=!(cur===1||cur===4);
    err.hidden=true;
    if(focus){var q=steps[cur].querySelector(".as-q");q.setAttribute("tabindex","-1");try{q.focus({preventScroll:true});}catch(e){q.focus();}}
  }
  function valid(){
    if(cur===0&&!t1.picked().length){err.textContent=T.pick;err.hidden=false;return false;}
    return true;
  }
  function go(d){
    if(d>0&&!valid())return;
    var p=order(),pos=p.indexOf(cur),n=pos+d;
    if(n<0||n>=p.length)return;
    cur=p[n];render(true);
    var top=form.getBoundingClientRect().top;
    if(top<0)form.scrollIntoView({block:"start",behavior:"smooth"});
  }
  next.addEventListener("click",function(){go(1);});
  skip.addEventListener("click",function(){go(1);});
  back.addEventListener("click",function(){go(-1);});
  form.addEventListener("keydown",function(e){
    if(e.key==="Enter"&&e.target.tagName==="INPUT"&&e.target.type==="text"&&cur!==5){e.preventDefault();go(1);}
  });

  // Vor dem Absenden: Antworten in "nachricht" schreiben (deutsch, damit die Mail einheitlich ist)
  var userText="";
  function compose(){
    var pick=function(t,list){return t.picked().map(function(i){return list[i];}).join(", ");};
    var lines=[];
    var a=pick(t1,D.a1),b=pick(t2,D.a2),c=pick(t3,D.a3),f=pick(t4,D.a4);
    if(a)lines.push(D.sum.a+": "+a);
    if(b)lines.push(D.sum.b+": "+b);
    if(c)lines.push(D.sum.c+": "+c);
    if(len.input.value.trim())lines.push(D.sum.d+": "+len.input.value.trim());
    if(ort.input.value.trim())lines.push(D.sum.e+": "+ort.input.value.trim());
    if(f)lines.push(D.sum.f+": "+f);
    if(lang!=="de")lines.push("Sprache der Anfrage: "+lang.toUpperCase());
    if(userText)lines.push("",D.sum.g+":",userText);
    return lines.join("\n");
  }
  function fehler(feld,text){
    [fName,fMail,fConsent].forEach(function(x){if(x){x.removeAttribute("aria-invalid");}});
    if(feld){feld.setAttribute("aria-invalid","true");feld.setAttribute("aria-describedby","f-msg");}
    if(fMsg){fMsg.textContent=text;fMsg.className="msg err";fMsg.hidden=false;}
    if(feld)feld.focus();
  }
  document.addEventListener("submit",function(e){
    if(e.target!==form)return;
    var m=(fMail&&fMail.value||"").trim();
    var bad=!fName.value.trim()?[fName,E.name]:(!/^[^\s@"<>,;]+@[^\s@"<>,;]+\.[^\s@"<>,;]+$/.test(m)?[fMail,E.mail]:(fConsent&&!fConsent.checked?[fConsent,E.ok]:null));
    if(bad){e.preventDefault();e.stopImmediatePropagation();if(cur!==5){cur=5;render(false);}fehler(bad[0],bad[1]);return;}
    [fName,fMail,fConsent].forEach(function(x){if(x)x.removeAttribute("aria-invalid");});
    userText=fText.value.replace(/^[\s\S]*?\n\nHinweise:\n/,"").trim();
    fText.value=compose()||"-";
    if(fTyp){var i=t1.picked()[0];fTyp.selectedIndex=i===5?3:(i===6?4:0);}
    // Zeit auf der Seite in Sekunden statt Zeitstempel: unabhängig von einer falsch gehenden PC-Uhr
    var t0f=$("f-t0");if(t0f)t0f.value=String(Math.floor(performance.now()/1000));
    sprache.value=lang;
  },true);
  // Nach erfolgreichem Absenden setzt die vorhandene Logik form.reset(): Strecke zurück auf Anfang
  form.addEventListener("reset",function(){setTimeout(function(){[t1,t2,t3,t4].forEach(function(t){t.reset();});cur=5;render(false);},0);});
  // Fehler beim Absenden: Freitext wiederherstellen
  if(fMsg&&window.MutationObserver){new MutationObserver(function(){if(fMsg.classList.contains("err")&&userText!==null)fText.value=userText;}).observe(fMsg,{attributes:true,attributeFilter:["class"]});}

  render(false);
})();
