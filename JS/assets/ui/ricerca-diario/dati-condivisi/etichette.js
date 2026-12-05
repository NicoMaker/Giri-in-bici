// etichette.js — continua dati-condivisi.js.

window.DatiGiri = window.DatiGiri || {};

((D) => {
  "use strict";

  // Tutti i file di periodo del sito: serve alla ricerca per posto,
  // che non e' legata a una data e deve guardare ovunque. Unisce
  // gli anni dichiarati in Storico.json con quelli calcolati dal
  // diario: se Storico.json e' indietro (o non si carica), i file
  // nuovi vengono letti lo stesso.
  D.tuttiICandidati = async () => {
    const storico = await window.Json.leggiOppureNull(
      "json/Statistiche/History/Storico.json",
    );

    const insiemeAnni = {};

    if (storico && storico.anni) {
      Object.keys(storico.anni).forEach((chiave) => {
        const anno = Number(chiave);
        if (!Number.isNaN(anno) && anno > 0) insiemeAnni[anno] = true;
      });
    }

    mDatiCondivisi.anniDalDiario().forEach((anno) => {
      insiemeAnni[anno] = true;
    });

    const anni = Object.keys(insiemeAnni)
      .map(Number)
      .sort((a, b) => a - b);

    const candidati = [];
    anni.forEach((anno) => {
      candidati.push(D.primavera(anno));
      candidati.push(D.estate(anno));
      candidati.push(D.autunnoInverno(anno, anno + 1));
    });
    return candidati;
  };

  mDatiCondivisi.annoDaUrl = (url) => {
    const trovato = url.match(/(\d{4})\.json$/);
    return trovato ? parseInt(trovato[1], 10) : 0;
  };

  // Etichetta di stagione con l'anno (o gli anni) giusti.
  //   Primavera 2025
  //   Estate 2025
  //   Autunno-Inverno 2024-2025
  // Per l'Autunno-Inverno servono tutti e due gli anni del file,
  // altrimenti "Autunno-Inverno" da solo non dice a quale inverno
  // si riferisce (il file ne copre due: Ott-Dic del primo, Gen-Apr
  // del secondo).
  mDatiCondivisi.etichettaStagione = (candidato) => {
    if (candidato.stagione === "Autunno - Inverno") {
      return (
        "Autunno-Inverno " + candidato.annoInizio + "-" + candidato.annoFine
      );
    }
    return candidato.stagione + " " + mDatiCondivisi.annoDaUrl(candidato.url);
  };

  // Estrae solo il testo da un campo "place", che puo' contenere un
  // link <a>, per confronti e ordinamenti.
  D.testoPosto = (html) => {
    const contenitore = document.createElement("div");
    contenitore.innerHTML = html;
    return (contenitore.textContent || contenitore.innerText || "").trim();
  };
})(window.DatiGiri);
