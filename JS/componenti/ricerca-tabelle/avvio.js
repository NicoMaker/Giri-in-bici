// avvio.js — continua ricerca-tabelle.js.

import { mRicercaTabelle } from "./stato.js";

new MutationObserver(mRicercaTabelle.programma).observe(
  document.documentElement,
  {
    childList: true,
    subtree: true,
  },
);
document.addEventListener("DOMContentLoaded", mRicercaTabelle.programma);
mRicercaTabelle.programma();
