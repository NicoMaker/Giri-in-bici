// ---------- immagini del sito: sostituire ed eliminare ----------
// Sostituire: se il formato cambia (es. .jpg -> .png) il file prende la nuova estensione e tutti i
// riferimenti nei file del sito (html, json, js, css) vengono aggiornati nella stessa transazione.
// Eliminare: solo se nessun file del sito usa più l'immagine.
const immVerifica = (rel) => {
  const scelta = String(rel || "");
  if (!immGruppi().some((g) => g.file.includes(scelta)))
    throw new Error("Immagine non trovata tra quelle del sito.");
  return scelta;
};
const immFamiglia = (estensione) =>
  estensione === "jpg" || estensione === "jpeg" ? "jpg" : estensione;

const immRiscriviRiferimenti = (rel, nuovaRel, modifiche) => {
  const da = immForme(rel);
  const a = immForme(nuovaRel);
  for (const file of immTesti()) {
    // se il vecchio percorso non aveva spazi ma il nuovo sì, in html e css si scrive codificato
    const codifica = /\.(?:html|css)$/i.test(file) ? a.at(-1) : a[0];
    const coppie = da.map((forma, i) => [
      forma,
      da.length === 1 ? codifica : a[i] || a[0],
    ]);
    // se il file è già tra le modifiche (più immagini insieme) si continua da lì
    const testo = modifiche.has(file)
      ? modifiche.get(file)
      : fs.readFileSync(assoluto(file), "utf8");
    let nuovo = testo;
    for (const [vecchia, nuova] of coppie)
      nuovo = nuovo.replace(
        new RegExp(`(Img/)${escRegExp(vecchia)}`, "gi"),
        (_, prefisso) => prefisso + nuova,
      );
    if (nuovo !== testo) modifiche.set(file, nuovo);
  }
};

const sostituisciImmagineSito = (d) => {
  d = d || {};
  // qualsiasi immagine di Img/, non solo quelle fisse del sito
  const rel = String(d.rel || "");
  if (!tutteLeImmagini().immagini.some((i) => `Img/${i.file}` === rel))
    throw new Error("Immagine non trovata.");
  const file = biciDecodificaFile(d.file);
  const attuale = path.parse(rel);
  const stessoFormato =
    immFamiglia(file.estensione) ===
    immFamiglia(attuale.ext.slice(1).toLowerCase());
  const nuovaRel = stessoFormato
    ? rel
    : `${attuale.dir}/${attuale.name}.${file.estensione}`;
  // avatar e bandiere sono collegati col solo nome: il formato deve restare uguale
  if (
    nuovaRel !== rel &&
    [CARTELLA_AVATAR, CARTELLA_BANDIERE].includes(attuale.dir)
  )
    throw new Error(
      "Per questa immagine devi usare lo stesso formato di quella attuale.",
    );
  if (nuovaRel !== rel && fs.existsSync(assoluto(nuovaRel)))
    throw new Error(
      `Esiste già ${nuovaRel}: eliminala prima, oppure carica un'immagine dello stesso formato di quella attuale.`,
    );
  if (
    fs.existsSync(assoluto(rel)) &&
    fs.readFileSync(assoluto(rel)).equals(file.buffer)
  )
    return {
      ok: true,
      messaggio: "L'immagine caricata è identica a quella attuale.",
    };
  const modifiche = new Map([[nuovaRel, file.buffer]]);
  if (nuovaRel !== rel) immRiscriviRiferimenti(rel, nuovaRel, modifiche);
  scriviTransazione(modifiche);
  if (nuovaRel !== rel) fs.rmSync(assoluto(rel), { force: true });
  return {
    ok: true,
    rel: nuovaRel,
    messaggio:
      nuovaRel === rel
        ? `Immagine ${rel} sostituita.`
        : `Immagine sostituita: ora è ${nuovaRel} e i riferimenti nel sito sono aggiornati.`,
  };
};

const eliminaImmagineSito = (d) => {
  const rel = immVerifica((d || {}).rel);
  // le icone degli anni non sono citate nei file: hanno la loro regola
  if (path.posix.dirname(rel) === "Img/Statistiche/Anni")
    return eliminaIconaAnno({ file: path.posix.basename(rel) });
  const usi = immUsi(rel, immLeggiTesti());
  if (usi.length)
    throw new Error(
      `L'immagine è usata in ${usi.length} file (${usi.slice(0, 3).join(", ")}${usi.length > 3 ? "…" : ""}): toglila prima da lì, poi potrai eliminarla.`,
    );
  fs.rmSync(assoluto(rel), { force: true });
  return { ok: true, messaggio: `Immagine ${rel} eliminata.` };
};

Object.assign(module.exports, {
  sostituisciImmagineSito,
  eliminaImmagineSito,
});
