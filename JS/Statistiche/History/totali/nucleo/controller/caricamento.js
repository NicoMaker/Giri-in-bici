// ============================================================
// statistiche-totali.js — Avvio della pagina Statistiche Totali
//
// Solo l'avvio. I pezzi stanno in History/statistiche-totali/:
//   dati.js       lettura e ordinamento dei dati annuali
//   tabella.js    tabella mese per mese
//   riepilogo.js  riquadro dei totali
// L'ordine dei mesi arriva da History/comune/config-mesi.js
//
// Dati letti da json/Statistiche/History/Storico.json (campo
// "anni"): sostituisce il vecchio GraficoTotale.json, che
// ripeteva la stessa mappa anno->percorso già presente in
// Generale.json e StoricoMensile.json.
//
// Dipendenze: js/utils.js, JS/chart/chart-configs.js,
//             JS/chart/chart-renderer.js
// ============================================================
// (diviso nei file: caricamento.js, filtri-grafico.js, avvio.js)

// Spazio condiviso fra le parti di caricamento.js.
const mController = {};

const GT = window.GraficoTotale;

// controllerAvvio: passo 1 di 3
mController.controllerAvvioParte1 = async (dati) => {
  // Carica la configurazione dei mesi prima di tutto
  await ConfigMesi.carica();

  const storico = await fetchJSON("json/Statistiche/History/Storico.json");
  if (!storico || !storico.anni) {
    console.error("Struttura anni mancante");
    return { valore: undefined };
  }

  let yearlyData = [];
  let totaleCorse = 0;

  await Promise.all(
    Object.entries(storico.anni).map(([year, url]) =>
      GT.fetchYearData(url, year).then((yearData) => {
        if (yearData) {
          yearlyData.push(yearData);
          totaleCorse += yearData.numberOfRaces || 0;
        }
      }),
    ),
  );

  if (yearlyData.length === 0) {
    console.error("Nessun dato annuale caricato");
    return { valore: undefined };
  }

  ({
    chilometri: dati.kmTutti,
    mesi: dati.mesiTutti,
    anni: dati.anniTutti,
  } = GT.calculateTotals(yearlyData));
  dati.corsePerAnno = {};
  yearlyData.forEach(
    (y) => (dati.corsePerAnno[String(y.year)] = y.numberOfRaces || 0),
  );
  dati.anniUnici = [...new Set(dati.anniTutti.map(String))];
  dati.mesiUnici = ConfigMesi.elenco.filter((m) => dati.mesiTutti.includes(m));

  dati.tableElement = document.getElementById("mesi");
  dati.summaryElement = document.getElementById("totale");
  dati.scorriEl = document.querySelector(".grafico-tutti-mesi__scorri");
};
