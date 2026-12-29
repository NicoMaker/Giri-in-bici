// bici/schermata-iniziale.js — continua stato.js.
// ---------- schermata iniziale ----------
const baDisegnaHome = () => {
  const box = $("#ba-home");
  if (baHomeModificata && box.children.length) return; // non cancello quello che stai scrivendo
  const intro = el("textarea", {
    id: "ba-intro",
    rows: "3",
    maxlength: "400",
    placeholder:
      "Frase sotto l'immagine (se la lasci vuota il sito usa quella di default)",
  });
  intro.value = baDati.intro || BA_FRASE_DEFAULT;
  const contatore = el("small", { class: "aiuto" });
  const aggiornaContatore = () => {
    contatore.textContent = `${intro.value.length}/400 caratteri`;
  };
  intro.addEventListener("input", () => {
    baHomeModificata = true;
    aggiornaContatore();
  });
  aggiornaContatore();
  const anteprima = el("div", { class: "ba-home-anteprima" });
  anteprima.append(baImmagine(baDati.home, "ba-home-img", "Immagine iniziale"));
  const stato = el("small", { class: "aiuto", role: "status" });
  const file = el("input", {
    type: "file",
    accept: "image/png,image/jpeg,image/webp,image/gif",
    onchange: () => {
      baFileHome = file.files[0] || null;
      if (!baFileHome) return;
      baHomeModificata = true;
      stato.textContent = `Nuova immagine: ${baFileHome.name} (si salva con il pulsante qui sotto)`;
      anteprima.replaceChildren(
        el("img", {
          class: "ba-home-img",
          src: URL.createObjectURL(baFileHome),
          alt: "Anteprima della nuova immagine",
        }),
      );
    },
  });
  box.replaceChildren(
    el(
      "div",
      { class: "ba-home" },
      anteprima,
      el(
        "div",
        { class: "ba-home-campi" },
        el(
          "label",
          { class: "campo" },
          el("span", {
            class: "etichetta",
            text: "Frase della schermata iniziale",
          }),
          intro,
          contatore,
        ),
        el(
          "label",
          { class: "campo" },
          el("span", {
            class: "etichetta",
            text: "Sostituisci l'immagine (PNG, JPG, WebP o GIF, max 50 MB)",
          }),
          file,
          baBottone("image", "Scegli tra le presenti", baScegliMadonnina),
          baDati.home && baDati.home.url
            ? baBottone("edit", "Nome e percorso", () =>
                baRinomina(baDati.home.url),
              )
            : null,
          baDati.home && baDati.home.url
            ? baBottone("edit", "Solo nome", () =>
                baRinomina(baDati.home.url, true),
              )
            : null,
          stato,
        ),
        el(
          "div",
          { class: "azioni" },
          baBottone(
            "save",
            "Salva schermata iniziale",
            baSalvaHome,
            "btn primario",
          ),
          baDati.home && baDati.home.url
            ? baBottone(
                "trash",
                "Elimina immagine",
                imEliminaMadonnina,
                "btn danger",
              )
            : null,
          baBottone(
            "refresh",
            "Ripristina la frase di default",
            () => {
              intro.value = BA_FRASE_DEFAULT;
              baHomeModificata = true;
              aggiornaContatore();
            },
            "btn",
          ),
        ),
      ),
    ),
  );
};
const baSalvaHome = async () => {
  const corpo = { intro: $("#ba-intro").value };
  try {
    if (baFileHome) corpo.file = await baLeggiFile(baFileHome);
  } catch (e) {
    avvisa(e.message, true);
    return;
  }
  occupato("Salvo la schermata iniziale…");
  try {
    await chiama("/api/gestione/bici/intro", corpo, async () => {
      baFileHome = null;
      baHomeModificata = false;
      await baCarica();
    });
  } finally {
    occupato();
  }
};

// ---------- categorie e immagini d'intestazione ----------
const baDisegnaCategorie = () => {
  const box = $("#ba-categorie");
  box.replaceChildren(...baDati.categorie.map(baNodoCategoria));
};
