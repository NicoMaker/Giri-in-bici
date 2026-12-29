// Finestra "Cartelle": crea cartelle in Img e cambia loro il nome.
// qui: la cartella che si sta guardando, proposta come punto di partenza
const apriCartelle = (dopo, qui = "Img") => {
  const lista = el("div", { class: "fc-lista" });
  let modificato = false;
  const carica = async () => {
    const r = await api("/api/gestione/immagini/cartelle");
    if (!r.ok) return avvisa(r.errore, true);
    lista.replaceChildren(...r.cartelle.map(riga));
  };
  const chiedi = async (opzioni) => {
    const r = await chiediNome(opzioni);
    if (!r) return;
    avvisa(r.messaggio);
    modificato = true;
    carica();
  };
  // il percorso è preimpostato sulla cartella di partenza, ma si può cambiare tutto
  const crea = (partenza) =>
    chiedi({
      titolo: "Nuova cartella",
      attuale: `${partenza}/`,
      etichetta: "Percorso della nuova cartella",
      inFondo: true,
      conferma: "Crea cartella",
      salva: (percorso) =>
        api("/api/gestione/immagini/cartella-crea", {
          cartella: percorso.replace(/\/+$/, ""),
        }),
    });
  const riga = ({ percorso, bloccata }) =>
    el(
      "div",
      { class: "fc-riga" },
      el("code", { text: percorso }),
      el("button", {
        type: "button",
        class: "btn",
        text: "+ Dentro",
        title: `Nuova cartella dentro ${percorso}`,
        onclick: () => crea(percorso),
      }),
      el("button", {
        type: "button",
        class: "btn",
        text: "Rinomina",
        disabled: bloccata,
        title: bloccata
          ? "Il sito cerca questa cartella con questo nome"
          : `Cambia nome a ${percorso}`,
        onclick: () =>
          chiedi({
            titolo: "Cambia nome alla cartella",
            attuale: percorso.split("/").pop(),
            dove: percorso,
            salva: (nome) =>
              api("/api/gestione/immagini/cartella-rinomina", {
                cartella: percorso,
                nome,
              }),
          }),
      }),
    );
  const d = el(
    "dialog",
    { class: "finestra-nome finestra-cartelle", "aria-label": "Cartelle" },
    el(
      "div",
      { class: "dlg-testa" },
      el("h2", { text: "Cartelle delle immagini" }),
      el(
        "button",
        {
          class: "btn",
          type: "button",
          "aria-label": "Chiudi",
          onclick: () => d.close(),
        },
        ico("close"),
      ),
    ),
    el("button", {
      type: "button",
      class: "btn primario",
      text: `+ Nuova cartella in ${qui}`,
      onclick: () => crea(qui),
    }),
    lista,
  );
  d.addEventListener("close", () => {
    d.remove();
    if (modificato && dopo) dopo();
  });
  document.body.append(d);
  d.showModal();
  carica();
};
