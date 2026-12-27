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

import "./totali.js";
import "./installazione.js";
import "./avvio.js";
