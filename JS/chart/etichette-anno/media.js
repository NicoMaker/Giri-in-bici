// media.js — continua plugin-etichette-anno.js.

(() => {
  "use strict";
  if (mPluginEtichetteAnno.stop) return;

  mPluginEtichetteAnno.disegnaNumeri = (chart, font, st) => {
    const { ctx, colorePagina, alone } = st;
    ctx.save();
    ctx.textAlign = "center";
    ctx.textBaseline = "middle";
    // in orizzontale con "km", poi senza; barre strette: in verticale;
    // se non ci stanno in nessun modo, nessun numero
    const unita = mPluginEtichetteAnno.unitaCorrente;
    const barre = mPluginEtichetteAnno
      .serieCartesiane(chart)
      .some((x) => x.meta.type === "bar");
    let numeri = null;
    let fontUsato = font;
    st.forzato = false;
    // con "forza" si prova anche con font via via piu' piccoli (minimo 8px)
    const MIN_FONT = 8;
    const misure = [font];
    if (st.forza) for (let f = font - 1; f >= MIN_FONT; f--) misure.push(f);
    prova: for (const f of misure) {
      for (const verticale of barre ? [false, true] : [false]) {
        for (const u of [unita, ""]) {
          mPluginEtichetteAnno.unitaCorrente = u;
          st.verticale = verticale;
          numeri = mPluginEtichetteAnno.disponiNumeri(chart, f, st);
          if (numeri) {
            fontUsato = f;
            break prova;
          }
        }
      }
    }
    // ripiego: i numeri si scrivono comunque, anche se qualcuno si sovrappone
    if (!numeri && st.forza) {
      st.forzato = true;
      st.verticale = barre;
      mPluginEtichetteAnno.unitaCorrente = "";
      fontUsato = Math.min(font, MIN_FONT + 1);
      numeri = mPluginEtichetteAnno.disponiNumeri(chart, fontUsato, st);
    }
    for (const n of numeri || []) {
      mPluginEtichetteAnno.impostaFont(ctx, fontUsato);
      if (n.dentro)
        mPluginEtichetteAnno.scrivi(
          ctx,
          n.testo,
          n.x,
          n.y,
          mPluginEtichetteAnno.coloreTesto(n.sfondo, "#111"),
          null,
          n.ruotato,
        );
      else
        mPluginEtichetteAnno.scrivi(
          ctx,
          n.testo,
          n.x,
          n.y,
          colorePagina,
          alone,
          n.ruotato,
        );
    }
    ctx.restore();
  };

  // ---------- media: riga tratteggiata con il valore in fondo ----------
  mPluginEtichetteAnno.COLORE_MEDIA = "#d6204e";

  mPluginEtichetteAnno.calcolaMedia = (chart) => {
    const valori = [];
    for (const { ds } of mPluginEtichetteAnno.serieCartesiane(chart))
      for (const v of ds.data)
        if (mPluginEtichetteAnno.valido(v) && !(ds.zeroSenzaDati && +v === 0))
          valori.push(+v);
    return valori.length
      ? valori.reduce((a, b) => a + b, 0) / valori.length
      : null;
  };

  const testoMedia = (media) =>
    `${mPluginEtichetteAnno.formatoNumero(media)} km`;

  mPluginEtichetteAnno.misuraMedia = (chart, media) => {
    const ctx = chart.ctx;
    const f = Math.max(10, Math.min(13, Math.round(chart.width / 60)));
    ctx.save();
    mPluginEtichetteAnno.impostaFont(ctx, f);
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
  mPluginEtichetteAnno.scorrevole = (chart) =>
    chart.canvas && chart.canvas.closest
      ? chart.canvas.closest(".grafico-tutti-mesi")
      : null;
})();
