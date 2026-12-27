// avvio.js — continua lista-percorsi.js.

window.ClassificaMesi = window.ClassificaMesi || {};

((CM) => {
  "use strict";

  // avviaVistaGiri: passo 1 di 1
  mVistaGiri.avviaVistaGiriParte1 = async (ctx) => {
    ctx.CC = window.ClassificaControlli;

    ctx.titoloSezioneEl = document.getElementById(
      "classifica-tappe-titolo-sezione",
    );

    // "Azzera pulsanti" rimette Stagione e Anno com'erano all'apertura
    // (tutti selezionati); la funzione vera è assegnata più sotto, dopo
    // aver caricato i dati.
    ctx.ripristinaFiltriGiri = () => {};
    const ripristinaRicercaGiri = () => {};
    ctx.controlliGiri = ctx.CC.crea(document.getElementById("controlli-giri"), {
      onCambia: () => ctx.aggiornaVistaTappe(),
      ripristinaFiltri: () => ctx.ripristinaFiltriGiri(),
      ripristinaRicerca: () => ripristinaRicercaGiri(),
    });

    ctx.aggiornaVistaTappe = () => {};
    // Cambiando modo (Classifica / Giri per anno) cambia l'elenco del
    // filtro Anno: assegnata più sotto, quando i dati sono caricati.
    ctx.alCambioModo = () => {};

    // Modo di visualizzazione: "classifica" (podio + elenco) o "anni".
    // Non è un filtro: il reset dei pulsanti non lo cambia.
    ctx.parametriUrl = CM.statoUrl.parametri("tappe");
    ctx.modo = ctx.parametriUrl.get("modo") === "anni" ? "anni" : "classifica";
    ctx.pulsantiModo = document.querySelectorAll("#tappe-vista [data-modo]");
    ctx.pulsantiModo.forEach((p) => {
      p.addEventListener("click", () => {
        if (ctx.modo === p.dataset.modo) return;
        ctx.modo = p.dataset.modo;
        ctx.alCambioModo();
        ctx.aggiornaVistaTappe();
      });
    });

    if (!window.TappePiuLunghe) return { valore: undefined };

    try {
      const dati = {};
      await mVistaGiri.avviaVistaGiriAvvioParte1(ctx, dati);
      mVistaGiri.avviaVistaGiriAvvioParte2(ctx, dati);
      mVistaGiri.avviaVistaGiriAvvioParte3(ctx, dati);
      mVistaGiri.avviaVistaGiriAvvioParte4(ctx, dati);
    } catch (error) {
      console.error(`Errore nel caricamento dei giri: ${error}`);
      const listaTappeEl = document.getElementById("classifica-tappe");
      if (listaTappeEl)
        listaTappeEl.innerHTML =
          '<li class="errore-grafico">Non è stato possibile caricare i giri.</li>';
    }
  };

  CM.avviaVistaGiri = async () => {
    const ctx = {};
    const esito1 = await mVistaGiri.avviaVistaGiriParte1(ctx);
    if (esito1) return esito1.valore;
  };
})(window.ClassificaMesi);
