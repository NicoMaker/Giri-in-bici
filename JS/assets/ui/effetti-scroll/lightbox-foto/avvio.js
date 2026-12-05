// avvio.js — continua lightbox-foto.js.

(() => {
  "use strict";

  const avvia = () => {
    mLightboxFoto.abilitaLightbox();
    mLightboxFoto.osservaNuoveFoto();
  };

  if (document.readyState === "loading") {
    document.addEventListener("DOMContentLoaded", avvia);
  } else {
    avvia();
  }
})();
