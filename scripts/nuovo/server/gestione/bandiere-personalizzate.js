// Bandiere personalizzate: ogni immagine sta direttamente in img/Icons/Bandiere/<Nome>.<ext>
// ed è registrata in json/Bandiere-personalizzate.json. Creare, rinominare, sostituire ed eliminare
// passano da qui; le immagini messe a mano nella cartella le registra sincronizzaBandiere().
const estensioneImmagineBandiera = (buffer) => {
  if (!Buffer.isBuffer(buffer) || buffer.length < 12)
    throw new Error("Il file della bandiera non è valido.");
  if (buffer.length > 5 * 1024 * 1024)
    throw new Error("L'immagine è troppo grande: il limite è 5 MB.");
  if (
    buffer
      .subarray(0, 8)
      .equals(Buffer.from([0x89, 0x50, 0x4e, 0x47, 0x0d, 0x0a, 0x1a, 0x0a]))
  )
    return "png";
  if (buffer[0] === 0xff && buffer[1] === 0xd8 && buffer[2] === 0xff)
    return "jpg";
  if (
    buffer.toString("ascii", 0, 4) === "RIFF" &&
    buffer.toString("ascii", 8, 12) === "WEBP"
  )
    return "webp";
  throw new Error("Usa un'immagine PNG, JPG o WebP valida.");
};
const percorsoBandiera = (file) => assoluto(`${CARTELLA_BANDIERE}/${file}`);
const urlBandiera = (file) => `/img/Icons/Bandiere/${file}`;
const baseFile = (file) => path.parse(String(file)).name;
const escRegExp = (s) => String(s).replace(/[.*+?^${}()|[\]\\]/g, "\\$&");
const validaNomeBandiera = (nome) => {
  const etichetta = String(nome || "").trim();
  if (
    !etichetta ||
    etichetta.length > 60 ||
    /[\\/<>\u0000-\u001f]/.test(etichetta)
  )
    throw new Error(
      "Inserisci un nome per la bandiera (massimo 60 caratteri).",
    );
  const base = nomeCartella(etichetta);
  if (!base)
    throw new Error("Il nome scelto non può diventare un nome file valido.");
  return { etichetta, base };
};
const nomeGiaUsato = (archivio, base, codice) =>
  archivio.some(
    (b) =>
      b.codice !== codice &&
      baseFile(b.file).toLowerCase() === base.toLowerCase(),
  );
// Tra le bandiere già in cartella cerca un file con lo stesso nome base (qualunque estensione).
const fileConStessoNome = (base, tranne) => {
  const cartella = assoluto(CARTELLA_BANDIERE);
  if (!fs.existsSync(cartella)) return null;
  return (
    fs
      .readdirSync(cartella)
      .find(
        (n) => n !== tranne && baseFile(n).toLowerCase() === base.toLowerCase(),
      ) || null
  );
};
const bandieraDaCodice = (codice) =>
  leggiElencoPaesi().find((p) => p.codice === codice);

// Crea la bandiera: img/Icons/Bandiere/<Nome>.<ext> + voce nel catalogo.
const salvaBandieraPersonalizzata = (nome, buffer, codiceIso) => {
  const { etichetta, base } = validaNomeBandiera(nome);
  const estensione = estensioneImmagineBandiera(buffer);
  // Codice usato nei giri: quello scritto alla creazione (es. ISO "SI") oppure il nome in maiuscolo.
  const iso = String(codiceIso || "")
    .trim()
    .toUpperCase();
  if (iso && !/^[A-Z][A-Z0-9_]{1,15}$/.test(iso))
    throw new Error(
      "Codice non valido: da 2 a 16 caratteri, solo lettere, numeri e _, e deve iniziare con una lettera (es. SI o SVN).",
    );
  const codice = iso || codiceDaNome(base);
  const file = `${base}.${estensione}`;
  sincronizzaBandiere(); // così vedo anche le immagini messe a mano
  const archivio = leggiBandierePersonalizzate();
  // Immagine già presente nella cartella (stessi byte): non creo un doppione, indico quella che c'è.
  const identica = trovaImmagineIdentica(CARTELLA_BANDIERE, buffer);
  const esistente = identica && archivio.find((b) => b.file === identica);
  if (esistente)
    return {
      ok: true,
      riusata: true,
      bandiera: bandieraDaCodice(esistente.codice),
      messaggio: `Questa immagine è già presente come "${esistente.nome}" (${CARTELLA_BANDIERE}/${identica}): non ho creato nulla, la trovi già tra le bandiere.`,
    };
  if (iso && archivio.some((b) => b.codice === codice))
    throw new Error(`Il codice ${codice} è già usato da un'altra bandiera.`);
  if (
    archivio.some((b) => b.codice === codice) ||
    nomeGiaUsato(archivio, base) ||
    fileConStessoNome(base)
  )
    throw new Error(
      "Esiste già una bandiera con questo nome. Scegline un altro.",
    );
  fs.mkdirSync(assoluto(CARTELLA_BANDIERE), { recursive: true });
  try {
    fs.writeFileSync(percorsoBandiera(file), buffer, { flag: "wx" });
    scriviTransazione(
      new Map([
        [
          FILE_BANDIERE_PERSONALIZZATE,
          formattaJson([...archivio, { codice, nome: etichetta, file }]),
        ],
      ]),
    );
  } catch (errore) {
    fs.rmSync(percorsoBandiera(file), { force: true });
    throw errore;
  }
  return {
    ok: true,
    bandiera: bandieraDaCodice(codice),
    messaggio: `Bandiera "${etichetta}" salvata in ${CARTELLA_BANDIERE}/${file}.`,
  };
};

// Tutti i file di testo del sito (json e html) dove può comparire l'immagine di una bandiera.
const fileConRiferimenti = (cartella = RADICE, trovati = []) => {
  for (const voce of fs.readdirSync(cartella, { withFileTypes: true })) {
    if ([".git", "node_modules", "scripts", "img", "img"].includes(voce.name))
      continue;
    const completo = path.join(cartella, voce.name);
    if (voce.isDirectory()) fileConRiferimenti(completo, trovati);
    else if (/\.(?:json|html)$/i.test(voce.name))
      trovati.push(path.relative(RADICE, completo).split(path.sep).join("/"));
  }
  return trovati;
};
