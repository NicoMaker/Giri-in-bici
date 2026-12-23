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
