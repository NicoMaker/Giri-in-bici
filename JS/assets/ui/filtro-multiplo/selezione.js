// selezione.js — continua filtro-multiplo.js.

window.FiltroMultiplo = window.FiltroMultiplo || {};

((FM) => {
  "use strict";

  // crea: passo 2 di 5
  mFiltroMultiplo.creaParte2 = (ctx) => {
    ctx.ricercaAttiva = () =>
      mFiltroMultiplo.normalizza(ctx.testoRicerca) !== "";

    // Indici (dentro "voci") delle voci che corrispondono alla ricerca:
    // tutte se il campo è vuoto. Ogni parola scritta deve comparire
    // nella voce, in qualunque ordine.
    ctx.indiciVisibili = () => {
      const parole = mFiltroMultiplo
        .normalizza(ctx.testoRicerca)
        .split(" ")
        .filter(Boolean);
      const risultato = [];
      ctx.voci.forEach((v, i) => {
        if (!parole.length) {
          risultato.push(i);
          return;
        }
        const testoVoce = mFiltroMultiplo.normalizza(v.label);
        const tutteTrovate = parole.every(
          (parola) => testoVoce.indexOf(parola) !== -1,
        );
        if (tutteTrovate) risultato.push(i);
      });
      return risultato;
    };

    // Lascia selezionate SOLO le voci indicate. Restituisce true se
    // la selezione è davvero cambiata (per non ridisegnare la pagina
    // a vuoto a ogni lettera digitata).
    ctx.selezionaSoloQueste = (indici) => {
      const scelti = {};
      indici.forEach((i) => {
        scelti[i] = true;
      });
      let cambiato = false;
      ctx.voci.forEach((v, i) => {
        const nuovo = !!scelti[i];
        if (v.checked !== nuovo) {
          v.checked = nuovo;
          cambiato = true;
        }
      });
      return cambiato;
    };

    ctx.aggiornaTesto = () => {
      const attivi = ctx.voci.filter((v) => v.checked);
      if (!attivi.length || attivi.length === ctx.voci.length) {
        ctx.valoreEl.textContent = ctx.testoVuoto;
      } else if (attivi.length === 1) {
        ctx.valoreEl.textContent = attivi[0].label;
      } else {
        ctx.valoreEl.textContent = attivi.length + " selezionate";
      }
      ctx.contenitore.classList.toggle(
        "filtro-multiplo--attivo",
        attivi.length > 0 && attivi.length < ctx.voci.length,
      );
      ctx.bottone.disabled = ctx.voci.length === 0;
    };

    // "Seleziona tutte"/"Deseleziona tutto" si accendono e si
    // spengono da soli in base a ciò che si vede in lista.
    ctx.aggiornaAzioni = () => {
      const visibili = ctx.indiciVisibili();
      const tuttiSelezionati =
        visibili.length > 0 && visibili.every((i) => ctx.voci[i].checked);
      const qualcunoSelezionato = visibili.some((i) => ctx.voci[i].checked);
      ctx.bottoneTutte.disabled = visibili.length === 0 || tuttiSelezionati;
      ctx.bottoneNessuna.disabled = !qualcunoSelezionato;

      const mostraSuggerimento = ctx.ricercaAttiva() && visibili.length > 1;
      ctx.suggerimentoEl.hidden = !mostraSuggerimento;
      if (mostraSuggerimento) {
        ctx.suggerimentoEl.textContent = mFiltroMultiplo.puntatorePreciso()
          ? "Clic su una voce = solo quella · Ctrl/⌘ + clic per aggiungerne altre."
          : "Tocca una voce per sceglierne solo quella.";
      }
    };
  };
})(window.FiltroMultiplo);
