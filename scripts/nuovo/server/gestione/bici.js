// Sezione BICI: json/Bici/bici.json + immagini in Img/Bici/.
// Si gestiscono da qui: le bici (crea, modifica, elimina, con la loro foto), la foto e la frase
// della schermata iniziale, le categorie (Mountain bike, Bici da corsa, ...) e le immagini
// d'intestazione di ogni categoria. Ogni scrittura (JSON + immagini) passa da scriviTransazione:
// o riesce tutta o non cambia niente.
// Nota: questo file fa parte dello stesso modulo di archivio-giri.js, quindi i nomi
// sono tutti con prefisso "bici" per non scontrarsi con gli altri file.
const FILE_BICI = "json/Bici/bici.json";
const CARTELLA_IMG_BICI = "Img/Bici";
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
const biciPercorso = (url) => `Img/${String(url).slice("/img/".length)}`;
const biciUrl = (rel) => `/img/${rel.slice("Img/".length)}`;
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
const biciDecodificaFile = (f) => {
  if (!f || typeof f.base64 !== "string" || !f.base64)
    throw new Error("Immagine mancante: scegli un file.");
  const buffer = Buffer.from(f.base64, "base64");
  if (buffer.length < 12) throw new Error("L'immagine non è valida.");
  if (buffer.length > MAX_IMMAGINE_BICI)
    throw new Error("L'immagine è troppo grande: il limite è 15 MB.");
  return {
    buffer,
    estensione: biciEstensione(buffer),
    nome: String(f.nome || ""),
  };
};
// Decide dove va l'immagine (stessa cartella, senza sovrascrivere altro) e la mette tra le
// modifiche della transazione. Se in quella cartella c'è già un file identico lo riusa.
const biciPrevediFile = (cartellaRel, nomeBase, file, modifiche) => {
  const dir = assoluto(cartellaRel);
  if (fs.existsSync(dir))
    for (const n of fs.readdirSync(dir)) {
      const p = path.join(dir, n);
      if (
        fs.statSync(p).isFile() &&
        fs.statSync(p).size === file.buffer.length &&
        fs.readFileSync(p).equals(file.buffer)
      )
        return biciUrl(`${cartellaRel}/${n}`);
    }
  const base =
    nomeCartella(path.parse(nomeBase || file.nome || "").name) || "immagine";
  let nome = `${base}.${file.estensione}`;
  for (
    let n = 2;
    fs.existsSync(path.join(dir, nome)) ||
    modifiche.has(`${cartellaRel}/${nome}`);
    n++
  )
    nome = `${base}-${n}.${file.estensione}`;
  modifiche.set(`${cartellaRel}/${nome}`, file.buffer);
  return biciUrl(`${cartellaRel}/${nome}`);
};
// Dopo una scrittura riuscita: toglie dal disco le immagini che non sono più usate da niente.
const biciEliminaOrfane = (urls, dati) => {
  const usate = biciRiferimenti(dati);
  let eliminate = 0;
  for (const url of new Set(urls)) {
    if (!biciUrlValido(url) || usate.has(url)) continue;
    const file = assoluto(biciPercorso(url));
    if (fs.existsSync(file)) {
      fs.rmSync(file, { force: true });
      eliminate += 1;
      // se la cartella (sotto Img/Bici) è rimasta vuota la tolgo
      const cartella = path.dirname(file);
      if (
        cartella !== assoluto(CARTELLA_IMG_BICI) &&
        cartella.startsWith(assoluto(CARTELLA_IMG_BICI)) &&
        fs.readdirSync(cartella).length === 0
      )
        fs.rmdirSync(cartella);
    }
  }
  return eliminate;
};
const biciElencoFile = (rel = CARTELLA_IMG_BICI, trovati = []) => {
  const dir = assoluto(rel);
  if (!fs.existsSync(dir)) return trovati;
  for (const voce of fs.readdirSync(dir, { withFileTypes: true })) {
    if (voce.isDirectory()) biciElencoFile(`${rel}/${voce.name}`, trovati);
    else if (/\.(?:png|jpe?g|webp|gif)$/i.test(voce.name))
      trovati.push(biciUrl(`${rel}/${voce.name}`));
  }
  return trovati;
};

