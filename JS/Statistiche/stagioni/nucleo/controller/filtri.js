// filtri.js — continua controller.js.

// controller: passo 3 di 3
mController.controllerParte3 = (ctx) => {
  // Filtri: stagioni, periodi, mesi e km per giro. Schede, percentuali, totali e grafici
  // si ricalcolano solo sui giri che si vedono.
  const ridisegna = () => {
    const st = filtri.stato;
    const visibili = ctx.giri.filter(
      (g) =>
        st.stagioni.has(ctx.etichettaStagione(g.stagione)) &&
        st.anni.has(g.periodo) &&
        st.mesi.has(ctx.mesiUsati.indexOf(ctx.NOMI_MESI[g.mese])) &&
        filtri.passa(g.km),
    );
    const per = (nome) =>
      visibili.filter((g) => g.stagione === nome).map((g) => g.giro);
    const numPeriodi = filtri.filtrato()
      ? {
          primavera: new Set(
            visibili
              .filter((g) => g.chiave === "primavera")
              .map((g) => g.periodo),
          ).size,
          estate: new Set(
            visibili.filter((g) => g.chiave === "estate").map((g) => g.periodo),
          ).size,
          autunno_inverno: new Set(
            visibili
              .filter((g) => g.chiave === "autunno_inverno")
              .map((g) => g.periodo),
          ).size,
        }
      : ctx.numPeriodiTutti;

    const calculatedData = ctx.S.calculateData(
      per("Primavera"),
      per("Estate"),
      per("Autunno_Inverno"),
      numPeriodi,
    );
    const chartData = [calculatedData.p, calculatedData.e, calculatedData.ai];

    ctx.S.disegnaGraficoLinea(ctx.labels, chartData);
    if (window.myChart) window.myChart.destroy();
    document.getElementById("dati").innerHTML = ctx.S.renderStampa(
      calculatedData,
      numPeriodi,
    );
    document.getElementById("totale").innerHTML = ctx.S.createStampat(
      calculatedData,
      numPeriodi,
    );
    ctx.S.disegnaGraficoCiambella(ctx.canvas, ctx.labels, chartData);

    const tuttiKm = ctx.giri.reduce((a, g) => a + g.km, 0);
    filtri.sintesi(
      `<strong>${visibili.length}</strong> ${visibili.length === 1 ? "giro" : "giri"} su ${ctx.giri.length} · totale <strong>${formatNumber(calculatedData.totale)}</strong> km · <strong>${formatNumber(tuttiKm > 0 ? (calculatedData.totale / tuttiKm) * 100 : 0)}%</strong> di tutti i km`,
    );
  };

  const filtri = FiltriStatistiche.crea({
    stagioni: ctx.nomiStagioni.map(ctx.etichettaStagione),
    anni: ctx.periodiUnici,
    titoloAnni: "Periodi",
    mesi: ctx.mesiUsati,
    titoloKm: "Distanza per giro",
    onChange: ridisegna,
  });
  document.getElementById("dati").before(filtri.elemento);
  ridisegna();
};
// ============================================================
// stagioni.js — Avvio della pagina "Confronto tra le stagioni"
//
// Questo file mette insieme i pezzi e basta. La logica sta nei
// componenti dentro Statistiche/Js/stagioni/:
//   dati.js     legge i JSON e fa i conti
//   schede.js   costruisce l'HTML delle schede
//   grafici.js  disegna i due grafici
//
// Vanno caricati prima di questo file (vedi stagioni.html).
// ============================================================

document.addEventListener("DOMContentLoaded", async () => {
  const ctx = {};
  const esito1 = await mController.controllerParte1(ctx);
  if (esito1) return esito1.valore;
  const esito2 = mController.controllerParte2(ctx);
  if (esito2) return esito2.valore;
  mController.controllerParte3(ctx);
});
