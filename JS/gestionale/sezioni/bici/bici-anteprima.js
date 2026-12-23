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
  onRinomina: (prima, v) => {
    for (const im of baDati.immaginiPresenti)
      if (im.url === prima) im.url = v.file;
    for (const o of $("#bk-presenti").options)
      if (o.value === prima) {
        o.value = v.file;
        o.textContent = baSottopercorso(v.file);
      }
    baVersione = Date.now();
    baCarica();
  },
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
  const cartella = cat ? `/Img/Bici/${cat.cartella}/`.toLowerCase() : "";
  const scelta = $("#bk-presenti").value;
  const tutte = $("#bk-tutte").checked;
  const voci = baDati.immaginiPresenti
    .filter(
      (im) =>
        tutte || im.url === scelta || im.url.toLowerCase().startsWith(cartella),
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
