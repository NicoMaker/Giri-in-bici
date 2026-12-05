// Periodo da creare: quello in cui cade OGGI se non esiste ancora, altrimenti il successivo.
// (Stessa regola di periodoDelGiro sul server: Autunno-Inverno cambia a Settembre.)
const periodoProposto = (chiave) => {
  const s = stato.stagioni[chiave];
  const anno = parseInt(stato.oggi.slice(0, 4), 10);
  const mese = parseInt(stato.oggi.slice(5, 7), 10); // 1-12
  const attuale =
    s.formato === "anno"
      ? String(anno)
      : mese >= 9
        ? `${anno}-${anno + 1}`
        : `${anno - 1}-${anno}`;
  return s.periodi.includes(attuale) ? s.prossimo : attuale;
};

// Abbina a ogni anno/periodo il suo colore (stesso ordine nei JSON), dal più recente.
const vociColore = (nomi, colori) =>
  nomi
    .map((nome, i) => ({ nome, colore: colori[i] }))
    .filter((v) => v.colore)
    .reverse();
// Colori dei periodi di tutte le stagioni: per prima quella che stai creando.
const coloriDeiPeriodi = (chiave) =>
  Object.entries(stato.stagioni)
    .sort(([a], [b]) => (b === chiave) - (a === chiave))
    .map(([k, s]) => ({
      titolo: k === chiave ? `${s.etichetta} (questa stagione)` : s.etichetta,
      voci: vociColore(s.periodi, s.colori),
    }));

moduli.stagione = () => {
  let colore = null;
  let primoGiro = null;
  const contenitore = el("div", { class: "griglia" });
  const periodo = casella("text", "");
  const nFoto = casella("number", "0", {
    min: "0",
    step: "1",
    inputmode: "numeric",
  });
  const zona = zonaFile({
    multiplo: true,
    titolo: "Foto della stagione (.jpg): trascinale qui o clicca",
    presenti: () => ({
      cartella: `${st.get()}/`,
      prima: `/${periodo.value}/`,
    }),
    sotto:
      "Verranno copiate come 1.jpg, 2.jpg… e la galleria della pagina verrà costruita automaticamente.",
  });
  const st = segmentato(opzioniStagioni(), stagioneDaMese(stato.oggi), (k) =>
    costruisci(k),
  );
  const costruisci = (chiave) => {
    const s = stato.stagioni[chiave];
    periodo.value = periodoProposto(chiave);
    colore = campoColore(
      `Colore di ${s.testo} (HEX)`,
      s.colori,
      coloriDeiPeriodi(chiave),
    );
    primoGiro = sezionePrimoGiro(chiave, periodo.value);
    contenitore.replaceChildren(
      el(
        "div",
        { class: "campo pieno" },
        el("span", { class: "etichetta", text: "Stagione" }),
        st.el,
      ),
      campo(s.formato === "anno" ? "Anno" : "Periodo (es. 2027-2028)", periodo),
      el("div", { class: "pieno" }, colore.el),
      campo("Numero foto già pronte", nFoto),
      el("div", { class: "pieno" }, zona.el),
      primoGiro.el,
    );
  };
  costruisci(st.get());
  // se cambi il periodo a mano, il primo giro segue (limiti e data di oggi)
  periodo.addEventListener("change", () =>
    primoGiro.impostaPeriodo(periodo.value),
  );
  return {
    nodo: contenitore,
    raccogli: async () => ({
      stagione: st.get(),
      periodo: periodo.value,
      colore: colore.get(),
      nFoto: nFoto.value,
      sid: await carica(zona.files(), "foto"),
      primoGiro: primoGiro.leggi(),
    }),
  };
};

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
  // Icone già presenti in img/Statistiche/Anni: se ne scegli una la uso così com'è (nessuna copia).
  // Se non c'è nulla di adatto: carichi la tua oppure la creo io con l'anno scritto sul colore.
  let voci = [];
  let automatica = true; // la scelta l'ho fatta io (file con il nome dell'anno)
  const galleria = galleriaImmagini({
    vuoto: "Nessuna icona in img/Statistiche/Anni.",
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
        text: "Icona già presente in img/Statistiche/Anni (facoltativa)",
      }),
      galleria.el,
      el("small", {
        class: "aiuto",
        text: "Clicca un'icona per usarla senza copiarla; clicca ancora per toglierla. Se c'è già un file con il nome dell'anno lo scelgo io.",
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
