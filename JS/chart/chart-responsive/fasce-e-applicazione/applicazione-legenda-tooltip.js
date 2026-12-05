// applicazione-legenda-tooltip.js — continua fasce-e-applicazione.js.

window.ChartResponsive = window.ChartResponsive || {};

((CR) => {
  "use strict";

  // applyTier: passo 1 di 2
  mFasceEApplicazione.applyTierParte1 = (ctx) => {
    const cfg = ctx.chart.config;
    const opts = cfg.options || (cfg.options = {});
    const type = cfg.type || (cfg._config && cfg._config.type);
    const isPie = type === "doughnut" || type === "pie" || type === "polarArea";

    opts.responsive = true;
    opts.maintainAspectRatio = false; // l'altezza la decide il CSS

    mFasceEApplicazione.obj(opts, "font").size = ctx.t.font;
    mFasceEApplicazione.obj(opts, "layout").padding = ctx.t.pad;

    /* --- Legenda --- */
    const legend = mFasceEApplicazione.obj(
      mFasceEApplicazione.obj(opts, "plugins"),
      "legend",
    );
    legend.display = legend.display !== false;
    legend.position = ctx.t.legendPos;
    const lbl = mFasceEApplicazione.obj(legend, "labels");
    lbl.boxWidth = ctx.t.legendBox;
    lbl.padding = ctx.t.legendPad;
    mFasceEApplicazione.obj(lbl, "font").size = ctx.t.font;
    lbl.font.weight = "bold";

    /* --- Tooltip: leggibile e comodo da toccare col dito --- */
    const tip = mFasceEApplicazione.obj(
      mFasceEApplicazione.obj(opts, "plugins"),
      "tooltip",
    );
    mFasceEApplicazione.obj(tip, "titleFont").size = ctx.t.font + 1;
    mFasceEApplicazione.obj(tip, "bodyFont").size = ctx.t.font + 1;
    tip.padding = ctx.t.name === "lg" ? 10 : 8;
    tip.boxPadding = 4;
    tip.position = "nearest";

    if (!isPie) {
      // "nearest" invece di "index": tocchi un punto e vedi SOLO quel
      // punto (es. solo "2024: 386"), non tutte le linee sovrapposte
      // alla stessa posizione (es. tutti gli anni di quel mese insieme).
      const it = mFasceEApplicazione.obj(opts, "interaction");
      it.mode = "nearest";
      it.intersect = false;
    }

    /* --- Punti e linee --- */
    const el = mFasceEApplicazione.obj(opts, "elements");
    mFasceEApplicazione.obj(el, "point").radius = ctx.t.point;
    el.point.hoverRadius = ctx.t.pointHover;
    el.point.hitRadius = 14;
    mFasceEApplicazione.obj(el, "line").borderWidth = ctx.t.lineWidth;

    // le opzioni del dataset battono elements.point: le riallineo
    const ds = (ctx.chart.data && ctx.chart.data.datasets) || [];
    ds.forEach((d) => {
      if (d.pointRadius !== undefined) {
        if (d.__origPointRadius === undefined)
          d.__origPointRadius = d.pointRadius;
        d.pointRadius = Math.min(d.__origPointRadius, ctx.t.point);
      }
      if (d.pointHoverRadius !== undefined) {
        if (d.__origPointHover === undefined)
          d.__origPointHover = d.pointHoverRadius;
        d.pointHoverRadius = Math.min(d.__origPointHover, ctx.t.pointHover);
      }
      if (d.borderWidth !== undefined && typeof d.borderWidth === "number") {
        if (d.__origBorderWidth === undefined)
          d.__origBorderWidth = d.borderWidth;
        d.borderWidth = Math.min(d.__origBorderWidth, ctx.t.lineWidth);
      }
    });

    /* --- Assi --- */
    if (isPie) return { valore: undefined };

    ctx.scales = mFasceEApplicazione.obj(opts, "scales");
    mFasceEApplicazione.obj(ctx.scales, "x");
    mFasceEApplicazione.obj(ctx.scales, "y");
  };
})(window.ChartResponsive);
