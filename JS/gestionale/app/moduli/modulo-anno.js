// modulo-anno.js — continua moduli-anno-e-stagione.js.
const sezionePrimoMese = () => {
  const mese = menuATendina(
    [
      "Gennaio",
      "Febbraio",
      "Marzo",
      "Aprile",
      "Maggio",
      "Giugno",
      "Luglio",
      "Agosto",
      "Settembre",
      "Ottobre",
      "Novembre",
      "Dicembre",
    ].map((m) => ({ valore: m, testo: m })),
    "Gennaio",
  );
  const km = casella("number", "0", { min: "0", step: "1" });
  const corse = casella("number", "0", { min: "0", step: "1" });
  const sez = opzionale(
    "Inserisci subito il primo mese (altrimenti metto Gennaio a 0 km da sostituire)",
    el(
      "div",
      { class: "griglia" },
      campo("Mese", mese),
      campo("Km del mese", km),
      campo("Corse dell'anno", corse),
    ),
  );
  return {
    el: sez.el,
    leggi: () =>
      sez.attivo()
        ? { mese: mese.value, km: km.value, corse: corse.value }
        : null,
  };
};

moduli.anno = () => {
  const anno = casella("text", stato.prossimoAnno);
  const colore = campoColore("Colore dell'anno (HEX)", stato.coloriAnni, [
    {
      titolo: "Colori degli altri anni",
      voci: vociColore(stato.anni, stato.coloriAnni),
    },
  ]);
  const icona = zonaFile({
    multiplo: false,
    titolo: "Icona dell'anno (.jpg): trascinala qui o clicca",
    sotto:
      "Facoltativa: se la salti la creo io, con l'anno scritto sul colore scelto.",
  });
  const mese = sezionePrimoMese();
  // Icone già presenti in Img/Statistiche/Anni: se ne scegli una la uso così com'è (nessuna copia).
  // Se non c'è nulla di adatto: carichi la tua oppure la creo io con l'anno scritto sul colore.
  let voci = [];
  let automatica = true; // la scelta l'ho fatta io (file con il nome dell'anno)
  const galleria = galleriaImmagini({
    onRinomina: (prima, v) => {
      for (const voce of voci)
        if (voce.file === prima)
          Object.assign(voce, { file: v.file, src: v.src });
    },
    vuoto: "Nessuna icona in Img/Statistiche/Anni.",
    onCambio: () => {
      automatica = false;
    },
  });
  const suggerita = () => {
    const a = anno.value.trim();
    return voci.find((v) => v.file.replace(/\.[^.]+$/, "") === a);
  };
  const preseleziona = () => {
    if (!automatica) return;
    const v = suggerita();
    galleria.seleziona(v ? v.file : null);
  };
  api("/api/gestione/icone-anni").then((r) => {
    if (!r || !r.ok) return;
    voci = r.immagini.map((i) => ({
      file: i.file,
      src: i.src,
      etichetta: i.usatoDa.length ? `usata: ${i.usatoDa.join(", ")}` : "libera",
      titolo: `${i.file} · ${i.kb} KB`,
    }));
    galleria.imposta(voci);
    preseleziona();
  });
  anno.addEventListener("input", preseleziona);
  const nodo = el(
    "div",
    { class: "griglia" },
    campo("Nuovo anno", anno, `Ultimo presente: ${stato.ultimoAnno}`),
    el("div", { class: "pieno" }, colore.el),
    el(
      "div",
      { class: "campo pieno" },
      el("span", {
        class: "etichetta",
        text: "Icona già presente in Img/Statistiche/Anni (facoltativa)",
      }),
      galleria.el,
      el("small", {
        class: "aiuto",
        text: "Clicca un'icona per usarla (viene copiata col nome dell'anno); clicca ancora per toglierla. Se c'è già un file con il nome dell'anno lo scelgo io.",
      }),
    ),
    el("div", { class: "pieno" }, icona.el),
    mese.el,
  );
  return {
    nodo,
    raccogli: async () => ({
      anno: anno.value,
      colore: colore.get(),
      iconaFile: galleria.scelte()[0] || null,
      iconaSid: galleria.scelte().length
        ? null
        : await carica(icona.files(), "icona"),
      primoMese: mese.leggi(),
    }),
  };
};
