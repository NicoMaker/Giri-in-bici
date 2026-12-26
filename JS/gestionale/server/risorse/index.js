"use strict";

const fs = require("fs");
const path = require("path");
// I sorgenti del gestionale stanno in JS/gestionale e css/gestionale.
const RADICE = path.join(__dirname, "..", "..", "..", "..");
const PACCHETTI = {
  "app.js": require("./pacchetto-app"),
  "gestione.js": require("./pacchetto-gestione"),
  "styles.css": require("./pacchetto-styles"),
};
const leggiBundle = (nome) => {
  const pacchetto = PACCHETTI[nome];
  if (!pacchetto) throw new Error("Risorsa modulare non riconosciuta.");
  const cartella = path.join(RADICE, pacchetto.cartella);
  const sorgenti = pacchetto.file.map((file) => path.join(cartella, file));
  const mancante = sorgenti.find((sorgente) => !fs.existsSync(sorgente));
  if (mancante) throw new Error(`Sorgente mancante per ${nome}: ${mancante}.`);
  const corpo = sorgenti
    .map((percorso) => fs.readFileSync(percorso, "utf8"))
    .join("");
  const [testa, piede] = pacchetto.involucro || ["", ""];
  return `${testa}${corpo}${piede}`;
};
module.exports = { leggiBundle };
