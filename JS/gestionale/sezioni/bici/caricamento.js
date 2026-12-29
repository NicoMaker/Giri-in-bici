// bici/caricamento.js — continua stato.js.
const baNodoBici = (b) =>
  el(
    "article",
    { class: "ba-card" },
    baImmagine(
      { url: b.immagine, esiste: b.immagineEsiste },
      "ba-card-img",
      b.nome,
    ),
    el(
      "div",
      { class: "ba-card-corpo" },
      el("h3", { text: b.nome }),
      el("span", { class: "ba-tag", text: baEtichettaCategoria(b.tipo) }),
      el("p", {
        class: "ba-specifiche",
        text: `${b.tipo_freni} · ${b.materiale} · ruote ${b.misura_ruote}" · ${b.avanti}×${b.dietro} · ${b.anno}`,
      }),
      el(
        "div",
        { class: "azioni" },
        baBottone("edit", "Modifica", () => baApriBici(b)),
        baBottone("trash", "Elimina", () => baEliminaBici(b), "btn danger"),
      ),
      el(
        "div",
        { class: "azioni azioni-immagine" },
        baBottone("image", "Scegli presente", () => baImmagineBiciPresente(b)),
        baBottone("upload", "Carica nuova", () => baImmagineBiciNuova(b)),
        b.immagineEsiste
          ? baBottone("edit", "Nome e percorso", () => baRinomina(b.immagine))
          : null,
        b.immagineEsiste
          ? baBottone("edit", "Solo nome", () => baRinomina(b.immagine, true))
          : null,
      ),
    ),
  );
const baEliminaBici = async (b) => {
  if (
    !(await conferma(
      "Eliminare la bici?",
      `"${b.nome}" sparisce dal catalogo e la sua immagine viene eliminata (se non la usa nient'altro).`,
    ))
  )
    return;
  await chiama(
    "/api/gestione/bici/elimina",
    { nome: b.nome, eliminaImmagine: true },
    baCarica,
  );
};

// ---------- caricamento e ridisegno ----------
const baDisegna = () => {
  const filtro = $("#ba-filtro-cat");
  const scelta = filtro.value;
  filtro.replaceChildren(
    el("option", { value: "", text: "Tutte le categorie" }),
    ...baDati.categorie.map((c) =>
      el("option", { value: c.id, text: c.etichetta }),
    ),
  );
  filtro.value = baDati.categorie.some((c) => c.id === scelta) ? scelta : "";
  baDisegnaHome();
  baDisegnaCategorie();
  baDisegnaLista();
  baDisegnaCartelle();
};
const baCarica = async () => {
  const r = await api("/api/gestione/bici");
  if (!r.ok) {
    avvisa(r.errore, true);
    return;
  }
  baDati = r;
  baVersione = Date.now();
  baDisegna();
  window.dispatchEvent(new Event("bici:caricata")); // la sezione Immagini si ridisegna
};

// Cambia solo l'immagine di una bici (il resto della scheda resta com'è).
const baImmagineBiciPresente = async (b) => {
  const cat = baDati.categorie.find((c) => c.id === b.tipo);
  const [scelta] = await scegliImmaginiPresenti({
    soloPercorsi: true,
    cartella: `Bici/${cat.cartella}/`,
    filtro: (f) => `/Img/${f}` !== b.immagine,
  });
  if (scelta)
    await chiama(
      "/api/gestione/bici/salva",
      { ...b, originale: b.nome, immagine: `/Img/${scelta}` },
      baCarica,
    );
};
const baImmagineBiciNuova = async (b) => {
  const scelto = await chiediFile();
  if (!scelto) return;
  try {
    await chiama(
      "/api/gestione/bici/salva",
      { ...b, originale: b.nome, file: await leggiBase64(scelto) },
      baCarica,
    );
  } catch (e) {
    avvisa(e.message, true);
  }
};
