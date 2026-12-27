// ============================================================
// variazione-anno.js — Percentuale rispetto allo stesso mese
// dell'anno prima (stessa regola dello Storico mensile:
// da 0 a qualcosa +100%, da 0 a 0 invariato).
// ============================================================

window.GraficoTotale = window.GraficoTotale || {};

((GT) => {
  "use strict";

  // null se l'anno prima non ha dati
  GT.variazione = (attuale, precedente) => {
    if (precedente === undefined || precedente === null) return null;
    if (!precedente) return attuale ? 100 : 0;
    return ((attuale - precedente) / precedente) * 100;
  };

  // intero = true nella tabella stretta, dove lo spazio è poco
  GT.testoVariazione = (p, intero) => {
    if (p === null) return '<small class="pct">—</small>';
    const classe = p > 0 ? "pct-su" : p < 0 ? "pct-giu" : "pct-pari";
    const numero = formatNumber(intero ? Math.round(p) : p);
    return `<small class="pct ${classe}">${p > 0 ? "+" : ""}${numero}%</small>`;
  };
})(window.GraficoTotale);
