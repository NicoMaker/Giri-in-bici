// ============================================================
// grafico-scorrevole.js — Grafici larghi (.grafico-tutti-mesi):
//   • asse dei km fisso a sinistra mentre si scorre
//   • pulsanti sopra il grafico (non coprono i dati)
//   • frecce della tastiera, Inizio e Fine
//   • sul telefono si scorre col dito
// Va caricato dopo Chart.js.
// ============================================================
// (diviso nei file: grafico-scorrevole.js, plugin.js)

// Spazio condiviso fra le parti di grafico-scorrevole.js.
const mGraficoScorrevole = {};

(() => {
  "use strict";

  if (typeof Chart === "undefined") {
    mGraficoScorrevole.stop = true;
    return;
  }

  mGraficoScorrevole.grafici = new Map(); // riquadro -> pezzi

  mGraficoScorrevole.prepara = (riquadro) => {
    if (mGraficoScorrevole.grafici.has(riquadro))
      return mGraficoScorrevole.grafici.get(riquadro);
    const scorri = riquadro.querySelector(".grafico-tutti-mesi__scorri");
    if (!scorri) return null;
    const crea = (tag, classe, attributi = {}) => {
      const n = document.createElement(tag);
      n.className = classe;
      Object.entries(attributi).forEach(([k, v]) => n.setAttribute(k, v));
      return n;
    };
    const barra = crea("div", "gs-barra");
    const corpo = crea("div", "gs-corpo");
    const vista = crea("div", "gs-vista", {
      tabindex: "0",
      role: "region",
      "aria-label": "Grafico scorrevole: usa le frecce della tastiera",
    });
    const asse = crea("canvas", "gs-asse", { "aria-hidden": "true" });
    const intervallo = crea("span", "gs-intervallo", { "aria-live": "polite" });

    const passo = () => Math.max(120, vista.clientWidth * 0.7);
    const vai = (left) => vista.scrollTo({ left, behavior: "smooth" });
    const bottone = (testo, nome, azione) => {
      const b = crea("button", "gs-freccia", {
        type: "button",
        "aria-label": nome,
        title: nome,
      });
      b.textContent = testo;
      b.addEventListener("click", azione);
      return b;
    };
    const inizio = bottone("⏮", "Vai all'inizio", () => vai(0));
    const indietro = bottone("◀", "Scorri indietro", () =>
      vai(vista.scrollLeft - passo()),
    );
    const avanti = bottone("▶", "Scorri avanti", () =>
      vai(vista.scrollLeft + passo()),
    );
    const fine = bottone("⏭", "Vai alla fine", () => vai(vista.scrollWidth));
    barra.append(inizio, indietro, intervallo, avanti, fine);

    scorri.replaceWith(corpo);
    vista.append(scorri);
    corpo.append(vista, asse);
    riquadro.prepend(barra);

    const pezzi = {
      riquadro,
      vista,
      asse,
      intervallo,
      chart: null,
      frecce: { inizio, indietro, avanti, fine },
    };
    let attesa = false;
    vista.addEventListener(
      "scroll",
      () => {
        if (attesa) return;
        attesa = true;
        requestAnimationFrame(() => {
          attesa = false;
          if (pezzi.chart && pezzi.chart.canvas) pezzi.chart.draw();
        });
      },
      { passive: true },
    );
    mGraficoScorrevole.grafici.set(riquadro, pezzi);
    return pezzi;
  };

  // Copia la colonna dell'asse Y (numeri e titolo) in un canvas che non scorre.
  mGraficoScorrevole.disegnaAsse = ({ asse, riquadro }, chart) => {
    const area = chart.chartArea;
    if (!area) return;
    const rapporto = chart.canvas.width / chart.width;
    const larghezza = Math.ceil(area.left);
    const altezza = Math.ceil(chart.height);
    asse.width = Math.round(larghezza * rapporto);
    asse.height = Math.round(altezza * rapporto);
    asse.style.width = `${larghezza}px`;
    asse.style.height = `${altezza}px`;
    const ctx = asse.getContext("2d");
    const stile = getComputedStyle(riquadro);
    ctx.fillStyle =
      stile.getPropertyValue("--chart-surface").trim() || "#ffffff";
    ctx.fillRect(0, 0, asse.width, asse.height);
    // solo la parte dei numeri: sotto resta vuoto, senza pezzi di mesi
    const fin = Math.round((area.bottom + 8) * rapporto);
    ctx.drawImage(chart.canvas, 0, 0, asse.width, fin, 0, 0, asse.width, fin);
  };

  mGraficoScorrevole.aggiornaBarra = (p, chart) => {
    const { vista, frecce, intervallo } = p;
    const massimo = vista.scrollWidth - vista.clientWidth - 1;
    frecce.inizio.disabled = frecce.indietro.disabled = vista.scrollLeft <= 0;
    frecce.avanti.disabled = frecce.fine.disabled = vista.scrollLeft >= massimo;
    const x = chart.scales.x;
    const nomi = chart.data.labels || [];
    if (!x || !nomi.length) {
      intervallo.textContent = "Nessun dato";
      return;
    }
    const sinistra = vista.scrollLeft + chart.chartArea.left;
    const destra = vista.scrollLeft + vista.clientWidth;
    const visibili = nomi.filter((_, i) => {
      const px = x.getPixelForValue(i);
      return px >= sinistra - 2 && px <= destra + 2;
    });
    if (visibili.length)
      intervallo.textContent = `${visibili[0]} – ${visibili[visibili.length - 1]}`;
  };
})();
