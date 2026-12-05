// api.js — continua filtro-multiplo.js.

window.FiltroMultiplo = window.FiltroMultiplo || {};

((FM) => {
  "use strict";

  // crea: passo 5 di 5
  mFiltroMultiplo.creaParte5 = (ctx) => {
    // Chiude cliccando fuori o premendo Esc, stesso comportamento
    // atteso di qualunque tendina — un solo listener condiviso su
    // "document" per istanza, coerente con come il resto del sito
    // gestisce menu/tendine (vedi assets/ui/navigazione-barra).
    document.addEventListener("click", (evento) => {
      if (ctx.aperto && !ctx.contenitore.contains(evento.target)) ctx.chiudi();
    });
    document.addEventListener("keydown", (evento) => {
      if (ctx.aperto && evento.key === "Escape") {
        ctx.chiudi();
        ctx.bottone.focus();
      }
    });

    ctx.aggiornaTesto();
    ctx.disegnaLista();

    const api = {
      // Sostituisce l'elenco di opzioni disponibili. "opzioni.mantieni"
      // (bool) tiene selezionati i valori di prima che esistono ancora
      // nella nuova lista; "opzioni.preselezionati" (array di value)
      // sceglie da capo cosa segnare — usato per la prima selezione
      // letta dall'URL. Se non si passa nessuno dei due, la nuova
      // lista parte senza nulla selezionato (equivale a "tutte").
      // La ricerca si svuota: l'elenco è cambiato, un testo scritto
      // sulla lista precedente non avrebbe più senso.
      imposta: (nuoveVoci, opzioniImposta) => {
        opzioniImposta = opzioniImposta || {};
        const daTenere = opzioniImposta.mantieni
          ? ctx.selezionati()
          : opzioniImposta.preselezionati || [];
        ctx.voci = (nuoveVoci || []).map((v) => ({
          value: v.value,
          label: v.label,
          checked: daTenere.indexOf(v.value) !== -1,
        }));
        ctx.svuotaRicerca();
        ctx.aggiornaTesto();
        ctx.disegnaLista();
      },
      selezionati: ctx.selezionati,
      // Quante opzioni ci sono in tutto (selezionate o no): serve a
      // capire se "tutte selezionate" equivale a nessun filtro.
      totale: () => ctx.voci.length,
      // Seleziona tutte le voci, una per una (lo stato iniziale delle
      // schede Km mensili, Periodi e Giri). Non richiama onCambia.
      selezionaTutte: () => {
        ctx.voci.forEach((v) => {
          v.checked = true;
        });
        ctx.svuotaRicerca();
        ctx.aggiornaTesto();
        ctx.disegnaLista();
      },
      // Svuota la selezione (equivale a "tutte / nessun filtro").
      azzera: () => {
        ctx.voci.forEach((v) => {
          v.checked = false;
        });
        ctx.svuotaRicerca();
        ctx.aggiornaTesto();
        ctx.disegnaLista();
      },
    };
    if (mFiltroMultiplo.istanze)
      mFiltroMultiplo.istanze.set(ctx.contenitore, api);
    return { valore: api };
  };

  FM.crea = (contenitore, opzioni) => {
    const ctx = {};
    ctx.contenitore = contenitore;
    ctx.opzioni = opzioni;
    const esito1 = mFiltroMultiplo.creaParte1(ctx);
    if (esito1) return esito1.valore;
    mFiltroMultiplo.creaParte2(ctx);
    mFiltroMultiplo.creaParte3(ctx);
    mFiltroMultiplo.creaParte4(ctx);
    const esito5 = mFiltroMultiplo.creaParte5(ctx);
    if (esito5) return esito5.valore;
  };
})(window.FiltroMultiplo);
