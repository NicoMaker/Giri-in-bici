// utilita.js — continua creazione.js: utilità di UniversalChartRenderer
// (opzioni, canvas, distruzione e creazione di più grafici).

Object.assign(window.UniversalChartRenderer.prototype, {
  mergeOptions(baseOptions, customOptions) {
    return this.deepMerge(baseOptions, customOptions);
  },

  deepMerge(target, source) {
    const result = { ...target };
    for (const key in source) {
      if (Object.hasOwn(source, key)) {
        if (
          typeof source[key] === "object" &&
          source[key] !== null &&
          !Array.isArray(source[key])
        ) {
          result[key] = this.deepMerge(target[key] || {}, source[key]);
        } else {
          result[key] = source[key];
        }
      }
    }
    return result;
  },

  getCanvasContext(containerId) {
    const canvas = document.getElementById(containerId);
    if (!canvas) {
      console.error(`Canvas con ID '${containerId}' non trovato`);
      return null;
    }
    return canvas.getContext("2d");
  },

  destroyChart(containerId) {
    const existingChart = this.charts.get(containerId);
    if (existingChart) {
      existingChart.destroy();
      this.charts.delete(containerId);
    }
  },

  destroyAllCharts() {
    this.charts.forEach((chart) => chart.destroy());
    this.charts.clear();
  },

  async createMultipleCharts(chartConfigs) {
    const charts = [];
    for (const config of chartConfigs) {
      try {
        const chart = await this.createChart(
          config.pageType,
          config.data,
          config.options,
        );
        charts.push({ containerId: config.containerId, chart });
      } catch (error) {
        console.error(
          `Errore nella creazione del grafico per ${config.pageType}:`,
          error,
        );
      }
    }
    return charts;
  },
});
