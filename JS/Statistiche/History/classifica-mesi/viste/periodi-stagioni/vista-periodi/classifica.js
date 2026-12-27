// classifica.js — continua vista-periodi.js.

window.ClassificaMesi = window.ClassificaMesi || {};

((CM) => {
  "use strict";

  // avviaVistaPeriodi: passo 2 di 2
  mVistaPeriodi.avviaVistaPeriodiParte2 = async (ctx) => {
    try {
      const { righe: righePeriodiComplete } = await CM.calcolaPeriodi();

      ctx.mostraPeriodi = (stagioniScelte) => {
        stagioniScelte = stagioniScelte || [];
        let righePerStagione = righePeriodiComplete;

        if (stagioniScelte.length) {
          righePerStagione = righePeriodiComplete
            .filter((r) => stagioniScelte.includes(r.stagione))
            .map((r) => ({ ...r }));
        }

        ctx.controlliPeriodi.aggiornaLimiti(righePerStagione.map((r) => r.km));
        const stato = ctx.controlliPeriodi.stato();
        const cercate = ctx.CC.cerca(
          righePerStagione,
          stato.testo,
          (r) => `${r.nome} ${r.periodo}`,
        );
        const filtrate = ctx.CC.filtra(cercate, stato, (r) => r.km);
        const totaleFiltrato = filtrate.reduce((tot, r) => tot + r.km, 0);
        filtrate.forEach((r) => {
          r.percentuale =
            totaleFiltrato > 0 ? (r.km / totaleFiltrato) * 100 : 0;
        });
        const dataPeriodoDi = (r) => r.ordineCronologico || 0;
        const perMedia =
          stato.ordine === "media-desc" || stato.ordine === "media-asc";
        const perCorse =
          stato.ordine === "corse-desc" || stato.ordine === "corse-asc";
        const ordinate = ctx.CC.ordina(
          filtrate,
          stato.ordine,
          (r) => (perMedia ? r.kmMedi : perCorse ? r.corse : r.km),
          {
            spareggio: dataPeriodoDi,
            nome: (r) => r.nome,
            data: dataPeriodoDi,
          },
        );
        const perPodio = ordinate.slice(0, 3);
        const etichettaTotale = `${filtrate.length} ${pluralizza(filtrate.length, "periodo", "periodi")}`;

        if (ctx.titoloPeriodiEl)
          ctx.titoloPeriodiEl.innerHTML = CM.creaTitoloPeriodi(
            perPodio,
            stato.ordine,
          );
        if (ctx.heroPeriodiEl) {
          ctx.heroPeriodiEl.textContent = `Ogni periodo di ogni stagione, uno per uno, ${mVistaPeriodi.TESTO_ORDINE_PERIODI[stato.ordine] || mVistaPeriodi.TESTO_ORDINE_PERIODI.desc}.`;
        }
        if (ctx.podioPeriodiEl)
          ctx.podioPeriodiEl.innerHTML = CM.creaPodioPeriodi(perPodio);
        if (ctx.listaPeriodiEl)
          ctx.listaPeriodiEl.innerHTML =
            CM.creaClassificaPeriodi(ordinate) +
            CM.creaRigaTotale(totaleFiltrato, etichettaTotale);
      };

      if (ctx.contenitorePeriodiStagioneEl && window.FiltroMultiplo) {
        const stagioniPeriodiUniche = [
          ...new Set(righePeriodiComplete.map((r) => r.stagione)),
        ];

        // Come per "Km mensili": ?stagione= accetta ora anche più
        // stagioni separate da virgola, restando compatibile con una
        // sola stagione scritta come prima.
        // Senza "?stagione=" nell'indirizzo si parte con TUTTE le
        // stagioni già selezionate automaticamente.
        const parametriUrlPeriodi = CM.statoUrl.parametri("periodi");
        const stagioneUrlGrezzaPeriodi = parametriUrlPeriodi.get("stagione");
        // "Autunno - Inverno", "Autunno · Inverno" e "Autunno-Inverno"
        // sono la stessa stagione: vedi CM.stagioniDaParametro.
        const stagioniIndicateDaUrl = CM.stagioniDaParametro(
          stagioneUrlGrezzaPeriodi,
          stagioniPeriodiUniche,
        );
        const stagioniDaUrlPeriodi = stagioniIndicateDaUrl.length
          ? stagioniIndicateDaUrl
          : stagioniPeriodiUniche;

        ctx.filtroPeriodiStagione = window.FiltroMultiplo.crea(
          ctx.contenitorePeriodiStagioneEl,
          {
            etichetta: "Stagione",
            tutte: "Tutte",
            onCambia: (stagioni) => ctx.mostraPeriodi(stagioni),
          },
        );
        ctx.filtroPeriodiStagione.imposta(
          stagioniPeriodiUniche.map((s) => ({ value: s, label: s })),
          { preselezionati: stagioniDaUrlPeriodi },
        );

        ctx.mostraPeriodi(ctx.filtroPeriodiStagione.selezionati());
      } else {
        ctx.mostraPeriodi([]);
      }
    } catch (error) {
      console.error(
        `Errore nel caricamento del confronto fra i periodi: ${error}`,
      );
      if (ctx.listaPeriodiEl)
        ctx.listaPeriodiEl.innerHTML =
          '<li class="errore-grafico">Non è stato possibile caricare il confronto fra i periodi.</li>';
    }
  };
})(window.ClassificaMesi);
