const avatarPresentePerUtente = async (u) => {
  const [scelta] = await scegliImmaginiPresenti({
    soloPercorsi: true,
    soloQui: true,
    cartella: "About_US/",
    filtro: (f) => f !== `About_US/${u.avatar}`,
  });
  if (scelta) await avatarAssegna(u, scelta.split("/").pop());
};
const avatarNuovoPerUtente = async (u) => {
  const scelto = await chiediFile("image/png,image/jpeg,image/webp");
  if (!scelto) return;
  const url = new URL("/api/gestione/utenti/avatar", window.location.href);
  url.searchParams.set("username", u.username);
  const r = await fetch(url, {
    method: "POST",
    headers: { "Content-Type": scelto.type },
    body: await ritagliaAvatar(scelto),
  });
  const esito = await r.json().catch(() => ({}));
  if (!r.ok || !esito.ok)
    return avvisa(esito.errore || "Caricamento non riuscito.", true);
  await avatarAssegna(u, esito.avatar);
};
