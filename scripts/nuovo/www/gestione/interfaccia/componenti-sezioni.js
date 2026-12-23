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
    if (nodo.matches("button, input, select, textarea"))
      nodo.focus({ preventScroll: true });
  });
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
