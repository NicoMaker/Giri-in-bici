// ============================================================
// plugin-etichette-anno.js — Numeri e media dentro i grafici
//
// Cosa si vede:
//   Barre      solo i km (dentro o sopra la barra, in verticale se stretta)
//   Linee      solo i km (sopra il punto, o sotto se sopra non c'e' posto)
//   Ciambella  nome dentro la fetta, km sotto il nome
//   Media      riga tratteggiata su ogni grafico a barre e a linea, con il
//              valore scritto in fondo alla riga, dove non ci sono dati
//
// Mesi e anni NON si riscrivono sopra barre e punti: ci sono gia'
// sull'asse in basso e nella legenda.
//
// Numeri scritti come in tutto il sito: 1.000 con il punto, decimali
// a due cifre solo se diversi da ,00.
//
// Se i numeri di un grafico a barre o a linea sono troppi per leggerli
// bene (si toccherebbero), spariscono TUTTI da quel grafico: il valore
// resta nel riquadro che compare toccando barra o punto. Prima di
// toglierli si prova a farli stare senza "km".
//
// Come si usa (nel dataset di Chart.js):
//   etichetteTesto: ["Estate", ...]  nome di ogni fetta (solo ciambella)
//   mostraValore: false              spegne i km su quel dataset
//   zeroSenzaDati: true              gli zeri sono mesi senza dati: fuori dalla media
//
//   options.plugins.etichetteAnno.unita = ""     toglie "km" accanto ai numeri (di default c'e')
//
// Per spegnerlo in un grafico:  options.plugins.etichetteAnno.display = false
// Per spegnere la media:        options.plugins.mediaGrafico.display = false
//
// Dipendenze: Chart.js (caricato prima di questo file)
//             js/core/formattazione-numeri.js (formatNumber)
// ============================================================

