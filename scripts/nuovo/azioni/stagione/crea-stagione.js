"use strict";

// Nuova STAGIONE (Primavera / Estate / Autunno-Inverno).

const fs = require("fs");
const {
  MESI,
  PERCORSO_STAGIONI_JSON,
  STAGIONI,
} = require("../base/impostazioni");
const {
  leggiJson,
  normalizzaData,
  ordinaPeriodi,
  periodoSuccessivo,
  validaPeriodo,
} = require("../base/utilita");
const {
  aggiornaAnno,
  annoDelGiroInPeriodo,
  controllaCoerenza,
  leggiDataSalvata,
} = require("../calcoli/giri-e-statistiche");
const { cartellaImg, elencaFoto } = require("../immagini/foto");
const { aggiungiAArray, aggiungiAOggetto } = require("../json/json-chirurgico");

const costruisciGalleria = (html, vecchio, s, periodo, nFoto) => {
  const gal = html.match(/(<div class="gallery">)([\s\S]*?)(<\/div>)/);
  if (!gal)
    throw new Error('Nel modello HTML non trovo <div class="gallery">.');
  const rientroDiv = html.slice(
    html.lastIndexOf("\n", gal.index) + 1,
    gal.index,
  );
  const rientroFigli = `${rientroDiv}  `;

  let nuovo;
  if (nFoto === 0) {
    nuovo = `\n${rientroFigli}<!-- Foto: aggiungi qui un blocco <a class="shot"> per ogni foto (vedi gli altri periodi).\n${rientroFigli}     Le immagini vanno in /img/${s.cartella}/${periodo}/1.jpg, 2.jpg, ... -->\n${rientroDiv}`;
  } else {
    const modello = gal[2].match(/<a\s+class="shot"[\s\S]*?<\/a>/);
    if (!modello)
      throw new Error('Nel modello HTML non trovo il blocco <a class="shot">.');
    const blocco = modello[0].split(vecchio).join(periodo);
    const rientroBlocco = gal[2].match(/\n([ \t]*)<a\s+class="shot"/)[1];
    const copie = [];
    for (let i = 1; i <= nFoto; i++) {
      copie.push(
        `${rientroBlocco}${blocco.replace(/\/1\.jpg/g, `/${i}.jpg`).replace(/numero 1\b/g, `numero ${i}`)}`,
      );
    }
    nuovo = `\n${copie.join("\n")}\n${rientroDiv}`;
  }
  return (
    html.slice(0, gal.index) +
    gal[1] +
    nuovo +
    gal[3] +
    html.slice(gal.index + gal[0].length)
  );
};

// Il primo giro inserito insieme alla nuova stagione va contato anche nelle statistiche
// dell'anno (km del mese + 1 corsa), come per ogni altro giro.
const contaGiroInStatistiche = (piano, chiave, periodo, giro) => {
  const data = leggiDataSalvata(giro.date);
  const anno = annoDelGiroInPeriodo(chiave, periodo, data.mese);
  const file = `json/Statistiche/anni/${anno}.json`;
  if (!piano.esiste(file) || piano.creati.has(file)) {
    piano.avvisi.push(
      `Il giro del ${giro.date} (${giro.distance} km) NON è ancora nelle statistiche del ${anno}${piano.creati.has(file) ? " (anno appena creato: scrivi tu i km del mese)" : " (l'anno non esiste)"}. Dopo averlo creato usa "Aggiungere un MESE".`,
    );
    return;
  }
  const ris = aggiornaAnno(piano, anno, data.mese, giro.distance, { corse: 1 });
  controllaCoerenza(piano, anno, data.mese, ris.dopo);
  piano.note.push(
    `• ${file}: ${MESI[data.mese]} ${ris.creato ? `creato con ${ris.dopo}` : `${ris.prima} → ${ris.dopo}`} km, corse ${ris.corsePrima} → ${ris.corseDopo} (per il primo giro inserito)`,
  );
};
