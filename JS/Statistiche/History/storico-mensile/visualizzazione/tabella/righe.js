// righe.js — continua variazioni.js.

window.StoricoMensile = window.StoricoMensile || {};

((SM) => {
  "use strict";

  // renderTable: passo 2 di 3
  mTabella.renderTableParte2 = (ctx) => {
    ctx.mesiIdx.forEach((monthIndex) => {
      const mese = ConfigMesi.elenco[monthIndex];
      const row = document.createElement("tr");

      const tdMese = document.createElement("td");
      tdMese.textContent = mese;
      tdMese.className = "mese-label";
      row.appendChild(tdMese);

      ctx.datasets.forEach((ds, yearIndex) => {
        const raw = ds.data[monthIndex] ?? 0;
        const visibile = ctx.inIntervallo(raw);
        if (visibile) ctx.totals[yearIndex] += raw;

        const tdVal = document.createElement("td");
        tdVal.textContent = visibile
          ? raw > 0
            ? `${formatNumber(raw)} km`
            : "0 km"
          : "—";
        tdVal.className = visibile && raw !== 0 ? "valore" : "valore zero";
        row.appendChild(tdVal);

        if (yearIndex > 0) {
          // Si confronta sempre con l'anno mostrato subito prima, anche se quel
          // mese era a 0 km: lo 0 e' il riferimento. Se uno dei due valori e'
          // fuori dal filtro dei km non c'e' nulla da confrontare.
          const prevRaw = ctx.datasets[yearIndex - 1].data[monthIndex] ?? 0;
          const tdVar = document.createElement("td");
          tdVar.className = "valore td-var";
          if (visibile && ctx.inIntervallo(prevRaw))
            tdVal.dataset.pct = SM.calcVariazione(raw, prevRaw);
          tdVar.innerHTML =
            visibile && ctx.inIntervallo(prevRaw)
              ? SM.badgeVariazione(SM.calcVariazione(raw, prevRaw))
              : '<span class="badge badge-pari">–</span>';
          row.appendChild(tdVar);
        }
      });

      ctx.tbody.appendChild(row);
    });
    if (!ctx.mesiIdx.length) {
      const vuota = document.createElement("tr");
      const td = document.createElement("td");
      td.colSpan = Math.max(1, ctx.datasets.length * 2);
      td.textContent = "Nessun mese selezionato.";
      td.className = "valore zero";
      vuota.appendChild(td);
      ctx.tbody.appendChild(vuota);
    }
    ctx.table.appendChild(ctx.tbody);

    // ── Piede totali ──────────────────────────────────────────────────
    ctx.tfoot = document.createElement("tfoot");
    ctx.footRow = document.createElement("tr");

    const tdLabel = document.createElement("td");
    tdLabel.textContent =
      ctx.mesiIdx.length === ConfigMesi.elenco.length
        ? "Totale anno"
        : "Totale mesi scelti";
    tdLabel.className = "mese-label totale-label";
    ctx.footRow.appendChild(tdLabel);
  };
})(window.StoricoMensile);
