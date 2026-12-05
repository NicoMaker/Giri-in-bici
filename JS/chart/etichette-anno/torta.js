// torta.js — continua plugin-etichette-anno.js.

(() => {
  "use strict";
  if (mPluginEtichetteAnno.stop) return;

  // Scrive un testo (con un contorno chiaro/scuro per leggerlo sopra le linee).
  mPluginEtichetteAnno.scrivi = (ctx, testo, x, y, colore, alone, ruotato) => {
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
  mPluginEtichetteAnno.disegnaArchi = (chart, ctx, ds, meta, font) => {
    const conKm = ds.mostraValore !== false;
    meta.data.forEach((arco, i) => {
      if (arco.hidden) return;
      const testo = mPluginEtichetteAnno.testoDi(ds, i);
      const v = ds.data[i];
      const km = conKm && v ? mPluginEtichetteAnno.formatoKm(v) : "";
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

      mPluginEtichetteAnno.impostaFont(ctx, font);
      const larghezzaNome = testo ? ctx.measureText(testo).width : 0;
      const larghezzaKm = km ? ctx.measureText(km).width : 0;
      const ci = (larghezza) =>
        Math.max(corda, spessore) >= Math.min(larghezza, font * 2.2);

      ctx.fillStyle = mPluginEtichetteAnno.coloreTesto(
        mPluginEtichetteAnno.perIndice(ds.backgroundColor, i),
        "#111",
      );
      // i km stanno SEMPRE dentro la fetta: nome + km su due righe, riducendo
      // il font (fino a 7px) se la fetta e' piccola; se nemmeno cosi' ci
      // stanno entrambi, restano i km (anche a font piccolo).
      if (km) {
        const entra = (f, righe, nomeSi) => {
          mPluginEtichetteAnno.impostaFont(ctx, f);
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
            mPluginEtichetteAnno.impostaFont(ctx, f);
            ctx.fillText(testo, x, y - f * 0.6);
            ctx.fillText(km, x, y + f * 0.6);
            return;
          }
        }
        let f = font;
        while (f > 6 && !entra(f, 1, false)) f--;
        mPluginEtichetteAnno.impostaFont(ctx, f);
        ctx.fillText(km, x, y);
        return;
      }
      // senza km: solo il nome, come prima
      if (testo && ci(larghezzaNome) && corda >= font + 2)
        ctx.fillText(testo, x, y);
    });
  };

  // ---------- barre e linee: dove va ogni numero ----------
  mPluginEtichetteAnno.valido = (v) =>
    v !== null && v !== undefined && Number.isFinite(+v);

  mPluginEtichetteAnno.serieCartesiane = (chart) =>
    chart.data.datasets
      .map((ds, k) => ({ ds, meta: chart.getDatasetMeta(k), k }))
      .filter(
        (s) =>
          chart.isDatasetVisible(s.k) &&
          (s.meta.type === "bar" || s.meta.type === "line"),
      );

  mPluginEtichetteAnno.taglia = (y, alto, yMedia) =>
    yMedia !== null && Math.abs(y - yMedia) < alto / 2 + 2;
})();
