// ============================================================
// tabella.js — Tabella dei mesi
// Richiamato da Statistiche/Js/anni.js
// ============================================================

const renderDataTable = (mesi, chilometri, percentuali) => {
  document.getElementById("mesi").innerHTML = `
    <thead>
    <tr class="grassetto">
      <th>Mese</th>
      <th>Distanza (km) <img src="/Img/Icons/Interfaccia/traguardo.png" alt="traguardo"></th>
      <th>Percentuale sull'anno</th>
    </tr>
    </thead>
    <tbody>
    ${mesi
      .map(
        (mese, index) => `
      <tr>
        <td>${mese}</td>
        <td>${formatItalianNumber(chilometri[index])}</td>
        <td>${percentuali[index]} %</td>
      </tr>`,
      )
      .join("")}
    </tbody>
  `;
};
