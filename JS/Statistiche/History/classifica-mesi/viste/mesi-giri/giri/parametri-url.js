// parametri-url.js — continua lista-percorsi.js.

window.ClassificaMesi = window.ClassificaMesi || {};

((CM) => {
  "use strict";

  // avviaVistaGiriAvvio: passo 3 di 4
  mVistaGiri.avviaVistaGiriAvvioParte3 = (ctx, dati) => {
    // Come nelle altre schede, ?stagione= e ?anno= nell'URL accettano
    // ora anche più valori separati da virgola, restando compatibili
    // con un valore solo scritto come prima.
    // Senza uno dei due parametri nell'indirizzo si parte con TUTTE
    // le opzioni di quel filtro già selezionate automaticamente.
    const stagioneUrlGrezza = ctx.parametriUrl.get("stagione");
    // ?anno=2025,2026 (o il vecchio ?anni=...): anni solari, oppure
    // periodi scritti 2025-2026 / 2025/2026 per Autunno · Inverno.
    const annoUrlGrezzo =
      ctx.parametriUrl.get("anno") || ctx.parametriUrl.get("anni");
    const anniDaUrlGrezzi =
      annoUrlGrezzo && annoUrlGrezzo !== "tutti"
        ? annoUrlGrezzo
            .split(",")
            .map((a) => a.trim().replace(/\s*[/–]\s*/, "-"))
            .map((a) => a.replace(/\s*-\s*/, "-"))
            .filter((a) => /^\d{4}(-\d{4})?$/.test(a))
        : null;
    // Un periodo (2020-2021) esiste solo in Autunno · Inverno: se
    // l'indirizzo ne cita uno senza dire la stagione, la stagione è
    // quella.
    const haPeriodiNellUrl =
      !!anniDaUrlGrezzi && anniDaUrlGrezzi.some((a) => a.includes("-"));
    const stagioneDaUrlEffettiva =
      stagioneUrlGrezza ||
      (haPeriodiNellUrl && ctx.modo === "classifica"
        ? dati.stagioniUniche.find(
            (s) => CM.chiaveStagione(s) === dati.CHIAVE_AI,
          )
        : null);
    const stagioniIndicateDaUrl = CM.stagioniDaParametro(
      stagioneDaUrlEffettiva,
      dati.stagioniUniche,
    );
    const stagioniDaUrl = stagioniIndicateDaUrl.length
      ? stagioniIndicateDaUrl
      : dati.stagioniUniche;

    if (dati.contenitoreStagioneEl && window.FiltroMultiplo) {
      dati.filtroStagione = window.FiltroMultiplo.crea(
        dati.contenitoreStagioneEl,
        {
          etichetta: "Stagione",
          tutte: "Tutte",
          onCambia: (stagioni) => {
            // Cambiare le stagioni scelte ridisegna anche l'elenco
            // degli anni proposti, tenendo quelli già scelti se
            // restano validi per le nuove stagioni.
            dati.popolaAnni(stagioni, { mantieni: true });
            ctx.aggiornaVistaTappe();
          },
        },
      );
      dati.filtroStagione.imposta(
        dati.stagioniUniche.map((s) => ({ value: s, label: s })),
        { preselezionati: stagioniDaUrl },
      );
    }

    if (dati.contenitoreAnnoEl && window.FiltroMultiplo) {
      dati.filtroAnno = window.FiltroMultiplo.crea(dati.contenitoreAnnoEl, {
        etichetta: "Anno",
        tutte: "Tutti",
        onCambia: () => ctx.aggiornaVistaTappe(),
      });
    }

    dati.popolaAnni(
      dati.filtroStagione ? dati.filtroStagione.selezionati() : [],
      {
        preselezionati: anniDaUrlGrezzi,
      },
    );

    ctx.alCambioModo = () => {
      // Se prima era scelto "tutto", resta "tutto" anche con il nuovo
      // elenco (nei Giri per anno non ci sono i periodi 2025/2026):
      // niente filtro finto che sporcherebbe anche l'indirizzo.
      const eraTutto =
        !!dati.filtroAnno &&
        dati.filtroAnno.totale() > 0 &&
        dati.filtroAnno.selezionati().length === dati.filtroAnno.totale();
      dati.popolaAnni(
        dati.filtroStagione ? dati.filtroStagione.selezionati() : [],
        {
          mantieni: true,
        },
      );
      if (eraTutto) dati.filtroAnno.selezionaTutte();
    };
  };

  // avviaVistaGiriAvvio: passo 4 di 4
  mVistaGiri.avviaVistaGiriAvvioParte4 = (ctx, dati) => {
    // "Azzera pulsanti": tutte le stagioni e tutti gli anni.
    ctx.ripristinaFiltriGiri = () => {
      if (dati.filtroStagione) dati.filtroStagione.selezionaTutte();
      dati.popolaAnni(
        dati.filtroStagione ? dati.filtroStagione.selezionati() : [],
        {},
      );
    };

    ctx.aggiornaVistaTappe();
  };
})(window.ClassificaMesi);
