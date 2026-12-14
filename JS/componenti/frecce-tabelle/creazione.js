// creazione.js — continua frecce-tabelle.js.

import { mFrecceTabelle } from "./stato.js";

const crea = () => {
  const stile = document.createElement("style");
  stile.textContent = mFrecceTabelle.STILE;
  document.head.appendChild(stile);

  let installate = [];
  let atteso = false;
  const aggiorna = () => {
    atteso = false;
    for (const t of mFrecceTabelle.tabelle()) {
      if (!mFrecceTabelle.righe(t).length) continue; // ancora vuota
      const nuova = mFrecceTabelle.installa(t, programma);
      if (nuova) installate.push(nuova);
    }
    installate = installate.filter(({ bottoni }) => bottoni[0].isConnected);
    for (const { t, bottoni } of installate)
      bottoni.forEach(
        (b) => (b.disabled = !mFrecceTabelle.azioneDi(b.dataset.d, t)),
      );
  };
  const programma = () => {
    if (atteso) return;
    atteso = true;
    requestAnimationFrame(aggiorna);
  };

  document.addEventListener("keydown", (e) => {
    mFrecceTabelle.tastiera(e);
    programma();
  });
  document.addEventListener("click", (e) => {
    const riga = e.target.closest?.("main tbody tr");
    if (riga && !e.target.closest("a, button, input")) {
      mFrecceTabelle.evidenzia(
        riga,
        e.target.closest("td, th")?.cellIndex ?? mFrecceTabelle.colonna,
      );
      dentro = riga.closest("table"); // il clic è partito da dentro
      programma();
    }
  });
  // uscendo dalla tabella l'evidenziazione sparisce. Col mouse conta solo un
  // movimento vero (non la pagina che scorre sotto il puntatore con la tastiera)
  let dentro = null; // tabella scelta su cui è passato il puntatore
  const area = (t) => t.closest(".sv-area") || t;
  const togli = () => {
    dentro = null;
    if (!mFrecceTabelle.scelta) return;
    mFrecceTabelle.evidenzia(null);
    programma();
  };
  document.addEventListener("pointermove", (e) => {
    const t = mFrecceTabelle.scelta?.closest("table");
    if (e.pointerType !== "mouse" || !t) return;
    if (area(t).contains(e.target)) dentro = t;
    else if (dentro === t) togli();
  });
  document.documentElement.addEventListener("mouseleave", togli);
  // clic o tocco fuori dalla tabella
  document.addEventListener("pointerdown", (e) => {
    const t = mFrecceTabelle.scelta?.closest("table");
    if (t && !area(t).contains(e.target)) togli();
  });
  // le tabelle si riempiono dopo il caricamento dei JSON
  new MutationObserver(programma).observe(document.body, {
    childList: true,
    subtree: true,
  });
  programma();
};

if (document.readyState === "loading")
  document.addEventListener("DOMContentLoaded", crea);
else crea();
