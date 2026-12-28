// ---------- elimina un'immagine e i suoi collegamenti, con conferma ----------
const eliminaImmagineOvunque = async (rel, dopo) => {
  const prova = await api("/api/gestione/immagini/elimina-ovunque", {
    rel,
    prova: true,
  });
  if (!prova.ok) return avvisa(prova.errore, true);
  const n = prova.file.length;
  const elenco = `${prova.file.slice(0, 4).join(", ")}${n > 4 ? ` e altri ${n - 4}` : ""}`;
  const si = await conferma(
    "Eliminare l'immagine?",
    n
      ? `${rel} viene cancellata e il collegamento viene tolto da ${n} file: ${elenco}. Non si può annullare.`
      : `${rel} non è collegata a nessun file: viene solo cancellata. Non si può annullare.`,
  );
  if (si) await chiama("/api/gestione/immagini/elimina-ovunque", { rel }, dopo);
};
