// principale.js — Punto d'ingresso dei componenti condivisi del sito.
//
//   <script type="module" src="/JS/componenti/principale.js"></script>
//
// Metterlo come PRIMO script dell'<head>: i moduli partono in ordine insieme
// agli script "defer", così la barra e il menu esistono prima di
// link-classifica.js e delle icone. (I moduli richiedono un server: su Netlify
// vanno; aprendo il file direttamente con file:// no.)
//
//   componenti/
//     comune/   escape-html.js, registra.js
//     header/   assemblaggio.js + logo, link-stagioni, hamburger, posizione
//     menu/     pannello.js (il menu a tendina di tutte le pagine) + voci-menu
//               (legge json/Menu.json), pagina-attiva, ricerca-menu, apertura
//     footer/    assemblaggio.js + copyright, tricolore, collegamenti, link-piede
//     classifica/ classifica/controlli.js + ricerca, ordine, intervallo-km,
//               azzera, opzioni-ordine, selettore-vista + pulsanti-vista,
//               menu-vista-mobile, viste-classifica
//     sito/     indice delle pagine (menu e mappa): gruppi, scopri, scansione, indice
//     ancore/   ancore.js: un id a ogni sezione + scroll alla #ancora
//     mappa/    il modale "Mappa del sito" (modello, schede, fili, legenda)
//     cta/      cta/classifica.js + avvolgi-link
//     frecce-tabelle/  frecce su/giù/sinistra/destra dentro ogni tabella
//     scorrimento-visibile/ aiuti che mostrano dove ci sono altri dati
//     ricerca-tabelle/ il campo "Cerca" sopra ogni tabella di dati (stagioni e statistiche)

import "./comune/percorso-pagina.js"; // anno, periodo e JSON dal nome del file (PRIMO)
import "./ancore.js"; // ancore alle sezioni di ogni pagina
import "./ricerca-tabelle/campo.js"; // campo "Cerca" sopra ogni tabella di dati
import "./frecce-tabelle/installazione.js"; // frecce su/giù/sinistra/destra dentro ogni tabella
import "./scorrimento-visibile/indicatori.js"; // fa capire che ci sono altri dati da scorrere
import "./galleria/immagini-mancanti.js"; // niente riquadri rotti se un'immagine manca
import "./galleria/riempimento.js"; // foto dei periodi, lette da json/<Stagione>/Foto/<periodo>.json
import "./colori-stagioni.js"; // colore delle stagioni scelto dal gestionale
import { registra } from "./comune/registra.js";
import { GibHeader } from "./header/assemblaggio.js";
import { GibFooter } from "./footer/assemblaggio.js";
import { GibSelettoreVista } from "./classifica/selettore-vista.js";
import { GibCtaClassifica } from "./cta/classifica.js";
import { GibControlliClassifica } from "./classifica/controlli.js";

registra("gib-header", GibHeader);
registra("gib-footer", GibFooter);
registra("gib-controlli-classifica", GibControlliClassifica);
registra("gib-cta-classifica", GibCtaClassifica);
registra("gib-selettore-vista", GibSelettoreVista);
