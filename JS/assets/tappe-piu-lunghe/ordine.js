// ordine.js — continua tappe-piu-lunghe.js.

window.TappePiuLunghe = window.TappePiuLunghe || {};

((T) => {
  "use strict";

  // Ordina le righe come la classifica dei giri ("desc"/"asc" per km,
  // "alfabetico"/"alfabetico-desc" per posto, "data-recente"/
  // "data-vecchio" per data). Restituisce sempre una copia nuova.
  // Estratta da "mostra" per poterla riusare anche dalla vista "Giri
  // per anno" della pagina Classifica, che ordina ogni anno a parte.
  T.ordina = (righe, ordine) => {
    let righeOrdinate;

    if (ordine === "alfabetico" || ordine === "alfabetico-desc") {
      // Alfabetico per nome del posto (testo semplice, senza gli
      // eventuali link/bandierine di "nome"): stesso confronto
      // "italiano" usato da ClassificaControlli.ordina.
      righeOrdinate = righe.slice().sort((a, b) => {
        const risultato = String(a.nomeTesto || a.nome || "").localeCompare(
          String(b.nomeTesto || b.nome || ""),
          "it",
          { sensitivity: "base", numeric: true },
        );
        return ordine === "alfabetico-desc" ? -risultato : risultato;
      });
    } else if (ordine === "data-recente" || ordine === "data-vecchio") {
      // Per data della tappa (dataOrdine, tipo aaaammgg): dal piu'
      // recente al meno recente o viceversa.
      righeOrdinate = righe
        .slice()
        .sort((a, b) =>
          ordine === "data-recente"
            ? (b.dataOrdine || 0) - (a.dataOrdine || 0)
            : (a.dataOrdine || 0) - (b.dataOrdine || 0),
        );
    } else {
      const ordineEffettivo = ordine === "asc" ? "asc" : "desc";
      righeOrdinate = righe.slice().sort((a, b) => {
        const perDistanza =
          ordineEffettivo === "asc"
            ? a.distance - b.distance
            : b.distance - a.distance;
        if (perDistanza !== 0) return perDistanza;
        // Stessi km: la parita' la decide la data, nello STESSO verso
        // della classifica attuale — non e' una regola fissa a se'.
        // Dal piu' al meno pedalato vince chi l'ha fatta prima (la
        // data piu' vecchia "pesa" come se la strada fosse un filo piu'
        // lunga). Dal meno al piu' pedalato si specchia: chi l'ha fatta
        // DOPO conta come se fosse un filo piu' corta, quindi passa
        // avanti li'. Esempio: 70km il 5 luglio e 70km il 6 luglio —
        // nell'ordine "dal meno al piu'" il 6 luglio risulta la piu'
        // corta delle due e va prima; nell'ordine "dal piu' al meno" e'
        // il 5 luglio a vincere la parita' e andare prima.
        return ordineEffettivo === "asc"
          ? (b.dataOrdine || 0) - (a.dataOrdine || 0)
          : (a.dataOrdine || 0) - (b.dataOrdine || 0);
      });
    }
    return righeOrdinate;
  };

  // Riempie i due contenitori se esistono in pagina; se non ci sono
  // (pagine che non hanno questa sezione) non fa nulla. "limite" è
  // opzionale: le pagine di singola stagione/periodo mostrano solo le
  // prime N (poche righe, non l'elenco intero), la scheda dedicata
  // nella pagina Classifica invece le mostra tutte (nessun limite).
  //
  // "ordine" è opzionale ("desc" di default: le pagine di stagione/anno
  // come Estate.html non lo passano mai e continuano a vedere le
  // uscite più lunghe per prime, come sempre). Nella scheda "Giri"
  // della pagina Classifica, dove il pulsante "Ordine" esiste davvero,
  // sceglie invece podio E lista insieme — "dal meno al più lungo"
  // inverte tutto, podio compreso, stesso comportamento delle altre
  // schede (vedi assets/classifica-controlli.js). Oltre a "desc"/"asc"
  // (per distanza) accetta anche "alfabetico"/"alfabetico-desc" (per
  // nome del posto) e "data-recente"/"data-vecchio" (per data della
  // tappa, campo "dataOrdine").
  // "opzioniLista" (facoltativo) passa a creaLista le scelte per
  // segnare i primi 3 (medaglie e riga di separazione).
  T.mostra = (idPodio, idLista, righe, limite, ordine, opzioniLista) => {
    const contenitorePodio = document.getElementById(idPodio);
    const contenitoreLista = document.getElementById(idLista);
    if (!contenitorePodio || !contenitoreLista) return;

    const righeOrdinate = T.ordina(righe, ordine);
    const totaleKm = righe.reduce((tot, r) => tot + r.distance, 0);

    contenitorePodio.innerHTML = T.creaPodio(righeOrdinate, totaleKm);
    contenitoreLista.innerHTML = T.creaLista(
      righeOrdinate,
      totaleKm,
      limite,
      opzioniLista,
    );
  };
})(window.TappePiuLunghe);
