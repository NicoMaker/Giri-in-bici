"use strict";

// Scrive il nome (senza anno) nella scheda del browser e nell'anteprima dei link di
// una pagina copiata. L'intestazione resta vuota: la riempie il sito leggendo il
// nome del file (componenti/comune/percorso-pagina.js).
const conTitolo = (html, titolo) =>
  html
    .replace(/<title>[^<]*<\/title>/, `<title>${titolo}</title>`)
    .replace(/(property="og:title"\s+content=")[^"]*(")/, `$1${titolo}$2`);

module.exports = { conTitolo };
