// ============================================================
// plugin-etichette-anno.js — Scrive l'anno (o il testo scelto) DENTRO i grafici
//
// Prima gli anni si capivano solo dal colore: ora il testo compare
// anche sopra la fetta, la barra o il punto, così il grafico si legge
// senza guardare la legenda.
//
// Come si usa (nel dataset di Chart.js):
//   etichetteTesto: ["2024", "2025", ...]  un testo per ogni fetta/barra/punto
//   etichettaSerie: "2025"                 un solo testo per tutta la serie
//                                          (linea: sull'ultimo punto;
//                                           barre: dentro ogni barra)
//
//   testoRuotato: true                     testo sempre in verticale dentro la barra
//   mostraValore: true                     km sopra ogni barra, solo dove c'è spazio
//
// Per spegnerlo in un grafico:  options.plugins.etichetteAnno.display = false
//
// Dipendenze: Chart.js (caricato prima di questo file)
// ============================================================

(() => {
  "use strict";
  if (typeof Chart === "undefined") return;

  // Colore del testo leggibile sopra uno sfondo qualsiasi (hex, rgb, nome CSS).
  const coloreTesto = (sfondo, predefinito) => {
    try {
      const c = document.createElement("canvas").getContext("2d");
      c.fillStyle = "#000";
      c.fillStyle = String(sfondo);
      const v = c.fillStyle; // il browser lo riscrive come #rrggbb o rgba(...)
      let r,
        g,
        b,
        a = 1;
      if (v.startsWith("#")) {
        r = parseInt(v.slice(1, 3), 16);
        g = parseInt(v.slice(3, 5), 16);
        b = parseInt(v.slice(5, 7), 16);
      } else {
        const m = v.match(/[\d.]+/g);
        if (!m) return predefinito;
        [r, g, b] = m.map(Number);
        if (m.length > 3) a = Number(m[3]);
      }
      if (a < 0.4) return predefinito; // sfondo quasi trasparente: vale il colore del grafico
      return 0.299 * r + 0.587 * g + 0.114 * b > 150 ? "#111" : "#fff";
    } catch {
      return predefinito;
    }
  };

  // Un valore per elemento: se l'array dei colori e' piu' corto si riparte da capo.
  const perIndice = (valore, i) =>
    Array.isArray(valore) ? valore[i % valore.length] : valore;

  const testoDi = (ds, i) => {
    if (Array.isArray(ds.etichetteTesto)) {
      const t = ds.etichetteTesto[i];
      return t === undefined || t === null ? "" : String(t);
    }
    return ds.etichettaSerie ? String(ds.etichettaSerie) : "";
  };

  const dimensioneFont = (chart, max = 13, min = 9) =>
    Math.max(min, Math.min(max, Math.round(chart.width / 38)));

  // ---------- ciambella / torta ----------
  const disegnaArchi = (chart, ctx, ds, meta, font) => {
    meta.data.forEach((arco, i) => {
      const testo = testoDi(ds, i);
      if (!testo || arco.hidden) return;
      const props = arco.getProps(
        ["x", "y", "startAngle", "endAngle", "innerRadius", "outerRadius"],
        true,
      );
      const ampiezza = props.endAngle - props.startAngle;
      if (!(ampiezza > 0)) return;
      const raggio = (props.innerRadius + props.outerRadius) / 2;
      const spessore = props.outerRadius - props.innerRadius;
      const larghezza = ctx.measureText(testo).width;
      // la fetta deve avere spazio per il testo (corda e spessore)
      const corda = 2 * raggio * Math.sin(Math.min(ampiezza, Math.PI) / 2);
      if (Math.max(corda, spessore) < Math.min(larghezza, font * 2.2)) return;
      if (corda < font + 2) return;
      const angolo = (props.startAngle + props.endAngle) / 2;
      const x = props.x + Math.cos(angolo) * raggio;
      const y = props.y + Math.sin(angolo) * raggio;
      ctx.fillStyle = coloreTesto(perIndice(ds.backgroundColor, i), "#111");
      ctx.fillText(testo, x, y);
    });
  };

  // ---------- barre ----------
  const disegnaBarre = (chart, ctx, ds, meta, font, area) => {
    const colorePagina = Chart.defaults.color || "#222";
    meta.data.forEach((barra, i) => {
      const testo = testoDi(ds, i);
      const valore = ds.data[i];
      if (!testo || valore === null || valore === undefined || valore === 0)
        return;
      const p = barra.getProps(["x", "y", "base", "width", "height"], true);
      const orizzontale = chart.options.indexAxis === "y";
      const lunghezza = orizzontale
        ? Math.abs(p.x - p.base)
        : Math.abs(p.base - p.y);
      const spessore = orizzontale ? p.height : p.width;
      if (!(lunghezza > 0) || spessore < 8) return;
      const f = Math.max(8, Math.min(font, Math.floor(spessore - 2)));
      ctx.font = `700 ${f}px ${Chart.defaults.font.family}`;
      const larghezza = ctx.measureText(testo).width;
      const sfondo = perIndice(ds.backgroundColor, i);

      if (orizzontale) {
        const dentro = lunghezza >= larghezza + 8;
        const cx = dentro
          ? (p.x + p.base) / 2
          : Math.max(p.x, p.base) + larghezza / 2 + 4;
        ctx.fillStyle = dentro ? coloreTesto(sfondo, "#111") : colorePagina;
        ctx.fillText(testo, cx, p.y);
        return;
      }

      // barra verticale: testo orizzontale se ci sta, altrimenti ruotato
      const centroY = (p.y + p.base) / 2;
      ctx.save();
      if (!ds.testoRuotato && spessore >= larghezza + 6 && lunghezza >= f + 6) {
        ctx.fillStyle = coloreTesto(sfondo, "#111");
        ctx.fillText(testo, p.x, centroY);
      } else if (lunghezza >= larghezza + 8) {
        ctx.translate(p.x, centroY);
        ctx.rotate(-Math.PI / 2);
        ctx.fillStyle = coloreTesto(sfondo, "#111");
        ctx.fillText(testo, 0, 0);
      } else if (!ds.mostraValore) {
        // barra bassa: scrivo sopra la barra (se c'e' posto nel grafico)
        const sopra = Math.min(p.y, p.base) - larghezza / 2 - 4;
        if (sopra - larghezza / 2 >= area.top - 2) {
          ctx.translate(p.x, sopra);
          ctx.rotate(-Math.PI / 2);
          ctx.fillStyle = colorePagina;
          ctx.fillText(testo, 0, 0);
        }
      }
      ctx.restore();
    });
  };

  // ---------- km sopra le barre (solo dove c'e' spazio) ----------
  const disegnaValoriBarre = (chart, ctx, ds, meta, font, area) => {
    const colorePagina = Chart.defaults.color || "#222";
    const n = meta.data.length;
    const banda = n ? (area.right - area.left) / n : 0;
    meta.data.forEach((barra, i) => {
      const v = ds.data[i];
      if (v === null || v === undefined || v === 0) return;
      const p = barra.getProps(["x", "y", "base"], true);
      const testo = Number(v).toLocaleString("it-IT", {
        maximumFractionDigits: 1,
      });
      let f = font;
      ctx.font = `700 ${f}px ${Chart.defaults.font.family}`;
      while (f > 9 && ctx.measureText(testo).width > banda - 4) {
        f -= 1;
        ctx.font = `700 ${f}px ${Chart.defaults.font.family}`;
      }
      if (ctx.measureText(testo).width > banda - 4) return; // niente spazio
      const y = Math.min(p.y, p.base) - f / 2 - 3;
      if (y - f / 2 < area.top - 4) return; // barra piu' alta del grafico
      ctx.fillStyle = colorePagina;
      ctx.fillText(testo, p.x, y);
    });
  };

  // ---------- linee e punti ----------
  const disegnaPunti = (chart, ctx, ds, meta, font, area) => {
    const colorePagina = Chart.defaults.color || "#222";
    const colore =
      (typeof ds.borderColor === "string" && ds.borderColor) || colorePagina;
    const punti = meta.data
      .map((punto, i) => ({ punto, i, v: ds.data[i] }))
      .filter((q) => q.v !== null && q.v !== undefined && !q.punto.skip);
    if (!punti.length) return;

    // un solo testo per tutta la linea: lo scrivo sull'ultimo punto
    if (!Array.isArray(ds.etichetteTesto)) {
      const testo = testoDi(ds, 0);
      if (!testo) return;
      const ultimo = punti[punti.length - 1].punto;
      const larghezza = ctx.measureText(testo).width;
      let x = ultimo.x;
      x = Math.min(
        Math.max(x, area.left + larghezza / 2),
        area.right - larghezza / 2,
      );
      const y = Math.max(ultimo.y - font - 2, area.top + font / 2);
      ctx.lineWidth = 3;
      ctx.strokeStyle = "rgba(255,255,255,.85)";
      ctx.strokeText(testo, x, y);
      ctx.fillStyle = colore === "transparent" ? colorePagina : colore;
      ctx.fillText(testo, x, y);
      return;
    }

    // un testo per punto: salto quelli che si sovrapporrebbero
    let finoA = -Infinity;
    for (const { punto, i } of punti) {
      const testo = testoDi(ds, i);
      if (!testo) continue;
      const larghezza = ctx.measureText(testo).width;
      const sinistra = punto.x - larghezza / 2;
      if (sinistra < finoA + 4) continue;
      const x = Math.min(
        Math.max(punto.x, area.left + larghezza / 2),
        area.right - larghezza / 2,
      );
      const y = Math.max(punto.y - font - 4, area.top + font / 2);
      ctx.lineWidth = 3;
      ctx.strokeStyle = "rgba(255,255,255,.85)";
      ctx.strokeText(testo, x, y);
      ctx.fillStyle = colorePagina;
      ctx.fillText(testo, x, y);
      finoA = x + larghezza / 2;
    }
  };

  Chart.register({
    id: "etichetteAnno",
    afterDatasetsDraw(chart, _args, opzioni) {
      if (opzioni && opzioni.display === false) return;
      const area = chart.chartArea;
      if (!area) return;
      const font = (opzioni && opzioni.size) || dimensioneFont(chart);
      const ctx = chart.ctx;

      chart.data.datasets.forEach((ds, indice) => {
        if (
          !ds ||
          (!ds.etichetteTesto && !ds.etichettaSerie && !ds.mostraValore)
        )
          return;
        if (!chart.isDatasetVisible(indice)) return;
        const meta = chart.getDatasetMeta(indice);
        if (!meta || !meta.data || meta.hidden) return;

        ctx.save();
        ctx.font = `700 ${font}px ${Chart.defaults.font.family}`;
        ctx.textAlign = "center";
        ctx.textBaseline = "middle";
        // il testo non esce mai dall'area del grafico
        ctx.beginPath();
        ctx.rect(0, 0, chart.width, chart.height);
        ctx.clip();
        try {
          if (meta.type === "doughnut" || meta.type === "pie")
            disegnaArchi(chart, ctx, ds, meta, font);
          else if (meta.type === "bar") {
            if (ds.etichetteTesto || ds.etichettaSerie)
              disegnaBarre(chart, ctx, ds, meta, font, area);
            if (ds.mostraValore)
              disegnaValoriBarre(chart, ctx, ds, meta, font, area);
          } else if (meta.type === "line")
            disegnaPunti(chart, ctx, ds, meta, font, area);
        } catch (errore) {
          console.warn("etichetteAnno:", errore);
        }
        ctx.restore();
      });
    },
  });
})();
