// estrai.js — Raccoglie i dati che la pagina sta mostrando in questo momento.
//
// Non serve sapere da quale JSON arrivano: si legge ciò che c'è a schermo.
// Funziona quindi su ogni pagina, anche su quelle nuove, senza toccarle:
//   - le tabelle (uscite, mesi, statistiche...)
//   - le classifiche e i podi (liste)
//   - i riquadri con i totali (.colore)
//   - i risultati della ricerca per data / per posto
//   - i grafici Chart.js (etichette e serie)
// Solo ciò che è visibile: una scheda nascosta o una riga filtrata non esce.
//
// I link ai percorsi (Komoot) vengono tenuti a parte, così chi condivide
// decide se includerli (vedi condividi.js).

import "./contenuti.js";
import "./pagina.js";
import { mEstrai } from "./stato.js";

export const estraiPagina = mEstrai.estraiPagina;
export const haDati = mEstrai.haDati;
export const leggiOriginale = mEstrai.leggiOriginale;
