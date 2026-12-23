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
