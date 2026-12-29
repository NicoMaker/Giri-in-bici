// ============================================================
// riepilogo.js — Riquadro con i totali della stagione
// Richiamato da js/periodi_stagione.js
// ============================================================

const renderSeasonSummary = (season, totale, totalePeriodi, totalRaces) => {
  const avgseason = formatNumber(totalePeriodi ? totale / totalePeriodi : 0);
  const avgcorsa = formatNumber(totalRaces ? totale / totalRaces : 0);
  const formattedTotalRaces = formatItalianNumber(totalRaces);

  document.getElementById("totale").innerHTML = `
    <div class="colore">
      <p class="misuracolore">Totale km percorsi in ${season} ${formatItalianNumber(totale)} <img src="/Img/Icons/Interfaccia/traguardo.png"></p>
      <p class="misuracolore">km medi per giro in ${season} ${avgcorsa}</p>
      <p class="misuracolore">Media km per periodo ${avgseason}</p>
      <p class="misuracolore">Totale corse ${formattedTotalRaces}</p>
      <p class="misuracolore">Corse medie per periodo ${formatNumber(totalRaces / totalePeriodi)}</p>
      <hr style="margin: 10px 0; border-color: rgba(255,255,255,0.3);">
      <p class="misuracolore">Totale periodi: ${formatItalianNumber(totalePeriodi)}</p>
    </div>
  `;
};
