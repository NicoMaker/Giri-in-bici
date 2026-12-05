// ---------- bici ----------
// Sezione "Bici": catalogo delle bici, frase e immagine della schermata iniziale, categorie
// e immagini d'intestazione di ogni categoria. Tutto si modifica ed elimina da qui.
// Le funzioni e le variabili iniziano con "ba" per non scontrarsi con le altre sezioni.
let baDati = null;
let baVersione = Date.now();
let baFileHome = null;
let baHomeModificata = false;
const BA_MAX_BYTE = 15 * 1024 * 1024;
// Stessa frase che la pagina Bici del sito usa quando non ne è stata scritta un'altra.
const BA_FRASE_DEFAULT =
  "La Madonnina in Bici ci ricorda perché pedaliamo: benessere, salute e libertà a ogni giro di pedale.";

const baLeggiFile = (file) =>
  new Promise((ok, no) => {
    if (file.size > BA_MAX_BYTE) {
      no(new Error(`"${file.name}" supera il limite di 15 MB.`));
      return;
    }
    const lettore = new FileReader();
    lettore.onload = () =>
      ok({ nome: file.name, base64: String(lettore.result).split(",")[1] });
    lettore.onerror = () => no(new Error("Non riesco a leggere il file."));
    lettore.readAsDataURL(file);
  });
const baNomeFile = (url) => decodeURIComponent(String(url).split("/").pop());
const baSottopercorso = (url) =>
  decodeURIComponent(String(url).replace(/^\/img\/Bici\//i, ""));
// Immagine vera se il file esiste, altrimenti un riquadro con l'icona.
const baImmagine = (immagine, classe, alt) => {
  const segnaposto = () =>
    el(
      "div",
      {
        class: `${classe} ba-img-mancante`,
        title:
          immagine && immagine.url
            ? `Non trovo ${immagine.url}`
            : "Nessuna immagine",
      },
      ico("image"),
    );
  if (!immagine || !immagine.url || immagine.esiste === false)
    return segnaposto();
  const img = el("img", {
    class: classe,
    src: `${encodeURI(immagine.url)}?v=${baVersione}`,
    alt,
    loading: "lazy",
  });
  img.addEventListener("error", () => img.replaceWith(segnaposto()), {
    once: true,
  });
  return img;
};
const baBottone = (icona, testo, onclick, classe = "btn", titolo) =>
  el(
    "button",
    { class: classe, type: "button", onclick, title: titolo || testo },
    ...conIcona(icona, testo),
  );
const baEtichettaCategoria = (id) => {
  const c = baDati && baDati.categorie.find((x) => x.id === id);
  return c ? c.etichetta : id;
};
