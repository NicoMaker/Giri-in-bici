// Sezione BICI: json/Bici/bici.json + immagini in img/Bici/.
// Si gestiscono da qui: le bici (crea, modifica, elimina, con la loro foto), la foto e la frase
// della schermata iniziale, le categorie (Mountain bike, Bici da corsa, ...) e le immagini
// d'intestazione di ogni categoria. Ogni scrittura (JSON + immagini) passa da scriviTransazione:
// o riesce tutta o non cambia niente.
// Nota: questo file fa parte dello stesso modulo di archivio-giri.js, quindi i nomi
// sono tutti con prefisso "bici" per non scontrarsi con gli altri file.
const FILE_BICI = "json/Bici/bici.json";
const CARTELLA_IMG_BICI = "img/Bici";
const MAX_IMMAGINE_BICI = 15 * 1024 * 1024;
const BICI_ICONE = [
  "bici",
  "montagna",
  "velocita",
  "santuario",
  "classifica",
  "mappa",
  "calendario",
  "primavera",
  "estate",
  "inverno",
];
const BICI_CATEGORIE_DEFAULT = [
  { id: "mtb", etichetta: "Mountain bike", icona: "montagna", cartella: "MTB" },
  {
    id: "corsa",
    etichetta: "Bici da corsa",
    icona: "velocita",
    cartella: "Corsa",
  },
];
const BICI_LUNGHEZZA_INTRO = 400;

const biciCartellaDefault = (c) =>
  c.id === "mtb"
    ? "MTB"
    : c.id === "corsa"
      ? "Corsa"
      : nomeCartella(c.etichetta || c.id) || "Altre";

// ---------- lettura ----------
const biciLeggi = () => {
  let dati = {};
  if (fs.existsSync(assoluto(FILE_BICI)))
    dati = JSON.parse(fs.readFileSync(assoluto(FILE_BICI), "utf8"));
  if (!dati || typeof dati !== "object" || Array.isArray(dati)) dati = {};
  dati.intestazioni =
    dati.intestazioni && typeof dati.intestazioni === "object"
      ? dati.intestazioni
      : {};
  dati.bici = Array.isArray(dati.bici) ? dati.bici : [];
  const categorie =
    Array.isArray(dati.categorie) && dati.categorie.length
      ? dati.categorie.map((c) => ({ ...c }))
      : BICI_CATEGORIE_DEFAULT.map((c) => ({ ...c }));
  for (const b of dati.bici)
    if (b.tipo && !categorie.some((c) => c.id === b.tipo))
      categorie.push({ id: b.tipo, etichetta: b.tipo, icona: "bici" });
  for (const c of categorie) {
    c.etichetta = c.etichetta || c.id;
    c.icona = BICI_ICONE.includes(c.icona) ? c.icona : "bici";
    c.cartella = c.cartella || biciCartellaDefault(c);
    if (!Array.isArray(dati.intestazioni[c.id])) dati.intestazioni[c.id] = [];
  }
  dati.categorie = categorie;
  dati.intro = typeof dati.intro === "string" ? dati.intro : "";
  dati.intestazioni.home =
    typeof dati.intestazioni.home === "string" ? dati.intestazioni.home : "";
  return dati;
};
// Ordine stabile delle chiavi nel file: categorie, intro, intestazioni (home per prima), bici.
const biciPerFile = (dati) => {
  const { categorie, intro, intestazioni, bici, ...altro } = dati;
  const { home, ...gallerie } = intestazioni;
  return {
    categorie: categorie.map((c) => ({
      id: c.id,
      etichetta: c.etichetta,
      icona: c.icona,
      cartella: c.cartella,
    })),
    intro,
    intestazioni: { home, ...gallerie },
    bici,
    ...altro,
  };
};
const biciScrivi = (dati, modifiche = new Map()) => {
  modifiche.set(FILE_BICI, formattaJson(biciPerFile(dati)));
  scriviTransazione(modifiche);
};

// ---------- immagini ----------
const biciUrlValido = (url) => {
  const u = String(url || "");
  return (
    /^\/img\/Bici\/[^\0]+\.(?:png|jpe?g|webp|gif)$/i.test(u) &&
    !u.split("/").includes("..")
  );
};
const biciPercorso = (url) => `img/${String(url).slice("/img/".length)}`;
const biciUrl = (rel) => `/img/${rel.slice("img/".length)}`;
const biciRiferimenti = (dati) => {
  const r = new Map();
  const aggiungi = (u) => {
    if (u) r.set(u, (r.get(u) || 0) + 1);
  };
  aggiungi(dati.intestazioni.home);
  for (const [k, v] of Object.entries(dati.intestazioni))
    if (k !== "home" && Array.isArray(v)) v.forEach(aggiungi);
  dati.bici.forEach((b) => aggiungi(b.immagine));
  return r;
};
const biciEstensione = (buffer) => {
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
  if (buffer.toString("ascii", 0, 4) === "GIF8") return "gif";
  throw new Error("Usa un'immagine PNG, JPG, WebP o GIF valida.");
};
