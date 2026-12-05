// pagina.js — continua estrai.js.

import { mEstrai } from "./stato.js";

// Grafici Chart.js già disegnati
const grafici = () => {
  if (!window.Chart || typeof window.Chart.getChart !== "function") return [];
  const risultato = [];
  document.querySelectorAll("main canvas").forEach((canvas) => {
    if (!mEstrai.visibile(canvas)) return;
    const grafico = window.Chart.getChart(canvas);
    if (!grafico || !grafico.data) return;
    const etichette = (grafico.data.labels || []).map(mEstrai.pulisci);
    const serie = (grafico.data.datasets || [])
      .map((d) => ({
        nome: mEstrai.pulisci(d.label) || "Valori",
        valori: (d.data || []).map((v) =>
          v && typeof v === "object" ? (v.y ?? v.r ?? "") : v,
        ),
      }))
      .filter((s) => s.valori.length);
    if (!etichette.length || !serie.length) return;
    risultato.push({ titolo: mEstrai.titoloSezione(canvas), etichette, serie });
  });
  return risultato;
};

// Ciò che la pagina sta mostrando adesso (sincrono: serve al "Condividi"
// del telefono, che pretende di partire subito dal tocco)
mEstrai.estraiPagina = () => {
  const titoloPagina = mEstrai.pulisci(
    (document.querySelector("main h1") || {}).textContent ||
      document.title.split("|")[0],
  );
  return {
    titolo: titoloPagina,
    pagina: document.title.trim(),
    url: window.location.href.split("#")[0],
    riepilogo: mEstrai.riepilogo(),
    tabelle: mEstrai.tabelle(),
    elenchi: mEstrai.elenchi(),
    grafici: grafici(),
  };
};

mEstrai.haDati = (dati) =>
  Boolean(
    dati.riepilogo.length ||
    dati.tabelle.length ||
    dati.elenchi.length ||
    dati.grafici.length,
  );

// Il file JSON "grezzo" da cui la pagina legge (es. json/Estate/Periodi/2026.json),
// quando la pagina lo dichiara con <div id="json" link="...">
mEstrai.leggiOriginale = async () => {
  const marcatore = document.getElementById("json");
  const percorso = marcatore && marcatore.getAttribute("link");
  if (!percorso || !window.Json) return null;
  const dati = await window.Json.leggiOppureNull(percorso);
  return dati == null ? null : { file: percorso, dati };
};
