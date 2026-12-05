// eventi.js — continua filtro-multiplo.js.

window.FiltroMultiplo = window.FiltroMultiplo || {};

((FM) => {
  "use strict";

  // crea: passo 4 di 5
  mFiltroMultiplo.creaParte4 = (ctx) => {
    ctx.bottone.addEventListener("click", (evento) => {
      evento.stopPropagation();
      if (ctx.aperto) ctx.chiudi();
      else ctx.apri();
    });

    // --- Ricerca: la selezione segue i risultati ---
    ctx.campoCerca.addEventListener("input", () => {
      ctx.testoRicerca = ctx.campoCerca.value;
      let cambiato = false;
      if (ctx.ricercaAttiva()) {
        const visibili = ctx.indiciVisibili();
        // Nessun risultato: la selezione resta com'è (un elenco
        // vuoto significherebbe "tutte", cioè l'opposto di ciò che
        // si sta cercando).
        if (visibili.length) cambiato = ctx.selezionaSoloQueste(visibili);
      }
      ctx.disegnaLista();
      ctx.aggiornaTesto();
      if (cambiato) ctx.notificaCambio();
    });

    ctx.campoCerca.addEventListener("keydown", (evento) => {
      if (evento.key === "Escape" && ctx.campoCerca.value) {
        // Primo Esc: svuota la ricerca. Il secondo (campo già vuoto)
        // arriva al gestore globale e chiude la tendina.
        evento.preventDefault();
        evento.stopPropagation();
        ctx.svuotaRicerca();
        ctx.disegnaLista();
      } else if (evento.key === "Enter") {
        evento.preventDefault();
        ctx.chiudi();
        ctx.bottone.focus();
      }
    });

    // --- Click su una voce ---
    ctx.listaEl.addEventListener("click", (evento) => {
      const input = evento.target;
      if (!input || input.type !== "checkbox") return;
      const indice = Number(input.dataset.indice);
      const voce = ctx.voci[indice];
      if (!voce) return;
      const aggiungi = evento.ctrlKey || evento.metaKey || evento.shiftKey;

      if (ctx.ricercaAttiva() && !aggiungi) {
        // Con la ricerca attiva un clic sceglie SOLO quella voce; se
        // era già l'unica selezionata, torna a "nessun filtro".
        const eraSoltanto = voce.checked && ctx.selezionati().length === 1;
        ctx.selezionaSoloQueste(eraSoltanto ? [] : [indice]);
      } else {
        voce.checked = input.checked;
      }
      ctx.dopoCambioSelezione();
    });

    // --- Seleziona tutte / Deseleziona tutto: solo sul visibile ---
    ctx.bottoneTutte.addEventListener("click", (evento) => {
      evento.stopPropagation();
      ctx.indiciVisibili().forEach((i) => {
        ctx.voci[i].checked = true;
      });
      ctx.dopoCambioSelezione();
    });
    ctx.bottoneNessuna.addEventListener("click", (evento) => {
      evento.stopPropagation();
      ctx.indiciVisibili().forEach((i) => {
        ctx.voci[i].checked = false;
      });
      ctx.dopoCambioSelezione();
    });
  };
})(window.FiltroMultiplo);
