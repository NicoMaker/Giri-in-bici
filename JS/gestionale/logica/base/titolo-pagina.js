"use strict";

// Scrive il titolo (scheda del browser, anteprima dei link e intestazione in alto) in una pagina copiata.
const conTitolo = (html, titolo) =>
  html
    .replace(/<title>[^<]*<\/title>/, `<title>${titolo}</title>`)
    .replace(
      /(<h1[^>]*data-testo="titolo"[^>]*>)[^<]*(<\/h1>)/,
      `$1${titolo}$2`,
    )
    .replace(/(property="og:title"\s+content=")[^"]*(")/, `$1${titolo}$2`);

module.exports = { conTitolo };
