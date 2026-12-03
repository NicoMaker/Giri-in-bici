// ---------- bici ----------
// Sezione "Bici": catalogo delle bici, frase e immagine della schermata iniziale, categorie
// e immagini d'intestazione di ogni categoria. Tutto si modifica ed elimina da qui.
// Le funzioni e le variabili iniziano con "ba" per non scontrarsi con le altre sezioni.
let baDati = null;
let baVersione = Date.now();
let baFileHome = null;
let baHomeModificata = false;
const BA_MAX_BYTE = 15 * 1024 * 1024;
// Stessa frase che la pagina Bici del sito usa quando non ne è stata scritta un'altra.
const BA_FRASE_DEFAULT =
  "La Madonnina in Bici ci ricorda perché pedaliamo: benessere, salute e libertà a ogni giro di pedale.";

const baLeggiFile = (file) =>
  new Promise((ok, no) => {
    if (file.size > BA_MAX_BYTE) {
      no(new Error(`"${file.name}" supera il limite di 15 MB.`));
      return;
    }
    const lettore = new FileReader();
    lettore.onload = () =>
      ok({ nome: file.name, base64: String(lettore.result).split(",")[1] });
    lettore.onerror = () => no(new Error("Non riesco a leggere il file."));
    lettore.readAsDataURL(file);
  });
const baNomeFile = (url) => decodeURIComponent(String(url).split("/").pop());
const baSottopercorso = (url) =>
  decodeURIComponent(String(url).replace(/^\/img\/Bici\//i, ""));
// Immagine vera se il file esiste, altrimenti un riquadro con l'icona.
const baImmagine = (immagine, classe, alt) => {
  const segnaposto = () =>
    el(
      "div",
      {
        class: `${classe} ba-img-mancante`,
        title:
          immagine && immagine.url
            ? `Non trovo ${immagine.url}`
            : "Nessuna immagine",
      },
      ico("image"),
    );
  if (!immagine || !immagine.url || immagine.esiste === false)
    return segnaposto();
  const img = el("img", {
    class: classe,
    src: `${encodeURI(immagine.url)}?v=${baVersione}`,
    alt,
    loading: "lazy",
  });
  img.addEventListener("error", () => img.replaceWith(segnaposto()), {
    once: true,
  });
  return img;
};
const baBottone = (icona, testo, onclick, classe = "btn", titolo) =>
  el(
    "button",
    { class: classe, type: "button", onclick, title: titolo || testo },
    ...conIcona(icona, testo),
  );
const baEtichettaCategoria = (id) => {
  const c = baDati && baDati.categorie.find((x) => x.id === id);
  return c ? c.etichetta : id;
};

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
            text: "Sostituisci l'immagine (PNG, JPG, WebP o GIF, max 15 MB)",
          }),
          file,
          bottonePresenti({ cartella: "Bici/Intestazione/" }, (f) =>
            mettiNelCampoFile(file, f),
          ),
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
const baAggiungiIntestazioni = async (c, elenco) => {
  const files = [...elenco];
  if (!files.length) return;
  let caricate = 0;
  occupato("Carico le immagini…");
  try {
    for (const f of files) {
      let corpo;
      try {
        corpo = { categoria: c.id, files: [await baLeggiFile(f)] };
      } catch (e) {
        avvisa(e.message, true);
        continue;
      }
      const r = await api("/api/gestione/bici/galleria/aggiungi", corpo);
      if (!r.ok) {
        avvisa(r.errore, true);
        break;
      }
      caricate += 1;
    }
  } finally {
    occupato();
  }
  if (caricate)
    avvisa(
      `${caricate === 1 ? "Immagine aggiunta" : `${caricate} immagini aggiunte`} a "${c.etichetta}".`,
    );
  await baCarica();
};
const baEliminaCategoria = async (c) => {
  if (c.nBici) {
    avvisa(
      `La categoria "${c.etichetta}" è usata da ${c.nBici} ${c.nBici === 1 ? "bici" : "bici"}: sposta o elimina prima ${c.nBici === 1 ? "quella bici" : "quelle bici"}.`,
      true,
    );
    return;
  }
  const immagini = (baDati.intestazioni[c.id] || []).length;
  if (
    !(await conferma(
      "Eliminare la categoria?",
      `"${c.etichetta}" sparisce dal catalogo e dal pulsante del sito.`,
    ))
  )
    return;
  const file =
    immagini > 0 &&
    (await conferma(
      "Eliminare anche le immagini?",
      `La categoria ha ${immagini} ${immagini === 1 ? "immagine" : "immagini"} d'intestazione. Vuoi eliminare anche i file dalla cartella?`,
      "Elimina anche i file",
    ));
  await chiama(
    "/api/gestione/bici/categorie/elimina",
    { id: c.id, eliminaImmagini: Boolean(file) },
    baCarica,
  );
};
const baApriCategoria = (c) => {
  $("#ck-id").value = c ? c.id : "";
  $("#ck-nome").value = c ? c.etichetta : "";
  $("#ck-icona").replaceChildren(
    ...baDati.icone.map((i) =>
      el("option", {
        value: i,
        text: i,
        selected: c ? c.icona === i : i === "bici",
      }),
    ),
  );
  $("#ck-icona").value = c ? c.icona : "bici";
  $("#ck-salva-testo").textContent = c ? "Salva modifiche" : "Salva categoria";
  apriDlg(
    "dlg-categoria",
    c ? "Modifica categoria" : "Nuova categoria",
    "t-categoria-dlg",
  );
  $("#ck-nome").focus();
};

// ---------- elenco bici ----------
const baVisibili = () => {
  const q = norm($("#ba-filtro").value.trim());
  const cat = $("#ba-filtro-cat").value;
  return baDati.bici.filter(
    (b) =>
      (!cat || b.tipo === cat) &&
      (!q ||
        norm(
          [
            b.nome,
            b.tipo_freni,
            b.materiale,
            b.anno,
            baEtichettaCategoria(b.tipo),
          ].join(" "),
        ).includes(q)),
  );
};
const baDisegnaLista = () => {
  const visibili = baVisibili();
  $("#ba-conteggio").textContent =
    visibili.length === baDati.bici.length
      ? `${baDati.bici.length} ${baDati.bici.length === 1 ? "bici" : "bici"} nel catalogo.`
      : `${visibili.length} di ${baDati.bici.length} bici.`;
  $("#ba-lista").replaceChildren(
    ...(visibili.length
      ? visibili.map(baNodoBici)
      : [
          el("p", {
            class: "sotto",
            text: "Nessuna bici corrisponde alla ricerca.",
          }),
        ]),
  );
};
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
