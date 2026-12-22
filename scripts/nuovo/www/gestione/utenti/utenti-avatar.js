// utenti-avatar.js — continua utenti-elenco.js.
// ---------- scegliere tra le immagini già presenti (senza crearne copie) ----------
galleriaAvatar = galleriaImmagini({
  onRinomina: async () => {
    await caricaAvatarPresenti();
    await dopoModifica();
  },
  vuoto: "Nessuna immagine in Img/About_US: caricane una qui sopra.",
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
const MAX_AVATAR = 50 * 1024 * 1024;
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
    return avvisa("L'immagine è troppo grande: il limite è 50 MB.", true);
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
