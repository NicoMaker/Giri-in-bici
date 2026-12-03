"use strict";

// Nuova STAGIONE (Primavera / Estate / Autunno-Inverno).

const fs = require("fs");
const path = require("path");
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
const { cartellaImg, ordineNaturale } = require("../immagini/foto");
const { aggiungiAArray, aggiungiAOggetto } = require("../json/json-chirurgico");

const costruisciGalleria = (html, s, periodo, nomi) => {
  const gal = html.match(
    /(<div class="gallery">)([\s\S]*?)(\n[ \t]*<\/div>|<\/div>)/,
  );
  if (!gal)
    throw new Error('Nel modello HTML non trovo <div class="gallery">.');
  const rientroDiv = html.slice(
    html.lastIndexOf("\n", gal.index) + 1,
    gal.index,
  );
  const r1 = `${rientroDiv}  `;
  const r2 = `${r1}  `;
  const blocchi = nomi.map((nome) => {
    const src = `/img/${s.cartella}/${periodo}/${encodeURIComponent(nome)}`;
    return [
      `${r1}<a`,
      `${r2}class="shot"`,
      `${r2}href="${src}"`,
      `${r2}download`,
      `${r2}target="_blank"`,
      `${r2}rel="noopener"`,
      `${r1}>`,
      `${r2}<img`,
      `${r2}  class="immagine"`,
      `${r2}  src="${src}"`,
      `${r2}  alt="Foto ${s.testo} ${periodo} numero ${nome.replace(/\.jpe?g$/i, "")}"`,
      `${r2}  loading="lazy"`,
      `${r2}/>`,
      `${r1}</a>`,
    ].join("\n");
  });
  const nuovo = nomi.length
    ? `\n${blocchi.join("\n")}\n${rientroDiv}`
    : `\n${r1}<!-- Foto: aggiungile dal gestionale (Aggiungi foto). -->\n${rientroDiv}`;
  return (
    html.slice(0, gal.index) +
    gal[1] +
    nuovo +
    "</div>" +
    html.slice(gal.index + gal[0].length)
  );
};

// Quali file mostrare in galleria. Le foto già nella cartella del periodo non vengono ricopiate;
// le altre prendono il primo numero libero, senza sovrascrivere nulla.
const pianificaFoto = (cartella, daCopiare, nFoto) => {
  const presenti = fs.existsSync(cartella)
    ? fs
        .readdirSync(cartella)
        .filter((n) => /\.jpe?g$/i.test(n))
        .sort(ordineNaturale)
    : [];
  const nomi = [];
  const copie = [];
  let numero = 0;
  const libero = () => {
    let nome;
    do nome = `${++numero}.jpg`;
    while (presenti.includes(nome) || nomi.includes(nome));
    return nome;
  };
  for (const origine of daCopiare) {
    const byte = fs.readFileSync(origine);
    const uguale = presenti.find((n) =>
      fs.readFileSync(path.join(cartella, n)).equals(byte),
    );
    if (uguale) {
      if (!nomi.includes(uguale)) nomi.push(uguale);
      continue;
    }
    const nome = libero();
    nomi.push(nome);
    copie.push({ nome, byte });
  }
  const attese = [];
  if (!daCopiare.length) {
    nomi.push(...presenti.slice(0, nFoto || presenti.length));
    while (nomi.length < nFoto) {
      const nome = libero();
      nomi.push(nome);
      attese.push(nome);
    }
  }
  return { nomi, copie, attese };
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
