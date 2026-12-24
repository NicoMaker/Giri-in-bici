// Allinea il catalogo alla cartella delle immagini:
//  - ripulisce le voci non valide (es. un `{}` rimasto nel JSON),
//  - aggiunge le immagini trovate in cartella che non sono ancora registrate.
// Ritorna true se ha riscritto il catalogo.
const sincronizzaBandiere = () => {
  let grezzo = [];
  if (fs.existsSync(FILE_BANDIERE_PERSONALIZZATE)) {
    try {
      const letto = JSON.parse(
        fs.readFileSync(FILE_BANDIERE_PERSONALIZZATE, "utf8"),
      );
      if (Array.isArray(letto)) grezzo = letto;
    } catch {
      return false; // JSON a metà scrittura: riprovo al prossimo giro
    }
  }
  const catalogo = bandiereValide(grezzo);
  let migrato = false;
  // Vecchio formato: CUSTOM_SLOVENIA → SLOVENIA (se il nuovo codice è libero).
  for (const b of catalogo) {
    if (!b.codice.startsWith("CUSTOM_")) continue;
    const nuovo = b.codice.slice(7);
    if (
      RE_CODICE_BANDIERA.test(nuovo) &&
      !catalogo.some((x) => x.codice === nuovo)
    ) {
      b.codice = nuovo;
      migrato = true;
    }
  }
  const usati = new Set(catalogo.map((b) => b.file.toLowerCase()));
  const codici = new Set(catalogo.map((b) => b.codice));
  let cambiato =
    catalogo.length !== grezzo.length ||
    migrato ||
    grezzo.some((b) => b && ("codice" in b || "sigla" in b));
  const cartella = cartellaBandiere();
  const files = fs.existsSync(cartella)
    ? fs
        .readdirSync(cartella, { withFileTypes: true })
        .filter((d) => d.isFile() && RE_FILE_BANDIERA.test(d.name))
        .map((d) => d.name)
        .sort((a, b) => a.localeCompare(b, "it"))
    : [];
  for (const file of files) {
    if (usati.has(file.toLowerCase())) continue;
    const base = path.parse(file).name;
    // Immagine messa da parte da una nazione che ora ne usa un'altra: non diventa una nuova bandiera.
    const proprio = base.replace(/_\d+$/, "").toLowerCase();
    if (catalogo.some((b) => nomeCartella(b.nome).toLowerCase() === proprio))
      continue;
    let codice = codiceDaNome(base);
    for (let n = 2; codici.has(codice); n++) codice = `${codice}_${n}`;
    codici.add(codice);
    catalogo.push({ codice, nome: base.replace(/[_-]+/g, " ").trim(), file });
    cambiato = true;
  }
  if (!cambiato) return false;
  fs.mkdirSync(path.dirname(FILE_BANDIERE_PERSONALIZZATE), { recursive: true });
  const temp = `${FILE_BANDIERE_PERSONALIZZATE}.tmp-${process.pid}`;
  fs.writeFileSync(
    temp,
    `${JSON.stringify(senzaCodice(catalogo), null, 2)}\n`,
    "utf8",
  );
  fs.renameSync(temp, FILE_BANDIERE_PERSONALIZZATE);
  return true;
};

// Dove sta l'immagine: sempre Img/Icons/Bandiere/<file>.
const immagineBandiera = (codice) => {
  const bandiera = paesePersonalizzato(codice);
  if (!bandiera) throw new Error(`Bandiera non riconosciuta: ${codice}.`);
  const rel = `${CARTELLA_BANDIERE}/${bandiera.file}`;
  return { rel, url: "/" + rel.replace(/^Img\//, "Img/") };
};
const elencoPaesi = () =>
  leggiBandierePersonalizzate().map((p) => {
    const { rel, url } = immagineBandiera(p.codice);
    let versione = 0;
    try {
      versione = Math.round(fs.statSync(path.join(RADICE, rel)).mtimeMs);
    } catch {
      /* file mancante: l'interfaccia lo segnala */
    }
    return {
      ...p,
      bandiera: "🏳️",
      src: versione ? `${url}?v=${versione}` : url,
      mancante: !versione,
      personalizzata: true,
    };
  });
const nomePaese = (codice) => paesePersonalizzato(codice)?.nome || codice;

// I testi finiscono in HTML già esistente: conserva apostrofi e & in modo sicuro.
const esc = (s) =>
  String(s).replace(
    /[&<>\"']/g,
    (c) =>
      ({ "&": "&amp;", "<": "&lt;", ">": "&gt;", '"': "&quot;", "'": "&#39;" })[
        c
      ],
  );
const unesc = (s) =>
  String(s)
    .replace(/<[^>]*>/g, " ")
    .replace(/&quot;/g, '\"')
    .replace(/&#39;/g, "'")
    .replace(/&gt;/g, ">")
    .replace(/&lt;/g, "<")
    .replace(/&amp;/g, "&")
    .replace(/\s+/g, " ")
    .trim();

const validaLink = (url) => /^https?:\/\/[^\s"<>]+$/i.test(url);

// Un segnaposto scritto a mano ({slovenia}, {Slovenia}, {San Marino}, {AT}) → la bandiera del catalogo.
// Si riconosce dal codice, dal nome, dal nome del file o dalla sigla (es. "sigla": "AT"), senza badare
// a maiuscole, accenti e spazi. Prima vince sempre il codice esatto.
const chiaveBandiera = (testo) =>
  String(testo || "")
    .normalize("NFD")
    .replace(/[\u0300-\u036f]/g, "")
    .toUpperCase()
    .replace(/[^A-Z0-9]+/g, "_")
    .replace(/^_+|_+$/g, "");
const bandieraDaSegnaposto = (testo) => {
  const k = chiaveBandiera(testo);
  if (!k) return undefined;
  const catalogo = leggiBandierePersonalizzate();
  return (
    catalogo.find((b) => b.codice === k) ||
    catalogo.find(
      (b) =>
        chiaveBandiera(b.nome) === k ||
        chiaveBandiera(path.parse(b.file).name) === k ||
        (b.sigla && chiaveBandiera(b.sigla) === k),
    )
  );
};
