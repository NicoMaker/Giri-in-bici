// Riquadro "Cartelle personaggi": scegli, crea, rinomina ed elimina le cartelle.
const baDisegnaCartelle = () => {
  let box = $("#ba-cartelle");
  if (!box) {
    box = el("div", { id: "ba-cartelle" });
    $("#ba-categorie").after(box);
  }
  const invia = (corpo) =>
    chiama("/api/gestione/bici/cartelle", corpo, baCarica);
  const pulsante = (testo, azione) => {
    const b = el("button", { type: "button", class: "btn", text: testo });
    b.addEventListener("click", azione);
    return b;
  };
  box.replaceChildren(
    el("h3", { text: "Cartelle personaggi" }),
    ...baDati.categorie.map((c) => {
      const immagini = (baDati.intestazioni[c.id] || [])
        .map((i) => {
          const url = decodeURIComponent(i.url);
          const parti = url.split(`/AI/${c.cartella}/`)[1];
          if (!parti) return null;
          const pezzi = parti.split("/");
          return { url, nome: pezzi.pop(), cartella: pezzi.join("/") };
        })
        .filter(Boolean);
      const cartelle = [
        ...new Set(immagini.map((i) => i.cartella).filter(Boolean)),
      ].sort();
      return el("details", {}, [
        el("summary", { text: c.etichetta }),
        ...cartelle.map((da) =>
          el("p", {}, [
            el("strong", { text: `${da} ` }),
            pulsante("Rinomina", () => {
              const a = prompt("Nuovo nome della cartella", da);
              if (a) invia({ categoria: c.id, azione: "rinomina", da, a });
            }),
            pulsante("Elimina", async () => {
              if (
                await conferma(
                  "Eliminare la cartella?",
                  `Le immagini di "${da}" verranno cancellate.`,
                  "Elimina",
                )
              )
                invia({ categoria: c.id, azione: "elimina", da });
            }),
          ]),
        ),
        ...immagini.map((i) => {
          const scelta = el("select", {}, [
            el("option", {
              value: "",
              text: "(nessuna cartella)",
              selected: !i.cartella,
            }),
            ...cartelle.map((n) =>
              el("option", { value: n, text: n, selected: n === i.cartella }),
            ),
            el("option", { value: "+", text: "+ Nuova cartella…" }),
          ]);
          scelta.addEventListener("change", () => {
            const a =
              scelta.value === "+"
                ? prompt("Nome della nuova cartella")
                : scelta.value;
            if (a !== null)
              invia({ categoria: c.id, azione: "sposta", url: i.url, a });
          });
          return el("p", {}, [el("span", { text: `${i.nome} ` }), scelta]);
        }),
      ]);
    }),
  );
};
