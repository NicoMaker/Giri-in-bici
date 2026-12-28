// Numeri sopra i punti della linea
window.StoricoMensile = window.StoricoMensile || {};

((SM) => {
  "use strict";

  // Linea: ogni numero sta sopra il suo punto, in un'etichetta del colore
  // dell'anno. Se due si toccano, quella piu' alta sale ancora.
  const numeriSuiPunti = {
    id: "numeriSuiPunti",
    beforeDatasetsDraw(chart) {
      chart.options.plugins.etichetteAnno.display = false;
    },
    afterDatasetsDraw(chart) {
      const { ctx } = chart;
      ctx.save();
      ctx.font = "bold 11px system-ui, sans-serif";
      ctx.textAlign = "center";
      ctx.textBaseline = "middle";
      chart.data.labels.forEach((_, mese) => {
        const punti = chart.data.datasets
          .map((ds, i) => ({ ds, i, valore: ds.data[mese] }))
          .filter((p) => p.valore && chart.isDatasetVisible(p.i))
          .map((p) => ({ ...p, punto: chart.getDatasetMeta(p.i).data[mese] }))
          .sort((a, b) => b.punto.y - a.punto.y);
        let libero = Infinity;
        punti.forEach(({ ds, valore, punto }) => {
          const y = Math.min(punto.y - 15, libero);
          libero = y - 16;
          const testo = formatNumber(valore);
          const w = ctx.measureText(testo).width + 8;
          ctx.fillStyle = ds.borderColor;
          ctx.fillRect(punto.x - w / 2, y - 7, w, 14);
          ctx.fillStyle = "#fff";
          ctx.strokeStyle = "rgba(0,0,0,.55)";
          ctx.lineWidth = 2;
          ctx.strokeText(testo, punto.x, y);
          ctx.fillText(testo, punto.x, y);
        });
      });
      ctx.restore();
    },
  };

  SM.numeriSuiPunti = numeriSuiPunti;
})(window.StoricoMensile);
