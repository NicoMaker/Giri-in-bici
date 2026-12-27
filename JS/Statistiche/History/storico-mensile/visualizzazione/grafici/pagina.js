// Filtri, tabella e grafici dello storico mensile
window.StoricoMensile = window.StoricoMensile || {};

((SM) => {
  "use strict";

  const { disegnaGrafico: disegna, confronto } = SM;

  // Pagina completa: filtri, tabella e grafici. Ogni filtro ridisegna tutto
  // (totali, variazioni, percentuali, grafici) solo su quello che si vede.
  SM.renderCharts = (datasets, yearLabels) => {
    const graficiDiv = document.getElementById("Grafici");
    graficiDiv.innerHTML = "";

    const tabellaBox = document.createElement("div");
    const graficiBox = document.createElement("div");
    let grafici = [];

    const ridisegna = () => {
      const vista = SM.applicaFiltri(datasets, yearLabels, filtri.stato);
      filtri.elemento.aggiornaSintesi({
        anni: vista.yearLabels.length,
        mesi: vista.mesi.length,
        totale: vista.totale,
        riferimento: vista.riferimento,
      });
      tabellaBox.replaceChildren(
        SM.renderTable(vista.datasets, vista.yearLabels, {
          mesi: vista.mesi,
          min: vista.min,
          max: vista.max,
        }),
      );
      grafici.forEach((g) => g.destroy());
      mGraficoScorrevole.grafici.clear();
      graficiBox.replaceChildren();
      // stessa scala per tutti gli anni, cosi' le barre si confrontano
      const massimo = Math.max(0, ...vista.perGrafico.flatMap((ds) => ds.data));
      // telefono: barre orizzontali, i dodici mesi stanno tutti nello schermo
      const telefono = window.matchMedia("(max-width: 700px)").matches;
      // un grafico a barre e uno a linea, con tutti gli anni scelti
      grafici = [
        ["line", window.innerWidth <= 700 ? 700 : 1100, 700],
        ["bar", 1500, 460],
      ].map(([tipo, larghezza, altezza]) =>
        disegna(
          graficiBox,
          confronto(tipo, vista.perGrafico, vista.etichetteMesi),
          larghezza,
          altezza,
        ),
      );
    };

    const filtri = SM.creaFiltri(yearLabels, ridisegna);
    graficiDiv.append(filtri.elemento, tabellaBox, graficiBox);
    ridisegna();
  };
})(window.StoricoMensile);
