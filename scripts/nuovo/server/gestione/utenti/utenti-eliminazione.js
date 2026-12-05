// utenti-eliminazione.js — continua utenti-e-avatar.js.
const eliminaUtente = ({ username }) => {
  const dati = leggi(FILE_UTENTI);
  const lista = dati.users || [];
  const i = lista.findIndex((x) => x.username === username);
  if (i < 0) throw new Error("L'utente da eliminare non esiste più.");
  if (lista.length <= 1) throw new Error("Non puoi eliminare l'ultimo utente.");
  lista.splice(i, 1);
  dati.users = lista;
  scriviTransazione(new Map([[FILE_UTENTI, formattaJson(dati)]]));
  return { ok: true, messaggio: "Utente eliminato." };
};
// Elimina più utenti in una sola scrittura. Deve restarne almeno uno.
const eliminaUtenti = ({ usernames }) => {
  const richiesti = [
    ...new Set((Array.isArray(usernames) ? usernames : []).map(String)),
  ];
  if (!richiesti.length)
    throw new Error("Seleziona almeno un utente da eliminare.");
  const dati = leggi(FILE_UTENTI);
  const lista = dati.users || [];
  const trovati = richiesti.filter((nome) =>
    lista.some((x) => x.username === nome),
  );
  if (!trovati.length)
    throw new Error("Gli utenti selezionati non esistono più.");
  if (trovati.length >= lista.length)
    throw new Error(
      "Non puoi eliminare tutti gli utenti: ne deve restare almeno uno.",
    );
  dati.users = lista.filter((x) => !trovati.includes(x.username));
  scriviTransazione(new Map([[FILE_UTENTI, formattaJson(dati)]]));
  return {
    ok: true,
    eliminati: trovati.length,
    messaggio:
      trovati.length === 1
        ? "Utente eliminato."
        : `${trovati.length} utenti eliminati.`,
  };
};
