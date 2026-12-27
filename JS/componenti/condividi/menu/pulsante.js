// pulsante.js — Il blocco "Condividi i dati" del menu, presente su ogni pagina.
//
// Quattro modi per portare fuori i dati che la pagina mostra:
//   Condividi    foglio di condivisione del telefono/computer (WhatsApp, mail...)
//   Copia testo  negli appunti, pronto da incollare
//   Scarica CSV  per Excel / Fogli Google
//   Scarica JSON per chi vuole i dati grezzi
//
// L'unica impostazione è "Includi i link ai percorsi": spenta di base, perché
// i link Komoot sono personali. La scelta viene ricordata su questo dispositivo.
//
// Markup e classi: css/assets/componenti/layout/struttura/condividi.css

import "./azioni.js";
import "./apertura.js";
import { mCondividi } from "./stato.js";

export const creaCondividi = mCondividi.creaCondividi;
