// immagini-categorie.js — continua immagini.js.
// ---------- immagini d'intestazione delle categorie ----------
const imDisegnaCategorie = () => {
  $("#im-categorie").replaceChildren(
    ...baDati.categorie.map((c) => {
      const immagini = baDati.intestazioni[c.id] || [];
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
              text: `Le immagini nuove vanno in img/Bici/Intestazione/AI/${c.cartella}/ (la cartella si crea da sola)`,
            }),
          ),
          imZona(
            "Aggiungi immagini",
            "Trascina qui più file o clicca",
            IM_ACCETTA,
            true,
            (f) => baAggiungiIntestazioni(c, f),
            true,
          ),
          baBottone("image", "Scegli tra le presenti", () =>
            baAggiungiPresenti(c),
          ),
        ),
        immagini.length
          ? el(
              "div",
              { class: "ba-miniature" },
              ...immagini.map((im, i) =>
                baMiniatura(c, im, i, immagini.length),
              ),
            )
          : el("p", {
              class: "sotto",
              text: "Nessuna immagine d'intestazione.",
            }),
      );
    }),
  );
};
