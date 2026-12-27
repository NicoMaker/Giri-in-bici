// Riga e riquadro della media
window.StoricoMensile = window.StoricoMensile || {};

((SM) => {
  "use strict";

  // Riga della media col riquadro dopo la sua fine, fuori dal grafico: resta
  // fermo a destra mentre si scorre (come l'asse dei km a sinistra)
  const { SPAZIO_MEDIA } = SM;
  const mediaInFondo = {
    id: "mediaInFondo",
    afterDatasetsDraw(chart) {
      const corpo = chart.canvas.closest(".gs-corpo");
      if (!corpo) return;
      let riquadro = corpo.querySelector(".media-fissa");
      if (!riquadro) {
        riquadro = document.createElement("div");
        riquadro.className = "media-fissa";
        riquadro.style.cssText = `position:absolute;left:100%;width:${SPAZIO_MEDIA}px;box-sizing:border-box;padding:4px 0;transform:translateY(-50%);background:#12171d;color:#fff;border-radius:6px;font:700 11px/1.35 system-ui,sans-serif;text-align:center`;
        corpo.appendChild(riquadro);
      }
      const media = mPluginEtichetteAnno.calcolaMedia(chart);
      riquadro.hidden = media === null;
      if (media === null) return;
      const { ctx, chartArea: area } = chart;
      const y = chart.scales.y.getPixelForValue(media);
      riquadro.style.top = `${y}px`;
      riquadro.innerHTML = `Media<br>${formatNumber(media)} km`;
      ctx.save();
      ctx.beginPath();
      ctx.moveTo(area.left, y);
      // fino al bordo, cosi' la riga arriva al riquadro
      ctx.lineTo(chart.width, y);
      ctx.setLineDash([7, 5]);
      ctx.lineWidth = 2;
      ctx.strokeStyle = "#12171d";
      ctx.stroke();
      ctx.restore();
    },
  };

  SM.mediaInFondo = mediaInFondo;
})(window.StoricoMensile);
