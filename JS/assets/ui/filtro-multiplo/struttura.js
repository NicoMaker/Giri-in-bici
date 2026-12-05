// struttura.js — continua filtro-multiplo.js.

window.FiltroMultiplo = window.FiltroMultiplo || {};

((FM) => {
  "use strict";

  // crea: passo 1 di 5
  mFiltroMultiplo.creaParte1 = (ctx) => {
    ctx.selezionati = function selezionati() {
      return ctx.voci.filter((v) => v.checked).map((v) => v.value);
    };
    ctx.opzioni = ctx.opzioni || {};

    if (!ctx.contenitore) {
      // Stesso comportamento "neutro" degli altri controlli condivisi
      // del sito (vedi ClassificaControlli.crea): chi chiama non deve
      // controllare ogni volta se il contenitore esiste davvero.
      return {
        valore: {
          imposta: () => {},
          selezionati: () => [],
          totale: () => 0,
          azzera: () => {},
          selezionaTutte: () => {},
        },
      };
    }

    const etichetta = ctx.opzioni.etichetta || "";
    ctx.testoVuoto = ctx.opzioni.tutte || "Tutte";
    const onCambia =
      typeof ctx.opzioni.onCambia === "function"
        ? ctx.opzioni.onCambia
        : () => {};

    const idPannello =
      "filtro-multiplo-pannello-" + ++mFiltroMultiplo.contatoreId;
    ctx.voci = []; // [{ value, label, checked }]
    ctx.testoRicerca = "";
    ctx.aperto = false;

    ctx.contenitore.classList.add("filtro-multiplo");
    ctx.contenitore.innerHTML =
      '<button type="button" class="filtro-multiplo__pulsante" aria-haspopup="true" aria-expanded="false" aria-controls="' +
      idPannello +
      '">' +
      (etichetta
        ? '<span class="filtro-multiplo__etichetta">' +
          mFiltroMultiplo.escapeHtml(etichetta) +
          "</span>"
        : "") +
      '<span class="filtro-multiplo__valore"></span>' +
      '<span class="filtro-multiplo__freccia" aria-hidden="true">▾</span>' +
      "</button>" +
      '<div class="filtro-multiplo__pannello" id="' +
      idPannello +
      '" role="group" hidden>' +
      '<div class="filtro-multiplo__ricerca">' +
      '<input type="search" class="filtro-multiplo__cerca" autocomplete="off" spellcheck="false" placeholder="Cerca' +
      (etichetta
        ? " " + mFiltroMultiplo.escapeHtml(etichetta.toLowerCase())
        : "") +
      '…" aria-label="Cerca' +
      (etichetta
        ? " " + mFiltroMultiplo.escapeHtml(etichetta.toLowerCase())
        : " nell\'elenco") +
      '" />' +
      "</div>" +
      '<div class="filtro-multiplo__azioni">' +
      '<button type="button" class="filtro-multiplo__azione" data-azione="tutte">Seleziona tutte</button>' +
      '<button type="button" class="filtro-multiplo__azione" data-azione="nessuna">Deseleziona tutto</button>' +
      "</div>" +
      '<p class="filtro-multiplo__suggerimento" hidden></p>' +
      '<ul class="filtro-multiplo__lista"></ul>' +
      "</div>";

    ctx.bottone = ctx.contenitore.querySelector(".filtro-multiplo__pulsante");
    ctx.valoreEl = ctx.contenitore.querySelector(".filtro-multiplo__valore");
    ctx.pannello = ctx.contenitore.querySelector(".filtro-multiplo__pannello");
    ctx.campoCerca = ctx.contenitore.querySelector(".filtro-multiplo__cerca");
    ctx.bottoneTutte = ctx.contenitore.querySelector('[data-azione="tutte"]');
    ctx.bottoneNessuna = ctx.contenitore.querySelector(
      '[data-azione="nessuna"]',
    );
    ctx.suggerimentoEl = ctx.contenitore.querySelector(
      ".filtro-multiplo__suggerimento",
    );
    ctx.listaEl = ctx.contenitore.querySelector(".filtro-multiplo__lista");

    // Chiama onCambia tenendo ferma la pagina: se podio/classifica
    // cambiano altezza, il filtro resta nello stesso punto dello
    // schermo (nessun salto). Vale per OGNI menu a tendina del sito.
    ctx.notificaCambio = () => {
      const prima = ctx.contenitore.getBoundingClientRect().top;
      onCambia(ctx.selezionati());
      const differenza = ctx.contenitore.getBoundingClientRect().top - prima;
      if (differenza) window.scrollBy(0, differenza);
    };
  };
})(window.FiltroMultiplo);
