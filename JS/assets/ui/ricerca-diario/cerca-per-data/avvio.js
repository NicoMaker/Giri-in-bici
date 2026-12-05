// avvio.js — continua cerca-per-data.js.

(() => {
  "use strict";

  // cercaGiri: passo 2 di 2
  mCercaPerData.cercaGiriParte2 = (ctx) => {
    if (ctx.risultati.length === 0) {
      if (mCercaPerData.postiRicerca.length) {
        ctx.messaggio.textContent =
          mCercaPerData.postiRicerca.length > 1
            ? "Nessun giro trovato per le date scelte con i posti: " +
              mCercaPerData.postiRicerca.join(", ") +
              "."
            : 'Nessun giro trovato per le date scelte con il posto "' +
              mCercaPerData.postiRicerca[0] +
              '".';
      } else if (ctx.bersagli.length > 1) {
        ctx.messaggio.textContent =
          "Nessun giro trovato per le date scelte. Forse quei giorni siete rimasti a casa!";
      } else {
        ctx.messaggio.textContent =
          "Nessun giro trovato per il " +
          ctx.bersagli[0].etichettaCompleta +
          ". Forse quel giorno siete rimasti a casa!";
      }
      ctx.messaggio.hidden = false;
      return { valore: undefined };
    }

    if (ctx.bersagliSenzaGiri.length && !mCercaPerData.postiRicerca.length) {
      ctx.messaggio.textContent =
        "Nessun giro trovato per: " + ctx.bersagliSenzaGiri.join(", ") + ".";
      ctx.messaggio.hidden = false;
    } else {
      ctx.messaggio.hidden = true;
    }

    mCercaPerData.ultimiRisultati = ctx.risultati;
    mostraOrdinati();
  };

  const cercaGiri = async (valoriDate, valoriPosti) => {
    const ctx = {};
    ctx.valoriDate = valoriDate;
    ctx.valoriPosti = valoriPosti;
    const esito1 = await mCercaPerData.cercaGiriParte1(ctx);
    if (esito1) return esito1.valore;
    const esito2 = mCercaPerData.cercaGiriParte2(ctx);
    if (esito2) return esito2.valore;
  };

  const mostraOrdinati = () => {
    const contenitore = document.getElementById("risultatiCercaData");
    const messaggio = document.getElementById("messaggioCercaData");
    if (!contenitore || !mCercaPerData.ultimiRisultati) return;

    const criterio = mCercaPerData.bottoniOrdine
      ? mCercaPerData.bottoniOrdine.leggi()
      : "data-recente";
    contenitore.innerHTML = window.DatiGiri.elencoRisultati(
      window.DatiGiri.ordina(mCercaPerData.ultimiRisultati, criterio),
    );
  };

  const inizializza = () => {
    const form = document.getElementById("formCercaData");
    const input = document.getElementById("dataGiro");
    const contenitoreDate = document.getElementById("contenitoreDate");
    const bottoneAggiungiData = document.getElementById("aggiungiData");
    const contenitorePosti = document.getElementById("contenitorePostiData");
    const bottoneAggiungiPosto = document.getElementById("aggiungiPostoData");
    if (!form || !input) return;

    // Non si puo' cercare prima dell'inizio del diario, ne' dopo oggi.
    input.min = "2020-05-30";
    input.max = new Date().toISOString().slice(0, 10);

    if (bottoneAggiungiData && contenitoreDate) {
      bottoneAggiungiData.addEventListener("click", () => {
        contenitoreDate.appendChild(mCercaPerData.nuovaRigaData());
      });
    }

    if (bottoneAggiungiPosto && contenitorePosti) {
      bottoneAggiungiPosto.addEventListener("click", () => {
        contenitorePosti.appendChild(mCercaPerData.nuovaRigaPosto());
      });
    }

    mCercaPerData.bottoniOrdine = window.DatiGiri.inizializzaBottoniOrdine(
      "criterioOrdinamentoData",
      mostraOrdinati,
    );

    form.addEventListener("submit", (evento) => {
      evento.preventDefault();
      cercaGiri(mCercaPerData.raccogliDate(), mCercaPerData.raccogliPosti());
    });
  };

  if (document.readyState === "loading") {
    document.addEventListener("DOMContentLoaded", inizializza);
  } else {
    inizializza();
  }
})();
