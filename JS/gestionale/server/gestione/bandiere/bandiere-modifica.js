// Modifica una bandiera: nuovo nome (rinomina il file e aggiorna tutti i riferimenti) e/o nuova immagine.
const modificaBandieraPersonalizzata = (codice, nuovoNome, buffer) => {
  sincronizzaBandiere();
  const archivio = leggiBandierePersonalizzate();
  const vecchia = archivio.find((b) => b.codice === codice);
  if (!vecchia) throw new Error("Bandiera non trovata nel catalogo.");
  const { etichetta, base } = validaNomeBandiera(nuovoNome || vecchia.nome);
  let nuovaImmagine = Buffer.isBuffer(buffer) && buffer.length > 0;
  if (nuovaImmagine) {
    // Stessa immagine di questa bandiera: è come non averla cambiata. Di un'altra bandiera: non la duplico.
    const identica = trovaImmagineIdentica(CARTELLA_BANDIERE, buffer);
    if (identica === vecchia.file) nuovaImmagine = false;
    else if (identica) {
      const altra = archivio.find((b) => b.file === identica);
      throw new Error(
        `Questa immagine è già presente${altra ? ` come "${altra.nome}"` : ""} in ${CARTELLA_BANDIERE}: non la duplico.`,
      );
    }
  }
  // Il codice segue il nome (json/Bandiere/Codici-ISO.json).
  const codiceFinale = codiceBandiera(etichetta);
  if (
    codiceFinale !== codice &&
    archivio.some((b) => b.codice === codiceFinale)
  )
    throw new Error(
      `Il codice ${codiceFinale} è già usato da un'altra bandiera.`,
    );
  if (etichetta === vecchia.nome && !nuovaImmagine && codiceFinale === codice)
    throw new Error(
      "Nessuna modifica: cambia il nome o scegli una nuova immagine.",
    );
  if (nomeGiaUsato(archivio, base, codice))
    throw new Error(
      "Esiste già una bandiera con questo nome. Scegline un altro.",
    );
  const estensione = nuovaImmagine
    ? estensioneImmagineBandiera(buffer)
    : path.extname(vecchia.file).slice(1);
  const nuovoFile = `${base}.${estensione}`;
  if (nuovoFile !== vecchia.file && fileConStessoNome(base, vecchia.file))
    throw new Error(
      `Esiste già un'immagine chiamata ${base} in ${CARTELLA_BANDIERE}.`,
    );
  if (!fs.existsSync(percorsoBandiera(vecchia.file)) && !nuovaImmagine)
    throw new Error(
      `Manca il file ${CARTELLA_BANDIERE}/${vecchia.file}: scegli una nuova immagine.`,
    );
  const byteVecchi = fs.existsSync(percorsoBandiera(vecchia.file))
    ? fs.readFileSync(percorsoBandiera(vecchia.file))
    : null;
  const rinomina = nuovoFile !== vecchia.file;

  const ripristina = () => {
    if (rinomina) fs.rmSync(percorsoBandiera(nuovoFile), { force: true });
    if (byteVecchi)
      fs.writeFileSync(percorsoBandiera(vecchia.file), byteVecchi);
  };
  try {
    fs.writeFileSync(
      percorsoBandiera(nuovoFile),
      nuovaImmagine ? buffer : byteVecchi,
    );

    // catalogo + tutti i riferimenti nei json/html del sito (anche quelli col vecchio percorso a cartella)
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
    const reUrl = new RegExp(
      `(/(?:img|img)/Icons/Bandiere/)(?:${vecchioBase}/)?${vecchioBase}\\.(?:png|jpe?g|webp)(?![\\w.])`,
      "gi",
    );
    const nuovoUrl = urlBandiera(nuovoFile);
    const reAlt = new RegExp(
      `(${escRegExp(nuovoUrl)}\\\\?["']\\s+alt=\\\\?["'])${escRegExp(escapeHtml(vecchia.nome))}(?=\\\\?["'])`,
      "g",
    );
    let riferimenti = 0;
    for (const rel of fileConRiferimenti()) {
      if (rel === FILE_BANDIERE_PERSONALIZZATE) continue;
      const testo = fs.readFileSync(assoluto(rel), "utf8");
      reUrl.lastIndex = 0;
      if (!reUrl.test(testo)) continue;
      reUrl.lastIndex = 0;
      const nuovo = testo
        .replace(reUrl, () => {
          riferimenti += 1;
          return nuovoUrl;
        })
        .replace(reAlt, `$1${escapeHtml(etichetta)}`);
      if (nuovo !== testo) modifiche.set(rel, nuovo);
    }
    scriviTransazione(modifiche);
    if (rinomina) fs.rmSync(percorsoBandiera(vecchia.file), { force: true });
    return {
      ok: true,
      bandiera: bandieraDaCodice(codiceFinale),
      messaggio: `Bandiera "${etichetta}" aggiornata${riferimenti ? ` (${riferimenti} riferimenti sistemati nei giri e nelle pagine)` : ""}.`,
    };
  } catch (errore) {
    ripristina();
    throw errore;
  }
};
// Due bandiere si scambiano l'immagine: utile se una è finita sulla nazione sbagliata.
// Nessun file viene creato e i riferimenti nei giri restano validi.
const scambiaImmaginiBandiere = (d) => {
  d = d || {};
  const archivio = leggiBandierePersonalizzate();
  const a = archivio.find((b) => b.codice === d.codice);
  const b = archivio.find((x) => x.file === d.file);
  if (!a || !b) throw new Error("Bandiera non trovata.");
  if (a === b) return { ok: true, messaggio: "È già quella in uso." };
  if (path.extname(a.file).toLowerCase() !== path.extname(b.file).toLowerCase())
    throw new Error(
      "Le due immagini hanno formati diversi: usa “Carica nuova”.",
    );
  const rel = (x) => `${CARTELLA_BANDIERE}/${x.file}`;
  scriviTransazione(
    new Map([
      [rel(a), fs.readFileSync(assoluto(rel(b)))],
      [rel(b), fs.readFileSync(assoluto(rel(a)))],
    ]),
  );
  return {
    ok: true,
    messaggio: `${a.nome} e ${b.nome} si sono scambiate l'immagine.`,
  };
};
