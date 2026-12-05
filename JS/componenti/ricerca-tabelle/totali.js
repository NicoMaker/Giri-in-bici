// ricerca-tabelle.js — Un campo "Cerca" sopra ogni tabella di dati del sito
// (uscite di ogni stagione, statistiche per anno, mensili, totali, storico).
//
// Funziona da solo: le tabelle si riempiono dopo il caricamento dei JSON, quindi
// un MutationObserver aspetta che abbiano le righe, poi aggiunge il campo.
// Il filtro nasconde le righe che non corrispondono (tutte le parole scritte
// devono comparire nella riga, senza distinguere maiuscole e accenti);
// intestazioni e righe "Totale" restano sempre visibili.
//
// Se la tabella ha una colonna di distanza (intestazione con "km" o "distanza") compaiono
// anche i campi "Da / A km": le righe fuori intervallo si nascondono. In ogni caso le righe
// "Totale" si ricalcolano su quello che si vede (solo le colonne che sono davvero somme).
//
// Per escludere una tabella: <table data-senza-ricerca>.
// (diviso nei file: totali.js, installazione.js, avvio.js)

import { mRicercaTabelle } from "./stato.js";

mRicercaTabelle.MIN_RIGHE = 3; // sotto questa soglia il campo non serve
mRicercaTabelle.CLASSE_NASCOSTA = "ricerca-tabella__nascosta";
mRicercaTabelle.contatore = 0;

mRicercaTabelle.norma = (t) =>
  String(t || "")
    .toLowerCase()
    .normalize("NFD")
    .replace(/[\u0300-\u036f]/g, "")
    .replace(/\s+/g, " ")
    .trim();

const STILE = `
.ricerca-tabella{display:flex;flex-wrap:wrap;align-items:center;gap:.5rem .9rem;margin:0 0 .8rem}
.ricerca-tabella__campo{position:relative;flex:1 1 240px;max-width:420px}
.ricerca-tabella__campo input{width:100%;height:44px;padding:0 1rem 0 2.5rem;font:inherit;color:var(--ink,inherit);background:var(--surface-2,var(--surface,#fff));border:1px solid var(--line,#d8dde6);border-radius:var(--r-full,999px);box-sizing:border-box}
.ricerca-tabella__campo input:focus-visible{outline:0;border-color:var(--a1,#0d9488);box-shadow:0 0 0 3px var(--a-soft,rgba(13,148,136,.18))}
.ricerca-tabella__campo svg{position:absolute;left:.9rem;top:50%;width:18px;height:18px;transform:translateY(-50%);pointer-events:none;opacity:.55}
.ricerca-tabella__km{display:inline-flex;align-items:center;gap:.4rem;font-size:.88rem;font-weight:600}
.ricerca-tabella__km input{width:6.2rem;height:44px;padding:0 .8rem;font:inherit;color:var(--ink,inherit);background:var(--surface-2,var(--surface,#fff));border:1px solid var(--line,#d8dde6);border-radius:var(--r-full,999px);box-sizing:border-box}
.ricerca-tabella__km input:focus-visible{outline:0;border-color:var(--a1,#0d9488);box-shadow:0 0 0 3px var(--a-soft,rgba(13,148,136,.18))}
.ricerca-tabella__esito{font-size:.85rem;color:var(--ink-2,inherit);opacity:.85}
.ricerca-tabella__vuoto{margin:.8rem 0 0;padding:1rem;text-align:center;border:2px dashed var(--line,#d8dde6);border-radius:var(--r-lg,16px);color:var(--ink-2,inherit)}
.${mRicercaTabelle.CLASSE_NASCOSTA}{display:none !important}
`;
mRicercaTabelle.iniettaStile = () => {
  if (document.getElementById("gib-ricerca-tabelle-stile")) return;
  const s = document.createElement("style");
  s.id = "gib-ricerca-tabelle-stile";
  s.textContent = STILE;
  document.head.appendChild(s);
};

// Le righe di dati: hanno almeno una cella <td>, non sono in thead/tfoot e non sono totali.
mRicercaTabelle.righeDati = (tabella) =>
  [...tabella.querySelectorAll("tr")].filter(
    (r) =>
      r.querySelector("td") &&
      !r.closest("thead, tfoot") &&
      !/total/i.test(r.className) &&
      !/^totale\b/i.test(r.cells[0]?.textContent.trim() || ""),
  );

// "1.234,5" → 1234.5 (numero italiano); NaN se la cella non è un numero semplice
mRicercaTabelle.numero = (t) => {
  const v = String(t || "").trim();
  if (!/^-?\d{1,3}(\.\d{3})*(,\d+)?$|^-?\d+(,\d+)?$/.test(v)) return NaN;
  return parseFloat(v.replace(/\./g, "").replace(",", "."));
};
// Colonna con i km: tabelle a una sola riga di intestazione (le tabelle a doppia intestazione, come
// lo storico mensile, hanno i loro filtri nella pagina).
mRicercaTabelle.colonnaKm = (tabella) => {
  const righeTesta = tabella.querySelectorAll("thead tr");
  if (righeTesta.length !== 1) return -1;
  return [...righeTesta[0].cells].findIndex((c) =>
    /\bkm\b|distanza/i.test(c.textContent),
  );
};
const testoNumero = (v, modello) => {
  const dec = (String(modello).split(",")[1] || "").length;
  return new Intl.NumberFormat("it-IT", {
    minimumFractionDigits: Math.min(dec, 2),
    maximumFractionDigits: Math.min(dec, 2),
    useGrouping: "always",
  }).format(v);
};
// Le righe "Totale" seguono i filtri: si ricalcolano solo le colonne che nella tabella intera sono
// una somma esatta delle righe (percentuali e medie restano come sono).
mRicercaTabelle.aggiornaTotali = (tabella, righe, visibili) => {
  tabella.querySelectorAll("tfoot tr, tr[class*='total']").forEach((t) => {
    [...t.cells].slice(1).forEach((cella) => {
      const j = cella.cellIndex;
      if (cella.dataset.totOrig === undefined)
        cella.dataset.totOrig = cella.textContent.trim();
      const orig = mRicercaTabelle.numero(cella.dataset.totOrig);
      if (Number.isNaN(orig)) return;
      const valori = righe.map((r) =>
        mRicercaTabelle.numero(r.cells[j]?.textContent),
      );
      if (!valori.length || valori.some(Number.isNaN)) return;
      const somma = valori.reduce((a, b) => a + b, 0);
      if (Math.abs(somma - orig) > 0.5 + Math.abs(orig) * 0.01) return; // non è una somma
      const nuova = righe.reduce(
        (a, r, i) => (visibili.has(r) ? a + valori[i] : a),
        0,
      );
      const testo =
        visibili.size === righe.length
          ? cella.dataset.totOrig
          : testoNumero(nuova, cella.dataset.totOrig);
      if (cella.textContent !== testo) cella.textContent = testo;
    });
  });
};
