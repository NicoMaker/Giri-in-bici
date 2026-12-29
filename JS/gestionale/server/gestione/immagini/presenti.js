// ---------- immagini già presenti nelle cartelle ----------
// Per ogni cartella di immagini (avatar, bandiere, foto dei periodi) si può:
//  • vedere cosa c'è già e sceglierlo senza crearne una copia;
//  • caricare un file: se identico a uno già presente nella stessa cartella non si crea nulla;
//  • eliminare un'immagine (con i controlli su dove è usata).
const crypto = require("crypto");

const ESTENSIONI_IMMAGINE = /\.(?:png|jpe?g|webp|gif|svg)$/i;
const impronta = (buffer) =>
  crypto.createHash("sha1").update(buffer).digest("hex");
const ordineNomi = (a, b) =>
  a.localeCompare(b, "it", { numeric: true, sensitivity: "base" });

// Nome di un file dentro una cartella: niente percorsi, niente file nascosti.
const nomeFileImmagine = (nome, estensioni = ESTENSIONI_IMMAGINE) => {
  const t = String(nome || "");
  if (
    !t ||
    t !== path.basename(t) ||
    t.startsWith(".") ||
    /[\\/\u0000-\u001f]/.test(t) ||
    !estensioni.test(t)
  )
    throw new Error("Nome del file immagine non valido.");
  return t;
};
const cartellaImmagini = () => (fs.existsSync(assoluto("Img")) ? "Img" : "Img");

// File immagine di una cartella (percorso relativo alla radice), in ordine naturale.
const elencaImmaginiCartella = (
  cartellaRel,
  estensioni = ESTENSIONI_IMMAGINE,
) => {
  const cartella = assoluto(cartellaRel);
  if (!fs.existsSync(cartella)) return [];
  return fs
    .readdirSync(cartella, { withFileTypes: true })
    .filter(
      (d) => d.isFile() && !d.name.startsWith(".") && estensioni.test(d.name),
    )
    .map((d) => d.name)
    .sort(ordineNomi);
};

// Cerca nella cartella un file con gli stessi identici byte (prima per dimensione, poi per impronta).
const trovaImmagineIdentica = (
  cartellaRel,
  buffer,
  estensioni = ESTENSIONI_IMMAGINE,
) => {
  const cartella = assoluto(cartellaRel);
  let hash = null;
  for (const nome of elencaImmaginiCartella(cartellaRel, estensioni)) {
    const file = path.join(cartella, nome);
    if (fs.statSync(file).size !== buffer.length) continue;
    hash = hash || impronta(buffer);
    if (impronta(fs.readFileSync(file)) === hash) return nome;
  }
  return null;
};

// ---------- avatar (Img/About_US) ----------
const utentiCheUsanoAvatar = (file, tranne) =>
  leggiUtenti()
    .filter((u) => u.avatar === file && u.username !== tranne)
    .map((u) => u.username);

const avatarPresenti = () =>
  elencaImmaginiCartella(CARTELLA_AVATAR).map((file) => {
    const v = Math.round(
      fs.statSync(assoluto(`${CARTELLA_AVATAR}/${file}`)).mtimeMs,
    );
    return {
      file,
      src: `/Img/About_US/${encodeURIComponent(file)}?v=${v}`,
      usatoDa: utentiCheUsanoAvatar(file),
    };
  });

// Elimina l'immagine di un avatar. Se la usa solo l'utente che stai modificando (`tranne`)
// gli tolgo il riferimento; se la usa qualcun altro mi fermo, così nessuno resta con un'immagine rotta.
const eliminaAvatarFile = ({ file, tranne }) => {
  const nome = nomeFileImmagine(file);
  const percorso = assoluto(`${CARTELLA_AVATAR}/${nome}`);
  if (!fs.existsSync(percorso)) throw new Error("L'immagine non esiste più.");
  const altri = utentiCheUsanoAvatar(nome, tranne);
  if (altri.length)
    throw new Error(
      `L'immagine è usata da ${altri.map((u) => "@" + u).join(", ")}: cambiagli prima l'avatar, poi potrai eliminarla.`,
    );
  const dati = leggi(FILE_UTENTI);
  const modifiche = new Map();
  if ((dati.users || []).some((u) => u.avatar === nome)) {
    dati.users = dati.users.map((u) => {
      if (u.avatar !== nome) return u;
      const { avatar, ...resto } = u;
      return resto;
    });
    modifiche.set(FILE_UTENTI, formattaJson(dati));
  }
  const byte = fs.readFileSync(percorso);
  fs.rmSync(percorso, { force: true });
  try {
    if (modifiche.size) scriviTransazione(modifiche);
  } catch (errore) {
    fs.writeFileSync(percorso, byte);
    throw errore;
  }
  return {
    ok: true,
    messaggio: `Immagine ${nome} eliminata da ${CARTELLA_AVATAR}.`,
  };
};

// ---------- foto dei periodi (Img/Stagioni/<Stagione>/<periodo>) ----------
const FOTO_JPG = /\.jpe?g$/i;
const datiPeriodoFoto = (stagione, periodo) => {
  const s = STAGIONI[String(stagione || "")];
  if (!s || !/^\d{4}(?:-\d{4})?$/.test(String(periodo || "")))
    throw new Error("Stagione o periodo non valido.");
  const generale = leggi(`json/${s.cartella}/generale.json`);
  if (!generale.subPeriods || !generale.subPeriods[periodo])
    throw new Error("Periodo non trovato.");
  return {
    s,
    pagina: `${s.cartella}/${periodo}.html`,
    cartella: `${cartellaImmagini()}/Stagioni/${s.cartella}/${periodo}`,
    base: `/Img/Stagioni/${s.cartella}/${periodo}`,
  };
};
