// conversione.js — Trasforma i dati della pagina in testo, CSV o JSON.
//
// Il parametro `conLink` decide se i collegamenti ai percorsi (Komoot) vanno
// inclusi: di base no, sono link personali e chi riceve i dati non sempre deve averli.

import "./testo-csv.js";
import "./json-nomi.js";
import { mFormati } from "./stato.js";

export const comeTesto = mFormati.comeTesto;
export const comeCsv = mFormati.comeCsv;
export const comeJson = mFormati.comeJson;
export const nomeFile = mFormati.nomeFile;
