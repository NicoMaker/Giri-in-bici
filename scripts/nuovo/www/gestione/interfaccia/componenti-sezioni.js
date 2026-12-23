// ---------- componenti dentro le sezioni: usati dalla ricerca e dal menu a tendina ----------
const NOMI_SEZIONI = {
  inserimento: "Inserimento",
  archivio: "Archivio giri",
  utenti: "Utenti",
  bandiere: "Bandiere",
  bici: "Bici",
  immagini: "Immagini",
  colori: "Colori e periodi",
};
// Gruppi e colori: gli stessi nel menu laterale e nella ricerca rapida.
const GRUPPI_MENU = [
  { nome: "Giri", colore: "#0d9488", sezioni: ["inserimento", "archivio"] },
  {
    nome: "Catalogo",
    colore: "#c79a2b",
    sezioni: ["bandiere", "bici", "immagini", "colori"],
  },
  { nome: "Persone", colore: "#7c5bd0", sezioni: ["utenti"] },
];
const gruppoDi = (sezione) =>
  GRUPPI_MENU.find((g) => g.sezioni.includes(sezione)) || GRUPPI_MENU[0];
const tinta = (sezione) => `--tinta: ${gruppoDi(sezione).colore}`;
const SELETTORE_FIGLI =
  ".barra-sezione button, .scheda:not(.barra-sezione) h2, .sezione-colori h3";
const testoPulito = (n) =>
  n.textContent
    .replace(/^[^\p{L}\p{N}]+/u, "")
    .replace(/\s+/g, " ")
    .trim();
const vaiAComponente = (sezione, nodo) =>
  vaiA(sezione, () => {
    const riquadro = nodo.closest(".scheda") || nodo;
    riquadro.scrollIntoView({ behavior: "smooth", block: "start" });
    const meta = /^H[23]$/.test(nodo.tagName) ? riquadro : nodo;
    meta.classList.add("trovato");
    setTimeout(() => meta.classList.remove("trovato"), 2000);
    // i pulsanti in cima alla sezione (es. "Nuovo giro") fanno subito la loro azione
    if (nodo.matches(".barra-sezione button")) nodo.click();
    else if (nodo.matches("button, input, select, textarea"))
      nodo.focus({ preventScroll: true });
  });
// Campi di ogni modulo di "Inserimento" (i moduli si creano solo quando li apri).
const CAMPI_INSERIMENTO = {
  giro: [
    "Stagione",
    "Data del giro",
    "Distanza (km)",
    "Luogo",
    "Bandiere nel luogo",
    "Link dei percorsi",
  ],
  mese: ["Anno", "Mese", "Km", "Corse da aggiungere all'anno"],
  foto: ["Stagione", "Periodo"],
  stagione: ["Stagione", "Periodo", "Numero foto già pronte"],
  anno: ["Nuovo anno"],
};
// Finestre di ogni sezione e pulsante che le apre.
const FINESTRE = [
  ["archivio", "#dlg-giro", "#nuovo-giro", "Nuovo giro"],
  ["utenti", "#dlg-utente", "#nuovo-utente", "Nuovo utente"],
  ["bandiere", "#dlg-bandiera", "#nuova-bandiera", "Nuova bandiera"],
  ["bici", "#dlg-bici", "#nuova-bici", "Nuova bici"],
  ["bici", "#dlg-categoria", "#nuova-categoria", "Nuova categoria"],
  ["colori", "#dlg-colore", "#nuovo-colore", "Colore di un periodo"],
];
const evidenzia = (nodo) => {
  if (!nodo) return;
  nodo.scrollIntoView({ behavior: "smooth", block: "center" });
  nodo.classList.add("trovato");
  setTimeout(() => nodo.classList.remove("trovato"), 2000);
  nodo.querySelector("input, select, textarea")?.focus({ preventScroll: true });
};
const conEtichetta = (radice, testo) =>
  [...radice.querySelectorAll(".etichetta")]
    .find((n) => testoPulito(n).startsWith(testo))
    ?.closest(".campo, label, div");
// Ogni opzione dei moduli e delle finestre, per la ricerca.
const campiNascosti = () => [
  ...(stato?.casi || []).flatMap((caso) =>
    (CAMPI_INSERIMENTO[caso.id] || []).map((t) => ({
      t,
      dove: caso.titolo,
      f: () => {
        mostraSezione("inserimento");
        apriCaso(caso.id);
        setTimeout(() => evidenzia(conEtichetta($("#vista"), t)), 50);
      },
    })),
  ),
  ...FINESTRE.flatMap(([sezione, finestra, apri, dove]) =>
    [...document.querySelectorAll(`${finestra} .etichetta`)].map((n) => {
      const t = testoPulito(n);
      return {
        t,
        dove,
        f: () =>
          vaiA(sezione, () => {
            $(apri).click();
            setTimeout(() => evidenzia(conEtichetta($(finestra), t)), 80);
          }),
      };
    }),
  ),
];
// Legge la pagina: titoli, pulsanti, campi ed etichette (niente finestre né righe degli elenchi).
const componentiSezione = (sezione, selettore) => {
  if (sezione === "inserimento")
    return (stato?.casi || []).map((c) => ({
      t: c.titolo,
      extra: c.descrizione,
      f: () => {
        mostraSezione("inserimento");
        apriCaso(c.id);
      },
      id: c.id,
    }));
  const radice = document.querySelector(`[data-sezione="${sezione}"]`);
  const visti = new Set();
  return [...radice.querySelectorAll(selettore)].flatMap((nodo) => {
    if (nodo.closest("dialog, ul, ol, .lista, .barra-selezione")) return [];
    const nascosto = nodo.closest("[hidden]");
    if (nascosto && nascosto !== radice) return [];
    const t = /^(INPUT|TEXTAREA)$/.test(nodo.tagName)
      ? nodo.getAttribute("aria-label") || nodo.placeholder
      : testoPulito(nodo);
    if (!t || t.length > 60 || /^(elimina|modifica)$/i.test(t)) return [];
    if (visti.has(t)) return [];
    visti.add(t);
    return [{ t, f: () => vaiAComponente(sezione, nodo) }];
  });
};
