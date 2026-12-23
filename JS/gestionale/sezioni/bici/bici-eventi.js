// bici-eventi.js — continua bici-anteprima.js.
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
