// ============================================================
// conteggio.js — Conteggio animato dei numeri (.misuracolore,
// .anima-numero, celle delle tabelle, valori delle schede bici).
//
// Stili corrispondenti: assets/css/componenti/animazioni/animazioni.css
// Nessuna dipendenza. Rispetta prefers-reduced-motion.
// Richiamato da assets/motion/contenuti-animati.js
//
// MODIFICA 2026-08-19: separati due passaggi che prima erano uno
// solo (animaNumero):
//   1) costruisciNumeri — SEMPRE sincrono, appena la scheda esiste
//      nel DOM. Avvolge il numero-valore in <span class="num">
//      (o ".num-anim" per i numeri secondari) e scrive subito il
//      testo finale, gia' formattato.
//   2) animaConteggio    — SOLO estetico, parte quando la card
//      entra nello schermo (IntersectionObserver) e se l'utente
//      non ha richiesto "riduci animazioni": riparte da 0 e sale
//      fino al valore che il passaggio 1 ha gia' scritto.
//
// Prima il passaggio 1 avveniva solo dentro l'IntersectionObserver
// (quindi mai per le schede fuori schermo al primo sguardo) e
// veniva saltato del tutto con "prefers-reduced-motion: reduce".
// Risultato: la stessa card, a seconda di quando/come veniva
// vista, appariva con il valore allineato a destra (".num" gia'
// creato) oppure con etichetta+valore+distintivo tutti appiccicati
// a sinistra (".num" mai creato) — la stessa card "con una grafica
// diversa" a seconda dei casi. Separando i due passaggi, il
// markup — e quindi l'aspetto — e' sempre lo stesso: cambia solo
// se il numero sale da 0 o compare gia' al valore finale.
// ============================================================
// (diviso nei file: conteggio.js, ricerca-testo.js, costruzione.js, animazione.js)

// Spazio condiviso fra le parti di conteggio.js.
const mNumeri = {};

window.ContenutiAnimati = window.ContenutiAnimati || {};

((CA) => {
  "use strict";

  mNumeri.motoRidotto = window.matchMedia(
    "(prefers-reduced-motion: reduce)",
  ).matches;

  // Formattazione italiana con separatore delle migliaia SEMPRE attivo da
  // 1.000 in su. Non si usa toLocaleString("it-IT") perche' la regola CLDR
  // italiana non raggruppa i numeri a 4 cifre (1234 restava "1234" mentre
  // 12345 diventava "12.345"): l'animazione sovrascriveva cosi' la
  // formattazione corretta prodotta da js/utils.js.
  mNumeri.formattaNumero = (valore, decimali, minInteri) => {
    const negativo = valore < 0;
    const fisso = Math.abs(valore).toFixed(decimali);
    const pezzi = fisso.split(".");
    let intero = pezzi[0];

    // Zero iniziale: se la sorgente aveva piu' cifre (es. "08"), si mantiene
    // la larghezza paddizzando con zeri prima di raggruppare le migliaia.
    if (minInteri && intero.length < minInteri) {
      intero = intero.padStart(minInteri, "0");
    }

    if (intero.length > 3) {
      const gruppi = [];
      let i = intero.length;
      while (i > 0) {
        gruppi.unshift(intero.substring(Math.max(0, i - 3), i));
        i -= 3;
      }
      intero = gruppi.join(".");
    }

    return (negativo ? "-" : "") + intero + (pezzi[1] ? "," + pezzi[1] : "");
  };

  mNumeri.conta = (elemento, obiettivo, decimali, minInteri) => {
    const durata = 1100;
    let avvio = null;

    const passo = (ora) => {
      if (avvio === null) avvio = ora;
      const t = Math.min((ora - avvio) / durata, 1);
      const eased = 1 - Math.pow(1 - t, 3); // easeOutCubic
      elemento.textContent = mNumeri.formattaNumero(
        obiettivo * eased,
        decimali,
        minInteri,
      );
      if (t < 1) window.requestAnimationFrame(passo);
      else
        elemento.textContent = mNumeri.formattaNumero(
          obiettivo,
          decimali,
          minInteri,
        );
    };

    window.requestAnimationFrame(passo);
  };
})(window.ContenutiAnimati);
