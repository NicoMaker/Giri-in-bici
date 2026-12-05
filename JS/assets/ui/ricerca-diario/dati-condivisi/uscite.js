// uscite.js — continua dati-condivisi.js.

window.DatiGiri = window.DatiGiri || {};

((D) => {
  "use strict";

  // Legge una lista di candidati e restituisce tutte le uscite
  // trovate, ciascuna arricchita con stagione, anno vero, chiave
  // numerica per ordinare per data e testo semplice del posto.
  D.leggiUscite = async (candidati) => {
    const risposte = await Promise.all(
      candidati.map((c) => window.Json.leggiOppureNull(c.url)),
    );

    const uscite = [];
    risposte.forEach((dati, indice) => {
      if (!dati) return;
      const candidato = candidati[indice];

      dati.forEach((giro) => {
        const parti = giro.date.split(" ");
        const giorno = parseInt(parti[0], 10);
        const mese = parti[1];
        const meseIndice = D.MESI.indexOf(mese);
        const anno =
          candidato.stagione === "Autunno - Inverno"
            ? mDatiCondivisi.MESI_SECONDO_ANNO.indexOf(mese) !== -1
              ? candidato.annoFine
              : candidato.annoInizio
            : mDatiCondivisi.annoDaUrl(candidato.url);

        uscite.push({
          stagione: candidato.stagione, // nome "grezzo", per compatibilita'
          stagioneCompleta: mDatiCondivisi.etichettaStagione(candidato), // NUOVO
          data: giro.date,
          anno: anno,
          etichetta: D.dataItaliana(giorno, meseIndice + 1, anno),
          postoHtml: giro.place,
          postoTesto: D.testoPosto(giro.place),
          distanza: Number(giro.distance) || 0,
          chiaveData: anno * 10000 + (meseIndice + 1) * 100 + giorno,
        });
      });
    });

    return uscite;
  };

  const perData = (a, b) => a.chiaveData - b.chiaveData;

  const perAlfabeto = (a, b) =>
    a.postoTesto.localeCompare(b.postoTesto, "it", {
      sensitivity: "base",
    });

  // Confronto senza badare ad accenti/maiuscole, cosi' "citta" trova
  // anche "Città". Condivisa fra il filtro testo della ricerca per
  // data e la ricerca per posto.
  D.normalizza = (testo) =>
    testo
      .normalize("NFD")
      .replace(/[\u0300-\u036f]/g, "")
      .toLocaleLowerCase("it");

  // Ordina un elenco di uscite secondo uno dei 6 criteri dei bottoni
  // "Ordina per" (condiviso fra ricerca per data e ricerca per
  // posto). A parita' di km o di posto, decide sempre la data.
  D.ordina = (uscite, criterio) => {
    const copia = uscite.slice();

    switch (criterio) {
      case "data-vecchio":
        copia.sort((a, b) => perData(a, b) || perAlfabeto(a, b));
        break;
      case "data-recente":
        copia.sort((a, b) => perData(b, a) || perAlfabeto(a, b));
        break;
      case "distanza-lungo":
        copia.sort((a, b) => b.distanza - a.distanza || perData(a, b));
        break;
      case "distanza-corto":
        copia.sort((a, b) => a.distanza - b.distanza || perData(a, b));
        break;
      case "alfabetico-desc":
        copia.sort((a, b) => perAlfabeto(b, a) || perData(a, b));
        break;
      case "alfabetico":
      default:
        copia.sort((a, b) => perAlfabeto(a, b) || perData(a, b));
        break;
    }

    return copia;
  };
})(window.DatiGiri);
