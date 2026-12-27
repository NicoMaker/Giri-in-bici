// ============================================================
// colpo-docchio.js — Tutti i km in una sola tabella: mesi per righe,
// anni per colonne. Sta senza scorrere anche sul telefono.
// ============================================================

window.GraficoTotale = window.GraficoTotale || {};

((GT) => {
  "use strict";
  let vista = "colpo";
  let box = null;

  GT.disegnaColpoDocchio = (tabella, mesi, chilometri, anni, tutti) => {
    if (!tabella) return;
    const contenitore = tabella.closest(".table-wrap") || tabella;
    if (!box) {
      box = document.createElement("div");
      box.innerHTML = `
        <div class="colpo-scelta" role="group" aria-label="Come mostrare la tabella">
          <button type="button" data-vista="colpo">A colpo d'occhio</button>
          <button type="button" data-vista="elenco">Elenco mese per mese</button>
        </div>
        <div class="table-wrap colpo"></div>`;
      contenitore.before(box);
      box.addEventListener("click", (e) => {
        const b = e.target.closest("[data-vista]");
        if (!b) return;
        vista = b.dataset.vista;
        mostra(contenitore);
      });
    }

    const colonne = [...new Set(anni.map(String))];
    const righe = ConfigMesi.elenco.filter((m) => mesi.includes(m));
    const km = new Map(
      mesi.map((m, i) => [`${m}|${anni[i]}`, chilometri[i] || 0]),
    );
    const massimo = Math.max(1, ...chilometri);
    // il confronto usa tutti i dati, anche se l'anno prima è nascosto dai filtri
    const storia = new Map(
      tutti.mesi.map((m, i) => [`${m}|${tutti.anni[i]}`, tutti.km[i] || 0]),
    );
    const prima = (m, a) => storia.get(`${m}|${Number(a) - 1}`);
    const somma = (lista) => lista.reduce((a, k) => a + (km.get(k) || 0), 0);
    const cella = (m, a) => {
      const chiave = `${m}|${a}`;
      if (!km.has(chiave)) return "<td>–</td>";
      const v = km.get(chiave);
      const forza = Math.round((v / massimo) * 45);
      return `<td style="background:color-mix(in srgb, var(--a1) ${forza}%, transparent)">${formatNumber(v)}${GT.testoVariazione(GT.variazione(v, prima(m, a)), true)}</td>`;
    };
    const totale = (a) => {
      const ora = somma(righe.map((m) => `${m}|${a}`));
      const precedenti = righe
        .map((m) => prima(m, a))
        .filter((v) => v !== undefined);
      const p = precedenti.length
        ? GT.variazione(
            ora,
            precedenti.reduce((x, y) => x + y, 0),
          )
        : null;
      return `<td>${formatNumber(ora)}${GT.testoVariazione(p, true)}</td>`;
    };
    box.querySelector(".colpo").innerHTML = righe.length
      ? `<table data-senza-ricerca class="colpo-tabella">
          <thead><tr><th>km</th>${colonne.map((a) => `<th><span class="colpo-secolo">${a.slice(0, 2)}</span>${a.slice(2)}</th>`).join("")}</tr></thead>
          <tbody>${righe
            .map(
              (m) =>
                `<tr><th scope="row" title="${m}">${m.slice(0, 3)}</th>${colonne.map((a) => cella(m, a)).join("")}</tr>`,
            )
            .join("")}</tbody>
          <tfoot><tr><th scope="row">Tot</th>${colonne.map(totale).join("")}</tr></tfoot>
        </table>
        <p class="colpo-nota">La percentuale sotto i km è il confronto con lo stesso mese dell'anno prima.</p>`
      : '<p class="colpo-vuoto">Nessun mese con questi filtri.</p>';
    mostra(contenitore);
  };

  function mostra(elenco) {
    box.querySelector(".colpo").hidden = vista !== "colpo";
    elenco.hidden = vista !== "elenco";
    box
      .querySelectorAll("[data-vista]")
      .forEach((b) =>
        b.setAttribute("aria-pressed", String(b.dataset.vista === vista)),
      );
  }
})(window.GraficoTotale);