// ---------- validazioni ----------
const biciTesto = (v, etichetta, max) => {
  const t = String(v ?? "").trim();
  if (!t) throw new Error(`${etichetta} è obbligatorio.`);
  if (t.length > max || /[<>\u0000-\u001f]/.test(t))
    throw new Error(
      `${etichetta} non può superare ${max} caratteri né contenere < o >.`,
    );
  return t;
};
const biciNumero = (v, etichetta, min, max, intero = true) => {
  const n = Number(String(v ?? "").replace(",", "."));
  if (
    !Number.isFinite(n) ||
    (intero && !Number.isInteger(n)) ||
    n < min ||
    n > max
  )
    throw new Error(
      `${etichetta}: inserisci un numero ${intero ? "intero " : ""}tra ${min} e ${max}.`,
    );
  return n;
};

// ---------- elenco per il gestionale ----------
const elencoBici = () => {
  const dati = biciLeggi();
  const riferimenti = biciRiferimenti(dati);
  const esiste = (url) =>
    biciUrlValido(url) && fs.existsSync(assoluto(biciPercorso(url)));
  const immagine = (url) => ({
    url,
    esiste: esiste(url),
    usi: riferimenti.get(url) || 0,
  });
  return {
    ok: true,
    categorie: dati.categorie.map((c) => ({
      ...c,
      nBici: dati.bici.filter((b) => b.tipo === c.id).length,
    })),
    icone: BICI_ICONE,
    intro: dati.intro,
    home: immagine(dati.intestazioni.home),
    intestazioni: Object.fromEntries(
      dati.categorie.map((c) => [c.id, dati.intestazioni[c.id].map(immagine)]),
    ),
    bici: dati.bici.map((b) => ({ ...b, immagineEsiste: esiste(b.immagine) })),
    immaginiPresenti: biciElencoFile().map(immagine),
  };
};

// ---------- bici ----------
const salvaBici = (d) => {
  d = d || {};
  const dati = biciLeggi();
  const originale = String(d.originale || "").trim();
  let indice = -1;
  if (originale) {
    indice = dati.bici.findIndex((b) => b.nome === originale);
    if (indice < 0)
      throw new Error(`La bici "${originale}" non esiste più nell'elenco.`);
  }
  const nome = biciTesto(d.nome, "Il nome", 60);
  if (
    dati.bici.some(
      (b, i) =>
        i !== indice && String(b.nome).toLowerCase() === nome.toLowerCase(),
    )
  )
    throw new Error("Esiste già una bici con questo nome.");
  const categoria = dati.categorie.find((c) => c.id === d.tipo);
  if (!categoria) throw new Error("La categoria scelta non esiste.");
  const nuova = {
    nome,
    tipo: categoria.id,
    tipo_freni: biciTesto(d.tipo_freni, "Il tipo di freni", 40),
    materiale: biciTesto(d.materiale, "Il materiale", 40),
    misura_ruote: biciNumero(d.misura_ruote, "Misura ruote", 10, 40, false),
    avanti: biciNumero(d.avanti, "Corone davanti", 1, 5),
    dietro: biciNumero(d.dietro, "Pignoni dietro", 1, 15),
    anno: biciNumero(d.anno, "Anno", 1900, new Date().getFullYear() + 1),
  };
  const vecchia = indice >= 0 ? dati.bici[indice] : null;
  const modifiche = new Map();
  if (d.file) {
    nuova.immagine = biciPrevediFile(
      `${CARTELLA_IMG_BICI}/${categoria.cartella}`,
      nome,
      biciDecodificaFile(d.file),
      modifiche,
    );
  } else {
    const url = String(d.immagine || (vecchia && vecchia.immagine) || "");
    if (!biciUrlValido(url))
      throw new Error("Scegli o carica l'immagine della bici.");
    if (!fs.existsSync(assoluto(biciPercorso(url))))
      throw new Error(`L'immagine ${url} non esiste: caricane una nuova.`);
    nuova.immagine = url;
  }
  const finale = { ...nuova };
  if (vecchia)
    for (const [k, v] of Object.entries(vecchia))
      if (!(k in finale)) finale[k] = v;
  const prima = dati.bici.slice();
  if (indice >= 0) dati.bici[indice] = finale;
  else dati.bici.push(finale);
  try {
    biciScrivi(dati, modifiche);
  } catch (e) {
    dati.bici = prima;
    throw e;
  }
  const tolte =
    vecchia && vecchia.immagine !== finale.immagine
      ? biciEliminaOrfane([vecchia.immagine], dati)
      : 0;
  return {
    ok: true,
    nome,
    messaggio: `${indice >= 0 ? "Bici modificata" : "Bici aggiunta"}: ${nome}${tolte ? " (la vecchia immagine non usata è stata tolta)" : ""}.`,
  };
};
const eliminaBici = (d) => {
  const dati = biciLeggi();
  const nome = String((d && d.nome) || "");
  const indice = dati.bici.findIndex((b) => b.nome === nome);
  if (indice < 0)
    throw new Error(`La bici "${nome}" non esiste più nell'elenco.`);
  const [tolta] = dati.bici.splice(indice, 1);
  biciScrivi(dati);
  const immagine =
    d.eliminaImmagine === false ? 0 : biciEliminaOrfane([tolta.immagine], dati);
  return {
    ok: true,
    messaggio: `Bici eliminata: ${nome}${immagine ? " e la sua immagine" : ""}.`,
  };
};

