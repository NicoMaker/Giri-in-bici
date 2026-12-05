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
                          title: `img/About_US/${u.avatar}`,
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

// ---------- scegliere tra le immagini già presenti (senza crearne copie) ----------
galleriaAvatar = galleriaImmagini({
  vuoto: "Nessuna immagine in img/About_US: caricane una qui sopra.",
  onCambio: ([file]) => {
    // Scegliere (o togliere la scelta) cambia solo il nome file: non si carica e non si copia nulla.
    azzeraAvatarScelto();
    $("#u-avatar").value = file || "";
    aggiornaAnteprimaAvatar();
  },
  onElimina: async (voce) => {
    const esito = await api("/api/gestione/utenti/avatar/elimina", {
      file: voce.file,
      tranne: $("#u-originale").value,
    });
    if (!esito.ok) return avvisa(esito.errore, true);
    if ($("#u-avatar").value.trim() === voce.file) {
      $("#u-avatar").value = "";
      aggiornaAnteprimaAvatar();
    }
    avvisa(esito.messaggio);
    await caricaAvatarPresenti();
    await dopoModifica();
  },
});
$("#u-presenti").replaceChildren(galleriaAvatar.el);
async function caricaAvatarPresenti() {
  const r = await api("/api/gestione/utenti/avatar-presenti");
  if (!r.ok) return;
  galleriaAvatar.imposta(
    r.immagini.map((i) => ({
      file: i.file,
      src: i.src,
      etichetta: i.usatoDa.length
        ? i.usatoDa.map((u) => "@" + u).join(", ")
        : "Non usata",
      avviso: !i.usatoDa.length,
      titolo: i.usatoDa.length
        ? `${i.file} · usata da ${i.usatoDa.join(", ")}`
        : `${i.file} · non usata da nessuno`,
    })),
    [$("#u-avatar").value.trim()],
  );
}

// ---------- caricamento immagine profilo ----------
const TIPI_AVATAR = ["image/png", "image/jpeg", "image/webp"];
const LATO_AVATAR = 512;
const MAX_AVATAR = 5 * 1024 * 1024;
// Ritaglia al centro in un quadrato di LATO_AVATAR px: l'avatar si vede piccolo e tondo,
// quindi una foto da telefono da 6 MB non serve (e non appesantisce il repository).
const ritagliaAvatar = async (file) => {
  try {
    const bitmap = await createImageBitmap(file);
    const lato = Math.min(bitmap.width, bitmap.height);
    const arrivo = Math.min(lato, LATO_AVATAR);
    const tela = document.createElement("canvas");
    tela.width = tela.height = arrivo;
    tela
      .getContext("2d")
      .drawImage(
        bitmap,
        (bitmap.width - lato) / 2,
        (bitmap.height - lato) / 2,
        lato,
        lato,
        0,
        0,
        arrivo,
        arrivo,
      );
    bitmap.close?.();
    const tipo = file.type === "image/png" ? "image/png" : "image/jpeg";
    const blob = await new Promise((ok) => tela.toBlob(ok, tipo, 0.9));
    return blob && blob.size < file.size ? blob : file;
  } catch {
    return file; // se il browser non sa ritagliarla, carico l'originale
  }
};
const scegliAvatar = async (file) => {
  if (!file) return;
  if (!TIPI_AVATAR.includes(file.type))
    return avvisa("Usa un'immagine PNG, JPG o WebP.", true);
  if (file.size > MAX_AVATAR)
    return avvisa("L'immagine è troppo grande: il limite è 5 MB.", true);
  liberaAnteprima();
  avatarScelto = await ritagliaAvatar(file);
  avatarAnteprimaUrl = URL.createObjectURL(avatarScelto);
  $("#u-drop-testo").textContent = `${file.name} · pronta da salvare`;
  aggiornaAnteprimaAvatar();
};
// Carica l'immagine scelta (se c'è) e scrive il nome del file nel campo Avatar. Restituisce false se fallisce.
const caricaAvatarScelto = async () => {
  if (!avatarScelto) return true;
  const username = $("#u-username").value.trim();
  if (!username) {
    avvisa("Scrivi prima lo username: serve a dare il nome al file.", true);
    return false;
  }
  try {
    const url = new URL("/api/gestione/utenti/avatar", window.location.href);
    url.searchParams.set("username", username);
    const risposta = await fetch(url, {
      method: "POST",
      headers: {
        "Content-Type": avatarScelto.type || "application/octet-stream",
      },
      body: avatarScelto,
    });
    const esito = await risposta.json().catch(() => ({}));
    if (!risposta.ok || !esito.ok) {
      avvisa(esito.errore || "Caricamento dell'immagine non riuscito.", true);
      return false;
    }
    $("#u-avatar").value = esito.avatar;
    azzeraAvatarScelto();
    if (esito.riusata) avvisa(esito.messaggio);
    caricaAvatarPresenti();
    return true;
  } catch {
    avvisa(
      "Il server non risponde. Controlla che `node scripts/server.js` sia acceso.",
      true,
    );
    return false;
  }
};
$("#u-file").addEventListener("change", (e) =>
  scegliAvatar(e.target.files?.[0]),
);
$("#u-drop").addEventListener("dragover", (e) => {
  e.preventDefault();
  $("#u-drop").classList.add("in-trascinamento");
});
$("#u-drop").addEventListener("dragleave", () =>
  $("#u-drop").classList.remove("in-trascinamento"),
);
$("#u-drop").addEventListener("drop", (e) => {
  e.preventDefault();
  $("#u-drop").classList.remove("in-trascinamento");
  scegliAvatar(e.dataTransfer?.files?.[0]);
});
$("#u-rimuovi-avatar").addEventListener("click", () => {
  azzeraAvatarScelto();
  $("#u-avatar").value = "";
  aggiornaAnteprimaAvatar();
});
$("#dlg-utente").addEventListener("close", azzeraAvatarScelto);
