// ---------- cambiare nome e cartella a una qualsiasi immagine di Img/ ----------
// L'estensione resta la stessa; il file viene spostato e i riferimenti nel sito (anche l'avatar in
// Users.json e le icone delle stagioni) vengono aggiornati nella stessa transazione.
// Le bandiere si rinominano dalla loro sezione.

// Cartelle che il sito legge per nome: da qui un'immagine si può rinominare ma non spostare.
const CARTELLA_ICONE_STAGIONI = "Img/Icons/Stagioni";
const CARTELLA_ICONE_ANNI = "Img/Statistiche/Anni";

// "Img/Sito/Nuova" (o "Sito/Nuova") -> percorso pulito. Se una cartella esiste già con maiuscole
// diverse si usa quella: su Linux (sito online) le maiuscole contano.
const cartellaDestinazione = (testo) => {
  const pezzi = String(testo)
    .trim()
    .replace(/\\/g, "/")
    .split("/")
    .filter(Boolean);
  if (pezzi[0] && pezzi[0].toLowerCase() === "img") pezzi.shift();
  let cartella = "Img";
  for (const pezzo of pezzi) {
    if (!/^[\p{L}\p{N}_ -]+(\.[\p{L}\p{N}_ -]+)*$/u.test(pezzo))
      throw new Error(
        "Cartella non valida: usa lettere, numeri, spazi, - e _.",
      );
    const presenti = fs.existsSync(assoluto(cartella))
      ? fs.readdirSync(assoluto(cartella))
      : [];
    const uguale = presenti.includes(pezzo)
      ? pezzo
      : presenti.find((n) => n.toLowerCase() === pezzo.toLowerCase());
    cartella = `${cartella}/${uguale || pezzo}`;
  }
  return cartella;
};