// ---------- schermata iniziale: frase e immagine ----------
const impostaIntroBici = (d) => {
  d = d || {};
  const dati = biciLeggi();
  const intro = String(d.intro ?? dati.intro).trim();
  if (intro.length > BICI_LUNGHEZZA_INTRO)
    throw new Error(
      `La frase non può superare ${BICI_LUNGHEZZA_INTRO} caratteri.`,
    );
  const vecchia = dati.intestazioni.home;
  const modifiche = new Map();
  dati.intro = intro;
  if (d.file)
    dati.intestazioni.home = biciPrevediFile(
      `${CARTELLA_IMG_BICI}/Intestazione`,
      "madonnina_Bici",
      biciDecodificaFile(d.file),
      modifiche,
    );
  biciScrivi(dati, modifiche);
  if (vecchia && vecchia !== dati.intestazioni.home)
    biciEliminaOrfane([vecchia], dati);
  return {
    ok: true,
    messaggio: d.file
      ? "Immagine e frase della schermata iniziale salvate."
      : "Frase della schermata iniziale salvata.",
  };
};

// ---------- immagini d'intestazione di una categoria ----------
const biciCategoriaDa = (dati, id) => {
  const c = dati.categorie.find((x) => x.id === String(id || ""));
  if (!c) throw new Error("La categoria scelta non esiste.");
  return c;
};
const aggiungiIntestazioniBici = (d) => {
  d = d || {};
  const dati = biciLeggi();
  const c = biciCategoriaDa(dati, d.categoria);
  const files = Array.isArray(d.files) ? d.files : [];
  if (!files.length)
    throw new Error("Seleziona almeno un'immagine da aggiungere.");
  const modifiche = new Map();
  let aggiunte = 0;
  for (const f of files) {
    const url = biciPrevediFile(
      `${CARTELLA_IMG_BICI}/Intestazione/AI/${c.cartella}`,
      f && f.nome,
      biciDecodificaFile(f),
      modifiche,
    );
    if (!dati.intestazioni[c.id].includes(url)) {
      dati.intestazioni[c.id].push(url);
      aggiunte += 1;
    }
  }
  biciScrivi(dati, modifiche);
  return {
    ok: true,
    messaggio: aggiunte
      ? `${aggiunte === 1 ? "Immagine aggiunta" : `${aggiunte} immagini aggiunte`} a "${c.etichetta}".`
      : `Le immagini erano già in "${c.etichetta}".`,
  };
};
const rimuoviIntestazioneBici = (d) => {
  d = d || {};
  const dati = biciLeggi();
  const c = biciCategoriaDa(dati, d.categoria);
  const lista = dati.intestazioni[c.id];
  const i = lista.indexOf(String(d.url || ""));
  if (i < 0) throw new Error("Immagine non trovata in questa categoria.");
  const [url] = lista.splice(i, 1);
  biciScrivi(dati);
  const tolte = d.eliminaFile ? biciEliminaOrfane([url], dati) : 0;
  return {
    ok: true,
    messaggio: tolte
      ? "Immagine tolta dalla categoria ed eliminata dal disco."
      : "Immagine tolta dalla categoria (il file resta nella cartella).",
  };
};
const spostaIntestazioneBici = (d) => {
  d = d || {};
  const dati = biciLeggi();
  const c = biciCategoriaDa(dati, d.categoria);
  const lista = dati.intestazioni[c.id];
  const i = lista.indexOf(String(d.url || ""));
  const j = i + (Number(d.direzione) < 0 ? -1 : 1);
  if (i < 0) throw new Error("Immagine non trovata in questa categoria.");
  if (j < 0 || j >= lista.length) return { ok: true, messaggio: "" };
  [lista[i], lista[j]] = [lista[j], lista[i]];
  biciScrivi(dati);
  return { ok: true, messaggio: "" };
};

