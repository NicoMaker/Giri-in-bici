
moduli.mese = () => {
  const anno = menuATendina(
    stato.anni.map((a) => ({ valore: a, testo: a })),
    stato.ultimoAnno,
  );
  const mese = menuATendina(
    stato.mesi.map((m) => ({ valore: m, testo: m })),
    stato.mesi[new Date().getMonth()],
  );
  const km = casella("number", "", {
    min: "0",
    step: "1",
    inputmode: "numeric",
    placeholder: "es. 420",
  });
  const corse = casella("number", "0", {
    min: "0",
    step: "1",
    inputmode: "numeric",
  });
  const presenti = el("div", { class: "usati" });
  const modoBox = el("div", { class: "campo pieno" });
  const modo = segmentato(
    [
      { valore: "somma", testo: "Sommo ai km che ci sono" },
      { valore: "sostituisci", testo: "Sostituisco i km" },
    ],
    "somma",
  );
  modoBox.append(
    el("span", {
      class: "etichetta",
      text: "Il mese c'è già: cosa faccio?",
    }),
    modo.el,
  );
  const aggiorna = () => {
    const a =
      elenco && elenco.anni.find((x) => String(x.anno) === String(anno.value));
    const mesi = a ? a.mesi : [];
    const chips = mesi.length
      ? mesi.map((m) =>
          el("span", {
            class: "chip testo",
            text: `${m.mese} ${m.km} km`,
          }),
        )
      : [el("span", { class: "chip testo", text: "nessuno" })];
    presenti.replaceChildren(
      el("span", {
        class: "aiuto",
        text: `Mesi presenti nel ${anno.value}:`,
      }),
      ...chips,
    );
    modoBox.hidden = !mesi.some((m) => m.mese === mese.value);
  };
  anno.addEventListener("change", aggiorna);
  mese.addEventListener("change", aggiorna);
  aggiorna();
  const nodo = el(
    "div",
    { class: "griglia" },
    campo("Anno", anno),
    campo("Mese", mese),
    el("div", { class: "pieno" }, presenti),
    modoBox,
    campo("Km", km),
    campo("Corse da aggiungere all'anno", corse),
  );
  return {
    nodo,
    raccogli: async () => ({
      anno: anno.value,
      mese: mese.value,
      km: km.value,
      corse: corse.value,
      sostituisci: !modoBox.hidden && modo.get() === "sostituisci",
    }),
  };
};
