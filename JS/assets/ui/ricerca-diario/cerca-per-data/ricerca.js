// ricerca.js — continua cerca-per-data.js.

(() => {
  "use strict";

  // cercaGiri: passo 1 di 2
  mCercaPerData.cercaGiriParte1 = async (ctx) => {
    const contenitore = document.getElementById("risultatiCercaData");
    ctx.messaggio = document.getElementById("messaggioCercaData");
    if (!contenitore || !ctx.messaggio) return { valore: undefined };

    contenitore.innerHTML = "";
    mCercaPerData.ultimiRisultati = null;
    mCercaPerData.postiRicerca = ctx.valoriPosti.slice();

    if (!ctx.valoriDate.length) {
      ctx.messaggio.textContent = "Scegli almeno una data.";
      ctx.messaggio.hidden = false;
      return { valore: undefined };
    }

    // Spareggia i doppioni (la stessa data inserita due volte) e
    // mette da parte le date scritte in modo non valido.
    ctx.bersagli = [];
    const etichetteViste = {};
    let nonValide = 0;

    ctx.valoriDate.forEach((v) => {
      const b = mCercaPerData.analizzaData(v);
      if (!b) {
        nonValide += 1;
        return;
      }
      if (etichetteViste[b.etichettaCompleta]) return;
      etichetteViste[b.etichettaCompleta] = true;
      ctx.bersagli.push(b);
    });

    if (!ctx.bersagli.length) {
      ctx.messaggio.textContent = "Data non valida.";
      ctx.messaggio.hidden = false;
      return { valore: undefined };
    }

    ctx.messaggio.textContent = "Ricerca in corso...";
    ctx.messaggio.hidden = false;

    // Un solo elenco di file da leggere, senza doppioni, anche se
    // piu' date ricadono nello stesso file (es. due date della
    // stessa Estate).
    const candidatiPerUrl = {};
    ctx.bersagli.forEach((b) => {
      window.DatiGiri.candidatiPerData(b.meseIndice, b.anno).forEach((c) => {
        candidatiPerUrl[c.url] = c;
      });
    });
    const candidati = Object.keys(candidatiPerUrl).map(
      (url) => candidatiPerUrl[url],
    );

    const tutteLeUscite = await window.DatiGiri.leggiUscite(candidati);

    ctx.risultati = [];
    ctx.bersagliSenzaGiri = [];
    ctx.bersagli.forEach((b) => {
      const trovati = tutteLeUscite.filter(
        (u) => u.data === b.etichettaGiorno && u.anno === b.anno,
      );
      if (trovati.length) {
        ctx.risultati = ctx.risultati.concat(trovati);
      } else {
        ctx.bersagliSenzaGiri.push(b.etichettaCompleta);
      }
    });

    ctx.risultati.sort((a, b) => a.chiaveData - b.chiaveData);

    if (mCercaPerData.postiRicerca.length) {
      ctx.risultati = mCercaPerData.filtraPerPosti(
        ctx.risultati,
        mCercaPerData.postiRicerca,
      );
    }
  };
})();
