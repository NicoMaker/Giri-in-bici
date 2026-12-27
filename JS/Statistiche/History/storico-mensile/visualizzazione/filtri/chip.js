// chip.js — continua pannello.js.

window.StoricoMensile = window.StoricoMensile || {};

((SM) => {
  "use strict";

  // creaFiltri: passo 2 di 2
  mFiltri.creaFiltriParte2 = (ctx) => {
    const disegnaChip = () => {
      [...ctx.gAnni.querySelectorAll(".storico-chip")].forEach((n) =>
        n.remove(),
      );
      [...ctx.gMesi.querySelectorAll(".storico-chip")].forEach((n) =>
        n.remove(),
      );
      const tutti = (g, quali, tuttiValori) => {
        g.append(
          mFiltri.chip(
            "Tutti",
            null,
            () => {
              tuttiValori.forEach((v) => quali.add(v));
              aggiorna();
            },
            "storico-chip--azione",
          ),
          mFiltri.chip(
            "Nessuno",
            null,
            () => {
              quali.clear();
              aggiorna();
            },
            "storico-chip--azione",
          ),
        );
      };
      ctx.yearLabels.forEach((anno) =>
        ctx.gAnni.appendChild(
          mFiltri.chip(anno, ctx.stato.anni.has(anno), () => {
            if (ctx.stato.anni.has(anno)) ctx.stato.anni.delete(anno);
            else ctx.stato.anni.add(anno);
            aggiorna();
          }),
        ),
      );
      tutti(ctx.gAnni, ctx.stato.anni, ctx.yearLabels);
      ConfigMesi.elenco.forEach((mese, i) =>
        ctx.gMesi.appendChild(
          mFiltri.chip(mese.slice(0, 3), ctx.stato.mesi.has(i), () => {
            if (ctx.stato.mesi.has(i)) ctx.stato.mesi.delete(i);
            else ctx.stato.mesi.add(i);
            aggiorna();
          }),
        ),
      );
      tutti(
        ctx.gMesi,
        ctx.stato.mesi,
        ConfigMesi.elenco.map((_, i) => i),
      );
    };

    const reimposta = mFiltri.chip(
      "Reimposta filtri",
      null,
      () => {
        ctx.yearLabels.forEach((a) => ctx.stato.anni.add(a));
        ConfigMesi.elenco.forEach((_, i) => ctx.stato.mesi.add(i));
        ctx.stato.min = NaN;
        ctx.stato.max = NaN;
        ctx.inMin.value = "";
        ctx.inMax.value = "";
        aggiorna();
      },
      "storico-chip--azione",
    );
    ctx.gKm.appendChild(reimposta);

    const aggiorna = () => {
      disegnaChip();
      ctx.onChange();
    };
    disegnaChip();

    ctx.box.aggiornaSintesi = ({ anni, mesi, totale, riferimento }) => {
      const quota = riferimento > 0 ? (totale / riferimento) * 100 : 0;
      ctx.sintesi.innerHTML = `<strong>${anni}</strong> ${anni === 1 ? "anno" : "anni"} · <strong>${mesi}</strong> ${mesi === 1 ? "mese" : "mesi"} su ${ctx.nMesi} · totale <strong>${formatNumber(totale)}</strong> km · <strong>${formatNumber(quota)}%</strong> dei km di quegli anni`;
    };
    return { valore: { elemento: ctx.box, stato: ctx.stato } };
  };

  // Costruisce la barra dei filtri. `stato` e' condiviso con chi disegna: { anni:Set, mesi:Set, min, max }.
  SM.creaFiltri = (yearLabels, onChange) => {
    const ctx = {};
    ctx.yearLabels = yearLabels;
    ctx.onChange = onChange;
    mFiltri.creaFiltriParte1(ctx);
    const esito2 = mFiltri.creaFiltriParte2(ctx);
    if (esito2) return esito2.valore;
  };
})(window.StoricoMensile);
