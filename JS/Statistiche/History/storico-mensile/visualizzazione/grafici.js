// ============================================================
// grafici.js — Riquadri dei grafici e impostazioni di Chart.js
// Dipendenze: Chart.js, js/utils.js, storico-mensile/tabella.js, comune/config-mesi.js
// Richiamato da Statistiche/History/storico-mensile.js
// ============================================================

window.StoricoMensile = window.StoricoMensile || {};

((SM) => {
  "use strict";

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

  // Linea: ogni numero sta sopra il suo punto, in un'etichetta del colore
  // dell'anno. Se due si toccano, quella piu' alta sale ancora.
  const numeriSuiPunti = {
    id: "numeriSuiPunti",
    beforeDatasetsDraw(chart) {
      chart.options.plugins.etichetteAnno.display = false;
    },
    afterDatasetsDraw(chart) {
      const { ctx } = chart;
      ctx.save();
      ctx.font = "bold 11px system-ui, sans-serif";
      ctx.textAlign = "center";
      ctx.textBaseline = "middle";
      chart.data.labels.forEach((_, mese) => {
        const punti = chart.data.datasets
          .map((ds, i) => ({ ds, i, valore: ds.data[mese] }))
          .filter((p) => p.valore && chart.isDatasetVisible(p.i))
          .map((p) => ({ ...p, punto: chart.getDatasetMeta(p.i).data[mese] }))
          .sort((a, b) => b.punto.y - a.punto.y);
        let libero = Infinity;
        punti.forEach(({ ds, valore, punto }) => {
          const y = Math.min(punto.y - 15, libero);
          libero = y - 16;
          const testo = formatNumber(valore);
          const w = ctx.measureText(testo).width + 8;
          ctx.fillStyle = ds.borderColor;
          ctx.fillRect(punto.x - w / 2, y - 7, w, 14);
          ctx.fillStyle = "#fff";
          ctx.strokeStyle = "rgba(0,0,0,.55)";
          ctx.lineWidth = 2;
          ctx.strokeText(testo, punto.x, y);
          ctx.fillText(testo, punto.x, y);
        });
      });
      ctx.restore();
    },
  };

  // Barre: numeri in verticale, bianchi col bordo scuro, leggibili su ogni colore
  const numeriSulleBarre = {
    id: "numeriSulleBarre",
    beforeDatasetsDraw(chart) {
      chart.options.plugins.etichetteAnno.display = false;
    },
    afterDatasetsDraw(chart) {
      const { ctx } = chart;
      ctx.save();
      ctx.font = "bold 12px system-ui, sans-serif";
      ctx.textBaseline = "middle";
      ctx.lineJoin = "round";
      ctx.lineWidth = 3;
      ctx.strokeStyle = "rgba(0,0,0,.8)";
      ctx.fillStyle = "#fff";
      chart.data.datasets.forEach((ds, i) => {
        if (!chart.isDatasetVisible(i)) return;
        chart.getDatasetMeta(i).data.forEach((barra, mese) => {
          const valore = ds.data[mese];
          if (!valore) return;
          const testo = formatNumber(valore);
          const w = ctx.measureText(testo).width;
          // dentro la barra in alto; se e' troppo bassa, appena sopra
          const dentro = barra.base - barra.y >= w + 10;
          ctx.save();
          ctx.translate(barra.x, dentro ? barra.y + 5 : barra.y - 5);
          ctx.rotate(-Math.PI / 2);
          ctx.textAlign = dentro ? "right" : "left";
          ctx.strokeText(testo, 0, 0);
          ctx.fillText(testo, 0, 0);
          ctx.restore();
        });
      });
      ctx.restore();
    },
  };

  // Riga della media col riquadro dopo la sua fine, fuori dal grafico: resta
  // fermo a destra mentre si scorre (come l'asse dei km a sinistra)
  const SPAZIO_MEDIA = 76;
  const mediaInFondo = {
    id: "mediaInFondo",
    afterDatasetsDraw(chart) {
      const corpo = chart.canvas.closest(".gs-corpo");
      if (!corpo) return;
      let riquadro = corpo.querySelector(".media-fissa");
      if (!riquadro) {
        riquadro = document.createElement("div");
        riquadro.className = "media-fissa";
        riquadro.style.cssText = `position:absolute;left:100%;width:${SPAZIO_MEDIA}px;box-sizing:border-box;padding:4px 0;transform:translateY(-50%);background:#12171d;color:#fff;border-radius:6px;font:700 11px/1.35 system-ui,sans-serif;text-align:center`;
        corpo.appendChild(riquadro);
      }
      const media = mPluginEtichetteAnno.calcolaMedia(chart);
      riquadro.hidden = media === null;
      if (media === null) return;
      const { ctx, chartArea: area } = chart;
      const y = chart.scales.y.getPixelForValue(media);
      riquadro.style.top = `${y}px`;
      riquadro.innerHTML = `Media<br>${formatNumber(media)} km`;
      ctx.save();
      ctx.beginPath();
      ctx.moveTo(area.left, y);
      // fino al bordo, cosi' la riga arriva al riquadro
      ctx.lineTo(chart.width, y);
      ctx.setLineDash([7, 5]);
      ctx.lineWidth = 2;
      ctx.strokeStyle = "#12171d";
      ctx.stroke();
      ctx.restore();
    },
  };

  // Barre o linea con tutti gli anni insieme
  const confronto = (tipo, datasets, mesi) => ({
    type: tipo,
    data: {
      labels: mesi,
      datasets: datasets.map((ds) => ({ ...ds, data: [...ds.data] })),
    },
    options: {
      maintainAspectRatio: false,
      // toccando un mese compaiono i km di tutti gli anni
      interaction: { mode: "index", intersect: false },
      scales: {
        // gennaio e dicembre non finiscono contro il bordo
        x: { offset: true },
        y: {
          beginAtZero: true,
          grace: "15%",
          ticks: { callback: (v) => `${formatNumber(v)} km` },
        },
      },
      plugins: {
        tooltip: {
          callbacks: {
            label: (c) => `${c.dataset.label}: ${formatNumber(c.parsed.y)} km`,
          },
        },
        etichetteAnno: { unita: "", forza: true },
        // la media la disegna mediaInFondo
        mediaGrafico: { display: false },
        // anni a sinistra: si vedono subito anche sul telefono
        legend: { align: "start" },
      },
    },
    plugins: [
      tipo === "line" ? numeriSuiPunti : numeriSulleBarre,
      mediaInFondo,
    ],
  });

  // Pagina completa: filtri, tabella e grafici. Ogni filtro ridisegna tutto
  // (totali, variazioni, percentuali, grafici) solo su quello che si vede.
  SM.renderCharts = (datasets, yearLabels) => {
    const graficiDiv = document.getElementById("Grafici");
    graficiDiv.innerHTML = "";

    const tabellaBox = document.createElement("div");
    const graficiBox = document.createElement("div");
    let grafici = [];

    const ridisegna = () => {
      const vista = SM.applicaFiltri(datasets, yearLabels, filtri.stato);
      filtri.elemento.aggiornaSintesi({
        anni: vista.yearLabels.length,
        mesi: vista.mesi.length,
        totale: vista.totale,
        riferimento: vista.riferimento,
      });
      tabellaBox.replaceChildren(
        SM.renderTable(vista.datasets, vista.yearLabels, {
          mesi: vista.mesi,
          min: vista.min,
          max: vista.max,
        }),
      );
      grafici.forEach((g) => g.destroy());
      mGraficoScorrevole.grafici.clear();
      graficiBox.replaceChildren();
      // stessa scala per tutti gli anni, cosi' le barre si confrontano
      const massimo = Math.max(0, ...vista.perGrafico.flatMap((ds) => ds.data));
      // telefono: barre orizzontali, i dodici mesi stanno tutti nello schermo
      const telefono = window.matchMedia("(max-width: 700px)").matches;
      // un grafico a barre e uno a linea, con tutti gli anni scelti
      grafici = [
        ["line", window.innerWidth <= 700 ? 700 : 1100, 700],
        ["bar", 1500, 460],
      ].map(([tipo, larghezza, altezza]) =>
        disegna(
          graficiBox,
          confronto(tipo, vista.perGrafico, vista.etichetteMesi),
          larghezza,
          altezza,
        ),
      );
    };

    const filtri = SM.creaFiltri(yearLabels, ridisegna);
    graficiDiv.append(filtri.elemento, tabellaBox, graficiBox);
    ridisegna();
  };
})(window.StoricoMensile);
