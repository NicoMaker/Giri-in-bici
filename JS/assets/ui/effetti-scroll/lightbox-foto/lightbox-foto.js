// ============================================================
// lightbox.js — Ogni foto del sito si apre a grandezza piena
// Frecce, tastiera, scorrimento col dito e scaricamento.
// Stili corrispondenti: assets/css/componenti/media/lightbox.css
// Nessuna dipendenza.
// ============================================================
// (diviso nei file: lightbox-foto.js, finestra.js, comandi.js, avvio.js)

// Spazio condiviso fra le parti di lightbox-foto.js.
const mLightboxFoto = {};

(() => {
  "use strict";

  // Foto che si possono aprire. Sono elencate a mano di proposito:
  // cosi' restano fuori le icone della barra, le bandierine, il logo
  // e il traguardo, che sono elementi di interfaccia e non foto.
  mLightboxFoto.SEL_FOTO = [
    "a.shot", // album dei periodi
    ".bici-card__media img", // foto delle bici
    ".bici-hero-row img", // intestazioni illustrate delle bici
    ".immagini_stagione", // copertine stagione e Madonnina in Bici
    ".immagini_stagione2",
    ".immmaginejnrobot",
    ".immagine_bicisx",
    ".immagine_bicidx",
    ".immagineParticolare",
  ].join(",");

  // Le cartelle img/Icons/ e img/assets/ contengono l'interfaccia: icone,
  // bandierine, il traguardo, i disegni dei pulsanti. Non sono foto e
  // non devono aprirsi, nemmeno quando finiscono dentro una scheda
  // che per il resto contiene foto (succede in "Informazioni").
  const eUnIcona = (el) => {
    const src = (el.getAttribute("src") || "").toLowerCase();
    return src.indexOf("/icons/") !== -1 || src.indexOf("/img/assets/") !== -1;
  };

  // Contenitori che formano un gruppo: le frecce girano dentro il gruppo,
  // cosi' dalle bici non si finisce in altre foto. Gli avatar del team in
  // "Informazioni" non si aprono piu', quindi .team-grid non serve piu'.
  const SEL_GRUPPO = ".gallery, .bici-grid, .bici-hero-row";

  // Indirizzo e descrizione della foto, sia che sia un link sia un'immagine
  mLightboxFoto.datiFoto = (el) => {
    if (el.tagName === "A") {
      const interna = el.querySelector("img");
      return {
        src: el.getAttribute("href"),
        alt: interna ? interna.alt || "" : "",
      };
    }
    return {
      src: el.currentSrc || el.getAttribute("src"),
      alt: el.alt || "",
    };
  };

  // Le foto vicine tra cui scorrere con le frecce
  mLightboxFoto.gruppoDi = (el) => {
    const contenitore = el.closest(SEL_GRUPPO);
    if (!contenitore) return [el]; // foto isolata: nessuna freccia
    const vicine = Array.prototype.slice
      .call(contenitore.querySelectorAll(mLightboxFoto.SEL_FOTO))
      .filter(mLightboxFoto.eApribile);
    return vicine.indexOf(el) === -1 ? [el] : vicine;
  };

  // Un'immagine dentro un collegamento resta un collegamento: il click
  // deve portare alla pagina, non aprire la foto. Fa eccezione .shot,
  // che e' proprio il link della galleria.
  const dentroUnLink = (el) => {
    if (el.tagName === "A") return false;
    const link = el.closest("a");
    return !!link && !link.classList.contains("shot");
  };

  // Vera foto apribile: non un'icona e non dentro un collegamento
  mLightboxFoto.eApribile = function eApribile(el) {
    return !dentroUnLink(el) && !(el.tagName === "IMG" && eUnIcona(el));
  };
})();
