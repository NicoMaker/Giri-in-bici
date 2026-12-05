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
// Salva l'immagine di un utente in img/About_US/Avatar<username>.<ext> e restituisce il nome del file.
// Il tipo si riconosce dai byte del file (non dal nome): accetto solo PNG, JPG e WebP fino a 5 MB.
const estensioneAvatar = (buffer) => {
  if (!Buffer.isBuffer(buffer) || buffer.length < 12)
    throw new Error("Il file dell'avatar non è valido: immagine vuota.");
  if (buffer.length > 5 * 1024 * 1024)
    throw new Error("L'immagine è troppo grande: il limite è 5 MB.");
  const png = Buffer.from([0x89, 0x50, 0x4e, 0x47, 0x0d, 0x0a, 0x1a, 0x0a]);
  if (buffer.subarray(0, 8).equals(png)) return "png";
  if (buffer[0] === 0xff && buffer[1] === 0xd8 && buffer[2] === 0xff)
    return "jpg";
  if (
    buffer.toString("ascii", 0, 4) === "RIFF" &&
    buffer.toString("ascii", 8, 12) === "WEBP"
  )
    return "webp";
  throw new Error("Avatar: usa un'immagine PNG, JPG o WebP valida.");
};
const salvaAvatarUtente = (username, buffer) => {
  const nome = String(username || "").trim();
  if (!/^[\w.\-]{2,40}$/.test(nome))
    throw new Error(
      "Username non valido: scrivilo prima di caricare l'immagine.",
    );
  const estensione = estensioneAvatar(buffer);
  // Se la stessa immagine è già nella cartella la riuso: niente copie.
  const identica = trovaImmagineIdentica(CARTELLA_AVATAR, buffer);
  if (identica)
    return {
      ok: true,
      avatar: identica,
      riusata: true,
      messaggio: `Questa immagine è già presente (${identica}): la uso senza crearne una copia.`,
    };
  const cartella = assoluto(CARTELLA_AVATAR);
  fs.mkdirSync(cartella, { recursive: true });
  // Il nome è Avatar<username>.<ext>; se quel file lo usa un altro utente non lo sovrascrivo,
  // altrimenti gli cambierei la foto: ne creo uno nuovo con un numero in fondo.
  let file = `Avatar${nome}.${estensione}`;
  for (
    let n = 2;
    fs.existsSync(path.join(cartella, file)) &&
    utentiCheUsanoAvatar(file, nome).length;
    n++
  )
    file = `Avatar${nome}-${n}.${estensione}`;
  // Se l'utente aveva già un avatar con questo nome ma un'altra estensione, tolgo quello vecchio
  // (solo se non lo usa nessun altro).
  for (const esistente of fs.readdirSync(cartella))
    if (
      esistente !== file &&
      path.parse(esistente).name.toLowerCase() ===
        `avatar${nome}`.toLowerCase() &&
      !utentiCheUsanoAvatar(esistente, nome).length
    )
      fs.rmSync(path.join(cartella, esistente), { force: true });
  fs.writeFileSync(path.join(cartella, file), buffer);
  return {
    ok: true,
    avatar: file,
    messaggio: `Immagine salvata in ${CARTELLA_AVATAR}/${file}.`,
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
