// Icone, elenco dei riquadri e piccoli aiuti.

const icona = (tracciato) =>
  `<svg class="sv-icona" viewBox="0 0 16 16" aria-hidden="true"><path d="${tracciato}"/></svg>`;
// barra con due triangoli che la indicano: in alto = inizio, in basso = fine
const ICONE = {
  su: icona("M3 1h10v2H3zM8 3l5 6H3zM8 9l5 6H3z"),
  giu: icona("M3 13h10v2H3zM8 13 3 7h10zM8 7 3 1h10z"),
};
// righe: le stesse icone del grafico; se ci sono anche le colonne, quelle
// verticali, per non avere due coppie di tasti uguali
const perRighe = (comeGrafico, verticale) =>
  `<span class="sv-solo">${comeGrafico}</span><span class="sv-insieme">${verticale}</span>`;
const motoRidotto = window.matchMedia("(prefers-reduced-motion: reduce)");
const viste = new Map(); // riquadro che scorre -> pezzi aggiunti

const crea = (tag, classe) => {
  const n = document.createElement(tag);
  n.className = classe;
  return n;
};
// scrive solo se cambia (altrimenti gli osservatori ripartono all'infinito)
const testo = (n, t) => {
  if (n.textContent !== t) n.textContent = t;
};

export { ICONE, perRighe, motoRidotto, viste, crea, testo };
