// ---------- utenti ----------
let utenti = [];
const selUtenti = creaSelezione({
  contenitore: $("#u-barra-box"),
  singolare: "utente",
  plurale: "utenti",
  endpoint: "/api/gestione/utenti/elimina-multiplo",
  campo: "usernames",
  descrivi: (nomi) => {
    const elenco = nomi.map((n) => {
      const u = utenti.find((x) => x.username === n);
      return u ? `${nomeUtente(u)} (@${u.username})` : n;
    });
    return `${elenco.slice(0, 6).join(", ")}${elenco.length > 6 ? ` e altri ${elenco.length - 6}` : ""} saranno rimossi dall'elenco.`;
  },
  ridisegna: () => disegnaUtenti(),
});
// Immagine scelta o trascinata nel modulo, non ancora caricata sul server (già ritagliata in quadrato).
let avatarScelto = null;
let avatarAnteprimaUrl = "";
// Galleria delle immagini già presenti in Img/About_US (creata in utenti-elenco.js).
let galleriaAvatar = null;
const liberaAnteprima = () => {
  if (avatarAnteprimaUrl) URL.revokeObjectURL(avatarAnteprimaUrl);
  avatarAnteprimaUrl = "";
};
const azzeraAvatarScelto = () => {
  avatarScelto = null;
  liberaAnteprima();
  $("#u-file").value = "";
  $("#u-drop-testo").textContent = TESTO_DROP_AVATAR;
};
const TESTO_DROP_AVATAR =
  "Trascinala qui o scegli un file · PNG, JPG o WebP, max 50 MB";
const azzeraUtente = () => {
  azzeraAvatarScelto();
  $("#u-originale").value = "";
  for (const i of ["username", "name", "description", "avatar", "komoot"])
    $(`#u-${i}`).value = "";
  $("#u-visibile").value = "1";
  aggiornaAnteprimaAvatar();
  caricaAvatarPresenti();
};
const nomeUtente = (u) => u.name || u.username;
// Avatar vero se il file esiste in Img/About_US, altrimenti un'icona (con il motivo nel suggerimento).
const avatarUtenteNodo = (u, grande = false) => {
  const classe = `utente-avatar${grande ? " utente-avatar--grande" : ""}`;
  const icona = () =>
    el(
      "div",
      {
        class: `${classe} utente-avatar--icona`,
        title: u.avatarMancante
          ? `Avatar non trovato: Img/About_US/${u.avatar}`
          : "Nessun avatar",
      },
      ico(u.avatarMancante ? "alert" : "user"),
    );
  if (!u.avatarSrc) return icona();
  const img = el("img", {
    class: `${classe} utente-avatar--img`,
    src: u.avatarSrc,
    alt: `Avatar di ${nomeUtente(u)}`,
    loading: "lazy",
  });
  img.addEventListener("error", () => img.replaceWith(icona()), { once: true });
  return img;
};
// Anteprima dell'avatar scritto nel modulo (si aggiorna mentre scrivi il nome del file).
function aggiornaAnteprimaAvatar() {
  const box = $("#u-avatar-anteprima");
  if (!box) return;
  if (galleriaAvatar)
    galleriaAvatar.seleziona(avatarScelto ? "" : $("#u-avatar").value.trim());
  if (avatarScelto) {
    box.replaceChildren(
      el("img", {
        class: "utente-avatar utente-avatar--img utente-avatar--grande",
        src: avatarAnteprimaUrl,
        alt: "Anteprima della nuova immagine",
      }),
    );
    return;
  }
  const file = $("#u-avatar").value.trim();
  const noto = utenti.find((u) => u.avatar === file && u.avatarSrc);
  box.replaceChildren(
    avatarUtenteNodo(
      noto
        ? noto
        : file && /^[\w.\- ]+\.(jpe?g|png|webp|gif|svg)$/i.test(file)
          ? {
              username: file,
              avatar: file,
              avatarSrc: `/Img/About_US/${encodeURIComponent(file)}?v=${Date.now()}`,
              avatarMancante: true,
            }
          : { username: "?", avatar: "" },
      true,
    ),
  );
}
const utentiVisibili = () => {
  const q = norm($("#u-filtro").value.trim());
  return utenti.filter(
    (u) =>
      !q || norm([u.username, u.name, u.description].join(" ")).includes(q),
  );
};
