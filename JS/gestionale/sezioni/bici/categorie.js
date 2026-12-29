// bici-categorie.js — continua stato.js.
const baNodoCategoria = (c) => {
  const immagini = baDati.intestazioni[c.id] || [];
  const aggiungi = el("input", {
    type: "file",
    multiple: true,
    accept: "image/png,image/jpeg,image/webp,image/gif",
    hidden: true,
    onchange: () => {
      baAggiungiIntestazioni(c, aggiungi.files);
      aggiungi.value = "";
    },
  });
  return el(
    "article",
    { class: "ba-cat" },
    el(
      "div",
      { class: "ba-cat-testa" },
      el(
        "div",
        {},
        el("strong", { text: c.etichetta }),
        el("small", {
          class: "aiuto",
          text: `${c.nBici} ${c.nBici === 1 ? "bici" : "bici"} · ${immagini.length} ${immagini.length === 1 ? "immagine" : "immagini"} d'intestazione · icona: ${c.icona}`,
        }),
      ),
      el(
        "div",
        { class: "azioni" },
        baBottone("plus", "Aggiungi immagini", () => aggiungi.click()),
        baBottone("image", "Scegli tra le presenti", () =>
          baAggiungiPresenti(c),
        ),
        baBottone("edit", "Modifica", () => baApriCategoria(c)),
        baBottone(
          "trash",
          "Elimina",
          () => baEliminaCategoria(c),
          "btn danger",
        ),
        aggiungi,
      ),
    ),
    immagini.length
      ? el(
          "div",
          { class: "ba-miniature" },
          ...immagini.map((im, i) => baMiniatura(c, im, i, immagini.length)),
        )
      : el("p", {
          class: "sotto",
          text: "Nessuna immagine d'intestazione: la pagina Bici non mostra la riga di immagini per questa categoria.",
        }),
  );
};
const baMiniatura = (c, im, i, totale) =>
  el(
    "figure",
    { class: "ba-miniatura" },
    el(
      "div",
      { class: "ba-miniatura-foto" },
      baImmagine(im, "ba-miniatura-img", `Immagine ${i + 1} di ${c.etichetta}`),
      el("span", { class: "ba-miniatura-num", text: i + 1 }),
      el(
        "button",
        {
          class: "ba-mini-btn ba-mini-btn--elimina",
          type: "button",
          title: "Elimina immagine",
          "aria-label": "Elimina immagine",
          onclick: () => baRimuoviIntestazione(c, im),
        },
        ico("trash"),
      ),
    ),
    el("figcaption", { text: baSottopercorso(im.url), title: im.url }),
    el(
      "div",
      { class: "ba-miniatura-azioni" },
      el(
        "button",
        {
          class: "btn",
          type: "button",
          title: "Sposta prima",
          "aria-label": "Sposta prima",
          disabled: i === 0 ? true : false,
          onclick: () => baSposta(c, im, -1),
        },
        ico("prev"),
      ),
      el(
        "button",
        {
          class: "btn",
          type: "button",
          title: "Sposta dopo",
          "aria-label": "Sposta dopo",
          disabled: i === totale - 1 ? true : false,
          onclick: () => baSposta(c, im, 1),
        },
        ico("next"),
      ),
    ),
    el(
      "div",
      { class: "ba-miniatura-azioni ba-miniatura-modifica" },
      baBottone("image", "Scegli presente", () => baCambiaConPresente(c, im)),
      baBottone("upload", "Carica nuova", () => baCambiaConNuova(c, im)),
      baBottone("edit", "Nome e percorso", () => baRinomina(im.url)),
      baBottone("edit", "Solo nome", () => baRinomina(im.url, true)),
    ),
  );
const baSposta = (c, im, direzione) =>
  chiama(
    "/api/gestione/bici/galleria/sposta",
    { categoria: c.id, url: im.url, direzione },
    baCarica,
  );
const baRimuoviIntestazione = async (c, im) => {
  const altrove = im.usi > 1;
  const si = await conferma(
    "Eliminare l'immagine?",
    altrove
      ? `${baNomeFile(im.url)} viene tolta da "${c.etichetta}"; il file resta perché è usato anche altrove.`
      : `${baNomeFile(im.url)} viene tolta da "${c.etichetta}" ed eliminata dalla cartella Img/Bici.`,
  );
  if (si)
    await chiama(
      "/api/gestione/bici/galleria/rimuovi",
      { categoria: c.id, url: im.url, eliminaFile: true },
      baCarica,
    );
};
