moduli.foto = () => {
  const periodo = menuATendina([]);
  const aggiornaPeriodi = (chiave) => {
    const s = stato.stagioni[chiave];
    periodo.replaceChildren(
      ...s.periodi.map((p) => el("option", { value: p, text: p })),
    );
    periodo.value = s.ultimo;
  };
  const st = segmentato(opzioniStagioni(), "Autunno_Inverno", aggiornaPeriodi);
  aggiornaPeriodi(st.get());
  const zona = zonaFile({
    multiplo: true,
    titolo: "Trascina qui le foto .jpg o clicca per sceglierle",
    presenti: () => ({ cartella: `${st.get()}/`, prima: `/${periodo.value}/` }),
    sotto:
      "Continuano la numerazione e non sovrascrivono nulla. Se una foto è già nella cartella del periodo non la copio di nuovo.",
  });
  // Foto già presenti nella cartella del periodo: si possono aggiungere alla galleria (senza copiarle) o eliminare.
  const esitoPresenti = el("small", { class: "aiuto", role: "status" });
  const presenti = galleriaImmagini({
    multiplo: true,
    vuoto: "Nessuna foto in questa cartella: caricane qui sopra.",
    onCambio: (scelte) => {
      esitoPresenti.textContent = scelte.length
        ? `${scelte.length} ${scelte.length === 1 ? "foto presente scelta" : "foto presenti scelte"}: verranno aggiunte alla galleria, senza copiarle.`
        : "";
    },
    onElimina: async (voce) => {
      const r = await api("/api/gestione/foto/elimina", {
        stagione: st.get(),
        periodo: periodo.value,
        files: [voce.file],
      });
      await aggiornaPresenti();
      esitoPresenti.textContent = r.ok ? r.messaggio : r.errore;
    },
  });
  let richiestaPresenti = 0;
  const aggiornaPresenti = async () => {
    const quale = ++richiestaPresenti;
    const r = await api(
      `/api/gestione/foto?stagione=${encodeURIComponent(st.get())}&periodo=${encodeURIComponent(periodo.value)}`,
    );
    if (quale !== richiestaPresenti) return; // nel frattempo hai cambiato periodo
    presenti.imposta(
      r.ok
        ? r.foto.map((f) => ({
            file: f.file,
            src: f.src,
            etichetta: f.inGalleria ? "In galleria" : "Non in galleria",
            avviso: !f.inGalleria,
            bloccata: f.inGalleria,
            titolo: f.inGalleria
              ? `${f.file} · è già nella galleria`
              : `${f.file} · è nella cartella ma non in galleria: clicca per aggiungerla`,
          }))
        : [],
    );
  };
  periodo.addEventListener("change", aggiornaPresenti);
  st.el.addEventListener("click", () => setTimeout(aggiornaPresenti, 0));
  aggiornaPresenti();
  const nodo = el(
    "div",
    { class: "griglia" },
    el(
      "div",
      { class: "campo pieno" },
      el("span", { class: "etichetta", text: "Stagione" }),
      st.el,
    ),
    campo("Periodo", periodo),
    el("div", { class: "pieno" }, zona.el),
    el(
      "div",
      { class: "campo pieno" },
      el("span", {
        class: "etichetta",
        text: "Oppure scegli tra le foto già presenti in questo periodo",
      }),
      presenti.el,
      esitoPresenti,
    ),
  );
  return {
    nodo,
    raccogli: async () => ({
      stagione: st.get(),
      periodo: periodo.value,
      sid: await carica(zona.files(), "foto"),
      presenti: presenti.scelte(),
    }),
  };
};

// Intervallo di date (ISO) valido per un periodo: "2026" -> 2026, "2026-2027" -> da Gen 2026 a Dic 2027.
const intervalloPeriodo = (testo) => {
  const anni = String(testo || "").match(/\d{4}/g);
  if (!anni) return null;
  const a = parseInt(anni[0], 10);
  const b = parseInt(anni[anni.length - 1], 10);
  return { min: `${a}-01-01`, max: `${b}-12-31`, primoAnno: a };
};

// Data proposta per il primo giro: OGGI (letta dal server) se cade nel periodo,
// altrimenti il primo del mese iniziale della stagione nel primo anno del periodo.
const dataPrimoGiro = (periodo, meseIniziale) => {
  const r = intervalloPeriodo(periodo);
  if (!r) return stato.oggi;
  if (stato.oggi >= r.min && stato.oggi <= r.max) return stato.oggi;
  const mese = Math.max(0, stato.mesi.indexOf(meseIniziale)) + 1;
  return `${r.primoAnno}-${String(mese).padStart(2, "0")}-01`;
};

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
