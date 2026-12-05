// elenco.js — continua filtro-multiplo.js.

window.FiltroMultiplo = window.FiltroMultiplo || {};

((FM) => {
  "use strict";

  // crea: passo 3 di 5
  mFiltroMultiplo.creaParte3 = (ctx) => {
    // Ridisegna SOLO l'elenco (il campo di ricerca sta fuori e non si
    // tocca, così non perde il cursore mentre si scrive).
    ctx.disegnaLista = () => {
      const visibili = ctx.indiciVisibili();
      if (!visibili.length) {
        ctx.listaEl.innerHTML =
          '<li class="filtro-multiplo__vuoto">' +
          (ctx.ricercaAttiva()
            ? "Nessun risultato per «" +
              mFiltroMultiplo.escapeHtml(ctx.testoRicerca.trim()) +
              "»."
            : "Nessuna opzione disponibile.") +
          "</li>";
      } else {
        ctx.listaEl.innerHTML = visibili
          .map((i) => {
            const v = ctx.voci[i];
            return (
              '<li><label class="filtro-multiplo__voce">' +
              '<input type="checkbox" data-indice="' +
              i +
              '"' +
              (v.checked ? " checked" : "") +
              " />" +
              "<span>" +
              mFiltroMultiplo.escapeHtml(v.label) +
              "</span>" +
              "</label></li>"
            );
          })
          .join("");
      }
      ctx.aggiornaAzioni();
    };

    // Riallinea le caselle già in lista a "voci" senza ridisegnare
    // (mantiene scorrimento e focus della lista).
    const sincronizzaCaselle = () => {
      Array.prototype.forEach.call(
        ctx.listaEl.querySelectorAll('input[type="checkbox"]'),
        (input) => {
          input.checked = ctx.voci[Number(input.dataset.indice)].checked;
        },
      );
    };

    ctx.dopoCambioSelezione = () => {
      sincronizzaCaselle();
      ctx.aggiornaTesto();
      ctx.aggiornaAzioni();
      ctx.notificaCambio();
    };

    ctx.svuotaRicerca = () => {
      ctx.testoRicerca = "";
      ctx.campoCerca.value = "";
    };

    ctx.apri = () => {
      if (ctx.bottone.disabled) return;
      ctx.aperto = true;
      ctx.disegnaLista();
      ctx.pannello.hidden = false;
      ctx.bottone.setAttribute("aria-expanded", "true");
      ctx.contenitore.classList.add("filtro-multiplo--aperto");
      if (mFiltroMultiplo.puntatorePreciso())
        ctx.campoCerca.focus({ preventScroll: true });
    };

    ctx.chiudi = () => {
      ctx.aperto = false;
      ctx.pannello.hidden = true;
      ctx.bottone.setAttribute("aria-expanded", "false");
      ctx.contenitore.classList.remove("filtro-multiplo--aperto");
      // La ricerca serve solo a scegliere: alla prossima apertura si
      // rivede la lista intera, con le scelte già fatte.
      ctx.svuotaRicerca();
      ctx.disegnaLista();
    };
  };
})(window.FiltroMultiplo);
