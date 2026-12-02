// ============================================================
// plugin-etichette-anno.js — Scrive nomi e km DENTRO i grafici
//
// Cosa si vede:
//   Barre      nome (mese/anno) DENTRO la barra, km SOPRA la barra
//   Linee      km SOPRA ogni punto, nome (mese) SOTTO il punto
//   Ciambella  nome dentro la fetta, km sotto il nome
//
// I km compaiono di default su tutti i grafici a barre, a linea e a
// ciambella; il testo che si sovrapporrebbe a un altro viene saltato
// (niente scritte una sopra l'altra).
//
// Come si usa (nel dataset di Chart.js):
//   etichetteTesto: ["Gennaio", ...]   un testo per ogni fetta/barra/punto
//                                      ("riga1\nriga2" = due righe sotto un punto)
//   etichettaSerie: "2025"             un solo testo per tutta la serie
//                                      (linea: sotto l'ultimo punto;
//                                       barre: dentro ogni barra)
//   testoRuotato: true                 testo sempre in verticale dentro la barra
//   mostraValore: false                spegne i km su quel dataset
//
//   options.plugins.etichetteAnno.unita = ""     toglie "km" accanto ai numeri (di default c'e')
//
// Per spegnerlo in un grafico:  options.plugins.etichetteAnno.display = false
//
// Dipendenze: Chart.js (caricato prima di questo file)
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
    if (Array.isArray(ds.etichetteTesto)) {
      const t = ds.etichetteTesto[i];
      return t === undefined || t === null ? "" : String(t);
    }
    return ds.etichettaSerie ? String(ds.etichettaSerie) : "";
  };

  // unita' scritta accanto ai numeri (es. " km"): arriva da
  // options.plugins.etichetteAnno.unita e vale per il grafico che si sta disegnando.
  let unitaCorrente = "";
  const formatoKm = (v) =>
    Number(v).toLocaleString("it-IT", { maximumFractionDigits: 1 }) +
    unitaCorrente;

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
  const disegnaArchi = (chart, ctx, ds, meta, font, st) => {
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
            corda >= righe * f + 2 && Math.max(corda, spessore) >= Math.min(w, f * 2.2)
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

  // Prova a far stare un testo sopra la barra: orizzontale (riducendo il
  // font fino a 8px) oppure in verticale se la barra e' troppo stretta.
  const misuraSopra = (ctx, testo, font, banda) => {
    for (let f = font; f >= 8; f--) {
      impostaFont(ctx, f);
      const w = ctx.measureText(testo).width;
      if (w <= banda - 2) return { f, w, h: f, ruotato: false };
    }
    const f = Math.max(8, Math.min(font, Math.floor(banda - 2)));
    impostaFont(ctx, f);
    return { f, w: ctx.measureText(testo).width, h: f, ruotato: true };
  };

  // ---------- barre: km e nome DENTRO (km sopra solo se non ci stanno) ----------
  const disegnaBarre = (chart, ctx, ds, meta, font, st) => {
    const { area, colorePagina, alone, occupati } = st;
    const orizzontale = chart.options.indexAxis === "y";
    const nBarre = chart.data.datasets.filter(
      (d, k) =>
        chart.isDatasetVisible(k) && chart.getDatasetMeta(k).type === "bar",
    ).length;
    const banda = meta.data.length
      ? (area.right - area.left) / meta.data.length / Math.max(nBarre, 1)
      : 0;
    const conKm = ds.mostraValore !== false;

    meta.data.forEach((barra, i) => {
      const valore = ds.data[i];
      if (valore === null || valore === undefined) return;
      const nome = valore === 0 ? "" : testoDi(ds, i);
      const km = conKm ? formatoKm(valore) : "";
      const p = barra.getProps(["x", "y", "base", "width", "height"], true);
      const lunghezza = orizzontale
        ? Math.abs(p.x - p.base)
        : Math.abs(p.base - p.y);
      const spessore = orizzontale ? p.height : p.width;
      if (!(lunghezza > 0) && valore !== 0) return;
      const sfondo = perIndice(ds.backgroundColor, i);
      const suBarra = coloreTesto(sfondo, "#111");

      // ----- barre orizzontali (non usate oggi, ma restano funzionanti) -----
      if (orizzontale) {
        const f = Math.max(8, Math.min(font, Math.floor(spessore - 2)));
        impostaFont(ctx, f);
        const lNome = nome ? ctx.measureText(nome).width : 0;
        const dentro = nome && spessore >= 8 && lunghezza >= lNome + 8;
        if (dentro) {
          ctx.fillStyle = suBarra;
          ctx.fillText(nome, (p.x + p.base) / 2, p.y);
        }
        if (km) {
          const lKm = ctx.measureText(km).width;
          ctx.fillStyle = colorePagina;
          ctx.fillText(km, Math.max(p.x, p.base) + lKm / 2 + 4, p.y);
        }
        return;
      }

      // ----- barre verticali -----
      const cima = Math.min(p.y, p.base);
      const fondo = Math.max(p.y, p.base);
      let nomeDentro = false;

      // i km vanno DENTRO la barra, in alto, se c'e' posto (larghezza e altezza)
      let kmDentro = false;
      let riserva = 0; // altezza presa dai km in cima alla barra
      if (km && lunghezza > 0) {
        for (let f = font; f >= 8 && !kmDentro; f--) {
          impostaFont(ctx, f);
          const w = ctx.measureText(km).width;
          if (spessore >= w + 4 && lunghezza >= f + 8) {
            scrivi(ctx, km, p.x, cima + f / 2 + 3, suBarra, null, false);
            kmDentro = true;
            riserva = f + 6;
          }
        }
      }

      // il nome si scrive sempre dentro la barra, anche sottile (font fino a 6px),
      // nello spazio che resta sotto i km
      const lib = lunghezza - riserva;
      const centroY = (cima + riserva + fondo) / 2;
      if (nome && spessore >= 5) {
        const f0 = Math.max(6, Math.min(font, Math.floor(spessore - 1)));
        for (let f = f0; f >= 6 && !nomeDentro; f--) {
          impostaFont(ctx, f);
          const w = ctx.measureText(nome).width;
          // orizzontale se ci sta (e non e' richiesto in verticale)
          if (
            f === f0 &&
            !ds.testoRuotato &&
            spessore >= w + 6 &&
            lib >= f + 6
          ) {
            scrivi(ctx, nome, p.x, centroY, suBarra, null, false);
            nomeDentro = true;
          } else if (lib >= w + 8) {
            scrivi(ctx, nome, p.x, centroY, suBarra, null, true);
            nomeDentro = true;
          }
        }
      }

      // ----- sopra la barra: i km solo se dentro non ci stavano; il nome se non entra -----
      const pila = [];
      if (km && !kmDentro)
        pila.push({ testo: km, colore: colorePagina, essenziale: true });
      // il nome sale sopra la barra solo se e' un nome per barra (es. il mese);
      // l'anno di una serie, se non entra nella barra sottile, non si ripete
      if (nome && !nomeDentro && Array.isArray(ds.etichetteTesto))
        pila.push({ testo: nome, colore: colorePagina });

      let bordo = cima - 3;
      for (const voce of pila) {
        const m = misuraSopra(ctx, voce.testo, font, Math.max(banda, 14));
        const estensione = m.ruotato ? m.w : m.h;
        let cy = bordo - estensione / 2;
        const faRect = () =>
          m.ruotato
            ? rettangolo(p.x, cy, m.h, m.w)
            : rettangolo(p.x, cy, m.w, m.h);
        let rect = faRect();
        if (voce.essenziale) {
          // i km non si saltano mai: se c'e' una scritta sopra, salgo un po'
          for (let t = 0; t < 8 && sovrappone(occupati, rect); t++) {
            cy -= estensione + 2;
            rect = faRect();
          }
          if (rect.t < 0) {
            cy += -rect.t; // mai fuori dal canvas
            rect = faRect();
          }
        } else if (rect.t < 0 || sovrappone(occupati, rect)) {
          break; // il nome sopra la barra si salta se non c'e' posto
        }
        impostaFont(ctx, m.f);
        scrivi(ctx, voce.testo, p.x, cy, voce.colore, alone, m.ruotato);
        occupati.push(rect);
        bordo = cy - estensione / 2 - 3;
      }
    });
  };

  // Un nome lungo (es. "Settembre") se non ci sta diventa "Set";
  // gli anni e i testi corti restano com'e'.
  const varianti = (testo) => {
    const lista = [testo];
    if (!testo.includes("\n") && testo.length > 4 && !/\d/.test(testo))
      lista.push(testo.slice(0, 3));
    return lista;
  };

  // ---------- linee e punti: km SOPRA, nome SOTTO ----------
  const disegnaPunti = (chart, ctx, ds, meta, font, st) => {
    const { area, colorePagina, alone, occupati } = st;
    const colore =
      (typeof ds.borderColor === "string" &&
        ds.borderColor !== "transparent" &&
        ds.borderColor) ||
      colorePagina;
    const conKm = ds.mostraValore !== false;
    const perPunto = Array.isArray(ds.etichetteTesto);
    const altezzaRiga = font + 1;

    const punti = meta.data
      .map((punto, i) => ({ punto, i, v: ds.data[i] }))
      .filter(
        (q) =>
          q.v !== null &&
          q.v !== undefined &&
          !q.punto.skip &&
          Number.isFinite(q.punto.x) &&
          Number.isFinite(q.punto.y),
      );
    if (!punti.length) return;

    const raggio = (punto) =>
      (punto.options && Number(punto.options.radius)) || 4;
    const dentroX = (x, w) =>
      Math.min(Math.max(x, area.left + w / 2), area.right - w / 2);

    // 1) km sopra il punto (se in alto non c'e' posto, sotto)
    const cimaKm = new Map(); // indice punto -> bordo alto della scritta dei km
    if (conKm) {
      impostaFont(ctx, font);
      for (const { punto, i, v } of punti) {
        const testo = formatoKm(v);
        const w = ctx.measureText(testo).width;
        const x = dentroX(punto.x, w);
        let y = punto.y - raggio(punto) - font / 2 - 3;
        if (y - font / 2 < 1) y = punto.y + raggio(punto) + font / 2 + 3;
        let rect = rettangolo(x, y, w, font);
        // i km non si saltano mai: se c'e' una scritta, salgo un po'
        for (let t = 0; t < 8 && sovrappone(occupati, rect); t++) {
          y -= font + 2;
          rect = rettangolo(x, y, w, font);
        }
        if (rect.t < 0) {
          y += -rect.t;
          rect = rettangolo(x, y, w, font);
        }
        scrivi(ctx, testo, x, y, colorePagina, alone, false);
        occupati.push(rect);
        cimaKm.set(i, rect.t);
      }
    }

    // 2) nome sotto il punto (se sotto non c'e' posto, sopra i km)
    const daScrivere = perPunto
      ? punti
      : [punti[punti.length - 1]]; // etichetta di serie: solo l'ultimo punto
    impostaFont(ctx, font);
    for (const { punto, i } of daScrivere) {
      const testo = testoDi(ds, perPunto ? i : 0);
      if (!testo) continue;
      for (const variante of varianti(testo)) {
        const righe = variante.split("\n");
        const w = Math.max(...righe.map((r) => ctx.measureText(r).width));
        const h = righe.length * altezzaRiga;
        const x = dentroX(punto.x, w);
        let y = punto.y + raggio(punto) + h / 2 + 3;
        if (y + h / 2 > area.bottom - 1) {
          // punto vicino all'asse: il nome va sopra i km
          const cima = cimaKm.has(i)
            ? cimaKm.get(i)
            : punto.y - raggio(punto) - 3;
          y = cima - h / 2 - 2;
        }
        const rect = rettangolo(x, y, w, h);
        if (rect.t < 0 || sovrappone(occupati, rect)) continue;
        const col = perPunto ? colorePagina : colore;
        righe.forEach((riga, k) => {
          scrivi(
            ctx,
            riga,
            x,
            y - h / 2 + altezzaRiga * (k + 0.5),
            col,
            alone,
            false,
          );
        });
        occupati.push(rect);
        break;
      }
    }
  };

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
        area,
        colorePagina,
        // contorno chiaro se il testo e' scuro, scuro se il testo e' chiaro
        alone:
          coloreTesto(colorePagina, "#111") === "#fff"
            ? "rgba(255,255,255,.85)"
            : "rgba(0,0,0,.6)",
        occupati: [],
      };

      chart.data.datasets.forEach((ds, indice) => {
        if (!ds) return;
        if (!chart.isDatasetVisible(indice)) return;
        const meta = chart.getDatasetMeta(indice);
        if (!meta || !meta.data || meta.hidden) return;

        ctx.save();
        impostaFont(ctx, font);
        ctx.textAlign = "center";
        ctx.textBaseline = "middle";
        // il testo non esce mai dal canvas
        ctx.beginPath();
        ctx.rect(0, 0, chart.width, chart.height);
        ctx.clip();
        try {
          if (meta.type === "doughnut" || meta.type === "pie")
            disegnaArchi(chart, ctx, ds, meta, font, st);
          else if (meta.type === "bar")
            disegnaBarre(chart, ctx, ds, meta, font, st);
          else if (meta.type === "line")
            disegnaPunti(chart, ctx, ds, meta, font, st);
        } catch (errore) {
          console.warn("etichetteAnno:", errore);
        }
        ctx.restore();
      });
    },
  });
})();
