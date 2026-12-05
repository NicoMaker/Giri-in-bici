// controlli.js — continua vista-mesi.js.

window.ClassificaMesi = window.ClassificaMesi || {};

((CM) => {
  "use strict";

  // avviaVistaMesi: passo 3 di 3
  mVistaMesi.avviaVistaMesiParte3 = async (ctx) => {
    ctx.controlliRecord = ctx.CC.crea(
      document.getElementById("controlli-record"),
      {
        onCambia: () =>
          mVistaMesi.conPosizione(
            document.getElementById("controlli-record"),
            () => ctx.mostraRecord(ctx.anniScelti(), ctx.mesiScelti()),
          ),
        // "Azzera pulsanti": gli anni tornano tutti selezionati (come
        // all'apertura della scheda) e i mesi a "tutti i mesi".
        ripristinaFiltri: () => {
          if (ctx.filtroRecordAnno) ctx.filtroRecordAnno.selezionaTutte();
          if (ctx.filtroRecordMese) ctx.filtroRecordMese.selezionaTutte();
        },
      },
    );
    ctx.controlliAnni = ctx.CC.crea(document.getElementById("controlli-anni"), {
      onCambia: () =>
        mVistaMesi.conPosizione(
          document.getElementById("controlli-anni"),
          ctx.disegnaAnni,
        ),
    });

    try {
      const dati = {};
      const esito1 = await mVistaMesi.avviaVistaMesiAvvioParte1(ctx, dati);
      if (esito1) return esito1;
      mVistaMesi.avviaVistaMesiAvvioParte2(ctx, dati);
      mVistaMesi.avviaVistaMesiAvvioParte3(ctx, dati);
    } catch (error) {
      console.error(`Errore nel caricamento della classifica: ${error}`);
      if (ctx.listaEl)
        ctx.listaEl.innerHTML =
          '<li class="errore-grafico">Non è stato possibile caricare la classifica dei mesi.</li>';
      if (ctx.recordMesiEl)
        ctx.recordMesiEl.innerHTML =
          '<li class="errore-grafico">Non è stato possibile caricare i record mese per mese.</li>';
      if (ctx.listaAnniEl)
        ctx.listaAnniEl.innerHTML =
          '<li class="errore-grafico">Non è stato possibile caricare la classifica degli anni.</li>';
    }
  };

  CM.avviaVistaMesi = async () => {
    const ctx = {};
    mVistaMesi.avviaVistaMesiParte1(ctx);
    mVistaMesi.avviaVistaMesiParte2(ctx);
    const esito3 = await mVistaMesi.avviaVistaMesiParte3(ctx);
    if (esito3) return esito3.valore;
  };
})(window.ClassificaMesi);
