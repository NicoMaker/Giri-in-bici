// ============================================================
// classifica-controlli.js — Controlli condivisi delle schede della
// pagina Classifica: "Ordine" (dal più al meno pedalato o inverso,
// alfabetico A-Z/Z-A, oppure dal più recente al meno recente o
// inverso), "Filtro per km" (da...a, con scorciatoie Min/Max) e
// "Cerca" (un campo di testo libero, per nome del mese, dell'anno,
// della stagione, del periodo o del giro/posto a seconda della
// scheda).
//
// Un solo pezzo di logica, riusato una volta per scheda (Mesi
// migliori, Km mensili, Anni, Stagioni, Periodi, Giri: tutte e sei
// con gli stessi tre controlli). Chi chiama non deve sapere nulla di
// HTML: passa il contenitore già presente in pagina
// (".classifica-controlli") e riceve indietro solo lo stato e un
// modo per aggiornare i suggerimenti di Min/Max.
//
// RESET a tre vie (ogni scheda ha tre pulsanti, sempre gli stessi):
//   [data-azione="reset-filtri"]   azzera SOLO i filtri dei pulsanti:
//                                  ordine (torna al primo), "Da"/"A"
//                                  in km e le tendine a scelta multipla
//                                  della scheda (via opzioni.ripristinaFiltri);
//                                  il testo di "Cerca" resta com'e'.
//   [data-azione="reset-ricerca"]  azzera SOLO il campo "Cerca";
//                                  pulsanti e km restano com'erano.
//   [data-azione="reset-tutto"]    azzera entrambi insieme.
// (il vecchio [data-azione="reset"] vale come "reset-tutto").
// "opzioni.ripristinaFiltri" e' una funzione facoltativa che rimette i
// filtri a scelta multipla della scheda (Anno, Stagione...) al loro
// stato iniziale, senza ridisegnare: ridisegna poi C.crea, una volta sola.
// Analoga "opzioni.ripristinaRicerca": svuota i campi di ricerca extra
// della scheda (per i Giri: i posti della ricerca avanzata).
//
// I campi "Da"/"A" si scrivono liberi: qualsiasi numero, anche fuori
// dai km davvero presenti nei dati. Non c'è nessuna correzione
// automatica di quello che si scrive — solo i due pulsanti "Min"/
// "Max" per chi non conosce il valore vero e vuole partire da lì.
//
// Il campo "Cerca" è altrettanto libero: confronta il testo scritto
// (senza distinguere maiuscole/minuscole né accenti, così "citta" e
// "città" trovano lo stesso risultato) contro il testo che CHI CHIAMA
// decide riga per riga con ClassificaControlli.estraiTesto — ogni
// scheda passa i propri campi (mese, anno, stagione, periodo, nome
// del giro...), il controllo stesso non sa cosa sta cercando dentro.
//
// Uso tipico (dentro Statistiche/History/classifica-mesi.js):
//
//   const controlli = ClassificaControlli.crea(
//     document.getElementById("controlli-mesi"),
//     { onCambia: ridisegna },
//   );
//   controlli.aggiornaLimiti(righe.map((r) => r.km));
//   function ridisegna() {
//     const stato = controlli.stato();
//     const cercate = ClassificaControlli.cerca(righe, stato.testo, (r) => r.mese);
//     const filtrate = ClassificaControlli.filtra(cercate, stato, (r) => r.km);
//     // "Ordine" inverte tutto insieme, podio compreso: non solo la
//     // lista completa sotto, altrimenti un "oro" fisso al valore più
//     // alto contraddirebbe la scelta "dal meno al più" appena fatta.
//     const ordinate = ClassificaControlli.ordina(filtrate, stato.ordine, (r) => r.km);
//     const perPodio = ordinate.slice(0, 3);
//     ...
//   }
//   ridisegna();
//
// "stato" è sempre { ordine: "desc"|"asc", min: number|null, max: number|null, testo: string }.
// ============================================================
// (diviso nei file: classifica-controlli.js, stato.js, reset.js, api.js, ordinamento.js)

// Spazio condiviso fra le parti di classifica-controlli.js.
const mClassificaControlli = {};

window.ClassificaControlli = window.ClassificaControlli || {};

((C) => {
  "use strict";

  // Toglie accenti e maiuscole prima di confrontare: chi scrive
  // "citta" deve trovare anche "città", "PRIMAVERA" deve trovare
  // "Primavera". Usata sia per leggere il campo "Cerca" sia per
  // preparare il testo di ogni riga (vedi C.cerca più sotto).
  mClassificaControlli.normalizzaTesto = (testo) =>
    String(testo == null ? "" : testo)
      .normalize("NFD")
      .replace(/[\u0300-\u036f]/g, "")
      .toLowerCase()
      .trim();
})(window.ClassificaControlli);
