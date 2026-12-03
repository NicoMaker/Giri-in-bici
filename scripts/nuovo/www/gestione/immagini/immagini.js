// ---------- sezione "Immagini": tutte le immagini del sito in un posto solo ----------
// Madonnina in Bici, immagini d'intestazione delle categorie, copertine delle stagioni, statistiche,
// loghi, icone delle bandiere e foto dei periodi: si vedono, si sostituiscono e si eliminano da qui.
// Funzioni e variabili iniziano con "im" per non scontrarsi con le altre sezioni; per i dati delle bici
// riuso quelli della sezione Bici (baDati) e le sue funzioni (baImmagine, baBottone, baLeggiFile...).
let imDati = null;
const IM_ACCETTA = "image/png,image/jpeg,image/webp,image/gif";

// Pulsante che apre la scelta del file: dopo(files) parte solo se è stato scelto qualcosa.
const imBottoneFile = (
  testo,
  icona,
  accept,
  multiplo,
  dopo,
  classe = "btn",
  presenti,
) => {
  const campo = el("input", {
    type: "file",
    accept,
    multiple: multiplo ? true : false,
    hidden: true,
    onchange: () => {
      const scelti = [...campo.files];
      campo.value = "";
      if (scelti.length) dopo(scelti);
    },
  });
  return el(
    "span",
    { class: "im-file" },
    baBottone(icona, testo, () => campo.click(), classe),
    presenti
      ? baBottone("image", "Dalle presenti", async () => {
          const scelti = await scegliImmaginiPresenti({
            multiplo,
            ...(typeof presenti === "function" ? presenti() : presenti),
          });
          if (scelti.length) dopo(scelti);
        })
      : "",
    campo,
  );
};
const imPercorso = (url) =>
  url ? decodeURIComponent(String(url)).replace(/^\/img\//i, "Img/") : "";

// ---------- Madonnina in Bici ----------
const imDisegnaMadonnina = () => {
  const home = baDati.home;
  $("#im-madonnina").replaceChildren(
    el(
      "div",
      { class: "ba-home" },
      el(
        "div",
        { class: "ba-home-anteprima" },
        baImmagine(home, "ba-home-img", "Madonnina in Bici"),
      ),
      el(
        "div",
        { class: "ba-home-campi" },
        el("code", {
          text: home.url ? imPercorso(home.url) : "Nessuna immagine impostata",
        }),
        el(
          "div",
          { class: "azioni" },
          imZona(
            home.url ? "Sostituisci l'immagine" : "Aggiungi un'immagine",
            "Trascina qui un file oppure clicca · PNG, JPG, WebP, GIF",
            IM_ACCETTA,
            false,
            imSalvaMadonnina,
            true,
            { cartella: "Bici/Intestazione/" },
          ),
          home.url
            ? baBottone("trash", "Elimina", imEliminaMadonnina, "btn danger")
            : null,
        ),
        el("small", {
          class: "aiuto",
          text: "Compare nella schermata iniziale della pagina Bici, sopra la frase. Se la elimini resta solo la frase.",
        }),
      ),
    ),
  );
};
const imSalvaMadonnina = async ([file]) => {
  try {
    const caricato = await baLeggiFile(file);
    occupato("Salvo l'immagine…");
    await chiama("/api/gestione/bici/intro", { file: caricato }, baCarica);
  } catch (e) {
    avvisa(e.message, true);
  } finally {
    occupato();
  }
};
const imEliminaMadonnina = async () => {
  const si = await conferma(
    "Eliminare l'immagine della Madonnina?",
    `${imPercorso(baDati.home.url)} viene cancellata dalla cartella e la pagina Bici mostra solo la frase.`,
  );
  if (si) await chiama("/api/gestione/bici/madonnina/elimina", {}, baCarica);
};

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
              text: `Le immagini nuove vanno in Img/Bici/Intestazione/AI/${c.cartella}/ (la cartella si crea da sola)`,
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
