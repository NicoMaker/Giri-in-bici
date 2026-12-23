const bandierePicker = (campoOFn, { compatto = false } = {}) => {
  // Il campo di destinazione può cambiare (es. titoli dei link): accetto anche una funzione.
  const dinamico = typeof campoOFn === "function";
  const bersaglio = (crea = false) => (dinamico ? campoOFn(crea) : campoOFn);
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
  const anteprima = el("div", { class: "anteprima-luogo" });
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
    const input = bersaglio(true);
    if (!input) return;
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
      (p) =>
        !q || normRic(`${p.nome} ${p.codice} ${p.sigla || ""}`).includes(q),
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
              immagineBandiera(p.codice, {
                src: p.src,
                alt: "",
                loading: "lazy",
              }),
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
    const testo = (bersaglio(false)?.value || "").trim();
    // sempre visibile, anche senza bandiere (e anche a campo ancora vuoto)
    anteprima.replaceChildren(
      el("span", { class: "aiuto", text: "Come si vedrà: " }),
      ...(testo
        ? luogoNodi(testo)
        : [el("span", { class: "aiuto", text: "scrivi per vederlo qui" })]),
    );
  };
  let visto = false;
  const suAggiornate = () => {
    const input = bersaglio(false);
    if (!dinamico && input.isConnected) visto = true;
    else if (dinamico && nodoRadice?.isConnected) visto = true;
    else if (visto)
      return window.removeEventListener("bandiere:aggiornate", suAggiornate); // riga tolta: smetto di ascoltare
    ricarica();
    aggiorna();
  };
  window.addEventListener("bandiere:aggiornate", suAggiornate);
  if (!dinamico) campoOFn.addEventListener("input", aggiorna);
  ricarica();
  aggiorna();
  const nodoRadice = el(
    "div",
    { class: compatto ? "bandiere bandiere-compatte" : "bandiere" },
    cerca,
    scelte,
    el("small", {
      class: "aiuto",
      text: compatto
        ? "Tocca una bandiera: viene inserita nel titolo del link che hai selezionato per ultimo."
        : "Tocca una bandiera: viene inserita nel punto in cui si trova il cursore.",
    }),
    anteprima,
    gestisci,
  );
  return {
    nodo: nodoRadice,
    ricarica,
    aggiorna,
  };
};
