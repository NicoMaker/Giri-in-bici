const potenziaSelect = (radice = document) =>
  radice.querySelectorAll("select").forEach(rendiRicercabile);
potenziaSelect();
new MutationObserver((muts) => {
  for (const m of muts)
    for (const n of m.addedNodes)
      if (n.nodeType === 1) {
        if (n.tagName === "SELECT") rendiRicercabile(n);
        else potenziaSelect(n);
      }
}).observe(document.body, { childList: true, subtree: true });

// ---------- componenti condivisi con gestione.js: bandiere e link con titolo ----------
let paesi = [];
const luogoNodi = (testo) =>
  String(testo)
    .split(/(\{[A-Z][A-Z0-9_]{1,63}\})/)
    .filter(Boolean)
    .map((p) => {
      const m = p.match(/^\{([A-Z][A-Z0-9_]{1,63})\}$/);
      if (!m) return document.createTextNode(p);
      const paese = paesi.find((x) => x.codice === m[1]);
      if (!paese) return document.createTextNode(p);
      return el("img", {
        class: "bandiera-img",
        src: paese.src,
        alt: paese.nome,
        title: paese.nome,
      });
    });
const senzaBandiere = (t) =>
  String(t)
    .replace(/\s*\{[A-Z][A-Z0-9_]{1,63}\}/g, "")
    .trim();
const bandierePicker = (input) => {
  const scelte = el("div", {
    class: "bandiere-scelta",
    role: "group",
    "aria-label": "Inserisci una bandiera",
  });
  const anteprima = el("div", { class: "anteprima-luogo", hidden: true });
  const gestisci = el(
    "button",
    {
      class: "btn-link",
      type: "button",
      onclick: () => {
        document.querySelectorAll("dialog[open]").forEach((d) => d.close());
        mostraSezione("bandiere");
      },
    },
    ico("flag"),
    " Crea o modifica le bandiere",
  );
  const inserisci = (codice) => {
    const token = `{${codice}}`;
    const a = input.selectionStart ?? input.value.length;
    const b = input.selectionEnd ?? a;
    input.value = input.value.slice(0, a) + token + input.value.slice(b);
    input.focus();
    input.setSelectionRange(a + token.length, a + token.length);
    input.dispatchEvent(new Event("input", { bubbles: true }));
  };
  const ricarica = () =>
    scelte.replaceChildren(
      ...(paesi.length
        ? paesi.map((p) =>
            el(
              "button",
              {
                type: "button",
                class: "bandiera-scelta",
                title: `Inserisci ${p.nome}`,
                onclick: () => inserisci(p.codice),
              },
              el("img", { src: p.src, alt: "", loading: "lazy" }),
              el("span", { text: p.nome }),
            ),
          )
        : [
            el("small", {
              class: "aiuto",
              text: "Nessuna bandiera: creala nella sezione Bandiere.",
            }),
          ]),
    );
  const aggiorna = () => {
    const c_e = /\{[A-Z][A-Z0-9_]{1,63}\}/.test(input.value);
    anteprima.replaceChildren(
      el("span", { class: "aiuto", text: "Come si vedrà: " }),
      ...luogoNodi(input.value),
    );
    anteprima.hidden = !c_e;
  };
  window.addEventListener("bandiere:aggiornate", () => {
    ricarica();
    aggiorna();
  });
  input.addEventListener("input", aggiorna);
  ricarica();
  aggiorna();
  return {
    nodo: el(
      "div",
      { class: "bandiere" },
      scelte,
      el("small", {
        class: "aiuto",
        text: "Tocca una bandiera: viene inserita nel punto in cui si trova il cursore.",
      }),
      anteprima,
      gestisci,
    ),
    ricarica,
    aggiorna,
  };
};
