// ============================================================
// schede.js — Schede degli anni, due per pagina, con avanti e indietro
// Dipendenze: js/utils.js (formatItalianNumber, formatNumber)
// Richiamato da Statistiche/statistiche-generali.js
// ============================================================

window.StatGenerali = window.StatGenerali || {};

((SG) => {
  "use strict";

  SG.renderStampa = (statistics, avgValues, itemsPerPage, currentPage) => {
    const lastPage = Math.ceil(statistics.length / itemsPerPage);
    if (currentPage > lastPage) currentPage = 1;
    localStorage.setItem("page_statistiche", currentPage);

    const startIndex = (currentPage - 1) * itemsPerPage;
    const currentStatistics = statistics.slice(
      startIndex,
      startIndex + itemsPerPage,
    );
    const isOdd = currentStatistics.length === 1;

    const stampaElement = document.getElementById("stampa");
    if (stampaElement) {
      stampaElement.innerHTML = `
        ${Variazioni.legenda("(% calcolata rispetto all'anno precedente)")}
        <div class="${isOdd ? "container odd-items" : "container"}">
          ${currentStatistics
            .map((entry, index) => {
              const globalIndex = startIndex + index;
              const prevEntry =
                globalIndex > 0 ? statistics[globalIndex - 1] : null;
              const percKm = prevEntry
                ? Variazioni.calcVariazione(entry.km, prevEntry.km)
                : null;
              const percCorse = prevEntry
                ? Variazioni.calcVariazione(
                    entry.numberOfRaces,
                    prevEntry.numberOfRaces,
                  )
                : null;
              const kmMediCorsa = entry.km / entry.numberOfRaces;
              const percKmMediCorsa =
                prevEntry && prevEntry.numberOfRaces
                  ? Variazioni.calcVariazione(
                      kmMediCorsa,
                      prevEntry.km / prevEntry.numberOfRaces,
                    )
                  : null;

              const mesiAnno = Object.keys(entry.monthlyData || {}).length;
              const kmMediMese = mesiAnno > 0 ? entry.km / mesiAnno : 0;
              const mesiPrev = prevEntry
                ? Object.keys(prevEntry.monthlyData || {}).length
                : 0;
              const percKmMediMese =
                prevEntry && mesiPrev > 0
                  ? Variazioni.calcVariazione(
                      kmMediMese,
                      prevEntry.km / mesiPrev,
                    )
                  : null;

              return `
            <div class="Statistiche">
              <a href="Statistiche/Anni/${entry.year}.html">
                <img class="immaginestagione" src="/Img/Icons/Menu/Statistiche.png">
                <p class="titoli">Statistiche ${entry.year}</p>
                <p class="misuracolore">km totali ${formatItalianNumber(entry.km)} <img src="/Img/Icons/Interfaccia/traguardo.png">
                  ${Variazioni.badgeVariazione(percKm, "vs anno prec.")}
                </p>
                <p class="misuracolore">Percentuale periodo ${avgValues[globalIndex]} %</p>
                <p class="misuracolore">Totale corse ${formatItalianNumber(entry.numberOfRaces)}
                  ${Variazioni.badgeVariazione(percCorse, "vs anno prec.")}
                </p>
                <p class="misuracolore">km medi per corsa ${formatNumber(kmMediCorsa)}
                  ${Variazioni.badgeVariazione(percKmMediCorsa, "vs anno prec.")}
                </p>
                <p class="misuracolore">km medi per mese ${formatNumber(kmMediMese)}
                  ${Variazioni.badgeVariazione(percKmMediMese, "vs anno prec.")}
                </p>
                <span class="colore__vai-a">Vai alle statistiche <span class="freccia" aria-hidden="true">→</span></span>
              </a>
            </div>
          `;
            })
            .join("")}
        </div>`;
    }

    const pagination = document.getElementById("pagination");
    if (pagination) {
      pagination.innerHTML = `
        <button id="prev"><span class="material-icons">arrow_back</span></button>
        <span id="page-indicator">Dati Statistiche: <br/> Anni ${currentPage} di ${lastPage}</span>
        <button id="next"><span class="material-icons">arrow_forward</span></button>
      `;
      document.getElementById("prev")?.addEventListener("click", () => {
        SG.renderStampa(
          statistics,
          avgValues,
          itemsPerPage,
          currentPage === 1 ? lastPage : currentPage - 1,
        );
      });
      document.getElementById("next")?.addEventListener("click", () => {
        SG.renderStampa(
          statistics,
          avgValues,
          itemsPerPage,
          currentPage === lastPage ? 1 : currentPage + 1,
        );
      });
    }
  };
})(window.StatGenerali);
