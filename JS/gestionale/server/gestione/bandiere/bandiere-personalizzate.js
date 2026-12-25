// Bandiere personalizzate: ogni immagine sta direttamente in Img/Icons/Bandiere/<Nome>.<ext>
// ed è registrata in json/Bandiere/Bandiere-personalizzate.json. Creare, rinominare, sostituire ed eliminare
// passano da qui; le immagini messe a mano nella cartella le registra sincronizzaBandiere().
const estensioneImmagineBandiera = (buffer) => {
  if (!Buffer.isBuffer(buffer) || buffer.length < 12)
    throw new Error("Il file della bandiera non è valido.");
  if (buffer.length > 50 * 1024 * 1024)
    throw new Error("L'immagine è troppo grande: il limite è 50 MB.");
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
const urlBandiera = (file) => `/Img/Icons/Bandiere/${file}`;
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

// Crea la bandiera: nuova immagine caricata, oppure una già presente (anche di un'altra nazione).
const salvaBandieraPersonalizzata = (nome, buffer, scelto) => {
  const { etichetta, base } = validaNomeBandiera(nome);
  // Codice usato nei giri: ricavato dal nome con json/Bandiere/Codici-ISO.json.
  const codice = codiceBandiera(etichetta);
  sincronizzaBandiere(); // così vedo anche le immagini messe a mano
  let archivio = leggiBandierePersonalizzate();
  if (archivio.some((b) => b.codice === codice))
    throw new Error(
      "Esiste già una bandiera con questo nome. Scegline un altro.",
    );
  let file;
  let scritto = null;
  if (scelto) file = fileInCartella(scelto);
  else {
    const estensione = estensioneImmagineBandiera(buffer);
    // Stessi byte di un file presente: lo condivido invece di copiarlo.
    file = trovaImmagineIdentica(CARTELLA_BANDIERE, buffer);
    if (!file) {
      file = fileLibero(base, estensione);
      fs.mkdirSync(assoluto(CARTELLA_BANDIERE), { recursive: true });
      scritto = percorsoBandiera(file);
    }
  }
  // Una voce provvisoria (file messo a mano, non è una nazione, mai usata) lascia il posto alla nazione.
  const nazioni = new Set(elencoNazioni().map((n) => n.codice));
  const giri = elencoGiri();
  archivio = archivio.filter(
    (b) =>
      b.file !== file ||
      nazioni.has(b.codice) ||
      !fileProprio(b.file, b.nome) ||
      giri.some((g) => String(g.luogo || "").includes(`{${b.codice}}`)),
  );
  try {
    if (scritto) fs.writeFileSync(scritto, buffer, { flag: "wx" });
    scriviTransazione(
      new Map([
        [
          FILE_BANDIERE_PERSONALIZZATE,
          formattaJson(senzaCodice([...archivio, { nome: etichetta, file }])),
        ],
      ]),
    );
  } catch (errore) {
    if (scritto) fs.rmSync(scritto, { force: true });
    throw errore;
  }
  return {
    ok: true,
    bandiera: bandieraDaCodice(codice),
    messaggio: `Bandiera "${etichetta}" salvata: usa ${CARTELLA_BANDIERE}/${file}.`,
  };
};

// Tutti i file di testo del sito (json e html) dove può comparire l'immagine di una bandiera.
const fileConRiferimenti = (cartella = RADICE, trovati = []) => {
  for (const voce of fs.readdirSync(cartella, { withFileTypes: true })) {
    if (
      [
        ".git",
        "node_modules",
        "logica",
        "server",
        "Img",
        "Img",
      ].includes(voce.name)
    )
      continue;
    const completo = path.join(cartella, voce.name);
    if (completo === path.join(RADICE, "gestionale")) continue;
    if (voce.isDirectory()) fileConRiferimenti(completo, trovati);
    else if (/\.(?:json|html)$/i.test(voce.name))
      trovati.push(path.relative(RADICE, completo).split(path.sep).join("/"));
  }
  return trovati;
};
