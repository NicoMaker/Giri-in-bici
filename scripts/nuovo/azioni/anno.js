"use strict";

// Nuovo ANNO di Statistiche (con icona/favicon).

const fs = require("fs");
const { MESI, PERCORSO_STORICO_JSON } = require("../base/impostazioni");
const { leggiJson, ordinaPeriodi, validaPeriodo } = require("../base/utilita");
const { cartellaImg } = require("../immagini/foto");
const { creaIconaAnno } = require("../immagini/icona-anno");
const { aggiungiAArray, aggiungiAOggetto } = require("../json/json-chirurgico");

const applicaAnno = (piano, d) => {
  // 1. HTML
  const modello = `Statistiche/Anni/${d.ultimo}.html`;
  const html = piano.leggi(modello);
  if (!html.includes(d.ultimo))
    throw new Error(`Nel modello ${modello} non compare "${d.ultimo}".`);
  let nuovoHtml = html.split(d.ultimo).join(d.anno);
  if (nuovoHtml.includes(d.ultimo))
    throw new Error(`Nel nuovo HTML è rimasto "${d.ultimo}".`);

  // Icona (favicon) dell'anno: il link nella pagina deve puntare a un file che esiste davvero.
  // Ordine: 1) icona scelta tra quelle già nella cartella (nessuna copia)  2) icona caricata
  // 3) file <anno>.jpg/.png... già presente in cartella  4) icona creata con l'anno sul colore.
  const img = cartellaImg();
  const cartellaIcone = `${img}/Statistiche/Anni`;
  const linkIcona =
    /(<link\s+rel="icon"\s+href="\/img\/Statistiche\/Anni\/)[^"]+(")/i;
  if (!linkIcona.test(nuovoHtml))
    throw new Error(
      `Nel modello ${modello} non trovo il link dell'icona dell'anno.`,
    );
  const nomeIcona = (nome) => nome.replace(/[^\w.\- ]/g, "_");
  let fileIcona;
  const presente = (n) =>
    fs.existsSync(piano.assoluto(`${cartellaIcone}/${n}`));
  if (d.iconaEsistente) {
    if (!presente(d.iconaEsistente))
      throw new Error(
        `L'icona ${d.iconaEsistente} non c'è in ${cartellaIcone}.`,
      );
    fileIcona = d.iconaEsistente;
    piano.note.push(
      `Uso l'icona già presente ${cartellaIcone}/${fileIcona} (nessuna copia).`,
    );
  } else if (d.icona) {
    fileIcona = `${d.anno}.jpg`;
    if (presente(fileIcona))
      throw new Error(
        `${cartellaIcone}/${fileIcona} esiste già: sceglila dalle icone presenti, oppure eliminala dalla sezione Immagini.`,
      );
    piano.creaBinario(
      `${cartellaIcone}/${fileIcona}`,
      fs.readFileSync(d.icona),
    );
  } else {
    const gia = ["jpg", "jpeg", "png", "webp"]
      .map((e) => `${d.anno}.${e}`)
      .find(presente);
    if (gia) {
      fileIcona = gia;
      piano.note.push(
        `In ${cartellaIcone} c'è già ${gia}: la uso come icona del ${d.anno}.`,
      );
    } else {
      fileIcona = `${d.anno}.png`;
      piano.creaBinario(
        `${cartellaIcone}/${fileIcona}`,
        creaIconaAnno(d.anno, d.colore),
      );
      piano.promemoria.push(
        `Icona del ${d.anno} creata in ${cartellaIcone}/${fileIcona} (l'anno scritto sul colore ${d.colore}). Puoi cambiarla quando vuoi dalla sezione Immagini › Icone degli anni.`,
      );
    }
  }
  nuovoHtml = nuovoHtml.replace(
    linkIcona,
    (_, a, c) => a + encodeURI(nomeIcona(fileIcona)) + c,
  );
  piano.crea(`Statistiche/Anni/${d.anno}.html`, nuovoHtml);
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
