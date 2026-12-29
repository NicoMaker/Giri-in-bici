// Finestra per cambiare nome (al posto del prompt del browser).
// salva(nome, cartella) restituisce { ok, errore, ... }: se qualcosa non va l'errore resta nella finestra.
// La promessa dà l'esito riuscito, oppure null se si annulla o non cambia nulla.
const chiediNome = ({
  titolo,
  attuale,
  estensione = "",
  immagine,
  dove,
  salva,
  etichetta = "Nuovo nome",
  // per un percorso preimpostato: si continua a scrivere in fondo, senza sostituirlo
  inFondo = false,
  conferma,
  // facoltativi: fanno comparire il campo "Cartella" per spostare il file
  cartella,
  cartelle = [],
  cartellaFissa = "",
}) =>
  new Promise((fine) => {
    let esito = null;
    const errore = el("p", { class: "err-dlg", role: "alert" });
    const conCartella = cartella !== undefined;
    const anteprima = el("code", { class: "fn-dove", text: dove || "" });
    const aggiorna = () => {
      errore.textContent = "";
      si.disabled =
        !campoNome.value.trim() || (conCartella && !campoCartella.value.trim());
      if (conCartella)
        anteprima.textContent = `Sarà salvata in: ${campoCartella.value
          .trim()
          .replace(/\/+$/, "")}/${campoNome.value.trim()}${estensione}`;
    };
    const campoNome = casella("text", attuale, {
      id: "fn-nome",
      spellcheck: "false",
      oninput: aggiorna,
    });
    const campoCartella = conCartella
      ? casella("text", cartella, {
          id: "fn-cartella-nuova",
          spellcheck: "false",
          autocomplete: "off",
          "aria-label": "Percorso della nuova cartella",
          oninput: aggiorna,
        })
      : null;
    // elenco delle cartelle presenti; l'ultima voce ne fa scrivere una nuova, creata al salvataggio
    const NUOVA = "+nuova";
    const rigaNuova = el("div", { class: "fn-campo" }, campoCartella);
    rigaNuova.hidden = true;
    const sceltaCartella = conCartella
      ? el(
          "select",
          {
            id: "fn-cartella",
            disabled: !!cartellaFissa,
            onchange: () => {
              const nuova = sceltaCartella.value === NUOVA;
              rigaNuova.hidden = !nuova;
              campoCartella.value = nuova
                ? `${cartella}/`
                : sceltaCartella.value;
              aggiorna();
              if (nuova) campoCartella.focus();
            },
          },
          ...[...new Set([cartella, ...cartelle])]
            .sort()
            .map((c) => el("option", { value: c, text: c })),
          el("option", { value: NUOVA, text: "+ Nuova cartella…" }),
        )
      : null;
    if (sceltaCartella) sceltaCartella.value = cartella;
    const chiudi = () => d.close();
    const si = el(
      "button",
      { class: "btn primario", type: "submit" },
      conIcona("check", conferma || (conCartella ? "Salva" : "Salva nome")),
    );
    const invia = async (e) => {
      e.preventDefault();
      const nome = campoNome.value.trim();
      const nuovaCartella = conCartella
        ? campoCartella.value.trim().replace(/\/+$/, "")
        : "";
      const ferma = !conCartella || nuovaCartella === cartella;
      if (!nome || (nome === attuale && ferma)) return chiudi();
      si.disabled = true;
      const r = await salva(nome, nuovaCartella);
      si.disabled = false;
      if (!r.ok) {
        errore.textContent = r.errore;
        campoNome.focus();
        return;
      }
      esito = r;
      chiudi();
    };
    const d = el(
      "dialog",
      { class: "finestra-nome", "aria-labelledby": "fn-titolo" },
      el(
        "div",
        { class: "dlg-testa" },
        el("span", { class: "dlg-icona" }, ico("edit")),
        el("h2", { id: "fn-titolo", text: titolo }),
        el(
          "button",
          {
            class: "btn",
            type: "button",
            "aria-label": "Chiudi",
            onclick: chiudi,
          },
          ico("close"),
        ),
      ),
      immagine
        ? el(
            "div",
            { class: "fn-anteprima" },
            el("img", { src: immagine, alt: "" }),
          )
        : null,
      dove ? anteprima : null,
      errore,
      el(
        "form",
        { onsubmit: invia },
        conCartella
          ? el(
              "div",
              { class: "fn-cartella" },
              el("label", {
                class: "etichetta",
                for: "fn-cartella",
                text: "Cartella",
              }),
              el("div", { class: "fn-campo" }, sceltaCartella),
              rigaNuova,
              cartellaFissa
                ? el("small", { class: "aiuto", text: cartellaFissa })
                : null,
            )
          : null,
        el("label", { class: "etichetta", for: "fn-nome", text: etichetta }),
        el(
          "div",
          { class: "fn-campo" },
          campoNome,
          estensione
            ? el("span", { class: "fn-estensione", text: estensione })
            : null,
        ),
        el(
          "div",
          { class: "azioni" },
          si,
          el("button", {
            class: "btn",
            type: "button",
            text: "Annulla",
            onclick: chiudi,
          }),
        ),
      ),
    );
    d.addEventListener("click", (e) => {
      if (e.target === d) chiudi();
    });
    d.addEventListener("close", () => {
      const avviso = $("#notifica");
      if (d.contains(avviso)) document.body.append(avviso);
      d.remove();
      fine(esito);
    });
    document.body.append(d);
    d.showModal();
    if (inFondo) {
      campoNome.focus();
      campoNome.setSelectionRange(attuale.length, attuale.length);
    } else campoNome.select();
  });
