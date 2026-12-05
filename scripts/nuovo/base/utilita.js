"use strict";

// Utilita: ordinamento periodi, lettura JSON, validazione di periodi e colori.

const { MESI } = require("./impostazioni");
const {
  validaColore,
  coloreInRgb,
  coloreInHex,
  leggiColore,
} = require("./utilita-colori");

const ordinaPeriodi = (a, b) =>
  parseInt(a, 10) - parseInt(b, 10) || a.localeCompare(b);

const leggiJson = (piano, rel) => JSON.parse(piano.leggi(rel));

const periodoSuccessivo = (formato, ultimo) => {
  const anno = parseInt(ultimo, 10);
  return formato === "biennio" ? `${anno + 1}-${anno + 2}` : String(anno + 1);
};

const validaPeriodo = (formato, esistenti) => (v) => {
  if (formato === "anno") {
    if (!/^\d{4}$/.test(v)) return "Scrivi l'anno con 4 cifre, es. 2027.";
  } else {
    const m = v.match(/^(\d{4})-(\d{4})$/);
    if (!m) return "Scrivi il periodo come 2027-2028.";
    if (parseInt(m[2], 10) !== parseInt(m[1], 10) + 1)
      return "Il secondo anno deve seguire il primo (es. 2027-2028).";
  }
  if (esistenti.includes(v)) return `${v} esiste già.`;
  return null;
};

const normalizzaData = (v) => {
  const m = v.match(/^(\d{1,2})\s+([A-Za-zàèéìòù]+)$/);
  if (!m) return null;
  const giorno = parseInt(m[1], 10);
  const mese = MESI.find((x) => x.toLowerCase() === m[2].toLowerCase());
  if (!mese || giorno < 1 || giorno > 31) return null;
  return `${String(giorno).padStart(2, "0")} ${mese}`;
};

module.exports = {
  ordinaPeriodi,
  leggiJson,
  periodoSuccessivo,
  validaPeriodo,
  validaColore,
  coloreInRgb,
  coloreInHex,
  leggiColore,
  normalizzaData,
};
