// avvio.js — continua caricamento.js.

document.addEventListener("DOMContentLoaded", async () => {
  if (!window.chartRenderer || !window.ChartConfigs) {
    console.error(
      "Chart system non inizializzato. Includere chart/configs.js e chart-renderer.js",
    );
    return;
  }

  try {
    const dati = {};
    const esito1 = await mController.controllerAvvioParte1(dati);
    if (esito1) return esito1.valore;
    mController.controllerAvvioParte2(dati);
    await mController.controllerAvvioParte3(dati);
  } catch (error) {
    console.error(`Errore durante il fetch: ${error}`);
  }
});
