
const applicaStagione = (piano, d) => {
  const s = STAGIONI[d.chiave];
  const modello = `${s.cartella}/${d.ultimo}.html`;
  const html = piano.leggi(modello);
  if (!html.includes(d.ultimo))
    throw new Error(`Nel modello ${modello} non compare "${d.ultimo}".`);

  // 1. HTML: copia dell'ultimo periodo con il nuovo periodo, galleria svuotata
  let nuovoHtml = html.split(d.ultimo).join(d.periodo);
  nuovoHtml = costruisciGalleria(nuovoHtml, d.periodo, s, d.periodo, d.nFoto);
  // la galleria è già stata portata al nuovo periodo: il vecchio non deve restare da nessuna parte
  if (nuovoHtml.includes(d.ultimo))
    throw new Error(`Nel nuovo HTML è rimasto "${d.ultimo}".`);
  piano.crea(`${s.cartella}/${d.periodo}.html`, nuovoHtml);

  // 2. JSON del periodo: un solo giro con le caratteristiche giuste
  if (!d.giro) piano.esempio = true;
  const giro = d.giro || {
    date: `01 ${s.meseIniziale}`,
    place:
      '<a href="https://www.komoot.com/it-it" target="_blank">Nome del luogo</a>',
    distance: 0,
  };
  piano.crea(
    `json/${s.cartella}/Periodi/${d.periodo}.json`,
    JSON.stringify([giro], null, 2) + "\n",
  );

  // 3. generale.json: subPeriods + colors
  const fileGenerale = `json/${s.cartella}/generale.json`;
  let generale = piano.leggi(fileGenerale);
  generale = aggiungiAOggetto(
    generale,
    "subPeriods",
    d.periodo,
    `json/${s.cartella}/Periodi/${d.periodo}.json`,
  );
  generale = aggiungiAArray(generale, "colors", d.colore);
  piano.modifica(fileGenerale, generale);

  // 4. stagioni.json: solo il blocco della stagione giusta
  let stagioni = piano.leggi(PERCORSO_STAGIONI_JSON);
  const punto = stagioni.search(new RegExp(`"name"\\s*:\\s*"${s.cartella}"`));
  if (punto === -1)
    throw new Error(
      `Stagione "${s.cartella}" non trovata in ${PERCORSO_STAGIONI_JSON}.`,
    );
  stagioni = aggiungiAOggetto(
    stagioni,
    "subPeriods",
    d.periodo,
    `json/${s.cartella}/Periodi/${d.periodo}.json`,
    punto,
  );
  piano.modifica(PERCORSO_STAGIONI_JSON, stagioni);

  // 4b. il primo giro inserito conta anche nelle statistiche dell'anno (dopo aver registrato il periodo)
  if (d.giro) contaGiroInStatistiche(piano, d.chiave, d.periodo, d.giro);
  // 5. foto: copiate come 1.jpg, 2.jpg... (così i blocchi della galleria puntano a file veri)
  if (d.fotoDaCopiare && d.fotoDaCopiare.length) {
    const img = cartellaImg();
    d.fotoDaCopiare.forEach((origine, i) => {
      piano.creaBinario(
        `${img}/${s.cartella}/${d.periodo}/${i + 1}.jpg`,
        fs.readFileSync(origine),
      );
    });
  } else if (d.nFoto > 0) {
    piano.cartella(`${cartellaImg()}/${s.cartella}/${d.periodo}`);
    piano.promemoria.push(
      `Aggiungi le ${d.nFoto} foto in ${cartellaImg()}/${s.cartella}/${d.periodo}/ (1.jpg … ${d.nFoto}.jpg)`,
    );
  } else {
    piano.promemoria.push(
      `Quando hai le foto: ${cartellaImg()}/${s.cartella}/${d.periodo}/1.jpg, 2.jpg… e un blocco <a class="shot"> per ognuna nella pagina ${s.cartella}/${d.periodo}.html`,
    );
  }
};
