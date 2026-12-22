const disegnaUtenti = () => {
  const dati = utentiVisibili();
  $("#u-conteggio").textContent = `${dati.length} di ${utenti.length} utenti`;
  $("#u-lista").replaceChildren(
    ...(dati.length
      ? dati.map((u) => {
          const spunta = selUtenti.casella(u.username, nomeUtente(u));
          return el(
            "article",
            {
              class: `ride utente-scheda${selUtenti.ha(u.username) ? " selezionata" : ""}`,
            },
            el(
              "div",
              { class: "utente-riga" },
              el("label", { class: "spunta" }, spunta),
              avatarUtenteNodo(u),
              el(
                "div",
                { class: "ride-info" },
                el("strong", { text: nomeUtente(u) }),
                el("p", {
                  text: `@${u.username}${u.description ? " · " + u.description : ""}`,
                }),
                el(
                  "div",
                  { class: "ride-meta" },
                  el(
                    "span",
                    {
                      class: `ride-tag ${u.visibleInTeam ? "tag-ok" : "tag-spento"}`,
                    },
                    ico(u.visibleInTeam ? "eye" : "eyeoff"),
                    u.visibleInTeam ? "Visibile nel team" : "Nascosto",
                  ),
                  u.avatar
                    ? el(
                        "span",
                        {
                          class: `ride-tag ${u.avatarMancante ? "tag-avviso" : ""}`,
                          title: `Img/About_US/${u.avatar}`,
                        },
                        ico(u.avatarMancante ? "alert" : "image"),
                        u.avatarMancante ? "Avatar non trovato" : u.avatar,
                      )
                    : null,
                  u.komootUrl
                    ? el(
                        "a",
                        {
                          class: "ride-tag",
                          href: u.komootUrl,
                          target: "_blank",
                          rel: "noopener",
                        },
                        ico("map"),
                        "Komoot",
                      )
                    : null,
                ),
              ),
            ),
            el(
              "div",
              { class: "azioni" },
              el(
                "button",
                {
                  class: "btn",
                  type: "button",
                  onclick: () => {
                    azzeraAvatarScelto();
                    $("#u-originale").value = u.username;
                    $("#u-username").value = u.username;
                    $("#u-name").value = u.name || "";
                    $("#u-description").value = u.description || "";
                    $("#u-avatar").value = u.avatar || "";
                    $("#u-komoot").value = u.komootUrl || "";
                    $("#u-visibile").value = u.visibleInTeam ? "1" : "0";
                    aggiornaAnteprimaAvatar();
                    caricaAvatarPresenti();
                    apriDlg("dlg-utente", "Modifica utente", "t-utente");
                  },
                },
                ...conIcona("edit", "Modifica"),
              ),
              el(
                "button",
                {
                  class: "btn danger",
                  type: "button",
                  onclick: async () => {
                    if (
                      await conferma(
                        "Eliminare l'utente?",
                        `${nomeUtente(u)} (@${u.username}) sarà rimosso dall'elenco.`,
                      )
                    )
                      await chiama(
                        "/api/gestione/utenti/elimina",
                        { username: u.username },
                        dopoModifica,
                      );
                  },
                },
                ...conIcona("trash", "Elimina"),
              ),
              baBottone("image", "Scegli presente", () =>
                avatarPresentePerUtente(u),
              ),
              baBottone("upload", "Carica nuova", () =>
                avatarNuovoPerUtente(u),
              ),
              u.avatar && !u.avatarMancante
                ? baBottone("edit", "Modifica nome", async () => {
                    if (
                      await rinominaImmaginePresente(`Img/About_US/${u.avatar}`)
                    )
                      await dopoModifica();
                  })
                : null,
            ),
          );
        })
      : [
          el(
            "div",
            { class: "empty-state" },
            ico("users", "ico-grande"),
            el("span", { text: "Nessun utente trovato." }),
          ),
        ]),
  );
  selUtenti.aggiorna(
    dati.map((u) => u.username),
    utenti.map((u) => u.username),
  );
};
$("#u-avatar").addEventListener("input", aggiornaAnteprimaAvatar);

const avatarAssegna = (u, avatar) =>
  chiama(
    "/api/gestione/utenti/salva",
    { ...u, originale: u.username, avatar },
    dopoModifica,
  );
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
