// Chiede il nuovo nome e rinomina il file sul server; restituisce il nuovo percorso o null.
const rinominaImmaginePresente = async (rel) => {
  const attuale = rel
    .split("/")
    .pop()
    .replace(/\.[^.]+$/, "");
  const nome = window.prompt("Nuovo nome dell'immagine", attuale);
  if (!nome || nome.trim() === attuale) return null;
  const r = await api("/api/gestione/immagini/rinomina", { rel, nome });
  if (!r.ok) {
    avvisa(r.errore, true);
    return null;
  }
  avvisa(r.messaggio);
  return r.rel;
};
// Galleria per scegliere tra le immagini già presenti in una cartella (senza ricaricarle ne' copiarle).
// voci: [{ file, src, etichetta?, avviso?, titolo?, bloccata? }]
// onElimina(voce) (facoltativa): mostra il cestino su ogni immagine; il primo clic chiede conferma, il secondo elimina.
const galleriaImmagini = ({
  multiplo = false,
  vuoto,
  onCambio,
  onElimina,
  onRinomina,
} = {}) => {
  const nodo = el("div", { class: "galleria-img" });
  let voci = [];
  const scelte = new Set();
  let inConferma = null;
  let timerConferma = 0;
  const cambiato = () => onCambio && onCambio([...scelte]);
  const alterna = (file) => {
    if (multiplo) {
      if (!scelte.delete(file)) scelte.add(file);
    } else if (scelte.has(file)) scelte.clear();
    else {
      scelte.clear();
      scelte.add(file);
    }
    disegna();
    cambiato();
  };
  const elimina = async (voce) => {
    if (inConferma !== voce.file) {
      inConferma = voce.file;
      clearTimeout(timerConferma);
      timerConferma = setTimeout(() => {
        inConferma = null;
        disegna();
      }, 4000);
      return disegna();
    }
    clearTimeout(timerConferma);
    inConferma = null;
    disegna();
    await onElimina(voce);
  };
  const percorso = (v) =>
    decodeURIComponent(new URL(v.src, location.href).pathname).slice(1);
  // Dopo una modifica sul server: la voce segue il file (nome e miniatura nuovi).
  const aggiornaVoce = (v, vecchio, nuovo) => {
    const prima = v.file;
    v.file =
      prima.slice(0, prima.length - vecchio.split("/").pop().length) +
      nuovo.split("/").pop();
    v.src = `/${encodeURI(nuovo)}?v=${Date.now()}`;
    if (nuovo !== vecchio) v.titolo = nuovo;
    if (scelte.delete(prima)) scelte.add(v.file);
    if (onRinomina) onRinomina(prima, v);
    disegna();
    cambiato();
  };
  const rinomina = async (v) => {
    const vecchio = percorso(v);
    const nuovo = await rinominaImmaginePresente(vecchio);
    if (nuovo) aggiornaVoce(v, vecchio, nuovo);
  };
  const caricaNuova = async (v) => {
    const vecchio = percorso(v);
    const nuovo = await caricaNuovaImmagine(vecchio);
    if (nuovo) aggiornaVoce(v, vecchio, nuovo);
  };
  function disegna() {
    nodo.replaceChildren(
      ...(voci.length
        ? voci.map((v) => {
            const attiva = scelte.has(v.file);
            const img = el("img", { src: v.src, alt: v.file, loading: "lazy" });
            img.addEventListener("error", () => img.replaceWith(ico("alert")), {
              once: true,
            });
            const conferma = inConferma === v.file;
            return el(
              "div",
              { class: `gi-voce${attiva ? " scelta" : ""}` },
              el(
                "button",
                {
                  type: "button",
                  class: "gi-scegli",
                  "aria-pressed": String(attiva),
                  disabled: v.bloccata,
                  title: v.titolo || v.file,
                  onclick: () => alterna(v.file),
                },
                img,
                el("span", { class: "gi-nome", text: v.file }),
                v.etichetta
                  ? el("span", {
                      class: `gi-tag${v.avviso ? " avviso" : ""}`,
                      text: v.etichetta,
                    })
                  : null,
              ),
              el(
                "button",
                {
                  type: "button",
                  class: "gi-rinomina",
                  title: `Modifica nome di ${v.file}`,
                  "aria-label": `Modifica nome di ${v.file}`,
                  onclick: () => rinomina(v),
                },
                el("span", { text: "✎" }),
              ),
              el(
                "button",
                {
                  type: "button",
                  class: "gi-carica",
                  title: `Carica una nuova immagine al posto di ${v.file}`,
                  "aria-label": `Carica una nuova immagine al posto di ${v.file}`,
                  onclick: () => caricaNuova(v),
                },
                ico("upload"),
              ),
              onElimina
                ? el(
                    "button",
                    {
                      type: "button",
                      class: `gi-elimina${conferma ? " conferma" : ""}`,
                      title: conferma
                        ? "Clicca ancora per eliminare davvero"
                        : `Elimina ${v.file}`,
                      "aria-label": conferma
                        ? `Conferma eliminazione di ${v.file}`
                        : `Elimina ${v.file}`,
                      onclick: () => elimina(v),
                    },
                    conferma ? el("span", { text: "Elimina?" }) : ico("trash"),
                  )
                : null,
            );
          })
        : [
            el("small", {
              class: "aiuto",
              text: vuoto || "Nessuna immagine presente.",
            }),
          ]),
    );
  }
  disegna();
  return {
    el: nodo,
    imposta: (nuove, selezione = []) => {
      voci = nuove;
      const presenti = new Set(nuove.map((v) => v.file));
      for (const f of [...scelte]) if (!presenti.has(f)) scelte.delete(f);
      selezione.forEach((f) => presenti.has(f) && scelte.add(f));
      disegna();
    },
    scelte: () => [...scelte],
    seleziona: (file) => {
      scelte.clear();
      if (file && voci.some((v) => v.file === file)) scelte.add(file);
      disegna();
    },
    svuotaSelezione: () => {
      scelte.clear();
      disegna();
    },
  };
};
