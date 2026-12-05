/* ============================================================
   fasce-e-applicazione.js — Giri in Bici
   Le fasce responsive (in base alla larghezza del canvas, non della
   finestra) e la funzione che le applica alla config GREZZA di un
   grafico Chart.js (chart.config.options).

   Richiamato da chart-responsive.js, che registra il plugin e
   ricostruisce il grafico al cambio di fascia.
   ============================================================ */
// (diviso nei file: fasce-e-applicazione.js, applicazione-legenda-tooltip.js, applicazione-assi.js)

// Spazio condiviso fra le parti di fasce-e-applicazione.js.
const mFasceEApplicazione = {};

window.ChartResponsive = window.ChartResponsive || {};

((CR) => {
  "use strict";

  /* ---------------- Fasce, in base alla larghezza del canvas -------------- */
  const TIERS = [
    {
      name: "xs",
      max: 380,
      font: 10,
      legendPos: "bottom",
      legendBox: 8,
      legendPad: 6,
      axisTitle: false,
      maxRotation: 60,
      minRotation: 45,
      maxTicksX: 7,
      maxTicksY: 5,
      shortLabels: true,
      point: 2.5,
      pointHover: 6,
      lineWidth: 2,
      pad: 2,
    },
    {
      name: "sm",
      max: 560,
      font: 11,
      legendPos: "bottom",
      legendBox: 12,
      legendPad: 8,
      axisTitle: false,
      maxRotation: 50,
      minRotation: 40,
      maxTicksX: 9,
      maxTicksY: 6,
      shortLabels: true,
      point: 3.5,
      pointHover: 7,
      lineWidth: 2,
      pad: 4,
    },
    {
      name: "md",
      max: 820,
      font: 12,
      legendPos: "top",
      legendBox: 16,
      legendPad: 12,
      axisTitle: true,
      maxRotation: 45,
      minRotation: 0,
      maxTicksX: 14,
      maxTicksY: 8,
      shortLabels: false,
      point: 5,
      pointHover: 8,
      lineWidth: 3,
      pad: 6,
    },
    {
      name: "lg",
      max: Infinity,
      font: 13,
      legendPos: "top",
      legendBox: 20,
      legendPad: 15,
      axisTitle: true,
      maxRotation: 0,
      minRotation: 0,
      maxTicksX: 24,
      maxTicksY: 10,
      shortLabels: false,
      point: 6,
      pointHover: 9,
      lineWidth: 3,
      pad: 8,
    },
  ];

  CR.tierFor = (width) => {
    const w = width || window.innerWidth || 1024;
    for (let i = 0; i < TIERS.length; i++) {
      if (w <= TIERS[i].max) return TIERS[i];
    }
    return TIERS[TIERS.length - 1];
  };

  /* --------- Accorcia le etichette lunghe: "Gennaio (2024)" -> "Gen 2024" ---- */
  mFasceEApplicazione.shorten = (value) => {
    if (typeof value !== "string" || value.length <= 5) return value;
    const anni = value.match(/^\d{2}(\d{2})-\d{2}(\d{2})$/);
    if (anni) return anni[1] + "-" + anni[2];
    const m = value.match(/^([^\s(]+)\s*\((\d{4})\)$/);
    if (m) return m[1].slice(0, 3) + " " + m[2];
    return value.slice(0, 3) + ".";
  };

  mFasceEApplicazione.obj = (parent, key) => {
    if (!parent[key] || typeof parent[key] !== "object") parent[key] = {};
    return parent[key];
  };
})(window.ChartResponsive);
