const avatarUtente = (u) => {
  const file = String(u.avatar || "");
  if (!file || /[\\/]/.test(file))
    return { avatarSrc: "", avatarMancante: !!file };
  const completo = assoluto(`${CARTELLA_AVATAR}/${file}`);
  if (!fs.existsSync(completo)) return { avatarSrc: "", avatarMancante: true };
  const v = Math.round(fs.statSync(completo).mtimeMs);
  return {
    avatarSrc: `/img/About_US/${encodeURIComponent(file)}?v=${v}`,
    avatarMancante: false,
  };
};
const elencoUtenti = () =>
  leggiUtenti().map((u) => ({ ...u, ...avatarUtente(u) }));
const pulisciUtente = (u) => {
  const t = (k) => String(u[k] ?? "").trim();
  const username = t("username");
  if (!/^[\w.\-]{2,40}$/.test(username))
    throw new Error(
      "Username non valido: 2-40 caratteri tra lettere, numeri, punto, trattino e underscore.",
    );
  if (/[<>]/.test(t("name") + t("description")))
    throw new Error("Nome e descrizione non possono contenere < o >.");
  const avatar = t("avatar");
  if (avatar && !/^[\w.\- ]+\.(jpe?g|png|webp|gif|svg)$/i.test(avatar))
    throw new Error("Avatar: scrivi solo il nome del file (es. AvatarNM.jpg).");
  const komoot = t("komootUrl");
  if (komoot && !/^https?:\/\/[^\s"<>]+$/i.test(komoot))
    throw new Error("Il link Komoot deve iniziare con http:// o https://.");
  const out = {
    name: t("name"),
    username,
    description: t("description"),
    avatar,
    komootUrl: komoot,
    visibleInTeam: !!u.visibleInTeam,
  };
  for (const k of ["name", "description", "avatar", "komootUrl"])
    if (!out[k]) delete out[k];
  return out;
};
const salvaUtente = (body) => {
  const dati = leggi(FILE_UTENTI);
  const lista = dati.users || [];
  const nuovo = pulisciUtente(body);
  const prima = body.originale
    ? lista.findIndex((x) => x.username === body.originale)
    : -1;
  if (body.originale && prima < 0)
    throw new Error("L'utente da modificare non esiste più.");
  if (
    lista.some(
      (x, i) =>
        i !== prima &&
        x.username.toLowerCase() === nuovo.username.toLowerCase(),
    )
  )
    throw new Error("Esiste già un utente con questo username.");
  if (prima >= 0) lista[prima] = nuovo;
  else lista.push(nuovo);
  dati.users = lista;
  scriviTransazione(new Map([[FILE_UTENTI, formattaJson(dati)]]));
  return {
    ok: true,
    messaggio: prima >= 0 ? "Utente modificato." : "Utente aggiunto.",
  };
};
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