(() => {
  "use strict";
  if (typeof Chart === "undefined") return;

  // Un po' di aria sopra la barra/punto piu' alto, cosi' i km ci stanno
  // sempre (lo zero resta fisso: beginAtZero non viene toccato).
  try {
    const lineare = Chart.defaults.scales && Chart.defaults.scales.linear;
    if (lineare && !lineare.grace) lineare.grace = "18%";
  } catch {
    /* versione di Chart.js senza grace: i km restano comunque leggibili */
  }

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
    const t = Array.isArray(ds.etichetteTesto) ? ds.etichetteTesto[i] : "";
    return t === undefined || t === null ? "" : String(t);
  };

  // unita' scritta accanto ai numeri (es. " km"): arriva da
  // options.plugins.etichetteAnno.unita e vale per il grafico che si sta disegnando.
  let unitaCorrente = "";
  // 1.000 con il punto; due decimali solo se diversi da ,00
  const formatoNumero = (v) =>
    typeof window.formatNumber === "function"
      ? window.formatNumber(Number(v))
      : new Intl.NumberFormat("it-IT", {
          maximumFractionDigits: 2,
          useGrouping: "always",
        }).format(v);
  const formatoKm = (v) => formatoNumero(v) + unitaCorrente;

  const dimensioneFont = (chart, max = 13, min = 9) =>
    Math.max(min, Math.min(max, Math.round(chart.width / 38)));

  const impostaFont = (ctx, f) => {
    ctx.font = `700 ${f}px ${Chart.defaults.font.family}`;
  };

  // ---------- spazio occupato: evita che due scritte si sovrappongano ----------
  const rettangolo = (cx, cy, w, h) => ({
    l: cx - w / 2 - 1,
    r: cx + w / 2 + 1,
    t: cy - h / 2 - 1,
    b: cy + h / 2 + 1,
  });
  const sovrappone = (occupati, q) =>
    occupati.some((o) => q.l < o.r && q.r > o.l && q.t < o.b && q.b > o.t);

  // Scrive un testo (con un contorno chiaro/scuro per leggerlo sopra le linee).
  const scrivi = (ctx, testo, x, y, colore, alone, ruotato) => {
    ctx.save();
    ctx.translate(x, y);
    if (ruotato) ctx.rotate(-Math.PI / 2);
    if (alone) {
      ctx.lineWidth = 3;
      ctx.lineJoin = "round";
      ctx.strokeStyle = alone;
      ctx.strokeText(testo, 0, 0);
    }
    ctx.fillStyle = colore;
    ctx.fillText(testo, 0, 0);
    ctx.restore();
  };

  // ---------- ciambella / torta: nome + km dentro la fetta ----------
  const disegnaArchi = (chart, ctx, ds, meta, font) => {
    const conKm = ds.mostraValore !== false;
    meta.data.forEach((arco, i) => {
      if (arco.hidden) return;
      const testo = testoDi(ds, i);
      const v = ds.data[i];
      const km = conKm && v ? formatoKm(v) : "";
      if (!testo && !km) return;
      const props = arco.getProps(
        ["x", "y", "startAngle", "endAngle", "innerRadius", "outerRadius"],
        true,
      );
      const ampiezza = props.endAngle - props.startAngle;
      if (!(ampiezza > 0)) return;
      const raggio = (props.innerRadius + props.outerRadius) / 2;
      const spessore = props.outerRadius - props.innerRadius;
      const corda = 2 * raggio * Math.sin(Math.min(ampiezza, Math.PI) / 2);
      const angolo = (props.startAngle + props.endAngle) / 2;
      const x = props.x + Math.cos(angolo) * raggio;
      const y = props.y + Math.sin(angolo) * raggio;

      impostaFont(ctx, font);
      const larghezzaNome = testo ? ctx.measureText(testo).width : 0;
      const larghezzaKm = km ? ctx.measureText(km).width : 0;
      const ci = (larghezza) =>
        Math.max(corda, spessore) >= Math.min(larghezza, font * 2.2);

      ctx.fillStyle = coloreTesto(perIndice(ds.backgroundColor, i), "#111");
      // i km stanno SEMPRE dentro la fetta: nome + km su due righe, riducendo
      // il font (fino a 7px) se la fetta e' piccola; se nemmeno cosi' ci
      // stanno entrambi, restano i km (anche a font piccolo).
      if (km) {
        const entra = (f, righe, nomeSi) => {
          impostaFont(ctx, f);
          const w = Math.max(
            ctx.measureText(km).width,
            nomeSi ? ctx.measureText(testo).width : 0,
          );
          return (
            corda >= righe * f + 2 &&
            Math.max(corda, spessore) >= Math.min(w, f * 2.2)
          );
        };
        if (testo) {
          for (let f = font; f >= 7; f--) {
            if (!entra(f, 2, true)) continue;
            impostaFont(ctx, f);
            ctx.fillText(testo, x, y - f * 0.6);
            ctx.fillText(km, x, y + f * 0.6);
            return;
          }
        }
        let f = font;
        while (f > 6 && !entra(f, 1, false)) f--;
        impostaFont(ctx, f);
        ctx.fillText(km, x, y);
        return;
      }
      // senza km: solo il nome, come prima
      if (testo && ci(larghezzaNome) && corda >= font + 2)
        ctx.fillText(testo, x, y);
    });
  };

  // ---------- barre e linee: dove va ogni numero ----------
  const valido = (v) => v !== null && v !== undefined && Number.isFinite(+v);

  const serieCartesiane = (chart) =>
    chart.data.datasets
      .map((ds, k) => ({ ds, meta: chart.getDatasetMeta(k), k }))
      .filter(
        (s) =>
          chart.isDatasetVisible(s.k) &&
          (s.meta.type === "bar" || s.meta.type === "line"),
      );

  const taglia = (y, alto, yMedia) =>
    yMedia !== null && Math.abs(y - yMedia) < alto / 2 + 2;

  // Barra: dentro in alto, sopra, oppure in verticale se e' stretta.
  const postoBarra = (chart, barra, testo, font, banda, st) => {
    const p = barra.getProps(["x", "y", "base", "width", "height"], true);
    const w = st.ctx.measureText(testo).width;
    if (chart.options.indexAxis === "y")
      return { x: Math.max(p.x, p.base) + w / 2 + 4, y: p.y, w, h: font };
    const cima = Math.min(p.y, p.base);
    const lunghezza = Math.abs(p.base - p.y);
    // tutti i numeri di un grafico stanno nello stesso verso
    const ruotato = st.verticale;
    if (ruotato ? p.width < font || banda < font + 1 : w > banda - 2)
      return null;
    const largo = ruotato ? font : w;
    const alto = ruotato ? w : font;
    const dentro =
      p.width >= largo + (ruotato ? 0 : 4) && lunghezza >= alto + 8;
    let y = dentro ? cima + alto / 2 + 4 : cima - alto / 2 - 3;
    if (taglia(y, alto, st.yMedia)) {
      const sotto = st.yMedia + alto / 2 + 4;
      if (dentro && sotto + alto / 2 + 2 <= Math.max(p.y, p.base)) y = sotto;
      else if (!dentro) y = st.yMedia - alto / 2 - 4;
    }
    y = Math.max(y, alto / 2);
    return { x: p.x, y, w: largo, h: alto, ruotato, dentro };
  };

  // Punto: sopra; se li' c'e' gia' una scritta, sotto.
  const postoPunto = (punto, testo, font, st, occupati) => {
    const { area, yMedia, ctx } = st;
    const w = ctx.measureText(testo).width;
    const x = Math.min(
      Math.max(punto.x, area.left + w / 2),
      area.right - w / 2,
    );
    const r = (punto.options && Number(punto.options.radius)) || 4;
    let sopra = punto.y - r - font / 2 - 3;
    if (taglia(sopra, font, yMedia)) sopra = yMedia - font / 2 - 4;
    let sotto = punto.y + r + font / 2 + 3;
    if (taglia(sotto, font, yMedia)) sotto = yMedia + font / 2 + 4;
    for (const y of [sopra, sotto]) {
      if (y - font / 2 < 1 || y + font / 2 > area.bottom) continue;
      if (!sovrappone(occupati, rettangolo(x, y, w, font)))
        return { x, y, w, h: font };
    }
    return null;
  };

  // Tutti i numeri del grafico, oppure null se anche uno solo non ci sta.
  const disponiNumeri = (chart, font, st) => {
    const serie = serieCartesiane(chart).filter(
      (s) => s.ds.mostraValore !== false,
    );
    const nBarre = serie.filter((s) => s.meta.type === "bar").length;
    const occupati = [];
    const numeri = [];
    impostaFont(st.ctx, font);
    for (const { ds, meta } of serie) {
      const barre = meta.type === "bar";
      const banda =
        (st.area.right - st.area.left) /
        Math.max(meta.data.length, 1) /
        Math.max(nBarre, 1);
      for (let i = 0; i < meta.data.length; i++) {
        const el = meta.data[i];
        if (!valido(ds.data[i]) || el.skip) continue;
        const testo = formatoKm(ds.data[i]);
        const posto = barre
          ? postoBarra(chart, el, testo, font, banda, st)
          : postoPunto(el, testo, font, st, occupati);
        if (!posto) return null;
        occupati.push(rettangolo(posto.x, posto.y, posto.w, posto.h));
        numeri.push({
          ...posto,
          testo,
          sfondo: barre ? perIndice(ds.backgroundColor, i) : null,
        });
      }
    }
    return numeri;
  };

  const disegnaNumeri = (chart, font, st) => {
    const { ctx, colorePagina, alone } = st;
    ctx.save();
    ctx.textAlign = "center";
    ctx.textBaseline = "middle";
    // in orizzontale con "km", poi senza; barre strette: in verticale;
    // se non ci stanno in nessun modo, nessun numero
    const unita = unitaCorrente;
    const barre = serieCartesiane(chart).some((x) => x.meta.type === "bar");
    let numeri = null;
    for (const verticale of barre ? [false, true] : [false]) {
      for (const u of [unita, ""]) {
        unitaCorrente = u;
        st.verticale = verticale;
        numeri = disponiNumeri(chart, font, st);
        if (numeri) break;
      }
      if (numeri) break;
    }
    for (const n of numeri || []) {
      impostaFont(ctx, font);
      if (n.dentro)
        scrivi(
          ctx,
          n.testo,
          n.x,
          n.y,
          coloreTesto(n.sfondo, "#111"),
          null,
          n.ruotato,
        );
      else scrivi(ctx, n.testo, n.x, n.y, colorePagina, alone, n.ruotato);
    }
    ctx.restore();
  };

  // ---------- media: riga tratteggiata con il valore in fondo ----------
  const COLORE_MEDIA = "#d6204e";

  const calcolaMedia = (chart) => {
    const valori = [];
    for (const { ds } of serieCartesiane(chart))
      for (const v of ds.data)
        if (valido(v) && !(ds.zeroSenzaDati && +v === 0)) valori.push(+v);
    return valori.length
      ? valori.reduce((a, b) => a + b, 0) / valori.length
      : null;
  };

  const testoMedia = (media) => `${formatoNumero(media)} km`;

  const misuraMedia = (chart, media) => {
    const ctx = chart.ctx;
    const f = Math.max(10, Math.min(13, Math.round(chart.width / 60)));
    ctx.save();
    impostaFont(ctx, f);
    const testo = testoMedia(media);
    const w = Math.ceil(
      Math.max(ctx.measureText(testo).width, ctx.measureText("Media").width) +
        10,
    );
    ctx.restore();
    return { f, testo, w, h: f * 2 + 10 };
  };

  // Nel grafico che scorre in orizzontale la fine della riga e' fuori vista:
  // la media si ripete in alto, nel bordo visibile, senza coprire i dati.
  const scorrevole = (chart) =>
    chart.canvas && chart.canvas.closest
      ? chart.canvas.closest(".grafico-tutti-mesi")
      : null;

  const disegnaMedia = (chart) => {
    const media = calcolaMedia(chart);
    const area = chart.chartArea;
    const asse = chart.scales.y;
    if (media === null || !area || !asse) return;
    const ctx = chart.ctx;
    const y = asse.getPixelForValue(media);
    const m = misuraMedia(chart, media);

    const x = area.right + 3;

    ctx.save();
    // contorno chiaro sotto il tratteggio: si vede anche sopra le barre scure
    ctx.beginPath();
    ctx.moveTo(area.left, y);
    ctx.lineTo(x, y);
    ctx.lineWidth = 4;
    ctx.strokeStyle = "rgba(255,255,255,.85)";
    ctx.stroke();
    ctx.setLineDash([7, 5]);
    ctx.lineWidth = 2;
    ctx.strokeStyle = COLORE_MEDIA;
    ctx.stroke();

    const alto = Math.max(1, Math.min(y - m.h / 2, chart.height - m.h - 1));
    ctx.fillStyle = COLORE_MEDIA;
    ctx.beginPath();
    if (ctx.roundRect) ctx.roundRect(x, alto, m.w, m.h, 6);
    else ctx.rect(x, alto, m.w, m.h);
    ctx.fill();
    ctx.fillStyle = "#fff";
    ctx.textAlign = "center";
    ctx.textBaseline = "middle";
    impostaFont(ctx, m.f);
    ctx.fillText("Media", x + m.w / 2, alto + 5 + m.f / 2);
    ctx.fillText(m.testo, x + m.w / 2, alto + 6 + m.f * 1.5);

    const box = scorrevole(chart);
    if (box) {
      const visibile =
        (box.querySelector(".gs-vista") || box).getBoundingClientRect().right -
        chart.canvas.getBoundingClientRect().left;
      if (visibile < x + m.w) {
        const scritta = `- - Media ${m.testo}`;
        const w = ctx.measureText(scritta).width + 16;
        const sx = visibile - w - 18;
        ctx.setLineDash([]);
        ctx.fillStyle = COLORE_MEDIA;
        ctx.beginPath();
        if (ctx.roundRect) ctx.roundRect(sx, 2, w, m.f + 10, 6);
        else ctx.rect(sx, 2, w, m.f + 10);
        ctx.fill();
        ctx.fillStyle = "#fff";
        ctx.fillText(scritta, sx + w / 2, 7 + m.f / 2);
      }
    }
    ctx.restore();
  };

  Chart.register({
    id: "mediaGrafico",

    // spazio a destra per il riquadro della media: non copre mai i dati
    beforeLayout(chart) {
      const opzioni = chart.options.plugins.mediaGrafico;
      if (opzioni && opzioni.display === false) return;
      if (!serieCartesiane(chart).length) return;
      const media = calcolaMedia(chart);
      const attuale = chart.options.layout.padding;
      if (typeof attuale === "number" || attuale === undefined)
        chart.$mediaMargine = attuale || 0;
      const p = chart.$mediaMargine || 0;
      chart.options.layout.padding = {
        top: p,
        bottom: p,
        left: p,
        right: media === null ? p : misuraMedia(chart, media).w + 6,
      };
    },

    afterInit(chart) {
      const box = scorrevole(chart);
      if (!box) return;
      chart.$mediaScorri = () => chart.draw();
      box.addEventListener("scroll", chart.$mediaScorri, { passive: true });
      chart.$mediaBox = box;
    },

    afterDestroy(chart) {
      if (chart.$mediaBox)
        chart.$mediaBox.removeEventListener("scroll", chart.$mediaScorri);
    },

    // dopo barre, linee e numeri; il tooltip resta sopra
    afterDatasetsDraw(chart, _args, opzioni) {
      if (opzioni && opzioni.display === false) return;
      if (serieCartesiane(chart).length) disegnaMedia(chart);
    },
  });

  Chart.register({
    id: "etichetteAnno",
    afterDatasetsDraw(chart, _args, opzioni) {
      if (opzioni && opzioni.display === false) return;
      const area = chart.chartArea;
      if (!area) return;
      // di default " km" (tutti i grafici del sito misurano km); "" lo spegne
      unitaCorrente =
        opzioni && typeof opzioni.unita === "string" ? opzioni.unita : " km";
      const font = (opzioni && opzioni.size) || dimensioneFont(chart);
      const ctx = chart.ctx;
      const colorePagina = Chart.defaults.color || "#222";
      const st = {
        ctx,
        area,
        colorePagina,
        // contorno chiaro se il testo e' scuro, scuro se il testo e' chiaro
        alone:
          coloreTesto(colorePagina, "#111") === "#fff"
            ? "rgba(255,255,255,.85)"
            : "rgba(0,0,0,.6)",
        yMedia: null,
      };

      try {
        if (serieCartesiane(chart).length) {
          // altezza della riga della media: i numeri la evitano
          const spenta = chart.options.plugins.mediaGrafico?.display === false;
          const media = spenta ? null : calcolaMedia(chart);
          if (media !== null && chart.scales.y)
            st.yMedia = chart.scales.y.getPixelForValue(media);
          disegnaNumeri(chart, font, st);
          return;
        }
        chart.data.datasets.forEach((ds, indice) => {
          const meta = chart.getDatasetMeta(indice);
          if (!chart.isDatasetVisible(indice) || meta.hidden) return;
          if (meta.type !== "doughnut" && meta.type !== "pie") return;
          ctx.save();
          ctx.textAlign = "center";
          ctx.textBaseline = "middle";
          disegnaArchi(chart, ctx, ds, meta, font);
          ctx.restore();
        });
      } catch (errore) {
        console.warn("etichetteAnno:", errore);
      }
    },
  });
})();
