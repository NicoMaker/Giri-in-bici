// ---------- immagini fisse del sito (copertine, statistiche, loghi) e icone delle bandiere ----------
const imCarta = (f) =>
  el(
    "article",
    { class: "im-carta" },
    el(
      "div",
      { class: "im-carta-img" },
      baImmagine({ url: f.url, esiste: true }, "im-img", f.nome),
    ),
    el(
      "div",
      { class: "im-carta-info" },
      el("strong", { text: f.nome }),
      el("code", { text: f.rel }),
      el("span", {
        class: `ride-tag ${f.usi.length ? "tag-ok" : ""}`,
        text: f.usi.length
          ? `Usata in ${f.usi.length} ${f.usi.length === 1 ? "file" : "file"} · ${f.kb} KB`
          : `Non usata · ${f.kb} KB`,
      }),
    ),
    el(
      "div",
      { class: "im-carta-azioni" },
      imBottoneFile(
        "Sostituisci",
        "upload",
        IM_ACCETTA,
        false,
        (x) => imSostituisci(f, x),
        "btn",
        // solo la cartella di questa immagine (es. img/Statistiche/Anni/)
        // copertine e loghi (direttamente in img/): da qualunque cartella
        f.rel.split("/").length === 2
          ? {}
          : {
              cartella: f.rel.slice(4, f.rel.lastIndexOf("/") + 1),
              soloQui: true,
            },
      ),
      el(
        "button",
        {
          class: "btn danger",
          type: "button",
          disabled: f.usi.length ? true : false,
          title: f.usi.length
            ? "È ancora usata nel sito: non si può eliminare"
            : "Elimina l'immagine",
          onclick: () => imElimina(f),
        },
        ...conIcona("trash", "Elimina"),
      ),
    ),
  );
const imDisegnaGruppi = () => {
  $("#im-gruppi").replaceChildren(
    ...imDati.gruppi.map((g) =>
      el(
        "section",
        { class: "scheda" },
        el("h2", { text: g.titolo, "data-ico": "image" }),
        el("p", { class: "sotto", text: g.descrizione }),
        g.file.length
          ? el("div", { class: "im-griglia" }, ...g.file.map(imCarta))
          : el("p", {
              class: "sotto",
              text: "Nessuna immagine in questa cartella.",
            }),
      ),
    ),
  );
};
const imSostituisci = async (f, [file]) => {
  try {
    const caricato = await baLeggiFile(file);
    occupato("Sostituisco l'immagine…");
    await chiama(
      "/api/gestione/immagini/sostituisci",
      { rel: f.rel, file: caricato },
      imCarica,
    );
  } catch (e) {
    avvisa(e.message, true);
  } finally {
    occupato();
  }
};
const imElimina = async (f) => {
  const si = await conferma(
    "Eliminare l'immagine?",
    `${f.rel} viene cancellata dalla cartella.`,
  );
  if (si)
    await chiama("/api/gestione/immagini/elimina", { rel: f.rel }, imCarica);
};
