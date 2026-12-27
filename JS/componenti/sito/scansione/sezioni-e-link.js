// sezioni-e-link.js — Fase lenta: legge le pagine per trovare le SEZIONI e i COLLEGAMENTI.
//
// Scarica l'HTML di ogni pagina, ne ricava titolo, sezioni (con ancora) e link ad altre
// pagine del sito. Se trova un link a una pagina che il sito ancora non conosce
// (per esempio una pagina nuova collegata da una esistente) la aggiunge da sola.

import "./lettura-pagine.js";
import "./pagine.js";
import { mScansione } from "./stato.js";

export const scansiona = mScansione.scansiona;
