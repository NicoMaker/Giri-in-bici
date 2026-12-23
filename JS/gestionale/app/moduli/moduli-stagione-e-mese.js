let stato = null;
let elenco = null;
const opzioniStagioni = () =>
  Object.entries(stato.stagioni).map(([k, s]) => ({
    valore: k,
    testo: s.etichetta,
  }));
const ricarica = async () => {
  const [s, e, pa] = await Promise.all([
    api("/api/stato"),
    api("/api/elenco"),
    api("/api/gestione/paesi"),
  ]);
  if (pa.ok) paesi = pa.paesi;
  if (!s.ok) throw new Error(s.errore);
  stato = {
    ...s,
    casi: s.casi.filter((c) => c.scrive && c.id !== "anno-completo"),
  };
  elenco = e.ok ? e : null;
};

const moduli = {};
moduli.giro = () => {
  const st = segmentato(opzioniStagioni(), stagioneDaMese(stato.oggi));
  const data = casella("date", stato.oggi);
  const luogo = casella("text", "", { placeholder: "es. Pinzano" });
  const km = casella("number", "", {
    min: "1",
    step: "1",
    inputmode: "numeric",
    placeholder: "es. 95",
  });
  const bandiere = bandierePicker(luogo);
  const links = editorLink();
  const nodo = el(
    "div",
    { class: "griglia" },
    el(
      "div",
      { class: "campo pieno" },
      el("span", { class: "etichetta", text: "Stagione" }),
      st.el,
    ),
    (() => {
      const c = campo("Data del giro", data);
      c.append(etichettaDataEstesa(data));
      return c;
    })(),
    campo("Distanza (km)", km),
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
        text: "Link dei percorsi (facoltativi)",
      }),
      links.nodo,
    ),
  );
  return {
    nodo,
    raccogli: async () => ({
      stagione: st.get(),
      data: data.value,
      luogo: luogo.value,
      links: links.get(),
      km: km.value,
    }),
  };
};
