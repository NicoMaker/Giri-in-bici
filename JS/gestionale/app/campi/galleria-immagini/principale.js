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
    // spostata altrove: se la galleria mostra una sola cartella, la voce esce dall'elenco
    const cartella = (p) => p.slice(0, p.lastIndexOf("/"));
    if (cartella(vecchio) !== cartella(nuovo) && !prima.includes("/")) {
      voci = voci.filter((x) => x !== v);
      scelte.delete(prima);
      disegna();
      return cambiato();
    }
    if (cartella(vecchio) !== cartella(nuovo))
      v.file = nuovo.replace(/^Img\//, "");
    else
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
        ? voci.map((v) =>
            voceGalleria(v, {
              attiva: scelte.has(v.file),
              conferma: inConferma === v.file,
              alterna,
              rinomina,
              caricaNuova,
              elimina,
              onElimina,
            }),
          )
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
