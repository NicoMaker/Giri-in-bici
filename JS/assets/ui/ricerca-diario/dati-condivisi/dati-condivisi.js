// ============================================================
// dati-giri.js — Utilita' condivise fra le ricerche del diario
//
// Sia "cerca per data" sia "cerca per posto" hanno bisogno delle
// stesse cose: sapere in quali file cercare, leggerli, capire
// l'anno vero di un'uscita Autunno-Inverno (il file copre due anni)
// e disegnare la tabella dei risultati. Prima di sdoppiare tutto
// questo file raccoglie la parte in comune.
//
// L'elenco degli anni coperti dal sito si legge da
// json/Statistiche/History/Storico.json, la stessa fonte gia'
// usata dalle pagine di Statistiche, e viene SEMPRE unito agli
// anni calcolati dal diario (2020 -> anno corrente + 1): cosi'
// quando si aggiunge un anno al sito non serve toccare questo
// file, e se Storico.json resta indietro rispetto ai dati il
// diario continua comunque a leggere i file nuovi.
//
// Ogni uscita porta con se' anche "stagioneCompleta", cioe'
// l'etichetta di stagione con l'anno (o gli anni) giusti:
//   "Primavera 2025", "Estate 2025",
//   "Autunno-Inverno 2024-2025".
// E' quella che compare sotto il nome del posto nei risultati,
// perche' "Autunno - Inverno" da solo non dice a quale inverno
// si riferisce (il file ne copre due).
//
// Dipende da: Json (js/core/lettura-json.js), formatNumber
// (js/core/formattazione-numeri.js).
// Va incluso PRIMA di cerca-per-data.js e cerca-per-posto.js.
// ============================================================
// (diviso nei file: dati-condivisi.js, etichette.js, uscite.js, ordinamento.js, risultati.js)

// Spazio condiviso fra le parti di dati-condivisi.js.
const mDatiCondivisi = {};

window.DatiGiri = window.DatiGiri || {};

((D) => {
  "use strict";

  D.MESI = [
    "Gennaio",
    "Febbraio",
    "Marzo",
    "Aprile",
    "Maggio",
    "Giugno",
    "Luglio",
    "Agosto",
    "Settembre",
    "Ottobre",
    "Novembre",
    "Dicembre",
  ];

  // Nei file Autunno-Inverno (es. "2024-2025.json") i mesi
  // Gennaio-Aprile appartengono al secondo anno della coppia, gli
  // altri (Ottobre-Dicembre) al primo.
  mDatiCondivisi.MESI_SECONDO_ANNO = ["Gennaio", "Febbraio", "Marzo", "Aprile"];

  // Primo anno coperto dal diario. Serve per calcolare gli anni
  // "reali" del diario in aggiunta a quelli dichiarati in
  // Storico.json (rete di sicurezza: se Storico.json resta
  // indietro, i file nuovi vengono letti lo stesso).
  const PRIMO_ANNO = 2020;

  // Data completa con il nome del mese: gg Mese aaaa (es. 06 Marzo 2025).
  D.dataItaliana = (giorno, meseNumero, anno) =>
    String(giorno).padStart(2, "0") + " " + D.MESI[meseNumero - 1] + " " + anno;

  D.primavera = (anno) => ({
    stagione: "Primavera",
    url: "json/Primavera/Periodi/" + anno + ".json",
  });

  D.estate = (anno) => ({
    stagione: "Estate",
    url: "json/Estate/Periodi/" + anno + ".json",
  });

  D.autunnoInverno = (annoInizio, annoFine) => ({
    stagione: "Autunno - Inverno",

    url:
      "json/Autunno_Inverno/Periodi/" + annoInizio + "-" + annoFine + ".json",

    annoInizio: annoInizio,
    annoFine: annoFine,
  });

  // Candidati per una data precisa: i confini fra una stagione e
  // l'altra si spostano di anno in anno nei dati reali (l'Estate puo'
  // iniziare a fine Maggio, l'Autunno-Inverno arrivare fino a inizio
  // Aprile), quindi nei mesi di confine si controlla piu' di un file.
  D.candidatiPerData = (meseIndice, anno) => {
    switch (meseIndice) {
      case 0: // Gennaio
      case 1: // Febbraio
        return [D.autunnoInverno(anno - 1, anno)];
      case 2: // Marzo
      case 3: // Aprile
        return [D.primavera(anno), D.autunnoInverno(anno - 1, anno)];
      case 4: // Maggio
      case 5: // Giugno
        return [D.primavera(anno), D.estate(anno)];
      case 6: // Luglio
      case 7: // Agosto
      case 8: // Settembre
        return [D.estate(anno)];
      case 9: // Ottobre
        return [D.estate(anno), D.autunnoInverno(anno, anno + 1)];
      case 10: // Novembre
      case 11: // Dicembre
        return [D.autunnoInverno(anno, anno + 1)];
      default:
        return [];
    }
  };

  // Anni "reali" che il diario puo' contenere, indipendentemente da
  // quello che dice Storico.json: dal primo anno del sito fino
  // all'anno corrente piu' uno (perche' l'Autunno-Inverno di
  // quest'anno vive nel file "anno-(anno+1).json").
  mDatiCondivisi.anniDalDiario = () => {
    const annoCorrente = new Date().getFullYear();
    const anni = [];
    for (let a = PRIMO_ANNO; a <= annoCorrente + 1; a++) {
      anni.push(a);
    }
    return anni;
  };
})(window.DatiGiri);
