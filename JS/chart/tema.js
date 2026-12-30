// ============================================================
// tema/grafici.js — Aspetto comune di tutti i grafici
//
// Va caricato dopo i file di etichette-anno/. Non cambia i dati:
// solo come vengono disegnati. I colori delle serie restano quelli
// scritti nei JSON.
// ============================================================

(() => {
  "use strict";
  if (typeof Chart === "undefined") return;

  const INK = "#12171d";
  const TESTO = "#55626f";
  const GRIGLIA = "#e8ebee";

  Chart.defaults.font.family =
    '"Inter", system-ui, -apple-system, "Segoe UI", sans-serif';
  Chart.defaults.color = TESTO;
  Chart.defaults.borderColor = GRIGLIA;
  Chart.defaults.scales.category.grid = { display: false };
  Chart.defaults.scales.linear.border = { display: false };
  Object.assign(Chart.defaults.plugins.tooltip, {
    backgroundColor: INK,
    cornerRadius: 6,
    usePointStyle: true,
  });
  Chart.defaults.plugins.legend.labels.usePointStyle = true;

  if (typeof mPluginEtichetteAnno !== "undefined")
    mPluginEtichetteAnno.COLORE_MEDIA = INK;

  const esadecimale = (c) => /^#[0-9a-f]{6}$/i.test(c);

  Chart.register({
    id: "temaGrafici",

    beforeUpdate(chart) {
      const serie = chart.data.datasets;
      const tipo = chart.config.type;
      const plugins = chart.options.plugins;

      if (tipo === "doughnut" || tipo === "pie") {
        serie.forEach((d) => {
          d.borderColor = "#ffffff";
          d.borderWidth = 3;
        });
        return;
      }

      serie.forEach((d) => {
        if (tipo === "bar") {
          d.borderWidth = 0;
          d.borderRadius = 4;
          d.maxBarThickness = 56;
          return;
        }
        // linee: "monotone" non inventa picchi o buchi fra un punto e l'altro
        d.cubicInterpolationMode = "monotone";
        d.borderWidth = 2.5;
        const colore = d.borderColor;
        d.pointBackgroundColor = colore;
        d.pointBorderColor = "#ffffff";
        d.pointBorderWidth = 2;
        // un mese senza dati e' un vuoto, non un crollo a zero
        if (d.zeroSenzaDati)
          d.data = d.data.map((v) => (Number(v) === 0 ? null : v));
        if (serie.length === 1 && esadecimale(colore)) {
          d.fill = "origin";
          d.backgroundColor = colore + "1a";
        }
      });

      // una serie sola non ha bisogno di legenda: c'e' il titolo sopra
      if (!plugins.legend.esterna)
        plugins.legend.display = serie.length !== 1;

      // i numeri si vedono SEMPRE, anche con tante serie: se non ci stanno
      // senza toccarsi il plugin riduce il font (forza: true)
      const eti = plugins.etichetteAnno || (plugins.etichetteAnno = {});
      eti.display = true;
      if (eti.forza === undefined) eti.forza = true;
    },

    // totale al centro della ciambella
    afterDatasetsDraw(chart) {
      if (chart.config.type !== "doughnut") return;
      const arco = chart.getDatasetMeta(0).data[0];
      if (!arco) return;
      const totale = chart.data.datasets[0].data.reduce(
        (somma, v, i) =>
          chart.getDataVisibility(i) ? somma + (Number(v) || 0) : somma,
        0,
      );
      const { x, y, innerRadius } = arco;
      const corpo = Math.max(16, Math.round(innerRadius / 2.4));
      const numero =
        typeof window.formatNumber === "function"
          ? window.formatNumber(totale)
          : totale.toLocaleString("it-IT");
      const ctx = chart.ctx;
      ctx.save();
      ctx.textAlign = "center";
      ctx.textBaseline = "middle";
      ctx.fillStyle = INK;
      ctx.font = `800 ${corpo}px "Syne", "Outfit", sans-serif`;
      ctx.fillText(numero, x, y - corpo * 0.2);
      ctx.fillStyle = TESTO;
      ctx.font = `500 ${Math.max(11, Math.round(corpo * 0.42))}px ${Chart.defaults.font.family}`;
      ctx.fillText("km totali", x, y + corpo * 0.6);
      ctx.restore();
    },
  });
})();
