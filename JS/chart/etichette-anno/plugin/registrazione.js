// registrazione.js — continua plugin/etichette-anno.js.

(() => {
  "use strict";
  if (mPluginEtichetteAnno.stop) return;

  Chart.register({
    id: "etichetteAnno",
    afterDatasetsDraw(chart, _args, opzioni) {
      if (opzioni && opzioni.display === false) return;
      const area = chart.chartArea;
      if (!area) return;
      // barre e linee: numeri senza "km" (si capisce dagli assi); ciambella: " km"
      // dentro la fetta. Si cambia con options.plugins.etichetteAnno.unita
      const cartesiano = mPluginEtichetteAnno.serieCartesiane(chart).length > 0;
      mPluginEtichetteAnno.unitaCorrente =
        opzioni && typeof opzioni.unita === "string"
          ? opzioni.unita
          : cartesiano
            ? ""
            : " km";
      const font =
        (opzioni && opzioni.size) || mPluginEtichetteAnno.dimensioneFont(chart);
      const ctx = chart.ctx;
      const colorePagina = Chart.defaults.color || "#222";
      const st = {
        ctx,
        area,
        colorePagina,
        // contorno chiaro se il testo e' scuro, scuro se il testo e' chiaro
        alone:
          mPluginEtichetteAnno.coloreTesto(colorePagina, "#111") === "#fff"
            ? "rgba(255,255,255,.85)"
            : "rgba(0,0,0,.6)",
        yMedia: null,
        // forza: true -> se i numeri non ci stanno senza toccarsi, si scrivono
        // lo stesso (font piu' piccolo, in verticale sulle barre)
        forza: !!(opzioni && opzioni.forza),
      };

      try {
        if (mPluginEtichetteAnno.serieCartesiane(chart).length) {
          // altezza della riga della media: i numeri la evitano
          const spenta = chart.options.plugins.mediaGrafico?.display === false;
          const media = spenta
            ? null
            : mPluginEtichetteAnno.calcolaMedia(chart);
          if (media !== null && chart.scales.y)
            st.yMedia = chart.scales.y.getPixelForValue(media);
          mPluginEtichetteAnno.disegnaNumeri(chart, font, st);
          return;
        }
        chart.data.datasets.forEach((ds, indice) => {
          const meta = chart.getDatasetMeta(indice);
          if (!chart.isDatasetVisible(indice) || meta.hidden) return;
          if (meta.type !== "doughnut" && meta.type !== "pie") return;
          ctx.save();
          ctx.textAlign = "center";
          ctx.textBaseline = "middle";
          mPluginEtichetteAnno.disegnaArchi(chart, ctx, ds, meta, font);
          ctx.restore();
        });
      } catch (errore) {
        console.warn("etichetteAnno:", errore);
      }
    },
  });
})();
