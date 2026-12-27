// filtro-anno.js — continua lista-percorsi.js.

window.ClassificaMesi = window.ClassificaMesi || {};

((CM) => {
  "use strict";

  // avviaVistaGiriAvvio: passo 2 di 4
  mVistaGiri.avviaVistaGiriAvvioParte2 = (ctx, dati) => {
    // Il filtro Anno cambia secondo le stagioni scelte:
    //  - Primavera / Estate: gli ANNI solari (2026, 2025 ... 2020);
    //  - Autunno · Inverno, che scavalca due anni: i PERIODI
    //    (2025/2026, 2024/2025 ... 2020/2021);
    //  - più stagioni insieme (o tutte): prima gli anni, poi i periodi.
    // I valori sono diversi ("2025" contro "2025-2026"), quindi non si
    // confondono. Un giro rientra se è selezionato il SUO anno solare
    // oppure il SUO periodo: con tutto selezionato si vede sempre tutto.
    dati.CHIAVE_AI = "autunno-inverno";
    const eAutunnoInverno = (nome) =>
      CM.chiaveStagione(nome) === dati.CHIAVE_AI;

    // "2025-2026" -> "2025/2026" (solo per come si legge nel filtro).
    const etichettaFiltroAnno = (valore) => valore.replace("-", "/");

    // "popolaAnni.mantieni" tiene i valori già scelti se restano validi;
    // se nessuno resta valido riparte con tutto selezionato.
    // "popolaAnni.preselezionati" sceglie da capo (primo caricamento,
    // per i valori letti dall'indirizzo).
    dati.popolaAnni = function popolaAnni(stagioniScelte, opzioniPopola) {
      if (!dati.filtroAnno) return;
      const tutte = !stagioniScelte || !stagioniScelte.length;
      const disponibili = tutte
        ? dati.tutteLeTappe
        : dati.tutteLeTappe.filter((t) => stagioniScelte.includes(t.stagione));
      const conAnni =
        ctx.modo !== "classifica" ||
        tutte ||
        stagioniScelte.some((s) => !eAutunnoInverno(s));
      // I periodi (2025/2026) si scelgono solo nella Classifica: in
      // "Giri per anno" il filtro ha soltanto gli anni.
      const conPeriodi =
        ctx.modo === "classifica" &&
        (tutte || stagioniScelte.some(eAutunnoInverno));
      const ordinaDesc = (arr) => arr.sort((x, y) => y.localeCompare(x));
      const anni = conAnni
        ? ordinaDesc([...new Set(disponibili.map((t) => String(t.anno)))])
        : [];
      const periodi = conPeriodi
        ? ordinaDesc([
            ...new Set(
              disponibili
                .filter((t) => eAutunnoInverno(t.stagione))
                .map((t) => t.periodo),
            ),
          ])
        : [];
      const valoriDisponibili = [...anni, ...periodi];
      opzioniPopola = opzioniPopola || {};
      const voci = valoriDisponibili.map((v) => ({
        value: v,
        label: etichettaFiltroAnno(v),
      }));
      if (opzioniPopola.mantieni) {
        dati.filtroAnno.imposta(voci, { mantieni: true });
        if (!dati.filtroAnno.selezionati().length)
          dati.filtroAnno.selezionaTutte();
        return;
      }
      const preselezionati = (opzioniPopola.preselezionati || []).filter((v) =>
        valoriDisponibili.includes(v),
      );
      dati.filtroAnno.imposta(voci, {
        preselezionati: preselezionati.length
          ? preselezionati
          : valoriDisponibili,
      });
    };

    ctx.aggiornaVistaTappe = () => {
      const locale = {};
      mVistaGiri.vistaGiriParte1(ctx, dati, locale);
      const esito2 = mVistaGiri.vistaGiriParte2(ctx, dati, locale);
      if (esito2) return esito2.valore;
    };
  };
})(window.ClassificaMesi);
