/* Generieke stijllaag: menuhoogte en de uitkomstbalk op de telefoon. Rekent niets; spiegelt wat de tool al toont. */
(function () {
  "use strict";
  var nav = document.querySelector("nav.snav");
  function navHoogte() {
    var h = nav && /sticky|fixed/.test(getComputedStyle(nav).position) ? nav.querySelector(".snav-in") : null;
    // de balk zelf, niet het uitgeklapte menu
    document.documentElement.style.setProperty("--nav-h", (h ? Math.ceil(h.getBoundingClientRect().height) + 1 : 0) + "px");
  }
  navHoogte();
  window.addEventListener("resize", navHoogte);

  var ws = document.querySelector('.ws[data-type="calc"]');
  var res = ws && ws.querySelector(".ws-res"), grid = ws && ws.querySelector(".ws-grid");
  if (!res || !grid) return;
  var balk = document.createElement("div");
  balk.className = "readout tg-readout";
  balk.setAttribute("aria-hidden", "true");
  balk.hidden = true;
  balk.innerHTML = '<div><p class="label"></p><p class="reading"></p></div><div class="readout-side"><span></span><strong></strong></div>';
  // Rekenvlak en het blok erna delen een vak, zodat de balk ook bij korte rekentools onder het menu blijft.
  var vak = document.createElement("div"), na = ws.nextElementSibling;
  vak.className = "tg-vlak";
  ws.parentNode.insertBefore(vak, ws);
  vak.appendChild(balk);
  vak.appendChild(ws);
  // alles tot de eerste artikelkop gaat mee
  while (na && (na.tagName !== "H2" || vak.getBoundingClientRect().bottom + window.scrollY < 1200)) { var volgende = na.nextElementSibling; if (na.tagName !== "SCRIPT") vak.appendChild(na); na = volgende; }

  function tekst(e) { return e ? e.textContent.replace(/\s+/g, " ").trim() : ""; }
  function paren() {
    var uit = [];
    res.querySelectorAll("[data-k]").forEach(function (e) { uit.push([e.getAttribute("data-k"), (e.getAttribute("data-v") || tekst(e)).trim()]); });
    if (uit.length) return uit;
    res.querySelectorAll(".scv").forEach(function (k) {
      var n = k.querySelector(".scv-n"), v = k.querySelector(".scv-v");
      if (n && v) uit.push([tekst(n), tekst(v)]);
    });
    if (uit.length) return uit;
    res.querySelectorAll(".big").forEach(function (b) {
      var l = b.parentElement !== res && b.parentElement.querySelector(".muted");
      uit.push([l ? tekst(l) : "Result", tekst(b)]);
    });
    return uit;
  }
  function zet() {
    var p = paren().filter(function (x) { return x[1]; });
    balk.hidden = !p.length;
    if (!p.length) return;
    var groot = balk.querySelector(".reading");
    balk.querySelector(".label").textContent = p[0][0].length > 30 ? "Result" : p[0][0];
    groot.textContent = p[0][1];
    groot.classList.toggle("is-long", p[0][1].length > 10);
    var zij = balk.querySelector(".readout-side");
    zij.hidden = !(p[1] && p[0][1].length <= 14 && p[1][1].length <= 18);
    if (!zij.hidden) {
      zij.querySelector("span").textContent = p[1][0];
      zij.querySelector("strong").textContent = p[1][1];
    }
  }
  zet();
  if (window.MutationObserver) new MutationObserver(zet).observe(res, { childList: true, subtree: true, characterData: true, attributes: true, attributeFilter: ["data-v"] });
  ws.addEventListener("input", function () { setTimeout(zet, 0); });
})();
