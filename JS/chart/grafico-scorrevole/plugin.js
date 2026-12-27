// plugin.js — continua grafico-scorrevole.js.

(() => {
  "use strict";
  if (mGraficoScorrevole.stop) return;

  Chart.register({
    id: "graficoScorrevole",
    afterRender: () => {},
    afterDraw: (chart) => {
      const riquadro =
        chart.canvas &&
        chart.canvas.closest &&
        chart.canvas.closest(".grafico-tutti-mesi");
      if (!riquadro) return;
      const p = mGraficoScorrevole.grafici.get(riquadro);
      if (!p) return;
      p.chart = chart;
      // dopo tutti gli altri disegni (etichette, media)
      queueMicrotask(() => {
        if (!chart.canvas) return;
        mGraficoScorrevole.disegnaAsse(p, chart);
        mGraficoScorrevole.aggiornaBarra(p, chart);
      });
    },
  });

  const visibileAbbastanza = (n) => {
    const r = n.getBoundingClientRect();
    const dentro = Math.min(r.bottom, innerHeight) - Math.max(r.top, 0);
    return dentro > Math.min(r.height, innerHeight) * 0.5;
  };

  // Frecce della tastiera: col grafico selezionato, oppure quando è ben visibile
  // e non si sta scrivendo o usando un altro controllo.
  document.addEventListener("keydown", (e) => {
    if (e.defaultPrevented || e.altKey || e.ctrlKey || e.metaKey) return;
    if (!["ArrowLeft", "ArrowRight", "Home", "End"].includes(e.key)) return;
    const attivo = document.activeElement;
    for (const p of mGraficoScorrevole.grafici.values()) {
      const dentro = p.riquadro.contains(attivo);
      const libero = !attivo || attivo === document.body;
      const frecciaLaterale = e.key.startsWith("Arrow");
      if (
        !dentro &&
        !(libero && frecciaLaterale && visibileAbbastanza(p.vista))
      )
        continue;
      e.preventDefault();
      const v = p.vista;
      if (e.key === "Home") v.scrollTo({ left: 0, behavior: "smooth" });
      else if (e.key === "End")
        v.scrollTo({ left: v.scrollWidth, behavior: "smooth" });
      else
        v.scrollBy({
          left: e.key === "ArrowLeft" ? -120 : 120,
          behavior: e.repeat ? "auto" : "smooth",
        });
      return;
    }
  });

  const avvia = () =>
    document
      .querySelectorAll(".grafico-tutti-mesi")
      .forEach(mGraficoScorrevole.prepara);
  if (document.readyState === "loading")
    document.addEventListener("DOMContentLoaded", avvia);
  else avvia();
})();
