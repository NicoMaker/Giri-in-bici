// disegno.js — continua catalogo.js.

(() => {
  "use strict";

  const svg = (nome, dimensione) => {
    const tratti = mIcone.TRATTI[nome];
    if (!tratti) return "";
    const lato = dimensione || 24;
    return (
      '<svg class="ico" width="' +
      lato +
      '" height="' +
      lato +
      '" viewBox="0 0 24 24" fill="none" stroke="currentColor" ' +
      'stroke-width="1.7" stroke-linecap="round" stroke-linejoin="round" ' +
      'aria-hidden="true" focusable="false">' +
      tratti +
      "</svg>"
    );
  };

  // Riempie ogni <span data-icona="nome"> presente nella pagina
  const riempi = (radice) => {
    const dove = radice || document;
    dove.querySelectorAll("[data-icona]").forEach((el) => {
      const markup = svg(el.getAttribute("data-icona"));
      if (markup) el.innerHTML = markup;
    });
  };

  window.Icone = { svg: svg, riempi: riempi, nomi: Object.keys(mIcone.TRATTI) };

  if (document.readyState === "loading") {
    document.addEventListener("DOMContentLoaded", () => {
      riempi();
    });
  } else {
    riempi();
  }
})();
