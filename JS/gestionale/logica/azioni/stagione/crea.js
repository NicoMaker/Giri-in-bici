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
} = require("../base/utilita/validazione");
const {
  aggiornaAnno,
  annoDelGiroInPeriodo,
  controllaCoerenza,
  leggiDataSalvata,
} = require("../calcoli/giri-e-statistiche");
const { cartellaImg, ordineNaturale } = require("../immagini/foto");
const { aggiungiAArray, aggiungiAOggetto } = require("../base/json-chirurgico");
const { paginaPeriodo } = require("../base/titolo-pagina");

// Le foto in galleria stanno in json/<Stagione>/Foto/<periodo>.json (solo i nomi: la cartella si ricava dal file).
const fileFoto = (s, periodo) => `json/${s.cartella}/Foto/${periodo}.json`;
// Stagione e periodo sono già nel percorso del file JSON: qui basta il nome della foto.
const percorsoFoto = (s, periodo, nome) => encodeURIComponent(nome);
const scriviGalleria = (piano, s, periodo, percorsi) => {
  const file = fileFoto(s, periodo);
  const testo = `${JSON.stringify(percorsi, null, 2)}\n`;
  if (piano.esiste(file)) piano.modifica(file, testo);
  else piano.crea(file, testo);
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
