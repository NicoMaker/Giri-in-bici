// scorrimento-visibile.js — Fa capire che in una tabella o in un grafico ci
// sono altri dati da scorrere:
//   • una barra sotto: "Sei alla riga 10 di 20" (o al mese), quanto manca, a che punto sei e le frecce
//   • una sfumatura sul lato dove i dati continuano
// Le frecce stanno tutte nella barra: sopra i dati non c'è nessun pulsante.
// Compare solo quando c'è davvero qualcosa fuori vista.

import { STILE } from "./stile.js";
import { viste } from "./base.js";
import { installa } from "./installa.js";
import { aggiornaVista } from "./vista.js";

const TABELLE = "main .table-wrap, main .storico-tabella-wrapper";
const GRAFICI = "main .grafico-tutti-mesi .gs-vista";

let atteso = false;
const programma = () => {
  if (atteso) return;
  atteso = true;
  requestAnimationFrame(() => {
    atteso = false;
    for (const [box, v] of viste) {
      if (!box.isConnected) viste.delete(box);
      else aggiornaVista(v);
    }
  });
};
const misura = new ResizeObserver(programma);

const cerca = () => {
  for (const [selettore, grafico] of [
    [TABELLE, false],
    [GRAFICI, true],
  ])
    for (const box of document.querySelectorAll(selettore))
      if (!viste.has(box) && box.firstElementChild)
        installa(box, grafico, { programma, misura });
  programma();
};

const avvia = () => {
  const stile = document.createElement("style");
  stile.textContent = STILE;
  document.head.appendChild(stile);
  // tabelle e grafici arrivano dopo il caricamento dei JSON
  new MutationObserver(cerca).observe(document.body, {
    childList: true,
    subtree: true,
  });
  cerca();
};

if (document.readyState === "loading")
  document.addEventListener("DOMContentLoaded", avvia);
else avvia();
