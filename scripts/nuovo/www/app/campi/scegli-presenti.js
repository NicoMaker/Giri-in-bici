// Scelta tra le immagini già presenti nella cartella img, in qualunque punto si carichi un file.
// Le immagini scelte diventano File, così seguono lo stesso percorso di quelle caricate a mano.
const scegliImmaginiPresenti = async ({
  accetta = /\.(png|jpe?g|webp|gif)$/i,
  multiplo = false,
  cartella = "",
  soloQui = false,
  prima = "",
  soloPercorsi = false,
  filtro = null,
} = {}) => {
  const r = await api("/api/gestione/immagini-tutte");
  if (!r || !r.ok) {
    avvisa((r && r.errore) || "Non riesco a leggere le immagini.", true);
    return [];
  }
  const inCima = (f) =>
    prima && f.toLowerCase().includes(prima.toLowerCase()) ? 0 : 1;
  // solo le immagini della cartella pertinente alla sezione da cui si sceglie
  const base = cartella.toLowerCase();
  const pertinente = (f) =>
    f.toLowerCase().startsWith(base) &&
    (!soloQui || !f.slice(base.length).includes("/"));
  const tutte = r.immagini
    .filter(
      (i) =>
        accetta.test(i.file) &&
        pertinente(i.file) &&
        (!filtro || filtro(i.file)),
    )
    .sort((a, b) => inCima(a.file) - inCima(b.file));
  return new Promise((fine) => {
    const galleria = galleriaImmagini({
      multiplo,
      vuoto: `Nessuna immagine in Img/${cartella}`,
      onRinomina: (prima, v) =>
        Object.assign(tutte.find((i) => i.file === prima) || {}, {
          file: v.file,
          src: v.src,
        }),
    });
    const mostra = (q = "") => {
      const gia = galleria.scelte();
      galleria.imposta(
        tutte
          .filter(
            (i) =>
              gia.includes(i.file) ||
              i.file.toLowerCase().includes(q.trim().toLowerCase()),
          )
          .map((i) => ({ file: i.file, src: i.src, titolo: `Img/${i.file}` })),
      );
    };
    const cerca = casella("text", "", {
      placeholder: "Cerca per nome o cartella, es. 2027",
      "aria-label": "Cerca tra le immagini",
    });
    cerca.addEventListener("input", () => mostra(cerca.value));
    let scelti = [];
    const usa = async () => {
      scelti = galleria.scelte();
      if (!scelti.length) return avvisa("Scegli almeno un'immagine.", true);
      dlg.close("ok");
    };
    const dlg = el(
      "dialog",
      { class: "dlg-presenti", "aria-label": "Immagini già presenti" },
      el("h2", { text: "Immagini già presenti" }),
      el("p", { class: "aiuto", text: `Cartella: Img/${cartella}` }),
      cerca,
      galleria.el,
      el(
        "div",
        { class: "azioni" },
        el("button", {
          type: "button",
          class: "btn primario",
          text: multiplo ? "Usa le immagini scelte" : "Usa questa immagine",
          onclick: usa,
        }),
        el("button", {
          type: "button",
          class: "btn",
          text: "Annulla",
          onclick: () => dlg.close(),
        }),
      ),
    );
    dlg.addEventListener("close", async () => {
      dlg.remove();
      if (dlg.returnValue !== "ok") return fine([]);
      if (soloPercorsi) return fine(scelti);
      try {
        fine(
          await Promise.all(
            scelti.map(async (file) => {
              const voce = tutte.find((i) => i.file === file);
              const risposta = await fetch(voce.src);
              if (!risposta.ok) throw new Error(`Non leggo Img/${file}.`);
              const blob = await risposta.blob();
              return new File([blob], file.split("/").pop(), {
                type: blob.type,
              });
            }),
          ),
        );
      } catch (e) {
        avvisa(e.message, true);
        fine([]);
      }
    });
    mostra();
    document.body.append(dlg);
    dlg.showModal();
  });
};
const bottonePresenti = (opzioni, dopo) =>
  el("button", {
    type: "button",
    class: "btn scegli-presenti",
    text: "Scegli tra le immagini già presenti",
    onclick: async (e) => {
      e.preventDefault();
      e.stopPropagation();
      const files = await scegliImmaginiPresenti(
        typeof opzioni === "function" ? opzioni() : opzioni,
      );
      if (files.length) dopo(files);
    },
  });
// Per i campi file scritti direttamente nell'HTML: la scelta finisce nel campo stesso.
const mettiNelCampoFile = (input, files) => {
  const dt = new DataTransfer();
  files.forEach((f) => dt.items.add(f));
  input.files = dt.files;
  input.dispatchEvent(new Event("change", { bubbles: true }));
};
// Mette al posto di `rel` un'altra immagine già presente nella stessa cartella, senza copie.
const usaPresenteAlPosto = async (rel, dopo, filtro) => {
  const cartella = rel.slice("Img/".length, rel.lastIndexOf("/") + 1);
  const [scelta] = await scegliImmaginiPresenti({
    cartella,
    soloQui: true,
    soloPercorsi: true,
    filtro: (f) => `Img/${f}` !== rel && (!filtro || filtro(f)),
  });
  if (!scelta) return;
  const r = await api("/api/gestione/immagini/usa", {
    rel,
    con: `Img/${scelta}`,
  });
  avvisa(r.ok ? r.messaggio : r.errore, !r.ok);
  if (r.ok && dopo) await dopo();
};
// Chiede un file dal computer (restituisce null se annulli).
const chiediFile = (accept = "image/png,image/jpeg,image/webp,image/gif") =>
  new Promise((ok) => {
    const campo = el("input", { type: "file", accept });
    campo.addEventListener("change", () => ok(campo.files[0] || null));
    campo.addEventListener("cancel", () => ok(null));
    campo.click();
  });
const leggiBase64 = (file) =>
  new Promise((ok, no) => {
    if (file.size > 50 * 1024 * 1024)
      return no(new Error(`"${file.name}" supera il limite di 50 MB.`));
    const lettore = new FileReader();
    lettore.onload = () =>
      ok({ nome: file.name, base64: String(lettore.result).split(",")[1] });
    lettore.onerror = () => no(new Error("Non riesco a leggere il file."));
    lettore.readAsDataURL(file);
  });
// Carica un file nuovo al posto di `rel`; restituisce il percorso finale o null.
const caricaNuovaImmagine = async (rel) => {
  const scelto = await chiediFile();
  if (!scelto) return null;
  try {
    const r = await api("/api/gestione/immagini/sostituisci", {
      rel,
      file: await leggiBase64(scelto),
    });
    avvisa(r.ok ? r.messaggio : r.errore, !r.ok);
    return r.ok ? r.rel || rel : null;
  } catch (e) {
    avvisa(e.message, true);
    return null;
  }
};
