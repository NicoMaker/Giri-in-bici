// bici-categorie.js — continua bici.js.
const aggiungiIntestazioniBici = (d) => {
  d = d || {};
  const dati = biciLeggi();
  const c = biciCategoriaDa(dati, d.categoria);
  const files = Array.isArray(d.files) ? d.files : [];
  const presenti = (Array.isArray(d.urls) ? d.urls : []).map(biciUrlPresente);
  if (!files.length && !presenti.length)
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
  for (const url of presenti)
    if (!dati.intestazioni[c.id].includes(url)) {
      dati.intestazioni[c.id].push(url);
      aggiunte += 1;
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

// Un'immagine già presente in img/Bici, da usare così com'è.
const biciUrlPresente = (url) => {
  const u = String(url || "");
  if (!biciUrlValido(u) || !fs.existsSync(assoluto(biciPercorso(u))))
    throw new Error("Immagine non trovata in img/Bici.");
  return u;
};
// Cambia un'immagine d'intestazione restando al suo posto: con una già presente (d.nuovoUrl,
// nessun file creato) oppure con una nuova (d.file, e la vecchia si toglie se non serve più).
const cambiaIntestazioneBici = (d) => {
  d = d || {};
  const dati = biciLeggi();
  const c = biciCategoriaDa(dati, d.categoria);
  const lista = dati.intestazioni[c.id];
  const i = lista.indexOf(String(d.url || ""));
  if (i < 0) throw new Error("Immagine non trovata in questa categoria.");
  const vecchia = lista[i];
  const modifiche = new Map();
  const nuova = d.file
    ? biciPrevediFile(
        `${CARTELLA_IMG_BICI}/Intestazione/AI/${c.cartella}`,
        d.file.nome,
        biciDecodificaFile(d.file),
        modifiche,
      )
    : biciUrlPresente(d.nuovoUrl);
  if (nuova === vecchia) return { ok: true, messaggio: "È già quella in uso." };
  if (lista.includes(nuova))
    throw new Error("Questa immagine è già nella categoria.");
  lista[i] = nuova;
  biciScrivi(dati, modifiche);
  if (d.file) biciEliminaOrfane([vecchia], dati);
  return { ok: true, messaggio: `Immagine di "${c.etichetta}" cambiata.` };
};
