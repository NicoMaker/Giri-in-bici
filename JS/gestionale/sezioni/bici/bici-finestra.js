// bici-finestra.js — continua bici-anteprima.js.
const baApriBici = (b) => {
  baFileBici = null;
  $("#bk-file").value = "";
  $("#bk-originale").value = b ? b.nome : "";
  $("#bk-nome").value = b ? b.nome : "";
  $("#bk-tipo").replaceChildren(
    ...baDati.categorie.map((c) =>
      el("option", { value: c.id, text: c.etichetta }),
    ),
  );
  const filtro = $("#ba-filtro-cat").value;
  $("#bk-tipo").value = b
    ? b.tipo
    : baDati.categorie.some((c) => c.id === filtro)
      ? filtro
      : baDati.categorie[0].id;
  $("#bk-anno").value = b ? b.anno : new Date().getFullYear();
  $("#bk-freni").value = b ? b.tipo_freni : "";
  $("#bk-materiale").value = b ? b.materiale : "";
  $("#bk-ruote").value = b ? b.misura_ruote : "";
  $("#bk-avanti").value = b ? b.avanti : "";
  $("#bk-dietro").value = b ? b.dietro : "";
  const suggerimenti = (campo, base) => [
    ...new Set([...base, ...baDati.bici.map((x) => x[campo])].filter(Boolean)),
  ];
  $("#bk-lista-freni").replaceChildren(
    ...suggerimenti("tipo_freni", ["Disco", "Pattino"]).map((v) =>
      el("option", { value: v }),
    ),
  );
  $("#bk-lista-materiali").replaceChildren(
    ...suggerimenti("materiale", [
      "Acciaio",
      "Alluminio",
      "Fibra di Carbonio",
    ]).map((v) => el("option", { value: v })),
  );
  const presenti = $("#bk-presenti");
  presenti.replaceChildren(
    el("option", { value: "", text: "— nessuna: carico un file —" }),
    ...baDati.immaginiPresenti.map((im) =>
      el("option", {
        value: im.url,
        text: `${baSottopercorso(im.url)}${im.usi ? "" : " (non usata)"}`,
      }),
    ),
  );
  presenti.value = b ? b.immagine : "";
  if (b && presenti.value !== b.immagine) {
    // l'immagine della bici manca dalla cartella: la lascio selezionabile ma segnalata
    presenti.append(
      el("option", {
        value: b.immagine,
        text: `${b.immagine} (file mancante)`,
      }),
    );
    presenti.value = b.immagine;
  }
  $("#bk-tutte").checked = false;
  baDisegnaGalleriaBici();
  $("#bk-salva-testo").textContent = b ? "Salva modifiche" : "Salva bici";
  apriDlg("dlg-bici", b ? "Modifica bici" : "Nuova bici", "t-bici-dlg");
  baAggiornaAnteprimaBici();
  $("#bk-nome").focus();
};
$("#bk-presenti").addEventListener("change", () => {
  baFileBici = null;
  $("#bk-file").value = "";
  baAggiornaAnteprimaBici();
});
$("#bk-file").addEventListener("change", (e) =>
  baScegliFileBici(e.target.files[0]),
);
{
  const zona = $("#bk-drop");
  for (const nome of ["dragenter", "dragover"])
    zona.addEventListener(nome, (e) => {
      e.preventDefault();
      zona.classList.add("in-trascinamento");
    });
  for (const nome of ["dragleave", "drop"])
    zona.addEventListener(nome, (e) => {
      e.preventDefault();
      zona.classList.remove("in-trascinamento");
    });
  zona.addEventListener("drop", (e) =>
    baScegliFileBici(e.dataTransfer.files[0]),
  );
}
$("#form-bici").addEventListener("submit", async (e) => {
  e.preventDefault();
  const corpo = {
    originale: $("#bk-originale").value,
    nome: $("#bk-nome").value,
    tipo: $("#bk-tipo").value,
    tipo_freni: $("#bk-freni").value,
    materiale: $("#bk-materiale").value,
    misura_ruote: $("#bk-ruote").value,
    avanti: $("#bk-avanti").value,
    dietro: $("#bk-dietro").value,
    anno: $("#bk-anno").value,
    immagine: $("#bk-presenti").value,
  };
  try {
    if (baFileBici) corpo.file = await baLeggiFile(baFileBici);
  } catch (errore) {
    avvisa(errore.message, true);
    return;
  }
  occupato("Salvo la bici…");
  try {
    await chiama("/api/gestione/bici/salva", corpo, async () => {
      $("#dlg-bici").close();
      baLiberaAnteprima();
      await baCarica();
    });
  } finally {
    occupato();
  }
});
