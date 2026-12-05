// periodi.js — continua stagioni.js.

window.ClassificaMesi = window.ClassificaMesi || {};

((CM) => {
  "use strict";

  // Una riga per OGNI periodo, non per stagione: "Estate 2020",
  // "Autunno · Inverno 2020-2021", ecc. Così si può confrontare un
  // singolo periodo completo con un altro, anche di stagioni diverse.
  CM.calcolaPeriodi = async () => {
    const stagioniJson = await Json.leggiOppureNull(
      "json/Statistiche/anni/stagioni/stagioni.json",
    );
    if (!stagioniJson || !Array.isArray(stagioniJson.seasons)) return [];

    const righe = [];

    await Promise.all(
      stagioniJson.seasons.map(async (stagione) => {
        const nomeStagione = stagione.displayName || stagione.name;
        const voci = Object.entries(stagione.subPeriods || {});

        await Promise.all(
          voci.map(async ([etichettaPeriodo, percorso]) => {
            const corretto = percorso.startsWith("../")
              ? percorso
              : `../${percorso}`;
            const corse = await Json.leggiOppureNull(corretto);
            righe.push({
              nome: `${nomeStagione} ${etichettaPeriodo}`,
              stagione: nomeStagione,
              periodo: etichettaPeriodo,
              // Pagina di quel periodo esatto (es. ../../Estate/2022.html,
              // ../../Autunno_Inverno/2024-2025.html): la cartella ha
              // sempre lo stesso nome della chiave grezza della stagione.
              link: `../../${stagione.name}/${etichettaPeriodo}.html`,
              km: mStagioni.sommaDistanze(corse),
              // Numero di corse del periodo e media km per singola corsa
              // (km / corse), come già fatto per gli Anni.
              corse: Array.isArray(corse) ? corse.length : 0,
              kmMedi:
                Array.isArray(corse) && corse.length > 0
                  ? mStagioni.sommaDistanze(corse) / corse.length
                  : 0,
              ordineCronologico: mStagioni.ordineCronologicoPeriodo(
                stagione.name,
                etichettaPeriodo,
              ),
            });
          }),
        );
      }),
    );

    const totale = righe.reduce((tot, r) => tot + r.km, 0);
    righe.forEach((r) => {
      r.percentuale = totale > 0 ? (r.km / totale) * 100 : 0;
    });

    righe.sort((a, b) => b.km - a.km);
    return { righe, totale };
  };
})(window.ClassificaMesi);
