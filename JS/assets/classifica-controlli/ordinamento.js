// ordinamento.js — continua classifica-controlli.js.

window.ClassificaControlli = window.ClassificaControlli || {};

((C) => {
  "use strict";

  // Solo l'ordinamento: restituisce sempre una copia nuova, non
  // tocca mai l'array originale (che altre parti della pagina
  // potrebbero ancora star usando in ordine diverso).
  //
  // "ordine" può valere:
  //   "desc" / "asc"              per km/distanza (comportamento originale)
  //   "alfabetico" / "alfabetico-desc"   per nome, A→Z o Z→A
  //   "data-recente" / "data-vecchio"    per data/cronologia
  //   "media-desc" / "media-asc"         per media mensile (più alta/bassa)
  //   "corse-desc" / "corse-asc"         per numero di corse (più/meno)
  //
  // Il quarto parametro "extra" resta compatibile con l'uso di prima
  // (una funzione = solo lo spareggio) ma accetta anche un oggetto
  // con fino a tre estrattori:
  //   { spareggio, nome, data }
  //   - "spareggio" (opzionale): a parita' di valoreDi (es. stessi km)
  //     decide chi va prima nell'ordine "desc"/"asc", nello STESSO
  //     verso della classifica attuale — stessa logica di sempre per
  //     i Giri/Tappe (assets/tappe-piu-lunghe.js): dal piu' al meno
  //     pedalato vince il valore di spareggio piu' vecchio/basso, dal
  //     meno al piu' si specchia e vince quello piu' recente/alto.
  //     Senza spareggio, le righe pari restano nell'ordine di prima.
  //   - "nome" (richiesto per "alfabetico"/"alfabetico-desc"): estrae
  //     il testo da confrontare riga per riga. Confronto con le
  //     regole della lingua italiana (accenti, maiuscole/minuscole),
  //     via localeCompare.
  //   - "data" (richiesto per "data-recente"/"data-vecchio"): estrae
  //     un numero comparabile riga per riga (timestamp, aaaammgg,
  //     anno, o un qualunque indice crescente nel tempo). Se manca,
  //     si ricade su valoreDi.
  C.ordina = (righe, ordine, valoreDi, extra) => {
    const opzioni =
      typeof extra === "function" ? { spareggio: extra } : extra || {};
    const valoreSpareggio = opzioni.spareggio;
    const nomeDi = opzioni.nome;
    const dataDi = opzioni.data || valoreDi;

    // --- Nuovo: ordinamento per media ---
    if (
      ordine === "media-desc" ||
      ordine === "media-asc" ||
      ordine === "corse-desc" ||
      ordine === "corse-asc"
    ) {
      // valoreDi restituisce già il valore giusto (media km/corsa o
      // numero di corse, deciso da chi chiama). A parità di valore
      // decide lo spareggio, se presente.
      return righe.slice().sort((a, b) => {
        const valA = valoreDi(a);
        const valB = valoreDi(b);
        if (valA === valB && valoreSpareggio) {
          return valoreSpareggio(a) - valoreSpareggio(b);
        }
        if (ordine === "media-desc" || ordine === "corse-desc") {
          return valB - valA;
        } else {
          return valA - valB;
        }
      });
    }

    // --- Ordinamento alfabetico ---
    if (ordine === "alfabetico" || ordine === "alfabetico-desc") {
      const estraiNome = nomeDi || (() => "");
      return righe.slice().sort((a, b) => {
        const risultato = String(estraiNome(a)).localeCompare(
          String(estraiNome(b)),
          "it",
          { sensitivity: "base", numeric: true },
        );
        return ordine === "alfabetico-desc" ? -risultato : risultato;
      });
    }

    // --- Ordinamento per data ---
    if (ordine === "data-recente" || ordine === "data-vecchio") {
      return righe
        .slice()
        .sort((a, b) =>
          ordine === "data-recente"
            ? dataDi(b) - dataDi(a)
            : dataDi(a) - dataDi(b),
        );
    }

    // --- Ordinamento per km (desc/asc) con spareggio ---
    return righe.slice().sort((a, b) => {
      const perValore =
        ordine === "asc"
          ? valoreDi(a) - valoreDi(b)
          : valoreDi(b) - valoreDi(a);
      if (perValore !== 0 || !valoreSpareggio) return perValore;
      return ordine === "asc"
        ? valoreSpareggio(b) - valoreSpareggio(a)
        : valoreSpareggio(a) - valoreSpareggio(b);
    });
  };
})(window.ClassificaControlli);
