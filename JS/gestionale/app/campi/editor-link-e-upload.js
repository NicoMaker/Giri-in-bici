const editorLink = (iniziali = []) => {
  const righe = el("div", { class: "link-righe" });
  // Titolo in cui finisce la bandiera: l'ultimo che hai toccato (o il primo, se non hai toccato nulla).
  let ultimo = null;
  const titoli = () =>
    [...righe.children].map((r) => r.querySelector(":scope > input"));
  const bersaglio = (crea = false) => {
    if (ultimo && ultimo.isConnected) return ultimo;
    const t = titoli()[0];
    if (t || !crea) return t || null;
    righe.append(riga()); // nessun link ancora: ne preparo uno per ricevere la bandiera
    return titoli()[0];
  };
  const evidenzia = () => {
    for (const r of righe.children) r.classList.remove("link-riga-attiva");
    const t = ultimo && ultimo.isConnected ? ultimo : titoli()[0];
    if (t && righe.children.length > 1)
      t.parentElement.classList.add("link-riga-attiva");
  };
  const riga = (l = {}) => {
    const titolo = el("input", {
      type: "text",
      placeholder: "Titolo (es. Andata)",
      value: l.title || "",
      "aria-label": "Titolo del link",
      maxlength: "80",
    });
    titolo.addEventListener("focus", () => {
      ultimo = titolo;
      evidenzia();
      selettore?.aggiorna();
    });
    titolo.addEventListener("input", () => selettore?.aggiorna());
    const r = el(
      "div",
      { class: "link-riga" },
      titolo,
      el("input", {
        type: "url",
        placeholder: "https://www.komoot.com/…",
        value: l.url || "",
        "aria-label": "Indirizzo del link",
      }),
      el(
        "button",
        {
          class: "btn",
          type: "button",
          title: "Togli link",
          "aria-label": "Togli link",
          onclick: () => {
            r.remove();
            evidenzia();
            selettore?.aggiorna();
          },
        },
        ico("close"),
      ),
    );
    return r;
  };
  const set = (v) => righe.replaceChildren(...(v || []).map(riga));
  set(iniziali);
  // Selettore bandiere SEMPRE visibile, con ricerca: inserisce nel titolo selezionato.
  const selettore = bandierePicker(bersaglio, { compatto: true });
  const nodo = el(
    "div",
    { class: "link-editor" },
    righe,
    el(
      "button",
      {
        class: "btn",
        type: "button",
        onclick: () => {
          const r = riga();
          righe.append(r);
          r.querySelector("input").focus();
        },
      },
      ...conIcona("plus", "Aggiungi link"),
    ),
    el("small", {
      class: "aiuto",
      text: "Un giro registrato male in più tour? Aggiungi un link per ciascuno, ognuno col suo titolo. Con un solo link il titolo è facoltativo.",
    }),
    el("span", {
      class: "etichetta",
      text: "Bandiere nel titolo del link (facoltative)",
    }),
    selettore.nodo,
  );
  const get = () =>
    [...righe.children]
      .map((r) => {
        const [t, u] = r.querySelectorAll(":scope > input");
        return { title: t.value.trim(), url: u.value.trim() };
      })
      .filter((l) => l.title || l.url);
  return { nodo, get, set };
};
