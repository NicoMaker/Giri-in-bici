// ============================================================
// riepilogo.js — Le schede delle stagioni e il riquadro riepilogo
//
// Costruisce l'HTML: la scheda di ogni stagione e il riquadro
// "totale" con il dettaglio periodi e corse. Riceve i numeri già
// calcolati da dati.js, non fa conti propri.
//
// Dipendenze: js/utils.js (formatItalianNumber, formatNumber)
//             Statistiche/Js/stagioni/dati.js (SEASONS_CONFIG)
//
// MODIFICA 2026-07-25: la parte alta del riepilogo ("Totale km",
// "Media km per Stagione", ecc.) non è più un elenco piatto di
// righe, ma un hero numerico + una griglia di schede con icona,
// in linea con lo stile "glass" già usato per le tre stagioni
// più sotto.
//
// MODIFICA 2026-07-24: aggiunto setTimeout per forzare il layout
// a griglia 3 colonne via JS, come fallback per garantire
// che le tre card siano sempre in riga.
//
// MODIFICA 2026-07-30: il bordo della scheda è ora gestito
// esclusivamente via CSS (senza stili inline). Per abbinarlo
// al colore del titolo, definisci nel tuo CSS il bordo per
// ogni classe di stagione (es. .primavera { border-color: ...; }).
// ============================================================
// (diviso nei file: riepilogo.js, stampa-legenda.js)

window.Stagioni = window.Stagioni || {};

((S) => {
  "use strict";

  // ------------------------------------------------------------
  // renderSeasonDiv — genera l'HTML di una singola scheda stagione
  // (usato per la sezione "Le tre stagioni" in alto)
  // ------------------------------------------------------------
  S.renderSeasonDiv = (
    season,
    data,
    numPeriods,
    prevSeason,
    prevNumPeriods,
  ) => {
    const totalKm = data[season.dataKey] || 0;
    const currentSeasonRaces = data[season.raceKey] || 0;
    const totalYearRaces = data.corseTotale || 0;
    const racePercentage =
      totalYearRaces > 0 ? (currentSeasonRaces / totalYearRaces) * 100 : 0;
    const seasonKmPercentage = parseFloat(data[season.avgKey]) || 0;
    const avgKmPerPeriod = numPeriods > 0 ? totalKm / numPeriods : 0;
    const avgRacesPerPeriod =
      numPeriods > 0 ? currentSeasonRaces / numPeriods : 0;
    const avgKmPerRace =
      currentSeasonRaces > 0 ? totalKm / currentSeasonRaces : 0;

    const etichetta = prevSeason ? `vs ${prevSeason.name}` : null;
    const percKm = prevSeason
      ? Variazioni.calcVariazione(totalKm, data[prevSeason.dataKey] || 0)
      : null;
    const percCorse = prevSeason
      ? Variazioni.calcVariazione(
          currentSeasonRaces,
          data[prevSeason.raceKey] || 0,
        )
      : null;
    const prevAvgKmPerPeriod =
      prevSeason && prevNumPeriods > 0
        ? (data[prevSeason.dataKey] || 0) / prevNumPeriods
        : 0;
    const percKmPerPeriod =
      prevSeason && prevNumPeriods > 0
        ? Variazioni.calcVariazione(avgKmPerPeriod, prevAvgKmPerPeriod)
        : null;
    const prevSeasonRaces = prevSeason ? data[prevSeason.raceKey] || 0 : 0;
    const prevAvgRacesPerPeriod =
      prevSeason && prevNumPeriods > 0 ? prevSeasonRaces / prevNumPeriods : 0;
    const percRacesPerPeriod =
      prevSeason && prevNumPeriods > 0
        ? Variazioni.calcVariazione(avgRacesPerPeriod, prevAvgRacesPerPeriod)
        : null;
    const prevAvgKmPerRace =
      prevSeason && prevSeasonRaces > 0
        ? (data[prevSeason.dataKey] || 0) / prevSeasonRaces
        : 0;
    const percKmPerRace =
      prevSeason && prevSeasonRaces > 0
        ? Variazioni.calcVariazione(avgKmPerRace, prevAvgKmPerRace)
        : null;

    return `
    <div class="${season.containerClass}">
      <a href="${season.link}">
        <img class="${season.imgClass}" src="/Img/Icons/Stagioni/${season.icon}" alt="" onerror="this.style.display='none'">
        <p class="contornostagione misuracolore"><strong>${season.name}</strong></p>
        
        <p class="misuracolore">
          km totali ${formatItalianNumber(totalKm)}
          <img src="/Img/Icons/Interfaccia/traguardo.png" onerror="this.style.display='none'">
          ${prevSeason ? Variazioni.badgeVariazione(percKm, etichetta) : ""}
        </p>
        
        <p class="misuracolore">Percentuale km sul totale ${formatNumber(seasonKmPercentage)} %</p>
        
        <p class="misuracolore">
          Totale corse ${formatItalianNumber(currentSeasonRaces)} 
          (${formatItalianNumber(racePercentage, true)}%)
          ${prevSeason ? Variazioni.badgeVariazione(percCorse, etichetta) : ""}
        </p>
        
        <p class="misuracolore">Periodi: ${formatItalianNumber(numPeriods)}</p>
        <p class="misuracolore">km medi per periodo ${formatNumber(avgKmPerPeriod)}
          ${prevSeason ? Variazioni.badgeVariazione(percKmPerPeriod, etichetta) : ""}
        </p>
        <p class="misuracolore">corse medie per periodo ${formatNumber(avgRacesPerPeriod)}
          ${prevSeason ? Variazioni.badgeVariazione(percRacesPerPeriod, etichetta) : ""}
        </p>
        <p class="misuracolore">km medi per corsa ${formatNumber(avgKmPerRace)}
          ${prevSeason ? Variazioni.badgeVariazione(percKmPerRace, etichetta) : ""}
        </p>
        <span class="colore__vai-a">Vai al periodo <span class="freccia" aria-hidden="true">→</span></span>
      </a>
    </div>`;
  };
})(window.Stagioni);
