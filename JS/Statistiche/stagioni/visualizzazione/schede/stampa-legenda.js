// stampa-legenda.js — continua riepilogo.js.

window.Stagioni = window.Stagioni || {};

((S) => {
  "use strict";

  // ------------------------------------------------------------
  // renderStampa — genera l'HTML delle tre schede (usato in alto)
  // Ogni scheda si confronta con quella subito prima nell'ordine
  // Primavera → Estate → Autunno-Inverno (la prima non ha un
  // "precedente" e non mostra il distintivo).
  // ------------------------------------------------------------
  const numPeriodiStagione = (season, numPeriodsPerSeason) =>
    season.name === "Primavera"
      ? numPeriodsPerSeason.primavera
      : season.name === "Estate"
        ? numPeriodsPerSeason.estate
        : numPeriodsPerSeason.autunno_inverno;

  S.renderStampa = (data, numPeriodsPerSeason) =>
    S.SEASONS_CONFIG.map((season, index) => {
      const numPeriods = numPeriodiStagione(season, numPeriodsPerSeason);
      const prevSeason = index > 0 ? S.SEASONS_CONFIG[index - 1] : null;
      const prevNumPeriods = prevSeason
        ? numPeriodiStagione(prevSeason, numPeriodsPerSeason)
        : 0;
      return S.renderSeasonDiv(
        season,
        data,
        numPeriods,
        prevSeason,
        prevNumPeriods,
      );
    }).join("");

  // ------------------------------------------------------------
  // renderLegenda — legenda dei distintivi di variazione, va messa
  // FUORI da #dati (che e' gia' la griglia delle tre schede: un
  // quarto elemento al suo interno romperebbe le tre colonne).
  // ------------------------------------------------------------
  S.renderLegenda = () =>
    Variazioni.legenda("(% calcolata rispetto alla stagione precedente)");

  // ------------------------------------------------------------
  // rigaStagione — le tre righe di dettaglio di una stagione
  // dentro il riepilogo (sezione "Dettaglio periodi e corse")
  // Stessa identità visiva delle altre righe: <p class="misuracolore">,
  // niente più card "glass" a sé stanti.
  // ------------------------------------------------------------
  const rigaStagione = (emoji, nome, periodi, corse, totaleCorse) => {
    const percentuale = totaleCorse > 0 ? (corse / totaleCorse) * 100 : 0;
    return `
        <p class="misuracolore"><strong>${emoji} ${nome}</strong></p>
        <p class="misuracolore">Periodi ${formatItalianNumber(periodi)}</p>
        <p class="misuracolore">Corse ${formatItalianNumber(corse)} (${formatItalianNumber(percentuale, true)}% delle corse)</p>`;
  };

  // ------------------------------------------------------------
  // createStampat — genera tutto il blocco "Totali per stagione"
  // (quello che appare sotto i grafici)
  //
  // MODIFICA 2026-07-25: stessa estetica delle altre card
  // riepilogative del sito (.colore / .misuracolore — vedi
  // "Tutti i chilometri" in Statistiche_Totali.html): elenco
  // piatto di righe con separatore sottile e valore allineato a
  // destra, niente più hero/griglia/quota in stile "glass".
  // I dati restano identici, cambia solo il markup.
  // ------------------------------------------------------------
  S.createStampat = (data, numPeriodsPerSeason) => {
    const totalePeriodi =
      numPeriodsPerSeason.primavera +
      numPeriodsPerSeason.estate +
      numPeriodsPerSeason.autunno_inverno;

    // Calcolo media km per corsa (evitiamo divisione per zero)
    const mediaKmPerCorsa =
      data.corseTotale > 0 ? data.totale / data.corseTotale : 0;

    return `
      <div class="colore">
        <p class="misuracolore">
          Totale km percorsi ${formatItalianNumber(data.totale)}
          <img src="/Img/Icons/traguardo.png" onerror="this.style.display='none'">
        </p>
        <p class="misuracolore">Media km per stagione ${data.avgmediastagione}</p>
        <p class="misuracolore">Media km per periodo ${data.avgperiod}</p>
        <p class="misuracolore">Totale corse ${formatItalianNumber(data.corseTotale)}</p>
        <p class="misuracolore">Media corse per periodo ${formatNumber(data.corseTotale / totalePeriodi)}</p>
        <p class="misuracolore">Media corse per stagione ${formatNumber(data.corseTotale / data.stagioniConDati)}</p>
        <p class="misuracolore">Media km per corsa ${formatNumber(mediaKmPerCorsa)}</p>

        <hr>

        <p class="misuracolore"><strong>📊 Dettaglio periodi e corse</strong></p>
        ${rigaStagione("🌸", "Primavera", numPeriodsPerSeason.primavera, data.corsep, data.corseTotale)}
        ${rigaStagione("☀️", "Estate", numPeriodsPerSeason.estate, data.corsee, data.corseTotale)}
        ${rigaStagione("🍂", "Autunno-Inverno", numPeriodsPerSeason.autunno_inverno, data.corseai, data.corseTotale)}

        <hr>

        <p class="misuracolore">📅 Totale periodi complessivi ${formatItalianNumber(totalePeriodi)}</p>
      </div>`;
  };
})(window.Stagioni);
