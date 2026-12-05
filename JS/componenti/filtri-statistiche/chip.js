// chip.js — continua filtri-statistiche.js.

// crea: passo 2 di 3
mFiltriStatistiche.creaParte2 = (ctx, dati) => {
  dati.disegna = () => {
    for (const g of [dati.gStagioni, dati.gAnni, dati.gMesi])
      g && g.querySelectorAll(".fs-chip").forEach((n) => n.remove());
    const azioni = (g, insieme, tutti) =>
      g.append(
        ctx.chip(
          "Tutti",
          null,
          () => {
            tutti.forEach((v) => insieme.add(v));
            dati.cambia();
          },
          "fs-chip--azione",
        ),
        ctx.chip(
          "Nessuno",
          null,
          () => {
            insieme.clear();
            dati.cambia();
          },
          "fs-chip--azione",
        ),
      );
    if (dati.gStagioni) {
      dati.stagioni.forEach((a) =>
        dati.gStagioni.appendChild(
          ctx.chip(a, dati.stato.stagioni.has(a), () => {
            dati.stato.stagioni.has(a)
              ? dati.stato.stagioni.delete(a)
              : dati.stato.stagioni.add(a);
            dati.cambia();
          }),
        ),
      );
      azioni(dati.gStagioni, dati.stato.stagioni, dati.stagioni);
    }
    if (dati.gAnni) {
      dati.anni.forEach((a) =>
        dati.gAnni.appendChild(
          ctx.chip(a, dati.stato.anni.has(a), () => {
            dati.stato.anni.has(a)
              ? dati.stato.anni.delete(a)
              : dati.stato.anni.add(a);
            dati.cambia();
          }),
        ),
      );
      azioni(dati.gAnni, dati.stato.anni, dati.anni);
    }
    if (dati.gMesi) {
      dati.mesi.forEach((m, i) =>
        dati.gMesi.appendChild(
          ctx.chip(String(m).slice(0, 3), dati.stato.mesi.has(i), () => {
            dati.stato.mesi.has(i)
              ? dati.stato.mesi.delete(i)
              : dati.stato.mesi.add(i);
            dati.cambia();
          }),
        ),
      );
      azioni(
        dati.gMesi,
        dati.stato.mesi,
        dati.mesi.map((_, i) => i),
      );
    }
  };
  dati.cambia = () => {
    dati.disegna();
    dati.onChange(dati.stato);
  };
};
