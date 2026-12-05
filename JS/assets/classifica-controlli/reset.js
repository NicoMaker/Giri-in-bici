// reset.js — continua classifica-controlli.js.

window.ClassificaControlli = window.ClassificaControlli || {};

((C) => {
  "use strict";

  // crea: passo 2 di 3
  mClassificaControlli.creaParte2 = (ctx) => {
    // "Min"/"Max": per chi non conosce il valore più basso/alto
    // davvero presente nei dati, riempie il campo con quel valore
    // vero (arrotondato) invece di lasciarlo indovinare a occhio.
    if (ctx.bottoneMin) {
      ctx.bottoneMin.addEventListener("click", () => {
        if (ctx.inputMin)
          ctx.inputMin.value = String(Math.floor(ctx.limiti.min));
        ctx.notifica();
      });
    }
    if (ctx.bottoneMax) {
      ctx.bottoneMax.addEventListener("click", () => {
        if (ctx.inputMax)
          ctx.inputMax.value = String(Math.ceil(ctx.limiti.max));
        ctx.notifica();
      });
    }

    // --- Reset a tre vie (vedi l'intestazione del file) ---
    ctx.azzeraPulsanti = () => {
      ctx.ordineAttuale = "desc";
      Array.prototype.forEach.call(ctx.bottoniOrdine, (b) => {
        const attivo = b.dataset.ordine === "desc";
        b.classList.toggle("attivo", attivo);
        b.setAttribute("aria-pressed", attivo ? "true" : "false");
      });
      if (ctx.inputMin) ctx.inputMin.value = "";
      if (ctx.inputMax) ctx.inputMax.value = "";
      if (typeof ctx.opzioni.ripristinaFiltri === "function") {
        ctx.opzioni.ripristinaFiltri();
      }
    };

    ctx.azzeraRicerca = () => {
      if (ctx.inputRicerca) ctx.inputRicerca.value = "";
      if (typeof ctx.opzioni.ripristinaRicerca === "function") {
        ctx.opzioni.ripristinaRicerca();
      }
    };

    Array.prototype.forEach.call(ctx.bottoniReset, (bottone) => {
      bottone.addEventListener("click", () => {
        const azione = bottone.dataset.azione;
        if (azione === "reset-filtri" || azione === "reset-pulsanti") {
          ctx.azzeraPulsanti();
        } else if (azione === "reset-ricerca") {
          ctx.azzeraRicerca();
        } else {
          // "reset-tutto" e il vecchio "reset"
          ctx.azzeraPulsanti();
          ctx.azzeraRicerca();
        }
        ctx.notifica();
      });
    });

    // Testo libero: ogni lettera digitata ridisegna subito, stesso
    // comportamento già scelto sopra per i campi "Da"/"A" (nessuna
    // attesa, nessun pulsante "Cerca" a parte).
    if (ctx.inputRicerca)
      ctx.inputRicerca.addEventListener("input", ctx.notifica);
  };
})(window.ClassificaControlli);
