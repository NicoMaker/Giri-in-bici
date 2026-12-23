// ============================================================
// link-corse.js — Dalla pagina di un anno alle sue corse
//
// In ogni pagina Statistiche/Anni/<anno>.html aggiunge, in fondo,
// il riquadro "Le corse del <anno>" con il pulsante che apre la
// Classifica (History), scheda Giri, vista "Giri per anno", gia'
// impostata su quell'anno:
//
//   Statistiche/History/ClassificaMesi.html?vista=tappe&modo=anni&anni=<anno>
//
// L'anno si ricava dal nome del file (componenti/comune/percorso-pagina.js).
//
// Dipende da: niente (usa solo il DOM). Va incluso con "defer".
// ============================================================

(() => {
  "use strict";
  const annoDellaPagina = () => window.Pagina && window.Pagina.anno;

  const crea = () => {
    const main = document.querySelector("main");
    const anno = annoDellaPagina();
    if (!main || !anno || document.getElementById("linkCorseAnno")) return;

    const sezione = document.createElement("section");
    sezione.className = "section";
    sezione.id = "linkCorseAnno";

    const eyebrow = document.createElement("p");
    eyebrow.className = "eyebrow";
    eyebrow.textContent = "Diario";

    const titolo = document.createElement("h2");
    titolo.textContent = "Le corse del " + anno;

    const testo = document.createElement("p");
    testo.className = "hero-sub";
    testo.textContent =
      "Tutte le uscite del " +
      anno +
      ", da Gennaio a Dicembre, con podio, ricerca per posto, intervalli di date e di km e colori per stagione.";

    const wrap = document.createElement("div");
    wrap.className = "cta-classifica-wrap";

    const link = document.createElement("a");
    link.className = "cta-classifica";
    link.href =
      "../History/ClassificaMesi.html?vista=tappe&modo=anni&anni=" + anno;
    link.textContent = "Vedi le corse del " + anno;
    wrap.appendChild(link);

    sezione.appendChild(eyebrow);
    sezione.appendChild(titolo);
    sezione.appendChild(testo);
    sezione.appendChild(wrap);
    main.appendChild(sezione);
  };

  if (document.readyState === "loading") {
    document.addEventListener("DOMContentLoaded", crea);
  } else {
    crea();
  }
})();
