// bici-categorie.js — creare, modificare ed eliminare le categorie.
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
