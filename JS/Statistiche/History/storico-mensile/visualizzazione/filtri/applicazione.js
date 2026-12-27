// applicazione.js — continua pannello.js.

window.StoricoMensile = window.StoricoMensile || {};

((SM) => {
  "use strict";

  // Applica i filtri ai dati: resta solo quello che si deve vedere.
  SM.applicaFiltri = (datasets, yearLabels, stato) => {
    const min = Number.isFinite(stato.min) ? stato.min : -Infinity;
    const max = Number.isFinite(stato.max) ? stato.max : Infinity;
    const idxAnni = yearLabels
      .map((a, i) => (stato.anni.has(a) ? i : -1))
      .filter((i) => i >= 0);
    const mesi = [...stato.mesi].sort((a, b) => a - b);
    const dsAnni = idxAnni.map((i) => datasets[i]);
    const etichette = idxAnni.map((i) => yearLabels[i]);
    const ok = (v) => v >= min && v <= max;
    // per i grafici: stessi dataset, solo mesi scelti, con un vuoto dove il mese e' fuori dall'intervallo di km
    const perGrafico = dsAnni.map((ds) => ({
      ...ds,
      data: mesi.map((m) => {
        const v = ds.data[m] ?? 0;
        return ok(v) ? v : null;
      }),
    }));
    let totale = 0;
    let riferimento = 0;
    dsAnni.forEach((ds) => {
      ds.data.forEach((v) => (riferimento += v ?? 0));
      mesi.forEach((m) => {
        const v = ds.data[m] ?? 0;
        if (ok(v)) totale += v;
      });
    });
    return {
      datasets: dsAnni,
      yearLabels: etichette,
      mesi,
      etichetteMesi: mesi.map((m) => ConfigMesi.elenco[m]),
      perGrafico,
      min: stato.min,
      max: stato.max,
      totale,
      riferimento,
    };
  };
})(window.StoricoMensile);
