// ---------- bandiere: creare, sostituire ed eliminare le immagini (Img/Icons/Bandiere/<Nome>.<ext>) ----------
const MAX_BANDIERA_MB = 50;
let bandieraFile = null;
let bandieraScelta = null; // immagine della cartella selezionata nella galleria
let bandieraUrlLocale = null;
const nomeCartellaBandiera = (nome) =>
  String(nome || "")
    .normalize("NFD")
    .replace(/[\u0300-\u036f]/g, "")
    .replace(/[^A-Za-z0-9]+/g, "_")
    .replace(/^_+|_+$/g, "")
    .slice(0, 48)
    .replace(/_+$/g, "");
const selezioneBandiere = creaSelezione({
  contenitore: $("#b-barra-box"),
  singolare: "bandiera",
  plurale: "bandiere",
  genere: "f",
  endpoint: "/api/gestione/bandiere/elimina-multiplo",
  campo: "codici",
  descrivi: (codici) => {
    const nomi = codici.map(
      (c) => (paesi.find((p) => p.codice === c) || { nome: c }).nome,
    );
    return `${nomi.join(", ")}: verranno tolte dal catalogo e i file cancellati da Img/Icons/Bandiere. Quelle ancora usate nei giri restano.`;
  },
  ridisegna: () => disegnaBandiere(),
});
const usiBandiera = (codice) =>
  giri.filter((g) => String(g.luogo || "").includes(`{${codice}}`)).length;
// Mostra (in sola lettura) il codice che il server ricava dal nome.
const mostraCodiceIso = async () => {
  const nome = $("#b-nome").value.trim();
  const esito = nome
    ? await api(
        `/api/gestione/bandiere/codice?nome=${encodeURIComponent(nome)}`,
      )
    : null;
  // Se intanto il nome è cambiato, questa risposta è vecchia.
  if (nome !== $("#b-nome").value.trim()) return;
  // Il codice compare solo quando la nazione è completa (bandiere-nazioni.js).
  const valida = window.nazioneValida?.() !== false;
  if (document.activeElement === $("#b-iso")) return;
  $("#b-iso").value = esito?.ok && valida ? esito.codice : "";
};
const percorsoBandiera = () => {
  mostraCodiceIso();
  const cartella = nomeCartellaBandiera($("#b-nome").value);
  const codice = $("#b-codice").value;
  const attuale = paesi.find((p) => p.codice === codice);
  let estensione = attuale ? attuale.file.split(".").pop() : "png";
  if (bandieraFile) {
    const tipo = bandieraFile.type;
    estensione =
      tipo === "image/jpeg" ? "jpg" : tipo === "image/webp" ? "webp" : "png";
  }
  $("#b-percorso").textContent = bandieraScelta
    ? `Userà l'immagine Img/Icons/Bandiere/${bandieraScelta}`
    : cartella
      ? `Verrà salvata in Img/Icons/Bandiere/${cartella}.${estensione}`
      : "Il file prende il nome che scrivi qui.";
};
const scegliFileBandiera = (file) => {
  if (file && !/^image\/(png|jpeg|webp)$/.test(file.type)) {
    $("#b-stato").textContent = "Usa un'immagine PNG, JPG o WebP.";
    return;
  }
  if (file && file.size > MAX_BANDIERA_MB * 1024 * 1024) {
    $("#b-stato").textContent = `L'immagine supera ${MAX_BANDIERA_MB} MB.`;
    return;
  }
  bandieraFile = file || null;
  if (bandieraFile) {
    bandieraScelta = null;
    segnaBandieraScelta();
  }
  if (bandieraUrlLocale) URL.revokeObjectURL(bandieraUrlLocale);
  bandieraUrlLocale = null;
  const anteprima = $("#b-anteprima");
  if (!bandieraFile) {
    $("#b-stato").textContent = "";
  } else {
    bandieraUrlLocale = URL.createObjectURL(bandieraFile);
    anteprima.src = bandieraUrlLocale;
    anteprima.hidden = false;
    $("#b-stato").textContent =
      `${bandieraFile.name} · ${Math.ceil(bandieraFile.size / 1024)} KB`;
  }
  percorsoBandiera();
};
// Evidenzia nella galleria l'immagine selezionata.
const segnaBandieraScelta = () =>
  $("#b-galleria")
    .querySelectorAll("button")
    .forEach((v) =>
      v.setAttribute("aria-pressed", String(v.dataset.file === bandieraScelta)),
    );
const azzeraBandiera = () => {
  bandieraScelta = null;
  $("#b-codice").value = "";
  $("#b-nome").value = "";
  $("#b-file").value = "";
  $("#b-anteprima").hidden = true;
  $("#b-anteprima").removeAttribute("src");
  $("#b-drop-testo").textContent =
    "Trascina qui un'immagine oppure scegli un file";
  $("#b-stato").textContent = "";
  $("#b-salva-testo").textContent = "Salva bandiera";
  scegliFileBandiera(null);
};
const modificaBandiera = (p) => {
  azzeraBandiera();
  $("#b-codice").value = p.codice;
  $("#b-nome").value = p.nome;
  $("#b-anteprima").src = p.src;
  $("#b-anteprima").hidden = false;
  $("#b-drop-testo").textContent =
    "Trascina una nuova immagine per sostituirla (facoltativo)";
  $("#b-salva-testo").textContent = "Salva modifiche";
  bandieraScelta = p.mancante ? null : p.file;
  percorsoBandiera();
  apriDlg("dlg-bandiera", `Modifica ${p.nome}`, "t-bandiera");
};
