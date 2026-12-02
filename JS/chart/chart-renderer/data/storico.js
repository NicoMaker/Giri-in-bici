// ============================================================
// storico.js — Trasforma i dati grezzi dello storico
// (totale e mensile) nel formato dataset che Chart.js si aspetta.
//
// Aggiunge i metodi al prototipo di UniversalChartRenderer definita
// in chart-renderer/nucleo.js, che va caricato prima di questo file.
// ============================================================

UniversalChartRenderer.prototype.processTotalHistoryData = async (data) => {
  const { labels, values, percentuali } = data;
  return {
    labels: labels.map((mese, index) => `${mese} (${data.anni[index]})`),
    datasets: [
      {
        label: "km mensili per periodo totali",
        backgroundColor: "transparent",
        borderColor: "#14568f",
        borderWidth: 3,
        fill: false,
        data: values,
        percentuali: percentuali,
        // l'anno compare solo dove inizia (anche con i filtri attivi)
        etichetteTesto: data.anni.map((anno, i) =>
          i === 0 || String(anno) !== String(data.anni[i - 1])
            ? String(anno)
            : "",
        ),
      },
    ],
  };
};

UniversalChartRenderer.prototype.processMonthlyHistoryData = async (data) => {
  const { labels, values, colors, percentuali, chartType } = data;

  if (chartType === "line") {
    return {
      labels,
      datasets: [
        {
          label: "km mensili totali (andamento)",
          data: values,
          borderColor: "#14568f",
          backgroundColor: "transparent",
          borderWidth: 3,
          pointBackgroundColor: "#14568f",
          pointBorderColor: "rgba(255, 255, 255, 1)",
          pointBorderWidth: 2,
          pointRadius: 6,
          pointHoverRadius: 8,
          tension: 0.35,
          fill: false,
          percentuali: percentuali,
        },
      ],
    };
  } else {
    return {
      labels,
      datasets: [
        {
          label: "km mensili totali",
          backgroundColor: colors,
          borderColor: ["black"],
          borderWidth: 1,
          data: values,
          percentuali: percentuali,
          etichetteTesto: labels, // mese dentro la barra
          testoRuotato: true,
          mostraValore: true, // km sopra la barra, dove c'è spazio
        },
      ],
    };
  }
};
