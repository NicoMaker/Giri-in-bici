// ============================================================
// vista.js — Cosa si vede nel riquadro del catalogo
//
// Decide se mostrare la schermata di benvenuto o le bici filtrate,
// e scrive il risultato dentro Bici.contenitore.
// Dipende da: Bici/js/schede.js, Bici/js/filtri.js
// ============================================================

window.Bici = window.Bici || {};

((B) => {
  "use strict";

  // Mostra solo l'intestazione Home (schermata di benvenuto)
  // Se l'immagine della Madonnina è stata eliminata dal gestionale resta solo la frase.
  B.mostraHome = () => {
    const immagine = B.dati.intestazioni.home;
    B.contenitore.innerHTML = `
          ${immagine ? `<img class="immagini_stagione" src="${B.esc(immagine)}" alt="" />` : ""}
          <p class="bici-home-frase">${B.esc(B.dati.intro)}</p>`;
    B.impostaFiltroAttivo("home");
  };

  // Mostra le bici filtrate per tipo ("mtb", "corsa" o "tutte")
  B.mostraBiciFiltrate = (tipo) => {
    const biciFiltrate =
      tipo === "tutte"
        ? B.dati.bici
        : B.dati.bici.filter((b) => b.tipo === tipo);

    const intestazioni = B.renderIntestazioni(tipo);

    B.contenitore.innerHTML = `
          ${intestazioni}
          <div class="bici-grid">
            ${biciFiltrate.map(B.renderCard).join("")}
          </div>`;

    B.impostaFiltroAttivo(tipo);
  };
})(window.Bici);
