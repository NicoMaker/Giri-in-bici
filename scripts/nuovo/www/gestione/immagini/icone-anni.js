// ---------- Immagini › Icone (favicon) degli anni ----------
// Per ogni anno: vedere l'icona, sceglierne un'altra tra quelle già in img/Statistiche/Anni
// (senza copiarla), caricarne una nuova, farla creare con l'anno scritto sul colore, eliminarla.
// Funzioni e variabili iniziano con "ia" per non scontrarsi con le altre sezioni.
let iaDati = null;
let iaAperto = null; // anno con la galleria "scegli tra le presenti" aperta
const IA_ACCETTA = "image/png,image/jpeg,image/webp,image/gif";

const iaImmagine = (file) =>
  iaDati && iaDati.immagini.find((i) => i.file === file);

const iaCarica = async () => {
  const r = await api("/api/gestione/icone-anni");
  if (!r.ok) return avvisa(r.errore, true);
  iaDati = r;
  iaDisegna();
};
// Dopo ogni modifica ricarico tutta la sezione Immagini (le miniature cambiano anche là sotto).
const iaFatto = () =>
  typeof imCarica === "function" ? imCarica() : iaCarica();
const iaImposta = (corpo) =>
  chiama("/api/gestione/icone-anni/imposta", corpo, iaFatto);

const iaElimina = async (file, usatoDa) => {
  const si = await conferma(
    usatoDa.length ? "Eliminare l'icona in uso?" : "Eliminare l'icona?",
    usatoDa.length
      ? `${file} è usata dal ${usatoDa.join(", ")}: dopo averla cancellata la pagina userà un'icona creata in automatico (anno scritto sul colore).`
      : `${file} viene cancellata dalla cartella ${iaDati.cartella}.`,
  );
  if (si)
    await chiama(
      "/api/gestione/icone-anni/elimina",
      { file, sostituisci: usatoDa.length > 0 },
      iaFatto,
    );
};

const iaCaricaFile = async (anno, [file]) => {
  try {
    const caricata = await baLeggiFile(file);
    occupato("Salvo l'icona…");
    await iaImposta({ anno, caricata });
  } catch (e) {
    avvisa(e.message, true);
  } finally {
    occupato();
  }
};

const iaGalleria = (a) => {
  const g = galleriaImmagini({
    onRinomina: () => iaFatto(),
    vuoto: `Nessuna icona in ${iaDati.cartella}: caricane una o creala con l'anno.`,
    onCambio: ([file]) =>
      file && file !== a.file && iaImposta({ anno: a.anno, file }),
    onElimina: (v) => {
      const i = iaImmagine(v.file);
      return iaElimina(v.file, i ? i.usatoDa : []);
    },
  });
  g.imposta(
    iaDati.immagini.map((i) => ({
      file: i.file,
      src: i.src,
      etichetta: i.usatoDa.length ? `usata: ${i.usatoDa.join(", ")}` : "libera",
      titolo: `${i.file} · ${i.kb} KB`,
    })),
    a.file ? [a.file] : [],
  );
  return g.el;
};

const iaScheda = (a) => {
  const img = a.file && iaImmagine(a.file);
  const usatoDa = a.file ? [a.anno] : [];
  const anteprima = img
    ? el("img", { class: "ia-img", src: img.src, alt: `Icona ${a.anno}` })
    : el(
        "span",
        { class: "ia-img ia-manca", title: "Icona mancante" },
        ico("alert"),
      );
  return el(
    "article",
    { class: "ia-scheda" },
    el(
      "div",
      { class: "ia-testa" },
      anteprima,
      el(
        "div",
        { class: "ia-info" },
        el("strong", { text: a.anno }),
        el("code", { text: a.file || "nessuna icona collegata" }),
        el("span", {
          class: "ia-colore",
          style: `background:${a.colore}`,
          title: `Colore dell'anno ${a.colore}`,
        }),
        !a.esiste && a.file
          ? el("small", {
              class: "aiuto",
              text: "Il file non c'è nella cartella.",
            })
          : null,
      ),
    ),
    el(
      "div",
      { class: "azioni" },
      baBottone(
        "image",
        iaAperto === a.anno ? "Chiudi" : "Scegli tra le presenti",
        () => {
          iaAperto = iaAperto === a.anno ? null : a.anno;
          iaDisegna();
        },
      ),
      imBottoneFile("Carica", "upload", IA_ACCETTA, false, (f) =>
        iaCaricaFile(a.anno, f),
      ),
      a.file && a.esiste
        ? baBottone("edit", "Modifica nome", async () => {
            const rel = `${iaDati.cartella}/${a.file}`;
            if (await rinominaImmaginePresente(rel)) iaFatto();
          })
        : null,
      baBottone("plus", "Crea con l'anno", () => iaImposta({ anno: a.anno })),
      a.file && a.esiste
        ? baBottone(
            "trash",
            "Elimina",
            () => iaElimina(a.file, usatoDa),
            "btn danger",
          )
        : null,
    ),
    iaAperto === a.anno ? iaGalleria(a) : null,
  );
};

const iaDisegna = () => {
  if (!iaDati) return;
  const box = $("#im-icone-anni");
  if (!box) return;
  box.replaceChildren(
    ...(iaDati.anni.length
      ? iaDati.anni.slice().reverse().map(iaScheda)
      : [el("p", { class: "sotto", text: "Nessun anno nelle statistiche." })]),
  );
};
