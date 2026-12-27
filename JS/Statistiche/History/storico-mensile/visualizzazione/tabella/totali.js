// totali.js — continua variazioni.js.

window.StoricoMensile = window.StoricoMensile || {};

((SM) => {
  "use strict";

  // renderTable: passo 3 di 3
  mTabella.renderTableParte3 = (ctx) => {
    ctx.totals.forEach((total, yearIndex) => {
      const tdTot = document.createElement("td");
      tdTot.textContent = `${formatNumber(total)} km`;
      tdTot.className = "valore totale-valore";
      ctx.footRow.appendChild(tdTot);

      if (yearIndex > 0) {
        const prevTotal = ctx.totals[yearIndex - 1];
        const perc = SM.calcVariazione(total, prevTotal);
        const tdVar = document.createElement("td");
        tdVar.className = "valore td-var totale-valore";
        tdTot.dataset.pct = perc;
        tdVar.innerHTML = SM.badgeVariazione(perc);
        ctx.footRow.appendChild(tdVar);
      }
    });

    ctx.tfoot.appendChild(ctx.footRow);
    ctx.table.appendChild(ctx.tfoot);
    ctx.wrapper.appendChild(ctx.table);

    // "A colpo d'occhio": solo i km, tutti gli anni nella larghezza dello schermo
    const intestazioni = [...ctx.table.querySelectorAll(".th-anno")];
    const larghe = intestazioni.map((th) => th.colSpan);
    const scelta = document.createElement("div");
    scelta.className = "colpo-scelta";
    const bottone = document.createElement("button");
    bottone.type = "button";
    bottone.textContent = "A colpo d'occhio";
    scelta.appendChild(bottone);
    const applica = () => {
      ctx.wrapper.classList.toggle("storico-compatta", SM.compatta);
      bottone.setAttribute("aria-pressed", String(SM.compatta));
      intestazioni.forEach(
        (th, i) => (th.colSpan = SM.compatta ? 1 : larghe[i]),
      );
      ctx.table
        .querySelectorAll(".th-var, .td-var, .th-sub")
        .forEach((c) => (c.hidden = SM.compatta));
      ctx.table
        .querySelectorAll("tbody .valore, tfoot .valore")
        .forEach((c) => {
          if (c.classList.contains("td-var")) return;
          c.dataset.testo = c.dataset.testo || c.textContent;
          if (!SM.compatta) {
            c.textContent = c.dataset.testo;
            return;
          }
          c.textContent = c.dataset.testo.replace(" km", "");
          if (c.dataset.pct === undefined) return;
          const p = Number(c.dataset.pct);
          const nota = document.createElement("small");
          nota.className = `pct ${p > 0 ? "pct-su" : p < 0 ? "pct-giu" : "pct-pari"}`;
          nota.textContent = `${p > 0 ? "+" : ""}${formatNumber(Math.round(p))}%`;
          c.appendChild(nota);
        });
      ctx.table.querySelectorAll("tbody .mese-label").forEach((c) => {
        c.dataset.testo = c.dataset.testo || c.textContent;
        c.textContent = SM.compatta
          ? c.dataset.testo.slice(0, 3)
          : c.dataset.testo;
      });
      ctx.table.querySelector(".totale-label").textContent = SM.compatta
        ? "Tot"
        : ctx.mesiIdx.length === ConfigMesi.elenco.length
          ? "Totale anno"
          : "Totale mesi scelti";
      ctx.table.querySelector(".th-mese").rowSpan = SM.compatta ? 1 : 2;
    };
    bottone.addEventListener("click", () => {
      SM.compatta = !SM.compatta;
      applica();
    });
    if (SM.compatta === undefined) SM.compatta = false;
    applica();
    const tutto = document.createElement("div");
    tutto.append(scelta, ctx.wrapper);
    return { valore: tutto };
  };

  // opz (facoltativo, arriva dai filtri della pagina):
  //   mesi  indici dei mesi da mostrare (default: tutti)
  //   min / max  km minimi e massimi per mese (fuori intervallo il mese non conta)
  // Totali e percentuali si calcolano solo su quello che si vede.
  SM.renderTable = (datasets, yearLabels, opz = {}) => {
    const ctx = {};
    ctx.datasets = datasets;
    ctx.yearLabels = yearLabels;
    ctx.opz = opz;
    mTabella.renderTableParte1(ctx);
    mTabella.renderTableParte2(ctx);
    const esito3 = mTabella.renderTableParte3(ctx);
    if (esito3) return esito3.valore;
  };
})(window.StoricoMensile);
