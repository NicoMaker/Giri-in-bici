// utenti-eventi.js — continua utenti-elenco.js.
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
