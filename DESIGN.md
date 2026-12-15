# DESIGN.md: RackRail Solutions, Variante 2 "Cinematic Nacht"

Verbindliche Gestaltungsregeln für diese Website. Bei jeder Änderung einhalten, damit die Seite einheitlich bleibt und nicht nach Vorlage oder KI aussieht.

## Grundhaltung
- Vorbild ist Apple: ruhig, viel Raum, klare Hierarchie, echte Fotos und Filme aus den Einsätzen.
- Startet dunkel, mit Umschalter auf hell. Der Dunkelmodus ist eine bewusste Entscheidung der Firma.
- Keine Stockbilder, keine erfundenen Kundenlogos, keine Logo-Leisten.

## Schrift
- Systemschrift statt Webfonts: San Francisco auf Apple-Geräten, Segoe UI auf Windows, Roboto auf Android.
  - Fließtext: `-apple-system, BlinkMacSystemFont, "SF Pro Text", "Segoe UI", Roboto, "Helvetica Neue", Arial, sans-serif`
  - Überschriften: dieselbe Familie mit "SF Pro Display", Gewicht 600 bis 700, enge Laufweite (-0,035em).
- Gründe: wirkt wie ein Apple-Auftritt, deckt Kyrillisch und Arabisch ohne Zusatzdateien ab, lädt ohne Verzögerung.
- Nicht verwenden: Inter, Space Grotesk, Geist, Instrument Serif (typische Vorlagen-Schriften).
- Ausnahme: die Vorschau `?look=neu` nutzt Barlow Condensed für den Industrie-Look.

## Farbe
- Dunkel: Grund `#06080c`, Fläche `#0c1017`, Linie `#1a2029`, Text `#f2f4f7`, Fließtext `#bec4cd`.
- Hell: Grund `#ffffff`, Fläche `#f6f5f2`, Linie `#e7e4dd`, Text `#121417`, Fließtext `#5a5f68`.
- Akzent Bernstein `#ffb23f` (dunkel) bzw. `#9a5b00` (hell), nur für Handlungsaufforderungen, aktive Zustände und eine Hervorhebung pro Abschnitt.
- Fließtext erreicht in beiden Modi mindestens 4,5:1 Kontrast (WCAG AA), im Dunkelmodus rund 11:1, im Hellmodus rund 6,5:1.

## Flächen und Effekte
- Deckende Flächen mit klarer Kontur. Kein Glas-Effekt (`backdrop-filter: blur`) auf Karten, Panels oder der Kopfzeile.
- Bewegung nur mit Anlass: Kamerafahrt, Vorhang, Schleifspur, wechselnde Überschriften, Lesetempo bei Leistungen und Ablauf. Bei `prefers-reduced-motion` alles ruhig.
- Kein Glow, keine Partikel ohne Bezug zum Schleifen (Funkenflug im Hero ist echt motiviert), keine schwebenden Dauer-Animationen.

## Inhalte
- FAQ bleibt: es sind echte Kundenfragen, "Schweißen Sie auch?" ist ausdrücklich gewünscht.
- Kontakt über die Anfrage-Strecke (eine Frage pro Schritt), keine Telefonnummer der Firma.
- Sieben Sprachen: DE, EN, RU, AR (rechts nach links), IT, ES, FR. Jede Änderung in allen Sprachen.

## Dateien
- `css/feinschliff.css` wird als letztes Stylesheet geladen und enthält die Regeln aus dem Slop-Check vom 03.12.2026.
- `css/lesetempo.css`, `js/lesetempo.js`: Lesetempo-Effekt.
- `css/anfrage-strecke.css`, `js/anfrage-strecke.js`: Anfrage-Strecke.

## Änderungen 14.12.2026
- Nur noch ein Akzent: der frühere zweite Orangeton (`--warm`, rotorange) ist jetzt gleich dem Bernstein-Akzent (`css/feinschliff.css`).
- Hellmodus: Schaltflächen bleiben Bernstein `#ffb23f` mit dunkler Schrift `#1a1100`; Links und Text bleiben `#9a5b00`.
- Schienenmeter: senkrechte Schiene mit Schwellen am linken Rand (rechts bei Arabisch), zeigt den Lesefortschritt von 0 bis 120 m. Nur ab 1440 px Breite, ersetzt dort die Linie unter der Kopfzeile (`css/schienenmeter.css`, `js/schienenmeter.js`).
- Hubschienen-Film: Bildausschnitt nach rechts auf Schiene und Regal gelegt, neues Startbild (Original-Seitenverhältnis 408 x 720 bleibt).
- Befundung: ehrlicher Satz ergänzt, dass ein günstigerer Schienentausch ins Angebot geschrieben wird (alle 7 Sprachen).
- Menü: "Leistungen" und "Leistungen im Detail" zu einem Aufklappmenü "Leistungen" zusammengefasst (Übersicht, Einzelleistungen, Ratgeber), steht an erster Stelle; `js/nav-dd.js` schließt es nach einem Sprung auf der Seite.
- Ratgeber "Fahrschiene am Regalbediengerät verschlissen? Woran Sie es erkennen" in allen 7 Sprachen (de: fahrschiene-verschleiss-erkennen.html), verlinkt im Menü, im Seitenmenü der Unterseiten und im Fuß, eingetragen in sitemap.xml und llms.txt.
- Ladezeit: Einsatzfilme laden erst kurz bevor sie ins Bild kommen (preload none, kein autoplay-Attribut, Start über js/videos-auto.js). Erstladung auf dem Handy von rund 5,8 MB auf rund 1 MB. Hubschienen-Film neu kodiert (crf 27).
- Kontrast Hellmodus Unterseiten: --before #a35000 (5,2:1), Quellenangabe ohne Transparenz.
- Film einsatz-obere-schiene: Beschriftung neutral ("Frisch geschliffene Schienenfläche"), weil aus dem Bild nicht sicher hervorgeht, ob Hubschiene oder obere Führungsschiene gezeigt wird.
