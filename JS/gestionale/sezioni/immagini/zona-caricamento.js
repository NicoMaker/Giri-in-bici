// ---------- zona di caricamento file (clic o trascinamento) usata dalla sezione Immagini ----------
// Zona di caricamento: clic oppure trascina i file. Sostituisce il vecchio pulsante nudo.
const imZona = (
  titolo,
  aiuto,
  accept,
  multiplo,
  dopo,
  compatta = false,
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
  const zona = el(
    "div",
    {
      class: `im-zona${compatta ? " im-zona--compatta" : ""}`,
      role: "button",
      tabindex: "0",
      "aria-label": titolo,
      onclick: () => campo.click(),
      onkeydown: (e) => {
        if (e.key === "Enter" || e.key === " ") {
          e.preventDefault();
          campo.click();
        }
      },
      ondragover: (e) => {
        e.preventDefault();
        zona.classList.add("im-zona--sopra");
      },
      ondragleave: () => zona.classList.remove("im-zona--sopra"),
      ondrop: (e) => {
        e.preventDefault();
        zona.classList.remove("im-zona--sopra");
        const permessi = accept.split(",");
        const file = [...e.dataTransfer.files].filter((f) =>
          permessi.includes(f.type),
        );
        if (file.length) dopo(multiplo ? file : [file[0]]);
      },
    },
    el("span", { class: "im-zona-ico" }, ico("upload")),
    el(
      "span",
      { class: "im-zona-testo" },
      el("strong", { text: titolo }),
      el("small", { text: aiuto }),
    ),
    campo,
  );
  if (!presenti) return zona;
  return el(
    "div",
    { class: "campo" },
    zona,
    bottonePresenti({ multiplo, ...presenti }, dopo),
  );
};
