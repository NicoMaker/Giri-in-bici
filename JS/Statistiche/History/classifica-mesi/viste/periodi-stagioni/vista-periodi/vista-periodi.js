// ============================================================
// vista-periodi.js — Scheda "Periodi"
// ============================================================
// (diviso nei file: vista-periodi.js, classifica.js, avvio.js)

// Spazio condiviso fra le parti di vista-periodi.js.
const mVistaPeriodi = {};

window.ClassificaMesi = window.ClassificaMesi || {};

((CM) => {
  "use strict";

  // Stesso principio già usato per Giri, Mesi, Record e Anni: il testo
  // sotto il titolo descrive la direzione dell'ordinamento scelto in
  // quel momento.
  mVistaPeriodi.TESTO_ORDINE_PERIODI = {
    desc: "dal più al meno pedalato",
    asc: "dal meno al più pedalato",
    alfabetico: "in ordine alfabetico (A-Z)",
    "alfabetico-desc": "in ordine alfabetico (Z-A)",
    "data-recente": "dal più recente al meno recente",
    "data-vecchio": "dal meno recente al più recente",
    "media-desc": "per media km/corsa più alta",
    "media-asc": "per media km/corsa più bassa",
    "corse-desc": "dal periodo con più corse a quello con meno",
    "corse-asc": "dal periodo con meno corse a quello con più",
  };

  // avviaVistaPeriodi: passo 1 di 2
  mVistaPeriodi.avviaVistaPeriodiParte1 = (ctx) => {
    ctx.CC = window.ClassificaControlli;

    ctx.listaPeriodiEl = document.getElementById("classifica-periodi");
    ctx.titoloPeriodiEl = document.getElementById("classifica-periodi-titolo");
    ctx.heroPeriodiEl = document.getElementById("classifica-periodi-hero-sub");
    ctx.podioPeriodiEl = document.getElementById("podio-periodi");
    ctx.contenitorePeriodiStagioneEl = document.getElementById(
      "periodi-filtro-stagione",
    );
    // Ora si possono scegliere più stagioni insieme (prima un <select>
    // con una sola scelta): vedi assets/ui/filtro-multiplo.js.
    ctx.filtroPeriodiStagione = null;

    ctx.controlliPeriodi = ctx.CC.crea(
      document.getElementById("controlli-periodi"),
      {
        onCambia: () =>
          ctx.mostraPeriodi(
            ctx.filtroPeriodiStagione
              ? ctx.filtroPeriodiStagione.selezionati()
              : [],
          ),
        // "Azzera pulsanti": le stagioni tornano tutte selezionate.
        ripristinaFiltri: () => {
          if (ctx.filtroPeriodiStagione)
            ctx.filtroPeriodiStagione.selezionaTutte();
        },
      },
    );

    ctx.mostraPeriodi = () => {};
  };
})(window.ClassificaMesi);
