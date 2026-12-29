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
  "base/readme-automatico": ["raccolta-dati.js", "testo.js"],
  "server/monitor": ["stato-e-scansione.js", "avvisi-e-controllo.js"],
  "azioni/stagione": ["crea.js", "applica.js", "copia-foto.js"],
  "base/impostazioni": [
    "opzioni-avvio.js",
    "colori/css-inizio.js",
    "colori/css.js",
    "palette-colori.js",
  ],
  "base/luogo": [
    "paesi-e-codici.js",
    "bandiere-e-link.js",
    "formattazione.js",
    "esportazioni.js",
  ],
  "calcoli/giri-e-statistiche": [
    "date-e-periodi.js",
    "inserimento-ordinato.js",
    "mensili.js",
  ],
  "server/api": [
    "richieste-e-caricamenti.js",
    "stato-e-dati.js",
    "piano-modifiche.js",
    "conferma-salvataggio.js",
  ],
  "server/gestione": [
    "archivio/giri.js",
    "archivio/transazioni.js",
    "archivio/salva-giro.js",
    "periodi/colori.js",
    "periodi/stagioni-e-colori.js",
    "utenti/backup.js",
    "utenti/avatar.js",
    "utenti/eliminazione.js",
    "bandiere/personalizzate.js",
    "bandiere/file.js",
    "bandiere/modifica.js",
    "bandiere/eliminazione.js",
    "immagini/presenti.js",
    "immagini/foto-periodi.js",
    "bici/catalogo.js",
    "bici/validazioni.js",
    "bici/salvataggio.js",
    "bici/categorie.js",
    "bici/intestazioni.js",
    "bici/cartelle.js",
    "bici/esportazioni.js",
    "immagini/sito.js",
    "immagini/sito-modifica.js",
    "immagini/rinomina.js",
    "immagini/eliminazione.js",
    "immagini/icone/anni.js",
    "immagini/icone/anni-eliminazione.js",
  ],
  "server/avvio": [
    "configurazione.js",
    "rotte/lettura.js",
    "rotte/bandiere-ed-eliminazioni.js",
    "rotte/utenti-e-colori.js",
    "rotte/giri-stagioni-e-caricamenti.js",
    "rotte/bici.js",
    "rotte/immagini.js",
    "rotte/tipi-richiesta.js",
    "accensione.js",
  ],
};

const caricaModulo = (nome) => {
  if (!/^[a-z0-9/-]+$/i.test(nome)) throw new Error("Modulo non valido.");
  if (cache.has(nome)) return cache.get(nome).exports;

  const elenco = SORGENTI[nome];
  if (!elenco) throw new Error(`Modulo non riconosciuto: ${nome}.`);

  const base = nome.startsWith("server/") ? RADICE_SERVER : RADICE;
  const cartella = path.join(base, nome);
  // Il file "facciata" è <nome>.js accanto alla cartella oppure <nome>/principale.js dentro di essa.
  const accanto = path.join(base, `${nome}.js`);
  const file = fs.existsSync(accanto)
    ? accanto
    : path.join(cartella, "principale.js");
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
