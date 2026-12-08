const editorLink = (iniziali = []) => {
  const righe = el("div", { class: "link-righe" });
  const riga = (l = {}) => {
    const titolo = el("input", {
      type: "text",
      placeholder: "Titolo (es. Andata)",
      value: l.title || "",
      "aria-label": "Titolo del link",
      maxlength: "80",
    });
    // Selettore bandiere del titolo: si crea solo la prima volta che lo apri.
    let selettore = null;
    const bandBtn = el(
      "button",
      {
        class: "btn",
        type: "button",
        title: "Inserisci una bandiera nel titolo",
        "aria-label": "Inserisci una bandiera nel titolo",
        "aria-expanded": "false",
        onclick: () => {
          if (!selettore) {
            selettore = bandierePicker(titolo, { compatto: true });
            selettore.nodo.hidden = true;
            r.append(selettore.nodo);
          }
          selettore.nodo.hidden = !selettore.nodo.hidden;
          bandBtn.setAttribute("aria-expanded", String(!selettore.nodo.hidden));
          if (!selettore.nodo.hidden)
            selettore.nodo.querySelector(".bandiere-cerca")?.focus();
        },
      },
      ico("flag"),
    );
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
      bandBtn,
      el(
        "button",
        {
          class: "btn",
          type: "button",
          title: "Togli link",
          "aria-label": "Togli link",
          onclick: () => r.remove(),
        },
        ico("close"),
      ),
    );
    return r;
  };
  const set = (v) => righe.replaceChildren(...(v || []).map(riga));
  set(iniziali);
  const nodo = el(
    "div",
    { class: "link-editor" },
    righe,
    el(
      "button",
      { class: "btn", type: "button", onclick: () => righe.append(riga()) },
      ...conIcona("plus", "Aggiungi link"),
    ),
    el("small", {
      class: "aiuto",
      text: "Un giro registrato male in più tour? Aggiungi un link per ciascuno, ognuno col suo titolo. Con un solo link il titolo è facoltativo. Col pulsante bandiera puoi mettere una bandiera nel titolo.",
    }),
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
