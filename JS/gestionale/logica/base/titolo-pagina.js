"use strict";

// Nelle pagine copiate titolo e descrizione restano vuoti: li riempie il sito
// leggendo il nome del file (componenti/comune/testi-pagine.js).
const paginaVuota = (html) =>
  html
    .replace(/<title>[^<]*<\/title>/, "<title></title>")
    .replace(
      /((?:name="description"|property="og:description"|property="og:title")\s+content=")[^"]*(")/g,
      "$1$2",
    );

module.exports = { paginaPeriodo: paginaVuota, paginaAnno: paginaVuota };
