// Modifica una bandiera: nuovo nome e/o nuova immagine (caricata, oppure scelta tra quelle presenti).
const modificaBandieraPersonalizzata = (codice, nuovoNome, buffer, scelto) => {
  sincronizzaBandiere();
  const archivio = leggiBandierePersonalizzate();
  const vecchia = archivio.find((b) => b.codice === codice);
  if (!vecchia) throw new Error("Bandiera non trovata nel catalogo.");
  const { etichetta, base } = validaNomeBandiera(nuovoNome || vecchia.nome);
  // Il codice segue il nome (json/Bandiere/Codici-ISO.json).
  const codiceFinale = codiceBandiera(etichetta);
  if (
    codiceFinale !== codice &&
    archivio.some((b) => b.codice === codiceFinale)
  )
    throw new Error(
      `Il codice ${codiceFinale} è già usato da un'altra bandiera.`,
    );

  const condiviso = fileUsatoDaAltri(archivio, vecchia.file, codice);
  const esiste = fs.existsSync(percorsoBandiera(vecchia.file));
  const byteVecchi = esiste
    ? fs.readFileSync(percorsoBandiera(vecchia.file))
    : null;
  let nuovoFile = vecchia.file;
  let daScrivere = null; // byte da scrivere in nuovoFile (null = il file c'è già)
  let eliminaVecchio = false;

  if (Buffer.isBuffer(buffer) && buffer.length > 0) {
    const estensione = estensioneImmagineBandiera(buffer);
    const identica = trovaImmagineIdentica(CARTELLA_BANDIERE, buffer);
    if (identica)
      scelto = identica; // già presente: la riuso senza copiarla
    else {
      const stesso = `${base}.${estensione}`;
      nuovoFile =
        !condiviso && (stesso === vecchia.file || !fileConStessoNome(base))
          ? stesso
          : fileLibero(base, estensione);
      daScrivere = buffer;
      eliminaVecchio = !condiviso && nuovoFile !== vecchia.file;
      scelto = null;
    }
  }
  if (scelto && scelto !== vecchia.file) {
    nuovoFile = fileInCartella(scelto);
    // La propria immagine resta in cartella (si può riscegliere); una presa in prestito e rimasta sola va via.
    eliminaVecchio = !condiviso && !fileProprio(vecchia.file, vecchia.nome);
  } else if (!daScrivere && etichetta !== vecchia.nome) {
    // Cambia solo il nome: rinomino il file, ma solo se è davvero suo.
    if (!condiviso && fileProprio(vecchia.file, vecchia.nome)) {
      if (!byteVecchi)
        throw new Error(
          `Manca il file ${CARTELLA_BANDIERE}/${vecchia.file}: scegli una nuova immagine.`,
        );
      const estensione = path.extname(vecchia.file).slice(1);
      const stesso = `${base}.${estensione}`;
      if (stesso !== vecchia.file) {
        nuovoFile = fileConStessoNome(base, vecchia.file)
          ? fileLibero(base, estensione)
          : stesso;
        daScrivere = byteVecchi;
        eliminaVecchio = true;
      }
    }
  }
  if (etichetta === vecchia.nome && nuovoFile === vecchia.file && !daScrivere)
    throw new Error(
      "Nessuna modifica: cambia il nome o scegli un'altra immagine.",
    );

  const scritto = daScrivere ? percorsoBandiera(nuovoFile) : null;
  const primaDiScrivere =
    scritto && fs.existsSync(scritto) ? fs.readFileSync(scritto) : null;
  try {
    if (scritto) fs.writeFileSync(scritto, daScrivere);

    // catalogo + i riferimenti di QUESTA nazione nei json/html del sito (riconosciuti anche dall'alt)
    const modifiche = new Map([
      [
        FILE_BANDIERE_PERSONALIZZATE,
        formattaJson(
          senzaCodice(
            archivio.map((b) =>
              b.codice === codice
                ? { ...b, nome: etichetta, file: nuovoFile }
                : b,
            ),
          ),
        ),
      ],
    ]);
    const vecchioBase = escRegExp(baseFile(vecchia.file));
    const percorsoVecchio = `(?:/?img/Icons/Bandiere/)(?:${vecchioBase}/)?${vecchioBase}\\.(?:png|jpe?g|webp)`;
    const reTag = new RegExp(
      `${percorsoVecchio}(\\\\?["']\\s+alt=\\\\?["'])${escRegExp(escapeHtml(vecchia.nome))}(?=\\\\?["'])`,
      "gi",
    );
    // Riferimenti senza alt: si spostano solo se il file non è di nessun altro.
    const reUrl = new RegExp(
      `${percorsoVecchio}(?![\\w.]|\\\\?["']\\s+alt=)`,
      "gi",
    );
    const nuovoUrl = urlBandiera(nuovoFile);
    let riferimenti = 0;
    for (const rel of fileConRiferimenti()) {
      if (rel === FILE_BANDIERE_PERSONALIZZATE) continue;
      const testo = fs.readFileSync(assoluto(rel), "utf8");
      let nuovo = testo.replace(reTag, (m, mezzo) => {
        riferimenti += 1;
        return `${nuovoUrl}${mezzo}${escapeHtml(etichetta)}`;
      });
      if (!condiviso && nuovoFile !== vecchia.file)
        nuovo = nuovo.replace(reUrl, () => {
          riferimenti += 1;
          return nuovoUrl;
        });
      if (nuovo !== testo) modifiche.set(rel, nuovo);
    }
    scriviTransazione(modifiche);
    if (eliminaVecchio)
      fs.rmSync(percorsoBandiera(vecchia.file), { force: true });
    return {
      ok: true,
      bandiera: bandieraDaCodice(codiceFinale),
      messaggio: `Bandiera "${etichetta}" aggiornata${riferimenti ? ` (${riferimenti} riferimenti sistemati nei giri e nelle pagine)` : ""}.`,
    };
  } catch (errore) {
    if (primaDiScrivere) fs.writeFileSync(scritto, primaDiScrivere);
    else if (scritto) fs.rmSync(scritto, { force: true });
    throw errore;
  }
};
