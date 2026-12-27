// bici/salvataggio.js — continua catalogo.js.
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
  // la vecchia si toglie solo se l'hai sostituita caricandone una nuova
  const tolte =
    d.file && vecchia && vecchia.immagine !== finale.immagine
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
  if (d.url) dati.intestazioni.home = biciUrlPresente(d.url);
  else if (d.file)
    dati.intestazioni.home = biciPrevediFile(
      `${CARTELLA_IMG_BICI}/Intestazione`,
      "madonnina_Bici",
      biciDecodificaFile(d.file),
      modifiche,
    );
  biciScrivi(dati, modifiche);
  if (d.file && vecchia && vecchia !== dati.intestazioni.home)
    biciEliminaOrfane([vecchia], dati);
  return {
    ok: true,
    messaggio:
      d.file || d.url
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
