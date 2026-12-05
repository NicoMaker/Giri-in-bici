// stato.js — continua classifica-controlli.js.

window.ClassificaControlli = window.ClassificaControlli || {};

((C) => {
  "use strict";

  // crea: passo 1 di 3
  mClassificaControlli.creaParte1 = (ctx) => {
    ctx.opzioni = ctx.opzioni || {};

    if (!ctx.contenitore) {
      return {
        valore: {
          aggiornaLimiti: () => {},
          stato: () => ({
            ordine: "desc",
            min: null,
            max: null,
            testo: "",
          }),
          azzeraPulsanti: () => {},
          azzeraRicerca: () => {},
          azzeraTutto: () => {},
        },
      };
    }

    ctx.bottoniOrdine = ctx.contenitore.querySelectorAll("[data-ordine]");
    ctx.inputMin = ctx.contenitore.querySelector('[data-range="min"]');
    ctx.inputMax = ctx.contenitore.querySelector('[data-range="max"]');
    ctx.bottoneMin = ctx.contenitore.querySelector('[data-azione="min"]');
    ctx.bottoneMax = ctx.contenitore.querySelector('[data-azione="max"]');
    ctx.bottoniReset = ctx.contenitore.querySelectorAll(
      '[data-azione^="reset"]',
    );
    ctx.inputRicerca = ctx.contenitore.querySelector("[data-ricerca]");

    // L'ordine di partenza è quello segnato "attivo" nel markup (di
    // solito "desc"): la pagina Classifica può averlo già impostato
    // leggendolo dall'indirizzo (?ordine=asc, vedi stato-url.js).
    const ordineIniziale = ctx.contenitore.querySelector(
      "[data-ordine].attivo",
    );
    ctx.ordineAttuale = ordineIniziale ? ordineIniziale.dataset.ordine : "desc";
    ctx.limiti = { min: 0, max: 0 };

    const numeroOVuoto = (campo) => {
      if (!campo || campo.value === "") return null;
      const numero = Number(campo.value);
      return Number.isNaN(numero) ? null : numero;
    };

    ctx.leggiStato = () => {
      return {
        ordine: ctx.ordineAttuale,
        min: numeroOVuoto(ctx.inputMin),
        max: numeroOVuoto(ctx.inputMax),
        // Già normalizzato qui (minuscolo, senza accenti): chi
        // riceve lo stato non deve rifarlo ogni volta da capo.
        testo: mClassificaControlli.normalizzaTesto(
          ctx.inputRicerca ? ctx.inputRicerca.value : "",
        ),
      };
    };

    ctx.notifica = () => {
      if (typeof ctx.opzioni.onCambia === "function") {
        // Tiene ferma la pagina mentre si ridisegna (nessun salto).
        const prima = ctx.contenitore.getBoundingClientRect().top;
        ctx.opzioni.onCambia(ctx.leggiStato());
        const differenza = ctx.contenitore.getBoundingClientRect().top - prima;
        if (differenza) window.scrollBy(0, differenza);
      }
    };

    Array.prototype.forEach.call(ctx.bottoniOrdine, (bottone) => {
      bottone.addEventListener("click", () => {
        if (bottone.dataset.ordine === ctx.ordineAttuale) return;
        ctx.ordineAttuale = bottone.dataset.ordine;
        Array.prototype.forEach.call(ctx.bottoniOrdine, (b) => {
          const attivo = b === bottone;
          b.classList.toggle("attivo", attivo);
          b.setAttribute("aria-pressed", attivo ? "true" : "false");
        });
        ctx.notifica();
      });
    });

    // Il campo si scrive libero: qualsiasi numero, anche fuori dai km
    // davvero presenti nei dati (es. "100" quando il minimo vero è più
    // alto). Se non corrisponde a niente, il filtro mostrerà "nessun
    // risultato" invece di correggere da solo quello che si è scritto.
    if (ctx.inputMin) ctx.inputMin.addEventListener("input", ctx.notifica);
    if (ctx.inputMax) ctx.inputMax.addEventListener("input", ctx.notifica);
  };
})(window.ClassificaControlli);
