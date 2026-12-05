// mappa.js — Il modale "Mappa del sito": tutte le pagine, i collegamenti e le sezioni.
//
// Si apre dal pulsante nella barra o dal menu (qualsiasi [data-apri-mappa]).
// Usa l'indice del sito (../sito/indice.js): le pagine nuove compaiono da sole.

import "./finestra.js";
import "./ricerca.js";
import "./interazioni.js";
import "./apertura.js";
import { mMappa } from "./stato.js";

export const creaMappa = mMappa.creaMappa;