const rinominaImmagine = (d) => {
  d = d || {};
  const file = String(d.rel || "").replace(/^Img\//, "");
  if (!tutteLeImmagini().immagini.some((i) => i.file === file))
    throw new Error("Immagine non trovata.");
  const rel = `Img/${file}`;
  if (path.posix.dirname(rel) === CARTELLA_BANDIERE)
    throw new Error(
      "Il nome di una bandiera non si può cambiare qui: usa la sezione Bandiere.",
    );
  const vecchio = path.posix.parse(rel);
  if (vecchio.dir === CARTELLA_ICONE_ANNI && /^\d{4}$/.test(vecchio.name))
    throw new Error(
      "Il nome di questa icona è l'anno e serve alla pagina: non si può cambiare.",
    );
  let base = String(d.nome || "").trim() || vecchio.name;
  if (base.toLowerCase().endsWith(vecchio.ext.toLowerCase()))
    base = base.slice(0, -vecchio.ext.length);
  if (!/^[\p{L}\p{N}_ -]+(\.[\p{L}\p{N}_ -]+)*$/u.test(base))
    throw new Error("Nome non valido: usa lettere, numeri, spazi, trattini.");
  const cartella = String(d.cartella || "").trim()
    ? cartellaDestinazione(d.cartella)
    : vecchio.dir;
  if (cartella !== vecchio.dir) {
    if ([CARTELLA_AVATAR, CARTELLA_ICONE_STAGIONI].includes(vecchio.dir))
      throw new Error(
        `Le immagini di ${vecchio.dir} si possono solo rinominare: il sito le cerca in quella cartella.`,
      );
    if ([CARTELLA_BANDIERE, CARTELLA_ICONE_ANNI].includes(cartella))
      throw new Error(
        `In ${cartella} si aggiungono immagini solo dalla loro sezione.`,
      );
    // bici.json accetta solo immagini sotto Img/Bici
    if (
      biciRiferimenti(biciLeggi()).has(`/${rel}`) &&
      !`${cartella}/`.startsWith(`${CARTELLA_IMG_BICI}/`)
    )
      throw new Error(
        "Questa immagine è usata nella pagina Bici: puoi spostarla solo dentro Img/Bici.",
      );
  }
  const nuovaRel = `${cartella}/${base}${vecchio.ext}`;
  if (nuovaRel === rel)
    return { ok: true, rel, messaggio: "Nome e percorso invariati." };
  if (fs.existsSync(assoluto(nuovaRel)))
    throw new Error(`Esiste già ${nuovaRel}: scegli un altro nome.`);
  const modifiche = new Map([[nuovaRel, fs.readFileSync(assoluto(rel))]]);
  immRiscriviRiferimenti(rel, nuovaRel, modifiche);
  const nuovoFile = `${base}${vecchio.ext}`;
  if (vecchio.dir === CARTELLA_AVATAR) {
    const dati = jsonInModifiche(modifiche, FILE_UTENTI);
    for (const u of dati.users || [])
      if (u.avatar === vecchio.base) u.avatar = nuovoFile;
    modifiche.set(FILE_UTENTI, formattaJson(dati));
  }
  // le icone delle stagioni sono scritte nei JSON col solo nome del file
  if (vecchio.dir === CARTELLA_ICONE_STAGIONI)
    for (const f of immTesti().filter((t) => t.endsWith(".json"))) {
      const testo = modifiche.has(f)
        ? modifiche.get(f)
        : fs.readFileSync(assoluto(f), "utf8");
      const nuovo = testo.replace(
        new RegExp(
          `("(?:icon|image)"\\s*:\\s*)"${escRegExp(vecchio.base)}"`,
          "g",
        ),
        (_, chiave) => `${chiave}"${nuovoFile}"`,
      );
      if (nuovo !== testo) modifiche.set(f, nuovo);
    }
  scriviTransazione(modifiche);
  fs.rmSync(assoluto(rel), { force: true });
  return {
    ok: true,
    rel: nuovaRel,
    messaggio: `Ora è in ${nuovaRel} e i percorsi nel sito sono aggiornati.`,
  };
};

Object.assign(module.exports, { rinominaImmagine });

// ---------- usare un'immagine già presente al posto di un'altra ----------
// Nessun file viene creato, copiato o cancellato: cambiano solo i riferimenti nel sito,
// che da `rel` passano a `con` (stessa cartella). La vecchia immagine resta disponibile.
const usaImmaginePresente = (d) => {
  d = d || {};
  const tutte = new Set(tutteLeImmagini().immagini.map((i) => `Img/${i.file}`));
  const rel = String(d.rel || "");
  const con = String(d.con || "");
  if (!tutte.has(rel) || !tutte.has(con))
    throw new Error("Immagine non trovata.");
  const cartella = path.posix.dirname(rel);
  if (path.posix.dirname(con) !== cartella)
    throw new Error(`Scegli un'immagine della stessa cartella (${cartella}).`);
  if (cartella === CARTELLA_BANDIERE)
    throw new Error("Le bandiere si gestiscono dalla sezione Bandiere.");
  if (rel === con) return { ok: true, messaggio: "È già quella in uso." };
  const modifiche = new Map();
  immRiscriviRiferimenti(rel, con, modifiche);
  if (cartella === CARTELLA_AVATAR) {
    const prima = path.posix.basename(rel);
    const dati = jsonInModifiche(modifiche, FILE_UTENTI);
    let cambiati = 0;
    for (const u of dati.users || [])
      if (u.avatar === prima) {
        u.avatar = path.posix.basename(con);
        cambiati += 1;
      }
    if (cambiati) modifiche.set(FILE_UTENTI, formattaJson(dati));
  }
  if (!modifiche.size)
    throw new Error(
      `${rel} non è usata in nessuna pagina: non c'è nulla da collegare a ${con}.`,
    );
  scriviTransazione(modifiche);
  return {
    ok: true,
    messaggio: `Ora il sito usa ${con} (nessuna copia; ${rel} resta nella cartella).`,
  };
};

Object.assign(module.exports, { usaImmaginePresente });

// ---------- cartelle di Img: elenco, creazione e cambio nome ----------
// Queste il sito o il gestionale le cercano per nome: non si possono rinominare.
const cartelleFisse = () => {
  const fisse = [
    "Img",
    "Img/About_US",
    "Img/Bici",
    "Img/Bici/Intestazione",
    "Img/Bici/Intestazione/AI",
    "Img/Copertine",
    "Img/Icons",
    "Img/Sito",
    "Img/Sito/Loghi",
    "Img/Stagioni",
    "Img/Statistiche",
    CARTELLA_BANDIERE,
    CARTELLA_ICONE_STAGIONI,
    CARTELLA_ICONE_ANNI,
  ];
  // le cartelle delle categorie di bici sono scritte in bici.json
  for (const c of biciLeggi().categorie)
    fisse.push(
      `${CARTELLA_IMG_BICI}/${c.cartella}`,
      `${CARTELLA_IMG_BICI}/Intestazione/AI/${c.cartella}`,
    );
  return new Set(fisse);
};
const cartellaBloccata = (cartella, fisse) =>
  fisse.has(cartella) || cartella.startsWith("Img/Stagioni/");

const elencoCartelle = () => {
  const fisse = cartelleFisse();
  const cartelle = [];
  const visita = (percorso) => {
    cartelle.push({ percorso, bloccata: cartellaBloccata(percorso, fisse) });
    for (const v of fs.readdirSync(assoluto(percorso), { withFileTypes: true }))
      if (v.isDirectory() && !v.name.startsWith("."))
        visita(`${percorso}/${v.name}`);
  };
  visita("Img");
  cartelle.sort((a, b) => a.percorso.localeCompare(b.percorso, "it"));
  return { ok: true, cartelle };
};

const creaCartella = (d) => {
  const cartella = cartellaDestinazione((d || {}).cartella || "");
  if (fs.existsSync(assoluto(cartella)))
    throw new Error(`La cartella ${cartella} esiste già.`);
  fs.mkdirSync(assoluto(cartella), { recursive: true });
  return { ok: true, messaggio: `Cartella ${cartella} creata.` };
};

const rinominaCartella = (d) => {
  d = d || {};
  const trovata = elencoCartelle().cartelle.find(
    (c) => c.percorso === d.cartella,
  );
  if (!trovata) throw new Error("Cartella non trovata.");
  if (trovata.bloccata)
    throw new Error(
      "Questa cartella serve al sito con questo nome: non si può rinominare.",
    );
  const vecchia = trovata.percorso;
  const nome = String(d.nome || "").trim();
  if (!/^[\p{L}\p{N}_ -]+(\.[\p{L}\p{N}_ -]+)*$/u.test(nome))
    throw new Error("Nome non valido: usa lettere, numeri, spazi, - e _.");
  const nuova = `${path.posix.dirname(vecchia)}/${nome}`;
  if (nuova === vecchia) return { ok: true, messaggio: "Nome invariato." };
  // cambiare solo le maiuscole è permesso
  if (
    nuova.toLowerCase() !== vecchia.toLowerCase() &&
    fs.existsSync(assoluto(nuova))
  )
    throw new Error(`Esiste già ${nuova}: scegli un altro nome.`);
  const modifiche = new Map();
  for (const { file } of tutteLeImmagini().immagini) {
    const rel = `Img/${file}`;
    if (rel.startsWith(`${vecchia}/`))
      immRiscriviRiferimenti(rel, nuova + rel.slice(vecchia.length), modifiche);
  }
  fs.renameSync(assoluto(vecchia), assoluto(nuova));
  try {
    if (modifiche.size) scriviTransazione(modifiche);
  } catch (errore) {
    fs.renameSync(assoluto(nuova), assoluto(vecchia));
    throw errore;
  }
  return {
    ok: true,
    messaggio: `Ora la cartella è ${nuova} e i percorsi nel sito sono aggiornati.`,
  };
};

Object.assign(module.exports, {
  elencoCartelle,
  creaCartella,
  rinominaCartella,
});
