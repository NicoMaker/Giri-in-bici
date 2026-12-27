// ============================================================
// plugin/etichette-anno.js — Numeri e media dentro i grafici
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
//   options.plugins.etichetteAnno.unita = " km" aggiunge "km" accanto ai numeri (di default: barre e linee senza,
//                                                ciambella con)
//
//   options.plugins.etichetteAnno.forza = true   i numeri si scrivono sempre: se non ci stanno
//                                                senza toccarsi si riduce il font (min 8px) e,
//                                                in ultima istanza, si accettano sovrapposizioni
//
// Per spegnerlo in un grafico:  options.plugins.etichetteAnno.display = false
// Per spegnere la media:        options.plugins.mediaGrafico.display = false
//
// Dipendenze: Chart.js (caricato prima di questo file)
//             JS/core/formattazione-numeri.js (formatNumber)
// ============================================================
// (diviso nei file: plugin/etichette-anno.js, torta.js, posizioni.js, media.js, plugin/media.js, registrazione.js)

// Spazio condiviso fra le parti di plugin/etichette-anno.js.
const mPluginEtichetteAnno = {};

(() => {
  "use strict";

  if (typeof Chart === "undefined") {
    mPluginEtichetteAnno.stop = true;
    return;
  }

  // Un po' di aria sopra la barra/punto piu' alto, cosi' i km ci stanno
  // sempre (lo zero resta fisso: beginAtZero non viene toccato).
  try {
    const lineare = Chart.defaults.scales && Chart.defaults.scales.linear;
    if (lineare && !lineare.grace) lineare.grace = "18%";
  } catch {
    /* versione di Chart.js senza grace: i km restano comunque leggibili */
  }

  // Colore del testo leggibile sopra uno sfondo qualsiasi (hex, rgb, nome CSS).
  mPluginEtichetteAnno.coloreTesto = (sfondo, predefinito) => {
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
  mPluginEtichetteAnno.perIndice = (valore, i) =>
    Array.isArray(valore) ? valore[i % valore.length] : valore;

  mPluginEtichetteAnno.testoDi = (ds, i) => {
    const t = Array.isArray(ds.etichetteTesto) ? ds.etichetteTesto[i] : "";
    return t === undefined || t === null ? "" : String(t);
  };

  // unita' scritta accanto ai numeri (es. " km"): arriva da
  // options.plugins.etichetteAnno.unita e vale per il grafico che si sta disegnando.
  mPluginEtichetteAnno.unitaCorrente = "";
  // 1.000 con il punto; due decimali solo se diversi da ,00
  mPluginEtichetteAnno.formatoNumero = (v) =>
    typeof window.formatNumber === "function"
      ? window.formatNumber(Number(v))
      : new Intl.NumberFormat("it-IT", {
          maximumFractionDigits: 2,
          useGrouping: "always",
        }).format(v);
  mPluginEtichetteAnno.formatoKm = (v) =>
    mPluginEtichetteAnno.formatoNumero(v) + mPluginEtichetteAnno.unitaCorrente;

  mPluginEtichetteAnno.dimensioneFont = (chart, max = 13, min = 9) =>
    Math.max(min, Math.min(max, Math.round(chart.width / 38)));

  mPluginEtichetteAnno.impostaFont = (ctx, f) => {
    ctx.font = `700 ${f}px ${Chart.defaults.font.family}`;
  };

  // ---------- spazio occupato: evita che due scritte si sovrappongano ----------
  mPluginEtichetteAnno.rettangolo = (cx, cy, w, h) => ({
    l: cx - w / 2 - 1,
    r: cx + w / 2 + 1,
    t: cy - h / 2 - 1,
    b: cy + h / 2 + 1,
  });
  mPluginEtichetteAnno.sovrappone = (occupati, q) =>
    occupati.some((o) => q.l < o.r && q.r > o.l && q.t < o.b && q.b > o.t);
})();
