// Una voce della galleria: immagine, nome e pulsanti.
const voceGalleria = (v, azioni) => {
  const { attiva, conferma, alterna, rinomina } = azioni;
  const { caricaNuova, elimina, onElimina } = azioni;
  const img = el("img", { src: v.src, alt: v.file, loading: "lazy" });
  img.addEventListener("error", () => img.replaceWith(ico("alert")), {
    once: true,
  });
  return el(
    "div",
    { class: `gi-voce${attiva ? " scelta" : ""}` },
    el(
      "button",
      {
        type: "button",
        class: "gi-scegli",
        "aria-pressed": String(attiva),
        disabled: v.bloccata,
        title: v.titolo || v.file,
        onclick: () => alterna(v.file),
      },
      img,
      el("span", { class: "gi-nome", text: v.file }),
      v.etichetta
        ? el("span", {
            class: `gi-tag${v.avviso ? " avviso" : ""}`,
            text: v.etichetta,
          })
        : null,
    ),
    el(
      "button",
      {
        type: "button",
        class: "gi-rinomina",
        title: `Cambia nome o percorso di ${v.file}`,
        "aria-label": `Cambia nome o percorso di ${v.file}`,
        onclick: () => rinomina(v),
      },
      el("span", { text: "✎" }),
    ),
    el(
      "button",
      {
        type: "button",
        class: "gi-carica",
        title: `Carica una nuova immagine al posto di ${v.file}`,
        "aria-label": `Carica una nuova immagine al posto di ${v.file}`,
        onclick: () => caricaNuova(v),
      },
      ico("upload"),
    ),
    onElimina
      ? el(
          "button",
          {
            type: "button",
            class: `gi-elimina${conferma ? " conferma" : ""}`,
            title: conferma
              ? "Clicca ancora per eliminare davvero"
              : `Elimina ${v.file}`,
            "aria-label": conferma
              ? `Conferma eliminazione di ${v.file}`
              : `Elimina ${v.file}`,
            onclick: () => elimina(v),
          },
          conferma ? el("span", { text: "Elimina?" }) : ico("trash"),
        )
      : null,
  );
};
