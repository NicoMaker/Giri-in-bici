// record.js — continua vista-mesi.js.

window.ClassificaMesi = window.ClassificaMesi || {};

((CM) => {
  "use strict";

  // avviaVistaMesiAvvio: passo 2 di 3
  mVistaMesi.avviaVistaMesiAvvioParte2 = (ctx, dati) => {
    ctx.mostraRecord = (anniSelezionati, mesiSelezionati) => {
      anniSelezionati = anniSelezionati || [];
      mesiSelezionati = mesiSelezionati || [];
      let righeAnnoScelto = dati.righeRecordTutti;

      // Filtro per MESE: tiene solo i mesi scelti (di qualunque anno
      // fra quelli selezionati). Poi podio e classifica mostrano solo
      // i km maggiori di quei mesi.
      if (mesiSelezionati.length) {
        righeAnnoScelto = righeAnnoScelto.filter((r) =>
          mesiSelezionati.includes(r.mese),
        );
      }

      if (anniSelezionati.length) {
        // Con un solo anno scelto il nome resta il solo mese (come
        // prima: l'anno è già ovvio). Con più anni insieme, invece,
        // due "Gennaio" di anni diversi si confonderebbero: l'anno
        // va aggiunto al nome per distinguerli nel podio e in lista.
        const piuDiUnAnno = anniSelezionati.length > 1;
        righeAnnoScelto = righeAnnoScelto
          .filter((r) => anniSelezionati.includes(String(r.anno)))
          .map((r) => ({
            ...r,
            nome: piuDiUnAnno ? `${r.mese} ${r.anno}` : r.mese,
          }));
      }

      if (anniSelezionati.length || mesiSelezionati.length) {
        const totaleScelto = righeAnnoScelto.reduce((tot, r) => tot + r.km, 0);
        righeAnnoScelto = righeAnnoScelto.map((r) => ({
          ...r,
          percentuale: totaleScelto > 0 ? (r.km / totaleScelto) * 100 : 0,
        }));
      }

      ctx.controlliRecord.aggiornaLimiti(righeAnnoScelto.map((r) => r.km));
      const stato = ctx.controlliRecord.stato();
      const cercate = ctx.CC.cerca(righeAnnoScelto, stato.testo, (r) => r.nome);
      const filtrate = ctx.CC.filtra(cercate, stato, (r) => r.km);
      const totaleFiltrato = filtrate.reduce((tot, r) => tot + r.km, 0);
      filtrate.forEach((r) => {
        r.percentuale = totaleFiltrato > 0 ? (r.km / totaleFiltrato) * 100 : 0;
      });
      const dataRecordDi = (r) =>
        (Number(r.anno) || 0) * 100 + (ConfigMesi.ordine[r.mese] || 0);
      const ordinate = ctx.CC.ordina(filtrate, stato.ordine, (r) => r.km, {
        spareggio: dataRecordDi,
        nome: (r) => r.nome,
        data: dataRecordDi,
      });
      const perPodio = ordinate.slice(0, 3);
      // Etichetta semplice: sempre e solo "N mesi".
      const etichettaTotale = `${filtrate.length} ${pluralizza(filtrate.length, "mese", "mesi")}`;

      if (ctx.titoloRecordMesiEl)
        ctx.titoloRecordMesiEl.innerHTML = CM.creaTitoloRecordMesi(
          perPodio,
          stato.ordine,
        );
      if (ctx.heroRecordEl) {
        ctx.heroRecordEl.textContent = `Ogni mese di ogni anno preso singolarmente, ${mVistaMesi.TESTO_ORDINE_RECORD[stato.ordine] || mVistaMesi.TESTO_ORDINE_RECORD.desc}: non la somma dei vari mesi, ma ogni edizione a sé.`;
      }
      if (ctx.podioRecordMesiEl)
        ctx.podioRecordMesiEl.innerHTML = CM.creaPodioSemplice(perPodio);
      if (ctx.recordMesiEl)
        ctx.recordMesiEl.innerHTML =
          CM.creaRecordMesi(ordinate) +
          CM.creaRigaTotale(totaleFiltrato, etichettaTotale);
    };
  };
})(window.ClassificaMesi);
