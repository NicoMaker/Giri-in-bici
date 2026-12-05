// ordinamento.js — continua dati-condivisi.js.

window.DatiGiri = window.DatiGiri || {};

((D) => {
  "use strict";

  // Aggancia i click sul gruppo di bottoni "Ordina per" (un solo
  // "attivo" alla volta) e richiama "alCambio" col nuovo criterio a
  // ogni click. Restituisce un oggetto con "leggi()" per sapere in
  // ogni momento il criterio attualmente scelto.
  D.inizializzaBottoniOrdine = (idGruppo, alCambio) => {
    const gruppo = document.getElementById(idGruppo);
    if (!gruppo)
      return {
        leggi: () => "alfabetico",
      };

    const bottoni = gruppo.querySelectorAll(".criterio-ordine__pulsante");
    let criterioAttuale = "alfabetico";

    bottoni.forEach((bottone) => {
      if (bottone.classList.contains("attivo")) {
        criterioAttuale = bottone.getAttribute("data-criterio") || "alfabetico";
      }
      bottone.addEventListener("click", () => {
        bottoni.forEach((b) => {
          b.classList.remove("attivo");
          b.setAttribute("aria-pressed", "false");
        });
        bottone.classList.add("attivo");
        bottone.setAttribute("aria-pressed", "true");
        criterioAttuale = bottone.getAttribute("data-criterio") || "alfabetico";
        alCambio(criterioAttuale);
      });
    });

    return {
      leggi: () => criterioAttuale,
    };
  };
})(window.DatiGiri);
