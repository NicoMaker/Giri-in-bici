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
// (diviso nei file: controller.js, filtri.js)

// Spazio condiviso fra le parti di controller.js.
const mController = {};

// controller: passo 1 di 3
mController.controllerParte1 = async (ctx) => {
  "use strict";

  ctx.S = window.Stagioni;

  await ctx.S.initializeConfiguration(
    "json/Statistiche/anni/stagioni/seasons-config.json",
  );

  const seasonsData = await ctx.S.loadJSON(
    "json/Statistiche/anni/stagioni/stagioni.json",
  );
  if (!seasonsData || !Array.isArray(seasonsData.seasons)) {
    document.getElementById("dati").innerHTML =
      '<p class="errore">Errore nel caricamento dei dati delle stagioni</p>';
    return { valore: undefined };
  }

  ctx.numPeriodiTutti = { primavera: 0, estate: 0, autunno_inverno: 0 };
  const seasonNameMap = {
    Primavera: "primavera",
    Estate: "estate",
    Autunno_Inverno: "autunno_inverno",
  };
  ctx.NOMI_MESI = [
    "Gennaio",
    "Febbraio",
    "Marzo",
    "Aprile",
    "Maggio",
    "Giugno",
    "Luglio",
    "Agosto",
    "Settembre",
    "Ottobre",
    "Novembre",
    "Dicembre",
  ];
  const meseDi = (data) => {
    const m = String(data || "")
      .trim()
      .split(/\s+/)
      .pop()
      .toLowerCase();
    return ctx.NOMI_MESI.findIndex((x) => x.toLowerCase() === m);
  };

  // Ogni giro conserva stagione, periodo (anno) e mese: servono ai filtri.
  ctx.giri = [];
  ctx.resolvedSeasons = await Promise.all(
    seasonsData.seasons.map(async (season) => {
      const seasonKey =
        seasonNameMap[season.name] ||
        season.name.toLowerCase().replace("-", "_");
      ctx.numPeriodiTutti[seasonKey] = Object.keys(season.subPeriods).length;

      const subPeriodsData = await Promise.all(
        Object.entries(season.subPeriods).map(async ([periodo, subFile]) => {
          const correctedPath = subFile.startsWith("../")
            ? subFile
            : `../${subFile}`;
          const subData = await ctx.S.loadJSON(correctedPath);
          const lista = subData && Array.isArray(subData) ? subData : [];
          lista.forEach((g) =>
            ctx.giri.push({
              stagione: season.name,
              chiave: seasonKey,
              periodo,
              mese: meseDi(g.date),
              km: g.distance || 0,
              giro: g,
            }),
          );
          return lista;
        }),
      );
      return { name: season.name, data: subPeriodsData.flat() };
    }),
  );
};

// controller: passo 2 di 3
mController.controllerParte2 = (ctx) => {
  if (
    !["Primavera", "Estate", "Autunno_Inverno"].every((n) =>
      ctx.resolvedSeasons.some((s) => s.name === n),
    )
  ) {
    document.getElementById("dati").innerHTML =
      '<p class="errore">Stagioni non trovate nei dati</p>';
    return { valore: undefined };
  }

  ctx.labels = ["Primavera", "Estate", "Autunno-Inverno"];
  ctx.canvas = document.getElementById("doughnut-chart");
  if (!ctx.canvas) {
    console.error("Canvas doughnut-chart non trovato!");
    return { valore: undefined };
  }
  document.getElementById("legenda-stagioni").innerHTML = ctx.S.renderLegenda();

  ctx.periodiUnici = [...new Set(ctx.giri.map((g) => g.periodo))].sort();
  ctx.mesiUsati = ctx.NOMI_MESI.filter((_, i) =>
    ctx.giri.some((g) => g.mese === i),
  );
  ctx.nomiStagioni = ["Primavera", "Estate", "Autunno_Inverno"];
  ctx.etichettaStagione = (n) =>
    n === "Autunno_Inverno" ? "Autunno-Inverno" : n;
};
