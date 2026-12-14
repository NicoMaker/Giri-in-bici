// frecce-tabelle.js — Frecce dentro ogni tabella: su/giù e sinistra/destra.
//
//   I pulsanti ◀ ▲ ▼ ▶ nell'intestazione della tabella (e le frecce ← ↑ ↓ →
//   della tastiera) spostano la cella evidenziata: ▲ ▼ cambiano riga, ◀ ▶
//   cambiano colonna. Il riquadro e la pagina la seguono (anche in orizzontale).
//   Finita una tabella con ▲ ▼ si passa a quella dopo (o prima).
//   Un clic su una cella la sceglie; Esc, o uscire dalla tabella, la toglie.
//   ← → da tastiera agiscono solo quando c'è già una cella scelta in vista,
//   così non tolgono lo scorrimento orizzontale normale della pagina.
// (diviso nei file: scorrimento.js, selezione.js, tastiera.js, creazione.js)

import { mFrecceTabelle } from "./stato.js";

const MARGINE = 12;
const motoRidotto = window.matchMedia("(prefers-reduced-motion: reduce)");
const comportamento = () => (motoRidotto.matches ? "auto" : "smooth");

mFrecceTabelle.STILE = `
.frecce-riquadro{max-height:min(70vh,640px);overflow:auto}
.frecce-riquadro thead{position:sticky;top:0;z-index:3}
.frecce-riquadro .frecce-riga-testa>th{position:sticky;top:0;z-index:3}
.frecce-testa{display:flex;flex-wrap:nowrap;justify-content:center;gap:.25rem;margin-top:.35rem}
.frecce-testa button{flex:none;width:28px;height:28px;padding:0;font:700 .75rem/1 sans-serif;color:#0f172a;background:#fff;border:0;border-radius:999px;box-shadow:0 2px 8px rgba(0,0,0,.25);cursor:pointer}
.frecce-testa button[data-d=sx]::before{content:"◀"}
.frecce-testa button[data-d=su]::before{content:"▲"}
.frecce-testa button[data-d=giu]::before{content:"▼"}
.frecce-testa button[data-d=dx]::before{content:"▶"}
.frecce-testa button:disabled{opacity:.4;cursor:default}
main tr.riga-scelta>*{background-image:linear-gradient(rgba(100,116,139,.09),rgba(100,116,139,.09))}
main tr.riga-scelta>.cella-scelta{background-image:linear-gradient(rgba(100,116,139,.18),rgba(100,116,139,.18))}
@media print{.frecce-testa{display:none}.frecce-riquadro{max-height:none;overflow:visible}}
`;

mFrecceTabelle.tabelle = () =>
  [...document.querySelectorAll("main table")].filter(
    (t) => !t.closest("dialog") && t.getClientRects().length,
  );

// il riquadro con scorrimento proprio (verticale "y" o orizzontale "x"),
// se la tabella ne ha uno
mFrecceTabelle.riquadro = (t, asse = "y") => {
  const x = asse === "x";
  for (let n = t.parentElement; n && n !== document.body; n = n.parentElement) {
    const stile = getComputedStyle(n);
    if (
      x
        ? n.scrollWidth > n.clientWidth + 4 &&
          /auto|scroll/.test(stile.overflowX)
        : n.scrollHeight > n.clientHeight + 4 &&
          /auto|scroll/.test(stile.overflowY)
    )
      return n;
  }
  return null;
};

// altezza occupata in alto dalla barra fissa
mFrecceTabelle.sottoBarra = () => {
  let n = document.elementFromPoint(window.innerWidth / 2, 1);
  for (; n && n !== document.body; n = n.parentElement) {
    if (/fixed|sticky/.test(getComputedStyle(n).position) && !n.closest("main"))
      return n.getBoundingClientRect().bottom + MARGINE;
  }
  return 72;
};

mFrecceTabelle.SPAZIO_SOTTO = 24; // margine in fondo allo schermo
mFrecceTabelle.scelta = null; // la riga evidenziata
mFrecceTabelle.colonna = 0; // la colonna evidenziata dentro la riga
mFrecceTabelle.cellaScelta = null;

mFrecceTabelle.righe = (t) =>
  [...t.tBodies]
    .flatMap((c) => [...c.rows])
    .filter((r) => r.querySelector("td") && r.getClientRects().length);

mFrecceTabelle.sullaPagina = (el) => {
  const r = el.getBoundingClientRect();
  return r.bottom > mFrecceTabelle.sottoBarra() && r.top < window.innerHeight;
};

// la parte libera del riquadro, tra intestazione e totali fissi
mFrecceTabelle.spazioRiquadro = (t, box) => {
  const r = box.getBoundingClientRect();
  const fisso = (el) =>
    el && /sticky/.test(getComputedStyle(el).position) ? el.offsetHeight : 0;
  const testa =
    t.tHead?.offsetHeight ??
    t.querySelector(".frecce-riga-testa")?.offsetHeight ??
    0;
  return [r.top + testa, r.bottom - fisso(t.tFoot)];
};

mFrecceTabelle.evidenzia = (riga, col = mFrecceTabelle.colonna) => {
  mFrecceTabelle.scelta?.classList.remove("riga-scelta");
  mFrecceTabelle.cellaScelta?.classList.remove("cella-scelta");
  mFrecceTabelle.scelta = riga;
  mFrecceTabelle.cellaScelta = null;
  if (riga) {
    mFrecceTabelle.colonna = Math.max(0, Math.min(col, riga.cells.length - 1));
    mFrecceTabelle.cellaScelta = riga.cells[mFrecceTabelle.colonna] || null;
    mFrecceTabelle.cellaScelta?.classList.add("cella-scelta");
  }
  riga?.classList.add("riga-scelta");
};

// porta la cella scelta in vista in orizzontale
mFrecceTabelle.mostraX = (cella) => {
  const box = mFrecceTabelle.riquadro(cella.closest("table"), "x");
  const r = cella.getBoundingClientRect();
  const [da, a] = box
    ? [box.getBoundingClientRect().left, box.getBoundingClientRect().right]
    : [0, window.innerWidth];
  // la prima colonna fissa copre il bordo sinistro
  const fissa = cella.parentElement.cells[0];
  const coperto =
    cella !== fissa && getComputedStyle(fissa).position === "sticky"
      ? fissa.offsetWidth
      : 0;
  let d = 0;
  if (r.left < da + coperto + MARGINE) d = r.left - (da + coperto + MARGINE);
  else if (r.right > a - MARGINE) d = r.right - (a - MARGINE);
  if (!d) return;
  if (box) box.scrollLeft += d;
  else window.scrollBy({ left: d, behavior: "instant" });
};
