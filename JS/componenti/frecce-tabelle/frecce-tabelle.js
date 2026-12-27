// frecce-tabelle.js — Frecce dentro ogni tabella: su/giù e sinistra/destra.
//
//   I pulsanti ◀ ▲ ▼ ▶ nell'intestazione della tabella (e le frecce ← ↑ ↓ →
//   della tastiera) spostano la cella evidenziata: ▲ ▼ cambiano riga, ◀ ▶
//   cambiano colonna. Il riquadro e la pagina la seguono (anche in orizzontale).
//   Finita una tabella con ▲ ▼ si passa a quella dopo (o prima).
//   Un clic su una cella la sceglie; Esc, o uscire dalla tabella, la toglie.
//   ← → da tastiera agiscono solo quando c'è già una cella scelta in vista,
//   così non tolgono lo scorrimento orizzontale normale della pagina.

import "./scorrimento.js";
import "./selezione.js";
import "./tastiera.js";
import "./creazione.js";
