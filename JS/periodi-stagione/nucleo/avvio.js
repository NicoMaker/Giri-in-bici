// ============================================================
// avvio.js — Avvio della pagina di una stagione
//
// Qui c'e' solo l'avvio: legge il JSON della stagione, disegna i
// grafici e passa la palla ai componenti in js/periodi_stagione/:
//   dati.js        somma km e corse dei sottoperiodi
//   schede.js      HTML delle schede periodo
//   paginazione.js due periodi per volta, con avanti e indietro
//   riepilogo.js   riquadro con i totali della stagione
//
// Dipendenze: js/utils.js, js/chart/chart-configs.js,
//             js/chart/chart-renderer.js
// ============================================================

document.addEventListener("DOMContentLoaded", async () => {
  if (!window.chartRenderer || !window.ChartConfigs) {
    console.error(
      "Chart system non inizializzato. Includere chart-configs.js e chart-renderer.js",
    );
    return;
  }

  const jsonUrl = document.getElementById("json").getAttribute("link");

  try {
    const seasonData = await fetchJSON(jsonUrl);
    const { season, image, path, cssclass, colors } = seasonData;

    const subPeriodData = await fetchSubPeriods(seasonData.subPeriods);
    const labels = Object.keys(subPeriodData);
    const values = labels.map((label) => subPeriodData[label].totalDistance);
    const totale = values.reduce((acc, cur) => acc + cur, 0);
    const totalRaces = labels.reduce(
      (acc, label) => acc + subPeriodData[label].numberOfRaces,
      0,
    );
    const avgValues = labels.map((label) => {
      const pct = totale
        ? (subPeriodData[label].totalDistance / totale) * 100
        : 0;
      return formatNumber(pct);
    });
    const totalePeriodi = labels.length;

    const chartData = { season, image, path, cssclass, colors, subPeriodData };

    await window.chartRenderer.createChart("stagioniLine", chartData, {
      scales: { x: { title: { text: "Periodi" } } },
    });
    await window.chartRenderer.createChart("stagioni", chartData, {
      scales: { x: { title: { text: "Periodi" } } },
    });

    renderDataList(
      labels,
      subPeriodData,
      path,
      image,
      season,
      cssclass,
      avgValues,
    );
    renderSeasonSummary(season, totale, totalePeriodi, totalRaces);
    adjustContainerLayout(cssclass);
  } catch (error) {
    console.error(`Error loading the JSON data: ${error}`);
  }
});
