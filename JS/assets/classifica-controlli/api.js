// api.js — continua classifica-controlli.js.

window.ClassificaControlli = window.ClassificaControlli || {};

((C) => {
  "use strict";

  // crea: passo 3 di 3
  mClassificaControlli.creaParte3 = (ctx) => {
    return {
      valore: {
        // Richiamata ogni volta che cambia l'insieme di dati
        // disponibile per questa scheda (es. selezionando un anno nel
        // filtro già esistente di "Km mensili"): aggiorna solo cosa i
        // pulsanti "Min"/"Max" scriveranno al prossimo click e il
        // segnaposto dei campi vuoti, non ridisegna nulla da sola.
        aggiornaLimiti: (valori) => {
          if (!valori || !valori.length) {
            ctx.limiti = { min: 0, max: 0 };
          } else {
            ctx.limiti = {
              min: Math.min.apply(null, valori),
              max: Math.max.apply(null, valori),
            };
          }
          // Solo un suggerimento (il segnaposto grigio, non un valore
          // vero): dice cos'è il minimo/massimo reale senza impedire di
          // scriverci sopra un numero diverso.
          if (ctx.inputMin)
            ctx.inputMin.placeholder = String(Math.floor(ctx.limiti.min));
          if (ctx.inputMax)
            ctx.inputMax.placeholder = String(Math.ceil(ctx.limiti.max));
        },
        stato: ctx.leggiStato,
        // Gli stessi tre reset dei pulsanti, richiamabili da codice
        // (ridisegnano da soli, come un click sul pulsante).
        azzeraPulsanti: () => {
          ctx.azzeraPulsanti();
          ctx.notifica();
        },
        azzeraRicerca: () => {
          ctx.azzeraRicerca();
          ctx.notifica();
        },
        azzeraTutto: () => {
          ctx.azzeraPulsanti();
          ctx.azzeraRicerca();
          ctx.notifica();
        },
      },
    };
  };

  // Collega i pulsanti/campi già presenti dentro "contenitore" (il
  // markup vive in Statistiche/History/ClassificaMesi.html, sempre
  // con le stesse classi/attributi: ".classifica-ordine__pulsante
  // [data-ordine]", "input[data-range=min|max]",
  // "[data-azione=min|max|reset]"). Se il contenitore non esiste
  // (scheda senza questi controlli) restituisce uno stato neutro di
  // default, così chi chiama non deve controllare ogni volta se i
  // controlli ci sono davvero.
  C.crea = (contenitore, opzioni) => {
    const ctx = {};
    ctx.contenitore = contenitore;
    ctx.opzioni = opzioni;
    const esito1 = mClassificaControlli.creaParte1(ctx);
    if (esito1) return esito1.valore;
    mClassificaControlli.creaParte2(ctx);
    const esito3 = mClassificaControlli.creaParte3(ctx);
    if (esito3) return esito3.valore;
  };

  // Solo la ricerca per testo: tiene solo le righe il cui testo
  // (deciso da "testoDi", riga per riga) contiene quanto scritto nel
  // campo "Cerca". "testo" vuoto (campo vuoto) tiene tutte le righe.
  // Confronto senza maiuscole/minuscole né accenti (vedi
  // normalizzaTesto): "primavera" trova "Primavera", "citta" trova
  // "Città". Come C.filtra, non cambia l'ordine delle righe.
  C.cerca = (righe, testo, testoDi) => {
    const cercato = mClassificaControlli.normalizzaTesto(testo);
    if (!cercato) return righe;
    return righe.filter(
      (r) =>
        mClassificaControlli.normalizzaTesto(testoDi(r)).indexOf(cercato) !==
        -1,
    );
  };

  // Solo il filtro per km (min/max): non cambia l'ordine delle righe.
  C.filtra = (righe, stato, valoreDi) =>
    righe.filter((r) => {
      const v = valoreDi(r);
      if (stato.min != null && v < stato.min) return false;
      if (stato.max != null && v > stato.max) return false;
      return true;
    });
})(window.ClassificaControlli);
