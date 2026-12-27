// filtro-anni.js — continua vista-mesi.js.

window.ClassificaMesi = window.ClassificaMesi || {};

((CM) => {
  "use strict";

  // avviaVistaMesiAvvio: passo 3 di 3
  mVistaMesi.avviaVistaMesiAvvioParte3 = (ctx, dati) => {
    if (ctx.contenitoreRecordAnnoEl && window.FiltroMultiplo) {
      const anniRecordUnici = [
        ...new Set(dati.righeRecordTutti.map((r) => String(r.anno))),
      ].sort((a, b) => b.localeCompare(a));

      // Il vecchio parametro ?anno= nell'URL restava un valore solo;
      // ora accetta anche più anni separati da virgola (es.
      // "?anno=2021,2023"), restando comunque compatibile con un
      // singolo anno scritto come prima.
      // Senza "?anno=" nell'indirizzo si parte con TUTTI gli anni già
      // selezionati automaticamente (uno per uno, non "in blocco"),
      // così la scheda Record mostra subito i record anno per anno.
      const anniIndicatiDaUrl = dati.annoFiltro
        ? dati.annoFiltro
            .split(",")
            .map((a) => a.trim())
            .filter((a) => anniRecordUnici.includes(a))
        : [];
      const anniDaUrl = anniIndicatiDaUrl.length
        ? anniIndicatiDaUrl
        : anniRecordUnici;

      ctx.filtroRecordAnno = window.FiltroMultiplo.crea(
        ctx.contenitoreRecordAnnoEl,
        {
          etichetta: "Anno",
          tutte: "Tutti gli anni insieme",
          onCambia: (anni) =>
            mVistaMesi.conPosizione(ctx.contenitoreRecordAnnoEl, () =>
              ctx.mostraRecord(anni, ctx.mesiScelti()),
            ),
        },
      );
      ctx.filtroRecordAnno.imposta(
        anniRecordUnici.map((a) => ({ value: a, label: a })),
        { preselezionati: anniDaUrl },
      );

      // Filtro MESI: Gennaio, Febbraio... (nomi, non numeri).
      // Si può anche preselezionare da URL: "?mese=Gennaio,Febbraio".
      if (ctx.contenitoreRecordMeseEl) {
        const mesiIndicatiDaUrl = (dati.parametriRecord.get("mese") || "")
          .split(",")
          .map((m) => m.trim())
          .filter((m) => ConfigMesi.elenco.includes(m));
        const mesiDaUrl = mesiIndicatiDaUrl.length
          ? mesiIndicatiDaUrl
          : ConfigMesi.elenco;

        ctx.filtroRecordMese = window.FiltroMultiplo.crea(
          ctx.contenitoreRecordMeseEl,
          {
            etichetta: "Mese",
            tutte: "Tutti i mesi",
            onCambia: (mesi) =>
              mVistaMesi.conPosizione(ctx.contenitoreRecordMeseEl, () =>
                ctx.mostraRecord(ctx.anniScelti(), mesi),
              ),
          },
        );
        ctx.filtroRecordMese.imposta(
          ConfigMesi.elenco.map((m) => ({ value: m, label: m })),
          { preselezionati: mesiDaUrl },
        );
      }

      ctx.mostraRecord(ctx.anniScelti(), ctx.mesiScelti());
    } else {
      ctx.mostraRecord([], []);
    }

    const { righe: righeAnni } = CM.calcolaAnni(dati.allData);
    ctx.righeAnniComplete = righeAnni;
    ctx.controlliAnni.aggiornaLimiti(ctx.righeAnniComplete.map((r) => r.km));
    ctx.disegnaAnni();
  };
})(window.ClassificaMesi);
