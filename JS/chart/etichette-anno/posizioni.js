// posizioni.js — continua plugin-etichette-anno.js.

(() => {
  "use strict";
  if (mPluginEtichetteAnno.stop) return;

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
    if (ruotato ? p.width < font || banda < font + 1 : w > banda - 2) {
      if (!st.forzato) return null;
    }
    const largo = ruotato ? font : w;
    const alto = ruotato ? w : font;
    const dentro =
      p.width >= largo + (ruotato ? 0 : 4) && lunghezza >= alto + 8;
    let y = dentro ? cima + alto / 2 + 4 : cima - alto / 2 - 3;
    if (mPluginEtichetteAnno.taglia(y, alto, st.yMedia)) {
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
    if (mPluginEtichetteAnno.taglia(sopra, font, yMedia))
      sopra = yMedia - font / 2 - 4;
    let sotto = punto.y + r + font / 2 + 3;
    if (mPluginEtichetteAnno.taglia(sotto, font, yMedia))
      sotto = yMedia + font / 2 + 4;
    for (const y of [sopra, sotto]) {
      if (y - font / 2 < 1 || y + font / 2 > area.bottom) continue;
      if (
        !mPluginEtichetteAnno.sovrappone(
          occupati,
          mPluginEtichetteAnno.rettangolo(x, y, w, font),
        )
      )
        return { x, y, w, h: font };
    }
    // modalita' forzata: il numero va sopra il punto anche se tocca un altro
    if (st.forzato) return { x, y: Math.max(sopra, font / 2 + 1), w, h: font };
    return null;
  };

  // Tutti i numeri del grafico, oppure null se anche uno solo non ci sta.
  mPluginEtichetteAnno.disponiNumeri = (chart, font, st) => {
    const serie = mPluginEtichetteAnno
      .serieCartesiane(chart)
      .filter((s) => s.ds.mostraValore !== false);
    const nBarre = serie.filter((s) => s.meta.type === "bar").length;
    const occupati = [];
    const numeri = [];
    mPluginEtichetteAnno.impostaFont(st.ctx, font);
    for (const { ds, meta } of serie) {
      const barre = meta.type === "bar";
      const banda =
        (st.area.right - st.area.left) /
        Math.max(meta.data.length, 1) /
        Math.max(nBarre, 1);
      for (let i = 0; i < meta.data.length; i++) {
        const el = meta.data[i];
        if (!mPluginEtichetteAnno.valido(ds.data[i]) || el.skip) continue;
        const testo = mPluginEtichetteAnno.formatoKm(ds.data[i]);
        const posto = barre
          ? postoBarra(chart, el, testo, font, banda, st)
          : postoPunto(el, testo, font, st, occupati);
        if (!posto) return null;
        occupati.push(
          mPluginEtichetteAnno.rettangolo(posto.x, posto.y, posto.w, posto.h),
        );
        numeri.push({
          ...posto,
          testo,
          sfondo: barre
            ? mPluginEtichetteAnno.perIndice(ds.backgroundColor, i)
            : null,
        });
      }
    }
    return numeri;
  };
})();
