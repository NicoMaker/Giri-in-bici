// plugin-media.js — continua plugin-etichette-anno.js.

(() => {
  "use strict";
  if (mPluginEtichetteAnno.stop) return;

  const disegnaMedia = (chart) => {
    const media = mPluginEtichetteAnno.calcolaMedia(chart);
    const area = chart.chartArea;
    const asse = chart.scales.y;
    if (media === null || !area || !asse) return;
    const ctx = chart.ctx;
    const y = asse.getPixelForValue(media);
    const m = mPluginEtichetteAnno.misuraMedia(chart, media);

    const x = area.right + 3;

    ctx.save();
    // contorno chiaro sotto il tratteggio: si vede anche sopra le barre scure
    ctx.beginPath();
    ctx.moveTo(area.left, y);
    ctx.lineTo(x, y);
    ctx.lineWidth = 4;
    ctx.strokeStyle = "rgba(255,255,255,.85)";
    ctx.stroke();
    ctx.setLineDash([7, 5]);
    ctx.lineWidth = 2;
    ctx.strokeStyle = mPluginEtichetteAnno.COLORE_MEDIA;
    ctx.stroke();

    const alto = Math.max(1, Math.min(y - m.h / 2, chart.height - m.h - 1));
    ctx.fillStyle = mPluginEtichetteAnno.COLORE_MEDIA;
    ctx.beginPath();
    if (ctx.roundRect) ctx.roundRect(x, alto, m.w, m.h, 6);
    else ctx.rect(x, alto, m.w, m.h);
    ctx.fill();
    ctx.fillStyle = "#fff";
    ctx.textAlign = "center";
    ctx.textBaseline = "middle";
    mPluginEtichetteAnno.impostaFont(ctx, m.f);
    ctx.fillText("Media", x + m.w / 2, alto + 5 + m.f / 2);
    ctx.fillText(m.testo, x + m.w / 2, alto + 6 + m.f * 1.5);

    const box = mPluginEtichetteAnno.scorrevole(chart);
    if (box) {
      const visibile =
        (box.querySelector(".gs-vista") || box).getBoundingClientRect().right -
        chart.canvas.getBoundingClientRect().left;
      if (visibile < x + m.w) {
        const scritta = `- - Media ${m.testo}`;
        const w = ctx.measureText(scritta).width + 16;
        const sx = visibile - w - 18;
        ctx.setLineDash([]);
        ctx.fillStyle = mPluginEtichetteAnno.COLORE_MEDIA;
        ctx.beginPath();
        if (ctx.roundRect) ctx.roundRect(sx, 2, w, m.f + 10, 6);
        else ctx.rect(sx, 2, w, m.f + 10);
        ctx.fill();
        ctx.fillStyle = "#fff";
        ctx.fillText(scritta, sx + w / 2, 7 + m.f / 2);
      }
    }
    ctx.restore();
  };

  Chart.register({
    id: "mediaGrafico",

    // spazio a destra per il riquadro della media: non copre mai i dati
    beforeLayout(chart) {
      const opzioni = chart.options.plugins.mediaGrafico;
      if (opzioni && opzioni.display === false) return;
      if (!mPluginEtichetteAnno.serieCartesiane(chart).length) return;
      const media = mPluginEtichetteAnno.calcolaMedia(chart);
      const attuale = chart.options.layout.padding;
      if (typeof attuale === "number" || attuale === undefined)
        chart.$mediaMargine = attuale || 0;
      const p = chart.$mediaMargine || 0;
      chart.options.layout.padding = {
        top: p,
        bottom: p,
        left: p,
        right:
          media === null
            ? p
            : mPluginEtichetteAnno.misuraMedia(chart, media).w + 6,
      };
    },

    afterInit(chart) {
      const box = mPluginEtichetteAnno.scorrevole(chart);
      if (!box) return;
      chart.$mediaScorri = () => chart.draw();
      box.addEventListener("scroll", chart.$mediaScorri, { passive: true });
      chart.$mediaBox = box;
    },

    afterDestroy(chart) {
      if (chart.$mediaBox)
        chart.$mediaBox.removeEventListener("scroll", chart.$mediaScorri);
    },

    // dopo barre, linee e numeri; il tooltip resta sopra
    afterDatasetsDraw(chart, _args, opzioni) {
      if (opzioni && opzioni.display === false) return;
      if (mPluginEtichetteAnno.serieCartesiane(chart).length)
        disegnaMedia(chart);
    },
  });
})();
