// applicazione-assi.js — continua fasce-e-applicazione.js.

window.ChartResponsive = window.ChartResponsive || {};

((CR) => {
  "use strict";

  // applyTier: passo 2 di 2
  mFasceEApplicazione.applyTierParte2 = (ctx) => {
    Object.keys(ctx.scales).forEach((key) => {
      const sc = ctx.scales[key];
      if (!sc || typeof sc !== "object") return;
      const isX = key.charAt(0) === "x" || sc.axis === "x";

      const ticks = mFasceEApplicazione.obj(sc, "ticks");
      mFasceEApplicazione.obj(ticks, "font").size = ctx.t.font;
      ticks.autoSkip = true;
      ticks.autoSkipPadding = 6;
      ticks.padding = 4;

      // Titolo dell'asse: sotto i 560px ruba troppo spazio, lo nascondo
      if (sc.title) {
        if (sc.title.__origDisplay === undefined)
          sc.title.__origDisplay = sc.title.display;
        sc.title.display = ctx.t.axisTitle ? sc.title.__origDisplay : false;
        mFasceEApplicazione.obj(sc.title, "font").size = ctx.t.font;
      }

      const grid = mFasceEApplicazione.obj(sc, "grid");
      grid.tickLength = ctx.t.name === "lg" ? 8 : 4;

      // Grafici dentro .grafico-tutti-mesi (es. Statistiche Totali):
      // il contenitore scorre in orizzontale apposta per non dover mai
      // nascondere un'etichetta. Qui si spegne autoSkip e si scrive in
      // verticale, così anche col mouse fermo si legge ogni mese.
      const tuttiIMesi =
        isX &&
        ctx.chart.canvas &&
        ctx.chart.canvas.closest &&
        ctx.chart.canvas.closest(".grafico-tutti-mesi");

      if (tuttiIMesi) {
        ticks.autoSkip = false;
        ticks.maxTicksLimit = undefined;
        ticks.maxRotation = 90;
        ticks.minRotation = 90;
        mFasceEApplicazione.obj(ticks, "font").size = Math.max(
          ctx.t.font - 2,
          9,
        );

        if (ticks.__origCallback === undefined)
          ticks.__origCallback = ticks.callback || null;
        const origTM = ticks.__origCallback;
        ticks.callback = function (value, index, all) {
          const out = origTM
            ? origTM.call(this, value, index, all)
            : this.getLabelForValue
              ? this.getLabelForValue(value)
              : value;
          return mFasceEApplicazione.shorten(out);
        };
      } else if (isX) {
        ticks.maxRotation = ctx.t.maxRotation;
        ticks.minRotation = ctx.t.minRotation;

        // Mostra SEMPRE tutte le etichette dell'asse X (stagioni, anni,
        // mesi): niente più "una sì una no" su schermi stretti. Su xs/sm
        // ruoto di più per farcele stare, ma non ne nascondo nessuna.
        ticks.autoSkip = false;
        ticks.maxTicksLimit = undefined;
        if (ctx.t.name === "xs" || ctx.t.name === "sm") {
          ticks.maxRotation = 90;
          ticks.minRotation = 90;
        }

        // conservo l'eventuale callback originale e accorcio il risultato
        if (ticks.__origCallback === undefined)
          ticks.__origCallback = ticks.callback || null;
        const orig = ticks.__origCallback;
        const doShort = ctx.t.shortLabels;
        ticks.callback = function (value, index, all) {
          const out = orig
            ? orig.call(this, value, index, all)
            : this.getLabelForValue
              ? this.getLabelForValue(value)
              : value;
          return doShort ? mFasceEApplicazione.shorten(out) : out;
        };
      } else {
        ticks.maxTicksLimit = ctx.t.maxTicksY;
      }
    });
  };

  /* ------------------------- Applica una fascia --------------------------- */
  CR.applyTier = (chart, t) => {
    const ctx = {};
    ctx.chart = chart;
    ctx.t = t;
    const esito1 = mFasceEApplicazione.applyTierParte1(ctx);
    if (esito1) return esito1.valore;
    mFasceEApplicazione.applyTierParte2(ctx);
  };
})(window.ChartResponsive);
