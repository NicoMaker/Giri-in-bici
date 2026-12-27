// ============================================================
// variazioni.js — Tabella dello storico con le variazioni mese su mese
// Dipendenze: js/utils.js, storico-mensile/variazioni.js
// Richiamato da Statistiche/History/storico-mensile.js
// ============================================================
// (diviso nei file: variazioni.js, righe.js, totali.js)

// Spazio condiviso fra le parti di variazioni.js.
const mTabella = {};

window.StoricoMensile = window.StoricoMensile || {};

((SM) => {
  "use strict";

  // renderTable: passo 1 di 3
  mTabella.renderTableParte1 = (ctx) => {
    ctx.mesiIdx = ctx.opz.mesi || ConfigMesi.elenco.map((_, i) => i);
    const min = Number.isFinite(ctx.opz.min) ? ctx.opz.min : -Infinity;
    const max = Number.isFinite(ctx.opz.max) ? ctx.opz.max : Infinity;
    ctx.inIntervallo = (v) => v >= min && v <= max;
    ctx.wrapper = document.createElement("div");
    ctx.wrapper.className = "storico-tabella-wrapper";

    ctx.wrapper.insertAdjacentHTML(
      "beforeend",
      `
      <div class="legenda-variazioni">
        <span class="badge badge-su">▲ aumento</span>
        <span class="badge badge-giu">▼ calo</span>
        <span class="badge badge-pari">● invariato</span>
        <span class="legenda-nota">
          (% calcolata rispetto all'anno precedente mostrato per lo stesso mese; se
          l'anno prima quel mese era a 0 km, il riferimento è 0: da 0 a
          qualcosa +100%, da qualcosa a 0 -100%)
        </span>
      </div>
    `,
    );

    ctx.table = document.createElement("table");
    ctx.table.className = "storico-tabella";
    ctx.table.setAttribute("data-senza-ricerca", ""); // i filtri della pagina sostituiscono il campo Cerca generico

    // ── Intestazione riga 1: anni ──────────────────────────────────────
    const thead = document.createElement("thead");
    const row1 = document.createElement("tr");

    const thMese1 = document.createElement("th");
    thMese1.textContent = "Mese";
    thMese1.rowSpan = 2;
    thMese1.className = "th-mese";
    row1.appendChild(thMese1);

    ctx.yearLabels.forEach((label, i) => {
      const th = document.createElement("th");
      th.textContent = label;
      th.colSpan = i === 0 ? 1 : 2;
      th.className = "th-anno";
      row1.appendChild(th);
    });
    thead.appendChild(row1);

    // ── Intestazione riga 2: km / vs anno prec. ───────────────────────
    const row2 = document.createElement("tr");
    ctx.yearLabels.forEach((_, i) => {
      const thKm = document.createElement("th");
      thKm.textContent = "Distanza (km)";
      thKm.className = "th-sub";
      row2.appendChild(thKm);
      if (i > 0) {
        const thVar = document.createElement("th");
        thVar.textContent = "vs anno prec.";
        thVar.className = "th-sub th-var";
        row2.appendChild(thVar);
      }
    });
    thead.appendChild(row2);
    ctx.table.appendChild(thead);

    // ── Corpo ─────────────────────────────────────────────────────────
    ctx.tbody = document.createElement("tbody");
    ctx.totals = new Array(ctx.datasets.length).fill(0);
  };
})(window.StoricoMensile);
