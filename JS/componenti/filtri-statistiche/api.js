// api.js — continua filtri-statistiche.js.

// ============================================================
// filtri-statistiche.js — Barra di filtri condivisa dalle pagine delle statistiche
// (Anni, Statistiche totali, Statistiche mensili).
//
// Si scelgono uno o più anni, uno o più mesi e un intervallo di km; ogni cambio chiama
// onChange(stato) e la pagina ricalcola tabella, totali, percentuali e grafici
// solo su ciò che si vede.
//
//   const f = FiltriStatistiche.crea({ anni: ["2024","2025"] | null, mesi: ["Gennaio", ...], onChange });
//   host.before(f.elemento);
//   f.stato      → { anni:Set, mesi:Set (indici), min, max }
//   f.sintesi(html)   scrive la riga riassuntiva sotto i filtri
//   f.passa(km)       true se km sta nell'intervallo scelto
// ============================================================
window.FiltriStatistiche = (() => {
  const ctx = {};
  const esito1 = mFiltriStatistiche.filtriStatisticheParte1(ctx);
  if (esito1) return esito1.valore;
})();
