"use strict";

const fs = require("fs");
const path = require("path");
const vm = require("vm");
const { createRequire } = require("module");

// La logica di gestione sta qui accanto; i moduli "server/..." stanno in JS/gestionale/server.
const RADICE = __dirname;
const RADICE_SERVER = path.join(__dirname, "..");
const cache = new Map();
const SORGENTI = {
  "base/readme-automatico": ["raccolta-dati.js", "testo-readme.js"],
  "server/monitor": ["stato-e-scansione.js", "avvisi-e-controllo.js"],
  "azioni/stagione": [
    "crea-stagione.js",
    "applica-stagione.js",
    "copia-foto.js",
  ],
  "base/impostazioni": [
    "opzioni-avvio.js",
    "colori-css-inizio.js",
    "colori-css.js",
    "palette-colori.js",
  ],
  "base/luogo": [
    "paesi-e-codici.js",
    "bandiere-e-link.js",
    "formattazione-luogo.js",
    "esportazioni.js",
  ],
  "calcoli/giri-e-statistiche": [
    "date-e-periodi.js",
    "inserimento-ordinato.js",
    "statistiche-mensili.js",
  ],
  "server/api": [
    "richieste-e-caricamenti.js",
    "stato-e-dati.js",
    "piano-modifiche.js",
    "conferma-salvataggio.js",
  ],
  "server/gestione": [
    "archivio/archivio-giri.js",
    "archivio/transazioni.js",
    "archivio/salva-giro.js",
    "periodi/periodi-e-colori.js",
    "periodi/stagioni-e-colori.js",
    "utenti/backup-e-utenti.js",
    "utenti/utenti-e-avatar.js",
    "utenti/utenti-eliminazione.js",
    "bandiere/bandiere-personalizzate.js",
    "bandiere/bandiere-file.js",
    "bandiere/bandiere-modifica.js",
    "bandiere/bandiere-eliminazione.js",
    "immagini/immagini-presenti.js",
    "immagini/immagini-foto-periodi.js",
    "bici/bici.js",
    "bici/bici-validazioni.js",
    "bici/bici-salvataggio.js",
    "bici/bici-categorie.js",
    "bici/bici-intestazioni.js",
    "bici/bici-esportazioni.js",
    "immagini/immagini-sito.js",
    "immagini/immagini-sito-modifica.js",
    "immagini/immagini-rinomina.js",
    "immagini/immagini-eliminazione.js",
    "immagini/icone-anni.js",
    "immagini/icone-anni-eliminazione.js",
  ],
  "server/avvio": [
    "configurazione.js",
    "rotte/rotte-lettura.js",
    "rotte/rotte-bandiere-ed-eliminazioni.js",
    "rotte/rotte-utenti-e-colori.js",
    "rotte/rotte-giri-stagioni-e-caricamenti.js",
    "rotte/rotte-bici.js",
    "rotte/rotte-immagini.js",
    "rotte/tipi-richiesta.js",
    "avvio.js",
  ],
};

const caricaModulo = (nome) => {
  if (!/^[a-z0-9/-]+$/i.test(nome)) throw new Error("Modulo non valido.");
  if (cache.has(nome)) return cache.get(nome).exports;

  const elenco = SORGENTI[nome];
  if (!elenco) throw new Error(`Modulo non riconosciuto: ${nome}.`);

  const base = nome.startsWith("server/") ? RADICE_SERVER : RADICE;
  const cartella = path.join(base, nome);
  // Il file "facciata" è <nome>.js accanto alla cartella oppure <nome>/index.js dentro di essa.
  const accanto = path.join(base, `${nome}.js`);
  const file = fs.existsSync(accanto)
    ? accanto
    : path.join(cartella, "index.js");
  const sorgenti = elenco.map((nomeFile) => path.join(cartella, nomeFile));
  const mancante = sorgenti.find((sorgente) => !fs.existsSync(sorgente));
  if (mancante) throw new Error(`Sorgente mancante: ${mancante}.`);

  const modulo = { exports: {} };
  cache.set(nome, modulo);
  const codice = sorgenti
    .map((sorgente) => fs.readFileSync(sorgente, "utf8"))
    .join("");
  const esegui = vm.compileFunction(
    codice,
    ["require", "module", "exports", "__filename", "__dirname"],
    { filename: file },
  );
  esegui(createRequire(file), modulo, modulo.exports, file, path.dirname(file));
  return modulo.exports;
};

module.exports = caricaModulo;
