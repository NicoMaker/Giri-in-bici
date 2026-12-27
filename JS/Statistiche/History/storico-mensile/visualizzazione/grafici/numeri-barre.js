// Numeri dentro le barre
window.StoricoMensile = window.StoricoMensile || {};

((SM) => {
  "use strict";

  // Barre: numeri in verticale, bianchi col bordo scuro, leggibili su ogni colore
  const numeriSulleBarre = {
    id: "numeriSulleBarre",
    beforeDatasetsDraw(chart) {
      chart.options.plugins.etichetteAnno.display = false;
    },
    afterDatasetsDraw(chart) {
      const { ctx } = chart;
      ctx.save();
      ctx.font = "bold 12px system-ui, sans-serif";
      ctx.textBaseline = "middle";
      ctx.lineJoin = "round";
      ctx.lineWidth = 3;
      ctx.strokeStyle = "rgba(0,0,0,.8)";
      ctx.fillStyle = "#fff";
      chart.data.datasets.forEach((ds, i) => {
        if (!chart.isDatasetVisible(i)) return;
        chart.getDatasetMeta(i).data.forEach((barra, mese) => {
          const valore = ds.data[mese];
          if (!valore) return;
          const testo = formatNumber(valore);
          const w = ctx.measureText(testo).width;
          // dentro la barra in alto; se e' troppo bassa, appena sopra
          const dentro = barra.base - barra.y >= w + 10;
          ctx.save();
          ctx.translate(barra.x, dentro ? barra.y + 5 : barra.y - 5);
          ctx.rotate(-Math.PI / 2);
          ctx.textAlign = dentro ? "right" : "left";
          ctx.strokeText(testo, 0, 0);
          ctx.fillText(testo, 0, 0);
          ctx.restore();
        });
      });
      ctx.restore();
    },
  };

  SM.numeriSulleBarre = numeriSulleBarre;
})(window.StoricoMensile);
