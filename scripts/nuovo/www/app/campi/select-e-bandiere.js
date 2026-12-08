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
const bandierePicker = (input, { compatto = false } = {}) => {
  const scelte = el("div", {
    class: "bandiere-scelta",
    role: "group",
    "aria-label": "Inserisci una bandiera",
  });
  const cerca = el("input", {
    type: "search",
    class: "bandiere-cerca",
    placeholder: "Cerca bandiera…",
    autocomplete: "off",
    "aria-label": "Cerca una bandiera",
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
  const filtrate = () => {
    const q = normRic(cerca.value.trim());
    return paesi.filter(
      (p) => !q || normRic(`${p.nome} ${p.codice} ${p.sigla || ""}`).includes(q),
    );
  };
  const ricarica = () => {
    const lista = filtrate();
    cerca.hidden = paesi.length < 2;
    scelte.replaceChildren(
      ...(lista.length
        ? lista.map((p) =>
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
              text: paesi.length
                ? "Nessuna bandiera con questo nome."
                : "Nessuna bandiera: creala nella sezione Bandiere.",
            }),
          ]),
    );
  };
  cerca.addEventListener("input", ricarica);
  cerca.addEventListener("keydown", (e) => {
    if (e.key !== "Enter") return;
    e.preventDefault(); // non deve inviare il modulo
    const l = filtrate();
    if (l.length) inserisci(l[0].codice);
  });
  const aggiorna = () => {
    const c_e = /\{[A-Z][A-Z0-9_]{1,63}\}/.test(input.value);
    anteprima.replaceChildren(
      el("span", { class: "aiuto", text: "Come si vedrà: " }),
      ...luogoNodi(input.value),
    );
    anteprima.hidden = !c_e;
  };
  let visto = false;
  const suAggiornate = () => {
    if (input.isConnected) visto = true;
    else if (visto) return window.removeEventListener("bandiere:aggiornate", suAggiornate); // riga tolta: smetto di ascoltare
    ricarica();
    aggiorna();
  };
  window.addEventListener("bandiere:aggiornate", suAggiornate);
  input.addEventListener("input", aggiorna);
  ricarica();
  aggiorna();
  return {
    nodo: el(
      "div",
      { class: compatto ? "bandiere bandiere-compatte" : "bandiere" },
      cerca,
      scelte,
      el("small", {
        class: "aiuto",
        text: compatto
          ? "Tocca una bandiera: viene inserita nel titolo, dove si trova il cursore."
          : "Tocca una bandiera: viene inserita nel punto in cui si trova il cursore.",
      }),
      anteprima,
      gestisci,
    ),
    ricarica,
    aggiorna,
  };
};
