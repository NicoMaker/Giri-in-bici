// Configurazione del confronto fra anni
window.StoricoMensile = window.StoricoMensile || {};

((SM) => {
  "use strict";

  const { numeriSuiPunti, numeriSulleBarre, mediaInFondo } = SM;

  // Barre o linea con tutti gli anni insieme
  const confronto = (tipo, datasets, mesi) => ({
    type: tipo,
    data: {
      labels: mesi,
      datasets: datasets.map((ds) => ({ ...ds, data: [...ds.data] })),
    },
    options: {
      maintainAspectRatio: false,
      // toccando un mese compaiono i km di tutti gli anni
      interaction: { mode: "index", intersect: false },
      scales: {
        // gennaio e dicembre non finiscono contro il bordo
        x: { offset: true },
        y: {
          beginAtZero: true,
          grace: "15%",
          ticks: { callback: (v) => `${formatNumber(v)} km` },
        },
      },
      plugins: {
        tooltip: {
          callbacks: {
            label: (c) => `${c.dataset.label}: ${formatNumber(c.parsed.y)} km`,
          },
        },
        etichetteAnno: { unita: "", forza: true },
        // la media la disegna mediaInFondo
        mediaGrafico: { display: false },
        // la legenda degli anni e' fuori dal grafico (legendaFissa in
        // disegno.js), cosi' resta ferma mentre si scorre
        legend: { display: false, esterna: true },
      },
    },
    plugins: [
      tipo === "line" ? numeriSuiPunti : numeriSulleBarre,
      mediaInFondo,
    ],
  });

  SM.confronto = confronto;
})(window.StoricoMensile);
