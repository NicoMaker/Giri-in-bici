// ============================================================
// filtro-multiplo.js — Filtro a scelta multipla (pulsante + pannello
// a checkbox) con RICERCA integrata, al posto di un <select> che
// permette una scelta sola.
//
// Usato nella pagina Classifica (Statistiche/History/ClassificaMesi.html)
// per tutti i filtri a tendina:
//   - "Km mensili": Anno e Mese
//   - "Periodi": Stagione
//   - "Giri": Stagione e Anno
//
// Chi chiama non deve sapere nulla dell'HTML del pannello: passa un
// contenitore vuoto già presente in pagina (un <div> con un id, non
// serve altro dentro) e riceve indietro poche funzioni:
//
//   const filtro = FiltroMultiplo.crea(document.getElementById("..."), {
//     etichetta: "Stagione",       // testo del pulsante
//     tutte: "Tutte",              // testo quando nulla è selezionato
//     onCambia: (valori) => { ... },  // richiamata a ogni cambio
//   });
//   filtro.imposta(
//     [{ value: "Estate", label: "Estate" }, ...],
//     { preselezionati: ["Estate"] },  // opzionale
//   );
//   filtro.selezionati();  // -> ["Estate", ...]
//
// "imposta" si può richiamare più volte (es. l'elenco degli anni che
// cambia quando cambia la stagione scelta): con { mantieni: true }
// prova a tenere selezionati i valori di prima che esistono ancora
// nella nuova lista, così una scelta già fatta non si perde per
// niente se resta valida.
//
// Nessuna scelta selezionata equivale a "tutte / nessun filtro" —
// stesso comportamento del vecchio <select> con l'opzione vuota,
// così le pagine che leggono l'array restituito non devono cambiare
// logica quando l'utente non ha ancora scelto nulla.
//
// ------------------------------------------------------------
// RICERCA DENTRO LA TENDINA (regola: "quello che vedi è quello che
// è selezionato")
//
// In cima al pannello c'è un campo di ricerca. Si scrive e la lista
// si restringe (senza distinguere maiuscole/minuscole né accenti, e
// ignorando la punteggiatura: "autunno inverno" trova "Autunno·Inverno").
// Mentre si scrive la selezione si adegua DA SOLA ai risultati:
//
//   - 1 solo risultato     -> resta selezionato SOLO quello;
//   - più risultati        -> si selezionano tutti e soli i risultati
//                             visibili (il resto si deseleziona);
//   - nessun risultato     -> la selezione non cambia (e la lista
//                             dice "Nessun risultato");
//   - campo svuotato       -> la selezione resta com'è: la ricerca è
//                             solo un modo veloce di sceglierla.
//
// Con la ricerca attiva, cliccare un risultato seleziona SOLO quello
// (cliccandolo di nuovo, se è l'unico selezionato, si torna a
// "nessun filtro"); con Ctrl/Cmd/Maiusc + clic invece si aggiunge o
// si toglie senza toccare gli altri.
//
// "Seleziona tutte" e "Deseleziona tutto" agiscono sempre su ciò che
// si vede (sui risultati se c'è una ricerca, su tutta la lista
// altrimenti) e si attivano/disattivano da soli: "Seleziona tutte"
// è spento quando tutto il visibile è già selezionato, "Deseleziona
// tutto" è spento quando nel visibile non c'è nulla di selezionato.
//
// Invio chiude la tendina; Esc svuota prima la ricerca e, se è già
// vuota, chiude. Chiudendo la tendina la ricerca si svuota, così la
// volta dopo si riapre la lista completa con le scelte fatte.
// ============================================================
// (diviso nei file: filtro-multiplo.js, struttura.js, selezione.js, elenco.js, eventi.js, api.js)

// Spazio condiviso fra le parti di filtro-multiplo.js.
const mFiltroMultiplo = {};

window.FiltroMultiplo = window.FiltroMultiplo || {};

((FM) => {
  "use strict";

  mFiltroMultiplo.contatoreId = 0;

  // Registro dei filtri creati, per contenitore: serve a chi deve solo
  // LEGGERE cosa è scelto senza averne creato il filtro (es. la pagina
  // Classifica, che scrive le scelte nell'indirizzo: stato-url.js).
  //   FiltroMultiplo.istanza(document.getElementById("..."))
  //     -> lo stesso oggetto restituito da crea(), oppure null.
  mFiltroMultiplo.istanze =
    typeof WeakMap === "function" ? new WeakMap() : null;
  FM.istanza = (contenitore) =>
    (mFiltroMultiplo.istanze &&
      contenitore &&
      mFiltroMultiplo.istanze.get(contenitore)) ||
    null;

  // Toglie accenti e maiuscole e trasforma ogni sequenza di caratteri
  // che non sono lettere/numeri in uno spazio: "Autunno·Inverno",
  // "autunno inverno" e "AUTUNNO-INVERNO" diventano tutti uguali.
  mFiltroMultiplo.normalizza = (testo) =>
    String(testo == null ? "" : testo)
      .normalize("NFD")
      .replace(/[̀-ͯ]/g, "")
      .toLowerCase()
      .replace(/[^\p{L}\p{N}]+/gu, " ")
      .trim();

  mFiltroMultiplo.escapeHtml = (testo) =>
    String(testo)
      .replace(/&/g, "&amp;")
      .replace(/</g, "&lt;")
      .replace(/>/g, "&gt;")
      .replace(/"/g, "&quot;");

  // Su telefono/tablet NON si porta subito il cursore nel campo di
  // ricerca all'apertura: farebbe saltare fuori la tastiera e
  // coprirebbe la lista. Su computer sì, si scrive subito.
  mFiltroMultiplo.puntatorePreciso = () =>
    !!(
      window.matchMedia &&
      window.matchMedia("(hover: hover) and (pointer: fine)").matches
    );
})(window.FiltroMultiplo);