// ---------- categorie ----------
const salvaCategoriaBici = (d) => {
  d = d || {};
  const dati = biciLeggi();
  const etichetta = biciTesto(d.etichetta, "Il nome della categoria", 40);
  const icona = BICI_ICONE.includes(d.icona) ? d.icona : "bici";
  const id = String(d.id || "").trim();
  if (
    dati.categorie.some(
      (c) =>
        c.id !== id && c.etichetta.toLowerCase() === etichetta.toLowerCase(),
    )
  )
    throw new Error("Esiste già una categoria con questo nome.");
  if (id) {
    const c = biciCategoriaDa(dati, id);
    c.etichetta = etichetta;
    c.icona = icona;
    biciScrivi(dati);
    return { ok: true, id, messaggio: `Categoria "${etichetta}" modificata.` };
  }
  const base = nomeCartella(etichetta);
  const nuovoId = base.toLowerCase();
  if (!base || !nuovoId || nuovoId === "home")
    throw new Error(
      "Il nome scelto non può diventare un nome valido: cambialo.",
    );
  if (
    dati.categorie.some(
      (c) =>
        c.id === nuovoId || c.cartella.toLowerCase() === base.toLowerCase(),
    )
  )
    throw new Error("Esiste già una categoria con questo nome.");
  dati.categorie.push({ id: nuovoId, etichetta, icona, cartella: base });
  dati.intestazioni[nuovoId] = [];
  biciScrivi(dati);
  return {
    ok: true,
    id: nuovoId,
    messaggio: `Categoria "${etichetta}" creata: ora la scegli quando aggiungi una bici.`,
  };
};
const eliminaCategoriaBici = (d) => {
  d = d || {};
  const dati = biciLeggi();
  const c = biciCategoriaDa(dati, d.id);
  const usate = dati.bici.filter((b) => b.tipo === c.id);
  if (usate.length)
    throw new Error(
      `La categoria "${c.etichetta}" è usata da ${usate.length} ${usate.length === 1 ? "bici" : "bici"}: sposta o elimina prima ${usate.length === 1 ? "quella bici" : "quelle bici"}.`,
    );
  if (dati.categorie.length <= 1)
    throw new Error("Non puoi eliminare l'ultima categoria.");
  const immagini = dati.intestazioni[c.id] || [];
  dati.categorie = dati.categorie.filter((x) => x.id !== c.id);
  delete dati.intestazioni[c.id];
  biciScrivi(dati);
  const tolte = d.eliminaImmagini ? biciEliminaOrfane(immagini, dati) : 0;
  return {
    ok: true,
    messaggio: `Categoria "${c.etichetta}" eliminata${tolte ? ` con ${tolte} ${tolte === 1 ? "immagine" : "immagini"}` : ""}.`,
  };
};

Object.assign(module.exports, {
  elencoBici,
  salvaBici,
  eliminaBici,
  impostaIntroBici,
  aggiungiIntestazioniBici,
  rimuoviIntestazioneBici,
  spostaIntestazioneBici,
  salvaCategoriaBici,
  eliminaCategoriaBici,
});
