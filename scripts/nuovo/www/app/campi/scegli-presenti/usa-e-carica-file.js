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
