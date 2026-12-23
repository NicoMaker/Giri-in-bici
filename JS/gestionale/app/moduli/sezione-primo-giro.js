// sezione-primo-giro.js — continua moduli-giro-e-foto.js.
const sezionePrimoGiro = (chiave, periodoIniziale) => {
  const s = stato.stagioni[chiave];
  const mesi = stato.mesi;
  const r0 = intervalloPeriodo(periodoIniziale) || {
    min: `${stato.oggi.slice(0, 4)}-01-01`,
    max: `${stato.oggi.slice(0, 4)}-12-31`,
  };
  const data = casella("date", dataPrimoGiro(periodoIniziale, s.meseIniziale), {
    min: r0.min,
    max: r0.max,
  });
  const dataNota = etichettaDataEstesa(data);
  const luogo = casella("text", "", { placeholder: "Luogo" });
  const bandiere = bandierePicker(luogo);
  const links = editorLink();
  const km = casella("number", "", {
    min: "0",
    step: "1",
    placeholder: "km",
  });
  const sez = opzionale(
    "Inserisci subito il primo giro (facoltativo: la stagione si può creare anche senza giri)",
    el(
      "div",
      { class: "griglia" },
      (() => {
        const c = campo("Data del primo giro", data);
        c.append(dataNota);
        return c;
      })(),
      campo("Km", km),
      campo("Luogo", luogo),
      el(
        "div",
        { class: "campo pieno" },
        el("span", {
          class: "etichetta",
          text: "Bandiere nel luogo (facoltative)",
        }),
        bandiere.nodo,
      ),
      el(
        "div",
        { class: "campo pieno" },
        el("span", {
          class: "etichetta",
          text: "Link dei percorsi, ognuno col suo titolo (facoltativi)",
        }),
        links.nodo,
      ),
    ),
  );
  return {
    el: sez.el,
    // Chiamata quando cambi il periodo: aggiorna i limiti e riporta la data a oggi (se rientra).
    impostaPeriodo: (periodo) => {
      const r = intervalloPeriodo(periodo);
      if (!r) return;
      data.min = r.min;
      data.max = r.max;
      data.value = dataPrimoGiro(periodo, s.meseIniziale);
      data.dispatchEvent(new Event("change"));
    },
    leggi: () => {
      if (!sez.attivo()) return null;
      const parti = String(data.value).match(/^(\d{4})-(\d{2})-(\d{2})$/);
      if (!parti) throw new Error("Primo giro: scegli una data valida.");
      const mese = mesi[parseInt(parti[2], 10) - 1];
      return {
        data: `${parseInt(parti[3], 10)} ${mese}`,
        luogo: luogo.value,
        links: links.get(),
        km: km.value,
      };
    },
  };
};
