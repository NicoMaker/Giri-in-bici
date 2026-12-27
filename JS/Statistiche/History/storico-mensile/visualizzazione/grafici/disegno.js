// Riquadro scorrevole di un grafico
window.StoricoMensile = window.StoricoMensile || {};

((SM) => {
  "use strict";

  const SPAZIO_MEDIA = 76;
  SM.SPAZIO_MEDIA = SPAZIO_MEDIA;

  // Grafico scorrevole come in Statistiche Totali: asse dei km fermo e barra
  // sotto con le frecce (grafico-scorrevole + scorrimento-visibile)
  const disegna = (box, config, larghezza, altezza) => {
    const riquadro = document.createElement("div");
    riquadro.className = "grafico grafico-tutti-mesi";
    // altezza fissa al disegno: la barra sotto non schiaccia il grafico
    riquadro.style.height = "auto";
    riquadro.style.minHeight = "0";
    const scorri = document.createElement("div");
    scorri.className = "grafico-tutti-mesi__scorri";
    scorri.style.height = `${altezza}px`;
    const canvas = document.createElement("canvas");
    scorri.appendChild(canvas);
    riquadro.appendChild(scorri);
    box.appendChild(riquadro);
    scorri.style.setProperty(
      "--larghezza-mesi",
      `${Math.max(larghezza, riquadro.clientWidth - SPAZIO_MEDIA)}px`,
    );
    mGraficoScorrevole.prepara(riquadro);
    // colonna libera a destra per il riquadro della media
    riquadro.querySelector(".gs-corpo").style.marginRight = `${SPAZIO_MEDIA}px`;
    return new Chart(canvas, config);
  };

  SM.disegnaGrafico = disegna;
})(window.StoricoMensile);
