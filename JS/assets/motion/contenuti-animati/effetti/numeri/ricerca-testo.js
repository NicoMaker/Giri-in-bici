// ricerca-testo.js — continua conteggio.js.

window.ContenutiAnimati = window.ContenutiAnimati || {};

((CA) => {
  "use strict";

  // costruisciNumeri: passo 1 di 2
  mNumeri.costruisciNumeriParte1 = (ctx) => {
    if (ctx.elemento.dataset.costruito) return { valore: [] };
    ctx.elemento.dataset.costruito = "1";

    ctx.vuoleValore =
      ctx.elemento.classList &&
      (ctx.elemento.classList.contains("misuracolore") ||
        ctx.elemento.classList.contains("anima-numero"));

    // Raccoglie i nodi di testo in ordine e il testo unito, con gli offset.
    const walker = document.createTreeWalker(
      ctx.elemento,
      NodeFilter.SHOW_TEXT,
      null,
    );
    ctx.nodi = [];
    ctx.inizi = [];
    let unito = "";
    while (walker.nextNode()) {
      ctx.inizi.push(unito.length);
      ctx.nodi.push(walker.currentNode);
      unito += walker.currentNode.nodeValue;
    }

    ctx.numero = /(\d{1,3}(?:\.\d{3})+|\d+)(,\d+)?/g;

    // Trova a quale nodo di testo appartiene una posizione assoluta in
    // "unito" (per sapere in che elemento vive quel numero).
    const nodoDiPosizione = (posizioneAssoluta) => {
      let idx = 0;
      for (let k = 0; k < ctx.inizi.length; k++) {
        if (ctx.inizi[k] <= posizioneAssoluta) idx = k;
        else break;
      }
      return ctx.nodi[idx];
    };

    // Un numero dentro un distintivo (.badge, es. "▼ - 12,3% vs...") non e'
    // MAI il valore principale della riga: e' un dettaglio a corredo. Se lo
    // si scegliesse come ".num", il margin-left:auto che lo dovrebbe
    // spingere a destra si applicherebbe allo <span> annidato dentro il
    // badge — non alla riga — quindi non sposterebbe visivamente nulla e
    // l'intera riga resterebbe appiccicata a sinistra (proprio il difetto
    // "stessa scheda, grafica diversa" quando compare un distintivo con
    // percentuale reale invece del semplice "—").
    const dentroBadge = (posizioneAssoluta) => {
      const nodo = nodoDiPosizione(posizioneAssoluta);
      const el = nodo && nodo.parentNode;
      return !!(el && el.closest && el.closest(".badge"));
    };

    // Posizione (assoluta) del valore da mettere a destra: l'ultimo numero
    // fuori dalle parentesi e fuori da un badge; se non ce ne sono, l'ultimo
    // fuori da un badge in assoluto.
    ctx.posValore = -1;
    if (ctx.vuoleValore) {
      let mm;
      let ultimoQualsiasi = -1;
      ctx.numero.lastIndex = 0;
      while ((mm = ctx.numero.exec(unito)) !== null) {
        if (dentroBadge(mm.index)) continue;
        ultimoQualsiasi = mm.index;
        const testa = unito.slice(0, mm.index);
        const aperte = (testa.match(/\(/g) || []).length;
        const chiuse = (testa.match(/\)/g) || []).length;
        if (aperte <= chiuse) ctx.posValore = mm.index; // fuori dalle parentesi
      }
      if (ctx.posValore === -1) ctx.posValore = ultimoQualsiasi;
    }

    ctx.trovati = [];
  };
})(window.ContenutiAnimati);
