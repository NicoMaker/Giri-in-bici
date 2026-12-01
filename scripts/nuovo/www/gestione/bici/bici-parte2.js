// ---------- bici: finestre di modifica e collegamenti ----------
let baFileBici = null;
let baAnteprimaUrl = "";
const baLiberaAnteprima = () => {
  if (baAnteprimaUrl) URL.revokeObjectURL(baAnteprimaUrl);
  baAnteprimaUrl = "";
};
const BA_TESTO_DROP = "Trascina qui un'immagine oppure scegli un file";
// Mostra l'anteprima: il file scelto oppure l'immagine già presente nel menu.
const baAggiornaAnteprimaBici = () => {
  const img = $("#bk-anteprima");
  baLiberaAnteprima();
  if (baFileBici) {
    baAnteprimaUrl = URL.createObjectURL(baFileBici);
    img.src = baAnteprimaUrl;
    img.hidden = false;
    $("#bk-drop-testo").textContent = `Nuova immagine: ${baFileBici.name}`;
    return;
  }
  $("#bk-drop-testo").textContent = BA_TESTO_DROP;
  const url = $("#bk-presenti").value;
  if (url) {
    img.src = `${encodeURI(url)}?v=${baVersione}`;
    img.hidden = false;
  } else {
    img.removeAttribute("src");
    img.hidden = true;
  }
};
// Galleria con le miniature: scegli l'immagine da un elenco e la vedi subito.
// Il menu nascosto #bk-presenti resta il "contenitore" del valore scelto.
const baGalleriaBici = galleriaImmagini({
  vuoto: "Nessuna immagine in questa categoria: caricane una qui sopra.",
  onCambio: ([url]) => {
    $("#bk-presenti").value = url || "";
    baFileBici = null;
    $("#bk-file").value = "";
    baAggiornaAnteprimaBici();
  },
});
$("#bk-galleria").replaceChildren(baGalleriaBici.el);
// Mostra le immagini della cartella della categoria scelta (più quella già scelta, sempre visibile).
const baDisegnaGalleriaBici = () => {
  const cat = baDati.categorie.find((c) => c.id === $("#bk-tipo").value);
  const cartella = cat ? `/img/Bici/${cat.cartella}/`.toLowerCase() : "";
  const scelta = $("#bk-presenti").value;
  const tutte = $("#bk-tutte").checked;
  const voci = baDati.immaginiPresenti
    .filter(
      (im) =>
        tutte ||
        im.url === scelta ||
        im.url.toLowerCase().startsWith(cartella),
    )
    .map((im) => ({
      file: im.url,
      src: `${encodeURI(im.url)}?v=${baVersione}`,
      etichetta: im.usi ? "" : "Non usata",
      avviso: !im.usi,
      titolo: baSottopercorso(im.url),
    }));
  baGalleriaBici.imposta(voci, scelta ? [scelta] : []);
};
$("#bk-tipo").addEventListener("change", baDisegnaGalleriaBici);
$("#bk-tutte").addEventListener("change", baDisegnaGalleriaBici);
const baScegliFileBici = (file) => {
  if (file && !/^image\/(png|jpeg|webp|gif)$/.test(file.type)) {
    avvisa("Usa un'immagine PNG, JPG, WebP o GIF.", true);
    return;
  }
  baFileBici = file || null;
  if (baFileBici) {
    $("#bk-presenti").value = "";
    baGalleriaBici.svuotaSelezione();
  }
  baAggiornaAnteprimaBici();
};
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
$("#form-categoria").addEventListener("submit", async (e) => {
  e.preventDefault();
  await chiama(
    "/api/gestione/bici/categorie/salva",
    {
      id: $("#ck-id").value,
      etichetta: $("#ck-nome").value,
      icona: $("#ck-icona").value,
    },
    async () => {
      $("#dlg-categoria").close();
      await baCarica();
    },
  );
});
$("#nuova-bici").addEventListener("click", () => {
  if (!baDati) return;
  baApriBici(null);
});
$("#nuova-categoria").addEventListener("click", () => {
  if (!baDati) return;
  baApriCategoria(null);
});
$("#ba-filtro").addEventListener("input", () => baDati && baDisegnaLista());
$("#ba-filtro-cat").addEventListener(
  "change",
  () => baDati && baDisegnaLista(),
);
$("#dlg-bici").addEventListener("close", baLiberaAnteprima);
// Si legge al primo ingresso nella sezione e a ogni cambiamento di cartelle/JSON arrivato dal server.
document.addEventListener("sezione", (e) => {
  if (e.detail === "bici") baCarica();
});
window.addEventListener("bandiere:aggiornate", () => {
  if (baDati) baCarica();
});
// Se la pagina si apre direttamente su #bici l'evento "sezione" è già passato: carico subito.
if (!document.querySelector('[data-sezione="bici"]').hidden) baCarica();
