"use strict";

// Nuovo ANNO di Statistiche (con icona/favicon).

const fs = require("fs");
const { MESI, PERCORSO_STORICO_JSON } = require("../base/impostazioni");
const {
  leggiJson,
  ordinaPeriodi,
  validaPeriodo,
} = require("../base/utilita/validazione");
const { cartellaImg } = require("../immagini/foto");
const { conTitolo } = require("../base/titolo-pagina");
const { creaIconaAnno } = require("../immagini/icona-anno");
const { aggiungiAArray, aggiungiAOggetto } = require("../base/json-chirurgico");

const applicaAnno = (piano, d) => {
  // 1. HTML
  const modello = `Statistiche/Anni/${d.ultimo}.html`;
  const html = piano.leggi(modello);
  // La pagina ricava i dati dal proprio nome: si copia e si cambia solo il titolo.

  // Icona (favicon) dell'anno
  const img = cartellaImg();
  const cartellaIcone = `${img}/Statistiche/Anni`;
  // La pagina cerca il file <anno>.<estensione>: qui si fa in modo che esista.
  const presente = (n) =>
    fs.existsSync(piano.assoluto(`${cartellaIcone}/${n}`));
  const gia = ["jpg", "png", "jpeg", "webp", "gif"]
    .map((e) => `${d.anno}.${e}`)
    .find(presente);
  if (gia && (d.icona || (d.iconaEsistente && d.iconaEsistente !== gia)))
    throw new Error(
      `${cartellaIcone}/${gia} esiste già: sceglila, oppure eliminala dalla sezione Immagini.`,
    );
  if (gia) {
    piano.note.push(`Uso l'icona già presente ${cartellaIcone}/${gia}.`);
  } else if (d.iconaEsistente) {
    if (!presente(d.iconaEsistente))
      throw new Error(
        `L'icona ${d.iconaEsistente} non c'è in ${cartellaIcone}.`,
      );
    const est = d.iconaEsistente.split(".").pop().toLowerCase();
    piano.creaBinario(
      `${cartellaIcone}/${d.anno}.${est}`,
      fs.readFileSync(piano.assoluto(`${cartellaIcone}/${d.iconaEsistente}`)),
    );
  } else if (d.icona) {
    piano.creaBinario(
      `${cartellaIcone}/${d.anno}.jpg`,
      fs.readFileSync(d.icona),
    );
  } else {
    piano.creaBinario(
      `${cartellaIcone}/${d.anno}.png`,
      creaIconaAnno(d.anno, d.colore),
    );
    piano.promemoria.push(
      `Icona del ${d.anno} creata in ${cartellaIcone}/${d.anno}.png. Puoi cambiarla dalla sezione Immagini › Icone degli anni.`,
    );
  }
  piano.crea(
    `Statistiche/Anni/${d.anno}.html`,
    conTitolo(html, `Statistiche ${d.anno}`),
  );
  if (d.esempio) piano.esempio = true;

  // 2. JSON dell'anno (la nota sui colori si copia dall'ultimo anno, così resta uguale)
  const modelloJson = leggiJson(
    piano,
    `json/Statistiche/anni/${d.ultimo}.json`,
  );
  const nuovoJson = {
    year: d.anno,
    numberOfRaces: d.corse,
    data: { [d.mese]: d.km },
  };
  if (modelloJson._notaColori) nuovoJson._notaColori = modelloJson._notaColori;
  piano.crea(
    `json/Statistiche/anni/${d.anno}.json`,
    JSON.stringify(nuovoJson, null, 2) + "\n",
  );

  // 3. Storico.json: anni + coloriAnni (coloriMesi non si tocca)
  let storico = piano.leggi(PERCORSO_STORICO_JSON);
  storico = aggiungiAOggetto(
    storico,
    "anni",
    d.anno,
    `json/Statistiche/anni/${d.anno}.json`,
  );
  storico = aggiungiAArray(storico, "coloriAnni", d.colore);
  piano.modifica(PERCORSO_STORICO_JSON, storico);
};

module.exports = { applicaAnno };
