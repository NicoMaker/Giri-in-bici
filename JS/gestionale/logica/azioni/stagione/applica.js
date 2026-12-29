const applicaStagione = (piano, d) => {
  const s = STAGIONI[d.chiave];
  const modello = `${s.cartella}/${d.ultimo}.html`;
  const html = piano.leggi(modello);
  // 1. HTML: copia dell'ultimo periodo (la pagina ricava il periodo dal proprio nome)
  const img = cartellaImg();
  const cartellaFoto = `${img}/Stagioni/${s.cartella}/${d.periodo}`;
  const foto = pianificaFoto(
    piano.assoluto(cartellaFoto),
    d.fotoDaCopiare || [],
    d.nFoto,
  );
  scriviGalleria(
    piano,
    s,
    d.periodo,
    foto.nomi.map((n) => percorsoFoto(s, d.periodo, n)),
  );
  const nome = s.cartella.replace("_", " - ");
  piano.crea(
    `${s.cartella}/${d.periodo}.html`,
    conTitolo(html, `${nome} ${d.periodo}`),
  );

  // 2. JSON del periodo: il primo giro se l'hai scritto, altrimenti vuoto (nessun giro d'esempio)
  piano.crea(
    `json/${s.cartella}/Periodi/${d.periodo}.json`,
    JSON.stringify(d.giro ? [d.giro] : [], null, 2) + "\n",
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
  // 5. foto: copio solo quelle che non sono già nella cartella del periodo
  foto.copie.forEach((c) =>
    piano.creaBinario(`${cartellaFoto}/${c.nome}`, c.byte),
  );
  if (foto.attese.length) {
    piano.cartella(cartellaFoto);
    piano.promemoria.push(
      `Aggiungi le foto in ${cartellaFoto}/: ${foto.attese.join(", ")}`,
    );
  }
};
