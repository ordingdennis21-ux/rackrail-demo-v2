/* Einsatzvideos laufen von selbst: stumm, in Schleife, starten sobald sie ins Bild kommen
   und pausieren außerhalb, damit die Seite flüssig bleibt. Bei "Bewegung reduzieren" bleiben
   sie stehen und bekommen die normalen Bedienelemente. (07.12.2026) */
(function () {
  var vids = [].slice.call(document.querySelectorAll("video[data-auto]"));
  if (!vids.length) return;
  var still = window.matchMedia && matchMedia("(prefers-reduced-motion: reduce)").matches;

  vids.forEach(function (v) {
    v.muted = true;
    v.defaultMuted = true;
    v.loop = true;
    v.playsInline = true;
    v.setAttribute("muted", "");
    v.setAttribute("playsinline", "");
    if (still) { v.removeAttribute("autoplay"); v.controls = true; return; }
    // Antippen hält an oder startet wieder
    v.addEventListener("click", function () { v.dataset.held = v.paused ? "" : "1"; v.paused ? play(v) : v.pause(); });
  });
  if (still) return;

  function play(v) {
    if (v.dataset.held === "1") return;
    if (v.preload !== "auto") v.preload = "auto";
    var p = v.play();
    if (p && p.catch) p.catch(function () { v.controls = true; });
  }

  if (!("IntersectionObserver" in window)) { vids.forEach(play); return; }

  // vorladen, kurz bevor das Video ins Bild kommt, damit es ohne Ruckler startet
  var pre = new IntersectionObserver(function (es) {
    es.forEach(function (e) { if (e.isIntersecting) { var t = e.target; if (t.paused && t.readyState < 2) { t.preload = "auto"; t.load(); } pre.unobserve(e.target); } });
  }, { rootMargin: "600px 0px" });

  var io = new IntersectionObserver(function (es) {
    es.forEach(function (e) { e.isIntersecting ? play(e.target) : e.target.pause(); });
  }, { threshold: 0.25 });

  vids.forEach(function (v) {
    var r = v.getBoundingClientRect();
    if (r.top < innerHeight && r.bottom > 0) play(v); else pre.observe(v);
    io.observe(v);
  });

  document.addEventListener("visibilitychange", function () {
    if (document.hidden) vids.forEach(function (v) { v.pause(); });
  });
})();
