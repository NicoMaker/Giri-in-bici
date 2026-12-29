const eliminaPeriodo = ({ stagione, periodo }) => {
  const s = STAGIONI[String(stagione || "")];
  if (!s || !/^\d{4}(?:-\d{4})?$/.test(String(periodo || "")))
    throw new Error("Stagione o periodo non valido.");
  const changes = new Map();
  const config = stagioneConfig(changes, stagione);
  const { generale, statistiche, voce } = config;
  const giroFile = generale.subPeriods[periodo];
  if (!giroFile || !fs.existsSync(assoluto(giroFile)))
    throw new Error("Periodo non trovato.");
  const periodi = Object.keys(generale.subPeriods);
  if (periodi.length <= 1)
    throw new Error(
      "Non puoi eliminare l'ultimo periodo: crea prima un altro periodo per mantenere la stagione utilizzabile.",
    );
  const giri = leggi(giroFile);
  for (const giro of giri) {
    const d = dataSalvata(giro);
    if (!d)
      throw new Error(
        `Non posso aggiornare le statistiche: data non valida nel file ${giroFile}.`,
      );
    aggiornaStatistica(
      changes,
      annoPeriodo(stagione, periodo, d.mese),
      d.mese,
      -Number(giro.distance || 0),
      -1,
    );
  }
  const indiceColore = periodi.indexOf(periodo);
  delete generale.subPeriods[periodo];
  generale.colors = generale.colors || [];
  generale.colors.splice(indiceColore, 1);
  delete voce.subPeriods[periodo];
  changes.set(config.file, formattaJson(generale));
  changes.set(PERCORSO_STAGIONI_JSON, formattaJson(statistiche));
  const pagina = `${s.cartella}/${periodo}.html`;
  const cartellaImmagini = path.join(
    path.basename(
      fs.existsSync(assoluto("Img")) ? assoluto("Img") : assoluto("Img"),
    ),
    "Stagioni",
    s.cartella,
    periodo,
  );
  const immaginiAssoluto = assoluto(cartellaImmagini);
  const backup = new Map();
  const raccogliBackup = (p) => {
    if (!fs.existsSync(p)) return;
    const stat = fs.lstatSync(p);
    if (stat.isSymbolicLink())
      throw new Error(
        "Eliminazione bloccata: la destinazione contiene un collegamento simbolico.",
      );
    if (stat.isDirectory()) {
      for (const nome of fs.readdirSync(p)) raccogliBackup(path.join(p, nome));
      backup.set(p, null);
    } else backup.set(p, fs.readFileSync(p));
  };
  const destinazioni = [
    assoluto(giroFile),
    assoluto(pagina),
    assoluto(`json/${s.cartella}/Foto/${periodo}.json`),
    immaginiAssoluto,
  ];
  destinazioni.forEach(raccogliBackup);
  const fileOriginali = new Map(
    [...changes.keys()].map((rel) => [
      rel,
      fs.existsSync(assoluto(rel)) ? fs.readFileSync(assoluto(rel)) : null,
    ]),
  );
  try {
    scriviTransazione(changes);
    for (const destinazione of destinazioni)
      fs.rmSync(destinazione, { recursive: true, force: true });
  } catch (e) {
    for (const [rel, bytes] of fileOriginali) {
      const file = assoluto(rel);
      if (bytes === null) fs.rmSync(file, { force: true });
      else {
        fs.mkdirSync(path.dirname(file), { recursive: true });
        fs.writeFileSync(file, bytes);
      }
    }
    for (const [destinazione, bytes] of backup) {
      if (bytes === null) fs.mkdirSync(destinazione, { recursive: true });
      else {
        fs.mkdirSync(path.dirname(destinazione), { recursive: true });
        fs.writeFileSync(destinazione, bytes);
      }
    }
    throw e;
  }
  return {
    ok: true,
    messaggio: `${s.testo} ${periodo} eliminato: rimossi pagina, JSON, foto e statistiche aggiornate (${giri.length} giri).`,
  };
};

// ---------- utenti (json/About_US/Users.json) ----------
const FILE_UTENTI = "json/About_US/Users.json";
const leggiUtenti = () => leggi(FILE_UTENTI).users || [];
// Per ogni utente indico se il file dell'avatar esiste davvero e da dove si vede (/Img/About_US/...).
const CARTELLA_AVATAR = "Img/About_US";
