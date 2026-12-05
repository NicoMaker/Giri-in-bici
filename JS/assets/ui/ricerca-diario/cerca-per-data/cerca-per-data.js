// ============================================================
// cerca-per-data.js — "Che giro ho fatto il...?"
//
// L'utente sceglie una data col selettore nativo del browser, e puo'
// aggiungerne quante altre vuole col bottone "+ Aggiungi un'altra
// data": alla ricerca, tutte le date inserite vengono cercate
// insieme e i giri trovati compaiono tutti nello stesso elenco,
// ordinati dal piu' vecchio al piu' recente.
//
// Sotto le date puo' anche indicare uno o piu' posti (facoltativo):
// se ne inserisce piu' di uno, vengono mostrati i giri che
// corrispondono a uno qualsiasi di essi (ricerca "o questo o quello").
//
// La logica di dove cercare ogni data (quale file, quale stagione)
// vive in dati-giri.js, che va incluso prima di questo file insieme
// a Json (js/json.js) e formatNumber (js/utils.js).
// ============================================================
// (diviso nei file: cerca-per-data.js, ricerca.js, avvio.js)

// Spazio condiviso fra le parti di cerca-per-data.js.
const mCercaPerData = {};

(() => {
  "use strict";

  mCercaPerData.ultimiRisultati = null;
  mCercaPerData.bottoniOrdine = null;
  mCercaPerData.postiRicerca = [];

  mCercaPerData.nuovaRigaData = () => {
    const riga = document.createElement("div");
    riga.className = "riga-data-input";

    const input = document.createElement("input");
    input.type = "date";
    input.lang = "it";
    input.setAttribute("aria-label", "Data aggiuntiva");
    input.min = "2020-05-30";
    input.max = new Date().toISOString().slice(0, 10);

    const rimuovi = document.createElement("button");
    rimuovi.type = "button";
    rimuovi.className = "rimuovi-data";
    rimuovi.setAttribute("aria-label", "Rimuovi questa data");
    rimuovi.textContent = "×";
    rimuovi.addEventListener("click", () => {
      riga.remove();
    });

    riga.appendChild(input);
    riga.appendChild(rimuovi);
    return riga;
  };

  mCercaPerData.nuovaRigaPosto = () => {
    const riga = document.createElement("div");
    riga.className = "riga-data-input";

    const input = document.createElement("input");
    input.type = "text";
    input.setAttribute("aria-label", "Posto aggiuntivo");
    input.placeholder = "Es. Gemona, Lignano\u2026";

    const rimuovi = document.createElement("button");
    rimuovi.type = "button";
    rimuovi.className = "rimuovi-data";
    rimuovi.setAttribute("aria-label", "Rimuovi questo posto");
    rimuovi.textContent = "×";
    rimuovi.addEventListener("click", () => {
      riga.remove();
    });

    riga.appendChild(input);
    riga.appendChild(rimuovi);
    return riga;
  };

  mCercaPerData.raccogliDate = () => {
    const input = document.querySelectorAll(
      '#contenitoreDate input[type="date"]',
    );
    const valori = [];
    input.forEach((el) => {
      if (el.value) valori.push(el.value);
    });
    return valori;
  };

  mCercaPerData.raccogliPosti = () => {
    const input = document.querySelectorAll(
      '#contenitorePostiData input[type="text"]',
    );
    const valori = [];
    input.forEach((el) => {
      const v = el.value.trim();
      if (v) valori.push(v);
    });
    return valori;
  };

  mCercaPerData.analizzaData = (valoreInput) => {
    const parti = valoreInput.split("-");
    const anno = parseInt(parti[0], 10);
    const meseIndice = parseInt(parti[1], 10) - 1;
    const giorno = parseInt(parti[2], 10);
    if (!anno || meseIndice < 0 || meseIndice > 11 || !giorno) return null;

    const etichettaGiorno =
      String(giorno).padStart(2, "0") + " " + window.DatiGiri.MESI[meseIndice];
    return {
      anno: anno,
      meseIndice: meseIndice,
      etichettaGiorno: etichettaGiorno,
      etichettaCompleta: window.DatiGiri.dataItaliana(
        giorno,
        meseIndice + 1,
        anno,
      ),
    };
  };

  mCercaPerData.filtraPerPosti = (risultati, posti) => {
    if (!posti.length) return risultati;

    const queryNormalizzate = posti.map((v) => window.DatiGiri.normalizza(v));

    return risultati.filter((u) => {
      const postoNormalizzato = window.DatiGiri.normalizza(u.postoTesto);
      return queryNormalizzate.some((q) => postoNormalizzato.indexOf(q) !== -1);
    });
  };
})();
