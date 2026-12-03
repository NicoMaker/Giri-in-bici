// ---------- sezione Immagini: caricamento, ridisegno e aggiornamenti automatici ----------
const imDisegna = () => {
  if (!baDati || !imDati) return;
  imDisegnaMadonnina();
  imDisegnaCategorie();
  imDisegnaGruppi();
  imDisegnaBandiere();
};
const imCarica = async () => {
  await baCarica(); // dati delle bici (Madonnina e categorie)
  const [immagini, stagioni, catalogo] = await Promise.all([
    api("/api/gestione/immagini"),
    api("/api/gestione/stagioni"),
    api("/api/gestione/paesi"),
  ]);
  if (!immagini.ok) return avvisa(immagini.errore, true);
  imDati = immagini;
  if (catalogo.ok) paesi = catalogo.paesi;
  if (stagioni.ok) imPeriodi = stagioni.stagioni;
  imDisegna();
  imDisegnaSelettoriFoto();
  await iaCarica();
};
$("#im-foto-stagione").addEventListener("change", imDisegnaPeriodi);
$("#im-foto-periodo").addEventListener("change", imCaricaFoto);
$("#im-foto-aggiungi").replaceChildren(
  imBottoneFile(
    "Aggiungi foto (.jpg)",
    "plus",
    "image/jpeg",
    true,
    imAggiungiFoto,
    "btn primario",
    () => ({
      accetta: /\.jpe?g$/i,
      cartella: `${imScelta().stagione}/`,
      prima: `/${imScelta().periodo}/`,
    }),
  ),
);
document.addEventListener("sezione", (e) => {
  if (e.detail === "immagini") imCarica();
});
// Quando cambia qualcosa (anche da fuori) ridisegno senza ricaricare la pagina.
window.addEventListener("bandiere:aggiornate", () => imDati && imCarica());
window.addEventListener("bici:caricata", imDisegna);
if (!document.querySelector('[data-sezione="immagini"]').hidden) imCarica();
