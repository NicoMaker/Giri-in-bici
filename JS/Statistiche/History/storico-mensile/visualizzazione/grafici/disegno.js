// Riquadro scorrevole di un grafico
window.StoricoMensile = window.StoricoMensile || {};

((SM) => {
  "use strict";

  const SPAZIO_MEDIA = 76;
  SM.SPAZIO_MEDIA = SPAZIO_MEDIA;

  // Legenda degli anni sopra il grafico, fuori dalla parte che scorre:
  // toccando un anno lo si nasconde o lo si rimette
  const legendaFissa = (riquadro, chart) => {
    if (chart.data.datasets.length < 2) return;
    const legenda = document.createElement("div");
    legenda.className = "legenda-anni";
    chart.data.datasets.forEach((serie, i) => {
      const voce = document.createElement("button");
      voce.type = "button";
      voce.setAttribute("aria-pressed", "true");
      const pallino = document.createElement("span");
      pallino.style.background = serie.borderColor || serie.backgroundColor;
      voce.append(pallino, serie.label);
      voce.addEventListener("click", () => {
        const visibile = !chart.isDatasetVisible(i);
        chart.setDatasetVisibility(i, visibile);
        chart.update();
        voce.setAttribute("aria-pressed", String(visibile));
      });
      legenda.appendChild(voce);
    });
    riquadro.querySelector(".gs-corpo").before(legenda);
  };

  // Grafico scorrevole come in Statistiche Totali: asse dei km fermo e barra
  // sotto con le frecce (grafico-scorrevole + scorrimento-visibile)
  const disegna = (box, config, larghezza, altezza) => {
    const riquadro = document.createElement("div");
    riquadro.className = "grafico grafico-tutti-mesi";
    // altezza fissa al disegno: la barra sotto non schiaccia il grafico
    riquadro.style.height = "auto";
    riquadro.style.minHeight = "0";
    const scorri = document.createElement("div");
    scorri.className = "grafico-tutti-mesi__scorri";
    scorri.style.height = `${altezza}px`;
    const canvas = document.createElement("canvas");
    scorri.appendChild(canvas);
    riquadro.appendChild(scorri);
    box.appendChild(riquadro);
    scorri.style.setProperty(
      "--larghezza-mesi",
      `${Math.max(larghezza, riquadro.clientWidth - SPAZIO_MEDIA)}px`,
    );
    mGraficoScorrevole.prepara(riquadro);
    // colonna libera a destra per il riquadro della media
    riquadro.querySelector(".gs-corpo").style.marginRight = `${SPAZIO_MEDIA}px`;
    const chart = new Chart(canvas, config);
    legendaFissa(riquadro, chart);
    return chart;
  };

  SM.disegnaGrafico = disegna;
})(window.StoricoMensile);
