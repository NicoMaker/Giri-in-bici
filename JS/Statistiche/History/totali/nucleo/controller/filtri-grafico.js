// filtri-grafico.js — continua caricamento.js.

// controllerAvvio: passo 2 di 3
mController.controllerAvvioParte2 = (dati) => {
  // Filtri: anni, mesi e km a scelta. Tabella, percentuali, totali e grafico
  // si ricalcolano solo sulle righe che si vedono.
  dati.ridisegna = async () => {
    const righe = dati.mesiTutti
      .map((_, i) => i)
      .filter(
        (i) =>
          dati.filtri.stato.anni.has(String(dati.anniTutti[i])) &&
          dati.filtri.stato.mesi.has(
            dati.mesiUnici.indexOf(dati.mesiTutti[i]),
          ) &&
          dati.filtri.passa(dati.kmTutti[i]),
      );
    const chilometri = righe.map((i) => dati.kmTutti[i]);
    const mesi = righe.map((i) => dati.mesiTutti[i]);
    const anni = righe.map((i) => dati.anniTutti[i]);
    const totale = chilometri.reduce((a, b) => a + b, 0);
    const percentuali = chilometri.map((km) =>
      formatPercentage(totale > 0 ? (km / totale) * 100 : 0),
    );
    const anniScelti = [...new Set(anni.map(String))];
    // le corse si conoscono solo per anno intero: con mesi o km filtrati non si possono dividere
    const completo =
      dati.filtri.stato.mesi.size === dati.mesiUnici.length &&
      !Number.isFinite(dati.filtri.stato.min) &&
      !Number.isFinite(dati.filtri.stato.max);
    const corse = [...dati.filtri.stato.anni].reduce(
      (a, y) => a + (dati.corsePerAnno[y] || 0),
      0,
    );
    const corseNote = completo ? corse : null;
    const mediaCorsa =
      completo && corse > 0 ? formatNumber(totale / corse) : "n/d";
    const mediaMese = formatNumber(mesi.length ? totale / mesi.length : 0);
    const corseAnno =
      completo && dati.filtri.stato.anni.size
        ? formatNumber(corse / dati.filtri.stato.anni.size)
        : null;
    const corseMese =
      completo && mesi.length ? formatNumber(corse / mesi.length) : null;

    if (dati.scorriEl) {
      const larghezzaMinima = dati.scorriEl.parentElement
        ? dati.scorriEl.parentElement.clientWidth
        : 0;
      dati.scorriEl.style.setProperty(
        "--larghezza-mesi",
        Math.max(mesi.length * 40, larghezzaMinima) + "px",
      );
    }
    await window.chartRenderer.createChart(
      "graficoTotale",
      { labels: mesi, values: chilometri, anni, percentuali },
      {
        scales: { x: { title: { text: "Mesi" } } },
        plugins: { legend: { display: false } },
      },
    );
    if (dati.tableElement)
      dati.tableElement.innerHTML = GT.createTable(
        mesi,
        chilometri,
        percentuali,
        anni,
      );
    if (dati.summaryElement)
      dati.summaryElement.innerHTML = GT.createSummary(
        totale,
        mediaCorsa,
        mediaMese,
        corseNote,
        corseAnno,
        corseMese,
        mesi,
      );
    const tuttiKm = dati.kmTutti.reduce((a, b) => a + b, 0);
    dati.filtri.sintesi(
      `<strong>${anniScelti.length}</strong> ${anniScelti.length === 1 ? "anno" : "anni"} · <strong>${mesi.length}</strong> ${mesi.length === 1 ? "mese" : "mesi"} · totale <strong>${formatNumber(totale)}</strong> km · <strong>${formatNumber(tuttiKm > 0 ? (totale / tuttiKm) * 100 : 0)}%</strong> di tutti i km`,
    );
  };
};

// controllerAvvio: passo 3 di 3
mController.controllerAvvioParte3 = async (dati) => {
  dati.filtri = FiltriStatistiche.crea({
    anni: dati.anniUnici,
    mesi: dati.mesiUnici,
    onChange: dati.ridisegna,
  });
  (dati.tableElement.closest(".table-wrap") || dati.tableElement).before(
    dati.filtri.elemento,
  );
  await dati.ridisegna();
};
