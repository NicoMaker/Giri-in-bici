"use strict";

const fs = require("fs");
const path = require("path");

const WEB = path.join(__dirname, "..", "..", "www");
const PACCHETTI = {
  "app.js": {
    cartella: "app",
    file: [
      "base/avvio-e-servizi.js",
      "base/avvio-e-servizi-parte2.js",
      "base/supporto-dom.js",
      "base/icone-ui.js",
      "campi/date-e-selezioni.js",
      "campi/select-e-bandiere.js",
      "campi/editor-link-e-upload.js",
      "campi/galleria-immagini.js",
      "campi/scegli-presenti.js",
      "moduli/moduli-stagione-e-mese.js",
      "moduli/moduli-stagione-e-mese-parte2.js",
      "moduli/moduli-giro-e-foto.js",
      "moduli/moduli-anno-e-stagione.js",
      "conferma/anteprima-e-conferma.js",
      "moduli/interazioni-moduli.js",
      "tema/tema-colore.js",
    ],
  },
  "gestione.js": {
    cartella: "gestione",
    // I file contengono solo istruzioni: l'involucro che le isola (stato condiviso) lo aggiunge il server.
    involucro: [
      '"use strict";\n// Sezioni Archivio giri, Utenti, Bandiere, Colori e periodi. Usa $, el, api, paesi e i componenti di app.js.\n(() => {\n',
      "\n})();\n",
    ],
    file: [
      "archivio/utilita-modali-archivio.js",
      "archivio/selezione-multipla.js",
      "archivio/filtri-e-ricerca.js",
      "archivio/ordinamento-archivio.js",
      "archivio/ordinamento-archivio-parte2.js",
      "utenti/utenti.js",
      "utenti/utenti-parte2.js",
      "bandiere/bandiere.js",
      "bandiere/bandiere-parte2.js",
      "bandiere/bandiere-parte3.js",
      "bici/bici.js",
      "bici/bici-parte2.js",
      "immagini/zona-caricamento.js",
      "immagini/immagini.js",
      "immagini/immagini-parte2.js",
      "immagini/immagini-bandiere.js",
      "immagini/immagini-foto.js",
      "immagini/icone-anni.js",
      "immagini/immagini-parte3.js",
      "interfaccia/riepilogo.js",
      "interfaccia/esperienza.js",
      "interfaccia/esperienza-parte2.js",
      "colori-e-periodi/colori-e-periodi.js",
      "colori-e-periodi/colori-e-periodi-parte2.js",
      "colori-e-periodi/colori-e-periodi-parte3.js",
      "interfaccia/aggiornamenti-live.js",
      "archivio/azioni-gestione.js",
    ],
  },
  "styles.css": {
    cartella: "stili",
    file: [
      "base/token.css",
      "base/base.css",
      "layout/testata-e-navigazione.css",
      "layout/pagine-e-schede.css",
      "componenti/pulsanti.css",
      "componenti/campi.css",
      "componenti/liste.css",
      "componenti/filtri-e-ricerca.css",
      "componenti/finestre.css",
      "componenti/palette-comandi.css",
      "componenti/avvisi.css",
      "pagine/inserimento-guidato.css",
      "pagine/bici.css",
      "pagine/immagini.css",
      "responsive/responsive.css",
    ],
  },
};

const leggiBundle = (nome) => {
  const pacchetto = PACCHETTI[nome];
  if (!pacchetto) throw new Error("Risorsa modulare non riconosciuta.");
  const cartella = path.join(WEB, pacchetto.cartella);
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
